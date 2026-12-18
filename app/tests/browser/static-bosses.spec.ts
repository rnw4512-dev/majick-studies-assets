import { expect, test, type Page } from '@playwright/test'
import { questions } from '../../src/core/d669-content'
import { newWorkspace, type Workspace } from '../../src/core/workspace'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
import {
  normalizeGuardianIdentities,
  migrateGuardianIdentities,
  dedupeGuardianNames,
} from '../../src/core/guardian-identity'
import { setMotion } from './motion-helper'
const owner = 'aetheria-local-scholar'
async function seed(page: Page, w: Workspace) {
  await page.evaluate(
    async ({ json, dbName, storeName, owner }) => {
      const db = await new Promise<IDBDatabase>((res, rej) => {
        const r = indexedDB.open(dbName)
        r.onsuccess = () => res(r.result)
        r.onerror = () => rej(r.error)
      })
      await new Promise<void>((res, rej) => {
        const tx = db.transaction(storeName, 'readwrite')
        tx.objectStore(storeName).put(JSON.parse(json), owner)
        tx.oncomplete = () => res()
        tx.onabort = () => rej(tx.error)
      })
      db.close()
    },
    { json: JSON.stringify(w), dbName: LOCAL_DB, storeName: LOCAL_STORE, owner },
  )
}
async function read(page: Page): Promise<Workspace> {
  return page.evaluate(
    async ({ dbName, storeName, owner }) => {
      const db = await new Promise<IDBDatabase>((res, rej) => {
        const r = indexedDB.open(dbName)
        r.onsuccess = () => res(r.result)
        r.onerror = () => rej(r.error)
      })
      try {
        return await new Promise<Workspace>((res, rej) => {
          const q = db.transaction(storeName, 'readonly').objectStore(storeName).get(owner)
          q.onsuccess = () => res(q.result)
          q.onerror = () => rej(q.error)
        })
      } finally {
        db.close()
      }
    },
    { dbName: LOCAL_DB, storeName: LOCAL_STORE, owner },
  )
}
function fixture() {
  const w = newWorkspace(owner, '2026-12-06T00:00:00Z')
  w.state.guardians.g = { type: 'luna', displayName: 'Velora', bond: 17, studyXP: 120 }
  w.state.sanctuary.activeGuardianId = 'g'
  normalizeGuardianIdentities(w.state)
  migrateGuardianIdentities(w.state)
  dedupeGuardianNames(w.state)
  return w
}

for (const width of [390, 1366])
  test.describe('Static bosses ' + width, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/#/trials')
      await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
      await seed(page, fixture())
    })
    test('the Star Astrologer guards Memory Constellation ' + width, async ({ page }) => {
      await page.goto('/#/games')
      await page.reload()
      await setMotion(page, 'on')
      await page.getByRole('button', { name: 'Play Memory Constellation', exact: true }).click()
      const arena = page.locator('.boss-arena'),
        boss = arena.locator('img.boss'),
        board = page.locator('.constellation'),
        clue = board.locator('[data-star=clue]')
      await expect(arena).toHaveAttribute('data-boss', 'astrologer')
      await expect(arena.getByText('The Star Astrologer', { exact: true })).toBeVisible()
      await expect(boss).toHaveAttribute('src', /cast\/characters\/star-astrologer\.webp$/)
      await expect(boss).toHaveClass(/still-art/)
      await expect(arena.locator('.arena-bg img')).toHaveAttribute('src', /starbound-observatory-v1/)
      const id = (await clue.first().getAttribute('data-clue'))!
      await clue.first().click()
      await board
        .locator('[data-star=answer]:not([data-answer-id="' + id + '"])')
        .first()
        .click()
      await expect(boss).toHaveAttribute('data-frame', 'cast', { timeout: 2000 })
      await expect(arena.locator('.hearts .lost')).toHaveCount(1)
      await board.locator('[data-answer-id="' + id + '"]').click()
      await expect(boss).toHaveAttribute('data-frame', 'hit', { timeout: 2000 })
      await expect(arena.locator('.damage')).toHaveText('−20%')
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    })
    test('the Sorting Master guards Concept Sort with actual concept labels ' + width, async ({ page }) => {
      await page.goto('/#/games')
      await page.reload()
      await setMotion(page, 'reduced')
      await page.getByRole('button', { name: 'Play Concept Sort', exact: true }).click()
      const arena = page.locator('.boss-arena'),
        boss = arena.locator('img.boss')
      await expect(arena).toHaveAttribute('data-boss', 'sorting-master')
      await expect(boss).toHaveAttribute('src', /sorting-master\.webp$/)
      const choices = page.locator('.game-options button')
      await expect(arena.locator('.gate-label')).toHaveCount(await choices.count())
      for (let i = 0; i < (await choices.count()); i++) {
        const label = await arena.locator('.gate-label').nth(i).getAttribute('title')
        expect(label).toBeTruthy()
        expect(label).not.toMatch(/^Section [1-5]/)
        await expect(choices.nth(i)).toContainText(label!)
      }
      await expect(boss).toHaveAttribute('data-frame', 'idle')
      expect(
        await arena.evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length),
      ).toBe(0)
    })
  })

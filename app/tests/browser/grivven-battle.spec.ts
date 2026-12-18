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
async function choose(page: Page, right: boolean) {
  const card = page.locator('.game-card')
  const prompt = await card.getByRole('heading', { level: 2 }).innerText()
  const q = questions.find(q => q.prompt === prompt)
  expect(q).toBeDefined()
  const choices = await card.locator('.game-options button').allTextContents()
  const ix = choices.findIndex(t => t.trim().replace(/^[A-E]\.\s*/, '') === q!.answer)
  expect(ix).toBeGreaterThanOrEqual(0)
  await card
    .locator('.game-options button')
    .nth(right ? ix : (ix + 1) % choices.length)
    .click()
  await expect(card.locator('.game-feedback')).toContainText(right ? '✓ Correct' : '✗ Needs mending')
}
for (const width of [390, 1366])
  test.describe('Professor Grivven battle ' + width, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/#/trials')
      await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
      await seed(page, fixture())
    })
    test('boss reacts to a strike and to a miss, without changing scoring ' + width, async ({ page }) => {
      await page.goto('/#/games')
      await setMotion(page, 'on')
      await page.getByRole('button', { name: 'Play Guardian Gauntlet', exact: true }).click()
      const arena = page.locator('.game-card .boss-arena'),
        boss = arena.locator('img.boss')
      await expect(arena).toBeVisible()
      await expect(arena.getByText('Professor Grivven', { exact: true })).toBeVisible()
      await expect(arena.locator('.hero-art')).toHaveAttribute('src', /canon\/[a-z]+-guardian\.webp$/)
      await expect(boss).toHaveAttribute('data-frame', /^(idle|idle-blink)$/, { timeout: 3000 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await expect(arena.locator('.arena-life .fire')).toHaveCount(4)
      await expect(arena.locator('.arena-life .halo')).toHaveCount(4)
      await choose(page, true)
      await expect(boss).toHaveAttribute('data-frame', 'hit', { timeout: 2000 })
      await expect(arena.locator('.damage')).toHaveText(/^−\d+%$/)
      await expect(
        page
          .locator('.game-card')
          .getByRole('status')
          .filter({ hasText: /−\d+% ward/ }),
      ).toBeVisible()
      await page
        .locator('.game-card')
        .getByRole('button', { name: /Next question/ })
        .click()
      await expect(page.locator('.game-card').getByText('Question 2 / 12', { exact: true })).toBeVisible()
      await choose(page, false)
      await expect(boss).toHaveAttribute('data-frame', 'cast', { timeout: 2000 })
      await expect(boss).toHaveAttribute('data-frame', 'taunt', { timeout: 3000 })
      await expect(arena.locator('.hearts .lost')).toHaveCount(1)
      await expect(boss).toHaveAttribute('data-frame', /^(idle|idle-blink)$/, { timeout: 4000 })
    })
    test('reduced motion shows a still boss and no animations ' + width, async ({ page }) => {
      await page.goto('/#/games')
      await setMotion(page, 'reduced')
      await page.getByRole('button', { name: 'Play Guardian Gauntlet', exact: true }).click()
      const arena = page.locator('.game-card .boss-arena'),
        boss = arena.locator('img.boss')
      await expect(boss).toHaveAttribute('data-frame', 'idle')
      await choose(page, true)
      await expect(
        page
          .locator('.game-card')
          .getByRole('status')
          .filter({ hasText: /−\d+% ward/ }),
      ).toBeVisible()
      await expect(boss).toHaveAttribute('data-frame', 'idle')
      expect(
        await arena.evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length),
      ).toBe(0)
      await expect(arena.locator('.shot,.damage')).toHaveCount(0)
    })
    test('visiting the battle without answering leaves the save untouched ' + width, async ({ page }) => {
      const before = await read(page)
      await page.goto('/#/games')
      await setMotion(page, 'on')
      await expect(page.getByRole('button', { name: 'Play Guardian Gauntlet', exact: true })).toBeVisible()
      expect((await read(page)).state.rewards).toEqual(before.state.rewards)
      expect((await read(page)).state.guardians).toEqual(before.state.guardians)
    })
  })

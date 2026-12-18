import { expect, test, type Page } from '@playwright/test'
import { investigationItems } from '../../src/core/games/realm-content'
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

async function solve(page: Page, right: boolean) {
  const card = page.locator('.game-card'),
    heading = (await card.getByRole('heading', { level: 2 }).innerText()).trim(),
    q = investigationItems.find(x => x.prompt === heading)!
  for (const i of [0, 1, 2]) {
    const b = card.getByTestId('evidence-' + i)
    if (await b.isEnabled()) await b.click()
    await expect(b).toHaveAttribute('aria-expanded', 'true')
  }
  const opts = card.locator('.game-options button')
  await expect(opts.first()).toBeEnabled()
  const texts = (await opts.allTextContents()).map(t => t.replace(/^\s*[A-Z]\.\s*/, '').trim())
  let ix = texts.findIndex(t => t === q.answer)
  if (!right) ix = (ix + 1) % texts.length
  await opts.nth(ix).click()
}
for (const width of [390, 1366])
  test.describe('Archkeeper Orwyn battle ' + width, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/#/trials')
      await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
      await seed(page, fixture())
    })
    test('Orwyn guards Scholar Investigation in the living council chamber ' + width, async ({ page }) => {
      await page.goto('/#/games')
      await page.reload()
      await setMotion(page, 'on')
      await page.getByRole('button', { name: 'Play Scholar Investigation', exact: true }).click()
      const card = page.locator('.game-card'),
        arena = card.locator('.boss-arena'),
        boss = arena.locator('img.boss')
      await expect(arena).toHaveAttribute('data-boss', 'orwyn')
      await expect(arena.getByText('Archkeeper Orwyn', { exact: true })).toBeVisible()
      await expect(arena.locator('.arena-bg img')).toHaveAttribute('src', /oracle-council-table-v1/)
      await expect(arena.locator('.arena-life.workshop .lamp')).toHaveCount(5)
      await expect(arena.locator('.arena-life.workshop .orb')).toHaveCount(1)
      await expect(card.getByText('Question 1 / 5')).toBeVisible()
      await expect(boss).toHaveAttribute('data-frame', /^(idle|idle-blink)$/, { timeout: 3000 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (process.env.SHOTS) await arena.screenshot({ path: `/tmp/orwyn/arena-${width}.png` })
      await solve(page, true)
      await expect(boss).toHaveAttribute('data-frame', 'hit', { timeout: 2000 })
      await expect(arena.locator('.damage')).toHaveText(/^−20%$/)
      await card.getByRole('button', { name: /Next question/ }).click()
      await expect(card.getByText('Question 2 / 5')).toBeVisible()
      await solve(page, false)
      await expect(boss).toHaveAttribute('data-frame', 'cast', { timeout: 2000 })
      await expect(boss).toHaveAttribute('data-frame', 'taunt', { timeout: 3000 })
      await expect(arena.locator('.hearts .lost')).toHaveCount(1)
      if (process.env.SHOTS) await arena.screenshot({ path: `/tmp/orwyn/arena-after-${width}.png` })
    })
    test('reduced motion keeps Orwyn still ' + width, async ({ page }) => {
      await page.goto('/#/games')
      await page.reload()
      await setMotion(page, 'reduced')
      await page.getByRole('button', { name: 'Play Scholar Investigation', exact: true }).click()
      const arena = page.locator('.game-card .boss-arena'),
        boss = arena.locator('img.boss')
      await expect(boss).toHaveAttribute('data-frame', 'idle')
      await solve(page, true)
      await expect(boss).toHaveAttribute('data-frame', 'idle')
      expect(
        await arena.evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length),
      ).toBe(0)
    })
  })

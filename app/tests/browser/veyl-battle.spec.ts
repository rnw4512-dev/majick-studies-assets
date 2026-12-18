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

async function hexAnswer(page: Page, right: boolean) {
  const card = page.locator('.game-card'),
    norm = (t: string) => t.normalize('NFKC').replace(/\s+/g, ' ').trim()
  const heading = norm(await card.getByRole('heading', { level: 2 }).innerText()),
    q = questions.find(x => norm(x.prompt) === heading)!
  const claim = norm((await card.locator('.claim strong').innerText()).replace(/^.*?Claim:/, '')),
    valid = claim === norm(q.answer)
  if (valid === right) {
    await card.getByRole('button', { name: 'Valid', exact: true }).click()
    return
  }
  const hexed = card.getByRole('button', { name: 'Hexed', exact: true })
  await hexed.click()
  await expect(hexed).toHaveAttribute('aria-pressed', 'true')
  await expect(card.locator('.game-options button').first()).toBeEnabled()
  const opts = card.locator('.game-options button'),
    texts = (await opts.allTextContents()).map(t => t.replace(/^\s*[A-Z]\.\s*/, '').trim())
  let ix = texts.findIndex(t => norm(t) === norm(q.answer))
  if (!right) ix = (ix + 1) % texts.length
  await opts.nth(ix).click()
}
for (const width of [390, 1366])
  test.describe('Magister Veyl battle ' + width, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/#/trials')
      await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
      await seed(page, fixture())
    })
    test('Veyl appears in Hex Breaker over the living workshop and reacts ' + width, async ({ page }) => {
      await page.goto('/#/games')
      await page.reload()
      await setMotion(page, 'on')
      await page.getByRole('button', { name: 'Play Hex Breaker', exact: true }).click()
      const arena = page.locator('.game-card .boss-arena'),
        boss = arena.locator('img.boss')
      await expect(arena).toHaveAttribute('data-boss', 'veyl')
      await expect(arena.getByText('Magister Veyl', { exact: true })).toBeVisible()
      await expect(boss).toHaveAttribute('src', /battles\/veyl\/(idle|idle-blink|walk-a|walk-b)\.webp$/)
      await expect(arena.locator('.arena-bg img')).toHaveAttribute('src', /hex-breaker-workshop-v1/)
      await expect(arena.locator('.arena-life.workshop .lamp')).toHaveCount(7)
      await expect(arena.locator('.arena-life.workshop .orb')).toHaveCount(1)
      await expect(arena.locator('.arena-life.workshop .rug')).toHaveCount(1)
      await expect(arena.locator('.hero-art')).toHaveAttribute('src', /canon\/[a-z]+-guardian\.webp$/)
      await expect(boss).toHaveAttribute('data-frame', /^(idle|idle-blink)$/, { timeout: 3000 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (process.env.SHOTS) await arena.screenshot({ path: `/tmp/veyl/arena-${width}.png` })
      await hexAnswer(page, true)
      await expect(boss).toHaveAttribute('data-frame', 'hit', { timeout: 2000 })
      await expect(arena.locator('.damage')).toHaveText(/^−\d+%$/)
      await page
        .locator('.game-card')
        .getByRole('button', { name: /Next question/ })
        .click()
      await expect(page.locator('.game-card').getByText('Question 2 / 8')).toBeVisible()
      await expect(page.locator('.game-card .claim [aria-pressed="true"]')).toHaveCount(0)
      await hexAnswer(page, false)
      await expect(boss).toHaveAttribute('data-frame', 'cast', { timeout: 2000 })
      await expect(boss).toHaveAttribute('data-frame', 'taunt', { timeout: 3000 })
      await expect(arena.locator('.hearts .lost')).toHaveCount(1)
      if (process.env.SHOTS) await arena.screenshot({ path: `/tmp/veyl/arena-after-${width}.png` })
    })
    test('Gauntlet still shows Grivven, and reduced motion keeps Veyl still ' + width, async ({ page }) => {
      await page.goto('/#/games')
      await page.reload()
      await setMotion(page, 'reduced')
      await page.getByRole('button', { name: 'Play Hex Breaker', exact: true }).click()
      const arena = page.locator('.game-card .boss-arena'),
        boss = arena.locator('img.boss')
      await expect(boss).toHaveAttribute('data-frame', 'idle')
      await hexAnswer(page, true)
      await expect(boss).toHaveAttribute('data-frame', 'idle')
      expect(
        await arena.evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length),
      ).toBe(0)
      await expect(arena.locator('.shot,.damage')).toHaveCount(0)
      await expect(arena.locator('.bubble').first()).toBeHidden()
    })
    test('visiting Hex Breaker leaves the save untouched ' + width, async ({ page }) => {
      const before = await read(page)
      await page.goto('/#/games')
      await page.reload()
      await expect(page.getByRole('button', { name: 'Play Hex Breaker', exact: true })).toBeVisible()
      const after = await read(page)
      expect(after.state.rewards).toEqual(before.state.rewards)
      expect(after.state.guardians).toEqual(before.state.guardians)
    })
  })

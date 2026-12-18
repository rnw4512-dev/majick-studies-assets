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
const vaultOf = (w: Workspace) =>
  w.state.inventory.vaultV1 as { ingredients: Record<string, number>; potions: Record<string, number> } | undefined
async function open(page: Page, motion: 'on' | 'reduced') {
  await page.goto('/#/atelier')
  await page.reload()
  await setMotion(page, motion)
  await expect(page.getByRole('region', { name: 'Potion Workshop' })).toBeVisible()
}
async function answer(page: Page, right: boolean) {
  const box = page.locator('.brew-step.gather'),
    prompt = await box.locator('h3').innerText(),
    q = questions.find(q => q.prompt === prompt)!
  const opts = box.locator('.opt'),
    texts = (await opts.allTextContents()).map(t => t.replace(/^\s*[A-Z]\.\s*/, '').trim())
  let ix = texts.findIndex(t => t === q.answer.trim())
  if (!right) ix = (ix + 1) % texts.length
  await opts.nth(ix).click()
}
async function brewShimmer(page: Page, drag: boolean) {
  const ws = page.getByRole('region', { name: 'Potion Workshop' })
  await expect(ws.getByRole('heading', { name: 'Add the ingredients' })).toBeVisible()
  const tokens = ws.locator('.drop-token')
  await expect(tokens).toHaveCount(2)
  if (drag) {
    const t = await tokens.first().boundingBox(),
      c = await ws.locator('.cauldron').boundingBox()
    await page.mouse.move(t!.x + t!.width / 2, t!.y + t!.height / 2)
    await page.mouse.down()
    await page.mouse.move(c!.x + c!.width / 2, c!.y + c!.height / 2, { steps: 8 })
    await page.mouse.up()
  } else await tokens.first().click()
  await expect(ws.getByText('1 / 2 added')).toBeVisible()
  await tokens.first().click()
  await expect(ws.getByRole('heading', { name: 'Stir' })).toBeVisible()
  for (let i = 0; i < 3; i++) await ws.getByRole('button', { name: 'Stir ⟳' }).click()
  await expect(ws.getByRole('heading', { name: 'Enchant' })).toBeVisible()
  const rune = ws.getByRole('button', { name: 'Hold to enchant' }),
    r = await rune.boundingBox()
  await page.mouse.move(r!.x + r!.width / 2, r!.y + r!.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(1800)
  await page.mouse.up()
  await expect(ws.getByRole('heading', { name: 'Shimmer Draught is ready!' })).toBeVisible({ timeout: 5000 })
}
for (const width of [390, 1366])
  test.describe('Potion Workshop ' + width, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/#/trials')
      await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
      await seed(page, fixture())
    })
    test('collect the kit, then drag, stir, enchant and bottle a potion ' + width, async ({ page }) => {
      await open(page, 'on')
      const ws = page.getByRole('region', { name: 'Potion Workshop' })
      await ws.getByRole('button', { name: 'Collect starter kit ✦' }).click()
      await expect(ws.getByText('Starter kit collected')).toBeVisible()
      expect(vaultOf(await read(page))?.ingredients).toMatchObject({ 'moon-lily': 2, 'dream-lavender': 3 })
      const recipe = ws.getByRole('article', { name: 'Shimmer Draught' })
      await recipe.getByRole('button', { name: 'Brew', exact: true }).click()
      await brewShimmer(page, true)
      await expect(ws.locator('.bottle-wrap .bottle-svg')).toBeVisible()
      if (process.env.SHOTS)
        await ws.locator('.cauldron-stage').screenshot({ path: `/tmp/shots/guardian-${width}.png` })
      const after = vaultOf(await read(page))!
      expect(after.potions['shimmer-draught']).toBe(1)
      expect(after.ingredients['moon-lily']).toBe(1)
      expect(after.ingredients['dream-lavender']).toBe(2)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await ws.getByRole('button', { name: 'Back to recipe book' }).first().click()
      await recipe.getByRole('button', { name: 'Use' }).click()
      await expect(ws.getByText(/Shimmer Draught: Shimmer Draught aura for 24 hours/)).toBeVisible()
      await expect(ws.locator('.aura-note')).toContainText('Shimmer Draught')
      const used = await read(page)
      expect(vaultOf(used)!.potions['shimmer-draught']).toBe(0)
      expect(used.state.guardians.g).toMatchObject({ bond: 17 })
    })
    test('gathering asks D669 questions and records them as independent practice ' + width, async ({ page }) => {
      await open(page, 'on')
      const ws = page.getByRole('region', { name: 'Potion Workshop' })
      await ws.getByRole('article', { name: 'Shimmer Draught' }).getByRole('button', { name: 'Gather & brew' }).click()
      await expect(ws.getByText('(2 still needed)')).toBeVisible()
      await answer(page, false)
      await expect(ws.getByText('✗ It fizzled.')).toBeVisible()
      await expect(ws.getByText('Why:')).toBeVisible()
      await ws.getByRole('button', { name: 'Next ingredient' }).click()
      await answer(page, true)
      await expect(ws.getByText('✓ Gathered!')).toBeVisible()
      await ws.getByRole('button', { name: 'Next ingredient' }).click()
      await answer(page, true)
      await ws.getByRole('button', { name: 'Start brewing' }).click()
      const w = await read(page),
        attempts =
          (w.state.progress['d669StudyV1'] as { attempts: { mode: string }[] } | undefined)?.attempts ??
          Object.values(w.state.progress).flatMap(p => (p as { attempts?: { mode: string }[] }).attempts ?? [])
      expect(attempts.filter(a => a.mode === 'independent')).toHaveLength(3)
      expect(vaultOf(w)!.ingredients).toMatchObject({ 'moon-lily': 1, 'dream-lavender': 1 })
      await brewShimmer(page, false)
    })
    test('reduced motion brews with no running animations ' + width, async ({ page }) => {
      await open(page, 'reduced')
      const ws = page.getByRole('region', { name: 'Potion Workshop' })
      await ws.getByRole('button', { name: 'Collect starter kit ✦' }).click()
      await ws
        .getByRole('article', { name: 'Shimmer Draught' })
        .getByRole('button', { name: 'Brew', exact: true })
        .click()
      await brewShimmer(page, false)
      expect(
        await ws.evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length),
      ).toBe(0)
    })
    test('visiting the workshop leaves the save untouched ' + width, async ({ page }) => {
      const before = await read(page)
      await open(page, 'on')
      await expect(page.getByRole('article', { name: 'Shimmer Draught' })).toBeVisible()
      const after = await read(page)
      expect(after.localRevision).toBe(before.localRevision)
      expect(after.state).toEqual(before.state)
    })
  })

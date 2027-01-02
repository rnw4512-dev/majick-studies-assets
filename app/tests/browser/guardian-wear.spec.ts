// Guardians wear their accessories on their bodies, come to play with Velora, and react to study answers.
import { test, expect, type Page } from '@playwright/test'
import { newWorkspace, type Workspace } from '../../src/core/workspace'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
import {
  normalizeGuardianIdentities,
  migrateGuardianIdentities,
  dedupeGuardianNames,
} from '../../src/core/guardian-identity'
import { WEAR_FRAMES } from '../../src/core/guardian-wear'
import { setMotion } from './motion-helper'
const owner = 'aetheria-local-scholar'
const WORN = ['solstice-solar-circlet', 'aurelia-scholar-glasses', 'solstice-moon-collar']
async function seed(page: Page, w: Workspace) {
  await page.evaluate(
    async ({ json, dbName, storeName, owner }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const r = indexedDB.open(dbName)
        r.onsuccess = () => resolve(r.result)
        r.onerror = () => reject(r.error)
      })
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite')
        tx.objectStore(storeName).put(JSON.parse(json), owner)
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(tx.error)
      })
      db.close()
    },
    { json: JSON.stringify(w), dbName: LOCAL_DB, storeName: LOCAL_STORE, owner },
  )
}
function fixture(look = true) {
  const w = newWorkspace(owner, '2026-12-30T00:00:00Z')
  w.localRevision = 3
  w.state.guardians.g = { type: 'luna', displayName: 'Velora', bond: 17, studyXP: 120 }
  w.state.sanctuary.activeGuardianId = 'g'
  w.state.inventory.treasuryV1 = {
    schemaVersion: 1,
    owned: Object.fromEntries(WORN.map(id => [id, true])),
    wardrobe: { g: WORN },
    decor: [],
    colors: {},
  }
  if (look) w.state.extensions.avatarV1 = { savedAt: '2026-12-30T00:00:00Z' }
  normalizeGuardianIdentities(w.state)
  migrateGuardianIdentities(w.state)
  dedupeGuardianNames(w.state)
  return w
}
type Box = { x: number; y: number; width: number; height: number }
const centre = (b: Box) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 })

for (const width of [390, 1366])
  test.describe('Guardian wear ' + width, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/#/trials')
      await seed(page, fixture())
    })
    test('the portrait wears its accessories on the head, eyes and neck ' + width, async ({ page }, info) => {
      await page.goto('/#/sanctuary')
      await page.reload()
      const art = page.locator('.guardian-art .dressed')
      await expect(art).toBeVisible()
      const pic = (await art.locator('> img').boundingBox())!
      const at = async (id: string) => (await art.locator(`[data-worn="${id}"]`).boundingBox())!
      for (const id of WORN) await expect(art.locator(`[data-worn="${id}"]`)).toBeVisible()
      // Velora's portrait fit points: circlet at (55, 15), eyes centred at (57, 29.4), collar at (57, 44.7).
      const f = WEAR_FRAMES['canon/velora']
      const point = (x: number, y: number) => ({ x: pic.x + (pic.width * x) / 100, y: pic.y + (pic.height * y) / 100 })
      const eyes = point((f.e[0] + f.e[2]) / 2, (f.e[1] + f.e[3]) / 2)
      const glasses = centre(await at('aurelia-scholar-glasses'))
      expect(Math.abs(glasses.x - eyes.x)).toBeLessThan(pic.width * 0.05)
      expect(Math.abs(glasses.y - eyes.y)).toBeLessThan(pic.height * 0.05)
      const circlet = await at('solstice-solar-circlet'),
        collar = await at('solstice-moon-collar')
      expect(circlet.y).toBeLessThan(eyes.y)
      expect(collar.y).toBeGreaterThan(eyes.y)
      // nothing floats loose: every piece sits inside the picture
      for (const id of WORN) {
        const b = await at(id)
        expect(b.x).toBeGreaterThanOrEqual(pic.x - 1)
        expect(b.x + b.width).toBeLessThanOrEqual(pic.x + pic.width + 1)
      }
      await expect(art.locator('.charm')).toHaveCount(0)
      const file = info.outputPath('guardian-wear-portrait-' + width + '.png')
      await art.screenshot({ path: file })
      await info.attach('portrait ' + width, { path: file, contentType: 'image/png' })
    })
    test('in the Sanctuary room she wears them and comes to play with Velora ' + width, async ({ page }, info) => {
      await page.goto('/#/sanctuary')
      await page.reload()
      await setMotion(page, 'on')
      const walker = page.locator('.room-stage .habitat .walker[data-guardian-id="g"]')
      await expect(walker).toBeVisible()
      for (const id of WORN) await expect(walker.locator(`[data-worn="${id}"]`)).toHaveCount(1)
      // the guardian picture stays the first image of the walker (other specs read it)
      await expect(walker.locator('img').first()).toHaveClass(/pet-img/)
      const her = (await page.getByTestId('room-avatar').boundingBox())!
      await page.evaluate(() => window.dispatchEvent(new Event('aetheria:avatar-cheer')))
      await expect(walker).toHaveAttribute('data-playdate', 'avatar')
      await expect(walker.locator('[data-hearts]')).toBeVisible()
      await expect
        .poll(async () => {
          const b = (await walker.boundingBox())!
          const c = centre(b)
          return c.x > her.x - b.width && c.x < her.x + her.width && b.y + b.height > her.y + her.height * 0.6
        })
        .toBe(true)
      const file = info.outputPath('guardian-playdate-' + width + '.png')
      await page.locator('.room-stage').screenshot({ path: file })
      await info.attach('playdate ' + width, { path: file, contentType: 'image/png' })
      // after a few seconds she goes back to her own routine
      await expect(walker).not.toHaveAttribute('data-playdate', 'avatar', { timeout: 9000 })
    })
  })

test('Velora wears the cape painted for her pose, lined up with her picture', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.goto('/#/trials')
  const w = fixture()
  ;(w.state.inventory.treasuryV1 as { owned: Record<string, boolean>; wardrobe: Record<string, string[]> }).owned[
    'solstice-galaxy-cape'
  ] = true
  ;(w.state.inventory.treasuryV1 as { wardrobe: Record<string, string[]> }).wardrobe.g = [
    'solstice-galaxy-cape',
    'solstice-moon-collar',
  ]
  await seed(page, w)
  await page.goto('/#/sanctuary')
  await page.reload()
  const art = page.locator('.guardian-art .dressed')
  const front = art.locator('[data-worn="solstice-galaxy-cape"][data-painted="true"]')
  const back = art.locator('[data-worn-back="solstice-galaxy-cape"]')
  await expect(front).toBeVisible()
  await expect(back).toHaveCount(1)
  for (const layer of [front, back]) {
    const img = layer.locator('img')
    await expect(img).toHaveAttribute('src', /capes\/solstice-galaxy-cape\/canon-velora-(front|back)\.webp$/)
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth === 900)).toBe(true)
  }
  const pic = (await art.locator('> img').boundingBox())!,
    f = (await front.boundingBox())!
  for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(f[k] - pic[k])).toBeLessThan(1.5)
  // the back layer sits behind the Guardian, the front over her
  const z = (l: typeof front) => l.evaluate(el => Number(getComputedStyle(el).zIndex))
  expect(await z(back)).toBeLessThan(0)
  expect(await z(front)).toBeGreaterThan(0)
  // the collar is still placed on her neck as before
  await expect(art.locator('[data-worn="solstice-moon-collar"]')).toBeVisible()
})

test('you name your avatar; her nameplate calls a Guardian over to play', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await page.goto('/#/trials')
  await seed(page, fixture())
  await page.goto('/#/atelier')
  await page.reload()
  await page
    .getByRole('navigation', { name: 'Enchanted Atelier' })
    .getByRole('button', { name: /avatar/i })
    .click()
  const wardrobe = page.getByRole('region', { name: 'Your avatar' })
  const field = wardrobe.getByRole('textbox', { name: 'Her name' })
  await field.fill('<b>')
  await expect(wardrobe.getByRole('button', { name: 'Save name' })).toBeDisabled()
  await field.fill('  Ran  ')
  await wardrobe.getByRole('button', { name: 'Save name' }).click()
  await expect(wardrobe.getByRole('status')).toContainText('Her name, Ran, is saved.')
  await expect(wardrobe.getByRole('button', { name: 'Name saved ✓' })).toBeDisabled()
  await page.goto('/#/sanctuary')
  await setMotion(page, 'on')
  const plate = page.getByTestId('avatar-nameplate')
  await expect(plate).toHaveText('✦ Ran')
  const walker = page.locator('.room-stage .habitat .walker[data-guardian-id="g"]')
  await expect(walker).toBeVisible()
  await plate.click()
  await expect(walker).toHaveAttribute('data-playdate', 'avatar')
  await expect(walker.locator('.play-tag')).toHaveText('Velora plays with Ran')
  // the name survives a reload
  await page.reload()
  await expect(page.getByTestId('avatar-nameplate')).toHaveText('✦ Ran')
})

test('the guardian reacts to study answers, wearing its accessories', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/trials')
  await seed(page, fixture(false))
  await page.goto('/#/study')
  await page.reload()
  await page.getByRole('button', { name: 'Open section 1', exact: false }).click()
  await page.getByRole('button', { name: 'Practice this topic', exact: true }).click()
  const prompt = page.locator('.d669-paper h3').first()
  await expect(prompt).toBeVisible()
  await expect(page.getByTestId('study-companion')).toHaveCount(0)
  await page.locator('.d669-answers button').first().click()
  const pal = page.getByTestId('study-companion')
  await expect(pal).toBeVisible()
  await expect(pal).toContainText('Velora:')
  expect(['cheer', 'comfort']).toContain(await pal.getAttribute('data-reaction'))
  const correct = await page.locator('.d669-feedback').evaluate(el => el.classList.contains('correct'))
  await expect(pal).toHaveAttribute('data-reaction', correct ? 'cheer' : 'comfort')
  for (const id of WORN) await expect(pal.locator(`[data-worn="${id}"]`)).toHaveCount(1)
})

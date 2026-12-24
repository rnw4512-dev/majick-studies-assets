import { test, expect } from '@playwright/test'
import { rooms } from '../../src/core/router'
import { roomLife } from '../../src/ui/magic/particles'
import { setMotion } from './motion-helper'
const key = (id: string) => (['study', 'learn', 'games'].includes(id) ? id + '-v2' : id)
for (const width of [390, 1366])
  test('Room Life v2 visual review ' + width, async ({ page }, info) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/home')
    await setMotion(page, 'on')
    for (const room of rooms) {
      await page.evaluate(id => (location.hash = '#/' + id), room.id)
      const stage = page.locator('.room-stage'),
        layer = stage.locator('.ambient-scene')
      await expect(layer).toHaveAttribute('data-ambient', room.id)
      await expect
        .poll(() =>
          stage.locator('picture img').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
        )
        .toBe(true)
      await expect.poll(() => layer.locator('.calibrated-anchor').count()).toBeGreaterThan(0)
      const n = roomLife[key(room.id)].floaters.reduce((sum, f) => sum + (width <= 700 ? f.phone : f.count), 0)
      expect(await layer.locator('.room-floater').count()).toBeLessThanOrEqual(n)
      // Budgets: the anchor/floater layer, and separately the room cast (flames, books, quills, helpers, weather), which runs only compositor-friendly transform/opacity animations.
      expect(
        await layer.evaluate(
          el =>
            el
              .getAnimations({ subtree: true })
              .filter(a => a.playState === 'running' && !(a.effect as KeyframeEffect).target?.closest('.room-cast'))
              .length,
        ),
      ).toBeLessThanOrEqual(width <= 700 ? 16 : 30)
      expect(
        await layer.evaluate(
          el =>
            el
              .getAnimations({ subtree: true })
              .filter(a => a.playState === 'running' && !!(a.effect as KeyframeEffect).target?.closest('.room-cast'))
              .length,
        ),
      ).toBeLessThanOrEqual(width <= 700 ? 40 : 80)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (width === 1366 || room.id === 'sanctuary' || room.id === 'trials') {
        const file = info.outputPath('room-life-' + room.id + '-' + width + '.png')
        await page.screenshot({ path: file })
        await info.attach(room.id + ' ' + width, { path: file, contentType: 'image/png' })
      }
      await setMotion(page, 'reduced')
      await expect(layer.locator('.room-floater:visible')).toHaveCount(0)
      await expect
        .poll(() =>
          layer.evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length),
        )
        .toBe(0)
      await setMotion(page, 'on')
    }
  })

import { newWorkspace, type Workspace } from '../../src/core/workspace'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
import {
  normalizeGuardianIdentities,
  migrateGuardianIdentities,
  dedupeGuardianNames,
} from '../../src/core/guardian-identity'
import { gameGuardian } from '../../src/core/games/guardian'
import type { Page } from '@playwright/test'
const owner = 'aetheria-local-scholar'
async function writeSeed(page: Page, w: Workspace) {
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
async function readSeed(page: Page): Promise<Workspace> {
  return page.evaluate(
    async ({ dbName, storeName, owner }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const r = indexedDB.open(dbName)
        r.onsuccess = () => resolve(r.result)
        r.onerror = () => reject(r.error)
      })
      try {
        return await new Promise<Workspace>((resolve, reject) => {
          const req = db.transaction(storeName, 'readonly').objectStore(storeName).get(owner)
          req.onsuccess = () => resolve(req.result)
          req.onerror = () => reject(req.error)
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
  w.localRevision = 7
  w.state.rewards.xp = 80
  w.state.rewards.crystals = 9
  w.state.rewards.receipts['fixture:earned'] = true
  w.state.guardians.g = {
    type: 'luna',
    displayName: 'Velora',
    bond: 17,
    studyXP: 120,
    familiar: { seenStage: 'Apprentice' },
  }
  w.state.sanctuary.activeGuardianId = 'g'
  normalizeGuardianIdentities(w.state)
  migrateGuardianIdentities(w.state)
  dedupeGuardianNames(w.state)
  return w
}
for (const width of [390, 820, 1366, 1918])
  test('Sanctuary grounded prop accuracy and visibility ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/trials')
    await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
    const w = fixture()
    await writeSeed(page, w)
    await page.goto('/#/sanctuary')
    await page.reload()
    const layer = page.locator('.room-stage .ambient-scene')
    await setMotion(page, 'on')
    // The whole bonded roster now lives in the Sanctuary habitat instead of a single grounded Guardian prop.
    await expect(layer.locator('[data-prop=guardian]')).toHaveCount(0)
    await expect(page.locator('.room-stage .habitat .walker')).toHaveCount(Object.keys(w.state.guardians).length)
    const visible = layer.locator('.room-prop[data-safe=true]')
    if (width === 390 || width === 1366) {
      for (const name of ['fox-star-den.webp', 'star-perch-tree.webp', ...(width === 1366 ? ['nebula-bowl.webp'] : [])])
        await expect(layer.locator('[data-prop="' + name + '"][data-safe=true]')).toBeVisible()
    }
    for (const p of await visible.all()) {
      const result = await p.evaluate(el => {
        const image = document.querySelector<HTMLImageElement>('.scene-portrait picture img')!
        const b = image.getBoundingClientRect(),
          scale = Math.max(b.width / image.naturalWidth, b.height / image.naturalHeight),
          w = image.naturalWidth * scale,
          h = image.naturalHeight * scale
        const [px, py] = getComputedStyle(image)
          .objectPosition.split(' ')
          .map(s => parseFloat(s) / 100)
        const r = el.getBoundingClientRect(),
          a = el as HTMLElement,
          p = document.querySelector('.scene-plaque')!.getBoundingClientRect()
        return {
          error: Math.max(
            Math.abs(r.left + r.width / 2 - (b.left + (b.width - w) * px + (w * Number(a.dataset.x)) / 100)) / w,
            Math.abs(r.bottom - (b.top + (b.height - h) * py + (h * Number(a.dataset.y)) / 100)) / h,
          ),
          overlap: r.left < p.right && r.right > p.left && r.top < p.bottom && r.bottom > p.top,
        }
      })
      expect(result.error).toBeLessThan(0.02)
      expect(result.overlap).toBe(false)
    }
    const g = gameGuardian(w.state)!
    const img = page.locator('.room-stage .habitat .walker img').first()
    await expect(img).toHaveAttribute(
      'src',
      /(canon\/[a-z]+-guardian|motion\/[a-z]+\/[a-z0-9-]+\/(walk|play|sleep))\.webp$/,
    )
    expect(await img.evaluate(el => getComputedStyle(el).filter)).toContain('hue-rotate(' + g.hue + 'deg)')
    await expect
      .poll(() =>
        img.evaluate((el: HTMLImageElement) => {
          if (!el.complete || !el.naturalWidth) return -1
          const canvas = document.createElement('canvas')
          canvas.width = el.naturalWidth
          canvas.height = el.naturalHeight
          const ctx = canvas.getContext('2d')!
          ctx.drawImage(el, 0, 0)
          return ctx.getImageData(0, 0, 1, 1).data[3]
        }),
      )
      .toBe(0)
    await setMotion(page, 'reduced')
    await expect
      .poll(() =>
        layer.evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length),
      )
      .toBe(0)
    // In reduced motion the roster rests in its approved canon pose.
    await expect.poll(() => img.getAttribute('src')).toContain('/canon/' + g.canon + '-guardian.webp')
    await setMotion(page, 'on')
    if (width === 390 || width === 1366) {
      const file = info.outputPath('room-life-sanctuary-guardian-' + width + '.png')
      await page.screenshot({ path: file })
      await info.attach('Sanctuary Guardian ' + width, { path: file, contentType: 'image/png' })
    }
  })
test('Room visits never mutate a normalized saved workspace', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 1366, height: 900 })
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('/#/trials')
  await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
  const w = fixture()
  await writeSeed(page, w)
  await page.goto('/#/sanctuary')
  await page.reload()
  const layer = page.locator('.room-stage .ambient-scene')
  await expect(page.locator('.room-stage .habitat .walker').first()).toBeVisible()
  const keys = await page.evaluate(() => Object.keys(localStorage).sort())
  await setMotion(page, 'on')
  for (let pass = 0; pass < 2; pass++)
    for (const room of rooms) {
      await page.evaluate(id => (location.hash = '#/' + id), room.id)
      await expect(layer).toHaveAttribute('data-ambient', room.id)
      await expect(page.locator('.room-stage .habitat .walker')).toHaveCount(room.id === 'sanctuary' ? 1 : 0)
    }
  await page.evaluate(() => (location.hash = '#/sanctuary'))
  await expect(page.locator('.room-stage .habitat .walker')).toBeVisible()
  expect(await readSeed(page)).toEqual(w)
  expect(
    (await page.evaluate(() => Object.keys(localStorage).sort())).filter(k => k !== 'aetheria-motion-preference'),
  ).toEqual(keys.filter(k => k !== 'aetheria-motion-preference'))
  const empty = newWorkspace(owner, '2026-12-06T00:00:00Z')
  await writeSeed(page, empty)
  await page.reload()
  await expect(layer.locator('[data-prop="fox-star-den.webp"]')).toBeVisible()
  await expect(page.locator('.room-stage .habitat .walker')).toHaveCount(0)
  expect(errors).toEqual([])
})
test('Circular portal and floor-ring wrappers stay fixed through rotation', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.goto('/#/games')
  await setMotion(page, 'on')
  for (const id of ['home', 'games', 'trials']) {
    await page.evaluate(room => (location.hash = '#/' + room), id)
    const layer = page.locator('.room-stage .ambient-scene')
    await expect(layer).toHaveAttribute('data-ambient', id)
    const effects = layer.locator(
      '.calibrated-anchor[data-safe=true] .anchor-effect:is([data-fx=portal],[data-fx=floor-ring])',
    )
    await expect.poll(() => effects.count()).toBeGreaterThan(0)
    for (const e of await effects.all()) {
      const max = await e.evaluate(el => {
        const parent = el.parentElement!.getBoundingClientRect()
        const a = el.getAnimations({ subtree: true }).filter(x => (x as CSSAnimation).animationName === 'life-swirl')
        const bounds: number[] = []
        for (const fraction of [0, 0.125, 0.25]) {
          for (const x of a) {
            x.pause()
            x.currentTime = Number(x.effect!.getTiming().duration) * fraction
          }
          const b = el.getBoundingClientRect()
          bounds.push(
            Math.abs(b.left - parent.left),
            Math.abs(b.top - parent.top),
            Math.abs(b.right - parent.right),
            Math.abs(b.bottom - parent.bottom),
          )
        }
        const pseudo = getComputedStyle(el, '::before')
        if (Math.abs(parseFloat(pseudo.width) - parseFloat(pseudo.height)) > 1) return Infinity
        return Math.max(...bounds)
      })
      expect(max).toBeLessThanOrEqual(1)
    }
  }
})

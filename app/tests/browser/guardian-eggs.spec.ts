import { test, expect } from '@playwright/test'
import { setMotion } from './motion-helper'
import { newWorkspace } from '../../src/core/workspace'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
const types = ['luna', 'vesper', 'ember', 'nova', 'mallow', 'briar', 'zephyr', 'prism', 'rook', 'solara']
for (const width of [390, 820, 1366, 1918])
  test('incubator artwork, fallback and committed hatch ' + width, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/sanctuary')
    await expect(page.getByRole('heading', { name: 'Celestial incubator' })).toBeVisible()
    const owner = 'aetheria-local-scholar',
      w = newWorkspace(owner, '2026-12-05T00:00:00Z')
    w.state.eggs = Object.fromEntries([
      ...types.map(type => [type, { type, goal: 10, progress: 10 }]),
      ['unknown', { type: 'unmapped', goal: 10, progress: 2 }],
    ])
    await page.evaluate(
      async ({ json, owner, dbName, storeName }) => {
        const w: unknown = JSON.parse(json)
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const r = indexedDB.open(dbName)
          r.onsuccess = () => resolve(r.result)
          r.onerror = () => reject(r.error)
        })
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(storeName, 'readwrite')
          tx.objectStore(storeName).put(w, owner)
          tx.oncomplete = () => resolve()
          tx.onabort = () => reject(tx.error)
        })
        db.close()
      },
      { json: JSON.stringify(w), owner, dbName: LOCAL_DB, storeName: LOCAL_STORE },
    )
    await page.reload()
    await setMotion(page, 'reduced')
    const eggs = page.locator('.egg-record:not(.egg-conjure)')
    await expect(eggs).toHaveCount(11)
    for (const type of types) {
      const image = eggs.locator('img[alt="' + type + ' Guardian egg"]')
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
      const url = await image.getAttribute('src')
      expect((await request.get(new URL(url!, page.url()).href)).ok()).toBe(true)
    }
    await expect(eggs.getByRole('img', { name: 'Guardian egg — fallback artwork' })).toHaveCount(1)
    expect(
      await page
        .locator('.egg-art')
        .first()
        .evaluate(el => el.getAnimations({ subtree: true }).length),
    ).toBe(0)
    await eggs.first().getByRole('button', { name: 'Reveal Guardian' }).click()
    await expect(page.getByText('Guardian revealed!', { exact: true })).toBeVisible()
    expect(await page.locator('.hatch-reveal').evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0)
    await page.reload()
    await expect(page.getByText('Guardian revealed!', { exact: true })).toHaveCount(0)
    await expect(eggs).toHaveCount(10)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await setMotion(page, 'on')
    await eggs.first().getByRole('button', { name: 'Reveal Guardian' }).click()
    await page.getByRole('button', { name: 'Skip', exact: true }).click()
    await expect(page.getByText('Guardian revealed!', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Close hatching moment' }).click()
    await eggs.first().getByRole('button', { name: 'Reveal Guardian' }).click()
    await page.keyboard.press('Escape')
    await expect(page.getByText('Guardian revealed!', { exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })

for (const width of [390, 1366])
  test('Guardian roster stays compact during rename ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/sanctuary')
    await expect(page.getByRole('heading', { name: 'Celestial incubator' })).toBeVisible()
    const owner = 'aetheria-local-scholar',
      w = newWorkspace(owner, '2026-12-05T00:00:00Z')
    w.state.guardians = Object.fromEntries(
      [
        'Moonbeam',
        'Moonbeam II',
        'Corvin',
        'Velora',
        'Nyelle',
        'Cascade',
        'Aurelia',
        'Solstice',
        'Quill',
        'Rook',
        'Moonbeam III',
      ].map((name, i) => ['g' + i, { type: types[i % 10], displayName: name, level: 1 }]),
    )
    await page.evaluate(
      async ({ json, owner, dbName, storeName }) => {
        const raw: unknown = JSON.parse(json)
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const r = indexedDB.open(dbName)
          r.onsuccess = () => resolve(r.result)
          r.onerror = () => reject(r.error)
        })
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(storeName, 'readwrite')
          tx.objectStore(storeName).put(raw, owner)
          tx.oncomplete = () => resolve()
          tx.onabort = () => reject(tx.error)
        })
        db.close()
      },
      { json: JSON.stringify(w), owner, dbName: LOCAL_DB, storeName: LOCAL_STORE },
    )
    await page.reload()
    await setMotion(page, 'reduced')
    const cards = page.locator('.guardian-card')
    await expect(cards).toHaveCount(11)
    const heights = () => cards.evaluateAll(els => els.map(el => el.getBoundingClientRect().height))
    const before = await heights()
    for (const button of await page.locator('.rename-trigger').all())
      expect((await button.boundingBox())!.height).toBeLessThanOrEqual(40)
    await page.getByRole('button', { name: 'Rename Moonbeam', exact: true }).click()
    const panel = page.getByRole('form', { name: 'Rename Guardian' })
    await expect(panel).toBeVisible()
    expect(await heights()).toEqual(before)
    await expect(cards.locator('input')).toHaveCount(0)
    const input = panel.getByRole('textbox', { name: 'New name' })
    await expect(input).toBeFocused()
    await expect(input).toBeInViewport()
    const styles = await input.evaluate(el => {
      const s = getComputedStyle(el)
      const lum = (v: string) =>
        v
          .match(/[\d.]+/g)!
          .slice(0, 3)
          .map(Number)
          .map(x => x / 255)
          .map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
          .reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0)
      return {
        contrast: (lum(s.color) + 0.05) / (lum(s.backgroundColor) + 0.05),
        outline: s.outlineStyle,
        width: parseFloat(s.outlineWidth),
      }
    })
    expect(styles.contrast).toBeGreaterThanOrEqual(4.5)
    expect(styles.outline).not.toBe('none')
    expect(styles.width).toBeGreaterThanOrEqual(2)
    for (const name of await page.locator('.guardian-name').all()) {
      const intact = await name.evaluate(el => {
        const node = el.firstChild
        if (!node) return false
        const text = node.textContent ?? ''
        const box = el.getBoundingClientRect()
        for (const m of text.matchAll(/\S+/g)) {
          const range = document.createRange()
          range.setStart(node, m.index!)
          range.setEnd(node, m.index! + m[0].length)
          const rects = range.getClientRects()
          if (rects.length !== 1 || rects[0].left < box.left - 1 || rects[0].right > box.right + 1) return false
        }
        return true
      })
      expect(intact).toBe(true)
    }
    await input.fill('Corvin')
    await panel.getByRole('button', { name: 'Save name' }).click()
    await expect(panel.getByRole('alert')).toHaveText('Another Guardian is already named Corvin')
    expect(await heights()).toEqual(before)
    await panel.getByRole('button', { name: 'Cancel' }).click()
    await expect(panel).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })

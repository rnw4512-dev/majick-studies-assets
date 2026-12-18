import { expect, test } from '@playwright/test'
import { setMotion } from './motion-helper'
for (const width of [390, 1366])
  test.describe('Room cast ' + width, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
    })
    for (const room of [
      'home',
      'learn',
      'study',
      'trials',
      'games',
      'sanctuary',
      'atelier',
      'journal',
      'council',
      'observatory',
    ])
      test(`${room} comes alive without covering the room plaque ${width}`, async ({ page }) => {
        await page.goto('/#/' + room)
        await setMotion(page, 'on')
        const cast = page.locator('.room-cast .actor')
        await expect(cast.first()).toBeAttached()
        expect(await cast.count()).toBeGreaterThan(width === 390 ? 0 : 4)
        if (width === 1366) {
          await expect(page.locator('.room-cast [data-actor=helper]').first()).toBeAttached()
          await expect(page.locator('.room-cast [data-actor=flame]').first()).toBeAttached()
        }
        const plaque = await page
          .locator('.room-plaque,.scene-plaque')
          .first()
          .boundingBox()
          .catch(() => null)
        if (plaque)
          for (const box of await cast.evaluateAll(els =>
            els
              .filter(e => !['weather', 'fireflies'].includes(e.getAttribute('data-actor') ?? ''))
              .map(e => {
                const r = e.getBoundingClientRect()
                return { l: r.left, t: r.top, r: r.right, b: r.bottom }
              }),
          ))
            expect(
              box.r <= plaque.x + 2 ||
                box.l >= plaque.x + plaque.width - 2 ||
                box.b <= plaque.y + 2 ||
                box.t >= plaque.y + plaque.height - 2,
            ).toBe(true)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      })
    test('reduced motion stops the cast and shows the first flame pose ' + width, async ({ page }) => {
      await page.goto('/#/sanctuary')
      await setMotion(page, 'reduced')
      const layer = page.locator('.room-cast')
      await expect(layer.locator('.actor').first()).toBeAttached()
      expect(
        await layer.evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length),
      ).toBe(0)
      const f = layer.locator('[data-actor=flame] .f1').first()
      if (await f.count()) expect(await f.evaluate(e => getComputedStyle(e).opacity)).toBe('1')
    })
  })

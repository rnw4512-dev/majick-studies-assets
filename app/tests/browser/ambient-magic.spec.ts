import { setMotion } from './motion-helper'
import { test, expect } from '@playwright/test'
import { roomAnchors } from '../../src/ui/magic/anchor-layout'
import { rooms } from '../../src/core/router'
const art: Record<string, string> = {
  home: 'fairy-hatch-forest',
  study: 'depth-v2/study-hall-v2',
  learn: 'depth-v2/learning-lab-v2',
  observatory: 'game-observatory-v1',
  sanctuary: 'celestial-sanctuary-v1',
  games: 'depth-v2/game-realm-v2',
  atelier: 'enchanted-atelier-v1',
  journal: 'scholars-journal-v1',
  council: 'council-chamber-v1',
  trials: 'trial-chamber-v1',
}
// The depth-v2 rooms (Dec 24) carry their own calibration.
const key = (id: string) => (['study', 'learn', 'games'].includes(id) ? id + '-v2' : id)
for (const width of [390, 820, 1366, 1918]) {
  test('living room navigation, art, budget and motion ' + width, async ({ page }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/home')
    const layer = page.locator('.ambient-scene'),
      motion = () =>
        layer.evaluate(
          el =>
            el.getAnimations({ subtree: true }).filter(x => !(x.effect as KeyframeEffect).target?.closest('.room-cast'))
              .length,
        ),
      castMotion = () =>
        layer.evaluate(
          el =>
            el
              .getAnimations({ subtree: true })
              .filter(x => !!(x.effect as KeyframeEffect).target?.closest('.room-cast')).length,
        )
    for (const room of rooms) {
      if (width <= 700) await page.getByRole('button', { name: 'School rooms' }).click()
      await page
        .getByRole('navigation', { name: 'School rooms' })
        .getByRole('link', { name: room.name, exact: true })
        .click()
      for (const reload of [false, true]) {
        if (reload) await page.reload()
        await expect(layer).toHaveAttribute('data-ambient', room.id)
        await expect(layer).toHaveCSS('pointer-events', 'none')
        const foreground = page.locator('.scene-portrait picture img'),
          background = page.locator('.college-scene:not(.scene-portrait) picture img')
        const expected = art[room.id] + (room.id !== 'home' && width <= 820 ? '-820' : '') + '.webp'
        for (const picture of [foreground, background])
          await expect
            .poll(() =>
              picture.evaluate((el: HTMLImageElement) => (el.complete && el.naturalWidth > 0 ? el.currentSrc : '')),
            )
            .toContain(expected)
        const sprites = layer.locator('.room-floater:visible')
        expect(await sprites.count()).toBeLessThanOrEqual(width <= 700 ? 4 : 8)
        for (const sprite of await sprites.locator('img').all())
          await expect
            .poll(() => sprite.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
            .toBe(true)
        const calibrated = layer.locator('.calibrated-anchor')
        await expect(calibrated).toHaveCount(roomAnchors[key(room.id)].anchors.length)
        const error = await calibrated.evaluateAll(els => {
          const image = document.querySelector<HTMLImageElement>('.scene-portrait picture img')!
          const b = image.getBoundingClientRect()
          const scale = Math.max(b.width / image.naturalWidth, b.height / image.naturalHeight),
            w = image.naturalWidth * scale,
            h = image.naturalHeight * scale
          const [px, py] = getComputedStyle(image)
            .objectPosition.split(' ')
            .map(s => parseFloat(s) / 100)
          return Math.max(
            ...els.map(e => {
              const r = e.getBoundingClientRect(),
                a = e as HTMLElement
              return Math.max(
                Math.abs(r.left + r.width / 2 - (b.left + (b.width - w) * px + (w * Number(a.dataset.x)) / 100)) / w,
                Math.abs(r.top + r.height / 2 - (b.top + (b.height - h) * py + (h * Number(a.dataset.y)) / 100)) / h,
              )
            }),
          )
        })
        expect(error).toBeLessThan(0.02)
        await setMotion(page, 'on')
        await expect.poll(motion).toBeGreaterThan(0)
        const durations = await layer.evaluate(
          el => new Set(el.getAnimations({ subtree: true }).map(a => a.effect?.getTiming().duration)).size,
        )
        expect(durations).toBeGreaterThanOrEqual(1)
        expect(await motion()).toBeLessThanOrEqual(width <= 700 ? 16 : 30)
        expect(await castMotion()).toBeLessThanOrEqual(width <= 700 ? 24 : 72)
        const overlap = await layer.evaluate(el => {
          const plaque = document.querySelector('.scene-plaque')!.getBoundingClientRect()
          const intersects = (r: DOMRect) =>
            r.left < plaque.right && r.right > plaque.left && r.top < plaque.bottom && r.bottom > plaque.top
          return [
            ...el.querySelectorAll<HTMLElement>(
              '.calibrated-anchor[data-safe=true],.room-floater,.room-prop[data-safe=true]',
            ),
          ].some(a => intersects(a.getBoundingClientRect()))
        })
        expect(overlap).toBe(false)
        await setMotion(page, 'reduced')
        await expect.poll(motion).toBe(0)
        await expect.poll(castMotion).toBe(0)
        await expect(sprites).toHaveCount(0)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      }
    }
  })
}
test('hidden tab stops living room motion and resumes', async ({ page }) => {
  await page.goto('/#/home')
  await setMotion(page, 'on')
  const layer = page.locator('.ambient-scene')
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.locator('.school')).toHaveClass(/magic-paused/)
  await expect.poll(() => layer.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect.poll(() => layer.evaluate(el => el.getAnimations({ subtree: true }).length)).toBeGreaterThan(0)
})

test('room reactions do not overwrite one another and pending trials play once', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.goto('/#/games')
  await setMotion(page, 'on')
  const layer = page.locator('.ambient-scene')
  await expect(layer.locator('.calibrated-anchor')).toHaveCount(roomAnchors['games-v2'].anchors.length)
  await page.evaluate(() => {
    for (const detail of [
      { kind: 'victory', room: 'games' },
      { kind: 'trial', room: 'trials' },
    ])
      window.dispatchEvent(new CustomEvent('aetheria-room-reaction', { detail }))
  })
  await expect(layer.locator('[data-reaction=victory]')).toBeVisible()
  await page.evaluate(() => (location.hash = '#/trials'))
  await expect(layer).toHaveAttribute('data-ambient', 'trials')
  await expect(layer.locator('[data-reaction=trial]')).toBeVisible()
  await page.evaluate(() => (location.hash = '#/games'))
  await expect(layer).toHaveAttribute('data-ambient', 'games')
  await page.evaluate(() => (location.hash = '#/trials'))
  await expect(layer).toHaveAttribute('data-ambient', 'trials')
  await expect(layer.locator('.room-reaction')).toHaveCount(0)
})
test('reduced motion clears pending reactions', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.goto('/#/games')
  await setMotion(page, 'on')
  await page.evaluate(() =>
    window.dispatchEvent(new CustomEvent('aetheria-room-reaction', { detail: { kind: 'trial', room: 'trials' } })),
  )
  await setMotion(page, 'reduced')
  await setMotion(page, 'on')
  await page.evaluate(() => (location.hash = '#/trials'))
  await expect(page.locator('.ambient-scene')).toHaveAttribute('data-ambient', 'trials')
  await expect(page.locator('.room-reaction')).toHaveCount(0)
})

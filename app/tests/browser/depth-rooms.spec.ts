import { test, expect } from '@playwright/test'
import depth from '../../src/ui/magic/depth-v2.json' with { type: 'json' }
// Depth-v2 rooms: the scholar stands on the painted floor, placed objects load and never take clicks,
// and nothing moves when the device asks for reduced motion.
const rooms = depth.rooms as Record<string, { floor: { foot: number[] }; decor: { file: string; phone?: boolean }[] }>
for (const width of [390, 1366])
  test('depth-v2 rooms: grounded scholar and placed decor ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/atelier')
    await page
      .getByRole('navigation', { name: 'Enchanted Atelier' })
      .getByRole('button', { name: 'Your Avatar' })
      .click()
    const atelier = page.getByRole('region', { name: 'Your avatar' })
    await atelier.getByRole('button', { name: 'Save my look' }).click()
    await expect(atelier.getByRole('button', { name: 'Look saved ✓' })).toBeDisabled()
    for (const [room, r] of Object.entries(rooms)) {
      await page.goto('/#/' + room)
      const img = page.locator('.scene-portrait picture img')
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
      expect(await img.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain('depth-v2/')
      const av = page.getByTestId('room-avatar')
      await expect(av).toHaveClass(/grounded/)
      await expect(av).toHaveCSS('pointer-events', 'none')
      // Her soles sit on the room's floor point, mapped through the painting's real cover crop.
      const { foot, soles } = await page.evaluate(f => {
        const image = document.querySelector<HTMLImageElement>('.scene-portrait picture img')!,
          b = image.getBoundingClientRect(),
          scale = Math.max(b.width / image.naturalWidth, b.height / image.naturalHeight),
          h = image.naturalHeight * scale,
          py = parseFloat(getComputedStyle(image).objectPosition.split(' ')[1]) / 100,
          a = document.querySelector('[data-testid="room-avatar"]')!.getBoundingClientRect()
        return {
          foot: Math.min(b.top + (b.height - h) * py + (h * f[1]) / 100, b.bottom - 4),
          soles: a.bottom - a.height * ((95 + 690 - 762) / 690),
        }
      }, r.floor.foot)
      expect(Math.abs(soles - foot)).toBeLessThan(3)
      const stage = (await page.locator('.room-stage').boundingBox())!,
        box = (await av.boundingBox())!,
        plaque = (await page.locator('.scene-plaque').boundingBox())!
      expect(box.x >= stage.x && box.x + box.width <= stage.x + stage.width + 1).toBe(true)
      expect(
        plaque.x + plaque.width <= box.x || plaque.y >= box.y + box.height || plaque.y + plaque.height <= box.y,
      ).toBe(true)
      // On wide stages every object shows; narrow stages crop the painting, so only objects in view are drawn.
      const decor = page.locator('[data-decor]')
      if (width > 820) await expect(decor).toHaveCount(r.decor.length)
      for (const piece of await decor.all()) {
        const b = (await piece.boundingBox())!
        expect(b.x + b.width > stage.x && b.x < stage.x + stage.width).toBe(true)
        await expect(piece).toHaveCSS('pointer-events', 'none')
        await expect
          .poll(() => piece.locator('img').evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
          .toBe(true)
      }
      expect(
        await page.evaluate(
          () =>
            [...document.querySelectorAll('.depth-decor')].flatMap(el =>
              el.getAnimations({ subtree: true }).filter(a => a.playState === 'running'),
            ).length,
        ),
      ).toBe(0)
    }
  })

// The other painted rooms ground her too (room-floors.json): on desktop she stands on each painted floor.
for (const room of ['home', 'sanctuary', 'observatory', 'trials', 'journal', 'atelier', 'council'])
  test('scholar stands on the painted floor in ' + room, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/atelier')
    await page
      .getByRole('navigation', { name: 'Enchanted Atelier' })
      .getByRole('button', { name: 'Your Avatar' })
      .click()
    const atelier = page.getByRole('region', { name: 'Your avatar' })
    await atelier.getByRole('button', { name: 'Save my look' }).click()
    await expect(atelier.getByRole('button', { name: 'Look saved ✓' })).toBeDisabled()
    await page.goto('/#/' + room)
    const av = page.getByTestId('room-avatar')
    await expect(av).toHaveClass(/grounded/)
    const stage = (await page.locator('.room-stage').boundingBox())!,
      box = (await av.boundingBox())!,
      plaque = (await page.locator('.scene-plaque').boundingBox())!
    expect(box.x >= stage.x && box.x + box.width <= stage.x + stage.width + 1).toBe(true)
    expect(box.y >= stage.y - 1 && box.y + box.height <= stage.y + stage.height + 1).toBe(true)
    expect(plaque.x + plaque.width <= box.x).toBe(true)
    // Smaller than the old full-height stage figure: sized to the painting's perspective.
    expect(box.height).toBeLessThan(stage.height * 0.8)
  })

import { expect, test } from '@playwright/test'
for (const width of [390, 820, 1366, 1918])
  test('Arcade motion and asset fallback ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/#/games')
    const stage = page.locator('.room-stage'),
      ambient = stage.locator('.ambient-scene')
    await expect(ambient).toHaveAttribute('data-ambient', 'games')
    const sprite = ambient.locator('.room-floater[data-kind=sprite]:visible').first()
    await expect(sprite).toBeVisible()
    await expect(sprite).toHaveAttribute('data-sprite', /chess-(knight|queen|rook)|puzzle-/)
    const animation = await sprite.evaluate(el => el.getAnimations().map(a => a.effect?.getTiming().duration))
    expect(animation.length).toBeGreaterThan(0)
    const start = await sprite.evaluate(el => getComputedStyle(el).transform)
    // Observe real CSS motion; manipulating CSSAnimation.play() changes its ownership
    // and can keep it alive after the media query removes animation-name.
    await expect.poll(() => sprite.evaluate(el => getComputedStyle(el).transform)).not.toBe(start)
    const images = stage.locator('img')
    await expect
      .poll(() =>
        images.evaluateAll(els =>
          els.every(e => (e as HTMLImageElement).complete && (e as HTMLImageElement).naturalWidth > 0),
        ),
      )
      .toBe(true)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(() => ambient.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })

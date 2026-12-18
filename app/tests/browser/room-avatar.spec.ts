import { test, expect } from '@playwright/test'
// The scholar stands in every room's stage once a look is saved; she never blocks clicks.
const rooms = ['home', 'study', 'learn', 'sanctuary', 'games', 'observatory', 'trials', 'journal', 'atelier']
for (const width of [390, 1366])
  test('saved avatar stands in every room ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/atelier')
    await expect(page.getByRole('navigation', { name: 'Enchanted Atelier' })).toBeVisible()
    await expect(page.getByTestId('room-avatar')).toHaveCount(0)
    await page
      .getByRole('navigation', { name: 'Enchanted Atelier' })
      .getByRole('button', { name: 'Your Avatar' })
      .click()
    const room = page.getByRole('region', { name: 'Your avatar' })
    await room.getByRole('tab', { name: 'Coats & cloaks' }).click()
    await room.getByRole('button', { name: 'Sapphire celestial robe' }).click()
    await room.getByRole('button', { name: 'Save my look' }).click()
    await expect(room.getByRole('button', { name: 'Look saved ✓' })).toBeDisabled()
    for (const r of rooms) {
      await page.goto('/#/' + r)
      const av = page.getByTestId('room-avatar')
      await expect(av).toHaveCount(1)
      await expect(av.locator('img[data-layer="outerwear"]')).toHaveAttribute('data-item', 'robe-sapphire-celestial')
      await expect(av).toHaveCSS('pointer-events', 'none')
      const stage = await page.locator('.room-stage').boundingBox(),
        box = await av.boundingBox()
      expect(
        box &&
          stage &&
          box.x >= stage.x &&
          box.x + box.width <= stage.x + stage.width + 1 &&
          box.y + box.height <= stage.y + stage.height + 1,
      ).toBeTruthy()
      const plaque = await page.locator('.scene-plaque').boundingBox()
      if (width > 700) expect(plaque && box && plaque.x + plaque.width <= box.x).toBeTruthy()
    }
  })

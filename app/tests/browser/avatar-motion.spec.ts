import { test, expect } from '@playwright/test'

// Velora moves (owner request): her idle sway and the cheer when a look is saved come from the Quaternius
// animation clips, drawn through her 2D skeleton (src/ui/avatar/motion.ts). With reduced motion she stays still.
async function openMirror(page: import('@playwright/test').Page) {
  await page.getByRole('navigation', { name: 'Enchanted Atelier' }).getByRole('button', { name: 'Your Avatar' }).click()
  return page.getByRole('region', { name: 'Your avatar' })
}

test('she sways and cheers through her skeleton, every layer together', async ({ page }) => {
  test.setTimeout(120000)
  await page.clock.install()
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.goto('/#/atelier')
  await page.clock.runFor(500)
  const room = await openMirror(page)
  const box = room.locator('.mirror .canvas').first()
  for (let i = 0; i < 40 && !(await box.evaluate(e => e.classList.contains('moving'))); i++)
    await page.clock.runFor(100)
  await expect(box).toHaveClass(/moving/)
  // the still pictures stay in the page (names, fallback) but are hidden while the moving one draws her
  expect(
    await box
      .locator('img')
      .first()
      .evaluate(e => getComputedStyle(e).opacity),
  ).toBe('0')
  const clip = (await box.boundingBox())!
  const a = await page.screenshot({ clip, animations: 'allow' })
  await page.clock.runFor(600)
  const b = await page.screenshot({ clip, animations: 'allow' })
  expect(a.equals(b)).toBe(false)
  await room.getByRole('tab', { name: 'Dresses' }).click()
  await room
    .getByRole('button', { name: /Ivory belted gown/i })
    .first()
    .click()
  await room.getByRole('button', { name: /^Save/ }).first().click()
  await page.clock.runFor(800)
  await expect(box).toHaveClass(/moving/)
})

test('with reduced motion she stays still and the pictures show', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/atelier')
  const room = await openMirror(page)
  await page.waitForTimeout(1200)
  const box = room.locator('.mirror .canvas').first()
  await expect(box).not.toHaveClass(/moving/)
  expect(
    await box
      .locator('img')
      .first()
      .evaluate(e => getComputedStyle(e).opacity),
  ).toBe('1')
})

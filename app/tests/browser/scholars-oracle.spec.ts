import { test, expect } from '@playwright/test'
for (const width of [390, 1366])
  test('Scholar Oracle is visible and starts existing independent practice ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/trials')
    const oracle = page.getByRole('article', { name: "Scholar's Oracle" })
    await expect(oracle).toBeVisible()
    await oracle.getByText('Five-competency evidence', { exact: true }).click()
    await expect(oracle.locator('.competencies progress')).toHaveCount(5)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await oracle.getByRole('button', { name: 'Begin Oracle study mission' }).click()
    await expect(page).toHaveURL(/#\/study$/)
  })

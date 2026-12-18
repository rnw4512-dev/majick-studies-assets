import { test, expect } from '@playwright/test'

for (const width of [390, 1366]) {
  test('Back stays in Aetheria and unwinds Atelier tabs before rooms at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/council')
    const back = page.getByRole('button', { name: 'Back', exact: true })
    await expect(back).toBeInViewport()
    await page.goto('/#/atelier')
    const tabs = page.getByRole('navigation', { name: 'Enchanted Atelier' })
    await tabs.getByRole('button', { name: 'Magic Vault' }).click()
    await expect(page.getByRole('region', { name: 'Apology gift' })).toBeVisible()
    await back.click()
    await expect(tabs.getByRole('button', { name: 'Potion Workshop' })).toHaveAttribute('aria-current', 'page')
    await back.click()
    await expect(page).toHaveURL(/#\/council$/)
    await back.click()
    await expect(page).toHaveURL(/#\/home$/)
    await expect(back).toHaveCount(0)
  })
}

test('Back from a direct story link reaches Study Hall then home', async ({ page }) => {
  await page.goto('/#/study/story')
  const back = page.getByRole('button', { name: 'Back', exact: true })
  await back.click()
  await expect(page).toHaveURL(/#\/study$/)
  await page.getByRole('button', { name: 'Study toolkit' }).click()
  await back.click()
  await expect(page).toHaveURL(/#\/study$/)
  await back.click()
  await expect(page).toHaveURL(/#\/home$/)
})

import { test, expect } from '@playwright/test'
test.use({ storageState: { cookies: [], origins: [] } })
// A first visit opens on D670, the course being studied now; D668 is marked completed.
test('a new visitor starts on D670', async ({ page }) => {
  await page.goto('/#/study')
  const course = page.getByRole('combobox', { name: 'Course', exact: true })
  await expect(course).toHaveValue('D670')
  await expect(page.getByRole('heading', { name: 'D670 · Elementary Literacy Methods' })).toBeVisible()
  await expect(page.getByRole('option', { name: 'D668 — Elementary Literacy Curriculum (completed)' })).toBeAttached()
})

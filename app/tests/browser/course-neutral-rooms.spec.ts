import { test, expect } from '@playwright/test'
// With D670 chosen, every room follows it; D669-only extras appear only for D669.
test('rooms follow the chosen course', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(String(e)))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/observatory')
  const course = page.getByRole('combobox', { name: 'Course', exact: true })
  await expect(page.getByRole('heading', { name: 'Your exam readiness constellation' })).toBeVisible()
  for (const name of ['Story adventure', 'Oracle Lens investigations', 'Whole-course assessment history'])
    await expect(page.getByRole('heading', { name })).toBeVisible()
  await course.selectOption('D670')
  await expect(page.getByRole('heading', { name: 'Your learning constellation' })).toBeVisible()
  await expect(page.getByText('✦ D670 · Elementary Literacy Methods')).toBeVisible()
  await expect(page.getByRole('button', { name: /practice test/ })).toHaveCount(0)
  for (const name of ['Story adventure', 'Oracle Lens investigations', 'Whole-course assessment history'])
    await expect(page.getByRole('heading', { name })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Interactive game practice' })).toBeVisible()

  await page.goto('/#/journal')
  await expect(page.getByRole('combobox', { name: 'Course', exact: true })).toHaveValue('D670')
  await expect(page.getByRole('region', { name: "Scholar's Grimoire" })).toBeVisible()

  await page.goto('/#/games')
  await expect(page.getByRole('heading', { name: 'The Performance Trial' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Classic realm games' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Oracle Lens/ })).toHaveCount(0)
  await page.getByRole('combobox', { name: 'Course', exact: true }).selectOption('D669')
  await expect(page.getByRole('heading', { name: 'Classic realm games' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Oracle Lens/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: "The Scholar's Trial" })).toBeVisible()

  await page.goto('/#/study/story')
  await expect(page.getByRole('heading', { name: 'The Whispering Library' }).first()).toBeVisible()
  expect(errors).toEqual([])
})

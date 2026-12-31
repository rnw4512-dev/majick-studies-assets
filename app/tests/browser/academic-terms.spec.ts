import { expect, test } from '@playwright/test'

for (const width of [390, 1366]) {
  test(
    'academic term planner preserves schedule, independent assessments and external passes at ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.clock.setFixedTime(new Date('2030-01-20T12:00:00'))
      await page.goto('/#/observatory')
      const panel = page.locator('details.academic-terms')
      await panel.locator('summary').click()
      await panel.getByRole('button', { name: 'New term' }).click()
      await panel.getByLabel('Term name').fill('Spring term')
      await panel.getByLabel('Term start').fill('2030-01-01')
      await panel.getByLabel('Term end').fill('2030-06-30')
      await panel.getByRole('button', { name: 'Save term', exact: true }).click()
      await expect(panel.getByRole('heading', { name: 'Spring term' })).toBeVisible()
      await panel.getByRole('button', { name: 'Paste course schedule' }).click()
      await panel.getByLabel('Course schedule rows').fill('bad row')
      await panel.getByRole('button', { name: 'Preview schedule' }).click()
      await expect(panel.getByRole('alert')).toContainText('Line 1')
      await panel
        .getByLabel('Course schedule rows')
        .fill(
          'ABC123 | Course Alpha | 3 | PA + OA | 2030-01-01 | 2030-02-01\nDEF234 | Course Beta | 3 | OA | 2030-02-01 | 2030-03-01',
        )
      await panel.getByRole('button', { name: 'Preview schedule' }).click()
      await panel.getByRole('button', { name: 'Confirm schedule import' }).click()
      await expect(panel.getByText('Materials not installed yet.', { exact: false }).first()).toBeVisible()
      await expect(panel.locator('summary')).toContainText('0/18 CUs')
      await panel.getByRole('button', { name: 'Record PA milestone for ABC123' }).click()
      await panel.getByLabel('Assessment milestone status').selectOption('passed')
      await panel.getByLabel('Assessment milestone date').fill('2030-01-19')
      await panel.getByRole('button', { name: 'Save assessment milestone' }).click()
      await expect(panel.getByText('PA: passed 2030-01-19')).toBeVisible()
      await expect(panel.locator('summary')).toContainText('0/18 CUs')
      await panel.getByRole('button', { name: 'Record status for ABC123' }).click()
      await panel.getByLabel('New course status').selectOption('passed')
      await panel.getByLabel('Actual pass date').fill('2030-01-20')
      await panel.getByRole('button', { name: 'Confirm academic status' }).click()
      await expect(panel.locator('summary')).toContainText('3/18 CUs')
      await expect(panel.getByText('You could ask about starting DEF234 early.', { exact: false })).toBeVisible()
      await page.reload()
      await panel.locator('summary').click()
      await expect(panel.getByText('PA: passed 2030-01-19')).toBeVisible()
      await expect(panel.locator('summary')).toContainText('3/18 CUs')
      await expect(panel.getByText('Reported pass: 2030-01-20')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    },
  )
}

test('confirmed pass for an installed course archives its existing material without requiring attendance', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2030-01-20T12:00:00'))
  await page.goto('/#/observatory')
  const panel = page.locator('details.academic-terms')
  await panel.locator('summary').click()
  await panel.getByRole('button', { name: 'New term' }).click()
  await panel.getByLabel('Term name').fill('Test term')
  await panel.getByLabel('Term start').fill('2030-01-01')
  await panel.getByLabel('Term end').fill('2030-06-30')
  await panel.getByRole('button', { name: 'Save term', exact: true }).click()
  await panel.getByRole('button', { name: 'Paste course schedule' }).click()
  await panel.getByLabel('Course schedule rows').fill('D670 | Installed course | 3 | PA | 2030-01-01 | 2030-02-01')
  await panel.getByRole('button', { name: 'Preview schedule' }).click()
  await panel.getByRole('button', { name: 'Confirm schedule import' }).click()
  await expect(panel.getByText('Portfolio status: active.', { exact: false })).toBeVisible()
  await panel.getByRole('button', { name: 'Record status for D670' }).click()
  await panel.getByLabel('New course status').selectOption('passed')
  await expect(panel.getByRole('checkbox', { name: /Also mark the installed course passed/ })).toBeChecked()
  await panel.getByRole('button', { name: 'Confirm academic status' }).click()
  await expect(panel.getByText('Portfolio status: passed.', { exact: false })).toBeVisible()
  await expect(panel.locator('summary')).toContainText('3/18 CUs')
  await page.reload()
  await panel.locator('summary').click()
  await expect(panel.getByText('Portfolio status: passed.', { exact: false })).toBeVisible()
})

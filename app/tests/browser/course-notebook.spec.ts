import { expect, test } from '@playwright/test'

for (const width of [390, 1366]) {
  test('built-in course notebook supports private new material and original recall at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    await page.goto('/#/study')
    const course = page.getByRole('combobox', { name: 'Course', exact: true })
    await course.selectOption('D669')
    const panel = page.locator('details.course-notebook')
    await panel.locator('summary').first().click()
    await panel.getByRole('button', { name: 'Add lesson notes' }).click()
    await panel.getByLabel('Section', { exact: true }).fill('Section 1')
    await panel.getByLabel('Lesson', { exact: true }).fill('Lesson 1')
    await panel.getByLabel('Topic (optional)').fill('Example topic')
    await panel.getByLabel('Lesson notes', { exact: true }).fill('Personal concept explanation.')
    await panel.getByLabel('Original recall cards', { exact: false }).fill('What should I recall? | A personal answer.')
    await panel.getByRole('button', { name: 'Preview notes' }).click()
    await panel.getByRole('checkbox', { name: /I reviewed these notes/ }).check()
    await panel.getByRole('button', { name: 'Save private notes' }).click()
    await expect(panel.locator('summary').first()).toContainText('1 notes')
    await panel.getByText('Section 1 · Lesson 1 · Example topic', { exact: true }).click()
    await expect(panel.getByText('Personal concept explanation.')).toBeVisible()
    await panel.getByText('What should I recall?', { exact: true }).click()
    await expect(panel.getByText('A personal answer.', { exact: true })).toBeVisible()
    await panel.getByRole('button', { name: 'Mark reviewed' }).click()
    await expect(panel.getByText('Last reviewed:', { exact: false })).toBeVisible()
    await panel.getByRole('button', { name: 'Archive note' }).click()
    await panel.getByRole('checkbox', { name: 'Show archived notes' }).check()
    await panel.getByText('Section 1 · Lesson 1 · Example topic', { exact: true }).click()
    await panel.getByRole('button', { name: 'Restore note' }).click()
    await panel.getByRole('checkbox', { name: 'Show archived notes' }).uncheck()
    await panel.getByRole('button', { name: 'Import multiple notes' }).click()
    await panel.getByLabel('Notes JSON').fill(
      JSON.stringify([
        { section: 'Section 2', lesson: 'Lesson 1', notes: 'More private notes.' },
        { section: 'Section 2', lesson: 'Lesson 2', notes: 'Second lesson notes.' },
      ]),
    )
    await panel.getByRole('button', { name: 'Preview notes' }).click()
    await panel.getByRole('checkbox', { name: /I reviewed these notes/ }).check()
    await panel.getByRole('button', { name: 'Save private notes' }).click()
    await expect(panel.locator('summary').first()).toContainText('3 notes')
    await course.selectOption('D670')
    await expect(panel.locator('summary').first()).toContainText('0 notes')
    await course.selectOption('D669')
    await page.reload()
    await expect(panel.locator('summary').first()).toContainText('3 notes')
    await page.goto('/#/observatory')
    await expect(page.getByText('3 supplemental notes · 2 not yet reviewed · 1 original recall cards.')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

import { test, expect } from '@playwright/test'
// After a practice session, the Scholar's Assessment Report shows accuracy, competencies, mistakes with lessons,
// Memory Vault scheduling and session rewards, and can start a session of just this session's mistakes.
for (const width of [390, 1366])
  test('assessment report after Quick 10 ' + width, async ({ page }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/study')
    await page.getByRole('button', { name: 'Open section 1', exact: false }).click()
    await page.getByLabel('Practice mode').selectOption('independent')
    await page.getByRole('button', { name: 'Quick 10' }).click()
    const paper = page.locator('.d669-paper')
    for (let i = 0; i < 10; i++) {
      await paper.locator('.d669-answers button').first().click()
      await page.getByRole('button', { name: i === 9 ? 'View score' : 'Next question' }).click()
    }
    const report = page.getByRole('region', { name: "Scholar's Assessment Report" })
    await expect(report).toBeVisible()
    await expect(report.getByText(/% graded accuracy/)).toBeVisible()
    await expect(report.getByRole('region', { name: 'Competency breakdown' }).locator('.competency')).toHaveCount(5)
    await expect(
      report
        .getByRole('region', { name: 'Session rewards' })
        .getByText(/^\+\d+$/)
        .first(),
    ).toBeVisible()
    const misses = await report.getByRole('region', { name: 'Mistake review' }).locator('details').count()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: `/tmp/shots/report-${width}.png`, fullPage: true })
    if (misses) {
      await expect(
        report.getByText(misses + ' missed answers scheduled in Box 1 for review after one day.'),
      ).toBeVisible()
      await report.getByRole('button', { name: "Repair this session's mistakes (" + misses + ')' }).click()
      await expect(page.getByText(new RegExp('Question 1 of ' + misses + '\\b'))).toBeVisible()
    }
  })

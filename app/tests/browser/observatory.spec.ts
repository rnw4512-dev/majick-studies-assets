import { expect, test } from '@playwright/test'
import { sectionPractice } from '../../src/core/d669-content'
test('Observatory launches targeted practice and preserves unfinished session and evidence', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/observatory')
  const report = page.getByRole('region', { name: 'D669 OA readiness' })
  await expect(report).toBeVisible()
  await expect(report.getByText('0 / 0 attempted')).toBeVisible()
  await report.getByRole('button', { name: 'Practice section 2', exact: true }).click()
  const q = sectionPractice(1, 'independent')[0]
  await expect(page.getByRole('heading', { name: q.prompt })).toBeVisible()
  await page.getByRole('button', { name: q.options.find(x => x !== q.answer)!, exact: true }).click()
  await page.getByRole('link', { name: 'OA readiness', exact: true }).click()
  await expect(
    report.getByText('Coverage: 1/' + sectionPractice(1, 'independent').length, { exact: false }),
  ).toBeVisible()
  await expect(report.getByRole('link', { name: 'Resume saved session' })).toBeVisible()
  await expect(report.getByRole('button', { name: 'Practice section 2', exact: true })).toBeDisabled()
  await page.reload()
  await report.getByRole('link', { name: 'Resume saved session' }).click()
  await expect(page.getByText(q.why, { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

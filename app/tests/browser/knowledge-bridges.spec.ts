import { expect, test } from '@playwright/test'
test.use({ storageState: { cookies: [], origins: [] } })

test('curated connections remain separate from course readiness and a disabled connection stays disabled', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 844 })
  await page.goto('/#/observatory')
  const picker = page.getByRole('combobox', { name: 'Course', exact: true })
  await picker.selectOption('D670')
  const panel = page.locator('details.knowledge-bridges')
  await panel.locator('summary').click()
  const row = panel
    .locator('.bridge-row')
    .filter({ has: page.getByRole('heading', { name: 'meaningful reading fluency', exact: true }) })
  await expect(row).toBeVisible()
  await expect(row).toContainText('D669')
  await expect(row.getByText('No independent evidence', { exact: true })).toHaveCount(2)
  await row.getByRole('button', { name: 'Disable meaningful reading fluency connection' }).click()
  await expect(row.getByRole('button', { name: 'Enable meaningful reading fluency connection' })).toBeVisible()
  await page.reload()
  await panel.locator('summary').click()
  await expect(row.getByRole('button', { name: 'Enable meaningful reading fluency connection' })).toBeVisible()
  await row.getByRole('button', { name: 'Enable meaningful reading fluency connection' }).click()
  await expect(row.getByRole('button', { name: 'Practice linked concept meaningful reading fluency' })).toBeEnabled()
  await expect(page.getByRole('region', { name: 'D670 learning progress' })).toContainText('0 / 0 attempted')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('reviewed connections work with future course packs and continue a genuine saved practice session on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const pack = {
    version: 1,
    id: 'BRIDGE9',
    title: 'Fictional reading practice',
    assessment: 'PA',
    sections: [{ id: 'bridge9-s1', title: 'Reading aloud', lessons: [{ id: 'bridge9-l1', title: 'Read in phrases' }] }],
    questions: [
      {
        id: 'bridge9-q1',
        section: 'Section 1',
        lessonId: 'bridge9-l1',
        conceptId: 'bridge9-phrasing',
        review: 'approved-original',
        prompt: 'A fictional reader pauses after every word. What might support phrasing?',
        options: ['Model meaningful phrases.', 'Require faster reading without attending to meaning.'],
        answer: 'Model meaningful phrases.',
        why: 'Grouping words can support meaning.',
      },
      {
        id: 'bridge9-q2',
        section: 'Section 1',
        lessonId: 'bridge9-l1',
        conceptId: 'bridge9-phrasing',
        review: 'approved-original',
        prompt: 'A fictional reader reads smoothly but misses the point. What should the teacher check?',
        options: ['Understanding.', 'Only the fastest time recorded.'],
        answer: 'Understanding.',
        why: 'Fluency supports comprehension.',
      },
    ],
  }
  await page.goto('/#/study')
  await page.getByText('Course Creator & Study Materials', { exact: true }).click()
  await page.getByRole('button', { name: 'Import pack', exact: true }).click()
  await page.getByLabel('Course pack JSON').fill(JSON.stringify(pack))
  await page.getByRole('button', { name: 'Preview import' }).click()
  await page.getByRole('checkbox', { name: /I reviewed the material/ }).check()
  await page.getByRole('button', { name: 'Save and study course' }).click()
  await expect(page.getByRole('combobox', { name: 'Course', exact: true })).toHaveValue('BRIDGE9')
  await page.goto('/#/observatory')
  const panel = page.locator('details.knowledge-bridges')
  await panel.locator('summary').click()
  await expect(panel).toContainText('No verified concept connections')
  await panel.getByRole('button', { name: 'Add reviewed concept connection' }).click()
  await panel.getByRole('combobox', { name: 'Related course', exact: true }).selectOption('D670')
  await panel
    .getByRole('combobox', { name: 'Related course concept', exact: true })
    .selectOption('meaningful-reading-fluency')
  await panel.getByRole('combobox', { name: 'Current course concept', exact: true }).selectOption('bridge9-phrasing')
  await panel
    .getByLabel('How are these concepts related?')
    .fill('Both attend to phrasing and meaning, while requiring independent practice in this course.')
  await expect(panel.getByRole('button', { name: 'Confirm concept connection' })).toBeDisabled()
  await panel.getByRole('checkbox', { name: /I reviewed the concepts/ }).check()
  await panel.getByRole('button', { name: 'Confirm concept connection' }).click()
  await expect(panel).toContainText('Your reviewed connection')
  await page.reload()
  await panel.locator('summary').click()
  await expect(panel).toContainText('Both attend to phrasing and meaning')
  await panel.getByRole('button', { name: 'Practice linked concept phrasing' }).click()
  await expect(page).toHaveURL(/#\/study/)
  await expect(page.getByRole('heading', { name: pack.questions[0].prompt })).toBeVisible()
  await page.goto('/#/observatory')
  await panel.locator('summary').click()
  // The link cannot start another session over the unanswered saved practice.
  await expect(panel).toContainText('Resume or finish your existing session first.')
  await expect(panel.getByRole('button', { name: 'Practice linked concept phrasing' })).toHaveCount(0)
  await panel.getByRole('link', { name: 'Resume saved practice' }).click()
  await expect(page.getByRole('heading', { name: pack.questions[0].prompt })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

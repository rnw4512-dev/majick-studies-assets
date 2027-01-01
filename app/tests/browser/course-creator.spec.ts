import { test, expect } from '@playwright/test'

test.use({ storageState: { cookies: [], origins: [] } })

test('creates private notes-only course, appends lessons, remembers study selection and leaves built-ins intact', async ({
  page,
}) => {
  await page.goto('/#/study')
  const picker = page.getByRole('combobox', { name: 'Course', exact: true })
  await expect(picker).toHaveValue('D670')
  await page.getByText('Course Creator & Study Materials', { exact: true }).click()
  await page.getByLabel('Course code').fill('X123')
  await page.getByLabel('Course title', { exact: true }).fill('Field Observation')
  await page.getByLabel('Section title').fill('Observation')
  await page.getByLabel('Lesson title').fill('Recording change')
  await page.getByLabel('Topic title (optional)').fill('Plant growth')
  await page.getByLabel('Lesson notes (one key idea per line)').fill('Measure the stem.\nRecord the evidence.')
  await page.getByRole('button', { name: 'Preview course' }).click()
  await expect(page.getByRole('button', { name: 'Save and study course' })).toBeDisabled()
  await expect(picker).toHaveValue('D670')
  await page.getByRole('checkbox', { name: /I reviewed the material/ }).check()
  await page.getByRole('button', { name: 'Save and study course' }).click()
  await expect(picker).toHaveValue('X123')
  await expect(page.getByRole('heading', { name: 'X123 · Field Observation', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Guided section 1', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: 'Open section 1' }).click()
  await expect(page.getByText('Measure the stem.', { exact: true }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Add lesson', exact: true }).click()
  await page.getByLabel('Lesson title').fill('Comparing observations')
  await page.getByLabel('Lesson notes (one key idea per line)').fill('Compare two measurements.')
  await page.getByRole('button', { name: 'Preview lesson' }).click()
  await page.getByRole('checkbox', { name: /I reviewed the material/ }).check()
  await page.getByRole('button', { name: 'Save and study course' }).click()
  await expect(page.getByText('X123 saved. You can now study it below.')).toBeVisible()
  await page.reload()
  await expect(picker).toHaveValue('X123')
  await expect(page.getByText('Measure the stem.', { exact: true }).first()).toBeVisible()
  await expect(page.getByRole('option', { name: 'Comparing observations', exact: true })).toBeAttached()
  await page.goto('/#/games')
  await expect(picker).toHaveValue('X123')
  await expect(page.getByRole('region', { name: 'Private course games' })).toBeVisible()
  await picker.selectOption('D670')
  await expect(page.getByRole('heading', { name: 'Classic realm games' })).toBeVisible()
  await page.goto('/#/study')
  await expect(picker).toHaveValue('D670')
  await picker.selectOption('X123')
  await expect(picker).toHaveValue('X123')
  await picker.selectOption('D668')
  await expect(page.getByRole('heading', { name: 'D668 · Elementary Literacy Curriculum' })).toBeVisible()
  await page.reload()
  await expect(picker).toHaveValue('D668')
})

test('imports an original question with review, records an attempt, and rejects a changed saved question', async ({
  page,
}) => {
  const pack = {
    version: 1,
    id: 'X456',
    title: 'Sample reasoning course',
    assessment: 'PA',
    sections: [
      {
        id: 'x456-s1',
        title: 'Observation',
        lessons: [{ id: 'x456-l1', title: 'Recording results', keyIdeas: ['Use consistent units.'] }],
      },
    ],
    questions: [
      {
        id: 'x456-q1',
        section: 'Section 1',
        lessonId: 'x456-l1',
        conceptId: 'x456-units',
        review: 'approved-original',
        prompt: 'You measured three seedlings. Which method makes the records comparable?',
        options: ['Use centimeters each time.', 'Switch between centimeters and inches without noting the unit.'],
        answer: 'Use centimeters each time.',
        why: 'Consistent units support meaningful comparisons.',
      },
    ],
  }
  await page.goto('/#/study')
  await page.getByText('Course Creator & Study Materials', { exact: true }).click()
  await page.getByRole('button', { name: 'Import pack', exact: true }).click()
  await page.getByLabel('Course pack JSON').fill(JSON.stringify(pack))
  await page.getByRole('button', { name: 'Preview import' }).click()
  await expect(page.getByRole('button', { name: 'Save and study course' })).toBeDisabled()
  await page.getByRole('checkbox', { name: /I reviewed the material/ }).check()
  await page.getByRole('button', { name: 'Save and study course' }).click()
  await expect(page.getByRole('combobox', { name: 'Course', exact: true })).toHaveValue('X456')
  await page.getByRole('button', { name: 'Independent section 1', exact: true }).click()
  await page.getByRole('button', { name: pack.questions[0].answer, exact: true }).click()
  await expect(page.getByText(pack.questions[0].why, { exact: true }).first()).toBeVisible()
  await page.reload()
  await expect(page.getByText(pack.questions[0].why, { exact: true }).first()).toBeVisible()
  await page.getByText('Course Creator & Study Materials', { exact: true }).click()
  await page.getByRole('button', { name: 'Import pack', exact: true }).click()
  await page.getByRole('button', { name: 'Load existing pack into editor' }).click()
  expect(JSON.parse(await page.getByLabel('Course pack JSON').inputValue())).toEqual(pack)
  pack.questions[0].why = 'Changed after being answered.'
  await page.getByLabel('Course pack JSON').fill(JSON.stringify(pack))
  await page.getByRole('button', { name: 'Preview import' }).click()
  await expect(
    page.getByRole('alert').filter({ hasText: 'Existing reviewed question must remain unchanged' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Save and study course' })).toHaveCount(0)
})

import { test, expect } from '@playwright/test'
test.use({ storageState: { cookies: [], origins: [] } })
test('private course follows across study, observatory, journal, vault and Trial Chamber with isolated saved notes', async ({
  page,
}) => {
  const pack = {
    version: 1,
    id: 'X789',
    title: 'Observation methods',
    assessment: 'OA',
    sections: [{ id: 'x789-s1', title: 'Measurement', lessons: [{ id: 'x789-l1', title: 'Recording results' }] }],
    blueprint: { minutes: 12, questions: 2, weights: [1] },
    glossary: [['Unit', 'A standard measurement']],
    questions: [
      {
        id: 'x789-q1',
        section: 'Section 1',
        lessonId: 'x789-l1',
        conceptId: 'x789-records',
        review: 'approved-original',
        prompt: 'A gardener compares seedlings. Which recording method helps?',
        options: ['Use centimeters.', 'Use unrecorded mixed units.'],
        answer: 'Use centimeters.',
        why: 'Consistent units allow comparisons.',
      },
      {
        id: 'x789-q2',
        section: 'Section 1',
        lessonId: 'x789-l1',
        conceptId: 'x789-records',
        review: 'approved-original',
        prompt: 'Two gardeners share measurements. What must the records include?',
        options: ['The unit.', 'Only a numeral without its unit.'],
        answer: 'The unit.',
        why: 'Units give the number meaning.',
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
  const picker = page.getByRole('combobox', { name: 'Course', exact: true })
  await expect(picker).toHaveValue('X789')
  await page.goto('/#/observatory')
  await expect(picker).toHaveValue('X789')
  await expect(page.getByText('✦ X789 · Observation methods')).toBeVisible()
  await page.goto('/#/journal')
  await expect(picker).toHaveValue('X789')
  await page.getByLabel('Personal notes').fill('My private observation notes')
  await page.getByRole('button', { name: 'Save Grimoire' }).click()
  await expect(page.getByText('Grimoire saved.')).toBeVisible()
  await picker.selectOption('D668')
  await expect(page.getByLabel('Personal notes')).toHaveValue('')
  await picker.selectOption('X789')
  await expect(page.getByLabel('Personal notes')).toHaveValue('My private observation notes')
  await page.getByRole('button', { name: 'Enchanted Lexicon' }).click()
  await expect(page.getByText('Unit', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Memory Vault' }).click()
  await expect(page.getByRole('heading', { name: 'Your Vault is ready' })).toBeVisible()
  await page.goto('/#/trials')
  await expect(picker).toHaveValue('X789')
  await expect(page.getByLabel('Practice time')).toHaveValue('12')
  await page.getByRole('button', { name: 'Take the 2-question practice test' }).click()
  await expect(page.getByRole('heading', { name: 'Question 1 of 2' })).toBeVisible()
  await page.getByRole('button', { name: 'Use centimeters.', exact: true }).click()
  await page.getByRole('button', { name: 'Next question' }).click()
  await page.getByRole('button', { name: 'Only a numeral without its unit.', exact: true }).click()
  await page.getByRole('button', { name: 'Review exam' }).click()
  await page.getByRole('button', { name: 'Submit final exam' }).click()
  await page.goto('/#/observatory')
  await expect(page.getByText('1 / 2 attempted', { exact: true })).toBeVisible()
  await page.goto('/#/journal')
  await page.getByRole('button', { name: 'Memory Vault' }).click()
  await expect(page.getByText('0 due now · 1 cards in your review pool')).toBeVisible()
  await page.reload()
  await expect(picker).toHaveValue('X789')
  await expect(page.getByLabel('Personal notes')).toHaveValue('My private observation notes')
})

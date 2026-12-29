import { test, expect } from '@playwright/test'
test.use({ storageState: { cookies: [], origins: [] } })

test('classic game gap appears in the Observatory and is independently rechecked in the Vault without double-counting', async ({
  page,
}) => {
  const pack = {
    version: 1,
    id: 'EVID9',
    title: 'Measurement evidence fixture',
    assessment: 'PA',
    sections: [{ id: 'evid9-s', title: 'Measurement', lessons: [{ id: 'evid9-l', title: 'Record results' }] }],
    questions: Array.from({ length: 14 }, (_, i) => ({
      id: 'evid9-q' + i,
      section: 'Section 1',
      lessonId: 'evid9-l',
      conceptId: 'evid9-units',
      review: 'approved-original',
      prompt: 'Synthetic measurement exercise ' + i,
      options: ['Unit ' + i, 'An unrelated unrecorded value'],
      answer: 'Unit ' + i,
      why: 'A measurement needs a unit.',
    })),
  }
  await page.goto('/#/study')
  await page.getByText('Course Creator & Study Materials', { exact: true }).click()
  await page.getByRole('button', { name: 'Import pack', exact: true }).click()
  await page.getByLabel('Course pack JSON').fill(JSON.stringify(pack))
  await page.getByRole('button', { name: 'Preview import' }).click()
  await page.getByRole('checkbox', { name: /I reviewed the material/ }).check()
  await page.getByRole('button', { name: 'Save and study course' }).click()
  await page.goto('/#/games')
  await page
    .getByRole('region', { name: 'Private course games' })
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: 'Memory Constellation', exact: true }) })
    .getByRole('button', { name: 'Start round' })
    .click()
  const clue = page.locator('button[data-star="clue"]').first()
  const id = await clue.getAttribute('data-clue')
  const q = pack.questions.find(q => q.id === id)!
  await clue.click()
  await page.locator(`button[data-star="answer"]:not([data-answer-id="${id}"])`).first().click()
  await expect(page.getByText('✗ Not quite', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Save and return to Game Realm' }).click()
  await page.goto('/#/observatory')
  const panel = page.locator('[aria-label="Formative learning evidence"]')
  await expect(panel).toContainText('0/1')
  await expect(panel).toContainText('1 missed')
  await expect(panel.getByRole('button', { name: /Start fresh game-informed practice/ })).toBeEnabled()
  // Independent retrieval after the short recheck window, not immediate recognition.
  await page.clock.setSystemTime(new Date(Date.now() + 11 * 60 * 1000))
  await page.goto('/#/journal')
  await page.getByRole('button', { name: 'Memory Vault' }).click()
  await expect(page.getByText('Formative game review:', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: q.answer, exact: true }).click()
  await expect(page.getByRole('heading', { name: /Correct — memory strengthened/ })).toBeVisible()
  await page.goto('/#/observatory')
  await expect(panel).toContainText('1/1')
  await expect(panel).toContainText('0 missed')
  await expect(panel).toContainText('1 prompts with game evidence')
  await expect(panel).toContainText('1 with study or recall evidence')
  await page.reload()
  await expect(panel).toContainText('1/1')
})

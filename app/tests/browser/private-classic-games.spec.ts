import { test, expect } from '@playwright/test'
test.use({ storageState: { cookies: [], origins: [] } })
test('imports reviewed material into an existing classic game and persists evidence after reload', async ({ page }) => {
  const pack = {
    id: 'LAB9',
    version: 1,
    title: 'Measurement lab',
    assessment: 'PA',
    sections: [
      {
        id: 'lab9-s',
        title: 'Measurement',
        lessons: [
          { id: 'lab9-l', title: 'Record results' },
          { id: 'lab9-notes', title: 'Notes only', keyIdeas: ['Record units.'] },
        ],
      },
    ],
    questions: Array.from({ length: 14 }, (_, i) => ({
      id: 'lab9-q' + i,
      section: 'Section 1',
      lessonId: 'lab9-l',
      conceptId: 'lab9-units',
      review: 'approved-original',
      prompt: 'Original synthetic measurement exercise ' + i,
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
  await expect(page.getByRole('combobox', { name: 'Course', exact: true })).toHaveValue('LAB9')
  const menu = page.getByRole('region', { name: 'Private course games' })
  await expect(menu.getByLabel('Lesson').locator('option')).toHaveCount(2)
  await menu
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: 'Guardian Gauntlet', exact: true }) })
    .getByRole('button', { name: 'Start round' })
    .click()
  const card = page.locator('.game-card')
  const prompt = await card.getByRole('heading', { level: 2 }).innerText()
  const q = pack.questions.find(q => prompt.includes(q.prompt) && prompt.trim().endsWith(q.prompt))!
  await card.getByRole('button', { name: q.answer, exact: false }).click()
  await expect(card.getByRole('button', { name: 'Next question' })).toBeEnabled()
  await page.getByRole('button', { name: 'Save and return to Game Realm' }).click()
  await expect(page.getByRole('region', { name: 'Classic game mastery' })).toContainText('1/1 independent correct')
  await page.reload()
  await menu.getByRole('button', { name: 'Resume saved round' }).click()
  await expect(card.getByRole('heading', { level: 2 })).toHaveText(prompt)
  await expect(card.getByRole('button', { name: 'Next question' })).toBeEnabled()
})

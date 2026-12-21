import { expect, test } from '@playwright/test'
import { d670Topics } from '../../src/core/d670-content'
import { d670ConceptMetadata } from '../../src/core/d670-concepts'

const bank = d670Topics.flatMap(topic => topic.questions)
for (const width of [390, 1366]) {
  test('Learning Oracle gives misconception feedback and adaptive replay at ' + width, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/games')
    await page.getByRole('combobox', { name: 'Course', exact: true }).selectOption('D670')
    await page.getByRole('button', { name: 'Play Learning Oracle', exact: true }).click()
    await page.getByRole('checkbox', { name: /Independent challenge/ }).check()
    const initialQuestion = bank.find(q => q.id === 'd670-v1')!
    await expect(page.getByRole('heading', { name: initialQuestion.prompt, exact: true })).toBeVisible()
    await expect(page.getByText('Apply this principle:', { exact: true })).toHaveCount(0)
    const choices = page.locator('article.decision .options button')
    const initialOrder = await choices.allTextContents()
    await page.getByRole('button', { name: 'Molecule', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Molecule', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await page.reload()
    await page.getByRole('button', { name: 'Play Learning Oracle', exact: true }).click()
    expect(await choices.allTextContents()).toEqual(initialOrder)
    await expect(page.getByRole('button', { name: 'Molecule', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: 'Submit decision' }).click()
    await expect(page.getByText('Why your choice needs review:', { exact: true })).toBeVisible()
    await expect(
      page.getByRole('status').filter({ hasText: 'Molecule is specialized scientific vocabulary.' }),
    ).toBeVisible()
    await expect(page.getByText('Apply this principle:', { exact: true })).toBeVisible()
    for (let i = 1; i < 10; i++) {
      await page.getByRole('button', { name: 'Next case', exact: true }).click()
      await expect(page.getByText(new RegExp('Case ' + (i + 1) + '/10'))).toBeVisible()
      const prompt = await page.locator('article.decision h4').innerText()
      const q = bank.find(item => item.prompt === prompt)!
      await page.getByRole('button', { name: q.answer, exact: true }).click()
      await page.getByRole('button', { name: 'Submit decision' }).click()
      await expect(page.getByText('Recommended response:', { exact: true })).toBeVisible()
    }
    await page.getByRole('button', { name: 'Next case', exact: true }).click()
    await expect(page.getByText(/Round complete: 9\/10/)).toBeVisible()
    await page.getByRole('button', { name: 'Replay', exact: true }).click()
    await expect(page.getByText(/Case 1\/10/)).toBeVisible()
    const prompt = await page.locator('article.decision h4').innerText()
    const q = bank.find(item => item.prompt === prompt)!
    expect(d670ConceptMetadata.get(q.id)?.conceptId).toBe('tier-two-academic-word-selection')
    await expect(page.getByText('Apply this principle:', { exact: true })).toHaveCount(0)
  })
}

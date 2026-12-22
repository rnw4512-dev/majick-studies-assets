import { expect, test } from '@playwright/test'
import { d670ConceptSortItems } from '../../src/core/games/d670-realm'

test.use({
  storageState: {
    cookies: [],
    origins: [{ origin: 'http://127.0.0.1:4173', localStorage: [{ name: 'aetheria-course-choice', value: 'D670' }] }],
  },
})
for (const width of [390, 1366])
  test('D670 classic evidence survives reload, ending a round and targeted practice at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/games')
    const panel = page.locator('[aria-label="Persistent classic game progress"]')
    await expect(panel).toBeVisible()
    await page.getByRole('button', { name: 'Play Concept Sort' }).click()
    const card = page.locator('.game-card')
    const prompt = await card.getByRole('heading', { level: 2 }).innerText()
    const q = d670ConceptSortItems.find(q => q.prompt === prompt)!
    expect(q).toBeDefined()
    const wrong = q.options.find(o => o !== q.answer)!
    const choose = async (option: string) => {
      const buttons = card.locator('.game-options button')
      const labels = await buttons.allTextContents()
      const i = labels.findIndex(label => label.replace(/^\s*[A-Z]\.\s*/, '').trim() === option)
      expect(i).toBeGreaterThanOrEqual(0)
      await buttons.nth(i).click()
      await expect(card.getByRole('button', { name: 'Next question' })).toBeEnabled()
    }
    await choose(wrong)
    await page.getByRole('button', { name: 'Save and return to Game Realm' }).click()
    await expect(panel.getByRole('button', { name: 'Resume recommended game' })).toBeVisible()
    await page.reload()
    await expect(panel.getByText(/Needs practice/)).toBeVisible()
    await panel.getByRole('button', { name: 'Resume recommended game' }).click()
    page.once('dialog', dialog => dialog.accept())
    await page.getByRole('button', { name: 'End game', exact: true }).click()
    await expect(panel.getByRole('button', { name: 'Practice recommended focus' })).toBeVisible()
    await panel.getByRole('link', { name: 'View concept evidence in the Observatory' }).click()
    const evidence = page.locator('[aria-label="Classic game concept evidence"]')
    await expect(evidence).toBeVisible()
    await expect(evidence.getByText(/Concept · Needs practice|Lesson topic · Needs practice/)).toBeVisible()
    await expect(evidence.getByText(/1 missed · 0 recheck/)).toBeVisible()
    await expect(evidence.getByText(/Review:/)).toBeVisible()
    await evidence.getByRole('link', { name: 'Practice in Game Realm' }).click()
    await panel.getByRole('button', { name: 'Practice recommended focus' }).click()
    await expect(card.getByRole('heading', { level: 2 })).toHaveText(q.prompt)
    await choose(q.answer)
    await page.getByRole('button', { name: 'Save and return to Game Realm' }).click()
    await expect(panel.getByText(/0 concept or topic gaps to revisit/)).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })

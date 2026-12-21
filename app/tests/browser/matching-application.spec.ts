import { expect, test } from '@playwright/test'

for (const width of [390, 1366]) {
  test(
    'matching workshops teach concept distinctions, preserve the board and reward answers at ' + width,
    async ({ page }) => {
      test.setTimeout(90000)
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/#/games')
      await page.getByRole('combobox', { name: 'Course', exact: true }).selectOption('D670')
      await page.getByRole('button', { name: 'Play Three Lenses', exact: true }).click()
      const board = page.locator('article.matching .board > div').first().getByRole('button')
      const first = 'The illustrations and story draw young readers in.'
      const second = /An illustrated story accurately depicts/
      await expect(board).toHaveCount(3)
      const order = (await board.allTextContents()).map(s => s.trim())
      expect(order).not.toEqual([
        first,
        order.find(s => second.test(s)),
        order.find(s => s.includes('bridge-building article')),
      ])
      const mode = page.getByRole('checkbox', { name: /Independent challenge/ })
      await mode.check()
      await expect(mode).toBeEnabled()
      await page.getByRole('button', { name: first, exact: true }).click()
      await page.getByRole('button', { name: 'Evaluative Lens', exact: true }).click()
      await expect(page.getByText(/Correct concept: Reader Lens/)).toBeVisible()
      await expect(page.getByText('You selected:', { exact: true })).toBeVisible()
      await expect(page.getByText('Key distinction:', { exact: true })).toBeVisible()
      await expect(page.getByText(/Examines the text’s quality/)).toBeVisible()
      await expect(page.getByText('Apply it in the classroom:', { exact: true })).toBeVisible()
      await page.getByRole('button', { name: second }).click()
      await page.getByRole('button', { name: 'Evaluative Lens', exact: true }).click()
      const rewards = page.getByRole('complementary', { name: 'Workshop rewards' })
      await expect(rewards.getByText(/^10 XP ·/)).toBeVisible()
      await expect(page.getByText(/Correct concept: Evaluative Lens/)).toBeVisible()
      const answered = (await board.allTextContents()).map(s => s.trim())
      await page.reload()
      await page.getByRole('combobox', { name: 'Course', exact: true }).selectOption('D670')
      await page.getByRole('button', { name: 'Play Three Lenses', exact: true }).click()
      await expect(board).toHaveCount(3)
      expect((await board.allTextContents()).map(s => s.trim())).toEqual(answered)
      await expect(page.getByText('Key distinction:', { exact: true })).toBeVisible()
      await expect(rewards.getByText(/^10 XP ·/)).toBeVisible()
      await page.getByRole('button', { name: 'Return to Game Realm' }).click()
      await page.getByRole('button', { name: 'Play Writing Rope', exact: true }).click()
      await page.getByRole('button', { name: /They constructed a sturdy bridge/ }).click()
      await page.getByRole('button', { name: 'Writing craft', exact: true }).click()
      await expect(page.getByText(/Correct concept: Writing craft/)).toBeVisible()
      await expect(page.getByText(/Compare the two versions and ask what construct communicates/)).toBeVisible()
    },
  )
}

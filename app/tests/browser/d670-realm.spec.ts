import { expect, test } from '@playwright/test'
import { questionCourse } from '../../src/core/games/game-course'

// D670 gets its own classic realm games, played on D670 material; D669's games, seals and Oracle Lens are untouched.
test.use({
  storageState: {
    cookies: [],
    origins: [{ origin: 'http://127.0.0.1:4173', localStorage: [{ name: 'aetheria-course-choice', value: 'D670' }] }],
  },
})
for (const width of [390, 1366])
  test('D670 classic realm games ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/games')
    await expect(page.getByRole('heading', { name: 'Classic realm games' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Oracle Lens/ })).toHaveCount(0)
    await page.getByRole('button', { name: 'Play Memory Constellation' }).click()
    const board = page.locator('.constellation'),
      clue = board.locator('[data-star=clue]')
    await expect(clue).toHaveCount(5)
    for (let i = 0; i < 5; i++) {
      const c = clue.nth(i),
        qid = (await c.getAttribute('data-clue'))!
      expect(questionCourse(qid)).toBe('D670')
      await c.click()
      await expect(c).toHaveAttribute('aria-pressed', 'true')
      const a = board.locator('[data-answer-id="' + qid + '"]')
      await a.click()
      await expect(c).toHaveClass(/linked/)
    }
    await expect(board.getByText('5/5 first-try matches · 100%')).toBeVisible()
    await expect(board.getByText('Realm Seal +25 XP', { exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await board.getByRole('button', { name: 'Return to Game Realm' }).click()

    await page.getByRole('button', { name: 'Play Guardian Gauntlet' }).click()
    const card = page.locator('.game-card')
    await expect(card.getByRole('heading', { level: 2 })).toBeVisible()
    await page.keyboard.press('1')
    await expect(card.getByText(/✓|✗/).first()).toBeVisible()

    // Switching to D669 shows its own, unplayed games and the Oracle Lens.
    await page.evaluate(() => localStorage.setItem('aetheria-course-choice', 'D669'))
    await page.reload()
    await page.goto('/#/games')
    await expect(page.getByRole('button', { name: 'Play Memory Constellation' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Play Guardian Gauntlet' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Oracle Lens/ })).toBeVisible()
  })

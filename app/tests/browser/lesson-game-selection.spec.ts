import { expect, test } from '@playwright/test'
import { d670LessonGames, canPlayRealmLesson, realmLessonBank } from '../../src/core/games/realm-content'
import { gameQuestionById } from '../../src/core/games/analytics'

test.use({
  storageState: {
    cookies: [],
    origins: [{ origin: 'http://127.0.0.1:4173', localStorage: [{ name: 'aetheria-course-choice', value: 'D670' }] }],
  },
})
for (const width of [390, 1366])
  test(
    'lesson selection pulls existing material, skips unavailable games and resumes saved scope at ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/#/games')
      const select = page.getByLabel('Practice material', { exact: true })
      await expect(select).toHaveValue('')
      const eligible = d670LessonGames.find(l => canPlayRealmLesson('d670-section-sort', l.id))!
      const unavailable = d670LessonGames.find(
        l => !canPlayRealmLesson('d670-section-sort', l.id) && canPlayRealmLesson('d670-guardian-gauntlet', l.id),
      )!
      await select.selectOption(unavailable.id)
      await expect(page.getByRole('button', { name: 'Play Concept Sort' })).toBeDisabled()
      await expect(page.getByRole('button', { name: 'Play Guardian Gauntlet' })).toBeEnabled()
      await select.selectOption(eligible.id)
      const sort = page.getByRole('button', { name: 'Play Concept Sort' })
      await expect(sort).toBeEnabled()
      await sort.click()
      const card = page.locator('.game-card')
      const prompt = await card.getByRole('heading', { level: 2 }).innerText()
      const bank = realmLessonBank('d670-section-sort', eligible.id)!
      expect(bank.ids.some(id => gameQuestionById.get(id)?.prompt === prompt)).toBe(true)
      await expect(page.getByText('Lesson practice: ' + eligible.title, { exact: true })).toBeVisible()
      await page.getByRole('button', { name: 'Save and return to Game Realm' }).click()
      await page.reload()
      await expect(select).toHaveValue('')
      await select.selectOption(unavailable.id)
      await page.getByRole('button', { name: 'Resume Concept Sort' }).click()
      await expect(card.getByRole('heading', { level: 2 })).toHaveText(prompt)
      await expect(page.getByText('Lesson practice: ' + eligible.title, { exact: true })).toBeVisible()
      await page.getByRole('button', { name: 'Save and return to Game Realm' }).click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page.evaluate(() => localStorage.setItem('aetheria-course-choice', 'D669'))
      await page.reload()
      await expect(select).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Play Concept Sort' })).toBeEnabled()
    },
  )

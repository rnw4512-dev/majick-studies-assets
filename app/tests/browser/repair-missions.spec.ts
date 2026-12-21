import { test, expect } from '@playwright/test'
import { d670Questions } from '../../src/core/d670-course'

for (const width of [390, 1366])
  test(
    'D670 Grimoire connects a missed principle to its lesson and fresh independent questions at ' + width,
    async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', e => errors.push(String(e)))
      page.on('dialog', d => d.accept())
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/#/study')
      await page.getByRole('combobox', { name: 'Course', exact: true }).selectOption('D670')
      await page.getByRole('button', { name: 'Independent section 1' }).click()
      await page.getByRole('button', { name: 'Molecule', exact: true }).click()
      await expect(page.getByText('That answer misses the mark')).toBeVisible()
      await page.goto('/#/journal')
      const g = page.getByRole('region', { name: "Scholar's Grimoire" })
      await g.getByRole('button', { name: 'Repair missions' }).click()
      await expect(g.getByRole('heading', { name: 'tier two academic word selection' })).toBeVisible()
      await expect(g.getByText('Molecule is specialized scientific vocabulary.')).toBeVisible()
      await expect(g.getByRole('button', { name: /Try new scenarios/ })).toBeDisabled()
      await g.getByRole('link', { name: 'Resume saved session' }).click()
      await page.getByRole('button', { name: 'End session', exact: true }).click()
      await page.goto('/#/journal')
      await g.getByRole('button', { name: 'Repair missions' }).click()
      await expect(
        g.getByRole('button', { name: 'Review linked lesson: Explicit Vocabulary Instruction' }),
      ).toBeEnabled()
      await g.getByRole('button', { name: 'Review linked lesson: Explicit Vocabulary Instruction' }).click()
      await expect(page.getByRole('heading', { name: 'Explicit Vocabulary Instruction', exact: true })).toBeVisible()
      await page.goto('/#/journal')
      await g.getByLabel('Personal notes').fill('Keep this note before starting a repair mission.')
      await g.getByRole('button', { name: 'Repair missions' }).click()
      await expect(g.getByRole('button', { name: /Try new scenarios/ })).toBeDisabled()
      await g.getByRole('button', { name: 'Save Grimoire' }).click()
      await expect(g.getByRole('button', { name: 'Try new scenarios (3)' })).toBeEnabled()
      await expect(page.getByLabel('Study rewards')).toContainText('0 XP')
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
      await g.getByRole('button', { name: 'Try new scenarios (3)' }).click()
      await expect(page.getByText('Independent practice · Question 1 of 3')).toBeVisible()
      const pool = d670Questions.filter(q => q.conceptId === 'tier-two-academic-word-selection' && q.id !== 'd670-v1')
      const question = pool.sort((a, b) => a.id.localeCompare(b.id))[0]
      await expect(page.getByRole('heading', { name: question.prompt, exact: true })).toBeVisible()
      await page.getByRole('button', { name: question.answer, exact: true }).click()
      await expect(page.locator('.d669-feedback strong').first()).toHaveText('Correct')
      await expect(page.getByLabel('Study rewards')).toContainText('10 XP')
      await page.reload()
      await expect(page.getByText('Independent practice · Question 1 of 3')).toBeVisible()
      await expect(page.locator('.d669-feedback strong').first()).toHaveText('Correct')
      await page.goto('/#/journal')
      await expect(g.getByLabel('Personal notes')).toHaveValue('Keep this note before starting a repair mission.')
      expect(errors).toEqual([])
    },
  )

import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { quickPractice, sectionPractice, wholeCourseTest } from '../../src/core/d669-content'

test('reads a D669 lesson, answers in independent mode and resumes with a single reward', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/study')
  await page.getByRole('button', { name: 'Open section 1' }).click()
  await expect(page.getByRole('heading', { name: 'Lesson 1.1: Introduction to Literacy Education' })).toBeVisible()

  const first = sectionPractice(0, 'independent')[0]
  await page.getByLabel('Practice mode').selectOption('independent')
  await page.getByRole('button', { name: 'Whole section' }).click()
  await expect(page.getByRole('heading', { name: first.prompt })).toBeFocused()
  await page.getByRole('button', { name: first.answer, exact: true }).click()
  await expect(page.getByText(first.why, { exact: true })).toBeVisible()
  await expect(page.locator('.magic-poof')).toHaveCount(0)
  await expect(page.getByLabel('Study rewards')).toHaveText('10 XP · 3 crystals') // 1 first-correct + 2 daily study bonus
  await page.reload()
  await expect(page.getByText(first.why, { exact: true })).toBeVisible()
  await expect(page.getByLabel('Study rewards')).toHaveText('10 XP · 3 crystals') // 1 first-correct + 2 daily study bonus
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('resumes a 50-question test and shows its score', async ({ page }) => {
  await page.goto('/#/study')
  await page.getByRole('button', { name: 'Start 50-question practice test' }).click()
  const bank = wholeCourseTest()
  for (const [index, question] of bank.entries()) {
    await expect(page.getByText('Whole-course practice test · Question ' + (index + 1) + ' of 50')).toBeVisible()
    const choice = index === 0 ? question.options.find(option => option !== question.answer)! : question.answer
    await page.getByRole('button', { name: choice, exact: true }).click()
    if (index === 0) {
      await expect(page.getByText(question.why, { exact: true })).toBeVisible()
      await page.reload()
      await expect(page.getByText(question.why, { exact: true })).toBeVisible()
    }
    await page.getByRole('button', { name: index === 49 ? 'View score' : 'Next question' }).click()
  }
  await expect(page.getByRole('heading', { name: 'D669 test score' })).toBeVisible()
  await expect(page.getByText('49 / 50 correct')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Export my progress' })).toHaveAttribute('href', '#/archive')
  await page.reload()
  await expect(page.getByText('49 / 50 correct')).toBeVisible()
})

test('real Scholar Archive exports, restores and retains a durable recovery copy', async ({ page }) => {
  await page.goto('/#/study')
  await page.getByRole('button', { name: 'Open section 1' }).click()
  await page.getByLabel('Practice mode').selectOption('independent')
  await page.getByRole('button', { name: 'Quick 10' }).click()
  const bank = quickPractice(0, 'independent',0)
  await page.getByRole('button', { name: bank[0].answer, exact: true }).click()
  await expect(page.getByLabel('Study rewards')).toHaveText('10 XP · 3 crystals') // 1 first-correct + 2 daily study bonus
  await page.goto('/#/archive')
  const exporting = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export my progress' }).click()
  const exported = await exporting
  const original = await readFile((await exported.path())!, 'utf8')
  expect(JSON.parse(original).workspace.state.rewards.xp).toBe(10)
  await page.goto('/#/study')
  await page.getByRole('button', { name: 'Next question' }).click()
  await page.getByRole('button', { name: bank[1].answer, exact: true }).click()
  await expect(page.getByLabel('Study rewards')).toHaveText('20 XP · 4 crystals') // 2 first-correct + one daily bonus
  await page.goto('/#/archive')
  await page.getByLabel('Import backup — choose a file to preview').setInputFiles({ name: 'earlier.json', mimeType: 'application/json', buffer: Buffer.from(original) })
  const restore = page.getByRole('button', { name: 'Restore selected backup' })
  await expect(restore).toBeDisabled()
  await page.getByRole('checkbox', { name: /I understand this replaces/ }).check()
  await restore.click()
  await expect(page.getByLabel('Study rewards')).toHaveText('10 XP · 3 crystals') // 1 first-correct + 2 daily study bonus
  await page.reload()
  await expect(page.getByLabel('Study rewards')).toHaveText('10 XP · 3 crystals') // 1 first-correct + 2 daily study bonus
  const retaining = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download latest retained recovery copy' }).click()
  const retained = await retaining
  const recovery = JSON.parse(await readFile((await retained.path())!, 'utf8'))
  expect(recovery.workspace.state.rewards.xp).toBe(20)
  expect(await page.evaluate(() => localStorage.getItem('moonlit_learning_v1'))).toBeNull()
  await page.goto('/#/study')
  await expect(page.getByText('Independent practice · Question 1 of 10')).toBeVisible()
  await expect(page.getByText(bank[0].why, { exact: true })).toBeVisible()
})

import { expect, test } from '@playwright/test'
import { sections, sectionPractice, wholeCourseTest } from '../../src/core/d669-content'

test('reads a D669 lesson, answers in independent mode and resumes with a single reward', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/study')
  await page.getByRole('button', { name: 'Open section 1' }).click()
  await expect(page.getByRole('heading', { name: 'Lesson 1.1: Introduction to Literacy Education' })).toBeVisible()

  const topic = sections[0].lessons[0].sublessons?.[0]
  const first = sectionPractice(0, 'independent', topic)[0]
  await page.getByLabel('Practice mode').selectOption('independent')
  await page.getByRole('button', { name: 'Whole section' }).click()
  await expect(page.getByRole('heading', { name: first.prompt })).toBeFocused()
  await page.getByRole('button', { name: first.answer, exact: true }).click()
  await expect(page.getByText(first.why, { exact: true })).toBeVisible()
  await expect(page.locator('.magic-poof')).toHaveCount(0)
  await expect(page.getByLabel('Study rewards')).toHaveText('10 XP · 1 crystal')
  await page.reload()
  await expect(page.getByText(first.why, { exact: true })).toBeVisible()
  await expect(page.getByLabel('Study rewards')).toHaveText('10 XP · 1 crystal')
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
  await page.reload()
  await expect(page.getByText('49 / 50 correct')).toBeVisible()
})

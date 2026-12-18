import { test, expect } from '@playwright/test'
import { sections } from '../../src/core/d669-content'
// The Star Scholar guides Study Hall lessons with the lesson's own text, and explains answers in guided practice only.
for (const width of [390, 1366])
  test('Star Scholar guides the lesson and explains guided answers ' + width, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/study')
    await page.getByRole('button', { name: 'Open section 1', exact: false }).click()
    const lesson = sections[0].lessons[0],
      topic = lesson.sublessons![1]
    await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption('1')
    await expect(page.getByRole('heading', { name: topic.title, exact: true })).toBeVisible()
    const guide = page.getByTestId('star-scholar')
    await expect(guide.getByRole('img', { name: 'The Star Scholar, your learning guide' })).toBeVisible()
    const objective = lesson.learningObjective ?? sections[0].learningObjective
    const first = objective ?? topic.keyIdeas![0]
    await expect(guide.locator('.tip')).toHaveText(first)
    await expect(guide.getByRole('button', { name: '← Previous tip' })).toBeDisabled()
    await guide.getByRole('button', { name: 'Next tip →' }).click()
    await expect(guide.locator('.tip')).toHaveText(objective ? topic.keyIdeas![0] : topic.keyIdeas![1])
    const box = await guide.boundingBox()
    expect(box!.width).toBeLessThanOrEqual(width)
    await page.screenshot({ path: `test-results/star-scholar-lesson-${width}.png` })
    // Switching topics restarts the guide at the first tip.
    await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption('0')
    await expect(guide.locator('.tip')).toHaveText(objective ?? lesson.sublessons![0].keyIdeas![0])
    // Guided practice: the Star Scholar gives the explanation.
    await page.getByRole('button', { name: 'Practice this topic', exact: true }).click()
    const paper = page.locator('.d669-paper')
    await paper.locator('.d669-answers button').first().click()
    await expect(paper.getByTestId('scholar-explains')).toContainText('The Star Scholar explains:')
    await page.screenshot({ path: `test-results/star-scholar-explains-${width}.png` })
  })
test('Star Scholar stays out of independent practice', async ({ page }) => {
  test.setTimeout(90000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/study')
  await page.getByRole('button', { name: 'Open section 1', exact: false }).click()
  await page.getByLabel('Practice mode').selectOption('independent')
  await page.getByRole('button', { name: 'Quick 10' }).click()
  const paper = page.locator('.d669-paper')
  await paper.locator('.d669-answers button').first().click()
  await expect(paper.locator('.d669-feedback')).toContainText('Why:')
  await expect(paper.getByTestId('scholar-explains')).toHaveCount(0)
  await expect(page.getByTestId('star-scholar')).toHaveCount(0)
})

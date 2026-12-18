import { test, expect } from '@playwright/test'
import { d670Questions, d670Content } from '../../src/core/d670-course'
// D670 on the shared course study screen: same lessons, practice and saves as D669, its own save key,
// no rewards yet, and the course choice is remembered and shared with the Trial Chamber.
for (const width of [390, 1366])
  test('D670 studies on the shared course screen ' + width, async ({ page }) => {
    test.setTimeout(60000)
    const errors: string[] = []
    page.on('pageerror', e => errors.push(String(e)))
    page.on('dialog', d => d.accept())
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/study')
    const course = page.getByRole('combobox', { name: 'Course', exact: true })
    await expect(course).toHaveValue('D669')
    await course.selectOption('D670')
    await expect(page.getByRole('heading', { name: 'D670 · Elementary Literacy Methods' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Performance Assessment rehearsal' })).toBeVisible()
    await expect(page.getByRole('button', { name: /practice test/ })).toHaveCount(0)

    // Lessons come from the D670 notes, with key terms.
    await page.getByRole('button', { name: 'Open section 1' }).click()
    await expect(page.getByRole('heading', { name: 'Explicit Vocabulary Instruction' })).toBeVisible()
    await expect(page.getByText('interleaving', { exact: true })).toBeVisible()

    // Guided practice explains a miss.
    await page.getByRole('button', { name: 'Guided topic questions (2)' }).click()
    await page.getByRole('button', { name: 'Molecule' }).click()
    await expect(page.getByText('The correct answer is')).toBeVisible()
    await expect(page.getByText('The Star Scholar explains:')).toBeVisible()
    await page.getByRole('button', { name: 'End session' }).click()

    // Independent practice is saved as evidence and survives a reload; D670 grants no rewards yet.
    await page.getByRole('button', { name: 'Course home' }).click()
    await page.getByRole('button', { name: 'Independent section 1' }).click()
    await page.getByRole('button', { name: 'Evaluate', exact: true }).click()
    await expect(page.locator('.d669-feedback strong').first()).toHaveText('Correct')
    await expect(page.getByLabel('Study rewards')).toContainText('0 XP')
    await page.reload()
    await expect(page.getByRole('combobox', { name: 'Course', exact: true })).toHaveValue('D670')
    await page.getByRole('button', { name: 'End session', exact: true }).click()
    await page.getByRole('button', { name: 'Course home' }).click()
    await expect(
      page.getByText(
        'Independent and test coverage: 1 / ' +
          d670Questions.filter(q => q.section === 'Section 1').length +
          ' attempted · 1 currently correct',
      ),
    ).toBeVisible()

    // New Section 2 content stays separate and exposes topic practice.
    await page.getByRole('button', { name: 'Open section 2' }).click()
    await expect(
      page.getByRole('heading', { name: 'Reading and Writing Instruction for Dyslexia and Dysgraphia' }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (12)' })).toBeVisible()
    await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption('1')
    await expect(
      page.getByRole('heading', {
        name: 'Developmental Language Disorder and Students with Intellectual Disabilities',
      }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (12)' })).toBeVisible()

    await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption('2')
    await expect(
      page.getByRole('heading', { name: 'Lesson 1: Inclusive Literacy Strategies — Summary and Review' }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (10)' })).toBeVisible()

    await page.getByRole('combobox', { name: 'Lesson', exact: true }).selectOption('1')
    await expect(
      page.getByRole('heading', { name: 'Introduction to Comprehensive Literacy Interventions' }),
    ).toBeVisible()
    await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption('1')
    await expect(page.getByRole('heading', { name: 'Morphology-Related Strategies' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (25)' })).toBeEnabled()
    await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption('0')
    await page.getByRole('button', { name: 'Guided topic questions (8)' }).click()
    const intro = d670Content.sections[1].lessons[1].sublessons![0]
    const mixed = d670Content.topicPractice(1, 'guided', intro, 1).questions
    const encountered = new Set<string>()
    for (const q of mixed) {
      await expect(page.getByRole('heading', { name: q.prompt, exact: true })).toBeVisible()
      await page.getByRole('button', { name: q.answer, exact: true }).click()
      await expect(page.getByText(q.source!, { exact: true })).toHaveCount(0)
      encountered.add(q.source!.startsWith('WGU') ? 'supplied' : 'original')
      if (encountered.size === 2) break
      await page.getByRole('button', { name: 'Next question', exact: true }).click()
    }
    expect(encountered.size).toBe(2)
    await page.getByRole('button', { name: 'End session' }).click()

    // The Trial Chamber follows the same course choice; D669 is still one choice away.
    await page.goto('/#/trials')
    await expect(page.getByRole('heading', { name: 'Vocabulary Intervention Rehearsal' })).toBeVisible()
    await page.getByRole('combobox', { name: 'Course', exact: true }).selectOption('D669')
    await page.goto('/#/study')
    await expect(page.getByRole('button', { name: 'Guided section 4', exact: true })).toBeVisible()
    expect(errors).toEqual([])
  })

import { test, expect } from '@playwright/test'
import { d670Questions } from '../../src/core/d670-course'
// D670 on the shared course study screen: same lessons, practice and saves as D669, its own save key,
// rewards like D669, and the course choice is remembered and shared with the Trial Chamber.
for (const width of [390, 1366])
  test('D670 studies on the shared course screen ' + width, async ({ page }) => {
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

    await page.getByRole('button', { name: 'Course home' }).click()
    await page.getByRole('button', { name: 'Open section 1' }).click()
    await page.getByRole('combobox', { name: 'Lesson', exact: true }).selectOption({ label: 'Section 1 Review' })
    await expect(
      page.getByRole('heading', { name: 'Section 1: Literacy Acquisition — Summary and Review', exact: true }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (10)' })).toBeEnabled()

    // Independent practice is saved as evidence, earns rewards and survives a reload.
    await page.getByRole('button', { name: 'Course home' }).click()
    await page.getByRole('button', { name: 'Independent section 1' }).click()
    await page.getByRole('button', { name: 'Evaluate', exact: true }).click()
    await expect(page.locator('.d669-feedback strong').first()).toHaveText('Correct')
    // D670 earns rewards like D669: a first correct independent answer gives 10 XP.
    await expect(page.getByLabel('Study rewards')).toContainText('10 XP')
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

    await page.getByRole('button', { name: 'Open section 2' }).click()
    await page.getByRole('combobox', { name: 'Lesson', exact: true }).selectOption('1')
    for (const [value, title, count] of [
      ['1', 'Morphology-Related Strategies', 17],
      ['2', 'Fluency Interventions', 14],
      ['3', 'Multicomponent Literacy Intervention', 14],
      ['4', 'Reading Comprehension Intervention', 14],
      ['5', 'Lesson 2: Comprehensive Literacy Intervention — Summary and Review', 14],
    ] as const) {
      await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption(value)
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Guided topic questions (' + count + ')' })).toBeEnabled()
    }

    await page.getByRole('combobox', { name: 'Lesson', exact: true }).selectOption('2')
    await expect(
      page.getByRole('heading', {
        name: 'Introduction to Planning Assessments for Instructional Insights and Progress Monitoring',
        exact: true,
      }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (8)' })).toBeEnabled()

    await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption('1')
    await expect(
      page.getByRole('heading', { name: 'Universal Screeners vs. Diagnostic Assessments', exact: true }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (12)' })).toBeEnabled()

    await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption('2')
    await expect(page.getByRole('heading', { name: 'Assessing Reading Comprehension', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (14)' })).toBeEnabled()

    await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption('3')
    await expect(page.getByRole('heading', { name: 'Assessing Vocabulary', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (14)' })).toBeEnabled()

    for (const [value, title, count] of [
      ['4', 'Assessing Writing', 12],
      ['5', 'Lesson 3: Assessment Planning — Summary and Review', 11],
    ] as const) {
      await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption(value)
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Guided topic questions (' + count + ')' })).toBeEnabled()
    }

    await page.getByRole('combobox', { name: 'Lesson', exact: true }).selectOption('3')
    await expect(
      page.getByRole('heading', {
        name: 'Introduction to Vocabulary Instruction and Formative Assessment Integration',
        exact: true,
      }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (8)' })).toBeEnabled()

    await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption('1')
    await expect(page.getByRole('heading', { name: 'Choosing Tier 2 Vocabulary', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (14)' })).toBeEnabled()

    await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption('2')
    await expect(
      page.getByRole('heading', {
        name: 'Introduce Target Words and Provide Student-Friendly Definitions',
        exact: true,
      }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (16)' })).toBeEnabled()

    for (const [title, count] of [
      ['Extended Vocabulary Practice', 16],
      ['Lesson 4: Vocabulary Instruction and Formative Assessment — Summary and Review', 10],
    ] as const) {
      await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption({ label: title })
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Guided topic questions (' + count + ')' })).toBeEnabled()
    }

    await page.getByRole('combobox', { name: 'Lesson', exact: true }).selectOption({ label: 'Section 2 Review' })
    await expect(
      page.getByRole('heading', { name: 'Section 2: Plans Literacy Instruction — Summary and Review', exact: true }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Guided topic questions (17)' })).toBeEnabled()

    // The Trial Chamber follows the same course choice; D669 is still one choice away.
    await page.goto('/#/trials')
    await expect(page.getByRole('heading', { name: 'Vocabulary Intervention Rehearsal' })).toBeVisible()
    await page.getByRole('combobox', { name: 'Course', exact: true }).selectOption('D669')
    await page.goto('/#/study')
    await expect(page.getByRole('button', { name: 'Guided section 4', exact: true })).toBeVisible()
    expect(errors).toEqual([])
  })

import { test, expect, type Page } from '@playwright/test'
import {
  questions,
  sections,
  topicPractice,
  belongsToTopic,
  belongsToLesson,
  quickPractice,
  assessmentEligible,
  lessonPractice,
  sectionPractice,
} from '../../src/core/d669-content'
import { newWorkspace } from '../../src/core/workspace'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
import { updateStudy } from '../../src/core/d669-study'
async function open(page: Page, section: number, lesson: number, topic: number) {
  await page.goto('/#/study')
  await page.getByRole('button', { name: 'Open section ' + (section + 1), exact: false }).click()
  await expect(page.getByRole('combobox', { name: 'Lesson', exact: true })).toBeEnabled()
  await page.getByRole('combobox', { name: 'Lesson', exact: true }).selectOption(String(lesson))
  await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption(String(topic))
  await expect(
    page.getByRole('heading', { name: sections[section].lessons[lesson].sublessons![topic].title, exact: true }),
  ).toBeVisible()
}
async function finish(page: Page, bank: ReturnType<typeof topicPractice>['questions']) {
  for (const [i, q] of bank.entries()) {
    await expect(page.getByRole('heading', { name: q.prompt, exact: true })).toBeVisible()
    await page.getByRole('button', { name: q.answer, exact: true }).click()
    await page.getByRole('button', { name: i === bank.length - 1 ? 'View score' : 'Next question' }).click()
  }
  await expect(page.getByRole('heading', { name: 'Practice score' })).toBeVisible()
}
for (const width of [390, 1366])
  test.describe('Guided practice ' + width, () => {
    test.beforeEach(async ({ page }) => {
      test.setTimeout(90000)
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
    })
    test('guided multisensory and fluency questions match exact open topic ' + width, async ({ page }) => {
      await open(page, 0, 1, 2)
      const t = sections[0].lessons[1].sublessons![2],
        bank = topicPractice(0, 'guided', t, 1).questions
      // Preserve the original mappings and the new explicitly mapped multisensory question.
      expect(bank.map(q => q.id).sort()).toEqual(
        [
          'd669-oa-exp-b2-006',
          'd669-oa-multi-01',
          'd669-oa-multi-02',
          'd669-oa-multi-03',
          'd669-quality-dec12-04',
          'd669-s1-l2-learning-styles',
          'd669-s1-l2-multi-listen',
          'd669-s1-l2-multi-sort',
          'd669-s1-l2-multi-trace',
          'd669-s1-l2-word-map-cat',
          'd669-wgu-s1-03',
          'd669-wgu-s1-04',
          'd669-wgu-s1-13',
        ].sort(),
      )
      expect(bank.every(q => belongsToTopic(q, t))).toBe(true)
      await page.getByRole('button', { name: 'Practice this topic', exact: true }).click()
      await finish(page, bank)
      await page.getByRole('button', { name: 'Course home' }).click()
      await page.getByRole('button', { name: 'Open section 2' }).click()
      await page.getByRole('combobox', { name: 'Lesson', exact: true }).selectOption('2')
      const fluency = sections[1].lessons[2].sublessons![0],
        fluencyBank = topicPractice(1, 'guided', fluency, 2).questions
      expect(fluencyBank.every(q => belongsToTopic(q, fluency))).toBe(true)
      await page.getByRole('button', { name: 'Practice this topic', exact: true }).click()
      await finish(page, fluencyBank)
    })
    test('guided session resumes and rotates completed answers behind unseen questions ' + width, async ({ page }) => {
      await open(page, 0, 0, 1)
      const t = sections[0].lessons[0].sublessons![1],
        bank = topicPractice(0, 'guided', t, 0).questions
      await page.getByRole('button', { name: 'Practice this topic', exact: true }).click()
      // Complete the session with two correct and the remaining wrong, so the
      // latest-wrong items precede the two correctly answered items next time.
      for (const [i, q] of bank.entries()) {
        await expect(page.getByRole('heading', { name: q.prompt, exact: true })).toBeVisible()
        await page
          .getByRole('button', { name: i < 2 ? q.answer : q.options.find(o => o !== q.answer)!, exact: true })
          .click()
        if (i === 0) {
          await expect(page.getByText(q.why, { exact: true })).toBeVisible()
          await expect(page.getByRole('button', { name: 'Next question' })).toBeEnabled()
          await page.reload()
          await expect(page.getByText(q.why, { exact: true })).toBeVisible()
        }
        await page.getByRole('button', { name: i === bank.length - 1 ? 'View score' : 'Next question' }).click()
      }
      await page.getByRole('button', { name: 'Return to lesson' }).click()
      await page.getByRole('button', { name: 'Practice this topic', exact: true }).click()
      const expected = topicPractice(
        0,
        'guided',
        t,
        0,
        bank.map((q, i) => ({ question: q.id, mode: 'guided', correct: i < 2 })),
      ).questions
      expect(expected.slice(-2).map(q => q.id)).toEqual(bank.slice(0, 2).map(q => q.id))
      await finish(page, expected)
    })
    test('fallback scope is explicit and empty topic is disabled when present ' + width, async ({ page }) => {
      await open(page, 0, 1, 3)
      await expect(
        page.getByText(/This part has no questions of its own — practicing Lesson 2 questions/),
      ).toBeVisible()
      const empty = sections
        .flatMap((s, si) => s.lessons.flatMap((l, li) => (l.sublessons ?? []).map((t, ti) => ({ si, li, ti, t }))))
        .find(p => !topicPractice(p.si, 'guided', p.t, p.li).questions.length)
      // If all production topics are covered, unit test exercises the empty-topic contract.
      if (empty) {
        await page.getByRole('button', { name: 'Course home' }).click()
        await page.getByRole('button', { name: 'Open section ' + (empty.si + 1) }).click()
        await page.getByRole('combobox', { name: 'Lesson', exact: true }).selectOption(String(empty.li))
        await page.getByRole('combobox', { name: 'Topic', exact: true }).selectOption(String(empty.ti))
        await expect(page.getByRole('button', { name: 'Practice this topic', exact: true })).toBeDisabled()
        await expect(page.getByText('No practice questions are linked to this topic yet.')).toBeVisible()
      }
    })

    test('Lesson 3 quiz scope and current-lesson Quick 10 ' + width, async ({ page }) => {
      await open(page, 1, 2, 5)
      await expect(
        page.getByText('This part has no questions of its own — practicing Lesson 3 questions.', { exact: true }),
      ).toBeVisible()
      const bank = quickPractice(1, 'guided', 2)
      expect(bank).toHaveLength(10)
      expect(bank.every(q => belongsToLesson(q, sections[1].lessons[2]))).toBe(true)
      await page.getByRole('button', { name: 'Quick 10' }).click()
      await finish(page, bank)
    })
    test('Exam Day weakest topic still launches independent practice ' + width, async ({ page }) => {
      await page.goto('/#/trials')
      await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
      const owner = 'aetheria-local-scholar',
        w = newWorkspace(owner, '2026-12-06T00:00:00Z')
      const t = sections[0].lessons[1].sublessons![2],
        q = questions.find(q => q.section === 'Section 1' && assessmentEligible(q) && belongsToTopic(q, t))!
      updateStudy(w.state, d =>
        d.attempts.push({
          question: q.id,
          chosen: q.options.find(o => o !== q.answer)!,
          correct: false,
          mode: 'independent',
        }),
      )
      await page.evaluate(
        async ({ json, owner, dbName, storeName }) => {
          const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const r = indexedDB.open(dbName)
            r.onsuccess = () => resolve(r.result)
            r.onerror = () => reject(r.error)
          })
          await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(storeName, 'readwrite')
            tx.objectStore(storeName).put(JSON.parse(json), owner)
            tx.oncomplete = () => resolve()
            tx.onabort = () => reject(tx.error)
          })
          db.close()
        },
        { json: JSON.stringify(w), owner, dbName: LOCAL_DB, storeName: LOCAL_STORE },
      )
      await page.reload()
      const row = page.locator('.risk-row').filter({ has: page.getByRole('heading', { name: t.title, exact: true }) })
      await row.getByRole('button', { name: 'Practice this topic' }).click()
      await expect(page.getByRole('article', { name: 'Independent practice' })).toBeVisible()
      const bank = topicPractice(0, 'independent', t, 1, [
        { question: q.id, correct: false, mode: 'independent' },
      ]).questions
      await expect(page.getByRole('heading', { name: bank[0].prompt, exact: true })).toBeVisible()
    })
  })

for (const width of [390, 1366])
  test('Study Hall questions reach sections 4 and 5 and every writing lesson ' + width, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/study')
    await expect(page.getByRole('button', { name: 'Guided section 4', exact: true })).toBeEnabled()
    await expect(page.getByRole('button', { name: 'Independent section 4', exact: true })).toBeEnabled()
    await expect(page.getByRole('button', { name: 'Guided section 5', exact: true })).toBeEnabled()
    await expect(page.getByRole('button', { name: 'Independent section 5', exact: true })).toBeEnabled()
    await page.getByRole('button', { name: 'Guided section 4', exact: true }).click()
    await expect(page.getByRole('heading', { name: sectionPractice(3, 'guided')[0].prompt, exact: true })).toBeVisible()
    page.once('dialog', d => d.accept())
    await page.getByRole('button', { name: 'End session', exact: true }).click()
    await page.getByRole('button', { name: 'Course home', exact: true }).click()
    await page.getByRole('button', { name: 'Open section 5', exact: false }).click()
    await expect(page.getByRole('combobox', { name: 'Study section', exact: true })).toHaveValue('4')
    for (let li = 0; li < sections[4].lessons.length; li++) {
      await page.getByRole('combobox', { name: 'Lesson', exact: true }).selectOption(String(li))
      await expect(page.getByRole('button', { name: /^Guided lesson questions/ })).toBeEnabled()
      await expect(page.getByRole('button', { name: /^Independent lesson questions/ })).toBeEnabled()
    }
    await page.getByRole('button', { name: /^Independent lesson questions/ }).click()
    await expect(page.getByRole('article', { name: 'Independent practice', exact: true })).toBeVisible()
    await expect(
      page.getByRole('heading', { name: lessonPractice(4, 'independent', 2)[0].prompt, exact: true }),
    ).toBeVisible()
    page.once('dialog', d => d.accept())
    await page.getByRole('button', { name: 'End session', exact: true }).click()
    await page.getByRole('button', { name: 'Course home', exact: true }).click()
    await page.getByRole('button', { name: 'Independent section 5', exact: true }).click()
    await expect(
      page.getByRole('heading', { name: sectionPractice(4, 'independent')[0].prompt, exact: true }),
    ).toBeVisible()
  })

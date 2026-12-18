import { test, expect, type Page } from '@playwright/test'
import { newWorkspace, type Workspace } from '../../src/core/workspace'
import { LOCAL_DB, LOCAL_STORE } from '../../src/core/local-workspace'
import { assessmentEligible, questions, sections } from '../../src/core/d669-content'
import { studyFrom, startStudy, updateStudy } from '../../src/core/d669-study'
import { missedTopics } from '../../src/core/d669-observatory'
import { setMotion } from './motion-helper'
const owner = 'aetheria-local-scholar'
const notice = 'Practice evidence only — not an official WGU score or passing prediction.'
const empty = () => newWorkspace(owner, '2026-12-06T00:00:00Z')
const eligible = questions.filter(assessmentEligible)
async function saved(page: Page): Promise<Workspace> {
  return page.evaluate(
    async ({ owner, dbName, storeName }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const r = indexedDB.open(dbName)
        r.onsuccess = () => resolve(r.result)
        r.onerror = () => reject(r.error)
      })
      try {
        return await new Promise<Workspace>((resolve, reject) => {
          const tx = db.transaction(storeName, 'readonly')
          const req = tx.objectStore(storeName).get(owner)
          req.onsuccess = () => resolve(req.result)
          req.onerror = () => reject(req.error)
        })
      } finally {
        db.close()
      }
    },
    { owner, dbName: LOCAL_DB, storeName: LOCAL_STORE },
  )
}
async function seed(page: Page, w: Workspace) {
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
  await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
}
function missedFixture() {
  const w = empty()
  const q = eligible.find(
    q =>
      q.section === 'Section 3' &&
      sections[2].lessons.some(l =>
        l.sublessons?.some(t => q.lessonId === t.id || q.topicId === t.id || t.quizIds?.includes(q.id)),
      ),
  )!
  if (!q) throw Error('Expected linked eligible Section 3 question')
  updateStudy(w.state, d => {
    d.attempts.push({
      question: q.id,
      chosen: q.options.find(o => o !== q.answer)!,
      correct: false,
      mode: 'independent',
    })
  })
  return { w, q, topic: missedTopics(studyFrom(w.state.progress), 2)[0].title }
}
for (const width of [390, 1366]) {
  test('Exam Day empty and risk evidence ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/trials')
    await setMotion(page, 'reduced')
    const panel = page.getByRole('region', { name: 'D669 Exam Day' })
    await expect(panel).toBeVisible()
    await expect(panel.getByText('Weakest topics appear after you answer independent questions.')).toBeVisible()
    await expect(panel.getByText(/Not yet assessed/)).toHaveCount(4)
    await expect(panel).not.toContainText(/NaN|undefined/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    for (const button of await panel.getByRole('button').all())
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await page.screenshot({
      path: info.outputPath('exam-day-empty-' + width + '.png'),
      fullPage: true,
      animations: 'disabled',
    })
    await info.attach('Exam Day empty ' + width, {
      path: info.outputPath('exam-day-empty-' + width + '.png'),
      contentType: 'image/png',
    })
    const { w, q, topic } = missedFixture()
    w.state.rewards.xp = 42
    w.state.rewards.crystals = 7
    w.state.guardians.g = { type: 'luna', name: 'Velora', bond: 12, studyXP: 50 }
    await seed(page, w)
    const row = panel.locator('.risk-list .risk-row').first()
    await expect(row).toHaveAttribute('data-section', '2')
    await expect(panel.locator('article:not(.oracle)').getByText(topic, { exact: true })).toBeVisible()
    const before = await saved(page)
    await page.evaluate(() => (location.hash = '#/home'))
    await expect(page.locator('.ambient-scene')).toHaveAttribute('data-ambient', 'home')
    await page.evaluate(() => (location.hash = '#/trials'))
    await expect(panel).toBeVisible()
    const after = await saved(page)
    expect(after.state.rewards).toEqual(before.state.rewards)
    expect(after.state.guardians).toEqual(before.state.guardians)
    await page.screenshot({
      path: info.outputPath('exam-day-seeded-' + width + '.png'),
      fullPage: true,
      animations: 'disabled',
    })
    await info.attach('Exam Day seeded ' + width, {
      path: info.outputPath('exam-day-seeded-' + width + '.png'),
      contentType: 'image/png',
    })
    updateStudy(w.state, d => startStudy(d, 'independent', [q]))
    await seed(page, w)
    await expect(panel.getByRole('link', { name: 'Resume saved session' })).toBeVisible()
    for (const button of await panel.getByRole('button').all()) await expect(button).toBeDisabled()
  })
  for (const motion of ['on', 'reduced'] as const)
    test('Final Moon Review completion ' + width + ' ' + motion, async ({ page }) => {
      test.setTimeout(120000)
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/#/trials')
      await expect(page.getByRole('region', { name: 'D669 Exam Day' })).toBeVisible()
      const { w, q } = missedFixture()
      await seed(page, w)
      await setMotion(page, motion)
      await page.getByRole('button', { name: 'Begin Final Moon Review' }).click()
      const paper = page.getByRole('article', { name: 'Final Moon Review' })
      await expect(paper).toBeVisible()
      await expect(paper.getByRole('heading', { name: q.prompt, exact: true })).toBeVisible()
      const session = studyFrom((await saved(page)).state.progress).session!
      expect(session.ids).toHaveLength(15)
      expect(new Set(session.ids).size).toBe(15)
      for (let i = 0; i < 15; i++) {
        const question = eligible.find(q => q.id === session.ids[i])!
        await expect(
          paper.getByText('Final Moon Review · Question ' + (i + 1) + ' of 15', { exact: true }),
        ).toBeVisible()
        await paper.getByRole('button', { name: question.answer, exact: true }).click()
        await expect(paper.locator('.d669-feedback')).toContainText('Why:')
        await paper.getByRole('button', { name: i === 14 ? 'View score' : 'Next question' }).click()
      }
      await expect(paper.getByRole('heading', { name: 'Final Moon Review score' })).toBeVisible()
      await expect(paper.getByText(notice, { exact: true })).toBeVisible()
      await expect(paper.getByText('15 / 15 correct')).toBeVisible()
      await expect(paper.getByText(sections[2].title + ': 0% → 100%', { exact: true })).toBeVisible()
      const result = studyFrom((await saved(page)).state.progress)
      expect(result.attempts).toHaveLength(16)
      expect(result.attempts.slice(1).every(a => a.mode === 'independent' && !!a.at)).toBe(true)
      await paper.getByRole('link', { name: 'Return to Exam Day' }).click()
      const panel = page.getByRole('region', { name: 'D669 Exam Day' })
      await expect(panel).toBeVisible()
      const reaction = page.locator('.room-stage [data-reaction=trial]')
      if (motion === 'on') {
        await expect(reaction).toBeVisible()
        await expect(reaction).toHaveCount(0)
      } else await expect(reaction).toHaveCount(0)
      await page.evaluate(() => (location.hash = '#/home'))
      await expect(page.locator('.ambient-scene')).toHaveAttribute('data-ambient', 'home')
      await page.evaluate(() => (location.hash = '#/trials'))
      await expect(panel).toBeVisible()
      await expect(reaction).toHaveCount(0)
    })
}

for (const width of [390, 1366])
  test('Exam Day chamber: proctor, owl only before and after a test ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/trials')
    await setMotion(page, 'on')
    const panel = page.getByRole('region', { name: 'D669 Exam Day' }),
      chamber = panel.locator('.exam-chamber')
    await expect(chamber.getByRole('img', { name: 'The Moon Scholar, exam proctor' })).toBeVisible()
    await expect(chamber.locator('.hall img')).toHaveAttribute('src', /moonlit-exam-hall-v1/)
    await expect(chamber.getByTestId('exam-owl')).toContainText("You've got this")
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await chamber.screenshot({ path: info.outputPath('exam-chamber-' + width + '.png') })
    await info.attach('Exam chamber ' + width, {
      path: info.outputPath('exam-chamber-' + width + '.png'),
      contentType: 'image/png',
    })
    const w = empty()
    updateStudy(w.state, d => {
      d.assessments = [{ ids: [], choices: [], score: 72, sectionScores: [] }]
    })
    await seed(page, w)
    await expect(chamber.getByTestId('exam-owl')).toContainText('latest practice test: 72%')
    const t = empty()
    updateStudy(t.state, d => startStudy(d, 'test', eligible.slice(0, 50)))
    await seed(page, t)
    await expect(chamber.getByTestId('exam-owl')).toHaveCount(0)
    await expect(chamber.getByText(/owl waits quietly/)).toBeVisible()
    await setMotion(page, 'reduced')
    expect(
      await chamber.evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length),
    ).toBe(0)
  })

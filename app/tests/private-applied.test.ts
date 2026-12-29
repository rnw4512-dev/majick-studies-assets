import { expect, it } from 'vitest'
import { appliedFixture } from './fixtures/applied-course'
import { previewCoursePack } from '../src/core/course/pack-import'
import { appendCourseDecision, appendCourseLesson } from '../src/core/course/course-creator'
import { createPrivateLearningRuntime } from '../src/core/course/private-learning-runtime'
import { newWorkspace } from '../src/core/workspace'
import { choosePlan, newPlan, savePlan, writeDraft } from '../src/core/lesson-architect'
import { courseById } from '../src/core/courses'

const now = Date.parse('2026-12-25T12:00:00Z')
const state = () => newWorkspace('test', new Date(now).toISOString()).state
it('validates optional reviewed activities and keeps existing case / architect identities and order', () => {
  const pack = appliedFixture()
  expect(previewCoursePack(pack).issues).toEqual([])
  expect(previewCoursePack({ ...pack, applied: undefined }).valid).toBe(true)
  const changed = structuredClone(pack)
  changed.applied!.decisions![0].answer = changed.applied!.decisions![0].options[1]
  expect(previewCoursePack(changed, pack).valid).toBe(false)
  const removed = structuredClone(pack)
  removed.applied!.decisions = []
  expect(previewCoursePack(removed, pack).issues).toContainEqual(
    expect.objectContaining({ path: 'applied.decisions.met9-c1' }),
  )
  const reordered = appendCourseDecision(pack, {
    lessonId: 'met9-l1',
    conceptId: 'met9-units',
    workshop: 'council',
    prompt: 'Synthetic second decision',
    options: ['Label', 'Leave unlabeled'],
    answer: 'Label',
    why: 'Labels add meaning.',
  })
  expect(previewCoursePack(reordered, pack).valid).toBe(true)
  reordered.applied!.decisions!.reverse()
  expect(previewCoursePack(reordered, pack).valid).toBe(false)
  const edited = structuredClone(pack)
  edited.applied!.architect!.steps.push({
    ...edited.applied!.architect!.steps[0],
    id: 'met9-step2',
    prompt: 'Another draft',
  })
  expect(previewCoursePack(edited, pack).valid).toBe(false)
})
it('rejects copied/review-unapproved fields, duplicate prompts and invalid links, and balances each newly introduced choice group', () => {
  const pack = appliedFixture()
  const invalid = [
    (p: typeof pack) => {
      p.applied!.decisions![0].lessonId = 'other-l1'
    },
    (p: typeof pack) => {
      p.applied!.decisions![0].prompt = p.questions[0].prompt
    },
    (p: typeof pack) => {
      p.applied!.decisions![0].answer = p.applied!.decisions![0].options[1]
    },
    (p: typeof pack) => {
      p.applied!.decisions![0].application!.answer = p.applied!.decisions![0].application!.options[1]
    },
    (p: typeof pack) => {
      p.applied!.architect!.steps[0].answer = 1
    },
    (p: typeof pack) => {
      p.applied!.decisions![0].id = p.questions[0].id
    },
    (p: typeof pack) => {
      Object.assign(p.applied!.decisions![0], { quiz: 'not supported' })
    },
    (p: typeof pack) => {
      Object.assign(p.applied!.decisions![0], { review: 'unreviewed' })
    },
  ]
  for (const alter of invalid) {
    const p = structuredClone(pack)
    alter(p)
    expect(previewCoursePack(p).valid).toBe(false)
  }
  expect(previewCoursePack({ ...pack, applied: { decisions: [null], architect: { steps: [null] } } }).valid).toBe(false)
})
it('links study, decision and architect evidence without combining unlike units or creating study attempts', () => {
  const p = appliedFixture(),
    course = createPrivateLearningRuntime(p).runtime!,
    a = course.privateApplied!,
    s = state()
  const decision = a.banks.council[0],
    study = course.content.questions[0],
    architect = a.architect!
  a.record(s, decision.id, decision.answer, false, now)
  expect(a.report(s, []).rows[0].decisions).toMatchObject({ correct: 0, guided: 1 })
  a.record(s, decision.id, decision.options[1], true, now + 1)
  a.recordCoached(s, decision.id, decision.application!.answer, now + 2)
  expect(a.report(s, course.gameLearning!.plan(s, now + 2).formative.items, now + 2).rows[0].relatedPractice).toEqual([
    study,
  ])
  expect(
    a.report(
      s,
      course.gameLearning!.plan(s, now + 2).formative.items,
      now + 2,
      new Set([study.prompt.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')]),
    ).rows[0].relatedPractice,
  ).toHaveLength(0)
  a.record(s, decision.id, decision.answer, true, now + 3)
  expect(a.report(s, [], now + 3).rows[0]).toMatchObject({
    decisions: { correct: 0, recheck: 1 },
    decisionItems: [{ result: 'repair', coached: 'correct' }],
  })
  a.record(s, decision.id, decision.answer, true, now + 11 * 60_000)
  let plan = choosePlan(architect, newPlan(architect), 1)
  plan = choosePlan(architect, plan, 0)
  savePlan(architect, s, writeDraft(architect, plan, 'My original goal.'))
  const before = structuredClone(s)
  expect(a.report(s, [], now + 11 * 60_000).rows[0]).toMatchObject({
    decisions: { correct: 1 },
    planning: { correct: 0, recheck: 1 },
    drafts: 1,
  })
  expect(course.study.studyFrom(s.progress).attempts).toHaveLength(0)
  expect(s).toEqual(before)
  expect(
    createPrivateLearningRuntime(appliedFixture('MET8')).runtime!.privateApplied!.report(s, []).rows[0].decisions,
  ).toMatchObject({ unseen: 1 })
  course.study.updateStudy(s, d => course.study.recordStudyAnswer(s, d, study, study.answer, 'independent', now))
  expect(
    a.report(s, course.gameLearning!.plan(s, now + 11 * 60_000).formative.items, now + 11 * 60_000).rows[0].knowledge
      .correct,
  ).toBe(1)
  expect(a.report(s, []).rows[1]).toMatchObject({
    knowledge: { total: 0 },
    decisions: { total: 0 },
    planning: { total: 0 },
  })
  expect(courseById('D669').privateApplied).toBeUndefined()
})
it('protects damaged private ledgers and rounds instead of replacing them; append notes preserves activity IDs', () => {
  const p = appliedFixture(),
    a = createPrivateLearningRuntime(p).runtime!.privateApplied!,
    s = state()
  const bank = a.banks.council,
    q = bank[0],
    key = 'decision:' + q.id
  s.progress.workshopCheckpointsV1 = { [key]: { order: ['unknown'], cursor: 0 } }
  const saved = structuredClone(s)
  expect(() => a.assertCheckpoint(s, key, bank)).toThrow(/Unreadable/)
  expect(s).toEqual(saved)
  s.progress['imported:met9:decisionEvidenceV1'] = { [q.id]: { guided: 'bad' } }
  expect(() => a.record(s, q.id, q.answer, true, now)).toThrow(/Unreadable/)
  expect(a.report(s, []).unreadable).toBe(true)
  const n = appendCourseLesson(p, 'met9-s1', '', { title: 'New lesson', notes: 'New notes' })
  expect(n.applied).toEqual(p.applied)
  expect(previewCoursePack(n, p).valid).toBe(true)
})

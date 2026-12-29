import { expect, it } from 'vitest'
import { createPackRuntime } from '../src/core/course/pack-runtime'
import { newWorkspace } from '../src/core/workspace'
import type { CoursePackV1 } from '../src/core/course/pack-import'

const at = Date.parse('2026-12-24T12:00:00Z')
const DAY = 86400000
const pack = (id: string): CoursePackV1 => {
  const prefix = id.toLowerCase()
  return {
    version: 1,
    id,
    title: 'Observation laboratory',
    assessment: 'OA',
    sections: [
      { id: prefix + '-s1', title: 'Measurement', lessons: [{ id: prefix + '-l1', title: 'Reliable records' }] },
    ],
    questions: [1, 2, 3].map(n => ({
      id: prefix + '-q' + n,
      lessonId: prefix + '-l1',
      section: 'Section 1',
      prompt: 'An independently authored sample scenario ' + n,
      options: ['Record the unit', 'Omit the unit when sharing the measurement'],
      answer: 'Record the unit',
      why: 'Measurements need units.',
      conceptId: prefix + '-units',
      review: 'approved-original',
    })),
    blueprint: { questions: 3, minutes: 12, weights: [1] },
  }
}
it('keeps private notes, pins and recall schedules isolated from every other course and legacy saves', () => {
  const a = createPackRuntime(pack('FUTURE1')).runtime!
  const b = createPackRuntime(pack('FUTURE2')).runtime!
  const state = newWorkspace('test', new Date(at).toISOString()).state
  state.journal.scholarGrimoireV1 = { notes: 'Legacy notes', pins: ['legacy-pin'] }
  state.progress.memoryVaultV1 = { cards: { legacy: { box: 2, lastReviewed: at, due: at + 3 * DAY } } }
  const original = structuredClone({ journal: state.journal, progress: state.progress })
  const q = a.content.questions[0]
  expect(() => a.grimoire.save(state, { notes: 'bad', pins: [b.content.questions[0].id] })).toThrow()
  a.grimoire.save(state, { notes: 'My measurement notes', pins: [q.id, q.id] })
  expect(a.grimoire.read(state)).toEqual({ notes: 'My measurement notes', pins: [q.id] })
  expect(b.grimoire.read(state)).toEqual({ notes: '', pins: [] })
  expect(a.tools.memoryVault.memoryVault(state, at).due.map(x => x.question.id)).toEqual([q.id])
  expect(b.tools.memoryVault.memoryVault(state, at).total).toBe(0)
  const review = a.tools.memoryVault.reviewMemoryCard(state, q.id, q.answer, at)
  expect(review).toMatchObject({ correct: true, box: 2, due: at + 3 * DAY })
  expect(a.tools.memoryVault.isDueToday(state, q.id, at + 3 * DAY)).toBe(true)
  expect(a.study.studyFrom(state.progress).attempts).toHaveLength(1)
  expect(b.study.studyFrom(state.progress).attempts).toHaveLength(0)
  expect(state.journal.scholarGrimoireV1).toEqual(original.journal.scholarGrimoireV1)
  expect(state.progress.memoryVaultV1).toEqual(original.progress.memoryVaultV1)
  expect(a.tools.observatory.readiness(a.study.studyFrom(state.progress)).correct).toBe(1)
})
it('uses the approved private blueprint length and time, preserves the exam draft, scores only on submission, and schedules missed items', () => {
  const a = createPackRuntime(pack('FUTURE1')).runtime!
  const state = newWorkspace('test', new Date(at).toISOString()).state
  const bank = a.content.questions
  a.study.updateStudy(state, d => a.study.startExam(d, bank, 12, at))
  expect(a.study.studyFrom(state.progress).attempts).toHaveLength(0)
  expect(a.tools.memoryVault.memoryVault(state, at).locked).toBe(true)
  expect(a.study.studyFrom(state.progress).session?.exam?.deadline).toBe(at + 12 * 60000)
  for (let i = 0; i < bank.length; i++) {
    a.study.updateStudy(state, d => {
      a.study.examMove(d, i)
      a.study.examChoose(d, i === 1 ? bank[i].options[1] : bank[i].answer)
    })
  }
  const restored = structuredClone(state)
  expect(a.study.studyFrom(restored.progress).session?.exam?.answers).toHaveLength(3)
  a.study.finishExam(restored)
  expect(a.study.studyFrom(restored.progress).attempts).toHaveLength(3)
  expect(a.tools.readiness.examAnalysis(a.study.studyFrom(restored.progress)).latest?.score).toBe(2)
  expect(a.tools.oracle.scholarOracle(a.study.studyFrom(restored.progress)).history[0].score).toBe(2)
  expect(a.tools.memoryVault.readMemoryVault(restored).cards[bank[1].id]?.box).toBe(1)
  expect(restored.progress.memoryVaultV1).toBeUndefined()
  expect(() => a.study.updateStudy(state, d => a.study.startStudy(d, 'test', bank.slice(0, 2)))).toThrow()
  expect(() => a.study.finishExam(restored)).toThrow()
})
it('prioritizes a question-bearing section over a notes-only section', () => {
  const p = pack('FUTURE1')
  p.sections.unshift({
    id: 'future1-sections-notes',
    title: 'Preparatory notes',
    lessons: [{ id: 'future1-lesson-notes', title: 'Notes' }],
  })
  p.questions.forEach(q => {
    q.section = 'Section 2'
  })
  p.blueprint = { questions: 3, minutes: 12, weights: [0, 1] }
  const runtime = createPackRuntime(p).runtime!
  const state = newWorkspace('test', new Date(at).toISOString()).state
  expect(runtime.tools.observatory.readiness(runtime.study.studyFrom(state.progress)).priority.index).toBe(1)
})

it('requires distinct independent scenarios and delayed transfer, never guided answers or repeated recall alone', () => {
  const a = createPackRuntime(pack('FUTURE1')).runtime!
  const b = createPackRuntime(pack('FUTURE2')).runtime!
  const state = newWorkspace('test', new Date(at).toISOString()).state
  const [q1, q2, q3] = a.content.questions
  const answer = (question: typeof q1, mode: 'guided' | 'independent', t: number, choice = question.answer) =>
    a.study.updateStudy(state, d => a.study.recordStudyAnswer(state, d, question, choice, mode, t))
  const profile = (now: number) => a.content.conceptLearningProfile(a.study.studyFrom(state.progress).attempts, now)
  answer(q1, 'guided', at)
  expect(profile(at).demonstrated).toBe(0)
  answer(q2, 'independent', at)
  answer(q2, 'independent', at + 3 * DAY)
  expect(profile(at + 3 * DAY).retained).toBe(0)
  expect(profile(at + 3 * DAY).demonstrated).toBe(0)
  expect(a.content.transferMission(a.study.studyFrom(state.progress).attempts, at + 3 * DAY).map(q => q.id)).toEqual([
    q3.id,
  ])
  answer(q3, 'independent', at + 3 * DAY)
  expect(profile(at + 3 * DAY)).toMatchObject({ demonstrated: 1, retained: 1, firstExposureAttempted: 2 })
  answer(q2, 'independent', at + 4 * DAY, q2.options[1])
  expect(profile(at + 4 * DAY)).toMatchObject({ demonstrated: 0, retained: 0 })
  expect(b.content.conceptLearningProfile(b.study.studyFrom(state.progress).attempts, at + 4 * DAY).demonstrated).toBe(
    0,
  )
})

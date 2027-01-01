import { expect, it, vi } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import {
  addPlannedCourses,
  recordAssessmentMilestone,
  recordEnrollmentStatus,
  saveTerm,
  type PlannedCourse,
} from '../src/core/course/academic-terms'
import { academicRotation, assessmentFocus, courseFocusEvidence } from '../src/core/course/academic-focus'
import {
  createJourney,
  journeyCourses,
  journeyPlanId,
  launchQuest,
  previewJourney,
  questResult,
  readJourneys,
  refreshJourney,
  setJourneyRest,
} from '../src/core/course/daily-journey'
import { confirmPackImport, stagePackImport } from '../src/core/course/pack-catalog'
import { setKnowledgeBridgeEnabled } from '../src/core/course/knowledge-bridges'
import { answerStep, newSession, saveSession } from '../src/core/pa-rehearsal'
import { investigationFixture } from './fixtures/investigation-course'
import { rehearsalFixture } from './fixtures/rehearsal-course'

const today = '2030-01-20'
const at = Date.parse(today + 'T12:00:00Z')
const day = 86400000
const termId = 'term-2030-01-01'
const term = { title: 'Spring term', start: '2030-01-01', end: '2030-06-30', target: 18 }
const row = (
  code: string,
  assessment: PlannedCourse['assessment'],
  start = '2030-01-01',
  end = '2030-02-01',
): PlannedCourse => ({ code, title: 'Planning example ' + code, cus: 3, assessment, start, end })
function setup(rows: PlannedCourse[] = []) {
  const w = newWorkspace('learner', new Date(at).toISOString())
  const state = w.state
  for (const p of [investigationFixture(), rehearsalFixture()])
    expect(confirmPackImport(state, stagePackImport(state, p).staged!, true).applied).toBe(true)
  if (rows.length) {
    expect(saveTerm(state, term).applied).toBe(true)
    expect(addPlannedCourses(state, termId, rows).applied).toBe(true)
  }
  return { state, find: (id: string) => journeyCourses(state).available.find(c => c.id === id)! }
}
it('limits the automatic rotation to installed and open current enrollments; no term or missing-course assumptions', () => {
  const { state } = setup([
    row('D670', 'PA'),
    row('CASE9', 'OA', '2030-02-01', '2030-03-01'),
    row('LAB9', 'PA'),
    row('D669', 'PA + OA'),
    row('MISS9', 'OA'),
  ])
  expect(recordEnrollmentStatus(state, termId, 'LAB9', 'scheduled', 'deferred', '', today, true).applied).toBe(true)
  const before = structuredClone(state)
  const rotation = academicRotation(state, at)
  expect([...rotation.active]).toEqual(['D670'])
  expect(rotation.rows.find(r => r.row.code === 'D669')?.reason).toContain('passed')
  expect(rotation.rows.find(r => r.row.code === 'MISS9')?.reason).toContain('not installed')
  expect(previewJourney(state, 'active', 30, at).quests.every(q => q.course === 'D670')).toBe(true)
  expect(previewJourney(state, 'CASE9', 30, at).quests.length).toBeGreaterThan(0)
  expect(state).toEqual(before)
  expect(previewJourney(state, 'active', 30, at - 30 * day).quests).toEqual([])
  expect(previewJourney(state, 'active', 30, at + 200 * day).quests).toEqual([])
  expect(recordEnrollmentStatus(state, termId, 'CASE9', 'scheduled', 'studying', today, today, true).applied).toBe(true)
  expect(academicRotation(state, at).active.has('CASE9')).toBe(true)
})
it('prioritizes the next scheduled PA or OA and keeps completed milestones separate from the course pass', () => {
  const { state } = setup([row('D670', 'PA + OA'), row('CASE9', 'OA')])
  expect(
    recordAssessmentMilestone(state, termId, 'D670', 'PA', { status: 'scheduled', date: '2030-01-22' }, today, true)
      .applied,
  ).toBe(true)
  expect(
    recordAssessmentMilestone(state, termId, 'CASE9', 'OA', { status: 'scheduled', date: '2030-01-30' }, today, true)
      .applied,
  ).toBe(true)
  const paPlan = previewJourney(state, 'active', 10, at)
  expect(paPlan.quests[0]).toMatchObject({ course: 'D670', kind: 'pa-prep' })
  expect(paPlan.quests[0].reason).toContain('2030-01-22')
  // Both are close: the earlier OA must win, even while the PA is pending.
  expect(
    recordAssessmentMilestone(state, termId, 'CASE9', 'OA', { status: 'scheduled', date: '2030-01-21' }, today, true)
      .applied,
  ).toBe(true)
  expect(previewJourney(state, 'active', 10, at).quests[0].course).toBe('CASE9')
  expect(
    recordAssessmentMilestone(state, termId, 'D670', 'PA', { status: 'awaiting result', date: today }, today, true)
      .applied,
  ).toBe(true)
  expect(
    recordAssessmentMilestone(state, termId, 'CASE9', 'OA', { status: 'scheduled', date: '2030-01-21' }, today, true)
      .applied,
  ).toBe(true)
  expect(questResult(state, paPlan, paPlan.quests[0], at)).toMatchObject({
    status: 'excluded',
    detail: expect.stringContaining('PA preparation'),
  })
  const oaPlan = previewJourney(state, 'active', 10, at)
  expect(oaPlan.quests[0].course).toBe('CASE9')
  expect(oaPlan.quests[0].reason).toContain('OA preparation')
  expect(academicRotation(state, at).active.has('D670')).toBe(true)
  expect(assessmentFocus(academicRotation(state, at).rows[0].row, undefined, today).map(a => a.kind)).toEqual([
    'OA',
    'PA',
  ])
  expect(
    recordAssessmentMilestone(state, termId, 'D670', 'OA', { status: 'passed', date: today }, today, true).applied,
  ).toBe(true)
  expect(academicRotation(state, at).active.has('D670')).toBe(false)
  expect(state.rewards.xp).toBe(0)
})
it('retention dates lead to a real independent review, not new evidence until answered, and the next plan responds to a gap', () => {
  const { state, find } = setup([row('CASE9', 'OA')])
  const course = find('CASE9'),
    q = course.content.questions[0]
  course.study.updateStudy(state, d =>
    course.study.recordStudyAnswer(state, d, q, q.answer, 'independent', at - 2 * day),
  )
  expect(courseFocusEvidence(course, state, at).retention.due).toBe(1)
  const before = structuredClone(state)
  const p = createJourney(state, 'active', 45, at)
  const retention = p.quests.find(q => q.kind === 'retention')!
  expect(retention.targets).toContain(q.id)
  expect({ ...state, settings: before.settings }).toEqual(before)
  launchQuest(state, p.scope, retention.id, at)
  expect(state.rewards).toEqual(before.rewards)
  const started = readJourneys(state).plans[journeyPlanId(p.day, p.scope)].quests.find(x => x.id === retention.id)!
  expect(questResult(state, p, started, at)).toMatchObject({ status: 'started' })
  course.study.updateStudy(state, d =>
    course.study.recordStudyAnswer(
      state,
      d,
      q,
      q.options.find(o => o !== q.answer)!,
      'independent',
      at + 100,
    ),
  )
  expect(questResult(state, p, started, at + 200)).toMatchObject({ status: 'gap' })
  expect(courseFocusEvidence(course, state, at + 200).study.missed).toBe(1)
  expect(courseFocusEvidence(course, state, at + 200).retention.due).toBe(0)
})
it('confirmed early completion excludes saved tasks without deleting or changing the archive; rest is preserved', () => {
  const { state } = setup([row('D670', 'PA')])
  const p = createJourney(state, 'active', 20, at)
  const stored = structuredClone(readJourneys(state).plans)
  expect(recordEnrollmentStatus(state, termId, 'D670', 'scheduled', 'passed', today, today, true, false).applied).toBe(
    true,
  )
  expect(readJourneys(state).plans).toEqual(stored)
  expect(p.quests.every(q => questResult(state, p, q, at).status === 'excluded')).toBe(true)
  expect(() => launchQuest(state, 'active', p.quests[0].id, at)).toThrow(/no longer/)
  expect(previewJourney(state, 'active', 20, at).quests).toEqual([])
  setJourneyRest(state, true, at)
  expect(readJourneys(state).restDays[p.day]).toBe(true)
  expect(state.rewards.xp).toBe(0)
})
it('built-in PA preparation opens real rehearsal and does not mark clicks or guided decisions as independent', () => {
  vi.useFakeTimers()
  try {
    vi.setSystemTime(at)
    const { state, find } = setup([row('D670', 'PA')])
    expect(
      recordAssessmentMilestone(state, termId, 'D670', 'PA', { status: 'scheduled', date: today }, today, true).applied,
    ).toBe(true)
    const course = find('D670'),
      track = course.rehearsal!
    const p = createJourney(state, 'active', 10, at)
    const q = p.quests[0]
    expect(q.kind).toBe('pa-prep')
    expect(launchQuest(state, p.scope, q.id, at).kind).toBe('pa-prep')
    const started = readJourneys(state).plans[journeyPlanId(p.day, p.scope)].quests[0]
    expect(questResult(state, p, started, at).status).toBe('started')
    const word = Object.keys(track.words)[0],
      session = newSession(track, word, 'guided')
    vi.setSystemTime(at + 1000)
    const result = answerStep(track, session, track.steps(word)[0].answer)
    saveSession(track, state, result)
    expect(questResult(state, p, started, at + 1001).status).toBe('supported')
    expect(courseFocusEvidence(course, state, at + 1001).rehearsals[0].guided).toBe(1)
  } finally {
    vi.useRealTimers()
  }
})
it('malformed schedules never overwrite learning history or silently assign a term plan; no-term fallback remains', () => {
  const { state } = setup()
  expect(academicRotation(state, at).mode).toBe('unscheduled')
  expect(previewJourney(state, 'active', 30, at).quests.length).toBeGreaterThan(0)
  state.settings.academicTermsV1 = { terms: ['broken'] }
  const before = structuredClone(state)
  expect(() => previewJourney(state, 'active', 30, at)).toThrow(/could not be verified/)
  expect(state).toEqual(before)
})

it('prior-course evidence can recommend a reviewed destination task but cannot credit it, and a disabled link is not launched', () => {
  const { state, find } = setup([row('D670', 'PA')])
  const prior = find('D669'),
    target = find('D670')
  const q = prior.content.questions.find(
    q => q.conceptId === 'fluency-accuracy-automaticity' && q.source?.startsWith('Original Aetheria '),
  )!
  expect(q).toBeTruthy()
  prior.study.updateStudy(state, d => prior.study.recordStudyAnswer(state, d, q, q.answer, 'independent', at - day))
  const plan = createJourney(state, 'active', 45, at)
  const transfer = plan.quests.find(q => q.bridge)!
  expect(transfer).toMatchObject({ course: 'D670', kind: 'transfer' })
  expect(transfer.reason).toContain('D669')
  expect(target.study.studyFrom(state.progress).attempts).toHaveLength(0)
  expect(setKnowledgeBridgeEnabled(state, transfer.bridge!, false, true)).toBeUndefined()
  expect(questResult(state, plan, transfer, at).status).toBe('unavailable')
  expect(() => launchQuest(state, plan.scope, transfer.id, at)).toThrow(/no longer/)
  expect(target.study.studyFrom(state.progress).attempts).toHaveLength(0)
})
it('does not treat a real existing game gap as an extra OA response, but uses it to prioritize practice', () => {
  vi.useFakeTimers()
  try {
    vi.setSystemTime(at)
    const { state, find } = setup([row('CASE9', 'OA')])
    const course = find('CASE9'),
      game = course.classicSession!
    game.start(state, 'scholar-investigation', 'case9-measure')
    const round = game.engine.gamesFrom(state).rounds['scholar-investigation']
    for (const i of [0, 1, 2]) game.engine.inspectEvidence(state, round.game, i)
    const question = game.questions.get(round.slots[0].id)!
    game.engine.answerGame(
      state,
      round.game,
      question.options.find(o => o !== question.answer)!,
    )
    const evidence = courseFocusEvidence(course, state, at + 1)
    expect(evidence.gameGaps).toBe(1)
    expect(evidence.study.checked).toBe(1) // The real game mirrors exactly one study response.
    expect(evidence.study.missed).toBe(1)
    expect(course.study.studyFrom(state.progress).attempts).toHaveLength(1)
    const plan = previewJourney(state, 'active', 30, at + 1)
    expect(plan.quests.some(q => q.targets.includes(question.id) && (q.kind === 'repair' || q.kind === 'memory'))).toBe(
      true,
    )
  } finally {
    vi.useRealTimers()
  }
})

it('prioritizes private PA errors and records corrections as supported evidence rather than fresh mastery', () => {
  const { state, find } = setup([row('LAB9', 'PA')])
  expect(
    recordAssessmentMilestone(state, termId, 'LAB9', 'PA', { status: 'scheduled', date: today }, today, true).applied,
  ).toBe(true)
  const course = find('LAB9'),
    rehearsal = course.privateRehearsal!,
    step = rehearsal.scenarios[0].steps[0]
  rehearsal.answer(
    state,
    step.id,
    step.options.find(o => o !== step.answer)!,
    at - day,
  )
  const plan = createJourney(state, 'active', 20, at),
    q = plan.quests.find(q => q.kind === 'rehearsal')!
  expect(q.targets).toEqual([step.id])
  expect(q.reason).toContain('Repair a recorded rehearsal gap')
  launchQuest(state, plan.scope, q.id, at)
  const started = readJourneys(state).plans[journeyPlanId(plan.day, plan.scope)].quests.find(x => x.id === q.id)!
  expect(questResult(state, plan, started, at).status).toBe('started')
  rehearsal.answer(state, step.id, step.answer, at + 100)
  expect(questResult(state, plan, started, at + 101).status).toBe('supported')
  expect(courseFocusEvidence(course, state, at + 101).rehearsal).toMatchObject({ correct: 0, gaps: 1 })
})

it('supports longer budgets, refreshes only unstarted plans and preserves practice and rewards', () => {
  const { state } = setup([row('D670', 'PA'), row('CASE9', 'OA')])
  for (const budget of [10, 15, 20, 30, 45, 60, 90] as const) {
    const preview = previewJourney(state, 'active', budget, at)
    expect(preview.quests.reduce((n, q) => n + q.minutes, 0)).toBeLessThanOrEqual(budget)
    expect(preview.quests.length).toBeLessThanOrEqual(18)
  }
  const before = createJourney(state, 'active', 90, at)
  expect(readJourneys(state).plans[journeyPlanId(before.day, before.scope)].budget).toBe(90)
  expect(
    recordAssessmentMilestone(state, termId, 'CASE9', 'OA', { status: 'scheduled', date: today }, today, true).applied,
  ).toBe(true)
  const prior = structuredClone(state)
  const refreshed = refreshJourney(state, 'active', at)
  expect(refreshed.quests[0]).toMatchObject({ course: 'CASE9', reason: expect.stringContaining(today) })
  expect(refreshed.budget).toBe(90)
  expect({ ...state, settings: prior.settings }).toEqual(prior)
  launchQuest(state, 'active', refreshed.quests[0].id, at)
  const started = structuredClone(state)
  expect(() => refreshJourney(state, 'active', at)).toThrow(/checkpoints are protected/)
  expect(state).toEqual(started)
  setJourneyRest(state, true, at)
  expect(() => refreshJourney(state, 'active', at)).toThrow(/Resume/)
})

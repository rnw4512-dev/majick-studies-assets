import { expect, it, vi } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { confirmPackImport, stagePackImport } from '../src/core/course/pack-catalog'
import { setCourseStatus, lifecycleKey } from '../src/core/course/lifecycle'
import {
  createJourney,
  journeyCourses,
  journeyKey,
  journeyPlanId,
  launchQuest,
  previewJourney,
  questResult,
  readJourneys,
  setJourneyRest,
} from '../src/core/course/daily-journey'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import { investigationFixture } from './fixtures/investigation-course'
import { rehearsalFixture } from './fixtures/rehearsal-course'
const now = Date.parse('2026-12-30T15:00:00Z')
const setup = () => {
  const w = newWorkspace('test', new Date(now).toISOString())
  const packs = [investigationFixture(), rehearsalFixture()]
  for (const p of packs)
    expect(confirmPackImport(w.state, stagePackImport(w.state, p).staged!, true).applied).toBe(true)
  expect(setCourseStatus(w.state, 'D670', 'active', 'passed', true).applied).toBe(true)
  const find = (id: string) => journeyCourses(w.state).available.find(c => c.id === id)!
  return { w, state: w.state, packs, find }
}
const saved = (state: ReturnType<typeof setup>['state'], plan: ReturnType<typeof createJourney>) =>
  readJourneys(state).plans[journeyPlanId(plan.day, plan.scope)]

it('makes deterministic time-bounded plans across active OA and PA courses; no reads, plans or rest change learning or rewards', () => {
  const { state } = setup()
  const before = structuredClone(state)
  const plan = previewJourney(state, 'active', 45, now)
  expect(plan).toEqual(previewJourney(state, 'active', 45, now))
  expect(new Set(plan.quests.map(q => q.course))).toEqual(new Set(['CASE9', 'LAB9']))
  expect(plan.quests.reduce((sum, q) => sum + q.minutes, 0)).toBeLessThanOrEqual(45)
  expect(plan.quests.some(q => q.kind === 'rehearsal')).toBe(true)
  expect(plan.quests.some(q => q.kind === 'game')).toBe(true)
  expect(state).toEqual(before)
  createJourney(state, 'active', 45, now)
  expect(() => createJourney(state, 'active', 45, now)).toThrow(/already saved/)
  setJourneyRest(state, true, now)
  expect(readJourneys(state).restDays[plan.day]).toBe(true)
  expect(() => launchQuest(state, 'active', plan.quests[0].id, now)).toThrow(/Resume/)
  setJourneyRest(state, false, now)
  expect({ ...state, settings: before.settings }).toEqual(before)
})

it('excludes passed and paused courses from saved active plans immediately, with no loss of records; review is explicit', () => {
  const { w, state } = setup()
  const plan = createJourney(state, 'active', 45, now)
  state.rewards.xp = 85
  const before = structuredClone(state)
  expect(setCourseStatus(state, 'CASE9', 'active', 'passed', true).applied).toBe(true)
  expect(setCourseStatus(state, 'LAB9', 'active', 'paused', true).applied).toBe(true)
  expect(previewJourney(state, 'active', 30, now).quests).toEqual([])
  expect(saved(state, plan)).toEqual(plan)
  for (const q of plan.quests) {
    expect(questResult(state, plan, q, now).status).toBe('excluded')
    expect(() => launchQuest(state, 'active', q.id, now)).toThrow(/no longer/)
  }
  const optional = previewJourney(state, 'CASE9', 30, now)
  expect(optional.quests.length).toBeGreaterThan(0)
  expect(optional.quests.every(q => q.course === 'CASE9')).toBe(true)
  expect({ ...state, settings: before.settings }).toEqual(before)
  expect(parseBackup(exportBackup(w), 'test').state).toEqual(state)
})

it('counts only first independent responses after launch, not guided work, clicks, or corrections', () => {
  vi.useFakeTimers()
  try {
    vi.setSystemTime(now)
    const { state, find } = setup()
    const course = find('CASE9')
    const p = createJourney(state, 'CASE9', 30, now)
    const q = p.quests.find(x => x.kind === 'fresh')!
    const before = structuredClone(state.rewards)
    expect(launchQuest(state, p.scope, q.id, now)).toMatchObject({ course: 'CASE9', kind: 'fresh' })
    let started = saved(state, p).quests.find(x => x.id === q.id)!
    expect(questResult(state, p, started, now).status).toBe('started')
    expect(state.rewards).toEqual(before)
    const question = course.content.byId.get(q.targets[0])!
    course.study.updateStudy(state, d =>
      course.study.recordStudyAnswer(state, d, question, question.answer, 'guided', now + 10),
    )
    expect(questResult(state, p, started, now + 10).status).toBe('started')
    course.study.updateStudy(state, d =>
      course.study.recordStudyAnswer(
        state,
        d,
        question,
        question.options.find(o => o !== question.answer)!,
        'independent',
        now + 20,
      ),
    )
    course.study.updateStudy(state, d =>
      course.study.recordStudyAnswer(state, d, question, question.answer, 'independent', now + 30),
    )
    for (const id of q.targets.slice(1)) {
      const item = course.content.byId.get(id)!
      course.study.updateStudy(state, d =>
        course.study.recordStudyAnswer(state, d, item, item.answer, 'independent', now + 40),
      )
    }
    started = saved(state, p).quests.find(x => x.id === q.id)!
    expect(questResult(state, p, started, now + 50)).toMatchObject({
      status: 'gap',
      detail: q.targets.length - 1 + '/' + q.targets.length + ' independent first answers correct',
    })
  } finally {
    vi.useRealTimers()
  }
})

it('protects unfinished sessions, skips notes-only courses and refuses damaged plan metadata or lifecycle', () => {
  const { state, find } = setup()
  const course = find('CASE9')
  const plan = createJourney(state, 'CASE9', 30, now)
  const fresh = plan.quests.find(q => q.kind === 'fresh')!
  course.study.updateStudy(state, d => course.study.startStudy(d, 'guided', [course.content.questions[0]]))
  const before = structuredClone(state)
  expect(() => launchQuest(state, plan.scope, fresh.id, now)).toThrow(/other saved study session/)
  expect(state).toEqual(before)
  const notes = investigationFixture('NOTE8')
  notes.questions = []
  delete notes.blueprint
  expect(confirmPackImport(state, stagePackImport(state, notes).staged!, true).applied).toBe(true)
  expect(previewJourney(state, notes.id, 30, now).quests).toEqual([])
  state.settings[journeyKey] = { plans: 'bad' }
  const damaged = structuredClone(state)
  expect(() => setJourneyRest(state, true, now)).toThrow(/unreadable/)
  expect(state).toEqual(damaged)
  state.settings[lifecycleKey] = { CASE9: 'wrong' }
  expect(() => previewJourney(state, 'active', 30, now)).toThrow(/unreadable/)
})

it('counts only real scheduled recall, game and rehearsal data, with exact targets and no completion on inspection', () => {
  vi.useFakeTimers()
  try {
    vi.setSystemTime(now)
    const { state, find } = setup()
    const c = find('CASE9'),
      question = c.content.questions[0]
    c.study.updateStudy(state, d =>
      c.study.recordStudyAnswer(
        state,
        d,
        question,
        question.options.find(o => o !== question.answer)!,
        'independent',
        now - 1000,
      ),
    )
    const p = createJourney(state, c.id, 45, now)
    const memory = p.quests.find(q => q.kind === 'memory')!
    const m = launchQuest(state, p.scope, memory.id, now)
    expect(m.target).toBe(question.id)
    expect(
      questResult(
        state,
        p,
        saved(state, p).quests.find(q => q.id === memory.id)!,
        now,
      ).status,
    ).toBe('started')
    c.tools.memoryVault.reviewMemoryCard(state, question.id, question.answer, now + 1)
    expect(
      questResult(
        state,
        p,
        saved(state, p).quests.find(q => q.id === memory.id)!,
        now + 2,
      ).status,
    ).toBe('practiced')
    const game = p.quests.find(q => q.kind === 'game')!
    const launched = launchQuest(state, p.scope, game.id, now + 3)
    expect(launched.game).toBe('scholar-investigation')
    const a = c.classicSession!,
      kind = launched.game!
    const round = a.engine.gamesFrom(state).rounds[kind]
    vi.setSystemTime(now + 4)
    for (const panel of [0, 1, 2]) a.engine.inspectEvidence(state, kind, panel)
    const g = saved(state, p).quests.find(q => q.id === game.id)!
    expect(questResult(state, p, g, now + 4).status).toBe('started')
    const item = a.questions.get(round.slots[0].id)!
    a.engine.answerGame(state, kind, item.answer)
    expect(questResult(state, p, g, now + 5).status).toBe('practiced')
    const pa = find('LAB9'),
      paPlan = createJourney(state, pa.id, 30, now)
    const task = paPlan.quests.find(q => q.kind === 'rehearsal')!
    const chosen = launchQuest(state, paPlan.scope, task.id, now + 5)
    const r = pa.privateRehearsal!,
      step = r.scenarios.find(s => s.id === chosen.scenario)!.steps.find(s => s.id === chosen.target)!
    r.coach(state, step.id)
    r.answer(state, step.id, step.answer, now + 6)
    expect(
      questResult(
        state,
        paPlan,
        saved(state, paPlan).quests.find(q => q.id === task.id)!,
        now + 7,
      ).status,
    ).toBe('supported')
  } finally {
    vi.useRealTimers()
  }
})

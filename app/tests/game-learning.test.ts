import { afterEach, expect, it, vi } from 'vitest'
import { createPrivateLearningRuntime } from '../src/core/course/private-learning-runtime'
import type { CoursePackV1 } from '../src/core/course/pack-import'
import { newWorkspace } from '../src/core/workspace'
import { courseById } from '../src/core/courses'
import { answerGame, currentGameQuestion, gamesFrom, startRealmGame } from '../src/core/games/session'
import { rehearsalFormative, planningFormative } from '../src/core/course/applied-formative'
import { answerStep, newSession, saveSession } from '../src/core/pa-rehearsal'
import { choosePlan, newPlan, savePlan } from '../src/core/lesson-architect'

const now = Date.parse('2026-12-21T12:00:00Z'),
  hour = 60 * 60 * 1000
const fixture = (id = 'MEASURE', assessment: 'OA' | 'PA' = 'PA'): CoursePackV1 => {
  const p = id.toLowerCase()
  return {
    version: 1,
    id,
    title: 'Synthetic practice fixture',
    assessment,
    sections: [
      {
        id: p + '-s',
        title: 'Measurement',
        lessons: [
          { id: p + '-l', title: 'Record measurements' },
          { id: p + '-notes', title: 'Notes only', keyIdeas: ['Keep records.'] },
        ],
      },
    ],
    questions: Array.from({ length: 18 }, (_, i) => ({
      id: p + '-q' + i,
      section: 'Section 1',
      lessonId: p + '-l',
      conceptId: p + '-units',
      prompt: 'Synthetic measurement exercise ' + i,
      options: ['Unit ' + i, 'An unrelated unrecorded measurement'],
      answer: 'Unit ' + i,
      why: 'A unit gives a measure meaning.',
      review: 'approved-original',
      ...(i < 10 ? { format: 'concept-sort' } : {}),
    })),
    ...(assessment === 'OA' ? { blueprint: { questions: 5, minutes: 10, weights: [1] } } : {}),
  }
}
const state = () => newWorkspace('test', new Date(now).toISOString()).state
afterEach(() => vi.useRealTimers())

it('counts a matching mistake as formative evidence, prioritizes fresh application and seeds recall without inventing an academic attempt or reward', () => {
  vi.useFakeTimers()
  vi.setSystemTime(now)
  const c = createPrivateLearningRuntime(fixture()).runtime!,
    a = c.classicSession!,
    g = c.gameLearning!,
    s = state()
  a.start(s, 'memory-constellation')
  const round = a.engine.gamesFrom(s).rounds['memory-constellation'],
    q = a.questions.get(round.slots[0].id)!
  a.engine.selectMatchClue(s, q.id, round.game)
  a.engine.matchStar(
    s,
    round.slots[0].options!.find(x => x !== q.answer)!,
    round.game,
  )
  const saved = structuredClone(s)
  const plan = g.plan(s, now)
  expect(plan.formative).toMatchObject({
    total: 18,
    attempted: 1,
    independent: 1,
    missed: 1,
    correct: 0,
    game: 1,
    study: 0,
  })
  expect(plan.next).toMatchObject({ status: 'miss', recall: { id: q.id } })
  expect(plan.next!.fresh.every(x => !round.slots.some(slot => slot.id === x.id))).toBe(true)
  expect(plan.recallIds).toEqual([q.id])
  expect(c.study.studyFrom(s.progress).attempts).toHaveLength(0)
  expect(c.tools.observatory.readiness(c.study.studyFrom(s.progress)).attempted).toBe(0)
  const vault = c.tools.memoryVault
  expect(vault.memoryVault(s, now).due).toEqual([expect.objectContaining({ question: q, gameSuggested: true })])
  expect(vault.isDueToday(s, q.id, now)).toBe(false)
  expect(c.tools.adaptive.adaptiveMission(c.study.studyFrom(s.progress), now, 1, s).questions[0]).toEqual(
    plan.next!.fresh[0],
  )
  const mixed = c.tools.adaptive.adaptiveMission(c.study.studyFrom(s.progress), now, 18, s)
  expect(mixed.unseen).toBe(mixed.questions.filter(x => !round.slots.some(slot => slot.id === x.id)).length)
  expect(mixed.repair).toBe(mixed.questions.filter(x => x.id === q.id).length)

  expect(s).toEqual(saved)
  expect(createPrivateLearningRuntime(fixture('OTHER')).runtime!.gameLearning!.plan(s, now).formative.attempted).toBe(0)
  a.engine.matchStar(s, q.answer, round.game)
  expect(g.plan(s, now).formative).toMatchObject({ recheck: 1, correct: 0 })
  vi.setSystemTime(now + hour)
  vault.reviewMemoryCard(s, q.id, q.answer, now + hour)
  expect(g.plan(s, now + hour).formative).toMatchObject({ independent: 1, correct: 1, game: 1, study: 1, recheck: 0 })
  expect(g.plan(s, now + hour).recallIds).toEqual([])
  expect(vault.readMemoryVault(s).cards[q.id]).toMatchObject({ box: 2, due: now + hour + 72 * hour })
  expect(vault.memoryVault(s, now + hour).due).toHaveLength(0)
  expect(JSON.parse(JSON.stringify(s)).progress['imported:measure:classicGamesV1']).toBeDefined()
})

it('deduplicates a mirrored academic game answer, guided work and later cross-game attempts by prompt', () => {
  vi.useFakeTimers()
  vi.setSystemTime(now)
  const c = createPrivateLearningRuntime(fixture()).runtime!,
    a = c.classicSession!,
    g = c.gameLearning!,
    s = state()
  a.start(s, 'guardian-gauntlet')
  const r = a.engine.gamesFrom(s).rounds['guardian-gauntlet'],
    q = a.questions.get(r.slots[0].id)!
  a.engine.answerGame(s, r.game, q.answer)
  expect(c.study.studyFrom(s.progress).attempts).toHaveLength(1)
  expect(g.plan(s, now).formative).toMatchObject({
    correct: 1,
    independent: 1,
    attempted: 1,
    game: 1,
    study: 1,
    conceptsDemonstrated: 0,
  })
  const ids = [
    q.id,
    ...c.content.questions
      .filter(x => x.id !== q.id)
      .slice(0, 4)
      .map(x => x.id),
  ]
  a.engine.startGame(s, 'memory-constellation', ids, false, true)
  a.engine.selectMatchClue(s, ids[1], 'memory-constellation')
  a.engine.matchStar(s, a.questions.get(ids[1])!.answer, 'memory-constellation')
  expect(g.plan(s, now).formative).toMatchObject({ correct: 1, independent: 1, guided: 1 })
  a.engine.selectMatchClue(s, q.id, 'memory-constellation')
  a.engine.matchStar(s, q.answer, 'memory-constellation')
  expect(g.plan(s, now).formative).toMatchObject({ correct: 1, independent: 1, attempted: 2, guided: 1 })
  expect(s.progress.sharedGamesV1).toBeUndefined()
})

it('requires distinct cross-source successes with genuine delayed transfer, never a repeated prompt or guided exposure', () => {
  vi.useFakeTimers()
  vi.setSystemTime(now)
  const c = createPrivateLearningRuntime(fixture()).runtime!,
    a = c.classicSession!,
    g = c.gameLearning!,
    s = state()
  a.start(s, 'memory-constellation')
  const r = a.engine.gamesFrom(s).rounds['memory-constellation']
  for (const slot of r.slots.slice(0, 2)) {
    a.engine.selectMatchClue(s, slot.id, r.game)
    a.engine.matchStar(s, a.questions.get(slot.id)!.answer, r.game)
  }
  let plan = g.plan(s, now)
  expect(plan.formative).toMatchObject({ correct: 2, conceptsDemonstrated: 1, conceptsRetained: 0 })
  expect(plan.focuses[0]).toMatchObject({ status: 'waiting', earliestReview: now + 72 * hour, fresh: [] })
  expect(g.plan(s, now + 71 * hour).next).toBeUndefined()
  vi.setSystemTime(now + 73 * hour)
  plan = g.plan(s, now + 73 * hour)
  expect(plan.next?.status).toBe('delayed')
  const q = plan.next!.fresh[0]
  expect(r.slots.some(slot => slot.id === q.id)).toBe(false)
  // A real later independent study response, not another game-only metric.
  c.study.updateStudy(s, d => c.study.recordStudyAnswer(s, d, q, q.answer, 'independent', now + 73 * hour))
  expect(g.plan(s, now + 73 * hour).formative).toMatchObject({ correct: 3, conceptsRetained: 1 })
  expect(g.plan(s, now + 73 * hour).focuses).toHaveLength(0)
  // Academic first-exposure selector must not reuse a game-reserved prompt as "fresh".
  expect(
    c.content
      .transferMission(c.study.studyFrom(s.progress).attempts, now + 73 * hour, 10, g.gameExposure(s))
      .every(x => !r.slots.some(slot => slot.id === x.id)),
  ).toBe(true)
})

it('keeps a rapid cross-activity repeat as recheck until a later independent retrieval', () => {
  vi.useFakeTimers()
  vi.setSystemTime(now)
  const c = createPrivateLearningRuntime(fixture()).runtime!,
    a = c.classicSession!,
    g = c.gameLearning!,
    s = state()
  a.start(s, 'memory-constellation')
  const r = a.engine.gamesFrom(s).rounds['memory-constellation'],
    q = a.questions.get(r.slots[0].id)!
  a.engine.selectMatchClue(s, q.id, r.game)
  a.engine.matchStar(
    s,
    r.slots[0].options!.find(x => x !== q.answer)!,
    r.game,
  )
  // The same prompt shortly after the visible correction is not independent mastery.
  const minute = 60 * 1000
  vi.setSystemTime(now + minute)
  c.study.updateStudy(s, d => c.study.recordStudyAnswer(s, d, q, q.answer, 'independent', now + minute))
  expect(g.plan(s, now + minute).formative).toMatchObject({ independent: 1, correct: 0, recheck: 1 })
  expect(g.plan(s, now + minute).next?.status).toBe('repair')
  vi.setSystemTime(now + hour)
  c.study.updateStudy(s, d => c.study.recordStudyAnswer(s, d, q, q.answer, 'independent', now + hour))
  expect(g.plan(s, now + hour).formative).toMatchObject({ independent: 1, correct: 1, recheck: 0 })
})

it('preserves saved checkpoints and keeps notes-only courses usable', () => {
  const c = createPrivateLearningRuntime(fixture()).runtime!,
    a = c.classicSession!,
    g = c.gameLearning!,
    s = state()
  vi.useFakeTimers()
  vi.setSystemTime(now)
  a.start(s, 'memory-constellation')
  const r = a.engine.gamesFrom(s).rounds['memory-constellation']
  const q = a.questions.get(r.slots[0].id)!
  a.engine.selectMatchClue(s, q.id, r.game)
  a.engine.matchStar(s, q.answer, r.game)
  c.study.updateStudy(s, d => c.study.startStudy(d, 'guided', [q]))
  const before = structuredClone(s)
  expect(() => g.startFreshQuest(s, g.plan(s, now).next!.key, now)).toThrow(/Resume/)
  expect(s).toEqual(before)
  const p = fixture('NOTES')
  p.questions = []
  const notes = createPrivateLearningRuntime(p).runtime!
  expect(notes.features.classicGames).toBe(false)
  expect(notes.gameLearning!.plan(s, now).formative).toMatchObject({ total: 0, attempted: 0 })
  expect(notes.tools.memoryVault.memoryVault(s, now).total).toBe(0)
  expect(courseById('D669').gameLearning).toBeUndefined()
})

it('D670 existing concept-sort practice counts without writing academic PrA evidence; D669 remains unbound', () => {
  vi.useFakeTimers()
  vi.setSystemTime(now)
  const c = courseById('D670'),
    s = state()
  startRealmGame(s, 'd670-section-sort')
  const q = currentGameQuestion(gamesFrom(s).rounds['d670-section-sort'])!
  answerGame(s, 'd670-section-sort', q.answer)
  const before = structuredClone(s)
  const profile = c.gameLearning!.plan(s, now).formative
  expect(profile.game).toBe(1)
  expect(profile.correct).toBe(1)
  expect(profile.study).toBe(0)
  expect(c.study.studyFrom(s.progress).attempts).toHaveLength(0)
  expect(s).toEqual(before)
})

it('counts rehearsed teaching decisions and planning choices in their own formative units', () => {
  const c = courseById('D670'),
    s = state(),
    r = c.rehearsal!,
    p = c.architect!
  const word = Object.keys(r.words)[0],
    step = r.steps(word)[0]
  let rehearsal = newSession(r, word, 'rehearsal')
  rehearsal = answerStep(r, rehearsal, step.answer === 0 ? 1 : 0)
  saveSession(r, s, rehearsal)
  expect(rehearsalFormative(r, s.progress)[0]).toMatchObject({ missed: 1, independent: 1, correct: 0 })
  rehearsal = answerStep(r, rehearsal, step.answer)
  saveSession(r, s, rehearsal)
  expect(rehearsalFormative(r, s.progress)[0]).toMatchObject({ recheck: 1, independent: 1, correct: 0 })
  let plan = newPlan(p)
  plan = choosePlan(p, plan, p.steps[0].answer)
  savePlan(p, s, plan)
  expect(planningFormative(p, s.progress)).toMatchObject({ firstCorrect: 1, attempted: 1, complete: 0 })
  expect(c.study.studyFrom(s.progress).attempts).toHaveLength(0)
})

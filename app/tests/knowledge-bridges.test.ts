import { afterEach, expect, it, vi } from 'vitest'
import {
  addKnowledgeBridge,
  bridgeId,
  curatedBridges,
  knowledgeBridgeCatalog,
  knowledgeBridgeReport,
  knowledgeBridgesKey,
  readKnowledgeBridges,
  setKnowledgeBridgeEnabled,
  startKnowledgeBridgePractice,
} from '../src/core/course/knowledge-bridges'
import { newWorkspace, type WorkspaceState } from '../src/core/workspace'
import { courseById } from '../src/core/courses'
import { stagePackImport, confirmPackImport } from '../src/core/course/pack-catalog'
import type { CoursePackV1 } from '../src/core/course/pack-import'
import type { CourseQuestion } from '../src/core/course/content'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import { createPrivateLearningRuntime } from '../src/core/course/private-learning-runtime'
import { promptKey } from '../src/core/games/rotation'

const now = Date.parse('2030-01-20T12:00:00Z')
const day = 86400000
const fresh = () => newWorkspace('scholar', new Date(now).toISOString())
const built = courseById('D668')
const target = courseById('D670')
const bridge = curatedBridges[0]
const priorQs = built.content.questions.filter(q => q.conceptId === bridge.a.concept)
const read = (state: WorkspaceState, id = 'D670') => knowledgeBridgeReport(state, id, now)
const row = (s: WorkspaceState) => read(s).rows.find(r => r.id === bridgeId(bridge))!
const attempt = (
  q: CourseQuestion,
  at: number,
  mode: 'guided' | 'independent' | 'test' = 'independent',
  correct = true,
) => ({
  question: q.id,
  chosen: correct ? q.answer : q.options.find(x => x !== q.answer)!,
  correct,
  mode,
  at: new Date(at).toISOString(),
})
function fixture(id: string, count = 12): CoursePackV1 {
  const p = id.toLowerCase()
  return {
    id,
    version: 1,
    title: 'Fictional measurement practice',
    assessment: 'PA',
    sections: [{ id: p + '-s1', title: 'Observation', lessons: [{ id: p + '-l1', title: 'Consistent measurements' }] }],
    questions: Array.from({ length: count }, (_, i) => ({
      id: p + '-q' + i,
      lessonId: p + '-l1',
      section: 'Section 1',
      conceptId: p + '-units',
      review: 'approved-original',
      prompt: id + ': original measurement scenario ' + i,
      options: ['Unit ' + i, 'Omit the dimensions and record just a numeral.'],
      answer: 'Unit ' + i,
      why: 'A unit makes a quantity interpretable.',
    })),
  }
}
function install(s: WorkspaceState, pack: CoursePackV1) {
  const preview = stagePackImport(s, pack)
  expect(preview.issues).toEqual([])
  expect(confirmPackImport(s, preview.staged!, true).applied).toBe(true)
  return createPrivateLearningRuntime(pack).runtime!
}
afterEach(() => vi.useRealTimers())

it('uses only explicit authored concept links and keeps all archived history distinct from current-course mastery', () => {
  const w = fresh(),
    s = w.state
  const catalog = knowledgeBridgeCatalog(s)
  for (const b of curatedBridges) {
    expect(catalog.available.get(b.a.course)?.concepts.some(c => c.id === b.a.concept)).toBe(true)
    expect(catalog.available.get(b.b.course)?.concepts.some(c => c.id === b.b.concept)).toBe(true)
  }
  expect(row(s).prior.correct).toBe(0) // D669 is originally marked completed, not evidence.
  built.study.updateStudy(s, d => {
    d.attempts = [attempt(priorQs[0], now - 4 * day), attempt(priorQs[1], now)]
  })
  s.rewards.xp = 77
  s.guardians = { preserved: true }
  const before = structuredClone(s)
  expect(row(s)).toMatchObject({ prior: { correct: 2, retained: true }, local: { correct: 0, gaps: 0 } })
  expect(target.tools.observatory.readiness(target.study.studyFrom(s.progress)).attempted).toBe(0)
  expect(read(s, 'D668').rows.find(r => r.id === bridgeId(bridge))?.from.course).toBe('D670')
  expect(s).toEqual(before)
})

it('separates guided, repeated, future and repaired responses from delayed evidence of distinct independent work', () => {
  const { state: s } = fresh()
  const [a, b, c] = priorQs
  built.study.updateStudy(s, d => {
    d.attempts = [
      attempt(a, now - 4 * day, 'guided'),
      attempt(a, now - 3 * day),
      attempt(a, now),
      attempt(b, now + day),
      attempt(c, now - 500, 'independent', false),
      attempt(c, now),
    ]
  })
  expect(row(s).prior).toMatchObject({ correct: 1, retained: false, gaps: 1 })
  expect(row(s).local.correct).toBe(0)
})

it('supports independently reviewed future packs, excludes exact reused prompts anywhere and protects existing sessions', () => {
  const w = fresh(),
    s = w.state
  const a = fixture('LAB1'),
    b = fixture('LAB2'),
    unrelated = fixture('LAB3')
  b.questions[0].prompt = a.questions[0].prompt
  b.questions[1].prompt = unrelated.questions[0].prompt
  const source = install(s, a),
    destination = install(s, b),
    third = install(s, unrelated)
  source.study.updateStudy(s, d => {
    d.attempts = [attempt(a.questions[0], now - day)]
  })
  third.study.updateStudy(s, d => {
    d.attempts = [attempt(unrelated.questions[0], now - day, 'guided')]
  })
  expect(read(s, b.id).rows).toHaveLength(0)
  const link = {
    a: { course: a.id, concept: a.questions[0].conceptId },
    b: { course: b.id, concept: b.questions[0].conceptId },
    note: 'Both use consistent measurement units.',
  }
  expect(() => addKnowledgeBridge(s, link, false)).toThrow()
  const before = structuredClone(s)
  addKnowledgeBridge(s, link, true)
  expect(s).toEqual({
    ...before,
    settings: { ...before.settings, [knowledgeBridgesKey]: s.settings[knowledgeBridgesKey] },
  })
  expect(() => addKnowledgeBridge(s, { ...link, a: link.b, b: link.a }, true)).toThrow('already exists')
  const related = read(s, b.id).rows[0]
  expect(related.prior.correct).toBe(1)
  expect(related.local.correct).toBe(0)
  expect(related.fresh).toHaveLength(3)
  expect(related.fresh.map(q => promptKey(q))).not.toContain(promptKey(a.questions[0]))
  expect(related.fresh.map(q => promptKey(q))).not.toContain(promptKey(unrelated.questions[0]))
  const noMutation = structuredClone(s)
  startKnowledgeBridgePractice(s, b.id, bridgeId(link), now)
  const session = destination.study.studyFrom(s.progress).session!
  expect(session.mode).toBe('independent')
  expect(session.ids).toEqual(related.fresh.map(q => q.id))
  expect(destination.study.studyFrom(s.progress).attempts).toHaveLength(0)
  expect(s.rewards).toEqual(noMutation.rewards)
  expect(s.progress[source.study.key]).toEqual(noMutation.progress[source.study.key])
  const saved = structuredClone(s)
  expect(() => startKnowledgeBridgePractice(s, b.id, bridgeId(link), now)).toThrow()
  expect(s).toEqual(saved)
  const restored = parseBackup(exportBackup(w), 'scholar')
  expect(readKnowledgeBridges(restored.state).links).toEqual(readKnowledgeBridges(s).links)
  setKnowledgeBridgeEnabled(s, bridgeId(link), false, true)
  expect(read(s, b.id).rows[0]).toMatchObject({ enabled: false, fresh: [] })
  expect(() => startKnowledgeBridgePractice(s, b.id, bridgeId(link), now)).toThrow()
  setKnowledgeBridgeEnabled(s, bridgeId(link), true, true)
  expect(read(s, b.id).rows[0].enabled).toBe(true)
  destination.study.submitAnswer(s, destination.content.byId.get(session.ids[0])!.answer)
  expect(read(s, b.id).rows[0]).toMatchObject({ prior: { correct: 1 }, local: { correct: 1 } })
  expect(destination.tools.observatory.readiness(destination.study.studyFrom(s.progress)).attempted).toBe(1)
})

it('counts actual matching game misses and guided repairs without inventing academic evidence in a different course', () => {
  vi.useFakeTimers()
  vi.setSystemTime(now)
  const { state: s } = fresh(),
    a = fixture('MEAS1'),
    b = fixture('MEAS2')
  const source = install(s, a),
    destination = install(s, b)
  const link = {
    a: { course: a.id, concept: a.questions[0].conceptId },
    b: { course: b.id, concept: b.questions[0].conceptId },
    note: 'Both apply consistent measurement.',
  }
  addKnowledgeBridge(s, link, true)
  const classic = source.classicSession!
  classic.start(s, 'memory-constellation')
  const game = 'memory-constellation',
    r = classic.engine.gamesFrom(s).rounds[game],
    q = classic.questions.get(r.slots[0].id)!
  classic.engine.selectMatchClue(s, q.id, game)
  classic.engine.matchStar(
    s,
    r.slots[0].options!.find(x => x !== q.answer)!,
    game,
  )
  const saved = structuredClone(s)
  expect(read(s, b.id).rows[0]).toMatchObject({
    prior: { gaps: 1, game: 1, correct: 0 },
    local: { correct: 0, gaps: 0 },
  })
  expect(s).toEqual(saved)
  classic.engine.matchStar(s, q.answer, game)
  expect(read(s, b.id).rows[0].prior).toMatchObject({ gaps: 1, correct: 0 })
  expect(destination.study.studyFrom(s.progress).attempts).toHaveLength(0)
  classic.start(s, 'guardian-gauntlet')
  const round = classic.engine.gamesFrom(s).rounds['guardian-gauntlet']
  const newQuestion = classic.questions.get(round.slots[0].id)!
  classic.engine.answerGame(s, round.game, newQuestion.answer)
  expect(read(s, b.id).rows[0].prior.correct).toBe(1)
  expect(read(s, b.id).rows[0].local.correct).toBe(0)
})

it('does not guess similar titles or tags, skips notes-only courses and preserves corrupt saved links', () => {
  const { state: s } = fresh(),
    p = fixture('NOTE1', 0)
  install(s, p)
  expect(read(s, p.id).rows).toHaveLength(0)
  expect(() => addKnowledgeBridge(s, { ...bridge, a: { course: p.id, concept: 'note1-units' } }, true)).toThrow()
  s.settings[knowledgeBridgesKey] = { links: ['malformed'], disabled: [] }
  const before = structuredClone(s)
  expect(readKnowledgeBridges(s).issue).toBeTruthy()
  expect(read(s).rows).toEqual([])
  expect(() => setKnowledgeBridgeEnabled(s, bridgeId(bridge), false, true)).toThrow()
  expect(s).toEqual(before)
})

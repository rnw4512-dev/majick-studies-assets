import { expect, it, vi } from 'vitest'
import { createPrivateGameSession } from '../src/core/games/private-game-session'
import { newWorkspace } from '../src/core/workspace'
import type { CoursePackV1 } from '../src/core/course/pack-import'
import { gamesFrom } from '../src/core/games/session'

function fixture(code = 'LAB1'): CoursePackV1 {
  const p = code.toLowerCase()
  return {
    id: code,
    version: 1,
    title: 'Measurement lab',
    assessment: 'PA',
    sections: [
      {
        id: p + '-s',
        title: 'Measurement',
        lessons: [
          { id: p + '-l', title: 'Record results' },
          { id: p + '-notes', title: 'Notes only', keyIdeas: ['Label each measurement.'] },
        ],
      },
    ],
    questions: Array.from({ length: 16 }, (_, i) => ({
      id: p + '-q' + i,
      section: 'Section 1',
      lessonId: p + '-l',
      conceptId: p + '-units',
      review: 'approved-original',
      prompt: 'Synthetic laboratory measurement fixture ' + i,
      options: ['Unit ' + i, 'An unrelated unrecorded measurement'],
      answer: 'Unit ' + i,
      why: 'A unit gives a measurement meaning.',
      ...(i < 10 ? { format: 'concept-sort' as const } : {}),
    })),
  }
}
const fresh = () => newWorkspace('test', new Date().toISOString()).state
const key = 'imported:lab1:classicGamesV1'
it('isolates saves and rewards, resumes after reload and retains independent application across time', () => {
  vi.useFakeTimers()
  try {
    vi.setSystemTime(new Date('2026-12-20T12:00:00Z'))
    const pack = fixture(),
      original = structuredClone(pack)
    const a = createPrivateGameSession(pack).adapter!
    let s = fresh()
    const legacy = structuredClone(gamesFrom(s))
    a.start(s, 'guardian-gauntlet', 'lab1-l')
    let r = a.engine.gamesFrom(s).rounds['guardian-gauntlet']
    const first = r.slots[0].id
    a.engine.answerGame(s, r.game, a.questions.get(first)!.answer)
    a.engine.advanceGame(s, r.game)
    s = JSON.parse(JSON.stringify(s))
    expect(a.engine.gamesFrom(s).rounds[r.game].index).toBe(1)
    expect(a.report(s).concepts[0].status).toBe('More independent evidence needed')
    vi.setSystemTime(new Date('2026-12-24T12:00:00Z'))
    while (!(r = a.engine.gamesFrom(s).rounds['guardian-gauntlet']).complete) {
      a.engine.answerGame(s, r.game, a.questions.get(r.slots[r.index].id)!.answer)
      a.engine.advanceGame(s, r.game)
    }
    expect(a.report(s).concepts[0]).toMatchObject({ demonstrated: true, retained: true, correct: 12 })
    expect(s.rewards.receipts['game:seal:imported:lab1:classic:guardian-gauntlet']).toBe(true)
    expect(s.progress.sharedGamesV1).toBeUndefined()
    expect(gamesFrom(s)).toEqual(legacy)
    expect(a.material.study.studyFrom(s.progress).attempts.length).toBe(12)
    expect(createPrivateGameSession(fixture('LAB2')).adapter!.report(s).demonstrated).toBe(0)
    expect(pack).toEqual(original)
    const before = structuredClone(s)
    expect(() => a.start(s, 'hex-breaker', 'lab1-notes')).toThrow()
    expect(s).toEqual(before)
  } finally {
    vi.useRealTimers()
  }
})
it('keeps matching repairs and guided work distinct from independent mastery; skips unsupported cases', () => {
  const a = createPrivateGameSession(fixture()).adapter!,
    s = fresh()
  expect(a.material.bankFor('scholar-investigation').available).toBe(false)
  a.start(s, 'memory-constellation')
  const game = 'memory-constellation'
  const r = a.engine.gamesFrom(s).rounds[game],
    id = r.slots[0].id
  const answer = a.questions.get(id)!.answer
  a.engine.selectMatchClue(s, id, game)
  a.engine.matchStar(
    s,
    r.slots[0].options!.find(c => c !== answer)!,
    game,
  )
  expect(a.report(s).concepts[0].status).toBe('Needs practice')
  a.engine.matchStar(s, answer, game)
  expect(a.report(s).concepts[0].status).toBe('Recheck after repair')
  a.start(s, 'section-sort', undefined, true)
  const sort = a.engine.gamesFrom(s).rounds['section-sort']
  a.engine.answerGame(s, sort.game, a.questions.get(sort.slots[0].id)!.answer)
  expect(a.report(s).demonstrated).toBe(0)
  expect(a.material.study.studyFrom(s.progress).attempts).toHaveLength(0)
  expect(a.engine.gamesFrom(JSON.parse(JSON.stringify(s))).rounds[game].board!.linked).toEqual([id])
})
it('preserves existing rounds after pack additions, rejects corrupt saved state rather than replacing it', () => {
  const p = fixture(),
    a = createPrivateGameSession(p).adapter!,
    s = fresh()
  a.start(s, 'hex-breaker')
  const first = a.engine.gamesFrom(s).rounds['hex-breaker']
  const q = a.questions.get(first.slots[0].id)!
  // Choose the opposite of the actual judgment; a correct correction is not independent mastery.
  const judgment = first.slots[0].claim === q.answer ? 'hexed' : 'valid'
  a.engine.judgeHex(s, first.game, judgment)
  if (judgment === 'hexed') a.engine.answerGame(s, first.game, q.answer)
  expect(a.report(s).concepts[0].status).toBe('Needs practice')
  const added = structuredClone(p)
  added.questions.push(
    ...Array.from({ length: 12 }, (_, i) => ({
      ...p.questions[0],
      id: 'lab1-added' + i,
      prompt: 'New scenario fixture ' + i,
      format: 'scenario' as const,
      options: ['Unit', 'Incorrect longer option one', 'Incorrect longer option two', 'Incorrect longer option three'],
      answer: 'Unit',
    })),
  )
  const b = createPrivateGameSession(added).adapter!
  expect(b.engine.gamesFrom(s).rounds['hex-breaker'].slots[0].id).toBe(first.slots[0].id)
  const bad = fresh()
  bad.progress[key] = { rounds: { 'hex-breaker': { invalid: true } } }
  const original = structuredClone(bad)
  expect(() => b.start(bad, 'hex-breaker')).toThrow(/checkpoint is protected/)
  expect(bad).toEqual(original)
})
it('enforces choice balance on newly imported banks', () => {
  const p = fixture()
  for (const q of p.questions.slice(0, 5)) {
    q.options = ['Very long correct option', 'Short']
    q.answer = q.options[0]
  }
  expect(createPrivateGameSession(p).adapter).toBeUndefined()
})

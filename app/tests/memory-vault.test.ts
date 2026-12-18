import { describe, it, expect } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { questions } from '../src/core/d669-content'
import { updateStudy, startExam, studyFrom } from '../src/core/d669-study'
import { memoryVault, reviewMemoryCard, readMemoryVault, isDueToday, MEMORY_INTERVALS } from '../src/core/memory-vault'
const DAY = 86400000,
  T0 = Date.parse('2026-12-08T15:00:00Z')
const eligible = questions.filter(q => q.options.length === 4)
function withAnswers(rows: [number, boolean][]) {
  const w = newWorkspace('t', '2026-12-08T00:00:00Z')
  updateStudy(w.state, s => {
    for (const [i, ok] of rows) {
      const q = eligible[i]
      s.attempts.push({
        question: q.id,
        chosen: ok ? q.answer : q.options.find(o => o !== q.answer)!,
        correct: ok,
        mode: 'independent',
        at: new Date(T0 - DAY).toISOString(),
      })
    }
  })
  return w
}
describe('Memory Vault', () => {
  it('makes cards from mistakes, not from every correctly answered question', () => {
    const w = withAnswers([
      [0, true],
      [1, true],
      [2, false],
      [3, true],
    ])
    const v = memoryVault(w.state, T0),
      ids = v.due.map(c => c.question.id)
    expect(ids).toContain(eligible[2].id)
    expect(ids).not.toContain(eligible[0].id)
    expect(ids).not.toContain(eligible[1].id)
  })
  it('follows the Leitner boxes: correct moves up one box, a miss returns to box 1', () => {
    const w = withAnswers([[2, false]]),
      q = eligible[2]
    const r1 = reviewMemoryCard(w.state, q.id, q.answer, T0)
    expect(r1).toMatchObject({ correct: true, box: 2, due: T0 + MEMORY_INTERVALS[1] * DAY })
    expect(isDueToday(w.state, q.id, T0 + DAY)).toBe(false)
    expect(isDueToday(w.state, q.id, T0 + 3 * DAY)).toBe(true)
    const r2 = reviewMemoryCard(
      w.state,
      q.id,
      q.options.find(o => o !== q.answer)!,
      T0 + 3 * DAY,
    )
    expect(r2).toMatchObject({ correct: false, box: 1, due: T0 + 4 * DAY })
    expect(studyFrom(w.state.progress).attempts.filter(a => a.question === q.id)).toHaveLength(3)
  })
  it('refuses a card that is not due and ignores malformed saved schedules', () => {
    const w = withAnswers([[2, false]]),
      q = eligible[2]
    reviewMemoryCard(w.state, q.id, q.answer, T0)
    expect(() => reviewMemoryCard(w.state, q.id, q.answer, T0 + DAY)).toThrow()
    w.state.progress.memoryVaultV1 = {
      cards: { [q.id]: { box: 9, due: 'x', lastReviewed: -1 }, nope: { box: 1, due: 0, lastReviewed: 0 } },
    } as never
    expect(readMemoryVault(w.state).cards).toEqual({})
    expect(() => memoryVault(w.state, T0)).not.toThrow()
  })
  it('stays closed during an unfinished practice exam', () => {
    const w = withAnswers([[2, false]]),
      q = eligible[2]
    updateStudy(w.state, s => startExam(s, eligible.slice(0, 50), 0, T0))
    expect(memoryVault(w.state, T0)).toMatchObject({ locked: true, due: [] })
    expect(() => reviewMemoryCard(w.state, q.id, q.answer, T0)).toThrow()
    expect(isDueToday(w.state, q.id, T0)).toBe(false)
  })
})

import { describe, it, expect } from 'vitest'
import { adaptivePool, adaptiveEvidence, adaptiveMission, grimoireEntries } from '../src/core/adaptive-learning'
import { readGrimoire, saveGrimoire } from '../src/core/scholars-grimoire'
import { newWorkspace } from '../src/core/workspace'
import type { Study } from '../src/core/d669-study'
const now = Date.parse('2026-12-07T12:00:00Z'),
  day = 86400000
const q = adaptivePool[0],
  wrong = q.options.find(o => o !== q.answer)!
const empty = (): Study => ({ section: 0, lesson: 0, topic: 0, attempts: [], session: null })
describe('adaptive learning', () => {
  it('schedules a correct answer one day later and excludes future-due items', () => {
    const s = empty()
    s.attempts.push({
      question: q.id,
      chosen: q.answer,
      correct: true,
      mode: 'independent',
      at: new Date(now).toISOString(),
    })
    expect(adaptiveEvidence(s, now).get(q.id)?.due).toBe(now + day)
    expect(adaptiveMission(s, now).questions.map(x => x.id)).not.toContain(q.id)
    expect(adaptiveMission(s, now + day).questions[0].id).toBe(q.id)
  })
  it('preserves repaired mistake history without counting guided attempts', () => {
    const s = empty()
    s.attempts.push(
      { question: q.id, chosen: wrong, correct: false, mode: 'independent' },
      { question: q.id, chosen: q.answer, correct: true, mode: 'guided' },
    )
    expect(grimoireEntries(s, now)[0].evidence.correct).toBe(false)
    s.attempts.push({ question: q.id, chosen: q.answer, correct: true, mode: 'independent' })
    const e = grimoireEntries(s, now)[0].evidence
    expect(e.correct).toBe(true)
    expect(e.totalMisses).toBe(1)
    expect(e.due).toBeNull()
  })
  it('ignores future timestamps for scheduling', () => {
    const s = empty()
    s.attempts.push({
      question: q.id,
      chosen: q.answer,
      correct: true,
      mode: 'test',
      at: new Date(now + day).toISOString(),
    })
    expect(adaptiveEvidence(s, now).get(q.id)?.due).toBeNull()
  })
  it('saves only namespaced journal data and preserves existing notes', () => {
    const s = newWorkspace('test-scholar', new Date(now).toISOString()).state
    s.journal.old = 'keep'
    const before = JSON.stringify({ ...s, journal: {} })
    saveGrimoire(s, { notes: 'My notes', pins: [q.id, q.id] })
    expect(readGrimoire(s)).toEqual({ notes: 'My notes', pins: [q.id] })
    expect(s.journal.old).toBe('keep')
    expect(JSON.stringify({ ...s, journal: {} })).toBe(before)
  })
})

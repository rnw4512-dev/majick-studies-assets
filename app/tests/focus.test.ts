import { describe, it, expect } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import {
  readFocus,
  saveFocus,
  makeClock,
  startClock,
  pauseClock,
  tickClock,
  clockText,
  FOCUS_DEFAULTS,
} from '../src/core/focus'
describe('Focus Tools', () => {
  it('reads without writing and changes only focusV1 explicitly', () => {
    const w = newWorkspace('test', '2026-12-06T00:00:00Z')
    w.state.rewards = { xp: 30, crystals: 11, chests: 2, fragments: 4, receipts: { earned: true } }
    w.state.guardians.a = { bond: 7, stage: 'Guardian' }
    const before = structuredClone(w.state)
    const f = readFocus(w.state)
    expect(w.state).toEqual(before)
    saveFocus(w.state, { ...f, goal: 'Review phonics', checklist: ['Read notes'] })
    expect(w.state).toEqual({
      ...before,
      extensions: { ...before.extensions, focusV1: { ...f, goal: 'Review phonics', checklist: ['Read notes'] } },
    })
    expect(readFocus(JSON.parse(JSON.stringify(w.state))).goal).toBe('Review phonics')
  })
  it('rejects invalid durations and preserves newer schema', () => {
    const s = newWorkspace('test', '2026-12-06T00:00:00Z').state
    expect(() => saveFocus(s, { ...FOCUS_DEFAULTS, focusMinutes: 0 })).toThrow()
    expect(s.extensions).toEqual({})
    s.extensions.focusV1 = { schemaVersion: 2 }
    expect(() => saveFocus(s, FOCUS_DEFAULTS)).toThrow()
    expect(s.extensions.focusV1).toEqual({ schemaVersion: 2 })
  })
  it('uses elapsed wall time, pauses, resumes, and never restarts automatically', () => {
    const c = makeClock({ ...FOCUS_DEFAULTS, focusMinutes: 1 })
    const started = startClock(c, 1000)
    expect(clockText(tickClock(started, 11000).remainingMs)).toBe('00:50')
    const paused = pauseClock(started, 21000)
    expect(paused.remainingMs).toBe(40000)
    expect(tickClock(paused, 90000)).toEqual(paused)
    const resumed = startClock(paused, 100000)
    const ended = tickClock(resumed, 150000)
    expect(ended).toMatchObject({ finished: true, remainingMs: 0, deadline: null })
    expect(startClock(ended, 160000)).toEqual(ended)
  })
})

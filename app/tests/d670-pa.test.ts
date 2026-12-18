import { describe, it, expect } from 'vitest'
import {
  paWords,
  wordKeys,
  paSteps,
  paOptionOrder,
  paAnswer,
  paNext,
  paSave,
  paRead,
  paSummary,
  newPASession,
  paStudents,
  type PAWord,
} from '../src/core/d670-pa'
import { newWorkspace, validateWorkspace } from '../src/core/workspace'
describe('D670 simulated vocabulary rehearsal', () => {
  it('covers all approved words, word map elements, and five individual learners', () => {
    expect(wordKeys).toEqual(['construct', 'transport', 'disrupt', 'destruct', 'dehydrate'])
    for (const key of wordKeys) {
      const steps = paSteps(key)
      expect(steps.length).toBe(11)
      expect(new Set(steps.map(s => s.student))).toEqual(new Set(paStudents))
      expect(paWords[key].sounds.split(' ').length).toBe(paWords[key].count)
      for (const [i, s] of steps.entries()) {
        expect(s.options).toHaveLength(3)
        expect(s.choiceFeedback).toHaveLength(3)
        expect(s.options.every(option => option.startsWith('“') && option.endsWith('”'))).toBe(true)
        expect(s.options[s.answer]).toBeTruthy()
        expect(s.repair.startsWith('“')).toBe(true)
        expect([...paOptionOrder(key, i)].sort()).toEqual([0, 1, 2])
      }
      expect(new Set(steps.map((s, i) => paOptionOrder(key, i).indexOf(s.answer))).size).toBe(3)
    }
  })
  it('requires correction before advancing, tracks first attempts separately and preserves existing workspace', () => {
    const workspace = newWorkspace('test', '2026-12-17T12:00:00.000Z')
    workspace.state.rewards.xp = 42
    workspace.state.progress.existing = { seen: true }
    let s = newPASession('construct', 'rehearsal')
    s = paAnswer(s, 0)
    expect(() => paNext(s)).toThrow()
    s = paAnswer(s, 1)
    s = paNext(s)
    expect(paSummary(s).firstCorrect).toBe(0)
    for (let i = 1; i < 11; i++) {
      s = paAnswer(s, paSteps(s.word as PAWord)[i].answer)
      s = paNext(s)
    }
    expect(s.complete).toBe(true)
    paSave(workspace.state, s)
    paSave(workspace.state, s)
    expect(paRead(workspace.state.progress).history).toHaveLength(1)
    expect(validateWorkspace(workspace, 'test').state.rewards.xp).toBe(42)
    expect(workspace.state.progress.existing).toEqual({ seen: true })
  })
})

describe('PA rehearsal choices are not guessable by length or position', () => {
  it('keeps the right response from standing out', () => {
    let longest = 0,
      total = 0,
      ratios = 0
    for (const key of wordKeys)
      paSteps(key).forEach(s => {
        const others = s.options.filter((_, i) => i !== s.answer).map(o => o.length)
        total++
        if (s.options[s.answer].length > Math.max(...others)) longest++
        ratios += s.options[s.answer].length / (others.reduce((a, b) => a + b, 0) / others.length)
      })
    // Same rule as the D669 question bank: the right answer is the longest in at most 30% of items.
    expect(longest / total).toBeLessThanOrEqual(0.3)
    expect(ratios / total).toBeGreaterThan(0.9)
    expect(ratios / total).toBeLessThan(1.15)
  })
})

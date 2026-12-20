import { describe, expect, it } from 'vitest'
import { d670Rehearsal, paSteps, paStudents, wordKeys } from '../src/core/d670-pa'
import { answerStep, newSession, nextStep, readRecord, saveSession, sessionSummary } from '../src/core/pa-rehearsal'
import { newWorkspace, validateWorkspace } from '../src/core/workspace'

const lab = d670Rehearsal.practiceTracks![0]

describe('D670 classroom response lab', () => {
  it('adds a distinct construct track with specific feedback and connected learner responses', () => {
    expect(lab.key).not.toBe(d670Rehearsal.key)
    expect(Object.keys(lab.words)).toEqual(['construct'])
    expect(Object.keys(d670Rehearsal.words)).toEqual(wordKeys)
    expect(paSteps('construct')).toHaveLength(11)
    const steps = lab.steps('construct')
    expect(steps).toHaveLength(10)
    expect(new Set(steps.map(step => step.student))).toEqual(new Set(paStudents))
    const positions = new Set<number>()
    let longest = 0
    let lengthRatio = 0
    for (const [index, step] of steps.entries()) {
      expect(step.options).toHaveLength(3)
      expect(step.choiceFeedback).toHaveLength(3)
      expect(step.choiceFeedback!.every(Boolean)).toBe(true)
      expect(step.options.every(option => option.startsWith('“') && option.endsWith('”'))).toBe(true)
      expect(step.repair).toMatch(/^“/)
      const order = lab.optionOrder!('construct', index)
      expect([...order].sort()).toEqual([0, 1, 2])
      positions.add(order.indexOf(step.answer))
      const distractors = step.options.filter((_, i) => i !== step.answer).map(option => option.length)
      if (step.options[step.answer].length > Math.max(...distractors)) longest++
      lengthRatio += step.options[step.answer].length / (distractors.reduce((a, b) => a + b, 0) / distractors.length)
    }
    expect(positions.size).toBe(3)
    expect(longest / steps.length).toBeLessThanOrEqual(0.3)
    expect(lengthRatio / steps.length).toBeGreaterThan(0.9)
    expect(lengthRatio / steps.length).toBeLessThan(1.15)
    expect(steps[0].student).toBe(steps[1].student)
    expect(steps[2].student).toBe(steps[3].student)
    expect(steps[3].prompt).toContain('tapped with me')
    expect(steps[9].model).toMatch(/independent example/)
  })

  it('persists the lab independently without touching a full rehearsal, rubric notes or rewards', () => {
    const workspace = newWorkspace('test', '2026-12-20T18:00:00.000Z')
    workspace.state.rewards.xp = 40
    workspace.state.rewards.fragments = 3
    workspace.state.progress.unrelated = { note: 'keep me' }

    let full = newSession(d670Rehearsal, 'transport', 'guided')
    full.map[0] = 'carry something'
    full = nextStep(d670Rehearsal, answerStep(d670Rehearsal, full, paSteps('transport')[0].answer))
    saveSession(d670Rehearsal, workspace.state, full)
    const before = structuredClone(workspace.state)
    let s = newSession(lab, 'construct', 'rehearsal')
    const steps = lab.steps(s.word)
    expect(s.map).toEqual([])
    s = answerStep(lab, s, 0)
    expect(() => nextStep(lab, s)).toThrow()
    s = answerStep(lab, s, steps[0].answer)
    s = nextStep(lab, s)
    s.evidence[0] = 'Mina explained the shared meaning after feedback.'
    saveSession(lab, workspace.state, s)
    expect(readRecord(lab, workspace.state.progress).current).toEqual(s)
    expect(readRecord(d670Rehearsal, workspace.state.progress).current).toEqual(full)
    for (let index = 1; index < steps.length; index++) s = nextStep(lab, answerStep(lab, s, steps[index].answer))
    expect(s.complete).toBe(true)
    expect(sessionSummary(lab, s)).toMatchObject({ firstCorrect: 9, total: 10, corrected: 10 })
    saveSession(lab, workspace.state, s)
    saveSession(lab, workspace.state, s)
    expect(readRecord(lab, workspace.state.progress).history).toHaveLength(1)
    expect(readRecord(d670Rehearsal, workspace.state.progress).history).toHaveLength(0)
    expect(workspace.state.rewards).toEqual(before.rewards)
    expect(workspace.state.progress[d670Rehearsal.key]).toEqual(before.progress[d670Rehearsal.key])
    expect(workspace.state.progress.unrelated).toEqual(before.progress.unrelated)
    expect(validateWorkspace(workspace, 'test').state.progress[lab.key]).toBeDefined()
  })
})

import { describe, expect, it } from 'vitest'
import { d670Architect as workshop } from '../src/core/d670-architect'
import {
  availableStage,
  choosePlan,
  movePlan,
  newPlan,
  planSummary,
  planText,
  readPlan,
  savePlan,
  writeDraft,
} from '../src/core/lesson-architect'
import { newWorkspace, validateWorkspace } from '../src/core/workspace'
import { courseById } from '../src/core/courses'
import { isFocused, isUtility, routeFromHash } from '../src/core/router'
import { panelFor } from '../src/ui/rooms/panels'

describe('D670 Lesson Architect planning practice', () => {
  it('registers a text-driven grade-five workshop only for D670 and routes it into the Trial Chamber', () => {
    expect(courseById('D670').architect).toBe(workshop)
    expect(courseById('D669').architect).toBeUndefined()
    const route = routeFromHash('#/trials/architect')
    expect(route).toEqual({ room: 'trials', view: 'architect' })
    expect(isFocused(route)).toBe(true)
    expect(isUtility(route)).toBe(false)
    expect(panelFor(route)).toBe(panelFor(routeFromHash('#/trials')))
    expect(workshop.passage.paragraphs).toHaveLength(3)
    expect(workshop.steps).toHaveLength(8)
    let longest = 0
    let ratio = 0
    const positions = new Set<number>()
    for (const item of workshop.steps) {
      expect(item.choices).toHaveLength(3)
      expect(item.feedback).toHaveLength(3)
      expect(item.feedback.every(Boolean)).toBe(true)
      expect(item.modelDraft).toBeTruthy()
      expect(item.draftPrompt).toBeTruthy()
      positions.add(item.answer)
      const others = item.choices.filter((_, index) => index !== item.answer).map(x => x.length)
      if (item.choices[item.answer].length > Math.max(...others)) longest++
      ratio += item.choices[item.answer].length / (others.reduce((a, b) => a + b, 0) / others.length)
    }
    expect(positions.size).toBe(3)
    expect(longest / workshop.steps.length).toBeLessThanOrEqual(0.4)
    expect(ratio / workshop.steps.length).toBeLessThan(1.2)
  })

  it('requires correction and a written draft, preserves first tries and lets learners revise their saved lesson', () => {
    const workspace = newWorkspace('test', '2026-12-20T18:00:00Z')
    workspace.state.rewards.xp = 42
    workspace.state.rewards.fragments = 3
    workspace.state.progress.d670PAPracticeV1 = { checkpoint: 'untouched' }
    const before = structuredClone(workspace.state)
    let plan = newPlan(workshop)
    expect(readPlan(workshop, workspace.state.progress).status).toBe('new')
    expect(availableStage(workshop, plan)).toBe(0)
    expect(() => movePlan(workshop, plan, 1)).toThrow()
    expect(() => writeDraft(workshop, plan, 'My draft')).toThrow()
    plan = choosePlan(workshop, plan, 0)
    expect(() => writeDraft(workshop, plan, 'My draft')).toThrow()
    plan = choosePlan(workshop, plan, workshop.steps[0].answer)
    expect(() => choosePlan(workshop, plan, 0)).toThrow()
    expect(() => writeDraft(workshop, plan, '  ', true)).toThrow()
    plan = writeDraft(workshop, plan, 'My three-lens rationale.', true)
    expect(plan.step).toBe(1)
    expect(planSummary(workshop, plan)).toMatchObject({ complete: 1, attempted: 1, firstCorrect: 0 })
    savePlan(workshop, workspace.state, plan)
    const read = readPlan(workshop, workspace.state.progress)
    expect(read.status).toBe('saved')
    if (read.status === 'unreadable') throw Error('unexpected')
    expect(read.plan.stages[0].draft).toBe('My three-lens rationale.')
    for (const step of workshop.steps.slice(1)) {
      plan = choosePlan(workshop, plan, step.answer)
      plan = writeDraft(workshop, plan, step.modelDraft, true)
    }
    expect(plan.step).toBe(workshop.steps.length)
    expect(planSummary(workshop, plan)).toMatchObject({ complete: 8, firstCorrect: 7, attempted: 8 })
    plan = movePlan(workshop, plan, 0)
    plan = writeDraft(workshop, plan, 'Revised three-lens rationale.')
    plan = movePlan(workshop, plan, workshop.steps.length)
    expect(planText(workshop, plan)).toContain('Revised three-lens rationale.')
    expect(planText(workshop, plan)).toContain(workshop.passage.paragraphs[1])
    savePlan(workshop, workspace.state, plan)
    expect(workspace.state.rewards).toEqual(before.rewards)
    expect(workspace.state.progress.d670PAPracticeV1).toEqual(before.progress.d670PAPracticeV1)
    expect(validateWorkspace(workspace, 'test').state.progress[workshop.key]).toBeDefined()
  })

  it('preserves malformed saved records and refuses to overwrite them', () => {
    const workspace = newWorkspace('test', '2026-12-20T18:00:00Z')
    workspace.state.progress[workshop.key] = { unknown: 'old-format' }
    expect(readPlan(workshop, workspace.state.progress).status).toBe('unreadable')
    expect(() => savePlan(workshop, workspace.state, newPlan(workshop))).toThrow()
    expect(workspace.state.progress[workshop.key]).toEqual({ unknown: 'old-format' })
  })
})

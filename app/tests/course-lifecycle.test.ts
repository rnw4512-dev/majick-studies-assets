import { expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { lifecycleKey, readCourseLifecycle, setCourseStatus } from '../src/core/course/lifecycle'
import { stagePackImport, confirmPackImport } from '../src/core/course/pack-catalog'
import { courseCoverage } from '../src/core/course/coverage'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import { rehearsalFixture } from './fixtures/rehearsal-course'

const setup = () => {
  const w = newWorkspace('test', '2026-12-29T12:00:00.000Z')
  const pack = rehearsalFixture()
  expect(confirmPackImport(w.state, stagePackImport(w.state, pack).staged!, true).applied).toBe(true)
  return { w, pack }
}

it('reads legacy completion without migrations and supports explicit reversible archive status without touching any other state', () => {
  const { w, pack } = setup()
  w.state.progress['imported:lab9:studyV1'] = { attempts: ['saved'] }
  w.state.rewards.xp = 42
  w.state.rewards.receipts['original-receipt'] = true
  w.state.guardians = { kept: true }
  w.state.settings.privateStudyCourseV1 = pack.id
  const before = structuredClone(w.state)
  expect(readCourseLifecycle(w.state).entries.map(c => [c.id, c.status])).toEqual([
    ['D670', 'active'],
    ['D668', 'passed'],
    ['D669', 'active'],
    [pack.id, 'active'],
  ])
  expect(w.state).toEqual(before)
  expect(setCourseStatus(w.state, pack.id, 'active', 'passed', false).applied).toBe(false)
  expect(w.state).toEqual(before)
  expect(setCourseStatus(w.state, pack.id, 'active', 'passed', true).applied).toBe(true)
  expect(w.state).toEqual({ ...before, settings: { ...before.settings, [lifecycleKey]: { [pack.id]: 'passed' } } })
  const restored = parseBackup(exportBackup(w), 'test')
  expect(readCourseLifecycle(restored.state).entries.find(c => c.id === pack.id)?.status).toBe('passed')
  expect(setCourseStatus(restored.state, pack.id, 'active', 'paused', true).applied).toBe(false)
  expect(setCourseStatus(restored.state, pack.id, 'passed', 'paused', true).applied).toBe(true)
  expect(setCourseStatus(restored.state, pack.id, 'paused', 'active', true).applied).toBe(true)
  expect(restored.state).toEqual({
    ...before,
    settings: { ...before.settings, [lifecycleKey]: { [pack.id]: 'active' } },
  })
})

it('retains unrelated or unavailable course metadata and refuses to overwrite unreadable status data', () => {
  const { w, pack } = setup()
  w.state.settings[lifecycleKey] = { MISSING1: 'paused' }
  expect(setCourseStatus(w.state, 'MISSING1', 'paused', 'active', true).applied).toBe(false)
  expect(setCourseStatus(w.state, 'D670', 'active', 'passed', true).applied).toBe(true)
  expect(w.state.settings[lifecycleKey]).toEqual({ MISSING1: 'paused', D670: 'passed' })
  w.state.settings[lifecycleKey] = { D670: 'damaged', [pack.id]: 'active' }
  const before = structuredClone(w.state)
  expect(readCourseLifecycle(w.state).issue).toBeTruthy()
  expect(setCourseStatus(w.state, pack.id, 'active', 'passed', true).applied).toBe(false)
  expect(w.state).toEqual(before)
})

it('measures authored lesson coverage including notes-only lessons and unlinked rehearsal criteria, not learner scores', () => {
  const { pack } = setup()
  const view = courseCoverage(pack)!
  expect(view.questions).toBe(1)
  expect(view.lessons[0]).toMatchObject({ questions: 1, decisions: 1, planning: 1, rehearsals: 3, notes: false })
  expect(view.lessons[1]).toMatchObject({ questions: 0, decisions: 0, planning: 0, rehearsals: 0, notes: true })
  expect(view.lessons[1].games.every(g => !g.available && !g.distinct)).toBe(true)
  expect(view.lessons[0].games.some(g => g.available)).toBe(false)
  expect(view.criteria.map(c => c.linked)).toEqual([true, true, false])
  expect(view.exam).toBe(false)
  const copy = structuredClone(pack)
  copy.questions = []
  delete copy.applied
  const notes = courseCoverage(copy)!
  expect(notes.lessons.every(l => !l.questions && l.games.every(g => !g.available))).toBe(true)
  expect(notes.criteria).toEqual([])
})

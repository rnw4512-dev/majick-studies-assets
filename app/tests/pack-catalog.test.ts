import { expect, it } from 'vitest'
import { readPackCatalog, stagePackImport, confirmPackImport } from '../src/core/course/pack-catalog'
import { newWorkspace } from '../src/core/workspace'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import type { CoursePackV1, PackQuestion } from '../src/core/course/pack-import'

const q = (num: number): PackQuestion => ({
  id: 'future-q' + num,
  section: 'Section 1',
  lessonId: 'future-l1',
  prompt: 'Original future example ' + num,
  options: ['Right', 'A longer wrong answer'],
  answer: 'Right',
  why: 'Explanation.',
  conceptId: 'future-concept',
  review: 'approved-original',
})
const pack = (num = 1): CoursePackV1 => ({
  id: 'FUTURE',
  title: 'Future study course',
  version: 1,
  assessment: 'PA',
  sections: [{ id: 'future-s1', title: 'Section 1', lessons: [{ id: 'future-l1', title: 'Lesson' }] }],
  questions: Array.from({ length: num }, (_, i) => q(i + 1)),
})
it('previews without writes, requires confirmation and preserves rewards and progress across backups', () => {
  const w = newWorkspace('test', '2026-12-23T12:00:00.000Z')
  w.state.progress.d670StudyV1 = { saved: true }
  const before = JSON.stringify(w.state)
  const staged = stagePackImport(w.state, pack()).staged!
  expect(JSON.stringify(w.state)).toBe(before)
  expect(confirmPackImport(w.state, staged, false).applied).toBe(false)
  expect(JSON.stringify(w.state)).toBe(before)
  expect(confirmPackImport(w.state, staged, true).applied).toBe(true)
  const restored = parseBackup(exportBackup(w), 'test')
  expect(readPackCatalog(restored.state).packs.get('FUTURE')).toEqual(pack())
  expect(restored.state.progress.d670StudyV1).toEqual({ saved: true })
  expect(restored.state.rewards).toEqual(w.state.rewards)
})
it('rejects stale or destructive imports and accepts verified append-only additions', () => {
  const w = newWorkspace('test', '2026-12-23T12:00:00.000Z')
  confirmPackImport(w.state, stagePackImport(w.state, pack()).staged!, true)
  const old = stagePackImport(w.state, pack(2)).staged!
  const fresh = stagePackImport(w.state, pack(3)).staged!
  expect(confirmPackImport(w.state, fresh, true).applied).toBe(true)
  expect(confirmPackImport(w.state, old, true).applied).toBe(false)
  expect(readPackCatalog(w.state).packs.get('FUTURE')?.questions).toHaveLength(3)
})
it('never replaces unreadable catalog data', () => {
  const w = newWorkspace('test', '2026-12-23T12:00:00.000Z')
  w.state.materials.importedCoursePacksV1 = { damaged: 'keep this' }
  const before = JSON.stringify(w.state)
  expect(stagePackImport(w.state, pack()).staged).toBeUndefined()
  expect(JSON.stringify(w.state)).toBe(before)
})

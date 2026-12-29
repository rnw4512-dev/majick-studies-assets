import { expect, it } from 'vitest'
import { rehearsalFixture } from './fixtures/rehearsal-course'
import { previewCoursePack } from '../src/core/course/pack-import'
import { createPrivateLearningRuntime } from '../src/core/course/private-learning-runtime'
import { appendCourseLesson } from '../src/core/course/course-creator'
import { newWorkspace } from '../src/core/workspace'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'
import { stagePackImport, confirmPackImport, readPackCatalog } from '../src/core/course/pack-catalog'
import { courseById } from '../src/core/courses'

const now = Date.parse('2026-12-29T12:00:00Z')
const empty = () => newWorkspace('test', new Date(now).toISOString())
it('validates generic reviewed scenarios, stable identities, criterion links and new choice balance', () => {
  const base = rehearsalFixture()
  expect(previewCoursePack(base).issues).toEqual([])
  const invalid = [
    (p: typeof base) => {
      p.applied!.rehearsals![0].steps[0].criterionIds = ['other-criterion']
    },
    (p: typeof base) => {
      p.applied!.rehearsals![0].steps[0].criterionIds = []
    },
    (p: typeof base) => {
      p.applied!.rehearsals![0].steps[0].lessonId = 'other-l1'
    },
    (p: typeof base) => {
      p.applied!.rehearsals![0].steps[0].prompt = p.questions[0].prompt
    },
    (p: typeof base) => {
      p.applied!.rehearsals![0].steps[0].id = p.questions[0].id
    },
    (p: typeof base) => {
      p.applied!.rehearsals![0].steps[0].answer = p.applied!.rehearsals![0].steps[0].options[1]
    },
    (p: typeof base) => {
      Object.assign(p.applied!.rehearsals![0], { review: 'unreviewed' })
    },
    (p: typeof base) => {
      Object.assign(p.applied!.rehearsals![0].steps[0], { officialQuiz: true })
    },
    (p: typeof base) => {
      p.applied!.rehearsals![0].steps[0].feedback = []
    },
  ]
  for (const alter of invalid) {
    const p = structuredClone(base)
    alter(p)
    expect(previewCoursePack(p).valid).toBe(false)
  }
  const changed = structuredClone(base)
  changed.applied!.rehearsals![0].steps.reverse()
  expect(previewCoursePack(changed, base).valid).toBe(false)
  const renamed = structuredClone(base)
  renamed.applied!.criteria![0].title = 'Different meaning'
  expect(previewCoursePack(renamed, base).valid).toBe(false)
  const removed = structuredClone(base)
  delete removed.applied!.rehearsals
  expect(previewCoursePack(removed, base).valid).toBe(false)
  const appended = appendCourseLesson(base, 'lab9-s1', '', { title: 'Notes only', notes: 'New material' })
  expect(previewCoursePack(appended, base).valid).toBe(true)
  expect(appended.applied).toEqual(base.applied)
  const noScenario = structuredClone(base)
  delete noScenario.applied!.rehearsals
  expect(previewCoursePack(noScenario).valid).toBe(true)
  expect(previewCoursePack({ ...base, applied: { ...base.applied, rehearsals: [null] } }).valid).toBe(false)
})
it('tracks independent, guided, repair and reflection evidence separately; rewards only independent first correct', () => {
  const p = rehearsalFixture(),
    c = createPrivateLearningRuntime(p).runtime!,
    r = c.privateRehearsal!,
    s = empty().state
  const [a, b, d] = r.scenarios[0].steps
  const before = structuredClone(s)
  expect(r.report(s).items).toHaveLength(3)
  expect(r.report(s).rows[2].total).toBe(0)
  expect(s).toEqual(before)
  r.coach(s, a.id)
  expect(r.answer(s, a.id, a.answer, now).xp).toBe(0)
  r.reflect(s, a.id, 'I will check the instrument record.')
  expect(r.answer(s, b.id, b.options[0], now + 1).xp).toBe(0)
  expect(r.answer(s, b.id, b.answer, now + 2).xp).toBe(0)
  expect(r.answer(s, d.id, d.answer, now + 3).xp).toBe(10)
  const reward = structuredClone(s.rewards)
  expect(() => r.answer(s, d.id, d.answer, now + 4)).toThrow()
  expect(s.rewards).toEqual(reward)
  expect(r.report(s).items.map(i => i.result)).toEqual(['guided', 'repair', 'correct'])
  expect(r.report(s).rows[0]).toMatchObject({ total: 2, correct: 1, guided: 1, reflected: 1 })
  expect(r.report(s).rows[1]).toMatchObject({ total: 2, correct: 0, repaired: 1, guided: 1 })
  expect(c.study.studyFrom(s.progress).attempts).toHaveLength(0)
  expect(
    c.privateApplied!.report(s, c.gameLearning!.plan(s, now + 5).formative.items, now + 5).rows[0].relatedPractice,
  ).toHaveLength(1)
  expect(
    createPrivateLearningRuntime(rehearsalFixture('LAB8'))
      .runtime!.privateRehearsal!.report(s)
      .items.every(i => i.result === 'unseen'),
  ).toBe(true)
  expect(courseById('D669').privateRehearsal).toBeUndefined()
  expect(courseById('D670').privateRehearsal).toBeUndefined()
})
it('round-trips the course and evidence through Scholar’s Archive and refuses unreadable or stale data', () => {
  const pack = rehearsalFixture(),
    r = createPrivateLearningRuntime(pack).runtime!.privateRehearsal!,
    w = empty()
  const staged = stagePackImport(w.state, pack).staged!
  expect(confirmPackImport(w.state, staged, true).applied).toBe(true)
  const a = r.scenarios[0].steps[0]
  r.answer(w.state, a.id, a.options[1], now)
  const restored = parseBackup(exportBackup(w), w.owner)
  const savedPack = readPackCatalog(restored.state).packs.get(pack.id)!
  expect(savedPack).toEqual(pack)
  const resumed = createPrivateLearningRuntime(savedPack).runtime!.privateRehearsal!
  expect(resumed.report(restored.state)).toEqual(r.report(w.state))
  expect(r.report(restored.state).items[0].result).toBe('miss')
  expect(() => r.answer(restored.state, a.id, a.answer, now - 1)).toThrow()
  expect(r.report(restored.state).items[0].result).toBe('miss')
  restored.state.progress['imported:lab9:rehearsalEvidenceV1'] = {
    [a.id]: { coached: false, first: { choice: 'invented', at: now } },
  }
  const before = structuredClone(restored)
  expect(r.report(restored.state).unreadable).toBe(true)
  expect(() => r.coach(restored.state, a.id)).toThrow(/Unreadable/)
  expect(restored).toEqual(before)
})

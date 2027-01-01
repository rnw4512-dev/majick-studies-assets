import { it, expect } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { courseById } from '../src/core/courses'
import { readCourseLifecycle, setCourseStatus, lifecycleKey } from '../src/core/course/lifecycle'
import { bridgeId, curatedBridges, readKnowledgeBridges } from '../src/core/course/knowledge-bridges'
import { readAcademicTerms } from '../src/core/course/academic-terms'
import { readJourneys, journeyCourses } from '../src/core/course/daily-journey'
import { stagePackImport, confirmPackImport } from '../src/core/course/pack-catalog'
import { rehearsalFixture } from './fixtures/rehearsal-course'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'

const at = '2027-01-01T12:00:00.000Z'
it('corrects D668 identity while preserving the original namespaced attempts, receipts and separate fresh D669', () => {
  const w = newWorkspace('scholar', at)
  const old = courseById('D668'),
    current = courseById('D669')
  const question = old.content.questions[0]
  old.study.updateStudy(w.state, s => {
    s.attempts = [{ question: question.id, chosen: question.answer, correct: true, mode: 'independent', at }]
  })
  w.state.rewards.xp = 80
  w.state.rewards.receipts['d669:first-correct:example'] = true
  w.state.settings.courseLifecycleV1 = { D669: 'passed', D670: 'paused' }
  const legacy = { ...curatedBridges[0], a: { ...curatedBridges[0].a, course: 'D669' } }
  w.state.settings.knowledgeBridgesV1 = { links: [], disabled: [bridgeId(legacy)] }
  const before = structuredClone(w.state)
  expect(old.study.key).toBe('d669StudyV1')
  expect(old.study.studyFrom(w.state.progress).attempts).toHaveLength(1)
  expect(current.study.key).toBe('imported:d669:studyV1')
  expect(current.study.studyFrom(w.state.progress).attempts).toHaveLength(0)
  expect(current.content.questions).toEqual([])
  expect(readCourseLifecycle(w.state).entries.map(x => [x.id, x.status])).toContainEqual(['D668', 'passed'])
  expect(readCourseLifecycle(w.state).entries.map(x => [x.id, x.status])).toContainEqual(['D669', 'active'])
  expect(readKnowledgeBridges(w.state).links[0]).toMatchObject({ a: { course: 'D668' }, enabled: false })
  expect(w.state).toEqual(before)
  expect(setCourseStatus(w.state, 'D669', 'active', 'paused', true).applied).toBe(true)
  expect(w.state.settings.courseLifecycleV1).toEqual(before.settings.courseLifecycleV1)
  expect(w.state.settings[lifecycleKey]).toMatchObject({ D669: 'paused', D670: 'paused' })
  expect(parseBackup(exportBackup(w), 'scholar').state.progress).toEqual(before.progress)
})
it('read-only historical term and quest aliases do not turn old records into D669 credit', () => {
  const { state } = newWorkspace('scholar', at)
  state.settings.academicTermsV1 = {
    terms: [
      {
        id: 'term-2026-12-01',
        title: 'Old term',
        start: '2026-12-01',
        end: '2027-01-31',
        target: 18,
        courses: [
          {
            code: 'D669',
            title: 'Early Literacy Methods',
            cus: 3,
            assessment: 'OA',
            start: '2026-12-01',
            end: '2026-12-31',
            status: 'passed',
            startedOn: '2026-12-01',
            passedOn: '2026-12-30',
          },
        ],
      },
    ],
  }
  state.settings.dailyScholarJourneyV1 = {
    plans: {
      '2026-12-30:D669': {
        day: '2026-12-30',
        scope: 'D669',
        budget: 20,
        quests: [
          {
            id: 'D669:fresh:q',
            course: 'D669',
            kind: 'fresh',
            title: 'Legacy practice',
            reason: 'Previous study',
            minutes: 15,
            targets: ['q'],
          },
        ],
      },
    },
    restDays: {},
  }
  const before = structuredClone(state)
  expect(readAcademicTerms(state).terms[0].courses[0]).toMatchObject({
    code: 'D668',
    title: 'Elementary Literacy Curriculum',
    cus: 3,
  })
  expect(readJourneys(state).plans['2026-12-30:D668'].quests[0]).toMatchObject({ course: 'D668', id: 'D668:fresh:q' })
  expect(state).toEqual(before)
})
it('allows a reviewed D669 private pack to fill the empty course without replacing D668', () => {
  const { state } = newWorkspace('scholar', at)
  const pack = { ...rehearsalFixture('D669'), id: 'D669', title: 'Early Literacy Methods' }
  const preview = stagePackImport(state, pack)
  expect(preview.issues).toEqual([])
  expect(confirmPackImport(state, preview.staged!, true).applied).toBe(true)
  const available = journeyCourses(state).available
  expect(available.filter(c => c.id === 'D669')).toHaveLength(1)
  expect(available.find(c => c.id === 'D669')?.content.questions.length).toBe(pack.questions.length)
  expect(available.find(c => c.id === 'D668')?.study.key).toBe('d669StudyV1')
  expect(
    stagePackImport(state, { ...pack, id: 'D668', title: 'Elementary Literacy Curriculum' }).issues.length,
  ).toBeGreaterThan(0)
})

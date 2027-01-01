import { expect, it } from 'vitest'
import {
  academicTermsKey,
  addPlannedCourses,
  editPlannedCourse,
  parseCourseSchedule,
  readAcademicTerms,
  recordAssessmentMilestone,
  recordEnrollmentStatus,
  saveTerm,
  summarizeTerm,
  validDate,
  type PlannedCourse,
} from '../src/core/course/academic-terms'
import { lifecycleKey, readCourseLifecycle } from '../src/core/course/lifecycle'
import { newWorkspace } from '../src/core/workspace'
import { exportBackup, parseBackup } from '../src/core/workspace-backup'

const dates = { title: 'Spring term', start: '2030-01-01', end: '2030-06-30', target: 18 }
const id = 'term-' + dates.start
const course: PlannedCourse = {
  code: 'ABC123',
  title: 'Course Alpha',
  cus: 3,
  assessment: 'PA + OA',
  start: '2030-01-01',
  end: '2030-02-01',
}
const second: PlannedCourse = {
  ...course,
  code: 'DEF234',
  title: 'Course Beta',
  assessment: 'OA',
  start: '2030-02-01',
  end: '2030-03-01',
}
const now = '2030-01-20'
function setup() {
  const w = newWorkspace('learner', '2030-01-20T10:00:00Z')
  w.state.progress.legacyRecord = { correct: 9, attempted: 12 }
  w.state.rewards.xp = 200
  w.state.rewards.receipts.original = true
  w.state.eggs = { kept: true }
  w.state.guardians = { kept: true }
  w.state.inventory = { kept: true }
  expect(saveTerm(w.state, dates).applied).toBe(true)
  return w
}
const getTerm = (w: ReturnType<typeof setup>) => readAcademicTerms(w.state).terms[0]

it('previews and stores schedules for courses without materials, with planned credits separate from earned and archive progress', () => {
  const w = setup()
  const before = structuredClone(w.state)
  const parsed = parseCourseSchedule(
    'abc123 | Course Alpha | 3 | PA+OA | 2030-01-01 | 2030-02-01\nDEF234 | Course Beta | 3 | OA | 2030-02-01 | 2030-03-01',
    dates,
  )
  expect(parsed.errors).toEqual([])
  expect(parsed.courses).toEqual([course, second])
  expect(w.state).toEqual(before)
  expect(addPlannedCourses(w.state, id, parsed.courses).applied).toBe(true)
  const term = getTerm(w)
  expect(summarizeTerm(term, now)).toMatchObject({ planned: 6, earned: 0, remainingToGoal: 18, gapInPlan: 12 })
  expect(readCourseLifecycle(w.state).entries.some(c => c.id === course.code)).toBe(false)
  expect(w.state).toEqual({
    ...before,
    settings: { ...before.settings, [academicTermsKey]: w.state.settings[academicTermsKey] },
  })
  expect(readAcademicTerms(parseBackup(exportBackup(w), 'learner').state).terms).toEqual([term])
})

it('requires valid explicit institutional reports, and assesses early completion, pause, deferral and rescheduling without inventing evidence', () => {
  const w = setup()
  expect(addPlannedCourses(w.state, id, [course, second]).applied).toBe(true)
  const before = structuredClone(w.state)
  expect(recordEnrollmentStatus(w.state, id, course.code, 'scheduled', 'passed', now, now, false).applied).toBe(false)
  expect(recordEnrollmentStatus(w.state, id, course.code, 'scheduled', 'passed', '2030-01-21', now, true).applied).toBe(
    false,
  )
  expect(w.state).toEqual(before)
  expect(
    recordEnrollmentStatus(w.state, id, course.code, 'scheduled', 'studying', '2030-01-04', now, true).applied,
  ).toBe(true)
  expect(summarizeTerm(getTerm(w), now).canConsiderEarlyStart).toBe(false)
  expect(recordEnrollmentStatus(w.state, id, course.code, 'studying', 'passed', '2030-01-03', now, true).applied).toBe(
    false,
  )
  expect(recordEnrollmentStatus(w.state, id, course.code, 'studying', 'passed', now, now, true).applied).toBe(true)
  expect(summarizeTerm(getTerm(w), now)).toMatchObject({
    earned: 3,
    canConsiderEarlyStart: true,
    early: [{ code: course.code, days: 12 }],
  })
  expect(recordEnrollmentStatus(w.state, id, second.code, 'scheduled', 'paused', '', now, true).applied).toBe(true)
  expect(summarizeTerm(getTerm(w), now).canConsiderExtraCourse).toBe(false)
  expect(recordEnrollmentStatus(w.state, id, second.code, 'paused', 'deferred', '', now, true).applied).toBe(true)
  expect(summarizeTerm(getTerm(w), now)).toMatchObject({ earned: 3, planned: 3, canConsiderExtraCourse: true })
  expect(editPlannedCourse(w.state, id, { ...second, start: '2030-02-10' }).applied).toBe(true)
  expect(getTerm(w).courses).toHaveLength(2)
  expect(w.state).toEqual({
    ...before,
    settings: { ...before.settings, [academicTermsKey]: w.state.settings[academicTermsKey] },
  })
})

it('does not inherit prior D669 pass as earned credit and archives an installed course only after an explicitly authorized report', () => {
  const w = setup()
  expect(readCourseLifecycle(w.state).entries.find(c => c.id === 'D668')?.status).toBe('passed')
  expect(
    addPlannedCourses(w.state, id, [
      { ...course, code: 'D668' },
      { ...second, code: 'D670' },
    ]).applied,
  ).toBe(true)
  expect(summarizeTerm(getTerm(w), now).earned).toBe(0)
  expect(recordEnrollmentStatus(w.state, id, 'D668', 'scheduled', 'passed', now, now, true).applied).toBe(true)
  expect(w.state.settings[lifecycleKey]).toBeUndefined()
  expect(recordEnrollmentStatus(w.state, id, 'D670', 'scheduled', 'passed', now, now, true, true).applied).toBe(true)
  expect(w.state.settings[lifecycleKey]).toEqual({ D670: 'passed' })
  expect(summarizeTerm(getTerm(w), now).earned).toBe(6)
  // Correction remains separate from archived course materials.
  expect(recordEnrollmentStatus(w.state, id, 'D670', 'passed', 'paused', '', now, true).applied).toBe(true)
  expect(summarizeTerm(getTerm(w), now).earned).toBe(3)
  expect(w.state.settings[lifecycleKey]).toEqual({ D670: 'passed' })
  expect(w.state.progress.legacyRecord).toEqual({ correct: 9, attempted: 12 })
  expect(w.state.rewards.xp).toBe(200)
})

it('keeps PA and OA milestones independent; assessment passes never mark the whole course or grant CUs', () => {
  const w = setup()
  expect(addPlannedCourses(w.state, id, [course]).applied).toBe(true)
  expect(
    recordAssessmentMilestone(w.state, id, course.code, 'PA', { status: 'passed', date: now }, now, true).applied,
  ).toBe(true)
  expect(
    recordAssessmentMilestone(w.state, id, course.code, 'OA', { status: 'scheduled', date: '2030-01-25' }, now, true)
      .applied,
  ).toBe(true)
  const before = structuredClone(w.state)
  expect(
    recordAssessmentMilestone(w.state, id, course.code, 'OA', { status: 'passed', date: '2030-01-25' }, now, true)
      .applied,
  ).toBe(false)
  expect(editPlannedCourse(w.state, id, { ...course, assessment: 'OA' }).applied).toBe(false)
  expect(w.state).toEqual(before)
  expect(getTerm(w).courses[0]).toMatchObject({
    status: 'scheduled',
    assessments: { PA: { status: 'passed', date: now }, OA: { status: 'scheduled', date: '2030-01-25' } },
  })
  expect(summarizeTerm(getTerm(w), now).earned).toBe(0)
  expect(readAcademicTerms(parseBackup(exportBackup(w), 'learner').state).terms).toEqual([getTerm(w)])
})

it('rejects invalid dates, duplicate schedules, term overlaps, and repeated credits across terms, preserving malformed records', () => {
  const w = setup()
  expect(validDate('2030-02-30')).toBe(false)
  expect(validDate('2032-02-29')).toBe(true)
  expect(parseCourseSchedule('ABC123 | Example | 3 | OA | 2030-02-30 | 2030-03-01', dates).errors).not.toHaveLength(0)
  expect(addPlannedCourses(w.state, id, [course, course]).applied).toBe(false)
  expect(getTerm(w).courses).toHaveLength(0)
  expect(addPlannedCourses(w.state, id, [course]).applied).toBe(true)
  expect(saveTerm(w.state, { ...dates, start: '2030-05-01' }).applied).toBe(false)
  expect(saveTerm(w.state, { ...dates, end: '2030-01-15' }, id).applied).toBe(false)
  expect(recordEnrollmentStatus(w.state, id, course.code, 'scheduled', 'passed', now, now, true).applied).toBe(true)
  const later = { ...dates, start: '2030-07-01', end: '2030-12-31' }
  const laterId = 'term-' + later.start
  expect(saveTerm(w.state, later).applied).toBe(true)
  expect(addPlannedCourses(w.state, laterId, [{ ...course, start: later.start, end: later.end }]).applied).toBe(true)
  expect(
    recordEnrollmentStatus(w.state, laterId, course.code, 'scheduled', 'passed', later.start, later.start, true)
      .applied,
  ).toBe(false)
  w.state.settings[academicTermsKey] = { terms: ['damaged'] }
  const before = structuredClone(w.state)
  expect(readAcademicTerms(w.state).issue).toBeTruthy()
  expect(saveTerm(w.state, dates).applied).toBe(false)
  expect(w.state).toEqual(before)
})

it('stores optional assessment appointment time and zone without changing grades, credits or legacy milestones', () => {
  const w = setup()
  expect(addPlannedCourses(w.state, id, [course]).applied).toBe(true)
  const before = structuredClone(w.state)
  const appointment = { status: 'scheduled' as const, date: '2030-01-25', time: '21:00', timeZone: 'America/New_York' }
  for (const invalid of [
    { ...appointment, time: '25:00' },
    { ...appointment, timeZone: 'Not/AZone' },
    { ...appointment, timeZone: undefined },
    { ...appointment, time: undefined },
    { ...appointment, date: now, status: 'passed' as const },
  ]) {
    expect(recordAssessmentMilestone(w.state, id, course.code, 'PA', invalid, now, true).applied).toBe(false)
    expect(w.state).toEqual(before)
  }
  expect(recordAssessmentMilestone(w.state, id, course.code, 'PA', appointment, now, true).applied).toBe(true)
  expect(
    recordAssessmentMilestone(w.state, id, course.code, 'OA', { status: 'preparing', date: '' }, now, true).applied,
  ).toBe(true)
  expect(getTerm(w).courses[0].assessments).toEqual({ PA: appointment, OA: { status: 'preparing', date: '' } })
  expect(getTerm(parseBackup(exportBackup(w), 'learner')).courses[0].assessments?.PA).toEqual(appointment)
  expect({ ...w.state, settings: before.settings }).toEqual(before)
  expect(
    recordAssessmentMilestone(w.state, id, course.code, 'PA', { status: 'awaiting result', date: now }, now, true)
      .applied,
  ).toBe(true)
  expect(getTerm(w).courses[0].assessments?.PA).toEqual({ status: 'awaiting result', date: now })
  expect(summarizeTerm(getTerm(w), now).earned).toBe(0)
})

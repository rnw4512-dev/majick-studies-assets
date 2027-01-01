// Learner-owned academic planning. A term record is NOT app mastery evidence.
// Never infer an institutional pass from practice, attendance, or a planned date.
import type { JsonObject, WorkspaceState } from '../workspace'
import { readCourseLifecycle, setCourseStatus } from './lifecycle'

export const academicTermsKey = 'academicTermsV2'
const legacyTermsKey = 'academicTermsV1'
export const termAssessments = ['PA', 'OA', 'PA + OA', 'Not specified'] as const
export const enrollmentStatuses = ['scheduled', 'studying', 'paused', 'passed', 'deferred'] as const
export type TermAssessment = (typeof termAssessments)[number]
export type EnrollmentStatus = (typeof enrollmentStatuses)[number]
export const milestoneStatuses = ['preparing', 'scheduled', 'awaiting result', 'passed', 'retry needed'] as const
export type AssessmentKind = 'PA' | 'OA'
export type MilestoneStatus = (typeof milestoneStatuses)[number]
export type AssessmentMilestone = { status: MilestoneStatus; date: string; time?: string; timeZone?: string }
export function assessmentKinds(type: TermAssessment): AssessmentKind[] {
  return type === 'PA + OA' ? ['PA', 'OA'] : type === 'PA' || type === 'OA' ? [type] : []
}
export type TermDetails = { title: string; start: string; end: string; target: number }
export type PlannedCourse = {
  code: string
  title: string
  cus: number
  assessment: TermAssessment
  start: string
  end: string
}
export type Enrollment = PlannedCourse & {
  status: EnrollmentStatus
  startedOn: string
  passedOn: string
  assessments?: Partial<Record<AssessmentKind, AssessmentMilestone>>
}
export type AcademicTerm = TermDetails & { id: string; courses: Enrollment[] }
type TermsShelf = { terms: AcademicTerm[] }
type Outcome = { applied: boolean; reason: string }
const fail = (reason: string): Outcome => ({ applied: false, reason })
const success: Outcome = { applied: true, reason: '' }
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const label = (v: unknown): v is string => typeof v === 'string' && v.trim() === v && v.length >= 1 && v.length <= 160
const code = (v: unknown): v is string => typeof v === 'string' && /^[A-Z][A-Z0-9]{2,15}$/.test(v)
const units = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v <= 120
const assessment = (v: unknown): v is TermAssessment => termAssessments.some(x => x === v)
const status = (v: unknown): v is EnrollmentStatus => enrollmentStatuses.some(x => x === v)
export function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const d = new Date(value + 'T00:00:00Z')
  return Number.isFinite(d.valueOf()) && d.toISOString().slice(0, 10) === value && value >= '1900-01-01'
}
const inTerm = (date: string, term: TermDetails) => date >= term.start && date <= term.end
function termError(v: unknown): string {
  if (!object(v) || !label(v.title)) return 'Enter a term name (up to 160 characters).'
  if (!validDate(v.start) || !validDate(v.end) || v.start > v.end) return 'Enter a valid term date range.'
  if (!units(v.target) || v.target === 0) return 'Enter a target of 1–120 CUs.'
  return ''
}
function courseError(v: unknown, term: TermDetails): string {
  if (!object(v) || !code(v.code)) return 'Enter a valid course code, such as ABC123.'
  if (!label(v.title)) return 'Enter a course title (up to 160 characters).'
  if (!units(v.cus)) return 'Enter the course CU value (0–120).'
  if (!assessment(v.assessment)) return 'Select an assessment type.'
  if (!validDate(v.start) || !validDate(v.end) || v.start > v.end) return 'Enter a valid course date range.'
  if (!inTerm(v.start, term) || !inTerm(v.end, term)) return 'Scheduled course dates must be inside the term.'
  return ''
}
function milestoneError(v: unknown, term: TermDetails): string {
  if (!object(v) || !milestoneStatuses.some(s => s === v.status)) return 'Invalid assessment milestone.'
  if (v.time !== undefined || v.timeZone !== undefined) {
    if (v.status !== 'scheduled') return 'An appointment time is only for a scheduled assessment.'
    if (typeof v.time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v.time))
      return 'Use a valid appointment time.'
    if (typeof v.timeZone !== 'string' || v.timeZone.length > 100 || !/^[A-Za-z0-9_+/-]+$/.test(v.timeZone))
      return 'Enter a valid appointment time zone, such as America/New_York.'
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: v.timeZone })
    } catch {
      return 'Enter a valid appointment time zone, such as America/New_York.'
    }
  }
  if (v.status === 'preparing') return v.date === '' ? '' : 'Preparing does not require a date.'
  return validDate(v.date) && inTerm(v.date, term) ? '' : 'Use an assessment date inside the term.'
}
function enrollmentError(v: unknown, term: TermDetails): string {
  const problem = courseError(v, term)
  if (problem) return problem
  if (!object(v) || !status(v.status)) return 'Invalid course status.'
  if (v.startedOn !== '' && (!validDate(v.startedOn) || !inTerm(v.startedOn, term))) return 'Invalid actual start date.'
  if (v.passedOn !== '' && (!validDate(v.passedOn) || !inTerm(v.passedOn, term))) return 'Invalid pass date.'
  if ((v.status === 'passed') !== (v.passedOn !== '')) return 'Missing or unexpected pass date.'
  if (v.startedOn && v.passedOn && String(v.startedOn) > String(v.passedOn)) return 'Pass cannot precede actual start.'
  if (v.status === 'studying' && !v.startedOn) return 'Missing actual start date.'
  if (v.assessments !== undefined) {
    if (!object(v.assessments)) return 'Invalid assessment milestones.'
    for (const [kind, milestone] of Object.entries(v.assessments)) {
      if (!assessmentKinds(v.assessment as TermAssessment).some(k => k === kind))
        return 'Keep the assessment type for recorded milestones.'
      const error = milestoneError(milestone, term)
      if (error) return error
    }
  }
  return ''
}
function parseShelf(raw: unknown): TermsShelf {
  if (raw === undefined) return { terms: [] }
  if (!object(raw) || !Array.isArray(raw.terms) || raw.terms.length > 80) throw Error('Invalid saved terms.')
  const ids = new Set<string>()
  const seenTerms: TermDetails[] = []
  const passed = new Set<string>()
  for (const t of raw.terms) {
    if (
      !object(t) ||
      termError(t) ||
      typeof t.id !== 'string' ||
      !/^term-\d{4}-\d{2}-\d{2}$/.test(t.id) ||
      ids.has(t.id) ||
      !Array.isArray(t.courses) ||
      t.courses.length > 100
    )
      throw Error('Invalid saved term.')
    if (seenTerms.some(previous => String(t.start) <= previous.end && String(t.end) >= previous.start))
      throw Error('Overlapping saved terms.')
    seenTerms.push(t as TermDetails)
    ids.add(t.id)
    const codes = new Set<string>()
    for (const c of t.courses) {
      if (!object(c) || enrollmentError(c, t as TermDetails) || codes.has(String(c.code)))
        throw Error('Invalid saved enrollment.')
      codes.add(String(c.code))
      if (c.status === 'passed') {
        if (passed.has(String(c.code))) throw Error('Duplicate reported course pass.')
        passed.add(String(c.code))
      }
    }
  }
  return structuredClone(raw) as unknown as TermsShelf
}
export function readAcademicTerms(state: WorkspaceState): { terms: AcademicTerm[]; issue: string } {
  try {
    const legacy = state.settings[academicTermsKey] === undefined
    const shelf = parseShelf(legacy ? state.settings[legacyTermsKey] : state.settings[academicTermsKey])
    if (legacy) {
      const corrected = shelf.terms.some(term => term.courses.some(c => c.code === 'D668'))
      if (!corrected)
        for (const term of shelf.terms)
          for (const c of term.courses) {
            if (c.code === 'D669' && c.status === 'passed') {
              c.code = 'D668'
              c.title = 'Elementary Literacy Curriculum'
              c.cus = 3
            }
          }
      parseShelf(shelf)
    }
    return { ...shelf, issue: '' }
  } catch {
    return {
      terms: [],
      issue: 'Saved academic terms could not be verified. Keep your Scholar’s Archive; no records have been changed.',
    }
  }
}
function change(state: WorkspaceState, edit: (shelf: TermsShelf, draft: WorkspaceState) => string): Outcome {
  // Draft all changes first, including optional lifecycle update. A failure must
  // leave settings, study history, rewards and enrollment records untouched.
  const { terms, issue } = readAcademicTerms(state)
  if (issue) return fail(issue)
  const shelf = { terms }
  const draft = { ...state, settings: structuredClone(state.settings) }
  const error = edit(shelf, draft)
  if (error) return fail(error)
  try {
    parseShelf(shelf)
  } catch {
    return fail('These changes would make the term records invalid.')
  }
  draft.settings[academicTermsKey] = shelf as unknown as JsonObject
  state.settings = draft.settings
  return success
}
export function saveTerm(state: WorkspaceState, details: TermDetails, existingId?: string): Outcome {
  const error = termError(details)
  if (error) return fail(error)
  const fields: TermDetails = { title: details.title, start: details.start, end: details.end, target: details.target }
  return change(state, shelf => {
    const id = existingId || 'term-' + details.start
    const current = shelf.terms.find(t => t.id === id)
    if (existingId && !current) return 'That term is no longer available.'
    if (!existingId && current) return 'A term with this start identifier already exists. Edit it instead.'
    if (shelf.terms.some(t => t.id !== id && details.start <= t.end && details.end >= t.start))
      return 'Term date ranges must not overlap.'
    if (current) {
      if (current.courses.some(c => enrollmentError(c, details)))
        return 'Keep existing planned and actual course dates within the term.'
      Object.assign(current, fields)
    } else {
      if (shelf.terms.length >= 80) return 'Term limit reached. Existing records remain safe.'
      shelf.terms.push({ ...fields, id, courses: [] })
    }
    return ''
  })
}
const plannedFields = (c: PlannedCourse): PlannedCourse => ({
  code: c.code,
  title: c.title,
  cus: c.cus,
  assessment: c.assessment,
  start: c.start,
  end: c.end,
})
export function addPlannedCourses(state: WorkspaceState, termId: string, courses: PlannedCourse[]): Outcome {
  if (!Array.isArray(courses) || !courses.length || courses.length > 100) return fail('Enter 1–100 courses.')
  return change(state, shelf => {
    const term = shelf.terms.find(t => t.id === termId)
    if (!term) return 'Create or select a term first.'
    const codes = new Set(term.courses.map(c => c.code))
    for (const c of courses) {
      const error = courseError(c, term)
      if (error) return (c?.code || 'Course') + ': ' + error
      if (codes.has(c.code)) return c.code + ' already exists in this term. Edit the existing record.'
      codes.add(c.code)
    }
    if (term.courses.length + courses.length > 100) return 'Term course limit reached.'
    term.courses.push(
      ...courses.map(c => ({ ...plannedFields(c), status: 'scheduled' as const, startedOn: '', passedOn: '' })),
    )
    return ''
  })
}
export function editPlannedCourse(state: WorkspaceState, termId: string, fields: PlannedCourse): Outcome {
  return change(state, shelf => {
    const term = shelf.terms.find(t => t.id === termId)
    const row = term?.courses.find(c => c.code === fields.code)
    if (!term || !row) return 'That course is no longer available.'
    const error = courseError(fields, term)
    if (error) return error
    if (Object.keys(row.assessments ?? {}).some(k => !assessmentKinds(fields.assessment).some(a => a === k)))
      return 'This assessment type has a recorded milestone; retain its type.'
    Object.assign(row, plannedFields(fields))
    return ''
  })
}
/** Status is a report about this enrollment only. Known course archiving is an
 * independent, explicitly authorized choice, never inferred from a term row. */
export function recordEnrollmentStatus(
  state: WorkspaceState,
  termId: string,
  courseCode: string,
  expected: EnrollmentStatus,
  next: EnrollmentStatus,
  date: string,
  today: string,
  confirmed: boolean,
  archiveKnown = false,
): Outcome {
  if (!confirmed || !status(next) || !validDate(today)) return fail('Confirm a valid course status.')
  return change(state, (shelf, draft) => {
    const term = shelf.terms.find(t => t.id === termId)
    const row = term?.courses.find(c => c.code === courseCode)
    if (!term || !row || row.status !== expected) return 'The course status changed. Review it again.'
    if (next === 'studying' || next === 'passed') {
      if (!validDate(date) || date > today || !inTerm(date, term))
        return 'Use a real date within this term, no later than today.'
    }
    if (next === 'passed') {
      if (row.startedOn && date < row.startedOn) return 'The pass date cannot precede the recorded start.'
      if (shelf.terms.some(t => t.id !== termId && t.courses.some(c => c.code === courseCode && c.status === 'passed')))
        return 'This course already has a reported pass in another term. Correct that record before counting it here.'
      if (archiveKnown) {
        if (
          shelf.terms.some(
            t => t.id !== termId && t.courses.some(c => c.code === courseCode && c.status === 'studying'),
          )
        )
          return 'Another enrollment is being studied. Record the pass without archiving its study materials.'
        const life = readCourseLifecycle(draft)
        if (life.issue) return life.issue
        const entry = life.entries.find(c => c.id === courseCode)
        if (!entry) return 'This course is not installed. Report the pass without archiving materials.'
        if (entry.status !== 'passed') {
          const archived = setCourseStatus(draft, courseCode, entry.status, 'passed', true)
          if (!archived.applied) return archived.reason
        }
      }
      row.passedOn = date
    } else {
      if (archiveKnown) return 'Only a confirmed pass can archive a known course.'
      row.passedOn = ''
    }
    if (next === 'studying') row.startedOn = date
    row.status = next
    return enrollmentError(row, term)
  })
}
// Individual assessment milestones never award course credits or write study evidence.
export function recordAssessmentMilestone(
  state: WorkspaceState,
  termId: string,
  courseCode: string,
  kind: AssessmentKind,
  milestone: AssessmentMilestone,
  today: string,
  confirmed: boolean,
): Outcome {
  if (!confirmed || !validDate(today)) return fail('Confirm the assessment milestone.')
  return change(state, shelf => {
    const term = shelf.terms.find(t => t.id === termId)
    const row = term?.courses.find(c => c.code === courseCode)
    if (!term || !row || !assessmentKinds(row.assessment).includes(kind)) return 'This assessment is unavailable.'
    const error = milestoneError(milestone, term)
    if (error) return error
    if (milestone.status !== 'scheduled' && milestone.date > today)
      return 'Actual assessment results cannot be in the future.'
    row.assessments = {
      ...row.assessments,
      [kind]: {
        status: milestone.status,
        date: milestone.date,
        ...(milestone.time !== undefined ? { time: milestone.time, timeZone: milestone.timeZone } : {}),
      },
    }
    return ''
  })
}
export function parseCourseSchedule(source: string, term: TermDetails): { courses: PlannedCourse[]; errors: string[] } {
  const courses: PlannedCourse[] = [],
    errors: string[] = []
  if (source.length > 50000) return { courses, errors: ['Paste fewer than 100 rows at a time.'] }
  const seen = new Set<string>()
  for (const [i, line] of source.split(/\r?\n/).entries()) {
    if (!line.trim()) continue
    const parts = line.split('|').map(x => x.trim())
    if (parts.length !== 6 || !/^\d+$/.test(parts[2] || '')) {
      errors.push('Line ' + (i + 1) + ': use code | title | CUs | assessment | start | end.')
      continue
    }
    const row: PlannedCourse = {
      code: parts[0].toUpperCase(),
      title: parts[1],
      cus: Number(parts[2]),
      assessment: ['PA+OA', 'PA + OA'].includes(parts[3].toUpperCase())
        ? 'PA + OA'
        : parts[3].toLowerCase() === 'not specified'
          ? 'Not specified'
          : (parts[3].toUpperCase() as TermAssessment),
      start: parts[4],
      end: parts[5],
    }
    const error = courseError(row, term)
    if (error || seen.has(row.code)) errors.push('Line ' + (i + 1) + ': ' + (error || 'Duplicate course code.'))
    else {
      seen.add(row.code)
      courses.push(row)
    }
  }
  if (!courses.length && !errors.length) errors.push('Paste at least one course.')
  if (courses.length > 100) errors.push('Paste fewer than 100 rows at a time.')
  return { courses, errors }
}
const days = (a: string, b: string) =>
  Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 86400000)
export function summarizeTerm(term: AcademicTerm, today: string) {
  const rows = term.courses
  const planned = rows.filter(c => c.status !== 'deferred').reduce((n, c) => n + c.cus, 0)
  const earned = rows.filter(c => c.status === 'passed' && c.passedOn <= today).reduce((n, c) => n + c.cus, 0)
  const studying = rows.filter(c => c.status === 'studying')
  const paused = rows.filter(c => c.status === 'paused')
  const next = rows
    .filter(c => c.status === 'scheduled')
    .sort((a, b) => a.start.localeCompare(b.start) || a.code.localeCompare(b.code))[0]
  const remainingDays = Math.max(0, days(term.end, today))
  const early = rows
    .filter(c => c.status === 'passed' && c.passedOn <= today)
    .map(c => ({ code: c.code, days: Math.max(0, days(c.end, c.passedOn)) }))
    .filter(c => c.days > 0)
  const inWindow = validDate(today) && inTerm(today, term)
  return {
    planned,
    earned,
    remainingToGoal: Math.max(0, term.target - earned),
    gapInPlan: Math.max(0, term.target - planned),
    studying,
    paused,
    next,
    remainingDays,
    early,
    inWindow,
    canConsiderEarlyStart: Boolean(inWindow && !studying.length && !paused.length && next && next.start > today),
    canConsiderExtraCourse: inWindow && !studying.length && !paused.length && !next && remainingDays > 0,
  }
}

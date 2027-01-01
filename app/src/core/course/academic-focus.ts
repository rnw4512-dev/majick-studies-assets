// The existing journey consumes this read-only academic context. A calendar
// is a planning signal, not a grade, a reason to reset progress, or a penalty.
import { rewardDay } from '../egg-fragments'
import type { WorkspaceState } from '../workspace'
import type { Course } from '../courses'
import {
  assessmentKinds,
  readAcademicTerms,
  type AssessmentKind,
  type Enrollment,
  type MilestoneStatus,
} from './academic-terms'
import { readCourseLifecycle } from './lifecycle'
import { planningFormative, rehearsalFormative } from './applied-formative'

const daysBetween = (a: string, b: string) =>
  Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 86400000)

export type AssessmentFocus = {
  kind: AssessmentKind
  status: MilestoneStatus
  date: string
  dateType: 'scheduled assessment' | 'planned course end' | 'not scheduled'
  days: number | null
}
const pending = (status: MilestoneStatus) => status !== 'passed' && status !== 'awaiting result'

export function assessmentFocus(row: Enrollment | undefined, course: Course<string> | undefined, today: string) {
  const kinds = row ? assessmentKinds(row.assessment) : course ? [...(course.assessments ?? [course.assessment])] : []
  return kinds
    .map(kind => {
      const milestone = row?.assessments?.[kind]
      const status = milestone?.status ?? 'preparing'
      // An earlier failed assessment date is not the next deadline.
      const official = milestone?.status === 'scheduled'
      const date = official ? milestone.date : pending(status) ? (row?.end ?? '') : ''
      return {
        kind,
        status,
        date,
        dateType: official ? 'scheduled assessment' : date ? 'planned course end' : 'not scheduled',
        days: date ? daysBetween(date, today) : null,
      } satisfies AssessmentFocus
    })
    .sort(
      (a, b) =>
        Number(pending(b.status)) - Number(pending(a.status)) ||
        Number(b.status === 'retry needed') - Number(a.status === 'retry needed') ||
        (a.days ?? Infinity) - (b.days ?? Infinity) ||
        a.kind.localeCompare(b.kind),
    )
}
export const isPendingAssessment = (a: AssessmentFocus) => pending(a.status)
export const urgentAssessment = (a: AssessmentFocus) =>
  pending(a.status) && (a.status === 'retry needed' || (a.days !== null && a.days <= 7))
export function assessmentReason(a: AssessmentFocus) {
  if (a.status === 'retry needed') return a.kind + ' retry preparation'
  if (!a.date) return a.kind + ' preparation (no assessment date recorded)'
  return (
    a.kind +
    ' preparation · ' +
    a.dateType +
    ' ' +
    a.date +
    (a.days === null
      ? ''
      : a.days < 0
        ? ' (review the schedule)'
        : a.days === 0
          ? ' (today)'
          : ' (' + a.days + ' days)')
  )
}

export function academicRotation(state: WorkspaceState, now = Date.now()) {
  const today = rewardDay(now)
  const lifecycle = readCourseLifecycle(state)
  const shelf = readAcademicTerms(state)
  const current = shelf.terms.find(t => t.start <= today && today <= t.end)
  const next = shelf.terms.filter(t => t.start > today).sort((a, b) => a.start.localeCompare(b.start))[0]
  const issue = shelf.issue || lifecycle.issue
  const mode = issue ? 'unavailable' : current ? 'term' : shelf.terms.length ? 'between' : 'unscheduled'
  const installed = new Map(lifecycle.entries.map(c => [c.id, c]))
  const rows = (current?.courses ?? []).map(row => {
    const entry = installed.get(row.code)
    const assessments = assessmentFocus(row, undefined, today)
    const waiting = assessments.length > 0 && assessments.every(a => !pending(a.status))
    const reason =
      row.status === 'passed'
        ? 'Passed — no assigned study'
        : row.status === 'paused'
          ? 'Paused — no assigned study'
          : row.status === 'deferred'
            ? 'Deferred — no assigned study'
            : row.status === 'scheduled' && row.start > today
              ? 'Scheduled to begin ' + row.start
              : waiting
                ? 'Assessment results pending or passed — no assigned preparation'
                : !entry
                  ? 'Materials not installed — import when available'
                  : entry.status !== 'active'
                    ? 'Study materials are ' + entry.status + ' — reactivate explicitly if needed'
                    : ''
    return { row, assessments, reason, active: !issue && !reason }
  })
  const active = new Set(
    mode === 'term'
      ? rows.filter(r => r.active).map(r => r.row.code)
      : mode === 'unscheduled'
        ? lifecycle.entries.filter(c => c.status === 'active').map(c => c.id)
        : [],
  )
  return { today, current, next, mode, rows, active, issue, lifecycle }
}

export function courseFocusEvidence(course: Course<string>, state: WorkspaceState, now: number) {
  const study = course.study.studyFrom(state.progress)
  const game = course.gameLearning?.plan(state, now)
  const history = course.tools.adaptive.adaptiveEvidence(study, now)
  const concepts = course.content.conceptLearningProfile(study.attempts, now, course.gameLearning?.gameExposure(state))
  const vault = course.tools.memoryVault.memoryVault(state, now)
  const exam = course.features.examDay ? course.tools.readiness.examAnalysis(study, now).latest : undefined
  const privatePA = course.privateRehearsal?.report(state)
  const rehearsals = course.rehearsal ? rehearsalFormative(course.rehearsal, state.progress) : []
  const architecture = course.architect ? planningFormative(course.architect, state.progress) : undefined
  // These are different kinds of evidence. Keep them separate rather than
  // counting a game mirror, rehearsal decision or draft as another OA answer.
  return {
    study: {
      checked: history.size,
      correct: [...history.values()].filter(h => h.correct).length,
      missed: [...history.values()].filter(h => !h.correct).length,
      bank: course.tools.adaptive.adaptivePool.length,
    },
    gameGaps: game?.formative.items.filter(i => i.result === 'miss' || i.result === 'repair').length ?? 0,
    retention: {
      due: [...history.values()].filter(h => h.correct && h.due !== null && h.due <= now).length,
      vault: vault.due.length,
      retained: concepts.retained,
      concepts: concepts.rows.length,
      transferDue: concepts.due,
    },
    mock: exam ? { correct: exam.score, total: exam.items.length } : undefined,
    rehearsal:
      privatePA && !privatePA.unreadable
        ? {
            correct: privatePA.items.filter(i => i.result === 'correct').length,
            gaps: privatePA.items.filter(i => i.result === 'miss' || i.result === 'repair').length,
            guided: privatePA.items.filter(i => i.result === 'guided').length,
            unseen: privatePA.items.filter(i => i.result === 'unseen').length,
          }
        : undefined,
    rehearsalUnreadable: privatePA?.unreadable ?? false,
    rehearsals,
    architecture,
    unfinished: !!study.session && study.session.index < study.session.ids.length,
  }
}

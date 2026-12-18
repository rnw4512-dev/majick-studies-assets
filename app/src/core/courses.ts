// The courses a scholar can study. Screens take a Course and read everything from it, so a new
// course is added here (content + study engine + what it offers), not by copying screens.
import { d669Content } from './d669-content'
import { d669Study } from './d669-study'
import { d670Content, d670Study } from './d670-course'
import { d670Rehearsal } from './d670-pa'
import type { CourseContent } from './course/content'
import type { StudyEngine } from './course/study'
import type { Rehearsal } from './pa-rehearsal'
import type { CourseId } from './course-ids'

export type Course = {
  id: CourseId
  title: string
  /** "D669 · Early Literacy Methods" */
  label: string
  assessment: 'OA' | 'PA'
  completed?: boolean
  content: CourseContent
  study: StudyEngine
  /** Course-specific extras; screens show them only when present. */
  features: {
    /** The Whispering Library story mode (#/study/story). */
    story?: boolean
    /** OA readiness in the Learning Observatory and Exam Day in the Trial Chamber. */
    examDay?: boolean
    /** The Study toolkit of supplied resources and activities. */
    toolkit?: boolean
  }
  /** Performance-assessment rehearsal in the Trial Chamber (#/trials/pa). */
  rehearsal?: Rehearsal
}

export const courses: Course[] = [
  {
    id: 'D669',
    title: 'Early Literacy Methods',
    label: 'D669 · Early Literacy Methods',
    assessment: 'OA',
    completed: true,
    content: d669Content,
    study: d669Study,
    features: { story: true, examDay: true, toolkit: true },
  },
  {
    id: 'D670',
    title: 'Elementary Literacy Methods',
    label: 'D670 · Elementary Literacy Methods',
    assessment: 'PA',
    content: d670Content,
    study: d670Study,
    features: {},
    rehearsal: d670Rehearsal,
  },
]

export function courseById(id: CourseId): Course {
  return courses.find(c => c.id === id) ?? courses[0]
}

// The courses a scholar can study. Screens take a Course and read everything from it, so a new
// course is added here (content + study engine + what it offers), not by copying screens.
import { d669Content } from './d669-content'
import { d669Study } from './d669-study'
import { d670Content, d670Study } from './d670-course'
import { d670Rehearsal } from './d670-pa'
import { d670Comparisons } from './d670-concepts'
import { d669Resources, type CourseResources } from './d669-resources'
export type { CourseResources }
import * as d669Story from './d669-story'
import * as d669Lens from './d669-oracle'
import { comparisons as d669Comparisons, type Comparison } from './grimoire-study-tools'
import type { CourseContent } from './course/content'
import type { StudyEngine } from './course/study'
import type { Rehearsal } from './pa-rehearsal'
import type { CourseId } from './course-ids'
import type { PrivateGrimoire } from './scholars-grimoire'
import { createCourseTools, type CourseTools } from './course/tools'
import { d669Observatory } from './d669-observatory'
import { d669Adaptive } from './adaptive-learning'
import { d669Exam } from './d669-exam'
import { d669Readiness } from './oa-readiness'
import { d669Oracle } from './scholars-oracle'
import { d669MemoryVault } from './memory-vault'
import { d670Architect } from './d670-architect'
import type { LessonArchitect } from './lesson-architect'
import type { GameLearning } from './games/game-learning'
import type { PrivateGameSession } from './games/private-game-session'
import { d670GameLearning } from './games/d670-game-learning'
import type { PrivateApplied } from './course/private-applied'
import type { PrivateRehearsal } from './course/private-rehearsal'

export type Course<Id extends string = CourseId> = {
  id: Id
  title: string
  /** "D669 · Early Literacy Methods" */
  label: string
  assessment: 'OA' | 'PA'
  completed?: boolean
  content: CourseContent
  study: StudyEngine
  /** Observatory, adaptive review, exam helpers, OA readiness, Scholar's Oracle and Memory Vault. */
  tools: CourseTools
  grimoire?: PrivateGrimoire
  /** Read-only formative evidence and linked next steps, never an exam result. */
  gameLearning?: GameLearning
  classicSession?: PrivateGameSession
  privateApplied?: PrivateApplied
  privateRehearsal?: PrivateRehearsal
  /** Course-specific extras; screens show them only when present. */
  features: {
    /** The classic realm games (Guardian Gauntlet, Hex Breaker, …) in the Game Realm. */
    classicGames?: boolean
    /** OA readiness in the Learning Observatory and Exam Day in the Trial Chamber. */
    examDay?: boolean
  }
  /** Supplied study resources: the Study toolkit and lesson activity packs. */
  resources?: CourseResources
  /** The Whispering Library story mode (#/study/story). */
  story?: typeof d669Story
  /** The Oracle Lens hands-on cases in the Game Realm. */
  lens?: typeof d669Lens
  /** Concept comparison cards for the Grimoire. */
  comparisons?: readonly Comparison[]
  /** Text-driven instructional planning workshop in the Trial Chamber. */
  architect?: LessonArchitect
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
    tools: {
      observatory: d669Observatory,
      adaptive: d669Adaptive,
      exam: d669Exam,
      readiness: d669Readiness,
      oracle: d669Oracle,
      memoryVault: d669MemoryVault,
    },
    features: { examDay: true, classicGames: true },
    story: d669Story,
    lens: d669Lens,
    resources: d669Resources,
    comparisons: d669Comparisons,
  },
  {
    id: 'D670',
    title: 'Elementary Literacy Methods',
    label: 'D670 · Elementary Literacy Methods',
    assessment: 'PA',
    architect: d670Architect,
    content: d670Content,
    study: d670Study,
    tools: createCourseTools(d670Content, d670Study, undefined, d670GameLearning),
    gameLearning: d670GameLearning,
    features: { classicGames: true },
    rehearsal: d670Rehearsal,
    comparisons: d670Comparisons,
  },
]

export function courseById(id: CourseId): Course {
  return courses.find(c => c.id === id) ?? courses[0]
}

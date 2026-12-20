// Classic realm games exist once per course. D669 keeps the original game ids (guardian-gauntlet, …);
// another course's copy is prefixed with its code (d670-guardian-gauntlet), so each course has its own
// saved rounds, rotation, best scores and Realm Seal receipts inside the one shared game save.
import { d669Content } from '../d669-content'
import { d669Study } from '../d669-study'
import { d670Content, d670Study } from '../d670-course'

export type GameCourse = 'D669' | 'D670'

const prefix = { D670: 'd670-' } as const

/** The game a course-specific id plays: 'd670-hex-breaker' → 'hex-breaker'. */
export function gameKind(id: string): string {
  return id.startsWith(prefix.D670) ? id.slice(prefix.D670.length) : id
}

export function gameCourse(id: string): GameCourse {
  return id.startsWith(prefix.D670) ? 'D670' : 'D669'
}

/** The id of a classic game for a course. */
export function courseGameId(course: GameCourse, kind: string): string {
  return course === 'D670' ? prefix.D670 + kind : kind
}

/** The course a game question belongs to (its own questions, investigation files and concept clues). */
export function questionCourse(questionId: string): GameCourse {
  return /^(d670-|realm-investigation-d670-|realm-concept-d670-)/.test(questionId) ? 'D670' : 'D669'
}

const courses = {
  D669: { content: d669Content, study: d669Study },
  D670: { content: d670Content, study: d670Study },
} as const

export function courseParts(course: GameCourse) {
  return courses[course]
}

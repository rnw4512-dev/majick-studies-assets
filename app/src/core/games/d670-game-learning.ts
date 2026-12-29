// Existing D670 game evidence and study are read together without touching
// their persisted keys or game/reward behavior. D669 is intentionally not bound.
import { d670Content, d670Study } from '../d670-course'
import { gameQuestionById, lessonPosition } from './analytics'
import { classicConcept, classicReport } from './classic-progress'
import { questionCourse } from './game-course'
import { gamesFrom } from './session'
import { createGameLearning } from './game-learning'

const questions = new Map([
  ...d670Content.questions.map(q => [q.id, q] as const),
  ...[...gameQuestionById].filter(([id]) => questionCourse(id) === 'D670'),
])
export const d670GameLearning = createGameLearning({
  material: { content: d670Content, study: d670Study },
  questions,
  engine: { gamesFrom },
  position: q => lessonPosition(q, d670Content.sections),
  report: (state, now) => classicReport(gamesFrom(state).practice, 'D670', now),
  concept: classicConcept,
  legacyMirrors: true,
})

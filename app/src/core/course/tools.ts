// A course's review and assessment tools, each built over that course's content and study engine.
import type { CourseContent } from './content'
import type { StudyEngine } from './study'
import type { WorkspaceState } from '../workspace'
import type { GameLearning } from '../games/game-learning'
import { createObservatory } from './observatory'
import { createAdaptive } from './adaptive'
import { createExam } from './exam'
import { createReadiness } from './readiness'
import { createOracle } from './oracle'
import { createMemoryVault } from './memory-vault'

export function createCourseTools(
  content: CourseContent,
  engine: StudyEngine,
  readPins?: (state: WorkspaceState) => string[],
  gameLearning?: GameLearning,
) {
  const observatory = createObservatory(content, engine)
  const adaptive = createAdaptive(content, engine, gameLearning)
  const exam = createExam(content, engine, observatory)
  const readiness = createReadiness(content, engine, observatory, adaptive)
  const oracle = createOracle(content, engine, adaptive, observatory)
  const memoryVault = createMemoryVault(content, engine, adaptive, readiness, readPins, gameLearning)
  return { observatory, adaptive, exam, readiness, oracle, memoryVault }
}

export type CourseTools = ReturnType<typeof createCourseTools>

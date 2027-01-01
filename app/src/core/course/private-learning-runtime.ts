// Compose the validated private pack with its existing game provider once.
// Import/preview stay side-effect free; neither provider writes on construction.
import { createPackRuntime } from './pack-runtime'
import { materialFromVerifiedCourse } from '../games/private-game-material'
import { sessionFromVerifiedMaterial } from '../games/private-game-session'
import { createGameLearning } from '../games/game-learning'
import { createCourseTools } from './tools'
import type { Course } from '../courses'

export function createPrivateLearningRuntime(candidate: unknown) {
  const { runtime, issues } = createPackRuntime(candidate)
  if (!runtime) return { runtime: undefined, issues }
  const classicSession = sessionFromVerifiedMaterial(materialFromVerifiedCourse(runtime))
  const gameLearning = createGameLearning(classicSession)
  const course: Course<string> = {
    ...runtime,
    ...(runtime.id === 'D669' ? { assessments: ['PA', 'OA'] as const } : {}),
    classicSession,
    gameLearning,
    tools: createCourseTools(runtime.content, runtime.study, s => runtime.grimoire.read(s).pins, gameLearning),
    features: { ...runtime.features, classicGames: classicSession.material.games.some(g => g.available) },
  }
  return { runtime: course, issues: [] }
}

// Authoring coverage, never a learner score. Count only actual linked material;
// do not manufacture questions, game rounds, or missing course objectives.
import { belongsToLesson } from './content'
import { createPrivateLearningRuntime } from './private-learning-runtime'
import { realmGames } from '../games/realm-content'
import type { CoursePackV1 } from './pack-import'

export function courseCoverage(candidate: CoursePackV1) {
  const result = createPrivateLearningRuntime(candidate)
  if (!result.runtime) return undefined
  const course = result.runtime
  const material = course.classicSession!.material
  const lessons = course.content.sections.flatMap(section =>
    section.lessons.map(lesson => {
      const questions = course.content.questions.filter(q => belongsToLesson(q, lesson))
      const games = realmGames.map(g => ({
        title: g.title,
        ...material.bankFor(g.id, lesson.id),
      }))
      const decisions = candidate.applied?.decisions?.filter(d => d.lessonId === lesson.id) ?? []
      const planning = candidate.applied?.architect?.steps.filter(s => s.lessonId === lesson.id) ?? []
      const rehearsals =
        candidate.applied?.rehearsals?.flatMap(r => r.steps.filter(s => s.lessonId === lesson.id)) ?? []
      const notes = !!(
        lesson.summary ||
        lesson.keyIdeas?.length ||
        lesson.sublessons?.some(
          t =>
            t.keyIdeas?.length ||
            t.examples?.length ||
            (t.terms && Object.keys(t.terms).length) ||
            t.anchorRows?.length,
        )
      )
      return {
        id: lesson.id!,
        section: section.title,
        title: lesson.title,
        objective: lesson.learningObjective,
        notes,
        questions: questions.length,
        games,
        decisions: decisions.length,
        planning: planning.length,
        rehearsals: rehearsals.length,
        criterionIds: [...new Set(rehearsals.flatMap(s => s.criterionIds))],
      }
    }),
  )
  const linkedCriteria = new Set(lessons.flatMap(l => l.criterionIds))
  return {
    lessons,
    questions: course.content.questions.length,
    exam: !!course.features.examDay,
    criteria:
      candidate.applied?.criteria?.map(c => ({ id: c.id, title: c.title, linked: linkedCriteria.has(c.id) })) ?? [],
  }
}

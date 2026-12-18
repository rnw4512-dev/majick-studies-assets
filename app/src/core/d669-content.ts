import { d669Blueprint } from './assessment-blueprint'
import { createCourseContent, type CourseQuestion, type LessonTopic, type Section } from './course/content'
import source from '../../content/courses/d669/course.json' with { type: 'json' }
import wguFormat from '../../content/courses/d669/wgu-format-practice.json' with { type: 'json' }
import optionAliasFile from '../../content/courses/d669/wgu-option-aliases.json' with { type: 'json' }
import optionBalance from '../../content/courses/d669/option-balance.json' with { type: 'json' }
import explanationAdditions from '../../content/courses/d669/explanation-additions.json' with { type: 'json' }
import distractorFile from '../../content/courses/d669/distractor-rationales.json' with { type: 'json' }

// The D669 course: the legacy course extraction plus the overlay files above, run through the
// shared course content selectors. The named exports below keep every existing import working.
export type D669Question = CourseQuestion
export type { LessonTopic }
export type { PracticeMode, PracticeAttempt, PracticeScope, PracticeSelection } from './course/content'
export { assessmentEligible, belongsToTopic, belongsToLesson, sourceLink } from './course/content'

export const sections: Section[] = source.studySections as Section[]
// Course bank (generated from the legacy course) plus original challenge items written in the WGU objective-assessment format.
export const wguFormatQuestions: D669Question[] = wguFormat.questions
// course.json stays an exact extraction of the legacy course; option-balance.json rewords options (same positions)
// so that option length gives no clue. The correct option keeps its position, so the answer follows it.
const balanced = optionBalance.questions as Record<string, string[]>
const fullerWhy = explanationAdditions.explanations as Record<string, string>
// Why each answer choice is right or wrong (shown after answering as "Review every answer choice").
const rationales = distractorFile.rationales as Record<string, string[]>
function withRationales<T extends { id: string; options: string[] }>(q: T): T {
  if (!Object.hasOwn(rationales, q.id)) return q
  if (rationales[q.id].length !== q.options.length) throw Error('Answer-choice reasons do not fit ' + q.id)
  return { ...q, distractorRationales: rationales[q.id] }
}
const courseQuestions: D669Question[] = source.questionBank.map(original => {
  const q = Object.hasOwn(fullerWhy, original.id) ? { ...original, why: fullerWhy[original.id] } : original
  if (!Object.hasOwn(balanced, q.id)) return withRationales(q)
  const options = balanced[q.id],
    at = q.options.indexOf(q.answer)
  if (options.length !== q.options.length || at < 0) throw Error('Option balance does not fit ' + q.id)
  return withRationales({ ...q, options, answer: options[at] })
})
export const questions: D669Question[] = [...courseQuestions, ...wguFormatQuestions]
// Saved answers hold option text. When an option is reworded, its former wording maps to the current one for that
// question only (the same short text can be a valid, unchanged option elsewhere), so saved history stays valid.
const optionAliases = optionAliasFile.aliases as Record<string, Record<string, string>>
export function currentOption(questionId: unknown, text: unknown): unknown {
  if (typeof questionId !== 'string' || typeof text !== 'string' || !Object.hasOwn(optionAliases, questionId))
    return text
  const map = optionAliases[questionId]
  return Object.hasOwn(map, text) ? map[text] : text
}
const glossaryEntries = Object.entries(source.glossary).sort(([a], [b]) => a.localeCompare(b)) as [string, string][]

export const d669Content = createCourseContent({
  sections,
  questions,
  glossary: glossaryEntries,
  blueprint: d669Blueprint,
})
export const glossary = d669Content.glossary
export const {
  wholeCourseTest,
  adjacentTopic,
  orderPractice,
  sectionPractice,
  lessonPractice,
  topicPractice,
  quickPractice,
  conceptEvidence,
  transferCoverage,
  conceptLearningProfile,
  transferMission,
  mixedPractice,
} = d669Content

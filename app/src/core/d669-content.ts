import source from '../../content/courses/d669/course.json' with { type: 'json' }

type TextResource = { label?: string; title?: string; url: string }
export type LessonTopic = {
  id: string
  title: string
  keyIdeas?: string[]
  examples?: string[]
  example?: Record<string, string>
  anchorRows?: string[][]
  reflection?: string[]
  resources?: TextResource[]
  visual?: { src: string; alt: string }
  summaryGraphic?: string
  quizIds?: string[]
  references?: (string | TextResource)[]
}
type Lesson = { title: string; keyIdeas?: string[]; topics?: string[]; learningObjective?: string; summary?: string; sublessons?: LessonTopic[] }
type Section = { id: string; title: string; summary?: string; learningObjective?: string; links?: TextResource[]; lessons: Lesson[] }
export type D669Question = {
  id: string
  section: string
  lessonId?: string | null
  assessment?: string
  sourceVerification?: string
  source?: string
  prompt: string
  options: string[]
  answer: string
  correctIndex?: number
  why: string
}

export const sections: Section[] = source.studySections
export const questions: D669Question[] = source.questionBank
export const glossary = Object.entries(source.glossary).sort(([a], [b]) => a.localeCompare(b))

export function assessmentEligible(question: D669Question): boolean {
  return !question.assessment && !question.sourceVerification && question.options.length >= 2 &&
    new Set(question.options).size === question.options.length && question.options.includes(question.answer) &&
    (question.correctIndex === undefined || question.options[question.correctIndex] === question.answer)
}

export function wholeCourseTest() {
  return sections.flatMap((_, index) => questions
    .filter(question => question.section === 'Section ' + (index + 1) && assessmentEligible(question))
    .slice(0, 10))
}

export function sectionPractice(section: number, mode: 'guided' | 'independent', topic?: LessonTopic) {
  const pool = questions.filter(q => q.section === 'Section ' + (section + 1)
    && (mode === 'guided' || assessmentEligible(q)))
  if (!topic) return pool
  const linked = pool.filter(q => q.lessonId === topic?.id || topic?.quizIds?.includes(q.id))
  return linked.length ? linked : pool
}

export function sourceLink(url: string): boolean {
  return /^https?:\/\//i.test(url)
}

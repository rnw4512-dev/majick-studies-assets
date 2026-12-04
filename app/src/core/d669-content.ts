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
  guidedPractice?: unknown
  quizIds?: string[]
  references?: (string | TextResource)[]
}
type Lesson = { title: string; id?: string; guidedPractice?: unknown; quizIds?: string[]; keyIdeas?: string[]; topics?: string[]; learningObjective?: string; summary?: string; sublessons?: LessonTopic[] }
type Section = { rows?: string[][]; practice?: { question: string; answer: string }[]; id: string; title: string; summary?: string; learningObjective?: string; links?: TextResource[]; lessons: Lesson[] }
export type D669Question = {
  id: string
  section: string
  lessonId?: string | null
  topicId?: string | null
  assessment?: string
  sourceVerification?: string
  source?: string
  difficulty?: number
  prompt: string
  options: string[]
  answer: string
  correctIndex?: number
  keyClue?: string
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

export function wholeCourseTest(attempts: readonly { question: string; correct: boolean; mode: string }[] = []) {
  const history = new Map<string, { count: number; correct: boolean; last: number }>()
  attempts.forEach((attempt, index) => {
    if (attempt.mode === 'test') history.set(attempt.question, {
      count: (history.get(attempt.question)?.count ?? 0) + 1, correct: attempt.correct, last: index
    })
  })
  return sections.flatMap((_, index) => questions
    .filter(question => question.section === 'Section ' + (index + 1) && assessmentEligible(question))
    .sort((a, b) => {
      const x = history.get(a.id), y = history.get(b.id)
      return (x?.count ?? 0) - (y?.count ?? 0) ||
        Number(x?.correct ?? false) - Number(y?.correct ?? false) ||
        (x?.last ?? -1) - (y?.last ?? -1)
    }).slice(0, 10))
}

export function adjacentTopic(section: number, lesson: number, topic: number, direction: -1 | 1) {
  const positions = sections.flatMap((s, si) => s.lessons.flatMap((l, li) =>
    Array.from({ length: Math.max(1, l.sublessons?.length ?? 0) }, (_, ti) => ({ section: si, lesson: li, topic: ti }))))
  const index = positions.findIndex(p => p.section === section && p.lesson === lesson && p.topic === topic)
  return index < 0 ? undefined : positions[index + direction]
}

export function topicPractice(section: number, mode: 'guided' | 'independent', topic?: LessonTopic, lessonIndex?: number) {
  const pool = sectionPractice(section, mode)
  const matches = (q: D669Question, t: LessonTopic) => q.lessonId === t.id || q.topicId === t.id || t.quizIds?.includes(q.id)
  const exact = topic ? pool.filter(q => matches(q, topic)) : []
  if (exact.length) return exact
  const lesson = lessonIndex === undefined ? sections[section]?.lessons.find(l => l.sublessons?.some(t => t.id === topic?.id)) : sections[section]?.lessons[lessonIndex]
  const related = pool.filter(q => lesson?.sublessons?.some(t => matches(q,t)))
  return related.length ? related : pool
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

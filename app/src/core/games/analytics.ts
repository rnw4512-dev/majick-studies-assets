import type { D669Question } from '../d669-content'
import type { Section } from '../course/content'
import { courseParts, questionCourse } from './game-course'
import { realmQuestions } from './realm-content'
export const gameQuestionById = new Map(realmQuestions.map(q => [q.id, q]))
export function lessonPosition(
  q: D669Question,
  sections: readonly Section[] = courseParts(questionCourse(q.id)).content.sections,
) {
  const si = sections.findIndex((_, i) => q.section === 'Section ' + (i + 1))
  if (si < 0) return undefined
  const s = sections[si]
  for (let li = 0; li < s.lessons.length; li++) {
    const l = s.lessons[li],
      ti = l.sublessons?.findIndex(t => t.id === q.topicId || t.id === q.lessonId || t.quizIds?.includes(q.id)) ?? -1
    if (ti >= 0) return { section: si, lesson: li, topic: ti, title: l.sublessons![ti].title }
    if (l.id === q.lessonId || l.quizIds?.includes(q.id)) return { section: si, lesson: li, topic: 0, title: l.title }
  }
  return undefined
}
export type GameAnswer = {
  id: string
  choice: string
  correct: boolean
  assisted: boolean
  independent: boolean
  repair: boolean
  judgmentCorrect?: boolean
}
export function summarizeAnswers(
  answers: GameAnswer[],
  questions: ReadonlyMap<string, D669Question> = gameQuestionById,
  position: (q: D669Question) => ReturnType<typeof lessonPosition> = lessonPosition,
) {
  const first = answers.filter(a => !a.repair),
    topics = new Map<string, { title: string; correct: number; total: number; id: string }>()
  for (const a of first) {
    const q = questions.get(a.id)
    if (!q) continue
    const p = position(q),
      key = p ? [p.section, p.lesson, p.topic].join(':') : q.section
    const row = topics.get(key) ?? { title: p?.title ?? q.section, correct: 0, total: 0, id: q.id }
    row.total++
    row.correct += Number(a.correct && a.independent && a.judgmentCorrect !== false)
    topics.set(key, row)
  }
  const rows = [...topics.values()].sort((a, b) => a.correct / a.total - b.correct / b.total)
  const correct = first.filter(a => a.correct && a.independent && a.judgmentCorrect !== false).length
  return {
    correct,
    total: first.length,
    score: first.length ? Math.round((100 * correct) / first.length) : 0,
    topics: rows,
    weakest: rows.find(t => t.correct < t.total),
    strongest: rows[rows.length - 1],
  }
}

// Course-neutral version of the former oa-readiness.ts; the D669 binding keeps the old module name.
import type { CourseContent, CourseQuestion } from './content'
import type { Study, StudyEngine, AssessmentResult } from './study'
import { assessmentEligible, belongsToLesson, belongsToTopic } from './content'
import type { Observatory } from './observatory'
import type { Adaptive } from './adaptive'

export function createReadiness(
  content: CourseContent,
  engine: StudyEngine,
  observatory: Observatory,
  adaptive: Adaptive,
) {
  const { questions, sections } = content
  const { assessmentHistory } = observatory
  const { adaptiveEvidence, adaptivePool } = adaptive
  const bank = new Map(questions.filter(assessmentEligible).map(q => [q.id, q]))
  function examAnalysis(study: Study, now = Date.now()) {
    const history = assessmentHistory(study).filter(
      a =>
        engine.isAssessmentLength(a.ids.length) &&
        new Set(a.ids).size === a.ids.length &&
        a.choices.length === a.ids.length &&
        a.ids.every((id, i) => bank.get(id)?.options.includes(a.choices[i])),
    )
    const exams = history.map(a => {
      const items = a.ids.map((id, i) => {
        const q = bank.get(id)!
        return { question: q, chosen: a.choices[i], correct: a.choices[i] === q.answer }
      })
      return {
        items,
        score: items.filter(x => x.correct).length,
        sections: sections.map((s, i) => {
          const subset = items.filter(x => x.question.section === 'Section ' + (i + 1))
          return { index: i, title: s.title, total: subset.length, correct: subset.filter(x => x.correct).length }
        }),
      }
    })
    const latest = exams.at(-1),
      previous = exams.at(-2)
    const priorIds = new Set(history.slice(0, -1).flatMap(a => a.ids))
    const fresh = latest?.items.filter(x => !priorIds.has(x.question.id)) ?? []
    const evidence = adaptiveEvidence(study, now)
    const topics = sections
      .flatMap((s, si) =>
        s.lessons.flatMap((l, li) =>
          (l.sublessons ?? []).map((t, ti) => {
            const pool = adaptivePool.filter(q => q.section === 'Section ' + (si + 1) && belongsToTopic(q, t))
            const seen = pool.filter(q => evidence.has(q.id))
            const missed = seen.filter(q => !evidence.get(q.id)!.correct).length
            return {
              section: si,
              lesson: li,
              topic: ti,
              title: t.title,
              total: pool.length,
              attempted: seen.length,
              missed,
            }
          }),
        ),
      )
      .filter(t => t.total > 0 && t.missed > 0)
      .sort((a, b) => b.missed - a.missed || a.section - b.section || a.lesson - b.lesson || a.topic - b.topic)
    const errors = (latest?.items ?? [])
      .filter(x => !x.correct)
      .map(x => {
        const q = x.question,
          si = sections.findIndex((_, i) => q.section === 'Section ' + (i + 1))
        const lessons = sections[si]?.lessons ?? []
        const li = lessons.findIndex(l => belongsToLesson(q, l))
        const lesson = lessons[li],
          ts = lesson?.sublessons ?? []
        const ti = ts.findIndex(t => belongsToTopic(q, t))
        return { ...x, section: si, lesson: li, topic: ti, lessonTitle: lesson?.title, topicTitle: ts[ti]?.title }
      })
    return {
      exams,
      latest,
      previous,
      delta:
        latest && previous
          ? Math.round(100 * (latest.score / latest.items.length - previous.score / previous.items.length))
          : null,
      freshTotal: fresh.length,
      freshCorrect: fresh.filter(x => x.correct).length,
      topics,
      errors,
    }
  }
  return { examAnalysis }
}

export type Readiness = ReturnType<typeof createReadiness>

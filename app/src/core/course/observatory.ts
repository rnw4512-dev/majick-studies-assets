// Course-neutral version of the former d669-observatory.ts; the D669 binding keeps the old module name.
import type { CourseContent, CourseQuestion } from './content'
import type { Study, StudyEngine, AssessmentResult } from './study'
import { assessmentEligible } from './content'

export function createObservatory(content: CourseContent, engine: StudyEngine) {
  const { questions, sections, sectionPractice } = content
  const { masterySummary, sectionProgress, studyScore } = engine
  const byId = new Map(questions.map(q => [q.id, q]))
  function readiness(study: Study) {
    const cards = sections.map((section, index) => {
      const m = masterySummary(study, index),
        unseen = m.total - m.attempted
      const accuracy = m.attempted ? Math.round((100 * m.correct) / m.attempted) : null
      return {
        index,
        title: section.title,
        ...m,
        unseen,
        accuracy,
        coverage: m.total ? Math.round((m.attempted / m.total) * 100) : 0,
        guided: sectionProgress(study, index, 'guided'),
        label:
          m.attempted === 0
            ? 'Not yet assessed'
            : m.missed > 0
              ? 'Repair needed'
              : unseen > 0
                ? 'Build coverage'
                : 'All bank items currently correct',
      }
    })
    // Prioritize actual missed evidence; then least-covered sections, never claim untested mastery.
    const available = engine.useBlueprintLength && cards.some(c => c.total) ? cards.filter(c => c.total) : cards
    const priority = [...available].sort(
      (a, b) =>
        Number(b.missed > 0) - Number(a.missed > 0) ||
        (a.accuracy ?? 0) - (b.accuracy ?? 0) ||
        a.coverage - b.coverage ||
        a.index - b.index,
    )[0]
    const sum = (key: 'total' | 'attempted' | 'correct' | 'missed') => cards.reduce((n, s) => n + s[key], 0)
    const attempted = sum('attempted'),
      correct = sum('correct'),
      total = sum('total')
    return {
      cards,
      priority,
      attempted,
      correct,
      total,
      missed: sum('missed'),
      coverage: total ? Math.round((100 * attempted) / total) : 0,
      accuracy: attempted ? Math.round((100 * correct) / attempted) : null,
    }
  }
  function targetedBank(study: Study, index: number, limit = 10): CourseQuestion[] {
    const latest = new Map<string, boolean>()
    for (const a of study.attempts) if (a.mode !== 'guided') latest.set(a.question, a.correct)
    const priority = (q: CourseQuestion) => (latest.get(q.id) === false ? 0 : latest.has(q.id) ? 2 : 1)
    return sectionPractice(index, 'independent')
      .slice()
      .sort((a, b) => priority(a) - priority(b))
      .slice(0, limit)
  }
  function assessmentHistory(study: Study): AssessmentResult[] {
    const results = study.assessments ?? []
    const session = study.session
    // Existing completed pre-Observatory sessions have no historical record. Show the known session, never reconstruct imaginary tests from attempts.
    if (
      !results.length &&
      session?.mode === 'test' &&
      engine.isAssessmentLength(session.ids.length) &&
      session.index === session.ids.length &&
      session.choices.length === session.ids.length
    ) {
      return [
        {
          ids: session.ids,
          choices: session.choices,
          score: studyScore(session),
          sectionScores: sections.map((_, i) => ({
            total: session.ids.filter(id => byId.get(id)?.section === 'Section ' + (i + 1)).length,
            correct: session.ids.filter(
              (id, j) => byId.get(id)?.section === 'Section ' + (i + 1) && byId.get(id)?.answer === session.choices[j],
            ).length,
          })),
        },
      ]
    }
    return results
  }
  function missedTopics(study: Study, index: number) {
    const latest = new Map<string, boolean>()
    for (const a of study.attempts) if (a.mode !== 'guided') latest.set(a.question, a.correct)
    return sections[index].lessons
      .flatMap((lesson, li) =>
        (lesson.sublessons ?? []).map((topic, ti) => {
          const missed = questions.filter(
            q =>
              q.section === 'Section ' + (index + 1) &&
              assessmentEligible(q) &&
              latest.get(q.id) === false &&
              (q.lessonId === topic.id || q.topicId === topic.id || topic.quizIds?.includes(q.id)),
          ).length
          return { lesson: li, topic: ti, title: topic.title, missed }
        }),
      )
      .filter(t => t.missed > 0)
      .sort((a, b) => b.missed - a.missed)
  }
  return { readiness, targetedBank, assessmentHistory, missedTopics }
}

export type Observatory = ReturnType<typeof createObservatory>

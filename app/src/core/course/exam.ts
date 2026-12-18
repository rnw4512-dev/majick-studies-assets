// Course-neutral version of the former d669-exam.ts; the D669 binding keeps the old module name.
import type { CourseContent, CourseQuestion } from './content'
import type { Study, StudyEngine, AssessmentResult } from './study'
import { assessmentEligible } from './content'
import type { Observatory } from './observatory'

export function createExam(content: CourseContent, engine: StudyEngine, observatory: Observatory) {
  const { questions, sections } = content
  const { masterySummary } = engine
  const { readiness } = observatory
  function riskSections(study: Study) {
    return readiness(study)
      .cards.slice()
      .sort(
        (a, b) =>
          Number(b.missed > 0) - Number(a.missed > 0) ||
          (a.accuracy ?? 0) - (b.accuracy ?? 0) ||
          a.coverage - b.coverage ||
          a.index - b.index,
      )
      .slice(0, 4)
  }
  function finalMoonBank(study: Study, seed = 0): CourseQuestion[] {
    const latest = new Map<string, { correct: boolean; last: number }>()
    study.attempts.forEach((a, i) => {
      if (a.mode !== 'guided') latest.set(a.question, { correct: a.correct, last: i })
    })
    const hash = (id: string) => {
      let h = (2166136261 ^ seed) >>> 0
      for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
      return h
    }
    const pool = [...new Map(questions.filter(assessmentEligible).map(q => [q.id, q])).values()]
    const selected: CourseQuestion[] = [],
      counts = new Map<string, number>()
    for (const tier of [0, 1, 2]) {
      const group = pool.filter(q =>
        latest.get(q.id)?.correct === false ? tier === 0 : latest.has(q.id) ? tier === 2 : tier === 1,
      )
      while (group.length && selected.length < 15) {
        group.sort((a, b) =>
          tier === 2
            ? latest.get(a.id)!.last - latest.get(b.id)!.last || hash(a.id) - hash(b.id)
            : (counts.get(a.section) ?? 0) - (counts.get(b.section) ?? 0) ||
              hash(a.id) - hash(b.id) ||
              a.id.localeCompare(b.id),
        )
        const q = group.shift()!
        selected.push(q)
        counts.set(q.section, (counts.get(q.section) ?? 0) + 1)
      }
    }
    return selected
  }
  function sectionEvidence(study: Study) {
    return sections.map((_, i) => {
      const m = masterySummary(study, i)
      return { attempted: m.attempted, correct: m.correct }
    })
  }
  function improvedSections(study: Study, baseline: ReturnType<typeof sectionEvidence>) {
    return sectionEvidence(study)
      .map((after, i) => ({ title: sections[i].title, before: baseline[i], after }))
      .filter(
        ({ before, after }) =>
          before &&
          before.attempted > 0 &&
          after.attempted > 0 &&
          after.correct / after.attempted > before.correct / before.attempted,
      )
  }
  // No guessed dates: use only genuinely timestamped independent/test evidence.
  function fatigueSignal(study: Study, now = new Date()): 'rest' | 'short' | null {
    const attempts = study.attempts.filter(
      a => a.mode !== 'guided' && typeof a.at === 'string' && Number.isFinite(Date.parse(a.at)),
    )
    if (!attempts.length) return null
    const today = attempts
      .filter(a => {
        const d = new Date(a.at!)
        return d <= now && d.toDateString() === now.toDateString()
      })
      .sort((a, b) => Date.parse(a.at!) - Date.parse(b.at!))
    if (today.length >= 60) return 'rest'
    if (today.length > 20) {
      const earlier = today.slice(0, -20),
        recent = today.slice(-20)
      const rate = (a: typeof today) => a.filter(x => x.correct).length / a.length
      if (rate(earlier) - rate(recent) >= 0.2 - 1e-10) return 'rest'
    }
    return 'short'
  }
  return { riskSections, finalMoonBank, sectionEvidence, improvedSections, fatigueSignal }
}

export type Exam = ReturnType<typeof createExam>

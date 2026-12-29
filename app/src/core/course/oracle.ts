// Course-neutral version of the former scholars-oracle.ts; the D669 binding keeps the old module name.
import type { CourseContent, CourseQuestion } from './content'
import type { Study, StudyEngine, AssessmentResult } from './study'
import { assessmentEligible } from './content'
import type { Adaptive } from './adaptive'
import type { Observatory } from './observatory'
import type { WorkspaceState } from '../workspace'

export function createOracle(
  content: CourseContent,
  engine: StudyEngine,
  adaptive: Adaptive,
  observatory: Observatory,
) {
  const { questions, sections } = content
  const { adaptiveMission, adaptiveEvidence } = adaptive
  const { assessmentHistory, readiness } = observatory
  const eligible = [...new Map(questions.filter(assessmentEligible).map(q => [q.id, q])).values()]
  const byId = new Map(eligible.map(q => [q.id, q]))
  function oracleMission(study: Study, now = Date.now(), state?: WorkspaceState) {
    return adaptiveMission(study, now, 10, state)
  }
  function scholarOracle(study: Study, now = Date.now(), state?: WorkspaceState) {
    const h = adaptiveEvidence(study, now)
    // Reuse the existing readiness calculator with validated independent evidence only.
    const normalized: Study = {
      ...study,
      attempts: [...h].map(([question, a]) => ({
        question,
        chosen: a.chosen,
        correct: a.correct,
        mode: 'independent',
      })),
    }
    const metrics = readiness(normalized)
    const cards = metrics.cards.map(c => ({
      ...c,
      signal:
        c.attempted < 5
          ? 'Limited evidence'
          : c.missed > 0
            ? 'Needs repair'
            : c.coverage < 50
              ? 'Build coverage'
              : 'Strong current evidence',
    }))
    const recurring = eligible
      .filter(q => (h.get(q.id)?.misses ?? 0) >= 2)
      .sort((a, b) => h.get(b.id)!.misses - h.get(a.id)!.misses || a.id.localeCompare(b.id))
      .map(q => ({
        id: q.id,
        prompt: q.prompt,
        section: q.section,
        misses: h.get(q.id)!.misses,
        chosen: h.get(q.id)!.chosen,
        correct: q.answer,
        why: q.why,
      }))
    const history = assessmentHistory(study)
      .filter(
        a =>
          (engine.useBlueprintLength ? engine.isAssessmentLength(a.ids.length) : a.ids.length === 50) &&
          new Set(a.ids).size === a.ids.length &&
          a.choices.length === a.ids.length &&
          a.ids.every((id, i) => byId.get(id)?.options.includes(a.choices[i])),
      )
      .map(a => {
        const scores = sections.map((s, i) => ({
          title: s.title,
          total: a.ids.filter(id => byId.get(id)?.section === 'Section ' + (i + 1)).length,
          correct: a.ids.filter(
            (id, j) => byId.get(id)?.section === 'Section ' + (i + 1) && byId.get(id)?.answer === a.choices[j],
          ).length,
        }))
        return { score: scores.reduce((n, s) => n + s.correct, 0), sections: scores }
      })
    return { ...metrics, cards, recurring, history, mission: oracleMission(study, now, state) }
  }
  return { oracleMission, scholarOracle }
}

export type Oracle = ReturnType<typeof createOracle>

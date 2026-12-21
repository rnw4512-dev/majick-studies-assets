import { weightedQuotas } from '../assessment-blueprint'
// A second encounter inside the original decision case, after instructional feedback.
export type DecisionApplication = {
  situation: string
  options: string[]
  answer: string
  rationales: string[]
}
export function validApplication(a: DecisionApplication) {
  return (
    !!a.situation &&
    a.options.length >= 2 &&
    new Set(a.options).size === a.options.length &&
    a.options.every(Boolean) &&
    a.options.includes(a.answer) &&
    a.rationales.length === a.options.length &&
    a.rationales.every(Boolean)
  )
}
export type Decision = {
  id: string
  course: string
  competency: string
  topic?: string
  prompt: string
  options: string[]
  answer: string
  why: string
  evidence?: string[]
  keyClue?: string
  distractorRationales?: string[]
  application?: DecisionApplication
}
export function validDecision(q: Decision) {
  return (
    !!q.id &&
    !!q.course &&
    !!q.competency &&
    !!q.prompt &&
    !!q.why &&
    q.options.length >= 2 &&
    new Set(q.options).size === q.options.length &&
    q.options.includes(q.answer) &&
    (!q.application || validApplication(q.application))
  )
}
export function gradeDecision(q: Decision, choice: string) {
  return validDecision(q) && q.answer === choice
}
export function adaptiveDecisions(
  bank: readonly Decision[],
  history: readonly { id: string; correct: boolean }[],
  limit: number,
) {
  const seen = new Map<string, { count: number; last: number; correct: boolean }>()
  history.forEach((h, last) => seen.set(h.id, { count: (seen.get(h.id)?.count ?? 0) + 1, last, correct: h.correct }))
  const pool = [...new Map(bank.filter(validDecision).map(q => [q.id, q])).values()],
    selected: Decision[] = [],
    counts = new Map<string, number>()
  while (pool.length && selected.length < limit) {
    pool.sort((a, b) => {
      const x = seen.get(a.id),
        y = seen.get(b.id)
      return (
        Number(!!x) - Number(!!y) ||
        (x?.count ?? 0) - (y?.count ?? 0) ||
        (counts.get(a.competency) ?? 0) - (counts.get(b.competency) ?? 0) ||
        Number(x?.correct ?? false) - Number(y?.correct ?? false) ||
        (x?.last ?? -1) - (y?.last ?? -1)
      )
    })
    const q = pool.shift()!
    selected.push(q)
    counts.set(q.competency, (counts.get(q.competency) ?? 0) + 1)
  }
  return selected
}
export function weightedDecisions(
  bank: readonly Decision[],
  competencies: readonly string[],
  weights: readonly number[],
  size: number,
  history: readonly { id: string; correct: boolean }[] = [],
) {
  if (competencies.length !== weights.length || new Set(competencies).size !== competencies.length)
    throw Error('Invalid competency blueprint')
  const quotas = weightedQuotas(weights, size)
  const picked = competencies.flatMap((c, i) =>
    adaptiveDecisions(
      bank.filter(q => q.competency === c),
      history,
      quotas[i],
    ),
  )
  if (picked.length !== size || new Set(picked.map(q => q.id)).size !== size)
    throw Error('Insufficient unique validated questions for this blueprint')
  return picked
}

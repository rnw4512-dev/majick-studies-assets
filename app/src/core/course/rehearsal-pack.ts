// Original, reviewed rehearsal scripts are course data, not executable code or official PA scores.
export type PracticeCriterion = { id: string; title: string; description: string }
export type PracticeStep = {
  id: string
  lessonId: string
  conceptId: string
  criterionIds: string[]
  prompt: string
  options: string[]
  answer: string
  feedback: string[]
  coaching: string
  reflectionPrompt?: string
}
export type PracticeRehearsal = {
  id: string
  title: string
  context: string
  role: string
  review: 'approved-original'
  steps: PracticeStep[]
}

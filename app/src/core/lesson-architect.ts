// Course-neutral lesson-planning practice. Saved drafts are learner work, not rubric grades.
import type { JsonObject, WorkspaceState } from './workspace'

export type PlanningStep = {
  title: string
  prompt: string
  choices: readonly string[]
  answer: number
  feedback: readonly string[]
  draftPrompt: string
  modelDraft: string
}

export type LessonArchitect = {
  key: string
  title: string
  grade: string
  passage: { title: string; paragraphs: readonly string[] }
  learners: string
  steps: readonly PlanningStep[]
}

type Stage = { choices: number[]; draft: string }
export type PlanningRecord = { step: number; stages: Stage[]; updatedAt: string }
const LIMIT = 4000
const MAX_TRIES = 100

export function newPlan(architect: LessonArchitect): PlanningRecord {
  return {
    step: 0,
    stages: architect.steps.map(() => ({ choices: [], draft: '' })),
    updatedAt: new Date().toISOString(),
  }
}

export const correctChoice = (step: PlanningStep, stage: Stage) => stage.choices.at(-1) === step.answer
export const completeStage = (step: PlanningStep, stage: Stage) => correctChoice(step, stage) && !!stage.draft.trim()

export function availableStage(architect: LessonArchitect, plan: PlanningRecord) {
  const firstIncomplete = architect.steps.findIndex((step, i) => !completeStage(step, plan.stages[i]))
  return firstIncomplete < 0 ? architect.steps.length : firstIncomplete
}

function validPlan(architect: LessonArchitect, raw: unknown): raw is PlanningRecord {
  if (!raw || typeof raw !== 'object') return false
  const plan = raw as PlanningRecord
  if (!Array.isArray(plan.stages) || plan.stages.length !== architect.steps.length) return false
  if (!Number.isInteger(plan.step) || plan.step < 0 || plan.step > architect.steps.length) return false
  if (typeof plan.updatedAt !== 'string' || !Number.isFinite(Date.parse(plan.updatedAt))) return false
  if (
    !plan.stages.every((stage, i) => {
      if (!stage || typeof stage !== 'object' || !Array.isArray(stage.choices) || stage.choices.length > MAX_TRIES)
        return false
      const step = architect.steps[i]
      if (!stage.choices.every(choice => Number.isInteger(choice) && choice >= 0 && choice < step.choices.length))
        return false
      if (stage.choices.slice(0, -1).includes(step.answer)) return false
      if (typeof stage.draft !== 'string' || stage.draft.length > LIMIT) return false
      return !stage.draft.trim() || correctChoice(step, stage)
    })
  )
    return false
  return plan.step <= availableStage(architect, plan)
}

export function readPlan(
  architect: LessonArchitect,
  progress: JsonObject,
): { status: 'new' | 'saved'; plan: PlanningRecord } | { status: 'unreadable' } {
  const raw = progress[architect.key]
  if (raw === undefined) return { status: 'new', plan: newPlan(architect) }
  // Never replace an unfamiliar or damaged checkpoint by silently creating a new one.
  return validPlan(architect, raw) ? { status: 'saved', plan: raw } : { status: 'unreadable' }
}

export function savePlan(architect: LessonArchitect, state: WorkspaceState, plan: PlanningRecord) {
  if (readPlan(architect, state.progress).status === 'unreadable' || !validPlan(architect, plan))
    throw Error('Invalid plan checkpoint; existing progress preserved.')
  state.progress[architect.key] = { ...plan, updatedAt: new Date().toISOString() } as unknown as JsonObject
}

export function choosePlan(architect: LessonArchitect, plan: PlanningRecord, choice: number): PlanningRecord {
  const step = architect.steps[plan.step],
    stage = plan.stages[plan.step]
  if (
    !step ||
    !stage ||
    correctChoice(step, stage) ||
    !Number.isInteger(choice) ||
    choice < 0 ||
    choice >= step.choices.length
  )
    throw Error('Invalid planning choice')
  // Preserve the first response and latest attempts if a learner repeatedly retries.
  const choices = [...stage.choices, choice]
  if (choices.length > MAX_TRIES) choices.splice(1, 1)
  return { ...plan, stages: plan.stages.map((s, i) => (i === plan.step ? { ...s, choices } : s)) }
}

export function writeDraft(
  architect: LessonArchitect,
  plan: PlanningRecord,
  draft: string,
  advance = false,
): PlanningRecord {
  const step = architect.steps[plan.step],
    stage = plan.stages[plan.step]
  if (!step || !stage || !correctChoice(step, stage) || !draft.trim() || draft.length > LIMIT)
    throw Error('Choose an effective move and write a draft before continuing.')
  const next = { ...plan, stages: plan.stages.map((s, i) => (i === plan.step ? { ...s, draft: draft.trim() } : s)) }
  return advance ? movePlan(architect, next, plan.step + 1) : next
}

export function movePlan(architect: LessonArchitect, plan: PlanningRecord, step: number): PlanningRecord {
  if (!Number.isInteger(step) || step < 0 || step > availableStage(architect, plan))
    throw Error('Complete prior stages first.')
  return { ...plan, step }
}

export function planSummary(architect: LessonArchitect, plan: PlanningRecord) {
  return {
    complete: architect.steps.filter((step, i) => completeStage(step, plan.stages[i])).length,
    firstCorrect: architect.steps.filter((step, i) => plan.stages[i].choices[0] === step.answer).length,
    attempted: plan.stages.filter(stage => stage.choices.length > 0).length,
    total: architect.steps.length,
  }
}

export function planText(architect: LessonArchitect, plan: PlanningRecord) {
  return [
    'Practice lesson plan · ' + architect.grade,
    'Text: ' + architect.passage.title + ' (original workshop passage)',
    ...architect.passage.paragraphs.map((paragraph, i) => i + 1 + '. ' + paragraph),
    'Learners: ' + architect.learners,
    ...architect.steps.map((step, i) => step.title + '\n' + (plan.stages[i].draft || '[Not drafted yet]')),
    'Before submitting a real PA: verify the task directions, required template, grade-level standard and sources; revise this practice draft in your own words.',
  ].join('\n\n')
}

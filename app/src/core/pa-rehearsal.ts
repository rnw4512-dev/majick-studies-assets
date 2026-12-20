// Performance-assessment rehearsal, for any course that has one. A course supplies a Rehearsal
// (scenario, learners, words and the teaching steps); this module runs and saves the practice.
// Rehearsal practice never changes XP, crystals, fragments or mastery.
import type { Json, JsonObject, WorkspaceState } from './workspace'
import type { StudyEngine } from './course/study'

export type RehearsalWord = {
  sounds: string
  count: number
  syllables: string
  morphemes: string
  definition: string
  sentence: string
  synonym: string
  antonym: string
  drawing: string
  transfer: string
  wrong: string
}

export type RehearsalStep = {
  title: string
  student: string
  prompt: string
  model: string
  options: string[]
  /** Feedback for each option, in the same order as options. */
  choiceFeedback?: string[]
  answer: number
  rationale: string
  repair: string
}

export type Rehearsal = {
  course: string
  /** workspace.state.progress key for this course's rehearsal record. */
  key: string
  /** Optional focused tracks with their own independent practice records. */
  practiceTracks?: readonly Rehearsal[]
  title: string
  intro: string
  scenario: string
  /** What the learners can and cannot do in the simulation. */
  learnerNote: string
  students: { name: string; age: string }[]
  words: Record<string, RehearsalWord>
  steps: (word: string) => RehearsalStep[]
  /** Display order of a step's options (indices into options). Saved choices keep the canonical index. */
  optionOrder?: (word: string, step: number) => number[]
  checklist: readonly string[]
  mapFields: readonly string[]
  strategies: readonly (readonly [string, string])[]
  materials: readonly string[]
  /** The course's PA task parts and shared criteria, for the scholar's own rubric notes. */
  rubric: { parts: readonly { id: string; title: string; criteria: readonly string[] }[]; shared: readonly string[] }
}

export type RehearsalMode = 'guided' | 'rehearsal'
export type RehearsalAttempt = {
  word: string
  step: number
  choice: number
  correct: boolean
  mode: RehearsalMode
  at: string
}
export type RehearsalSession = {
  word: string
  mode: RehearsalMode
  step: number
  attempts: RehearsalAttempt[]
  map: string[]
  evidence: string[]
  checklist: boolean[]
  notes: string
  complete: boolean
  updatedAt: string
}
export type RehearsalRecord = { current: RehearsalSession | null; history: RehearsalSession[]; unreadable?: JsonObject }

export function newSession(r: Rehearsal, word: string, mode: RehearsalMode): RehearsalSession {
  if (!Object.hasOwn(r.words, word)) throw Error('Unknown rehearsal word')
  return {
    word,
    mode,
    step: 0,
    attempts: [],
    map: r.mapFields.map(() => ''),
    evidence: r.students.map(() => ''),
    checklist: r.checklist.map(() => false),
    notes: '',
    complete: false,
    updatedAt: new Date().toISOString(),
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const strings = (v: unknown, n: number) => Array.isArray(v) && v.length === n && v.every(x => typeof x === 'string')

function validSession(r: Rehearsal, s: unknown): s is RehearsalSession {
  if (!isRecord(s) || typeof s.word !== 'string' || !Object.hasOwn(r.words, s.word)) return false
  if (s.mode !== 'guided' && s.mode !== 'rehearsal') return false
  const total = r.steps(s.word).length
  if (!Number.isInteger(s.step) || (s.step as number) < 0 || (s.step as number) >= total) return false
  if (
    !Array.isArray(s.attempts) ||
    !s.attempts.every(
      a => isRecord(a) && Number.isInteger(a.step) && Number.isInteger(a.choice) && typeof a.correct === 'boolean',
    )
  )
    return false
  if (!strings(s.map, r.mapFields.length) || !strings(s.evidence, r.students.length)) return false
  if (
    !Array.isArray(s.checklist) ||
    s.checklist.length !== r.checklist.length ||
    !s.checklist.every(x => typeof x === 'boolean')
  )
    return false
  return typeof s.notes === 'string' && typeof s.complete === 'boolean' && typeof s.updatedAt === 'string'
}

/** Reads the saved record. Anything unusable is moved to `unreadable` (kept in the save), never deleted. */
export function readRecord(r: Rehearsal, progress: JsonObject): RehearsalRecord {
  const raw = progress[r.key]
  if (raw === undefined) return { current: null, history: [] }
  if (!isRecord(raw)) return { current: null, history: [], unreadable: { record: raw } }
  const unreadable: JsonObject = isRecord(raw.unreadable) ? { ...(raw.unreadable as JsonObject) } : {}
  let moved = false
  let current: RehearsalSession | null = null
  if (raw.current !== null && raw.current !== undefined) {
    if (validSession(r, raw.current)) current = raw.current
    else {
      unreadable.current = raw.current as Json
      moved = true
    }
  }
  const history: RehearsalSession[] = []
  if (Array.isArray(raw.history)) {
    const bad = raw.history.filter(h => !validSession(r, h))
    for (const h of raw.history) if (validSession(r, h)) history.push(h)
    if (bad.length) {
      unreadable.history = bad as Json
      moved = true
    }
  }
  return moved ? { current, history, unreadable } : { current, history }
}

export function saveSession(r: Rehearsal, state: WorkspaceState, session: RehearsalSession) {
  const prior = readRecord(r, state.progress)
  const finished = session.complete && !prior.current?.complete
  const updatingFinished = session.complete && !!prior.current?.complete && prior.history.length > 0
  const history = finished
    ? [...prior.history, session].slice(-50)
    : updatingFinished
      ? [...prior.history.slice(0, -1), session]
      : prior.history
  const record: RehearsalRecord = {
    current: session,
    history,
    ...(prior.unreadable ? { unreadable: prior.unreadable } : {}),
  }
  state.progress[r.key] = record as unknown as JsonObject
}

export function answerStep(r: Rehearsal, s: RehearsalSession, choice: number): RehearsalSession {
  const step = r.steps(s.word)[s.step]
  if (s.complete || !step || !Number.isInteger(choice) || choice < 0 || choice >= step.options.length)
    throw Error('Invalid rehearsal choice')
  const attempt: RehearsalAttempt = {
    word: s.word,
    step: s.step,
    choice,
    correct: choice === step.answer,
    mode: s.mode,
    at: new Date().toISOString(),
  }
  return { ...s, attempts: [...s.attempts, attempt] }
}

export function nextStep(r: Rehearsal, s: RehearsalSession): RehearsalSession {
  const attempt = s.attempts.at(-1)
  if (s.complete || !attempt || attempt.step !== s.step || !attempt.correct)
    throw Error('Practice the correction first')
  const last = s.step === r.steps(s.word).length - 1
  return { ...s, step: last ? s.step : s.step + 1, complete: last }
}

export function sessionSummary(r: Rehearsal, s: RehearsalSession) {
  const first = new Map<number, RehearsalAttempt>()
  for (const a of s.attempts) if (!first.has(a.step)) first.set(a.step, a)
  return {
    firstCorrect: [...first.values()].filter(a => a.correct).length,
    attempted: first.size,
    total: r.steps(s.word).length,
    corrected: new Set(s.attempts.filter(a => a.correct).map(a => a.step)).size,
    checked: s.checklist.filter(Boolean).length,
  }
}

/** The scholar's own rubric notes for the course's PA task (preparation evidence, never a score). */
export function saveRubricNote(r: Rehearsal, engine: StudyEngine, state: WorkspaceState, id: string, note: string) {
  const known = new Set([...r.rubric.parts.flatMap(p => [...p.criteria]), ...r.rubric.shared])
  if (!known.has(id)) throw Error('Unknown rubric criterion')
  engine.updateStudy(state, study => {
    study.rubric = { ...(study.rubric ?? {}), [id]: note.slice(0, 4000) }
  })
}

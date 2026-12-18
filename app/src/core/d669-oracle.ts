import supplemental from '../../content/courses/d669/supplemental-practice.json' with { type: 'json' }
import type { JsonObject, WorkspaceState } from './workspace'
import { recordOracleMending, oracleMendingPending } from './games/session'
import { studyFrom, updateStudy } from './d669-study'
export const oracleCases = supplemental.handsOn
export const diagnosisCases = supplemental.realm.diagnosisCases
export type OracleMode = 'diagnosis' | 'classroom'
export type OracleRound = {
  mode: OracleMode
  id: string
  scanned: boolean
  choice: string | null
  reflection: string
  reviewed: boolean
  complete: boolean
}
export type OracleRecord = { mode: OracleMode; id: string; assisted: boolean; correct: boolean; reflection: string }
export type OracleState = { round: OracleRound | null; records: OracleRecord[] }
export function oracleFrom(progress: JsonObject): OracleState {
  return studyFrom(progress).oracle ?? { round: null, records: [] }
}
function editOracle(state: WorkspaceState, edit: (o: OracleState) => void) {
  updateStudy(state, s => {
    const o = s.oracle ?? { round: null, records: [] }
    edit(o)
    s.oracle = o
  })
}
export function oracleItem(round: OracleRound) {
  if (round.mode === 'classroom') {
    const c = oracleCases.find(c => c.id === round.id)
    if (c)
      return {
        title: c.title,
        context: c.context,
        student: c.student ?? '',
        prompt: c.guided,
        options: c.choices,
        answer: c.choices[c.answer],
        clue: c.clue,
        why: c.skill,
        steps: c.steps,
        transfer: c.transfer,
        challenge: c.challenge,
        feedbackPoints: c.feedbackPoints,
        section: c.section,
      }
  } else {
    const c = diagnosisCases.find(c => c.id === round.id)
    if (c)
      return {
        title: 'Reading investigation',
        context: c.prompt,
        student: '',
        prompt: 'Select the instructional need to investigate.',
        options: c.options,
        answer: c.answer,
        clue: c.keyClue,
        why: c.why,
        steps: [],
        transfer: 'Explain which evidence supports your choice and how you would check the learner’s need.',
        challenge: '',
        feedbackPoints: [],
        section: c.section,
      }
  }
}
export function oracleOptions(round: OracleRound) {
  const options = oracleItem(round)?.options ?? []
  let hash = 2166136261
  for (const c of round.id) {
    hash ^= c.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  const shift = (hash >>> 0) % Math.max(1, options.length)
  return [...options.slice(shift), ...options.slice(0, shift)]
}
export function startOracle(state: WorkspaceState, mode: OracleMode) {
  editOracle(state, o => {
    if (o.round && !o.round.complete) throw Error('Finish the saved investigation first.')
    const pool = mode === 'classroom' ? oracleCases : diagnosisCases
    const count = (id: string) => o.records.filter(r => r.mode === mode && r.id === id).length
    const last = (id: string) => {
      for (let i = o.records.length - 1; i >= 0; i--) {
        const r = o.records[i]
        if (r.mode === mode && r.id === id) return i
      }
      return -1
    }
    const next = [...pool].sort(
      (a, b) =>
        Number(oracleMendingPending(state, mode, b.id)) - Number(oracleMendingPending(state, mode, a.id)) ||
        count(a.id) - count(b.id) ||
        last(a.id) - last(b.id),
    )[0]
    if (!next) throw Error('No investigations available.')
    o.round = { mode, id: next.id, scanned: false, choice: null, reflection: '', reviewed: false, complete: false }
  })
}
export function scanOracle(state: WorkspaceState) {
  editOracle(state, o => {
    if (o.round && !o.round.complete && o.round.choice === null) o.round.scanned = true
  })
}
export function chooseOracle(state: WorkspaceState, choice: string) {
  editOracle(state, o => {
    const r = o.round,
      item = r && oracleItem(r)
    if (!r || !item || r.complete || r.choice !== null || !item.options.includes(choice)) return
    r.choice = choice
    recordOracleMending(state, r.mode, r.id, choice === item.answer, !r.scanned)
  })
}
export function saveOracleReflection(state: WorkspaceState, text: string) {
  editOracle(state, o => {
    const r = o.round
    if (!r || r.complete || r.choice === null || r.reviewed) return
    r.reflection = text.slice(0, 4000)
  })
}
export function reviewOracle(state: WorkspaceState) {
  editOracle(state, o => {
    const r = o.round
    if (r && !r.complete && r.choice !== null && r.reflection.trim()) r.reviewed = true
  })
}
export function finishOracle(state: WorkspaceState) {
  editOracle(state, o => {
    const r = o.round,
      item = r && oracleItem(r)
    if (!r || !item || r.complete || r.choice === null || !r.reviewed || !r.reflection.trim()) return
    r.complete = true
    o.records.push({
      mode: r.mode,
      id: r.id,
      assisted: r.scanned,
      correct: r.choice === item.answer,
      reflection: r.reflection,
    })
  })
}
export function oracleSummary(progress: JsonObject) {
  const records = oracleFrom(progress).records
  const latest = new Map(records.map(r => [r.mode + ':' + r.id, r]))
  const rows = [...latest.values()]
  return {
    completed: rows.length,
    total: oracleCases.length + diagnosisCases.length,
    unassistedCorrect: rows.filter(r => !r.assisted && r.correct).length,
    guided: rows.filter(r => r.assisted).length,
  }
}

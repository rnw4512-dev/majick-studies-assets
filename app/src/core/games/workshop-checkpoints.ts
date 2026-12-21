import type { WorkspaceState } from '../workspace'
import { matchingRound, type MatchPack } from './matching-engine'
import { object } from '../sanctuary'
export function matchingCheckpoint(s: WorkspaceState, p: MatchPack) {
  const saved = object(object(s.progress.workshopCheckpointsV1)['match:' + p.id]),
    raw = object(saved.answers)
  const history = Array.isArray(s.progress.manipulativePracticeV1)
    ? s.progress.manipulativePracticeV1.filter(
        (h): h is { id: string; correct: boolean } =>
          !!h &&
          typeof h === 'object' &&
          !Array.isArray(h) &&
          typeof h.id === 'string' &&
          typeof h.correct === 'boolean',
      )
    : []
  const order =
    Array.isArray(saved.order) &&
    saved.order.length &&
    new Set(saved.order).size === saved.order.length &&
    saved.order.every(id => p.items.some(i => i.id === id))
      ? (saved.order as string[])
      : null
  const items = order
    ? p.items.filter(i => order.includes(i.id))
    : Object.keys(raw).length
      ? p.items.filter(i => Object.hasOwn(raw, i.id) || p.items.indexOf(i) < p.targets.length)
      : matchingRound(p, history)
  const answers: Record<string, string> = {}
  for (const item of items) {
    const target = raw[item.id]
    if (typeof target === 'string' && p.targets.some(t => t.id === target)) answers[item.id] = target
  }
  return { answers, independent: saved.independent === true, items }
}
export function saveMatchingCheckpoint(
  s: WorkspaceState,
  p: MatchPack,
  answers: Record<string, string>,
  independent: boolean,
  order?: string[],
) {
  s.progress.workshopCheckpointsV1 = {
    ...object(s.progress.workshopCheckpointsV1),
    ['match:' + p.id]: { answers: { ...answers }, independent, ...(order ? { order } : {}) },
  }
}

import type { Activity } from './activity-engine'
import type { Decision } from './decision-engine'
export function readRound(s: WorkspaceState, key: string) {
  return object(object(s.progress.workshopCheckpointsV1)[key])
}
export function saveRound(s: WorkspaceState, key: string, round: import('../workspace').JsonObject) {
  s.progress.workshopCheckpointsV1 = { ...object(s.progress.workshopCheckpointsV1), [key]: round }
}
function restoreOrder<T extends { id: string }>(raw: unknown, bank: T[], fallback: T[]) {
  if (!Array.isArray(raw) || !raw.length || new Set(raw).size !== raw.length) return fallback
  const ordered = raw.map(id => bank.find(a => a.id === id))
  return ordered.every((a): a is T => !!a) ? ordered : fallback
}
export function tileCheckpoint(s: WorkspaceState, key: string, bank: Activity[], fallback: Activity[]) {
  const raw = readRound(s, key),
    ordered = restoreOrder(raw.order, bank, fallback)
  const cursor =
    typeof raw.cursor === 'number' && Number.isInteger(raw.cursor) && raw.cursor >= 0 && raw.cursor < ordered.length
      ? raw.cursor
      : 0
  const a = ordered[cursor],
    placed = Array.isArray(raw.placed)
      ? [
          ...new Set(
            raw.placed.filter((id): id is string => typeof id === 'string' && !!a?.tiles.some(t => t.id === id)),
          ),
        ]
      : []
  const checked = raw.checked === true && placed.length === a?.solution.length
  const transferChoice =
    checked &&
    raw.transferId === a?.id &&
    typeof raw.transferChoice === 'string' &&
    a?.transfer?.options.includes(raw.transferChoice)
      ? raw.transferChoice
      : ''
  return {
    ordered,
    cursor,
    placed,
    checked,
    transferChoice,
    transferChecked: !!transferChoice && raw.transferChecked === true,
    independent: raw.independent === true,
  }
}
export function decisionCheckpoint(s: WorkspaceState, key: string, bank: Decision[], fallback: Decision[]) {
  const raw = readRound(s, key),
    ordered = restoreOrder(raw.order, bank, fallback)
  const cursor =
    typeof raw.cursor === 'number' && Number.isInteger(raw.cursor) && raw.cursor >= 0 && raw.cursor <= ordered.length
      ? raw.cursor
      : 0
  const q = ordered[cursor],
    opened = Array.isArray(raw.opened)
      ? [
          ...new Set(
            raw.opened.filter(
              (i): i is number =>
                typeof i === 'number' && Number.isInteger(i) && i >= 0 && i < (q?.evidence?.length ?? 0),
            ),
          ),
        ]
      : []
  const choice = typeof raw.choice === 'string' && q?.options.includes(raw.choice) ? raw.choice : ''
  const checked = raw.checked === true && !!choice && opened.length === (q?.evidence?.length ?? 0)
  const applicationChoice =
    checked && typeof raw.applicationChoice === 'string' && q?.application?.options.includes(raw.applicationChoice)
      ? raw.applicationChoice
      : ''
  const score =
    typeof raw.score === 'number' && Number.isInteger(raw.score) && raw.score >= 0 && raw.score <= ordered.length
      ? raw.score
      : 0
  return {
    ordered,
    cursor,
    opened,
    choice,
    checked,
    applicationChoice,
    applicationChecked: checked && !!applicationChoice && raw.applicationChecked === true,
    score,
    independent: raw.independent === true,
  }
}
// End a workshop round: its saved place is cleared (answers already submitted stay recorded).
export function endWorkshopRound(s: WorkspaceState, key: string) {
  const all = { ...object(s.progress.workshopCheckpointsV1) }
  delete all[key]
  s.progress.workshopCheckpointsV1 = all
}

import type { WorkspaceState, JsonObject } from './workspace'

export type FocusSettings = {
  schemaVersion: 1
  focusMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  goal: string
  checklist: string[]
}
export const FOCUS_DEFAULTS: FocusSettings = {
  schemaVersion: 1,
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  goal: '',
  checklist: [],
}
export type FocusPhase = 'focus' | 'shortBreak' | 'longBreak'
const minutes = (v: unknown, fallback: number, max: number) =>
  typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= max ? v : fallback
export function readFocus(s: WorkspaceState): FocusSettings {
  const raw = s.extensions.focusV1
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.schemaVersion !== 1)
    return { ...FOCUS_DEFAULTS, checklist: [] }
  return {
    schemaVersion: 1,
    focusMinutes: minutes(raw.focusMinutes, 25, 120),
    shortBreakMinutes: minutes(raw.shortBreakMinutes, 5, 60),
    longBreakMinutes: minutes(raw.longBreakMinutes, 15, 60),
    goal: typeof raw.goal === 'string' ? raw.goal.slice(0, 200) : '',
    checklist: Array.isArray(raw.checklist)
      ? raw.checklist
          .filter((x): x is string => typeof x === 'string')
          .slice(0, 12)
          .map(x => x.slice(0, 120))
      : [],
  }
}
export function saveFocus(s: WorkspaceState, next: FocusSettings) {
  if (
    next.schemaVersion !== 1 ||
    !Number.isInteger(next.focusMinutes) ||
    next.focusMinutes < 1 ||
    next.focusMinutes > 120 ||
    !Number.isInteger(next.shortBreakMinutes) ||
    next.shortBreakMinutes < 1 ||
    next.shortBreakMinutes > 60 ||
    !Number.isInteger(next.longBreakMinutes) ||
    next.longBreakMinutes < 1 ||
    next.longBreakMinutes > 60 ||
    typeof next.goal !== 'string' ||
    next.goal.length > 200 ||
    !Array.isArray(next.checklist) ||
    next.checklist.length > 12 ||
    next.checklist.some(x => typeof x !== 'string' || x.length > 120)
  )
    throw Error('Invalid focus settings.')
  const raw = s.extensions.focusV1
  if (
    raw &&
    typeof raw === 'object' &&
    !Array.isArray(raw) &&
    typeof raw.schemaVersion === 'number' &&
    raw.schemaVersion > 1
  )
    throw Error('Focus settings require a newer app.')
  s.extensions.focusV1 = structuredClone(next) as unknown as JsonObject
}
export function duration(s: FocusSettings, p: FocusPhase) {
  return (p === 'focus' ? s.focusMinutes : p === 'shortBreak' ? s.shortBreakMinutes : s.longBreakMinutes) * 60_000
}
export type FocusClock = { phase: FocusPhase; remainingMs: number; deadline: number | null; finished: boolean }
export const makeClock = (s: FocusSettings, phase: FocusPhase = 'focus'): FocusClock => ({
  phase,
  remainingMs: duration(s, phase),
  deadline: null,
  finished: false,
})
export function tickClock(c: FocusClock, now: number): FocusClock {
  if (c.deadline === null) return c
  const remaining = Math.max(0, c.deadline - now)
  return { ...c, remainingMs: remaining, deadline: remaining === 0 ? null : c.deadline, finished: remaining === 0 }
}
export function startClock(c: FocusClock, now: number): FocusClock {
  if (c.deadline !== null || c.finished || c.remainingMs <= 0) return c
  return { ...c, deadline: now + c.remainingMs }
}
export function pauseClock(c: FocusClock, now: number): FocusClock {
  return { ...tickClock(c, now), deadline: null }
}
export function clockText(ms: number) {
  const sec = Math.ceil(Math.max(0, ms) / 1000)
  return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0')
}

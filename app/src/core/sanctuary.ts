import { guardianPresentation, normalizeGuardianIdentities, resolveGuardianType } from './guardian-identity'
import type { Json, JsonObject, WorkspaceState } from './workspace'
import { performCare } from './guardian-care'
export const object = (v: Json | undefined): JsonObject => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
const identities: Record<string, string> = {
  luna: 'velora',
  ember: 'cascade',
  nova: 'solstice',
  mallow: 'aurelia',
  velora: 'velora',
  cascade: 'cascade',
  solstice: 'solstice',
  aurelia: 'aurelia',
  vesper: 'vesper',
  briar: 'briar',
  prism: 'prism',
  rook: 'rook',
  zephyr: 'zephyr',
  solara: 'solara',
}
export const stages = ['New Bond', 'Apprentice', 'Guardian', 'Ascendant', 'Celestial'] as const
export function guardianView(id: string, raw: Json) {
  const p = object(raw),
    f = object(p.familiar)
  const presentation = guardianPresentation(id, p),
    canon = presentation.canon
  const saved = stages.findIndex(s => s.toLowerCase() === String(f.seenStage ?? '').toLowerCase())
  const xp = amount(p.studyXP)
  const level =
    typeof p.studyXP === 'number'
      ? Math.min(50, 1 + Math.floor(xp / 40))
      : typeof p.level === 'number' && p.level >= 1
        ? Math.min(50, Math.floor(p.level))
        : undefined
  const levelProgress = level === 50 ? 40 : xp % 40
  const derived = level === undefined ? -1 : level >= 12 ? 4 : level >= 8 ? 3 : level >= 5 ? 2 : level >= 3 ? 1 : 0
  const stage = stages[Math.max(saved, derived)]
  const slug = stage?.toLowerCase().replaceAll(' ', '-')
  return {
    id,
    ...presentation,
    stage,
    slug,
    level,
    levelProgress,
    bond: Number(p.bond ?? 0),
    xp: Number(p.studyXP ?? 0),
    accessory: typeof p.accessory === 'string' ? p.accessory : '',
    memories: Array.isArray(f.memories) ? f.memories.map(object) : [],
    motion: !!canon && ['velora', 'cascade', 'solstice', 'aurelia'].includes(canon) && !!slug,
  }
}
export function activeGuardian(state: WorkspaceState) {
  const old = object(object(object(state.extensions.legacyImportV1).fields).legacy)
  const id = String(state.sanctuary.activeGuardianId ?? old.activePetId ?? '')
  return Object.hasOwn(state.guardians, id) ? id : Object.keys(state.guardians)[0]
}
export function focusEgg(state: WorkspaceState) {
  const account = object(object(object(state.extensions.legacyImportV1).fields).majickAccount)
  const id = String(state.sanctuary.focusEggId ?? object(account.guardianIncubator).focusEggId ?? '')
  return Object.hasOwn(state.eggs, id) ? id : Object.keys(state.eggs)[0]
}
export function selectGuardian(state: WorkspaceState, id: string) {
  if (!Object.hasOwn(state.guardians, id)) throw Error('Unknown Guardian')
  state.sanctuary.activeGuardianId = id
}
export function selectEgg(state: WorkspaceState, id: string) {
  if (!Object.hasOwn(state.eggs, id)) throw Error('Unknown egg')
  state.sanctuary.focusEggId = id
}

const amount = (v: Json | undefined) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : 0)
export function eggReady(raw: Json) {
  const e = object(raw)
  return amount(e.goal) > 0 && amount(e.progress) >= amount(e.goal)
}
// Two-day hatching (owner rule, 2026-12-08): an egg's moonlight must come from at least two study days in a row,
// so an egg cannot go from new to hatched in one sitting. Each egg keeps only its last two moonlight days.
// Eggs that were already full before this rule (no moonDays recorded) hatch as before.
const localDayKey = (now: number) => {
  const d = new Date(now)
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}
const dayIndex = (key: unknown) => {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return NaN
  const [y, m, d] = key.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / 86400000
}
export function noteMoonlightDay(egg: JsonObject, now = Date.now()) {
  if (!Number.isFinite(now)) return
  const day = localDayKey(now),
    days = Array.isArray(egg.moonDays) ? egg.moonDays.filter((d): d is string => typeof d === 'string') : []
  if (days.at(-1) !== day) days.push(day)
  egg.moonDays = days.slice(-2)
}
export function moonlightSpansTwoDays(raw: Json) {
  const e = object(raw)
  if (!Array.isArray(e.moonDays)) return true
  const [a, b] = e.moonDays.slice(-2)
  return dayIndex(b) - dayIndex(a) === 1
}
export const eggHatchable = (raw: Json) => eggReady(raw) && moonlightSpansTwoDays(raw)
// Full but filled in one sitting: studying on the next day settles its moonlight so it can hatch.
export const eggSettling = (raw: Json) => eggReady(raw) && !moonlightSpansTwoDays(raw)
export function settleFocusedEgg(state: WorkspaceState, now = Date.now()) {
  const id = focusEgg(state)
  if (!id) return
  const e = object(state.eggs[id])
  if (eggSettling(e)) noteMoonlightDay(e, now)
}
// Called only inside the existing first-correct receipt transaction.
export function growFromStudy(state: WorkspaceState, hard: boolean, now = Date.now()) {
  const active = activeGuardian(state)
  const messages: string[] = []
  for (const [id, raw] of Object.entries(state.guardians)) {
    const p = object(raw)
    if (!Object.keys(p).length) continue
    const gain = id === active ? (hard ? 15 : 10) : hard ? 5 : 3
    p.studyXP = amount(p.studyXP) + gain
    p.totalStudyXP = Math.max(amount(p.totalStudyXP), amount(p.studyXP))
    const bond = id === active ? (hard ? 4 : 3) : 1
    p.bond = amount(p.bond) + bond
    p.lastGain = gain
    if (id === active) messages.push(guardianPresentation(id, p).name + ' +' + gain + ' study XP · +' + bond + ' bond')
  }
  const id = focusEgg(state)
  if (id) {
    const e = object(state.eggs[id]),
      goal = amount(e.goal),
      before = amount(e.progress)
    if (goal > before && goal > 0) {
      e.progress = Math.min(goal, before + (hard ? 3 : 2))
      noteMoonlightDay(e, now)
      messages.push(
        '+' +
          (amount(e.progress) - before) +
          ' moonlight' +
          (eggHatchable(e)
            ? ' · Egg ready to reveal!'
            : eggReady(e)
              ? ' · Egg full! Study again tomorrow to settle its moonlight.'
              : ''),
      )
    }
  }
  state.sanctuary.lastStudyGrowth = messages
}
export function hatchGuardian(state: WorkspaceState, id: string) {
  const raw = state.eggs[id]
  if (!raw || !eggReady(raw)) throw Error('This egg is not ready.')
  if (!moonlightSpansTwoDays(raw))
    throw Error('This egg needs moonlight from two study days in a row. Study again tomorrow.')
  const egg = object(raw),
    type = resolveGuardianType(egg),
    canon = identities[type ?? '']
  if (!type || !canon) throw Error('Approved Guardian identity is unavailable.')
  const completed = object(state.sanctuary.completedHatches)
  const prior = object(object(object(object(state.extensions.legacyImportV1).fields).majickAccount).guardianIncubator)
  if (
    Object.hasOwn(completed, id) ||
    Object.hasOwn(object(prior.completed), id) ||
    Object.values(state.guardians).some(p => object(p).sourceEggId === id)
  )
    throw Error('This egg already has a Guardian.')
  const petId = 'hatch:' + id
  if (Object.hasOwn(state.guardians, petId)) throw Error('Guardian ID already exists.')
  normalizeGuardianIdentities(state)
  state.guardians[petId] = {
    id: petId,
    type,
    name: canon[0].toUpperCase() + canon.slice(1),
    level: 1,
    bond: 0,
    studyXP: 0,
    totalStudyXP: 0,
    hatched: true,
    sourceEggId: id,
    familiar: { seenStage: 'New Bond' },
  }
  normalizeGuardianIdentities(state)
  completed[id] = petId
  state.sanctuary.completedHatches = completed
  delete state.eggs[id]
  state.sanctuary.focusEggId = Object.keys(state.eggs)[0] ?? null
  selectGuardian(state, petId)
}
// Kept for existing callers; the full care system lives in guardian-care.ts.
export function careAffection(state: WorkspaceState, id: string, now: number) {
  performCare(state, id, 'affection', now)
}

// First independent miss only; caller owns the persistent receipt and transaction.
export function growFromEffort(state: WorkspaceState) {
  const active = activeGuardian(state),
    messages: string[] = []
  for (const [id, raw] of Object.entries(state.guardians)) {
    const p = object(raw)
    if (!Object.keys(p).length) continue
    const gain = id === active ? 3 : 1
    p.studyXP = amount(p.studyXP) + gain
    p.totalStudyXP = Math.max(amount(p.totalStudyXP), amount(p.studyXP))
    if (id === active) {
      p.bond = amount(p.bond) + 1
      messages.push(
        guardianPresentation(id, p).name + ' +3 study XP · +1 bond for effort. Review the explanation and try again.',
      )
    }
    p.lastGain = gain
  }
  state.sanctuary.lastStudyGrowth = messages
}

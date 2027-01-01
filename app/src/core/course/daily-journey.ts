// Scholar's daily journey is planning metadata. It neither grades a course nor
// invents evidence, changes the reward economy, or writes on a read.
import { courses, type Course } from '../courses'
import { rewardDay } from '../egg-fragments'
import { promptKey } from '../games/rotation'
import { realmGames, type RealmKind } from '../games/realm-content'
import type { JsonObject, WorkspaceState } from '../workspace'
import { assessmentEligible, belongsToLesson, type CourseQuestion } from './content'
import { readCourseLifecycle } from './lifecycle'
import { readPackCatalog } from './pack-catalog'
import { createPrivateLearningRuntime } from './private-learning-runtime'
import {
  academicRotation,
  assessmentFocus,
  assessmentReason,
  isPendingAssessment,
  urgentAssessment,
  type AssessmentFocus,
} from './academic-focus'
import { knowledgeBridgeReport, knowledgeBridgeCatalog } from './knowledge-bridges'
import { readRecord } from '../pa-rehearsal'

export const journeyKey = 'dailyScholarJourneyV2'
const legacyJourneyKey = 'dailyScholarJourneyV1'
export const journeyBudgets = [10, 15, 20, 30, 45, 60, 90] as const
export type JourneyBudget = (typeof journeyBudgets)[number]
type Kind = 'memory' | 'repair' | 'fresh' | 'transfer' | 'game' | 'rehearsal' | 'retention' | 'pa-prep'
export type Quest = {
  id: string
  course: string
  kind: Kind
  title: string
  reason: string
  minutes: number
  targets: string[]
  game?: RealmKind
  lesson?: string
  /** Optional reviewed connection ID, only for a destination transfer task. */
  bridge?: string
  started?: { at: number; attempts: number; gameClock: number; targets: string[] }
}
export type Journey = { day: string; scope: string; budget: JourneyBudget; quests: Quest[] }
type Shelf = { plans: Record<string, Journey>; restDays: Record<string, boolean> }
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const natural = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0
const kinds: Kind[] = ['memory', 'repair', 'fresh', 'transfer', 'game', 'rehearsal', 'retention', 'pa-prep']
const strings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length <= 30 && v.every(x => typeof x === 'string' && x.length > 0 && x.length <= 300)
const courseId = (v: unknown): v is string => typeof v === 'string' && /^[A-Z][A-Z0-9]{2,15}$/.test(v)
const dayId = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
const validScope = (v: unknown): v is string => v === 'active' || courseId(v)
const validBudget = (v: unknown): v is JourneyBudget => journeyBudgets.some(b => b === v)
const realmKind = (v: unknown): v is RealmKind => realmGames.some(g => g.id === v)
export const journeyPlanId = (day: string, scope: string) => day + ':' + scope
/** A version-1 knowledge-bridge id with its legacy "D669" endpoints renamed to D668 (the same concept ids). */
function legacyBridgeId(id: string) {
  try {
    const ends = JSON.parse(id) as unknown
    if (!Array.isArray(ends) || ends.length !== 2 || !ends.every(e => typeof e === 'string')) return id
    return JSON.stringify(
      ends
        .map(e => {
          const [course, concept] = JSON.parse(e) as [string, string]
          return JSON.stringify([course === 'D669' ? 'D668' : course, concept])
        })
        .sort(),
    )
  } catch {
    return id
  }
}
export function readJourneys(state: WorkspaceState): Shelf {
  const legacy = state.settings[journeyKey] === undefined
  const raw = legacy ? state.settings[legacyJourneyKey] : state.settings[journeyKey]
  if (raw === undefined) return { plans: {}, restDays: {} }
  const bad = () => {
    throw Error('Saved study plans are unreadable. Preserve your Archive; no plans have been changed.')
  }
  if (!object(raw) || !object(raw.plans) || !object(raw.restDays)) return bad()
  for (const [day, value] of Object.entries(raw.restDays)) if (!dayId(day) || typeof value !== 'boolean') return bad()
  for (const [id, p] of Object.entries(raw.plans)) {
    if (
      !object(p) ||
      !dayId(p.day) ||
      !validScope(p.scope) ||
      id !== journeyPlanId(p.day, p.scope) ||
      !validBudget(p.budget) ||
      !Array.isArray(p.quests) ||
      p.quests.length < 1 ||
      p.quests.length > 18
    )
      return bad()
    const seen = new Set<string>()
    let minutes = 0
    for (const q of p.quests) {
      if (
        !object(q) ||
        !courseId(q.course) ||
        (p.scope !== 'active' && q.course !== p.scope) ||
        !kinds.includes(q.kind as Kind) ||
        typeof q.id !== 'string' ||
        seen.has(q.id) ||
        typeof q.title !== 'string' ||
        typeof q.reason !== 'string' ||
        !natural(q.minutes) ||
        q.minutes < 1 ||
        !strings(q.targets) ||
        (q.kind === 'game' ? !realmKind(q.game) || typeof q.lesson !== 'string' : q.targets.length < 1) ||
        (q.kind === 'memory' || q.kind === 'rehearsal' ? q.targets.length !== 1 : false) ||
        (q.bridge !== undefined &&
          (q.kind !== 'transfer' || typeof q.bridge !== 'string' || !q.bridge || q.bridge.length > 1000)) ||
        (q.started !== undefined &&
          (!object(q.started) ||
            !natural(q.started.at) ||
            !natural(q.started.attempts) ||
            !natural(q.started.gameClock) ||
            !strings(q.started.targets) ||
            !q.started.targets.length))
      )
        return bad()
      seen.add(q.id)
      minutes += q.minutes
    }
    if (minutes > p.budget) return bad()
  }
  if (!legacy) return raw as unknown as Shelf
  const shelf = structuredClone(raw) as unknown as Shelf
  const plans: Record<string, Journey> = {}
  for (const plan of Object.values(shelf.plans)) {
    if (plan.scope === 'D669') plan.scope = 'D668'
    for (const quest of plan.quests) {
      if (quest.course === 'D669') {
        quest.course = 'D668'
        quest.id = quest.id.replace(/^D669:/, 'D668:')
      }
      // A transfer quest keeps the id of its knowledge bridge; version 1 bridges named the D668 bank "D669".
      if (quest.bridge) quest.bridge = legacyBridgeId(quest.bridge)
    }
    const id = journeyPlanId(plan.day, plan.scope)
    if (plans[id]) return bad()
    plans[id] = plan
  }
  return { ...shelf, plans }
}
function save(state: WorkspaceState, shelf: Shelf) {
  state.settings[journeyKey] = shelf as unknown as JsonObject
}
export function setJourneyRest(state: WorkspaceState, rest: boolean, now = Date.now()) {
  const shelf = readJourneys(state)
  save(state, { ...shelf, restDays: { ...shelf.restDays, [rewardDay(now)]: rest } })
}
export function journeyCourses(state: WorkspaceState) {
  const lifecycle = readCourseLifecycle(state)
  const catalog = readPackCatalog(state)
  const available: Course<string>[] = [...courses]
  for (const pack of catalog.packs.values()) {
    const existing = available.findIndex(c => c.id === pack.id)
    if (existing >= 0 && !available[existing].awaitingMaterials) continue
    const runtime = createPrivateLearningRuntime(pack).runtime
    if (runtime) {
      if (existing >= 0) available[existing] = runtime
      else available.push(runtime)
    }
  }
  return { lifecycle, available }
}
function eligibleCourse(state: WorkspaceState, scope: string, id: string, now: number) {
  const { lifecycle, available } = journeyCourses(state)
  if (lifecycle.issue) throw Error(lifecycle.issue)
  const entry = lifecycle.entries.find(e => e.id === id)
  const course = available.find(c => c.id === id)
  const rotation = scope === 'active' ? academicRotation(state, now) : undefined
  if (rotation?.issue) throw Error(rotation.issue)
  if (!entry || !course || (scope === 'active' ? !rotation?.active.has(id) : scope !== id))
    throw Error('This course is no longer part of this study plan.')
  return course
}

type Candidate = Quest & { rank: number; evidenceRank: number; order: number; urgency: number }
function candidates(
  course: Course<string>,
  state: WorkspaceState,
  now: number,
  assessments: AssessmentFocus[],
  bridgeCatalog: ReturnType<typeof knowledgeBridgeCatalog>,
): Candidate[] {
  const pending = assessments.filter(isPendingAssessment)
  const next = pending[0]
  const pa = pending.find(a => a.kind === 'PA')
  const oa = pending.find(a => a.kind === 'OA')
  const targetAssessment = (kind: Kind) =>
    kind === 'memory' ? next : kind === 'rehearsal' || kind === 'pa-prep' ? pa : (oa ?? next)
  const urgencyFor = (kind: Kind) => {
    const target = targetAssessment(kind)
    return target?.status === 'retry needed' ? -1 : Math.max(0, target?.days ?? Infinity)
  }
  const priority = (kind: Kind, rank: number) =>
    // Due recall remains urgent. PA and OA share the same assessment priority
    // band, so the earlier real deadline wins; within a deadline prefer gaps.
    ((kind === 'rehearsal' || kind === 'pa-prep') && pa && urgentAssessment(pa)) ||
    (oa && urgentAssessment(oa) && ['repair', 'transfer', 'fresh'].includes(kind))
      ? 0.25
      : rank
  const context = (kind: Kind) => {
    const target = targetAssessment(kind)
    return target ? ' · ' + assessmentReason(target) : ''
  }

  const study = course.study.studyFrom(state.progress)
  if (course.study.examInProgress(study)) return []
  const unfinished = !!study.session && study.session.index < study.session.ids.length
  const history = course.tools.adaptive.adaptiveEvidence(study, now)
  const pool = course.tools.adaptive.adaptivePool.filter(assessmentEligible)
  const seen = new Set(
    study.attempts.flatMap(a => {
      const q = course.content.byId.get(a.question)
      return q ? [promptKey(q)] : []
    }),
  )
  for (const key of course.gameLearning?.gameExposure(state) ?? []) seen.add(key)
  const chosen = new Set<string>()
  const chosenPrompts = new Set<string>()
  const items: Candidate[] = []
  const add = (
    kind: Kind,
    title: string,
    reason: string,
    bank: CourseQuestion[],
    rank: number,
    minutes: number,
    order = 0,
    bridge?: string,
  ) => {
    const targets: string[] = []
    for (const q of bank) {
      if (chosen.has(q.id) || chosenPrompts.has(promptKey(q))) continue
      if (targets.length >= (kind === 'memory' ? 1 : 3)) break
      chosen.add(q.id)
      chosenPrompts.add(promptKey(q))
      targets.push(q.id)
    }
    if (!targets.length) return
    items.push({
      id: course.id + ':' + kind + ':' + targets[0],
      course: course.id,
      kind,
      title,
      reason: reason + context(kind),
      targets,
      ...(bridge ? { bridge } : {}),
      rank: priority(kind, rank),
      evidenceRank: rank,
      urgency: urgencyFor(kind),
      order,
      minutes,
    })
  }
  const due = course.tools.memoryVault.memoryVault(state, now).due[0]
  if (due)
    add(
      'memory',
      'Memory Vault review',
      due.lastReviewed === null ? 'Recall suggested by your learning evidence.' : 'A scheduled recall card is due.',
      [due.question],
      0,
      5,
      due.due,
    )
  const gamePlan = course.gameLearning?.plan(state, now)
  const gameGaps = new Set(
    gamePlan?.formative.items.filter(x => x.result === 'miss' || x.result === 'repair').map(x => x.question.id),
  )
  const missed = pool
    .filter(q => history.get(q.id)?.correct === false || gameGaps.has(q.id))
    .sort((a, b) => (history.get(b.id)?.misses ?? 0) - (history.get(a.id)?.misses ?? 0) || a.id.localeCompare(b.id))
  if (!unfinished)
    add('repair', 'Targeted independent practice', 'Recheck actual missed or repaired responses.', missed, 1, 10)
  if (!unfinished) {
    const profile = course.content.conceptLearningProfile(study.attempts, now, course.gameLearning?.gameExposure(state))
    const delayed = profile.rows.filter(r => r.dueFresh).flatMap(r => r.unseenQuestions.slice(0, 1))
    add(
      'transfer',
      'Delayed concept application',
      'Use a different recorded-unseen scenario after the retention interval.',
      delayed.filter(q => !seen.has(promptKey(q))),
      0.75,
      10,
    )
    const dueStudy = pool
      .filter(q => {
        const h = history.get(q.id)
        return h?.correct && h.due !== null && h.due <= now
      })
      .sort((a, b) => (history.get(a.id)?.due ?? 0) - (history.get(b.id)?.due ?? 0) || a.id.localeCompare(b.id))
    add(
      'retention',
      'Spaced retrieval practice',
      'Independent answers have reached their review date. Recheck the knowledge without claiming fresh exposure.',
      dueStudy,
      1,
      10,
    )
    // Only reviewed links with actual earlier evidence can influence new-course
    // practice. The destination still requires its own independent answer.
    const bridge = knowledgeBridgeReport(state, course.id, now, bridgeCatalog).rows.find(
      r =>
        r.enabled &&
        r.fresh.length &&
        (r.prior.correct > 0 || r.prior.gaps > 0) &&
        (r.local.correct < 2 || r.local.gaps > 0 || !r.local.retained),
    )
    if (bridge)
      add(
        'transfer',
        'Apply related course knowledge: ' + bridge.destination.title,
        'Reviewed link from ' + bridge.from.course + '; prior evidence informs practice, not destination mastery.',
        bridge.fresh,
        2,
        10,
        0,
        bridge.id,
      )
  }
  const transfer = gamePlan?.focuses.find(f => f.fresh.some(q => !seen.has(promptKey(q))))
  if (transfer && !unfinished)
    add(
      'transfer',
      'Apply a game concept independently',
      transfer.reason,
      transfer.fresh.filter(q => !seen.has(promptKey(q)) && course.content.byId.has(q.id)),
      2,
      10,
    )
  const fresh = pool.filter(q => !seen.has(promptKey(q)))
  // Keep an objective together rather than mixing unrelated lessons in a short quest.
  const first = fresh.find(q => !chosen.has(q.id))
  if (first && !unfinished) {
    const lesson = course.content.sections.flatMap(s => s.lessons).find(l => belongsToLesson(first, l))
    add(
      'fresh',
      lesson ? 'New practice: ' + lesson.title : 'New independent practice',
      'At planning time, these questions had no recorded study or tracked game exposure.',
      [
        first,
        ...fresh.filter(q => q.id !== first.id && (lesson ? belongsToLesson(q, lesson) : q.section === first.section)),
      ],
      3,
      10,
    )
  }
  const adapter = course.classicSession
  if (adapter) {
    const saved = adapter.engine.gamesFrom(state)
    // A real compatible lesson bank, not a manufactured game. Avoid replacing
    // an unfinished round (including a guided one) when planning a new quest.
    const game = realmGames
      .flatMap(g => adapter.material.lessons.map(l => ({ g, l })))
      .find(({ g, l }) => {
        const bank = adapter.material.bankFor(g.id, l.id)
        return (
          bank.available &&
          (!saved.rounds[g.id] || saved.rounds[g.id].complete) &&
          bank.ids.some(id => !seen.has(promptKey(adapter.questions.get(id)!)) || gameGaps.has(id))
        )
      })
    if (game)
      items.push({
        id: course.id + ':game:' + game.g.id + ':' + game.l.id,
        course: course.id,
        kind: 'game',
        title: game.g.title + ': ' + game.l.title,
        reason: 'Practice an approved lesson through an existing game.' + context('game'),
        minutes: 10,
        targets: [],
        game: game.g.id,
        lesson: game.l.id,
        rank: priority('game', 4),
        evidenceRank: 4,
        urgency: urgencyFor('game'),
        order: 0,
      })
  }
  const rehearsal = course.privateRehearsal?.report(state)
  const step =
    !rehearsal?.unreadable &&
    (rehearsal?.items.find(s => s.result === 'miss') ?? rehearsal?.items.find(s => s.result === 'unseen'))
  if (step && pa)
    items.push({
      id: course.id + ':rehearsal:' + step.id,
      course: course.id,
      kind: 'rehearsal',
      title: 'Performance rehearsal',
      reason:
        (step.result === 'miss'
          ? 'Repair a recorded rehearsal gap; the correction is supported practice, not a new first decision.'
          : 'Practice an uncoached decision linked to your course criteria.') + context('rehearsal'),
      minutes: 10,
      targets: [step.id],
      rank: priority('rehearsal', step.result === 'miss' ? 1 : course.assessment === 'PA' ? 2 : 4),
      evidenceRank: step.result === 'miss' ? 1 : course.assessment === 'PA' ? 2 : 4,
      urgency: urgencyFor('rehearsal'),
      order: 0,
    })
  if (pa && course.rehearsal && !unfinished) {
    const tracks = [course.rehearsal, ...(course.rehearsal.practiceTracks ?? [])]
    const readable = tracks.filter(t => !readRecord(t, state.progress).unreadable)
    if (readable.length)
      items.push({
        id: course.id + ':pa-prep:' + course.rehearsal.key,
        course: course.id,
        kind: 'pa-prep',
        title: 'PA teaching rehearsal',
        reason:
          'Practice an existing teaching scenario; first decisions, coaching and repairs remain separate.' +
          context('pa-prep'),
        minutes: 10,
        targets: readable.map(t => t.key),
        rank: priority('pa-prep', 2),
        evidenceRank: 2,
        urgency: urgencyFor('pa-prep'),
        order: 0,
      })
  }
  return items
}
export function previewJourney(state: WorkspaceState, scope: string, budget: JourneyBudget, now = Date.now()): Journey {
  if (!validScope(scope) || !validBudget(budget)) throw Error('Select a valid study scope and time.')
  const { lifecycle, available } = journeyCourses(state)
  if (lifecycle.issue) throw Error(lifecycle.issue)
  const rotation = academicRotation(state, now)
  if (scope === 'active' && rotation.issue) throw Error(rotation.issue)
  const ids = scope === 'active' ? rotation.active : new Set([scope])
  const catalog = knowledgeBridgeCatalog(state)
  const all = available
    .filter(c => ids.has(c.id))
    .flatMap(c =>
      candidates(
        c,
        state,
        now,
        assessmentFocus(
          scope === 'active' ? rotation.rows.find(r => r.row.code === c.id)?.row : undefined,
          c,
          rotation.today,
        ),
        catalog,
      ),
    )
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        a.urgency - b.urgency ||
        a.evidenceRank - b.evidenceRank ||
        a.order - b.order ||
        a.id.localeCompare(b.id),
    )
  const quests: Quest[] = []
  let remaining = budget
  // Spread work across courses ahead of a second task in the same priority band.
  while (all.length) {
    all.sort(
      (a, b) =>
        a.rank - b.rank ||
        a.urgency - b.urgency ||
        a.evidenceRank - b.evidenceRank ||
        quests.filter(q => q.course === a.course).length - quests.filter(q => q.course === b.course).length ||
        a.order - b.order ||
        a.id.localeCompare(b.id),
    )
    const { rank: _rank, evidenceRank: _evidenceRank, order: _order, urgency: _urgency, ...q } = all.shift()!
    if (q.minutes > remaining) continue
    quests.push(q)
    remaining -= q.minutes
  }
  return { day: rewardDay(now), scope, budget, quests }
}
export function createJourney(state: WorkspaceState, scope: string, budget: JourneyBudget, now = Date.now()) {
  const shelf = readJourneys(state),
    id = journeyPlanId(rewardDay(now), scope)
  if (shelf.plans[id]) throw Error('Today’s plan is already saved.')
  const plan = previewJourney(state, scope, budget, now)
  if (!plan.quests.length) throw Error('No compatible study task is available.')
  save(state, { ...shelf, plans: { ...shelf.plans, [id]: plan } })
  return plan
}

/** Refresh a saved plan only before any quest has launched. Existing activity
 * checkpoints, evidence and rewards are never replaced. */
export function refreshJourney(state: WorkspaceState, scope: string, now = Date.now()) {
  const shelf = readJourneys(state),
    id = journeyPlanId(rewardDay(now), scope)
  const saved = shelf.plans[id]
  if (!saved || shelf.restDays[saved.day]) throw Error('Resume today’s saved plan first.')
  if (saved.quests.some(q => q.started)) throw Error('This plan has already started. Its checkpoints are protected.')
  const plan = previewJourney(state, scope, saved.budget, now)
  if (!plan.quests.length) throw Error('No compatible study task is available; your saved plan is unchanged.')
  save(state, { ...shelf, plans: { ...shelf.plans, [id]: plan } })
  return plan
}

export type QuestResult = {
  status: 'ready' | 'started' | 'practiced' | 'gap' | 'supported' | 'excluded' | 'unavailable'
  detail: string
}
export function questResult(state: WorkspaceState, plan: Journey, q: Quest, now = Date.now()): QuestResult {
  let course: Course<string>
  try {
    course = eligibleCourse(state, plan.scope, q.course, now)
  } catch {
    return { status: 'excluded', detail: 'Outside your current study rotation. No penalty.' }
  }
  if (plan.scope === 'active' && (q.kind === 'rehearsal' || q.kind === 'pa-prep')) {
    const rotation = academicRotation(state, now)
    if (
      rotation.mode === 'term' &&
      !rotation.rows
        .find(r => r.row.code === q.course)
        ?.assessments.some(a => a.kind === 'PA' && isPendingAssessment(a))
    )
      return { status: 'excluded', detail: 'PA preparation is no longer assigned. No penalty.' }
  }
  if (!q.started && q.bridge) {
    const link = knowledgeBridgeReport(state, q.course, now).rows.find(r => r.id === q.bridge && r.enabled)
    if (!link || !q.targets.every(id => link.fresh.some(item => item.id === id)))
      return {
        status: 'unavailable',
        detail: 'The reviewed link or fresh practice has changed. Use current study suggestions; no credit is lost.',
      }
  }
  if (!q.started) return { status: 'ready', detail: 'Not started' }
  const start = q.started
  if (q.kind === 'memory') {
    const card = course.tools.memoryVault.readMemoryVault(state).cards[q.targets[0]]
    if (card && card.lastReviewed >= start.at && card.lastReviewed <= now)
      return {
        status: card.box > 1 ? 'practiced' : 'gap',
        detail: card.box > 1 ? 'Recall reviewed correctly' : 'Recall reviewed; practice again when due',
      }
  } else if (q.kind === 'game') {
    const adapter = course.classicSession
    const ledger = q.game && adapter?.engine.gamesFrom(state).practice?.byGame[q.game]
    const rows = start.targets.flatMap(id => {
      const latest = ledger && ledger[id]?.latest
      return latest && latest.order > start.gameClock && latest.at !== null && latest.at >= start.at && latest.at <= now
        ? [latest]
        : []
    })
    if (rows.some(r => r.result === 'miss'))
      return { status: 'gap', detail: 'Independent game response saved; review the gap' }
    if (rows.some(r => r.result === 'correct'))
      return { status: 'practiced', detail: 'Independent game response saved' }
    if (rows.some(r => r.result === 'repair'))
      return { status: 'supported', detail: 'Game repair saved; not independent mastery' }
  } else if (q.kind === 'rehearsal') {
    try {
      const entry = course.privateRehearsal?.read(state)[q.targets[0]]
      const step = course.privateRehearsal?.scenarios.flatMap(s => s.steps).find(s => s.id === q.targets[0])
      if (
        entry?.first &&
        entry.latest &&
        step &&
        entry.first.at < start.at &&
        entry.latest.at > start.at &&
        entry.latest.at <= now
      )
        return entry.latest.choice === step.answer
          ? { status: 'supported', detail: 'Rehearsal repair saved; not a new independent first response.' }
          : { status: 'gap', detail: 'Rehearsal gap remains; review the feedback.' }
      if (entry?.first && step && entry.first.at >= start.at && entry.first.at <= now)
        return !entry.independentFirst
          ? { status: 'supported', detail: 'Coached response saved; not independent mastery' }
          : entry.first.choice === step.answer
            ? { status: 'practiced', detail: 'Independent first decision saved' }
            : { status: 'gap', detail: 'Independent first decision saved; review the gap' }
    } catch {
      return { status: 'unavailable', detail: 'Rehearsal evidence needs recovery.' }
    }
  } else if (q.kind === 'pa-prep') {
    const rehearsal = course.rehearsal
    if (!rehearsal) return { status: 'unavailable', detail: 'Rehearsal material is unavailable.' }
    const witnessed: { key: string; at: number; guided: boolean; correct: boolean }[] = []
    for (const track of [rehearsal, ...(rehearsal.practiceTracks ?? [])].filter(t => start.targets.includes(t.key))) {
      const record = readRecord(track, state.progress)
      if (record.unreadable) continue
      for (const session of [...record.history, ...(record.current ? [record.current] : [])]) {
        for (const a of session.attempts) {
          const step = track.steps(session.word)[a.step],
            at = Date.parse(a.at)
          if (
            !step ||
            a.word !== session.word ||
            a.mode !== session.mode ||
            !Number.isFinite(at) ||
            at > now ||
            !Number.isInteger(a.choice) ||
            a.choice < 0 ||
            a.choice >= step.options.length
          )
            continue
          witnessed.push({
            key: JSON.stringify([track.key, a.word, a.step]),
            at,
            guided: a.mode === 'guided',
            correct: a.choice === step.answer,
          })
        }
      }
    }
    const first = witnessed.filter(a => a.at > start.at).sort((a, b) => a.at - b.at)[0]
    if (first) {
      const prior = witnessed.some(a => a.key === first.key && a.at <= start.at)
      return first.guided || prior
        ? { status: 'supported', detail: 'Rehearsal practice saved (guided or previously encountered decision).' }
        : first.correct
          ? { status: 'practiced', detail: 'Independent rehearsal decision saved; not an official PA result.' }
          : { status: 'gap', detail: 'Independent rehearsal gap saved; practice the correction.' }
    }
  } else {
    const first = new Map<string, boolean>()
    const study = course.study.studyFrom(state.progress)
    for (const a of study.attempts.slice(start.attempts)) {
      const question = course.content.byId.get(a.question)
      const at = a.at ? Date.parse(a.at) : NaN
      if (
        a.mode !== 'independent' ||
        !question ||
        !start.targets.includes(a.question) ||
        !question.options.includes(a.chosen) ||
        at < start.at ||
        at > now ||
        !Number.isFinite(at) ||
        first.has(a.question)
      )
        continue
      first.set(a.question, a.chosen === question.answer)
    }
    if (first.size === start.targets.length)
      return {
        status: [...first.values()].every(Boolean) ? 'practiced' : 'gap',
        detail: [...first.values()].filter(Boolean).length + '/' + first.size + ' independent first answers correct',
      }
    if (first.size)
      return { status: 'started', detail: first.size + '/' + start.targets.length + ' independent answers saved' }
  }
  return { status: 'started', detail: 'No qualifying response saved yet' }
}

export type QuestLaunch = { course: string; kind: Kind; target?: string; game?: RealmKind; scenario?: string }
/** Invoke only inside a revision-checked workspace transaction after an explicit click.
 * No XP/bonus receipt or academic result is created by launching or planning. */
export function launchQuest(state: WorkspaceState, scope: string, id: string, now = Date.now()): QuestLaunch {
  const shelf = readJourneys(state),
    plan = shelf.plans[journeyPlanId(rewardDay(now), scope)]
  const q = plan?.quests.find(x => x.id === id)
  if (!plan || !q || shelf.restDays[plan.day]) throw Error('Resume today’s study plan first.')
  const course = eligibleCourse(state, scope, q.course, now)
  const study = course.study.studyFrom(state.progress)
  if (course.study.examInProgress(study)) throw Error('Finish your saved exam first.')
  const result = questResult(state, plan, q, now)
  if (['practiced', 'gap', 'supported', 'unavailable', 'excluded'].includes(result.status))
    throw Error('This quest is no longer awaiting an answer.')
  const launch: QuestLaunch = { course: q.course, kind: q.kind }
  let gameClock = 0,
    targets = q.targets
  if (q.kind === 'memory') {
    if (!course.tools.memoryVault.memoryVault(state, now).due.some(c => c.question.id === q.targets[0]))
      throw Error('This recall card is no longer due.')
    launch.target = q.targets[0]
  } else if (q.kind === 'game') {
    const a = course.classicSession
    if (!a || !q.game || !q.lesson) throw Error('Game material is unavailable.')
    const before = a.engine.gamesFrom(state),
      round = before.rounds[q.game]
    const bank = a.material.bankFor(q.game, q.lesson)
    if (!bank.available) throw Error('This game bank is unavailable.')
    if (round && !round.complete) {
      if (
        round.guided ||
        !round.slots.every(s => bank.ids.includes(s.id)) ||
        (q.started && !round.slots.some(s => q.started!.targets.includes(s.id)))
      )
        throw Error('Finish the other saved round first.')
    } else {
      if (q.started) throw Error('The saved game round has ended. Review the game’s evidence in the Observatory.')
      a.start(state, q.game, q.lesson)
    }
    const current = a.engine.gamesFrom(state)
    targets = [...new Set(current.rounds[q.game].slots.map(s => s.id))]
    gameClock = before.practice?.clock ?? 0
    launch.game = q.game
  } else if (q.kind === 'rehearsal') {
    const r = course.privateRehearsal
    const scenario = r?.scenarios.find(s => s.steps.some(step => step.id === q.targets[0]))
    const step = scenario?.steps.find(s => s.id === q.targets[0])
    if (!r || !scenario || !step || r.read(state)[step.id]?.latest?.choice === step.answer)
      throw Error('The rehearsal decision is unavailable.')
    launch.target = q.targets[0]
    launch.scenario = scenario.id
  } else if (q.kind === 'pa-prep') {
    const track = course.rehearsal
    if (
      !track ||
      ![track, ...(track.practiceTracks ?? [])].some(
        t => q.targets.includes(t.key) && !readRecord(t, state.progress).unreadable,
      )
    )
      throw Error('The rehearsal material is unavailable.')
    if (study.session && study.session.index < study.session.ids.length)
      throw Error('Finish the saved study session first.')
  } else {
    const bank = q.targets.map(id => course.content.byId.get(id))
    if (bank.some(x => !x || !assessmentEligible(x))) throw Error('Approved practice is unavailable.')
    if (study.session && study.session.index < study.session.ids.length) {
      if (!q.started || study.session.mode !== 'independent' || !study.session.ids.every(x => q.targets.includes(x)))
        throw Error('Finish or end your other saved study session first.')
    } else {
      // Preserve prior first responses when an interrupted session is resumed.
      const remaining = q.started
        ? (bank as CourseQuestion[]).filter(
            question =>
              !study.attempts
                .slice(q.started!.attempts)
                .some(
                  a =>
                    a.question === question.id &&
                    a.mode === 'independent' &&
                    Number.isFinite(Date.parse(a.at ?? '')) &&
                    Date.parse(a.at!) >= q.started!.at &&
                    Date.parse(a.at!) <= now,
                ),
          )
        : (bank as CourseQuestion[])
      if (!remaining.length) throw Error('The practice is already answered.')
      course.study.updateStudy(state, d => course.study.startStudy(d, 'independent', remaining, 'mixed'))
    }
  }
  const started = q.started ?? { at: now, attempts: study.attempts.length, gameClock, targets }
  const next = { ...plan, quests: plan.quests.map(x => (x.id === id ? { ...x, started } : x)) }
  save(state, { ...shelf, plans: { ...shelf.plans, [journeyPlanId(plan.day, scope)]: next } })
  return launch
}

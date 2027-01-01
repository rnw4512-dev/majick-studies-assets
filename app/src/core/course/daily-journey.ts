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

export const journeyKey = 'dailyScholarJourneyV2'
const legacyJourneyKey = 'dailyScholarJourneyV1'
export const journeyBudgets = [10, 20, 30, 45] as const
export type JourneyBudget = (typeof journeyBudgets)[number]
type Kind = 'memory' | 'repair' | 'fresh' | 'transfer' | 'game' | 'rehearsal'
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
  started?: { at: number; attempts: number; gameClock: number; targets: string[] }
}
export type Journey = { day: string; scope: string; budget: JourneyBudget; quests: Quest[] }
type Shelf = { plans: Record<string, Journey>; restDays: Record<string, boolean> }
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const natural = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0
const kinds: Kind[] = ['memory', 'repair', 'fresh', 'transfer', 'game', 'rehearsal']
const strings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length <= 30 && v.every(x => typeof x === 'string' && x.length > 0 && x.length <= 300)
const courseId = (v: unknown): v is string => typeof v === 'string' && /^[A-Z][A-Z0-9]{2,15}$/.test(v)
const dayId = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
const validScope = (v: unknown): v is string => v === 'active' || courseId(v)
const validBudget = (v: unknown): v is JourneyBudget => journeyBudgets.some(b => b === v)
const realmKind = (v: unknown): v is RealmKind => realmGames.some(g => g.id === v)
export const journeyPlanId = (day: string, scope: string) => day + ':' + scope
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
      p.quests.length > 9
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
function eligibleCourse(state: WorkspaceState, scope: string, id: string) {
  const { lifecycle, available } = journeyCourses(state)
  if (lifecycle.issue) throw Error(lifecycle.issue)
  const entry = lifecycle.entries.find(e => e.id === id)
  const course = available.find(c => c.id === id)
  if (!entry || !course || (scope === 'active' ? entry.status !== 'active' : scope !== id))
    throw Error('This course is no longer part of this study plan.')
  return course
}

type Candidate = Quest & { rank: number; order: number }
function candidates(course: Course<string>, state: WorkspaceState, now: number): Candidate[] {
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
  const items: Candidate[] = []
  const add = (
    kind: Kind,
    title: string,
    reason: string,
    bank: CourseQuestion[],
    rank: number,
    minutes: number,
    order = 0,
  ) => {
    const targets = bank
      .filter(q => !chosen.has(q.id))
      .slice(0, kind === 'memory' ? 1 : 3)
      .map(q => q.id)
    if (!targets.length) return
    for (const id of targets) chosen.add(id)
    items.push({
      id: course.id + ':' + kind + ':' + targets[0],
      course: course.id,
      kind,
      title,
      reason,
      targets,
      rank,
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
        reason: 'Practice an approved lesson through an existing game.',
        minutes: 10,
        targets: [],
        game: game.g.id,
        lesson: game.l.id,
        rank: 4,
        order: 0,
      })
  }
  const rehearsal = course.privateRehearsal?.report(state)
  const step = !rehearsal?.unreadable && rehearsal?.items.find(s => s.result === 'unseen')
  if (step)
    items.push({
      id: course.id + ':rehearsal:' + step.id,
      course: course.id,
      kind: 'rehearsal',
      title: 'Performance rehearsal',
      reason: 'Practice an uncoached decision linked to your course criteria.',
      minutes: 10,
      targets: [step.id],
      rank: course.assessment === 'PA' ? 2 : 4,
      order: 0,
    })
  return items
}
export function previewJourney(state: WorkspaceState, scope: string, budget: JourneyBudget, now = Date.now()): Journey {
  if (!validScope(scope) || !validBudget(budget)) throw Error('Select a valid study scope and time.')
  const { lifecycle, available } = journeyCourses(state)
  if (lifecycle.issue) throw Error(lifecycle.issue)
  const ids = lifecycle.entries
    .filter(e => (scope === 'active' ? e.status === 'active' : e.id === scope))
    .map(e => e.id)
  const all = available
    .filter(c => ids.includes(c.id))
    .flatMap(c => candidates(c, state, now))
    .sort((a, b) => a.rank - b.rank || a.order - b.order || a.id.localeCompare(b.id))
  const quests: Quest[] = []
  let remaining = budget
  // Spread work across courses ahead of a second task in the same priority band.
  while (all.length) {
    all.sort(
      (a, b) =>
        a.rank - b.rank ||
        quests.filter(q => q.course === a.course).length - quests.filter(q => q.course === b.course).length ||
        a.order - b.order ||
        a.id.localeCompare(b.id),
    )
    const { rank: _rank, order: _order, ...q } = all.shift()!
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

export type QuestResult = {
  status: 'ready' | 'started' | 'practiced' | 'gap' | 'supported' | 'excluded' | 'unavailable'
  detail: string
}
export function questResult(state: WorkspaceState, plan: Journey, q: Quest, now = Date.now()): QuestResult {
  let course: Course<string>
  try {
    course = eligibleCourse(state, plan.scope, q.course)
  } catch {
    return { status: 'excluded', detail: 'Outside your current study rotation. No penalty.' }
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
      if (entry?.first && step && entry.first.at >= start.at && entry.first.at <= now)
        return !entry.independentFirst
          ? { status: 'supported', detail: 'Coached response saved; not independent mastery' }
          : entry.first.choice === step.answer
            ? { status: 'practiced', detail: 'Independent first decision saved' }
            : { status: 'gap', detail: 'Independent first decision saved; review the gap' }
    } catch {
      return { status: 'unavailable', detail: 'Rehearsal evidence needs recovery.' }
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
  const course = eligibleCourse(state, scope, q.course)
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
    if (!r || !scenario || r.read(state)[q.targets[0]]?.first) throw Error('The rehearsal decision is unavailable.')
    launch.target = q.targets[0]
    launch.scenario = scenario.id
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

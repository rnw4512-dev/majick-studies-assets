// Durable practice evidence for the existing classic games. This ledger is bounded by
// game/question identities, not by the number of rounds. It never awards rewards or
// manufactures academic attempts or dates for older checkpoints.
import type { GameRound } from './session'
import type { CourseQuestion } from '../course/content'
import { gameQuestionById, lessonPosition } from './analytics'
import { gameCourse, questionCourse, gameKind, courseGameId, type GameCourse } from './game-course'
import {
  academicBankIds,
  investigationById,
  conceptSortIds,
  realmGames,
  realmGamesFor,
  realmPool,
  matchKey,
  type RealmId,
} from './realm-content'
import { promptKey } from './rotation'

export type ClassicOutcome = 'correct' | 'miss' | 'repair'
type Result = { result: ClassicOutcome; order: number; at: number | null; choice: string | null }
type Item = { guided: boolean; latest: Result | null; successAt: number | null; firstSeenSuccessAt: number | null }
export type ClassicPractice = { clock: number; byGame: Record<string, Record<string, Item>> }
const empty = (): ClassicPractice => ({ clock: 0, byGame: {} })
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const natural = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0
const time = (v: unknown): v is number | null => v === null || (natural(v) && v <= 8640000000000000)
const outcome = (v: unknown): v is ClassicOutcome => v === 'correct' || v === 'miss' || v === 'repair'
export function isClassicGame(game: string): game is RealmId {
  // D669 is intentionally unchanged; D670 is the course with the PA focus.
  return gameCourse(game) === 'D670' && realmGames.some(g => courseGameId('D670', g.id) === game)
}
function eligible(game: string, id: string) {
  return (
    isClassicGame(game) &&
    questionCourse(id) === gameCourse(game) &&
    (gameKind(game) === 'scholar-investigation'
      ? investigationById.has(id)
      : gameKind(game) === 'section-sort'
        ? conceptSortIds.has(id)
        : academicBankIds.has(id))
  )
}
function choiceValid(game: string, id: string, choice: unknown): choice is string | null {
  if (choice === null) return true
  if (typeof choice !== 'string') return false
  return (
    gameQuestionById.get(id)?.options.includes(choice) === true ||
    (gameKind(game) === 'memory-constellation' &&
      [...gameQuestionById.values()].some(
        q => questionCourse(q.id) === gameCourse(game) && academicBankIds.has(q.id) && q.answer === choice,
      ))
  )
}

export type PracticeContext = {
  questions: ReadonlyMap<string, CourseQuestion>
  isClassicGame: (game: string) => game is RealmId
  eligible: (game: string, id: string) => boolean
  choiceValid: (game: string, id: string, choice: unknown) => choice is string | null
  concept: (q: CourseQuestion) => ReturnType<typeof classicConcept>
  games: (course: string) => readonly { id: RealmId; title: string }[]
  pool: (game: RealmId) => string[]
}
const legacyPractice: PracticeContext = {
  questions: gameQuestionById,
  isClassicGame,
  eligible,
  choiceValid,
  concept: classicConcept,
  games: course => realmGamesFor(course as GameCourse),
  pool: realmPool,
}

// Validate persisted records against the current question identities. Malformed entries
// do not count as independent mastery. The read path never mutates the workspace.
export function readClassicPractice(raw: unknown, ctx = legacyPractice): ClassicPractice | undefined {
  if (!obj(raw) || !natural(raw.clock) || !obj(raw.byGame)) return undefined
  const out = empty()
  out.clock = raw.clock
  for (const [game, items] of Object.entries(raw.byGame)) {
    if (!ctx.isClassicGame(game) || !obj(items)) continue
    for (const [id, item] of Object.entries(items)) {
      if (
        !ctx.eligible(game, id) ||
        !obj(item) ||
        typeof item.guided !== 'boolean' ||
        !time(item.successAt) ||
        !time(item.firstSeenSuccessAt)
      )
        continue
      const r = item.latest
      if (
        r !== null &&
        (!obj(r) ||
          !outcome(r.result) ||
          !natural(r.order) ||
          r.order < 1 ||
          r.order > out.clock ||
          !time(r.at) ||
          !ctx.choiceValid(game, id, r.choice))
      )
        continue
      if (!item.guided && r === null) continue
      if (r && obj(r) && typeof r.choice === 'string') {
        const correctChoice = r.choice === ctx.questions.get(id)?.answer
        // Hex misses can include a correct correction after an incorrect claim judgment.
        if (
          (r.result !== 'miss' && !correctChoice) ||
          (r.result === 'miss' && correctChoice && gameKind(game) !== 'hex-breaker')
        )
          continue
      }
      if (item.firstSeenSuccessAt !== null && (item.successAt === null || item.firstSeenSuccessAt < item.successAt))
        continue
      ;(out.byGame[game] ??= {})[id] = item as unknown as Item
    }
  }
  return out
}

// Questions shared across games must not become extra proof simply by changing games.
function seenPrompts(practice: ClassicPractice | undefined, independentOnly = false, ctx = legacyPractice) {
  const prompts = new Set<string>()
  for (const records of Object.values(practice?.byGame ?? {}))
    for (const [id, item] of Object.entries(records)) {
      const q = ctx.questions.get(id)
      if (q && (!independentOnly || item.latest)) prompts.add(promptKey(q))
    }
  return prompts
}

export function recordClassicPractice(
  practice: ClassicPractice,
  game: string,
  id: string,
  independent: boolean,
  result: ClassicOutcome,
  choice: string | null,
  at: number | null,
  ctx = legacyPractice,
) {
  if (!ctx.eligible(game, id) || !time(at)) return
  const q = ctx.questions.get(id)!
  // The same prompt may be encountered in multiple classic games. A repeat of that
  // prompt in another game is not new evidence of transfer.
  const firstSeen = !seenPrompts(practice, false, ctx).has(promptKey(q))
  const bank = (practice.byGame[game] ??= {})
  const old = bank[id] ?? { guided: false, latest: null, successAt: null, firstSeenSuccessAt: null }
  if (!independent) {
    bank[id] = { ...old, guided: true }
    return
  }
  const datedSuccess = result === 'correct' && at !== null
  bank[id] = {
    ...old,
    latest: { result, order: ++practice.clock, at, choice },
    successAt: datedSuccess ? (old.successAt ?? at) : old.successAt,
    firstSeenSuccessAt: firstSeen && datedSuccess ? at : old.firstSeenSuccessAt,
  }
}

/** Recover only answers still present in pre-ledger saves. Unknown dates stay unknown. */
export function recoverClassicPractice(
  rounds: Record<string, GameRound>,
  ctx = legacyPractice,
): ClassicPractice | undefined {
  const practice = empty()
  for (const [game, round] of Object.entries(rounds)) {
    if (!ctx.isClassicGame(game)) continue
    const misses = new Set(round.board?.misses ?? [])
    if (round.board)
      for (const id of misses) {
        recordClassicPractice(practice, game, id, !round.guided, 'miss', null, null, ctx)
      }
    for (const a of round.answers) {
      const matchedAfterMiss = !!round.board && misses.has(a.id)
      const independent = !round.guided && !a.assisted && (a.independent || matchedAfterMiss)
      const correct = a.correct && a.judgmentCorrect !== false
      recordClassicPractice(
        practice,
        game,
        a.id,
        independent,
        correct ? (a.repair || matchedAfterMiss ? 'repair' : 'correct') : 'miss',
        a.choice,
        null,
        ctx,
      )
    }
  }
  return Object.keys(practice.byGame).length ? practice : undefined
}
export const newClassicPractice = empty

// Map only explicitly equivalent D670 practice scenarios to already curated concept
// tags. Other items remain clearly labelled lesson-topic evidence, not invented tags.
const investigationTags: Record<string, string> = {
  argument: 'vocabulary-context-and-transfer',
  definition: 'precise-student-friendly-vocabulary',
  'oral-written': 'receptive-versus-expressive-vocabulary',
  'group-size': 'data-responsive-mtss-vocabulary',
  'reading-access': 'word-recognition-versus-language-comprehension',
  'language-access': 'word-recognition-versus-language-comprehension',
  bilingual: 'scaffold-without-lowering-literacy-goal',
  screen: 'screening-versus-diagnostic-evidence',
  fluency: 'meaningful-reading-fluency',
  writer: 'scaffold-without-lowering-literacy-goal',
  query: 'evidence-based-inference',
}
const sortTags: Record<string, string> = {
  'word-tier-cross': 'tier-two-academic-word-selection',
  'word-tier-specific': 'tier-two-academic-word-selection',
  'writing-plan': 'writing-process-and-formative-feedback',
  'writing-revise': 'writing-process-and-formative-feedback',
  guided: 'evidence-based-inference',
  model: 'evidence-based-inference',
  content: 'scaffold-without-lowering-literacy-goal',
  process: 'scaffold-without-lowering-literacy-goal',
  product: 'scaffold-without-lowering-literacy-goal',
  screen: 'screening-versus-diagnostic-evidence',
  diagnose: 'screening-versus-diagnostic-evidence',
  receptive: 'receptive-versus-expressive-vocabulary',
  expressive: 'receptive-versus-expressive-vocabulary',
  morphology: 'morphology-in-context',
  context: 'vocabulary-context-and-transfer',
  accuracy: 'meaningful-reading-fluency',
  automatic: 'meaningful-reading-fluency',
  prosody: 'meaningful-reading-fluency',
  language: 'word-recognition-versus-language-comprehension',
  'tier-one': 'data-responsive-mtss-vocabulary',
  'tier-two': 'data-responsive-mtss-vocabulary',
  'tier-three': 'data-responsive-mtss-vocabulary',
}
const councilTags: Record<string, string> = {
  'construct-meaning': 'morphology-in-context',
  'tier-choice': 'tier-two-academic-word-selection',
  interleave: 'reciprocal-reading-and-writing',
}
export function classicConcept(q: CourseQuestion) {
  const tag =
    q.conceptId ??
    (q.id.startsWith('realm-investigation-d670-application-')
      ? investigationTags[q.id.slice('realm-investigation-d670-application-'.length)]
      : q.id.startsWith('realm-concept-d670-application-')
        ? sortTags[q.id.slice('realm-concept-d670-application-'.length)]
        : q.id.startsWith('realm-concept-d670-lenses-')
          ? 'three-lens-text-selection'
          : q.id.startsWith('realm-investigation-d670-council-')
            ? councilTags[q.id.slice('realm-investigation-d670-council-'.length)]
            : undefined)
  if (tag) return { id: 'concept:' + tag, title: tag.replaceAll('-', ' '), kind: 'concept' as const }
  const location = lessonPosition(q)
  return {
    id: 'topic:' + (q.topicId ?? q.lessonId ?? q.section),
    title: location?.title ?? q.section,
    kind: 'topic' as const,
  }
}

function stats(items: Item[]) {
  const independent = items.filter(i => i.latest)
  return {
    attempted: items.length,
    independent: independent.length,
    correct: independent.filter(i => i.latest?.result === 'correct').length,
    missed: independent.filter(i => i.latest?.result === 'miss').length,
    recheck: independent.filter(i => i.latest?.result === 'repair').length,
    guidedOnly: items.length - independent.length,
  }
}
type Evidence = Item & { id: string; game: RealmId }
function mergeEvidence(a: Evidence | undefined, b: Evidence): Evidence {
  if (!a) return b
  // Different old rounds have no known chronology. Resolve conflicting undated
  // outcomes conservatively rather than guessing which answer came later.
  const x = a.latest,
    y = b.latest
  const risk = (r: Result) => (r.result === 'miss' ? 2 : r.result === 'repair' ? 1 : 0)
  const chooseB =
    !!y &&
    (!x ||
      (x.at === null && y.at === null ? risk(y) >= risk(x) : x.at === null || (y.at !== null && y.order > x.order)))
  const earliest = (x: number | null, y: number | null) => (x === null ? y : y === null ? x : Math.min(x, y))
  return {
    ...(chooseB ? b : a),
    guided: a.guided || b.guided,
    successAt: earliest(a.successAt, b.successAt),
    firstSeenSuccessAt: earliest(a.firstSeenSuccessAt, b.firstSeenSuccessAt),
  }
}

const DAY3 = 72 * 60 * 60 * 1000
export function classicReport(
  practice: ClassicPractice | undefined,
  course: string,
  now = Date.now(),
  ctx = legacyPractice,
) {
  const games = ctx.games(course)
  const independentPrompts = seenPrompts(practice, true, ctx)
  const evidence = new Map<string, Evidence>()
  const rows = games.map(g => {
    const ids = ctx.pool(g.id),
      records = practice?.byGame[g.id] ?? {}
    for (const [id, item] of Object.entries(records)) {
      const q = ctx.questions.get(id)
      if (!q) continue
      const key = ctx.concept(q).id + ':' + promptKey(q)
      evidence.set(key, mergeEvidence(evidence.get(key), { ...item, id, game: g.id }))
    }
    const report = stats(ids.flatMap(id => (records[id] ? [records[id]] : [])))
    return { id: g.id, title: g.title, total: ids.length, ...report, unseen: ids.length - report.attempted }
  })
  const groups = new Map<string, { info: ReturnType<typeof classicConcept>; bank: Set<string>; items: Evidence[] }>()
  for (const game of games)
    for (const id of ctx.pool(game.id)) {
      const q = ctx.questions.get(id)!
      const info = ctx.concept(q)
      const group = groups.get(info.id) ?? { info, bank: new Set<string>(), items: [] }
      group.bank.add(promptKey(q))
      groups.set(info.id, group)
    }
  for (const item of evidence.values()) {
    const q = ctx.questions.get(item.id)!
    const info = ctx.concept(q)
    const group = groups.get(info.id) ?? { info, bank: new Set<string>(), items: [] }
    group.bank.add(promptKey(q))
    group.items.push(item)
    groups.set(info.id, group)
  }
  const concepts = [...groups.values()]
    .map(g => {
      const summary = stats(g.items)
      const clean = g.items.filter(i => i.latest?.result === 'correct')
      const usable = (t: number | null): t is number => t !== null && t <= now
      const delayed = clean.some(
        b =>
          usable(b.firstSeenSuccessAt) &&
          clean.some(a => a.id !== b.id && usable(a.successAt) && b.firstSeenSuccessAt! - a.successAt >= DAY3),
      )
      const demonstrated = summary.correct >= 2 && summary.missed === 0 && summary.recheck === 0
      const status = summary.missed
        ? 'Needs practice'
        : summary.recheck
          ? 'Recheck after repair'
          : demonstrated
            ? delayed
              ? 'Delayed transfer demonstrated'
              : 'Demonstrated across scenarios'
            : summary.independent
              ? 'More independent evidence needed'
              : summary.guidedOnly
                ? 'Guided practice only'
                : 'Not yet practiced'
      const priority = summary.missed
        ? 0
        : summary.recheck
          ? 1
          : summary.independent && !demonstrated
            ? 2
            : summary.guidedOnly && !demonstrated
              ? 3
              : !summary.attempted
                ? 4
                : demonstrated && !delayed
                  ? 5
                  : 6
      const latestIssue = g.items
        .filter(x => x.latest && x.latest.result !== 'correct')
        .sort((a, b) => b.latest!.order - a.latest!.order)[0]
      const q = latestIssue ? ctx.questions.get(latestIssue.id) : undefined
      const reason =
        q && latestIssue?.latest?.choice
          ? (q.distractorRationales?.[q.options.indexOf(latestIssue.latest.choice)] ?? q.why)
          : q?.why
      return {
        ...g.info,
        ...summary,
        total: g.bank.size,
        demonstrated,
        retained: demonstrated && delayed,
        status,
        priority,
        issue: latestIssue ? { id: latestIssue.id, game: latestIssue.game, reason: reason ?? '' } : undefined,
      }
    })
    .sort(
      (a, b) =>
        a.priority - b.priority || b.missed - a.missed || b.recheck - a.recheck || a.title.localeCompare(b.title),
    )
  const next = concepts.find(c => c.issue && ctx.pool(c.issue.game).includes(c.issue.id))
  let recommendation: { game: RealmId; concept: string; title: string; reason: string } | undefined
  if (next?.issue) recommendation = { game: next.issue.game, concept: next.id, title: next.title, reason: next.status }
  else {
    // A single correct answer or guided exposure is insufficient. Recommend an
    // independently unattempted related prompt, preferably an explicit concept.
    const partial = concepts
      .filter(c => c.attempted && !c.demonstrated && !c.issue)
      .sort((a, b) => Number(b.kind === 'concept') - Number(a.kind === 'concept') || a.priority - b.priority)
    for (const c of partial) {
      const target = games.find(g =>
        ctx.pool(g.id).some(id => {
          const q = ctx.questions.get(id)!
          return ctx.concept(q).id === c.id && !independentPrompts.has(promptKey(q))
        }),
      )
      if (target) {
        recommendation = { game: target.id, concept: c.id, title: c.title, reason: c.status }
        break
      }
    }
  }
  return {
    games: rows,
    concepts,
    recommendation,
    demonstrated: concepts.filter(c => c.demonstrated && c.kind === 'concept').length,
    retained: concepts.filter(c => c.retained && c.kind === 'concept').length,
    missed: concepts.filter(c => c.missed || c.recheck).length,
  }
}

// A targeted round uses at most two weak/related items, then fills from the regular
// rotating bank. Memory Constellation still requires distinct answer stars.
export function focusClassicBank(
  practice: ClassicPractice | undefined,
  game: RealmId,
  pool: string[],
  rotating: string[],
  count: number,
  concept?: string,
  ctx = legacyPractice,
) {
  if (!practice) return rotating
  const records = practice.byGame[game] ?? {}
  const independentPrompts = seenPrompts(practice, true, ctx)
  const issues = pool
    .filter(id => records[id]?.latest && records[id].latest!.result !== 'correct')
    .sort(
      (a, b) =>
        Number(records[a].latest!.result === 'repair') - Number(records[b].latest!.result === 'repair') ||
        records[b].latest!.order - records[a].latest!.order,
    )
  const selected: string[] = []
  const add = (id: string) => {
    const q = ctx.questions.get(id)!
    if (
      selected.length >= count ||
      selected.some(
        other =>
          promptKey(ctx.questions.get(other)!) === promptKey(q) ||
          (gameKind(game) === 'memory-constellation' && matchKey(ctx.questions.get(other)!) === matchKey(q)),
      )
    )
      return
    selected.push(id)
  }
  const missed = issues.find(id => !concept || ctx.concept(ctx.questions.get(id)!).id === concept)
  if (missed) add(missed)
  const target = concept ?? (missed ? ctx.concept(ctx.questions.get(missed)!).id : undefined)
  for (const id of pool) {
    if (selected.length >= 2) break
    const q = ctx.questions.get(id)!
    if (!independentPrompts.has(promptKey(q)) && ctx.concept(q).id === target) add(id)
  }
  if (selected.length < 2 && missed) {
    const another = issues.find(id => id !== missed && ctx.concept(ctx.questions.get(id)!).id === target)
    if (another) add(another)
  }
  for (const id of [...rotating, ...pool]) add(id)
  return selected.length === count ? selected : rotating
}

export function classicPracticeTools(ctx = legacyPractice) {
  return {
    isClassicGame: ctx.isClassicGame,
    read: (raw: unknown) => readClassicPractice(raw, ctx),
    recover: (rounds: Record<string, GameRound>) => recoverClassicPractice(rounds, ctx),
    record: (
      practice: ClassicPractice,
      game: string,
      id: string,
      independent: boolean,
      result: ClassicOutcome,
      choice: string | null,
      at: number | null,
    ) => recordClassicPractice(practice, game, id, independent, result, choice, at, ctx),
    focus: (
      practice: ClassicPractice | undefined,
      game: RealmId,
      pool: string[],
      rotating: string[],
      count: number,
      concept?: string,
    ) => focusClassicBank(practice, game, pool, rotating, count, concept, ctx),
    report: (practice: ClassicPractice | undefined, course: string, now = Date.now()) =>
      classicReport(practice, course, now, ctx),
  }
}

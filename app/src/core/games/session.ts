import { gameKind, courseParts, questionCourse } from './game-course'
import { assessmentEligible, questions, currentOption } from '../d669-content'
import {
  academicBankIds,
  investigationById,
  realmPool,
  realmCount,
  realmLessonBank,
  canPlayRealmLesson,
  isClassification,
  conceptSortIds,
  matchKey,
  type RealmId,
} from './realm-content'
import type { WorkspaceState, JsonObject } from '../workspace'
import { gameQuestionById, summarizeAnswers, type GameAnswer } from './analytics'
import type { CourseQuestion } from '../course/content'
import { updateMending, MENDING_DELAY, type MendQueue } from './mending'
import { grantSeal, grantLegacyChapterFragment, unlockLore, gameCollection } from './rewards'
import {
  emptyRotation,
  rotatedBank,
  reserveBank,
  promptKey,
  shuffledOptions,
  type Rotation,
  type RotationContext,
} from './rotation'
import { classicPracticeTools, newClassicPractice, type ClassicPractice } from './classic-progress'
export type RoundGrants = { seal: boolean; fragment: boolean; lore: number; sparks: number }
type Slot = {
  id: string
  repair: boolean
  options?: string[]
  claim?: string
  judgment?: 'valid' | 'hexed'
  inspected?: number[]
}
export type MatchBoard = {
  selected: string | null
  linked: string[]
  misses: string[]
  last: { clue: string; choice: string; correct: boolean } | null
}
export type GameRound = {
  board?: MatchBoard
  game: string
  /** Only new lesson-scoped D670 rounds carry this optional launch preference. */
  lessonId?: string
  slots: Slot[]
  index: number
  answers: GameAnswer[]
  usedAssist: boolean
  assistId: string | null
  removed: string | null
  streak: number
  bestStreak: number
  moves: number
  lightning: boolean
  due: Record<string, number>
  complete: boolean
  guided: boolean
  routes?: Record<string, string>
  grants?: RoundGrants
}
export type Best = { score: number; streak: number; moves: number }
export type GameState = {
  rounds: Record<string, GameRound>
  mending: MendQueue
  bests: Record<string, Best>
  rotation?: Rotation
  practice?: ClassicPractice
}
export const BOSS_FOR = {
  'guardian-gauntlet': 'grivven',
  'hex-breaker': 'veyl',
  'scholar-investigation': 'orwyn',
  'memory-constellation': 'astrologer',
  'section-sort': 'sorting-master',
} as const
export const isBossGame = (id: string) => Object.hasOwn(BOSS_FOR, gameKind(id))
/** The boss a classic game's round is fought against, in any course. */
export const bossFor = (id: string) => BOSS_FOR[gameKind(id) as keyof typeof BOSS_FOR]

type SessionContext = {
  key: string
  questions: ReadonlyMap<string, CourseQuestion>
  slotEligible: (game: string, id: string) => boolean
  validGame: (id: string) => boolean
  pool: (id: RealmId) => string[]
  rotation?: RotationContext
  practice: ReturnType<typeof classicPracticeTools>
  summary: typeof summarizeAnswers
  rewardId: (id: string) => string
  seal: typeof grantSeal
  recordStudy: (
    state: WorkspaceState,
    round: GameRound,
    q: CourseQuestion,
    choice: string,
    independent: boolean,
    gameCorrect: boolean,
    repair: boolean,
  ) => void
  private?: boolean
}
const legacyEligible = (game: string, id: string) =>
  gameKind(game) === 'scholar-investigation'
    ? investigationById.has(id)
    : gameKind(game) === 'section-sort'
      ? conceptSortIds.has(id)
      : academicBankIds.has(id)
const legacyValidGame = (id: string) =>
  /^[a-z0-9-]{1,64}$/.test(id) && !['constructor', 'prototype', '__proto__'].includes(id)
const legacyContext: SessionContext = {
  key: 'sharedGamesV1',
  questions: gameQuestionById,
  slotEligible: legacyEligible,
  validGame: legacyValidGame,
  pool: realmPool,
  practice: classicPracticeTools(),
  summary: summarizeAnswers,
  rewardId: id => id,
  seal: grantSeal,
  recordStudy(state, round, q, choice, independent) {
    if (academicBankIds.has(q.id) && !isClassification(round.game)) {
      const { study: engine } = courseParts(questionCourse(q.id))
      engine.updateStudy(state, study =>
        engine.recordStudyAnswer(state, study, q, choice, independent ? 'independent' : 'guided'),
      )
    }
  },
}

// One engine for all classic games. The default binding is the legacy state and
// unchanged bank; imported courses supply an isolated, validated context.
export function createGameSession(ctx = legacyContext) {
  const KEY = ctx.key
  const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
  const nat = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
  const known = (v: unknown): v is string => typeof v === 'string' && ctx.questions.has(v)
  const mendKnown = (v: string) => known(v) || (!ctx.private && /^oracle:(diagnosis|classroom):[a-z0-9-]+$/.test(v))
  function gameExpected(game: string, q: NonNullable<ReturnType<typeof currentGameQuestion>>) {
    return q.answer
  }
  function expectedOptions(game: string, id: string, slots: Slot[]) {
    const q = ctx.questions.get(id)!
    return gameKind(game) === 'memory-constellation' ? slots.map(s => ctx.questions.get(s.id)!.answer) : q.options
  }
  function validRound(v: unknown, id: string): v is GameRound {
    if (
      !record(v) ||
      v.game !== id ||
      !Array.isArray(v.slots) ||
      !v.slots.length ||
      !Array.isArray(v.answers) ||
      !nat(v.index) ||
      v.index > v.slots.length ||
      v.answers.length < v.index ||
      v.answers.length > v.index + 1
    )
      return false
    if (
      !['usedAssist', 'lightning', 'complete', 'guided'].every(k => typeof v[k] === 'boolean') ||
      !['streak', 'bestStreak', 'moves'].every(k => nat(v[k])) ||
      !record(v.due)
    )
      return false
    if (
      v.complete !== (v.index === v.slots.length) ||
      v.answers.length > v.slots.length ||
      !(v.assistId === null || known(v.assistId)) ||
      !(v.removed === null || typeof v.removed === 'string')
    )
      return false
    const slots = v.slots
    if (
      !slots.every(
        s =>
          record(s) &&
          known(s.id) &&
          ctx.slotEligible(id, s.id) &&
          (gameKind(id) === 'hex-breaker'
            ? typeof s.claim === 'string' &&
              ctx.questions.get(s.id)!.options.includes(s.claim) &&
              (s.judgment === undefined || s.judgment === 'valid' || s.judgment === 'hexed')
            : s.claim === undefined && s.judgment === undefined) &&
          (gameKind(id) === 'scholar-investigation'
            ? Array.isArray(s.inspected) &&
              s.inspected.length <= 3 &&
              new Set(s.inspected).size === s.inspected.length &&
              s.inspected.every(i => nat(i) && i <= 2)
            : s.inspected === undefined),
      )
    )
      return false
    if (
      !slots.every(
        s =>
          record(s) &&
          known(s.id) &&
          typeof s.repair === 'boolean' &&
          (!isClassification(id) || !s.repair) &&
          ((s.options === undefined && !isClassification(id)) ||
            (Array.isArray(s.options) &&
              s.options.length === expectedOptions(id, s.id, slots as Slot[]).length &&
              new Set(s.options).size === s.options.length &&
              s.options.every(o => expectedOptions(id, s.id as string, slots as Slot[]).includes(o)))),
      )
    )
      return false
    if (gameKind(id) === 'memory-constellation' && v.board !== undefined) return validMatchBoard(v, slots as Slot[])
    if (
      !v.answers.every(
        (a, i) =>
          record(a) &&
          known(a.id) &&
          a.id === slots[i]?.id &&
          typeof a.choice === 'string' &&
          expectedOptions(id, a.id, slots as Slot[]).includes(a.choice) &&
          a.correct === (gameExpected(id, ctx.questions.get(a.id)!) === a.choice) &&
          typeof a.assisted === 'boolean' &&
          typeof a.independent === 'boolean' &&
          typeof a.repair === 'boolean' &&
          a.repair === slots[i]?.repair &&
          (gameKind(id) === 'hex-breaker'
            ? typeof a.judgmentCorrect === 'boolean' &&
              ['valid', 'hexed'].includes(String(slots[i].judgment)) &&
              a.judgmentCorrect ===
                (slots[i].judgment === (slots[i].claim === ctx.questions.get(a.id)!.answer ? 'valid' : 'hexed'))
            : a.judgmentCorrect === undefined) &&
          (gameKind(id) !== 'scholar-investigation' || slots[i].inspected?.length === 3),
      )
    )
      return false
    return (
      Object.entries(v.due).every(([k, n]) => known(k) && nat(n)) &&
      (v.grants === undefined ||
        (record(v.grants) &&
          typeof v.grants.seal === 'boolean' &&
          typeof v.grants.fragment === 'boolean' &&
          nat(v.grants.lore) &&
          v.grants.lore <= 50 &&
          nat(v.grants.sparks) &&
          v.grants.sparks <= v.slots.length))
    )
  }
  function validMatchBoard(v: Record<string, unknown>, slots: Slot[]) {
    const b = v.board,
      ids = slots.map(s => s.id)
    if (!record(b)) return false
    if (!Array.isArray(b.linked) || !Array.isArray(b.misses)) return false
    const linked = b.linked as string[],
      misses = b.misses as string[]
    if (
      slots.length !== 5 ||
      new Set(ids).size !== 5 ||
      !linked.every(id => ids.includes(id)) ||
      !misses.every(id => ids.includes(id)) ||
      new Set(linked).size !== linked.length ||
      new Set(misses).size !== misses.length ||
      !(
        b.selected === null ||
        (typeof b.selected === 'string' && ids.includes(b.selected) && !linked.includes(b.selected))
      )
    )
      return false
    if (
      b.last !== null &&
      (!record(b.last) ||
        !ids.includes(String(b.last.clue)) ||
        typeof b.last.choice !== 'string' ||
        !expectedOptions('memory-constellation', String(b.last.clue), slots).includes(b.last.choice) ||
        b.last.correct !== (ctx.questions.get(String(b.last.clue))!.answer === b.last.choice))
    )
      return false
    if (
      !Array.isArray(v.answers) ||
      v.index !== linked.length ||
      v.answers.length !== linked.length ||
      v.complete !== (linked.length === 5) ||
      !nat(v.moves) ||
      v.moves < linked.length + misses.length
    )
      return false
    return v.answers.every(
      (a, i) =>
        record(a) &&
        a.id === linked[i] &&
        known(a.id) &&
        a.choice === ctx.questions.get(a.id)!.answer &&
        a.correct === true &&
        a.assisted === false &&
        a.independent === (!misses.includes(a.id) && (!ctx.private || !v.guided)) &&
        a.repair === false,
    )
  }
  function gamesFrom(state: WorkspaceState): GameState {
    const raw = state.progress[KEY],
      out: GameState = { rounds: {}, mending: {}, bests: {} }
    if (!record(raw)) return out
    if (record(raw.rounds))
      for (const [id, saved] of Object.entries(raw.rounds)) {
        const r = ctx.private ? saved : withCurrentOptions(saved)
        if (validGame(id) && validRound(r, id)) out.rounds[id] = r
      }
    if (record(raw.mending))
      for (const [id, m] of Object.entries(raw.mending))
        if (mendKnown(id) && record(m) && m.id === id && nat(m.misses)) out.mending[id] = { id, misses: m.misses }
    if (record(raw.bests))
      for (const [id, b] of Object.entries(raw.bests))
        if (validGame(id) && record(b) && nat(b.score) && b.score <= 100 && nat(b.streak) && nat(b.moves))
          out.bests[id] = { score: b.score, streak: b.streak, moves: b.moves }
    const r = raw.rotation
    if (
      record(r) &&
      nat(r.clock) &&
      record(r.seen) &&
      record(r.lastBank) &&
      Object.values(r.seen).every(x => record(x) && nat(x.count) && nat(x.last)) &&
      Object.entries(r.lastBank).every(([id, b]) => validGame(id) && Array.isArray(b) && b.every(known))
    )
      out.rotation = r as unknown as Rotation
    // Lazily recover only the answers still present in a pre-ledger save. The
    // next ordinary game transaction persists them before a round can be replaced.
    const practice = ctx.practice.read(raw.practice) ?? ctx.practice.recover(out.rounds)
    if (practice) out.practice = practice
    return out
  }
  // Former option wordings (see currentOption) inside a saved round read as the current wording, so a reworded
  // challenge item never invalidates a round in progress. Copies only when something changed.
  function withCurrentOptions(saved: unknown): unknown {
    if (!record(saved) || !Array.isArray(saved.slots)) return saved
    const r = JSON.parse(JSON.stringify(saved)) as Record<string, unknown>,
      slots = r.slots as Record<string, unknown>[]
    let changed = false
    const map = (id: unknown, text: unknown) => {
      const next = currentOption(id, text)
      if (next !== text) changed = true
      return next
    }
    const ids = slots.map(s => (record(s) ? s.id : undefined))
    for (const s of slots)
      if (record(s)) {
        if (Array.isArray(s.options)) s.options = s.options.map(o => map(s.id, o))
        if ('claim' in s) s.claim = map(s.id, s.claim)
      }
    // Constellation answers and the board pair one clue with another slot's answer, so try each slot in the round.
    if (Array.isArray(r.answers))
      for (const a of r.answers)
        if (record(a))
          a.choice =
            gameKind(String(r.game)) === 'memory-constellation'
              ? ids.reduce((t, id) => map(id, t), a.choice)
              : map(a.id, a.choice)
    if (typeof r.removed === 'string') r.removed = map(r.assistId, r.removed)
    if (record(r.board) && record(r.board.last))
      r.board.last.choice = ids.reduce((t, id) => map(id, t), r.board.last.choice)
    return changed ? r : saved
  }
  function edit(state: WorkspaceState, fn: (g: GameState) => void) {
    const g = gamesFrom(state)
    if (ctx.private && state.progress[KEY] !== undefined && !record(state.progress[KEY]))
      throw Error('Saved game data needs review. Your checkpoint is protected.')
    if (ctx.private && record(state.progress[KEY])) {
      const raw = state.progress[KEY] as Record<string, unknown>
      // Refuse to silently discard unreadable saved rounds or ledgers on a private write.
      if (
        ['rounds', 'mending', 'bests'].some(
          k =>
            raw[k] !== undefined &&
            (!record(raw[k]) ||
              Object.keys(raw[k] as object).length !== Object.keys(g[k as 'rounds' | 'mending' | 'bests']).length),
        ) ||
        (raw.rotation !== undefined && !g.rotation) ||
        (raw.practice !== undefined && JSON.stringify(raw.practice) !== JSON.stringify(g.practice))
      )
        throw Error('Saved game data needs review. Your checkpoint is protected.')
    }
    fn(g)
    state.progress[KEY] = g as unknown as JsonObject
  }
  const validGame = ctx.validGame
  function makeSlot(game: string, id: string, repair: boolean, seed: number): Slot {
    const q = ctx.questions.get(id)!,
      options = shuffledOptions(q, seed),
      slot: Slot = { id, repair, options }
    if (gameKind(game) === 'hex-breaker') {
      const wrong = options.filter(o => o !== q.answer)
      slot.claim = seed % 3 === 0 ? q.answer : wrong[seed % wrong.length]
    }
    if (gameKind(game) === 'scholar-investigation') slot.inspected = []
    return slot
  }
  // Games whose question pool is the challenge set (rotated, ordered harder → hardest).
  const challengeGame = (id: string) =>
    gameKind(id) === 'guardian-gauntlet' || gameKind(id) === 'hex-breaker' || gameKind(id) === 'scholar-investigation'
  const bossRematch = (s: WorkspaceState, id: string) =>
    challengeGame(id) && !!s.rewards.receipts['game:seal:' + ctx.rewardId(id)]
  // Rematches retain the entire eligible challenge pool. Narrowing to difficulty 5
  // would hide unseen difficulty-4 items indefinitely after the first seal.
  function bossPool(_s: WorkspaceState, id: RealmId) {
    return ctx.pool(id)
  }
  // End an unfinished round now; answers already given stay recorded and the next visit starts a fresh round.
  function endRealmGame(s: WorkspaceState, game: string) {
    edit(s, g => {
      delete g.rounds[game]
    })
  }
  function startRealmGame(s: WorkspaceState, id: RealmId, focus?: string, lessonId?: string) {
    // Preserve the released D670 lesson-bank launch path (#474); private rounds
    // use their own reviewed provider and never route through built-in banks.
    if (!ctx.private && lessonId && ctx.practice.isClassicGame(id)) {
      const bank = realmLessonBank(id, lessonId)
      if (!bank || !canPlayRealmLesson(id, lessonId)) throw Error('Not enough distinct practice items in this lesson.')
      const count = realmCount(id)
      const g = gamesFrom(s)
      const ids = rotatedBank(s, g.rotation ?? emptyRotation(), id, bank.ids, count, ctx.rotation)
      const selected = focus
        ? ctx.practice.focus(g.practice, id, bank.ids, ids, count, focus)
        : challengeGame(id)
          ? [...ids].sort((a, b) => (ctx.questions.get(a)?.difficulty ?? 3) - (ctx.questions.get(b)?.difficulty ?? 3))
          : ids
      startGame(s, id, selected, false, false, bank.ids, lessonId)
      return
    }
    if (focus && ctx.practice.isClassicGame(id)) {
      const g = gamesFrom(s),
        pool = ctx.pool(id),
        count = realmCount(id)
      const rotated = rotatedBank(s, g.rotation ?? emptyRotation(), id, pool, count, ctx.rotation)
      startGame(s, id, ctx.practice.focus(g.practice, id, pool, rotated, count, focus), false, false, pool)
      return
    }
    if (challengeGame(id)) {
      // Boss battles rotate through the WGU-format challenge set, ordered harder → hardest.
      // After the Realm Seal, keep rotating through every eligible challenge item.
      const rotation = gamesFrom(s).rotation ?? emptyRotation(),
        pool = bossPool(s, id)
      const ids = rotatedBank(s, rotation, id, pool, realmCount(id), ctx.rotation)
      const rank = (q: string) => ctx.questions.get(q)?.difficulty ?? 3
      startGame(
        s,
        id,
        [...ids].sort((a, b) => rank(a) - rank(b)),
        false,
        false,
        pool,
      )
    } else startRotatingGame(s, id, ctx.pool(id), realmCount(id))
  }
  function recordOracleMending(
    s: WorkspaceState,
    mode: 'diagnosis' | 'classroom',
    id: string,
    correct: boolean,
    independent: boolean,
  ) {
    const key = 'oracle:' + mode + ':' + id
    if (!mendKnown(key)) return
    edit(s, g => {
      updateMending(s, g.mending, key, correct, independent)
    })
  }
  function oracleMendingPending(s: WorkspaceState, mode: 'diagnosis' | 'classroom', id: string) {
    return !!gamesFrom(s).mending['oracle:' + mode + ':' + id]
  }
  function judgeHex(s: WorkspaceState, game: string, value: 'valid' | 'hexed') {
    if (gameKind(game) !== 'hex-breaker' || !['valid', 'hexed'].includes(value)) return
    edit(s, g => {
      const r = g.rounds[game],
        slot = r?.slots[r.index],
        q = r && currentGameQuestion(r)
      if (
        !r ||
        !q ||
        r.complete ||
        r.answers.length !== r.index ||
        !slot?.claim ||
        slot.judgment ||
        slot.claim === r.removed
      )
        return
      slot.judgment = value
      if (value === 'valid') recordGameDecision(s, g, r, q, slot.claim)
    })
  }
  function inspectEvidence(s: WorkspaceState, game: string, index: number) {
    if (gameKind(game) !== 'scholar-investigation' || !Number.isInteger(index) || index < 0 || index > 2) return
    edit(s, g => {
      const r = g.rounds[game]
      if (r && !r.complete && r.answers.length === r.index) {
        const slot = r.slots[r.index]
        slot.inspected = [...new Set([...(slot.inspected ?? []), index])]
      }
    })
  }
  function canAnswerGame(r: GameRound) {
    const slot = r.slots[r.index]
    return (
      !r.board &&
      !!slot &&
      (gameKind(r.game) !== 'hex-breaker' || slot.judgment === 'hexed') &&
      (gameKind(r.game) !== 'scholar-investigation' || slot.inspected?.length === 3)
    )
  }
  function startRotatingGame(
    state: WorkspaceState,
    game: string,
    pool: string[],
    count = 9,
    lightning = false,
    guided = false,
  ) {
    const rotation = gamesFrom(state).rotation ?? emptyRotation()
    const ids = rotatedBank(state, rotation, game, pool, count, ctx.rotation)
    startGame(state, game, ids, lightning, guided, pool)
  }
  function startGame(
    state: WorkspaceState,
    game: string,
    ids: string[],
    lightning = false,
    guided = false,
    repairPool = ids,
    lessonId?: string,
  ) {
    if (
      !validGame(game) ||
      ids.length < (gameKind(game) === 'scholar-investigation' ? 2 : 5) ||
      ids.length > 50 ||
      (ctx.private && ids.length !== realmCount(game as RealmId)) ||
      new Set(ids).size !== ids.length ||
      ids.some(id => {
        const q = ctx.questions.get(id)
        return !q || !assessmentEligible(q) || !ctx.slotEligible(game, id)
      })
    )
      throw Error('Invalid game question set.')
    edit(state, g => {
      if (g.rounds[game] && !g.rounds[game].complete) throw Error('Resume the unfinished round.')
      if (new Set(ids.map(id => promptKey(ctx.questions.get(id)!))).size !== ids.length)
        throw Error('Duplicate question prompts.')
      if (
        gameKind(game) === 'memory-constellation' &&
        new Set(ids.map(id => matchKey(ctx.questions.get(id)!))).size !== ids.length
      )
        throw Error('Duplicate match answers.')
      const rotation = g.rotation ?? (g.rotation = emptyRotation())
      reserveBank(rotation, game, ids, ctx.questions)
      const slots: Slot[] = ids.map((id, i) => makeSlot(game, id, false, rotation.clock + i))
      // Constellation needs one shared answer board. D670 concept sorting instead keeps
      // the per-question shuffle from makeSlot so a recurring concept family has no fixed positions.
      if (
        isClassification(game) &&
        game !== 'd670-section-sort' &&
        (!ctx.private || gameKind(game) === 'memory-constellation')
      ) {
        for (const slot of slots) {
          const q = ctx.questions.get(slot.id)!
          const choices = expectedOptions(game, slot.id, slots)
          slot.options = shuffledOptions({ ...q, id: game, options: choices }, rotation.clock)
        }
      }
      // Carry pending items into the next relevant round without changing its scored bank.
      const keys = new Set(ids.map(id => promptKey(ctx.questions.get(id)!)))
      const allowed = new Set(repairPool)
      const carry = (isClassification(game) ? [] : Object.keys(g.mending))
        .filter(id => {
          const q = ctx.questions.get(id)
          if (!q || !allowed.has(id) || keys.has(promptKey(q))) return false
          keys.add(promptKey(q))
          return true
        })
        .slice(0, 3)
      for (const id of carry) slots.push(makeSlot(game, id, true, rotation.clock + slots.length))
      g.rounds[game] = {
        game,
        ...(!ctx.private && lessonId && ctx.practice.isClassicGame(game) ? { lessonId } : {}),
        slots,
        index: 0,
        answers: [],
        usedAssist: false,
        assistId: null,
        removed: null,
        streak: 0,
        bestStreak: 0,
        moves: 0,
        lightning,
        due: {},
        complete: false,
        guided,
        ...(gameKind(game) === 'memory-constellation'
          ? { board: { selected: null, linked: [], misses: [], last: null } }
          : {}),
      }
    })
  }
  function restoreGuidedRound(
    s: WorkspaceState,
    game: string,
    ids: string[],
    index: number,
    choices: string[],
    routes: string[],
  ) {
    if (
      !Array.isArray(ids) ||
      !Array.isArray(choices) ||
      !Array.isArray(routes) ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= ids.length ||
      choices.length < index ||
      choices.length > index + 1 ||
      choices.some((c, i) => !ctx.questions.get(ids[i])?.options.includes(c))
    )
      throw Error('Saved story checkpoint needs review.')
    startGame(s, game, ids, false, false)
    edit(s, g => {
      const r = g.rounds[game]
      r.index = index
      r.answers = choices.map((choice, i) => ({
        id: ids[i],
        choice,
        correct: ctx.questions.get(ids[i])!.answer === choice,
        assisted: false,
        independent: false,
        repair: false,
      }))
      r.moves = choices.length
      r.routes = Object.fromEntries(
        routes.filter(x => x === 'evidence' || x === 'companion').map((x, i) => [String(i), x]),
      )
      r.slots = r.slots.slice(0, ids.length)
      for (const slot of r.slots) slot.options = [...ctx.questions.get(slot.id)!.options]
    })
  }
  function chooseGameRoute(s: WorkspaceState, game: string, route: string) {
    if (route !== 'evidence' && route !== 'companion') return
    edit(s, g => {
      const r = g.rounds[game]
      if (r && !r.complete && r.answers.length === r.index) (r.routes ??= {})[String(r.index)] = route
    })
  }
  function currentGameQuestion(r: GameRound) {
    return ctx.questions.get(r.slots[r.index]?.id ?? '')
  }
  function gameOptions(r: GameRound) {
    const slot = r.slots[r.index],
      options = slot?.options ?? currentGameQuestion(r)?.options ?? []
    return gameKind(r.game) === 'hex-breaker' && slot?.judgment === 'hexed'
      ? options.filter(o => o !== slot.claim)
      : options
  }
  function assistGame(state: WorkspaceState, game: string) {
    edit(state, g => {
      const r = g.rounds[game],
        q = r && currentGameQuestion(r)
      if (
        !r ||
        !q ||
        r.complete ||
        isClassification(game) ||
        r.usedAssist ||
        r.answers.length !== r.index ||
        !Object.keys(state.guardians).length
      )
        return
      r.usedAssist = true
      r.assistId = q.id
      r.removed = q.keyClue?.trim()
        ? null
        : (gameOptions(r).find(
            o => o !== q.answer && (gameKind(game) !== 'hex-breaker' || o !== r.slots[r.index].claim),
          ) ?? null)
    })
  }
  function answerGame(state: WorkspaceState, game: string, choice: string) {
    edit(state, g => {
      const r = g.rounds[game],
        q = r && currentGameQuestion(r)
      if (
        !r ||
        !q ||
        r.complete ||
        r.answers.length !== r.index ||
        !canAnswerGame(r) ||
        !gameOptions(r).includes(choice) ||
        choice === r.removed
      )
        return
      recordGameDecision(state, g, r, q, choice)
    })
  }
  function recordGameDecision(
    state: WorkspaceState,
    g: GameState,
    r: GameRound,
    q: NonNullable<ReturnType<typeof currentGameQuestion>>,
    choice: string,
  ) {
    const assisted = r.assistId === q.id,
      independent = !assisted && !r.guided,
      correct = gameExpected(r.game, q) === choice,
      repair = r.slots[r.index].repair
    r.answers.push({ id: q.id, choice, correct, assisted, independent, repair })
    r.moves++
    const slot = r.slots[r.index],
      judgmentCorrect =
        gameKind(r.game) === 'hex-breaker' ? slot.judgment === (slot.claim === q.answer ? 'valid' : 'hexed') : undefined
    if (judgmentCorrect !== undefined) r.answers[r.answers.length - 1].judgmentCorrect = judgmentCorrect
    const gameCorrect = correct && judgmentCorrect !== false
    if (ctx.practice.isClassicGame(r.game))
      ctx.practice.record(
        (g.practice ??= newClassicPractice()),
        r.game,
        q.id,
        independent,
        gameCorrect ? (repair ? 'repair' : 'correct') : 'miss',
        choice,
        Date.now(),
      )
    r.streak = gameCorrect ? r.streak + 1 : 0
    r.bestStreak = Math.max(r.bestStreak, r.streak)
    // The provider chooses the recording policy, without altering the game's scored evidence.
    ctx.recordStudy(state, r, q, choice, independent, gameCorrect, repair)
    if (isClassification(r.game)) return
    const spark = 'game:mending:' + q.id,
      hadSpark = !!state.rewards.receipts[spark]
    const mended = updateMending(state, g.mending, q.id, gameCorrect, independent)
    if (!hadSpark && state.rewards.receipts[spark]) {
      const grants = r.grants ?? (r.grants = { seal: false, fragment: false, lore: 0, sparks: 0 })
      grants.sparks++
    }
    if (mended) delete r.due[q.id]
    // At most one repeat per question per round. A late miss stays queued for the next round.
    if (!gameCorrect && !repair) r.due[q.id] = r.index + MENDING_DELAY + 1
  }
  // Only scored questions damage the boss; mending repeats and carried-over repairs never do.
  function gauntletWard(r: GameRound, answered = r.answers.length) {
    const hits = r.answers.slice(0, answered).filter(a => a.correct && !a.repair).length
    return Math.max(0, 100 - Math.floor((hits * 100) / Math.max(1, r.slots.filter(s => !s.repair).length)))
  }
  function advanceGame(state: WorkspaceState, game: string) {
    edit(state, g => {
      const r = g.rounds[game]
      if (!r || r.board || r.complete || r.answers.length !== r.index + 1) return
      r.index++
      r.assistId = null
      r.removed = null
      const due = Object.entries(r.due)
        .filter(([id, at]) => at <= r.index && Object.hasOwn(g.mending, id))
        .sort((a, b) => a[1] - b[1])
      if (due.length && r.index <= r.slots.length) {
        const [id] = due[0]
        delete r.due[id]
        r.slots.splice(r.index, 0, makeSlot(game, id, true, (g.rotation?.clock ?? 0) + r.index))
      }
      if (r.index < r.slots.length) return
      finishGame(state, g, r)
    })
  }
  function finishGame(state: WorkspaceState, g: GameState, r: GameRound) {
    const game = r.game
    r.complete = true
    const result = ctx.summary(r.answers),
      prior = g.bests[game]
    // Personal best moves only for a qualifying clear, so failed rounds are not records.
    g.bests[game] = {
      score: Math.max(prior?.score ?? 0, result.score),
      streak: Math.max(prior?.streak ?? 0, r.bestStreak),
      moves: result.score >= 80 ? Math.min(prior?.moves || Infinity, r.moves) : (prior?.moves ?? 0),
    }
    const grants = r.grants ?? (r.grants = { seal: false, fragment: false, lore: 0, sparks: 0 })
    grants.seal = ctx.seal(state, game, result.correct, result.total)
    const chapter = !ctx.private && /^whispering-library-([1-9])$/.exec(game)
    if (chapter) {
      grants.fragment = grantLegacyChapterFragment(state, Number(chapter[1]), result.correct === result.total)
      if (result.correct * 100 >= result.total * 80)
        for (let i = 1; i <= result.total; i++) {
          const id = game + ':page-' + i,
            had = Object.hasOwn(gameCollection(state), 'game:lore:' + id)
          unlockLore(state, id, 'Chapter ' + chapter[1] + ' · Page ' + i)
          if (!had && Object.hasOwn(gameCollection(state), 'game:lore:' + id)) grants.lore++
        }
    }
  }
  function selectMatchClue(state: WorkspaceState, id: string, game: string = 'memory-constellation') {
    edit(state, g => {
      const r = g.rounds[game],
        b = r?.board
      if (!r || !b || r.complete || b.linked.includes(id) || !r.slots.some(s => s.id === id)) return
      b.selected = id
    })
  }
  function matchStar(state: WorkspaceState, choice: string, game: string = 'memory-constellation') {
    edit(state, g => {
      const r = g.rounds[game],
        b = r?.board
      if (
        !r ||
        !b ||
        r.complete ||
        !b.selected ||
        b.linked.includes(b.selected) ||
        !r.slots[0].options?.includes(choice) ||
        b.linked.some(id => ctx.questions.get(id)?.answer === choice)
      )
        return
      const id = b.selected,
        q = ctx.questions.get(id)!,
        correct = q.answer === choice
      b.last = { clue: id, choice, correct }
      // A wrong star is independent evidence immediately, even if the round is
      // abandoned before the learner links it. Linking after a miss is a repair.
      if (ctx.practice.isClassicGame(game))
        ctx.practice.record(
          (g.practice ??= newClassicPractice()),
          game,
          id,
          !r.guided,
          correct ? (b.misses.includes(id) ? 'repair' : 'correct') : 'miss',
          choice,
          Date.now(),
        )
      r.moves++
      if (!correct) {
        if (!b.misses.includes(id)) b.misses.push(id)
        r.streak = 0
        return
      }
      const firstTry = !b.misses.includes(id)
      b.linked.push(id)
      b.selected = null
      r.answers.push({
        id,
        choice,
        correct: true,
        assisted: false,
        independent: firstTry && (!ctx.private || !r.guided),
        repair: false,
      })
      r.index = b.linked.length
      r.streak = firstTry ? r.streak + 1 : 0
      r.bestStreak = Math.max(r.bestStreak, r.streak)
      if (r.index === r.slots.length) finishGame(state, g, r)
    })
  }
  function previewBank() {
    return questions
      .filter(q => assessmentEligible(q) && q.options.length <= 4)
      .slice(0, 9)
      .map(q => q.id)
  }

  return {
    gameExpected,
    gamesFrom,
    bossRematch,
    endRealmGame,
    startRealmGame,
    recordOracleMending,
    oracleMendingPending,
    judgeHex,
    inspectEvidence,
    canAnswerGame,
    startRotatingGame,
    startGame,
    restoreGuidedRound,
    chooseGameRoute,
    currentGameQuestion,
    gameOptions,
    assistGame,
    answerGame,
    gauntletWard,
    advanceGame,
    selectMatchClue,
    matchStar,
    previewBank,
  }
}

export type GameSession = ReturnType<typeof createGameSession>
export const legacyGameSession = createGameSession()
export const {
  gameExpected,
  gamesFrom,
  bossRematch,
  endRealmGame,
  startRealmGame,
  recordOracleMending,
  oracleMendingPending,
  judgeHex,
  inspectEvidence,
  canAnswerGame,
  startRotatingGame,
  startGame,
  restoreGuidedRound,
  chooseGameRoute,
  currentGameQuestion,
  gameOptions,
  assistGame,
  answerGame,
  gauntletWard,
  advanceGame,
  selectMatchClue,
  matchStar,
  previewBank,
} = legacyGameSession

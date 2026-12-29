// Recommendations from genuine, course-local game evidence. This is a pure read
// of the persisted ledgers. No synthetic academic attempt, reward or date.
import type { WorkspaceState } from '../workspace'
import { assessmentEligible, type CourseQuestion } from '../course/content'
import type { PrivateGameSession } from './private-game-session'
import type { CourseContent } from '../course/content'
import type { StudyEngine } from '../course/study'
import type { GameState } from './session'
import type { classicReport } from './classic-progress'
import { gameKind } from './game-course'
import type { ClassicOutcome } from './classic-progress'
import { promptKey } from './rotation'
import { realmGames } from './realm-content'

type GameObservation = {
  question: CourseQuestion
  game: string
  result: ClassicOutcome
  order: number
  at: number | null
  choice: string | null
}
type StudyObservation = { correct: boolean; repair: boolean; at: number | null; choice: string; id: string }
export type FormativeResult = 'correct' | 'miss' | 'repair' | 'guided' | 'unseen'
export type FormativeItem = {
  question: CourseQuestion
  result: FormativeResult
  sources: ('game' | 'study')[]
  successAt: number | null
  freshSuccessAt: number | null
}
export type GameFocus = {
  key: string
  title: string
  kind: 'concept' | 'topic'
  status: 'miss' | 'repair' | 'application' | 'delayed' | 'waiting' | 'exhausted'
  reason: string
  fresh: CourseQuestion[]
  recall?: CourseQuestion
  earliestReview: number | null
  sourceGame: string
  explanation?: string
}
export const GAME_TRANSFER_DELAY = 72 * 60 * 60 * 1000
// A short repeat window is a formative heuristic, not a validated mastery cutoff.
export const QUICK_RECHECK_WINDOW = 10 * 60 * 1000
const dated = (n: number | null, now: number): n is number =>
  n !== null && Number.isSafeInteger(n) && n >= 0 && n <= now

function latestGame(a: GameObservation | undefined, b: GameObservation) {
  if (!a) return b
  // Undated recovered evidence has no reliable temporal ordering. Conflicting
  // undated outcomes remain conservative; a dated read may supersede them.
  const risk = (o: ClassicOutcome) => (o === 'miss' ? 2 : o === 'repair' ? 1 : 0)
  if (a.at === null && b.at === null) return risk(b.result) >= risk(a.result) ? b : a
  if (a.at === null) return b
  if (b.at === null) return a
  return b.order > a.order ? b : a
}

type LearningSource = {
  material: { content: CourseContent; study: StudyEngine }
  questions: ReadonlyMap<string, CourseQuestion>
  engine: { gamesFrom: (state: WorkspaceState) => GameState }
  position: PrivateGameSession['position']
  report: (state: WorkspaceState, now?: number) => ReturnType<typeof classicReport>
  concept?: (q: CourseQuestion) => { id: string; title: string; kind: 'concept' | 'topic' }
  // Legacy mirrored game/study entries can have slightly different timestamps.
  legacyMirrors?: boolean
}
export function createGameLearning(adapter: LearningSource) {
  const { material, questions, engine, position } = adapter
  const studyBank = material.content.questions.filter(assessmentEligible)
  const studyIds = new Set(studyBank.map(q => q.id))
  const byPrompt = new Map<string, CourseQuestion>()
  for (const q of [...studyBank, ...questions.values()]) {
    if (assessmentEligible(q) && !byPrompt.has(promptKey(q))) byPrompt.set(promptKey(q), q)
  }
  const pool = [...byPrompt.values()]
  const info = (input: CourseQuestion) => {
    const q = byPrompt.get(promptKey(input)) ?? input
    return (
      adapter.concept?.(q) ??
      (q.conceptId
        ? { id: 'concept:' + q.conceptId, title: q.conceptId.replaceAll('-', ' '), kind: 'concept' as const }
        : {
            id: 'topic:' + (q.topicId ?? q.lessonId ?? q.section),
            title: position(q)?.title ?? q.section,
            kind: 'topic' as const,
          })
    )
  }
  const group = (q: CourseQuestion) => info(q).id
  const display = (q: CourseQuestion) => info(q).title
  const scopedExposure = (state: GameState) =>
    new Set(Object.keys(state.rotation?.seen ?? {}).filter(p => byPrompt.has(p)))

  function plan(state: WorkspaceState, now = Date.now()) {
    const gameSave = engine.gamesFrom(state)
    const report = adapter.report(state, now)
    const study = material.study.studyFrom(state.progress)
    // An exposure in ANY of the classic games or study (even guided) prevents
    // an item from being labelled fresh. Reserved banks are conservatively excluded.
    const gameExposed = scopedExposure(gameSave)
    const gameAnswered = new Set<string>()
    const gameSuccess = new Map<string, number>()
    const gameFreshSuccess = new Map<string, number>()
    const studySuccess = new Map<string, number>()
    const studyFirstDate = new Map<string, number | null>()
    const firstIndependentStudy = new Set<string>()
    const studyAnswered = new Set<string>()
    const gaps = new Map<string, number[]>()
    const gapAt = (p: string, at: number | null) => {
      if (dated(at, now)) gaps.set(p, [...(gaps.get(p) ?? []), at])
    }
    const quickRepair = (p: string, at: number | null) =>
      dated(at, now) && (gaps.get(p) ?? []).some(t => at >= t && at - t < QUICK_RECHECK_WINDOW)
    const mirror = (g: GameObservation, a: StudyObservation) =>
      adapter.legacyMirrors &&
      g.question.id === a.id &&
      g.choice === a.choice &&
      dated(g.at, now) &&
      dated(a.at, now) &&
      a.at >= g.at &&
      a.at - g.at <= 1000
    const earliest = (map: Map<string, number>, p: string, at: number | null) => {
      if (dated(at, now)) map.set(p, Math.min(map.get(p) ?? at, at))
    }
    const exposed = new Set(gameExposed)
    const observations = new Map<string, GameObservation>()
    const gameByPrompt = new Map<string, GameObservation>()
    const past = new Map<string, StudyObservation>()
    const firstStudySuccess = new Map<string, number>()
    const studyExposed = new Set<string>()
    for (const [game, items] of Object.entries(gameSave.practice?.byGame ?? {}))
      for (const [id, item] of Object.entries(items)) {
        const question = questions.get(id)
        if (!question || !assessmentEligible(question)) continue
        const p = promptKey(question)
        gameExposed.add(p)
        if (item.guided || (item.latest && (item.latest.at === null || dated(item.latest.at, now)))) gameAnswered.add(p)
        exposed.add(p)
        earliest(gameSuccess, p, item.successAt)
        earliest(gameFreshSuccess, p, item.firstSeenSuccessAt)
        const r = item.latest
        if (!r || (r.at !== null && !dated(r.at, now))) continue
        if (r.result !== 'correct') gapAt(p, r.at)
        const record = { question, game, ...r }
        const key = group(question) + '\u0000' + p
        observations.set(key, latestGame(observations.get(key), record))
        gameByPrompt.set(p, latestGame(gameByPrompt.get(p), record))
      }
    for (const a of study.attempts) {
      const q = questions.get(a.question)
      if (!q || !assessmentEligible(q)) continue
      const p = promptKey(q)
      const t = a.at ? Date.parse(a.at) : NaN
      const at = dated(t, now) ? t : null
      if (!studyFirstDate.has(p)) {
        studyFirstDate.set(p, at)
        if (a.mode !== 'guided' && a.chosen === q.answer) firstIndependentStudy.add(p)
      }
      if (q.options.includes(a.chosen) && !(Number.isFinite(t) && t > now)) studyAnswered.add(p)
      if (
        (a.mode === 'independent' || a.mode === 'test') &&
        q.options.includes(a.chosen) &&
        !(Number.isFinite(t) && t > now)
      ) {
        const correct = q.answer === a.chosen
        const observation = { correct, repair: false, at, choice: a.chosen, id: q.id }
        const game = gameByPrompt.get(p)
        observation.repair =
          correct && (quickRepair(p, at) || (!!game && game.result !== 'correct' && !!mirror(game, observation)))
        past.set(p, observation)
        if (!correct || observation.repair) gapAt(p, at)
        else earliest(studySuccess, p, at)
        if (!studyExposed.has(p) && correct && !observation.repair && at !== null && !gameExposed.has(p))
          firstStudySuccess.set(p, at)
      }
      studyExposed.add(p)
      exposed.add(p)
    }
    // Unified formative view: one latest independent result per distinct
    // approved prompt, regardless of game, course-study or recall entry point.
    // Existing official/practice-exam metrics still read their own study ledger.

    const items: FormativeItem[] = []
    for (const q of pool) {
      const p = promptKey(q),
        g = gameByPrompt.get(p),
        a = past.get(p)
      const sources: FormativeItem['sources'] = [
        ...(gameAnswered.has(p) ? ['game' as const] : []),
        ...(studyAnswered.has(p) ? ['study' as const] : []),
      ]
      let result: FormativeResult = sources.length ? 'guided' : 'unseen'
      if (g) result = g.result === 'correct' && quickRepair(p, g.at) ? 'repair' : g.result
      if (a) {
        const academicResult = a.correct ? (a.repair ? 'repair' : 'correct') : 'miss'
        // Equal timestamps can be a single mirrored game answer. Prefer
        // the game judgment if the outcomes differ. Without reliable dates
        // prefer the less optimistic conflicting result.
        if (
          !g ||
          (dated(a.at, now) && dated(g.at, now) && a.at > g.at && !mirror(g, a)) ||
          ((!dated(a.at, now) || !dated(g.at, now)) && academicResult === 'miss')
        )
          result = academicResult
      }
      const successes = [gameSuccess.get(p), studySuccess.get(p)].filter(
        (t): t is number => t !== undefined && !quickRepair(p, t),
      )
      const gFresh = gameFreshSuccess.get(p),
        firstDate = studyFirstDate.get(p)
      // A game-specific first success is only fresh across sources if study
      // has no earlier or undated exposure to that prompt.
      const freshTimes = [
        firstStudySuccess.get(p),
        gFresh !== undefined &&
        !quickRepair(p, gFresh) &&
        (firstDate === undefined ||
          (firstDate !== null && (firstDate > gFresh || (firstDate === gFresh && firstIndependentStudy.has(p)))))
          ? gFresh
          : undefined,
      ].filter((t): t is number => t !== undefined)
      items.push({
        question: q,
        result,
        sources,
        successAt: successes.length ? Math.min(...successes) : null,
        freshSuccessAt: freshTimes.length ? Math.min(...freshTimes) : null,
      })
    }
    const summarize = (xs: FormativeItem[]) => {
      const correct = xs.filter(x => x.result === 'correct'),
        missed = xs.filter(x => x.result === 'miss').length,
        recheck = xs.filter(x => x.result === 'repair').length,
        guided = xs.filter(x => x.result === 'guided').length,
        unseen = xs.filter(x => x.result === 'unseen').length
      const demonstrated = correct.length >= 2 && !missed && !recheck
      const retained =
        demonstrated &&
        correct.some(
          b =>
            dated(b.freshSuccessAt, now) &&
            correct.some(
              a =>
                a.question.id !== b.question.id &&
                dated(a.successAt, now) &&
                b.freshSuccessAt! - a.successAt >= GAME_TRANSFER_DELAY,
            ),
        )
      const status = missed
        ? 'Needs practice'
        : recheck
          ? 'Recheck after correction'
          : retained
            ? 'Delayed transfer demonstrated'
            : demonstrated
              ? 'Demonstrated across questions'
              : correct.length
                ? 'More independent evidence needed'
                : guided
                  ? 'Guided exposure only'
                  : 'Not yet practiced'
      return {
        total: xs.length,
        attempted: xs.length - unseen,
        independent: correct.length + missed + recheck,
        correct: correct.length,
        missed,
        recheck,
        guided,
        unseen,
        demonstrated,
        retained,
        status,
      }
    }
    const formativeGroups = new Map<string, FormativeItem[]>()
    for (const item of items) {
      const key = group(item.question)
      formativeGroups.set(key, [...(formativeGroups.get(key) ?? []), item])
    }
    const formativeRows = [...formativeGroups]
      .map(([key, xs]) => ({
        key,
        title: display(xs[0].question),
        kind: info(xs[0].question).kind,
        ...summarize(xs),
        game: xs.filter(i => i.sources.includes('game')).length,
        study: xs.filter(i => i.sources.includes('study')).length,
      }))
      .sort((a, b) => b.missed + b.recheck - (a.missed + a.recheck) || a.title.localeCompare(b.title))
    const formative = {
      ...summarize(items),
      rows: formativeRows,
      items,
      conceptsDemonstrated: formativeRows.filter(r => r.kind === 'concept' && r.demonstrated).length,
      conceptsRetained: formativeRows.filter(r => r.kind === 'concept' && r.retained).length,
      game: items.filter(i => i.sources.includes('game')).length,
      study: items.filter(i => i.sources.includes('study')).length,
    }
    const groups = new Map<string, GameObservation[]>()
    for (const o of observations.values()) {
      const key = group(o.question)
      groups.set(key, [...(groups.get(key) ?? []), o])
    }
    const outcomes = new Map(items.map(item => [promptKey(item.question), item]))
    const focuses: GameFocus[] = []
    for (const [key, records] of groups) {
      const related = studyBank.filter(q => group(q) === key)
      const clean = records.filter(o => outcomes.get(promptKey(o.question))?.result === 'correct')
      const unresolved = records
        .flatMap(o => {
          const item = outcomes.get(promptKey(o.question))
          return item?.result === 'miss' || item?.result === 'repair' ? [{ ...o, result: item.result }] : []
        })
        .sort((a, b) => Number(b.result === 'miss') - Number(a.result === 'miss') || b.order - a.order)
      const reference = unresolved[0] ?? clean[0]
      if (!reference) continue
      const seen = new Set(exposed)
      const fresh = related
        .filter(q => {
          const p = promptKey(q)
          if (seen.has(p)) return false
          seen.add(p)
          return true
        })
        .sort(
          (a, b) =>
            Number(b.format === 'scenario') - Number(a.format === 'scenario') ||
            Math.abs((a.difficulty ?? 3) - 4) - Math.abs((b.difficulty ?? 3) - 4) ||
            a.id.localeCompare(b.id),
        )
        .slice(0, 3)
      const common = {
        key,
        title: display(reference.question),
        kind: info(reference.question).kind,
        sourceGame: realmGames.find(g => g.id === gameKind(reference.game))?.title ?? reference.game,
      }
      if (unresolved.length) {
        const q = reference.question,
          at = reference.choice === null ? -1 : q.options.indexOf(reference.choice)
        // Correcting a wrong hex judgment is different from choosing an
        // incorrect distractor. Never attach a rationale to a correct choice.
        const explanation = reference.choice !== q.answer && at >= 0 ? (q.distractorRationales?.[at] ?? q.why) : q.why
        focuses.push({
          ...common,
          status: reference.result === 'miss' ? 'miss' : 'repair',
          reason:
            reference.result === 'miss'
              ? 'Revisit a missed game response'
              : 'Recheck an immediate correction independently',
          fresh,
          recall: studyIds.has(q.id) ? q : studyBank.find(x => promptKey(x) === promptKey(q)),
          earliestReview: null,
          explanation,
        })
        continue
      }
      const row = formativeRows.find(r => r.key === key)!
      const correctPrompts = row.correct
      if (!fresh.length) {
        // A completed or exhausted bank must not fabricate a transfer item.
        if (correctPrompts < 2)
          focuses.push({
            ...common,
            status: 'exhausted',
            reason: 'No unseen related question is available',
            fresh: [],
            earliestReview: null,
          })
        continue
      }
      if (correctPrompts < 2) {
        focuses.push({
          ...common,
          status: 'application',
          reason: 'Check understanding with a different question',
          fresh,
          earliestReview: null,
        })
        continue
      }
      // Do not repeat the delayed recommendation once the game or academic
      // ledger independently demonstrates retention, or an unexposed study
      // prompt has been answered correctly after the earlier game success.
      const times = clean.flatMap(o => {
        const at = outcomes.get(promptKey(o.question))?.successAt ?? null
        return dated(at, now) ? [at] : []
      })
      const earliest = times.length ? Math.min(...times) : null
      const retained = row.retained
      if (retained || earliest === null) continue
      const due = earliest + GAME_TRANSFER_DELAY
      focuses.push({
        ...common,
        status: due <= now ? 'delayed' : 'waiting',
        reason:
          due <= now ? 'A fresh delayed-transfer check is due' : 'Allow time before a fresh delayed-transfer check',
        fresh: due <= now ? fresh : [],
        earliestReview: due,
      })
    }
    const order: Record<GameFocus['status'], number> = {
      miss: 0,
      repair: 1,
      delayed: 2,
      application: 3,
      waiting: 4,
      exhausted: 5,
    }
    focuses.sort(
      (a, b) =>
        order[a.status] - order[b.status] ||
        (a.earliestReview ?? 0) - (b.earliestReview ?? 0) ||
        a.key.localeCompare(b.key),
    )
    const ready = focuses.filter(f => f.fresh.length || f.recall)
    const recallIds = [...new Set(focuses.flatMap(f => (f.recall ? [f.recall.id] : [])))].slice(0, 3)
    // At most one item per focus (up to three) in a general adaptive mission.
    // Exact repeats are recall, not fresh transfer; scheduled academic
    // questions are still filtered by the adaptive engine.
    const mission = ready.flatMap(f => f.fresh[0] ?? (f.recall ? [f.recall] : [])).slice(0, 3)
    return { report, formative, focuses, next: ready[0], recallIds, mission }
  }
  function gameExposure(state: WorkspaceState) {
    const saved = engine.gamesFrom(state)
    const seen = scopedExposure(saved)
    for (const items of Object.values(saved.practice?.byGame ?? {}))
      for (const id of Object.keys(items)) {
        const q = questions.get(id)
        if (q) seen.add(promptKey(q))
      }
    return seen
  }
  function startFreshQuest(state: WorkspaceState, key: string, now = Date.now()) {
    const focus = plan(state, now).focuses.find(f => f.key === key)
    if (!focus?.fresh.length) throw Error('A fresh question is not available.')
    material.study.updateStudy(state, d => {
      if (d.session && d.session.index < d.session.ids.length) throw Error('Resume your saved study session first.')
      material.study.startStudy(d, 'independent', focus.fresh, 'mixed')
    })
  }
  return { plan, gameExposure, startFreshQuest }
}
export type GameLearning = ReturnType<typeof createGameLearning>
export type GameLearningPlan = ReturnType<GameLearning['plan']>

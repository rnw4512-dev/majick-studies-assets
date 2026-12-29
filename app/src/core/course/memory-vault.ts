// Course-neutral version of the former memory-vault.ts; the D669 binding keeps the old module name.
import type { CourseContent, CourseQuestion } from './content'
import type { Study, StudyEngine, AssessmentResult } from './study'
import { belongsToTopic } from './content'
import type { Adaptive } from './adaptive'
import type { Readiness } from './readiness'
import { readGrimoire } from '../scholars-grimoire'
import type { WorkspaceState } from '../workspace'
import type { GameLearning } from '../games/game-learning'

export type MemoryCard = { box: number; due: number; lastReviewed: number }

export function createMemoryVault(
  content: CourseContent,
  engine: StudyEngine,
  adaptive: Adaptive,
  readiness: Readiness,
  readPins: (state: WorkspaceState) => string[] = s => readGrimoire(s).pins,
  gameLearning?: GameLearning,
) {
  const { sections } = content
  const { examInProgress, recordStudyAnswer, studyFrom, updateStudy } = engine
  const { adaptiveEvidence, adaptivePool, grimoireEntries } = adaptive
  const { examAnalysis } = readiness
  const MEMORY_INTERVALS = [1, 3, 7, 14, 30] as const
  const DAY = 86400000,
    KEY = engine.memoryKey
  const bank = new Map(adaptivePool.map(q => [q.id, q]))
  function record(x: unknown): x is Record<string, unknown> {
    return !!x && typeof x === 'object' && !Array.isArray(x)
  }
  function time(x: unknown): x is number {
    return typeof x === 'number' && Number.isSafeInteger(x) && x >= 0 && x <= 8640000000000000
  }
  function readMemoryVault(state: WorkspaceState): { cards: Record<string, MemoryCard> } {
    const cards: Record<string, MemoryCard> = {},
      raw = state.progress[KEY]
    if (record(raw) && record(raw.cards))
      for (const [id, c] of Object.entries(raw.cards)) {
        if (
          bank.has(id) &&
          record(c) &&
          typeof c.box === 'number' &&
          Number.isInteger(c.box) &&
          c.box >= 1 &&
          c.box <= 5 &&
          time(c.due) &&
          time(c.lastReviewed) &&
          c.due === c.lastReviewed + MEMORY_INTERVALS[c.box - 1] * DAY
        )
          cards[id] = { box: c.box, due: c.due, lastReviewed: c.lastReviewed }
      }
    return { cards }
  }
  function memoryVault(state: WorkspaceState, now = Date.now()) {
    const study = studyFrom(state.progress)
    if (examInProgress(study)) return { locked: true, due: [], total: 0, nextDue: null }
    const { cards } = readMemoryVault(state),
      ids = new Set(Object.keys(cards))
    const evidence = adaptiveEvidence(study, now)
    for (const e of grimoireEntries(study, now)) ids.add(e.question.id)
    for (const id of readPins(state)) ids.add(id)
    const gameSuggested = new Set(gameLearning?.plan(state, now).recallIds ?? [])
    // Game gaps provide bounded recall suggestions. Existing boxes/due dates
    // are authoritative; merely suggesting a card never schedules a reward.
    for (const id of gameSuggested) if (bank.has(id)) ids.add(id)
    // New cards come only from mistakes (any question ever missed), pins and weak topics, never from every
    // question answered: correctly known items would otherwise flood the first review with due cards.
    // Use the Oracle's existing weak-topic analysis, selecting one representative
    // unscheduled question per weak topic instead of copying the entire question bank.
    for (const t of examAnalysis(study, now).topics) {
      const topic = sections[t.section]?.lessons[t.lesson]?.sublessons?.[t.topic]
      if (!topic) continue
      const q = adaptivePool.find(
        q =>
          q.section === 'Section ' + (t.section + 1) &&
          belongsToTopic(q, topic) &&
          !evidence.has(q.id) &&
          !ids.has(q.id),
      )
      if (q) ids.add(q.id)
    }
    const rows = [...ids].flatMap(id => {
      const question = bank.get(id)
      return question
        ? [
            {
              question,
              box: cards[id]?.box ?? 1,
              due: cards[id]?.due ?? 0,
              lastReviewed: cards[id]?.lastReviewed ?? null,
              ...(gameSuggested.has(id) ? { gameSuggested: true as const } : {}),
            },
          ]
        : []
    })
    const due = rows
      .filter(c => c.due <= now)
      .sort(
        (a, b) =>
          a.due - b.due ||
          Number(evidence.get(a.question.id)?.correct ?? true) - Number(evidence.get(b.question.id)?.correct ?? true) ||
          a.question.id.localeCompare(b.question.id),
      )
    const future = rows.filter(c => c.due > now).map(c => c.due)
    return { locked: false, due, total: rows.length, nextDue: future.length ? Math.min(...future) : null }
  }
  // Only an established schedule is a due review; a newly suggested card is not
  // a loophole for repeatedly rewarding a previously mastered question.
  function isDueToday(state: WorkspaceState, questionId: string, now = Date.now()): boolean {
    if (!time(now) || examInProgress(studyFrom(state.progress))) return false
    const card = readMemoryVault(state).cards[questionId]
    return !!card && card.due <= now
  }
  function reviewMemoryCard(state: WorkspaceState, id: string, choice: string, now = Date.now()) {
    if (!time(now) || now > 8640000000000000 - 30 * DAY) throw Error('Invalid review time.')
    if (examInProgress(studyFrom(state.progress))) throw Error('Finish your rehearsal before reviewing cards.')
    const card = memoryVault(state, now).due.find(c => c.question.id === id)
    if (!card || !card.question.options.includes(choice))
      throw Error('This card is not due or the answer is unavailable.')
    const correct = choice === card.question.answer,
      box = correct ? Math.min(5, card.box + 1) : 1
    const next = { box, due: now + MEMORY_INTERVALS[box - 1] * DAY, lastReviewed: now }
    // Preserve other schedule entries, including unknown/malformed imported data.
    const raw = state.progress[KEY],
      previous = record(raw) && record(raw.cards) ? raw.cards : {}
    updateStudy(state, s => recordStudyAnswer(state, s, card.question, choice, 'independent'))
    state.progress[KEY] = { cards: { ...previous, [id]: next } } as WorkspaceState['progress'][string]
    return { correct, ...next }
  }
  return { MEMORY_INTERVALS, readMemoryVault, memoryVault, isDueToday, reviewMemoryCard }
}

export type MemoryVault = ReturnType<typeof createMemoryVault>

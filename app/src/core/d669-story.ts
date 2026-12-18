import { questions, assessmentEligible } from './d669-content'
import { studyFrom } from './d669-study'
import { gamesFrom, startRotatingGame, restoreGuidedRound, type GameRound } from './games/session'
import type { WorkspaceState } from './workspace'
import { object } from './sanctuary'
import { chapters } from './games/library-chapters'
export { chapters }
export const chapterId = (i: number) => 'whispering-library-' + (i + 1)
export function chapterPool(i: number) {
  return questions
    .filter(q => assessmentEligible(q) && chapters[i]?.sections.some(n => q.section === 'Section ' + n))
    .map(q => q.id)
}
export function chapterCompleted(s: WorkspaceState, i: number) {
  return !!s.rewards.receipts['game:seal:' + chapterId(i)]
}
export function legacyCompleted(s: WorkspaceState, i: number) {
  const aux = object(object(s.extensions.legacyImportV1).auxiliary)
  return (
    !!object(object(object(aux['aetheria-adventure-journal-v1']).D669).chapters)['chapter-' + (i + 1)] ||
    !!s.rewards.receipts['aetheria:adventure:story:D669:chapter-' + (i + 1)]
  )
}
export function storyRound(s: WorkspaceState): GameRound | undefined {
  const g = gamesFrom(s)
  return chapters.map((_, i) => g.rounds[chapterId(i)]).find(r => r && !r.complete)
}
export function oldStoryPending(s: WorkspaceState) {
  const r = studyFrom(s.progress).story?.round
  return !!r && Array.isArray(r.ids) && r.index < r.ids.length
}
export function migrateStory(s: WorkspaceState) {
  const old = studyFrom(s.progress).story,
    r = old?.round
  if (
    !old ||
    !r ||
    !oldStoryPending(s) ||
    !Number.isInteger(r.chapter) ||
    r.chapter < 0 ||
    r.chapter > 2 ||
    storyRound(s)
  )
    return
  // Preserve historical guided evidence; do not re-award past answers or retroactively classify them independent.
  restoreGuidedRound(s, chapterId(r.chapter), r.ids, r.index, r.choices, r.routes)
  // Retain the old record for provenance, mark migrated only after a successful atomic save.
  old.round = null
}
export type StoryState = {
  round: {
    chapter: number
    ids: string[]
    index: number
    choices: string[]
    routes: ('evidence' | 'companion')[]
  } | null
  clears: Record<string, true>
  history: string[]
}
export function startChapter(s: WorkspaceState, i: number, lightning = false) {
  if (!chapters[i] || s.rewards.xp < chapters[i].gate) throw Error('Chapter is locked.')
  if (storyRound(s) || oldStoryPending(s)) throw Error('Resume your saved chapter first.')
  startRotatingGame(s, chapterId(i), chapterPool(i), 9, lightning)
}

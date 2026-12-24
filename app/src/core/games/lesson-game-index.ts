// Index already-approved game material by stable lesson/topic identity. The course owns
// the lesson structure; game engines receive resolved IDs, never generated quiz items.
import { assessmentEligible, type CourseQuestion, type Section } from '../course/content'

type GameBank = { items: readonly CourseQuestion[]; uniqueAnswers?: boolean }
type LessonBank = { ids: string[]; distinct: number }
export type LessonGameEntry = {
  id: string
  title: string
  sectionTitle: string
  banks: ReadonlyMap<string, LessonBank>
}
const key = (s: string) => s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')

export function buildLessonGameIndex(sections: readonly Section[], gameBanks: Readonly<Record<string, GameBank>>) {
  const entries: LessonGameEntry[] = []
  for (const section of sections)
    for (const lesson of section.lessons) {
      // No inferred IDs, and no extraction from lesson notes or supplied quiz text.
      if (!lesson.id) continue
      const ids = new Set([lesson.id, ...(lesson.sublessons ?? []).map(topic => topic.id)])
      const banks = new Map<string, LessonBank>()
      for (const [game, bank] of Object.entries(gameBanks)) {
        const items = bank.items.filter(
          q => assessmentEligible(q) && !!((q.topicId && ids.has(q.topicId)) || (q.lessonId && ids.has(q.lessonId))),
        )
        const prompts = new Set<string>()
        const answers = new Set<string>()
        let distinct = 0
        for (const q of items) {
          const p = key(q.prompt)
          // Mirror the rotation engine: first occurrence of an exact prompt wins;
          // constellation also requires distinct answer stars.
          if (prompts.has(p)) continue
          prompts.add(p)
          const a = q.answer.normalize('NFKC').trim().toLowerCase()
          if (bank.uniqueAnswers && answers.has(a)) continue
          answers.add(a)
          distinct++
        }
        if (items.length) banks.set(game, { ids: [...new Set(items.map(q => q.id))], distinct })
      }
      // Notes-only lessons stay visible in Study Hall, but do not become empty games.
      if (banks.size) entries.push({ id: lesson.id, title: lesson.title, sectionTitle: section.title, banks })
    }
  return entries
}

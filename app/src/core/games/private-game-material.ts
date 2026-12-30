// Approved private course material for the existing classic games.
import { createPackRuntime } from '../course/pack-runtime'
import type { StudyEngine } from '../course/study'
import { assessmentEligible, type CourseContent, type CourseQuestion } from '../course/content'
import { realmGames, realmCount, type RealmKind } from './realm-content'
import { buildLessonGameIndex } from './lesson-game-index'

const normalPrompt = (text: string) => text.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
const normalAnswer = (text: string) => text.normalize('NFKC').trim().toLowerCase()

function distinct(items: readonly CourseQuestion[], uniqueAnswers: boolean) {
  const prompts = new Set<string>(),
    answers = new Set<string>()
  return items.filter(question => {
    const p = normalPrompt(question.prompt),
      a = normalAnswer(question.answer)
    if (prompts.has(p)) return false
    prompts.add(p)
    if (uniqueAnswers && answers.has(a)) return false
    answers.add(a)
    return true
  })
}

export function createPrivateGameMaterial(candidate: unknown) {
  const { runtime, issues } = createPackRuntime(candidate)
  if (!runtime) return { material: undefined, issues }
  return { issues: [], material: materialFromVerifiedCourse(runtime) }
}

/** Called with the already validated private runtime; do not use on unchecked packs. */
export function materialFromVerifiedCourse(runtime: { content: CourseContent; study: StudyEngine; id: string }) {
  const { content, id } = runtime
  const namespace = 'imported:' + id.toLowerCase() + ':classic:'
  const reviewed = content.questions.filter(q => assessmentEligible(q) && q.options.length <= 4)
  const investigations = reviewed.filter(q => !!q.investigation)
  const approved = reviewed.filter(q => !q.investigation)
  // Preference for original four-choice scenario practice if enough exists;
  // never extract a case or concept-sort exercise from notes.
  const challenge = approved.filter(q => q.format === 'scenario' && q.options.length === 4)
  const academic = challenge.length >= realmCount('guardian-gauntlet') ? challenge : approved
  const banks: Record<RealmKind, { items: readonly CourseQuestion[]; uniqueAnswers?: boolean }> = {
    'guardian-gauntlet': { items: academic },
    'hex-breaker': { items: academic },
    'memory-constellation': { items: approved, uniqueAnswers: true },
    'section-sort': { items: approved.filter(q => q.format === 'concept-sort') },
    'scholar-investigation': { items: investigations },
  }
  const lessons = buildLessonGameIndex(content.sections, banks)
  function bankFor(kind: RealmKind, lessonId?: string) {
    const bank = banks[kind]
    const lesson = lessonId === undefined ? undefined : lessons.find(l => l.id === lessonId)
    const scoped =
      lessonId === undefined ? bank.items : bank.items.filter(q => lesson?.banks.get(kind)?.ids.includes(q.id))
    const count = distinct(scoped, !!bank.uniqueAnswers).length
    const required = realmCount(kind)
    return {
      // This is the proposed new private-only identity, never a legacy id.
      id: namespace + kind,
      kind,
      lessonId,
      ids: scoped.map(q => q.id),
      distinct: count,
      required,
      available: count >= required,
    }
  }
  return {
    course: id,
    lessons: lessons
      .map(l => ({
        id: l.id,
        title: l.title,
        sectionTitle: l.sectionTitle,
        games: realmGames.map(g => bankFor(g.id, l.id)).filter(g => g.available),
      }))
      .filter(l => l.games.length),
    games: realmGames.map(g => bankFor(g.id)),
    bankFor,
    // Resolve by stable question ID; the returned objects are the reviewed
    // runtime bank, not a second set of generated game questions.
    question: (questionId: string) => content.byId.get(questionId),
    investigation: (questionId: string) => content.byId.get(questionId)?.investigation,
    content,
    study: runtime.study,
    // Old approved rounds stay valid if later additions change the preferred pool.
    eligible: (kind: RealmKind, questionId: string) =>
      kind === 'scholar-investigation'
        ? investigations.some(q => q.id === questionId)
        : approved.some(q => q.id === questionId && (kind !== 'section-sort' || q.format === 'concept-sort')),
  }
}
export type PrivateGameMaterial = ReturnType<typeof materialFromVerifiedCourse>

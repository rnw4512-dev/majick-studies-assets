import type { WorkspaceState } from '../workspace'
import { lessonPosition, summarizeAnswers } from './analytics'
import { classicPracticeTools, type PracticeContext } from './classic-progress'
import { createPrivateGameMaterial, type PrivateGameMaterial } from './private-game-material'
import { isClassification, realmGames, type RealmKind } from './realm-content'
import { grantPrivateRealmSeal, privateRealmRewardId } from './rewards'
import { emptyRotation, rotatedBank } from './rotation'
import { createGameSession } from './session'

/** Bind the existing classic mechanics to a validated, private course bank.
 * All private state is newly namespaced. No legacy save is read or rewritten. */
export function createPrivateGameSession(candidate: unknown) {
  const { material, issues } = createPrivateGameMaterial(candidate)
  if (!material) return { adapter: undefined, issues }
  return { issues: [], adapter: sessionFromVerifiedMaterial(material) }
}

/** Bind the existing validated material without validating the same pack a second time. */
export function sessionFromVerifiedMaterial(material: PrivateGameMaterial) {
  const { content, study, course } = material
  const questions = content.byId
  const isClassicGame = (id: string): id is RealmKind =>
    realmGames.some(g => g.id === id && g.id !== 'scholar-investigation')
  const eligible = (game: string, id: string) => isClassicGame(game) && material.eligible(game, id)
  const position = (q: NonNullable<ReturnType<typeof material.question>>) => lessonPosition(q, content.sections)
  const context: PracticeContext = {
    questions,
    isClassicGame,
    eligible,
    choiceValid: (game, id, choice): choice is string | null =>
      choice === null ||
      (typeof choice === 'string' &&
        (questions.get(id)?.options.includes(choice) === true ||
          (game === 'memory-constellation' &&
            [...questions.values()].some(q => eligible(game, q.id) && q.answer === choice)))),
    concept: q =>
      q.conceptId
        ? { id: 'concept:' + q.conceptId, title: q.conceptId.replaceAll('-', ' '), kind: 'concept' }
        : {
            id: 'topic:' + (q.topicId ?? q.lessonId ?? q.section),
            title: position(q)?.title ?? q.section,
            kind: 'topic',
          },
    games: () => realmGames.filter(g => isClassicGame(g.id)),
    pool: game => (isClassicGame(game) ? material.bankFor(game).ids : []),
  }
  const practice = classicPracticeTools(context)
  const rotation = { content, study, questions }
  const summarize: typeof summarizeAnswers = answers => summarizeAnswers(answers, questions, position)
  const engine = createGameSession({
    key: 'imported:' + course.toLowerCase() + ':classicGamesV1',
    private: true,
    questions,
    slotEligible: eligible,
    validGame: isClassicGame,
    pool: context.pool,
    rotation,
    practice,
    summary: summarize,
    rewardId: game => privateRealmRewardId(course, game),
    seal: (state, game, correct, total) => grantPrivateRealmSeal(state, course, game, correct, total),
    recordStudy(state, round, q, choice, independent, gameCorrect, repair) {
      // Classification is tracked as game evidence, not academic exam evidence.
      if (isClassification(round.game)) return
      const mode = independent && !repair && (gameCorrect || choice !== q.answer) ? 'independent' : 'guided'
      study.updateStudy(state, draft => study.recordStudyAnswer(state, draft, q, choice, mode))
    },
  })
  const start = (state: WorkspaceState, kind: RealmKind, lessonId?: string, guided = false, focus?: string) => {
    const bank = material.bankFor(kind, lessonId)
    if (!bank.available) throw Error('Not enough reviewed material for this round.')
    const saved = engine.gamesFrom(state)
    const rotating = rotatedBank(state, saved.rotation ?? emptyRotation(), kind, bank.ids, bank.required, rotation)
    const ids = guided ? rotating : practice.focus(saved.practice, kind, bank.ids, rotating, bank.required, focus)
    engine.startGame(state, kind, ids, false, guided, bank.ids)
  }
  return {
    material,
    engine,
    questions,
    position,
    summarize,
    start,
    report: (state: WorkspaceState, now = Date.now()) => practice.report(engine.gamesFrom(state).practice, course, now),
  }
}
export type PrivateGameSession = ReturnType<typeof sessionFromVerifiedMaterial>

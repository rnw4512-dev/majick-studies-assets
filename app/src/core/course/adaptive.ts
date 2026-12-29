// Course-neutral version of the former adaptive-learning.ts; the D669 binding keeps the old module name.
import type { CourseContent, CourseQuestion } from './content'
import type { Study, StudyEngine, AssessmentResult } from './study'
import { assessmentEligible, belongsToLesson, belongsToTopic } from './content'
import type { GameLearning } from '../games/game-learning'
import type { WorkspaceState } from '../workspace'
import { promptKey } from '../games/rotation'

export type Evidence = {
  correct: boolean
  misses: number
  totalMisses: number
  streak: number
  last: number
  chosen: string
  at: number | null
  due: number | null
}

export function createAdaptive(content: CourseContent, engine: StudyEngine, gameLearning?: GameLearning) {
  const { questions, transferMission } = content
  const adaptivePool = [...new Map(questions.filter(assessmentEligible).map(q => [q.id, q])).values()]
  const byId = new Map(adaptivePool.map(q => [q.id, q]))
  const day = 86400000
  function adaptiveEvidence(study: Study, now: number) {
    const map = new Map<string, Evidence>()
    study.attempts.forEach((a, last) => {
      const q = byId.get(a.question)
      if (!q || (a.mode !== 'independent' && a.mode !== 'test') || !q.options.includes(a.chosen)) return
      const correct = a.chosen === q.answer,
        p = map.get(q.id),
        streak = correct ? (p?.streak ?? 0) + 1 : 0
      const t = typeof a.at === 'string' ? Date.parse(a.at) : NaN
      const at = Number.isFinite(t) && t <= now ? t : null
      const days = [1, 3, 7, 14, 30][Math.min(4, Math.max(0, streak - 1))]
      map.set(q.id, {
        correct,
        misses: correct ? 0 : (p?.misses ?? 0) + 1,
        totalMisses: (p?.totalMisses ?? 0) + Number(!correct),
        streak,
        last,
        chosen: a.chosen,
        at,
        due: correct && at !== null ? at + days * day : null,
      })
    })
    return map
  }
  function adaptiveMission(study: Study, now: number, limit = 10, state?: WorkspaceState) {
    const history = adaptiveEvidence(study, now),
      counts = new Map<string, number>(),
      selected: CourseQuestion[] = []
    const level = new Map<string, number>()
    for (const q of adaptivePool) {
      if (level.has(q.section)) continue
      const seen = adaptivePool.filter(x => x.section === q.section && history.has(x.id))
      const ratio = seen.length ? seen.filter(x => history.get(x.id)!.correct).length / seen.length : 0
      level.set(
        q.section,
        seen.length >= 15 && ratio >= 0.85
          ? 5
          : seen.length >= 10 && ratio >= 0.85
            ? 4
            : seen.length >= 5 && ratio >= 0.7
              ? 3
              : 2,
      )
    }
    const gamePlan = gameLearning && state ? gameLearning.plan(state, now) : undefined
    const gameExposure = gameLearning && state ? gameLearning.gameExposure(state) : undefined
    const formativeByPrompt = new Map(gamePlan?.formative.items.map(item => [promptKey(item.question), item.result]))

    // A bounded formative priority, not new academic attempts. Do not bypass
    // the academic due schedule or the requested mission limit.
    for (const q of gamePlan?.mission ?? []) {
      const h = history.get(q.id)
      if (
        selected.length >= limit ||
        !byId.has(q.id) ||
        selected.some(x => x.id === q.id) ||
        (h?.correct && h.due !== null && h.due > now)
      )
        continue
      selected.push(q)
      counts.set(q.section, (counts.get(q.section) ?? 0) + 1)
    }
    const alternatives = transferMission(study.attempts, now, limit, gameExposure)
    const replacementConcepts = new Set(alternatives.map(q => q.conceptId))
    // When a new scenario can test a weak/due concept, prefer it over repeating
    // the same question. Non-tagged items retain the existing schedule.
    for (const q of alternatives.filter(q =>
      adaptivePool.some(
        p =>
          p.conceptId === q.conceptId &&
          history.has(p.id) &&
          (!history.get(p.id)!.correct || (history.get(p.id)!.due ?? Infinity) <= now),
      ),
    )) {
      if (selected.length >= limit || selected.some(x => x.id === q.id)) continue
      selected.push(q)
      counts.set(q.section, (counts.get(q.section) ?? 0) + 1)
    }
    const tier = (q: CourseQuestion) => {
      const h = history.get(q.id)
      if (!h && gameExposure?.has(promptKey(q))) {
        // A game-exposed prompt is never reported as unseen. Existing study
        // due dates are authoritative when an academic attempt exists.
        const result = formativeByPrompt.get(promptKey(q))
        return result === 'miss' || result === 'repair' ? 1 : 4
      }
      return !h ? 3 : !h.correct ? (h.misses >= 2 ? 0 : 1) : h.due !== null && h.due <= now ? 2 : h.due === null ? 4 : 5
    }
    // Never fill a mission with items whose known review date is still in the future.
    for (const rank of [0, 1, 2, 3, 4]) {
      const pool = adaptivePool.filter(
        q =>
          tier(q) === rank &&
          !selected.some(x => x.id === q.id) &&
          !(q.conceptId && replacementConcepts.has(q.conceptId) && selected.some(x => x.conceptId === q.conceptId)),
      )
      while (pool.length && selected.length < limit) {
        pool.sort(
          (a, b) =>
            (counts.get(a.section) ?? 0) - (counts.get(b.section) ?? 0) ||
            (history.get(b.id)?.misses ?? 0) - (history.get(a.id)?.misses ?? 0) ||
            (rank === 3
              ? Math.abs((a.difficulty ?? 3) - (level.get(a.section) ?? 2)) -
                Math.abs((b.difficulty ?? 3) - (level.get(b.section) ?? 2))
              : 0) ||
            (history.get(a.id)?.due ?? history.get(a.id)?.last ?? 0) -
              (history.get(b.id)?.due ?? history.get(b.id)?.last ?? 0) ||
            a.id.localeCompare(b.id),
        )
        const q = pool.shift()!
        selected.push(q)
        counts.set(q.section, (counts.get(q.section) ?? 0) + 1)
      }
    }
    return {
      questions: selected,
      repair: selected.filter(q => tier(q) <= 1).length,
      unseen: selected.filter(q => tier(q) === 3).length,
      review: selected.filter(q => [2, 4].includes(tier(q))).length,
      due: adaptivePool.filter(q => tier(q) === 2).length,
      ...(gamePlan ? { gameFocus: selected.filter(q => gamePlan.mission.some(x => x.id === q.id)).length } : {}),
    }
  }
  function grimoireEntries(study: Study, now: number) {
    const h = adaptiveEvidence(study, now)
    return adaptivePool
      .filter(q => (h.get(q.id)?.totalMisses ?? 0) > 0)
      .map(q => ({ question: q, evidence: h.get(q.id)! }))
      .sort(
        (a, b) =>
          Number(a.evidence.correct) - Number(b.evidence.correct) ||
          b.evidence.totalMisses - a.evidence.totalMisses ||
          a.question.id.localeCompare(b.question.id),
      )
  }
  // Personalized repair paths use validated latest independent/test answers, never a guided
  // correction or a count of repeats as proof of a concept misconception.
  const promptKey = (q: CourseQuestion) => q.prompt.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
  function lessonLink(q: CourseQuestion) {
    const section = content.sections.findIndex((_, i) => q.section === 'Section ' + (i + 1))
    const lessons = content.sections[section]?.lessons ?? []
    // Prefer explicit topic IDs over cross-linked review questions.
    for (const explicit of [true, false]) {
      for (const [lesson, l] of lessons.entries()) {
        const topic =
          l.sublessons?.findIndex(t => (explicit ? q.topicId === t.id || q.lessonId === t.id : belongsToTopic(q, t))) ??
          -1
        if (topic >= 0)
          return {
            section,
            lesson,
            topic,
            title: l.sublessons![topic].title,
            key: section + ':' + lesson + ':' + topic,
          }
      }
    }
    const lesson = lessons.findIndex(l => belongsToLesson(q, l))
    return lesson < 0
      ? undefined
      : { section, lesson, topic: 0, title: lessons[lesson].title, key: section + ':' + lesson }
  }
  function repairMissions(study: Study, now = Date.now()) {
    const history = adaptiveEvidence(study, now)
    const exposed = new Set(
      study.attempts.flatMap(a => {
        const q = content.byId.get(a.question)
        return q ? [promptKey(q)] : []
      }),
    )
    const links = new Map(adaptivePool.map(q => [q.id, lessonLink(q)]))
    const groupKey = (q: CourseQuestion) =>
      q.conceptId ? 'concept:' + q.conceptId : links.get(q.id) ? 'topic:' + links.get(q.id)!.key : 'item:' + q.id
    const groups = new Map<string, CourseQuestion[]>()
    for (const q of adaptivePool) {
      if (history.get(q.id)?.correct !== false) continue
      const key = groupKey(q),
        group = groups.get(key) ?? []
      group.push(q)
      groups.set(key, group)
    }
    return [...groups]
      .map(([key, unresolved]) => {
        const missed = [...unresolved].sort(
          (a, b) =>
            history.get(b.id)!.misses - history.get(a.id)!.misses || history.get(b.id)!.last - history.get(a.id)!.last,
        )
        const question = missed[0],
          evidence = history.get(question.id)!,
          link = links.get(question.id)
        const seen = new Set(exposed)
        const fresh = adaptivePool
          .filter(q => {
            // For untagged items only offer related lesson practice, not claimed concept transfer.
            const related = question.conceptId
              ? q.conceptId === question.conceptId
              : !!link && links.get(q.id)?.key === link.key
            const prompt = promptKey(q)
            if (!related || seen.has(prompt)) return false
            seen.add(prompt)
            return true
          })
          .sort(
            (a, b) => Math.abs((a.difficulty ?? 3) - 4) - Math.abs((b.difficulty ?? 3) - 4) || a.id.localeCompare(b.id),
          )
          .slice(0, 3)
        const retrySeen = new Set<string>()
        const retry = missed
          .filter(q => {
            const prompt = promptKey(q)
            if (retrySeen.has(prompt)) return false
            retrySeen.add(prompt)
            return true
          })
          .slice(0, 3)
        const index = question.options.indexOf(evidence.chosen)
        return {
          key,
          title: question.conceptId ? question.conceptId.replaceAll('-', ' ') : (link?.title ?? 'Individual question'),
          kind: question.conceptId ? ('concept' as const) : ('lesson' as const),
          question,
          chosen: evidence.chosen,
          explanation: question.distractorRationales?.[index] ?? question.why,
          rule: question.conceptRule,
          link,
          unresolved: missed.length,
          repeated: missed.filter(q => history.get(q.id)!.misses >= 2).length,
          fresh,
          retry,
        }
      })
      .sort(
        (a, b) =>
          b.repeated - a.repeated ||
          b.unresolved - a.unresolved ||
          Number(b.kind === 'concept') - Number(a.kind === 'concept') ||
          a.key.localeCompare(b.key),
      )
  }
  return { adaptivePool, adaptiveEvidence, adaptiveMission, grimoireEntries, repairMissions }
}

export type Adaptive = ReturnType<typeof createAdaptive>

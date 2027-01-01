// Cross-course planning only. Related concepts are not equivalent assessments.
// Only a genuine answer in the destination course changes its academic evidence.
import { courses, type Course } from '../courses'
import { readPackCatalog } from './pack-catalog'
import { createPrivateLearningRuntime } from './private-learning-runtime'
import { assessmentEligible, type CourseQuestion } from './content'
import { gamesFrom } from '../games/session'
import { gameQuestionById } from '../games/analytics'
import { promptKey } from '../games/rotation'
import { GAME_TRANSFER_DELAY, QUICK_RECHECK_WINDOW, type FormativeItem } from '../games/game-learning'
import type { WorkspaceState, JsonObject } from '../workspace'

export const knowledgeBridgesKey = 'knowledgeBridgesV2'
const legacyBridgesKey = 'knowledgeBridgesV1'
export type Endpoint = { course: string; concept: string }
export type KnowledgeBridge = { a: Endpoint; b: Endpoint; note: string }
type BridgeShelf = { links: KnowledgeBridge[]; disabled: string[] }
const endpointId = (e: Endpoint) => JSON.stringify([e.course, e.concept])
export const bridgeId = (link: KnowledgeBridge) => JSON.stringify([endpointId(link.a), endpointId(link.b)].sort())
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const validText = (v: unknown, max: number): v is string =>
  typeof v === 'string' && v.trim().length > 0 && v.length <= max
const endpoint = (v: unknown): v is Endpoint =>
  object(v) && typeof v.course === 'string' && /^[A-Z][A-Z0-9]{2,15}$/.test(v.course) && validText(v.concept, 200)
const validLink = (v: unknown): v is KnowledgeBridge =>
  object(v) && endpoint(v.a) && endpoint(v.b) && v.a.course !== v.b.course && validText(v.note, 500)

// These are narrow, reviewed connections between already-authored concept
// groups, not new questions, shared credit, or a guess based on course titles.
export const curatedBridges: readonly KnowledgeBridge[] = [
  {
    a: { course: 'D668', concept: 'fluency-accuracy-automaticity' },
    b: { course: 'D670', concept: 'meaningful-reading-fluency' },
    note: 'Both distinguish accurate word reading from automaticity and use observed reading to choose instruction. The elementary course also emphasizes expression and comprehension.',
  },
  {
    a: { course: 'D668', concept: 'revision-versus-editing' },
    b: { course: 'D670', concept: 'writing-process-and-formative-feedback' },
    note: 'Both require feedback appropriate to the stage of writing. Distinguishing revision from editing supports, but does not replace, assessment of the entire writing process.',
  },
  {
    a: { course: 'D668', concept: 'emerging-phoneme-spelling' },
    b: { course: 'D670', concept: 'sounds-syllables-and-meaning-parts' },
    note: 'Phoneme segmentation and sound-to-print mapping support understanding how individual sounds differ from syllables and meaning-bearing word parts. Practice both contexts separately.',
  },
]
const seedIds = new Set(curatedBridges.map(bridgeId))

function shelf(state: WorkspaceState): BridgeShelf {
  const legacy = state.settings[knowledgeBridgesKey] === undefined
  const raw = legacy ? state.settings[legacyBridgesKey] : state.settings[knowledgeBridgesKey]
  if (raw === undefined) return { links: [], disabled: [] }
  if (!object(raw) || !Array.isArray(raw.links) || raw.links.length > 300 || !Array.isArray(raw.disabled))
    throw Error('Invalid saved concept links.')
  const known = new Set(seedIds)
  const rekey = new Map<string, string>()
  const migrate = (link: KnowledgeBridge) => ({
    ...link,
    a: { ...link.a, course: link.a.course === 'D669' ? 'D668' : link.a.course },
    b: { ...link.b, course: link.b.course === 'D669' ? 'D668' : link.b.course },
  })
  if (legacy)
    for (const link of curatedBridges) {
      const old = { ...link, a: { ...link.a, course: 'D669' } }
      rekey.set(bridgeId(old), bridgeId(link))
    }
  const links: KnowledgeBridge[] = []
  for (const rawLink of raw.links) {
    if (!validLink(rawLink)) throw Error('Invalid concept link.')
    const link = legacy ? migrate(rawLink) : rawLink
    if (!validLink(link) || known.has(bridgeId(link))) throw Error('Invalid or duplicated concept link.')
    known.add(bridgeId(link))
    if (legacy) rekey.set(bridgeId(rawLink), bridgeId(link))
    links.push(link)
  }
  const disabled = new Set<string>()
  for (const old of raw.disabled) {
    if (typeof old !== 'string') throw Error('Invalid disabled link.')
    const id = rekey.get(old) ?? old
    if (!known.has(id) || disabled.has(id)) throw Error('Invalid disabled link.')
    disabled.add(id)
  }
  return structuredClone({ links, disabled: [...disabled] })
}
export function readKnowledgeBridges(state: WorkspaceState) {
  try {
    const saved = shelf(state)
    return {
      links: [...curatedBridges, ...saved.links].map(link => ({
        ...link,
        id: bridgeId(link),
        enabled: !saved.disabled.includes(bridgeId(link)),
        curated: seedIds.has(bridgeId(link)),
      })),
      issue: '',
    }
  } catch {
    return {
      links: [],
      issue: 'Saved knowledge links are unreadable. Preserve your Scholar’s Archive; no links have been changed.',
    }
  }
}
export type ConceptOption = { id: string; title: string; rule: string; questions: CourseQuestion[] }
type CatalogEntry = { course: Course<string>; concepts: ConceptOption[] }
function conceptsFor(course: Course<string>): ConceptOption[] {
  const groups = new Map<string, CourseQuestion[]>()
  for (const q of course.content.questions) {
    if (!assessmentEligible(q) || !validText(q.conceptId, 200)) continue
    // The existing D669 legacy course has untagged institutional materials.
    // Its tagged, original authored challenge items are the bridge candidates.
    if (course.id === 'D668' && !/^(Original Aetheria |Original fictional classroom evidence )/.test(q.source ?? ''))
      continue
    const qs = groups.get(q.conceptId) ?? []
    if (!qs.some(x => promptKey(x) === promptKey(q))) qs.push(q)
    groups.set(q.conceptId, qs)
  }
  return [...groups.entries()]
    .map(([id, questions]) => ({
      id,
      title: id
        .replace(/^([a-z0-9]+)-(?=[a-z])/, (match, code: string) => (code.toUpperCase() === course.id ? '' : match))
        .replaceAll('-', ' '),
      rule: questions.find(q => q.conceptRule)?.conceptRule ?? '',
      questions,
    }))
    .sort((a, b) => a.title.localeCompare(b.title))
}
/** No guessed concept matches. A future private pack simply provides its
 * validated tags; a real reviewed relationship can then be added in the UI. */
export function knowledgeBridgeCatalog(state: WorkspaceState) {
  const packs = readPackCatalog(state)
  const available = new Map<string, CatalogEntry>()
  for (const course of courses) available.set(course.id, { course, concepts: conceptsFor(course) })
  const issues = packs.issues.map(i => i.reason)
  for (const pack of packs.packs.values()) {
    const result = createPrivateLearningRuntime(pack)
    const course = result.runtime
    if (course) available.set(course.id, { course, concepts: conceptsFor(course) })
    else issues.push('Course ' + pack.id + ' is unavailable for linking.')
  }
  return { available, issues }
}
type BridgeCatalog = ReturnType<typeof knowledgeBridgeCatalog>
const findConcept = (catalog: BridgeCatalog, e: Endpoint) =>
  catalog.available.get(e.course)?.concepts.find(c => c.id === e.concept)

export function addKnowledgeBridge(state: WorkspaceState, link: KnowledgeBridge, confirmed: boolean) {
  if (!confirmed || !validLink(link)) throw Error('Confirm a reviewed link between two different course concepts.')
  const saved = shelf(state)
  const id = bridgeId(link)
  if (seedIds.has(id) || saved.links.some(x => bridgeId(x) === id)) throw Error('This concept link already exists.')
  if (saved.links.length >= 300) throw Error('The saved link limit has been reached.')
  const catalog = knowledgeBridgeCatalog(state)
  if (!findConcept(catalog, link.a) || !findConcept(catalog, link.b))
    throw Error('Both linked concepts need approved practice in installed courses.')
  saved.links.push({
    a: { course: link.a.course, concept: link.a.concept },
    b: { course: link.b.course, concept: link.b.concept },
    note: link.note.trim(),
  })
  state.settings[knowledgeBridgesKey] = saved as unknown as JsonObject
}
export function setKnowledgeBridgeEnabled(state: WorkspaceState, id: string, enabled: boolean, confirmed: boolean) {
  if (!confirmed || typeof enabled !== 'boolean') throw Error('Confirm the link preference.')
  const saved = shelf(state)
  if (![...curatedBridges, ...saved.links].some(link => bridgeId(link) === id)) throw Error('Unknown knowledge link.')
  const disabled = new Set(saved.disabled)
  if (enabled) disabled.delete(id)
  else disabled.add(id)
  state.settings[knowledgeBridgesKey] = { ...saved, disabled: [...disabled] } as unknown as JsonObject
}

const date = (v: unknown, now: number) =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v <= now ? v : null
type Result = Pick<FormativeItem, 'result' | 'successAt' | 'freshSuccessAt' | 'sources'>
type CourseEvidence = { observations: Map<string, Result>; exposure: Set<string> }
function courseEvidence(
  entry: CatalogEntry,
  state: WorkspaceState,
  now: number,
  legacyExposed: ReadonlySet<string>,
  includeObservations: boolean,
): CourseEvidence {
  const { course } = entry
  const study = course.study.studyFrom(state.progress)
  const gameExposure =
    course.gameLearning?.gameExposure(state) ?? (course.id === 'D668' ? legacyExposed : new Set<string>())
  const exposure = new Set(gameExposure)
  for (const a of study.attempts) {
    const q = course.content.byId.get(a.question)
    if (q) exposure.add(promptKey(q))
  }
  // A saved in-progress bank is also reserved, even if no question was answered.
  for (const id of study.session?.ids ?? []) {
    const q = course.content.byId.get(id)
    if (q) exposure.add(promptKey(q))
  }
  const observations = new Map<string, Result>()
  if (!includeObservations) return { observations, exposure }
  if (course.gameLearning) {
    // Existing formative view deduplicates game/study mirrors, rapid correction
    // and guided evidence; keep its actual outcomes and dates.
    for (const item of course.gameLearning.plan(state, now).formative.items) {
      observations.set(promptKey(item.question), {
        result: item.result,
        sources: item.sources,
        successAt: date(item.successAt, now),
        freshSuccessAt: date(item.freshSuccessAt, now),
      })
    }
    return { observations, exposure }
  }
  // Legacy D669 has its own game and study behavior. Read the validated study
  // ledger only; conservative game exposure prevents claims of a fresh scenario.
  const seen = new Set(gameExposure)
  const gaps = new Map<string, number | null>()
  for (const a of study.attempts) {
    const q = course.content.byId.get(a.question)
    if (!q || !assessmentEligible(q)) continue
    const p = promptKey(q),
      fresh = !seen.has(p)
    seen.add(p)
    if (!q.options.includes(a.chosen)) continue
    const t = a.at === undefined ? null : Date.parse(a.at)
    if (t !== null && Number.isFinite(t) && t > now) continue
    const at = date(t, now),
      old = observations.get(p)
    if (a.mode === 'guided') {
      if (!old) observations.set(p, { result: 'guided', sources: ['study'], successAt: null, freshSuccessAt: null })
      continue
    }
    const correct = a.chosen === q.answer
    if (!correct) gaps.set(p, at)
    const gap = gaps.get(p)
    const repair =
      correct && gaps.has(p) && (at === null || gap === null || (gap !== undefined && at - gap < QUICK_RECHECK_WINDOW))
    const result = correct ? (repair ? 'repair' : 'correct') : 'miss'
    // Undated/conflicting restored results cannot outrank a known gap.
    if (old?.result === 'miss' && result === 'correct' && at === null) continue
    observations.set(p, {
      result,
      sources: ['study'],
      successAt: result === 'correct' ? (old?.successAt ?? at) : (old?.successAt ?? null),
      freshSuccessAt: result === 'correct' && fresh ? at : (old?.freshSuccessAt ?? null),
    })
  }
  return { observations, exposure }
}
function summarize(concept: ConceptOption, observations: Map<string, Result>, now: number) {
  const items = concept.questions.flatMap(q => {
    const prompt = promptKey(q),
      result = observations.get(prompt)
    return result ? [{ prompt, ...result }] : []
  })
  const correct = items.filter(x => x.result === 'correct')
  const gaps = items.filter(x => x.result === 'miss' || x.result === 'repair').length
  const retained =
    !gaps &&
    correct.some(a =>
      correct.some(
        b =>
          a.prompt !== b.prompt &&
          a.successAt !== null &&
          b.freshSuccessAt !== null &&
          b.freshSuccessAt - a.successAt >= GAME_TRANSFER_DELAY &&
          b.freshSuccessAt <= now,
      ),
    )
  return {
    correct: correct.length,
    gaps,
    guided: items.filter(x => x.result === 'guided').length,
    total: concept.questions.length,
    status: gaps
      ? 'Practice needed'
      : retained
        ? 'Delayed practice evidence'
        : correct.length >= 2
          ? 'Demonstrated across prompts'
          : correct.length
            ? 'One independent success'
            : items.some(x => x.result === 'guided')
              ? 'Guided exposure only'
              : 'No independent evidence',
    retained,
    game: items.filter(x => x.sources.includes('game') && x.result !== 'guided' && x.result !== 'unseen').length,
  }
}

export function knowledgeBridgeReport(
  state: WorkspaceState,
  targetId: string,
  now = Date.now(),
  catalog = knowledgeBridgeCatalog(state),
) {
  const links = readKnowledgeBridges(state)
  const target = catalog.available.get(targetId)
  if (links.issue || !target)
    return { rows: [], issue: links.issue || 'Selected course unavailable.', catalogIssues: catalog.issues }
  const relevant = links.links.filter(link => link.a.course === targetId || link.b.course === targetId)
  if (!relevant.length) return { rows: [], issue: '', catalogIssues: catalog.issues, unavailable: 0 }
  const participating = new Set(relevant.flatMap(link => [link.a.course, link.b.course]))
  // All known exposure, even across differently tagged courses, blocks a
  // duplicated question from being presented as a fresh transfer challenge.
  const legacy = gamesFrom(state)
  const legacyExposed = new Set(Object.keys(legacy.rotation?.seen ?? {}))
  for (const items of Object.values(legacy.practice?.byGame ?? {})) {
    for (const id of Object.keys(items)) {
      const q = gameQuestionById.get(id)
      if (q) legacyExposed.add(promptKey(q))
    }
  }
  const allExposure = new Set(legacyExposed)
  const evidence = new Map<string, CourseEvidence>()
  for (const [id, entry] of catalog.available) {
    const e = courseEvidence(entry, state, now, legacyExposed, participating.has(id))
    evidence.set(id, e)
    for (const p of e.exposure) allExposure.add(p)
  }
  const rows = relevant
    .flatMap(link => {
      const to = link.a.course === targetId ? link.a : link.b,
        from = link.a.course === targetId ? link.b : link.a
      const origin = findConcept(catalog, from),
        destination = findConcept(catalog, to)
      if (!origin || !destination) return []
      const prior = summarize(origin, evidence.get(from.course)!.observations, now)
      const local = summarize(destination, evidence.get(to.course)!.observations, now)
      const fresh = link.enabled
        ? destination.questions
            .filter(q => !allExposure.has(promptKey(q)))
            .sort(
              (a, b) =>
                Number(b.format === 'scenario') - Number(a.format === 'scenario') ||
                Math.abs((a.difficulty ?? 3) - 4) - Math.abs((b.difficulty ?? 3) - 4) ||
                a.id.localeCompare(b.id),
            )
            .slice(0, 3)
        : []
      return [{ ...link, from, to, origin, destination, prior, local, fresh }]
    })
    .sort(
      (a, b) =>
        Number(b.enabled) - Number(a.enabled) ||
        Number(b.local.gaps > 0) - Number(a.local.gaps > 0) ||
        Number(b.prior.gaps > 0) - Number(a.prior.gaps > 0) ||
        Number(b.prior.correct > 0) - Number(a.prior.correct > 0) ||
        a.destination.title.localeCompare(b.destination.title),
    )
  return {
    rows,
    issue: '',
    catalogIssues: catalog.issues,
    unavailable: relevant.length - rows.length,
  }
}
export function startKnowledgeBridgePractice(state: WorkspaceState, targetId: string, id: string, now = Date.now()) {
  const catalog = knowledgeBridgeCatalog(state)
  const course = catalog.available.get(targetId)?.course
  const row = knowledgeBridgeReport(state, targetId, now, catalog).rows.find(x => x.id === id && x.enabled)
  if (!course || !row?.fresh.length) throw Error('A fresh linked practice item is not available.')
  course.study.updateStudy(state, study => {
    if (study.session && study.session.index < study.session.ids.length)
      throw Error('Resume your saved practice session first.')
    course.study.startStudy(study, 'independent', row.fresh, 'mixed')
  })
}

/** Read-only, de-duplicated concept observations for material intake. Same
 * evidence rules as reviewed bridges; no prompts, answers or grades exported. */
export function conceptProgressCatalog(
  state: WorkspaceState,
  now = Date.now(),
  catalog = knowledgeBridgeCatalog(state),
) {
  const legacy = gamesFrom(state)
  const legacyExposed = new Set(Object.keys(legacy.rotation?.seen ?? {}))
  for (const items of Object.values(legacy.practice?.byGame ?? {})) {
    for (const id of Object.keys(items)) {
      const q = gameQuestionById.get(id)
      if (q) legacyExposed.add(promptKey(q))
    }
  }
  return [...catalog.available.values()].flatMap(entry => {
    const { observations } = courseEvidence(entry, state, now, legacyExposed, true)
    return entry.concepts.map(c => ({
      course: entry.course.id,
      title: c.title,
      id: c.id,
      rule: c.rule,
      evidence: summarize(c, observations, now),
    }))
  })
}

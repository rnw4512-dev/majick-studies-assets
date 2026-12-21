import { expect, it } from 'vitest'
import { d670ConceptMetadata, d670Comparisons } from '../src/core/d670-concepts'
import { d670Questions, d670Content, d670Study } from '../src/core/d670-course'
import { d670Topics } from '../src/core/d670-content'
import { createAdaptive } from '../src/core/course/adaptive'
import { assessmentEligible, type CourseQuestion } from '../src/core/course/content'
import type { Attempt, Study } from '../src/core/course/study'

const now = Date.parse('2026-12-20T12:00:00Z')
const day = 86400000
const engine = createAdaptive(d670Content, d670Study)
const empty = (attempts: Attempt[] = []): Study => ({ section: 0, lesson: 0, topic: 0, session: null, attempts })
const question = (id: string) => d670Questions.find(q => q.id === id)!
const attempt = (q: CourseQuestion, mode: Attempt['mode'] = 'independent', correct = false, at = now): Attempt => ({
  question: q.id,
  chosen: correct ? q.answer : q.options.find(o => o !== q.answer)!,
  correct,
  mode,
  at: new Date(at).toISOString(),
})

it('curates 15 D670 concepts while preserving every original question, answer, choice and ID', () => {
  const source: Pick<CourseQuestion, 'id' | 'prompt' | 'answer' | 'options' | 'why'>[] = []
  for (const topic of d670Topics)
    for (const q of topic.questions)
      source.push({ id: q.id, prompt: q.prompt, answer: q.answer, options: [...q.options], why: q.why })
  expect(d670Questions.map(({ id, prompt, answer, options, why }) => ({ id, prompt, answer, options, why }))).toEqual(
    source.map(({ id, prompt, answer, options, why }) => ({ id, prompt, answer, options, why })),
  )
  expect(d670ConceptMetadata.size).toBe(121)
  expect(new Set([...d670ConceptMetadata.values()].map(m => m.conceptId)).size).toBe(15)
  for (const [id, meta] of d670ConceptMetadata) {
    const q = question(id)
    expect(q, id).toBeDefined()
    expect(assessmentEligible(q), id).toBe(true)
    expect(q.conceptRule, id).toBeTruthy()
    expect(q.conceptId, id).toBe(meta.conceptId)
    if (meta.distractorRationales) {
      expect(meta.distractorRationales, id).toHaveLength(q.options.length)
      expect(meta.distractorRationales.every(Boolean), id).toBe(true)
    }
  }
  const rows = d670Content.conceptLearningProfile([], now).rows
  expect(rows).toHaveLength(15)
  expect(rows.every(r => r.total >= 4 && r.correct === 0 && !r.retained)).toBe(true)
})

it('uses distinct new morphology cases and requires delayed independent evidence for D670 transfer', () => {
  const a = question('d670-morph-construct-script'),
    b = question('d670-morph-transport-script')
  const old = attempt(a, 'independent', true, now - 4 * day)
  expect(
    d670Content.conceptLearningProfile([old, attempt(b, 'guided', true)], now).rows.find(r => r.id === a.conceptId)
      ?.retained,
  ).toBe(false)
  const demonstrated = d670Content
    .conceptLearningProfile([old, attempt(b, 'independent', true)], now)
    .rows.find(r => r.id === a.conceptId)
  expect(demonstrated).toMatchObject({ retained: true, correct: 2 })
  const miss = attempt(a)
  const transfer = d670Content.transferMission([miss], now)
  expect(transfer.some(q => q.conceptId === a.conceptId && q.id !== a.id)).toBe(true)
  expect(
    engine.adaptiveMission(empty([miss]), now).questions.some(q => q.conceptId === a.conceptId && q.id !== a.id),
  ).toBe(true)
})

it('creates a lesson-linked repair mission with honest feedback and no previously exposed fresh cases', () => {
  const a = question('d670-tier2intro-units'),
    b = question('d670-morph-syllable'),
    c = question('d670-tier2intro-phonemes')
  const wrong = attempt(a)
  const history = [wrong, attempt(b), attempt(a), attempt(a, 'guided', true), attempt(c, 'guided', true)]
  const study = empty(history)
  const before = JSON.stringify(study)
  const mission = engine.repairMissions(study, now)[0]
  expect(mission).toMatchObject({
    kind: 'concept',
    key: 'concept:sounds-syllables-and-meaning-parts',
    unresolved: 2,
    repeated: 1,
    chosen: wrong.chosen,
  })
  expect(mission.explanation).toBe(a.distractorRationales![a.options.indexOf(wrong.chosen)])
  expect(mission.link?.title).toMatch(/Target Words/)
  expect(mission.fresh.length).toBeGreaterThan(0)
  expect(mission.fresh.every(q => q.conceptId === a.conceptId && !history.some(h => h.question === q.id))).toBe(true)
  expect(mission.retry.map(q => q.id)).toEqual([a.id, b.id])
  expect(JSON.stringify(study)).toBe(before)
  const repaired = engine.repairMissions(
    empty([...history, attempt(a, 'independent', true), attempt(b, 'independent', true)]),
    now,
  )
  expect(repaired).toEqual([])
})

it('uses related topic practice for untagged items and does not pretend they share a concept', () => {
  const q = question('d670-assesswriting-narrative-score')
  expect(q.conceptId).toBeUndefined()
  const mission = engine.repairMissions(empty([attempt(q)]), now)[0]
  expect(mission.kind).toBe('lesson')
  expect(mission.rule).toBeUndefined()
  expect(mission.fresh.length).toBeGreaterThan(0)
  expect(mission.fresh.every(x => x.topicId === q.topicId && x.id !== q.id)).toBe(true)
  const noFresh = engine.repairMissions(
    empty([
      attempt(q),
      ...d670Questions.filter(x => x.topicId === q.topicId && x.id !== q.id).map(x => attempt(x, 'guided', true)),
    ]),
    now,
  )[0]
  expect(noFresh.fresh).toEqual([])
  expect(noFresh.retry.map(x => x.id)).toEqual([q.id])
  expect(
    engine.repairMissions(empty([{ ...attempt(q), chosen: 'invalid answer' }, attempt(q, 'guided')]), now),
  ).toEqual([])
})

it('provides D670-specific comparison cards for the Grimoire', () => {
  expect(d670Comparisons).toHaveLength(11)
  expect(d670Comparisons.every(c => ['Section 1', 'Section 2'].includes(c.section) && c.clue)).toBe(true)
  expect(d670Comparisons.find(c => c.b === 'MTSS Tier 2 intervention')?.clue).toMatch(/classify words/)
})

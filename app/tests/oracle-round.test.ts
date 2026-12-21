import { describe, expect, it } from 'vitest'
import { oracleEvidence, oracleOptions, oracleRound } from '../src/core/games/oracle-round'
import type { Decision } from '../src/core/games/decision-engine'
import type { CourseQuestion, PracticeAttempt } from '../src/core/course/content'
import { builtInCourses } from '../src/core/games/builtin-courses'
import { courseById } from '../src/core/courses'
import { newWorkspace } from '../src/core/workspace'
import { recordWorkshop } from '../src/core/games/workshop-rewards'

const now = Date.parse('2026-12-20T20:00:00Z')
const earlier = new Date(now - 4 * 86400000).toISOString()
const recent = new Date(now - 60 * 1000).toISOString()
const attempt = (
  q: Decision,
  correct: boolean,
  mode: PracticeAttempt['mode'] = 'independent',
  at = earlier,
): PracticeAttempt => ({
  question: q.id,
  correct,
  chosen: correct ? q.answer : q.options.find(o => o !== q.answer)!,
  mode,
  at,
})
const decision = (id: string, topic: string, competency: string, prompt = 'Question ' + id): Decision => ({
  id,
  topic,
  competency,
  course: 'TEST',
  prompt,
  options: ['one', 'two', 'three'],
  answer: 'two',
  why: 'Explanation',
})
const missed = decision('missed', 'a', 'first')
const duplicate = decision('duplicate', 'a', 'first', missed.prompt)
const linked = decision('linked', 'b', 'second')
const due = decision('due', 'c', 'first')
const dueVariant = decision('due-linked', 'd', 'second')
const extras = Array.from({ length: 20 }, (_, i) => decision('extra-' + i, 'topic-' + i, i % 2 ? 'first' : 'second'))
const bank = [missed, duplicate, linked, due, dueVariant, ...extras]
const metadata = new Map<string, CourseQuestion>(
  bank.map(q => [
    q.id,
    {
      ...q,
      section: q.competency,
      conceptId: [missed, duplicate, linked].includes(q) ? 'target' : [due, dueVariant].includes(q) ? 'spaced' : q.id,
      difficulty: q === linked || q === dueVariant ? 5 : 3,
    },
  ]),
)
const state = () => newWorkspace('local', recent).state

describe('Learning Oracle adaptive round', () => {
  it('uses fresh distinct concept applications for misses and due reviews while preserving broad coverage', () => {
    const s = state()
    const selected = oracleRound(bank, metadata, [attempt(missed, false), attempt(due, true)], s.progress, 10, now)
    expect(selected[0]).toBe(linked)
    expect(selected[1]).toBe(dueVariant)
    expect(selected).toHaveLength(10)
    expect(selected).not.toContain(duplicate)
    expect(new Set(selected.map(q => q.prompt)).size).toBe(10)
    expect(new Set(selected.map(q => q.competency)).size).toBe(2)
    expect(
      oracleRound(
        bank,
        metadata,
        [attempt(missed, false), attempt(due, true, 'independent', recent)],
        s.progress,
        10,
        now,
      )[1],
    ).not.toBe(dueVariant)
  })
  it('does not promote guided correction to independent mastery and revisits the original after independent transfer', () => {
    const s = state()
    recordWorkshop(s, missed.id, false, true, Date.parse(earlier))
    recordWorkshop(s, missed.id, true, false, Date.parse(recent))
    const history = oracleEvidence(bank, [], s.progress, now)
    expect(history.get(missed.id)?.assessed?.correct).toBe(false)
    expect(history.get(missed.id)?.latest?.correct).toBe(true)
    expect(oracleRound(bank, metadata, [], s.progress, 10, now)[0]).toBe(linked)
    recordWorkshop(s, linked.id, true, true, Date.parse(recent))
    expect(oracleRound(bank, metadata, [], s.progress, 10, now)[0]).toBe(missed)
  })
  it('recovers durable independent results, respects chronological cross-source evidence, and ignores invalid choices', () => {
    const s = state()
    s.progress.workshopIndependentV1 = { ['workshop:' + missed.id]: { correct: false, at: earlier } }
    expect(oracleRound(bank, metadata, [], s.progress, 10, now)[0]).toBe(linked)
    const h = oracleEvidence(bank, [attempt(missed, true, 'test', recent)], s.progress, now)
    expect(h.get(missed.id)?.assessed?.correct).toBe(true)
    expect(oracleEvidence(bank, [{ ...attempt(linked, true), chosen: 'invalid' }], {}, now).has(linked.id)).toBe(false)
  })
  it('supports guided-only misses without representing them as independent evidence', () => {
    const s = state()
    recordWorkshop(s, missed.id, false, false, Date.parse(earlier))
    expect(oracleEvidence(bank, [], s.progress, now).get(missed.id)?.assessed).toBeUndefined()
    expect(oracleRound(bank, metadata, [], s.progress, 10, now)[0]).toBe(linked)
  })
  it('keeps a normal round at 10 unique prompts, caps targeted repair, and never changes answers', () => {
    const results = extras.slice(0, 10).map(q => attempt(q, false))
    const selected = oracleRound(bank, metadata, results, {}, 10, now)
    expect(selected).toHaveLength(10)
    expect(selected.filter(q => results.some(a => a.question === q.id))).toHaveLength(4)
    expect(new Set(selected.map(q => q.prompt)).size).toBe(10)
    for (const q of selected) {
      expect(oracleOptions(q, selected)).toEqual(oracleOptions(q, selected))
      expect([...oracleOptions(q, selected)].sort()).toEqual([...q.options].sort())
      expect(oracleOptions(q, selected)).toContain(q.answer)
    }
    const orders = new Set(extras.map(q => oracleOptions(missed, [missed, q]).join('|')))
    expect(orders.size).toBeGreaterThan(1)
  })
  it('reuses D670’s real tagged Tier 2 vocabulary scenarios without adding or renaming bank items', () => {
    const course = courseById('D670')
    const actual = builtInCourses.get('D670')!.diagnosis
    const q = actual.find(q => q.id === 'd670-v1')!
    const selected = oracleRound(actual, course.content.byId, [attempt(q, false)], {}, 10, now)
    expect(selected[0].id).not.toBe(q.id)
    expect(course.content.byId.get(selected[0].id)?.conceptId).toBe('tier-two-academic-word-selection')
    expect(actual.includes(selected[0])).toBe(true)
    expect(selected).toHaveLength(10)
    expect(new Set(selected.map(q => q.competency)).size).toBe(2)
  })
})

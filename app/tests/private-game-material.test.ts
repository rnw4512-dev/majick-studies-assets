import { expect, it } from 'vitest'
import { createPrivateGameMaterial } from '../src/core/games/private-game-material'
import type { CoursePackV1 } from '../src/core/course/pack-import'
import { realmGamesFor, realmPool } from '../src/core/games/realm-content'

const pack = (code: string, answers = true): CoursePackV1 => {
  const prefix = code.toLowerCase()
  return {
    version: 1,
    id: code,
    title: 'Measurement',
    assessment: 'PA',
    sections: [
      {
        id: prefix + '-section',
        title: 'Section 1',
        lessons: [
          {
            id: prefix + '-lesson',
            title: 'Measurement practice',
            sublessons: [{ id: prefix + '-topic', title: 'Measurement topic' }],
          },
          { id: prefix + '-notes', title: 'Notes only', keyIdeas: ['Use consistent units.'] },
          { id: prefix + '-other', title: 'Other lesson' },
        ],
      },
    ],
    questions: Array.from({ length: 14 }, (_, n) => ({
      id: prefix + '-q' + n,
      section: 'Section 1',
      lessonId: n < 12 ? prefix + '-lesson' : prefix + '-other',
      ...(n < 12 ? { topicId: prefix + '-topic' } : {}),
      prompt: 'Independently authored measurement example ' + n,
      options: [answers ? 'Unit ' + n : 'Unit', 'An alternative that does not identify the unit'],
      answer: answers ? 'Unit ' + n : 'Unit',
      why: 'Units make comparisons interpretable.',
      conceptId: prefix + '-units',
      review: 'approved-original',
    })),
  }
}
it('resolves existing question IDs to full eligible classic rounds and excludes notes-only and undersized lessons', () => {
  const p = pack('FUTURE')
  const original = structuredClone(p)
  const material = createPrivateGameMaterial(p).material!
  expect(material.bankFor('guardian-gauntlet', 'future-lesson')).toMatchObject({
    required: 12,
    distinct: 12,
    available: true,
  })
  expect(material.bankFor('hex-breaker', 'future-lesson')).toMatchObject({ required: 8, distinct: 12, available: true })
  expect(material.bankFor('memory-constellation', 'future-lesson')).toMatchObject({
    required: 5,
    distinct: 12,
    available: true,
  })
  expect(material.bankFor('scholar-investigation').available).toBe(false)
  expect(material.bankFor('section-sort').available).toBe(false)
  expect(material.bankFor('hex-breaker', 'future-notes').ids).toEqual([])
  expect(material.bankFor('hex-breaker', 'future-other').available).toBe(false)
  expect(material.lessons.map(l => l.id)).toEqual(['future-lesson'])
  expect(material.question('future-q0')).toEqual(p.questions[0])
  expect(p).toEqual(original)
})
it('requires distinct matching answers, explicit original concept-sort material and no inferred investigation cases', () => {
  const p = pack('FUTURE', false)
  p.questions.slice(0, 10).forEach(q => {
    q.format = 'concept-sort'
  })
  const material = createPrivateGameMaterial(p).material!
  expect(material.bankFor('memory-constellation')).toMatchObject({ distinct: 1, available: false })
  expect(material.bankFor('section-sort')).toMatchObject({ distinct: 10, available: true })
  expect(material.bankFor('scholar-investigation').ids).toEqual([])
})
it('rejects malformed or built-in replacement packs and preserves legacy game ids and full pools', () => {
  const legacy = Object.fromEntries(realmGamesFor('D669').map(g => [g.id, realmPool(g.id)]))
  const d670 = Object.fromEntries(realmGamesFor('D670').map(g => [g.id, realmPool(g.id)]))
  expect(createPrivateGameMaterial(pack('D669')).material).toBeUndefined()
  expect(createPrivateGameMaterial(pack('D670')).material).toBeUndefined()
  const p = pack('FUTURE')
  p.questions[0].review = 'draft' as never
  expect(createPrivateGameMaterial(p).material).toBeUndefined()
  const a = createPrivateGameMaterial(pack('FUTURE1')).material!
  const b = createPrivateGameMaterial(pack('FUTURE2')).material!
  expect(a.bankFor('guardian-gauntlet').id).not.toBe(b.bankFor('guardian-gauntlet').id)
  expect(a.question('future2-q0')).toBeUndefined()
  expect(Object.fromEntries(realmGamesFor('D669').map(g => [g.id, realmPool(g.id)]))).toEqual(legacy)
  expect(Object.fromEntries(realmGamesFor('D670').map(g => [g.id, realmPool(g.id)]))).toEqual(d670)
})

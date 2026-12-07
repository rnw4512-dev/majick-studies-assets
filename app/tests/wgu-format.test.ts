import { describe, expect, it } from 'vitest'
import { assessmentEligible, questions, sections, belongsToLesson, wguFormatQuestions } from '../src/core/d669-content'
import { realmPool } from '../src/core/games/realm-content'
import { startRealmGame, gamesFrom } from '../src/core/games/session'
import { newWorkspace } from '../src/core/workspace'

describe('WGU-format challenge items', () => {
  it('are 45 well-formed, original, single-best-answer items across all five sections', () => {
    expect(wguFormatQuestions).toHaveLength(45)
    for (const q of wguFormatQuestions) {
      expect(assessmentEligible(q), q.id).toBe(true)
      expect(q.options).toHaveLength(4)
      expect(q.options[q.correctIndex!]).toBe(q.answer)
      expect(q.difficulty).toBeGreaterThanOrEqual(4)
      expect(q.why?.length ?? 0).toBeGreaterThan(30)
      expect(q.prompt.trim().endsWith('?'), q.id).toBe(true)
      expect(q.options.some(o => /all of the above|none of the above/i.test(o))).toBe(false)
      expect(sections[Number(q.section.slice(-1)) - 1].lessons.some(l => belongsToLesson(q, l)), q.id).toBe(true)
    }
    for (const s of [1, 2, 3, 4, 5]) expect(wguFormatQuestions.filter(q => q.section === 'Section ' + s).length).toBeGreaterThanOrEqual(8)
    const prompts = questions.map(q => q.prompt.trim().toLowerCase())
    expect(new Set(prompts).size).toBe(prompts.length)
    expect(new Set(wguFormatQuestions.map(q => q.correctIndex)).size).toBe(4)
  })
  it('make up the Guardian Gauntlet pool, ordered from harder to hardest', () => {
    const pool = realmPool('guardian-gauntlet')
    expect(new Set(pool)).toEqual(new Set(wguFormatQuestions.map(q => q.id)))
    const s = newWorkspace('t', '2026-12-06T00:00:00Z').state
    startRealmGame(s, 'guardian-gauntlet')
    const slots = gamesFrom(s).rounds['guardian-gauntlet'].slots.filter(x => !x.repair)
    expect(slots).toHaveLength(12)
    const d = slots.map(x => questions.find(q => q.id === x.id)!.difficulty!)
    expect(d).toEqual([...d].sort((a, b) => a - b))
  })
})

import { describe, expect, it } from 'vitest'
import { assessmentEligible, questions, sections, belongsToLesson, wguFormatQuestions } from '../src/core/d669-content'
import { realmPool } from '../src/core/games/realm-content'
import {
  startRealmGame,
  gamesFrom,
  gauntletWard,
  bossRematch,
  answerGame,
  advanceGame,
  currentGameQuestion,
  judgeHex,
} from '../src/core/games/session'
import { grantSeal } from '../src/core/games/rewards'
import { newWorkspace } from '../src/core/workspace'

describe('WGU-format challenge items', () => {
  it('are at least 120 well-formed, original, single-best-answer items across all five sections', () => {
    expect(wguFormatQuestions.length).toBeGreaterThanOrEqual(120)
    for (const q of wguFormatQuestions) {
      expect(assessmentEligible(q), q.id).toBe(true)
      expect(q.options).toHaveLength(4)
      expect(q.options[q.correctIndex!]).toBe(q.answer)
      expect(q.difficulty).toBeGreaterThanOrEqual(4)
      expect(q.why?.length ?? 0).toBeGreaterThan(30)
      expect(q.prompt.trim().endsWith('?'), q.id).toBe(true)
      expect(q.options.some(o => /all of the above|none of the above/i.test(o))).toBe(false)
      expect(
        sections[Number(q.section.slice(-1)) - 1].lessons.some(l => belongsToLesson(q, l)),
        q.id,
      ).toBe(true)
    }
    for (const s of [1, 2, 3, 4, 5])
      expect(wguFormatQuestions.filter(q => q.section === 'Section ' + s).length).toBeGreaterThanOrEqual(
        [16, 25, 18, 23, 18][s - 1],
      )
    const prompts = questions.map(q => q.prompt.trim().toLowerCase())
    expect(new Set(prompts).size).toBe(prompts.length)
    expect(new Set(wguFormatQuestions.map(q => q.correctIndex)).size).toBe(4)
  })
  it('does not signal the correct answer through option length', () => {
    // Count ties conservatively; measure trimmed character lengths and average per-item ratios.
    const metrics = wguFormatQuestions.map(q => {
      const lengths = q.options.map(option => option.trim().length)
      const correct = lengths[q.correctIndex!]
      const distractors = lengths.filter((_, index) => index !== q.correctIndex)
      const mean = distractors.reduce((sum, length) => sum + length, 0) / distractors.length
      return { longest: correct >= Math.max(...distractors), ratio: correct / mean }
    })
    expect(metrics.filter(item => item.longest).length / metrics.length).toBeLessThanOrEqual(0.3)
    const meanRatio = metrics.reduce((sum, item) => sum + item.ratio, 0) / metrics.length
    expect(meanRatio).toBeGreaterThanOrEqual(0.9)
    expect(meanRatio).toBeLessThanOrEqual(1.1)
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

  it('Hex Breaker also draws only WGU-format challenge items', () => {
    expect(new Set(realmPool('hex-breaker'))).toEqual(new Set(wguFormatQuestions.map(q => q.id)))
    const s = newWorkspace('t', '2026-12-06T00:00:00Z').state
    startRealmGame(s, 'hex-breaker')
    expect(gamesFrom(s).rounds['hex-breaker'].slots.filter(x => !x.repair)).toHaveLength(8)
  })
  it('after the Realm Seal, rematches rotate the full challenge bank', () => {
    const s = newWorkspace('t', '2026-12-06T00:00:00Z').state
    expect(bossRematch(s, 'hex-breaker')).toBe(false)
    grantSeal(s, 'hex-breaker', 8, 8)
    expect(bossRematch(s, 'hex-breaker')).toBe(true)
    const seen = new Set<string>()
    for (let run = 0; run < 3; run++) {
      startRealmGame(s, 'hex-breaker')
      const r = gamesFrom(s).rounds['hex-breaker']
      for (const slot of r.slots.filter(x => !x.repair)) {
        expect(realmPool('hex-breaker')).toContain(slot.id)
        expect(seen.has(slot.id)).toBe(false)
        seen.add(slot.id)
      }
      while (!gamesFrom(s).rounds['hex-breaker'].complete) {
        const round = gamesFrom(s).rounds['hex-breaker'],
          q = currentGameQuestion(round)!
        judgeHex(s, 'hex-breaker', round.slots[round.index].claim === q.answer ? 'valid' : 'hexed')
        if (round.slots[round.index].claim !== q.answer) answerGame(s, 'hex-breaker', q.answer)
        advanceGame(s, 'hex-breaker')
      }
    }
  })
})

describe('boss ward', () => {
  it('ignores mending repeats, so a missed question answered later never breaks the ward early', () => {
    const s = newWorkspace('t', '2026-12-06T00:00:00Z').state
    startRealmGame(s, 'guardian-gauntlet')
    let misses = 0
    for (let i = 0; i < 40; i++) {
      const r = gamesFrom(s).rounds['guardian-gauntlet']
      if (r.complete) break
      const q = currentGameQuestion(r)!,
        slot = r.slots[r.index]
      const wrong = !slot.repair && misses < 3
      if (wrong) misses++
      answerGame(s, 'guardian-gauntlet', wrong ? q.options.find(o => o !== q.answer)! : q.answer)
      advanceGame(s, 'guardian-gauntlet')
    }
    const r = gamesFrom(s).rounds['guardian-gauntlet']
    expect(r.answers.some(a => a.repair && a.correct)).toBe(true)
    expect(gauntletWard(r)).toBe(100 - Math.floor((9 * 100) / 12))
    expect(gauntletWard(r)).toBeGreaterThan(0)
  })
})

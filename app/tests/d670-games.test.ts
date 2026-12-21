import { describe, it, expect } from 'vitest'
import { builtInCourses } from '../src/core/games/builtin-courses'
import { checkActivity } from '../src/core/games/activity-engine'
import { d670Topics } from '../src/core/d670-content'
import { workshopMastery } from '../src/core/games/workshop-mastery'
import { newWorkspace } from '../src/core/workspace'
import { validApplication, validDecision } from '../src/core/games/decision-engine'
import { councilApplications } from '../src/core/games/d670-council-applications'
// D670 Game Realm pack (owner request 2026-12-16): built from D670 study content only.
describe('D670 game pack', () => {
  const p = builtInCourses.get('D670')!
  it('is registered next to D669 with all six activities', () => {
    expect([...builtInCourses.keys()]).toEqual(['D669', 'D670'])
    for (const k of ['forge', 'pattern'] as const)
      expect(p[k].every(a => a.course === 'D670' && checkActivity(a, a.solution))).toBe(true)
    expect(p.diagnosis.length).toBeGreaterThan(0)
    expect(p.council.length).toBeGreaterThan(0)
  })
  it('builds the PA approved words in the forge', () => {
    const built = p.forge.map(a => a.solution.map(id => a.tiles.find(t => t.id === id)!.label).join(''))
    for (const w of ['construct', 'transport', 'disrupt', 'destruct', 'dehydrate']) expect(built).toContain(w)
  })
  it('turns every D670 practice item into an oracle decision', () => {
    const ids = d670Topics.flatMap(t => t.questions.map(q => q.id))
    expect(p.diagnosis.map(d => d.id)).toEqual(ids)
    expect(p.diagnosis.every(d => d.options.includes(d.answer))).toBe(true)
  })
  it('routes Section 1 competency review to the Oracle and Pattern activities', () => {
    const id = 'd670-s1-review'
    const decisions = p.diagnosis.filter(d => d.topic === id)
    expect(decisions).toHaveLength(10)
    expect(decisions.every(d => d.competency === '2068.3.1')).toBe(true)
    expect(p.pattern.filter(a => a.topic === id)).toHaveLength(2)
  })
  it('routes each new intervention topic to the Oracle and adds practical game activities', () => {
    const counts = { 'd670-2-2-1': 17, 'd670-2-2-2': 14, 'd670-2-2-3': 14, 'd670-2-2-4': 14, 'd670-2-2-review': 14 }
    for (const [id, count] of Object.entries(counts)) {
      const decisions = p.diagnosis.filter(d => d.topic === id)
      expect(decisions).toHaveLength(count)
      expect(decisions.every(d => d.competency === '2068.3.2')).toBe(true)
      expect(p.pattern.filter(a => a.topic === id).length).toBeGreaterThan(0)
    }
    expect(p.forge.filter(a => a.topic === 'd670-2-2-1')).toHaveLength(3)
    expect(p.forge.filter(a => a.topic === 'd670-2-2-3')).toHaveLength(2)
    expect(p.forge.filter(a => a.topic === 'd670-2-2-review')).toHaveLength(2)
    expect(p.pattern.filter(a => a.topic === 'd670-2-2-review')).toHaveLength(2)
    expect(p.council.filter(d => d.topic === 'd670-2-2-2')).toHaveLength(2)
    expect(p.council.filter(d => d.topic === 'd670-2-2-3')).toHaveLength(1)
    expect(p.council.filter(d => d.topic === 'd670-2-2-4')).toHaveLength(3)
  })
  it('routes assessment-planning questions and decisions to D670 activities', () => {
    const id = 'd670-2-3-intro'
    const decisions = p.diagnosis.filter(d => d.topic === id)
    expect(decisions).toHaveLength(8)
    expect(decisions.every(d => d.competency === '2068.3.2')).toBe(true)
    expect(p.pattern.filter(a => a.topic === id)).toHaveLength(1)
    expect(p.council.filter(d => d.topic === id)).toHaveLength(1)
  })
  it('adds screening and diagnostic choices to assessment games', () => {
    const id = 'd670-2-3-1'
    const decisions = p.diagnosis.filter(d => d.topic === id)
    expect(decisions).toHaveLength(12)
    expect(decisions.every(d => d.competency === '2068.3.2')).toBe(true)
    expect(p.pattern.filter(a => a.topic === id)).toHaveLength(1)
    expect(p.council.filter(d => d.topic === id)).toHaveLength(2)
  })
  it('adds product/process and comprehension levels to assessment games', () => {
    const id = 'd670-2-3-2'
    const decisions = p.diagnosis.filter(d => d.topic === id)
    expect(decisions).toHaveLength(14)
    expect(decisions.every(d => d.competency === '2068.3.2')).toBe(true)
    expect(p.pattern.filter(a => a.topic === id)).toHaveLength(2)
    expect(p.council.filter(d => d.topic === id)).toHaveLength(2)
  })
  it('adds vocabulary assessment and formative evidence to assessment games', () => {
    const id = 'd670-2-3-3'
    const decisions = p.diagnosis.filter(d => d.topic === id)
    expect(decisions).toHaveLength(14)
    expect(decisions.every(d => d.competency === '2068.3.2')).toBe(true)
    expect(p.pattern.filter(a => a.topic === id)).toHaveLength(2)
    expect(p.council.filter(d => d.topic === id)).toHaveLength(2)
  })
  it('adds writing assessment and cumulative review decisions to the assessment games', () => {
    for (const [id, count, activities] of [
      ['d670-2-3-4', 12, 2],
      ['d670-2-3-review', 11, 1],
    ] as const) {
      const decisions = p.diagnosis.filter(d => d.topic === id)
      expect(decisions).toHaveLength(count)
      expect(decisions.every(d => d.competency === '2068.3.2')).toBe(true)
      expect(p.pattern.filter(a => a.topic === id)).toHaveLength(activities)
      expect(p.council.filter(d => d.topic === id)).toHaveLength(activities)
    }
  })
  it('adds MTSS and formative vocabulary decisions to the learning games', () => {
    const id = 'd670-2-4-intro'
    const decisions = p.diagnosis.filter(d => d.topic === id)
    expect(decisions).toHaveLength(8)
    expect(decisions.every(d => d.competency === '2068.3.2')).toBe(true)
    expect(p.pattern.filter(a => a.topic === id)).toHaveLength(1)
    expect(p.council.filter(d => d.topic === id)).toHaveLength(1)
  })
  it('adds Tier 2 word-selection evidence and Marzano routines to games', () => {
    const id = 'd670-2-4-1'
    const decisions = p.diagnosis.filter(d => d.topic === id)
    expect(decisions).toHaveLength(14)
    expect(decisions.every(d => d.competency === '2068.3.2')).toBe(true)
    expect(p.pattern.filter(a => a.topic === id)).toHaveLength(2)
    expect(p.council.filter(d => d.topic === id)).toHaveLength(2)
  })
  it('adds explicit word-introduction, generative morphology and feedback practice to games', () => {
    const id = 'd670-2-4-2'
    const decisions = p.diagnosis.filter(d => d.topic === id)
    expect(decisions).toHaveLength(16)
    expect(decisions.every(d => d.competency === '2068.3.2')).toBe(true)
    expect(p.forge.filter(a => a.topic === id)).toHaveLength(3)
    expect(p.pattern.filter(a => a.topic === id)).toHaveLength(2)
    expect(p.council.filter(d => d.topic === id)).toHaveLength(2)
  })
  it('adds extended vocabulary and cumulative review activities to the learning games', () => {
    for (const [id, count, forge, pattern, council] of [
      ['d670-2-4-3', 14, 0, 1, 2],
      ['d670-2-4-4', 16, 2, 2, 2],
      ['d670-2-4-review', 10, 0, 1, 1],
      ['d670-s2-review', 17, 0, 1, 2],
    ] as const) {
      const decisions = p.diagnosis.filter(d => d.topic === id)
      expect(decisions).toHaveLength(count)
      expect(decisions.every(d => d.competency === '2068.3.2')).toBe(true)
      expect(p.forge.filter(a => a.topic === id)).toHaveLength(forge)
      expect(p.pattern.filter(a => a.topic === id)).toHaveLength(pattern)
      expect(p.council.filter(d => d.topic === id)).toHaveLength(council)
    }
  })
  it('gives every council case evidence, an answer among its options and a reason for every option', () => {
    for (const d of p.council) {
      expect(d.evidence?.length).toBe(3)
      expect(d.options).toContain(d.answer)
      expect(d.distractorRationales?.length).toBe(d.options.length)
    }
  })
  it('enriches existing Council cases with original, valid classroom follow-ups without creating extra scored cases', () => {
    const enriched = p.council.filter(d => d.application)
    expect(enriched).toHaveLength(Object.keys(councilApplications).length)
    expect(enriched.length).toBeGreaterThanOrEqual(15)
    expect(enriched.every(d => validDecision(d) && validApplication(d.application!))).toBe(true)
    expect(new Set(enriched.map(d => d.application!.options.indexOf(d.application!.answer))).size).toBe(4)
    expect(p.council.find(d => d.id === 'd670-council-construct-meaning')?.application?.situation).toContain(
      'construct',
    )
    expect(p.diagnosis.every(d => !d.application)).toBe(true)
    expect(builtInCourses.get('D669')!.council.every(d => !d.application)).toBe(true)
  })
  it('covers every lens and every Writing Rope strand', () => {
    for (const pack of [p.pillars, p.rope])
      for (const t of pack.targets) expect(pack.items.filter(i => i.target === t.id).length).toBeGreaterThanOrEqual(2)
  })
  it('uses D670 card titles in recommendations and keeps D669 unchanged', () => {
    const s = newWorkspace('local', '2026-12-16T00:00:00Z').state
    expect(workshopMastery(p, s.progress).find(m => m.id === 'pillars')?.title).toBe('The Three Lenses Chamber')
    expect(workshopMastery(builtInCourses.get('D669')!, s.progress).find(m => m.id === 'pillars')?.title).toBe(
      'The Pillars Chamber',
    )
  })
})

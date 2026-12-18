import { describe, it, expect } from 'vitest'
import { builtInCourses } from '../src/core/games/builtin-courses'
import { checkActivity } from '../src/core/games/activity-engine'
import { d670Topics, d670PracticeIds } from '../src/core/d670-content'
import { workshopMastery } from '../src/core/games/workshop-mastery'
import { newWorkspace } from '../src/core/workspace'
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
    for (const w of ['construct', 'transport', 'disrupt', 'destruct', 'dehydrate', 'import', 'export', 'helpful'])
      expect(built).toContain(w)
  })
  it('turns every D670 practice item into an oracle decision', () => {
    const ids = d670Topics.flatMap(t => d670PracticeIds(t))
    expect(p.diagnosis.map(d => d.id)).toEqual(ids)
    expect(p.diagnosis.every(d => d.options.includes(d.answer))).toBe(true)
    const inclusive = p.diagnosis.filter(d => d.topic?.startsWith('d670-2-1-'))
    expect(inclusive).toHaveLength(34)
    expect(inclusive.every(d => d.competency === '2068.3.2')).toBe(true)
    const intervention = p.diagnosis.filter(d => d.topic === 'd670-2-2-intro')
    expect(intervention).toHaveLength(8)
    expect(intervention.every(d => d.competency === '2068.3.2')).toBe(true)
    const morphology = p.diagnosis.filter(d => d.topic === 'd670-2-2-1')
    expect(morphology).toHaveLength(25)
    expect(morphology.every(d => d.competency === '2068.3.2')).toBe(true)
    expect(p.forge.filter(a => a.topic === 'd670-2-2-1')).toHaveLength(3)
    expect(p.pattern.filter(a => a.topic === 'd670-2-2-1')).toHaveLength(2)
  })
  it('gives every council case evidence, an answer among its options and a reason for every option', () => {
    for (const d of p.council) {
      expect(d.evidence?.length).toBe(3)
      expect(d.options).toContain(d.answer)
      expect(d.distractorRationales?.length).toBe(d.options.length)
    }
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

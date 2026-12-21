import { describe, expect, it } from 'vitest'
import { builtInCourses } from '../src/core/games/builtin-courses'
import { d670Pattern } from '../src/core/games/d670-activities'
import { checkActivity } from '../src/core/games/activity-engine'
import { newWorkspace } from '../src/core/workspace'
import { saveRound, tileCheckpoint } from '../src/core/games/workshop-checkpoints'

const pack = builtInCourses.get('D670')!.pattern
const get = (id: string) => pack.find(a => a.id === 'd670-manip-' + id)!
const ordered = (id: string) => {
  const activity = get(id)
  return activity.solution.map(tile => activity.tiles.find(t => t.id === tile)!.label)
}
describe('Pattern Sanctum classroom application', () => {
  it('keeps the existing bank and original tile order checks', () => {
    expect(pack).toEqual(d670Pattern)
    expect(pack).toHaveLength(38)
    expect(new Set(pack.map(a => a.id)).size).toBe(38)
    expect(pack.every(a => checkActivity(a, a.solution))).toBe(true)
    expect(ordered('writing-routine')).toEqual(['Think', 'Plan', 'Write', 'Revise'])
  })
  it('rehearses explicit vocabulary instruction and responsive corrective feedback for construct', () => {
    expect(ordered('tier2intro-explicit-sequence')).toEqual([
      '“Our word is construct. Say it with me, read it, then write it.”',
      '“Notice con-, meaning together, and struct, meaning build. Blend the parts: construct.”',
      '“Construct means put parts together to make something. We can construct a model or an argument.”',
      'Complete a word map together: definition, sketch, examples and non-examples; give feedback.',
      '“Write a new sentence using construct and explain what is being put together.”',
    ])
    const corrective = ordered('tier2intro-corrective-cycle')
    expect(corrective[0]).toContain('notice the learner')
    expect(corrective[1]).toContain('Good try')
    expect(corrective[2]).toContain('Explain why')
    expect(corrective[3]).toContain('without my example')
    expect(get('tier2select-marzano').solution).toEqual(['3', '5', '1', '4', '0', '2'])
  })
  it('rehearses responsive literacy planning and contextual comprehension', () => {
    const diagnostic = ordered('comp-diagnostic-routine')
    expect(diagnostic[0]).toContain('independent word reading')
    expect(diagnostic[1]).toContain('precise word-recognition gap')
    expect(diagnostic[3]).toContain('new comparable text')
    expect(ordered('mtss-data-cycle')[2]).toContain('flexible small-group reteaching')
    expect(ordered('s1review-text-driven')[0]).toContain('Three Lens Framework')
    expect(ordered('s1review-reciprocal')[3]).toContain('Reread')
  })
  it('resumes a previous tile-order checkpoint using the same ID and solution positions', () => {
    const state = newWorkspace('local', '2026-12-20T12:00:00Z').state
    const a = get('tier2intro-explicit-sequence')
    const key = 'tile:' + pack[0].id
    saveRound(state, key, {
      order: pack.map(item => item.id),
      cursor: pack.indexOf(a),
      placed: ['1', '3', '4'],
      checked: false,
      independent: true,
    })
    const saved = tileCheckpoint(state, key, pack, pack)
    expect(saved.ordered[saved.cursor].id).toBe(a.id)
    expect(saved.placed).toEqual(['1', '3', '4'])
    expect(saved.independent).toBe(true)
    expect(checkActivity(a, [...saved.placed, '0', '2'])).toBe(true)
  })
})

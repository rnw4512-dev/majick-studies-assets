import { describe, expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { STARTERS, chooseStarterGuardian, needsStarterGuardian } from '../src/core/starter-guardian'
import { firstSteps, isNewScholar } from '../src/core/first-steps'
import { activeGuardian, guardianView } from '../src/core/sanctuary'

const fresh = () => newWorkspace('t', '2027-01-02T00:00:00Z').state
describe('first Guardian for a new scholar', () => {
  it('offers all ten Guardians once, starting like a freshly hatched one', () => {
    expect(STARTERS.map(([, c]) => c).sort()).toEqual([
      'aurelia',
      'briar',
      'cascade',
      'prism',
      'rook',
      'solara',
      'solstice',
      'velora',
      'vesper',
      'zephyr',
    ])
    const s = fresh()
    const before = JSON.stringify(s.rewards.xp) + s.rewards.crystals + s.rewards.fragments
    expect(needsStarterGuardian(s)).toBe(true)
    const id = chooseStarterGuardian(s, 'luna')
    expect(id).toBe('starter:luna')
    expect(activeGuardian(s)).toBe(id)
    const g = s.guardians[id] as Record<string, unknown>
    expect(g).toMatchObject({ type: 'luna', level: 1, bond: 0, studyXP: 0, totalStudyXP: 0 })
    expect(guardianView(id, s.guardians[id]).canon).toBe('velora')
    // no crystals, XP or fragments are handed out
    expect(JSON.stringify(s.rewards.xp) + s.rewards.crystals + s.rewards.fragments).toBe(before)
    expect(needsStarterGuardian(s)).toBe(false)
    expect(() => chooseStarterGuardian(s, 'nova')).toThrow(/already chosen/)
    expect(Object.keys(s.guardians)).toEqual([id])
  })
  it('is never offered when there is a Guardian, an egg or imported progress', () => {
    const a = fresh()
    a.guardians.x = { type: 'nova' }
    expect(needsStarterGuardian(a)).toBe(false)
    const b = fresh()
    b.eggs.e = { type: 'ember', progress: 0, goal: 28 }
    expect(needsStarterGuardian(b)).toBe(false)
    const c = fresh()
    c.extensions.legacyImportV1 = { fields: {} }
    expect(needsStarterGuardian(c)).toBe(false)
    expect(isNewScholar(c)).toBe(false)
    expect(() => chooseStarterGuardian(fresh(), 'dragon')).toThrow(/starting Guardians/)
  })
  it('tracks the three first steps', () => {
    const s = fresh()
    expect(firstSteps(s)).toEqual({ guardian: false, name: false, course: false })
    chooseStarterGuardian(s, 'briar')
    s.extensions.avatarNameV1 = { name: 'Mia', savedAt: '2027-01-02T00:00:00Z' }
    expect(firstSteps(s)).toMatchObject({ guardian: true, name: true, course: false })
  })
})

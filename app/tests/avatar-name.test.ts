import { describe, expect, it } from 'vitest'
import { newWorkspace } from '../src/core/workspace'
import { avatarName, saveAvatarName, validAvatarName, hasSavedLook, avatarLook, DEFAULT_LOOK } from '../src/core/avatar'

describe('avatar name', () => {
  it('saves a cleaned name apart from the look, and clears it when empty', () => {
    const s = newWorkspace('t', '2027-01-01T00:00:00Z').state
    expect(avatarName(s)).toBe('')
    saveAvatarName(s, '  Ran   the  Scholar ', Date.parse('2027-01-01T00:00:00Z'))
    expect(avatarName(s)).toBe('Ran the Scholar')
    expect(s.extensions.avatarNameV1).toEqual({ name: 'Ran the Scholar', savedAt: '2027-01-01T00:00:00.000Z' })
    // naming her is not saving a look
    expect(hasSavedLook(s)).toBe(false)
    expect(avatarLook(s)).toEqual(DEFAULT_LOOK)
    saveAvatarName(s, '   ')
    expect(avatarName(s)).toBe('')
    expect(s.extensions.avatarNameV1).toBeUndefined()
  })
  it('accepts names in any alphabet and refuses markup, symbols and overlong names', () => {
    for (const ok of ['Velora', "O'Neil", 'Anne-Marie', 'Dr. Ran', 'Zoë', 'José 2', '美月', 'Ava'])
      expect(validAvatarName(ok), ok).toBe(true)
    for (const bad of ['<b>hi</b>', 'a'.repeat(25), '-start', 'x@y', '💫', 'a\u0000b'])
      expect(validAvatarName(bad), bad).toBe(false)
    const s = newWorkspace('t', '2027-01-01T00:00:00Z').state
    expect(() => saveAvatarName(s, '<script>')).toThrow(/letters/)
    expect(s.extensions.avatarNameV1).toBeUndefined()
  })
  it('ignores a damaged saved name', () => {
    const s = newWorkspace('t', '2027-01-01T00:00:00Z').state
    s.extensions.avatarNameV1 = { name: 42 }
    expect(avatarName(s)).toBe('')
    s.extensions.avatarNameV1 = ['Ran']
    expect(avatarName(s)).toBe('')
    s.extensions.avatarNameV1 = { name: '<i>' }
    expect(avatarName(s)).toBe('')
  })
})

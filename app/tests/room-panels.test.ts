import { describe, it, expect } from 'vitest'
import { rooms, routeFromHash } from '../src/core/router'
import { panelFor } from '../src/ui/rooms/panels'
// Every room that had a screen before the route table still has one; home and the
// unmigrated Council Chamber render inside App.
describe('room panels', () => {
  it('gives each study room a lazily loaded screen', () => {
    const withPanel = rooms.filter(r => panelFor({ room: r.id, view: 'room' })).map(r => r.id)
    expect(withPanel).toEqual(['study', 'learn', 'trials', 'games', 'sanctuary', 'atelier', 'journal', 'observatory'])
    expect(panelFor(routeFromHash('#/study/story'))).toBeTruthy()
    expect(panelFor(routeFromHash('#/trials/pa'))).toBe(panelFor(routeFromHash('#/trials')))
    expect(panelFor(routeFromHash('#/archive'))).toBeUndefined()
  })
})

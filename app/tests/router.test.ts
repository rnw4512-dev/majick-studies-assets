import { describe, expect, it } from 'vitest'
import { rooms, roomFromHash, roomLink } from '../src/core/router'
describe('room routing', () => {
  it('round trips every unique room', () => {
    expect(new Set(rooms.map(room => room.id)).size).toBe(rooms.length)
    for (const room of rooms) expect(roomFromHash(roomLink(room.id))).toBe(room.id)
  })
  it('safely handles unknown routes', () => {
    for (const hash of ['', '#unknown', '#/missing', '#/../current-site']) expect(roomFromHash(hash)).toBe('home')
  })
})

import { routeFromHash, subPages, isUtility, isFocused, subPageFor, sameRoute } from '../src/core/router'
describe('route table', () => {
  it('maps every sub-page hash to its room and view and back again', () => {
    for (const [hash, page] of Object.entries(subPages)) {
      const route = routeFromHash(hash)
      expect(route).toEqual({ room: page.room, view: page.view })
      expect(subPageFor(route)?.title).toBe(page.title)
    }
  })
  it('keeps the original hashes working', () => {
    expect(routeFromHash('#/study/story')).toEqual({ room: 'study', view: 'story' })
    expect(routeFromHash('#/trials/pa')).toEqual({ room: 'trials', view: 'pa' })
    expect(routeFromHash('#/archive')).toEqual({ room: 'home', view: 'archive' })
    expect(routeFromHash('#/games')).toEqual({ room: 'games', view: 'room' })
  })
  it('separates utility pages from rooms and focused pages', () => {
    expect(isUtility(routeFromHash('#/storage-check'))).toBe(true)
    expect(isUtility(routeFromHash('#/study/story'))).toBe(false)
    expect(isFocused(routeFromHash('#/trials/pa'))).toBe(true)
    expect(isFocused(routeFromHash('#/trials'))).toBe(false)
    expect(sameRoute(routeFromHash('#/trials'), routeFromHash('#/trials/pa'))).toBe(false)
  })
})

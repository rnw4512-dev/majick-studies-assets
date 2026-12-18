import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import cast from '../src/ui/magic/room-cast.json' with { type: 'json' }
// Rain, clouds and lightning show only on window glass: every room with weather has a glass mask for its painting.
const painting: Record<string, string> = {
  sanctuary: 'celestial-sanctuary-v1',
  study: 'learn-classroom-v2',
  atelier: 'enchanted-atelier-v1',
  games: 'enchanted-game-realm-v1',
  learn: 'ancient-study-library-v1',
  observatory: 'game-observatory-v1',
  journal: 'scholars-journal-v1',
}
describe('room weather and flames', () => {
  const rooms = Object.entries(cast as Record<string, unknown>).filter(([, v]) => Array.isArray(v)) as [
    string,
    { actor: string; w: number }[],
  ][]
  it('masks the weather of every room to its window glass', () => {
    for (const [room, actors] of rooms)
      if (actors.some(a => a.actor === 'weather')) {
        expect(painting[room], room).toBeTruthy()
        expect(existsSync('public/assets/scenes/weather/' + painting[room] + '-glass.webp'), room).toBe(true)
      }
  })
  it('keeps arcane flames small enough to sit inside lanterns and on candles (brazier fires excepted)', () => {
    for (const [room, actors] of rooms)
      for (const a of actors) if (a.actor === 'flame' && room !== 'trials') expect(a.w, room).toBeLessThanOrEqual(2.6)
  })
})

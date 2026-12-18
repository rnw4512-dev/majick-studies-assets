import { expect, it } from 'vitest'
import { ReactionQueue, REACTION_TTL } from '../src/ui/magic/room-reactions'
it('immediate victory survives a queued trial, pending reactions expire and are consumed once', () => {
  let now = 1000
  const queue = new ReactionQueue(() => now)
  expect(queue.offer({ kind: 'victory', room: 'games' }, 'games')?.kind).toBe('victory')
  expect(queue.offer({ kind: 'trial', room: 'trials' }, 'games')).toBeUndefined()
  expect(queue.take('trials')?.kind).toBe('trial')
  expect(queue.take('trials')).toBeUndefined()
  queue.offer({ kind: 'evolve', room: 'sanctuary' }, 'study')
  now += REACTION_TTL
  expect(queue.take('sanctuary')).toBeUndefined()
  queue.offer({ kind: 'trial', room: 'trials' }, 'study')
  queue.clear()
  expect(queue.take('trials')).toBeUndefined()
})
it('keeps only the newest pending reaction per destination', () => {
  const queue = new ReactionQueue(() => 0)
  queue.offer({ kind: 'evolve', room: 'sanctuary' }, 'study')
  queue.offer({ kind: 'hatch', room: 'sanctuary' }, 'study')
  expect(queue.take('sanctuary')?.kind).toBe('hatch')
  expect(queue.take('sanctuary')).toBeUndefined()
})

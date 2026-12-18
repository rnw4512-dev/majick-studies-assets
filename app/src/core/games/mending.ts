import type { WorkspaceState } from '../workspace'
import { grantMendingSpark } from './rewards'
export type MendItem = { id: string; misses: number }
export type MendQueue = Record<string, MendItem>
export const MENDING_DELAY = 4
export function updateMending(
  state: WorkspaceState,
  queue: MendQueue,
  id: string,
  correct: boolean,
  independent: boolean,
) {
  if (!correct) {
    queue[id] = { id, misses: (queue[id]?.misses ?? 0) + 1 }
    return false
  }
  if (independent && Object.hasOwn(queue, id)) {
    delete queue[id]
    grantMendingSpark(state, id)
    return true
  }
  return false
}

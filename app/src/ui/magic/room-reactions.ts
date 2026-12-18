import type { SceneId } from './scene-config'
import type { Workspace } from '../../core/workspace'
import { guardianView, stages } from '../../core/sanctuary'
export type ReactionKind = 'affection' | 'hatch' | 'evolve' | 'portal' | 'victory' | 'trial'
export type RoomReaction = { id: number; room: SceneId; kind: ReactionKind; portal?: number }
export function committedReactions(
  before: Workspace,
  after: Workspace,
): { evolved: boolean; seal: boolean; test: boolean } {
  const evolved = Object.entries(after.state.guardians).some(([id, p]) => {
    const old = before.state.guardians[id]
    if (!old) return false
    const a = guardianView(id, old).stage,
      b = guardianView(id, p).stage
    return !!a && !!b && stages.indexOf(b) > stages.indexOf(a)
  })
  const seal = Object.keys(after.state.rewards.receipts).some(
    k => k.startsWith('game:seal:') && !before.state.rewards.receipts[k] && after.state.rewards.receipts[k],
  )
  const count = (w: Workspace) => {
    const s = w.state.progress.d669StudyV1
    const a = s && typeof s === 'object' && !Array.isArray(s) ? s.assessments : undefined
    return Array.isArray(a) ? a.length : 0
  }
  return { evolved, seal, test: count(after) > count(before) }
}
export function emitRoomReaction(kind: ReactionKind, room: SceneId, portal?: number) {
  window.dispatchEvent(new CustomEvent('aetheria-room-reaction', { detail: { kind, room, portal } }))
}

export const REACTION_TTL = 30 * 60 * 1000
// Session-only queue: bounded to one event per destination, no persisted data.
export class ReactionQueue {
  private serial = 0
  private pending = new Map<SceneId, { reaction: RoomReaction; expires: number }>()
  constructor(private now = () => Date.now()) {}
  private prune() {
    const now = this.now()
    for (const [room, entry] of this.pending) if (entry.expires <= now) this.pending.delete(room)
  }
  offer(detail: Omit<RoomReaction, 'id'>, visible?: SceneId): RoomReaction | undefined {
    this.prune()
    const reaction = { ...detail, id: ++this.serial }
    if (detail.room === visible) {
      this.pending.delete(detail.room)
      return reaction
    }
    this.pending.set(detail.room, { reaction, expires: this.now() + REACTION_TTL })
  }
  take(room: SceneId): RoomReaction | undefined {
    this.prune()
    const entry = this.pending.get(room)
    this.pending.delete(room)
    return entry?.reaction
  }
  clear() {
    this.pending.clear()
  }
}

import { object } from '../sanctuary'
import type { WorkspaceState } from '../workspace'
import type { Activity } from './activity-engine'

export function tileTransferHistory(progress: WorkspaceState['progress'], pack: readonly Activity[]) {
  const history = new Map<string, boolean>()
  const raw = object(progress.tileTransferV1)
  for (const a of pack) {
    const entry = object(raw[a.id])
    if (a.transfer && typeof entry.latestCorrect === 'boolean') history.set(a.id, entry.latestCorrect)
  }
  return history
}

export function recordTileTransfer(s: WorkspaceState, activity: Activity, choice: string) {
  const transfer = activity.transfer
  if (!transfer?.options.includes(choice)) throw Error('Invalid meaning transfer answer')
  const previous = object(s.progress.tileTransferV1),
    entry = object(previous[activity.id]),
    correct = choice === transfer.answer
  s.progress.tileTransferV1 = {
    ...previous,
    [activity.id]: {
      firstCorrect: typeof entry.firstCorrect === 'boolean' ? entry.firstCorrect : correct,
      latestCorrect: correct,
    },
  }
}

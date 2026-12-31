// One-shot navigation from the explicit journey start button. The actual
// checkpoint persists in the workspace; ordinary room visits are unchanged.
import type { QuestLaunch } from '../../core/course/daily-journey'
let pending: QuestLaunch | undefined
export function sendQuestLaunch(launch: QuestLaunch) {
  pending = launch
}
export function takeQuestLaunch(course: string, kind: QuestLaunch['kind']) {
  const launch = pending
  pending = undefined
  return launch?.course === course && launch.kind === kind ? launch : undefined
}

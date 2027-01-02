// The three first steps for a new scholar, shown on the home screen until they are all done.
import { avatarName } from './avatar'
import { readPackCatalog } from './course/pack-catalog'
import type { WorkspaceState } from './workspace'

export const isNewScholar = (state: WorkspaceState) => state.extensions.legacyImportV1 === undefined
export function firstSteps(state: WorkspaceState) {
  return {
    guardian: Object.keys(state.guardians).length > 0,
    name: avatarName(state) !== '',
    course: readPackCatalog(state).packs.size > 0,
  }
}

// Opening the Course Creator from the home screen: a one-shot hint, read once.
let wantCreator = false
export const openCreatorNext = () => (wantCreator = true)
export function takeCreatorOpen() {
  const t = wantCreator
  wantCreator = false
  return t
}

// Which screen each route shows, loaded only when the scholar enters that room.
// Every panel receives the same PanelProps; a panel ignores the ones it does not use.
import type { Component } from 'svelte'
import type { Route, RoomId, View } from '../../core/router'
import type { Workspace } from '../../core/workspace'
import type { LocalWorkspaceStore } from '../../core/local-workspace'

export type PanelProps = {
  workspace: Workspace
  store: LocalWorkspaceStore
  onWorkspace: (next: Workspace) => void
  onCorrect: (element: HTMLElement | undefined) => void
  route: Route
}

/** A panel may expose back() to handle the Back button itself (closing a game, leaving a lesson). */
export type PanelInstance = { back?: () => boolean }

// Panels declare narrower prop types than PanelProps, so the module type stays loose here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PanelModule = { default: Component<any, PanelInstance> }

export type Panel = {
  /** Shown while the workspace or the screen's code is loading: "Opening {opening}…" */
  opening: string
  load: () => Promise<PanelModule>
}

const study: Panel = { opening: 'your study workspace', load: () => import('./StudyRoom.svelte') }
const trials: Panel = { opening: 'the Trial Chamber', load: () => import('./TrialsRoom.svelte') }

const panels: Partial<Record<RoomId | View, Panel>> = {
  study,
  learn: study,
  trials,
  pa: trials,
  story: { opening: 'the Whispering Library', load: () => import('../study/WhisperingLibrary.svelte') },
  sanctuary: { opening: 'your Sanctuary', load: () => import('../Sanctuary.svelte') },
  games: { opening: 'Game Realm', load: () => import('../games/GameRealm.svelte') },
  observatory: { opening: 'your Learning Observatory', load: () => import('../study/LearningObservatory.svelte') },
  journal: { opening: 'your Journal', load: () => import('./JournalRoom.svelte') },
  atelier: { opening: 'the Enchanted Atelier', load: () => import('../vault/AtelierRoom.svelte') },
}

export function panelFor(route: Route): Panel | undefined {
  return route.view === 'room' ? panels[route.room] : panels[route.view]
}

// One promise per panel, so returning to a room never shows the loading line again.
const loaded = new Map<Panel, Promise<PanelModule>>()

export function loadPanel(panel: Panel): Promise<PanelModule> {
  let pending = loaded.get(panel)
  if (!pending) {
    pending = panel.load()
    // A failed download (offline) can be retried by entering the room again.
    pending.catch(() => loaded.delete(panel))
    loaded.set(panel, pending)
  }
  return pending
}

// Utility pages outside the rooms. They are rarely opened, and the Archive pulls in the
// legacy-import and study engines, so they load on demand like the rooms do.
const utilityPages: Partial<Record<View, Panel>> = {
  archive: { opening: 'your study workspace', load: () => import('./ArchivePage.svelte') },
  'storage-check': { opening: 'the storage check', load: () => import('../StorageCheck.svelte') },
  'backup-preview': { opening: 'backup practice', load: () => import('../BackupPreview.svelte') },
  'import-preview': { opening: 'import practice', load: () => import('../LegacyImportPreview.svelte') },
}

export function utilityPageFor(route: Route): Panel | undefined {
  return utilityPages[route.view]
}

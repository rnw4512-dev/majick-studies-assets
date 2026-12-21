// One route table for the whole app. A hash maps to a room (which painting and navigation entry is active)
// and a view inside it. App.svelte renders from the Route value; there are no per-page flags.

export const rooms = [
  { id: 'home', name: 'Moonlit Collegium', description: 'Your gateway to the enchanted university.' },
  { id: 'study', name: 'Scholar’s Study Hall', description: 'Independent study and whole-course assessments.' },
  { id: 'learn', name: 'Learning Lab', description: 'Lessons, worked examples and guided practice.' },
  { id: 'trials', name: 'Trial Chamber', description: 'Reasoning challenges and misconception repair.' },
  { id: 'games', name: 'Game Realm', description: 'Interactive academic games and magical adventures.' },
  { id: 'sanctuary', name: 'Celestial Sanctuary', description: 'Guardian care, eggs and your personal magical space.' },
  { id: 'atelier', name: 'Enchanted Atelier', description: 'Crafting, wardrobe and magical discoveries.' },
  { id: 'journal', name: 'Scholar’s Journal', description: 'Achievements, learning memories and goals.' },
  { id: 'council', name: 'Council Chamber', description: 'IEP collaboration and professional simulations.' },
  { id: 'observatory', name: 'Learning Observatory', description: 'Review progress and identify next learning steps.' },
] as const

export type RoomId = (typeof rooms)[number]['id']

/**
 * room: a room's own page with its painting.
 * story / pa / architect: a focused page inside a room (compact heading, no painting).
 * archive / storage-check / backup-preview / import-preview: utility pages outside the rooms.
 */
export type View =
  'room' | 'story' | 'pa' | 'architect' | 'archive' | 'storage-check' | 'backup-preview' | 'import-preview'

export type Route = { room: RoomId; view: View }

type SubPage = Route & { title: string; summary?: string }

/** Pages that are not a plain room. Keys are the exact hashes the app has always used. */
export const subPages: Record<string, SubPage> = {
  '#/study/story': { room: 'study', view: 'story', title: 'The Whispering Library' },
  '#/trials/pa': { room: 'trials', view: 'pa', title: 'Performance Assessment Rehearsal' },
  '#/trials/architect': { room: 'trials', view: 'architect', title: 'Performance Assessment Rehearsal' },
  '#/archive': {
    room: 'home',
    view: 'archive',
    title: 'Scholar’s Archive',
    summary: 'Real study progress on this device. Export after studying and keep the file somewhere safe.',
  },
  '#/storage-check': {
    room: 'home',
    view: 'storage-check',
    title: 'Storage safety check',
    summary: 'Metadata-only diagnostic for the parallel rebuild.',
  },
  '#/backup-preview': {
    room: 'home',
    view: 'backup-preview',
    title: 'Scholar’s Archive',
    summary: 'Backup and recovery practice.',
  },
  '#/import-preview': {
    room: 'home',
    view: 'import-preview',
    title: 'Legacy import practice',
    summary: 'Compare sample saves and review their balances.',
  },
}

export function routeFromHash(hash: string): Route {
  const sub = subPages[hash]
  if (sub) return { room: sub.room, view: sub.view }
  const id = hash.replace(/^#\/?/, '')
  const room = rooms.find(r => r.id === id)?.id ?? 'home'
  return { room, view: 'room' }
}

export function roomFromHash(hash: string): RoomId {
  return routeFromHash(hash).room
}

export function roomLink(id: RoomId): string {
  return '#/' + id
}

export function sameRoute(a: Route, b: Route): boolean {
  return a.room === b.room && a.view === b.view
}

/** Utility pages sit outside the rooms: no room painting, no active room in the navigation. */
export function isUtility(route: Route): boolean {
  return route.view !== 'room' && route.view !== 'story' && route.view !== 'pa' && route.view !== 'architect'
}

/** Focused pages inside a room use a compact heading instead of the room painting. */
export function isFocused(route: Route): boolean {
  return route.view === 'story' || route.view === 'pa' || route.view === 'architect'
}

export function subPageFor(route: Route): SubPage | undefined {
  return Object.values(subPages).find(p => p.room === route.room && p.view === route.view)
}

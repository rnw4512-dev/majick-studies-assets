import type { RoomId } from '../../core/router'
export type SceneId = RoomId | 'utility'
type Scene = { file: string; compact?: string; focal: string; mobileFocal: string }
// Build-time values: Vite replaces these exact expressions. Outside a Vite build (e.g. browser tests that import
// calibration data in Node) import.meta.env is absent, so read them with a fallback.
const env = <T>(read: () => T, fallback: T): T => {
  try {
    return read() ?? fallback
  } catch {
    return fallback
  }
}
export const arcadeReady = env(() => import.meta.env.VITE_ARCADE_READY, 'no') === 'yes'
const painted: Partial<Record<SceneId, Scene>> = {
  home: { file: 'fairy-hatch-forest.webp', focal: 'center', mobileFocal: '22% center' },
  learn: {
    file: 'ancient-study-library-v1.webp',
    compact: 'ancient-study-library-v1-820.webp',
    focal: 'center',
    mobileFocal: '48% center',
  },
  observatory: {
    file: 'game-observatory-v1.webp',
    compact: 'game-observatory-v1-820.webp',
    focal: 'center',
    mobileFocal: '66% center',
  },
  study: {
    file: 'learn-classroom-v2.webp',
    compact: 'learn-classroom-v2-820.webp',
    focal: 'center',
    mobileFocal: '50% center',
  },
}
// Optional artwork pairs are build-gated; incomplete uploads never produce broken URLs.
export const roomPaintingNames = {
  sanctuary: 'celestial-sanctuary-v1',
  games: 'enchanted-game-realm-v1',
  atelier: 'enchanted-atelier-v1',
  journal: 'scholars-journal-v1',
  council: 'council-chamber-v1',
  trials: 'trial-chamber-v1',
} as const
const uploaded = env(() => import.meta.env.VITE_ROOM_PAINTINGS as string[], [])
// Depth-v2 paintings (Dec 24): deeper rooms with open floor for the scholar. Build-gated like the pairs above;
// an incomplete pair keeps the earlier painting. Bottom-anchored so cropping never cuts off the floor.
export const depthPaintings = { study: 'study-hall-v2', learn: 'learning-lab-v2', games: 'game-realm-v2' } as const
const depthReady = env(() => import.meta.env.VITE_DEPTH_ROOMS as string[], [])
export const isDepthRoom = (room: SceneId): boolean => room in depthPaintings && depthReady.includes(room)
/** Key for a room's calibrated effects: the depth-v2 paintings have their own coordinates. */
export const calibrationFor = (room: SceneId) => (isDepthRoom(room) ? room + '-v2' : room)
export function sceneFor(room: SceneId): Scene {
  if (isDepthRoom(room)) {
    const name = 'depth-v2/' + depthPaintings[room as keyof typeof depthPaintings]
    return { file: name + '.webp', compact: name + '-820.webp', focal: '74% 100%', mobileFocal: '74% 100%' }
  }
  const name = roomPaintingNames[room as keyof typeof roomPaintingNames]
  if (name && uploaded.includes(name))
    return { file: name + '.webp', compact: name + '-820.webp', focal: 'center', mobileFocal: '50% center' }
  if (room === 'games' && arcadeReady)
    return {
      file: 'arcade/enchanted-arcade.webp',
      compact: 'arcade/enchanted-arcade-820.webp',
      focal: 'center',
      mobileFocal: '45% center',
    }
  return painted[room] ?? { file: room + '.svg', focal: 'center', mobileFocal: 'center' }
}
export const sceneUrl = (file: string) => env(() => import.meta.env.BASE_URL, './') + 'assets/scenes/' + file

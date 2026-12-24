import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { existsSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
const arcadeDir = resolve(import.meta.dirname, 'public/assets/scenes/arcade')
const arcadeFiles = [
  'enchanted-arcade',
  'enchanted-arcade-820',
  'candle-pendant-candle',
  'candle-orbit-candle',
  'candle-star-candle',
  'feather-ivory-quill',
  'feather-moon-quill',
  'feather-violet-feather',
  'chess-knight',
  'chess-queen',
  'puzzle-crystal-pieces',
  'puzzle-star-tokens',
]
const arcadeReady = arcadeFiles.every(name => existsSync(resolve(arcadeDir, name + '.webp')))
const paintingNames = [
  'celestial-sanctuary-v1',
  'enchanted-game-realm-v1',
  'enchanted-atelier-v1',
  'scholars-journal-v1',
  'council-chamber-v1',
  'trial-chamber-v1',
]
const paintings = paintingNames.filter(n =>
  ['.webp', '-820.webp'].every(s => existsSync(resolve(arcadeDir, '..', n + s))),
)
// Depth-v2 rooms (Dec 24 art pack): a room opts in only when both its desktop and compact paintings exist.
const depthPaintings = { study: 'study-hall-v2', learn: 'learning-lab-v2', games: 'game-realm-v2' }
const depthRooms = Object.entries(depthPaintings)
  .filter(([, n]) =>
    ['.webp', '-820.webp'].every(s => existsSync(resolve(import.meta.dirname, 'public/assets/scenes/depth-v2', n + s))),
  )
  .map(([room]) => room)
const canonDir = resolve(import.meta.dirname, 'public/assets/guardians/canon')
const canonCutouts = existsSync(canonDir)
  ? readdirSync(canonDir)
      .filter(n => /^[a-z]+-guardian\.webp$/.test(n))
      .map(n => n.replace('-guardian.webp', ''))
  : []
export default defineConfig({
  base: './',
  plugins: [svelte()],
  define: {
    'import.meta.env.VITE_GUARDIAN_CUTOUTS': JSON.stringify(canonCutouts),
    'import.meta.env.VITE_ROOM_PAINTINGS': JSON.stringify(paintings),
    'import.meta.env.VITE_DEPTH_ROOMS': JSON.stringify(depthRooms),
    'import.meta.env.VITE_ARCADE_READY': JSON.stringify(arcadeReady ? 'yes' : 'no'),
  },
})

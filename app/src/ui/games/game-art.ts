import { sceneUrl } from '../magic/scene-config'
import { gameKind } from '../../core/games/game-course'
export const backdrops = {
  forge: 'hex-breaker-workshop-v1',
  pattern: 'five-gate-hall-v1',
  pillars: 'gauntlet-arena-v1',
  rope: 'starbound-observatory-v1',
  diagnosis: 'oracle-council-table-v1',
  council: 'exam-day-council-v1',
  'guardian-gauntlet': 'gauntlet-arena-v1',
  'hex-breaker': 'hex-breaker-workshop-v1',
  'memory-constellation': 'starbound-observatory-v1',
  'section-sort': 'five-gate-hall-v1',
  'scholar-investigation': 'oracle-council-table-v1',
  oracle: 'oracle-council-table-v1',
  'whispering-library': 'whispering-library-desk-v1',
  complete: 'seal-celebration-circle-v1',
  'exam-day': 'exam-day-council-v1',
  hatch: 'guardian-hatching-dome-v1',
  focus: 'focus-reading-room-v1',
} as const
export function backdrop(game: string, complete = false) {
  const kind = gameKind(game)
  const key = complete ? 'complete' : kind.startsWith('whispering-library-') ? 'whispering-library' : kind
  const name = backdrops[key as keyof typeof backdrops]
  return name
    ? { full: sceneUrl('games/' + name + '.webp'), compact: sceneUrl('games/' + name + '-820.webp') }
    : undefined
}
export const rewardIcons = {
  seal: 'puzzle-star-tokens',
  chest: 'puzzle-gear-box',
  rareChest: 'puzzle-star-chest',
  lore: 'puzzle-crystal-pieces',
  spark: 'puzzle-crystal-pieces',
  hex: 'puzzle-ring-lock',
  pick: 'chess-pawn',
} as const
/**
 * A scene image as a CSS url(). A relative path inside CSS resolves against the stylesheet's folder
 * (/assets/), not the page, so the path is made absolute from the page's address first.
 */
export function cssImage(path: string | undefined): string {
  return path ? 'url("' + new URL(path, document.baseURI).href + '")' : 'none'
}
export function icon(file: string) {
  return sceneUrl('arcade/' + file + '.webp')
}
export const sectionPieces = ['chess-king', 'chess-queen', 'chess-bishop', 'chess-knight', 'chess-rook'] as const
export function sectionIcon(value: string) {
  const i = Number(value.slice(8)) - 1
  return sectionPieces[i]
}
export function rewardIcon(label: string) {
  return label.startsWith('Realm Seal')
    ? rewardIcons.seal
    : label.includes('lore pages') || label.includes('Lore pages')
      ? rewardIcons.lore
      : label.startsWith('Mending Sparks')
        ? rewardIcons.spark
        : undefined
}

import {sceneUrl} from '../magic/scene-config'
export const backdrops = {
 'guardian-gauntlet':'gauntlet-arena-v1',
 'hex-breaker':'hex-breaker-workshop-v1',
 'memory-constellation':'constellation-observatory-v1',
 'section-sort':'section-sort-chess-hall-v1',
 'scholar-investigation':'oracle-council-table-v1',
 'oracle':'oracle-council-table-v1',
 'whispering-library':'whispering-library-desk-v1',
 'complete':'seal-celebration-circle-v1',
 'hatch':'guardian-hatching-dome-v1'
} as const
export function backdrop(game:string,complete=false){
 const key=complete?'complete':game.startsWith('whispering-library-')?'whispering-library':game
 const name=backdrops[key as keyof typeof backdrops]
 if(!name)return ''
 const full=sceneUrl('games/'+name+'.webp'), compact=sceneUrl('games/'+name+'-820.webp')
 return '--game-art:url("'+full+'");--game-art-mobile:url("'+compact+'")'
}
export const rewardIcons={seal:'puzzle-star-tokens',chest:'puzzle-gear-box',rareChest:'puzzle-star-chest',lore:'puzzle-crystal-pieces',spark:'puzzle-crystal-pieces',hex:'puzzle-ring-lock',pick:'chess-pawn'} as const
export function icon(file:string){return sceneUrl('arcade/'+file+'.webp')}
export const sectionPieces=['chess-king','chess-queen','chess-bishop','chess-knight','chess-rook'] as const
export function sectionIcon(value:string){const i=Number(value.slice(8))-1;return sectionPieces[i]}
export function rewardIcon(label:string){return label.startsWith('Realm Seal')?rewardIcons.seal:label.includes('lore pages')||label.includes('Lore pages')?rewardIcons.lore:label.startsWith('Mending Sparks')?rewardIcons.spark:undefined}

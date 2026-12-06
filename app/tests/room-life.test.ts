import {expect,it} from 'vitest'
import {readFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {roomLife,floaters} from '../src/ui/magic/particles'
import {roomAnchors} from '../src/ui/magic/anchor-layout'
import type {SceneId} from '../src/ui/magic/scene-config'
import baseline from './fixtures/room-life-anchor-baseline.json' with {type:'json'}
const path=(p:string)=>new URL('../public/assets/scenes/'+p,import.meta.url)
it('uses room-native particles within bounded budgets and valid areas',()=>{
 expect(Object.keys(roomLife).sort()).toEqual(Object.keys(roomAnchors).sort())
 for(const [room,life] of Object.entries(roomLife)){
  expect(floaters(room as SceneId,false).length).toBeLessThanOrEqual(8)
  expect(floaters(room as SceneId,true).length).toBeLessThanOrEqual(4)
  for(const f of life.floaters){
   expect(f.area.every(n=>n>=0&&n<=100)).toBe(true)
   if(f.kind==='sprite'){expect(existsSync(path('arcade/'+f.file+'.webp'))).toBe(true);if(room!=='journal')expect(f.file).not.toMatch(/^(feather|candle)-/);if(room!=='games')expect(f.file).not.toMatch(/^chess-/)}
   if(f.kind==='bubble')expect(existsSync(path('life/'+f.file+'.webp'))).toBe(true)
  }
 }
 expect(roomLife.journal.floaters.filter(f=>f.file?.startsWith('feather-')).map(f=>f.file)).toEqual(['feather-moon-quill'])
 expect(roomLife.trials.floaters.some(f=>f.file==='puzzle-ring-lock')).toBe(false)
})
it('copies only the approved Sanctuary props byte-identically',()=>{
 const checks:Record<string,string>={'fox-star-den.webp':'217cc1c1b714d7db0297c82d070cae4b75396271493b7f81b631b7c93e007d1b','nebula-bowl.webp':'3e43d62cf412da2ce31ab4aaf689ed1a6d6d3e9630cb4009794c2c062fe1541a','star-perch-tree.webp':'88f42fd96cdc7913cb03f77325f85d8d087a75f05f09c2ad5b520ebdcb904a4c'}
 for(const p of roomLife.sanctuary.props)expect(createHash('sha256').update(readFileSync(path('props/'+p.file))).digest('hex')).toBe(checks[p.file])
})
it('keeps all anchor coordinates except the explicitly recalibrated portal and main rune ring',()=>{
 for(const [room,old] of Object.entries(baseline)){const next=roomAnchors[room].anchors;expect(next).toHaveLength(old.length);old.forEach((p,i)=>{expect(next[i].label).toBe(p.label);if(next[i].fx!=='portal'&&!(room==='trials'&&p.label==='floor rune circle (large)'))expect([next[i].x,next[i].y]).toEqual([p.x,p.y])})}
 expect(roomAnchors.games.anchors.filter(a=>a.fx==='portal').map(a=>a.color)).toEqual(['violet','green','teal','orange'])
})

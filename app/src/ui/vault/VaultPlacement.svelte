<script lang="ts">
 import type {WorkspaceState} from '../../core/workspace'
 import type {CoverRect} from '../magic/cover-geometry'
 import type {Exclusion} from '../magic/anchor-layout'
 import roomLife from '../magic/room-life.json' with {type:'json'}
 import {vaultFrom,treasureById,originalColor,type Slot} from '../../core/vault'
 import TreasureArt from './TreasureArt.svelte'
 let {state,cover,viewport,exclusion}:{state:WorkspaceState;cover:CoverRect|null;viewport:{width:number;height:number};exclusion:Exclusion|null}=$props()
 let v=$derived(vaultFrom(state))
 let placed=$derived.by(()=>{if(!cover)return [];const c=cover;return roomLife.sanctuary.vaultSlots.flatMap(s=>{const t=treasureById.get(v.placed[s.id as Slot]??'');if(!t)return [];const w=c.width*s.w/100,x=c.left+c.width*s.x/100-w/2,y=c.top+c.height*s.y/100-w;const safe=x>=0&&x+w<=viewport.width&&y>=0&&y+w<=viewport.height&&(!exclusion||x+w<exclusion.left||x>exclusion.right||y+w<exclusion.top||y>exclusion.bottom);return safe?[{slot:s.id,t,w,x,y,color:v.owned[t.id]?.color??originalColor}]:[]})})
</script>
{#each placed as p (p.slot)}<div class="placed" data-vault-slot={p.slot} style:left={p.x+'px'} style:top={p.y+'px'} style:width={p.w+'px'}><span class="shadow"></span><TreasureArt item={p.t} color={p.color}/></div>{/each}
<style>.placed{position:absolute;z-index:3;pointer-events:none;aspect-ratio:1;isolation:isolate}.shadow{position:absolute;bottom:2%;left:10%;width:80%;height:14%;background:#130b20aa;border-radius:50%;filter:blur(4px);z-index:-1}</style>
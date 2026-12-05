<script lang="ts">
 import {arcadeReady,sceneFor,type SceneId} from './scene-config'
 import ArcadeSprites from './ArcadeSprites.svelte'
 import {roomEffects} from './room-art'
 import type {CoverRect} from './cover-geometry'
 let {room,cover}:{room:SceneId;cover:CoverRect|null}=$props()
 let painted=$derived(sceneFor(room).file.endsWith('.webp'))
 let effects=$derived(roomEffects[room]??[])
</script>
<div class="ambient-scene living-room" data-ambient={room} data-painted={painted} aria-hidden="true">
 {#if cover&&(room==='home'||room==='study')}
 <div class="ambient-anchors" style:left={cover.left+'px'} style:top={cover.top+'px'} style:width={cover.width+'px'} style:height={cover.height+'px'}>
 {#if room==='home'}<span class="ambient-lantern ambient-motion" style="--x:13%;--y:15%"></span><span class="ambient-moonbeam ambient-motion" style="--x:57%;--y:5%"></span>
 {:else}{#each [[22,36],[63,32],[83,42]] as [x,y],i}<span class="ambient-painted-candle ambient-motion" style="--x:{x}%;--y:{y}%;--delay:{-i*1.4}s"></span><span class="ambient-painted-flame ambient-motion" style="--x:{x}%;--y:{y}%;--delay:{-i*.7}s"></span>{/each}{/if}
 </div>
 {/if}
 <div class="living-safe-zone">
 {#if arcadeReady}<ArcadeSprites {room}/>{/if}
 {#each effects as kind,i}
 <span class="living-effect ambient-motion" class:living-desktop={i>=3} data-effect={kind} data-depth={['back','mid','front'][i%3]} style="--x:{[26,62,81,43,11][i]}%;--y:{[20,55,35,12,48][i]}%;--duration:{[13,9,6,15,11][i]}s;--delay:{-i*1.7}s;--dx:{i%2?-12:15}px;--dy:{i%3?-15:11}px;--turn:{i%2?-18:24}deg">{kind==='dice'?'⚄':kind==='rune'?'✧':kind==='page'?'▱':''}</span>
 {/each}
 </div>
</div>

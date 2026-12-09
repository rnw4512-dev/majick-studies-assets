<script lang="ts">
 import {onMount} from 'svelte'
 import type {guardianView} from '../../core/sanctuary'
 import type {Exclusion} from './anchor-layout'
 import {seed} from './particles'
 import {routineFor,routineAction,CARE_STATIONS,VISIT_SECONDS,CARE_EVENT,type HabitatAction} from './guardian-routines'
 let {guardians,viewport,exclusion,toys={}}:{guardians:ReturnType<typeof guardianView>[];viewport:{width:number;height:number};exclusion:Exclusion|null;toys?:Record<string,string>}=$props()
 // Care visits from the Sanctuary care panel: the cared-for Guardian goes to its station for a few seconds.
 let visits=$state<Record<string,{action:string;until:number}>>({}),clock=$state(Date.now())
 const base=import.meta.env.BASE_URL+'assets/guardians/'
 const approved=import.meta.env.VITE_GUARDIAN_CUTOUTS as string[]
 let seconds=$state(0),motionEnabled=$state(true)
 let root=$state<HTMLElement>()
 // Follow the app's Motion setting (the .school.still class already combines the device preference and the Motion button).
 onMount(()=>{const school=root?.closest('.school');const sync=()=>motionEnabled=!document.hidden&&!school?.classList.contains('still')&&!school?.classList.contains('magic-paused');sync();const watch=new MutationObserver(sync);if(school)watch.observe(school,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',sync);const timer=setInterval(()=>{clock=Date.now();if(motionEnabled)seconds++},1000);const onCare=(e:Event)=>{const d=(e as CustomEvent<{id?:unknown;action?:unknown}>).detail;if(typeof d?.id==='string'&&typeof d.action==='string'){clock=Date.now();visits={...visits,[d.id]:{action:d.action,until:clock+VISIT_SECONDS*1000}}}};window.addEventListener(CARE_EVENT,onCare);return()=>{clearInterval(timer);watch.disconnect();document.removeEventListener('visibilitychange',sync);window.removeEventListener(CARE_EVENT,onCare)}})
 // Each Guardian follows its own personality routine (guardian-routines.ts).
 const visitOf=(id:string)=>{const v=visits[id];return v&&v.until>clock?v.action:undefined}
 function behavior(id:string,canon:string|undefined):HabitatAction{const v=visitOf(id);if(v)return v==='sleep'?'sleep':v==='affection'?'idle':CARE_STATIONS[v]?.act??'idle';return routineAction(canon,seconds,seed(id))}
 let pets=$derived(guardians.filter(p=>p.canon&&approved.includes(p.canon)))
 let layout=$derived.by(()=>{
  const w=viewport.width,h=viewport.height
  if(!w||!h)return []
  const bottom=Math.min(h-6,exclusion&&exclusion.top>h*.48?exclusion.top-6:h-6)
  const top=Math.max(6,Math.min(h*.48,bottom-42))
  const cols=Math.max(1,Math.ceil(Math.sqrt(pets.length*w/Math.max(1,bottom-top))))
  const rows=Math.ceil(pets.length/cols),cw=w/cols,ch=(bottom-top)/Math.max(1,rows)
  return pets.map((pet,i)=>{
   const size=Math.max(12,Math.min(cw*.68,ch*.85,w*.19,118))
   const x=(i%cols+.5)*cw,y=top+(Math.floor(i/cols)+.5)*ch
   const r=routineFor(pet.canon),station=CARE_STATIONS[visitOf(pet.id)??'']
   return {pet,size,x,y,routine:pet.canon??'default',dx:Math.max(0,(cw-size)/2-3)*Math.min(1,r.range),dy:Math.max(0,(ch-size)/2-2)*Math.min(1,r.range),duration:(12+seed(pet.id)*12)*r.pace,station:station?{x:w*station.x,y:bottom-size*.55,glyph:station.glyph,label:station.label}:undefined}
  })
 })
</script>
<div class="habitat" aria-hidden="true" bind:this={root}>
 {#each layout as p (p.pet.id)}
 {#if p.station}<span class="station" data-station={p.station.label} style:left={p.station.x+'px'} style:top={(p.station.y+p.size*.42)+'px'}>{p.station.glyph}</span>{/if}
 {@const visit=visitOf(p.pet.id)}
 {@const action=motionEnabled||visit?behavior(p.pet.id,p.pet.canon):'idle'}
 <div class="walker" data-action={action} data-routine={p.routine} data-visit={visit} class:visiting={!!p.station} class:resting={action==='sleep'||action==='idle'} data-guardian-id={p.pet.id} data-guardian-name={p.pet.name} style:left={(p.station?.x??p.x)+'px'} style:top={(p.station?.y??p.y)+'px'} style:width={p.size+'px'} style:height={p.size+'px'} style:font-size={Math.max(12,p.size*.26)+'px'} style:--dx={p.dx+'px'} style:--dy={p.dy+'px'} style:--duration={p.duration+'s'} style:--delay={(-seed(p.pet.id+'phase')*p.duration)+'s'}>
  <span class="shadow"></span>
  {#if action==='sleep'}<span class="bed" data-bed></span>{/if}
  {#if action==='play'&&!(p.station&&p.station.glyph)}<span class="toy" data-toy>{toys[p.pet.id]??'〰'}</span>{/if}
  {#if visit==='affection'}<span class="heart">♡</span>{/if}
  <img alt="" src={p.pet.motion&&action!=='idle'?base+'motion/'+p.pet.canon+'/'+p.pet.slug+'/'+action+'.webp':base+'canon/'+p.pet.canon+'-guardian.webp'} style:filter={'hue-rotate('+p.pet.hue+'deg) drop-shadow(0 3px 4px #130b20aa)'}/>
  <span class="name">{p.pet.name}</span>
 </div>
 {/each}
</div>
<style>
.habitat{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden}.walker{position:absolute;transform:translate(-50%,-50%);animation:wander var(--duration) ease-in-out var(--delay) infinite;display:grid;place-items:center}.walker img{width:100%;height:100%;object-fit:contain;animation:step 1.1s ease-in-out var(--delay) infinite}.shadow{position:absolute;bottom:5%;width:68%;height:12%;border-radius:50%;background:#11081d88;filter:blur(3px)}.walker.resting,.walker.resting img{animation-play-state:paused}.name{position:absolute;bottom:0;max-width:150%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:clamp(8px,1.1vw,12px);background:#21162fdf;color:#ffe3b0;border-radius:4px;padding:1px 4px;text-align:center}
@keyframes wander{0%,100%{translate:calc(-1 * var(--dx)) 0}25%{translate:0 calc(-1 * var(--dy))}50%{translate:var(--dx) 0}75%{translate:0 var(--dy)}}
@keyframes step{0%,100%{translate:0 0}50%{translate:0 -3px}}

.walker{transition:left 1.2s ease-in-out,top 1.2s ease-in-out}.walker.visiting{z-index:3}.walker.visiting,.walker.visiting img{animation:none}
.bed{position:absolute;bottom:2%;width:92%;height:26%;border-radius:50%;background:radial-gradient(ellipse at 50% 40%,#e8d3ff 0,#9a7ad6 45%,#4b2e78cc 75%,transparent 76%);box-shadow:0 0 12px #c9a8ff88;z-index:-1}
.toy{position:absolute;right:-12%;bottom:4%;font-size:1em;line-height:1;color:#ffe59a;text-shadow:0 0 6px #ffd36acc;animation:nudge 1.4s ease-in-out infinite}
.heart{position:absolute;top:-4%;font-size:1em;color:#ffb3d1;text-shadow:0 0 6px #ff8fbf;animation:float-up 2s ease-out infinite}
.station{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;width:34px;height:20px;border-radius:50%;background:radial-gradient(ellipse,#fff3d0 0,#c8a46aaa 55%,transparent 72%);color:#5a3a12;font-size:12px;z-index:1}
@keyframes nudge{0%,100%{translate:0 0}50%{translate:8px -4px;rotate:20deg}}
@keyframes float-up{0%{translate:0 0;opacity:1}100%{translate:0 -18px;opacity:0}}
:global(.school:is(.still,.magic-paused)) .walker,:global(.school:is(.still,.magic-paused)) .walker img,:global(.school:is(.still,.magic-paused)) .walker *{animation:none!important}
</style>

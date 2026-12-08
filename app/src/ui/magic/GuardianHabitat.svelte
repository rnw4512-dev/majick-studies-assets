<script lang="ts">
 import {onMount} from 'svelte'
 import type {guardianView} from '../../core/sanctuary'
 import type {Exclusion} from './anchor-layout'
 import {seed} from './particles'
 let {guardians,viewport,exclusion}:{guardians:ReturnType<typeof guardianView>[];viewport:{width:number;height:number};exclusion:Exclusion|null}=$props()
 const base=import.meta.env.BASE_URL+'assets/guardians/'
 const approved=import.meta.env.VITE_GUARDIAN_CUTOUTS as string[]
 let seconds=$state(0),motionEnabled=$state(true)
 let root=$state<HTMLElement>()
 // Follow the app's Motion setting (the .school.still class already combines the device preference and the Motion button).
 onMount(()=>{const school=root?.closest('.school');const sync=()=>motionEnabled=!document.hidden&&!school?.classList.contains('still')&&!school?.classList.contains('magic-paused');sync();const watch=new MutationObserver(sync);if(school)watch.observe(school,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',sync);const timer=setInterval(()=>{if(motionEnabled)seconds++},1000);return()=>{clearInterval(timer);watch.disconnect();document.removeEventListener('visibilitychange',sync)}})
 function behavior(id:string){const phase=(seconds+Math.floor(seed(id)*30))%30;return phase<17?'walk':phase<22?'play':phase<27?'sleep':'idle'}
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
   return {pet,size,x,y,dx:Math.max(0,(cw-size)/2-3),dy:Math.max(0,(ch-size)/2-2),duration:12+seed(pet.id)*12}
  })
 })
</script>
<div class="habitat" aria-hidden="true" bind:this={root}>
 {#each layout as p (p.pet.id)}
 {@const action=motionEnabled?behavior(p.pet.id):'idle'}
 <div class="walker" data-action={action} class:resting={action==='sleep'||action==='idle'} data-guardian-id={p.pet.id} data-guardian-name={p.pet.name} style:left={p.x+'px'} style:top={p.y+'px'} style:width={p.size+'px'} style:height={p.size+'px'} style:--dx={p.dx+'px'} style:--dy={p.dy+'px'} style:--duration={p.duration+'s'} style:--delay={(-seed(p.pet.id+'phase')*p.duration)+'s'}>
  <span class="shadow"></span>
  <img alt="" src={p.pet.motion&&action!=='idle'?base+'motion/'+p.pet.canon+'/'+p.pet.slug+'/'+action+'.webp':base+'canon/'+p.pet.canon+'-guardian.webp'} style:filter={'hue-rotate('+p.pet.hue+'deg) drop-shadow(0 3px 4px #130b20aa)'}/>
  <span class="name">{p.pet.name}</span>
 </div>
 {/each}
</div>
<style>
.habitat{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden}.walker{position:absolute;transform:translate(-50%,-50%);animation:wander var(--duration) ease-in-out var(--delay) infinite;display:grid;place-items:center}.walker img{width:100%;height:100%;object-fit:contain;animation:step 1.1s ease-in-out var(--delay) infinite}.shadow{position:absolute;bottom:5%;width:68%;height:12%;border-radius:50%;background:#11081d88;filter:blur(3px)}.walker.resting,.walker.resting img{animation-play-state:paused}.name{position:absolute;bottom:0;max-width:150%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:clamp(8px,1.1vw,12px);background:#21162fdf;color:#ffe3b0;border-radius:4px;padding:1px 4px;text-align:center}
@keyframes wander{0%,100%{translate:calc(-1 * var(--dx)) 0}25%{translate:0 calc(-1 * var(--dy))}50%{translate:var(--dx) 0}75%{translate:0 var(--dy)}}
@keyframes step{0%,100%{translate:0 0}50%{translate:0 -3px}}

:global(.school:is(.still,.magic-paused)) .walker,:global(.school:is(.still,.magic-paused)) .walker img{animation:none!important}
</style>

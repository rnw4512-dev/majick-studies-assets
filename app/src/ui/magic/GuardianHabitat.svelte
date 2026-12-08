<script lang="ts">
 import type {guardianView} from '../../core/sanctuary'
 import type {Exclusion} from './anchor-layout'
 import {seed} from './particles'
 let {guardians,viewport,exclusion}:{guardians:ReturnType<typeof guardianView>[];viewport:{width:number;height:number};exclusion:Exclusion|null}=$props()
 const base=import.meta.env.BASE_URL+'assets/guardians/'
 const approved=import.meta.env.VITE_GUARDIAN_CUTOUTS as string[]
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
<div class="habitat" aria-hidden="true">
 {#each layout as p (p.pet.id)}
 <div class="walker" data-guardian-id={p.pet.id} data-guardian-name={p.pet.name} style:left={p.x+'px'} style:top={p.y+'px'} style:width={p.size+'px'} style:height={p.size+'px'} style:--dx={p.dx+'px'} style:--dy={p.dy+'px'} style:--duration={p.duration+'s'} style:--delay={(-seed(p.pet.id+'phase')*p.duration)+'s'}>
  <span class="shadow"></span>
  <img alt="" src={base+'canon/'+p.pet.canon+'-guardian.webp'} style:filter={'hue-rotate('+p.pet.hue+'deg) drop-shadow(0 3px 4px #130b20aa)'}/>
  <span class="name">{p.pet.name}</span>
 </div>
 {/each}
</div>
<style>
.habitat{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden}.walker{position:absolute;transform:translate(-50%,-50%);animation:wander var(--duration) ease-in-out var(--delay) infinite;display:grid;place-items:center}.walker img{width:100%;height:100%;object-fit:contain;animation:step 1.1s ease-in-out var(--delay) infinite}.shadow{position:absolute;bottom:5%;width:68%;height:12%;border-radius:50%;background:#11081d88;filter:blur(3px)}.name{position:absolute;bottom:0;max-width:150%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:clamp(8px,1.1vw,12px);background:#21162fdf;color:#ffe3b0;border-radius:4px;padding:1px 4px;text-align:center}
@keyframes wander{0%,100%{translate:calc(-1 * var(--dx)) 0}25%{translate:0 calc(-1 * var(--dy))}50%{translate:var(--dx) 0}75%{translate:0 var(--dy)}}
@keyframes step{0%,100%{translate:0 0}50%{translate:0 -3px}}
@media(prefers-reduced-motion:reduce){.walker,.walker img{animation:none!important}}
:global(.school:is(.still,.magic-paused)) .walker,:global(.school:is(.still,.magic-paused)) .walker img{animation:none!important}
</style>

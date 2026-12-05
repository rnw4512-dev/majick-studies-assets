<script lang="ts">
 import {icon,rewardIcons} from './games/game-art'
 import EggArt from './EggArt.svelte'
 import HatchReveal from './HatchReveal.svelte'
 import {resolveGuardianType,renameGuardian} from '../core/guardian-identity'
 import type { Workspace, WorkspaceState } from '../core/workspace'
 import type { LocalWorkspaceStore } from '../core/local-workspace'
 import { activeGuardian, focusEgg, guardianView, object, selectGuardian, selectEgg, eggReady, hatchGuardian, careAffection } from '../core/sanctuary'
 let {workspace,store,onWorkspace}:{workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void}=$props()
 const base=import.meta.env.BASE_URL+'assets/guardians/'
 let roster=$derived(Object.entries(workspace.state.guardians).map(([id,p])=>guardianView(id,p)))
 let active=$derived(activeGuardian(workspace.state))
 let selected=$derived(roster.find(p=>p.id===active))
 let eggFocus=$derived(focusEgg(workspace.state))
 function readableAccent(hex:string){const m=/^#([0-9a-f]{6})$/i.exec(hex);if(!m)return '#ffe0aa';const rgb=[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16));const lum=(v:number[])=>v.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);for(let n=0;n<=20;n++){const c=rgb.map(x=>Math.round(x+(255-x)*n/20));if((lum(c)+.05)/(lum([36,72,59])+.05)>=4.5)return '#'+c.map(x=>x.toString(16).padStart(2,'0')).join('')}return '#fff0dc'}
 let affection=$derived(selected?Number(object(object(workspace.state.sanctuary.care)[selected.id]).affection??82):0)
 let action=$state<'portrait'|'walk'|'play'|'sleep'>('portrait')
 let busy=$state(false)
 let status=$state(''),hatched=$state<{type:string|undefined;pet:ReturnType<typeof guardianView>}>(),renameId=$state(''),renameText=$state('')
 async function change(edit:(s:WorkspaceState)=>void){if(busy)return;busy=true;status='';try{onWorkspace(await store.update(workspace.localRevision,edit));status='Saved to your scholar workspace.'}catch(e){status=e instanceof Error?e.message:'Could not save.'}finally{busy=false}}
 async function reveal(id:string){if(busy)return;const type=resolveGuardianType(object(workspace.state.eggs[id]));busy=true;status='';try{const next=await store.update(workspace.localRevision,s=>hatchGuardian(s,id));onWorkspace(next);hatched={type,pet:guardianView('hatch:'+id,next.state.guardians['hatch:'+id])};status='Saved to your scholar workspace.'}catch(e){status=e instanceof Error?e.message:'Could not save.'}finally{busy=false}}
 function choose(id:string){action='portrait';void change(s=>selectGuardian(s,id))}
</script>
<section class="sanctuary-room" aria-label="Your Celestial Sanctuary">
 <h2>Your bonded Guardians</h2>
 <p>{roster.length} Guardians · {Object.keys(workspace.state.eggs).length} eggs · {workspace.state.rewards.fragments} fragments · <img class="reward-icon" src={icon(rewardIcons.chest)} alt=""/> {workspace.state.rewards.chests} chests</p>
 {#if selected}
 <div class="companion-stage">
  <div class="guardian-art">
   {#if selected.canon}
    {#if selected.motion&&action!=='portrait'}
     <img style:filter={'hue-rotate('+selected.hue+'deg)'} src={base+'motion/'+selected.canon+'/'+selected.slug+'/'+action+'.webp'} alt={selected.name+' — '+action}/>
    {:else}
     <img style:filter={'hue-rotate('+selected.hue+'deg)'} src={base+(selected.slug?'evolution_stages/'+selected.canon+'-'+selected.slug+'.webp':'canon/'+selected.canon+'-guardian.webp')} alt={selected.name+' — '+(selected.stage??'canonical portrait')}/>
    {/if}
   {:else}<p>Approved artwork not mapped for this Guardian.</p>{/if}
  </div>
  <div><h3 style:color={readableAccent(selected.accent)}>{selected.name}</h3>{#if selected.personality}<p>{selected.personality}</p>{/if}<p>{selected.stage??'Saved stage unavailable'} · {selected.bond} bond · {selected.xp} study XP</p>{#if selected.level!==undefined}<p>Level {selected.level} · {selected.level===50?'Maximum level':selected.levelProgress+' / 40 XP toward next level'}</p><progress aria-label="Guardian level progress" max="40" value={selected.levelProgress}></progress>{/if}{#if selected.accessory}<p>Accessory: {selected.accessory}</p>{/if}
  {#if selected.motion}<div class="care-controls">{#each ['portrait','walk','play','sleep'] as a}<button class="portal" aria-pressed={action===a} onclick={()=>action=a as typeof action}>{a}</button>{/each}</div><small>Approved action artwork previews; no rewards or care needs changed.</small>{/if}
  <div class="affection-row"><label>Affection <progress aria-label="Guardian affection" max="100" value={affection}></progress></label><button class="portal" disabled={busy} onclick={()=>{if(selected)void change(s=>careAffection(s,selected!.id,Date.now()))}}>Give affection</button></div><small class="affection-note">Affection strengthens bond once per ten minutes; no study XP is awarded.</small>
  <details><summary>Guardian memories ({selected.memories.length})</summary><ul>{#each selected.memories as memory}<li>{String(memory.text??'')}</li>{/each}</ul></details></div>
 </div>
 <div class="guardian-roster">{#each roster as pet (pet.id)}<div class="guardian-card"><button class="portal" aria-pressed={active===pet.id} disabled={busy} onclick={()=>choose(pet.id)}>{#if pet.canon}<img loading="lazy" alt="" style:filter={'hue-rotate('+pet.hue+'deg)'} src={base+(pet.slug?'evolution_stages/'+pet.canon+'-'+pet.slug+'.webp':'canon/'+pet.canon+'-guardian.webp')}/>{/if}<strong style:color={readableAccent(pet.accent)}>{pet.name}</strong><small>{pet.stage??'Stage unverified'}</small></button><button class="portal" aria-label={'Rename '+pet.name} onclick={()=>{renameId=pet.id;renameText=pet.name;status=''}}>Rename</button>{#if renameId===pet.id}<label>New name <input maxlength="80" bind:value={renameText}/></label><button class="portal" disabled={busy||!renameText.trim()} onclick={async()=>{await change(s=>renameGuardian(s,pet.id,renameText));if(status==='Saved to your scholar workspace.')renameId=''}}>Save name</button><button class="portal" onclick={()=>renameId=''}>Cancel</button>{#if status&&status!=='Saved to your scholar workspace.'}<p role="alert">{status}</p>{/if}{/if}</div>{/each}</div>

 {:else}<p>No Guardians in this workspace yet. <a href="#/archive">Bring over your old-app progress in Scholar’s Archive.</a></p>{/if}
 <h2>Celestial incubator</h2>
 {#if hatched}<HatchReveal type={hatched.type} pet={hatched.pet} onClose={()=>hatched=undefined}/>{/if}
 <p>Choose which egg receives moonlight from first correct independent answers. Reveal a ready egg whenever you wish.</p>
 {#each Object.entries(workspace.state.eggs) as [id,value] (id)}
 {@const egg=object(value)}
 <article class="egg-record"><EggArt type={resolveGuardianType(egg)} progress={Math.min(1,Math.max(0,Number(egg.progress??0)/Math.max(1,Number(egg.goal??1))))} focused={eggFocus===id} ready={eggReady(value)}/>{#if !resolveGuardianType(egg)}<small>Unknown egg type — original egg retained.</small>{/if}<h3>{String(egg.type??'Guardian')} egg</h3><p>{Number(egg.progress??0)} / {Number(egg.goal??0)} moonlight</p><progress max={Math.max(1,Number(egg.goal??1))} value={Number(egg.progress??0)}></progress><button class="portal" disabled={busy} aria-pressed={eggFocus===id} onclick={()=>change(s=>selectEgg(s,id))}>{eggFocus===id?'Focused egg':'Focus this egg'}</button>{#if eggReady(value)}<button class="portal" disabled={busy} onclick={()=>reveal(id)}>Reveal Guardian</button>{/if}</article>
 {/each}
 <p role="status">{status}</p>
</section>
<style>
.sanctuary-room{padding:1rem;color:#f5e7d2;background:#21162fea;border:1px solid #9c8058;border-radius:16px}.companion-stage{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1rem;padding:1rem;border-radius:12px;background:linear-gradient(#20152f55,#20152fe8)}.guardian-art{display:grid;place-items:center;min-height:180px}.guardian-art img{max-width:100%;max-height:340px;object-fit:contain}.guardian-roster{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:.6rem;margin:1rem 0}.guardian-card{display:grid;gap:4px;min-width:0;overflow-wrap:anywhere}.guardian-card input{width:100%;min-width:0;box-sizing:border-box}.guardian-roster button{display:flex;flex-direction:column;align-items:center;gap:4px}.guardian-roster img{width:80px;height:80px;object-fit:contain}.guardian-roster button[aria-pressed=true],.care-controls button[aria-pressed=true],.egg-record button[aria-pressed=true]{outline:2px solid #e8c27a}.care-controls{display:flex;flex-wrap:wrap;gap:6px}.egg-record{border:1px solid #78648b;border-radius:12px;padding:12px;margin:10px 0}.egg-record progress{width:100%;accent-color:#c2a2ef}.egg-record button{margin-top:8px}details{margin-top:12px}summary{cursor:pointer}@media(max-width:600px){.companion-stage{grid-template-columns:1fr}}
.affection-row{display:flex;align-items:center;gap:.5rem;margin-top:.6rem}.affection-row label{flex:1;min-width:0}.affection-row progress{display:block;width:100%;accent-color:#d6a4e8}.affection-row button{flex:none;padding:.5rem}.affection-note{display:block;margin:.4rem 0}</style>

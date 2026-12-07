<script lang="ts">
 import {onMount} from 'svelte'
 import {IndexedWorkspaceBackend,LocalWorkspaceStore} from '../../core/local-workspace'
 import type {Workspace} from '../../core/workspace'
 import {normalizeGuardianIdentities,dedupeGuardianNames,IDENTITY_MIGRATION} from '../../core/guardian-identity'
 import {FOCUS_DEFAULTS,readFocus,saveFocus,makeClock,startClock,pauseClock,tickClock,clockText,duration,type FocusSettings,type FocusPhase} from '../../core/focus'
 let {store:shared,onWorkspace}:{store?:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void}=$props()
 let local=$state.raw<Workspace>(),ownedStore:LocalWorkspaceStore|undefined
 let settings=$state<FocusSettings>({...FOCUS_DEFAULTS,checklist:[]})
 let clock=$state(makeClock(FOCUS_DEFAULTS)),ready=$state(false),busy=$state(false),issue=$state(''),notice=$state('')
 let task=$state(''),checked=$state<string[]>([]),completed=$state(0)
 const phases:[FocusPhase,string][]=[['focus','Focus'],['shortBreak','Short break'],['longBreak','Long break']]
 const activeStore=()=>shared??ownedStore
 onMount(()=>{
  let alive=true
  async function load(){
   try{ownedStore=shared??new LocalWorkspaceStore(new IndexedWorkspaceBackend(window.indexedDB),'aetheria-local-scholar');const saved=await ownedStore.read();if(!alive)return;local=saved??undefined;if(saved){settings=readFocus(saved.state);clock=makeClock(settings)}ready=true}
   catch{if(alive){issue='Could not read saved settings. You can still use the timer without saving.';ready=true}}
  }
  void load();return()=>{alive=false}
 })
 $effect(()=>{
  if(clock.deadline===null)return
  const id=window.setInterval(()=>{const next=tickClock(clock,Date.now());if(next.finished&&!clock.finished&&next.phase==='focus')completed++;clock=next},250)
  return()=>window.clearInterval(id)
 })
 function choose(phase:FocusPhase){clock=makeClock(settings,phase);notice=''}
 function reset(){choose(clock.phase)}
 function addTask(){const value=task.trim();if(!value||settings.checklist.length>=12||settings.checklist.includes(value))return;settings.checklist=[...settings.checklist,value];task=''}
 function removeTask(i:number){const value=settings.checklist[i];settings.checklist=settings.checklist.filter((_,j)=>j!==i);checked=checked.filter(x=>x!==value)}
 async function persist(){
  if(busy)return;busy=true;issue='';notice=''
  try{
   const store=activeStore();if(!store)throw Error('Local storage unavailable.')
   const current=await store.read();if(!current)throw Error('Open Study Hall once to create your scholar workspace, then return to save focus settings.')
   if(local&&current.localRevision!==local.localRevision){local=current;throw Error('Your workspace changed. Review your focus settings and press Save again.')}
   // Existing update() normalizes Guardian records. Refuse rather than let a focus-only save repair unrelated data.
   const probe=structuredClone(current.state),before=JSON.stringify(probe)
   normalizeGuardianIdentities(probe);if(probe.extensions.guardianIdentityMigration===IDENTITY_MIGRATION)dedupeGuardianNames(probe)
   if(JSON.stringify(probe)!==before)throw Error('Open Study Hall to finish the existing Guardian maintenance before saving focus settings.')
   const next=await store.update(current.localRevision,s=>saveFocus(s,$state.snapshot(settings)));local=next;onWorkspace(next);notice='Focus settings saved.'
  }catch(e){issue=e instanceof Error?e.message:'Save failed. Your previous settings are safe.'}finally{busy=false}
 }
</script>
<section class="focus-tools" aria-label="Focus Tools">
 <header><small>MOONLIT COLLEGIUM · SCHOLAR SUPPORT</small><h2>Focus Tools</h2><p>A quiet place to plan a study session, take a break, and return to your work. No XP, crystals or academic credit are awarded here.</p></header>
 <div class="focus-layout">
  <section class="focus-card" aria-label="Study timer">
   <h3>Moonlit study timer</h3>
   <div class="phase-tabs" aria-label="Timer mode">{#each phases as [phase,label]}<button class="portal" disabled={!ready||clock.deadline!==null} aria-pressed={clock.phase===phase} onclick={()=>choose(phase)}>{label}</button>{/each}</div>
   <div class="clock" style:--progress={Math.max(0,Math.min(100,100*(1-clock.remainingMs/duration(settings,clock.phase))))+'%'}><span role="timer" aria-label="Time remaining">{clockText(clock.remainingMs)}</span><small>{clock.finished?'Complete':clock.deadline!==null?'In progress':'Ready or paused'}</small></div>
   <div class="phase-tabs">{#if clock.deadline!==null}<button class="portal" onclick={()=>clock=pauseClock(clock,Date.now())}>Pause</button>{:else}<button class="portal" disabled={!ready||clock.finished} onclick={()=>clock=startClock(clock,Date.now())}>Start</button>{/if}<button class="portal" disabled={!ready} onclick={reset}>Reset timer</button></div>
   {#if clock.finished}<p role="status">{clock.phase==='focus'?'Focus session complete. Take a break if you need one.':'Break complete. Return when ready.'}</p>{/if}
   <p>Focus sessions completed during this visit: {completed}</p><p class="hint">Timer is local to this visit; leaving the room stops it. No automatic restart.</p>
  </section>
  <section class="focus-card" aria-label="Session plan"><h3>Session plan</h3><label>My study goal<textarea rows="3" maxlength="200" bind:value={settings.goal} disabled={!ready}></textarea></label><label>Task <input maxlength="120" bind:value={task} disabled={!ready}/></label><button class="portal" disabled={!ready||!task.trim()||settings.checklist.length>=12} onclick={addTask}>Add task</button><div class="tasks">{#each settings.checklist as item,i (item)}<div><label><input type="checkbox" checked={checked.includes(item)} onchange={e=>checked=e.currentTarget.checked?[...checked,item]:checked.filter(x=>x!==item)}/><span>{item}</span></label><button class="portal" aria-label={'Remove task '+item} onclick={()=>removeTask(i)}>Remove</button></div>{/each}</div><p class="hint">Task text saves with settings. Checkmarks reset when you leave.</p></section>
 </div>
 <section class="focus-card"><h3>Timer preferences</h3><div class="preferences"><label>Focus minutes<input type="number" min="1" max="120" step="1" bind:value={settings.focusMinutes} disabled={!ready||clock.deadline!==null} onchange={reset}/></label><label>Short break minutes<input type="number" min="1" max="60" step="1" bind:value={settings.shortBreakMinutes} disabled={!ready||clock.deadline!==null} onchange={reset}/></label><label>Long break minutes<input type="number" min="1" max="60" step="1" bind:value={settings.longBreakMinutes} disabled={!ready||clock.deadline!==null} onchange={reset}/></label></div><button class="portal" disabled={!ready||busy} onclick={persist}>{busy?'Saving…':'Save focus settings'}</button>{#if issue}<p role="alert">{issue}</p>{/if}{#if notice}<p role="status">{notice}</p>{/if}</section>
 <nav aria-label="Return to learning"><a class="portal" href="#/study">Study Hall</a><a class="portal" href="#/learn">Learning Lab</a><a class="portal" href="#/trials">Exam Day</a></nav>
</section>
<style>
.focus-tools{display:grid;gap:.8rem;color:#f5e7d2;background:#21162fee;border:1px solid #b99a64;border-radius:16px;padding:clamp(.65rem,2vw,1rem);min-width:0}.focus-tools h2,.focus-tools h3,.focus-tools p{margin:.25rem 0}.focus-tools header small,.focus-tools h3{color:#ffe1a2}.focus-layout{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:.7rem}.focus-card{display:grid;gap:.6rem;align-content:start;background:#302040;border:1px solid #9173a6;border-radius:12px;padding:.8rem;min-width:0}.phase-tabs,.focus-tools nav{display:flex;gap:.4rem;flex-wrap:wrap}.focus-tools button,.focus-tools a{min-height:44px}.focus-tools [aria-pressed=true]{outline:2px solid #ffdb93}.clock{width:min(220px,100%);aspect-ratio:1;margin:.4rem auto;display:grid;place-content:center;text-align:center;border:2px solid #c8a875;border-radius:50%;background:radial-gradient(circle,#302040 63%,transparent 64%),conic-gradient(#d5b078 var(--progress),#59426e 0);font-variant-numeric:tabular-nums}.clock span{font-size:clamp(2.2rem,5vw,3.8rem);color:#ffe1a2}.clock small,.hint{color:#dfc9f0;font-size:.85rem}.focus-tools label{display:grid;gap:.25rem}.focus-tools input:not([type=checkbox]),.focus-tools textarea{box-sizing:border-box;width:100%;min-width:0;min-height:44px;color:#fff0dd;background:#1e142e;border:1px solid #af96c7;border-radius:8px;padding:.45rem;font:inherit}.preferences{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr));gap:.5rem}.tasks{display:grid;gap:.4rem}.tasks>div{display:flex;gap:.3rem;align-items:center;justify-content:space-between}.tasks label{display:flex;align-items:center;gap:.4rem;overflow-wrap:anywhere;min-width:0}.tasks input{width:20px;height:20px;flex-shrink:0}.focus-tools [role=alert]{color:#ffb3b3}.focus-tools [role=status]{color:#c9f7cf}:global(.school.still) .focus-tools *,:global(.school.magic-paused) .focus-tools *{animation:none!important;transition:none!important}
</style>

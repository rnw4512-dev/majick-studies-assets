<script lang="ts">
 import {untrack} from 'svelte'
 import type {Workspace} from '../../core/workspace'
 import type {LocalWorkspaceStore} from '../../core/local-workspace'
 import {studyFrom} from '../../core/d669-study'
 import {grimoireEntries,adaptivePool} from '../../core/adaptive-learning'
 import {readGrimoire,saveGrimoire} from '../../core/scholars-grimoire'
 let {workspace,store,onWorkspace}:{workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void}=$props()
 let draft=$state(untrack(()=>readGrimoire(workspace.state))),busy=$state(false),notice=$state(''),issue=$state('')
 let filter=$state<'unresolved'|'all'|'pinned'>('unresolved'),revealed=$state<string[]>([])
 let entries=$derived(grimoireEntries(studyFrom(workspace.state.progress),Date.now()))
 let cards=$derived(filter==='pinned'?adaptivePool.filter(q=>draft.pins.includes(q.id)):entries.filter(e=>filter==='all'||!e.evidence.correct).map(e=>e.question))
 function pin(id:string){draft.pins=draft.pins.includes(id)?draft.pins.filter(x=>x!==id):[...draft.pins,id];notice=''}
 async function save(){if(busy)return;busy=true;notice='';issue='';try{const value=$state.snapshot(draft);onWorkspace(await store.update(workspace.localRevision,s=>saveGrimoire(s,value)));notice='Grimoire saved.'}catch{issue='Save failed. Your draft is still here. Review the latest saved state before retrying.';const latest=await store.read().catch(()=>null);if(latest)onWorkspace(latest)}finally{busy=false}}
</script>
<section class="grimoire" aria-label="Scholar's Grimoire">
 <header><small>MOONLIT COLLEGIUM · PERSONAL STUDY BOOK</small><h2>Scholar's Grimoire</h2><p>Turn your independent mistakes into retrieval-practice flashcards. Reading or revealing a card does not count as academic evidence.</p></header>
 <label>Personal notes<textarea rows="5" maxlength="12000" bind:value={draft.notes} oninput={()=>notice=''} disabled={busy}/></label>
 <button class="portal" disabled={busy} onclick={save}>{busy?'Saving…':'Save Grimoire'}</button>
 {#if notice}<p role="status">{notice}</p>{/if}{#if issue}<p role="alert">{issue}</p>{/if}
 <p>Notes and pins save together. Flashcard reveals are temporary.</p>
 <div class="tabs">{#each ['unresolved','all','pinned'] as option}<button class="portal" aria-pressed={filter===option} onclick={()=>{filter=option as typeof filter;revealed=[]}}>{option==='unresolved'?'Needs repair':option==='all'?'All past mistakes':'Pinned cards'}</button>{/each}</div>
 <p>{cards.length} cards · first 20 displayed</p>
 {#each cards.slice(0,20) as q (q.id)}
 <article><small>{q.section}</small><h3>{q.prompt}</h3>
 <button class="portal" disabled={busy} aria-pressed={draft.pins.includes(q.id)} onclick={()=>pin(q.id)}>{draft.pins.includes(q.id)?'Unpin card':'Pin card'}</button>
 <button class="portal" aria-expanded={revealed.includes(q.id)} onclick={()=>revealed=revealed.includes(q.id)?revealed.filter(id=>id!==q.id):[...revealed,q.id]}>{revealed.includes(q.id)?'Hide answer':'Reveal answer'}</button>
 {#if revealed.includes(q.id)}<p><strong>{q.answer}</strong></p><p>{q.why}</p>{/if}</article>
 {:else}<p>No cards in this view yet. Independent practice will populate your mistake history.</p>{/each}
 <a class="portal" href="#/trials">Open Exam Day and Oracle</a>
</section>
<style>
.grimoire{display:grid;gap:.7rem;background:#21162fee;color:#fff0dc;border:1px solid #b99a64;border-radius:14px;padding:.8rem;min-width:0;overflow-wrap:anywhere}.grimoire h2,.grimoire h3,.grimoire p{margin:.25rem 0}.grimoire h2,.grimoire small{color:#ffe1a2}.grimoire article{background:#302040;border:1px solid #9173a6;border-radius:10px;padding:.7rem}.grimoire label{display:grid;gap:.3rem}.grimoire textarea{box-sizing:border-box;width:100%;min-width:0;background:#1e142e;color:#fff0dc;border:1px solid #af96c7;border-radius:8px;padding:.6rem;font:inherit}.grimoire .portal{min-height:44px;max-width:100%;white-space:normal;margin:.15rem}.tabs{display:flex;gap:.3rem;flex-wrap:wrap}.grimoire [aria-pressed=true]{outline:2px solid #ffdb93}.grimoire [role=alert]{color:#ffb3b3}
</style>

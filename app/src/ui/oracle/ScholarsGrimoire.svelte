<script lang="ts">
 import {untrack} from 'svelte'
 import {searchGlossary,searchComparisons} from '../../core/grimoire-study-tools'
 import type {Workspace} from '../../core/workspace'
 import type {LocalWorkspaceStore} from '../../core/local-workspace'
 import {studyFrom,examInProgress} from '../../core/d669-study'
 import {grimoireEntries,adaptivePool} from '../../core/adaptive-learning'
 import {readGrimoire,saveGrimoire} from '../../core/scholars-grimoire'
 let {workspace,store,onWorkspace}:{workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void}=$props()
 let draft=$state(untrack(()=>readGrimoire(workspace.state))),busy=$state(false),notice=$state(''),issue=$state('')
 let filter=$state<'unresolved'|'all'|'pinned'>('unresolved'),revealed=$state<string[]>([])
 let locked=$derived(examInProgress(studyFrom(workspace.state.progress)))
 let entries=$derived(grimoireEntries(studyFrom(workspace.state.progress),Date.now()))
 let cards=$derived(filter==='pinned'?adaptivePool.filter(q=>draft.pins.includes(q.id)):entries.filter(e=>filter==='all'||!e.evidence.correct).map(e=>e.question))
 let tab=$state<'mistakes'|'glossary'|'comparisons'|'print'>('mistakes'),search=$state(''),section=$state('all'),termIndex=$state(0),termOpen=$state(false)
 let terms=$derived(searchGlossary(search)),pairings=$derived(searchComparisons(search,section))
 let term=$derived(terms[termIndex])
 let printScope=$state('unresolved'),includeNotes=$state(true)
 let printCards=$derived((printScope==='pinned'?adaptivePool.filter(q=>draft.pins.includes(q.id)):entries.filter(e=>printScope==='all'||!e.evidence.correct).map(e=>e.question)).filter(q=>section==='all'||q.section===section))
 let printPairs=$derived(searchComparisons('',section))
 function switchTab(t:typeof tab){tab=t;search='';section='all';termIndex=0;termOpen=false}
 function moveTerm(delta:number){if(terms.length)termIndex=(termIndex+delta+terms.length)%terms.length;termOpen=false}
 function printSheet(){window.print()}
 function pin(id:string){draft.pins=draft.pins.includes(id)?draft.pins.filter(x=>x!==id):[...draft.pins,id];notice=''}
 async function save(){if(busy)return;busy=true;notice='';issue='';try{const value=$state.snapshot(draft);onWorkspace(await store.update(workspace.localRevision,s=>saveGrimoire(s,value)));notice='Grimoire saved.'}catch{issue='Save failed. Your draft is still here. Review the latest saved state before retrying.';const latest=await store.read().catch(()=>null);if(latest)onWorkspace(latest)}finally{busy=false}}
</script>
<section class="grimoire" aria-label="Scholar's Grimoire">
 <header><small>MOONLIT COLLEGIUM · PERSONAL STUDY BOOK</small><h2>Scholar's Grimoire</h2><p>Turn your independent mistakes into retrieval-practice flashcards. Reading or revealing a card does not count as academic evidence.</p></header>
 {#if locked}<p class="exam-lock" role="status">Your 50-question rehearsal is in progress. The Grimoire opens again after you submit it, so the practice exam stays independent.</p><a class="portal" href="#/study">Resume your rehearsal</a>{:else}
 <nav class="tabs" aria-label="Grimoire sections">{#each ['mistakes','glossary','comparisons','print'] as t}<button class="portal" aria-pressed={tab===t} onclick={()=>switchTab(t as typeof tab)}>{t==='mistakes'?'Mistakes & notes':t==='glossary'?'Enchanted Lexicon':t==='comparisons'?'Compare concepts':'Study sheets'}</button>{/each}</nav>
 {#if tab==='mistakes'}
 <label>Personal notes<textarea rows="5" maxlength="12000" bind:value={draft.notes} oninput={()=>notice=''} disabled={busy}></textarea></label>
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
 {:else if tab==='glossary'}
 <label>Search glossary<input type="search" bind:value={search} oninput={()=>{termIndex=0;termOpen=false}} placeholder="Term or definition"/></label>
 <p role="status">{terms.length} matching terms</p>
 {#if term}<article><h3>{term[0]}</h3><button class="portal" aria-expanded={termOpen} onclick={()=>termOpen=!termOpen}>{termOpen?'Hide definition':'Reveal definition'}</button>{#if termOpen}<p>{term[1]}</p>{/if}</article>
 <div class="tabs"><button class="portal" onclick={()=>moveTerm(-1)}>Previous</button><span>{termIndex+1} / {terms.length}</span><button class="portal" onclick={()=>moveTerm(1)}>Next</button></div>
 {:else}<p>No matching terms.</p>{/if}
 {:else if tab==='comparisons'}
 <label>Search comparisons<input type="search" bind:value={search} placeholder="Concept or exam clue"/></label>
 <label>Course section<select bind:value={section}><option value="all">All sections</option>{#each [1,2,3,4,5] as n}<option value={'Section '+n}>Section {n}</option>{/each}</select></label>
 {#each pairings as pair}<article><small>{pair.section}</small><div class="comparison"><div><h3>{pair.a}</h3><p>{pair.left}</p></div><div><h3>{pair.b}</h3><p>{pair.right}</p></div></div><p><strong>Exam clue:</strong> {pair.clue}</p></article>{:else}<p>No matching comparisons.</p>{/each}
 {:else}
 <label>Study sheet focus<select bind:value={printScope}><option value="unresolved">Unresolved independent mistakes</option><option value="all">All past mistakes</option><option value="pinned">Pinned questions</option></select></label>
 <label>Course section<select bind:value={section}><option value="all">All sections</option>{#each [1,2,3,4,5] as n}<option value={'Section '+n}>Section {n}</option>{/each}</select></label>
 <label class="inline"><input type="checkbox" bind:checked={includeNotes}/> Include personal notes</label>
 <button class="portal" onclick={printSheet}>Print / Save as PDF</button>
 <div class="study-sheet"><h2>D669 · Personalized Study Sheet</h2><p>{section==='all'?'All sections':section} · {printCards.length} selected questions</p>
 {#if !printCards.length}<p>No matching mistake or pinned evidence yet. The comparisons below are general course review.</p>{/if}
 {#each printCards as q,i}<article><h3>{i+1}. {q.prompt}</h3><p><strong>Answer:</strong> {q.answer}</p><p>{q.why}</p>{#if q.keyClue}<p><strong>Clue:</strong> {q.keyClue}</p>{/if}</article>{/each}
 <h2>Concept comparisons</h2>{#each printPairs as pair}<article><h3>{pair.a} vs. {pair.b}</h3><p>{pair.a}: {pair.left}</p><p>{pair.b}: {pair.right}</p><p><strong>Exam clue:</strong> {pair.clue}</p></article>{/each}
 {#if includeNotes&&draft.notes}<h2>Personal notes</h2><p class="note-text">{draft.notes}</p>{/if}</div>
 {/if}
 {/if}
 <a class="portal" href="#/trials">Open Exam Day and Oracle</a>
</section>
<style>
.grimoire{display:grid;gap:.7rem;background:#21162fee;color:#fff0dc;border:1px solid #b99a64;border-radius:14px;padding:.8rem;min-width:0;overflow-wrap:anywhere}.grimoire h2,.grimoire h3,.grimoire p{margin:.25rem 0}.grimoire h2,.grimoire small{color:#ffe1a2}.grimoire article{background:#302040;border:1px solid #9173a6;border-radius:10px;padding:.7rem}.grimoire label{display:grid;gap:.3rem}.grimoire textarea{box-sizing:border-box;width:100%;min-width:0;background:#1e142e;color:#fff0dc;border:1px solid #af96c7;border-radius:8px;padding:.6rem;font:inherit}.grimoire .portal{min-height:44px;max-width:100%;white-space:normal;margin:.15rem}.tabs{display:flex;gap:.3rem;flex-wrap:wrap}.grimoire [aria-pressed=true]{outline:2px solid #ffdb93}.grimoire [role=alert]{color:#ffb3b3}
.grimoire input[type=search],.grimoire select{box-sizing:border-box;width:100%;background:#1e142e;color:#fff0dc;border:1px solid #af96c7;border-radius:8px;padding:.6rem;font:inherit}.comparison{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:.7rem}.comparison>div{border:1px solid #9173a6;border-radius:8px;padding:.5rem}.grimoire .inline{display:flex;align-items:center}.note-text{white-space:pre-wrap}
@media print{:global(body:has(.study-sheet) *){visibility:hidden}:global(body:has(.study-sheet) .study-sheet),:global(body:has(.study-sheet) .study-sheet *){visibility:visible}:global(body:has(.study-sheet) *){overflow:visible!important;max-height:none!important}:global(body:has(.study-sheet) .study-sheet){position:absolute;left:0;top:0;width:100%;background:white;color:#17121c;padding:0;box-sizing:border-box}.study-sheet article{background:white;color:#17121c;border:1px solid #aaa;break-inside:avoid;margin:.5rem 0}.study-sheet h2,.study-sheet h3{color:#392451}}
</style>

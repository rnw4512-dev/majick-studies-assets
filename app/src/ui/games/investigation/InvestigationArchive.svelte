<script lang="ts">
 import {onMount,tick} from 'svelte'
 import type {Workspace,WorkspaceState} from '../../../core/workspace'
 import type {LocalWorkspaceStore} from '../../../core/local-workspace'
 import {gamesFrom,inspectEvidence,answerGame,advanceGame,assistGame,canAnswerGame,gameOptions} from '../../../core/games/session'
 import {investigationById} from '../../../core/games/realm-content'
 import {gameGuardian} from '../../../core/games/guardian'
 import {summarizeAnswers,lessonPosition} from '../../../core/games/analytics'
 import {updateStudy,selectLesson} from '../../../core/d669-study'
 import {backdrop} from '../game-art'
 let {workspace,store,onWorkspace,onCorrect,onFinish,onReplay}:{workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void;onCorrect:(e:HTMLElement|undefined)=>void;onFinish:()=>void;onReplay:()=>void}=$props()
 const game='scholar-investigation'
 let round=$derived(gamesFrom(workspace.state).rounds[game])
 let q=$derived(round&&!round.complete?investigationById.get(round.slots[round.index]?.id):undefined)
 let answer=$derived(round?.answers[round.index]),inspected=$derived(round?.slots[round.index]?.inspected??[])
 let guardian=$derived(gameGuardian(workspace.state)),options=$derived(round?gameOptions(round):[])
 let ready=$derived(!!round&&canAnswerGame(round)),summary=$derived(round?summarizeAnswers(round.answers):undefined)
 let busy=$state(false),issue=$state(''),opened=$state(false),zoom=$state<number|null>(null),heading=$state<HTMLElement>(),nextButton=$state<HTMLButtonElement>(),card=$state<HTMLElement>(),dialog=$state<HTMLDialogElement>(),lastTrigger:HTMLElement|undefined
 let seen=-1
 $effect(()=>{if(round&&round.index!==seen){seen=round.index;opened=inspected.length>0;zoom=null}})
 const art=backdrop(game)
 const icons=['▤','◉','◷']
 function title(i:number){return q?.evidence[i]?.split(':')[0].replace(/^\S+\s/,'')??'Evidence'}
 function openFile(){opened=true}
 onMount(()=>{heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'nearest'})})
 async function change(fn:(s:WorkspaceState)=>void){if(busy)return false;busy=true;issue='';try{onWorkspace(await store.update(workspace.localRevision,fn));return true}catch{const latest=await store.read().catch(()=>null);if(latest)onWorkspace(latest);issue='Save failed. Your previous case checkpoint is safe.';return false}finally{busy=false}}
 async function inspect(i:number){opened=true;if(!inspected.includes(i)&&!answer)await change(s=>inspectEvidence(s,game,i))}
 async function magnify(i:number,e:MouseEvent){lastTrigger=e.currentTarget as HTMLElement;zoom=i;await tick();dialog?.showModal()}
 function closeZoom(){dialog?.close();zoom=null;lastTrigger?.focus()}
 async function submit(choice:string){if(!ready||answer||choice===round.removed)return;if(await change(s=>answerGame(s,game,choice))){await tick();if(round.answers[round.index]?.correct)onCorrect(card);await tick();nextButton?.focus()}}
 async function next(){if(await change(s=>advanceGame(s,game))){await tick();if(round.complete&&round.grants?.seal)onCorrect(card);heading?.focus({preventScroll:true})}}
 async function review(){if(!q)return;const p=lessonPosition(q)??{section:Math.max(0,Number(q.section.replace('Section ',''))-1),lesson:0,topic:0};if(await change(s=>updateStudy(s,d=>selectLesson(d,p.section,p.lesson,p.topic))))window.location.hash='#/learn'}
 function key(e:KeyboardEvent){if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||zoom!==null||busy||!q||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||e.target instanceof HTMLSelectElement)return;const k=e.key.toLowerCase(),i='123'.includes(k)&&k.length===1?Number(k)-1:k.length===1?'abc'.indexOf(k):-1;if(i>=0&&ready&&!answer&&options[i]&&options[i]!==round.removed){e.preventDefault();void submit(options[i])}}
</script>
<svelte:window onkeydown={key}/>
{#if round}
<article class="game-card archive" bind:this={card} aria-label="Scholar Investigation archive">
 {#if issue}<p role="alert">{issue}</p>{/if}
 {#if busy}<p role="status">Saving…</p>{/if}
 {#if q&&!round.complete}
 <div class="meta"><span>ARCHIVE · CASE FILE</span><span>{round.slots[round.index].repair?'Mending question':'Question '+(round.slots.slice(0,round.index).filter(s=>!s.repair).length+1)+' / '+round.slots.filter(s=>!s.repair).length}</span></div>
 <h2 tabindex="-1" bind:this={heading}>{q.prompt}</h2>
 <p class="decision">{q.decision}</p>
 <div class="case-desk" style:--archive={art?'url("'+art.full+'")':'none'}>
  <button class="seal" class:unsealed={opened} aria-expanded={opened} onclick={openFile}><span aria-hidden="true">{opened?'✧':'◈'}</span>{opened?'Case file opened':'Open sealed case file'}</button>
  <div class="progress"><progress max={3} value={inspected.length} aria-label="Evidence inspected"></progress><span>{inspected.length}/3 evidence inspected</span></div>
 </div>
 <div class="evidence-board" aria-label="Evidence board">
 {#each q.evidence as evidence,i}
 {@const known=inspected.includes(i)}
 <div class="evidence" class:revealed={known}>
 <button class="evidence-button" data-testid={'evidence-'+i} aria-expanded={known} disabled={busy||known||!!answer} onclick={()=>inspect(i)}><span aria-hidden="true">{known?'✓':icons[i]}</span> {known?title(i):'Open evidence '+(i+1)}</button>
 {#if known}<p>{evidence}</p><button class="magnify" onclick={e=>magnify(i,e)} aria-label={'Inspect evidence '+(i+1)+' closely'}>⌕ Inspect</button>{:else}<small>Sealed document</small>{/if}
 </div>
 {/each}
 </div>
 <div class="game-options" aria-label="Case decision">{#if !ready&&!answer}<small>Open all three evidence cards to unlock these answers.</small>{/if}{#each options as option,i}<button class="portal" class:right={!!answer&&option===q.answer} class:wrong={!!answer&&answer.choice===option&&!answer.correct} disabled={busy||!ready||!!answer||round.removed===option} onclick={()=>submit(option)}>{String.fromCharCode(65+i)}. {option}{round.removed===option?' · Removed by Assist':''}{answer&&option===q.answer?' ✓':''}</button>{/each}</div>
 {#if answer}<section class="resolution" aria-label="Case resolution journal"><h3>{answer.correct?'✓ Case resolved':'✗ Case needs mending'}</h3><p><strong>Your decision:</strong> {answer.choice}</p><p><strong>Correct answer:</strong> {q.answer}</p><p>{q.why}</p>{#if answer.assisted}<p>Assisted investigation — not independent credit.</p>{/if}<button class="portal" onclick={review} disabled={busy}>Review this lesson</button></section><button class="portal" bind:this={nextButton} disabled={busy} onclick={next}>Next question</button>{/if}
 {#if guardian}<aside class="companion" data-testid="game-guardian">{#if guardian.canon}<img src={import.meta.env.BASE_URL+'assets/guardians/canon/'+guardian.canon+'-guardian.webp'} alt={guardian.name} style:filter={'hue-rotate('+guardian.hue+'deg)'}/>{/if}<div><strong>{guardian.name}</strong><p>{answer?guardian.lines[answer.correct?'correct':'miss']:'Study every clue before making your decision.'}</p>{#if !answer}<button class="portal" disabled={busy||round.usedAssist||!ready} onclick={()=>change(s=>assistGame(s,game))}>Guardian Assist {round.usedAssist?'(used)':'(once per round)'}</button><small>Assisted decisions do not count as independent.</small>{/if}</div></aside>{/if}
 <small>Fictional practice case — not an official WGU question. Case observations are from the existing course game; no invented assessment scores.</small>
 {:else if summary}<h2 tabindex="-1" bind:this={heading}>Round complete</h2><p>{summary.correct} / {summary.total} unassisted game accuracy · {summary.score}%</p>{#if round.grants?.seal}<p role="status">✦ Realm Seal earned</p>{/if}<section class="resolution" aria-label="Case resolution journal"><h3>Investigation journal</h3>{#each round.answers as a,i}{@const item=investigationById.get(a.id)}{#if item}<details><summary>{i+1}. {item.prompt} — {a.correct?'Correct':'Needs mending'}</summary><p>Your decision: {a.choice}</p><p>Correct answer: {item.answer}</p><p>{item.why}</p></details>{/if}{/each}</section><button class="portal" onclick={onReplay}>Replay</button><button class="portal" onclick={onFinish}>Return to Game Realm</button>{/if}
 <dialog bind:this={dialog} onclose={()=>{zoom=null;lastTrigger?.focus()}} aria-label="Magnified evidence">{#if zoom!==null&&q}<h3>{title(zoom)}</h3><p>{q.evidence[zoom]}</p><button class="portal" onclick={closeZoom}>Close evidence</button>{/if}</dialog>
</article>
{/if}
<style>
.archive{padding:.65rem;background:#251831;color:#fff0dc;border:1px solid #c3a06c;border-radius:12px;display:grid;gap:.45rem;min-width:0}.archive h2,.archive h3,.archive p{margin:.15rem 0}.meta,.progress{display:flex;gap:.4rem;justify-content:space-between;align-items:center;font-size:.75rem;color:#ffe0a2;flex-wrap:wrap}.decision{font-weight:bold}.case-desk{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;padding:.45rem;background:linear-gradient(#1c1029c9,#1c1029ed),var(--archive) center/cover;border:1px solid #92724e;border-radius:8px}.seal{background:#6a263f;color:#fff0dc;border:2px solid #d6b477;border-radius:8px;padding:.4rem;min-height:44px;font:inherit;cursor:pointer}.seal.unsealed{background:#4c3e29}.progress progress{width:65px;accent-color:#f3c77a}.evidence-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.35rem}.evidence{border:1px solid #9c7953;background:#3f294d;border-radius:7px;padding:.35rem;min-width:0;overflow-wrap:anywhere;font-size:.78rem}.evidence.revealed{background:#e9d5b3;color:#302032}.evidence-button,.magnify{font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:5px;padding:.25rem;min-height:44px;cursor:pointer;width:100%;white-space:normal}.evidence-button:disabled{opacity:1}.magnify{min-height:44px}.evidence p{line-height:1.35}.game-options{display:grid;gap:.25rem}.game-options button{text-align:start;justify-content:flex-start;min-height:44px;width:100%;background:#efdfc5;color:#2a1a38}.game-options button:disabled:not(.right):not(.wrong){opacity:.6}.game-options button.right{background:#174a35;color:#fff}.game-options button.wrong{background:#792c3c;color:#fff}.resolution,dialog{background:#f3e3c7;color:#302032;border:2px solid #a88558;border-radius:10px;padding:.65rem}.resolution details{margin:.4rem 0}.companion{display:flex;gap:.5rem;align-items:center}.companion img{width:55px;height:55px;object-fit:contain}.archive small{font-size:.75rem}.archive dialog{width:min(90%,500px);box-sizing:border-box}.archive dialog p{font-size:1.35rem;line-height:1.5}.archive dialog::backdrop{background:#120c1dcc}.archive button:focus-visible,.archive summary:focus-visible{outline:3px solid #dbb55e;outline-offset:2px}@media(max-width:480px){.evidence-board{grid-template-columns:repeat(3,minmax(0,1fr))}.evidence{font-size:.72rem;padding:.25rem}.evidence p{font-size:.72rem}.case-desk{padding:.3rem}}:global(.school.still) .archive *,:global(.school.magic-paused) .archive *{animation:none!important;transition:none!important}
</style>

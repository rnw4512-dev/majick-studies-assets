<script lang="ts">
 import {tick,onMount} from 'svelte'
 import type {Workspace,WorkspaceState} from '../../core/workspace'
 import type {LocalWorkspaceStore} from '../../core/local-workspace'
 import {gamesFrom,selectMatchClue,matchStar} from '../../core/games/session'
 import {gameQuestionById,lessonPosition,summarizeAnswers} from '../../core/games/analytics'
 import {gameGuardian} from '../../core/games/guardian'
 import {updateStudy,selectLesson} from '../../core/d669-study'
 let {workspace,store,onWorkspace,onCorrect,onReplay,onFinish}:{workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void;onCorrect:(e:HTMLElement|undefined)=>void;onReplay:()=>void;onFinish:()=>void}=$props()
 let r=$derived(gamesFrom(workspace.state).rounds['memory-constellation'])
 let b=$derived(r.board!)
 let clues=$derived(r.slots.map(s=>gameQuestionById.get(s.id)!))
 let choices=$derived(r.slots[0].options??[])
 let guardian=$derived(gameGuardian(workspace.state))
 let last=$derived(b.last&&gameQuestionById.get(b.last.clue))
 let summary=$derived(summarizeAnswers(r.answers))
 let busy=$state(false),issue=$state(''),expanded=$state<string[]>([]),root=$state<HTMLElement>(),grid=$state<HTMLElement>()
 let geometry=$state<Record<string,{x1:number;y1:number;x2:number;y2:number}>>({})
 let frame=0
 let mounted=false
 let announced=$state(false),flash=$state(false)
 function measure(){
  if(!grid)return
  const bounds=grid.getBoundingClientRect()
  const next:typeof geometry={}
  for(const id of b.linked){
   const clue=grid.querySelector('[data-clue="'+id+'"]'),answer=grid.querySelector('[data-answer-id="'+id+'"]')
   if(!clue||!answer)continue
   const c=clue.getBoundingClientRect(),a=answer.getBoundingClientRect()
   if(c.width&&a.width)next[id]={x1:c.right-bounds.left,y1:c.top+c.height/2-bounds.top,x2:a.left-bounds.left,y2:a.top+a.height/2-bounds.top}
  }
  geometry=next
 }
 function scheduleMeasure(){
  if(!mounted)return
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>{if(mounted)measure()})
 }
 async function settleLines(){await tick();if(mounted){measure();scheduleMeasure()}}
 $effect(()=>{b.linked;expanded;grid;void settleLines()})
 onMount(()=>{
  mounted=true
  const observer=new ResizeObserver(scheduleMeasure)
  if(grid){observer.observe(grid);for(const child of grid.querySelectorAll('.star,.star-cell,.star-column'))observer.observe(child)}
  void settleLines()
  void document.fonts.ready.then(()=>{if(mounted)scheduleMeasure()})
  return()=>{mounted=false;cancelAnimationFrame(frame);observer.disconnect()}
 })
 async function change(fn:(s:WorkspaceState)=>void){
  if(busy)return false;busy=true;issue=''
  try{onWorkspace(await store.update(workspace.localRevision,fn));return true}
  catch{const latest=await store.read().catch(()=>null);if(latest)onWorkspace(latest);issue='Could not save. Your last checkpoint is protected.';return false}
  finally{busy=false}
 }
 function short(text:string){if(text.length<=90)return text;const cut=text.slice(0,87);return cut.slice(0,Math.max(cut.lastIndexOf(' '),65))+'…'}
 function toggle(id:string){expanded=expanded.includes(id)?expanded.filter(x=>x!==id):[...expanded,id]}
 function focusStar(kind:'clue'|'answer',id?:string){const list=Array.from(grid?.querySelectorAll<HTMLButtonElement>('button[data-star="'+kind+'"]:not([disabled])')??[]);(id?list.find(e=>e.dataset.clue===id):list[0])?.focus({preventScroll:true})}
 async function chooseClue(id:string){if(await change(s=>selectMatchClue(s,id))){await tick();focusStar('answer')}}
 async function chooseAnswer(choice:string){if(!b.selected)return;const id=b.selected,correct=gameQuestionById.get(id)?.answer===choice;flash=false
  if(await change(s=>matchStar(s,choice))){await settleLines();flash=true;if(correct){onCorrect(root);if(r.complete){announced=!!r.grants?.seal;root?.querySelector<HTMLButtonElement>('.result-replay')?.focus()}else focusStar('clue')}else focusStar('clue',id)}
 }
 function arrows(e:KeyboardEvent){
  if(!e.key.startsWith('Arrow')||busy||!(e.target instanceof HTMLButtonElement)||!e.target.dataset.star)return
  e.preventDefault();const kind=e.target.dataset.star as 'clue'|'answer'
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){focusStar(e.key==='ArrowLeft'?'clue':'answer');return}
  const list=Array.from(grid?.querySelectorAll<HTMLButtonElement>('button[data-star="'+kind+'"]:not([disabled])')??[]),i=list.indexOf(e.target)
  if(list.length)list[(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus()
 }
 async function review(){const p=last&&lessonPosition(last);if(p&&await change(s=>updateStudy(s,d=>selectLesson(d,p.section,p.lesson,p.topic))))window.location.hash='#/learn'}
</script>
<article class="game-card constellation" bind:this={root}>
 <h2>Memory Constellation</h2>
 <p class="board-intro">Choose a clue star, then its matching answer. Link all five pairs. First-try accuracy earns a Seal at 80% or higher. No academic XP or Mending.</p>
 <div class="board-status" role="status"><span>{b.linked.length}/5 linked · {b.misses.length} first-try {b.misses.length===1?'miss':'misses'} · {r.moves} moves</span>{#if busy}<span>Saving…</span>{/if}</div>
 {#if issue}<p role="alert">{issue}</p>{/if}
 <div class="match-grid" bind:this={grid} role="group" aria-label="Constellation matching board">
  <svg class="links" aria-hidden="true">{#each b.linked as id (id)}{@const line=geometry[id]}<line data-link={id} x1={line?.x1??0} y1={line?.y1??0} x2={line?.x2??0} y2={line?.y2??0} visibility={line?"visible":"hidden"}/>{/each}</svg>
  <div class="star-column"><h3>Clue stars</h3>
  {#each clues as clue,i (clue.id)}
   {@const text=clue.keyClue?.trim()||clue.prompt}
   {@const linked=b.linked.includes(clue.id)}
   <div class="star-cell">
    <button class="star clue" data-star="clue" data-clue={clue.id} class:linked class:wrong={flash&&b.last?.clue===clue.id&&!b.last.correct} aria-pressed={b.selected===clue.id} disabled={busy||linked||r.complete} onkeydown={arrows} onclick={()=>chooseClue(clue.id)}><span class="star-icon" aria-hidden="true">{linked?'✦':'✧'}</span><span>{i+1}. {expanded.includes(clue.id)?text:short(text)}{#if linked}<small>✓ Linked</small>{/if}</span></button>
    {#if text.length>90}<button class="full" aria-expanded={expanded.includes(clue.id)} aria-label={(expanded.includes(clue.id)?'Hide full':'Show full')+' clue '+(i+1)} onclick={()=>toggle(clue.id)}>{expanded.includes(clue.id)?'Show less':'Show full'}</button>{/if}
   </div>
  {/each}
  </div>
  <div class="star-column"><h3>Answer stars</h3>
  {#each choices as choice,i (choice)}
   {@const id=clues.find(c=>c.answer===choice)!.id}
   {@const linked=b.linked.includes(id)}
   <button class="star answer" data-star="answer" data-answer-id={id} class:linked class:wrong={flash&&b.last?.choice===choice&&!b.last.correct} disabled={busy||linked||r.complete||!b.selected} onkeydown={arrows} onclick={()=>chooseAnswer(choice)}><span class="star-icon" aria-hidden="true">{linked?'✦':'✧'}</span><span>{String.fromCharCode(65+i)}. {choice}{#if linked}<small>✓ Linked</small>{/if}</span></button>
  {/each}
  </div>
 </div>
 {#if last&&b.last}<div class="match-feedback" class:miss={!b.last.correct} role="status"><strong>{b.last.correct?'✓ Stars linked':'✗ Not quite'}</strong>{#if !b.last.correct}<p>Selected clue: {last.keyClue||last.prompt}</p><p>Your match: {b.last.choice}</p>{/if}<p>Correct match: {last.answer}</p><p>{last.why}</p>{#if guardian}<p>{guardian.name}: {guardian.lines[b.last.correct?'correct':'miss']}</p>{/if}{#if lessonPosition(last)}<button class="portal" onclick={review}>Review this lesson</button>{/if}</div>{/if}
 {#if r.complete}<section class="board-result"><h3>Constellation complete</h3><p>{summary.correct}/5 first-try matches · {summary.score}%</p>{#if announced}<p role="status">✦ Realm Seal +25 XP</p>{/if}<button class="portal result-replay" onclick={onReplay}>Replay</button> <button class="portal" onclick={onFinish}>Return to Game Realm</button></section>{/if}
</article>
<style>
.constellation{padding:.7rem;background:radial-gradient(ellipse at 50% 15%,#3b285d,#21162e 68%);border:1px solid #d4b576;border-radius:12px;color:#fff0dc;min-width:0}
h2{font-size:1.35rem;margin:.2rem 0}h3{font-size:.9rem;margin:.15rem 0;color:#ffe0a5}.board-intro{font-size:.85rem;margin:.3rem 0}.board-status{display:flex;justify-content:space-between;flex-wrap:wrap;color:#f3dca8;font-size:.8rem}
.match-grid{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(16px,5vw,64px);margin:.5rem 0;isolation:isolate}.links{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:0}.links line{stroke:#ffe3a0;stroke-width:2.5;filter:drop-shadow(0 0 4px #ffc96a)}
.star-column{display:flex;flex-direction:column;gap:.35rem;min-width:0;z-index:1}.star-cell{min-width:0}.star{display:flex;align-items:center;gap:.3rem;width:100%;min-height:44px;text-align:left;overflow-wrap:anywhere;border:1px solid #b89bd2;border-radius:9px;background:#35234d;color:#fff2e2;font-size:.82rem;line-height:1.3;padding:.35rem .45rem}.star-icon{color:#efd3ff;font-size:1.25rem;flex:none}.star[aria-pressed=true]{outline:2px solid #ffe0a5;background:#59407c}.star.linked{border-color:#e6c57e;background:#3b403b;color:#ffebbc;opacity:1}.linked .star-icon{color:#ffde89;text-shadow:0 0 8px #ffd27a}.star small{display:block;color:#ffe0a5;font-size:.7rem}.star:disabled:not(.linked){opacity:.65}.star.wrong{outline:2px solid #efa9af;animation:soft-miss .45s ease-out}.full{background:none;border:none;color:#e7caef;text-decoration:underline;font-size:.72rem;min-height:24px}.match-feedback{background:#34264a;border:1px solid #d6bc8b;border-radius:8px;padding:.6rem;font-size:.85rem}.match-feedback.miss{border-color:#e1a6b0}.match-feedback p{margin:.25rem 0}.board-result{margin-top:.5rem}.board-result h3{font-size:1.15rem}.board-result p{margin:.3rem 0}@keyframes soft-miss{50%{box-shadow:0 0 8px #e6a3b588}}@media(prefers-reduced-motion:reduce){.star.wrong{animation:none}}:global(.school.still) .star.wrong,:global(.school.magic-paused) .star.wrong{animation:none}@media(max-width:700px){.constellation{padding:.45rem}.match-grid{gap:18px}.star{font-size:.75rem;padding:.3rem;gap:.2rem}.star-icon{font-size:1rem}}
</style>
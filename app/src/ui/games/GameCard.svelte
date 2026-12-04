<script lang="ts">
 import {tick,onMount} from 'svelte'
 import type {Workspace,WorkspaceState} from '../../core/workspace'
 import type {LocalWorkspaceStore} from '../../core/local-workspace'
 import {gamesFrom,currentGameQuestion,gameOptions,answerGame,advanceGame,assistGame,chooseGameRoute} from '../../core/games/session'
 import {gameGuardian} from '../../core/games/guardian'
 import {summarizeAnswers,lessonPosition} from '../../core/games/analytics'
 import {updateStudy,selectLesson} from '../../core/d669-study'
 let {workspace,store,game,title,scenes,onWorkspace,onCorrect,onFinish}:{workspace:Workspace;store:LocalWorkspaceStore;game:string;title:string;scenes:readonly string[];onWorkspace:(w:Workspace)=>void;onCorrect:(e:HTMLElement|undefined)=>void;onFinish:()=>void}=$props()
 let r=$derived(gamesFrom(workspace.state).rounds[game])
 let q=$derived(r&&currentGameQuestion(r))
 let answer=$derived(r?.answers[r.index])
 let options=$derived(r?gameOptions(r):[])
 let guardian=$derived(gameGuardian(workspace.state))
 let result=$derived(r?summarizeAnswers(r.answers):undefined)
 let number=$derived(r?r.slots.slice(0,r.index).filter(s=>!s.repair).length+1:1)
 let busy=$state(false),issue=$state(''),anchor=$state<HTMLElement>(),nextButton=$state<HTMLButtonElement>(),card=$state<HTMLElement>()
 let seconds=$state(30),lastIndex=-1
 $effect(()=>{if(r&&r.index!==lastIndex){lastIndex=r.index;seconds=30}})
 onMount(()=>{anchor?.focus({preventScroll:true});const timer=setInterval(()=>{if(r?.lightning&&!r.complete&&!answer&&!busy&&!document.hidden&&seconds>0)seconds--},1000);return()=>clearInterval(timer)})
 async function change(fn:(s:WorkspaceState)=>void){if(busy)return false;busy=true;issue='';try{onWorkspace(await store.update(workspace.localRevision,fn));return true}catch{const latest=await store.read().catch(()=>null);if(latest)onWorkspace(latest);issue='Save failed. Your last checkpoint is protected.';return false}finally{busy=false}}
 async function submit(choice:string){if(!q||answer||choice===r.removed)return;const correct=q.answer===choice;if(await change(s=>answerGame(s,game,choice))){await tick();if(correct)onCorrect(card);nextButton?.focus()}}
 async function next(){if(await change(s=>advanceGame(s,game))){await tick();if(r.complete)onCorrect(card);anchor?.focus({preventScroll:true})}}
 async function review(){const p=q&&lessonPosition(q);if(p&&await change(s=>updateStudy(s,d=>selectLesson(d,p.section,p.lesson,p.topic))))window.location.hash='#/learn'}
 function key(e:KeyboardEvent){if(busy||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||e.target instanceof HTMLSelectElement)return
 if(e.key==='Enter'&&answer&&!(e.target instanceof HTMLButtonElement)&&!(e.target instanceof HTMLAnchorElement)){e.preventDefault();void next();return}
 const k=e.key.toLowerCase(),i=k.length===1&&'1234'.includes(k)?Number(k)-1:'abcd'.indexOf(k)
 if(!answer&&k.length===1&&i>=0&&i<options.length&&options[i]!==r.removed){e.preventDefault();void submit(options[i])}}
</script>
<svelte:window onkeydown={key}/>
{#if r}<article class="game-card" class:correct-glow={answer?.correct||r.complete} bind:this={card}>
 {#if issue}<p role="alert">{issue}</p>{/if}
 {#if !r.complete&&q}
 <div class="game-meta"><span>{title}</span><span>{r.slots[r.index].repair?'Mending question':'Question '+number+' / '+r.slots.filter(s=>!s.repair).length}</span></div>
 <p class="scene-line">{r.slots[r.index].repair?'A page returns for mending.':scenes[Math.min(scenes.length-1,Math.floor((number-1)/3))]}</p>
 <h2 tabindex="-1" bind:this={anchor}>{q.prompt}</h2>
 <div class="game-options">{#each options as option,i}
 <button class="portal" class:right={!!answer&&option===q.answer} class:wrong={!!answer&&answer.choice===option&&!answer.correct} disabled={busy||!!answer||option===r.removed} onclick={()=>submit(option)}><span aria-hidden="true">{String.fromCharCode(65+i)}.</span> {option}{#if option===r.removed} · Removed by Assist{/if}{#if answer&&option===q.answer} ✓{/if}</button>
 {/each}</div>
 {#if answer}<div class="game-feedback" role="status" aria-live="polite"><strong>{answer.correct?'✓ Correct':'✗ Needs mending'}{answer.assisted?' · Assisted':''}</strong><div class="comparison">{#if !answer.correct}<p class="miss"><b>Your answer</b> {answer.choice}</p>{/if}<p class="right-answer"><b>Correct answer</b> {q.answer}</p></div><p>{q.why}</p>{#if q.keyClue}<p>Key clue: {q.keyClue}</p>{/if}{#if lessonPosition(q)}<button class="review" onclick={review}>Review this lesson</button>{/if}</div><button class="portal next" bind:this={nextButton} disabled={busy} onclick={next}>Next question</button>{/if}
 {#if guardian}<div class="companion" data-testid="game-guardian">{#if guardian.canon}<img alt={guardian.name} width="48" height="48" style:filter={'hue-rotate('+guardian.hue+'deg)'} src={import.meta.env.BASE_URL+'assets/guardians/'+(guardian.slug?'evolution_stages/'+guardian.canon+'-'+guardian.slug+'.webp':'canon/'+guardian.canon+'-guardian.webp')}/>{/if}<div><strong>{guardian.name} · {guardian.species}</strong><p>{answer?guardian.lines[answer.correct?'correct':'miss']:'We have another page to discover.'}</p></div></div>{/if}
 <div class="game-meta"><span class="combo" style:--power={Math.min(r.streak,5)}>✦ {r.streak} combo</span><span>Mending: {Object.keys(gamesFrom(workspace.state).mending).length}</span>{#if r.lightning}<span>{seconds?seconds+'s':'Time goal reached — keep answering'}</span>{/if}</div>
 {#if !answer}<button class="portal" disabled={busy||r.usedAssist||!guardian} onclick={()=>change(s=>assistGame(s,game))}>Guardian Assist {r.usedAssist?'(used)':'(once per round)'}</button><small>Assisted answers don't count as independent.</small>{#if r.assistId===q.id&&q.keyClue}<p>Key clue: {q.keyClue}</p>{/if}{/if}
 <details><summary>Choose your story path</summary><p>{r.routes?.[String(r.index)]==='companion'?'Your Guardian explores the shelves.':'Follow the evidence into the archive.'}</p><button class="portal" disabled={busy||!!answer} onclick={()=>change(s=>chooseGameRoute(s,game,'evidence'))}>Follow the evidence</button><button class="portal" disabled={busy||!!answer} onclick={()=>change(s=>chooseGameRoute(s,game,'companion'))}>Consult Guardian (story only)</button></details>
 {:else if result}
 <h2 tabindex="-1" bind:this={anchor}>Round complete</h2><p>{result.correct} / {result.total} independent correct · {result.score}%</p>{#if guardian}<p>{guardian.name}: {guardian.lines.complete}</p>{/if}<p>Best streak: {r.bestStreak} · Moves: {r.moves}</p>{#each result.topics as t}<p>{t.title}: {t.correct}/{t.total}</p>{/each}{#if result.strongest}<p>Strongest: {result.strongest.title}</p>{/if}{#if result.weakest}<p>Next step: review {result.weakest.title}.</p>{/if}<button class="portal" onclick={onFinish}>Return to chapters</button>
 {/if}
</article>{/if}
<style>.game-card{padding:.65rem .85rem;background:#271939;border:1px solid #d4b576;border-radius:12px;color:#fff0dc}.correct-glow{box-shadow:0 0 15px #d4b57655}.game-meta{display:flex;justify-content:space-between;gap:.4rem;flex-wrap:wrap;font-size:.78rem;color:#e4c991}.scene-line{font-size:.8rem;margin:.25rem 0;color:#e0c9ef}h2{font-size:clamp(1.05rem,2vw,1.45rem);margin:.3rem 0 .5rem}.game-options{display:grid;gap:.3rem;margin:.35rem 0}.game-options button{width:100%;text-align:start;justify-content:flex-start;padding:.35rem .6rem;font-size:.88rem;min-height:44px}.game-options button.right{background:#174a35;border-color:#94d7ac}.game-options button.wrong{background:#792c3c;border-color:#ffadb7}.game-options button:disabled{opacity:1}.next{margin:.4rem 0}.game-feedback{background:#f8eedc;color:#302337;border:2px solid #ae8063;border-radius:8px;padding:.55rem .7rem;font-size:.88rem}.game-feedback p{margin:.3rem 0}.comparison{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:.4rem}.comparison p{padding:.3rem .5rem;border-radius:5px}.comparison b{display:block}.miss{background:#f6d6d9;color:#702534}.right-answer{background:#d6eadc;color:#234d37}.review{background:none;color:#4f2c72;text-decoration:underline;border:none;min-height:44px}.companion{display:flex;align-items:center;gap:.5rem;font-size:.8rem}.companion img{object-fit:contain}.companion p{margin:0}.combo{font-weight:bold;text-shadow:0 0 calc(var(--power)*3px) #ffd783}small{display:block}details{margin-top:.5rem}</style>

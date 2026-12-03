<script lang="ts">
 import {tick} from 'svelte'
 import type {Workspace,WorkspaceState} from '../../core/workspace'
 import type {LocalWorkspaceStore} from '../../core/local-workspace'
 import {chapters,storyFrom,chapterCompleted,startChapter,storyQuestion,storyScore,chooseStoryRoute,answerStory,advanceStory} from '../../core/d669-story'
 import {activeGuardian,guardianView} from '../../core/sanctuary'
 import PortalArrow from '../PortalArrow.svelte'
 import './d669.css'
 let {workspace,store,onWorkspace,onCorrect}:{workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void;onCorrect:(element:HTMLElement|undefined)=>void}=$props()
 let story=$derived(storyFrom(workspace.state))
 let round=$derived(story.round)
 let question=$derived(round&&storyQuestion(round))
 let chosen=$derived(round?.choices[round.index])
 let active=$derived(!!round&&round.index<round.ids.length)
 let companion=$derived.by(()=>{const id=activeGuardian(workspace.state);return id?guardianView(id,workspace.state.guardians[id]):undefined})
 let busy=$state(false),issue=$state(''),notice=$state('')
 let anchor=$state<HTMLElement>(),feedback=$state<HTMLElement>()
 async function change(edit:(s:WorkspaceState)=>void,focus:'question'|'feedback'|'none'='none'){
  if(busy)return false
  busy=true;issue=''
  try{onWorkspace(await store.update(workspace.localRevision,edit));await tick();if(focus==='question')anchor?.focus();else if(focus==='feedback')feedback?.focus();return true}
  catch{const latest=await store.read().catch(()=>null);if(latest)onWorkspace(latest);issue='Could not save the chapter. Your latest checkpoint is protected. Try again.';return false}
  finally{busy=false}
 }
 async function answer(choice:string){const correct=question?.answer===choice;if(await change(s=>answerStory(s,choice),'feedback')&&correct)onCorrect(feedback)}
 async function next(){const before=workspace.state.rewards.fragments;notice='';if(await change(advanceStory,'question')&&workspace.state.rewards.fragments>before)notice='✦ First chapter clear: +1 egg fragment'}
</script>
<section class="d669-course whispering-library" aria-label="The Whispering Library">
 {#if issue}<p role="alert" class="d669-glass">{issue}</p>{/if}
 {#if active&&round&&question}
  <article class="d669-glass story-page">
   <div class="chapter-line"><span>Chapter {round.chapter+1} · {chapters[round.chapter].title}</span><span>Question {round.index+1} / {round.ids.length}</span></div>
   <progress aria-label="Chapter progress" max={round.ids.length} value={round.index}></progress>
   <h2 tabindex="-1" bind:this={anchor}>{question.prompt}</h2>
   <div class="d669-answers">{#each question.options as option}
    <button class="portal" class:answer-correct={chosen!==undefined&&option===question.answer} class:answer-wrong={chosen===option&&option!==question.answer} class:answer-muted={chosen!==undefined&&option!==question.answer&&option!==chosen} disabled={busy||chosen!==undefined} onclick={()=>answer(option)}>{option}{#if chosen!==undefined&&option===question.answer}<strong>✓ Correct answer</strong>{:else if chosen===option}<strong>✗ Your answer — incorrect</strong>{/if}</button>
    {#if chosen===option}<div class="d669-feedback" class:correct={chosen===question.answer} tabindex="-1" bind:this={feedback}><strong>{chosen===question.answer?'Correct — a page is restored':'Review this page'}</strong>{#if chosen!==question.answer}<p>Correct answer: {question.answer}</p>{/if}<p>{question.why}</p>{#if question.source}<small>{question.source}</small>{/if}</div>{/if}
   {/each}</div>
   {#if chosen!==undefined}<button class="portal" disabled={busy} onclick={next}>{round.index+1===round.ids.length?'Finish chapter':'Next question'} <PortalArrow/></button>{/if}
   <details class="story-details"><summary>✦ Story scene and Guardian path</summary>
    <p>{chapters[round.chapter].scenes[Math.floor(round.index/3)]}</p>
    {#if companion}<div class="companion">{#if companion.canon}<img alt={companion.name} width="64" height="64" style:filter={'hue-rotate('+companion.hue+'deg)'} src={import.meta.env.BASE_URL+'assets/guardians/'+(companion.slug?'evolution_stages/'+companion.canon+'-'+companion.slug+'.webp':'canon/'+companion.canon+'-guardian.webp')}/>{/if}<p style:color={companion.accent}>{companion.name} accompanies you through the library.</p></div>{/if}
    {#if chosen===undefined&&round.routes.length===round.index}<div class="d669-controls"><button class="portal" disabled={busy} onclick={()=>change(s=>chooseStoryRoute(s,'evidence'))}>Follow the evidence</button><button class="portal" disabled={busy} onclick={()=>change(s=>chooseStoryRoute(s,'companion'))}>Consult your Guardian</button></div>{:else}<p>{round.routes[round.index]==='companion'?'Your companion uncovers a path through the shelves.':'You follow the evidence into the archive.'}</p>{/if}
   </details>
  </article>
 {:else}
  <article class="d669-glass">
   <h2 tabindex="-1" bind:this={anchor}>{round?'Chapter result':'Restore the enchanted library'}</h2>
   {#if round}<p class="story-score">{storyScore(round)} / {round.ids.length} correct</p><p>{storyScore(round)===round.ids.length?'The chapter is sealed.':'Review the explanations and try again to seal this chapter.'}</p>{#if notice}<p role="status">{notice}</p>{/if}{:else}<p>The spoken sounds have vanished from enchanted books. Restore their pages through three course-linked chapters.</p>{/if}
   <p>9 questions per chapter · guided story practice · first perfect clear earns one egg fragment. Existing completions remain recognized.</p>
   <div class="chapter-list">{#each chapters as chapter,index}
    <div class="chapter-row"><div><strong>Chapter {index+1}: {chapter.title}</strong>{#if chapterCompleted(workspace.state,index)} <span class="completed">✓ Completed</span>{/if}<small>{workspace.state.rewards.xp<chapter.gate?'Unlock at '+chapter.gate+' XP':'9 questions · '+chapter.sections.map(n=>'S'+n).join(', ')}</small></div><button class="portal" disabled={busy||workspace.state.rewards.xp<chapter.gate} onclick={()=>{notice='';void change(s=>startChapter(s,index),'question')}}>{chapterCompleted(workspace.state,index)?'Replay':'Begin chapter'} {index+1}</button></div>
   {/each}</div>
  </article>
 {/if}
 <div class="d669-controls story-nav"><a class="portal" href="#/study">Return to Study Hall</a><a class="portal" href="#/observatory">OA readiness</a><a class="portal" href="#/archive">Save a backup</a></div>
</section>
<style>
 .whispering-library{margin-block:.5rem}.story-page{padding:clamp(.7rem,2vw,1.2rem)}.chapter-line{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap;color:#e7c98f;font-size:.82rem}.story-page progress{width:100%;height:8px;accent-color:#dabb7e;margin:.35rem 0}.story-page h2{font-size:clamp(1.1rem,2.3vw,1.45rem);color:#fff1dc;margin:.5rem 0}.story-page .d669-answers{margin:.6rem 0;gap:.45rem}.story-page .d669-feedback{color:#31243b}.story-details{border-top:1px solid #8b729d;padding-top:.65rem;color:#e9dbf1}.companion{display:flex;align-items:center;gap:.5rem}.companion img{object-fit:contain}.chapter-list{display:grid;gap:.6rem}.chapter-row{display:flex;align-items:center;justify-content:space-between;gap:.6rem;flex-wrap:wrap;padding:.7rem;border:1px solid #987ca9;border-radius:10px;background:#21152e}.chapter-row small{display:block;color:#e3d1ed;margin-top:.3rem}.completed{font-size:.72rem;padding:.15rem .4rem;border:1px solid #82bd94;border-radius:20px;color:#bbebc7;white-space:nowrap}.story-score{font-size:1.6rem;color:#ffe1a2;font-weight:bold}.story-nav{gap:.4rem}.story-page .portal:disabled{opacity:1}
</style>

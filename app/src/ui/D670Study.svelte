<script lang="ts">
 // D670 study panel, in the same Study Hall style as D669: glass toolbar, parchment question paper in the reading
 // room, one-click answers with correct/wrong colours and the Star Scholar's explanation in guided mode.
 // Saving goes through the existing workspace store exactly as before (d670-study.ts); no rewards are given here.
 import './d669/d669.css'
 import RoomIcon from './RoomIcon.svelte'
 import PortalArrow from './PortalArrow.svelte'
 import RoomScene from './magic/RoomScene.svelte'
 import {d670Topics} from '../core/d670-content'
 import {d670} from '../core/course-catalog'
 import {d670From,updateD670,answerD670,d670Progress,saveD670RubricNote} from '../core/d670-study'
 import type {Workspace} from '../core/workspace'
 import type {LocalWorkspaceStore} from '../core/local-workspace'
 let {workspace,store,onWorkspace}:{workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void}=$props()
 let topic=$state(0),index=$state(0),mode=$state<'guided'|'independent'>('guided'),choice=$state(''),feedback=$state(false),busy=$state(false),error=$state('')
 let study=$derived(d670From(workspace.state.progress))
 let progress=$derived(d670Progress(study))
 let current=$derived(d670Topics[topic])
 let q=$derived(current.questions[index])
 let terms=$derived(Object.entries(current.terms as Record<string,string>))
 const BASE=import.meta.env.BASE_URL
 const termName=(key:string)=>key.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase())
 function reset(){index=0;choice='';feedback=false;error=''}
 async function answer(option:string){
  if(busy||feedback)return
  busy=true;error='';choice=option
  try{onWorkspace(await store.update(workspace.localRevision,s=>updateD670(s,v=>answerD670(v,q.id,option,mode))));feedback=true}
  catch{error='Answer could not be saved. Please retry.';choice=''}
  finally{busy=false}
 }
 function next(){index=(index+1)%current.questions.length;choice='';feedback=false}
 async function note(id:string,value:string){if(busy)return;busy=true;error='';try{onWorkspace(await store.update(workspace.localRevision,s=>updateD670(s,v=>saveD670RubricNote(v,id,value))))}catch{error='Note could not be saved. Please retry.'}finally{busy=false}}
</script>
<section class="d669-course d670" aria-label="D670 Elementary Literacy Methods">
 <div class="d669-glass d669-toolbar">
  <div class="d669-title"><RoomIcon room="study"/><h2>D670 · Elementary Literacy Methods</h2></div>
  <a class="portal" href="#/home">Return to Collegium <PortalArrow/></a>
  <p class="subtitle">Performance Assessment preparation · Grades 4–6</p>
  <a class="portal" href="#/trials/pa">Practice the PA vocabulary simulation <PortalArrow/></a>
 </div>
 <div class="d669-glass">
  <div class="d669-controls">
   <label>Topic<select disabled={busy} bind:value={topic} onchange={reset}>{#each d670Topics as t,i}<option value={i}>{t.title}</option>{/each}</select></label>
   <label>Practice mode<select disabled={busy} bind:value={mode} onchange={reset}><option value="guided">Guided</option><option value="independent">Independent</option></select></label>
  </div>
  <p class="mastery">Independent mastery: {progress[topic].correct}/{progress[topic].total} · {progress[topic].attempted} attempted</p>
 </div>
 <details class="d669-glass" open={mode==='guided'}>
  <summary>Study notes · {current.title}</summary>
  {#each current.notes as n}<p>{n}</p>{/each}
  {#if terms.length}<dl>{#each terms as [key,meaning]}<dt>{termName(key)}</dt><dd>{meaning}</dd>{/each}</dl>{/if}
 </details>
 <div class="d669-reading-room">
  <RoomScene room="study" portrait/>
  <article class="d669-paper" aria-label={mode==='guided'?'Guided practice':'Independent practice'}>
   <h3>{q.prompt}</h3>
   <p class="question-line">{current.title} · Question {index+1} of {current.questions.length}</p>
   <div class="d669-answers">
    {#each q.options as option}
     <button class="portal" class:answer-correct={feedback&&option===q.answer} class:answer-wrong={feedback&&choice===option&&option!==q.answer} class:answer-muted={feedback&&option!==q.answer&&choice!==option} aria-pressed={choice===option} disabled={busy||feedback} onclick={()=>answer(option)}><span>{option}</span></button>
     {#if feedback&&choice===option}
      <div class="d669-feedback" class:correct={choice===q.answer} role="status">
       <strong>{choice===q.answer?'Correct':'That answer misses the mark'}</strong>
       {#if choice!==q.answer}<p>The correct answer is <strong>{q.answer}</strong></p>{/if}
       {#if mode==='guided'}<p class="scholar-explains"><span class="scholar-face" aria-hidden="true" style:background-image={'url('+BASE+'assets/scenes/cast/characters/star-scholar.webp)'}></span><span><strong>The Star Scholar explains:</strong> {q.why}</span></p>{:else}<p><strong>Why:</strong> {q.why}</p>{/if}
      </div>
     {/if}
    {/each}
   </div>
   {#if feedback}<button class="portal" onclick={next}>Next question <PortalArrow/></button>{/if}
   {#if error}<p role="alert">{error}</p>{/if}
  </article>
 </div>
 <details class="d669-glass">
  <summary>Performance Assessment preparation</summary>
  {#each d670.assessment.parts as part}<h3>{part.title}</h3>{#each part.criteria as id}<label class="rubric">{id}<textarea disabled={busy} value={study.rubric[id]??''} onchange={e=>void note(id,e.currentTarget.value)}></textarea></label>{/each}{/each}
  <h3>Shared criteria</h3>
  {#each d670.assessment.sharedCriteria as id}<label class="rubric">{id}<textarea disabled={busy} value={study.rubric[id]??''} onchange={e=>void note(id,e.currentTarget.value)}></textarea></label>{/each}
  <p><small>Notes save when you leave the box. These are preparation notes, not official rubric scores.</small></p>
 </details>
 <details class="d669-glass">
  <summary>Course outline</summary>
  {#each d670.sections as section}<h3>{section.title}</h3><ul>{#each section.lessons as lesson}<li>{lesson.title}</li>{/each}</ul>{/each}
 </details>
</section>
<style>
 .subtitle{flex-basis:100%;margin:0;color:#e9d6b6}
 .mastery{margin:.6rem 0 0;color:#ffe1a2;font-weight:600}
 .question-line{margin:.2rem 0 0;color:#6b4a2a;font-size:.95rem}
 .d670 summary{cursor:pointer;color:#ffe1a2;font:600 1.1rem Georgia,serif}
 .d670 dl{margin-top:.8rem}
 .rubric{display:grid;gap:.3rem;margin:.6rem 0;font-weight:600}
 .rubric textarea{min-height:4.5rem;width:100%;box-sizing:border-box;border:1px solid #d9b876;border-radius:.5rem;padding:.55rem;background:#271738;color:#fff1dc;font:inherit;font-weight:400}
 .rubric textarea:focus-visible{outline:2px solid #ffe0a0;outline-offset:2px}
</style>


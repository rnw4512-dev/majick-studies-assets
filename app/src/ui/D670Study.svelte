<script lang="ts">
 import {d670Topics} from '../core/d670-content'
 import {d670} from '../core/course-catalog'
 import {d670From,updateD670,answerD670,d670Progress,saveD670RubricNote} from '../core/d670-study'
 import type {Workspace} from '../core/workspace'
 import type {LocalWorkspaceStore} from '../core/local-workspace'
 let {workspace,store,onWorkspace}:{workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void}=$props()
 let topic=$state(0),index=$state(0),mode=$state<'guided'|'independent'>('guided'),choice=$state(''),feedback=$state(''),busy=$state(false),error=$state('')
 let study=$derived(d670From(workspace.state.progress))
 let progress=$derived(d670Progress(study))
 let current=$derived(d670Topics[topic])
 let q=$derived(current.questions[index])
 function reset(){index=0;choice='';feedback='';error=''}
 async function submit(){
 if(busy||!choice||feedback)return
 busy=true;error=''
 try{onWorkspace(await store.update(workspace.localRevision,s=>updateD670(s,v=>answerD670(v,q.id,choice,mode))));feedback=(choice===q.answer?'Correct. ':'Not quite. Correct answer: '+q.answer+'. ')+q.why}catch{error='Answer could not be saved. Please retry.'}finally{busy=false}
 }
 async function note(id:string,value:string){if(busy)return;busy=true;error='';try{onWorkspace(await store.update(workspace.localRevision,s=>updateD670(s,v=>saveD670RubricNote(v,id,value))))}catch{error='Note could not be saved. Please retry.'}finally{busy=false}}
</script>
<section class="study-panel">
 <h2>D670 · Elementary Literacy Methods</h2>
 <p>Performance Assessment preparation · Grades 4–6</p>
 <label>Topic <select disabled={busy} bind:value={topic} onchange={reset}>{#each d670Topics as t,i}<option value={i}>{t.title}</option>{/each}</select></label>
 <label>Practice mode <select disabled={busy} bind:value={mode} onchange={reset}><option value="guided">Guided</option><option value="independent">Independent</option></select></label>
 <p>Independent mastery: {progress[topic].correct}/{progress[topic].total} · {progress[topic].attempted} attempted</p>
 <h3>{current.title}</h3>
 <details open={mode==='guided'}><summary>Study notes</summary>{#each current.notes as n}<p>{n}</p>{/each}</details>
 <h3>Question {index+1} of {current.questions.length}</h3>
 <p>{q.prompt}</p>
 {#each q.options as option}<label class="answer"><input type="radio" name="d670-answer" value={option} bind:group={choice} disabled={busy||!!feedback}/> {option}</label>{/each}
 <button disabled={busy||!choice||!!feedback} onclick={submit}>Submit answer</button>
 {#if feedback}<p role="status">{feedback}</p><button onclick={()=>{index=(index+1)%current.questions.length;choice='';feedback=''}}>Next question</button>{/if}
 {#if error}<p role="alert">{error}</p>{/if}
 <details><summary>Performance Assessment preparation</summary>
 {#each d670.assessment.parts as part}<h3>{part.title}</h3>{#each part.criteria as id}<label>{id}<textarea disabled={busy} value={study.rubric[id]??''} onchange={e=>void note(id,e.currentTarget.value)}></textarea></label>{/each}{/each}
 {#each d670.assessment.sharedCriteria as id}<label>{id}<textarea disabled={busy} value={study.rubric[id]??''} onchange={e=>void note(id,e.currentTarget.value)}></textarea></label>{/each}
 <p>Notes save on leaving the field. These are preparation notes, not official rubric scores.</p></details>
 <details><summary>Course outline</summary>{#each d670.sections as section}<h3>{section.title}</h3>{#each section.lessons as lesson}<p>{lesson.title}</p>{/each}{/each}</details>
</section>
<style>
 .study-panel{background:#21172f;color:#f4edf9;padding:1rem;border-radius:1rem;display:grid;gap:.8rem} label{display:block} select,textarea,button{font:inherit;color:inherit;background:#39264c;border:1px solid #a58ab9;border-radius:.4rem;padding:.5rem} textarea{display:block;width:100%;box-sizing:border-box} .answer{padding:.5rem;border:1px solid #735b87;border-radius:.4rem} button:disabled{opacity:.65} summary{cursor:pointer}
</style>

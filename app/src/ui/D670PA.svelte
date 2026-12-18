<script lang="ts">
 import './d669/d669.css'
 import { paWords, wordKeys, paStudents, paChecklist, paMapFields, comprehensionStrategies, paRead, paSave, paSteps, paOptionOrder, newPASession, paAnswer, paNext, paSummary, type PAWord, type PASession } from '../core/d670-pa'
 import type {Workspace} from '../core/workspace'
 import type {LocalWorkspaceStore} from '../core/local-workspace'
 let {workspace,store,onWorkspace}:{workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void}=$props()
 let record=$derived(paRead(workspace.state.progress))
 let session=$derived(record.current)
 let selected=$state<PAWord>('construct'), mode=$state<PASession['mode']>('guided')
 let busy=$state(false),error=$state(''),referenceOverride=$state<boolean|null>(null),retry=$state(false)
 let showReference=$derived(referenceOverride??(session?.mode==='guided'))
 let word=$derived(paWords[session?.word??selected])
 let steps=$derived(paSteps(session?.word??selected))
 let step=$derived(steps[session?.step??0])
 let last=$derived(session?.attempts.at(-1))
 let feedback=$derived(last?.step===session?.step&&!retry?last:undefined)
 let summary=$derived(session?paSummary(session):null)
 async function save(next:PASession):Promise<boolean>{
  if(busy)return false
  busy=true;error=''
  try {onWorkspace(await store.update(workspace.localRevision,s=>paSave(s,{...next,updatedAt:new Date().toISOString()})));return true}
  catch {error='Could not save your rehearsal. Please retry; your previous checkpoint is intact.';return false}
  finally {busy=false}
 }
 async function start(){if(await save(newPASession(selected,mode))){referenceOverride=null;retry=false}}
 async function choose(choice:number){if(session&&await save(paAnswer(session,choice))){retry=false}}
 async function advance(){if(session&&await save(paNext(session))){retry=false;referenceOverride=null}}
 function edit(field:'map'|'evidence',index:number,value:string){if(!session)return;const next=[...session[field]];next[index]=value;void save({...session,[field]:next})}
 function check(index:number,checked:boolean){if(!session)return;const next=[...session.checklist];next[index]=checked;void save({...session,checklist:next})}
 const mapExample=(i:number)=>[word.definition,word.synonym,word.antonym,word.drawing][i]
</script>
<section class="pa d669-course" aria-label="D670 performance assessment rehearsal">
 <header class="d669-glass pa-head">
  <div><p class="eyebrow">D670 · Trial Chamber</p><h2>Vocabulary Intervention Rehearsal</h2><p>Practice the sixth-grade small-group simulation before your PA. Choose a spoken teacher response, read it aloud, and practice responding to the students.</p></div>
  <a class="portal" href="#/study">Study Hall</a>
 </header>
 <div class="d669-glass scenario">
  <h3>Scenario brief</h3><p>Early in the school year, teach one approved Tier 2 word to five sixth-grade learners. Establish rapport, explicitly teach sounds, syllables, morphemes and the word in a sentence, then guide a word map and use individual responses to address gaps.</p>
  <div class="students">{#each paStudents as student,i}<div class="student"><span aria-hidden="true" class="initial" class:active={!!session&&!session.complete&&step?.student===student}>{student.split(' ').map(n=>n[0]).join('')}</span><span><strong>{student}</strong><small>{i===0||i===2?'Age 12':'Age 11'}</small></span></div>{/each}</div>
  <p class="fine">They can raise hands, nod, read, write and draw on tablets. They can see visual supports held near your camera, but you cannot see their tablet work: ask them to read it aloud or describe it.</p>
 </div>
 <div class="d669-glass">
  <div class="d669-controls"><label>Practice word<select bind:value={selected} disabled={busy}>{#each wordKeys as w}<option value={w}>{w}</option>{/each}</select></label><label>Practice mode<select bind:value={mode} disabled={busy}><option value="guided">Guided — coaching visible</option><option value="rehearsal">Rehearsal — choose before feedback</option></select></label></div>
  {#if !session||session.complete}<button class="portal primary" disabled={busy} onclick={start}>Start new rehearsal</button>{:else}<details><summary>Start a different rehearsal (replaces unfinished run)</summary><button class="portal" disabled={busy} onclick={start}>Start new rehearsal</button></details><p class="fine">Saved run: <strong>{session.word}</strong> · {session.mode}. Continue below.</p>{/if}
  {#if error}<p role="alert">{error}</p>{/if}
 </div>
 {#if session&&summary}
  <article class="d669-paper rehearsal" aria-label="Simulated student practice">
   <div class="progress-row"><strong>{session.word.toUpperCase()} · {session.mode==='guided'?'Guided practice':'Rehearsal'}</strong><span>{summary.corrected}/{summary.total} steps practiced</span></div>
   <progress max={summary.total} value={summary.corrected} aria-label="Rehearsal progress"></progress>
   {#if session.complete}
    <h3>Rehearsal complete</h3>
    <p><strong>{summary.firstCorrect}/{summary.total}</strong> first-try decisions · {summary.corrected} corrected steps · {summary.checked}/{paChecklist.length} self-checked teaching actions.</p>
    <p>Review the checklist, learner evidence, and your word map below. Rehearse missed moves with a different word next time. This is practice feedback, not a WGU rubric score.</p>
   {:else if step}
    <p class="eyebrow">Step {session.step+1} of {steps.length}</p><h3>{step.title}</h3>
    <div class="student-voice"><strong>{step.student}</strong><p>{step.prompt}</p></div>
    <p class="say"><strong>Your turn:</strong> Choose the response you would actually say to the learner. Read your choice aloud before selecting it.</p>
    <div class="d669-answers scripted-answers" aria-label="Scripted teacher responses">{#each paOptionOrder(session.word,session.step) as i,position}<button class="portal scripted-choice" class:answer-correct={feedback?.correct&&i===feedback.choice} class:answer-wrong={feedback&&!feedback.correct&&i===feedback.choice} disabled={busy||!!feedback} onclick={()=>choose(i)}><span class="choice-letter" aria-hidden="true">{String.fromCharCode(65+position)}</span><span>{step.options[i]}</span></button>{/each}</div>
    {#if !feedback}
     <button class="portal" disabled={busy} onclick={()=>referenceOverride=!showReference}>{showReference?'Hide coaching':'Need a hint? Reveal coaching'}</button>
     {#if showReference}<div class="coach"><strong>Coach’s tip</strong><p>{step.model}</p></div>{/if}
    {/if}
    {#if feedback}
     <div class="d669-feedback" class:correct={feedback.correct} role="status"><strong>{feedback.correct?'Effective teaching move':'Try a different approach'}</strong><p>{step.choiceFeedback[feedback.choice]??step.rationale}</p>
     {#if !feedback.correct}<p><strong>A stronger response to rehearse:</strong></p><p class="spoken-model">{step.options[step.answer]}</p>{/if}
     <p><strong>Follow-up script:</strong> {step.repair}</p><p class="fine-script">Read the response and follow-up out loud. On the real PA, allow the student time to answer before continuing.</p></div>
     {#if feedback.correct}<button class="portal primary" disabled={busy} onclick={advance}>{session.step===steps.length-1?'Complete rehearsal':'Next student response'} →</button>{:else}<button class="portal" disabled={busy} onclick={()=>retry=true}>Practice the correction and retry</button>{/if}
    {/if}
   {/if}
  </article>
  <details class="d669-glass" open={session.complete}>
   <summary>Complete teacher script and word reference</summary>
   <div class="reference"><div><strong>Phonemes ({word.count})</strong><p>{word.sounds}</p></div><div><strong>Syllables</strong><p>{word.syllables}</p></div><div><strong>Morphemes</strong><p>{word.morphemes}</p></div><div><strong>Sentence · verb</strong><p>{word.sentence}</p></div></div>
   <p class="fine">Sound models reflect a common American English pronunciation; dialects may vary. Tap sounds, clap syllables, and use written word parts for meaning.</p>
   <ol>{#each steps as s}<li><strong>{s.title}</strong><p>{s.options[s.answer]}</p><p><strong>Follow-up:</strong> {s.repair}</p></li>{/each}</ol>
  </details>
  <div class="d669-glass">
   <h3>Four-part word map</h3><p>Fill in each box yourself. Give the students time to write/draw, then ask them to describe or read their responses aloud.</p>
   <div class="map-grid">{#each paMapFields as field,i}<label>{field}<textarea value={session.map[i]??''} disabled={busy} onchange={e=>edit('map',i,e.currentTarget.value)} placeholder={field==='Illustration'?'Describe what you would draw…':'Write your own example…'}></textarea>{#if session.mode==='guided'||session.complete}<small>Model: {mapExample(i)}</small>{/if}</label>{/each}</div>
  </div>
  <div class="d669-glass">
   <h3>Individual learner evidence</h3><p>Record what each learner demonstrated, any gap, the feedback you gave and the result of their retry. These are your rehearsal notes.</p>
   {#each paStudents as student,i}<label class="evidence">{student}<textarea value={session.evidence[i]??''} disabled={busy} onchange={e=>edit('evidence',i,e.currentTarget.value)} placeholder="Observed evidence → correction → retry"></textarea></label>{/each}
  </div>
  <div class="d669-glass">
   <h3>Teaching checklist <span class="fine">{summary.checked}/{paChecklist.length}</span></h3><p>Self-check only the actions you actually rehearsed aloud. Your original PA rubric notes remain separate.</p>
   {#each paChecklist as criterion,i}<label class="check"><input type="checkbox" checked={session.checklist[i]} disabled={busy} onchange={e=>check(i,e.currentTarget.checked)}/><span>{criterion}</span></label>{/each}
   <label class="evidence">Reflection: What went well, what gap did you identify, and what would you change?<textarea value={session.notes} disabled={busy} onchange={e=>session&&void save({...session,notes:e.currentTarget.value})} placeholder="Use specific evidence from the rehearsal…"></textarea></label>
   <p class="fine">Changes save on leaving each field. Practice decisions and self-checks do not alter OA mastery or grant XP, crystals or egg fragments.</p>
  </div>
 {/if}
 <details class="d669-glass"><summary>Eight comprehension strategies from the scenario materials</summary><dl>{#each comprehensionStrategies as [name,desc]}<dt>{name}</dt><dd>{desc}</dd>{/each}</dl></details>
 <details class="d669-glass"><summary>Lesson materials and readiness</summary><ul><li>One approved word; visual word card and model sentence.</li><li>Blank four-part word map, paper or whiteboard, marker and optional counters.</li><li>Individual observation tracker; a fresh sentence prompt and a closing check.</li><li>During the official simulation, remember the platform’s pause option if needed. The practice here is original rehearsal, not the live Mursion experience.</li><li>Part A: text-driven grades 4–6 reading comprehension lesson plan; Part B: vocabulary intervention simulation; Part C: reflection. Use your WGU task for exact rubric requirements.</li></ul></details>
 {#if error}<p class="d669-glass" role="alert">{error}</p>{/if}
 <details class="d669-glass"><summary>Completed rehearsals ({record.history.length})</summary>{#if !record.history.length}<p>Your completed runs will appear here.</p>{:else}<ul>{#each [...record.history].reverse() as run}<li>{new Date(run.updatedAt).toLocaleDateString()} · {run.word} · {run.mode} · {paSummary(run).firstCorrect}/{paSummary(run).total} first-try decisions</li>{/each}</ul>{/if}</details>
</section>
<style>
 .pa{margin-top:.75rem;gap:.8rem}.pa-head{display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;flex-wrap:wrap}.pa-head h2{font:700 clamp(1.55rem,3vw,2.1rem)/1.15 Georgia,serif;color:#ffe1a2;margin:.3rem 0}.pa-head p{max-width:65ch;margin:.3rem 0}.eyebrow{font-size:.8rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase}.pa-head .eyebrow{color:#eebf84}.students{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:.5rem;margin:.7rem 0}.student{display:flex;gap:.5rem;align-items:center;border:1px solid #b69b71;border-radius:.5rem;padding:.5rem;background:#231332}.student strong,.student small{display:block}.student small,.fine{font-size:.87rem;color:#eadbc5}.initial{border:1px solid #c7a978;display:grid;place-items:center;width:2.2rem;height:2.2rem;flex:none;border-radius:50%;background:#59406e;color:#fff1dc;font-weight:700}.initial.active{background:#246050;box-shadow:0 0 8px #8debc9;border-color:#94ead0}.rehearsal{width:100%;box-sizing:border-box}.progress-row{display:flex;gap:.5rem;justify-content:space-between;flex-wrap:wrap}progress{width:100%;height:12px;accent-color:#276951;margin:.65rem 0}.student-voice{background:#eddfc3;border-left:4px solid #765629;border-radius:.4rem;padding:.75rem;margin:.7rem 0}.student-voice p,.coach p{margin:.4rem 0}.say{line-height:1.5}.coach{background:#e3eddb;border:1px solid #66866b;border-radius:.5rem;padding:.75rem;margin:.7rem 0}.primary{margin:.65rem 0;background:#234f40;color:white}.pa summary{cursor:pointer;color:#ffe1a2;font-weight:700}.reference,.map-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr));gap:.65rem;margin:.65rem 0}.reference>div,.map-grid>label{border:1px solid #bba17a;border-radius:.5rem;padding:.7rem;background:#28183a}.reference p{margin:.3rem 0}.map-grid label,.evidence{display:grid;gap:.35rem;font-weight:600}.evidence{margin:.65rem 0}.map-grid small{font-weight:400;color:#e7d6b8}.pa textarea{background:#170f25;color:#fff1dc;border:1px solid #bba17a;border-radius:.4rem;box-sizing:border-box;font:inherit;font-weight:400;resize:vertical;padding:.6rem;min-height:4.5rem;width:100%}.check{display:flex;gap:.55rem;align-items:flex-start;padding:.45rem 0;line-height:1.4}.check input{width:1.25rem;height:1.25rem;flex:none;accent-color:#52ae83}.pa button:focus-visible,.pa textarea:focus-visible,.pa select:focus-visible,.pa input:focus-visible{outline:3px solid #ffdc93;outline-offset:3px}.pa li{margin:.45rem 0}.pa .d669-feedback{margin:.65rem 0}.pa .d669-answers .portal{white-space:normal}.pa .rehearsal .eyebrow{color:#6b4827}.pa .rehearsal .d669-feedback p{color:#31243b}
.scripted-answers{display:grid;gap:.65rem;margin:.9rem 0}.scripted-choice{display:flex!important;align-items:flex-start;text-align:left;gap:.8rem!important;line-height:1.55!important;min-height:3.2rem;padding:.8rem!important;width:100%;box-sizing:border-box}.choice-letter{flex:0 0 1.8rem;display:grid;place-items:center;border:1px solid currentColor;border-radius:.35rem;min-height:1.8rem;font-weight:700}.scripted-choice span:last-child{flex:1;min-width:0;overflow-wrap:anywhere}.spoken-model{padding:.65rem .8rem;background:#f6edda;border-left:3px solid #977243}.fine-script{font-size:.9rem}
</style>

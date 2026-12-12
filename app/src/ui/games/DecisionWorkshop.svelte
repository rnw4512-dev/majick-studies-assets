<script lang="ts">
 import {recordWorkshop,type WorkshopReward} from '../../core/games/workshop-rewards'
 import WorkshopRewards from './WorkshopRewards.svelte'
 import WorkshopCompanion from './WorkshopCompanion.svelte'
 import {gradeDecision,adaptiveDecisions,type Decision} from '../../core/games/decision-engine'
 import type {Workspace} from '../../core/workspace'
 import type {LocalWorkspaceStore} from '../../core/local-workspace'
 let independent=$state(false),reward=$state<WorkshopReward|null>(null)
 let {bank,title,workspace,store,onWorkspace,onCorrect}:{bank:Decision[];title:string;workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void;onCorrect:(e:HTMLElement|undefined)=>void}=$props()
 function history(w:Workspace){const v=w.state.progress.manipulativePracticeV1;return Array.isArray(v)?v.filter((x):x is {id:string;correct:boolean}=>!!x&&typeof x==='object'&&!Array.isArray(x)&&typeof x.id==='string'&&typeof x.correct==='boolean'):[]}
 let ordered=$state<Decision[]>(adaptiveDecisions(bank,history(workspace),10))
 let cursor=$state(0),opened=$state<number[]>([]),choice=$state(''),checked=$state(false),busy=$state(false),score=$state(0),issue=$state(''),panel=$state<HTMLElement>()
 let q=$derived(ordered[cursor])
 let ready=$derived(!!q&&opened.length===(q.evidence?.length??0))
 let correct=$derived(!!q&&gradeDecision(q,choice))
 async function submit(){if(!q||!ready||busy||checked||!q.options.includes(choice))return;busy=true;issue='';const entry={id:q.id,correct};try{let earned:WorkshopReward|undefined;onWorkspace(await store.update(workspace.localRevision,s=>{earned=recordWorkshop(s,entry.id,correct,independent)}));reward=earned??null;checked=true;if(correct){score++;onCorrect(panel)}}catch{issue='Save failed; previous checkpoint protected.';const latest=await store.read().catch(()=>null);if(latest)onWorkspace(latest)}finally{busy=false}}
 function next(){cursor++;choice='';opened=[];checked=false;issue=''}
</script>
<article class="decision" bind:this={panel}><h3>{title}</h3><label><input type="checkbox" bind:checked={independent} disabled={busy||checked}/> Independent challenge — earn XP and fragment progress</label><WorkshopRewards {workspace} {reward}/><WorkshopCompanion {workspace} result={checked?correct:null}/>
{#if q}<p>{q.course} · Case {cursor+1}/{ordered.length} · {independent?'Independent challenge':'Guided practice'}</p><h4>{q.prompt}</h4>
{#if q.evidence?.length}<p>Open each evidence scroll before deciding.</p><div class="scrolls">{#each q.evidence as e,i}<button class="portal" aria-expanded={opened.includes(i)} disabled={opened.includes(i)||busy} onclick={()=>opened=[...opened,i]}>{opened.includes(i)?e:'✧ Reveal evidence '+(i+1)}</button>{/each}</div>{/if}
<div class="options">{#each q.options as option}<button class="portal" aria-pressed={choice===option} disabled={!ready||checked||busy} onclick={()=>choice=option}>{option}{#if checked&&option===q.answer} ✓{/if}</button>{/each}</div>
{#if checked}<div class="feedback" role="status"><strong>{correct?'✓ Correct':'✗ Review this decision'}</strong><p><strong>Recommended response:</strong> {q.answer}</p><p>{q.why}</p>{#if q.keyClue}<p>Key evidence: {q.keyClue}</p>{/if}{#if q.distractorRationales?.length===q.options.length}<details><summary>Review every answer choice</summary>{#each q.options as option,i}<p><b>{option}</b> — {q.distractorRationales?.[i]}</p>{/each}</details>{/if}</div><button class="portal" onclick={next}>Next case</button>{:else}<button class="portal" disabled={!ready||!choice||busy} onclick={submit}>{busy?'Saving…':'Submit decision'}</button>{/if}
{:else}<p role="status">Round complete: {score}/{ordered.length} correct.</p><button class="portal" onclick={()=>{ordered=adaptiveDecisions(bank,history(workspace),10);cursor=0;score=0;choice='';opened=[];checked=false}}>Replay</button>{/if}
{#if issue}<p role="alert">{issue}</p>{/if}<small>Game progress is saved separately from OA mastery. Independent challenges qualify for shared rewards.</small></article>
<style>.decision{display:grid;gap:.6rem;background:#271939;color:#fff0dc;border:1px solid #b399cd;border-radius:12px;padding:1rem}.decision h3,.decision h4,.decision p{margin:.15rem 0}.options,.scrolls{display:grid;gap:.4rem}.scrolls{grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))}.decision button{min-height:44px;white-space:normal;text-align:left}.decision button[aria-pressed=true]{outline:3px solid #e5c878}.feedback{background:#f8eedc;color:#302337;padding:.7rem;border-radius:8px}</style>

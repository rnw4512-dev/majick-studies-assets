<script lang="ts">
 import {gradeMatch,type MatchPack} from '../../core/games/matching-engine'
 import type {Workspace} from '../../core/workspace'
 import type {LocalWorkspaceStore} from '../../core/local-workspace'
 let {pack,workspace,store,onWorkspace,onCorrect}:{pack:MatchPack;workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void;onCorrect:(e:HTMLElement|undefined)=>void}=$props()
 let selected=$state(''),answers=$state<Record<string,string>>({}),busy=$state(false),issue=$state(''),panel=$state<HTMLElement>()
 let done=$derived(pack.items.every(i=>Object.hasOwn(answers,i.id)))
 let score=$derived(pack.items.filter(i=>gradeMatch(pack,i.id,answers[i.id]??'')).length)
 async function assign(target:string){const id=selected;if(!id||busy||Object.hasOwn(answers,id))return;busy=true;issue='';const correct=gradeMatch(pack,id,target);try{onWorkspace(await store.update(workspace.localRevision,s=>{const old=s.progress.manipulativePracticeV1;s.progress.manipulativePracticeV1=[...(Array.isArray(old)?old:[]),{id:pack.id+':'+id,correct}].slice(-2000)}));answers={...answers,[id]:target};selected='';if(correct)onCorrect(panel)}catch{issue='Save failed. Previous checkpoint protected.';const latest=await store.read().catch(()=>null);if(latest)onWorkspace(latest)}finally{busy=false}}
</script>
<article class="matching" bind:this={panel}><h3>{pack.title}</h3><p>{pack.course} · {Object.keys(answers).length}/{pack.items.length} matched · {score} correct</p>
<p>Choose a scenario, then its matching concept. You can also drag a scenario onto a concept.</p>
<div class="board"><div><h4>Scenario cards</h4>{#each pack.items as item}<button class="portal" aria-pressed={selected===item.id} draggable={!busy&&!Object.hasOwn(answers,item.id)} disabled={busy||Object.hasOwn(answers,item.id)} onclick={()=>selected=item.id} ondragstart={e=>{selected=item.id;e.dataTransfer?.setData('text/plain',item.id)}}>{item.label}{#if Object.hasOwn(answers,item.id)} {gradeMatch(pack,item.id,answers[item.id])?'✓':'✗'}{/if}</button>{/each}</div><div><h4>Concept gates</h4>{#each [...new Set(pack.targets.map(t=>t.group??''))] as group}{#if group}<h5>{group}</h5>{/if}{#each pack.targets.filter(t=>(t.group??'')===group) as target}<button class="portal" disabled={busy} onclick={()=>assign(target.id)} ondragover={e=>e.preventDefault()} ondrop={e=>{e.preventDefault();void assign(target.id)}}>{target.label}</button>{/each}{/each}</div></div>
{#if issue}<p role="alert">{issue}</p>{/if}
<div aria-live="polite">{#each pack.items.filter(i=>Object.hasOwn(answers,i.id)) as item}<p><strong>{gradeMatch(pack,item.id,answers[item.id])?'✓':'✗'} {item.label}</strong> — Correct concept: {pack.targets.find(t=>t.id===item.target)?.label}. {item.why}</p>{/each}</div>
{#if done}<button class="portal" onclick={()=>{answers={};selected=''}}>Replay round</button>{/if}
<small>Guided practice outcomes are saved; academic rewards are not duplicated.</small></article>
<style>.matching{background:#271939;color:#fff0dc;border:1px solid #b399cd;border-radius:12px;padding:1rem}.board{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:1rem}.board div{display:grid;gap:.4rem;align-content:start}.board button{min-height:44px;white-space:normal;text-align:left}.board button[aria-pressed=true]{outline:3px solid #e5c878}.matching p{margin:.5rem 0}</style>

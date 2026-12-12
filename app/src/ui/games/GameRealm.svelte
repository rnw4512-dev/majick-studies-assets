<script lang="ts">
 import {emitRoomReaction} from '../magic/room-reactions'
 import {tick} from 'svelte'
 import {icon,rewardIcons} from './game-art'
 import GameBanner from './GameBanner.svelte'
 import type {Workspace,WorkspaceState} from '../../core/workspace'
 import type {LocalWorkspaceStore} from '../../core/local-workspace'
 import {realmGames,type RealmId} from '../../core/games/realm-content'
 import {gamesFrom,startRealmGame} from '../../core/games/session'
 import GameCard from './GameCard.svelte'
 import ConstellationBoard from './ConstellationBoard.svelte'
 import DecisionWorkshop from './DecisionWorkshop.svelte'
 import {nextWorkshop} from '../../core/games/workshop-mastery'
 import {builtInCourses} from '../../core/games/builtin-courses'
 import MatchingWorkshop from './MatchingWorkshop.svelte'
 import TileWorkshop from './TileWorkshop.svelte'
 import OracleLens from '../d669/OracleLens.svelte'
 let {workspace,store,onWorkspace,onCorrect}:{workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void;onCorrect:(e:HTMLElement|undefined)=>void}=$props()
 let courseId=$state('D669')
 let course=$derived(builtInCourses.get(courseId)!)
 let recommendation=$derived(nextWorkshop(course,workspace.state.progress))
 let workshop=$state<'forge'|'pattern'|'pillars'|'rope'|'diagnosis'|'council'|null>(null)
 let selected=$state<RealmId>(),oracle=$state(false),busy=$state(false),issue=$state(''),serial=$state(0)
 let games=$derived(gamesFrom(workspace.state))
 let info=$derived(realmGames.find(g=>g.id===selected))
 async function open(id:RealmId,replay=false){
  if(busy)return
  busy=true;issue=''
  try{const old=games.rounds[id];if(!old||replay)onWorkspace(await store.update(workspace.localRevision,s=>startRealmGame(s,id)));emitRoomReaction('portal','games',Math.max(0,realmGames.findIndex(g=>g.id===id))%4);selected=id;serial++;await tick()}
  catch(e){const latest=await store.read().catch(()=>null);if(latest)onWorkspace(latest);issue=e instanceof Error?e.message:'Save failed.'}
  finally{busy=false}
 }
</script>
<section class="realm-room" aria-label="Game Realm activities">
 {#if issue}<p role="alert">{issue}</p>{/if}
 {#if workshop==='diagnosis'||workshop==='council'}
  {#key workshop}<DecisionWorkshop {workspace} {store} {onWorkspace} {onCorrect} bank={workshop==='diagnosis'?course.diagnosis:course.council} title={workshop==='diagnosis'?"The Learning Oracle":"The Intervention Council"}/>{/key}
  <button class="portal" onclick={()=>workshop=null}>Return to Game Realm</button>
 {:else if workshop==='pillars'||workshop==='rope'}
  {#key workshop}<MatchingWorkshop {workspace} {store} {onWorkspace} {onCorrect} pack={workshop==='pillars'?course.pillars:course.rope}/>{/key}
  <button class="portal" onclick={()=>workshop=null}>Return to Game Realm</button>
 {:else if workshop}
  {#key workshop}<TileWorkshop {workspace} {store} {onWorkspace} {onCorrect} activities={workshop==='forge'?course.forge:course.pattern} title={workshop==='forge'?"The Alchemist's Forge":"The Pattern Sanctum"}/>{/key}
  <button class="portal" onclick={()=>workshop=null}>Return to Game Realm</button>
 {:else if selected&&info}
  {#key serial}{#if selected==='memory-constellation'&&games.rounds[selected]?.board}<ConstellationBoard {workspace} {store} {onWorkspace} {onCorrect} onReplay={()=>open(info.id,true)} onFinish={()=>selected=undefined}/>{:else}<GameCard {workspace} {store} game={selected} title={info.title} scenes={info.scenes} {onWorkspace} {onCorrect} onFinish={()=>selected=undefined} onReplay={()=>open(info.id,true)}/>{/if}{/key}
  <button class="portal" onclick={()=>selected=undefined}>Save and return to Game Realm</button>
 {:else}
  <header class="realm-intro"><h2>Choose your trial</h2><label>Interactive activity course <select bind:value={courseId}>{#each [...builtInCourses.values()] as pack}<option value={pack.id}>{pack.id} · {pack.title}</option>{/each}</select></label><p>Guardian-powered practice · {Object.keys(games.mending).length} items awaiting mending</p></header>
  {#if recommendation}<article class="art-panel"><h3>Recommended guided quest</h3><p>{recommendation.title} · {recommendation.missed?recommendation.missed+' activities to repair':recommendation.unseen+' unseen activities'}</p><button class="portal" onclick={()=>workshop=recommendation!.id}>Start recommended game</button></article>{/if}
  <div class="realm-grid">{#each realmGames as g}<article class="art-panel"><GameBanner game={g.id} label={g.title} thumbnail/><h3><span aria-hidden="true">{g.symbol}</span> {g.title}</h3><p>{g.description}</p><p><img class="reward-icon" src={icon(rewardIcons.seal)} alt=""/> {workspace.state.rewards.receipts['game:seal:'+g.id]?'✓ Realm Seal earned':'Realm Seal available'} · {games.bests[g.id]?.score??0}% best</p><button class="portal" disabled={busy} onclick={()=>open(g.id,!games.rounds[g.id]||!!games.rounds[g.id]?.complete)}>{games.rounds[g.id]&&!games.rounds[g.id].complete?'Resume':'Play'} {g.title}</button></article>{/each}</div>
  <div class="realm-grid"><article class="art-panel"><h3>✧ The Alchemist's Forge</h3><p>Build meaningful words with movable runes.</p><button class="portal" onclick={()=>workshop='forge'}>Play Forge</button></article><article class="art-panel"><h3>✦ The Pattern Sanctum</h3><p>Arrange syllables and examine decoding patterns.</p><button class="portal" onclick={()=>workshop='pattern'}>Play Pattern Sanctum</button></article></div>
  <div class="realm-grid"><article class="art-panel"><h3>✧ The Pillars Chamber</h3><p>Sort classroom activities into literacy pillars.</p><button class="portal" onclick={()=>workshop='pillars'}>Play Pillars Chamber</button></article><article class="art-panel"><h3>✦ The Knowledge Weaver</h3><p>Connect classroom skills to Reading Rope strands.</p><button class="portal" onclick={()=>workshop='rope'}>Play Knowledge Weaver</button></article></div>
  <div class="realm-grid"><article class="art-panel"><h3>✧ The Learning Oracle</h3><p>Diagnose learning needs from professional scenarios.</p><button class="portal" onclick={()=>workshop='diagnosis'}>Play Learning Oracle</button></article><article class="art-panel"><h3>✦ The Intervention Council</h3><p>Reveal evidence and select targeted responses.</p><button class="portal" onclick={()=>workshop='council'}>Play Intervention Council</button></article><article class="art-panel"><h3>☾ The Scholar's Trial</h3><p>Use the existing weighted, timed assessment and saved exam session.</p><a class="portal" href="#/trials">Open Exam Day</a></article></div>
  <button class="portal" aria-expanded={oracle} onclick={()=>oracle=!oracle}>{oracle?'Hide':'Open'} Oracle Lens</button>
  {#if oracle}<OracleLens {workspace} {store} {onWorkspace} {onCorrect}/>{/if}
  <p><a class="portal" href="#/study/story">The Whispering Library</a></p>
 {/if}
</section>
<style>.realm-room{color:#fff0dc;display:grid;gap:.5rem}.realm-room h2,.realm-room h3,.realm-room p{margin:.25rem 0}.realm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:.65rem}.realm-grid article{background:linear-gradient(145deg,#35214e,#22172f);border:1px solid #b399cd;border-radius:12px;padding:.8rem}.realm-grid h3{color:#ffe1a2}.realm-grid h3 span{font-size:1.5rem;text-shadow:0 0 12px #d8b2ff}.realm-grid p{font-size:.88rem}</style>

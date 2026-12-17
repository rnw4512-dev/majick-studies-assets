<script lang="ts">
  import { favoriteItem, CARE_CATALOG } from './core/guardian-care'
  import type { WorkspaceState } from './core/workspace'
  // The toy each Guardian bats in the Sanctuary painting: its favorite when owned, otherwise the starter ribbon.
  const habitatToys = (st: WorkspaceState) => Object.fromEntries(Object.keys(st.guardians).map(id => { const f = favoriteItem(st, id); return [id, f.owned ? CARE_CATALOG.find(i => i.id === f.id)?.icon ?? '〰' : '〰'] }))
  import { LOCAL_DB } from './core/local-workspace'
  import RewardLedger from './ui/magic/RewardLedger.svelte'
  import { onMount, tick, untrack } from 'svelte'
  import Sanctuary from './ui/Sanctuary.svelte'
  import SchoolAudio from './ui/magic/SchoolAudio.svelte'
  import { committedReactions, emitRoomReaction, type RoomReaction, ReactionQueue } from './ui/magic/room-reactions'
  import {guardianView} from './core/sanctuary'
  import {readFurniture,moveFurniture} from './core/sanctuary-furniture'
  import {arrange} from './ui/magic/furniture-arrange.svelte'
  import RoomScene from './ui/magic/RoomScene.svelte'
  import { installMagic } from './ui/magic/interaction'
  import { rooms, roomFromHash, roomLink, type RoomId } from './core/router'
  import RoomIcon from './ui/RoomIcon.svelte'
  import RoomNavigation from './ui/RoomNavigation.svelte'
  import LegacyBackupReview from './ui/LegacyBackupReview.svelte'
  import BackupPanel from './ui/BackupPanel.svelte'
  import { BackupVault } from './core/backup-vault'
  import BackupPreview from './ui/BackupPreview.svelte'
  import LegacyImportPreview from './ui/LegacyImportPreview.svelte'
  import StorageCheck from './ui/StorageCheck.svelte'
  import WhisperingLibrary from './ui/d669/WhisperingLibrary.svelte'
  import GameRealm from './ui/games/GameRealm.svelte'
  import LearningObservatory from './ui/d669/LearningObservatory.svelte'
  import ScholarsGrimoire from './ui/oracle/ScholarsGrimoire.svelte'
  import ExamDay from './ui/d669/ExamDay.svelte'
  import AtelierRoom from './ui/vault/AtelierRoom.svelte'
  import FocusTools from './ui/focus/FocusTools.svelte'
  import D670Study from './ui/D670Study.svelte'
  import D670PA from './ui/D670PA.svelte'
  import { avatarLook, hasSavedLook } from './core/avatar'
  let studyCourse=$state<'D669'|'D670'>('D669')
  import D669Study from './ui/d669/D669Study.svelte'
  import { IndexedWorkspaceBackend, LocalWorkspaceStore } from './core/local-workspace'
  import type { Workspace } from './core/workspace'
  import PortalArrow from './ui/PortalArrow.svelte'
  let current = $state<RoomId>(roomFromHash(window.location.hash))
  const owner = 'aetheria-local-scholar'
  const vault = new BackupVault(window.indexedDB, owner)
  let paView = $state(window.location.hash === '#/trials/pa')
  let storyView = $state(window.location.hash === '#/study/story')
  let archive = $state(window.location.hash === '#/archive')
  const exportKey = 'aetheria-local-scholar-last-export'
  function readExport() { try { return localStorage.getItem(exportKey) } catch { return null } }
  let lastExport = $state(readExport())
  function recordExport(at: string) { lastExport = at; try { localStorage.setItem(exportKey, at) } catch { /* reminder remains available this session */ } }
  let checkingStorage = $state(window.location.hash === '#/storage-check')
  let checkingBackup = $state(window.location.hash === '#/backup-preview')
  let checkingImport = $state(window.location.hash === '#/import-preview')
  let workspace = $state.raw<Workspace>()
  let migrationNotice = $state('')
  let studyStore = $state.raw<LocalWorkspaceStore>()
  let studyError = $state('')
  let studying = $derived(!archive && !checkingBackup && !checkingStorage && !checkingImport && (current === 'study' || current === 'learn'))
  let showBack = $derived(current !== 'home' || archive || checkingStorage || checkingBackup || checkingImport)
  let replacingEntry = false
  let activePanel = $state<{back: () => boolean}>()
  function goBack() {
    menuOpen = false
    if (activePanel?.back()) return
    // Only traverse entries created by this app. A fresh deep link may follow an external site.
    if (history.state?.aetheriaPrevious) history.back()
    else {
      replacingEntry = true
      location.replace(roomLink(storyView ? 'study' : 'home'))
    }
  }
  let heading = $state<HTMLHeadingElement>()
  let rewardCue = $state(0)
  // the scholar stands in every room once a look has been saved in the wardrobe
  let scholarLook = $derived(workspace && hasSavedLook(workspace.state) ? avatarLook(workspace.state) : null)
  const reactionQueue=new ReactionQueue()
  let roomReaction=$state<RoomReaction>()
  let reactionTimer:ReturnType<typeof setTimeout>|undefined
  function clearActiveReaction(){clearTimeout(reactionTimer);roomReaction=undefined}
  function playReaction(reaction:RoomReaction){clearActiveReaction();if(reduced||document.hidden)return;roomReaction=reaction;reactionTimer=setTimeout(()=>{if(roomReaction?.id===reaction.id)roomReaction=undefined},1400)}
  function visibleRoom(){return archive||checkingStorage||checkingBackup||checkingImport||storyView?undefined:current}
  function receiveReaction(event:Event){const detail=(event as CustomEvent<Omit<RoomReaction,'id'>>).detail;if(!detail||reduced||document.hidden)return;const reaction=reactionQueue.offer(detail,visibleRoom());if(reaction)playReaction(reaction)}
  function commitWorkspace(next:Workspace){const prior=workspace;workspace=next;if(!prior||next.localRevision!==prior.localRevision+1)return;const changes=committedReactions(prior,next);if(changes.evolved)emitRoomReaction('evolve','sanctuary');if(changes.seal){emitRoomReaction('victory','games');emitRoomReaction('trial','trials')}if(changes.test)emitRoomReaction('trial','trials')}
  // Dragging furniture in the Sanctuary picture saves the piece's new spot (decorative only; no rewards change).
  let furnitureSaving=false
  async function moveFurniturePiece(key:string,u:number,v:number){if(!workspace||!studyStore||furnitureSaving)return;furnitureSaving=true;try{commitWorkspace(await studyStore.update(workspace.localRevision,s=>moveFurniture(s,key,u,v)))}catch{/* the panel shows the current spot; a failed save leaves it where it was */}finally{furnitureSaving=false}}
  $effect(()=>{if(reduced){reactionQueue.clear();clearActiveReaction()}})
  const motionKey='aetheria-motion-preference'
  type Motion='device'|'on'|'reduced'
  function readMotion():Motion{try{const v=localStorage.getItem(motionKey);return v==='on'||v==='reduced'?v:'device'}catch{return 'device'}}
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  let motion=$state<Motion>(readMotion()),deviceReduced=$state(media.matches)
  let reduced=$derived(motion==='reduced'||(motion==='device'&&deviceReduced))
  let motionLabel=$derived(motion==='on'?'Motion on':motion==='reduced'?'Reduced motion':'Motion: device setting ('+(deviceReduced?'reduced':'on')+')')
  function cycleMotion(){motion=motion==='device'?'on':motion==='on'?'reduced':'device';try{localStorage.setItem(motionKey,motion)}catch{}}
  let menuOpen = $state(false)
  let school: HTMLDivElement
  let magic: ReturnType<typeof installMagic> | undefined
  $effect(() => { reduced; motion; magic?.update() })
  async function openStudyWorkspace() {
    if (studyStore) return
    studyError = ''
    try {
      studyStore = new LocalWorkspaceStore(new IndexedWorkspaceBackend(window.indexedDB), 'aetheria-local-scholar')
      workspace = await studyStore.initialize(text=>vault.retain(text))
      migrationNotice = studyStore.migrationNotice
    } catch {
      studyStore = undefined
      studyError = 'Could not open your new study workspace. Check that browser storage is available, then retry.'
    }
  }
  // Home shows Bramble's Reward Ledger only for an existing save: a first visit never creates browser storage.
  $effect(() => { if (current === 'home' && !workspace) untrack(() => void (async () => { try { const names = (await indexedDB.databases?.())?.map(d => d.name) ?? []; if (names.includes(LOCAL_DB) && current === 'home') await openStudyWorkspace() } catch { /* no ledger without a readable save */ } })()) })
  $effect(() => { if (studying || archive || (current === 'sanctuary' || current === 'observatory' || current === 'games' || current === 'trials' || current === 'atelier' || current === 'journal')) untrack(() => void openStudyWorkspace()) })
  let room = $derived(rooms.find(item => item.id === current) ?? rooms[0])
  onMount(() => {
    const syncMotion=()=>deviceReduced=media.matches
    media.addEventListener('change',syncMotion)
    magic = installMagic(school)
    function markEntry(hasPrevious: boolean) {
      if (history.state?.aetheriaPrevious === undefined)
        history.replaceState({...history.state, aetheriaPrevious: hasPrevious}, '')
    }
    markEntry(false)
    const update = async () => {
      markEntry(!replacingEntry)
      replacingEntry = false
      const next = roomFromHash(window.location.hash)
      const nextStory = window.location.hash === '#/study/story'
      const nextPA = window.location.hash === '#/trials/pa'
      const nextArchive = window.location.hash === '#/archive'
      const check = window.location.hash === '#/storage-check'
      const backup = window.location.hash === '#/backup-preview'
      const importing = window.location.hash === '#/import-preview'
      if (nextPA === paView && nextStory === storyView && nextArchive === archive && next === current && check === checkingStorage && backup === checkingBackup && importing === checkingImport) return
      menuOpen = false
      paView = nextPA
      storyView = nextStory
      archive = nextArchive
      checkingBackup = backup
      checkingImport = importing
      checkingStorage = check
      if (next !== 'sanctuary') arrange.on = false
      current = next
      clearActiveReaction()
      const entered=visibleRoom();if(entered&&!reduced&&!document.hidden){const pending=reactionQueue.take(entered);if(pending)playReaction(pending)}
      await tick()
      heading?.focus()
      if (!nextArchive && !check && !backup && !importing) magic?.poof(heading)
    }
    window.addEventListener('hashchange', update)
    window.addEventListener('aetheria-room-reaction',receiveReaction)
    const visibility=()=>{if(document.hidden)clearActiveReaction()};document.addEventListener('visibilitychange',visibility)
    return () => { clearActiveReaction();reactionQueue.clear();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('hashchange', update);window.removeEventListener('aetheria-room-reaction',receiveReaction); media.removeEventListener('change',syncMotion); magic?.destroy() }
  })
</script>
<div class="school" class:still={reduced} data-motion={motion} bind:this={school}>
  <RoomScene room={archive || checkingStorage || checkingBackup || checkingImport ? 'utility' : current}/>
  <a class="skip" href="#main-heading" onclick={(event) => {event.preventDefault(); heading?.focus()}}>Skip to room content</a>
  <header class="masthead">
    {#if showBack}
      <button class="seal room-back" aria-label="Back" title="Back" onclick={goBack}>
        <span aria-hidden="true">←</span>Back
      </button>
    {/if}
    <a class="brand" href={roomLink('home')}>{#if !showBack}<span class="seal" aria-hidden="true">☾</span>{/if}<span>Aetheria<small>Moonlit Collegium</small></span></a>
    {#if workspace}<span class="preview-label" aria-label="Study rewards">{workspace.state.rewards.xp} XP · {workspace.state.rewards.crystals} {workspace.state.rewards.crystals === 1 ? 'crystal' : 'crystals'}</span>
    {:else}<span class="preview-label">Foundation preview</span>{/if}
    <a class="portal" href="#/archive">Scholar’s Archive</a>
    <button class="motion-toggle motion-preference" aria-label={motionLabel} title="Cycle device setting, motion on, reduced motion" onclick={cycleMotion}><span>{motionLabel}</span></button>
    <button class="nav-toggle" aria-label="School rooms" aria-expanded={menuOpen} aria-controls="room-links" onclick={() => menuOpen = !menuOpen}>Rooms <span aria-hidden="true">{menuOpen ? '−' : '+'}</span></button>
  </header>
  <div class="school-layout">
    <RoomNavigation current={archive || checkingStorage || checkingBackup || checkingImport ? null : current} expanded={menuOpen} onSelect={() => menuOpen = false}/>
    <main id="main-content">
      {#if archive}
        <header class="room-heading utility-heading"><h1 id="main-heading" tabindex="-1" bind:this={heading}>Scholar’s Archive</h1><p>Real D669 progress on this device. Export after studying and keep the file somewhere safe.</p></header>
        {#if workspace && studyStore}<BackupPanel store={studyStore} {owner} retain={text => vault.retain(text)} loadRecovery={() => vault.latest()} {lastExport} onExport={recordExport} onRestore={next => workspace = next}/><LegacyBackupReview store={studyStore} {owner} retain={text=>vault.retain(text)} onRestore={next=>workspace=next}/>
        {:else if studyError}<p role="alert">{studyError}</p><button class="portal" onclick={openStudyWorkspace}>Retry</button>
        {:else}<p role="status">Opening your study workspace…</p>{/if}
      {:else if checkingBackup || checkingStorage || checkingImport}
        <header class="room-heading utility-heading">
          <h1 id="main-heading" tabindex="-1" bind:this={heading}>{checkingImport ? 'Legacy import practice' : checkingBackup ? 'Scholar’s Archive' : 'Storage safety check'}</h1>
          <p>{checkingImport ? 'Compare sample saves and review their balances.' : checkingBackup ? 'Backup and recovery practice.' : 'Metadata-only diagnostic for the parallel rebuild.'}</p>
        </header>
        {#if checkingImport}<LegacyImportPreview/>{:else if checkingBackup}<BackupPreview/>{:else}<StorageCheck/>{/if}
      {:else}
        {#if paView}<header class="room-heading utility-heading story-heading"><h1 id="main-heading" tabindex="-1" bind:this={heading}>D670 · Performance Assessment</h1></header>
        {:else if storyView}<header class="room-heading utility-heading story-heading"><h1 id="main-heading" tabindex="-1" bind:this={heading}>The Whispering Library</h1></header>
        {:else}<section class="room-stage" class:home-stage={current === 'home'} aria-labelledby="main-heading">
          <RoomScene room={current} portrait={true} scholar={scholarLook} cheer={rewardCue} guardians={current==='sanctuary'&&workspace?Object.entries(workspace.state.guardians).map(([id,p])=>guardianView(id,p)):[]} toys={current==='sanctuary'&&workspace?habitatToys(workspace.state):{}} furniture={current==='sanctuary'&&workspace?readFurniture(workspace.state):[]} onFurnitureMove={moveFurniturePiece} reaction={roomReaction?.room===current?roomReaction:undefined}/>
          <header class="scene-plaque">
            <h1 id="main-heading" tabindex="-1" bind:this={heading}>{room.name}</h1>
            {#if current === 'home'}<p>Welcome home, Scholar. Your lessons await.</p>{/if}
          </header>
        </section>{/if}
        {#if storyView}
          {#if workspace && studyStore}<WhisperingLibrary {workspace} store={studyStore} onWorkspace={commitWorkspace} onCorrect={element=>{magic?.poof(element);rewardCue++}}/>{:else if studyError}<p role="alert">{studyError}</p><button class="portal" onclick={openStudyWorkspace}>Retry</button>{:else}<p role="status">Opening the Whispering Library…</p>{/if}
        {:else if current === 'home'}
          {#if workspace}<RewardLedger state={workspace.state}/>{/if}
          <section class="welcome-copy" aria-label="Welcome to Aetheria">
            <p>Bring over your old-app progress in Scholar’s Archive, or begin studying here. Your original application remains untouched.</p>
            <a class="portal" href={roomLink('learn')}>Explore Learning Lab <PortalArrow/></a>
            <a class="portal" href="#/trials/pa">D670 PA rehearsal <PortalArrow/></a>
          </section>
          <section aria-labelledby="rooms-heading"><h2 id="rooms-heading" class="section-heading">Explore the Collegium</h2>
            <div class="room-grid">{#each rooms.slice(1) as item}<a class="room-card" href={roomLink(item.id)}><RoomIcon room={item.id}/><span><strong>{item.name}</strong><small>{item.description}</small></span><PortalArrow/></a>{/each}</div>
          </section>
        {:else if current === 'sanctuary'}
          {#if workspace && studyStore}<Sanctuary {workspace} store={studyStore} onWorkspace={commitWorkspace}/>{:else if studyError}<p role="alert">{studyError}</p><button class="portal" onclick={openStudyWorkspace}>Retry</button>{:else}<p role="status">Opening your Sanctuary…</p>{/if}
        {:else if current === 'games'}
          {#if workspace && studyStore}<GameRealm bind:this={activePanel} {workspace} store={studyStore} onWorkspace={commitWorkspace} onCorrect={element=>{magic?.poof(element);rewardCue++}}/>{:else if studyError}<p role="alert">{studyError}</p><button class="portal" onclick={openStudyWorkspace}>Retry</button>{:else}<p role="status">Opening Game Realm…</p>{/if}
        {:else if current === 'observatory'}
          {#if workspace && studyStore}<LearningObservatory {workspace} store={studyStore} onWorkspace={commitWorkspace}/>{:else if studyError}<p role="alert">{studyError}</p><button class="portal" onclick={openStudyWorkspace}>Retry</button>{:else}<p role="status">Opening your Learning Observatory…</p>{/if}
        {:else if current === 'trials'}
          {#if workspace && studyStore}{#if paView}<a class="portal" href="#/trials">Back to Exam Day</a><D670PA {workspace} store={studyStore} onWorkspace={commitWorkspace}/>{:else}<a class="portal" href="#/trials/pa">D670 PA rehearsal <PortalArrow/></a><ExamDay {workspace} store={studyStore} onWorkspace={commitWorkspace}/>{/if}{:else if studyError}<p role="alert">{studyError}</p><button class="portal" onclick={openStudyWorkspace}>Retry</button>{:else}<p role="status">Opening Exam Day…</p>{/if}
        {:else if current === 'journal'}
          {#if workspace && studyStore}<ScholarsGrimoire {workspace} store={studyStore} onWorkspace={commitWorkspace}/><FocusTools {workspace} store={studyStore} onWorkspace={commitWorkspace}/>{:else if studyError}<p role="alert">{studyError}</p><button class="portal" onclick={openStudyWorkspace}>Retry</button>{:else}<p role="status">Opening Focus Tools…</p>{/if}
        {:else if current === 'atelier'}
          {#if workspace && studyStore}<AtelierRoom bind:this={activePanel} {workspace} store={studyStore} onWorkspace={commitWorkspace} onCorrect={element=>{magic?.poof(element);rewardCue++}}/>{:else if studyError}<p role="alert">{studyError}</p><button class="portal" onclick={openStudyWorkspace}>Retry</button>{:else}<p role="status">Opening the Enchanted Atelier…</p>{/if}
        {:else if studying}
          {#if workspace && studyStore}
            <div class="d669-glass d669-controls course-pick"><label>Study course<select bind:value={studyCourse}><option value="D670">D670 — Elementary Literacy Methods</option><option value="D669">D669 — Early Literacy Methods (completed)</option></select></label></div>
            {#if studyCourse==='D670'}<D670Study {workspace} store={studyStore} onWorkspace={commitWorkspace}/>{:else}<D669Study bind:this={activePanel} workspace={workspace} store={studyStore} lab={current === 'learn'} onWorkspace={commitWorkspace} onCorrect={element => { magic?.poof(element); rewardCue++ }}/>{/if}
          {:else if studyError}
            <section class="room-intro"><p role="alert">{studyError}</p><button class="portal" onclick={openStudyWorkspace}>Retry</button></section>
          {:else}
            <p class="room-intro" role="status">Opening the D669 study workspace…</p>
          {/if}
        {:else}
          <section class="room-intro"  aria-labelledby="stage-heading"><h2 id="stage-heading">Room foundation</h2><p>{room.description} The learning activities and saved progression have not yet been migrated.</p><a class="portal" href={roomLink('home')}>Return to Collegium <PortalArrow/></a></section>
        {/if}
      {/if}
      <SchoolAudio room={current} {rewardCue}/>
      {#if migrationNotice}<aside class="notice" role="status">{migrationNotice}</aside>{/if}
      <aside class="notice"><strong>Your existing learning is protected.</strong> D669 study saves to the new workspace on this device. Legacy progress remains in the original application. <a href="#/archive">Export your progress after studying</a>. <a href="#/storage-check">Storage safety check</a>. <a href="#/backup-preview">Backup practice</a>. <a href="#/import-preview">Legacy import practice</a>. <a href="https://rnw4512-dev.github.io/majick-studies-assets/current-site/">Open the existing application</a>. <a href={import.meta.env.BASE_URL + 'assets/scenes/ASSET_RECORD.md'}>Scene artwork credits</a>. <a href={import.meta.env.BASE_URL + 'assets/room-icons/CREDITS.md'}>Room icon credits</a>.</aside>
    </main>
  </div>
</div>

<style>
  .room-back {
    flex: none;
    width: 46px;
    height: 46px;
    align-content: center;
    padding: 0;
    color: var(--gold);
    font: 600 12px/1.1 system-ui;
    cursor: pointer;
  }
  .room-back span { font-size: 20px; line-height: .9 }
  .room-back:hover { background: #654d75 }
  .story-heading{margin:0;padding:.25rem 0}.story-heading h1{font-size:clamp(1.25rem,2.4vw,1.8rem);margin:0;color:#ffe1a2}:global(main:has(.realm-room .game-card) .room-stage){height:auto;min-height:0;aspect-ratio:auto}:global(main:has(.realm-room .game-card) .room-stage .scene-portrait),:global(main:has(.realm-room .game-card) .room-stage .ambient-scene){display:none}:global(main:has(.realm-room .game-card) .scene-plaque){position:static;padding:.25rem}:global(main:has(.realm-room .game-card) .scene-plaque h1){font-size:1.35rem;margin:0}.course-pick{margin-block:.5rem 0;padding-block:.6rem}.course-pick select{width:100%;min-height:44px;border:1px solid #d9b876;border-radius:.5rem;padding:.45rem;color:#fff1dc;background:#271738;font:inherit}</style>


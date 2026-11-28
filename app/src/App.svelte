<script lang="ts">
  import { onMount, tick, untrack } from 'svelte'
  import RoomScene from './ui/magic/RoomScene.svelte'
  import { installMagic } from './ui/magic/interaction'
  import { rooms, roomFromHash, roomLink, type RoomId } from './core/router'
  import RoomIcon from './ui/RoomIcon.svelte'
  import RoomNavigation from './ui/RoomNavigation.svelte'
  import BackupPreview from './ui/BackupPreview.svelte'
  import LegacyImportPreview from './ui/LegacyImportPreview.svelte'
  import StorageCheck from './ui/StorageCheck.svelte'
  import D669Study from './ui/d669/D669Study.svelte'
  import { IndexedWorkspaceBackend, LocalWorkspaceStore } from './core/local-workspace'
  import type { Workspace } from './core/workspace'
  import PortalArrow from './ui/PortalArrow.svelte'
  let current = $state<RoomId>(roomFromHash(window.location.hash))
  let checkingStorage = $state(window.location.hash === '#/storage-check')
  let checkingBackup = $state(window.location.hash === '#/backup-preview')
  let checkingImport = $state(window.location.hash === '#/import-preview')
  let workspace = $state.raw<Workspace>()
  let studyStore = $state.raw<LocalWorkspaceStore>()
  let studyError = $state('')
  let studying = $derived(!checkingBackup && !checkingStorage && !checkingImport && (current === 'study' || current === 'learn'))
  let heading = $state<HTMLHeadingElement>()
  let motion = $state(true)
  let menuOpen = $state(false)
  let school: HTMLDivElement
  let magic: ReturnType<typeof installMagic> | undefined
  $effect(() => { motion; magic?.update() })
  async function openStudyWorkspace() {
    if (studyStore) return
    studyError = ''
    try {
      studyStore = new LocalWorkspaceStore(new IndexedWorkspaceBackend(window.indexedDB), 'aetheria-local-scholar')
      workspace = await studyStore.initialize()
    } catch {
      studyStore = undefined
      studyError = 'Could not open your new study workspace. Check that browser storage is available, then retry.'
    }
  }
  $effect(() => { if (studying) untrack(() => void openStudyWorkspace()) })
  let room = $derived(rooms.find(item => item.id === current) ?? rooms[0])
  onMount(() => {
    magic = installMagic(school)
    const update = async () => {
      const next = roomFromHash(window.location.hash)
      const check = window.location.hash === '#/storage-check'
      const backup = window.location.hash === '#/backup-preview'
      const importing = window.location.hash === '#/import-preview'
      if (next === current && check === checkingStorage && backup === checkingBackup && importing === checkingImport) return
      menuOpen = false
      checkingBackup = backup
      checkingImport = importing
      checkingStorage = check
      current = next
      await tick()
      heading?.focus()
      if (!check && !backup && !importing) magic?.poof(heading)
    }
    window.addEventListener('hashchange', update)
    return () => { window.removeEventListener('hashchange', update); magic?.destroy() }
  })
</script>
<div class="school" class:still={!motion} bind:this={school}>
  <RoomScene room={checkingStorage || checkingBackup || checkingImport ? 'utility' : current}/>
  <a class="skip" href="#main-heading" onclick={(event) => {event.preventDefault(); heading?.focus()}}>Skip to room content</a>
  <header class="masthead">
    <a class="brand" href={roomLink('home')}><span class="seal" aria-hidden="true">☾</span><span>Aetheria<small>Moonlit Collegium</small></span></a>
    {#if workspace}<span class="preview-label" aria-label="Study rewards">{workspace.state.rewards.xp} XP · {workspace.state.rewards.crystals} {workspace.state.rewards.crystals === 1 ? 'crystal' : 'crystals'}</span>
    {:else}<span class="preview-label">Foundation preview</span>{/if}
    <button class="motion-toggle" aria-label={'Reduce motion: ' + (motion ? 'Off' : 'On')} aria-pressed={!motion} onclick={() => motion = !motion}><span aria-hidden="true" class="motion-long">Reduce motion: {motion ? 'Off' : 'On'}</span><span aria-hidden="true" class="motion-short">Motion {motion ? 'on' : 'off'}</span></button>
    <button class="nav-toggle" aria-label="School rooms" aria-expanded={menuOpen} aria-controls="room-links" onclick={() => menuOpen = !menuOpen}>Rooms <span aria-hidden="true">{menuOpen ? '−' : '+'}</span></button>
  </header>
  <div class="school-layout">
    <RoomNavigation current={checkingStorage || checkingBackup || checkingImport ? null : current} expanded={menuOpen} onSelect={() => menuOpen = false}/>
    <main id="main-content">
      {#if checkingBackup || checkingStorage || checkingImport}
        <header class="room-heading utility-heading">
          <h1 id="main-heading" tabindex="-1" bind:this={heading}>{checkingImport ? 'Legacy import practice' : checkingBackup ? 'Scholar’s Archive' : 'Storage safety check'}</h1>
          <p>{checkingImport ? 'Compare sample saves and review their balances.' : checkingBackup ? 'Backup and recovery practice.' : 'Metadata-only diagnostic for the parallel rebuild.'}</p>
        </header>
        {#if checkingImport}<LegacyImportPreview/>{:else if checkingBackup}<BackupPreview/>{:else}<StorageCheck/>{/if}
      {:else}
        <section class="room-stage" class:home-stage={current === 'home'} class:d669-room-stage={studying} aria-labelledby="main-heading">
          <RoomScene room={current} portrait={true}/>
          <header class="scene-plaque">
            <h1 id="main-heading" tabindex="-1" bind:this={heading}>{room.name}</h1>
            {#if current === 'home'}<p>Welcome home, Scholar. Your lessons await.</p>{/if}
          </header>
        </section>
        {#if current === 'home'}
          <section class="welcome-copy" aria-label="Welcome to Aetheria">
            <p>Your courses, rewards and Guardians remain in the original application until migration is tested.</p>
            <a class="portal" href={roomLink('learn')}>Explore Learning Lab <PortalArrow/></a>
          </section>
          <section aria-labelledby="rooms-heading"><h2 id="rooms-heading" class="section-heading">Explore the Collegium</h2>
            <div class="room-grid">{#each rooms.slice(1) as item}<a class="room-card" href={roomLink(item.id)}><RoomIcon room={item.id}/><span><strong>{item.name}</strong><small>{item.description}</small></span><PortalArrow/></a>{/each}</div>
          </section>
        {:else if studying}
          {#if workspace && studyStore}
            <D669Study workspace={workspace} store={studyStore} lab={current === 'learn'} onWorkspace={next => workspace = next} onCorrect={element => magic?.poof(element)}/>
          {:else if studyError}
            <section class="room-intro"><p role="alert">{studyError}</p><button class="portal" onclick={openStudyWorkspace}>Retry</button></section>
          {:else}
            <p class="room-intro" role="status">Opening the D669 study workspace…</p>
          {/if}
        {:else}
          <section class="room-intro"  aria-labelledby="stage-heading"><h2 id="stage-heading">Room foundation</h2><p>{room.description} The learning activities and saved progression have not yet been migrated.</p><a class="portal" href={roomLink('home')}>Return to Collegium <PortalArrow/></a></section>
        {/if}
      {/if}
      <aside class="notice"><strong>Your existing learning is protected.</strong> D669 study saves to the new workspace on this device. Legacy progress remains in the original application. <a href="#/storage-check">Storage safety check</a>. <a href="#/backup-preview">Backup practice</a>. <a href="#/import-preview">Legacy import practice</a>. <a href="https://rnw4512-dev.github.io/majick-studies-assets/current-site/">Open the existing application</a>. <a href={import.meta.env.BASE_URL + 'assets/scenes/ASSET_RECORD.md'}>Scene artwork credits</a>. <a href={import.meta.env.BASE_URL + 'assets/room-icons/CREDITS.md'}>Room icon credits</a>.</aside>
    </main>
  </div>
</div>

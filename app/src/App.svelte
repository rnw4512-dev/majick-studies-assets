<script lang="ts">
  import { favoriteItem, CARE_CATALOG } from './core/guardian-care'
  import type { WorkspaceState } from './core/workspace'
  import { wardrobeView, readTreasury } from './core/treasury'
  import { isNewScholar, firstSteps, openCreatorNext } from './core/first-steps'
  import { openAvatarNext as openAtelierAvatarNext } from './core/pet-market'
  // The toy each Guardian bats in the Sanctuary painting: its favorite when owned, otherwise the starter ribbon.
  const habitatToys = (st: WorkspaceState) =>
    Object.fromEntries(
      Object.keys(st.guardians).map(id => {
        const f = favoriteItem(st, id)
        return [id, f.owned ? (CARE_CATALOG.find(i => i.id === f.id)?.icon ?? '〰') : '〰']
      }),
    )
  import { LOCAL_DB } from './core/local-workspace'
  import RewardLedger from './ui/magic/RewardLedger.svelte'
  import { onMount, tick, untrack } from 'svelte'
  import SchoolAudio from './ui/magic/SchoolAudio.svelte'
  import { committedReactions, emitRoomReaction, type RoomReaction, ReactionQueue } from './ui/magic/room-reactions'
  import { guardianView } from './core/sanctuary'
  import { readFurniture, moveFurniture } from './core/sanctuary-furniture'
  import { arrange } from './ui/magic/furniture-arrange.svelte'
  import RoomScene from './ui/magic/RoomScene.svelte'
  import { installMagic } from './ui/magic/interaction'
  import {
    rooms,
    routeFromHash,
    roomLink,
    sameRoute,
    isUtility,
    isFocused,
    subPageFor,
    type Route,
  } from './core/router'
  import { panelFor, utilityPageFor, loadPanel, type PanelInstance } from './ui/rooms/panels'
  import RoomIcon from './ui/RoomIcon.svelte'
  import RoomNavigation from './ui/RoomNavigation.svelte'
  import { BackupVault } from './core/backup-vault'
  import { avatarLook, avatarName, hasSavedLook } from './core/avatar'
  import { IndexedWorkspaceBackend, LocalWorkspaceStore } from './core/local-workspace'
  import type { Workspace } from './core/workspace'
  import PortalArrow from './ui/PortalArrow.svelte'
  // Everything the page shows follows from the route; see core/router.ts for the table.
  let route = $state<Route>(routeFromHash(window.location.hash))
  let current = $derived(route.room)
  let page = $derived(subPageFor(route))
  let panel = $derived(panelFor(route))
  let utility = $derived(isUtility(route))
  let utilityPage = $derived(utilityPageFor(route))
  const owner = 'aetheria-local-scholar'
  const vault = new BackupVault(window.indexedDB, owner)
  const exportKey = 'aetheria-local-scholar-last-export'
  function readExport() {
    try {
      return localStorage.getItem(exportKey)
    } catch {
      return null
    }
  }
  let lastExport = $state(readExport())
  function recordExport(at: string) {
    lastExport = at
    try {
      localStorage.setItem(exportKey, at)
    } catch {
      /* reminder remains available this session */
    }
  }
  let workspace = $state.raw<Workspace>()
  let migrationNotice = $state('')
  let studyStore = $state.raw<LocalWorkspaceStore>()
  let studyError = $state('')
  let showBack = $derived(current !== 'home' || route.view !== 'room')
  let replacingEntry = false
  let activePanel = $state<PanelInstance>()
  function goBack() {
    menuOpen = false
    if (activePanel?.back?.()) return
    // Only traverse entries created by this app. A fresh deep link may follow an external site.
    if (history.state?.aetheriaPrevious) history.back()
    else {
      replacingEntry = true
      location.replace(roomLink(isFocused(route) ? route.room : 'home'))
    }
  }
  let heading = $state<HTMLHeadingElement>()
  let rewardCue = $state(0)
  // the scholar stands in every room once a look has been saved in the wardrobe
  let scholarLook = $derived(workspace && hasSavedLook(workspace.state) ? avatarLook(workspace.state) : null)
  const reactionQueue = new ReactionQueue()
  let roomReaction = $state<RoomReaction>()
  let reactionTimer: ReturnType<typeof setTimeout> | undefined
  function clearActiveReaction() {
    clearTimeout(reactionTimer)
    roomReaction = undefined
  }
  function playReaction(reaction: RoomReaction) {
    clearActiveReaction()
    if (reduced || document.hidden) return
    roomReaction = reaction
    reactionTimer = setTimeout(() => {
      if (roomReaction?.id === reaction.id) roomReaction = undefined
    }, 1400)
  }
  function visibleRoom() {
    return utility || isFocused(route) ? undefined : current
  }
  function celebrate(element: HTMLElement | undefined) {
    magic?.poof(element)
    rewardCue++
  }
  function receiveReaction(event: Event) {
    const detail = (event as CustomEvent<Omit<RoomReaction, 'id'>>).detail
    if (!detail || reduced || document.hidden) return
    const reaction = reactionQueue.offer(detail, visibleRoom())
    if (reaction) playReaction(reaction)
  }
  function commitWorkspace(next: Workspace) {
    const prior = workspace
    workspace = next
    if (!prior || next.localRevision !== prior.localRevision + 1) return
    const changes = committedReactions(prior, next)
    if (changes.evolved) emitRoomReaction('evolve', 'sanctuary')
    if (changes.seal) {
      emitRoomReaction('victory', 'games')
      emitRoomReaction('trial', 'trials')
    }
    if (changes.test) emitRoomReaction('trial', 'trials')
  }
  // Dragging furniture in the Sanctuary picture saves the piece's new spot (decorative only; no rewards change).
  let furnitureSaving = false
  async function moveFurniturePiece(key: string, u: number, v: number) {
    if (!workspace || !studyStore || furnitureSaving) return
    furnitureSaving = true
    try {
      commitWorkspace(await studyStore.update(workspace.localRevision, s => moveFurniture(s, key, u, v)))
    } catch {
      /* the panel shows the current spot; a failed save leaves it where it was */
    } finally {
      furnitureSaving = false
    }
  }
  $effect(() => {
    if (reduced) {
      reactionQueue.clear()
      clearActiveReaction()
    }
  })
  const motionKey = 'aetheria-motion-preference'
  type Motion = 'device' | 'on' | 'reduced'
  function readMotion(): Motion {
    try {
      const v = localStorage.getItem(motionKey)
      return v === 'on' || v === 'reduced' ? v : 'device'
    } catch {
      return 'device'
    }
  }
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let motion = $state<Motion>(readMotion()),
    deviceReduced = $state(media.matches)
  let reduced = $derived(motion === 'reduced' || (motion === 'device' && deviceReduced))
  let motionLabel = $derived(
    motion === 'on'
      ? 'Motion on'
      : motion === 'reduced'
        ? 'Reduced motion'
        : 'Motion: device setting (' + (deviceReduced ? 'reduced' : 'on') + ')',
  )
  function cycleMotion() {
    motion = motion === 'device' ? 'on' : motion === 'on' ? 'reduced' : 'device'
    try {
      localStorage.setItem(motionKey, motion)
    } catch {}
  }
  let menuOpen = $state(false)
  let school: HTMLDivElement
  let magic: ReturnType<typeof installMagic> | undefined
  $effect(() => {
    reduced
    motion
    magic?.update()
  })
  async function openStudyWorkspace() {
    if (studyStore) return
    studyError = ''
    try {
      studyStore = new LocalWorkspaceStore(new IndexedWorkspaceBackend(window.indexedDB), 'aetheria-local-scholar')
      workspace = await studyStore.initialize(text => vault.retain(text))
      migrationNotice = studyStore.migrationNotice
    } catch {
      studyStore = undefined
      studyError = 'Could not open your new study workspace. Check that browser storage is available, then retry.'
    }
  }
  // Home shows Bramble's Reward Ledger only for an existing save: a first visit never creates browser storage.
  $effect(() => {
    if (current === 'home' && !workspace)
      untrack(
        () =>
          void (async () => {
            try {
              const names = (await indexedDB.databases?.())?.map(d => d.name) ?? []
              if (names.includes(LOCAL_DB) && current === 'home') await openStudyWorkspace()
            } catch {
              /* no ledger without a readable save */
            }
          })(),
      )
  })
  // Rooms with a study screen, and the Archive, open the saved workspace on entry.
  $effect(() => {
    if (panel || route.view === 'archive') untrack(() => void openStudyWorkspace())
  })
  let room = $derived(rooms.find(item => item.id === current) ?? rooms[0])
  onMount(() => {
    const syncMotion = () => (deviceReduced = media.matches)
    media.addEventListener('change', syncMotion)
    magic = installMagic(school)
    function markEntry(hasPrevious: boolean) {
      if (history.state?.aetheriaPrevious === undefined)
        history.replaceState({ ...history.state, aetheriaPrevious: hasPrevious }, '')
    }
    markEntry(false)
    const update = async () => {
      markEntry(!replacingEntry)
      replacingEntry = false
      const next = routeFromHash(window.location.hash)
      if (sameRoute(next, route)) return
      menuOpen = false
      if (next.room !== 'sanctuary') arrange.on = false
      route = next
      clearActiveReaction()
      const entered = visibleRoom()
      if (entered && !reduced && !document.hidden) {
        const pending = reactionQueue.take(entered)
        if (pending) playReaction(pending)
      }
      await tick()
      heading?.focus()
      if (!isUtility(next)) magic?.poof(heading)
    }
    window.addEventListener('hashchange', update)
    window.addEventListener('aetheria-room-reaction', receiveReaction)
    const visibility = () => {
      if (document.hidden) clearActiveReaction()
    }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      clearActiveReaction()
      reactionQueue.clear()
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('hashchange', update)
      window.removeEventListener('aetheria-room-reaction', receiveReaction)
      media.removeEventListener('change', syncMotion)
      magic?.destroy()
    }
  })
</script>

<div class="school" class:still={reduced} data-motion={motion} bind:this={school}>
  <RoomScene room={utility ? 'utility' : current} />
  <a
    class="skip"
    href="#main-heading"
    onclick={event => {
      event.preventDefault()
      heading?.focus()
    }}
  >
    Skip to room content
  </a>
  <header class="masthead">
    {#if showBack}
      <button class="seal room-back" aria-label="Back" title="Back" onclick={goBack}>
        <span aria-hidden="true">←</span>Back
      </button>
    {/if}
    <a class="brand" href={roomLink('home')}>
      {#if !showBack}<span class="seal" aria-hidden="true">☾</span>{/if}<span>
        Aetheria<small>Moonlit Collegium</small>
      </span>
    </a>
    {#if workspace}<span class="preview-label" aria-label="Study rewards">
        {workspace.state.rewards.xp} XP · {workspace.state.rewards.crystals}
        {workspace.state.rewards.crystals === 1 ? 'crystal' : 'crystals'}
      </span>
    {:else}<span class="preview-label">Foundation preview</span>{/if}
    <a class="portal" href="#/archive">Scholar’s Archive</a>
    <button
      class="motion-toggle motion-preference"
      aria-label={motionLabel}
      title="Cycle device setting, motion on, reduced motion"
      onclick={cycleMotion}
    >
      <span>{motionLabel}</span>
    </button>
    <button
      class="nav-toggle"
      aria-label="School rooms"
      aria-expanded={menuOpen}
      aria-controls="room-links"
      onclick={() => (menuOpen = !menuOpen)}
    >
      Rooms <span aria-hidden="true">{menuOpen ? '−' : '+'}</span>
    </button>
  </header>
  <div class="school-layout">
    <RoomNavigation current={utility ? null : current} expanded={menuOpen} onSelect={() => (menuOpen = false)} />
    <main id="main-content">
      {#if utility}
        <header class="room-heading utility-heading">
          <h1 id="main-heading" tabindex="-1" bind:this={heading}>{page?.title}</h1>
          {#if page?.summary}<p>{page.summary}</p>{/if}
        </header>
        {#if utilityPage && (route.view !== 'archive' || (workspace && studyStore))}
          {#await loadPanel(utilityPage)}
            <p role="status">Opening {utilityPage.opening}…</p>
          {:then screen}
            {@const Page = screen.default}
            {#if route.view === 'archive' && studyStore}
              <Page
                store={studyStore}
                {owner}
                {vault}
                {lastExport}
                onExport={recordExport}
                onRestore={(next: Workspace) => (workspace = next)}
              />
            {:else}
              <Page />
            {/if}
          {:catch}
            <p role="alert">This page could not load. Check your connection, then retry.</p>
            <button class="portal" onclick={() => location.reload()}>Retry</button>
          {/await}
        {:else if studyError}
          <p role="alert">{studyError}</p>
          <button class="portal" onclick={openStudyWorkspace}>Retry</button>
        {:else}
          <p role="status">Opening your study workspace…</p>
        {/if}
      {:else}
        {#if isFocused(route)}
          <header class="room-heading utility-heading story-heading">
            <h1 id="main-heading" tabindex="-1" bind:this={heading}>{page?.title}</h1>
          </header>
        {:else}
          <section class="room-stage" class:home-stage={current === 'home'} aria-labelledby="main-heading">
            <RoomScene
              room={current}
              portrait={true}
              scholar={scholarLook}
              scholarName={workspace ? avatarName(workspace.state) : ''}
              cheer={rewardCue}
              guardians={current === 'sanctuary' && workspace
                ? Object.entries(workspace.state.guardians).map(([id, p]) => guardianView(id, p))
                : []}
              toys={current === 'sanctuary' && workspace ? habitatToys(workspace.state) : {}}
              wear={current === 'sanctuary' && workspace ? wardrobeView(workspace.state) : {}}
              wearColors={current === 'sanctuary' && workspace ? readTreasury(workspace.state).colors : {}}
              furniture={current === 'sanctuary' && workspace ? readFurniture(workspace.state) : []}
              onFurnitureMove={moveFurniturePiece}
              reaction={roomReaction?.room === current ? roomReaction : undefined}
            />
            <header class="scene-plaque">
              <h1 id="main-heading" tabindex="-1" bind:this={heading}>{room.name}</h1>
              {#if current === 'home'}<p>Welcome home, Scholar. Your lessons await.</p>{/if}
            </header>
          </section>
        {/if}
        {#if current === 'home'}
          {#if workspace}<RewardLedger state={workspace.state} />{/if}
          {#if !workspace || isNewScholar(workspace.state)}
            {@const steps = workspace ? firstSteps(workspace.state) : { guardian: false, name: false, course: false }}
            {#if !(steps.guardian && steps.name && steps.course)}<section
                class="first-steps"
                aria-labelledby="first-steps"
              >
                <h2 id="first-steps">Begin your studies in three steps</h2>
                <ol>
                  <li class:done={steps.guardian}>
                    <a href={roomLink('sanctuary')}>Choose your first Guardian</a>
                    <small>in the Celestial Sanctuary</small>{#if steps.guardian}<span class="tick">✓ done</span>{/if}
                  </li>
                  <li class:done={steps.name}>
                    <a href={roomLink('atelier')} onclick={() => openAtelierAvatarNext()}>
                      Name and dress your scholar
                    </a>
                    <small>in the Enchanted Atelier</small>{#if steps.name}<span class="tick">✓ done</span>{/if}
                  </li>
                  <li class:done={steps.course}>
                    <a href={roomLink('study')} onclick={() => openCreatorNext()}>Add your own course</a>
                    <small>
                      paste your notes, outline or study guide into the Course Creator
                    </small>{#if steps.course}<span class="tick">✓ done</span>{/if}
                  </li>
                </ol>
                <p class="small">
                  Your study saves on this device. To keep it safe, or to carry it to another device, save a backup in <a
                    href="#/archive"
                  >
                    Scholar’s Archive
                  </a>.
                </p>
              </section>{/if}
          {/if}
          <section class="welcome-copy" aria-label="Welcome to Aetheria">
            {#if workspace && !isNewScholar(workspace.state)}<p>
                Bring over your old-app progress in Scholar’s Archive, or begin studying here. Your original application
                remains untouched.
              </p>{/if}
            <a class="portal" href={roomLink('learn')}>Explore Learning Lab <PortalArrow /></a>
            <a class="portal" href="#/trials/pa">PA rehearsal in the Trial Chamber <PortalArrow /></a>
          </section>
          <section aria-labelledby="rooms-heading">
            <h2 id="rooms-heading" class="section-heading">Explore the Collegium</h2>
            <div class="room-grid">
              {#each rooms.slice(1) as item}
                <a class="room-card" href={roomLink(item.id)}>
                  <RoomIcon room={item.id} /><span>
                    <strong>{item.name}</strong><small>{item.description}</small>
                  </span><PortalArrow />
                </a>
              {/each}
            </div>
          </section>
        {:else if panel}
          {#if workspace && studyStore}
            {#await loadPanel(panel)}
              <p class="room-intro" role="status">Opening {panel.opening}…</p>
            {:then screen}
              {@const Screen = screen.default}
              <Screen
                bind:this={activePanel}
                {workspace}
                store={studyStore}
                onWorkspace={commitWorkspace}
                onCorrect={celebrate}
                {route}
              />
            {:catch}
              <section class="room-intro">
                <p role="alert">This room could not load. Check your connection, then retry.</p>
                <button class="portal" onclick={() => location.reload()}>Retry</button>
              </section>
            {/await}
          {:else if studyError}
            <section class="room-intro">
              <p role="alert">{studyError}</p>
              <button class="portal" onclick={openStudyWorkspace}>Retry</button>
            </section>
          {:else}
            <p class="room-intro" role="status">Opening {panel.opening}…</p>
          {/if}
        {:else}
          <section class="room-intro" aria-labelledby="stage-heading">
            <h2 id="stage-heading">Room foundation</h2>
            <p>{room.description} The learning activities and saved progression have not yet been migrated.</p>
            <a class="portal" href={roomLink('home')}>Return to Collegium <PortalArrow /></a>
          </section>
        {/if}
      {/if}
      <SchoolAudio room={current} {rewardCue} />
      {#if migrationNotice}<aside class="notice" role="status">{migrationNotice}</aside>{/if}
      {#if !workspace || isNewScholar(workspace.state)}<aside class="notice">
          Your study saves on this device. <a href="#/archive">Save a backup</a> to keep it safe or move it to another
          device. <a href="#/storage-check">Storage safety check</a>. <a href="#/backup-preview">Backup practice</a>.
          <a href="#/import-preview">Legacy import practice</a>.
          <a href={import.meta.env.BASE_URL + 'assets/scenes/ASSET_RECORD.md'}>Scene artwork credits</a>.
          <a href={import.meta.env.BASE_URL + 'assets/room-icons/CREDITS.md'}>Room icon credits</a>.
        </aside>{:else}<aside class="notice">
          <strong>Your existing learning is protected.</strong> Your study saves to the new workspace on this device.
          Legacy progress remains in the original application.
          <a href="#/archive">Export your progress after studying</a>.
          <a href="#/storage-check">Storage safety check</a>.
          <a href="#/backup-preview">Backup practice</a>. <a href="#/import-preview">Legacy import practice</a>.
          <a href="https://rnw4512-dev.github.io/majick-studies-assets/current-site/">Open the existing application</a>.
          <a href={import.meta.env.BASE_URL + 'assets/scenes/ASSET_RECORD.md'}>Scene artwork credits</a>.
          <a href={import.meta.env.BASE_URL + 'assets/room-icons/CREDITS.md'}>Room icon credits</a>.
        </aside>{/if}
    </main>
  </div>
</div>

<style>
  .first-steps {
    margin: 0.6rem 0;
    padding: 0.9rem 1rem;
    border: 1px solid #d9b25a;
    border-radius: 16px;
    background: linear-gradient(160deg, #3a2654ee, #21162fee);
    color: #f5e7d2;
  }
  .first-steps h2 {
    margin: 0 0 0.4rem;
    color: #ffe1a2;
    font-size: 1.15rem;
  }
  .first-steps ol {
    margin: 0;
    padding-left: 1.3rem;
    display: grid;
    gap: 0.45rem;
  }
  .first-steps li a {
    color: #ffe1a2;
    font-weight: 700;
  }
  .first-steps li small {
    display: block;
    color: #d9c3f5;
  }
  .first-steps li.done a {
    color: #bfb0d6;
  }
  .first-steps .tick {
    margin-left: 0.4rem;
    color: #a8f0b4;
    font-weight: 700;
    font-size: 0.85rem;
  }
  .first-steps .small {
    margin: 0.6rem 0 0;
    font-size: 0.82rem;
    color: #d9c3f5;
  }
  .first-steps .small a {
    color: #ffe1a2;
  }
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
  .room-back span {
    font-size: 20px;
    line-height: 0.9;
  }
  .room-back:hover {
    background: #654d75;
  }
  .story-heading {
    margin: 0;
    padding: 0.25rem 0;
  }
  .story-heading h1 {
    font-size: clamp(1.25rem, 2.4vw, 1.8rem);
    margin: 0;
    color: #ffe1a2;
  }
  :global(main:has(.realm-room .game-card) .room-stage) {
    height: auto;
    min-height: 0;
    aspect-ratio: auto;
  }
  :global(main:has(.realm-room .game-card) .room-stage .scene-portrait),
  :global(main:has(.realm-room .game-card) .room-stage .ambient-scene) {
    display: none;
  }
  :global(main:has(.realm-room .game-card) .scene-plaque) {
    position: static;
    padding: 0.25rem;
  }
  :global(main:has(.realm-room .game-card) .scene-plaque h1) {
    font-size: 1.35rem;
    margin: 0;
  }
</style>

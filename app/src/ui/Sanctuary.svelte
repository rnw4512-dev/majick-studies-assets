<script lang="ts">
  import GuardianCare from './GuardianCare.svelte'
  import SanctuaryFurniture from './SanctuaryFurniture.svelte'
  import { emitRoomReaction } from './magic/room-reactions'
  import { tick } from 'svelte'
  import { icon, rewardIcons } from './games/game-art'
  import { conjureEgg, fragmentProgress, availableEggTypes } from '../core/egg-fragments'
  import EggArt from './EggArt.svelte'
  import HatchReveal from './HatchReveal.svelte'
  import StarterGuardian from './StarterGuardian.svelte'
  import { needsStarterGuardian } from '../core/starter-guardian'
  import { resolveGuardianType, renameGuardian } from '../core/guardian-identity'
  import type { Workspace, WorkspaceState } from '../core/workspace'
  import type { LocalWorkspaceStore } from '../core/local-workspace'
  import { activeAura } from '../core/alchemy'
  import { wornBy, placedDecor, treasureById, readTreasury, ORIGINAL } from '../core/treasury'
  import TreasureArt from './vault/TreasureArt.svelte'
  import GuardianWear from './vault/GuardianWear.svelte'
  import { wearFrameKey } from '../core/guardian-wear'
  import {
    activeGuardian,
    focusEgg,
    guardianView,
    object,
    selectGuardian,
    selectEgg,
    eggReady,
    eggHatchable,
    eggSettling,
    hatchGuardian,
  } from '../core/sanctuary'
  let {
    workspace,
    store,
    onWorkspace,
  }: { workspace: Workspace; store: LocalWorkspaceStore; onWorkspace: (w: Workspace) => void } = $props()
  const base = import.meta.env.BASE_URL + 'assets/guardians/'
  let roster = $derived(Object.entries(workspace.state.guardians).map(([id, p]) => guardianView(id, p)))
  let active = $derived(activeGuardian(workspace.state))
  let selected = $derived(roster.find(p => p.id === active))
  let eggFocus = $derived(focusEgg(workspace.state))
  let worn = $derived(selected ? wornBy(workspace.state, selected.id) : [])
  let decor = $derived(placedDecor(workspace.state))
  let colors = $derived(readTreasury(workspace.state).colors)
  let aura = $derived(selected ? activeAura(workspace.state, selected.id, Date.now()) : undefined)
  const glow = (hue: number) =>
    'hue-rotate(' +
    hue +
    'deg)' +
    (aura ? ' drop-shadow(0 0 14px ' + aura.color + ') drop-shadow(0 0 5px ' + aura.color + ')' : '')
  function readableAccent(hex: string) {
    const m = /^#([0-9a-f]{6})$/i.exec(hex)
    if (!m) return '#ffe0aa'
    const rgb = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16))
    const lum = (v: number[]) =>
      v
        .map(x => x / 255)
        .map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
        .reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0)
    for (let n = 0; n <= 20; n++) {
      const c = rgb.map(x => Math.round(x + ((255 - x) * n) / 20))
      if ((lum(c) + 0.05) / (lum([36, 72, 59]) + 0.05) >= 4.5)
        return '#' + c.map(x => x.toString(16).padStart(2, '0')).join('')
    }
    return '#fff0dc'
  }
  let action = $state<'portrait' | 'walk' | 'play' | 'sleep'>('portrait')
  let busy = $state(false)
  let status = $state(''),
    hatched = $state<{ type: string | undefined; pet: ReturnType<typeof guardianView> }>(),
    renameId = $state(''),
    renameText = $state('')
  async function change(edit: (s: WorkspaceState) => void) {
    if (busy) return
    busy = true
    status = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, edit))
      status = 'Saved to your scholar workspace.'
      return true
    } catch (e) {
      status = e instanceof Error ? e.message : 'Could not save.'
    } finally {
      busy = false
    }
  }
  async function reveal(id: string) {
    if (busy) return
    const type = resolveGuardianType(object(workspace.state.eggs[id]))
    busy = true
    status = ''
    try {
      const next = await store.update(workspace.localRevision, s => hatchGuardian(s, id))
      onWorkspace(next)
      hatched = { type, pet: guardianView('hatch:' + id, next.state.guardians['hatch:' + id]) }
      status = 'Saved to your scholar workspace.'
    } catch (e) {
      status = e instanceof Error ? e.message : 'Could not save.'
    } finally {
      busy = false
    }
  }
  let renameInput = $state<HTMLInputElement>()
  let renameTrigger: HTMLElement | undefined
  async function openRename(id: string, name: string) {
    renameTrigger = document.activeElement as HTMLElement
    renameId = id
    renameText = name
    status = ''
    await tick()
    renameInput?.closest('form')?.scrollIntoView({ block: 'center', behavior: 'instant' })
    renameInput?.focus({ preventScroll: true })
  }
  async function closeRename() {
    renameId = ''
    status = ''
    await tick()
    renameTrigger?.focus()
  }
  function choose(id: string) {
    action = 'portrait'
    void change(s => selectGuardian(s, id))
  }
</script>

<section class="sanctuary-room" aria-label="Your Celestial Sanctuary">
  <h2>Your bonded Guardians</h2>
  <p>
    {roster.length} Guardians · {Object.keys(workspace.state.eggs).length} eggs · {workspace.state.rewards.fragments} fragments
    · <img class="reward-icon" src={icon(rewardIcons.chest)} alt="" />
    {workspace.state.rewards.chests} chests
  </p>
  {#if selected}
    <div class="companion-stage">
      <div class="guardian-art">
        {#if selected.canon}
          {@const moving = selected.motion && action !== 'portrait'}
          {@const picture = moving
            ? base + 'motion/' + selected.canon + '/' + selected.slug + '/' + action + '.webp'
            : base + 'canon/' + selected.canon + '-guardian.webp'}
          <span class="dressed" data-dressed={worn.length ? 'true' : undefined}>
            {#if moving}
              <img
                data-aura={aura?.color}
                style:filter={glow(selected.hue)}
                src={picture}
                alt={selected.name + ' — ' + action}
              />
            {:else}
              <img
                data-aura={aura?.color}
                style:filter={glow(selected.hue)}
                src={picture}
                alt={selected.name + ' — ' + (selected.stage ?? 'canonical portrait')}
              />
            {/if}
            {#if worn.length}<span class="worn" aria-label={selected.name + ' is wearing'}>
                <GuardianWear
                  frame={wearFrameKey(selected.canon, moving ? { slug: selected.slug, action } : undefined)}
                  ids={worn}
                  {colors}
                  src={picture}
                  named
                />
              </span>{/if}
          </span>
        {:else}<p>Approved artwork not mapped for this Guardian.</p>{/if}
      </div>
      <div>
        <h3 style:color={readableAccent(selected.accent)}>{selected.name}</h3>
        {#if selected.personality}<p>{selected.personality}</p>{/if}
        <p>{selected.stage ?? 'Saved stage unavailable'} · {selected.bond} bond · {selected.xp} study XP</p>
        {#if selected.level !== undefined}<p>
            Level {selected.level} · {selected.level === 50
              ? 'Maximum level'
              : selected.levelProgress + ' / 40 XP toward next level'}
          </p>
          <progress aria-label="Guardian level progress" max="40" value={selected.levelProgress}
          ></progress>{/if}{#if selected.accessory}<p>Accessory: {selected.accessory}</p>{/if}
        {#if selected.motion}<div class="care-controls">
            {#each ['portrait', 'walk', 'play', 'sleep'] as a}<button
                class="portal"
                aria-pressed={action === a}
                onclick={() => (action = a as typeof action)}
              >
                {a}
              </button>{/each}
          </div>
          <small>Approved action artwork previews.</small>{/if}
        <GuardianCare
          world={workspace.state}
          guardianId={selected.id}
          name={selected.name}
          roster={roster.map(p => ({ id: p.id, name: p.name }))}
          {busy}
          run={change}
          onReaction={a => {
            if (a === 'affection') emitRoomReaction('affection', 'sanctuary')
            if (selected?.motion)
              action =
                a === 'sleep'
                  ? 'sleep'
                  : a === 'play' || a === 'treat'
                    ? 'play'
                    : a === 'affection'
                      ? 'portrait'
                      : 'walk'
          }}
        /><small class="affection-note">Affection strengthens bond once per ten minutes; no study XP is awarded.</small>
        <details>
          <summary>Guardian memories ({selected.memories.length})</summary>
          <ul>
            {#each selected.memories as memory}<li>{String(memory.text ?? '')}</li>{/each}
          </ul>
        </details>
      </div>
    </div>
    <SanctuaryFurniture world={workspace.state} {busy} run={change} />
    {#if decor.length}<section class="decor-shelf" aria-label="Sanctuary décor">
        <h3>Sanctuary décor</h3>
        <div>
          {#each decor as id (id)}{@const d = treasureById.get(id)}{#if d}<figure class={d.rarity}>
                <TreasureArt item={d} color={colors[id] ?? ORIGINAL} alt={d.name} />
              </figure>{/if}{/each}
        </div>
      </section>{/if}
    {#if selected.canon}<section class="evolution-path" aria-label="Evolution path">
        <h3>Evolution path</h3>
        <img
          loading="lazy"
          src={base + 'evolution_banners/' + selected.canon + '-evolution.webp'}
          alt={(selected.species ?? 'Guardian') + ' evolution stages'}
          width="1800"
          height="600"
        />
        <p>Current stage: {selected.stage ?? 'Unverified'}</p>
      </section>{/if}
    <div class="guardian-roster">
      {#each roster as pet (pet.id)}
        <div class="guardian-card">
          <button
            class="portal guardian-select"
            aria-pressed={active === pet.id}
            disabled={busy}
            onclick={() => choose(pet.id)}
          >
            {#if pet.canon}<img
                loading="lazy"
                alt=""
                style:filter={'hue-rotate(' + pet.hue + 'deg)'}
                src={base + ('canon/' + pet.canon + '-guardian.webp')}
              />{/if}
            <strong
              class="guardian-name"
              class:long-name={pet.name.length > 12}
              style:color={readableAccent(pet.accent)}
            >
              {pet.name}
            </strong>
            <small>{pet.stage ?? 'Stage unverified'}</small>
          </button>
          <button
            class="rename-trigger"
            aria-label={'Rename ' + pet.name}
            aria-expanded={renameId === pet.id}
            aria-controls={renameId === pet.id ? 'guardian-rename-panel' : undefined}
            disabled={busy}
            onclick={() => openRename(pet.id, pet.name)}
          >
            <span aria-hidden="true">✎</span> Rename
          </button>
        </div>
      {/each}
    </div>
    {#if renameId}
      <form
        id="guardian-rename-panel"
        class="rename-panel"
        aria-label="Rename Guardian"
        onsubmit={async e => {
          e.preventDefault()
          if (busy || !renameText.trim()) return
          await change(s => renameGuardian(s, renameId, renameText))
          if (status === 'Saved to your scholar workspace.') closeRename()
        }}
      >
        <h3>Rename {roster.find(p => p.id === renameId)?.name}</h3>
        <label for="guardian-new-name">New name</label>
        <input
          id="guardian-new-name"
          bind:this={renameInput}
          maxlength="80"
          bind:value={renameText}
          required
          disabled={busy}
        />
        {#if status && status !== 'Saved to your scholar workspace.'}<p role="alert">{status}</p>{/if}
        <div class="rename-actions">
          <button class="portal" type="submit" disabled={busy || !renameText.trim()}>Save name</button><button
            class="portal"
            type="button"
            disabled={busy}
            onclick={closeRename}
          >
            Cancel
          </button>
        </div>
      </form>
    {/if}
  {:else if needsStarterGuardian(workspace.state)}<StarterGuardian {workspace} {store} {onWorkspace} />
  {:else}<p>
      No Guardians here yet. Study to fill an egg with moonlight, or
      <a href="#/archive">bring over progress from the earlier app in Scholar’s Archive</a>.
    </p>{/if}
  <h2>Celestial incubator</h2>
  <section class="egg-record egg-conjure" aria-label="Celestial egg conjuring">
    <h3>Seal a new egg bond</h3>
    <p>{workspace.state.rewards.fragments} fragments available · 10 per egg</p>
    <p>{fragmentProgress(workspace.state)} / 5 correct answers toward your next fragment</p>
    <progress max="5" value={fragmentProgress(workspace.state)} aria-label="Next egg fragment progress"></progress>
    <button
      class="portal"
      disabled={busy || workspace.state.rewards.fragments < 10 || !availableEggTypes(workspace.state).length}
      onclick={() => {
        if (confirm('Spend 10 fragments to conjure a mystery Guardian egg?'))
          void change(s => {
            conjureEgg(s, crypto.randomUUID())
          })
      }}
    >
      Conjure mystery egg · 10 fragments
    </button>
    <p>
      New species are prioritized. A new egg needs 28 moonlight. <a href="#/atelier">
        Visit the Magic Vault for chests and ingredients.
      </a>
    </p>
  </section>
  {#if hatched}<HatchReveal
      type={hatched.type}
      pet={hatched.pet}
      onClose={() => (hatched = undefined)}
      onRevealed={() => emitRoomReaction('hatch', 'sanctuary')}
    />{/if}
  <p>
    Earn one egg fragment for every five newly correct eligible independent questions. Exam rewards arrive after final
    submission. Choose which egg receives moonlight from first correct independent answers. Reveal a ready egg whenever
    you wish.
  </p>
  {#each Object.entries(workspace.state.eggs) as [id, value] (id)}
    {@const egg = object(value)}
    <article class="egg-record">
      <EggArt
        type={resolveGuardianType(egg)}
        progress={Math.min(1, Math.max(0, Number(egg.progress ?? 0) / Math.max(1, Number(egg.goal ?? 1))))}
        focused={eggFocus === id}
        ready={eggReady(value)}
      />{#if !resolveGuardianType(egg)}<small>Unknown egg type — original egg retained.</small>{/if}
      <h3>{String(egg.type ?? 'Guardian')} egg</h3>
      <p>{Number(egg.progress ?? 0)} / {Number(egg.goal ?? 0)} moonlight</p>
      <progress max={Math.max(1, Number(egg.goal ?? 1))} value={Number(egg.progress ?? 0)}></progress><button
        class="portal"
        disabled={busy}
        aria-pressed={eggFocus === id}
        onclick={() => change(s => selectEgg(s, id))}
      >
        {eggFocus === id ? 'Focused egg' : 'Focus this egg'}
      </button>{#if eggSettling(value)}<p class="egg-settling" role="status">
          Full of moonlight! Study again on the next day to settle it, then reveal your Guardian.
        </p>{/if}{#if eggHatchable(value)}<button class="portal" disabled={busy} onclick={() => reveal(id)}>
          Reveal Guardian
        </button>{/if}
    </article>
  {/each}
  <p role="status">{status}</p>
</section>

<style>
  .sanctuary-room {
    padding: 1rem;
    color: #f5e7d2;
    background: #21162fea;
    border: 1px solid #9c8058;
    border-radius: 16px;
  }
  .companion-stage {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 1rem;
    padding: 1rem;
    border-radius: 12px;
    background: linear-gradient(#20152f55, #20152fe8);
  }
  .guardian-art {
    display: grid;
    place-items: center;
    min-height: 180px;
    position: relative;
  }
  .dressed {
    position: relative;
    display: block;
    width: min(100%, 340px);
    aspect-ratio: 1;
    isolation: isolate;
  }
  .worn {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .decor-shelf {
    margin-top: 1rem;
    padding: 0.6rem;
    border-radius: 12px;
    background: linear-gradient(#2a1d3d, #3b2656);
    border: 1px solid #6e5590;
  }
  .decor-shelf h3 {
    margin: 0 0 0.4rem;
    color: #ffe1a2;
  }
  .decor-shelf div {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    align-items: flex-end;
    justify-content: center;
  }
  .decor-shelf figure {
    margin: 0;
    width: 96px;
    height: 84px;
    display: grid;
    place-items: end center;
  }
  .decor-shelf figure {
    filter: drop-shadow(0 4px 5px #000a);
  }
  .decor-shelf figure.celestial {
    filter: drop-shadow(0 0 10px #ffd36b88);
  }
  .guardian-art .dressed > img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .evolution-path {
    margin: 1rem 0;
    min-width: 0;
    padding: 0.75rem;
    border: 1px solid #78648b;
    border-radius: 10px;
  }
  .evolution-path h3,
  .evolution-path p {
    margin: 0.35rem 0;
    color: #ffe0aa;
  }
  .evolution-path img {
    display: block;
    width: 100%;
    height: auto;
    object-fit: contain;
    filter: none;
  }
  .guardian-roster {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 128px), 1fr));
    align-items: start;
    gap: 0.6rem;
    margin: 1rem 0;
  }
  .guardian-card {
    display: grid;
    align-content: start;
    align-self: start;
    gap: 2px;
    min-width: 0;
  }
  .guardian-select {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    width: 100%;
    min-width: 0;
    padding: 8px 5px;
    text-align: center;
  }
  .guardian-name {
    max-width: 100%;
    font-size: 0.95rem;
    line-height: 1.25;
    overflow-wrap: normal;
    word-break: normal;
    hyphens: auto;
  }
  .guardian-name.long-name {
    font-size: 0.83rem;
  }
  .guardian-select small {
    font-size: 0.75rem;
  }
  .rename-trigger {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.3rem;
    min-height: 32px;
    height: 32px;
    padding: 2px 6px;
    border: 1px solid transparent;
    background: transparent;
    color: #e9d6f7;
    font-size: 0.8rem;
    border-radius: 5px;
    justify-self: center;
  }
  .rename-trigger:hover,
  .rename-trigger[aria-expanded='true'] {
    background: #49335e;
    border-color: #bca0dc;
  }
  .rename-panel {
    display: grid;
    gap: 0.55rem;
    max-width: 480px;
    margin: 0 0 1rem;
    padding: 1rem;
    background: #30203f;
    color: #fff0dc;
    border: 1px solid #b99bd3;
    border-radius: 10px;
  }
  .rename-panel h3,
  .rename-panel p {
    margin: 0;
  }
  .rename-panel input {
    width: 100%;
    min-width: 0;
    padding: 0.6rem;
    background: #21142e;
    color: #fff0dc;
    border: 1px solid #c6a6e5;
    border-radius: 6px;
    font: inherit;
    color-scheme: dark;
  }
  .rename-panel input:focus {
    outline: 3px solid #ffdc91;
    outline-offset: 3px;
  }
  .rename-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .rename-panel [role='alert'] {
    color: #ffd1d9;
  }
  .guardian-roster img {
    width: 80px;
    height: 80px;
    object-fit: contain;
  }
  .guardian-roster button[aria-pressed='true'],
  .care-controls button[aria-pressed='true'],
  .egg-record button[aria-pressed='true'] {
    outline: 2px solid #e8c27a;
  }
  .care-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .egg-record {
    border: 1px solid #78648b;
    border-radius: 12px;
    padding: 12px;
    margin: 10px 0;
  }
  .egg-record progress {
    width: 100%;
    accent-color: #c2a2ef;
  }
  .egg-record button {
    margin-top: 8px;
  }
  details {
    margin-top: 12px;
  }
  summary {
    cursor: pointer;
  }
  @media (max-width: 600px) {
    .companion-stage {
      grid-template-columns: 1fr;
    }
  }
</style>

<script lang="ts">
  import { untrack } from 'svelte'
  import type { Course } from '../../core/courses'
  import type { PrivateGameSession } from '../../core/games/private-game-session'
  import { realmGames, type RealmKind } from '../../core/games/realm-content'
  import type { Workspace } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import GameCard from './GameCard.svelte'
  import ConstellationBoard from './ConstellationBoard.svelte'
  import GameBanner from './GameBanner.svelte'
  import DecisionWorkshop from './DecisionWorkshop.svelte'
  import { workshopTitles } from '../../core/games/workshop-mastery'

  let {
    course,
    adapter,
    workspace,
    store,
    onWorkspace,
    onCorrect,
    initialGame,
  }: {
    initialGame?: RealmKind
    course: Course<string>
    adapter: PrivateGameSession
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
    onCorrect: (e: HTMLElement | undefined) => void
  } = $props()
  let lesson = $state('')
  let guided = $state(false)
  let selected = $state<RealmKind | undefined>(untrack(() => initialGame))
  let selectedWorkshop = $state<'diagnosis' | 'council'>()
  let busy = $state(false)
  let issue = $state('')
  let saved = $derived(adapter.engine.gamesFrom(workspace.state))
  let report = $derived(adapter.report(workspace.state))
  let active = $derived(realmGames.find(g => g.id === selected))
  let offered = $derived(
    realmGames.filter(g => g.id !== 'scholar-investigation' || adapter.material.bankFor(g.id).distinct > 0),
  )
  export function back() {
    if ((!selected && !selectedWorkshop) || busy) return false
    selectedWorkshop = undefined
    selected = undefined
    return true
  }
  async function open(kind: RealmKind, concept?: string, replay = false) {
    if (busy) return
    issue = ''
    const r = saved.rounds[kind]
    if (r && !replay) {
      selected = kind
      return
    }
    busy = true
    try {
      onWorkspace(
        await store.update(workspace.localRevision, state =>
          adapter.start(state, kind, concept ? undefined : lesson || undefined, concept ? false : guided, concept),
        ),
      )
      selected = kind
    } catch {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      issue = 'Unable to start. Your last checkpoint is protected.'
    } finally {
      busy = false
    }
  }
</script>

{#if selectedWorkshop && course.privateApplied}
  <button class="portal" onclick={() => back()}>Save and return to Game Realm</button>
  {#key selectedWorkshop}
    <DecisionWorkshop
      {course}
      bank={course.privateApplied.banks[selectedWorkshop]}
      title={workshopTitles[selectedWorkshop]}
      {workspace}
      {store}
      {onWorkspace}
      {onCorrect}
    />
  {/key}
{:else if selected && active && saved.rounds[selected]}
  <button class="portal" onclick={() => back()}>Save and return to Game Realm</button>
  {#key selected}
    {#if selected === 'memory-constellation' && saved.rounds[selected].board}
      <ConstellationBoard
        {course}
        {adapter}
        {workspace}
        {store}
        {onWorkspace}
        {onCorrect}
        game={selected}
        onReplay={() => void open(active!.id, undefined, true)}
        onFinish={() => back()}
      />
    {:else}
      <GameCard
        {course}
        {adapter}
        {workspace}
        {store}
        {onWorkspace}
        {onCorrect}
        game={selected}
        title={active.title}
        scenes={active.scenes}
        onReplay={() => void open(active!.id, undefined, true)}
        onFinish={() => back()}
      />
    {/if}
  {/key}
{:else}
  <section class="d669-glass private-realm" aria-label="Private course games">
    <h2>{course.label} · Game Realm</h2>
    <label>
      Lesson
      <select bind:value={lesson}>
        <option value="">All approved lessons</option>
        {#each adapter.material.lessons as item (item.id)}
          <option value={item.id}>{item.title}</option>
        {/each}
      </select>
    </label>
    <label><input type="checkbox" bind:checked={guided} /> Guided practice (no independent mastery credit)</label>
    {#if !adapter.material.games.some(g => g.available)}
      <p>No complete game bank yet. Notes and other learning tools are still available.</p>
    {/if}
    {#if issue}<p role="alert">{issue}</p>{/if}
    <div class="private-game-list">
      {#each offered as game (game.id)}
        {@const bank = adapter.material.bankFor(game.id, lesson || undefined)}
        {@const round = saved.rounds[game.id]}
        <article class="art-panel">
          <GameBanner game={game.id} label={game.title} />
          <h3>{game.title}</h3>
          <p>{bank.distinct} / {bank.required} distinct reviewed questions needed for a full round.</p>
          {#if round && !round.complete}
            <button class="portal" disabled={busy} onclick={() => void open(game.id)}>Resume saved round</button>
          {:else}
            {#if round}<button class="portal" disabled={busy} onclick={() => void open(game.id)}>
                View last result
              </button>{/if}
            <button
              class="portal"
              disabled={busy || !bank.available}
              onclick={() => void open(game.id, undefined, !!round)}
            >
              {round ? 'New round' : 'Start round'}
            </button>
          {/if}
        </article>
      {/each}
    </div>
  </section>
  {#if course.privateApplied && (course.privateApplied.banks.diagnosis.length || course.privateApplied.banks.council.length)}
    <section class="d669-glass" aria-label="Course decision workshops">
      <h2>Applied learning workshops</h2>
      <div class="private-game-list">
        {#each ['diagnosis', 'council'] as const as kind}
          {#if course.privateApplied.banks[kind].length}
            <article class="art-panel">
              <h3>{workshopTitles[kind]}</h3>
              <p>{course.privateApplied.banks[kind].length} reviewed cases linked to learning objectives.</p>
              <button class="portal" onclick={() => (selectedWorkshop = kind)}>Open {workshopTitles[kind]}</button>
            </article>
          {/if}
        {/each}
      </div>
    </section>
  {/if}
  <section class="d669-glass" aria-label="Classic game mastery">
    <h2>Concept progress</h2>
    <p>
      {report.demonstrated} concepts demonstrated · {report.retained} demonstrated after a delay · {report.missed} need practice
    </p>
    <p>Game evidence is not a PA result or a predicted OA score.</p>
    <a class="portal" href="#/observatory">View combined formative learning evidence</a>
    {#if report.recommendation && adapter.material.bankFor(report.recommendation.game as RealmKind).available}
      {@const rec = report.recommendation}
      <button
        class="portal"
        disabled={busy}
        onclick={() =>
          void open(rec.game as RealmKind, rec.concept, !saved.rounds[rec.game] || saved.rounds[rec.game].complete)}
      >
        Practice {rec.title} · {rec.reason}
      </button>
    {/if}
    {#if !report.concepts.length}<p>No game evidence yet.</p>{/if}
    {#each report.concepts as concept (concept.id)}
      <p>
        <strong>{concept.title}</strong> — {concept.status}. {concept.correct}/{concept.independent} independent correct.
      </p>
    {/each}
  </section>
{/if}

<style>
  .private-realm label {
    display: block;
    margin: 0.65rem 0;
  }
  .private-realm select {
    max-width: 100%;
    margin-left: 0.5rem;
  }
  .private-game-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    gap: 1rem;
  }
  .private-game-list article {
    padding: 0.8rem;
    min-width: 0;
  }
</style>

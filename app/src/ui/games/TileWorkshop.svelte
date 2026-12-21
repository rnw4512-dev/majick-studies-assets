<script lang="ts">
  import { untrack } from 'svelte'
  import { tileCheckpoint, saveRound } from '../../core/games/workshop-checkpoints'
  import { recordWorkshop, type WorkshopReward } from '../../core/games/workshop-rewards'
  import WorkshopRewards from './WorkshopRewards.svelte'
  import WorkshopCompanion from './WorkshopCompanion.svelte'
  import { checkActivity, place, type Activity, prioritizeActivities } from '../../core/games/activity-engine'
  import { tileTransferHistory, recordTileTransfer } from '../../core/games/tile-transfer-progress'
  import type { Workspace } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  let reward = $state<WorkshopReward | null>(null)
  let {
    workspace,
    store,
    onWorkspace,
    onCorrect,
    activities,
    title,
  }: {
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
    onCorrect: (e: HTMLElement | undefined) => void
    activities: Activity[]
    title: string
  } = $props()
  type History = { id: string; correct: boolean }
  function history(w: Workspace): History[] {
    const v = w.state.progress.manipulativePracticeV1
    return Array.isArray(v)
      ? v.filter(
          (x): x is { id: string; correct: boolean } =>
            !!x &&
            typeof x === 'object' &&
            !Array.isArray(x) &&
            typeof x.id === 'string' &&
            typeof x.correct === 'boolean',
        )
      : []
  }
  function activityOrder(w: Workspace) {
    return prioritizeActivities(activities, history(w), tileTransferHistory(w.state.progress, activities))
  }
  const key = untrack(() => 'tile:' + activities[0]?.id)
  // Restore once per mounted workshop; subsequent saves must not reset an active round.
  const initial = untrack(() => tileCheckpoint(workspace.state, key, activities, activityOrder(workspace)))
  let independent = $state(initial.independent),
    ordered = $state<Activity[]>(initial.ordered)
  let cursor = $state(initial.cursor),
    placed = $state<string[]>(initial.placed),
    checked = $state(initial.checked),
    transferChoice = $state(initial.transferChoice),
    transferChecked = $state(initial.transferChecked),
    busy = $state(false),
    issue = $state(''),
    dragged = $state(''),
    panel = $state<HTMLElement>()
  let a = $derived(ordered[cursor])
  let correct = $derived(!!a && checkActivity(a, placed))
  let meaningHistory = $derived(tileTransferHistory(workspace.state.progress, activities))
  let meaningTotal = $derived(activities.filter(item => item.transfer).length)
  let meaningCorrect = $derived([...meaningHistory.values()].filter(Boolean).length)
  async function persist(
    nextPlaced: string[],
    nextCursor = cursor,
    nextChecked = checked,
    mode = independent,
    nextOrder = ordered,
    nextTransferChoice = nextCursor === cursor && nextChecked ? transferChoice : '',
    nextTransferChecked = nextCursor === cursor && nextChecked ? transferChecked : false,
    assessTransfer = false,
  ) {
    if (busy) return
    busy = true
    issue = ''
    try {
      onWorkspace(
        await store.update(workspace.localRevision, s => {
          if (assessTransfer && a) recordTileTransfer(s, a, nextTransferChoice)
          saveRound(s, key, {
            order: nextOrder.map(x => x.id),
            cursor: nextCursor,
            placed: nextPlaced,
            checked: nextChecked,
            independent: mode,
            transferId: nextOrder[nextCursor]?.id ?? '',
            transferChoice: nextTransferChoice,
            transferChecked: nextTransferChecked,
          })
        }),
      )
      placed = nextPlaced
      cursor = nextCursor
      checked = nextChecked
      independent = mode
      ordered = nextOrder
      transferChoice = nextTransferChoice
      transferChecked = nextTransferChecked
    } catch {
      issue = 'Save failed. Previous checkpoint protected.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      busy = false
    }
  }
  function add(id: string, index = placed.length) {
    if (!checked && !busy && a) void persist(place(a, placed, id, index))
  }
  function remove(id: string) {
    if (!checked && !busy) void persist(placed.filter(x => x !== id))
  }
  function move(id: string, d: number) {
    const i = placed.indexOf(id)
    if (i + d >= 0 && i + d < placed.length) add(id, i + d)
  }
  async function submit() {
    if (!a || busy || checked || placed.length !== a.solution.length) return
    busy = true
    issue = ''
    const entry = { id: a.id, correct }
    try {
      let earned: WorkshopReward | undefined
      onWorkspace(
        await store.update(workspace.localRevision, s => {
          earned = recordWorkshop(s, entry.id, correct, independent)
          saveRound(s, key, { order: ordered.map(x => x.id), cursor, placed: [...placed], checked: true, independent })
        }),
      )
      reward = earned ?? null
      checked = true
      if (correct) onCorrect(panel)
    } catch {
      issue = 'Save failed. Your previous checkpoint is protected.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      busy = false
    }
  }
  function chooseTransfer(option: string, assess = false) {
    if (!checked || transferChecked || !a?.transfer?.options.includes(option)) return
    void persist([...placed], cursor, checked, independent, ordered, option, assess, assess)
  }
  function next() {
    if (!checked || (a?.transfer && !transferChecked)) return
    if (cursor + 1 < ordered.length) {
      void persist([], cursor + 1, false)
      return
    }
    void persist([], 0, false, independent, activityOrder(workspace))
  }
</script>

{#if a}<article class="workshop" bind:this={panel}>
    <header>
      <h3>{title}</h3>
      <p>
        {a.course} · Activity {cursor + 1} of {ordered.length} · {independent
          ? 'Independent challenge'
          : 'Guided practice'}
      </p>
    </header>
    <svg viewBox="0 0 320 72" role="img" aria-label="Enchanted rune circle">
      <ellipse cx="160" cy="36" rx="100" ry="29" fill="none" stroke="#d6b574" /><ellipse
        cx="160"
        cy="36"
        rx="85"
        ry="22"
        fill="none"
        stroke="#af8acf"
        stroke-dasharray="3 5"
      /><text x="160" y="42" text-anchor="middle" fill="#f6dfae" font-size="20">✦ ✧ ✦</text>
    </svg>
    <label>
      <input
        type="checkbox"
        checked={independent}
        onchange={e => void persist([...placed], cursor, checked, e.currentTarget.checked)}
        disabled={busy || checked}
      /> Independent challenge — earn XP and fragment progress
    </label><WorkshopRewards {workspace} {reward} /><WorkshopCompanion {workspace} result={checked ? correct : null} />
    {#if meaningTotal}
      <p class="meaning-progress" aria-label="Meaning practice progress">
        Meaning checks: {meaningHistory.size}/{meaningTotal} practiced · {meaningCorrect} latest correct
      </p>
    {/if}
    <h4>{a.prompt}</h4>
    <p>Drag tiles into the circle or select them. Use the arrow buttons to rearrange; remove a tile to try another.</p>
    <div
      class="runes"
      role="group"
      aria-label="Answer order"
      ondragover={e => e.preventDefault()}
      ondrop={e => {
        e.preventDefault()
        if (dragged) add(dragged)
        dragged = ''
      }}
    >
      {#each placed as id, i (id)}<div class="rune">
          <button
            class="portal"
            disabled={checked || busy}
            onclick={() => remove(id)}
            aria-label={'Remove ' + a.tiles.find(t => t.id === id)?.label}
          >
            {a.tiles.find(t => t.id === id)?.label} ×
          </button>
          <div>
            <button disabled={checked || busy || i === 0} onclick={() => move(id, -1)} aria-label="Move tile left">
              ←
            </button><button
              disabled={checked || busy || i === placed.length - 1}
              onclick={() => move(id, 1)}
              aria-label="Move tile right"
            >
              →
            </button>
          </div>
        </div>{/each}
      {#if !placed.length}<span>Place your runes here</span>{/if}
    </div>
    <div class="tiles">
      {#each a.tiles.filter(t => !placed.includes(t.id)) as tile}<button
          class="portal"
          draggable={!checked && !busy}
          ondragstart={e => {
            dragged = tile.id
            e.dataTransfer?.setData('text/plain', tile.id)
          }}
          ondragend={() => (dragged = '')}
          disabled={checked || busy}
          onclick={() => add(tile.id)}
        >
          {tile.label}
        </button>{/each}
    </div>
    {#if issue}<p role="alert">{issue}</p>{/if}
    {#if checked}<div class="feedback" role="status">
        <strong>{correct ? '✓ Correct' : '✗ Needs practice'}</strong>
        <p>{a.why}</p>
        <p>Solution: {a.solution.map(id => a.tiles.find(t => t.id === id)?.label).join(' + ')}</p>
      </div>
      {#if a.transfer}
        {@const transfer = a.transfer}
        <section class="meaning" aria-label="Apply the word">
          <h4>Apply the word</h4>
          <p>{transfer.prompt}</p>
          <div class="meaning-options">
            {#each transfer.options as option}
              <button
                class="portal"
                aria-pressed={transferChoice === option}
                disabled={busy || transferChecked}
                onclick={() => chooseTransfer(option)}
              >
                {option}{#if transferChecked && option === transfer.answer}
                  ✓{/if}
              </button>
            {/each}
          </div>
          {#if transferChecked}
            <div class="feedback" role="status">
              <strong>{transferChoice === transfer.answer ? '✓ Meaning applied' : '✗ Revisit the meaning'}</strong>
              <p>{transfer.feedback[transfer.options.indexOf(transferChoice)]}</p>
              {#if transferChoice !== transfer.answer}
                <p><strong>Best response:</strong> {transfer.answer}</p>
                <p>{transfer.feedback[transfer.options.indexOf(transfer.answer)]}</p>
              {/if}
              <p><strong>Rehearse as the teacher:</strong> {transfer.rehearse}</p>
            </div>
          {:else}
            <button
              class="portal"
              disabled={busy || !transferChoice}
              onclick={() => chooseTransfer(transferChoice, true)}
            >
              Check meaning
            </button>
          {/if}
          <small>
            Meaning practice follows the word-building feedback. Your results are saved separately and do not award
            extra XP or change independent mastery.
          </small>
        </section>
      {/if}
      <button class="portal" disabled={busy || (!!a.transfer && !transferChecked)} onclick={next}>
        Next activity
      </button>{:else}<button class="portal" disabled={busy || placed.length !== a.solution.length} onclick={submit}>
        {busy ? 'Saving…' : 'Check arrangement'}
      </button>{/if}
    <small>
      Your current round is saved automatically. Game progress is saved separately from OA mastery. Independent
      challenges qualify for shared rewards.
    </small>
  </article>{/if}

<style>
  .workshop {
    background: linear-gradient(145deg, #35214e, #22172f);
    border: 1px solid #b399cd;
    border-radius: 12px;
    padding: 1rem;
    color: #fff0dc;
    display: grid;
    gap: 0.6rem;
  }
  .workshop h3,
  .workshop h4,
  .workshop p {
    margin: 0.15rem 0;
  }
  .workshop svg {
    width: 100%;
    max-height: 80px;
  }
  .runes,
  .tiles {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    padding: 0.7rem;
    border: 1px dashed #b399cd;
    border-radius: 12px;
    min-height: 64px;
  }
  .rune {
    display: grid;
    gap: 0.2rem;
  }
  .rune div {
    display: flex;
    justify-content: center;
    gap: 0.2rem;
  }
  .workshop button {
    min-height: 44px;
  }
  .rune div button {
    min-width: 44px;
    color: #fff0dc;
    background: #49305e;
    border: 1px solid #b399cd;
    border-radius: 4px;
  }
  .meaning-progress {
    color: #f6dfae;
  }
  .meaning {
    display: grid;
    gap: 0.5rem;
    padding: 0.75rem;
    border: 1px solid #b399cd;
    border-radius: 8px;
  }
  .meaning-options {
    display: grid;
    gap: 0.4rem;
  }
  .meaning button {
    text-align: left;
    white-space: normal;
  }
  .meaning button[aria-pressed='true'] {
    outline: 3px solid #e5c878;
  }
  .feedback {
    background: #f8eedc;
    color: #302337;
    padding: 0.7rem;
    border-radius: 8px;
  }
</style>

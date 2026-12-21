<script lang="ts">
  import { untrack } from 'svelte'
  import { matchingCheckpoint, saveMatchingCheckpoint } from '../../core/games/workshop-checkpoints'
  import { recordWorkshop, type WorkshopReward } from '../../core/games/workshop-rewards'
  import WorkshopRewards from './WorkshopRewards.svelte'
  import WorkshopCompanion from './WorkshopCompanion.svelte'
  import { gradeMatch, matchingRound, matchingDisplayOrder, type MatchPack } from '../../core/games/matching-engine'
  import type { Workspace } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  let reward = $state<WorkshopReward | null>(null)
  let {
    pack,
    workspace,
    store,
    onWorkspace,
    onCorrect,
  }: {
    pack: MatchPack
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
    onCorrect: (e: HTMLElement | undefined) => void
  } = $props()
  // Restore once per mounted workshop; subsequent saves must not reset an active round.
  const initial = untrack(() => matchingCheckpoint(workspace.state, pack))
  let items = $state(initial.items)
  let independent = $state(initial.independent)
  let displayItems = $derived(matchingDisplayOrder(pack, items))
  let lastResult = $state<boolean | null>(null)
  let selected = $state(''),
    answers = $state<Record<string, string>>(initial.answers),
    busy = $state(false),
    issue = $state(''),
    panel = $state<HTMLElement>()
  let done = $derived(items.every(i => Object.hasOwn(answers, i.id)))
  let score = $derived(items.filter(i => gradeMatch(pack, i.id, answers[i.id] ?? '')).length)
  async function assign(target: string) {
    const id = selected
    if (!id || busy || Object.hasOwn(answers, id)) return
    busy = true
    issue = ''
    const correct = gradeMatch(pack, id, target)
    try {
      let earned: WorkshopReward | undefined
      onWorkspace(
        await store.update(workspace.localRevision, s => {
          const saved = matchingCheckpoint(s, pack)
          if (Object.hasOwn(saved.answers, id)) throw Error('Already saved')
          earned = recordWorkshop(s, pack.id + ':' + id, correct, independent)
          saveMatchingCheckpoint(
            s,
            pack,
            { ...saved.answers, [id]: target },
            independent,
            items.map(i => i.id),
          )
        }),
      )
      reward = earned ?? null
      answers = { ...answers, [id]: target }
      lastResult = correct
      selected = ''
      if (correct) onCorrect(panel)
    } catch {
      issue = 'Save failed. Previous checkpoint protected.'
      const latest = await store.read().catch(() => null)
      if (latest) {
        onWorkspace(latest)
        const saved = matchingCheckpoint(latest.state, pack)
        answers = saved.answers
        items = saved.items
        independent = saved.independent
      }
    } finally {
      busy = false
    }
  }
  async function persistMode(mode: boolean) {
    if (busy || Object.keys(answers).length) return
    busy = true
    issue = ''
    try {
      onWorkspace(
        await store.update(workspace.localRevision, s => {
          const saved = matchingCheckpoint(s, pack)
          if (Object.keys(saved.answers).length) throw Error('Round already started')
          saveMatchingCheckpoint(
            s,
            pack,
            {},
            mode,
            items.map(i => i.id),
          )
        }),
      )
      independent = mode
    } catch {
      issue = 'Could not save challenge mode. Previous checkpoint protected.'
      const latest = await store.read().catch(() => null)
      if (latest) {
        onWorkspace(latest)
        const saved = matchingCheckpoint(latest.state, pack)
        answers = saved.answers
        items = saved.items
        independent = saved.independent
      }
    } finally {
      busy = false
    }
  }
  async function replay() {
    if (busy) return
    busy = true
    issue = ''
    try {
      let next = items
      onWorkspace(
        await store.update(workspace.localRevision, s => {
          const raw = s.progress.manipulativePracticeV1
          const history = Array.isArray(raw)
            ? raw.filter(
                (h): h is { id: string; correct: boolean } =>
                  !!h &&
                  typeof h === 'object' &&
                  !Array.isArray(h) &&
                  typeof h.id === 'string' &&
                  typeof h.correct === 'boolean',
              )
            : []
          next = matchingRound(pack, history)
          saveMatchingCheckpoint(
            s,
            pack,
            {},
            independent,
            next.map(i => i.id),
          )
        }),
      )
      items = next
      answers = {}
      selected = ''
      lastResult = null
      reward = null
    } catch {
      issue = 'Could not reset round. Your checkpoint is protected.'
    } finally {
      busy = false
    }
  }
</script>

<article class="matching" bind:this={panel}>
  <h3>{pack.title}</h3>
  <p>
    {pack.course} · {Object.keys(answers).length}/{items.length} matched · {score} correct · {pack.items.length} total cards
    in bank
  </p>
  <label>
    <input
      type="checkbox"
      checked={independent}
      onchange={e => void persistMode(e.currentTarget.checked)}
      disabled={busy || Object.keys(answers).length > 0}
    /> Independent challenge — earn XP and fragment progress
  </label><WorkshopRewards {workspace} {reward} /><WorkshopCompanion {workspace} result={lastResult} />
  <p>Choose a scenario, then its matching concept. You can also drag a scenario onto a concept.</p>
  {#if pack.targets.some(t => t.group)}<div class="weave" aria-label="Concept weaving progress">
      <svg viewBox="0 0 320 130" role="img" aria-label="Two groups of strands join into skilled understanding">
        {#each pack.targets as target, i}<path
            d={'M 12 ' + (12 + i * 15) + ' C 130 ' + (12 + i * 15) + ', 160 65, 295 65'}
            fill="none"
            stroke={items.some(item => item.target === target.id && gradeMatch(pack, item.id, answers[item.id] ?? ''))
              ? '#e9cb85'
              : target.group === pack.targets[0].group
                ? '#78b69e'
                : '#ae91d9'}
            stroke-width="5"
            opacity={items.some(item => item.target === target.id && gradeMatch(pack, item.id, answers[item.id] ?? ''))
              ? 1
              : 0.35}
          />{/each}<circle cx="300" cy="65" r="12" fill="#e9cb85" /><text
          x="300"
          y="70"
          text-anchor="middle"
          fill="#302337"
        >
          ✦
        </text>
      </svg>
      <p>{score} of {items.length} strands restored.</p>
    </div>{/if}
  <div class="board">
    <div>
      <h4>Scenario cards</h4>
      {#each displayItems as item}<button
          class="portal"
          aria-pressed={selected === item.id}
          draggable={!busy && !Object.hasOwn(answers, item.id)}
          disabled={busy || Object.hasOwn(answers, item.id)}
          onclick={() => (selected = item.id)}
          ondragstart={e => {
            selected = item.id
            e.dataTransfer?.setData('text/plain', item.id)
          }}
        >
          {item.label}{#if Object.hasOwn(answers, item.id)}
            {gradeMatch(pack, item.id, answers[item.id]) ? '✓' : '✗'}{/if}
        </button>{/each}
    </div>
    <div>
      <h4>Concept gates</h4>
      {#each [...new Set(pack.targets.map(t => t.group ?? ''))] as group}{#if group}<h5>
            {group}
          </h5>{/if}{#each pack.targets.filter(t => (t.group ?? '') === group) as target}<button
            class="portal"
            disabled={busy}
            onclick={() => assign(target.id)}
            ondragover={e => e.preventDefault()}
            ondrop={e => {
              e.preventDefault()
              void assign(target.id)
            }}
          >
            {target.label}
          </button>{/each}{/each}
    </div>
  </div>
  {#if issue}<p role="alert">{issue}</p>{/if}
  <div aria-live="polite">
    {#each displayItems.filter(i => Object.hasOwn(answers, i.id)) as item}
      {@const chosen = pack.targets.find(t => t.id === answers[item.id])}
      {@const expected = pack.targets.find(t => t.id === item.target)}
      <section class="match-feedback">
        <p>
          <strong>{gradeMatch(pack, item.id, answers[item.id]) ? '✓' : '✗'} {item.label}</strong> — Correct concept: {expected?.label}.
          {item.why}
        </p>
        {#if chosen && chosen.id !== expected?.id}
          <p>
            <strong>You selected:</strong>
            {chosen.label}.{#if chosen.description}
              {chosen.description}{/if}
          </p>
          {#if expected?.description}<p><strong>Key distinction:</strong> {expected.description}</p>{/if}
        {/if}
        {#if item.application}<p><strong>Apply it in the classroom:</strong> {item.application}</p>{/if}
      </section>
    {/each}
  </div>
  {#if done}<button class="portal" disabled={busy} onclick={replay}>Replay round</button>{/if}
  <small>
    Submitted matches are saved automatically. Return later to resume your round. Game progress is saved separately from
    OA mastery. Independent challenges qualify for shared rewards.
  </small>
</article>

<style>
  .matching {
    background: #271939;
    color: #fff0dc;
    border: 1px solid #b399cd;
    border-radius: 12px;
    padding: 1rem;
  }
  .board {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
    gap: 1rem;
  }
  .board div {
    display: grid;
    gap: 0.4rem;
    align-content: start;
  }
  .board button {
    min-height: 44px;
    white-space: normal;
    text-align: left;
  }
  .board button[aria-pressed='true'] {
    outline: 3px solid #e5c878;
  }
  .match-feedback {
    border-top: 1px solid #b399cd;
    padding: 0.4rem 0;
  }
  .matching p {
    margin: 0.5rem 0;
  }
  .weave {
    background: #21152e;
    border: 1px solid #a68ac8;
    border-radius: 10px;
    padding: 0.5rem;
  }
  .weave svg {
    display: block;
    width: 100%;
    max-height: 130px;
  }
  .weave p {
    text-align: center;
    color: #ffe1a2;
  }
</style>

<script lang="ts">
  import { tick } from 'svelte'
  import GameBanner from '../games/GameBanner.svelte'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import {
    oracleFrom,
    oracleItem,
    oracleOptions,
    oracleSummary,
    startOracle,
    scanOracle,
    chooseOracle,
    saveOracleReflection,
    reviewOracle,
    finishOracle,
  } from '../../core/d669-oracle'
  import { gameGuardian } from '../../core/games/guardian'
  import { oracleMendingPending } from '../../core/games/session'
  import PortalArrow from '../PortalArrow.svelte'
  import './d669.css'
  let {
    workspace,
    store,
    onWorkspace,
    onCorrect,
  }: {
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
    onCorrect: (element: HTMLElement | undefined) => void
  } = $props()
  let oracle = $derived(oracleFrom(workspace.state.progress))
  let round = $derived(oracle.round)
  let item = $derived(round && oracleItem(round))
  let summary = $derived(oracleSummary(workspace.state.progress))
  let companion = $derived(gameGuardian(workspace.state))
  let pending = $derived(!!round && oracleMendingPending(workspace.state, round.mode, round.id))
  let busy = $state(false),
    issue = $state(''),
    draft = $state(''),
    dirty = $state(false),
    saved = $state(false)
  let anchor = $state<HTMLElement>()
  $effect(() => {
    const saved = round?.reflection ?? ''
    if (!dirty) draft = saved
  })
  async function change(edit: (s: WorkspaceState) => void, focus = false) {
    if (busy) return false
    busy = true
    issue = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, edit))
      if (focus) {
        await tick()
        anchor?.focus()
      }
      return true
    } catch {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      issue = 'Could not save. Review your latest checkpoint and try again.'
      return false
    } finally {
      busy = false
    }
  }
  async function choose(answer: string) {
    if ((await change(s => chooseOracle(s, answer), true)) && item?.answer === answer) onCorrect(anchor)
  }
  async function save(reveal = false) {
    const text = draft
    saved = false
    if (
      await change(s => {
        saveOracleReflection(s, text)
        if (reveal) reviewOracle(s)
      }, reveal)
    ) {
      dirty = false
      saved = !reveal
    }
  }
</script>

<section class="d669-course oracle" aria-label="Oracle Lens">
  <div class="d669-glass art-panel">
    <GameBanner game="oracle" label="Oracle Lens" />
    <div class="oracle-heading">
      <div class="lens" aria-hidden="true">✧</div>
      <div>
        <p class="eyebrow">Game Realm · D669</p>
        <h2>Oracle Lens</h2>
        <p>Investigate the evidence. Choose the teaching response. Explain your reasoning.</p>
      </div>
    </div>
    <p>
      {summary.completed} / {summary.total} investigations completed · {summary.unassistedCorrect} currently correct without
      a clue
    </p>
    <p class="note">
      Practice — not an official WGU question. Oracle results stay in your existing D669 record. No academic XP, mastery
      or crystals are awarded.
    </p>
    {#if companion}<details>
        <summary>Investigating with {companion.name}</summary>{#if companion.canon}<img
            alt={companion.name}
            width="64"
            height="64"
            style:object-fit="contain"
            style:filter={'hue-rotate(' + companion.hue + 'deg)'}
            src={import.meta.env.BASE_URL + 'assets/guardians/' + ('canon/' + companion.canon + '-guardian.webp')}
          />{/if}
        <p style:color={companion.accent}>{companion.stage ?? 'Stage unverified'} · {companion.personality}</p>
      </details>{/if}
    {#if issue}<p role="alert">{issue}</p>{/if}
    {#if !round || round.complete}<div class="d669-controls">
        <button
          class="portal"
          disabled={busy}
          onclick={() => {
            dirty = false
            void change(s => startOracle(s, 'diagnosis'), true)
          }}
        >
          Investigate a literacy difficulty
        </button><button
          class="portal"
          disabled={busy}
          onclick={() => {
            dirty = false
            void change(s => startOracle(s, 'classroom'), true)
          }}
        >
          Practice a teaching decision
        </button>
      </div>{/if}
    <a class="portal" href="#/observatory">OA readiness</a>
  </div>
  {#if round && item}
    <article class="d669-glass case-board art-panel" aria-label="Current investigation">
      <GameBanner game="oracle" label="Current investigation" />
      <div class="case-header">
        <span>{item.section}</span><span>
          {round.complete
            ? 'Case sealed'
            : round.choice !== null
              ? 'Explain your decision'
              : round.scanned
                ? 'Clue revealed'
                : 'Unassisted investigation'}
        </span>
      </div>
      <h3 tabindex="-1" bind:this={anchor}>{item.title}</h3>
      {#if pending}<p class="note">✧ Mending case — return to this skill without a clue.</p>{/if}{#if companion}<p
          class="note"
        >
          {companion.name}: {round.complete
            ? companion.lines.complete
            : round.choice !== null
              ? companion.lines[round.choice === item.answer ? 'correct' : 'miss']
              : 'Let’s examine the evidence together.'}
        </p>{/if}
      <div class="evidence">
        <strong>Classroom evidence</strong>
        <p>{item.context}</p>
        {#if item.student}<p>{item.student}</p>{/if}
      </div>
      {#if round.choice === null}
        <button class="portal scan" disabled={busy || round.scanned} onclick={() => change(scanOracle)}>
          ✧ Activate Oracle Lens — reveal a clue
        </button>
        {#if round.scanned}<div class="clue">
            <strong>Revealed evidence</strong>
            <p>{item.clue}</p>
            <small>This attempt is now guided.</small>
          </div>{/if}
        <h4>{item.prompt}</h4>
        <div class="d669-answers">
          {#each oracleOptions(round) as option}<button class="portal" disabled={busy} onclick={() => choose(option)}>
              {option}
            </button>{/each}
        </div>
      {:else}
        <div class="d669-feedback" class:correct={round.choice === item.answer} role="status">
          <strong>{round.choice === item.answer ? '✓ Correct teaching decision' : '✗ Review this decision'}</strong>
          <p>Your answer: {round.choice}</p>
          {#if round.choice !== item.answer}<p>Correct response: {item.answer}</p>{/if}
          <p>{item.why}</p>
          <p>{item.clue}</p>
        </div>
        {#if item.steps.length}<details>
            <summary>Teaching steps</summary>
            <ol>
              {#each item.steps as step}<li>{step}</li>{/each}
            </ol>
          </details>{/if}
        <h4>Explain and transfer</h4>
        <p>{item.transfer}</p>
        {#if !round.reviewed}<label for="oracle-reflection">Your teacher response</label><textarea
            id="oracle-reflection"
            rows="5"
            maxlength="4000"
            value={draft}
            disabled={busy}
            oninput={e => {
              draft = e.currentTarget.value
              dirty = true
              saved = false
            }}></textarea>{#if saved}<p class="note" role="status">✓ Response saved</p>{/if}
          <div class="d669-controls">
            <button class="portal" disabled={busy || !dirty} onclick={() => save()}>Save response</button><button
              class="portal"
              disabled={busy || !draft.trim()}
              onclick={() => save(true)}
            >
              Save and compare reasoning
            </button>
          </div>
          {#if dirty}<small>Unsaved response — save before leaving this room.</small>{/if}
        {:else}<p class="evidence">{round.reflection}</p>
          <div class="clue">
            <strong>Self-check — compare your reasoning</strong>
            <p>{item.why}</p>
            {#if item.feedbackPoints.length}<p>Consider these supplied feedback points:</p>
              <ul>
                {#each item.feedbackPoints as point}<li>{point}</li>{/each}
              </ul>{/if}{#if item.challenge}<details>
                <summary>Optional transfer challenge</summary>
                <p>{item.challenge}</p>
              </details>{/if}<small>Written responses are self-reviewed, not automatically graded.</small>
          </div>
          {#if !round.complete}<button class="portal" disabled={busy} onclick={() => change(finishOracle, true)}>
              Seal investigation <PortalArrow />
            </button>{:else}<p role="status">✦ Investigation saved. Choose your next investigation above.</p>{/if}{/if}
      {/if}
    </article>
  {/if}
</section>

<style>
  .oracle-heading {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .oracle-heading h2 {
    color: #ffe1a2;
    margin: 0.15rem 0;
  }
  .eyebrow {
    color: #e2c17e;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  .lens {
    flex: none;
    width: 72px;
    height: 72px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 3rem;
    color: #ffe5af;
    border: 3px double #d9b876;
    background: radial-gradient(circle, #6a5098, #231831);
    box-shadow: 0 0 22px #b48ae960;
  }
  .note {
    color: #dfd0e9;
    font-size: 0.9rem;
  }
  .case-header {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;
    color: #e5c98e;
    font-size: 0.85rem;
    margin-bottom: 1rem;
  }
  .evidence,
  .clue {
    background: #20142e;
    border: 1px solid #9f82bc;
    border-radius: 12px;
    padding: 1rem;
    margin: 0.8rem 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .clue {
    border-color: #e0ba71;
  }
  .scan {
    margin: 0.4rem 0;
  }
  .oracle textarea {
    display: block;
    width: 100%;
    box-sizing: border-box;
    color: #f8e9d6;
    background: #21162f;
    border: 1px solid #c6a66e;
    border-radius: 8px;
    padding: 0.8rem;
    font: inherit;
    margin: 0.5rem 0;
  }
  .oracle .d669-feedback {
    color: #31243b;
  }
  .oracle .d669-controls {
    margin: 0.8rem 0;
  }
  .oracle button:disabled {
    opacity: 0.65;
  }
</style>

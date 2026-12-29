<script lang="ts">
  import type { Course } from '../../core/courses'
  import { tick, onMount } from 'svelte'
  import { icon, rewardIcons } from './game-art'
  import GameBanner from './GameBanner.svelte'
  import BossArena from './BossArena.svelte'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import { legacyGameSession, type GameSession } from '../../core/games/session'
  import type { PrivateGameSession } from '../../core/games/private-game-session'
  import { gameQuestionById, lessonPosition, summarizeAnswers } from '../../core/games/analytics'
  import { gameGuardian } from '../../core/games/guardian'
  let {
    game = 'memory-constellation',
    course,
    adapter,
    workspace,
    store,
    onWorkspace,
    onCorrect,
    onReplay,
    onFinish,
  }: {
    game?: string
    course: Course<string>
    adapter?: PrivateGameSession
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
    onCorrect: (e: HTMLElement | undefined) => void
    onReplay: () => void
    onFinish: () => void
  } = $props()
  let session: GameSession = $derived(adapter?.engine ?? legacyGameSession)
  let questions = $derived(adapter?.questions ?? gameQuestionById)
  let position = $derived(adapter?.position ?? lessonPosition)
  let summarize = $derived(adapter?.summarize ?? summarizeAnswers)

  let r = $derived(session.gamesFrom(workspace.state).rounds[game])
  let b = $derived(r.board!)
  let clues = $derived(r.slots.map(s => questions.get(s.id)!))
  let choices = $derived(r.slots[0].options ?? [])
  let guardian = $derived(gameGuardian(workspace.state))
  let last = $derived(b.last && questions.get(b.last.clue))
  let summary = $derived(summarize(r.answers))
  // The Star Astrologer guards the constellation: each linked star breaks part of her ward; each wrong link costs a focus heart.
  let wrongLinks = $derived(Math.max(0, r.moves - b.linked.length))
  let ward = $derived(Math.max(0, 100 - Math.floor((b.linked.length * 100) / Math.max(1, r.slots.length))))
  let hearts = $derived(Math.max(0, 5 - wrongLinks))
  let starDamage = $derived(b.last?.correct ? Math.floor(100 / Math.max(1, r.slots.length)) : 0)
  let busy = $state(false),
    issue = $state(''),
    expanded = $state<string[]>([]),
    root = $state<HTMLElement>(),
    grid = $state<HTMLElement>()
  let announced = $state(false),
    flash = $state(false)
  let focusVersion = 0
  onMount(() => {
    const moved = () => {
      focusVersion++
    }
    document.addEventListener('focusin', moved)
    return () => document.removeEventListener('focusin', moved)
  })
  let fullClue = $derived(clues.find(c => expanded.includes(c.id)))
  function toggleFull(id: string) {
    expanded = expanded.includes(id) ? [] : [id]
  }
  async function change(fn: (s: WorkspaceState) => void) {
    if (busy) return false
    busy = true
    issue = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, fn))
      return true
    } catch {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      issue = 'Could not save. Your last checkpoint is protected.'
      return false
    } finally {
      busy = false
    }
  }
  function short(text: string) {
    if (text.length <= 90) return text
    const cut = text.slice(0, 87)
    return cut.slice(0, Math.max(cut.lastIndexOf(' '), 65)) + '…'
  }

  function focusStar(kind: 'clue' | 'answer', id?: string) {
    const list = Array.from(
      grid?.querySelectorAll<HTMLButtonElement>('button[data-star="' + kind + '"]:not([disabled])') ?? [],
    )
    ;(id ? list.find(e => e.dataset.clue === id) : list[0])?.focus({ preventScroll: true })
  }
  async function chooseClue(id: string, origin: HTMLButtonElement) {
    if (busy || b.linked.includes(id) || r.complete) return
    const version = focusVersion,
      owned = document.activeElement === origin
    if (b.selected === id) {
      if (owned) focusStar('answer')
      return
    }
    if (await change(s => session.selectMatchClue(s, id, game))) {
      await tick()
      if (owned && version === focusVersion && document.activeElement === origin) focusStar('answer')
    }
  }
  async function chooseAnswer(choice: string, origin: HTMLButtonElement) {
    if (busy || !b.selected || r.complete || b.linked.some(id => questions.get(id)?.answer === choice)) return
    const version = focusVersion,
      owned = document.activeElement === origin
    const id = b.selected,
      correct = questions.get(id)?.answer === choice
    flash = false
    if (await change(s => session.matchStar(s, choice, game))) {
      await tick()
      flash = true
      const mayMove =
        owned &&
        version === focusVersion &&
        (document.activeElement === origin || document.activeElement === document.body)
      if (correct) {
        onCorrect(root)
        if (r.complete) {
          announced = !!r.grants?.seal
          await tick()
          if (mayMove && version === focusVersion) root?.querySelector<HTMLButtonElement>('.result-replay')?.focus()
        } else if (mayMove) focusStar('clue')
      } else if (mayMove) focusStar('clue', id)
    }
  }
  function arrows(e: KeyboardEvent) {
    if (!e.key.startsWith('Arrow') || busy || !(e.target instanceof HTMLButtonElement) || !e.target.dataset.star) return
    e.preventDefault()
    const kind = e.target.dataset.star as 'clue' | 'answer'
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      focusStar(e.key === 'ArrowLeft' ? 'clue' : 'answer')
      return
    }
    const list = Array.from(
        grid?.querySelectorAll<HTMLButtonElement>('button[data-star="' + kind + '"]:not([disabled])') ?? [],
      ),
      i = list.indexOf(e.target)
    if (list.length) list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length].focus()
  }
  async function review() {
    const p = last && position(last)
    if (
      p &&
      (await change(s => course.study.updateStudy(s, d => course.study.selectLesson(d, p.section, p.lesson, p.topic))))
    )
      window.location.hash = '#/learn'
  }
</script>

<article class="game-card constellation art-panel" bind:this={root}>
  <GameBanner {game} complete={r.complete} label={r.complete ? 'Constellation complete' : 'Memory Constellation'} />
  <BossArena
    boss="astrologer"
    rematch={session.bossRematch(workspace.state, game)}
    {ward}
    {hearts}
    damage={r.complete ? 0 : starDamage}
    answered={r.moves}
    lastCorrect={r.complete ? undefined : b.last?.correct}
    {guardian}
  />
  <h2>Memory Constellation</h2>
  <p class="board-intro">
    Choose a clue star, then its matching answer. Link all five pairs. First-try accuracy earns a Seal at 80% or higher.
    No academic XP or Mending.
  </p>
  <div class="board-status" role="status">
    <span>
      {b.linked.length}/5 linked · {b.misses.length} first-try {b.misses.length === 1 ? 'miss' : 'misses'} · {r.moves} moves
    </span>{#if busy}<span>Saving…</span>{/if}
  </div>
  {#if issue}<p role="alert">{issue}</p>{/if}
  <div class="column-labels">
    <h3>Clue stars</h3>
    <h3>Answer stars</h3>
  </div>
  <div class="match-grid" bind:this={grid} role="group" aria-label="Constellation matching board">
    <svg class="links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {#each b.linked as id (id)}<line
          data-link={id}
          x1="0"
          y1={10 + 20 * clues.findIndex(c => c.id === id)}
          x2="100"
          y2={10 + 20 * choices.indexOf(questions.get(id)!.answer)}
          visibility="visible"
          vector-effect="non-scaling-stroke"
        />{/each}
    </svg>
    <div class="star-column">
      {#each clues as clue, i (clue.id)}
        {@const text = clue.keyClue?.trim() || clue.prompt}
        {@const linked = b.linked.includes(clue.id)}
        <div class="star-cell">
          <button
            class="star clue"
            data-star="clue"
            data-clue={clue.id}
            class:linked
            class:wrong={flash && b.last?.clue === clue.id && !b.last.correct}
            aria-pressed={b.selected === clue.id}
            disabled={linked || r.complete}
            aria-disabled={busy || linked || r.complete}
            onkeydown={arrows}
            onclick={e => chooseClue(clue.id, e.currentTarget)}
          >
            <span class="star-icon" aria-hidden="true">{linked ? '✦' : '✧'}</span><span>
              {i + 1}. {short(text)}{#if linked}<small>✓ Linked</small>{/if}
            </span>
          </button>
          {#if text.length > 90}<button
              class="full"
              aria-expanded={expanded.includes(clue.id)}
              aria-label={(expanded.includes(clue.id) ? 'Hide full' : 'Show full') + ' clue ' + (i + 1)}
              onclick={() => toggleFull(clue.id)}
            >
              {expanded.includes(clue.id) ? 'Show less' : 'Show full'}
            </button>{/if}
        </div>
      {/each}
    </div>
    <div class="star-column">
      {#each choices as choice, i (choice)}
        {@const id = clues.find(c => c.answer === choice)!.id}
        {@const linked = b.linked.includes(id)}
        <button
          class="star answer"
          data-star="answer"
          data-answer-id={id}
          class:linked
          class:wrong={flash && b.last?.choice === choice && !b.last.correct}
          disabled={linked || r.complete || !b.selected}
          aria-disabled={busy || linked || r.complete || !b.selected}
          onkeydown={arrows}
          onclick={e => chooseAnswer(choice, e.currentTarget)}
        >
          <span class="star-icon" aria-hidden="true">{linked ? '✦' : '✧'}</span><span>
            {String.fromCharCode(65 + i)}. {choice}{#if linked}<small>✓ Linked</small>{/if}
          </span>
        </button>
      {/each}
    </div>
  </div>
  {#if fullClue}<div class="match-feedback">
      <strong>Full clue</strong>
      <p>{fullClue.keyClue?.trim() || fullClue.prompt}</p>
      <button class="portal" onclick={() => (expanded = [])}>Close full clue</button>
    </div>{/if}
  {#if last && b.last}<div class="match-feedback" class:miss={!b.last.correct} role="status">
      <strong>{b.last.correct ? '✓ Stars linked' : '✗ Not quite'}</strong>{#if !b.last.correct}<p>
          Selected clue: {last.keyClue || last.prompt}
        </p>
        <p>Your match: {b.last.choice}</p>{/if}
      <p>Correct match: {last.answer}</p>
      <p>{last.why}</p>
      {#if guardian}<p>
          {guardian.name}: {guardian.lines[b.last.correct ? 'correct' : 'miss']}
        </p>{/if}{#if position(last)}<button class="portal" onclick={review}>Review this lesson</button>{/if}
    </div>{/if}
  {#if r.complete}<section class="board-result">
      <h3>Constellation complete</h3>
      <p>{summary.correct}/5 first-try matches · {summary.score}%</p>
      {#if announced}<p role="status">
          <img class="reward-icon" src={icon(rewardIcons.seal)} alt="" /> Realm Seal +25 XP
        </p>{/if}<button class="portal result-replay" onclick={onReplay}>Replay</button>
      <button class="portal" onclick={onFinish}>Return to Game Realm</button>
    </section>{/if}
</article>

<style>
  .constellation {
    padding: 0.7rem;
    background: radial-gradient(ellipse at 50% 15%, #3b285d, #21162e 68%);
    border: 1px solid #d4b576;
    border-radius: 12px;
    color: #fff0dc;
    min-width: 0;
  }
  h2 {
    font-size: 1.35rem;
    margin: 0.2rem 0;
  }
  h3 {
    font-size: 0.9rem;
    margin: 0.15rem 0;
    color: #ffe0a5;
  }
  .board-intro {
    font-size: 0.85rem;
    margin: 0.3rem 0;
  }
  .board-status {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    color: #f3dca8;
    font-size: 0.8rem;
  }
  .column-labels,
  .match-grid {
    --channel: clamp(16px, 5vw, 64px);
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: var(--channel);
  }
  .match-grid {
    position: relative;
    margin: 0.5rem 0;
    isolation: isolate;
  }
  .links {
    position: absolute;
    left: calc(50% - var(--channel) / 2);
    top: 0;
    width: var(--channel);
    height: 100%;
    overflow: visible;
    pointer-events: none;
    z-index: 0;
  }
  .links line {
    stroke: #ffe3a0;
    stroke-width: 2.5;
    filter: drop-shadow(0 0 4px #ffc96a);
  }
  .star-column {
    display: grid;
    grid-template-rows: repeat(5, minmax(0, 1fr));
    min-width: 0;
    z-index: 1;
  }
  .star-cell {
    min-width: 0;
    position: relative;
    display: flex;
    align-items: center;
    padding-block: 0.18rem;
  }
  .star-cell:has(.full) {
    padding-bottom: 1.35rem;
  }
  .star-column > .answer {
    align-self: center;
  }
  .star {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    width: 100%;
    min-height: 44px;
    text-align: left;
    overflow-wrap: anywhere;
    border: 1px solid #b89bd2;
    border-radius: 9px;
    background: #35234d;
    color: #fff2e2;
    font-size: 0.82rem;
    line-height: 1.3;
    padding: 0.35rem 0.45rem;
  }
  .star-icon {
    color: #efd3ff;
    font-size: 1.25rem;
    flex: none;
  }
  .star[aria-pressed='true'] {
    outline: 2px solid #ffe0a5;
    background: #59407c;
  }
  .star.linked {
    border-color: #e6c57e;
    background: #3b403b;
    color: #ffebbc;
    opacity: 1;
  }
  .linked .star-icon {
    color: #ffde89;
    text-shadow: 0 0 8px #ffd27a;
  }
  .star small {
    display: block;
    color: #ffe0a5;
    font-size: 0.7rem;
  }
  .star:is(:disabled, [aria-disabled='true']):not(.linked) {
    opacity: 0.65;
  }
  .star.wrong {
    outline: 2px solid #efa9af;
    animation: soft-miss 0.45s ease-out;
  }
  .full {
    position: absolute;
    bottom: 0;
    left: 0.3rem;
    background: none;
    border: none;
    color: #e7caef;
    text-decoration: underline;
    font-size: 0.72rem;
    min-height: 24px;
  }
  .match-feedback {
    background: #34264a;
    border: 1px solid #d6bc8b;
    border-radius: 8px;
    padding: 0.6rem;
    font-size: 0.85rem;
  }
  .match-feedback.miss {
    border-color: #e1a6b0;
  }
  .match-feedback p {
    margin: 0.25rem 0;
  }
  .board-result {
    margin-top: 0.5rem;
  }
  .board-result h3 {
    font-size: 1.15rem;
  }
  .board-result p {
    margin: 0.3rem 0;
  }
  @keyframes soft-miss {
    50% {
      box-shadow: 0 0 8px #e6a3b588;
    }
  }
  :global(.school.still) .star.wrong,
  :global(.school.magic-paused) .star.wrong {
    animation: none;
  }
  @media (max-width: 700px) {
    .constellation {
      padding: 0.45rem;
    }
    .match-grid,
    .column-labels {
      --channel: 18px;
    }
    .star {
      font-size: 0.75rem;
      padding: 0.3rem;
      gap: 0.2rem;
    }
    .star-icon {
      font-size: 1rem;
    }
  }
</style>

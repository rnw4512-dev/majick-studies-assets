<script lang="ts">
  import { gameKind } from '../../core/games/game-course'
  import type { Course } from '../../core/courses'
  import { tick, onMount } from 'svelte'
  import { icon, rewardIcon, rewardIcons } from './game-art'
  import GameBanner from './GameBanner.svelte'
  import EvidenceCard from '../study/EvidenceCard.svelte'
  import ReasoningReflection from '../study/ReasoningReflection.svelte'
  import BossArena from './BossArena.svelte'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import { legacyGameSession, type GameSession, isBossGame, bossFor } from '../../core/games/session'
  import type { PrivateGameSession } from '../../core/games/private-game-session'
  import { investigationById, academicBankIds, isClassification } from '../../core/games/realm-content'
  import { gameGuardian } from '../../core/games/guardian'
  import { summarizeAnswers, lessonPosition, gameQuestionById } from '../../core/games/analytics'
  let {
    course,
    adapter,
    workspace,
    store,
    game,
    title,
    scenes,
    onWorkspace,
    onCorrect,
    onFinish,
    onReplay,
    onNextChapter,
  }: {
    course: Course<string>
    adapter?: PrivateGameSession
    workspace: Workspace
    store: LocalWorkspaceStore
    game: string
    title: string
    scenes: readonly string[]
    onWorkspace: (w: Workspace) => void
    onCorrect: (e: HTMLElement | undefined) => void
    onFinish: () => void
    onReplay?: () => void
    onNextChapter?: () => void
  } = $props()
  let session: GameSession = $derived(adapter?.engine ?? legacyGameSession)
  let questions = $derived(adapter?.questions ?? gameQuestionById)
  let position = $derived(adapter?.position ?? lessonPosition)
  let summarize = $derived(adapter?.summarize ?? summarizeAnswers)

  let r = $derived(session.gamesFrom(workspace.state).rounds[game])
  let q = $derived(r && session.currentGameQuestion(r))
  let answer = $derived(r?.answers[r.index])
  let slot = $derived(r?.slots[r.index])
  // Private case lookups never fall through to a compiled-course bank.
  let investigation = $derived(!adapter && q && investigationById.get(q.id))
  let privateInvestigation = $derived(adapter && q && adapter.material.investigation(q.id))
  let hasInvestigation = $derived(!!(investigation || privateInvestigation))
  let classification = $derived(isClassification(game))
  let classroomPractice = $derived(
    !adapter && course.id === 'D670' && (!!investigation || gameKind(game) === 'section-sort'),
  )
  let selectedRationale = $derived(
    q && answer && !answer.correct ? q.distractorRationales?.[q.options.indexOf(answer.choice)] : undefined,
  )
  function optionLabel(value: string) {
    return value
  }
  let expected = $derived(q ? session.gameExpected(game, q) : '')
  let gameCorrect = $derived(!!answer?.correct && answer.judgmentCorrect !== false)
  let realm = $derived(!game.startsWith('whispering-library-'))
  let ward = $derived(r ? session.gauntletWard(r) : 100)
  let damage = $derived(r && answer?.correct ? session.gauntletWard(r, r.answers.length - 1) - ward : 0)
  let hearts = $derived(Math.max(0, 5 - (r?.answers.filter(a => !a.correct && !a.repair).length ?? 0)))
  let options = $derived(r ? session.gameOptions(r) : [])
  let guardian = $derived(gameGuardian(workspace.state))
  let result = $derived(r ? summarize(r.answers) : undefined)
  let number = $derived(r ? r.slots.slice(0, r.index).filter(s => !s.repair).length + 1 : 1)
  let busy = $state(false),
    issue = $state(''),
    anchor = $state<HTMLElement>(),
    nextButton = $state<HTMLButtonElement>(),
    card = $state<HTMLElement>()
  let earned = $state<string[]>([]),
    reaction = $state(0),
    queued = $state<{ index: number; id: string; option: number } | null>(null),
    keyNotice = $state('')
  let seconds = $state(30),
    lastIndex = -1
  $effect(() => {
    if (r && r.index !== lastIndex) {
      lastIndex = r.index
      seconds = 30
    }
  })
  onMount(() => {
    anchor?.focus({ preventScroll: true })
    const top = anchor?.getBoundingClientRect()
    if (anchor && top && (top.top < 0 || top.bottom > innerHeight))
      anchor.scrollIntoView({ block: 'start', behavior: 'auto' })
    const timer = setInterval(() => {
      if (r?.lightning && !r.complete && !answer && !busy && !document.hidden && seconds > 0) seconds--
    }, 1000)
    return () => clearInterval(timer)
  })
  async function change(fn: (s: WorkspaceState) => void) {
    if (busy) return false
    busy = true
    issue = ''
    keyNotice = ''
    let ok = false
    try {
      onWorkspace(await store.update(workspace.localRevision, fn))
      ok = true
      return true
    } catch {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      issue = 'Save failed. Your last checkpoint is protected.'
      return false
    } finally {
      busy = false
      const pending = queued
      queued = null
      if (ok && pending) {
        await tick()
        if (
          card?.isConnected &&
          r.index === pending.index &&
          q?.id === pending.id &&
          !answer &&
          session.canAnswerGame(r) &&
          options[pending.option] &&
          options[pending.option] !== r.removed
        )
          void submit(options[pending.option])
        else keyNotice = 'Queued answer no longer applies.'
      }
    }
  }
  async function reactToAnswer() {
    await tick()
    if (!r.answers[r.index]) return
    reaction++
    if (r.answers[r.index].correct && r.answers[r.index].judgmentCorrect !== false) onCorrect(card)
    await tick()
    nextButton?.focus()
  }
  async function submit(choice: string) {
    if (!q || answer || !session.canAnswerGame(r) || choice === r.removed) return
    if (await change(s => session.answerGame(s, game, choice))) await reactToAnswer()
  }
  async function revealEvidence(index: number) {
    if (await change(s => session.inspectEvidence(s, game, index))) {
      await tick()
      if (!privateInvestigation && session.canAnswerGame(r) && innerWidth < 820) {
        const first = card?.querySelector<HTMLButtonElement>('.game-options button:not(:disabled)')
        first?.focus({ preventScroll: true })
        first?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }
    }
  }
  async function judge(value: 'valid' | 'hexed') {
    if (await change(s => session.judgeHex(s, game, value))) {
      await tick()
      if (value === 'valid') await reactToAnswer()
      else anchor?.focus({ preventScroll: true })
    }
  }
  async function next() {
    if (await change(s => session.advanceGame(s, game))) {
      await tick()
      if (r.complete) {
        const g = r.grants
        earned = [
          ...(g?.seal ? ['Realm Seal +25 XP'] : []),
          ...(g?.fragment ? ['+1 egg fragment'] : []),
          ...(g?.lore ? [g.lore === 9 ? 'Lore pages 1–9 unlocked' : g.lore + ' lore pages unlocked'] : []),
          ...(g?.sparks ? ['Mending Sparks: ' + g.sparks] : []),
        ]
        if (earned.length) onCorrect(card)
      }
      anchor?.focus({ preventScroll: true })
      anchor?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
  }
  async function review(id?: string) {
    const item = id ? questions.get(id) : q,
      p =
        item &&
        (position(item) ?? {
          section: Math.max(0, Number(item.section.replace('Section ', '')) - 1),
          lesson: 0,
          topic: 0,
        })
    if (
      p &&
      (await change(s => course.study.updateStudy(s, d => course.study.selectLesson(d, p.section, p.lesson, p.topic))))
    )
      window.location.hash = '#/learn'
  }
  function key(e: KeyboardEvent) {
    if (
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.repeat ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement ||
      e.target instanceof HTMLSelectElement
    )
      return
    if (busy) {
      const k = e.key.toLowerCase(),
        i = k.length === 1 && '12345'.includes(k) ? Number(k) - 1 : 'abcde'.indexOf(k)
      if (k.length === 1 && i >= 0 && q && !answer) {
        e.preventDefault()
        queued = { index: r.index, id: q.id, option: i }
      }
      return
    }
    if (
      e.key === 'Enter' &&
      answer &&
      !(e.target instanceof HTMLButtonElement) &&
      !(e.target instanceof HTMLAnchorElement)
    ) {
      e.preventDefault()
      void next()
      return
    }
    const k = e.key.toLowerCase(),
      i = k.length === 1 && '12345'.includes(k) ? Number(k) - 1 : 'abcde'.indexOf(k)
    if (
      !answer &&
      session.canAnswerGame(r) &&
      k.length === 1 &&
      i >= 0 &&
      i < options.length &&
      options[i] !== r.removed
    ) {
      e.preventDefault()
      void submit(options[i])
    }
  }
</script>

<svelte:window onkeydown={key} />
{#if r}<article class="game-card art-panel" class:correct-glow={gameCorrect || r.complete} bind:this={card}>
    <GameBanner {game} complete={r.complete} label={r.complete ? title + ' · Round complete' : title} />
    {#if issue}<p role="alert">{issue}</p>{/if}
    <div class="save-status" role="status">{busy ? 'Saving…' : keyNotice}</div>
    {#if !r.complete && q}
      <div class="game-meta">
        <span>{title}</span><span>
          {r.slots[r.index].repair
            ? 'Mending question'
            : 'Question ' + number + ' / ' + r.slots.filter(s => !s.repair).length}
        </span>
      </div>
      <p class="scene-line">
        {r.slots[r.index].repair
          ? 'A page returns for mending.'
          : scenes[Math.min(scenes.length - 1, Math.floor((number - 1) / 3))]}
      </p>
      <div class="question-heading">
        <h2 tabindex="-1" bind:this={anchor}>
          {classroomPractice && investigation
            ? 'Classroom case ' + number
            : gameKind(game) === 'memory-constellation'
              ? q.keyClue || q.prompt
              : q.prompt}
        </h2>
        {#if guardian}<div class="companion" data-testid="game-guardian">
            {#if guardian.canon}<img
                class:reaction={reaction > 0 && !!answer}
                alt={guardian.name}
                width="88"
                height="88"
                style:filter={'hue-rotate(' + guardian.hue + 'deg)'}
                src={import.meta.env.BASE_URL + 'assets/guardians/' + ('canon/' + guardian.canon + '-guardian.webp')}
              />{/if}
            <div>
              <strong>{guardian.name} · {guardian.species} · {guardian.stage ?? 'Stage unverified'}</strong>
              <p>{answer ? guardian.lines[gameCorrect ? 'correct' : 'miss'] : 'We have another page to discover.'}</p>
            </div>
          </div>{/if}
      </div>
      {#if gameCorrect && reaction > 0}<span class="card-poof" aria-hidden="true">✦</span>{/if}
      {#if isBossGame(game)}<BossArena
          boss={bossFor(game)}
          rematch={session.bossRematch(workspace.state, game)}
          {ward}
          {hearts}
          {damage}
          answered={r.answers.length}
          lastCorrect={r.answers.at(-1)?.repair ? undefined : r.answers.at(-1)?.correct}
          {guardian}
          conceptOptions={gameKind(game) === 'section-sort' ? options : []}
        />
        <div class="ward-panel" class:ward-broken={ward === 0}>
          <div class="ward-info">
            <label>Boss ward <progress aria-label="Boss ward" max="100" value={ward}></progress> {ward}%</label><span>
              Focus hearts: {hearts}/5
            </span><small>Visual challenge only — your earned rewards are safe.</small>
            <p class="battle-result" role="status">
              {#if answer}{#if answer.repair}{answer.correct
                    ? '✦ Mended — this page is restored. Mending never changes the boss ward.'
                    : 'Not yet — this page stays in Mending for next time.'}{:else if answer.correct}{damage > 0
                    ? '−' + damage + '% ward'
                    : 'Ward already broken'}{ward === 0 ? ' · ✦ Final blow!' : ''}{:else}The ward holds — use the
                  feedback and keep going.{/if}{:else}Choose your next strike.{/if}{#if hearts === 0}
                Your Guardian steadies you — keep going.{/if}
            </p>
          </div>
        </div>{/if}
      {#if classification}<small>
          Matching and sorting are practice only. No study attempts or academic XP are recorded.
        </small>{/if}
      {#if gameKind(game) === 'hex-breaker'}<div class="claim">
          <strong>⬡ Claim: {slot?.claim}</strong>
          <div class="mechanic-controls">
            <button
              class="portal"
              aria-pressed={slot?.judgment === 'valid'}
              disabled={busy || !!answer || !!slot?.judgment}
              onclick={() => judge('valid')}
            >
              Valid
            </button><button
              class="portal"
              aria-pressed={slot?.judgment === 'hexed'}
              disabled={busy || !!answer || !!slot?.judgment}
              onclick={() => judge('hexed')}
            >
              Hexed
            </button>
          </div>
          <small>Valid submits the claim. Hexed rejects it and opens the correction choices.</small>
        </div>{/if}
      {#if privateInvestigation}
        <section class="private-case-evidence" aria-label="Investigation evidence">
          <p>Inspect all three evidence cards before choosing.</p>
          {#each privateInvestigation.cards as evidence, i}
            {@const opened = slot?.inspected?.includes(i) ?? false}
            <div class="private-evidence-card">
              <button
                class="portal"
                data-testid={'evidence-' + i}
                aria-expanded={opened}
                aria-controls={'private-evidence-' + i}
                disabled={busy || !!answer || opened}
                onclick={() => revealEvidence(i)}
              >
                {opened ? 'Inspected: ' : 'Open evidence: '}{evidence.title}
              </button>
              <div id={'private-evidence-' + i} hidden={!opened}>
                {#if opened}<EvidenceCard card={evidence} />{/if}
              </div>
            </div>
          {/each}
        </section>
      {:else if investigation}<p class="case-decision">{investigation.decision}</p>
        <div class="evidence-grid">
          {#each investigation.evidence as evidence, i}<button
              class="portal scroll-card"
              class:opened={slot?.inspected?.includes(i) ?? false}
              data-testid={'evidence-' + i}
              aria-expanded={slot?.inspected?.includes(i) ?? false}
              disabled={busy || !!answer || slot?.inspected?.includes(i)}
              onclick={() => revealEvidence(i)}
            >
              {slot?.inspected?.includes(i) ? evidence : '✧ Open evidence ' + (i + 1)}
            </button>{/each}
        </div>
        <small>Open all three evidence cards before choosing.</small>{/if}
      {#if gameKind(game) !== 'hex-breaker' || slot?.judgment === 'hexed' || answer}<div
          class="game-options"
          class:locked-options={hasInvestigation && !session.canAnswerGame(r) && !answer}
          class:star-options={gameKind(game) === 'memory-constellation'}
        >
          {#if hasInvestigation && !session.canAnswerGame(r) && !answer}<small class="locked-hint">
              Open all three evidence cards to unlock these answers.
            </small>{/if}{#each options as option, i}
            <button
              class="portal"
              class:right={!!answer && option === expected}
              class:wrong={!!answer && answer.choice === option && !answer.correct}
              disabled={busy || !!answer || !session.canAnswerGame(r) || option === r.removed}
              onclick={() => submit(option)}
            >
              <span aria-hidden="true">{String.fromCharCode(65 + i)}.</span>
              {#if gameKind(game) === 'memory-constellation'}<span class="answer-star" aria-hidden="true">✧</span>{/if}
              {optionLabel(option)}{#if answer && answer.choice === option && gameKind(game) === 'section-sort'}
                <img class="reward-icon" src={icon(rewardIcons.pick)} alt="Your pick" />{/if}{#if option === r.removed}
                · Removed by Assist{/if}{#if answer && option === expected}
                ✓{/if}
            </button>
          {/each}
        </div>{/if}
      {#if gameKind(game) === 'memory-constellation'}<div
          class="constellation-links"
          aria-label="Constellation progress"
        >
          {#each r.slots as star, i}<span
              class:linked={r.answers[i]?.correct}
              class:missed={!!r.answers[i] && !r.answers[i].correct}
              aria-label={'Star ' + (i + 1) + (r.answers[i]?.correct ? ' linked' : ' not linked')}
            >
              ✦
            </span>{/each}
        </div>{/if}
      {#if answer}<div class="game-feedback" role="status" aria-live="polite">
          <strong>
            {gameCorrect ? '✓ Correct' : classification ? '✗ Not quite' : '✗ Needs mending'}{answer.assisted
              ? ' · Assisted'
              : ''}
          </strong>
          <div class="comparison">
            {#if !answer.correct}<p class="miss"><b>Your answer</b> {answer.choice}</p>{/if}
            <p class="right-answer"><b>Correct answer</b> {optionLabel(expected)}</p>
          </div>
          {#if gameKind(game) === 'hex-breaker'}{#if slot?.judgment === 'hexed' && gameCorrect}<p>
                <img class="reward-icon" src={icon(rewardIcons.hex)} alt="" /> Hex shattered
              </p>{/if}
            <p>
              Claim judgment: {answer.judgmentCorrect ? 'Correct' : 'Incorrect'} · The claim was {slot?.claim ===
              q.answer
                ? 'valid'
                : 'hexed'}.
            </p>
            <p>Final answer: {answer.correct ? 'Correct' : 'Incorrect'}.</p>{/if}
          <p>{q.why}</p>
          {#if privateInvestigation}<p>
              <strong>How the evidence supports the decision:</strong>
              {privateInvestigation.explanation}
            </p>{/if}
          {#if (classroomPractice || privateInvestigation) && selectedRationale}<p>
              <strong>Why your choice does not fit:</strong>
              {selectedRationale}
            </p>{/if}
          {#if q.conceptRule && (!classification || classroomPractice)}<p>
              <strong>Apply this rule to a new situation:</strong>
              {q.conceptRule}
            </p>{/if}{#if !classification && q.conceptId && academicBankIds.has(q.id)}{#key q.id}<ReasoningReflection
                question={q}
                chosen={answer.choice}
                saved={course.study.studyFrom(workspace.state.progress).reflections?.[q.id] ?? ''}
                {busy}
                onSave={note =>
                  change(s => course.study.updateStudy(s, d => course.study.saveReasoning(d, q!.id, note)))}
              />{/key}{/if}{#if gameKind(game) !== 'memory-constellation' && q.distractorRationales?.length === q.options.length}<details>
              <summary>Review every answer choice</summary>
              <ul>
                {#each q.options as option, i}<li>
                    <strong>
                      {option === q.answer ? 'Correct: ' : option === answer.choice ? 'Your choice: ' : ''}{option}
                    </strong>
                    — {q.distractorRationales?.[i]}
                  </li>{/each}
              </ul>
            </details>{/if}{#if q.keyClue}<p>Key clue: {q.keyClue}</p>{/if}{#if q}<button
              class="review"
              onclick={() => review()}
            >
              Review this lesson
            </button>{/if}
        </div>
        <button class="portal next" bind:this={nextButton} disabled={busy} onclick={next}>Next question</button>{/if}

      <div class="game-meta">
        <span class="combo" class:milestone={r.streak === 3 || r.streak === 5}>
          ✦ {r.streak} combo
          <span
            class="combo-meter"
            role="meter"
            aria-label="Combo power"
            aria-valuemin="0"
            aria-valuemax="5"
            aria-valuenow={Math.min(r.streak, 5)}
          >
            {#each [1, 2, 3, 4, 5] as segment}<i class:filled={r.streak >= segment}></i>{/each}
          </span>
        </span><span>
          Mending: {Object.keys(session.gamesFrom(workspace.state).mending).length}
        </span>{#if r.lightning}<span>
            {seconds ? seconds + 's' : 'Time goal reached — keep answering'}
          </span>{/if}
      </div>
      {#if !answer && !classification}<button
          class="portal"
          disabled={busy || r.usedAssist || !guardian}
          onclick={() => change(s => session.assistGame(s, game))}
        >
          Guardian Assist {r.usedAssist ? '(used)' : '(once per round)'}
        </button><small>Assisted answers don't count as independent.</small>{#if r.assistId === q.id && q.keyClue}<p>
            Key clue: {q.keyClue}
          </p>{/if}{/if}
      {#if !realm}<details>
          <summary>Choose your story path</summary>
          <p>
            {r.routes?.[String(r.index)] === 'companion'
              ? 'Your Guardian explores the shelves.'
              : 'Follow the evidence into the archive.'}
          </p>
          <button
            class="portal"
            disabled={busy || !!answer}
            onclick={() => change(s => session.chooseGameRoute(s, game, 'evidence'))}
          >
            Follow the evidence
          </button><button
            class="portal"
            disabled={busy || !!answer}
            onclick={() => change(s => session.chooseGameRoute(s, game, 'companion'))}
          >
            Consult Guardian (story only)
          </button>
        </details>{/if}
    {:else if result}
      <h2 tabindex="-1" bind:this={anchor}>Round complete</h2>
      {#if isBossGame(game)}<BossArena
          boss={bossFor(game)}
          rematch={session.bossRematch(workspace.state, game)}
          {ward}
          {hearts}
          damage={0}
          answered={r.answers.length}
          lastCorrect={undefined}
          {guardian}
        />
        <p>
          {ward === 0 ? '✦ The boss ward is broken!' : 'The ward holds for now — retry whenever you are ready.'}
        </p>{/if}
      <p>
        {result.correct} / {result.total}
        {realm ? 'unassisted game accuracy' : 'independent correct'} · {result.score}%
      </p>
      {#if guardian}<p>{guardian.name}: {guardian.lines.complete}</p>{/if}
      <p>Best streak: {r.bestStreak} · Moves: {r.moves}</p>
      <div role="status" aria-live="polite" class="earned-rewards">
        {#each earned as reward}{@const art = rewardIcon(reward)}
          <p>
            {#if art}<img class="reward-icon" src={icon(art)} alt="" />{/if}
            {reward}
          </p>{/each}
      </div>
      <div class="topic-results" aria-label="Topic results">
        {#each result.topics as t}<div class="topic-row" class:weakest={t.id === result.weakest?.id}>
            <span>
              {t.title}{#if t.id === result.weakest?.id}{' · Needs most practice'}{/if}
            </span><progress max={t.total} value={t.correct} aria-label={t.title + ' independent accuracy'}
            ></progress><strong>
              {t.correct}/{t.total}
            </strong>{#if t.id === result.weakest?.id && questions.get(t.id) && position(questions.get(t.id)!)}<button
                class="portal"
                onclick={() => review(t.id)}
              >
                Practise this topic
              </button>{/if}
          </div>{/each}
      </div>
      {#if result.strongest}<p>Strongest: {result.strongest.title}</p>{/if}{#if result.weakest}<p>
          Next step: review {result.weakest.title}.
        </p>{/if}
      <div class="result-nav">
        {#if onNextChapter}<button class="portal" onclick={onNextChapter}>
            Next chapter →
          </button>{/if}{#if onReplay}<button class="portal" onclick={onReplay}>
            {gameKind(game) === 'guardian-gauntlet' && ward > 0 ? 'Retry' : 'Replay'}
          </button>{/if}<button class="portal" onclick={onFinish}>
          {realm ? 'Return to Game Realm' : 'Return to chapters'}
        </button>
      </div>
    {/if}
  </article>{/if}

<style>
  .private-case-evidence {
    display: grid;
    gap: 0.6rem;
    min-width: 0;
  }
  .private-evidence-card {
    min-width: 0;
  }
  .private-evidence-card > button {
    width: 100%;
    text-align: left;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .private-evidence-card > div {
    margin-top: 0.35rem;
    min-width: 0;
  }
  .game-card {
    padding: 0.65rem 0.85rem;
    background: #271939;
    border: 1px solid #d4b576;
    border-radius: 12px;
    color: #fff0dc;
  }
  .correct-glow {
    box-shadow: 0 0 15px #d4b57655;
  }
  .game-meta {
    display: flex;
    justify-content: space-between;
    gap: 0.4rem;
    flex-wrap: wrap;
    font-size: 0.78rem;
    color: #e4c991;
  }
  .scene-line {
    font-size: 0.8rem;
    margin: 0.25rem 0;
    color: #e0c9ef;
  }
  h2 {
    font-size: clamp(1.05rem, 2vw, 1.45rem);
    margin: 0.3rem 0 0.5rem;
  }
  .game-options {
    display: grid;
    gap: 0.3rem;
    margin: 0.35rem 0;
  }
  .game-options button {
    width: 100%;
    text-align: start;
    justify-content: flex-start;
    padding: 0.35rem 0.6rem;
    font-size: 0.88rem;
    min-height: 44px;
  }
  .game-options button.right {
    background: #174a35;
    border-color: #94d7ac;
  }
  .game-options button.wrong {
    background: #792c3c;
    border-color: #ffadb7;
  }
  .game-options button:disabled {
    opacity: 1;
  }
  .next {
    margin: 0.4rem 0;
  }
  .game-feedback {
    background: #f8eedc;
    color: #302337;
    border: 2px solid #ae8063;
    border-radius: 8px;
    padding: 0.55rem 0.7rem;
    font-size: 0.88rem;
  }
  .game-feedback p {
    margin: 0.3rem 0;
  }
  .comparison {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 135px), 1fr));
    gap: 0.4rem;
  }
  .comparison p {
    padding: 0.3rem 0.5rem;
    border-radius: 5px;
  }
  .comparison b {
    display: block;
  }
  .miss {
    background: #f6d6d9;
    color: #702534;
  }
  .right-answer {
    background: #d6eadc;
    color: #234d37;
  }
  .review {
    background: none;
    color: #4f2c72;
    text-decoration: underline;
    border: none;
    min-height: 44px;
  }
  .companion {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8rem;
  }
  .companion img {
    object-fit: contain;
  }
  .companion p {
    margin: 0;
  }
  .combo {
    font-weight: bold;
    text-shadow: 0 0 calc(var(--power) * 3px) #ffd783;
  }
  small {
    display: block;
  }
  details {
    margin-top: 0.5rem;
  }
  .game-card {
    position: relative;
    overflow: hidden;
  }
  .game-options button.portal:not(.right):not(.wrong) {
    background: linear-gradient(125deg, #f1dfbf, #dfc9e9);
    color: #291a38;
    border: 1px solid #cdb18a;
    box-shadow:
      inset 0 0 12px #fff3d580,
      0 0 8px #ce9cf330;
  }
  .game-options button.portal:focus-visible {
    outline: 3px solid #ffe4a3;
  }
  .game-options button.right,
  .game-options button.wrong {
    color: #fff;
  }
  .question-heading {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    justify-content: space-between;
  }
  .question-heading h2 {
    flex: 1;
  }
  .companion {
    flex-shrink: 0;
    max-width: 35%;
    font-size: 0.75rem;
  }
  .companion img {
    width: 88px;
    height: 88px;
  }
  .reaction {
    animation: guardian-bounce 450ms ease-out;
  }
  .combo-meter {
    display: inline-flex;
    gap: 3px;
    vertical-align: middle;
  }
  .combo-meter i {
    width: 13px;
    height: 9px;
    border-radius: 3px;
    background: #59496b;
  }
  .combo-meter i.filled {
    background: #f9d17a;
    box-shadow: 0 0 5px #ffda96;
  }
  .milestone .filled {
    animation: combo-spark 700ms ease-out;
  }
  .card-poof {
    position: absolute;
    right: 8%;
    top: 18%;
    pointer-events: none;
    font-size: 3rem;
    color: #ffe0a1;
    animation: card-poof 600ms ease-out forwards;
    z-index: 1;
  }
  .earned-rewards {
    color: #ffe2a5;
    font-weight: bold;
  }
  .topic-results {
    display: grid;
    gap: 0.4rem;
  }
  .topic-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(40px, 25%) auto;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem;
    border: 1px solid #80699c;
    border-radius: 8px;
  }
  .topic-row.weakest {
    border-color: #ffc989;
    background: #47304e;
  }
  .topic-row progress {
    width: 100%;
    accent-color: #d7bb79;
  }
  .topic-row button {
    grid-column: 1/-1;
  }
  .result-nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.6rem;
  }
  @keyframes guardian-bounce {
    50% {
      transform: translateY(-8px) scale(1.06);
    }
  }
  @keyframes combo-spark {
    50% {
      filter: brightness(1.5);
      transform: scaleY(1.3);
    }
  }
  @keyframes card-poof {
    0% {
      opacity: 1;
      transform: scale(0.4);
    }
    100% {
      opacity: 0;
      transform: scale(2);
    }
  }
  @media (max-width: 819px) {
    .question-heading {
      display: block;
    }
    .companion {
      max-width: none;
    }
    .companion img {
      width: 44px;
      height: 44px;
    }
    .question-heading .companion {
      margin: 0.2rem 0;
    }
    .companion p {
      font-size: 0.73rem;
    }
  }
  :global(.school.still) .reaction,
  :global(.school.still) .milestone .filled,
  :global(.school.magic-paused) .reaction,
  :global(.school.magic-paused) .milestone .filled {
    animation: none;
  }
  :global(.school.still) .card-poof,
  :global(.school.magic-paused) .card-poof {
    display: none;
  }
  .ward-panel {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    flex-wrap: wrap;
    border: 1px solid #9b79bf;
    border-radius: 9px;
    padding: 0.25rem 0.5rem;
    color: #ffe3b0;
    font-size: 0.78rem;
  }
  .ward-panel label {
    flex: 1;
  }
  .ward-panel progress {
    width: 60%;
    accent-color: #e1bc7d;
  }
  .claim {
    padding: 0.35rem 0.5rem;
    border: 1px solid #b98bd7;
    border-radius: 8px;
    background: #39234e;
    font-size: 0.85rem;
  }
  .mechanic-controls,
  .evidence-grid {
    display: flex;
    gap: 0.3rem;
    flex-wrap: wrap;
    margin: 0.25rem 0;
  }
  .mechanic-controls button[aria-pressed='true'] {
    outline: 2px solid #ffe2a5;
    background: #634184;
  }
  .evidence-grid button {
    flex: 1 1 28%;
    min-width: 0;
    font-size: 0.8rem;
    overflow-wrap: anywhere;
  }
  .evidence-grid button:disabled {
    opacity: 1;
  }
  .claim small,
  .ward-panel small {
    font-size: 0.72rem;
  }

  .save-status {
    position: absolute;
    top: 0.15rem;
    right: 0.5rem;
    background: #33224a;
    color: #fff1cf;
    z-index: 2;
    font-size: 0.78rem;
    border-radius: 4px;
    padding: 0 0.3rem;
    pointer-events: none;
  }
  .save-status:empty {
    display: none;
  }
  .ward-panel {
    flex-wrap: nowrap;
    gap: 0.65rem;
  }
  .ward-info {
    flex: 1;
    min-width: 0;
  }
  .ward-info label,
  .ward-info > span {
    display: block;
  }
  .ward-info progress {
    width: 45%;
    vertical-align: middle;
  }
  .battle-result {
    margin: 0.15rem 0;
    color: #ffe3a1;
    font-weight: bold;
  }
  .ward-broken {
    border-color: #f6d98e;
    box-shadow: 0 0 8px #e6c67366;
  }
  .case-decision {
    font-weight: bold;
    margin: 0.25rem 0;
  }
  .evidence-grid .scroll-card {
    border: 1px solid #d5b07e;
    border-radius: 7px;
    background: linear-gradient(120deg, #3e2853, #62456d);
    color: #fff0cf;
    min-height: 48px;
    box-shadow: inset 0 0 0 3px #21172b66;
    white-space: normal;
  }
  .evidence-grid .opened {
    background: #eddbbd;
    color: #2c2037;
    box-shadow: none;
  }
  .evidence-grid .opened:disabled {
    color: #2c2037;
    opacity: 1;
  }
  .game-options.locked-options button {
    opacity: 0.48;
    filter: saturate(0.45);
  }
  .locked-hint {
    color: #ffe0aa;
    margin: 0.1rem 0;
  }
  .star-options button.portal:not(.right):not(.wrong) {
    background: radial-gradient(circle at 8% 50%, #6e508f, #2f2048 38%);
    color: #fff0dc;
    border-color: #bfa5df;
  }
  .answer-star {
    color: #ffdca0;
    font-size: 1.25rem;
    text-shadow: 0 0 8px #ffd99a;
  }
  .constellation-links {
    display: flex;
    justify-content: center;
    gap: 1rem;
    align-items: center;
    padding: 0.3rem;
    isolation: isolate;
  }
  .constellation-links span {
    position: relative;
    color: #9b84b8;
    font-size: 1.3rem;
  }
  .constellation-links .linked {
    color: #ffe4a0;
    text-shadow: 0 0 9px #ffd47d;
  }
  .constellation-links .linked + .linked::before {
    content: '';
    position: absolute;
    right: 100%;
    top: 50%;
    width: 1rem;
    height: 2px;
    background: #ffdf9d;
    box-shadow: 0 0 5px #ffc978;
  }
  .constellation-links .missed {
    color: #d2b5bd;
  }
</style>

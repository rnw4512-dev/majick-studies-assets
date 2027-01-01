<script lang="ts">
  import { gameKind } from '../../core/games/game-course'
  import CoursePicker from '../rooms/CoursePicker.svelte'
  import { courseChoice } from '../rooms/course-choice.svelte'
  import { emitRoomReaction } from '../magic/room-reactions'
  import { tick } from 'svelte'
  import { icon, rewardIcons, backdrop, cssImage } from './game-art'
  import GameBanner from './GameBanner.svelte'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import {
    realmGamesFor,
    realmLessonBank,
    realmCount,
    canPlayRealmLesson,
    d670LessonGames,
    type RealmId,
  } from '../../core/games/realm-content'
  import { gameCourse } from '../../core/games/game-course'
  import { gamesFrom, startRealmGame } from '../../core/games/session'
  import { classicReport } from '../../core/games/classic-progress'
  import GameCard from './GameCard.svelte'
  import ConstellationBoard from './ConstellationBoard.svelte'
  import DecisionWorkshop from './DecisionWorkshop.svelte'
  import { nextWorkshop, workshopMastery } from '../../core/games/workshop-mastery'
  import { endWorkshopRound } from '../../core/games/workshop-checkpoints'
  import { endRealmGame } from '../../core/games/session'
  import { builtInCourses } from '../../core/games/builtin-courses'
  import MatchingWorkshop from './MatchingWorkshop.svelte'
  import TileWorkshop from './TileWorkshop.svelte'
  import OracleLens from '../study/OracleLens.svelte'
  import { courses, courseById } from '../../core/courses'
  let {
    workspace,
    store,
    onWorkspace,
    onCorrect,
  }: {
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
    onCorrect: (e: HTMLElement | undefined) => void
  } = $props()
  // The course comes from the shared course choice (the same picker as the Study Hall and Trial Chamber).
  let courseId = $derived(courseChoice.id === 'D668' ? 'D669' : courseChoice.id)
  let course = $derived(builtInCourses.get(courseId) ?? builtInCourses.get('D669')!)
  // The chosen course's study record. Each course has its own copy of the classic realm games;
  // the open game's course decides its questions and where its answers are recorded.
  let studyCourse = $derived(courseById(courseChoice.id))
  let classicGames = $derived(realmGamesFor(courseId))
  let lessonScope = $state('')
  let scopedLesson = $derived(
    courseId === 'D670' ? d670LessonGames.find(lesson => lesson.id === lessonScope) : undefined,
  )
  let scopedGameCount = $derived(
    scopedLesson ? classicGames.filter(g => canPlayRealmLesson(g.id, scopedLesson!.id)).length : classicGames.length,
  )

  const lensCourse = courses.find(c => c.lens)
  let mastery = $derived(workshopMastery(course, workspace.state.progress))
  let recommendation = $derived(nextWorkshop(course, workspace.state.progress))
  let workshop = $state<'forge' | 'pattern' | 'pillars' | 'rope' | 'diagnosis' | 'council' | null>(null)
  const workshopSprites = {
    forge: 'puzzle-ring-lock',
    pattern: 'puzzle-crystal-pieces',
    pillars: 'chess-king',
    rope: 'puzzle-star-tokens',
    diagnosis: 'chess-queen',
    council: 'chess-bishop',
  } as const
  let selected = $state<RealmId>(),
    oracle = $state(false),
    busy = $state(false),
    issue = $state(''),
    serial = $state(0)
  let games = $derived(gamesFrom(workspace.state))
  let savedLesson = $derived(selected ? games.rounds[selected]?.lessonId : undefined)
  let activeLessonScope = $derived(
    selected && savedLesson && canPlayRealmLesson(selected, savedLesson) ? savedLesson : undefined,
  )
  let activeLesson = $derived(d670LessonGames.find(lesson => lesson.id === activeLessonScope))

  let classicProgress = $derived(courseId === 'D670' ? classicReport(games.practice, 'D670') : undefined)
  let classicNext = $derived(classicProgress?.recommendation)
  let info = $derived(selected ? realmGamesFor(gameCourse(selected)).find(g => g.id === selected) : undefined)
  let classic = $derived(courseById(selected ? (gameCourse(selected) === 'D669' ? 'D668' : 'D670') : studyCourse.id))
  async function open(id: RealmId, replay = false, focus?: string, lessonId?: string) {
    if (busy) return
    busy = true
    issue = ''
    try {
      const old = games.rounds[id]
      // Resume the exact saved round. A new scope never replaces its slots.
      if (!old || replay)
        onWorkspace(await store.update(workspace.localRevision, s => startRealmGame(s, id, focus, lessonId)))
      emitRoomReaction(
        'portal',
        'games',
        Math.max(
          0,
          classicGames.findIndex(g => g.id === id),
        ) % 4,
      )
      selected = id
      serial++
      await tick()
      document.querySelector('.realm-room .constellation,.realm-room .game-card')?.scrollIntoView({ block: 'start' })
    } catch (e) {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      issue = e instanceof Error ? e.message : 'Save failed.'
    } finally {
      busy = false
    }
  }
  export function back() {
    if (busy) return true
    if (workshop) workshop = null
    else if (selected) selected = undefined
    else if (oracle) oracle = false
    else return false
    return true
  }
  // End buttons (owner request): end the workshop round or game round now; answers already given stay recorded.
  function workshopKey(w: NonNullable<typeof workshop>) {
    if (w === 'pillars' || w === 'rope') return 'match:' + (w === 'pillars' ? course.pillars : course.rope).id
    if (w === 'diagnosis' || w === 'council')
      return 'decision:' + (w === 'diagnosis' ? course.diagnosis : course.council)[0]?.id
    return 'tile:' + (w === 'forge' ? course.forge : course.pattern)[0]?.id
  }
  async function endWorkshop() {
    const w = workshop
    if (
      !w ||
      busy ||
      !confirm('End this session now? Answers you already gave are saved; next time starts a fresh round.')
    )
      return
    busy = true
    issue = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, s => endWorkshopRound(s, workshopKey(w))))
      workshop = null
    } catch {
      issue = 'Could not end the session. Your progress is safe.'
    } finally {
      busy = false
    }
  }
  async function endGame() {
    const g = selected
    if (
      !g ||
      busy ||
      !confirm('End this game now? Answers you already gave are saved; next time starts a fresh round.')
    )
      return
    busy = true
    issue = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, s => endRealmGame(s, g)))
      selected = undefined
    } catch {
      issue = 'Could not end the game. Your progress is safe.'
    } finally {
      busy = false
    }
  }
</script>

<section class="realm-room" aria-label="Game Realm activities">
  {#if issue}<p role="alert">{issue}</p>{/if}
  {#if workshop}<div
      class="workshop-atmosphere"
      aria-hidden="true"
      style:--workshop-art={cssImage(backdrop(workshop)?.full)}
    >
      <img src={icon(workshopSprites[workshop])} alt="" /><img src={icon('puzzle-star-tokens')} alt="" />
    </div>{/if}
  {#if workshop === 'diagnosis' || workshop === 'council'}
    {#key courseId + ':' + workshop}<DecisionWorkshop
        course={studyCourse}
        {workspace}
        {store}
        {onWorkspace}
        {onCorrect}
        bank={workshop === 'diagnosis' ? course.diagnosis : course.council}
        oracle={workshop === 'diagnosis'}
        title={workshop === 'diagnosis' ? 'The Learning Oracle' : 'The Intervention Council'}
      />{/key}
    <div class="session-actions">
      <button class="portal" onclick={() => (workshop = null)}>Return to Game Realm</button><button
        class="end-session"
        disabled={busy}
        onclick={endWorkshop}
      >
        End session
      </button>
    </div>
  {:else if workshop === 'pillars' || workshop === 'rope'}
    {#key courseId + ':' + workshop}<MatchingWorkshop
        {workspace}
        {store}
        {onWorkspace}
        {onCorrect}
        pack={workshop === 'pillars' ? course.pillars : course.rope}
      />{/key}
    <div class="session-actions">
      <button class="portal" onclick={() => (workshop = null)}>Return to Game Realm</button><button
        class="end-session"
        disabled={busy}
        onclick={endWorkshop}
      >
        End session
      </button>
    </div>
  {:else if workshop}
    {#key courseId + ':' + workshop}<TileWorkshop
        {workspace}
        {store}
        {onWorkspace}
        {onCorrect}
        activities={workshop === 'forge' ? course.forge : course.pattern}
        title={workshop === 'forge' ? "The Alchemist's Forge" : 'The Pattern Sanctum'}
      />{/key}
    <div class="session-actions">
      <button class="portal" onclick={() => (workshop = null)}>Return to Game Realm</button><button
        class="end-session"
        disabled={busy}
        onclick={endWorkshop}
      >
        End session
      </button>
    </div>
  {:else if selected && info}
    {#key serial}{#if gameKind(selected) === 'memory-constellation' && games.rounds[selected]?.board}<ConstellationBoard
          game={selected}
          course={classic}
          {workspace}
          {store}
          {onWorkspace}
          {onCorrect}
          onReplay={() => open(info.id, true, undefined, activeLessonScope)}
          onFinish={() => (selected = undefined)}
        />{:else}<GameCard
          course={classic}
          {workspace}
          {store}
          game={selected}
          title={info.title}
          scenes={info.scenes}
          {onWorkspace}
          {onCorrect}
          onFinish={() => (selected = undefined)}
          onReplay={() => open(info.id, true, undefined, activeLessonScope)}
        />{/if}{/key}
    {#if activeLesson}<p class="lesson-round-scope">Lesson practice: {activeLesson.title}</p>{/if}
    <div class="session-actions">
      <button class="portal" onclick={() => (selected = undefined)}>
        Save and return to Game Realm
      </button>{#if games.rounds[selected] && !games.rounds[selected].complete}<button
          class="end-session"
          disabled={busy}
          onclick={endGame}
        >
          End game
        </button>{/if}
    </div>
  {:else}
    <header class="realm-intro">
      <h2>Choose your trial</h2>
      <CoursePicker />
      <p>Guardian-powered practice · {Object.keys(games.mending).length} items awaiting mending</p>
    </header>
    {#if recommendation}<article class="art-panel">
        <h3>Recommended next quest</h3>
        <p>
          {recommendation.title} · {recommendation.reason}
        </p>
        <p>Continue any saved round, then choose Independent challenge to demonstrate mastery.</p>
        <button class="portal" onclick={() => (workshop = recommendation!.id)}>Start recommended game</button>
      </article>{/if}
    <section class="featured-workshops" aria-label="New interactive learning games">
      <h2>Interactive learning quests</h2>
      <p>
        Build, weave, investigate and cast your way through {course.id}. These are hands-on guided activities, not
        another multiple-choice test.
      </p>
      <div class="quest-grid">
        {#key courseId}{#each [{ id: 'forge', title: "The Alchemist's Forge", action: 'Play Forge', symbol: '⚗', desc: 'Combine word parts to create powerful vocabulary spells.', mechanic: 'Build words', accent: '#e5b76f' }, { id: 'pattern', title: 'The Pattern Sanctum', action: 'Play Pattern Sanctum', symbol: '✧', desc: 'Arrange syllables to unlock decoding patterns.', mechanic: 'Arrange runes', accent: '#bca1f1' }, { id: 'pillars', title: 'The Pillars Chamber', action: 'Play Pillars Chamber', symbol: '♜', desc: 'Match classroom practices to the five pillars of reading.', mechanic: 'Match concepts', accent: '#84c5a8' }, { id: 'rope', title: 'The Knowledge Weaver', action: 'Play Knowledge Weaver', symbol: '✺', desc: 'Restore the eight strands of the Reading Rope.', mechanic: 'Weave strands', accent: '#8bc6e0' }, { id: 'diagnosis', title: 'The Learning Oracle', action: 'Play Learning Oracle', symbol: '☽', desc: 'Interpret clues to diagnose literacy needs.', mechanic: 'Investigate', accent: '#d4a7f2' }, { id: 'council', title: 'The Intervention Council', action: 'Play Intervention Council', symbol: '⚖', desc: 'Reveal student evidence and select an intervention.', mechanic: 'Evidence decisions', accent: '#edb6a3' }].map( q => ({ ...q, ...course.cards?.[q.id as 'forge'] }) ) as q}
            <article class="quest-card" style:--quest-accent={q.accent}>
              <div class="quest-emblem" aria-hidden="true">
                <GameBanner game={q.id} label={q.title} thumbnail /><img
                  class="quest-sprite"
                  src={icon(workshopSprites[q.id as keyof typeof workshopSprites])}
                  alt=""
                />
              </div>
              <small>{q.mechanic}</small>
              <h3>{q.title}</h3>
              <p>{q.desc}</p>
              {#each mastery.filter(m => m.id === q.id) as m}<small>
                  {m.attempted}/{m.total} attempted · {m.correct} correct · {m.missed} to repair
                </small><progress aria-label={q.title + ' coverage'} max={m.total} value={m.attempted}
                ></progress><small>
                  {m.accuracy === null ? 'Not started' : m.accuracy + '% latest practice accuracy'} · {m.unseen} unseen
                </small>
                <details>
                  <summary>Independent mastery</summary>
                  <p>{m.independentAttempted}/{m.total} independently attempted · {m.guidedAttempted} guided</p>
                  <p>
                    {m.independentAccuracy === null
                      ? 'No independent evidence yet'
                      : m.independentAccuracy + '% latest independent accuracy'} · {m.firstTryAccuracy === null
                      ? 'No first attempts'
                      : m.firstTryAccuracy + '% first recorded independent accuracy'}
                  </p>
                  <p>{m.repaired} repaired · {m.independentMissed} independent misses remaining</p>
                  <small>
                    Workshop evidence is separate from OA readiness. First recorded attempts reflect retained history.
                  </small>
                </details>{/each}<button
                class="portal"
                onclick={() => (workshop = q.id as NonNullable<typeof workshop>)}
              >
                {q.action}
              </button>
            </article>
          {/each}{/key}
        {#if studyCourse.features.examDay}<article class="quest-card" style:--quest-accent={'#e9cb85'}>
            <div class="quest-emblem" aria-hidden="true">
              <GameBanner game="exam-day" label="The Scholar’s Trial" thumbnail /><img
                class="quest-sprite"
                src={icon(rewardIcons.seal)}
                alt=""
              />
            </div>
            <small>Whole-course rehearsal</small>
            <h3>The Scholar's Trial</h3>
            <p>Enter the weighted timed assessment or resume your saved exam.</p>
            <a class="portal" href="#/trials">Open Exam Day</a>
          </article>{:else if studyCourse.rehearsal}<article class="quest-card" style:--quest-accent={'#e9cb85'}>
            <div class="quest-emblem" aria-hidden="true">
              <GameBanner game="exam-day" label="The Performance Trial" thumbnail /><img
                class="quest-sprite"
                src={icon(rewardIcons.seal)}
                alt=""
              />
            </div>
            <small>Performance assessment rehearsal</small>
            <h3>The Performance Trial</h3>
            <p>Rehearse the {studyCourse.id} performance assessment in the Trial Chamber.</p>
            <a class="portal" href="#/trials/pa">Open the rehearsal</a>
          </article>{/if}
      </div>
    </section>
    {#if studyCourse.features.classicGames}
      <h2>Classic realm games</h2>
      {#if classicProgress}
        <div class="art-panel classic-progress" aria-label="Persistent classic game progress">
          <h3>Classic game practice</h3>
          <p>
            {classicProgress.demonstrated} concepts demonstrated across distinct scenarios · {classicProgress.retained} with
            delayed transfer · {classicProgress.missed} concept or topic gaps to revisit.
          </p>
          {#if classicNext}
            <p><strong>Recommended focus:</strong> {classicNext.title} — {classicNext.reason}.</p>
            <button
              class="portal"
              disabled={busy}
              onclick={() => {
                const g = classicNext!
                void open(g.game, !!games.rounds[g.game]?.complete, g.concept)
              }}
            >
              {games.rounds[classicNext.game] && !games.rounds[classicNext.game].complete
                ? 'Resume recommended game'
                : 'Practice recommended focus'}
            </button>
          {:else}
            <p>
              Play a classic round independently to build evidence. A best score alone does not establish concept
              understanding.
            </p>
          {/if}
          <a class="portal" href="#/observatory">View concept evidence in the Observatory</a>
        </div>
      {/if}
      {#if courseId === 'D670'}
        <div class="art-panel lesson-practice" aria-label="Classic game lesson selection">
          <label for="classic-lesson">Practice material</label>
          <select id="classic-lesson" bind:value={lessonScope} disabled={busy}>
            <option value="">Whole course</option>
            {#each d670LessonGames.filter( lesson => classicGames.some( g => canPlayRealmLesson(g.id, lesson.id) ) ) as lesson}
              <option value={lesson.id}>{lesson.sectionTitle} — {lesson.title}</option>
            {/each}
          </select>
          {#if scopedLesson}
            <small>
              {scopedGameCount} of {classicGames.length} games have enough distinct material for a new round in this lesson.
              Unfinished rounds can always resume.
            </small>
          {:else}
            <small>Choose a lesson to use its existing game material. Recommended focus covers the whole course.</small>
          {/if}
        </div>
      {/if}
      <div class="realm-grid">
        {#each classicGames as g}
          {@const progress = classicProgress?.games.find(r => r.id === g.id)}
          {@const unfinished = !!games.rounds[g.id] && !games.rounds[g.id].complete}
          {@const available = !scopedLesson || canPlayRealmLesson(g.id, scopedLesson.id)}
          {@const bank = scopedLesson ? realmLessonBank(g.id, scopedLesson.id) : undefined}
          <article class="art-panel">
            <GameBanner game={g.id} label={g.title} thumbnail />
            <h3><span aria-hidden="true">{g.symbol}</span> {g.title}</h3>
            <p>{g.description}</p>
            <p>
              <img class="reward-icon" src={icon(rewardIcons.seal)} alt="" />
              {workspace.state.rewards.receipts['game:seal:' + g.id] ? '✓ Realm Seal earned' : 'Realm Seal available'} · {games
                .bests[g.id]?.score ?? 0}% best
            </p>
            {#if progress}
              <p>
                {progress.independent}/{progress.total} independent items · {progress.correct} latest correct · {progress.missed}
                to repair · {progress.recheck} to recheck
              </p>
              <progress
                aria-label={g.title + ' saved independent coverage'}
                max={Math.max(1, progress.total)}
                value={progress.independent}
              ></progress>
              {#if progress.guidedOnly}<small>{progress.guidedOnly} guided-only items</small>{/if}
            {/if}
            {#if scopedLesson}
              <small>
                {bank?.distinct ?? 0} distinct lesson items · {realmCount(g.id)} needed
                {#if !available && !unfinished}— choose another lesson or Whole course{/if}
                {#if unfinished}— saved round resumes as-is{/if}
              </small>
            {/if}
            <button
              class="portal"
              disabled={busy || (!available && !unfinished)}
              onclick={() => open(g.id, !unfinished, undefined, scopedLesson?.id)}
            >
              {unfinished ? 'Resume' : 'Play'}
              {g.title}
            </button>
          </article>{/each}
      </div>
      {#if studyCourse.lens}
        <button class="portal" aria-expanded={oracle} onclick={() => (oracle = !oracle)}>
          {oracle ? 'Hide' : 'Open'} Oracle Lens
        </button>
        {#if oracle && lensCourse}<OracleLens course={lensCourse} {workspace} {store} {onWorkspace} {onCorrect} />{/if}
      {/if}
    {/if}
    {#if studyCourse.story}<p><a class="portal" href="#/study/story">The Whispering Library</a></p>{/if}
  {/if}
</section>

<style>
  .realm-room {
    color: #fff0dc;
    display: grid;
    gap: 0.5rem;
  }
  .realm-room h2,
  .realm-room h3,
  .realm-room p {
    margin: 0.25rem 0;
  }
  .realm-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
    gap: 0.65rem;
  }
  .realm-grid article {
    background: linear-gradient(145deg, #35214e, #22172f);
    border: 1px solid #b399cd;
    border-radius: 12px;
    padding: 0.8rem;
  }
  .realm-grid h3 {
    color: #ffe1a2;
  }
  .realm-grid h3 span {
    font-size: 1.5rem;
    text-shadow: 0 0 12px #d8b2ff;
  }
  .realm-grid p {
    font-size: 0.88rem;
  }
  .featured-workshops {
    display: grid;
    gap: 0.6rem;
  }
  .featured-workshops > h2 {
    color: #ffe1a2;
  }
  .quest-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
    gap: 0.8rem;
  }
  .quest-card {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    min-width: 0;
    padding: 0.8rem;
    border: 1px solid var(--quest-accent);
    border-radius: 14px;
    background: linear-gradient(155deg, #392551, #20142d);
  }
  .quest-card h3,
  .quest-card small {
    color: var(--quest-accent);
  }
  .quest-card p {
    flex: 1;
  }
  .quest-card .portal {
    min-height: 44px;
    text-align: center;
    margin-top: auto;
    white-space: normal;
  }
  .quest-emblem {
    position: relative;
    display: grid;
    place-items: center;
    height: 96px;
    overflow: hidden;
    border-radius: 9px;
    background: radial-gradient(ellipse, #6c4c8566, transparent 65%), #1b112b;
  }
  .quest-card progress {
    width: 100%;
    accent-color: var(--quest-accent);
  }
  .realm-room {
    position: relative;
    isolation: isolate;
  }
  .workshop-atmosphere {
    position: absolute;
    inset: 0;
    z-index: -1;
    overflow: hidden;
    border-radius: 14px;
    background:
      linear-gradient(#21152e40, #21152ecc),
      var(--workshop-art) center top/cover no-repeat;
    pointer-events: none;
  }
  .workshop-atmosphere img {
    position: absolute;
    right: 2%;
    top: 12%;
    width: 58px;
    filter: drop-shadow(0 0 10px #d7adff);
    animation: relic-float 5s ease-in-out infinite;
  }
  .workshop-atmosphere img + img {
    right: auto;
    left: 2%;
    top: 70%;
    animation-delay: -2s;
  }
  .quest-emblem :global(.game-banner) {
    position: absolute;
    inset: 0;
    height: 100%;
    margin: 0;
    width: 100%;
  }
  .quest-emblem :global(.banner-label) {
    display: none;
  }
  .quest-sprite {
    position: absolute;
    right: 8px;
    bottom: 8px;
    width: 48px;
    height: 48px;
    object-fit: contain;
    filter: drop-shadow(0 0 9px var(--quest-accent));
    animation: relic-float 4s ease-in-out infinite;
  }
  .realm-room:has(.workshop-atmosphere) :global(article.workshop),
  .realm-room:has(.workshop-atmosphere) :global(article.decision),
  .realm-room:has(.workshop-atmosphere) :global(article.matching) {
    background: linear-gradient(145deg, #271939f5, #21152eee);
  }
  @keyframes relic-float {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-5px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .quest-sprite,
    .workshop-atmosphere img {
      animation: none;
    }
  }
  .session-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    align-items: center;
  }
  .end-session {
    min-height: 44px;
    padding: 0.3rem 0.9rem;
    border: 1px solid #c89ea6;
    border-radius: 8px;
    background: #4a2836;
    color: #ffe9ec;
    font: inherit;
    cursor: pointer;
  }
  .end-session:hover {
    background: #5c3141;
  }
  .end-session:disabled {
    opacity: 0.5;
  }
  .classic-progress {
    margin-bottom: 1rem;
  }
  .classic-progress p {
    margin: 0.5rem 0;
  }
  .lesson-practice {
    display: grid;
    gap: 0.55rem;
    margin-bottom: 1rem;
  }
  .lesson-practice select {
    width: 100%;
    min-width: 0;
    background: #211b35;
    color: #fff4d7;
    border: 1px solid #a38b64;
    border-radius: 0.5rem;
    padding: 0.6rem;
    font: inherit;
  }
  .classic-progress .portal {
    margin: 0.25rem 0.5rem 0.25rem 0;
  }
  .realm-grid progress {
    width: 100%;
    accent-color: #d6b574;
  }
</style>

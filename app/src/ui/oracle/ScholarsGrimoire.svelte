<script lang="ts">
  import InvestigationEvidence from '../study/InvestigationEvidence.svelte'
  import type { Course } from '../../core/courses'
  import { untrack, onMount, tick } from 'svelte'
  import type { CourseQuestion } from '../../core/course/content'
  import { searchGlossary, searchComparisons } from '../../core/grimoire-study-tools'
  import type { Workspace } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import { readGrimoire, saveGrimoire } from '../../core/scholars-grimoire'
  let {
    course,
    workspace,
    store,
    onWorkspace,
    initialMemory,
  }: {
    initialMemory?: string
    course: Course<string>
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
  } = $props()
  // The Grimoire for the chosen course: S its study engine, T its review tools, V its Memory Vault.
  let S = $derived(course.study)
  let T = $derived(course.tools)
  let V = $derived(course.tools.memoryVault)
  let sectionNumbers = $derived(course.content.sections.map((_, i) => i + 1))
  let draft = $state(untrack(() => (course.grimoire?.read ?? readGrimoire)(workspace.state))),
    busy = $state(false),
    notice = $state(''),
    issue = $state('')
  let filter = $state<'unresolved' | 'all' | 'pinned'>('unresolved'),
    revealed = $state<string[]>([])
  let study = $derived(S.studyFrom(workspace.state.progress))
  let locked = $derived(S.examInProgress(study))
  let unfinished = $derived(!!study.session && study.session.index < study.session.ids.length)
  let draftChanged = $derived(
    JSON.stringify($state.snapshot(draft)) !== JSON.stringify((course.grimoire?.read ?? readGrimoire)(workspace.state)),
  )
  let entries = $derived(T.adaptive.grimoireEntries(S.studyFrom(workspace.state.progress), Date.now()))
  let cards = $derived(
    filter === 'pinned'
      ? T.adaptive.adaptivePool.filter(q => draft.pins.includes(q.id))
      : entries.filter(e => filter === 'all' || !e.evidence.correct).map(e => e.question),
  )
  let tab = $state<'mistakes' | 'repair' | 'glossary' | 'comparisons' | 'print' | 'memory'>(
      untrack(() => (initialMemory ? 'memory' : 'mistakes')),
    ),
    search = $state(''),
    section = $state('all'),
    termIndex = $state(0),
    termOpen = $state(false)
  let terms = $derived(searchGlossary(search, course.content.glossary)),
    pairings = $derived(searchComparisons(search, section, course.comparisons ?? []))
  let term = $derived(terms[termIndex])
  let printScope = $state('unresolved'),
    includeNotes = $state(true)
  let printCards = $derived(
    (printScope === 'pinned'
      ? T.adaptive.adaptivePool.filter(q => draft.pins.includes(q.id))
      : entries.filter(e => printScope === 'all' || !e.evidence.correct).map(e => e.question)
    ).filter(q => section === 'all' || q.section === section),
  )
  let printPairs = $derived(searchComparisons('', section, course.comparisons ?? []))
  let now = $state(Date.now()),
    reviewFeedback = $state<{
      question: CourseQuestion
      choice: string
      correct: boolean
      box: number
      due: number
    } | null>(null),
    reviewIssue = $state('')
  let repairMissions = $derived(T.adaptive.repairMissions(study, now))
  let selectedRepair = $state('')
  let repairMission = $derived(repairMissions.find(m => m.key === selectedRepair) ?? repairMissions[0])
  let repairIssue = $state('')
  let requestedMemory = $state(untrack(() => initialMemory))
  let vault = $derived(V.memoryVault(workspace.state, now)),
    dueCard = $derived(requestedMemory ? vault.due.find(c => c.question.id === requestedMemory) : vault.due[0])
  let reviewHeading = $state<HTMLElement>()
  onMount(() => {
    const refresh = () => {
      now = Date.now()
    }
    const timer = setInterval(refresh, 60000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  })
  async function answerMemory(choice: string) {
    if (busy || locked || !dueCard || reviewFeedback) return
    const question = dueCard.question,
      previousBox = dueCard.box,
      at = Date.now()
    busy = true
    reviewIssue = ''
    try {
      const next = await store.update(workspace.localRevision, s => {
        V.reviewMemoryCard(s, question.id, choice, at)
      })
      onWorkspace(next)
      now = at
      requestedMemory = undefined
      const box = choice === question.answer ? Math.min(5, previousBox + 1) : 1
      reviewFeedback = {
        question,
        choice,
        correct: choice === question.answer,
        box,
        due: at + V.MEMORY_INTERVALS[box - 1] * 86400000,
      }
      await tick()
      reviewHeading?.focus()
    } catch {
      reviewIssue = 'Review could not be saved. Your saved progress is protected. Please try again.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      busy = false
    }
  }
  async function nextMemory() {
    reviewFeedback = null
    now = Date.now()
    await tick()
    reviewHeading?.focus()
  }
  function switchTab(t: typeof tab) {
    tab = t
    search = ''
    section = 'all'
    termIndex = 0
    termOpen = false
    repairIssue = ''
  }
  function moveTerm(delta: number) {
    if (terms.length) termIndex = (termIndex + delta + terms.length) % terms.length
    termOpen = false
  }
  async function launchRepair(action: 'lesson' | 'fresh' | 'retry') {
    if (busy || unfinished || draftChanged || !repairMission) return
    const key = repairMission.key
    busy = true
    repairIssue = ''
    try {
      onWorkspace(
        await store.update(workspace.localRevision, state => {
          S.updateStudy(state, d => {
            if (d.session && d.session.index < d.session.ids.length)
              throw Error('A study session is already in progress.')
            const mission = T.adaptive.repairMissions(d, Date.now()).find(m => m.key === key)
            if (!mission) throw Error('Repair mission changed.')
            if (action === 'lesson') {
              if (!mission.link) throw Error('No linked lesson.')
              const { section, lesson, topic } = mission.link
              S.selectLesson(d, section, lesson, topic)
              d.session = null
            } else {
              const bank = action === 'fresh' ? mission.fresh : mission.retry
              if (!bank.length) throw Error('No practice items available.')
              S.startStudy(d, 'independent', bank, 'mixed')
            }
          })
        }),
      )
      window.location.hash = action === 'lesson' ? '#/learn' : '#/study'
    } catch {
      repairIssue =
        'Could not open this mission. Your previous checkpoint is protected; review the latest progress and retry.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      busy = false
    }
  }
  function printSheet() {
    window.print()
  }
  function pin(id: string) {
    draft.pins = draft.pins.includes(id) ? draft.pins.filter(x => x !== id) : [...draft.pins, id]
    notice = ''
  }
  async function save() {
    if (busy) return
    busy = true
    notice = ''
    issue = ''
    try {
      const value = $state.snapshot(draft)
      onWorkspace(await store.update(workspace.localRevision, s => (course.grimoire?.save ?? saveGrimoire)(s, value)))
      notice = 'Grimoire saved.'
    } catch {
      issue = 'Save failed. Your draft is still here. Review the latest saved state before retrying.'
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
    } finally {
      busy = false
    }
  }
</script>

<section class="grimoire" aria-label="Scholar's Grimoire">
  <header>
    <small>MOONLIT COLLEGIUM · PERSONAL STUDY BOOK</small>
    <h2>Scholar's Grimoire</h2>
    <p>
      Turn your independent mistakes into retrieval-practice flashcards. Reading or revealing a card does not count as
      academic evidence.
    </p>
  </header>
  {#if locked}<p class="exam-lock" role="status">
      Your {course.study.useBlueprintLength ? study.session?.ids.length : 50}-question rehearsal is in progress. The
      Grimoire opens again after you submit it, so the practice exam stays independent.
    </p>
    <a class="portal" href="#/study">Resume your rehearsal</a>{:else}
    <nav class="tabs" aria-label="Grimoire sections">
      {#each ['mistakes', 'repair', 'glossary', 'comparisons', 'print', 'memory'] as t}<button
          class="portal"
          aria-pressed={tab === t}
          onclick={() => switchTab(t as typeof tab)}
        >
          {t === 'mistakes'
            ? 'Mistakes & notes'
            : t === 'repair'
              ? 'Repair missions'
              : t === 'glossary'
                ? 'Enchanted Lexicon'
                : t === 'comparisons'
                  ? 'Compare concepts'
                  : t === 'memory'
                    ? 'Memory Vault'
                    : 'Study sheets'}
        </button>{/each}
    </nav>
    {#if tab === 'mistakes'}
      <label>
        Personal notes<textarea
          rows="5"
          maxlength="12000"
          bind:value={draft.notes}
          oninput={() => (notice = '')}
          disabled={busy}></textarea>
      </label>
      <button class="portal" disabled={busy} onclick={save}>{busy ? 'Saving…' : 'Save Grimoire'}</button>
      {#if notice}<p role="status">{notice}</p>{/if}{#if issue}<p role="alert">{issue}</p>{/if}
      <p>Notes and pins save together. Flashcard reveals are temporary.</p>
      <div class="tabs">
        {#each ['unresolved', 'all', 'pinned'] as option}<button
            class="portal"
            aria-pressed={filter === option}
            onclick={() => {
              filter = option as typeof filter
              revealed = []
            }}
          >
            {option === 'unresolved' ? 'Needs repair' : option === 'all' ? 'All past mistakes' : 'Pinned cards'}
          </button>{/each}
      </div>
      <p>{cards.length} cards · first 20 displayed</p>
      {#each cards.slice(0, 20) as q (q.id)}
        <article>
          <small>{q.section}</small>
          <h3>{q.prompt}</h3>
          {#if q.investigation}<InvestigationEvidence investigation={q.investigation} />{/if}
          <button class="portal" disabled={busy} aria-pressed={draft.pins.includes(q.id)} onclick={() => pin(q.id)}>
            {draft.pins.includes(q.id) ? 'Unpin card' : 'Pin card'}
          </button>
          <button
            class="portal"
            aria-expanded={revealed.includes(q.id)}
            onclick={() =>
              (revealed = revealed.includes(q.id) ? revealed.filter(id => id !== q.id) : [...revealed, q.id])}
          >
            {revealed.includes(q.id) ? 'Hide answer' : 'Reveal answer'}
          </button>
          {#if revealed.includes(q.id)}<p><strong>{q.answer}</strong></p>
            <p>{q.why}</p>
            {#if q.investigation}<p>{q.investigation.explanation}</p>{/if}{/if}
        </article>
      {:else}<p>No cards in this view yet. Independent practice will populate your mistake history.</p>{/each}
    {:else if tab === 'repair'}
      <section aria-label="Personalized repair missions">
        <h3>Learn, then apply</h3>
        <p>
          These priorities come from your latest independent or test responses. A wrong answer is a clue to review, not
          a diagnosis of what you think.
        </p>
        {#if unfinished}
          <p role="status">Finish your saved study session before starting a repair mission.</p>
          <a class="portal" href="#/study">Resume saved session</a>
        {/if}
        {#if repairIssue}<p role="alert">{repairIssue}</p>{/if}
        {#if repairMission}
          <label>
            Choose a repair focus
            <select value={repairMission.key} onchange={e => (selectedRepair = e.currentTarget.value)}>
              {#each repairMissions as m}<option value={m.key}>{m.title} ({m.unresolved})</option>{/each}
            </select>
          </label>
          <article>
            <small>
              {repairMission.kind === 'concept' ? 'Concept focus' : 'Lesson review'} · {repairMission.unresolved} unresolved
              {repairMission.unresolved === 1 ? 'question' : 'questions'}
            </small>
            <h3>{repairMission.title}</h3>
            {#if repairMission.repeated}<p>{repairMission.repeated} with repeated independent misses.</p>{/if}
            <p><strong>Your priority example:</strong> {repairMission.question.prompt}</p>
            <p><strong>You chose:</strong> {repairMission.chosen}</p>
            <p><strong>Feedback:</strong> {repairMission.explanation}</p>
            <p><strong>Correct response:</strong> {repairMission.question.answer}</p>
            {#if repairMission.rule}<p><strong>Apply this principle:</strong> {repairMission.rule}</p>{/if}
            {#if repairMission.link}<button
                class="portal"
                disabled={busy || unfinished || draftChanged}
                onclick={() => launchRepair('lesson')}
              >
                Review linked lesson: {repairMission.link.title}
              </button>{/if}
            <div class="repair-actions">
              {#if repairMission.fresh.length}
                <p>
                  {repairMission.kind === 'concept'
                    ? 'New questions test the same tagged principle.'
                    : 'New questions review this related topic; they may test a different skill.'} Questions already seen
                  in recorded practice are excluded.
                </p>
                <button
                  class="portal"
                  disabled={busy || unfinished || draftChanged}
                  onclick={() => launchRepair('fresh')}
                >
                  Try new {repairMission.kind === 'concept' ? 'scenarios' : 'lesson questions'} ({repairMission.fresh
                    .length})
                </button>
              {:else}<p>No unseen linked questions remain. Retry your missed items for recall practice.</p>{/if}
              <button
                class="portal"
                disabled={busy || unfinished || draftChanged}
                onclick={() => launchRepair('retry')}
              >
                Retry original mistakes ({repairMission.retry.length})
              </button>
            </div>
            {#if draftChanged}<p>Save your Grimoire notes and pins before leaving this room.</p>
              <button class="portal" disabled={busy} onclick={save}>Save Grimoire</button>{/if}
            {#if notice}<p role="status">{notice}</p>{/if}{#if issue}<p role="alert">{issue}</p>{/if}
          </article>
          <p>Reading feedback does not change mastery or rewards. Only recorded practice provides new evidence.</p>
        {:else}
          <p>
            No unresolved independent mistakes found yet. Complete an independent practice session to build a personal
            repair path.
          </p>
          <a class="portal" href="#/study">Open independent practice</a>
        {/if}
      </section>
    {:else if tab === 'memory'}
      <section class="memory-vault" aria-label="Memory Vault">
        <h3>Memory Vault · Daily retrieval</h3>
        <p role="status">{vault.due.length} due now · {vault.total} cards in your review pool</p>
        <p>
          Recall without hints. Correct answers move up a box; missed answers return to Box 1. Reviews save to your
          existing study history.
        </p>
        <div class="memory-boxes" aria-label="Review intervals">
          {#each V.MEMORY_INTERVALS as days, i}<span>Box {i + 1}<br />{days} {days === 1 ? 'day' : 'days'}</span>{/each}
        </div>
        {#if reviewIssue}<p role="alert">{reviewIssue}</p>{/if}
        {#if reviewFeedback}
          <article>
            <h3 tabindex="-1" bind:this={reviewHeading}>
              {reviewFeedback.correct ? '✓ Correct — memory strengthened' : '✗ Not quite — time to mend this memory'}
            </h3>
            <p>{reviewFeedback.question.prompt}</p>
            {#if reviewFeedback.question.investigation}<InvestigationEvidence
                investigation={reviewFeedback.question.investigation}
              />{/if}
            <p>Your answer: {reviewFeedback.choice}</p>
            <p><strong>Correct answer:</strong> {reviewFeedback.question.answer}</p>
            <p>{reviewFeedback.question.why}</p>
            {#if reviewFeedback.question.investigation}<p>{reviewFeedback.question.investigation.explanation}</p>{/if}
            <p>Saved · Box {reviewFeedback.box} · Next review {new Date(reviewFeedback.due).toLocaleString()}</p>
            <button class="portal" onclick={nextMemory} disabled={busy}>Next memory</button>
          </article>
        {:else if dueCard}
          <article>
            <small>{dueCard.question.section} · Box {dueCard.box}</small>
            {#if dueCard.gameSuggested}<p>
                <strong>Formative game review:</strong> independently retrieve this response to check a prior game gap.
              </p>{/if}
            <h3 tabindex="-1" bind:this={reviewHeading}>{dueCard.question.prompt}</h3>
            {#if dueCard.question.investigation}<InvestigationEvidence
                investigation={dueCard.question.investigation}
              />{/if}
            <div class="memory-options">
              {#each dueCard.question.options as option}<button
                  class="portal"
                  disabled={busy}
                  onclick={() => answerMemory(option)}
                >
                  {option}
                </button>{/each}
            </div>
          </article>
        {:else}
          <article>
            <h3 tabindex="-1" bind:this={reviewHeading}>{vault.total ? 'All caught up!' : 'Your Vault is ready'}</h3>
            <p>
              {vault.total
                ? 'Your memories are resting until their next review.'
                : 'Complete independent practice or save a pinned question to begin.'}
            </p>
            {#if vault.nextDue !== null}<p>Next review: {new Date(vault.nextDue).toLocaleString()}</p>{/if}
            <a class="portal" href="#/study">Return to study</a>
          </article>
        {/if}
      </section>
    {:else if tab === 'glossary'}
      <label>
        Search glossary<input
          type="search"
          bind:value={search}
          oninput={() => {
            termIndex = 0
            termOpen = false
          }}
          placeholder="Term or definition"
        />
      </label>
      <p role="status">{terms.length} matching terms</p>
      {#if term}<article>
          <h3>{term[0]}</h3>
          <button class="portal" aria-expanded={termOpen} onclick={() => (termOpen = !termOpen)}>
            {termOpen ? 'Hide definition' : 'Reveal definition'}
          </button>{#if termOpen}<p>{term[1]}</p>{/if}
        </article>
        <div class="tabs">
          <button class="portal" onclick={() => moveTerm(-1)}>Previous</button><span>
            {termIndex + 1} / {terms.length}
          </span><button class="portal" onclick={() => moveTerm(1)}>Next</button>
        </div>
      {:else}<p>No matching terms.</p>{/if}
    {:else if tab === 'comparisons'}
      <label>Search comparisons<input type="search" bind:value={search} placeholder="Concept or exam clue" /></label>
      <label>
        Course section<select bind:value={section}>
          <option value="all">All sections</option>{#each sectionNumbers as n}<option value={'Section ' + n}>
              Section {n}
            </option>{/each}
        </select>
      </label>
      {#each pairings as pair}<article>
          <small>{pair.section}</small>
          <div class="comparison">
            <div>
              <h3>{pair.a}</h3>
              <p>{pair.left}</p>
            </div>
            <div>
              <h3>{pair.b}</h3>
              <p>{pair.right}</p>
            </div>
          </div>
          <p><strong>Exam clue:</strong> {pair.clue}</p>
        </article>{:else}<p>No matching comparisons.</p>{/each}
    {:else}
      <label>
        Study sheet focus<select bind:value={printScope}>
          <option value="unresolved">Unresolved independent mistakes</option><option value="all">
            All past mistakes
          </option><option value="pinned">Pinned questions</option>
        </select>
      </label>
      <label>
        Course section<select bind:value={section}>
          <option value="all">All sections</option>{#each sectionNumbers as n}<option value={'Section ' + n}>
              Section {n}
            </option>{/each}
        </select>
      </label>
      <label class="inline"><input type="checkbox" bind:checked={includeNotes} /> Include personal notes</label>
      <button class="portal" onclick={printSheet}>Print / Save as PDF</button>
      <div class="study-sheet">
        <h2>{course.id} · Personalized Study Sheet</h2>
        <p>{section === 'all' ? 'All sections' : section} · {printCards.length} selected questions</p>
        {#if !printCards.length}<p>
            No matching mistake or pinned evidence yet. The comparisons below are general course review.
          </p>{/if}
        {#each printCards as q, i}<article>
            <h3>{i + 1}. {q.prompt}</h3>
            {#if q.investigation}<InvestigationEvidence investigation={q.investigation} />{/if}
            <p><strong>Answer:</strong> {q.answer}</p>
            <p>{q.why}</p>
            {#if q.investigation}<p>{q.investigation.explanation}</p>{/if}
            {#if q.keyClue}<p><strong>Clue:</strong> {q.keyClue}</p>{/if}
          </article>{/each}
        <h2>Concept comparisons</h2>
        {#each printPairs as pair}<article>
            <h3>{pair.a} vs. {pair.b}</h3>
            <p>{pair.a}: {pair.left}</p>
            <p>{pair.b}: {pair.right}</p>
            <p><strong>Exam clue:</strong> {pair.clue}</p>
          </article>{/each}
        {#if includeNotes && draft.notes}<h2>Personal notes</h2>
          <p class="note-text">{draft.notes}</p>{/if}
      </div>
    {/if}
  {/if}
  <a class="portal" href="#/trials">Open Exam Day and Oracle</a>
</section>

<style>
  .grimoire {
    display: grid;
    gap: 0.7rem;
    background: #21162fee;
    color: #fff0dc;
    border: 1px solid #b99a64;
    border-radius: 14px;
    padding: 0.8rem;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .grimoire h2,
  .grimoire h3,
  .grimoire p {
    margin: 0.25rem 0;
  }
  .grimoire h2,
  .grimoire small {
    color: #ffe1a2;
  }
  .repair-actions {
    display: grid;
    gap: 0.5rem;
    margin-top: 0.75rem;
  }
  .grimoire article {
    background: #302040;
    border: 1px solid #9173a6;
    border-radius: 10px;
    padding: 0.7rem;
  }
  .grimoire label {
    display: grid;
    gap: 0.3rem;
  }
  .grimoire textarea {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    background: #1e142e;
    color: #fff0dc;
    border: 1px solid #af96c7;
    border-radius: 8px;
    padding: 0.6rem;
    font: inherit;
  }
  .grimoire .portal {
    min-height: 44px;
    max-width: 100%;
    white-space: normal;
    margin: 0.15rem;
  }
  .tabs {
    display: flex;
    gap: 0.3rem;
    flex-wrap: wrap;
  }
  .grimoire [aria-pressed='true'] {
    outline: 2px solid #ffdb93;
  }
  .grimoire [role='alert'] {
    color: #ffb3b3;
  }
  .grimoire input[type='search'],
  .grimoire select {
    box-sizing: border-box;
    width: 100%;
    background: #1e142e;
    color: #fff0dc;
    border: 1px solid #af96c7;
    border-radius: 8px;
    padding: 0.6rem;
    font: inherit;
  }
  .comparison {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr));
    gap: 0.7rem;
  }
  .comparison > div {
    border: 1px solid #9173a6;
    border-radius: 8px;
    padding: 0.5rem;
  }
  .grimoire .inline {
    display: flex;
    align-items: center;
  }
  .note-text {
    white-space: pre-wrap;
  }
  .memory-vault {
    display: grid;
    gap: 0.65rem;
    min-width: 0;
  }
  .memory-boxes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(72px, 1fr));
    gap: 0.35rem;
  }
  .memory-boxes span {
    background: #302040;
    border: 1px solid #b99a64;
    border-radius: 8px;
    padding: 0.4rem;
    text-align: center;
    font-size: 0.85rem;
  }
  .memory-options {
    display: grid;
    gap: 0.4rem;
  }
  .memory-options button {
    text-align: left;
    width: 100%;
    overflow-wrap: anywhere;
  }
  @media print {
    :global(body:has(.study-sheet) *) {
      visibility: hidden;
    }
    :global(body:has(.study-sheet) .study-sheet),
    :global(body:has(.study-sheet) .study-sheet *) {
      visibility: visible;
    }
    :global(body:has(.study-sheet) *) {
      overflow: visible !important;
      max-height: none !important;
    }
    :global(body:has(.study-sheet) .study-sheet) {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      background: white;
      color: #17121c;
      padding: 0;
      box-sizing: border-box;
    }
    .study-sheet article {
      background: white;
      color: #17121c;
      border: 1px solid #aaa;
      break-inside: avoid;
      margin: 0.5rem 0;
    }
    .study-sheet h2,
    .study-sheet h3 {
      color: #392451;
    }
  }
</style>

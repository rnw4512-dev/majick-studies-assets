<script lang="ts">
  // Performance-assessment rehearsal for any course that has one (course.rehearsal).
  // Practice decisions, notes and self-checks never change XP, crystals, fragments or mastery.
  import '../study/d669.css'
  import { tick, untrack } from 'svelte'
  import {
    newSession,
    readRecord,
    saveSession,
    answerStep,
    nextStep,
    sessionSummary,
    saveRubricNote,
    type Rehearsal,
    type RehearsalMode,
    type RehearsalSession,
  } from '../../core/pa-rehearsal'
  import RoomScene from '../magic/RoomScene.svelte'
  import type { Course } from '../../core/courses'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import LessonArchitect from './LessonArchitect.svelte'
  import { readPlan, planSummary } from '../../core/lesson-architect'

  let {
    course,
    rehearsal: primaryRehearsal,
    workspace,
    store,
    onWorkspace,
    startTrack,
  }: {
    course: Course
    rehearsal: Rehearsal
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
    /** 'architect' opens the lesson plan workshop track (#/trials/architect). */
    startTrack?: 'architect'
  } = $props()

  // The lesson plan workshop (PA Part A) is a practice track on this page, with its own saved plan.
  const ARCHITECT = 'lesson-architect'
  function savedPlan(progress: WorkspaceState['progress']) {
    const r = course.architect ? readPlan(course.architect, progress) : undefined
    return r?.status === 'saved' ? r.plan : undefined
  }

  let tracks = $derived([primaryRehearsal, ...(primaryRehearsal.practiceTracks ?? [])])
  // Open the most recently saved track after a reload. The tracks never overwrite each other's sessions.
  let trackKey = $state(
    untrack(() => {
      if (startTrack === 'architect' && course.architect) return ARCHITECT
      const last = [
        ...tracks.map(track => ({
          key: track.key,
          at: readRecord(track, workspace.state.progress).current?.updatedAt,
        })),
        { key: ARCHITECT, at: savedPlan(workspace.state.progress)?.updatedAt },
      ]
        .filter(track => track.at && Number.isFinite(Date.parse(track.at)))
        .sort((a, b) => Date.parse(b.at!) - Date.parse(a.at!))[0]
      return last?.key ?? primaryRehearsal.key
    }),
  )
  let rehearsal = $derived(tracks.find(track => track.key === trackKey) ?? primaryRehearsal)
  const wordKeys = $derived(Object.keys(rehearsal.words))
  let record = $derived(readRecord(rehearsal, workspace.state.progress))
  let session = $derived(record.current)
  let selected = $state('')
  $effect.pre(() => {
    if (!selected) selected = Object.keys(rehearsal.words)[0]
  })
  let mode = $state<RehearsalMode>(untrack(() => (trackKey === primaryRehearsal.key ? 'guided' : 'rehearsal')))
  let busy = $state(false)
  let error = $state('')
  // Coaching shows by default in guided mode; the scholar can hide or reveal it.
  let referenceOverride = $state<boolean | null>(null)
  let showReference = $derived(referenceOverride ?? session?.mode === 'guided')
  let retry = $state(false)
  // Optional presentation preference only: never changes the persisted session or its scoring.
  let speakFirst = $state(false)
  let choicesRevealed = $state(false)
  let answerGroup: HTMLDivElement | undefined = $state()

  let wordKey = $derived(session?.word ?? selected)
  let word = $derived(rehearsal.words[wordKey])
  let steps = $derived(rehearsal.steps(wordKey))
  let step = $derived(steps[session?.step ?? 0])
  let order = $derived(
    session ? (rehearsal.optionOrder?.(session.word, session.step) ?? step.options.map((_, i) => i)) : [],
  )
  let last = $derived(session?.attempts.at(-1))
  let feedback = $derived(last?.step === session?.step && !retry ? last : undefined)
  let hideChoices = $derived(
    session?.mode === 'rehearsal' && !session.complete && speakFirst && !choicesRevealed && !feedback,
  )
  let summary = $derived(session ? sessionSummary(rehearsal, session) : null)
  let firstMisses = $derived(
    session?.complete
      ? steps.flatMap((item, i) => {
          const attempt = session?.attempts.find(a => a.step === i)
          return attempt && !attempt.correct ? [{ item, attempt }] : []
        })
      : [],
  )
  let rubricNotes = $derived(course.study.studyFrom(workspace.state.progress).rubric ?? {})
  let activeStudent = $derived(session && !session.complete ? step?.student : undefined)
  // One rune per teaching step: gold when right the first time, silver when corrected, lit when current.
  let runes = $derived(
    session
      ? steps.map((_, i) => {
          const tries = session.attempts.filter(a => a.step === i)
          if (tries.some(a => a.correct)) return tries[0].correct ? 'first' : 'corrected'
          return i === session.step && !session.complete ? 'current' : 'ahead'
        })
      : [],
  )
  const runeLabel = { first: 'right first time', corrected: 'corrected', current: 'current step', ahead: 'not yet' }
  const mapExample = (i: number) => [word.definition, word.synonym, word.antonym, word.drawing][i]

  async function commit(edit: (state: WorkspaceState) => void): Promise<boolean> {
    if (busy) return false
    busy = true
    error = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, edit))
      return true
    } catch {
      error = 'Could not save your rehearsal. Please retry; your previous checkpoint is intact.'
      return false
    } finally {
      busy = false
    }
  }
  const save = (next: RehearsalSession) =>
    commit(state => saveSession(rehearsal, state, { ...next, updatedAt: new Date().toISOString() }))

  let onArchitect = $derived(trackKey === ARCHITECT && !!course.architect)
  let plan = $derived(savedPlan(workspace.state.progress))
  function selectArchitect() {
    if (!busy) trackKey = ARCHITECT
  }
  function selectTrack(track: Rehearsal) {
    if (busy || track.key === trackKey) return
    trackKey = track.key
    selected = Object.keys(track.words)[0]
    mode = track.key === primaryRehearsal.key ? 'guided' : 'rehearsal'
    referenceOverride = null
    retry = false
    speakFirst = false
    choicesRevealed = false
    error = ''
  }

  async function start() {
    if (await save(newSession(rehearsal, selected, mode))) {
      referenceOverride = null
      retry = false
      choicesRevealed = false
    }
  }
  async function choose(choice: number) {
    if (session && (await save(answerStep(rehearsal, session, choice)))) retry = false
  }
  async function advance() {
    if (session && (await save(nextStep(rehearsal, session)))) {
      retry = false
      referenceOverride = null
      choicesRevealed = false
    }
  }
  function setSpeakFirst(enabled: boolean) {
    speakFirst = enabled
    choicesRevealed = false
    referenceOverride = null
  }
  async function revealChoices() {
    choicesRevealed = true
    await tick()
    answerGroup?.querySelector('button')?.focus()
  }
  function edit(field: 'map' | 'evidence', index: number, value: string) {
    if (!session) return
    const next = [...session[field]]
    next[index] = value
    void save({ ...session, [field]: next })
  }
  function check(index: number, checked: boolean) {
    if (!session) return
    const next = [...session.checklist]
    next[index] = checked
    void save({ ...session, checklist: next })
  }
  function note(id: string, value: string) {
    void commit(state => saveRubricNote(rehearsal, course.study, state, id, value))
  }
</script>

<section class="pa d669-course" aria-label={course.id + ' performance assessment rehearsal'}>
  <header class="d669-glass pa-head">
    <div>
      <p class="eyebrow">{course.id} · Trial Chamber quest</p>
      <h2>{rehearsal.title}</h2>
      <p>{rehearsal.intro}</p>
    </div>
    <a class="portal" href="#/study">Study Hall</a>
  </header>

  {#if tracks.length > 1 || course.architect}
    <nav class="d669-glass track-picker" aria-label="Rehearsal practice tracks">
      {#each tracks as track (track.key)}
        {@const saved = readRecord(track, workspace.state.progress).current}
        <button
          class="portal track-choice"
          aria-pressed={track.key === trackKey}
          disabled={busy}
          onclick={() => selectTrack(track)}
        >
          <strong>{track.key === primaryRehearsal.key ? 'Full vocabulary rehearsal' : track.title}</strong>
          <small>
            {saved ? (saved.complete ? 'Completed run saved' : 'Saved · step ' + (saved.step + 1)) : 'Not started'}
          </small>
        </button>
      {/each}
      {#if course.architect}
        <button class="portal track-choice" aria-pressed={onArchitect} disabled={busy} onclick={selectArchitect}>
          <strong>Lesson plan workshop (Part A)</strong>
          <small>
            {plan
              ? planSummary(course.architect, plan).complete + '/' + course.architect.steps.length + ' sections drafted'
              : 'Not started'}
          </small>
        </button>
      {/if}
    </nav>
  {/if}

  {#if onArchitect && course.architect}
    <LessonArchitect architect={course.architect} {workspace} {store} {onWorkspace} embedded />
  {:else}
    <div class="d669-glass scenario">
      <h3>Scenario brief</h3>
      <p>{rehearsal.scenario}</p>
      <div class="students">
        {#each rehearsal.students as student}
          <div class="student">
            <span aria-hidden="true" class="initial" class:active={activeStudent === student.name}>
              {student.name
                .split(' ')
                .map(n => n[0])
                .join('')}
            </span>
            <span><strong>{student.name}</strong><small>{student.age}</small></span>
          </div>
        {/each}
      </div>
      <p class="fine">{rehearsal.learnerNote}</p>
    </div>

    <div class="d669-glass">
      <div class="d669-controls">
        <label>
          Practice word
          <select bind:value={selected} disabled={busy}>
            {#each wordKeys as w}<option value={w}>{w}</option>{/each}
          </select>
        </label>
        <label>
          Practice mode
          <select bind:value={mode} disabled={busy}>
            <option value="guided">Guided — coaching visible</option>
            <option value="rehearsal">Rehearsal — choose before feedback</option>
          </select>
        </label>
      </div>
      {#if !session || session.complete}
        <button class="portal primary" disabled={busy} onclick={start}>Start new rehearsal</button>
      {:else}
        <details>
          <summary>Start a different rehearsal (replaces unfinished run)</summary>
          <button class="portal" disabled={busy} onclick={start}>Start new rehearsal</button>
        </details>
        <p class="fine">Saved run: <strong>{session.word}</strong> · {session.mode}. Continue below.</p>
      {/if}
      {#if error}<p role="alert">{error}</p>{/if}
    </div>

    {#if session && summary}
      <div class="d669-reading-room">
        <RoomScene room="trials" portrait />
        <article class="d669-paper rehearsal" aria-label="Simulated student practice">
          <div class="progress-row">
            <strong>
              {session.word.toUpperCase()} · {session.mode === 'guided' ? 'Guided practice' : 'Rehearsal'}
            </strong>
            <span>{summary.corrected}/{summary.total} steps practiced</span>
          </div>
          <progress max={summary.total} value={summary.corrected} aria-label="Rehearsal progress"></progress>
          <ol class="runes" aria-label="Trial steps">
            {#each runes as rune, i}<li class={rune} title={'Step ' + (i + 1) + ': ' + runeLabel[rune]}>
                <span class="sr-only">Step {i + 1}: {runeLabel[rune]}</span>
              </li>{/each}
          </ol>
          {#if session.complete}
            <h3>Trial complete</h3>
            <p>
              <strong>{summary.firstCorrect}/{summary.total}</strong> first-try decisions · {summary.corrected} corrected
              steps · {summary.checked}/{rehearsal.checklist.length} self-checked teaching actions.
            </p>
            <p>
              Review the checklist, learner evidence{rehearsal.mapFields.length ? ', and your word map' : ''} below.
              {wordKeys.length > 1
                ? 'Rehearse missed moves with a different word next time.'
                : 'Rehearse missed moves aloud without reading a script.'}
              This is practice feedback, not a WGU rubric score.
            </p>
            {#if firstMisses.length}
              <h4>Teaching moves to rehearse again</h4>
              <ul>
                {#each firstMisses as miss}
                  <li>
                    <strong>{miss.item.title}</strong>
                    <p>{miss.item.choiceFeedback?.[miss.attempt.choice] ?? miss.item.rationale}</p>
                    <p><strong>Try aloud:</strong> {miss.item.repair}</p>
                  </li>
                {/each}
              </ul>
            {/if}
          {:else if step}
            <p class="eyebrow">Step {session.step + 1} of {steps.length}</p>
            <h3>{step.title}</h3>
            <div class="student-voice">
              <strong>{step.student}</strong>
              <p>{step.prompt}</p>
            </div>
            {#if session.mode === 'rehearsal'}
              <label class="check speak-first">
                <input
                  type="checkbox"
                  checked={speakFirst}
                  disabled={busy}
                  onchange={e => setSpeakFirst(e.currentTarget.checked)}
                />
                <span>Speak first — hide scripted responses until I am ready</span>
              </label>
            {/if}
            {#if hideChoices}
              <div class="speak-practice">
                <p class="say">
                  <strong>Your turn:</strong> Say your own response aloud. In the real PA, give the learner time to respond
                  before moving on.
                </p>
                <p class="fine-script">
                  When you're ready, reveal the choices to compare. The app does not listen to or grade your speech.
                </p>
                <button class="portal primary" disabled={busy} onclick={revealChoices}>
                  Reveal scripted responses
                </button>
              </div>
            {:else}
              <p class="say">
                <strong>Your turn:</strong>
                {#if session.mode === 'rehearsal' && speakFirst}
                  Compare your spoken response with these choices. Select the one that best matches your teaching move.
                {:else}
                  Choose the response you would actually say to the learner. Read your choice aloud before selecting it.
                {/if}
              </p>
              <div
                class="d669-answers scripted-answers"
                role="group"
                aria-label="Scripted teacher responses"
                bind:this={answerGroup}
              >
                {#each order as i, position}
                  <button
                    class="portal scripted-choice"
                    class:answer-correct={feedback?.correct && i === feedback.choice}
                    class:answer-wrong={feedback && !feedback.correct && i === feedback.choice}
                    disabled={busy || !!feedback}
                    onclick={() => choose(i)}
                  >
                    <span class="choice-letter" aria-hidden="true">{String.fromCharCode(65 + position)}</span><span>
                      {step.options[i]}
                    </span>
                  </button>
                {/each}
              </div>
              {#if !feedback}
                <button class="portal" disabled={busy} onclick={() => (referenceOverride = !showReference)}>
                  {showReference ? 'Hide coaching' : 'Need a hint? Reveal coaching'}
                </button>
                {#if showReference}<div class="coach">
                    <strong>Coach’s tip</strong>
                    <p>{step.model}</p>
                  </div>{/if}
              {/if}
            {/if}
            {#if feedback}
              <div class="d669-feedback" class:correct={feedback.correct} role="status">
                <strong>{feedback.correct ? 'Effective teaching move' : 'Try a different approach'}</strong>
                <p>{step.choiceFeedback?.[feedback.choice] ?? step.rationale}</p>
                {#if !feedback.correct}<p><strong>A stronger response to rehearse:</strong></p>
                  <p class="spoken-model">{step.options[step.answer]}</p>{/if}
                <p><strong>Follow-up script:</strong> {step.repair}</p>
                <p class="fine-script">
                  Read the response and follow-up out loud. On the real PA, allow the student time to answer before
                  continuing.
                </p>
              </div>
              {#if feedback.correct}
                <button class="portal primary" disabled={busy} onclick={advance}>
                  {session.step === steps.length - 1 ? 'Complete rehearsal' : 'Next student response'} →
                </button>
              {:else}
                <button class="portal" disabled={busy} onclick={() => (retry = true)}>
                  Practice the correction and retry
                </button>
              {/if}
            {/if}
          {/if}
        </article>
      </div>

      {#if !hideChoices}
        <details class="d669-glass" open={session.complete}>
          <summary>Complete teacher script and word reference</summary>
          <div class="reference">
            <div>
              <strong>Phonemes ({word.count})</strong>
              <p>{word.sounds}</p>
            </div>
            <div>
              <strong>Syllables</strong>
              <p>{word.syllables}</p>
            </div>
            <div>
              <strong>Morphemes</strong>
              <p>{word.morphemes}</p>
            </div>
            <div>
              <strong>Sentence · verb</strong>
              <p>{word.sentence}</p>
            </div>
          </div>
          <p class="fine">
            Sound models reflect a common American English pronunciation; dialects may vary. Tap sounds, clap syllables,
            and use written word parts for meaning.
          </p>
          <ol>
            {#each steps as s}<li>
                <strong>{s.title}</strong>
                <p>{s.options[s.answer]}</p>
                <p><strong>Follow-up:</strong> {s.repair}</p>
              </li>{/each}
          </ol>
        </details>
      {/if}

      {#if rehearsal.mapFields.length}
        <div class="d669-glass">
          <h3>Four-part word map</h3>
          <p>
            Fill in each box yourself. Give the students time to write/draw, then ask them to describe or read their
            responses aloud.
          </p>
          <div class="map-grid">
            {#each rehearsal.mapFields as field, i}
              <label>
                {field}
                <textarea
                  value={session.map[i] ?? ''}
                  disabled={busy}
                  onchange={e => edit('map', i, e.currentTarget.value)}
                  placeholder={field === 'Illustration' ? 'Describe what you would draw…' : 'Write your own example…'}
                ></textarea>
                {#if session.mode === 'guided' || session.complete}<small>Model: {mapExample(i)}</small>{/if}
              </label>
            {/each}
          </div>
        </div>
      {/if}
      <div class="d669-glass">
        <h3>Individual learner evidence</h3>
        <p>
          Record what each learner demonstrated, any gap, the feedback you gave and the result of their retry. These are
          your rehearsal notes.
        </p>
        {#each rehearsal.students as student, i}
          <label class="evidence">
            {student.name}
            <textarea
              value={session.evidence[i] ?? ''}
              disabled={busy}
              onchange={e => edit('evidence', i, e.currentTarget.value)}
              placeholder="Observed evidence → correction → retry"></textarea>
          </label>
        {/each}
      </div>

      <div class="d669-glass">
        <h3>Teaching checklist <span class="fine">{summary.checked}/{rehearsal.checklist.length}</span></h3>
        <p>Self-check only the actions you actually rehearsed aloud. Your rubric notes below stay separate.</p>
        {#each rehearsal.checklist as criterion, i}
          <label class="check">
            <input
              type="checkbox"
              checked={session.checklist[i]}
              disabled={busy}
              onchange={e => check(i, e.currentTarget.checked)}
            /><span>{criterion}</span>
          </label>
        {/each}
        <label class="evidence">
          Reflection: What went well, what gap did you identify, and what would you change?
          <textarea
            value={session.notes}
            disabled={busy}
            onchange={e => session && void save({ ...session, notes: e.currentTarget.value })}
            placeholder="Use specific evidence from the rehearsal…"></textarea>
        </label>
        <p class="fine">
          Changes save on leaving each field. Practice decisions and self-checks do not alter OA mastery or grant XP,
          crystals or egg fragments.
        </p>
      </div>
    {/if}

    <details class="d669-glass">
      <summary>Rubric notes for your {course.id} task</summary>
      {#each rehearsal.rubric.parts as part}
        <h3>Part {part.id}: {part.title}</h3>
        {#each part.criteria as id}
          <label class="evidence">
            {id}<textarea disabled={busy} value={rubricNotes[id] ?? ''} onchange={e => note(id, e.currentTarget.value)}
            ></textarea>
          </label>
        {/each}
      {/each}
      <h3>Shared criteria</h3>
      {#each rehearsal.rubric.shared as id}
        <label class="evidence">
          {id}<textarea disabled={busy} value={rubricNotes[id] ?? ''} onchange={e => note(id, e.currentTarget.value)}
          ></textarea>
        </label>
      {/each}
      <p class="fine">Notes save when you leave the box. These are preparation notes, not official rubric scores.</p>
    </details>

    <details class="d669-glass">
      <summary>Comprehension strategies from the scenario materials</summary>
      <dl>
        {#each rehearsal.strategies as [name, desc]}<dt>{name}</dt>
          <dd>{desc}</dd>{/each}
      </dl>
    </details>
    <details class="d669-glass">
      <summary>Lesson materials and readiness</summary>
      <ul>
        {#each rehearsal.materials as item}<li>{item}</li>{/each}
      </ul>
    </details>
    <details class="d669-glass">
      <summary>Completed rehearsals ({record.history.length})</summary>
      {#if !record.history.length}
        <p>Your completed runs will appear here.</p>
      {:else}
        <ul>
          {#each [...record.history].reverse() as run}
            {@const s = sessionSummary(rehearsal, run)}
            <li>
              {new Date(run.updatedAt).toLocaleDateString()} · {run.word} · {run.mode} · {s.firstCorrect}/{s.total} first-try
              decisions
            </li>
          {/each}
        </ul>
      {/if}
    </details>
  {/if}
</section>

<style>
  .pa {
    margin-top: 0.75rem;
    gap: 0.8rem;
  }
  .pa-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .pa-head h2 {
    font:
      700 clamp(1.55rem, 3vw, 2.1rem) / 1.15 Georgia,
      serif;
    color: #ffe1a2;
    margin: 0.3rem 0;
  }
  .pa-head p {
    max-width: 65ch;
    margin: 0.3rem 0;
  }
  .eyebrow {
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .pa-head .eyebrow {
    color: #eebf84;
  }
  .track-picker {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .track-choice {
    flex: 1 1 13rem;
    display: grid;
    gap: 0.25rem;
    min-width: 0;
    white-space: normal;
    text-align: left;
  }
  .track-choice[aria-pressed='true'] {
    background: #234f40;
    border-color: #94ead0;
    color: #fff;
  }
  .track-choice small {
    font-weight: 400;
  }
  .students {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
    gap: 0.5rem;
    margin: 0.7rem 0;
  }
  .student {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    border: 1px solid #b69b71;
    border-radius: 0.5rem;
    padding: 0.5rem;
    background: #231332;
  }
  .student strong,
  .student small {
    display: block;
  }
  .student small,
  .fine {
    font-size: 0.87rem;
    color: #eadbc5;
  }
  .initial {
    border: 1px solid #c7a978;
    display: grid;
    place-items: center;
    width: 2.2rem;
    height: 2.2rem;
    flex: none;
    border-radius: 50%;
    background: #59406e;
    color: #fff1dc;
    font-weight: 700;
  }
  .initial.active {
    background: #246050;
    box-shadow: 0 0 8px #8debc9;
    border-color: #94ead0;
  }
  .rehearsal {
    width: 100%;
    box-sizing: border-box;
  }
  .runes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    list-style: none;
    margin: 0 0 0.5rem;
    padding: 0;
  }
  .runes li {
    width: 1.1rem;
    height: 1.1rem;
    transform: rotate(45deg);
    border: 1px solid #8a6a3a;
    background: #e9dcc0;
  }
  .runes li.first {
    background: #d9a83a;
    border-color: #7a5512;
    box-shadow: 0 0 6px #e8c46a;
  }
  .runes li.corrected {
    background: #b9bdc6;
    border-color: #5d6270;
  }
  .runes li.current {
    background: #f7ecd2;
    border: 2px solid #276951;
    box-shadow: 0 0 6px #6fcfa9;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .progress-row {
    display: flex;
    gap: 0.5rem;
    justify-content: space-between;
    flex-wrap: wrap;
  }
  progress {
    width: 100%;
    height: 12px;
    accent-color: #276951;
    margin: 0.65rem 0;
  }
  .student-voice {
    background: #eddfc3;
    border-left: 4px solid #765629;
    border-radius: 0.4rem;
    padding: 0.75rem;
    margin: 0.7rem 0;
  }
  .student-voice p,
  .coach p {
    margin: 0.4rem 0;
  }
  .say {
    line-height: 1.5;
  }
  .coach {
    background: #e3eddb;
    border: 1px solid #66866b;
    border-radius: 0.5rem;
    padding: 0.75rem;
    margin: 0.7rem 0;
  }
  .primary {
    margin: 0.65rem 0;
    background: #234f40;
    color: white;
  }
  .pa summary {
    cursor: pointer;
    color: #ffe1a2;
    font-weight: 700;
  }
  .reference,
  .map-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 235px), 1fr));
    gap: 0.65rem;
    margin: 0.65rem 0;
  }
  .reference > div,
  .map-grid > label {
    border: 1px solid #bba17a;
    border-radius: 0.5rem;
    padding: 0.7rem;
    background: #28183a;
  }
  .reference p {
    margin: 0.3rem 0;
  }
  .map-grid label,
  .evidence {
    display: grid;
    gap: 0.35rem;
    font-weight: 600;
  }
  .evidence {
    margin: 0.65rem 0;
  }
  .map-grid small {
    font-weight: 400;
    color: #e7d6b8;
  }
  .pa textarea {
    background: #170f25;
    color: #fff1dc;
    border: 1px solid #bba17a;
    border-radius: 0.4rem;
    box-sizing: border-box;
    font: inherit;
    font-weight: 400;
    resize: vertical;
    padding: 0.6rem;
    min-height: 4.5rem;
    width: 100%;
  }
  .check {
    display: flex;
    gap: 0.55rem;
    align-items: flex-start;
    padding: 0.45rem 0;
    line-height: 1.4;
  }
  .check input {
    width: 1.25rem;
    height: 1.25rem;
    flex: none;
    accent-color: #52ae83;
  }
  .pa button:focus-visible,
  .pa textarea:focus-visible,
  .pa select:focus-visible,
  .pa input:focus-visible {
    outline: 3px solid #ffdc93;
    outline-offset: 3px;
  }
  .pa li {
    margin: 0.45rem 0;
  }
  .pa .d669-feedback {
    margin: 0.65rem 0;
  }
  .pa .d669-answers .portal {
    white-space: normal;
  }
  .pa .rehearsal .eyebrow {
    color: #6b4827;
  }
  .pa .rehearsal .d669-feedback p {
    color: #31243b;
  }
  .scripted-answers {
    display: grid;
    gap: 0.65rem;
    margin: 0.9rem 0;
  }
  .scripted-choice {
    display: flex !important;
    align-items: flex-start;
    text-align: left;
    gap: 0.8rem !important;
    line-height: 1.55 !important;
    min-height: 3.2rem;
    padding: 0.8rem !important;
    width: 100%;
    box-sizing: border-box;
  }
  .choice-letter {
    flex: 0 0 1.8rem;
    display: grid;
    place-items: center;
    border: 1px solid currentColor;
    border-radius: 0.35rem;
    min-height: 1.8rem;
    font-weight: 700;
  }
  .scripted-choice span:last-child {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .spoken-model {
    padding: 0.65rem 0.8rem;
    background: #f6edda;
    border-left: 3px solid #977243;
  }
  .speak-first {
    font-weight: 600;
    color: #31243b;
  }
  .speak-practice {
    border: 1px solid #66866b;
    background: #e3eddb;
    border-radius: 0.5rem;
    padding: 0.75rem;
    margin: 0.65rem 0;
  }
  .speak-practice p {
    margin: 0.35rem 0;
    color: #31243b;
  }
  .fine-script {
    font-size: 0.9rem;
  }
</style>

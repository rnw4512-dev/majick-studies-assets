<script lang="ts">
  // Performance-assessment rehearsal for any course that has one (course.rehearsal).
  // Practice decisions, notes and self-checks never change XP, crystals, fragments or mastery.
  import '../study/d669.css'
  import {
    newSession, readRecord, saveSession, answerStep, nextStep, sessionSummary, saveRubricNote,
    type Rehearsal, type RehearsalMode, type RehearsalSession,
  } from '../../core/pa-rehearsal'
  import type { Course } from '../../core/courses'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'

  let { course, rehearsal, workspace, store, onWorkspace }: {
    course: Course
    rehearsal: Rehearsal
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
  } = $props()

  const wordKeys = $derived(Object.keys(rehearsal.words))
  let record = $derived(readRecord(rehearsal, workspace.state.progress))
  let session = $derived(record.current)
  let selected = $state(Object.keys(rehearsal.words)[0])
  let mode = $state<RehearsalMode>('guided')
  let busy = $state(false)
  let error = $state('')
  let showChoices = $state(false)
  let showReference = $state(false)
  let retry = $state(false)

  let wordKey = $derived(session?.word ?? selected)
  let word = $derived(rehearsal.words[wordKey])
  let steps = $derived(rehearsal.steps(wordKey))
  let step = $derived(steps[session?.step ?? 0])
  let last = $derived(session?.attempts.at(-1))
  let feedback = $derived(last?.step === session?.step && !retry ? last : undefined)
  let summary = $derived(session ? sessionSummary(rehearsal, session) : null)
  let rubricNotes = $derived(course.study.studyFrom(workspace.state.progress).rubric ?? {})
  let activeStudent = $derived(session && !session.complete ? step?.student : undefined)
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

  async function start() {
    if (await save(newSession(rehearsal, selected, mode))) {
      showChoices = false
      showReference = false
      retry = false
    }
  }
  async function choose(choice: number) {
    if (session && (await save(answerStep(rehearsal, session, choice)))) {
      retry = false
      showChoices = true
    }
  }
  async function advance() {
    if (session && (await save(nextStep(rehearsal, session)))) {
      showChoices = false
      retry = false
      showReference = false
    }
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
      <p class="eyebrow">{course.id} · Trial Chamber</p>
      <h2>{rehearsal.title}</h2>
      <p>{rehearsal.intro}</p>
    </div>
    <a class="portal" href="#/study">Study Hall</a>
  </header>

  <div class="d669-glass scenario">
    <h3>Scenario brief</h3>
    <p>{rehearsal.scenario}</p>
    <div class="students">
      {#each rehearsal.students as student}
        <div class="student">
          <span aria-hidden="true" class="initial" class:active={activeStudent === student.name}>{student.name.split(' ').map(n => n[0]).join('')}</span>
          <span><strong>{student.name}</strong><small>{student.age}</small></span>
        </div>
      {/each}
    </div>
    <p class="fine">{rehearsal.learnerNote}</p>
  </div>

  <div class="d669-glass">
    <div class="d669-controls">
      <label>Practice word
        <select bind:value={selected} disabled={busy}>{#each wordKeys as w}<option value={w}>{w}</option>{/each}</select>
      </label>
      <label>Practice mode
        <select bind:value={mode} disabled={busy}>
          <option value="guided">Guided — see coaching</option>
          <option value="rehearsal">Rehearsal — respond before seeing feedback</option>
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
    <article class="d669-paper rehearsal" aria-label="Simulated student practice">
      <div class="progress-row">
        <strong>{session.word.toUpperCase()} · {session.mode === 'guided' ? 'Guided practice' : 'Rehearsal'}</strong>
        <span>{summary.corrected}/{summary.total} steps practiced</span>
      </div>
      <progress max={summary.total} value={summary.corrected} aria-label="Rehearsal progress"></progress>
      {#if session.complete}
        <h3>Rehearsal complete</h3>
        <p><strong>{summary.firstCorrect}/{summary.total}</strong> first-try decisions · {summary.corrected} corrected steps · {summary.checked}/{rehearsal.checklist.length} self-checked teaching actions.</p>
        <p>Review the checklist, learner evidence, and your word map below. Rehearse missed moves with a different word next time. This is practice feedback, not a WGU rubric score.</p>
      {:else if step}
        <p class="eyebrow">Step {session.step + 1} of {steps.length}</p>
        <h3>{step.title}</h3>
        <div class="student-voice"><strong>{step.student}</strong><p>{step.prompt}</p></div>
        <p class="say"><strong>Your turn:</strong> Say what you would teach or ask, including how you will check that student's understanding.</p>
        {#if session.mode === 'guided' || showReference}
          <div class="coach"><strong>Coach’s model</strong><p>{step.model}</p></div>
        {:else}
          <button class="portal" disabled={busy} onclick={() => (showReference = true)}>Reveal coaching (optional)</button>
        {/if}
        {#if showChoices || feedback}
          <div class="d669-answers">
            {#each step.options as option, i}
              <button class="portal" class:answer-correct={feedback?.correct && i === feedback.choice} class:answer-wrong={feedback && !feedback.correct && i === feedback.choice} disabled={busy || !!feedback} onclick={() => choose(i)}>{option}</button>
            {/each}
          </div>
        {:else}
          <button class="portal primary" disabled={busy} onclick={() => (showChoices = true)}>I’ve responded aloud — choose my next move</button>
        {/if}
        {#if feedback}
          <div class="d669-feedback" class:correct={feedback.correct} role="status">
            <strong>{feedback.correct ? 'Effective teaching move' : 'Try a different approach'}</strong>
            <p>{feedback.correct ? step.rationale : 'This move leaves the learner’s understanding unverified or reinforces a misconception. ' + step.rationale}</p>
            <p><strong>What to say next:</strong> {step.repair}</p>
          </div>
          {#if feedback.correct}
            <button class="portal primary" disabled={busy} onclick={advance}>{session.step === steps.length - 1 ? 'Complete rehearsal' : 'Next student response'} →</button>
          {:else}
            <button class="portal" disabled={busy} onclick={() => (retry = true)}>Practice the correction and retry</button>
          {/if}
        {/if}
      {/if}
    </article>

    <details class="d669-glass" open={session.mode === 'guided' || session.complete}>
      <summary>Word reference and practice script</summary>
      <div class="reference">
        <div><strong>Phonemes ({word.count})</strong><p>{word.sounds}</p></div>
        <div><strong>Syllables</strong><p>{word.syllables}</p></div>
        <div><strong>Morphemes</strong><p>{word.morphemes}</p></div>
        <div><strong>Sentence · verb</strong><p>{word.sentence}</p></div>
      </div>
      <p class="fine">Sound models reflect a common American English pronunciation; dialects may vary. Tap sounds, clap syllables, and use written word parts for meaning.</p>
      <ol>{#each steps as s}<li><strong>{s.title}:</strong> {s.model}</li>{/each}</ol>
    </details>

    <div class="d669-glass">
      <h3>Four-part word map</h3>
      <p>Fill in each box yourself. Give the students time to write/draw, then ask them to describe or read their responses aloud.</p>
      <div class="map-grid">
        {#each rehearsal.mapFields as field, i}
          <label>{field}
            <textarea value={session.map[i] ?? ''} disabled={busy} onchange={e => edit('map', i, e.currentTarget.value)} placeholder={field === 'Illustration' ? 'Describe what you would draw…' : 'Write your own example…'}></textarea>
            {#if session.mode === 'guided' || session.complete}<small>Model: {mapExample(i)}</small>{/if}
          </label>
        {/each}
      </div>
    </div>

    <div class="d669-glass">
      <h3>Individual learner evidence</h3>
      <p>Record what each learner demonstrated, any gap, the feedback you gave and the result of their retry. These are your rehearsal notes.</p>
      {#each rehearsal.students as student, i}
        <label class="evidence">{student.name}
          <textarea value={session.evidence[i] ?? ''} disabled={busy} onchange={e => edit('evidence', i, e.currentTarget.value)} placeholder="Observed evidence → correction → retry"></textarea>
        </label>
      {/each}
    </div>

    <div class="d669-glass">
      <h3>Teaching checklist <span class="fine">{summary.checked}/{rehearsal.checklist.length}</span></h3>
      <p>Self-check only the actions you actually rehearsed aloud. Your rubric notes below stay separate.</p>
      {#each rehearsal.checklist as criterion, i}
        <label class="check"><input type="checkbox" checked={session.checklist[i]} disabled={busy} onchange={e => check(i, e.currentTarget.checked)} /><span>{criterion}</span></label>
      {/each}
      <label class="evidence">Reflection: What went well, what gap did you identify, and what would you change?
        <textarea value={session.notes} disabled={busy} onchange={e => session && void save({ ...session, notes: e.currentTarget.value })} placeholder="Use specific evidence from the rehearsal…"></textarea>
      </label>
      <p class="fine">Changes save on leaving each field. Practice decisions and self-checks do not alter OA mastery or grant XP, crystals or egg fragments.</p>
    </div>
  {/if}

  <details class="d669-glass">
    <summary>Rubric notes for your {course.id} task</summary>
    {#each rehearsal.rubric.parts as part}
      <h3>Part {part.id}: {part.title}</h3>
      {#each part.criteria as id}
        <label class="evidence">{id}<textarea disabled={busy} value={rubricNotes[id] ?? ''} onchange={e => note(id, e.currentTarget.value)}></textarea></label>
      {/each}
    {/each}
    <h3>Shared criteria</h3>
    {#each rehearsal.rubric.shared as id}
      <label class="evidence">{id}<textarea disabled={busy} value={rubricNotes[id] ?? ''} onchange={e => note(id, e.currentTarget.value)}></textarea></label>
    {/each}
    <p class="fine">Notes save when you leave the box. These are preparation notes, not official rubric scores.</p>
  </details>

  <details class="d669-glass">
    <summary>Comprehension strategies from the scenario materials</summary>
    <dl>{#each rehearsal.strategies as [name, desc]}<dt>{name}</dt><dd>{desc}</dd>{/each}</dl>
  </details>
  <details class="d669-glass">
    <summary>Lesson materials and readiness</summary>
    <ul>{#each rehearsal.materials as item}<li>{item}</li>{/each}</ul>
  </details>
  <details class="d669-glass">
    <summary>Completed rehearsals ({record.history.length})</summary>
    {#if !record.history.length}
      <p>Your completed runs will appear here.</p>
    {:else}
      <ul>
        {#each [...record.history].reverse() as run}
          {@const s = sessionSummary(rehearsal, run)}
          <li>{new Date(run.updatedAt).toLocaleDateString()} · {run.word} · {run.mode} · {s.firstCorrect}/{s.total} first-try decisions</li>
        {/each}
      </ul>
    {/if}
  </details>
</section>

<style>
  .pa { margin-top: 0.75rem; gap: 0.8rem; }
  .pa-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
  .pa-head h2 { font: 700 clamp(1.55rem, 3vw, 2.1rem) / 1.15 Georgia, serif; color: #ffe1a2; margin: 0.3rem 0; }
  .pa-head p { max-width: 65ch; margin: 0.3rem 0; }
  .eyebrow { font-size: 0.8rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
  .pa-head .eyebrow { color: #eebf84; }
  .students { display: grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); gap: 0.5rem; margin: 0.7rem 0; }
  .student { display: flex; gap: 0.5rem; align-items: center; border: 1px solid #b69b71; border-radius: 0.5rem; padding: 0.5rem; background: #231332; }
  .student strong, .student small { display: block; }
  .student small, .fine { font-size: 0.87rem; color: #eadbc5; }
  .initial { border: 1px solid #c7a978; display: grid; place-items: center; width: 2.2rem; height: 2.2rem; flex: none; border-radius: 50%; background: #59406e; color: #fff1dc; font-weight: 700; }
  .initial.active { background: #246050; box-shadow: 0 0 8px #8debc9; border-color: #94ead0; }
  .rehearsal { width: 100%; box-sizing: border-box; }
  .progress-row { display: flex; gap: 0.5rem; justify-content: space-between; flex-wrap: wrap; }
  progress { width: 100%; height: 12px; accent-color: #276951; margin: 0.65rem 0; }
  .student-voice { background: #eddfc3; border-left: 4px solid #765629; border-radius: 0.4rem; padding: 0.75rem; margin: 0.7rem 0; }
  .student-voice p, .coach p { margin: 0.4rem 0; }
  .say { line-height: 1.5; }
  .coach { background: #e3eddb; border: 1px solid #66866b; border-radius: 0.5rem; padding: 0.75rem; margin: 0.7rem 0; }
  .primary { margin: 0.65rem 0; background: #234f40; color: white; }
  .pa summary { cursor: pointer; color: #ffe1a2; font-weight: 700; }
  .reference, .map-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 235px), 1fr)); gap: 0.65rem; margin: 0.65rem 0; }
  .reference > div, .map-grid > label { border: 1px solid #bba17a; border-radius: 0.5rem; padding: 0.7rem; background: #28183a; }
  .reference p { margin: 0.3rem 0; }
  .map-grid label, .evidence { display: grid; gap: 0.35rem; font-weight: 600; }
  .evidence { margin: 0.65rem 0; }
  .map-grid small { font-weight: 400; color: #e7d6b8; }
  .pa textarea { background: #170f25; color: #fff1dc; border: 1px solid #bba17a; border-radius: 0.4rem; box-sizing: border-box; font: inherit; font-weight: 400; resize: vertical; padding: 0.6rem; min-height: 4.5rem; width: 100%; }
  .check { display: flex; gap: 0.55rem; align-items: flex-start; padding: 0.45rem 0; line-height: 1.4; }
  .check input { width: 1.25rem; height: 1.25rem; flex: none; accent-color: #52ae83; }
  .pa button:focus-visible, .pa textarea:focus-visible, .pa select:focus-visible, .pa input:focus-visible { outline: 3px solid #ffdc93; outline-offset: 3px; }
  .pa li { margin: 0.45rem 0; }
  .pa .d669-feedback { margin: 0.65rem 0; }
  .pa .d669-answers .portal { white-space: normal; }
  .pa .rehearsal .eyebrow { color: #6b4827; }
  .pa .rehearsal .d669-feedback p { color: #31243b; }
</style>

<script lang="ts">
  import '../study/d669.css'
  import { tick } from 'svelte'
  import type { Workspace } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import {
    type LessonArchitect,
    type PlanningRecord,
    availableStage,
    choosePlan,
    completeStage,
    correctChoice,
    movePlan,
    planSummary,
    planText,
    readPlan,
    savePlan,
    writeDraft,
  } from '../../core/lesson-architect'

  let {
    architect,
    workspace,
    store,
    onWorkspace,
    embedded = false,
  }: {
    architect: LessonArchitect
    embedded?: boolean
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
  } = $props()

  let record = $derived(readPlan(architect, workspace.state.progress))
  let plan = $derived(record.status === 'unreadable' ? null : record.plan)
  let step = $derived(plan ? architect.steps[plan.step] : undefined)
  let stage = $derived(plan ? plan.stages[plan.step] : undefined)
  let lastChoice = $derived(stage?.choices.at(-1))
  let accepted = $derived(!!step && !!stage && correctChoice(step, stage))
  let available = $derived(plan ? availableStage(architect, plan) : 0)
  let summary = $derived(plan ? planSummary(architect, plan) : undefined)
  let draft = $state('')
  let dirty = $derived(!!stage && draft !== stage.draft)
  let loadedStep = -1
  let loadedDraft = ''
  let busy = $state(false)
  let error = $state('')
  let notice = $state('')
  let stageHeading: HTMLElement | undefined = $state()
  let planBox: HTMLTextAreaElement | undefined = $state()
  let showExample = $state(false)

  $effect.pre(() => {
    const index = plan?.step ?? -1
    const saved = stage?.draft ?? ''
    if (index !== loadedStep || saved !== loadedDraft) {
      draft = saved
      loadedStep = index
      loadedDraft = saved
      showExample = false
    }
  })

  async function commit(change: (saved: PlanningRecord) => PlanningRecord, focus = false) {
    if (busy || !plan) return false
    busy = true
    error = ''
    notice = ''
    try {
      onWorkspace(
        await store.update(workspace.localRevision, state => {
          const current = readPlan(architect, state.progress)
          if (current.status === 'unreadable') throw Error('Unreadable checkpoint')
          savePlan(architect, state, change(current.plan))
        }),
      )
      if (focus) {
        await tick()
        stageHeading?.focus()
      }
      return true
    } catch {
      error =
        'Could not save. Your previous checkpoint is protected. Copy any unsaved writing before reopening the latest checkpoint.'
      return false
    } finally {
      busy = false
    }
  }

  async function choose(choice: number) {
    await commit(saved => choosePlan(architect, saved, choice))
  }

  async function saveDraft(advance: boolean) {
    const value = draft
    if (await commit(saved => writeDraft(architect, saved, value, advance), advance)) {
      notice = advance ? 'Draft saved.' : 'Draft saved to your lesson plan.'
    }
  }

  async function navigate(index: number) {
    if (dirty || index === plan?.step) return
    await commit(saved => movePlan(architect, saved, index), true)
  }

  async function copyPlan() {
    if (!plan) return
    try {
      await navigator.clipboard.writeText(planText(architect, plan))
      notice = 'Saved practice lesson plan copied.'
    } catch {
      planBox?.focus()
      planBox?.select()
      notice = 'Copy the selected text using your device’s copy command.'
    }
  }
</script>

<section class="d669-course architect" aria-label="Lesson Architect practice">
  <header class="d669-glass">
    <div class="d669-toolbar">
      <div class="d669-title">
        <h2>{architect.title}</h2>
      </div>
      {#if !embedded}<a class="portal" href="#/trials/pa">Vocabulary rehearsal</a>{/if}
    </div>
    <p>
      {architect.grade}. Make text-driven teaching decisions, then write each section of your own practice lesson plan.
      This workshop uses an original sample passage, not an official PA prompt or rubric score.
    </p>
    {#if summary}
      <div class="progress-row">
        <strong>{summary.complete}/{summary.total} sections drafted</strong>
        <span>
          {summary.attempted
            ? summary.firstCorrect + '/' + summary.attempted + ' first-try decisions correct'
            : 'No decisions attempted yet'}
        </span>
      </div>
      <progress max={summary.total} value={summary.complete} aria-label="Lesson plan progress"></progress>
    {/if}
  </header>
  {#if !plan || !summary}
    <div class="d669-glass">
      <p role="alert">
        Your saved planning checkpoint cannot be read by this version. It has not been changed. Export a backup before
        seeking help.
      </p>
      <a class="portal" href="#/archive">Scholar’s Archive</a>
    </div>
  {:else}
    <details class="d669-glass section-picker" open={plan.step === architect.steps.length}>
      <summary>Jump to a saved section</summary>
      <nav class="stage-nav" aria-label="Lesson plan sections">
        {#each architect.steps as item, index}
          <button
            class="portal section-choice"
            aria-current={index === plan.step ? 'step' : undefined}
            disabled={busy || dirty || index > available}
            onclick={() => navigate(index)}
          >
            <span>{index + 1}. {item.title}</span>
            <small>
              {completeStage(item, plan.stages[index])
                ? 'Draft saved'
                : index === plan.step
                  ? 'Current'
                  : index > available
                    ? 'Locked'
                    : 'Ready'}
            </small>
          </button>
        {/each}
        {#if available === architect.steps.length}
          <button
            class="portal section-choice"
            aria-current={plan.step === architect.steps.length ? 'step' : undefined}
            disabled={busy || dirty}
            onclick={() => navigate(architect.steps.length)}
          >
            Review saved plan
          </button>
        {/if}
      </nav>
    </details>
    {#if error}<p role="alert" class="d669-glass">{error}</p>{/if}
    {#if notice}<p role="status" class="d669-glass notice">{notice}</p>{/if}
    {#if step && stage}
      <article class="d669-paper">
        <p class="stage-count">Section {plan.step + 1} of {architect.steps.length}</p>
        <h3 tabindex="-1" bind:this={stageHeading}>{step.title}</h3>
        <p class="prompt">{step.prompt}</p>
        <details class="passage" open>
          <summary>{architect.passage.title} · original passage</summary>
          {#each architect.passage.paragraphs as paragraph, index}<p>
              <strong>{index + 1}.</strong>
              {paragraph}
            </p>{/each}
          <p class="learners"><strong>Learner context:</strong> {architect.learners}</p>
        </details>
        <div class="d669-answers" role="group" aria-label="Planning options">
          {#each step.choices as choice, index}
            <button
              class="portal option"
              class:answer-correct={accepted && index === step.answer}
              class:answer-wrong={!accepted && lastChoice === index}
              disabled={busy || accepted}
              onclick={() => choose(index)}
            >
              <span aria-hidden="true" class="letter">{String.fromCharCode(65 + index)}</span><span>{choice}</span>
            </button>
          {/each}
        </div>
        {#if lastChoice !== undefined}
          <div class="d669-feedback" class:correct={accepted} role="status">
            <strong>{accepted ? 'Effective planning move' : 'Reconsider this plan'}</strong>
            <p>{step.feedback[lastChoice]}</p>
            {#if !accepted}<p>Try another option using the text and learner needs.</p>{/if}
          </div>
        {/if}
        {#if accepted}
          <section class="draft-area" aria-label="Your planning draft">
            <h4>Apply it to your plan</h4>
            <p>{step.draftPrompt}</p>
            <button class="portal" aria-expanded={showExample} onclick={() => (showExample = !showExample)}>
              {showExample ? 'Hide example draft' : 'Show example draft'}
            </button>
            {#if showExample}
              <div class="example">
                <p>{step.modelDraft}</p>
                <button class="portal" disabled={busy || !!draft.trim()} onclick={() => (draft = step.modelDraft)}>
                  Use example as a starting draft
                </button>
              </div>
            {/if}
            <label>
              Your draft for this section
              <textarea
                bind:value={draft}
                maxlength={4000}
                rows={6}
                disabled={busy}
                placeholder="Write or adapt the plan in your own words…"></textarea>
            </label>
            <p class="small">
              {dirty
                ? 'Unsaved draft — save before leaving or changing sections.'
                : stage.draft
                  ? 'Saved draft.'
                  : 'Your writing is self-reviewed, not automatically scored.'}
            </p>
            <div class="actions">
              {#if dirty}<button class="portal" disabled={busy} onclick={() => (draft = stage?.draft ?? '')}>
                  Discard unsaved changes
                </button>{/if}
              <button class="portal" disabled={busy || !draft.trim() || !dirty} onclick={() => saveDraft(false)}>
                Save draft
              </button>
              <button class="portal primary" disabled={busy || !draft.trim()} onclick={() => saveDraft(true)}>
                {plan.step === architect.steps.length - 1 ? 'Save and review plan' : 'Save and continue'}
              </button>
            </div>
          </section>
        {/if}
      </article>
    {:else}
      <article class="d669-paper">
        <h3 tabindex="-1" bind:this={stageHeading}>Practice lesson plan complete</h3>
        <p>
          <strong>{summary.firstCorrect}/{summary.total}</strong> first-try planning decisions. All {summary.total} sections
          have saved drafts. The choices were checked; your written plan has not been graded.
        </p>
        {#if summary.firstCorrect < summary.total}
          <h4>Review these planning decisions</h4>
          <ul>
            {#each architect.steps as item, index}
              {#if plan.stages[index].choices[0] !== item.answer}
                <li><strong>{item.title}</strong>: {item.feedback[plan.stages[index].choices[0]]}</li>
              {/if}
            {/each}
          </ul>
        {/if}
        <p>
          Revisit any section above to revise your own writing. Check the official PA directions and template, relevant
          standard and required sources before submitting any real lesson plan.
        </p>
        <label>
          Saved practice lesson plan
          <textarea class="plan-preview" readonly value={planText(architect, plan)} rows={18} bind:this={planBox}
          ></textarea>
        </label>
        <button class="portal primary" onclick={copyPlan}>Copy saved plan</button>
      </article>
    {/if}
    <p class="d669-glass small">
      Planning choices and drafts save in your existing course workspace. No XP, crystals, egg fragments, OA mastery or
      official rubric score are awarded here.
    </p>
  {/if}
</section>

<style>
  .architect {
    min-width: 0;
  }
  .architect .d669-paper {
    width: 100%;
    max-width: 54rem;
    box-sizing: border-box;
    overflow-wrap: anywhere;
  }
  .progress-row,
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: space-between;
  }
  progress {
    width: 100%;
    height: 12px;
    accent-color: #427d5c;
    margin-top: 0.5rem;
  }
  .section-picker summary {
    cursor: pointer;
    font-weight: 700;
    color: #ffe1a2;
  }
  .stage-nav {
    margin-top: 0.55rem;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 10.5rem), 1fr));
    gap: 0.45rem;
  }
  .section-choice {
    min-width: 0;
    display: grid;
    gap: 0.2rem;
    text-align: start;
    white-space: normal;
  }
  .section-choice small {
    font-weight: normal;
  }
  .section-choice[aria-current='step'] {
    background: #234f40;
    color: white;
    border-color: #94ead0;
  }
  .stage-count {
    font-size: 0.85rem;
    font-weight: bold;
    color: #654120;
  }
  .prompt {
    font-weight: 600;
    line-height: 1.5;
  }
  .passage,
  .example {
    background: #f1e3c7;
    border: 1px solid #9b7849;
    padding: 0.7rem 0.85rem;
    border-radius: 0.45rem;
  }
  .passage summary {
    cursor: pointer;
    font-weight: bold;
  }
  .passage p {
    line-height: 1.5;
    margin: 0.5rem 0;
  }
  .learners {
    border-top: 1px solid #bba17a;
    padding-top: 0.55rem;
  }
  .option {
    display: flex;
    flex-wrap: nowrap;
    white-space: normal;
    width: 100%;
    gap: 0.65rem;
    line-height: 1.45;
    text-align: left;
  }
  .option > span:last-child {
    min-width: 0;
  }
  .letter {
    flex: none;
    border: 1px solid currentColor;
    border-radius: 0.25rem;
    padding: 0.1rem 0.35rem;
    font-weight: bold;
  }
  .draft-area {
    margin-top: 1rem;
  }
  .example {
    margin: 0.65rem 0;
  }
  label {
    display: grid;
    gap: 0.35rem;
    font-weight: 600;
    margin-top: 0.6rem;
  }
  textarea {
    box-sizing: border-box;
    width: 100%;
    border: 1px solid #8a6b42;
    border-radius: 0.4rem;
    background: #fffaf0;
    color: #31243b;
    font: inherit;
    font-weight: normal;
    resize: vertical;
    padding: 0.65rem;
  }
  .primary {
    background: #234f40;
    color: white;
  }
  .small {
    font-size: 0.88rem;
  }
  .notice {
    margin: 0;
  }
</style>

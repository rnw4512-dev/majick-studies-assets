<script lang="ts">
  import InvestigationEvidence from './InvestigationEvidence.svelte'
  import { onMount, tick } from 'svelte'
  import type { Study, StudyEngine } from '../../core/course/study'
  import ExamChamber from './ExamChamber.svelte'
  let {
    study,
    busy,
    onChoose,
    onMove,
    onFlag,
    onFinish,
    onEnd,
    engine,
  }: {
    study: Study
    /** The course's study engine (reads the current exam question). */
    engine: StudyEngine
    busy: boolean
    onChoose: (choice: string) => void
    onMove: (index: number) => void
    onFlag: () => void
    onFinish: () => void
    onEnd?: () => void
  } = $props()
  let draft = $derived(study.session!.exam!)
  let question = $derived(engine.examQuestion(study))
  let answered = $derived(draft.answers.filter(Boolean).length)
  let review = $state(false),
    now = $state(Date.now()),
    heading = $state<HTMLElement>()
  let remaining = $derived(draft.deadline === null ? null : Math.max(0, Math.ceil((draft.deadline - now) / 1000)))
  onMount(() => {
    const timer = setInterval(() => (now = Date.now()), 1000)
    return () => clearInterval(timer)
  })
  async function move(i: number) {
    review = false
    onMove(i)
    await tick()
    heading?.focus()
  }
</script>

<section class="simulator d669-glass" aria-label="Independent exam simulator">
  <ExamChamber {study} />
  <div class="exam-head">
    <h3 tabindex="-1" bind:this={heading}>Question {draft.cursor + 1} of {draft.answers.length}</h3>
    {#if onEnd}<button class="end-session" disabled={busy} onclick={onEnd}>End exam</button>{/if}
  </div>
  <div class="status">
    <span>{answered}/{draft.answers.length} answered · {draft.flags.length} flagged</span>{#if remaining !== null}<span
        aria-label="Time remaining"
      >
        {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
      </span>{:else}<span>Untimed rehearsal</span>{/if}
  </div>
  {#if remaining === 0}<p role="status">
      Practice time elapsed. You may finish in overtime; no answers or progress are discarded.
    </p>{/if}
  {#if !review && question}
    <article class="d669-paper">
      <h3>{question.prompt}</h3>
      {#if question.investigation}<InvestigationEvidence investigation={question.investigation} />{/if}
      <div class="d669-answers">
        {#each question.options as option}<button
            class="portal"
            aria-pressed={draft.answers[draft.cursor] === option}
            disabled={busy}
            onclick={() => onChoose(option)}
          >
            {option}
          </button>{/each}
      </div>
    </article>
    <div class="controls">
      <button class="portal" disabled={busy || draft.cursor === 0} onclick={() => move(draft.cursor - 1)}>
        Previous question
      </button><button
        class="portal"
        disabled={busy}
        aria-pressed={draft.flags.includes(draft.cursor)}
        onclick={onFlag}
      >
        {draft.flags.includes(draft.cursor) ? 'Remove flag' : 'Flag for review'}
      </button><button
        class="portal"
        disabled={busy || draft.cursor >= draft.answers.length - 1}
        onclick={() => move(draft.cursor + 1)}
      >
        Next question
      </button>
    </div>
  {/if}
  <button class="portal" disabled={busy} onclick={() => (review = !review)}>
    {review ? 'Return to question' : 'Review exam'}
  </button>
  {#if review}<div class="review">
      <h4>Review before submission</h4>
      <p>
        {draft.answers.length - answered} unanswered · {draft.flags.length} flagged. Select any question to revisit it.
      </p>
      <div class="numbers">
        {#each draft.answers as answer, i}<button
            class="portal"
            disabled={busy}
            aria-label={'Question ' +
              (i + 1) +
              (answer ? ', answered' : ', unanswered') +
              (draft.flags.includes(i) ? ', flagged' : '')}
            onclick={() => move(i)}
          >
            {i + 1}{answer ? ' ✓' : ' —'}{draft.flags.includes(i) ? ' ⚑' : ''}
          </button>{/each}
      </div>
      <button class="portal" disabled={busy || answered !== draft.answers.length} onclick={onFinish}>
        Submit final exam
      </button>
      <p>All {draft.answers.length} answers are required. Your final selections are scored once, after submission.</p>
    </div>{/if}
  <p role="status">{busy ? 'Saving checkpoint…' : 'Answers and flags saved on this device.'}</p>
</section>

<style>
  .simulator {
    display: grid;
    gap: 0.7rem;
    min-width: 0;
    color: #fff0dc;
  }
  .simulator h3 {
    margin: 0.15rem 0;
  }
  .status,
  .controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
  }
  .simulator .portal {
    min-height: 44px;
    white-space: normal;
    max-width: 100%;
  }
  .simulator [aria-pressed='true'] {
    outline: 3px solid #dfb86b;
    outline-offset: 2px;
  }
  .numbers {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(58px, 1fr));
    gap: 0.35rem;
  }
  .review {
    display: grid;
    gap: 0.5rem;
  }
  .simulator .d669-paper {
    min-width: 0;
  }
  .simulator .d669-answers button[aria-pressed='true'] {
    background: #e5d4f7;
    color: #271838;
  }
  .exam-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
  .exam-head h3 {
    margin-right: auto;
  }
  .end-session {
    min-height: 36px;
    padding: 0.25rem 0.7rem;
    border: 1px solid #c89ea6;
    border-radius: 8px;
    background: #4a2836;
    color: #ffe9ec;
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }
  .end-session:disabled {
    opacity: 0.5;
  }
</style>

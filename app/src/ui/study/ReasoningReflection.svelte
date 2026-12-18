<script lang="ts">
  import { untrack } from 'svelte'
  import type { CourseQuestion } from '../../core/course/content'
  let {
    question,
    chosen,
    saved = '',
    busy = false,
    onSave,
  }: {
    question: CourseQuestion
    chosen: string
    saved?: string
    busy?: boolean
    onSave: (note: string) => Promise<boolean>
  } = $props()
  let note = $state(untrack(() => saved)),
    status = $state('')
  let reason = $derived(question.options.indexOf(chosen))
  async function save() {
    status = ''
    if (await onSave(note)) status = 'Reasoning saved.'
    else status = 'Could not save. Try again.'
  }
</script>

{#if chosen !== question.answer && reason >= 0 && question.distractorRationales?.[reason]}
  <p><strong>Why your choice does not fit:</strong> {question.distractorRationales[reason]}</p>
{/if}
<details>
  <summary>Explain your reasoning (optional)</summary>
  <label>
    Which evidence matters most, which literacy principle applies, and why is the closest alternative less appropriate?
    <textarea bind:value={note} rows="3" maxlength="1200" placeholder="Write your explanation in your own words."
    ></textarea>
  </label>
  <button class="portal" disabled={busy || !note.trim()} onclick={save}>Save reasoning</button>
  <p role="status">{status}</p>
  <p><strong>Self-check:</strong> {question.conceptRule ?? question.why}</p>
  <small>Reflection is saved for your own review, not automatically graded and does not earn rewards.</small>
</details>

<style>
  textarea {
    display: block;
    width: 100%;
    box-sizing: border-box;
    margin: 0.5rem 0;
    padding: 0.6rem;
    border: 1px solid #9c805e;
    border-radius: 8px;
    background: #fff8ed;
    color: #302337;
    font: inherit;
  }
  details {
    margin: 0.5rem 0;
  }
  summary {
    cursor: pointer;
  }
</style>

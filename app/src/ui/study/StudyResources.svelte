<script lang="ts">
  // The Study toolkit for a course that supplies resources (course.resources).
  import { sourceLink } from '../../core/course/content'
  import type { Course } from '../../core/courses'
  import type { CourseResources } from '../../core/courses'
  import StudyResource from './StudyResource.svelte'
  let { course, resources }: { course: Course<string>; resources: CourseResources } = $props()
  let glossary = $derived(course.content.glossary)
  let activities = $derived(resources.activities)
  let documents = $derived(resources.documents)
  let supplemental = $derived({ handsOn: resources.handsOn })
  let tab = $state<'cards' | 'activities' | 'scenarios' | 'sources'>('cards')
  let search = $state('')
  let index = $state(0)
  let reveal = $state(false)
  let packIndex = $state(0)
  let activityIndex = $state(0)
  let choice = $state<number | null>(null)
  let scenarioIndex = $state(0)
  let scenarioChoice = $state<number | null>(null)
  let rehearsal = $state(false)
  let cards = $derived(
    glossary.filter(([term, definition]) => (term + ' ' + definition).toLowerCase().includes(search.toLowerCase())),
  )
  let card = $derived(cards[index])
  let pack = $derived(activities.packs[packIndex])
  let activity = $derived(pack.activities[activityIndex])
  let scenario = $derived(supplemental.handsOn[scenarioIndex])
</script>

<section class="d669-glass" aria-label={course.id + ' study toolkit'}>
  <h3>{course.id} Study Toolkit</h3>
  <p>
    Practice and review the supplied course material. Toolkit activities are guided review and do not award independent
    mastery or XP.
  </p>
  <div class="d669-controls">
    <button class="portal" aria-pressed={tab === 'cards'} onclick={() => (tab = 'cards')}>Vocabulary flashcards</button>
    <button class="portal" aria-pressed={tab === 'activities'} onclick={() => (tab = 'activities')}>
      Lesson activities
    </button>
    <button class="portal" aria-pressed={tab === 'scenarios'} onclick={() => (tab = 'scenarios')}>
      Teaching scenarios
    </button>
    <button class="portal" aria-pressed={tab === 'sources'} onclick={() => (tab = 'sources')}>
      Course source library
    </button>
  </div>
  <article class="d669-paper">
    {#if tab === 'cards'}
      <label>
        Find vocabulary <input
          type="search"
          value={search}
          oninput={e => {
            search = e.currentTarget.value
            index = 0
            reveal = false
          }}
        />
      </label>
      {#if card}
        <p>Card {index + 1} of {cards.length}</p>
        <h3 class="flashcard-term">{card[0]}</h3>
        {#if reveal}<p>{card[1]}</p>{/if}
        <div class="d669-controls">
          <button
            class="portal"
            disabled={index === 0}
            onclick={() => {
              index--
              reveal = false
            }}
          >
            Previous card
          </button>
          <button class="portal" onclick={() => (reveal = !reveal)}>
            {reveal ? 'Hide definition' : 'Reveal definition'}
          </button>
          <button
            class="portal"
            disabled={index + 1 === cards.length}
            onclick={() => {
              index++
              reveal = false
            }}
          >
            Next card
          </button>
        </div>
      {:else}<p>No matching terms.</p>{/if}
    {:else if tab === 'activities'}
      <label>
        Activity pack <select
          value={packIndex}
          onchange={e => {
            packIndex = Number(e.currentTarget.value)
            activityIndex = 0
            choice = null
          }}
        >
          {#each activities.packs as p, i}<option value={i}>{p.title}</option>{/each}
        </select>
      </label>
      <p>{pack.summary}</p>
      <p>Activity {activityIndex + 1} of {pack.activities.length}</p>
      <h3>{activity.title}</h3>
      <p>{activity.prompt}</p>
      <div class="d669-answers">
        {#each activity.options as option, i}<button
            class="portal"
            class:answer-correct={choice !== null && i === activity.correct}
            class:answer-wrong={choice === i && i !== activity.correct}
            disabled={choice !== null}
            onclick={() => (choice = i)}
          >
            {option}{#if choice !== null && i === activity.correct}
              — ✓ Correct answer{:else if choice === i}
              — ✗ Incorrect{/if}
          </button>{/each}
      </div>
      {#if choice !== null}<div class="d669-feedback" role="status">
          <strong>{choice === activity.correct ? 'Correct' : 'Review the explanation'}</strong>
          <p>{activity.explanation}</p>
        </div>{/if}
      <div class="d669-controls">
        <button
          class="portal"
          disabled={activityIndex === 0}
          onclick={() => {
            activityIndex--
            choice = null
          }}
        >
          Previous activity
        </button><button
          class="portal"
          disabled={activityIndex + 1 === pack.activities.length}
          onclick={() => {
            activityIndex++
            choice = null
          }}
        >
          Next activity
        </button><button class="portal" onclick={() => (choice = null)}>Retry activity</button>
      </div>
      <details>
        <summary>Source and learning notes</summary>
        <p>{pack.provenance_policy}</p>
        {#each pack.resources as resource}{#if sourceLink(resource.url)}<p>
              <a href={resource.url}>{resource.title}</a>
            </p>{/if}{/each}
      </details>
    {:else if tab === 'scenarios'}
      <label>
        Classroom scenario <select
          value={scenarioIndex}
          onchange={e => {
            scenarioIndex = Number(e.currentTarget.value)
            scenarioChoice = null
            rehearsal = false
          }}
        >
          {#each supplemental.handsOn as item, i}<option value={i}>{item.title}</option>{/each}
        </select>
      </label>
      <h3>{scenario.title}</h3>
      <p>{scenario.context}</p>
      <p>{scenario.student}</p>
      <p><strong>{scenario.guided}</strong></p>
      <div class="d669-answers">
        {#each scenario.choices as option, i}<button
            class="portal"
            class:answer-correct={scenarioChoice !== null && i === scenario.answer}
            class:answer-wrong={scenarioChoice === i && i !== scenario.answer}
            disabled={scenarioChoice !== null}
            onclick={() => (scenarioChoice = i)}
          >
            {option}{#if scenarioChoice !== null && i === scenario.answer}
              — ✓ Correct answer{:else if scenarioChoice === i}
              — ✗ Incorrect{/if}
          </button>{/each}
      </div>
      {#if scenarioChoice !== null}<div class="d669-feedback" role="status">
          <p>{scenario.clue}</p>
          <strong>Teaching steps</strong>
          <ol>
            {#each scenario.steps as step}<li>{step}</li>{/each}
          </ol>
          <button class="portal" onclick={() => (rehearsal = !rehearsal)}>Transfer challenge</button>{#if rehearsal}<p>
              {scenario.transfer}
            </p>
            <p>{scenario.challenge}</p>
            <label>Rehearse your teacher response<textarea rows="4"></textarea></label>
            <details>
              <summary>Self-check feedback points</summary>
              <ul>
                {#each scenario.feedbackPoints as point}<li>{point}</li>{/each}
              </ul>
            </details>{/if}
        </div>{/if}
      <button
        class="portal"
        onclick={() => {
          scenarioChoice = null
          rehearsal = false
        }}
      >
        Retry scenario
      </button>
    {:else}
      <p>
        Original supplied and transcribed course documents, including their verification and provenance notes. These are
        reference materials, not a verified official answer key.
      </p>
      {#each documents as item}<details>
          <summary>{item.title}</summary>
          <p>{item.source}</p>
          <StudyResource value={item.document} />
        </details>{/each}
      <h3>Structured teaching tasks</h3>
      {#each activities.tasks as task}<details>
          <summary>{task.title}</summary><StudyResource value={task} />
        </details>{/each}
    {/if}
  </article>
</section>

<style>
  .d669-paper h3.flashcard-term {
    color: #3a2050;
    font:
      700 clamp(1.6rem, 4vw, 2.25rem)/1.2 Georgia,
      serif;
  }
  .d669-paper input[type='search'] {
    display: block;
    width: 100%;
    min-height: 44px;
    background: #fffaf0;
    color: #302337;
    border: 1px solid #79617f;
    border-radius: 7px;
    padding: 0.65rem;
    font: inherit;
  }
  .d669-paper input[type='search']:focus-visible {
    outline: 3px solid #67418b;
    outline-offset: 2px;
  }
</style>

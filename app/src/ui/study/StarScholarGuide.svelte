<script lang="ts">
  // The Star Scholar, the Study Hall's learning guide. She walks the learner through the lesson one tip at a time.
  // Every tip is the lesson's own supplied text (objective, key ideas, worked examples, reflection prompts, what's next);
  // only the short lead-in phrases are hers. Visual and navigational only: no progress, XP or rewards change here.
  import type { LessonTopic } from '../../core/course/content'

  let { topic, objective, ideas }: { topic?: LessonTopic & { next?: string }; objective?: string; ideas?: string[] } =
    $props()

  type Tip = { kind: string; text: string }
  let tips = $derived.by(() => {
    const list: Tip[] = []
    if (objective) list.push({ kind: "Today's goal", text: objective })
    const keys = topic?.keyIdeas ?? ideas ?? []
    keys.forEach((idea, i) =>
      list.push({ kind: keys.length > 1 ? `Key idea ${i + 1} of ${keys.length}` : 'Key idea', text: idea }),
    )
    for (const [label, text] of Object.entries(topic?.example ?? {}))
      list.push({ kind: 'Worked example', text: label + ': ' + text })
    for (const text of topic?.examples ?? []) list.push({ kind: 'Worked example', text })
    for (const text of topic?.reflection ?? []) list.push({ kind: 'Pause and think', text })
    if (topic?.next) list.push({ kind: 'Coming up next', text: topic.next })
    return list
  })
  const LEAD: Record<string, string> = {
    "Today's goal": "Let's set our course. By the end of this part you should be able to…",
    'Worked example': 'Watch the idea at work:',
    'Pause and think': 'Before you move on, think this through in your own words:',
    'Coming up next': "You've reached the end of this part. Next on our star chart:",
  }
  let index = $state(0)
  let key = $derived(topic?.id ?? objective ?? '')
  $effect(() => {
    void key
    index = 0
  })
  let tip = $derived(tips[Math.min(index, tips.length - 1)])
  let lead = $derived(
    tip
      ? (LEAD[tip.kind] ??
          (index === (objective ? 1 : 0)
            ? "Here's the first big idea to hold onto:"
            : "Here's the next idea to add to your map:"))
      : '',
  )
</script>

{#if tip}
  <section class="star-guide" data-testid="star-scholar" aria-label="Star Scholar, your learning guide">
    <figure class="scholar">
      <img
        src={import.meta.env.BASE_URL + 'assets/scenes/cast/characters/star-scholar.webp'}
        alt="The Star Scholar, your learning guide"
      />
      <span class="wand-spark" aria-hidden="true"></span>
    </figure>
    <div class="bubble">
      <p class="who">
        <strong>The Star Scholar</strong>
        <small>{tip.kind} · tip {Math.min(index, tips.length - 1) + 1} of {tips.length}</small>
      </p>
      <div aria-live="polite">
        <p class="lead">{lead}</p>
        <p class="tip">{tip.text}</p>
      </div>
      <div class="steps">
        <button type="button" disabled={index === 0} onclick={() => (index = Math.max(0, index - 1))}>
          ← Previous tip
        </button>
        <button
          type="button"
          disabled={index >= tips.length - 1}
          onclick={() => (index = Math.min(tips.length - 1, index + 1))}
        >
          Next tip →
        </button>
      </div>
    </div>
  </section>
{/if}

<style>
  .star-guide {
    display: flex;
    align-items: flex-end;
    gap: 0.5rem;
    margin: -0.4rem 0 1rem;
    position: relative;
  }
  .scholar {
    position: relative;
    flex: none;
    width: clamp(96px, 17vw, 170px);
    aspect-ratio: 1;
    margin: 0 0 -0.2rem -0.6rem;
    animation: hover 5s ease-in-out infinite;
  }
  .scholar img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 6px 8px #3b1f5566);
  }
  .wand-spark {
    position: absolute;
    left: 81%;
    top: 5%;
    width: 16%;
    aspect-ratio: 1;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: radial-gradient(circle, #fff 0 10%, #f3d7ff 22%, #b98cff88 42%, transparent 70%);
    mix-blend-mode: screen;
    animation: twinkle 2.2s ease-in-out infinite;
  }
  .bubble {
    position: relative;
    flex: 1;
    background: #2a1840f0;
    color: #f8f0ff;
    border: 1px solid #d9b46f;
    border-radius: 14px;
    padding: 0.7rem 0.9rem;
    box-shadow: 0 6px 18px #2a124066;
  }
  .bubble::before {
    content: '';
    position: absolute;
    left: -9px;
    bottom: 22px;
    border: 9px solid transparent;
    border-left: 0;
    border-right-color: #d9b46f;
  }
  .who {
    margin: 0 0 0.3rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 0.6rem;
    align-items: baseline;
    color: #ffe3a3;
  }
  .who small {
    color: #d8c6f2;
  }
  .lead {
    margin: 0 0 0.25rem;
    font-style: italic;
    color: #e6d8fb;
  }
  .tip {
    margin: 0;
    font-size: 1.02rem;
    line-height: 1.45;
  }
  .steps {
    display: flex;
    gap: 0.5rem;
    justify-content: flex-end;
    margin-top: 0.6rem;
    flex-wrap: wrap;
  }
  .steps button {
    font: inherit;
    font-size: 0.85rem;
    padding: 0.3rem 0.7rem;
    border-radius: 999px;
    border: 1px solid #d9b46f;
    background: #4a2a6b;
    color: #fff4d8;
    cursor: pointer;
  }
  .steps button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .steps button:focus-visible {
    outline: 2px solid #ffe3a3;
    outline-offset: 2px;
  }
  @keyframes hover {
    50% {
      translate: 0 -4px;
    }
  }
  @keyframes twinkle {
    0%,
    100% {
      opacity: 0.55;
      scale: 0.8;
    }
    50% {
      opacity: 1;
      scale: 1.15;
    }
  }
  @media (max-width: 560px) {
    .star-guide {
      align-items: flex-start;
    }
    .scholar {
      width: 78px;
      margin-left: -0.3rem;
    }
    .tip {
      font-size: 0.95rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .scholar,
    .wand-spark {
      animation: none;
    }
  }
  :global(.school:is(.still, .magic-paused)) .star-guide * {
    animation: none !important;
  }
</style>

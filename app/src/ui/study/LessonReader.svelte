<script lang="ts">
  import { sourceLink, type LessonTopic } from '../../core/d669-content'
  import packs from '../../../content/courses/d669/activities.json'
  import StudyResource from './StudyResource.svelte'
  import RoomScene from '../magic/RoomScene.svelte'
  import StarScholarGuide from './StarScholarGuide.svelte'

  let {
    title,
    objective,
    summary,
    topics,
    topic,
  }: {
    title: string
    objective?: string
    summary?: string
    topics?: string[]
    topic?: LessonTopic
  } = $props()

  const activityTopics: Record<string, string> = {
    'd669-s2-l3-8': 'lesson-3-8',
    'd669-s2-l3-9': 'lesson-3-9',
  }
  let companions = $derived(
    packs.packs.filter(pack => {
      const id = topic && activityTopics[topic.id]
      if (topic?.id === 'd669-s2-phonics-detail') return ['lesson-3-3', 'lesson-3-4', 'lesson-3-6'].includes(pack.id)
      return id && (pack.id === id || pack.id === id + '-video')
    }),
  )
</script>

<div class="d669-reading-room">
  <RoomScene room="study" portrait />
  <article class="d669-paper">
    <h3>{topic?.title ?? title}</h3>
    <StarScholarGuide {topic} {objective} ideas={topic ? undefined : topics} />
    {#if objective}<p>{objective}</p>{/if}
    {#if summary && !topic}<p>{summary}</p>{/if}
    {#if (topic?.keyIdeas ?? topics)?.length}
      <ul>
        {#each topic?.keyIdeas ?? topics ?? [] as idea}<li>{idea}</li>{/each}
      </ul>
    {/if}
    {#if topic?.terms && Object.keys(topic.terms).length}
      <h4>Key terms</h4>
      <dl class="key-terms">
        {#each Object.entries(topic.terms) as [term, meaning]}<dt>{term}</dt>
          <dd>{meaning}</dd>{/each}
      </dl>
    {/if}
    {#if topic?.example || topic?.examples?.length}
      <h4>Worked examples</h4>
      {#if topic.example}<dl>
          {#each Object.entries(topic.example) as [label, text]}<dt>{label}</dt>
            <dd>{text}</dd>{/each}
        </dl>{/if}
      {#each topic.examples ?? [] as example}<p>{example}</p>{/each}
    {/if}
    {#if topic?.anchorRows?.length}
      <ul>
        {#each topic.anchorRows as row}<li>{row.join(' ')}</li>{/each}
      </ul>
    {/if}
    {#if topic?.guidedPractice}<details>
        <summary>Supplied guided practice</summary><StudyResource value={topic.guidedPractice} />
      </details>{/if}
    {#if topic?.reflection?.length}
      <details>
        <summary>Reflection</summary>
        <ul>
          {#each topic.reflection as prompt}<li>{prompt}</li>{/each}
        </ul>
      </details>
    {/if}
    {#each companions as pack (pack.id)}
      <details>
        <summary>{pack.title}</summary>
        <p>{pack.summary}</p>
        <dl>
          {#each pack.concepts as concept}<dt>{concept.term}</dt>
            <dd>{concept.text}</dd>{/each}
        </dl>
        <p>{pack.provenance_policy}</p>
      </details>
    {/each}
    {#if topic?.resources?.length || topic?.references?.length || topic?.visual || topic?.summaryGraphic || companions.length}
      <details>
        <summary>Sources and videos</summary>
        <ul>
          {#each topic?.resources ?? [] as resource}{#if sourceLink(resource.url)}<li>
                <a href={resource.url}>{resource.label ?? resource.title ?? resource.url}</a>
              </li>{/if}{/each}
          {#each topic?.references ?? [] as reference}<li>
              {#if typeof reference === 'string'}{reference}{:else if sourceLink(reference.url)}<a href={reference.url}>
                  {reference.title ?? reference.label ?? reference.url}
                </a>{/if}
            </li>{/each}
          {#if topic?.visual && sourceLink(topic.visual.src)}<li>
              <a href={topic.visual.src}>{topic.visual.alt}</a>
            </li>{/if}
          {#if topic?.summaryGraphic && sourceLink(topic.summaryGraphic)}<li>
              <a href={topic.summaryGraphic}>Open the supplied summary graphic</a>
            </li>{/if}
          {#each companions as pack}{#each pack.resources as resource}{#if sourceLink(resource.url)}<li>
                  <a href={resource.url}>{resource.title}</a>
                </li>{/if}{/each}{/each}
        </ul>
      </details>
    {/if}
  </article>
</div>

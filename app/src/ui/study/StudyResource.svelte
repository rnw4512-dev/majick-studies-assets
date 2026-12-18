<script lang="ts">
  import Self from './StudyResource.svelte'
  import { sourceLink } from '../../core/course/content'
  let { value }: { value: unknown } = $props()
  const label = (key: string) => key.replaceAll('_', ' ').replace(/([a-z])([A-Z])/g, '$1 $2')
</script>

{#if typeof value === 'string'}
  {#if sourceLink(value)}<a href={value}>{value}</a>{:else}<span>{value}</span>{/if}
{:else if typeof value === 'number' || typeof value === 'boolean'}
  <span>{String(value)}</span>
{:else if Array.isArray(value)}
  <ul>
    {#each value as item}<li><Self value={item} /></li>{/each}
  </ul>
{:else if value && typeof value === 'object'}
  <dl>
    {#each Object.entries(value) as [key, item]}<dt>{label(key)}</dt>
      <dd><Self value={item} /></dd>{/each}
  </dl>
{/if}

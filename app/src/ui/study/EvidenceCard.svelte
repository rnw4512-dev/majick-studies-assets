<script lang="ts">
  import type { EvidenceCard } from '../../core/course/investigation-pack'
  let { card }: { card: EvidenceCard } = $props()
</script>

{#if card.kind === 'text'}
  <section class="evidence-card">
    <h4>{card.title}</h4>
    <p>{card.text}</p>
  </section>
{:else}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll the evidence table.) -->
  <div class="evidence-card table-scroll" role="region" aria-label={card.title} tabindex="0">
    <table>
      <caption>{card.title}</caption>
      <thead>
        <tr>
          {#each card.columns as column}<th scope="col">{column}</th>{/each}
        </tr>
      </thead>
      <tbody>
        {#each card.rows as row}<tr>
            {#each row as cell}<td>{cell}</td>{/each}
          </tr>{/each}
      </tbody>
    </table>
  </div>
{/if}

<style>
  .evidence-card {
    min-width: 0;
    overflow-wrap: anywhere;
    padding: 0.65rem;
    border: 1px solid #ad99cc66;
    border-radius: 0.5rem;
  }
  h4,
  p {
    margin: 0.25rem 0;
  }
  p {
    white-space: pre-wrap;
  }
  .table-scroll {
    max-width: 100%;
    overflow-x: auto;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    font-size: 0.95rem;
  }
  caption {
    text-align: left;
    font-weight: 600;
    margin-bottom: 0.4rem;
  }
  th,
  td {
    border: 1px solid #ad99cc88;
    padding: 0.4rem 0.55rem;
    text-align: left;
    vertical-align: top;
    min-width: 3rem;
  }
  th {
    background: #ad99cc20;
  }
</style>

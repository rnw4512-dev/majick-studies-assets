<script lang="ts">
  import type { InvestigationEvidence } from '../../core/course/investigation-pack'
  import EvidenceCard from './EvidenceCard.svelte'
  let { investigation }: { investigation: InvestigationEvidence } = $props()
</script>

<section class="investigation-material" aria-label="Investigation evidence">
  {#each investigation.cards as card (card.title)}
    <EvidenceCard {card} />
  {/each}
</section>

<style>
  .investigation-material {
    display: grid;
    gap: 0.6rem;
    margin-block: 0.65rem;
    min-width: 0;
  }
</style>

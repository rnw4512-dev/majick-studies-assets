<script lang="ts">
 import type {Potion} from '../../core/alchemy-catalog'
 let {potion,level=.85,running=false}:{potion:Potion;level?:number;running?:boolean}=$props()
 const uid=$props.id()
 const sources=import.meta.glob('../../../public/assets/vault/alchemy/bottles/*.svg',{eager:true,query:'?raw',import:'default'}) as Record<string,string>
 let source=$derived(sources['../../../public/assets/vault/alchemy/bottles/'+potion.bottle+'.svg']??'')
 let markup=$derived(source.replace(/\bid="([^"]+)"/g,(_,id)=>'id="'+uid+'-'+id+'"').replace(/url\(#([^)]+)\)/g,(_,id)=>'url(#'+uid+'-'+id+')'))
</script>
<div class="bottle" aria-hidden="true" style:--potion-color={potion.color} style:--potion-level={level} style:--potion-motion={running?'running':'paused'} data-level={level} data-motion={running?'running':'paused'}>
 {#if source}{@html markup}{:else}<img src={import.meta.env.BASE_URL+'assets/vault/'+potion.bottle} alt=""/>{/if}
</div>
<style>.bottle{width:100%;max-width:180px;aspect-ratio:1;margin:auto}.bottle :global(svg),img{display:block;width:100%;height:100%;object-fit:contain}:global(.school.still) .bottle,:global(.school.magic-paused) .bottle{--potion-motion:paused!important}:global(.school.still) .bottle :global(.potion-liquid),:global(.school.magic-paused) .bottle :global(.potion-liquid){transition:none!important}</style>
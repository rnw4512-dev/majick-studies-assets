<script lang="ts">
 import {backdrop} from './game-art'
 let {game,label,complete=false,thumbnail=false}:{game:string;label:string;complete?:boolean;thumbnail?:boolean}=$props()
 let art=$derived(backdrop(game,complete))
</script>
{#if art}
 <div class="game-banner" class:thumbnail data-game-art={complete?'complete':game}>
  <picture><source media="(max-width: 820px)" srcset={art.compact}/><img src={art.full} alt="" decoding="async"/></picture>
  <div class="banner-fade" aria-hidden="true"></div>
  <span class="banner-label" aria-hidden="true">{label}</span>
 </div>
{/if}
<style>
 .game-banner{position:relative;isolation:isolate;overflow:hidden;min-width:0;height:140px;border-radius:9px 9px 3px 3px;margin-bottom:.4rem;pointer-events:none}
 .game-banner.thumbnail{height:100px}
 picture,img{display:block;width:100%;height:100%;opacity:1}
 img{object-fit:cover;object-position:center}
 .banner-fade{position:absolute;inset:auto 0 0;height:18px;background:linear-gradient(transparent,#271939a0);pointer-events:none}
 .banner-label{position:absolute;bottom:4px;left:5px;max-width:calc(100% - 10px);background:#21142e;color:#fff0dc;border-radius:5px;padding:3px 7px;font-size:.75rem;line-height:1.25;overflow-wrap:anywhere}
 @media(max-width:700px){.game-banner{height:110px}.game-banner.thumbnail{height:100px}}
</style>

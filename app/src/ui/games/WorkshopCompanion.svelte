<script lang="ts">
 import {gameGuardian} from '../../core/games/guardian'
 import type {Workspace} from '../../core/workspace'
 let {workspace,result=null}:{workspace:Workspace;result?:boolean|null}=$props()
 let guardian=$derived(gameGuardian(workspace.state))
</script>
{#if guardian}<aside class="companion" class:celebrate={result===true} aria-live="polite">
 {#if guardian.canon}<img src={import.meta.env.BASE_URL+'assets/guardians/canon/'+guardian.canon+'-guardian.webp'} alt="" style:filter={'hue-rotate('+guardian.hue+'deg)'}/>{/if}
 <div><strong>{guardian.name}</strong><p>{result===true?guardian.lines.correct:result===false?'Study the clue and try the next challenge. Every repair strengthens your understanding.':'I am here to guide your practice. Look carefully at the clues.'}</p></div>
</aside>{/if}
<style>.companion{display:flex;align-items:center;gap:.7rem;background:#21152e;border:1px solid #a68ac8;border-radius:10px;padding:.55rem}.companion img{width:64px;height:64px;object-fit:contain}.companion strong{color:#ffe1a2}.companion p{margin:.2rem 0}.celebrate img{animation:cheer .65s ease-out}@keyframes cheer{0%,100%{transform:translateY(0)}40%{transform:translateY(-8px) scale(1.07)}}@media(prefers-reduced-motion:reduce){.celebrate img{animation:none}}</style>

<script lang="ts">
 import type {Workspace} from '../../core/workspace'
 import type {WorkshopReward} from '../../core/games/workshop-rewards'
 import {fragmentProgress,studyRewardDay,DAILY_FRAGMENT_CAP,FRAGMENT_STEP,EGG_COST} from '../../core/egg-fragments'
 let {workspace,reward=null}:{workspace:Workspace;reward?:WorkshopReward|null}=$props()
 let state=$derived(workspace.state)
 let progress=$derived(fragmentProgress(state))
</script>
<aside class="reward-tracker" aria-label="Workshop rewards">
 <strong>{state.rewards.xp} XP · {state.rewards.crystals} crystals · {state.rewards.fragments}/{EGG_COST} egg fragments</strong>
 <label>Next fragment: {progress}/{FRAGMENT_STEP} qualifying answers <progress value={progress} max={FRAGMENT_STEP}></progress></label>
 <small>Daily fragments: {studyRewardDay(state).fragments}/{DAILY_FRAGMENT_CAP}</small>
 {#if reward}{#key reward}<div class="reward-result" class:earned={!!(reward.fragment||reward.xp||reward.chest)}>{#if reward.fragment||reward.chest}<div class="reward-celebration" aria-hidden="true"><span>{reward.fragment?'◆':'✦'}</span>{#each Array.from({length:8}) as _,i}<i style:--angle={(i*45)+'deg'}>✧</i>{/each}</div>{/if}<p role="status">{reward.xp? '+'+reward.xp+' XP · +'+reward.crystals+' crystal · ':''}{reward.fragment?'+1 egg fragment · ':''}{reward.chest?'Treasure chest earned! · ':''}{reward.message}</p></div>{/key}{/if}
</aside>
<style>.reward-tracker{display:grid;gap:.3rem;padding:.7rem;border:1px solid #d6b574;border-radius:10px;background:#21152e;color:#ffe1a2}.reward-tracker progress{width:100%;accent-color:#e5c878}.reward-tracker p{margin:0}.reward-result{display:flex;align-items:center;gap:.75rem}.earned{border-top:1px solid #d6b57466;padding-top:.5rem}.reward-celebration{position:relative;flex:none;width:64px;height:64px;display:grid;place-items:center;color:#ffe1a2}.reward-celebration span{font-size:2.2rem;filter:drop-shadow(0 0 8px #f4c46c);animation:fragment-rise .8s ease-out both}.reward-celebration i{position:absolute;font-style:normal;transform:rotate(var(--angle)) translateX(25px);animation:fragment-spark .8s ease-out both}@keyframes fragment-rise{0%{transform:scale(.5);opacity:.3}60%{transform:scale(1.2)}100%{transform:scale(1);opacity:1}}@keyframes fragment-spark{0%{opacity:0;transform:rotate(var(--angle)) translateX(5px)}65%{opacity:1}100%{opacity:.65;transform:rotate(var(--angle)) translateX(25px)}}@media(prefers-reduced-motion:reduce){.reward-celebration span,.reward-celebration i{animation:none}}</style>

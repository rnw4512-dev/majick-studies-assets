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
 {#if reward}<p role="status">{reward.xp? '+'+reward.xp+' XP · +'+reward.crystals+' crystal · ':''}{reward.fragment?'+1 egg fragment · ':''}{reward.chest?'Treasure chest earned! · ':''}{reward.message}</p>{/if}
</aside>
<style>.reward-tracker{display:grid;gap:.3rem;padding:.7rem;border:1px solid #d6b574;border-radius:10px;background:#21152e;color:#ffe1a2}.reward-tracker progress{width:100%;accent-color:#e5c878}.reward-tracker p{margin:0}</style>

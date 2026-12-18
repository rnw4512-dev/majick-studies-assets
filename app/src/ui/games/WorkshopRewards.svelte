<script lang="ts">
  import { icon, rewardIcons } from './game-art'
  import type { Workspace } from '../../core/workspace'
  import type { WorkshopReward } from '../../core/games/workshop-rewards'
  import {
    fragmentProgress,
    studyRewardDay,
    DAILY_FRAGMENT_CAP,
    FRAGMENT_STEP,
    EGG_COST,
    CHEST_STEP,
    qualifyingAnswerCount,
  } from '../../core/egg-fragments'
  let { workspace, reward = null }: { workspace: Workspace; reward?: WorkshopReward | null } = $props()
  let state = $derived(workspace.state)
  let progress = $derived(fragmentProgress(state))
  let daily = $derived(studyRewardDay(state))
  let chestProgress = $derived(qualifyingAnswerCount(state) % CHEST_STEP)
  let capped = $derived(daily.fragments >= DAILY_FRAGMENT_CAP)
</script>

<aside class="reward-tracker" aria-label="Workshop rewards">
  <strong>
    {state.rewards.xp} XP · {state.rewards.crystals} crystals · {state.rewards.fragments}/{EGG_COST} egg fragments
  </strong>
  <label>
    Next fragment: {progress}/{FRAGMENT_STEP} qualifying answers
    <progress value={progress} max={FRAGMENT_STEP}></progress>
  </label>
  <small>
    Daily fragments: {daily.fragments}/{DAILY_FRAGMENT_CAP}{capped ? ' · Daily fragment limit reached' : ''}
  </small>
  <label class="chest-meter">
    <img src={icon(rewardIcons.chest)} alt="" />
    <span>Next treasure chest: {chestProgress}/{CHEST_STEP} qualifying answers</span><progress
      value={chestProgress}
      max={CHEST_STEP}
    ></progress>
  </label>
  {#if capped}<small>Qualifying answers still advance treasure chest progress.</small>{/if}
  {#if reward}<p role="status" class:earned={reward.xp > 0 || reward.fragment > 0 || reward.chest}>
      {#if reward.chest || reward.fragment || reward.crystals}<img
          class="reward-relic"
          src={icon(reward.chest ? rewardIcons.chest : reward.fragment ? rewardIcons.seal : rewardIcons.spark)}
          alt=""
        />{/if}
      {reward.xp ? '+' + reward.xp + ' XP · +' + reward.crystals + ' crystal · ' : ''}{reward.fragment
        ? '+1 egg fragment · '
        : ''}{reward.chest ? 'Treasure chest earned! · ' : ''}{reward.message}
    </p>{/if}
</aside>

<style>
  .reward-tracker {
    display: grid;
    gap: 0.3rem;
    padding: 0.7rem;
    border: 1px solid #d6b574;
    border-radius: 10px;
    background: #21152e;
    color: #ffe1a2;
  }
  .reward-tracker progress {
    width: 100%;
    accent-color: #e5c878;
  }
  .reward-tracker p {
    margin: 0;
  }
  .chest-meter {
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr);
    align-items: center;
    gap: 0.25rem;
    font-size: 0.85rem;
  }
  .chest-meter img {
    width: 24px;
    height: 24px;
    object-fit: contain;
  }
  .chest-meter progress {
    grid-column: 1/-1;
  }
  .earned {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    color: #fff0c2;
    background: #38264b;
    border: 1px solid #d6b574;
    border-radius: 7px;
    padding: 0.35rem 0.5rem;
  }
  .reward-relic {
    flex: none;
    width: 32px;
    height: 32px;
    object-fit: contain;
    filter: drop-shadow(0 0 6px #ffd67e);
    animation: reward-rise 0.65s ease-out;
  }
  @keyframes reward-rise {
    0% {
      transform: scale(0.65) translateY(5px);
    }
    55% {
      transform: scale(1.12) translateY(-4px);
    }
    100% {
      transform: none;
    }
  }
  :global(.school.still) .reward-relic,
  :global(.school.magic-paused) .reward-relic {
    animation: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .reward-relic {
      animation: none;
    }
  }
</style>

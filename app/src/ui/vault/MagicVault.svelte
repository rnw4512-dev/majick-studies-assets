<script lang="ts">
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import {
    TREASURES,
    treasureById,
    readTreasury,
    buy,
    openChest,
    itemPrice,
    potionPrice,
    INGREDIENT_PRICE,
    CHEST_PRICE,
    EARN,
    sellablePotions,
    dailyProgress,
    luckLeft,
    chestOdds,
    type Purchase,
    type ChestLoot,
    type Treasure,
  } from '../../core/treasury'
  import { INGREDIENTS, ingredientById, readVault, have, potionCount } from '../../core/alchemy'
  import { icon, rewardIcons } from '../games/game-art'
  import BottleSvg from './BottleSvg.svelte'
  import { canClaimMakeGood, claimMakeGood, MAKE_GOOD } from '../../core/repeat-study-rewards'
  let {
    workspace,
    store,
    onWorkspace,
  }: { workspace: Workspace; store: LocalWorkspaceStore; onWorkspace: (w: Workspace) => void } = $props()
  const base = import.meta.env.BASE_URL,
    art = (p: string) => base + p
  const uid = () => crypto.randomUUID?.() ?? String(Date.now()) + Math.random().toString(16).slice(2)
  let root = $state<HTMLElement>()
  const still = () => {
    const s = root?.closest('.school')
    return !s || s.classList.contains('still') || s.classList.contains('magic-paused')
  }
  let crystals = $derived(workspace.state.rewards.crystals),
    chests = $derived(workspace.state.rewards.chests)
  let today = $derived(dailyProgress(workspace.state)),
    wish = $derived(luckLeft(workspace.state, 'wishclover')),
    fortune = $derived(luckLeft(workspace.state, 'fortune')),
    mending = $derived(luckLeft(workspace.state, 'mending'))
  let owned = $derived(readTreasury(workspace.state).owned),
    v = $derived(readVault(workspace.state))
  let busy = $state(false),
    issue = $state(''),
    notice = $state(''),
    confirming = $state<string | null>(null),
    bought = $state<string | null>(null)
  let confirmTimer = 0
  async function change(fn: (s: WorkspaceState) => void) {
    if (busy) return false
    busy = true
    issue = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, fn))
      return true
    } catch (e) {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      issue =
        e instanceof Error && !/revision|conflict/i.test(e.message) ? e.message : 'Save failed. Your crystals are safe.'
      return false
    } finally {
      busy = false
    }
  }
  const key = (p: Purchase) => p.kind + ':' + p.id
  // Two taps to spend crystals, so a stray tap never buys anything.
  async function purchase(p: Purchase, label: string, price: number) {
    const k = key(p)
    if (confirming !== k) {
      confirming = k
      clearTimeout(confirmTimer)
      confirmTimer = window.setTimeout(() => {
        if (confirming === k) confirming = null
      }, 4000)
      return
    }
    confirming = null
    const op = uid()
    if (
      await change(s => {
        buy(s, p, op)
      })
    ) {
      notice = label + ' added for ' + price + ' crystals.'
      bought = k
      setTimeout(
        () => {
          if (bought === k) bought = null
        },
        still() ? 0 : 1200,
      )
    }
  }
  // ── Chest opening ──
  let opening = $state<'idle' | 'shake' | 'burst' | 'reveal'>('idle'),
    loot = $state<ChestLoot | null>(null)
  async function open() {
    if (busy || opening === 'shake' || opening === 'burst') return
    const op = uid()
    let result: ChestLoot | false = false
    loot = null
    opening = 'shake'
    await new Promise(r => setTimeout(r, still() ? 0 : 900))
    const ok = await change(s => {
      result = openChest(s, op)
    })
    if (!ok || !result) {
      opening = 'idle'
      return
    }
    opening = 'burst'
    loot = result
    await new Promise(r => setTimeout(r, still() ? 0 : 500))
    opening = 'reveal'
  }
  const lootItem = $derived(loot?.treasure ? treasureById.get(loot.treasure) : undefined)
  // ── Shelves ──
  type Tab = 'accessory' | 'furniture' | 'decor' | 'potions' | 'ingredients' | 'chests'
  const tabs: [Tab, string][] = [
    ['accessory', 'Accessories'],
    ['furniture', 'Furniture'],
    ['decor', 'Décor & toys'],
    ['potions', 'Potions'],
    ['ingredients', 'Ingredients'],
    ['chests', 'Treasure chests'],
  ]
  let tab = $state<Tab>('accessory'),
    collection = $state<'all' | Treasure['collection']>('all')
  const RANK = { common: 0, enchanted: 1, rare: 2, arcane: 3, celestial: 4 }
  let items = $derived(
    TREASURES.filter(
      t =>
        (tab === 'decor' ? t.kind === 'decor' || t.kind === 'toy' : t.kind === tab) &&
        (collection === 'all' || t.collection === collection),
    ).sort((a, b) => RANK[a.rarity] - RANK[b.rarity] || a.name.localeCompare(b.name)),
  )
  const short = (n: string) => n.replace(/^(Aurelia|Solstice)’s /, '')
  const need = (price: number) => Math.max(0, price - crystals)
</script>

<section class="vault" aria-label="Magic Vault" bind:this={root}>
  <header class="v-head">
    <div class="purse" aria-label="Your crystals and chests">
      <span class="coin">
        <img src={art('assets/vault/legacy/cluster-7.webp')} alt="" /><b data-testid="crystal-balance">{crystals}</b> crystals
      </span>
      <span class="coin"><img src={icon(rewardIcons.rareChest)} alt="" /><b>{chests}</b> chests</span>
    </div>
    <p class="earn">
      Earn crystals: <span>+1 first correct answer</span><span>
        +{EARN.daily} for {EARN.dailyAnswers} answers a day
      </span><span>+{EARN.repair} each mistake you fix</span><span>+{EARN.seal} per Realm Seal</span>
    </p>
    <div class="daily" aria-label="Today's study bonus">
      <span>Today's study bonus</span><span class="dots" aria-hidden="true">
        {#each Array(EARN.dailyAnswers) as _, i}<i class:lit={i < today}></i>{/each}
      </span><b>{today >= EARN.dailyAnswers ? 'Collected ✓' : today + ' / ' + EARN.dailyAnswers + ' answers'}</b>
    </div>
    {#if wish || fortune || mending}<p class="luck">
        Luck active: {#if wish}<span>🍀 Wishclover (next chest)</span>{/if}{#if fortune}<span>
            ☀ Fortune (next daily bonus ×2)
          </span>{/if}{#if mending}<span>✚ Mending ×{mending}</span>{/if}
      </p>{/if}
  </header>
  {#if issue}<p role="alert" class="v-alert">{issue}</p>{/if}
  {#if notice}<p role="status" class="v-notice">{notice}</p>{/if}
  {#if canClaimMakeGood(workspace.state)}<div class="v-gift" role="region" aria-label="Apology gift">
      <p>
        <b>A gift from the Collegium.</b> Some assessment bonuses were not paid before a fix. Here are {MAKE_GOOD.chests}
        treasure chests and {MAKE_GOOD.fragments} egg fragments.
      </p>
      <button
        class="portal"
        disabled={busy}
        onclick={async () => {
          if (
            await change(s => {
              if (!claimMakeGood(s)) throw Error('This gift was already collected.')
            })
          )
            notice = MAKE_GOOD.chests + ' treasure chests and ' + MAKE_GOOD.fragments + ' egg fragments added.'
        }}
      >
        Collect gift ✦
      </button>
    </div>{/if}
  <div class="v-tabs" role="tablist" aria-label="Vault shelves">
    {#each tabs as [id, label]}<button
        role="tab"
        aria-selected={tab === id}
        class:active={tab === id}
        onclick={() => {
          tab = id
          confirming = null
        }}
      >
        {label}{#if id === 'chests' && chests}
          <b class="pip">{chests}</b>{/if}
      </button>{/each}
  </div>

  {#if tab === 'accessory' || tab === 'furniture' || tab === 'decor'}
    <label class="coll">
      Collection <select bind:value={collection}>
        <option value="all">All collections</option><option value="scholar">Scholar</option><option value="aurelia">
          Aurelia
        </option><option value="solstice">Solstice</option>
      </select>
    </label>
    <div class="grid" role="tabpanel">
      {#each items as t (t.id)}
        {@const price = itemPrice(t.id)}{@const k = 'item:' + t.id}
        <article
          class="ware {t.rarity}"
          class:owned={owned[t.id]}
          class:sold={bought === k}
          aria-label={t.name}
          data-item={t.id}
        >
          <div class="ware-art"><img src={art(t.art)} alt="" loading="lazy" /></div>
          <h4>{short(t.name)}</h4>
          <small class="rarity {t.rarity}">{t.rarity} · {t.collection}</small>
          {#if owned[t.id]}<span class="have">Owned ✓</span>
          {:else}<button
              class="portal buy"
              class:confirm={confirming === k}
              disabled={busy || crystals < price}
              onclick={() => purchase({ kind: 'item', id: t.id }, short(t.name), price)}
            >
              {confirming === k
                ? 'Confirm ' + price + ' ✦'
                : crystals < price
                  ? 'Need ' + need(price) + ' more'
                  : 'Buy · ' + price + ' ✦'}
            </button>{/if}
        </article>
      {/each}
    </div>
  {:else if tab === 'potions'}
    <p class="hint">Ready-made potions cost a little more than brewing them yourself in the Potion Workshop.</p>
    <div class="grid" role="tabpanel">
      {#each sellablePotions() as p (p.id)}
        {@const price = potionPrice(p.id)}{@const k = 'potion:' + p.id}
        <article class="ware" class:sold={bought === k} aria-label={p.name}>
          <div class="ware-art bottle">
            {#if p.legacyBottle}<img src={art('assets/vault/' + p.legacyBottle)} alt="" />{:else}<BottleSvg
                name={p.bottle}
                color={p.color}
                level={0.85}
              />{/if}
          </div>
          <h4>{p.name}</h4>
          <small>{p.effect}</small>{#if potionCount(v, p.id)}<span class="have">
              On shelf: {potionCount(v, p.id)}
            </span>{/if}
          <button
            class="portal buy"
            class:confirm={confirming === k}
            disabled={busy || crystals < price}
            onclick={() => purchase({ kind: 'potion', id: p.id }, p.name, price)}
          >
            {confirming === k
              ? 'Confirm ' + price + ' ✦'
              : crystals < price
                ? 'Need ' + need(price) + ' more'
                : 'Buy · ' + price + ' ✦'}
          </button>
        </article>
      {/each}
    </div>
  {:else if tab === 'ingredients'}
    <div class="grid small" role="tabpanel">
      {#each INGREDIENTS as i (i.id)}
        {@const price = INGREDIENT_PRICE[i.rarity]}{@const k = 'ingredient:' + i.id}
        <article class="ware {i.rarity}" class:sold={bought === k} aria-label={i.name}>
          <span class="token" class:raster={i.token}><img src={art(i.art)} alt="" loading="lazy" /></span>
          <h4>{i.name}</h4>
          <small class="rarity {i.rarity}">{i.rarity} · have {have(v, i.id)}</small>
          <button
            class="portal buy"
            class:confirm={confirming === k}
            disabled={busy || crystals < price}
            onclick={() => purchase({ kind: 'ingredient', id: i.id }, i.name, price)}
          >
            {confirming === k ? 'Confirm ' + price + ' ✦' : 'Buy · ' + price + ' ✦'}
          </button>
        </article>
      {/each}
    </div>
  {:else}
    <div class="chest-room" role="tabpanel">
      <div
        class="chest-stage"
        class:shake={opening === 'shake'}
        class:burst={opening === 'burst' || opening === 'reveal'}
      >
        <span class="rays" aria-hidden="true"></span>
        <img class="chest" src={icon(rewardIcons.rareChest)} alt="Treasure chest" />
        {#if opening === 'reveal' && loot}
          <div class="loot" role="status">
            {#if loot.lucky}<small class="lucky">🍀 Wishclover luck used</small>{/if}
            {#if lootItem}<div class="loot-item {lootItem.rarity}">
                <img src={art(lootItem.art)} alt="" /><strong>{lootItem.name}</strong><small
                  class="rarity {lootItem.rarity}"
                >
                  {lootItem.rarity}
                  {lootItem.kind}
                </small>
              </div>
            {:else}<strong>+{loot.crystals} crystals — you own every treasure!</strong>{/if}
            <p class="loot-ings">
              {#each loot.ingredients as id}{@const ing = ingredientById.get(id)!}<span
                  class="token mini"
                  class:raster={ing.token}
                >
                  <img src={art(ing.art)} alt="" />
                </span>{ing.name}
              {/each}
            </p>
          </div>
        {/if}
      </div>
      <div class="chest-actions">
        <button
          class="portal"
          disabled={busy || chests < 1 || opening === 'shake' || opening === 'burst'}
          onclick={open}
        >
          {chests < 1 ? 'No chests to open' : 'Open a chest ✦'}
        </button>
        <button
          class="portal"
          class:confirm={confirming === 'chest:chest'}
          disabled={busy || crystals < CHEST_PRICE}
          onclick={() => purchase({ kind: 'chest', id: 'chest' }, 'A treasure chest', CHEST_PRICE)}
        >
          {confirming === 'chest:chest'
            ? 'Confirm ' + CHEST_PRICE + ' ✦'
            : crystals < CHEST_PRICE
              ? 'Need ' + need(CHEST_PRICE) + ' more'
              : 'Buy a chest · ' + CHEST_PRICE + ' ✦'}
        </button>
      </div>
      <p class="hint">Each chest holds one treasure you don't own yet and three ingredients.</p>
      <div class="odds" aria-label="Chest rarity odds">
        <h4>
          Rarity odds{#if wish}
            · 🍀 Wishclover active{/if}
        </h4>
        {#each chestOdds(workspace.state) as row (row.rarity)}<span class="rarity {row.rarity}">
            {row.rarity} <b>{(row.probability * 100).toFixed(row.probability < 0.1 ? 1 : 0)}%</b>
          </span>{:else}<p>You own every treasure! Chests now give crystals and ingredients.</p>{/each}
      </div>
    </div>
  {/if}
</section>

<style>
  .vault {
    padding: 1rem;
    color: #f5e7d2;
    background: #21162fee;
    border: 1px solid #9c8058;
    border-radius: 16px;
    min-width: 0;
  }
  .v-head {
    display: grid;
    gap: 0.4rem;
  }
  .purse {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }
  .coin {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.3rem 0.7rem;
    border-radius: 999px;
    background: #2f1f45;
    border: 1px solid #d4b576;
  }
  .coin img {
    width: 28px;
    height: 28px;
    object-fit: contain;
  }
  .coin b {
    color: #ffe1a2;
    font-size: 1.15rem;
  }
  .earn {
    margin: 0;
    font-size: 0.8rem;
    color: #d9c3f5;
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.6rem;
  }
  .earn span {
    white-space: nowrap;
  }
  .daily {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.82rem;
  }
  .daily b {
    color: #ffe1a2;
  }
  .dots {
    display: inline-flex;
    gap: 4px;
  }
  .dots i {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 1px solid #d4b576;
    background: #21162f;
  }
  .dots i.lit {
    background: radial-gradient(circle, #fff3c4, #ffd36b);
    box-shadow: 0 0 6px #ffd36b;
  }
  .luck {
    margin: 0;
    font-size: 0.8rem;
    color: #c9f7cf;
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 0.7rem;
  }
  .lucky {
    color: #9fe3b0;
  }
  .v-gift {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    justify-content: space-between;
    margin: 10px 0;
    padding: 12px 14px;
    border: 1px solid #d8b47d;
    border-radius: 12px;
    background: #2a1b35;
  }
  .v-gift p {
    margin: 0;
    color: #f6e7c8;
  }
  .v-alert {
    color: #ffb3b3;
  }
  .v-notice {
    color: #c9f7cf;
  }
  .v-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin: 0.7rem 0 0.5rem;
  }
  .v-tabs button {
    min-height: 40px;
    padding: 0.3rem 0.8rem;
    border-radius: 999px;
    border: 1px solid #6e5590;
    background: #2a1d3d;
    color: #f5e7d2;
    cursor: pointer;
    font: inherit;
    font-size: 0.85rem;
  }
  .v-tabs button.active {
    border-color: #f2cf7e;
    color: #ffe1a2;
    background: #3a2654;
  }
  .pip {
    background: #f2cf7e;
    color: #2a1a3a;
    border-radius: 8px;
    padding: 0 0.3rem;
    font-size: 0.75rem;
  }
  .coll {
    display: inline-flex;
    gap: 0.4rem;
    align-items: center;
    font-size: 0.85rem;
    margin-bottom: 0.5rem;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 0.6rem;
  }
  .grid.small {
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  }
  .ware {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 0.2rem;
    padding: 0.6rem 0.5rem;
    border: 1px solid #6e5590;
    border-radius: 12px;
    background: #2a1d3d;
    text-align: center;
    min-width: 0;
    position: relative;
  }
  .ware.rare {
    border-color: #5e86b8;
  }
  .ware.arcane {
    border-color: #9a64c8;
  }
  .ware.celestial {
    border-color: #d9b25a;
    box-shadow: inset 0 0 14px #ffd36b22;
  }
  .ware.owned {
    opacity: 0.75;
  }
  .ware.sold {
    animation: sold 1.2s ease-out;
  }
  .ware-art {
    width: 110px;
    height: 96px;
    display: grid;
    place-items: center;
  }
  .ware-art img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 4px 6px #0008);
  }
  .ware-art.bottle {
    width: 70px;
  }
  .ware h4 {
    margin: 0.1rem 0 0;
    font-size: 0.88rem;
    color: #ffe1a2;
    line-height: 1.2;
  }
  .ware small {
    font-size: 0.72rem;
    color: #d7c3f0;
  }
  .rarity {
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .rarity.enchanted {
    color: #9fe3b0;
  }
  .rarity.rare {
    color: #8fc7ff;
  }
  .rarity.arcane {
    color: #d39bff;
  }
  .rarity.celestial {
    color: #ffd36b;
  }
  .have {
    font-size: 0.78rem;
    color: #c9f7cf;
    font-weight: 700;
  }
  .buy {
    min-height: 40px;
    font-size: 0.82rem;
    margin-top: 0.2rem;
  }
  .confirm {
    background: #7a5a1f !important;
    color: #fff4d8 !important;
    border-color: #ffd36b !important;
  }
  .hint {
    font-size: 0.82rem;
    color: #d9c3f5;
  }
  .token {
    display: inline-grid;
    place-items: center;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: radial-gradient(circle at 40% 35%, #4a3466, #1d1030);
    border: 2px solid #e2c27f;
    overflow: hidden;
  }
  .token img {
    width: 88%;
    height: 88%;
    object-fit: contain;
  }
  .token.raster img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .token.mini {
    width: 24px;
    height: 24px;
    border-width: 1px;
    vertical-align: middle;
    margin: 0 0.2rem;
  }
  .chest-room {
    display: grid;
    gap: 0.6rem;
    justify-items: center;
  }
  .chest-stage {
    position: relative;
    width: min(340px, 100%);
    min-height: 240px;
    display: grid;
    place-items: center;
    border-radius: 16px;
    background: radial-gradient(ellipse at 50% 80%, #3b2656, #1a0f2b 70%);
    overflow: hidden;
  }
  .chest {
    width: 150px;
    height: 150px;
    object-fit: contain;
    position: relative;
    z-index: 1;
    filter: drop-shadow(0 6px 10px #000a);
  }
  .shake .chest {
    animation: shake 0.3s ease-in-out 3;
  }
  .rays {
    position: absolute;
    inset: -40%;
    background: conic-gradient(
      from 0deg,
      transparent 0 8%,
      #ffd36b55 10%,
      transparent 12% 20%,
      #ffd36b44 22%,
      transparent 24% 33%,
      #ffd36b55 35%,
      transparent 37% 45%,
      #ffd36b44 47%,
      transparent 49% 58%,
      #ffd36b55 60%,
      transparent 62% 70%,
      #ffd36b44 72%,
      transparent 74% 83%,
      #ffd36b55 85%,
      transparent 87%
    );
    opacity: 0;
    transition: opacity 0.4s;
  }
  .burst .rays {
    opacity: 1;
    animation: spin 12s linear infinite;
  }
  .burst .chest {
    opacity: 0.25;
    transform: scale(0.8);
    transition: 0.4s;
  }
  .loot {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: grid;
    place-items: center;
    align-content: center;
    gap: 0.3rem;
    padding: 0.6rem;
    text-align: center;
    animation: rise 0.6s ease-out;
  }
  .loot-item {
    display: grid;
    justify-items: center;
    gap: 0.2rem;
  }
  .loot-item img {
    width: 130px;
    height: 110px;
    object-fit: contain;
    filter: drop-shadow(0 0 14px #ffd36b);
  }
  .loot-item.celestial img {
    filter: drop-shadow(0 0 22px #ffd36b);
  }
  .loot-item strong {
    color: #ffe1a2;
  }
  .loot-ings {
    margin: 0;
    font-size: 0.78rem;
  }
  .odds {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    justify-content: center;
    font-size: 0.8rem;
  }
  .odds h4 {
    width: 100%;
    text-align: center;
    margin: 0.2rem 0;
    color: #ffe1a2;
  }
  .odds span {
    padding: 0.2rem 0.55rem;
    border: 1px solid #6e5590;
    border-radius: 999px;
    background: #2a1d3d;
  }
  .odds b {
    color: #f5e7d2;
  }
  .odds p {
    margin: 0;
  }
  .chest-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: center;
  }
  @keyframes shake {
    25% {
      transform: rotate(-6deg) translateY(-3px);
    }
    75% {
      transform: rotate(6deg) translateY(-3px);
    }
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes rise {
    from {
      transform: translateY(20px) scale(0.8);
      opacity: 0;
    }
    to {
      transform: none;
      opacity: 1;
    }
  }
  @keyframes sold {
    0% {
      box-shadow: 0 0 0 0 #ffd36b;
    }
    40% {
      box-shadow: 0 0 18px 6px #ffd36b88;
    }
    100% {
      box-shadow: none;
    }
  }
  :global(.school.still) .vault *,
  :global(.school.still) .vault *::before,
  :global(.school.magic-paused) .vault *,
  :global(.school.magic-paused) .vault *::before {
    animation: none !important;
    transition: none !important;
  }
</style>

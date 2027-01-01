<script lang="ts">
  // The Pet Supplies Market: Guardian meals, treats, grooming tools, toys and comfort items for Moon Crystals.
  // Buying goes through guardian-care.ts (the same prices and rules as the Sanctuary's Moon Crystal Boutique);
  // two taps to spend, so a stray tap never buys anything.
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import {
    buyCareItem,
    favoriteItem,
    performCare,
    careNeeds,
    NEEDS,
    NEED_LABEL,
    type CareAction,
    type CareResult,
  } from '../../core/guardian-care'
  import { wornBy, readTreasury } from '../../core/treasury'
  import { avatarName } from '../../core/avatar'
  import { wearFrameKey, WEAR_FRAMES } from '../../core/guardian-wear'
  import GuardianWear from './GuardianWear.svelte'
  import { marketWares, SHELVES, type Shelf } from '../../core/pet-market'
  import { activeGuardian, guardianView } from '../../core/sanctuary'
  let {
    workspace,
    store,
    onWorkspace,
  }: { workspace: Workspace; store: LocalWorkspaceStore; onWorkspace: (w: Workspace) => void } = $props()
  const art = (p: string) => import.meta.env.BASE_URL + p
  let crystals = $derived(workspace.state.rewards.crystals)
  let wares = $derived(marketWares(workspace.state))
  let shelf = $state<Shelf | 'all'>('all')
  let shown = $derived(shelf === 'all' ? wares : wares.filter(w => w.shelf === shelf))
  // Who you are caring for: the active Guardian unless you pick another.
  let roster = $derived(Object.entries(workspace.state.guardians).map(([id, raw]) => guardianView(id, raw)))
  let picked = $state<string>()
  let gid = $derived(
    picked && Object.hasOwn(workspace.state.guardians, picked) ? picked : activeGuardian(workspace.state),
  )
  let pet = $derived(roster.find(g => g.id === gid))
  let pal = $derived.by(() => {
    if (!gid || !pet) return undefined
    const fav = favoriteItem(workspace.state, gid)
    return { name: pet.name, fav: wares.find(w => w.id === fav.id) }
  })
  let needs = $derived(gid ? careNeeds(workspace.state, gid) : undefined)
  let worn = $derived(gid ? wornBy(workspace.state, gid) : [])
  let colors = $derived(readTreasury(workspace.state).colors)
  let me = $derived(avatarName(workspace.state))
  let busy = $state(false),
    issue = $state(''),
    notice = $state(''),
    confirming = $state<string | null>(null),
    bought = $state<string | null>(null)
  let timer = 0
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
  async function purchase(id: string, name: string, cost: number, qty?: number) {
    if (confirming !== id) {
      confirming = id
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (confirming === id) confirming = null
      }, 4000)
      return
    }
    confirming = null
    notice = ''
    if (await change(s => void buyCareItem(s, id))) {
      notice = (qty ? qty + ' ' : '') + name + ' added for ' + cost + ' crystals.'
      bought = id
      setTimeout(() => {
        if (bought === id) bought = null
      }, 1200)
    }
  }
  // Using a supply: the same care actions as the Sanctuary's care panel (same amounts, same bond).
  const ACTION: Record<string, CareAction> = {
    'moonberry-meal': 'feed',
    'starlight-treat': 'treat',
    'moon-silver-brush': 'groom',
  }
  const actionOf = (id: string): CareAction => ACTION[id] ?? 'play'
  const useLabel = (id: string, name: string) =>
    ({ feed: 'Feed ' + name, treat: 'Give ' + name + ' a treat', groom: 'Brush ' + name })[actionOf(id) as string] ??
    'Play with ' + name
  let scene = $state<{ n: number; item?: string; art?: string; action: CareAction; result: CareResult }>()
  let corner = $state<HTMLElement>()
  async function use(id: string | undefined, action: CareAction) {
    if (!gid) return
    const who = gid
    let result: CareResult | undefined
    notice = ''
    if (
      await change(s => {
        result = performCare(s, who, action, Date.now(), action === 'play' ? id : undefined)
      })
    ) {
      const item = action === 'play' ? result!.toy : id
      scene = { n: (scene?.n ?? 0) + 1, item, art: wares.find(w => w.id === item)?.art, action, result: result! }
      corner?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }
  // the play frame and fit points of the picture shown in the play corner
  let frame = $derived.by(() => {
    if (!pet?.canon) return undefined
    const playing = scene?.action === 'play' && pet.motion && !!pet.slug
    const key = wearFrameKey(pet.canon, playing ? { slug: pet.slug!, action: 'play' } : undefined)
    return {
      key,
      src:
        import.meta.env.BASE_URL +
        'assets/guardians/' +
        (playing ? 'motion/' + pet.canon + '/' + pet.slug + '/play.webp' : 'canon/' + pet.canon + '-guardian.webp'),
      fit: WEAR_FRAMES[key],
    }
  })
  const label = (w: { cost: number; owned: boolean; id: string }) =>
    confirming === w.id
      ? 'Confirm ' + w.cost + ' ✦'
      : crystals < w.cost
        ? 'Need ' + (w.cost - crystals) + ' more'
        : 'Buy · ' + w.cost + ' ✦'
</script>

<section class="market" aria-label="Pet Supplies Market">
  <header class="m-head">
    <div>
      <h3>Pet Supplies Market</h3>
      <p class="lede">
        Meals, treats, brushes, toys and cozy things for your Guardians. Care is optional and never fades while you're
        away; Starlight Treats also arrive with your daily study goal.
      </p>
    </div>
    <span class="coin">
      <img src={art('assets/vault/legacy/cluster-7.webp')} alt="" /><b data-testid="market-crystals">{crystals}</b> crystals
    </span>
  </header>
  {#if pet}<section class="corner" aria-label={'Play corner with ' + pet.name} bind:this={corner}>
      <div class="stage" data-scene={scene?.action} data-testid="play-corner">
        {#if frame}{#key scene?.n}
            <span class="pal" class:react={!!scene}>
              <img class="pal-img" alt="" src={frame.src} style:filter={'hue-rotate(' + pet.hue + 'deg)'} />
              {#if worn.length}<GuardianWear
                  frame={frame.key}
                  ids={worn}
                  {colors}
                  src={frame.src}
                  charmSize={18}
                />{/if}
            </span>
            {#if scene?.art}<img
                class="prop {scene.action}"
                alt=""
                src={art(scene.art)}
                style:left={(scene.action === 'feed'
                  ? 50
                  : scene.action === 'groom'
                    ? (frame.fit?.n[0] ?? 50)
                    : (frame.fit?.p[0] ?? 60)) + '%'}
                style:top={(scene.action === 'feed'
                  ? 88
                  : scene.action === 'groom'
                    ? (frame.fit?.n[1] ?? 50) + 8
                    : scene.action === 'treat'
                      ? (frame.fit?.n[1] ?? 50) - 4
                      : (frame.fit?.p[1] ?? 80)) + '%'}
              />{/if}
            {#if scene}<span class="hearts" aria-hidden="true">♥ ♡ ♥</span>{/if}
          {/key}{:else}<p>{pet.name} has no picture yet.</p>{/if}
        <button
          class="pet-me"
          aria-label={'Pet ' + pet.name}
          disabled={busy}
          onclick={() => use(undefined, 'affection')}
        ></button>
      </div>
      <div class="corner-side">
        <h4>
          {me ? me + ' is caring for' : 'Caring for'}
          {#if roster.length > 1}<select
              aria-label="Guardian to care for"
              value={gid}
              onchange={e => {
                picked = e.currentTarget.value
                scene = undefined
              }}
            >
              {#each roster as g (g.id)}<option value={g.id}>{g.name}</option>{/each}
            </select>{:else}{pet.name}{/if}
        </h4>
        <p class="said" role="status" aria-live="polite">
          {#if scene}{scene.result.message}{#if scene.result.bond}{' '}<b> +{scene.result.bond} bond</b>{/if}
          {:else}Tap {pet.name} to give some affection, or use something you own below.{/if}
        </p>
        {#if needs}<ul class="needs" aria-label={pet.name + "'s needs"}>
            {#each NEEDS as k (k)}<li>
                <span>{NEED_LABEL[k]}</span><meter
                  min="0"
                  max="100"
                  low="45"
                  high="75"
                  optimum="100"
                  value={needs[k]}
                  aria-label={NEED_LABEL[k] + ' ' + needs[k] + ' of 100'}
                ></meter>
              </li>{/each}
          </ul>{/if}
      </div>
    </section>{/if}
  {#if pal?.fav && !pal.fav.owned}<article class="spotlight" aria-label={'Favorite of ' + pal.name}>
      <img src={art(pal.fav.art)} alt="" />
      <div>
        <small>{pal.name}'s favorite</small>
        <h4>{pal.fav.name}</h4>
        <p>{pal.fav.desc} Playing with a favorite gives extra bond.</p>
      </div>
      <button
        class="portal buy"
        class:confirm={confirming === pal.fav.id}
        disabled={busy || crystals < pal.fav.cost}
        onclick={() => purchase(pal.fav!.id, pal.fav!.name, pal.fav!.cost)}
      >
        {label(pal.fav)}
      </button>
    </article>{/if}
  {#if issue}<p role="alert" class="m-alert">{issue}</p>{/if}
  {#if notice}<p role="status" class="m-notice">
      {notice} Use it from Guardian care in the <a href="#/sanctuary">Celestial Sanctuary</a>.
    </p>{/if}
  <div class="m-tabs" role="tablist" aria-label="Market shelves">
    {#each [['all', 'Everything'], ...SHELVES] as [id, name] (id)}<button
        role="tab"
        aria-selected={shelf === id}
        class:active={shelf === id}
        onclick={() => {
          shelf = id as Shelf | 'all'
          confirming = null
        }}
      >
        {name}
      </button>{/each}
  </div>
  <div class="grid" role="tabpanel">
    {#each shown as w (w.id)}
      <article
        class="ware"
        class:owned={w.owned}
        class:sold={bought === w.id}
        class:loved={w.lovedBy.length > 0}
        aria-label={w.name}
        data-ware={w.id}
      >
        <div class="ware-art"><img src={art(w.art)} alt="" loading="lazy" /></div>
        <h4>{w.name}</h4>
        {#if w.lovedBy.length}<span class="love">★ {w.lovedBy.join(' & ')}'s favorite</span>{/if}
        <small>{w.desc}</small>
        {#if w.kind === 'consumable'}<small class="have">Pack of {w.qty ?? 1} · you have {w.have}</small>{/if}
        {#if pet && (w.kind === 'consumable' ? w.have > 0 : w.owned)}<button
            class="portal use"
            disabled={busy}
            data-use={w.id}
            onclick={() => use(w.id, actionOf(w.id))}
          >
            {useLabel(w.id, pet.name)}
          </button>{/if}
        {#if w.owned}<span class="have">Owned ✓</span>
        {:else}<button
            class="portal buy"
            class:confirm={confirming === w.id}
            disabled={busy || crystals < w.cost}
            onclick={() => purchase(w.id, w.name, w.cost, w.kind === 'consumable' ? w.qty : undefined)}
          >
            {label(w)}
          </button>{/if}
      </article>
    {/each}
  </div>
</section>

<style>
  .market {
    padding: 1rem;
    color: #f5e7d2;
    background: #21162fee;
    border: 1px solid #9c8058;
    border-radius: 16px;
    min-width: 0;
  }
  .m-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: start;
    gap: 0.6rem;
  }
  h3 {
    margin: 0;
    color: #ffe1a2;
  }
  .lede {
    margin: 0.2rem 0 0;
    max-width: 52ch;
    font-size: 0.85rem;
    color: #d9c3f5;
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
  .corner {
    display: grid;
    grid-template-columns: minmax(180px, 240px) 1fr;
    gap: 0.9rem;
    margin: 0.8rem 0 0.2rem;
    padding: 0.7rem;
    border: 1px solid #6e5590;
    border-radius: 14px;
    background: radial-gradient(ellipse at 30% 80%, #4a3466 0%, #2a1d3d 70%);
  }
  @media (max-width: 560px) {
    .corner {
      grid-template-columns: 1fr;
    }
  }
  .stage {
    position: relative;
    width: 100%;
    max-width: 240px;
    aspect-ratio: 1;
    justify-self: center;
  }
  .stage::after {
    content: '';
    position: absolute;
    left: 18%;
    right: 18%;
    bottom: 3%;
    height: 7%;
    border-radius: 50%;
    background: #11081d88;
    filter: blur(4px);
    z-index: 0;
  }
  .pal {
    position: absolute;
    inset: 0;
    display: block;
    isolation: isolate;
    z-index: 1;
    transform-origin: 50% 92%;
  }
  .pal-img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 3px 4px #130b20aa);
  }
  .pal.react {
    animation: hop 0.6s ease-out 2;
  }
  [data-scene='groom'] .pal.react,
  [data-scene='affection'] .pal.react {
    animation: nuzzle 1.4s ease-in-out 1;
  }
  .prop {
    position: absolute;
    z-index: 2;
    width: 30%;
    height: auto;
    translate: -50% -50%;
    pointer-events: none;
    filter: drop-shadow(0 3px 4px #0009);
  }
  .prop.feed {
    width: 42%;
    animation: set-down 0.5s ease-out;
  }
  .prop.treat {
    width: 22%;
    animation: pop 0.9s ease-out;
  }
  .prop.groom {
    width: 34%;
    animation: brush 0.7s ease-in-out 3;
  }
  .prop.play {
    animation: toss 0.9s cubic-bezier(0.3, 0.7, 0.4, 1);
  }
  .hearts {
    position: absolute;
    z-index: 3;
    left: 50%;
    top: 6%;
    translate: -50% 0;
    color: #ff9ac4;
    font-size: 1.2rem;
    letter-spacing: 0.3em;
    text-shadow: 0 0 8px #ff6fae;
    animation: rise 1.6s ease-out forwards;
    pointer-events: none;
  }
  .pet-me {
    position: absolute;
    inset: 12% 15% 6%;
    z-index: 4;
    border: 0;
    background: transparent;
    cursor: pointer;
    border-radius: 40%;
  }
  .pet-me:focus-visible {
    outline: 2px solid #ffd36b;
  }
  .corner-side h4 {
    margin: 0 0 0.3rem;
    color: #ffe1a2;
  }
  .corner-side select {
    font: inherit;
    background: #2a1d3d;
    color: #ffe1a2;
    border: 1px solid #d4b576;
    border-radius: 8px;
  }
  .said {
    margin: 0 0 0.5rem;
    min-height: 2.6em;
    color: #f5e7d2;
  }
  .said b {
    color: #ffd36b;
    white-space: nowrap;
  }
  .needs {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 0.25rem 0.8rem;
    font-size: 0.8rem;
  }
  .needs li {
    display: grid;
    grid-template-columns: 5.5em 1fr;
    align-items: center;
    gap: 0.4rem;
  }
  .needs meter {
    width: 100%;
  }
  .use {
    min-height: 40px;
    font-size: 0.82rem;
    margin-top: 0.2rem;
  }
  @keyframes hop {
    40% {
      transform: translateY(-9%) scale(1.03, 0.97);
    }
  }
  @keyframes nuzzle {
    30%,
    70% {
      transform: rotate(-5deg) translateX(2%);
    }
  }
  @keyframes set-down {
    from {
      opacity: 0;
      transform: translateY(-30%);
    }
  }
  @keyframes pop {
    0% {
      opacity: 0;
      transform: scale(0.3);
    }
    40% {
      opacity: 1;
      transform: scale(1.15);
    }
    100% {
      opacity: 0;
      transform: scale(0.8) translateY(-10%);
    }
  }
  @keyframes brush {
    50% {
      transform: translateX(-25%) rotate(-12deg);
    }
  }
  @keyframes toss {
    from {
      transform: translate(-160%, -120%) rotate(-40deg);
    }
  }
  @keyframes rise {
    from {
      opacity: 0;
      translate: -50% 20%;
    }
    30% {
      opacity: 1;
    }
    to {
      opacity: 0;
      translate: -50% -60%;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pal.react,
    .prop,
    .hearts {
      animation: none !important;
    }
  }
  :global(.school:is(.still, .magic-paused)) .pal.react,
  :global(.school:is(.still, .magic-paused)) .prop,
  :global(.school:is(.still, .magic-paused)) .hearts {
    animation: none;
  }
  .spotlight {
    display: grid;
    grid-template-columns: 96px 1fr auto;
    align-items: center;
    gap: 0.8rem;
    margin: 0.8rem 0 0.2rem;
    padding: 0.7rem 0.9rem;
    border: 1px solid #d9b25a;
    border-radius: 14px;
    background: linear-gradient(120deg, #3a2654, #2a1d3d);
    box-shadow: inset 0 0 18px #ffd36b22;
  }
  .spotlight img {
    width: 96px;
    height: 84px;
    object-fit: contain;
    filter: drop-shadow(0 4px 6px #0008);
  }
  .spotlight small {
    color: #ffd36b;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-size: 0.72rem;
  }
  .spotlight h4 {
    margin: 0.1rem 0;
    color: #ffe1a2;
  }
  .spotlight p {
    margin: 0;
    font-size: 0.82rem;
    color: #e6d6f7;
  }
  @media (max-width: 560px) {
    .spotlight {
      grid-template-columns: 72px 1fr;
    }
    .spotlight img {
      width: 72px;
      height: 64px;
    }
    .spotlight .buy {
      grid-column: 1 / -1;
    }
  }
  .m-alert {
    color: #ffb3b3;
  }
  .m-notice {
    color: #c9f7cf;
  }
  .m-notice a {
    color: #ffe1a2;
  }
  .m-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin: 0.8rem 0 0.5rem;
  }
  .m-tabs button {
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
  .m-tabs button.active {
    border-color: #f2cf7e;
    color: #ffe1a2;
    background: #3a2654;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 0.6rem;
  }
  .ware {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 0.25rem;
    padding: 0.6rem 0.5rem;
    border: 1px solid #6e5590;
    border-radius: 12px;
    background: #2a1d3d;
    text-align: center;
    min-width: 0;
  }
  .ware.loved {
    border-color: #d9b25a;
    box-shadow: inset 0 0 14px #ffd36b22;
  }
  .ware.owned {
    opacity: 0.78;
  }
  .ware.sold {
    animation: sold 1.2s ease-out;
  }
  .ware-art {
    width: 120px;
    height: 96px;
    display: grid;
    place-items: center;
  }
  .ware-art img {
    display: block;
    width: 120px;
    height: 96px;
    max-width: none;
    object-fit: contain;
    filter: drop-shadow(0 4px 6px #0008);
  }
  .ware h4 {
    margin: 0.1rem 0 0;
    font-size: 0.9rem;
    color: #ffe1a2;
    line-height: 1.2;
  }
  .ware small {
    font-size: 0.74rem;
    color: #d7c3f0;
  }
  .love {
    font-size: 0.74rem;
    color: #ffd36b;
    font-weight: 700;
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
  @keyframes sold {
    30% {
      transform: scale(1.04);
      box-shadow: 0 0 18px #ffd36b88;
    }
  }
  :global(.school:is(.still, .magic-paused)) .ware.sold {
    animation: none;
  }
</style>

<script lang="ts">
  // The scholar's wardrobe: choose skin tone, hairstyle, hair colour, legwear, shoes and jewelry, preview them on the
  // avatar and save the look into the scholar workspace. Cosmetic only.
  import { untrack } from 'svelte'
  import Avatar from './Avatar.svelte'
  import {
    avatarName,
    saveAvatarName,
    validAvatarName,
    AVATAR_NAME_MAX,
    AVATAR_ITEMS,
    HAIR_COLORS,
    OPTIONAL,
    MAKEUP,
    avatarLook,
    hasSavedLook,
    saveAvatarLook,
    wearing,
    type AvatarCategory,
    type AvatarLook,
  } from '../../core/avatar'
  import type { Workspace } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  let {
    workspace,
    store,
    onWorkspace,
  }: { workspace: Workspace; store: LocalWorkspaceStore; onWorkspace: (w: Workspace) => void } = $props()
  let saved = $derived(avatarLook(workspace.state))
  // Her name: saved on its own, separately from the look.
  let savedName = $derived(avatarName(workspace.state))
  let nameDraft = $state(untrack(() => avatarName(workspace.state)))
  let nameChanged = $derived(nameDraft.trim().replace(/\s+/g, ' ') !== savedName)
  let nameOk = $derived(!nameDraft.trim() || validAvatarName(nameDraft))
  async function saveName() {
    if (busy || !nameOk) return
    busy = true
    error = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, s => saveAvatarName(s, nameDraft)))
      nameDraft = avatarName(workspace.state)
      status = nameDraft ? 'Her name, ' + nameDraft + ', is saved.' : 'Her name is cleared.'
    } catch (e) {
      error = e instanceof Error ? e.message : 'Could not save her name.'
    } finally {
      busy = false
    }
  }
  // The draft starts from the saved look once; later saves come back through `saved`.
  let draft = $state<AvatarLook>(untrack(() => avatarLook(workspace.state)))
  let changed = $derived(JSON.stringify(draft) !== JSON.stringify(saved) || !hasSavedLook(workspace.state))
  let busy = $state(false),
    status = $state(''),
    error = $state('')
  type Section = AvatarCategory | 'hairColor' | 'makeup'
  const MAKEUP_LABEL: Record<string, string> = {
    lips: 'Lips',
    blush: 'Blush',
    eyeshadow: 'Eyeshadow',
    eyeliner: 'Eyeliner',
    lashes: 'Lashes',
    brows: 'Brows',
    highlight: 'Highlight',
    contour: 'Contour',
    freckles: 'Freckles & marks',
    accents: 'Magical accents',
  }
  const FACE: [number, number, number, number] = [168, 122, 86, 92]
  const sections: [Section, string][] = [
    ['skin', 'Skin tone'],
    ['eyes', 'Eye colour'],
    ['makeup', 'Makeup'],
    ['hair', 'Hairstyle'],
    ['hairColor', 'Hair colour'],
    ['dress', 'Dresses'],
    ['top', 'Tops & vests'],
    ['bottom', 'Pants & skirts'],
    ['outerwear', 'Coats & cloaks'],
    ['footwear', 'Shoes'],
    ['legwear', 'Tights & socks'],
    ['necklace', 'Necklace'],
    ['earrings', 'Earrings'],
  ]
  let section = $state<Section>('skin')
  // The mirror frames the whole figure (tall hair included); thumbnails frame one part. Canvas is 420 × 920.
  const MIRROR: [number, number, number, number] = [60, 30, 300, 740]
  const CROP: Partial<Record<AvatarCategory, [number, number, number, number]>> = {
    eyes: [168, 140, 86, 50],
    dress: [86, 180, 250, 590],
    outerwear: [86, 180, 250, 520],
    top: [118, 195, 186, 330],
    bottom: [100, 320, 222, 450],
    skin: [146, 95, 130, 170],
    hair: [96, 40, 230, 330],
    footwear: [150, 615, 122, 150],
    legwear: [132, 410, 158, 350],
    necklace: [160, 180, 102, 110],
    earrings: [152, 135, 118, 95],
  }
  const NONE: Record<string, string> = {
    eyes: 'Natural brown',
    dress: 'No dress',
    outerwear: 'No coat',
    top: 'Camisole',
    bottom: 'Shorts',
    hair: 'No hair',
    legwear: 'Bare legs',
    footwear: 'Barefoot',
    necklace: 'No necklace',
    earrings: 'No earrings',
  }
  const choose = (cat: AvatarCategory, id: string) => {
    draft = wearing(draft, cat, id)
    status = ''
  }
  function surprise() {
    const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
    draft = {
      ...draft,
      skin: draft.skin,
      eyes: Math.random() < 0.5 ? pick(AVATAR_ITEMS.eyes).id : '',
      hair: pick(AVATAR_ITEMS.hair).id,
      hairColor: pick(HAIR_COLORS).id,
      footwear: pick(AVATAR_ITEMS.footwear).id,
      ...(Math.random() < 0.3
        ? { dress: pick(AVATAR_ITEMS.dress).id, bottom: '', top: '' }
        : {
            dress: '',
            bottom: pick(AVATAR_ITEMS.bottom).id,
            top: Math.random() < 0.5 ? pick(AVATAR_ITEMS.top).id : '',
          }),
      outerwear: Math.random() < 0.3 ? pick(AVATAR_ITEMS.outerwear).id : '',
      legwear: Math.random() < 0.5 ? pick(AVATAR_ITEMS.legwear).id : '',
      necklace: Math.random() < 0.6 ? pick(AVATAR_ITEMS.necklace).id : '',
      earrings: Math.random() < 0.6 ? pick(AVATAR_ITEMS.earrings).id : '',
    }
    status = ''
  }
  async function save() {
    if (busy) return
    busy = true
    status = ''
    error = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, s => saveAvatarLook(s, draft)))
      status = 'Your look is saved to your scholar workspace.'
      // she cheers in the mirror (AvatarMotion; nothing moves with reduced motion)
      window.dispatchEvent(new Event('aetheria:avatar-cheer'))
    } catch (e) {
      error = e instanceof Error ? e.message : 'Could not save your look.'
    } finally {
      busy = false
    }
  }
</script>

<section class="avatar-wardrobe" aria-label="Your avatar">
  <div class="mirror">
    <Avatar
      look={draft}
      idle
      crop={MIRROR}
      alt={'Your avatar' +
        (savedName ? ', ' + savedName : '') +
        ': ' +
        (AVATAR_ITEMS.skin.find(i => i.id === draft.skin)?.name ?? '') +
        ' skin, ' +
        (draft.hair ? AVATAR_ITEMS.hair.find(i => i.id === draft.hair)?.name : 'no hair')}
    />
    <form
      class="naming"
      onsubmit={e => {
        e.preventDefault()
        saveName()
      }}
    >
      <label>
        Her name
        <input
          type="text"
          bind:value={nameDraft}
          maxlength={AVATAR_NAME_MAX + 8}
          autocomplete="off"
          spellcheck="false"
          placeholder="Name your scholar"
          aria-invalid={!nameOk}
          aria-describedby="avatar-name-help"
        />
      </label>
      <button class="portal" type="submit" disabled={busy || !nameChanged || !nameOk}>
        {nameChanged ? 'Save name' : savedName ? 'Name saved ✓' : 'Save name'}
      </button>
      <small id="avatar-name-help" class:bad={!nameOk}>
        {nameOk
          ? 'Shown on her nameplate in the rooms. Tap the nameplate in the Sanctuary to call a Guardian to play.'
          : 'Use up to ' + AVATAR_NAME_MAX + ' letters, numbers, spaces, apostrophes, periods or hyphens.'}
      </small>
    </form>
    <div class="mirror-actions">
      <button class="portal" disabled={busy || !changed} onclick={save}>
        {changed ? 'Save my look' : 'Look saved ✓'}
      </button>
      <button
        class="portal"
        disabled={busy || JSON.stringify(draft) === JSON.stringify(saved)}
        onclick={() => {
          draft = { ...saved }
          status = ''
        }}
      >
        Undo changes
      </button>
      <button class="portal" disabled={busy} onclick={surprise}>Surprise me</button>
    </div>
    {#if status}<p role="status">{status}</p>{/if}{#if error}<p role="alert">{error}</p>{/if}
  </div>
  <div class="closet">
    <div class="sections" role="tablist" aria-label="Wardrobe sections">
      {#each sections as [id, label]}<button
          role="tab"
          aria-selected={section === id}
          class:active={section === id}
          onclick={() => (section = id)}
        >
          {label}
        </button>{/each}
    </div>
    <div class="choices" role="tabpanel" aria-label={sections.find(s => s[0] === section)?.[1]}>
      {#if section === 'makeup'}
        {#each MAKEUP as m (m)}
          <h4 class="mk">{MAKEUP_LABEL[m]}</h4>
          <button
            class="choice none"
            aria-pressed={draft[m] === ''}
            aria-label={'No ' + MAKEUP_LABEL[m].toLowerCase()}
            onclick={() => choose(m, '')}
          >
            <span class="empty" aria-hidden="true">∅</span><span>None</span>
          </button>
          {#each AVATAR_ITEMS[m] as item (item.id)}
            <button
              class="choice"
              aria-pressed={draft[m] === item.id}
              aria-label={MAKEUP_LABEL[m] + ': ' + item.name}
              onclick={() => choose(m, item.id)}
            >
              <Avatar look={wearing(draft, m, item.id)} crop={FACE} /><span>{item.name}</span>
            </button>
          {/each}
        {/each}
      {:else if section === 'hairColor'}
        {#each HAIR_COLORS as c (c.id)}
          <button
            class="choice"
            aria-pressed={draft.hairColor === c.id}
            onclick={() => {
              draft = { ...draft, hairColor: c.id }
              status = ''
            }}
          >
            <Avatar look={{ ...draft, hairColor: c.id, hair: draft.hair || 'long-curls' }} crop={CROP.hair} /><span>
              {c.name}
            </span>
          </button>
        {/each}
      {:else}
        {@const cat = section}
        {#if OPTIONAL.includes(cat)}<button
            class="choice none"
            aria-pressed={draft[cat] === ''}
            onclick={() => choose(cat, '')}
          >
            <span class="empty" aria-hidden="true">∅</span><span>{NONE[cat]}</span>
          </button>{/if}
        {#each AVATAR_ITEMS[cat] as item (item.id)}
          <button class="choice" aria-pressed={draft[cat] === item.id} onclick={() => choose(cat, item.id)}>
            <Avatar look={wearing(draft, cat, item.id)} crop={CROP[cat] ?? [168, 122, 86, 92]} /><span>
              {item.name}
            </span>
          </button>
        {/each}
      {/if}
    </div>
  </div>
</section>

<style>
  .naming {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.35rem 0.5rem;
    align-items: end;
    margin: 0.5rem 0;
  }
  .naming label {
    display: grid;
    gap: 0.2rem;
    font-size: 0.85rem;
    color: #ffe1a2;
  }
  .naming input {
    min-height: 40px;
    padding: 0.35rem 0.6rem;
    border-radius: 8px;
    border: 1px solid #d4b576;
    background: #2a1d3d;
    color: #f5e7d2;
    font: inherit;
  }
  .naming input[aria-invalid='true'] {
    border-color: #ff9f9f;
  }
  .naming small {
    grid-column: 1 / -1;
    font-size: 0.75rem;
    color: #d9c3f5;
  }
  .naming small.bad {
    color: #ffb3b3;
  }
  .avatar-wardrobe {
    display: grid;
    grid-template-columns: minmax(200px, 320px) 1fr;
    gap: 1rem;
    align-items: start;
    padding: 0.8rem;
    border: 1px solid #9c8058;
    border-radius: 14px;
    background: #21162fe6;
  }
  .mirror {
    margin: 0;
    position: sticky;
    top: 0.5rem;
    padding: 0.6rem;
    border-radius: 14px;
    background: radial-gradient(ellipse at 50% 35%, #5b3f86 0, #2a1d3b 70%);
    box-shadow:
      inset 0 0 0 2px #c9a86a88,
      0 0 18px #ffd36b33;
  }
  .mirror :global(.avatar) {
    width: min(100%, 26vh);
    min-width: 150px;
    margin: auto;
  }
  .mirror-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    justify-content: center;
    margin-top: 0.5rem;
  }
  .mirror p {
    margin: 0.4rem 0 0;
    text-align: center;
    color: #d6f5d0;
  }
  .mirror p[role='alert'] {
    color: #ffc9c9;
  }
  .sections {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-bottom: 0.6rem;
  }
  .sections button {
    min-height: 40px;
    padding: 0.3rem 0.8rem;
    border-radius: 10px;
    border: 1px solid #9c8058;
    background: #2a1d3b;
    color: #f5e7d2;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  .sections button.active {
    background: #3a2654;
    color: #ffe1a2;
    border-color: #f2cf7e;
  }
  .choices {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 0.45rem;
  }
  .choice {
    display: grid;
    gap: 0.2rem;
    justify-items: center;
    padding: 0.35rem;
    border-radius: 12px;
    border: 1px solid #6e5a8f;
    background: #2f2244;
    color: #f5e7d2;
    font: inherit;
    font-size: 0.78rem;
    cursor: pointer;
  }
  .choice :global(.avatar) {
    border-radius: 8px;
    background: #ffffff0d;
  }
  .choice[aria-pressed='true'] {
    border-color: #ffd36a;
    box-shadow:
      0 0 0 2px #ffd36a99,
      0 0 12px #ffd36b55;
    background: #3a2654;
  }
  .choice span {
    text-align: center;
    line-height: 1.15;
  }
  .mk {
    grid-column: 1/-1;
    margin: 0.5rem 0 0;
    color: #ffe1a2;
    font-size: 0.95rem;
  }
  .none .empty {
    display: grid;
    place-items: center;
    width: 100%;
    aspect-ratio: 1;
    font-size: 2rem;
    opacity: 0.6;
  }
  @media (max-width: 640px) {
    .avatar-wardrobe {
      grid-template-columns: 1fr;
    }
    .mirror {
      position: static;
    }
    .mirror :global(.avatar) {
      width: min(62vw, 26vh);
    }
  }
</style>

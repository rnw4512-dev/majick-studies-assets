<script lang="ts">
  import InvestigationEvidence from '../study/InvestigationEvidence.svelte'
  import type { Course } from '../../core/courses'
  import { assessmentEligible, type CourseQuestion } from '../../core/course/content'
  import { tick } from 'svelte'
  import type { Workspace, WorkspaceState } from '../../core/workspace'
  import type { LocalWorkspaceStore } from '../../core/local-workspace'
  import {
    INGREDIENTS,
    POTIONS,
    CATEGORY_LABELS,
    ingredientById,
    potionById,
    readVault,
    have,
    potionCount,
    missing,
    claimStarterKit,
    gatherIngredient,
    brewPotion,
    usePotion,
    activeAura,
    type Potion,
    type Category,
  } from '../../core/alchemy'
  import { gameGuardian } from '../../core/games/guardian'
  import { guardianView } from '../../core/sanctuary'
  import BottleSvg, { preloadBottle } from './BottleSvg.svelte'
  let {
    course,
    workspace,
    store,
    onWorkspace,
    onCorrect,
  }: {
    course: Course<string>
    workspace: Workspace
    store: LocalWorkspaceStore
    onWorkspace: (w: Workspace) => void
    onCorrect?: (e: HTMLElement) => void
  } = $props()
  const base = import.meta.env.BASE_URL
  const art = (path: string) => base + path
  const uid = () => crypto.randomUUID?.() ?? String(Date.now()) + Math.random().toString(16).slice(2)
  let v = $derived(readVault(workspace.state))
  let kitClaimed = $derived(!!workspace.state.rewards.receipts['vault:alchemy-kit:v1'])
  let guardian = $derived(gameGuardian(workspace.state))
  let guardians = $derived(Object.entries(workspace.state.guardians).map(([id, raw]) => guardianView(id, raw)))
  let busy = $state(false),
    issue = $state(''),
    notice = $state('')
  let selected = $state<Potion | null>(null)
  type Step = 'gather' | 'add' | 'stir' | 'enchant' | 'bottle' | 'done'
  let step = $state<Step>('gather')
  let root = $state<HTMLElement>(),
    cauldron = $state<HTMLElement>()
  const still = () => {
    const s = root?.closest('.school')
    return !s || s.classList.contains('still') || s.classList.contains('magic-paused')
  }
  async function change(fn: (s: WorkspaceState) => void) {
    if (busy) return false
    busy = true
    issue = ''
    try {
      onWorkspace(await store.update(workspace.localRevision, fn))
      return true
    } catch {
      const latest = await store.read().catch(() => null)
      if (latest) onWorkspace(latest)
      issue = 'Save failed. Your last checkpoint is protected.'
      return false
    } finally {
      busy = false
    }
  }
  // ── Recipe book ──
  const groups = (Object.keys(CATEGORY_LABELS) as Category[]).map(c => ({
    c,
    label: CATEGORY_LABELS[c],
    list: POTIONS.filter(p => p.category === c),
  }))
  function units(p: Potion) {
    return Object.entries(p.cost).flatMap(([id, n]) => Array.from({ length: n }, () => id))
  }
  async function open(p: Potion) {
    selected = p
    resetBrew()
    void preloadBottle(p.bottle)
    step = missing(workspace.state, p).length ? 'gather' : 'add'
    await tick()
    focusBrew('.brew-title')
  }
  // Keep the cauldron and the ingredient tokens on screen together (phones): focus without jumping, then show the brew area.
  function focusBrew(sel: string) {
    root?.querySelector<HTMLElement>(sel)?.focus({ preventScroll: true })
    root?.querySelector('.brew')?.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' })
  }
  function close() {
    selected = null
    resetBrew()
  }
  // ── Gather: one independent course question per missing ingredient unit ──
  let question = $state<CourseQuestion | null>(null),
    picked = $state<string | null>(null),
    lastCorrect = $state<boolean | null>(null),
    flying = $state<string | null>(null)
  const used = new Set<string>()
  let toGather = $derived(selected ? missing(workspace.state, selected) : [])
  function nextQuestion() {
    const attempts = course.study.studyFrom(workspace.state.progress).attempts
    const latest = new Map<string, { correct: boolean; i: number }>()
    attempts.forEach((a, i) => {
      if (a.mode !== 'guided') latest.set(a.question, { correct: a.correct, i })
    })
    const pool = course.content.questions.filter(q => assessmentEligible(q) && !used.has(q.id))
    const rank = (q: CourseQuestion) => {
      const l = latest.get(q.id)
      return !l ? 0 : !l.correct ? 1 : 2
    }
    const age = (q: CourseQuestion) => latest.get(q.id)?.i ?? -1
    const sec = (q: CourseQuestion) => Number(q.section.replace(/\D/g, '')) || 0
    pool.sort(
      (a, b) =>
        rank(a) - rank(b) ||
        (rank(a) === 2 ? age(a) - age(b) : 0) ||
        ((sec(a) + used.size) % course.content.sections.length) -
          ((sec(b) + used.size) % course.content.sections.length) ||
        a.id.localeCompare(b.id),
    )
    question = pool[0] ?? null
    picked = null
    lastCorrect = null
    if (question) used.add(question.id)
  }
  $effect(() => {
    if (selected && step === 'gather' && !question && toGather.length) nextQuestion()
  })
  async function answer(choice: string, button: HTMLElement) {
    if (!question || picked || !selected) return
    const q = question,
      target = toGather[0],
      op = uid(),
      correct = q.answer === choice
    const ok = await change(s => {
      course.study.updateStudy(s, d => course.study.recordStudyAnswer(s, d, q, choice, 'independent'))
      if (correct && target) gatherIngredient(s, target, q.id, op)
    })
    if (!ok) return
    picked = choice
    lastCorrect = correct
    if (correct) {
      onCorrect?.(button)
      flying = target ?? null
      cheer()
      setTimeout(() => (flying = null), still() ? 0 : 800)
    }
  }
  async function afterAnswer() {
    question = null
    if (selected && !missing(workspace.state, selected).length) {
      step = 'add'
      await tick()
      focusBrew('.brew-step h3')
    } else nextQuestion()
  }
  // ── Brew: drop each unit into the cauldron ──
  let bottleLevel = $state(0),
    added = $state<number[]>([]),
    splash = $state(0),
    liquid = $state('#5b3f86'),
    stirTurns = $state(0),
    swirl = $state(1),
    charge = $state(0),
    bottled = $state(false),
    cheering = $state(false)
  let drag = $state<{ index: number; x: number; y: number } | null>(null)
  function resetBrew() {
    added = []
    splash = 0
    liquid = '#5b3f86'
    stirTurns = 0
    swirl = 1
    charge = 0
    bottled = false
    question = null
    picked = null
    lastCorrect = null
    used.clear()
    lastAngle = null
  }
  function mix(a: string, b: string, t: number) {
    const p = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
    const x = p(a),
      y = p(b)
    return (
      '#' +
      x
        .map((c, i) =>
          Math.round(c + (y[i] - c) * t)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    )
  }
  function cheer() {
    cheering = true
    setTimeout(() => (cheering = false), still() ? 0 : 700)
  }
  function drop(index: number) {
    if (!selected || added.includes(index) || step !== 'add') return
    added = [...added, index]
    splash++
    cheer()
    const total = units(selected).length
    liquid = mix(liquid, selected.color, 1 / (total - added.length + 1))
    if (added.length === total)
      setTimeout(
        () => {
          step = 'stir'
        },
        still() ? 0 : 500,
      )
  }
  function startDrag(e: PointerEvent, index: number) {
    if (added.includes(index)) return
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag = { index, x: 0, y: 0 }
    dragStart = { x: e.clientX, y: e.clientY }
  }
  let dragStart = { x: 0, y: 0 }
  function moveDrag(e: PointerEvent) {
    if (drag) drag = { ...drag, x: e.clientX - dragStart.x, y: e.clientY - dragStart.y }
  }
  function endDrag(e: PointerEvent) {
    if (!drag) return
    const r = cauldron?.getBoundingClientRect(),
      i = drag.index,
      moved = Math.hypot(drag.x, drag.y)
    drag = null
    if (
      moved < 6 ||
      (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 20 && e.clientY <= r.bottom)
    )
      drop(i)
  }
  // ── Stir: circle around the cauldron three times ──
  let lastAngle: number | null = null,
    stirring = false
  function stirMove(e: PointerEvent) {
    if (step !== 'stir' || !stirring || !cauldron) return
    const r = cauldron.getBoundingClientRect(),
      a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2))
    if (lastAngle !== null) {
      let d = a - lastAngle
      if (d > Math.PI) d -= 2 * Math.PI
      if (d < -Math.PI) d += 2 * Math.PI
      stirTurns = Math.min(3, stirTurns + Math.abs(d) / (2 * Math.PI))
      swirl = Math.min(6, 1 + Math.abs(d) * 20)
    }
    lastAngle = a
    if (stirTurns >= 3) finishStir()
  }
  function stirButton() {
    stirTurns = Math.min(3, Math.floor(stirTurns) + 1)
    swirl = 4
    setTimeout(() => (swirl = 1.5), 500)
    if (stirTurns >= 3) finishStir()
  }
  function finishStir() {
    stirring = false
    lastAngle = null
    if (step === 'stir') {
      swirl = 2
      step = 'enchant'
    }
  }
  // ── Enchant: hold the rune for 1.5 seconds ──
  let holdStart = 0,
    raf = 0
  function holdOn() {
    if (step !== 'enchant' || holdStart) return
    holdStart = performance.now()
    if (still()) {
      charge = 1
      holdOff(true)
      return
    }
    const tickHold = () => {
      if (!holdStart) return
      charge = Math.min(1, (performance.now() - holdStart) / 1500)
      if (charge >= 1) {
        holdOff(true)
      } else raf = requestAnimationFrame(tickHold)
    }
    raf = requestAnimationFrame(tickHold)
  }
  function holdOff(done = false) {
    const holding = holdStart > 0
    cancelAnimationFrame(raf)
    holdStart = 0
    if (done) {
      charge = 1
      void bottle()
    } else if (holding) charge = 0
  }
  function holdKey(e: KeyboardEvent, down: boolean) {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (down && !e.repeat) holdOn()
    else if (!down) holdOff()
  }
  // ── Bottle: pour, fill, cork, then ONE atomic commit ──
  let bottling = false
  async function bottle() {
    if (!selected || step !== 'enchant' || bottling) return
    bottling = true
    try {
      await pour(selected)
    } finally {
      bottling = false
    }
  }
  async function pour(selected: Potion) {
    await preloadBottle(selected.bottle).catch(() => '')
    bottleLevel = 0
    step = 'bottle'
    bottled = false
    await tick()
    setTimeout(() => (bottleLevel = 0.85), still() ? 0 : 80)
    await new Promise(r => setTimeout(r, still() ? 0 : 1500))
    const p = selected,
      op = uid()
    const ok = await change(s => {
      brewPotion(s, p.id, op)
    })
    if (ok) {
      bottled = true
      step = 'done'
      notice = p.name + ' bottled! It is on your potion shelf.'
      cheer()
    } else step = 'enchant'
  }
  // ── Use potions ──
  let useFor = $state<Record<string, string>>({})
  async function use(p: Potion) {
    const op = uid(),
      gid = useFor[p.id] ?? guardian?.id
    let result = { ok: false, message: '' }
    const ok = await change(s => {
      result = usePotion(s, p.id, gid, Date.now(), op)
      if (!result.ok) throw Error(result.message)
    })
    notice = ok ? p.name + ': ' + result.message : ''
    if (!ok && result.message) issue = result.message
  }
  async function kit() {
    if (
      await change(s => {
        if (!claimStarterKit(s)) throw Error('claimed')
      })
    )
      notice = 'Starter kit collected — your shelf is stocked.'
  }
  let shelfOpen = $state(false)
  let aura = $derived(guardian ? activeAura(workspace.state, guardian.id, Date.now()) : undefined)
  const needGuardian = (p: Potion) => p.category === 'aura' || p.category === 'celestial' || p.id === 'hearthroot-tonic'
</script>

<section class="workshop" aria-label="Potion Workshop" bind:this={root}>
  <header class="ws-head">
    <img src={art('assets/vault/legacy/pot.webp')} alt="" class="ws-pot" />
    <div>
      <p class="eyebrow">Enchanted Atelier</p>
      <h2>Potion Workshop</h2>
      <p>Answer questions to gather ingredients, then brew, stir, enchant and bottle each potion yourself.</p>
    </div>
  </header>
  {#if issue}<p role="alert" class="ws-alert">{issue}</p>{/if}
  {#if notice}<p role="status" class="ws-notice">{notice}</p>{/if}
  {#if !kitClaimed}<div class="ws-kit">
      <p>A one-time starter kit of ingredients is waiting for you.</p>
      <button class="portal" disabled={busy} onclick={kit}>Collect starter kit ✦</button>
    </div>{/if}

  {#if !selected}
    <details class="ws-shelf" bind:open={shelfOpen}>
      <summary>
        Ingredient shelf ({INGREDIENTS.filter(i => have(v, i.id) > 0).length} / {INGREDIENTS.length} kinds)
      </summary>
      <div class="tokens">
        {#each INGREDIENTS as i (i.id)}<figure class="token-card" class:empty={!have(v, i.id)} data-ingredient={i.id}>
            <span class="token" class:raster={i.token}>
              <img
                src={art(i.art)}
                alt=""
                loading="lazy"
                style:filter={i.id === 'dream-lavender' ? 'hue-rotate(35deg)' : undefined}
              />
            </span>
            <figcaption>{i.name}<b>{have(v, i.id)}</b><small class="rarity {i.rarity}">{i.rarity}</small></figcaption>
          </figure>{/each}
      </div>
    </details>
    {#each groups as g (g.c)}
      <h3 class="ws-group">{g.label}</h3>
      <div class="recipes">
        {#each g.list as p (p.id)}
          {@const need = missing(workspace.state, p)}
          <article class="recipe" data-potion={p.id} aria-label={p.name}>
            <div class="recipe-bottle">
              {#if p.legacyBottle}<img src={art('assets/vault/' + p.legacyBottle)} alt="" />{:else}<BottleSvg
                  name={p.bottle}
                  color={p.color}
                  level={0.85}
                />{/if}{#if potionCount(v, p.id)}<span class="owned">×{potionCount(v, p.id)}</span>{/if}
            </div>
            <div class="recipe-body">
              <h4>{p.name}</h4>
              <p>{p.effect}</p>
              <ul class="cost">
                {#each Object.entries(p.cost) as [id, n]}{@const ing = ingredientById.get(id)!}
                  <li class:ready={have(v, id) >= n}>
                    <span class="token mini" class:raster={ing.token}>
                      <img src={art(ing.art)} alt="" loading="lazy" />
                    </span>{ing.name}
                    {Math.min(have(v, id), n)}/{n}
                  </li>{/each}
              </ul>
              {#if !p.active}<small class="later">{p.later}</small>{/if}
              <div class="recipe-actions">
                <button class="portal" disabled={busy} onclick={() => open(p)}>
                  {need.length ? 'Gather & brew' : 'Brew'}
                </button>
                {#if potionCount(v, p.id) && p.active}
                  {#if needGuardian(p) && guardians.length > 1}<label class="for">
                      For <select bind:value={useFor[p.id]}>
                        {#each guardians as gv}<option value={gv.id}>{gv.name}</option>{/each}
                      </select>
                    </label>{/if}
                  <button class="portal use" disabled={busy} onclick={() => use(p)}>Use</button>
                {/if}
              </div>
            </div>
          </article>
        {/each}
      </div>
    {/each}
  {:else}
    {@const total = units(selected)}
    <div class="brew">
      <div class="brew-top">
        <h3 class="brew-title" tabindex="-1">Brewing: {selected.name}</h3>
        <button class="portal" onclick={close} disabled={busy || step === 'bottle'}>Back to recipe book</button>
      </div>
      <ol class="steps" aria-label="Brewing steps">
        {#each ['gather', 'add', 'stir', 'enchant', 'bottle'] as s, i}<li
            class:current={step === s}
            class:done={['gather', 'add', 'stir', 'enchant', 'bottle', 'done'].indexOf(step) > i}
          >
            {['Gather', 'Add', 'Stir', 'Enchant', 'Bottle'][i]}
          </li>{/each}
      </ol>
      <div class="slots" aria-label="Ingredients for this potion">
        {#each total as id, i}{@const ing = ingredientById.get(id)!}<span
            class="slot"
            class:filled={step !== 'gather' || have(v, id) > total.slice(0, i).filter(x => x === id).length}
            class:arrive={flying === id}
            title={ing.name}
          >
            <span class="token" class:raster={ing.token}><img src={art(ing.art)} alt={ing.name} /></span>
          </span>{/each}
      </div>

      {#if step === 'gather'}
        <div class="brew-step gather">
          {#if question}
            {@const need = ingredientById.get(toGather[0] ?? '')}
            <p class="ask">
              Answer correctly to gather <strong>{need?.name ?? 'an ingredient'}</strong>. ({toGather.length} still needed)
            </p>
            <h3 tabindex="-1">{question.prompt}</h3>
            {#if question.investigation}<InvestigationEvidence investigation={question.investigation} />{/if}
            <div class="options">
              {#each question.options as o, i}<button
                  class="portal opt"
                  class:right={!!picked && o === question.answer}
                  class:wrong={picked === o && !lastCorrect}
                  disabled={busy || !!picked}
                  onclick={e => answer(o, e.currentTarget)}
                >
                  <span>{String.fromCharCode(65 + i)}.</span>
                  {o}
                </button>{/each}
            </div>
            {#if picked}<div class="fb" role="status">
                {#if lastCorrect}<strong>✓ Gathered!</strong>{:else}<strong class="fizzle">✗ It fizzled.</strong> The question
                  is saved to your mistakes to repair.{/if}
                <p><b>Why:</b> {question.why}</p>
                {#if question.investigation}<p>{question.investigation.explanation}</p>{/if}
                <button class="portal" onclick={afterAnswer}>
                  {selected && !missing(workspace.state, selected).length ? 'Start brewing' : 'Next ingredient'}
                </button>
              </div>{/if}
            <small>Counts as independent {course.id} practice.</small>
          {:else}<p>No more questions are available right now.</p>{/if}
        </div>
      {:else}
        <div
          class="cauldron-stage"
          class:enchanting={step === 'enchant' && charge > 0}
          class:glow={step === 'bottle' || step === 'done'}
        >
          {#if guardian?.canon}<img
              class="ws-guardian"
              class:cheer={cheering}
              alt=""
              src={art('assets/guardians/canon/' + guardian.canon + '-guardian.webp')}
              style:filter={'hue-rotate(' +
                guardian.hue +
                'deg)' +
                (guardian.aura ? ' drop-shadow(0 0 12px ' + guardian.aura + ')' : '')}
            />{/if}
          <div
            class="cauldron"
            bind:this={cauldron}
            role="presentation"
            onpointerdown={e => {
              if (step === 'stir') {
                stirring = true
                lastAngle = null
                ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
              }
            }}
            onpointermove={stirMove}
            onpointerup={() => {
              stirring = false
              lastAngle = null
              swirl = Math.max(1, swirl * 0.5)
            }}
          >
            <svg class="brew-liquid" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <radialGradient id="liq">
                  <stop offset="0" stop-color="#ffffff" stop-opacity=".55" /><stop
                    offset=".35"
                    stop-color={liquid}
                  /><stop offset="1" stop-color={liquid} />
                </radialGradient>
              </defs><ellipse cx="100" cy="30" rx="99" ry="29" fill="url(#liq)" />
            </svg>
            <span class="swirl" style:--swirl={swirl} style:--liq={liquid}></span>
            {#key splash}{#if splash}<span class="splash" style:--liq={liquid}></span>{/if}{/key}
            <span class="bubbles" style:--liq={liquid}><i></i><i></i><i></i><i></i></span>
            <img src={art('assets/vault/legacy/pot.webp')} alt="Cauldron" class="pot" />
          </div>
          {#if step === 'bottle' || step === 'done'}<div class="bottle-wrap" class:poured={step === 'done'}>
              <span class="pour" style:--liq={selected.color}></span><BottleSvg
                name={selected.bottle}
                color={selected.color}
                level={step === 'done' ? 0.85 : bottleLevel}
                motion={step === 'bottle'}
                label={selected.name}
              />{#if step === 'done'}<span class="cork-pop">✦ POP ✦</span>{/if}
            </div>{/if}
        </div>
        {#if step === 'add'}
          <div class="brew-step add">
            <h3 tabindex="-1">Add the ingredients</h3>
            <div class="table">
              {#each total as id, i}{@const ing = ingredientById.get(id)!}{#if !added.includes(i)}<button
                    class="drop-token"
                    aria-label={'Add ' + ing.name}
                    style:transform={drag?.index === i ? `translate(${drag.x}px,${drag.y}px) scale(1.1)` : undefined}
                    class:dragging={drag?.index === i}
                    onpointerdown={e => startDrag(e, i)}
                    onpointermove={moveDrag}
                    onpointerup={endDrag}
                    onkeydown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        drop(i)
                      }
                    }}
                  >
                    <span class="token" class:raster={ing.token}>
                      <img src={art(ing.art)} alt="" draggable="false" />
                    </span><small>{ing.name}</small>
                  </button>{/if}{/each}
            </div>
            <p class="count">
              <span role="status">{added.length} / {total.length} added</span> · Drag each ingredient into the cauldron, or
              tap it.
            </p>
          </div>
        {:else if step === 'stir'}
          <div class="brew-step">
            <h3 tabindex="-1">Stir</h3>
            <p>Circle your finger or mouse around the cauldron three times — or press Stir.</p>
            <div class="meter" aria-label="Stirring"><span style:width={(stirTurns / 3) * 100 + '%'}></span></div>
            <p class="count" role="status">{Math.floor(stirTurns)} / 3 stirs</p>
            <button class="portal" onclick={stirButton}>Stir ⟳</button>
          </div>
        {:else if step === 'enchant'}
          <div class="brew-step">
            <h3 tabindex="-1">Enchant</h3>
            <p>Press and hold the rune until it fills with light.</p>
            <button
              class="rune"
              aria-label="Hold to enchant"
              style:--charge={charge}
              onpointerdown={holdOn}
              onpointerup={() => holdOff()}
              onpointerleave={() => holdOff()}
              onkeydown={e => holdKey(e, true)}
              onkeyup={e => holdKey(e, false)}
            >
              <span>✦</span>
            </button>
          </div>
        {:else if step === 'bottle'}
          <div class="brew-step">
            <h3 tabindex="-1">Bottling…</h3>
            <p>The potion pours into its bottle.</p>
          </div>
        {:else if step === 'done'}
          <div class="brew-step">
            <h3 tabindex="-1">{selected.name} is ready!</h3>
            <p>{selected.effect}</p>
            {#if !selected.active}<p class="later">{selected.later}</p>{/if}
            <div class="recipe-actions">
              <button class="portal" onclick={() => open(selected!)}>Brew another</button><button
                class="portal"
                onclick={close}
              >
                Back to recipe book
              </button>
            </div>
          </div>
        {/if}
      {/if}
    </div>
  {/if}
  {#if aura}<p class="aura-note">{guardian?.name} is glowing with {potionById.get(aura.potion)?.name}.</p>{/if}
</section>

<style>
  .workshop {
    padding: 1rem;
    color: #f5e7d2;
    background: #21162fee;
    border: 1px solid #9c8058;
    border-radius: 16px;
    min-width: 0;
  }
  .ws-head {
    display: flex;
    gap: 0.8rem;
    align-items: center;
  }
  .ws-pot {
    width: 72px;
    height: 72px;
    object-fit: contain;
  }
  .ws-head h2 {
    margin: 0.1rem 0;
    color: #ffe1a2;
  }
  .eyebrow {
    margin: 0;
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #d9c3f5;
  }
  .ws-alert {
    color: #ffb3b3;
  }
  .ws-notice {
    color: #c9f7cf;
  }
  .ws-kit {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    align-items: center;
    padding: 0.6rem;
    border: 1px dashed #d4b576;
    border-radius: 10px;
    margin: 0.6rem 0;
  }
  .ws-shelf {
    margin: 0.6rem 0;
    border: 1px solid #6e5590;
    border-radius: 10px;
    padding: 0.4rem 0.6rem;
  }
  .ws-shelf summary {
    cursor: pointer;
    font-weight: 700;
  }
  .tokens {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
    gap: 0.5rem;
    margin-top: 0.5rem;
  }
  .token-card {
    margin: 0;
    text-align: center;
    font-size: 0.74rem;
  }
  .token-card.empty {
    opacity: 0.45;
  }
  .token-card figcaption {
    display: grid;
  }
  .token-card b {
    color: #ffe1a2;
  }
  .rarity {
    font-size: 0.62rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .rarity.common {
    color: #cfd6e6;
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
  .token {
    display: inline-grid;
    place-items: center;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: radial-gradient(circle at 40% 35%, #4a3466, #1d1030);
    border: 2px solid #e2c27f;
    box-shadow:
      0 2px 8px #0008,
      inset 0 0 10px #c58bff33;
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
    border-radius: 50%;
  }
  .token.mini {
    width: 26px;
    height: 26px;
    border-width: 1px;
    vertical-align: middle;
    margin-right: 0.25rem;
  }
  .ws-group {
    margin: 1rem 0 0.4rem;
    color: #ffe1a2;
    border-bottom: 1px solid #6e5590;
    padding-bottom: 0.2rem;
  }
  .recipes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 0.6rem;
  }
  .recipe {
    display: flex;
    gap: 0.6rem;
    padding: 0.6rem;
    border: 1px solid #6e5590;
    border-radius: 12px;
    background: #2a1d3d;
    min-width: 0;
  }
  .recipe-bottle {
    position: relative;
    flex: none;
    width: 76px;
    height: 96px;
  }
  .recipe-bottle img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .owned {
    position: absolute;
    right: -4px;
    top: -4px;
    background: #f2cf7e;
    color: #2a1a3a;
    border-radius: 10px;
    padding: 0 0.35rem;
    font-weight: 700;
    font-size: 0.8rem;
  }
  .recipe-body {
    min-width: 0;
  }
  .recipe-body h4 {
    margin: 0;
    color: #ffe1a2;
  }
  .recipe-body p {
    margin: 0.2rem 0;
    font-size: 0.85rem;
  }
  .cost {
    list-style: none;
    padding: 0;
    margin: 0.3rem 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem 0.6rem;
    font-size: 0.78rem;
    color: #d7c3f0;
  }
  .cost li.ready {
    color: #c9f7cf;
  }
  .later {
    display: block;
    color: #f2cf7e;
    font-size: 0.75rem;
  }
  .recipe-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
    margin-top: 0.3rem;
  }
  .recipe-actions .portal {
    min-height: 44px;
  }
  .for {
    font-size: 0.8rem;
  }
  .brew-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  .brew-title {
    margin: 0.2rem 0;
    color: #ffe1a2;
  }
  .steps {
    display: flex;
    gap: 0.4rem;
    padding: 0;
    list-style: none;
    flex-wrap: wrap;
  }
  .steps li {
    padding: 0.15rem 0.6rem;
    border-radius: 999px;
    border: 1px solid #6e5590;
    font-size: 0.8rem;
    opacity: 0.6;
  }
  .steps li.current {
    opacity: 1;
    border-color: #f2cf7e;
    color: #ffe1a2;
  }
  .steps li.done {
    opacity: 0.9;
    color: #c9f7cf;
  }
  .slots {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0.4rem 0;
  }
  .slot .token {
    width: 52px;
    height: 52px;
    opacity: 0.3;
    filter: grayscale(0.8);
  }
  .slot.filled .token {
    opacity: 1;
    filter: none;
  }
  .slot.arrive .token {
    animation: arrive 0.8s ease-out;
  }
  .brew-step {
    margin-top: 0.5rem;
  }
  .brew-step.add h3 {
    margin: 0.2rem 0;
  }
  .ask strong {
    color: #ffe1a2;
  }
  .options {
    display: grid;
    gap: 0.4rem;
  }
  .opt {
    text-align: left;
    min-height: 44px;
  }
  .opt.right {
    background: #2f6b45 !important;
    color: #fff;
  }
  .opt.wrong {
    background: #7a2b3a !important;
    color: #fff;
  }
  .fb {
    margin-top: 0.5rem;
    padding: 0.5rem;
    border-radius: 8px;
    background: #2a1d3d;
  }
  .fizzle {
    color: #ffb3b3;
  }
  .cauldron-stage {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: flex-end;
    gap: 1rem;
    min-height: 230px;
    margin: 0.5rem 0;
    padding: 0.5rem;
    border-radius: 14px;
    background: radial-gradient(ellipse at 50% 85%, #3b2656, #1a0f2b 70%);
  }
  .cauldron-stage.glow {
    box-shadow: inset 0 0 40px #ffd36b44;
  }
  .ws-guardian {
    width: 110px;
    height: 110px;
    object-fit: contain;
    align-self: flex-end;
  }
  .ws-guardian.cheer {
    animation: cheer 0.7s ease-out;
  }
  .cauldron {
    position: relative;
    width: min(240px, 60vw);
    aspect-ratio: 1/1;
    touch-action: none;
    cursor: grab;
  }
  .pot {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    pointer-events: none;
  }
  .brew-liquid {
    position: absolute;
    left: 20%;
    top: 12.5%;
    width: 65%;
    height: 17.5%;
    z-index: 1;
    pointer-events: none;
    transition: filter 0.4s;
  }
  .swirl {
    position: absolute;
    left: 24.5%;
    top: -6.75%;
    width: 56%;
    aspect-ratio: 1;
    border-radius: 50%;
    overflow: hidden;
    z-index: 2;
    transform: scaleY(0.27);
    pointer-events: none;
    mix-blend-mode: screen;
  }
  .swirl::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: conic-gradient(
      from 0deg,
      transparent 0 40%,
      #ffffffaa 55%,
      transparent 70%,
      var(--liq) 85%,
      transparent
    );
    animation: spin calc(3s / var(--swirl)) linear infinite;
  }
  .splash {
    position: absolute;
    left: 32%;
    top: 11%;
    width: 40%;
    height: 20%;
    border-radius: 50%;
    z-index: 3;
    border: 3px solid color-mix(in srgb, var(--liq) 60%, #fff);
    animation: splash 0.6s ease-out forwards;
    pointer-events: none;
  }
  .bubbles {
    position: absolute;
    left: 28%;
    top: 2%;
    width: 48%;
    height: 18%;
    z-index: 3;
    pointer-events: none;
  }
  .bubbles i {
    position: absolute;
    bottom: 0;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: color-mix(in srgb, var(--liq) 50%, #fff);
    opacity: 0;
    animation: bubble 2.4s ease-in infinite;
  }
  .bubbles i:nth-child(1) {
    left: 10%;
  }
  .bubbles i:nth-child(2) {
    left: 40%;
    animation-delay: 0.6s;
  }
  .bubbles i:nth-child(3) {
    left: 65%;
    animation-delay: 1.2s;
  }
  .bubbles i:nth-child(4) {
    left: 85%;
    animation-delay: 1.8s;
  }
  .enchanting .cauldron {
    filter: drop-shadow(0 0 calc(var(--charge, 0) * 20px) #ffd36b);
  }
  .bottle-wrap {
    position: relative;
    width: 140px;
    height: 180px;
    align-self: flex-end;
  }
  .pour {
    position: absolute;
    left: 46%;
    top: -60px;
    width: 8px;
    height: 70px;
    border-radius: 4px;
    background: linear-gradient(var(--liq), color-mix(in srgb, var(--liq) 70%, #fff));
    animation: pour 1.4s ease-in-out forwards;
    transform-origin: top;
  }
  .poured .pour {
    display: none;
  }
  .cork-pop {
    position: absolute;
    left: 50%;
    top: -6px;
    transform: translateX(-50%);
    font-weight: 700;
    color: #ffe1a2;
    white-space: nowrap;
    animation: pop 0.6s ease-out;
  }
  .table {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin: 0.4rem 0;
  }
  .drop-token {
    display: grid;
    justify-items: center;
    gap: 0.2rem;
    background: none;
    border: 0;
    color: #f5e7d2;
    cursor: grab;
    touch-action: none;
    padding: 0.2rem;
    border-radius: 12px;
    min-height: 44px;
  }
  .drop-token:focus-visible {
    outline: 2px solid #f2cf7e;
  }
  .drop-token.dragging {
    position: relative;
    z-index: 10;
    cursor: grabbing;
  }
  .count {
    font-size: 0.85rem;
    color: #d9c3f5;
  }
  .meter {
    height: 10px;
    border-radius: 6px;
    background: #3a1f4f;
    overflow: hidden;
    max-width: 320px;
  }
  .meter span {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, #9fe3b0, #ffd36b);
  }
  .rune {
    width: 96px;
    height: 96px;
    border-radius: 50%;
    border: 2px solid #f2cf7e;
    background: radial-gradient(circle, color-mix(in srgb, #ffd36b calc(var(--charge) * 100%), #2a1d3d), #1a0f2b);
    color: #ffe1a2;
    font-size: 2.2rem;
    box-shadow: 0 0 calc(var(--charge) * 30px) #ffd36b;
    cursor: pointer;
    touch-action: none;
  }
  .aura-note {
    margin-top: 0.8rem;
    font-size: 0.85rem;
    color: #ffe1a2;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes splash {
    0% {
      transform: scale(0.3);
      opacity: 1;
    }
    100% {
      transform: scale(1.6);
      opacity: 0;
    }
  }
  @keyframes bubble {
    0% {
      transform: translateY(0) scale(0.6);
      opacity: 0;
    }
    20% {
      opacity: 0.9;
    }
    100% {
      transform: translateY(-60px) scale(1.2);
      opacity: 0;
    }
  }
  @keyframes pour {
    0% {
      transform: scaleY(0);
    }
    20% {
      transform: scaleY(1);
    }
    85% {
      transform: scaleY(1);
      opacity: 1;
    }
    100% {
      transform: scaleY(0.2);
      opacity: 0;
    }
  }
  @keyframes pop {
    0% {
      transform: translate(-50%, 10px) scale(0.6);
      opacity: 0;
    }
    60% {
      opacity: 1;
    }
    100% {
      transform: translate(-50%, -6px) scale(1);
    }
  }
  @keyframes cheer {
    30% {
      transform: translateY(-14px) rotate(-4deg);
    }
    60% {
      transform: translateY(0) rotate(3deg);
    }
  }
  @keyframes arrive {
    0% {
      transform: translateY(-40px) scale(0.4);
      opacity: 0;
    }
    60% {
      transform: translateY(4px) scale(1.15);
      opacity: 1;
    }
    100% {
      transform: none;
    }
  }
  @media (max-width: 700px) {
    .ws-guardian {
      width: 72px;
      height: 72px;
    }
    .cauldron-stage {
      gap: 0.3rem;
      min-height: 190px;
    }
    .cauldron {
      width: min(200px, 50vw);
    }
    .bottle-wrap {
      width: 92px;
      height: 124px;
    }
    .table {
      gap: 0.3rem;
    }
    .drop-token .token {
      width: 54px;
      height: 54px;
    }
  }
  :global(.school.still) .workshop *,
  :global(.school.still) .workshop *::before,
  :global(.school.still) .workshop *::after,
  :global(.school.magic-paused) .workshop *,
  :global(.school.magic-paused) .workshop *::before,
  :global(.school.magic-paused) .workshop *::after {
    animation: none !important;
    transition: none !important;
  }
  :global(.school.still) .workshop .bubbles,
  :global(.school.still) .workshop .splash,
  :global(.school.still) .workshop .pour {
    display: none;
  }
</style>

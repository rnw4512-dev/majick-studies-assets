// Each Guardian's own Sanctuary routine, drawn from its original personality (guardian-registry.js):
// how long it walks, plays, naps and watches in a cycle, how far it roams and how quickly it moves.
// Visual only: routines never change needs, bond or rewards.
export type HabitatAction = 'walk' | 'play' | 'sleep' | 'idle'
export type Routine = { steps: [HabitatAction, number][]; range: number; pace: number; note: string }

export const ROUTINES: Record<string, Routine> = {
  velora: {
    steps: [
      ['walk', 6],
      ['idle', 4],
      ['sleep', 18],
      ['play', 4],
    ],
    range: 0.6,
    pace: 1.4,
    note: 'calm and affectionate: long cozy naps',
  },
  cascade: {
    steps: [
      ['walk', 8],
      ['play', 14],
      ['idle', 3],
      ['sleep', 5],
    ],
    range: 1,
    pace: 0.9,
    note: 'bold and playful: plays the longest',
  },
  solstice: {
    steps: [
      ['walk', 18],
      ['play', 6],
      ['idle', 3],
      ['sleep', 4],
    ],
    range: 1.3,
    pace: 0.8,
    note: 'curious and adventurous: explores widely',
  },
  aurelia: {
    steps: [
      ['walk', 8],
      ['play', 8],
      ['idle', 8],
      ['sleep', 8],
    ],
    range: 0.8,
    pace: 1.1,
    note: 'gentle and social: an even, nurturing day',
  },
  vesper: {
    steps: [
      ['idle', 16],
      ['walk', 4],
      ['sleep', 10],
      ['play', 2],
    ],
    range: 0.5,
    pace: 1.3,
    note: 'thoughtful and watchful: keeps a quiet lookout',
  },
  briar: {
    steps: [
      ['walk', 10],
      ['idle', 8],
      ['play', 6],
      ['sleep', 8],
    ],
    range: 0.9,
    pace: 1.1,
    note: 'gentle and inquisitive: wanders, then pauses to look',
  },
  zephyr: {
    steps: [
      ['walk', 14],
      ['play', 10],
      ['sleep', 4],
      ['idle', 2],
    ],
    range: 1.3,
    pace: 0.6,
    note: 'energetic and mischievous: dashes about',
  },
  prism: {
    steps: [
      ['idle', 10],
      ['play', 8],
      ['walk', 6],
      ['sleep', 8],
    ],
    range: 0.7,
    pace: 1.2,
    note: 'dreamy and fascinated by light: drifts and daydreams',
  },
  rook: {
    steps: [
      ['idle', 12],
      ['walk', 10],
      ['play', 4],
      ['sleep', 6],
    ],
    range: 0.9,
    pace: 1.5,
    note: 'clever and deliberate: slow, considered rounds',
  },
  solara: {
    steps: [
      ['play', 12],
      ['walk', 10],
      ['sleep', 6],
      ['idle', 4],
    ],
    range: 1,
    pace: 1,
    note: 'warm and optimistic: loves nudging her ball',
  },
}
const DEFAULT: Routine = {
  steps: [
    ['walk', 17],
    ['play', 5],
    ['sleep', 5],
    ['idle', 3],
  ],
  range: 1,
  pace: 1,
  note: 'curious and bonded',
}
export const routineFor = (canon: string | undefined) => (canon && ROUTINES[canon]) || DEFAULT
const cycle = (r: Routine) => r.steps.reduce((t, [, s]) => t + s, 0)

// Where in its routine a Guardian is, given seconds elapsed and a stable per-Guardian offset in [0,1).
export function routineAction(canon: string | undefined, seconds: number, offset: number): HabitatAction {
  const r = routineFor(canon),
    total = cycle(r)
  let t = ((Math.floor(seconds + offset * total) % total) + total) % total
  for (const [act, s] of r.steps) {
    if (t < s) return act
    t -= s
  }
  return 'idle'
}

// Care visits: where a cared-for Guardian goes in the painting, the care prop it uses (cut from the owner's
// Care_props sheet, assets/guardians/care) and how it reacts. Visual only.
export type CareReaction = 'eat' | 'drink' | 'groom' | 'bathe' | 'play'
export type CareStation = {
  x: number
  prop: string
  label: string
  act: HabitatAction
  react: CareReaction
  tool?: string
}
export const CARE_STATIONS: Record<string, CareStation> = {
  feed: { x: 0.38, prop: 'bowl-food', label: 'food bowl', act: 'idle', react: 'eat' },
  treat: { x: 0.38, prop: 'bowl-food', label: 'food bowl', act: 'idle', react: 'eat', tool: 'sparkles' },
  water: { x: 0.62, prop: 'bowl-water', label: 'water bowl', act: 'idle', react: 'drink' },
  groom: { x: 0.5, prop: 'rug', label: 'grooming rug', act: 'idle', react: 'groom', tool: 'brush' },
  bathe: { x: 0.5, prop: 'bath-basin', label: 'bath basin', act: 'idle', react: 'bathe', tool: 'towel' },
  play: { x: 0.5, prop: 'rug', label: 'play rug', act: 'play', react: 'play' },
}
// The care corner that stays in the painting between visits: empty food bowl, water bowl and the moon rug.
export const HOME_PROPS: { key: string; x: number; prop: string }[] = [
  { key: 'rug', x: 0.5, prop: 'rug' },
  { key: 'food', x: 0.38, prop: 'bowl-empty' },
  { key: 'water', x: 0.62, prop: 'bowl-water' },
]
export const stationKey = (prop: string) =>
  prop === 'rug' ? 'rug' : prop === 'bowl-water' ? 'water' : prop.startsWith('bowl') ? 'food' : prop
export const VISIT_SECONDS = 8
export const CARE_EVENT = 'aetheria-guardian-care'
// group: cared for together with every Guardian (each gets its own bowl that fills, empties and fades away);
// otherwise the Guardian walks up to the care corner's own bowl.
export const emitGuardianCare = (id: string, action: string, group = false) =>
  window.dispatchEvent(new CustomEvent(CARE_EVENT, { detail: { id, action, group } }))

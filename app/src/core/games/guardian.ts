import { activeGuardian, guardianView, object } from '../sanctuary'
import { resolveGuardianType, guardianPresentation } from '../guardian-identity'
import type { WorkspaceState } from '../workspace'
import { activeAura } from '../alchemy'
import lines from './guardian-lines.json' with { type: 'json' }
export function gameGuardian(state: WorkspaceState) {
  const id = activeGuardian(state)
  if (!id) return undefined
  const raw = object(state.guardians[id]),
    view = guardianView(id, raw),
    identity = guardianPresentation(id, raw)
  const p = identity.personality.toLowerCase(),
    kind = /bold|fearless|fiery|competitive/.test(p)
      ? 'bold'
      : /playful|mischievous|energetic/.test(p)
        ? 'playful'
        : /curious|inquisitive|analytical|clever|thoughtful|dreamy/.test(p)
          ? 'curious'
          : /gentle|affectionate|comfort|warm|social|nurturing/.test(p)
            ? 'gentle'
            : 'calm'
  return {
    ...view,
    aura: activeAura(state, id, Date.now())?.color,
    species: identity.species ?? resolveGuardianType(raw) ?? 'Guardian',
    lines: lines[kind],
  }
}

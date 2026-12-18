import { validateActivity, type Activity } from './activity-engine'
import { validPack, type MatchPack } from './matching-engine'
import { validDecision, type Decision } from './decision-engine'
export type CardText = { title?: string; action?: string; desc?: string; mechanic?: string }
export type CourseActivities = {
  id: string
  title: string
  forge: Activity[]
  pattern: Activity[]
  pillars: MatchPack
  rope: MatchPack
  diagnosis: Decision[]
  council: Decision[]
  cards?: Partial<Record<'forge' | 'pattern' | 'pillars' | 'rope' | 'diagnosis' | 'council', CardText>>
}
export function validCourseActivities(p: CourseActivities) {
  return (
    !!p.id &&
    !!p.title &&
    p.forge.length > 0 &&
    p.pattern.length > 0 &&
    p.diagnosis.length > 0 &&
    p.council.length > 0 &&
    [...p.forge, ...p.pattern].every(a => a.course === p.id && validateActivity(a)) &&
    [p.pillars, p.rope].every(a => a.course === p.id && validPack(a)) &&
    [...p.diagnosis, ...p.council].every(a => a.course === p.id && validDecision(a))
  )
}
export function courseRegistry(packs: readonly CourseActivities[]) {
  const map = new Map<string, CourseActivities>()
  for (const p of packs) {
    if (!validCourseActivities(p) || map.has(p.id)) throw Error('Invalid or duplicate course pack: ' + p.id)
    map.set(p.id, p)
  }
  return map
}

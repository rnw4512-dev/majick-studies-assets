import type {CourseActivities} from './course-activities'
import type {WorkspaceState} from '../workspace'
export const workshopIds=['forge','pattern','pillars','rope','diagnosis','council'] as const
export type WorkshopId=typeof workshopIds[number]
export const workshopTitles:Record<WorkshopId,string>={forge:"The Alchemist's Forge",pattern:'The Pattern Sanctum',pillars:'The Pillars Chamber',rope:'The Knowledge Weaver',diagnosis:'The Learning Oracle',council:'The Intervention Council'}
export function workshopMastery(pack:CourseActivities,progress:WorkspaceState['progress']){
 const latest=new Map<string,boolean>()
 const raw=progress.manipulativePracticeV1
 if(Array.isArray(raw))for(const h of raw)if(h&&typeof h==='object'&&!Array.isArray(h)&&typeof h.id==='string'&&typeof h.correct==='boolean')latest.set(h.id,h.correct)
 return workshopIds.map(id=>{
  const source=pack[id]
  const ids=[...new Set(Array.isArray(source)?source.map(a=>a.id):source.items.map(a=>source.id+':'+a.id))]
  const attempted=ids.filter(i=>latest.has(i)).length,correct=ids.filter(i=>latest.get(i)===true).length,missed=attempted-correct,total=ids.length
  return {id,title:workshopTitles[id],attempted,correct,missed,total,unseen:total-attempted,accuracy:attempted?Math.round(correct/attempted*100):null,coverage:total?Math.round(attempted/total*100):0}
 })
}
export function nextWorkshop(pack:CourseActivities,progress:WorkspaceState['progress']){
 const rows=workshopMastery(pack,progress)
 return rows.filter(r=>r.missed>0||r.unseen>0).sort((a,b)=>Number(b.missed>0)-Number(a.missed>0)||(a.accuracy??0)-(b.accuracy??0)||a.coverage-b.coverage)[0]
}

import {affectionBonus} from './alchemy'
import { guardianPresentation, normalizeGuardianIdentities, resolveGuardianType } from './guardian-identity'
import type { Json, JsonObject, WorkspaceState } from './workspace'
export const object = (v: Json | undefined): JsonObject => v && typeof v === 'object' && !Array.isArray(v) ? v : {}
const identities: Record<string,string> = {luna:'velora',ember:'cascade',nova:'solstice',mallow:'aurelia',velora:'velora',cascade:'cascade',solstice:'solstice',aurelia:'aurelia',vesper:'vesper',briar:'briar',prism:'prism',rook:'rook',zephyr:'zephyr',solara:'solara'}
export const stages = ['New Bond','Apprentice','Guardian','Ascendant','Celestial'] as const
export function guardianView(id:string, raw:Json){
 const p=object(raw), f=object(p.familiar)
 const presentation=guardianPresentation(id,p), canon=presentation.canon
 const saved=stages.findIndex(s=>s.toLowerCase()===String(f.seenStage??'').toLowerCase())
 const xp=amount(p.studyXP)
 const level=typeof p.studyXP==='number' ? Math.min(50,1+Math.floor(xp/40)) : typeof p.level==='number'&&p.level>=1 ? Math.min(50,Math.floor(p.level)) : undefined
 const levelProgress=level===50?40:xp%40
 const derived=level===undefined?-1:level>=12?4:level>=8?3:level>=5?2:level>=3?1:0
 const stage=stages[Math.max(saved,derived)] 
 const slug=stage?.toLowerCase().replaceAll(' ','-')
 return {id,...presentation,stage,slug,level,levelProgress,bond:Number(p.bond??0),xp:Number(p.studyXP??0),accessory:typeof p.accessory==='string'?p.accessory:'',memories:Array.isArray(f.memories)?f.memories.map(object):[],motion:!!canon&&['velora','cascade','solstice','aurelia'].includes(canon)&&!!slug}
}
export function activeGuardian(state:WorkspaceState){
 const old=object(object(object(state.extensions.legacyImportV1).fields).legacy)
 const id=String(state.sanctuary.activeGuardianId??old.activePetId??'')
 return Object.hasOwn(state.guardians,id)?id:Object.keys(state.guardians)[0]
}
export function focusEgg(state:WorkspaceState){
 const account=object(object(object(state.extensions.legacyImportV1).fields).majickAccount)
 const id=String(state.sanctuary.focusEggId??object(account.guardianIncubator).focusEggId??'')
 return Object.hasOwn(state.eggs,id)?id:Object.keys(state.eggs)[0]
}
export function selectGuardian(state:WorkspaceState,id:string){if(!Object.hasOwn(state.guardians,id))throw Error('Unknown Guardian');state.sanctuary.activeGuardianId=id}
export function selectEgg(state:WorkspaceState,id:string){if(!Object.hasOwn(state.eggs,id))throw Error('Unknown egg');state.sanctuary.focusEggId=id}

const amount = (v: Json | undefined) => typeof v==='number' && Number.isFinite(v) ? Math.max(0,v) : 0
export function eggReady(raw:Json){const e=object(raw);return amount(e.goal)>0&&amount(e.progress)>=amount(e.goal)}
// Called only inside the existing first-correct receipt transaction.
export function growFromStudy(state:WorkspaceState,hard:boolean){
 const active=activeGuardian(state)
 const messages:string[]=[]
 for(const [id,raw] of Object.entries(state.guardians)){
  const p=object(raw);if(!Object.keys(p).length)continue
  const gain=id===active?(hard?15:10):(hard?5:3)
  p.studyXP=amount(p.studyXP)+gain
  p.totalStudyXP=Math.max(amount(p.totalStudyXP),amount(p.studyXP))
  const bond=id===active?(hard?4:3):1
  p.bond=amount(p.bond)+bond
  p.lastGain=gain
  if(id===active)messages.push(guardianPresentation(id,p).name+' +'+gain+' study XP · +'+bond+' bond')
 }
 const id=focusEgg(state)
 if(id){const e=object(state.eggs[id]),goal=amount(e.goal),before=amount(e.progress)
  if(goal>before&&goal>0){e.progress=Math.min(goal,before+(hard?3:2));messages.push('+'+(amount(e.progress)-before)+' moonlight'+(eggReady(e)?' · Egg ready to reveal!':''))}
 }
 state.sanctuary.lastStudyGrowth=messages
}
export function hatchGuardian(state:WorkspaceState,id:string){
 const raw=state.eggs[id];if(!raw||!eggReady(raw))throw Error('This egg is not ready.')
 const egg=object(raw),type=resolveGuardianType(egg),canon=identities[type??'']
 if(!type||!canon)throw Error('Approved Guardian identity is unavailable.')
 const completed=object(state.sanctuary.completedHatches)
 const prior=object(object(object(object(state.extensions.legacyImportV1).fields).majickAccount).guardianIncubator)
 if(Object.hasOwn(completed,id)||Object.hasOwn(object(prior.completed),id)||Object.values(state.guardians).some(p=>object(p).sourceEggId===id))throw Error('This egg already has a Guardian.')
 const petId='hatch:'+id
 if(Object.hasOwn(state.guardians,petId))throw Error('Guardian ID already exists.')
 normalizeGuardianIdentities(state)
 state.guardians[petId]={id:petId,type,name:canon[0].toUpperCase()+canon.slice(1),level:1,bond:0,studyXP:0,totalStudyXP:0,hatched:true,sourceEggId:id,familiar:{seenStage:'New Bond'}}
 normalizeGuardianIdentities(state)
 completed[id]=petId;state.sanctuary.completedHatches=completed
 delete state.eggs[id];state.sanctuary.focusEggId=Object.keys(state.eggs)[0]??null
 selectGuardian(state,petId)
}
export function careAffection(state:WorkspaceState,id:string,now:number){
 if(!Object.hasOwn(state.guardians,id)||!Number.isFinite(now))throw Error('Unknown Guardian or invalid time.')
 const p=object(state.guardians[id]),all=object(state.sanctuary.care),care=object(all[id])
 const legacyAccount=object(object(object(state.extensions.legacyImportV1).fields).majickAccount)
 const old=object(object(object(legacyAccount.guardianCare).guardians)[id])
 const until=Math.max(amount(care.affectionCooldownUntil),amount(old.affectionCooldownUntil))
 const ready=now>=until
 care.affection=Math.min(100,amount(care.affection??old.affection??82)+(ready?28:5))
 if(ready){p.bond=amount(p.bond)+4+affectionBonus(state,new Date(now));care.affectionCooldownUntil=now+600000}
 all[id]=care;state.sanctuary.care=all
}

// First independent miss only; caller owns the persistent receipt and transaction.
export function growFromEffort(state:WorkspaceState){
 const active=activeGuardian(state),messages:string[]=[]
 for(const [id,raw] of Object.entries(state.guardians)){
  const p=object(raw);if(!Object.keys(p).length)continue
  const gain=id===active?3:1
  p.studyXP=amount(p.studyXP)+gain
  p.totalStudyXP=Math.max(amount(p.totalStudyXP),amount(p.studyXP))
  if(id===active){p.bond=amount(p.bond)+1;messages.push(guardianPresentation(id,p).name+' +3 study XP · +1 bond for effort. Review the explanation and try again.')}
  p.lastGain=gain
 }
 state.sanctuary.lastStudyGrowth=messages
}

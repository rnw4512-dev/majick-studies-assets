import type { Json, JsonObject, WorkspaceState } from './workspace'
export const object = (v: Json | undefined): JsonObject => v && typeof v === 'object' && !Array.isArray(v) ? v : {}
const identities: Record<string,string> = {luna:'velora',ember:'cascade',nova:'solstice',mallow:'aurelia',velora:'velora',cascade:'cascade',solstice:'solstice',aurelia:'aurelia',vesper:'vesper',briar:'briar',prism:'prism',rook:'rook',zephyr:'zephyr',solara:'solara'}
export const stages = ['New Bond','Apprentice','Guardian','Ascendant','Celestial'] as const
export function guardianView(id:string, raw:Json){
 const p=object(raw), f=object(p.familiar)
 const canon=identities[String(p.type??p.guardianType??'').toLowerCase()]
 const saved=stages.findIndex(s=>s.toLowerCase()===String(f.seenStage??'').toLowerCase())
 const level=typeof p.level==='number'&&p.level>=1?p.level:undefined
 const derived=level===undefined?-1:level>=12?4:level>=8?3:level>=5?2:level>=3?1:0
 const stage=stages[Math.max(saved,derived)] 
 const slug=stage?.toLowerCase().replaceAll(' ','-')
 return {id,name:String(p.name??id),canon,stage,slug,bond:Number(p.bond??0),xp:Number(p.studyXP??0),accessory:typeof p.accessory==='string'?p.accessory:'',memories:Array.isArray(f.memories)?f.memories.map(object):[],motion:!!canon&&['velora','cascade','solstice','aurelia'].includes(canon)&&!!slug}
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

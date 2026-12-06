import catalog from './vault-catalog.json' with {type:'json'}
import type {WorkspaceState,JsonObject,Json} from './workspace'
import {guardianPresentation} from './guardian-identity'
export type TreasureKind='furniture'|'decor'|'toy'|'accessory'
export type Rarity='common'|'enchanted'|'rare'|'arcane'|'celestial'
export type Treasure={id:string;name:string;kind:TreasureKind;rarity:Rarity;collection:string;image:string;source:string;blob:string;sha256?:string}
export const treasures=catalog as Treasure[]
export const treasureById=new Map(treasures.map(t=>[t.id,t]))
export const treasurePrices:Record<Rarity,number>={common:3,enchanted:6,rare:10,arcane:18,celestial:30}
export const palettes={amethyst:'#b79ad9',forest:'#679c76',ruby:'#c45b75',sapphire:'#6199d4',teal:'#56b4b0',amber:'#dba76a',rose:'#e7a9c9',moonlight:'#bbc5e2'} as const
export const slots=['A','B','C','D'] as const
export type Slot=typeof slots[number]
export type ColorChoice={mode:'original'}|{mode:'guardian';guardianId:string;color:string;hue:number}|{mode:'custom';color:string}
export type OwnedItem={color:ColorChoice}
type LedgerRow={at:string;kind:string;itemId:string;amount:number}
export type Vault={schemaVersion:1;ingredients:Record<string,number>;potions:Record<string,number>;effects:{auras:JsonObject;timers:JsonObject};ledger:LedgerRow[];owned:Record<string,OwnedItem>;placed:Partial<Record<Slot,string>>;equipped:Record<string,string>}
const blank=():Vault=>({schemaVersion:1,ingredients:{},potions:{},effects:{auras:{},timers:{}},ledger:[],owned:{},placed:{},equipped:{}})
const isObject=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)
function obj(x:unknown):JsonObject{return isObject(x)?x as JsonObject:{}}
export function vaultFrom(s:WorkspaceState):Vault{
 const v=s.inventory.vaultV1;if(v===undefined)return blank()
 if(!isObject(v)||v.schemaVersion!==1)throw Error('Unsupported Vault inventory version')
 return {...blank(),...v} as unknown as Vault
}
function save(s:WorkspaceState,v:Vault){s.inventory.vaultV1=v as unknown as JsonObject}
function opKey(id:string){if(!/^[a-z0-9:-]{1,180}$/i.test(id))throw Error('Invalid Vault operation');return 'vault:op:'+id}
function transact(s:WorkspaceState,op:string,kind:string,id:string,amount:number,edit:(v:Vault)=>void){
 const key=opKey(op);if(s.rewards.receipts[key])return false
 const v=structuredClone(vaultFrom(s));edit(v)
 v.ledger=[...v.ledger,{at:new Date().toISOString(),kind,itemId:id,amount}].slice(-200)
 save(s,v);s.rewards.receipts[key]=true;return true
}
export function treasurePrice(id:string){const t=treasureById.get(id);if(!t)throw Error('Unknown treasure');return treasurePrices[t.rarity]}
export function purchaseTreasure(s:WorkspaceState,id:string,op:string){
 const price=treasurePrice(id)
 return transact(s,op,'purchase',id,-price,v=>{if(Object.hasOwn(v.owned,id))throw Error('Already owned');if(s.rewards.crystals<price)throw Error('Need '+(price-s.rewards.crystals)+' more Moon Crystals');v.owned[id]={color:{mode:'original'}};s.rewards.crystals-=price})
}
export function matchGuardianColor(s:WorkspaceState,id:string):ColorChoice{
 if(!Object.hasOwn(s.guardians,id))throw Error('Choose an owned Guardian')
 const p=guardianPresentation(id,obj(s.guardians[id]));return {mode:'guardian',guardianId:id,color:p.accent,hue:p.hue}
}
export function colorTreasure(s:WorkspaceState,id:string,choice:ColorChoice,op:string){
 return transact(s,op,'recolor',id,0,v=>{if(!Object.hasOwn(v.owned,id))throw Error('Treasure not owned')
 let saved:ColorChoice
 if(choice.mode==='original')saved={mode:'original'}
 else if(choice.mode==='guardian')saved=matchGuardianColor(s,choice.guardianId)
 else if(choice.mode==='custom'&&/^#[0-9a-f]{6}$/i.test(choice.color))saved={mode:'custom',color:choice.color.toLowerCase()}
 else throw Error('Invalid treasure color')
 v.owned[id]={...v.owned[id],color:saved}
 })
}
export function equipTreasure(s:WorkspaceState,guardianId:string,id:string|null,op:string){
 return transact(s,op,'equip',id??guardianId,0,v=>{if(!Object.hasOwn(s.guardians,guardianId))throw Error('Unknown Guardian')
 if(id===null){delete v.equipped[guardianId];return}
 if(treasureById.get(id)?.kind!=='accessory'||!Object.hasOwn(v.owned,id))throw Error('Choose an owned accessory')
 for(const [other,item] of Object.entries(v.equipped))if(item===id)delete v.equipped[other]
 v.equipped[guardianId]=id
 })
}
export function placeTreasure(s:WorkspaceState,slot:Slot,id:string|null,op:string){
 return transact(s,op,'place',id??slot,0,v=>{if(!slots.includes(slot))throw Error('Unknown room slot')
 if(id===null){delete v.placed[slot];return}
 const t=treasureById.get(id);if(!t||t.kind==='accessory'||!Object.hasOwn(v.owned,id))throw Error('Choose an owned placeable treasure')
 for(const k of slots)if(v.placed[k]===id)delete v.placed[k]
 v.placed[slot]=id
 })
}
export const originalColor:ColorChoice={mode:'original'}
export function treasureColor(s:WorkspaceState,id:string){return vaultFrom(s).owned[id]?.color??originalColor}

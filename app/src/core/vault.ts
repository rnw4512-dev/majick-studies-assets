import catalog from './vault-catalog.json' with {type:'json'}
import type {WorkspaceState,JsonObject,Json} from './workspace'
import {ingredientById,have,readVault,localDay} from './alchemy'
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
type LedgerRow={at:string;kind:string;id:string;amount:number}
export type Vault={schemaVersion:1;ingredients:Record<string,number>;potions:Record<string,number>;effects:{auras:JsonObject;timers:JsonObject;caps?:JsonObject};ledger:LedgerRow[];owned:Record<string,OwnedItem>;placed:Partial<Record<Slot,string>>;equipped:Record<string,string>}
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
 v.ledger=[...v.ledger,{at:new Date().toISOString(),kind,id,amount}].slice(-200)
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

export const ingredientPrices:Record<Rarity,number>={common:2,enchanted:4,rare:6,arcane:9,celestial:14}
export function ingredientPrice(id:string){const ing=ingredientById.get(id);if(!ing)throw Error('Unknown ingredient');return ingredientPrices[ing.rarity]}
export function purchaseIngredient(s:WorkspaceState,id:string,qty:number,op:string){
 if(!Number.isSafeInteger(qty)||qty<1||qty>99)throw Error('Choose 1–99 ingredients')
 const cost=ingredientPrice(id)*qty
 return transact(s,op,'ingredient-purchase',id,-cost,v=>{if(s.rewards.crystals<cost)throw Error('Need '+(cost-s.rewards.crystals)+' more Moon Crystals');v.ingredients[id]=have(readVault(s),id)+qty;s.rewards.crystals-=cost})
}
export function luckCount(v:Vault,key:string){const n=v.effects.timers[key];return typeof n==='number'&&Number.isSafeInteger(n)&&n>0?n:0}
function useLuck(v:Vault,key:string){const n=luckCount(v,key);if(!n)return false;v.effects.timers[key]=n-1;return true}
function earn(s:WorkspaceState,key:string,kind:string,id:string,base:number,boost?:string){
 if(s.rewards.receipts[key])return 0
 const v=structuredClone(vaultFrom(s)),bonus=boost&&useLuck(v,boost)?(boost==='fortune'?base:1):0,amount=base+bonus
 s.rewards.crystals+=amount;s.rewards.receipts[key]=true
 v.ledger=[...v.ledger,{at:new Date().toISOString(),kind,id,amount}].slice(-200);save(s,v);return amount
}
export function earnSealCrystals(s:WorkspaceState,id:string){return earn(s,'vault:seal:'+id,'seal-crystals',id,5)}
export function earnRepairCrystals(s:WorkspaceState,id:string){return earn(s,'vault:repair:'+id,'repair-crystals',id,1,'mending')}
export function recordDailyAnswer(s:WorkspaceState,now=Date.now()){
 const day=localDay(now),receipt='vault:daily:'+day;if(s.rewards.receipts[receipt])return 0
 const progress=obj(s.progress.vaultDailyV1),prior=progress.day===day&&typeof progress.count==='number'?progress.count:0,n=Math.min(5,prior+1)
 s.progress.vaultDailyV1={day,count:n}
 return n===5?earn(s,receipt,'daily-crystals',day,2,'fortune'):0
}
// Original legacy rarity weights, normalized over currently unowned treasures.
export const chestWeights:Record<Rarity,number>={common:54,enchanted:26,rare:13,arcane:6,celestial:1}
export function chestOdds(s:WorkspaceState){
 const v=vaultFrom(s),available=treasures.filter(t=>!Object.hasOwn(v.owned,t.id))
 const rows=(Object.keys(chestWeights) as Rarity[]).filter(r=>available.some(t=>t.rarity===r)).map(r=>({rarity:r,weight:chestWeights[r]*(luckCount(v,'wishclover')&&['arcane','celestial'].includes(r)?2:1)}))
 const total=rows.reduce((n,r)=>n+r.weight,0);return rows.map(r=>({rarity:r.rarity,probability:r.weight/total}))
}
export function openTreasureChest(s:WorkspaceState,op:string,roll:number,pick:number){
 const key=opKey(op);if(s.rewards.receipts[key])return undefined
 if(!Number.isFinite(roll)||roll<0||roll>=1||!Number.isFinite(pick)||pick<0||pick>=1)throw Error('Invalid chest draw')
 if(s.rewards.chests<1)throw Error('No earned treasure chest available')
 const odds=chestOdds(s);if(!odds.length)throw Error('All treasures already owned')
 let cumulative=0;const rarity=(odds.find(row=>(cumulative+=row.probability)>roll)??odds[odds.length-1]).rarity
 const available=treasures.filter(t=>t.rarity===rarity&&!Object.hasOwn(vaultFrom(s).owned,t.id)),t=available[Math.floor(pick*available.length)]
 transact(s,op,'chest',t.id,1,v=>{v.owned[t.id]={color:originalColor};useLuck(v,'wishclover');s.rewards.chests--});return t
}

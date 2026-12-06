import type {WorkspaceState,JsonObject} from './workspace'
import {ingredientById,potionById,starterKit} from './alchemy-catalog'
export type Aura={id:string;color:string;until:string}
export type Alchemy={schemaVersion:1;ingredients:Record<string,number>;potions:Record<string,number>;effects:{auras:Record<string,Aura>;timers:Record<string,number|string>};ledger:{at:string;kind:string;itemId:string;amount:number}[]}
const blank=():Alchemy=>({schemaVersion:1,ingredients:{},potions:{},effects:{auras:{},timers:{}},ledger:[]})
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)
export function alchemy(s:WorkspaceState):Alchemy{const v=s.inventory.vaultV1;return object(v)&&v.schemaVersion===1?{...blank(),...v,effects:{...blank().effects,...(object(v.effects)?v.effects:{})}} as unknown as Alchemy:blank()}
function save(s:WorkspaceState,a:Alchemy){s.inventory.vaultV1=a as unknown as JsonObject}
export const count=(map:Record<string,number>,id:string)=>Number.isSafeInteger(map[id])&&map[id]>=0?map[id]:0
export const localDay=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
function log(a:Alchemy,kind:string,itemId:string,amount:number,now=new Date()){a.ledger=[...a.ledger,{at:now.toISOString(),kind,itemId,amount}].slice(-200)}
function receipt(s:WorkspaceState,opId:string){if(!/^[a-zA-Z0-9:-]{1,180}$/.test(opId))throw Error('Invalid alchemy operation');return 'vault:op:'+opId}
export function claimKit(s:WorkspaceState){if(s.rewards.receipts['vault:alchemy-kit:v1'])return;const a=alchemy(s);for(const [id,n] of Object.entries(starterKit)){a.ingredients[id]=count(a.ingredients,id)+n;log(a,'kit',id,n)}save(s,a);s.rewards.receipts['vault:alchemy-kit:v1']=true}
export function gatherIngredient(s:WorkspaceState,id:string,opId:string){if(!ingredientById.has(id))throw Error('Unknown ingredient');const key=receipt(s,opId);if(s.rewards.receipts[key])return;const a=alchemy(s);a.ingredients[id]=count(a.ingredients,id)+1;log(a,'gather',id,1);save(s,a);s.rewards.receipts[key]=true}
export function brewPotion(s:WorkspaceState,id:string,opId:string){const p=potionById.get(id),key=receipt(s,opId);if(!p)throw Error('Unknown recipe');if(s.rewards.receipts[key])return;const a=alchemy(s);for(const [i,n] of Object.entries(p.cost))if(count(a.ingredients,i)<n)throw Error('Missing '+i);for(const [i,n] of Object.entries(p.cost))a.ingredients[i]-=n;a.potions[id]=count(a.potions,id)+1;log(a,'brew',id,1);save(s,a);s.rewards.receipts[key]=true}
export function timer(s:WorkspaceState,id:string){const n=alchemy(s).effects.timers[id];return typeof n==='number'&&n>0?n:0}
export function takeTimer(s:WorkspaceState,id:string){const a=alchemy(s),n=timer(s,id);if(!n)return false;a.effects.timers[id]=n-1;save(s,a);return true}
export function activeAura(s:WorkspaceState,id:string,now=Date.now()){const a=alchemy(s).effects.auras[id];return a&&Date.parse(a.until)>now?a:undefined}
export function usePotion(s:WorkspaceState,id:string,opId:string,target?:string,now=new Date()){const p=potionById.get(id),key=receipt(s,opId);if(!p)throw Error('Unknown potion');if(s.rewards.receipts[key])return;const a=alchemy(s),t=a.effects.timers,day=localDay(now);if(!count(a.potions,id))throw Error('No potion available');if(p.group==='Luck')throw Error('Activates when the Vault Market opens');if(['clarity-potion','crystal-sight-potion','recall-draught','echo-draught','truthseer-tincture'].includes(id))throw Error('Use this potion in its eligible learning activity.');
 const guardian=target&&Object.hasOwn(s.guardians,target)?s.guardians[target]:undefined
 const pet=object(guardian)?guardian:undefined
 const needPet=()=>{if(!pet||!target)throw Error('Choose an owned Guardian');return pet}
 const bond=(g:Record<string,unknown>,n:number)=>{g.bond=(typeof g.bond==='number'?g.bond:0)+n}
 const cap=(k:string)=>{if(t[k]===day)throw Error('Daily limit reached');t[k]=day}
 const queue=(k:string,n:number)=>{if(timer(s,k))throw Error('Finish the active potion first');t[k]=n}
 if(p.group==='Auras'||p.group==='Celestial'){needPet();if(id==='celestial-ambrosia'){cap('bond:'+target);bond(pet!,5)}if(id==='phoenix-draught')queue('phoenix',1);a.effects.auras[target!]={id,color:p.color,until:new Date(now.getTime()+(id==='celestial-ambrosia'?7:1)*86400000).toISOString()}}
 else switch(id){
 case 'hearthroot-tonic':needPet();cap('bond:'+target);bond(pet!,5);break
 case 'guardians-feast':if(!Object.keys(s.guardians).length)throw Error('No Guardians yet');cap('feast');for(const g of Object.values(s.guardians))if(object(g))bond(g,3);break
 case 'affection-philter':cap('affection-day');t.affection=day;break
 case 'moonmilk-elixir':{const e=target&&Object.hasOwn(s.eggs,target)?s.eggs[target]:undefined;if(!object(e)||typeof e.goal!=='number'||typeof e.progress!=='number'||e.progress>=e.goal)throw Error('Focus an incubating egg');cap('moonmilk');e.progress=Math.min(e.goal,e.progress+3);break}
 case 'moonfocus-elixir':needPet();queue('moonfocus',5);break
 case 'starlight-tonic':case 'nest-warmth':{if(!Object.values(s.eggs).some(e=>object(e)&&typeof e.goal==='number'&&typeof e.progress==='number'&&e.progress<e.goal))throw Error('Focus an incubating egg');queue(id==='starlight-tonic'?'starlight':'nest-warmth',3);break}
 case 'hourglass-tonic':queue('hourglass',1);break
 case 'warding-elixir':queue('warding',1);break
 case 'swiftwing-brew':queue('swiftwing',1);break
 default:throw Error('Use this potion in its eligible activity.')
 }
 a.potions[id]--;log(a,'use',id,-1,now);save(s,a);s.rewards.receipts[key]=true
}
export function consumeActivityPotion(s:WorkspaceState,id:string,opId:string){const a=alchemy(s),key=receipt(s,opId);if(s.rewards.receipts[key])return false;if(!count(a.potions,id))throw Error('No potion available');a.potions[id]--;log(a,'use',id,-1);save(s,a);s.rewards.receipts[key]=true;return true}
export function affectionBonus(s:WorkspaceState,now:Date){const a=alchemy(s);if(a.effects.timers.affection!==localDay(now))return 0;delete a.effects.timers.affection;save(s,a);return 4}

export function applyCorrectPotions(s:WorkspaceState,active:string|undefined,egg:string|undefined,bondGain:number,first:boolean){
 const a=alchemy(s),t=a.effects.timers
 let changed=false
 if(active&&timer(s,'moonfocus')){const g=s.guardians[active];if(object(g)){const bonus=Math.ceil(bondGain*.25);g.bond=Number(g.bond??0)+bonus;t.moonfocus=timer(s,'moonfocus')-1;changed=true}}
 if(egg){const e=s.eggs[egg];if(object(e)&&typeof e.goal==='number'&&typeof e.progress==='number'&&e.progress<e.goal){for(const key of ['starlight','nest-warmth'])if((key!=='nest-warmth'||first)&&timer(s,key)&&e.progress<e.goal){e.progress=Math.min(e.goal,e.progress+1);t[key]=timer(s,key)-1;changed=true}}}
 if(changed)save(s,a)
}

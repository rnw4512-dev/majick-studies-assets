// Legacy sources: current-site/fragment-earnings.js and reward-core.js.
import {object} from './sanctuary'
import {guardianSeed,resolveGuardianType} from './guardian-identity'
import type {WorkspaceState} from './workspace'
export const FRAGMENT_STEP=5,EGG_COST=10,EGG_GOAL=28
const species=['luna','ember','nova','mallow','vesper','briar','zephyr','prism','rook','solara'] as const
function importedRemainder(s:WorkspaceState){
 const legacy=object(object(s.extensions.legacyImportV1).auxiliary)
 const row=object(object(legacy['majick-fragment-study-evidence-v1']).D669)
 return Object.keys(object(row.questions)).length%FRAGMENT_STEP
}
export function fragmentProgress(s:WorkspaceState){
 const row=object(s.progress.eggFragmentStudyV1),count=row.pending
 return typeof count==='number'&&Number.isInteger(count)&&count>=0&&count<FRAGMENT_STEP?count:importedRemainder(s)
}
// Keep historical lifetime receipts and count daily receipts in the same prefix.
export const CHEST_STEP=10
export function qualifyingAnswerCount(s:WorkspaceState){
 return Object.keys(s.rewards.receipts).filter(k=>k.startsWith('d669:fragment-evidence:')).length
}
export function rewardDay(now=Date.now()){
 const d=new Date(now)
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
}
export function dailyFragmentReceipt(id:string,now=Date.now()){
 return 'd669:fragment-evidence:day:'+rewardDay(now)+':'+id
}
export function awardStudyFragment(s:WorkspaceState,id:string,now=Date.now()){
 const receipt=dailyFragmentReceipt(id,now)
 if(!id||!Number.isFinite(now)||s.rewards.receipts[receipt])return 0
 s.rewards.receipts[receipt]=true
 const count=fragmentProgress(s)+1
 s.progress.eggFragmentStudyV1={...object(s.progress.eggFragmentStudyV1),pending:count%FRAGMENT_STEP}
 if(count===FRAGMENT_STEP){s.rewards.fragments++;return 1}
 return 0
}
export function availableEggTypes(s:WorkspaceState){
 const owned=new Set(Object.values(s.guardians).map(p=>resolveGuardianType(object(p))))
 const incubating=new Set(Object.values(s.eggs).map(p=>resolveGuardianType(object(p))))
 const available=species.filter(t=>!incubating.has(t)),fresh=available.filter(t=>!owned.has(t))
 return fresh.length?fresh:available
}
export function conjureEgg(s:WorkspaceState,key:string,now=Date.now()){
 if(!key||!Number.isFinite(now))throw Error('Invalid egg bond request.')
 const receipt='egg:conjure:'+key,id='earned:'+key
 if(s.rewards.receipts[receipt])return id
 if(s.rewards.fragments<EGG_COST)throw Error('Ten fragments are required.')
 const available=availableEggTypes(s)
 if(!available.length)throw Error('All species have an incubating egg. Reveal one first.')
 if(Object.hasOwn(s.eggs,id)||Object.hasOwn(object(s.sanctuary.completedHatches),id)||Object.values(s.guardians).some(p=>object(p).sourceEggId===id))throw Error('Egg bond already exists.')
 const pick=(a:readonly string[],salt:string)=>a[guardianSeed(key+'|'+salt)%a.length]
 const type=available[guardianSeed(key)%available.length]
 s.eggs[id]={id,type,progress:0,goal:EGG_GOAL,source:'celestial-fragments',createdAt:now,mystery:{color:pick(['amethyst','moon-silver','rose-gold','deep teal','midnight blue','sunrise amber'],'c'),aura:pick(['starlight mist','flickering runes','soft lunar fire','tiny orbiting stars','aurora shimmer'],'a'),pattern:pick(['constellation speckles','crescent bands','crystal veining','rune spirals','comet streaks'],'p'),constellationMark:pick(['The Lantern','The Scholar','The Wanderer','The Crown','The Twin Moons'],'m')}}
 s.rewards.fragments-=EGG_COST;s.rewards.receipts[receipt]=true;s.sanctuary.focusEggId=id
 return id
}

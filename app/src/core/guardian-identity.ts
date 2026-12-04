// Port of the frozen current-site/guardian-registry.js. Art is never modified.
import type {Json,JsonObject,WorkspaceState} from './workspace'
const GUARDIANS={
  luna:{type:'luna',canon:'velora',name:'Velora',species:'Moon Cat',role:'Focus Keeper',personality:'calm, observant, affectionate',accent:'#b79ad9',icon:'☾',favoriteItem:'velvet-moon-cushion',favoriteLabel:'Velvet Moon Cushion',hasProtectedMotion:true},
  ember:{type:'ember',canon:'cascade',name:'Cascade',species:'Pocket Dragon',role:'Persistence Keeper',personality:'bold, playful, stubbornly loyal',accent:'#e78c72',icon:'◇',favoriteItem:'rune-puzzle',favoriteLabel:'Rune Puzzle',hasProtectedMotion:true},
  nova:{type:'nova',canon:'solstice',name:'Solstice',species:'Star Fox',role:'Discovery Keeper',personality:'curious, quick, adventurous',accent:'#6fc7df',icon:'✦',favoriteItem:'comet-ball',favoriteLabel:'Comet Ball',hasProtectedMotion:true},
  mallow:{type:'mallow',canon:'aurelia',name:'Aurelia',species:'Winged Bunny',role:'Comfort Keeper',personality:'gentle, social, nurturing',accent:'#e7a9c9',icon:'♡',favoriteItem:'moonflower-plush',favoriteLabel:'Moonflower Plush',hasProtectedMotion:true},
  vesper:{type:'vesper',canon:'vesper',name:'Vesper',species:'Starlight Owl',role:'Insight Keeper',personality:'thoughtful, watchful, quietly magical',accent:'#8e70d6',icon:'✧',favoriteItem:'celestial-feather-wand',favoriteLabel:'Celestial Feather Wand',hasProtectedMotion:false},
  briar:{type:'briar',canon:'briar',name:'Briar',species:'Moonlit Fawn',role:'Curiosity Keeper',personality:'gentle, inquisitive, woodland-brave',accent:'#86b88d',icon:'❀',favoriteItem:'moonvine-plush',favoriteLabel:'Moonvine Plush',hasProtectedMotion:false},
  zephyr:{type:'zephyr',canon:'zephyr',name:'Zephyr',species:'Cloud Ferret',role:'Momentum Keeper',personality:'energetic, mischievous, encouraging',accent:'#9fb7ee',icon:'🔔',favoriteItem:'ribbon-comet',favoriteLabel:'Ribbon Comet Toy',hasProtectedMotion:false},
  prism:{type:'prism',canon:'prism',name:'Prism',species:'Crystal Axolotl',role:'Imagination Keeper',personality:'dreamy, inventive, fascinated by light',accent:'#8fd8d4',icon:'◇',favoriteItem:'crystal-bubble-orb',favoriteLabel:'Crystal Bubble Orb',hasProtectedMotion:false},
  rook:{type:'rook',canon:'rook',name:'Rook',species:'Twilight Raven',role:'Strategy Keeper',personality:'clever, deliberate, slightly dramatic',accent:'#52668f',icon:'🪶',favoriteItem:'strategy-rune-tokens',favoriteLabel:'Strategy Rune Tokens',hasProtectedMotion:false},
  solara:{type:'solara',canon:'solara',name:'Solara',species:'Sunrise Hedgehog',role:'Courage Keeper',personality:'warm, fearless, optimistic',accent:'#efa06f',icon:'☀',favoriteItem:'sunburst-ball',favoriteLabel:'Sunburst Ball',hasProtectedMotion:false}
};

const VARIANTS={
  luna:{
    names:['Velora','Nyelle','Selene','Elowen','Mira'],
    accents:['#b79ad9','#8eb7e8','#d59ed8','#9fcbb8','#cab0ef'],
    personalities:['calm, observant, affectionate','mischievous, curious, cuddly','quiet, dreamy, deeply loyal','gentle, clever, routine-loving','boldly affectionate, playful, moon-chasing']
  },
  ember:{
    names:['Cascade','Cinder','Pyra','Saffron','Brim'],
    accents:['#e78c72','#d96d62','#f0a85f','#c86f8d','#d4a45a'],
    personalities:['bold, playful, stubbornly loyal','fiery, competitive, secretly soft','fearless, excitable, praise-loving','clever, dramatic, puzzle-obsessed','steady, protective, determined']
  },
  nova:{
    names:['Solstice','Astra','Comet','Lyric','Novae'],
    accents:['#6fc7df','#7fa6eb','#8bd5c1','#b79ce8','#69b9d9'],
    personalities:['curious, quick, adventurous','bright, social, discovery-driven','restless, playful, fast-thinking','gentle, imaginative, pattern-loving','independent, alert, stargazing']
  },
  mallow:{
    names:['Aurelia','Pippa','Lumi','Clover','Fable'],
    accents:['#e7a9c9','#f0b5d8','#d6b5ec','#a9cfb7','#e5c08d'],
    personalities:['gentle, social, nurturing','bouncy, affectionate, attention-loving','soft-spoken, dreamy, comforting','cheerful, curious, garden-loving','shy, sweet, unexpectedly brave']
  },
  vesper:{
    names:['Vesper','Noctis','Orla','Miri','Echo'],
    accents:['#8e70d6','#6654ad','#a67ad8','#7f8bd8','#9c6fb8'],
    personalities:['thoughtful, watchful, quietly magical','serious, patient, night-loving','curious, scholarly, talkative','gentle, perceptive, easily fascinated','mysterious, playful, sound-attentive']
  },
  briar:{
    names:['Briar','Fern','Thistle','Willow','Moss'],
    accents:['#86b88d','#6ea47a','#b19b72','#83b6a4','#73986f'],
    personalities:['gentle, inquisitive, woodland-brave','shy, observant, plant-loving','bold, stubborn, protective','calm, social, comfort-seeking','quiet, silly, snack-motivated']
  },
  zephyr:{
    names:['Zephyr','Gale','Nimbus','Skye','Whirl'],
    accents:['#9fb7ee','#85b6d9','#b6a8ed','#83c7d5','#c0a7de'],
    personalities:['energetic, mischievous, encouraging','fast, fearless, game-loving','fluffy, dramatic, nap-then-sprint','bright, social, always exploring','chaotic, affectionate, toy-obsessed']
  },
  prism:{
    names:['Prism','Opal','Glimmer','Luma','Iris'],
    accents:['#8fd8d4','#b6a5e7','#86c7e2','#e1a6cf','#92d0b2'],
    personalities:['dreamy, inventive, fascinated by light','gentle, curious, treasure-loving','bubbly, social, easily delighted','quiet, artistic, reflection-loving','playful, observant, color-obsessed']
  },
  rook:{
    names:['Rook','Corvin','Quill','Onyx','Sable'],
    accents:['#52668f','#4f5878','#6f5f92','#44506e','#745c7d'],
    personalities:['clever, deliberate, slightly dramatic','serious, loyal, tactical','chatty, analytical, object-curious','quiet, intense, lookout-loving','wry, independent, secretly affectionate']
  },
  solara:{
    names:['Solara','Dawn','Marigold','Ray','Sola'],
    accents:['#efa06f','#efb27e','#e7a66c','#f1c06b','#e98c72'],
    personalities:['warm, fearless, optimistic','bright, gentle, morning-loving','social, bold, flower-loving','energetic, encouraging, fearless','cozy, brave, affection-seeking']
  }
};


type Species=keyof typeof GUARDIANS
const clean=(v:unknown)=>String(v??'').trim().toLowerCase().replace(/[^a-z0-9]+/g,'')
const asObject=(v:Json|undefined):JsonObject=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
const types=new Map<string,Species>()
for(const [type,g] of Object.entries(GUARDIANS))for(const v of [type,g.canon,g.species])types.set(clean(v),type as Species)
export function resolveGuardianType(p:JsonObject):Species|undefined{
 for(const v of [p.canonicalType,p.guardianType,p.speciesType,p.canon,p.slug,p.type,p.species,p.name]){const hit=types.get(clean(v));if(hit)return hit}
}
export function guardianSeed(id:string){let h=2166136261;for(let i=0;i<id.length;i++){h^=id.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const str=(v:Json|undefined)=>typeof v==='string'?v.trim():''
function complete(p:JsonObject){
 return typeof p.displayName==='string'&&!!p.displayName&&typeof p.canonicalType==='string'&&typeof p.variantKey==='string'&&typeof p.hue==='number'&&typeof p.accent==='string'&&typeof p.personality==='string'&&typeof p.individualitySeed==='number'
}
function custom(p:JsonObject,type:Species){
 const g=GUARDIANS[type], name=str(p.individualName)||str(p.customName)||str(p.name)
 return name&&![type,g.name,g.canon,g.species].map(clean).includes(clean(name))?name:''
}
function roman(n:number){if(n>3999)return String(n);let s='';for(const [value,c] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']] as const)while(n>=value){s+=c;n-=value}return s}
export function normalizeGuardianIdentities(state:WorkspaceState):boolean{
 const entries=Object.entries(state.guardians).map(([id,raw])=>({id,p:asObject(raw)}))
 // JSON object enumeration may reorder numeric IDs; imported roster array is authoritative on first assignment.
 const legacy=asObject(asObject(asObject(state.extensions.legacyImportV1).fields).legacy)
 const order=Array.isArray(legacy.pets)?legacy.pets.map(p=>str(asObject(p).id)):[]
 const byId=new Map(entries.map(e=>[e.id,e]))
 const ordered=[...order.map(id=>byId.get(id)).filter((e):e is typeof entries[number]=>!!e),...entries.filter(e=>!order.includes(e.id))]
 const usedNames=new Set<string>(),usedVariants=new Set<string>()
 for(const {p} of ordered){const type=resolveGuardianType(p);if(complete(p)){usedNames.add(clean(p.displayName));usedVariants.add(String(p.variantKey))}else if(type&&custom(p,type))usedNames.add(clean(custom(p,type)))}
 let changed=false
 const counts=new Map<Species,number>()
 for(const {id,p} of ordered){
  const type=resolveGuardianType(p);if(!type)continue
  const position=counts.get(type)??0;counts.set(type,position+1)
  if(complete(p))continue
  const v=VARIANTS[type], seed=guardianSeed(id)
  let index=position
  while(usedVariants.has(type+':'+index))index++
  let name=custom(p,type)
  if(!name){let n=index;while(true){const base=v.names[n%v.names.length];const proposed=base+(n>=v.names.length?' '+roman(1+Math.floor(n/v.names.length)):'');if(!usedNames.has(clean(proposed))){name=proposed;break}n++}}
  const key=type+':'+index
  Object.assign(p,{displayName:name,canonicalType:type,variantKey:key,variantIndex:index,hue:index===0?0:((seed%5)+1)*24,accent:str(p.accent)||str(p.color)||v.accents[index%5],personality:str(p.personality)||v.personalities[index%5],individualitySeed:seed})
  usedNames.add(clean(name));usedVariants.add(key);changed=true
 }
 return changed
}
export function guardianPresentation(id:string,p:JsonObject){
 const type=resolveGuardianType(p)
 return {name:str(p.displayName)||str(p.individualName)||str(p.customName)||str(p.name)||id,canon:type?GUARDIANS[type].canon:undefined,species:type?GUARDIANS[type].species:undefined,hue:typeof p.hue==='number'?p.hue:0,accent:/^#[0-9a-f]{6}$/i.test(str(p.accent))?str(p.accent):type?GUARDIANS[type].accent:'#b79ad9',personality:str(p.personality)||(type?GUARDIANS[type].personality:'')}
}

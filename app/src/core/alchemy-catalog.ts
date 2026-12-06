export type Rarity='common'|'enchanted'|'rare'|'arcane'|'celestial'
export type Ingredient={id:string;name:string;rarity:Rarity;image:string}
export type Potion={id:string;name:string;group:string;cost:Record<string,number>;bottle:string;color:string;effect:string}
const title=(id:string)=>id.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ')
const name=(id:string)=>({'dragons-tongue':"Dragon's Tongue",'fairy-ring-toadstool':'Fairy-Ring Toadstool','guardians-feast':"Guardian’s Feast"}[id]??title(id))
const legacy:Record<Rarity,string[]>={common:['moonpetal','star-moss'],enchanted:['silver-sage','dream-lavender'],rare:['ember-root','celestial-dew'],arcane:['voidberry','sunstone-dust'],celestial:['crystal-nectar','aether-thread']}
const groups:Record<Rarity,string[]>={common:['plants/moon-lily','plants/silver-fern','plants/frost-mint','plants/whisper-willow','mushrooms/glowcap','mushrooms/moonshroom','mushrooms/starspore-puffball','mushrooms/fairy-ring-toadstool'],enchanted:['plants/starbloom','plants/sun-thistle','plants/twilight-rose','plants/ember-vine','mushrooms/ghost-pipe','mushrooms/coral-fungus','mushrooms/dreamcap'],rare:['plants/dragons-tongue','plants/mandrake-root','mushrooms/crystal-gill','mushrooms/ember-cap','mushrooms/shadow-morel','crystals/rose-quartz','crystals/sunstone-chunk','crystals/verdant-jade'],arcane:['crystals/storm-sapphire','crystals/bloodmoon-garnet','crystals/nightshade-amethyst','crystals/tide-pearl','crystals/comet-fragment'],celestial:['crystals/aurora-opal','crystals/frost-diamond']}
export const ingredients:Ingredient[]=(Object.keys(legacy) as Rarity[]).flatMap(rarity=>[...legacy[rarity].map(id=>({id,name:name(id),rarity,image:'legacy/'+id+'.webp'})),...groups[rarity].map(path=>{const id=path.split('/')[1];return {id,name:name(id),rarity,image:'alchemy/'+path+'.svg'}})])
export const ingredientById=new Map(ingredients.map(i=>[i.id,i]))
export const potionGroups=['Classic','Auras','Care','Egg','Luck','Game Helpers','Celestial']
function p(id:string,group:string,cost:Record<string,number>,bottle:string,color:string,effect:string):Potion{return {id,name:name(id),group,cost,bottle,color,effect}}
export const potions=[
p('clarity-potion','Classic',{'moonpetal':2,'silver-sage':1},'legacy/purple.webp','#c9a8ff','Game Realm: show the authored key clue; assisted answer.'),
p('recall-draught','Classic',{'star-moss':2,'dream-lavender':1},'legacy/aqua.webp','#5fd6d0','One older correct question; +4 practice XP once per question, no mastery.'),
p('moonfocus-elixir','Classic',{'moonpetal':1,'celestial-dew':1},'legacy/red.webp','#ff6f9a','Next five independent correct answers: active Guardian bond +25%, rounded up.'),
p('crystal-sight-potion','Classic',{'silver-sage':1,'crystal-nectar':1},'legacy/green.webp','#7fdc6b','Game Realm: remove a wrong option; assisted answer.'),
p('starlight-tonic','Classic',{'star-moss':2,'sunstone-dust':1},'legacy/orange.webp','#ffb07a','Next three independent correct answers with an incubating egg: +1 moonlight each.'),
p('shimmer-draught','Auras',{'moon-lily':1,'dream-lavender':1},'crescent-flask','#c9a8ff','Lavender shimmer aura for 24h.'),
p('rosequartz-draught','Auras',{'rose-quartz':1,'twilight-rose':1},'heart-bottle','#ff9ec7','Rose petal aura for 24h.'),
p('frostfire-philter','Auras',{'frost-mint':1,'ember-cap':1},'twisted-vial','#8fe3ff','Frost glow and ember sparks for 24h.'),
p('starfall-elixir','Auras',{'starbloom':1,'comet-fragment':1},'star-bottle','#ffd36b','Falling stars aura for 24h.'),
p('aurora-veil','Auras',{'aurora-opal':1,'whisper-willow':1},'orb-flask','#9ff2d0','Shifting aurora aura for 24h.'),
p('tidal-glow','Auras',{'tide-pearl':1,'silver-fern':1},'teardrop-bottle','#5fd6d0','Sea-teal ripples for 24h.'),
p('emberheart-aura','Auras',{'dragons-tongue':1,'sunstone-chunk':1},'round-flask','#ff9a3d','Warm ember aura for 24h.'),
p('shadowveil','Auras',{'shadow-morel':1,'nightshade-amethyst':1,'voidberry':1},'crystal-decanter','#6b3fb8','Violet smoke wisps for 24h.'),
p('fairy-sparkle','Auras',{'fairy-ring-toadstool':1,'dreamcap':1},'triple-bulb','#ffb3e6','Pink fairy sparkles for 24h.'),
p('ghostlight','Auras',{'ghost-pipe':1,'moonshroom':1},'tall-vial','#eef3ff','Pale floating wisps for 24h.'),
p('hearthroot-tonic','Care',{'mandrake-root':1,'silver-sage':1,'glowcap':1},'apothecary-bottle','#7fd38a','+5 bond to chosen Guardian, once per Guardian per local day.'),
p('guardians-feast','Care',{'starspore-puffball':1,'verdant-jade':1,'crystal-nectar':1},'gourd-flask','#f2c76b','+3 bond to every Guardian, once per local day.'),
p('affection-philter','Care',{'twilight-rose':1,'moon-lily':1},'heart-bottle','#ff6f9a','Next eligible Give affection today doubles bond, once per day.'),
p('moonmilk-elixir','Egg',{'moonpetal':2,'frost-diamond':1},'round-flask','#f4f1ff','+3 moonlight to focused egg, once per day, capped at goal.'),
p('nest-warmth','Egg',{'ember-vine':1,'coral-fungus':1},'erlenmeyer-flask','#ffb07a','Next three first-correct independent answers: +1 moonlight each.'),
p('wishclover-brew','Luck',{'starbloom':1,'coral-fungus':1,'sunstone-dust':1},'hourglass-bottle','#7fdc6b','Next chest: doubled arcane and celestial odds, renormalised.'),
p('mending-draught','Luck',{'frost-mint':1,'crystal-gill':1},'wax-ampoule','#c45cff','Next three mistake-repair crystal awards: +1 each.'),
p('fortune-philter','Luck',{'sun-thistle':1,'sunstone-chunk':1},'round-flask','#ffe066','Next daily study bonus doubled.'),
p('hourglass-tonic','Game Helpers',{'ember-vine':1,'storm-sapphire':1},'hourglass-bottle','#e8c27a','Next Guardian Gauntlet run: +1 Focus heart, visual only.'),
p('echo-draught','Game Helpers',{'whisper-willow':1,'crystal-gill':1},'tall-vial','#a8d8ff','Next Mending Queue question: key clue, assisted.'),
p('warding-elixir','Game Helpers',{'bloodmoon-garnet':1,'mandrake-root':1},'crystal-decanter','#d8384f','Next Gauntlet run: first wrong answer costs no heart, visual only.'),
p('swiftwing-brew','Game Helpers',{'silver-fern':1,'comet-fragment':1},'twisted-vial','#bfe8ff','Next Memory Constellation run: reveal matching stars for three seconds.'),
p('truthseer-tincture','Game Helpers',{'verdant-jade':1,'storm-sapphire':1},'apothecary-bottle','#58c99a','Scholar Investigation: highlight relevant evidence; assisted.'),
p('celestial-ambrosia','Celestial',{'aether-thread':1,'frost-diamond':1,'aurora-opal':1,'moon-lily':1},'orb-flask','#fff0b3','Golden halo for seven days and +5 active Guardian bond; shares Hearthroot daily cap.'),
p('phoenix-draught','Celestial',{'dragons-tongue':1,'ember-root':1,'bloodmoon-garnet':1},'star-bottle','#ff5a2a','Flame-wing aura for 24h and a visual flourish on the next Seal.')
]
export const potionById=new Map(potions.map(p=>[p.id,p]))
export const starterKit={'moonpetal':6,'silver-sage':4,'star-moss':6,'dream-lavender':3,'celestial-dew':2,'crystal-nectar':2,'sunstone-dust':2,'moon-lily':2,'frost-mint':2,'glowcap':2,'moonshroom':2}
export const ingredientPrices:Record<Rarity,number>={common:2,enchanted:4,rare:6,arcane:9,celestial:14}

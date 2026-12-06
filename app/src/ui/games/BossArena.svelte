<script lang="ts">
 // Guardian Gauntlet boss battle (visual only). Scoring, XP, crystals, Seals and evidence are owned by the game session;
 // this component only animates what already happened: a correct answer is a strike, a miss is the boss's turn.
 import {onMount} from 'svelte'
 import {backdrop} from './game-art'
 type Guardian={canon?:string;hue:number;name:string}|undefined
 let {ward,hearts,damage,answered,lastCorrect,guardian}:{ward:number;hearts:number;damage:number;answered:number;lastCorrect:boolean|undefined;guardian:Guardian}=$props()
 const base=import.meta.env.BASE_URL+'assets/scenes/battles/grivven/'
 const frames=['idle','idle-blink','walk-a','walk-b','cast','hit','stagger','taunt'] as const
 type Frame=typeof frames[number]
 const art=backdrop('guardian-gauntlet')
 let root=$state<HTMLElement>()
 let action=$state<'enter'|'hit'|'cast'|'taunt'|'stagger'|null>(null)
 let frame=$state<Frame>('idle')
 let blink=$state(false)
 let shot=$state<{id:number;kind:'spell'|'bolt'}|null>(null)
 let float=$state<{id:number;text:string}|null>(null)
 let phase=$derived(ward===0?'defeated':ward<=33?'low':ward<=66?'mid':'full')
 let rest=$derived<Frame>(phase==='low'?'stagger':blink?'idle-blink':'idle')
 let shown=$derived<Frame>(action?frame:rest)
 let timers:ReturnType<typeof setTimeout>[]=[]
 let seen=-1,counter=0
 const later=(ms:number,fn:()=>void)=>{timers.push(setTimeout(fn,ms))}
 function still(){const s=root?.closest('.school');return !s||s.classList.contains('still')||s.classList.contains('magic-paused')||document.hidden}
 function clear(){timers.forEach(clearTimeout);timers=[]}
 function play(steps:[Frame,number][],kind:NonNullable<typeof action>,done?:()=>void){
  clear();action=kind;let t=0
  for(const [f,ms] of steps){later(t,()=>frame=f);t+=ms}
  later(t,()=>{action=null;done?.()})
 }
 function strike(){
  play([['idle',430],['hit',520],[ward<=33?'stagger':'idle',380]],'hit')
  shot={id:++counter,kind:'spell'};later(500,()=>shot=null)
  later(430,()=>{if(damage>0)float={id:++counter,text:'−'+damage+'%'}})
  later(1500,()=>float=null)
 }
 function counterAttack(){
  play([['cast',420],['cast',380],['taunt',620]],'cast')
  later(380,()=>shot={id:++counter,kind:'bolt'});later(930,()=>shot=null)
 }
 $effect(()=>{
  const n=answered,ok=lastCorrect
  if(seen<0){seen=n;return}
  if(n<=seen){seen=n;return}
  seen=n
  if(still()||ok===undefined)return
  if(ok)strike();else counterAttack()
 })
 onMount(()=>{
  for(const f of frames){const i=new Image();i.src=base+f+'.webp'}
  if(answered===0&&!still())play([['walk-a',180],['walk-b',180],['walk-a',180],['walk-b',180],['walk-a',180],['walk-b',180],['idle',1]],'enter')
  const tick=setInterval(()=>{if(!action&&phase!=='low'&&!still()){blink=true;setTimeout(()=>blink=false,160)}},3600)
  return()=>{clear();clearInterval(tick)}
 })
</script>
<div class="battle-stage boss-arena" class:mid={phase==='mid'} class:low={phase==='low'} class:defeated={phase==='defeated'} class:entering={action==='enter'} bind:this={root} aria-hidden="true">
 {#if art}<picture class="arena-bg"><source media="(max-width: 820px)" srcset={art.compact}/><img src={art.full} alt=""/></picture>{/if}
 <div class="boss-plate"><strong>Professor Grivven</strong><small>The Arcane Provost</small><span class="hp"><span style:width={ward+'%'}></span></span></div>
 <div class="hero" class:lunge={action==='hit'} class:shielded={action==='cast'}>
  {#if guardian?.canon}<img class="hero-art" alt="" src={import.meta.env.BASE_URL+'assets/guardians/canon/'+guardian.canon+'-guardian.webp'} style:filter={'hue-rotate('+guardian.hue+'deg)'}/>{:else}<span class="battle-star">✧</span>{/if}
  <span class="hearts">{#each Array.from({length:5}) as _,i}<span class:lost={i>=hearts}>♥</span>{/each}</span>
 </div>
 <div class="foe" class:shake={action==='hit'}>
  <img class="boss" src={base+shown+'.webp'} alt="Professor Grivven" data-frame={shown}/>
  {#if float}{#key float.id}<span class="damage">{float.text}</span>{/key}{/if}
  {#if phase==='defeated'}<span class="defeat-burst">✦ ✧ ✦</span>{/if}
 </div>
 {#if shot}{#key shot.id}<span class="shot {shot.kind}"></span>{/key}{/if}
 {#if phase==='defeated'}<p class="victory">✦ Professor Grivven is defeated!</p>{/if}
</div>
<style>
.boss-arena{position:relative;width:100%;height:clamp(210px,30vw,300px);border-radius:10px;overflow:hidden;isolation:isolate;margin:.4rem 0;border:1px solid #b391d6;box-shadow:inset 0 0 40px #12061f99}
.arena-bg,.arena-bg img{position:absolute;inset:0;width:100%;height:100%;z-index:-2}
.arena-bg img{object-fit:cover;object-position:center 68%;filter:brightness(.8) saturate(1.1)}
.boss-arena::after{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(to top,#12061faa,transparent 45%)}
.boss-plate{position:absolute;left:3%;top:5%;width:min(42%,260px);display:grid;gap:.1rem;padding:.3rem .5rem;border-radius:8px;background:#1d1030cc;border:1px solid #c9a2ff66;color:#ffe9bd;font-size:.8rem;line-height:1.1}
.boss-plate small{color:#d9c3f5;font-size:.68rem}
.hp{display:block;height:8px;border-radius:5px;background:#3a1f4f;overflow:hidden;margin-top:.15rem}
.hp span{display:block;height:100%;background:linear-gradient(90deg,#ff5f7a,#c86bff);transition:width .5s ease}
.hero{position:absolute;left:5%;bottom:5%;height:58%;aspect-ratio:1;display:grid;place-items:end center}
.hero-art{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 6px #12061f99)}
.hearts{position:absolute;bottom:-2%;left:50%;transform:translateX(-50%);font-size:.85rem;color:#ff7a98;letter-spacing:.1rem;text-shadow:0 0 6px #ff7a9888;white-space:nowrap}
.hearts .lost{color:#5b3f66;text-shadow:none}
.foe{position:absolute;right:4%;bottom:1%;height:94%;aspect-ratio:1}
.boss{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 8px 8px #12061fb0);transition:filter .4s,opacity .6s,transform .6s}
.mid .boss{filter:drop-shadow(0 0 10px #ff6a9a88) drop-shadow(0 8px 8px #12061fb0)}
.low .boss{filter:drop-shadow(0 0 14px #ff3b5ccc) drop-shadow(0 8px 8px #12061fb0)}
.defeated .boss{opacity:.18;transform:scale(.85) translateY(6%);filter:grayscale(.6) blur(1px)}
.entering .foe{animation:boss-enter 1.08s ease-out}
.lunge{animation:hero-lunge .55s ease-out}
.shielded::before{content:'';position:absolute;inset:-6%;border-radius:50%;border:3px solid #9fe8ff;box-shadow:0 0 18px #9fe8ffaa,inset 0 0 18px #9fe8ff66;animation:shield-flash .9s ease-out forwards;opacity:0}
.shake{animation:boss-shake .45s .43s ease-out}
.shot{position:absolute;bottom:30%;width:26px;height:26px;border-radius:50%;pointer-events:none;z-index:2}
.shot.spell{left:24%;background:radial-gradient(circle,#fffbe6 0 25%,#ffd36b 45%,transparent 72%);box-shadow:0 0 22px #ffd36b;animation:spell-fly .45s ease-in forwards}
.shot.bolt{right:22%;background:radial-gradient(circle,#ffffff 0 20%,#c86bff 45%,transparent 72%);box-shadow:0 0 22px #c86bff;animation:bolt-fly .5s ease-in forwards}
.damage{position:absolute;left:30%;top:18%;font:700 1.5rem Georgia,serif;color:#fff0b3;text-shadow:0 0 10px #ff5f7a,0 2px 0 #3a1f4f;animation:damage-float 1s ease-out forwards;pointer-events:none}
.defeat-burst{position:absolute;inset:0;display:grid;place-items:center;font-size:2.4rem;color:#fff1c4;text-shadow:0 0 20px #ffd36b;animation:defeat-burst 1.2s ease-out forwards;pointer-events:none}
.victory{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);margin:0;padding:.35rem .8rem;border-radius:8px;background:#1d1030dd;border:1px solid #f2cf7e;color:#ffe7a6;font:700 1rem Georgia,serif;white-space:nowrap}
.battle-star{font-size:2rem;color:#f4d797}
@keyframes boss-enter{from{transform:translateX(40%);opacity:.2}to{transform:none;opacity:1}}
@keyframes hero-lunge{40%{transform:translateX(22%) translateY(-4%)}100%{transform:none}}
@keyframes boss-shake{0%,100%{transform:none}20%{transform:translateX(5%)}45%{transform:translateX(-3%)}70%{transform:translateX(2%)}}
@keyframes spell-fly{from{left:24%;transform:scale(.6)}85%{opacity:1}to{left:74%;transform:scale(1.4);opacity:0}}
@keyframes bolt-fly{from{right:24%;transform:scale(.7)}85%{opacity:1}to{right:72%;transform:scale(1.3);opacity:0}}
@keyframes shield-flash{0%{opacity:0;transform:scale(.8)}35%{opacity:1;transform:scale(1.05)}100%{opacity:0;transform:scale(1.15)}}
@keyframes damage-float{0%{opacity:0;transform:translateY(10px) scale(.8)}20%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-34px)}}
@keyframes defeat-burst{0%{opacity:0;transform:scale(.4)}40%{opacity:1}100%{opacity:0;transform:scale(2.2)}}
@media(max-width:700px){.boss-plate{font-size:.72rem;width:48%;padding:.2rem .4rem}.hero{height:50%}}
:global(.school.still) .boss-arena *,:global(.school.magic-paused) .boss-arena *,:global(.school.still) .boss-arena,:global(.school.magic-paused) .boss-arena{animation:none!important;transition:none!important}
:global(.school.still) .boss-arena .shot,:global(.school.still) .boss-arena .damage,:global(.school.still) .boss-arena .defeat-burst{display:none}
</style>

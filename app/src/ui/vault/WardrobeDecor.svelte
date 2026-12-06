<script lang="ts">
 import type {Workspace,WorkspaceState} from '../../core/workspace'
 import type {LocalWorkspaceStore} from '../../core/local-workspace'
 import {TREASURES,readTreasury,toggleAccessory,toggleDecor,wornBy,placedDecor,MAX_ACCESSORIES,MAX_DECOR,recolorTreasure,guardianTreasureColor,ORIGINAL_COLOR,type TreasureColor} from '../../core/treasury'
 import {activeGuardian,guardianView} from '../../core/sanctuary'
 import {activeAura} from '../../core/alchemy'
 import TreasureArt from './TreasureArt.svelte'
 import TreasurePalette from './TreasurePalette.svelte'
 import WornAccessories from './WornAccessories.svelte'
 let {workspace,store,onWorkspace,onShop}:{workspace:Workspace;store:LocalWorkspaceStore;onWorkspace:(w:Workspace)=>void;onShop?:()=>void}=$props()
 const base=import.meta.env.BASE_URL,art=(p:string)=>base+p
 let busy=$state(false),issue=$state(''),notice=$state('')
 async function change(fn:(s:WorkspaceState)=>void){
  if(busy)return false;busy=true;issue=''
  try{onWorkspace(await store.update(workspace.localRevision,fn));return true}
  catch(e){const latest=await store.read().catch(()=>null);if(latest)onWorkspace(latest);issue=e instanceof Error?e.message:'Save failed.';return false}
  finally{busy=false}
 }
 let guardians=$derived(Object.entries(workspace.state.guardians).map(([id,raw])=>guardianView(id,raw)))
 let picked=$state<string|undefined>()
 let gid=$derived(picked&&guardians.some(g=>g.id===picked)?picked:activeGuardian(workspace.state))
 let g=$derived(guardians.find(x=>x.id===gid))
 let t=$derived(readTreasury(workspace.state))
 let worn=$derived(gid?wornBy(workspace.state,gid):[])
 let decor=$derived(placedDecor(workspace.state))
 let accessories=$derived(TREASURES.filter(x=>x.kind==='accessory'&&t.owned[x.id]))
 let pieces=$derived(TREASURES.filter(x=>x.kind!=='accessory'&&t.owned[x.id]))
 let aura=$derived(gid?activeAura(workspace.state,gid,Date.now()):undefined)
 const wearer=(id:string)=>Object.entries(t.wardrobe).find(([,ids])=>ids.includes(id))?.[0]
 const nameOf=(id:string|undefined)=>guardians.find(x=>x.id===id)?.name
 const short=(n:string)=>n.replace(/^(Aurelia|Solstice)’s /,'')
 async function paint(id:string,color:TreasureColor){if(await change(s=>recolorTreasure(s,id,color)))notice='Treasure colors saved.'}
 async function match(id:string){if(gid)await paint(id,guardianTreasureColor(workspace.state,gid))}
 async function wear(id:string,label:string){let r='';if(gid&&await change(s=>{r=toggleAccessory(s,gid!,id)}))notice=r==='worn'?(g?.name??'Your Guardian')+' is wearing '+label+'.':label+' taken off.'}
 async function place(id:string,label:string){let r='';if(await change(s=>{r=toggleDecor(s,id)}))notice=r==='placed'?label+' placed in your Sanctuary.':label+' put back in storage.'}
</script>

<section class="wardrobe" aria-label="Wardrobe and Sanctuary décor">
 {#if issue}<p role="alert" class="w-alert">{issue}</p>{/if}
 {#if notice}<p role="status" class="w-notice">{notice}</p>{/if}
 <div class="w-cols">
  <div class="w-guardian">
   <h3>Wardrobe</h3>
   {#if g}
    {#if guardians.length>1}<label class="for">Dress <select value={gid} onchange={e=>picked=e.currentTarget.value}>{#each guardians as x}<option value={x.id}>{x.name}</option>{/each}</select></label>{/if}
    <div class="mannequin">
     {#if g.canon}<img class="g-art" alt={g.name} src={base+'assets/guardians/canon/'+g.canon+'-guardian.webp'} style:filter={'hue-rotate('+g.hue+'deg)'+(aura?' drop-shadow(0 0 12px '+aura.color+')':'')}/>{/if}
     <WornAccessories ids={worn} colors={t.colors}/>
    </div>
    <p class="count">{g.name} wears {worn.length} / {MAX_ACCESSORIES}</p>
   {:else}<p>Hatch a Guardian in the Sanctuary to dress them up.</p>{/if}
  </div>
  <div class="w-list">
   <h4>Your accessories ({accessories.length})</h4>
   {#if !accessories.length}<p class="empty">No accessories yet. <button class="link" onclick={()=>onShop?.()}>Visit the Magic Vault</button> or open a treasure chest.</p>{/if}
   <div class="owned-grid">
    {#each accessories as a (a.id)}
     {@const on=worn.includes(a.id)}{@const other=wearer(a.id)}
     <div class="custom-card"><button class="owned-card {a.rarity}" class:on aria-pressed={on} disabled={busy||!g} onclick={()=>wear(a.id,short(a.name))}>
      <TreasureArt item={a} color={t.colors[a.id]??ORIGINAL_COLOR} width="80px" height="68px"/><span>{short(a.name)}</span><small>{on?'Wearing ✓':other&&other!==gid?'Worn by '+nameOf(other):'Wear'}</small>
     </button><TreasurePalette name={short(a.name)} color={t.colors[a.id]??ORIGINAL_COLOR} guardianName={g?.name} {busy} onChoose={color=>paint(a.id,color)} onMatch={()=>match(a.id)}/></div>
    {/each}
   </div>
  </div>
 </div>
 <h3>Sanctuary décor <small>({decor.length} / {MAX_DECOR} placed)</small></h3>
 {#if decor.length}<div class="placed" aria-label="Placed in your Sanctuary">{#each decor as id (id)}{@const p=TREASURES.find(x=>x.id===id)}{#if p}<TreasureArt item={p} color={t.colors[p.id]??ORIGINAL_COLOR} alt={p.name} width="64px" height="56px"/>{/if}{/each}</div>{/if}
 {#if !pieces.length}<p class="empty">No furniture yet. <button class="link" onclick={()=>onShop?.()}>Visit the Magic Vault</button> or open a treasure chest.</p>{/if}
 <div class="owned-grid">
  {#each pieces as p (p.id)}
   {@const on=decor.includes(p.id)}
   <div class="custom-card"><button class="owned-card {p.rarity}" class:on aria-pressed={on} disabled={busy||(!on&&decor.length>=MAX_DECOR)} onclick={()=>place(p.id,short(p.name))}>
    <TreasureArt item={p} color={t.colors[p.id]??ORIGINAL_COLOR} width="80px" height="68px"/><span>{short(p.name)}</span><small>{on?'Placed ✓':'Place'}</small>
   </button><TreasurePalette name={short(p.name)} color={t.colors[p.id]??ORIGINAL_COLOR} guardianName={g?.name} {busy} onChoose={color=>paint(p.id,color)} onMatch={()=>match(p.id)}/></div>
  {/each}
 </div>
</section>

<style>
.wardrobe{padding:1rem;color:#f5e7d2;background:#21162fee;border:1px solid #9c8058;border-radius:16px;min-width:0}
.wardrobe h3{color:#ffe1a2;margin:.3rem 0 .5rem}.wardrobe h3 small{color:#d9c3f5;font-weight:400;font-size:.8rem}.wardrobe h4{margin:.2rem 0 .4rem;color:#ffe1a2}
.w-alert{color:#ffb3b3}.w-notice{color:#c9f7cf}
.w-cols{display:grid;grid-template-columns:minmax(220px,300px) 1fr;gap:1rem;margin-bottom:1rem}
@media(max-width:700px){.w-cols{grid-template-columns:1fr}}
.mannequin{position:relative;width:220px;height:220px;margin:.3rem auto;border-radius:50%;background:radial-gradient(circle at 50% 60%,#4a3466,#1a0f2b 70%);border:1px solid #6e5590}
.g-art{position:absolute;inset:12%;width:76%;height:76%;object-fit:contain}
.count{text-align:center;font-size:.85rem;color:#d9c3f5}.for{font-size:.85rem}
.owned-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:.5rem}
.owned-card{display:grid;justify-items:center;gap:.15rem;padding:.5rem .3rem;border:1px solid #6e5590;border-radius:12px;background:#2a1d3d;color:#f5e7d2;font:inherit;font-size:.78rem;cursor:pointer;min-height:44px}

.owned-card.on{border-color:#f2cf7e;background:#3a2654;box-shadow:0 0 12px #ffd36b44}.owned-card small{color:#c9f7cf}
.owned-card:disabled{opacity:.55;cursor:default}
.placed{display:flex;flex-wrap:wrap;gap:.4rem;padding:.5rem;margin-bottom:.6rem;border-radius:12px;background:linear-gradient(#2a1d3d,#3b2656);border:1px solid #6e5590}

.empty{font-size:.85rem;color:#d9c3f5}.link{background:none;border:0;color:#ffe1a2;text-decoration:underline;cursor:pointer;font:inherit;padding:0;min-height:24px}
.custom-card{min-width:0}.custom-card .owned-card{width:100%}</style>

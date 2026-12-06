<script lang="ts">
 import {ORIGINAL_COLOR,TREASURE_PALETTES,type TreasureColor} from '../../core/treasury'
 let {name,color=ORIGINAL_COLOR,guardianName,busy=false,onChoose,onMatch}:{name:string;color?:TreasureColor;guardianName?:string;busy?:boolean;onChoose:(c:TreasureColor)=>void;onMatch:()=>void}=$props()
</script>
<details class="palette">
 <summary>Customize {name} colors</summary>
 <p>{color.mode==='original'?'Original colors':color.mode==='guardian'?'Guardian-matched colors':'Custom palette'} · Free</p>
 <div class="options"><button disabled={busy||!guardianName} onclick={onMatch}>Match {guardianName??'Guardian'}</button><button disabled={busy} onclick={()=>onChoose(ORIGINAL_COLOR)}>Original colors</button></div>
 <div class="options">{#each Object.entries(TREASURE_PALETTES) as [label,value]}<button class="swatch" aria-label={'Recolor '+name+' '+label} aria-pressed={color.mode==='custom'&&color.color===value} disabled={busy} style:--swatch={value} onclick={()=>onChoose({mode:'custom',color:value})}><span aria-hidden="true"></span>{label}</button>{/each}</div>
</details>
<style>.palette{width:100%;padding:.3rem;box-sizing:border-box;font-size:.8rem}.palette summary{cursor:pointer;min-height:32px;color:#ffe1a2;overflow-wrap:anywhere}.palette p{margin:.2rem 0}.options{display:flex;flex-wrap:wrap;gap:.25rem}.options button{min-height:36px;padding:.2rem .4rem;border:1px solid #9479ad;border-radius:6px;background:#241633;color:#fff0dd;font:inherit;cursor:pointer}.swatch{display:inline-flex;align-items:center;gap:.2rem}.swatch span{width:12px;height:12px;background:var(--swatch);border-radius:50%;border:1px solid #e9d8ed}.options button[aria-pressed=true]{outline:2px solid #ffd36b}.options button:disabled{opacity:.55}</style>

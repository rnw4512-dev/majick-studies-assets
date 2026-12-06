<script lang="ts">
 import {recolorPixels} from '../../core/treasure-color'
 import {originalColor,type Treasure,type ColorChoice} from '../../core/vault'
 let {item,color=originalColor,alt=''}:{item:Treasure;color?:ColorChoice;alt?:string}=$props()
 let src=$derived(import.meta.env.BASE_URL+item.image)
 let canvas=$state<HTMLCanvasElement>(),ready=$state(false)
 $effect(()=>{
  const url=src,choice=color,el=canvas;ready=false
  if(choice.mode==='original'||!el)return
  let cancelled=false;const image=new Image()
  image.onload=()=>{if(cancelled)return;try{el.width=image.naturalWidth;el.height=image.naturalHeight;const ctx=el.getContext('2d');if(!ctx)return;ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,el.width,el.height);recolorPixels(pixels.data,choice);ctx.putImageData(pixels,0,0);ready=true}catch{ready=false}}
  image.src=url;return()=>{cancelled=true;image.onload=null}
 })
</script>
<div class="art" data-color-mode={color.mode}>
 <img src={src} {alt} class:hidden={ready} loading="lazy" decoding="async"/>
 <canvas bind:this={canvas} class:hidden={!ready} role="img" aria-label={alt||item.name}></canvas>
</div>
<style>.art{display:grid;place-items:center;aspect-ratio:1;min-width:0;width:100%}.art img,.art canvas{grid-area:1/1;width:100%;height:100%;object-fit:contain;min-width:0}.hidden{display:none}</style>

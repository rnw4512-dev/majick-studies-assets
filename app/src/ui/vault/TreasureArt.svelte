<script lang="ts">
 import {ORIGINAL_COLOR,type TreasureColor,type Treasure} from '../../core/treasury'
 import {recolorPixels} from '../../core/treasure-color'
 let {item,color=ORIGINAL_COLOR,alt='',width='100%',height='100%'}:{item:Treasure;color?:TreasureColor;alt?:string;width?:string;height?:string}=$props()
 let original=$derived(import.meta.env.BASE_URL+item.art)
 let rendered=$state(''),failed=$state(false)
 $effect(()=>{
  const source=original,choice=color;rendered='';failed=false
  if(choice.mode==='original')return
  let cancelled=false;const img=new Image()
  img.onload=()=>{if(cancelled)return;try{
   const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('No canvas context')
   ctx.drawImage(img,0,0);const data=ctx.getImageData(0,0,canvas.width,canvas.height)
   recolorPixels(data.data,choice);ctx.putImageData(data,0,0);rendered=canvas.toDataURL('image/png')
  }catch{failed=true}}
  img.onerror=()=>{if(!cancelled)failed=true};img.src=source
  return()=>{cancelled=true;img.onload=null;img.onerror=null}
 })
</script>
<img src={rendered||original} {alt} loading="lazy" decoding="async" data-treasure-art={item.id} data-color-mode={color.mode} data-color-ready={color.mode==='original'||!!rendered} data-color-failed={failed} style:width style:height/>
<style>img{display:block;object-fit:contain;max-width:100%;min-width:0;filter:drop-shadow(0 3px 5px #0007)}</style>

<script lang="ts">
 import {sceneUrl} from './scene-config'
 import type {SceneId} from './scene-config'
 let {room}:{room:SceneId}=$props()
 const candles=[{file:'candle-pendant-candle',x:12,y:9,d:13,delay:-2,kind:'candle'},{file:'candle-orbit-candle',x:53,y:5,d:17,delay:-9,kind:'candle'},{file:'candle-star-candle',x:79,y:14,d:15,delay:-6,kind:'candle'}]
 const feathers=[{file:'feather-ivory-quill',x:14,y:35,d:9,delay:-2,kind:'feather'},{file:'feather-moon-quill',x:63,y:29,d:12,delay:-7,kind:'feather'},{file:'feather-violet-feather',x:39,y:49,d:14,delay:-4,kind:'feather'}]
 const games=[{file:'chess-knight',x:19,y:55,d:15,delay:-5,kind:'chess'},{file:'chess-queen',x:76,y:51,d:19,delay:-8,kind:'chess'},{file:'puzzle-crystal-pieces',x:65,y:39,d:12,delay:-4,kind:'puzzle'},{file:'puzzle-star-tokens',x:29,y:38,d:16,delay:-6,kind:'puzzle'}]
 let sprites=$derived(room==='games'?[...candles,...feathers,...games]:[...candles,...feathers])
</script>
{#each sprites as sprite,i (sprite.file)}
 <img class="ambient-sprite ambient-motion" class:ambient-desktop={i===2||i===5||i===7||i===9} data-kind={sprite.kind} src={sceneUrl('arcade/'+sprite.file+'.webp')} alt="" decoding="async" style="--x:{sprite.x}%;--y:{sprite.y}%;--duration:{sprite.d}s;--delay:{sprite.delay}s"/>
{/each}

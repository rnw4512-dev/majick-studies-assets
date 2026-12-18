<script lang="ts">
  import { sceneUrl, type SceneId } from './scene-config'
  import { roomSprites } from './room-art'
  let { room }: { room: SceneId } = $props()
  let sprites = $derived(roomSprites[room] ?? [])
</script>

{#each sprites as file, i (file)}
  <img
    class="living-sprite ambient-motion"
    class:living-desktop={i >= 3}
    data-depth={['back', 'mid', 'front'][i % 3]}
    data-sprite={file}
    src={sceneUrl('arcade/' + file + '.webp')}
    alt=""
    decoding="async"
    style="--x:{[14, 46, 72, 29, 79][i]}%;--y:{[15, 28, 10, 40, 35][i]}%;--duration:{[19, 14, 10, 17, 12][
      i
    ]}s;--delay:{-2 - i * 2.1}s;--dx:{i % 2 ? -16 : 18}px;--dy:{i % 3 ? -12 : 16}px;--turn:{i % 2 ? -15 : 13}deg"
  />
{/each}

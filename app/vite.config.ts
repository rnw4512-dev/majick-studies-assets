import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
const arcadeDir=resolve(import.meta.dirname,'public/assets/scenes/arcade')
const arcadeFiles=['enchanted-arcade','enchanted-arcade-820','candle-pendant-candle','candle-orbit-candle','candle-star-candle','feather-ivory-quill','feather-moon-quill','feather-violet-feather','chess-knight','chess-queen','puzzle-crystal-pieces','puzzle-star-tokens']
const arcadeReady=arcadeFiles.every(name=>existsSync(resolve(arcadeDir,name+'.webp')))
export default defineConfig({ base: './', plugins: [svelte()], define:{'import.meta.env.VITE_ARCADE_READY':JSON.stringify(arcadeReady?'yes':'no')} })

import { mount } from 'svelte'
import App from './App.svelte'
import './ui/theme.css'
import './ui/magic/magic.css'
import './ui/games/game-art.css'
const target = document.getElementById('app')
if (!target) throw new Error('Application root is missing')
mount(App, { target })

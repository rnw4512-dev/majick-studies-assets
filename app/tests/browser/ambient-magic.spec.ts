import {setMotion} from './motion-helper'
import {test,expect} from '@playwright/test'
import {rooms} from '../../src/core/router'
const art:Record<string,string>={home:'fairy-hatch-forest',study:'learn-classroom-v2',learn:'ancient-study-library-v1',observatory:'game-observatory-v1',sanctuary:'celestial-sanctuary-v1',games:'enchanted-game-realm-v1',atelier:'enchanted-atelier-v1',journal:'scholars-journal-v1',council:'council-chamber-v1',trials:'trial-chamber-v1'}
for(const width of [390,820,1366,1918]){
 test('living room navigation, art, budget and motion '+width,async({page})=>{
  await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/#/home')
  const layer=page.locator('.ambient-scene'),motion=()=>layer.evaluate(el=>el.getAnimations({subtree:true}).length)
  for(const room of rooms){
   if(width<=700)await page.getByRole('button',{name:'School rooms'}).click()
   await page.getByRole('navigation',{name:'School rooms'}).getByRole('link',{name:room.name,exact:true}).click()
   for(const reload of [false,true]){
    if(reload)await page.reload()
    await expect(layer).toHaveAttribute('data-ambient',room.id)
    await expect(layer).toHaveCSS('pointer-events','none')
    const foreground=page.locator('.scene-portrait picture img'),background=page.locator('.college-scene:not(.scene-portrait) picture img')
    const expected=art[room.id]+(room.id!=='home'&&width<=820?'-820':'')+'.webp'
    for(const picture of [foreground,background])await expect.poll(()=>picture.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0?el.currentSrc:'' )).toContain(expected)
    const sprites=layer.locator('.living-sprite:visible')
    expect(await sprites.count()).toBeGreaterThanOrEqual(width<=700?2:3)
    for(const sprite of await sprites.all())await expect.poll(()=>sprite.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true)
    await setMotion(page,'on')
    await expect.poll(motion).toBeGreaterThan(0)
    const durations=await layer.evaluate(el=>new Set(el.getAnimations({subtree:true}).map(a=>a.effect?.getTiming().duration)).size)
    expect(durations).toBeGreaterThanOrEqual(3);expect(await motion()).toBeLessThanOrEqual(width<=700?12:24)
    await setMotion(page,'reduced');await expect.poll(motion).toBe(0);await expect(sprites.first()).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
   }
  }
 })
}
test('hidden tab stops living room motion and resumes',async({page})=>{
 await page.goto('/#/home');await setMotion(page,'on')
 const layer=page.locator('.ambient-scene')
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))})
 await expect(page.locator('.school')).toHaveClass(/magic-paused/)
 await expect.poll(()=>layer.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))})
 await expect.poll(()=>layer.evaluate(el=>el.getAnimations({subtree:true}).length)).toBeGreaterThan(0)
})

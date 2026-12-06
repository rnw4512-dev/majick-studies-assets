import {test,expect} from '@playwright/test'
import {rooms} from '../../src/core/router'
import {roomLife} from '../../src/ui/magic/particles'
import {setMotion} from './motion-helper'
for(const width of [390,1366])test('Room Life v2 visual review '+width,async({page},info)=>{
 test.setTimeout(120000);await page.setViewportSize({width,height:900});await page.goto('/#/home');await setMotion(page,'on')
 for(const room of rooms){
  await page.evaluate(id=>location.hash='#/'+id,room.id)
  const stage=page.locator('.room-stage'),layer=stage.locator('.ambient-scene')
  await expect(layer).toHaveAttribute('data-ambient',room.id)
  await expect.poll(()=>stage.locator('picture img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true)
  await expect.poll(()=>layer.locator('.calibrated-anchor').count()).toBeGreaterThan(0)
  const n=roomLife[room.id].floaters.reduce((sum,f)=>sum+(width<=700?f.phone:f.count),0)
  expect(await layer.locator('.room-floater').count()).toBeLessThanOrEqual(n)
  expect(await layer.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==='running').length)).toBeLessThanOrEqual(width<=700?16:30)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  if(width===1366||room.id==='sanctuary'||room.id==='trials'){
   const file=info.outputPath('room-life-'+room.id+'-'+width+'.png');await page.screenshot({path:file});await info.attach(room.id+' '+width,{path:file,contentType:'image/png'})
  }
  await setMotion(page,'reduced');await expect(layer.locator('.room-floater:visible')).toHaveCount(0)
  await expect.poll(()=>layer.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==='running').length)).toBe(0)
  await setMotion(page,'on')
 }
})

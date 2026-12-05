import {test,expect} from '@playwright/test'
import {setMotion} from './motion-helper'
import {newWorkspace} from '../../src/core/workspace'
import {LOCAL_DB,LOCAL_STORE} from '../../src/core/local-workspace'
const types=['luna','vesper','ember','nova','mallow','briar','zephyr','prism','rook','solara']
for(const width of [390,820,1366,1918])test('incubator artwork, fallback and committed hatch '+width,async({page,request})=>{
 await page.setViewportSize({width,height:900});await page.goto('/#/sanctuary')
 await expect(page.getByRole('heading',{name:'Celestial incubator'})).toBeVisible()
 const owner='aetheria-local-scholar',w=newWorkspace(owner,'2026-12-05T00:00:00Z')
 w.state.eggs=Object.fromEntries([...types.map(type=>[type,{type,goal:10,progress:10}]),['unknown',{type:'unmapped',goal:10,progress:2}]])
 await page.evaluate(async({json,owner,dbName,storeName})=>{const w:unknown=JSON.parse(json);const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(dbName);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});await new Promise<void>((resolve,reject)=>{const tx=db.transaction(storeName,'readwrite');tx.objectStore(storeName).put(w,owner);tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error)});db.close()},{json:JSON.stringify(w),owner,dbName:LOCAL_DB,storeName:LOCAL_STORE})
 await page.reload();await setMotion(page,'reduced')
 const eggs=page.locator('.egg-record')
 await expect(eggs).toHaveCount(11)
 for(const type of types){const image=eggs.locator('img[alt="'+type+' Guardian egg"]');await expect.poll(()=>image.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);const url=await image.getAttribute('src');expect((await request.get(new URL(url!,page.url()).href)).ok()).toBe(true)}
 await expect(eggs.getByRole('img',{name:'Guardian egg — fallback artwork'})).toHaveCount(1)
 expect(await page.locator('.egg-art').first().evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
 await eggs.first().getByRole('button',{name:'Reveal Guardian'}).click()
 await expect(page.getByText('Guardian revealed!',{exact:true})).toBeVisible()
 expect(await page.locator('.hatch-reveal').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
 await page.reload();await expect(page.getByText('Guardian revealed!',{exact:true})).toHaveCount(0);await expect(eggs).toHaveCount(10)
 await page.emulateMedia({reducedMotion:'reduce'});await setMotion(page,'on')
 await eggs.first().getByRole('button',{name:'Reveal Guardian'}).click();await page.getByRole('button',{name:'Skip',exact:true}).click();await expect(page.getByText('Guardian revealed!',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Close hatching moment'}).click()
 await eggs.first().getByRole('button',{name:'Reveal Guardian'}).click();await page.keyboard.press('Escape');await expect(page.getByText('Guardian revealed!',{exact:true})).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})

import {test,expect} from '@playwright/test'
// Scholar's Grimoire on the Journal route: notes persist, glossary and comparisons search, the study sheet renders.
for(const width of [390,1366])test('Scholar Grimoire saves notes and searches study tools '+width,async({page})=>{
 test.setTimeout(90000);await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/#/journal')
 const g=page.getByRole('region',{name:"Scholar's Grimoire"});await expect(g).toBeVisible()
 await g.getByLabel('Personal notes').fill('Revising = meaning; editing = mechanics.');await g.getByRole('button',{name:'Save Grimoire'}).click()
 await expect(g.getByRole('status').filter({hasText:'Grimoire saved.'})).toBeVisible()
 await page.reload();await expect(g.getByLabel('Personal notes')).toHaveValue('Revising = meaning; editing = mechanics.')
 await g.getByRole('button',{name:'Enchanted Lexicon'}).click();await g.getByLabel('Search glossary').fill('phoneme')
 await expect(g.getByRole('status').filter({hasText:/matching terms/})).not.toHaveText('0 matching terms')
 await g.getByRole('button',{name:'Reveal definition'}).click();await expect(g.getByRole('button',{name:'Hide definition'})).toBeVisible()
 await g.getByRole('button',{name:'Compare concepts'}).click();await g.getByLabel('Search comparisons').fill('revising')
 await expect(g.getByRole('heading',{name:'Editing',exact:true})).toBeVisible()
 await g.getByRole('button',{name:'Study sheets'}).click();await expect(g.getByRole('heading',{name:'D669 · Personalized Study Sheet'})).toBeVisible()
 await expect(g.locator('.note-text')).toHaveText('Revising = meaning; editing = mechanics.')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/shots/grimoire-${width}.png`,fullPage:false})
})

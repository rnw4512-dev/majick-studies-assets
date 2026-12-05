import {test,expect} from '@playwright/test'
const art=['gauntlet-arena-v1','hex-breaker-workshop-v1','constellation-observatory-v1','section-sort-chess-hall-v1','whispering-library-desk-v1','oracle-council-table-v1','seal-celebration-circle-v1','guardian-hatching-dome-v1']
const icons=['puzzle-star-tokens','puzzle-gear-box','puzzle-star-chest','puzzle-crystal-pieces','puzzle-ring-lock','chess-king','chess-queen','chess-bishop','chess-knight','chess-rook','chess-pawn']
for(const width of [390,820,1366,1918]){
 test('game art loads and stays readable '+width,async({page,request})=>{
  await page.setViewportSize({width,height:900})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/#/games')
  await expect(page.getByRole('heading',{name:'Choose your trial'})).toBeVisible()
  await expect(page.locator('.realm-intro')).toHaveCount(1)
  const cards=page.locator('.realm-grid .art-panel')
  await expect(cards).toHaveCount(5)
  const base=await page.evaluate(()=>new URL('assets/scenes/',document.baseURI).href)
  for(const name of art){const response=await request.get(base+'games/'+name+(width<=820?'-820':'')+'.webp');expect(response.ok()).toBe(true);expect(response.headers()['content-type']).toContain('image/')}
  for(const name of icons){const response=await request.get(base+'arcade/'+name+'.webp');expect(response.ok()).toBe(true)}
  for(const card of await cards.all()){
   const result=await card.evaluate(el=>{
    const css=getComputedStyle(el)
    const rgb=(v:string)=>v.match(/[\d.]+/g)!.map(Number)
    const color=rgb(css.color).slice(0,3)
    const scrim=css.backgroundImage.match(/rgba\(([^)]+)\)/);if(!scrim)throw Error('Missing translucent artwork scrim');const [r,g,b,a]=rgb(scrim[1]);const background=[r,g,b].map(x=>x*a+255*(1-a))
    const lum=(v:number[])=>v.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0)
    return {image:css.backgroundImage,ratio:(lum(color)+.05)/(lum(background)+.05)}
   })
   expect(result.image).toContain(width<=820?'-820.webp': '-v1.webp')
   expect(result.ratio).toBeGreaterThanOrEqual(4.5)
  }
  await expect(page.locator('.realm-grid .reward-icon').first()).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.getByRole('button',{name:'Open Oracle Lens'}).click()
  await expect(page.locator('.oracle .art-panel').first()).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 })
}

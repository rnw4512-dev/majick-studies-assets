import {test,expect} from '@playwright/test'
for(const width of [390,1366])test('archive evidence reveal, magnification and resume '+width,async({page})=>{
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/#/games');await page.getByRole('button',{name:'Play Scholar Investigation',exact:true}).click()
 const board=page.getByRole('article',{name:'Scholar Investigation archive'});await expect(board).toBeVisible()
 await expect(board.locator('.game-options button').first()).toBeDisabled()
 await board.getByRole('button',{name:'Open sealed case file'}).click()
 await board.getByTestId('evidence-0').click();await expect(board.getByTestId('evidence-0')).toHaveAttribute('aria-expanded','true')
 await board.getByRole('button',{name:'Inspect evidence 1 closely'}).click();await expect(page.getByRole('dialog',{name:'Magnified evidence'})).toBeVisible();await page.getByRole('button',{name:'Close evidence'}).click()
 await page.getByRole('button',{name:'Save and return to Game Realm'}).click();await page.getByRole('button',{name:'Resume Scholar Investigation'}).click();await expect(board.getByTestId('evidence-0')).toHaveAttribute('aria-expanded','true')
 for(const i of [1,2]){await board.getByTestId('evidence-'+i).click();await expect(board.getByTestId('evidence-'+i)).toHaveAttribute('aria-expanded','true')}
 await board.locator('.game-options button').first().click();await expect(board.getByRole('region',{name:'Case resolution journal'})).toBeVisible();await expect(board.getByRole('button',{name:'Next question'})).toBeFocused()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
})

import {test,expect} from '@playwright/test'
import {quickPractice} from '../../src/core/d669-content'
// Owner request (2026-12-12): every study session, exam and game has an End button.
for(const width of [390,1366])test('ends a practice session and a game early '+width,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'})
 page.on('dialog',d=>void d.accept())
 await page.goto('/#/study')
 await page.getByRole('button',{name:'Open section 1'}).click()
 await page.getByLabel('Practice mode').selectOption('independent')
 await page.getByRole('button',{name:'Quick 10'}).click()
 const bank=quickPractice(0,'independent',0)
 await page.getByRole('button',{name:bank[0].answer,exact:true}).click()
 await page.getByRole('button',{name:'Next question'}).click()
 await page.getByRole('button',{name:'End session'}).click()
 await expect(page.getByText('1 / 1 correct')).toBeVisible()
 await page.screenshot({path:`/tmp/shots/end-practice-${width}.png`})
 // the ended session no longer blocks a new one
 await page.reload();await expect(page.getByRole('button',{name:'End session'})).toHaveCount(0)
 await page.goto('/#/games')
 await page.getByRole('button',{name:'Play Hex Breaker',exact:true}).click()
 const end=page.getByRole('button',{name:'End game'});await expect(end).toBeVisible()
 await end.click()
 await expect(page.getByRole('button',{name:'Play Hex Breaker',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Play Forge'}).click()
 await page.getByRole('button',{name:'End session'}).click()
 await expect(page.getByRole('button',{name:'Play Forge'})).toBeVisible()
})

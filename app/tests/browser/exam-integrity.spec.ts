import {test,expect} from '@playwright/test'
// While a 50-question rehearsal is unfinished, the Oracle and Grimoire reveal no answers; both return after submission.
test('Oracle and Grimoire hide answers during an unfinished 50-question rehearsal',async({page})=>{
 test.setTimeout(90000);await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/#/trials');const oracle=page.getByRole('article',{name:"Scholar's Oracle"})
 await expect(oracle.getByText(/^Recurring mistakes/)).toBeVisible()
 await page.goto('/#/study');await page.getByRole('button',{name:'Start 50-question practice test'}).click()
 await expect(page.getByText(/Question 1 of 50/)).toBeVisible()
 await page.locator('.d669-answers button').first().click()
 await page.goto('/#/trials');await expect(oracle).toBeVisible()
 await expect(oracle.getByText(/^Recurring mistakes/)).toHaveCount(0)
 await page.goto('/#/journal');const g=page.getByRole('region',{name:"Scholar's Grimoire"})
 await expect(g.getByText(/rehearsal is in progress/)).toBeVisible()
 await expect(g.getByRole('button',{name:'Save Grimoire'})).toHaveCount(0);await expect(g.getByRole('button',{name:'Study sheets'})).toHaveCount(0)
})

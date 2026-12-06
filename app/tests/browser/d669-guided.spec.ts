import {test,expect,type Page} from '@playwright/test'
import {questions,sections,topicPractice,belongsToTopic} from '../../src/core/d669-content'
async function open(page:Page,section:number,lesson:number,topic:number){
 await page.goto('/#/study');await page.getByRole('button',{name:'Open section '+(section+1),exact:false}).click()
 await page.getByLabel('Lesson',{exact:true}).selectOption(String(lesson))
 await page.getByLabel('Topic',{exact:true}).selectOption(String(topic))
 await expect(page.getByRole('heading',{name:sections[section].lessons[lesson].sublessons![topic].title,exact:true})).toBeVisible()
}
async function finish(page:Page,bank:ReturnType<typeof topicPractice>['questions']){
 for(const [i,q] of bank.entries()){
  await expect(page.getByRole('heading',{name:q.prompt,exact:true})).toBeVisible()
  await page.getByRole('button',{name:q.answer,exact:true}).click()
  await page.getByRole('button',{name:i===bank.length-1?'View score':'Next question'}).click()
 }
 await expect(page.getByRole('heading',{name:'Practice score'})).toBeVisible()
}
test('guided multisensory and fluency questions match exact open topic',async({page})=>{
 await open(page,0,1,2)
 const t=sections[0].lessons[1].sublessons![2],bank=topicPractice(0,'guided',t,1).questions
 expect(bank).toHaveLength(5);expect(bank.every(q=>q.id.startsWith('d669-s1-l2-multi-')||q.id==='d669-s1-l2-word-map-cat'||q.id==='d669-s1-l2-learning-styles')).toBe(true)
 await page.getByRole('button',{name:'Practice this topic',exact:true}).click();await finish(page,bank)
 await page.getByRole('button',{name:'Course home'}).click();await page.getByRole('button',{name:'Open section 2'}).click();await page.getByLabel('Lesson',{exact:true}).selectOption('2')
 const fluency=sections[1].lessons[2].sublessons![0],fluencyBank=topicPractice(1,'guided',fluency,2).questions
 expect(fluencyBank.every(q=>belongsToTopic(q,fluency))).toBe(true)
 await page.getByRole('button',{name:'Practice this topic',exact:true}).click();await finish(page,fluencyBank)
})
test('guided session resumes and rotates completed answers behind unseen questions',async({page})=>{
 await open(page,0,0,1)
 const t=sections[0].lessons[0].sublessons![1],bank=topicPractice(0,'guided',t,0).questions
 await page.getByRole('button',{name:'Practice this topic',exact:true}).click()
 // Complete the session with two correct and the remaining wrong, so the
 // latest-wrong items precede the two correctly answered items next time.
 for(const [i,q] of bank.entries()){
  await expect(page.getByRole('heading',{name:q.prompt,exact:true})).toBeVisible()
  await page.getByRole('button',{name:i<2?q.answer:q.options.find(o=>o!==q.answer)!,exact:true}).click()
  if(i===0){await page.reload();await expect(page.getByText(q.why,{exact:true})).toBeVisible()}
  await page.getByRole('button',{name:i===bank.length-1?'View score':'Next question'}).click()
 }
 await page.getByRole('button',{name:'Return to lesson'}).click()
 await page.getByRole('button',{name:'Practice this topic',exact:true}).click()
 const expected=topicPractice(0,'guided',t,0,bank.map((q,i)=>({question:q.id,mode:'guided',correct:i<2}))).questions
 expect(expected.slice(-2).map(q=>q.id)).toEqual(bank.slice(0,2).map(q=>q.id))
 await finish(page,expected)
})
test('fallback scope is explicit and empty topic is disabled when present',async({page})=>{
 await open(page,0,1,3)
 await expect(page.getByText(/This summary has no questions of its own — practicing Lesson 2 questions/)).toBeVisible()
 const empty=sections.flatMap((s,si)=>s.lessons.flatMap((l,li)=>(l.sublessons??[]).map((t,ti)=>({si,li,ti,t})))).find(p=>!topicPractice(p.si,'guided',p.t,p.li).questions.length)
 // If all production topics are covered, unit test exercises the empty-topic contract.
 if(empty){await page.getByRole('button',{name:'Course home'}).click();await page.getByRole('button',{name:'Open section '+(empty.si+1)}).click();await page.getByLabel('Lesson',{exact:true}).selectOption(String(empty.li));await page.getByLabel('Topic',{exact:true}).selectOption(String(empty.ti));await expect(page.getByRole('button',{name:'Practice this topic',exact:true})).toBeDisabled();await expect(page.getByText('No practice questions are linked to this topic yet.')).toBeVisible()}
})

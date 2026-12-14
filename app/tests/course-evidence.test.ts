import {describe,it,expect} from 'vitest'
import {courseEvidence,courseRetention} from '../src/core/course-evidence'
describe('course-neutral evidence',()=>{
 const now=Date.parse('2026-12-13T12:00:00Z')
 const bank=[{id:'other-course-1',options:['a','b'],answer:'b'}]
 it('isolates course banks and excludes guided practice',()=>{
 const attempts=[{question:'d669-1',chosen:'b',mode:'test'},{question:'other-course-1',chosen:'a',mode:'independent'},{question:'other-course-1',chosen:'b',mode:'guided'}]
 const e=courseEvidence(bank,attempts,now)
 expect(e.size).toBe(1)
 expect(e.get('other-course-1')?.correct).toBe(false)
 expect(e.get('other-course-1')?.totalMisses).toBe(1)
 })
 it('preserves repair history and schedules independent review without mutating input',()=>{
 const attempts=[{question:'other-course-1',chosen:'a',mode:'test'},{question:'other-course-1',chosen:'b',mode:'independent',at:new Date(now).toISOString()}]
 const before=JSON.stringify(attempts)
 expect(courseEvidence(bank,attempts,now).get('other-course-1')).toMatchObject({correct:true,totalMisses:1,due:now+86400000})
 expect(JSON.stringify(attempts)).toBe(before)
 })
})

describe('multi-day retention',()=>{
 const now=Date.parse('2026-12-13T12:00:00Z')
 const bank=[{id:'q',options:['a','b'],answer:'b'}]
 const attempt=(offset:number,chosen='b',mode='independent')=>({question:'q',chosen,mode,at:new Date(now+offset).toISOString()})
 it('does not mistake repeated or guided answers for retained knowledge',()=>{
 expect(courseRetention(bank,[attempt(-1000),attempt(0),attempt(-86400000,'b','guided')],now).get('q')).toMatchObject({studyDays:1,retained:false})
 })
 it('recognizes spaced success and resets on a later miss',()=>{
 const attempts=[attempt(-86400000),attempt(0)]
 expect(courseRetention(bank,attempts,now).get('q')).toMatchObject({studyDays:2,retained:true})
 expect(courseRetention(bank,[...attempts,attempt(0,'a')],now).get('q')).toMatchObject({retained:false,streak:0})
 })
})

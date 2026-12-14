import {describe,it,expect} from 'vitest'
import {courseEvidence} from '../src/core/course-evidence'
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

import { describe,it,expect } from 'vitest'
import {newWorkspace} from '../src/core/workspace'
import {guardianView,activeGuardian,focusEgg,selectGuardian,selectEgg} from '../src/core/sanctuary'
describe('approved Guardian restoration',()=>{
 it('preserves saved stage and canonical species, not custom name',()=>{expect(guardianView('id',{type:'luna',name:'Nyelle',familiar:{seenStage:'Celestial'},level:1})).toMatchObject({canon:'velora',stage:'Celestial',name:'Nyelle'})})
 it('does not invent unknown artwork or stage',()=>{expect(guardianView('id',{type:'unknown'}).canon).toBeUndefined();expect(guardianView('id',{type:'luna'}).stage).toBeUndefined()})
 it('changes only focus, preserving same-species individuals and rewards',()=>{const s=newWorkspace('test',new Date().toISOString()).state;s.guardians={a:{type:'luna'},b:{type:'luna'}};s.eggs={x:{progress:20},y:{progress:0}};s.rewards.xp=99;selectGuardian(s,'b');selectEgg(s,'y');expect(activeGuardian(s)).toBe('b');expect(focusEgg(s)).toBe('y');expect(s.rewards.xp).toBe(99);expect(Object.keys(s.guardians)).toEqual(['a','b']);expect(s.eggs.x).toEqual({progress:20})})
})

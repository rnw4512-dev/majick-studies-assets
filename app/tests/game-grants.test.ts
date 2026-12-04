import {expect,it} from 'vitest'
import {newWorkspace} from '../src/core/workspace'
import {startGame,answerGame,advanceGame,gamesFrom,currentGameQuestion,previewBank} from '../src/core/games/session'
const id='whispering-library-1'
it('records only newly granted rewards in the finished round',()=>{const s=newWorkspace('test','2026-12-03T00:00:00Z').state;for(let run=0;run<2;run++){startGame(s,id,previewBank());while(!gamesFrom(s).rounds[id].complete){answerGame(s,id,currentGameQuestion(gamesFrom(s).rounds[id])!.answer);advanceGame(s,id)}expect(gamesFrom(s).rounds[id].grants).toEqual({seal:run===0,fragment:run===0,lore:run===0?9:0,sparks:0})}expect(s.rewards.xp).toBe(115);expect(s.rewards.fragments).toBe(1)})

// Bounded daily practice rewards: no lifetime receipt for every repeated answer.
import type {WorkspaceState} from './workspace'
import {object} from './sanctuary'
import {rewardDay,studyRewardDay,awardStudyFragment,DAILY_FRAGMENT_CAP} from './egg-fragments'
export const REPEAT_DAILY_LIMIT=50
export const REPEAT_XP=2
export function awardRepeatStudy(s:WorkspaceState,id:string,now=Date.now()){
 const day=rewardDay(now),raw=object(s.progress.repeatStudyV1)
 const ids=raw.day===day&&Array.isArray(raw.ids)?raw.ids.filter((x):x is string=>typeof x==='string'):[]
 if(!id||ids.includes(id)||ids.length>=REPEAT_DAILY_LIMIT)return 0
 ids.push(id);s.progress.repeatStudyV1={day,ids}
 s.rewards.xp+=REPEAT_XP
 if(ids.length%10===0)s.rewards.crystals++
 return REPEAT_XP
}
// A substantial completed assessment still earns something when every question
// was already rewarded. One fallback bonus per day, shared by exam variants.
// Uses the same fragment counter and cap, never a direct fragment mint.
export function awardAssessmentBonus(s:WorkspaceState,total:number,correct:number,earnedXP:number,now=Date.now()){
 if(!Number.isInteger(total)||total<50||!Number.isInteger(correct)||correct<0||correct>total||correct*5<total*4||earnedXP>0)return false
 const day=rewardDay(now),raw=object(s.progress.assessmentBonusV1)
 if(raw.day===day)return false
 s.progress.assessmentBonusV1={day}
 s.rewards.xp+=20;s.rewards.crystals+=2
 // One bonus qualifying answer rather than five extra fragments per test.
 if(studyRewardDay(s,now).fragments<DAILY_FRAGMENT_CAP)awardStudyFragment(s,'assessment:daily-bonus',now)
 return true
}

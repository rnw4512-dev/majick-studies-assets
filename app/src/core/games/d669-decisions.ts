import {questions,assessmentEligible,wholeCourseTest} from '../d669-content'
import {interventionDecisions} from './d669-interventions'
import type {Decision} from './decision-engine'
const adapt=(q:typeof questions[number]):Decision=>({id:q.id,course:'D669',competency:q.section,topic:q.topicId??q.lessonId??undefined,prompt:q.prompt,options:q.options,answer:q.answer,why:q.why,keyClue:q.keyClue,distractorRationales:q.distractorRationales})
export const oracleDecisions=questions.filter(q=>assessmentEligible(q)&&(q.topicId==='d669-s2-l3-9'||q.lessonId==='d669-s2-l3-9'||q.topicId==='d669-s2-l2-2'||q.lessonId==='d669-s2-l2-2')&&q.format==='wgu-scenario').map(adapt)
export const councilDecisions:Decision[]=interventionDecisions
export const trialDecisions=(attempts:Parameters<typeof wholeCourseTest>[0]=[])=>wholeCourseTest(attempts).map(adapt)

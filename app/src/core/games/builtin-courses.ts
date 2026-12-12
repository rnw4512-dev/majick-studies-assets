import {courseRegistry} from './course-activities'
import {forgeActivities,patternActivities} from './d669-manipulatives'
import {pillars,rope} from './d669-matching'
import {oracleDecisions,councilDecisions} from './d669-decisions'
export const builtInCourses=courseRegistry([{id:'D669',title:'Early Literacy Methods',forge:forgeActivities,pattern:patternActivities,pillars,rope,diagnosis:oracleDecisions,council:councilDecisions}])

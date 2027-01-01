import { courseRegistry } from './course-activities'
import { withD670ForgeTransfer } from './d670-forge-transfer'
import { forgeActivities, patternActivities } from './d669-manipulatives'
import { pillars, rope } from './d669-matching'
import { oracleDecisions, councilDecisions } from './d669-decisions'
import {
  d670Forge,
  d670Pattern,
  d670Lenses,
  d670WritingRope,
  d670Oracle,
  d670Council,
  d670Cards,
} from './d670-activities'
export const builtInCourses = courseRegistry([
  {
    id: 'D669',
    title: 'Elementary Literacy Curriculum',
    forge: forgeActivities,
    pattern: patternActivities,
    pillars,
    rope,
    diagnosis: oracleDecisions,
    council: councilDecisions,
  },
  {
    id: 'D670',
    title: 'Elementary Literacy Methods',
    forge: d670Forge.map(withD670ForgeTransfer),
    pattern: d670Pattern,
    pillars: d670Lenses,
    rope: d670WritingRope,
    diagnosis: d670Oracle,
    council: d670Council,
    cards: d670Cards,
  },
])

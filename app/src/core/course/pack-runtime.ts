// Adapt a verified private pack to the existing study engines.
import { studyCourses } from '../course-ids'
import { createCourseContent } from './content'
import { createStudyEngine } from './study'
import { createCourseTools } from './tools'
import { createPrivateGrimoire } from '../scholars-grimoire'
import { previewCoursePack, type CoursePackV1 } from './pack-import'
import { createPrivateApplied } from './private-applied'
import { createPrivateRehearsal } from './private-rehearsal'

export function createPackRuntime(
  candidate: unknown,
  previous?: CoursePackV1,
  builtInIds: readonly string[] = studyCourses.filter(c => c.id !== 'D669').map(c => c.id),
) {
  const preview = previewCoursePack(candidate, previous)
  if (!preview.valid || !preview.pack) return { issues: preview.issues, runtime: undefined }
  const pack = preview.pack
  // Never let an import replace the existing compiled courses or their save namespaces.
  if (pack.id === 'D669' && pack.title.trim().toLowerCase() !== 'early literacy methods')
    return { issues: [{ path: 'title', reason: 'D669 is reserved for Early Literacy Methods.' }], runtime: undefined }
  if (builtInIds.includes(pack.id))
    return {
      issues: [{ path: 'id', reason: 'A built-in course cannot be replaced by an imported pack.' }],
      runtime: undefined,
    }
  const content = createCourseContent(pack)
  const privateApplied = createPrivateApplied(pack)
  const namespace = 'imported:' + pack.id.toLowerCase()
  const study = createStudyEngine(content, {
    course: pack.id,
    key: namespace + ':studyV1',
    receipts: namespace,
    rewards: true,
    memoryKey: namespace + ':memoryVaultV1',
    useBlueprintLength: true,
  })
  const grimoire = createPrivateGrimoire(
    namespace + ':grimoireV1',
    pack.questions.map(q => q.id),
  )
  return {
    issues: [],
    runtime: {
      id: pack.id,
      title: pack.title,
      label: pack.id + ' · ' + pack.title,
      assessment: pack.assessment,
      content,
      study,
      tools: createCourseTools(content, study, s => grimoire.read(s).pins),
      grimoire,
      privateApplied,
      privateRehearsal: createPrivateRehearsal(pack),
      architect: privateApplied.architect,
      // New packs opt into exam day only when an actual approved OA blueprint exists.
      // Classic games are not enabled until the reusable game registry is connected.
      features: { examDay: pack.assessment === 'OA' && !!pack.blueprint },
    },
  }
}

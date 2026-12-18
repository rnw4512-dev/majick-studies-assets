// D669's supplied study resources (activity packs, source documents, hands-on scenarios) and which
// lesson topics show which activity packs. Other courses can supply resources in the same shape.
import activities from '../../content/courses/d669/activities.json'
import documents from '../../content/courses/d669/source-documents.json'
import supplemental from '../../content/courses/d669/supplemental-practice.json'

const activityTopics: Record<string, string> = {
  'd669-s2-l3-8': 'lesson-3-8',
  'd669-s2-l3-9': 'lesson-3-9',
}

export const d669Resources = {
  /** Activity packs and structured teaching tasks. */
  activities,
  documents,
  handsOn: supplemental.handsOn,
  /** Activity packs that accompany a lesson topic. */
  lessonActivities(topicId: string | undefined) {
    if (!topicId) return []
    if (topicId === 'd669-s2-phonics-detail')
      return activities.packs.filter(p => ['lesson-3-3', 'lesson-3-4', 'lesson-3-6'].includes(p.id))
    const id = activityTopics[topicId]
    return id ? activities.packs.filter(p => p.id === id || p.id === id + '-video') : []
  },
}

export type CourseResources = typeof d669Resources

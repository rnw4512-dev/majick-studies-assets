<script lang="ts">
  // The Whispering Library: the story mode of the chosen course, or of a course that has one.
  import WhisperingLibrary from '../study/WhisperingLibrary.svelte'
  import { courses, courseById } from '../../core/courses'
  import { courseChoice } from './course-choice.svelte'
  import type { PanelProps } from './panels'

  let { workspace, store, onWorkspace, onCorrect }: PanelProps = $props()
  let chosen = $derived(courseById(courseChoice.id))
  let course = $derived(chosen.story ? chosen : courses.find(c => c.story)!)
</script>

{#key course.id}
  <WhisperingLibrary {course} {workspace} {store} {onWorkspace} {onCorrect} />
{/key}

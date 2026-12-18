<script lang="ts">
  // Learning Observatory: progress for the chosen course.
  import LearningObservatory from '../study/LearningObservatory.svelte'
  import CoursePicker from './CoursePicker.svelte'
  import { courseById } from '../../core/courses'
  import { courseChoice } from './course-choice.svelte'
  import type { PanelProps } from './panels'

  let { workspace, store, onWorkspace }: PanelProps = $props()
  let course = $derived(courseById(courseChoice.id))
</script>

<CoursePicker />
{#key course.id}
  <LearningObservatory {course} {workspace} {store} {onWorkspace} />
{/key}

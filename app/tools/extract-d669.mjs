import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { runInNewContext } from 'node:vm'

const packs = [
  'd669-lesson33.js', 'd669-lesson34.js', 'd669-lesson36.js',
  'd669-lesson38.js', 'd669-lesson39.js', 'd669-video-vocab-comprehension.js'
].map(name => 'course-packs/' + name)
const readLegacy = path => readFileSync(new URL('../../current-site/' + path, import.meta.url), 'utf8')

// Only run checked-in content declarations. The context exposes no browser,
// filesystem, process, network or application save adapters.
function run(source, path, context) {
  runInNewContext(source, context, {
    filename: path, timeout: 1000, contextCodeGeneration: { strings: false, wasm: false }
  })
}

function between(path, start, end) {
  const source = readLegacy(path)
  const from = source.indexOf(start)
  const to = source.indexOf(end, from)
  assert(from >= 0 && to > from, 'Missing content declaration in ' + path)
  return source.slice(from, to)
}

export function extractD669() {
  const activities = []
  const window = { MajickCourseActivityPlayer: { register: pack => activities.push(pack) } }
  const context = { window }
  for (const path of ['course-packs/d669-course.js', 'course-packs/d669-source-documents.js', ...packs, 'lesson-activity-bank.js']) {
    run(readLegacy(path), path, context)
  }

  // The manager points to the seed and reconciles older copies from it.
  // Capture the catalog entry without running the manager's storage logic.
  const catalogPath = 'courseManager.js'
  const catalog = between(catalogPath, 'const COURSE_CATALOG=', '\nconst E=')
  run(catalog + '\nwindow.catalog = COURSE_CATALOG;', catalogPath, context)
  const course = window.catalog.D669
  assert.equal(course, window.MajickCourseSources.D669)
  assert.equal(course.id, 'D669')

  const documents = window.MajickCourseSources.documents.D669.map(entry => {
    assert.match(entry.path, /^\.\/course-content\/D669\/[\w-]+\.json$/)
    return { ...entry, document: JSON.parse(readLegacy(entry.path.slice(2))) }
  })
  const documentDirectory = new URL('../../current-site/course-content/D669/', import.meta.url)
  assert.deepEqual(Array.from(documents, document => document.path.split('/').at(-1)).sort(),
    readdirSync(documentDirectory).filter(name => name.endsWith('.json')).sort())
  assert(activities.every(pack => pack.courseId === 'D669'))
  const tasks = window.MajickLessonActivities.tasks.filter(task => task.course === 'D669')

  const realmPath = 'game-realm.js'
  const realm = between(realmPath, 'const D669_PILLAR_CASES=', '  globalThis.startD669PillarSort')
  run(realm + '\nwindow.realm = { pillars: D669_PILLARS, pillarCases: D669_PILLAR_CASES, diagnosisCases: D669_DIAGNOSIS_CASES };', realmPath, context)

  const handsOnPath = 'universal-hands-on.js'
  run(between(handsOnPath, 'const catalog=', '\nconst safe=') + '\nwindow.handsOn = catalog.D669;', handsOnPath, context)

  return JSON.parse(JSON.stringify({
    course,
    activities: { packs: activities, tasks },
    'source-documents': documents,
    'supplemental-practice': { realm: window.realm, handsOn: window.handsOn }
  }))
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const destination = new URL('../content/courses/d669/', import.meta.url)
  mkdirSync(destination, { recursive: true })
  for (const [name, data] of Object.entries(extractD669())) {
    const path = new URL(name + '.json', destination)
    const json = JSON.stringify(data, null, 2) + '\n'
    if (process.argv.includes('--check')) assert.equal(readFileSync(path, 'utf8'), json, name + '.json differs from legacy source')
    else writeFileSync(path, json)
  }
}

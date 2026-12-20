import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap(f => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]))

// A relative path inside CSS resolves against the stylesheet's folder (/assets/), so a scene image passed to
// CSS as url("./assets/...") loads /assets/assets/... and never shows. Screens must use cssImage() instead.
describe('scene images in CSS', () => {
  it('never builds a CSS url() from a relative path by hand', () => {
    const offenders = files('src/ui').filter(f => f.endsWith('.svelte') && /'url\("' \+/.test(readFileSync(f, 'utf8')))
    expect(offenders).toEqual([])
  })
})

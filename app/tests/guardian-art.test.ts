import { it, expect } from 'vitest'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('../../', import.meta.url))
const ids = ['aurelia', 'briar', 'cascade', 'prism', 'rook', 'solara', 'solstice', 'velora', 'vesper', 'zephyr']
it('all ten intact reference banners are identical to the locked original and recorded in provenance', () => {
  const dir = join(root, 'app/public/assets/guardians/evolution_banners')
  const record = readFileSync(join(dir, '../PROVENANCE.md'), 'utf8')
  expect(readdirSync(dir).sort()).toEqual(ids.map(id => id + '-evolution.webp').sort())
  // The published Aetheria mirror ships app/ only (no frozen current-site/): there the recorded sha256 is the reference.
  const originals = join(root, 'current-site/assets/familiars/evolution_banners')
  for (const id of ids) {
    const name = id + '-evolution.webp',
      hash = createHash('sha256')
        .update(readFileSync(join(dir, name)))
        .digest('hex')
    expect(record).toMatch(new RegExp(name.replace('.', '\\.') + '[^\\n]*' + hash))
    if (existsSync(originals))
      expect(
        createHash('sha256')
          .update(readFileSync(join(originals, name)))
          .digest('hex'),
      ).toBe(hash)
  }
  expect(readdirSync(join(dir, '../evolution_stages')).filter(n => n.endsWith('.webp'))).toHaveLength(50)
})
it('no Svelte creature renderer references cropped evolution cards', () => {
  function check(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) check(path)
      else if (entry.name.endsWith('.svelte'))
        expect(readFileSync(path, 'utf8'), path).not.toContain('evolution_stages/')
    }
  }
  check(join(root, 'app/src'))
})

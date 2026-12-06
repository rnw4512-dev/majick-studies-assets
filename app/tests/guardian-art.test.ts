import {it,expect} from 'vitest'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../../',import.meta.url))
const ids=['aurelia','briar','cascade','prism','rook','solara','solstice','velora','vesper','zephyr']
it('all ten intact reference banners are identical to the locked original and recorded in provenance',()=>{
 const dir=join(root,'app/public/assets/guardians/evolution_banners')
 const record=readFileSync(join(dir,'../PROVENANCE.md'),'utf8')
 expect(readdirSync(dir).sort()).toEqual(ids.map(id=>id+'-evolution.webp').sort())
 for(const id of ids){const name=id+'-evolution.webp',source=readFileSync(join(root,'current-site/assets/familiars/evolution_banners',name)),copy=readFileSync(join(dir,name));const hash=createHash('sha256').update(source).digest('hex');expect(createHash('sha256').update(copy).digest('hex')).toBe(hash);expect(record).toContain(hash)}
 expect(readdirSync(join(dir,'../evolution_stages')).filter(n=>n.endsWith('.webp'))).toHaveLength(50)
})
it('no Svelte creature renderer references cropped evolution cards',()=>{
 function check(dir:string){for(const entry of readdirSync(dir,{withFileTypes:true})){const path=join(dir,entry.name);if(entry.isDirectory())check(path);else if(entry.name.endsWith('.svelte'))expect(readFileSync(path,'utf8'),path).not.toContain('evolution_stages/')}}
 check(join(root,'app/src'))
})

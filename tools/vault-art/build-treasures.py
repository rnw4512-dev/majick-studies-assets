"""Builds app/public/assets/rewards/** (resized copies) and app/src/core/treasures.json
from the owner's reward art in current-site/ (read-only). Run from the repo root."""
import hashlib, json, re
from pathlib import Path
from PIL import Image
SRC = Path('current-site'); OUT = Path('app/public/assets/rewards'); MAX = 320
core = (SRC / 'reward-core.js').read_text()
base = core[core.index('const TREASURES=['):core.index('];', core.index('const TREASURES=['))]
items = []
for m in re.finditer(r"\{id:'([^']+)',name:(?:'([^']*)'|\"([^\"]*)\"),kind:'([^']+)',rarity:'([^']+)'", base):
    items.append({'id': m[1], 'name': m[2] or m[3], 'kind': m[4], 'rarity': m[5], 'collection': 'scholar', 'src': f'assets/rewards/items/{m[1]}.webp'})
for c in ['aurelia', 'solstice']:
    for it in json.loads((SRC / f'assets/rewards/{c}/collection-manifest.json').read_text())['items']:
        items.append({'id': it['id'], 'name': it['name'], 'kind': it['kind'], 'rarity': it['rarity'], 'collection': c, 'src': it['image']})
out, sums = [], []
for it in items:
    src = SRC / it['src']
    if not src.exists():
        print('skip (no owner art):', it['id']); continue
    folder = 'items' if it['collection'] == 'scholar' else it['collection']
    dest = OUT / folder / src.name
    dest.parent.mkdir(parents=True, exist_ok=True)
    im = Image.open(src).convert('RGBA'); im.thumbnail((MAX, MAX), Image.LANCZOS)
    im.save(dest, 'WEBP', quality=88, method=6)
    rel = dest.relative_to(OUT).as_posix()
    sums.append(f"{hashlib.sha256(src.read_bytes()).hexdigest()}  {it['src']}  ->  {rel}")
    out.append({k: it[k] for k in ['id', 'name', 'kind', 'rarity', 'collection']} | {'art': 'assets/rewards/' + rel})
Path('app/src/core/treasures.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
(OUT / 'SOURCE-SHA256').write_text('\n'.join(sums) + '\n')
print(len(out), 'treasures')

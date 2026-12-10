# Add the approved Dec 10 complete-wardrobe layers (fixed by clean_v4.py / lining.py) to the avatar catalog.
from PIL import Image; import json, os, hashlib
APP='/home/claude/rnw4512-dev/majick-studies-assets/app'; OUT=APP+'/public/assets/avatar'
d=json.load(open('/tmp/z5/w/manifest.json'))
SLOT={'tops':'top','vests':'top','dresses':'dress','outerwear':'outerwear','bottoms':'bottom'}
SKIP={'vest-cream-draped'}  # leftover mannequin pixels by the neck
cat=json.load(open(APP+'/src/core/avatar-catalog.json')); added=0
for i in d['items']:
    if i['id'] in SKIP: continue
    c=SLOT[i['category']]; os.makedirs(f'{OUT}/{c}',exist_ok=True)
    dst=f"{OUT}/{c}/{i['id']}.webp"; Image.open(f"/tmp/z5/fix/{i['id']}.png").save(dst,'WEBP',quality=90,method=6)
    if i['id'] not in {x['id'] for x in cat['categories'][c]}:
        cat['categories'][c].append({'id':i['id'],'name':i['name'][0]+i['name'][1:].lower(),'sha256':hashlib.sha256(open(dst,'rb').read()).hexdigest()}); added+=1
json.dump(cat,open(APP+'/src/core/avatar-catalog.json','w'),indent=1); print(added,{k:len(v) for k,v in cat['categories'].items()})

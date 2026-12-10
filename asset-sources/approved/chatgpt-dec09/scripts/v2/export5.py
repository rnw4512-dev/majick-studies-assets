# Replace the registered pieces with the v5 fit pass, and give every older clothing layer the same contact shadow.
import sys, json, glob, os, hashlib; sys.path.insert(0,'/tmp/z5'); sys.path.insert(0,'/tmp/av3')
from PIL import Image; import numpy as np
from pipeline_v5 import shade
APP='/home/claude/rnw4512-dev/majick-studies-assets/app'; OUT=APP+'/public/assets/avatar'
cat=json.load(open(APP+'/src/core/avatar-catalog.json')); v5={os.path.basename(f)[:-4] for f in glob.glob('/tmp/z5/v5/*.png')}
n5=n_old=0
for c in ('top','bottom','dress','outerwear'):
    for it in cat['categories'][c]:
        dst=f"{OUT}/{c}/{it['id']}.webp"
        if it['id'] in v5: Image.open(f"/tmp/z5/v5/{it['id']}.png").save(dst,'WEBP',quality=90,method=6); n5+=1
        else:
            A=np.array(Image.open(dst).convert('RGBA')).astype(float); Image.fromarray(np.clip(shade(A),0,255).astype(np.uint8)).save(dst,'WEBP',quality=90,method=6); n_old+=1
        it['sha256']=hashlib.sha256(open(dst,'rb').read()).hexdigest()
json.dump(cat,open(APP+'/src/core/avatar-catalog.json','w'),indent=1); print('v5',n5,'older shaded',n_old)

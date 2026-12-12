set -e
cd /home/claude/rnw4512-dev/majick-studies-assets/app
git checkout -q 12ddff2 -- public/assets/avatar src/core/avatar-catalog.json
python3 -I /tmp/rs/prefit.py; rm -rf /tmp/rs/out; python3 -I /tmp/rs/apply.py; python3 -I /tmp/rs/final.py | tail -1; python3 -I /tmp/rs/coat_open.py | tail -1
python3 -I - <<'PY'
import sys,json; sys.argv=['x']
src=open('/tmp/fix4/fix.py').read(); exec(src.split("cat=json.load")[0])
from PIL import Image; import numpy as np
NECK=B.copy(); NECK[:196]=False; NECK[236:]=False; NECK[:,:185]=False; NECK[:,238:]=False
cat=json.load(open(APP+'src/core/avatar-catalog.json'))
for it in cat['categories']['outerwear']:
    A=np.array(Image.open(P+'outerwear/'+it['id']+'.webp').convert('RGBA')); op=A[...,3]>40; span=np.zeros_like(op)
    for y in range(H):
        xs=np.where(op[y])[0]
        if len(xs): span[y,xs[0]:xs[-1]+1]=True
    keep=ndimage.binary_dilation(span,iterations=1)|ndimage.binary_dilation(NECK,iterations=2)
    hands=ARM.copy(); hands[:433]=False; keep|=hands; zone=np.zeros_like(op); zone[190:500]=True; keep|=~zone
    m=np.zeros((H,W,4),np.uint8); m[...,:3]=255; m[...,3]=(ndimage.gaussian_filter(keep.astype(float),.7)*255).astype(np.uint8)
    Image.fromarray(m).save(P+'outerwear/'+it['id']+'-under.webp','WEBP',quality=90,method=6)
PY
cd /tmp/aud2 && for s in "top 100,160,322,520 250 6" "dress 70,160,352,780 250 6" "outerwear 70,160,352,780 250 6"; do python3 -I sheet.py $s >/dev/null; done
python3 -I -c "
from PIL import Image;import subprocess,io
P='/home/claude/rnw4512-dev/majick-studies-assets/app/public/assets/avatar/'
ids=['top-forest-collared-blouse','top-plum-off-shoulder-blouse','top-wine-collared-shirt']
o=Image.new('RGBA',(1200,900),(40,30,60,255))
for r,i in enumerate(ids):
 old=subprocess.run(['git','-C','/home/claude/rnw4512-dev/majick-studies-assets','show','HEAD:app/public/assets/avatar/top/'+i+'.webp'],capture_output=True).stdout
 for k,src in enumerate([io.BytesIO(old),P+'top/'+i+'.webp']):
  im=Image.new('RGBA',(420,920));im.alpha_composite(Image.open(P+'skin/tone4-tan.webp').convert('RGBA'));im.alpha_composite(Image.open(src).convert('RGBA'))
  o.alpha_composite(im.crop((110,270,190,350)).resize((300,300),Image.NEAREST),(k*300,r*300))
  o.alpha_composite(im.crop((232,270,312,350)).resize((300,300),Image.NEAREST),(600+k*300,r*300))
o.save('/tmp/rs/dash.png')"
python3 -I /tmp/rs/lips.py
python3 -I /tmp/rs/shoes3.py
python3 -I /tmp/rs/legfix.py
python3 -I /tmp/rs/makeup.py
python3 -I /tmp/rs/hands.py
python3 -I /tmp/rs/cufflayer.py
python3 -I /tmp/rs/shoes4.py

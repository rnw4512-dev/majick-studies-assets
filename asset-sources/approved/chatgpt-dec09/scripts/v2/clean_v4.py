# Dec 10 complete wardrobe: map each registered layer by ChatGPT's anchors, then the fixes found on inspection:
#  - collars, hoods and straps drawn over her face are trimmed at her jaw (garment pixels above the chin, y < 201,
#    within the head's own outline + 4 px), with a 2 px soft edge;
#  - pants and gowns drawn a little slimmer than her hips: body pixels (not arms/hands) within 8 px of the garment,
#    inside its rows, take the garment's nearest colour so no skin strip shows;
#  - stray slivers of neighbouring art are dropped.
import sys, json, os; sys.path.insert(0,'/tmp/av3'); from map import mapped
from PIL import Image; import numpy as np; from scipy import ndimage
B=np.array(Image.open('/tmp/av2/out/base-tone3-medium.png'))[...,3]>120
BL=np.array(Image.open('/tmp/av2/out/base-tone3-medium.png'))[...,3]>12
HEAD=np.zeros_like(B)
for y in range(0,201):
    xs=np.where(B[y])[0]
    if len(xs): HEAD[y,max(0,xs[0]-4):xs[-1]+5]=True
CORE=np.zeros_like(B)
for y in range(B.shape[0]):
    xs=np.where(BL[y])[0]
    if not len(xs): continue
    segs=np.split(xs,np.where(np.diff(xs)>1)[0]+1); lo,hi=(158,264) if y<425 else (140,282)
    for s in segs:
        if lo<=(s[0]+s[-1])/2<=hi: CORE[y,s[0]:s[-1]+1]=True
CORE[:300]=False
def fix(item):
    A=np.array(mapped('/tmp/z5/w/'+item['file'])).astype(float); cat=item['category']
    soft=ndimage.gaussian_filter(HEAD.astype(float),1.0); A[...,3]*=np.clip(1-soft*1.6,0,1)
    if cat in ('bottoms','dresses'):
        op=A[...,3]>200; d,(iy,ix)=ndimage.distance_transform_edt(~op,return_indices=True)
        rows=op.any(1); fill=CORE&~op&(d<=8)&rows[:,None]
        A[fill,:3]=A[iy[fill],ix[fill],:3]; A[fill,3]=255
    m=A[...,3]>30; lab,k=ndimage.label(m)
    if k>1:
        sz=ndimage.sum(m,lab,range(1,k+1)); keep=ndimage.binary_dilation(np.isin(lab,[i+1 for i,s in enumerate(sz) if s>0.03*sz.max()]),iterations=1)
        A[...,3]=np.where(keep,A[...,3],0)
    return Image.fromarray(A.astype(np.uint8))
if __name__=='__main__':
    d=json.load(open('/tmp/z5/w/manifest.json')); os.makedirs('/tmp/z5/fix',exist_ok=True)
    for i in d['items']: fix(i).save(f"/tmp/z5/fix/{i['id']}.png")
    print(len(d['items']))

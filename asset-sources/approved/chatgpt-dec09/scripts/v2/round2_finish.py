import sys, json; sys.path.insert(0,'/tmp/rep'); sys.path.insert(0,'/tmp/av3'); sys.path.insert(0,'/tmp/z5')
from map import mapped
from PIL import Image; import numpy as np; from scipy import ndimage
src=open('/tmp/rep/repair.py').read(); exec(src.split('JOBS=[]')[0])
SLOT={'tops':'top','vests':'top','dresses':'dress','outerwear':'outerwear'}
SKIP={'dress-forest-pinafore'}
rep={}
for i in json.load(open('a/manifest.json'))['items']:
    if i['id'] in SKIP: continue
    slot=SLOT[i['category']]; A=np.array(mapped('a/'+i['file'])).astype(float)
    m=A[...,3]>60; keep=ndimage.binary_opening(m,structure=np.ones((5,1),bool)); keep=ndimage.binary_dilation(keep,iterations=1)
    A[...,3]=np.where(keep|(~m&ndimage.binary_dilation(keep,iterations=2)),A[...,3],0); A=despeck(A)
    if slot=='top': A=torso_fill(A)
    A=pv.jaw_and_gaps(A,'dresses' if slot=='dress' else 'none')
    rgb=A[...,:3]/255; mx=rgb.max(-1); sat=(mx-rgb.min(-1))/np.maximum(mx,1e-3)
    rep[i['id']]=int(((mx>.82)&(sat<.10)&(A[...,3]>150)).sum()) if not any(w in i['id'] for w in ('ivory','cream')) else -1
    A=pv.shade(A); A=hem_shadow(A)
    Image.fromarray(np.clip(A,0,255).astype(np.uint8)).save(f"fit/{slot}__{i['id']}.png")
print(rep)

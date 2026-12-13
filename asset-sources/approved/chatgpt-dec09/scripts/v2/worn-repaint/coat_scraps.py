# Coats (Dec 12): remove leftover outline rims and loose scraps of fabric lying over her body (lines across the legs,
# floating bits on the shirt), left by earlier cuts. Gold clasps, chains and emblems are kept.
import json, hashlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0,'/tmp/rs/neck')
from coats_fix import SK, gold
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
def clean(A):
    A=A.copy(); G=ndimage.binary_dilation(gold(A),iterations=1)
    body0=ndimage.binary_dilation(SK,iterations=1); body0[:300]=False
    near=ndimage.binary_dilation(A[...,3]>200,iterations=2)
    A[body0&(A[...,3]<200)&~near&~G,3]=0          # see-through lining film and its rims over her legs
    a=A[...,3]>12
    core=ndimage.binary_opening(a,structure=np.ones((4,4)))
    thin=a&~ndimage.binary_dilation(core,iterations=1)
    body=ndimage.binary_dilation(SK,iterations=1); body[:300]=False
    A[thin&body&~G,3]=0
    a=A[...,3]>12; lab,n=ndimage.label(a); sizes=ndimage.sum(a,lab,range(1,n+1))
    for k,s in enumerate(sizes,1):
        comp=lab==k
        if s<120 and (comp&body).sum()>0.5*s and not (comp&G).any(): A[comp,3]=0
    return A
if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json'))
    for it in cat['categories']['outerwear']:
        f=P+'outerwear/'+it['id']+'.webp'; A=np.array(Image.open(f).convert('RGBA'))
        B=clean(A); print(it['id'],int(((A[...,3]>12)&(B[...,3]==0)).sum()))
        Image.fromarray(B).save(f,'WEBP',quality=94,method=6)
        it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest()
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)

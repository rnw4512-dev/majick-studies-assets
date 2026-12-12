# Tights: carry the fabric right out to her skin edge so no thin line of skin shows along the legs.
import json,hashlib,numpy as np
from PIL import Image
from scipy import ndimage
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
SK=np.max([np.array(Image.open(P+f'skin/{t}.webp').convert('RGBA'))[...,3] for t in ['tone1-fair','tone2-light','tone3-medium','tone4-tan','tone5-deep']],axis=0).astype(float)
cat=json.load(open(APP+'src/core/avatar-catalog.json')); n=0
for it in cat['categories']['legwear']:
    if not it['id'].startswith('tights'): continue
    f=P+'legwear/'+it['id']+'.webp'; A=np.array(Image.open(f).convert('RGBA')).astype(float)
    op=A[...,3]>200
    zone=np.zeros(op.shape,bool); ys=np.where(op.any(1))[0]; zone[ys.min()+4:ys.max()+1]=True
    d=ndimage.distance_transform_edt(~op)
    need=zone&(SK>20)&(A[...,3]<SK)&(d<=4)
    core=ndimage.binary_erosion(op,iterations=2)
    _,(iy,ix)=ndimage.distance_transform_edt(~core,return_indices=True)
    A[need,:3]=A[iy[need],ix[need],:3]*0.85; A[need,3]=np.maximum(A[need,3],SK[need])
    Image.fromarray(np.clip(A,0,255).astype(np.uint8)).save(f,'WEBP',quality=94,method=6)
    it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest(); n+=1
json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)
print('tights edged',n)

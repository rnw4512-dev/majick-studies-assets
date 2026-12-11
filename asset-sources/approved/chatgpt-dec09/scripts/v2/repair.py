# ChatGPT's Dec 10 repair layers: map by its anchors, then the standard finishing pass.
import sys, json; sys.path.insert(0,'/tmp/av3'); sys.path.insert(0,'/tmp/z5')
from map import mapped
from PIL import Image; import numpy as np; from scipy import ndimage
import pipeline_v5 as pv
src=open('/tmp/wear/wear.py').read()
BL=pv.BL; BODY=ndimage.binary_dilation(BL,iterations=2)
exec('def hem_shadow'+src.split('def hem_shadow')[1].split('cat=json.load')[0])
def despeck(A,f=.05):
    m=A[...,3]>20; lab,k=ndimage.label(m)
    if k>1:
        sz=ndimage.sum(m,lab,range(1,k+1)); keep=ndimage.binary_dilation(np.isin(lab,[i+1 for i,s in enumerate(sz) if s>f*sz.max()]),iterations=1)
        A[...,3]=np.where(keep,A[...,3],0)
    return A
def torso_fill(A,d_max=10):
    op=A[...,3]>200; d,(iy,ix)=ndimage.distance_transform_edt(~op,return_indices=True)
    span=np.zeros_like(op)
    for y in range(236,336):
        xs=np.where(op[y])[0]
        if len(xs): span[y,xs[0]:xs[-1]+1]=True
    lim=np.zeros_like(op); lim[236:336]=True
    fill=pv.TORSO_FILL&span&~op&(d<=d_max)&lim; A[fill,:3]=A[iy[fill],ix[fill],:3]; A[fill,3]=255; return A
def neck_clear(A,y1=232,hw=34):
    z=np.zeros(A.shape[:2]); z[:y1,211-hw:211+hw+1]=1; z=ndimage.gaussian_filter(z,1.2); A[...,3]*=np.clip(1-z*1.3,0,1); return A
JOBS=[]
for i in json.load(open('p/manifest.json'))['items']:
    if i['category']=='tops': JOBS.append(('p/'+i['file'],'top',i['id']))
for i in json.load(open('o/manifest.json'))['items']:
    if i['id']=='outerwear-cream-cable-cardigan': continue
    JOBS.append(('o/'+i['file'],'top' if i['category']=='tops' else 'outerwear',i['id']))
for i in json.load(open('f/manifest.json'))['items']:
    JOBS.append(('f/'+i['file'],'footwear','tall-boots-'+i['id'].split('-')[-1]))
for f,cat,iid in JOBS:
    A=np.array(mapped(f)).astype(float)
    # drop free-standing lines thinner than 5 px vertically (stray strokes across her hips); fabric is untouched
    m=A[...,3]>60; keep=ndimage.binary_opening(m,structure=np.ones((5,1),bool)); keep=ndimage.binary_dilation(keep,iterations=1)
    A[...,3]=np.where(keep|(~m&ndimage.binary_dilation(keep,iterations=2)),A[...,3],0); A=despeck(A)
    if cat=='top':
        A=torso_fill(A)
        if iid.startswith('hoodie'): A=neck_clear(A)
    A=pv.jaw_and_gaps(A,'bottoms_none') if cat!='footwear' else A
    if cat!='footwear': A=pv.shade(A); A=hem_shadow(A)
    Image.fromarray(np.clip(A,0,255).astype(np.uint8)).save(f'fit/{cat}__{iid}.png')
print(len(JOBS))

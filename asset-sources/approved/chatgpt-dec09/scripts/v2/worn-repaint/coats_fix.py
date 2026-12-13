# Coats, robes and cloaks (Dec 12 neck repair): (1) the back of the collar was painted as a solid dark block over her
# neck; her neck now sits in front of it, so the collar shows only beside the neck and the blouse collar shows on it.
# (2) The front opening (cut earlier as rectangles, with leftover bars across it) is redrawn as one smooth opening
# that follows the coat's own front edges, with a soft fabric-edge shadow. Gold clasps and emblems are kept.
import sys, json, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
SK=np.zeros((920,420),bool)
for t in ['tone1-fair','tone2-light','tone3-medium','tone4-tan','tone5-deep']: SK|=np.array(Image.open(P+'skin/'+t+'.webp'))[...,3]>60
def neck_region():
    N=np.zeros_like(SK)
    for y in range(186,229):
        xs=np.nonzero(SK[y,150:270])[0]+150; runs=np.split(xs,np.nonzero(np.diff(xs)>1)[0]+1)
        r=[r for r in runs if len(r) and r.min()<=211<=r.max()]
        if r and np.ptp(r[0])<60: N[y,r[0].min()+1:r[0].max()]=True
    return N
NECK=neck_region()
def gold(A):
    r,g,b=[A[...,i].astype(float) for i in range(3)]
    return (r>120)&(g>80)&(r-b>60)&(g-b>30)
def smooth_opening(A):
    a=A[...,3]>40; hole=SK&~a; rows={}
    for y in range(229,700):
        if not hole[y,211]:
            continue
        x0=211
        while x0>150 and hole[y,x0-1]: x0-=1
        x1=211
        while x1<270 and hole[y,x1+1]: x1+=1
        if x1-x0<60: rows[y]=(x0,x1)
    if len(rows)<8: return None
    ys=np.array(sorted(rows))
    # segments: join gaps up to 8 rows (bars), keep longer gaps (clasps, knots)
    segs=[[ys[0],ys[0]]]
    G=gold(A)
    for y in ys[1:]:
        gap=G[segs[-1][1]+1:y,195:228].sum()
        if y-segs[-1][1]<=8 or (y-segs[-1][1]<=24 and gap<6): segs[-1][1]=y
        else: segs.append([y,y])
    M=np.zeros(a.shape,float)
    for s0,s1 in segs:
        if s1-s0<6: continue
        yy=np.arange(s0,s1+1); k=[y for y in yy if y in rows]
        lo=np.interp(yy,k,[rows[y][0] for y in k]); hi=np.interp(yy,k,[rows[y][1] for y in k])
        lo=ndimage.gaussian_filter1d(ndimage.median_filter(lo,15,mode='nearest'),4,mode='nearest')
        hi=ndimage.gaussian_filter1d(ndimage.median_filter(hi,15,mode='nearest'),4,mode='nearest')
        for i,y in enumerate(yy):
            xs=np.arange(420); M[y]=np.clip(np.minimum(xs-lo[i]+0.5,hi[i]-xs+0.5),0,1)
    return M
def fix(cid):
    f=P+'outerwear/'+cid+'.webp'; A=np.array(Image.open(f).convert('RGBA')).astype(float)
    U=np.array(Image.open(P+'outerwear/'+cid+'-under.webp').convert('RGBA'))
    keep=gold(A.astype(np.uint8))
    M=smooth_opening(A.astype(np.uint8))
    clear=NECK.astype(float)
    if M is not None: clear=np.maximum(clear,M*(~keep))
    clear=np.maximum(clear,ndimage.gaussian_filter(NECK.astype(float),0.6)*NECK)
    A[...,3]*=1-clear
    # soft fabric-edge shadow just inside the coat along the new opening/neck
    edge=ndimage.binary_dilation(clear>0.5,iterations=2)&(A[...,3]>40)&~(clear>0.5)
    A[edge,:3]*=0.72
    out=A.clip(0,255).astype(np.uint8)
    ua=U[...,3].astype(float); ua=np.maximum(ua,clear*255); U[...,3]=ua.astype(np.uint8); U[...,:3]=255
    return out,U
if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json')); n=0
    for it in cat['categories']['outerwear']:
        out,U=fix(it['id'])
        Image.fromarray(out).save(P+'outerwear/'+it['id']+'.webp','WEBP',quality=94,method=6)
        Image.fromarray(U).save(P+'outerwear/'+it['id']+'-under.webp','WEBP',quality=90,method=6)
        it['sha256']=hashlib.sha256(open(P+'outerwear/'+it['id']+'.webp','rb').read()).hexdigest(); n+=1
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1); print('coats fixed',n)

# The arm goes INTO the sleeve: each sleeve that reaches her wrist gets an opening at the cuff (the dark inside of the
# sleeve shows around the wrist), and its front rim becomes a separate "<id>-cuff" layer that is drawn over her hands
# layer, so the wrist disappears into the sleeve instead of the sleeve lying on top of the arm. The rim casts a soft
# shadow on the wrist. Works on the finished tops and dresses.
import json, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
B=np.array(Image.open(P+'skin/tone3-medium.webp').convert('RGBA'))[...,3]>60
H,W=B.shape; YY,XX=np.mgrid[0:H,0:W]
HAND_TOP=415.5                         # hands layer starts here (hands.py uses the same value)
ZONES=[XX<141,XX>281]
def cuff_for(A):
    A=A.copy(); C=np.zeros_like(A); any_side=False
    for zone in ZONES:
        op=(A[...,3]>128)&zone
        arm=[x for x in range(W) if zone[0,x] and B[425,x]]
        aL,aR=min(arm),max(arm)
        cols=[x for x in range(max(0,aL-9),min(W,aR+8)) if zone[0,x] and op[405,x]]
        yb={}
        for x in cols:
            y=405
            while y<500 and op[y+1,x]: y+=1
            yb[x]=y
        # Dec 13: a column whose fabric runs on past y 490 is a skirt or drape beside her hand, not a sleeve end;
        # it is left out, so no rectangle of skirt is drawn over her hand
        cols=[x for x in cols if yb[x]<490]
        wrist=[x for x in cols if yb[x]>=420]
        if len(wrist)<8: continue
        any_side=True
        xl,xr=min(wrist),max(wrist); c=(xl+xr)/2; hw=max(4,(xr-xl)/2)
        fabric=np.median(A[[yb[x]-6 for x in wrist],wrist,:3],axis=0).astype(float)
        # the sleeve itself (only its own columns, down to its hem) is drawn again in front of her hands
        for x in cols:
            for y in range(int(HAND_TOP),yb[x]+1):
                if A[y,x,3]>0: C[y,x]=A[y,x]
        for x in wrist:
            y=yb[x]
            C[y,x,:3]=(C[y,x,:3]*0.62).astype(np.uint8)                       # rim edge
            if C[y-1,x,3]: C[y-1,x,:3]=np.clip(C[y-1,x,:3]*1.14+4,0,255).astype(np.uint8)   # rolled rim highlight
        # under the rim: the inside of the sleeve shows beside the wrist, and the wrist is in the sleeve's shadow
        sh=np.zeros((H,W)); inside=np.zeros((H,W))
        for x in wrist:
            for k,a in enumerate((0.62,0.45,0.28,0.14)):
                y=yb[x]+1+k
                if B[y,x]: sh[y,x]=a
                elif k<2 and xl+1<=x<=xr-1: inside[y,x]=0.9-0.3*k
        sh=ndimage.gaussian_filter(sh,0.45)*B
        m=(inside>0)
        C[m,:3]=(fabric*0.22).astype(np.uint8); C[m,3]=(inside[m]*255).astype(np.uint8)
        m=(sh>0.02)&(C[...,3]==0)
        C[m,:3]=(16,9,14); C[m,3]=(sh[m]*255).astype(np.uint8)
    return A,(C if any_side else None)
if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json')); n=0
    for c in ('top','dress'):
        for it in cat['categories'][c]:
            f=P+c+'/'+it['id']+'.webp'
            A,C=cuff_for(np.array(Image.open(f).convert('RGBA')))
            it.pop('cuff',None)
            if C is None: continue
            g=P+c+'/'+it['id']+'-cuff.webp'; Image.fromarray(C).save(g,'WEBP',quality=92,method=6)
            it['cuff']=True; n+=1
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)
    print('cuff layers',n)

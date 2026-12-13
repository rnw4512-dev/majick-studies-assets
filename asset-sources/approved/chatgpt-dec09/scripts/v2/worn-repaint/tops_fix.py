# Vests and hoodies (Dec 12 neck repair): the neckline was a blocky square notch filled with the garment's dark inner
# lining, cut flat across the base of her neck. The lining inside the neckline is removed so her skin shows there, and
# the neckline edge is redrawn as a smooth curve from the two front edges down to the V, with a soft fabric-edge shadow.
import json, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
IDS=['vest-plum','vest-black-brocade','vest-wine-laced','vest-navy-double-breasted','vest-forest-embroidered','hoodie-black-zip']
def lum(A): return A[...,:3].astype(float)@[.3,.59,.11]
def gold(A):
    r,g,b=[A[...,i].astype(float) for i in range(3)]
    return (r>120)&(g>80)&(r-b>60)&(g-b>30)
def neckline(A,cid):
    a=A[...,3]>40; L=lum(A); G=gold(A)
    # dark lining connected to the top edge of the garment in the central neck band
    band=np.zeros(a.shape,bool); band[222:262,190:233]=True
    dark=a&(L<58)&~ndimage.binary_dilation(G,iterations=1)&band
    lab,n=ndimage.label(dark)
    top=set(np.unique(lab[222:236][lab[222:236]>0]))
    hole=np.isin(lab,list(top))
    # also the transparent notch itself
    hole|=band&~a&(np.arange(920)[:,None]>=222)
    if not hole.any(): return None
    # smooth U/V: per column, lowest hole row, smoothed across columns
    cols=np.nonzero(hole.any(0))[0]; low=np.array([np.nonzero(hole[:,x])[0].max() for x in cols],float)
    low=ndimage.gaussian_filter1d(np.maximum.accumulate(low[:len(low)//2+1]).tolist()+np.maximum.accumulate(low[len(low)//2+1:][::-1])[::-1].tolist(),2.0)
    M=np.zeros(a.shape,float); yy=np.arange(920)
    for x,l in zip(cols,low): M[:,x]=np.clip(l+0.5-yy,0,1)*(yy>=200)
    M=ndimage.gaussian_filter(M,0.5)*(band|hole)
    return M
SAME_CUT={'vest-black-brocade':'vest-plum'}   # black lining is as dark as the black vest; all vests share one cut
def fix(cid,orig=None):
    A=np.array(Image.open(P+'top/'+cid+'.webp').convert('RGBA')).astype(float)
    src=SAME_CUT.get(cid)
    M=neckline(np.array(Image.open(orig(src) if orig else P+'top/'+src+'.webp').convert('RGBA')),src) if src else neckline(A.astype(np.uint8),cid)
    if M is None: return None
    A[...,3]*=1-M
    edge=ndimage.binary_dilation(M>0.5,iterations=2)&(A[...,3]>40)&~(M>0.5)
    A[edge,:3]*=0.75
    return A.clip(0,255).astype(np.uint8)
import sys
ORIG=(lambda i: sys.argv[1]+'/'+i+'.webp') if len(sys.argv)>1 else None   # folder of the untouched tops (needed when re-run)
if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json'))
    for it in cat['categories']['top']:
        if it['id'] not in IDS: continue
        out=fix(it['id'],ORIG)
        if out is None: print('skip',it['id']); continue
        f=P+'top/'+it['id']+'.webp'; Image.fromarray(out).save(f,'WEBP',quality=94,method=6)
        it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest()
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1); print('tops fixed')

# Open collars whose back was painted as a dark band across her neck: her neck now sits in front of it (as on coats).
OPEN_COLLAR=['top-forest-collared-blouse','top-wine-collared-shirt']
def open_collar(cid):
    import sys; sys.path.insert(0,'/tmp/rs/neck')
    from coats_fix import NECK
    A=np.array(Image.open(P+'top/'+cid+'.webp').convert('RGBA')).astype(float)
    N=NECK&(np.arange(920)[:,None]<226)
    xs=np.nonzero(N[225])[0]; c=(xs.min()+xs.max())/2; hw=(xs.max()-xs.min())/2+1
    for x in xs:                                  # the cut curves down at the front like a neckline, not a flat line
        d=7*(1-((x-c)/hw)**2); N[226:226+int(round(d)),x]=True
    N=np.clip(ndimage.gaussian_filter(N.astype(float),0.7)+N,0,1)
    A[...,3]*=1-N; N=N>0.5
    edge=ndimage.binary_dilation(N,iterations=2)&(A[...,3]>40)&~N
    A[edge,:3]*=0.8
    return A.clip(0,255).astype(np.uint8)
if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json'))
    for it in cat['categories']['top']:
        if it['id'] in OPEN_COLLAR:
            f=P+'top/'+it['id']+'.webp'; Image.fromarray(open_collar(it['id'])).save(f,'WEBP',quality=94,method=6)
            it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest()
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1); print('open collars fixed')

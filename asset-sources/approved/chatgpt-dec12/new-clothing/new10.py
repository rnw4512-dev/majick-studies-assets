# Ten new garments from ChatGPT's Aetheria_01_Clothing package (painted on her standing body): mapped onto the avatar,
# cleaned, with two neck fixes (plum hoodie collar no longer covers her chin; the open zip of the forest hoodie no
# longer shows a black hole), sleeve-end layers so her hands come out of the sleeves, and an under-mask for the cloak.
import sys, os, json, hashlib, glob
sys.path.insert(0,'/tmp/rs'); sys.path.insert(0,'/tmp/rs/neck')
sys.path.insert(0,'/home/claude/rnw4512-dev/majick-studies-assets/asset-sources/approved/chatgpt-dec09/scripts/v2/worn-repaint')
import numpy as np
from PIL import Image
from scipy import ndimage
from fit887 import mapped, clean, dehalo, dethread
from coats_fix import NECK, gold
from cufflayer import cuff_for
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
SRC=sys.argv[1]
ITEMS=[('bottom','bottom-black-arcane-jeans','Black arcane jeans'),
       ('bottom','bottom-black-training-cargo','Black training cargo pants'),
       ('bottom','bottom-indigo-celestial-jeans','Indigo celestial jeans'),
       ('dress','dress-plum-scholar-day','Plum scholar day dress'),
       ('dress','dress-wine-celestial-ballgown','Wine celestial ballgown'),
       ('outerwear','outerwear-plum-celestial-cloak','Plum celestial cloak'),
       ('top','top-forest-starbound-zip-hoodie','Forest starbound zip hoodie'),
       ('top','top-navy-training-jacket','Navy training jacket'),
       ('top','top-plum-celestial-hoodie','Plum celestial hoodie'),
       ('top','vest-forest-brocade','Forest brocade vest')]
SUB={'bottom':'bottoms','dress':'dresses','outerwear':'outerwear','top':'tops'}
def lum(A): return A[...,:3].astype(float)@[.3,.59,.11]
def soft_clear(A,M):
    A=A.astype(float); M=np.clip(ndimage.gaussian_filter(M.astype(float),0.6)+M,0,1)
    A[...,3]*=1-M
    edge=ndimage.binary_dilation(M>0.5,iterations=2)&(A[...,3]>40)&~(M>0.5); A[edge,:3]*=0.75
    return A.clip(0,255).astype(np.uint8)
def neck_front(A):          # her chin and neck in front of a high collar
    M=NECK.copy(); M[229:]=False; M[:186,180:243]|=A[:186,180:243,3]>0
    return soft_clear(A,M)
def open_zip(A):            # dark inside of the hood showing through the open zip -> her chest shows there
    band=np.zeros(A.shape[:2],bool); band[222:300,192:231]=True
    dark=(A[...,3]>40)&(lum(A)<48)&~ndimage.binary_dilation(gold(A),iterations=1)&band
    lab,_=ndimage.label(dark); top=np.unique(lab[222:236][lab[222:236]>0])
    R=np.isin(lab,top); N=NECK.copy(); N[229:]=False; R|=N          # neck and opening as one shape, smoothed together
    R[:200]=False; ys=np.nonzero(R.any(1))[0]
    lo=np.array([np.nonzero(R[y])[0].min() for y in ys],float); hi=np.array([np.nonzero(R[y])[0].max() for y in ys],float)
    lo=ndimage.gaussian_filter1d(ndimage.median_filter(lo,13,mode='nearest'),4,mode='nearest')
    hi=ndimage.gaussian_filter1d(ndimage.median_filter(hi,13,mode='nearest'),4,mode='nearest')
    M=np.zeros(R.shape,float); xs=np.arange(R.shape[1])
    for y,l,h in zip(ys,lo,hi): M[y]=np.clip(np.minimum(xs-l+0.5,h-xs+0.5),0,1)
    return soft_clear(neck_front(A),M)
def under_mask(A):          # clothes under the cloak only show inside its outline or away from her arms
    B=np.array(Image.open(P+'skin/tone3-medium.webp'))[...,3]>60
    coat=ndimage.binary_dilation(A[...,3]>40,iterations=1)
    zone=np.zeros_like(B); zone[200:500,:160]=True; zone[200:500,263:]=True
    hand=np.zeros_like(B); hand[432:,:]=True
    under=coat|~zone|hand
    m=np.zeros(A.shape,np.uint8); m[...,:3]=255; m[...,3]=(ndimage.gaussian_filter(under.astype(float),.7)*255).astype(np.uint8)
    return m
if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json'))
    for c,iid,name in ITEMS:
        sub='vests' if iid.startswith('vest') else SUB[c]
        A=np.array(clean(dethread(dehalo(mapped(SRC+sub+'/'+iid+'-standing.png')))))
        if iid=='top-plum-celestial-hoodie': A=neck_front(A)
        if iid=='top-forest-starbound-zip-hoodie': A=open_zip(A)
        entry={'id':iid,'name':name}
        C=None
        if c in('top','dress'): A,C=cuff_for(A)
        f=P+c+'/'+iid+'.webp'; Image.fromarray(A).save(f,'WEBP',quality=94,method=6)
        entry['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest()
        if C is not None: Image.fromarray(C).save(P+c+'/'+iid+'-cuff.webp','WEBP',quality=92,method=6); entry['cuff']=True
        if c=='outerwear': Image.fromarray(under_mask(A)).save(P+c+'/'+iid+'-under.webp','WEBP',quality=90,method=6)
        lst=cat['categories'][c]; lst[:]=[e for e in lst if e['id']!=iid]+[entry]
        print(iid,'cuff' if C is not None else '')
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)

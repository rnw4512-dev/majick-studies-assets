# Older cloaks and robes (Dec 13): the dark back lining painted hanging between her legs is removed (between the legs
# only the background shows, as with the repainted coats), and loose scraps of fabric beside her shins are dropped.
# Repainted ChatGPT coats and the closed purple robe are left alone. Gold is kept.
import sys, json, hashlib
sys.path.insert(0,'/tmp/rs/neck')
import numpy as np
from PIL import Image
from scipy import ndimage
from coats_fix import SK, gold
from coat_scraps import clean as scraps
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
HEM={'outerwear-forest-fur-collar-cape':565,'outerwear-wine-hooded-cloak':595}   # back lining hangs below the front panels here
IDS=['outerwear-forest-fur-collar-cape','outerwear-wine-hooded-cloak','robe-burgundy-gold','cloak-purple-fur','robe-black-fur','robe-forest-embroidered']
def fix(A,iid=''):
    A=A.copy(); a=A[...,3]>12; G=ndimage.binary_dilation(gold(A),iterations=1)
    gap=np.zeros(a.shape,bool)
    for y in range(470,780):
        xs=np.nonzero(SK[y,150:275])[0]+150
        runs=[r for r in np.split(xs,np.nonzero(np.diff(xs)>1)[0]+1) if len(r)>3]
        if len(runs)>=2: gap[y,runs[0].max()+1:runs[-1].min()]=True
    # the gap grows a little upward/downward so the cut has no hard top edge; panels in front of a leg are untouched
    A[gap&~G,3]=0
    if iid in HEM:                       # dark back lining hanging beside her shins below the front panels
        L=A[...,:3].astype(float)@[.3,.59,.11]; near=np.zeros(a.shape,bool)
        for y in range(HEM[iid],780):
            xs=np.nonzero(SK[y,140:285])[0]+140
            if len(xs): near[y,max(0,xs.min()-20):xs.max()+21]=True
        M=near&(L<60)&~G; M=ndimage.binary_opening(M,iterations=1)|(near&(A[...,3]<60))
        A[...,3]=np.where(M,0,A[...,3])
    a=A[...,3]>12; lab,n=ndimage.label(a); sizes=ndimage.sum(a,lab,range(1,n+1))
    big=int(np.argmax(sizes))+1
    for k,s in enumerate(sizes,1):
        comp=lab==k
        if k!=big and s<600 and np.nonzero(comp)[0].mean()>450 and not (comp&G).any(): A[comp,3]=0
    A=scraps(A)                          # thin leftover lines and rims over her legs
    a=A[...,3]>12; core=ndimage.binary_dilation(ndimage.binary_opening(a,structure=np.ones((7,7))),iterations=1)
    stub=a&~core&SK; stub[:470]=False; A[stub&~ndimage.binary_dilation(gold(A),iterations=1),3]=0   # stubs poking onto her legs
    on=(A[...,3]>12)&ndimage.binary_dilation(SK,iterations=1); on[:470]=False   # tiny bits of coat lying on her legs
    lab,n=ndimage.label(on); s=ndimage.sum(on,lab,range(1,n+1)); G2=gold(A)
    for k,sz in enumerate(s,1):
        comp=lab==k
        if sz<40 and not (comp&G2).any(): A[ndimage.binary_dilation(comp,iterations=1)&on,3]=0
    return A
if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json'))
    for it in cat['categories']['outerwear']:
        if it['id'] not in IDS: continue
        f=P+'outerwear/'+it['id']+'.webp'; A=np.array(Image.open(f).convert('RGBA')); B=fix(A,it['id'])
        print(it['id'],int(((A[...,3]>12)&(B[...,3]==0)).sum()))
        Image.fromarray(B).save(f,'WEBP',lossless=True); it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest()
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)

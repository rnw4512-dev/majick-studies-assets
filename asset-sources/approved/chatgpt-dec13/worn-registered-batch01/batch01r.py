# ChatGPT "Worn Registered Batch01" (Dec 13): six garments repainted on her 887x1774 standing body, replacing the
# earlier art for the same IDs. Mapped and cleaned like the shoes; coats get Claude's edge defringe and -under mask;
# the wine shirt's collar band no longer wraps across her throat; long sleeves get the -cuff layer (hands out of sleeves).
import sys, json, hashlib
sys.path.insert(0,'/tmp/rs'); sys.path.insert(0,'/tmp/rs/neck'); sys.path.insert(0,'/tmp/rs/rp')
sys.path.insert(0,'/home/claude/rnw4512-dev/majick-studies-assets/asset-sources/approved/chatgpt-dec09/scripts/v2/worn-repaint')
import numpy as np
from PIL import Image
from scipy import ndimage
from fit887 import mapped, clean, dehalo, dethread
from batch03 import defringe, under
from coats_fix import NECK
from cufflayer import cuff_for
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
SRC=sys.argv[1]
ITEMS=[('outerwear','robe-ivory-fur'),('outerwear','outerwear-brown-collared-jacket'),('outerwear','outerwear-forest-hooded-cloak'),
       ('top','vest-forest-embroidered'),('top','vest-navy-double-breasted'),('top','top-wine-collared-shirt')]
def neck_in_front(A):
    N=NECK&(np.arange(920)[:,None]<226)
    xs=np.nonzero(N[225])[0]; c=(xs.min()+xs.max())/2; hw=(xs.max()-xs.min())/2+1
    for x in xs: N[226:226+int(round(7*(1-((x-c)/hw)**2))),x]=True
    M=np.clip(ndimage.gaussian_filter(N.astype(float),0.7)+N,0,1)
    A=A.astype(float); A[...,3]*=1-M
    edge=ndimage.binary_dilation(M>0.5,iterations=2)&(A[...,3]>40)&~(M>0.5); A[edge,:3]*=0.8
    return A.clip(0,255).astype(np.uint8)
if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json'))
    for c,iid in ITEMS:
        A=np.array(clean(dethread(dehalo(mapped(SRC+iid+'.png')))))
        C=None
        if c=='outerwear':
            N=NECK&(np.arange(920)[:,None]<229)                    # her neck in front of the back of the hood/collar
            A=A.astype(float); A[...,3]*=1-np.clip(ndimage.gaussian_filter(N.astype(float),0.6)+N,0,1)
            e=ndimage.binary_dilation(N,iterations=2)&(A[...,3]>40)&~N; A[e,:3]*=0.75; A=A.clip(0,255).astype(np.uint8)
            if iid=='robe-ivory-fur':                              # tan lining inside the fur collar -> blouse shows there
                L=A[...,:3].astype(float)@[.3,.59,.11]; band=np.zeros(L.shape,bool); band[229:263,184:240]=True
                lab,_=ndimage.label(band&(A[...,3]>40)&(L<168)); top=np.unique(lab[229:233][lab[229:233]>0])
                M=ndimage.binary_closing(np.isin(lab,top),iterations=2)&band
                A=A.astype(float); A[...,3]*=1-np.clip(ndimage.gaussian_filter(M.astype(float),0.6)+M,0,1)
                e=ndimage.binary_dilation(M,iterations=2)&(A[...,3]>40)&~M; A[e,:3]*=0.8; A=A.clip(0,255).astype(np.uint8)
            A=defringe(A); Image.fromarray(under(A)).save(P+c+'/'+iid+'-under.webp','WEBP',quality=90,method=6)
        else:
            if iid=='top-wine-collared-shirt': A=neck_in_front(A)
            A=defringe(A); A,C=cuff_for(A)
        f=P+c+'/'+iid+'.webp'; Image.fromarray(A).save(f,'WEBP',lossless=True)
        for it in cat['categories'][c]:
            if it['id']==iid:
                it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest(); it.pop('cuff',None)
                if C is not None: Image.fromarray(C).save(P+c+'/'+iid+'-cuff.webp','WEBP',quality=92,method=6); it['cuff']=True
                if iid=='robe-ivory-fur': it['name']='Ivory fur robe'
                print(iid,it['name'],'cuff' if C is not None else '')
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)

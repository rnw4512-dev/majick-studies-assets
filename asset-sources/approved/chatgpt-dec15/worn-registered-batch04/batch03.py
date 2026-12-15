# ChatGPT outerwear repaint batch 03 (six coats/robes painted on her standing body, mapped by ChatGPT with fit887.py,
# checked to match Claude's own mapping). Claude removes the light edge fringe and rebuilds each -under mask so the shirt or dress underneath shows only
# inside the coat's front opening, at her neck, and below the coat, never poking out above the coat's shoulders.
import sys, json, hashlib, shutil
sys.path.insert(0,'/tmp/rs/neck')
import numpy as np
from PIL import Image
from scipy import ndimage
from coats_fix import NECK
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
Z=(sys.argv[1] if len(sys.argv)>1 else '')+'/app/public/assets/avatar/outerwear/'
NAMES={'outerwear-plum-caped-long-coat':'Plum long coat','outerwear-cream-cable-cardigan':'Cream knit cardigan','robe-ivory-fur':'Ivory fur robe','robe-plum-embroidered':'Plum embroidered robe'}
def defringe(C):    # light fringe along the outer edge: edge pixels take the colour of the solid fabric next to them
    C=C.copy(); a=C[...,3].astype(float); solid=(a>=235).astype(float)
    acc=np.stack([ndimage.gaussian_filter(C[...,c]*solid,1.5) for c in range(3)],-1); w=ndimage.gaussian_filter(solid,1.5)
    col=acc/np.maximum(w[...,None],1e-3); edge=(a>0)&(a<235)&(w>0.05)
    C[edge,:3]=np.clip(col[edge],0,255).astype(np.uint8)
    # opaque light rim pixels on the outer edge (much lighter than the fabric just inside) are dropped
    rim=(C[...,3]>0)&ndimage.binary_dilation(C[...,3]==0,iterations=2)
    inner=(C[...,3]>0)&~rim; L=C[...,:3].astype(float)@[.3,.59,.11]
    li=ndimage.gaussian_filter(L*inner,2)/np.maximum(ndimage.gaussian_filter(inner.astype(float),2),1e-3)
    C[rim&(L>li+35),3]=0
    return C
def under(C):
    coat=ndimage.binary_dilation(C[...,3]>40,iterations=1); H,W=coat.shape
    yy,xx=np.mgrid[0:H,0:W]
    Z=((yy>=200)&(yy<500)&((xx<160)|(xx>263)))|((yy>=200)&(yy<300)&(xx>=160)&(xx<=263))
    fill=np.zeros_like(coat)
    for y in range(200,560):
        xs=np.nonzero(coat[y,160:264])[0]
        if len(xs)>=2: fill[y,160+xs.min():160+xs.max()+1]=True
    neck=NECK.copy(); neck[232:]=False; neck=ndimage.binary_dilation(neck,iterations=2)
    u=~Z|coat|fill|neck|(yy>=432)&((xx<160)|(xx>263))
    m=np.zeros((H,W,4),np.uint8); m[...,:3]=255; m[...,3]=(ndimage.gaussian_filter(u.astype(float),.7)*255).astype(np.uint8)
    return m
if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json'))
    for it in cat['categories']['outerwear']:
        src=Z+it['id']+'.webp'
        try: C=np.array(Image.open(src).convert('RGBA'))
        except FileNotFoundError: continue
        Image.fromarray(defringe(C)).save(P+'outerwear/'+it['id']+'.webp','WEBP',lossless=True)
        Image.fromarray(under(C)).save(P+'outerwear/'+it['id']+'-under.webp','WEBP',quality=90,method=6)
        it['sha256']=hashlib.sha256(open(P+'outerwear/'+it['id']+'.webp','rb').read()).hexdigest()
        if it['id'] in NAMES: it['name']=NAMES[it['id']]
        print('installed',it['id'],it['name'])
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)

# Repaint every lipstick onto her actual lips (mask taken from her own mouth in the skin art).
import json,hashlib,numpy as np
from PIL import Image
from scipy import ndimage
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
CX=210.5; HW=10.5; SS=4
yy,xx=np.mgrid[0:920*0+230*SS,0:420*SS]   # top 230 rows are enough
yy=yy/SS+0.5/SS; xx=xx/SS+0.5/SS
dx=xx-CX; u=np.clip(np.abs(dx)/HW,0,1)
seam=191.6-1.4*u**4
top=seam-2.5*(1-u**1.8)+0.45*np.exp(-(dx/1.2)**2)
ul=np.clip(np.abs(dx)/(HW-1.2),0,1)
bot=seam+5.1*(1-ul**2)**0.7
upper=(yy>=top)&(yy<=seam-0.35)&(np.abs(dx)<HW)
lower=(yy>=seam+0.45)&(yy<=bot)&(np.abs(dx)<HW-1.2)
gap=(yy>seam-0.35)&(yy<seam+0.45)&(np.abs(dx)<HW-1)
cov=(upper|lower).astype(float)+0.45*gap
cov=cov.reshape(230,SS,420,SS).mean((1,3))
MASK=np.zeros((920,420)); MASK[:230]=cov
mm=MASK>0.3
# shading: mid-tone skin lips normalised; darker seam between the lips, light gloss on the lower lip
T=np.array(Image.open(P+'skin/tone3-medium.webp').convert('RGB')).astype(float)@[.3,.59,.11]
inl=mm>0; shade=np.ones_like(T); shade[inl]=T[inl]/T[inl].mean()
shade=np.clip(ndimage.gaussian_filter(shade,0.5),0.7,1.2)
YY,XX=np.mgrid[0:T.shape[0],0:T.shape[1]]
SEAM=191.6
gloss=0.2*np.exp(-(((YY-194.2)/1.0)**2+((XX-CX)/2.6)**2))
cat=json.load(open(APP+'src/core/avatar-catalog.json'))
for it in cat['categories']['lips']:
    f=P+'lips/'+it['id']+'.webp'; O=np.array(Image.open(f).convert('RGBA')).astype(float)
    w=O[...,3]/255; col=(O[...,:3]*w[...,None]).sum((0,1))/w.sum()
    strength=0.62 if 'nude' in it['id'] else 0.8
    out=np.zeros(O.shape); rgb=col[None,None,:]*shade[...,None]+255*gloss[...,None]
    out[...,:3]=np.clip(rgb,0,255); out[...,3]=MASK*strength*255
    out[...,3]=np.where(MASK>0.02,out[...,3],0)
    Image.fromarray(out.astype(np.uint8)).save(f,'WEBP',quality=95,method=6)
    it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest()
json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)
print('lips repainted',len(cat['categories']['lips']))

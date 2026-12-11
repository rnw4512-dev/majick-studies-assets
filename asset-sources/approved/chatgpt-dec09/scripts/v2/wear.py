# "She should be wearing it": (1) empty insides drawn into tops (hood cavities, the wrap blouse's inner neck, the
# keyhole's white fill) become see-through so her own neck and skin show, with a soft inner shadow; (2) every skirt,
# pair of trousers and top casts a soft shadow below its hem onto what is beneath it (her legs, or the skirt/trousers).
from PIL import Image; import numpy as np; from scipy import ndimage; import json, hashlib
APP='/home/claude/rnw4512-dev/majick-studies-assets/app'; P=APP+'/public/assets/avatar/'
BL=np.array(Image.open(P+'skin/tone3-medium.webp').convert('RGBA'))[...,3]>12
BODY=ndimage.binary_dilation(BL,iterations=2)
CAV={  # item: (seed x,y), zone (y0,y1,halfwidth), test on rgb -> bool
 'hoodie-black-zip':((211,245),(200,268,40),'dark'),'hoodie-plum-cropped':((211,245),(200,268,40),'dark'),
 'hoodie-forest-laced':((211,245),(200,268,40),'dark'),'hoodie-wine-belted':((211,245),(200,268,40),'dark'),
 'hoodie-navy-celestial':((211,245),(200,268,40),'dark'),'hoodie-cream-knit':((211,242),(200,262,36),'mid'),
 'top-black-wrap-blouse':((211,222),(200,240,20),'wrap'),'top-wine-keyhole-blouse':((211,232),(214,262,20),'light')}
def cavity(A,seed,zone,kind):
    rgb=A[...,:3]; mx=rgb.max(-1); lum=rgb.mean(-1); sat=(mx-rgb.min(-1))/np.maximum(mx,1)
    t={'dark':mx<70,'mid':lum<175,'wrap':(lum>22)&(lum<48)&(sat<.25),'light':(lum>170)&(sat<.25)}[kind]
    y0,y1,hw=zone; z=np.zeros(t.shape,bool); z[y0:y1,211-hw:211+hw+1]=True
    m=t&z&(A[...,3]>150); m=ndimage.binary_opening(m,iterations=1); lab,_=ndimage.label(m)
    k=lab[seed[1],seed[0]]
    if not k:  # nearest component to the seed
        d=ndimage.distance_transform_edt(lab==0,return_indices=True)[1]; k=lab[d[0][seed[1],seed[0]],d[1][seed[1],seed[0]]]
    m=lab==k; m=ndimage.binary_closing(m,iterations=2); m=ndimage.binary_fill_holes(m)&z
    soft=ndimage.gaussian_filter(m.astype(float),1.0)
    A[...,3]*=np.clip(1-soft*1.15,0,1)
    rim=np.clip(ndimage.gaussian_filter(m.astype(float),2.2)-m,0,1)*(A[...,3]>0); A[...,:3]*=(1-rim[...,None]*.4)
    return A,int(m.sum())
def hem_shadow(A,drop=6,op=.36):
    a=A[...,3]/255; g=a>.5
    low=np.full(a.shape[1],-1)
    cols=np.where(g.any(0))[0]
    for x in cols: low[x]=np.where(g[:,x])[0].max()
    yy=np.arange(a.shape[0])[:,None]; below=(yy>low[None,:]-3)&(low[None,:]>=0)
    sh=ndimage.gaussian_filter(np.roll(a,drop,0),3.0)*op*(1-a)*below*BODY
    out_a=a+sh*(1-a); col=(A[...,:3]*a[...,None]+np.array([28,14,40])*sh[...,None]*(1-a[...,None]))/np.maximum(out_a[...,None],1e-6)
    return np.dstack([col,out_a*255])
cat=json.load(open(APP+'/src/core/avatar-catalog.json')); rep={}
for c in ('top','bottom'):
    for it in cat['categories'][c]:
        f=P+c+'/'+it['id']+'.webp'; A=np.array(Image.open(f).convert('RGBA')).astype(float)
        if it['id'] in CAV: A,n=cavity(A,*CAV[it['id']]); rep[it['id']]=n
        A=hem_shadow(A); Image.fromarray(np.clip(A,0,255).astype(np.uint8)).save(f,'WEBP',quality=90,method=6)
        it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest()
json.dump(cat,open(APP+'/src/core/avatar-catalog.json','w'),indent=1); print(rep)
# camisole-only underlayer for tops (the bare layer above the shorts' waist, y < 374)
for t in ['tone1-fair','tone2-light','tone3-medium','tone4-tan','tone5-deep']:
    L=np.array(Image.open(f'/tmp/bare/{t}-bare.png')); L[374:,...,3]=0
    Image.fromarray(L).save(P+f'skin/{t}-bare-top.webp','WEBP',quality=90,method=6)

# Coats, robes and cloaks worn OVER her outfit: ChatGPT painted many of them with their own dark inner outfit (or the
# cloak's back lining) across her front, which hid whatever top and trousers she wears. Here the opening between the two
# front edges is found row by row (from her centre line out to the coat's trim), and inside it the coat becomes clear
# wherever her body is, so her own clothes show. Behind her (outside her body, e.g. between the legs) the lining stays,
# a little darker. The coat's front edges cast a soft shadow onto the clothes beneath.
import json, hashlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
B=np.array(Image.open(P+'skin/tone3-medium.webp').convert('RGBA'))[...,3]>60
H,W=B.shape; YY,XX=np.mgrid[0:H,0:W]
# (top row, bottom row, darkness limit) of the painted inner garment, per coat
COATS={
 'robe-black-fur':(268,640,[(268,197,227),(300,194,234),(340,192,240),(430,191,241),(522,190,243),(640,188,246)]),'robe-burgundy-gold':(326,640,[(326,205,232),(400,199,241),(470,197,248),(530,196,256),(640,194,262)]),'robe-forest-embroidered':(232,640,60),
 'robe-plum-embroidered':(232,640,62),'cloak-purple-fur':(322,640,60),'outerwear-plum-caped-long-coat':(232,640,62),
 'outerwear-plum-double-breasted-coat':(232,640,62),'outerwear-forest-fur-collar-cape':(262,640,60),
 'outerwear-forest-hooded-cloak':(318,640,58),'outerwear-wine-hooded-cloak':(462,640,[(462,193,229),(640,190,232)]),'robe-ivory-fur':(250,640,[(250,197,227),(302,195,229),(303,0,-1),(345,0,-1),(346,199,225),(420,193,231),(520,190,234),(640,188,238)]),
}
# extra hand-traced pieces of painted-in outfit to open (top, bottom, knots)
EXTRA={'cloak-purple-fur':(455,552,[(455,186,236),(486,168,256),(552,160,262)],46),
       'outerwear-wine-hooded-cloak':(556,648,[(556,163,255),(648,155,262)],999)}
DROP_LINING={'cloak-purple-fur','outerwear-wine-hooded-cloak'}   # ragged scraps hanging between the legs
def lum(A): return A[...,:3].astype(float)@[.3,.59,.11]
def gold(A):
    r,g,b=[A[...,i].astype(float) for i in range(3)]
    return (r>120)&(g>80)&(r-b>60)&(g-b>30)
def trim_opening(A,top,bot):
    G=gold(A)&(A[...,3]>40); m=np.zeros((H,W),bool); lo=np.full(H,np.nan); hi=np.full(H,np.nan)
    for y in range(top,bot):
        l=[x for x in range(211-10,211-40,-1) if G[y,x]]; r=[x for x in range(211+10,211+40) if G[y,x]]
        if l and r: lo[y]=l[0]+1; hi[y]=r[0]-1
    ys=np.arange(top,bot); ok=~np.isnan(lo[ys])
    if ok.sum()<10: return m
    l=ndimage.median_filter(np.interp(ys,ys[ok],lo[ys][ok]),9,mode='nearest'); r=ndimage.median_filter(np.interp(ys,ys[ok],hi[ys][ok]),9,mode='nearest')
    for i,y in enumerate(ys): m[y,int(round(l[i]))+1:int(round(r[i]))]=True
    return m&~G
KEEP_GOLD={'robe-burgundy-gold':999,'robe-black-fur':345}   # keep the pendant chain / chest emblem (rows above the limit)
def poly_opening(A,top,bot,knots,cid=''):
    m=np.zeros((H,W),bool); G=gold(A)
    ky=[k[0] for k in knots]; kl=[k[1] for k in knots]; kr=[k[2] for k in knots]
    for y in range(top,bot):
        l=np.interp(y,ky,kl); r=np.interp(y,ky,kr)
        if r>l: m[y,int(round(l)):int(round(r))+1]=True
    if cid in KEEP_GOLD: m&=~(ndimage.binary_dilation(G,iterations=1)&(np.arange(H)[:,None]<KEEP_GOLD[cid]))
    return m&(A[...,3]>40)
def opening(A,top,bot,dark,cid=''):
    if dark=='trim': return trim_opening(A,top,bot)
    if isinstance(dark,list): return poly_opening(A,top,bot,dark,cid)
    L=lum(A); G=gold(A); al=A[...,3]
    inner=(L<dark)&~G&(al>40); GAP=5 if dark>150 else 3
    if dark>150: inner=ndimage.binary_closing(inner,structure=np.ones((3,3)),iterations=1)
    lo=np.full(H,np.nan); hi=np.full(H,np.nan)
    for y in range(top,bot):
        row=inner[y]
        c=None
        for dx in range(0,7):
            for x in (211-dx,211+dx):
                if row[x]: c=x;break
            if c is not None: break
        if c is None: continue
        l=c
        while l>0 and (row[l-1] or (row[max(0,l-GAP):l-1].any() and not G[y,l-1])): l-=1
        r=c
        while r<W-1 and (row[r+1] or (row[r+2:min(W,r+GAP+1)].any() and not G[y,r+1])): r+=1
        if r-l>=3: lo[y]=l; hi[y]=r
    ys=np.arange(top,bot)
    # an opening never reaches past her torso, and never jumps wider than its neighbours (dark coat fabric)
    for y in ys:
        if np.isnan(lo[y]): continue
        cap=36 if y<440 else 50
        if lo[y]<211-cap or hi[y]>211+cap: lo[y]=hi[y]=np.nan
    ok=~np.isnan(lo[ys])
    if ok.sum()<10: return np.zeros((H,W),bool)
    wd=np.where(ok,hi[ys]-lo[ys],np.nan); ref=ndimage.median_filter(np.interp(ys,ys[ok],wd[ok]),21,mode='nearest')
    ok&=~(wd>ref+np.where(ys<440,6,16))
    if ok.sum()<10: return np.zeros((H,W),bool)
    # smooth the edges down the coat; short gaps (a clasp or brooch across the centre) stay closed
    li=np.interp(ys,ys[ok],lo[ys][ok]); ri=np.interp(ys,ys[ok],hi[ys][ok])
    l=ndimage.median_filter(li,5,mode='nearest'); r=ndimage.median_filter(ri,5,mode='nearest')
    m=np.zeros((H,W),bool)
    for i,y in enumerate(ys):
        if ok[i]: m[y,int(round(l[i])):int(round(r[i]))+1]=True
    m=ndimage.binary_opening(m,structure=np.ones((3,1)))
    return m&inner|(m&ndimage.binary_dilation(m&inner,iterations=1))
def apply(A,cid):
    top,bot,dark=COATS[cid]; m=opening(A,top,bot,dark,cid)
    if cid in EXTRA:
        t,b,k,mx=EXTRA[cid]; m|=poly_opening(A,t,b,k,cid)&~gold(A)&(ndimage.gaussian_filter(lum(A),1.0)<mx)
    body=ndimage.binary_dilation(B,iterations=1)
    clear=m&body; lining=m&~body
    A=A.copy().astype(float)
    # soft edge so the coat front ends cleanly against her clothes
    soft=ndimage.gaussian_filter(clear.astype(float),0.7)
    A[...,3]*=1-np.clip(soft*1.4,0,1)
    if cid in DROP_LINING: A[lining,3]=0
    else: A[lining,:3]*=0.72
    # the coat casts a shadow onto the clothes just inside its front edges
    d=ndimage.distance_transform_edt(clear)
    sh=clear&(d<=4); a=(0.42*(1-(d-1)/4))*sh
    A[sh,:3]=A[sh,:3]*0+np.array([18,10,22]); A[...,3]=np.maximum(A[...,3],a*255)
    return np.clip(A,0,255).astype(np.uint8),int(clear.sum())
if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json')); n=0
    for it in cat['categories']['outerwear']:
        if it['id'] not in COATS: continue
        f=P+'outerwear/'+it['id']+'.webp'; A=np.array(Image.open(f).convert('RGBA'))
        if len(sys.argv)>1 and sys.argv[1]=='--show':
            m=opening(A,*COATS[it['id']],it['id']); V=A.copy(); V[m,:3]=[255,40,40]; V[m,3]=255
            Image.fromarray(V).crop((60,180,360,640)).save(f'/tmp/rs/open-{it["id"]}.png'); continue
        A,k=apply(A,it['id']); Image.fromarray(A).save(f,'WEBP',quality=92,method=6)
        it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest(); n+=1; print(it['id'],k)
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)
    print('coats opened',n)

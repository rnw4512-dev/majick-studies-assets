# Wardrobe fit pass v5 (owner, Dec 10 11:55: "the clothes look on top rather than on the body").
# For each registered layer (ChatGPT master canvas -> ours by its anchors):
#  1. refit: one uniform scale (0.72-1.12) about her shoulder centre plus a small shift, chosen so the garment covers
#     her shoulders, torso and (if it has sleeves) arms while sticking out past her as little as possible -- this
#     undoes ChatGPT's mannequin being bigger than her, without changing the garment's proportions;
#  2. the earlier fixes: collars trimmed at her jaw, thin hip/thigh gaps closed in the garment's colour, open-coat
#     linings removed (three items), stray slivers dropped;
#  3. a soft contact shadow cast onto her body (only where her body is) and gentle edge shading on the fabric.
import sys, json, os; sys.path.insert(0,'/tmp/av3'); sys.path.insert(0,'/tmp/z5')
from map import mapped
from PIL import Image, ImageFilter; import numpy as np; from scipy import ndimage
SK='/tmp/av2/out/base-tone3-medium.png'
B=np.array(Image.open(SK))[...,3]>60; BL=np.array(Image.open(SK))[...,3]>12
TORSO=np.zeros_like(B); ARMS=np.zeros_like(B)
for y in range(232,470):
    xs=np.where(B[y])[0]
    if not len(xs): continue
    for s in np.split(xs,np.where(np.diff(xs)>1)[0]+1):
        (TORSO if 158<=(s[0]+s[-1])/2<=264 else ARMS)[y,s[0]:s[-1]+1]=True
NEAR=ndimage.binary_dilation(B,iterations=5); ZONE=np.zeros_like(B); ZONE[232:470]=True
HEAD=np.zeros_like(B)
for y in range(0,201):
    xs=np.where(B[y])[0]
    if len(xs): HEAD[y,max(0,xs[0]-4):xs[-1]+5]=True
CORE=np.zeros_like(B)
for y in range(B.shape[0]):
    xs=np.where(BL[y])[0]
    if not len(xs): continue
    lo,hi=(158,264) if y<425 else (140,282)
    for s in np.split(xs,np.where(np.diff(xs)>1)[0]+1):
        if lo<=(s[0]+s[-1])/2<=hi: CORE[y,s[0]:s[-1]+1]=True
CORE[:300]=False
CX,CY=211,232
def place(mask,s,dx,dy):
    # scale a boolean mask about (CX,CY) by s, then shift; nearest neighbour, for the search only
    H,W=mask.shape; yy,xx=np.mgrid[0:H,0:W]
    sy=np.clip(((yy-dy-CY)/s+CY).round().astype(int),0,H-1); sx=np.clip(((xx-dx-CX)/s+CX).round().astype(int),0,W-1)
    return mask[sy,sx]
def refit(A):
    g0=A[...,3]>120
    sleeves=(g0&ARMS).sum()>0.3*ARMS.sum()
    body=(TORSO|ARMS) if sleeves else TORSO
    near=ndimage.binary_dilation(body,iterations=5)
    g_small=g0[::2,::2]; body_s=body[::2,::2]; zone_s=ZONE[::2,::2]; near_s=near[::2,::2]
    H,W=g_small.shape; yy,xx=np.mgrid[0:H,0:W]; best=None
    for s in np.arange(.74,1.041,.02):
        for dy in range(-6,7,3):
            for dx in (-4,0,4):
                sy=np.clip(((yy-dy/2-CY/2)/s+CY/2).round().astype(int),0,H-1); sx=np.clip(((xx-dx/2-CX/2)/s+CX/2).round().astype(int),0,W-1)
                g=g_small[sy,sx]; cover=(g&body_s).sum()/body_s.sum(); excess=(g&zone_s&~near_s).sum()/body_s.sum()
                sc=cover-0.8*excess-abs(1-s)*0.05
                if best is None or sc>best[0]: best=(sc,s,dx,dy,cover,excess)
    _,s,dx,dy,cover,excess=best
    if not sleeves: s,dx,dy=1.0,0,0   # sleeveless pieces measured on the torso alone grew too wide: keep drawn size
    im=Image.fromarray(A.astype(np.uint8)); w,h=im.size
    big=im.resize((round(w*s),round(h*s)),Image.LANCZOS); c=Image.new('RGBA',(w,h)); c.alpha_composite(big,(round(CX-CX*s)+dx,round(CY-CY*s)+dy))
    return np.array(c).astype(float),{'scale':round(float(s),2),'dx':dx,'dy':dy,'cover':round(float(cover),3),'excess':round(float(excess),3),'sleeves':bool(sleeves)}
TORSO_FILL=np.zeros_like(B)
for y in range(232,420):
    xs=np.where(BL[y])[0]
    if not len(xs): continue
    for sg in np.split(xs,np.where(np.diff(xs)>1)[0]+1):
        if 158<=(sg[0]+sg[-1])/2<=264: TORSO_FILL[y,sg[0]:sg[-1]+1]=True
def white_mannequin(A):
    rgb=A[...,:3]/255; mx=rgb.max(-1); mn=rgb.min(-1); sat=(mx-mn)/np.maximum(mx,1e-3)
    w=(mx>.72)&(sat<.16)&(A[...,3]>40); w=ndimage.binary_opening(w,iterations=1); w=ndimage.binary_dilation(w,iterations=1)&(A[...,3]>0)&(mx>.6)&(sat<.25)
    A[...,3]=np.where(w,0,A[...,3]); return A
def jaw_and_gaps(A,cat):
    soft=ndimage.gaussian_filter(HEAD.astype(float),1.0); A[...,3]*=np.clip(1-soft*1.6,0,1)
    if cat in ('bottoms','dresses'):
        op=A[...,3]>200; d,(iy,ix)=ndimage.distance_transform_edt(~op,return_indices=True)
        rows=op.any(1); fill=CORE&~op&(d<=8)&rows[:,None]
        if cat=='dresses':   # gowns: only the outer edges -- a leg slit must stay open
            outside=np.zeros_like(op)
            for y in np.where(rows)[0]:
                xs=np.where(op[y])[0]; outside[y,:xs[0]]=True; outside[y,xs[-1]+1:]=True
            fill&=outside
        A[fill,:3]=A[iy[fill],ix[fill],:3]; A[fill,3]=255
    if cat in ('tops','vests'):
        op=A[...,3]>200; d,(iy,ix)=ndimage.distance_transform_edt(~op,return_indices=True)
        span=np.zeros_like(op)
        for y in range(232,420):
            xs=np.where(op[y])[0]
            if len(xs): span[y,xs[0]:xs[-1]+1]=True
        fill=TORSO_FILL&span&~op&(d<=8); A[fill,:3]=A[iy[fill],ix[fill],:3]; A[fill,3]=255
    return A
def despeck(A):
    m=A[...,3]>30; lab,k=ndimage.label(m)
    if k>1:
        sz=ndimage.sum(m,lab,range(1,k+1)); keep=ndimage.binary_dilation(np.isin(lab,[i+1 for i,s in enumerate(sz) if s>0.03*sz.max()]),iterations=1)
        A[...,3]=np.where(keep,A[...,3],0)
    return A
def shade(A):
    a=A[...,3]/255
    sh=ndimage.gaussian_filter(a,3); sh=np.roll(sh,2,0)
    sh=np.clip(sh*0.40,0,1)*(1-a)*ndimage.binary_dilation(BL,iterations=1)
    inner=ndimage.gaussian_filter(a,4); rim=np.clip((1-inner)*2.2,0,1)*a*0.20
    rgb=A[...,:3]*(1-rim[...,None])
    out_a=a+sh*(1-a); col=(rgb*a[...,None]+np.array([28,14,40])*sh[...,None]*(1-a[...,None]))/np.maximum(out_a[...,None],1e-6)
    return np.dstack([col,out_a*255])
LINING={'outerwear-brown-collared-jacket','outerwear-forest-cropped-jacket','outerwear-wine-hooded-cloak'}
def run(src,cat,iid,out,do_refit=True,mannequin=False):
    A=np.array(mapped(src)).astype(float); info={}
    if mannequin and 'ivory' not in iid: A=white_mannequin(A)
    if do_refit and cat in ('tops','vests','dresses','outerwear'): A,info=refit(A)
    A=jaw_and_gaps(A,cat); A=despeck(A)
    Image.fromarray(A.astype(np.uint8)).save(out)
    if iid in LINING:
        from lining import remove; remove(out); A=np.array(Image.open(out)).astype(float)
    A=shade(A); Image.fromarray(np.clip(A,0,255).astype(np.uint8)).save(out); return info
if __name__=='__main__':
    os.makedirs('/tmp/z5/v5',exist_ok=True); report={}
    d=json.load(open('/tmp/z5/w/manifest.json'))
    for i in d['items']: report[i['id']]=run('/tmp/z5/w/'+i['file'],i['category'],i['id'],f"/tmp/z5/v5/{i['id']}.png")
    a=json.load(open('/tmp/newzips/adult/manifest.json'))
    for i in a['items']:
        cat={'skirts':'bottoms'}.get(i['category'],i['category'])
        report[i['id']]=run('/tmp/newzips/adult/'+i['file'],cat,i['id'],f"/tmp/z5/v5/{i['id']}.png",mannequin=True)
    json.dump(report,open('/tmp/z5/v5/report.json','w'),indent=1)
    for k,v in report.items(): print(k,v)

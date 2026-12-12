from PIL import Image; import numpy as np; from scipy import ndimage; import json, hashlib, sys
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
B=np.array(Image.open(P+'skin/tone3-medium.webp').convert('RGBA'))[...,3]>60
H,W=B.shape
ARM=np.zeros_like(B)
for y in range(236,500):
    xs=np.where(B[y])[0]
    if not len(xs): continue
    for s in np.split(xs,np.where(np.diff(xs)>1)[0]+1):
        c=(s[0]+s[-1])/2
        if y<298:
            for x in s:
                if x<160 or x>262: ARM[y,x]=True
        elif c<160 or c>262: ARM[y,s[0]:s[-1]+1]=True
def seam_fill(A,maxgap=4):
    # close thin horizontal cuts: a pixel run of <=maxgap rows with opaque fabric directly above and below
    a=A[...,3]; op=a>160; n=0
    for g in range(1,maxgap+1):
        above=np.zeros_like(op); above[g:]=op[:-g]
        below=np.zeros_like(op); below[:-1]=op[1:]
        for k in range(1,g+1):
            cand=np.zeros_like(op); cand[g:H-1]=True
        # check each gap length g: row y..y+g-1 transparent-ish, y-1 and y+g opaque
        top=np.roll(op,1,0); bot=np.roll(op,-g,0)
        gap=np.ones_like(op)
        for k in range(g): gap&=np.roll(~op,-k,0)
        start=gap&top&bot; start[:200]=False; start[700:]=False
        ys,xs=np.nonzero(start)
        for y,x in zip(ys,xs):
            up=A[y-1,x].copy(); dn=A[y+g,x].copy()
            for k in range(g):
                t=(k+1)/(g+1); A[y+k,x]=up*(1-t)+dn*t; A[y+k,x,3]=255; n+=1
    return A,n
def arm_cover(A,dmax):
    op=A[...,3]>170; armall=ARM.copy(); armall[:300]=False; armall[432:]=False
    if (op&armall).sum()/armall.sum()<.35: return A,0
    fill=np.zeros_like(B); d=ndimage.distance_transform_edt(~op)
    for side in (np.arange(W)<211, np.arange(W)>=211):
        arm=ARM&side[None,:]; cuff=300
        for y in range(300,500):
            if arm[y].any() and (op[y]&arm[y]).sum()/arm[y].sum()>=.55: cuff=y
        cuff=min(cuff,432); z=arm.copy(); z[cuff+1:]=False; z&=~op&(d<=dmax); fill|=z
    w=op.astype(float); acc=np.stack([ndimage.gaussian_filter(A[...,c]*w,5) for c in range(3)],-1); nw=ndimage.gaussian_filter(w,5)
    col=acc/np.maximum(nw[...,None],1e-3); dist=ndimage.distance_transform_edt(fill); sh=1-.18*np.clip(1-dist/3,0,1)
    A[fill,:3]=col[fill]*sh[fill][:,None]; A[fill,3]=255; return A,int(fill.sum())
def under_mask(A):
    op=A[...,3]>40; span=np.zeros_like(op)
    for y in range(H):
        xs=np.where(op[y])[0]
        if len(xs): span[y,xs[0]:xs[-1]+1]=True
    span=ndimage.binary_dilation(span,iterations=1)
    keep=span.copy()
    top=np.where(op.any(1))[0][0]
    keep[:max(top+6,0),186:237]=True          # her neck above the coat collar
    hands=ARM.copy(); hands[:433]=False; keep|=hands
    zone=np.zeros_like(op); zone[200:500]=True
    keep|=~zone
    m=np.zeros((H,W,4),np.uint8); m[...,:3]=255; m[...,3]=(ndimage.gaussian_filter(keep.astype(float),.7)*255).astype(np.uint8); return m
cat=json.load(open(APP+'src/core/avatar-catalog.json')); C=cat['categories']; rep={}
for c in ('top','dress','outerwear'):
    for it in C[c]:
        f=P+c+'/'+it['id']+'.webp'; A=np.array(Image.open(f).convert('RGBA')).astype(float)
        A,ns=seam_fill(A); na=0
        if c in ('top','dress') and not it['id'].startswith('vest'): A,na=arm_cover(A,8)
        Image.fromarray(np.clip(A,0,255).astype(np.uint8)).save(f,'WEBP',quality=92,method=6)
        it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest(); rep[it['id']]=(ns,na)
        if c=='outerwear': Image.fromarray(under_mask(A)).save(P+'outerwear/'+it['id']+'-under.webp','WEBP',quality=90,method=6)
# braided crown refit (1.1x about the head, raised 16 px)
sys.path.insert(0,'/tmp/lh'); from fit import place
h=Image.open(P+'hair/braided-crown-front.webp').convert('RGBA'); place(h,1.1,-16).save(P+'hair/braided-crown-front.webp','WEBP',quality=92,method=6)
for it in C['hair']:
    if it['id']=='braided-crown': it['sha256']=hashlib.sha256(open(P+'hair/braided-crown-front.webp','rb').read()).hexdigest()
json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)
print({k:v for k,v in rep.items() if v[0] or v[1]})

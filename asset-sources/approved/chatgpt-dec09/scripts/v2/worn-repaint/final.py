import sys,json,os,hashlib; sys.path.insert(0,'/tmp/rs')
from form import form
from cover import cover
from cuffneck import neck, cuffs, outer_edge, gap_smooth
from PIL import Image; import numpy as np; from scipy import ndimage
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
B=np.array(Image.open(P+'skin/tone3-medium.webp').convert('RGBA'))[...,3]>60
ARM=np.zeros_like(B)
for y in range(236,500):
    xs=np.where(B[y])[0]
    if not len(xs): continue
    for sg in np.split(xs,np.where(np.diff(xs)>1)[0]+1):
        c=(sg[0]+sg[-1])/2
        if y<298:
            for x in sg:
                if x<160 or x>262: ARM[y,x]=True
        elif c<160 or c>262: ARM[y,sg[0]:sg[-1]+1]=True
def edgefill(A):
    op=A[...,3]>170; arm=ARM.copy(); arm[:262]=False; arm[432:]=False
    if (op&arm).sum()/max(1,arm.sum())<.5: return A,0
    d,(iy,ix)=ndimage.distance_transform_edt(~op,return_indices=True); f=ndimage.binary_dilation(arm,iterations=1)&~op&(d<=16)
    A=A.copy(); A[f,:3]=A[iy[f],ix[f],:3]; A[f,3]=255; return A,int(f.sum())
def gapfill(A,y0=236,y1=440,maxw=10):
    op=A[...,3]>170; out=A.copy().astype(float); n=0
    d,(iy,ix)=ndimage.distance_transform_edt(~op,return_indices=True)
    for y in range(y0,y1):
        row=op[y]; xs=np.where(B[y]&~row)[0]
        if not len(xs): continue
        for seg in np.split(xs,np.where(np.diff(xs)>1)[0]+1):
            a,b=seg[0],seg[-1]
            if b-a+1<=maxw and a>0 and b<len(row)-1 and row[max(0,a-3):a].any() and row[b+1:b+4].any():
                out[y,a:b+1,:3]=A[iy[y,a:b+1],ix[y,a:b+1],:3]; out[y,a:b+1,3]=255; n+=b-a+1
    return out.astype(np.uint8),n
cat=json.load(open(APP+'src/core/avatar-catalog.json')); C=cat['categories']; rep={}
for c in ('top','dress','outerwear','bottom'):
    for it in C[c]:
        f=P+c+'/'+it['id']+'.webp'; s=f'/tmp/rs/out/{c}__{it["id"]}.png'
        A=np.array(Image.open(s if os.path.exists(s) else f).convert('RGBA'))
        n=0
        if c!='bottom': A,n=gapfill(A)
        if c in ('top','dress','outerwear') and not it['id'].startswith('vest') and not any(w in it['id'] for w in ('off-shoulder','halter')): A,n2=cover(A.astype(np.uint8)); n+=n2
        if c in ('top','dress'): A,n3=neck(A); n+=n3
        if c in ('top','dress') and not it['id'].startswith('vest'): A,n5=outer_edge(A); n+=n5
        if c!='bottom': A,n4=cuffs(A); n+=n4
        if c!='bottom': A,n6=gap_smooth(A); n+=n6
        A=form(A, .8 if c=='bottom' else 1.0)
        Image.fromarray(A).save(f,'WEBP',quality=92,method=6); it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest(); rep[it['id']]=n
json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)
print(sum(1 for v in rep.values() if v),'pieces had gaps closed;',len(rep),'repainted')

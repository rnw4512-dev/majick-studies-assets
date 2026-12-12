import numpy as np, cv2
from scipy import ndimage
from PIL import Image
P='/home/claude/rnw4512-dev/majick-studies-assets/app/public/assets/avatar/'
B=np.array(Image.open(P+'skin/tone4-tan.webp').convert('RGBA'))[...,3]>40
H,W=B.shape
# torso boundaries: rows where arm & torso are separated give the inner edges; interpolate across armpit rows
TL=np.full(H,np.nan); TR=np.full(H,np.nan)
for y in range(236,440):
    xs=np.where(B[y])[0]
    if not len(xs): continue
    sg=np.split(xs,np.where(np.diff(xs)>1)[0]+1)
    mid=[s for s in sg if s[0]<211<s[-1]]
    if mid and len(sg)>=3: TL[y]=mid[0][0]; TR[y]=mid[0][-1]
ys=np.arange(H); ok=~np.isnan(TL)
TLi=np.interp(ys,ys[ok],TL[ok]); TRi=np.interp(ys,ys[ok],TR[ok])
# above the first separated row, torso edge runs to the shoulder line x 160/262
first=ys[ok][0]
for y in range(236,first): t=(y-236)/max(1,first-236); TLi[y]=160+(TLi[first]-160)*t; TRi[y]=262+(TRi[first]-262)*t
XX=np.arange(W)[None,:]
MG=np.interp(np.arange(H),[0,328,344,H],[8,8,0,0])[:,None]
ARM=B&((XX<TLi[:,None]+MG)|(XX>TRi[:,None]-MG)); ARM[:236]=False; ARM[433:]=False
def cover(A,top=236,bot=400,maxd=18):
    A=A.copy(); op=A[...,3]>170; arm=ARM.copy(); arm[:top]=False; arm[bot:]=False
    if (op&arm).sum()/max(1,arm.sum())<.5: return A,0
    need=ndimage.binary_dilation(arm,iterations=1)&~op
    d0=ndimage.distance_transform_edt(~op); need&=d0<=maxd
    if not need.any(): return A,0
    core=ndimage.binary_erosion(op,iterations=4)
    _,(iy,ix)=ndimage.distance_transform_edt(~core,return_indices=True)
    A[need,:3]=A[iy[need],ix[need],:3]; A[need,3]=255
    nop=A[...,3]>170; edge=nop&~ndimage.binary_erosion(nop)&ndimage.binary_dilation(need,iterations=2)
    A[edge,:3]=(A[edge,:3]*0.72).astype(np.uint8)
    return A,int(need.sum())

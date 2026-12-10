# Bare-skin underlayer for dresses: her camisole and shorts (found on the medium base, where cloth saturation < 0.40
# and skin is ~0.57; the five bases are aligned identically) are inpainted with each tone's surrounding skin.
from PIL import Image; import numpy as np, cv2; from scipy import ndimage
P='/home/claude/rnw4512-dev/majick-studies-assets/app/public/assets/avatar/skin/'
T=['tone1-fair','tone2-light','tone3-medium','tone4-tan','tone5-deep']
M=np.array(Image.open(P+'tone3-medium.webp').convert('RGBA')).astype(float)
rgb=M[...,:3]/255; mx=rgb.max(-1); sat=(mx-rgb.min(-1))/np.maximum(mx,1e-3)
m=(sat<.40)&(M[...,3]>40); m[:205]=False; m[475:]=False
m[:,:136]=False; m[:,286:]=False
m=ndimage.binary_opening(m,iterations=1); lab,n=ndimage.label(m); sz=ndimage.sum(m,lab,range(1,n+1))
m=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>60]); m=ndimage.binary_closing(m,iterations=3); m=ndimage.binary_fill_holes(m)
m=ndimage.binary_dilation(m,iterations=2)&(M[...,3]>40); print('cloth px',int(m.sum()))
lum=M[...,:3].mean(-1); ref=np.median(lum[m])
shading=np.clip(lum/ref,.84,1.12)
shading=cv2.GaussianBlur(shading.astype(np.float32),(0,0),1.2)
for t in T:
    S=np.array(Image.open(P+t+'.webp').convert('RGBA')).astype(float)
    r=S[...,:3]/255; mx_=r.max(-1); sat_=(mx_-r.min(-1))/np.maximum(mx_,1e-3)
    skin=(S[...,3]>200)&~m; skin[:215]=False; skin[470:]=False
    # skin colour of this tone: the torso and upper-arm skin around the clothes
    ring=ndimage.binary_dilation(m,iterations=10)&skin
    col=np.median(S[ring][:,:3],0)
    out=np.clip(col[None,None,:]*shading[...,None]*0.97,0,255)
    L=np.zeros_like(S); L[...,:3]=out; L[...,3]=np.where(m,S[...,3],0)
    Image.fromarray(L.astype(np.uint8)).save(f'{t}-bare.png'); print(t,col.round())

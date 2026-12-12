# Refit pieces that were placed off the body before the repaint pass.
import numpy as np, cv2
from PIL import Image
P='/home/claude/rnw4512-dev/majick-studies-assets/app/public/assets/avatar/'
FITS={'dress/dress-forest-pinafore':(1.04,188,46)}   # scale about (211,y0), then move down dy
for k,(s,y0,dy) in FITS.items():
    A=np.array(Image.open(P+k+'.webp').convert('RGBA')).astype(np.float32); A[...,:3]*=A[...,3:4]/255
    M=np.float32([[s,0,211-211*s],[0,s,y0-y0*s+dy]])
    R=cv2.warpAffine(A,M,(A.shape[1],A.shape[0]),flags=cv2.INTER_LINEAR,borderValue=(0,0,0,0))
    a=R[...,3:4]; R[...,:3]=np.where(a>0.5,R[...,:3]*255/np.maximum(a,1e-3),0)
    Image.fromarray(np.clip(R,0,255).astype(np.uint8)).save(P+k+'.webp','WEBP',quality=95,method=6)
print('prefit',len(FITS))
# Necklaces drawn too high (chain under the chin, ends in the air): lower onto the collarbone, narrow the top of the chain.
NECKL={'necklace/necklace-crescent':(22,202,0.84),'necklace/necklace-star-drop':(14,212,0.88)}
for k,(dy,top,s0) in NECKL.items():
    A=np.array(Image.open(P+k+'.webp').convert('RGBA')).astype(np.float32); A[...,:3]*=A[...,3:4]/255
    H,W=A.shape[:2]; yy=np.arange(H,dtype=np.float32)
    yo=top+dy                                  # new top row
    s=np.interp(yy,[0,yo,yo+22,H],[s0,s0,1,1]).astype(np.float32)
    mapx=(211+(np.arange(W,dtype=np.float32)[None,:]-211)/s[:,None]).astype(np.float32)
    mapy=np.repeat((yy-dy)[:,None],W,1).astype(np.float32)
    R=cv2.remap(A,mapx,mapy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0))
    a=R[...,3:4]; R[...,:3]=np.where(a>0.5,R[...,:3]*255/np.maximum(a,1e-3),0)
    Image.fromarray(np.clip(R,0,255).astype(np.uint8)).save(P+k+'.webp','WEBP',quality=95,method=6)
print('necklaces',len(NECKL))

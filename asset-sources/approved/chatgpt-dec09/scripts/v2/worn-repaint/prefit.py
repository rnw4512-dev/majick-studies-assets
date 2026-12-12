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

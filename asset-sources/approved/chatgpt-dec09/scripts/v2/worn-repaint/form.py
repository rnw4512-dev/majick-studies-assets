# Form shading: the light and shadow of her own body (soft, broad: chest, under-bust, waist, ribs, arm roundness)
# painted onto the fabric where it lies on her, plus ambient occlusion where fabric meets the edge of her body.
from PIL import Image; import numpy as np, cv2
P='/home/claude/rnw4512-dev/majick-studies-assets/app/public/assets/avatar/'
S=np.array(Image.open(P+'skin/tone3-medium.webp').convert('RGBA')).astype(np.float32)
body=(S[...,3]>60).astype(np.float32); L=S[...,:3].mean(-1)
def blur(x,s): return cv2.GaussianBlur(x,(0,0),s)
num=blur(L*body,5); den=blur(body,5); fine=num/np.maximum(den,1e-3)
num2=blur(L*body,22); den2=blur(body,22); broad=num2/np.maximum(den2,1e-3)
FORM=np.clip(fine/np.maximum(broad,1),0.7,1.25)
FORM[:205]=1.0  # head and neck: unchanged
FORM[470:]=1.0  # legs: not shaded through skirts
ramp=np.clip((np.arange(FORM.shape[0])-440)/30,0,1)[:,None]; FORM=FORM*(1-ramp)+ramp
closed=cv2.morphologyEx(body,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
edge=blur(closed,6); AO=np.clip(1.0-0.22*np.clip((0.95-edge)/0.6,0,1),0.8,1)   # darker toward her silhouette
W=blur(closed,1.5)
def form(A,strength=1.0):
    A=A.astype(np.float32); a=A[...,3]/255
    k=1+strength*((FORM*AO)-1); k=1+(k-1)*W  # only where her body is under the cloth
    A[...,:3]=np.clip(A[...,:3]*k[...,None],0,255); return A.astype(np.uint8)

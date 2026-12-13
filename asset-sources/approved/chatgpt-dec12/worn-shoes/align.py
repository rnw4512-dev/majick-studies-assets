# Per-foot alignment: shift each side of a fitted shoe sideways so the shoe's opening/shaft is centred on her own leg
# at the rows where the shoe meets the leg (measured across all five skin tones).
import numpy as np
from PIL import Image
from scipy import ndimage
P='/home/claude/rnw4512-dev/majick-studies-assets/app/public/assets/avatar/'
T=['tone1-fair','tone2-light','tone3-medium','tone4-tan','tone5-deep']
LEG=np.zeros((920,420),bool)
for t in T: LEG|=np.array(Image.open(P+'skin/'+t+'.webp'))[...,3]>40
SIDES=((140,211),(211,290))
def shifts(A):
    a=A[...,3]>40; out=[]
    for x0,x1 in SIDES:
        s=a[:,x0:x1]; l=LEG[:,x0:x1]; rows=[]
        for y in range(560,750):
            ls=np.nonzero(l[y])[0]; ss=np.nonzero(s[y])[0]
            if len(ls)<4 or len(ss)<4: continue
            if np.ptp(ss)+1>=0.7*(np.ptp(ls)+1): rows.append((y,(ss.min()+ss.max())/2-(ls.min()+ls.max())/2))
            if len(rows)>=10: break
        out.append(-float(np.median([d for _,d in rows])) if rows else 0.0)
    return out
def align(A,sh=None):
    sh=sh or shifts(A); B=np.zeros_like(A)
    for (x0,x1),d in zip(SIDES,sh):
        part=np.zeros_like(A); part[:,x0:x1]=A[:,x0:x1]
        part=ndimage.shift(part.astype(float),(0,d,0),order=1,mode='constant')
        B=np.maximum(B,np.clip(part,0,255).astype(np.uint8))
    return B,sh

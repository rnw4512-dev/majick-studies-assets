# Remove the garment's own inside-back panel (the invisible-mannequin interior visible through the neckline): the
# flat region connected to the garment's top centre whose colour matches it, limited to the neck/neckline area.
from PIL import Image; import numpy as np; from scipy import ndimage; import sys
def remove(path,tol=26,show=False):
    A=np.array(Image.open(path)).astype(float); a=A[...,3]>200
    ys=np.where(a.any(1))[0]; top=ys[0]; cx=211
    zone=np.zeros_like(a); zone[top:min(top+140,A.shape[0]),cx-34:cx+35]=True
    seed_rows=range(top+2,top+30)
    # seed: the most common dark-flat colour in the top centre strip
    strip=A[top+4:top+40,cx-4:cx+5][a[top+4:top+40,cx-4:cx+5]]
    if not len(strip): return 0
    ref=np.median(strip[:,:3],0)
    dist=np.sqrt(((A[...,:3]-ref)**2).sum(-1))
    mean=ndimage.uniform_filter(A[...,:3].mean(-1),5); sd=np.sqrt(np.maximum(ndimage.uniform_filter(A[...,:3].mean(-1)**2,5)-mean**2,0))
    cand=a&zone&(dist<tol)&(sd<10)
    lab,n=ndimage.label(cand)
    seeds=set(lab[top+4:top+40,cx-4:cx+5].ravel())-{0}
    kill=np.isin(lab,list(seeds)); kill=ndimage.binary_closing(kill,iterations=2)&a&zone
    if kill.sum()<80: return 0
    # the panel's own dark outline: a thin ring around it
    ring=ndimage.binary_dilation(kill,iterations=4)&~kill&a&zone&(A[...,:3].mean(-1)<95)
    kill|=ring
    soft=ndimage.gaussian_filter(kill.astype(float),.8)
    A[...,3]=A[...,3]*(1-np.clip(soft*1.4,0,1)); Image.fromarray(A.astype(np.uint8)).save(path); return int(kill.sum())
for p in sys.argv[1:]: print(p.split('/')[-1],remove(p))

# Remove an open coat's inside lining (the dark/flat panel seen between its front edges, drawn on the mannequin):
# the region connected to her centre line whose colour matches the lining seed, between the coat's front edges.
from PIL import Image; import numpy as np; from scipy import ndimage; import sys
def remove(path,tol=30):
    A=np.array(Image.open(path)).astype(float); a=A[...,3]>150; H,W=a.shape; cx=211
    col=[y for y in range(236,560) if a[y,cx]]
    if not col: return 0
    seedy=[y for y in col if 250<=y<=420]
    if not seedy: return 0
    ref=np.median(A[seedy,cx-3:cx+4,:3].reshape(-1,3),0)
    L=A[...,:3]; dist=np.sqrt(((L-ref)**2).sum(-1))
    zone=np.zeros_like(a); zone[222:760,cx-70:cx+71]=True
    cand=a&zone&(dist<tol)
    lab,n=ndimage.label(cand); seeds=set(lab[seedy,cx].ravel())-{0}
    kill=np.isin(lab,list(seeds)); kill=ndimage.binary_closing(kill,iterations=2)&a&zone
    kill=ndimage.binary_opening(kill,iterations=1)
    soft=ndimage.gaussian_filter(kill.astype(float),.8)
    A[...,3]*=np.clip(1-soft*1.5,0,1); Image.fromarray(A.astype(np.uint8)).save(path); return int(kill.sum())
for p in sys.argv[1:]: print(p.split('/')[-1],remove(p))

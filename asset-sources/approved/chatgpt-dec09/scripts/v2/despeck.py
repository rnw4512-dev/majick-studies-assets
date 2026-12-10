# Drop stray pieces of neighbouring items: keep only the garment's main connected parts.
from PIL import Image; import numpy as np; from scipy import ndimage; import sys
for p in sys.argv[1:]:
    A=np.array(Image.open(p)); m=A[...,3]>30; lab,n=ndimage.label(m)
    if n<2: continue
    sz=ndimage.sum(m,lab,range(1,n+1)); keep=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>0.05*sz.max()])
    keep=ndimage.binary_dilation(keep,iterations=1); A[...,3]=np.where(keep,A[...,3],0); Image.fromarray(A).save(p)
    print(p.split('/')[-1],n,int((~keep&m).sum()))

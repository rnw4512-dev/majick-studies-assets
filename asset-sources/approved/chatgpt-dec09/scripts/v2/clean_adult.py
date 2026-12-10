# Map each item from ChatGPT's master canvas onto ours, then remove leftover white mannequin pixels (near-white,
# unsaturated) from every item that is not itself ivory, and drop stray slivers.
import sys; sys.path.insert(0,'/tmp/av3'); from map import mapped
from PIL import Image; import numpy as np; from scipy import ndimage; import glob, os, colorsys
os.makedirs('/tmp/av3/fit',exist_ok=True)
for f in sorted(glob.glob('/tmp/newzips/adult/avatar/*/*.png')):
    n=os.path.basename(f)[:-4]; A=np.array(mapped(f)).astype(float)
    if 'ivory' not in n:
        rgb=A[...,:3]/255; mx=rgb.max(-1); mn=rgb.min(-1); sat=(mx-mn)/np.maximum(mx,1e-3)
        white=(mx>.72)&(sat<.16)&(A[...,3]>40)
        white=ndimage.binary_opening(white,iterations=1); white=ndimage.binary_dilation(white,iterations=1)&(A[...,3]>0)&(mx>.6)&(sat<.25)
        A[...,3]=np.where(white,0,A[...,3]); print(n,'mannequin px removed',int(white.sum()))
    m=A[...,3]>30; lab,k=ndimage.label(m)
    if k>1:
        sz=ndimage.sum(m,lab,range(1,k+1)); keep=ndimage.binary_dilation(np.isin(lab,[i+1 for i,s in enumerate(sz) if s>0.03*sz.max()]),iterations=1)
        A[...,3]=np.where(keep,A[...,3],0)
    Image.fromarray(A.astype(np.uint8)).save(f'/tmp/av3/fit/{n}.png')

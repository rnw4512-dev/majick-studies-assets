# Remove the flat near-black "inside of the hair" panels that ChatGPT painted beside the neck: on the avatar they read
# as dark blocks over the shoulders. Only large, flat, very dark regions near the neck are cleared; curls keep
# their dark shading because it is textured.
from PIL import Image, ImageFilter; import numpy as np; from scipy import ndimage; import glob
for f in sorted(glob.glob('/tmp/avb/out/hair-*.png')):
    im=Image.open(f).convert('RGBA'); A=np.array(im).astype(float); L=A[...,:3].mean(-1)
    mean=ndimage.uniform_filter(L,7); sd=np.sqrt(np.maximum(ndimage.uniform_filter(L*L,7)-mean*mean,0))
    flat=(A[...,3]>100)&(mean<30)&(sd<7)
    zone=np.zeros_like(flat); zone[140:330,95:206]=True; flat&=zone
    lab,n=ndimage.label(ndimage.binary_closing(flat,iterations=2)); sizes=ndimage.sum(flat,lab,range(1,n+1))
    kill=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>120])
    kill=ndimage.binary_dilation(kill,iterations=2)&(A[...,3]>0)&(mean<40)
    soft=np.array(Image.fromarray((kill*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255
    A[...,3]=A[...,3]*(1-soft)
    Image.fromarray(A.astype(np.uint8)).save(f); print(f.split('/')[-1],int(kill.sum()))

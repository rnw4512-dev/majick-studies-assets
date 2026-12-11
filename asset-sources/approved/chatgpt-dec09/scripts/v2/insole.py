# Make the empty insole of open shoes see-through so her own foot shows inside (the sheet was drawn looking down into
# empty shoes). Insole = warm tan (hue 14-36, saturation 0.28-0.62, value > 0.55) inside the shoe's outline; a soft
# inner shadow is kept along its edge so the foot sits inside the shoe.
from PIL import Image; import numpy as np; from scipy import ndimage; import glob, os
for f in sorted(glob.glob('out/*.png')):
    n=os.path.basename(f)[:-4]
    if not n.startswith(('pumps','strappy','ankle-strap','maryjane')): continue
    A=np.array(Image.open(f).convert('RGBA')).astype(float); rgb=A[...,:3]/255
    mx=rgb.max(-1); mn=rgb.min(-1); s=(mx-mn)/np.maximum(mx,1e-3)
    r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    h=np.degrees(np.arctan2(np.sqrt(3)*(g-b),2*r-g-b))%360
    m=(A[...,3]>200)&(h>=14)&(h<=36)&(s>=.28)&(s<=.62)&(mx>.55)
    inside=ndimage.distance_transform_edt(A[...,3]>120)>=5; m&=inside
    if 'cream' in n: m&=(s>=.34)
    m=ndimage.binary_opening(m,iterations=1); lab,k=ndimage.label(m)
    if k: sz=ndimage.sum(m,lab,range(1,k+1)); m=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>25])
    m=ndimage.binary_closing(m,iterations=2)
    soft=ndimage.gaussian_filter(m.astype(float),1.0)
    A[...,3]*=np.clip(1-soft*1.15,0,1)
    rim=np.clip(ndimage.gaussian_filter(m.astype(float),2.0)-m,0,1)*(A[...,3]>0)
    A[...,:3]*=(1-rim[...,None]*.35)
    Image.fromarray(A.astype(np.uint8)).save(f); print(n,int(m.sum()))

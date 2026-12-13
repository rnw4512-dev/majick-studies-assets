import numpy as np
from scipy import ndimage
from PIL import Image
P='/home/claude/rnw4512-dev/majick-studies-assets/app/public/assets/avatar/'
# her outline across all five skin tones (their soft edges differ slightly), so no faint leg edge is left behind
B=np.zeros((920,420),bool)
for _t in ['tone1-fair','tone2-light','tone3-medium','tone4-tan','tone5-deep']:
    B|=np.array(Image.open(P+'skin/'+_t+'.webp').convert('RGBA'))[...,3]>4
B=ndimage.binary_dilation(B,iterations=1)
H,W=B.shape; YY,XX=np.mgrid[0:H,0:W]
def hide_mask(A):
    """her skin stays only above the shoe and inside the shoe's opening (between its sides); everywhere else below
    the shoe's top it is hidden, so no toes or heel stick out and the foot reads as inside the shoe"""
    a=A[...,3]>60; keep=np.ones((H,W))
    for side in (XX<212,XX>=212):
        S=a&side
        if S.sum()<30: continue
        rows=np.where(S.any(1))[0]; top=rows.min()
        span=np.zeros((H,W),bool)
        for y in rows:
            xs=np.where(S[y])[0]; span[y,xs.min():xs.max()+1]=True
        span=ndimage.binary_erosion(span,structure=np.ones((1,3)))
        cut=B&side&(YY>=top)&~span
        # only the top of the shoe (where it is still narrower than her leg, e.g. a pump's heel counter) leaves her
        # leg visible; from the first row where the shoe is as wide as her leg down to the sole, skin outside it hides
        wide=[y for y in rows if len(np.where((B&side)[y])[0]) and span[y].any() and np.ptp(np.where(span[y])[0])+1>=0.7*(np.ptp(np.where((B&side)[y])[0])+1)]
        y0=wide[0] if wide else rows.max()+1
        cut[:y0]=False
        cut|=B&side&(YY>rows.max())
        keep[cut]=0
    keep=ndimage.gaussian_filter(keep,0.6)
    out=np.zeros((H,W,4),np.uint8); out[...,:3]=255; out[...,3]=(np.clip(keep,0,1)*255).astype(np.uint8); return out

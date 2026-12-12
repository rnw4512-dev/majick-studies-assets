# Fit ChatGPT's front-view worn shoes (887x1774 canvas) onto her feet: one uniform scale (to the avatar canvas), then
# each shoe is centred on its own foot with its sole on her ground line. Her foot is hidden where the shoe covers it.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0,'/tmp/rs')
P='/home/claude/rnw4512-dev/majick-studies-assets/app/public/assets/avatar/'
B=np.array(Image.open(P+'skin/tone3-medium.webp').convert('RGBA'))[...,3]>40
H,W=B.shape; YY,XX=np.mgrid[0:H,0:W]
S=(753-110)/(1952-96)/0.866          # 887-canvas px -> avatar px (same mapping as the hair delivery)
SOLE=755
def foot_centre(side):
    m=B&(YY>=700)&(YY<735)&((XX<212) if side==0 else (XX>=212)); return np.where(m)[1].mean()
def foot_width(side):
    m=B&(YY>=736)&(YY<750)&((XX<212) if side==0 else (XX>=212))
    return np.median([np.ptp(np.where(r)[0])+1 for r in m if r.any()])
def fit(src,out_path,wide=1.08):
    A=np.array(Image.open(src).convert('RGBA')); mid=A.shape[1]//2
    canvas=np.zeros((H,W,4),np.uint8)
    for side in (0,1):
        h=np.zeros_like(A)
        if side==0: h[:,:mid]=A[:,:mid]
        else: h[:,mid:]=A[:,mid:]
        solid=h[...,3]>200; xs=np.where(solid.any(0))[0]; sw=xs.max()-xs.min()+1
        s=foot_width(side)*wide/sw
        half=np.array(Image.fromarray(h).resize((round(h.shape[1]*s),round(h.shape[0]*s)),Image.LANCZOS))
        al=half[...,3]>60; core=al.copy(); ys,xs=np.where(core)
        # ignore the floor shadow (wide, faint) when finding the sole: use rows where the shoe is solid
        solid=np.where((half[...,3]>200).sum(1)>4)[0]; bottom=solid.max()
        cx=xs.mean(); dx=round(foot_centre(side)-cx); dy=SOLE-bottom
        ys0,xs0=max(0,dy),max(0,dx)
        sub=half[ys0-dy:min(half.shape[0],H-dy), xs0-dx:min(half.shape[1],W-dx)]
        region=canvas[ys0:ys0+sub.shape[0], xs0:xs0+sub.shape[1]]
        m=sub[...,3:4]/255.0; region[...]=np.clip(sub*m+region*(1-m),0,255).astype(np.uint8)
        region[...,3]=np.maximum(region[...,3],sub[...,3])
    Image.fromarray(canvas).save(out_path)
    return canvas
if __name__=='__main__':
    for f,iid in [('pumps','pumps-black'),('hightop','sneakers-navy'),('starsneaker','star-sneakers-navy')]:
        fit(f'/tmp/rs/newshoes/{f}.png',f'/tmp/rs/newshoes/{iid}.png')
    print('ok')

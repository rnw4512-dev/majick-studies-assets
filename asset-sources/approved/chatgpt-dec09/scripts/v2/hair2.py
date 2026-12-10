# Two-piece hair from the new sheet: each style comes as a back piece (behind the body) and a front piece (with the
# face opening). The front piece is fitted to the face like before; the back piece uses the same scale, centred and
# top-aligned with the front piece. Writes hair-<id>-back.png / hair-<id>-front.png on the 420 x 920 canvas.
from PIL import Image; import numpy as np; from scipy import ndimage; import json, sys
A=np.array(Image.open('/mnt/user-data/uploads/15789ffd-image.png').convert('RGBA'))
W,H,CX=420,920,210; SCALE=float(sys.argv[3]) if len(sys.argv)>3 else 0; FACE_W=float(sys.argv[1]) if len(sys.argv)>1 else 68; HAIRLINE=float(sys.argv[2]) if len(sys.argv)>2 else 127
PAIRS=[('long-curls',770,1022,19,296),('box-braids',770,1022,320,557),('curly-updo',755,960,586,830),('sleek-bob',780,955,857,1099),
       ('wavy-bob',1075,1242,15,288),('half-up-waves',1060,1330,301,554),('braided-locs',1060,1330,585,831),('curly-space-buns',1063,1235,844,1107)]
B=np.array(Image.open('/tmp/av2/out/base-tone3-medium.png'))[...,3]>120
rows=np.where(B.any(1))[0]; T=int(rows[0]); scalp=B[T:T+22]; face=np.zeros_like(B); face[T+38:T+90,190:232]=True
def clean(sub):
    a=sub[...,3]; sub[...,3]=np.where(a<30,0,a)
    m=ndimage.binary_closing(sub[...,3]>100,iterations=2); lab,n=ndimage.label(m)
    if n>1:
        sizes=ndimage.sum(m,lab,range(1,n+1)); keep=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>0.02*sizes.max()])
        sub[...,3]=np.where(ndimage.binary_dilation(keep,iterations=2),sub[...,3],0)
    return sub
def trimbox(a):
    ys=np.where(a.any(1))[0]; xs=np.where(a.any(0))[0]; return ys[0],ys[-1]+1,xs[0],xs[-1]+1
fits={}
for iid,y0,y1,x0,x1 in PAIRS:
    pair=A[y0:y1,x0:x1].copy(); col=(pair[...,3]>100).sum(0); w=pair.shape[1]
    # split the touching back and front pieces along the lowest-alpha path (a seam), not a straight column
    al=pair[...,3].astype(float); lo,hi=w//3,2*w//3; Hh=al.shape[0]
    cost=al[:,lo:hi].copy(); back_ptr=np.zeros_like(cost,dtype=int)
    for y in range(1,Hh):
        prev=cost[y-1]; cand=np.stack([np.r_[np.inf,prev[:-1]],prev,np.r_[prev[1:],np.inf]])
        k=np.argmin(cand,0); back_ptr[y]=k-1; cost[y]+=cand[k,np.arange(cand.shape[1])]
    seam=np.zeros(Hh,int); seam[-1]=int(np.argmin(cost[-1]))
    for y in range(Hh-1,0,-1): seam[y-1]=seam[y]+back_ptr[y,seam[y]]
    seam+=lo; xs=np.arange(w)[None,:]
    left=pair.copy(); left[...,3]=np.where(xs<seam[:,None],left[...,3],0)
    right=pair.copy(); right[...,3]=np.where(xs>=seam[:,None],right[...,3],0)
    back=clean(left); front=clean(right)
    by0,by1,bx0,bx1=trimbox(back[...,3]>0); back=back[by0:by1,bx0:bx1]
    fy0,fy1,fx0,fx1=trimbox(front[...,3]>0); front=front[fy0:fy1,fx0:fx1]
    msk=front[...,3]>100; h,w=msk.shape; cx=w//2
    col=msk[:,cx]; top=int(np.argmax(col)); hl=top+int(np.argmax(~col[top:]))
    mids=[];widths=[]
    for r in range(hl+30,min(h,hl+80),2):
        row=msk[r]
        if row[cx]: continue
        L=cx-int(np.argmax(row[:cx][::-1])) if row[:cx].any() else 0; R=cx+int(np.argmax(row[cx:])) if row[cx:].any() else w
        mids.append((L+R)/2); widths.append(R-L)
    hm,hw=float(np.median(mids)),float(np.median(widths)); sc=SCALE if SCALE else FACE_W/hw
    fim=Image.fromarray(front).resize((round(w*sc),round(h*sc)),Image.LANCZOS)
    bim=Image.fromarray(back).resize((round(back.shape[1]*sc),round(back.shape[0]*sc)),Image.LANCZOS)
    ox=round(CX-hm*sc); best=None
    for dy in range(-60,61,2):
        oy=round(HAIRLINE-hl*sc)+dy; c=Image.new('RGBA',(W,H)); c.alpha_composite(fim,(ox,oy)); m2=np.array(c)[...,3]>100
        score=(m2[T:T+22]&scalp).sum()/scalp.sum()-3*(m2&face).sum()/face.sum()-abs(dy)/400
        if best is None or score>best[0]: best=(score,dy,c,oy)
    best[2].save(f'/tmp/av2/out/hair-{iid}-front.png')
    cb=Image.new('RGBA',(W,H)); cb.alpha_composite(bim,(round(ox+fim.width/2-bim.width/2),best[3])); cb.save(f'/tmp/av2/out/hair-{iid}-back.png')
    fits[iid]={'scale':round(sc,3),'dy':best[1]}
print(json.dumps(fits))

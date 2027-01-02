# Repair painted Guardian cape layers from an art handoff (see assets/guardians/capes/PROVENANCE.md): drop
# Guardian-copy pixels from front layers, turn straight cut edges into trimmed hems, clear slivers.
# usage: python3 -I tools/repair-cape-layers.py <incoming guardian-capes dir/> <out dir/> <app dir/>
# (pics below lists the Velora batch; extend it for the next Guardian.)
import os, sys, math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
C, OUT, APP = sys.argv[1], sys.argv[2], sys.argv[3]
caps=['probability-scholar-cape','aurelia-wing-and-petal-cloak','solstice-galaxy-cape']
pics=['canon-velora']+[f'velora-{s}-{a}' for s in ['new-bond','apprentice','guardian','ascendant','celestial'] for a in ['walk','play','sleep']]
def src(p): return APP+'public/assets/guardians/canon/velora-guardian.webp' if p=='canon-velora' else APP+'public/assets/guardians/motion/velora/'+'/'.join(p.split('-',1)[1].rsplit('-',1))+'.webp'
def runs(M, minlen):
    segs=[]
    for x in np.nonzero(M.sum(0)>=minlen)[0]:
        col=M[:,x].astype(int); d=np.diff(np.concatenate([[0],col,[0]])); s=np.nonzero(d==1)[0]; e=np.nonzero(d==-1)[0]
        for a,b in zip(s,e):
            if b-a>=minlen: segs.append((int(x),int(a),int(b)))
    return segs
def carve(rgba, vis, rng):
    global GOLD
    px=rgba[...,:3][(rgba[...,3]>200)].astype(float); r,g,b=px[:,0],px[:,1],px[:,2]
    gold=px[(r>170)&(g>120)&(b<110)&(r>b+70)]
    GOLD=np.median(gold,0) if len(gold)>50 else np.array([214.,164.,72.])
    a=rgba[...,3].astype(float); changed=0
    for axis in (0,1):
        A=a if axis==0 else a.T; V=vis if axis==0 else vis.T; R=rgba if axis==0 else rgba.transpose(1,0,2)
        L=(A[:,2:]>150)&(A[:,:-2]<40)&V[:,1:-1]   # fabric on the right of column x+1 (cut faces left)
        Rt=(A[:,:-2]>150)&(A[:,2:]<40)&V[:,1:-1]  # fabric on the left (cut faces right)
        for M,sign in ((L,1),(Rt,-1)):
            for x,y0,y1 in runs(M,24):
                x+=1; n=y1-y0; period=rng.uniform(38,62); ph=rng.uniform(0,6.28); amp=min(16,6+n*0.05)
                for i,y in enumerate(range(max(0,y0-6),min(A.shape[0],y1+6))):
                    t=(y-y0); ramp=min(1,max(0,(t+6)/10),max(0,(n+6-t)/10))
                    depth=ramp*amp*(0.55+0.45*math.sin(2*math.pi*t/period+ph))
                    for k in range(0,int(depth)+6):
                        xx=x+sign*k
                        if not (0<=xx<A.shape[1]): break
                        if k<depth: A[y,xx]=0
                        else:
                            f=(k-depth)
                            if f<1.5: A[y,xx]=min(A[y,xx],170*f/1.5+40)
                            if A[y,xx]<20: continue
                            # a gold trim band along the new hem (as on the capes' painted edges), shaded
                            if f<4.5:
                                g=GOLD*(0.78+0.35*math.sin(math.pi*min(1,f/4.5)))*(0.9+0.2*math.sin(y*0.7))
                                R[y,xx,:3]=np.clip(g,0,255).astype(np.uint8)
                            elif f<8:
                                R[y,xx,:3]=(R[y,xx,:3]*0.7).astype(np.uint8)
                changed+=1
    rgba[...,3]=np.clip(a,0,255).astype(np.uint8); return changed
rng=np.random.default_rng(7)
report=[]
for c in caps:
    os.makedirs(OUT+c,exist_ok=True)
    for p in pics:
        body=np.array(Image.open(src(p)).convert('RGBA')).astype(float)
        front=np.array(Image.open(C+c+'/'+p+'-front.png').convert('RGBA'))
        back=np.array(Image.open(C+c+'/'+p+'-back.png').convert('RGBA'))
        # 1. front pixels that are just the Guardian painted again (ribbon, fur) add nothing and bring hard cuts
        diff=np.abs(front[...,:3].astype(float)-body[...,:3]).mean(-1)
        copy=(front[...,3]>0)&(body[...,3]>180)&(diff<16)
        copy=nd.binary_opening(copy,iterations=2)
        soft=nd.gaussian_filter(copy.astype(float),1.2)
        dropped=int(copy.sum())
        front[...,3]=(front[...,3]*(1-np.clip(soft*1.4,0,1))).astype(np.uint8)
        # small leftover specks
        lab,nl=nd.label(front[...,3]>30); sizes=nd.sum(np.ones_like(lab),lab,range(1,nl+1))
        for i,sz in enumerate(sizes,1):
            if sz<120: front[...,3][lab==i]=0
        # 2. straight cut edges -> soft wavy hems, where they can be seen
        cf=carve(front,np.ones(front.shape[:2],bool),rng)
        vis=(body[...,3]<80)&(front[...,3]<80)
        cb=carve(back,vis,rng)
        for L in (front,back):
            solid=nd.binary_opening(L[...,3]>30,structure=np.ones((3,3)),iterations=1)
            keep=nd.binary_dilation(solid,iterations=2)
            L[...,3]=np.where(keep,L[...,3],0).astype(np.uint8)
        Image.fromarray(front).save(OUT+c+'/'+p+'-front.png'); Image.fromarray(back).save(OUT+c+'/'+p+'-back.png')
        report.append((c[:10],p,dropped,cf,cb))
for r in report:
    if r[2] or r[3] or r[4]: print(r)

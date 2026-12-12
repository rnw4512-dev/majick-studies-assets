# Robes and coats worn, not laid on (owner, Dec 12: "her arms and legs should be inside of them").
# For each outerwear piece: (1) its sleeve (or drape) is extended over any part of her arm above the cuff that it
# does not cover, in the coat's own nearest colour, so her arm is inside the sleeve and only her hand shows below the
# cuff; (2) an "under" mask is written: clothes worn under the coat may only show inside the coat's outline or away
# from her arms, so blouse sleeves no longer poke out beside the coat sleeves (applied in the app as a CSS mask).
from PIL import Image; import numpy as np; from scipy import ndimage; import json, hashlib, sys
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
B=np.array(Image.open(P+'skin/tone3-medium.webp').convert('RGBA'))[...,3]>60
H,W=B.shape
ARM=np.zeros_like(B)
for y in range(236,500):
    xs=np.where(B[y])[0]
    if not len(xs): continue
    for s in np.split(xs,np.where(np.diff(xs)>1)[0]+1):
        c=(s[0]+s[-1])/2
        if y<298:   # shoulders: arm is the part outside the torso band
            for x in s:
                if x<160 or x>262: ARM[y,x]=True
        elif c<160 or c>262: ARM[y,s[0]:s[-1]+1]=True
SIDE={'L':np.arange(W)<211,'R':np.arange(W)>=211}
def process(iid):
    f=P+'outerwear/'+iid+'.webp'; A=np.array(Image.open(f).convert('RGBA')).astype(float); op=A[...,3]>170
    info={}; armkeep=np.zeros_like(B); fill=np.zeros_like(B)
    for sd,cols in SIDE.items():
        arm=ARM&cols[None,:]
        cov=[(y,(op[y]&arm[y]).sum()/max(1,arm[y].sum())) for y in range(300,500) if arm[y].any()]
        cuff=300
        for y,c in cov:
            if c>=.55: cuff=y
        # rows above the cuff where the coat leaves her arm bare -> extend the sleeve
        d,(iy,ix)=ndimage.distance_transform_edt(~op,return_indices=True)
        cuff=min(cuff,432)   # never past her wrists: hands stay hands
        z=arm.copy(); z[cuff+1:]=False; z&=~op&(d<=26)
        fill|=z; info[sd]=cuff
        hand=arm.copy(); hand[:cuff+1]=False; armkeep|=hand
    # sleeveless capes and cloaks: arms out of the cape's sides is how a cape is worn -> no fill
    armall=ARM.copy(); armall[:300]=False; armall[432:]=False
    sleeved=(op&armall).sum()/armall.sum()>=.35
    info['sleeved']=bool(sleeved)
    if not sleeved: fill[:]=False
    # fill colour: the sleeve's own local colour and shading, smoothly blended (normalised convolution), never streaks
    w=op.astype(float); acc=np.stack([ndimage.gaussian_filter(A[...,c]*w,7) for c in range(3)],-1); nw=ndimage.gaussian_filter(w,7)
    col=acc/np.maximum(nw[...,None],1e-3)
    dist_in=ndimage.distance_transform_edt(fill); shade=1-.18*np.clip(1-dist_in/4,0,1)
    A[fill,:3]=col[fill]*shade[fill][:,None]; A[fill,3]=255
    # soften the extension's outer edge
    a=A[...,3]; a2=ndimage.gaussian_filter(a,.6); A[...,3]=np.where(fill,a2,a)
    Image.fromarray(np.clip(A,0,255).astype(np.uint8)).save(f,'WEBP',quality=92,method=6)
    coat=ndimage.binary_dilation(A[...,3]>40,iterations=1)
    zone=np.zeros_like(B); zone[200:500,:160]=True; zone[200:500,263:]=True
    under=coat|~zone|armkeep
    m=np.zeros((H,W,4),np.uint8); m[...,:3]=255; m[...,3]=ndimage.gaussian_filter(under.astype(float),.7)*255
    Image.fromarray(m).save(P+'outerwear/'+iid+'-under.webp','WEBP',quality=90,method=6)
    info['filled']=int(fill.sum()); return info
if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json'))
    for it in cat['categories']['outerwear']:
        print(it['id'],process(it['id'])); it['sha256']=hashlib.sha256(open(P+'outerwear/'+it['id']+'.webp','rb').read()).hexdigest()
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)

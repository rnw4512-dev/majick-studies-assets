# Proportional fitting for tops, vests and dresses: one uniform scale from the garment's own waist (the narrowest
# part of its body between the sleeves) to her waist, placed with its waist on hers. Never stretched. Reports how
# much of her torso and arms (within the garment's rows) stays covered and where the sleeves end.
from PIL import Image; import numpy as np; from scipy import ndimage; import json, sys
sys.path.insert(0,'/tmp/av2/scripts'); from slicer import slice_sheet
W,H=420,920; WAIST=338; CX=211
B=np.array(Image.open('/tmp/av2/out/base-tone3-medium.png'))[...,3]>120
def runs(row):
    xs=np.where(row)[0]
    return [] if not len(xs) else [(s[0],s[-1]) for s in np.split(xs,np.where(np.diff(xs)>1)[0]+1)]
def garment_waist(a):
    h,w=a.shape; best=None
    for y in range(int(h*.25),int(h*.75)):
        rs=[r for r in runs(a[y]) if r[1]-r[0]>4]
        if not rs: continue
        c=w/2; mid=min(rs,key=lambda r:abs((r[0]+r[1])/2-c))
        if mid[0]<c<mid[1] or abs((mid[0]+mid[1])/2-c)<w*.1:
            wd=mid[1]-mid[0]+1
            if len(rs)>=2 or wd<w*.6:
                if best is None or wd<best[1]: best=(y,wd,(mid[0]+mid[1])/2)
    return best
HEAD=np.zeros_like(B); HEAD[:196,160:262]=True
BODY=B.copy(); BODY[:230]=False; BODY[470:]=False
def fit(item,s):
    # scale is the sheet's drawn size; height is searched so the garment covers her shoulders, arms and torso
    # without riding up over her neck and face
    a=item[...,3]>100; h,w=a.shape
    im=Image.fromarray(item).resize((max(1,round(w*s)),max(1,round(h*s))),Image.LANCZOS); A2=np.array(im)[...,3]>100
    xs=np.where(A2[:A2.shape[0]//2].any(0))[0]; ox=round(CX-(xs[0]+xs[-1])/2)
    best=None
    for oy in range(140,280,2):
        c=np.zeros((H,W),bool); y0,y1=oy,min(H,oy+A2.shape[0]); x0,x1=max(0,ox),min(W,ox+A2.shape[1])
        c[y0:y1,x0:x1]=A2[:y1-y0,x0-ox:x1-ox]
        score=(c&BODY).sum()-6*(c&HEAD).sum()
        if best is None or score>best[0]: best=(score,oy)
    oy=best[1]
    c=Image.new('RGBA',(W,H)); c.alpha_composite(im,(ox,oy)); out=np.array(c); op=out[...,3]>200
    near=ndimage.distance_transform_edt(~op)<=3; _,(iy,ix)=ndimage.distance_transform_edt(~op,return_indices=True)
    rows=np.zeros_like(op); rows[max(0,oy):min(H,oy+im.height)]=True
    fill=B&near&~op&rows; fill[:230]=False; out[fill,:3]=out[iy[fill],ix[fill],:3]; out[fill,3]=255; op=out[...,3]>200
    region=B&rows; region[:236]=False
    cover=1-(region&~op).sum()/max(1,region.sum())
    return out,{'scale':round(s,3),'top':int(oy),'bottom':int(oy+im.height),'cover':round(float(cover),3)}
if __name__=='__main__':
    sheet,counts,band,names=sys.argv[1],json.loads(sys.argv[2]),int(sys.argv[3]),sys.argv[4].split(',')
    scale=float(sys.argv[5])
    items=slice_sheet(sheet,counts,only=band); start=sum(counts[:band]); its=items[start:start+counts[band]]
    for it,nm in zip(its,names):
        out,m=fit(it,scale); Image.fromarray(out).save(f'/tmp/av2/fit/{nm}.png'); print(nm,m)

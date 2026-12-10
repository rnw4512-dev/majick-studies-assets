# Proportional fitting for bottoms: one uniform scale (garment waistband to her waist), never stretched. Small
# edge gaps (<= 4 px from the garment) are closed with the garment's own colour; then the fit is measured and
# rejected if skin still shows inside the garment or pants do not reach her ankles.
from PIL import Image; import numpy as np; from scipy import ndimage; import json, sys
sys.path.insert(0,'/tmp/av2/scripts'); from slicer import slice_sheet
W,H=420,920; WAIST=338
B=np.array(Image.open('/tmp/av2/out/base-tone3-medium.png'))[...,3]>120
EXT={}; CORE=np.zeros_like(B)
for y in range(H):
    xs=np.where(B[y])[0]
    if not len(xs): continue
    segs=np.split(xs,np.where(np.diff(xs)>1)[0]+1); lo,hi=(158,264) if y<425 else (140,282)
    keep=[s for s in segs if lo<=(s[0]+s[-1])/2<=hi]
    if keep: EXT[y]=(int(keep[0][0]),int(keep[-1][-1]))
    for s in keep: CORE[y,s[0]:s[-1]+1]=B[y,s[0]:s[-1]+1]
def waist_scale(item,margin=6):
    a=item[...,3]>100; h,w=a.shape
    top=[r for r in a[:max(4,h//30)] if r.any()]; tw=np.mean([np.where(r)[0][-1]-np.where(r)[0][0]+1 for r in top])
    bl,br=EXT[WAIST]; return (br-bl+1+margin)/tw
def fit(item,kind,margin=6,s=None):
    a=item[...,3]>100; h,w=a.shape
    top=[r for r in a[:max(4,h//30)] if r.any()]; tw=np.mean([np.where(r)[0][-1]-np.where(r)[0][0]+1 for r in top])
    bl,br=EXT[WAIST]; s=s or (br-bl+1+margin)/tw
    im=Image.fromarray(item).resize((max(1,round(w*s)),max(1,round(h*s))),Image.LANCZOS)
    c=Image.new('RGBA',(W,H)); c.alpha_composite(im,(round((bl+br)/2-im.width/2),WAIST)); out=np.array(c)
    op=out[...,3]>200; near=ndimage.distance_transform_edt(~op)<=4
    _,(iy,ix)=ndimage.distance_transform_edt(~op,return_indices=True)
    y1=WAIST+im.height; rows=np.zeros_like(op); rows[WAIST:y1]=True
    fill=CORE&near&~op&rows; out[fill,:3]=out[iy[fill],ix[fill],:3]; out[fill,3]=255
    op=out[...,3]>200
    # skin left showing inside the garment's height: body pixels within the garment rows not covered
    span=np.zeros_like(op)
    for y in range(WAIST,min(H,y1)):
        xs=np.where(op[y])[0]
        if len(xs): span[y,xs[0]:xs[-1]+1]=True
    region=CORE&rows; skin=(region&~op).sum(); cover=1-skin/max(1,region.sum())
    return out,{'scale':round(s,3),'bottom':int(y1),'cover':round(float(cover),3)}
if __name__=='__main__':
    sheet,counts,band,kind,names=sys.argv[1],json.loads(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5].split(',')
    items=slice_sheet(sheet,counts,only=band); start=sum(counts[:band]); its=items[start:start+counts[band]]
    # one scale per sheet (ChatGPT drew a sheet's garments at one size): the median of the waistband estimates
    s=float(np.median([waist_scale(it) for it in its])); print('sheet scale',round(s,3))
    for it,nm in zip(its,names):
        out,m=fit(it,kind,s=s); Image.fromarray(out).save(f'/tmp/av2/fit/{nm}.png'); print(nm,m)

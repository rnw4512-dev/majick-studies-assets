# Cut footwear/legwear sheet 01 into single items and fit them on the avatar canvas.
# Shoes and socks: each shoe scaled to the foot width, sole on the ground line, centred on its foot.
# Tights: each leg stretched into the base's leg (hem to sole) and clipped to the leg's own outline.
from PIL import Image; import numpy as np; from scipy import ndimage; import json
W,H=420,920; HEM=424; SOLE=753; FOOT={'L':193,'R':231}; FOOT_W=43
A=np.array(Image.open('/tmp/av/full/footwear/footwear_legwear_sheet_01.png').convert('RGBA'))
m=ndimage.binary_opening(A[...,3]>200,iterations=1); lab,n=ndimage.label(m)
comps=[(i+1,s) for i,s in enumerate(ndimage.find_objects(lab)) if (lab[s]==i+1).sum()>800]
rows={}
for i,s in comps: rows.setdefault(min([15,150,375,500,616,862],key=lambda y:abs(y-s[0].start)),[]).append((i,s))
B=np.array(Image.open('/tmp/av2/out/base-tone3-medium.png'))[...,3]>60
legs=B.copy(); legs[:HEM]=False; ll,nn=ndimage.label(legs)
keep=[k+1 for k,s in enumerate(ndimage.find_objects(ll)) if s[0].stop>=SOLE-5]
legs=np.isin(ll,keep)
# the hands rest against the thighs at the hem: keep only the thighs (measured outline x 92..209 above y 460)
legs[:500,:143]=False; legs[:500,280:]=False
def piece(i,s):
    obj=ndimage.binary_dilation(lab==i,iterations=2)[s]
    sub=A[s].copy(); sub[...,3]=np.where(obj,sub[...,3],0); sub[...,3]=np.where(sub[...,3]<60,0,sub[...,3]); return sub
def halves(group):
    group=sorted(group,key=lambda t:t[1][1].start)
    if len(group)>=2: return piece(*group[0]),piece(*group[-1])
    p=piece(*group[0]); a=p[...,3].astype(float); w=a.shape[1]; mid=w//4+int(np.argmin(a.sum(0)[w//4:3*w//4]))
    return p[:,:mid],p[:,mid:]
def pairs(row):
    row=sorted(row,key=lambda t:t[1][1].start); out=[[row[0]]]
    for t in row[1:]:
        if t[1][1].start-out[-1][-1][1][1].stop<6: out[-1].append(t)
        else: out.append([t])
    return out
def trim(p):
    a=p[...,3]>0; ys=np.where(a.any(1))[0]; xs=np.where(a.any(0))[0]; return p[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
def place_shoe(p,side,c):
    p=trim(p); h,w=p.shape[:2]; a=p[...,3]>0; sole=a[int(h*.75):]; sw=np.where(sole.any(0))[0]; sw=sw[-1]-sw[0]+1
    sc=FOOT_W/sw; im=Image.fromarray(p).resize((max(1,round(w*sc)),max(1,round(h*sc))),Image.LANCZOS)
    c.alpha_composite(im,(round(FOOT[side]-im.width/2),SOLE-im.height))
def place_tights(p,side,c):
    p=trim(p); half=legs.copy(); half[:,:212 if side=='R' else 0]=False if side=='R' else half[:,:0]
    half=legs.copy(); 
    if side=='L': half[:,212:]=False
    else: half[:,:212]=False
    ys=np.where(half.any(1))[0]; xs=np.where(half.any(0))[0]
    im=Image.fromarray(p).resize((xs[-1]-xs[0]+1,ys[-1]-ys[0]+1),Image.LANCZOS)
    layer=Image.new('RGBA',(W,H)); layer.alpha_composite(im,(int(xs[0]),int(ys[0])))
    L=np.array(layer); op=L[...,3]>150
    _,(iy,ix)=ndimage.distance_transform_edt(~op,return_indices=True)
    fill=half&~op; L[fill,:3]=L[iy[fill],ix[fill],:3]; L[fill,3]=255
    L[...,3]=np.where(half,L[...,3],0)
    # fill any uncovered leg pixels with the tights colour so no skin shows through the edges
    c.alpha_composite(Image.fromarray(L))
ROWS=[(15,'ankle-boots','Ankle boots',['black','violet','forest','crimson','cream','navy','chestnut','moonwhite']),
      (150,'tall-boots','Tall lace-up boots',['black','violet','forest','crimson','cream','navy','chestnut','moonwhite']),
      (375,'sneakers','Starlace sneakers',['black','violet','forest','crimson','cream','navy','rose','sky']),
      (500,'loafers','Loafers & Mary Janes',['black','violet','forest','crimson','cream','navy','chestnut','moonwhite']),
      (616,'tights','Tights',['black-sheer','violet','cocoa','forest','navy','crimson','cream-lace','black-fishnet','violet-moons','navy-moons','forest-vines','lavender-blooms']),
      (862,'socks','Ruffle & knit socks',['white-violet-bow','black-gold-bow','cream-gold-bow','violet-gold-bow','forest-gold-bow','crimson-gold-bow','cream-knit','black-gold-stripe','violet-moon','navy-star','cream-vine','navy-argyle'])]
manifest=[]
for y,kind,label,colors in ROWS:
    cw=1536/len(colors); ps=[[t for t in rows[y] if int(((t[1][1].start+t[1][1].stop)/2)//cw)==k] for k in range(len(colors))]; assert all(ps),(kind,[len(p) for p in ps])
    for pr,col in zip(ps,colors):
        Lp,Rp=halves(pr); c=Image.new('RGBA',(W,H))
        if kind=='tights': place_tights(Lp,'L',c); place_tights(Rp,'R',c)
        else: place_shoe(Lp,'L',c); place_shoe(Rp,'R',c)
        cat='legwear' if kind in ('tights','socks') else 'footwear'
        iid=f'{kind}-{col}'; c.save(f'/tmp/av2/out/{cat}-{iid}.png')
        manifest.append({'id':iid,'category':cat,'kind':label,'color':col})
json.dump(manifest,open('/tmp/av2/feet-manifest.json','w'),indent=1); print(len(manifest))

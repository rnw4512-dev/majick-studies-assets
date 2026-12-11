# Cut ChatGPT's Dec 9 9:43 PM footwear sheet (6 rows x 6 pairs) and fit each shoe to her feet like the earlier
# shoes: scale so the shoe's widest point in its lower half matches her foot width, sole on her ground line,
# centred on each foot. Proportions unchanged.
from PIL import Image; import numpy as np; from scipy import ndimage; import json
SRC='/mnt/user-data/uploads/a6955f96-image.png'; W,H=420,920; SOLE=753; FOOT={'L':193,'R':231}; FOOT_W=44
A=np.array(Image.open(SRC).convert('RGBA'))
ROWS=[(26,202),(236,418),(452,627),(660,837),(865,1148),(1197,1346)]
NAMES=[[('pumps-violet','Violet star pumps'),('pumps-black','Black star pumps'),('pumps-crimson','Crimson star pumps'),('pumps-forest','Forest star pumps'),('pumps-cream','Cream star pumps'),('pumps-onyx','Onyx gold pumps')],
 [('strappy-heels-violet','Violet strappy heels'),('strappy-heels-black','Black strappy heels'),('strappy-heels-crimson','Crimson strappy heels'),('strappy-heels-cream','Cream strappy heels'),('ankle-strap-heels-black','Black ankle-strap heels'),('ankle-strap-heels-crimson','Crimson ankle-strap heels')],
 [('maryjane-heels-violet','Violet Mary Jane heels'),('maryjane-heels-black','Black Mary Jane heels'),('maryjane-heels-crimson','Crimson Mary Jane heels'),('maryjane-heels-forest','Forest Mary Jane heels'),('maryjane-heels-cream','Cream Mary Jane heels'),('maryjane-heels-onyx','Onyx star Mary Jane heels')],
 [('chain-booties-violet','Violet chain booties'),('chain-booties-black','Black chain booties'),('chain-booties-crimson','Crimson chain booties'),('chain-booties-forest','Forest chain booties'),('buckle-booties-cream','Cream buckle booties'),('laced-booties-black','Black laced booties')],
 [('heeled-knee-boots-violet','Violet heeled knee boots'),('heeled-knee-boots-black','Black heeled knee boots'),('heeled-knee-boots-crimson','Crimson heeled knee boots'),('heeled-knee-boots-forest','Forest heeled knee boots'),('heeled-knee-boots-cream','Cream heeled knee boots'),('laced-knee-boots-black','Black laced knee boots')],
 [('star-loafers-black','Black star loafers'),('star-loafers-crimson','Crimson star loafers'),('star-loafers-brown','Brown star loafers'),('star-sneakers-cream','Cream star sneakers'),('star-sneakers-black','Black star sneakers'),('star-sneakers-violet','Violet star sneakers')]]
def trim(p):
    a=p[...,3]>0; ys=np.where(a.any(1))[0]; xs=np.where(a.any(0))[0]; return p[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
def clean(p):
    p=p.copy(); a=p[...,3]; p[...,3]=np.where(a<40,0,a)
    m=ndimage.binary_closing(p[...,3]>100,iterations=2); lab,n=ndimage.label(m)
    if n>1:
        sz=ndimage.sum(m,lab,range(1,n+1)); keep=ndimage.binary_dilation(lab==int(np.argmax(sz))+1,iterations=2); p[...,3]=np.where(keep,p[...,3],0)
    return trim(p)
BASE=np.array(Image.open('/home/claude/rnw4512-dev/majick-studies-assets/app/public/assets/avatar/skin/tone3-medium.webp').convert('RGBA'))[...,3]>60
FEET={}
for sd in 'LR':
    m=BASE.copy(); m[:690]=False
    if sd=='L': m[:,212:]=False
    else: m[:,:212]=False
    FEET[sd]=m
NEARF=ndimage.binary_dilation(BASE,iterations=3)
def place(p,side,c):
    # widest-point guess, then search scale and drop so the shoe covers her whole foot (toes included) with the
    # least overhang; still one uniform scale
    a=p[...,3]>100; h,w=a.shape; low=a[h//2:]; sw=max(np.where(r)[0][-1]-np.where(r)[0][0]+1 for r in low if r.any())
    g=FOOT_W/sw; best=None; foot=FEET[side]
    for s in np.arange(g*.95,g*1.45,g*.025):
        im=Image.fromarray(p).resize((max(1,round(w*s)),max(1,round(h*s))),Image.LANCZOS); m=np.array(im)[...,3]>100
        for dy in range(0,16,2):
            for dx in (-2,0,2):
                x0=round(FOOT[side]-im.width/2)+dx; y0=SOLE-im.height+dy
                M=np.zeros_like(foot); ys,xs=slice(max(0,y0),min(H,y0+m.shape[0])),slice(max(0,x0),min(W,x0+m.shape[1]))
                M[ys,xs]=m[ys.start-y0:ys.stop-y0,xs.start-x0:xs.stop-x0]
                cov=(M&foot).sum()/foot.sum(); over=(M&~NEARF).sum()/foot.sum()
                sc=cov-0.35*over-0.15*abs(s/g-1)
                if best is None or sc>best[0]: best=(sc,s,dx,dy,im,cov)
    _,s,dx,dy,im,cov=best
    if LOW:   # front view: a low shoe runs from her ankle (y 702) to just past her toes (y 758), so its drawn
              # top-down length is foreshortened to that height; width keeps the fitted scale
        im=Image.fromarray(p).resize((round(w*s),58),Image.LANCZOS)
        c.alpha_composite(im,(round(FOOT[side]-im.width/2)+dx,758-58)); return round(cov,3)
    c.alpha_composite(im,(round(FOOT[side]-im.width/2)+dx,SOLE-im.height+dy)); return round(cov,3)
man=[]; LOW=False
for (y0,y1),names in zip(ROWS,NAMES):
    band=A[y0:y1]; cw=A.shape[1]/6
    for k,(iid,name) in enumerate(names):
        cell=band[:,int(k*cw):int((k+1)*cw)]; col=(cell[...,3]>100).sum(0); w=cell.shape[1]
        cut=w//3+int(np.argmin(col[w//3:2*w//3]))
        L=clean(cell[:,:cut]); R=clean(cell[:,cut:])
        LOW=iid.startswith(('pumps','strappy','ankle-strap','maryjane','star-loafers','star-sneakers'))
        c=Image.new('RGBA',(W,H)); sL=place(L,'L',c); sR=place(R,'R',c); c.save(f'out/{iid}.png')
        man.append({'id':iid,'name':name,'scale':round((sL+sR)/2,3)})
json.dump(man,open('man.json','w'),indent=1); print(len(man),[m['scale'] for m in man][:12])

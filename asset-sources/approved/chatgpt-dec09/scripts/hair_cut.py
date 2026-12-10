# Isolate the 8 front hairstyles and fit each on the avatar canvas: face-hole centre on the head centre, face-hole
# width to the face width, hairline on the forehead. Writes out/hair-<id>.png (canvas size) and a fit preview.
from PIL import Image; import numpy as np; from scipy import ndimage; import json, sys
A=np.array(Image.open('/tmp/av/full/Avatar/Eight_hairstyles.png').convert('RGBA'))
a=A[...,3].copy()
band=a[700:1200,270:320].sum(0); cut=270+int(np.argmin(band)); a2=a.copy(); a2[700:1200,cut]=0
m=ndimage.binary_closing(a2>100,iterations=4); m[700:1200,cut]=False
lab,n=ndimage.label(m)
objs=[(i+1,s) for i,s in enumerate(ndimage.find_objects(lab)) if (lab[s]==i+1).sum()>5000]
objs.sort(key=lambda t:(t[1][0].start//300,t[1][1].start))
IDS=['long-curls','box-braids','curly-updo','sleek-bob','curly-bob','half-up-curls','braided-locs','curly-space-buns']
FACE_W=float(sys.argv[1]) if len(sys.argv)>1 else 74; HAIRLINE=float(sys.argv[2]) if len(sys.argv)>2 else 40
CX=150; W,H=300,750; fits={}
B=np.array(Image.open('/tmp/avb/out/base-tone3-medium.png'))[...,3]>60
rows=np.where(B.any(1))[0]; T=int(rows[0]); scalp=B[T:T+20]; face=np.zeros_like(B); face[T+34:T+80,128:172]=True
for k,(i,s) in enumerate(objs):
    obj=ndimage.binary_dilation(lab==i,iterations=2)
    sub=A[s].copy(); sub[...,3]=(sub[...,3]*obj[s]).astype(np.uint8)
    msk=sub[...,3]>100; h,w=msk.shape; cx=w//2
    col=msk[:,cx]; top=int(np.argmax(col)); hl=top+int(np.argmax(~col[top:]))
    mids=[];widths=[]
    for r in range(hl+40,min(h,hl+90),2):
        row=msk[r]
        if row[cx]: continue
        L=cx-int(np.argmax(row[:cx][::-1])) if row[:cx].any() else 0; R=cx+int(np.argmax(row[cx:])) if row[cx:].any() else w
        mids.append((L+R)/2); widths.append(R-L)
    hm,hw=float(np.median(mids)),float(np.median(widths))
    sc=FACE_W/hw
    img=Image.fromarray(sub).resize((max(1,round(w*sc)),max(1,round(h*sc))),Image.LANCZOS)
    ox=round(CX-hm*sc); best=None
    for dy in range(-70,71,2):
        oy=round(HAIRLINE-hl*sc)+dy
        c=Image.new('RGBA',(W,H)); c.alpha_composite(img,(ox,oy)); m2=np.array(c)[...,3]>100
        score=(m2[T:T+20]&scalp).sum()/scalp.sum()-3*(m2&face).sum()/face.sum()-abs(dy)/400
        if best is None or score>best[0]: best=(score,dy,c)
    c=best[2]; fits.setdefault('dy',{})[IDS[k]]=best[1]
    c.save(f'/tmp/avb/out/hair-{IDS[k]}.png'); fits[IDS[k]]={'scale':round(sc,3),'holeW':hw,'hairline':hl}
print(json.dumps(fits))

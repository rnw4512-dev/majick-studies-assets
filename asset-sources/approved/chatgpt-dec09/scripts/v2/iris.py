# Eye colours: ChatGPT's 8 iris colours (sampled from its overlays) applied exactly over her own painted irises
# (centres measured on the base: L 190.7,163.1 / R 230.2,163.2; the five bases share the same eyes). The tint follows
# her iris's own light and dark, so the pupil, rim and catch-light stay as painted.
import sys, json; sys.path.insert(0,'/tmp/av3'); from map import mapped
from PIL import Image; import numpy as np; from scipy import ndimage
P='/home/claude/rnw4512-dev/majick-studies-assets/app/public/assets/avatar/'
B=np.array(Image.open(P+'skin/tone3-medium.webp').convert('RGBA')).astype(float); L=B[...,:3].mean(-1)
H,W=L.shape; YY,XX=np.mgrid[0:H,0:W]
w=np.zeros((H,W))
for cx,cy in ((190.7,163.1),(230.2,163.2)):
    r=np.hypot(XX-cx,(YY-cy)*1.05); disk=np.clip((7.2-r)/1.5,0,1)
    w=np.maximum(w,disk)
iris=w*np.clip((205-L)/70,0,1)*np.clip((L-14)/18,0,1)   # dark iris, not the white or the black pupil core
iris=ndimage.gaussian_filter(iris,.5)
items=[i for i in json.load(open('/tmp/rep/p/manifest.json'))['items'] if i['category']=='eyes']
out=[]
for it in items:
    o=np.array(mapped('/tmp/rep/p/'+it['file'])).astype(float); m=o[...,3]>60
    col=np.median(o[m][:,:3],0); col=col/max(col.max(),1)*235
    rel=np.clip(L/np.percentile(L[iris>.5],60),.35,1.5)
    rgb=np.clip(col[None,None,:]*rel[...,None],0,255)
    A=np.zeros((H,W,4)); A[...,:3]=rgb; A[...,3]=iris*0.82*255
    Image.fromarray(A.astype(np.uint8)).save(f"/tmp/rep/eyesfix/{it['id']}.png"); out.append((it['id'],it['name'],col.round().tolist()))
print(out)

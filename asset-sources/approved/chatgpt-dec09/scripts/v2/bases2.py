# New Dec 9 (8:55 PM) body sheet: five front bases, separated at the empty columns between them, placed on the
# 420 x 920 canvas at native resolution (head centre x 210, head top y 110).
from PIL import Image; import numpy as np; import json
SRC='/mnt/user-data/uploads/15789ffd-image.png'; W,H,CX,TOP=420,920,210,110
A=np.array(Image.open(SRC).convert('RGBA'))
cuts=[40,248,457,666,874,1083]; tones=['tone1-fair','tone2-light','tone3-medium','tone4-tan','tone5-deep']; info={}
for k,t in enumerate(tones):
    sub=A[60:715,cuts[k]:cuts[k+1]].copy(); a=sub[...,3]
    sub[...,3]=np.where(a<24,0,a)
    m=sub[...,3]>120; ys=np.where(m.any(1))[0]; y0=ys[0]
    cs=[(np.where(m[r])[0].min()+np.where(m[r])[0].max())/2 for r in range(y0+8,y0+50)]; cx=float(np.mean(cs))
    c=Image.new('RGBA',(W,H)); c.alpha_composite(Image.fromarray(sub),(round(CX-cx),TOP-int(y0))); c.save(f'/tmp/av2/out/base-{t}.png')
    B=np.array(c)[...,3]>120; rows=np.where(B.any(1))[0]; info[t]={'top':int(rows[0]),'bottom':int(rows[-1])}
print(json.dumps(info))

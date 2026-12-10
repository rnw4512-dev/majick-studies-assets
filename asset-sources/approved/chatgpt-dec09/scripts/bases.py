# Place each cleaned front base on the shared avatar canvas (2x of the sheet), aligned by head centre and head top.
from PIL import Image; import numpy as np, glob, json, sys
W,H,S,CX,TOP=300,750,2.0,150,70
info={}
for f in sorted(glob.glob('/tmp/av/out/send/base-front-tone*.png')):
    tone=f.split('base-front-')[1][:-4]
    im=Image.open(f).convert('RGBA'); A=np.array(im); a=A[...,3]>40
    ys=np.where(a.any(1))[0]; y0=ys[0]
    cs=[(np.where(a[r])[0].min()+np.where(a[r])[0].max())/2 for r in range(y0+5,y0+30)]
    cx=float(np.mean(cs))
    big=im.resize((round(im.width*S),round(im.height*S)),Image.LANCZOS)
    c=Image.new('RGBA',(W,H)); c.alpha_composite(big,(round(CX-cx*S),round(TOP-y0*S)))
    c.save(f'/tmp/avb/out/base-{tone}.png')
    # head geometry on the canvas
    B=np.array(c)[...,3]>60; rows=np.where(B.any(1))[0]
    widths=[(r,np.where(B[r])[0].max()-np.where(B[r])[0].min()+1) for r in range(rows[0],rows[0]+110)]
    info[tone]={'top':int(rows[0]),'bottom':int(rows[-1]),'headW':int(max(w for r,w in widths[:90]))}
print(json.dumps(info))

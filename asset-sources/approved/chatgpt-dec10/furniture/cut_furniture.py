# Cut the Sanctuary furniture from ChatGPT's "guardian-furniture-and-toys.png" sheet (Dormitory_and_Guardian_Furniture zip).
# Each piece is isolated by its own alpha region (faint noise < 70 dropped), trimmed, resized (Lanczos) to at most 360 px,
# and saved as WebP. The armchair and teepee touch on the sheet and are split along the chair's front leg.
# No repainting or recoloring.
import json, hashlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage
SRC=sys.argv[1]; OUT=sys.argv[2]
A=np.array(Image.open(SRC).convert('RGBA')); a=A[...,3]; H,W=a.shape
YY,XX=np.mgrid[0:H,0:W]
m=ndimage.binary_closing(a>140,iterations=3); m=ndimage.binary_fill_holes(m); lab,n=ndimage.label(m)
def piece_at(x,y):
    k=lab[y,x]; assert k>0,(x,y); obj=ndimage.binary_dilation(lab==k,iterations=2); return obj
# (name, a point inside the object on the sheet)
PIECES=[('hammock',1100,120),('canopy-bed',200,150),('crescent-bed',540,190),('cat-cave',820,150),
 ('bookshelf',1140,380),('cottage',940,420),('treehouse',560,450),('cat-tower',110,560),('fountain',785,560),
 ('orb-lamp',1192,560),('twin-bowls',1000,600),('feast-bowls',1395,590),('bathtub',140,740),('bath-basket',540,740),
 ('yarn-ball',1230,720),('feather-toy',965,700),('gift-box',660,725),('star-orb',765,743),('gold-ball',864,743),
 ('fish-toy',1350,752),('mouse-toy',1348,680),('potion-tray',326,790),('rope-toy',1460,760)]
def save(name,mask):
    sub=A.copy(); sub[...,3]=np.where(mask&(a>=70),a,0)
    ys,xs=np.where(sub[...,3]>0); crop=Image.fromarray(sub[ys.min():ys.max()+1,xs.min():xs.max()+1])
    crop.thumbnail((360,360),Image.LANCZOS); f=f'{OUT}/{name}.webp'; crop.save(f,'WEBP',quality=90,method=6)
    return {'id':name,'w':crop.width,'h':crop.height,'sha256':hashlib.sha256(open(f,'rb').read()).hexdigest()}
out=[]
# armchair / teepee: one connected region on the sheet
both=piece_at(1400,100)|piece_at(1380,400)
leg=(XX>=1336)&(XX<=1358)&(YY<244)
tee=(((YY>=226)&(XX>=1325)&(XX<=1428))|(YY>=252))&~leg
out.append(save('armchair',both&~tee&(XX>=1275)))
out.append(save('teepee',both&tee))
for name,x,y in PIECES: out.append(save(name,piece_at(x,y)))
json.dump(out,open(f'{OUT}/pieces.json','w'),indent=1)
print(len(out),'pieces')

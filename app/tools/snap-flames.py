# Arcane flames on painted lights (Dec 16). Owner: the fire wasn't in the lantern but outside it. Each flame in
# room-cast.json is moved onto the nearest warm painted light (candle wick, lantern glass, brazier) so it burns inside it,
# and kept small enough to sit there. A few are set by hand after checking each one by eye. Usage (from app/):
#   python3 tools/snap-flames.py [--dry]
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage
P='src/ui/magic/room-cast.json'; cast=json.load(open(P))
FILES={'sanctuary':'celestial-sanctuary-v1','study':'learn-classroom-v2','atelier':'enchanted-atelier-v1','games':'enchanted-game-realm-v1',
       'learn':'ancient-study-library-v1','observatory':'game-observatory-v1','journal':'scholars-journal-v1','home':'fairy-hatch-forest',
       'council':'council-chamber-v1','trials':'trial-chamber-v1'}
KEEP={('trials',1),('trials',2),('trials',3),('home',0),('home',1),('observatory',4)}   # already burning in their lantern/brazier
REMOVE={('study',11),('journal',1),('council',6)}   # floated on an armillary sphere / beside a lit candle / on a bare wall
MANUAL={('sanctuary',2):{'w':2.4}}                                                       # star lantern: much smaller
# set by eye: fire under the cauldron between its legs; inside the hanging lantern below the pillar capital
FIXED={('atelier',2):{'x':14.5,'y':63.5,'w':2.0},('games',2):{'x':11.7,'y':27.4,'w':2.0}}
out={}
for room,acts in cast.items():
    if room not in FILES: out[room]=acts; continue
    im=Image.open('public/assets/scenes/'+FILES[room]+'.webp').convert('RGB'); W,H=im.size; a=np.asarray(im).astype(float)
    r,g,b=a[...,0],a[...,1],a[...,2]; L=ndimage.gaussian_filter(a@[.3,.59,.11],1.2)
    warm=ndimage.gaussian_filter(((r>b+35)&(r>150)).astype(float),1.0)>.5
    new=[]
    for i,c in enumerate(acts):
        if c.get('actor')!='flame' or (room,i) in KEEP: new.append(c); continue
        if (room,i) in REMOVE: print('remove',room,i); continue
        if (room,i) in FIXED: c=dict(c); c.update(FIXED[(room,i)]); print('fixed',room,i,FIXED[(room,i)]); new.append(c); continue
        c=dict(c); c.update(MANUAL.get((room,i),{}))
        x=W*c['x']/100; y=H*c['y']/100; h=W*c['w']/100*1.35
        cx,cy=x,y-h*.35                                   # search around the lower part of the flame
        R=int(W*.03); x0,y0,x1,y1=int(max(0,cx-R)),int(max(0,cy-R)),int(min(W,cx+R)),int(min(H,cy+R))
        sub=np.where(warm[y0:y1,x0:x1],L[y0:y1,x0:x1],0)
        if sub.max()<200: print('no warm light near',room,i); new.append(c); continue
        by,bx=np.unravel_index(np.argmax(sub),sub.shape); bx+=x0; by+=y0
        nx,ny=round(bx/W*100,1),round(by/H*100+.9,1)       # flame base just below the brightest point (wick / glass)
        print(room,i,(c['x'],c['y'],c['w']),'->',(nx,ny,min(c['w'],2.4) if (room,i) not in MANUAL else c['w']))
        c['x'],c['y']=nx,ny
        if (room,i) not in MANUAL: c['w']=min(c['w'],2.4)
        new.append(c)
    out[room]=new
if '--dry' not in sys.argv: json.dump(out,open(P,'w'),indent=1,ensure_ascii=False)

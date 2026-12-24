# Window-glass masks for room weather (Dec 16). For each painted room with weather, the pixels inside its weather boxes
# that are window glass (cool blue/violet night sky, darker than the lit interior) become an alpha mask, so rain, clouds
# and lightning show only on the glass and never on frames, walls, banners or curtains inside the room.
# Usage (from app/): python3 tools/window-glass.py   -> public/assets/scenes/weather/<painting>-glass.webp
import json
import numpy as np
from PIL import Image
from scipy import ndimage
cast=json.load(open('src/ui/magic/room-cast.json'))
FILES={'sanctuary':'celestial-sanctuary-v1','study':'learn-classroom-v2','atelier':'enchanted-atelier-v1','games':'enchanted-game-realm-v1',
       'learn':'ancient-study-library-v1','observatory':'game-observatory-v1','journal':'scholars-journal-v1'}
for room,f in FILES.items():
    im=Image.open('public/assets/scenes/'+f+'.webp').convert('RGB'); W,H=im.size
    a=np.asarray(im).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; L=a@[.3,.59,.11]
    box=np.zeros((H,W),bool)
    for c in cast[room]:
        if c.get('actor')=='weather':
            box[int(H*c['y']/100):int(H*(c['y']+c['h'])/100),int(W*c['x']/100):int(W*(c['x']+c['w'])/100)]=True
    glass=box&(b>r+12)&(b>g+8)&(L<170)
    glass=ndimage.binary_closing(ndimage.binary_opening(glass,iterations=1),iterations=2)
    alpha=(ndimage.gaussian_filter(glass.astype(float),1.0)*255).astype(np.uint8)
    out=np.zeros((H,W,4),np.uint8); out[...,:3]=255; out[...,3]=alpha
    Image.fromarray(out).resize((W//2,H//2),Image.LANCZOS).save('public/assets/scenes/weather/'+f+'-glass.webp','WEBP',lossless=True)
    print(room,f,round(glass.sum()/max(box.sum(),1),2))

# Depth-v2 paintings (Dec 24): same rule, weather boxes from depth-v2.json -> weather/depth-v2/<painting>-glass.webp
import os
depth=json.load(open('src/ui/magic/depth-v2.json'))
os.makedirs('public/assets/scenes/weather/depth-v2',exist_ok=True)
for room,v in depth['rooms'].items():
    f=v['painting'].replace('.webp','')
    im=Image.open('public/assets/scenes/'+f+'.webp').convert('RGB'); W,H=im.size
    a=np.asarray(im).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; L=a@[.3,.59,.11]
    box=np.zeros((H,W),bool)
    for c in v['cast']:
        if c.get('actor')=='weather':
            box[int(H*c['y']/100):int(H*(c['y']+c['h'])/100),int(W*c['x']/100):int(W*(c['x']+c['w'])/100)]=True
    glass=box&(b>r+12)&(b>g+8)&(L<170)
    glass=ndimage.binary_closing(ndimage.binary_opening(glass,iterations=1),iterations=2)
    alpha=(ndimage.gaussian_filter(glass.astype(float),1.0)*255).astype(np.uint8)
    out=np.zeros((H,W,4),np.uint8); out[...,:3]=255; out[...,3]=alpha
    Image.fromarray(out).resize((W//2,H//2),Image.LANCZOS).save('public/assets/scenes/weather/'+f+'-glass.webp','WEBP',lossless=True)
    print(room,f,round(glass.sum()/max(box.sum(),1),2))

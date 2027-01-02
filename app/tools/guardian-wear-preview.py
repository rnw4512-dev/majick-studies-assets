# Preview of Guardian wear placement; mirrors src/core/guardian-wear.ts (keep the two in step).
# usage: python3 tools/guardian-wear-preview.py out.png canon/velora:solstice-solar-circlet,solstice-moon-collar ...
#   env S = cell size (px), C = columns. Add fit points for a new picture to src/core/guardian-wear.json first.
import sys, json, math
from PIL import Image, ImageDraw
import os
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/'
_d=json.load(open(A+'src/core/guardian-wear.json')); FIT=_d['frames']; WEAR=_d['items']
arts={t['id']:t['art'] for t in json.load(open(A+'src/core/treasures.json'))}
def place(f, w):
    x1,y1,x2,y2=f['e']; cx,cy=(x1+x2)/2,(y1+y2)/2; s=math.hypot(x2-x1,y2-y1); ang=math.degrees(math.atan2(y2-y1,x2-x1))
    nx,ny,nw=f['n']; px,py=f['p']; hx,hy=f['h']
    sl=w['slot']
    if sl=='head': ax,ay,ref,rot=hx,hy,1.3*s,ang
    elif sl=='eyes': ax,ay,ref,rot=cx,cy,s,ang
    elif sl=='eye': ax,ay,ref,rot=x2,y2,0.42*s,ang
    elif sl=='neck': ax,ay,ref,rot=nx,ny+0.08*nw,0.85*nw,0
    elif sl=='chest': ax,ay,ref,rot=nx,ny+0.45*nw,0.45*nw,0
    elif sl=='pendant': ax,ay,ref,rot=nx,ny-0.05*nw,0.85*nw,0
    elif sl=='back':
        if 'b' in f:
            return dict(x=f['b'][0],y=f['b'][1],width=f['b'][2]/w['span'],rot=0,behind=False,mask=True,cut=('right' if f['b'][0]<f['b'][3] else 'left',f['b'][3]))
        ax,ay,ref,rot=nx,ny-0.05*nw,3.0*nw,0
    elif sl=='side': ax,ay,ref,rot=nx+0.4*(px-nx)+0.5*nw,ny+0.62*(py-ny),0.7*nw,0
    elif sl=='paw': ax,ay,ref,rot=px,py,1.1*nw,0
    elif sl=='wrist': ax,ay,ref,rot=px,py-0.15*nw,0.4*nw,0
    return dict(x=ax,y=ay,width=ref/w['span'],rot=rot,behind=sl=='back',mask=False)
def render(key, items, S=480):
    bg=Image.new('RGBA',(S,S),(40,30,50,255))
    g=key.split('/'); src=A+'public/assets/guardians/'+('canon/'+g[1]+'-guardian.webp' if g[0]=='canon' else 'motion/'+'/'.join(g[1:])+'.webp')
    body=Image.open(src).convert('RGBA').resize((S,S))
    layers=[]
    for it in items:
        w=WEAR[it]; p=place(FIT[key],w)
        art=Image.open(A+'public/'+arts[it]).convert('RGBA')
        W=p['width']/100*S; H=W*art.height/art.width
        art=art.resize((max(1,round(W)),max(1,round(H))))
        if w.get('clip'):
            import numpy as np; a=np.array(art); a[:int(w['clip']*a.shape[0]),:,3]=0; art=Image.fromarray(a)
        ox,oy=w['ax']*W,w['ay']*H
        # rotate about the anchor
        pad=int(max(W,H)); c=Image.new('RGBA',(pad*2+int(W),pad*2+int(H)))
        c.alpha_composite(art,(pad,pad)); c=c.rotate(-p['rot'],center=(pad+ox,pad+oy),resample=Image.BICUBIC)
        xy=(round(p['x']/100*S-pad-ox),round(p['y']/100*S-pad-oy))
        if p.get('mask'):
            import numpy as np
            full=Image.new('RGBA',(S,S)); full.paste(c,xy,c)
            a=np.array(full).astype(float); a[...,3]*=np.array(body)[...,3]/255*0.96
            side,at=p['cut']; X=int(at/100*S)
            if side=='right': a[:,X:,3]=0
            else: a[:,:X,3]=0
            c=Image.fromarray(a.astype('uint8')); xy=(0,0)
        layers.append((p['behind'],c,xy))
    for b,c,xy in layers:
        if b: bg.alpha_composite(c,dest=(0,0),source=(0,0)) if False else bg.paste(c,xy,c)
    bg.alpha_composite(body)
    for b,c,xy in layers:
        if not b: bg.paste(Image.alpha_composite(bg.crop((xy[0],xy[1],xy[0]+c.width,xy[1]+c.height)),c),xy)
    return bg
if __name__=='__main__':
    specs=sys.argv[2:]; S=int(__import__('os').environ.get('S','320')); C=int(__import__('os').environ.get('C','5'))
    rows=(len(specs)+C-1)//C; out=Image.new('RGBA',(C*S,rows*S),(40,30,50,255))
    for i,sp in enumerate(specs):
        k,its=sp.split(':'); out.paste(render(k,its.split(',') if its else [],S),((i%C)*S,(i//C)*S))
    out.save(sys.argv[1])

def gridded(im):
    from PIL import ImageDraw
    d=ImageDraw.Draw(im); S=im.width
    for k in range(1,20):
        c=(255,255,0,160) if k%2==0 else (255,255,255,60)
        d.line([(k*S/20,0),(k*S/20,S)],fill=c); d.line([(0,k*S/20),(S,k*S/20)],fill=c)
        if k%2==0: d.text((k*S/20+2,2),str(k*5),fill=(255,255,0,255)); d.text((2,k*S/20+2),str(k*5),fill=(255,255,0,255))
    return im

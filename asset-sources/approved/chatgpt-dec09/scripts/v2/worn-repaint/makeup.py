# Makeup v2: every look painted onto her own face (measured from the base art), so it sits exactly on her brows, lids,
# lash line, cheeks and nose at every skin tone. Colours come from the approved ChatGPT overlays; shapes are drawn here.
# Original procedural art; no outside sources. Lips are done separately by lips.py.
import json, hashlib, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
W,H=420,920; SS=4; CX=211.0
X0,Y0,X1,Y1=150,120,272,215            # face box that holds all makeup
cw,ch=(X1-X0)*SS,(Y1-Y0)*SS
SK=np.array(Image.open(P+'skin/tone2-light.webp').convert('RGBA')).astype(float)
LUM=SK[...,:3]@[.3,.59,.11]; FACE=SK[...,3]>60
# ---- measured features (left side; the right side is the mirror about CX) ----
LX=np.array([180,182,184,186,188,190,192,194,196,198,200,201.5]); LY=np.array([162,161,159.2,158.4,158.2,158.2,158.6,159.2,159.5,159.6,161.5,163.5])
def lash_y(x): return np.interp(x,LX,LY)
BASE_BROW=np.zeros((H,W),bool)
for x in range(178,206):
    for y in range(144,156):
        if LUM[y,x]<LUM[141,x]*0.74: BASE_BROW[y,x]=True
BASE_BROW=ndimage.binary_closing(BASE_BROW,iterations=1)
for x in range(216,246):
    for y in range(144,156):
        if LUM[y,x]<LUM[141,x]*0.74: BASE_BROW[y,x]=True
BASE_BROW=ndimage.binary_dilation(ndimage.binary_closing(BASE_BROW,iterations=1),iterations=1)
rng=np.random.default_rng(12)

class Layer:
    def __init__(s): s.rgb=np.zeros((ch,cw,3)); s.a=np.zeros((ch,cw))
    def put(s,mask,col,alpha):
        m=np.clip(mask,0,1)*alpha; col=np.array(col,float)
        s.rgb=s.rgb*(1-m[...,None])*s.a[...,None]/np.maximum(s.a+m*(1-s.a),1e-6)[...,None]+col*m[...,None]/np.maximum(s.a+m*(1-s.a),1e-6)[...,None]
        s.a=s.a+m*(1-s.a)
    def image(s):
        rgb=s.rgb.reshape(Y1-Y0,SS,X1-X0,SS,3); a=s.a.reshape(Y1-Y0,SS,X1-X0,SS)
        A=a.mean((1,3)); C=(rgb*a[...,None]).sum((1,3))/np.maximum(a.sum((1,3)),1e-6)[...,None]
        out=np.zeros((H,W,4)); out[Y0:Y1,X0:X1,:3]=C; out[Y0:Y1,X0:X1,3]=A*255
        return Image.fromarray(np.clip(out,0,255).astype(np.uint8))
def canvas(): im=Image.new('L',(cw,ch),0); return im,ImageDraw.Draw(im)
def P4(x,y): return ((x-X0)*SS,(y-Y0)*SS)
def both(fn):
    """draw fn(sign) for the left (sign=-1) and right (sign=+1) side: x given as offset from CX"""
    return [fn(-1),fn(1)]
def sx(s,x): return CX+s*(CX-x) if s>0 else x   # left-side x -> this side
def arr(im,blur=0):
    a=np.array(im).astype(float)/255
    return ndimage.gaussian_filter(a,blur*SS) if blur else a
def ell(d,cx,cy,rx,ry,fill=255): d.ellipse([*P4(cx-rx,cy-ry),*P4(cx+rx,cy+ry)],fill=fill)
def poly(d,pts,fill=255): d.polygon([P4(x,y) for x,y in pts],fill=fill)
def line(d,pts,w,fill=255): d.line([P4(x,y) for x,y in pts],fill=fill,width=max(1,int(w*SS)),joint='curve')
def facemask():
    m=np.zeros((ch,cw)); f=FACE[Y0:Y1,X0:X1].astype(float); return np.kron(f,np.ones((SS,SS)))
FM=facemask()

def overlay_colour(cat,iid):
    A=np.array(Image.open(P+cat+'/'+iid+'.webp').convert('RGBA')).astype(float); w=A[...,3]/255
    if w.sum()<1: return np.array([120,80,70.])
    return (A[...,:3]*w[...,None]).sum((0,1))/w.sum()
def tone(c,f): return np.clip(np.array(c,float)*f,0,255)

# ---------------- brows ----------------
BROW_COL={'dark-brown':(66,42,30),'black':(28,22,24),'auburn':(124,58,34),'blonde':(176,136,84)}
def brows(style,colour):
    L=Layer(); col=np.array(BROW_COL[colour],float)
    peak={'natural':(189,148.2),'soft-arch':(188.5,147.4),'defined':(189,148),'bold':(189,147.8),'straight':(190,149.2),'arched-elegant':(187.5,146.4)}[style]
    thick={'natural':2.7,'soft-arch':2.6,'defined':3.1,'bold':3.9,'straight':2.9,'arched-elegant':2.4}[style]
    tail_t={'natural':1.3,'soft-arch':1.1,'defined':1.4,'bold':1.8,'straight':1.6,'arched-elegant':0.9}[style]
    inner=(203,151.2); tail=(181,152.4 if style!='straight' else 151.4)
    def centre(t):  # t: 0 inner -> 1 tail, quadratic through the peak
        tp=(inner[0]-peak[0])/(inner[0]-tail[0])
        x=inner[0]+(tail[0]-inner[0])*t
        if t<=tp: y=inner[1]+(peak[1]-inner[1])*np.sin(np.pi/2*t/tp)
        else: u=(t-tp)/(1-tp); y=peak[1]+(tail[1]-peak[1])*u**1.6
        return x,y
    for s in (-1,1):
        im,d=canvas(); top=[];bot=[]
        for t in np.linspace(0,1,40):
            x,y=centre(t); th=(thick*(1-t)+tail_t*t)*(0.72+0.28*np.clip(t/0.12,0,1))
            # brows are thicker below the centre line at the inner end, taper to a point at the tail
            top.append((sx(s,x),y-th*0.45)); bot.append((sx(s,x),y+th*0.55))
        poly(d,top+bot[::-1]); m=arr(im,0.25)
        base=np.kron(BASE_BROW[Y0:Y1,X0:X1].astype(float),np.ones((SS,SS)))
        side=np.zeros_like(base);
        if s<0: side[:,:int((CX-X0)*SS)]=1
        else: side[:,int((CX-X0)*SS):]=1
        m=np.maximum(m,np.clip(ndimage.gaussian_filter(base*side,0.6*SS)*1.6-0.3,0,1))
        m=np.clip(ndimage.gaussian_filter(m,0.35*SS)*1.25-0.1,0,1)
        crisp=1.0 if style in('defined','bold') else 0.9
        L.put(m,col,crisp)
        # hair strokes: short angled strokes in a lighter and a darker shade
        im2,d2=canvas()
        for t in np.linspace(0.02,0.95,26):
            x,y=centre(t); x=sx(s,x); ang=(-0.9 if t<0.35 else -0.35)*(-s)
            ln=1.6+0.8*rng.random(); d2.line([P4(x,y+0.9),P4(x+ln*np.sin(ang)*0.6,y+0.9-ln)],fill=255,width=SS//2)
        L.put(arr(im2)*m,tone(col,1.45 if colour!='black' else 2.2),0.35)
    return L.image()

# ---------------- eyeshadow ----------------
def eyeshadow(col,shimmer):
    L=Layer()
    for s in (-1,1):
        im,d=canvas(); pts=[]
        xs=np.linspace(178.5,202,30)
        up=[(sx(s,x),lash_y(x)-0.2-(4.6*np.sin(np.pi*np.clip((x-178.5)/(202-178.5),0,1))**0.8+0.4)) for x in xs]
        lo=[(sx(s,x),lash_y(x)+0.3) for x in xs[::-1]]
        poly(d,up+lo); m=arr(im,0.9)
        # deepest at the lash line, fading toward the crease
        im2,d2=canvas(); poly(d2,[(sx(s,x),lash_y(x)-1.8) for x in xs]+lo); deep=arr(im2,0.7)
        L.put(m,col,0.62); L.put(deep,tone(col,0.8),0.45)
        if shimmer:
            im3,d3=canvas(); ell(d3,sx(s,190),lash_y(190)-1.8,3.2,1.2); L.put(arr(im3,0.6),np.clip(col*0.5+128,0,255),0.4)
        # outer V for depth
        im4,d4=canvas(); poly(d4,[(sx(s,177.5),lash_y(180)-0.5),(sx(s,184),lash_y(184)-3.6),(sx(s,184),lash_y(184))]); L.put(arr(im4,0.6),tone(col,0.7),0.35)
    out=L.image(); a=np.array(out); a[...,3]=(a[...,3]*np.clip(FACE,0,1)).astype(np.uint8); return Image.fromarray(a)

# ---------------- eyeliner ----------------
def eyeliner(style,col):
    L=Layer()
    for s in (-1,1):
        im,d=canvas()
        x_start={'half-wing':190}.get(style,200.5)
        xs=np.linspace(x_start,180,30)
        w0={'smoky':1.2,'classic':0.9}.get(style,1.0)
        top=[(sx(s,x),lash_y(x)-0.35-(w0+0.8*(200.5-x)/20.5)) for x in xs]; bot=[(sx(s,x),lash_y(x)+0.4) for x in xs[::-1]]
        poly(d,top+bot)
        wing={'soft-wing':((176.2,159.6),1.4),'sharp-wing':((173.4,157.6),1.6),'lifted':((176,155.8),1.5),'half-wing':((176.5,159.2),1.4),
              'double-wing':((174.5,158.2),1.5),'fantasy':((174,157.4),1.6),'smoky':((177.5,160.5),1.4)}.get(style)
        if wing:
            (wx,wy),wd=wing
            poly(d,[(sx(s,181.5),lash_y(181.5)-wd),(sx(s,wx),wy),(sx(s,180.2),lash_y(180.2)+0.6)])
        m=arr(im,0.18)
        if style=='smoky':
            L.put(ndimage.gaussian_filter(m,1.3*SS),col,0.55)
            im2,d2=canvas(); line(d2,[(sx(s,x),169.8+0.5*np.sin((x-180)/21*np.pi)) for x in np.linspace(180,192,10)],1.4); L.put(arr(im2,0.8),col,0.45)
        L.put(m,col,0.95)
        if style=='double-wing':
            im3,d3=canvas(); line(d3,[(sx(s,186),169.6),(sx(s,180.5),167.2),(sx(s,176),162.2)],0.8); L.put(arr(im3,0.15),col,0.9)
        if style=='fantasy':
            im4,d4=canvas()
            for (x,y,r) in ((172.6,155.8,0.7),(174.5,153.9,0.55),(177,152.9,0.45)): ell(d4,sx(s,x),y,r,r)
            L.put(arr(im4,0.1),(232,196,108),0.95)
    return L.image()

# ---------------- lashes ----------------
def lashes(style,col):
    L=Layer(); n={'natural':9,'soft-flare':10,'feathered':16,'dolly':11,'cat-eye':10,'wispy':12,'voluminous':13,'fantasy':11}[style]
    for s in (-1,1):
        im,d=canvas()
        for i,x in enumerate(np.linspace(198.5,180.2,int(n*1.6))):
            t=(198.5-x)/18.3                       # 0 inner .. 1 outer
            base=1.1+{'natural':0.3,'soft-flare':1.0*t,'feathered':0.6*(i%2),'dolly':1.4*np.sin(np.pi*t),'cat-eye':2.2*t**1.6,
                      'wispy':1.1*(i%3==0)+0.3*rng.random(),'voluminous':1.1,'fantasy':0.8+1.6*t}[style]
            ang=np.radians(-118-50*t**1.1)          # up and out, fanning toward the outer corner
            y0=lash_y(x)+0.7; x1=x+np.cos(ang)*base; y1=y0-0.7+np.sin(ang)*base
            wd=0.5 if style not in('voluminous','dolly') else 0.7
            # curl: the tip bends further outward
            line(d,[(sx(s,x),y0),(sx(s,x+(x1-x)*0.45),y0+(y1-y0)*0.6),(sx(s,x1-0.35*(1+t)),y1+0.15)],wd)
        L.put(arr(im,0.08),col,0.95)
        if style=='fantasy':
            im2,d2=canvas()
            for x in np.linspace(186,180.5,4):
                t=(199.5-x)/19.0; ang=np.radians(-100-55*t**1.2); base=0.8+1.6*t+1.1
                ell(d2,sx(s,x+np.cos(np.radians(-118-50*t))*base-0.5),lash_y(x)+np.sin(np.radians(-118-50*t))*base,0.45,0.45)
            L.put(arr(im2,0.1),(196,150,236),0.95)
    return L.image()

# ---------------- blush / highlight / contour ----------------
def soft(L,shapes,col,alpha,blur):
    im,d=canvas()
    for sh in shapes: sh(d)
    L.put(arr(im,blur)*FM,col,alpha)
def blush(col,glow):
    L=Layer()
    soft(L,[lambda d,s=s: ell(d,sx(s,187),178.4,7.2,4.0) for s in (-1,1)],col,0.46,2.4)
    if glow: soft(L,[lambda d,s=s: ell(d,sx(s,188.5),176.6,3.2,1.6) for s in (-1,1)],np.clip(col*0.4+150,0,255),0.35,1.0)
    return L.image()
def highlight(style,col):
    L=Layer(); c=np.clip(col*0.55+110,0,255); sh=[];a=0.32;b=1.8
    cheek=lambda s:(lambda d: ell(d,sx(s,185.5),176.2,4.4,1.5))
    if style in('glow','radiant','cheek-glow','dewy'): sh+= [cheek(-1),cheek(1)]
    if style in('glow','radiant','lit-center'): sh+= [lambda d: line(d,[(211,168),(211,180)],1.1)]
    if style in('glow','lit-center'): sh+= [lambda d: ell(d,211,187.6,1.6,0.8)]
    if style in('radiant','eye-bright'): sh+= [lambda d,s=s: ell(d,sx(s,191),154.6,4.2,0.9) for s in (-1,1)]
    if style=='eye-bright': sh+= [lambda d,s=s: ell(d,sx(s,202.8),163.6,1.2,1.2) for s in (-1,1)]
    if style=='lit-center': sh+= [lambda d: ell(d,211,138,4,2.6), lambda d: ell(d,211,201.5,2.6,1.4)]
    if style=='dewy': a,b=0.42,1.6
    if style=='cheek-glow': a=0.45
    soft(L,sh,c,a,b)
    return L.image()
def jaw_band():
    m=np.zeros((H,W))
    for y in range(184,208):
        xs=np.where(FACE[y,150:272])[0]+150
        if len(xs)<10: continue
        l,r=xs[0],xs[-1]
        for x in range(l,l+5): m[y,x]=1-(x-l)/5
        for x in range(r-4,r+1): m[y,x]=1-(r-x)/5
    return np.kron(m[Y0:Y1,X0:X1],np.ones((SS,SS)))
def contour(style,col):
    L=Layer(); c=tone(col,0.85); sh=[]; a=0.38
    hollow=lambda s:(lambda d: poly(d,[(sx(s,178.5),179),(sx(s,184),181.2),(sx(s,192),184.5),(sx(s,191),186),(sx(s,182),183.6),(sx(s,178),182)]))
    if style in('sculpt','soft-define','cheek-sculpt'): sh+=[hollow(-1),hollow(1)]
    if style in('sculpt','nose-contour'): sh+=[lambda d,s=s: line(d,[(sx(s,207.2),166),(sx(s,207.6),178),(sx(s,208.4),181)],1.0) for s in (-1,1)]
    if style=='eye-depth': sh+=[lambda d,s=s: poly(d,[(sx(s,178),156.8),(sx(s,186),153.8),(sx(s,195),154.6),(sx(s,186),155.6)]) for s in (-1,1)]
    if style=='soft-define': a=0.24
    if style=='cheek-sculpt': a=0.42
    soft(L,sh,c,a,1.3)
    if style in('jaw-tender','soft-define','sculpt'):
        L.put(ndimage.gaussian_filter(jaw_band(),1.0*SS)*FM,c,0.4 if style=='jaw-tender' else 0.25)
    return L.image()

# ---------------- freckles and moles ----------------
def freckles(style,col):
    L=Layer(); im,d=canvas(); im2,d2=canvas()
    mole=lambda x,y,r=0.75: ell(d2,x,y,r,r)
    def spots(box,n,rmin=.32,rmax=.55,avoid_eyes=True):
        x0,y0,x1,y1=box; k=0
        while k<n:
            x=rng.uniform(x0,x1); y=rng.uniform(y0,y1)
            if avoid_eyes and y<172.5: continue
            if not FACE[int(y),int(x)]: continue
            ell(d,x,y,rng.uniform(rmin,rmax),rng.uniform(rmin,rmax)*0.9); k+=1
    if style=='classic-mole': mole(222.6,186.4)
    if style=='dual-moles': mole(222.6,186.4); mole(196.5,176.2,0.6)
    if style=='constellation-moles':
        for (x,y,r) in ((228,174.5,0.55),(231.6,177.2,0.5),(229,180.4,0.6),(234,181.6,0.45),(226,183.2,0.5)): mole(x,y,r)
    if style=='speckle-freckles': spots((184,172.5,238,186),46)
    if style=='cheek-freckles': spots((183,173,197,183),18); spots((225,173,239,183),18)
    if style=='nose-freckles': spots((199,171,223,181),26,.28,.48,False)
    L.put(arr(im,0.15),col,0.55); L.put(arr(im2,0.12),tone(col,0.55),0.9)
    return L.image()

# ---------------- accents ----------------
def star4(d,x,y,r):
    poly(d,[(x,y-r),(x+r*.22,y-r*.22),(x+r,y),(x+r*.22,y+r*.22),(x,y+r),(x-r*.22,y+r*.22),(x-r,y),(x-r*.22,y-r*.22)])
def crescent(d,x,y,r,s):
    im,dd=canvas()
def accents(style,col):
    L=Layer(); c=np.clip(col,0,255); im,d=canvas()
    if style=='star-sparkles':
        for s in (-1,1):
            for (x,y,r) in ((176,166.5,2.4),(178.6,171.4,1.6),(182,174,1.1)): star4(d,sx(s,x),y,r)
    if style=='crescent-cheeks':
        for s in (-1,1):
            ell(d,sx(s,184.5),175.5,2.4,2.4)
        m=arr(im); im2,d2=canvas()
        for s in (-1,1): ell(d2,sx(s,184.5)-s*1.1,174.7,2.2,2.2)
        m=np.clip(m-arr(im2),0,1); L.put(ndimage.gaussian_filter(m,0.12*SS),c,0.95); return L.image()
    if style=='under-eye-shimmer':
        for s in (-1,1):
            for x in np.linspace(182,199,9): ell(d,sx(s,x)+rng.uniform(-.4,.4),174.2+0.6*np.sin((x-182)/17*np.pi)+rng.uniform(-.5,.5),0.32,0.32)
        im2,d2=canvas()
        for s in (-1,1): ell(d2,sx(s,190.5),174.4,8,1.3)
        L.put(arr(im2,0.8)*FM,np.clip(c*0.5+120,0,255),0.35)
    if style=='celestial-dots':
        for s in (-1,1):
            for i,(x,y) in enumerate(((178.2,164.5),(176.6,161.4),(175.6,158.2),(175.4,155),(176,151.8))): ell(d,sx(s,x),y,0.6-0.06*i,0.6-0.06*i)
    if style=='moon-and-stars':
        im2,d2=canvas(); ell(d2,sx(1,176.5),160,2.6,2.6); m=arr(im2); im3,d3=canvas(); ell(d3,sx(1,176.5)+1.3,159.2,2.3,2.3); m=np.clip(m-arr(im3),0,1)
        L.put(ndimage.gaussian_filter(m,0.12*SS),c,0.95)
        for (x,y,r) in ((172.8,164.8,1.1),(174.6,168.4,0.8),(171.6,157,0.7)): star4(d,sx(1,x),y,r)
    if style=='ethereal-runes':
        line(d,[(211,135.5),(211,142.5)],0.5); poly(d,[(211,133.4),(212.2,135),(211,136.6),(209.8,135)])
        for (x,y) in ((208.4,139.2),(213.6,139.2),(211,144.4)): ell(d,x,y,0.45,0.45)
        line(d,[(208.6,141.5),(211,140),(213.4,141.5)],0.4)
    L.put(arr(im,0.1),c,0.95)
    if style in('star-sparkles','celestial-dots','moon-and-stars','ethereal-runes'):
        L.put(ndimage.gaussian_filter(arr(im),1.0*SS),np.clip(c*0.4+150,0,255),0.35)   # soft glow
    return L.image()

# ---------------- eye colour ----------------
def eyecolour(col):
    """tint her own irises: inside the eye opening only; pupil, lash line and catchlights keep their own values"""
    out=np.zeros((H,W,4)); YY,XX=np.mgrid[0:H,0:W].astype(float)
    for cx in (192.5,2*CX-192.5):
        r=np.sqrt(((XX-cx)/5.7)**2+((YY-166.2)/5.8)**2)
        iris=np.clip((1.0-r)/0.12,0,1)*(YY>=161.6)*(YY<=172)
        lum=LUM
        a=iris*np.clip((lum-14)/26,0,1)*np.clip((178-lum)/22,0,1)*0.82
        shade=np.clip(0.45+lum/150,0.45,1.25)*(1-0.32*np.clip((r-0.72)/0.28,0,1))*(1+0.18*np.clip((YY-166)/5,0,1))
        rgb=np.clip(np.array(col)[None,None,:]*shade[...,None],0,255)
        m=a>out[...,3]/255
        out[m,:3]=rgb[m]; out[...,3]=np.maximum(out[...,3],a*255)
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8))

# ---------------- build all ----------------
def build(cat,iid):
    style=iid[len(cat)+1:]
    if cat=='brows':
        for colour in BROW_COL:
            if style.endswith('-'+colour): return brows(style[:-len(colour)-1],colour)
    col=overlay_colour(cat,iid)
    if cat=='eyes': return eyecolour(col)
    if cat=='eyeshadow': return eyeshadow(col,any(k in style for k in('moonlit','golden','aetherial','silver')))
    if cat=='eyeliner':
        c=col if style=='fantasy' else np.minimum(col,np.array([60,44,50.]))
        return eyeliner(style,c)
    if cat=='lashes': return lashes(style,np.minimum(col,np.array([40,30,34.])))
    if cat=='blush': return blush(col,any(k in style for k in('glow','sheen')))
    if cat=='highlight': return highlight(style,col)
    if cat=='contour': return contour(style,col)
    if cat=='freckles': return freckles(style,np.minimum(col,np.array([150,96,70.])) if col.mean()>40 else np.array([120,76,56.]))
    if cat=='accents': return accents(style,col)
    raise SystemExit('no painter for '+iid)

if __name__=='__main__':
    CATS=['eyes','brows','eyeshadow','eyeliner','lashes','blush','highlight','contour','freckles','accents']
    only=sys.argv[1:]
    cat=json.load(open(APP+'src/core/avatar-catalog.json')); n=0
    # sample every colour first (the old overlays are overwritten as we go)
    for c in CATS:
        for it in cat['categories'][c]:
            if only and it['id'] not in only: continue
            im=build(c,it['id']); f=P+c+'/'+it['id']+'.webp'
            im.save(f,'WEBP',quality=95,method=6,lossless=False); it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest(); n+=1
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)
    print('makeup painted',n)

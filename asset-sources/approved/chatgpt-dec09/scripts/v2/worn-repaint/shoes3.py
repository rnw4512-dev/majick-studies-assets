# Shoes v3: painted on her own legs and feet with round (cylindrical) leather shading, a rolled top edge,
# toe caps, soles with a welt line, laces over a tongue, and straps/chains that wrap around the ankle.
# Original procedural art; no outside sources. Replaces the flat v2 boots, booties, sneakers and loafers.
import json, hashlib, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'
P=APP+'public/assets/avatar/'
BASE=np.array(Image.open(P+'skin/tone3-medium.webp').convert('RGBA')).astype(float)
B=BASE[...,3]>60; H,W=B.shape; YY,XX=np.mgrid[0:H,0:W].astype(float)
LEG=ndimage.gaussian_filter(ndimage.binary_dilation(B,iterations=1).astype(float),1.0)>.5
LEG[:,211:213]=False
SS=4
GOLD=np.array([226,184,92.]); rng=np.random.default_rng(7)
NOISE=ndimage.gaussian_filter(rng.standard_normal((H,W)),1.3); NOISE/=NOISE.std()
FINE=rng.standard_normal((H,W))
PAL={'violet':(96,52,118),'black':(44,38,44),'crimson':(128,30,42),'forest':(40,78,52),'cream':(230,218,194),'onyx':(30,28,32),
     'brown':(112,68,40),'chestnut':(124,74,44),'navy':(38,46,86),'moonwhite':(238,236,242),'rose':(214,140,156),'sky':(120,160,206)}

def rows_geom(mask):
    """per row & side: centre and half-width of the mask segment; u map in [-1,1]"""
    U=np.zeros((H,W)); C=np.full((H,2),np.nan); HWd=np.full((H,2),np.nan)
    for y in range(H):
        for si,(a,b) in enumerate(((0,212),(212,W))):
            xs=np.where(mask[y,a:b])[0]
            if len(xs)<2: continue
            l,r=xs[0]+a,xs[-1]+a; c=(l+r)/2; hw=max(1.0,(r-l)/2+0.5)
            C[y,si]=c; HWd[y,si]=hw
    for si in (0,1):
        ok=~np.isnan(C[:,si])
        if ok.sum()<3: continue
        ys=np.where(ok)[0]
        C[ys,si]=ndimage.uniform_filter1d(C[ys,si],7); HWd[ys,si]=ndimage.uniform_filter1d(HWd[ys,si],7)
    for y in range(H):
        for si,(a,b) in enumerate(((0,212),(212,W))):
            if np.isnan(C[y,si]): continue
            x=np.arange(a,b); U[y,a:b]=np.where(mask[y,a:b],(x-C[y,si])/HWd[y,si],0)
    return U,C,HWd

def shaded(col,mask,U,ks=.35,gloss_p=18,tex='leather',foot_y=(712,752)):
    u=np.clip(U,-0.999,0.999); nz=np.sqrt(1-u*u)
    # foot part tilts: instep faces up, toe face points forward-down
    t=np.clip((YY-foot_y[0])/(foot_y[1]-foot_y[0]),0,1); ny=np.where(YY>=foot_y[0],-0.55+0.85*t,0.0)
    n=np.stack([u,ny,nz],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    L=np.array([-0.45,-0.35,0.82]); L/=np.linalg.norm(L); Hh=L+np.array([0,0,1.]); Hh/=np.linalg.norm(Hh)
    diff=np.clip(n@L,0,1); spec=np.clip(n@Hh,0,1)**gloss_p
    shade=0.34+0.78*diff
    if tex=='leather': shade*=1+0.018*NOISE
    elif tex=='canvas': shade*=1+0.012*np.sin(XX*2.6)*np.sin(YY*2.6)+0.018*FINE
    elif tex=='suede': shade*=1+0.025*NOISE+0.012*FINE
    rgb=np.array(col,float)[None,None,:]*shade[...,None]+255*ks*spec[...,None]
    d=ndimage.distance_transform_edt(mask)
    rgb*=np.where(d<1.6,0.7,1.0)[...,None]
    return np.clip(rgb,0,255)

def top_curve(C,HWd,Y,dip):
    """front edge of the opening: lower in the middle (we look slightly down into the shoe)"""
    yt=np.full(W,np.inf)
    for si,(a,b) in enumerate(((0,212),(212,W))):
        yy=int(Y); c=C[yy,si]; hw=HWd[yy,si]
        if np.isnan(c): continue
        x=np.arange(a,b); u=np.clip((x-c)/(hw+1),-1,1)
        yt[a:b]=Y+dip*(1-u*u)
    return yt

def sole_mask(mask,thick=3,extra=1):
    bot=np.full(W,-1)
    for x in range(W):
        ys=np.where(mask[700:,x])[0]
        if len(ys): bot[x]=700+ys[-1]
    s=np.zeros((H,W),bool)
    for x in range(W):
        if bot[x]>0: s[bot[x]-1:bot[x]+thick,x]=True
    s=ndimage.binary_dilation(s,structure=np.ones((1,1+2*extra),bool))
    return s,bot

class Det:
    """details drawn at 4x and downsampled, so lines are smooth"""
    def __init__(s): s.im=Image.new('RGBA',(W*SS,H*SS),(0,0,0,0)); s.d=ImageDraw.Draw(s.im)
    def line(s,pts,col,w=1.0): s.d.line([(x*SS,y*SS) for x,y in pts],fill=tuple(int(v) for v in col)+(255,),width=max(1,int(w*SS)),joint='curve')
    def ell(s,cx,cy,rx,ry,fill=None,outline=None,w=1.0):
        s.d.ellipse([(cx-rx)*SS,(cy-ry)*SS,(cx+rx)*SS,(cy+ry)*SS],fill=None if fill is None else tuple(int(v) for v in fill)+(255,),
                    outline=None if outline is None else tuple(int(v) for v in outline)+(255,),width=max(1,int(w*SS)))
    def poly(s,pts,fill): s.d.polygon([(x*SS,y*SS) for x,y in pts],fill=tuple(int(v) for v in fill)+(255,))
    def rect(s,x0,y0,x1,y1,fill=None,outline=None,w=1.0):
        s.d.rectangle([x0*SS,y0*SS,x1*SS,y1*SS],fill=None if fill is None else tuple(int(v) for v in fill)+(255,),
                      outline=None if outline is None else tuple(int(v) for v in outline)+(255,),width=max(1,int(w*SS)))
    def get(s): return np.array(s.im.resize((W,H),Image.LANCZOS)).astype(float)

def star(dt,cx,cy,r,col):
    pts=[]
    for k in range(8):
        a=np.pi/2+k*np.pi/4; rr=r if k%2==0 else r*0.36
        pts.append((cx+rr*np.cos(a),cy-rr*np.sin(a)))
    dt.poly(pts,col)

def curve_pts(c,hw,y,dip,frac=1.0,n=24):
    return [(c+hw*frac*t,y+dip*(1-t*t)) for t in np.linspace(-1,1,n)]

def build(style,col,detail):
    col=np.array(col,float)
    tops={'ankleboot':666,'bootie':676,'kneeboot':556,'sneaker':706,'loafer':711}
    Y=tops[style]
    U,C,HWd=rows_geom(LEG)
    dip={'ankleboot':3,'bootie':3,'kneeboot':4,'sneaker':4,'loafer':13}[style]
    yt=top_curve(C,HWd,Y,dip)
    m=LEG&(YY>=yt[None,:])
    tex={'sneaker':'canvas','loafer':'leather'}.get(style,'leather')
    if style=='bootie' and detail=='buckle': tex='suede'
    ks={'sneaker':.06,'loafer':.32}.get(style,.36 if tex=='leather' else .1)
    rgb=shaded(col,m,U,ks=ks,tex=tex)
    out=np.zeros((H,W,4)); out[m,:3]=rgb[m]; out[m,3]=255
    # rolled top edge: thin dark lining line then a light rounded collar
    dy=YY-yt[None,:]
    lin=m&(dy<1.0); out[lin,:3]*=0.45
    roll=m&(dy>=1.0)&(dy<3.2); out[roll,:3]=np.clip(out[roll,:3]*1.16+6,0,255)
    under=m&(dy>=3.2)&(dy<4.4); out[under,:3]*=0.82
    # toe cap highlight (front of toe box)
    for si in (0,1):
        c=C[742,si]
        if np.isnan(c): continue
        g=np.exp(-(((XX-(c-3))/5.5)**2+((YY-741)/2.6)**2))*m
        out[...,:3]+=(255*0.18*g)[...,None] if style!='sneaker' else 0
    sole,bot=sole_mask(m,thick=4 if style=='sneaker' else 3)
    sole&=~m|(YY>=np.where(bot>0,bot,9999)[None,:]-1)
    scol=np.array([236,232,222.]) if style=='sneaker' else (np.array([36,26,24.]) if col.mean()>70 else np.array([82,66,56.]))
    sh=np.clip(0.8+0.25*np.sqrt(np.clip(1-U**2,0,1)),0,1.1)
    out[sole,:3]=scol*sh[sole][:,None]; out[sole,3]=255
    dt=Det()
    lace=np.clip(col*1.45+30,0,255) if col.mean()<150 else col*0.55
    for si in (0,1):
        cy_all=C[:,si]; hw_all=HWd[:,si]
        def cx(y): return cy_all[int(y)]
        def hw(y): return hw_all[int(y)]
        if np.isnan(cx(730)): continue
        # welt stitch along the sole (boots, booties, loafers)
        if style!='sneaker':
            xs=[x for x in range(W) if bot[x]>0 and ((si==0 and x<212) or (si==1 and x>=212))]
            for x in xs[2:-2:3]: dt.ell(x+.5,bot[x]-1.2,0.45,0.45,fill=np.clip(scol+70,0,255))
        else:
            xs=[x for x in range(W) if bot[x]>0 and ((si==0 and x<212) or (si==1 and x>=212))]
            if xs:
                yb=int(np.median([bot[x] for x in xs])); dt.line([(xs[0]+1,yb+1.2),(xs[-1]-1,yb+1.2)],col*0.9,0.8)
                # rubber toe cap
                c=cx(744); h=hw(744); dt.ell(c,751.5,h*0.66,4.2,fill=(238,234,226)); dt.ell(c-2,750,h*0.3,1.2,fill=(255,255,252))
        if style in('ankleboot','bootie','kneeboot','sneaker') and (detail in('laced','plain_laces') or style in('sneaker','ankleboot')):
            y0=Y+dip+4; y1={'ankleboot':726,'bootie':726,'kneeboot':726,'sneaker':728}[style]
            if style=='kneeboot' and detail!='laced': y0=None
            if y0 is not None:
                # tongue
                pts=[]
                for y in np.arange(y0-2,y1+3,1.0):
                    pts.append((cx(y)-hw(y)*0.3,y))
                for y in np.arange(y1+2,y0-3,-1.0):
                    pts.append((cx(y)+hw(y)*0.3,y))
                tcol=col*0.72 if style!='sneaker' else np.clip(col*1.08,0,255)
                dt.poly(pts,tcol)
                step=6 if style!='kneeboot' else 9
                ys=np.arange(y0,y1,step)
                lc=(244,240,230) if style=='sneaker' else lace
                for a,b in zip(ys[:-1],ys[1:]):
                    l0,r0=cx(a)-hw(a)*0.36,cx(a)+hw(a)*0.36; l1,r1=cx(b)-hw(b)*0.36,cx(b)+hw(b)*0.36
                    dt.line([(l0,a),(r1,b)],np.array(lc)*0.75,1.5); dt.line([(r0,a),(l1,b)],lc,1.3)
                for a in ys:
                    for xx in (cx(a)-hw(a)*0.38,cx(a)+hw(a)*0.38):
                        dt.ell(xx,a,1.0,1.0,fill=GOLD if style!='sneaker' else (200,200,206)); dt.ell(xx,a,0.4,0.4,fill=(30,24,24))
        if style=='sneaker' and detail=='star':
            star(dt,cx(722)+hw(722)*0.62*(1 if si==1 else -1),722,3.6,GOLD)
        if style=='bootie' and detail=='chain':
            y=690; c=cx(y); h=hw(y)+0.5
            for t in np.linspace(-0.95,0.95,13):
                px,py=c+h*t,y+4*(1-t*t)
                dt.ell(px,py,1.3,0.9,outline=GOLD,w=0.7)
            star(dt,c+h*0.05,y+5.5,2.6,GOLD)
        if style=='bootie' and detail=='buckle':
            y=692; c=cx(y); h=hw(y)+0.6
            dt.line(curve_pts(c,h,y,4),col*0.62,4.2); dt.line(curve_pts(c,h,y-1.4,4),np.clip(col*1.15,0,255),0.7)
            bx=c+h*0.55*(1 if si==1 else -1); by=y+4*(1-0.55**2)
            dt.rect(bx-2.6,by-3.2,bx+2.6,by+3.2,outline=GOLD,w=1.0); dt.line([(bx,by-3),(bx,by+3)],GOLD,0.7)
        if style=='kneeboot':
            # gold cuff line just under the rolled top, ankle strap with a small buckle, and the outer side seam
            c=cx(Y+6); h=hw(Y+6)
            dt.line(curve_pts(c,h,Y+6,dip),GOLD,1.2)
            y=652; c=cx(y); h=hw(y)+0.6
            dt.line(curve_pts(c,h,y,4),col*0.6,4.0)
            bx=c+h*0.55*(1 if si==1 else -1); by=y+4*(1-0.55**2)
            dt.rect(bx-2.4,by-3,bx+2.4,by+3,outline=GOLD,w=1.0)
            sx=lambda yy: cx(yy)+hw(yy)*0.7*(1 if si==1 else -1)
            dt.line([(sx(yy),yy) for yy in range(Y+8,700,4)],col*0.62,0.8)
        if style=='loafer':
            c=cx(737); h=hw(737)
            # moc-toe seam (a stitched ring on top of the toe box) and the saddle strap
            arc=[(c+h*0.6*np.cos(t),736+5*np.sin(t)) for t in np.linspace(0.15,np.pi-0.15,20)]
            dt.line(arc,col*0.72,0.7)
            for t in np.linspace(0.2,np.pi-0.2,11):
                dt.ell(c+h*0.6*np.cos(t),736+5*np.sin(t)-1.1,0.3,0.3,fill=np.clip(col*1.4+40,0,255))
            y=726; c2=cx(y); h2=hw(y)
            dt.line(curve_pts(c2,h2+0.4,y,3),col*0.7,3.2)
            if detail=='star': star(dt,c2,y+3.2,3.2,GOLD)
            else: dt.rect(c2-2.2,y+2.2,c2+2.2,y+3.4,fill=col*0.45)
    D=dt.get(); a=D[...,3:4]/255
    keep=(m|sole)[...,None]
    out[...,:3]=np.where(keep,out[...,:3]*(1-a)+D[...,:3]*a,out[...,:3])
    out[...,3]=np.where((m|sole),255,0)
    out[...,3]=ndimage.gaussian_filter(out[...,3],0.7)
    # soft contact shadow on the ground under the soles
    g=np.zeros((H,W))
    for si in (0,1):
        c=C[748,si]
        if not np.isnan(c): g+=np.exp(-(((XX-c)/21.0)**2+((YY-758.5)/2.4)**2))
    g=np.clip(g,0,1)*.45*(out[...,3]<20)*(YY>750)
    out[...,:3]=np.where(g[...,None]>0,np.array([20,12,28]),out[...,:3]); out[...,3]=np.maximum(out[...,3],g*255)
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8))

def spec(iid):
    c=iid.split('-')[-1]; col=PAL[c]
    if iid.startswith('ankle-boots'): return 'ankleboot',col,'laced'
    if iid.startswith('chain-booties'): return 'bootie',col,'chain'
    if iid.startswith('buckle-booties'): return 'bootie',col,'buckle'
    if iid.startswith('laced-booties'): return 'bootie',col,'laced'
    if iid.startswith('heeled-knee-boots'): return 'kneeboot',col,'plain'
    if iid.startswith('laced-knee-boots'): return 'kneeboot',col,'laced'
    if iid.startswith('star-loafers'): return 'loafer',col,'star'
    if iid.startswith('loafers'): return 'loafer',col,'plain'
    if iid.startswith('star-sneakers'): return 'sneaker',col,'star'
    if iid.startswith('sneakers'): return 'sneaker',col,'plain'
    return None

if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json')); n=0
    only=sys.argv[1:]
    for it in cat['categories']['footwear']:
        sp=spec(it['id'])
        if not sp or (only and it['id'] not in only): continue
        im=build(*sp); f=P+'footwear/'+it['id']+'.webp'
        im.save(f,'WEBP',quality=94,method=6); it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest(); n+=1
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)
    print('shoes painted',n)

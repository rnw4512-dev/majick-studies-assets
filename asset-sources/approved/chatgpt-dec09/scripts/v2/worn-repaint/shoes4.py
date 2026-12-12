# Shoes v4: every style is built from ChatGPT's own tall-boot art (refitted to her legs), so all footwear shares its
# real leather texture, toe and gold-rimmed sole. The boot's rolled top rim (with the dark lining inside) is moved to
# each style's opening and fitted to her leg or foot there, so her leg or foot goes INTO the shoe. Ankle boots and
# booties are the boot cut lower; pumps, loafers, mary-janes and sneakers are its foot with a lower opening; knee boots
# are the boot with its gold filigree painted out. Extra colours are recoloured from the cream boot.
import json, hashlib, sys
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
B=np.array(Image.open(P+'skin/tone3-medium.webp').convert('RGBA'))[...,3]>60
H,W=B.shape; YY,XX=np.mgrid[0:H,0:W]
LEG=ndimage.binary_dilation(B,iterations=1)
SIDES=[(0,212),(212,W)]
GOLD=np.array([226,184,92.])
SRC={}
def boot(col):
    if col not in SRC:
        SRC[col]=np.array(Image.open(P+'footwear/tall-boots-'+col+'.webp').convert('RGBA')).astype(float)
    return SRC[col].copy()
def is_gold(A):
    r,g,b=A[...,0],A[...,1],A[...,2]
    return (r>130)&(g>95)&(r-b>55)&(g-b>35)
def recolour(A,rgb):
    """tint a cream boot: keep its light and shade, change the leather colour; gold stays gold"""
    A=A.copy(); g=is_gold(A)&(A[...,3]>0)
    L=A[...,:3]@[.3,.59,.11]; ref=np.median(L[(A[...,3]>200)&~g])
    t=np.clip(L/ref,0,1.6)[...,None]*np.array(rgb,float)[None,None,:]
    A[...,:3]=np.where(g[...,None],A[...,:3],np.clip(t,0,255)); return A
def seg(mask,y,side):
    a,b=SIDES[side]; xs=np.where(mask[y,a:b])[0]
    return (xs[0]+a,xs[-1]+a) if len(xs) else None
RIM=(552,567)          # the boot's rolled top rim rows (with the lining inside)
LINING=np.zeros((H,W),bool)
def place_rim(src,out,top,widen=1.0,squash=1.0):
    """copy the boot's top rim to start at row `top`, each side fitted to her leg width there"""
    n=RIM[1]-RIM[0]; rows=max(4,int(round(n*squash)))
    for k in range(rows):
        r=RIM[0]+int(round(k*n/rows)); y=top+k
        for side in (0,1):
            s=seg(src[...,3]>40,r,side); t=seg(LEG,y,side)
            if not s or not t: continue
            c=(t[0]+t[1])/2; hw=(t[1]-t[0])/2*widen+1.0
            x0=int(round(c-hw)); x1=int(round(c+hw))
            row=src[r:r+1,s[0]:s[1]+1]
            res=cv2.resize(row,(x1-x0+1,1),interpolation=cv2.INTER_AREA)
            out[y,x0:x1+1]=res[0]
            # the dark lining inside the opening: her leg/foot fills it (the lining only shows beside it)
            if k>=1 and k<rows-2:
                L=res[0][:,:3]@[.3,.59,.11]; ref=np.percentile(L,85)
                inner=np.zeros(len(L),bool); m=len(L)
                lo,hi=int(m*0.12),int(m*0.88)
                inner[lo:hi]=L[lo:hi]<ref*0.62
                LINING[y,np.arange(x0,x1+1)[inner]]=True
    return top+rows
def cut_boot(src,start):
    out=np.zeros_like(src); out[start:]=src[start:]; return out
def strap_rows(src): return (669,690)
def move_rows(src,out,r0,r1,to,widen=1.03):
    """move a horizontal band (strap) of the boot to a new height, fitted to her leg/foot width there"""
    for k in range(r1-r0):
        r=r0+k; y=to+k
        for side in (0,1):
            s=seg(src[...,3]>40,r,side); t=seg(out[...,3]>40,y,side) or seg(LEG,y,side)
            if not s or not t: continue
            c=(t[0]+t[1])/2; hw=(t[1]-t[0])/2*widen+0.5
            x0=int(round(c-hw)); x1=int(round(c+hw))
            res=cv2.resize(src[r:r+1,s[0]:s[1]+1],(x1-x0+1,1),interpolation=cv2.INTER_AREA)
            a=res[0][:,3:4]/255; out[y,x0:x1+1,:3]=out[y,x0:x1+1,:3]*(1-a)+res[0][:,:3]*a; out[y,x0:x1+1,3]=np.maximum(out[y,x0:x1+1,3],res[0][:,3])
def paint_out_filigree(src):
    """knee boot without the gold crest: fill the gold with the plain shaft leather from below it"""
    A=src.copy(); g=ndimage.binary_dilation(is_gold(A)&(YY>=564)&(YY<612)&(A[...,3]>40),iterations=2)
    for y in range(564,612):
        xs=np.where(g[y])[0]
        if len(xs): A[y,xs,:3]=A[y+48,xs,:3]
    return A
def shadow_inside(out,top,depth=4):
    """the leg/foot goes into the opening: clear the lining over her leg, shade the leg where it enters"""
    lin=np.zeros((H,W),bool)
    for x in range(W):
        ys=np.where(LINING[:,x])[0]
        if len(ys)>=2: lin[ys.min():ys.max()+1,x]=True
    lin=ndimage.binary_opening(lin,structure=np.ones((1,3)))
    leg=lin&ndimage.binary_erosion(B,iterations=1)
    a=np.zeros((H,W))
    for x in range(W):
        ys=np.where(leg[:,x])[0]
        if len(ys): a[ys,x]=0.08+0.5*((ys-ys.min())/max(1,ys.max()-ys.min()+1))**1.4
    a=ndimage.gaussian_filter(a,[0.4,1.0])*leg
    out[leg,:3]=np.array([22,13,16.]); out[leg,3]=a[leg]*255
    LINING[:]=False
    m=np.zeros((H,W))
    for k,a in enumerate((0.5,0.32,0.16,0.06)[:depth]):
        y=top-1-k
        if y>0: m[y]=a
    m*=B*(out[...,3]<30)
    out[...,:3]=np.where(m[...,None]>0,np.array([20,12,16.]),out[...,:3]); out[...,3]=np.maximum(out[...,3],m*255)
class Det:
    def __init__(s,SS=4): s.SS=SS; s.im=Image.new('RGBA',(W*SS,H*SS),(0,0,0,0)); s.d=ImageDraw.Draw(s.im)
    def line(s,pts,col,w=1.0): s.d.line([(x*s.SS,y*s.SS) for x,y in pts],fill=tuple(int(v) for v in col)+(255,),width=max(1,int(w*s.SS)),joint='curve')
    def ell(s,cx,cy,rx,ry,fill=None,outline=None,w=1.0):
        s.d.ellipse([(cx-rx)*s.SS,(cy-ry)*s.SS,(cx+rx)*s.SS,(cy+ry)*s.SS],fill=None if fill is None else tuple(int(v) for v in fill)+(255,),outline=None if outline is None else tuple(int(v) for v in outline)+(255,),width=max(1,int(w*s.SS)))
    def poly(s,pts,fill): s.d.polygon([(x*s.SS,y*s.SS) for x,y in pts],fill=tuple(int(v) for v in fill)+(255,))
    def over(s,out):
        D=np.array(s.im.resize((W,H),Image.LANCZOS)).astype(float); a=D[...,3:4]/255
        m=(out[...,3:4]>0)
        out[...,:3]=np.where(m,out[...,:3]*(1-a)+D[...,:3]*a,out[...,:3])
def centres(mask,y):
    return [((s[0]+s[1])/2,(s[1]-s[0])/2) for s in (seg(mask,y,0),seg(mask,y,1)) if s]
def laces(out,y0,y1,step,col,eyelet=GOLD):
    d=Det(); m=out[...,3]>40
    for (c,hw) in centres(m,(y0+y1)//2):
        pts=[]
        for y in np.arange(y0,y1,step):
            cc=[cx for cx in centres(m,int(y))];
            if len(cc)<2: continue
        for y in np.arange(y0,y1-step,step):
            for (cx,h) in centres(m,int(y)):
                if abs(cx-c)>8: continue
                w=h*0.34; d.line([(cx-w,y),(cx+w,y+step)],np.array(col)*0.8,1.1); d.line([(cx+w,y),(cx-w,y+step)],col,1.0)
                d.ell(cx-w,y,0.8,0.8,fill=eyelet); d.ell(cx+w,y,0.8,0.8,fill=eyelet)
    d.over(out)
def chain(out,y):
    d=Det(); m=out[...,3]>40
    for (c,hw) in centres(m,y):
        for t in np.linspace(-0.92,0.92,13):
            d.ell(c+hw*t,y+3.5*(1-t*t),1.2,0.85,outline=GOLD,w=0.7)
    d.over(out)
def star(out,y,dx=0):
    d=Det(); m=out[...,3]>40
    for (c,hw) in centres(m,y):
        x=c+dx*hw; r=3.2
        pts=[(x+(r if k%2==0 else r*.36)*np.cos(np.pi/2+k*np.pi/4),y-(r if k%2==0 else r*.36)*np.sin(np.pi/2+k*np.pi/4)) for k in range(8)]
        d.poly(pts,GOLD)
    d.over(out)
def white_sole(out,col_line):
    """sneakers: rubber sole and toe cap instead of the gold-rimmed leather sole"""
    m=out[...,3]>40; sole=m&(YY>=744)
    L=out[...,:3]@[.3,.59,.11]
    out[sole,:3]=np.clip(np.array([236,232,224.])*(0.75+0.3*(L[sole]/255))[:,None],0,255)
    stripe=m&(YY>=745)&(YY<746.5); out[stripe,:3]=col_line
    cap=m&(YY>=737)&(YY<744)
    for y in range(737,744):
        for (c,hw) in centres(m,y):
            w=hw*0.62*np.sqrt(max(0,(y-736)/8))
            xs=np.arange(int(c-w),int(c+w)+1); out[y,xs,:3]=np.clip(np.array([238,234,226.])*(0.86+0.12*np.cos((xs-c)/max(w,1)*1.2))[:,None],0,255)
def finish(out):
    out[...,3]=np.where(out[...,3]>8,out[...,3],0)
    a=out[...,3].copy(); out[...,3]=np.minimum(a,ndimage.gaussian_filter(a,0.6)*1.25)
    return Image.fromarray(np.clip(out,0,255).astype(np.uint8))

COL={'black':'black','violet':'violet','forest':'forest','crimson':'crimson','cream':'cream','navy':'navy','chestnut':'chestnut',
     'moonwhite':'moonwhite','onyx':'black','brown':'chestnut'}
TINT={'rose':(214,140,156),'sky':(124,164,210)}
def source(c):
    return boot(COL[c]) if c in COL else recolour(boot('cream'),TINT[c])
def build(iid):
    c=iid.split('-')[-1]; src=source(c); kind=iid[:-len(c)-1]
    if kind=='ankle-boots':
        out=cut_boot(src,664); place_rim(src,out,650,widen=1.12); shadow_inside(out,650); return finish(out)
    if kind in('chain-booties','buckle-booties','laced-booties'):
        out=cut_boot(src,694 if kind!='buckle-booties' else 664)
        top=680 if kind!='buckle-booties' else 652
        place_rim(src,out,top,widen=1.12,squash=0.9); shadow_inside(out,top)
        if kind=='chain-booties': chain(out,698)
        if kind=='laced-booties': laces(out,697,728,6.5,(236,226,206))
        return finish(out)
    if kind in('heeled-knee-boots','laced-knee-boots'):
        out=paint_out_filigree(src)
        if kind=='laced-knee-boots': laces(out,574,724,10,(236,226,206))
        return finish(out)
    if kind in('pumps','maryjane-heels'):
        out=cut_boot(src,722); top=place_rim(src,out,712,widen=1.1,squash=0.75); shadow_inside(out,712)
        if kind=='maryjane-heels': move_rows(src,out,671,684,718,widen=1.0)
        if c=='onyx' or kind=='pumps': star(out,741)
        return finish(out)
    if kind in('loafers','star-loafers'):
        out=cut_boot(src,712); place_rim(src,out,700,widen=1.1,squash=0.8); shadow_inside(out,700)
        move_rows(src,out,671,684,716,widen=1.0)
        if kind=='star-loafers': star(out,724)
        return finish(out)
    if kind in('sneakers','star-sneakers'):
        out=cut_boot(src,706); place_rim(src,out,694,widen=1.1,squash=0.8); shadow_inside(out,694)
        white_sole(out,np.array(TINT.get(c,src[700,195,:3]))*0.9 if c in TINT else np.clip(source(c)[730,190,:3]*1.1,0,255))
        laces(out,710,736,6,(244,240,232),eyelet=(200,200,206))
        if kind=='star-sneakers': star(out,726,dx=0.62)
        return finish(out)
    if kind in('strappy-heels','ankle-strap-heels'):
        # her bare foot on the boot's own sole, with leather straps sampled from the boot's strap
        out=np.zeros_like(src); sole=(YY>=743)&(src[...,3]>40); out[sole]=src[sole]
        leather=np.median(src[675:682,170:200][src[675:682,170:200,3]>200][:,:3],axis=0)
        d=Det(); m=LEG
        for (c,hw) in centres(m,738):
            d.line([(c-hw*0.95,738.5),(c+hw*0.95,738.5)],leather*0.8,2.4); d.line([(c-hw*0.9,737.6),(c+hw*0.9,737.6)],np.clip(leather*1.3+20,0,255),0.6)
        for (c,hw) in centres(m,704):
            d.line([(c-hw*1.02,704),(c+hw*1.02,704)],leather*0.8,2.6); d.line([(c-hw,703),(c+hw,703)],np.clip(leather*1.3+20,0,255),0.6)
            d.ell(c+hw*0.85*(1 if c>211 else -1),704,1.3,1.6,outline=GOLD,w=0.8)
        if kind=='strappy-heels':
            for (c,hw) in centres(m,722):
                d.line([(c-hw*0.9,710),(c+hw*0.85,736)],leather*0.8,2.0); d.line([(c+hw*0.9,710),(c-hw*0.85,736)],leather*0.75,2.0)
                d.line([(c-hw*0.9,709.4),(c+hw*0.85,735.4)],np.clip(leather*1.3+20,0,255),0.5)
        img=Image.fromarray(np.zeros((H,W,4),np.uint8)); D=np.array(d.im.resize((W,H),Image.LANCZOS)).astype(float)
        a=D[...,3:4]/255; out[...,:3]=out[...,:3]*(1-a)+D[...,:3]*a; out[...,3]=np.maximum(out[...,3],D[...,3])
        # contact shadow of the straps on her foot
        sh=ndimage.gaussian_filter((D[...,3]>100).astype(float),0.8)*B*(D[...,3]<60)
        out[...,:3]=np.where(sh[...,None]>0.05,np.array([30,18,20.]),out[...,:3]); out[...,3]=np.maximum(out[...,3],sh*90)
        return finish(out)
    return None

if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json')); n=0; only=sys.argv[1:]
    built={}
    for it in cat['categories']['footwear']:
        if only and it['id'] not in only: continue
        im=build(it['id'])
        if im is None: continue
        built[it['id']]=im
    for iid,im in built.items():
        f=P+'footwear/'+iid+'.webp'; im.save(f,'WEBP',quality=94,method=6)
        for it in cat['categories']['footwear']:
            if it['id']==iid: it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest()
        n+=1
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)
    print('shoes v4',n)

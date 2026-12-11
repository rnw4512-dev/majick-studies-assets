# Shoes built on her own feet (owner: the sheet shoes "still look bad"). Her feet face the viewer; the sheet drew
# shoes from above. Each shoe here is her foot's own outline and light/shadow (from the medium base, the five bases are
# aligned identically), recoloured in the leather colour sampled from ChatGPT's matching shoe, with the style's
# opening, straps, sole, gloss and gold details drawn on top. Original procedural art, no outside sources.
from PIL import Image, ImageDraw, ImageFilter; import numpy as np; from scipy import ndimage; import json, sys, colorsys
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/public/assets/avatar/'
BASE=np.array(Image.open(APP+'skin/tone3-medium.webp').convert('RGBA')).astype(float)
A0=BASE[...,3]>60; H,W=A0.shape; YY,XX=np.mgrid[0:H,0:W]
LUM=BASE[...,:3].mean(-1)
FOOT=A0&(YY>=560); FOOT=ndimage.binary_opening(FOOT,iterations=1)
# a shoe has a smooth toe box: round off her toes' outline (no separate toe bumps), keep the two feet apart
_sm=ndimage.gaussian_filter(FOOT.astype(float),2.2)>.5; _sm[:,211:213]=False; FOOT=_sm&(YY>=560)
XS=np.arange(W); SIDE={'L':XS<212,'R':XS>=212}
GOLD=np.array([222,178,82])
def leather_colour(img):
    A=np.array(Image.open(img).convert('RGBA')).astype(float); m=A[...,3]>220; rgb=A[...,:3]/255
    mx=rgb.max(-1); mn=rgb.min(-1); s=(mx-mn)/np.maximum(mx,1e-3); r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    h=np.degrees(np.arctan2(np.sqrt(3)*(g-b),2*r-g-b))%360
    gold=(h>32)&(h<55)&(s>.5)&(mx>.55); tan=(h>=14)&(h<=36)&(s>=.28)&(s<=.62)&(mx>.55)
    px=A[m&~gold&~tan][:,:3]
    if not len(px): px=A[m][:,:3]
    v=px.mean(-1); px=px[(v>np.percentile(v,35))&(v<np.percentile(v,85))]  # mid-tones: true leather colour
    return np.median(px,0)
def outline_dist(m): return ndimage.distance_transform_edt(m)
def shoe(style,col,detail='plain'):
    col=np.array(col,float)
    region={'pump':(YY>=716),'maryjane':(YY>=716),'loafer':(YY>=712),'sneaker':(YY>=708),'strappy':(YY>=745),
            'bootie':(YY>=676),'kneeboot':(YY>=556),'ankleboot':(YY>=684)}[style]&FOOT
    d=outline_dist(FOOT)
    if style in('pump','maryjane'):
        # the opening shows the top of her foot: leather covers the toes (y>=736) and a 5 px band at the sides
        region&=(YY>=736)|(d<=5)
    m=region.copy()
    # sole: 2 px below her toes
    sole=ndimage.binary_dilation(m,structure=np.array([[0,1,0],[0,1,0],[0,0,0]],bool),iterations=3)&~m&(YY>=740)
    # leather light: her foot's broad light and shadow (toe creases blurred away) plus a top-to-toe gradient
    lum=ndimage.gaussian_filter(np.where(FOOT,LUM,np.median(LUM[FOOT])),4.0)/np.median(LUM[FOOT&(YY>=700)])
    shade=np.clip(.95+.55*(lum-1)-.0025*(YY-735)*(YY>735),.45,1.2)
    side=np.zeros((H,W))
    for cx in (191,232): side+=np.exp(-((XX-cx)/9.0)**2)
    if style=='kneeboot': side=np.clip(side,0,1)
    shade*= .78+.3*np.clip(side,0,1)
    rim=np.clip(1-outline_dist(m)/5,0,1)
    gloss=np.zeros((H,W))
    for cx in (191,232):
        gloss+=.7*np.exp(-(((XX-cx+3)/5.0)**2+((YY-742)/3.0)**2))
        gloss+=.6*np.exp(-(((XX-cx-5)/3.0)**2+((YY-724)/10.0)**2))*(style in('bootie','kneeboot','ankleboot'))
    rgb=col[None,None,:]*shade[...,None]*(1-.35*rim[...,None])+255*np.clip(gloss,0,1)[...,None]*.22
    out=np.zeros((H,W,4)); out[m,:3]=rgb[m]; out[m,3]=255
    out[sole,:3]=np.array([32,22,22]) if col.mean()>70 else np.array([70,58,52]); out[sole,3]=255
    if style=='sneaker':
        band=(m|sole)&(YY>=747); out[band,:3]=np.array([236,230,218])*shade[band][:,None].clip(.85,1.05); out[band,3]=255
    img=Image.fromarray(np.clip(out,0,255).astype(np.uint8)); dr=ImageDraw.Draw(img)
    def gold_line(pts,w=2): dr.line(pts,fill=tuple(GOLD)+(255,),width=w,joint='curve')
    for cx,sgn in ((191,-1),(232,1)):
        if style in('pump','maryjane'):   # trim along the opening
            ys=[y for y in range(718,737)]
            row=lambda y: np.where(m[y]&SIDE['L' if cx<212 else 'R'])[0]
            r736=row(737)
            if len(r736): gold_line([(r736[0]+2,737),(cx,733),(r736[-1]-2,737)],1)
        if style=='maryjane':
            r=np.where(FOOT[722]&SIDE['L' if cx<212 else 'R'])[0]; dr.rectangle([r[0],721,r[-1],725],fill=tuple((col*.9).astype(int))+(255,))
            bx=r[-1]-3 if sgn>0 else r[0]+1; dr.rectangle([bx,720,bx+3,726],outline=tuple(GOLD)+(255,))
        if style=='loafer':
            r=np.where(FOOT[730]&SIDE['L' if cx<212 else 'R'])[0]; dr.line([(r[0]+3,730),(r[-1]-3,730)],fill=tuple((col*.7).astype(int))+(255,),width=2)
        if style=='sneaker':
            for k in range(4):
                y=720+k*6; dr.line([(cx-6,y),(cx+6,y+4)],fill=(240,236,226,255),width=2); dr.line([(cx+6,y),(cx-6,y+4)],fill=(240,236,226,255),width=2)
        if style=='strappy':
            r=np.where(FOOT[704]&SIDE['L' if cx<212 else 'R'])[0]; dr.rectangle([r[0]-1,702,r[-1]+1,706],fill=tuple(col.astype(int))+(255,))
            if detail!='ankle':
                dr.line([(cx-11,708),(cx+11,740)],fill=tuple(col.astype(int))+(255,),width=3); dr.line([(cx+11,708),(cx-11,740)],fill=tuple(col.astype(int))+(255,),width=3)
            r2=np.where(FOOT[744]&SIDE['L' if cx<212 else 'R'])[0]; dr.rectangle([r2[0],742,r2[-1],746],fill=tuple(col.astype(int))+(255,))
            if detail=='gold':
                dr.line([(cx-11,708),(cx+11,740)],fill=tuple(GOLD)+(255,),width=1); dr.line([(cx+11,708),(cx-11,740)],fill=tuple(GOLD)+(255,),width=1)
        if detail in('star','gold') and style in('pump','loafer','sneaker','maryjane'):
            sy=744 if style!='loafer' else 736; s=4
            dr.polygon([(cx,sy-s),(cx+1.2,sy-1.2),(cx+s,sy),(cx+1.2,sy+1.2),(cx,sy+s),(cx-1.2,sy+1.2),(cx-s,sy),(cx-1.2,sy-1.2)],fill=tuple(GOLD)+(255,))
        if style in('bootie','ankleboot') and detail=='chain':
            r=np.where(FOOT[690]&SIDE['L' if cx<212 else 'R'])[0]
            for t in np.linspace(0,1,9): dr.ellipse([r[0]+t*(r[-1]-r[0])-1,690+5*np.sin(t*np.pi)-1,r[0]+t*(r[-1]-r[0])+1,690+5*np.sin(t*np.pi)+1],fill=tuple(GOLD)+(255,))
        if style=='bootie' and detail=='buckle':
            r=np.where(FOOT[694]&SIDE['L' if cx<212 else 'R'])[0]; dr.rectangle([r[0],692,r[-1],697],fill=tuple((col*.82).astype(int))+(255,)); bx=r[-1]-5 if sgn>0 else r[0]+1; dr.rectangle([bx,691,bx+4,698],outline=tuple(GOLD)+(255,))
        if style in('bootie','ankleboot') and detail=='laced':
            for k in range(5):
                y=688+k*8; dr.line([(cx-5,y),(cx+5,y+5)],fill=tuple(GOLD)+(255,),width=1); dr.line([(cx+5,y),(cx-5,y+5)],fill=tuple(GOLD)+(255,),width=1)
        if style=='kneeboot':
            r=np.where(FOOT[566]&SIDE['L' if cx<212 else 'R'])[0]; dr.line([(r[0],560),(r[-1],560)],fill=tuple(GOLD)+(255,),width=2)
            r=np.where(FOOT[650]&SIDE['L' if cx<212 else 'R'])[0]; dr.rectangle([r[0],648,r[-1],653],fill=tuple((col*.75).astype(int))+(255,)); dr.rectangle([(r[0]+r[-1])//2-3,647,(r[0]+r[-1])//2+3,654],outline=tuple(GOLD)+(255,))
            if detail=='laced':
                for k in range(16):
                    y=566+k*11; dr.line([(cx-4,y),(cx+4,y+6)],fill=tuple(GOLD)+(255,),width=1); dr.line([(cx+4,y),(cx-4,y+6)],fill=tuple(GOLD)+(255,),width=1)
    a=np.array(img).astype(float); a[...,3]=ndimage.gaussian_filter(a[...,3],.9)
    # soft contact shadow on the ground under the soles
    g=np.zeros((H,W)); 
    for cx in (191,232): g+=np.exp(-(((XX-cx)/22.0)**2+((YY-757)/2.5)**2))
    g=np.clip(g,0,1)*.45*(a[...,3]<20)*(YY>748)
    a[...,:3]=np.where(g[...,None]>0,np.array([20,12,28]),a[...,:3]); a[...,3]=np.maximum(a[...,3],g*255)
    return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
PAL={'violet':(96,52,118),'black':(40,36,40),'crimson':(128,30,42),'forest':(40,76,50),'cream':(232,220,196),'onyx':(30,28,32),
     'brown':(112,68,40),'chestnut':(120,72,44),'navy':(36,44,84),'moonwhite':(240,238,244),'rose':(214,140,156),'sky':(120,160,206)}
def spec(iid):
    c=iid.split('-')[-1]; col=PAL[c]
    if iid.startswith('pumps'): return 'pump',col,'star'
    if iid.startswith('strappy'): return 'strappy',col,'gold'
    if iid.startswith('ankle-strap'): return 'strappy',col,'ankle'
    if iid.startswith('maryjane'): return 'maryjane',col,'star' if c=='onyx' else 'plain'
    if iid.startswith('chain-booties'): return 'bootie',col,'chain'
    if iid.startswith('buckle-booties'): return 'bootie',col,'buckle'
    if iid.startswith('laced-booties'): return 'bootie',col,'laced'
    if iid.startswith('heeled-knee-boots'): return 'kneeboot',col,'plain'
    if iid.startswith(('laced-knee-boots','tall-boots')): return 'kneeboot',col,'laced'
    if iid.startswith('ankle-boots'): return 'ankleboot',col,'laced'
    if iid.startswith(('star-loafers',)): return 'loafer',col,'star'
    if iid.startswith('loafers'): return 'loafer',col,'plain'
    if iid.startswith('star-sneakers'): return 'sneaker',col,'star'
    if iid.startswith('sneakers'): return 'sneaker',col,'plain'
    raise SystemExit('no spec '+iid)
if __name__=='__main__':
    tests=[('pump','pumps-black','star'),('maryjane','maryjane-heels-crimson','plain'),('strappy','strappy-heels-violet','gold'),('loafer','star-loafers-brown','star'),('sneaker','star-sneakers-cream','star'),('bootie','chain-booties-black','chain'),('kneeboot','heeled-knee-boots-violet','plain'),('pump','pumps-cream','star')]
    T=['tone1-fair','tone2-light','tone3-medium','tone4-tan','tone5-deep','tone1-fair','tone4-tan','tone5-deep']
    out=Image.new('RGBA',(8*240,2*282),(40,30,60,255))
    for k,(st,src,det) in enumerate(tests):
        im=shoe(st,leather_colour('/tmp/heels/out/'+src+'.png'),det); im.save(f'{src}.png')
        b=Image.open(APP+'skin/'+T[k]+'.webp').convert('RGBA'); b2=b.copy(); b.alpha_composite(im)
        out.alpha_composite(b.crop((160,650,262,770)).resize((240,282)),(k*240,0))
        b2.alpha_composite(im); out.alpha_composite(b2.crop((150,540,272,770)).resize((240,282*0+282)),(k*240,282))
    out.save('proto.png')

# Shoes v6 (Dec 12): ChatGPT's front-view shoes painted on her own feet (02_Footwear package), mapped from the
# 887x1774 standing master, cleaned of stray marks and leg-contour lines, with a footwear/<id>-hide mask so her foot is
# inside the shoe. One colour per style was painted; the other colours are recoloured from it (leather/canvas only;
# gold, white soles and laces keep their colours). The tall boots keep their earlier art.
# Each foot is then shifted sideways (align.py) so the shoe is centred on her own leg where the two meet.
import sys, json, hashlib
sys.path.insert(0,'/tmp/rs')
import numpy as np
from PIL import Image
from scipy import ndimage
from fit887 import mapped, clean, dehalo, dethread
from hide2 import hide_mask
from align import align, LEG, SIDES
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
SRC=sys.argv[1] if len(sys.argv)>1 else '/tmp/rs/pkg/Aetheria_02_Footwear-e18738aa7f/new-fitting-drafts/'
FILES={'ankle-boots-chestnut':'standing','loafers-chestnut':'standing','sneakers-navy':'standing','star-loafers-crimson':'standing',
       'ankle-strap-heels-black':'heel-stance','buckle-booties-cream':'heel-stance','chain-booties-violet':'heel-stance',
       'heeled-knee-boots-violet':'heel-stance','laced-booties-black':'heel-stance','laced-knee-boots-black':'heel-stance',
       'maryjane-heels-crimson':'heel-stance','pumps-black':'heel-stance','pumps-crimson':'heel-stance','strappy-heels-violet':'heel-stance'}
TARGET={'black':(42,38,44),'onyx':(30,28,34),'violet':(88,48,112),'forest':(40,86,58),'crimson':(140,30,46),'cream':(232,218,192),
        'moonwhite':(238,236,244),'navy':(40,52,100),'chestnut':(126,76,44),'brown':(110,68,42),'rose':(214,138,156),'sky':(120,164,214)}
# style -> (painted source id, colours to make from it)
FAMILY={'ankle-boots':('ankle-boots-chestnut',['black','violet','forest','crimson','cream','navy','moonwhite']),
        'loafers':('loafers-chestnut',['black','violet','forest','crimson','cream','navy','moonwhite']),
        'star-loafers':('star-loafers-crimson',['black','brown']),
        'sneakers':('sneakers-navy',['black','violet','forest','crimson','cream','rose','sky']),
        'star-sneakers':('sneakers-navy',['cream','black','violet']),
        'pumps':('pumps-crimson',['violet','forest','cream','onyx']),
        'strappy-heels':('strappy-heels-violet',['black','crimson','cream']),
        'ankle-strap-heels':('ankle-strap-heels-black',['crimson']),
        'maryjane-heels':('maryjane-heels-crimson',['violet','black','forest','cream','onyx']),
        'chain-booties':('chain-booties-violet',['black','crimson','forest']),
        'heeled-knee-boots':('heeled-knee-boots-violet',['black','crimson','forest','cream'])}
def gold(A):
    r,g,b=[A[...,i].astype(float) for i in range(3)]
    return (r>120)&(g>85)&(r-b>50)&(g-b>28)
def recolour(A,src_col,dst_col):
    A=A.copy().astype(float); a=A[...,3]>20
    rgb=A[...,:3]/255; mx=rgb.max(-1); mn=rgb.min(-1); sat=(mx-mn)/np.maximum(mx,1e-3)
    L=A[...,:3]@[.3,.59,.11]
    src=np.array(TARGET[src_col],float); dst=np.array(TARGET[dst_col],float)
    if src_col in('black','onyx'): mask=a&~gold(A)&(L<120)                 # dark leather
    elif src_col=='navy': mask=a&~gold(A)&(sat>0.22)&(L<200)              # coloured canvas, not the white sole/laces
    else: mask=a&~gold(A)&(sat>0.12)&(L<230)
    ref=np.median(L[mask]) if mask.any() else 1
    shade=np.clip(L/max(ref,1),0,2.6)
    tl=dst@[.3,.59,.11]
    shade=np.clip(shade,0.3,1.7)
    if tl<70: shade=0.55+0.45*shade                                       # dark targets keep some highlight contrast
    elif tl>170: shade=np.minimum(0.7+0.3*shade,1.1)                       # light leather: soft shading, no glare
    else: shade=0.25+0.75*shade
    new=np.clip(dst[None,None,:]*shade[...,None],0,255)
    soft=ndimage.gaussian_filter(mask.astype(float),0.6)
    A[...,:3]=A[...,:3]*(1-soft[...,None])+new*soft[...,None]
    return np.clip(A,0,255).astype(np.uint8)
def tidy(iid,A):
    # Pumps and Mary Janes: drop the bits of painted foot showing between the two toes. Done on ChatGPT's painted colour, before any recolouring.
    if not iid.startswith(('pumps','maryjane')): return A
    A=A.copy(); a=A[...,3]>40
    r,g,b=[A[...,i].astype(int) for i in range(3)]
    skin=(A[...,3]>0)&~gold(A)&(r>110)&(r-b>35)&(g>70)&(r>g)&((r-g)<70)&(np.abs((r-g)-(g-b))<40)
    skin[:725]=False; skin[:,:200]=False; skin[:,223:]=False
    A[ndimage.binary_dilation(skin,iterations=1),3]=0
    return A
def base(iid):
    f=SRC+FILES[iid]+'/shoes/'+iid+'.png'
    return tidy(iid,np.array(clean(dethread(dehalo(mapped(f))))))
def build_all():
    out={}
    for iid in FILES: out[iid]=base(iid)
    for style,(src,cols) in FAMILY.items():
        A=out[src] if src in out else base(src); sc=src.split('-')[-1]
        for c in cols:
            iid=style+'-'+c
            if iid in FILES: continue
            out[iid]=recolour(A,sc,c)
    return out
if __name__=='__main__':
    cat=json.load(open(APP+'src/core/avatar-catalog.json'))
    ids={i['id'] for i in cat['categories']['footwear']}
    built=build_all(); n=0
    for iid,A in built.items():
        if iid not in ids: continue
        A,_=align(A)                                                       # centre each shoe on her own leg
        f=P+'footwear/'+iid+'.webp'
        Image.fromarray(A).save(f,'WEBP',quality=94,method=6)
        Image.fromarray(hide_mask(A)).save(P+'footwear/'+iid+'-hide.webp','WEBP',quality=90,method=6)
        for it in cat['categories']['footwear']:
            if it['id']==iid: it['sha256']=hashlib.sha256(open(f,'rb').read()).hexdigest(); it['hide']=True
        n+=1
    json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)
    print('shoes v6',n,'missing',sorted(ids-set(built)))

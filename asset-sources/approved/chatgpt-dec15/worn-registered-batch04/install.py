# Worn Registered Batch04 (Dec 15): 7 coats repainted on her body (replacing the same IDs) and 8 new coats, fitted with
# coatfit.py. Owner approved adding the 8 new ones.
import sys, json, hashlib
sys.path.insert(0,'/tmp/rs/rp'); sys.path.insert(0,'/tmp/rs/neck')
from PIL import Image
from coatfit import fit_coat
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/outerwear/'
Z=sys.argv[1]
NEW={'robe-midnight-blue-fur':'Midnight blue fur robe','robe-deep-wine-fur':'Deep wine fur robe','robe-sapphire-celestial':'Sapphire celestial robe',
     'robe-emerald-celestial':'Emerald celestial robe','robe-navy-botanical':'Navy botanical robe','robe-wine-gold-lapel':'Wine gold-lapel robe',
     'cloak-midnight-fur':'Midnight fur cloak','outerwear-plum-fur-collar-cape':'Plum fur-collar cape'}
cat=json.load(open(APP+'src/core/avatar-catalog.json')); ow=cat['categories']['outerwear']
for it in json.load(open(Z+'manifest.json'))['items']:
    iid=it['id']; A,U=fit_coat(Z+it['garment'])
    Image.fromarray(A).save(P+iid+'.webp','WEBP',lossless=True); Image.fromarray(U).save(P+iid+'-under.webp','WEBP',quality=90,method=6)
    sha=hashlib.sha256(open(P+iid+'.webp','rb').read()).hexdigest()
    e=next((x for x in ow if x['id']==iid),None)
    if e is None: e={'id':iid,'name':NEW[iid]}; ow.append(e)
    e['sha256']=sha; print(iid,e['name'])
json.dump(cat,open(APP+'src/core/avatar-catalog.json','w'),indent=1)

# Export the fitted layers as WebP into the app and write the avatar catalog.
from PIL import Image; import json, os, glob, hashlib
APP='/home/claude/rnw4512-dev/majick-studies-assets/app'; OUT=APP+'/public/assets/avatar'
cap=lambda s:' '.join(w.capitalize() for w in s.split('-'))
cat={'skin':[], 'hair':[], 'legwear':[], 'footwear':[], 'necklace':[], 'earrings':[]}
def save(src,cat_,iid,name):
    os.makedirs(f'{OUT}/{cat_}',exist_ok=True); dst=f'{OUT}/{cat_}/{iid}.webp'
    Image.open(src).save(dst,'WEBP',quality=90,method=6)
    cat[cat_].append({'id':iid,'name':name,'sha256':hashlib.sha256(open(dst,'rb').read()).hexdigest()})
for tone,name in [('tone1-fair','Fair'),('tone2-light','Light'),('tone3-medium','Medium'),('tone4-tan','Tan'),('tone5-deep','Deep')]:
    save(f'/tmp/avb/out/base-{tone}.png','skin',tone,name)
for iid,name in [('long-curls','Long curls'),('half-up-curls','Half-up curls'),('curly-bob','Curly bob'),('curly-updo','Curly updo'),('curly-space-buns','Curly space buns'),('box-braids','Box braids'),('braided-locs','Braided locs'),('sleek-bob','Sleek bob')]:
    save(f'/tmp/avb/out/hair-{iid}.png','hair',iid,name)
for m in json.load(open('/tmp/avb/feet-manifest.json')):
    kind=m['kind'].lower() if m['kind']!='Ruffle & knit socks' else 'socks'
    kind={'tall lace-up boots':'tall boots','loafers & mary janes':'loafers','starlace sneakers':'sneakers'}.get(kind,kind)
    save(f"/tmp/avb/out/{m['category']}-{m['id']}.png",m['category'],m['id'],cap(m['color'])+' '+kind)
for m in json.load(open('/tmp/avb/jewel-manifest.json')):
    save(f"/tmp/avb/out/{m['category']}-{m['id']}.png",m['category'],m['id'],m['name'])
json.dump({'canvas':{'width':300,'height':750},'categories':cat},open(APP+'/src/core/avatar-catalog.json','w'),indent=1)
print({k:len(v) for k,v in cat.items()})

# Export the v2 avatar (new Dec 9 8:55 PM body sheet): 420 x 920 canvas, two-piece hair, refitted feet and jewelry.
from PIL import Image; import json, os, hashlib, shutil
APP='/home/claude/rnw4512-dev/majick-studies-assets/app'; OUT=APP+'/public/assets/avatar'; S='/tmp/av2/out'
for d in ['skin','hair','legwear','footwear','necklace','earrings']: shutil.rmtree(f'{OUT}/{d}',ignore_errors=True)
cap=lambda s:' '.join(w.capitalize() for w in s.split('-'))
cat={k:[] for k in ['skin','hair','legwear','footwear','necklace','earrings']}
def save(src,folder,name):
    os.makedirs(f'{OUT}/{folder}',exist_ok=True); dst=f'{OUT}/{folder}/{name}.webp'
    Image.open(src).save(dst,'WEBP',quality=90,method=6); return hashlib.sha256(open(dst,'rb').read()).hexdigest()
for tone,name in [('tone1-fair','Fair'),('tone2-light','Light'),('tone3-medium','Medium'),('tone4-tan','Tan'),('tone5-deep','Deep')]:
    cat['skin'].append({'id':tone,'name':name,'sha256':save(f'{S}/base-{tone}.png','skin',tone)})
# ids kept from v1 so saved looks stay valid (curly-bob is now the wavy bob, half-up-curls the half-up waves)
for iid,src,name in [('long-curls','long-curls','Long curls'),('half-up-curls','half-up-waves','Half-up waves'),('curly-bob','wavy-bob','Wavy bob'),('curly-updo','curly-updo','Curly updo'),('curly-space-buns','curly-space-buns','Curly space buns'),('box-braids','box-braids','Box braids'),('braided-locs','braided-locs','Braided locs'),('sleek-bob','sleek-bob','Sleek bob')]:
    cat['hair'].append({'id':iid,'name':name,'sha256':save(f'{S}/hair-{src}-front.png','hair',iid+'-front'),'backSha256':save(f'{S}/hair-{src}-back.png','hair',iid+'-back')})
for m in json.load(open('/tmp/av2/feet-manifest.json')):
    kind=m['kind'].lower() if m['kind']!='Ruffle & knit socks' else 'socks'
    kind={'tall lace-up boots':'tall boots','loafers & mary janes':'loafers','starlace sneakers':'sneakers'}.get(kind,kind)
    cat[m['category']].append({'id':m['id'],'name':cap(m['color'])+' '+kind,'sha256':save(f"{S}/{m['category']}-{m['id']}.png",m['category'],m['id'])})
for m in json.load(open('/tmp/av2/jewel-manifest.json')):
    cat[m['category']].append({'id':m['id'],'name':m['name'],'sha256':save(f"{S}/{m['category']}-{m['id']}.png",m['category'],m['id'])})
json.dump({'canvas':{'width':420,'height':920},'categories':cat},open(APP+'/src/core/avatar-catalog.json','w'),indent=1)
print({k:len(v) for k,v in cat.items()})

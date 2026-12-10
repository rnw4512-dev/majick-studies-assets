# Add the fitted bottoms and vests to the app's avatar catalog (category folders bottom/ and top/).
from PIL import Image; import json, os, hashlib, shutil
APP='/home/claude/rnw4512-dev/majick-studies-assets/app'; OUT=APP+'/public/assets/avatar'
ITEMS={'bottom':[('a-plum-skinny','pants-plum-buttoned','Plum button trousers'),('a-forest-jogger','pants-forest-drawstring','Forest drawstring trousers'),('a-cream-wide','pants-cream-wide','Cream wide-leg trousers'),('a-wine-belted','pants-wine-belted','Wine belted trousers'),('a-charcoal-cargo','pants-charcoal-cargo','Charcoal cargo trousers'),('a-navy-sash','pants-navy-sash','Navy sash trousers'),('b-black-gold','pants-black-gold','Black gold-trim trousers'),('b-plum-star','pants-plum-star','Plum star trousers'),('b-brown-chain','pants-brown-chain','Brown pinstripe chain trousers'),
  ('c-teal-long','skirt-teal-long','Teal long skirt'),('c-brown-pleated','skirt-brown-pleated','Brown pleated skirt'),('c-cream-drape','skirt-cream-drape','Cream draped skirt'),('c-forest-wrap','skirt-forest-wrap','Forest wrap skirt'),('c-wine-long','skirt-wine-long','Wine long skirt'),('c-navy-tiered','skirt-navy-tiered','Navy tiered skirt'),
  ('d-black-pleated','skirt-black-pleated','Black pleated skirt'),('d-wine-ruffle','skirt-wine-ruffle','Wine ruffle skirt'),('d-forest-plaid','skirt-forest-plaid','Forest plaid skirt'),('d-black-moon','skirt-black-moon','Black moon skirt'),
  ('e-forest-wrap','skirt-forest-petal','Forest petal mini'),('e-wine-pleated','skirt-wine-mini','Wine embroidered mini'),('e-cream-ruffle','skirt-cream-ruffle','Cream ruffle mini'),('e-brown-pleated','skirt-brown-mini','Brown belted mini'),('e-navy-tiered','skirt-navy-mini','Navy tiered mini')],
 'top':[('v-plum','vest-plum','Plum embroidered vest'),('v-brocade','vest-black-brocade','Black brocade vest'),('v-wine-laced','vest-wine-laced','Wine laced vest')]}
cat=json.load(open(APP+'/src/core/avatar-catalog.json'))
for c,items in ITEMS.items():
    shutil.rmtree(f'{OUT}/{c}',ignore_errors=True); os.makedirs(f'{OUT}/{c}'); cat['categories'][c]=[]
    for src,iid,name in items:
        dst=f'{OUT}/{c}/{iid}.webp'; Image.open(f'/tmp/av2/fit/{src}.png').save(dst,'WEBP',quality=90,method=6)
        cat['categories'][c].append({'id':iid,'name':name,'sha256':hashlib.sha256(open(dst,'rb').read()).hexdigest()})
json.dump(cat,open(APP+'/src/core/avatar-catalog.json','w'),indent=1); print({k:len(v) for k,v in cat['categories'].items()})

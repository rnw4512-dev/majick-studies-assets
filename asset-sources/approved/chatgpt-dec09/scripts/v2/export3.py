from PIL import Image; import json, os, hashlib, shutil
APP='/home/claude/rnw4512-dev/majick-studies-assets/app'; OUT=APP+'/public/assets/avatar'
ADD={'dress':[('dress-burgundy-layered','Burgundy ruffled gown'),('dress-ivory-ballroom','Ivory ballroom gown')],
 'outerwear':[('robe-black-fur','Black fur-collar robe'),('robe-burgundy-gold','Violet crescent robe'),('robe-forest-embroidered','Forest embroidered robe'),('robe-ivory-fur','Ivory draped robe'),('robe-plum-embroidered','Burgundy gold robe'),('robe-purple-embroidered','Purple embroidered robe'),('cloak-purple-fur','Purple fur cloak')],
 'bottom':[('skirt-burgundy-ruffled','Burgundy ruffle skirt'),('skirt-forest-ruffled','Forest ruffle skirt'),('skirt-ivory-layered','Ivory layered skirt')]}
cat=json.load(open(APP+'/src/core/avatar-catalog.json'))
for c,items in ADD.items():
    os.makedirs(f'{OUT}/{c}',exist_ok=True); cat['categories'].setdefault(c,[])
    have={i['id'] for i in cat['categories'][c]}
    for iid,name in items:
        dst=f'{OUT}/{c}/{iid}.webp'; Image.open(f'/tmp/av3/fit/{iid}.png').save(dst,'WEBP',quality=90,method=6)
        if iid not in have: cat['categories'][c].append({'id':iid,'name':name,'sha256':hashlib.sha256(open(dst,'rb').read()).hexdigest()})
json.dump(cat,open(APP+'/src/core/avatar-catalog.json','w'),indent=1); print({k:len(v) for k,v in cat['categories'].items()})

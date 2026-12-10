# ChatGPT's Dec 10 hair (887 x 1774 = the 1024 x 2048 master canvas at 0.866; centre 443.5, head top 83, soles 1690)
# mapped onto ours by those anchors alone. Single-layer styles: drawn over the body like the front pieces.
from PIL import Image; import json, hashlib, os
APP='/home/claude/rnw4512-dev/majick-studies-assets/app'; OUT=APP+'/public/assets/avatar/hair'
k0=887/1024; S=(753-110)/(1952-96)/k0
ITEMS=[('aetheria_s_gold_cuffed_locs','gold-cuffed-locs','Gold-cuffed locs'),('aetheria_s_golden_box_braid_ponytail','box-braid-ponytail','Box braid ponytail'),
 ('chocolate_curly_bob_hair_asset','chocolate-curly-bob','Chocolate curly bob'),('curled_afro_updo_with_purple_lily','afro-updo-lily','Afro updo with lily'),
 ('elegant_chocolate_curly_updo','elegant-curly-updo','Elegant curly updo'),('glossy_chocolate_brown_wavy_hair_asset','glossy-waves','Glossy waves'),
 ('high_puff_curly_updo_hair_asset','high-curly-puff','High curly puff'),('ornate_braided_crown_with_gold_charms','braided-crown','Braided crown with charms')]
cat=json.load(open(APP+'/src/core/avatar-catalog.json')); have={i['id'] for i in cat['categories']['hair']}
for src,iid,name in ITEMS:
    im=Image.open(f'/tmp/z4/hair/Aetheria_Hair_Assets_Zip/{src}.png').convert('RGBA').resize((round(887*S),round(1774*S)),Image.LANCZOS)
    c=Image.new('RGBA',(420,920)); c.alpha_composite(im,(round(211-443.5*S),round(110-96*k0*S)))
    dst=f'{OUT}/{iid}-front.webp'; c.save(dst,'WEBP',quality=90,method=6)
    if iid not in have: cat['categories']['hair'].append({'id':iid,'name':name,'sha256':hashlib.sha256(open(dst,'rb').read()).hexdigest(),'back':False})
json.dump(cat,open(APP+'/src/core/avatar-catalog.json','w'),indent=1); print(len(cat['categories']['hair']))

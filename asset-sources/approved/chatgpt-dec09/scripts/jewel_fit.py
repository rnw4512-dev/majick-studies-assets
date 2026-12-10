from PIL import Image; import numpy as np; from scipy import ndimage; import json
A=np.array(Image.open('/tmp/av/full/Wardrobe/Necklaces_and_earrings.png').convert('RGBA'))
m=ndimage.binary_closing(A[...,3]>120,iterations=3); lab,n=ndimage.label(m); objs=ndimage.find_objects(lab)
def cut(i):
    s=objs[i-1]; obj=ndimage.binary_dilation(lab==i,iterations=2)[s]; p=A[s].copy(); p[...,3]=np.where(obj&(p[...,3]>50),p[...,3],0)
    return Image.fromarray(p)
def put(c,im,w,cx,top):
    im=im.resize((round(w),round(im.height*w/im.width)),Image.LANCZOS); c.alpha_composite(im,(round(cx-im.width/2),round(top)))
W,H=300,750; man=[]
for iid,name,i,w,top in [('necklace-crescent','Crescent star necklace',2,58,176),('necklace-star-drop','Star drop chain',3,56,172),('necklace-crystal-choker','Crystal choker',7,40,165),('necklace-ribbon-choker','Ribbon choker',5,36,164)]:
    c=Image.new('RGBA',(W,H)); put(c,cut(i),w,150,top); c.save(f'/tmp/avb/out/necklace-{iid}.png'); man.append({'id':iid,'category':'necklace','name':name})
for iid,name,(l,r) in [('earrings-crescent-drop','Crescent drop earrings',(9,10)),('earrings-crescent-bell','Crescent bell earrings',(11,12)),('earrings-crystal-drop','Crystal drop earrings',(17,18)),('earrings-crystal-dome','Crystal dome earrings',(19,20))]:
    c=Image.new('RGBA',(W,H)); put(c,cut(l),9,110,131); put(c,cut(r),9,190,131); c.save(f'/tmp/avb/out/earrings-{iid}.png'); man.append({'id':iid,'category':'earrings','name':name})
json.dump(man,open('/tmp/avb/jewel-manifest.json','w'),indent=1)

# Her hands, as a separate layer drawn over skirts, trousers, dresses and shirts (they hang in front of a flared skirt),
# but under coats and robes (so bell sleeves still fall over them). Cut from each skin tone's own base art.
import numpy as np
from PIL import Image
APP='/home/claude/rnw4512-dev/majick-studies-assets/app/'; P=APP+'public/assets/avatar/'
YY,XX=np.mgrid[0:920,0:420]
zone=((XX<141)|(XX>281)).astype(float)*np.clip((YY-415.5)/3.0,0,1)*(YY<520)
for t in ['tone1-fair','tone2-light','tone3-medium','tone4-tan','tone5-deep']:
    A=np.array(Image.open(P+'skin/'+t+'.webp').convert('RGBA')).astype(float)
    A[...,3]*=zone
    Image.fromarray(np.clip(A,0,255).astype(np.uint8)).save(P+'skin/'+t+'-hands.webp','WEBP',quality=95,method=6)
print('hands layers 5')

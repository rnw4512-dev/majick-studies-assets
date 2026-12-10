# Map a layer from ChatGPT's 1024 x 2048 master canvas (centre x 512, head top 96, soles 1952, per its manifest)
# onto ours (420 x 920, centre x 211, head top 110, soles 753).
from PIL import Image
S=(753-110)/(1952-96)
def mapped(f):
    im=Image.open(f).convert('RGBA').resize((round(1024*S),round(2048*S)),Image.LANCZOS)
    c=Image.new('RGBA',(420,920)); c.alpha_composite(im,(round(211-512*S),round(110-96*S))); return c

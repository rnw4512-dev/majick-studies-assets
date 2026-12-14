# Map an 887x1774 layer registered to her standing master onto the 420x920 avatar canvas (same mapping as the hair).
import numpy as np
from PIL import Image
S=(753-110)/(1952-96)/0.866; OX=211-443.5*S; OY=110-83.1*S
def mapped(path):
    im=Image.open(path).convert('RGBA')
    big=im.resize((round(im.width*S),round(im.height*S)),Image.LANCZOS)
    c=Image.new('RGBA',(420,920)); c.alpha_composite(big,(round(OX),round(OY))); return c

from scipy import ndimage
def clean(layer,min_frac=0.02):
    """drop small stray marks: keep only connected pieces that are a real part of a shoe"""
    A=np.array(layer); a=A[...,3]>30
    lab,n=ndimage.label(ndimage.binary_dilation(a,iterations=2))
    if n>1:
        sz=ndimage.sum(a,lab,range(1,n+1)); keep=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>=min_frac*sz.max()])
        A[...,3]=np.where(keep,A[...,3],0)
    return Image.fromarray(A)
def dehalo(layer,ground=745):
    """remove the faint ghost outline some drafts carry a few pixels outside the shoe (keep the floor shadow)"""
    A=np.array(layer); a=A[...,3]
    core=a>150; d=ndimage.distance_transform_edt(~core)
    YY=np.arange(A.shape[0])[:,None]
    ghost=(a<170)&(d>1.5)&(YY<ground)
    A[...,3]=np.where(ghost,0,a); return Image.fromarray(A)
def dethread(layer,ground=748):
    """strip thin leg-contour lines (1-2 px wide) left in the drafts; shoes and their straps are thicker"""
    A=np.array(layer); a=A[...,3]>40
    body=ndimage.binary_opening(a,structure=np.ones((3,3)),iterations=1)
    keep=ndimage.binary_dilation(body,iterations=1)
    lab,n=ndimage.label(a&~keep)
    YY=np.arange(A.shape[0])[:,None]
    thin=(a&~keep)&(YY<ground)
    A[...,3]=np.where(thin,0,A[...,3]); return Image.fromarray(A)

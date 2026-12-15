# Fit a ChatGPT coat painted on her 887x1774 standing body: map + clean like the shoes, her neck in front of the back
# of the collar/hood, remove the light edge fringe, and build the -under mask (shirt/dress shows only inside the coat's
# opening, at her neck and below it). Used for Worn Registered Batch04 (Dec 15).
import sys
sys.path.insert(0,'/tmp/rs'); sys.path.insert(0,'/tmp/rs/neck'); sys.path.insert(0,'/tmp/rs/rp')
import numpy as np
from PIL import Image
from scipy import ndimage
from fit887 import mapped, clean, dehalo, dethread
from batch03 import defringe, under
from coats_fix import NECK
def fit_coat(path):
    A=np.array(clean(dethread(dehalo(mapped(path)))))
    N=NECK&(np.arange(920)[:,None]<229)
    A=A.astype(float); A[...,3]*=1-np.clip(ndimage.gaussian_filter(N.astype(float),0.6)+N,0,1)
    e=ndimage.binary_dilation(N,iterations=2)&(A[...,3]>40)&~N; A[e,:3]*=0.75
    A=defringe(A.clip(0,255).astype(np.uint8))
    return A, under(A)

# Slice a garment sheet into items: row bands from empty rows, then items from empty columns in each band; touching
# items are split at the emptiest column until the expected count is reached.
from PIL import Image; import numpy as np; from scipy import ndimage
def runs(v):
    out=[];start=None
    for i,x in enumerate(v):
        if x and start is None: start=i
        if not x and start is not None: out.append((start,i)); start=None
    if start is not None: out.append((start,len(v)))
    return out
def slice_sheet(path,counts,thr=60,min_band=40):
    A=np.array(Image.open(path).convert('RGBA')); m=A[...,3]>thr
    m=ndimage.binary_opening(m,iterations=1)
    bands=[b for b in runs(m.sum(1)>2) if b[1]-b[0]>=min_band]
    assert len(bands)==len(counts),('bands',[(b[0],b[1]) for b in bands])
    items=[]
    for (y0,y1),n in zip(bands,counts):
        col=m[y0:y1].sum(0); segs=[s for s in runs(col>1) if s[1]-s[0]>15]
        while len(segs)<n:
            k=max(range(len(segs)),key=lambda i:segs[i][1]-segs[i][0]); a,b=segs[k]; w=b-a
            cut=a+w//4+int(np.argmin(col[a+w//4:b-w//4])); segs[k:k+1]=[(a,cut),(cut,b)]
        assert len(segs)==n,('segs',y0,len(segs),segs)
        for x0,x1 in segs:
            sub=A[y0:y1,x0:x1].copy(); a=sub[...,3]
            # keep the item's own connected pieces (drop slivers of a neighbour)
            mm=ndimage.binary_closing(a>thr,iterations=3); lab,k=ndimage.label(mm)
            if k>1:
                sz=ndimage.sum(mm,lab,range(1,k+1)); keep=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>0.03*sz.max()])
                sub[...,3]=np.where(ndimage.binary_dilation(keep,iterations=2),a,0)
            ys=np.where((sub[...,3]>thr).any(1))[0]; xs=np.where((sub[...,3]>thr).any(0))[0]
            sub=sub[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; sub[...,3]=np.where(sub[...,3]<thr//2,0,sub[...,3])
            items.append(sub)
    return items
if __name__=='__main__':
    import sys,json
    A=np.array(Image.open(sys.argv[1]).convert('RGBA')); m=ndimage.binary_opening(A[...,3]>60,iterations=1)
    print([(b[0],b[1]) for b in runs(m.sum(1)>2) if b[1]-b[0]>=40])

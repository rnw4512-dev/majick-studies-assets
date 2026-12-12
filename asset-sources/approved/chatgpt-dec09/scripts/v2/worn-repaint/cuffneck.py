import numpy as np
from scipy import ndimage
from cover import B, ARM, TLi, TRi, H, W
YY,XX=np.mgrid[0:H,0:W]
LUM=lambda A: A[...,:3].astype(float)@[.3,.59,.11]

def neck(A):
    """Collar hugs the neck: no fabric in the air beside the neck, top edge a soft U below the chin."""
    A=A.copy(); op=A[...,3]>20
    DIST=ndimage.distance_transform_edt(~B)
    r=4+0.06*np.clip(YY-220,0,None)**2
    keep=np.clip(r-DIST+0.5,0,1); keep[YY<186]=1; keep[YY>=262]=1
    ytop=202+6*np.clip(1-((XX-211)/17.0)**2,0,1)
    topk=np.clip(YY+1-ytop,0,1); topk[(YY<186)|(np.abs(XX-211)>=40)]=1
    f=np.minimum(keep,topk)
    cut=op&(f<1)
    if cut.sum()<15: return A,0
    cols=(op&(topk<1)).any(axis=0)[None,:]
    A[...,3]=(A[...,3]*f).astype(np.uint8)
    band=(YY>=ytop+1)&(YY<ytop+2.5)&(A[...,3]>100)&(np.abs(XX-211)<26)&cols
    A[band,:3]=(A[band,:3]*0.72).astype(np.uint8)
    hi=(YY>=ytop+2.5)&(YY<ytop+3.5)&(A[...,3]>100)&(np.abs(XX-211)<26)&cols
    A[hi,:3]=np.clip(A[hi,:3]*1.12,0,255).astype(np.uint8)
    return A,int(cut.sum())

def _seg(row,xc):
    xs=np.where(row)[0]
    if not len(xs): return None
    for s in np.split(xs,np.where(np.diff(xs)>1)[0]+1):
        if s[0]-2<=xc<=s[-1]+2: return s[0],s[-1]
    return None

def cuffs(A,Y0=380,YT=398,HEM=428,DEP=4,IN=4,OUT=6):
    A=A.copy(); n=0
    for side in (0,1):
        armside=ARM&((XX<211) if side==0 else (XX>211))
        aL=np.full(H,np.nan); aR=np.full(H,np.nan)
        for y in range(Y0,445):
            xs=np.where(armside[y])[0]
            if len(xs): aL[y],aR[y]=xs.min(),xs.max()
        if np.isnan(aL[Y0:433]).any(): continue
        op=A[...,3]>128
        cov=(op[418:430]&armside[418:430]).sum()/max(1,armside[418:430].sum())
        if cov<.6: continue
        below=(op[438:448]&ndimage.binary_dilation(armside,iterations=6)[438:448]).sum()/max(1,armside[438:448].sum())
        if below>.35: continue
        cx=(aL+aR)/2
        L=np.full(H,np.nan); R=np.full(H,np.nan)
        for y in range(Y0,433):
            s_=_seg(op[y],int(cx[y]))
            if s_: L[y],R[y]=s_
        ys=np.arange(Y0,433); ok=~np.isnan(L[ys])
        if ok.sum()<len(ys)-6: continue
        L[ys]=np.interp(ys,ys[ok],L[ys][ok]); R[ys]=np.interp(ys,ys[ok],R[ys][ok])
        # tube limits: inner side hugs the forearm, outer side may flare a little
        if side==0: inner_lim=aR+IN; outer_lim=aL-OUT
        else: inner_lim=aL-IN; outer_lim=aR+OUT
        t=np.clip((ys-Y0)/(YT-Y0),0,1)
        if side==0:
            Rt=np.minimum(R[ys],inner_lim[ys]); Lt=np.maximum(L[ys],outer_lim[ys])
            R2=R[ys]*(1-t)+Rt*t; L2=L[ys]*(1-t)+Lt*t
        else:
            Lt=np.maximum(L[ys],inner_lim[ys]); Rt=np.minimum(R[ys],outer_lim[ys])
            L2=L[ys]*(1-t)+Lt*t; R2=R[ys]*(1-t)+Rt*t
        # make sure the tube covers the arm itself
        L2=np.minimum(L2,aL[ys]-1); R2=np.maximum(R2,aR[ys]+1)
        L2=ndimage.uniform_filter1d(ndimage.median_filter(L2,7),7); R2=ndimage.uniform_filter1d(ndimage.median_filter(R2,7),7)
        # flat (old filled) rows -> rebuild from cuff texture above
        lum=LUM(A)
        def st(y): r=lum[y,int(L2[y-Y0]):int(R2[y-Y0])+1]; return r.std() if len(r)>3 else 99
        rs=np.median([st(y) for y in range(Y0,398)])
        yg=433
        for y in range(404,433):
            if st(y)<rs*0.45 and st(min(432,y+2))<rs*0.6: yg=y; break
        if yg<433:
            for y in range(yg,433):
                src=yg-1-((y-yg)%10); a,b=int(L2[y-Y0])-1,int(R2[y-Y0])+2
                A[y,a:b,:3]=A[src,a:b,:3]
        core=ndimage.binary_erosion(A[...,3]>170,iterations=2)
        _,(iy,ix)=ndimage.distance_transform_edt(~core,return_indices=True)
        xc=(L2[-5:].mean()+R2[-5:].mean())/2; hw=max(4,(R2[-5:].mean()-L2[-5:].mean())/2)
        lim_lo=0 if side==0 else int(TRi[Y0:445].min())+2
        lim_hi=int(TLi[Y0:445].max())-2 if side==1 else int(TLi[Y0:445].min())-2
        if side==1: lim_hi=W
        for y in range(Y0,442):
            k=min(y-Y0,len(L2)-1); l=L2[k]; r=R2[k]
            # columns this arm owns on this row: from the image edge up to the torso gap
            if side==0: xa,xb=0,int(min(TLi[y]-2, r+9))
            else: xa,xb=int(max(TRi[y]+2, l-9)),W
            for x in range(max(xa,int(l)-10),min(xb,int(r)+11)):
                cl=np.clip(x+0.5-l,0,1); cr=np.clip(r+0.5-x,0,1); cx_=min(cl,cr)
                u=(x+0.5-xc)/hw; yh=HEM+DEP*max(0.0,1-u*u); d=yh-y
                cv=min(cx_,np.clip(d,0,1)) if y>=YT or cx_<1 else cx_
                if y<YT and cx_==0 and A[y,x,3]>0 and y<YT-6: continue  # above the tube zone keep art
                if cv>0 and A[y,x,3]<170: A[y,x,:3]=A[iy[y,x],ix[y,x],:3]
                A[y,x,3]=int(round(cv*255)); n+=1
                if cv>0.5 and 0<=d<1.8: A[y,x,:3]=(A[y,x,:3]*0.68).astype(np.uint8)
                elif cv>0.5 and 1.8<=d<2.8: A[y,x,:3]=np.clip(A[y,x,:3]*1.15,0,255).astype(np.uint8)
                if cv==0 and B[y,x] and 0<-d<=4 and cx_>0:
                    A[y,x,:3]=(12,8,10); A[y,x,3]=int(80*(1-(-d)/4.0))
    return A,n

def outer_edge(A,y0=236,y1=433):
    """Smooth the outer silhouette of each sleeve (removes stair steps at shoulders and sleeves)."""
    A=A.copy(); n=0
    core=ndimage.binary_erosion(A[...,3]>170,iterations=2)
    _,(iy,ix)=ndimage.distance_transform_edt(~core,return_indices=True)
    for side in (0,1):
        E=np.full(H,np.nan)
        for y in range(y0,y1):
            xs=np.where(A[y,:,3]>128)[0]
            if not len(xs): continue
            x=xs.min() if side==0 else xs.max()
            if (side==0 and x<TLi[y]) or (side==1 and x>TRi[y]): E[y]=x
        ys=np.arange(y0,y1); ok=~np.isnan(E[ys])
        if ok.sum()<(y1-y0)*.8: continue
        e=np.interp(ys,ys[ok],E[ys][ok])
        es=ndimage.uniform_filter1d(ndimage.median_filter(e,9),9)
        for k,y in enumerate(ys):
            if not ok[k]: continue
            if abs(es[k]-e[k])>5: continue
            s=es[k]
            lo=int(min(s,e[k]))-2; hi=int(max(s,e[k]))+3
            for x in range(max(0,lo),min(W,hi)):
                c=np.clip(x+0.5-s,0,1) if side==0 else np.clip(s+0.5-x,0,1)
                if c>0 and A[y,x,3]<170: A[y,x,:3]=A[iy[y,x],ix[y,x],:3]
                if A[y,x,3]>0 or c>0: A[y,x,3]=int(round(c*255)) if (c<1 or A[y,x,3]<170) else A[y,x,3]; n+=1
    return A,n

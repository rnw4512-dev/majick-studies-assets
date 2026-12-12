import sys; sys.argv=['x']; exec(open('/tmp/rs/rs.py').read().split('res={}')[0])
import cv2
YY=np.arange(H,dtype=np.float32)
def slim(A,s,y0=200,y1=430,y2=530):
    k=np.ones(H,np.float32); k[y0:y1]=s; r=np.clip((YY-235)/30.0,0,1); k=np.where(YY<265,1+(s-1)*r,k); t=np.clip((YY-y1)/(y2-y1),0,1); k=np.where((YY>=y1)&(YY<y2),s+(1-s)*t,k)
    mx=np.tile(np.arange(W,dtype=np.float32),(H,1)); my=np.tile(YY[:,None],(1,W))
    mapx=(CX+(mx-CX)/k[:,None]).astype(np.float32)
    Q=A.astype(np.float32); Q[...,:3]*=Q[...,3:4]/255.0
    R=cv2.remap(Q,mapx,my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0))
    a=R[...,3:4]; R[...,:3]=np.where(a>0.5,R[...,:3]*255.0/np.maximum(a,1e-3),0)
    return np.clip(R,0,255)
cat=json.load(open(APP+'src/core/avatar-catalog.json'))['categories']
out={}
for c in ('top','dress','outerwear'):
    for it in cat[c]:
        if it['id'].startswith('vest'): continue
        A=np.array(Image.open(P+c+'/'+it['id']+'.webp').convert('RGBA')); cov0,ex0=metr(A); best=(cov0-1.2*ex0,1.0,cov0,ex0)
        for s in np.arange(.80,1.0,.02):
            cv,ex=metr(slim(A,s)); sc=cv-1.2*ex
            if cv>=cov0-0.03 and sc>best[0]: best=(sc,round(float(s),2),cv,ex)
        if best[1]<=0.96 and ex0-best[3]>=0.015: out[it['id']]=(c,best[1],round(ex0,3),round(best[3],3))
json.dump(out,open('/tmp/rs/slim.json','w'),indent=1)
for k,v in out.items(): print(k,v)
print(len(out))

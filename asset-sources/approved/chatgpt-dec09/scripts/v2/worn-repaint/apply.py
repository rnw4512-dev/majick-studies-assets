import sys,json,os; sys.argv=['x']; exec(open('/tmp/rs/slim.py').read().split('cat=json.load')[0])
sys.path.insert(0,'/tmp/fix4'); src=open('/tmp/fix4/fix.py').read(); exec('def arm_cover'+src.split('def arm_cover')[1].split('def under_mask')[0])
ARM=np.zeros_like(B)
for y in range(236,500):
    xs=np.where(B[y])[0]
    if not len(xs): continue
    for sg in np.split(xs,np.where(np.diff(xs)>1)[0]+1):
        c=(sg[0]+sg[-1])/2
        if y<298:
            for x in sg:
                if x<160 or x>262: ARM[y,x]=True
        elif c<160 or c>262: ARM[y,sg[0]:sg[-1]+1]=True
os.makedirs('/tmp/rs/out',exist_ok=True)
for iid,(c,s,_,_) in json.load(open('/tmp/rs/slim.json')).items():
    A=slim(np.array(Image.open(P+c+'/'+iid+'.webp').convert('RGBA')),s).astype(float)
    Image.fromarray(np.clip(A,0,255).astype(np.uint8)).save(f'/tmp/rs/out/{c}__{iid}.png')

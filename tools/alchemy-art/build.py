import sys,importlib,os
sys.path.insert(0,'.')
for mod,var,folder in [('plants','PLANTS','plants'),('mushrooms','MUSHROOMS','mushrooms'),('crystals','CRYSTALS','crystals'),('bottles','BOTTLES','bottles')]:
    if not os.path.exists(mod+'.py'):continue
    m=importlib.import_module(mod); os.makedirs(folder, exist_ok=True)
    for name,fn in getattr(m,var).items():
        open(f'{folder}/{name}.svg','w').write(fn())
    print(mod,len(getattr(m,var)))

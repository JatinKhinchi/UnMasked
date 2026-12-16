import sys,importlib,time,traceback
from PIL import Image, ImageDraw
mod=importlib.import_module(sys.argv[1]); lo,hi=int(sys.argv[2]),int(sys.argv[3]); out=sys.argv[4]
ims=[];names=[]
for i in range(lo,hi+1):
    n='S%03d'%i
    f=mod.SC.get(n)
    if not f: print('missing',n); continue
    try:
        t0=time.time(); st=f(); im=st.frame(2.0,2.0).convert('RGB').resize((640,360)); ims.append(im); names.append(n)
        d=time.time()-t0
        if d>3: print(n,'slow',round(d,1))
    except Exception as e:
        print('ERR',n,repr(e)); traceback.print_exc(limit=3)
        im=Image.new('RGB',(640,360),(120,0,0)); ims.append(im); names.append(n)
cols=3; 
per=9
for k in range(0,len(ims),per):
    chunk=ims[k:k+per]; rows=(len(chunk)+cols-1)//cols
    sh=Image.new('RGB',(640*cols,360*rows))
    for j,im in enumerate(chunk):
        d=ImageDraw.Draw(im); d.text((8,6),names[k+j],fill=(255,255,0)); sh.paste(im,((j%cols)*640,(j//cols)*360))
    sh.save(f'{out}_{k//per}.png')
print('done',len(ims))

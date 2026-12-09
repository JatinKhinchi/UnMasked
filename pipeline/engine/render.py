import sys, subprocess, time
from env_build import *
from captions import Captions
a,b=int(sys.argv[1]),int(sys.argv[2]); out=sys.argv[3]
env=build_env(); rain=RainFX(); shots=build_shots(env,rain); caps=Captions(); vig=film_vignette(0.55)
DISS=[2.15,3.95,11.70,24.85,29.40]; DUR=0.2
def shot_at(tg):
    for i,(s,e,n,fn) in enumerate(shots):
        if s<=tg<e or (i==len(shots)-1 and tg>=s): return i
def render(tg):
    i=shot_at(tg); s,e,n,fn=shots[i]
    fr=fn(tg-s,tg)
    for c in DISS:
        if c-DUR/2<=tg<c+DUR/2 and s<=c<=e+0.001 or (c-DUR/2<=tg<c+DUR/2 and abs(s-c)<1e-6):
            j=[k for k,x in enumerate(shots) if abs(x[0]-c)<1e-6]
            if j and j[0]>0:
                p=shots[j[0]-1]; nx=shots[j[0]]
                f1=p[3](tg-p[0],tg); f2=nx[3](tg-nx[0],tg)
                fr=Image.blend(f1,f2,smooth((tg-(c-DUR/2))/DUR))
            break
    fr.alpha_composite(vig)
    caps.apply(fr,tg)
    return fr.convert('RGB')
cmd=['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-vf','noise=alls=6:allf=t','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p',out]
p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
t0=time.time()
for n in range(a,b):
    p.stdin.write(render(n/30.0).tobytes())
    if (n-a)%30==0: print(n,round(time.time()-t0,1),flush=True)
p.stdin.close(); p.wait(); print('done',a,b,round(time.time()-t0,1))

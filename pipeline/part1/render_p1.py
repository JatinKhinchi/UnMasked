import sys, subprocess, time
sys.path.insert(0,'pipeline/engine'); sys.path.insert(0,'pipeline/part1')
from shots_p1 import *
from captions import Captions
from caps_p1 import PHR1
a,b,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
env=dict(sky=sky_storm()); rain=RainFX(); caps=Captions(PHR1); vig=film_vignette(0.5)
SH=[(30.87,33.98,make_n1(env,rain)),(33.98,34.70,make_bus(env,rain)),(34.70,35.62,make_tonga(env,rain)),(35.62,37.35,make_feet(env,rain)),
    (37.35,42.03,make_wide(env,rain)),(42.03,47.52,make_mtn(env,rain)),(47.52,54.68,make_map(env,rain)),(54.68,62.78,make_photos(env,rain)),(62.78,68.86,make_rewind(env,rain))]
DISS=[37.35,42.03,47.52]; DUR=0.2
def idx(tg):
    for i,(s,e,fn) in enumerate(SH):
        if s<=tg<e: return i
    return len(SH)-1
def render(tg):
    i=idx(tg); s,e,fn=SH[i]; fr=fn(tg-s,tg)
    for c in DISS:
        if c-DUR/2<=tg<c+DUR/2:
            j=[k for k,x in enumerate(SH) if abs(x[0]-c)<1e-6][0]
            f1=SH[j-1][2](tg-SH[j-1][0],tg); f2=SH[j][2](tg-SH[j][0],tg)
            fr=Image.blend(f1,f2,smooth((tg-(c-DUR/2))/DUR)); break
    fr.alpha_composite(vig); caps.apply(fr,tg); return fr.convert('RGB')
cmd=['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-vf','noise=alls=6:allf=t','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',out]
p=subprocess.Popen(cmd,stdin=subprocess.PIPE); t0=time.time()
for n in range(a,b):
    p.stdin.write(render(n/30.0).tobytes())
    if (n-a)%40==0: print(n,round(time.time()-t0,1),flush=True)
p.stdin.close(); p.wait(); print('done',a,b,round(time.time()-t0,1))

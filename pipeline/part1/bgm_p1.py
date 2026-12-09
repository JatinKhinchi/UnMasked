# Original synthesized cinematic score (D phrygian, 90 BPM) – tense, rising, with a plaintive reed motif
import numpy as np
from scipy.signal import butter, sosfilt
import os
SR=int(os.environ.get('SR','48000')); DUR=float(os.environ.get('END_TIME','68.85')); N=int(SR*DUR); rng=np.random.RandomState(11)
t=np.arange(N)/SR
def lp(x,f,o=2): return sosfilt(butter(o,f,'lowpass',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'highpass',fs=SR,output='sos'),x)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'bandpass',fs=SR,output='sos'),x)
def hz(m): return 440*2**((m-69)/12)
out=np.zeros((2,N),np.float32)
def put(t0,x,g=1.0,pan=0.0):
    i=int(t0*SR)
    if i>=N: return
    x=x[:N-i]; out[0,i:i+len(x)]+=x*g*(1-max(0,pan)); out[1,i:i+len(x)]+=x*g*(1+min(0,pan))
def saw(f,n,det=0.0):
    ph=(np.arange(n)/SR*f*(1+det))%1.0; return 2*ph-1
# --- intensity curve (builds: quiet intro -> rain -> crawl -> final push)
inten=np.interp(t,[0,5.5,9.7,16.3,18.2,24.9,29.9,36,47,53,62,68.85,75,81,90,97.65],[0.30,0.45,0.60,0.85,0.75,0.95,1.0,0.8,0.9,1.0,0.8,0.5,0.7,1.0,0.9,0.8])
import json
_TAG={'rain':0.85,'explosion':1.0,'steps':0.8,'engine':0.8,'crowd':0.75,'fire':0.9,'hoof':0.7,'tick':0.5,'scrape':0.7,'paper':0.5,'wind':0.6,'radio':0.6}
_TL=json.load(open('timeline.json')) if os.path.exists('timeline.json') else None
if _TL:
    _pts=[(c['t0'],_TAG.get(c['sfx'],0.6)) for c in _TL['chunks'] if c['t0']>=97.7]
    if _pts:
        _tt=np.array([97.7]+[p[0]+2.0 for p in _pts]+[DUR]); _vv=np.array([0.8]+[p[1] for p in _pts]+[0.4])
        inten=np.where(t>97.7,np.interp(t,_tt,_vv),inten)
def inten_at(x): return float(np.interp(x,t[::int(SR/2)],inten[::int(SR/2)]))
# --- sub drone D1 + fifth
d1=np.sin(2*np.pi*hz(38)*t)*0.8+np.sin(2*np.pi*hz(45)*t)*0.25
d1*=np.interp(t,[0,3,30.85],[0.0,0.8,1.0])*(0.7+0.3*np.sin(2*np.pi*0.09*t))
out+= (d1*0.30*inten).astype(np.float32)
# --- string-like pad chords (slow attack), progression Dm - Bb - Gm - A(sus/maj)
BAR=4*60/90.0
_pr=[[50,53,57],[46,50,53],[43,46,50],[45,49,52]]
chords=[(i,_pr[i%4]) for i in range(int(DUR/BAR)+1)]
for bi,notes in chords:
    t0=bi*BAR
    if t0>=DUR: break
    n=int(min(BAR+1.2,DUR-t0+0.5)*SR)
    pad=np.zeros(n)
    for m in notes+[notes[0]+12]:
        for det in (-0.004,0.0,0.004):
            pad+=saw(hz(m),n,det)
    pad=lp(pad,1700)*0.05
    tt=np.arange(n)/SR
    e=np.minimum(1,tt/1.3)*np.minimum(1,np.maximum(0,(BAR+1.2-tt)/1.2))
    put(t0,pad*e*np.interp(t0,[0,30,68],[0.55,1.0,1.0]),1.0,0.0)
# --- plaintive reed motif (sine + odd harmonics, vibrato, breath)
def reed(t0,m,d,g=1.0,pan=0.0):
    n=int(d*SR); tt=np.arange(n)/SR; f=hz(m)*(1+0.007*np.sin(2*np.pi*5.2*tt)*np.minimum(1,tt/0.5))
    ph=2*np.pi*np.cumsum(f)/SR
    x=np.sin(ph)+0.5*np.sin(3*ph)+0.25*np.sin(5*ph)+0.12*np.sin(7*ph)
    x=lp(x,2600)+0.06*bp(rng.randn(n),1200,3500)
    e=np.minimum(1,tt/0.12)*np.minimum(1,(d-tt)/0.35)
    put(t0,x*e*0.11*g,1.0,pan)
motif=[(69,1.1),(70,0.8),(69,0.7),(67,1.4),(65,0.8),(64,2.2)]  # A Bb A G F E
tt0=12.0
for m,d in motif: reed(tt0,m,d+0.15,0.8,0.2); tt0+=d
motif2=[(74,1.0),(75,0.6),(74,0.6),(72,0.7),(70,0.7),(69,0.9),(67,1.0),(69,2.0)]
tt0=24.9
for m,d in motif2: reed(tt0,m,d+0.15,0.9,-0.2); tt0+=d
tt0=42.2
for m,d in [(74,1.1),(77,0.9),(75,0.8),(74,1.2),(72,0.9),(70,1.8)]: reed(tt0,m,d+0.15,0.85,0.25); tt0+=d
tt0=55.0
for m,d in [(69,1.4),(67,1.0),(65,1.2),(64,1.6),(62,2.6)]: reed(tt0,m,d+0.2,0.8,-0.1); tt0+=d
def mute(tb): return (54.7<=tb<=62.7) or (tb>98 and inten_at(tb)<0.62)
if _TL:
    _tr=0; _t=108.0
    while _t<DUR-14:
        _m=[(69,1.4),(67,1.0),(65,1.2),(64,1.6),(62,2.6)] if _tr%2==0 else [(74,1.1),(77,0.9),(75,0.8),(74,1.2),(72,0.9),(70,1.8)]
        _x=_t
        for m_,d_ in _m: reed(_x,m_,d_+0.2,0.8,(-0.2 if _tr%2 else 0.2)); _x+=d_
        _t+=52; _tr+=1
# --- percussion
def kick(t0,g=1.0):
    n=int(0.45*SR); tt=np.arange(n)/SR; f=48+90*np.exp(-tt/0.05)
    x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt/0.16)+0.25*hp(rng.randn(n),2500)*np.exp(-tt/0.006)
    put(t0,x,0.55*g)
def taiko(t0,g=1.0):
    n=int(0.9*SR); tt=np.arange(n)/SR; f=70+60*np.exp(-tt/0.08)
    x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt/0.32)+0.35*lp(rng.randn(n),900)*np.exp(-tt/0.05)
    put(t0,x,0.7*g,0.0)
def tick(t0,g=0.5):
    n=int(0.05*SR); put(t0,bp(rng.randn(n),3000,9000)*np.exp(-np.arange(n)/SR/0.012),0.18*g,rng.uniform(-.5,.5))
beat=60/90.0
# heartbeat pulse from first rain drops, firm pulse from 9.7, driving from 16.4
tb=7.7
while tb<DUR-0.3:
    if mute(tb): tb+=beat; continue
    if tb<9.7: kick(tb,0.35 if int(round((tb-7.7)/beat))%2==0 else 0.0)
    elif tb<16.3: kick(tb,0.55); 
    else:
        kick(tb,0.75)
    tb+=beat*(2 if tb<9.7 else 1)
for tb in np.arange(9.7+beat/2,DUR-0.3,beat):
    if mute(tb): continue
    if tb>=16.3: tick(tb,0.7)
    elif tb>=11.7: tick(tb,0.35)
# low plucked ostinato D-A-F-A (muted) from 11.7
def pluck(t0,m,g=1.0):
    n=int(0.5*SR); tt=np.arange(n)/SR; x=lp(saw(hz(m),n),900)*np.exp(-tt/0.16)
    put(t0,x,0.08*g,0.0)
pat=[38+12,45+12,41+12,45+12]
k=0; tb=11.7
while tb<DUR-0.3:
    if mute(tb): tb+=beat/2; k+=1; continue
    pluck(tb,pat[k%4],0.6 if tb<16.3 else 1.0); k+=1; tb+=beat/2
# impacts and risers
def boom(t0,g=1.0,d=2.4):
    n=int(d*SR); tt=np.arange(n)/SR; x=np.sin(2*np.pi*np.cumsum(38+70*np.exp(-tt/0.18))/SR)*np.exp(-tt/0.8)+0.4*lp(rng.randn(n),400)*np.exp(-tt/0.5)
    put(t0,x,0.9*g)
boom(6.05,1.0); boom(16.35,0.8); boom(18.52,0.9,1.8); boom(29.95,1.1,1.2)
def riser(t0,d,g=1.0):
    n=int(d*SR); x=rng.randn(n); sw=np.linspace(0,1,n)
    y=np.zeros(n); 
    for a,b in [(0,.25),(.25,.5),(.5,.75),(.75,1)]:
        i0,i1=int(a*n),int(b*n); y[i0:i1]=bp(x[i0:i1],400+3500*b*b,900+5000*b*b,2)
    put(t0,y*sw**2.2,0.12*g)
riser(14.9,1.45,0.9); riser(23.0,1.9,1.0); riser(27.6,2.3,1.2); riser(50.4,2.7,1.2); boom(53.1,1.0,2.2); riser(62.3,4.2,1.1); boom(66.9,1.0,1.8); riser(77.0,3.4,1.1); boom(80.5,1.0,2.4); riser(93.3,2.3,1.1); boom(95.7,0.9,1.8)
# glassy high shimmer in the finale for emotional lift
for i,m in enumerate([81,84,86,88]):
    n=int(1.4*SR); tt=np.arange(n)/SR; x=np.sin(2*np.pi*hz(m)*tt)*np.exp(-tt/0.7); put(28.6+i*0.28,x,0.022,(-1)**i*0.4)
# master: keep clear of the voice band (gentle low-mid scoop), normalise to a low level and fade out
for ch in range(2): out[ch]=sosfilt(butter(2,[700,2200],'bandstop',fs=SR,output='sos'),out[ch])
out*=np.linspace(0,1,int(0.0001*SR)+1)[-1]
out[:, :int(1.2*SR)]*=np.linspace(0,1,int(1.2*SR))
out[:, -int(0.9*SR):]*=np.linspace(1,0,int(0.9*SR))
rms=np.sqrt(np.mean(out[:, :int(28*SR)]**2)); target=0.0105
out*=target/rms
np.save('bgm_p1.npy',out); print('bgm rms',np.sqrt(np.mean(out**2)),'peak',np.abs(out).max())

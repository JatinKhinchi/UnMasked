import numpy as np, subprocess, wave
from scipy.signal import butter, sosfilt
import os
SR=int(os.environ.get('SR','48000')); DUR=float(os.environ.get('END_TIME','68.85')); N=int(SR*DUR)
rng=np.random.RandomState(5)
def bp(x,lo,hi,o=3): return sosfilt(butter(o,[lo,hi],'bandpass',fs=SR,output='sos'),x)
def lp(x,f,o=3): return sosfilt(butter(o,f,'lowpass',fs=SR,output='sos'),x)
def hp(x,f,o=3): return sosfilt(butter(o,f,'highpass',fs=SR,output='sos'),x)
def add(buf,t,x,g=1.0,pan=0.0):
    i=int(t*SR); 
    if i>=N: return
    x=x[:N-i]; buf[0,i:i+len(x)]+=x*g*(1-max(0,pan)); buf[1,i:i+len(x)]+=x*g*(1+min(0,pan))
mix=np.zeros((2,N),np.float32)
def noise(d): return rng.randn(int(d*SR))
def env_exp(n,att,dec):
    t=np.arange(n)/SR; a=np.minimum(1,t/max(att,1e-4)); return a*np.exp(-t/dec)
# wind bed (non-tonal, slowly modulated)
t=np.arange(N)/SR
for ch in range(2):
    w=bp(rng.randn(N),120,900,2)*(0.5+0.5*np.sin(2*np.pi*0.11*t+ch))*0.5+bp(rng.randn(N),300,1400,2)*0.12
    mix[ch]+=w*0.055
# thunder
def thunder(t0,amp,dur=3.0,crack=False):
    n=int(dur*SR); x=lp(rng.randn(n),160,3)*env_exp(n,0.15,dur/3.2)
    x+=lp(rng.randn(n),420,2)*env_exp(n,0.05,dur/6)*0.4
    # rumble modulation
    x*=0.6+0.4*np.sin(2*np.pi*(5+3*rng.rand())*np.arange(n)/SR)
    if crack:
        c=hp(rng.randn(int(0.5*SR)),900,2)*env_exp(int(0.5*SR),0.002,0.07)
        x[:len(c)]+=c*1.6
    x/=np.abs(x).max()+1e-6
    add(mix,t0,x,amp,pan=rng.uniform(-.5,.5))
for tt,a,d,c in [(1.9,0.28,3.2,False),(5.4,0.2,2.4,False),(6.07,0.55,3.6,True),(8.2,0.2,2.6,False),(13.3,0.26,3.0,False),(15.6,0.2,2.6,False),
                 (17.45,0.38,2.6,True),(18.7,0.4,2.4,True),(21.3,0.22,2.4,False),(24.0,0.2,2.0,False),(24.4,0.3,1.8,True),(30.15,0.3,0.7,True),(31.8,0.3,2.4,True),(34.6,0.22,2.4,False)]:
    thunder(tt,a,d,c)
# rain: sparse first drops then bed
def drop(t0,g):
    n=int(0.06*SR); x=bp(rng.randn(n),1800,7000,2)*env_exp(n,0.001,0.012); add(mix,t0,x/np.abs(x).max(),g,rng.uniform(-.7,.7))
for tt in [7.80,8.12,8.38,8.66,8.88,9.05,9.22,9.38,9.5,9.6,9.68]: drop(tt,0.05)
for tt in np.arange(7.6,9.7,0.07): 
    if rng.rand()<0.3: drop(tt,0.018)
T=N
for ch in range(2):
    r=bp(rng.randn(N),1800,9000,2)+0.5*hp(rng.randn(N),5000,2)
    lvl=np.interp(t,[0,7.6,9.7,13.5,34.0,35.2,100],[0,0,0.35,1,1,0,0])
    mix[ch]+=r*lvl*0.05
# clock ticks
def tick(t0,g,low=False):
    n=int(0.08*SR); x=bp(rng.randn(n),1500,4500,2)*env_exp(n,0.0005,0.006)
    th=np.sin(2*np.pi*(150 if not low else 90)*np.arange(n)/SR)*env_exp(n,0.001,0.015)
    x=x/np.abs(x).max()*0.7+th*0.5; add(mix,t0,x,g)
for tt in [2.30,2.80,3.30]: tick(tt,0.10)
tick(3.54,0.22,True)
# lights going out: soft relay clicks
for tt in [9.95,10.25,10.5,10.8,11.1,11.4]: tick(tt,0.07,True)
# crawl: cloth/gravel scrape bursts
for i in range(3):
    for k in range(7):
        t0=16.45+i*0.12+k*0.27; n=int(0.22*SR)
        x=bp(rng.randn(n),250,2600,2)*env_exp(n,0.04,0.09); add(mix,t0,x/np.abs(x).max(),0.07,pan=-0.3+0.3*i)
# cloth rustle
for tt,d in [(18.3,0.35),(19.7,0.3)]:
    n=int(d*SR); x=bp(rng.randn(n),400,3500,2)*env_exp(n,0.08,0.12); add(mix,tt,x/np.abs(x).max(),0.06)
# drips on palms
for tt in [21.92+i*0.125 for i in range(16)]:
    n=int(0.12*SR); f=rng.uniform(900,1700); x=np.sin(2*np.pi*f*np.arange(n)/SR)*env_exp(n,0.001,0.018)+0.4*bp(rng.randn(n),2000,6000,2)*env_exp(n,0.0005,0.006)
    add(mix,tt+0.2,x,0.05,rng.uniform(-.6,.6))
# knife: slide + clink
n=int(0.35*SR); add(mix,25.18,bp(rng.randn(n),500,3000,2)*env_exp(n,0.1,0.1)/3,0.1)
n=int(0.6*SR); tt_=np.arange(n)/SR
x=(np.sin(2*np.pi*3150*tt_)+0.6*np.sin(2*np.pi*5380*tt_)+0.3*np.sin(2*np.pi*7900*tt_))*env_exp(n,0.0005,0.12); add(mix,24.98,x/np.abs(x).max(),0.07)
# fork scraping stone: alternating strokes + crumble ticks
for k in range(5):
    t0=26.1+k*0.35; n=int(0.30*SR)
    x=bp(rng.randn(n),900,5200,2)*env_exp(n,0.03,0.12); x*=0.6+0.4*np.sin(2*np.pi*40*np.arange(n)/SR); add(mix,t0,x/np.abs(x).max(),0.09)
for tt in np.arange(26.15,27.8,0.09):
    n=int(0.02*SR); add(mix,tt+rng.uniform(0,.05),bp(rng.randn(n),2500,8000,2)*env_exp(n,0.0003,0.004),0.05)
# compass: needle settling ticks + slosh
for k,tt in enumerate(np.cumsum([0.0,0.12,0.15,0.2,0.27,0.35,0.45])+27.95):
    tick(tt,0.035)
n=int(0.5*SR); add(mix,27.9,lp(rng.randn(n),700,2)*env_exp(n,0.1,0.18)/3,0.08)
# soft whooshes on two moves
for tt,d in [(11.62,0.5),(29.30,0.45)]:
    n=int(d*SR); x=bp(rng.randn(n),300,2500,2)*np.sin(np.pi*np.arange(n)/n)**2; add(mix,tt,x/np.abs(x).max(),0.05)
# ---------------- new SFX for 30.87-68.85
for k in range(14):  # three walkers on wet road
    for off in (0.0,0.17,0.33):
        tt=30.95+k*0.5+off
        if tt<33.9: n_=int(0.12*SR); add(mix,tt,bp(rng.randn(n_),300,2600,2)*env_exp(n_,0.004,0.03)/3,0.09,rng.uniform(-.4,.4))
n_=int(0.9*SR); eng=lp(rng.randn(n_),160,2)*np.sin(np.pi*np.arange(n_)/n_)**1.5; add(mix,33.95,eng/np.abs(eng).max(),0.30)
n_=int(0.8*SR); add(mix,33.95,bp(rng.randn(n_),1800,6000,2)*np.sin(np.pi*np.arange(n_)/n_)**2/3,0.07)
for k in range(8):
    for dt,g in ((0,1.0),(0.055,0.7)):
        tt=34.72+k*0.115+dt; n_=int(0.07*SR); kn=bp(rng.randn(n_),500,1800,2)*env_exp(n_,0.0008,0.012)+0.5*np.sin(2*np.pi*190*np.arange(n_)/SR)*env_exp(n_,0.001,0.02)
        add(mix,tt,kn/np.abs(kn).max(),0.09*g)
for k in range(8):
    tt=35.64+k*0.21; n_=int(0.1*SR); add(mix,tt,bp(rng.randn(n_),500,4200,2)*env_exp(n_,0.004,0.035)/3,0.08,(-1)**k*0.3)
for a_,b_,g_ in ((37.35,42.0,0.05),(42.0,47.5,0.075)):
    n_=int((b_-a_)*SR); w_=bp(rng.randn(n_),200,1400,2)*(0.5+0.5*np.sin(2*np.pi*0.3*np.arange(n_)/SR)); add(mix,a_,w_/np.abs(w_).max()*np.sin(np.pi*np.arange(n_)/n_)**0.5,g_)
n_=int(0.7*SR); add(mix,47.55,bp(rng.randn(n_),800,5000,2)*np.sin(np.pi*np.arange(n_)/n_)**2/3,0.10)
for a_,b_ in ((47.6,49.2),(49.4,50.5)):
    n_=int((b_-a_)*SR); sc_=bp(rng.randn(n_),2200,7500,2)*(0.6+0.4*np.sin(2*np.pi*14*np.arange(n_)/SR)); add(mix,a_,sc_/np.abs(sc_).max()*0.5,0.07)
n_=int(1.3*SR); add(mix,51.7,lp(rng.randn(n_),1400,2)*np.sin(np.pi*np.arange(n_)/n_)/3,0.08)
n_=int(0.6*SR); sw=bp(rng.randn(n_),300,3500,2)*np.sin(np.pi*np.arange(n_)/n_)**2; add(mix,53.05,sw/np.abs(sw).max(),0.20)
n_=int(0.8*SR); th=np.sin(2*np.pi*np.cumsum(60+90*np.exp(-np.arange(n_)/SR/0.08))/SR)*env_exp(n_,0.001,0.25); add(mix,53.5,th,0.28)
for tt in (54.75,55.4,56.3):
    n_=int(0.25*SR); add(mix,tt,bp(rng.randn(n_),700,4500,2)*env_exp(n_,0.02,0.07)/3,0.08)
n_=int(4.0*SR); dw=bp(rng.randn(n_),400,2800,2)*np.sin(np.pi*np.arange(n_)/n_)**1.5; add(mix,58.4,dw/np.abs(dw).max(),0.05)
for k in range(18):
    tt=65.6+k*(0.075+0.004*k); tick(tt,0.09)
for tt in (66.55,66.82):
    n_=int(0.08*SR); add(mix,tt,bp(rng.randn(n_),900,3500,2)*env_exp(n_,0.0005,0.012)/2,0.22)
n_=int(0.9*SR); th=np.sin(2*np.pi*np.cumsum(55+80*np.exp(-np.arange(n_)/SR/0.07))/SR)*env_exp(n_,0.001,0.22); add(mix,66.95,th,0.32)
n_=int(1.0*SR); add(mix,66.97,lp(rng.randn(n_),1800,2)*env_exp(n_,0.02,0.25)/3,0.07)
# ---------------- batch 2 SFX (67.69-97.65)
for tt in np.arange(67.7,70.6,0.045):
    if rng.rand()<0.55:
        n_=int(0.02*SR); add(mix,tt+rng.uniform(0,.03),bp(rng.randn(n_),1500,6500,2)*env_exp(n_,0.0004,0.006),0.07,rng.uniform(-.6,.6))
n_=int(3.0*SR); add(mix,67.7,lp(rng.randn(n_),420,2)*np.sin(np.pi*np.arange(n_)/n_)**0.8/2,0.10)
n_=int(3.6*SR); add(mix,70.6,bp(rng.randn(n_),150,750,2)*np.sin(np.pi*np.arange(n_)/n_)**0.7/2,0.09)
for tt in np.arange(70.7,74.2,0.11):
    n_=int(0.07*SR); add(mix,tt+rng.uniform(0,.05),bp(rng.randn(n_),300,2600,2)*env_exp(n_,0.004,0.025)/3,0.05,rng.uniform(-.7,.7))
tk=74.35
while tk<78.3:
    tick(tk,0.12,True); tk+=max(0.16,0.55-0.09*(tk-74.35))
n_=int(0.9*SR); add(mix,78.55,bp(rng.randn(n_),900,3500,2)*env_exp(n_,0.0005,0.01)/2,0.2)
for k,(a_,y_) in enumerate([(0.7,0),(1.4,1),(2.2,0),(2.9,1),(3.6,0)]):
    n_=int(1.1*SR); fsw=np.linspace(300,1700,n_//2); fsw=np.concatenate([fsw,fsw[::-1]*0.7])
    w_=bp(rng.randn(n_),250,2400,2)*np.sin(np.pi*np.arange(n_)/n_)**2; add(mix,80.45+a_,w_/np.abs(w_).max(),0.16,-0.6 if y_ else 0.6)
for tt in [81.35,81.8,82.25,82.75,83.15,83.55,84.05,84.55]:
    n_=int(1.8*SR); tt_=np.arange(n_)/SR
    ex=lp(rng.randn(n_),700,2)*np.exp(-tt_/0.55)+np.sin(2*np.pi*np.cumsum(55+80*np.exp(-tt_/0.09))/SR)*np.exp(-tt_/0.5)
    add(mix,tt,ex/np.abs(ex).max(),0.34,rng.uniform(-.5,.5))
for tt in np.arange(80.7,85.6,0.13):
    n_=int(0.03*SR); add(mix,tt+rng.uniform(0,.06),bp(rng.randn(n_),900,5000,2)*env_exp(n_,0.0006,0.008),0.05,rng.uniform(-.8,.8))
for k in range(8):
    n_=int(1.6*SR); tt_=np.arange(n_)/SR
    ex=lp(rng.randn(n_),500,2)*np.exp(-tt_/0.5)+np.sin(2*np.pi*np.cumsum(50+70*np.exp(-tt_/0.1))/SR)*np.exp(-tt_/0.45)
    add(mix,86.40+rng.uniform(0,0.12),ex/np.abs(ex).max(),0.18,(-1)**k*0.5)
n_=int(2.6*SR); add(mix,89.05,bp(rng.randn(n_),1000,4800,2)*(0.7+0.3*rng.randn(n_))/3,0.07)
n_=int(0.5*SR); sw=np.sin(2*np.pi*np.cumsum(np.linspace(700,2100,n_))/SR)*np.sin(np.pi*np.arange(n_)/n_); add(mix,89.1,sw,0.04)
for k,tt in enumerate(np.arange(91.9,95.5,0.42)):
    n_=int(1.0*SR); tt_=np.arange(n_)/SR
    gn=lp(rng.randn(n_),420,2)*np.exp(-tt_/0.3)+np.sin(2*np.pi*np.cumsum(48+50*np.exp(-tt_/0.08))/SR)*np.exp(-tt_/0.25)
    add(mix,tt,gn/np.abs(gn).max(),0.20,0.7 if k%2 else -0.7)
for k in range(14):
    tt=95.82+k*0.12; n_=int(0.12*SR); add(mix,tt,bp(rng.randn(n_),1500,5500,2)*env_exp(n_,0.002,0.03)/2,0.10)
    n_=int(0.1*SR); add(mix,tt+0.09,np.sin(2*np.pi*140*np.arange(n_)/SR)*env_exp(n_,0.001,0.03),0.12)
# ---------------- automatic ambience/effects for the timeline-planned part (after 97.75 s)
import json
if os.path.exists('timeline.json'):
    TL=json.load(open('timeline.json')); CH=[c for c in TL['chunks'] if c['t1']>97.7]
    def mk(tags):
        m=np.zeros(N,np.float32)
        for c in CH:
            if c['sfx'] in tags: m[int(c['t0']*SR):min(N,int(c['t1']*SR))]=1.0
        k=int(SR*0.8); m=np.convolve(m,np.ones(k,np.float32)/k,'same'); return m
    rm=mk({'rain'}); 
    if rm.max()>0:
        r_=bp(rng.standard_normal(N).astype(np.float32),1800,9000,2)*rm; mix[0]+=r_*0.05; mix[1]+=np.roll(r_,777)*0.05
    wm=mk({'wind'}); w_=bp(rng.standard_normal(N).astype(np.float32),150,1100,2)*wm; mix[0]+=w_*0.05; mix[1]+=np.roll(w_,999)*0.05
    cm=mk({'crowd'}); c_=bp(rng.standard_normal(N).astype(np.float32),150,800,2)*cm; mix[0]+=c_*0.07; mix[1]+=np.roll(c_,555)*0.07
    em=mk({'engine'}); e_=lp(rng.standard_normal(N).astype(np.float32),170,2)*em; mix[0]+=e_*0.18; mix[1]+=e_*0.18
    fm=mk({'fire'}); f_=lp(rng.standard_normal(N).astype(np.float32),450,2)*fm; mix[0]+=f_*0.09; mix[1]+=f_*0.09
    rdm=mk({'radio'}); d_=bp(rng.standard_normal(N).astype(np.float32),1000,4800,2)*rdm; mix[0]+=d_*0.05; mix[1]+=d_*0.05
    lastth=97.0
    for c in CH:
        a_,b_,tg_=c['t0'],c['t1'],c['sfx']
        if tg_=='rain' and a_-lastth>7.5 and rng.rand()<0.7: thunder(a_+rng.uniform(0.2,max(0.3,b_-a_-0.5)),rng.uniform(0.15,0.3),2.4,rng.rand()<0.3); lastth=a_
        if tg_=='steps':
            for tt in np.arange(a_,b_,0.46):
                n_=int(0.1*SR); add(mix,tt,bp(rng.standard_normal(n_),400,3800,2)*env_exp(n_,0.004,0.03)/3,0.07,rng.uniform(-.4,.4))
        if tg_=='hoof':
            for tt in np.arange(a_,b_,0.115):
                n_=int(0.07*SR); kn=bp(rng.standard_normal(n_),500,1800,2)*env_exp(n_,0.0008,0.012); add(mix,tt,kn/np.abs(kn).max(),0.07)
        if tg_=='tick':
            for tt in np.arange(a_,b_,0.5): tick(tt,0.08)
        if tg_=='scrape':
            for tt in np.arange(a_,b_,0.38):
                n_=int(0.3*SR); add(mix,tt,bp(rng.standard_normal(n_),900,5200,2)*env_exp(n_,0.03,0.1)/3,0.07)
        if tg_=='explosion':
            for tt in np.arange(a_+0.3,b_,0.75):
                n_=int(1.5*SR); tt_=np.arange(n_)/SR
                ex=lp(rng.standard_normal(n_),600,2)*np.exp(-tt_/0.5)+np.sin(2*np.pi*np.cumsum(52+70*np.exp(-tt_/0.09))/SR)*np.exp(-tt_/0.4)
                add(mix,tt+rng.uniform(0,.3),ex/np.abs(ex).max(),0.22,rng.uniform(-.7,.7))
        if tg_=='paper' and rng.rand()<0.6:
            n_=int(0.5*SR); add(mix,a_+0.2,bp(rng.standard_normal(n_),800,5000,2)*np.sin(np.pi*np.arange(n_)/n_)**2/3,0.07)
    for c in CH[1:]:   # soft transition whoosh on scene changes between different effects
        if rng.rand()<0.12:
            n_=int(0.5*SR); add(mix,c['t0']-0.15,bp(rng.standard_normal(n_),300,2400,2)*np.sin(np.pi*np.arange(n_)/n_)**2/3,0.04)
mix=np.clip(mix,-1,1)
if not os.path.exists('voice_full.wav'): subprocess.run(['ffmpeg','-y','-v','error','-i','audio/S_1_1.mp3','-t',str(DUR),'-ar',str(SR),'-ac','1','voice_full.wav'],check=True)
w=wave.open('voice_full.wav'); v=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
v=np.pad(v,(0,max(0,N-len(v))))[:N]
vr=np.sqrt(np.mean(v[:int(25*SR)]**2)); sr_=np.sqrt(np.mean(mix[:, :int(25*SR)]**2))
print('voice rms',vr,'sfx rms',sr_,'voice peak',np.abs(v).max())
bg=np.load('bgm_p1.npy'); out=np.stack([v,v])+mix*0.38+bg
# tiny fade-out inside the pause after the last word only
fo=int(0.25*SR); out[:,-fo:]*=np.linspace(1,0,fo)
pk=np.abs(out).max(); print('peak',pk)
if pk>0.97: out*=0.97/pk
pcm=(out.T*32767).astype(np.int16)
with wave.open('final_audio_p1.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes(pcm.tobytes())

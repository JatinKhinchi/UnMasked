import numpy as np, subprocess, wave
from scipy.signal import butter, sosfilt
SR=48000; DUR=30.85; N=int(SR*DUR)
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
                 (17.45,0.38,2.6,True),(18.7,0.4,2.4,True),(21.3,0.22,2.4,False),(24.0,0.2,2.0,False),(24.4,0.3,1.8,True),(30.15,0.3,0.7,True)]:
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
    lvl=np.interp(t,[0,7.6,9.7,13.5,40],[0,0,0.35,1,1])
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
mix=np.clip(mix,-1,1)
subprocess.run(['ffmpeg','-y','-v','error','-i','audio/S_1_1.mp3','-t',str(DUR),'-ar',str(SR),'-ac','1','voice.wav'],check=True)
w=wave.open('voice.wav'); v=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
v=np.pad(v,(0,max(0,N-len(v))))[:N]
vr=np.sqrt(np.mean(v[:int(25*SR)]**2)); sr_=np.sqrt(np.mean(mix[:, :int(25*SR)]**2))
print('voice rms',vr,'sfx rms',sr_,'voice peak',np.abs(v).max())
bg=np.load('bgm.npy'); out=np.stack([v,v])+mix*0.38+bg
# tiny fade-out inside the pause after the last word only
fo=int(0.08*SR); out[:,-fo:]*=np.linspace(1,0,fo)
pk=np.abs(out).max(); print('peak',pk)
if pk>0.97: out*=0.97/pk
pcm=(out.T*32767).astype(np.int16)
with wave.open('final_audio.wav','wb') as o: o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes(pcm.tobytes())

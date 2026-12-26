import numpy as np, wave, sys
sr=48000; T=20; n=sr*T; t=np.arange(n)/sr; rng=np.random.default_rng(7)
def lp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); return np.fft.irfft(X/(1+(f/fc)**4),len(x))
def hp(x,fc): return x-lp(x,fc)
def norm(x): return x/(np.abs(x).max()+1e-9)
def env(a,b,fade=0.6): return np.clip((t-a)/fade,0,1)*np.clip((b-t)/fade,0,1)
# music bed: slow D minor pad with a soft plucked line
pad=sum(np.sin(2*np.pi*f*t+i)+0.35*np.sin(2*np.pi*f*2.003*t) for i,f in enumerate([73.42,110,146.83,174.61]))
pad=norm(pad)*(0.8+0.2*np.sin(2*np.pi*0.11*t))*env(0,20,2.0)*0.09
pluck=np.zeros(n)
notes=[293.66,349.23,440,392,349.23,293.66,261.63,293.66,349.23,440,523.25,440,587.33]
for k,f in enumerate(notes):
    s=int((1.2+k*1.35)*sr); L=min(n-s,int(2.2*sr))
    if L<=0: continue
    tt=np.arange(L)/sr
    pluck[s:s+L]+=(np.sin(2*np.pi*f*tt)+0.4*np.sin(4*np.pi*f*tt)*np.exp(-tt*4))*np.exp(-tt*2.2)*np.clip(tt/0.008,0,1)
pluck=norm(pluck)*0.07
wind=norm(lp(rng.standard_normal(n),450))*(0.6+0.4*np.sin(2*np.pi*0.17*t))*(env(0,5.4,1.0)*0.16+env(9,14.2,0.8)*0.07+env(17,20,0.8)*0.08)
fire=np.zeros(n)
for _ in range(220):
    s=rng.integers(int(13.9*sr),int(17.2*sr)); L=rng.integers(80,500)
    fire[s:s+L]+=rng.standard_normal(L)*np.exp(-np.arange(L)/(L/4))*rng.random()
fire=norm(hp(fire,1500))*0.11+norm(lp(rng.standard_normal(n),250))*env(14,17.2,0.4)*0.05
def whoosh(at,g=0.13):
    x=norm(hp(lp(rng.standard_normal(n),2500),300)); e=np.exp(-((t-at)/0.22)**2); return x*e*g
def boom(at,g):
    d=np.clip(t-at,0,None); return np.sin(2*np.pi*(48*d+18*(1-np.exp(-d*6))/6))*np.exp(-d*2.0)*(t>=at)*np.clip(d/0.01,0,1)*g
fx=whoosh(5.2)+whoosh(9.2)+whoosh(14.2)+whoosh(17.0,0.2)+boom(17.6,0.45)+boom(0.8,0.18)
for k in range(6):  # map marker pings
    d=np.clip(t-(7.0+k*0.47),0,None); fx+=np.sin(2*np.pi*880*d)*np.exp(-d*9)*(t>=7.0+k*0.47)*0.035
m=pad+pluck+wind+fire+fx
m*=np.clip((20-t)/1.2,0,1)
m=m/max(1,np.abs(m).max()/0.8)
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((np.stack([m,np.roll(m,240)],1)*32767).astype(np.int16).tobytes()); w.close()

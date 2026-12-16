"""Low-volume BGM + scene-tagged SFX, mixed under the original voice.  usage: python audio_ic.py voice_full.wav out.wav   (timeline_ic.json in cwd)"""
import sys, json, wave, numpy as np
from scipy.signal import butter, sosfilt
SR = 32000
TL = json.load(open('timeline_ic.json')); DUR = TL['total']; N = int(SR * DUR); rng = np.random.RandomState(814)
def rd(p):
    w = wave.open(p); n = w.getnframes(); x = np.frombuffer(w.readframes(n), np.int16).astype(np.float32) / 32768; return x
voice = rd(sys.argv[1]); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'highpass', fs=SR, output='sos'), x)
t_all = np.arange(N) / SR
# ---------------- BGM: slow minor pads + low drone + soft pulse; intensity follows the story
def hz(m): return 440 * 2 ** ((m - 69) / 12)
bgm = np.zeros(N, np.float32)
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; BAR = 8.0
for k in range(int(DUR / BAR) + 1):
    t0 = k * BAR; n = int(min(BAR + 2.0, DUR - t0 + 0.5) * SR)
    if n <= 0: break
    tt = np.arange(n) / SR; pad = np.zeros(n)
    for m in prog[k % 4] + [prog[k % 4][0] - 12]:
        for det in (-0.003, 0.0, 0.003):
            pad += np.sin(2 * np.pi * hz(m) * (1 + det) * tt) + 0.4 * np.sin(4 * np.pi * hz(m) * (1 + det) * tt)
    pad = lp(pad, 1400) * 0.02; e = np.minimum(1, tt / 2.5) * np.minimum(1, np.maximum(0, (BAR + 2 - tt) / 2.0))
    i = int(t0 * SR); bgm[i:i + n] += (pad * e)[:N - i]
inten = np.interp(t_all, [0, 40, 210, 420, 560, 700, 860, 940, 1000, 1100, 1154], [0.5, 0.7, 0.9, 1.0, 0.85, 0.9, 1.0, 0.7, 0.8, 0.8, 0.5])
bgm += (np.sin(2 * np.pi * 55 * t_all) * 0.018 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.07 * t_all)) * inten).astype(np.float32)
for b in np.arange(2.0, DUR, 1.5):   # soft low pulse
    i = int(b * SR); n = int(0.35 * SR); tt = np.arange(n) / SR
    bgm[i:i + n] += (np.sin(2 * np.pi * 50 * tt) * np.exp(-tt / 0.09) * 0.045 * float(np.interp(b, t_all[::SR], inten[::SR])))[:N - i]
bgm = bgm / (np.sqrt((bgm ** 2).mean()) + 1e-9) * 0.017   # target rms: ~-13 dB under the narration
# ---------------- SFX (tagged per scene)
sfx = np.zeros(N, np.float32)
def put(t, x, g):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; sfx[i:i + len(x)] += (x * g).astype(np.float32)
def env(n, a, d): tt = np.arange(n) / SR; return np.minimum(1, tt / max(a, 1e-4)) * np.exp(-tt / d)
def fade(n, a=0.5, b=0.5): tt = np.arange(n) / SR; T = n / SR; return np.minimum(1, np.minimum(tt / a, (T - tt) / b)).clip(0, 1)
def S_wind(d): n = int(d * SR); return bp(rng.randn(n), 150, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.2 * np.arange(n) / SR)) * fade(n, 1, 1) * 0.5
def S_jet(d): n = int(d * SR); return (lp(rng.randn(n), 900) * 0.8 + bp(rng.randn(n), 1500, 5000) * 0.3) * fade(n, 0.8, 0.8) * np.interp(np.arange(n) / SR, [0, d / 2, d], [0.4, 1, 0.5])
def S_engine(d): n = int(d * SR); tt = np.arange(n) / SR; return (lp(rng.randn(n), 400) * 0.6 + np.sin(2 * np.pi * 80 * tt) * 0.3) * fade(n, 0.6, 0.6)
def S_crowd(d): n = int(d * SR); return bp(rng.randn(n), 300, 2200) * (0.7 + 0.3 * np.sin(2 * np.pi * 2.3 * np.arange(n) / SR)) * fade(n, 0.6, 0.6) * 0.5
def S_steps(d):
    n = int(d * SR); x = np.zeros(n); k = 0.3
    while k < d - 0.2: m = int(0.09 * SR); x[int(k * SR):int(k * SR) + m] += (lp(rng.randn(m), 700) * env(m, 0.002, 0.03))[:n - int(k * SR)]; k += 0.5 + 0.05 * rng.rand()
    return x * 1.6
def S_radio(d): n = int(d * SR); return bp(rng.randn(n), 1200, 3200, 3) * (rng.rand(n // 800 + 1).repeat(800)[:n] > 0.35) * fade(n, 0.2, 0.3) * 0.8
def S_beep(d):
    n = int(d * SR); x = np.zeros(n); k = 0.2
    while k < d - 0.2: m = int(0.12 * SR); tt = np.arange(m) / SR; x[int(k * SR):int(k * SR) + m] += (np.sin(2 * np.pi * 1200 * tt) * fade(m, 0.01, 0.02))[:n - int(k * SR)]; k += 1.0
    return x * 0.5
def S_clock(d):
    n = int(d * SR); x = np.zeros(n); k = 0.1
    while k < d - 0.1: m = int(0.04 * SR); x[int(k * SR):int(k * SR) + m] += (bp(rng.randn(m), 1500, 4500) * env(m, 0.0005, 0.006))[:n - int(k * SR)]; k += 1.0
    return x * 2.0
def S_heartbeat(d):
    n = int(d * SR); x = np.zeros(n); k = 0.2
    while k < d - 0.5:
        for off, g in ((0, 1.0), (0.28, 0.7)):
            m = int(0.25 * SR); tt = np.arange(m) / SR; i = int((k + off) * SR); x[i:i + m] += (np.sin(2 * np.pi * 55 * tt) * np.exp(-tt / 0.07) * g)[:n - i]
        k += 0.95
    return x * 1.2
def S_siren(d): n = int(d * SR); tt = np.arange(n) / SR; f = 700 + 300 * np.sin(2 * np.pi * 0.6 * tt); return np.sin(2 * np.pi * np.cumsum(f) / SR) * fade(n, 0.5, 0.5) * 0.25
def S_bells(d):
    n = int(d * SR); x = np.zeros(n)
    for k in (0.2, 2.4):
        if k < d - 1: m = int(2.5 * SR); tt = np.arange(m) / SR; i = int(k * SR); x[i:i + m] += (sum(np.sin(2 * np.pi * f * tt) / j for j, f in enumerate([523, 1318, 2093], 1)) * np.exp(-tt / 0.9))[:n - i]
    return x * 0.25
def S_ding(d): m = int(1.2 * SR); tt = np.arange(m) / SR; return (np.sin(2 * np.pi * 1568 * tt) + 0.4 * np.sin(2 * np.pi * 2350 * tt)) * np.exp(-tt / 0.35) * 0.4
def S_click(d): n = int(d * SR); x = np.zeros(n); m = int(0.03 * SR); x[int(0.4 * SR):int(0.4 * SR) + m] = bp(rng.randn(m), 2000, 6000) * env(m, 0.0005, 0.005); return x * 2.5
def S_thud(d): m = int(0.6 * SR); tt = np.arange(m) / SR; return np.sin(2 * np.pi * 60 * tt) * np.exp(-tt / 0.12) * 0.9
def S_metal(d): m = int(0.8 * SR); tt = np.arange(m) / SR; return (np.sin(2 * np.pi * 1800 * tt) + np.sin(2 * np.pi * 2750 * tt)) * np.exp(-tt / 0.08) * 0.3
def S_paper(d): n = int(d * SR); return hp(rng.randn(n), 2500) * (rng.rand(n // 1500 + 1).repeat(1500)[:n] > 0.7) * fade(n, 0.2, 0.3) * 0.25
def S_phone(d):
    n = int(d * SR); x = np.zeros(n); k = 0.2
    while k < d - 1.0: m = int(0.8 * SR); tt = np.arange(m) / SR; i = int(k * SR); x[i:i + m] += (np.sin(2 * np.pi * 440 * tt) * (np.sin(2 * np.pi * 20 * tt) > 0) * 0.3)[:n - i]; k += 2.0
    return x
def S_tv(d): n = int(d * SR); return hp(rng.randn(n), 4000) * 0.04 * fade(n, 0.3, 0.3)
SF = {k[2:]: v for k, v in globals().items() if k.startswith('S_')}; SF['murmur'] = lambda d: S_crowd(d) * 0.5; SF['siren'] = S_siren
G = dict(wind=0.35, jet=0.30, engine=0.22, crowd=0.30, murmur=0.30, steps=0.35, radio=0.18, beep=0.15, clock=0.20, heartbeat=0.30, siren=0.12, bells=0.30, ding=0.35, click=0.30, thud=0.40, metal=0.25, paper=0.25, phone=0.20, tv=0.4)
for s in TL['scenes']:
    d = s['t1'] - s['t0']
    for tag in s['tags']:
        if tag in SF: put(s['t0'] + (0.05 if tag in ('ding', 'click', 'thud', 'metal', 'bells') else 0), SF[tag](d), G.get(tag, 0.25))
vn = voice / (np.abs(voice).max() + 1e-9) * 0.9
mix = vn + bgm + sfx * 0.55
mix = np.tanh(mix * 1.05) / np.tanh(1.05)
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('voice rms', float(np.sqrt((vn ** 2).mean())), 'bgm rms', float(np.sqrt((bgm ** 2).mean())), 'sfx rms', float(np.sqrt((sfx * 0.55) ** 2).mean()))

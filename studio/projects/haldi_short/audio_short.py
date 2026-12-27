"""Voiceover (unchanged speed and words) + quiet original score + effects timed to the shots.  python audio_short.py vo.mp3 out.wav"""
import subprocess, sys, wave
import numpy as np

sr = 48000; T = 79.2; n = int(sr * T); t = np.arange(n) / sr; rng = np.random.default_rng(76)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '1', '-ar', str(sr), '-'], capture_output=True, check=True).stdout
vo = np.zeros(n); x = np.frombuffer(raw, np.float32)[:n]; vo[:len(x)] = x

def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / sr)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    if lo: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))
def norm(x): return x / (np.abs(x).max() + 1e-9)
def env(a, b, fade=0.6): return np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1)
def place(buf, at, snd, g):
    s = int(at * sr); L = min(len(snd), n - s)
    if L > 0 and s >= 0: buf[s:s + L] += snd[:L] * g
def tl(d): return np.arange(int(d * sr)) / sr
def tone(f, dur, decay, harm=(1, 0.5, 0.25)):
    x = tl(dur); return sum(h * np.sin(2 * np.pi * f * (i + 1) * x) for i, h in enumerate(harm)) * np.exp(-x * decay) * np.clip(x / 0.008, 0, 1)
def drum(f0, dur=0.9):
    x = tl(dur); body = np.sin(2 * np.pi * (f0 * x + f0 * 0.6 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 6)
    return body + norm(filt(rng.standard_normal(len(x)), 80, 900) * np.exp(-x * 28)) * 0.5
def pad(freqs): return norm(sum(np.sin(2 * np.pi * f * t + i) + 0.4 * np.sin(2 * np.pi * f * 2.004 * t) + 0.18 * np.sin(2 * np.pi * f * 3.002 * t) for i, f in enumerate(freqs)))
def noise(d, lo=None, hi=None): return norm(filt(rng.standard_normal(int(d * sr)), lo, hi))

# ---------- score (D, raga-like Bhairav colour), eight different sections ----------
music = (pad([73.42, 110]) * env(0, 4.0, 0.8) + pad([73.42, 110, 146.83]) * env(3.5, 13.4, 1.0) * 0.7 + pad([73.42, 116.54, 146.83]) * env(13, 26.8, 1.2) * 0.8
         + pad([73.42, 110, 185]) * env(26.4, 45.2, 0.5) * 0.65 + pad([98, 116.54, 146.83]) * env(44.8, 55.4, 1.2) + pad([73.42, 87.31, 130.81]) * env(55, 60.6, 1.0)
         + pad([73.42, 110, 146.83, 185]) * env(60.2, 68, 1.0) * 0.9 + pad([73.42, 110, 146.83, 220, 293.66]) * env(67.6, 79.2, 1.0) * 0.8) * 0.5
phrases = [(0.1, [293.66, 311.13, 369.99], 0.55), (3.9, [293.66, 369.99, 392, 440, 392, 369.99], 0.62), (9.6, [220, 293.66, 369.99, 440], 0.7),
           (13.5, [146.83, 155.56, 185, 196], 0.8), (19.3, [196, 233.08, 293.66, 311.13, 293.66], 0.8), (45.1, [392, 369.99, 311.13, 293.66, 233.08], 0.8),
           (48.7, [293.66, 311.13, 392, 440, 466.16, 440], 0.85), (55.3, [220, 196, 174.61, 146.83], 0.95), (60.6, [293.66, 369.99, 440, 587.33, 554.37, 587.33], 0.45),
           (63.6, [311.13, 293.66, 233.08], 0.95), (68.0, [293.66, 440, 392, 369.99, 440, 587.33, 493.88, 440], 0.66), (73.6, [369.99, 392, 440, 493.88, 587.33], 0.72), (77.2, [440, 587.33], 0.55)]
for at, notes, step in phrases:
    for i, f in enumerate(notes): place(music, at + i * step, tone(f, 1.8, 2.2, (1, 0.6, 0.35, 0.2)), 0.3)
drums = np.zeros(n)
for a, b, step, g in ((13.3, 26.4, 1.1, 0.35), (26.6, 36.6, 0.46, 0.55), (38.7, 45.0, 0.42, 0.6), (47.0, 54.8, 0.62, 0.45), (60.5, 67.6, 0.75, 0.4), (68.0, 77.8, 0.6, 0.38)):
    for i, at in enumerate(np.arange(a, b, step)):
        place(drums, at, drum(60 if i % 4 else 52), g * (1.0 if i % 4 in (0, 3) else 0.65))
        if a in (26.6, 38.7) and i % 2: place(drums, at + step / 2, drum(118, 0.35), g * 0.4)
music = music + drums * 0.9

# ---------- effects ----------
fx = np.zeros(n)
wind = noise(T, 90, 520) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t))
fx += wind * (env(1.7, 3.6, 0.3) * 0.06 + env(9.4, 16.5, 0.8) * 0.06 + env(21.4, 24, 0.4) * 0.05 + env(52.6, 57.5, 0.6) * 0.07 + env(65.4, 70.8, 0.6) * 0.06)
def conch(dur=1.6):
    x = tl(dur); f = 196 * (1 + 0.06 * np.clip(x / 0.35, 0, 1)) + 1.5 * np.sin(2 * np.pi * 5.5 * x); ph = 2 * np.pi * np.cumsum(f) / sr
    return (np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * np.clip(x / 0.25, 0, 1) * np.clip((dur - x) / 0.5, 0, 1)
def trumpet(dur=1.1):
    x = tl(dur); f = 420 + 260 * np.sin(np.pi * np.clip(x / dur, 0, 1)) + 18 * np.sin(2 * np.pi * 11 * x); ph = 2 * np.pi * np.cumsum(f) / sr
    s = np.tanh(2.5 * (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.4 * np.sin(3 * ph) + 0.3 * noise(dur, 600, 2500)))
    return s * np.clip(x / 0.08, 0, 1) * np.clip((dur - x) / 0.35, 0, 1)
def clang():
    x = tl(1.2); return sum(np.sin(2 * np.pi * f * x + i) * np.exp(-x * (4 + i * 1.5)) for i, f in enumerate((523, 1187, 2093, 3011, 4123))) * np.clip(x / 0.002, 0, 1) / 3
def whoosh(dur=0.4):
    x = tl(dur); return noise(dur, 400, 3200) * np.sin(np.pi * x / dur) ** 3
hoof = lambda: norm(filt(rng.standard_normal(2400), 60, 700)) * np.exp(-np.arange(2400) / 420)
def gallop(a, b, g, period=0.53):
    at = a
    while at < b:
        for off in (0, 0.075, 0.2, 0.26): place(fx, at + off + rng.random() * 0.012, hoof(), g * (0.7 + rng.random() * 0.5))
        at += period
def herd(a, b, g, rate=42):
    for _ in range(int((b - a) * rate)): place(fx, a + rng.random() * (b - a), hoof(), g * (0.3 + rng.random()))
def walk(a, b, g, step):
    for at in np.arange(a, b, step): place(fx, at, hoof(), g)

place(fx, 1.75, conch(1.4), 0.07)
gallop(13.4, 16.4, 0.07, 0.6); walk(16.6, 19.1, 0.22, 0.55); herd(19.2, 21.3, 0.05, 30)
for i in range(16): place(fx, 22.5 + rng.random() * 0.9, whoosh(0.35), 0.09)
gallop(24.1, 26.5, 0.22); place(fx, 26.55, conch(1.7), 0.11); herd(26.6, 30.4, 0.09); gallop(30.5, 33.3, 0.18); gallop(33.4, 35.7, 0.24, 0.48)
for at in np.arange(28.6, 30.4, 0.23): place(fx, at + rng.random() * 0.1, clang(), 0.035)
place(fx, 36.45, whoosh(0.45), 0.45); place(fx, 36.7, clang(), 0.3); place(fx, 36.7, drum(40, 2.0), 0.5)
place(fx, 37.75, drum(80, 0.6), 0.2); place(fx, 37.78, clang(), 0.1); place(fx, 38.0, drum(95, 0.5), 0.14)
place(fx, 38.75, trumpet(), 0.12); gallop(38.7, 40.2, 0.2, 0.4); place(fx, 42.0, whoosh(0.5), 0.3); place(fx, 43.55, whoosh(0.55), 0.3); place(fx, 44.45, drum(130, 0.4), 0.3); place(fx, 44.5, clang(), 0.08)
walk(45.2, 46.9, 0.2, 0.62); herd(47.0, 48.5, 0.06); gallop(48.7, 50.9, 0.08, 0.8)
for at in np.arange(51.1, 52.6, 0.27): place(fx, at + rng.random() * 0.1, clang(), 0.06)
gallop(52.7, 55.0, 0.2)
crowd = noise(T, 200, 1100) * (0.7 + 0.3 * noise(T, None, 4))
fx += crowd * (env(26.6, 36.3, 0.4) * 0.1 + env(38.7, 45, 0.4) * 0.09 + env(47, 52.6, 0.6) * 0.09 + env(60.5, 62, 0.3) * 0.11 + env(70.8, 74.3, 0.5) * 0.06)
crackle = np.zeros(n)
for _ in range(240): place(crackle, 57.6 + rng.random() * 2.8, noise(0.012, 1200, 6000), 0.02 + 0.09 * rng.random() ** 3)
fx += crackle + noise(T, 200, 900) * env(57.55, 60.5, 0.3) * 0.035
for at in (3.65, 9.45, 13.2, 26.6, 35.75, 38.7, 47.0, 55.1, 60.5, 67.75, 74.3): place(fx, at - 0.22, whoosh(0.5), 0.12)
for at, g in ((0.02, 0.45), (13.38, 0.35), (26.6, 0.4), (47.2, 0.35), (65.55, 0.4)): place(fx, at, drum(42, 2.2), g)
for at in (75.5, 77.1): place(fx, at, tone(1400, 0.12, 40, (1, 0.3)), 0.22)

# ---------- mix: music stays low and drops further while the voice speaks ----------
level = np.sqrt(np.convolve(vo ** 2, np.ones(2400) / 2400, 'same'))
speaking = np.clip(level / 0.03, 0, 1)
speaking = np.convolve(speaking, np.ones(14400) / 14400, 'same')
vrms = np.sqrt(np.mean(vo[level > 0.02] ** 2))
mrms = np.sqrt(np.mean(music ** 2))
music *= (vrms / mrms) * 10 ** (-17 / 20) * (1 - 0.35 * speaking) * 1.0
fx *= (vrms / 0.09) * 0.6 * (1 - 0.25 * speaking)
fade = np.clip(t / 0.05, 0, 1) * np.clip((T - t) / 1.0, 0, 1)
bed = (music + fx) * fade
L = vo + bed; R = vo + 0.85 * bed + 0.15 * np.roll(bed, 410)
peak = max(np.abs(L).max(), np.abs(R).max())
g = min(1.0, 0.97 / peak)
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((np.stack([L, R], 1) * g * 32767).astype(np.int16).tobytes()); w.close()
gap = speaking < 0.2; talk = speaking > 0.8
print('voice/bed dB while speaking', round(20 * np.log10(vrms / np.sqrt(np.mean(bed[talk] ** 2))), 1), 'bed level in pauses dBFS', round(20 * np.log10(np.sqrt(np.mean(bed[gap] ** 2)) * g + 1e-9), 1))

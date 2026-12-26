"""Original synthesised score and effects for the 20 s Haldighati sequence. python audio_hal.py out.wav"""
import sys, wave
import numpy as np
sr = 48000; T = 20; n = sr * T; t = np.arange(n) / sr; rng = np.random.default_rng(18)
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / sr)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    if lo: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))
def norm(x): return x / (np.abs(x).max() + 1e-9)
def env(a, b, fade=0.5): return np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1)
def place(buf, at, snd, g):
    s = int(at * sr); L = min(len(snd), n - s)
    if L > 0: buf[s:s + L] += snd[:L] * g
def tone(f, dur, decay, harm=(1, 0.5, 0.25)):
    x = np.arange(int(dur * sr)) / sr
    return sum(h * np.sin(2 * np.pi * f * (i + 1) * x) for i, h in enumerate(harm)) * np.exp(-x * decay) * np.clip(x / 0.008, 0, 1)
def drum(f0, dur=0.9):
    x = np.arange(int(dur * sr)) / sr
    body = np.sin(2 * np.pi * (f0 * x + f0 * 0.6 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 6)
    skin = filt(rng.standard_normal(len(x)), 80, 900) * np.exp(-x * 28)
    return body + norm(skin) * 0.5
def pad(freqs):
    return norm(sum(np.sin(2 * np.pi * f * t + i) + 0.4 * np.sin(2 * np.pi * f * 2.004 * t) + 0.18 * np.sin(2 * np.pi * f * 3.002 * t) for i, f in enumerate(freqs)))
music = pad([73.42, 110, 146.83]) * env(0, 4.6, 1.2) * 0.11 + pad([73.42, 110, 146.83, 220]) * env(3.6, 17.6, 1.0) * 0.08 + pad([73.42, 110, 146.83, 185, 293.66]) * env(16.6, 20, 1.2) * 0.13
for k, f in enumerate([293.66, 311.13, 369.99, 392, 369.99, 311.13, 293.66]):  # court plucked phrase
    place(music, 0.35 + k * 0.5, tone(f, 1.6, 3.0), 0.05)
for k, (at, f) in enumerate([(4.2, 220), (5.2, 293.66), (6.0, 277.18), (6.9, 329.63), (8.6, 293.66), (17.2, 293.66), (17.9, 369.99), (18.6, 440)]):
    place(music, at, tone(f, 1.8, 1.6, (1, 0.7, 0.5, 0.3)), 0.06)
drums = np.zeros(n)
for at in np.arange(4.0, 17.0, 0.5):
    beat = int(round((at - 4) / 0.5))
    g = 0.1 if at < 8 else 0.16 if at < 12 else 0.22
    if beat % 4 in (0, 3) or at >= 12: place(drums, at, drum(62), g)
    if at >= 8: place(drums, at + 0.25, drum(110, 0.4), g * 0.45)
    if at >= 12: place(drums, at + 0.375, drum(130, 0.3), g * 0.3)
hoof = lambda: norm(filt(rng.standard_normal(2400), 60, 700)) * np.exp(-np.arange(2400) / 420)
hooves = np.zeros(n)
for a, b, g in ((4.3, 8.0, 0.2), (12.0, 17.0, 0.13)):
    at = a
    while at < b:
        for off in (0, 0.075, 0.2, 0.26): place(hooves, at + off + rng.random() * 0.012, hoof(), g * (0.7 + rng.random() * 0.5))
        at += 0.533
for _ in range(700):
    place(hooves, 8.0 + rng.random() * 9, hoof(), 0.015 + 0.035 * rng.random())
crowd = norm(filt(rng.standard_normal(n), 200, 1100)) * (0.7 + 0.3 * norm(filt(rng.standard_normal(n), None, 4))) * (env(8, 12.2, 1.0) * 0.05 + env(12, 17.2, 0.8) * 0.12)
wind = norm(filt(rng.standard_normal(n), 90, 520)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * t)) * (env(3.9, 20, 0.8) * 0.07 + env(17, 20, 1) * 0.06)
def conch(at, dur=1.7):
    x = np.arange(int(dur * sr)) / sr
    f = 196 * (1 + 0.06 * np.clip(x / 0.35, 0, 1)) + 1.5 * np.sin(2 * np.pi * 5.5 * x)
    ph = 2 * np.pi * np.cumsum(f) / sr
    return (np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * np.clip(x / 0.25, 0, 1) * np.clip((dur - x) / 0.5, 0, 1)
fx = np.zeros(n)
place(fx, 8.1, conch(8.1), 0.07)
for at in (4.0, 8.0, 12.0, 17.0):
    fx += norm(filt(rng.standard_normal(n), 300, 2600)) * np.exp(-((t - at) / 0.2) ** 2) * 0.12
for at, g in ((0.15, 0.2), (4.0, 0.4), (12.0, 0.4), (17.0, 0.55)): place(fx, at, drum(42, 2.2), g)
m = music + drums + hooves + crowd + wind + fx
m *= np.clip(t / 0.1, 0, 1) * np.clip((20 - t) / 1.1, 0, 1)
m = np.tanh(m * 1.1) * 0.85
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((np.stack([m, 0.8 * m + 0.2 * np.roll(m, 410)], 1) * 32767).astype(np.int16).tobytes()); w.close()

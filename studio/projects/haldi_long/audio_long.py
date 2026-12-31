"""Full mix: the three voiceover files (unchanged words and speed, joined end to end) + a quiet original score that keeps
changing with the story + effects placed from what each shot shows.   python audio_long.py OUT.wav"""
import glob, json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
CH = HERE.parent.parent / 'node/src/projects/haldi_long/ch'
SR, FPS = 48000, 30
rng = np.random.default_rng(1576)
WD = json.load(open(HERE / 'words.json'))
WORDS, DUR = WD['words'], WD['duration'] + 1.2
SENTS = json.load(open(HERE / 'sentences.json'))
N = int(DUR * SR)


# ---------- the shot list, mirrored from Long.tsx ----------
def start_of(key):
    sid = int(key + 1e-6); frac = key - sid; s = SENTS[sid - 1]; t = s['t0']
    if frac > 0.001:
        want = s['t0'] + frac * (s['t1'] - s['t0'])
        t = min((w['s'] for w in WORDS if w['sid'] == sid), key=lambda x: abs(x - want))
    prev = max([w['e'] for w in WORDS if w['s'] < t - 1e-6] or [0])
    return max(0, round((t - min(0.2, max(0.04, (t - prev) / 2))) * FPS))


def shots():
    out = []
    for f in sorted(glob.glob(str(CH / 'c[0-9]*.tsx'))):
        src = open(f).read()
        ms = list(re.finditer(r'^\s*\[(\d+(?:\.\d+)?), (?:c =>|\(c\) =>)', src, re.M))
        for i, m in enumerate(ms):
            body = src[m.start():ms[i + 1].start() if i + 1 < len(ms) else src.rfind('\n];')]
            out.append((float(m.group(1)), body))
    out.sort(key=lambda x: x[0])
    starts = [start_of(k) for k, _ in out]; starts[0] = 0
    total = round(DUR * FPS)
    return [(k, s / FPS, ((starts[i + 1] if i + 1 < len(out) else total) - s) / FPS, b) for i, ((k, b), s) in enumerate(zip(out, starts))]


# ---------- little synths ----------
def tl(d): return np.arange(max(1, int(d * SR)), dtype=np.float32) / SR
def norm(x): return x / (np.abs(x).max() + 1e-9)


def filt(x, lo=None, hi=None):
    n = 1 << int(np.ceil(np.log2(len(x) + 1)))
    X = np.fft.rfft(x, n); f = np.fft.rfftfreq(n, 1 / SR)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    if lo: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, n)[:len(x)].astype(np.float32)


def noise(d, lo=None, hi=None): return norm(filt(rng.standard_normal(len(tl(d))).astype(np.float32), lo, hi))
def swell(x, a=0.3, r=0.4):
    t = np.arange(len(x), dtype=np.float32) / SR; d = len(x) / SR
    return x * np.clip(t / a, 0, 1) * np.clip((d - t) / r, 0, 1)


def place(buf, at, snd, g):
    s = int(at * SR)
    if s < 0: snd = snd[-s:]; s = 0
    L = min(len(snd), len(buf) - s)
    if L > 0: buf[s:s + L] += snd[:L].astype(np.float32) * g


def drum(f0, dur=0.9, slap=0.5):
    x = tl(dur); body = np.sin(2 * np.pi * (f0 * x + f0 * 0.6 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 6 / max(0.4, dur))
    k = tl(0.09); hit = noise(0.09, 90, 1100) * np.exp(-k * 40)
    body[:len(hit)] += hit * slap
    return body * np.clip(x / 0.002, 0, 1)


BANK = {}
def cached(key, make, variants=6):
    """a few different takes of a small effect, picked at random, so repeats never sound machine-like"""
    if key not in BANK: BANK[key] = [make() for _ in range(variants)]
    return BANK[key][rng.integers(len(BANK[key]))]


def hoof(): return cached('hoof', lambda: norm(noise(0.05, 60, 700) * np.exp(-tl(0.05) * 90)), 12)
def step(): return cached('step', lambda: norm(noise(0.07, 120, 1800) * np.exp(-tl(0.07) * 70)), 10)
def clang():
    def mk():
        x = tl(1.0); base = rng.uniform(480, 640)
        return norm(sum(np.sin(2 * np.pi * base * m * x + i) * np.exp(-x * (4 + i * 1.6)) for i, m in enumerate((1, 2.27, 4.0, 5.76, 7.9))) * np.clip(x / 0.002, 0, 1))
    return cached('clang', mk, 10)
def thunk(): return cached('thunk', lambda: norm(drum(rng.uniform(120, 180), 0.3, 0.2) * 0.8 + noise(0.3, 900, 3500) * np.exp(-tl(0.3) * 45)))
def whoosh(d=0.4): x = tl(d); return noise(d, 400, 3200) * np.sin(np.pi * x / d) ** 3
def slash():
    x = tl(0.55); hiss = noise(0.55, 1500, 7000) * np.exp(-x * 16); wet = noise(0.55, 120, 1100) * np.exp(-x * 7) * (1 + 0.6 * np.sin(2 * np.pi * 23 * x))
    return norm(hiss * 0.7 + wet) * np.clip(x / 0.004, 0, 1)
def gunshot():
    x = tl(1.3); crack = noise(1.3, 200, 5000) * np.exp(-x * 26); boom = drum(55, 1.3, 0.2)
    s = crack + boom * 0.7
    for d, g in ((0.17, 0.3), (0.39, 0.16)): s[int(d * SR):] += s[:-int(d * SR)] * g
    return norm(s)
def conch(dur=1.8):
    x = tl(dur); f = rng.uniform(188, 204) * (1 + 0.06 * np.clip(x / 0.35, 0, 1)) + 1.5 * np.sin(2 * np.pi * 5.5 * x); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm(np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * np.clip(x / 0.25, 0, 1) * np.clip((dur - x) / 0.5, 0, 1)
def trumpet(dur=1.2):
    x = tl(dur); f = rng.uniform(380, 470) + 260 * np.sin(np.pi * np.clip(x / dur, 0, 1)) + 18 * np.sin(2 * np.pi * 11 * x); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.tanh(2.5 * (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.4 * np.sin(3 * ph) + 0.3 * noise(dur, 600, 2500)))
    return s * np.clip(x / 0.08, 0, 1) * np.clip((dur - x) / 0.35, 0, 1)
def whinny(dur=1.0):
    x = tl(dur); f = rng.uniform(1050, 1250) - 620 * np.clip(x / dur, 0, 1) + 130 * np.sin(2 * np.pi * 13 * x) * np.clip(x * 4, 0, 1); ph = 2 * np.pi * np.cumsum(f) / SR
    v = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.35 * noise(dur, 900, 3000)
    return norm(v) * np.clip(x / 0.06, 0, 1) * np.clip((dur - x) / 0.35, 0, 1)
def chirp():
    def mk():
        d = rng.uniform(0.08, 0.16); x = tl(d); f0 = rng.uniform(2400, 4200); f = f0 * (1 + rng.uniform(-0.25, 0.35) * x / d)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) ** 2
    return cached('chirp', mk, 16)
def cricket(): x = tl(0.3); return np.sin(2 * np.pi * 4300 * x) * (np.sin(2 * np.pi * 31 * x) > 0.3) * np.sin(np.pi * x / 0.3)
def bell(f): x = tl(1.1); return norm(np.sin(2 * np.pi * f * x) + 0.6 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 3)) * np.exp(-x * 4) * np.clip(x / 0.003, 0, 1)
def tink(): return cached('tink', lambda: bell(rng.uniform(2200, 3800))[:int(0.25 * SR)], 10)


# ---------- effects from the shots ----------
def effects(fx, S):
    last_trumpet = last_whinny = last_conch = -99.0
    for key, at, d, b in S:
        r = lambda a=0.0, z=1.0: at + d * rng.uniform(a, z)
        outdoor = 'hall(' not in b and 'table(' not in b and 'mapShot' not in b
        night = "'night'" in b
        battle = bool(re.search(r"troops\(|ridesword|__slash|Falling|cleave\(|duel\(", b)) and outdoor
        if 'mapShot(' in b:
            place(fx, at, whoosh(0.5), 0.10)
            for p in re.findall(r"\bt: ([\d.]+)", b): place(fx, at + float(p) * d, tink(), 0.035)
            continue
        if outdoor:
            place(fx, at, swell(noise(d + 0.4, 90, 520)), 0.030 if night else 0.042)
        if night and outdoor:
            for q in np.arange(at, at + d, 0.55): place(fx, q + rng.random() * 0.2, cricket(), 0.008)
        if re.search(r"'(dawn|morning)'|veg: 'forest'", b) and outdoor and not battle:
            for _ in range(int(d * 1.6)):
                q = r()
                for k in range(rng.integers(1, 4)): place(fx, q + k * 0.11, chirp(), 0.014)
        horses = bool(re.search(r"gallop|ride\(c|duel\(|ridesword|chariot", b))
        if horses:
            period = 0.52
            for q in np.arange(at + 0.02, at + d - 0.1, period):
                for off in (0, 0.075, 0.2, 0.26): place(fx, q + off + rng.random() * 0.012, hoof(), 0.11 * (0.6 + rng.random() * 0.6))
            if at - last_whinny > 45 and d > 2.5 and outdoor: place(fx, r(0.1, 0.5), whinny(), 0.045); last_whinny = at
        elif re.search(r"horse\w*_walk|chetak_walk|chetak_limp", b):
            for q in np.arange(at + 0.05, at + d - 0.1, 0.42): place(fx, q + rng.random() * 0.03, hoof(), 0.13)
        if re.search(r"walk\(c", b):
            walkers = min(4, len(re.findall(r"walk\(c", b)))
            for w in range(walkers):
                for q in np.arange(at + 0.1 + w * 0.13, at + d * 0.85, 0.55): place(fx, q + rng.random() * 0.04, step(), 0.05)
        if 'troops(' in b:
            for _ in range(int(d * 34)): place(fx, r(), step() if 'riders' not in b else hoof(), 0.022 * (0.3 + rng.random()))
            murmur = noise(d + 0.3, 200, 1100) * (0.7 + 0.3 * noise(d + 0.3, None, 4))
            place(fx, at, swell(murmur), 0.075 if battle else 0.035)
        if battle and re.search(r"slash|Falling|cleave\(|ridesword|sword", b):
            for _ in range(max(2, int(d * 2.4))): place(fx, r(0.02, 0.96), clang(), 0.028 * (0.5 + rng.random()))
        if 'tusker(' in b or 'duel(' in b:
            for q in np.arange(at + 0.1, at + d - 0.1, 0.62): place(fx, q + rng.random() * 0.05, drum(rng.uniform(42, 52), 0.5, 0.15), 0.12)
            if at - last_trumpet > 16 and outdoor: place(fx, r(0.05, 0.4), trumpet(), 0.085); last_trumpet = at
        if re.search(r"Arrows|__aim|FlySpear", b) and outdoor:
            many = 'Arrows' in b
            for _ in range(int(d * 7) if many else 1):
                q = r(0.1, 0.8); place(fx, q, whoosh(0.28), 0.075 if many else 0.16)
                if many and rng.random() < 0.5: place(fx, q + 0.3, thunk(), 0.04)
        if re.search(r"Blast|K\.Gun|gunner__fire|K\.Cannon|musket|flash\(c, E", b):
            for _ in range(max(2, int(d * 2.2))): place(fx, r(0.12, 0.92), gunshot(), rng.uniform(0.09, 0.17))
        if 'K.Fire' in b:
            place(fx, at, swell(noise(d, 200, 900)), 0.03)
            for _ in range(int(d * 16)): place(fx, r(), cached('crk', lambda: noise(0.012, 1200, 6000), 12), 0.012 + 0.05 * rng.random() ** 3)
        if re.search(r"K\.Water|land: 'river'|land: 'lake'|'river'|'lake'|Stream|Fountain|chetakGorge", b) and outdoor:
            w = noise(d + 0.3, 300, 2800) * (0.75 + 0.25 * noise(d + 0.3, None, 7))
            place(fx, at, swell(w), 0.038)
        if 'chetakGorge' in b and 'shake: [land' in b:  # the hooves strike the far lip
            place(fx, at + d * 0.3, drum(48, 0.6, 0.2), 0.22)
            place(fx, at + d * 0.3, swell(noise(0.7, 90, 900), 0.02, 0.45), 0.09)
        if re.search(r"Nagada|__drum[01]", b):
            for i, q in enumerate(np.arange(at + 0.05, at + d - 0.1, 0.4)): place(fx, q, drum(86 if i % 2 else 66, 0.5), 0.15 if i % 4 else 0.22)
        if 'Conch' in b and at - last_conch > 8: place(fx, at + 0.1, conch(min(2.2, d)), 0.09); last_conch = at
        if re.search(r"Anvil|__hammer", b):
            for q in np.arange(at + 0.2, at + d - 0.1, 0.62): place(fx, q, clang()[:int(0.3 * SR)], 0.07)
        if re.search(r"Coins|K\.Chest", b):
            for _ in range(int(d * 5)): place(fx, r(0.1, 0.9), tink(), 0.014 * (0.4 + rng.random()))
        if re.search(r"Scroll|Quill", b):
            for q in (0.1, 0.55): place(fx, at + q * d, swell(noise(0.45, 1800, 7000) * (0.5 + 0.5 * noise(0.45, None, 25)), 0.06, 0.2), 0.035)
        if 'cattle' in b:
            for _ in range(int(d * 2)): place(fx, r(), bell(rng.uniform(620, 900)), 0.018)
        if 'Sparks' in b or 'Petals' in b and 'ring(' in b:
            for _ in range(int(d * 2)): place(fx, r(), tink(), 0.01)
        m = re.search(r"shake: \[([^\]]+?), ([\d.]+)\]", b)
        if m:
            expr, amp = m.group(1), float(m.group(2))
            frames = None
            var = re.fullmatch(r"\w+", expr.strip())
            if var and not expr.strip().isdigit():
                v = re.search(r"const %s = Math\.floor\(c\.d \* ([\d.]+)\)" % re.escape(expr.strip()), b)
                if v: frames = float(v.group(1)) * d * FPS
            if frames is None:
                v = re.search(r"c\.d \* ([\d.]+)", expr)
                if v: frames = float(v.group(1)) * d * FPS
                elif re.match(r"\s*\d+", expr): frames = float(re.match(r"\s*(\d+)", expr).group(1))
            if frames is not None:
                hit = at + min(d - 0.05, frames / FPS); g = min(0.5, 1.9 * amp + 0.12)
                if amp >= 0.05: place(fx, hit, drum(rng.uniform(40, 56), 1.4), g)
                if re.search(r"Spray|cleave|slash\b|TrunkBlade|__slash", b): place(fx, hit - 0.2, whoosh(0.4), 0.2); place(fx, hit, slash(), 0.3); place(fx, hit, clang(), 0.08)
                elif re.search(r"Spear|Arrow|duel", b): place(fx, hit - 0.25, whoosh(0.5), 0.2); place(fx, hit, thunk(), 0.22)
        if re.search(r"ember\(c|fade: 'flash'", b): place(fx, at, drum(44, 2.2), 0.2)
        if re.search(r"fade: '(dip|flash)'", b): place(fx, at - 0.2, whoosh(0.5), 0.09)


# ---------- the score ----------
RAGA = {  # semitones above the tonic
    'bhupali': [0, 2, 4, 7, 9], 'yaman': [0, 2, 4, 6, 7, 9, 11], 'bhairav': [0, 1, 4, 5, 7, 8, 11], 'todi': [0, 1, 3, 6, 7, 8, 11],
    'kafi': [0, 2, 3, 5, 7, 9, 10], 'darbari': [0, 2, 3, 5, 7, 8, 10], 'bhairavi': [0, 1, 3, 5, 7, 8, 10], 'desh': [0, 2, 5, 7, 9, 10, 11]}
# mood: raga, tonic, seconds per drum beat (0 = none), drum level, lead voice, seconds per note, drone level
MOODS = {
    'open':    ('bhairav', 146.83, 0.66, 0.30, 'reed', 0.62, 1.0),
    'gentle':  ('bhupali', 146.83, 0.0, 0.0, 'flute', 0.55, 0.8),
    'royal':   ('yaman', 138.59, 0.72, 0.20, 'pluck', 0.42, 0.9),
    'tense':   ('todi', 130.81, 0.90, 0.26, 'flute', 0.75, 1.1),
    'plot':    ('darbari', 130.81, 1.10, 0.16, 'pluck', 0.62, 1.0),
    'march':   ('kafi', 146.83, 0.52, 0.34, 'reed', 0.52, 0.9),
    'battle':  ('bhairav', 146.83, 0.40, 0.46, 'reed', 0.40, 0.9),
    'heroic':  ('desh', 146.83, 0.44, 0.40, 'reed', 0.46, 0.9),
    'sorrow':  ('bhairavi', 123.47, 0.0, 0.0, 'flute', 0.95, 1.0),
    'resolve': ('darbari', 138.59, 0.82, 0.24, 'pluck', 0.50, 0.9),
    'victory': ('desh', 155.56, 0.46, 0.40, 'pluck', 0.36, 0.9),
    'legacy':  ('yaman', 146.83, 0.0, 0.0, 'flute', 0.70, 1.0)}
# first sentence of each stretch of the story
PLAN = [(1, 'open'), (14, 'gentle'), (36, 'gentle'), (46, 'royal'), (58, 'plot'), (71, 'tense'), (84, 'sorrow'), (94, 'resolve'), (104, 'royal'),
        (114, 'plot'), (124, 'tense'), (134, 'resolve'), (143, 'march'), (158, 'march'), (170, 'battle'), (184, 'battle'), (195, 'tense'),
        (200, 'heroic'), (213, 'battle'), (222, 'tense'), (228, 'battle'), (240, 'heroic'), (252, 'sorrow'), (262, 'tense'), (268, 'plot'),
        (276, 'resolve'), (282, 'march'), (289, 'heroic'), (297, 'victory'), (306, 'march'), (314, 'gentle'), (317, 'sorrow'), (327, 'resolve'), (332, 'legacy')]


def voice(kind, f, dur):
    x = tl(dur)
    if kind == 'pluck':
        s = sum(h * np.sin(2 * np.pi * f * m * x + m) * np.exp(-x * (1.6 + m * 0.8)) for m, h in ((1, 1), (2, 0.6), (3, 0.42), (4, 0.24), (5, 0.16)))
        return norm(s) * np.clip(x / 0.004, 0, 1) * np.clip((dur - x) / 0.1, 0, 1)
    vib = 1 + (0.006 if kind == 'flute' else 0.009) * np.sin(2 * np.pi * 5.2 * x) * np.clip((x - 0.25) * 3, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    if kind == 'flute':
        s = np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph) + 0.05 * noise(dur, f * 1.5, f * 5)
        return s / 1.3 * np.clip(x / 0.12, 0, 1) * np.clip((dur - x) / 0.22, 0, 1)
    s = sum(np.sin(m * ph) / m ** 0.9 for m in range(1, 8))
    return norm(s) * np.clip(x / 0.09, 0, 1) * np.clip((dur - x) / 0.2, 0, 1) * 0.7


def score(music):
    marks = [(SENTS[sid - 1]['t0'], m) for sid, m in PLAN]
    marks[0] = (0.0, marks[0][1])
    spans = []
    for i, (a, mood) in enumerate(marks):
        b = marks[i + 1][0] if i + 1 < len(marks) else DUR
        parts = max(1, int(round((b - a) / 48)))  # no stretch runs much past 48 s without changing
        for k in range(parts): spans.append((a + (b - a) * k / parts, a + (b - a) * (k + 1) / parts, mood, k))
    for si, (a, b, mood, k) in enumerate(spans):
        raga, tonic, beat, dlev, lead, note, drone = MOODS[mood]
        scale = RAGA[raga]
        tonic *= (1.0, 2 ** (2 / 12), 2 ** (-2 / 12), 2 ** (5 / 12) / 1.0)[(si + k) % 4] if k else 1.0
        deg = lambda i: tonic * 2 ** ((scale[i % len(scale)] + 12 * (i // len(scale))) / 12)
        L = b - a
        # drone: tanpura-like strings over a soft pad
        t = tl(L + 2.0)
        pad = sum(np.sin(2 * np.pi * f * t + j) * (0.8 + 0.2 * np.sin(2 * np.pi * (0.07 + 0.03 * j) * t + si)) for j, f in enumerate((tonic / 2, tonic * 0.75, tonic)))
        place(music, a - 1.0, swell(norm(pad), 2.0, 2.0), 0.20 * drone)
        for i, q in enumerate(np.arange(a, b, 1.15)):
            f = (tonic * 0.75, tonic, tonic, tonic / 2)[i % 4]
            place(music, q + rng.random() * 0.03, voice('pluck', f, 2.4), 0.11 * drone)
        # melody: freshly walked phrases with rests between them
        q = a + 0.6; cur = int(rng.integers(0, len(scale))) + len(scale)
        while q < b - 2.0:
            for _ in range(int(rng.integers(3, 8))):
                cur = int(np.clip(cur + rng.choice([-2, -1, -1, 1, 1, 2, 3]), len(scale) - 2, 2 * len(scale) + 2))
                ln = note * rng.choice([0.5, 1, 1, 1.5, 2])
                if q + ln > b - 0.5: break
                place(music, q, voice(lead, deg(cur), ln + 0.25), 0.34 * rng.uniform(0.75, 1.0))
                q += ln
            cur = len(scale) + int(rng.choice([0, 0, 2, 3]))
            if q < b - 2: place(music, q, voice(lead, deg(cur), note * 2.4), 0.3); q += note * 2.4
            q += rng.uniform(1.0, 3.2)
        # drums
        if beat:
            pattern = [[1, 0, .5, .6, .8, 0, .5, .3], [1, .3, 0, .7, .6, 0, .8, 0], [1, 0, .7, 0, .8, .4, .5, .4], [1, .5, .3, .6, 0, .7, .4, 0]][si % 4]
            for i, q in enumerate(np.arange(a + 0.3, b - 0.6, beat / 2 if mood == 'battle' else beat)):
                p = pattern[i % 8]
                if p: place(music, q, drum(58 if i % 8 == 0 else 74 if p > 0.6 else 112, 0.7 if p > 0.6 else 0.35), dlev * p)
            if mood in ('battle', 'heroic'):
                for q in np.arange(a, b - 8, 16): place(music, q, drum(40, 2.4), 0.45)
        place(music, a, swell(noise(1.6, 2500, 9000), 1.3, 0.25), 0.05)


def main(out):
    S = shots()
    vo = np.zeros(N, np.float32)
    pos = 0
    for i in (1, 2, 3):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(HERE / f'vo{i}.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.float32)[:N - pos]; vo[pos:pos + len(x)] = x; pos += len(x)
    music = np.zeros(N, np.float32); fx = np.zeros(N, np.float32)
    score(music); effects(fx, S)

    H = 480  # 10 ms
    m = N // H
    rms = lambda x: np.sqrt(np.mean(np.square(x[:m * H].reshape(m, H)), axis=1))
    lv = rms(vo)
    speaking = np.clip(lv / 0.03, 0, 1)
    speaking = np.convolve(speaking, np.ones(60) / 60, 'same')
    vrms = float(np.sqrt(np.mean(lv[lv > 0.02] ** 2)))
    mrms = float(np.sqrt(np.mean(rms(music) ** 2)))
    gm = vrms / mrms * 10 ** (-18 / 20)
    gf = vrms / 0.09 * 0.50
    w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    CHUNK = SR * 20
    tail = np.zeros(410, np.float32)
    peak = 0.0; bed_talk = bed_gap = 0.0; nt = ng = 0
    for s in range(0, N, CHUNK):
        e = min(N, s + CHUNK)
        sp = np.interp(np.arange(s, e) / H, np.arange(m), speaking).astype(np.float32)
        t = np.arange(s, e, dtype=np.float64) / SR
        fade = np.clip(t / 0.05, 0, 1) * np.clip((DUR - t) / 1.6, 0, 1)
        bed = (music[s:e] * gm * (1 - 0.34 * sp) + fx[s:e] * gf * (1 - 0.25 * sp)) * fade.astype(np.float32)
        delayed = np.concatenate([tail, bed])[:len(bed)]
        tail = bed[-410:].copy() if len(bed) >= 410 else tail
        L = vo[s:e] + bed; R = vo[s:e] + 0.85 * bed + 0.15 * delayed
        peak = max(peak, float(np.abs(L).max()), float(np.abs(R).max()))
        talk, gap = sp > 0.8, sp < 0.2
        bed_talk += float(np.sum(bed[talk] ** 2)); nt += int(talk.sum()); bed_gap += float(np.sum(bed[gap] ** 2)); ng += int(gap.sum())
        w.writeframes((np.clip(np.stack([L, R], 1) * 0.86, -0.98, 0.98) * 32767).astype(np.int16).tobytes())
    w.close()
    print('shots', len(S), 'duration', round(DUR, 2), 'peak before gain', round(peak, 3))
    print('voice/bed dB while speaking', round(20 * np.log10(vrms / np.sqrt(bed_talk / max(1, nt))), 1),
          'bed level in pauses dBFS', round(20 * np.log10(np.sqrt(bed_gap / max(1, ng)) * 0.86 + 1e-9), 1))


if __name__ == '__main__':
    main(sys.argv[1])

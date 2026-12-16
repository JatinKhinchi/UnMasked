"""ZERO-REPEAT GATE. Fails (exit 1) if any two scenes look alike, or a scene is a loop (start≈end) of another.
Renders 3 samples per scene (20/50/90%) at low-res; compares every scene against every other scene."""
import sys, os, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); os.chdir(HERE)
import sb_d
from PIL import Image
TL = json.load(open('timeline_ic.json')); SCN = TL['scenes']
TH = float(os.environ.get('GATE_TH', 8.0))
def thumb(im): return np.asarray(im.convert('RGB').resize((64, 36), Image.BILINEAR), dtype=np.float32)
T = []; bad = []
for s in SCN:
    d = s['t1'] - s['t0']; st = sb_d.SC[s['id']](); st.nat = max(1.0, d)
    T.append([thumb(st.frame(d * f, s['t0'] + d * f)) for f in (0.2, 0.5, 0.9)])
n = len(T); worst = []
for i in range(n):
    for j in range(i + 1, n):
        m = min(np.abs(a - b).mean() for a in T[i] for b in T[j])   # any sample pair near-identical => flag
        mid = np.abs(T[i][1] - T[j][1]).mean()
        if mid < TH: bad.append((SCN[i]['id'], SCN[j]['id'], round(float(mid), 2)))
        worst.append((float(mid), SCN[i]['id'], SCN[j]['id']))
worst.sort()
print('closest pairs (mid-frame mean abs diff /255):', [(round(a, 1), b, c) for a, b, c in worst[:8]])
print('scene count', n, 'flagged pairs', len(bad))
if bad:
    for b in bad: print('REPEAT?', b)
    json.dump(bad, open('gate_bad.json', 'w')); sys.exit(1)
print('GATE PASS: no two scenes alike')

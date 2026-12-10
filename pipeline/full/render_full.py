"""Render frames [a,b) of the FULL video: approved hand-built opening (0-97.75 s) + timeline-planned shots after it.
usage (repo root, timeline.json present): python pipeline/full/render_full.py <first> <last_exclusive> <out.mp4>"""
import os, sys, json, bisect, subprocess, time
HERE = os.path.dirname(os.path.abspath(__file__))
for p in ('engine', 'part1', 'full'):
    sys.path.insert(0, os.path.join(HERE, '..', p))
from env_build import build_env, build_shots
from shots_p1 import *            # noqa
from shots_p1b import make_r1, make_r2, make_r3, make_r4, make_r5, make_r6, make_r7, make_r8, make_r9
from shots_new import make_cell, make_interrog, make_date
from captions import Captions, PHR
from caps_p1 import PHR1
from shotinfo import SHOTS
from scenes_registry import REG
from common import *

a, b, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
TL = json.load(open('timeline.json')); TOTAL = TL['total']; LEG = TL['legacy_end']
env = build_env(); rain = RainFX()
base = [list(s) for s in build_shots(env, rain)]
base[-1][1] = 30.87
LEG_SH = [(s[0], s[1], s[3]) for s in base] + [
    (30.87, 33.98, make_n1(env, rain)), (33.98, 34.70, make_bus(env, rain)), (34.70, 35.62, make_tonga(env, rain)),
    (35.62, 37.35, make_feet(env, rain)), (37.35, 42.03, make_wide(env, rain)), (42.03, 47.52, make_mtn(env, rain)),
    (47.52, 54.68, make_map(env, rain)), (54.68, 62.78, make_photos(env, rain)), (62.78, 67.69, make_rewind(env, rain)),
    (67.69, 70.58, make_r1(env, rain)), (70.58, 74.20, make_r2(env, rain)), (74.20, 78.38, make_r3(env, rain)), (78.38, 80.45, make_r4(env, rain)),
    (80.45, 85.95, make_r5(env, rain)), (85.95, 89.00, make_r6(env, rain)), (89.00, 91.70, make_r7(env, rain)), (91.70, 95.62, make_r8(env, rain)),
    (95.62, 98.00, make_r9(env, rain))]
names = ['camp_night', 'clock', 'skyline', 'storm', 'puddle', 'citylights', 'camp_track', 'hole', 'crawl', 'huddle', 'triptych', 'hands', 'tower_beam', 'knife', 'fork', 'compass', 'face']
LIB = {n: base[i][3] for i, n in enumerate(names)}
LIB.update(night_road=LEG_SH[17][2], bus=LEG_SH[18][2], tonga=LEG_SH[19][2], feet=LEG_SH[20][2], wide=LEG_SH[21][2], mountain=LEG_SH[22][2], map_old=LEG_SH[23][2],
           photos=LEG_SH[24][2], village=LEG_SH[26][2], refugees=LEG_SH[27][2], dial=LEG_SH[28][2], raid=LEG_SH[30][2], dots_map=LEG_SH[31][2], radio=LEG_SH[32][2], two_front=LEG_SH[33][2],
           cell=make_cell(env, rain), interrog=make_interrog(env, rain))
_dates = {}
caps = Captions(PHR + PHR1 + [tuple(c) for c in TL['captions']])
vig_a, vig_b = film_vignette(0.55), film_vignette(0.5)
DISS = [2.15, 3.95, 11.70, 24.85, 29.40, 37.35, 42.03, 47.52, 70.58, 74.20, 78.38]; DUR = 0.2
CH = TL['chunks']; CST = [c['t0'] for c in CH]


def leg_idx(tg):
    for i, (s, e, fn) in enumerate(LEG_SH):
        if s <= tg < e:
            return i
    return len(LEG_SH) - 1


def chunk_frame(c, tg):
    if c['shot'] == 'date':
        if c['arg'] not in _dates:
            _dates[c['arg']] = make_date(c['arg'])
        return _dates[c['arg']](tg - c['t0'], tg)
    tg0, nat, _ = SHOTS[c['shot']]
    t = min((tg - c['t0']) * c['speed'], nat)
    nm = c['shot']
    if nm not in LIB:
        LIB[nm] = REG[nm][0](env, rain)
    return LIB[nm](t, tg0 + t)


def render(tg):
    if tg < LEG:
        i = leg_idx(tg); s, e, fn = LEG_SH[i]; fr = fn(tg - s, tg)
        for c in DISS:
            if c - DUR / 2 <= tg < c + DUR / 2:
                j = [k for k, x in enumerate(LEG_SH) if abs(x[0] - c) < 1e-6]
                if j and j[0] > 0:
                    p, n = LEG_SH[j[0] - 1], LEG_SH[j[0]]
                    fr = Image.blend(p[2](tg - p[0], tg), n[2](tg - n[0], tg), smooth((tg - (c - DUR / 2)) / DUR)); break
        if 67.69 <= tg < 67.99:
            fr.alpha_composite(Image.new('RGBA', (W, H), (8, 6, 4, int(255 * (1 - (tg - 67.69) / 0.3)))))
    else:
        i = max(0, bisect.bisect_right(CST, tg) - 1); c = CH[i]
        fr = chunk_frame(c, tg)
        if i > 0 and tg - c['t0'] < 0.09:
            al = smooth((tg - (c['t0'] - 0.09)) / 0.18)
            fr = Image.blend(chunk_frame(CH[i - 1], tg), fr, al)
        elif i + 1 < len(CH) and CH[i + 1]['t0'] - tg < 0.09:
            al = smooth((tg - (CH[i + 1]['t0'] - 0.09)) / 0.18)
            fr = Image.blend(fr, chunk_frame(CH[i + 1], tg), al)
    if tg > TOTAL - 0.5:
        fr.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * min(1.0, (tg - (TOTAL - 0.5)) / 0.5)))))
    fr.alpha_composite(vig_a if tg < 30.87 else vig_b)
    caps.apply(fr, tg)
    return fr.convert('RGB')


cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
       '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', out]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE); t0 = time.time()
for n in range(a, b):
    p.stdin.write(render(n / 30.0).tobytes())
    if (n - a) % 100 == 0:
        print(n, round(time.time() - t0, 1), flush=True)
p.stdin.close(); p.wait(); print('done', a, b, round(time.time() - t0, 1))

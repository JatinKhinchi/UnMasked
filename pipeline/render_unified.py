"""Render frames [a, b) of the approved Part 1 timeline (sample 0-30.87 s + continuation).
usage: python pipeline/render_unified.py <first_frame> <last_frame_exclusive> <out.mp4>   (run from repo root)"""
import os, sys, subprocess, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, 'engine')); sys.path.insert(0, os.path.join(HERE, 'part1'))
from env_build import build_env, build_shots
from shots_p1 import *            # noqa  (also registers the extra lightning flashes)
from shots_p1b import make_r1, make_r2, make_r3, make_r4, make_r5, make_r6, make_r7, make_r8, make_r9
from captions import Captions, PHR
from caps_p1 import PHR1
from common import *

a, b, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
END_T = float(os.environ.get('END_TIME', '97.65'))


def make_r5s(env, rain):          # air raid starts at 80.45 s (shot function is written relative to 81.0 s)
    f5 = make_r5(env, rain)
    return lambda t, tg: f5(t + 0.0, tg)
env = build_env(); rain = RainFX()
base = [list(s) for s in build_shots(env, rain)]
base[-1][1] = 30.87                      # last shot of the sample runs up to the continuation
SH = [tuple(s[:1]) + (s[1], s[3]) for s in base] + [
    (30.87, 33.98, make_n1(env, rain)), (33.98, 34.70, make_bus(env, rain)), (34.70, 35.62, make_tonga(env, rain)),
    (35.62, 37.35, make_feet(env, rain)), (37.35, 42.03, make_wide(env, rain)), (42.03, 47.52, make_mtn(env, rain)),
    (47.52, 54.68, make_map(env, rain)), (54.68, 62.78, make_photos(env, rain)), (62.78, 67.69, make_rewind(env, rain)),
    (67.69, 70.58, make_r1(env, rain)), (70.58, 74.20, make_r2(env, rain)), (74.20, 78.38, make_r3(env, rain)), (78.38, 80.45, make_r4(env, rain)),
    (80.45, 85.95, make_r5s(env, rain)), (85.95, 89.00, make_r6(env, rain)), (89.00, 91.70, make_r7(env, rain)), (91.70, 95.62, make_r8(env, rain)),
    (95.62, 98.00, make_r9(env, rain))]
SH += EXTRA_SHOTS(env, rain) if 'EXTRA_SHOTS' in globals() else []
caps = Captions(PHR + PHR1)
vig_a, vig_b = film_vignette(0.55), film_vignette(0.5)
DISS = [2.15, 3.95, 11.70, 24.85, 29.40, 37.35, 42.03, 47.52, 70.58, 74.20, 78.38]; DUR = 0.2
FADE_IN = {67.69: 0.3}


def idx(tg):
    for i, (s, e, fn) in enumerate(SH):
        if s <= tg < e:
            return i
    return len(SH) - 1


def render(tg):
    i = idx(tg); s, e, fn = SH[i]; fr = fn(tg - s, tg)
    for c in DISS:
        if c - DUR / 2 <= tg < c + DUR / 2:
            j = [k for k, x in enumerate(SH) if abs(x[0] - c) < 1e-6]
            if j and j[0] > 0:
                p, n = SH[j[0] - 1], SH[j[0]]
                fr = Image.blend(p[2](tg - p[0], tg), n[2](tg - n[0], tg), smooth((tg - (c - DUR / 2)) / DUR))
            break
    for c0, dur in FADE_IN.items():
        if c0 <= tg < c0 + dur:
            fr.alpha_composite(Image.new('RGBA', (W, H), (8, 6, 4, int(255 * (1 - (tg - c0) / dur)))))
    if tg > END_T - 0.35:
        fr.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * min(1.0, (tg - (END_T - 0.35)) / 0.35)))))
    fr.alpha_composite(vig_a if tg < 30.87 else vig_b)
    caps.apply(fr, tg)
    return fr.convert('RGB')


cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
       '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', out]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE); t0 = time.time()
for n in range(a, b):
    p.stdin.write(render(n / 30.0).tobytes())
    if (n - a) % 25 == 0:
        print(n, round(time.time() - t0, 1), flush=True)
p.stdin.close(); p.wait(); print('done', a, b, round(time.time() - t0, 1))

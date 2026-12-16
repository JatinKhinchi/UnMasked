"""usage (from ic814/): python render_ic.py <first_frame> <last_exclusive> <out.mp4>   (timeline_ic.json must exist)"""
import os, sys, json, bisect, subprocess, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); os.chdir(HERE)
import sb_d
from pc import Caps, W, H, smooth
from PIL import Image
TL = json.load(open('timeline_ic.json')); SCN = TL['scenes']; TOTAL = TL['total']; ST = [s['t0'] for s in SCN]
caps = Caps([tuple(c) for c in TL['captions']])
_cache = {}


def stage(i):
    if i not in _cache:
        if len(_cache) > 4: _cache.pop(next(iter(_cache)))
        st = sb_d.SC[SCN[i]['id']](); st.nat = max(1.0, SCN[i]['t1'] - SCN[i]['t0']); _cache[i] = st
    return _cache[i]


def sframe(i, tg):
    s = SCN[i]; t = min(max(0.0, tg - s['t0']), s['t1'] - s['t0'] + 0.3)
    return stage(i).frame(t, tg).convert('RGBA')


def render(tg):
    i = max(0, bisect.bisect_right(ST, tg) - 1); fr = sframe(i, tg)
    D = 0.09
    if i > 0 and tg - SCN[i]['t0'] < D:
        fr = Image.blend(sframe(i - 1, tg), fr, smooth((tg - (SCN[i]['t0'] - D)) / (2 * D)))
    elif i + 1 < len(SCN) and SCN[i + 1]['t0'] - tg < D:
        fr = Image.blend(fr, sframe(i + 1, tg), smooth((tg - (SCN[i + 1]['t0'] - D)) / (2 * D)))
    if tg > TOTAL - 0.5: fr.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * min(1.0, (tg - (TOTAL - 0.5)) / 0.5)))))
    if tg < 0.4: fr.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * (1 - tg / 0.4)))))
    caps.apply(fr, tg)
    return fr.convert('RGB')


if __name__ == '__main__':
    a, b, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE); t0 = time.time()
    for n in range(a, b):
        p.stdin.write(render(n / 30.0).tobytes())
        if (n - a) % 100 == 0: print(n, round(time.time() - t0, 1), flush=True)
    p.stdin.close(); p.wait(); print('done', a, b, round(time.time() - t0, 1))

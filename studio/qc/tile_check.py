"""Find frames broken into repeated tiles (seen with software GL in headless Chrome). python qc/tile_check.py VIDEO [shift_px shift_py]"""
import sys, subprocess, numpy as np
W, H = 960, 540
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'scale={W}:{H}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
bad = []; i = 0
while True:
    b = p.stdout.read(W * H)
    if len(b) < W * H: break
    a = np.frombuffer(b, np.uint8).reshape(H, W).astype(np.float32)
    g = np.abs(np.diff(a, axis=0)).mean(1)  # a tile grid gives hard straight seams
    gx = np.abs(np.diff(a, axis=1)).mean(0)
    dx = min(np.abs(a[:, s:] - a[:, :-s]).mean() for s in range(380, 401))
    edge = np.abs(a[:, 390:520] - a[:, 0:130]).mean()
    if dx < 3.5: bad.append((i, round(float(dx), 2)))
    i += 1
print('frames', i, 'suspect', len(bad))
r = []
for f, _ in bad:
    if r and f - r[-1][1] <= 1: r[-1][1] = f
    else: r.append([f, f])
print('ranges', r)

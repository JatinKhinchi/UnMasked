"""Checks on the finished film against its own shot list: no two shots that look alike, no black frame in the middle
of a shot, no shot that stands still.   python check_long.py VIDEO.mp4 OUTDIR"""
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from audio_long import shots, FPS

video, out = sys.argv[1], Path(sys.argv[2]); out.mkdir(exist_ok=True)
S = shots()
starts = [round(at * FPS) for _, at, _, _ in S]
ends = starts[1:] + [round((S[-1][1] + S[-1][2]) * FPS)]
keep = {starts[i] + int((ends[i] - starts[i]) * 0.6): i for i in range(len(S))}
W, H = 64, 36
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', video, '-vf', f'scale={W}:{H}', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
mids = [None] * len(S); black = []; still = [0.0] * len(S); moved = [0] * len(S); prev = None; n = 0; si = 0
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    a = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32)
    while si + 1 < len(S) and n >= starts[si + 1]: si += 1
    if a[:28].mean() < 6 and n - starts[si] > 14 and ends[-1] - n > 45: black.append(n)
    if prev is not None and n > starts[si]:
        moved[si] += 1; still[si] += float(np.abs(a[:28] - prev[:28]).mean())  # captions sit below row 28
    if n in keep: mids[keep[n]] = a[:28]
    prev = a; n += 1
M = np.stack([m.ravel() if m is not None else np.zeros(28 * W * 3) for m in mids])
alike = []
for i in range(len(S)):
    d = np.abs(M[i + 1:] - M[i]).mean(axis=1)
    for j in np.nonzero(d < 9)[0]: alike.append((float(d[j]), i, i + 1 + int(j)))
alike.sort()
motion = [still[i] / max(1, moved[i]) for i in range(len(S))]
slow = sorted((round(motion[i], 3), S[i][0], round(starts[i] / FPS, 1)) for i in range(len(S)) if motion[i] < 0.12)
print(f'frames {n}  shots {len(S)}')
print('black frames mid-shot:', len(black), black[:20])
print('look-alike shot pairs (diff<9):', len(alike), [(round(d, 1), S[i][0], S[j][0]) for d, i, j in alike[:25]])
print('nearly still shots:', len(slow), slow[:25])
if alike:
    sheet = Image.new('RGB', (960, 270 * min(12, len(alike))))
    for r, (_, i, j) in enumerate(alike[:12]):
        for k, idx in enumerate((i, j)):
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{(starts[idx] + (ends[idx] - starts[idx]) * 0.6) / FPS:.3f}', '-i', video, '-frames:v', '1', '-vf', 'scale=480:270', str(out / 'p.png')])
            sheet.paste(Image.open(out / 'p.png').convert('RGB'), (k * 480, r * 270))
    sheet.save(out / 'alike.jpg', quality=85)

"""Post-render check on the FINAL mp4: grabs one frame from the middle of every scene and fails if any two look alike (repeat/loop)."""
import sys, json, subprocess, numpy as np
from PIL import Image
mp4 = sys.argv[1]; TL = json.load(open('timeline_ic.json')); T = []
for s in TL['scenes']:
    t = (s['t0'] + s['t1']) / 2
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', mp4, '-frames:v', '1', '-vf', 'scale=64:36', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    T.append(np.frombuffer(raw, np.uint8).reshape(36, 64, 3).astype(np.float32))
bad = [(TL['scenes'][i]['id'], TL['scenes'][j]['id']) for i in range(len(T)) for j in range(i + 1, len(T)) if np.abs(T[i] - T[j]).mean() < 6.0]
print('scenes checked', len(T), 'look-alike pairs', bad)
sys.exit(1 if bad else 0)

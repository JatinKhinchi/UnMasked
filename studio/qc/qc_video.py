"""Automated checks on an ENCODED video (does not replace looking at it).
python qc/qc_video.py VIDEO.mp4 --fps 30 --w 1920 --h 1080 [--duration SECONDS] [--cuts t1,t2,...] [--out qc_dir]
Checks: stream specs, frame count vs duration, decode errors, frozen segments, black frames, audio peak/clipping, loudness (EBU R128),
and writes frame pairs around each cut + a contact sheet so cuts and shots can be inspected by eye."""
import sys, subprocess, json, re, os, argparse
ap = argparse.ArgumentParser(); ap.add_argument('video'); ap.add_argument('--fps', type=float, default=30); ap.add_argument('--w', type=int, default=1920); ap.add_argument('--h', type=int, default=1080)
ap.add_argument('--duration', type=float); ap.add_argument('--cuts', default=''); ap.add_argument('--out', default='qc_out'); ap.add_argument('--freeze', type=float, default=4.0)
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); fails = []
def run(cmd): return subprocess.run(cmd, capture_output=True, text=True)
pr = json.loads(run(['ffprobe', '-v', 'error', '-count_packets', '-show_streams', '-show_format', '-of', 'json', a.video]).stdout)
v = next(s for s in pr['streams'] if s['codec_type'] == 'video'); au = next((s for s in pr['streams'] if s['codec_type'] == 'audio'), None)
num, den = map(int, v['r_frame_rate'].split('/')); fps = num / den; dur = float(pr['format']['duration'])
print(f"video {v['codec_name']} {v['width']}x{v['height']} {fps:g}fps  audio {au['codec_name'] if au else None}  duration {dur:.2f}s  frames {v.get('nb_read_packets')}")
if (v['width'], v['height']) != (a.w, a.h): fails.append('resolution')
if abs(fps - a.fps) > 0.01: fails.append('fps')
if not au: fails.append('no audio')
if a.duration and abs(dur - a.duration) > 0.1: fails.append(f'duration {dur:.2f} vs {a.duration}')
if abs(int(v.get('nb_read_packets', 0)) - round(dur * fps)) > 2: fails.append('frame count vs duration')
dec = run(['ffmpeg', '-v', 'error', '-i', a.video, '-f', 'null', '-']); print('decode errors:', len(dec.stderr.strip().splitlines()))
if dec.stderr.strip(): fails.append('decode errors')
fz = run(['ffmpeg', '-v', 'info', '-i', a.video, '-vf', f'freezedetect=n=-55dB:d={a.freeze}', '-an', '-f', 'null', '-']).stderr
fr = re.findall(r'freeze_start: ([\d.]+)', fz); print('frozen segments >%.1fs:' % a.freeze, fr)
if fr: fails.append('frozen video at ' + ','.join(fr[:5]))
bk = run(['ffmpeg', '-v', 'info', '-i', a.video, '-vf', 'blackdetect=d=0.5:pix_th=0.05', '-an', '-f', 'null', '-']).stderr
bl = re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', bk); print('black segments >0.5s:', bl[:6])
if au:
    ast = run(['ffmpeg', '-v', 'info', '-i', a.video, '-af', 'astats=metadata=0:reset=0,ebur128=peak=true', '-vn', '-f', 'null', '-']).stderr
    pk = re.findall(r'Peak level dB:\s+(-?[\d.inf]+)', ast); lufs = re.findall(r'I:\s+(-?[\d.]+) LUFS', ast); tp = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', ast)
    print('audio peak dB:', pk[-1] if pk else '?', ' integrated LUFS:', lufs[-1] if lufs else '?', ' true peak dBFS:', tp[-1] if tp else '?')
    if tp and float(tp[-1]) > -0.1: fails.append('audio clipping')
cuts = [float(c) for c in a.cuts.split(',') if c]
for i, c in enumerate(cuts):
    for k, off in enumerate((-0.2, 0.2)):
        run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{max(0, c + off):.3f}', '-i', a.video, '-frames:v', '1', '-vf', 'scale=480:-1', f'{a.out}/cut{i:03d}_{k}.png'])
n = 12; step = dur / (n + 1)
for i in range(n): run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{step * (i + 1):.2f}', '-i', a.video, '-frames:v', '1', '-vf', 'scale=480:-1', f'{a.out}/samp{i:02d}.png'])
from PIL import Image  # PIL tiling: ffmpeg's glob+tile filter garbled some sheets
sheet = Image.new('RGB', (480 * 4, 270 * 3))
for i in range(n):
    f = f'{a.out}/samp{i:02d}.png'
    if os.path.exists(f): sheet.paste(Image.open(f).convert('RGB').resize((480, 270)), ((i % 4) * 480, (i // 4) * 270))
sheet.save(f'{a.out}/contact.png')
print('QC', 'FAIL: ' + '; '.join(fails) if fails else 'PASS (automated part). Now LOOK at', a.out + '/contact.png', 'and the cut pairs.')
sys.exit(1 if fails else 0)

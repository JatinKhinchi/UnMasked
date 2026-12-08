"""Stage 1: find every pause in the three narration files and transcribe ~15 s windows (Hindi).
Output: align/<name>.json  with  duration, pauses[[start,end],...], windows[{t0,t1,text}]
"""
import glob, json, os, re, subprocess, wave
import numpy as np
import sherpa_onnx

MODEL = 'sherpa-onnx-whisper-small/'
rec = sherpa_onnx.OfflineRecognizer.from_whisper(
    encoder=MODEL + 'small-encoder.int8.onnx', decoder=MODEL + 'small-decoder.int8.onnx',
    tokens=MODEL + 'small-tokens.txt', language='hi', task='transcribe', num_threads=4)
os.makedirs('align', exist_ok=True)
SR = 16000
for src in sorted(glob.glob('audio/*.mp3')):
    name = os.path.splitext(os.path.basename(src))[0]
    wav = f'/tmp/{name}.wav'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-ar', str(SR), '-ac', '1', wav], check=True)
    w = wave.open(wav)
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    dur = len(x) / SR
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'silencedetect=noise=-30dB:d=0.10', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    st = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', log)]
    en = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', log)]
    pauses = [[a, b] for a, b in zip(st, en)]
    cuts = [0.0]
    for a, b in pauses:
        if a - cuts[-1] >= 13.0:
            cuts.append((a + b) / 2)
    cuts.append(dur)
    windows = []
    for i in range(len(cuts) - 1):
        t0, t1 = cuts[i], cuts[i + 1]
        s = rec.create_stream()
        s.accept_waveform(SR, x[int(t0 * SR):int(t1 * SR)])
        rec.decode_stream(s)
        windows.append(dict(t0=round(t0, 2), t1=round(t1, 2), text=s.result.text.strip()))
        print(name, round(t1, 1), '/', round(dur, 1), flush=True)
    json.dump(dict(file=name, duration=round(dur, 2), pauses=[[round(a, 2), round(b, 2)] for a, b in pauses], windows=windows),
              open(f'align/{name}.json', 'w'), ensure_ascii=False)

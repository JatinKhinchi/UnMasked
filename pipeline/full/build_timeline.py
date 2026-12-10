"""Stage 1 (runs on GitHub): align the user's ORIGINAL Hindi script to the audio (timing only from pauses),
attach the English captions + shot themes from script/story_en.txt, plan shots -> timeline.json.
Needs: audio/S_1_1.mp3 S_2.mp3 S_3.mp3, script/script_hi.txt (the full original Hindi script), script/story_en.txt"""
import os, re, sys, json, math, subprocess, unicodedata
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotinfo import SHOTS, THEMES

LEGACY_END = 97.75           # frames before this come from the approved hand-built sequence
FILES = ['audio/S_1_1.mp3', 'audio/S_2.mp3', 'audio/S_3.mp3']
END_LIMIT = float(os.environ.get('END_LIMIT', '0'))   # test mode only


def norm(t):
    t = unicodedata.normalize('NFD', t).replace('\u093c', '').replace('\u0964', ' ').replace('\u0965', ' ')
    t = re.sub(r'[^\u0900-\u097F0-9A-Za-z\s]', '', t)
    return t.split()


def syl(txt):
    txt = unicodedata.normalize('NFD', txt).replace('\u093c', '')
    n = 4 * len(re.findall(r'\d+', txt))
    for w in re.findall(r'[\u0900-\u0963]+', txt):
        k = len(re.findall(r'[\u0904-\u0914]|[\u0915-\u0939](?!\u094D)', w))
        if re.search(r'[\u0915-\u0939]$', w) and k > 1:
            k -= 1
        n += max(1, k)
    return max(1, n)


def durations():
    out = []
    for f in FILES:
        r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True)
        out.append(float(r.stdout.strip()))
    return out


def pauses(durs):
    P, off = [], 0.0
    for f, d in zip(FILES, durs):
        log = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'silencedetect=noise=-30dB:d=0.10', '-f', 'null', '-'], capture_output=True, text=True).stderr
        st = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', log)]
        en = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', log)]
        for a, b in zip(st, en):
            P.append((a + off, b + off))
        off += d
    return P


def main():
    durs = durations(); total = sum(durs)
    P = pauses(durs)
    if END_LIMIT:
        P = [p for p in P if p[1] <= END_LIMIT]
    print('audio', [round(d, 2) for d in durs], 'total', round(total, 2), 'pauses', len(P))
    # ---- script
    raw = open('script/script_hi.txt', encoding='utf-8').read().replace('\n', ' ')
    sents = [s.strip() for s in re.split(r'(?<=[\u0964?])\s*', raw) if s.strip()]
    ntoks = [norm(s) for s in sents]
    anchor = next((i for i, t in enumerate(ntoks) if t[:3] == norm('यह जंग सिर्फ़ तेरह')[:3]), None)
    if anchor is None:
        sys.exit('Could not find the sentence "यह जंग सिर्फ़ तेरह दिन चली" in script/script_hi.txt - is the full original script there?')
    S_all = list(range(anchor + 1, len(sents)))
    # ---- english lines
    en = []
    for ln in open('script/story_en.txt', encoding='utf-8'):
        if ln.startswith('#') or '|' not in ln:
            continue
        k, th, cap = [x.strip() for x in ln.split('|', 2)]
        en.append((norm(k), th, cap))
    cur, plan = anchor + 1, []
    for key, th, cap in en:
        for j in range(cur, min(len(sents), cur + 8)):
            if ntoks[j][:len(key)] == key:
                plan.append((j, th, cap)); cur = j + 1; break
        else:
            print('WARN no script sentence found for key', key)
    idx = [j for j in S_all if (END_LIMIT == 0 or True)]
    theme_of, cap_of = {}, {}
    last_theme = 'T_FACES'
    for j in idx:
        pass
    for j, th, cap in plan:
        theme_of[j], cap_of[j] = th, cap
    # ---- DP alignment of sentences (sentence ends prefer long pauses; durations ~ syllables)
    t0 = 97.75
    cand = [p for p in P if p[1] >= t0 - 0.01]
    cand = [(a, b) for a, b in cand]
    if END_LIMIT == 0:
        cand.append((total, total + 0.01))
    A = np.array([c[0] for c in cand]); B = np.array([c[1] for c in cand])
    use = [j for j in idx]
    if END_LIMIT:
        use = [j for j in idx if j < cur + 1]
    S = np.array([syl(sents[j]) for j in use], float)
    end_t = total if END_LIMIT == 0 else END_LIMIT
    rate = (end_t - t0) / S.sum()
    cum = np.cumsum(S)
    n, m = len(use), len(cand)
    BAND = 25.0
    prev_idx = np.array([-1]); prev_cost = np.array([0.0]); prev_start = np.array([t0])
    backs = []
    for i in range(n):
        exp = t0 + cum[i] * rate
        lo, hi = np.searchsorted(A, exp - BAND), np.searchsorted(A, exp + BAND)
        cur_idx = np.arange(lo, max(hi, lo + 1))
        cur_idx = cur_idx[cur_idx < m]
        dur = A[cur_idx][None, :] - prev_start[:, None]
        pd = (B[cur_idx] - A[cur_idx])[None, :]
        c = ((dur - S[i] * rate) ** 2) / S[i] * 10 - pd * 3 + prev_cost[:, None]
        c[dur <= 0.05] = 1e18
        arg = np.argmin(c, axis=0)
        costs = c[arg, np.arange(len(cur_idx))]
        backs.append((cur_idx, arg, prev_idx))
        prev_idx, prev_cost, prev_start = cur_idx, costs, B[cur_idx]
    # final: forced to audio end (full run) or best free end (test)
    if END_LIMIT == 0:
        j = int(np.argmin(np.abs(prev_idx - (m - 1))))
    else:
        j = int(np.argmin(prev_cost))
    path = []
    for i in range(n - 1, -1, -1):
        cidx, arg, pidx = backs[i]
        path.append(int(cidx[j])); j = int(arg[j])
    path = path[::-1]
    starts = [t0] + [float(B[k]) for k in path[:-1]]
    ends = [float(A[k]) for k in path]
    # ---- captions
    KEY = {'Parulkar', 'Grewal', 'Harish', 'Chati', 'Jaffa', 'Kamat', 'Kuruvila', 'Rawalpindi', 'Peshawar', 'Landi', 'Khana', 'Kotal', 'map', 'wall', 'escape', 'freedom',
           'compass', 'knife', 'fork', 'Afghan', 'Wagah', 'Torkham', 'Khyber', 'prisoners', 'pilots', 'mistake', 'solitary', 'hole', 'tonga', 'bus', 'Unmasked'}

    def hl(s):
        out = []
        for w in s.split(' '):
            core = re.sub(r'[^\w-]', '', w)
            out.append('*' + w + '*' if core in KEY and not w.startswith('*') else w)
        return ' '.join(out)
    caps, chunks, sentences = [], [], []
    ptr = {k: 0 for k in THEMES}
    last_shot, last_theme = None, 'T_FACES'
    for si, j in enumerate(use):
        s, e = starts[si], ends[si]
        th = theme_of.get(j, last_theme)
        cap = cap_of.get(j)
        sentences.append(dict(i=j, t0=round(s, 2), t1=round(e, 2), hi=sents[j][:40], theme=th))
        # caption parts, boundaries snapped to real pauses
        if cap:
            parts = [p.strip() for p in cap.split(' / ')]
            ws = np.array([len(p) for p in parts], float); ws /= ws.sum()
            bnds = [s]
            for q in range(1, len(parts)):
                tgt = s + (e - s) * ws[:q].sum()
                near = [(abs((a + b) / 2 - tgt), a, b) for a, b in P if s + 0.4 < a and b < e - 0.4 and b - a >= 0.1]
                if near:
                    d, a, b = min(near)
                    bnds.append((a, b) if d < 1.6 else (tgt, tgt))
                else:
                    bnds.append((tgt, tgt))
            bnds.append(e)
            for q, p in enumerate(parts):
                a = bnds[q] if q == 0 else bnds[q][1]
                b = bnds[q + 1] if q == len(parts) - 1 else bnds[q + 1][0]
                caps.append([round(float(a), 2), round(float(b), 2), [hl(p)]])
        # shots
        segs, dt = [], None
        seg0 = s
        code = th
        if code.startswith('DATE=') and (e - s) >= 3.2:
            txt, _, code = code[5:].partition('>')
            chunks.append(dict(t0=round(s, 2), t1=round(s + 2.4, 2), shot='date', arg=txt, speed=1.0, sfx='paper'))
            seg0 = s + 2.4
        elif code.startswith('DATE='):
            code = code.partition('>')[2]
        if code not in THEMES:
            parts = [p for p in code.split(',') if p in SHOTS and p != 'date']
            if parts:
                THEMES[code] = parts; ptr.setdefault(code, 0)
            else:
                code = 'T_FACES'
        last_theme = code
        L = e - seg0
        if L > 0.05:
            nn = max(1, int(round(L / 4.2)))
            d = L / nn
            for q in range(nn):
                lst = THEMES[code]
                for _ in range(len(lst)):
                    sh = lst[ptr[code] % len(lst)]; ptr[code] += 1
                    if sh != last_shot or len(lst) == 1:
                        break
                last_shot = sh
                nat = SHOTS[sh][1]
                sp = max(0.35, min(1.7, nat / d))
                chunks.append(dict(t0=round(seg0 + q * d, 2), t1=round(seg0 + (q + 1) * d, 2), shot=sh, arg='', speed=round(sp, 3), sfx=SHOTS[sh][2]))
    chunks[-1]['t1'] = round(end_t, 2)
    frames = int(math.ceil((end_t if END_LIMIT else total) * 30))
    json.dump(dict(total=round(end_t, 2), legacy_end=LEGACY_END, frames=frames, sentences=sentences, captions=caps, chunks=chunks), open('timeline.json', 'w'), ensure_ascii=False)
    print('sentences', n, 'captions', len(caps), 'chunks', len(chunks), 'frames', frames)
    for sidx in range(min(n, 14)):
        print(f"{starts[sidx]:7.2f}-{ends[sidx]:7.2f} {(ends[sidx]-starts[sidx])/S[sidx]:.3f}s/syl {sents[use[sidx]][:38]}")
    if os.environ.get('GITHUB_OUTPUT'):
        pass


if __name__ == '__main__':
    main()

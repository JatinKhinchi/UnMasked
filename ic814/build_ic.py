"""timeline_ic.json: scene spans (continuous, cover 0..total) + single-line English caption chunks."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from captions_en import CAP
import sb_d
raw = json.load(open(os.path.join(HERE, 'scenes_raw.json'))); total = json.load(open(os.path.join(HERE, 'beats.json')))['total']
MAXC = 62


def split_len(s):
    parts = []
    for p in s.split('|'):
        w = p.split(' '); cur = ''
        while len(p.replace('*', '')) > MAXC:
            mid = len(w) // 2; parts.append(' '.join(w[:mid])); w = w[mid:]; p = ' '.join(w)
        parts.append(p)
    return parts


scenes, caps = [], []
for i, sc in enumerate(raw):
    sid = 'S%03d' % (i + 1)
    t0 = 0.0 if i == 0 else raw[i - 1][-1]['t1'] + (sc[0]['t0'] - raw[i - 1][-1]['t1']) / 2
    scenes.append({'id': sid, 't0': t0, 'beats': [b['id'] for b in sc]})
    for b in sc:
        parts = split_len(CAP[b['id']].replace('*', '')); L = [max(1, len(p.replace('*', ''))) for p in parts]; tot = sum(L); a = b['t0']; d = max(0.3, b['t1'] - b['t0'])
        for p, l in zip(parts, L):
            e = a + d * l / tot; caps.append([round(a - 0.03, 3), round(e + 0.12, 3), p]); a = e
for i, s in enumerate(scenes):
    s['t1'] = scenes[i + 1]['t0'] if i + 1 < len(scenes) else total
    s['tags'] = list(sb_d.TAGS.get(s['id'], ()))
# captions must not overlap: trim each to next start
caps.sort(key=lambda c: c[0])
for i in range(len(caps) - 1):
    if caps[i][1] > caps[i + 1][0]: caps[i][1] = caps[i + 1][0]
json.dump({'total': total, 'frames': int(total * 30) + 1, 'scenes': scenes, 'captions': caps}, open('timeline_ic.json', 'w'), ensure_ascii=False)
print(len(scenes), 'scenes', len(caps), 'caption chunks', 'total', total, 'longest chunk', max(len(c[2]) for c in caps))

"""Forced alignment of the script onto its voiceover files (torchaudio MMS_FA). Every script word gets a time;
nothing is transcribed, so nothing can be dropped.
  python align/forced_align.py PROJECT_DIR   (needs vo1.mp3.. and script_hi.txt, writes words.json, sentences.json)"""
import json, re, subprocess, sys
import numpy as np
import torch, torchaudio, uroman
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from word_align import split_sentences

P = sys.argv[1]
# first words of each voiceover file after the first one, as written in the script
PART_STARTS = ['मैं राजमहलों में निवास', 'उसी पल महाराणा प्रताप ने अपना भारी भाला']
N99 = ('शून्य एक दो तीन चार पांच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस '
       'इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास '
       'इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी अस्सी '
       'इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे').split()
assert len(N99) == 100

def say(n):
    if n < 100: return N99[n]
    if 1100 <= n < 2000: return N99[n // 100] + ' सौ' + (' ' + say(n % 100) if n % 100 else '')
    for v, name in ((100000, 'लाख'), (1000, 'हज़ार'), (100, 'सौ')):
        if n >= v: return say(n // v) + ' ' + name + (' ' + say(n % v) if n % v else '')

def spoken(word):
    return re.sub(r'\d[\d,]*', lambda m: ' ' + say(int(m.group().replace(',', ''))) + ' ', word)

U = uroman.Uroman()
bundle = torchaudio.pipelines.MMS_FA
model = bundle.get_model(with_star=False); model.eval()
DICT = bundle.get_dict(star=None)
SR = bundle.sample_rate

def roman(word):
    r = U.romanize_string(spoken(word), lcode='hin').lower()
    return ''.join(c for c in r if c in DICT and c != '-')

def decode(path, rate):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(rate), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

def emissions(x):
    """log-probabilities for the whole file, computed in 30 s pieces with 2 s of context on each side"""
    out, step, pad = [], 30 * SR, 2 * SR
    for s in range(0, len(x), step):
        a, b = max(0, s - pad), min(len(x), s + step + pad)
        with torch.inference_mode(): e, _ = model(torch.from_numpy(x[a:b].copy())[None])
        per = (b - a) / e.shape[1]  # samples per frame
        i0, i1 = int(round((s - a) / per)), int(round((min(len(x), s + step) - a) / per))
        out.append(e[0, i0:i1])
        print('.', end='', flush=True)
    return torch.log_softmax(torch.cat(out), -1)

text = open(f'{P}/script_hi.txt', encoding='utf-8').read()
sents = split_sentences(text)
words = [(w, i) for i, s in enumerate(sents) for w in s.split()]
norm = lambda s: re.sub(r'\s+', ' ', s)
joined = norm(' '.join(w for w, _ in words))
cuts = [0]
for start in PART_STARTS:
    at = joined.find(start)
    assert at >= 0, f'part start not found: {start}'
    cuts.append(len(joined[:at].split()))
cuts.append(len(words))

result, offset = [], 0.0
for part in (1, 2, 3):
    chunk = words[cuts[part - 1]:cuts[part]]
    x = decode(f'{P}/vo{part}.mp3', SR)
    E = emissions(x)
    per = len(x) / SR / E.shape[0]  # seconds per frame
    tokens, spans_of = [], []
    for w, _ in chunk:
        r = roman(w)
        spans_of.append((len(tokens), len(tokens) + len(r)))
        tokens += [DICT[c] for c in r]
    aligned, scores = torchaudio.functional.forced_align(E[None], torch.tensor([tokens], dtype=torch.int32), blank=0)
    spans = torchaudio.functional.merge_tokens(aligned[0], scores[0].exp())
    assert len(spans) == len(tokens), (len(spans), len(tokens))
    prev = 0.0
    for (w, sid), (a, b) in zip(chunk, spans_of):
        if b > a:
            s, e = spans[a].start * per, spans[b - 1].end * per
            sc = float(np.mean([sp.score for sp in spans[a:b]]))
            prev = e
        else:
            s = e = prev; sc = 1.0
        result.append({'w': w, 's': round(s + offset, 3), 'e': round(e + offset, 3), 'p': round(sc, 3), 'part': part, 'sid': sid + 1})
    # the offset of the next file comes from the decoded length, exactly as the audio is joined later
    offset += len(decode(f'{P}/vo{part}.mp3', 48000)) / 48000
    print(f'\npart {part}: {len(chunk)} words, mean score {np.mean([r["p"] for r in result if r["part"] == part]):.2f}')

json.dump({'duration': round(offset, 3), 'words': result}, open(f'{P}/words.json', 'w'), ensure_ascii=False, indent=0)
out, low = [], []
for i, s in enumerate(sents):
    ws = [r for r in result if r['sid'] == i + 1]
    sc = float(np.mean([r['p'] for r in ws]))
    out.append({'id': i + 1, 'text': s, 't0': ws[0]['s'], 't1': ws[-1]['e'], 'score': round(sc, 2)})
    if sc < 0.4: low.append((i + 1, round(sc, 2), ws[0]['s'], s[:60]))
json.dump(out, open(f'{P}/sentences.json', 'w'), ensure_ascii=False, indent=1)
print('sentences', len(out), 'low score', len(low))
for l in low: print(l)

"""Word-level alignment of a voiceover against its script (faster-whisper, local).
  python align/word_align.py transcribe AUDIO OUT_words.json [--lang hi] [--model small]
  python align/word_align.py map WORDS.json SCRIPT.txt OUT_sentences.json
  python align/word_align.py skeleton SENTENCES.json OUT_shotplan.json
'transcribe' needs the Whisper weights from huggingface.co (run on a machine/CI runner that can reach it).
'map' pairs each script sentence with the spoken words (difflib on normalised tokens) and never edits the script."""
import sys, json, re, difflib, argparse

def norm(w): return re.sub(r'[^\w\u0900-\u097F]+', '', w.lower())

def transcribe(audio, out, lang, model):
    from faster_whisper import WhisperModel
    m = WhisperModel(model, device='cpu', compute_type='int8')
    segs, info = m.transcribe(audio, language=lang, word_timestamps=True, vad_filter=False, beam_size=5)
    words = [{'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3), 'p': round(w.probability, 3)} for sg in segs for w in sg.words]
    json.dump({'audio': audio, 'language': info.language, 'duration': info.duration, 'model': model, 'words': words}, open(out, 'w'), ensure_ascii=False, indent=1)
    print('words', len(words), 'duration', round(info.duration, 1))

def split_sentences(text):
    parts = re.split(r'(?<=[।.!?])\s+|\n+', text); return [p.strip() for p in parts if p.strip()]

def map_script(words_json, script, out):
    W = json.load(open(words_json))['words']; sents = split_sentences(open(script, encoding='utf-8').read())
    sw = [norm(w['w']) for w in W]; tok, owner = [], []
    for i, s in enumerate(sents):
        for t in s.split():
            n = norm(t)
            if n: tok.append(n); owner.append(i)
    sm = difflib.SequenceMatcher(None, tok, sw, autojunk=False); span = {}
    for a, b, n in sm.get_matching_blocks():
        for k in range(n):
            i = owner[a + k]; lo, hi = span.get(i, (10 ** 9, -1)); span[i] = (min(lo, b + k), max(hi, b + k))
    res, prev_end = [], 0.0
    for i, s in enumerate(sents):
        if i in span: lo, hi = span[i]; t0, t1 = W[lo]['s'], W[hi]['e']; conf = 'matched'
        else: t0, t1, conf = prev_end, prev_end, 'UNMATCHED - check by ear'
        res.append({'id': i + 1, 'text': s, 't0': t0, 't1': t1, 'status': conf}); prev_end = t1
    bad = [r['id'] for r in res if r['status'] != 'matched']
    json.dump(res, open(out, 'w'), ensure_ascii=False, indent=1); print('sentences', len(res), 'unmatched', bad)

def skeleton(sent_json, out):
    S = json.load(open(sent_json)); plan = []
    for s in S:
        plan.append({'id': 'B%03d' % s['id'], 't0': s['t0'], 't1': s['t1'], 'said': s['text'],
                     'visible': '', 'action_start': 's+0.0', 'camera': '', 'sound': '', 'new_view': True, 'check': s['status']})
    json.dump(plan, open(out, 'w'), ensure_ascii=False, indent=1); print('beats', len(plan))

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('cmd'); ap.add_argument('a'); ap.add_argument('b'); ap.add_argument('c', nargs='?'); ap.add_argument('--lang', default='hi'); ap.add_argument('--model', default='small')
    x = ap.parse_args()
    if x.cmd == 'transcribe': transcribe(x.a, x.b, x.lang, x.model)
    elif x.cmd == 'map': map_script(x.a, x.b, x.c)
    elif x.cmd == 'skeleton': skeleton(x.a, x.b)

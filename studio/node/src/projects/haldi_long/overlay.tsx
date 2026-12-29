// English captions, one line at a time, timed from the Hindi word times of each sentence.
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {EN} from './captions';
import {SENTS, WORDS} from './timing';

const fontHandle = delayRender('font');
new FontFace('Lora', `url(${staticFile('fonts/Lora.ttf')})`, {weight: '400 700'}).load().then(f => { (document.fonts as any).add(f); continueRender(fontHandle); });

const MAX = 58;
// split an English sentence into lines of at most MAX characters, preferring punctuation
const lines = (s: string): string[] => {
  if (s.replace(/\*/g, '').length <= MAX) return [s];
  const words = s.split(' ');
  const n = Math.ceil(s.replace(/\*/g, '').length / (MAX - 8));
  const target = s.length / n;
  const out: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && (next.replace(/\*/g, '').length > MAX || (cur.length >= target * 0.6 && /[,;:—.!?]\*?$/.test(cur) && out.length < n - 1) || (next.length > target * 1.12 && out.length < n - 1))) { out.push(cur); cur = w; } else cur = next;
  }
  if (cur) out.push(cur);
  // keep a gold mark open across a break
  let open = false;
  return out.map(l => { let t = (open ? '*' : '') + l; if ((t.match(/\*/g)?.length ?? 0) % 2) { open = true; t += '*'; } else open = false; return t; });
};

type Cap = [number, number, string];
export const CAPS: Cap[] = (() => {
  const caps: Cap[] = [];
  SENTS.forEach((s, i) => {
    const text = EN[i];
    if (!text) return;
    const parts = lines(text);
    const ws = WORDS.filter(w => w.sid === s.id);
    const total = parts.reduce((a, p) => a + p.length, 0);
    let done = 0, start = s.t0;
    parts.forEach((p, k) => {
      done += p.length;
      let end = s.t1;
      if (k < parts.length - 1) {
        const at = Math.round((done / total) * ws.length);
        let best = Math.min(ws.length - 1, Math.max(1, at)), gap = -1;
        for (let j = Math.max(1, at - 2); j <= Math.min(ws.length - 1, at + 2); j++) { const g = ws[j].s - ws[j - 1].e; if (g > gap + 0.04) { gap = g; best = j; } }
        end = ws[best].s;
      }
      if (end > start) caps.push([start, end, p]);
      start = end;
    });
  });
  // hold each caption a moment into the pause that follows it
  for (let i = 0; i < caps.length; i++) caps[i][1] = Math.min(caps[i][1] + 0.35, caps[i + 1]?.[0] ?? caps[i][1] + 0.6);
  return caps;
})();

export const Captions: React.FC<{time: number}> = ({time}) => {
  const cap = CAPS.find(c => time >= c[0] - 0.05 && time < c[1] - 0.05);
  if (!cap) return null;
  const plain = cap[2].replace(/\*/g, '');
  const size = Math.min(52, Math.floor(3100 / Math.max(plain.length, 1)));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 62, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: 'Lora', fontWeight: 700, fontSize: size, color: '#fff8ea',
        WebkitTextStroke: '7px rgba(20,9,3,0.92)', paintOrder: 'stroke fill', textShadow: '0 4px 14px rgba(0,0,0,0.85)', opacity: Math.min(1, (time - cap[0] + 0.05) / 0.12)}}>
        {cap[2].split('*').map((p, i) => <span key={i} style={{color: i % 2 ? '#ffc94d' : undefined}}>{p}</span>)}
      </div>
    </AbsoluteFill>
  );
};

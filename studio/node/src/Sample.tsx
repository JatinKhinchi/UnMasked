import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';

const W = 1920, H = 1080;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (c1: number[], c2: number[], t: number) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(',')})`;
const seg = (f: number, a: number, b: number) => ease(cl((f - a) / (b - a)));

const Sky: React.FC<{top: number[]; bot: number[]}> = ({top, bot}) => (
  <>
    <defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`rgb(${top})`} /><stop offset="1" stopColor={`rgb(${bot})`} /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#sk)" />
  </>
);
const Hills: React.FC<{y: number; col: string; amp: number; seed: number; dx?: number}> = ({y, col, amp, seed, dx = 0}) => {
  let d = `M ${-200 + dx} ${H + 50}`;
  for (let x = -200; x <= W + 200; x += 80) d += ` L ${x + dx} ${y - amp * (0.5 + 0.5 * Math.sin(x * 0.004 + seed) + 0.4 * rnd(x + seed))}`;
  return <path d={d + ` L ${W + 200 + dx} ${H + 50} Z`} fill={col} />;
};
const Bird: React.FC<{x: number; y: number; f: number; s: number}> = ({x, y, f, s}) => {
  const fl = Math.sin(f * 0.45 + s) * 9;
  return <path d={`M ${x - 16} ${y + fl} Q ${x - 7} ${y - 6} ${x} ${y} Q ${x + 7} ${y - 6} ${x + 16} ${y + fl}`} stroke="#2b1c14" strokeWidth={3} fill="none" strokeLinecap="round" />;
};
const Person: React.FC<{x: number; y: number; f: number; c: string; dir?: number; sc?: number; carry?: boolean}> = ({x, y, f, c, dir = 1, sc = 1, carry}) => {
  const sw = Math.sin(f * 0.35) * 14;
  return (
    <g transform={`translate(${x},${y}) scale(${dir * sc},${sc})`}>
      <path d={`M -6 -40 L ${-10 + sw} 0 L ${-2 + sw} 0 L 2 -40 Z`} fill="#3a2418" />
      <path d={`M 2 -40 L ${8 - sw} 0 L ${16 - sw} 0 L 10 -40 Z`} fill="#2e1b12" />
      <path d="M -12 -44 L -8 -92 Q 4 -100 16 -92 L 14 -44 Z" fill={c} />
      <path d={`M 12 -88 L ${carry ? 26 : 22 + sw * 0.4} ${carry ? -108 : -62} L ${carry ? 32 : 28 + sw * 0.4} ${carry ? -102 : -64} L 18 -84 Z`} fill="#9a5b3a" />
      <circle cx={2} cy={-108} r={13} fill="#a8623c" />
      <path d="M -11 -110 Q 2 -128 15 -110 Q 6 -116 -11 -110 Z" fill="#1a0f0a" />
      {carry && <path d="M 14 -118 L 52 -118 L 46 -100 L 20 -100 Z" fill="#7a4b2c" />}
    </g>
  );
};
const Brick: React.FC<{x: number; y: number; w: number; h: number; p: number; col: string; seed: number}> = ({x, y, w, h, p, col, seed}) => {
  const rows = Math.floor(h / 22), vis = Math.floor(rows * p), out = [];
  for (let r = 0; r < vis; r++) {
    const off = r % 2 ? 22 : 0;
    out.push(<rect key={r} x={x} y={y + h - (r + 1) * 22} width={w} height={21} fill={col} opacity={0.92 + 0.08 * rnd(seed + r)} />);
    for (let k = off; k < w; k += 44) out.push(<rect key={`${r}-${k}`} x={x + k} y={y + h - (r + 1) * 22} width={2} height={21} fill="#00000026" />);
  }
  return <>{out}</>;
};

// ---- Shot 1: dawn over river valley
const Shot1: React.FC<{f: number}> = ({f}) => {
  const t = f / 150, sunY = lerp(760, 330, seg(f, 0, 140)), tt = seg(f, 0, 140);
  return (
    <g>
      <Sky top={[lerp(34, 226, tt), lerp(40, 160, tt), lerp(70, 96, tt)]} bot={[lerp(120, 250, tt), lerp(70, 205, tt), lerp(80, 140, tt)]} />
      <circle cx={1100} cy={sunY} r={170} fill="#ffd9a0" opacity={0.25} />
      <circle cx={1100} cy={sunY} r={95} fill="#fff1c9" />
      {[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx={(300 + i * 450 + f * (0.4 + i * 0.1)) % 2300 - 200} cy={170 + (i % 3) * 70} rx={200} ry={26} fill="#f6d8b4" opacity={0.35} />)}
      <Hills y={640} col="#6e5a5a" amp={140} seed={1} dx={-f * 0.15} />
      <Hills y={720} col="#5a4a3a" amp={100} seed={4} dx={-f * 0.3} />
      <path d={`M 0 800 Q 700 760 1400 790 T ${W} 780 L ${W} ${H} L 0 ${H} Z`} fill="#c28f58" />
      <path d={`M -100 860 Q 600 800 1300 850 T ${W + 100} 830 L ${W + 100} 960 Q 1200 930 600 960 T -100 940 Z`} fill="#4f7f8c" />
      {Array.from({length: 22}).map((_, i) => { const x = i * 95 + (f * 3 + i * 40) % 95 - 95; return <rect key={i} x={x} y={880 + (i % 3) * 22} width={60} height={3} fill="#f7dcae" opacity={0.5} />; })}
      <path d={`M 0 ${H} L 0 960 Q 500 920 1100 975 T ${W} 950 L ${W} ${H} Z`} fill="#3b2a1e" />
      {Array.from({length: 40}).map((_, i) => { const x = i * 50 + rnd(i) * 30; const sw = Math.sin(f * 0.07 + i) * 8; return <path key={i} d={`M ${x} 1000 Q ${x + sw} 950 ${x + sw * 1.6} ${920 - rnd(i + 9) * 50}`} stroke="#243016" strokeWidth={4} fill="none" />; })}
      {[0, 1, 2, 3, 4, 5, 6].map(i => <Bird key={i} x={((f * (3 + i * 0.4) + i * 260) % 2200) - 150} y={200 + (i % 4) * 55 + Math.sin(f * 0.05 + i) * 12} f={f} s={i} />)}
      <Person x={1500 - f * 0.8} y={1010} f={f} c="#b8452b" dir={-1} sc={1.5} />
    </g>
  );
};
// ---- Shot 2: city rising
const Shot2: React.FC<{f: number}> = ({f}) => {
  const bs = [[260, 520, 300, 330, 0], [640, 560, 260, 290, 20], [960, 480, 340, 370, 45], [1360, 580, 280, 270, 70], [1700, 540, 240, 310, 95]];
  return (
    <g>
      <Sky top={[120, 150, 175]} bot={[245, 214, 160]} />
      <circle cx={1500} cy={250} r={80} fill="#fff0c4" opacity={0.9} />
      <Hills y={760} col="#a58f72" amp={90} seed={9} dx={-f * 0.2} />
      <rect y={850} width={W} height={H} fill="#b78a56" />
      {bs.map(([x, y, w, h, d], i) => { const p = seg(f, d, d + 60); return (
        <g key={i}>
          <Brick x={x} y={850 - h} w={w} h={h} p={p} col={i % 2 ? '#9c4f33' : '#b0603c'} seed={i * 7} />
        </g>); })}
      {/* scaffold + flat roofs once done */}
      {bs.map(([x, y, w, h, d], i) => { const p = seg(f, d + 50, d + 80); return <rect key={i} x={x - 8} y={850 - h - 8} width={w + 16} height={14} fill="#5d3322" opacity={p} />; })}
      {bs.map(([x, y, w, h, d], i) => <g key={'s' + i} opacity={1 - seg(f, d + 55, d + 75)}><rect x={x - 14} y={850 - h} width={5} height={h} fill="#4a3220" /><rect x={x + w + 9} y={850 - h} width={5} height={h} fill="#4a3220" /></g>)}
      {[0, 1, 2, 3, 4, 5].map(i => { const cyc = ((f * 2.2 + i * 160) % 960); const up = (Math.floor((f * 2.2 + i * 160) / 960) % 2) === 0; const x = 300 + i * 270 + (i % 2 ? cyc * 0.05 : -cyc * 0.05); return <Person key={i} x={x} y={900 + (i % 2) * 70} f={f + i * 7} c={['#c9892b', '#8a2b2b', '#3f6a74', '#d6c29a', '#6b4a8a', '#a35a2a'][i]} dir={i % 2 ? -1 : 1} sc={1.25 + (i % 2) * 0.15} carry={i % 2 === 0} />; })}
      <Hills y={1100} col="#7b5334" amp={30} seed={3} />
      {Array.from({length: 16}).map((_, i) => <circle key={i} cx={(i * 140 + f * 1.5) % 2000} cy={860 + rnd(i) * 150} r={3} fill="#e8c78a" opacity={0.5} />)}
      {[0, 1, 2].map(i => <Bird key={i} x={((f * 4 + i * 400) % 2300) - 150} y={160 + i * 60} f={f} s={i} />)}
    </g>
  );
};
// ---- Shot 3: street with drains
const Shot3: React.FC<{f: number}> = ({f}) => {
  const flow = (f * 6) % 80;
  return (
    <g>
      <Sky top={[150, 190, 205]} bot={[250, 224, 176]} />
      {[0, 1, 2, 3].map(i => <Brick key={i} x={-60 + i * 520} y={300} w={440} h={500} p={1} col={i % 2 ? '#a65536' : '#b8693f'} seed={i * 5} />)}
      {[0, 1, 2, 3].map(i => <g key={'d' + i}><rect x={80 + i * 520} y={520} width={90} height={150} fill="#2a170f" /><rect x={300 + i * 520} y={420} width={70} height={60} fill="#2a170f" /><rect x={-60 + i * 520} y={280} width={440} height={26} fill="#5d3322" /></g>)}
      <rect y={800} width={W} height={280} fill="#c99a62" />
      <rect y={800} width={W} height={10} fill="#8d6137" />
      {/* drain cutaway */}
      <rect y={830} width={W} height={110} fill="#43301f" />
      <rect y={850} width={W} height={60} fill="#1f120b" />
      {Array.from({length: 30}).map((_, i) => <rect key={i} x={i * 80 - 80 + flow} y={872} width={44} height={12} rx={6} fill="#6aa5b4" opacity={0.85} />)}
      
      {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M ${240 + i * 380} 810 L ${240 + i * 380} ${850}`} stroke="#6aa5b4" strokeWidth={6} opacity={0.5 + 0.5 * Math.sin(f * 0.2 + i)} />)}
      {/* ox cart */}
      {(() => { const cx = ((f * 4.2) % 2700) - 500; return (
        <g transform={`translate(${cx},0)`}>
          <circle cx={170} cy={780} r={52} fill="none" stroke="#4a2e1a" strokeWidth={9} transform={`rotate(${f * 4} 170 780)`} />
          <path d={`M 170 780 L ${170 + Math.cos(f * 0.0698 * 2) * 50} ${780 + Math.sin(f * 0.0698 * 2) * 50}`} stroke="#4a2e1a" strokeWidth={6} />
          <rect x={60} y={690} width={220} height={60} fill="#8a5a33" />
          <rect x={280} y={735} width={140} height={10} fill="#4a2e1a" />
          <ellipse cx={500} cy={720} rx={96} ry={52} fill="#e2d5bd" /><rect x={420} y={745 + Math.sin(f * 0.4) * 3} width={14} height={62} fill="#d2c3a8" /><rect x={560} y={745 - Math.sin(f * 0.4) * 3} width={14} height={62} fill="#d2c3a8" />
          <ellipse cx={612} cy={685} rx={34} ry={28} fill="#e2d5bd" /><path d="M 600 665 L 585 625 M 628 665 L 640 628" stroke="#b9a88a" strokeWidth={7} />
        </g>); })()}
      {[0, 1, 2, 3].map(i => <Person key={i} x={((i * 620 - f * (1.6 + i * 0.5)) % 2300 + 2300) % 2300 - 150} y={790 + (i % 2) * 14} f={f + i * 11} c={['#2f5e6b', '#b98a2e', '#9c3a2c', '#5a7a3a'][i]} dir={-1} sc={1.4} carry={i === 1} />)}
    </g>
  );
};
// ---- Shot 4: dusk, silence
const Shot4: React.FC<{f: number}> = ({f}) => {
  const tt = seg(f, 0, 110), fade = seg(f, 60, 140);
  const lights = Array.from({length: 18}).map((_, i) => ({x: 250 + i * 80 + rnd(i) * 30, y: 640 + rnd(i + 3) * 90, off: 20 + rnd(i + 7) * 100}));
  return (
    <g>
      <Sky top={[lerp(70, 14, tt), lerp(55, 18, tt), lerp(95, 40, tt)]} bot={[lerp(230, 70, tt), lerp(120, 50, tt), lerp(80, 70, tt)]} />
      {Array.from({length: 70}).map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 50) * 480} r={1 + rnd(i + 9) * 2} fill="#fff" opacity={tt * (0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i)))} />)}
      <circle cx={1400} cy={lerp(520, 230, tt)} r={70} fill="#f3e9cf" opacity={tt} />
      <Hills y={720} col="#2a2230" amp={80} seed={6} />
      {[[300, 640, 260, 190], [640, 600, 220, 230], [900, 660, 300, 170], [1280, 620, 240, 210], [1580, 650, 260, 180]].map(([x, y, w, h], i) => (
        <g key={i}><rect x={x} y={y} width={w} height={h} fill="#3a2a2a" /><path d={`M ${x} ${y + 60} L ${x + w * 0.3} ${y + 40} L ${x + w * 0.5} ${y + 80} L ${x + w * 0.7} ${y + 30} L ${x + w} ${y + 70} L ${x + w} ${y} L ${x} ${y} Z`} fill="#2a2230" opacity={fade * 0.9} /></g>))}
      {lights.map((l, i) => <rect key={i} x={l.x} y={l.y} width={16} height={22} fill="#ffcf7a" opacity={f < l.off ? 0.95 : Math.max(0, 0.95 - (f - l.off) * 0.08)} />)}
      <path d={`M 0 ${H} L 0 880 Q 600 ${850 + fade * 30} 1200 880 T ${W} 860 L ${W} ${H} Z`} fill="#8b6a46" />
      <path d={`M 0 ${H} L 0 950 Q 700 ${920 + fade * 40} 1400 950 T ${W} 940 L ${W} ${H} Z`} fill="#6d5036" />
      {Array.from({length: 50}).map((_, i) => <ellipse key={i} cx={(i * 90 + f * (6 + (i % 4) * 2)) % 2200 - 100} cy={780 + rnd(i) * 250} rx={26 + rnd(i + 2) * 30} ry={3} fill="#c9a979" opacity={0.25 + 0.3 * fade} />)}
      <rect width={W} height={H} fill="#3a4a63" opacity={0.12 * fade} />
    </g>
  );
};

const cam = (shot: number, f: number): string => {
  const p = f / 150, cx = W / 2, cy = H / 2;
  const def = [
    {s: [1.0, 1.14], x: [40, -60], y: [-10, 0]},   // slow push
    {s: [1.18, 1.0], x: [-120, 60], y: [0, 10]},   // pull + pan
    {s: [1.05, 1.05], x: [0, 0], y: [0, 0]},        // locked, tracking by content
    {s: [1.0, 1.0], x: [0, 0], y: [0, 0]},          // pull back handled below
  ][shot];
  let s = lerp(def.s[0], def.s[1], ease(p)), x = lerp(def.x[0], def.x[1], ease(p)), y = lerp(def.y[0], def.y[1], ease(p));
  if (shot === 3) { s = lerp(1.25, 1.0, ease(p)); y = lerp(-90, 0, ease(p)); }
  if (shot === 2) { x = lerp(-90, 90, p); }
  return `translate(${cx + x},${cy + y}) scale(${s}) translate(${-cx},${-cy})`;
};

const CAPS: {t0: number; t1: number; parts: [string, boolean][]}[] = [
  {t0: 0.3, t1: 4.8, parts: [['Four thousand five hundred years ago, a ', false], ['river valley', true], [' woke up.', false]]},
  {t0: 5.3, t1: 9.8, parts: [['Here, people began to raise a city of ', false], ['baked brick', true], ['.', false]]},
  {t0: 10.3, t1: 14.8, parts: [['Straight streets. ', false], ['Drains', true], [' under every house.', false]]},
  {t0: 15.3, t1: 19.8, parts: [['Then the river moved on, and the city ', false], ['fell silent', true], ['.', false]]},
];

export const Sample: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = Math.min(3, Math.floor(frame / 150)), f = frame - shot * 150;
  const Sc = [Shot1, Shot2, Shot3, Shot4][shot];
  const t = frame / 30;
  const cap = CAPS.find(c => t >= c.t0 && t <= c.t1);
  const a = cap ? Math.min(cl((t - cap.t0) / 0.35), cl((cap.t1 - t) / 0.35)) : 0;
  const cutFlash = shot > 0 && f < 6 ? 1 - f / 6 : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <g transform={cam(shot, f)}><Sc f={f} /></g>
        <defs><radialGradient id="vg"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.5" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#vg)" />
        <rect width={W} height={H} fill="#fff" opacity={cutFlash * 0.25} />
      </svg>
      {cap && (
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 86, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 10}px)`, whiteSpace: 'nowrap', fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 56, letterSpacing: 0.5, color: '#fff8e6', textShadow: '0 3px 10px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.9)'}}>
          {cap.parts.map(([s, hl], i) => <span key={i} style={{color: hl ? '#ffc94d' : undefined}}>{s}</span>)}
        </div>
      )}
    </AbsoluteFill>
  );
};

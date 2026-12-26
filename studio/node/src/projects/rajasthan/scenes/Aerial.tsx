import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {W, H, rnd, seg} from '../components/util';
import {Dust, Grade, Credit} from '../components/Atmosphere';
import {ChapterTag} from '../components/Text';

const ridge = (y: number, amp: number, seed: number) => {
  let d = `M -200 ${H}`;
  for (let x = -200; x <= W + 200; x += 48) d += ` L ${x} ${y - amp * (0.55 * Math.abs(Math.sin(x * 0.0031 + seed)) + 0.3 * Math.abs(Math.sin(x * 0.011 + seed * 3)) + 0.15 * rnd(x + seed))}`;
  return d + ` L ${W + 200} ${H} Z`;
};

// Oblique flyover: terrain bands are projected toward the viewer so the ground moves under the camera.
export const Aerial: React.FC = () => {
  const f = useCurrentFrame();
  const hz = 430 - 90 * seg(f, 0, 165); // camera tilts down
  const zoom = 1.06 + f * 0.0005;
  const N = 34;
  const bands = Array.from({length: N}).map((_, k) => {
    const id = k + Math.floor(f * 0.075);
    const z = (k + ((f * 0.075) % 1)) / N;
    return {id: k - Math.floor(f * 0.075), z, uid: id};
  });
  const riverX = (z: number) => W * 0.56 + Math.sin((1 - z) * 7 + 1.3) * 230 * z + Math.sin((1 - z) * 17) * 60 * z + (z - 0.4) * -380;
  const riverPts = Array.from({length: 40}).map((_, i) => { const z = i / 39; const y = hz + (H - hz) * z * z; return {x: riverX(z), y, w: 3 + 120 * z * z}; });
  const river = 'M ' + riverPts.map(p => `${p.x - p.w / 2} ${p.y}`).join(' L ') + ' L ' + [...riverPts].reverse().map(p => `${p.x + p.w / 2} ${p.y}`).join(' L ') + ' Z';
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="a-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1626" /><stop offset="0.6" stopColor="#4a3f52" /><stop offset="1" stopColor="#e3a866" /></linearGradient>
          <linearGradient id="a-gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c08a58" /><stop offset="0.45" stopColor="#9a6a3e" /><stop offset="1" stopColor="#4d321d" /></linearGradient>
          <radialGradient id="a-sun"><stop offset="0" stopColor="#fff3cf" /><stop offset="0.12" stopColor="#ffd98f" /><stop offset="1" stopColor="#ffb65c" stopOpacity="0" /></radialGradient>
          <linearGradient id="a-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8b074" stopOpacity="0" /><stop offset="0.5" stopColor="#e8b074" stopOpacity="0.75" /><stop offset="1" stopColor="#e8b074" stopOpacity="0" /></linearGradient>
        </defs>
        <g transform={`translate(${W / 2},${H / 2}) scale(${zoom}) translate(${-W / 2},${-H / 2})`}>
          <rect x={-100} y={-100} width={W + 200} height={H + 200} fill="url(#a-sky)" />
          <circle cx={1330} cy={hz - 70} r={360} fill="url(#a-sun)" />
          <path d={ridge(hz + 10, 150, 2)} fill="#5d4650" transform={`translate(${-f * 0.1},0)`} />
          <path d={ridge(hz + 30, 90, 5)} fill="#7a5243" transform={`translate(${-f * 0.22},0)`} />
          <rect x={-100} y={hz + 14} width={W + 200} height={H} fill="url(#a-gnd)" />
          {bands.map(b => {
            const y = hz + 16 + (H - hz) * b.z * b.z;
            const amp = 4 + 60 * b.z * b.z;
            const ph = rnd(b.id + 500) * 7;
            let d = `M -150 ${y}`;
            for (let x = -150; x <= W + 150; x += 60) d += ` L ${x} ${y + Math.sin(x * (0.004 + rnd(b.id) * 0.004) + ph) * amp}`;
            return (
              <g key={b.id} opacity={Math.min(1, b.z * 2.2) * (1 - seg(b.z, 0.93, 1))}>
                <path d={d + ` L ${W + 150} ${y + amp * 2.4} L -150 ${y + amp * 2.4} Z`} fill={rnd(b.id + 9) > 0.5 ? '#3f2715' : '#5a3a1f'} opacity={0.33} />
                <path d={d} fill="none" stroke="#f1c583" strokeWidth={1 + 4 * b.z} opacity={0.55} />
              </g>
            );
          })}
          <path d={river} fill="#8a7a5c" />
          <path d={river} fill="#2f6b78" opacity={0.5} />
          <path d={'M ' + riverPts.map(p => `${p.x} ${p.y}`).join(' L ')} fill="none" stroke="#bfe6e0" strokeWidth={2.5} strokeDasharray="26 60" strokeDashoffset={-f * 3} opacity={0.6} />
          {Array.from({length: 150}).map((_, i) => {
            const z = (rnd(i + 30) + f * 0.0022) % 1;
            const y = hz + 20 + (H - hz) * z * z;
            const side = rnd(i + 31) > 0.5 ? 1 : -1;
            const x = riverX(z) + side * (20 + 120 * z * z + rnd(i + 32) * 160 * z);
            const s = 2 + 20 * z * z;
            return <g key={i} opacity={Math.min(1, z * 3)}><ellipse cx={x + s} cy={y + s * 0.3} rx={s * 1.6} ry={s * 0.35} fill="#1c120a" opacity={0.35} /><ellipse cx={x} cy={y - s * 0.4} rx={s} ry={s * 0.7} fill={i % 3 ? '#46522a' : '#5f6330'} /></g>;
          })}
          <rect x={-100} y={hz - 60} width={W + 200} height={190} fill="url(#a-haze)" />
          {[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx={((i * 520 + f * (1 + i * 0.3)) % 2500) - 250} cy={90 + i * 37} rx={260} ry={20} fill="#e8b98a" opacity={0.16} />)}
          {[0, 1, 2, 3, 4, 5, 6].map(i => { const x = 300 + i * 46 + f * 3.4, y = 330 + Math.abs(i - 3) * 22 - f * 0.4, w = Math.sin(f * 0.4 + i) * 9; return <path key={i} d={`M ${x - 17} ${y + w} Q ${x - 7} ${y - 6} ${x} ${y} Q ${x + 7} ${y - 6} ${x + 17} ${y + w}`} stroke="#1d120c" strokeWidth={3} fill="none" />; })}
        </g>
      </svg>
      <Dust seed={1} />
      <Grade />
      <ChapterTag title="RAJASTHAN" sub="NORTH-WESTERN INDIA" from={25} to={165} />
      <Credit text="Illustrative landscape" />
    </AbsoluteFill>
  );
};

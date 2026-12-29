// Parchment maps: coastline only (no modern borders). Places are approximate; coloured areas show the story, not surveys.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
// @ts-ignore
import world from 'world-atlas/land-50m.json';
import {clamp, lerp, rnd, seg} from '../haldighati/util';
import {C, S, V} from './core';

export type LL = [number, number];
export const PL: Record<string, LL> = {
  fergana: [71.8, 40.4], kabul: [69.2, 34.5], panipat: [76.97, 29.39], delhi: [77.21, 28.61], agra: [78.0, 27.18], amarkot: [69.74, 25.36], lahore: [74.34, 31.55],
  chittor: [74.63, 24.89], udaipur: [73.71, 24.58], gogunda: [73.53, 24.76], kumbhalgarh: [73.58, 25.15], haldighati: [73.69, 24.90], khamnor: [73.71, 24.93], chavand: [73.9, 24.18],
  diwer: [73.95, 25.45], mandalgarh: [75.08, 25.2], ajmer: [74.64, 26.45], amber: [75.85, 26.99], jodhpur: [73.02, 26.29], bundi: [75.64, 25.44], bikaner: [73.31, 28.02],
  jaisalmer: [70.9, 26.92], sarangpur: [76.47, 23.57], mandu: [75.4, 22.34], surat: [72.83, 21.17], khambhat: [72.62, 22.31], jahazpur: [75.28, 25.62], malpura: [75.37, 26.28],
  sikri: [77.66, 27.09], godwar: [73.1, 25.3], chhappan: [74.1, 23.95], rajsamand: [73.88, 25.07], dariba: [74.14, 24.96], sind: [68.8, 26.0],
};
type Pin = {at: keyof typeof PL | LL; name?: string; t?: number; col?: string; dx?: number; dy?: number; icon?: 'dot' | 'swords' | 'fort' | 'flag' | 'x'; size?: number};
type Route = {pts: (keyof typeof PL | LL)[]; t0?: number; t1?: number; col?: string; dash?: boolean; head?: boolean; w?: number};
type Area = {at: keyof typeof PL | LL; km: number; col: string; t0?: number; t1?: number; o?: number; ring?: boolean; shrink?: boolean};
export type MapDef = {center: keyof typeof PL | LL; scale: number; zoom?: [number, number]; pan?: [number, number]; pins?: Pin[]; routes?: Route[]; areas?: Area[]; hills?: boolean; seed?: number; tone?: 'day' | 'old' | 'dusk'};
const ll = (p: keyof typeof PL | LL): LL => (typeof p === 'string' ? PL[p] : p);
const BG = {day: ['#ead2a0', '#c8a268', '#8a6236'], old: ['#dcc08a', '#b9925a', '#6e4c2a'], dusk: ['#cfa070', '#96663e', '#452a18']};

const Canvas: React.FC<{d: MapDef; f: number; dur: number}> = ({d, f, dur}) => {
  const {proj, coast} = useMemo(() => {
    const proj = geoMercator().center(ll(d.center)).scale(d.scale).translate([960, 540]).clipExtent([[-1200, -900], [3100, 2000]]);
    return {proj, coast: geoPath(proj)(feature(world as any, (world as any).objects.land) as any) as string};
  }, [JSON.stringify(d.center), d.scale]);
  const P = (p: keyof typeof PL | LL) => proj(ll(p))!;
  const u = f / dur, k = seg(f, 0, dur);
  const zoom = lerp(d.zoom?.[0] ?? 1, d.zoom?.[1] ?? 1.1, k);
  const px = (d.pan?.[0] ?? 0) * k, py = (d.pan?.[1] ?? 0) * k;
  const bg = BG[d.tone ?? 'old'], seed = d.seed ?? 1;
  const perKm = Math.abs(proj([ll(d.center)[0], ll(d.center)[1] + 1])![1] - proj(ll(d.center))![1]) / 111;
  // the Aravalli range as a band of small drawn peaks
  const peaks = d.hills === false ? [] : Array.from({length: 130}).map((_, i) => { const t = rnd(i + seed); return [lerp(72.6, 76.6, t) + (rnd(i + 2) - 0.5) * 0.75, lerp(23.9, 28.2, t) + (rnd(i + 3) - 0.5) * 0.45] as LL; }).filter(() => d.scale > 2500);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, ${bg[0]} 0%, ${bg[1]} 62%, ${bg[2]} 100%)`}}>
      <svg width={1920} height={1080}>
        <defs><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26" /></filter></defs>
        {Array.from({length: 380}).map((_, i) => <circle key={i} cx={rnd(i + seed) * 1920} cy={rnd(i + 1 + seed) * 1080} r={rnd(i + 2) * 34} fill="#6b4520" opacity={rnd(i + 3) * 0.085} />)}
        <g transform={`translate(960,540) scale(${zoom}) translate(${-960 - px},${-540 - py})`}>
          <path d={coast} fill="#e8d2a0" stroke="#5a381a" strokeWidth={2.6 / zoom} opacity={0.72} />
          {peaks.map((p, i) => { const q = P(p), h = 9 + rnd(i) * 9; return <path key={i} d={`M${q[0] - 13},${q[1] + 7} L${q[0]},${q[1] - h} L${q[0] + 13},${q[1] + 7}`} fill="#c8a870" stroke="#6a4522" strokeWidth={2.2 / zoom} opacity={0.6} />; })}
          {(d.areas ?? []).map((a, i) => {
            const q = P(a.at), t = seg(u, a.t0 ?? 0, a.t1 ?? 1);
            const r = a.km * perKm * (a.shrink ? 1 - 0.75 * t : 0.15 + 0.85 * t);
            if ((a.t0 ?? 0) > u) return null;
            return a.ring ? <circle key={i} cx={q[0]} cy={q[1]} r={r} fill="none" stroke={a.col} strokeWidth={6 / zoom} strokeDasharray="20 12" strokeDashoffset={-f} />
              : <g key={i}><circle cx={q[0]} cy={q[1]} r={r * 1.18} fill={a.col} opacity={(a.o ?? 0.45) * 0.8} filter="url(#soft)" /><circle cx={q[0]} cy={q[1]} r={r * 0.7} fill={a.col} opacity={(a.o ?? 0.45) * 0.7} /></g>;
          })}
          {(d.routes ?? []).map((r, i) => {
            const pts = r.pts.map(P), t = clamp((u - (r.t0 ?? 0.05)) / ((r.t1 ?? 0.85) - (r.t0 ?? 0.05)));
            if (t <= 0) return null;
            const lens = pts.slice(1).map((p, j) => Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1])), total = lens.reduce((a, b) => a + b, 0);
            let left = total * t; const draw = [pts[0]]; let ang = 0;
            for (let j = 0; j < lens.length && left > 0; j++) { const k2 = Math.min(1, left / lens[j]); const p = [lerp(pts[j][0], pts[j + 1][0], k2), lerp(pts[j][1], pts[j + 1][1], k2)] as [number, number]; draw.push(p); ang = Math.atan2(pts[j + 1][1] - pts[j][1], pts[j + 1][0] - pts[j][0]); left -= lens[j]; }
            const end = draw[draw.length - 1], w = (r.w ?? 8) / zoom;
            return (
              <g key={i}>
                <polyline points={draw.map(p => p.join(',')).join(' ')} fill="none" stroke={r.col ?? '#8a2a14'} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={r.dash ? `${w * 2.4} ${w * 1.8}` : undefined} />
                {r.head !== false && <path d="M0,0 L-30,-15 L-22,0 L-30,15 Z" transform={`translate(${end[0]},${end[1]}) rotate(${ang * 57.3}) scale(${1.1 / zoom})`} fill={r.col ?? '#8a2a14'} />}
              </g>
            );
          })}
          {(d.pins ?? []).map((p, i) => {
            const q = P(p.at), o = seg(u, p.t ?? 0.05 + i * 0.08, (p.t ?? 0.05 + i * 0.08) + 0.08), col = p.col ?? '#3a1d0c', s = (p.size ?? 1) / zoom;
            if (o <= 0) return null;
            return (
              <g key={i} opacity={o}>
                <g transform={`translate(${q[0]},${q[1]}) scale(${s * (1 + (1 - o) * 1.6)})`}>
                  {(p.icon ?? 'dot') === 'dot' && <><circle r={12} fill={col} /><circle r={20} fill="none" stroke={col} strokeWidth={3} /></>}
                  {p.icon === 'swords' && <g stroke={col} strokeWidth={8} strokeLinecap="round" fill="none"><path d="M-30,30 Q0,6 26,-32" /><path d="M30,30 Q0,6 -26,-32" /><path d="M-34,16 L-16,34 M34,16 L16,34" strokeWidth={6} /></g>}
                  {p.icon === 'fort' && <path d="M-34,22 L-34,-18 L-24,-18 L-24,-8 L-14,-8 L-14,-18 L-4,-18 L-4,-8 L4,-8 L4,-18 L14,-18 L14,-8 L24,-8 L24,-18 L34,-18 L34,22 L10,22 L10,6 Q0,-6 -10,6 L-10,22 Z" fill={col} />}
                  {p.icon === 'flag' && <><path d="M-4,26 L-4,-36" stroke={col} strokeWidth={5} /><path d="M-4,-36 L34,-24 L-4,-12 Z" fill={col} /></>}
                  {p.icon === 'x' && <path d="M-22,-22 L22,22 M22,-22 L-22,22" stroke={col} strokeWidth={10} strokeLinecap="round" />}
                </g>
                {p.name && <text x={q[0] + (p.dx ?? 26) * s} y={q[1] + (p.dy ?? 12) * s} fontFamily="Lora" fontWeight={700} fontSize={40 * s} fill="#2e1709" stroke="#eedcae" strokeWidth={7 * s} paintOrder="stroke" textAnchor={(p.dx ?? 26) < 0 ? 'end' : 'start'}>{p.name}</text>}
              </g>
            );
          })}
        </g>
        <rect x={26} y={26} width={1868} height={1028} fill="none" stroke="#5a381a" strokeWidth={6} opacity={0.7} />
        <rect x={42} y={42} width={1836} height={996} fill="none" stroke="#5a381a" strokeWidth={2} opacity={0.7} />
        <g transform="translate(1786,150)" opacity={0.65}>
          <circle r={52} fill="none" stroke="#5a381a" strokeWidth={3} />
          <path d="M0,-64 L11,-11 L64,0 L11,11 L0,64 L-11,11 L-64,0 L-11,-11 Z" fill="#7a4a22" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
export const mapShot = (c: C, d: MapDef): S => ({set: 'map', scene: null, flat: true, layer: <Canvas d={d} f={c.f} dur={c.d} />, pos: V(0, 0, 0), look: V(0, 0, -1), fov: 40, aperture: 0});

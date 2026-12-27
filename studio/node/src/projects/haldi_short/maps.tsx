import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
// @ts-ignore
import world from 'world-atlas/land-50m.json';
import {rnd, seg} from '../haldighati/util';

type P = [string, number, number];
// Coastline only: no country borders. Positions are approximate and the coloured areas are illustrative.
const useProj = (center: [number, number], scale: number) => useMemo(() => {
  const proj = geoMercator().center(center).scale(scale).translate([540, 900]).clipExtent([[-800, -600], [1900, 2500]]);
  const land: any = feature(world as any, (world as any).objects.land);
  return {proj, coast: geoPath(proj)(land) as string};
}, [center[0], center[1], scale]);

const Paper: React.FC<{coast: string; children: React.ReactNode; zoom: number; cx: number; cy: number}> = ({coast, children, zoom, cx, cy}) => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #dcc08a 0%, #b9925a 62%, #6e4c2a 100%)'}}>
    <svg width={1080} height={1920}>
      <defs><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="34" /></filter>
        <filter id="rough"><feTurbulence baseFrequency="0.012" numOctaves="3" seed="4" /><feDisplacementMap in="SourceGraphic" scale="70" /></filter></defs>
      {Array.from({length: 420}).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 1) * 1920} r={rnd(i + 2) * 30} fill="#6b4520" opacity={rnd(i + 3) * 0.09} />)}
      <g transform={`translate(540,900) scale(${zoom}) translate(${-cx},${-cy})`}>
        <path d={coast} fill="#e6cf9c" stroke="#5a381a" strokeWidth={3 / zoom} opacity={0.75} />
        {children}
      </g>
      <rect x={34} y={34} width={1012} height={1852} fill="none" stroke="#5a381a" strokeWidth={6} opacity={0.7} />
      <rect x={52} y={52} width={976} height={1816} fill="none" stroke="#5a381a" strokeWidth={2} opacity={0.7} />
    </svg>
  </AbsoluteFill>
);
const Pin: React.FC<{p: [number, number]; name: string; o: number; z: number; col?: string; dx?: number; dy?: number}> = ({p, name, o, z, col = '#3a1d0c', dx = 16, dy = 8}) => (
  <g opacity={o}>
    <circle cx={p[0]} cy={p[1]} r={(9 + (1 - o) * 30) / z} fill={col} />
    <text x={p[0] + dx / z} y={p[1] + dy / z} fontFamily="Lora" fontWeight={700} fontSize={34 / z} fill="#2e1709" stroke="#eedcae" strokeWidth={6 / z} paintOrder="stroke" textAnchor={dx < 0 ? 'end' : 'start'}>{name}</text>
  </g>
);

export const SpreadMap: React.FC<{f: number; dur: number}> = ({f, dur}) => {
  const {proj, coast} = useProj([74.8, 25.7], 3200);
  const agra = proj([78.0, 27.18])!;
  const t = seg(f, 0, dur);
  const places: (P & {length: 3})[] = [['DELHI', 77.21, 28.61], ['AGRA', 78.0, 27.18], ['AMBER', 75.85, 26.99], ['BIKANER', 73.31, 28.02], ['JAISALMER', 70.9, 26.92], ['JODHPUR', 73.02, 26.29]] as any;
  return (
    <Paper coast={coast} zoom={1.0 + t * 0.08} cx={540} cy={900}>
      <g filter="url(#rough)"><circle cx={agra[0]} cy={agra[1]} r={70 + 390 * t} fill="#2e6248" opacity={0.5} filter="url(#soft)" /><circle cx={agra[0]} cy={agra[1]} r={40 + 290 * t} fill="#1f5038" opacity={0.42} /></g>
      {places.map((p, i) => <Pin key={p[0]} p={proj([p[1], p[2]])!} name={p[0]} o={seg(f, 4 + i * 5, 12 + i * 5)} z={1.1} col={i < 2 ? '#12301f' : '#7a3b12'} dx={p[0] === 'AGRA' || p[0] === 'DELHI' ? 16 : -16} />)}
      <g opacity={seg(f, dur * 0.45, dur * 0.7)}><Pin p={proj([73.7, 24.9])!} name="MEWAR" o={1} z={1.1} col="#c2561a" dy={46} /><circle cx={proj([73.7, 24.9])![0]} cy={proj([73.7, 24.9])![1]} r={84} fill="none" stroke="#c2561a" strokeWidth={6} strokeDasharray="18 12" /></g>
    </Paper>
  );
};

export const ReturnMap: React.FC<{f: number; dur: number}> = ({f, dur}) => {
  const {proj, coast} = useProj([74.1, 24.75], 15500);
  const t = seg(f, 0, dur * 0.9);
  const seeds: [string, number, number, number, number][] = [['GOGUNDA', 73.53, 24.76, 0.15, -16], ['KUMBHALGARH', 73.58, 25.15, 0, -16], ['UDAIPUR', 73.71, 24.58, 0.3, 16], ['CHAVAND', 73.9, 24.2, 0.1, 16], ['DEWAIR', 73.95, 25.42, 0.45, 16]];
  return (
    <Paper coast={coast} zoom={1.14 - t * 0.1} cx={540} cy={900}>
      <g filter="url(#rough)">
        {seeds.map(([n, lo, la, d]) => { const p = proj([lo, la])!; return <circle key={n} cx={p[0]} cy={p[1]} r={Math.max(0, t - d) * 260} fill="#d5661c" opacity={0.4} />; })}
      </g>
      {Array.from({length: 46}).map((_, i) => { const x = 130 + rnd(i + 70) * 560, y = 380 + rnd(i + 71) * 1100; return <path key={i} d={`M${x - 26},${y + 16} L${x},${y - 20 - rnd(i) * 16} L${x + 26},${y + 16}`} fill="none" stroke="#6a4522" strokeWidth={3} opacity={0.55} />; })}
      {seeds.map(([n, lo, la, d, dx]) => <Pin key={n} p={proj([lo, la])!} name={n} o={seg(f, d * dur, d * dur + 8)} z={1.05} col="#a8420c" dx={dx} />)}
      <Pin p={proj([74.63, 24.88])!} name="CHITTOR" o={seg(f, 10, 18)} z={1.05} col="#1f5038" dx={-16} dy={50} />
    </Paper>
  );
};

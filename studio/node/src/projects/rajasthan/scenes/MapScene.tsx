import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
// @ts-ignore
import world from 'world-atlas/land-50m.json';
import {W, H, C, seg, lerp} from '../components/util';
import {Dust, Grade, Credit} from '../components/Atmosphere';

const KALIBANGAN: [number, number] = [74.13, 29.47];

export const MapScene: React.FC = () => {
  const f = useCurrentFrame();
  // Coastline only: no country borders are drawn, because the dataset's borders do not match India's official map.
  const {coast, k, raj} = useMemo(() => {
    const land: any = feature(world as any, (world as any).objects.land);
    const proj = geoMercator().center([78, 23]).scale(1500).translate([W / 2, H / 2]).clipExtent([[-700, -500], [2600, 1600]]);
    return {coast: geoPath(proj)(land) as string, k: proj(KALIBANGAN) as [number, number], raj: proj([73.6, 26.4]) as [number, number]};
  }, []);
  const z = seg(f, 45, 120);
  const s = lerp(1, 1.55, z);
  const fx = lerp(W / 2, k[0] + 60, z), fy = lerp(H / 2, k[1] + 150, z);
  const pin = seg(f, 60, 80);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #1a2c46, ${C.navy} 75%)`}}>
      <svg width={W} height={H}>
        <defs><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" /></filter></defs>
        <g transform={`translate(${W / 2},${H / 2}) scale(${s}) translate(${-fx},${-fy})`}>
          {Array.from({length: 33}).map((_, i) => <line key={'v' + i} x1={i * 80 - 320} x2={i * 80 - 320} y1={-300} y2={1400} stroke="#c9a24a" strokeOpacity={0.08} strokeWidth={1 / s} />)}
          {Array.from({length: 22}).map((_, i) => <line key={'h' + i} y1={i * 80 - 300} y2={i * 80 - 300} x1={-400} x2={2300} stroke="#c9a24a" strokeOpacity={0.08} strokeWidth={1 / s} />)}
          <path d={coast} fill="#3a2a1a" opacity={seg(f, 8, 35)} />
          <path d={coast} fill="none" stroke="#ffd36b" strokeWidth={9 / s} filter="url(#glow)" opacity={0.8 * seg(f, 15, 45)} />
          <path d={coast} fill="none" stroke="#ffe2a0" strokeWidth={2.2 / s} opacity={seg(f, 0, 30)} />
          <circle cx={raj[0]} cy={raj[1]} r={42} fill="#d79a45" opacity={0.2 * seg(f, 40, 70)} />
          <text x={raj[0]} y={raj[1]} textAnchor="middle" fill={C.light} fontFamily="DejaVu Serif" fontSize={40 / s} letterSpacing={6 / s} opacity={seg(f, 70, 95)}>RAJASTHAN</text>
          <g opacity={pin}>
            {[0, 1, 2].map(i => { const t = ((f - 60 + i * 14) % 42) / 42; return <circle key={i} cx={k[0]} cy={k[1]} r={(8 + 70 * t) / s} fill="none" stroke="#ffd36b" strokeWidth={2.5 / s} opacity={(1 - t) * pin} />; })}
            <circle cx={k[0]} cy={k[1]} r={9 / s} fill="#ffe2a0" />
            <line x1={k[0]} y1={k[1]} x2={k[0] + (130 * seg(f, 68, 90)) / s} y2={k[1] - (110 * seg(f, 68, 90)) / s} stroke="#ffe2a0" strokeWidth={2 / s} />
            <g opacity={seg(f, 82, 100)}>
              <text x={k[0] + 138 / s} y={k[1] - 118 / s} fill="#fff3d4" fontFamily="DejaVu Serif" fontWeight={700} fontSize={50 / s}>KALIBANGAN</text>
              <text x={k[0] + 138 / s} y={k[1] - 82 / s} fill={C.gold} fontFamily="Inter" fontSize={25 / s} letterSpacing={3 / s}>HANUMANGARH DISTRICT</text>
            </g>
          </g>
        </g>
        {/* timeline */}
        <g transform="translate(360,930)" opacity={seg(f, 75, 92)}>
          <rect x={-60} y={-62} width={1320} height={132} rx={10} fill="#07101d" opacity={0.82} />
          <line x1={0} x2={1200} y1={0} y2={0} stroke="#7d6a45" strokeWidth={3} />
          <line x1={240} x2={240 + 720 * seg(f, 88, 125)} y1={0} y2={0} stroke="#ffd36b" strokeWidth={8} />
          {[[0, '3000 BCE'], [240, 'c. 2600 BCE'], [960, 'c. 1900 BCE'], [1200, '1500 BCE']].map(([x, t], i) => (
            <g key={i}><circle cx={x as number} cy={0} r={8} fill="#ffe2a0" /><text x={x as number} y={44} textAnchor="middle" fill={C.light} fontFamily="Inter" fontSize={25}>{t}</text></g>))}
          <text x={600} y={-24} textAnchor="middle" fill={C.gold} fontFamily="Inter" fontSize={25} letterSpacing={5} opacity={seg(f, 100, 120)}>HARAPPAN CITY PHASE</text>
        </g>
      </svg>
      <Dust n={50} seed={2} />
      <Grade />
      <Credit text="Coastline: Natural Earth. Positions approximate. Borders not shown." />
    </AbsoluteFill>
  );
};

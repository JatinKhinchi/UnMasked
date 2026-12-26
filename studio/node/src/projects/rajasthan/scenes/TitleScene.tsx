import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {W, H, C, rnd, seg} from '../components/util';
import {Dust, Grade} from '../components/Atmosphere';
import {RevealLine} from '../components/Text';

export const TitleScene: React.FC = () => {
  const f = useCurrentFrame();
  const sweep = seg(f, 30, 75);
  return (
    <AbsoluteFill style={{background: `linear-gradient(${C.navy} 0%, #1d2440 38%, #8a5340 68%, #e0a060 80%, ${C.brown} 80.5%)`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <circle cx={960} cy={860 - 60 * seg(f, 0, 90)} r={130} fill="#ffd08a" opacity={0.85} />
        {Array.from({length: 26}).map((_, i) => { const x = i * 78 - 40 - f * 0.25, h = 40 + rnd(i) * 90 + (i < 7 ? 70 : 0); return (
          <g key={i} fill="#1c110b"><rect x={x} y={868 - h} width={80} height={h + 20} /><rect x={x - 3} y={868 - h - 7} width={86} height={8} />{i % 3 === 0 && <rect x={x + 18} y={868 - h - 34} width={42} height={30} />}</g>); })}
        <rect y={864} width={W} height={216} fill="#1c110b" />
        {Array.from({length: 12}).map((_, i) => <path key={i} d={`M 0 ${890 + i * i * 1.6} Q 960 ${878 + i * i * 1.9} ${W} ${892 + i * i * 1.5}`} stroke="#c9a24a" strokeOpacity={0.13} strokeWidth={2} fill="none" />)}
      </svg>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 190, transform: `scale(${1 + f * 0.00045})`}}>
        <RevealLine text="THE ANCIENT HISTORY OF" delay={0.15} size={62} color={C.light} spacing={14} />
        <div style={{width: 900 * seg(f, 15, 50), height: 3, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`, margin: '22px 0 6px'}} />
        <RevealLine text="RAJASTHAN" delay={0.6} size={196} color="#e8bf62" spacing={20} />
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 0, bottom: 0, left: -500 + 2900 * sweep, width: 320, transform: 'skewX(-18deg)', background: 'linear-gradient(90deg, transparent, rgba(255,220,150,0.20), transparent)', opacity: sweep > 0 && sweep < 1 ? 1 : 0}} />
      <Dust n={110} seed={5} color="#ffd98f" />
      <Grade />
      <AbsoluteFill style={{background: '#000', opacity: seg(f, 75, 90) * 0.85}} />
    </AbsoluteFill>
  );
};

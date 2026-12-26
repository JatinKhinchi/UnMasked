import React from 'react';
import {useCurrentFrame} from 'remotion';
import {W, H, rnd} from './util';

export const Dust: React.FC<{n?: number; seed?: number; color?: string}> = ({n = 90, seed = 1, color = '#ffe2a8'}) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {Array.from({length: n}).map((_, i) => {
        const k = i + seed * 1000;
        const x = (rnd(k) * W + f * (0.6 + rnd(k + 1) * 2.2)) % W;
        const y = (rnd(k + 2) * H - f * (0.2 + rnd(k + 3) * 0.7) + H) % H;
        const big = rnd(k + 4) > 0.93;
        return <circle key={i} cx={x} cy={y} r={big ? 6 + rnd(k + 5) * 8 : 1 + rnd(k + 5) * 2.2} fill={color}
          opacity={(big ? 0.07 : 0.4) * (0.6 + 0.4 * Math.sin(f * 0.07 + i))} />;
      })}
    </svg>
  );
};

export const Grade: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(5,8,16,0.62) 100%)'}} />
);

export const Credit: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', right: 44, bottom: 30, color: 'rgba(243,226,179,0.75)', font: '500 22px Inter, sans-serif', letterSpacing: 2, textShadow: '0 1px 4px #000'}}>{text}</div>
);

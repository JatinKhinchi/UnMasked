import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, interpolate} from 'remotion';
import {Aerial} from './scenes/Aerial';
import {MapScene} from './scenes/MapScene';
import {Settlement3D} from './scenes/Settlement3D';
import {Architecture3D} from './scenes/Architecture3D';
import {TitleScene} from './scenes/TitleScene';

const Transition: React.FC<{children: React.ReactNode; fade: number}> = ({children, fade}) => {
  const f = useCurrentFrame();
  const o = fade ? interpolate(f, [0, fade], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  const flare = fade && f < fade * 2 ? Math.sin((Math.PI * f) / (fade * 2)) : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 70% 40%, rgba(255,200,110,0.75), rgba(255,170,80,0) 65%)', opacity: flare * 0.6, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

// 600 frames at 30 fps. Overlaps give the crossfades.
export const SCENES = [
  {from: 0, len: 165, C: Aerial, fade: 0},
  {from: 150, len: 135, C: MapScene, fade: 15},
  {from: 270, len: 165, C: Settlement3D, fade: 15},
  {from: 420, len: 105, C: Architecture3D, fade: 15},
  {from: 510, len: 90, C: TitleScene, fade: 15},
];

export const Rajasthan: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {SCENES.map(({from, len, C, fade}, i) => (
      <Sequence key={i} from={from} durationInFrames={len}>
        <Transition fade={fade}><C /></Transition>
      </Sequence>
    ))}
  </AbsoluteFill>
);

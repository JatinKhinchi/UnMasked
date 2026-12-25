// Smoke test of the stack: Remotion frame clock -> GSAP timeline (seeked, not realtime) -> d3-geo map path -> react-three-fiber scene.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import gsap from 'gsap';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
// @ts-ignore
import world from 'world-atlas/countries-110m.json';

const Box: React.FC<{rot: number}> = ({rot}) => (
  <mesh rotation={[rot * 0.5, rot, 0]}>
    <boxGeometry args={[1.6, 1.6, 1.6]} />
    <meshStandardMaterial color="#c9852b" />
  </mesh>
);

export const Smoke: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  // GSAP: build a paused timeline and seek it to the Remotion frame (deterministic)
  const state = useMemo(() => ({x: 0}), []);
  const tl = useMemo(() => gsap.timeline({paused: true}).to(state, {x: 1, duration: 2, ease: 'power2.inOut'}), [state]);
  tl.time(t);
  const countries: any = feature(world as any, (world as any).objects.countries);
  const proj = geoMercator().fitSize([width, height * 0.6], countries);
  const d = geoPath(proj)(countries) as string;
  return (
    <AbsoluteFill style={{background: '#20242c'}}>
      <svg width={width} height={height} style={{position: 'absolute', opacity: 0.2 + 0.6 * state.x}}>
        <path d={d} fill="#6b7a5a" stroke="#d8c9a0" strokeWidth={0.5} />
      </svg>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 5], fov: 40}}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 5]} intensity={2} />
        <Box rot={interpolate(frame, [0, 60], [0, Math.PI])} />
      </ThreeCanvas>
      <div style={{position: 'absolute', bottom: 40, width: '100%', textAlign: 'center', color: '#f3e8c8', font: '700 44px serif'}}>frame {frame} / gsap {state.x.toFixed(2)}</div>
    </AbsoluteFill>
  );
};

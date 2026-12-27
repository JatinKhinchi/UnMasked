import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Post} from '../haldighati/post';
import {useShortAssets} from './assets';
import {ReturnMap, SpreadMap} from './maps';
import {Overlay} from './overlay';
import {CUTS, DURATION, S} from './shots';

const Cam: React.FC<{s: S}> = ({s}) => {
  const camera = useThree(x => x.camera) as THREE.PerspectiveCamera;
  const scene = useThree(x => x.scene);
  useLayoutEffect(() => {
    camera.position.copy(s.pos); camera.fov = s.fov; camera.near = s.near ?? 0.2; camera.far = 900; camera.lookAt(s.look); camera.updateProjectionMatrix();
    if (s.flat) scene.fog = null;
  });
  return null;
};

export const HaldiShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const assets = useShortAssets();
  if (!assets) return null;
  let i = CUTS.length - 1;
  while (i > 0 && Math.round(CUTS[i].at * fps) > frame) i--;
  const cut = CUTS[i];
  const f = frame - Math.round(cut.at * fps);
  const d = Math.round((i + 1 < CUTS.length ? CUTS[i + 1].at : DURATION) * fps) - Math.round(cut.at * fps);
  const map = typeof cut.make === 'string' ? cut.make : null;
  const s = typeof cut.make === 'string' ? null : cut.make(assets, f, d);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {s && (
        <ThreeCanvas key={s.set} width={width} height={height} shadows={{type: THREE.PCFShadowMap}} gl={{antialias: false}} dpr={1}>
          <Cam s={s} />
          <React.Fragment key={s.set}>{s.scene}</React.Fragment>
          <Post w={width} h={height} focus={s.focus ?? s.pos.distanceTo(s.look)} aperture={s.aperture} exposure={s.exposure} tint={s.tint} />
        </ThreeCanvas>
      )}
      {map === 'spreadMap' && <SpreadMap f={f} dur={d} />}
      {map === 'returnMap' && <ReturnMap f={f} dur={d} />}
      <Overlay frame={frame} />
    </AbsoluteFill>
  );
};

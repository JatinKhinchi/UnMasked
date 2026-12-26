import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {useAssets} from './assets';
import {shotAt} from './shots';
import {Overlay} from './overlay';
import {Post} from './post';
import {W, H} from './const';

const Cam: React.FC<{pos: THREE.Vector3; look: THREE.Vector3; fov: number; near: number}> = ({pos, look, fov, near}) => {
  const camera = useThree(s => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.copy(pos); camera.fov = fov; camera.near = near; camera.far = 900; camera.lookAt(look); camera.updateProjectionMatrix();
  });
  return null;
};

export const Haldighati: React.FC = () => {
  const frame = useCurrentFrame();
  const assets = useAssets();
  if (!assets) return null;
  const s = shotAt(frame, assets);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={W} height={H} shadows={{type: THREE.PCFShadowMap}} gl={{antialias: false}} dpr={1}>
        <Cam pos={s.pos} look={s.look} fov={s.fov} near={s.near ?? 0.2} />
        <React.Fragment key={s.set}>{s.scene}</React.Fragment>
        <Post focus={s.focus ?? s.pos.distanceTo(s.look)} aperture={s.aperture} exposure={s.exposure} tint={s.tint} />
      </ThreeCanvas>
      <Overlay frame={frame} />
    </AbsoluteFill>
  );
};

import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Asset} from '../haldighati/assets';

const black = new THREE.MeshBasicMaterial({color: '#0d0503', side: THREE.DoubleSide, fog: false});

export const Flat: React.FC<{a: Asset; frame?: number; position?: [number, number, number]; rotation?: [number, number, number]}> = ({a, frame = 0, position, rotation}) => {
  const i = ((Math.floor(frame) % a.frames) + a.frames) % a.frames;
  return <group position={position} rotation={rotation}>{a.parts.map((p, k) => <mesh key={k} geometry={p.geoms[i]} material={black} />)}</group>;
};
export const FlatMounted: React.FC<{horse: Asset; rider: Asset; frame: number; riderFrame?: number; position: [number, number, number]; ry: number; lean?: number}> = ({horse, rider, frame, riderFrame = 0, position, ry, lean = 0}) => {
  const i = ((Math.floor(frame) % horse.frames) + horse.frames) % horse.frames;
  const [, sy, sz, pitch] = horse.saddle![i];
  const pel = rider.pelvis!;
  return (
    <group position={position} rotation={[0, ry, 0]}>
      <Flat a={horse} frame={i} />
      <group position={[0, sy - 0.02, sz]} rotation={[(pitch * Math.PI) / 360 + lean, 0, 0]}><Flat a={rider} frame={riderFrame} position={[0, -pel[1] + 0.09, -pel[2]]} /></group>
    </group>
  );
};

export const EmberSky: React.FC<{sunY?: number; sunX?: number}> = ({sunY = 2.6, sunX = 0}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {},
    vertexShader: 'varying vec3 vD; void main(){vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `varying vec3 vD;
void main(){float y=vD.y; vec3 c=mix(vec3(1.25,0.55,0.12),vec3(0.55,0.09,0.03),smoothstep(0.0,0.22,y)); c=mix(c,vec3(0.06,0.015,0.02),smoothstep(0.18,0.6,y));
 c*=mix(1.0,0.35,smoothstep(0.0,-0.12,y)); gl_FragColor=vec4(c,1.0);}`,
  }), []);
  return (
    <>
      <mesh material={mat} frustumCulled={false}><sphereGeometry args={[400, 40, 24]} /></mesh>
      <mesh position={[sunX, sunY, -60]}><circleGeometry args={[8.5, 64]} /><meshBasicMaterial color={[2.3, 1.45, 0.55] as any} fog={false} /></mesh>
    </>
  );
};
export const Ground: React.FC = () => <mesh rotation={[-Math.PI / 2, 0, 0]} material={black}><planeGeometry args={[300, 140]} /></mesh>;

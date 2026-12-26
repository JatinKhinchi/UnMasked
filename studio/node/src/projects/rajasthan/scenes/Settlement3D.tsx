import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {W, H, rnd, seg, lerp} from '../components/util';
import {brickTexture} from '../components/bricks';
import {Dust, Grade, Credit} from '../components/Atmosphere';
import {ChapterTag} from '../components/Text';

const Cam: React.FC<{f: number}> = ({f}) => {
  const camera = useThree(s => s.camera);
  const t = seg(f, 0, 165);
  const a = lerp(-0.35, 0.55, t);
  const r = lerp(150, 98, t);
  camera.position.set(Math.sin(a) * r, lerp(95, 40, t), Math.cos(a) * r);
  camera.lookAt(lerp(0, -6, t), 0, 0);
  camera.updateProjectionMatrix();
  return null;
};

const Block: React.FC<{p: [number, number, number]; s: [number, number, number]; tex: THREE.Texture; roof?: boolean; grow?: number}> = ({p, s, tex, roof, grow = 1}) => {
  const h = Math.max(0.01, s[1] * grow);
  return (
    <group position={[p[0], p[1], p[2]]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[s[0], h, s[2]]} />
        <meshStandardMaterial map={tex} roughness={1} />
      </mesh>
      {roof && grow > 0.98 && (
        <>
          <mesh position={[0, h + 0.2, 0]} castShadow><boxGeometry args={[s[0] + 0.5, 0.4, s[2] + 0.5]} /><meshStandardMaterial color="#8a6440" roughness={1} /></mesh>
          <mesh position={[0, 1.1, s[2] / 2 + 0.03]}><planeGeometry args={[1.1, 2.2]} /><meshStandardMaterial color="#241408" /></mesh>
        </>
      )}
    </group>
  );
};

const World: React.FC<{f: number}> = ({f}) => {
  const wall = useMemo(() => brickTexture([168, 112, 70], 8, 1), []);
  const house = useMemo(() => brickTexture([186, 128, 82], 2, 1), []);
  const base = useMemo(() => brickTexture([150, 100, 62], 6, 1), []);
  const walls: [number, number, number, number][] = [
    // lower town perimeter (x, z, width, depth), gates left open
    [2, -30, 24, 2.4], [38, -30, 30, 2.4], [20, 30, 64, 2.4], [-12, -18, 2.4, 24], [-12, 20, 2.4, 20], [53, 0, 2.4, 62],
  ];
  const houses = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
    const n = i * 5 + j;
    const x = -4 + i * 10 + (i > 2 ? 1.5 : 0), z = -22 + j * 11 + (j > 1 ? 1.5 : 0);
    houses.push(<Block key={n} p={[x, 0, z]} s={[6 + rnd(n) * 2, 3 + rnd(n + 40) * 2.2, 6.5 + rnd(n + 80) * 2]} tex={house} roof grow={seg(f, 6 + (i + j) * 7, 40 + (i + j) * 7)} />);
  }
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[900, 900]} /><meshStandardMaterial color="#a87c4e" roughness={1} /></mesh>
      {walls.map(([x, z, w, d], i) => <Block key={i} p={[x, 0, z]} s={[w, 5, d]} tex={wall} grow={seg(f, i * 4, 40 + i * 4)} />)}
      {houses}
      {/* raised western mound with its own wall */}
      <Block p={[-40, 0, 0]} s={[36, 5, 48]} tex={base} />
      {[[-40, -23, 36, 2], [-40, 23, 36, 2], [-57, 0, 2, 48], [-23, -14, 2, 20], [-23, 14, 2, 20]].map(([x, z, w, d], i) => <Block key={'c' + i} p={[x, 5, z]} s={[w, 3.5, d]} tex={wall} grow={seg(f, 10 + i * 5, 50 + i * 5)} />)}
      {[[-48, -12, 10, 11], [-33, -12, 9, 9], [-48, 9, 9, 12]].map(([x, z, w, d], i) => <Block key={'k' + i} p={[x, 5, z]} s={[w, 5 - i * 0.6, d]} tex={house} roof grow={seg(f, 40 + i * 10, 80 + i * 10)} />)}
      {[0, 1, 2, 3, 4].map(i => (
        <group key={'a' + i} position={[-37 + i * 2.4, 5, 10]}>
          <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.85, 0.95, 0.5, 14]} /><meshStandardMaterial color="#5b3920" /></mesh>
          <mesh position={[0, 0.55 + (0.5 + 0.15 * Math.sin(f * 0.5 + i * 2)) / 2, 0]}><coneGeometry args={[0.35, 0.8 + 0.25 * Math.sin(f * 0.5 + i * 2), 8]} /><meshBasicMaterial color="#ffb347" /></mesh>
        </group>
      ))}
      <pointLight position={[-32, 8, 10]} color="#ff9a3c" intensity={60 + 12 * Math.sin(f * 0.6)} distance={24} />
      {/* furrowed field: two crossing sets of furrows */}
      <group position={[18, 0.06, 50]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 30]} /><meshStandardMaterial color="#6d4a2c" /></mesh>
        {Array.from({length: 14}).map((_, i) => <mesh key={'x' + i} position={[0, 0.12, -14 + i * 2.15]} scale={[seg(f, 20 + i * 3, 60 + i * 3), 1, 1]}><boxGeometry args={[58, 0.2, 0.45]} /><meshStandardMaterial color="#3d2614" /></mesh>)}
        {Array.from({length: 10}).map((_, i) => <mesh key={'z' + i} position={[-27 + i * 6, 0.14, 0]}><boxGeometry args={[0.45, 0.2, 29]} /><meshStandardMaterial color="#4a2f1a" /></mesh>)}
      </group>
      {/* dry-season river channel */}
      <mesh rotation={[-Math.PI / 2, 0, 0.12]} position={[0, 0.05, -62]}><planeGeometry args={[320, 22]} /><meshStandardMaterial color="#3f7581" roughness={0.35} /></mesh>
      {Array.from({length: 70}).map((_, i) => {
        const x = (rnd(i + 3) - 0.5) * 220, z = i % 2 ? -46 - rnd(i) * 6 : 68 + rnd(i) * 30, s = 1 + rnd(i + 8) * 1.6;
        return <mesh key={'t' + i} position={[x, s, z]} castShadow scale={[1, 0.75, 1]}><icosahedronGeometry args={[s * 1.4, 0]} /><meshStandardMaterial color={i % 3 ? '#4d5a2b' : '#66703a'} flatShading /></mesh>;
      })}
      {/* people walking the main street */}
      {Array.from({length: 12}).map((_, i) => {
        const x = -10 + ((f * (0.12 + rnd(i) * 0.08) + i * 5.3) % 62), z = -5.8 + (i % 3) * 0.9;
        return (
          <group key={'p' + i} position={[x, Math.abs(Math.sin(f * 0.4 + i)) * 0.18, z]}>
            <mesh position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.28, 0.45, 1.4, 8]} /><meshStandardMaterial color={['#e6d3ad', '#9c3d2a', '#365e6b', '#c08a2c'][i % 4]} /></mesh>
            <mesh position={[0, 1.9, 0]}><sphereGeometry args={[0.32, 8, 8]} /><meshStandardMaterial color="#8a5233" /></mesh>
          </group>
        );
      })}
    </>
  );
};

export const Settlement3D: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#16263f 0%, #7a5d63 30%, #d9a56a 62%)'}}>
      <ThreeCanvas width={W} height={H} shadows camera={{fov: 36, near: 1, far: 900, position: [0, 90, 150]}}>
        <Cam f={f} />
        <fog attach="fog" args={['#d3a06a', 120, 330]} />
        <hemisphereLight args={['#9fb4d8', '#6b4526', 1.1]} />
        <directionalLight position={[70, 55, 35]} intensity={2.6} color="#ffd29a" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-90} shadow-camera-right={90} shadow-camera-top={90} shadow-camera-bottom={-90} shadow-bias={-0.0008} />
        <World f={f} />
      </ThreeCanvas>
      <Dust n={60} seed={3} />
      <Grade />
      <ChapterTag title="KALIBANGAN" sub="c. 2600 – 1900 BCE" from={20} to={160} />
      <Credit text="Illustrative reconstruction · not to scale" />
    </AbsoluteFill>
  );
};

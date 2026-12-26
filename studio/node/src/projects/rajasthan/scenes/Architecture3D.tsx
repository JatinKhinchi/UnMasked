import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {W, H, rnd, seg, lerp} from '../components/util';
import {Dust, Grade, Credit} from '../components/Atmosphere';
import {ChapterTag} from '../components/Text';

const Cam: React.FC<{f: number}> = ({f}) => {
  const camera = useThree(s => s.camera);
  const t = seg(f, 0, 105);
  camera.position.set(lerp(-11, 3, t), lerp(2.6, 4.4, t), lerp(9, 11.5, t));
  camera.lookAt(lerp(-6, 1.5, t), 2, 0);
  camera.updateProjectionMatrix();
  return null;
};

// Individual bricks, length : width : height = 4 : 2 : 1
const BrickWall: React.FC<{cols: number; rows: number; pos: [number, number, number]; rotY?: number; seed: number}> = ({cols, rows, pos, rotY = 0, seed}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = cols * rows;
  useLayoutEffect(() => {
    const m = ref.current!;
    const o = new THREE.Object3D(), c = new THREE.Color();
    let i = 0;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++, i++) {
      o.position.set(k * 1.04 + (r % 2) * 0.52, 0.13 + r * 0.275, (rnd(i + seed) - 0.5) * 0.06);
      o.rotation.set(0, (rnd(i + seed + 7) - 0.5) * 0.03, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.setHSL(0.062 + rnd(i + seed + 2) * 0.02, 0.46, 0.33 + rnd(i + seed + 3) * 0.13));
    }
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor!.needsUpdate = true;
  }, [cols, rows, seed]);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <instancedMesh ref={ref} args={[undefined, undefined, n]} castShadow receiveShadow>
        <boxGeometry args={[1, 0.25, 0.5]} />
        <meshStandardMaterial roughness={1} />
      </instancedMesh>
      <mesh position={[cols * 0.52 - 0.26, rows * 0.1375, -0.08]}><boxGeometry args={[cols * 1.04 - 0.1, rows * 0.275 - 0.1, 0.3]} /><meshStandardMaterial color="#3c2717" roughness={1} /></mesh>
    </group>
  );
};

export const Architecture3D: React.FC = () => {
  const f = useCurrentFrame();
  const flames = useMemo(() => [-4.5, -2, 0.5, 3], []);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#0b1626 0%, #4b3748 40%, #c4854f 75%)'}}>
      <ThreeCanvas width={W} height={H} shadows camera={{fov: 40, near: 0.1, far: 200}}>
        <Cam f={f} />
        <fog attach="fog" args={['#a8704a', 18, 60]} />
        <hemisphereLight args={['#8ea4cc', '#4a2f1b', 0.9]} />
        <directionalLight position={[14, 9, 10]} intensity={2.4} color="#ffc98a" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={14} shadow-camera-bottom={-6} shadow-bias={-0.0006} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[120, 120]} /><meshStandardMaterial color="#9b7048" roughness={1} /></mesh>
        <BrickWall cols={16} rows={18} pos={[-13, 0, -1.5]} seed={1} />
        <BrickWall cols={10} rows={12} pos={[5.2, 0, -1.5]} seed={900} />
        <BrickWall cols={6} rows={15} pos={[-13.3, 0, -1.3]} rotY={-Math.PI / 2} seed={2000} />
        {/* doorway lintel between the two walls */}
        <mesh position={[4.4, 3.45, -1.5]} castShadow><boxGeometry args={[2.4, 0.3, 0.8]} /><meshStandardMaterial color="#4a2e18" /></mesh>
        {/* mud-brick platform with fire altars */}
        <mesh position={[-0.7, 0.22, 2.2]} receiveShadow castShadow><boxGeometry args={[10.5, 0.44, 3]} /><meshStandardMaterial color="#8d5c38" roughness={1} /></mesh>
        {flames.map((x, i) => (
          <group key={i} position={[x, 0.44, 2.2]}>
            <mesh position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.6, 0.7, 0.24, 20, 1, true]} /><meshStandardMaterial color="#5a371f" side={THREE.DoubleSide} /></mesh>
            <mesh position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.1, 0.12, 0.6, 8]} /><meshStandardMaterial color="#6b4329" /></mesh>
            {[0, 1, 2].map(k => { const h = 0.5 + 0.22 * Math.sin(f * 0.55 + i * 3 + k * 2) - k * 0.08; return (
              <mesh key={k} position={[(k - 1) * 0.22, 0.12 + h / 2, (k % 2) * 0.14]}><coneGeometry args={[0.13, h, 8]} /><meshBasicMaterial color={['#ff8a2a', '#ffd36b', '#ff6a1f'][k]} transparent opacity={0.9} /></mesh>); })}
          </group>
        ))}
        <pointLight position={[-2, 1.6, 2.6]} color="#ff8c32" intensity={14 + 3 * Math.sin(f * 0.7)} distance={12} />
        <pointLight position={[2.5, 1.6, 2.6]} color="#ff8c32" intensity={10 + 3 * Math.sin(f * 0.9 + 2)} distance={10} />
        {/* storage jars */}
        {[[5.6, 1.6, 1], [6.8, 0.9, 0.75], [-8.4, 1.4, 0.9]].map(([x, z, s], i) => (
          <group key={i} position={[x, 0, z]} scale={s}>
            <mesh position={[0, 0.62, 0]} scale={[1, 1.15, 1]} castShadow><sphereGeometry args={[0.58, 24, 18]} /><meshStandardMaterial color="#a4542f" roughness={0.8} /></mesh>
            <mesh position={[0, 1.32, 0]} castShadow><cylinderGeometry args={[0.3, 0.22, 0.24, 20]} /><meshStandardMaterial color="#8d4527" /></mesh>
          </group>
        ))}
      </ThreeCanvas>
      <Dust n={55} seed={4} color="#ffc37a" />
      <Grade />
      <ChapterTag title="MUD BRICK AND FIRE" sub="WALLS · PLATFORMS · FIRE ALTARS" from={12} to={100} />
      <Credit text="Illustrative reconstruction · not to scale" />
    </AbsoluteFill>
  );
};

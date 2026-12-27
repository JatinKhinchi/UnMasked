import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {Asset} from './assets';
import {matte, metal} from './materials';

export const Model: React.FC<{a: Asset; frame?: number; position?: [number, number, number]; ry?: number; rx?: number; scale?: number}> = ({a, frame = 0, position, ry = 0, rx = 0, scale = 1}) => {
  const i = ((Math.floor(frame) % a.frames) + a.frames) % a.frames;
  return (
    <group position={position} rotation={[rx, ry, 0, 'YXZ']} scale={scale}>
      {a.parts.map((p, k) => <mesh key={k} geometry={p.geoms[i]} material={p.metal ? metal : matte} castShadow receiveShadow />)}
    </group>
  );
};

// Horse with rider: the rider follows the baked saddle path of the gait.
export const Mounted: React.FC<{horse: Asset; rider: Asset; frame: number; riderFrame?: number; position: [number, number, number]; ry?: number; lift?: number; scale?: number}> = ({horse, rider, frame, riderFrame = 0, position, ry = 0, lift = -0.02, scale = 1}) => {
  const i = ((Math.floor(frame) % horse.frames) + horse.frames) % horse.frames;
  const [, sy, sz, pitch] = horse.saddle![i];
  const pel = rider.pelvis!;
  return (
    <group position={position} rotation={[0, ry, 0]} scale={scale}>
      <Model a={horse} frame={i} />
      <group position={[0, sy + lift, sz]} rotation={[(pitch * Math.PI) / 360, 0, 0]}>
        <Model a={rider} frame={riderFrame} position={[0, -pel[1] + 0.09, -pel[2]]} />
      </group>
    </group>
  );
};

// rx / rz: tipped over (struck soldiers).
export type Inst = {x: number; y: number; z: number; ry: number; s: number; frame: number; rx?: number; rz?: number};

// Many copies of one asset, grouped by animation frame into instanced meshes.
export const Crowd: React.FC<{a: Asset; list: Inst[]}> = ({a, list}) => {
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const cap = Math.max(1, list.length);
  const cells = useMemo(() => a.parts.flatMap((p, pi) => p.geoms.map((g, fi) => ({g, pi, fi, m: p.metal ? metal : matte}))), [a]);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const buckets: Inst[][] = Array.from({length: a.frames}, () => []);
    for (const it of list) buckets[((Math.floor(it.frame) % a.frames) + a.frames) % a.frames].push(it);
    cells.forEach((c, ci) => {
      const mesh = refs.current[ci]!;
      buckets[c.fi].forEach((it, n) => {
        o.position.set(it.x, it.y, it.z); o.rotation.set(it.rx ?? 0, it.ry, it.rz ?? 0, 'YXZ'); o.scale.setScalar(it.s); o.updateMatrix();
        mesh.setMatrixAt(n, o.matrix);
      });
      mesh.count = buckets[c.fi].length;
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = true;
    });
  });
  return (
    <>
      {cells.map((c, ci) => <instancedMesh key={`${ci}-${cap}`} ref={el => { refs.current[ci] = el; }} args={[c.g, c.m, cap]} castShadow receiveShadow frustumCulled={false} />)}
    </>
  );
};

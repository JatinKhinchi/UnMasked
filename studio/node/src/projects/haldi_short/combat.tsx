// Blows and what they do: the cleave into halves, blood, blade trails, sparks, thrown spear.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Asset} from '../haldighati/assets';
import {grain} from '../haldighati/materials';
import {canvasTex, clamp, rnd} from '../haldighati/util';

export type Vec = [number, number, number];
const wrap = (n: number, len: number) => ((Math.floor(n) % len) + len) % len;

// One side (s = +1 / -1 of the unit's own left-right axis) of a horse and rider cut along the middle.
const HalfUnit: React.FC<{horse: Asset; rider: Asset; frame: number; riderFrame: number; position: Vec; ry: number; s: 1 | -1; angle: number; slide: number}> = ({horse, rider, frame, riderFrame, position, ry, s, angle, slide}) => {
  const m = useMemo(() => {
    const plane = new THREE.Plane();
    const clip = <T extends THREE.Material>(x: T) => { x.clippingPlanes = [plane]; x.clipShadows = true; return x; };
    return {
      plane,
      matte: clip(grain(new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.82, metalness: 0.02, side: THREE.FrontSide}), 90, 0.16)),
      metal: clip(grain(new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.34, metalness: 0.72, side: THREE.FrontSide, envMapIntensity: 1.3}), 45, 0.2)),
      // the inside faces seen through the cut read as a solid red cross-section
      cap: clip(grain(new THREE.MeshStandardMaterial({color: '#580807', emissive: '#1a0100', roughness: 0.42, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2}), 11, 0.45)),
    };
  }, []);
  const gl = useThree(x => x.gl);
  gl.localClippingEnabled = true;
  const M = new THREE.Matrix4().makeTranslation(...position)
    .multiply(new THREE.Matrix4().makeRotationY(ry))
    .multiply(new THREE.Matrix4().makeTranslation(s * 0.3, 0, 0))
    .multiply(new THREE.Matrix4().makeRotationZ(-s * angle))
    .multiply(new THREE.Matrix4().makeTranslation(-s * 0.3 + s * slide, 0, 0));
  m.plane.set(new THREE.Vector3(s, 0, 0), 0).applyMatrix4(M);
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  M.decompose(p, q, sc);
  const i = wrap(frame, horse.frames), ri = wrap(riderFrame, rider.frames);
  const [, sy, sz, pitch] = horse.saddle![i];
  const pel = rider.pelvis!;
  const parts = (a: Asset, fr: number) => a.parts.map((part, k) => (
    <React.Fragment key={k}>
      <mesh geometry={part.geoms[fr]} material={part.metal ? m.metal : m.matte} castShadow receiveShadow />
      <mesh geometry={part.geoms[fr]} material={m.cap} />
    </React.Fragment>
  ));
  return (
    <group position={p} quaternion={q}>
      {parts(horse, i)}
      <group position={[0, sy - 0.02, sz]} rotation={[(pitch * Math.PI) / 360, 0, 0]}>
        <group position={[0, -pel[1] + 0.09, -pel[2]]}>{parts(rider, ri)}</group>
      </group>
    </group>
  );
};
export const CutInTwo: React.FC<{horse: Asset; rider: Asset; frame: number; riderFrame?: number; position: Vec; ry: number; angle: number; slide: number}> = ({riderFrame = 0, ...p}) => (
  <>{([1, -1] as const).map(s => <HalfUnit key={s} {...p} riderFrame={riderFrame} s={s} />)}</>
);

// Droplets thrown from the line a-b; they fall, land and stay as spatter. t is seconds since the blow.
export const Spray: React.FC<{t: number; a: Vec; b: Vec; ground: number; n?: number; speed?: number; up?: number; size?: number; seed?: number}> = ({t, a, b, ground, n = 260, speed = 2.6, up = 2.4, size = 1, seed = 0}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({color: '#8d0c08', emissive: '#2a0200', roughness: 0.25, metalness: 0.05}), []);
  useLayoutEffect(() => {
    const mesh = ref.current!; const o = new THREE.Object3D(); let count = 0;
    const g = -9.8;
    for (let i = 0; i < n; i++) {
      const r = (k: number) => rnd(seed + i * 7 + k);
      const ti = t - r(1) * r(1) * 0.28;
      if (ti <= 0) continue;
      const u = r(2);
      const x0 = a[0] + (b[0] - a[0]) * u, y0 = a[1] + (b[1] - a[1]) * u, z0 = a[2] + (b[2] - a[2]) * u;
      const vx = (r(3) - 0.5) * 2 * speed, vy = (r(4) - 0.25) * up, vz = (r(5) - 0.5) * speed;
      // time at which it reaches the ground
      const land = (-vy - Math.sqrt(vy * vy - 2 * g * Math.max(0, y0 - ground))) / g;
      const tt = Math.min(ti, land);
      const rad = (0.006 + r(6) * r(6) * r(6) * 0.022) * size;
      o.position.set(x0 + vx * tt, y0 + vy * tt + 0.5 * g * tt * tt, z0 + vz * tt);
      if (ti >= land) { o.position.y = ground + 0.02; o.rotation.set(0, 0, 0); o.scale.set(rad * 2.4, rad * 0.2, rad * 2.4); }
      else {
        const v = new THREE.Vector3(vx, vy + g * tt, vz);
        o.scale.set(rad, rad * (1 + Math.min(0.9, v.length() * 0.18)), rad);
        o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
      }
      o.updateMatrix(); mesh.setMatrixAt(count++, o.matrix);
    }
    mesh.count = count; mesh.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[undefined, mat, n]} frustumCulled={false}><sphereGeometry args={[1, 7, 5]} /></instancedMesh>;
};

// Spreading pool: a ragged splash with stray drops round it.
export const Pool: React.FC<{x: number; y: number; z: number; r: number; seed?: number}> = ({x, y, z, r, seed = 0}) => {
  const tex = useMemo(() => canvasTex(256, 256, g => {
    g.clearRect(0, 0, 256, 256);
    const blob = (cx: number, cy: number, rr: number, alpha: number) => {
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr);
      gr.addColorStop(0, `rgba(78,5,3,${alpha})`); gr.addColorStop(0.75, `rgba(70,4,2,${alpha * 0.92})`); gr.addColorStop(1, 'rgba(70,4,2,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();
    };
    blob(128, 128, 62, 0.95);
    for (let i = 0; i < 26; i++) { const an = rnd(seed + i) * 6.283, d = 26 + rnd(seed + i + 40) * 46; blob(128 + Math.cos(an) * d, 128 + Math.sin(an) * d, 10 + rnd(seed + i + 80) * 22, 0.9); }
    for (let i = 0; i < 60; i++) { const an = rnd(seed + i + 120) * 6.283, d = 70 + rnd(seed + i + 200) * 54; blob(128 + Math.cos(an) * d, 128 + Math.sin(an) * d, 1.5 + rnd(seed + i + 260) * 5, 0.85); }
  }), [seed]);
  if (r <= 0.01) return null;
  return <mesh position={[x, y + 0.035, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[r * 2.6, r * 2.6, 1]} receiveShadow><planeGeometry args={[1, 1]} /><meshStandardMaterial map={tex} transparent depthWrite={false} roughness={0.22} metalness={0.1} polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} /></mesh>;
};

// Ribbon left by a blade along a curve through pts; `head` (0..1) is how far the blade has travelled, `fade` its opacity.
export const Trail: React.FC<{pts: Vec[]; head: number; fade: number; width?: number}> = ({pts, head, fade, width = 0.22}) => {
  if (head <= 0.01 || fade <= 0.01) return null;
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const n = 32, pos: number[] = [], idx: number[] = [], col: number[] = [];
  const h = Math.min(1, head), tail = Math.max(0, h - 0.65);
  for (let i = 0; i <= n; i++) {
    const k = i / n, u = tail + (h - tail) * k;
    const p = curve.getPoint(u), tg = curve.getTangent(u);
    const side = new THREE.Vector3(0, 0, 1).cross(tg).normalize().multiplyScalar(width * 0.55 * k * k + 0.006);
    pos.push(p.x + side.x, p.y + side.y, p.z + side.z, p.x - side.x * 0.3, p.y - side.y * 0.3, p.z - side.z * 0.3);
    col.push(1, 1, 1, k * k, 1, 1, 1, 0);
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  return <mesh geometry={g} frustumCulled={false}><meshBasicMaterial vertexColors color={[2.6, 2.4, 2.0] as any} transparent opacity={fade} side={THREE.DoubleSide} depthWrite={false} fog={false} /></mesh>;
};

// Sparks / splinters flying from a point of impact. t is seconds since the hit.
export const Burst: React.FC<{t: number; at: Vec; n?: number; color?: number[]; size?: number; seed?: number; life?: number; core?: boolean}> = ({t, at, n = 22, color = [6, 4, 1.4], size = 1, seed = 0, life = 0.35, core = true}) => {
  if (t < 0 || t > life) return null;
  const k = t / life;
  return (
    <group position={at}>
      {Array.from({length: n}).map((_, i) => {
        const d = new THREE.Vector3(rnd(seed + i) - 0.5, rnd(seed + i + 91) - 0.4, rnd(seed + i + 47) - 0.5).normalize();
        const p = d.clone().multiplyScalar((0.15 + rnd(seed + i + 13) * 0.75) * size * Math.sqrt(k));
        p.y -= k * k * 0.3 * size;
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
        return <mesh key={i} position={p} quaternion={q} scale={[1 - k, 1 - k, 1 - k]}><boxGeometry args={[0.022 * size, 0.2 * size, 0.022 * size]} /><meshBasicMaterial color={color as any} /></mesh>;
      })}
      {core && k < 0.4 && <mesh scale={(1 - k / 0.4) * size * 0.16}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color={color as any} /></mesh>}
    </group>
  );
};

// A lance whose head sits at the group origin, pointing along `dir`.
export const Spear: React.FC<{at: THREE.Vector3; dir: THREE.Vector3}> = ({at, dir}) => (
  <group position={at} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())}>
    <mesh position={[0, -1.1, 0]} castShadow><cylinderGeometry args={[0.028, 0.028, 2.3, 8]} /><meshStandardMaterial color="#6e4a2a" /></mesh>
    <mesh position={[0, 0.17, 0]}><coneGeometry args={[0.07, 0.32, 8]} /><meshStandardMaterial color="#d5d9de" metalness={0.85} roughness={0.25} /></mesh>
    <mesh position={[0.09, -0.12, 0]}><boxGeometry args={[0.17, 0.3, 0.008]} /><meshStandardMaterial color="#d9621a" side={THREE.DoubleSide} /></mesh>
  </group>
);

// Sword lashed to the elephant's trunk: grip at `at`, blade running along `dir`.
export const TrunkBlade: React.FC<{at: THREE.Vector3; dir: THREE.Vector3}> = ({at, dir}) => (
  <group position={at} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize())}>
    <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.085, 0.085, 0.34, 10]} /><meshStandardMaterial color="#47210f" /></mesh>
    <mesh position={[0, 0, 0.2]}><boxGeometry args={[0.07, 0.32, 0.06]} /><meshStandardMaterial color="#c99b4a" metalness={0.85} roughness={0.3} /></mesh>
    {[0, 1, 2].map(i => <mesh key={i} position={[0, -i * i * 0.025, 0.41 + i * 0.3]} rotation={[i * 0.1, 0, 0]} castShadow><boxGeometry args={[0.024, 0.13 - i * 0.012, 0.33]} /><meshStandardMaterial color="#dfe4ea" metalness={0.9} roughness={0.22} /></mesh>)}
    <mesh position={[0, -0.13, 1.21]} rotation={[Math.PI / 2 + 0.3, 0, 0]} scale={[0.25, 1, 1]}><coneGeometry args={[0.055, 0.22, 8]} /><meshStandardMaterial color="#dfe4ea" metalness={0.9} roughness={0.22} /></mesh>
  </group>
);

// slow-motion topple: 0 upright, 1 flat on the ground, t frames after the blade lands
export const fallT = (t: number) => clamp((t - 4) / 48) ** 1.5;

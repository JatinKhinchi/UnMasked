// Objects and structures placed inside shots.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {canvasTex, clamp, fbm, rnd} from '../haldighati/util';

type P = [number, number, number];
export const GOLD = '#c99b4a';
const Std: React.FC<{c: string; r?: number; m?: number; flat?: boolean; e?: string}> = ({c, r = 0.85, m = 0, flat, e}) => <meshStandardMaterial color={c} roughness={r} metalness={m} flatShading={flat} emissive={e ?? '#000000'} side={THREE.DoubleSide} />;
const gold = <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.3} />;
const silver = <meshStandardMaterial color="#d8dce2" metalness={0.92} roughness={0.22} />;
export const Box: React.FC<{p: P; s: P; c: string; ry?: number; rx?: number; rz?: number; r?: number; m?: number}> = ({p, s, c, ry = 0, rx = 0, rz = 0, r, m}) => <mesh position={p} rotation={[rx, ry, rz]} castShadow receiveShadow><boxGeometry args={s} /><Std c={c} r={r} m={m} /></mesh>;
export const Cyl: React.FC<{p: P; r: number; h: number; c: string; r2?: number; seg?: number; rx?: number; rz?: number; ry?: number; m?: number; ro?: number}> = ({p, r, h, c, r2, seg = 20, rx = 0, rz = 0, ry = 0, m, ro}) => <mesh position={p} rotation={[rx, ry, rz]} castShadow receiveShadow><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Std c={c} m={m} r={ro} /></mesh>;
export const Ball: React.FC<{p: P; s: P | number; c: string; m?: number; r?: number}> = ({p, s, c, m, r}) => <mesh position={p} scale={s} castShadow receiveShadow><sphereGeometry args={[1, 20, 14]} /><Std c={c} m={m} r={r} /></mesh>;

// ---------------- seats and royal things ----------------
export const Throne: React.FC<{p: P; ry?: number; c?: string; trim?: string; dais?: number}> = ({p, ry = 0, c = '#8c1f24', trim = GOLD, dais = 2}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {Array.from({length: dais}).map((_, i) => <Box key={i} p={[0, 0.07 + i * 0.14 - dais * 0.14, -0.1]} s={[2.6 - i * 0.5, 0.14, 2.0 - i * 0.35]} c={i % 2 ? '#d9b878' : '#a8743c'} />)}
    <Box p={[0, 0.38, -0.1]} s={[1.0, 0.16, 0.72]} c={c} />
    <Box p={[0, 0.27, -0.1]} s={[1.1, 0.1, 0.8]} c={trim} m={0.8} r={0.3} />
    {[-0.5, 0.5].map(x => [-0.42, 0.22].map(z => <Cyl key={`${x}${z}`} p={[x, 0.13, z]} r={0.07} h={0.26} c={trim} m={0.8} ro={0.3} />))}
    <mesh position={[0, 0.95, -0.46]} castShadow><boxGeometry args={[1.05, 1.0, 0.09]} /><Std c={c} /></mesh>
    <mesh position={[0, 1.45, -0.46]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.52, 0.52, 0.09, 30, 1, false, Math.PI / 2, Math.PI]} />{gold}</mesh>
    <mesh position={[0, 2.02, -0.46]}><sphereGeometry args={[0.08, 12, 10]} />{gold}</mesh>
    {[-0.56, 0.56].map(x => <group key={x}><Cyl p={[x, 0.66, -0.1]} r={0.09} h={0.62} c={c} rx={Math.PI / 2} /><Ball p={[x, 0.66, 0.24]} s={0.1} c={trim} m={0.8} r={0.3} /><Cyl p={[x * 1.02, 1.0, -0.46]} r={0.05} h={1.2} c={trim} m={0.8} ro={0.3} /></group>)}
  </group>
);
export const Gaddi: React.FC<{p: P; ry?: number; c?: string}> = ({p, ry = 0, c = '#a8321f'}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.08, 0]} s={[1.5, 0.16, 1.2]} c={c} /><Box p={[0, 0.175, 0]} s={[1.3, 0.03, 1.0]} c="#e2c068" />
    <Cyl p={[0, 0.34, -0.45]} r={0.19} h={1.2} c={c} rz={Math.PI / 2} />
    {[-0.62, 0.62].map(x => <Cyl key={x} p={[x, 0.27, 0.05]} r={0.11} h={0.7} c="#e2c068" rx={Math.PI / 2} />)}
  </group>
);
export const Cushion: React.FC<{p: P; c?: string; s?: number}> = ({p, c = '#7a1a24', s = 1}) => (
  <group position={p} scale={s}>
    <Ball p={[0, 0.09, 0]} s={[0.55, 0.14, 0.45]} c={c} />
    <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.55, 0.45, 0.4]}><torusGeometry args={[1, 0.045, 8, 48]} />{gold}</mesh>
    {[[-0.52, -0.3], [0.52, -0.3], [-0.52, 0.3], [0.52, 0.3]].map(([x, z]) => <Ball key={`${x}${z}`} p={[x * 0.9, 0.07, z]} s={0.05} c={GOLD} m={0.8} r={0.3} />)}
  </group>
);
// A royal turban with jewel and plume, resting on its own (the crown of Mewar).
export const TurbanProp: React.FC<{p: P; c?: string; c2?: string; s?: number; ry?: number; tilt?: number}> = ({p, c = '#e0761e', c2 = '#b8361a', s = 0.5, ry = 0, tilt = 0}) => (
  <group position={p} scale={s} rotation={[tilt, ry, 0]}>
    <Ball p={[0, 0.16, 0]} s={[0.3, 0.2, 0.31]} c={c} />
    {Array.from({length: 9}).map((_, i) => <mesh key={i} position={[0, 0.07 + i * 0.026, 0]} rotation={[Math.PI / 2 + ((i % 2) * 2 - 1) * 0.13, (rnd(i) - 0.5) * 0.12, 0]} castShadow><torusGeometry args={[0.31 - i * i * 0.0022, 0.038, 8, 44]} /><Std c={i % 3 ? c : c2} /></mesh>)}
    <mesh position={[0, 0.2, 0.31]}><sphereGeometry args={[0.055, 14, 10]} /><meshStandardMaterial color="#b01020" metalness={0.5} roughness={0.15} emissive="#300004" /></mesh>
    <mesh position={[0, 0.2, 0.3]}><torusGeometry args={[0.07, 0.014, 8, 24]} />{gold}</mesh>
    <mesh position={[0.02, 0.45, 0.24]} rotation={[-0.5, 0, -0.2]} castShadow><coneGeometry args={[0.05, 0.42, 8]} /><Std c="#f2e6c8" /></mesh>
    {Array.from({length: 18}).map((_, i) => { const a = -1.7 + i * 0.2; return <mesh key={i} position={[Math.sin(a) * 0.335, 0.1 - Math.cos(a * 2) * 0.012, Math.cos(a) * 0.335]}><sphereGeometry args={[0.017, 8, 6]} /><Std c="#f4efe2" r={0.3} /></mesh>; })}
  </group>
);
export const Crown: React.FC<{p: P; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.09, 0]} castShadow><cylinderGeometry args={[0.27, 0.25, 0.14, 40, 1, true]} /><meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} side={THREE.DoubleSide} /></mesh>
    {[0.025, 0.16].map(y => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[y < 0.1 ? 0.252 : 0.27, 0.02, 10, 48]} />{gold}</mesh>)}
    <mesh position={[0, 0.14, 0]} scale={[1, 0.85, 1]} castShadow><sphereGeometry args={[0.245, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#8a1424" roughness={0.85} /></mesh>
    {Array.from({length: 8}).map((_, i) => { const a = i / 8 * 6.283; return <group key={i} rotation={[0, a, 0]}>
      <mesh position={[0, 0.23, 0.265]} scale={[1, 1.5, 0.3]} castShadow><octahedronGeometry args={[0.058]} />{gold}</mesh>
      <mesh position={[0, 0.34, 0.265]}><sphereGeometry args={[0.022, 10, 8]} /><Std c="#f4efe2" r={0.25} /></mesh>
      <mesh position={[0, 0.09, 0.265]}><sphereGeometry args={[0.03, 10, 8]} /><Std c={i % 2 ? '#a01020' : '#106a40'} r={0.2} /></mesh>
      <mesh position={[0.1, 0.19, 0.245]}><sphereGeometry args={[0.018, 8, 6]} /><Std c="#f4efe2" r={0.25} /></mesh></group>; })}
    <mesh position={[0, 0.37, 0]} castShadow><sphereGeometry args={[0.055, 16, 12]} />{gold}</mesh>
    <mesh position={[0.02, 0.52, 0]} rotation={[0, 0, -0.18]} castShadow><coneGeometry args={[0.04, 0.26, 8]} /><Std c="#f2e6c8" /></mesh>
  </group>
);

// ---------------- weapons ----------------
export const Sword: React.FC<{p: P; rz?: number; ry?: number; rx?: number; s?: number; curved?: boolean}> = ({p, rz = 0, ry = 0, rx = 0, s = 1, curved = true}) => {
  const blade = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.045, 0); sh.quadraticCurveTo(-0.06, 0.55, curved ? 0.13 : -0.02, 1.08); sh.quadraticCurveTo(curved ? 0.1 : 0.05, 0.62, 0.045, 0);
    return new THREE.ExtrudeGeometry(sh, {depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.005, bevelSegments: 1});
  }, [curved]);
  return (
    <group position={p} rotation={[rx, ry, rz]} scale={s}>
      <mesh geometry={blade} castShadow>{silver}</mesh>
      <mesh position={[0, -0.01, 0.006]} castShadow><boxGeometry args={[0.26, 0.045, 0.06]} />{gold}</mesh>
      <mesh position={[0, -0.13, 0.006]}><cylinderGeometry args={[0.032, 0.032, 0.2, 12]} /><Std c="#5a2a1a" /></mesh>
      <mesh position={[0, -0.25, 0.006]}><cylinderGeometry args={[0.08, 0.08, 0.03, 16]} />{gold}</mesh>
      <mesh position={[0.075, -0.13, 0.006]} rotation={[0, 0, Math.PI / 2 + Math.PI]}><torusGeometry args={[0.11, 0.012, 8, 20, Math.PI]} />{gold}</mesh>
    </group>
  );
};
export const Spear: React.FC<{p: P; rz?: number; rx?: number; ry?: number; len?: number}> = ({p, rz = 0, rx = 0, ry = 0, len = 2.6}) => (
  <group position={p} rotation={[rx, ry, rz]}>
    <mesh castShadow><cylinderGeometry args={[0.022, 0.026, len, 8]} /><Std c="#6a4424" /></mesh>
    <mesh position={[0, len / 2 + 0.16, 0]} scale={[1, 1, 0.35]} castShadow><coneGeometry args={[0.065, 0.34, 6]} />{silver}</mesh>
    <mesh position={[0, len / 2 - 0.02, 0]}><torusGeometry args={[0.035, 0.012, 8, 16]} />{gold}</mesh>
    <mesh position={[0, -len / 2, 0]}><coneGeometry args={[0.03, 0.1, 6]} />{silver}</mesh>
  </group>
);
export const ShieldProp: React.FC<{p: P; ry?: number; rx?: number; c?: string; s?: number}> = ({p, ry = 0, rx = 0, c = '#3a241a', s = 1}) => (
  <group position={p} rotation={[rx, ry, 0]} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.22, 1]} castShadow><sphereGeometry args={[0.45, 32, 14, 0, 6.283, 0, Math.PI / 2]} /><Std c={c} r={0.45} m={0.3} /></mesh>
    <mesh><torusGeometry args={[0.45, 0.028, 8, 48]} />{gold}</mesh>
    {[0.8, 2.35, 3.9, 5.5].map(a => <mesh key={a} position={[Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.09]}><sphereGeometry args={[0.055, 10, 8]} />{gold}</mesh>)}
  </group>
);
export const Bow: React.FC<{p: P; rz?: number; s?: number}> = ({p, rz = 0, s = 1}) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.1, 0.7, 0), new THREE.Vector3(0.17, 0.4, 0), new THREE.Vector3(0.06, 0, 0), new THREE.Vector3(0.17, -0.4, 0), new THREE.Vector3(-0.1, -0.7, 0)]), 40, 0.022, 8), []);
  return <group position={p} rotation={[0, 0, rz]} scale={s}><mesh geometry={g} castShadow><Std c="#7a4a22" /></mesh><mesh position={[-0.1, 0, 0]}><cylinderGeometry args={[0.004, 0.004, 1.4, 5]} /><Std c="#e8dcc0" /></mesh></group>;
};
export const Arrow: React.FC<{p: P; rz?: number; rx?: number; ry?: number}> = ({p, rz = 0, rx = 0, ry = 0}) => (
  <group position={p} rotation={[rx, ry, rz]}>
    <mesh castShadow><cylinderGeometry args={[0.012, 0.012, 0.95, 6]} /><Std c="#5a3a20" /></mesh>
    <mesh position={[0, 0.52, 0]}><coneGeometry args={[0.035, 0.11, 6]} />{silver}</mesh>
    {[0, 1.57].map(a => <mesh key={a} position={[0, -0.4, 0]} rotation={[0, a, 0]}><boxGeometry args={[0.09, 0.15, 0.004]} /><Std c="#e8dcc0" /></mesh>)}
  </group>
);
export const Gun: React.FC<{p: P; ry?: number; rz?: number}> = ({p, ry = 0, rz = 0}) => (
  <group position={p} rotation={[0, ry, rz]}>
    <Cyl p={[0, 0, 0.35]} r={0.028} h={1.2} c="#3c3a38" rx={Math.PI / 2} m={0.8} ro={0.35} />
    <Box p={[0, -0.045, -0.1]} s={[0.06, 0.08, 0.8]} c="#5a3418" /><Box p={[0, -0.1, -0.52]} s={[0.06, 0.2, 0.22]} c="#5a3418" rx={0.4} />
    {[0.1, 0.55, 0.85].map(z => <mesh key={z} position={[0, 0, z]}><torusGeometry args={[0.034, 0.008, 8, 14]} />{gold}</mesh>)}
  </group>
);
export const Cannon: React.FC<{p: P; ry?: number; recoil?: number}> = ({p, ry = 0, recoil = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <group position={[0, 0, -recoil]}>
      <Cyl p={[0, 0.72, 0.2]} r={0.24} r2={0.17} h={2.0} c="#4a4440" rx={Math.PI / 2 - 0.1} m={0.85} ro={0.35} />
      {[-0.5, 0.1, 0.7, 1.15].map(z => <mesh key={z} position={[0, 0.71 + z * 0.1, z]} rotation={[-0.1, 0, 0]}><torusGeometry args={[0.23 - z * 0.028, 0.035, 8, 24]} />{gold}</mesh>)}
      <Box p={[0, 0.45, -0.2]} s={[0.55, 0.22, 1.7]} c="#5c3a1e" rx={0.06} />
      {[-0.45, 0.45].map(x => <group key={x} position={[x, 0.46, -0.1]} rotation={[0, Math.PI / 2, 0]}><mesh castShadow><torusGeometry args={[0.42, 0.06, 8, 28]} /><Std c="#4a2c14" /></mesh>{[0, 1, 2, 3].map(i => <mesh key={i} rotation={[0, 0, i * 0.785]}><boxGeometry args={[0.82, 0.05, 0.05]} /><Std c="#5c3a1e" /></mesh>)}</group>)}
    </group>
  </group>
);
// Fire burst with rolling smoke. t = frames since it went off.
export const Blast: React.FC<{p: P; t: number; s?: number; seed?: number; debris?: number}> = ({p, t, s = 1, seed = 0, debris = 26}) => {
  if (t < 0) return null;
  const k = clamp(t / 12);
  return (
    <group position={p} scale={s}>
      {t < 16 && <><pointLight color="#ffb050" intensity={200 * (1 - t / 16)} distance={30} />{[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[(rnd(i + seed) - 0.5) * k * 1.6, rnd(i + seed + 1) * k * 1.4, (rnd(i + seed + 2) - 0.5) * k * 1.6]} scale={0.25 + k * 0.8}><sphereGeometry args={[0.7, 14, 10]} /><meshBasicMaterial color={[6, 2.8 - i * 0.3, 0.5] as any} transparent opacity={(1 - t / 16) * 0.9} depthWrite={false} /></mesh>)}</>}
      {Array.from({length: debris}).map((_, i) => { const a = rnd(i + seed + 9) * 6.283, v = 0.05 + rnd(i + seed + 10) * 0.12, u = 0.12 + rnd(i + seed + 11) * 0.18; const y = u * t - 0.0055 * t * t; if (y < -0.2) return null; return <mesh key={i} position={[Math.cos(a) * v * t, Math.max(0.05, y), Math.sin(a) * v * t]} rotation={[t * 0.2 * rnd(i), t * 0.15, 0]} scale={0.05 + rnd(i + 3) * 0.12} castShadow><dodecahedronGeometry args={[1, 0]} /><Std c="#5a4230" flat /></mesh>; })}
      <SmokeColumn p={[0, 0, 0]} f={t} n={14} rise={3.5} size={1.3} seed={seed} once />
    </group>
  );
};

let soft: THREE.Texture | null = null;
const softTex = () => (soft ??= canvasTex(128, 128, g => {
  for (let i = 0; i < 46; i++) { const x = 64 + (rnd(i) - 0.5) * 66, y = 64 + (rnd(i + 1) - 0.5) * 56, r = 12 + rnd(i + 2) * 24; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.17)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
}));
export const SmokeColumn: React.FC<{p: P; f: number; n?: number; rise?: number; size?: number; color?: string; seed?: number; once?: boolean; opacity?: number; wind?: number}> = ({p, f, n = 16, rise = 7, size = 1.4, color = '#4a3a34', seed = 0, once, opacity = 0.7, wind = 0.25}) => (
  <group position={p}>
    {Array.from({length: n}).map((_, i) => {
      const life = once ? clamp((f - i) / 60) : (f * 0.008 + i / n + rnd(i + seed)) % 1;
      if (life <= 0 || life >= 1) return null;
      const sc = size * (0.5 + life * 2);
      return <sprite key={i} position={[life * life * rise * wind + (rnd(i + seed + 2) - 0.5) * size, life * rise, (rnd(i + seed + 3) - 0.5) * size]} scale={[sc, sc, 1]}><spriteMaterial map={softTex()} color={color} transparent depthWrite={false} opacity={opacity * Math.sin(Math.PI * Math.min(0.98, life + 0.04))} rotation={rnd(i + seed) * 6 + life} /></sprite>;
    })}
  </group>
);
export const Fire: React.FC<{p: P; f: number; s?: number; light?: number; seed?: number}> = ({p, f, s = 1, light = 16, seed = 0}) => (
  <group position={p} scale={s}>
    {light > 0 && <pointLight position={[0, 0.7, 0]} color="#ff8a2a" intensity={light + Math.sin(f * 0.7 + seed) * 3 + Math.sin(f * 1.9) * 1.5} distance={14 * s} />}
    {[0, 1, 2, 3, 4].map(i => <Cyl key={i} p={[Math.cos(i * 1.26) * 0.18, 0.08, Math.sin(i * 1.26) * 0.18]} r={0.06} h={0.55} c="#3a2416" ry={-i * 1.26} rz={1.2} />)}
    {Array.from({length: 12}).map((_, i) => { const k = (f * 0.06 + rnd(i + seed)) % 1; return <mesh key={'f' + i} position={[(rnd(i + 2 + seed) - 0.5) * 0.3 * (1 - k), 0.12 + k * 0.65, (rnd(i + 3) - 0.5) * 0.3 * (1 - k)]} scale={[1 - k, 1.9 * (1 - k * 0.5), 1 - k]}><sphereGeometry args={[0.1, 8, 6]} /><meshBasicMaterial color={[4.5, 2.2 - 1.5 * k, 0.35] as any} transparent opacity={0.85 * (1 - k)} depthWrite={false} /></mesh>; })}
    {Array.from({length: 14}).map((_, i) => { const k = (f * 0.018 + rnd(i + 20 + seed)) % 1; return <mesh key={'s' + i} position={[Math.sin(f * 0.05 + i) * 0.3 + (rnd(i + 21) - 0.5) * 0.4, 0.4 + k * 2.6, (rnd(i + 22) - 0.5) * 0.4]}><sphereGeometry args={[0.012 * (1 - k), 5, 4]} /><meshBasicMaterial color={[1.6, 0.9, 0.3] as any} /></mesh>; })}
  </group>
);
export const Diya: React.FC<{p: P; f: number; s?: number; out?: number}> = ({p, f, s = 1, out = 0}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.06, 0]} castShadow><cylinderGeometry args={[0.2, 0.09, 0.11, 24]} /><Std c="#a8542a" r={0.7} /></mesh>
    <mesh position={[0, 0.115, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.17, 24]} /><Std c="#3a2008" r={0.15} /></mesh>
    {out < 1 && <><mesh position={[0, 0.2 + Math.sin(f * 0.5) * 0.004, 0]} scale={[(1 - out), (2.3 + Math.sin(f * 0.8) * 0.25) * (1 - out), 1 - out]}><sphereGeometry args={[0.035, 12, 10]} /><meshBasicMaterial color={[6, 3, 0.7] as any} /></mesh><pointLight position={[0, 0.35, 0]} color="#ff9a30" intensity={(3 + Math.sin(f * 0.9) * 0.4) * (1 - out)} distance={5} /></>}
    {out > 0 && <SmokeColumn p={[0, 0.18, 0]} f={f} n={8} rise={1.1} size={0.1} color="#b8aca4" opacity={0.5 * out} wind={0.1} />}
  </group>
);

// ---------------- food and vessels ----------------
export const Thali: React.FC<{p: P; metal?: 'gold' | 'silver' | 'brass'; food?: boolean; s?: number}> = ({p, metal = 'gold', food = true, s = 1}) => {
  const mat = <meshStandardMaterial color={metal === 'gold' ? '#dcae4a' : metal === 'silver' ? '#dde2ea' : '#b08a3c'} metalness={0.92} roughness={0.24} />;
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 0.012, 0]} receiveShadow castShadow><cylinderGeometry args={[0.36, 0.34, 0.024, 40]} />{mat}</mesh>
      <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.355, 0.016, 8, 48]} />{mat}</mesh>
      {[0, 1, 2].map(i => { const a = -0.9 + i * 0.9; return <group key={i} position={[Math.sin(a) * 0.2, 0.05, -Math.cos(a) * 0.2]}><mesh castShadow><cylinderGeometry args={[0.075, 0.06, 0.06, 20, 1, true]} />{mat}</mesh>{food && <mesh position={[0, 0.012, 0]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.068, 14, 10]} /><Std c={['#c8922a', '#7a3a16', '#e8dcb8'][i]} /></mesh>}</group>; })}
      {food && <><mesh position={[0.08, 0.05, 0.14]} scale={[1, 0.25, 1]}><sphereGeometry args={[0.12, 18, 12]} /><Std c="#f4ecd8" /></mesh>{[0, 1].map(i => <mesh key={i} position={[-0.14, 0.035 + i * 0.014, 0.1]} rotation={[0, i, 0]}><cylinderGeometry args={[0.1, 0.1, 0.012, 24]} /><Std c="#c8943c" /></mesh>)}</>}
    </group>
  );
};
export const LeafPlate: React.FC<{p: P; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.01, 0]} receiveShadow><cylinderGeometry args={[0.36, 0.34, 0.018, 11]} /><Std c="#5a6a26" /></mesh>
    {Array.from({length: 11}).map((_, i) => <Box key={i} p={[Math.cos(i * 0.571) * 0.25, 0.022, Math.sin(i * 0.571) * 0.25]} s={[0.22, 0.008, 0.012]} c="#7a8a34" ry={-i * 0.571} />)}
    {[0, 1].map(i => <mesh key={i} position={[-0.06 + i * 0.03, 0.035 + i * 0.016, 0]}><cylinderGeometry args={[0.12, 0.12, 0.016, 22]} /><Std c="#a8763a" /></mesh>)}
    <Ball p={[0.13, 0.04, 0.08]} s={[0.07, 0.035, 0.07]} c="#8a6a2a" />
  </group>
);
export const Goblet: React.FC<{p: P; metal?: boolean; s?: number; clay?: boolean}> = ({p, s = 1, clay}) => (
  <group position={p} scale={s}>
    {clay ? <><Cyl p={[0, 0.09, 0]} r={0.055} r2={0.085} h={0.18} c="#a8542c" ro={0.9} /></> : <>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.04, 0.07, 0.04, 16]} />{silver}</mesh><mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.014, 0.014, 0.12, 10]} />{silver}</mesh><mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.08, 0.03, 0.11, 20, 1, true]} /><meshStandardMaterial color="#dde2ea" metalness={0.92} roughness={0.2} side={THREE.DoubleSide} /></mesh></>}
  </group>
);
export const Pot: React.FC<{p: P; s?: number; c?: string; broken?: boolean; seed?: number}> = ({p, s = 1, c = '#a8582c', broken, seed = 0}) => {
  const g = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.18, 0.02], [0.3, 0.2], [0.26, 0.4], [0.12, 0.5], [0.12, 0.58], [0.17, 0.62]].map(([x, y]) => new THREE.Vector2(x, y)), 24), []);
  if (broken) return <group position={p} scale={s}>{Array.from({length: 11}).map((_, i) => <mesh key={i} position={[(rnd(i + seed) - 0.5) * 0.9, 0.02 + rnd(i + seed + 1) * 0.05, (rnd(i + seed + 2) - 0.5) * 0.9]} rotation={[rnd(i + seed) * 0.6 - 0.3 + Math.PI / 2, 0, rnd(i + seed + 3) * 6]} castShadow><circleGeometry args={[0.08 + rnd(i + 4) * 0.13, 3 + (i % 3)]} /><Std c={c} /></mesh>)}</group>;
  return <mesh geometry={g} position={p} scale={s} castShadow receiveShadow><Std c={c} /></mesh>;
};

// ---------------- treasure, paper, instruments ----------------
export const Coins: React.FC<{p: P; n?: number; r?: number; silverish?: boolean; seed?: number; h?: number}> = ({p, n = 220, r = 0.6, silverish, seed = 0, h = 0.35}) => {
  const items = useMemo(() => Array.from({length: n}).map((_, i) => { const a = rnd(i + seed) * 6.283, d = Math.sqrt(rnd(i + seed + 1)) * r; return {p: [Math.cos(a) * d, 0.012 + rnd(i + seed + 2) * h * (1 - d / r), Math.sin(a) * d] as P, rot: [(rnd(i + 3) - 0.5) * 0.9, rnd(i) * 6, (rnd(i + 4) - 0.5) * 0.9] as P}; }), [n, r, seed, h]);
  return <group position={p}>{items.map((it, i) => <mesh key={i} position={it.p} rotation={it.rot} castShadow receiveShadow><cylinderGeometry args={[0.05, 0.05, 0.012, 14]} />{silverish ? silver : gold}</mesh>)}</group>;
};
export const Sack: React.FC<{p: P; s?: number; open?: boolean; seed?: number; c?: string}> = ({p, s = 1, open, seed = 0, c = '#a88a58'}) => (
  <group position={p} scale={s}>
    <Ball p={[0, 0.27, 0]} s={[0.3, 0.32, 0.27]} c={c} r={1} />
    <Cyl p={[0, 0.56, 0]} r={0.11} r2={0.16} h={0.14} c={c} />
    <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.12, 0.02, 8, 20]} /><Std c="#5a2a14" /></mesh>
    {open && <Coins p={[0, 0.58, 0]} n={40} r={0.14} seed={seed} h={0.1} />}
  </group>
);
export const Chest: React.FC<{p: P; ry?: number; open?: number; full?: boolean; s?: number}> = ({p, ry = 0, open = 0, full = true, s = 1}) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <Box p={[0, 0.02, 0]} s={[1.0, 0.04, 0.6]} c="#3a1c0c" />
    {[-0.3, 0.3].map(z => <Box key={z} p={[0, 0.22, z]} s={[1.0, 0.4, 0.05]} c="#5a2c12" />)}
    {[-0.5, 0.5].map(x => <Box key={x} p={[x, 0.22, 0]} s={[0.05, 0.4, 0.62]} c="#5a2c12" />)}
    {[-0.36, 0, 0.36].map(x => <Box key={x} p={[x, 0.22, 0.33]} s={[0.07, 0.42, 0.02]} c={GOLD} m={0.8} r={0.3} />)}
    <group position={[0, 0.42, -0.3]} rotation={[-open * 1.9, 0, 0]}>
      <mesh position={[0, 0, 0.3]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.31, 0.31, 1.0, 24, 1, false, 0, Math.PI]} /><Std c="#5a2c12" /></mesh>
      {[-0.36, 0.36].map(x => <mesh key={x} position={[x, 0, 0.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.317, 0.317, 0.07, 24, 1, true, 0, Math.PI]} />{gold}</mesh>)}
    </group>
    {full && <Coins p={[0, 0.25, 0]} n={160} r={0.29} h={0.14} />}
  </group>
);
// A sheet of hand-made paper with rows of ink strokes (no readable text), optionally partly unrolled.
export const Scroll: React.FC<{p: P; ry?: number; w?: number; l?: number; lines?: number; seed?: number; seal?: boolean; reveal?: number}> = ({p, ry = 0, w = 0.9, l = 1.3, lines = 14, seed = 0, seal, reveal = 1}) => {
  const tex = useMemo(() => canvasTex(512, 768, g => {
    g.fillStyle = '#e8d4a4'; g.fillRect(0, 0, 512, 768);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(120,80,30,${rnd(i + seed) * 0.08})`; g.beginPath(); g.arc(rnd(i + 1) * 512, rnd(i + 2) * 768, rnd(i + 3) * 9, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(60,30,14,0.85)'; g.lineWidth = 3; g.lineCap = 'round';
    for (let r = 0; r < lines; r++) { let x = 56; const y = 90 + r * (600 / lines); while (x < 450) { const ww = 18 + rnd(r * 31 + x + seed) * 46; g.beginPath(); g.moveTo(x, y); for (let k = 1; k < 7; k++) g.lineTo(x + ww * k / 6, y + Math.sin(k * 2.1 + x) * 7 * rnd(x + k)); g.stroke(); g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + ww, y - 9); g.stroke(); x += ww + 14; } }
    g.strokeStyle = 'rgba(150,40,30,0.8)'; g.lineWidth = 6; g.strokeRect(26, 26, 460, 716);
  }, 1, 1), [seed, lines]);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -l / 2 * (1 - reveal)]} scale={[1, reveal, 1]} receiveShadow><planeGeometry args={[w, l]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
      {[-l / 2 - 0.04, -l / 2 + l * reveal + 0.04].map((z, i) => <group key={i}><Cyl p={[0, 0.05, z]} r={0.045} h={w + 0.06} c="#d8bc88" rz={Math.PI / 2} />{[-1, 1].map(x => <Ball key={x} p={[x * (w / 2 + 0.08), 0.05, z]} s={0.055} c={GOLD} m={0.8} r={0.3} />)}</group>)}
      {seal && <Cyl p={[w * 0.22, 0.03, l * 0.3]} r={0.11} h={0.035} c="#9a1c14" ro={0.35} />}
    </group>
  );
};
export const Quill: React.FC<{p: P; f: number; write?: boolean}> = ({p, f, write}) => (
  <group position={[p[0] + (write ? Math.sin(f * 0.5) * 0.05 + ((f * 0.006) % 0.4) - 0.2 : 0), p[1], p[2] + (write ? Math.sin(f * 0.91) * 0.02 : 0)]} rotation={[0.3, 0, -0.55]}>
    <Cyl p={[0, 0.22, 0]} r={0.009} h={0.45} c="#e8e0cc" />
    <mesh position={[0, 0.42, 0]} scale={[0.35, 1, 0.08]}><sphereGeometry args={[0.16, 12, 10]} /><Std c="#8a5a3a" /></mesh>
    <mesh position={[0, -0.02, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.014, 0.06, 8]} /><Std c="#201008" /></mesh>
  </group>
);
export const Inkpot: React.FC<{p: P}> = ({p}) => <group position={p}><Cyl p={[0, 0.07, 0]} r={0.11} r2={0.08} h={0.14} c="#2a4a6a" m={0.4} ro={0.3} /><Cyl p={[0, 0.16, 0]} r={0.055} h={0.04} c={GOLD} m={0.8} ro={0.3} /></group>;
export const Nagada: React.FC<{p: P; s?: number; hit?: number}> = ({p, s = 1, hit = 99}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.42, 0]} castShadow receiveShadow><sphereGeometry args={[0.55, 30, 18, 0, 6.283, Math.PI / 2, Math.PI / 2]} /><Std c="#8a3a18" m={0.35} r={0.45} /></mesh>
    <mesh position={[0, 0.42 - (hit < 5 ? 0.025 * (1 - hit / 5) : 0), 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[0.55, 40]} /><Std c="#e0c8a0" /></mesh>
    <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.55, 0.035, 8, 48]} />{gold}</mesh>
    {Array.from({length: 14}).map((_, i) => { const a = i / 14 * 6.283; return <Cyl key={i} p={[Math.cos(a) * 0.47, 0.2, Math.sin(a) * 0.47]} r={0.008} h={0.48} c="#3a2010" ry={-a} rz={0.55} />; })}
  </group>
);
export const Conch: React.FC<{p: P; ry?: number}> = ({p, ry = 0}) => (
  <group position={p} rotation={[0, ry, -0.3]}>
    <Ball p={[0, 0, 0]} s={[0.16, 0.13, 0.12]} c="#f0e8d8" r={0.3} />
    <mesh position={[0.2, 0.01, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow><coneGeometry args={[0.1, 0.26, 16]} /><Std c="#e8dcc4" r={0.3} /></mesh>
    <mesh position={[-0.17, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.05, 0.015, 8, 16]} />{gold}</mesh>
  </group>
);

// ---------------- structures ----------------
export const Hut: React.FC<{p: P; ry?: number; s?: number; seed?: number}> = ({p, ry = 0, s = 1, seed = 0}) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <Cyl p={[0, 1.0, 0]} r={1.55} h={2.0} c={['#b8865a', '#a8764a', '#c89a6a'][seed % 3]} seg={18} />
    <mesh position={[0, 2.75, 0]} castShadow receiveShadow><coneGeometry args={[2.05, 1.6, 18]} /><Std c={['#9a7a3a', '#8a6a30', '#a88a44'][seed % 3]} r={1} flat /></mesh>
    <Box p={[0, 0.7, 1.52]} s={[0.7, 1.4, 0.14]} c="#3a2212" />
    <Box p={[0, 1.46, 1.54]} s={[0.9, 0.1, 0.18]} c="#5a3a1e" />
    {[-0.9, 0.9].map(x => <Box key={x} p={[x, 1.25, 1.27]} s={[0.34, 0.34, 0.1]} c="#2a1a0e" ry={x * 0.6} />)}
  </group>
);
export const House: React.FC<{p: P; ry?: number; w?: number; h?: number; c?: string; seed?: number; lit?: boolean}> = ({p, ry = 0, w = 3, h = 2.6, c = '#c8a074', seed = 0, lit}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, h / 2, 0]} s={[w, h, 2.6]} c={c} />
    <Box p={[0, h + 0.08, 0]} s={[w + 0.25, 0.16, 2.85]} c="#8a6a48" />
    {Array.from({length: Math.floor(w / 0.6)}).map((_, i) => <Box key={i} p={[-w / 2 + 0.3 + i * 0.6, h + 0.3, 1.33]} s={[0.3, 0.3, 0.16]} c={c} />)}
    <Box p={[(rnd(seed) - 0.5) * (w - 1.2), 0.75, 1.32]} s={[0.75, 1.5, 0.06]} c="#3a2010" />
    {[-1, 1].map(k => <mesh key={k} position={[k * w * 0.3, h * 0.68, 1.31]}><planeGeometry args={[0.45, 0.55]} />{lit ? <meshBasicMaterial color={[2.2, 1.2, 0.35] as any} /> : <Std c="#2a180c" />}</mesh>)}
    {seed % 2 === 0 && <mesh position={[w * 0.2, h + 0.15, -0.3]} castShadow><sphereGeometry args={[0.55, 18, 10, 0, 6.283, 0, Math.PI / 2]} /><Std c="#e0cca0" /></mesh>}
  </group>
);
export const Tree: React.FC<{p: P; s?: number; seed?: number; banyan?: boolean; c?: string}> = ({p, s = 1, seed = 0, banyan, c = '#55652a'}) => {
  const leaves = useMemo(() => Array.from({length: banyan ? 42 : 16}).map((_, i) => ({p: [(rnd(i + seed) - 0.5) * (banyan ? 7 : 3), (banyan ? 3.9 : 3.3) + (rnd(i + seed + 1) - 0.3) * (banyan ? 1.6 : 1.4), (rnd(i + seed + 2) - 0.5) * (banyan ? 6 : 3)] as P, s: 0.6 + rnd(i + seed + 3) * 0.7, c: rnd(i) > 0.5 ? c : '#6a7832'})), [seed, banyan, c]);
  return (
    <group position={p} scale={s}>
      <Cyl p={[0, 1.6, 0]} r={banyan ? 0.55 : 0.25} r2={banyan ? 0.4 : 0.15} h={3.2} c="#5a4028" seg={10} />
      {banyan && [-2.4, -1.5, 1.7, 2.6].map((x, i) => <Cyl key={i} p={[x, 1.9, (rnd(i + seed) - 0.5) * 3]} r={0.07} h={3.8} c="#6a4e34" seg={6} />)}
      {[0.6, -0.7, 0.2].map((a, i) => <Cyl key={i} p={[a * 0.9, 2.9, (i - 1) * 0.5]} r={0.11} r2={0.06} h={1.8} c="#5a4028" rz={-a} seg={7} />)}
      {leaves.map((l, i) => <mesh key={i} position={l.p} scale={[l.s, l.s * 0.62, l.s]} castShadow><icosahedronGeometry args={[1, 1]} /><Std c={l.c} flat /></mesh>)}
    </group>
  );
};
export const Well: React.FC<{p: P}> = ({p}) => (
  <group position={p}>
    <mesh position={[0, 0.4, 0]} castShadow receiveShadow><cylinderGeometry args={[0.95, 1.0, 0.8, 24, 1, true]} /><Std c="#8a6e50" flat /></mesh>
    <mesh position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.95, 0.09, 8, 32]} /><Std c="#a8895f" /></mesh>
    <mesh position={[0, 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.9, 24]} /><Std c="#1c2c38" r={0.1} m={0.4} /></mesh>
    {[-0.95, 0.95].map(x => <Box key={x} p={[x, 1.3, 0]} s={[0.14, 1.8, 0.14]} c="#5a3a1e" />)}
    <Cyl p={[0, 2.2, 0]} r={0.07} h={2.1} c="#5a3a1e" rz={Math.PI / 2} />
  </group>
);
export const Tent: React.FC<{p: P; ry?: number; s?: number; c?: string; c2?: string; flag?: boolean}> = ({p, ry = 0, s = 1, c = '#d8c8a0', c2 = '#8a2a22', flag = true}) => {
  const tex = useMemo(() => canvasTex(512, 128, g => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? c2 : c; g.fillRect(i * 32, 0, 32, 128); } g.fillStyle = '#c99b4a'; g.fillRect(0, 112, 512, 10); }, 1, 1), [c, c2]);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow><cylinderGeometry args={[1.6, 1.75, 1.6, 16, 1, true, 0.35, 5.6]} /><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} /></mesh>
      <mesh position={[0, 2.25, 0]} castShadow receiveShadow><coneGeometry args={[1.85, 1.35, 16, 1, true]} /><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} /></mesh>
      <mesh position={[0, 3.05, 0]}><sphereGeometry args={[0.11, 10, 8]} />{gold}</mesh>
      {flag && <mesh position={[0.3, 3.35, 0]}><planeGeometry args={[0.55, 0.3]} /><Std c={c2} /></mesh>}
      <Cyl p={[0, 3.1, 0]} r={0.025} h={0.8} c="#5a3a1e" />
    </group>
  );
};
export const Chhatri: React.FC<{p: P; s?: number; c?: string}> = ({p, s = 1, c = '#d8bc8c'}) => (
  <group position={p} scale={s}>
    <Box p={[0, 0.15, 0]} s={[2.4, 0.3, 2.4]} c={c} />
    {[[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]].map(([x, z]) => <Cyl key={`${x}${z}`} p={[x, 1.2, z]} r={0.11} h={1.9} c={c} seg={10} />)}
    <Box p={[0, 2.2, 0]} s={[2.5, 0.16, 2.5]} c={c} />
    <mesh position={[0, 2.25, 0]} scale={[1, 0.85, 1]} castShadow><sphereGeometry args={[1.1, 24, 14, 0, 6.283, 0, Math.PI / 2]} /><Std c={c} /></mesh>
    <mesh position={[0, 3.3, 0]}><coneGeometry args={[0.09, 0.45, 8]} />{gold}</mesh>
  </group>
);
// A hill fort: long walls with merlons and round towers, palaces and chhatris behind.
// A craggy hill: a lumpy half-ball with darker gullies, so no hill reads as a smooth dome.
const hills = new Map<number, THREE.BufferGeometry>();
const hillGeo = (seed: number) => {
  let g = hills.get(seed);
  if (g) return g;
  g = new THREE.SphereGeometry(1, 96, 30, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = g.attributes.position, v = new THREE.Vector3(), col: number[] = [];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = fbm(v.x * 4.5 + seed, v.z * 4.5 + v.y * 3), m = fbm(v.x * 13 + v.y * 7 + seed, v.z * 13);
    const k = 1 + (n - 0.5) * 0.55 + (m - 0.5) * 0.2, up = Math.min(1, (1 - v.y) * 3);
    p.setXYZ(i, v.x * (1 + (k - 1) * (0.35 + up * 0.65)), v.y * (1 + (k - 1) * 0.3), v.z * (1 + (k - 1) * (0.35 + up * 0.65)));
    const shade = 0.72 + (m - 0.3) * 0.7 + (n - 0.5) * 0.4, green = fbm(v.x * 7 + 9, v.z * 7) > 0.56;
    col.push(shade * (green ? 0.72 : 1), shade * (green ? 0.86 : 1), shade * (green ? 0.6 : 1));
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals(); hills.set(seed, g);
  return g;
};
export const Hill: React.FC<{p: P; s: P; c?: string; seed?: number}> = ({p, s, c = '#8a6440', seed = 3}) => <mesh position={p} scale={s} geometry={hillGeo(seed % 7)} receiveShadow castShadow><meshStandardMaterial color={c} vertexColors flatShading roughness={1} /></mesh>;

export const Fort: React.FC<{p: P; w?: number; ry?: number; h?: number; c?: string; seed?: number; breach?: number; tower?: boolean; lit?: boolean; base?: boolean; inner?: boolean}> = ({p, inner = true, w = 60, ry = 0, h = 6, c = '#b4885a', seed = 0, breach = 0, tower, lit, base = true}) => {
  const tex = useMemo(() => canvasTex(512, 256, g => {
    g.fillStyle = c; g.fillRect(0, 0, 512, 256);
    for (let r = 0; r < 10; r++) for (let k = -1; k < 11; k++) { const x = k * 52 + (r % 2) * 26, y = r * 26; const v = rnd(r * 13 + k + seed); g.fillStyle = v > 0.5 ? `rgba(255,230,190,${(v - 0.5) * 0.45})` : `rgba(40,20,5,${(0.5 - v) * 0.45})`; g.fillRect(x + 2, y + 2, 48, 22); }
  }, 6, 1), [c, seed]);
  const mat = <meshStandardMaterial map={tex} roughness={0.95} />;
  const seg = 8, sw = w / seg;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {base && <Hill p={[0, -h * 0.9, -4]} s={[w * 0.62, h * 1.5, w * 0.24]} seed={seed} />}
      {Array.from({length: seg}).map((_, i) => {
        const x = -w / 2 + sw * (i + 0.5), z = Math.sin(i * 1.3 + seed) * 2.2, broken = i === 3 ? breach : 0;
        const hh = h * (1 - broken * 0.82), th = h * (1 - (i === 2 || i === 3 ? breach * 0.62 : 0)); // the towers beside a breach come down too
        return (
          <group key={i} position={[x, base ? h * 0.55 : 0, z]}>
            <mesh position={[0, hh / 2 - 0.5, 0]} castShadow receiveShadow><boxGeometry args={[sw + 0.3, hh, 1.6]} />{mat}</mesh>
            {!broken && Array.from({length: Math.floor(sw / 1.1)}).map((_, k) => <mesh key={k} position={[-sw / 2 + 0.55 + k * 1.1, h - 0.15, 0.55]} castShadow><boxGeometry args={[0.65, 0.7, 0.4]} />{mat}</mesh>)}
            <mesh position={[sw / 2, th / 2 - 0.2, 0.4]} castShadow receiveShadow><cylinderGeometry args={[1.5, 1.9, th + 1, 16]} />{mat}</mesh>
            <mesh visible={th > h * 0.9} position={[sw / 2, th + 0.5, 0.4]} scale={[1, 0.6, 1]}><sphereGeometry args={[1.3, 16, 10, 0, 6.283, 0, Math.PI / 2]} /><Std c="#d0ac7c" /></mesh>
            {broken > 0.5 && Array.from({length: 40}).map((_, k) => <mesh key={'r' + k} position={[(rnd(k) - 0.5) * sw, -0.4 + rnd(k + 1) * 1.4, 0.6 + rnd(k + 2) * 2.6]} rotation={[rnd(k) * 3, rnd(k + 3) * 3, 0]} scale={0.25 + rnd(k + 4) * 0.55} castShadow><dodecahedronGeometry args={[1, 0]} /><Std c={c} flat /></mesh>)}
          </group>
        );
      })}
      {inner && [-0.28, -0.08, 0.16, 0.34].map((k, i) => <group key={i} position={[k * w, h * (base ? 1.5 : 0.95), -5 - (i % 2) * 3]}>
        <Box p={[0, 0, 0]} s={[6 + (i % 2) * 3, h * 0.7 + (i % 3), 4]} c="#c89c6c" />
        {[-2, -0.7, 0.7, 2].map(x => <mesh key={x} position={[x, 0, 2.02]}><planeGeometry args={[0.6, 1.1]} />{lit ? <meshBasicMaterial color={[2.4, 1.3, 0.4] as any} /> : <Std c="#3a2414" />}</mesh>)}
        <Chhatri p={[-2, h * 0.35 + (i % 3) * 0.5, 0]} s={1} /><Chhatri p={[2, h * 0.35 + (i % 3) * 0.5, 0]} s={1.15} />
      </group>)}
      {tower && <group position={[w * 0.04, base ? h * 0.55 : 0, -2]}>{Array.from({length: 8}).map((_, i) => <group key={i}><Box p={[0, 1.5 + i * 1.6, 0]} s={[2.6 - i * 0.14 + (i === 7 ? 0.8 : 0), 1.3, 2.6 - i * 0.14 + (i === 7 ? 0.8 : 0)]} c="#d4ae7a" /><Box p={[0, 2.25 + i * 1.6, 0]} s={[3.1 - i * 0.14, 0.2, 3.1 - i * 0.14]} c="#a8825a" /></group>)}<mesh position={[0, 14.5, 0]}><sphereGeometry args={[1.2, 16, 10, 0, 6.283, 0, Math.PI / 2]} /><Std c="#d4ae7a" /></mesh></group>}
    </group>
  );
};
export const Gate: React.FC<{p: P; ry?: number; open?: number; w?: number}> = ({p, ry = 0, open = 0, w = 4}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-1, 1].map(k => <group key={k}>
      <Box p={[k * (w / 2 + 1.5), 2.8, 0]} s={[3, 5.6, 1.6]} c="#b08458" /><Cyl p={[k * (w / 2 + 3.2), 3, 0.3]} r={1.4} h={6.4} c="#a87c50" /><Chhatri p={[k * (w / 2 + 3.2), 6.2, 0.3]} s={0.9} />
      <group position={[k * w / 2, 0, 0.3]} rotation={[0, k * open * 1.7, 0]}>
        <Box p={[-k * w / 4, 2.1, 0]} s={[w / 2, 4.2, 0.22]} c="#5a3418" />
        {[0.7, 1.7, 2.7, 3.7].map(y => <React.Fragment key={y}><Box p={[-k * w / 4, y, 0.13]} s={[w / 2 - 0.1, 0.16, 0.05]} c="#2a2a2e" m={0.7} r={0.4} />{[0.3, 0.8, 1.3, 1.8].map(x => <mesh key={x} position={[-k * x, y, 0.2]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.07, 0.16, 8]} />{gold}</mesh>)}</React.Fragment>)}
      </group>
    </group>)}
    <Box p={[0, 5.0, 0]} s={[w + 0.4, 1.4, 1.6]} c="#b89064" />
    {Array.from({length: 11}).map((_, i) => <Box key={i} p={[(i - 5) * (w + 5) / 11, 6.0, 0.55]} s={[0.55, 0.6, 0.4]} c="#b89064" />)}
  </group>
);
export const Temple: React.FC<{p: P; s?: number; c?: string}> = ({p, s = 1, c = '#d0a878'}) => (
  <group position={p} scale={s}>
    <Box p={[0, 0.3, 0]} s={[5, 0.6, 5]} c="#a8845c" /><Box p={[0, 1.9, -0.6]} s={[3.2, 2.6, 3]} c={c} />
    <Box p={[0, 1.4, 0.93]} s={[1.0, 1.7, 0.08]} c="#2a180c" />
    {[0, 1, 2, 3, 4, 5].map(i => <Cyl key={i} p={[0, 3.45 + i * 0.55, -0.6]} r={1.55 - i * 0.22} r2={1.35 - i * 0.22} h={0.55} c={i % 2 ? c : '#b89064'} seg={12} />)}
    <Ball p={[0, 6.8, -0.6]} s={[0.5, 0.3, 0.5]} c={c} /><mesh position={[0, 7.4, -0.6]}><coneGeometry args={[0.14, 0.8, 8]} />{gold}</mesh>
    {[-1.7, -0.75, 0.75, 1.7].map(x => <Cyl key={x} p={[x, 1.7, 1.8]} r={0.15} h={2.2} c={c} />)}
    <Box p={[0, 2.9, 1.6]} s={[4, 0.22, 1.4]} c="#a8845c" />
    <mesh position={[0.7, 7.7, -0.6]}><planeGeometry args={[1.2, 0.7]} /><Std c="#d8641a" /></mesh>
  </group>
);
export const Shivling: React.FC<{p: P; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.12, 0]} r={0.55} h={0.24} c="#4a3a34" seg={32} /><Cyl p={[0, 0.27, 0]} r={0.42} h={0.08} c="#2a2224" seg={32} />
    <Cyl p={[0, 0.55, 0]} r={0.19} h={0.55} c="#141014" seg={32} ro={0.25} /><Ball p={[0, 0.82, 0]} s={[0.19, 0.17, 0.19]} c="#141014" r={0.25} />
    {[0.62, 0.66, 0.7].map(y => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.192, 0.008, 6, 32]} /><Std c="#e8e2d8" /></mesh>)}
    {Array.from({length: 26}).map((_, i) => <Ball key={i} p={[Math.cos(i / 26 * 6.283) * 0.34, 0.33, Math.sin(i / 26 * 6.283) * 0.34]} s={0.045} c={i % 2 ? '#e8861a' : '#d8b020'} />)}
  </group>
);
export const Boat: React.FC<{p: P; ry?: number; s?: number; sail?: boolean; c?: string}> = ({p, ry = 0, s = 1, sail, c = '#6a3c1c'}) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <mesh scale={[0.9, 0.55, 2.6]} castShadow receiveShadow><sphereGeometry args={[1, 24, 12, 0, 6.283, Math.PI / 2, Math.PI / 2]} /><Std c={c} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} scale={[0.82, 2.4, 1]}><circleGeometry args={[1, 24]} /><Std c="#8a5a30" /></mesh>
    {[-1, 1].map(k => <Box key={k} p={[0, 0.22, k * 2.45]} s={[0.14, 0.75, 0.3]} c={GOLD} m={0.6} r={0.4} rx={k * 0.5} />)}
    {sail && <><Cyl p={[0, 1.9, 0.2]} r={0.07} h={3.8} c="#4a2c14" /><mesh position={[0, 2.2, 0.35]} castShadow><cylinderGeometry args={[1.5, 1.5, 2.4, 20, 1, true, -0.6, 1.2]} /><Std c="#e8dcc0" /></mesh></>}
  </group>
);
export const Palanquin: React.FC<{p: P; ry?: number; c?: string}> = ({p, ry = 0, c = '#a81f28'}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 1.0, 0]} s={[1.0, 0.12, 1.7]} c={GOLD} m={0.7} r={0.35} />
    <Box p={[0, 1.55, 0]} s={[0.92, 0.95, 1.55]} c={c} />
    <mesh position={[0, 2.05, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.75]} castShadow><cylinderGeometry args={[0.55, 0.55, 1.75, 24, 1, false, Math.PI / 2, Math.PI]} /><Std c="#d8a020" /></mesh>
    {[-0.47, 0.47].map(x => <mesh key={x} position={[x, 1.6, 0]} rotation={[0, x > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}><planeGeometry args={[0.8, 0.7]} /><Std c="#5a0c14" /></mesh>)}
    <Cyl p={[0, 2.05, 0]} r={0.055} h={4.0} c="#5a3418" rx={Math.PI / 2} />
  </group>
);
export const Anvil: React.FC<{p: P; ry?: number}> = ({p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, 0.25, 0]} r={0.3} h={0.5} c="#4a3018" seg={10} />
    <Box p={[0, 0.6, 0]} s={[0.3, 0.2, 0.25]} c="#2e2e32" m={0.8} r={0.4} /><Box p={[0, 0.76, 0]} s={[0.75, 0.14, 0.3]} c="#3a3a40" m={0.85} r={0.3} />
    <mesh position={[0.5, 0.76, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.09, 0.3, 12]} /><Std c="#3a3a40" m={0.85} r={0.3} /></mesh>
  </group>
);
export const Sparks: React.FC<{p: P; t: number; n?: number; s?: number; seed?: number}> = ({p, t, n = 34, s = 1, seed = 0}) => {
  if (t < 0 || t > 20) return null;
  return (
    <group position={p} scale={s}>
      {t < 4 && <pointLight color="#ffc060" intensity={30} distance={8} />}
      {Array.from({length: n}).map((_, i) => { const a = rnd(i + seed) * 6.283, u = 0.02 + rnd(i + seed + 1) * 0.07, v = (rnd(i + seed + 2) - 0.2) * 0.09; const q = new THREE.Vector3(Math.cos(a) * u, v - t * 0.004, Math.sin(a) * u); return <mesh key={i} position={[q.x * t, q.y * t, q.z * t]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().normalize())}><boxGeometry args={[0.012 * (1 - t / 22), 0.12 * (1 - t / 24), 0.012]} /><meshBasicMaterial color={[6, 3.4, 0.8] as any} /></mesh>; })}
    </group>
  );
};
export const Cot: React.FC<{p: P; ry?: number; grass?: boolean; rich?: boolean}> = ({p, ry = 0, grass, rich}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {grass ? Array.from({length: 420}).map((_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 1.2, 0.02 + rnd(i + 1) * 0.1, (rnd(i + 2) - 0.5) * 2.2]} rotation={[Math.PI / 2 + (rnd(i + 3) - 0.5) * 0.25, 0, (rnd(i + 4) - 0.5) * 1.1]} castShadow><cylinderGeometry args={[0.008, 0.012, 0.5 + rnd(i + 5) * 0.3, 4]} /><Std c={['#c8a850', '#a88c3c', '#d8bc68'][i % 3]} /></mesh>)
      : <>
        {[[-0.55, -0.95], [0.55, -0.95], [-0.55, 0.95], [0.55, 0.95]].map(([x, z]) => <Cyl key={`${x}${z}`} p={[x, 0.25, z]} r={0.07} h={0.5} c={rich ? GOLD : '#5a3418'} m={rich ? 0.8 : 0} ro={0.35} />)}
        <Box p={[0, 0.48, 0]} s={[1.2, 0.08, 2.0]} c={rich ? '#8a1c28' : '#a88a5a'} />
        {rich && <><Box p={[0, 0.58, 0]} s={[1.14, 0.14, 1.94]} c="#e8d8b4" /><Cyl p={[0, 0.74, -0.75]} r={0.13} h={1.0} c="#a8232c" rz={Math.PI / 2} /><Box p={[0, 1.0, -1.03]} s={[1.3, 0.9, 0.08]} c={GOLD} m={0.8} r={0.3} /></>}
      </>}
  </group>
);
export const Parasol: React.FC<{p: P; tilt?: number; s?: number; c?: string; pole?: number}> = ({p, tilt = 0, s = 1, c = '#c2451a', pole = 1.9}) => (
  <group position={p} rotation={[0, 0, tilt]} scale={s}>
    <mesh position={[0, pole / 2, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, pole, 8]} />{gold}</mesh>
    <mesh position={[0, pole, 0]} castShadow><coneGeometry args={[0.75, 0.28, 16, 1, true]} /><Std c={c} /></mesh>
    <mesh position={[0, pole - 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.75, 0.022, 8, 48]} />{gold}</mesh>
    {Array.from({length: 24}).map((_, i) => <mesh key={i} position={[Math.cos(i / 24 * 6.283) * 0.75, pole - 0.2, Math.sin(i / 24 * 6.283) * 0.75]}><coneGeometry args={[0.025, 0.11, 6]} /><Std c="#e8c56a" /></mesh>)}
    <mesh position={[0, pole + 0.2, 0]}><sphereGeometry args={[0.07, 12, 10]} />{gold}</mesh>
  </group>
);
export const Flag: React.FC<{p: P; f: number; kind?: 'mewar' | 'mughal' | 'mughal2'; h?: number; ry?: number; s?: number; fallen?: number}> = ({p, f, kind = 'mewar', h = 3.6, ry = 0, s = 1, fallen = 0}) => {
  const tex = useMemo(() => canvasTex(256, 160, g => {
    const [bg, fg] = kind === 'mewar' ? ['#d8641a', '#8e1d14'] : kind === 'mughal' ? ['#2f5a3e', '#d0a548'] : ['#8c2620', '#d0a548'];
    g.fillStyle = bg; g.fillRect(0, 0, 256, 160); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, 240, 144); g.fillStyle = fg;
    if (kind === 'mewar') { g.beginPath(); g.arc(118, 80, 30, 0, 7); g.fill(); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; g.beginPath(); g.moveTo(118 + Math.cos(a - 0.1) * 34, 80 + Math.sin(a - 0.1) * 34); g.lineTo(118 + Math.cos(a) * 58, 80 + Math.sin(a) * 58); g.lineTo(118 + Math.cos(a + 0.1) * 34, 80 + Math.sin(a + 0.1) * 34); g.fill(); } }
    else for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(46 + i * 55, 40 + k * 40, 9, 0, 7); g.fill(); }
  }), [kind]);
  const geo = new THREE.PlaneGeometry(1.7, 1.05, 18, 8);
  const q = geo.attributes.position;
  for (let i = 0; i < q.count; i++) { const u = (q.getX(i) + 0.85) / 1.7; q.setXYZ(i, q.getX(i) + 0.85, q.getY(i) - u * u * 0.18 + Math.sin(u * 7 - f * 0.25 + p[0]) * 0.05 * u, Math.sin(u * 8 - f * 0.3 + p[2] + q.getY(i)) * 0.2 * u); }
  geo.computeVertexNormals();
  return (
    <group position={p} rotation={[0, ry, fallen * 1.45]} scale={s}>
      <mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.028, 0.035, h, 7]} /><Std c="#5c3d22" /></mesh>
      <mesh position={[0, h + 0.07, 0]}><sphereGeometry args={[0.075, 10, 8]} />{gold}</mesh>
      <mesh geometry={geo} position={[0, h - 0.6, 0]} castShadow><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.85} /></mesh>
    </group>
  );
};
export const Rock: React.FC<{p: P; s: P; ry?: number; c?: string}> = ({p, s, ry = 0, c = '#9a7650'}) => <mesh position={p} scale={s} rotation={[0, ry, 0]} castShadow receiveShadow><dodecahedronGeometry args={[1, 1]} /><Std c={c} r={0.96} flat /></mesh>;
// Earth ramp and timber screens used to approach the walls.
export const Sabat: React.FC<{p: P; ry?: number; k?: number}> = ({p, ry = 0, k = 1}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, -0.2, 0]} scale={[3.4, 3.2 * k, 7]} receiveShadow castShadow><sphereGeometry args={[1, 18, 10, 0, 6.283, 0, Math.PI / 2]} /><Std c="#8a5e36" flat /></mesh>
    {Array.from({length: 9}).map((_, i) => <group key={i} position={[0, 0, 5 - i * 1.3]}>{[-1.6, 1.6].map(x => <Box key={x} p={[x, (3.2 * k) * Math.sqrt(Math.max(0, 1 - ((5 - i * 1.3) / 7) ** 2)) + 0.3, 0]} s={[0.16, 1.4, 1.2]} c="#6a4422" rz={x * 0.08} />)}</group>)}
  </group>
);
export const Stool: React.FC<{p: P; c?: string}> = ({p, c = '#8a1c28'}) => <group position={p}><Cyl p={[0, 0.42, 0]} r={0.36} h={0.1} c={c} /><Cyl p={[0, 0.2, 0]} r={0.3} r2={0.2} h={0.4} c={GOLD} m={0.7} ro={0.35} /></group>;
export const LowTable: React.FC<{p: P; w?: number; d?: number; c?: string; ry?: number}> = ({p, w = 1.4, d = 0.9, c = '#6a3818', ry = 0}) => <group position={p} rotation={[0, ry, 0]}><Box p={[0, 0.34, 0]} s={[w, 0.07, d]} c={c} />{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => <Cyl key={`${x}${z}`} p={[x * (w / 2 - 0.08), 0.16, z * (d / 2 - 0.08)]} r={0.05} h={0.32} c={c} seg={8} />)}</group>;

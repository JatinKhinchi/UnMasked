// Small built things and actor helpers shared by the chapters.
import React from 'react';
import * as THREE from 'three';
import * as K from './kit';
const {rnd, lerp, clamp} = K;
type P = [number, number, number];

// A flock or herd walking: n animals from z moving by `go`.
export const Flock: React.FC<{p: P; n?: number; go?: number; seed?: number; cattle?: boolean}> = ({p, n = 8, go = 0, seed = 0, cattle}) => (
  <group position={p} scale={cattle ? 1.7 : 1}>
    {Array.from({length: n}).map((_, i) => {
      const hide = cattle ? ['#cfc4b0', '#8a6244', '#5a4636'][i % 3] : i % 2 ? '#e8e0d0' : '#8a6a4a';
      return (
        <group key={i} position={[cattle ? (i - (n - 1) / 2) * 1.0 + rnd(i + seed) * 0.3 : rnd(i + seed) * 3 - 1.5, Math.abs(Math.sin(go * 9 + i)) * 0.02, (cattle ? rnd(i + seed + 1) * 0.8 - 0.4 : rnd(i + seed + 1) * 4 - 2) + go]}>
          <K.Ball p={[0, 0.5, 0]} s={cattle ? [0.2, 0.21, 0.42] : [0.24, 0.23, 0.38]} c={hide} />
          {cattle ? <>
            <K.Ball p={[0, 0.69, 0.2]} s={[0.11, 0.1, 0.14]} c={hide} />
            <group position={[0, 0.64, 0.42]} rotation={[0.85, 0, 0]}><K.Cyl p={[0, 0, 0]} r={0.085} h={0.3} c={hide} /></group>
            <group position={[0, 0.7, 0.55]} rotation={[0.55, 0, 0]}><K.Ball p={[0, 0, 0]} s={[0.085, 0.09, 0.17]} c={hide} /><K.Ball p={[0, -0.01, 0.14]} s={[0.055, 0.055, 0.06]} c="#3a2a22" />{[-0.05, 0.05].map(x => <K.Ball key={x} p={[x * 1.4, 0.03, 0.05]} s={0.014} c="#140c08" />)}</group>
            {[-1, 1].map(k => <React.Fragment key={k}><K.Cyl p={[k * 0.09, 0.85, 0.5]} r={0.014} h={0.2} c="#d8ccb0" rz={-k * 0.65} /><K.Ball p={[k * 0.12, 0.75, 0.48]} s={[0.07, 0.028, 0.035]} c={hide} /></React.Fragment>)}
            <K.Cyl p={[0, 0.42, -0.43]} r={0.012} h={0.36} c={hide} rx={0.2} /><K.Ball p={[0, 0.22, -0.47]} s={[0.03, 0.06, 0.03]} c="#2a1c14" />
          </> : <K.Ball p={[0, 0.7, 0.4]} s={0.13} c="#4a3626" />}
          {[-0.12, 0.12].map(x => [-0.24, 0.24].map(z => <K.Cyl key={`${x}${z}`} p={[x, 0.18 + (cattle ? 0.02 : 0), z + Math.sin(go * 9 + i + z * 7 + x * 9) * 0.02]} r={cattle ? 0.045 : 0.035} h={0.38} c={cattle ? hide : '#3a2a1c'} />))}
        </group>);
    })}
  </group>
);

export const Cradle: React.FC<{p: P; rock?: number; baby?: boolean}> = ({p, rock = 0, baby = true}) => (
  <group position={p}>
    {[-0.5, 0.5].map(x => <group key={x}><K.Cyl p={[x, 0.55, 0]} r={0.035} h={1.1} c="#c99b4a" m={0.8} ro={0.3} /><K.Box p={[x, 0.03, 0]} s={[0.09, 0.06, 0.62]} c="#8a5a2a" /></group>)}
    <K.Cyl p={[0, 1.08, 0]} r={0.025} h={1.04} c="#c99b4a" m={0.8} ro={0.3} rz={Math.PI / 2} />
    <group position={[0, 1.08, 0]} rotation={[rock, 0, 0]}>
      {[-0.3, 0.3].map(x => <K.Cyl key={x} p={[x, -0.28, 0]} r={0.008} h={0.56} c="#c99b4a" />)}
      <K.Box p={[0, -0.6, 0]} s={[0.74, 0.08, 0.38]} c="#a8321f" />
      {[-0.19, 0.19].map(z => <K.Box key={z} p={[0, -0.52, z]} s={[0.74, 0.1, 0.03]} c="#c99b4a" m={0.7} r={0.35} />)}
      {baby && <><K.Ball p={[-0.04, -0.5, 0]} s={[0.24, 0.09, 0.12]} c="#e89a30" />{[-0.16, -0.04, 0.08].map(x => <mesh key={x} position={[x, -0.5, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 0.76, 1]}><torusGeometry args={[0.117 - Math.abs(x + 0.04) * 0.14, 0.008, 6, 30]} /><meshStandardMaterial color="#b8261a" /></mesh>)}
        <K.Ball p={[0.25, -0.46, 0]} s={0.085} c="#b47c58" /><K.Ball p={[0.25, -0.425, 0]} s={[0.092, 0.068, 0.092]} c="#c8501c" />{[-0.028, 0.028].map(z => <K.Box key={z} p={[0.327, -0.47, z]} s={[0.012, 0.006, 0.028]} c="#2a1408" />)}<K.Ball p={[0.336, -0.488, 0]} s={0.012} c="#9a6444" /></>}
    </group>
  </group>
);

export const PeacockFeather: React.FC<{p: P; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <K.Cyl p={[0, 0.006, 0.18]} r={0.006} h={0.7} c="#d8d0b0" rx={Math.PI / 2} />
    {([['#3a7a46', 0.15, 0.2], ['#c8a040', 0.105, 0.14], ['#1f6a8a', 0.072, 0.095], ['#1a1a50', 0.036, 0.048]] as [string, number, number][]).map(([c, x, z], i) =>
      <mesh key={c} position={[0, 0.008 + i * 0.004, -0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[x, z, 1]}><circleGeometry args={[1, 28]} /><meshStandardMaterial color={c} roughness={0.5} metalness={0.3} /></mesh>)}
    {Array.from({length: 26}).map((_, i) => <K.Box key={i} p={[(i % 2 ? 1 : -1) * 0.06, 0.005, -0.04 + i * 0.018]} s={[0.12, 0.003, 0.004]} c="#4a7a50" ry={(i % 2 ? 1 : -1) * 0.7} />)}
  </group>
);
export const Flute: React.FC<{p: P; ry?: number}> = ({p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <K.Cyl p={[0, 0.035, 0]} r={0.032} h={1.0} c="#b8843c" rz={Math.PI / 2} />
    {[-0.3, -0.18, -0.06, 0.06, 0.18, 0.3].map(x => <K.Ball key={x} p={[x, 0.064, 0]} s={[0.018, 0.008, 0.018]} c="#2a1608" />)}
    {[-0.48, -0.4, 0.42].map(x => <K.Cyl key={x} p={[x, 0.035, 0]} r={0.038} h={0.035} c="#8a1c28" rz={Math.PI / 2} />)}
  </group>
);
export const Petals: React.FC<{p: P; n?: number; r?: number; seed?: number}> = ({p, n = 60, r = 0.7, seed = 0}) => (
  <group position={p}>
    {Array.from({length: n}).map((_, i) => <K.Ball key={i} p={[(rnd(i + seed) - 0.5) * 2 * r, 0.015, (rnd(i + seed + 1) - 0.5) * 2 * r]} s={[0.03, 0.01, 0.02]} c={['#e8701a', '#d83030', '#f0b020'][i % 3]} />)}
  </group>
);

export const Target: React.FC<{p: P; ry?: number}> = ({p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.35, 0.35].map(x => <K.Cyl key={x} p={[x, 0.65, -0.06]} r={0.04} h={1.4} c="#6a4422" rz={x * 0.3} />)}
    {[[0.55, '#d8c088'], [0.4, '#8a2a20'], [0.25, '#e8d8b0'], [0.1, '#8a2a20']].map(([r, c], i) => <K.Cyl key={i} p={[0, 1.35, i * 0.012]} r={r as number} h={0.08} c={c as string} rx={Math.PI / 2} />)}
  </group>
);

// Bamboo-and-timber weapon rack.
export const Rack: React.FC<{p: P; ry?: number; n?: number}> = ({p, ry = 0, n = 9}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0.35, 1.3].map(y => <K.Box key={y} p={[0, y, 0]} s={[n * 0.3 + 0.2, 0.08, 0.1]} c="#5a3a20" />)}
    {[-1, 1].map(x => <K.Box key={x} p={[x * (n * 0.15 + 0.1), 0.75, 0]} s={[0.1, 1.5, 0.12]} c="#5a3a20" />)}
    {Array.from({length: n}).map((_, i) => i % 3 === 2 ? <K.Sword key={i} p={[(i - (n - 1) / 2) * 0.3, 0.1, 0.1]} /> : <K.Spear key={i} p={[(i - (n - 1) / 2) * 0.3, 1.15, 0.1]} len={2.3} />)}
  </group>
);

export const Cart: React.FC<{p: P; ry?: number; load?: 'grain' | 'coins' | 'none'; roll?: number; seed?: number}> = ({p, ry = 0, load = 'grain', roll = 0, seed = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <K.Box p={[0, 0.72, 0]} s={[1.3, 0.12, 2.1]} c="#7a5030" />
    {[-0.66, 0.66].map(x => <K.Box key={x} p={[x, 0.95, 0]} s={[0.07, 0.36, 2.1]} c="#6a4224" />)}
    {[-0.78, 0.78].map(x => (
      <group key={x} position={[x, 0.55, 0]} rotation={[roll, 0, 0]}>
        <mesh rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[0.52, 0.055, 10, 36]} /><meshStandardMaterial color="#4a2e18" /></mesh>
        {[0, 1, 2, 3].map(i => <K.Box key={i} p={[0, 0, 0]} s={[0.05, 1.0, 0.07]} c="#5a3a20" rx={(i * Math.PI) / 4} />)}
      </group>
    ))}
    {[-0.25, 0.25].map(x => <K.Cyl key={x} p={[x, 0.68, 1.75]} r={0.04} h={1.5} c="#6a4224" rx={Math.PI / 2} />)}
    {load === 'grain' && [0, 1, 2, 3, 4].map(i => <K.Sack key={i} p={[(i % 2 ? 0.28 : -0.28), 0.78, -0.75 + i * 0.36]} s={0.7} seed={i + seed} />)}
    {load === 'coins' && <><K.Coins p={[0, 0.8, -0.4]} n={260} r={0.5} seed={seed} /><K.Chest p={[0, 0.8, 0.55]} s={0.6} open={1} /></>}
  </group>
);

// A palace garden / courtyard fountain.
export const Fountain: React.FC<{p: P; f: number}> = ({p, f}) => (
  <group position={p}>
    <K.Cyl p={[0, 0.18, 0]} r={1.3} h={0.36} c="#d8bc8c" seg={8} />
    <K.Cyl p={[0, 0.37, 0]} r={1.15} h={0.03} c="#4a7a8a" seg={8} m={0.5} ro={0.15} />
    <K.Cyl p={[0, 0.65, 0]} r={0.14} h={0.6} c="#d8bc8c" />
    {Array.from({length: 50}).map((_, i) => { const k = (f * 0.03 + rnd(i)) % 1, a = rnd(i + 1) * 6.283; return <K.Ball key={i} p={[Math.cos(a) * k * 0.6, 0.95 + k * 1.2 - k * k * 1.9, Math.sin(a) * k * 0.6]} s={0.018} c="#d8f0ff" />; })}
  </group>
);

// Wooden stockade of a garrison post; `burn` adds fire and leaning posts.
export const Stockade: React.FC<{p: P; w?: number; ry?: number; f: number; burn?: boolean; seed?: number}> = ({p, w = 14, ry = 0, f, burn, seed = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {Array.from({length: Math.floor(w / 0.34)}).map((_, i) => <K.Cyl key={i} p={[-w / 2 + i * 0.34, 1.2 + rnd(i + seed) * 0.25, 0]} r={0.15} r2={0.17} h={2.4 + rnd(i + seed) * 0.5} c={i % 3 ? '#6a4626' : '#543818'} rz={burn ? (rnd(i + seed + 1) - 0.5) * 0.35 : 0} seg={7} />)}
    {[-w / 2, w / 2].map(x => <group key={x} position={[x, 0, 0]}><K.Box p={[0, 3.2, 0]} s={[1.6, 0.14, 1.6]} c="#5a3a20" />{[-0.7, 0.7].map(a => [-0.7, 0.7].map(b => <K.Cyl key={`${a}${b}`} p={[a, 1.8, b]} r={0.08} h={3.6} c="#5a3a20" />))}<K.Cyl p={[0, 4.1, 0]} r={1.2} r2={0.05} h={0.01} c="#8a6a3a" /></group>)}
    {burn && [0, 1, 2].map(i => <group key={i}><K.Fire p={[-w / 3 + i * (w / 3), 1.9 + rnd(i + seed) * 0.6, 0.15]} f={f} s={1.8} light={20} seed={i + seed} /><K.SmokeColumn p={[-w / 3 + i * (w / 3), 2.8, 0]} f={f} n={12} rise={5} size={1} seed={i + seed} opacity={0.5} /></group>)}
  </group>
);

export const Cage: React.FC<{p: P; open?: number}> = ({p, open = 1}) => (
  <group position={p}>
    <K.Box p={[0, 0.06, 0]} s={[2.4, 0.12, 1.7]} c="#4a3626" /><K.Box p={[0, 1.7, 0]} s={[2.4, 0.12, 1.7]} c="#4a3626" />
    {Array.from({length: 12}).map((_, i) => <K.Cyl key={i} p={[-1.15 + i * 0.21, 0.88, -0.82]} r={0.025} h={1.6} c="#3a3a40" m={0.8} ro={0.4} />)}
    {[-1.17, 1.17].map(x => [0, 1, 2, 3, 4, 5].map(i => <K.Cyl key={`${x}${i}`} p={[x, 0.88, -0.6 + i * 0.27]} r={0.025} h={1.6} c="#3a3a40" m={0.8} ro={0.4} />))}
    <group position={[-1.17, 0, 0.83]} rotation={[0, -open * 2.1, 0]}>{Array.from({length: 11}).map((_, i) => <K.Cyl key={i} p={[0.1 + i * 0.21, 0.88, 0]} r={0.025} h={1.6} c="#3a3a40" m={0.8} ro={0.4} />)}</group>
  </group>
);

// Two-wheeled war chariot with a pair of horses, for the epic the young prince is told.
export const chariot = ({c, E, p, ry = 0, rider = 'kavi__point', driver = 'guru__talk'}: {c: K.C; E: K.Env; p: [number, number]; ry?: number; rider?: string; driver?: string}) => (
  <group position={[p[0], E.h(p[0], p[1]), p[1]]} rotation={[0, ry, 0]}>
    <K.Box p={[0, 0.82, -0.3]} s={[1.3, 0.14, 1.3]} c="#8a2a20" />
    {[-0.66, 0.66].map(x => <group key={x} position={[x, 1.1, -0.3]}><K.Box p={[0, 0, 0]} s={[0.07, 0.5, 1.3]} c="#c99b4a" m={0.6} r={0.4} /></group>)}
    <K.Box p={[0, 1.15, 0.36]} s={[1.3, 0.6, 0.07]} c="#c99b4a" m={0.6} r={0.4} />
    {[-0.8, 0.8].map(x => <group key={x} position={[x, 0.62, -0.3]} rotation={[c.f * 0.12, 0, 0]}><mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.6, 0.06, 10, 36]} /><meshStandardMaterial color="#c99b4a" metalness={0.7} roughness={0.35} /></mesh>{[0, 1, 2, 3].map(i => <K.Box key={i} p={[0, 0, 0]} s={[0.05, 1.15, 0.07]} c="#8a5a2a" rx={(i * Math.PI) / 4} />)}</group>)}
    {[-0.55, 0.55].map((x, i) => <K.Model key={x} a={c.a.rajhorse1} frame={c.f * 0.4 + i * 4} position={[x, 0, 2.1]} />)}
    <K.Model a={c.a[driver]} position={[0, 0.9, 0.05]} />
    <K.Model a={c.a[rider]} position={[0, 0.9, -0.65]} />
  </group>
);

// A war horse lying on its side. fall: 0 standing → 1 down.
export const fallen = (c: K.C, E: K.Env, x: number, z: number, ry = 0, fall = 1, horse = 'chetak_stand', side = 1) => { // side -1: legs fall the other way
  const k = clamp(fall);
  return (
    <group key={`fallen:${x}:${z}`} position={[x, E.h(x, z) + 0.34 * k ** 4, z]} rotation={[0, ry, 0]}>
      <group rotation={[0, 0, side * (Math.PI / 2) * k * k]}><K.Model a={c.a[horse]} frame={k >= 1 ? 0 : c.f / 5} /></group>
    </group>
  );
};
export const lying = (c: K.C, E: K.Env, name: string, x: number, z: number, ry = 0, y = 0.16) => K.man(c, E, name, x, z, ry, {rx: -Math.PI / 2, y, idle: 0});
// a soldier toppling backwards from frame t0
export const topple = (c: K.C, E: K.Env, name: string, x: number, z: number, ry: number, t0: number) => {
  const k = clamp((c.f - t0) / 20);
  return K.man(c, E, name, x - Math.sin(ry) * k * 0.6, z - Math.cos(ry) * k * 0.6, ry, {rx: -1.5 * k * k, y: 0.16 * k + Math.sin(Math.PI * k) * 0.2, idle: 1 - k});
};
// people in a ring around (x, z), all facing in
export const ring = (c: K.C, E: K.Env, names: string[], x: number, z: number, r: number, n: number, o: {from?: number; to?: number; close?: number} = {}) =>
  Array.from({length: n}).map((_, i) => {
    const a = (o.from ?? 0) + (i / n) * ((o.to ?? Math.PI * 2) - (o.from ?? 0)), rr = r * (1 - (o.close ?? 0) * c.u) * (1 + (rnd(i) - 0.5) * 0.08);
    const px = x + Math.sin(a) * rr, pz = z + Math.cos(a) * rr;
    return <React.Fragment key={i}>{K.man(c, E, names[i % names.length], px, pz, K.faceTo(px, pz, x, z))}</React.Fragment>;
  });

// Dry earth heap or ramp.
export const Mound: React.FC<{p: P; s: P; c?: string}> = ({p, s, c = '#8a5e36'}) => <K.Hill p={p} s={s} c={c} seed={Math.abs(Math.round(p[0] + p[2] + s[0]))} />;
// Loose soil or grain falling in a stream.
export const Stream: React.FC<{p: P; f: number; fall?: number; n?: number; color?: string; size?: number; spread?: number}> = ({p, f, fall = 0.6, n = 90, color = '#e6b838', size = 0.012, spread = 0.1}) => (
  <group position={p}>{Array.from({length: n}).map((_, i) => { const k = (f * 0.022 + rnd(i)) % 1; return <K.Ball key={i} p={[(rnd(i + 1) - 0.5) * spread * (1 + k), -k * k * fall, (rnd(i + 2) - 0.5) * spread * (1 + k)]} s={size} c={color} />; })}</group>
);
// A sand table: a tray of earth with model hills, for planning. a/b are the two sides' stone markers.
export const SandTable: React.FC<{p: P; a?: [number, number][]; b?: [number, number][]; arrow?: number}> = ({p, a = [], b = [], arrow}) => (
  <group position={p}>
    <K.Box p={[0, -0.06, 0]} s={[2.5, 0.12, 1.7]} c="#4a2a14" /><K.Box p={[0, 0.01, 0]} s={[2.3, 0.03, 1.5]} c="#c99a4a" />
    {Array.from({length: 34}).map((_, i) => { const side = i % 2 ? 1 : -1; return <K.Rock key={i} p={[-0.9 + (i / 34) * 1.8, 0.06, side * (0.3 + rnd(i) * 0.3)]} s={[0.09 + rnd(i + 1) * 0.08, 0.08 + rnd(i + 2) * 0.1, 0.1]} ry={i} c="#8a6236" />; })}
    {a.map(([x, z], i) => <group key={`a${i}`} position={[x, 0.03, z]}><K.Cyl p={[0, 0.06, 0]} r={0.04} h={0.12} c="#e0761e" /><K.Ball p={[0, 0.14, 0]} s={0.035} c="#e0761e" /></group>)}
    {b.map(([x, z], i) => <group key={`b${i}`} position={[x, 0.03, z]}><K.Cyl p={[0, 0.06, 0]} r={0.04} h={0.12} c="#2a5a44" /><K.Ball p={[0, 0.14, 0]} s={0.035} c="#2a5a44" /></group>)}
    {arrow !== undefined && Array.from({length: Math.floor(arrow * 14)}).map((_, i) => <K.Box key={i} p={[0.7 - i * 0.1, 0.035, 0]} s={[0.07, 0.012, 0.03]} c="#a81a10" />)}
  </group>
);
// Silhouette shot against a burning sky.
export const ember = (c: K.C, key: string, o: {sunY?: number; sunX?: number; from: P; to?: P; at: P; fov?: number}, kids: React.ReactNode) =>
  K.shot(c, {key: `ember:${key}`, h: () => 0, node: k => <><K.EmberSky sunY={o.sunY ?? 3.4} sunX={o.sunX ?? 1} />{k}</>}, {from: o.from, to: o.to, at: o.at, fov: o.fov ?? 40, ap: 0, exp: 1}, <><K.Ground />{kids}</>);
// paints everything inside solid black, for silhouettes against the sky
const BLACK = new THREE.MeshBasicMaterial({color: '#0d0503', side: THREE.DoubleSide, fog: false});
const Silhouette: React.FC<{children: React.ReactNode}> = ({children}) => {
  const ref = React.useRef<THREE.Group>(null);
  React.useLayoutEffect(() => { ref.current?.traverse(o => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = BLACK; }); });
  return <group ref={ref}>{children}</group>;
};
export const flat = (kids: React.ReactNode) => <Silhouette>{kids}</Silhouette>;
export const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const mix = lerp;
// paints everything inside as one weathered bronze, for a statue
const BRONZE = new THREE.MeshStandardMaterial({color: '#7a5426', metalness: 0.65, roughness: 0.42, side: THREE.DoubleSide});
const Bronze: React.FC<{children: React.ReactNode}> = ({children}) => {
  const ref = React.useRef<THREE.Group>(null);
  React.useLayoutEffect(() => { ref.current?.traverse(o => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = BRONZE; }); });
  return <group ref={ref}>{children}</group>;
};
export const bronze = (kids: React.ReactNode) => <Bronze>{kids}</Bronze>;

// Chapter 9: elephants, Ramprasad, Bhim Singh Dodiya and the war cry (sentences 184-212)
import React from 'react';
import * as THREE from 'three';
import * as K from './kit';
import * as H from './h';
const {shot, man, walk, mounted, ride, troops, tusker, field, hall, faceTo, rnd, seg, clamp, lerp} = K;

const plain = (c: K.C, seed: number, sky: 'gold' | 'dawn' | 'day' | 'hot' | 'dusk' | 'night' | 'smoke' | 'overcast' = 'hot', clear = 30) =>
  field({sky, land: 'flat', seed, ground: 'earth', veg: 'sparse', clear});

// a man thrown off the neck of an elephant standing at (x, z) facing ry
const thrown = (c: K.C, E: K.Env, name: string, x: number, z: number, ry: number, t0: number, height = 2.85) => {
  const k = clamp((c.f - t0) / 26);
  const fx = Math.sin(ry), fz = Math.cos(ry), sx = Math.cos(ry), sz = -Math.sin(ry);
  const px = x + fx * 0.85 + sx * k * 1.7, pz = z + fz * 0.85 + sz * k * 1.7;
  const p = c.a[name].pelvis!;
  return (
    <group position={[px, E.h(px, pz) + lerp(height, 0.22, k * k), pz]} rotation={[0, ry, 0]}>
      <group rotation={[-k * 0.6, 0, -k * 2.0]}><K.Model a={c.a[name]} position={[0, -p[1], -p[2]]} /></group>
    </group>
  );
};
// a sagging rope from a to b
const Rope: React.FC<{a: [number, number, number]; b: [number, number, number]; sag?: number}> = ({a, b, sag = 0.35}) => {
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2), new THREE.Vector3(...b));
  return <mesh castShadow><tubeGeometry args={[curve, 24, 0.035, 6]} /><meshStandardMaterial color="#c8a878" roughness={0.9} /></mesh>;
};
const flash = (c: K.C, E: K.Env, at: number, p: [number, number, number], seed: number) => (
  <React.Fragment key={seed}>
    {c.f >= at && c.f < at + 7 && <K.Burst t={(c.f - at) / 30} at={p} size={0.9} seed={seed} />}
    {c.f >= at && <K.SmokeColumn p={p} f={c.f - at} n={8} rise={1.5} size={0.36} color="#b0a89c" seed={seed} once />}
  </React.Fragment>
);
const PI = Math.PI;

export const c09: K.Cut[] = [
  [184, c => { const E = plain(c, 240, 'smoke');
    const z = 6 - c.u * 4;
    return shot(c, E, {from: [3.4, 0.9, -5], to: [2.8, 1.6, -4], at: [0, 3.2, 4], at2: [0, 3.2, 2], fov: 46, ap: 3, shake: [1, 0.03]}, <>
      {tusker(c, E, 0, z, PI, {howdah: 'mansingh__stand', key: 'm'})}
      {troops(c, E, {side: 'mug', x: -5, z: z + 2, rows: 4, cols: 5, speed: 0.04, seed: 2400}, {side: 'mug', x: 5.5, z: z + 3, rows: 4, cols: 5, speed: 0.04, riders: 3, seed: 2401})}
      <K.Parasol p={[0.1, E.h(0, z) + 2.9, z + 0.75]} pole={1.6} s={0.8} c="#2a5a44" />
      <K.DustClouds f={c.f} sources={[[0, 0, z + 2], [-4, 0, z + 4]]} per={8} size={1.8} opacity={0.38} /></>); }],
  [185, c => { const E = plain(c, 241, 'overcast');
    return shot(c, E, {from: [-4.6, 1.1, -3.4], to: [-3.6, 1.2, -2.6], at: [0.4, 1.0, 0.4], fov: 42, ap: 4}, <>
      {Array.from({length: 7}).map((_, i) => <React.Fragment key={i}>{man(c, E, 'gunner__aim', -2.2 + i * 1.15, 0.2 + (i % 2) * 0.25, PI)}</React.Fragment>)}
      {Array.from({length: 6}).map((_, i) => <React.Fragment key={`b${i}`}>{walk(c, E, 'gunner__walk', [-1.6 + i * 1.2, 4.4], [-1.6 + i * 1.2, 2.0], {stride: 1.1, t1: 0.8, still: 'gunner__aim', face: PI})}</React.Fragment>)}
      <K.Flag f={c.f} kind="mughal" p={[4.6, E.h(4.6, 3), 3]} h={3.8} /></>); }],
  [186, c => { const E = field({sky: 'smoke', land: 'valley', seed: 242, ground: 'turmeric', veg: 'scrub', clear: 26});
    return shot(c, E, {from: [-9, 7, -14], to: [-6, 9, -16], at: [3, 2, 10], fov: 50, ap: 1}, <>
      {Array.from({length: 14}).map((_, i) => { const x = -8 + i * 1.25, z = 6 + (i % 3) * 0.8; return <React.Fragment key={i}>{man(c, E, 'gunner__fire', x, z, PI)}{flash(c, E, 4 + ((i * 7) % 40), [x - 0.3, E.h(x, z) + 1.45, z - 1.25], 420 + i)}</React.Fragment>; })}
      {troops(c, E, {side: 'raj', x: 0, z: -6, rows: 3, cols: 10, speed: 0.03, riders: 4, seed: 2420})}</>); }],
  [187, c => { const E = plain(c, 243, 'smoke');
    const hit = Math.floor(c.d * 0.42), k = clamp((c.f - hit) / 24);
    const h = c.a.rajhorse1, r = c.a.rajrider1, fr = c.f < hit ? c.f * 0.5 : hit * 0.5 + (c.f - hit) * 0.15;
    const [, sy, sz] = h.saddle![Math.floor(fr) % h.saddle!.length];
    const z = -1.6 + Math.min(c.f, hit) * 0.06 + Math.min(60, Math.max(0, c.f - hit)) * 0.015;
    return shot(c, E, {from: [4.6, 1.4, 2.4], to: [4.0, 1.5, 2.0], at: [0, 1.6, 0], fov: 42, ap: 5, shake: [hit, 0.07]}, <>
      <group position={[0, E.h(0, z), z]}>
        <K.Model a={h} frame={fr} />
        <group position={[-k * k * 1.5, lerp(sy + 0.07, 0.3, k * k), sz - k * 0.7]} rotation={[-k * 1.1, 0, k * 1.5]}><K.Model a={r} position={[0, -r.pelvis![1], -r.pelvis![2]]} /></group>
      </group>
      <K.Burst t={(c.f - hit) / 30} at={[0.15, E.h(0, z) + sy + 0.45, z + 0.15]} n={10} size={0.45} color={[3.4, 2.0, 1.0]} seed={430} core={false} />
      <K.Spray t={(c.f - hit) / 30} a={[0.1, E.h(0, z) + sy + 0.5, z]} b={[0.1, E.h(0, z) + sy + 0.35, z]} ground={E.h(0, z)} n={120} speed={1.3} up={1.6} size={0.7} seed={431} />
      {troops(c, E, {side: 'raj', x: -5, z: -5, rows: 4, cols: 5, speed: 0.05, seed: 2430})}</>); }],
  [188, c => { const E = plain(c, 244, 'dusk', 12);
    return shot(c, E, {from: [-3.6, 1.5, 3.4], to: [2.2, 1.3, 3.0], at: [-1.2, 0.2, 0], at2: [1.0, 0.2, 0], fov: 42, ap: 4, fade: 'dip'}, <>
      {[[-2.4, -0.2, 0.7, 'sipahi__stand'], [-0.3, -1.3, 2.4, 'sipahi2__stand'], [1.8, 0.1, -1.1, 'netsi__stand'], [0.6, -3.2, 1.6, 'sipahi__stand']].map(([x, z, ry, n], i) => <React.Fragment key={i}>{H.lying(c, E, n as string, x as number, z as number, ry as number)}</React.Fragment>)}
      {[[-1.4, 0.7, 0.9], [0.9, 0.9, -0.5], [2.9, -0.8, 2.0], [-3.2, 0.9, -1.4]].map(([x, z, ry], i) => <group key={i} position={[x, E.h(x, z) + 0.04, z]} rotation={[Math.PI / 2, 0, ry]}><K.Sword p={[0, 0, 0]} /></group>)}
      <K.ShieldProp p={[-0.8, E.h(-0.8, 0.3) + 0.08, 0.3]} rx={-PI / 2} /><K.ShieldProp p={[2.3, E.h(2.3, 0.7) + 0.08, 0.7]} rx={-1.3} />
      <K.TurbanProp p={[0.1, E.h(0.1, 0.5) + 0.03, 0.5]} tilt={0.5} s={0.42} />
      <K.Flag f={c.f} p={[1.4, E.h(1.4, -1.4), -1.4]} h={3.4} fallen={0.55} /></>); }],
  [189, c => { const E = plain(c, 245, 'gold');
    return shot(c, E, {from: [2.8, 1.3, 5.6], to: [3.6, 2.2, 6.4], at: [-0.4, 2.0, -1], at2: [-0.2, 2.8, -4], fov: 46, ap: 2}, <>
      {mounted(c, E, 'chetak_stand', 'pratap__ridesword', 0, 0.4, 0.5, {rate: 0})}
      {tusker(c, E, -3.6, -8 + c.u * 3.4, 0, {model: 'elephant__lona', howdah: 'sipahi__stand', key: 'l'})}{tusker(c, E, 1.6, -10 + c.u * 3.4, 0, {model: 'elephant__ramprasad', howdah: 'sipahi2__stand', key: 'r'})}
      <K.Flag f={c.f} p={[2.8, E.h(2.8, -1.4), -1.4]} h={4.4} />
      <K.DustClouds f={c.f} sources={[[-3.6, 0, -8], [1.6, 0, -10]]} per={9} size={2} opacity={0.36} /></>); }],
  [190, c => { const E = plain(c, 246, 'hot');
    return shot(c, E, {from: [-0.8, 1.2, 11.5], to: [0.4, 1.8, 10], at: [0, 2.6, 0], fov: 44, ap: 3}, <>
      {tusker(c, E, -5 + c.u * 1.4, 0, PI / 2, {model: 'elephant__lona', howdah: 'sipahi__stand', key: 'l'})}
      {tusker(c, E, 5 - c.u * 1.4, -0.4, -PI / 2, {model: 'elephant__gajmukta', howdah: 'mughal__stand', key: 'g'})}
      {troops(c, E, {side: 'raj', x: -9, z: -6, rows: 3, cols: 6, ry: PI / 2, seed: 2460}, {side: 'mug', x: 9, z: -6, rows: 3, cols: 6, ry: -PI / 2, seed: 2461})}
      <K.DustClouds f={c.f} sources={[[-4, 0, 0], [4, 0, 0]]} per={8} size={1.8} opacity={0.36} /></>); }],
  [191, c => { const E = plain(c, 247, 'hot');
    const hit = Math.floor(c.d * 0.5), k = seg(c.f / hit, 0, 1);
    const back = clamp((c.f - hit) / 30);
    return shot(c, E, {from: [3.4, 1.4, 8.6], to: [2.4, 1.9, 7.6], at: [0, 2.8, 0], fov: 46, ap: 3, shake: [hit, 0.2]}, <>
      {tusker(c, E, lerp(-4.4, -2.0, k), 0, PI / 2, {model: 'elephant__lona', howdah: 'sipahi__stand', rate: 0.55, key: 'l'})}
      {tusker(c, E, lerp(4.4, 2.0, k) + back * 0.6, -0.3, -PI / 2, {model: 'elephant__gajmukta', howdah: 'mughal__stand', rate: c.f < hit ? 0.55 : 0.2, rz: -back * 0.08, key: 'g'})}
      <K.Burst t={(c.f - hit) / 30} at={[0, E.h(0, 0) + 3.0, 0]} n={26} size={1.4} color={[2.4, 1.8, 1.1]} seed={440} core={false} />
      <K.DustClouds f={c.f} sources={[[-2.5, 0, 0.5], [2.5, 0, 0.5], [0, 0, -1]]} per={9} size={2} opacity={0.42} /></>); }],
  [191.27, c => { const E = plain(c, 248, 'hot');
    const k = seg(c.u, 0.05, 0.9), hit = Math.floor(c.d * 0.2);
    return shot(c, E, {from: [-0.6, 2.2, 6.6], to: [0.2, 2.0, 6.0], at: [1.2, 2.6, 0], at2: [2.0, 2.3, 0], fov: 44, ap: 4}, <>
      {tusker(c, E, -2.2 + k * 0.9, 0, PI / 2, {model: 'elephant__lona', howdah: 'sipahi__stand', rate: 0.4, key: 'l'})}
      {tusker(c, E, 2.2 + k * 1.6, -0.3, -PI / 2 - k * 0.5, {model: 'elephant__gajmukta', howdah: 'mughal__stand', rate: 0.14, rz: -k * 0.14, rx: -k * 0.05, key: 'g'})}
      <K.Spray t={(c.f - hit) / 30} a={[1.0, E.h(0, 0) + 2.7, 0.3]} b={[1.3, E.h(0, 0) + 1.9, 0.5]} ground={E.h(1.2, 0.4)} n={240} speed={1.6} up={1.6} seed={441} />
      <K.Pool x={1.6} y={E.h(1.6, 0.6)} z={0.6} r={clamp((c.f - hit - 12) / 50) * 0.7} seed={442} />
      <K.DustClouds f={c.f} sources={[[3, 0, 0]]} per={9} size={1.8} opacity={0.4} /></>); }],
  [191.54, c => { const E = plain(c, 249, 'smoke');
    const hit = Math.floor(c.d * 0.36);
    return shot(c, E, {from: [3.2, 2.6, 5.6], to: [2.4, 3.0, 5.0], at: [-0.8, 2.9, 0], fov: 44, ap: 5, shake: [hit, 0.09]}, <>
      {tusker(c, E, -1.4, 0, PI / 2, {model: 'elephant__lona', howdah: 'sipahi__stand', mahout: c.f < hit ? 'mahout' : null, rate: 0.12, key: 'l'})}
      {c.f >= hit && thrown(c, E, 'mahout', -1.4, 0, PI / 2, hit)}
      {man(c, E, 'gunner__fire', 4.0, -2.2, faceTo(4.0, -2.2, -0.6, 0))}
      {flash(c, E, hit - 5, [3.0, E.h(4, -2.2) + 1.45, -1.6], 443)}
      <K.Burst t={(c.f - hit) / 30} at={[-0.55, E.h(0, 0) + 3.3, 0]} n={12} size={0.55} color={[3.4, 2.0, 1.0]} seed={444} core={false} />
      <K.Spray t={(c.f - hit) / 30} a={[-0.55, E.h(0, 0) + 3.35, 0]} b={[-0.55, E.h(0, 0) + 3.2, 0]} ground={E.h(-0.5, 0.5)} n={120} speed={1.2} up={1.4} size={0.7} seed={445} /></>); }],
  [191.8, c => { const E = plain(c, 250, 'smoke');
    return shot(c, E, {from: [3.5, 4.4, 9], to: [3.0, 5.0, 11], at: [-1.6, 1.8, 0], at2: [-3.6, 1.8, 0], fov: 46, ap: 2}, <>
      {tusker(c, E, -1.2 - c.u * 4.6, 0, PI / 2 + 0.15, {model: 'elephant__lona', howdah: 'sipahi__stand', mahout: null, rate: -0.3, key: 'l'})}
      {H.lying(c, E, 'harkara__stand', 0.6, 1.6, 2.2)}
      {troops(c, E, {side: 'raj', x: -8, z: -7, rows: 3, cols: 7, ry: PI / 2, seed: 2500})}
      <K.DustClouds f={c.f} sources={[[-3, 0, 0], [-1, 0, 1]]} per={9} size={1.8} opacity={0.4} /></>); }],
  [192, c => { const E = plain(c, 251, 'gold');
    return shot(c, E, {from: [1.2, 0.5, 9.4], to: [0.6, 0.8, 8.0], at: [0, 2.9, 0], fov: 46, ap: 3, shake: [Math.floor(c.d * 0.55), 0.1]}, <>
      {tusker(c, E, 0, -3.6 + c.u * 4.4, 0, {model: 'elephant__ramprasad', howdah: 'sipahi2__stand', rate: 0.45, s: 1.12, key: 'r'})}
      <K.Flag f={c.f} p={[-4, E.h(-4, -3), -3]} h={4.4} /><K.Flag f={c.f} p={[4, E.h(4, -3), -3]} h={4.4} />
      <K.DustClouds f={c.f} sources={[[-1.6, 0, -2], [1.6, 0, -2], [0, 0, -5]]} per={11} size={2.3} opacity={0.5} /></>); }],
  [193, c => { const E = plain(c, 252, 'hot');
    const hit = Math.floor(c.d * 0.3);
    return shot(c, E, {from: [-7.4, 3.4, 5.6], to: [-6.2, 3.0, 8.0], at: [0, 1.8, 0], at2: [0, 1.8, 3], fov: 48, ap: 2, shake: [hit, 0.12]}, <>
      {tusker(c, E, 0, -3.2 + c.u * 6, 0, {model: 'elephant__ramprasad', howdah: 'sipahi2__stand', rate: 0.6, key: 'r'})}
      <K.Falling c={c} env={E} list={Array.from({length: 16}).map((_, i) => ({side: 'mug' as const, x: (i % 2 ? 1 : -1) * (0.6 + rnd(i + 252) * 1.6), z: -0.6 + i * 0.42, ry: (i % 2 ? -1 : 1) * 2.0, hit: hit + Math.floor(i * c.d * 0.035), seed: 2520 + i, move: 0}))} />
      {troops(c, E, {side: 'mug', x: 6, z: 4, rows: 4, cols: 4, ry: 0.7, speed: 0.055, seed: 2521}, {side: 'mug', x: -1, z: 10, rows: 3, cols: 6, ry: 0, speed: 0.05, seed: 2522})}
      <K.DustClouds f={c.f} sources={[[0, 0, -1], [1, 0, 3]]} per={10} size={2} opacity={0.42} /></>); }],
  [194, c => { const E = plain(c, 253, 'hot');
    return shot(c, E, {from: [-8.4, 3.0, -7.4], to: [-6.6, 2.6, -6.6], at: [0.6, 2.4, 2], fov: 48, ap: 2}, <>
      {tusker(c, E, 0, -1.6 + c.u * 0.8, 0, {model: 'elephant__ramprasad', howdah: 'sipahi2__stand', rate: 0.2, key: 'r'})}
      {tusker(c, E, -3.2, 8.4 - c.u * 3.4, PI - 0.3, {model: 'elephant__gajraj', howdah: 'mughal__stand', rate: 0.45, key: 'gr'})}
      {tusker(c, E, 3.4, 9 - c.u * 3.4, PI + 0.3, {model: 'elephant__ranmadar', howdah: 'mughal2__stand', rate: 0.45, key: 'rm'})}
      {troops(c, E, {side: 'mug', x: 0, z: 17, rows: 4, cols: 12, seed: 2530})}
      <K.DustClouds f={c.f} sources={[[-3, 0, 8], [3, 0, 9]]} per={8} size={1.8} opacity={0.36} /></>); }],
  [194.55, c => { const E = plain(c, 254, 'smoke');
    const hit = Math.floor(c.d * 0.3), back = clamp((c.f - hit) / 45);
    return shot(c, E, {from: [8.6, 3.4, -0.5], to: [7.6, 2.4, 0.5], at: [0, 2.6, 2.6], fov: 50, ap: 2, shake: [hit, 0.2]}, <>
      {tusker(c, E, 0, -1.2 + seg(c.u, 0, 0.3) * 1.8 + back * 1.4, 0, {model: 'elephant__ramprasad', howdah: 'sipahi2__stand', rate: 0.5, key: 'r'})}
      {tusker(c, E, -2.0 - back * 2.2, 4.6 + back * 2.4, PI - 0.3 - back * 0.7, {model: 'elephant__gajraj', howdah: 'mughal__stand', rate: -0.25, rz: back * 0.1, key: 'gr'})}
      {tusker(c, E, 2.2 + back * 2.0, 4.8 + back * 2.2, PI + 0.3 + back * 0.7, {model: 'elephant__ranmadar', howdah: 'mughal2__stand', rate: -0.25, rz: -back * 0.1, key: 'rm'})}
      <K.Burst t={(c.f - hit) / 30} at={[0, E.h(0, 2.6) + 2.9, 2.8]} n={28} size={1.6} color={[2.2, 1.6, 1.0]} seed={450} core={false} />
      <K.DustClouds f={c.f} sources={[[-2, 0, 4], [2, 0, 4], [0, 0, 1]]} per={10} size={2.2} opacity={0.45} /></>); }],
  [195, c => { const E = plain(c, 255, 'overcast', 9);
    return shot(c, E, {from: [-1.7, 1.55, 1.6], to: [-1.2, 1.6, 1.2], at: [0.1, 1.5, 0.3], fov: 36, ap: 9, exp: 1 - seg(c.u, 0, 1) * 0.16}, <>
      {man(c, E, 'archer__aim', 0, 0, 0.6)}{troops(c, E, {side: 'mug', x: 0, z: -6, rows: 3, cols: 8, ry: 0, seed: 2550})}</>); }],
  [196, c => { const E = plain(c, 256, 'overcast');
    const hit = Math.floor(c.d * 0.34), fly = clamp((c.f - hit + 9) / 9);
    const tip = new THREE.Vector3(0.95, E.h(0, 0) + 3.35, 0), from = new THREE.Vector3(5.5, E.h(0, 0) + 4.2, 3.4);
    const dir = tip.clone().sub(from).normalize(), at = from.clone().lerp(tip, fly);
    return shot(c, E, {from: [2.6, 2.6, 6.2], to: [2.2, 2.2, 6.0], at: [0.5, 3.0, 0], at2: [0.8, 2.0, 0], fov: 46, ap: 5, shake: [hit, 0.07]}, <>
      {tusker(c, E, 0, 0, PI / 2, {model: 'elephant__ramprasad', howdah: 'sipahi2__stand', mahout: c.f < hit ? 'mahout' : null, rate: 0.14, key: 'r'})}
      {c.f < hit && c.f > hit - 9 && <group position={at} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)}><K.Cyl p={[0, -0.38, 0]} r={0.018} h={0.8} c="#5a3a1e" /><mesh position={[0, 0.06, 0]}><coneGeometry args={[0.04, 0.13, 6]} /><meshStandardMaterial color="#c8ccd2" metalness={0.8} roughness={0.3} /></mesh></group>}
      {c.f >= hit && thrown(c, E, 'mahout', 0, 0, PI / 2, hit)}
      <K.Spray t={(c.f - hit) / 30} a={[tip.x, tip.y, tip.z]} b={[tip.x, tip.y - 0.15, tip.z]} ground={E.h(1, 0.5)} n={110} speed={1.1} up={1.3} size={0.7} seed={451} /></>); }],
  [197, c => { const E = plain(c, 257, 'dusk');
    const k = seg(c.u, 0, 0.7);
    const men: [number, number][] = [[-4.2, 2.6], [-4.6, -1.8], [4.4, 2.2], [4.0, -2.4], [-2.0, 4.6], [2.4, 4.4]];
    return shot(c, E, {from: [-1.5, 6.4, 10.4], to: [1.5, 5.6, 9.6], at: [0, 1.6, 0], fov: 46, ap: 2}, <>
      {tusker(c, E, 0, 0, 0, {model: 'elephant__ramprasad', howdah: 'mughal__stand', mahout: null, rate: k < 1 ? 0.2 : 0.04, key: 'r'})}
      {men.map(([x, z], i) => { const px = x * (1.35 - k * 0.35), pz = z * (1.35 - k * 0.35); return <React.Fragment key={i}>{man(c, E, i % 2 ? 'mughal__guard' : 'mughal2__offer', px, pz, faceTo(px, pz, 0, 0))}<Rope a={[px * 0.9, E.h(px, pz) + 1.15, pz * 0.9]} b={[x > 0 ? 0.62 : -0.62, E.h(0, 0) + 2.2, z > 0 ? 0.7 : -0.9]} sag={0.5 * (1 - k)} /></React.Fragment>; })}
      {troops(c, E, {side: 'mug', x: 0, z: -9, rows: 3, cols: 12, ry: 0, seed: 2570, riders: 4})}</>); }],
  [198, c => { const E = plain(c, 258, 'dusk', 10);
    return shot(c, E, {from: [3.8, 0.9, 5.2], to: [2.6, 1.2, 4.6], at: [-0.4, 2.0, -1], fov: 48, ap: 3}, <>
      {['mughal__raise', 'mughal2__raise', 'ghazi__raise', 'mughal__raise'].map((n, i) => <React.Fragment key={i}>{man(c, E, n, -2.4 + i * 1.45, 0.4 - (i % 2) * 0.8, -0.1 + i * 0.05, {y: Math.abs(Math.sin(c.f * 0.2 + i)) * 0.09})}</React.Fragment>)}
      {tusker(c, E, 0.6, -5.4, -0.4, {model: 'elephant__ramprasad', howdah: 'mughal__stand', mahout: null, rate: 0.03, key: 'r'})}
      <K.Flag f={c.f} kind="mughal" p={[-3.4, E.h(-3.4, -1.6), -1.6]} h={4.2} /><K.Flag f={c.f} kind="mughal2" p={[3.6, E.h(3.6, -1), -1]} h={4.2} /></>); }],
  [199, c => { const E = hall(c.f, 'mughal', 199, {w: 10, depth: 10});
    return shot(c, E, {from: [-1.9, 1.8, -3.6], to: [-0.8, 1.6, -4.4], at: [0.2, 1.3, -7], fov: 38, ap: 5}, <>
      <K.Throne p={[0.5, 0.3, -7.6]} dais={3} />{man(c, E, 'akbar__throne', 0.5, -7.7, -0.2, {y: 0.3})}
      {man(c, E, 'todar__talk', -1.3, -6.4, 2.1)}{man(c, E, 'darbari__stand', 2.6, -7, -1.2)}</>); }],
  [200, c => { const E = field({sky: 'gold', land: 'flat', seed: 259, ground: 'sand', veg: 'none', clear: 20});
    return shot(c, E, {from: [-3.0, 1.2, 10.5], to: [-1.8, 1.8, 9.2], at: [0.4, 2.4, 0], fov: 46, ap: 2}, <>
      {tusker(c, E, 0, -0.6, 0.35, {model: 'elephant__ramprasad', howdah: undefined, mahout: 'mahout', rate: 0.05, key: 'r'})}
      {man(c, E, 'akbar__point', -2.6, 3.0, 2.4)}{man(c, E, 'darbari__bow', 2.6, 2.6, -2.2)}{man(c, E, 'sipahi__stand', 3.6, 0.4, -1.3)}
      <K.Fort p={[0, 0, -18]} w={44} h={5} c="#a8543a" seed={200} base={false} />{[-6, 6].map(x => <K.Flag key={x} f={c.f} kind="mughal" p={[x, E.h(x, -4), -4]} h={5} />)}</>); }],
  [200.55, c => { const E = field({sky: 'morning', land: 'flat', seed: 260, ground: 'sand', veg: 'sparse', clear: 14});
    return shot(c, E, {from: [6.4, 2.0, 5.4], to: [5.4, 2.2, 4.8], at: [0.6, 2.0, 1.2], fov: 44, ap: 4}, <>
      {tusker(c, E, 0, -0.8, 0, {model: 'elephant__ramprasad', howdah: undefined, mahout: null, rate: 0.03, key: 'r'})}
      {walk(c, E, 'gaon__walk', [3.6, 3.4], [1.3, 2.6], {t1: 0.6, still: 'gaon__offer', face: faceTo(1.3, 2.6, 0, 1.2)})}{man(c, E, 'kisan__offer', -1.3, 2.8, faceTo(-1.3, 2.8, 0, 1.2))}
      {[[0.5, 2.6], [-0.4, 3.0], [1.9, 1.8]].map(([x, z], i) => <group key={i}><H.Mound p={[x, E.h(x, z) - 0.05, z]} s={[0.55, 0.4, 0.55]} c={i === 2 ? '#c89a3a' : '#7a8a34'} /></group>)}
      <K.Pot p={[-1.9, E.h(-1.9, 1.8), 1.8]} c="#c99b4a" /><K.Parasol p={[-3, E.h(-3, -1), -1]} pole={3.4} s={1.1} c="#2a5a44" />
      <H.Petals p={[0, E.h(0, 2.4) + 0.02, 2.4]} n={50} r={1.6} seed={201} /></>); }],
  [201, c => { const E = field({sky: 'dusk', land: 'flat', seed: 261, ground: 'earth', veg: 'none', clear: 14});
    return shot(c, E, {from: [2.6, 0.9, 4.8], to: [1.6, 0.7, 4.0], at: [0, 0.7, 1.6], fov: 42, ap: 5}, <>
      {tusker(c, E, -0.3, -1.6, 0.1, {model: 'elephant__ramprasad', howdah: undefined, mahout: null, rate: 0.01, key: 'r'})}
      <H.Mound p={[0.9, E.h(0.9, 2) - 0.05, 2]} s={[0.6, 0.45, 0.6]} c="#7a8a34" /><K.Pot p={[-0.5, E.h(-0.5, 2.3), 2.3]} c="#c99b4a" />
      <K.LeafPlate p={[1.9, E.h(1.9, 2.4), 2.4]} s={1.4} /></>); }],
  [201.36, c => { const E = field({sky: 'night', land: 'flat', seed: 262, ground: 'earth', veg: 'none', clear: 14});
    const k = seg(c.u, 0, 0.9);
    return shot(c, E, {from: [7.6, 1.8, 2.2], to: [6.6, 1.6, 2.6], at: [0, 2.2, 0.4], at2: [0, 1.8, 0.6], fov: 44, ap: 3, exp: 1.12}, <>
      {tusker(c, E, 0, -0.4, 0, {model: 'elephant__ramprasad', howdah: undefined, mahout: null, rate: 0, rx: k * 0.13, y: -k * 0.25, key: 'r'})}
      <K.Fire p={[3.2, E.h(3.2, 2.6), 2.6]} f={c.f} s={0.5} light={12} />{man(c, E, 'mahout__stand', 1.8, 2.2, -2.4)}</>); }],
  [201.7, c => { const E = field({sky: 'night', land: 'flat', seed: 263, ground: 'earth', veg: 'none', clear: 14});
    return shot(c, E, {from: [4.4, 2.6, 7.6], to: [3.6, 3.4, 9.0], at: [-0.6, 0.8, 0], fov: 44, ap: 3, exp: 1.1, fade: 'dip'}, <>
      <group position={[0, E.h(0, 0) + 0.95, 0]} rotation={[0, 0.5, 0]}><group rotation={[0, 0, PI / 2]} position={[1.3, 0, 0]}><K.Model a={c.a.elephant__ramprasad} frame={0} /></group></group>
      <K.Diya p={[1.4, E.h(1.4, 3), 3]} f={c.f} s={2.2} out={seg(c.u, 0.45, 0.85)} />
      <H.Petals p={[0.4, E.h(0.4, 2.4) + 0.02, 2.4]} n={70} r={1.5} seed={202} /></>); }],
  [202, c => { const E = plain(c, 264, 'smoke', 10);
    return shot(c, E, {from: [-0.5, 1.6, 1.8], to: [-0.25, 1.68, 1.3], at: [0, 1.68, 0], fov: 32, ap: 9, shake: [Math.floor(c.d * 0.6), 0.02]}, <>
      {man(c, E, 'pratap__stand', 0, 0, -0.15, {idle: 2})}<K.Fire p={[-1.6, E.h(-1.6, -2.4), -2.4]} f={c.f} s={1.4} light={24} />
      <K.Flag f={c.f} p={[1.5, E.h(1.5, -2), -2]} h={3.6} /></>); }],
  [203, c => { const E = plain(c, 265, 'smoke');
    const z = -7 + c.u * 12;
    return shot(c, E, {from: [3.6, 2.4, -10], to: [3.0, 2.2, -1], at: [0, 1.7, -4], at2: [0, 1.7, 7], fov: 48, ap: 3, lin: true, shake: [2, 0.05]}, <>
      {mounted(c, E, 'chetak_gallop', 'pratap__ridesword', 0, z, 0, {rate: 0.8})}
      <K.Falling c={c} env={E} list={Array.from({length: 18}).map((_, i) => ({side: 'mug' as const, x: (i % 2 ? 1 : -1) * (0.7 + rnd(i + 265) * 0.9), z: -3 + i * 0.6, ry: (i % 2 ? -1 : 1) * 2.4, hit: Math.floor(clamp((i * 0.6 + 4) / 12) * c.d * 0.92), seed: 2650 + i, move: 0}))} />
      {troops(c, E, {side: 'mug', x: -6, z: 4, rows: 6, cols: 4, ry: PI, seed: 2651}, {side: 'mug', x: 6, z: 4, rows: 6, cols: 4, ry: PI, seed: 2652})}
      <K.DustClouds f={c.f} sources={[[0, 0, -3], [0, 0, 1], [0, 0, 5]]} per={10} size={2} opacity={0.42} /></>); }],
  [204, c => { const E = plain(c, 266, 'hot');
    const t1 = Math.floor(c.d * 0.28), t2 = Math.floor(c.d * 0.64);
    const arc = (t: number, side: number) => { const T = c.f - t; const y = E.h(0, 0); return <><K.Trail pts={[[0.2 * side, y + 3.3, -0.2], [1.1 * side, y + 2.8, 0.5], [1.3 * side, y + 1.7, 1.2], [0.8 * side, y + 1.1, 1.8]]} head={(T + 5) / 7} fade={T < 3 ? 1 : 1 - (T - 3) / 8} width={0.28} />
      <K.Spray t={T / 30} a={[1.1 * side, y + 1.6, 1.2]} b={[1.0 * side, y + 1.3, 1.4]} ground={y} n={170} seed={460 + side} /></>; };
    return shot(c, E, {from: [-4.6, 2.0, 4.4], to: [-3.6, 1.8, 5.0], at: [0, 1.8, 0.4], fov: 46, ap: 4, shake: [t1, 0.08]}, <>
      {mounted(c, E, 'chetak_gallop', 'pratap_strike', 0, 0, 0, {rate: 0.4})}
      <K.Falling c={c} env={E} list={[{side: 'mug', x: 1.3, z: 1.4, ry: -2.3, hit: t1, seed: 2660, move: 0}, {side: 'mug', x: -1.3, z: 1.6, ry: 2.3, hit: t2, seed: 2661, move: 0}, {side: 'mug', x: 1.6, z: 3.2, ry: -2.6, hit: t2 + 8, seed: 2662, move: 0}]} />
      {arc(t1, 1)}{arc(t2, -1)}
      {troops(c, E, {side: 'mug', x: 0, z: 7, rows: 3, cols: 8, seed: 2663}, {side: 'raj', x: 0, z: -7, rows: 3, cols: 7, speed: 0.04, seed: 2664})}
      <K.DustClouds f={c.f} sources={[[0, 0, -1.6], [1, 0, 2]]} per={8} size={1.3} opacity={0.34} /></>); }],
  [205, c => { const E = plain(c, 267, 'hot');
    return shot(c, E, {from: [1.3, 2.1, -2.9], to: [1.0, 2.0, -2.0], at: [-0.8, 2.3, 9], at2: [-1.2, 2.9, 16], fov: 40, fov2: 28, ap: 5}, <>
      {man(c, E, 'dodiya__behind', 0, 0, -0.1)}
      {tusker(c, E, -2.2, 19, PI + 0.3, {howdah: 'mansingh__stand', key: 'm'})}
      {troops(c, E, {side: 'mug', x: -2, z: 13, rows: 3, cols: 10, seed: 2670}, {side: 'mug', x: -2, z: 26, rows: 3, cols: 10, seed: 2671})}</>); }],
  [206, c => { const E = plain(c, 268, 'hot');
    const rel = Math.floor(c.d * 0.72);
    const hand = new THREE.Vector3(-0.35, E.h(0, 0) + 1.9, 0.1);
    const dir = new THREE.Vector3(0, 0.12, 1).normalize();
    const p = c.f < rel ? hand.clone().addScaledVector(dir, 1.1 - seg(c.f / rel, 0, 1) * 0.5) : hand.clone().addScaledVector(dir, 0.6 + (c.f - rel) * 0.55);
    return shot(c, E, {from: [-3.4, 1.3, 2.4], to: [-2.6, 1.6, 1.8], at: [0, 1.55, 0.5], fov: 42, ap: 4, shake: [rel, 0.06]}, <>
      {man(c, E, c.f < rel ? 'dodiya__raise' : 'dodiya__point', 0, 0, 0.05)}<K.FlySpear at={p} dir={dir} />
      {troops(c, E, {side: 'raj', x: -1, z: -5, rows: 3, cols: 7, seed: 2680})}{tusker(c, E, 0, 22, PI, {howdah: 'mansingh__stand', key: 'm'})}</>); }],
  [206.52, c => { const E = plain(c, 269, 'hot');
    const arrive = Math.floor(c.d * 0.42);
    const sy = E.h(0, 0);
    const miss = new THREE.Vector3(0.75, sy + 4.0, 0), from = new THREE.Vector3(1.4, sy + 3.2, -9);
    const dir = miss.clone().sub(from).normalize();
    const p = from.clone().addScaledVector(dir, miss.distanceTo(from) * (c.f / arrive));
    const duck = seg(c.u, 0.12, 0.4);
    const e = c.a.elephant, fr = Math.floor(c.f * 0.16) % e.frames, ey = e.saddle![fr][1], mp = c.a.mansingh__stand.pelvis!, mh = c.a.mahout.pelvis!;
    return shot(c, E, {from: [-3.4, 4.6, -3.6], to: [-2.6, 4.4, -3.0], at: [0.1, 3.8, 0], fov: 46, ap: 7, shake: [arrive, 0.08]}, <>
      <group position={[0, sy, 0]} rotation={[0, PI, 0]}>
        <K.Model a={e} frame={fr} />
        <group position={[duck * 0.45, ey + 0.27 - duck * 0.22, -0.32]} rotation={[duck * 0.35, 0, -duck * 0.5]}><K.Model a={c.a.mansingh__stand} position={[0, -mp[1], -mp[2]]} /></group>
        <K.Model a={c.a.mahout} position={[0, ey + 0.08 - mh[1], 0.82 - mh[2]]} />
      </group>
      <K.FlySpear at={p} dir={dir} />
      {troops(c, E, {side: 'mug', x: 0, z: 7, rows: 4, cols: 9, seed: 2690})}</>); }],
  [207, c => { const E = plain(c, 270, 'dusk', 14);
    return shot(c, E, {from: [-6.4, 2.8, 6.4], to: [-4.4, 2.4, 7.2], at: [0, 1.0, 0], fov: 46, ap: 3}, <>
      {man(c, E, 'dodiya__guard', 0, 0, c.u * 2.2)}
      {H.ring(c, E, ['mughal__guard', 'mughal2__guard', 'mughal__slash0', 'mughal2__stand'], 0, 0, 6.2, 14, {close: 0.55})}</>); }],
  [208, c => { const E = plain(c, 271, 'dusk', 20);
    return shot(c, E, {from: [0.4, 12, -3.4], to: [-0.4, 7.6, -2.6], at: [0, 0.6, 0.2], fov: 44, ap: 2}, <>
      {man(c, E, 'dodiya__raise', 0, 0, 3.4)}
      {H.ring(c, E, ['mughal__guard', 'mughal2__guard'], 0, 0, 3.0, 12)}{H.ring(c, E, ['mughal2__stand', 'mughal__guard'], 0, 0, 4.6, 20)}</>); }],
  [209, c => { const E = plain(c, 272, 'dusk', 16);
    const t = [0.14, 0.3, 0.46].map(k => Math.floor(c.d * k));
    const pose = `dodiya__slash${Math.floor(c.f / 7) % 3}`;
    const end = Math.floor(c.d * 0.68);
    const y = E.h(0, 0);
    return shot(c, E, {from: [3.6, 1.5, 3.8], to: [3.0, 1.9, 3.2], at: [0, 1.15, 0], at2: [0, 0.5, 0], fov: 42, ap: 4, shake: [end, 0.1]}, <>
      {c.f < end ? man(c, E, pose, 0, 0, c.f * 0.07, {idle: 0}) : H.topple(c, E, 'dodiya__slash2', 0, 0, end * 0.07, end)}
      <K.Falling c={c} env={E} list={[0, 1, 2].map(i => ({side: 'mug' as const, x: Math.sin(i * 2.1 + 0.6) * 1.5, z: Math.cos(i * 2.1 + 0.6) * 1.5, ry: i * 2.1 + 0.6 + PI, hit: t[i], seed: 2720 + i, move: 0}))} />
      {t.map((s0, i) => { const a = i * 2.1 + 0.6, px = Math.sin(a), pz = Math.cos(a), T = c.f - s0; return <React.Fragment key={i}><K.Trail pts={[[px * 0.4 - pz * 0.7, y + 2.0, pz * 0.4 + px * 0.7], [px, y + 1.6, pz], [px * 0.8 + pz * 0.7, y + 0.9, pz * 0.8 - px * 0.7]]} head={(T + 5) / 7} fade={T < 3 ? 1 : 1 - (T - 3) / 8} width={0.2} /><K.Spray t={T / 30} a={[px, y + 1.4, pz]} b={[px * 1.1, y + 1.2, pz * 1.1]} ground={y} n={90} seed={470 + i} size={0.8} /></React.Fragment>; })}
      <K.Spray t={(c.f - end) / 30} a={[0, y + 1.3, 0]} b={[0, y + 1.0, 0]} ground={y} n={140} speed={1.6} up={1.6} seed={475} />
      <K.Pool x={0.2} y={E.h(0.2, -0.5)} z={-0.5} r={clamp((c.f - end - 14) / 40) * 0.6} seed={476} />
      {H.ring(c, E, ['mughal__guard', 'mughal2__slash1'], 0, 0, 4.2, 9)}</>); }],
  [210, c => { const E = plain(c, 273, 'dusk', 10);
    return shot(c, E, {from: [0.28, 1.72, 1.05], to: [0.14, 1.73, 0.72], at: [0, 1.72, 0], fov: 30, ap: 10, exp: 1.04}, <>
      {man(c, E, 'pratap__stand', 0, 0, 0.12, {idle: 0.4})}<K.Fire p={[-1.1, E.h(-1.1, 1.3), 1.3]} f={c.f} s={0.7} light={16} />
      <K.Fire p={[1.4, E.h(1.4, -3), -3]} f={c.f} s={1.6} light={20} seed={5} /></>); }],
  [211, c => { const E = plain(c, 274, 'smoke');
    const turn = seg(c.u, 0.1, 0.65);
    return shot(c, E, {from: [2.8, 1.0, 4.8], to: [1.8, 1.5, 4.4], at: [0, 2.0, 0], fov: 46, ap: 3}, <>
      <K.Mounted horse={c.u < 0.55 ? c.a.chetak_stand : c.a.chetak_rear} rider={c.a.pratap__ridesword} frame={c.u < 0.55 ? 0 : (c.f - c.d * 0.55) * 0.3} position={[0, E.h(0, 0), 0]} ry={lerp(1.3, -0.15, turn)} />
      {tusker(c, E, -8, 15, PI - 0.4, {howdah: 'mansingh__stand', key: 'm'})}
      {troops(c, E, {side: 'mug', x: -6, z: 11, rows: 3, cols: 9, seed: 2740}, {side: 'raj', x: 3, z: -6, rows: 3, cols: 7, seed: 2741})}
      <K.DustClouds f={c.f} sources={[[0, 0, 0], [0, 0, -2]]} per={8} size={1.2} opacity={0.4} /></>); }],
  [212, c => { const E = plain(c, 275, 'gold');
    return shot(c, E, {from: [-2.2, 0.7, 5.8], to: [-1.4, 1.1, 6.6], at: [0, 2.2, 0], at2: [0, 2.2, 2.6], fov: 46, ap: 3, shake: [3, 0.07]}, <>
      {mounted(c, E, 'chetak_gallop', 'pratap__ridesword', 0, -1.6 + c.u * 4.4, 0, {rate: 0.75})}
      {troops(c, E, {side: 'raj', x: -5, z: -6, rows: 3, cols: 5, speed: 0.1, seed: 2750, riders: 3}, {side: 'raj', x: 5, z: -7, rows: 3, cols: 5, speed: 0.1, seed: 2751, riders: 3})}
      <K.DustClouds f={c.f} sources={[[0, 0, -3], [0, 0, 0]]} per={11} size={1.9} opacity={0.48} /></>); }],
  [212.62, c => { const E = plain(c, 276, 'smoke');
    const e = c.a.elephant, ey = e.saddle![0][1], mp = c.a.mansingh__heart.pelvis!, mh = c.a.mahout.pelvis!, sy = E.h(0, 0);
    const shake = Math.sin(c.f * 1.7) * 0.012 * seg(c.u, 0, 0.5);
    return shot(c, E, {from: [-1.5, 4.5, -3.0], to: [-0.8, 4.3, -2.1], at: [0.1, 4.0, 0.3], fov: 36, ap: 9}, <>
      <group position={[0, sy, 0]} rotation={[0, PI, 0]}>
        <K.Model a={e} frame={0} />
        <group position={[shake, ey + 0.27, -0.32]} rotation={[-0.09 * seg(c.u, 0, 0.4), shake * 4, 0]}><K.Model a={c.a.mansingh__heart} position={[0, -mp[1], -mp[2]]} /></group>
        <K.Model a={c.a.mahout} position={[0, ey + 0.08 - mh[1], 0.82 - mh[2]]} />
      </group>
      {troops(c, E, {side: 'mug', x: 0, z: 6, rows: 4, cols: 9, ry: PI, seed: 2760})}</>); }],
];

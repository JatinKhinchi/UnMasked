import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Assets} from '../haldighati/assets';
import {Court} from '../haldighati/court';
import {DustClouds, EnvLight, Sky, Sun, SUN, Terrain, Vegetation, Banner} from '../haldighati/env';
import {Model, Mounted} from '../haldighati/models';
import {Army, banners, Elephant, Field, foot, formation, Lists, local, rider, Shot, V} from '../haldighati/shots';
import {height, lerp, LOOKOUT, rnd, seg, v3} from '../haldighati/util';
import {Arrows, Boulder, Campfire, FallenArms, Gorge, NightSky, Parasol, PlantedSword, Rampart} from './extras';
import {EmberSky, Flat, FlatMounted, Ground} from './silhouette';

export type S = Shot & {flat?: boolean};
type Make = (a: Assets, f: number, d: number) => S;

const H = (x: number, z: number) => height(x, z);
const P = (x: number, z: number, up = 0) => V(x, H(x, z) + up, z);
const k = (f: number, d: number) => seg(f, 0, d);
const lin = (f: number, d: number) => Math.min(1, f / d);
const cyc = (n: number, len: number) => ((Math.floor(n) % len) + len) % len;
const faceOf = (a: Assets, horse: string, frame: number, pos: THREE.Vector3) => {
  const [, sy, sz] = a[horse].saddle![cyc(frame, a[horse].frames)];
  return V(pos.x, pos.y + sy + 0.76, pos.z + sz + 0.17);
};
const dustRing = (n: number, cx: number, cz: number, rx: number, rz: number, seed = 0, drift = 0.6) =>
  Array.from({length: n}).map((_, i) => { const x = cx + (rnd(i + seed) - 0.5) * rx, z = cz + (rnd(i + seed + 1) - 0.5) * rz; return [x, H(x, z), z, drift]; });

// ---------- hook ----------
const hookFace: Make = (a, f, d) => {
  const l: Lists = {}; const pos = P(0, -40);
  formation(a, l, 'raj', {z: -47, rows: 4, cols: 9, dx: 1.9, dz: 2.4, f, speed: 0.01, riderEvery: 4, seed: 11});
  const face = faceOf(a, 'chetak_stand', f / 4, pos);
  const t = k(f, d);
  return {set: 'field', scene: (
    <Field target={[0, 0, -40]} size={9}>
      <Mounted horse={a.chetak_stand} rider={a.pratap} frame={f / 4} position={[pos.x, pos.y, pos.z]} />
      <Army a={a} l={l} />{banners(f, 'raj', -48, 5, 0, 12, 71)}
      <DustClouds f={f} sources={dustRing(14, 0, -45, 14, 8)} per={3} size={1.3} opacity={0.3} />
    </Field>
  ), pos: face.clone().add(v3([-0.75, -0.16, 1.75], [-0.33, -0.04, 1.12], t)), look: face.clone().add(V(0, -0.06, 0)), fov: 34, near: 0.1, aperture: 13, exposure: 1.05};
};
const twoArmies: Make = (a, f, d) => {
  const l: Lists = {};
  formation(a, l, 'raj', {z: -14, rows: 8, cols: 12, dx: 1.8, dz: 2.2, f, riderEvery: 4, seed: 120});
  formation(a, l, 'mug', {z: 16, rows: 11, cols: 17, dx: 1.8, dz: 2.2, f, riderEvery: 4, seed: 820});
  const t = k(f, d);
  return {set: 'field', scene: (
    <Field target={[0, 0, 4]} size={36} far={420}>
      <Army a={a} l={l} />{banners(f, 'raj', -18, 9, 0, 24, 3)}{banners(f, 'mug', 22, 11, 0, 30, 9)}
      {[-9, 8].map((x, i) => <Model key={x} a={a.elephant_far} frame={f * 0.3 + i * 3} position={[x, H(x, 34), 34]} ry={Math.PI} />)}
      <DustClouds f={f} sources={dustRing(40, 0, 2, 30, 44, 5)} per={3} size={2} opacity={0.24} />
    </Field>
  ), pos: v3([2, 30, -52], [0.5, 17, -39], t), look: v3([0, 0, 3], [0, 0.5, 5], t), fov: 52, aperture: 1.5};
};
// ---------- the empire ----------
const akbarRise: Make = (a, f, d) => {
  const t = k(f, d);
  return {set: 'court', scene: <Court a={a} f={f + 70} />, pos: v3([1.25, 1.22, 2.45], [0.45, 1.5, 1.85], t), look: v3([0, 1.25, -0.55], [0, 1.52, -0.55], t), fov: 40, near: 0.1, aperture: 10, exposure: 1.15};
};
const rajas: Make = (a, f, d) => {
  const t = k(f, d), bow = f > d * 0.38 ? 1 : 0;
  return {set: 'court', scene: (
    <>
      <Court a={a} f={f} />
      <Model a={a.raja0} frame={bow} position={[-0.72, 0, 2.15]} ry={Math.PI - 0.25} />
      <Model a={a.raja1} frame={f > d * 0.55 ? 1 : 0} position={[0.78, 0, 2.6]} ry={Math.PI + 0.3} />
      <Model a={a.mansingh_stand} frame={f > d * 0.7 ? 1 : 0} position={[-0.25, 0, 3.35]} ry={Math.PI - 0.05} />
    </>
  ), pos: v3([2.5, 2.55, 6.4], [0.95, 2.3, 5.6], t), look: v3([-0.1, 1.25, 0.9], [-0.1, 1.3, 0.4], t), fov: 46, near: 0.1, aperture: 4, exposure: 1.15};
};
// ---------- refusal ----------
const FZ = -100, FY = () => H(0, FZ) + 5.4;
const rampartScene = (a: Assets, f: number, ry: number, frame: number) => (
  <Field target={[0, FY(), FZ]} size={12} far={380}>
    <Rampart position={[0, FY(), FZ + 0.35]} length={16} />
    <Model a={a.pratap_stand} frame={frame} position={[0, FY() + 0.6, FZ - 0.55]} ry={ry} />
    <Banner f={f} position={[-2.1, FY() + 0.6, FZ - 0.4]} kind="mewar" h={3.6} />
    <Banner f={f} position={[2.6, FY() + 0.6, FZ - 0.7]} kind="mewar" h={3.0} seed={3} />
  </Field>
);
const refuse: Make = (a, f, d) => {
  const t = k(f, d), Y = FY() + 0.6;
  const ang = lerp(-2.6, -1.62, t), r = lerp(4.4, 3.3, t);
  return {set: 'fort', scene: rampartScene(a, f, lerp(0.05, -0.85, seg(f, d * 0.3, d * 0.85)), 0), pos: V(Math.sin(ang) * r, Y + lerp(2.1, 1.35, t), FZ - 0.55 + Math.cos(ang) * r), look: V(0, Y + 1.25, FZ - 0.55), fov: 50, aperture: 6};
};
const refuseClose: Make = (a, f, d) => {
  const t = k(f, d), Y = FY() + 0.6;
  return {set: 'fort', scene: rampartScene(a, f, -0.25, f > d * 0.45 ? 1 : 0), pos: v3([0.62, Y + 1.38, FZ + 1.05], [0.22, Y + 1.5, FZ + 0.78], t), look: V(0, Y + 1.72, FZ - 0.55), fov: 32, near: 0.1, aperture: 11, exposure: 1.06};
};
// ---------- 18 June ----------
const pass: Make = (a, f, d) => {
  const t = lin(f, d), z = lerp(-168, -143, t);
  const l: Lists = {};
  formation(a, l, 'raj', {z: -122, rows: 9, cols: 4, dx: 1.5, dz: 2.6, f, speed: 0.05, riderEvery: 3, seed: 210});
  return {set: 'field', scene: (
    <Field target={[0, 0, -125]} size={32} near={60}>
      <Gorge z0={-160} z1={-96} gap={5} /><Army a={a} l={l} />{banners(f, 'raj', -124, 3, 0, 4, 13)}
      <DustClouds f={f} sources={dustRing(16, 0, -130, 7, 22, 8)} per={3} size={1.8} opacity={0.3} />
    </Field>
  ), pos: V(lerp(1.5, -0.5, t), lerp(17, 9, t), z), look: V(0, 1.5, -122), fov: 58, aperture: 1.5};
};
const manSingh: Make = (a, f, d) => {
  const l: Lists = {}; const epos = P(0, 30); const t = k(f, d);
  formation(a, l, 'mug', {x: -6.5, z: 30, rows: 8, cols: 4, dx: 1.6, dz: 2.2, f, speed: 0.025, riderEvery: 3, seed: 310});
  formation(a, l, 'mug', {x: 6.5, z: 30, rows: 8, cols: 4, dx: 1.6, dz: 2.2, f, speed: 0.025, riderEvery: 3, seed: 910});
  return {set: 'field', scene: (
    <Field target={[0, 0, 30]} size={12}>
      <Elephant a={a} f={f} pos={epos} ry={Math.PI} /><Army a={a} l={l} />{banners(f, 'mug', 38, 6, 0, 18, 23)}
      <DustClouds f={f} sources={dustRing(20, 0, 30, 18, 12, 9)} per={3} size={1.6} opacity={0.28} />
    </Field>
  ), pos: local(epos, Math.PI, [3.4, 0.9, 8.2]).lerp(local(epos, Math.PI, [1.9, 1.5, 6.4]), t), look: epos.clone().add(v3([0, 2.75, 0], [0, 3.15, 0], t)), fov: 50, near: 0.1, aperture: 6};
};
const column: Make = (a, f, d) => {
  const l: Lists = {}; const t = k(f, d);
  formation(a, l, 'mug', {z: 52, rows: 34, cols: 6, dx: 1.7, dz: 2.2, f, speed: 0.07, riderEvery: 4, seed: 1310});
  formation(a, l, 'mug', {x: -13, z: 66, rows: 18, cols: 3, dx: 1.8, dz: 2.6, f, speed: 0.07, riderEvery: 2, seed: 2310});
  return {set: 'field', scene: (
    <Field target={[0, 0, 62]} size={40} far={420}>
      <Army a={a} l={l} />{banners(f, 'mug', 50, 3, 0, 8, 41)}{banners(f, 'mug', 76, 3, 0, 9, 43)}{banners(f, 'mug', 104, 3, 0, 9, 47)}
      {[70, 96].map((z, i) => <Model key={z} a={a.elephant_far} frame={f * 0.35 + i * 4} position={[9, H(9, z), z - f * 0.07]} ry={Math.PI} />)}
      <DustClouds f={f} sources={dustRing(44, 0, 76, 16, 70, 12)} per={3} size={2.2} opacity={0.3} />
    </Field>
  ), pos: v3([-17, 15, 26], [-11, 25, 30], t), look: v3([0, 0, 58], [0, 0, 72], t), fov: 48, aperture: 1.5};
};
const bhils: Make = (a, f, d) => {
  const t = k(f, d), bx = -13, bz = -62, y = H(-13, -62);
  const men: [string, number, number, number][] = [['bhil0', 0.25, 0.2, 1.35], ['bhil1', -0.15, -1.45, 2.3], ['bhil2', -1.9, 0.05, 2.75]];
  return {set: 'field', scene: (
    <Field target={[bx, y + 1.5, bz]} size={9}>
      {men.map(([n, dx, dz, up], i) => (
        <React.Fragment key={n}>
          <Boulder position={[bx + dx, y + up - 1.25, bz + dz]} s={[1.25, 1.25, 1.35]} ry={i * 2} />
          <Boulder position={[bx + dx - 0.9, y + up - 2.1, bz + dz + 0.5]} s={[1.3, 1.1, 1.2]} ry={i + 1} color="#83603f" />
          <Model a={a[n]} position={[bx + dx, y + up - 0.06, bz + dz]} ry={0.05 * i} />
        </React.Fragment>
      ))}
      <Arrows f={f} from={[bx - 1, y + 3.5, bz + 1]} to={[bx + 2, y + 1, bz + 32]} n={24} start={d * 0.45} />
      <DustClouds f={f} sources={dustRing(10, bx, bz + 16, 16, 14, 14)} per={3} size={1.8} opacity={0.22} />
    </Field>
  ), pos: v3([bx + 3.9, y + 1.7, bz + 4.2], [bx + 2.8, y + 2.4, bz + 3.2], t), look: V(bx - 0.6, y + 2.6, bz), fov: 50, near: 0.1, aperture: 7};
};
const hakim: Make = (a, f, d) => {
  const l: Lists = {}; const t = k(f, d); const z = -40 + f * 0.17, pos = P(0.5, z);
  formation(a, l, 'raj', {z: -49, rows: 5, cols: 10, dx: 2, dz: 2.5, f, speed: 0.14, riderEvery: 2, seed: 420});
  return {set: 'field', scene: (
    <Field target={[0.5, 0, z]} size={10}>
      <Mounted horse={a.horse_hakim} rider={a.hakim} frame={f * 0.55} position={[pos.x, pos.y, pos.z]} />
      <Army a={a} l={l} />{banners(f, 'raj', z - 9, 4, 0, 14, 53)}
      <DustClouds f={f} sources={[[0.5, pos.y, z - 1, 1.6], ...dustRing(16, 0, z - 8, 16, 8, 15, 1)]} per={4} size={1.1} opacity={0.32} />
    </Field>
  ), pos: pos.clone().add(v3([-3.4, 1.15, 3.3], [-1.9, 1.65, 3.6], t)), look: pos.clone().add(V(0, 1.6, 0.1)), fov: 48, near: 0.1, aperture: 7};
};
// ---------- the battle ----------
const charge: Make = (a, f, d) => {
  const l: Lists = {}; const adv = f * 0.17, z = -104 + adv;
  formation(a, l, 'raj', {z: -106, rows: 7, cols: 6, dx: 1.7, dz: 2.6, f, speed: 0.17, riderEvery: 1, seed: 520});
  return {set: 'field', scene: (
    <Field target={[0, 0, z]} size={16}>
      <Gorge z0={-135} z1={-96} gap={7} /><Army a={a} l={l} />{banners(f, 'raj', -110 + adv, 5, 0, 9, 61)}
      <DustClouds f={f} sources={dustRing(30, 0, z - 9, 13, 14, 17, 1.4)} per={4} size={1.9} opacity={0.4} />
    </Field>
  ), pos: V(lerp(1.4, 0.4, k(f, d)), H(0, -88) + lerp(1.15, 1.7, k(f, d)), -90 + adv * 0.45), look: V(0, H(0, z) + 2.1, z - 2), fov: 52, aperture: 4};
};
const scatter: Make = (a, f, d) => {
  const l: Lists = {};
  for (let n = 0; n < 90; n++) {
    const side = rnd(n + 31) < 0.5 ? -1 : 1, x0 = side * (0.5 + rnd(n + 32) * 8), z = 4 + rnd(n + 33) * 24;
    const ang = side * (1.0 + rnd(n + 34) * 1.3), v = 0.04 + rnd(n + 35) * 0.06;
    foot(l, 'mug', n + 600, x0 + Math.sin(ang) * v * f, z + Math.cos(ang) * v * f, ang, f * 1.7);
  }
  for (let n = 0; n < 16; n++) rider(a, l, 'raj', n + 700, (rnd(n + 41) - 0.5) * 9, -9 + rnd(n + 42) * 7 + f * 0.16, (rnd(n + 43) - 0.5) * 0.3, f, 0.95);
  const t = k(f, d);
  return {set: 'field', scene: (
    <Field target={[0, 0, 9]} size={24}>
      <Army a={a} l={l} />{banners(f, 'mug', 27, 5, 0, 16, 67)}
      <DustClouds f={f} sources={dustRing(34, 0, 5, 16, 20, 19)} per={4} size={1.6} opacity={0.34} />
    </Field>
  ), pos: v3([9, 13, -13], [6, 10, -6], t), look: v3([0, 0.5, 9], [0, 0.8, 14], t), fov: 52, aperture: 2};
};
const swordUp: Make = (a, f, d) => {
  const t = k(f, d), z = -12 + f * 0.11, pos = P(0, z), l: Lists = {};
  formation(a, l, 'raj', {z: z - 11, rows: 4, cols: 10, dx: 2, dz: 2.5, f, speed: 0.1, riderEvery: 3, seed: 730});
  return {set: 'field', scene: (
    <Field target={[0, 0, z]} size={9}>
      <Mounted horse={a.chetak_gallop} rider={a.pratap_strike} frame={f * 0.45} riderFrame={0} position={[0, pos.y, z]} />
      <Army a={a} l={l} />
      <DustClouds f={f} sources={[[0, pos.y, z - 0.9, 1.5], ...dustRing(12, 0, z - 9, 14, 6, 21)]} per={4} size={1.1} opacity={0.3} />
    </Field>
  ), pos: pos.clone().add(v3([-3.3, 0.45, 3.9], [-2.4, 0.3, 3.2], t)), look: pos.clone().add(v3([0, 2.15, 0], [0, 2.55, 0], t)), fov: 52, near: 0.1, aperture: 4};
};
const bahlol: Make = (a, f, d) => {
  const z = -16 + f * 0.135, pos = P(0, z), l: Lists = {}, end = -16 + d * 0.135;
  formation(a, l, 'mug', {z: z - 9, rows: 5, cols: 11, dx: 1.9, dz: 2.4, f, speed: 0.08, riderEvery: 3, seed: 1730});
  // Camera holds its ground as he comes on.
  return {set: 'field', scene: (
    <Field target={[0, 0, z]} size={10}>
      <Mounted horse={a.horse_bahlol} rider={a.bahlol} frame={f * 0.55} position={[0, pos.y, z]} />
      <Army a={a} l={l} />{banners(f, 'mug', -20, 5, 0, 14, 79)}
      <DustClouds f={f} sources={[[0, pos.y, z - 1.2, 1.5], ...dustRing(20, 0, z - 8, 15, 8, 23)]} per={4} size={1.3} opacity={0.36} />
    </Field>
  ), pos: V(lerp(1.6, 0.9, k(f, d)), H(0, end) + 1.05, end + 5.4), look: V(0, pos.y + 1.75, z), fov: 40, near: 0.1, aperture: 8};
};
const strike: Make = (a, f, d) => {
  const hit = d * 0.56;
  const step = f < hit * 0.62 ? 0 : f < hit ? 1 : 2;
  const px = lerp(-2.4, -1.3, seg(f, 0, hit)), bx = lerp(2.5, 1.45, seg(f, 0, hit));
  const fall = seg(f, hit + 3, d + 10);
  const arc = f >= hit && f < hit + 9 ? 1 - (f - hit) / 9 : 0;
  return {set: 'ember', flat: true, scene: (
    <>
      <EmberSky sunY={3.1} /><Ground />
      <FlatMounted horse={a.chetak_gallop} rider={a.pratap_strike} frame={f < hit ? f * 0.5 : hit * 0.5 + (f - hit) * 0.2} riderFrame={step} position={[px, 0, 0.3]} ry={Math.PI / 2 - 0.12} />
      <group position={[bx + fall * 0.5, -fall * 0.25, -0.3]} rotation={[0, 0, -fall * 0.55]}>
        <FlatMounted horse={a.horse_bahlol} rider={a.bahlol} frame={f < hit ? f * 0.5 : 2} position={[0, 0, 0]} ry={-Math.PI / 2 + 0.12} lean={-fall * 0.5} />
      </group>
      {arc > 0 && <mesh position={[0.15, 2.0, 1.2]} rotation={[0, 0, -1.15 - (1 - arc) * 0.5]}><ringGeometry args={[1.5, 1.5 + 0.34 * arc, 48, 1, 0, 2.5]} /><meshBasicMaterial color={[6, 5, 3.4] as any} transparent opacity={arc} side={THREE.DoubleSide} fog={false} /></mesh>}
    </>
  ), pos: v3([-0.6, 0.16, 13.2], [0.2, 0.2, 11.6], k(f, d)), look: V(0, 2.25, 0), fov: 46, aperture: 0};
};
const halves: Make = (a, f, d) => {
  const t = k(f, d), y = H(0, -6);
  return {set: 'field', scene: (
    <Field target={[0, y, -6]} size={7}>
      <FallenArms x={0} z={-6} t={lin(f, d * 0.85)} />
      <DustClouds f={f} sources={[[-0.6, y - 0.1, -6.3, 0.3], [0.6, y - 0.1, -5.6, 0.2], [0, y - 0.2, -7.5, 0.4]]} per={5} size={0.9} opacity={0.34} />
    </Field>
  ), pos: v3([0.9, y + 2.5, -2.9], [0.35, y + 1.75, -3.5], t), look: V(0, y + 0.15, -5.85), fov: 46, near: 0.1, aperture: 9};
};
// ---------- Chetak and the elephant ----------
const EZ = 6;
const leapScene = (a: Assets, f: number, riderFrame: number, cx: number, extra?: React.ReactNode) => {
  const y = H(0, EZ), l: Lists = {};
  formation(a, l, 'mug', {x: -10, z: EZ + 9, rows: 6, cols: 6, dx: 1.8, dz: 2.6, f: 20, speed: 0, moving: false, seed: 1800});
  return (
    <Field target={[1, y, EZ]} size={10}>
      <Elephant a={a} f={f * 0.45} pos={V(0, y, EZ)} ry={Math.PI / 2} />
      <Mounted horse={a.chetak_rear} rider={a.pratap_spear} frame={f * 0.4} riderFrame={riderFrame} position={[cx, y, EZ + 0.15]} ry={-Math.PI / 2} />
      <Army a={a} l={l} />{banners(f, 'mug', EZ - 12, 5, -3, 18, 83)}
      <DustClouds f={f} sources={dustRing(22, 1, EZ - 1, 11, 5, 25)} per={4} size={1.3} opacity={0.34} />
      {extra}
    </Field>
  );
};
const leap: Make = (a, f, d) => {
  const t = k(f, d), y = H(0, EZ);
  return {set: 'field', scene: leapScene(a, f, 0, lerp(4.6, 3.05, seg(f, 0, d * 0.5))), pos: v3([6.6, y + 0.9, EZ + 9.6], [4.9, y + 1.3, EZ + 7.7], t), look: V(1.6, y + 2.4, EZ), fov: 50, aperture: 4};
};
const lance: Make = (a, f, d) => {
  const t = k(f, d), y = H(0, EZ), thrust = f > d * 0.4 ? 1 : 0;
  return {set: 'field', scene: leapScene(a, f, thrust, 3.05), pos: v3([6.4, y + 3.4, EZ + 6.0], [5.4, y + 3.3, EZ + 5.0], t), look: V(2.35, y + 2.75, EZ), fov: 54, near: 0.1, aperture: 7};
};
const duck: Make = (a, f, d) => {
  const y = H(0, 22), t = k(f, d), epos = V(0, y, 22);
  const i = cyc(f * 0.35, 12), sad = a.elephant.saddle![i][1], ms = a.mansingh.pelvis!, mh = a.mahout.pelvis!;
  const dk = seg(f, d * 0.12, d * 0.42);
  const fly = lin(f, d * 0.45);
  const tip = local(epos, Math.PI, [0.18, 3.95 + (sad - 2.84), -0.95]);
  const sp = local(epos, Math.PI, [4.5, 4.6, 2.8]).lerp(tip, fly);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), tip.clone().sub(local(epos, Math.PI, [4.5, 4.6, 2.8])).normalize());
  return {set: 'field', scene: (
    <Field target={[0, y, 22]} size={9}>
      <group position={epos} rotation={[0, Math.PI, 0]}>
        <Model a={a.elephant} frame={i} />
        <group position={[0, sad + 0.27 - dk * 0.1, -0.32 + dk * 0.05]} rotation={[dk * 0.4, 0, -dk * 0.5]}><Model a={a.mansingh} position={[0, -ms[1], -ms[2]]} /></group>
        <Model a={a.mahout} position={[0, sad + 0.08 - mh[1], 0.82 - mh[2]]} />
      </group>
      <group position={sp} quaternion={q}>
        <mesh position={[0, -1.1, 0]} castShadow><cylinderGeometry args={[0.028, 0.028, 2.3, 8]} /><meshStandardMaterial color="#6e4a2a" /></mesh>
        <mesh position={[0, 0.17, 0]}><coneGeometry args={[0.07, 0.32, 8]} /><meshStandardMaterial color="#d5d9de" metalness={0.85} roughness={0.25} /></mesh>
        <mesh position={[0.09, -0.12, 0]}><boxGeometry args={[0.17, 0.3, 0.008]} /><meshStandardMaterial color="#d9621a" side={THREE.DoubleSide} /></mesh>
      </group>
      <DustClouds f={f} sources={dustRing(14, 0, 22, 12, 8, 27)} per={3} size={1.5} opacity={0.3} />
    </Field>
  ), pos: local(epos, Math.PI, [3.5, 4.7, 3.4]).lerp(local(epos, Math.PI, [2.6, 4.4, 2.5]), t), look: local(epos, Math.PI, [0, 3.55, -0.4]), fov: 50, near: 0.1, aperture: 8};
};
const limp: Make = (a, f, d) => {
  const t = k(f, d), z = 2 + f * 0.012, y = H(3, z), l: Lists = {};
  formation(a, l, 'mug', {x: -2, z: 22, rows: 3, cols: 10, dx: 1.8, dz: 2.4, f: 10, speed: 0, moving: false, seed: 1900});
  return {set: 'field', scene: (
    <Field target={[3, y, z]} size={8}>
      <Mounted horse={a.chetak_limp} rider={a.pratap} frame={f * 0.3} position={[3, y, z]} ry={0.25} />
      <Army a={a} l={l} />
      <DustClouds f={f} sources={dustRing(16, 1, z + 4, 12, 12, 29, 0.2)} per={3} size={1.5} opacity={0.26} />
    </Field>
  ), pos: v3([8.4, y + 0.8, z + 2.6], [6.9, y + 1.15, z + 2.1], t), look: V(3.1, y + 1.3, z + 0.35), fov: 52, near: 0.1, aperture: 8, exposure: 0.92, tint: [0.92, 0.96, 1.06]};
};
// ---------- Jhala Man ----------
const closing: Make = (a, f, d) => {
  const l: Lists = {}, t = k(f, d), c = f * 0.05;
  formation(a, l, 'raj', {z: 2, rows: 5, cols: 6, dx: 1.5, dz: 1.9, f: 10, speed: 0, riderEvery: 3, seed: 2000});
  for (let n = 0; n < 190; n++) {
    const side = n % 2 ? 1 : -1, u = rnd(n + 51), w = rnd(n + 52);
    const x = side * (16 - c + w * 6 - u * u * 6), z = -12 + u * 30;
    if (n % 4 === 0) rider(a, l, 'mug', n + 2100, x, z, -side * Math.PI / 2, f, 0.7); else foot(l, 'mug', n + 2100, x, z, -side * Math.PI / 2, f * 1.3);
  }
  formation(a, l, 'mug', {z: 20 - c, rows: 5, cols: 13, dx: 1.8, dz: 2, f: 10, speed: 0, seed: 2600});
  return {set: 'field', scene: (
    <Field target={[0, 0, 4]} size={30} far={420}>
      <Army a={a} l={l} />{banners(f, 'raj', -1, 3, 0, 5, 89)}
      <DustClouds f={f} sources={dustRing(40, 0, 3, 40, 34, 31)} per={3} size={1.8} opacity={0.26} />
    </Field>
  ), pos: v3([0.1, 50, -20], [0.1, 41, -11], t), look: V(0, 0, 5), fov: 52, aperture: 1};
};
const takeParasol: Make = (a, f, d) => {
  const y = H(-2, -8), t = k(f, d), l: Lists = {};
  formation(a, l, 'raj', {x: -2, z: -15, rows: 4, cols: 9, dx: 1.9, dz: 2.4, f: 14, speed: 0, seed: 2700});
  const [, sy] = a.horse_jhala.saddle![cyc(f * 0.2, 12)];
  const lift = seg(f, d * 0.2, d * 0.65);
  return {set: 'field', scene: (
    <Field target={[-2, y, -8]} size={8}>
      <Mounted horse={a.horse_jhala} rider={a.jhala} frame={f * 0.2} riderFrame={0} position={[-2, y, -8]} />
      <Parasol position={[-1.55, y + sy + lerp(-0.35, 0.55, lift), -8.1]} tilt={lerp(0.45, -0.04, lift)} />
      <Army a={a} l={l} />{banners(f, 'raj', -17, 5, -2, 14, 97)}
      <DustClouds f={f} sources={dustRing(16, -2, -12, 12, 8, 33)} per={3} size={1.4} opacity={0.3} />
    </Field>
  ), pos: v3([0.1, y + 1.3, -2.3], [-0.5, y + 2.15, -3.7], t), look: V(-1.85, y + 2.45, -8), fov: 48, near: 0.1, aperture: 8};
};
const lastStand: Make = (a, f, d) => {
  const y = H(0, 0), t = k(f, d), l: Lists = {};
  for (let n = 0; n < 70; n++) {
    const ang = rnd(n + 61) * 6.283, r = Math.max(3.4, 9 + rnd(n + 62) * 7 - f * 0.05);
    foot(l, 'mug', n + 2800, Math.sin(ang) * r, Math.cos(ang) * r, ang + Math.PI, f);
  }
  const [, sy] = a.horse_jhala.saddle![cyc(f * 0.3, 12)];
  const orbit = lerp(0.35, 1.75, t);
  return {set: 'field', scene: (
    <Field target={[0, y, 0]} size={13}>
      <Mounted horse={a.horse_jhala} rider={a.jhala} frame={f * 0.3} riderFrame={Math.floor(f / 8) % 2} position={[0, y, 0]} />
      <Parasol position={[0.42, y + sy + 0.45, -0.15]} />
      <Army a={a} l={l} />
      <DustClouds f={f} sources={dustRing(28, 0, 0, 20, 20, 35, 0.3)} per={4} size={1.5} opacity={0.34} />
    </Field>
  ), pos: V(Math.sin(orbit) * 8.2, y + lerp(3.2, 6.6, t), Math.cos(orbit) * 8.2), look: V(0, y + 1.7, 0), fov: 52, aperture: 5, tint: [1.05, 0.95, 0.88]};
};
const rideAway: Make = (a, f, d) => {
  const t = k(f, d), z = -108 - f * 0.19, y = H(1, z);
  return {set: 'field', scene: (
    <Field target={[1, y, z]} size={12} near={50}>
      <Gorge z0={-175} z1={-118} gap={4.5} />
      <Mounted horse={a.chetak_gallop} rider={a.pratap} frame={f * 0.55} position={[1, y, z]} ry={Math.PI} />
      <DustClouds f={f} sources={[[1, y, z + 0.9, -1.5], [1.4, y, z + 2.4, -0.8], [0.5, y, z + 4, -0.4]]} per={6} size={1.3} opacity={0.4} />
    </Field>
  ), pos: V(lerp(-0.6, 0.6, t), H(0, -102) + lerp(1.9, 4.4, t), -102.5), look: V(1, y + 1.6, z), fov: 44, aperture: 4};
};
// ---------- after ----------
const holdField: Make = (a, f, d) => {
  const t = k(f, d), l: Lists = {};
  formation(a, l, 'mug', {x: 0, z: 12, rows: 3, cols: 7, dx: 2.6, dz: 3.4, f: 4, speed: 0, moving: false, seed: 2900});
  return {set: 'field', scene: (
    <Field target={[0, 0, 8]} size={16}>
      <Army a={a} l={l} />
      {([[-1.7, 2.5, 5.4, 'mughal'], [1.5, 4.5, 6.2, 'mughal2'], [-3.4, 9, 5, 'mughal2'], [3.8, 11, 5.4, 'mughal'], [0.2, 16, 6, 'mughal']] as [number, number, number, 'mughal' | 'mughal2'][]).map(([x, z, h, kind], i) => <Banner key={i} f={f} position={[x, H(x, z), z]} kind={kind} h={h} seed={i * 2} />)}
      <PlantedSword position={[0.55, H(0.55, -1.5) - 0.12, -1.5]} rz={0.28} />
      <DustClouds f={f} sources={dustRing(14, 0, 9, 18, 16, 37, 0.2)} per={3} size={2.2} opacity={0.2} />
    </Field>
  ), pos: v3([1.6, H(0, -5) + 0.7, -6.4], [0.9, H(0, -5) + 2.4, -6], t), look: v3([0, H(0, 6) + 1.8, 6], [0, H(0, 6) + 2.6, 6], t), fov: 52, near: 0.1, aperture: 3, exposure: 0.95};
};
const campfire: Make = (a, f, d) => {
  const t = k(f, d), x = -8, z = -84, y = H(-8, -84);
  return {set: 'night', scene: (
    <>
      <fog attach="fog" args={['#0c1530', 24, 150]} />
      <EnvLight top="#101c3c" mid="#1a2444" low="#140e0a" />
      <hemisphereLight args={['#6d86c4', '#1a120c', 0.55]} />
      <directionalLight position={[-20, 30, 40]} intensity={0.9} color="#9fb6ff" />
      <NightSky /><Terrain /><Vegetation />
      <Campfire f={f} position={[x + 0.95, y + 0.05, z + 0.75]} />
      <Model a={a.pratap_stand} frame={Math.floor(f / 40) % 2} position={[x, y, z]} ry={0.62} />
      <Model a={a.bhil1} position={[x - 2.8, H(x - 2.8, z - 3.2), z - 3.2]} ry={-2.2} />
      <Model a={a.chetak_stand} frame={f / 5} position={[x + 0.4, H(x + 0.4, z - 4.2), z - 4.2]} ry={-1.3} />
      {[[3.6, -3, 1.7], [-3.4, 0.4, 0.9], [2.4, -6.5, 2.4]].map(([dx, dz, s], i) => <Boulder key={i} position={[x + dx, H(x + dx, z + dz) + s * 0.4, z + dz]} s={[s, s, s]} ry={i * 2} color="#6a5544" />)}
    </>
  ), pos: v3([x + 2.7, y + 1.0, z + 4.9], [x + 1.15, y + 1.55, z + 3.2], t), look: v3([x + 0.2, y + 1.2, z], [x + 0.05, y + 1.5, z], t), fov: 48, near: 0.1, aperture: 0, exposure: 1.1};
};
const winBack: Make = (a, f, d) => {
  const t = k(f, d), fx = 10, fz = -128, Y = H(10, -128) + 5.6, l: Lists = {};
  formation(a, l, 'raj', {x: fx, z: fz - 4, rows: 4, cols: 9, dx: 1.5, dz: 1.7, f: 6, speed: 0, moving: false, seed: 3000});
  const rise = seg(f, 0, d * 0.75);
  return {set: 'field', scene: (
    <Field target={[fx, Y - 3, fz]} size={16}>
      <Rampart position={[fx, Y, fz]} length={13} ry={Math.PI} />
      {[-3.6, 0, 3.6].map((dx, i) => <Banner key={dx} f={f} position={[fx + dx, Y + 0.6 - (1 - rise) * 2.6, fz]} kind="mewar" h={i === 1 ? 4.6 : 3.4} ry={0.15} seed={i * 4} />)}
      <Army a={a} l={l} />
    </Field>
  ), pos: v3([fx - 4.5, H(10, -141) + 1.2, fz - 15], [fx - 2.6, H(10, -141) + 2.1, fz - 13], t), look: v3([fx, Y - 0.6, fz], [fx, Y + 1.4, fz], t), fov: 52, aperture: 2};
};
const askAkbar: Make = (a, f, d) => {
  const t = k(f, d);
  return {set: 'court', scene: <Court a={a} f={f + 90} />, pos: v3([-0.62, 1.66, 0.82], [-0.3, 1.68, 0.5], t), look: V(0, 1.66, -0.55), fov: 30, near: 0.1, aperture: 13, exposure: 1.16};
};
const whoWon: Make = (a, f, d) => {
  const t = k(f, d), z = -26, y = H(0, z);
  return {set: 'field', scene: (
    <Field target={[0, y, z]} size={8}>
      <PlantedSword position={[0, y - 0.1, z]} />
      <Banner f={f} position={[-1.95, H(-1.95, z + 3), z + 3]} kind="mewar" h={3.5} />
      <Banner f={f} position={[1.95, H(1.95, z + 3), z + 3]} kind="mughal" h={3.5} ry={Math.PI} seed={5} />
      <DustClouds f={f} sources={dustRing(12, 0, z + 7, 10, 8, 39, 0.2)} per={3} size={1.8} opacity={0.24} />
    </Field>
  ), pos: v3([0.6, y + 0.55, z - 3.4], [0.1, y + 1.65, z - 4.3], t), look: v3([0, y + 1.25, z], [0, y + 1.85, z], t), fov: 52, near: 0.1, aperture: 5};
};
const lookout: Make = (a, f, d) => {
  const {x, z} = LOOKOUT, y = H(x, z), t = k(f, d), hero = V(x, y, z), l: Lists = {};
  formation(a, l, 'raj', {x: 6, z: -30, rows: 5, cols: 9, dx: 2, dz: 2.4, f, speed: 0.02, riderEvery: 4, seed: 3100});
  return {set: 'field', scene: (
    <Field target={[x, y, z]} size={11} sun={new THREE.Vector3(0.1, 0.2, 0.97).normalize()} near={60} far={300}>
      <Mounted horse={a.chetak_stand} rider={a.pratap} frame={f / 3} position={[x, y, z]} ry={-1.15} />
      <Army a={a} l={l} />
    </Field>
  ), pos: v3([-2.6, 1.0, -5.6], [1.6, 2.1, -6.6], t).add(hero), look: v3([0, 1.85, 0], [-0.8, 1.6, 2], t).add(hero), fov: 44, aperture: 7, tint: [1.05, 0.97, 0.88]};
};
const panorama: Make = (a, f, d) => {
  const t = k(f, d), l: Lists = {};
  for (let n = 0; n < 150; n++) {
    const side = n % 2 ? 'raj' : 'mug', x = (rnd(n + 81) - 0.5) * 30, z = (rnd(n + 82) - 0.5) * 34 + (side === 'raj' ? -6 : 6);
    const ry = (side === 'raj' ? 0 : Math.PI) + (rnd(n + 84) - 0.5) * 1.2;
    if (n % 5 === 0) rider(a, l, side as 'raj', n + 3200, x, z, ry, f, 0.6); else foot(l, side as 'raj', n + 3200, x, z, ry, f);
  }
  const ang = lerp(0.95, 0.35, t);
  return {set: 'field', scene: (
    <Field target={[0, 0, 0]} size={32} far={460}>
      <Army a={a} l={l} />{banners(f, 'raj', -14, 7, 0, 24, 101)}{banners(f, 'mug', 14, 7, 0, 24, 103)}
      <Elephant a={a} f={f} pos={P(-5, 12)} ry={Math.PI} />
      <DustClouds f={f} sources={dustRing(44, 0, 0, 30, 36, 41)} per={3} size={2} opacity={0.3} />
    </Field>
  ), pos: V(Math.sin(ang) * 44, lerp(13, 24, t), -Math.cos(ang) * 44), look: V(0, 1, 2), fov: 52, aperture: 2};
};
const finale: Make = (a, f, d) => {
  const t = k(f, d);
  return {set: 'ember', flat: true, scene: (
    <>
      <EmberSky sunY={4.2} />
      <mesh position={[0, -3.2, 0]} scale={[8, 3.2, 3]}><sphereGeometry args={[1, 40, 24]} /><meshBasicMaterial color="#0d0503" /></mesh>
      <FlatMounted horse={a.chetak_rear} rider={a.pratap_spear} frame={f * 0.22} position={[-0.1, -0.08, 0]} ry={1.35} />
      {Array.from({length: 46}).map((_, i) => { const p = (rnd(i + 90) + f * 0.004) % 1; return <mesh key={i} position={[(rnd(i + 91) - 0.5) * 9 + Math.sin(f * 0.03 + i) * 0.2, p * 7 - 0.4, 1 + rnd(i + 92) * 2]}><sphereGeometry args={[0.018, 5, 4]} /><meshBasicMaterial color={[1.5, 0.9, 0.3] as any} /></mesh>; })}
    </>
  ), pos: v3([0.3, 1.0, 12.2], [-0.2, 1.3, 10.4], t), look: v3([0, 2.2, 0], [0, 2.0, 0], t), fov: 48, aperture: 0};
};

export type Cut = {at: number; make: Make | 'spreadMap' | 'returnMap'; fade?: 'dip' | 'flash'};
// Start time (s) of every shot, taken from the voiceover word timestamps.
export const CUTS: Cut[] = [
  {at: 0, make: hookFace}, {at: 1.75, make: twoArmies},
  {at: 3.65, make: akbarRise, fade: 'dip'}, {at: 5.0, make: 'spreadMap'}, {at: 6.62, make: rajas},
  {at: 9.45, make: refuse, fade: 'dip'}, {at: 11.25, make: refuseClose},
  {at: 13.2, make: pass, fade: 'dip'}, {at: 16.5, make: manSingh}, {at: 19.2, make: column}, {at: 21.42, make: bhils}, {at: 24.05, make: hakim},
  {at: 26.6, make: charge, fade: 'flash'}, {at: 28.55, make: scatter},
  {at: 30.45, make: swordUp}, {at: 33.4, make: bahlol}, {at: 35.75, make: strike, fade: 'flash'}, {at: 37.45, make: halves},
  {at: 38.7, make: leap, fade: 'flash'}, {at: 41.4, make: lance}, {at: 43.55, make: duck}, {at: 45.0, make: limp},
  {at: 47.0, make: closing, fade: 'dip'}, {at: 48.6, make: takeParasol}, {at: 51.0, make: lastStand}, {at: 52.65, make: rideAway},
  {at: 55.1, make: holdField, fade: 'dip'}, {at: 57.55, make: campfire}, {at: 60.5, make: winBack, fade: 'dip'}, {at: 61.95, make: 'returnMap'},
  {at: 63.45, make: askAkbar}, {at: 65.45, make: whoWon},
  {at: 67.75, make: lookout, fade: 'dip'}, {at: 70.75, make: panorama}, {at: 74.3, make: finale, fade: 'flash'},
];
export const DURATION = 79.2;

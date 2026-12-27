import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Assets} from '../haldighati/assets';
import {Court} from '../haldighati/court';
import {DustClouds, EnvLight, Sky, Sun, SUN, Terrain, Vegetation, Banner} from '../haldighati/env';
import {Model, Mounted} from '../haldighati/models';
import {Army, banners, Elephant, Field, foot, formation, Lists, local, rider, Shot, V} from '../haldighati/shots';
import {clamp, height, lerp, LOOKOUT, rnd, seg, v3} from '../haldighati/util';
import {Arrows, Boulder, Campfire, Gorge, NightSky, Parasol, PlantedSword, Rampart} from './extras';
import {EmberSky, FlatMounted} from './silhouette';
import {Burst, CutInTwo, fallT, Pool, Spear, Spray, Trail, TrunkBlade, Vec} from './combat';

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

// camera jolt that dies away, t frames after an impact
const shake = (t: number, amp = 0.12) => (t < 0 || t > 24 ? V(0, 0, 0) : V(Math.sin(t * 2.9), Math.sin(t * 4.1 + 1), Math.sin(t * 3.3 + 2)).multiplyScalar(amp * Math.exp(-t / 7)));
// foot soldier who is struck at frame `hit`: knocked back off his feet and stays down
const struck = (l: Lists, side: 'raj' | 'mug', n: number, x: number, z: number, ry: number, f: number, hit: number, move = 1.4) => {
  const before = l[`${side}foot${Math.floor(rnd(n * 7 + (side === 'raj' ? 1 : 2)) * 6)}`]?.length ?? 0;
  foot(l, side, n, x, z, ry, Math.min(f, hit) * move);
  if (f <= hit) return;
  const list = l[`${side}foot${Math.floor(rnd(n * 7 + (side === 'raj' ? 1 : 2)) * 6)}`], it = list[before];
  const k = Math.min(1, (f - hit) / 17), back = 1.7 * (0.6 + rnd(n + 71) * 0.8) * (1 - (1 - k) * (1 - k));
  it.x -= Math.sin(it.ry) * back; it.z -= Math.cos(it.ry) * back;
  it.y = height(it.x, it.z) + Math.sin(Math.PI * k) * (0.35 + rnd(n + 72) * 0.5) + 0.18 * k;
  it.rx = -1.5 * k * k; it.rz = (rnd(n + 73) - 0.5) * 0.8 * k; it.frame = rnd(n + 9) * 8;
};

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
  const l: Lists = {}; const fx: React.ReactNode[] = [];
  const lanes = [-5.6, -3.7, -1.9, 0, 1.9, 3.8, 5.7];
  const start = lanes.map((_, j) => -6.5 + rnd(j + 41) * 3.5);
  const V_ = 0.2;
  lanes.forEach((x, j) => rider(a, l, 'raj', j + 700, x, start[j] + f * V_, (rnd(j + 43) - 0.5) * 0.15, f, 0.95));
  for (let j = 0; j < 9; j++) rider(a, l, 'raj', j + 730, (j - 4) * 1.7, -13 + rnd(j + 45) * 3 + f * V_, 0, f, 0.95);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) {
    const n = 600 + r * 20 + c, x = (c - 4.5) * 1.35 + (rnd(n + 31) - 0.5) * 0.6, z = 1.5 + r * 1.9 + (rnd(n + 32) - 0.5) * 0.7;
    const j = lanes.reduce((best, lx, i) => (Math.abs(lx - x) < Math.abs(lanes[best] - x) ? i : best), 0);
    const hit = (z - 1.2 - start[j]) / V_ + rnd(n + 33) * 5;
    struck(l, 'mug', n, x, z, Math.PI, f, hit, 0.3);
    if (r < 3 && c % 2 === 0) {
      const p = P(x, z, 1.35);
      fx.push(<Burst key={n} t={(f - hit) / 30} at={[p.x, p.y, p.z - 0.3]} seed={n} n={9} size={0.55} color={[3.2, 2.3, 1.2]} />);
      fx.push(<Spray key={'b' + n} t={(f - hit) / 30} a={[p.x, p.y + 0.1, p.z]} b={[p.x, p.y - 0.3, p.z]} ground={H(x, z)} n={34} speed={1.8} up={2.2} seed={n} />);
    }
  }
  const t = k(f, d);
  return {set: 'field', scene: (
    <Field target={[0, 0, 4]} size={18}>
      <Army a={a} l={l} />{banners(f, 'mug', 17, 5, 0, 16, 67)}{fx}
      <DustClouds f={f} sources={dustRing(30, 0, Math.min(6, -5 + f * V_), 15, 7, 19, 1.2)} per={4} size={1.4} opacity={0.3} />
    </Field>
  ), pos: v3([10.5, 6.2, -2.5], [7.6, 4.4, -0.5], t).add(shake(f - 30, 0.18)), look: v3([0, 0.9, 1.8], [-0.4, 0.9, 4.2], t), fov: 52, aperture: 2};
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
// ---------- the cleave ----------
const BZ = -6, HIT = 18;
const melee = (a: Assets, f: number, l: Lists) => {
  formation(a, l, 'mug', {x: 6, z: BZ - 13, rows: 4, cols: 5, dx: 1.8, dz: 2.2, f, speed: 0.04, riderEvery: 4, seed: 1730});
  formation(a, l, 'raj', {x: -7, z: BZ - 17, rows: 4, cols: 5, dx: 1.8, dz: 2.2, f, speed: 0.05, riderEvery: 4, seed: 1760});
  for (let n = 0; n < 7; n++) {
    const x = (n < 4 ? -1 : 1) * (4.6 + rnd(n + 91) * 3), z = BZ - 2 - rnd(n + 92) * 8;
    struck(l, 'mug', 1780 + n, x, z, -0.4 + rnd(n) * 0.8, f, 12 + n * 9, 0.2);
    foot(l, 'raj', 1790 + n, x + 0.2, z + 1.3, Math.PI, f);
  }
};
const bahlol: Make = (a, f, d) => {
  const y = H(0, BZ), l: Lists = {}, t = k(f, d);
  const bz = BZ - 1.26 - (d - f) * 0.085;
  const cz = BZ + 2.42 + (d - f) * 0.075;
  melee(a, f, l);
  formation(a, l, 'mug', {z: bz - 9, rows: 3, cols: 9, dx: 1.9, dz: 2.4, f, speed: 0.08, riderEvery: 3, seed: 1830});
  return {set: 'field', scene: (
    <Field target={[0, y, BZ]} size={10}>
      <Mounted horse={a.horse_bahlol} rider={a.bahlol} frame={f * 0.55} position={[0, H(0, bz), bz]} />
      <Mounted horse={a.chetak_gallop} rider={a.pratap_cleave} frame={f * 0.5} riderFrame={0} position={[-1.25, H(-1.25, cz), cz]} ry={Math.PI} />
      <Army a={a} l={l} />{banners(f, 'mug', BZ - 14, 5, 0, 14, 79)}
      <DustClouds f={f} sources={[[0, y, bz - 1.3, 1.5], [-1.25, y, cz + 1.3, -1.5], ...dustRing(18, 0, BZ - 12, 15, 8, 23)]} per={4} size={1.2} opacity={0.32} />
    </Field>
  ), pos: v3([2.5, y + 1.6, BZ + 7.2], [3.1, y + 2.1, BZ + 7.6], t), look: v3([0, y + 1.7, BZ - 3], [-0.3, y + 1.85, BZ - 0.6], t), fov: 40, near: 0.1, aperture: 7};
};
// T = frames since the blade lands. One picture across both shots, so the fall carries over the cut.
const cleave = (a: Assets, f: number, T: number) => {
  const y = H(0, BZ), l: Lists = {};
  const bz = BZ + Math.min(0, T * 0.07);
  const cz = BZ - 0.1 - T * 0.15;
  const g = fallT(T);
  const bounce = T > 52 ? 0.09 * Math.abs(Math.sin((T - 52) * 0.33)) * Math.exp(-(T - 52) / 9) : 0;
  const angle = 1.42 * g - bounce;
  const slide = 0.08 * clamp((T - 1) / 8) + 0.22 * g;
  const horseFrame = Math.floor((HIT + T) * 0.55);
  melee(a, f, l);
  return (
    <Field target={[0, y, BZ]} size={9}>
      {T < 0
        ? <Mounted horse={a.horse_bahlol} rider={a.bahlol} frame={(HIT + T) * 0.55} position={[0, H(0, bz), bz]} />
        : <CutInTwo horse={a.horse_bahlol} rider={a.bahlol} frame={Math.floor(HIT * 0.55)} position={[0, y, BZ]} ry={0} angle={angle} slide={slide} />}
      <Mounted horse={a.chetak_gallop} rider={a.pratap_cleave} frame={horseFrame} riderFrame={T < -6 ? 0 : T < 0 ? 1 : 2} position={[-1.25, H(-1.25, cz), cz]} ry={Math.PI} />
      <Trail pts={[[-1.05, y + 3.55, BZ], [-0.2, y + 3.35, BZ + 0.2], [0.12, y + 2.5, BZ + 0.45], [0.16, y + 1.6, BZ + 0.75], [-0.05, y + 0.7, BZ + 1.0]]} head={(T + 5) / 7} fade={T < 3 ? 1 : 1 - (T - 3) / 8} width={0.3} />
      <Burst t={T / 30} at={[0, y + 2.45, BZ + 0.35]} n={10} size={0.55} color={[4, 2.6, 1.2]} seed={7} />
      {T >= 0 && T < 34 && <DustClouds f={T * 0.8 + 6} sources={[[0, y + 1.9, BZ + 0.2, 0.1], [0, y + 1.2, BZ - 0.1, 0.1], [0, y + 0.6, BZ + 0.4, 0.1]]} per={4} size={0.7} color="#7d0906" opacity={0.75 * clamp(1 - T / 34)} />}
      <Spray t={T / 30} a={[0, y + 2.6, BZ + 0.2]} b={[0, y + 0.9, BZ - 0.3]} ground={y} n={520} speed={3.0} up={3.4} seed={3} />
      <Spray t={(T - 9) / 30} a={[0, y + 1.5, BZ + 0.5]} b={[0, y + 0.9, BZ - 0.6]} ground={y} n={220} speed={2.2} up={1.6} seed={811} />
      <Pool x={0} y={y} z={BZ} r={clamp((T - 6) / 40) * 0.95} seed={5} />
      <Pool x={1.15} y={H(1.15, BZ)} z={BZ - 0.3} r={clamp((T - 26) / 44) * 0.8} seed={17} />
      <Pool x={-1.15} y={H(-1.15, BZ)} z={BZ + 0.4} r={clamp((T - 30) / 44) * 0.75} seed={29} />
      <Army a={a} l={l} />{banners(f, 'mug', BZ - 14, 5, 0, 14, 79)}
      <DustClouds f={f} sources={[[-1.25, y, cz + 1.2, -1.2], ...dustRing(18, 0, BZ - 12, 15, 8, 23)]} per={4} size={1.2} opacity={0.3} />
      {T > 46 && <DustClouds f={T * 1.6} sources={[[-2.2, y - 0.2, BZ, 0.3], [2.2, y - 0.2, BZ, 0.3], [2.0, y - 0.2, BZ + 0.9, 0.2], [-2.0, y - 0.2, BZ - 0.9, 0.2]]} per={5} size={0.95} opacity={0.34 * clamp((T - 46) / 6) * (1 - clamp((T - 64) / 24))} />}
    </Field>
  );
};
const strike: Make = (a, f, d) => {
  const y = H(0, BZ), T = f - HIT, t = k(f, d);
  return {set: 'field', scene: cleave(a, f + 80, T), pos: v3([2.8, y + 2.2, BZ + 6.6], [2.1, y + 2.6, BZ + 5.8], t).add(shake(T, 0.16)), look: V(-0.1, y + 1.65 - 0.4 * fallT(T), BZ), fov: 45, near: 0.1, aperture: 6};
};
const halves: Make = (a, f, d) => {
  const y = H(0, BZ), T = 51 - HIT + f, t = k(f, d);
  return {set: 'field', scene: cleave(a, f + 131, T), pos: v3([2.4, y + 3.0, BZ + 8.4], [1.0, y + 4.2, BZ + 7.6], t).add(shake(T - 52, 0.1)), look: v3([0, y + 0.8, BZ], [0, y + 0.15, BZ], t), fov: 52, near: 0.1, aperture: 5};
};
// ---------- Chetak and the elephant ----------
const EZ = 6, ES = 0.85;
// Chetak leaps: k 0 = on the ground short of the elephant, 1 = front hooves planted on its head.
const leapScene = (a: Assets, f: number, kk: number, riderAsset: string, riderFrame: number, duckK = 0, extra?: React.ReactNode) => {
  const y = H(0, EZ), l: Lists = {};
  formation(a, l, 'mug', {x: -10, z: EZ + 9, rows: 6, cols: 6, dx: 1.8, dz: 2.6, f: 20, speed: 0, moving: false, seed: 1800});
  const i = cyc(f * 0.15, 12), sad = a.elephant.saddle![i][1], ms = a.mansingh.pelvis!, mh = a.mahout.pelvis!;
  const cx = lerp(4.9, 1.38, kk), lift = 1.18 * kk + Math.sin(Math.PI * kk) * 0.45, pitch = lerp(-0.05, 0.27, kk);
  const hi = cyc(f * 0.25, 10), [, sy, sz, sp] = a.chetak_rear.saddle![hi], pel = a[riderAsset].pelvis!;
  return (
    <Field target={[1, y, EZ]} size={10}>
      <group position={[0, y, EZ]} rotation={[0, Math.PI / 2, 0]} scale={ES}>
        <Model a={a.elephant} frame={i} />
        <group position={[0, sad + 0.27 - duckK * 0.1, -0.32]} rotation={[duckK * 0.4, 0, -duckK * 0.45]}><Model a={a.mansingh} position={[0, -ms[1], -ms[2]]} /></group>
        <Model a={a.mahout} position={[0, sad + 0.08 - mh[1], 0.82 - mh[2]]} />
      </group>
      <group position={[cx, y + lift, EZ + 0.15]} rotation={[0, -Math.PI / 2, 0]}>
        <group position={[0, 0, -0.25]} rotation={[-pitch, 0, 0]}>
          <group position={[0, 0, 0.25]}>
            <Model a={a.chetak_rear} frame={hi} />
            <group position={[0, sy - 0.02, sz]} rotation={[(sp * Math.PI) / 360 + pitch + 0.16, 0, 0]}><Model a={a[riderAsset]} frame={riderFrame} position={[0, -pel[1] + 0.09, -pel[2]]} /></group>
          </group>
        </group>
      </group>
      <Army a={a} l={l} />{banners(f, 'mug', EZ - 12, 5, -3, 18, 83)}
      <DustClouds f={f} sources={dustRing(22, 2, EZ - 1, 9, 5, 25)} per={4} size={1.3} opacity={0.34} />
      {extra}
    </Field>
  );
};
const leap: Make = (a, f, d) => {
  const t = k(f, d), y = H(0, EZ), land = Math.round(d * 0.5), kk = seg(f, 2, land);
  const fx = (
    <>
      <Burst t={(f - land) / 30} at={[1.15, y + 2.5, EZ + 0.45]} n={12} color={[2.2, 1.7, 1.1]} size={0.9} seed={11} />
      <DustClouds f={(f - land) * 3} sources={f >= land ? [[1.3, y + 1.7, EZ + 0.6, 0.2]] : []} per={5} size={0.5} opacity={0.4 * (1 - clamp((f - land) / 30))} />
    </>
  );
  return {set: 'field', scene: leapScene(a, f, kk, 'pratap_spear', 0, 0, fx), pos: v3([6.4, y + 1.0, EZ + 10.0], [4.6, y + 2.1, EZ + 8.2], t).add(shake(f - land, 0.18)), look: V(1.35, y + 2.45, EZ), fov: 50, aperture: 4};
};
const HAND = (y: number): THREE.Vector3 => V(1.35, y + 4.05, EZ + 0.4);
const lance: Make = (a, f, d) => {
  const t = k(f, d), y = H(0, EZ), rel = Math.round(d * 0.4);
  const from = HAND(y), to = V(-0.15, y + 3.55, EZ - 0.05);
  const p = clamp((f - rel) / (d - rel)) * 0.62;
  const at = from.clone().lerp(to, p), dir = to.clone().sub(from);
  const thrown = f >= rel;
  return {set: 'field', scene: leapScene(a, f, 1, thrown ? 'pratap_throw' : 'pratap_spear', thrown ? 0 : f >= rel - 5 ? 1 : 0, seg(f, d * 0.75, d), thrown ? <Spear at={at} dir={dir} /> : null),
    pos: v3([3.9, y + 4.1, EZ + 8.0], [3.0, y + 4.0, EZ + 7.0], t).add(shake(f - rel, 0.08)), look: V(1.05, y + 3.15, EZ), fov: 54, near: 0.1, aperture: 6};
};
const duck: Make = (a, f, d) => {
  const y = H(0, 22), t = k(f, d), epos = V(0, y, 22);
  const i = cyc(f * 0.35, 12), sad = a.elephant.saddle![i][1], ms = a.mansingh.pelvis!, mh = a.mahout.pelvis!;
  const arrive = Math.round(d * 0.34);
  const dk = seg(f, d * 0.08, arrive - 2);
  const fly = lin(f, arrive);
  const quiver = f > arrive ? Math.sin((f - arrive) * 2.4) * 0.07 * Math.exp(-(f - arrive) / 8) : 0;
  const tip = local(epos, Math.PI, [0.18, 3.95 + (sad - 2.84), -0.95]);
  const start = local(epos, Math.PI, [4.5, 4.6, 2.8]);
  const dir = tip.clone().sub(start).normalize();
  const sp = start.clone().lerp(tip, fly).add(V(0, quiver, quiver));
  return {set: 'field', scene: (
    <Field target={[0, y, 22]} size={9}>
      <group position={epos} rotation={[0, Math.PI, 0]}>
        <Model a={a.elephant} frame={i} />
        <group position={[0, sad + 0.27 - dk * 0.1, -0.32 + dk * 0.05]} rotation={[dk * 0.4, 0, -dk * 0.5]}><Model a={a.mansingh} position={[0, -ms[1], -ms[2]]} /></group>
        <Model a={a.mahout} position={[0, sad + 0.08 - mh[1], 0.82 - mh[2]]} />
      </group>
      <Spear at={sp} dir={dir.clone().add(V(0, quiver, 0))} />
      <Burst t={(f - arrive) / 30} at={[tip.x, tip.y, tip.z]} n={34} color={[2.2, 1.3, 0.55]} size={1.3} seed={23} life={0.55} />
      <DustClouds f={f} sources={dustRing(14, 0, 22, 12, 8, 27)} per={3} size={1.5} opacity={0.3} />
    </Field>
  ), pos: local(epos, Math.PI, [3.5, 4.7, 3.4]).lerp(local(epos, Math.PI, [2.6, 4.4, 2.5]), t).add(shake(f - arrive, 0.14)), look: local(epos, Math.PI, [0, 3.55, -0.4]), fov: 50, near: 0.1, aperture: 8};
};
// The blade tied to the elephant's trunk catches Chetak's hind leg: close on the leg, then wider as he limps off.
const limp: Make = (a, f, d) => {
  const HITL = 13, CUT = 27, T = f - HITL, l: Lists = {};
  const gone = Math.max(0, T - 8) * 0.022, z = 2 + Math.min(f, HITL) * 0.012 + gone, y = H(3, z);
  const stumble = T > 0 && T < 20 ? Math.sin((Math.PI * T) / 20) : 0;
  const leg: [number, number, number] = [2.84, H(2.84, 1.45) + 0.62, 1.45];
  const ex = 0.38, ez = 2.12, ey = H(2.5, ez);
  const grip = V(ex + 2.12, ey + 0.62, ez);
  const swing = seg(f, HITL - 7, HITL + 4);
  const dir = V(0.15, 0.98, -0.12).lerp(V(0.5, -0.3, -0.82), swing).normalize();
  formation(a, l, 'mug', {x: -2, z: 22, rows: 3, cols: 10, dx: 1.8, dz: 2.4, f: 10, speed: 0, moving: false, seed: 1900});
  const close = f < CUT, t = k(f - (close ? 0 : CUT), close ? CUT : d - CUT);
  const cam = close
    ? {pos: v3([6.9, y + 0.85, 1.55], [6.1, y + 0.8, 1.5], t).add(shake(T, 0.09)), look: V(2.75, y + 0.85, 1.6), fov: 38, aperture: 7}
    : {pos: v3([8.8, y + 1.3, 5.2], [8.0, y + 1.5, 4.6], t), look: V(2.8, y + 1.15, 1.85 + gone * 0.5), fov: 50, aperture: 6};
  return {set: 'field', scene: (
    <Field target={[3, y, z]} size={8}>
      <group position={[3, y - stumble * 0.16, z]} rotation={[0, 0.25, 0]}>
        <group rotation={[-stumble * 0.13, 0, stumble * 0.1]}>
          {T < 6
            ? <Mounted horse={a.chetak_walk} rider={a.pratap} frame={f * 0.6} position={[0, 0, 0]} />
            : <Mounted horse={a.chetak_limp} rider={a.pratap} frame={(f - HITL) * 0.34} position={[0, 0, 0]} />}
        </group>
      </group>
      <Elephant a={a} f={swing * 9} pos={V(ex, ey, ez)} ry={Math.PI / 2} />
      <TrunkBlade at={grip} dir={dir} />
      <Trail pts={[[2.75, leg[1] + 1.35, 1.95], [3.0, leg[1] + 0.85, 1.3], [3.05, leg[1] + 0.2, 1.15], [2.95, leg[1] - 0.3, 1.2]]} head={(T + 5) / 8} fade={T < 2 ? 0.95 : 0.95 - (T - 2) / 9} width={0.2} />
      <Burst t={T / 30} at={leg} n={10} color={[3.4, 2.0, 1.0]} size={0.5} seed={31} core={false} />
      <Spray t={T / 30} a={leg} b={[leg[0], leg[1] - 0.18, leg[2]]} ground={H(3, 1.45)} n={260} speed={1.5} up={2.0} size={0.6} seed={57} />
      {T >= 0 && T < 20 && <DustClouds f={T * 1.1 + 5} sources={[[leg[0] + 0.1, leg[1] - 0.2, leg[2], 0.1]]} per={5} size={0.34} color="#7d0906" opacity={0.7 * (1 - T / 20)} />}
      {[10, 17, 24, 31, 38].map((s0, n) => { const zz = z - 0.7; return <Spray key={s0} t={(T - s0) / 30} a={[2.86, y + 0.55, zz]} b={[2.86, y + 0.45, zz]} ground={H(2.86, zz)} n={9} speed={0.25} up={0.2} size={0.9} seed={900 + n * 13} />; })}
      <Pool x={2.86} y={H(2.86, 1.6)} z={1.6} r={clamp((T - 5) / 34) * 0.42} seed={41} />
      <Army a={a} l={l} />
      <DustClouds f={f} sources={dustRing(16, 1, z + 4, 12, 12, 29, 0.2)} per={3} size={1.5} opacity={close ? 0.14 : 0.24} />
    </Field>
  ), ...cam, near: 0.1, exposure: 0.95, tint: [0.92, 0.96, 1.06]};
};
// ---------- Jhala Man ----------
const closing: Make = (a, f, d) => {
  const l: Lists = {}, t = k(f, d), c = f * 0.05;
  formation(a, l, 'raj', {z: 2, rows: 4, cols: 6, dx: 1.5, dz: 1.9, f: 10, speed: 0, riderEvery: 3, seed: 2000});
  for (let n = 0; n < 16; n++) struck(l, 'raj', 2050 + n, (rnd(n + 55) - 0.5) * 12, 3 + rnd(n + 56) * 3, (rnd(n + 57) - 0.5) * 2, f, 4 + n * 2.6, 0.3);
  for (let n = 0; n < 190; n++) {
    const side = n % 2 ? 1 : -1, u = rnd(n + 51), w = rnd(n + 52);
    const x = side * (16 - c + w * 6 - u * u * 6), z = -12 + u * 30;
    if (n % 4 === 0) rider(a, l, 'mug', n + 2100, x, z, -side * Math.PI / 2, f, 0.7); else foot(l, 'mug', n + 2100, x, z, -side * Math.PI / 2, f * 1.3);
  }
  formation(a, l, 'mug', {z: 20 - c, rows: 5, cols: 13, dx: 1.8, dz: 2, f: 10, speed: 0, seed: 2600});
  return {set: 'field', scene: (
    <Field target={[0, 0, 4]} size={30} far={420}>
      <Army a={a} l={l} />{banners(f, 'raj', -1, 3, 0, 5, 89)}
      <Arrows f={f} from={[-13, 3, 14]} to={[0, 1, 1]} n={40} start={-20} />
      <Arrows f={f} from={[14, 3, -8]} to={[1, 1, -2]} n={40} start={-8} />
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
  const fi = cyc(f * 0.3, 12);
  const [, sy, sz, pitch] = a.horse_jhala.saddle![fi];
  const pel = a.jhala.pelvis!;
  const ARROW = 9, BLOW = 21;
  const jolt = [ARROW, ARROW + 4, BLOW].reduce((v, h) => v + (f >= h ? Math.exp(-(f - h) / 3.5) : 0), 0);
  const sway = seg(f, BLOW + 1, BLOW + 12), drop = clamp((f - BLOW - 7) / 16) ** 2;
  const rx0 = -lerp(0, 0.55, clamp(jolt)) * 0.5, rz = sway * 0.55 + drop * 1.0;
  const orbit = lerp(0.3, 0.85, t);
  // Mughal rider cutting in from Jhala's left
  const after = Math.max(0, f - BLOW - 2);
  const ex = lerp(6.5, 1.45, seg(f, 4, BLOW + 2)) + after * 0.07, ez = lerp(-4.5, -0.5, seg(f, 4, BLOW + 2)) - after * 0.14;
  const arrow = (key: number, at: Vec, dir: Vec, born: number) => {
    const fly = clamp((f - born + 5) / 5);
    if (f < born - 5) return null;
    const dv = V(...dir).normalize(), pos = V(...at).addScaledVector(dv, (1 - fly) * 5);
    return (
      <group key={key} position={pos} quaternion={new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dv)}>
        <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.016, 0.016, 0.72, 5]} /><meshStandardMaterial color="#5a3a1e" /></mesh>
        <mesh position={[0, 0.66, 0]}><boxGeometry args={[0.11, 0.16, 0.008]} /><meshStandardMaterial color="#efe3c6" /></mesh>
      </group>
    );
  };
  return {set: 'field', scene: (
    <Field target={[0, y, 0]} size={11}>
      <group position={[0, y, 0]}>
        <Model a={a.horse_jhala} frame={fi} />
        <group position={[-drop * 1.6, lerp(sy - 0.02, 0.42, drop), sz + drop * 0.55]} rotation={[(pitch * Math.PI) / 360 + rx0, 0, rz]}>
          <Model a={a.jhala} frame={f > BLOW ? 1 : 0} position={[0, -pel[1] + 0.09, -pel[2]]} />
          {arrow(1, [0.08, 0.52, 0.16], [0.35, 0.25, 1], ARROW)}
          {arrow(2, [-0.1, 0.4, 0.15], [-0.45, 0.35, 0.9], ARROW + 4)}
          {arrow(3, [0.05, 0.55, -0.14], [0.2, 0.3, -1], ARROW + 9)}
        </group>
      </group>
      <group rotation={[0, 0, 0]}><Parasol position={[0.42 + drop * 1.1, y + lerp(sy + 0.45, -0.55, clamp((f - BLOW - 4) / 20) ** 2), -0.15]} tilt={-clamp((f - BLOW - 2) / 20) * 1.35} /></group>
      <Mounted horse={a.mughorse0} rider={a.mugrider0} frame={f * 0.7} position={[ex, H(ex, ez), ez]} ry={-0.95} />
      <Trail pts={[[1.3, y + 3.3, -0.35], [0.7, y + 3.0, 0.15], [0.1, y + 2.5, 0.35], [-0.5, y + 1.9, 0.4]]} head={(f - BLOW + 5) / 7} fade={f < BLOW + 2 ? 1 : 1 - (f - BLOW - 2) / 8} width={0.24} />
      <Burst t={(f - BLOW) / 30} at={[0.05, y + 2.35, 0.25]} n={10} size={0.6} color={[3.2, 2.3, 1.2]} seed={61} />
      <Spray t={(f - ARROW) / 30} a={[0.1, y + 2.2, 0.2]} b={[-0.1, y + 2.05, 0.2]} ground={y} n={50} speed={1} up={1.2} seed={71} />
      <Spray t={(f - BLOW) / 30} a={[0.15, y + 2.45, 0.2]} b={[-0.2, y + 1.9, 0.2]} ground={y} n={200} speed={2} up={2} seed={83} />
      <Pool x={-1.6} y={H(-1.6, 0.55)} z={0.55} r={clamp((f - BLOW - 22) / 30) * 0.6} seed={53} />
      <Army a={a} l={l} />
      <DustClouds f={f} sources={dustRing(24, 0, 0, 18, 18, 35, 0.3)} per={4} size={1.4} opacity={0.3} />
    </Field>
  ), pos: V(Math.sin(orbit) * 6.8, y + lerp(2.4, 3.2, t), Math.cos(orbit) * 6.8).add(shake(f - BLOW, 0.14)), look: V(-drop * 0.75, y + 1.85 - drop * 0.8, 0), fov: 47, aperture: 5, tint: [1.05, 0.95, 0.88]};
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
  {at: 30.45, make: swordUp}, {at: 33.4, make: bahlol}, {at: 35.75, make: strike}, {at: 37.45, make: halves},
  {at: 38.7, make: leap, fade: 'flash'}, {at: 41.4, make: lance}, {at: 43.55, make: duck}, {at: 45.0, make: limp},
  {at: 47.0, make: closing, fade: 'dip'}, {at: 48.6, make: takeParasol}, {at: 51.0, make: lastStand}, {at: 52.65, make: rideAway},
  {at: 55.1, make: holdField, fade: 'dip'}, {at: 57.55, make: campfire}, {at: 60.5, make: winBack, fade: 'dip'}, {at: 61.95, make: 'returnMap'},
  {at: 63.45, make: askAkbar}, {at: 65.45, make: whoWon},
  {at: 67.75, make: lookout, fade: 'dip'}, {at: 70.75, make: panorama}, {at: 74.3, make: finale, fade: 'flash'},
];
export const DURATION = 79.2;

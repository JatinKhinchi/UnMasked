import React from 'react';
import * as THREE from 'three';
import {Assets} from './assets';
import {Court} from './court';
import {Banner, DustClouds, EnvLight, Sky, Sun, SUN, Terrain, Vegetation} from './env';
import {Crowd, Inst, Model, Mounted} from './models';
import {height, lerp, LOOKOUT, rnd, seg, v3} from './util';

export type Shot = {set: string; scene: React.ReactNode; pos: THREE.Vector3; look: THREE.Vector3; fov: number; near?: number; focus?: number; aperture: number; exposure?: number; tint?: [number, number, number]};
export type Lists = Record<string, Inst[]>;
export const push = (l: Lists, k: string, i: Inst) => (l[k] ??= []).push(i);
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const local = (p: THREE.Vector3, ry: number, o: number[]) => V(o[0], o[1], o[2]).applyAxisAngle(V(0, 1, 0), ry).add(p);

export type Side = 'raj' | 'mug';
export const foot = (l: Lists, side: Side, n: number, x: number, z: number, ry: number, f: number, moving = true) => {
  const k = Math.floor(rnd(n * 7 + (side === 'raj' ? 1 : 2)) * 6);
  push(l, `${side}foot${k}`, {x, y: height(x, z) - 0.02, z, ry: ry + (rnd(n) - 0.5) * 0.25, s: 0.95 + rnd(n + 5) * 0.1, frame: (moving ? f * 0.25 : 1) + rnd(n + 9) * 8});
};
export const rider = (a: Assets, l: Lists, side: Side, n: number, x: number, z: number, ry: number, f: number, rate = 0.6) => {
  const h = Math.floor(rnd(n * 3 + 1) * 3), r = Math.floor(rnd(n * 5 + 2) * 3);
  const horse = a[`${side}horse${h}`];
  const frame = Math.floor(f * rate + rnd(n + 3) * 12) % 12;
  const s = 0.94 + rnd(n + 8) * 0.08, y = height(x, z) - 0.02;
  push(l, `${side}horse${h}`, {x, y, z, ry, s, frame});
  const [, sy, sz] = horse.saddle![frame];
  const pel = a[`${side}rider${r}`].pelvis!;
  const off = (sz - pel[2]) * s;
  push(l, `${side}rider${r}`, {x: x + Math.sin(ry) * off, y: y + (sy + 0.07 - pel[1]) * s, z: z + Math.cos(ry) * off, ry, s, frame: 0});
};
// Block formation: infantry with riders mixed through it.
export const formation = (a: Assets, l: Lists, side: Side, o: {x?: number; z: number; rows: number; cols: number; dx?: number; dz?: number; f: number; speed?: number; seed?: number; riderEvery?: number; moving?: boolean}) => {
  const dir = side === 'raj' ? 1 : -1, ry = side === 'raj' ? 0 : Math.PI;
  for (let r = 0; r < o.rows; r++) for (let c = 0; c < o.cols; c++) {
    const n = (o.seed ?? 0) + r * 100 + c;
    const x = (o.x ?? 0) + (c - (o.cols - 1) / 2) * (o.dx ?? 1.7) + (rnd(n + 11) - 0.5) * 0.8;
    const z = o.z - dir * r * (o.dz ?? 2) + (rnd(n + 12) - 0.5) * 0.9 + dir * o.f * (o.speed ?? 0.045);
    if (o.riderEvery && (r * 3 + c) % o.riderEvery === 0) rider(a, l, side, n, x, z, ry, o.f, (o.speed ?? 0.045) > 0.08 ? 0.75 : 0.35);
    else foot(l, side, n, x, z, ry, o.f, o.moving ?? true);
  }
};
export const Army: React.FC<{a: Assets; l: Lists}> = ({a, l}) => (
  <>{Object.keys(a).filter(k => /^(raj|mug)(foot|rider|horse)/.test(k)).map(k => <Crowd key={k} a={a[k]} list={l[k] ?? []} />)}</>
);
export const banners = (f: number, side: Side, z: number, n: number, x0 = 0, spread = 26, seed = 0) =>
  Array.from({length: n}).map((_, i) => {
    const x = x0 + (i / Math.max(1, n - 1) - 0.5) * spread + (rnd(i + seed) - 0.5) * 2, zz = z + (rnd(i + seed + 4) - 0.5) * 6;
    return <Banner key={`${side}${seed}${i}`} f={f} position={[x, height(x, zz), zz]} kind={side === 'raj' ? 'mewar' : i % 2 ? 'mughal' : 'mughal2'} ry={-0.25 + rnd(i) * 0.5} h={3.6 + rnd(i + 2) * 1.6} seed={i * 2} />;
  });

export const Field: React.FC<{target: [number, number, number]; size?: number; sun?: THREE.Vector3; children: React.ReactNode; near?: number; far?: number}> = ({target, size = 30, sun = SUN, children, near = 70, far = 330}) => (
  <>
    <fog attach="fog" args={['#dca56a', near, far]} />
    <EnvLight top="#51688f" mid="#eab37a" low="#7a5230" />
    <hemisphereLight args={['#bcd0f0', '#8a5a2c', 0.85]} />
    <Sun target={target} size={size} dir={sun} />
    <Sky sunDir={sun} />
    <Terrain />
    <Vegetation />
    {children}
  </>
);

export const Elephant: React.FC<{a: Assets; f: number; pos: THREE.Vector3; ry: number}> = ({a, f, pos, ry}) => {
  const i = Math.floor(f * 0.35) % 12;
  const y = a.elephant.saddle![i][1];
  const ms = a.mansingh.pelvis!, mh = a.mahout.pelvis!;
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      <Model a={a.elephant} frame={i} />
      <Model a={a.mansingh} frame={Math.floor(f / 18)} position={[0, y + 0.27 - ms[1], -0.32 - ms[2]]} />
      <Model a={a.mahout} position={[0, y + 0.08 - mh[1], 0.82 - mh[2]]} />
    </group>
  );
};

const court = (a: Assets, f: number): Shot => {
  const t = seg(f, 6, 118);
  return {
    set: 'court', scene: <Court a={a} f={f} />,
    pos: v3([0.9, 2.5, 8.6], [-0.22, 1.62, 0.95], t), look: v3([0, 1.35, -0.8], [0.0, 1.57, -0.5], t),
    fov: lerp(40, 30, t), near: 0.1, aperture: lerp(4, 11, t), exposure: 1.12,
  };
};

const pratapShot = (a: Assets, f: number): Shot => {
  const l: Lists = {};
  const z = -34 + (f - 120) * 0.19, x = 0;
  const hero = V(x, height(x, z), z);
  const i = f % 16;
  const [, sy, sz] = a.chetak_gallop.saddle![i];
  const face = V(x, hero.y + sy + 0.76, z + sz + 0.19);
  formation(a, l, 'raj', {z: -52, rows: 8, cols: 14, dx: 2.1, dz: 2.5, f: f - 120, speed: 0.11, riderEvery: 4});
  const dust = [[x, hero.y, z - 0.7, 1.6], [x - 0.3, hero.y, z + 0.3, 1.2], ...Array.from({length: 22}).map((_, k) => [-16 + rnd(k) * 32, 0, -56 - rnd(k + 2) * 14, 1])];
  const scene = (
    <Field target={[x, 0, f < 216 ? z : z - 10]} size={f < 165 || f >= 216 ? 34 : 9}>
      <Mounted horse={a.chetak_gallop} rider={a.pratap} frame={i} riderFrame={0} position={[x, hero.y, z]} />
      <Army a={a} l={l} />
      {banners(f, 'raj', z - 15, 9, 0, 24)}
      <DustClouds f={f} sources={dust} per={f >= 195 && f < 216 ? 2 : 5} size={1.1} opacity={0.34} />
    </Field>
  );
  const base = {set: 'field', scene};
  if (f < 165) {
    const t = seg(f, 120, 165);
    return {...base, pos: v3([-24, 17, z + 30], [-8, 3.6, z + 11], t), look: v3([4, 4, z - 16], [0, 2, z], t), fov: 40, aperture: 2.5};
  }
  if (f < 195) {
    const t = seg(f, 165, 195);
    return {...base, pos: v3([-5.2, 1.5, z + 3.6], [-3.4, 1.85, z + 2.9], t).add(V(0, hero.y, 0)), look: V(x, hero.y + 1.65, z + 0.2), fov: 36, aperture: 9};
  }
  if (f < 216) {
    const t = seg(f, 195, 216);
    return {...base, pos: face.clone().add(v3([-1.15, 0.04, 1.35], [-0.78, 0.01, 1.2], t)), look: face, fov: 29, near: 0.1, aperture: 13, exposure: 1.02};
  }
  const t = seg(f, 216, 240);
  return {...base, pos: v3([-3.2, 3.2, z + 6.5], [-6, 8.5, z + 14], t).add(V(0, hero.y, 0)), look: V(0, 1.4, z - 9), fov: 42, aperture: 4};
};

const mughalShot = (a: Assets, f: number): Shot => {
  const l: Lists = {};
  const g = f - 240;
  const ez = 46 - g * 0.035;
  formation(a, l, 'mug', {z: 30, rows: 7, cols: 16, dx: 1.8, dz: 2.1, f: g, riderEvery: 5, seed: 40});
  formation(a, l, 'mug', {x: -11, z: 47, rows: 14, cols: 7, dx: 1.8, dz: 2.3, f: g, riderEvery: 4, seed: 4000});
  formation(a, l, 'mug', {x: 11, z: 47, rows: 14, cols: 7, dx: 1.8, dz: 2.3, f: g, riderEvery: 4, seed: 7000});
  const epos = V(0, height(0, ez), ez);
  const dust = Array.from({length: 70}).map((_, k) => [(rnd(k) - 0.5) * 34, 0, 32 + rnd(k + 1) * 46, -1]);
  const scene = (
    <Field target={[0, 0, f < 306 ? 46 : ez]} size={f < 306 ? 36 : 12}>
      <Elephant a={a} f={f} pos={epos} ry={Math.PI} />
      {[[-17, 62], [16, 70]].map(([x, z], k) => <Model key={k} a={a.elephant_far} frame={f * 0.3 + k * 3} position={[x, height(x, z), z - g * 0.035]} ry={Math.PI} />)}
      <Army a={a} l={l} />
      {banners(f, 'mug', 38, 8, 0, 30, 3)}
      {banners(f, 'mug', 58, 9, 0, 34, 19)}
      <DustClouds f={f} sources={dust} per={3} size={2} opacity={0.3} />
    </Field>
  );
  if (f < 306) {
    const t = seg(f, 240, 306);
    return {set: 'field', scene, pos: v3([-34, 34, -8], [-15, 17, 16], t), look: v3([0, 0, 54], [0, 2, 47], t), fov: 38, aperture: 2.5};
  }
  const t = seg(f, 306, 360);
  return {set: 'field', scene, pos: local(epos, Math.PI, [7.6, 3.0, 4.4]).lerp(local(epos, Math.PI, [4.3, 3.8, 1.3]), t), look: v3([0, 2.5, 0.3], [0, 3.3, -0.15], t).applyAxisAngle(V(0, 1, 0), Math.PI).add(epos), fov: 36, near: 0.1, aperture: 9};
};

const battleShot = (a: Assets, f: number): Shot => {
  const l: Lists = {};
  const g = f - 360;
  if (f < 455) {
    const adv = Math.min(g, 95);
    formation(a, l, 'raj', {z: -13, rows: 8, cols: 13, dx: 2, dz: 2.3, f: adv, speed: 0.1, riderEvery: 3, seed: 100});
    formation(a, l, 'mug', {z: 13, rows: 8, cols: 13, dx: 2, dz: 2.3, f: adv, speed: 0.1, riderEvery: 3, seed: 600});
    for (let k = 0; k < 4; k++) rider(a, l, 'raj', 900 + k, [4.6, 1.4, 6.8, 3.0][k], -19 + [3, -2, 0, -6][k] + g * 0.19, 0, f, 0.95);
  } else {
    // the lines have met: mixed groups, no contact choreography
    for (let n = 0; n < 230; n++) {
      const side: Side = rnd(n + 71) < 0.5 ? 'raj' : 'mug';
      const x = (rnd(n + 72) - 0.5) * 36, z = (rnd(n + 73) - 0.5) * 30 + (side === 'raj' ? -4 : 4) + (side === 'raj' ? 1 : -1) * (f - 455) * 0.025;
      const ry = (side === 'raj' ? 0 : Math.PI) + (rnd(n + 74) - 0.5) * 1.6;
      if (n % 4 === 0) rider(a, l, side, n, x, z, ry, f, 0.7); else foot(l, side, n, x, z, ry, f);
    }
  }
  const dust = Array.from({length: f < 405 ? 46 : f < 455 ? 30 : 80}).map((_, k) => [(rnd(k + 40) - 0.5) * 30, 0, (rnd(k + 41) - 0.5) * (f < 405 ? 26 : 30), k % 2 ? 1 : -1]);
  const lead = -19 + g * 0.19;
  const scene = (
    <Field target={[0, 0, f >= 405 && f < 455 ? lead + 3 : 0]} size={f >= 405 && f < 455 ? 14 : 30}>
      <Army a={a} l={l} />
      {banners(f, 'raj', f < 455 ? -18 : -9, 8, 0, 26, 5)}
      {banners(f, 'mug', f < 455 ? 18 : 9, 8, 0, 26, 8)}
      <Model a={a.elephant_far} frame={f * 0.3} position={[-8, height(-8, 27), 27]} ry={Math.PI} />
      <DustClouds f={f} sources={dust} per={4} size={f < 405 ? 1.9 : 1.6} opacity={f < 455 ? 0.34 : 0.42} />
    </Field>
  );
  if (f < 405) {
    const t = seg(f, 360, 405);
    return {set: 'field', scene, pos: v3([-37, 13, -6], [-26, 6.5, 2], t), look: v3([0, 0.5, 0], [0, 1.6, 0], t), fov: 34, aperture: 3};
  }
  if (f < 455) {
    const t = seg(f, 405, 455);
    return {set: 'field', scene, pos: V(lerp(9, 7.6, t), lerp(1.5, 2.3, t), lead - lerp(3.5, 1.0, t)), look: V(2.6, 1.7, lead + 4), fov: 46, near: 0.15, aperture: 7};
  }
  const t = seg(f, 455, 510);
  const ang = lerp(-2.3, -1.55, t), r = lerp(27, 35, t);
  return {set: 'field', scene, pos: V(Math.sin(ang) * r, lerp(8, 17, t), Math.cos(ang) * r), look: V(0, 0.8, 0), fov: 40, aperture: 3.5};
};

const legacyShot = (a: Assets, f: number): Shot => {
  const l: Lists = {};
  const g = f - 510;
  formation(a, l, 'raj', {x: -3, z: -14, rows: 9, cols: 12, dx: 2, dz: 2.4, f: g, speed: 0.02, riderEvery: 4, seed: 100});
  formation(a, l, 'mug', {x: -2, z: 46, rows: 9, cols: 15, dx: 2, dz: 2.4, f: g, speed: 0.02, riderEvery: 4, seed: 600});
  const {x, z} = LOOKOUT;
  const y = height(x, z);
  const hero = V(x, y, z);
  const t = seg(f, 512, 598);
  const scene = (
    <Field target={[x, y, z]} size={t < 0.45 ? 9 : 40} sun={new THREE.Vector3(0.1, 0.2, 0.97).normalize()} near={60} far={300}>
      <Mounted horse={a.chetak_stand} rider={a.pratap} frame={f / 3} riderFrame={0} position={[x, y, z]} ry={-1.15} />
      <Army a={a} l={l} />
      {banners(f, 'raj', -18, 6, -4, 20, 31)}
      {banners(f, 'mug', 44, 8, -2, 30, 37)}
      <Model a={a.elephant_far} frame={f * 0.1} position={[-6, height(-6, 52), 52]} ry={Math.PI} />
      <DustClouds f={f} sources={Array.from({length: 30}).map((_, k) => [(rnd(k + 90) - 0.5) * 36, 0, -20 + rnd(k + 91) * 70, 0.3])} per={3} size={2.6} opacity={0.2} />
    </Field>
  );
  return {set: 'field', scene, pos: v3([-1.6, 1.35, -5.0], [-6, 5.2, -19], t).add(hero), look: v3([0, 1.75, 0], [-4.5, 1.2, 7], t).add(hero), fov: lerp(34, 42, t), aperture: lerp(9, 3, t), exposure: 1.05, tint: [1.04, 0.98, 0.9]};
};

export const shotAt = (f: number, a: Assets): Shot =>
  f < 120 ? court(a, f) : f < 240 ? pratapShot(a, f) : f < 360 ? mughalShot(a, f) : f < 510 ? battleShot(a, f) : legacyShot(a, f);

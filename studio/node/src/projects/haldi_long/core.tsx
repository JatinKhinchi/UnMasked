// The shot kit of the long film: lazy model loading, cameras and actors. Every shot builds on these.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {Asset, Assets} from '../haldighati/assets';
import {Crowd, Inst, Model, Mounted} from '../haldighati/models';
import {Shot} from '../haldighati/shots';
import {clamp, lerp, rnd, seg} from '../haldighati/util';

export type P3 = [number, number, number];
export type S = Shot & {flat?: boolean; layer?: React.ReactNode; fade?: 'dip' | 'flash' | 'none'};
export type C = {a: Assets; f: number; d: number; t: number; u: number; s: number};
export type Cut = [number, (c: C) => S]; // [sentence id + fraction, shot]
export type Env = {key: string; h: (x: number, z: number) => number; node: (kids: React.ReactNode) => React.ReactNode; exposure?: number; tint?: [number, number, number]};
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- models, loaded only when a shot asks for them ----------------
const cache: Record<string, Asset> = {};
const pending: Record<string, Promise<void>> = {};
const STUB: Asset = {parts: [], frames: 1, saddle: Array.from({length: 64}, () => [0, 1.5, 0, 0]), pelvis: [0, 0.9, 0]};
export const BASE = ['mahout', 'elephant', 'elephant_far', ...[0, 1, 2, 3, 4, 5].flatMap(i => [`rajfoot${i}`, `mugfoot${i}`]), ...[0, 1, 2].flatMap(i => [`rajrider${i}`, `mugrider${i}`, `rajhorse${i}`, `mughorse${i}`])];
const load = async (name: string) => {
  const meta = await (await fetch(staticFile(`haldighati/${name}.json`))).json();
  const buf = await (await fetch(staticFile(`haldighati/${name}.bin`))).arrayBuffer();
  const parts = meta.parts.map((p: any) => {
    const index = new THREE.BufferAttribute(new Uint32Array(buf, p.idx, p.ni), 1);
    const color = new THREE.BufferAttribute(new Float32Array(buf, p.col, p.nv * 3), 3);
    return {metal: p.metal, geoms: p.pos.map((off: number) => {
      const g = new THREE.BufferGeometry();
      g.setIndex(index); g.setAttribute('color', color);
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf, off, p.nv * 3), 3));
      g.computeVertexNormals(); g.computeBoundingSphere();
      return g;
    })};
  });
  cache[name] = {parts, frames: meta.frames, saddle: meta.saddle, pelvis: meta.pelvis};
};
export const useLazy = () => {
  const [, setTick] = useState(0);
  const handle = useRef<number | null>(null);
  const missing = new Set<string>();
  for (const n of BASE) if (!cache[n]) missing.add(n);
  const a = new Proxy({} as Assets, {get: (_, n: string) => cache[n] ?? (missing.add(n), STUB)});
  const request = () => {
    if (!missing.size) return;
    handle.current ??= delayRender('load meshes', {timeoutInMilliseconds: 280000});
    Promise.all([...missing].map(n => (pending[n] ??= load(n)))).then(() => setTick(t => t + 1));
  };
  const Done: React.FC = () => {
    useLayoutEffect(() => { if (handle.current !== null) { continueRender(handle.current); handle.current = null; } });
    return null;
  };
  return {a, missing, request, Done};
};
// a layout effect, so the render is held back in the same commit that found a model missing (never a black frame)
export const Loader: React.FC<{request: () => void}> = ({request}) => { useLayoutEffect(request); return null; };

// ---------------- camera ----------------
export type CamOpts = {from: P3; to?: P3; at: P3; at2?: P3; fov?: number; fov2?: number; ap?: number; focus?: number; exp?: number; tint?: [number, number, number]; lin?: boolean; shake?: [number, number]; near?: number; fade?: 'dip' | 'flash' | 'none'; layer?: React.ReactNode};
const jolt = (t: number, amp: number) => (t < 0 || t > 24 ? V(0, 0, 0) : V(Math.sin(t * 2.9), Math.sin(t * 4.1 + 1), Math.sin(t * 3.3 + 2)).multiplyScalar(amp * Math.exp(-t / 7)));
// Camera heights are measured from the ground under them.
export const shot = (c: C, env: Env, o: CamOpts, kids: React.ReactNode): S => {
  const k = o.lin ? c.u : c.t;
  const at = (p: P3, q: P3 = p) => { const x = lerp(p[0], q[0], k), z = lerp(p[2], q[2], k); return V(x, env.h(x, z) + lerp(p[1], q[1], k), z); };
  const pos = at(o.from, o.to), look = at(o.at, o.at2);
  if (o.shake) { const j = jolt(c.f - o.shake[0], o.shake[1]); pos.add(j); look.add(j); }
  return {set: env.key, scene: env.node(kids), pos, look, fov: lerp(o.fov ?? 40, o.fov2 ?? o.fov ?? 40, k), near: o.near ?? 0.1, aperture: o.ap ?? 4, focus: o.focus,
    exposure: (o.exp ?? 1) * (env.exposure ?? 1.08), tint: o.tint ?? env.tint, fade: o.fade, layer: o.layer};
};

// ---------------- actors ----------------
const wrap = (n: number, len: number) => ((Math.floor(n) % len) + len) % len;
type ActOpts = {y?: number; s?: number; frame?: number; rx?: number; rz?: number; idle?: number};
// One person or prop-like model standing on the ground. A little breathing sway keeps still poses alive.
export const man = (c: C, env: Env, name: string, x: number, z: number, ry = 0, o: ActOpts = {}) => {
  const a = c.a[name];
  const phase = c.f * 0.055 + x * 1.7 + z * 2.3;
  const sway = o.idle ?? 1;
  return (
    <group key={`${name}:${x}:${z}`} position={[x, env.h(x, z) + (o.y ?? 0), z]} rotation={[o.rx ?? 0, ry + Math.sin(phase * 0.6) * 0.025 * sway, o.rz ?? 0, 'YXZ']} scale={(o.s ?? 1) * (1 + Math.sin(phase) * 0.0035 * sway)}>
      <Model a={a} frame={o.frame ?? 0} />
    </group>
  );
};
// Walks (or runs) from one point to another between two moments of the shot (0..1), facing the way it goes.
export const walk = (c: C, env: Env, name: string, from: [number, number], to: [number, number], o: {t0?: number; t1?: number; y?: number; s?: number; stride?: number; still?: string; face?: number} = {}) => {
  const k = clamp((c.u - (o.t0 ?? 0)) / ((o.t1 ?? 1) - (o.t0 ?? 0)));
  const dx = to[0] - from[0], dz = to[1] - from[1], dist = Math.hypot(dx, dz);
  const x = from[0] + dx * k, z = from[1] + dz * k;
  const arrived = k >= 1 && o.still;
  const a = c.a[arrived ? o.still! : name];
  const frame = k <= 0 || k >= 1 ? 2 : (dist * k) / (o.stride ?? 1.35) * 8;
  return (
    <group key={`${name}:${from}`} position={[x, env.h(x, z) + (o.y ?? 0), z]} rotation={[0, arrived && o.face !== undefined ? o.face : Math.atan2(dx, dz), 0]} scale={o.s ?? 1}>
      <Model a={a} frame={arrived ? 0 : frame} />
    </group>
  );
};
export const faceTo = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);

// Horse and rider at a spot; rate = gait frames per video frame.
export const mounted = (c: C, env: Env, horse: string, rider: string, x: number, z: number, ry = 0, o: {rate?: number; y?: number; s?: number; riderFrame?: number; phase?: number} = {}) => (
  <Mounted key={`${horse}:${rider}:${x}:${z}`} horse={c.a[horse]} rider={c.a[rider]} frame={c.f * (o.rate ?? 0.25) + (o.phase ?? 0)} riderFrame={o.riderFrame ?? 0} position={[x, env.h(x, z) + (o.y ?? 0), z]} ry={ry} scale={o.s} />
);
// Horse travelling: from -> to over the shot.
export const ride = (c: C, env: Env, horse: string, rider: string, from: [number, number], to: [number, number], o: {rate?: number; s?: number; t0?: number; t1?: number; phase?: number} = {}) => {
  const k = clamp((c.u - (o.t0 ?? 0)) / ((o.t1 ?? 1) - (o.t0 ?? 0)));
  const x = lerp(from[0], to[0], k), z = lerp(from[1], to[1], k);
  return mounted(c, env, horse, rider, x, z, Math.atan2(to[0] - from[0], to[1] - from[1]), {rate: k >= 1 ? 0.04 : o.rate ?? 0.55, s: o.s, phase: o.phase});
};

export type Side = 'raj' | 'mug';
type Block = {side: Side; x?: number; z: number; rows: number; cols: number; dx?: number; dz?: number; ry?: number; speed?: number; riders?: number; seed?: number; far?: boolean; start?: number};
// A body of soldiers (foot, with a rider every `riders` places) facing ry and advancing `speed` metres per frame.
export const Troops: React.FC<{c: C; env: Env; blocks: Block[]}> = ({c, env, blocks}) => {
  const l: Record<string, Inst[]> = {};
  const put = (k: string, i: Inst) => (l[k] ??= []).push(i);
  for (const b of blocks) {
    const ry = b.ry ?? (b.side === 'raj' ? 0 : Math.PI);
    const fwd = [Math.sin(ry), Math.cos(ry)], right = [Math.cos(ry), -Math.sin(ry)];
    const go = (b.speed ?? 0) * Math.max(0, c.f - (b.start ?? 0));
    for (let r = 0; r < b.rows; r++) for (let k = 0; k < b.cols; k++) {
      const n = (b.seed ?? 1) * 1000 + r * 37 + k;
      const u = (k - (b.cols - 1) / 2) * (b.dx ?? 1.5) + (rnd(n) - 0.5) * 0.5, v = -r * (b.dz ?? 1.8) + (rnd(n + 1) - 0.5) * 0.6 + go;
      const x = (b.x ?? 0) + right[0] * u + fwd[0] * v, z = b.z + right[1] * u + fwd[1] * v;
      const y = env.h(x, z) - 0.02;
      if (b.riders && (r * b.cols + k) % b.riders === 1) {
        const hi = Math.floor(rnd(n * 3 + 1) * 3), ri = Math.floor(rnd(n * 5 + 2) * 3);
        const horse = c.a[`${b.side}horse${hi}`], man_ = c.a[`${b.side}rider${ri}`];
        const frame = Math.floor((b.speed ? c.f * 0.55 : c.f * 0.04) + rnd(n + 3) * 12) % 12;
        const s = 0.94 + rnd(n + 8) * 0.08;
        put(`${b.side}horse${hi}`, {x, y, z, ry, s, frame});
        const [, sy, sz] = horse.saddle![frame % horse.saddle!.length];
        const off = (sz - man_.pelvis![2]) * s;
        put(`${b.side}rider${ri}`, {x: x + fwd[0] * off, y: y + (sy + 0.07 - man_.pelvis![1]) * s, z: z + fwd[1] * off, ry, s, frame: 0});
      } else {
        const i = Math.floor(rnd(n * 7 + (b.side === 'raj' ? 1 : 2)) * 6);
        put(`${b.side}foot${i}`, {x, y, z, ry: ry + (rnd(n) - 0.5) * 0.25, s: 0.95 + rnd(n + 5) * 0.1, frame: (b.speed ? c.f * 0.3 : 2) + rnd(n + 9) * 8 * (b.speed ? 1 : 0.1)});
      }
    }
  }
  return <>{Object.entries(l).map(([k, list]) => <Crowd key={`${k}-${list.length}`} a={c.a[k]} list={list} />)}</>;
};
export const troops = (c: C, env: Env, ...blocks: Block[]) => <Troops key={blocks.map(b => b.seed ?? 1).join('.')} c={c} env={env} blocks={blocks} />;

// Foot soldiers struck down at frame `hit` + their own delay: thrown back, they stay on the ground.
export const Falling: React.FC<{c: C; env: Env; list: {side: Side; x: number; z: number; ry: number; hit: number; seed: number; move?: number}[]}> = ({c, env, list}) => {
  const l: Record<string, Inst[]> = {};
  for (const m of list) {
    const n = m.seed, i = Math.floor(rnd(n * 7 + (m.side === 'raj' ? 1 : 2)) * 6);
    const go = (m.move ?? 0.02) * Math.min(c.f, m.hit);
    let x = m.x + Math.sin(m.ry) * go, z = m.z + Math.cos(m.ry) * go;
    const k = clamp((c.f - m.hit) / 17), back = 1.7 * (0.6 + rnd(n + 71) * 0.8) * (1 - (1 - k) * (1 - k));
    x -= Math.sin(m.ry) * back; z -= Math.cos(m.ry) * back;
    (l[`${m.side}foot${i}`] ??= []).push({x, z, y: env.h(x, z) - 0.02 + Math.sin(Math.PI * k) * (0.35 + rnd(n + 72) * 0.5) + 0.18 * k, ry: m.ry, s: 0.96 + rnd(n + 5) * 0.09,
      rx: -1.5 * k * k, rz: (rnd(n + 73) - 0.5) * 0.8 * k, frame: c.f < m.hit && (m.move ?? 0.02) > 0 ? c.f * 0.3 + rnd(n) * 8 : rnd(n + 9) * 8});
  }
  return <>{Object.entries(l).map(([k, v]) => <Crowd key={`${k}-${v.length}`} a={c.a[k]} list={v} />)}</>;
};

// A war elephant with whoever rides it. riders: [model, height on the howdah floor, forward offset]
export const tusker = (c: C, env: Env, x: number, z: number, ry: number, o: {model?: string; rate?: number; howdah?: string; mahout?: string | null; y?: number; s?: number; rx?: number; rz?: number; key?: string} = {}) => {
  const e = c.a[o.model ?? 'elephant'];
  const i = wrap(c.f * (o.rate ?? 0.3), e.frames);
  const sy = e.saddle![i % e.saddle!.length][1];
  const seat = (name: string, up: number, fwd: number) => { const p = c.a[name].pelvis!; return <Model a={c.a[name]} frame={0} position={[0, sy + up - p[1], fwd - p[2]]} />; };
  return (
    <group key={o.key ?? `ele:${o.model}:${x}:${z}`} position={[x, env.h(x, z) + (o.y ?? 0), z]} rotation={[o.rx ?? 0, ry, o.rz ?? 0, 'YXZ']} scale={o.s}>
      <Model a={e} frame={i} />
      {o.howdah && seat(o.howdah, 0.27, -0.32)}
      {o.mahout !== null && seat(o.mahout ?? 'mahout', 0.08, 0.82)}
    </group>
  );
};
export {seg, lerp, clamp, rnd, Model};
export {DustClouds} from '../haldighati/env';

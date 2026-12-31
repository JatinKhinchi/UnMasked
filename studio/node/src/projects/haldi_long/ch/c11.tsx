// Chapter 11: the false drums, Jhala Man's parasol and Chetak's last leap (sentences 235-260)
import React from 'react';
import * as K from './kit';
import * as H from './h';
import {heightOf} from '../envs';
const {shot, man, walk, mounted, ride, troops, field, hall, mapShot, faceTo, rnd, seg, clamp, lerp} = K;
const PI = Math.PI;
const SEPIA: [number, number, number] = [1.14, 0.94, 0.72];

const arena = (c: K.C, seed: number, sky: 'gold' | 'hot' | 'dusk' | 'smoke' | 'overcast' | 'dawn' = 'dusk', clear = 16) =>
  field({sky, land: 'flat', seed, ground: 'earth', veg: 'sparse', clear});
// horse, rider and a royal parasol over him, travelling from a to b
const royal = (c: K.C, E: K.Env, horse: string, rider: string, a: [number, number], b: [number, number], o: {rate?: number; t0?: number; t1?: number; tilt?: number} = {}) => {
  const k = clamp((c.u - (o.t0 ?? 0)) / ((o.t1 ?? 1) - (o.t0 ?? 0)));
  const x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k), ry = Math.atan2(b[0] - a[0], b[1] - a[1]);
  return (
    <group key={`royal:${rider}:${a}`}>
      {mounted(c, E, horse, rider, x, z, ry, {rate: k >= 1 ? 0.04 : o.rate ?? 0.6})}
      <K.Parasol p={[x - Math.sin(ry) * 0.45, E.h(x, z) + 1.5 + Math.sin(c.f * 0.5) * 0.04, z - Math.cos(ry) * 0.45]} pole={2.3} tilt={o.tilt ?? 0} />
    </group>
  );
};

// The place of Chetak's leap, seen in four shots. Riders and camera are placed by the level of the lips,
// so that a camera held out over the chasm does not fall into it.
const chetakGorge = (c: K.C): K.Env => {
  const E = field({sky: 'gold', land: 'gorge', seed: 336, ground: 'earth', veg: 'scrub', f: c.f, clear: 5});
  const lip = heightOf('flat', 336);
  return {...E, h: (x: number, z: number) => lip(x, z) * 0.6};
};

export const c11: K.Cut[] = [
  [235, c => { const E = field({sky: 'smoke', land: 'valley', seed: 310, ground: 'earth', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [-2.0, 1.4, 4.0], to: [-1.1, 1.8, 3.2], at: [0, 2.0, 0], fov: 40, ap: 5}, <>
      {mounted(c, E, 'mughorse2', 'mihtar__ride', 0, 0, -0.35, {rate: 0.03})}{man(c, E, 'sipahi__stand', 9, -9, 0)}
      {troops(c, E, {side: 'mug', x: 3, z: -7, rows: 3, cols: 8, ry: 0, seed: 3100})}<K.Flag f={c.f} kind="mughal" p={[-2.4, E.h(-2.4, -1.4), -1.4]} h={3.8} /></>); }],
  [236, c => { const E = field({sky: 'dusk', land: 'river', seed: 311, ground: 'earth', veg: 'scrub', f: c.f, clear: 8});
    const beat = Math.floor(c.f / 6) % 2;
    return shot(c, E, {from: [-6.0, 2.2, -5.4], to: [-3.4, 1.9, -4.4], at: [0.4, 1.0, 0.6], fov: 46, ap: 3, shake: [1, 0.02]}, <>
      {[-2.2, 0, 2.2].map((x, i) => <React.Fragment key={x}>{man(c, E, (beat + i) % 2 ? 'mughal__drum0' : 'mughal__drum1', x, -0.6, 0, {idle: 0})}<K.Nagada p={[x, E.h(x, 0.1) + 0.05, 0.1]} s={0.8} hit={(c.f + i * 4) % 12} /></React.Fragment>)}
      {man(c, E, 'mihtar__point', 3.9, -0.2, -1.3)}<K.Flag f={c.f} kind="mughal" p={[-4, E.h(-4, -1), -1]} h={4.2} /></>); }],
  [236.55, c => { const E = arena(c, 312, 'smoke', 12);
    return shot(c, E, {from: [3.4, 1.0, 5.0], to: [2.0, 1.3, 4.2], at: [-0.2, 1.9, -0.6], fov: 48, ap: 3, shake: [3, 0.05]}, <>
      {['mughal__raise', 'mughal2__raise', 'mughal__point', 'ghazi__raise', 'mughal2__raise'].map((n, i) => <React.Fragment key={i}>{man(c, E, n, -3.0 + i * 1.45, -(i % 2) * 0.9, (i - 2) * -0.12, {y: Math.abs(Math.sin(c.f * 0.22 + i * 1.3)) * 0.1})}</React.Fragment>)}
      <K.Flag f={c.f} kind="mughal2" p={[0.4, E.h(0.4, -2.4) + Math.abs(Math.sin(c.f * 0.2)) * 0.25, -2.4]} h={4.6} s={1.4} />
      {troops(c, E, {side: 'mug', x: 0, z: -5, rows: 3, cols: 10, ry: 0, seed: 3120})}</>); }],
  [237, c => { const E = field({sky: 'hot', land: 'hills', seed: 620, ground: 'turmeric', veg: 'sparse', clear: 16});
    const z = c.u < 0.38 ? lerp(9, 1.6, c.u / 0.38) : c.u < 0.62 ? 1.6 : lerp(1.6, 9.5, (c.u - 0.62) / 0.38);
    const turn = seg(c.u, 0.4, 0.6), moving = c.u < 0.36 || c.u > 0.64;
    return shot(c, E, {from: [5.2, 1.3, -3.6], to: [3.4, 2.0, -2.6], at: [0, 1.9, 4], fov: 46, ap: 3}, <>
      {[[-2.1, 0.8], [0.1, 0], [2.3, 1.5]].map(([x, dz], i) => <React.Fragment key={i}>{mounted(c, E, `mughorse${i}`, `mugrider${i}`, x, z + dz, Math.PI * (1 - turn), {rate: moving ? 0.6 : 0.08, phase: i * 4})}</React.Fragment>)}
      {man(c, E, 'mughal__raise', -4.0, 4.5, 0.4, {y: Math.abs(Math.sin(c.f * 0.25)) * 0.12 * turn})}{man(c, E, 'mughal2__raise', 4.4, 5.5, -0.4, {y: Math.abs(Math.sin(c.f * 0.25 + 2)) * 0.12 * turn})}
      {troops(c, E, {side: 'mug', x: 0, z: 17, rows: 3, cols: 9, ry: Math.PI, seed: 6200})}
      <K.Flag f={c.f} kind="mughal" p={[-2.8, E.h(-2.8, 9), 9]} h={5} s={1.4} />
      <K.DustClouds f={c.f} sources={[[0, 0, z + 1], [-2, 0, z + 2], [2, 0, z + 2]]} per={7} size={1.3} opacity={0.45} /></>); }],
  [238, c => { const E = arena(c, 313, 'smoke', 24);
    const turn = seg(c.u, 0.25, 0.5), back = seg(c.u, 0.45, 1) * 5;
    return shot(c, E, {from: [6.4, 2.4, -1.0], to: [5.6, 2.2, -2.4], at: [0, 1.2, 2], fov: 46, ap: 3}, <>
      {['mughal__guard', 'mughal2__guard', 'mughal__raise', 'mughal2__stand', 'mughal__slash0', 'mughal2__raise'].map((n, i) => { const x = -1.6 + (i % 3) * 1.6, z = 1.4 + Math.floor(i / 3) * 1.7 - back; return <React.Fragment key={i}>{man(c, E, n, x, z, turn * PI, {idle: 1})}</React.Fragment>; })}
      {troops(c, E, {side: 'mug', x: 0, z: 9, rows: 5, cols: 8, ry: PI, speed: 0.04, start: 45, riders: 4, seed: 3130})}
      <K.DustClouds f={c.f} sources={[[0, 0, 4], [-2, 0, 7]]} per={8} size={1.7} opacity={0.4} /></>); }],
  [239, c => { const E = arena(c, 314, 'overcast', 10);
    return shot(c, E, {from: [1.8, 1.6, 3.0], to: [0.6, 1.6, 2.7], at: [-0.1, 1.45, -0.3], fov: 40, ap: 6}, <>
      {man(c, E, 'krishnadas__think', -0.8, 0, 0.55)}{man(c, E, 'netsi__sad', 0.45, -0.7, -0.1)}{man(c, E, 'jhala__think', 1.5, 0.1, -0.7)}{man(c, E, 'sipahi__sad', -1.9, -1.9, 0.5)}
      <K.Flag f={c.f} p={[2.4, E.h(2.4, -2.4), -2.4]} h={3.6} fallen={0.12} /></>); }],
  [240, c => { const E = arena(c, 315, 'dusk', 16);
    return shot(c, E, {from: [-2.6, 1.5, 3.2], to: [-1.6, 1.2, 2.5], at: [0, 1.0, 0], fov: 42, ap: 5}, <>
      {man(c, E, 'pratap__kneel', 0, 0, -0.2)}<K.Sword p={[0.55, E.h(0.55, 0.35) + 0.02, 0.35]} />
      <K.Pool x={0.15} y={E.h(0.15, 0.4)} z={0.4} r={0.2 + c.u * 0.12} seed={496} />
      {H.lying(c, E, 'sipahi2__stand', -2.4, -2.0, 1.2)}{H.lying(c, E, 'netsi__stand', 2.2, -2.6, -0.8)}{man(c, E, 'sipahi__mourn', 1.9, -1.4, -0.6)}
      {troops(c, E, {side: 'raj', x: -1, z: -6, rows: 2, cols: 7, dx: 2.2, seed: 3150})}</>); }],
  [241, c => { const E = field({sky: 'smoke', land: 'flat', seed: 316, ground: 'sand', veg: 'none', clear: 60});
    return shot(c, E, {from: [1.6, 2.4, -4.0], to: [1.0, 2.6, -3.2], at: [0, 2.6, 40], fov: 36, ap: 3, exp: 0.94}, <>
      {man(c, E, 'krishnadas__behind', -0.7, 0, 0)}{man(c, E, 'jhala__behind', 0.9, -0.3, 0)}
      {troops(c, E, {side: 'mug', x: -12, z: 58 - c.u * 8, rows: 5, cols: 14, riders: 2, speed: 0.001, seed: 3160}, {side: 'mug', x: 12, z: 60 - c.u * 8, rows: 5, cols: 14, riders: 2, speed: 0.001, seed: 3161})}
      <K.DustClouds f={c.f} sources={[[-16, 0, 56], [-4, 0, 54], [8, 0, 56], [20, 0, 58]]} per={9} size={7} opacity={0.6 * seg(c.u, 0, 0.5) + 0.2} color="#c8a070" /></>); }],
  [242, c => { const E = arena(c, 317, 'dusk', 10);
    return shot(c, E, {from: [-4.0, 2.4, 3.8], to: [-2.6, 1.9, 3.2], at: [0, 1.1, 0], fov: 44, ap: 4}, <>
      {man(c, E, 'pratap__stand', 0, 0, 0.3)}
      {man(c, E, 'jhala__namaste', 0.45, 1.35, faceTo(0.45, 1.35, 0, 0))}{man(c, E, 'krishnadas__namaste', -1.4, 0.5, faceTo(-1.4, 0.5, 0, 0))}{man(c, E, 'netsi__namaste', 1.5, -0.3, faceTo(1.5, -0.3, 0, 0))}{man(c, E, 'sipahi__kneel', -0.6, -1.5, faceTo(-0.6, -1.5, 0, 0))}
      {mounted(c, E, 'chetak_stand', 'pratap__ride', 30, 30, 0, {rate: 0})}
      {troops(c, E, {side: 'mug', x: 2, z: 22, rows: 3, cols: 12, speed: 0.01, seed: 3170})}</>); }],
  [242.52, c => { const E = arena(c, 318, 'dusk', 10);
    return shot(c, E, {from: [-0.9, 1.6, 1.5], to: [-0.65, 1.65, 1.15], at: [0.3, 1.55, -0.2], fov: 38, ap: 8}, <>
      {man(c, E, 'jhala__stand', 0.45, -0.2, -0.75, {idle: 2})}{man(c, E, 'pratap__behind', -0.55, 0.35, 2.0)}
      <K.Fire p={[2.0, E.h(2, -2.4), -2.4]} f={c.f} s={1.2} light={22} seed={318} /></>); }],
  [243, c => { const E = arena(c, 319, 'smoke', 10);
    const turn = seg(c.u, 0.15, 0.7);
    return shot(c, E, {from: [1.4, 1.65, 2.0], to: [1.0, 1.7, 1.6], at: [0, 1.62, 0], fov: 34, ap: 8}, <>
      {man(c, E, 'pratap__stand', 0, 0, 0.5 - turn * 1.3, {idle: 1.5})}{man(c, E, 'jhala__sad', -1.3, -1.6, 0.6)}{man(c, E, 'krishnadas__sad', 1.2, -2.2, -0.4)}</>); }],
  [244, c => { const E = arena(c, 320, 'dusk', 10);
    return shot(c, E, {from: [3.8, 1.3, 2.6], to: [3.0, 1.6, 3.2], at: [-0.2, 1.5, 0], fov: 44, ap: 5}, <>
      {mounted(c, E, 'chetak_stand', 'pratap__ride', -0.9, -0.2, 0.25, {rate: 0})}
      {man(c, E, 'krishnadas__point', 1.0, 0.8, -1.8)}{man(c, E, 'netsi__bow', 0.9, -0.8, -1.4)}{man(c, E, 'jhala__behind', -2.6, 1.0, 1.9)}</>); }],
  [245, c => { const E = field({sky: 'dawn', land: 'hills', seed: 321, ground: 'earth', veg: 'scrub', clear: 10});
    return shot(c, E, {from: [-1.6, 2.2, -5.2], to: [-0.9, 2.6, -4.0], at: [0.2, 2.6, 8], at2: [0.2, 3.4, 14], fov: 42, ap: 4}, <>
      {mounted(c, E, 'chetak_stand', 'pratap__ride', 0, 0, 0.05, {rate: 0})}
      <K.Flag f={c.f} p={[-2.4, E.h(-2.4, 0.4), 0.4]} h={4} /></>); }],
  [246, c => { const E = arena(c, 322, 'smoke', 20);
    return shot(c, E, {from: [-2.6, 1.6, -0.4], to: [2.6, 1.65, -0.8], at: [-1.6, 1.45, 5], at2: [1.6, 1.45, 5], fov: 48, ap: 4, lin: true}, <>
      {Array.from({length: 26}).map((_, i) => { const col = i % 9, row = Math.floor(i / 9); const x = -5 + col * 1.22 + (row % 2) * 0.6, z = 3.4 + row * 1.6; const n = ['mughal__stand', 'mughal2__stand', 'mughal__guard', 'mughal2__guard'][(i * 3) % 4]; return <React.Fragment key={i}>{man(c, E, n, x, z, faceTo(x, z, 0, -1), {s: 0.96 + rnd(i + 322) * 0.09})}</React.Fragment>; })}</>); }],
  [247, c => { const E = arena(c, 323, 'dusk', 10);
    return shot(c, E, {from: [1.6, 1.6, 2.4], to: [1.0, 1.75, 1.8], at: [-0.2, 1.6, 0], at2: [-0.6, 2.2, -0.5], fov: 40, ap: 7}, <>
      {man(c, E, 'jhala__think', 0.2, 0.1, -0.5)}<K.Parasol p={[-1.1, E.h(-1.1, -0.9), -0.9]} pole={2.3} /></>); }],
  [248, c => { const E = field({sky: 'dusk', land: 'rise', seed: 324, ground: 'ochre', veg: 'none'});
    return shot(c, E, {from: [2.6, 0.8, 4.2], to: [-1.2, 1.4, 4.6], at: [0, 2.6, 0], fov: 42, ap: 4, tint: SEPIA, fade: 'dip'}, <>
      <K.Parasol p={[0, E.h(0, 0), 0]} pole={2.9} s={1.25} /><K.Sword p={[-0.7, E.h(-0.7, 0.2) + 0.9, 0.2]} rz={PI} /><K.ShieldProp p={[0.75, E.h(0.75, 0.2) + 0.5, 0.2]} s={1.2} rx={-0.2} />
      <K.Flag f={c.f} p={[-2.4, E.h(-2.4, -1.4), -1.4]} h={3.8} /><H.Petals p={[0, E.h(0, 0.8) + 0.02, 0.8]} n={50} r={1.2} seed={324} /></>); }],
  [249, c => { const E = field({sky: 'smoke', land: 'flat', seed: 325, ground: 'red', veg: 'none', clear: 14});
    return shot(c, E, {from: [-3.0, 2.2, 3.6], to: [-1.8, 1.5, 2.7], at: [0, 0.9, 0], fov: 44, ap: 5, tint: SEPIA}, <>
      {man(c, E, 'sanga__kneel', 0, 0, -0.2, {rz: Math.sin(c.f * 0.05) * 0.03})}
      {[[0.18, 1.18, 0.12, -0.5], [-0.2, 1.3, 0.1, 0.7]].map(([x, y, z, rz], i) => <group key={i} position={[x, E.h(0, 0) + y, z + 0.14]} rotation={[1.25, 0, rz]}><K.Cyl p={[0, 0, 0]} r={0.011} h={0.55} c="#5a3a1e" /><K.Box p={[0, 0.27, 0]} s={[0.07, 0.11, 0.006]} c="#efe3c6" /></group>)}
      {man(c, E, 'sipahi__crouch', 1.2, -0.2, -1.5)}
      {troops(c, E, {side: 'mug', x: 0, z: 9, rows: 4, cols: 10, speed: 0.012, seed: 3250}, {side: 'raj', x: -5, z: -6, rows: 3, cols: 6, speed: 0.02, seed: 3251})}
      <K.Arrows f={c.f} from={[3, 2, 26]} to={[1, 0.6, -2]} n={24} start={10} /></>); }],
  [249.34, c => { const E = field({sky: 'smoke', land: 'flat', seed: 326, ground: 'red', veg: 'none', clear: 14});
    const k = seg(c.u, 0.3, 0.8);
    return shot(c, E, {from: [2.2, 1.6, 3.0], to: [1.3, 1.55, 2.5], at: [0, 1.35, 0], fov: 40, ap: 6, tint: SEPIA}, <>
      {man(c, E, 'sanga__sit', -0.75, -0.1, 1.25, {y: 0.05})}{man(c, E, 'ajja__offer', 0.6, 0, -1.35)}
      <K.Crown p={[lerp(-0.45, 0.3, k), E.h(0, 0) + 1.3 + Math.sin(PI * k) * 0.25, 0]} s={0.42} />
      <K.Parasol p={[1.3, E.h(1.3, -0.9), -0.9]} pole={2.3} />{troops(c, E, {side: 'mug', x: 0, z: -12, rows: 3, cols: 10, ry: 0, seed: 3260})}</>); }],
  [249.68, c => { const E = field({sky: 'smoke', land: 'flat', seed: 327, ground: 'red', veg: 'none', clear: 30});
    return shot(c, E, {from: [4.8, 1.4, 0], to: [4.2, 1.8, 5], at: [0, 2.1, 1], at2: [0, 2.1, 9], fov: 48, ap: 3, lin: true, tint: SEPIA}, <>
      {royal(c, E, 'rajhorse0', 'ajja__ride', [0, -3], [0, 10])}
      {troops(c, E, {side: 'mug', x: -7, z: 7, rows: 5, cols: 5, ry: 2.3, speed: 0.03, seed: 3270}, {side: 'mug', x: 7, z: 10, rows: 5, cols: 5, ry: -2.3, speed: 0.03, seed: 3271})}
      <K.DustClouds f={c.f} sources={[[0, 0, -1], [0, 0, 3], [0, 0, 7]]} per={8} size={1.7} opacity={0.42} /></>); }],
  [250, c => { const E = arena(c, 328, 'gold', 10);
    return shot(c, E, {from: [-1.2, 0.5, 5.2], to: [-0.7, 1.0, 4.4], at: [0, 1.4, 0], fov: 42, ap: 5}, <>
      {walk(c, E, 'jhala__walk', [0, -1.4], [0, 1.6], {t1: 0.7, still: 'jhala__stand', face: 0, stride: 1.2})}
      {['krishnadas__stand', 'netsi__stand', 'sipahi__stand', 'sipahi2__stand'].map((n, i) => <React.Fragment key={n}>{man(c, E, n, [-2.0, 2.0, -3.3, 3.3][i], -1.8 - (i > 1 ? 1 : 0), 0.1)}</React.Fragment>)}
      {mounted(c, E, 'chetak_stand', 'pratap__ride', -1.6, -5.4, 0.3, {rate: 0})}</>); }],
  [251, c => { const E = arena(c, 329, 'gold', 10);
    const k = seg(c.u, 0.15, 0.7);
    return shot(c, E, {from: [-2.8, 1.4, 4.0], to: [-1.9, 2.1, 4.4], at: [0, 2.0, 0], at2: [0, 2.6, 0], fov: 44, ap: 4}, <>
      {mounted(c, E, 'horse_jhala', 'jhala', 0, 0, 0.35, {rate: 0.04})}
      <K.Parasol p={[lerp(1.5, -0.2, k), E.h(0, 0) + lerp(0.2, 1.55, k), lerp(0.9, -0.35, k)]} pole={2.3} tilt={lerp(-0.45, 0, k)} />
      {man(c, E, 'sipahi__raise', 1.8, 1.0, -1.9)}{mounted(c, E, 'chetak_walk', 'pratap__ride', 2.6, -3.6, 0.2, {rate: 0.05})}</>); }],
  [251.5, c => { const E = arena(c, 330, 'smoke', 40);
    return shot(c, E, {from: [-4.4, 1.1, -5], to: [-3.6, 1.5, 4], at: [0, 2.3, 0], at2: [0, 2.3, 9], fov: 48, ap: 3, lin: true, shake: [3, 0.05]}, <>
      {royal(c, E, 'horse_jhala', 'jhala', [0, -3], [0.8, 11])}
      {[-2.0, 2.0].map((dx, i) => <React.Fragment key={i}>{ride(c, E, `rajhorse${i + 1}`, `rajrider${i + 1}`, [dx, -7], [dx + 0.8, 6], {rate: 0.65, phase: i * 5})}</React.Fragment>)}
      {troops(c, E, {side: 'mug', x: -8, z: 10, rows: 6, cols: 5, ry: 2.2, speed: 0.02, seed: 3300}, {side: 'mug', x: 9, z: 12, rows: 6, cols: 5, ry: -2.2, speed: 0.02, seed: 3301}, {side: 'mug', x: 0, z: 22, rows: 4, cols: 12, seed: 3302})}
      <K.DustClouds f={c.f} sources={[[0, 0, -1], [0.3, 0, 4]]} per={10} size={2} opacity={0.46} /></>); }],
  [252, c => { const E = arena(c, 331, 'smoke', 60);
    return shot(c, E, {from: [-5, 18, -13], to: [-2, 14, -9], at: [0, 0.5, 0], fov: 46, ap: 1}, <>
      {royal(c, E, 'horse_jhala', 'jhala', [0, -1.6], [0, 1.2], {rate: 0.25})}
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * PI / 4 + 0.2, r = 13; return <React.Fragment key={i}>{troops(c, E, {side: 'mug', x: Math.sin(a) * r, z: Math.cos(a) * r, rows: 3, cols: 4, dx: 1.4, ry: a + PI, speed: 0.055, seed: 3310 + i, riders: i % 3 === 0 ? 4 : 0})}</React.Fragment>; })}
      <K.DustClouds f={c.f} sources={[[-7, 0, 6], [7, 0, 5], [-5, 0, -7], [6, 0, -6]]} per={7} size={2.2} opacity={0.4} /></>); }],
  [253, c => { const E = arena(c, 332, 'dusk', 12);
    const blow = Math.floor(c.d * 0.55);
    const h = c.a.horse_jhala, fr = Math.floor(c.f * 0.3) % h.frames;
    const [, sy, sz, sp] = h.saddle![fr % h.saddle!.length], pel = c.a.jhala.pelvis!, y = E.h(0, 0);
    const sway = seg(c.f, blow, blow + 14), drop = clamp((c.f - blow - 6) / 22) ** 2;
    const arrow = (at: [number, number, number], born: number) => c.f >= born && <group position={at} rotation={[1.3, 0, -0.35 - at[0] * 2]}><K.Cyl p={[0, 0.3, 0]} r={0.016} h={0.72} c="#5a3a1e" /><K.Box p={[0, 0.66, 0]} s={[0.11, 0.16, 0.008]} c="#efe3c6" /></group>;
    return shot(c, E, {from: [2.6, 1.9, 4.4], to: [3.8, 1.5, 3.2], at: [0, 2.0, 0], at2: [-0.4, 1.3, 0], fov: 46, ap: 4, shake: [blow, 0.1]}, <>
      <group position={[0, y, 0]}>
        <K.Model a={h} frame={fr} />
        <group position={[-drop * 1.5, lerp(sy - 0.02, 0.45, drop), sz + drop * 0.5]} rotation={[(sp * PI) / 360 - 0.25 * sway, 0, sway * 0.55 + drop * 0.95]}>
          <K.Model a={c.a.jhala} frame={c.f > blow ? 1 : 0} position={[0, -pel[1] + 0.09, -pel[2]]} />
          {arrow([0.08, 0.52, 0.18], Math.floor(c.d * 0.22))}{arrow([-0.12, 0.62, 0.16], Math.floor(c.d * 0.36))}
        </group>
      </group>
      <K.Parasol p={[-0.2 - drop * 2.0, y + 1.5 - drop * 1.35, -0.45]} pole={2.3} tilt={drop * 1.35} />
      <K.Spray t={(c.f - blow) / 30} a={[0, y + 2.4, 0.2]} b={[0, y + 2.1, 0.2]} ground={y} n={220} speed={1.6} up={1.8} size={0.8} seed={497} />
      {H.ring(c, E, ['mughal__guard', 'mughal2__slash1', 'mughal__slash0', 'mughal2__guard'], 0, 0, 4.2, 13, {close: 0.3})}</>); }],
  [254, c => { const E = field({sky: 'dusk', land: 'valley', seed: 333, ground: 'earth', veg: 'scrub', clear: 22});
    return shot(c, E, {from: [2.6, 3.4, -13], to: [1.6, 3.0, -10], at: [-0.5, 1.6, 2], fov: 42, ap: 3}, <>
      {ride(c, E, 'chetak_walk', 'pratap__ride', [-0.6, -1.5], [5.4, -8.6], {rate: 0.4})}
      <K.Parasol p={[0, E.h(0, 14), 14]} pole={3.2} s={1.2} tilt={seg(c.u, 0.45, 0.95) * 1.4} />
      {H.ring(c, E, ['mughal__guard', 'mughal2__guard', 'mughal__slash0'], 0, 14, 3.4, 14)}
      {troops(c, E, {side: 'mug', x: -8, z: 18, rows: 4, cols: 7, ry: 2.4, seed: 3330}, {side: 'mug', x: 8, z: 18, rows: 4, cols: 7, ry: -2.4, seed: 3331})}</>); }],
  [255, c => { const E = field({sky: 'gold', land: 'valley', seed: 334, ground: 'turmeric', veg: 'scrub', clear: 6});
    const lurch = Math.sin(c.f * 0.42) * 0.07;
    const z = -8 + c.u * 15;
    return shot(c, E, {from: [-3.8, 1.2, -5], to: [-3.2, 1.6, 7], at: [0, 1.7, -7], at2: [0, 1.9, 8], fov: 46, ap: 3, lin: true}, <>
      <group position={[0, lurch, 0]}>{mounted(c, E, 'chetak_gallop', 'pratap__ride', 0, z, 0, {rate: 0.5})}</group>
      <K.DustClouds f={c.f} sources={[[0, 0, z - 1], [0, 0, z - 3]]} per={9} size={1.4} opacity={0.42} /></>); }],
  [256, c => { const E = chetakGorge(c);
    return shot(c, E, {from: [-10.5, 6.6, -5.5], to: [-7.2, 5.0, -2.2], at: [1.5, -2.2, 9.5], at2: [0.8, -1.6, 9], fov: 48, ap: 2}, <>
      {ride(c, E, 'chetak_walk', 'pratap__ride', [0, -6], [0, 2.7], {rate: 0.5, t1: 0.82})}</>); }],
  [257, c => { const E = chetakGorge(c);
    return shot(c, E, {from: [5.6, 3.4, 18.0], to: [4.4, 2.8, 16.4], at: [0, -0.6, 6], at2: [0, 0.2, 5], fov: 46, ap: 3, lin: true, shake: [2, 0.05]}, <>
      {ride(c, E, 'chetak_gallop', 'pratap__ride', [0, -11], [0, 3.6], {rate: 0.8})}
      <K.DustClouds f={c.f} sources={[[0, 0, -5], [0, 0, -1]]} per={8} size={1.4} opacity={0.4} /></>); }],
  [257.33, c => { const E = chetakGorge(c);
    const k = lerp(0.04, 0.96, c.u);
    const z = lerp(3.4, 15.4, k), y = Math.sin(PI * k) * 2.3 + 0.1;
    return shot(c, E, {from: [15.5, 2.0, 8.2], to: [13.0, 2.6, 8.8], at: [0, -0.8, 9], at2: [0, -0.4, 9.6], fov: 50, ap: 2, lin: true}, <>
      <group position={[0, y - E.h(0, z) , z]} rotation={[lerp(-0.34, 0.3, k), 0, 0]}><group position={[0, E.h(0, z), -z]}>{mounted(c, E, 'chetak_gallop', 'pratap__ride', 0, z, 0, {rate: 0, phase: 4, y: -E.h(0, z)})}</group></group>
      <K.DustClouds f={c.f} sources={[[0, 0, 3.6]]} per={8} size={1.2} opacity={0.45 * (1 - c.u)} /></>); }],
  [257.66, c => { const E = chetakGorge(c);
    const land = Math.floor(c.d * 0.3), k = clamp(c.f / land);
    const z = lerp(12.2, 16.2, k) + clamp((c.f - land) / 30) * 1.4;
    const y = (1 - k * k) * 1.5;
    return shot(c, E, {from: [-9.0, 3.4, 9.2], to: [-7.4, 2.8, 10.4], at: [0, 0.1, 14.4], fov: 46, ap: 3, shake: [land, 0.17]}, <>
      {mounted(c, E, c.f < land + 8 ? 'chetak_gallop' : 'chetak_limp', 'pratap__ride', 0, z, 0, {rate: c.f < land ? 0 : 0.12, y})}
      <K.DustClouds f={(c.f - land) * 2} sources={c.f >= land ? [[0, E.h(0, 16), 16, 0.3]] : []} per={10} size={1.6} opacity={0.5 * (1 - clamp((c.f - land) / 45))} /></>); }],
  [258, c => { const E = field({sky: 'dusk', land: 'valley', seed: 339, ground: 'earth', veg: 'scrub', clear: 9});
    const k = seg(c.u, 0.12, 0.75);
    return shot(c, E, {from: [2.4, 1.5, 4.6], to: [0.8, 3.5, 4.0], at: [0, 1.1, 0], at2: [-0.2, 0.3, -0.5], fov: 44, ap: 5, shake: [Math.floor(c.d * 0.72), 0.09]}, <>
      {H.fallen(c, E, 0, 0, -1.2, k)}
      {man(c, E, 'pratap__stand', 1.5, 0.6, -1.9)}
      <K.DustClouds f={c.f} sources={k > 0.9 ? [[0, 0, 0]] : []} per={9} size={1.2} opacity={0.3} /></>); }],
  [258.55, c => { const E = field({sky: 'dusk', land: 'valley', seed: 340, ground: 'earth', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [0.2, 2.5, 3.0], to: [-0.5, 1.9, 2.1], at: [-1.3, 0.35, -0.5], fov: 38, ap: 8, exp: 1 - seg(c.u, 0.4, 1) * 0.18}, <>
      {H.fallen(c, E, 0, 1.4, -1.57, 1)}{man(c, E, 'pratap__kneel', -2.0, -1.15, 0.6)}
      {Array.from({length: 7}).map((_, i) => { const k = (c.f / 80 + rnd(i + 340)) % 1; return <K.Ball key={i} p={[-1.6 + rnd(i) * 1.8, E.h(0, 0) + 2.0 * (1 - k) + 0.05, 0.2 + rnd(i + 2) * 0.8]} s={[0.035, 0.008, 0.025]} c="#8a6a2a" />; })}</>); }],
  [259, c => { const E = field({sky: 'dusk', land: 'valley', seed: 341, ground: 'turmeric', veg: 'sparse', clear: 9});
    return shot(c, E, {from: [-4.6, 3.6, 6.4], to: [-3.4, 2.8, 5.0], at: [0, 0.6, 0], fov: 42, ap: 4}, <>
      {H.fallen(c, E, 0, 0, 0.9, 1)}{man(c, E, 'pratap__kneel', 1.0, 0.85, -2.3, {idle: 0.6})}
      <K.Sword p={[2.1, E.h(2.1, 1.2) + 0.85, 1.2]} rz={PI} /><K.TurbanProp p={[1.7, E.h(1.7, 1.7), 1.7]} s={0.42} c="#cc2822" /></>); }],
  [259.55, c => { const E = field({sky: 'dawn', land: 'valley', seed: 342, ground: 'earth', veg: 'sparse', clear: 9});
    const sob = Math.max(0, Math.sin(c.f * 0.32)) * 0.02;
    return shot(c, E, {from: [2.0, 1.7, 2.3], to: [1.4, 1.4, 1.8], at: [0.1, 0.65, 0], fov: 40, ap: 9}, <>
      {man(c, E, 'pratap__mourn', 0, -0.1, 0.55, {y: sob, rx: sob * 2, idle: 1.6})}
      <group position={[1.8, 0.12, -1.12]}>{H.fallen(c, E, 0, 0, 0.16, 1)}</group></>); }],
  [260, c => { const E = field({sky: 'morning', land: 'hills', seed: 343, ground: 'ochre', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [-6.5, 1.0, 7.5], to: [-2.2, 2.2, 7.0], at: [0, 1.9, 0], fov: 44, ap: 2, fade: 'dip'}, <>
      <K.Box p={[0, E.h(0, 0) + 0.12, 0]} s={[4.2, 0.24, 4.2]} c="#c8a878" /><K.Box p={[0, E.h(0, 0) + 0.34, 0]} s={[3.4, 0.22, 3.4]} c="#d8bc8c" />
      <K.Chhatri p={[0, E.h(0, 0) + 0.42, 0]} s={1.25} />
      <K.Diya p={[0, E.h(0, 0) + 0.45, 0.9]} f={c.f} s={1.2} /><H.Petals p={[0, E.h(0, 0) + 0.46, 0.4]} n={90} r={1.3} seed={343} />
      {man(c, E, 'pratapraj__namaste', 0, 3.3, PI)}<K.Flag f={c.f} p={[2.9, E.h(2.9, 0.4), 0.4]} h={4.2} /></>); }],
];

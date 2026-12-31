// Chapter 12: a field without joy, the siege of hunger, guerrilla war and Bhamashah (sentences 261-287)
import React from 'react';
import * as K from './kit';
import * as H from './h';
const {shot, man, walk, mounted, ride, troops, field, hall, table, mapShot, faceTo, rnd, seg, clamp, lerp} = K;
const PI = Math.PI;

// a mud-brick wall going up, `done` 0..1 of its blocks laid
const Wall: React.FC<{p: [number, number, number]; w?: number; done?: number; seed?: number}> = ({p, w = 9, done = 1, seed = 0}) => {
  const cols = Math.floor(w / 0.6), rows = 4;
  return <group position={p}>{Array.from({length: cols * rows}).map((_, i) => { const r = Math.floor(i / cols), k = i % cols; if (i >= done * cols * rows) return null;
    return <K.Box key={i} p={[-w / 2 + k * 0.6 + (r % 2) * 0.3, 0.14 + r * 0.29, 0]} s={[0.56, 0.27, 0.45]} c={['#a8825a', '#9a744c', '#b89064'][Math.floor(rnd(i + seed) * 3)]} />; })}</group>;
};
const stake = (E: K.Env, x: number, z: number, seed: number) => (
  <group key={`s${x}:${z}`} position={[x, E.h(x, z), z]} rotation={[0.3 * (rnd(seed) - 0.5), 0, 0]}><K.Cyl p={[0, 0.4, 0]} r={0.06} h={0.9} c="#5a3a20" /></group>
);

export const c12: K.Cut[] = [
  [261, c => { const E = field({sky: 'dusk', land: 'flat', seed: 350, ground: 'earth', veg: 'none', clear: 10});
    return shot(c, E, {from: [-3.4, 1.4, 4.2], to: [-1.0, 1.3, 3.8], at: [0, 1.1, 0], fov: 44, ap: 4, fade: 'dip'}, <>
      {man(c, E, 'mughal__sad', -1.6, 0.3, 0.3, {idle: 0.4})}{man(c, E, 'mughal2__mourn', 0.2, -0.6, -0.1, {idle: 0.4})}{man(c, E, 'ghazi__sad', 1.7, 0.2, -0.4, {idle: 0.4})}{man(c, E, 'mughal__crouch', -3.2, -1.8, 0.8)}
      {[[2.6, -0.6, 0.3], [-0.6, 1.4, 2.0], [-2.6, 0.9, -0.8]].map(([x, z, ry], i) => <group key={i} position={[x, E.h(x, z) + 0.04, z]} rotation={[PI / 2, 0, ry]}><K.Sword p={[0, 0, 0]} /></group>)}
      <K.Flag f={c.f} kind="mughal" p={[3.4, E.h(3.4, -3), -3]} h={4} fallen={0.2} /></>); }],
  [262, c => { const E = field({sky: 'dusk', land: 'valley', seed: 351, ground: 'turmeric', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [-2.0, 2.3, -5.6], to: [-1.2, 2.5, -4.4], at: [0.4, 2.0, 8], fov: 42, ap: 4}, <>
      {mounted(c, E, 'mughorse0', 'mansingh__ride', 0, 0, 0.1, {rate: 0.02})}
      {mounted(c, E, 'mughorse1', 'mugrider1', -2.4, -1.4, 0.2, {rate: 0.02, phase: 4})}{mounted(c, E, 'mughorse2', 'mugrider2', 2.3, -1.6, -0.1, {rate: 0.02, phase: 8})}</>); }],
  [263, c => { const E = field({sky: 'dusk', land: 'pass', seed: 352, ground: 'earth', veg: 'forest'});
    const x0 = -3 * Math.sin(352) + 11;
    return shot(c, E, {from: [x0 + 2.4, 2.4, -2.6], to: [x0 + 1.7, 2.1, -1.6], at: [x0 - 8, -0.6, 7], fov: 44, ap: 7}, <>
      {man(c, E, 'punja__crouch', x0, 0, faceTo(x0, 0, x0 - 9, 8))}{man(c, E, 'sipahi__crouch', x0 - 0.3, 1.7, faceTo(x0, 1.7, x0 - 9, 8))}{man(c, E, 'punja__aim', x0 + 0.2, 3.4, faceTo(x0, 3.4, x0 - 9, 8))}
      <K.Rock p={[x0 - 1.3, E.h(x0 - 1.3, 0.6), 0.6]} s={[0.8, 0.9, 0.7]} />
      {troops(c, E, {side: 'mug', x: x0 - 11, z: 11, rows: 4, cols: 4, dx: 1.3, speed: 0.008, riders: 3, seed: 3520})}</>); }],
  [264, c => { const E = field({sky: 'morning', land: 'flat', seed: 353, ground: 'ochre', veg: 'sparse', clear: 12});
    return shot(c, E, {from: [6.0, 2.4, -6], to: [5.0, 2.0, -3], at: [0, 1.4, 6], at2: [0, 1.5, 9], fov: 44, ap: 3}, <>
      {ride(c, E, 'mughorse0', 'mansingh__ride', [0, -1], [0, 6], {rate: 0.3})}
      {troops(c, E, {side: 'mug', x: 0, z: -4, rows: 4, cols: 5, ry: 0, speed: 0.045, seed: 3530})}
      <K.House p={[-5, 0, 10]} seed={353} ry={0.4} /><K.House p={[5.4, 0, 12]} seed={354} ry={-0.4} c="#c8905c" /><K.Hut p={[-4.6, 0, 16]} seed={355} /><K.Temple p={[1.5, 0, 24]} />
      <K.Flag f={c.f} kind="mughal" p={[-2.6, E.h(-2.6, 2), 2]} h={4} /></>); }],
  [264.5, c => { const E = field({sky: 'hot', land: 'flat', seed: 356, ground: 'earth', veg: 'none', clear: 14});
    const dig = Math.floor(c.f / 11) % 2;
    return shot(c, E, {from: [-6.4, 2.6, 5.6], to: [-4.2, 2.3, 6.2], at: [0, 0.7, -0.4], fov: 46, ap: 3}, <>
      <Wall p={[0, E.h(0, -2.4), -2.4]} w={11} done={0.35 + c.u * 0.65} seed={356} />
      <K.Box p={[0, E.h(0, 1.2) + 0.015, 1.2]} s={[11, 0.05, 1.5]} c="#2e1c10" />{Array.from({length: 12}).map((_, i) => <H.Mound key={i} p={[-5.2 + i * 0.95, E.h(-5.2 + i * 0.95, 2.4) - 0.1, 2.4]} s={[0.7, 0.55, 0.6]} c="#7a5230" />)}
      {[-3.6, -0.8, 2.2].map((x, i) => <React.Fragment key={x}>{man(c, E, (dig + i) % 2 ? 'mughal__hammer0' : 'mughal__hammer1', x, 0.6, 0.15, {y: -0.25, idle: 0})}</React.Fragment>)}
      {walk(c, E, 'mughal2__walk', [4.4, -0.2], [0.8, -1.7], {stride: 1.0})}{man(c, E, 'asaf__point', 4.2, -1.2, -1.9)}
      {[-6.2, -5.6, 5.6, 6.2].map((x, i) => stake(E, x, -2.4, i))}</>); }],
  [265, c => { const E = field({sky: 'gold', land: 'hills', seed: 357, ground: 'earth', veg: 'scrub', clear: 10});
    return shot(c, E, {from: [-1.4, 2.4, -3.4], to: [-0.8, 2.2, -2.4], at: [0.8, 1.2, 8], fov: 44, ap: 4}, <>
      {man(c, E, 'pratapraj__behind', 0, 0, 0.1)}<K.Sword p={[-0.32, E.h(0, 0) + 0.95, -0.14]} rz={PI * 0.93} s={0.8} />
      <K.Tent p={[2, E.h(2, 26), 26]} c2="#1f4a30" /><K.Tent p={[-4, E.h(-4, 30), 30]} c2="#1f4a30" /><K.Tent p={[7, E.h(7, 33), 33]} c2="#8a2a22" />
      <K.SmokeColumn p={[0, E.h(0, 28), 28]} f={c.f} n={12} rise={6} size={0.9} seed={357} opacity={0.5} /></>); }],
  [266, c => { const E = field({sky: 'gold', land: 'pass', seed: 358, ground: 'ochre', veg: 'forest', clear: 6});
    const x = -3 * Math.sin(358);
    const roll = seg(c.u, 0.1, 0.55);
    return shot(c, E, {from: [x + 4.0, 3.0, -6.4], to: [x + 3.2, 2.6, -5.2], at: [x, 1.0, 1], fov: 46, ap: 4, shake: [Math.floor(c.d * 0.55), 0.1]}, <>
      <H.Cart p={[x, E.h(x, -1.4), -1.4]} load="grain" roll={Math.min(c.u, 0.4) * 9} seed={358} />
      {man(c, E, 'vyapari__raise', x - 1.5, -0.6, 0.3)}{man(c, E, 'mughal__guard', x + 1.6, -0.4, -0.1)}
      {[0, 1, 2].map(i => <K.Rock key={i} p={[x + lerp(6 + i, -1.3 + i * 1.4, roll), E.h(x, 2.4) + lerp(3.4, 0, roll), 2.4 + i * 0.25]} s={[0.9, 0.85, 0.8]} ry={roll * 9 + i} />)}
      {man(c, E, 'punja__point', x + 3.4, 3.4, -2.3)}{man(c, E, 'sipahi__guard', x - 3.0, 3.0, 2.3)}
      <K.DustClouds f={c.f} sources={roll > 0.9 ? [[x, 0, 2.4]] : []} per={10} size={1.6} opacity={0.4} /></>); }],
  [267, c => { const E = field({sky: 'overcast', land: 'flat', seed: 359, ground: 'earth', veg: 'none', clear: 10});
    return shot(c, E, {from: [2.8, 1.5, 3.4], to: [1.5, 1.1, 2.8], at: [0, 0.6, 0], fov: 44, ap: 5, exp: 0.95}, <>
      <K.Sack p={[-1.0, E.h(-1, 0.3), 0.3]} open seed={359} s={0.8} /><K.Sack p={[0.1, E.h(0.1, 0.7) - 0.2, 0.7]} open seed={360} s={0.6} /><K.Pot p={[1.0, E.h(1, 0.5) + 0.2, 0.5]} broken seed={361} />
      {man(c, E, 'mughal__crouch', -0.5, -0.8, 0.3, {idle: 1.8})}{man(c, E, 'mughal2__mourn', 1.2, -0.9, -0.5)}{man(c, E, 'mughal__sad', -2.2, -1.6, 0.6)}
      <K.LeafPlate p={[0.6, E.h(0.6, 1.3), 1.3]} /></>); }],
  [267.5, c => { const E = field({sky: 'dusk', land: 'flat', seed: 362, ground: 'earth', veg: 'none', clear: 10});
    return shot(c, E, {from: [-4.8, 1.2, 3.4], to: [-4.0, 1.4, 2.8], at: [0.3, 1.2, 0], fov: 42, ap: 4, exp: 0.9}, <>
      <K.Model a={c.a.mughorse1} frame={0} position={[1.3, E.h(1.3, -0.3), -0.3]} />
      {man(c, E, 'mughal__sad', -0.7, 0.5, 1.9, {idle: 0.5})}<K.Sword p={[-0.45, E.h(-0.45, 0.8) + 0.85, 0.8]} rz={PI} s={0.85} />
      <K.Fire p={[-1.8, E.h(-1.8, -1.4), -1.4]} f={c.f} s={0.6} light={14} /><K.Pot p={[-2.3, E.h(-2.3, -0.9), -0.9]} c="#4a3a30" /></>); }],
  [268, c => { const E = field({sky: 'hot', land: 'valley', seed: 363, ground: 'sand', veg: 'sparse', clear: 9});
    return shot(c, E, {from: [-8.5, 3.6, 9], to: [-7.2, 3.0, 11], at: [0, 1.3, 1.5], at2: [0, 1.3, 5], fov: 44, ap: 3}, <>
      {walk(c, E, 'mughal__walk', [-0.8, 1], [-0.8, 7], {stride: 1.0})}{walk(c, E, 'mughal2__walk', [0.6, -0.6], [0.6, 5.4], {stride: 1.0})}{walk(c, E, 'ghazi__walk', [-0.2, 3], [-0.2, 9], {stride: 1.0})}
      {troops(c, E, {side: 'mug', x: 0, z: 9, rows: 4, cols: 5, ry: 0, speed: 0.022, seed: 3630})}
      <K.Gate p={[0, 0, -4]} open={1} /><K.DustClouds f={c.f} sources={[[0, 0, 4], [0, 0, 10]]} per={8} size={1.5} opacity={0.34} /></>); }],
  [269, c => { const E = field({sky: 'dusk', land: 'flat', seed: 364, ground: 'turmeric', veg: 'none', clear: 10});
    return shot(c, E, {from: [0, 1.0, 11.5], to: [0, 1.6, 9.4], at: [0, 3.2, 0], fov: 44, ap: 4, fade: 'dip'}, <>
      <K.Flag f={c.f} p={[-1.3, E.h(-1.3, 0), 0]} h={4.2} s={1.5} ry={PI} /><K.Flag f={c.f} kind="mughal" p={[1.3, E.h(1.3, 0), 0]} h={4.2} s={1.5} />
      <K.Sword p={[0, E.h(0, 0.3) + 1.0, 0.3]} rz={PI} s={1.1} /><K.ShieldProp p={[0.6, E.h(0.6, 0.8) + 0.12, 0.8]} rx={-PI / 2.3} /></>); }],
  [270, c => { const E = hall(c.f, 'night', 365, {w: 9, depth: 9});
    return shot(c, E, {from: [-1.9, 1.8, -3.0], to: [-0.9, 1.6, -3.5], at: [0, 0.95, -5.6], fov: 40, ap: 5}, <>
      <K.LowTable p={[0, 0, -5.4]} w={1.5} d={0.9} /><K.Scroll p={[-0.3, 0.4, -5.4]} w={0.45} l={0.7} lines={8} seed={365} /><K.Scroll p={[0.35, 0.4, -5.3]} w={0.45} l={0.6} lines={7} seed={366} />
      {man(c, E, 'guru__talk', -1.1, -5.6, 1.4)}{man(c, E, 'kavi__point', 1.15, -5.4, -1.5)}
      <K.Lamp f={c.f} position={[0.1, 1.1, -6.2]} power={15} seed={365} shadow /></>); }],
  [271, c => { const E = table(c.f, 367, {cloth: '#2a1408', light: 'lamp'});
    return shot(c, E, {from: [-0.5, 0.75, 1.15], to: [-0.2, 0.55, 0.8], at: [0, 0.16, 0], fov: 36, ap: 8}, <>
      <K.Diya p={[0, 0, 0]} f={c.f} s={1.5} /><K.Quill p={[0.55, 0.02, -0.1]} f={c.f} /></>); }],
  [272, c => { const E = hall(c.f, 'mughal', 368, {w: 10, depth: 10});
    return shot(c, E, {from: [2.6, 2.6, -2.8], to: [1.4, 2.1, -3.6], at: [0, 0.8, -5.6], fov: 42, ap: 4}, <>
      <K.LowTable p={[0, 0, -5.3]} w={2.6} d={1.8} /><H.SandTable p={[0, 0.48, -5.3]} a={[[0, 0]]} b={[[-0.95, -0.5], [-0.95, 0.5], [0.95, -0.5], [0.95, 0.5]]} />
      {man(c, E, 'akbar__point', 0, -6.8, 0)}{man(c, E, 'mansingh__stand', -1.9, -5.6, 1.4)}{man(c, E, 'asaf__stand', 1.9, -5.8, -1.4)}</>); }],
  [272.52, c => { const E = field({sky: 'night', land: 'hills', seed: 621, ground: 'earth', veg: 'forest', clear: 7});
    return shot(c, E, {from: [-6.6, 5.0, 8.4], to: [-3.4, 2.6, 6.8], at: [0, 1.0, -0.4], fov: 46, ap: 4, fade: 'dip'}, <>
      {['mughal__walk', 'mughal2__walk', 'mughal__walk', 'mughal2__walk', 'mughal__walk'].map((n, i) => { const x = -4 + i * 2.1, z = -4.5 + (i % 2) * 1.3 + c.u * 4.2; return <React.Fragment key={i}>
        {walk(c, E, n, [x, -4.5 + (i % 2) * 1.3], [x, -0.3 + (i % 2) * 1.3], {stride: 0.9})}
        <group position={[x + 0.36, E.h(x, z), z + 0.2]}><K.Cyl p={[0, 1.35, 0]} r={0.025} h={0.8} c="#5a3a20" /><K.Fire p={[0, 1.78, 0]} f={c.f + i * 7} s={0.6} light={i % 2 ? 0 : 14} seed={i} /></group>
      </React.Fragment>; })}
      <K.Rock p={[-2.2, E.h(-2.2, 3.6) + 0.5, 3.6]} s={[1.1, 0.9, 0.8]} c="#4a4038" /><K.Rock p={[2.8, E.h(2.8, 2.8) + 0.3, 2.8]} s={[0.9, 0.6, 0.7]} c="#4a4038" />
      <K.Flag f={c.f} kind="mughal2" p={[5.6, E.h(5.6, -2), -2]} h={4} /></>); }],
  [273, c => { const E = field({sky: 'gold', land: 'rise', seed: 369, ground: 'earth', veg: 'scrub'});
    return shot(c, E, {from: [3.8, 0.9, 6.2], to: [2.6, 1.3, 5.2], at: [0, 2.4, 0], fov: 42, ap: 4}, <>
      {mounted(c, E, 'rajhorse1', 'pratap__ride', 0, 0, 0.55, {rate: 0.04})}<K.Flag f={c.f} p={[-2.0, E.h(-2, -1), -1]} h={4.8} s={1.3} />
      {man(c, E, 'punja__raise', 2.4, -1.4, 0.2)}{man(c, E, 'sipahi__raise', -3.4, -2, 0.4)}</>); }],
  [274, c => { const E = hall(c.f, 'mughal', 370, {w: 10});
    const t = Math.floor(c.d * 0.4), k = clamp((c.f - t) / 22);
    return shot(c, E, {from: [-1.6, 1.5, -4.0], to: [-0.8, 1.55, -4.6], at: [0, 1.3, -6.8], fov: 38, ap: 5, shake: [t, 0.05]}, <>
      <K.Throne p={[0, 0.3, -7.8]} dais={3} />{man(c, E, 'akbar__fist', 0, -6.6, 0.1)}
      <group position={[0.5 + k * 1.1, 1.2 + Math.sin(PI * k) * 0.3 - k * k * 1.15, -6.2 + k * 1.2]} rotation={[k * 7, k * 3, 0]}><K.Scroll p={[0, 0, 0]} w={0.35} l={0.45} lines={5} seed={370} /></group>
      {man(c, E, 'darbari__bow', -2.4, -6.8, 1.0)}{man(c, E, 'darbari2__bow', 2.6, -7, -1.0)}</>); }],
  [275, c => { const E = field({sky: 'overcast', land: 'flat', seed: 371, ground: 'sand', veg: 'none', clear: 14});
    return shot(c, E, {from: [2.4, 1.6, 6.6], to: [1.6, 1.7, 5.2], at: [0, 1.6, 0], fov: 42, ap: 3}, <>
      <K.Gate p={[0, 0, -2.4]} open={1 - seg(c.u, 0.1, 0.7)} w={4} />
      {man(c, E, 'mansingh__behind', 0, 1.2, PI)}{man(c, E, 'sipahi__stand', -2.6, -1.5, 0.2)}{man(c, E, 'sipahi2__stand', 2.6, -1.5, -0.2)}</>); }],
  [276, c => { const E = hall(c.f, 'marble', 372, {w: 9, depth: 11});
    const k = seg(c.u, 0.1, 0.5);
    return shot(c, E, {from: [-2.6, 1.7, -2.2], to: [-1.8, 1.6, -3.0], at: [0.2, 1.25, -6], fov: 42, ap: 4}, <>
      {walk(c, E, 'asaf__walk', [0, -3.2], [0, -4.7], {t1: 0.45, still: 'asaf__sad', face: PI, stride: 1.1})}
      {man(c, E, 'sipahi__guard', -1.2, -6, 0.35)}{man(c, E, 'sipahi2__guard', 1.2, -6, -0.35)}
      {[-1, 1].map(x => <group key={x} position={[x * lerp(1.5, 0.05, k), 1.4, -5.55]} rotation={[0, 0, x * lerp(0.05, 0.72, k)]}><K.Spear p={[0, 0, 0]} len={2.7} /></group>)}</>); }],
  [277, c => { const E = field({sky: 'night', land: 'hills', seed: 373, ground: 'earth', veg: 'forest', clear: 9});
    return shot(c, E, {from: [2.6, 1.2, 3.4], to: [1.7, 1.15, 2.7], at: [0, 0.9, 0], fov: 40, ap: 6}, <>
      {man(c, E, 'pratapraj__sit', 0, 0, 0.5)}<K.Rock p={[0, E.h(0, -0.15), -0.15]} s={[0.55, 0.45, 0.5]} />
      <K.Fire p={[1.0, E.h(1, 1.0), 1.0]} f={c.f} s={0.9} light={26} /></>); }],
  [278, c => { const E = field({sky: 'gold', land: 'valley', seed: 374, ground: 'earth', veg: 'forest', clear: 7});
    return shot(c, E, {from: [-2.6, 2.3, 3.0], to: [-1.4, 1.9, 2.6], at: [0, 0.8, 0], fov: 42, ap: 4}, <>
      {man(c, E, 'pratapraj__crouch', -0.6, -0.5, 0.7)}{man(c, E, 'punja__crouch', 0.8, 0.3, -1.9)}{man(c, E, 'jagmal__stand', 40, 40, 0)}{man(c, E, 'sipahi__think', 0.8, -1.5, -0.5)}
      {[[0, 0.3, 0.2], [0.5, -0.2, 0.14], [-0.4, 0.5, 0.17], [0.25, 0.75, 0.11]].map(([x, z, s], i) => <K.Rock key={i} p={[x, E.h(x, z), z]} s={[s, s, s]} ry={i} />)}
      <K.Sword p={[0.05, E.h(0.05, 0.55) + 0.02, 0.55]} /></>); }],
  [278.5, c => { const E = field({sky: 'hot', land: 'hills', seed: 375, ground: 'ochre', veg: 'sparse', clear: 9});
    return shot(c, E, {from: [3.2, 1.0, 4.8], to: [2.4, 1.3, 4.0], at: [0, 1.0, 0], fov: 44, ap: 4, tint: [1.1, 1.0, 0.85]}, <>
      {walk(c, E, 'mughal__walk', [-2.6, -1.4], [0.2, 0.4], {stride: 0.8})}{walk(c, E, 'mughal2__walk', [-4.2, -0.4], [-1.6, 0.9], {stride: 0.8})}
      {man(c, E, 'mughal__mourn', 1.2, -0.2, 0.9)}{man(c, E, 'mughal2__heart', 2.4, -1.6, -0.4)}{H.lying(c, E, 'mughal__stand', 2.2, 0.8, -1.2)}</>); }],
  [279, c => { const E = field({sky: 'morning', land: 'valley', seed: 376, ground: 'green', veg: 'forest', clear: 8});
    return shot(c, E, {from: [1.6, 1.2, 3.4], to: [0.8, 1.5, 2.8], at: [0, 1.4, 0], fov: 42, ap: 5}, <>
      {man(c, E, 'pratapraj__open', 0, 0.1, 0.15)}{man(c, E, 'sipahi2__stand', -1.6, -1.2, 0.8)}{man(c, E, 'punja__stand', 1.6, -1.0, -0.8)}{man(c, E, 'netsi__stand', -2.6, -2.6, 0.5)}{man(c, E, 'sipahi__stand', 2.7, -2.4, -0.5)}
      <K.Tree p={[-4, E.h(-4, -4), -4]} seed={376} s={1.3} /><K.Tree p={[4.2, E.h(4.2, -3.4), -3.4]} seed={377} banyan /></>); }],
  [279.52, c => { const E = field({sky: 'gold', land: 'pass', seed: 378, ground: 'turmeric', veg: 'forest'});
    const x = -3 * Math.sin(378);
    const t = Math.floor(c.d * 0.28);
    return shot(c, E, {from: [x - 1.4, 3.0, -8], to: [x - 0.6, 2.4, -6], at: [x, 1.0, 1], fov: 48, ap: 3, shake: [t, 0.08]}, <>
      {[-1, 1].map(s => <React.Fragment key={s}>{[0, 1, 2, 3].map(i => <React.Fragment key={i}>{walk(c, E, i % 2 ? 'punja__walk' : 'sipahi__walk', [x + s * (8 + i * 0.3), -1 + i * 1.5], [x + s * 1.9, -1 + i * 1.5], {t0: 0.05, t1: 0.5, stride: 1.7, still: i % 2 ? 'punja__aim' : 'sipahi__slash1', face: -s * PI / 2})}</React.Fragment>)}</React.Fragment>)}
      <K.Falling c={c} env={E} list={Array.from({length: 8}).map((_, i) => ({side: 'mug' as const, x: x - 0.8 + (i % 2) * 1.6, z: -0.8 + Math.floor(i / 2) * 1.5, ry: 0, hit: Math.floor(c.d * (0.48 + i * 0.05)), seed: 3780 + i, move: 0.006}))} />
      <K.Arrows f={c.f} from={[x + 9, 4, 2]} to={[x, 1, 1]} n={16} start={t} /></>); }],
  [280, c => { const E = field({sky: 'morning', land: 'hills', seed: 379, ground: 'green', veg: 'forest', clear: 5});
    return shot(c, E, {from: [3.0, 2.2, 7.4], to: [2.0, 1.8, 8.6], at: [0, 1.0, 0], at2: [0, 1.0, 1.6], fov: 44, ap: 4}, <>
      {walk(c, E, 'punja__walk', [0, 0.4], [0.2, 3.6], {stride: 1.1})}{['sipahi__walk', 'sipahi2__walk', 'netsi__walk', 'ramdas__walk'].map((n, i) => <React.Fragment key={n}>{walk(c, E, n, [(i % 2 ? 0.35 : -0.35), -1.4 - i * 1.4], [(i % 2 ? 0.5 : -0.2), 1.8 - i * 1.4], {stride: 1.1})}</React.Fragment>)}
      {[-3.2, 3.4, -4.6, 4.4].map((x, i) => <K.Tree key={x} p={[x, E.h(x, i * 2 - 3), i * 2 - 3]} seed={379 + i} s={1.1 + (i % 2) * 0.3} />)}</>); }],
  [281, c => { const E = field({sky: 'dusk', land: 'flat', seed: 383, ground: 'earth', veg: 'scrub', clear: 14});
    const t = Math.floor(c.d * 0.3);
    return shot(c, E, {from: [-7.4, 3.0, 7.4], to: [-5.6, 2.6, 6.8], at: [0, 1.2, -1], fov: 46, ap: 3, shake: [t, 0.07]}, <>
      <H.Stockade p={[0, E.h(0, -5), -5]} w={13} f={c.f} seed={383} />
      {walk(c, E, 'sipahi__walk', [3.8, 2.6], [0.8, -0.6], {t1: 0.4, still: 'sipahi__slash1', stride: 1.6})}{man(c, E, 'mughal__guard', 0.4, -1.7, 0.6)}
      {man(c, E, 'punja__crouch', -1.8, 0.6, 2.6)}<K.Sack p={[-1.8, E.h(-1.8, 1.3), 1.3]} seed={383} /><K.Sack p={[-2.5, E.h(-2.5, 0.9), 0.9]} seed={384} />
      {walk(c, E, 'netsi__walk', [-1.0, -1.6], [-4.6, 2.6], {t0: 0.4, stride: 1.6})}<K.Sack p={[lerp(-1.0, -4.6, seg(c.u, 0.4, 1)), E.h(-3, 0.5) + 1.45, lerp(-1.6, 2.6, seg(c.u, 0.4, 1))]} s={0.7} seed={385} /></>); }],
  [281.55, c => { const E = field({sky: 'dusk', land: 'valley', seed: 386, ground: 'green', veg: 'forest', clear: 6});
    return shot(c, E, {from: [-1.2, 1.7, -7], to: [-0.8, 1.9, -6], at: [0, 1.3, 6], fov: 44, ap: 4, fade: 'none'}, <>
      {['sipahi__walk', 'punja__walk', 'sipahi2__walk', 'netsi__walk', 'punja__walk'].map((n, i) => <React.Fragment key={i}>{walk(c, E, n, [-2.6 + i * 1.3, 0.5 - (i % 2)], [-5 + i * 2.6, 13 - (i % 2) * 2], {stride: 1.5})}</React.Fragment>)}
      {[-4, -1.6, 2.2, 4.4].map((x, i) => <K.Tree key={x} p={[x, E.h(x, 8 + (i % 2) * 2), 8 + (i % 2) * 2]} seed={386 + i} s={1.4} />)}
      <K.DustClouds f={c.f} sources={[[0, 0, 7], [-3, 0, 10], [3, 0, 10]]} per={9} size={2.2} opacity={seg(c.u, 0.3, 0.95) * 0.5} color="#a89878" /></>); }],
  [282, c => { const E = field({sky: 'gold', land: 'hills', seed: 390, ground: 'earth', veg: 'scrub', clear: 4});
    return shot(c, E, {from: [-13, 6.4, -15], to: [-5, 7.0, -17], at: [1, 2.4, 9], fov: 48, ap: 0}, <>
      {[[-9, 8, 0.3], [-2.5, 3, -0.2], [5, 7, -0.6], [12, 13, -0.9], [2, 17, 0.1], [-13, 19, 0.6]].map(([x, z, ry], i) => (
        <React.Fragment key={i}>{mounted(c, E, `rajhorse${i % 3}`, 'pratap__ride', x, z, ry + PI, {rate: 0.05, phase: i * 3, s: 1.15})}<K.Parasol p={[x, E.h(x, z) + 1.7, z + 0.4]} pole={2.3} s={1.15} /></React.Fragment>))}
      {man(c, E, 'mughal__point', -4, -8, 0.3)}{man(c, E, 'mughal2__think', -2.6, -8.8, 0.6)}{man(c, E, 'ghazi__think', -5.6, -8.4, 0.1)}</>); }],
  [283, c => { const E = field({sky: 'night', land: 'flat', seed: 391, ground: 'earth', veg: 'scrub', clear: 18});
    return shot(c, E, {from: [-12, 11, -13], to: [-8, 13, -15], at: [0, 0.5, 0], fov: 46, ap: 1, exp: 1.12}, <>
      {[[0, -5.5, 0], [0, 5.5, PI], [-6.5, 0, PI / 2], [6.5, 0, -PI / 2]].map(([x, z, ry], i) => <H.Stockade key={i} p={[x, E.h(x, z), z]} w={11} ry={ry} f={c.f} seed={391 + i} />)}
      <K.Fire p={[0, E.h(0, 0), 0]} f={c.f} light={26} />
      {H.ring(c, E, ['mughal__sit', 'mughal2__crouch', 'mughal__guard', 'mughal2__sad'], 0, 0, 2.8, 9)}
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * PI / 4 + 0.4, x = Math.sin(a) * 12.5, z = Math.cos(a) * 12.5; return <React.Fragment key={i}>{man(c, E, i % 2 ? 'punja__aim' : 'sipahi__guard', x, z, faceTo(x, z, 0, 0))}<K.Fire p={[x + 1, E.h(x + 1, z), z]} f={c.f} s={0.5} light={8} seed={i} /></React.Fragment>; })}</>); }],
  [284, c => { const E = hall(c.f, 'stone', 392, {w: 9, depth: 9, carpet: false});
    return shot(c, E, {from: [2.4, 1.9, -2.8], to: [1.4, 1.6, -3.4], at: [-0.1, 0.8, -5.6], fov: 42, ap: 4}, <>
      <K.Chest p={[0, 0, -5.0]} open={1} full={false} /><K.Coins p={[0, 0.06, -4.3]} n={4} r={0.14} seed={392} h={0.01} />
      {man(c, E, 'pratapraj__think', -0.9, -6, 0.6)}{man(c, E, 'jhala__stand', 1.5, -6.6, -0.5)}{man(c, E, 'punja__stand', 2.4, -5.6, -1.2)}
      <H.Rack p={[-2.8, 0, -7]} ry={0.5} n={4} /></>); }],
  [285, c => { const E = field({sky: 'gold', land: 'valley', seed: 393, ground: 'ochre', veg: 'forest', clear: 9});
    return shot(c, E, {from: [-2.6, 1.0, 5.4], to: [-1.6, 1.5, 6.0], at: [0, 1.5, 0], at2: [0, 1.5, 1.4], fov: 44, ap: 4}, <>
      {walk(c, E, 'bhama__walk', [0, -1.6], [0, 1.8], {stride: 1.1})}
      {[[-1.7, -4.4], [1.8, -5.4]].map(([x, z], i) => <React.Fragment key={i}><H.Cart p={[x, E.h(x, z + c.u * 2.4), z + c.u * 2.4]} load={i ? 'grain' : 'coins'} roll={c.f * 0.06} seed={393 + i} /><K.Model a={c.a[`rajhorse${i}`]} frame={c.f * 0.3 + i * 5} position={[x, E.h(x, z + c.u * 2.4 + 2.6), z + c.u * 2.4 + 2.6]} /></React.Fragment>)}</>); }],
  [286, c => { const E = field({sky: 'gold', land: 'valley', seed: 395, ground: 'earth', veg: 'forest', clear: 9});
    return shot(c, E, {from: [2.8, 1.6, 3.0], to: [1.6, 1.15, 2.5], at: [0, 0.8, 0], fov: 40, ap: 5}, <>
      {man(c, E, 'bhama__kneel', -0.75, 0, 1.45)}{man(c, E, 'pratapraj__stand', 0.85, -0.1, -1.45)}
      <K.Chest p={[0.05, E.h(0.05, 0.55), 0.55]} open={seg(c.u, 0, 0.35)} s={0.8} />
      <K.Coins p={[0.05, E.h(0.05, 0.95), 0.95]} n={Math.floor(30 + c.u * 220)} r={0.42} seed={395} h={0.05 + c.u * 0.1} />
      <group position={[0.05, E.h(0, 0.9) + 0.75, 0.9]}><H.Stream p={[0, 0, 0]} f={c.f} fall={0.7} n={50} color="#f0c040" size={0.018} spread={0.08} /></group></>); }],
  [286.52, c => { const E = field({sky: 'gold', land: 'valley', seed: 396, ground: 'ochre', veg: 'scrub', clear: 10});
    return shot(c, E, {from: [-4.4, 3.6, 7.0], to: [-2.0, 4.2, 7.6], at: [0, 0.8, -0.4], fov: 44, ap: 3}, <>
      {man(c, E, 'bhama__namaste', -0.8, -0.2, 1.3)}{man(c, E, 'pratapraj__heart', 0.8, -0.2, -1.3)}
      {[[-2.6, 0.8], [-1.6, 1.8], [-0.4, 2.2], [0.9, 1.9], [2.1, 1.1], [3.0, 0]].map(([x, z], i) => i % 2 ? <K.Chest key={i} p={[x, E.h(x, z), z]} open={1} s={0.85} ry={-x * 0.2} /> : <React.Fragment key={i}><K.Sack p={[x, E.h(x, z), z]} seed={396 + i} open={i % 4 === 0} /><K.Coins p={[x, E.h(x, z + 0.5), z + 0.5]} n={90} r={0.3} seed={400 + i} /></React.Fragment>)}
      {['jhala__stand', 'punja__stand', 'sipahi__stand', 'netsi__stand'].map((n, i) => <React.Fragment key={n}>{man(c, E, n, -2.8 + i * 1.8, -2.4 - (i % 2) * 0.6, 0.1)}</React.Fragment>)}</>); }],
  [287, c => { const E = field({sky: 'morning', land: 'valley', seed: 397, ground: 'earth', veg: 'scrub', clear: 26});
    return shot(c, E, {from: [-9, 3.0, 10], to: [-3, 5.4, 13], at: [0, 1.2, -3], fov: 48, ap: 2}, <>
      {troops(c, E, {side: 'raj', x: -5, z: 3, rows: 7, cols: 7, speed: 0.012, seed: 3970}, {side: 'raj', x: 5, z: 3, rows: 7, cols: 7, speed: 0.012, riders: 3, seed: 3971})}
      {man(c, E, 'pratapraj__raise', 0, 6, 0)}{[-10, -1.4, 1.4, 10].map(x => <K.Flag key={x} f={c.f} p={[x, E.h(x, 4), 4]} h={5} />)}</>); }],
];

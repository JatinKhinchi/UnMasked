// Chapter 8: the battle of 18 June 1576 opens (sentences 158-183)
import React from 'react';
import * as K from './kit';
import * as H from './h';
const {shot, man, walk, mounted, ride, troops, field, hall, table, mapShot, faceTo, rnd, seg, clamp, tusker} = K;

// x of the middle of the pass at depth z
const mid = (seed: number, z: number) => -3 * Math.sin(z * 0.018 + seed);
const pass = (c: K.C, seed: number, sky: 'gold' | 'dawn' | 'day' | 'hot' | 'dusk' | 'night' = 'gold', clear = 0) => field({sky, land: 'pass', seed, ground: 'turmeric', veg: 'scrub', clear});
const rush = (c: K.C, E: K.Env, side: 'raj' | 'mug', x: number, z: number, ry: number, speed: number, seed: number, rows = 4, cols = 5, riders = 0) =>
  troops(c, E, {side, x, z, rows, cols, dx: 1.3, dz: 1.7, ry, speed, seed, riders});

export const c08: K.Cut[] = [
  [158, c => { const E = field({sky: 'gold', land: 'valley', seed: 201, ground: 'ochre', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [3.2, 1.1, 4.6], to: [2.0, 1.6, 4.0], at: [0, 2.0, 0], fov: 40, ap: 5}, <>
      {mounted(c, E, 'horse_jhala', 'jhala', 0, 0, 0.45, {rate: 0.05})}<K.Flag f={c.f} p={[-2.2, E.h(-2.2, -1.6), -1.6]} h={4.6} />{man(c, E, 'sipahi__stand', 2.4, -2.4, -0.4)}</>); }],
  [158.28, c => { const E = field({sky: 'gold', land: 'valley', seed: 202, ground: 'ochre', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [-1.6, 1.2, 2.8], to: [-0.9, 1.5, 2.3], at: [0, 1.75, 0], fov: 38, ap: 6}, <>
      {man(c, E, 'krishnadas__raise', 0, 0, -0.25)}{troops(c, E, {side: 'raj', z: -4.5, rows: 3, cols: 9, seed: 2020})}<K.Flag f={c.f} p={[1.8, E.h(1.8, -1.8), -1.8]} h={4} /></>); }],
  [158.52, c => { const E = field({sky: 'gold', land: 'hills', seed: 203, ground: 'earth', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [2.4, 1.6, 2.2], to: [1.5, 1.6, 2.6], at: [0, 1.4, 0], fov: 38, ap: 5}, <>
      {man(c, E, 'netsi__guard', 0, 0, 0.55)}<H.Rack p={[-2.4, 0, -1.6]} ry={0.5} n={7} />{man(c, E, 'sipahi2__stand', -1.4, -3, 0.4)}</>); }],
  [158.76, c => { const E = field({sky: 'gold', land: 'flat', seed: 204, ground: 'ochre', veg: 'sparse', clear: 9});
    return shot(c, E, {from: [-2.6, 1.7, 3.2], to: [-1.6, 1.55, 2.6], at: [0, 1.35, 0], fov: 38, ap: 5}, <>
      {man(c, E, 'ramshah__stand', 0, 0, -0.45)}{man(c, E, 'tomar1__stand', -1.3, -2.2, 0.1)}{man(c, E, 'tomar2__stand', 0.5, -2.6, -0.1)}{man(c, E, 'tomar3__stand', 2.0, -2.4, -0.3)}
      <K.Tent p={[4, E.h(4, -7), -7]} c2="#c8641e" /><K.Tent p={[-4.6, E.h(-4.6, -9), -9]} c2="#c8641e" /></>); }],
  [159, c => { const E = pass(c, 205, 'gold');
    const x0 = mid(205, 0) + 11;
    return shot(c, E, {from: [mid(205, 8) - 2, 1.6, 9], to: [mid(205, 6) - 1, 2.0, 7], at: [x0, 0.6, -2], fov: 40, ap: 4}, <>
      {Array.from({length: 9}).map((_, i) => { const x = x0 - 1.5 + rnd(i + 205) * 5, z = 3 - i * 1.3; return <React.Fragment key={i}>{man(c, E, i % 3 ? 'punja__aim' : 'punja__crouch', x, z, -1.45 + rnd(i) * 0.3)}<K.Rock p={[x - 0.9, E.h(x - 0.9, z + 0.3), z + 0.3]} s={[0.5, 0.55, 0.5]} ry={i} /></React.Fragment>; })}</>); }],
  [160, c => { const E = field({sky: 'dusk', land: 'flat', seed: 206, ground: 'earth', veg: 'none', clear: 10});
    return shot(c, E, {from: [-0.8, 0.5, 6.2], to: [-0.4, 0.9, 4.4], at: [0, 2.0, 0], fov: 42, ap: 4, fade: 'dip'}, <>
      {mounted(c, E, 'horse_hakim', 'hakim', 0, -0.6 + seg(c.u, 0, 0.6) * 0.9, 0.12, {rate: 0.1})}
      <K.DustClouds f={c.f} sources={[[-1.6, 0, -1], [1.6, 0, -0.5], [0, 0, -2.5]]} per={9} size={1.7} opacity={0.6 * (1 - seg(c.u, 0.3, 1) * 0.6)} /></>); }],
  [161, c => { const E = hall(c.f, 'stone', 161, {w: 10, depth: 11});
    return shot(c, E, {from: [-1.8, 1.7, -3], to: [-0.6, 1.55, -4], at: [0, 1.2, -7.4], fov: 40, ap: 3, tint: [1.08, 0.96, 0.82]}, <>
      <K.Throne p={[0, 0.3, -8]} dais={3} />{man(c, E, 'shersha__throne', 0, -8.1, 0, {y: 0.3})}
      {man(c, E, 'hakim__stand', -2.0, -6.2, 0.9)}{man(c, E, 'ghazi__bow', 2.0, -6.4, -2.3)}</>); }],
  [162, c => { const E = field({sky: 'morning', land: 'valley', seed: 207, ground: 'ochre', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [-2.8, 1.8, 3.6], to: [-1.7, 1.55, 2.9], at: [0, 1.25, 0], fov: 40, ap: 4}, <>
      {man(c, E, 'hakim__offer', -0.6, 0, 1.45)}{man(c, E, 'pratapraj__stand', 0.65, 0, -1.45)}
      <K.Flag f={c.f} p={[0.2, E.h(0.2, -1.6), -1.6]} h={4.4} s={1.3} />{man(c, E, 'jhala__stand', 2.2, -2.2, -0.5)}{man(c, E, 'sipahi__stand', -2.6, -2.6, 0.6)}</>); }],
  [163, c => { const E = field({sky: 'overcast', land: 'flat', seed: 208, ground: 'sand', veg: 'none', clear: 80});
    return shot(c, E, {from: [2.4, 2.8, -4.6], to: [1.4, 2.6, -3.6], at: [-0.5, 1.2, 30], fov: 42, ap: 3}, <>
      {man(c, E, 'pratapraj__behind', 0, 0, 0)}{man(c, E, 'jhala__behind', -1.5, -0.5, 0.1)}
      {troops(c, E, {side: 'mug', x: -14, z: 34, rows: 8, cols: 12, seed: 2080}, {side: 'mug', x: 6, z: 34, rows: 8, cols: 12, riders: 3, seed: 2081}, {side: 'mug', x: 26, z: 38, rows: 6, cols: 10, seed: 2082})}</>); }],
  [164, c => { const E = hall(c.f, 'dim', 164, {w: 9, depth: 9});
    return shot(c, E, {from: [0.4, 3.2, -3.4], to: [-0.2, 2.5, -3.9], at: [0, 0.6, -5.5], fov: 40, ap: 4}, <>
      <K.LowTable p={[0, 0, -5.4]} w={2.6} d={1.8} /><H.SandTable p={[0, 0.48, -5.4]} b={[[1.0, -0.15], [1.05, 0.15], [0.85, 0]]} a={[[-0.75, -0.1], [-0.75, 0.15]]} arrow={seg(c.u, 0.2, 0.85)} />
      {man(c, E, 'pratapraj__point', -0.2, -6.9, 0.05)}<K.Lamp f={c.f} position={[1.9, 1.2, -5.8]} power={14} seed={164} shadow /></>); }],
  [165, c => { const E = pass(c, 209, 'gold', 8);
    const x = mid(209, 0);
    return shot(c, E, {from: [x + 1.9, 1.0, 1.9], to: [x + 1.2, 0.75, 1.4], at: [x, 0.62, 0], fov: 40, ap: 7}, <>
      {man(c, E, 'sipahi__crouch', x - 0.5, -0.2, 1.4)}<H.Stream p={[x + 0.12, E.h(x, 0) + 0.85, 0.05]} f={c.f} fall={0.85} n={180} size={0.014} spread={0.07} />
      <H.Mound p={[x + 0.12, E.h(x, 0) - 0.05, 0.05]} s={[0.34, 0.16, 0.34]} c="#e6b838" />
      <K.Rock p={[x + 1.1, E.h(x + 1.1, -1), -1]} s={[0.4, 0.3, 0.35]} c="#d8a030" /></>); }],
  [166, c => { const E = pass(c, 210, 'day');
    return shot(c, E, {from: [mid(210, -16), 15, -17], to: [mid(210, -9), 12, -10], at: [mid(210, 9), 0, 9], fov: 46, ap: 1}, <>
      {[0, 1, 2, 3].map(i => <React.Fragment key={i}>{troops(c, E, {side: 'mug', x: mid(210, 8 + i * 7), z: 8 + i * 7, rows: 3, cols: 7 - (i === 0 ? 3 : 0), dx: 1.05, dz: 1.8, speed: 0.012, seed: 2100 + i, riders: i % 2 ? 6 : 0})}</React.Fragment>)}</>); }],
  [167, c => { const E = pass(c, 211, 'dawn');
    return shot(c, E, {from: [mid(211, -14), 3.2, -15], to: [mid(211, -12), 6.4, -13], at: [mid(211, 18) + 6, 4, 18], at2: [mid(211, 18) + 6, 6.5, 18], fov: 52, ap: 0, fade: 'flash', exp: 0.9 + seg(c.u, 0, 0.7) * 0.2}, <>
      <K.Flag f={c.f} p={[mid(211, -4) - 2.5, E.h(mid(211, -4) - 2.5, -4), -4]} h={4.6} /></>); }],
  [168, c => { const E = field({sky: 'night', land: 'flat', seed: 212, ground: 'earth', veg: 'sparse', clear: 9});
    return shot(c, E, {from: [-5.5, 2.2, 5], to: [-2, 2.0, 5.4], at: [0, 1.1, -1], fov: 46, ap: 3, exp: 1.1}, <>
      <K.Tent p={[-2.5, E.h(-2.5, -5), -5]} c2="#c8641e" /><K.Tent p={[3.5, E.h(3.5, -4), -4]} c2="#c8641e" />
      {walk(c, E, 'sipahi__walk', [-4, -0.5], [1, -0.8], {stride: 1.1})}{walk(c, E, 'sipahi2__walk', [3.6, 0.4], [0, 0.8], {stride: 1.1})}
      {man(c, E, 'gaon__crouch', 1.8, -1.8, -0.6)}{mounted(c, E, 'rajhorse0', 'rajrider0', -0.2, -3, 1.3, {rate: 0.06})}
      <K.Fire p={[0.6, E.h(0.6, -1.4), -1.4]} f={c.f} light={24} /><K.Fire p={[-5, E.h(-5, -3), -3]} f={c.f} light={16} seed={3} /></>); }],
  [169, c => { const E = field({sky: 'dawn', land: 'flat', seed: 213, ground: 'ochre', veg: 'none', clear: 40});
    const k = seg(c.u, 0.05, 0.95) * 6;
    return shot(c, E, {from: [0, 20, -18], to: [0, 24, -20], at: [0, 0, 4], fov: 48, ap: 0}, <>
      {troops(c, E, {side: 'raj', x: -k * 0.35, z: 8 + k, rows: 5, cols: 14, riders: 4, seed: 2130, speed: 0.001})}
      {troops(c, E, {side: 'raj', x: k * 0.35, z: -2 - k * 0.5, rows: 6, cols: 14, riders: 5, seed: 2131, speed: 0.001})}
      <K.Flag f={c.f} p={[0, E.h(0, 9 + k), 9 + k]} h={4} /><K.Flag f={c.f} p={[0, E.h(0, -1), -1]} h={4} /></>); }],
  [170, c => { const E = pass(c, 214, 'dawn', 6);
    const x = mid(214, 0);
    return shot(c, E, {from: [x + 2.6, 1.2, 5.2], to: [x + 1.6, 1.7, 4.4], at: [x, 2.0, 0], fov: 42, ap: 4}, <>
      {mounted(c, E, 'horse_hakim', 'hakim__ridesword', x, -1 + c.u * 1.4, 0, {rate: 0.14})}
      {rush(c, E, 'raj', mid(214, -7), -7, 0, 0.012, 2140, 4, 6, 4)}</>); }],
  [170.5, c => { const E = pass(c, 215, 'dawn', 6);
    return shot(c, E, {from: [mid(215, 5) - 2.6, 1.7, 5.4], to: [mid(215, 7) - 1.6, 1.6, 6.8], at: [mid(215, 0), 1.3, 0], at2: [mid(215, 2), 1.3, 2], fov: 44, ap: 4}, <>
      {['ramdas__walk', 'krishnadas__walk', 'netsi__walk'].map((n, i) => <React.Fragment key={n}>{walk(c, E, n, [mid(215, 0) - 1.5 + i * 1.5, -2.2 + (i === 1 ? 0.5 : 0)], [mid(215, 0) - 1.5 + i * 1.5, 1.8 + (i === 1 ? 0.5 : 0)], {stride: 1.25})}</React.Fragment>)}
      {rush(c, E, 'raj', mid(215, -6), -6, 0, 0.018, 2150, 4, 6)}<K.Flag f={c.f} p={[mid(215, -4) + 3, E.h(mid(215, -4) + 3, -4), -4]} h={4.2} /></>); }],
  [171, c => { const E = pass(c, 216, 'gold', 7);
    const x = mid(216, 0);
    return shot(c, E, {from: [x - 3.4, 1.4, 5], to: [x - 1.6, 1.6, 4.6], at: [x, 1.9, 0], fov: 42, ap: 4}, <>
      {mounted(c, E, 'chetak_stand', 'pratap__ride', x, 0, -0.15, {rate: 0})}
      {mounted(c, E, 'rajhorse1', 'ramshah__ride', x + 2.3, -1.4, -0.2, {rate: 0.05, phase: 3})}
      {mounted(c, E, 'horse_jhala', 'jhala', x - 2.3, -1.4, 0.1, {rate: 0.05, phase: 7})}
      <K.Flag f={c.f} p={[x + 0.4, E.h(x, -3.4), -3.4]} h={5} s={1.3} />{rush(c, E, 'raj', mid(216, -7), -7, 0, 0, 2160, 4, 7)}</>); }],
  [172, c => { const E = pass(c, 217, 'dawn', 6);
    const x = mid(217, 0);
    const beat = Math.floor(c.f / 6) % 2;
    return shot(c, E, {from: [x - 1.9, 1.0, 2.9], to: [x - 1.0, 1.35, 2.3], at: [x, 1.15, 0], at2: [x, 1.45, 0], fov: 40, ap: 6, shake: [Math.floor(c.d * 0.25), 0.03]}, <>
      {man(c, E, beat ? 'sipahi2__drum0' : 'sipahi2__drum1', x, -0.45, 0, {idle: 0})}<K.Nagada p={[x - 0.45, E.h(x, 0.15) + 0.05, 0.15]} s={0.72} hit={c.f % 12} /><K.Nagada p={[x + 0.45, E.h(x, 0.15) + 0.05, 0.15]} s={0.72} hit={(c.f + 6) % 12} />
      {man(c, E, 'purohit__offer', x + 1.5, -1.2, -0.5)}<K.Conch p={[x + 1.27, E.h(x + 1.5, -1.2) + 1.42, -0.82]} />
      {troops(c, E, {side: 'raj', x: mid(217, -6), z: -5, rows: 3, cols: 6, seed: 2170})}</>); }],
  [173, c => { const E = pass(c, 218, 'gold');
    return shot(c, E, {from: [mid(218, -5) + 2.4, 2.0, -5], to: [mid(218, -4) + 1.6, 2.2, -4], at: [mid(218, 6), 1.5, 6], at2: [mid(218, 3), 1.5, 3], fov: 44, ap: 3}, <>
      {ride(c, E, 'mughorse1', 'syed__ride', [mid(218, 11), 11], [mid(218, 2), 2], {rate: 0.22})}
      {troops(c, E, {side: 'mug', x: mid(218, 15), z: 15, rows: 5, cols: 6, dx: 1.25, speed: 0.045, riders: 4, seed: 2180})}
      <K.Flag f={c.f} kind="mughal2" p={[mid(218, 10) + 2.6, E.h(mid(218, 10) + 2.6, 10), 10 - c.u * 4]} h={3.6} /></>); }],
  [174, c => { const E = pass(c, 219, 'gold');
    const x = mid(219, 0) + 11.5;
    return shot(c, E, {from: [x + 2.6, 2.4, -3.8], to: [x + 1.8, 2.0, -2.8], at: [mid(219, 6), 0.5, 6], fov: 46, ap: 4}, <>
      {[0, 1, 2, 3, 4].map(i => <React.Fragment key={i}>{man(c, E, i % 2 ? 'punja__crouch' : 'punja__aim', x - 0.9 + rnd(i) * 1.2, -1 + i * 1.35, faceTo(x, -1 + i * 1.35, mid(219, 8), 8))}</React.Fragment>)}
      {[0, 1, 2].map(i => <K.Rock key={i} p={[x - 2.2, E.h(x - 2.2, i * 2 + 1), i * 2 + 1]} s={[0.8, 0.8, 0.7]} ry={i * 2} />)}
      {troops(c, E, {side: 'mug', x: mid(219, 9), z: 12, rows: 6, cols: 7, dx: 1.3, speed: 0.025, riders: 5, seed: 2190})}</>); }],
  [175, c => { const E = pass(c, 220, 'gold');
    return shot(c, E, {from: [mid(220, -4) + 4.6, 1.3, -3], to: [mid(220, 4) + 3.8, 1.5, 5], at: [mid(220, -1), 1.7, -1], at2: [mid(220, 8), 1.7, 8], fov: 46, ap: 3, lin: true, shake: [2, 0.05]}, <>
      {ride(c, E, 'horse_hakim', 'hakim__ridesword', [mid(220, -3), -3], [mid(220, 7), 7], {rate: 0.75})}
      {[-1.7, 1.8].map((dx, i) => <React.Fragment key={i}>{ride(c, E, `rajhorse${i}`, `rajrider${i}`, [mid(220, -6) + dx, -6 - i], [mid(220, 4) + dx, 4 - i], {rate: 0.75, phase: i * 5 + 3})}</React.Fragment>)}
      {troops(c, E, {side: 'raj', x: mid(220, -12), z: -12, rows: 4, cols: 6, speed: 0.11, seed: 2200})}
      <K.DustClouds f={c.f} sources={[[mid(220, 0), 0, -2], [mid(220, 2), 0, 2]]} per={10} size={1.8} opacity={0.45} /></>); }],
  [176, c => { const E = pass(c, 221, 'gold', 7);
    const x = mid(221, 4);
    return shot(c, E, {from: [x + 3.4, 3.8, -2.2], to: [x + 3.0, 3.2, 0.4], at: [x, 1.0, 5], fov: 48, ap: 2, shake: [Math.floor(c.d * 0.3), 0.08]}, <>
      {ride(c, E, 'horse_hakim', 'hakim__ridesword', [x, -3], [x + 0.2, 6], {t1: 0.8, rate: 0.7})}
      <K.Falling c={c} env={E} list={Array.from({length: 18}).map((_, i) => ({side: 'mug' as const, x: x - 3 + (i % 6) * 1.2, z: 4 + Math.floor(i / 6) * 1.6, ry: Math.PI, hit: Math.floor(c.d * (0.24 + Math.floor(i / 6) * 0.14 + rnd(i) * 0.1)), seed: 2210 + i}))} />
      {rush(c, E, 'raj', mid(221, -6), -6, 0, 0.07, 2211, 4, 6)}
      <K.DustClouds f={c.f} sources={[[x - 1.5, 0, 4], [x + 1.5, 0, 6]]} per={8} size={1.4} opacity={0.4} /></>); }],
  [177, c => { const E = pass(c, 222, 'hot');
    const x = mid(222, 0);
    return shot(c, E, {from: [x + 2.6, 0.55, 2.8], to: [x + 1.8, 0.7, 2.2], at: [x, 0.6, 0], fov: 46, ap: 5}, <>
      {H.topple(c, E, 'mughal__guard', x - 0.2, -0.2, 2.6, Math.floor(c.d * 0.35))}{man(c, E, 'mughal2__crouch', x + 0.9, -1.8, -2.4)}
      {walk(c, E, 'mughal__walk', [x - 2.4, -2.5], [x - 1.0, 0.4], {stride: 1.0})}
      {Array.from({length: 16}).map((_, i) => { const px = x - 2.6 + rnd(i + 222) * 5.4, pz = -2.4 + rnd(i + 223) * 4.4; return <K.Rock key={i} p={[px, E.h(px, pz), pz]} s={[0.16 + rnd(i) * 0.22, 0.2 + rnd(i + 1) * 0.3, 0.2]} ry={i} c={i % 3 ? '#a07a40' : '#7a5a34'} />; })}
      {Array.from({length: 9}).map((_, i) => { const px = x - 3 + rnd(i + 224) * 6, pz = -3 + rnd(i + 225) * 5; return <group key={`t${i}`} position={[px, E.h(px, pz), pz]}>{Array.from({length: 11}).map((_, j) => <mesh key={j} position={[0, 0.22, 0]} rotation={[rnd(i * 11 + j) * 2 - 1, j, rnd(i * 13 + j) * 2 - 1]}><coneGeometry args={[0.014, 0.6, 4]} /><meshStandardMaterial color="#4a4020" /></mesh>)}</group>; })}</>); }],
  [178, c => { const E = pass(c, 223, 'hot');
    const x = mid(223, 0);
    return shot(c, E, {from: [x - 4.2, 2.4, -6], to: [x - 3.6, 2.2, -1], at: [x, 1.1, 0], at2: [x, 1.1, 5], fov: 46, ap: 3}, <>
      {troops(c, E, {side: 'mug', x, z: -4, rows: 5, cols: 6, dx: 1.2, ry: 0, speed: 0.075, seed: 2230})}
      {rush(c, E, 'raj', mid(223, -13), -13, 0, 0.07, 2231, 3, 6, 4)}
      <K.DustClouds f={c.f} sources={[[x, 0, -5], [x + 1, 0, -2]]} per={10} size={1.8} opacity={0.45} /></>); }],
  [178.52, c => { const E = pass(c, 224, 'hot');
    const x = mid(224, 0);
    return shot(c, E, {from: [x + 4.2, 2.2, -2.4], to: [x + 3.4, 2.5, -1.4], at: [x, 1.7, 2.4], fov: 44, ap: 3, shake: [Math.floor(c.d * 0.42), 0.09]}, <>
      {mounted(c, E, 'mughorse0', 'asaf__ride', x - 1.1, 3.4, Math.PI + 0.2, {rate: 0.12})}{mounted(c, E, 'mughorse2', 'jagannath__ride', x + 1.2, 3.9, Math.PI - 0.25, {rate: 0.14, phase: 5})}
      {troops(c, E, {side: 'mug', x, z: -5, rows: 3, cols: 5, dx: 1.1, ry: 0, speed: 0.06, seed: 2240})}
      {troops(c, E, {side: 'mug', x: mid(224, 7), z: 7, rows: 3, cols: 6, dx: 1.2, speed: 0, seed: 2241})}
      <K.DustClouds f={c.f} sources={[[x, 0, 1], [x + 1.6, 0, 2]]} per={8} size={1.5} opacity={0.4} /></>); }],
  [179, c => { const E = field({sky: 'hot', land: 'valley', seed: 225, ground: 'turmeric', veg: 'scrub', clear: 26});
    return shot(c, E, {from: [-3, 13, -13], to: [1, 15, -14], at: [0, 0, 2], fov: 48, ap: 0}, <>
      {[0, 1, 2, 3, 4, 5].map(i => { const a = -1.9 + i * 0.75 + rnd(i) * 0.4; return <React.Fragment key={i}>{troops(c, E, {side: 'mug', x: Math.sin(a) * 3.5, z: 2 + Math.cos(a) * 2.5, rows: 2, cols: 4, dx: 1.4, ry: a, speed: 0.055 + rnd(i + 1) * 0.02, seed: 2250 + i, riders: i % 3 === 1 ? 4 : 0})}</React.Fragment>; })}
      {mounted(c, E, 'mughorse1', 'lunkaran__ride', -0.4, 2.2 + c.u * 6, 0.1, {rate: 0.5})}
      <K.DustClouds f={c.f} sources={[[-4, 0, 3], [4, 0, 4], [0, 0, 6]]} per={8} size={2} opacity={0.4} /></>); }],
  [180, c => { const E = pass(c, 226, 'gold', 7);
    return shot(c, E, {from: [mid(226, 9) - 1.6, 1.9, 10], to: [mid(226, 11) - 1.3, 2.2, 12], at: [mid(226, -1), 2.0, -1], at2: [mid(226, 5), 2.0, 5], fov: 48, ap: 2, shake: [3, 0.06]}, <>
      {ride(c, E, 'chetak_gallop', 'pratap__ridesword', [mid(226, -4), -4], [mid(226, 7), 7], {rate: 0.7, phase: 2})}
      {[-2.2, 2.3].map((dx, i) => <React.Fragment key={i}>{ride(c, E, `rajhorse${i + 1}`, `rajrider${i + 1}`, [mid(226, -8) + dx, -8 - i], [mid(226, 3) + dx, 3 - i], {rate: 0.7, phase: i * 4})}</React.Fragment>)}
      {troops(c, E, {side: 'raj', x: mid(226, -14), z: -14, rows: 4, cols: 6, speed: 0.11, seed: 2260})}
      <K.DustClouds f={c.f} sources={[[mid(226, -3), 0, -3], [mid(226, 1), 0, 1]]} per={11} size={2.1} opacity={0.5} /></>); }],
  [180.36, c => { const E = pass(c, 227, 'gold');
    const x = mid(227, 0);
    const T = c.f - Math.floor(c.d * 0.45);
    return shot(c, E, {from: [x + 4.0, 1.8, 2.6], to: [x + 3.2, 2.0, 1.8], at: [x, 1.9, 0.6], fov: 40, ap: 6, shake: [Math.floor(c.d * 0.45), 0.13]}, <>
      {mounted(c, E, 'chetak_gallop', 'pratap_strike', x - 0.5, -0.4, 0.1, {rate: 0.45})}
      <K.Falling c={c} env={E} list={[{side: 'mug', x: x + 0.3, z: 1.5, ry: Math.PI + 0.3, hit: Math.floor(c.d * 0.45), seed: 2270, move: 0.01}, {side: 'mug', x: x - 1.4, z: 2.3, ry: Math.PI - 0.2, hit: Math.floor(c.d * 0.7), seed: 2271, move: 0.012}]} />
      <K.Trail pts={[[x + 0.3, E.h(x, 0) + 3.2, 0.2], [x + 0.7, E.h(x, 0) + 2.6, 1.0], [x + 0.4, E.h(x, 0) + 1.5, 1.5]]} head={(T + 5) / 7} fade={T < 3 ? 1 : 1 - (T - 3) / 8} width={0.26} />
      <K.Spray t={T / 30} a={[x + 0.3, E.h(x, 0) + 1.5, 1.4]} b={[x + 0.3, E.h(x, 0) + 1.2, 1.5]} ground={E.h(x, 1.5)} n={220} seed={2272} />
      {rush(c, E, 'mug', mid(227, 6), 6, Math.PI, 0, 2273, 4, 6)}{rush(c, E, 'raj', mid(227, -7), -7, 0, 0.05, 2274, 3, 6, 3)}
      <K.DustClouds f={c.f} sources={[[x - 0.5, 0, -1.6], [x + 0.6, 0, 2]]} per={8} size={1.2} opacity={0.36} /></>); }],
  [180.68, c => { const E = pass(c, 228, 'gold');
    const x = mid(228, 4);
    return shot(c, E, {from: [x - 5, 4.6, -5], to: [x - 4, 4.0, -3], at: [x, 1.0, 5], fov: 46, ap: 2}, <>
      {man(c, E, 'ghazi__guard', x + 0.2, 5.4, Math.PI)}{man(c, E, 'syed__guard', x + 1.7, 6.2, Math.PI + 0.2)}{man(c, E, 'mughal2__guard', x - 1.4, 6.0, Math.PI - 0.2)}
      <K.Falling c={c} env={E} list={Array.from({length: 14}).map((_, i) => ({side: 'mug' as const, x: x - 3 + (i % 7) * 1.05, z: 2.6 + Math.floor(i / 7) * 1.5, ry: Math.PI, hit: Math.floor(c.d * (0.3 + rnd(i + 2280) * 0.55)), seed: 2280 + i, move: 0.004}))} />
      {troops(c, E, {side: 'raj', x: mid(228, -2), z: -1, rows: 4, cols: 6, dx: 1.3, speed: 0.055, riders: 3, seed: 2281})}
      <K.Flag f={c.f} kind="mughal" p={[x + 0.6, E.h(x + 0.6, 7), 7]} h={3.6} fallen={seg(c.u, 0.5, 0.95)} /></>); }],
  [181, c => { const E = field({sky: 'hot', land: 'valley', seed: 229, ground: 'turmeric', veg: 'sparse', clear: 10});
    return shot(c, E, {from: [-1.6, 1.4, -6], to: [-2.2, 1.7, -5], at: [0, 1.6, 1], at2: [0, 1.4, 12], fov: 42, ap: 4}, <>
      {ride(c, E, 'mughorse0', 'ghazi__ride', [0, -1.6], [0.6, 16], {rate: 0.8})}
      {ride(c, E, 'mughorse2', 'mugrider2', [2.2, 0], [3.2, 17], {rate: 0.75, phase: 4})}
      {troops(c, E, {side: 'mug', x: -2.5, z: 1, rows: 4, cols: 4, ry: 0, speed: 0.08, seed: 2290})}
      <K.DustClouds f={c.f} sources={[[0, 0, 3], [1, 0, 8]]} per={10} size={1.9} opacity={0.5} /></>); }],
  [182, c => { const E = field({sky: 'gold', land: 'mouth', seed: 182, ground: 'turmeric', veg: 'sparse', clear: 5, shadow: 60, fog: [80, 330]});
    return shot(c, E, {from: [14, 36, -46], to: [3, 24, -30], at: [0, 1, 6], at2: [0, 0, 16], fov: 50, ap: 0}, <>
      {troops(c, E, {side: 'raj', x: 0, z: -12, rows: 12, cols: 4, dx: 1.5, ry: 0, speed: 0.075, riders: 3, seed: 1820},
        {side: 'raj', x: -3, z: 2, rows: 4, cols: 6, ry: -0.75, speed: 0.07, riders: 3, seed: 1821}, {side: 'raj', x: 3, z: 2, rows: 4, cols: 6, ry: 0.75, speed: 0.07, riders: 3, seed: 1822},
        {side: 'mug', x: 0, z: 36, rows: 6, cols: 10, ry: Math.PI, speed: 0.05, riders: 4, seed: 1823}, {side: 'mug', x: -17, z: 26, rows: 5, cols: 7, ry: 2.4, speed: 0.045, riders: 3, seed: 1824}, {side: 'mug', x: 17, z: 26, rows: 5, cols: 7, ry: -2.4, speed: 0.045, riders: 3, seed: 1825})}
      {tusker(c, E, -8, 30, Math.PI, {rate: 0.25, howdah: 'mugrider0'})}
      <K.DustClouds f={c.f} sources={[[0, 0, 12], [-7, 0, 18], [7, 0, 18], [0, 0, 24], [-12, 0, 24], [12, 0, 24]]} per={9} size={3} opacity={0.45} /></>); }],
  [183, c => { const E = field({sky: 'smoke', land: 'flat', seed: 230, ground: 'earth', veg: 'none', clear: 60});
    return shot(c, E, {from: [-14, 9, -6], to: [-4, 11, -13], at: [2, 0, 6], fov: 50, ap: 1}, <>
      {troops(c, E, {side: 'raj', x: -7, z: 3, rows: 6, cols: 9, speed: 0.018, riders: 4, seed: 2300}, {side: 'mug', x: -5, z: 12, rows: 6, cols: 9, speed: 0.018, riders: 4, seed: 2301}, {side: 'raj', x: 9, z: -1, rows: 5, cols: 8, speed: 0.022, riders: 3, seed: 2302}, {side: 'mug', x: 11, z: 9, rows: 6, cols: 8, speed: 0.022, riders: 3, seed: 2303})}
      <K.Falling c={c} env={E} list={Array.from({length: 26}).map((_, i) => ({side: (i % 2 ? 'mug' : 'raj') as K.Side, x: -10 + rnd(i + 231) * 22, z: 4 + rnd(i + 232) * 7, ry: i % 2 ? Math.PI : 0, hit: Math.floor(rnd(i + 233) * c.d * 0.9), seed: 2310 + i}))} />
      <K.DustClouds f={c.f} sources={[[-7, 0, 8], [0, 0, 6], [8, 0, 4], [3, 0, 12]]} per={9} size={2.6} opacity={0.45} /></>); }],
];

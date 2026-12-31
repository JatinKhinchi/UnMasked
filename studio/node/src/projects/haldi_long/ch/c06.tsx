// Chapter 6: the envoys and Man Singh's meal (sentences 109-131)
import React from 'react';
import * as K from './kit';
import * as H from './h';
const {shot, man, walk, mounted, ride, troops, field, hall, table, mapShot, faceTo, rnd, seg, lerp} = K;

// the chess board Akbar thinks over
const Chess: React.FC<{p: [number, number, number]; move?: number}> = ({p, move = 0}) => (
  <group position={p}>
    <K.Box p={[0, 0, 0]} s={[1.0, 0.06, 1.0]} c="#4a2a14" />
    {Array.from({length: 64}).map((_, i) => <K.Box key={i} p={[-0.385 + (i % 8) * 0.11, 0.033, -0.385 + Math.floor(i / 8) * 0.11]} s={[0.11, 0.006, 0.11]} c={(i + Math.floor(i / 8)) % 2 ? '#e8d8b0' : '#6a2a1c'} />)}
    {[[0, 1], [2, 0], [4, 1], [6, 0], [1, 2], [5, 2]].map(([x, z], i) => <group key={`a${i}`} position={[-0.385 + x * 0.11, 0.035, -0.385 + z * 0.11]}><K.Cyl p={[0, 0.05, 0]} r={0.018} r2={0.035} h={0.1} c="#1f4a38" /><K.Ball p={[0, 0.12, 0]} s={0.022} c="#1f4a38" /></group>)}
    {[[3, 6], [5, 7], [1, 6], [6, 5]].map(([x, z], i) => <group key={`b${i}`} position={[-0.385 + x * 0.11, 0.035, -0.385 + z * 0.11 - (i === 3 ? move * 0.22 : 0)]}><K.Cyl p={[0, 0.05 + (i === 3 ? Math.sin(move * 3.14) * 0.08 : 0), 0]} r={0.018} r2={0.035} h={0.1} c="#d8a040" /><K.Ball p={[0, 0.12 + (i === 3 ? Math.sin(move * 3.14) * 0.08 : 0), 0]} s={0.022} c="#d8a040" /></group>)}
  </group>
);

// the feast on the mound above Udai Sagar
const feast = (c: K.C, seed: number) => field({sky: 'gold', land: 'lake', seed, ground: 'green', veg: 'sparse', f: c.f, clear: 9});
const Spread: React.FC<{y: number; x?: number; z?: number; eaten?: boolean}> = ({y, x = 0, z = 0, eaten}) => (
  <group position={[x, y, z]}>
    <K.LowTable p={[0, 0, 0]} w={1.0} d={0.7} /><K.Thali p={[0, 0.39, 0]} metal="gold" food={!eaten} s={0.75} />
    <K.Goblet p={[0.4, 0.39, -0.2]} metal s={0.7} /><K.Thali p={[-0.36, 0.39, 0.22]} metal="silver" s={0.32} />
  </group>
);

export const c06: K.Cut[] = [
  [109, c => { const E = field({sky: 'night', land: 'flat', seed: 130, ground: 'earth', veg: 'none', clear: 10});
    const t = (c.f % 24) / 24;
    return shot(c, E, {from: [2.6, 1.6, 2.8], to: [1.6, 1.3, 2.2], at: [0, 0.95, 0], fov: 40, ap: 5}, <>
      {man(c, E, t < 0.5 ? 'lohar__hammer0' : 'lohar__hammer1', -0.75, 0, 1.5, {idle: 0})}<K.Anvil p={[0, E.h(0, 0), 0]} />
      <K.Box p={[0.05, E.h(0, 0) + 0.86, 0]} s={[0.62, 0.035, 0.07]} c="#ff7a20" />{t > 0.5 && <K.Sparks p={[0.05, E.h(0, 0) + 0.9, 0]} t={(t - 0.5) * 2} seed={Math.floor(c.f / 24)} />}
      <K.Fire p={[1.7, E.h(1.7, -1.6), -1.6]} f={c.f} s={1.1} light={26} /><H.Rack p={[-2.2, 0, -2]} ry={0.5} /></>); }],
  [109.55, c => { const E = field({sky: 'dawn', land: 'flat', seed: 131, ground: 'earth', veg: 'none'});
    return shot(c, E, {from: [-3.4, 1.5, 2.6], to: [2.4, 1.6, 2.8], at: [-1.4, 0.9, -0.6], at2: [1.4, 0.9, -0.6], fov: 44, ap: 3}, <>
      {[-4, -1.2, 1.6].map((x, i) => <H.Rack key={x} p={[x, E.h(x, -0.8), -0.8]} n={8 - i} ry={0.06 * i} />)}
      {[0, 1, 2, 3, 4, 5].map(i => <K.ShieldProp key={i} p={[-3 + i * 1.2, E.h(0, 0) + 0.35, 0.3]} rx={-0.35} />)}{man(c, E, 'lohar__offer', 3.4, 0.2, -1.2)}</>); }],
  [110, c => { const E = field({sky: 'morning', land: 'flat', seed: 132, ground: 'sand', veg: 'scrub', clear: 12});
    const sw = Math.floor(c.f / 10) % 3;
    return shot(c, E, {from: [-7, 3.4, 7], to: [-3.4, 2.4, 6], at: [0, 1.0, -1], fov: 46, ap: 2}, <>
      {[-4, -1.4, 1.2, 3.8].map((x, i) => <React.Fragment key={x}>{man(c, E, `sipahi__slash${(sw + i) % 3}`, x - 0.55, -0.6 * i + 1, 1.57)}{man(c, E, 'sipahi2__guard', x + 0.55, -0.6 * i + 1, -1.57)}</React.Fragment>)}
      {troops(c, E, {side: 'raj', z: -6, rows: 4, cols: 12, seed: 1100})}<K.Flag f={c.f} p={[-6, E.h(-6, -3), -3]} h={4.6} />
      <K.DustClouds f={c.f} sources={[[0, 0, 0]]} per={8} size={1.6} opacity={0.35} /></>); }],
  [110.55, c => { const E = field({sky: 'gold', land: 'flat', seed: 133, ground: 'ochre', veg: 'sparse', clear: 10});
    return shot(c, E, {from: [1.8, 1.1, 3.8], to: [0.8, 1.35, 3], at: [0, 1.2, 0], fov: 42, ap: 4}, <>
      {man(c, E, 'kisan__raise', -1.0, 0, 0.4)}{man(c, E, 'gaon__raise', 0.1, 0.3, 0.1)}{man(c, E, 'bachcha1__raise', 0.95, 0.6, -0.3)}{man(c, E, 'vyapari__raise', 1.8, -0.4, -0.4)}{man(c, E, 'dasi__namaste', -2.1, -0.5, 0.6)}{man(c, E, 'bachcha2__stand', -0.55, 0.9, 0.2)}
      <K.Flag f={c.f} p={[0.4, E.h(0.4, -1.6), -1.6]} h={4} /><K.House p={[-5, 0, -7]} seed={110} /><K.House p={[5, 0, -8]} seed={111} c="#c8905c" /></>); }],
  [111, c => { const E = hall(c.f, 'mughal', 111, {w: 12, depth: 13});
    return shot(c, E, {from: [3.2, 2.2, -1.6], to: [1.8, 1.7, -3.8], at: [0, 1.0, -8], fov: 42, ap: 3}, <>
      <K.Throne p={[0, 0.3, -9]} dais={3} />{man(c, E, 'akbar__throne', 0, -9.1, 0, {y: 0.3})}
      {walk(c, E, 'harkara__walk', [0.3, -3], [0.1, -6.6], {t1: 0.5, still: 'harkara__kneel', face: Math.PI, stride: 1.2})}
      {man(c, E, 'bairam__stand', -3, -8, 1)}{man(c, E, 'darbari__stand', 3, -7.6, -1.2)}{man(c, E, 'todar__stand', -2.8, -6, 1.3)}</>); }],
  [112, c => { const E = hall(c.f, 'night', 112, {w: 9, depth: 9});
    return shot(c, E, {from: [1.6, 1.8, -2.8], to: [0.9, 1.55, -3.5], at: [0, 1.0, -5.3], fov: 36, ap: 6}, <>
      <K.LowTable p={[0, 0, -4.7]} w={1.3} d={1.2} /><Chess p={[0, 0.42, -4.7]} />
      {man(c, E, 'akbar__think', -0.05, -5.8, 0.05)}<K.Lamp f={c.f} position={[1.4, 1.0, -5]} power={15} seed={112} shadow /></>); }],
  [113, c => { const E = hall(c.f, 'marble', 113, {w: 9, depth: 9});
    const k = seg(c.u, 0.1, 0.55);
    return shot(c, E, {from: [-0.9, 1.6, -3.6], to: [-0.3, 1.45, -3.9], at: [0.1, 1.2, -5.4], fov: 36, ap: 5}, <>
      <K.LowTable p={[0, 0, -4.7]} w={1.7} d={0.8} /><K.Box p={[-0.35, 0.42, -4.7]} s={[0.85, 0.09, 0.12]} c="#6a1c20" />
      <K.Sword p={[0.25 - k * 0.55, 0.46, -4.68]} rz={1.571} s={0.8} />
      {c.u > 0.55 && <K.Scroll p={[0.55, 0.39, -4.6]} w={0.4} l={0.55} lines={6} seed={113} />}
      {man(c, E, 'akbar__offer', 0, -5.7, 0)}</>); }],
  [114, c => { const E = field({sky: 'overcast', land: 'dunes', seed: 134, ground: 'sand', veg: 'sparse'});
    return shot(c, E, {from: [8, 2.0, 1], to: [7, 2.4, 6], at: [0, 1.5, -2], at2: [0, 1.5, 5], fov: 44, ap: 3}, <>
      {ride(c, E, 'mughorse2', 'jalal__ride', [0, -8], [0, 8])}
      {[1.4, -1.2].map((x, i) => <React.Fragment key={x}>{ride(c, E, `mughorse${i}`, `mugrider${i}`, [x, -11 - i], [x, 4 - i], {phase: i * 4 + 2})}</React.Fragment>)}
      <K.DustClouds f={c.f} sources={[[0, 0, -6]]} per={16} size={2} opacity={0.5} color="#d8b888" /></>); }],
  [115, c => { const E = hall(c.f, 'rajput', 115, {w: 10});
    return shot(c, E, {from: [2.6, 1.7, -3], to: [1.4, 1.55, -3.8], at: [-0.1, 1.1, -6.4], fov: 40, ap: 4}, <>
      <K.Gaddi p={[-1.1, 0, -6.9]} />{man(c, E, 'pratapraj__sit', -1.1, -6.8, 0.9, {y: 0.18})}
      {man(c, E, 'jalal__open', 0.8, -5.8, -1.9)}{man(c, E, 'jhala__stand', -2.6, -8, 0.7)}{man(c, E, 'ramshah__stand', -0.2, -8.4, 0.2)}
      <K.Thali p={[0.6, 0.02, -6.8]} metal="gold" food={false} s={0.6} /><K.Chest p={[1.4, 0, -6.6]} ry={-0.7} open={1} s={0.6} /></>); }],
  [115.55, c => { const E = field({sky: 'dusk', land: 'valley', seed: 135, ground: 'earth', veg: 'scrub'});
    return shot(c, E, {from: [1.8, 1.7, -4], to: [1.2, 1.9, -3], at: [-0.2, 1.3, 6], fov: 44, ap: 3}, <>
      {ride(c, E, 'mughorse2', 'jalal__ride', [0, 1], [0, 16], {rate: 0.16})}{man(c, E, 'sipahi__stand', -2.2, -0.4, 0.25)}<K.Flag f={c.f} p={[-3, E.h(-3, 0), 0]} h={4} /></>); }],
  [116, c => { const E = table(c.f, 116, {cloth: '#0e241c'});
    return shot(c, E, {from: [0.7, 1.35, 1.15], to: [0.35, 1.0, 0.85], at: [0.1, 0.1, 0], fov: 40, ap: 6}, <>
      <Chess p={[0, 0.03, 0]} move={seg(c.u, 0.3, 0.6)} /><K.Goblet p={[-0.75, 0, -0.3]} metal /><K.Coins p={[0.85, 0, 0.2]} n={30} r={0.16} seed={116} h={0.05} /></>); }],
  [117, c => { const E = hall(c.f, 'mughal', 117, {w: 11, depth: 12});
    return shot(c, E, {from: [-0.5, 2.3, -2], to: [-0.2, 1.7, -3.6], at: [0, 1.2, -7.6], fov: 42, ap: 3}, <>
      <K.Throne p={[0, 0.3, -8.8]} dais={3} />{man(c, E, 'akbar__throne', 0, -8.9, 0, {y: 0.3})}
      {walk(c, E, 'mansingh__walk', [0, -2.6], [0, -6.2], {t1: 0.55, still: 'mansingh__bow', face: Math.PI, stride: 1.2})}
      {['todar__stand', 'darbari__stand', 'jagannath__stand', 'bairam__stand'].map((n, i) => <React.Fragment key={n}>{man(c, E, n, i % 2 ? 2.8 : -2.8, -5 - i * 1.2, i % 2 ? -1.4 : 1.4)}</React.Fragment>)}</>); }],
  [118, c => { const E = hall(c.f, 'marble', 118, {w: 9, depth: 10});
    return shot(c, E, {from: [1.9, 1.55, -3.4], to: [1.0, 1.5, -4], at: [0, 1.3, -6], fov: 38, ap: 5}, <>
      {man(c, E, 'mansingh__namaste', -0.55, -6, 1.35)}{man(c, E, 'akbar__stand', 0.6, -6, -1.35)}
      {man(c, E, 'bhagwant__stand', -1.8, -7.6, 0.6)}{man(c, E, 'bharmal__stand', 0, -8.2, 0)}{man(c, E, 'harkha__stand', 1.8, -7.8, -0.5)}</>); }],
  [119, c => { const E = field({sky: 'gold', land: 'flat', seed: 136, ground: 'ochre', veg: 'sparse', clear: 9});
    return shot(c, E, {from: [-0.9, 1.2, 2.8], to: [-0.6, 1.35, 2.2], at: [0, 1.55, 0], fov: 36, ap: 7}, <>
      {man(c, E, 'mansingh__behind', 0, 0, -0.3)}<K.Fort p={[0, 0, -30]} w={50} h={5} tower seed={119} base={false} /></>); }],
  [120, c => { const E = field({sky: 'morning', land: 'lake', seed: 137, ground: 'ochre', veg: 'scrub', f: c.f, clear: 12});
    return shot(c, E, {from: [-6.5, 2.4, 3], to: [-4.5, 1.9, 4], at: [0, 1.4, 0], fov: 44, ap: 3}, <>
      {ride(c, E, 'mughorse0', 'mansingh__ride', [0, -9], [0, -1], {t1: 0.55, rate: 0.2})}
      {[-1.4, 1.4].map((x, i) => <React.Fragment key={x}>{ride(c, E, `mughorse${i + 1}`, `mugrider${i + 1}`, [x, -13], [x, -5], {t1: 0.6, rate: 0.2, phase: i * 3})}</React.Fragment>)}
      {man(c, E, 'amar__namaste', 0, 1.6, Math.PI)}{man(c, E, 'sipahi__stand', 1.6, 2.2, -2.6)}{man(c, E, 'sipahi2__stand', -1.6, 2.2, 2.6)}
      <K.Gate p={[0, 0, -13]} open={1} />{[-2, 2].map(x => <K.Flag key={x} f={c.f} p={[x, E.h(x, 3.4), 3.4]} h={3.6} />)}</>); }],
  [121, c => { const E = feast(c, 138);
    return shot(c, E, {from: [-9, 5, -10], to: [-5.5, 3, -7], at: [0, 0.8, 0], fov: 46, ap: 2}, <>
      {[-1.4, 0, 1.4].map(x => <Spread key={x} y={E.h(x, 0)} x={x} />)}
      {man(c, E, 'mansingh__sit', -1.4, -0.9, 0)}{man(c, E, 'amar__stand', 0.4, 1.3, 3.3)}{man(c, E, 'dasi__offer', -2.4, 0.9, 2.3)}{man(c, E, 'gaon__offer', 2.4, 0.4, -1.9)}{man(c, E, 'bhim__sit', 1.4, -0.9, 0)}
      <K.Chhatri p={[0, E.h(0, -3.4), -3.4]} s={1.3} /><K.Flag f={c.f} p={[3.6, E.h(3.6, -1), -1]} h={3.4} /></>); }],
  [121.55, c => { const E = feast(c, 139);
    return shot(c, E, {from: [-0.8, 1.45, 1.3], to: [0.3, 1.3, 1.15], at: [0, 0.4, 0], fov: 40, ap: 5}, <>
      <Spread y={E.h(0, 0)} /><K.Thali p={[0.85, E.h(0, 0) + 0.05, 0.35]} metal="silver" /><H.Petals p={[0, E.h(0, 0) + 0.02, 0.3]} n={50} r={1.1} seed={121} /></>); }],
  [122, c => { const E = feast(c, 140);
    return shot(c, E, {from: [2.6, 1.6, 2.4], to: [1.7, 1.3, 1.9], at: [0.2, 0.5, -0.2], fov: 40, ap: 5}, <>
      <Spread y={E.h(0, 0)} /><K.Cushion p={[0, E.h(0, -0.95) + 0.14, -0.95]} c="#8a1c28" s={1.3} />
      {man(c, E, 'mansingh__sit', -1.3, -0.3, 1.3)}<Spread y={E.h(-0.6, -0.2)} x={-0.62} z={-0.3} /></>); }],
  [123, c => { const E = feast(c, 141);
    return shot(c, E, {from: [0.8, 1.45, 2.1], to: [0.4, 1.55, 1.6], at: [0, 1.5, 0], fov: 32, ap: 8}, <>{man(c, E, 'mansingh__fist', 0, 0, 0.15)}</>); }],
  [124, c => { const E = feast(c, 142);
    return shot(c, E, {from: [-2.8, 1.9, 2.8], to: [-1.8, 1.55, 2.3], at: [0, 0.9, -0.2], fov: 42, ap: 4}, <>
      <Spread y={E.h(0, 0.1)} z={0.1} />{man(c, E, 'mansingh__talk', -0.1, -0.85, 0.4)}{man(c, E, 'amar__heart', 1.2, 0.3, -1.6)}{man(c, E, 'dasi__stand', -2.2, -1.2, 1)}</>); }],
  [125, c => { const E = feast(c, 143);
    return shot(c, E, {from: [-1.4, 1.6, 2.2], to: [-0.9, 1.55, 1.8], at: [0.25, 1.35, 0], fov: 36, ap: 6}, <>
      {man(c, E, 'amar__talk', 0.3, 0, -0.5)}{man(c, E, 'mansingh__think', -1.5, -1.2, 1.1)}<K.Chhatri p={[3, E.h(3, -4), -4]} /></>); }],
  [126, c => { const E = feast(c, 144);
    return shot(c, E, {from: [2.4, 0.5, 3], to: [1.8, 0.6, 2.4], at: [0, 1.4, 0], fov: 40, ap: 5}, <>
      <Spread y={E.h(0, 1)} z={1} />{man(c, E, 'mansingh__behind', 0, 0, 0.25)}</>); }],
  [127, c => { const E = feast(c, 145);
    return shot(c, E, {from: [2.6, 1.7, 3.2], to: [1.4, 1.6, 2.4], at: [0, 1.25, 0], fov: 40, ap: 4}, <>
      {man(c, E, 'mansingh__stand', 0.55, 0, -1.3)}{walk(c, E, 'harkara__walk', [-3.6, -1.2], [-0.6, -0.05], {t1: 0.45, still: 'harkara__talk', face: 1.5, stride: 1.2})}
      {man(c, E, 'bhim__think', 2, -1.6, -1)}</>); }],
  [128, c => { const E = field({sky: 'dusk', land: 'hills', seed: 146, ground: 'earth', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [-1.6, 1.0, 3], to: [-0.9, 1.3, 2.3], at: [0.1, 1.7, 0], fov: 38, ap: 6}, <>
      {man(c, E, 'pratapraj__talk', 0, 0, -0.35)}{man(c, E, 'jhala__behind', 1.9, -2.2, -0.6)}<K.Flag f={c.f} p={[-2.6, E.h(-2.6, -2.4), -2.4]} h={4.4} /></>); }],
  [128.55, c => { const E = field({sky: 'overcast', land: 'flat', seed: 147, ground: 'sand', veg: 'sparse'});
    return shot(c, E, {from: [5, 2.8, 6], to: [4, 2.2, 7], at: [0, 1.2, 0], fov: 44, ap: 3, exp: 0.92}, <>
      <group position={[0, E.h(0, 0), -1 + c.u * 3]}><K.Palanquin p={[0, 0.95, 0]} c="#7a2030" /></group>
      {[[-0.5, 1.45], [0.5, 1.45], [-0.5, -1.45], [0.5, -1.45]].map(([x, z], i) => <React.Fragment key={i}>{walk(c, E, i % 2 ? 'mughal__walk' : 'mughal2__walk', [x, -1 + z], [x, 2 + z], {stride: 1.1})}</React.Fragment>)}
      {man(c, E, 'bharmal__sad', -2.6, -2, 0.7)}<K.Fort p={[0, 0, -24]} w={46} h={5} seed={128} base={false} />
      <K.Flag f={c.f} kind="mughal" p={[3, E.h(3, 4), 4]} h={4} /></>); }],
  [129, c => { const E = field({sky: 'dawn', land: 'rise', seed: 148, ground: 'ochre', veg: 'sparse'});
    return shot(c, E, {from: [1.5, 1.45, 3.5], to: [0.7, 1.65, 2.5], at: [-0.35, 1.45, -0.4], fov: 40, ap: 5}, <>
      {man(c, E, 'pratapraj__behind', 0.1, 0, 0.3)}{man(c, E, 'jalal__offer', -1.35, -1.6, 0.75)}<K.Scroll p={[-1.02, E.h(-1.35, -1.6) + 1.2, -1.22]} w={0.2} l={0.35} lines={5} seal />
      <K.Flag f={c.f} p={[2.1, E.h(2.1, -2.4), -2.4]} h={3.8} /></>); }],
  [130, c => { const E = hall(c.f, 'night', 6130, {w: 8, depth: 9, open: 2});
    const k = seg(c.u, 0.18, 0.55);
    return shot(c, E, {from: [2.0, 0.7, -2.8], to: [0.9, 1.3, -3.7], at: [-0.1, 1.35, -5.6], at2: [0, 1.62, -5.6], fov: 40, ap: 6}, <>
      {man(c, E, c.u < 0.45 ? 'pratapraj__fist' : 'pratapraj__point', 0, -5.6, 0.45)}
      <group position={[0.75, lerp(1.05, 0.03, k * k), -4.9 + k * 0.4]} rotation={[k * 1.1, k * 2.4, k * 0.7]}><K.Scroll p={[0, 0, 0]} w={0.32} l={0.46} lines={6} seed={130} seal /></group>
      <K.Flag f={c.f} p={[-2.0, 0, -7.4]} h={3.4} /><K.Lamp f={c.f} position={[1.9, 1.2, -6.2]} power={14} /></>); }],
  [131, c => { const E = feast(c, 149);
    return shot(c, E, {from: [-2.2, 1.7, 3.2], to: [-1.4, 2.2, 3.4], at: [0, 0.9, -0.4], fov: 44, ap: 3}, <>
      <Spread y={E.h(0, 0)} />{walk(c, E, 'mansingh__walk', [0.5, -0.9], [3.4, -4.6], {t0: 0.3, stride: 1.2, still: 'mansingh__stand'})}
      {man(c, E, 'amar__stand', -1.4, -0.6, 1.1)}{walk(c, E, 'bhim__walk', [1.5, -1.6], [4.4, -5], {t0: 0.45, stride: 1.2})}</>); }],
];

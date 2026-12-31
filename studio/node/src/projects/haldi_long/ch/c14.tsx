// Chapter 14: the years of rebuilding, the last day at Chavand, Akbar's tears and Dursa Adha's verse, Amar Singh and the memory (sentences 314-332)
import React from 'react';
import * as K from './kit';
import * as H from './h';
const {shot, man, walk, mounted, ride, troops, field, hall, faceTo, rnd, seg, clamp, lerp} = K;
const PI = Math.PI;

// a red-hot branding iron held out from (x, z)
const Brand: React.FC<{p: [number, number, number]; ry?: number; f: number}> = ({p, ry = 0, f}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <K.Cyl p={[0, 0, 0.55]} r={0.022} h={1.1} c="#2a2426" rx={PI / 2} m={0.8} ro={0.4} />
    <mesh position={[0, 0, 1.14]}><torusGeometry args={[0.11, 0.028, 10, 28]} /><meshBasicMaterial color={[4.2, 1.3, 0.25] as any} /></mesh>
    <pointLight position={[0, 0, 1.2]} color="#ff7a20" intensity={6 + Math.sin(f * 0.8)} distance={4} />
  </group>
);
// stone plinth for the statue
const Plinth: React.FC<{p: [number, number, number]}> = ({p}) => (
  <group position={p}>
    <K.Box p={[0, 0.2, 0]} s={[4.6, 0.4, 5.6]} c="#a8906c" /><K.Box p={[0, 0.55, 0]} s={[3.8, 0.3, 4.8]} c="#c4aa82" />
    <K.Box p={[0, 1.5, 0]} s={[2.8, 1.6, 3.9]} c="#b49872" /><K.Box p={[0, 2.38, 0]} s={[3.2, 0.18, 4.3]} c="#d0b88e" />
    {[-1.45, 1.45].map(x => <K.Box key={x} p={[x, 1.5, 0]} s={[0.06, 1.1, 3.1]} c="#8a7050" />)}
  </group>
);
const court = (c: K.C, E: K.Env, xs: number[], z0: number, names = ['darbari__stand', 'darbari2__stand']) =>
  xs.map((x, i) => [0, 1, 2].map(j => <React.Fragment key={`${i}${j}`}>{man(c, E, names[(i + j) % names.length], x + (j % 2) * 0.25 * Math.sign(x), z0 + j * 1.35, x < 0 ? PI / 2 - 0.25 : -PI / 2 + 0.25)}</React.Fragment>));
const chavand = (seed: number, sky: 'morning' | 'gold' | 'day' | 'dusk' | 'dawn', ground: 'earth' | 'green' | 'ochre' = 'earth', clear = 12) =>
  field({sky, land: 'valley', seed, ground, veg: 'scrub', clear});

export const c14: K.Cut[] = [
  // twelve years of rebuilding
  [314, c => { const E = chavand(500, 'dawn');
    return shot(c, E, {from: [-5.6, 1.5, 7.4], to: [-2.2, 2.0, 6.4], at: [0, 1.5, 0], at2: [0.6, 1.5, -0.4], fov: 44, ap: 3, fade: 'dip', lin: true}, <>
      {walk(c, E, 'pratapraj__walk', [-2.4, 1.0], [1.4, 0.2], {stride: 1.15})}
      {man(c, E, 'lohar__hammer1', -2.6, -2.6, 0.7, {frame: 0})}<group position={[-2.0, E.h(-2, -2), -2]}><K.Anvil p={[0, 0, 0]} /></group>
      {man(c, E, 'kisan__raise', 2.6, -2.0, -0.5)}{man(c, E, 'gaon__namaste', 3.6, 0.4, -1.2)}
      <H.Mound p={[-0.6, E.h(-0.6, -6), -6]} s={[3.2, 0.9, 1.6]} /><K.House p={[-6, E.h(-6, -9), -9]} seed={500} ry={0.4} /><K.House p={[5, E.h(5, -10), -10]} seed={501} c="#c8905c" ry={-0.4} /></>); }],
  // villages settle again
  [315, c => { const E = chavand(502, 'morning', 'earth', 11);
    return shot(c, E, {from: [5.2, 2.2, 6.4], to: [3.6, 1.8, 6.0], at: [0, 1.2, -1], fov: 46, ap: 3}, <>
      {walk(c, E, 'kisan__walk', [-1.0, 3.6], [-1.0, -1.6], {stride: 0.9})}{walk(c, E, 'gaon__walk', [0.2, 4.2], [0.2, -0.8], {stride: 0.85})}{walk(c, E, 'bachcha1__walk', [1.3, 3.8], [1.3, -0.6], {stride: 0.6, s: 0.95})}
      <H.Cart p={[-2.8, E.h(-2.8, 0.4), 0.4]} ry={0.3} seed={502} />
      {[[-4.6, -4.4, 0.6], [-0.8, -6.6, 0.1], [3.6, -5, -0.55], [6.8, -1.4, -1.1]].map(([x, z, ry], i) => <K.House key={i} p={[x, E.h(x, z), z]} seed={502 + i} ry={ry} c={i % 2 ? '#c8905c' : '#d8b078'} lit={i === 1} />)}
      <K.Well p={[2.8, E.h(2.8, -1.6), -1.6]} />{man(c, E, 'dasi__stand', 3.6, -0.8, -1.6)}</>); }],
  // fields wave again
  [315.26, c => { const E = field({sky: 'day', land: 'flat', seed: 504, ground: 'green', veg: 'sparse', clear: 16});
    return shot(c, E, {from: [-6.0, 2.6, 6.0], to: [-3.0, 2.2, 6.6], at: [0, 0.9, -1], at2: [1.2, 0.9, -1], fov: 46, ap: 3, lin: true}, <>
      {Array.from({length: 420}).map((_, i) => { const x = -9 + (i % 28) * 0.66 + rnd(i) * 0.2, z = -10 + Math.floor(i / 28) * 0.62, h = 0.55 + rnd(i + 1) * 0.3; if (Math.abs(z - 0.9) < 1.3) return null;
        return <group key={i} position={[x, E.h(x, z), z]} rotation={[0, 0, Math.sin(c.f * 0.07 + x * 0.9 + z) * 0.14]}><K.Cyl p={[0, h / 2, 0]} r={0.014} h={h} c="#7a8a2a" seg={4} /><K.Ball p={[0, h, 0]} s={[0.05, 0.14, 0.05]} c={i % 3 ? '#e0b83c' : '#c8a030'} /></group>; })}
      <H.Flock p={[0.3 + c.u * 0.9, E.h(0.6, -0.4), -0.4]} n={2} cattle go={c.u * 0.6} seed={504} />{walk(c, E, 'kisan__walk', [-3.6, 0.9], [-1.4, 0.9], {stride: 0.8})}
      {man(c, E, 'gaon__raise', 2.6, 0.7, -0.6)}{man(c, E, 'kisan__namaste', 3.8, 1.5, -1.2)}</>); }],
  // trade returns
  [315.5, c => { const E = chavand(505, 'gold', 'earth', 11);
    return shot(c, E, {from: [-2.6, 1.9, 5.6], to: [1.2, 1.7, 5.2], at: [-0.4, 1.2, 0], at2: [0.8, 1.2, 0], fov: 44, ap: 4, lin: true}, <>
      {man(c, E, 'vyapari__offer', -1.0, -0.2, 0.9)}{man(c, E, 'gaon__offer', 0.6, -0.2, -0.9)}<K.LowTable p={[-0.2, E.h(-0.2, 0.4), 0.4]} w={1.1} d={0.7} /><K.Coins p={[-0.2, E.h(-0.2, 0.4) + 0.62, 0.4]} n={70} r={0.24} seed={505} h={0.08} />
      {[[1.8, 0.2], [2.3, 0.9], [2.0, 1.6], [-2.2, 0.9]].map(([x, z], i) => <K.Sack key={i} p={[x, E.h(x, z), z]} open={i % 2 === 0} seed={505 + i} />)}
      {[0, 1, 2].map(i => <K.Pot key={i} p={[-2.8 + i * 0.5, E.h(-2.8 + i * 0.5, -0.6), -0.6]} />)}
      <H.Cart p={[4.4 - c.u * 2.6, E.h(3, -3.4), -3.4]} ry={-PI / 2} roll={c.f * 0.07} seed={506} />{walk(c, E, 'vyapari__walk', [-5, -2.6], [1, -2.6], {stride: 1.1})}
      <K.Tent p={[-4.6, E.h(-4.6, -4), -4]} c="#b8641c" s={0.8} /><K.House p={[1, E.h(1, -8), -8]} seed={507} /><K.House p={[6, E.h(6, -7), -7]} seed={508} c="#c8905c" ry={-0.6} /></>); }],
  // Chavand, a centre of art and culture
  [315.74, c => { const E = chavand(509, 'dusk', 'earth', 11);
    const beat = Math.floor(c.f / 6) % 2;
    return shot(c, E, {from: [4.4, 1.4, 5.4], to: [2.0, 2.6, 6.2], at: [0, 1.3, -0.6], fov: 46, ap: 3}, <>
      {man(c, E, 'kavi__sit', -2.2, 0.4, 1.0, {y: 0.1})}<K.Scroll p={[-1.4, E.h(-1.4, 0.8) + 0.06, 0.8]} ry={0.7} w={0.5} l={0.7} seed={509} />
      {man(c, E, beat ? 'sipahi2__drum1' : 'sipahi2__drum0', 2.3, -0.2, -0.7)}<K.Nagada p={[1.8, E.h(1.8, 0.4), 0.4]} s={0.7} hit={c.f % 12} />
      {man(c, E, 'gaon__raise', 0, -1.0, Math.sin(c.f * 0.11) * 1.3, {y: Math.abs(Math.sin(c.f * 0.16)) * 0.08})}
      {H.ring(c, E, ['dasi__namaste', 'vyapari__stand', 'bachcha2__stand', 'kisan__stand', 'harkha__stand'], 0, -1.0, 3.8, 10, {from: PI * 0.55, to: PI * 1.55})}
      <K.Temple p={[0, E.h(0, -12), -12]} />{[-3.4, 3.4].map(x => <K.Fire key={x} p={[x, E.h(x, -2.4), -2.4]} f={c.f} s={0.7} light={16} seed={x + 9} />)}
      <H.Petals p={[0, E.h(0, -1) + 0.02, -1]} n={110} r={1.8} seed={509} /></>); }],
  // hunting: the great bow is drawn ...
  [316, c => { const E = field({sky: 'morning', land: 'hills', seed: 510, ground: 'earth', veg: 'forest', clear: 6});
    const loose = Math.floor(c.d * 0.72);
    return shot(c, E, {from: [3.4, 1.8, 2.6], to: [2.4, 1.7, 2.0], at: [-0.2, 1.45, 0.4], fov: 40, ap: 7, shake: [loose, 0.07]}, <>
      {man(c, E, 'pratapraj__aim', 0, 0, -0.35)}<H.Flock p={[-4.5, E.h(-4.5, 7), 7]} n={4} go={c.u * 2} seed={510} />
      {c.f >= loose && <K.FlySpear at={K.V(-0.4 * (c.f - loose) * 0.14, E.h(0, 0) + 1.55, 0.6 + (c.f - loose) * 0.4)} dir={K.V(-0.34, 0, 1)} />}
      <K.Tree p={[-3.4, E.h(-3.4, 1), 1]} seed={511} s={1.3} /><K.Tree p={[2.6, E.h(2.6, -5), -5]} seed={512} /><K.Tree p={[-1.6, E.h(-1.6, -7), -7]} seed={513} s={1.2} />
      {man(c, E, 'sipahi__point', -1.9, -2.2, 0.2)}</>); }],
  // ... and the strain wounds him inside
  [316.45, c => { const E = field({sky: 'overcast', land: 'hills', seed: 510, ground: 'earth', veg: 'forest', clear: 6});
    const k = seg(c.u, 0.05, 0.6);
    return shot(c, E, {from: [1.8, 1.7, 3.0], to: [1.0, 1.55, 2.4], at: [0, 1.35, 0], at2: [0, 1.1, 0], fov: 40, ap: 7, shake: [2, 0.1], tint: [0.95, 0.94, 0.98]}, <>
      {man(c, E, k < 0.55 ? 'pratapraj__heart' : 'pratapraj__kneel', 0, 0, 0.3, {rx: k < 0.55 ? k * 0.35 : 0, idle: 1.6})}
      <group position={[-0.9, E.h(-0.9, 0.7) + Math.max(0.05, 1.3 - k * 1.8), 0.7]} rotation={[0, 0.5, PI / 2 - (1 - k) * 1.3]}><K.Bow p={[0, 0, 0]} /></group>
      {walk(c, E, 'amar__walk', [-3.6, -2.2], [-1.0, -0.5], {stride: 1.3, t0: 0.15, still: 'amar__open'})}{walk(c, E, 'sipahi__walk', [3.4, -2.8], [1.5, -1.4], {stride: 1.3, t0: 0.25, still: 'sipahi__stand'})}
      <K.Tree p={[2.8, E.h(2.8, -4), -4]} seed={514} s={1.2} /></>); }],
  // 19 January 1597, Chavand
  [317, c => { const E = hall(c.f, 'night', 520, {w: 8, depth: 9, open: 1});
    return shot(c, E, {from: [3.6, 2.9, 4.4], to: [2.2, 2.2, 3.0], at: [0, 0.8, -0.2], fov: 44, ap: 4, fade: 'dip', exp: 1.15}, <>
      <K.Cot p={[0, 0, 0]} rich />{H.lying(c, E, 'pratapraj__lie', 0, 0.85, 0, 0.66)}
      {man(c, E, 'amar__kneel', 1.15, -0.2, -PI / 2)}{man(c, E, 'jaivanta__mourn', -1.2, -0.7, PI / 2)}{man(c, E, 'netsi__mourn', -1.6, 1.0, 2.2)}{man(c, E, 'purohit__namaste', 1.5, -1.5, -0.8)}{man(c, E, 'sipahi2__mourn', 1.9, 1.2, -2.3)}
      {[[-0.95, -1.35], [0.95, -1.35]].map(([x, z], i) => <K.Diya key={i} p={[x, 0.02, z]} f={c.f} s={1.6} />)}
      <K.Diya p={[0, 0.02, 1.55]} f={c.f} s={2.0} out={seg(c.u, 0.6, 0.92)} /></>); }],
  // the sun of Mewar sets
  [317.55, c => { const sun = lerp(14, -5.5, seg(c.u, 0, 0.98));
    return H.ember(c, '317', {from: [-1.6, 1.2, 13], to: [-0.6, 1.4, 11.4], at: [0, 3.0, 0], fov: 40, sunX: 11.5, sunY: sun},
      H.flat(<><K.Fort p={[-7, 0, -12]} w={16} h={3.6} seed={520} base={false} /><K.Temple p={[8, 0, -14]} /><K.House p={[4.4, 0, -4]} seed={521} /><K.House p={[-3.6, 0, -2]} seed={522} ry={0.5} /><K.Tree p={[-8.4, 0, -1]} seed={523} banyan /></>)); }],
  // the news reaches the court at Lahore
  [318, c => { const E = hall(c.f, 'mughal', 530, {w: 11, depth: 13});
    return shot(c, E, {from: [-2.6, 2.4, 3.4], to: [-1.2, 1.9, 0.6], at: [0.2, 1.3, -5], fov: 46, ap: 3, lin: true}, <>
      <K.Throne p={[0, 0.3, -8]} dais={3} />{man(c, E, 'akbar__throne', 0, -8.1, 0, {y: 0.3})}
      {court(c, E, [-3.2, 3.2], -5.4)}
      {walk(c, E, 'harkara__walk', [0, 1.4], [0, -4.6], {stride: 1.15, t1: 0.82, still: 'harkara__kneel', face: PI})}</>); }],
  // silent, eyes moist
  [318.55, c => { const E = hall(c.f, 'mughal', 531, {w: 11, depth: 13});
    return shot(c, E, {from: [0.95, 1.85, -6.0], to: [0.55, 1.85, -6.5], at: [0, 1.75, -8.0], fov: 34, ap: 9}, <>
      <K.Throne p={[0, 0.3, -8]} dais={3} />{man(c, E, 'akbar__sad', 0, -8.1, 0, {y: 0.3, idle: 0.3})}
      {man(c, E, 'darbari__stand', -2.4, -8.2, 0.7)}{man(c, E, 'darbari2__think', 2.4, -8.4, -0.7)}</>); }],
  // the enemy he never bent: alone on the balcony
  [319, c => { const E = field({sky: 'dusk', land: 'flat', seed: 533, ground: 'sand', veg: 'sparse', clear: 18});
    return shot(c, E, {from: [1.9, 3.9, -3.0], to: [1.0, 3.6, -1.9], at: [-0.5, 3.2, 4], fov: 44, ap: 5}, <>
      <K.Box p={[0, 0.9, 0]} s={[14, 1.8, 7]} c="#8a3c2a" />
      {Array.from({length: 27}).map((_, i) => <K.Cyl key={i} p={[-6.5 + i * 0.5, 2.2, 2.6]} r={0.07} h={0.8} c="#d8a878" />)}<K.Box p={[0, 2.66, 2.6]} s={[13.4, 0.14, 0.26]} c="#e0b888" />
      {[-3.4, 3.4].map(x => <group key={x}><K.Cyl p={[x, 3.9, 2.6]} r={0.2} h={4.2} c="#b4573c" /><K.Box p={[x, 6.1, 2.6]} s={[0.8, 0.24, 0.7]} c="#e2c48a" /></group>)}<K.Box p={[0, 6.45, 2.6]} s={[8, 0.45, 0.8]} c="#b4573c" />
      {man(c, E, 'akbar__behind', 0, 1.4, 0.08, {y: 1.8 - E.h(0, 1.4), idle: 0.4})}
      <K.Fort p={[-12, E.h(-12, 30), 30]} w={22} h={5} c="#a85a3c" seed={533} base={false} /><K.Temple p={[14, E.h(14, 34), 34]} s={1.4} /></>); }],
  // the poet Dursa Adha was there
  [320, c => { const E = hall(c.f, 'mughal', 535, {w: 11, depth: 12});
    const up = c.f > c.d * 0.34;
    return shot(c, E, {from: [-1.9, 0.75, -0.8], to: [-1.0, 1.1, -1.7], at: [0, 1.45, -4.2], fov: 42, ap: 5}, <>
      {man(c, E, up ? 'kavi__stand' : 'kavi__kneel', 0, -4.2, 0.1)}
      <K.Gaddi p={[0, 0, -9.6]} />{man(c, E, 'akbar__sit', 0, -9.5, 0, {y: 0.2})}
      {court(c, E, [-3.2, 3.2], -7.2, ['darbari__think', 'darbari2__stand'])}</>); }],
  // the verse
  [321, c => { const E = hall(c.f, 'mughal', 536, {w: 11, depth: 12});
    return shot(c, E, {from: [2.3, 1.7, -1.9], to: [1.3, 1.7, -2.6], at: [-0.2, 1.55, -4.4], fov: 40, ap: 7}, <>
      {man(c, E, c.f < c.d * 0.45 ? 'kavi__talk' : 'kavi__point', 0, -4.4, 0.55)}
      {man(c, E, 'darbari__stand', -2.6, -6.4, 0.9)}{man(c, E, 'darbari2__think', 1.9, -7.4, -0.3)}<K.Throne p={[-1.2, 0.3, -9.6]} dais={2} />{man(c, E, 'akbar__throne', -1.2, -9.7, 0.2, {y: 0.3})}</>); }],
  // the imperial brand ...
  [321.4, c => { const E = field({sky: 'smoke', land: 'flat', seed: 537, ground: 'sand', veg: 'none', clear: 12});
    const k = seg(c.u, 0.1, 0.95);
    return shot(c, E, {from: [4.8, 1.7, 1.6], to: [4.0, 1.8, 0.9], at: [0, 1.5, -0.3], fov: 42, ap: 5}, <>
      <K.Model a={c.a.mughorse0} frame={0} position={[0, E.h(0, 0), 0]} />
      {man(c, E, 'sipahi__offer', 2.3 - k * 0.75, -0.75, -PI / 2)}<Brand p={[1.9 - k * 0.75, E.h(1.6, -0.75) + 1.42, -0.75]} ry={-PI / 2} f={c.f} />
      {man(c, E, 'mughal__stand', -0.2, 1.7, PI)}<K.Fire p={[2.8, E.h(2.8, -2), -2]} f={c.f} s={0.9} light={14} seed={537} /><K.Flag f={c.f} kind="mughal" p={[-2.6, E.h(-2.6, -3), -3]} h={4} /></>); }],
  // ... never touched his horse
  [321.7, c => { const E = field({sky: 'gold', land: 'rise', seed: 538, ground: 'turmeric', veg: 'sparse'});
    return shot(c, E, {from: [8.4, 1.0, 1.0], to: [7.0, 1.4, 4.0], at: [0, 1.9, -1], at2: [0, 1.9, 3], fov: 46, ap: 4, lin: true}, <>
      {ride(c, E, 'chetak_gallop', 'pratapraj__ride', [0, -3.4], [0, 5.2], {rate: 0.42})}
      <K.DustClouds f={c.f} sources={[[0, 0, -2.6], [0, 0, 0.6]]} per={8} size={1.3} opacity={0.4} color="#d8a860" /></>); }],
  // the turban that never bowed
  [322, c => { const E = field({sky: 'gold', land: 'flat', seed: 539, ground: 'ochre', veg: 'none', clear: 14});
    return shot(c, E, {from: [1.1, 0.55, 2.3], to: [0.75, 0.75, 1.9], at: [0, 1.75, 0], fov: 40, ap: 7}, <>
      {man(c, E, 'pratapraj__stand', 0, 0, 0.35, {idle: 0.4})}
      {[[-2.2, -3.4], [-0.9, -4.4], [1.0, -4.2], [2.4, -3.2], [-3.6, -4.8], [3.8, -4.6]].map(([x, z], i) => <React.Fragment key={i}>{man(c, E, ['raja__bow', 'bhagwant__bow', 'darbari__bow'][i % 3], x, z, faceTo(x, z, 0, -9))}</React.Fragment>)}
      </>); }],
  // never came for Navroz
  [323, c => { const E = hall(c.f, 'marble', 540, {w: 12, depth: 13});
    const bowAt = (i: number) => c.f > c.d * (0.12 + i * 0.12);
    return shot(c, E, {from: [-0.4, 3.9, 2.8], to: [0.5, 2.4, 0.2], at: [1.2, 0.3, -3.6], fov: 46, ap: 3}, <>
      <K.Throne p={[0, 0.3, -9.6]} dais={3} />{man(c, E, 'akbar__throne', 0, -9.7, 0, {y: 0.3})}
      {[[-2.6, -6.6], [-2.4, -4.8], [-2.6, -3.0], [2.6, -6.6], [2.4, -4.8]].map(([x, z], i) => <React.Fragment key={i}>{man(c, E, bowAt(i) ? ['raja__bow', 'bhagwant__bow', 'darbari__bow', 'darbari2__bow', 'todar__bow'][i] : ['raja__stand', 'bhagwant__stand', 'darbari__stand', 'darbari2__stand', 'todar__stand'][i], x, z, faceTo(x, z, 0, -9.6))}</React.Fragment>)}
      <K.Cushion p={[1.7, 0.1, -2.6]} /><K.Box p={[1.7, 0.012, -2.6]} s={[1.5, 0.012, 1.5]} c="#e0761e" />
      {[-4.6, -2.3, 2.3, 4.6].map((x, i) => <group key={x}><H.Petals p={[x * 0.6, 0.02, -7.6 + (i % 2)]} n={60} r={0.8} seed={540 + i} /><K.Diya p={[x * 0.55, 0.02, -8.2]} f={c.f} s={1.6} /></group>)}
      <H.Petals p={[0, 0.02, -5.4]} n={160} r={1.6} seed={545} /></>); }],
  // the emperor's eyes fill
  [324, c => { const E = hall(c.f, 'dim', 541, {w: 8, depth: 9});
    return shot(c, E, {from: [0.3, 1.66, -2.15], to: [0.14, 1.65, -2.5], at: [0, 1.65, -3.4], fov: 24, ap: 10, exp: 1.2}, <>
      {man(c, E, 'akbar__stand', 0, -3.4, 0, {idle: 0})}
      {[-1, 1].map(k => { const roll = seg(c.u, 0.25 + (k > 0 ? 0.14 : 0), 0.96); return <group key={k}>
        <mesh position={[k * 0.033, 1.584 - roll * 0.031, -3.4 + 0.149 + roll * 0.01]} scale={[0.0029, 0.0048, 0.0029]}><sphereGeometry args={[1, 14, 14]} /><meshStandardMaterial color="#eaf6ff" emissive="#9cc4e8" emissiveIntensity={0.35} roughness={0.02} metalness={0.3} transparent opacity={0.78} /></mesh>
        <mesh position={[k * 0.033, 1.5925, -3.4 + 0.1475]} scale={[0.0085, 0.0011, 0.002]}><sphereGeometry args={[1, 10, 10]} /><meshStandardMaterial color="#eaf6ff" emissive="#9cc4e8" emissiveIntensity={0.25} roughness={0.02} transparent opacity={0.75} /></mesh>
      </group>; })}
      <pointLight position={[1.0, 2.0, -2.2]} color="#ffc078" intensity={5} distance={5} /></>); }],
  // victory was yours
  [325, c => H.ember(c, '325', {from: [-3.4, 0.5, 9.4], to: [-1.0, 0.7, 7.8], at: [0, 3.4, 0], fov: 42, sunX: 0.5, sunY: 5.6},
    <><K.Hill p={[0, -0.6, 0]} s={[5, 2.6, 4]} c="#0d0503" seed={325} />
      {H.flat(<><group position={[0, 1.55, 0.3]} rotation={[0, 0.25, 0]}><K.Model a={c.a.pratapraj__raise} /></group><K.Flag f={c.f} p={[1.2, 1.3, -0.4]} h={4.4} s={1.3} /></>)}</>)],
  // the poet is rewarded, not punished
  [326, c => { const E = hall(c.f, 'mughal', 542, {w: 10, depth: 11});
    const give = seg(c.u, 0.05, 0.7);
    return shot(c, E, {from: [3.4, 1.9, -2.6], to: [2.4, 1.6, -3.0], at: [0, 1.1, -5.4], fov: 44, ap: 5}, <>
      {man(c, E, 'akbar__offer', -0.85, -5.6, PI / 2 - 0.15)}{man(c, E, c.f < c.d * 0.55 ? 'kavi__namaste' : 'kavi__bow', 0.85, -5.3, -PI / 2 + 0.15)}
      <group position={[-0.25 + give * 0.55, 1.12, -5.45]}><K.Thali p={[0, 0, 0]} food={false} /><K.Coins p={[0, 0.03, 0]} n={70} r={0.16} seed={542} h={0.1} /></group>
      <K.Chest p={[1.7, 0, -6.3]} open={seg(c.u, 0.2, 0.7)} full s={0.9} ry={-0.5} />{man(c, E, 'darbari__stand', -2.6, -7.0, 0.8)}{man(c, E, 'darbari2__stand', 2.8, -7.6, -0.7)}<K.Throne p={[-0.6, 0.3, -9]} dais={2} /></>); }],
  // Amar Singh takes the gaddi
  [327, c => { const E = hall(c.f, 'rajput', 550, {w: 10, depth: 11});
    return shot(c, E, {from: [-3.0, 1.0, -2.6], to: [-1.4, 1.8, -3.2], at: [0, 1.6, -7.4], fov: 44, ap: 3, fade: 'dip'}, <>
      <K.Throne p={[0, 0.3, -8]} dais={3} />{man(c, E, 'amar__throne', 0, -8.1, 0, {y: 0.3})}<K.Parasol p={[-0.9, 0.3, -8.6]} pole={3.2} s={1.1} tilt={-0.12} />
      {man(c, E, c.f < c.d * 0.5 ? 'purohit__offer' : 'purohit__raise', 1.25, -7.0, -2.3)}
      {[[-2.4, -6.4, 'netsi'], [-2.6, -4.8, 'dodiya'], [2.5, -5.6, 'punja'], [2.7, -4.2, 'bhama']].map(([x, z, n], i) => <React.Fragment key={i}>{man(c, E, `${n}__${c.f > c.d * 0.5 ? 'raise' : 'stand'}`, x as number, z as number, faceTo(x as number, z as number, 0, -8))}</React.Fragment>)}
      <H.Petals p={[0, 0.02, -6]} n={150} r={1.7} seed={550} /></>); }],
  // two decades of war
  [328, c => { const E = field({sky: 'overcast', land: 'pass', seed: 552, ground: 'red', veg: 'scrub', clear: 8});
    const x = (z: number) => -3 * Math.sin(z * 0.018 + 552);
    return shot(c, E, {from: [x(10) + 3.0, 1.2, 10], to: [x(12) + 2.2, 1.6, 12], at: [x(0), 2.0, 0], at2: [x(4), 2.0, 4], fov: 46, ap: 3, lin: true, shake: [4, 0.07]}, <>
      {ride(c, E, 'rajhorse0', 'amar__ridesword', [x(-5), -5], [x(5.4), 5.4], {rate: 0.8})}
      {[-1.7, 1.8].map((dx, i) => <React.Fragment key={i}>{ride(c, E, `rajhorse${i + 1}`, `rajrider${i + 1}`, [x(-8) + dx, -8 - i], [x(2) + dx, 2 - i], {rate: 0.8, phase: 3 + i * 4})}</React.Fragment>)}
      {troops(c, E, {side: 'raj', x: x(-13), z: -13, rows: 5, cols: 5, speed: 0.12, seed: 5520})}
      <K.Flag f={c.f} p={[x(-7) + 2.6, E.h(x(-7) + 2.6, -7), -7]} h={5} />
      <K.Arrows f={c.f} from={[x(20), 4, 20]} to={[x(-2), 0, -2]} n={46} start={6} />
      <K.DustClouds f={c.f} sources={[[x(-4), 0, -4], [x(-9), 0, -9]]} per={11} size={2} opacity={0.45} /></>); }],
  // a land worn out by war
  [329, c => { const E = field({sky: 'dusk', land: 'hills', seed: 553, ground: 'ash', veg: 'sparse', clear: 10});
    return shot(c, E, {from: [4.6, 2.0, 4.6], to: [3.2, 1.5, 5.4], at: [-0.2, 0.9, -0.4], fov: 44, ap: 4}, <>
      <K.Fire p={[0, E.h(0, 0), 0]} f={c.f} s={lerp(0.75, 0.45, c.u)} light={14} seed={553} />
      {man(c, E, 'sipahi__sit', -1.6, 0.2, PI / 2)}{man(c, E, 'sipahi2__sit', 0.3, -1.7, -0.1)}{man(c, E, 'netsi__think', 1.9, -0.9, -1.1)}{man(c, E, 'gaon__mourn', -1.5, -2.0, 0.6)}{man(c, E, 'bachcha1__sit', -0.6, -2.1, 0.3)}
      {H.lying(c, E, 'sipahi__stand', 2.2, 1.0, 1.9)}<K.Pot p={[1.2, E.h(1.2, 1.3), 1.3]} broken /><K.ShieldProp p={[-2.6, E.h(-2.6, 1.4) + 0.1, 1.4]} />
      <K.House p={[-5.4, E.h(-5.4, -7), -7]} seed={553} c="#8a6a4a" ry={0.5} /><K.SmokeColumn p={[5, E.h(5, -11), -11]} f={c.f} n={12} rise={7} size={1.3} seed={553} opacity={0.4} /></>); }],
  // 1615, under Jahangir
  [330, c => { const E = hall(c.f, 'marble', 560, {w: 11, depth: 12});
    return shot(c, E, {from: [2.4, 2.6, -1.0], to: [1.1, 2.0, -3.4], at: [0, 1.6, -7.8], fov: 42, ap: 3, fade: 'dip'}, <>
      <K.Throne p={[0, 0.3, -8.4]} dais={3} c="#1f5a42" />{man(c, E, 'jahangir__throne', 0, -8.5, 0, {y: 0.3})}<K.Parasol p={[1.0, 0.3, -9]} pole={3.2} s={1.1} c="#1f5a42" tilt={0.12} />
      {court(c, E, [-3.2, 3.2], -6.6)}{man(c, E, 'darbari__offer', -0.9, -5.6, 2.6)}</>); }],
  [330.5, c => { const E = hall(c.f, 'rajput', 561, {w: 9, depth: 9});
    const w = seg(c.u, 0.1, 0.9);
    return shot(c, E, {from: [1.8, 2.5, -1.8], to: [1.0, 2.1, -2.3], at: [0, 0.9, -4.6], fov: 42, ap: 6}, <>
      <K.LowTable p={[0, 0, -4.1]} w={1.3} d={0.8} /><K.Scroll p={[0, 0.63, -4.1]} w={0.55} l={0.7} reveal={w} seed={561} /><K.Inkpot p={[0.45, 0.63, -4.3]} />
      {man(c, E, 'amar__sit', 0, -5.0, 0, {idle: 0.4})}{man(c, E, 'mughal__stand', 1.7, -4.4, -1.3)}{man(c, E, 'netsi__mourn', -1.7, -5.3, 0.9)}{man(c, E, 'bhama__think', -2.0, -3.9, 1.5)}
      <K.Diya p={[-0.45, 0.63, -4.3]} f={c.f} /></>); }],
  // Chittor comes back to Mewar
  [331, c => { const E = field({sky: 'morning', land: 'flat', seed: 562, ground: 'ochre', veg: 'scrub', clear: 16});
    const open = seg(c.u, 0.05, 0.65);
    return shot(c, E, {from: [-2.6, 1.3, 13.5], to: [-0.8, 2.6, 10.4], at: [0, 3.4, -2], fov: 48, ap: 2}, <>
      <K.Gate p={[0, 0, -2]} open={open} w={5} /><K.Fort p={[0, 0, -12]} w={38} h={7} tower seed={562} base={false} />
      {[-4.4, 4.4].map(x => <K.Flag key={x} f={c.f} p={[x, 5.8, -2]} h={1.2 + seg(c.u, 0.25, 0.8) * 2.4} s={1.3} />)}
      {walk(c, E, 'sipahi__walk', [-0.9, 6], [-0.9, -0.6], {stride: 1.1})}{walk(c, E, 'sipahi2__walk', [0.9, 6.8], [0.9, 0.2], {stride: 1.1})}{walk(c, E, 'harkara__walk', [0, 7.8], [0, 1.2], {stride: 1.1})}
      {man(c, E, 'gaon__raise', -3.6, 2.4, 1.0)}{man(c, E, 'kisan__raise', 3.6, 2.0, -1.0)}{man(c, E, 'bachcha2__raise', 3.0, 3.6, -0.9)}</>); }],
  // suzerainty on paper
  [331.34, c => { const E = K.table(c.f, 563, {cloth: '#1f4a38', light: 'day'});
    const stamp = Math.floor(c.d * 0.45);
    const k = clamp((c.f - stamp) / 8), up = clamp((c.f - stamp - 14) / 16);
    return shot(c, E, {from: [0.7, 1.9, 1.7], to: [0.2, 1.7, 1.35], at: [0, 0, 0], fov: 40, ap: 6, shake: [stamp + 8, 0.02]}, <>
      <K.Scroll p={[0, 0.02, 0]} w={0.9} l={1.25} seed={563} seal={c.f > stamp + 8} />
      <group position={[0.22, 0.42 - k * k * 0.34 + up * 0.5, 0.42]}><K.Cyl p={[0, 0.14, 0]} r={0.05} h={0.26} c="#c99b4a" m={0.8} ro={0.3} /><K.Cyl p={[0, 0, 0]} r={0.11} h={0.06} c="#8a1c1c" /></group>
      <K.Quill p={[-0.62, 0.05, 0.1]} f={c.f} /><K.Inkpot p={[-0.7, 0.02, -0.4]} /><K.Coins p={[0.75, 0.02, -0.4]} n={40} r={0.14} seed={563} h={0.06} /></>); }],
  // the Maharana himself never goes to that court
  [331.67, c => { const E = field({sky: 'gold', land: 'lake', seed: 564, ground: 'sand', veg: 'scrub', f: c.f, clear: 8});
    return shot(c, E, {from: [3.6, 4.4, -7.0], to: [1.6, 3.9, -5.0], at: [-0.4, 3.2, 2], fov: 44, ap: 4}, <>
      <K.Box p={[0, 0.9, -1]} s={[9, 1.8, 6]} c="#e0d0b0" />{Array.from({length: 13}).map((_, i) => <K.Box key={i} p={[-4.2 + i * 0.7, 2.05, 1.85]} s={[0.42, 0.5, 0.3]} c="#e8dcc0" />)}
      {man(c, E, 'amar__behind', 0, 0.7, 0.1, {y: 1.8 - E.h(0, 0.7), idle: 0.4})}
      <K.Chhatri p={[-3.2, 1.8, 0.4]} s={1.1} /><K.Flag f={c.f} p={[2.4, 1.8, 0.8]} h={3.6} />
      <K.Fort p={[13, -0.4, 24]} w={14} h={4} c="#e8dcc0" seed={564} base={false} /><K.Temple p={[-15, E.h(-15, 26), 26]} c="#e8dcc0" /></>); }],
  // centuries later: the statue
  [332, c => { const E = chavand(570, 'morning', 'ochre', 15);
    return shot(c, E, {from: [-7.6, 1.2, 9.2], to: [-5.2, 2.0, 10.2], at: [0, 4.0, 0], fov: 46, ap: 2, fade: 'flash', lin: true}, <>
      <Plinth p={[0, 0, 0]} />
      {H.bronze(<K.Mounted horse={c.a.chetak_rear} rider={c.a.pratap_spear} frame={7} position={[0, 2.47, -0.3]} ry={0} scale={1.12} />)}
      {[[-3.4, 3.2, 'gaon__namaste'], [-1.6, 4.0, 'bachcha1__raise'], [0.4, 4.3, 'vyapari__stand'], [2.4, 3.8, 'kisan__namaste'], [3.8, 2.4, 'dasi__stand'], [-4.2, 1.2, 'kavi__stand']].map(([x, z, n], i) => <React.Fragment key={i}>{man(c, E, n as string, x as number, z as number, faceTo(x as number, z as number, 0, 0))}</React.Fragment>)}
      <H.Petals p={[0, E.h(0, 3) + 0.02, 3.1]} n={140} r={1.4} seed={570} />{[-6, 6].map(x => <K.Flag key={x} f={c.f} p={[x, E.h(x, -3), -3]} h={5.6} />)}</>); }],
  // self-respect: the young look up
  [332.36, c => { const E = chavand(570, 'gold', 'ochre', 15);
    return shot(c, E, {from: [1.9, 1.3, 6.8], to: [1.2, 1.5, 6.0], at: [0.1, 1.5, 4.0], at2: [0, 3.6, 0.6], fov: 40, ap: 7}, <>
      <Plinth p={[0, 0, 0]} />
      {H.bronze(<K.Mounted horse={c.a.chetak_rear} rider={c.a.pratap_spear} frame={7} position={[0, 2.47, -0.3]} ry={0} scale={1.12} />)}
      {man(c, E, 'bachcha1__namaste', -0.45, 4.3, PI)}{man(c, E, 'bachcha2__point', 0.55, 4.1, PI - 0.15)}{man(c, E, 'gaon__stand', -1.6, 4.6, PI - 0.3)}
      {man(c, E, 'kisan__heart', 2.4, 3.8, -2.4)}</>); }],
  // the one name: Maharana Pratap
  [332.68, c => { const E = field({sky: 'dawn', land: 'hills', seed: 640, ground: 'ochre', veg: 'scrub', clear: 9, fog: [90, 330]});
    const top = E.h(0, 0) + 3.05;
    return shot(c, E, {from: [3.6, 1.0, 6.2], to: [5.8, 1.5, 9.2], at: [0, 4.9, 0], at2: [0, 4.6, 0], fov: 42, ap: 2}, <>
      <K.Hill p={[0, E.h(0, 0) - 1, 0]} s={[6.5, 4, 5.5]} c="#8a6440" seed={3} />
      <K.Rock p={[0, top - 0.55, 0]} s={[2.0, 0.55, 1.6]} c="#9a7650" />
      <K.Mounted horse={c.a.chetak_rear} rider={c.a.pratap_spear} frame={Math.min(7, c.f / 5)} position={[0, top - 0.08, 0]} ry={-0.9} />
      <K.Flag f={c.f} p={[-1.7, top - 0.4, -0.5]} h={5} s={1.5} />
      {Array.from({length: 150}).map((_, i) => <K.Ball key={i} p={[(rnd(i) - 0.5) * 16, top + 6 - ((rnd(i + 1) * 9 + c.f * 0.025) % 9), (rnd(i + 2) - 0.5) * 12]} s={[0.05, 0.015, 0.035]} c={['#e8701a', '#f0b020', '#d83030'][i % 3]} />)}
    </>); }],
];

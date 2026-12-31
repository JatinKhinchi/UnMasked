// Chapter 1: the hook (sentences 1-23)
import React from 'react';
import * as K from './kit';
import * as H from './h';
const {shot, man, mounted, ride, troops, tusker, field, hall, table, mapShot, faceTo, rnd, seg} = K;

// boulders lining a pass along z
export const crags = (E: K.Env, z0: number, z1: number, gap: number, seed: number, n = 90) => Array.from({length: n}).map((_, i) => {
  const side = i % 2 ? 1 : -1, z = z0 + rnd(i + seed) * (z1 - z0), s = 1.2 + rnd(i + seed + 1) * 3.2;
  const x = side * (gap + s + rnd(i + seed + 2) * 6 + 2 * Math.sin(z * 0.11 + seed));
  return <K.Rock key={`c${seed}${i}`} p={[x, E.h(x, z) + s * (0.25 + rnd(i + seed + 3) * 0.7), z]} s={[s, s * (0.9 + rnd(i + seed + 4)), s]} ry={rnd(i) * 6} c={['#a8794c', '#c29360', '#8c6240', '#b98a58'][i % 4]} />;
});

export const c01: K.Cut[] = [
  [1, c => { const E = field({sky: 'hot', land: 'pass', seed: 3, veg: 'sparse', ground: 'turmeric', shadow: 45, at: [0, 0, 0]});
    return shot(c, E, {from: [2, 30, -74], to: [-1, 17, -48], at: [0, 2, -5], at2: [0, 2, 10], fov: 50, ap: 1, fade: 'dip'}, <>{crags(E, -60, 70, 7, 11)}</>); }],
  [1.34, c => { const E = field({sky: 'hot', land: 'pass', seed: 5, veg: 'sparse', ground: 'ochre'});
    return shot(c, E, {from: [3.5, 0.5, 6], to: [3, 0.7, 4.5], at: [-2, 9, -8], at2: [-4.5, 15, -8], fov: 62, ap: 0, exp: 1.06}, <>{crags(E, -30, 6, 6, 23, 50)}
      <K.Rock p={[-4, E.h(-4, -2) + 3, -2]} s={[2.4, 4.2, 2.2]} /></>); }],
  [1.66, c => { const E = field({sky: 'gold', land: 'pass', seed: 8, veg: 'scrub', ground: 'turmeric', clear: 8});
    return shot(c, E, {from: [0.6, 1.7, -14], to: [-0.4, 1.9, 3], at: [0, 1.6, 8], at2: [0, 2.2, 30], fov: 52, lin: true}, <>{crags(E, -12, 60, 3.6, 41, 110)}</>); }],
  [2, c => { const E = field({sky: 'morning', land: 'pass', seed: 9, ground: 'turmeric', clear: 8});
    return shot(c, E, {from: [-4, 2.6, 9], to: [-3, 2.2, 7.5], at: [0, 1.2, -4], fov: 42, ap: 5}, <>{crags(E, -30, 30, 6, 57)}
      {K.walk(c, E, 'kisan__walk', [-1.5, -9], [0.8, 2], {stride: 1.3})}
      {[0, 1, 2, 3, 4].map(i => <group key={i} position={[0.9 + rnd(i) * 2 - 1, 0, -7.5 + i * 1.1 + c.u * 5]}><K.Ball p={[0, 0.5, 0]} s={[0.24, 0.22, 0.38]} c={i % 2 ? '#e8e0d0' : '#8a6a4a'} /><K.Ball p={[0, 0.7, 0.4]} s={0.13} c="#4a3626" />{[-0.12, 0.12].map(x => [-0.2, 0.2].map(z => <K.Cyl key={`${x}${z}`} p={[x, 0.18, z]} r={0.035} h={0.38} c="#3a2a1c" />))}</group>)}</>); }],
  [2.38, c => { const E = field({sky: 'dusk', land: 'valley', seed: 2, ground: 'earth', shadow: 40});
    return shot(c, E, {from: [-6, 6, -30], to: [-2, 10, -38], at: [2, 3, 6], fov: 46, ap: 2}, <>
      {troops(c, E, {side: 'raj', z: -10, x: -4, rows: 6, cols: 8, speed: 0.02, riders: 4, seed: 201}, {side: 'mug', z: 18, x: 6, rows: 7, cols: 14, speed: 0.02, riders: 3, seed: 202})}
      {[-14, -8, -2].map((x, i) => <K.Flag key={i} f={c.f} p={[x, E.h(x, -14), -14]} />)}
      {[0, 8, 16].map(x => <K.Flag key={x} f={c.f} kind="mughal" p={[x, E.h(x, 26), 26]} h={4.6} />)}</>); }],
  [2.68, c => { const E = table(c.f, 2, {cloth: '#3a2414'});
    return shot(c, E, {from: [0.75, 1.55, 1.2], to: [0.4, 1.25, 0.9], at: [0.05, 0, 0.05], at2: [0.2, 0, 0.18], fov: 36, ap: 9, near: 0.05}, <>
      <K.Scroll p={[0, 0, 0]} w={1.0} l={1.35} seed={4} />
      <K.Quill p={[0.12, 0.08, 0.2]} f={c.f} write /><K.Inkpot p={[0.72, 0, -0.25]} /><K.Diya p={[-0.8, 0, -0.45]} f={c.f} /></>); }],
  [3, c => mapShot(c, {center: [76, 25.3], scale: 4300, zoom: [0.8, 2.15], pan: [-270, 0], seed: 3, tone: 'day',
    areas: [{at: 'rajsamand', km: 40, col: '#c2561a', t0: 0.25, t1: 0.6}],
    pins: [{at: [74.3, 26.6], name: 'RAJASTHAN', t: 0.02, col: 'transparent', size: 1.5}, {at: 'rajsamand', name: 'Rajsamand', t: 0.3, dy: -18}, {at: 'haldighati', name: 'Haldighati', t: 0.62, icon: 'swords', dx: -34, dy: 40}]})],
  [4, c => { const E = hall(c.f, 'mughal', 4, {w: 11});
    return shot(c, E, {from: [1.6, 0.6, -1.6], to: [0.5, 0.9, -3.6], at: [0, 1.25, -7.5], at2: [0, 1.35, -7.5], fov: 38, ap: 7}, <>
      <K.Throne p={[0, 0.3, -7.4]} c="#7a1420" dais={3} />{man(c, E, 'akbar__throne', 0, -7.5, 0, {y: 0.3})}
      {man(c, E, 'darbari__stand', -2.2, -6.4, 1.1)}{man(c, E, 'darbari2__stand', 2.3, -6.6, -1.1)}{man(c, E, 'mughal__stand', -3, -8, 0.6)}{man(c, E, 'mughal__stand', 3, -8, -0.6)}</>); }],
  [5, c => { const E = field({sky: 'hot', land: 'flat', seed: 12, ground: 'sand', veg: 'sparse', shadow: 45});
    return shot(c, E, {from: [-24, 17, 24], to: [-10, 11, 30], at: [0, 0, -10], fov: 48, ap: 1}, <>
      {troops(c, E, {side: 'mug', x: -9, z: 6, ry: 0, rows: 16, cols: 9, dx: 1.5, speed: 0.022, seed: 501}, {side: 'mug', x: 7, z: 6, ry: 0, rows: 14, cols: 9, dx: 1.5, speed: 0.022, seed: 502, riders: 3})}
      {[-22, -2, 16].map((x, i) => <K.Flag key={i} f={c.f} kind={i % 2 ? 'mughal2' : 'mughal'} p={[x, E.h(x, 8), 8 - i * 3]} h={5} />)}</>); }],
  [5.2, c => { const E = field({sky: 'gold', land: 'flat', seed: 13, ground: 'ochre', veg: 'sparse'});
    return shot(c, E, {from: [-7.5, 0.9, 9], to: [-6.8, 1.2, 8], at: [0, 2.6, 0], fov: 46, ap: 3}, <>
      {[[0, 1.5], [-3.4, -5], [3.6, -9]].map(([x, z], i) => tusker(c, E, x, z + c.f * 0.018, 0, {model: ['elephant', 'elephant__gajraj', 'elephant__ranmadar'][i], rate: 0.26, howdah: 'gunner__ride', key: `e${i}`}))}
      <K.DustClouds f={c.f} sources={[[0, 0, 2], [-3, 0, -4], [3, 0, -8]]} per={5} size={1.8} /></>); }],
  [5.4, c => { const E = field({sky: 'day', land: 'flat', seed: 14, ground: 'sand', veg: 'sparse'});
    const z = -8 + c.f * 0.13;
    return shot(c, E, {from: [7, 1.3, -2], to: [7.5, 1.5, 8], at: [0, 1.4, -5], at2: [0, 1.4, 5], fov: 44, ap: 3, lin: true}, <>
      {[0, 1, 2, 3, 4, 5, 6].map(i => mounted(c, E, `mughorse${i % 3}`, `mughal${i % 2 ? '2' : ''}__ride`, (i % 3) * 1.9 - 2, z - Math.floor(i / 3) * 3.1 + (i % 2), 0, {rate: 0.55, phase: i * 5}))}
      <K.DustClouds f={c.f} sources={[[0, 0, z - 1, 2], [-2, 0, z - 5, 2], [2, 0, z - 7, 2]]} per={6} size={1.4} /></>); }],
  [5.6, c => { const E = field({sky: 'gold', land: 'flat', seed: 15, ground: 'ochre'});
    return shot(c, E, {from: [4.4, 1.55, 1.8], to: [3.6, 1.7, 2.8], at: [-0.5, 1.5, -1.5], fov: 40, ap: 9}, <>
      {[0, 1, 2, 3, 4, 5].map(i => man(c, E, 'archer__aim', -0.4 - i * 0.15, 1.2 - i * 1.5, -0.1, {idle: 0.4}))}
      {[0, 1, 2, 3].map(i => man(c, E, 'archer__aim', -2.4, 0.6 - i * 1.7, -0.1))}
      <K.Arrows f={c.f} from={[-1, 2.4, 1]} to={[-1, 1, 30]} n={44} start={c.d * 0.35} /></>); }],
  [5.8, c => { const E = field({sky: 'overcast', land: 'flat', seed: 16, ground: 'earth'});
    const hit = Math.round(c.d * 0.4);
    return shot(c, E, {from: [3.8, 1.45, 2.6], to: [3.3, 1.45, 3.1], at: [0, 1.3, -0.4], fov: 38, ap: 9, shake: [hit, 0.09]}, <>
      {[0, 1, 2, 3, 4].map(i => { const z = 1.1 - i * 1.3, t = c.f - hit - i * 2; return <React.Fragment key={i}>{man(c, E, 'gunner__fire', -0.3, z, 0, {idle: 0.2, rz: t > 0 && t < 8 ? 0.03 : 0})}
        <K.Gun p={[-0.45, 1.36, z + 0.42]} />
        {t > 0 && t < 5 && <><pointLight position={[-0.45, 1.4, z + 1.6]} color="#ffb050" intensity={14} distance={6} /><K.Ball p={[-0.45, 1.37, z + 1.55]} s={[0.13, 0.13, 0.3]} c="#ffd070" /></>}
        {t > 0 && <K.SmokeColumn p={[-0.45, 1.3, z + 1.6]} f={t} once n={9} rise={1.2} size={0.45} color="#d8d0c4" opacity={0.6} wind={0.6} seed={i} />}</React.Fragment>; })}</>); }],
  [6, c => { const E = field({sky: 'gold', land: 'hills', seed: 4, ground: 'ochre', shadow: 36});
    return shot(c, E, {from: [-12, 4, 14], to: [-5, 3, 16], at: [2, 1.5, -5], fov: 44, ap: 3}, <>
      {troops(c, E, {side: 'raj', z: 2, rows: 7, cols: 9, dx: 2, dz: 2.6, riders: 1, speed: 0.03, seed: 601})}
      {[-9, -3, 4, 10].map((x, i) => <K.Flag key={i} f={c.f} p={[x, E.h(x, -3), -3 - i]} h={4.2} />)}</>); }],
  [6.55, c => { const E = field({sky: 'gold', land: 'hills', seed: 6, ground: 'earth', veg: 'forest', clear: 9});
    const rocks: [number, number, number, number][] = [[0, 0, 2.4, 1.2], [-3.6, -2, 2.2, 1.8], [3.8, -3.5, 2.6, 2.2], [1.8, 2.6, 1.3, 0.5]];
    return shot(c, E, {from: [4.6, 1.2, 8.2], to: [2.6, 1.8, 7], at: [0, 2.6, -1], fov: 44, ap: 6}, <>
      {rocks.map(([x, z, w, h], i) => <K.Rock key={i} p={[x, h - 0.9, z]} s={[w, 1.2, w * 0.8]} ry={i} />)}
      {man(c, E, 'punja__aim', 0, 0.3, 0.25, {y: rocks[0][3] + 0.15})}{man(c, E, 'bhil0', -3.6, -1.8, 0.4, {y: 2.85})}{man(c, E, 'bhil1', 3.8, -3.3, -0.1, {y: 3.25})}{man(c, E, 'bhil2', 1.8, 2.7, 0.1, {y: 1.5})}</>); }],
  [7, c => { const E = field({sky: 'dusk', land: 'flat', seed: 18, ground: 'earth', shadow: 55, veg: 'sparse'});
    return shot(c, E, {from: [-6, 34, -48], to: [-2, 46, -58], at: [0, 0, 8], fov: 50, ap: 0}, <>
      {troops(c, E, {side: 'raj', z: -10, rows: 4, cols: 9, riders: 3, speed: 0.012, seed: 701}, {side: 'mug', z: 14, x: -24, rows: 14, cols: 17, dx: 1.5, speed: 0.012, seed: 702}, {side: 'mug', z: 14, x: 2, rows: 14, cols: 17, dx: 1.5, riders: 5, speed: 0.012, seed: 703}, {side: 'mug', z: 14, x: 28, rows: 14, cols: 16, dx: 1.5, speed: 0.012, seed: 704})}</>); }],
  [7.45, c => { const E0 = {key: 'bow', h: () => 0, node: (k: React.ReactNode) => k} as K.Env;
    return H.ember(c, '7', {from: [2.2, 0.55, 8.4], to: [0.8, 0.75, 6.4], at: [0, 1.75, 0], fov: 40, sunX: 0.6, sunY: 3.6}, H.flat(<>
      {man(c, E0, 'pratapraj__stand', 0, 0, 0.25, {s: 1.25})}
      {[-4.2, -2.7, 2.6, 4.1].map((x, i) => <React.Fragment key={x}>{man(c, E0, 'raja__bow', x, -0.4 - (i % 2) * 0.6, x < 0 ? 1.45 : -1.45, {rx: seg(c.u, 0.1, 0.55) * 0.22})}</React.Fragment>)}
    </>)); }],
  [7.74, c => { const E = field({sky: 'dawn', land: 'hills', seed: 7});
    return shot(c, E, {from: [0.55, 1.68, 1.3], to: [0.3, 1.72, 0.95], at: [0, 1.66, 0], fov: 32, ap: 14, near: 0.05}, <>{man(c, E, 'pratap__stand', 0, 0, 0.12)}</>); }],
  [8, c => { const E = field({sky: 'gold', land: 'rise', seed: 8, ground: 'ochre'});
    return shot(c, E, {from: [-4.6, 0.55, 3.6], to: [-3.9, 0.8, 3.0], at: [0, 1.8, 0], fov: 42, ap: 5}, <>
      {mounted(c, E, 'chetak_rear', 'pratap__ridesword', 0, 0, -0.5, {rate: 9 / Math.max(1, c.d)})}
      <K.Flag f={c.f} p={[2.2, E.h(2.2, -1.5), -1.5]} h={4.4} /><K.DustClouds f={c.f} sources={[[0, 0, -0.5]]} per={8} size={1.2} /></>); }],
  [9, c => { const E = field({sky: 'overcast', land: 'flat', seed: 19, ground: 'sand', shadow: 40});
    return shot(c, E, {from: [2, 0.9, 16], to: [-2, 1.6, 12], at: [0, 4.2, -4], fov: 50, ap: 1}, <>
      {Array.from({length: 18}).map((_, i) => <K.Flag key={i} f={c.f} kind={i % 2 ? 'mughal' : 'mughal2'} p={[(i - 8.5) * 2.1, E.h((i - 8.5) * 2.1, -2 - (i % 3) * 4), -2 - (i % 3) * 4]} h={5 + (i % 4)} s={1.3} />)}
      {tusker(c, E, -6, -9, 0.25, {rate: 0.1, howdah: 'mughal2__ride'})}{tusker(c, E, 7, -11, -0.3, {rate: 0.1, model: 'elephant__gajraj', howdah: 'mughal__ride', key: 'k2'})}
      {troops(c, E, {side: 'mug', z: 1, ry: 0, rows: 3, cols: 16, seed: 901})}</>); }],
  [9.55, c => { const E = field({sky: 'gold', land: 'hills', seed: 21, ground: 'ochre'});
    return shot(c, E, {from: [2.8, 1.0, 5.2], to: [1.6, 1.3, 4.4], at: [0, 3.0, 0], fov: 46, ap: 4}, <>
      <K.Flag f={c.f} p={[0, E.h(0, 0), 0]} h={4} s={1.25} />{[0, 1, 2, 3, 4].map(i => <K.Rock key={i} p={[Math.cos(i * 1.3) * 0.8, E.h(0, 0) + 0.1, Math.sin(i * 1.3) * 0.8]} s={[0.55, 0.35, 0.5]} ry={i} />)}</>); }],
  [10, c => { const E = hall(c.f, 'mughal', 7, {w: 11, depth: 12});
    const bow = c.u > 0.4;
    return shot(c, E, {from: [-3.6, 2.6, -0.4], to: [-2.4, 2.0, -2.2], at: [0.2, 1.1, -7], fov: 44, ap: 5}, <>
      <K.Throne p={[0, 0.42, -9.2]} dais={4} />{man(c, E, 'akbar__throne', 0, -9.3, 0, {y: 0.42})}
      {[['bharmal', -1.5, -6.6], ['raja', 1.4, -6.3], ['bhim', -1.7, -4.6], ['bhagwant', 1.6, -4.3]].map(([n, x, z]) => man(c, E, `${n}__${bow ? 'bow' : 'namaste'}`, x as number, z as number, faceTo(x as number, z as number, 0, -9.3)))}</>); }],
  [11, c => { const E = hall(c.f, 'rajput', 2);
    return shot(c, E, {from: [-0.9, 1.6, -2.6], to: [-0.35, 1.68, -3.7], at: [0, 1.62, -5.2], fov: 34, ap: 11, near: 0.05}, <>
      {man(c, E, c.u < 0.45 ? 'pratapraj__stand' : 'pratapraj__fist', 0, -5.2, c.u < 0.45 ? -0.7 : -0.2)}</>); }],
  [12, c => { const E = field({sky: 'dawn', land: 'hills', seed: 22, ground: 'turmeric'});
    return shot(c, E, {from: [2.6, 0.9, 2.6], to: [1.7, 0.75, 1.8], at: [0, 0.75, 0], fov: 40, ap: 8}, <>
      {man(c, E, 'pratap__kneel', 0, 0, 0.65, {idle: 0.5})}
      {Array.from({length: 40}).map((_, i) => { const k = (c.f * 0.02 + rnd(i)) % 1; return <K.Ball key={i} p={[0.24 + (rnd(i + 1) - 0.5) * 0.12 + k * 0.1, 0.62 - k * 0.6, 0.42 + (rnd(i + 2) - 0.5) * 0.12]} s={0.012} c="#e6b838" />; })}</>); }],
  [12.5, c => { const E = field({sky: 'dawn', land: 'hills', seed: 24, ground: 'ochre'});
    return shot(c, E, {from: [-7, 3.4, -9], to: [-4, 4.6, -11], at: [0, 2.2, 4], fov: 46, ap: 3}, <>
      <K.Rock p={[0, 0.4, 0]} s={[3.4, 1.9, 3]} />{man(c, E, 'pratapraj__behind', 0.1, 0.4, 0.15, {y: 2.05})}
      <K.Flag f={c.f} p={[1.6, 1.4, -0.4]} h={3.6} /></>); }],
  [13, c => { const E = field({sky: 'dawn', land: 'valley', seed: 25, ground: 'turmeric', shadow: 45});
    return shot(c, E, {from: [-44, 9, 2], to: [-36, 7, 2], at: [0, 1.5, 2], fov: 46, ap: 1}, <>
      {troops(c, E, {side: 'raj', z: -14, rows: 5, cols: 12, riders: 4, seed: 131}, {side: 'mug', z: 18, rows: 9, cols: 18, riders: 4, seed: 132})}</>); }],
  [14, c => { const E = field({sky: 'dawn', land: 'flat', seed: 26, ground: 'earth'});
    const hit = (c.f % 9);
    return shot(c, E, {from: [2.2, 1.7, 2.6], to: [1.8, 1.5, 2.1], at: [-0.1, 0.9, 0], fov: 40, ap: 8, shake: [c.f - hit, 0.03]}, <>
      <K.Nagada p={[0, 0, 0.55]} hit={hit} />{man(c, E, c.f % 18 < 9 ? 'sipahi__drum0' : 'sipahi__drum1', 0, -0.25, 0, {idle: 0.3})}
      <K.Nagada p={[-2.2, 0, -1.2]} s={0.9} hit={(c.f + 4) % 9} />{man(c, E, c.f % 18 < 9 ? 'sipahi2__drum1' : 'sipahi2__drum0', -2.2, -2, 0)}
      {troops(c, E, {side: 'raj', z: -6, rows: 3, cols: 10, seed: 141})}</>); }],
  [14.3, c => { const E = field({sky: 'gold', land: 'flat', seed: 27});
    const up = c.u > 0.3;
    return shot(c, E, {from: [0.4, 0.7, 3.6], to: [0.1, 1.0, 3.0], at: [0, 2.0, -0.6], fov: 48, ap: 7, shake: [Math.round(c.d * 0.3), 0.05]}, <>
      {[['jhala', -1.35, -0.2], ['krishnadas', 0, -0.5], ['netsi', 1.35, -0.15], ['sipahi', -0.6, -2], ['sipahi2', 0.8, -2.2], ['sipahi', 2.4, -1.6], ['sipahi2', -2.4, -1.5]].map(([n, x, z], i) => man(c, E, `${n}__${up ? 'raise' : 'guard'}`, x as number, z as number, (rnd(i) - 0.5) * 0.3))}</>); }],
  [14.55, c => { const E = field({sky: 'gold', land: 'pass', seed: 28, ground: 'turmeric', clear: 4, shadow: 40});
    return shot(c, E, {from: [0, 1.0, -9], to: [0, 2.6, -12], at: [0, 6, 14], fov: 58, ap: 1, shake: [8, 0.14]}, <>{crags(E, -8, 40, 8, 77, 70)}
      {troops(c, E, {side: 'raj', z: 10, rows: 8, cols: 9, riders: 5, seed: 142})}
      {[-13, -11, 11, 13.5].map((x, i) => man(c, E, i % 2 ? 'sipahi__raise' : 'sipahi2__raise', x, 6 + i * 4, x < 0 ? 1.3 : -1.3))}</>); }],
  [14.8, c => { const E = field({sky: 'gold', land: 'pass', seed: 29, ground: 'turmeric', clear: 6});
    const open = Math.min(1, c.u * 2);
    return shot(c, E, {from: [0.9, 1.75, 1.6], to: [0.5, 1.8, 1.15], at: [0, 1.68, 0], fov: 36, ap: 12, near: 0.05, shake: [4, 0.02]}, <>{crags(E, -20, 0, 6, 91, 40)}
      {man(c, E, 'sipahi2__raise', 0, 0, 0.4 + open * 0.1)}{troops(c, E, {side: 'raj', z: -5, rows: 4, cols: 7, seed: 143})}</>); }],
  [15, c => { const E = field({sky: 'gold', land: 'flat', seed: 30, ground: 'turmeric', shadow: 26, at: [0, 0, 0]});
    const z = -13 + c.f * 0.17;
    return shot(c, E, {from: [-6.5, 1.3, z + 3], to: [-5.2, 1.1, z + 1 + c.d * 0.17], at: [0, 1.3, -13], at2: [0, 1.3, -13 + c.d * 0.17], fov: 44, ap: 6, lin: true}, <>
      {mounted(c, E, 'chetak_gallop', 'pratap__ridesword', 0, z, 0, {rate: 0.6})}
      <K.Falling c={c} env={E} list={Array.from({length: 16}).map((_, i) => ({side: 'mug' as const, x: (i % 2 ? 1.3 : -1.6) + (rnd(i) - 0.5), z: -9 + i * 1.6, ry: Math.PI + (i % 2 ? -0.5 : 0.5), hit: Math.max(2, Math.round((-9 + i * 1.6 + 13) / 0.17) - 5), seed: 150 + i}))} />
      <K.DustClouds f={c.f} sources={[[0, 0, z - 0.8, 2.2], [0.3, 0, z - 2, 2]]} per={7} size={1.3} /></>); }],
  [15.55, c => { const E = field({sky: 'gold', land: 'flat', seed: 31, ground: 'turmeric'});
    const z = -16 + c.f * 0.15;
    return shot(c, E, {from: [1.6, 1.0, 1], to: [1.2, 1.2, 1 + c.d * 0.05], at: [0, 1.6, -8], at2: [0, 1.6, -8 + c.d * 0.15], fov: 50, ap: 6, lin: true}, <>
      {mounted(c, E, 'chetak_gallop', 'pratap__ridespear', 0, z, 0, {rate: 0.62})}
      {troops(c, E, {side: 'mug', z: -1, x: -5.5, rows: 6, cols: 4, seed: 152}, {side: 'mug', z: -1, x: 6, rows: 6, cols: 4, seed: 153})}
      <K.DustClouds f={c.f} sources={[[0, 0, z - 1, 2.5]]} per={9} size={1.5} /></>); }],
  [16, c => { const E = field({sky: 'morning', land: 'rise', seed: 32, ground: 'ochre'});
    return shot(c, E, {from: [2.0, 1.75, 2.9], to: [1.25, 1.78, 2.1], at: [0, 1.6, 1.0], fov: 36, ap: 10, near: 0.05}, <>
      <K.Model a={c.a.chetak_stand} frame={c.f / 4} position={[0, E.h(0, 0), 0]} ry={0.25} /></>); }],
  [17, c => { const E = field({sky: 'gold', land: 'flat', seed: 33, ground: 'turmeric'});
    return shot(c, E, {from: [-0.9, 2.5, 1.5], to: [-0.45, 2.45, 1.0], at: [0, 2.42, 0.1], fov: 30, ap: 15, near: 0.05}, <>
      {mounted(c, E, 'chetak_stand', 'pratap__ridespear', 0, 0, -0.1, {rate: 0.1})}{troops(c, E, {side: 'raj', z: -7, rows: 4, cols: 9, riders: 3, seed: 171})}</>); }],
  [17.42, c => { const E = field({sky: 'hot', land: 'flat', seed: 34, ground: 'turmeric', shadow: 36, at: [0, 0, 30]});
    return shot(c, E, {from: [0.9, 2.9, -2.4], to: [0.6, 2.8, -1], at: [0, 3.0, 30], fov: 40, fov2: 17, ap: 2}, <>
      {mounted(c, E, 'chetak_stand', 'pratap__ridespear', 0, 0, 0, {rate: 0.08})}
      {troops(c, E, {side: 'mug', z: 17, x: -8, rows: 7, cols: 8, seed: 172}, {side: 'mug', z: 17, x: 8, rows: 7, cols: 8, seed: 173})}
      {tusker(c, E, 0, 31, Math.PI, {rate: 0.06, howdah: 'mansingh__ride'})}</>); }],
  [17.72, c => { const E = field({sky: 'hot', land: 'flat', seed: 35, ground: 'turmeric'});
    return shot(c, E, {from: [-3.4, 2.4, 5.6], to: [-2.4, 2.8, 4.6], at: [0, 3.5, -0.4], fov: 36, ap: 8}, <>
      {tusker(c, E, 0, 0, 0.1, {rate: 0.08, howdah: 'mansingh__ride'})}
      {troops(c, E, {side: 'mug', z: -7, ry: 0, rows: 4, cols: 9, seed: 174})}<K.Flag f={c.f} kind="mughal" p={[3, 0, -3]} h={6} /></>); }],
  [18, c => { const E = field({sky: 'hot', land: 'flat', seed: 36, ground: 'turmeric'});
    const k = K.seg(c.u, 0.2, 0.95);
    return shot(c, E, {from: [1.9, 1.5, 2.7], to: [1.2, 1.05, 2.0], at: [0, 0.1, 0], fov: 42, ap: 8}, <>
      {[[0, 0, 1.0, 1], [-1.1, -0.7, 0.62, 2], [1.0, -1.2, 0.75, 3], [0.6, 0.9, 0.45, 4]].map(([x, z, r, s], i) => k > i * 0.14 ? <K.Pool key={i} x={x} y={E.h(x, z) + 0.03 + i * 0.002} z={z} r={r * Math.min(1, (k - i * 0.14) * 1.7)} seed={s} /> : null)}
      <K.Sword p={[-0.9, E.h(-0.9, 0.5) + 0.04, 0.5]} rx={-Math.PI / 2} rz={1.1} /><K.ShieldProp p={[1.35, E.h(1.35, 0.1) + 0.12, 0.1]} rx={-1.35} />
      <K.DustClouds f={c.f} sources={[[-2.5, 0, -3], [2.5, 0, -4]]} per={4} size={1.2} /></>); }],
  [19, c => { const E = field({sky: 'smoke', land: 'flat', seed: 37, ground: 'earth', shadow: 55, veg: 'sparse'});
    return shot(c, E, {from: [3.4, 1.3, -11.5], to: [1.6, 2.0, -9.0], at: [-0.6, 2.6, 10], fov: 52, ap: 2}, <>
      {man(c, E, 'rajfoot0', -0.4, -5.2, 0.08)}{man(c, E, 'rajfoot2', 2.0, -4.2, -0.1)}{man(c, E, 'rajfoot4', -3.0, -3.4, 0.2)}
      {tusker(c, E, -7, 12, Math.PI, {rate: 0.12, howdah: 'mughal2__ride', key: 'a'})}{tusker(c, E, 1.5, 15, Math.PI, {rate: 0.12, model: 'elephant__gajraj', howdah: 'mansingh__ride', key: 'b'})}{tusker(c, E, 9.5, 11, Math.PI, {rate: 0.12, howdah: 'mughal__ride', key: 'c'})}
      {troops(c, E, {side: 'mug', z: 9, x: -8, rows: 6, cols: 9, speed: 0.01, seed: 192}, {side: 'mug', z: 9, x: 9, rows: 6, cols: 9, speed: 0.01, seed: 194}, {side: 'mug', z: 19, rows: 10, cols: 22, speed: 0.01, riders: 6, seed: 193})}
      <K.DustClouds f={c.f} sources={[[-8, 0, 8], [8, 0, 8]]} per={6} size={3} opacity={0.35} /></>); }],
  [20, c => { const E = field({sky: 'dusk', land: 'hills', seed: 38, ground: 'earth'});
    const z = -5 + c.f * 0.028;
    return shot(c, E, {from: [-5.2, 0.9, 1.5], to: [-4.2, 1.1, 2.4], at: [0, 1.2, -4], at2: [0, 1.2, -5 + c.d * 0.028], fov: 40, ap: 7, lin: true}, <>
      {mounted(c, E, 'chetak_limp', 'pratap__ride', 0, z, 0, {rate: 0.3})}<K.DustClouds f={c.f} sources={[[0, 0, z - 1]]} per={3} size={0.8} opacity={0.25} /></>); }],
  [21, c => { const E = field({sky: 'smoke', land: 'flat', seed: 39, ground: 'turmeric'});
    const z = -6 + c.f * 0.09;
    return shot(c, E, {from: [3.8, 2.2, 3.4], to: [3.0, 2.8, 4.2], at: [0, 2.6, -4], at2: [0, 2.6, -4 + c.d * 0.09], fov: 44, ap: 7, lin: true}, <>
      {mounted(c, E, 'horse_jhala', 'jhala__ride', 0, z, 0, {rate: 0.5})}<K.Parasol p={[0, 1.95, z - 0.45]} s={0.95} pole={1.55} tilt={Math.sin(c.f * 0.3) * 0.03} />
      <K.DustClouds f={c.f} sources={[[0, 0, z - 1, 2]]} per={7} size={1.3} />{troops(c, E, {side: 'mug', z: 9, rows: 3, cols: 9, seed: 211})}</>); }],
  [22, c => { const E = field({sky: 'night', land: 'hills', seed: 40, ground: 'earth', veg: 'forest', clear: 7});
    return shot(c, E, {from: [-3, 1.3, 5.6], to: [-0.6, 1.2, 4.4], at: [0, 0.9, -1], fov: 42, ap: 8}, <>
      {man(c, E, 'punja__crouch', 0, 0.4, 0.5)}{man(c, E, 'sipahi__crouch', -1.8, -0.8, 0.7)}{man(c, E, 'sipahi2__crouch', 1.6, -1.3, 0.2)}{man(c, E, 'sipahi__crouch', 0.5, -2.6, 0.45)}
      <K.Rock p={[1.3, 0.2, 1.5]} s={[1, 0.7, 0.8]} /><K.Rock p={[-2.6, 0.3, 1.2]} s={[1.2, 1, 1]} /></>); }],
  [22.55, c => { const E = field({sky: 'night', land: 'hills', seed: 42, ground: 'ochre', clear: 16});
    const run = c.u > 0.35;
    return shot(c, E, {from: [-9, 4, 11], to: [-7, 3.2, 9], at: [0, 1, 0], fov: 46, ap: 3}, <>
      <K.Tent p={[-3, E.h(-3, -3), -3]} c="#c8b890" c2="#2a5a44" /><K.Tent p={[4, E.h(4, -5), -5]} c2="#2a5a44" /><K.Fire p={[0, E.h(0, 0), 0]} f={c.f} light={30} />
      {man(c, E, run ? 'mughal__open' : 'mughal__sit', -1.2, 0.4, 2.0)}{man(c, E, run ? 'mughal2__point' : 'mughal2__sit', 1.3, -0.1, -1.6)}
      <K.Arrows f={c.f} from={[14, 8, 14]} to={[0, 0.5, -1]} n={26} start={c.d * 0.35} /></>); }],
  [23, c => { const E = field({sky: 'dawn', land: 'rise', seed: 43, ground: 'ochre'});
    return shot(c, E, {from: [1.0, 0.4, 4.2], to: [2.4, 1.1, 6.6], at: [0, 3.6, 0], fov: 50, ap: 3}, <>
      <K.Flag f={c.f} p={[0, E.h(0, 0), 0]} h={4.6} s={1.3} />{man(c, E, 'sipahi__stand', -0.55, 0.1, 0.4)}</>); }],
  [23.5, c => shot(c, {key: 'ember:23', h: () => 0, node: kids => <><K.EmberSky sunY={4.4} sunX={-3} />{kids}</>}, {from: [-4.5, 0.4, 8], to: [-1.5, 0.6, 6.6], at: [0, 2.1, 0], fov: 40, ap: 0, exp: 1}, <>
      <K.Ground /><K.FlatMounted horse={c.a.chetak_rear} rider={c.a.pratap__ridesword} frame={Math.min(9, c.f / 4)} position={[0, 0, 0]} ry={1.25} /></>)],
];

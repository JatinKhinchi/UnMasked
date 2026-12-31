// Chapter 2: Babur to the young Pratap (sentences 24-45)
import React from 'react';
import * as K from './kit';
import * as H from './h';
const {shot, man, walk, mounted, ride, troops, field, hall, table, mapShot, faceTo, rnd, seg} = K;

export const c02: K.Cut[] = [
  [24, c => { const E = table(c.f, 7, {cloth: '#2e2216'});
    return shot(c, E, {from: [-1.2, 1.7, 1.9], to: [-0.5, 1.4, 1.5], at: [0, 0.05, -0.1], fov: 40, ap: 4, fade: 'dip'}, <>
      <K.Scroll p={[0, 0.02, 0]} w={1.5} l={1.1} lines={6} seed={41} reveal={seg(c.u, 0, 0.6)} /><K.Diya p={[1.05, 0, -0.55]} f={c.f} s={1.4} />
      <K.Sword p={[-1.15, 0.03, 0.3]} rz={1.57} ry={0.5} /><K.Coins p={[1.0, 0, 0.5]} n={40} r={0.22} seed={3} h={0.08} /></>); }],
  [25, c => mapShot(c, {center: [72.4, 35.5], scale: 2400, zoom: [1, 1.18], pan: [60, 40], hills: false, seed: 25, tone: 'dusk', pins: [{at: 'fergana', name: 'Fergana', t: 0.05, icon: 'flag'}, {at: 'kabul', name: 'Kabul', t: 0.45, icon: 'fort', dx: -46}, {at: 'panipat', name: 'Panipat', t: 0.85, icon: 'swords'}], routes: [{pts: ['fergana', 'kabul', [72.3, 33.8], 'lahore', 'panipat'], t0: 0.12, t1: 0.9}]})],
  [25.55, c => { const E = field({sky: 'morning', land: 'valley', seed: 12, ground: 'green', veg: 'scrub'});
    return shot(c, E, {from: [3.4, 1.9, 8], to: [2.6, 1.7, 6], at: [0, 1.7, -2], at2: [0, 1.7, 2], fov: 40, ap: 4}, <>
      {ride(c, E, 'mughorse0', 'babur__ride', [0, -6], [0, 3], {rate: 0.25})}
      {[-3, 3.2, -5.5, 5].map((x, i) => <React.Fragment key={x}>{ride(c, E, `mughorse${i % 3}`, `mugrider${i % 3}`, [x, -10 - i], [x, -1 - i], {rate: 0.25, phase: i * 3})}</React.Fragment>)}
      <K.Flag f={c.f} kind="mughal2" p={[-1.6, E.h(-1.6, -7), -7]} h={4} /></>); }],
  [26, c => { const E = field({sky: 'hot', land: 'flat', seed: 26, ground: 'sand', veg: 'sparse'});
    return shot(c, E, {from: [-9, 5, -12], to: [-6, 3.4, -9], at: [0, 1, 10], fov: 48, ap: 2, shake: [Math.floor(c.d * 0.5), 0.15]}, <>
      {[-4, 0, 4].map((x, i) => <group key={x}><K.Cannon p={[x, E.h(x, 0), 0]} recoil={seg(c.f, 30 + i * 18, 34 + i * 18) * (1 - seg(c.f, 40 + i * 18, 60 + i * 18))} /><K.Blast p={[x, E.h(x, 0) + 0.9, 1.6]} t={(c.f - 30 - i * 18) / 30} s={0.7} seed={i} debris={0} />{man(c, E, 'gunner__stand', x + 1.1, -0.6, 0)}</group>)}
      {troops(c, E, {side: 'mug', z: -4, rows: 3, cols: 12, ry: 0, seed: 261}, {side: 'raj', z: 32, rows: 8, cols: 18, ry: Math.PI, speed: 0.04, riders: 3, seed: 262})}
      {[0, 1, 2, 3, 4, 5].map(i => <K.Blast key={i} p={[rnd(i + 26) * 16 - 8, 0.3, 20 + rnd(i + 27) * 8]} t={(c.f - 60 - i * 16) / 30} seed={i + 4} s={1.2} />)}</>); }],
  [26.4, c => { const E = field({sky: 'smoke', land: 'flat', seed: 27, ground: 'ash', veg: 'sparse'});
    return shot(c, E, {from: [2.6, 1.0, 3.6], to: [2.0, 0.8, 2.8], at: [0, 1.0, 0], at2: [-0.3, 0.6, 0], fov: 40, ap: 6}, <>
      {H.topple(c, E, 'lodi__stand', 0, 0, 0.4, c.d * 0.35)}
      <K.Flag f={c.f} kind="mughal" p={[-2.4, E.h(-2.4, -1), -1]} h={4} fallen={seg(c.u, 0.3, 0.9)} />
      <K.DustClouds f={c.f} sources={[[0, 0, -4], [3, 0, -8], [-4, 0, -6]]} per={6} size={3} opacity={0.4} color="#8a7060" /></>); }],
  [26.7, c => { const E = hall(c.f, 'mughal', 26, {w: 11});
    return shot(c, E, {from: [-2.6, 1.4, -2.8], to: [-1.4, 1.6, -3.8], at: [0, 1.2, -7.4], fov: 40, ap: 3}, <>
      <K.Throne p={[0, 0.3, -7.4]} dais={3} c="#1f4a38" />{man(c, E, 'babur__throne', 0, -7.5, 0, {y: 0.3})}
      {man(c, E, 'sipahi__stand', -2.6, -7, 0.3)}{man(c, E, 'sipahi2__stand', 2.6, -7, -0.3)}
      {walk(c, E, 'darbari__walk', [2.6, -2], [1.4, -5.4], {still: 'darbari__bow', face: -2.5})}</>); }],
  [27, c => { const E = table(c.f, 9, {cloth: '#2a1020', light: 'moon'});
    return shot(c, E, {from: [0.9, 1.1, 1.8], to: [0.5, 0.95, 1.4], at: [0, 0.25, 0], fov: 38, ap: 6, fade: 'dip'}, <>
      <K.Crown p={[-0.25, 0.05, 0]} s={1.2} /><K.Diya p={[0.45, 0, 0.1]} f={c.f} s={1.6} out={seg(c.u, 0.35, 0.8)} /></>); }],
  [28, c => { const E = hall(c.f, 'marble', 28, {w: 12, depth: 13});
    return shot(c, E, {from: [3.4, 2.1, -0.5], to: [2.2, 1.9, -3], at: [0, 1.0, -7], fov: 44, ap: 2}, <>
      <K.Throne p={[0, 0.3, -8.6]} dais={3} c="#22366e" />
      {walk(c, E, 'humayun__walk', [0, -1.5], [0, -7.1], {stride: 1.2, still: 'humayun__stand', face: Math.PI})}
      {[-2.4, 2.4].map(x => [-3, -5.4].map(z => <React.Fragment key={`${x}${z}`}>{man(c, E, 'darbari2__namaste', x, z, faceTo(x, z, 0, z - 1))}</React.Fragment>))}</>); }],
  [29, c => { const E = hall(c.f, 'night', 29, {carpet: true});
    return shot(c, E, {from: [-0.6, 1.6, -2.6], to: [0.3, 1.65, -3.4], at: [0.2, 1.45, -6], fov: 30, ap: 8}, <>
      {man(c, E, 'humayun__think', 0.2, -6, -0.15)}<K.Lamp f={c.f} position={[1.5, 1.2, -5.5]} seed={29} /></>); }],
  [30, c => { const E = field({sky: 'overcast', land: 'flat', seed: 30, ground: 'earth', veg: 'scrub'});
    return shot(c, E, {from: [5, 1.3, 5], to: [3.6, 1.6, 3.6], at: [0, 1.7, -3], at2: [0, 1.7, 1], fov: 46, ap: 3, shake: [1, 0.05]}, <>
      {ride(c, E, 'mughorse2', 'shersha__ridesword', [0, -12], [0, 2.5])}
      {[-4, -2.2, 2.4, 4.6, -6].map((x, i) => <React.Fragment key={x}>{ride(c, E, `mughorse${i % 3}`, `mugrider${(i + 1) % 3}`, [x, -16 - i * 1.4], [x, -2 - i * 1.4], {phase: i * 2})}</React.Fragment>)}
      <K.DustClouds f={c.f} sources={[[0, 0, -6], [-4, 0, -9], [4, 0, -10]]} per={10} size={2.4} opacity={0.55} /></>); }],
  [30.35, c => { const E = field({sky: 'overcast', land: 'hills', seed: 31, ground: 'earth'});
    return shot(c, E, {from: [-10, 5, 12], to: [-7, 4, 14], at: [0, 1, 0], at2: [0, 1, 8], fov: 46, ap: 2}, <>
      {troops(c, E, {side: 'mug', x: 0, z: -6, rows: 6, cols: 9, ry: 0, speed: 0.11, riders: 4, seed: 301}, {side: 'mug', x: 5, z: -22, rows: 4, cols: 8, ry: 0, speed: 0.13, riders: 2, seed: 302})}
      {[-6, 2, 7].map((x, i) => <K.Flag key={x} f={c.f} kind="mughal2" p={[x, E.h(x, -4 + i * 2), -4 + i * 2]} fallen={seg(c.u, 0.1 * i, 0.5 + 0.1 * i)} />)}</>); }],
  [30.68, c => { const E = field({sky: 'dusk', land: 'dunes', seed: 33, ground: 'sand', veg: 'none'});
    return shot(c, E, {from: [14, 2.4, 2], to: [12, 2.2, 5], at: [0, 1.6, 0], at2: [0, 1.6, 4], fov: 38, ap: 3}, <>
      {ride(c, E, 'mughorse1', 'humayun__ride', [0, -4], [0, 5], {rate: 0.2})}
      {ride(c, E, 'mughorse0', 'mugrider0', [1.6, -8], [1.6, 1], {rate: 0.2, phase: 5})}
      {walk(c, E, 'sipahi__walk', [-1.4, -8], [-1.4, -1], {stride: 1.2})}{walk(c, E, 'dasi__walk', [0.4, -11], [0.4, -4], {stride: 1.1})}</>); }],
  [31, c => { const E = field({sky: 'dawn', land: 'hills', seed: 310, ground: 'earth', veg: 'scrub', clear: 36});
    return shot(c, E, {from: [-18, 3, -30], to: [-8, 9, -20], at: [0, 9, 26], at2: [0, 11, 26], fov: 48, ap: 0, fade: 'dip'}, <>
      <H.Mound p={[0, -1, 34]} s={[30, 9, 18]} c="#8a6a42" />
      <K.Fort p={[0, 7.4, 27]} w={34} h={5} tower lit seed={31} />
      <K.Fort p={[2, 7.9, 34]} w={16} h={8} c="#c29a68" tower lit seed={32} />
      <K.Flag f={c.f} p={[2, 15.5, 34]} h={4} s={1.6} /></>); }],
  [31.55, c => { const E = hall(c.f, 'rajput', 31, {w: 9, depth: 9});
    return shot(c, E, {from: [2.2, 1.7, -2], to: [1.2, 1.5, -2.8], at: [-0.1, 0.9, -5.6], fov: 42, ap: 4}, <>
      <H.Cradle p={[0, 0, -5.6]} rock={Math.sin(c.f * 0.09) * 0.1} />
      {man(c, E, 'jaivanta__stand', -1.15, -5.8, 0.9)}{man(c, E, 'udai__think', 1.25, -5.9, -0.9)}
      {man(c, E, 'dasi__namaste', 2.4, -4.6, -1.6)}<K.Diya p={[-0.3, 0.02, -4.4]} f={c.f} /><K.Diya p={[0.5, 0.02, -4.5]} f={c.f + 17} /></>); }],
  [32, c => { const E = hall(c.f, 'rajput', 32, {w: 9, depth: 9});
    return shot(c, E, {from: [-0.2, 1.05, -4.2], to: [0.15, 0.85, -4.75], at: [0.15, 0.55, -5.6], fov: 36, ap: 7}, <>
      <H.Cradle p={[0, 0, -5.6]} rock={Math.sin(c.f * 0.12) * 0.07} /><H.Petals p={[0, 0, -5.3]} n={90} r={0.9} seed={32} /></>); }],
  [33, c => { const E = field({sky: 'morning', land: 'flat', seed: 33, ground: 'green', veg: 'sparse', clear: 9});
    return shot(c, E, {from: [2.8, 1.5, 3.8], to: [1.7, 1.3, 2.9], at: [-0.1, 1.0, 0], fov: 38, ap: 6}, <>
      {man(c, E, 'jaivanta__talk', -0.6, 0, 1.3)}{man(c, E, 'kika__stand', 0.45, 0.1, -1.4)}
      <K.Tree p={[-3.5, 0, -3]} banyan seed={33} s={1.3} /><K.Chhatri p={[4, 0, -7]} /><H.Petals p={[0, E.h(0, 0), 0.6]} n={40} r={1.6} /></>); }],
  [34, c => { const E = table(c.f, 34, {cloth: '#16345a', light: 'lamp'});
    return shot(c, E, {from: [-0.8, 1.25, 1.2], to: [0.3, 1.1, 1.05], at: [0, 0, -0.05], fov: 40, ap: 6}, <>
      <H.Flute p={[0.05, 0, 0.12]} ry={0.35} /><H.PeacockFeather p={[-0.45, 0, -0.1]} ry={-0.5} s={1.1} /><K.Thali p={[0.55, 0, -0.45]} metal="brass" food={false} />
      <H.Petals p={[0.55, 0.02, -0.45]} n={30} r={0.2} seed={34} /><K.Diya p={[-0.1, 0, -0.62]} f={c.f} s={1.2} /><K.Conch p={[0.85, 0.08, 0.25]} ry={1} /></>); }],
  [35, c => { const E = hall(c.f, 'night', 35, {w: 9, depth: 9});
    return shot(c, E, {from: [-2.4, 1.5, -2.6], to: [-1.3, 1.2, -3.2], at: [0, 0.7, -5.4], fov: 40, ap: 4}, <>
      {man(c, E, 'jaivanta__sittalk', -0.6, -5.4, 1.35)}{man(c, E, 'kika__sit', 0.6, -5.3, -1.4)}
      <K.Lamp f={c.f} position={[0, 1.15, -6.3]} seed={35} /><K.Cushion p={[-1.6, 0.14, -5.6]} /></>); }],
  [35.35, c => H.ember(c, '35', {from: [-1, 0.35, 12], to: [1, 0.4, 9.5], at: [0, 2.6, 0], fov: 38, sunX: -4, sunY: 6},
    H.flat(H.chariot({c, E: {key: '', h: () => 0, node: k => k}, p: [-2 + c.u * 3.5, 0], ry: 1.45})))],
  [35.68, c => { const E = hall(c.f, 'dim', 36, {w: 9, depth: 8});
    return shot(c, E, {from: [1.5, 0.85, -3.7], to: [0.8, 0.95, -3.4], at: [0.35, 0.8, -5.2], fov: 34, ap: 7}, <>
      {man(c, E, 'kika__sit', 0.35, -5.2, -0.2)}<K.Lamp f={c.f} position={[-0.8, 1.0, -5]} power={14} seed={2} /></>); }],
  [36, c => { const E = field({sky: 'night', land: 'flat', seed: 37, ground: 'earth', veg: 'sparse', clear: 9});
    return shot(c, E, {from: [-3.4, 1.8, 4], to: [-2.2, 1.4, 3.2], at: [0, 0.8, 0], fov: 42, ap: 4}, <>
      <K.Fire p={[0, E.h(0, 0), 0]} f={c.f} s={1.2} light={26} />
      {man(c, E, 'kavi__sittalk', 1.3, -0.3, -1.3)}{man(c, E, 'kika__sit', -1.1, 0.1, 1.45)}{man(c, E, 'bachcha1__sit', -0.5, -1.15, 0.45)}{man(c, E, 'bachcha2__sit', 0.45, -1.3, -0.35)}</>); }],
  [37, c => { const E = field({sky: 'dawn', land: 'rise', seed: 38, ground: 'ochre', veg: 'sparse'});
    return shot(c, E, {from: [2.6, 0.7, 6.5], to: [1.6, 0.9, 4.6], at: [0, 2.4, 0], fov: 44, ap: 3}, <>
      {mounted(c, E, 'horse_jhala', 'bappa__ride', 0, 0, 0.55, {rate: 0.04})}
      <K.Flag f={c.f} p={[-2.6, E.h(-2.6, -1), -1]} h={5} /></>); }],
  [37.5, c => { const E = field({sky: 'gold', land: 'hills', seed: 39, ground: 'ochre'});
    return shot(c, E, {from: [-16, 9, -14], to: [-10, 11, -20], at: [0, 4, 14], fov: 50, ap: 1}, <>
      <K.Fort p={[0, E.h(0, 22) - 0.5, 22]} w={40} h={6} tower seed={37} />
      <K.Temple p={[8, E.h(8, 8), 8]} s={1.4} />
      {[-9, -5, 3].map((x, i) => <K.House key={x} p={[x, E.h(x, 4 + i * 2), 4 + i * 2]} seed={i + 37} ry={i} />)}
      {man(c, E, 'bappa__stand', -2, -4, 0.2)}</>); }],
  [38, c => { const E = field({sky: 'dusk', land: 'flat', seed: 40, ground: 'red', veg: 'sparse'});
    return shot(c, E, {from: [-4.5, 1.0, 4.5], to: [-3.4, 1.5, 3.4], at: [0, 2.0, -3], at2: [0, 2.0, 1], fov: 46, ap: 4, shake: [1, 0.06]}, <>
      {ride(c, E, 'horse_bahlol', 'sanga__ridesword', [0, -12], [0, 2])}
      {troops(c, E, {side: 'raj', z: -10, rows: 4, cols: 9, dx: 2.6, speed: 0.09, riders: 2, seed: 380})}
      <K.DustClouds f={c.f} sources={[[0, 0, -5], [3, 0, -9], [-5, 0, -8]]} per={9} size={2.6} opacity={0.5} color="#b07058" /></>); }],
  [38.55, c => { const E = field({sky: 'smoke', land: 'flat', seed: 41, ground: 'red', veg: 'sparse'});
    return shot(c, E, {from: [-2, 8, -18], to: [0, 5, -12], at: [0, 1, 8], fov: 48, ap: 1}, <>
      {troops(c, E, {side: 'raj', z: 3, rows: 5, cols: 14, speed: 0.045, riders: 3, seed: 381}, {side: 'mug', z: 18, rows: 8, cols: 18, speed: 0.04, riders: 4, seed: 382})}
      <K.Arrows f={c.f} from={[0, 2, 18]} to={[0, 0, 4]} n={50} />
      {[-10, 0, 10].map(x => <K.SmokeColumn key={x} p={[x, 0, 26]} f={c.f} seed={x + 11} />)}</>); }],
  [39, c => { const E = field({sky: 'morning', land: 'flat', seed: 42, ground: 'ochre', veg: 'scrub', clear: 8});
    return shot(c, E, {from: [3.6, 1.6, 7.5], to: [2.6, 1.4, 8.5], at: [0, 1.3, 0], at2: [0, 0.9, 3], fov: 46, ap: 2}, <>
      <K.Gate p={[0, 0, -1]} open={seg(c.u, 0, 0.35)} w={3.6} /><K.Fort p={[-11, 0, -1.2]} w={18} h={4.6} seed={39} base={false} /><K.Fort p={[11, 0, -1.2]} w={18} h={4.6} seed={40} base={false} />
      {walk(c, E, 'kika__walk', [0, -3], [0.4, 5], {t0: 0.15, stride: 0.9})}
      {man(c, E, 'sipahi__stand', -2.4, 0, 0.2)}{man(c, E, 'sipahi2__stand', 2.4, 0, -0.2)}</>); }],
  [40, c => { const E = field({sky: 'morning', land: 'valley', seed: 43, ground: 'green', veg: 'forest', clear: 10});
    return shot(c, E, {from: [3.6, 2.0, 4.6], to: [2.4, 1.7, 3.6], at: [-0.2, 0.8, -0.6], fov: 44, ap: 4}, <>
      <K.Tree p={[0, 0, -4]} banyan seed={4} s={1.7} />{man(c, E, 'guru__sittalk', 0, -1.9, 0)}
      {man(c, E, 'kika__sit', -0.9, 0.2, 2.75)}{man(c, E, 'amarbal__sit', 0.15, 0.6, 3.14)}{man(c, E, 'bachcha1__sit', 1.2, 0.3, -2.7)}
      <K.Scroll p={[-0.3, E.h(-0.3, -1.1) + 0.03, -1.1]} w={0.4} l={0.5} lines={6} /><K.Pot p={[1.1, E.h(1.1, -2), -2]} s={0.6} /><K.Hut p={[-6, 0, -7]} seed={40} ry={0.6} /></>); }],
  [40.5, c => { const E = field({sky: 'gold', land: 'valley', seed: 44, ground: 'earth', veg: 'forest', clear: 11});
    return shot(c, E, {from: [-6, 3.2, 8], to: [-2.5, 2.2, 7], at: [0, 1.0, -2], fov: 46, ap: 3}, <>
      {[[-6, -6, 0.6], [1, -9, 0], [7, -5, -0.7], [8, 3, -1.6]].map(([x, z, ry], i) => <K.Hut key={i} p={[x, E.h(x, z), z]} ry={ry} seed={i + 44} />)}
      <K.Fire p={[0.5, E.h(0.5, -3), -3]} f={c.f} light={12} /><K.Pot p={[0.5, E.h(0.5, -3) + 0.1, -3]} s={0.7} />
      {man(c, E, 'gaon__crouch', 1.4, -3.2, -1.4)}{man(c, E, 'punja__stand', -2.2, -2, 0.5)}
      {walk(c, E, 'kika__walk', [-3, 4], [-1.5, -0.8], {stride: 0.9, still: 'kika__namaste', face: 3.4})}</>); }],
  [41, c => { const E = field({sky: 'dusk', land: 'valley', seed: 45, ground: 'earth', veg: 'forest', clear: 10});
    return shot(c, E, {from: [1.6, 1.3, 2.9], to: [0.7, 1.2, 2.2], at: [0.05, 1.05, 0], fov: 38, ap: 7}, <>
      {man(c, E, 'punja__talk', -0.5, 0, 1.15)}{man(c, E, 'kika__stand', 0.3, 0.1, -0.6)}{man(c, E, 'gaon__namaste', 1.6, -1.8, -0.5)}
      <K.Hut p={[-4, 0, -5]} seed={41} ry={0.7} /><K.Fire p={[2.4, E.h(2.4, -3), -3]} f={c.f} s={0.8} light={14} /></>); }],
  [42, c => { const E = field({sky: 'morning', land: 'valley', seed: 46, ground: 'green', veg: 'forest', clear: 2.6});
    return shot(c, E, {from: [-0.8, 1.4, 6], to: [-0.3, 1.7, 8.5], at: [0, 1.0, 0], at2: [0, 1.0, 3], fov: 46, ap: 4}, <>
      {walk(c, E, 'punja__walk', [0.2, -2], [0, 5], {stride: 1.3})}{walk(c, E, 'kika__walk', [-0.5, -3.6], [-0.7, 3.4], {stride: 0.9})}</>); }],
  [42.36, c => { const E = field({sky: 'hot', land: 'hills', seed: 47, ground: 'ochre', veg: 'scrub', clear: 6});
    const climb = 0.4 + c.u * 1.4;
    return shot(c, E, {from: [3.6, 0.8, 4.4], to: [3.0, 2.0, 3.6], at: [0, 1.7, 0], at2: [0, 2.6, -0.6], fov: 44, ap: 3}, <>
      {[[0, 0.5, -1.2, 1.3], [0.2, 1.4, -2.2, 1.2], [-1.6, 0.3, -1.6, 1.0], [1.7, 0.6, -2.4, 1.4], [0, 2.3, -3.4, 1.5]].map(([x, y, z, s], i) => <K.Rock key={i} p={[x, E.h(0, 0) + y, z]} s={[s, s, s]} ry={i * 1.7} />)}
      {man(c, E, 'kika__crouch', 0.05, -0.1 - climb * 0.55, Math.PI, {y: climb, idle: 0})}
      {man(c, E, 'punja__point', -1.4, 0.9, 2.4)}</>); }],
  [42.68, c => { const E = field({sky: 'night', land: 'valley', seed: 48, ground: 'earth', veg: 'forest', clear: 8});
    return shot(c, E, {from: [0.5, 1.6, 2.9], to: [0.2, 1.2, 2.2], at: [0, 0.4, 0], fov: 40, ap: 5}, <>
      {man(c, E, 'kika__sit', -0.75, -0.1, 1.2)}{man(c, E, 'punja__sit', 0.8, -0.2, -1.2)}
      <K.LeafPlate p={[-0.2, E.h(0, 0) + 0.02, 0.45]} /><K.Goblet p={[0.3, E.h(0, 0) + 0.02, 0.5]} clay />
      <K.Fire p={[0, E.h(0, -1), -1]} f={c.f} s={0.7} light={15} /></>); }],
  [43, c => { const E = field({sky: 'gold', land: 'flat', seed: 49, ground: 'sand', veg: 'scrub'});
    return shot(c, E, {from: [7, 1.3, 3], to: [5.5, 1.5, 4.5], at: [0, 1.7, -2], at2: [0, 1.7, 4], fov: 42, ap: 4}, <>
      {ride(c, E, 'rajhorse0', 'pratapyuva__ride', [0, -8], [0, 7])}
      <K.DustClouds f={c.f} sources={[[0, 0, -4]]} per={14} size={1.6} opacity={0.5} />{man(c, E, 'guru__behind', -3.4, 0, 1.4)}</>); }],
  [43.26, c => { const E = field({sky: 'morning', land: 'flat', seed: 50, ground: 'earth', veg: 'sparse'});
    const sw = Math.floor(c.f / 9) % 3;
    return shot(c, E, {from: [0.3, 1.5, 4], to: [1.4, 1.35, 3.3], at: [0, 1.15, 0], fov: 40, ap: 5}, <>
      {man(c, E, `pratapyuva__slash${sw}`, -0.62, 0, 1.45)}{man(c, E, sw === 2 ? 'jaimal__guard' : 'jaimal__slash1', 0.66, 0.05, -1.5)}
      {sw === 2 && <K.Burst t={(c.f % 9) / 30} at={[0.05, E.h(0, 0) + 1.45, 0.1]} size={0.5} seed={Math.floor(c.f / 27)} />}
      <H.Rack p={[-2.6, 0, -2.6]} ry={0.5} /></>); }],
  [43.52, c => { const E = field({sky: 'gold', land: 'flat', seed: 51, ground: 'ochre', veg: 'sparse'});
    const rel = c.d * 0.4, k = seg(c.f, rel, rel + 16);
    return shot(c, E, {from: [-6.5, 1.8, 3], to: [-6, 1.7, 5], at: [0, 1.4, 3], fov: 46, ap: 2}, <>
      {man(c, E, k > 0 ? 'pratapyuva__point' : 'pratapyuva__raise', 0, -1.6, 0)}<H.Target p={[0, 0, 7.6]} ry={Math.PI} />
      {c.f > rel && <K.FlySpear at={H.vec(0.25, E.h(0, 0) + 2.0 - k * 0.6, -1 + k * 8.4)} dir={H.vec(0, -0.08, 1)} />}
      {k >= 1 && <K.Burst t={(c.f - rel - 16) / 30} at={[0.2, 1.4, 7.5]} size={0.5} />}</>); }],
  [43.76, c => { const E = field({sky: 'dusk', land: 'flat', seed: 52, ground: 'earth', veg: 'scrub'});
    return shot(c, E, {from: [1.6, 1.75, -3.2], to: [1.0, 1.7, -2.4], at: [0, 1.4, 4], fov: 40, ap: 5}, <>
      {man(c, E, 'pratapyuva__aim', 0, 0, 0)}<H.Target p={[0, 0, 9]} ry={Math.PI} />
      {c.u > 0.55 && <K.Arrow p={[0.05, E.h(0, 0) + 1.45, 0.8 + seg(c.u, 0.55, 0.72) * 8.1]} rx={Math.PI / 2} />}</>); }],
  [44, c => { const E = hall(c.f, 'rajput', 44, {w: 12, depth: 12});
    return shot(c, E, {from: [-3.6, 2.3, -1.6], to: [-1.8, 1.8, -3.4], at: [0, 1.0, -7], fov: 44, ap: 2}, <>
      {man(c, E, 'pratapyuva__sit', 0, -7.4, 0, {y: 0.3})}<K.Gaddi p={[0, 0.02, -7.5]} />
      {man(c, E, 'purohit__point', -1.1, -6.6, 2.2)}{man(c, E, 'udai__open', 1.4, -7.4, -0.5)}{man(c, E, 'jaivanta__stand', 2.6, -7.8, -0.6)}
      <K.Thali p={[-0.5, 0.03, -6.5]} metal="silver" food={false} /><K.Diya p={[-0.5, 0.06, -6.5]} f={c.f} />
      {[-3.4, 3.4].map((x, i) => [-4.5, -6.2].map(z => <React.Fragment key={`${x}${z}`}>{man(c, E, ['jaimal__stand', 'patta__stand', 'jhala__stand', 'krishnadas__stand'][i * 2 + (z < -5 ? 1 : 0)], x, z, faceTo(x, z, 0, -7))}</React.Fragment>))}</>); }],
  [44.45, c => { const E = field({sky: 'gold', land: 'flat', seed: 53, ground: 'ochre', veg: 'sparse', clear: 10});
    return shot(c, E, {from: [-0.4, 2.3, 4.4], to: [0.5, 1.6, 3.2], at: [0, 0.5, -0.4], fov: 42, ap: 4}, <>
      {man(c, E, 'pratapyuva__sittalk', 0, -1.1, 0)}{man(c, E, 'kisan__sit', -1.35, -0.2, 1.4)}{man(c, E, 'gaon__crouch', 1.45, -0.4, -1.5)}{man(c, E, 'lohar__sit', -0.8, 0.8, 2.4)}
      {[[-0.7, -0.15], [0, -0.35], [0.7, -0.1]].map(([x, z], i) => <K.LeafPlate key={i} p={[x, E.h(x, z) + 0.02, z]} />)}
      <K.House p={[-5, 0, -6]} seed={44} /><K.House p={[4, 0, -7]} seed={45} c="#c8905c" /><K.Well p={[6, E.h(6, -2), -2]} /></>); }],
  [45, c => { const E = field({sky: 'morning', land: 'flat', seed: 54, ground: 'earth', veg: 'sparse', clear: 10});
    return shot(c, E, {from: [0, 4.6, 9], to: [0, 2.6, 6], at: [0, 1.0, -1], fov: 44, ap: 3}, <>
      {man(c, E, 'pratapyuva__namaste', 0, -0.6, 0)}
      {H.ring(c, E, ['kisan__raise', 'gaon__namaste', 'vyapari__open', 'lohar__raise', 'punja__raise', 'dasi__namaste'], 0, -0.6, 2.4, 11, {from: -2.3, to: 2.6})}
      <H.Petals p={[0, E.h(0, 0) + 0.02, 0]} n={160} r={2.6} seed={45} /></>); }],
];

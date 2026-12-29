// Chapter 5: the succession and the vow (sentences 85-108)
import React from 'react';
import * as K from './kit';
import * as H from './h';
const {shot, man, walk, mounted, ride, troops, field, hall, table, mapShot, faceTo, rnd, seg} = K;

export const c05: K.Cut[] = [
  [85, c => { const E = hall(c.f, 'night', 85, {w: 12, depth: 15, open: 2});
    return shot(c, E, {from: [0, 2.1, -1], to: [0, 1.8, -4], at: [0, 1.4, -11], fov: 46, ap: 2, fade: 'dip'}, <>
      {man(c, E, 'udai__behind', 0, -10.5, Math.PI - 0.2)}
      {[-1.6, 1.8].map((x, i) => <React.Fragment key={x}>{man(c, E, i ? 'jaivanta__stand' : 'dheer__stand', x, -8.5, faceTo(x, -8.5, 0, -10.5))}</React.Fragment>)}</>); }],
  [86, c => { const E = hall(c.f, 'mughal', 86, {w: 9, depth: 9});
    return shot(c, E, {from: [-1.6, 1.3, -3.0], to: [-0.8, 1.15, -3.5], at: [0, 1.0, -5.6], fov: 38, ap: 5}, <>
      <K.Cushion p={[-0.65, 0.14, -5.7]} /><K.Cushion p={[0.75, 0.14, -5.7]} c="#4a2a5a" />
      {man(c, E, 'udai__sit', -0.65, -5.6, 0.9, {y: 0.16})}{man(c, E, 'dheer__talk', 0.75, -5.5, -1.0)}
      <K.Thali p={[0.05, 0.03, -4.9]} metal="silver" /><K.Lamp f={c.f} position={[1.9, 1.1, -5.9]} seed={86} /></>); }],
  [87, c => { const E = hall(c.f, 'rajput', 87, {w: 10});
    const k = seg(c.u, 0.1, 0.65);
    return shot(c, E, {from: [2.2, 1.7, -3], to: [1.1, 1.6, -3.8], at: [0, 1.3, -6.4], fov: 38, ap: 4}, <>
      {man(c, E, 'udai__offer', -0.55, -6.3, 1.4)}{man(c, E, 'jagmal__bow', 0.55, -6.3, -1.4)}
      <K.TurbanProp p={[-0.1 + k * 0.45, 1.5 + Math.sin(k * 3.14) * 0.25 + k * 0.02, -6.3]} c="#cc2822" c2="#deb250" />
      {man(c, E, 'dheer__stand', 1.9, -7.4, -0.7)}{man(c, E, 'krishnadas__behind', -2.4, -7, 0.8)}</>); }],
  [88, c => { const E = field({sky: 'gold', land: 'flat', seed: 110, ground: 'ochre', veg: 'sparse', clear: 14});
    return shot(c, E, {from: [-5.5, 2.0, 5.5], to: [2.5, 1.9, 6.5], at: [-1, 1.1, -0.5], at2: [1, 1.1, -0.5], fov: 46, ap: 3}, <>
      <K.Fort p={[0, 0, -14]} w={44} h={5} seed={88} base={false} />
      {['pratapyuva__stand', 'shakti__stand', 'bhim__stand', 'madho__stand', 'patta__stand', 'amar__stand', 'lunkaran__stand', 'netsi__stand', 'jagmal__stand'].map((n, i) => <React.Fragment key={n}>{man(c, E, n, -5.6 + i * 1.4, -0.3 - Math.sin(i / 2.6) * 0.8, 0, {s: 1 - i * 0.012})}</React.Fragment>)}</>); }],
  [88.55, c => { const E = field({sky: 'dawn', land: 'flat', seed: 111, ground: 'ochre', veg: 'sparse'});
    return shot(c, E, {from: [0.5, 1.0, 2.8], to: [0.2, 1.4, 2.0], at: [0, 1.6, 0], fov: 36, ap: 7}, <>
      {man(c, E, 'pratapyuva__behind', 0, 0, 0.12)}{man(c, E, 'bhim__stand', -1.9, -3, 0.2)}{man(c, E, 'jagmal__stand', 2.0, -3.4, -0.2)}</>); }],
  [89, c => { const E = hall(c.f, 'stone', 89, {w: 9, depth: 11});
    return shot(c, E, {from: [-2.0, 1.7, -3], to: [-1.2, 1.5, -3.8], at: [0.1, 1.1, -6.6], fov: 40, ap: 4}, <>
      <K.Gaddi p={[-0.4, 0, -8.4]} />{man(c, E, 'udai__sit', -0.4, -8.3, 0.2, {y: 0.18})}
      {man(c, E, 'pratapyuva__bow', 0.3, -6.1, 3.35)}{man(c, E, 'jagmal__stand', 1.8, -8, -0.6)}{man(c, E, 'jaivanta__sad', -2.5, -7.2, 0.8)}</>); }],
  [89.5, c => { const E = hall(c.f, 'mughal', 89, {w: 8, depth: 14, open: 3, lamps: false});
    return shot(c, E, {from: [0.5, 1.6, -3], to: [0.3, 1.6, -4.4], at: [0, 1.2, -12], fov: 40, ap: 3}, <>
      {walk(c, E, 'pratapyuva__walk', [0, -6], [0, -11.5], {stride: 1.2})}{man(c, E, 'sipahi__stand', -2, -9, 1.2)}{man(c, E, 'dasi__sad', 2.1, -8, -1.3)}</>); }],
  [90, c => { const E = field({sky: 'dusk', land: 'flat', seed: 112, ground: 'earth', veg: 'none', clear: 10});
    return shot(c, E, {from: [-2.6, 1.7, 3.8], to: [-1.0, 1.6, 3.2], at: [0, 1.25, -0.4], fov: 40, ap: 5}, <>
      {man(c, E, 'krishnadas__talk', -0.8, 0, 1.25)}{man(c, E, 'jhala__think', 0.6, -0.2, -1.1)}{man(c, E, 'ramshah__fist', 0, -1.2, 0.1)}{man(c, E, 'kisan__think', -2.6, -1.8, 0.8)}{man(c, E, 'vyapari__talk', 2.3, -1.4, -1.4)}{man(c, E, 'gaon__stand', 3, -2.4, -1)}
      <K.House p={[-6, 0, -8]} seed={90} /><K.House p={[2, 0, -10]} seed={91} c="#b8845c" /></>); }],
  [91, c => { const E = hall(c.f, 'night', 91, {w: 9, depth: 9, open: 1, lamps: false});
    return shot(c, E, {from: [-2.6, 2.6, -3.0], to: [-1.6, 2.1, -3.4], at: [0, 0.6, -5.8], fov: 40, ap: 3}, <>
      <K.Cot p={[0, 0, -5.8]} ry={1.571} rich />{H.lying(c, E, 'udai__lie', 0.85, -5.8, 1.571, 0.64)}
      {man(c, E, 'purohit__kneel', -0.3, -4.6, 3.1)}{man(c, E, 'dheer__sad', 1.7, -5.4, -1.3)}
      {[-1.5, 1.5].map((x, i) => <K.Lamp key={x} f={c.f} position={[x, 1.1, -6.6]} power={9} seed={91 + i} />)}<K.Diya p={[-1.35, 0.03, -5.4]} f={c.f} s={1.4} out={seg(c.u, 0.6, 0.95)} /></>); }],
  [92, c => { const E = field({sky: 'overcast', land: 'river', seed: 113, ground: 'earth', veg: 'sparse', f: c.f, clear: 8});
    return shot(c, E, {from: [-6, 3.4, -8], to: [-3.6, 2.6, -6], at: [0, 1.0, 2], fov: 44, ap: 2}, <>
      <K.SmokeColumn p={[0.8, E.h(0.8, 4) + 0.4, 4]} f={c.f} n={20} rise={9} size={1.1} color="#8a8480" seed={92} />
      {['krishnadas__mourn', 'jhala__sad', 'ramshah__namaste', 'patta__sad', 'netsi__namaste', 'pratapyuva__sad', 'shakti__sad'].map((n, i) => <React.Fragment key={n}>{man(c, E, n, -3.6 + i * 1.15, 1 - Math.sin(i * 0.52) * 1.5, 0.25 - i * 0.08)}</React.Fragment>)}</>); }],
  [92.55, c => { const E = field({sky: 'overcast', land: 'flat', seed: 114, ground: 'earth', veg: 'none'});
    return shot(c, E, {from: [0, 3.4, 3.8], to: [0, 2.2, 2.8], at: [0, 0.3, 0], fov: 44, ap: 3}, <>
      {man(c, E, 'bhim__sad', -1.5, 0.1, 0.1)}{man(c, E, 'lunkaran__sad', 1.5, 0.1, -0.1)}<H.Petals p={[0, E.h(0, 0) + 0.02, 0.1]} n={70} r={0.45} seed={92} /></>); }],
  [93, c => { const E = hall(c.f, 'dim', 93, {w: 10});
    return shot(c, E, {from: [2.6, 1.3, -3.4], to: [1.3, 1.5, -4.2], at: [0, 1.25, -7], fov: 40, ap: 4}, <>
      <K.Throne p={[0, 0.3, -7.2]} dais={3} />{man(c, E, 'jagmal__throne', 0, -7.3, 0, {y: 0.3})}
      {man(c, E, 'purohit__offer', -1.1, -6.3, 2.3)}<K.Crown p={[-0.6, 1.55 + seg(c.u, 0.2, 0.8) * 0.35, -6.6]} s={0.55} />
      {man(c, E, 'darbari__raise', 2.3, -5.8, -2)}{man(c, E, 'darbari2__raise', -2.4, -5.4, 2.2)}</>); }],
  [94, c => { const E = field({sky: 'smoke', land: 'flat', seed: 115, ground: 'earth', veg: 'none'});
    return shot(c, E, {from: [-0.8, 1.6, 2.4], to: [-0.3, 1.65, 1.6], at: [0, 1.55, 0], fov: 34, ap: 8, shake: [Math.floor(c.d * 0.4), 0.02]}, <>
      {man(c, E, 'krishnadas__fist', 0, 0, -0.2)}{man(c, E, 'ramshah__stand', -1.4, -1.8, 0.3)}{man(c, E, 'jhala__stand', 1.5, -2, -0.3)}</>); }],
  [95, c => { const E = hall(c.f, 'rajput', 95, {w: 11});
    return shot(c, E, {from: [-2.8, 1.8, -2.6], to: [-1.6, 1.6, -3.4], at: [0.2, 1.2, -6.6], fov: 42, ap: 3}, <>
      <K.Throne p={[0, 0.3, -7.6]} dais={3} />
      {walk(c, E, 'jagmal__walk', [0.6, -6.6], [3.2, -2.6], {t0: 0.25, stride: 1.1})}
      {man(c, E, 'krishnadas__point', -0.9, -6.4, 0.9)}{man(c, E, 'jhala__stand', 0.1, -6.9, 0.4)}{man(c, E, 'ramshah__stand', -2.3, -7.2, 0.8)}</>); }],
  [95.5, c => { const E = field({sky: 'morning', land: 'valley', seed: 116, ground: 'ochre', veg: 'scrub', clear: 10});
    return shot(c, E, {from: [2.6, 1.9, 4.4], to: [1.4, 1.7, 3.2], at: [0, 1.2, 0], fov: 40, ap: 4}, <>
      <K.Box p={[0, 0.12, -0.3]} s={[2.6, 0.24, 2]} c="#c8a878" />
      {man(c, E, 'pratapraj__stand', 0, -0.4, 0.1, {y: 0.24})}{man(c, E, 'purohit__point', -1.05, 0.2, 2.1)}{man(c, E, 'krishnadas__offer', 1.1, 0.0, -2)}
      {[-3.2, -2.4, 2.4, 3.3].map((x, i) => <React.Fragment key={x}>{man(c, E, ['punja__raise', 'jhala__namaste', 'ramshah__namaste', 'netsi__raise'][i], x, -1 - (i % 2), faceTo(x, -1, 0, 0))}</React.Fragment>)}
      <K.Chhatri p={[-5, 0, -6]} /><K.Well p={[5, E.h(5, -5), -5]} /><H.Petals p={[0, 0.26, 0]} n={60} r={0.9} seed={95} /></>); }],
  [96, c => { const E = field({sky: 'gold', land: 'flat', seed: 117, ground: 'ochre', veg: 'sparse', clear: 18});
    return shot(c, E, {from: [3.2, 0.9, 5.2], to: [2.0, 1.3, 4.2], at: [0, 1.8, 0], fov: 44, ap: 3}, <>
      {man(c, E, 'pratapraj__stand', 0, 0, 0.1)}<K.Parasol p={[-0.55, E.h(0, 0), -0.55]} pole={2.6} />{man(c, E, 'sipahi2__stand', -0.6, -0.7, 0)}
      {troops(c, E, {side: 'raj', z: -4, rows: 5, cols: 15, seed: 960})}
      {[-7, -3.6, 3.6, 7].map(x => <K.Flag key={x} f={c.f} p={[x, E.h(x, -3), -3]} h={4.4} />)}</>); }],
  [96.5, c => { const E = field({sky: 'dawn', land: 'rise', seed: 118, ground: 'ochre', veg: 'sparse'});
    return shot(c, E, {from: [1.6, 3.4, 5.6], to: [1.0, 4.6, 4.4], at: [0, 3.2, 0], at2: [0, 4.6, 0], fov: 42, ap: 4}, <>
      <K.Flag f={c.f} p={[0, E.h(0, 0), 0]} h={2 + seg(c.u, 0, 0.8) * 3} s={1.5} />{man(c, E, 'sipahi__raise', -0.3, 0.3, 0.4)}</>); }],
  [97, c => { const E = table(c.f, 97, {cloth: '#241408', light: 'lamp'});
    return shot(c, E, {from: [0.9, 1.3, 1.5], to: [0.45, 0.95, 1.1], at: [0, 0.15, 0], fov: 38, ap: 6}, <>
      <K.Crown p={[0, 0.14, 0]} s={1.5} />
      {Array.from({length: 46}).map((_, i) => { const a = i * 0.41, r = 0.5 + rnd(i) * 0.18; return <group key={i} position={[Math.cos(a) * r, 0.05 + rnd(i + 1) * 0.08, Math.sin(a) * r]} rotation={[rnd(i + 2) - 0.5, -a, rnd(i + 3) - 0.5]}><K.Cyl p={[0, 0, 0]} r={0.016} h={0.34} c="#3a2412" rx={Math.PI / 2} /><mesh position={[0.04, 0.03, 0.05 * (i % 3 - 1)]} rotation={[0, 0, -0.8]}><coneGeometry args={[0.012, 0.11, 5]} /><meshStandardMaterial color="#c8a878" /></mesh></group>; })}</>); }],
  [98, c => { const E = hall(c.f, 'stone', 98, {w: 7, depth: 8, carpet: false, open: 0, lamps: false});
    return shot(c, E, {from: [1.3, 2.0, -3.2], to: [0.6, 1.5, -3.8], at: [0, 0.35, -5.4], fov: 40, ap: 4}, <>
      <K.Chest p={[0, 0, -5.4]} open={seg(c.u, 0, 0.4)} full={false} s={1.3} /><K.Coins p={[0.9, 0.02, -4.9]} n={5} r={0.25} seed={98} h={0.02} />
      <K.Sack p={[-1.3, 0, -5.8]} open seed={98} s={0.8} />{man(c, E, 'bhama__think', -1.7, -6.6, 0.6)}<K.Lamp f={c.f} position={[1.6, 1.0, -5.6]} power={13} seed={98} shadow /></>); }],
  [99, c => mapShot(c, {center: [74.6, 25.0], scale: 14000, zoom: [1, 1.12], seed: 99, pins: [{at: 'chittor', name: 'Chittor', t: 0.05, icon: 'fort', col: '#1f4a30'}, {at: 'mandalgarh', name: 'Mandalgarh', t: 0.3, icon: 'fort', col: '#1f4a30'}, {at: 'jahazpur', name: 'Jahazpur', t: 0.5, col: '#1f4a30'}, {at: 'gogunda', name: 'Gogunda', t: 0.7, icon: 'flag', col: '#9a3010', dx: -30}], areas: [{at: 'chittor', km: 45, col: '#2e6a3c', t0: 0.05, t1: 0.5}, {at: 'mandalgarh', km: 42, col: '#2e6a3c', t0: 0.3, t1: 0.7}, {at: 'jahazpur', km: 40, col: '#2e6a3c', t0: 0.5, t1: 0.9}]})],
  [100, c => { const E = table(c.f, 100, {cloth: '#1a2430', light: 'lamp'});
    return shot(c, E, {from: [-1.4, 1.7, 1.6], to: [0.2, 1.6, 1.7], at: [0, 0, -0.1], fov: 42, ap: 3}, <>
      <K.Scroll p={[0, 0.02, -0.1]} w={2.0} l={1.3} lines={0} seed={100} />
      {[[-0.7, -0.35], [-0.25, -0.5], [0.35, -0.4], [0.75, -0.15], [0.55, 0.3], [-0.1, 0.28]].map(([x, z], i) => { const k = seg(c.u, 0.08 + i * 0.12, 0.16 + i * 0.12); return <group key={i} position={[x, 0.03, z]}><K.Cyl p={[0, 0.16, 0]} r={0.012} h={0.32} c="#5a3a20" /><K.Box p={[0.08, 0.26, 0]} s={[0.15, 0.09, 0.006]} c={k > 0.5 ? '#1f6a3c' : '#c8641e'} ry={(1 - k) * 6} /></group>; })}
      <K.Flag f={c.f} p={[-0.62, 0.03, 0.34]} h={0.6} s={0.22} /></>); }],
  [101, c => { const E = field({sky: 'dusk', land: 'flat', seed: 119, ground: 'earth', veg: 'scrub', clear: 9, fog: [80, 340]});
    return shot(c, E, {from: [2.2, 2.2, -3.2], to: [1.4, 1.95, -2.4], at: [-0.6, 1.8, 8], fov: 40, ap: 4}, <>
      {man(c, E, 'pratapraj__behind', 0, 0, 0.05)}
      <group position={[-10, 0, 90]}><H.Mound p={[0, -1, 8]} s={[36, 10, 16]} c="#6a4a3a" /><K.Fort p={[0, 7.6, 0]} w={42} h={4} tower seed={101} /></group></>); }],
  [102, c => { const E = field({sky: 'night', land: 'valley', seed: 120, ground: 'earth', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [-4.6, 2.4, 5.4], to: [-2.4, 1.9, 4.6], at: [0, 1.0, -0.4], fov: 46, ap: 3}, <>
      <K.Fire p={[0, E.h(0, 0), 0]} f={c.f} s={1.3} light={34} />
      {man(c, E, 'pratapraj__raise', 0.2, -1.8, 0)}
      {H.ring(c, E, ['jhala__stand', 'ramshah__stand', 'punja__stand', 'netsi__stand', 'krishnadas__stand', 'ramdas__stand', 'bhama__stand', 'purohit__stand'], 0, 0, 2.6, 8, {from: 0.9, to: 5.6})}</>); }],
  [102.4, c => { const E = field({sky: 'night', land: 'valley', seed: 121, ground: 'earth', veg: 'scrub'});
    return shot(c, E, {from: [0.9, 1.55, 2.3], to: [0.45, 1.7, 1.7], at: [0, 1.65, 0], fov: 34, ap: 8}, <>
      {man(c, E, 'pratapraj__talk', 0, 0, 0.1)}<K.Fire p={[-1.0, E.h(-1, 1.0), 1.0]} f={c.f} s={0.6} light={18} />{man(c, E, 'jhala__stand', -1.8, -2.4, 0.4)}{man(c, E, 'punja__stand', 1.9, -2.6, -0.4)}</>); }],
  [102.72, c => { const E = field({sky: 'night', land: 'hills', seed: 122, ground: 'earth', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [0, 4.4, 8], to: [0, 6.4, 11], at: [0, 1.0, -1], fov: 46, ap: 1}, <>
      <K.Fire p={[0, E.h(0, 0), 0]} f={c.f} s={1.6} light={44} />
      {H.ring(c, E, ['pratapraj__raise', 'jhala__raise', 'sipahi__raise', 'punja__raise', 'sipahi2__raise'], 0, 0, 3, 15)}</>); }],
  [103, c => { const E = hall(c.f, 'marble', 103, {w: 10, depth: 12, lamps: false});
    return shot(c, E, {from: [2.4, 1.6, -2.4], to: [-0.4, 1.6, -2.8], at: [0, 0.9, -8], fov: 46, ap: 2}, <>
      <K.Throne p={[0, 0.3, -9]} dais={3} /><K.Cot p={[-2.6, 0, -6]} rich ry={0.3} /><K.Cushion p={[2.4, 0.12, -6.4]} />
      <K.TurbanProp p={[0, 0.84, -9]} c="#e2741a" c2="#d6aa46" /></>); }],
  [103.36, c => { const E = hall(c.f, 'stone', 104, {w: 6, depth: 7, carpet: false, open: 1, lamps: false});
    return shot(c, E, {from: [-2.2, 1.7, -2.4], to: [-1.3, 1.25, -2.8], at: [0, 0.45, -4.6], fov: 40, ap: 4}, <>
      <K.Cot p={[0, 0, -4.6]} grass ry={1.3} />{man(c, E, 'pratapraj__sit', 0, -4.6, -0.3, {y: 0.5})}
      <K.Lamp f={c.f} position={[1.7, 0.9, -5.2]} power={14} seed={103} shadow /><K.Pot p={[1.2, 0, -4.2]} s={0.7} /></>); }],
  [103.68, c => { const E = table(c.f, 103, {cloth: '#3a2a16', light: 'day'});
    return shot(c, E, {from: [0.2, 1.5, 1.5], to: [-0.45, 1.15, 1.2], at: [-0.1, 0, 0], at2: [-0.45, 0, 0], fov: 40, ap: 4}, <>
      <K.LeafPlate p={[-0.55, 0, 0.05]} s={1.3} /><K.Goblet p={[-0.05, 0, -0.35]} clay />
      <K.Thali p={[0.85, 0, -0.2]} metal="gold" food={false} /><K.Thali p={[0.95, 0, 0.45]} metal="silver" food={false} s={0.7} /></>); }],
  [104, c => { const E = field({sky: 'dawn', land: 'rise', seed: 123, ground: 'earth', veg: 'none'});
    return shot(c, E, {from: [1.0, 0.25, 3.6], to: [0.7, 0.3, 3.0], at: [0, 1.3, 0], at2: [0, 1.9, 0], fov: 46, ap: 2}, <>
      {man(c, E, 'pratap__stand', 0, 0, 0.15, {s: 1.06})}</>); }],
  [104.5, c => { const E = field({sky: 'gold', land: 'flat', seed: 124, ground: 'sand', veg: 'sparse'});
    return shot(c, E, {from: [-2.6, 1.3, 5.6], to: [-1.0, 1.4, 4.6], at: [0, 1.2, 0], fov: 40, ap: 4}, <>
      {man(c, E, 'pratap__stand', -0.55, 0, 0.3, {s: 1.1})}{man(c, E, 'sipahi__stand', 0.8, 0.1, -0.3, {s: 0.94})}
      <H.Rack p={[2.6, 0, -1.8]} ry={-0.4} n={6} /><K.Spear p={[-1.25, E.h(-1.25, 0) + 1.6, 0.1]} len={3.2} /><K.ShieldProp p={[-1.6, E.h(-1.6, 0.2) + 0.5, 0.2]} s={1.3} rx={-0.2} /></>); }],
  [105, c => { const E = field({sky: 'dusk', land: 'valley', seed: 125, ground: 'earth', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [-5, 1.0, 5], to: [-2, 1.4, 5.6], at: [0, 1.9, -1], fov: 48, ap: 3}, <>
      {[-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((x, i) => <React.Fragment key={x}>{man(c, E, ['netsi__raise', 'jhala__raise', 'ramdas__raise', 'pratapraj__raise', 'tomar1__raise', 'patta__raise', 'sipahi__raise'][i], x, -Math.abs(x) * 0.3, -x * 0.1)}</React.Fragment>)}
      {troops(c, E, {side: 'raj', z: -4, rows: 4, cols: 14, seed: 1050})}</>); }],
  [105.55, c => { const E = field({sky: 'night', land: 'flat', seed: 126, ground: 'earth', veg: 'none'});
    const k = seg(c.u, 0, 0.45);
    return shot(c, E, {from: [0.3, 2.0, 1.9], to: [-0.2, 1.75, 1.5], at: [0, 1.05, 0], fov: 40, ap: 6}, <>
      {[0, 1, 2, 3, 4].map(i => { const a = i * 1.257; return <group key={i} position={[Math.sin(a) * 1.4 * (1 - k * 0.5), 1.05 + i * 0.015, Math.cos(a) * 1.4 * (1 - k * 0.5)]} rotation={[0, a, 0]}><K.Sword p={[0, 0, 0]} rx={-1.62} /></group>; })}
      <K.Fire p={[0, E.h(0, 0), 0]} f={c.f} s={0.9} light={26} /></>); }],
  [106, c => { const E = field({sky: 'morning', land: 'hills', seed: 127, ground: 'earth', veg: 'scrub', clear: 8});
    return shot(c, E, {from: [3.4, 1.5, 3.4], to: [3.4, 1.5, 7], at: [0, 1.2, -1], at2: [0, 1.2, 3], fov: 44, ap: 4}, <>
      {walk(c, E, 'pratapraj__walk', [0, -2.4], [0, 4], {stride: 1.3})}{walk(c, E, 'jhala__walk', [-1.2, -3.4], [-1.2, 3], {stride: 1.3})}
      <K.Tent p={[-6, E.h(-6, 0), 0]} c2="#c8641e" /><K.Tent p={[-5, E.h(-5, 7), 7]} c2="#c8641e" />
      {man(c, E, 'lohar__hammer1', -2.8, 1.4, 1.2)}<K.Anvil p={[-2.2, E.h(-2.2, 1.6), 1.6]} />{man(c, E, 'sipahi__slash0', -3.6, 4, 0.8)}</>); }],
  [107, c => mapShot(c, {center: [73.6, 24.7], scale: 17000, zoom: [1.05, 1.18], seed: 107, pins: [{at: 'gogunda', name: 'Gogunda', t: 0.02, icon: 'flag', col: '#9a3010'}, {at: 'godwar', name: 'Godwar', t: 0.55}, {at: 'chhappan', name: 'Chhappan', t: 0.2}], areas: [{at: 'chhappan', km: 34, col: '#c06020', t0: 0.15, t1: 0.55}, {at: 'godwar', km: 36, col: '#c06020', t0: 0.5, t1: 0.9}], routes: [{pts: ['gogunda', 'chhappan'], t0: 0.1, t1: 0.45, dash: true}, {pts: ['gogunda', 'godwar'], t0: 0.45, t1: 0.85, dash: true}]})],
  [108, c => { const E = field({sky: 'gold', land: 'valley', seed: 128, ground: 'green', veg: 'forest', clear: 9});
    return shot(c, E, {from: [2.8, 1.8, 4.2], to: [1.5, 1.55, 3.1], at: [0, 1.15, 0], fov: 40, ap: 5}, <>
      {man(c, E, 'pratapraj__namaste', -0.6, 0, 1.4)}{man(c, E, 'punja__namaste', 0.6, 0, -1.4)}
      {man(c, E, 'gaon__stand', -1.6, -2.2, 0.5)}{man(c, E, 'sipahi2__stand', 1.8, -2.4, -0.6)}<K.Hut p={[-5, 0, -6]} seed={108} ry={0.6} /><K.Hut p={[4.4, 0, -7]} seed={109} ry={-0.6} />
      <K.Fire p={[2.8, E.h(2.8, -2), -2]} f={c.f} light={12} /></>); }],
];

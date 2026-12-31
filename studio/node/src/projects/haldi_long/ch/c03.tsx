// Chapter 3: Akbar and the challenge to Mewar (sentences 46-64)
import React from 'react';
import * as K from './kit';
import * as H from './h';
const {shot, man, walk, mounted, ride, troops, field, hall, table, mapShot, faceTo, rnd, seg, tusker} = K;

export const c03: K.Cut[] = [
  [46, c => { const E = field({sky: 'dusk', land: 'dunes', seed: 611, ground: 'sand', veg: 'none', clear: 12});
    const go = c.u * 4.5;
    return shot(c, E, {from: [-4.6, 3.4, -8], to: [-2.8, 2.4, -3], at: [0.4, 1.6, 6], at2: [0.4, 1.6, 10], fov: 44, ap: 3, fade: 'dip'}, <>
      <K.Fort p={[3, E.h(3, 40) - 0.6, 40]} w={24} h={5.4} c="#c9945c" seed={46} base={false} inner={false} /><K.Temple p={[3, E.h(3, 46), 46]} s={1.6} />
      {mounted(c, E, 'rajhorse0', 'humayun__ride', 0.2, go, 0, {rate: 0.22})}
      {walk(c, E, 'harkara__walk', [-1.5, -1.6], [-1.5, 3], {stride: 1.0})}{walk(c, E, 'mughal__walk', [2.0, -2.8], [2.0, 1.8], {stride: 1.0})}
      {mounted(c, E, 'rajhorse2', 'harkara__ride', -0.2, go - 3.4, 0, {rate: 0.22, phase: 6})}
      {walk(c, E, 'sipahi__walk', [-0.2, -1.9], [-0.2, 2.6], {stride: 1.0})}{walk(c, E, 'sipahi2__walk', [-0.2, -4.9], [-0.2, -0.4], {stride: 1.0})}
      <K.DustClouds f={c.f} sources={[[0, E.h(0, go - 2), go - 2]]} per={6} size={1.1} opacity={0.3} /></>); }],
  [46.5, c => { const E = field({sky: 'night', land: 'dunes', seed: 60, ground: 'sand', veg: 'none'});
    return shot(c, E, {from: [-6, 2.6, 7], to: [-3, 1.6, 5], at: [0, 1.1, -1], fov: 42, ap: 3}, <>
      <K.Tent p={[1.6, E.h(1.6, -3), -3]} c="#cfc0a0" c2="#22366e" /><K.Tent p={[-6, E.h(-6, -9), -9]} c2="#22366e" />
      <H.Cradle p={[0, E.h(0, 0), 0]} rock={Math.sin(c.f * 0.08) * 0.09} />{man(c, E, 'humayun__heart', -1.1, -0.2, 1.3)}{man(c, E, 'dasi__crouch', 1.1, 0.1, -1.4)}
      <K.Fire p={[2.4, E.h(2.4, 0.6), 0.6]} f={c.f} light={22} /></>); }],
  [47, c => { const E = field({sky: 'gold', land: 'flat', seed: 61, ground: 'sand', veg: 'sparse'});
    return shot(c, E, {from: [-6, 3, 9], to: [-4, 2.2, 7], at: [0, 2.2, -2], fov: 46, ap: 2}, <>
      <K.Gate p={[0, 0, -9]} open={1} w={4.6} /><K.Fort p={[-13, 0, -9.2]} w={21} h={6} tower seed={47} base={false} /><K.Fort p={[13, 0, -9.2]} w={21} h={6} tower seed={48} base={false} />
      {ride(c, E, 'mughorse1', 'humayun__ride', [0, 4], [0, -8], {rate: 0.25})}
      {troops(c, E, {side: 'mug', x: 0, z: 8, rows: 5, cols: 4, speed: 0.03, ry: Math.PI, seed: 470})}
      {[-2.6, 2.6].map(x => <K.Flag key={x} f={c.f} kind="mughal2" p={[x, 0, -8]} h={5} />)}</>); }],
  [47.35, c => { const E = hall(c.f, 'stone', 47, {w: 8, depth: 9, carpet: false, lamps: true});
    const k = seg(c.u, 0.15, 0.75);
    return shot(c, E, {from: [3.2, 1.7, -2.4], to: [2.6, 1.2, -3], at: [0, 0.9, -5.4], at2: [0, 0.4, -5.2], fov: 44, ap: 3}, <>
      {[0, 1, 2, 3, 4, 5].map(i => <K.Box key={i} p={[0, 0.11 + i * 0.22, -5.2 - i * 0.34]} s={[2.4, 0.22, 0.36]} c={i % 2 ? '#8c7a66' : '#a08c74'} />)}
      <K.TurbanProp p={[0.1 + k * 0.7, 1.45 - k * 1.4 + Math.abs(Math.sin(k * 9)) * 0.2 * (1 - k), -6.4 + k * 2.6]} c="#e8e0cc" c2="#c8a046" tilt={k * 7} />
      {[0, 1, 2].map(i => <K.Box key={i} p={[-0.5 - i * 0.2 - k * 0.2, 0.9 - k * (0.8 - i * 0.1), -5.6 + k * (0.8 + i * 0.2)]} s={[0.34, 0.07, 0.26]} c={['#6a1c20', '#1f4a38', '#22366e'][i]} ry={i + k * 2} rz={k * (1 - k) * 4} />)}</>); }],
  [47.66, c => { const E = field({sky: 'morning', land: 'flat', seed: 62, ground: 'ochre', veg: 'sparse', clear: 16});
    return shot(c, E, {from: [2.6, 1.8, 5.6], to: [1.2, 1.5, 3.8], at: [0, 1.1, 0], fov: 40, ap: 4}, <>
      <K.Box p={[0, 0.18, -0.2]} s={[3.4, 0.36, 2.4]} c="#b08a5a" /><K.Box p={[0, 0.44, -0.3]} s={[2.4, 0.16, 1.7]} c="#d0ac72" />
      <K.Throne p={[0, 0.66, -0.3]} dais={1} />{man(c, E, 'akbarbal__throne', 0, -0.4, 0, {y: 0.66})}
      {man(c, E, 'bairam__offer', -1.05, 0.2, 2.3, {y: 0.52})}<K.Crown p={[-0.6, E.h(0, 0) + 1.85 - seg(c.u, 0.1, 0.7) * 0.25, 0.0]} s={0.6} />
      {troops(c, E, {side: 'mug', z: -6, rows: 3, cols: 14, ry: 0, seed: 471})}</>); }],
  [48, c => { const E = hall(c.f, 'mughal', 48, {w: 11});
    return shot(c, E, {from: [1.8, 1.55, -3], to: [-0.2, 1.55, -3.6], at: [-0.4, 1.3, -7], fov: 38, ap: 4}, <>
      <K.Throne p={[0.6, 0.3, -7.6]} dais={3} />{man(c, E, 'akbarbal__throne', 0.6, -7.7, 0, {y: 0.3})}
      {man(c, E, 'bairam__point', -1.1, -6.4, 0.5)}
      {man(c, E, 'darbari__bow', -2.6, -4.6, 2.5)}{man(c, E, 'darbari2__bow', -1.2, -3.8, 2.9)}{man(c, E, 'jalal__bow', -3, -6, 1.8)}</>); }],
  [49, c => { const E = hall(c.f, 'night', 49, {w: 9, depth: 9});
    return shot(c, E, {from: [0.9, 1.35, -3.4], to: [0.35, 1.45, -4.1], at: [0, 1.35, -5.6], fov: 30, ap: 7}, <>
      {man(c, E, 'akbarbal__fist', 0, -5.6, 0.2)}<K.Lamp f={c.f} position={[-1, 0.9, -4.9]} power={16} seed={49} shadow /></>); }],
  [50, c => { const E = hall(c.f, 'marble', 50, {w: 11, depth: 14});
    return shot(c, E, {from: [0.4, 2.0, -3.2], to: [0.1, 1.7, -2], at: [0, 1.1, -9], fov: 46, ap: 2}, <>
      {man(c, E, 'akbar__behind', -0.9, -4.6, 2.7)}
      {walk(c, E, 'bairam__walk', [0.5, -6], [0.5, -12.6], {stride: 1.2})}
      {man(c, E, 'sipahi__stand', -1.6, -11.6, 0.6)}{man(c, E, 'sipahi2__stand', 2.4, -11.6, -0.6)}</>); }],
  [51, c => { const E = field({sky: 'gold', land: 'flat', seed: 612, ground: 'earth', veg: 'sparse', clear: 40});
    const out = 4 + c.u * 5.5;
    return shot(c, E, {from: [8.5, 2.2, 21], to: [4.5, 5.6, 23], at: [0, 3.0, 2], at2: [0, 2.6, 4], fov: 44, ap: 2}, <>
      <K.Gate p={[0, 0, 0]} w={5.2} open={seg(c.u, 0, 0.3)} />
      <K.Fort p={[-16, 0, -0.6]} w={20} h={5.2} c="#a85a3c" seed={511} base={false} inner={false} /><K.Fort p={[16, 0, -0.6]} w={20} h={5.2} c="#a85a3c" seed={512} base={false} inner={false} />
      {troops(c, E, {side: 'mug', x: 0, z: -3, rows: 9, cols: 3, dx: 1.25, ry: 0, speed: 0.05, seed: 5110})}
      {tusker(c, E, 0, out, 0, {howdah: 'akbar__sit', rate: 0.28})}
      {[-4.6, 4.6].map((x, i) => <React.Fragment key={x}>{mounted(c, E, `mughorse${i + 1}`, `mugrider${i + 1}`, x, out - 2.2, 0, {rate: 0.25, phase: i * 5})}<K.Flag f={c.f} kind={i ? 'mughal2' : 'mughal'} p={[x * 1.7, E.h(x * 1.7, 4), 4]} h={5.2} s={1.3} /></React.Fragment>)}
      <K.DustClouds f={c.f} sources={[[0, 0, out - 2], [-4, 0, out - 3], [4, 0, out - 3]]} per={7} size={1.5} opacity={0.4} /></>); }],
  [52, c => { const E = field({sky: 'hot', land: 'flat', seed: 63, ground: 'earth', veg: 'scrub'});
    return shot(c, E, {from: [-8, 6, -4], to: [-5, 4, 2], at: [1, 1, 10], fov: 48, ap: 1}, <>
      {troops(c, E, {side: 'mug', z: 4, rows: 6, cols: 12, ry: 0, speed: 0.06, riders: 3, seed: 520})}
      {troops(c, E, {side: 'raj', z: 17, rows: 3, cols: 8, ry: 0, speed: 0.07, riders: 2, start: 30, seed: 521})}
      <K.Flag f={c.f} kind="mughal" p={[0, E.h(0, 0), 0]} h={5.4} s={1.4} /><K.DustClouds f={c.f} sources={[[0, 0, 8], [5, 0, 12]]} per={9} size={2.6} opacity={0.5} /></>); }],
  [52.5, c => { const E = field({sky: 'dusk', land: 'hills', seed: 64, ground: 'earth'});
    return shot(c, E, {from: [-4.5, 1.4, -2], to: [-3.8, 1.9, 3], at: [0, 1.6, 2], at2: [0, 1.6, 10], fov: 44, ap: 3}, <>
      {ride(c, E, 'rajhorse2', 'bazbahadur__ride', [0, -1], [0, 14])}
      <K.DustClouds f={c.f} sources={[[0, 0, 0], [0, 0, 4]]} per={8} size={1.4} opacity={0.5} />
      {[0, 1, 2, 3].map(i => <K.Arrow key={i} p={[rnd(i + 52) * 4 - 2, E.h(0, i * 2) + 0.3, i * 2.4]} rx={2.4} ry={rnd(i) - 0.5} />)}</>); }],
  [53, c => { const E = hall(c.f, 'mughal', 53, {w: 9, depth: 9});
    return shot(c, E, {from: [-2.0, 2.0, -3.4], to: [-1.1, 1.75, -3.8], at: [0, 1.0, -5.4], fov: 38, ap: 5}, <>
      <K.LowTable p={[0, 0, -4.9]} w={1.8} d={1.0} /><K.Scroll p={[0, 0.39, -4.9]} w={1.3} l={0.8} lines={0} seed={53} />
      <K.Rock p={[-0.3, 0.42, -4.95]} s={[0.1, 0.07, 0.1]} c="#8a5a2a" /><K.Sword p={[0.75, 0.42, -4.8]} rz={1.57} ry={1.2} s={0.6} />
      {man(c, E, 'akbar__point', -0.05, -5.95, 0.05)}<K.Lamp f={c.f} position={[1.5, 1.2, -5.6]} seed={53} /></>); }],
  [54, c => mapShot(c, {center: [73.2, 24.2], scale: 4600, zoom: [1.02, 1.14], seed: 54, sea: true, pins: [{at: 'delhi', name: 'Delhi', t: 0.02}, {at: 'agra', name: 'Agra', t: 0.08}, {at: 'surat', name: 'Surat', t: 0.55, icon: 'flag', col: '#1a4a6a'}, {at: 'khambhat', name: 'Khambhat', t: 0.62, icon: 'flag', col: '#1a4a6a'}, {at: 'udaipur', name: 'Mewar', t: 0.75, icon: 'fort', col: '#9a3010', dy: -28}, {at: [71.5, 22.3], t: 0.6, icon: 'ship', col: '#3a1d0c', size: 1.8}, {at: [71.9, 20.9], t: 0.68, icon: 'ship', col: '#3a1d0c', size: 1.5}], routes: [{pts: ['delhi', 'ajmer', 'chittor', [73.4, 23.2], 'khambhat', 'surat'], t0: 0.1, t1: 0.75, col: '#8a2a14', dash: true}, {pts: ['surat', [71.9, 20.9], [68.4, 20.4]], t0: 0.75, t1: 0.97, col: '#f4e8cc', dash: true}]})],
  [54.45, c => { const E = field({sky: 'hot', land: 'valley', seed: 65, ground: 'sand', veg: 'sparse'});
    return shot(c, E, {from: [6, 2.4, 3], to: [4.5, 2.0, 6], at: [0, 1.0, -2], at2: [0, 1.0, 1], fov: 44, ap: 3}, <>
      {[0, 1, 2].map(i => <group key={i}><H.Cart p={[0, E.h(0, -8 + i * 4.4 + c.u * 3), -8 + i * 4.4 + c.u * 3]} seed={i * 7} roll={c.f * 0.05} />
        <group position={[0, E.h(0, -6 + i * 4.4), -6 + i * 4.4 + c.u * 3]}><H.Flock p={[0, 0, 0]} n={1} cattle seed={i} /></group></group>)}
      {walk(c, E, 'vyapari__walk', [1.6, -5], [1.6, 2], {stride: 1.2})}{walk(c, E, 'kisan__walk', [-1.6, -1], [-1.6, 5], {stride: 1.2})}</>); }],
  [54.75, c => { const E = field({sky: 'morning', land: 'river', seed: 66, ground: 'sand', veg: 'sparse', f: c.f});
    return shot(c, E, {from: [-7, 2.6, -3], to: [-4, 2.2, -1], at: [2, 0.6, 9], fov: 46, ap: 2}, <>
      <K.Boat p={[1 + c.u * 2, -0.4, 9]} ry={1.6} sail s={1.3} /><K.Boat p={[-6 + c.u, -0.45, 12]} ry={1.4} sail /><K.Boat p={[6, -0.45, 6]} ry={0.3} />
      {[0, 1, 2, 3].map(i => <K.Sack key={i} p={[-1 + i * 0.6, E.h(-1 + i * 0.6, 3), 3 - (i % 2) * 0.4]} seed={i} />)}
      <K.Chest p={[1.8, E.h(1.8, 3), 3]} open={0.8} />{walk(c, E, 'vyapari__walk', [-4, 2], [-1.8, 3], {still: 'vyapari__point', face: 1.5, stride: 1.2})}</>); }],
  [55, c => { const E = hall(c.f, 'night', 55, {w: 10, depth: 8, open: 3, lamps: false});
    return shot(c, E, {from: [-1.6, 1.8, -2.6], to: [-0.6, 1.7, -3.8], at: [0, 1.4, -7], fov: 38, ap: 4}, <>
      {man(c, E, 'akbar__think', -0.2, -6.4, -0.3)}<K.Lamp f={c.f} position={[-2.2, 1.2, -5.8]} power={12} seed={55} />
      {man(c, E, 'sipahi__stand', 2.8, -6.8, -0.8)}</>); }],
  [56, c => { const E = table(c.f, 56, {cloth: '#123a2c'});
    return shot(c, E, {from: [0, 2.3, 1.7], to: [0, 2.0, 1.4], at: [0, 0, 0], fov: 42, ap: 2}, <>
      {c.u > 0.02 && <K.Sword p={[-0.75, 0.03, 0.2]} rz={1.57} ry={1.57} s={0.9} />}
      {c.u > 0.3 && <K.Scroll p={[0, 0.02, 0]} w={0.45} l={0.75} lines={8} seed={56} seal />}
      {c.u > 0.58 && <><mesh position={[0.72, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.26, 0.04, 10, 40]} /><meshStandardMaterial color="#e8b030" /></mesh><H.Petals p={[0.72, 0.02, 0]} n={46} r={0.32} seed={56} /></>}</>); }],
  [57, c => { const E = field({sky: 'overcast', land: 'flat', seed: 67, ground: 'earth', veg: 'sparse'});
    return shot(c, E, {from: [-2.4, 0.5, 6.5], to: [-1.6, 0.8, 5], at: [0, 1.6, -4], fov: 50, ap: 3}, <>
      {troops(c, E, {side: 'mug', z: -2, rows: 7, cols: 8, ry: 0, speed: 0.025, riders: 5, seed: 570})}
      <K.Flag f={c.f} kind="mughal" p={[-4, E.h(-4, -1), -1]} h={5} /></>); }],
  [57.36, c => { const E = field({sky: 'gold', land: 'valley', seed: 68, ground: 'ochre'});
    return shot(c, E, {from: [2.6, 1.6, 3.6], to: [1.4, 1.4, 2.6], at: [0, 1.15, 0], fov: 38, ap: 6}, <>
      {man(c, E, 'darbari__offer', -0.55, 0, 1.45)}{man(c, E, 'raja__talk', 0.6, 0, -1.45)}
      <K.Scroll p={[-0.02, E.h(0, 0) + 1.22, 0.02]} w={0.18} l={0.3} lines={5} seal />
      {mounted(c, E, 'mughorse2', 'harkara__ride', -3.4, -3, 1.2, {rate: 0.03})}</>); }],
  [57.68, c => { const E = hall(c.f, 'rajput', 57, {w: 9, depth: 9});
    return shot(c, E, {from: [2.3, 2.1, -1.4], to: [0.9, 1.8, -1.7], at: [0, 1.05, -5.1], fov: 42, ap: 4}, <>
      <K.Fire p={[0, 0.05, -5.0]} f={c.f} s={0.45} light={14} />
      {[-1.0, 1.0].map(x => <group key={x}>{[-0.7, 0.7].map(z => <K.Cyl key={z} p={[x, 1.2, -5.2 + z]} r={0.05} h={2.4} c="#c98030" />)}</group>)}
      {[...Array(22)].map((_, i) => <K.Ball key={i} p={[-1 + i * 0.095, 2.35 - Math.sin((i / 21) * Math.PI) * 0.35, -4.5]} s={0.055} c={i % 2 ? '#e8701a' : '#f0b020'} />)}
      <K.Thali p={[-0.7, 0.02, -4.4]} metal="silver" food={false} />
      {['akbar__stand', 'harkha__stand'].map((n, i) => { const a = 0.6 + c.u * 2.2 - i * 0.95; return <React.Fragment key={n}>{man(c, E, n, Math.sin(a) * 0.72, -5.0 + Math.cos(a) * 0.72, a + Math.PI / 2, {idle: 1})}</React.Fragment>; })}<H.Petals p={[0, 0, -4.6]} n={80} r={1.1} /></>); }],
  [58, c => { const E = field({sky: 'gold', land: 'flat', seed: 69, ground: 'ochre', veg: 'scrub'});
    return shot(c, E, {from: [5.5, 2.2, 5], to: [4, 1.8, 6.5], at: [0, 1.3, -1], at2: [0, 1.3, 2], fov: 42, ap: 3}, <>
      <group position={[0, E.h(0, 0), -3 + c.u * 4]}><K.Palanquin p={[0, 0.95, 0]} /></group>
      {[[-0.5, 1.45], [0.5, 1.45], [-0.5, -1.45], [0.5, -1.45]].map(([x, z], i) => <React.Fragment key={i}>{walk(c, E, i % 2 ? 'sipahi__walk' : 'sipahi2__walk', [x, -3 + z], [x, 1 + z], {stride: 1.1})}</React.Fragment>)}
      {walk(c, E, 'dasi__walk', [1.7, -5], [1.7, -0.5], {stride: 1})}{walk(c, E, 'gaon__walk', [-1.8, -4], [-1.8, 0.5], {stride: 1})}
      {mounted(c, E, 'rajhorse1', 'bhagwant__ride', -3.2, -2, 0, {rate: 0.02})}<K.Fort p={[0, 0, -26]} w={50} h={5} tower seed={58} /></>); }],
  [58.5, c => { const E = hall(c.f, 'marble', 58, {w: 11});
    return shot(c, E, {from: [-2.6, 1.9, -2.4], to: [-1.2, 1.6, -3.6], at: [0.1, 1.15, -6.4], fov: 40, ap: 3}, <>
      {man(c, E, 'bharmal__namaste', -0.85, -6.2, 1.35)}{man(c, E, 'akbar__open', 0.85, -6.3, -1.3)}
      {man(c, E, 'harkha__stand', 1.7, -7.2, -0.6)}{man(c, E, 'bhagwant__stand', -2.2, -7.2, 0.6)}{man(c, E, 'darbari2__stand', 2.9, -5.6, -1.4)}
      <H.Petals p={[0, 0.02, -5.9]} n={120} r={1.8} seed={58} /></>); }],
  [59, c => { const E = field({sky: 'gold', land: 'valley', seed: 613, ground: 'ochre', veg: 'sparse', clear: 8});
    const forts: [number, number, number][] = [[-11, 16, 0.08], [11, 30, 0.36], [-9, 46, 0.64]];
    return shot(c, E, {from: [3, 9, -13], to: [-2, 8, 7], at: [0, 3.4, 18], at2: [0, 3.6, 40], fov: 48, ap: 1}, <>
      {forts.map(([x, z, t], i) => { const k = seg(c.u, t, t + 0.2); return <React.Fragment key={i}>
        <K.Fort p={[x, E.h(x, z) - 0.3, z]} w={13} h={4.4} c={['#c29060', '#a86c4c', '#d8b080'][i]} seed={590 + i} ry={x < 0 ? 0.35 : -0.35} base={false} inner={false} /><K.Chhatri p={[x, E.h(x, z) + 4.2, z - 1]} s={1.2 + i * 0.3} />
        {k > 0 && <K.Flag f={c.f} kind="mughal" p={[x, E.h(x, z) + 3.6, z + 0.5]} h={1.4 + 3.8 * k} s={2.1} />}
        {man(c, E, ['raja__bow', 'raja__namaste', 'raja__bow'][i], x * 0.45, z - 7, x < 0 ? 0.5 : -0.5, {s: 1.25})}
        {man(c, E, 'sipahi__offer', x * 0.45 + (x < 0 ? 1.4 : -1.4), z - 6.4, x < 0 ? -1.2 : 1.2, {s: 1.25})}
      </React.Fragment>; })}
      {troops(c, E, {side: 'mug', x: 1, z: 2, rows: 8, cols: 4, ry: 0, speed: 0.07, riders: 3, seed: 5900})}
      <K.DustClouds f={c.f} sources={[[1, 0, 4 + c.u * 12]]} per={8} size={1.8} opacity={0.35} /></>); }],
  [60, c => { const E = field({sky: 'dawn', land: 'flat', seed: 70, ground: 'earth', veg: 'scrub', clear: 40});
    return shot(c, E, {from: [0, 2.4, -44], to: [0, 3.6, -30], at: [0, 13, 10], fov: 50, ap: 0}, <>
      <H.Mound p={[0, -2, 14]} s={[22, 20, 18]} c="#6a523a" /><H.Mound p={[-20, -2, 24]} s={[18, 13, 14]} c="#5a4a36" /><H.Mound p={[22, -2, 20]} s={[16, 11, 13]} c="#5e4c38" />
      <K.Flag f={c.f} p={[0, 17.6, 14]} h={5} s={2} /></>); }],
  [61, c => { const E = field({sky: 'gold', land: 'rise', seed: 71, ground: 'ochre'});
    return shot(c, E, {from: [1.4, 3.0, 4.2], to: [0.9, 3.1, 3.2], at: [0.5, 3.4, 0], fov: 40, ap: 4, fade: 'flash'}, <><K.Flag f={c.f} p={[0, E.h(0, 0), 0]} h={4} s={1.3} /></>); }],
  [62, c => { const E = hall(c.f, 'stone', 62, {w: 8, depth: 8, open: 1});
    return shot(c, E, {from: [-2.2, 1.6, -2.4], to: [-1.3, 1.35, -3.2], at: [0.1, 0.85, -5.2], fov: 40, ap: 3}, <>
      <K.Shivling p={[0, 0, -5.6]} s={1.3} /><H.Petals p={[0, 0, -5.1]} n={50} r={0.6} seed={62} />
      {man(c, E, 'udai__kneel', 0.95, -4.7, -2.4)}<K.Lamp f={c.f} position={[-1.1, 1.15, -5.7]} seed={62} /><K.Lamp f={c.f} position={[1.3, 1.15, -6]} seed={63} /></>); }],
  [62.55, c => { const E = hall(c.f, 'mughal', 63, {w: 11});
    return shot(c, E, {from: [2.6, 1.8, -2.6], to: [1.6, 1.6, -3.6], at: [-0.2, 1.2, -6.6], fov: 40, ap: 3}, <>
      <K.Throne p={[-0.9, 0.3, -7.6]} dais={3} />{man(c, E, 'akbar__throne', -0.9, -7.7, 0.25, {y: 0.3})}
      {walk(c, E, 'harkara__walk', [1.6, -2.6], [0.1, -5.2], {t1: 0.55, still: 'harkara__offer', face: 3.6, stride: 1.2})}
      {man(c, E, 'darbari__stand', 2.6, -6.6, -1.2)}{man(c, E, 'bairam__stand', -3, -6, 1.1)}</>); }],
  [63, c => { const E = hall(c.f, 'dim', 64, {w: 8, depth: 8});
    return shot(c, E, {from: [-0.9, 1.45, -3.6], to: [-0.35, 1.55, -4.0], at: [0.05, 1.45, -5.2], fov: 32, ap: 7}, <>
      {man(c, E, 'udai__fist', 0, -5.2, -0.2)}<K.Lamp f={c.f} position={[0.95, 1.1, -4.9]} power={15} seed={64} shadow /><K.Shivling p={[-1.5, 0, -6.4]} /></>); }],
  [64, c => { const E = table(c.f, 64, {cloth: '#3a1410'});
    const k = seg(c.u, 0.45, 0.6);
    return shot(c, E, {from: [0.3, 1.9, 2.0], to: [0.1, 1.4, 1.4], at: [0, 0.1, 0], fov: 40, ap: 4, shake: [Math.floor(c.d * 0.55), 0.04]}, <>
      <K.Scroll p={[0, 0.02, 0]} w={1.7} l={1.2} lines={0} seed={64} />
      <group position={[0.1, 0, 0]} rotation={[0, 0, k * 1.5]}><K.Cyl p={[0, 0.16, 0]} r={0.09} h={0.3} c="#e0761e" /><K.Ball p={[0, 0.36, 0]} s={0.09} c="#e0761e" /></group>
      {[-0.5, -0.3, 0.55, 0.7].map((x, i) => <group key={x} position={[x, 0, i % 2 ? 0.3 : -0.25]}><K.Cyl p={[0, 0.1, 0]} r={0.07} h={0.2} c="#1f4a38" /><K.Ball p={[0, 0.24, 0]} s={0.07} c="#1f4a38" /></group>)}
      <K.Sword p={[1.1 - k * 1.0, 0.75 - k * 0.6, 0.05]} rz={2.3} s={0.9} /></>); }],
];

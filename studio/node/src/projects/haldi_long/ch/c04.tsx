// Chapter 4: Chittorgarh (sentences 65-84). The jauhar and the killing of civilians are shown only through symbols.
import React from 'react';
import * as K from './kit';
import * as H from './h';
const {shot, man, walk, mounted, ride, troops, field, hall, table, mapShot, faceTo, rnd, seg} = K;

// Chittor: a long hill with walls on its crown
const Chittor: React.FC<{z: number; f: number; flag?: boolean; lit?: boolean; breach?: number}> = ({z, f, flag = true, lit, breach}) => (
  <group position={[0, 0, z]}>
    <H.Mound p={[0, -1, 8]} s={[55, 14, 20]} c="#7a5c3c" />
    <K.Fort p={[0, 11.6, 0]} w={66} h={4.6} tower lit={lit} seed={65} breach={breach} />
    <K.Fort p={[-12, 12.6, 8]} w={20} h={6.4} c="#c29a68" lit={lit} seed={66} />
    <K.Fort p={[16, 12.6, 9]} w={14} h={8} c="#b89060" tower lit={lit} seed={67} />
    {flag && <K.Flag f={f} p={[-12, 19, 8]} h={4} s={1.7} />}
  </group>
);

export const c04: K.Cut[] = [
  [65, c => { const E = field({sky: 'overcast', land: 'flat', seed: 80, ground: 'earth', clear: 50});
    return shot(c, E, {from: [-30, 4, -46], to: [-18, 8, -38], at: [0, 12, 20], fov: 46, ap: 0, fade: 'dip'}, <><Chittor z={20} f={c.f} /></>); }],
  [66, c => { const E = field({sky: 'gold', land: 'flat', seed: 81, ground: 'ochre', clear: 55});
    return shot(c, E, {from: [36, 34, -30], to: [14, 30, -36], at: [0, 10, 24], fov: 48, ap: 0}, <><Chittor z={20} f={c.f} /></>); }],
  [66.5, c => { const E = field({sky: 'dusk', land: 'flat', seed: 82, ground: 'earth', veg: 'scrub', clear: 6});
    return shot(c, E, {from: [3, 0.8, -8], to: [1.5, 1.2, -5], at: [0, 14, 20], fov: 60, ap: 0}, <>
      <Chittor z={22} f={c.f} />{[[-6, 2, 3], [5, 1, 4], [-2, 6, 7], [8, 4, 8], [-9, 8, 10]].map(([x, y, z], i) => <K.Rock key={i} p={[x, y, z]} s={[3, 4, 2.6]} ry={i} c="#8c6240" />)}</>); }],
  [67, c => { const E = field({sky: 'smoke', land: 'flat', seed: 83, ground: 'earth', veg: 'sparse', fog: [40, 260]});
    return shot(c, E, {from: [-22, 31, -42], to: [-14, 28, -37], at: [2, 2, 22], fov: 48, ap: 0}, <>
      <K.Fort p={[0, 7, -12]} w={34} h={4} seed={671} />      {troops(c, E, {side: 'mug', z: 40, rows: 12, cols: 22, dx: 2, dz: 2.4, speed: 0.04, riders: 3, seed: 670})}
      {[-20, -7, 8, 21].map(x => <K.Flag key={x} f={c.f} kind="mughal" p={[x, E.h(x, 40), 40]} h={6} s={1.6} />)}</>); }],
  [67.34, c => { const E = hall(c.f, 'stone', 67, {w: 11, depth: 10});
    return shot(c, E, {from: [-3, 2.4, -2.2], to: [-1.6, 2.0, -3], at: [0.1, 0.7, -6], fov: 44, ap: 3}, <>
      <K.Gaddi p={[0, 0, -7.6]} />{man(c, E, 'udai__sit', 0, -7.5, 0, {y: 0.18})}
      {man(c, E, 'jaimal__sittalk', -1.9, -6.2, 1.2)}{man(c, E, 'patta__sit', -1.7, -4.9, 1.9)}{man(c, E, 'purohit__sit', 1.8, -6.3, -1.2)}{man(c, E, 'ramshah__sit', 1.9, -4.9, -1.9)}{man(c, E, 'pratapyuva__stand', 1.6, -7.9, -0.5)}
      <K.Lamp f={c.f} position={[0, 0.9, -5.4]} seed={67} /></>); }],
  [67.68, c => { const E = field({sky: 'night', land: 'valley', seed: 84, ground: 'earth', veg: 'scrub'});
    return shot(c, E, {from: [5, 2.6, 7], to: [3.5, 2.2, 8.5], at: [0, 1.4, -4], at2: [0, 1.2, 0], fov: 44, ap: 2}, <>
      <K.Gate p={[0, 0, -10]} open={1} /><K.Fort p={[-12, 0, -10.2]} w={19} h={6} lit seed={68} base={false} /><K.Fort p={[12, 0, -10.2]} w={19} h={6} lit seed={69} base={false} />
      {ride(c, E, 'rajhorse2', 'udai__ride', [0, -8], [0, 3], {rate: 0.18})}
      <group position={[0, E.h(0, 0), -10 + c.u * 7]}><K.Palanquin p={[0, 0.95, 0]} c="#6a2a40" /></group>
      {walk(c, E, 'sipahi__walk', [1.6, -10], [1.6, -1], {stride: 1.1})}<K.Fire p={[1.6, 2.4, -7 + c.u * 9]} f={c.f} s={0.3} light={16} />{walk(c, E, 'sipahi2__walk', [-1.6, -9], [-1.6, 0], {stride: 1.1})}</>); }],
  [68, c => { const E = field({sky: 'dusk', land: 'flat', seed: 85, ground: 'earth', fog: [60, 300]});
    return shot(c, E, {from: [2.4, 9.9, 3], to: [1.5, 9.8, 2.2], at: [-0.4, 9.4, -1], fov: 36, ap: 6}, <>
      <K.Box p={[0, 4, -0.2]} s={[14, 8, 2]} c="#a87c50" />{[-5, -3, -1, 1, 3, 5].map(x => <K.Box key={x} p={[x, 8.3, -1]} s={[1.0, 0.6, 0.4]} c="#b4885a" />)}
      {man(c, E, 'pratapyuva__fist', 0, 0, 2.6, {y: 8 - E.h(0, 0)})}</>); }],
  [68.5, c => { const E = field({sky: 'night', land: 'flat', seed: 86, ground: 'ochre', veg: 'sparse'});
    return shot(c, E, {from: [-4.4, 1.9, -3.4], to: [-3.4, 1.8, -4.4], at: [0, 1.8, 2], fov: 42, ap: 3}, <>
      {mounted(c, E, 'rajhorse0', 'pratapyuva__ride', 0, 0.5, 0.15, {rate: 0.05})}{man(c, E, 'jaimal__point', 1.7, 1.6, -2.3)}
      <Chittor z={55} f={c.f} lit /><K.Fire p={[2.6, E.h(2.6, 2), 2]} f={c.f} s={0.6} light={22} /></>); }],
  [69, c => { const E = field({sky: 'dawn', land: 'flat', seed: 87, ground: 'ochre', fog: [60, 300]});
    return shot(c, E, {from: [0.4, 9.7, 4.6], to: [-0.4, 9.6, 3.4], at: [0, 9.2, 0], fov: 38, ap: 5}, <>
      <K.Box p={[0, 4, 0]} s={[18, 8, 3]} c="#b08254" />{[-7, -5, -3, -1, 1, 3, 5, 7].map(x => <K.Box key={x} p={[x, 8.3, -1.2]} s={[1.0, 0.6, 0.4]} c="#bc9062" />)}
      {man(c, E, 'jaimal__stand', -0.75, 0, 0.35, {y: 8 - E.h(-0.75, 0)})}{man(c, E, 'patta__stand', 0.75, 0, -0.35, {y: 8 - E.h(0.75, 0)})}
      <K.Flag f={c.f} p={[2.6, 8, -0.6]} h={3.4} /></>); }],
  [70, c => { const E = field({sky: 'overcast', land: 'flat', seed: 88, ground: 'earth', veg: 'scrub', clear: 40});
    return shot(c, E, {from: [3.4, 2.4, -34], to: [1.9, 2.5, -32], at: [-1, 3.6, -20], fov: 44, ap: 3}, <>
      <Chittor z={24} f={c.f} />{mounted(c, E, 'mughorse0', 'akbar__ride', 0, -27, -0.1, {rate: 0.04})}
      {man(c, E, 'sipahi__stand', -2.6, -26, 0.2)}{man(c, E, 'bairam__think', 2.8, -25.5, -0.3)}</>); }],
  [71, c => { const E = field({sky: 'overcast', land: 'flat', seed: 614, ground: 'earth', veg: 'sparse', clear: 40, fog: [45, 190]});
    const push = c.u * 2.6;
    return shot(c, E, {from: [6.2, 1.5, -3.6], to: [4.8, 1.9, -1.6], at: [-0.4, 1.2, 2], at2: [-0.4, 3.0, 8], fov: 46, ap: 3}, <>
      <H.Mound p={[0, -1, 46]} s={[22, 12, 16]} c="#6a543c" /><K.Fort p={[0, 9, 40]} w={28} h={4.6} seed={714} tower />
      {[-1.6, 2.4].map((x, i) => { const z = push - i * 2.2; return <React.Fragment key={x}>
        <group position={[x, E.h(x, z), z]}><K.Cannon p={[0, 0, 0]} /></group>
        {man(c, E, 'gunner__crouch', x - 0.65, z - 1.3, 0.2, {idle: 1})}{man(c, E, 'gunner__stand', x + 0.75, z - 1.1, -0.2)}
        {man(c, E, 'mughal__crouch', x - 0.9, z + 0.2, 0.5, {idle: 1})}{man(c, E, 'mughal2__point', x + 1.4, z + 0.8, -2.4)}
      </React.Fragment>; })}
      {walk(c, E, 'mughal__walk', [-4.5, -1], [-4, 4], {stride: 1.1})}{walk(c, E, 'sipahi__walk', [-5.6, -2.4], [-5.2, 3], {stride: 1.1})}
      <K.Flag f={c.f} kind="mughal" p={[-3.4, E.h(-3.4, 5), 5]} h={4.4} />
      <K.DustClouds f={c.f} sources={[[-1.6, 0, push - 1], [2.4, 0, push - 3]]} per={6} size={0.9} opacity={0.35} /></>); }],
  [72, c => { const E = field({sky: 'hot', land: 'flat', seed: 89, ground: 'earth', veg: 'sparse', fog: [90, 380]});
    return shot(c, E, {from: [-34, 26, -30], to: [-12, 30, -42], at: [0, 2, 14], fov: 52, ap: 0}, <>
      <H.Mound p={[0, -1, 20]} s={[16, 10, 12]} c="#7a5c3c" /><K.Fort p={[0, 8, 16]} w={20} h={4} seed={72} tower />
      {Array.from({length: 22}).map((_, i) => { const a = (i / 22) * 6.283; const x = Math.sin(a) * 28, z = 20 + Math.cos(a) * 26; return <K.Tent key={i} p={[x, E.h(x, z), z]} ry={a} s={0.9} c2="#1f4a30" />; })}
      {troops(c, E, {side: 'mug', x: 0, z: -2, rows: 2, cols: 14, ry: 0, seed: 720}, {side: 'mug', x: -22, z: 22, rows: 2, cols: 10, ry: 1.57, seed: 721}, {side: 'mug', x: 22, z: 22, rows: 2, cols: 10, ry: -1.57, seed: 722})}</>); }],
  [72.27, c => { const E = field({sky: 'hot', land: 'flat', seed: 90, ground: 'earth', veg: 'none'});
    return shot(c, E, {from: [-9, 4, -2], to: [-6, 3, 1], at: [0, 1.2, 8], fov: 46, ap: 2}, <>
      <H.Mound p={[0, -0.2, 11]} s={[6, 2 + c.u * 0.9, 5]} />
      {[[-3, 5.6], [-0.6, 5.2], [2, 5.8]].map(([x, z], i) => <React.Fragment key={i}>{man(c, E, `mughal__hammer${Math.floor(c.f / 10 + i) % 2}`, x, z, 0.2 * i)}</React.Fragment>)}
      {[0, 1, 2].map(i => <React.Fragment key={i}>{walk(c, E, 'kisan__walk', [-8 + i * 2.4, 0], [-2 + i * 1.8, 5], {stride: 1.1})}<K.Sack p={[-8 + i * 2.4 + 6 * c.u - i * 0.6 * c.u, E.h(-5, 2) + 1.35, 5 * c.u]} s={0.6} seed={i} /></React.Fragment>)}
      <K.Sabat p={[9, 0, 9]} ry={-0.5} k={0.8} /><K.DustClouds f={c.f} sources={[[0, 0, 7]]} per={10} size={1.8} opacity={0.45} /></>); }],
  [72.52, c => { const E = field({sky: 'smoke', land: 'flat', seed: 91, ground: 'earth', veg: 'sparse'});
    return shot(c, E, {from: [-7, 2.2, -5], to: [-5, 1.8, -2], at: [0, 2, 8], fov: 50, ap: 1, shake: [Math.floor(c.d * 0.3), 0.18]}, <>
      {[-3.6, 0, 3.6].map((x, i) => { const at = c.d * (0.15 + i * 0.22); return <group key={x}><K.Cannon p={[x, E.h(x, 0), 0]} recoil={seg(c.f, at, at + 4) * (1 - seg(c.f, at + 10, at + 30))} /><K.Blast p={[x, E.h(x, 0) + 0.9, 1.7]} t={(c.f - at) / 30} s={0.9} seed={i + 3} debris={0} />{man(c, E, 'gunner__fire', x - 1.15, -0.5, 0.2)}</group>; })}
      <K.Fort p={[0, 0, 30]} w={48} h={8} tower seed={73} base={false} />{[0, 1, 2].map(i => <K.Blast key={i} p={[-7 + i * 7, 3 + i, 28.4]} t={(c.f - c.d * (0.34 + i * 0.22)) / 30} s={2.4} seed={i + 30} />)}</>); }],
  [72.77, c => { const E = hall(c.f, 'dim', 72, {w: 6, depth: 14, carpet: false, open: 0, lamps: false});
    return shot(c, E, {from: [1.6, 1.3, -2.6], to: [0.9, 1.1, -4], at: [-0.4, 0.7, -7], fov: 46, ap: 3}, <>
      {[-1.6, -0.9, -1.3, -0.5].map((x, i) => <group key={i}><K.Cyl p={[x, 0.36 + (i === 2 ? 0.7 : 0), -7.6 + (i % 2) * 0.5]} r={0.3} h={0.7} c="#5a3a20" /><K.Cyl p={[x, 0.55 + (i === 2 ? 0.7 : 0), -7.6 + (i % 2) * 0.5]} r={0.31} h={0.05} c="#2a2a2e" /></group>)}
      {man(c, E, 'gunner__crouch', 0.5, -7.2, -1.2)}{man(c, E, `mughal2__hammer${Math.floor(c.f / 11) % 2}`, -0.2, -9.6, Math.PI)}
      <K.Lamp f={c.f} position={[1.6, 1.0, -6.4]} power={20} seed={72} shadow /><K.Scroll p={[0.4, 0.02, -5.6]} w={0.7} l={0.5} lines={5} /></>); }],
  [73, c => { const E = field({sky: 'smoke', land: 'flat', seed: 92, ground: 'ash', veg: 'none'});
    return shot(c, E, {from: [-10, 3, -12], to: [-7, 2.6, -9], at: [0, 3, 10], fov: 46, ap: 0, shake: [Math.floor(c.d * 0.45), 0.35]}, <>
      <K.Fort p={[0, 0, 10]} w={40} h={7} seed={74} base={false} inner={false} breach={seg(c.f, c.d * 0.45, c.d * 0.75)} />
      <K.Blast p={[0, 2.4, 9]} t={(c.f - c.d * 0.45) / 30} s={4} seed={73} debris={60} />
      {troops(c, E, {side: 'mug', z: -2, rows: 3, cols: 12, ry: 0, seed: 730})}</>); }],
  [73.55, c => { const E = field({sky: 'overcast', land: 'flat', seed: 93, ground: 'ash', veg: 'none'});
    return shot(c, E, {from: [3.5, 2.0, 25], to: [0.5, 2.6, 19], at: [-1.6, 3.0, 6], fov: 50, ap: 1}, <>
      <K.Fort p={[0, 0, 6]} w={30} h={7} seed={75} base={false} inner={false} breach={seg(c.u, 0.06, 0.5)} />
      <K.Burst t={(c.f - c.d * 0.2) / 30} at={[-1.9, 2.2, 8.4]} n={26} size={2.4} color={[1.3, 1.0, 0.7]} seed={736} core={false} />
      <K.DustClouds f={c.f} sources={[[-3.6, 0, 8], [-1.2, 0, 8.5], [0.6, 0, 8]]} per={9} size={1.9} opacity={0.5 * seg(c.u, 0.05, 0.3)} />
      {Array.from({length: 40}).map((_, i) => <K.Rock key={i} p={[(rnd(i + 735) - 0.5) * 8, rnd(i + 736) * 0.5, 9 + (rnd(i + 737) - 0.5) * 4]} s={[0.3 + rnd(i) * 0.5, 0.25, 0.35]} ry={i} c="#a87e54" />)}
      <K.SmokeColumn p={[-3, 0.5, 7]} f={c.f} seed={73} rise={9} /><K.SmokeColumn p={[3.4, 0.5, 8]} f={c.f} seed={74} rise={8} />
      <K.Flag f={c.f} kind="mughal" p={[6.5, E.h(6.5, 12), 12]} h={5} s={1.3} />
      {troops(c, E, {side: 'mug', x: -1.8, z: 17, rows: 3, cols: 6, ry: Math.PI, speed: 0.05, seed: 935})}</>); }],
  [74, c => { const E = field({sky: 'smoke', land: 'flat', seed: 94, ground: 'ash', veg: 'none'});
    return shot(c, E, {from: [0.7, 1.7, 1.9], to: [0.35, 1.75, 1.4], at: [0, 1.62, 0], fov: 34, ap: 8}, <>
      {man(c, E, 'jaimal__fist', 0, 0, 0.15)}<K.Fire p={[-2.6, E.h(-2.6, -3), -3]} f={c.f} s={1.4} light={20} /></>); }],
  [75, c => { const E = field({sky: 'dawn', land: 'flat', seed: 95, ground: 'ochre', veg: 'sparse', clear: 14});
    return shot(c, E, {from: [-2.6, 1.7, 5], to: [2.6, 1.6, 5], at: [0, 1.25, -0.5], fov: 44, ap: 4}, <>
      {[-3, -1.5, 0, 1.5, 3].map((x, i) => <React.Fragment key={x}>{man(c, E, ['ramdas__stand', 'tomar1__namaste', 'patta__stand', 'tomar2__namaste', 'tomar3__stand'][i], x, -0.5 - Math.abs(x) * 0.2, -x * 0.12)}
        <K.Box p={[x - 0.02, E.h(x, 0) + 1.28, -0.34 - Math.abs(x) * 0.2]} s={[0.42 * seg(c.u, 0.1 + i * 0.1, 0.3 + i * 0.1), 0.11, 0.06]} c="#e8821a" rz={0.7} /></React.Fragment>)}
      <K.Fort p={[0, 0, -10]} w={34} h={5} seed={751} base={false} />
      <K.Thali p={[0, E.h(0, 1.2) + 0.45, 1.2]} metal="brass" food={false} /><K.Cyl p={[0, 0.22, 1.2]} r={0.2} h={0.44} c="#6a3a1c" /><H.Petals p={[0, E.h(0, 1.2) + 0.47, 1.2]} n={26} r={0.18} /></>); }],
  [75.5, c => { const E = field({sky: 'dawn', land: 'flat', seed: 96, ground: 'earth', veg: 'none'});
    return shot(c, E, {from: [3.6, 1.0, 8], to: [3, 1.6, 6], at: [0, 2, -2], at2: [0, 1.7, 2], fov: 52, ap: 1}, <>
      <K.Gate p={[0, 0, -5]} open={seg(c.u, 0, 0.3)} w={5} /><K.Fort p={[-14, 0, -5.2]} w={22} h={7} tower seed={752} base={false} /><K.Fort p={[14, 0, -5.2]} w={22} h={7} tower seed={753} base={false} />
      {troops(c, E, {side: 'raj', z: -6.5, rows: 7, cols: 3, dx: 1.3, speed: 0.08, start: c.d * 0.2, seed: 750})}
      {ride(c, E, 'horse_jhala', 'patta__ridesword', [0, -6], [0, 6], {t0: 0.3, rate: 0.5})}
      {[-1.8, 1.8].map(x => <K.Box key={x} p={[x, 3.6, -4.6]} s={[0.1, 1.6, 0.9]} c="#e8821a" />)}</>); }],
  [76, c => { const E = field({sky: 'night', land: 'flat', seed: 97, ground: 'earth', veg: 'sparse', clear: 45});
    return shot(c, E, {from: [-10, 3, -52], to: [-7, 3.4, -46], at: [0, 12, 24], fov: 42, ap: 0, fade: 'dip'}, <>
      <Chittor z={24} f={c.f} flag={false} lit />
      <pointLight position={[-4, 17, 30]} color="#ff8a30" intensity={900 + Math.sin(c.f * 0.3) * 120} distance={60} />
      <K.SmokeColumn p={[-4, 15, 30]} f={c.f} n={20} rise={16} size={3} color="#6a4a40" seed={76} /></>); }],
  [76.5, c => { const E = table(c.f, 76, {cloth: '#4a0e10', light: 'moon'});
    return shot(c, E, {from: [-0.5, 0.95, 1.6], to: [-0.2, 0.75, 1.15], at: [0, 0.18, 0], fov: 36, ap: 7}, <>
      <K.Diya p={[0, 0, 0]} f={c.f} s={2} />
      {[-0.5, -0.38].map((x, i) => <mesh key={x} position={[x, 0.03 + i * 0.012, 0.2 + i * 0.1]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.11, 0.012, 8, 36]} /><meshStandardMaterial color={i ? '#c02830' : '#d8a840'} metalness={0.5} roughness={0.35} /></mesh>)}
      <H.Petals p={[0.25, 0, 0.15]} n={24} r={0.45} seed={76} /></>); }],
  [77, c => { const E = field({sky: 'smoke', land: 'flat', seed: 98, ground: 'ash', veg: 'none'});
    const sw = Math.floor(c.f / 7) % 3;
    return shot(c, E, {from: [-3.6, 1.5, 3], to: [-1.4, 1.3, 4], at: [0, 1.2, 0], fov: 46, ap: 4, shake: [1, 0.05]}, <>
      <K.Fort p={[0, 0, -9]} w={28} h={7} seed={771} base={false} inner={false} breach={1} />
      {man(c, E, `jaimal__slash${sw}`, -0.6, 0, 1.55)}{man(c, E, `mughal__slash${(sw + 1) % 3}`, 0.65, 0.05, -1.55)}
      {man(c, E, `patta__slash${(sw + 2) % 3}`, -1.5, -2.2, 0.9)}{man(c, E, 'mughal2__guard', -0.3, -1.7, -2.2)}{man(c, E, 'mughal__slash1', 2.2, -2.4, -0.8)}{man(c, E, 'ramdas__guard', 1.1, -3.2, 0.9)}
      {sw === 2 && <K.Burst t={(c.f % 7) / 30} at={[0.02, E.h(0, 0) + 1.4, 0.05]} size={0.7} seed={c.f} />}
      <K.DustClouds f={c.f} sources={[[0, 0, -3]]} per={10} size={2} opacity={0.4} color="#8a7060" /></>); }],
  [78, c => { const E = field({sky: 'smoke', land: 'flat', seed: 99, ground: 'earth', veg: 'none', clear: 12});
    return shot(c, E, {from: [-1.6, 1.0, 6], to: [-0.4, 0.8, 3], at: [0.3, 0.8, -4], fov: 48, ap: 3}, <>
      {[-1, 1].map(s => [0, 1, 2].map(i => <K.House key={`${s}${i}`} p={[s * 5, E.h(s * 5, -i * 4.6), -i * 4.6]} ry={-s * 1.57} seed={i + (s > 0 ? 780 : 785)} c={i % 2 ? '#b08a62' : '#98704c'} />))}
      {[[-1.4, 0], [1.2, -1.5], [-0.3, -3.4], [2.2, -5]].map(([x, z], i) => <K.Pot key={i} p={[x, E.h(x, z), z]} broken seed={i + 78} />)}
      <H.Cart p={[1.8, E.h(1.8, -8), -8]} ry={0.8} load="grain" /><K.SmokeColumn p={[-3, 0, -10]} f={c.f} seed={78} /><K.SmokeColumn p={[4, 2, -9]} f={c.f} seed={79} /></>); }],
  [79, c => { const E = field({sky: 'overcast', land: 'flat', seed: 100, ground: 'ash', veg: 'none', clear: 10});
    return shot(c, E, {from: [0, 6.6, 7], to: [0, 4.2, 4.6], at: [0, 0, -1], fov: 46, ap: 2}, <>
      {Array.from({length: 16}).map((_, i) => <K.TurbanProp key={i} p={[(rnd(i + 790) - 0.5) * 6, E.h(0, 0) + 0.06, (rnd(i + 791) - 0.5) * 5 - 1]} c={['#c8b898', '#a8582c', '#8a3a30', '#b0904a', '#6a7058'][i % 5]} c2="#7a6a50" ry={i} tilt={6 + rnd(i) * 14} s={0.42} />)}
      {[0, 1, 2].map(i => <K.Pot key={i} p={[rnd(i + 79) * 5 - 2.5, E.h(0, 0), rnd(i + 80) * 3 - 3]} broken seed={i + 790} />)}
      <K.Diya p={[0.2, E.h(0, 0), 1.2]} f={c.f} s={1.6} /></>); }],
  [80, c => { const E = hall(c.f, 'dim', 80, {w: 9, depth: 9});
    return shot(c, E, {from: [2.2, 1.0, -3], to: [1.4, 1.1, -3.6], at: [0, 1.4, -5.6], fov: 38, ap: 4}, <>
      <K.Throne p={[0, 0.3, -5.8]} dais={2} c="#4a1418" />{man(c, E, 'akbar__throne', 0, -5.9, 0, {y: 0.3})}<K.Lamp f={c.f} position={[-1.5, 0.8, -4.6]} power={18} seed={80} shadow /></>); }],
  [80.55, c => { const E = table(c.f, 80, {cloth: '#241810'});
    return shot(c, E, {from: [0.3, 1.5, 1.2], to: [0.1, 1.15, 0.85], at: [0, 0, 0], fov: 40, ap: 3}, <>
      <K.Scroll p={[0, 0.02, 0]} w={1.0} l={1.2} lines={13} seed={80} />
      <mesh position={[0.12, 0.045, 0.06]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.02 + seg(c.u, 0.1, 0.9) * 0.3, 0.02 + seg(c.u, 0.1, 0.9) * 0.22, 1]}><circleGeometry args={[1, 40]} /><meshStandardMaterial color="#1a0806" roughness={0.3} transparent opacity={0.88} /></mesh>
      <K.Inkpot p={[0.75, 0, -0.3]} /><K.Quill p={[-0.7, 0.05, 0.3]} f={c.f} /></>); }],
  [81, c => { const E = field({sky: 'morning', land: 'valley', seed: 101, ground: 'ochre', veg: 'scrub'});
    return shot(c, E, {from: [-9, 6, -14], to: [-6, 5, -8], at: [0, 1.5, 4], at2: [0, 1.5, 12], fov: 46, ap: 2}, <>
      {ride(c, E, 'rajhorse2', 'udai__ride', [0, -4], [0, 8], {rate: 0.2})}
      {troops(c, E, {side: 'raj', z: -6, rows: 4, cols: 3, dx: 1.6, speed: 0.04, seed: 810})}
      <K.Palanquin p={[0.3, E.h(0, -12) + 0.95, -12 + c.u * 5]} /><H.Cart p={[-0.4, E.h(0, -16), -16 + c.u * 5]} roll={c.f * 0.05} /></>); }],
  [82, c => { const E = field({sky: 'gold', land: 'lake', seed: 102, ground: 'ochre', veg: 'scrub', f: c.f});
    return shot(c, E, {from: [2.8, 2.0, 5], to: [1.6, 1.6, 3.6], at: [0, 0.9, 0], fov: 42, ap: 3}, <>
      {[0, 1, 2].map(i => <K.Box key={i} p={[0, E.h(0, 0) + 0.1 + i * 0.2 * (i < 2 ? 1 : seg(c.u, 0.2, 0.6)), -0.3]} s={[1.1 - i * 0.1, 0.19, 0.7]} c="#d8bc8c" />)}
      {man(c, E, 'udai__namaste', -1.15, 0.2, 1.9)}{man(c, E, 'purohit__offer', 1.15, 0.1, -1.9)}{man(c, E, 'lohar__hammer0', 1.3, -1.4, -0.7)}
      <H.Petals p={[0, E.h(0, 0) + 0.52, -0.3]} n={30} r={0.4} /><K.Pot p={[-0.5, E.h(0, 0), 0.5]} s={0.6} c="#c99b4a" /></>); }],
  [82.5, c => { const E = field({sky: 'dawn', land: 'lake', seed: 103, ground: 'green', veg: 'scrub', f: c.f});
    return shot(c, E, {from: [-44, 16, -34], to: [-28, 11, -38], at: [0, 2, 0], fov: 46, ap: 0}, <>
      <K.Fort p={[0, E.h(0, 0) - 0.3, 0]} w={15} h={3.4} c="#e8dcc0" tower lit seed={82} /><K.Fort p={[2, E.h(0, 0) + 0.4, 3]} w={9} h={5.4} c="#f0e6d0" lit seed={83} />
      {[-4, 0, 5].map((x, i) => <K.Chhatri key={x} p={[x, E.h(x, -4 - i), -4 - i]} c="#efe4cc" />)}
      <K.Boat p={[-16 + c.u * 3, -0.45, -14]} ry={1.2} sail />
      {Array.from({length: 14}).map((_, i) => { const a = (i / 14) * 5 - 2.5, x = Math.sin(a) * 44, z = Math.cos(a) * 44; return <K.House key={i} p={[x, E.h(x, z) - 0.2, z]} ry={a + 3.14} seed={i + 820} c={i % 2 ? '#e8d8b8' : '#d0b088'} />; })}</>); }],
  [83, c => { const E = field({sky: 'morning', land: 'hills', seed: 615, ground: 'earth', veg: 'scrub', clear: 13});
    return shot(c, E, {from: [-5.4, 2.6, 7.6], to: [-2.2, 1.9, 5.2], at: [0.2, 1.5, -1], fov: 44, ap: 3}, <>
      <group position={[0, E.h(0, -2), -2]}><K.Box p={[0, 0.03, 0]} s={[4.6, 0.08, 3.2]} c="#8c2a22" />{[-2.2, 2.2].map(x => [-1.5, 1.5].map(z => <K.Cyl key={`${x}${z}`} p={[x, 1.6, z]} r={0.11} h={3.2} c="#e0c89c" />))}<K.Box p={[0, 3.3, 0]} s={[5.0, 0.22, 3.6]} c="#d8bc8c" />{Array.from({length: 11}).map((_, i) => <K.Box key={i} p={[-2.25 + i * 0.45, 3.05, 1.72]} s={[0.3, 0.3, 0.05]} c="#c2451a" />)}<K.Ball p={[0, 3.45, 0]} s={[1.2, 0.8, 1.2]} c="#e8d4a8" /></group><K.Gaddi p={[0, E.h(0, -2.2), -2.2]} />
      {man(c, E, 'udai__sit', 0, -2.2, 0)}
      {man(c, E, 'krishnadas__offer', -2.1, -0.8, 2.2)}{man(c, E, 'sipahi__stand', -2.6, -3.4, 0.9)}{man(c, E, 'sipahi2__stand', 2.6, -3.4, -0.9)}{man(c, E, 'ramshah__stand', 2.2, -1.0, -2.0)}
      {walk(c, E, 'harkara__walk', [3.6, 3.4], [0.9, 0.2], {t1: 0.75, still: 'harkara__kneel', face: -2.8, stride: 1.0})}
      {[[-8, -6, 0.7], [-5.5, -10, 0.4], [6.5, -8, -0.6], [9, -3, -1.0], [3, -12, -0.2]].map(([x, z, ry], i) => <K.House key={i} p={[x, E.h(x, z), z]} ry={ry} seed={830 + i} c={i % 2 ? '#c8905c' : '#dcb884'} />)}
      <K.Flag f={c.f} p={[-3.4, E.h(-3.4, -2.6), -2.6]} h={5} s={1.3} /><K.Flag f={c.f + 9} p={[3.4, E.h(3.4, -2.6), -2.6]} h={5} s={1.3} /></>); }],
  [84, c => { const E = field({sky: 'dawn', land: 'rise', seed: 104, ground: 'earth', veg: 'scrub', clear: 8});
    return shot(c, E, {from: [2.4, 1.5, 4], to: [0.8, 2.6, 5.4], at: [0, 1.4, 0], at2: [0, 2.6, -2], fov: 44, ap: 4}, <>
      <K.Diya p={[0.9, E.h(0.9, 1.4) + 0.5, 1.4]} f={c.f} s={2} /><K.Rock p={[0.9, E.h(0.9, 1.4) + 0.2, 1.4]} s={[0.4, 0.3, 0.4]} />
      {man(c, E, 'sipahi__raise', -0.6, -0.4, 2.6)}<K.Flag f={c.f} p={[-1.1, E.h(-1.1, -0.6), -0.6]} h={3.2 * (0.4 + seg(c.u, 0, 0.6) * 0.6)} />
      <Chittor z={-90} f={c.f} flag={false} /></>); }],
];

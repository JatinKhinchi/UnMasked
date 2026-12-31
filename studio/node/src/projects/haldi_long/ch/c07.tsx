// Chapter 7: war is decided (sentences 132-157)
import React from 'react';
import * as K from './kit';
import * as H from './h';
const {shot, man, walk, mounted, ride, troops, tusker, field, hall, table, mapShot, faceTo, rnd, seg} = K;

export const c07: K.Cut[] = [
  [132, c => { const E = field({sky: 'dusk', land: 'lake', seed: 150, ground: 'ochre', veg: 'scrub', f: c.f, clear: 9});
    return shot(c, E, {from: [3.4, 1.5, 4.4], to: [2.4, 1.7, 3.4], at: [0, 1.6, 0], fov: 40, ap: 4, fade: 'dip'}, <>
      {mounted(c, E, 'mughorse0', 'mansingh__ride', 0, -0.2, 0.2, {rate: 0.04})}{man(c, E, 'amar__stand', -1.7, 1.0, 2.1)}{man(c, E, 'sipahi__stand', -2.6, -0.8, 1.4)}</>); }],
  [133, c => { const E = field({sky: 'dusk', land: 'flat', seed: 151, ground: 'earth', veg: 'none'});
    return shot(c, E, {from: [-1.4, 1.5, 3.4], to: [-0.8, 1.9, 2.4], at: [0, 2.35, 0], fov: 36, ap: 6}, <>
      {mounted(c, E, 'mughorse0', 'mansingh__ridesword', 0, -0.3, -0.25, {rate: 0.06})}</>); }],
  [134, c => H.ember(c, '134', {from: [2.6, 0.5, 11], to: [1.4, 0.6, 9], at: [0, 2.8, 0], sunX: -2, sunY: 7},
    <><K.FlatMounted horse={c.a.mughorse0} rider={c.a.mansingh__ridesword} frame={c.f * 0.05} position={[-1 + c.u, 0, 0]} ry={1.4} />
      <K.Flat a={c.a.amar__stand} position={[3.2, 0, 0]} rotation={[0, -1.57, 0]} /></>)],
  [135, c => { const E = field({sky: 'gold', land: 'lake', seed: 152, ground: 'green', veg: 'sparse', f: c.f, clear: 9});
    return shot(c, E, {from: [-1.9, 1.7, 3], to: [-1.1, 1.6, 2.4], at: [0.1, 1.45, 0], fov: 38, ap: 6}, <>
      {man(c, E, 'dodiya__point', 0.35, 0, -0.55)}{man(c, E, 'sipahi2__stand', 1.8, -1.8, -0.7)}{man(c, E, 'netsi__behind', -1.4, -2, 0.5)}</>); }],
  [135.55, c => { const E = field({sky: 'gold', land: 'lake', seed: 153, ground: 'green', veg: 'sparse', f: c.f, clear: 9});
    return shot(c, E, {from: [2.2, 1.6, 3.6], to: [1.2, 1.6, 3.2], at: [0, 1.2, -0.3], fov: 42, ap: 4}, <>
      {man(c, E, 'netsi__open', -1.3, 0, 0.6)}{man(c, E, 'dodiya__behind', 0, -0.4, 0.1)}{man(c, E, 'ramdas__open', 1.3, 0, -0.6)}{man(c, E, 'tomar2__point', -2.5, -1, 0.9)}{man(c, E, 'bhim__talk', 2.4, -1.1, -0.9)}</>); }],
  [136, c => { const E = field({sky: 'dusk', land: 'valley', seed: 154, ground: 'sand', veg: 'scrub'});
    return shot(c, E, {from: [-2.6, 1.0, -1.6], to: [-2.2, 1.4, 2], at: [0.4, 1.6, 8], at2: [0.2, 1.4, 16], fov: 46, ap: 3}, <>
      {ride(c, E, 'mughorse0', 'mansingh__ride', [0, 1], [0, 20])}
      {[-1.6, 1.8].map((x, i) => <React.Fragment key={x}>{ride(c, E, `mughorse${i + 1}`, `mugrider${i + 1}`, [x, -1 - i], [x, 18 - i], {phase: i * 5})}</React.Fragment>)}
      <K.DustClouds f={c.f} sources={[[0, 0, 4], [0, 0, 9]]} per={9} size={2} opacity={0.55} /></>); }],
  [137, c => { const E = feastless(c, 155);
    return shot(c, E, {from: [2.4, 1.6, 2.6], to: [1.6, 1.4, 2.2], at: [0, 0.9, 0], fov: 42, ap: 4}, <>
      {man(c, E, 'purohit__offer', -0.8, 0, 1.4)}{man(c, E, 'sipahi__crouch', 0.95, -0.4, -1.3)}
      <group position={[-0.25, E.h(0, 0) + 1.05, 0.02]}><H.Stream p={[0, 0, 0]} f={c.f} fall={1.0} n={70} color="#cfeaff" size={0.014} spread={0.12} /></group>
      <K.Pot p={[-0.3, E.h(0, 0) + 1.06, 0]} s={0.45} c="#c99b4a" /><K.LowTable p={[0.6, E.h(0.6, 0.7), 0.7]} w={0.9} d={0.6} /></>); }],
  [137.5, c => { const E = field({sky: 'morning', land: 'river', seed: 156, ground: 'sand', veg: 'scrub', f: c.f, clear: 6});
    return shot(c, E, {from: [-2.6, 2.0, 0.4], to: [-1.4, 1.5, 1.4], at: [0.2, 0.4, 4.8], fov: 44, ap: 4}, <>
      {man(c, E, 'dasi__crouch', -0.7, 4.2, 0.3)}{man(c, E, 'gaon__crouch', 0.9, 4.4, -0.3)}
      {[[-0.2, 4.9], [0.3, 4.7], [1.5, 3.9], [-1.5, 3.8]].map(([x, z], i) => <K.Thali key={i} p={[x, E.h(x, z) + 0.06 + i * 0.01, z]} metal={i % 2 ? 'silver' : 'gold'} food={false} s={0.6} />)}
      <K.Pot p={[-2.1, E.h(-2.1, 3.4), 3.4]} c="#c99b4a" /></>); }],
  [138, c => { const E = field({sky: 'hot', land: 'dunes', seed: 157, ground: 'sand', veg: 'sparse'});
    return shot(c, E, {from: [-6, 2.6, 8], to: [-4, 2.2, 9.6], at: [0, 1.5, 0], fov: 44, ap: 3}, <>
      {ride(c, E, 'mughorse1', 'bhagwant__ride', [0, -7], [0, 7], {rate: 0.3})}
      {ride(c, E, 'mughorse2', 'mugrider2', [-1.6, -10], [-1.6, 4], {rate: 0.3, phase: 6})}{ride(c, E, 'mughorse0', 'mugrider0', [1.6, -11], [1.6, 3], {rate: 0.3, phase: 3})}
      <K.Flag f={c.f} kind="mughal2" p={[-3.6, E.h(-3.6, -1), -1]} h={3.6} /></>); }],
  [138.5, c => { const E = hall(c.f, 'stone', 138, {w: 9, depth: 10});
    return shot(c, E, {from: [-2.6, 1.7, -3.4], to: [-1.5, 1.55, -4.2], at: [0, 1.15, -6.6], fov: 40, ap: 4}, <>
      {man(c, E, 'todar__talk', -0.9, -6.4, 1.3)}<K.Gaddi p={[1.0, 0, -6.9]} />{man(c, E, 'pratapraj__sit', 1.0, -6.8, -1.0, {y: 0.18})}
      <K.Scroll p={[0.0, 0.02, -6.0]} w={0.5} l={0.7} lines={8} seed={138} seal />{man(c, E, 'krishnadas__stand', 2.4, -8, -0.7)}</>); }],
  [139, c => { const E = table(c.f, 139, {cloth: '#2a1a30'});
    return shot(c, E, {from: [-0.6, 1.5, 1.3], to: [-0.2, 1.25, 1.1], at: [0, 0.02, 0], fov: 40, ap: 4}, <>
      <K.Scroll p={[0, 0.02, 0]} w={0.9} l={1.1} lines={10} seed={139} reveal={1 - seg(c.u, 0.15, 0.85)} seal /><K.Inkpot p={[0.85, 0, -0.35]} /><K.Diya p={[-0.9, 0, -0.4]} f={c.f} /></>); }],
  [140, c => { const E = field({sky: 'gold', land: 'rise', seed: 158, ground: 'earth', veg: 'none'});
    return shot(c, E, {from: [-0.7, 1.75, 2.0], to: [-0.35, 1.8, 1.55], at: [0, 1.72, 0], fov: 32, ap: 9}, <>
      {man(c, E, 'pratap__behind', 0, 0, -0.25)}<K.Flag f={c.f} p={[1.3, E.h(1.3, -1.6), -1.6]} h={3.4} /></>); }],
  [141, c => { const E = hall(c.f, 'dim', 141, {w: 9, depth: 9});
    const k = seg(c.u, 0.3, 0.75);
    return shot(c, E, {from: [2.2, 1.5, -3], to: [1.5, 1.4, -3.4], at: [0, 1.0, -5.2], fov: 40, ap: 4, shake: [Math.floor(c.d * 0.65), 0.05]}, <>
      <K.LowTable p={[0, 0, -4.7]} w={1.4} d={1.0} />{man(c, E, 'akbar__fist', -0.1, -5.7, 0.1)}
      {[[-0.4, -4.8], [0.1, -4.6], [0.4, -4.9]].map(([x, z], i) => <group key={i} position={[x + k * (i - 0.6) * 1.1, 0.42 + Math.sin(k * 3.14) * 0.25 - k * k * 0.38, z + k * 0.9]} rotation={[k * 6, i, k * 4]}>{i === 1 ? <K.Goblet p={[0, 0, 0]} metal /> : <K.Cyl p={[0, 0.06, 0]} r={0.05} h={0.14} c="#d8a040" />}</group>)}
      <K.Lamp f={c.f} position={[1.6, 1.0, -5.4]} power={15} seed={141} /></>); }],
  [142, c => { const E = hall(c.f, 'mughal', 142, {w: 10});
    return shot(c, E, {from: [-2.4, 1.6, -3.4], to: [-1.3, 1.55, -4.2], at: [0.2, 1.2, -6.8], fov: 40, ap: 4}, <>
      <K.Throne p={[0.9, 0.3, -7.6]} dais={3} />{man(c, E, 'akbar__throne', 0.9, -7.7, -0.3, {y: 0.3})}
      {man(c, E, 'mansingh__talk', -0.8, -5.9, 2.3)}<K.LowTable p={[-2.2, 0, -7]} w={0.9} d={0.6} /><K.Thali p={[-2.2, 0.39, -7]} metal="gold" s={0.6} /></>); }],
  [143, c => { const E = hall(c.f, 'mughal', 143, {w: 11, depth: 12});
    return shot(c, E, {from: [0.4, 1.0, -4.4], to: [0.2, 1.5, -3.6], at: [0, 1.5, -8], fov: 44, ap: 3, shake: [Math.floor(c.d * 0.3), 0.03]}, <>
      <K.Throne p={[0, 0.5, -8.2]} dais={3} />{man(c, E, 'akbar__thronepoint', 0, -8.3, 0, {y: 0.5})}
      {man(c, E, 'mansingh__bow', -0.9, -5.8, 2.7)}{man(c, E, 'sipahi__stand', -2.6, -7.6, 0.7)}{man(c, E, 'sipahi2__stand', 2.6, -7.6, -0.7)}</>); }],
  [143.55, c => { const E = hall(c.f, 'marble', 144, {w: 10});
    return shot(c, E, {from: [2.6, 1.5, -3.2], to: [1.5, 1.35, -3.9], at: [0, 1.0, -6.2], fov: 40, ap: 5}, <>
      {man(c, E, 'akbar__offer', -0.6, -6.2, 1.45)}{man(c, E, 'mansingh__kneel', 0.6, -6.2, -1.45)}
      <K.Sword p={[-0.05, 1.12 - seg(c.u, 0.2, 0.7) * 0.12, -6.18]} rz={1.571} s={0.9} />{man(c, E, 'darbari__stand', -2.4, -7.6, 0.6)}{man(c, E, 'bairam__stand', 2.4, -7.8, -0.6)}</>); }],
  [144, c => { const E = field({sky: 'overcast', land: 'flat', seed: 159, ground: 'earth', veg: 'sparse'});
    return shot(c, E, {from: [0, 2.6, 6.4], to: [0, 3.8, 8], at: [0, 1.0, 0], fov: 46, ap: 2}, <>
      {man(c, E, 'pratapraj__stand', 0, 0, 0)}
      {walk(c, E, 'jagmal__walk', [-1.2, 0.2], [-4.6, -2.6], {stride: 1.2})}{walk(c, E, 'shakti__walk', [1.2, 0.2], [4.6, -2.6], {stride: 1.2})}</>); }],
  [145, c => { const E = hall(c.f, 'mughal', 145, {w: 10, depth: 11});
    return shot(c, E, {from: [-2.6, 1.8, -2.6], to: [-1.6, 1.6, -3.6], at: [0.1, 1.15, -6.8], fov: 42, ap: 3}, <>
      <K.Throne p={[0.7, 0.3, -8]} dais={3} />{man(c, E, 'akbar__throne', 0.7, -8.1, -0.25, {y: 0.3})}
      {walk(c, E, 'jagmal__walk', [-1.2, -3], [-0.3, -6], {t1: 0.6, still: 'jagmal__bow', face: 2.7, stride: 1.1})}{man(c, E, 'todar__offer', 2.4, -6.4, -1.4)}</>); }],
  [145.5, c => { const E = field({sky: 'morning', land: 'hills', seed: 618, ground: 'ochre', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [3.8, 2.4, 4.8], to: [1.9, 1.9, 3.6], at: [-0.1, 1.35, -1.2], fov: 44, ap: 4}, <>
      <K.Tree p={[-0.8, E.h(-0.8, -4), -4]} s={1.7} banyan seed={145} />
      <K.Throne p={[0, E.h(0, -1.4) + 0.3, -1.4]} c="#1f5a42" dais={2} />{man(c, E, 'jagmal__throne', 0, -1.5, 0, {y: 0.3})}
      {man(c, E, 'mughal2__offer', 1.35, -0.3, -2.2)}<K.Scroll p={[1.0, E.h(1, -0.5) + 1.15, -0.5]} w={0.24} l={0.4} lines={5} seal />
      {man(c, E, 'mughal__guard', -1.9, -2.0, 0.5)}{man(c, E, 'gaon__offer', -1.8, 0.4, 2.2)}{man(c, E, 'kisan__namaste', -2.7, -0.6, 1.8)}{man(c, E, 'vyapari__offer', 2.4, -1.8, -1.2)}
      <K.Sack p={[-1.3, E.h(-1.3, 0.8), 0.8]} open seed={145} /><K.Chest p={[1.9, E.h(1.9, 0.5), 0.5]} open={seg(c.u, 0.2, 0.6)} s={0.8} />
      <K.Flag f={c.f} kind="mughal" p={[-2.6, E.h(-2.6, -2.6), -2.6]} h={4.4} />
      <H.Mound p={[14, -2, -34]} s={[13, 11, 11]} c="#7a5c3c" /><K.Fort p={[14, 7, -34]} w={15} h={3} c="#c9a070" seed={145} /></>); }],
  [146, c => { const E = field({sky: 'night', land: 'flat', seed: 160, ground: 'earth', veg: 'none'});
    return shot(c, E, {from: [1.6, 1.6, 2.8], to: [0.8, 1.5, 2.2], at: [-0.1, 1.4, 0], fov: 38, ap: 6}, <>
      {man(c, E, 'shakti__think', 0, 0, 0.2)}<K.Tent p={[-2.6, E.h(-2.6, -4), -4]} c2="#1f4a30" /><K.Tent p={[2.4, E.h(2.4, -6), -6]} c2="#1f4a30" /><K.Fire p={[1.4, E.h(1.4, -0.6), -0.6]} f={c.f} light={18} />
      <K.Flag f={c.f} kind="mughal" p={[-1.8, E.h(-1.8, -2), -2]} h={3.6} /></>); }],
  [147, c => { const E = field({sky: 'overcast', land: 'flat', seed: 161, ground: 'sand', veg: 'none', clear: 10});
    return shot(c, E, {from: [-2.4, 1.3, 4], to: [-1.0, 1.5, 3.4], at: [0, 1.25, 0], fov: 42, ap: 4}, <>
      {man(c, E, 'jagmal__behind', -0.65, 0, 0.35)}{man(c, E, 'shakti__stand', 0.65, 0, -0.35)}
      {troops(c, E, {side: 'mug', z: -5, rows: 4, cols: 12, ry: 0, seed: 1470})}{[-4, 4].map(x => <K.Flag key={x} f={c.f} kind="mughal2" p={[x, E.h(x, -2), -2]} h={4} />)}</>); }],
  [148, c => { const E = field({sky: 'hot', land: 'flat', seed: 162, ground: 'sand', veg: 'none', clear: 30});
    return shot(c, E, {from: [-14, 9, 12], to: [-6, 7, 16], at: [0, 0, -4], fov: 48, ap: 0}, <>
      {troops(c, E, {side: 'mug', x: -9, z: 6, rows: 9, cols: 9, ry: 0, speed: 0.012, seed: 1480}, {side: 'mug', x: 9, z: 6, rows: 9, cols: 9, ry: 0, speed: 0.012, riders: 3, seed: 1481})}
      {[-16, -2, 2, 16].map(x => <K.Flag key={x} f={c.f} kind="mughal" p={[x, E.h(x, 8), 8]} h={5} />)}</>); }],
  [149, c => { const E = field({sky: 'gold', land: 'flat', seed: 163, ground: 'earth', veg: 'sparse'});
    return shot(c, E, {from: [5, 1.1, 5.4], to: [4, 1.4, 4.4], at: [0, 1.7, -3], fov: 46, ap: 3}, <>
      {[0, 1, 2].map(r => [-3, -1, 1, 3].map((x, i) => <React.Fragment key={`${r}${x}`}>{ride(c, E, `mughorse${(i + r) % 3}`, `mugrider${(i + 2 * r) % 3}`, [x, -8 - r * 3.4], [x, 1 - r * 3.4], {rate: 0.22, phase: i * 3 + r})}</React.Fragment>))}</>); }],
  [149.3, c => { const E = field({sky: 'morning', land: 'flat', seed: 164, ground: 'sand', veg: 'sparse'});
    return shot(c, E, {from: [-6.5, 1.8, 3], to: [-3, 1.7, 3.4], at: [0.5, 1.3, -0.6], fov: 42, ap: 4}, <>
      {[0, 1, 2, 3, 4, 5].map(i => <React.Fragment key={i}>{man(c, E, 'archer__aim', -3 + i * 1.3, -i * 0.3, 0.5)}{man(c, E, 'archer__aim', -3.8 + i * 1.3, -1.6 - i * 0.3, 0.5)}</React.Fragment>)}
      <K.Arrows f={c.f} from={[1, 1.5, 1]} to={[14, 1, 22]} n={24} start={Math.floor(c.d * 0.35)} /></>); }],
  [149.55, c => { const E = field({sky: 'overcast', land: 'flat', seed: 165, ground: 'earth', veg: 'none'});
    return shot(c, E, {from: [4.6, 1.5, 2.4], to: [3.6, 1.45, 3.4], at: [-0.6, 1.2, -0.4], fov: 40, ap: 5}, <>
      {[0, 1, 2, 3, 4].map(i => <React.Fragment key={i}>{man(c, E, 'gunner__fire', -i * 1.1, -i * 0.5, 0.35)}{c.f > c.d * 0.45 + i * 3 && c.f < c.d * 0.45 + i * 3 + 6 && <K.Burst t={(c.f - c.d * 0.45 - i * 3) / 30} at={[-i * 1.1 + 0.55, E.h(0, 0) + 1.5, -i * 0.5 + 1.2]} size={0.8} seed={i} />}<K.SmokeColumn p={[-i * 1.1 + 0.6, E.h(0, 0) + 1.45, -i * 0.5 + 1.3]} f={c.f - c.d * 0.45 - i * 3} n={8} rise={1.6} size={0.35} color="#a8a098" seed={i + 149} once /></React.Fragment>)}</>); }],
  [149.8, c => { const E = field({sky: 'dusk', land: 'flat', seed: 166, ground: 'earth', veg: 'sparse'});
    return shot(c, E, {from: [-5, 0.8, 9], to: [-3.4, 1.4, 8], at: [0, 2.6, -1], fov: 48, ap: 2, shake: [1, 0.03]}, <>
      {tusker(c, E, -3.6, -2 + c.u * 2.4, 0, {model: 'elephant__gajraj', howdah: 'mughal__stand'})}{tusker(c, E, 1, -4.5 + c.u * 2.4, 0, {model: 'elephant__ranmadar', howdah: 'mughal2__stand'})}{tusker(c, E, 5.5, -3 + c.u * 2.4, 0, {howdah: 'archer__aim'})}
      <K.DustClouds f={c.f} sources={[[-3, 0, 0], [3, 0, -2]]} per={10} size={2.2} opacity={0.4} /></>); }],
  [150, c => { const E = field({sky: 'gold', land: 'flat', seed: 167, ground: 'ochre', veg: 'none', clear: 9});
    return shot(c, E, {from: [2.2, 1.4, 3.2], to: [1.4, 1.5, 2.6], at: [0, 1.35, 0], fov: 40, ap: 5}, <>
      {man(c, E, 'asaf__heart', 0.55, 0, -0.5)}{man(c, E, 'mansingh__stand', -0.75, -0.4, 0.3)}<K.Tent p={[0, E.h(0, -6), -6]} s={1.4} c2="#1f4a30" /></>); }],
  [151, c => { const E = field({sky: 'hot', land: 'flat', seed: 168, ground: 'sand', veg: 'sparse', clear: 9});
    return shot(c, E, {from: [-5.6, 1.6, 3.8], to: [3.6, 1.6, 4], at: [-4, 1.3, 0], at2: [3.6, 1.3, 0], fov: 38, ap: 4, lin: true}, <>
      {['ghazi__stand', 'syed__stand', 'syed__behind', 'mihtar__behind', 'mughal2__stand'].map((n, i) => <React.Fragment key={i}>{man(c, E, n, -4.4 + i * 2.1, 0, 0.1 - i * 0.04, {s: i === 2 ? 0.95 : 1})}<K.Flag f={c.f} kind={i % 2 ? 'mughal' : 'mughal2'} p={[-5.4 + i * 2.1, E.h(-5.4 + i * 2.1, -1.6), -1.6]} h={3.2} /></React.Fragment>)}</>); }],
  [151.6, c => { const E = field({sky: 'hot', land: 'hills', seed: 169, ground: 'sand', veg: 'sparse', clear: 9});
    return shot(c, E, {from: [0.6, 0.9, 3], to: [0.3, 1.2, 2.4], at: [0, 1.6, 0], fov: 40, ap: 6}, <>
      {man(c, E, 'ghazi__fist', -0.45, 0.2, 0.3)}{man(c, E, 'mihtar__talk', 0.8, -0.5, -0.5)}</>); }],
  [152, c => { const E = field({sky: 'morning', land: 'valley', seed: 170, ground: 'ochre', veg: 'scrub'});
    return shot(c, E, {from: [0, 1.6, 9], to: [0, 2.2, 7], at: [0, 1.7, -2], fov: 40, ap: 4}, <>
      {[['rajhorse0', 'lunkaran__ride', -2.6], ['rajhorse1', 'madho__ride', 0], ['rajhorse2', 'jagannath__ride', 2.6]].map(([h, r, x], i) => <React.Fragment key={r as string}>{ride(c, E, h as string, r as string, [x as number, -9], [x as number, -1 - (i === 1 ? -1 : 0)], {rate: 0.2, phase: i * 4})}</React.Fragment>)}
      {troops(c, E, {side: 'mug', z: -13, rows: 3, cols: 10, ry: 0, speed: 0.04, seed: 1520})}{[-5, 5].map(x => <K.Flag key={x} f={c.f} kind="mughal" p={[x, E.h(x, -5), -5]} h={4.4} />)}</>); }],
  [152.55, c => { const E = field({sky: 'morning', land: 'valley', seed: 171, ground: 'ochre', veg: 'scrub'});
    return shot(c, E, {from: [-3.6, 1.9, 2.8], to: [-2.6, 2.0, 1.8], at: [0.4, 1.9, -0.6], fov: 36, ap: 6}, <>
      {mounted(c, E, 'rajhorse2', 'jagannath__ride', 0, 0, -0.2, {rate: 0.05})}{mounted(c, E, 'rajhorse0', 'madho__ride', 1.8, -1.4, -0.2, {rate: 0.05, phase: 5})}{mounted(c, E, 'rajhorse1', 'lunkaran__ride', 3.6, -2.8, -0.2, {rate: 0.05, phase: 9})}</>); }],
  [153, c => { const E = field({sky: 'morning', land: 'valley', seed: 619, ground: 'earth', veg: 'scrub', clear: 12});
    const z = -4 + c.u * 6;
    return shot(c, E, {from: [3.8, 0.8, 13.5], to: [2.4, 1.5, 11.5], at: [-0.4, 3.0, 0], fov: 46, ap: 2}, <>
      <H.Mound p={[9, -2, 38]} s={[15, 14, 12]} c="#7a5e40" /><K.Fort p={[9, 10, 34]} w={17} h={3.6} c="#c49a6c" seed={153} />
      {tusker(c, E, -2.2, z, 0, {howdah: 'mansingh__stand', rate: 0.3})}{tusker(c, E, 3.0, z - 5, 0, {rate: 0.3, howdah: 'mugrider1', key: 'ele:second'})}
      {troops(c, E, {side: 'mug', x: 0.4, z: -6, rows: 8, cols: 3, dx: 1.3, ry: 0, speed: 0.033, riders: 5, seed: 6190}, {side: 'mug', x: -6.5, z: -3, rows: 7, cols: 3, ry: 0, speed: 0.033, riders: 3, seed: 6191}, {side: 'mug', x: 7.5, z: -5, rows: 7, cols: 3, ry: 0, speed: 0.033, riders: 2, seed: 6192})}
      {[-5, 1.0, 6].map((x, i) => <K.Flag key={x} f={c.f + i * 11} kind={i === 1 ? 'mughal2' : 'mughal'} p={[x, E.h(x, z - 3), z - 3]} h={5.6} s={1.3} />)}
      <K.DustClouds f={c.f} sources={[[-2, 0, z - 2], [3, 0, z - 7], [0, 0, z - 10]]} per={8} size={2} opacity={0.4} /></>); }],
  [153.5, c => { const E = field({sky: 'dusk', land: 'hills', seed: 172, ground: 'earth', veg: 'scrub', clear: 26});
    return shot(c, E, {from: [-16, 8, -14], to: [-8, 6, -18], at: [2, 1, 6], fov: 48, ap: 1}, <>
      {Array.from({length: 24}).map((_, i) => { const x = -13 + (i % 6) * 5.4 + rnd(i) * 1.6, z = -2 + Math.floor(i / 6) * 5.6; return <K.Tent key={i} p={[x, E.h(x, z), z]} c2={i % 5 ? '#1f4a30' : '#8a2a22'} s={i === 8 ? 1.7 : 1} />; })}
      {troops(c, E, {side: 'mug', x: 0, z: -7, rows: 2, cols: 12, ry: 0, speed: 0.01, riders: 4, seed: 1530})}{[-6, 4].map((x, i) => <K.Fire key={x} p={[x, E.h(x, 1), 1]} f={c.f} light={14} seed={i} />)}</>); }],
  [154, c => { const E = hall(c.f, 'stone', 154, {w: 10, depth: 10});
    return shot(c, E, {from: [-2.8, 2.7, -2.4], to: [-1.4, 2.2, -3.2], at: [0, 0.9, -5.8], fov: 42, ap: 3}, <>
      <K.LowTable p={[0, 0, -5.6]} w={2.6} d={1.8} /><H.SandTable p={[0, 0.48, -5.6]} b={[[0.6, -0.3], [0.8, 0], [0.65, 0.3]]} a={[[-0.6, 0], [-0.8, 0.25]]} />
      {man(c, E, 'pratapraj__point', 0, -7.1, 0)}{man(c, E, 'jhala__think', -1.9, -5.9, 1.4)}{man(c, E, 'ramshah__stand', 1.9, -5.9, -1.4)}{man(c, E, 'punja__stand', 1.5, -4.4, -2.2)}{man(c, E, 'krishnadas__stand', -1.6, -4.3, 2.3)}</>); }],
  [155, c => { const E = field({sky: 'gold', land: 'valley', seed: 173, ground: 'ochre', veg: 'scrub'});
    return shot(c, E, {from: [-6, 2.6, 6], to: [-3.6, 2.0, 5], at: [0, 1.5, -3], fov: 46, ap: 3}, <>
      {[0, 1].map(r => [-3.2, -1.1, 1.1, 3.2].map((x, i) => <React.Fragment key={`${r}${x}`}>{mounted(c, E, `rajhorse${(i + r) % 3}`, `rajrider${(i + 2 * r) % 3}`, x, -1 - r * 3.4, 0, {rate: 0.05, phase: i * 3 + r * 5})}</React.Fragment>))}
      {troops(c, E, {side: 'raj', z: -9, rows: 3, cols: 10, riders: 2, seed: 1550})}<K.Flag f={c.f} p={[-4.6, E.h(-4.6, 0), 0]} h={4.4} /></>); }],
  [155.55, c => { const E = field({sky: 'gold', land: 'pass', seed: 174, ground: 'turmeric', veg: 'scrub', clear: 7});
    return shot(c, E, {from: [3.8, 1.2, 4.4], to: [1.8, 1.5, 4], at: [-0.6, 1.4, -0.6], fov: 42, ap: 5}, <>
      {[0, 1, 2, 3, 4, 5, 6].map(i => <React.Fragment key={i}>{man(c, E, i === 0 ? 'punja__aim' : 'punja__stand', -i * 0.9 + 1.4, -i * 0.8, 0.3 + (i % 2) * 0.1, {s: 0.95 + rnd(i) * 0.07})}</React.Fragment>)}</>); }],
  [156, c => { const E = field({sky: 'hot', land: 'flat', seed: 175, ground: 'sand', veg: 'none', clear: 40});
    return shot(c, E, {from: [-6, 30, -20], to: [0, 34, -14], at: [0, 0, 6], fov: 50, ap: 0}, <>
      {troops(c, E, {side: 'raj', z: -4, rows: 5, cols: 10, seed: 1560}, {side: 'mug', z: 12, x: -13, rows: 7, cols: 9, seed: 1561}, {side: 'mug', z: 12, rows: 7, cols: 9, riders: 3, seed: 1562}, {side: 'mug', z: 12, x: 13, rows: 7, cols: 9, seed: 1563})}</>); }],
  [157, c => { const E = field({sky: 'dawn', land: 'flat', seed: 176, ground: 'ochre', veg: 'none', clear: 9});
    return shot(c, E, {from: [-2.6, 1.55, 2.6], to: [1.6, 1.6, 2.4], at: [-1.2, 1.55, -0.4], at2: [1.0, 1.55, -0.4], fov: 36, ap: 6}, <>
      {['ramdas__fist', 'tomar1__raise', 'netsi__fist', 'tomar3__raise'].map((n, i) => <React.Fragment key={n}>{man(c, E, n, -2.4 + i * 1.5, -(i % 2) * 0.7, 0.1)}</React.Fragment>)}
      {troops(c, E, {side: 'raj', z: -3.4, rows: 3, cols: 10, seed: 1570})}</>); }],
];
function feastless(c: K.C, seed: number) { return field({sky: 'gold', land: 'lake', seed, ground: 'green', veg: 'sparse', f: c.f, clear: 9}); }

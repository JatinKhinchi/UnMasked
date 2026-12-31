// Chapter 13: Diwer, Bahlol Khan, the reconquest and Chavand (sentences 288-313)
import React from 'react';
import * as THREE from 'three';
import * as K from './kit';
import * as H from './h';
const {shot, man, walk, mounted, ride, troops, field, hall, mapShot, faceTo, rnd, seg, clamp, lerp, tusker} = K;
const PI = Math.PI;

const pass = (c: K.C, seed: number, sky: 'gold' | 'dawn' | 'day' | 'smoke' | 'overcast' | 'dusk' | 'hot', clear = 6) => field({sky, land: 'pass', seed, ground: 'red', veg: 'scrub', clear});
const mid = (seed: number, z: number) => -3 * Math.sin(z * 0.018 + seed);
// a jagged snow mountain: a cone with every vertex pushed about, white above the snow line
const Peak: React.FC<{p: [number, number, number]; w: number; h: number; seed: number}> = ({p, w, h, seed}) => {
  const geo = React.useMemo(() => {
    const g = new THREE.ConeGeometry(w, h, 22, 12, true).toNonIndexed();
    const q = g.attributes.position; const col: number[] = [];
    const at = (x: number, y: number, z: number) => { const a = Math.round(Math.atan2(z, x) * 100), k = Math.round((y / h) * 100); const n = rnd(a * 7 + k * 131 + seed); const tip = y > h * 0.49 ? 0 : 1; const m = 1 + (n - 0.5) * 0.55 * tip + Math.sin(Math.atan2(z, x) * 4 + seed) * 0.22 * tip; return [x * m * 1.25, y + (rnd(a * 3 + k + seed) - 0.5) * h * 0.07 * tip, z * m]; };
    for (let i = 0; i < q.count; i++) { const [x, y, z] = at(q.getX(i), q.getY(i), q.getZ(i)); q.setXYZ(i, x, y, z); }
    for (let i = 0; i < q.count; i += 3) { const y = (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3 / h; const snow = y > 0.06 + (rnd(i + seed) - 0.5) * 0.22; const c = new THREE.Color(snow ? '#eef2f8' : rnd(i) > 0.5 ? '#596070' : '#6a7080'); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }, [w, h, seed]);
  return <mesh geometry={geo} position={[p[0], p[1] + h / 2, p[2]]}><meshStandardMaterial vertexColors flatShading roughness={1} /></mesh>;
};
// a bolt of lightning from the sky down to p
const Bolt: React.FC<{p: [number, number, number]; seed: number}> = ({p, seed}) => {
  let x = p[0], z = p[2];
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const nx = x + (rnd(seed + i) - 0.5) * 1.8, y0 = p[1] + i * 1.7, dx = nx - x;
    parts.push(<mesh key={i} position={[x + dx / 2, y0 + 0.85, z]} rotation={[0, 0, -Math.atan2(dx, 1.7)]}><boxGeometry args={[0.09 + i * 0.006, Math.hypot(dx, 1.7), 0.09]} /><meshBasicMaterial color={[7, 7.5, 9] as any} fog={false} /></mesh>);
    x = nx;
  }
  return <>{parts}<pointLight position={[p[0], p[1] + 2, p[2] + 1]} color="#cfe0ff" intensity={90} distance={30} /></>;
};

// Bahlol Khan's end. T = frames since the blade lands.
const BZ = -6, HIT = 18;
const cleave = (c: K.C, E: K.Env, T: number) => {
  const y = E.h(0, BZ);
  const bz = BZ + Math.min(0, T * 0.07), cz = BZ - 0.1 - T * 0.15;
  const g = K.fallT(T);
  const bounce = T > 52 ? 0.09 * Math.abs(Math.sin((T - 52) * 0.33)) * Math.exp(-(T - 52) / 9) : 0;
  return (
    <>
      {T < 0
        ? <K.Mounted horse={c.a.horse_bahlol} rider={c.a.bahlol} frame={(HIT + T) * 0.55} position={[0, E.h(0, bz), bz]} />
        : <K.CutInTwo horse={c.a.horse_bahlol} rider={c.a.bahlol} frame={Math.floor(HIT * 0.55)} position={[0, y, BZ]} ry={0} angle={1.42 * g - bounce} slide={0.08 * clamp((T - 1) / 8) + 0.22 * g} />}
      <K.Mounted horse={c.a.chetak_gallop} rider={c.a.pratap_cleave} frame={Math.floor((HIT + T) * 0.55)} riderFrame={T < -6 ? 0 : T < 0 ? 1 : 2} position={[-1.25, E.h(-1.25, cz), cz]} ry={PI} />
      <K.Trail pts={[[-1.05, y + 3.55, BZ], [-0.2, y + 3.35, BZ + 0.2], [0.12, y + 2.5, BZ + 0.45], [0.16, y + 1.6, BZ + 0.75], [-0.05, y + 0.7, BZ + 1.0]]} head={(T + 5) / 7} fade={T < 3 ? 1 : 1 - (T - 3) / 8} width={0.3} />
      <K.Burst t={T / 30} at={[0, y + 2.45, BZ + 0.35]} n={10} size={0.55} color={[4, 2.6, 1.2]} seed={7} />
      {T >= 0 && T < 34 && <K.DustClouds f={T * 0.8 + 6} sources={[[0, y + 1.9, BZ + 0.2], [0, y + 1.2, BZ - 0.1], [0, y + 0.6, BZ + 0.4]]} per={4} size={0.7} color="#7d0906" opacity={0.75 * clamp(1 - T / 34)} />}
      <K.Spray t={T / 30} a={[0, y + 2.6, BZ + 0.2]} b={[0, y + 0.9, BZ - 0.3]} ground={y} n={520} speed={3.0} up={3.4} seed={3} />
      <K.Spray t={(T - 9) / 30} a={[0, y + 1.5, BZ + 0.5]} b={[0, y + 0.9, BZ - 0.6]} ground={y} n={220} speed={2.2} up={1.6} seed={811} />
      <K.Pool x={0} y={y} z={BZ} r={clamp((T - 6) / 40) * 0.95} seed={5} />
      <K.Pool x={1.15} y={E.h(1.15, BZ)} z={BZ - 0.3} r={clamp((T - 26) / 44) * 0.8} seed={17} />
      <K.Pool x={-1.15} y={E.h(-1.15, BZ)} z={BZ + 0.4} r={clamp((T - 30) / 44) * 0.75} seed={29} />
      {troops(c, E, {side: 'mug', x: 6, z: BZ - 13, rows: 4, cols: 5, speed: 0.02, seed: 4130}, {side: 'raj', x: -7, z: BZ - 17, rows: 4, cols: 5, speed: 0.02, seed: 4131})}
    </>
  );
};
const diwerField = (c: K.C) => field({sky: 'gold', land: 'flat', seed: 420, ground: 'red', veg: 'sparse', clear: 24});

export const c13: K.Cut[] = [
  [288, c => { const E = field({sky: 'dawn', land: 'rise', seed: 410, ground: 'earth', veg: 'scrub'});
    return shot(c, E, {from: [-7, 0.8, 9], to: [-3.4, 2.4, 9.4], at: [0, 2.4, -2], fov: 46, ap: 2, fade: 'flash'}, <>
      {mounted(c, E, 'rajhorse1', 'pratap__ridespear', 0, 0.6, 0.2, {rate: 0.04})}
      {troops(c, E, {side: 'raj', x: -4.6, z: -3, rows: 5, cols: 5, riders: 3, seed: 4100}, {side: 'raj', x: 4.6, z: -3, rows: 5, cols: 5, riders: 3, seed: 4101})}
      {[-8, -3, 3, 8].map(x => <K.Flag key={x} f={c.f} p={[x, E.h(x, -5), -5]} h={6} />)}</>); }],
  [289, c => { const E = field({sky: 'dawn', land: 'valley', seed: 622, ground: 'red', veg: 'scrub', clear: 26});
    return shot(c, E, {from: [-1.6, 2.4, -20], to: [1.2, 9.5, -17], at: [0, 2, 0], at2: [0, 0.4, 12], fov: 46, ap: 2, fade: 'flash'}, <>
      {mounted(c, E, 'rajhorse1', 'pratap__ride', -2.4, -11, 0.15, {rate: 0.04})}{mounted(c, E, 'rajhorse0', 'rajrider0', 2.6, -12.4, -0.1, {rate: 0.04, phase: 4})}{mounted(c, E, 'rajhorse2', 'rajrider2', -5.2, -12.6, 0.25, {rate: 0.04, phase: 8})}
      <H.Stockade p={[0, E.h(0, 15), 15]} w={16} f={c.f} seed={289} />
      {[[-6, 9], [-2, 10], [3, 9.4], [7, 10.4]].map(([x, z], i) => <K.Tent key={i} p={[x, E.h(x, z), z]} c2="#1f4a30" s={0.95} />)}
      {[-4, 0.5, 5].map((x, i) => <K.Flag key={x} f={c.f + i * 13} kind="mughal" p={[x, E.h(x, 12), 12]} h={5} s={1.2} />)}
      <K.Fire p={[0.6, E.h(0.6, 6), 6]} f={c.f} light={16} /><K.SmokeColumn p={[0.6, E.h(0.6, 6) + 1, 6]} f={c.f} rise={6} size={0.8} opacity={0.5} />
      {troops(c, E, {side: 'mug', x: 0, z: 4, rows: 2, cols: 7, ry: Math.PI, seed: 2890})}</>); }],
  [290, c => { const E = pass(c, 411, 'overcast');
    const bolt = Math.floor(c.d * 0.3);
    return shot(c, E, {from: [mid(411, -13) + 3.6, 3.4, -13], to: [mid(411, -8) + 2.8, 2.6, -8], at: [mid(411, 6), 2.0, 6], fov: 48, ap: 2, shake: [bolt, 0.16], exp: c.f >= bolt && c.f < bolt + 5 ? 1.6 : 0.92}, <>
      <H.Stockade p={[mid(411, 8), E.h(mid(411, 8), 8), 8]} w={11} f={c.f} seed={411} />
      {c.f >= bolt && c.f < bolt + 7 && <Bolt p={[mid(411, 8) + 5.5, E.h(mid(411, 8) + 5.5, 8) + 3.6, 8]} seed={c.f} />}
      {ride(c, E, 'rajhorse1', 'pratap__ridesword', [mid(411, -8), -8], [mid(411, 3), 3], {rate: 0.75})}
      {[-1.8, 1.9].map((dx, i) => <React.Fragment key={i}>{ride(c, E, `rajhorse${i ? 2 : 0}`, `rajrider${i}`, [mid(411, -11) + dx, -11 - i], [mid(411, 0) + dx, 0 - i], {rate: 0.75, phase: i * 4})}</React.Fragment>)}
      {troops(c, E, {side: 'raj', x: mid(411, -16), z: -16, rows: 4, cols: 6, speed: 0.11, seed: 4110})}
      <K.DustClouds f={c.f} sources={[[mid(411, -6), 0, -6], [mid(411, -2), 0, -2]]} per={10} size={1.9} opacity={0.42} /></>); }],
  [291, c => { const E = pass(c, 412, 'smoke');
    const x = mid(412, 0);
    return shot(c, E, {from: [x + 1.9, 1.2, 3.6], to: [x + 1.2, 1.6, 2.9], at: [x, 1.55, 0], fov: 40, ap: 6}, <>
      {man(c, E, 'sultan__point', x, 0, 0.2)}{man(c, E, 'mughal__stand', x - 1.6, -1.6, 0.4)}{man(c, E, 'mughal2__stand', x + 1.7, -1.8, -0.4)}
      <H.Stockade p={[mid(412, -7), E.h(mid(412, -7), -7), -7]} w={11} f={c.f} seed={412} /><K.Flag f={c.f} kind="mughal" p={[x - 2.3, E.h(x - 2.3, -0.8), -0.8]} h={4} /></>); }],
  [292, c => { const E = diwerField(c);
    return shot(c, E, {from: [-5.4, 1.0, -1.0], to: [-4.4, 1.4, 3.6], at: [0, 1.9, -2], at2: [0, 1.9, 4], fov: 46, ap: 3, lin: true, shake: [3, 0.06]}, <>
      {ride(c, E, 'rajhorse2', 'amar__ridespear', [0, -5], [0, 4], {rate: 0.8})}
      {man(c, E, 'sultan__guard', 0.3, 10, PI)}
      {troops(c, E, {side: 'mug', x: -5, z: 11, rows: 3, cols: 5, seed: 4200}, {side: 'mug', x: 5.5, z: 11, rows: 3, cols: 5, seed: 4201}, {side: 'raj', x: 0, z: -9, rows: 3, cols: 8, speed: 0.06, seed: 4202})}
      <K.DustClouds f={c.f} sources={[[0, 0, -3], [0, 0, 1]]} per={9} size={1.6} opacity={0.42} /></>); }],
  [292.5, c => { const E = diwerField(c);
    const hit = Math.floor(c.d * 0.36), T = c.f - hit, y = E.h(0, 0);
    const k = clamp(c.f / hit);
    return shot(c, E, {from: [4.6, 1.5, 1.6], to: [3.8, 1.2, 2.2], at: [0, 1.5, -0.2], at2: [0, 0.9, 0.3], fov: 42, ap: 5, shake: [hit, 0.12]}, <>
      {mounted(c, E, 'rajhorse2', 'amar__ridespear', 0, -3.4 + k * 1.2 + clamp((c.f - hit) / 60) * 0.6, 0, {rate: c.f < hit ? 0.6 : 0.06})}
      {c.f < hit ? man(c, E, 'sultan__guard', 0, 0.4, PI) : H.topple(c, E, 'sultan__guard', 0, 0.4, PI, hit)}
      {c.f < hit + 3 && <K.FlySpear at={K.V(0, y + 1.5, lerp(-1.4, 0.35, k))} dir={K.V(0, -0.08, 1)} />}
      <K.Burst t={T / 30} at={[0, y + 1.4, 0.3]} n={12} size={0.55} color={[3.6, 2.2, 1.0]} seed={420} />
      <K.Spray t={T / 30} a={[0, y + 1.45, 0.45]} b={[0, y + 1.2, 0.5]} ground={y} n={300} speed={2.0} up={2.2} seed={421} />
      <K.Pool x={0} y={y} z={1.3} r={clamp((T - 16) / 50) * 0.75} seed={422} />
      {troops(c, E, {side: 'mug', x: -1, z: 7, rows: 3, cols: 9, seed: 4210})}</>); }],
  [293, c => { const E = diwerField(c);
    return shot(c, E, {from: [-6, 2.6, -8], to: [-4.4, 3.4, -5], at: [0, 1.2, 6], at2: [0, 1.2, 14], fov: 46, ap: 3}, <>
      {troops(c, E, {side: 'mug', x: -2.5, z: 4, rows: 5, cols: 5, ry: -0.35, speed: 0.085, seed: 4220}, {side: 'mug', x: 3, z: 5, rows: 5, cols: 5, ry: 0.4, speed: 0.085, riders: 4, seed: 4221})}
      {troops(c, E, {side: 'raj', x: 0, z: -2, rows: 3, cols: 9, speed: 0.05, seed: 4222})}
      <K.Flag f={c.f} kind="mughal" p={[0.6, E.h(0.6, 3), 3]} h={4} fallen={seg(c.u, 0.1, 0.7)} />
      <K.DustClouds f={c.f} sources={[[-3, 0, 8], [3, 0, 10]]} per={10} size={2.2} opacity={0.48} /></>); }],
  [294, c => { const E = diwerField(c);
    const bow = Math.floor(c.d * 0.45);
    return shot(c, E, {from: [3.4, 1.0, 4.6], to: [2.2, 1.6, 4.2], at: [-0.2, 0.9, -0.6], fov: 46, ap: 4}, <>
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const x = -3.4 + (i % 4) * 2.1 + Math.floor(i / 4) * 0.9, z = -0.2 - Math.floor(i / 4) * 1.9; return <React.Fragment key={i}>{man(c, E, c.f < bow + i * 4 ? (i % 2 ? 'mughal__stand' : 'mughal2__stand') : (i % 2 ? 'mughal__kneel' : 'mughal2__kneel'), x, z, 0.15)}{c.f >= bow + i * 4 && <group position={[x + 0.3, E.h(x, z) + 0.04, z + 0.8]} rotation={[PI / 2, 0, i]}><K.Sword p={[0, 0, 0]} /></group>}</React.Fragment>; })}
      {mounted(c, E, 'rajhorse1', 'pratap__ride', 0.6, 3.0 - 0.2, PI + 0.1, {rate: 0.04, s: 0.96})}</>); }],
  [294.55, c => { const E = diwerField(c);
    return shot(c, E, {from: [-3, 9, -9], to: [3, 20, -18], at: [0, 0, 8], fov: 48, ap: 0}, <>
      {[-14, -4.6, 4.6, 14].map((x, i) => [2, 11, 20].map((z, j) => <React.Fragment key={`${i}${j}`}>{Array.from({length: 24}).map((_, k) => { const px = x - 3.2 + (k % 6) * 1.28, pz = z + Math.floor(k / 6) * 1.7; return <React.Fragment key={k}>{man(c, E, k % 2 ? 'mughal__kneel' : 'mughal2__kneel', px, pz, PI, {idle: 0.3})}</React.Fragment>; })}</React.Fragment>))}
      {troops(c, E, {side: 'raj', x: 0, z: -4, rows: 2, cols: 22, seed: 4230, riders: 5})}{[-12, 0, 12].map(x => <K.Flag key={x} f={c.f} p={[x, E.h(x, -2), -2]} h={5} />)}</>); }],
  [295, c => { const E = field({sky: 'gold', land: 'rise', seed: 421, ground: 'ochre', veg: 'sparse'});
    return shot(c, E, {from: [-2.6, 0.6, 5.4], to: [1.6, 1.0, 5.8], at: [0, 2.6, 0], fov: 44, ap: 3}, <>
      {mounted(c, E, 'rajhorse1', 'pratap__ridesword', 0, 0, -0.35, {rate: 0.04})}
      {[[-2.4, -1.2], [2.6, -0.8], [-3.8, -3], [3.8, -3.2]].map(([x, z], i) => <React.Fragment key={i}>{man(c, E, ['sipahi__raise', 'punja__raise', 'netsi__raise', 'sipahi2__raise'][i], x, z, 0.1)}</React.Fragment>)}
      <K.Flag f={c.f} p={[1.6, E.h(1.6, -2), -2]} h={5.4} s={1.4} /></>); }],
  [296, c => { const E = field({sky: 'morning', land: 'valley', seed: 422, ground: 'turmeric', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [8.6, 2.0, 2], to: [8.0, 2.4, 7], at: [0, 1.4, 0], at2: [0, 1.4, 5], fov: 44, ap: 3, lin: true}, <>
      {ride(c, E, 'rajhorse1', 'pratap__ride', [0, 0], [0, 7], {rate: 0.55})}
      {troops(c, E, {side: 'raj', x: 0, z: -3, rows: 7, cols: 4, speed: 0.075, riders: 3, seed: 4240})}
      <K.DustClouds f={c.f} sources={[[0, 0, -3], [0, 0, 2]]} per={9} size={1.6} opacity={0.4} /></>); }],
  [297, c => { const E = field({sky: 'dusk', land: 'hills', seed: 423, ground: 'earth', veg: 'scrub', clear: 8});
    return shot(c, E, {from: [-11, 5.6, -9], to: [-4, 6.0, -12], at: [0, 2.0, 10], fov: 46, ap: 1}, <>
      <H.Stockade p={[-6, E.h(-6, 5), 5]} w={9} ry={0.3} f={c.f} burn seed={423} /><H.Stockade p={[7, E.h(7, 12), 12]} w={9} ry={-0.4} f={c.f} burn seed={424} /><H.Stockade p={[-3, E.h(-3, 24), 24]} w={9} f={c.f} burn seed={425} />
      {troops(c, E, {side: 'raj', x: -5, z: -1, rows: 3, cols: 7, speed: 0.04, riders: 3, seed: 4250}, {side: 'raj', x: 6, z: 4, rows: 3, cols: 6, speed: 0.04, seed: 4251})}</>); }],
  [298, c => { const E = field({sky: 'morning', land: 'hills', seed: 426, ground: 'ochre', veg: 'scrub', clear: 8});
    return shot(c, E, {from: [-16, 3.0, -30], to: [-11, 4.2, -26], at: [-2, 11, 8], fov: 46, ap: 1}, <>
      <H.Mound p={[0, -2, 14]} s={[30, 12, 16]} c="#8a5e36" /><K.Fort p={[0, E.h(0, 10) + 6, 10]} w={40} h={5} tower seed={426} base={false} />
      <K.Flag f={c.f} p={[-5, E.h(0, 10) + 11, 6.4]} h={2.6 + seg(c.u, 0, 0.8) * 3.4} s={2.2} /></>); }],
  [298.34, c => { const E = field({sky: 'gold', land: 'valley', seed: 427, ground: 'earth', veg: 'forest', clear: 10});
    return shot(c, E, {from: [3.6, 1.6, 6.8], to: [2.4, 2.2, 5.8], at: [0, 2.0, -2], fov: 44, ap: 3}, <>
      <K.House p={[-4, 0, -5]} seed={427} ry={0.35} /><K.House p={[4.2, 0, -6]} seed={428} c="#c8905c" ry={-0.35} /><K.Temple p={[0, 0, -12]} />
      <K.Flag f={c.f} p={[0, E.h(0, -2), -2]} h={2 + seg(c.u, 0, 0.75) * 3} s={1.5} />{man(c, E, 'punja__raise', 1.4, -1.2, -0.2)}{man(c, E, 'gaon__namaste', -1.5, -1.0, 0.3)}{man(c, E, 'bachcha2__raise', -0.8, 0.2, 0.2)}</>); }],
  [298.67, c => { const E = field({sky: 'morning', land: 'lake', seed: 429, ground: 'sand', veg: 'scrub', f: c.f, clear: 10});
    return shot(c, E, {from: [-6.4, 3.0, 7.4], to: [-4.2, 3.6, 7.0], at: [0, 2.6, -3], fov: 46, ap: 2}, <>
      <K.Fort p={[0, 0, -12]} w={36} h={5} c="#e8dcc0" seed={429} base={false} />{[-6, 0, 6].map((x, i) => <K.Flag key={x} f={c.f} p={[x, E.h(x, -9) + 5, -10]} h={2.6 + seg(c.u, i * 0.15, i * 0.15 + 0.5) * 1.6} s={1.5} />)}
      {mounted(c, E, 'rajhorse1', 'pratap__ride', 0.6, 0, -0.5, {rate: 0.04})}</>); }],
  [299, c => { const E = field({sky: 'smoke', land: 'flat', seed: 430, ground: 'red', veg: 'none', clear: 12});
    return shot(c, E, {from: [2.6, 0.5, 6.2], to: [1.8, 1.0, 5.0], at: [0, 2.3, 0], fov: 44, ap: 4, fade: 'dip'}, <>
      {mounted(c, E, 'horse_bahlol', 'bahlol', 0, 0, 0.2, {rate: 0.05})}
      <K.DustClouds f={c.f} sources={[[-2, 0, -2], [2, 0, -2]]} per={10} size={2} opacity={0.5} /></>); }],
  [300, c => { const E = field({sky: 'smoke', land: 'flat', seed: 431, ground: 'red', veg: 'none', clear: 16});
    return shot(c, E, {from: [-6.4, 3.0, 5.4], to: [-4.8, 2.4, 6.0], at: [0, 1.4, 0], fov: 44, ap: 3}, <>
      {mounted(c, E, 'horse_bahlol', 'bahlol', 0, -1.4 + c.u * 2.6, 0.1, {rate: 0.18})}
      {[[-2.2, 0.4, 0.8], [1.9, -0.6, -1.2], [-1.4, 2.8, 2.4], [2.6, 2.0, -0.6], [-3.4, -1.8, 1.8]].map(([x, z, ry], i) => <React.Fragment key={i}>{H.lying(c, E, i % 2 ? 'sipahi__stand' : 'sipahi2__stand', x, z, ry)}</React.Fragment>)}
      <K.Flag f={c.f} kind="mughal2" p={[-1.8, E.h(-1.8, -3), -3]} h={4.4} />{troops(c, E, {side: 'mug', x: 0, z: -8, rows: 3, cols: 9, ry: 0, seed: 4310})}</>); }],
  [301, c => { const E = diwerField(c);
    return shot(c, E, {from: [9.4, 1.3, 0], to: [7.6, 1.5, 0], at: [0, 1.9, 0], fov: 48, ap: 4}, <>
      {ride(c, E, 'horse_bahlol', 'bahlol', [0, -6.4], [0, -2.2], {rate: 0.55})}
      {ride(c, E, 'chetak_gallop', 'pratap__ridesword', [0, 6.4], [0, 2.2], {rate: 0.55})}
      {troops(c, E, {side: 'mug', x: -6, z: -8, rows: 3, cols: 7, ry: PI / 2, seed: 4320}, {side: 'raj', x: -6, z: 8, rows: 3, cols: 7, ry: PI / 2, seed: 4321})}
      <K.DustClouds f={c.f} sources={[[0, 0, -5], [0, 0, 5]]} per={8} size={1.4} opacity={0.4} /></>); }],
  [302, c => { const E = diwerField(c);
    const y = E.h(0, BZ), T = -c.d + c.f - 1;
    return shot(c, E, {from: [3.0, y + 1.5 - E.h(3, BZ + 7), BZ + 7.0], to: [2.4, y + 2.1 - E.h(2.4, BZ + 6), BZ + 6.0], at: [-0.3, 1.9, BZ - 1], fov: 40, ap: 6}, <>
      {cleave(c, E, Math.max(-HIT, T * (HIT / c.d)))}</>); }],
  [302.34, c => { const E = diwerField(c);
    const T = c.f - HIT;
    return shot(c, E, {from: [2.8, 2.2, BZ + 6.6], to: [2.1, 2.6, BZ + 5.8], at: [-0.1, 1.65, BZ], at2: [-0.1, 1.25, BZ], fov: 45, ap: 6, shake: [HIT, 0.16]}, <>
      {cleave(c, E, T)}</>); }],
  [302.68, c => { const E = diwerField(c);
    const T = 40 + c.f;
    return shot(c, E, {from: [1.8, 2.3, BZ + 5.6], to: [0.8, 3.1, BZ + 5.0], at: [0, 0.8, BZ], at2: [0, 0.15, BZ], fov: 52, ap: 5}, <>
      {cleave(c, E, T)}
      {T > 46 && <K.DustClouds f={T * 1.6} sources={[[-2.2, E.h(0, BZ) - 0.2, BZ], [2.2, E.h(0, BZ) - 0.2, BZ]]} per={5} size={0.95} opacity={0.34 * clamp((T - 46) / 6) * (1 - clamp((T - 64) / 24))} />}</>); }],
  [303, c => { const E = hall(c.f, 'mughal', 440, {w: 10});
    const t = Math.floor(c.d * 0.32), k = clamp((c.f - t) / 18);
    return shot(c, E, {from: [1.9, 1.1, -4.2], to: [1.1, 1.35, -4.8], at: [0, 1.5, -7.2], fov: 42, ap: 5, shake: [t, 0.08]}, <>
      <K.Throne p={[0, 0.3, -8]} dais={3} />{man(c, E, 'akbar__thronepoint', 0, -8.1, 0, {y: 0.3})}
      <group position={[-1.0 - k * 0.4, 1.0 - k * k * 0.92, -6.2]} rotation={[0, 0, k * 1.5]}><K.Goblet p={[0, 0, 0]} metal /></group><K.LowTable p={[-1.0, 0, -6.4]} w={0.6} d={0.5} />
      {man(c, E, 'harkara__kneel', 1.5, -5.8, 3.5)}{man(c, E, 'darbari__bow', -2.6, -7.2, 1.0)}</>); }],
  [304, c => { const E = hall(c.f, 'marble', 441, {w: 10, depth: 11});
    return shot(c, E, {from: [-2.8, 1.8, -2.6], to: [-1.6, 1.55, -3.6], at: [0.2, 1.3, -6.6], fov: 42, ap: 4}, <>
      <K.Gaddi p={[1.0, 0, -7.4]} />{man(c, E, 'akbar__point', 0.7, -6.6, -1.3)}{man(c, E, 'jagannath__bow', -0.8, -6.3, 1.5)}{man(c, E, 'todar__stand', 2.4, -7.6, -0.6)}</>); }],
  [304.55, c => { const E = field({sky: 'hot', land: 'dunes', seed: 442, ground: 'sand', veg: 'sparse'});
    return shot(c, E, {from: [-5, 1.0, 9], to: [-4, 1.8, 11], at: [0, 1.6, 0], at2: [0, 1.6, 5], fov: 44, ap: 3}, <>
      {ride(c, E, 'mughorse0', 'jagannath__ride', [0, -4], [0, 6], {rate: 0.55})}
      {troops(c, E, {side: 'mug', x: 0, z: -8, rows: 6, cols: 5, ry: 0, speed: 0.07, riders: 2, seed: 4420})}<K.Flag f={c.f} kind="mughal2" p={[3, E.h(3, -2), -2]} h={4} />
      <K.DustClouds f={c.f} sources={[[0, 0, -6], [0, 0, 0]]} per={10} size={2.2} opacity={0.45} color="#d8b888" /></>); }],
  [305, c => { const E = field({sky: 'hot', land: 'hills', seed: 443, ground: 'ochre', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [2.6, 1.6, 5.2], to: [1.2, 1.8, 4.6], at: [0, 1.8, 0], fov: 44, ap: 4, tint: [1.08, 1.0, 0.88]}, <>
      {mounted(c, E, 'mughorse0', 'jagannath__ride', 0, 0, Math.sin(c.u * 5) * 1.0, {rate: 0.12})}
      {man(c, E, 'mughal__think', -2.4, -1.2, -1.2)}{man(c, E, 'mughal2__point', 2.4, -1.0, 1.9)}{man(c, E, 'punja__crouch', -5.4, -9, 0.6)}</>); }],
  [305.5, c => { const E = field({sky: 'dusk', land: 'hills', seed: 444, ground: 'earth', veg: 'forest', clear: 9});
    return shot(c, E, {from: [-6.6, 2.6, -2], to: [-5.4, 2.4, -3.4], at: [0, 1.2, 4], at2: [0, 1.2, 8], fov: 44, ap: 3}, <>
      {ride(c, E, 'mughorse0', 'jagannath__ride', [0, 3], [0, 12], {rate: 0.2})}
      {walk(c, E, 'mughal__walk', [-1.2, 1], [-1.2, 8], {stride: 0.8})}{walk(c, E, 'mughal2__walk', [1.2, 0], [1.2, 7], {stride: 0.8})}
      <group position={[3.2, 0, 1.0]}>{mounted(c, E, 'rajhorse1', 'pratap__ride', 0, 0, -0.5, {rate: 0.03})}</group></>); }],
  [306, c => { const E = field({sky: 'dusk', land: 'flat', seed: 445, ground: 'sand', veg: 'none', clear: 8});
    return shot(c, E, {from: [1.6, 1.4, -4.6], to: [1.0, 2.0, -5.6], at: [0, 1.8, 12], fov: 42, ap: 4}, <>
      <K.Flag f={c.f} kind="mughal" p={[-0.6, E.h(-0.6, 4 + c.u * 9), 4 + c.u * 9]} h={3.8} />
      {troops(c, E, {side: 'mug', x: 0, z: 6, rows: 5, cols: 6, ry: 0, speed: 0.04, riders: 4, seed: 4450})}
      {man(c, E, 'sipahi__guard', 2.4, 0.2, 0.1)}</>); }],
  [307, c => { const E = field({sky: 'gold', land: 'rise', seed: 446, ground: 'ochre', veg: 'sparse'});
    return shot(c, E, {from: [-2.4, 1.0, 5.6], to: [-0.8, 1.4, 4.6], at: [0.4, 1.5, 0], fov: 42, ap: 4}, <>
      <H.Cage p={[-1.3, E.h(-1.3, -0.6), -0.6]} open={seg(c.u, 0.05, 0.5)} />
      {walk(c, E, 'pratapraj__walk', [0.2, -0.6], [1.3, 1.1], {t0: 0.2, t1: 0.75, still: 'pratapraj__stand', face: 0.1, stride: 1.0})}
      <K.Flag f={c.f} p={[3.0, E.h(3, -1.6), -1.6]} h={4.2} /></>); }],
  [308, c => { const E = field({sky: 'overcast', land: 'valley', seed: 623, ground: 'ash', veg: 'none', clear: 10, fog: [70, 300]});
    const z = c.u * 7;
    return shot(c, E, {from: [-4.6, 2.0, -10], to: [-2.6, 5.4, -13], at: [0, 3.4, 8], at2: [0, 6, 22], fov: 48, ap: 1}, <>
      {[[-48, 110, 30, 30], [-23, 96, 22, 25], [0, 124, 40, 46], [20, 98, 19, 22], [44, 106, 28, 32], [-9, 86, 14, 13], [31, 84, 15, 15]].map(([x, pz, w, h], i) => <Peak key={i} p={[x, -2, pz]} w={w} h={h} seed={i * 37 + 5} />)}
      {tusker(c, E, 0, z, 0, {howdah: 'akbar__sit', rate: 0.28})}
      {troops(c, E, {side: 'mug', x: -5, z: 2, rows: 8, cols: 3, ry: 0, speed: 0.04, riders: 4, seed: 6230}, {side: 'mug', x: 5, z: 4, rows: 8, cols: 3, ry: 0, speed: 0.04, riders: 3, seed: 6231}, {side: 'mug', x: 0, z: -4, rows: 3, cols: 3, ry: 0, speed: 0.04, seed: 6232})}
      <K.Flag f={c.f} kind="mughal" p={[-2.2, E.h(-2.2, z + 2), z + 2]} h={5.6} s={1.3} />
      {Array.from({length: 260}).map((_, i) => <K.Ball key={i} p={[(rnd(i) - 0.5) * 30, ((rnd(i + 1) * 14 - c.f * 0.045) % 14 + 14) % 14, -10 + rnd(i + 2) * 34]} s={0.035} c="#f4f6fa" />)}</>); }],
  [309, c => { const E = field({sky: 'gold', land: 'valley', seed: 447, ground: 'earth', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [2.8, 1.3, 4.6], to: [1.8, 1.8, 4.0], at: [0, 2.0, 0], fov: 44, ap: 4}, <>
      {mounted(c, E, 'rajhorse1', 'pratap__ridesword', 0, 0, 0.3, {rate: 0.05})}{man(c, E, 'amar__stand', -1.8, -0.4, 0.6)}
      {troops(c, E, {side: 'raj', x: 0, z: -5, rows: 4, cols: 9, speed: 0.025, riders: 4, seed: 4470})}</>); }],
  [310, c => { const E = field({sky: 'gold', land: 'flat', seed: 624, ground: 'ochre', veg: 'scrub', clear: 34});
    const posts: [number, number, number][] = [[6, 2, 0.08], [7.5, 17, 0.36], [6.5, 33, 0.62]];
    return shot(c, E, {from: [-11, 5.6, -11], to: [-8, 8.5, -3], at: [3, 2.6, 6], at2: [4, 2.6, 22], fov: 48, ap: 1}, <>
      {posts.map(([x, z, t], i) => { const down = seg(c.u, t, t + 0.12), up = seg(c.u, t + 0.1, t + 0.26); return <group key={i} position={[x, E.h(x, z), z]}>
        <K.Cyl p={[0, 2.2, 0]} r={1.7} r2={2.1} h={4.4} c={['#b4885a', '#a87c50', '#bc9264'][i]} seg={10 + i * 3} />
        {Array.from({length: 9}).map((_, q) => <K.Box key={q} p={[Math.cos(q / 9 * 6.283) * 1.6, 4.65, Math.sin(q / 9 * 6.283) * 1.6]} s={[0.45, 0.6, 0.45]} c="#c29868" />)}
        <K.Box p={[-1.95, 0.9, 0]} s={[0.2, 1.8, 1.0]} c="#4a2a14" />
        {down < 1 && <K.Flag f={c.f} kind="mughal" p={[0, 4.4 - down * 3.6, 0]} h={3} s={1.3} fallen={down} />}
        {up > 0 && <K.Flag f={c.f} p={[0, 4.4, 0]} h={1 + 3 * up} s={1.6} />}
        {up > 0.3 && <>{man(c, {...E, h: () => 0}, 'sipahi__raise', -3, -0.8, -1.2)}{man(c, {...E, h: () => 0}, 'gaon__raise', -3.2, 1.0, -1.7)}</>}
      </group>; })}
      {[0, 1, 2, 3, 4].map(i => { const x = (i % 2) * 1.6 - 0.8, z = -8 - i * 1.9 + c.u * 34; return <React.Fragment key={i}>{mounted(c, E, i ? `rajhorse${i % 3}` : 'chetak_gallop', i ? `rajrider${i % 3}` : 'pratap__ridesword', x, z, 0, {rate: 0.6, phase: i * 3})}</React.Fragment>; })}
      <K.DustClouds f={c.f} sources={[[0, 0, -10 + c.u * 34], [0, 0, -15 + c.u * 34]]} per={8} size={1.7} opacity={0.4} /></>); }],
  [310.55, c => { const E = field({sky: 'morning', land: 'valley', seed: 448, ground: 'green', veg: 'forest', clear: 14});
    return shot(c, E, {from: [-13, 8, 12], to: [-7, 6, 11], at: [0, 1.4, -5], fov: 46, ap: 2}, <>
      <K.Fort p={[0, 0, -14]} w={24} h={4.4} seed={448} base={false} />{[[-6, -2, 0.6], [5.6, -3, -0.6], [-3, -8, 0.2], [3.4, -9, -0.3], [-8.4, -7, 0.9]].map(([x, z, ry], i) => <K.House key={i} p={[x, 0, z]} seed={448 + i} ry={ry} c={i % 2 ? '#c8905c' : '#d8b078'} />)}
      <K.Flag f={c.f} p={[0, E.h(0, 0), 0]} h={6} s={1.8} />{H.ring(c, E, ['gaon__namaste', 'pratapraj__stand', 'kisan__raise', 'dasi__namaste', 'sipahi__stand', 'vyapari__raise'], 0, 1.6, 2.6, 8)}</>); }],
  [311, c => { const E = field({sky: 'night', land: 'flat', seed: 449, ground: 'earth', veg: 'scrub', clear: 9});
    return shot(c, E, {from: [1.4, 1.6, 2.2], to: [0.8, 1.7, 1.7], at: [-0.1, 1.55, 0], fov: 38, ap: 8}, <>
      {man(c, E, 'pratapraj__think', 0, 0, 0.3)}{man(c, E, 'amar__stand', -1.4, -1.0, 0.9)}
      <K.Fire p={[1.3, E.h(1.3, -0.4), -0.4]} f={c.f} s={0.9} light={26} seed={449} /><H.Rack p={[-2.4, 0, -3]} ry={0.4} /></>); }],
  [312, c => { const E = field({sky: 'dawn', land: 'flat', seed: 450, ground: 'sand', veg: 'sparse', clear: 12});
    return shot(c, E, {from: [4.8, 1.2, -9], to: [4.0, 2.0, -3], at: [0, 1.7, -2], at2: [0, 1.7, 8], fov: 46, ap: 3, lin: true}, <>
      {ride(c, E, 'rajhorse0', 'amar__ridesword', [0, -5], [0, 6], {rate: 0.75})}
      {troops(c, E, {side: 'raj', x: 0, z: -9, rows: 4, cols: 5, speed: 0.1, riders: 2, seed: 4500})}
      <K.Gate p={[0, 0, 20]} open={0.2} /><K.House p={[-6, 0, 22]} seed={450} /><K.House p={[6.4, 0, 23]} seed={451} c="#c8905c" />
      <K.DustClouds f={c.f} sources={[[0, 0, -7], [0, 0, -1]]} per={10} size={1.8} opacity={0.45} /></>); }],
  [312.52, c => { const E = field({sky: 'smoke', land: 'flat', seed: 452, ground: 'sand', veg: 'none', clear: 14});
    const t = Math.floor(c.d * 0.3);
    return shot(c, E, {from: [-5.4, 2.4, 4.4], to: [-3.6, 2.0, 5.2], at: [0, 1.4, 0], fov: 46, ap: 3, shake: [t, 0.08]}, <>
      {mounted(c, E, 'rajhorse0', 'amar__ridesword', 0, -0.4, 0.1, {rate: 0.3})}
      <K.Falling c={c} env={E} list={Array.from({length: 7}).map((_, i) => ({side: 'mug' as const, x: -2.2 + i * 0.75, z: 1.2 + (i % 2) * 1.3, ry: PI + (i - 3) * 0.15, hit: t + i * 7, seed: 4520 + i, move: 0.006}))} />
      {troops(c, E, {side: 'raj', x: 0, z: -5, rows: 3, cols: 7, speed: 0.04, seed: 4521}, {side: 'mug', x: 0, z: 7, rows: 3, cols: 8, seed: 4522})}
      <K.Gate p={[0, 0, 12]} open={0.6} /><K.DustClouds f={c.f} sources={[[0, 0, 1]]} per={9} size={1.6} opacity={0.4} /></>); }],
  [313, c => { const E = field({sky: 'gold', land: 'valley', seed: 453, ground: 'ochre', veg: 'scrub', clear: 9});
    const z = -2 + c.u * 4.4;
    return shot(c, E, {from: [-4.6, 2.2, 6.4], to: [-3.4, 1.9, 7.0], at: [0, 1.2, 0], at2: [0, 1.2, 2.4], fov: 44, ap: 4}, <>
      {mounted(c, E, 'rajhorse0', 'amar__ride', 1.9, z + 1.4, 0, {rate: 0.25})}
      <H.Cart p={[0, E.h(0, z), z]} load="coins" roll={c.f * 0.07} seed={453} /><K.Model a={c.a.rajhorse1} frame={c.f * 0.3} position={[0, E.h(0, z + 2.8), z + 2.8]} />
      <H.Cart p={[-0.4, E.h(-0.4, z - 4.2), z - 4.2]} load="coins" roll={c.f * 0.07} seed={454} /><K.Model a={c.a.rajhorse2} frame={c.f * 0.3 + 6} position={[-0.4, E.h(-0.4, z - 1.9), z - 1.9]} />
      {walk(c, E, 'sipahi__walk', [-1.7, -2], [-1.7, 2.4], {stride: 1.1})}</>); }],
];

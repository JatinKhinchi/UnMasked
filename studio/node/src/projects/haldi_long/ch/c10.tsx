// Chapter 10: Chetak's leap, the wound, the Tomars and the June sun (sentences 213-234)
import React from 'react';
import * as THREE from 'three';
import * as K from './kit';
import * as H from './h';
const {shot, man, walk, mounted, ride, troops, tusker, field, hall, table, faceTo, rnd, seg, clamp, lerp} = K;
const PI = Math.PI;

const arena = (c: K.C, seed: number, sky: 'gold' | 'hot' | 'dusk' | 'smoke' | 'overcast' | 'day' | 'dawn' = 'gold', clear = 16) =>
  field({sky, land: 'flat', seed, ground: 'earth', veg: 'sparse', clear});

// Man Singh's elephant and Chetak. kk: 0 = on the ground short of the elephant, 1 = forefeet planted on its head.
type Leap = {kk: number; rider?: string; riderFrame?: number; duck?: number; mahout?: boolean; eleFrame?: number; horseFrame?: number; howdah?: boolean};
// a plain function, not a component: model reads must happen while the shot is built, or they are never loaded
const duel = ({c, E, kk, rider = 'pratap_spear', riderFrame = 0, duck = 0, mahout = true, eleFrame, horseFrame, howdah = true}: {c: K.C; E: K.Env} & Leap) => {
  const y = E.h(0, 0), e = c.a.elephant, i = eleFrame ?? Math.floor(c.f * 0.15) % 12;
  const sad = e.saddle![i % e.saddle!.length][1], ms = c.a.mansingh.pelvis!, mh = c.a.mahout.pelvis!;
  const h = c.a.chetak_rear, hi = horseFrame ?? Math.floor(c.f * 0.25) % 10;
  const [, sy, sz, sp] = h.saddle![hi % h.saddle!.length], pel = c.a[rider].pelvis!;
  const cx = lerp(4.9, 1.38, kk), lift = 1.18 * kk + Math.sin(PI * clamp(kk)) * 0.45, pitch = lerp(-0.05, 0.27, kk);
  return (
    <>
      <group position={[0, y, 0]} rotation={[0, PI / 2, 0]} scale={0.85}>
        <K.Model a={e} frame={i} />
        {howdah && <group position={[0, sad + 0.27 - duck * 0.12, -0.32]} rotation={[duck * 0.45, 0, -duck * 0.5]}><K.Model a={c.a.mansingh} position={[0, -ms[1], -ms[2]]} /></group>}
        {mahout && <K.Model a={c.a.mahout} position={[0, sad + 0.08 - mh[1], 0.82 - mh[2]]} />}
      </group>
      <group position={[cx, y + lift, 0.15]} rotation={[0, -PI / 2, 0]}>
        <group position={[0, 0, -0.25]} rotation={[-pitch, 0, 0]}>
          <group position={[0, 0, 0.25]}>
            <K.Model a={h} frame={hi} />
            <group position={[0, sy - 0.02, sz]} rotation={[(sp * PI) / 360 + pitch + 0.16, 0, 0]}><K.Model a={c.a[rider]} frame={riderFrame} position={[0, -pel[1] + 0.09, -pel[2]]} /></group>
          </group>
        </group>
      </group>
    </>
  );
};
const behind = (c: K.C, E: K.Env, seed: number) => troops(c, E, {side: 'mug', x: -9, z: -10, rows: 4, cols: 7, ry: 0, seed}, {side: 'mug', x: 9, z: -11, rows: 4, cols: 7, ry: 0, riders: 4, seed: seed + 1});

export const c10: K.Cut[] = [
  [213, c => { const E = arena(c, 280);
    const z = 0;
    return shot(c, E, {from: [7.6, 0.6, 4.4], to: [5.4, 0.8, 5.0], at: [6.4, 1.8, 0], at2: [3.6, 2.0, 0], fov: 46, ap: 4, lin: true, shake: [4, 0.05]}, <>
      {ride(c, E, 'chetak_gallop', 'pratap__ridespear', [10, z], [3.6, z], {rate: 0.8})}
      {tusker(c, E, -0.4, 0, PI / 2, {howdah: 'mansingh__stand', key: 'm'})}{behind(c, E, 2800)}
      <K.DustClouds f={c.f} sources={[[7, 0, z], [9, 0, z]]} per={10} size={1.6} opacity={0.45} /></>); }],
  [213.36, c => { const E = arena(c, 281);
    return shot(c, E, {from: [2.8, 0.45, 7.6], to: [2.2, 0.65, 6.6], at: [2.2, 2.3, 0], at2: [1.4, 2.8, 0], fov: 48, ap: 3}, <>
      {duel({c, E, kk: seg(c.u, 0, 1) * 0.72})}{behind(c, E, 2810)}
      <K.DustClouds f={c.f} sources={[[4.6, 0, 0], [5.4, 0, 0.6]]} per={9} size={1.5} opacity={0.45} /></>); }],
  [213.68, c => { const E = arena(c, 282, 'dusk');
    const land = Math.floor(c.d * 0.34);
    return shot(c, E, {from: [-3.2, 1.3, 7.4], to: [-1.2, 2.2, 7.8], at: [0.9, 3.0, 0], fov: 46, ap: 3, shake: [land, 0.2]}, <>
      {duel({c, E, kk: lerp(0.72, 1, seg(c.f / land, 0, 1))})}{behind(c, E, 2820)}
      <K.Burst t={(c.f - land) / 30} at={[1.15, E.h(0, 0) + 2.5, 0.45]} n={14} color={[2.2, 1.7, 1.1]} size={0.9} seed={480} /></>); }],
  [214, c => { const E = arena(c, 283);
    const rel = Math.floor(c.d * 0.74);
    const hand = new THREE.Vector3(1.35, E.h(0, 0) + 4.05, 0.4), to = new THREE.Vector3(-0.15, E.h(0, 0) + 3.55, -0.05);
    const dir = to.clone().sub(hand);
    const p = hand.clone().lerp(to, clamp((c.f - rel) / (c.d - rel)) * 0.62);
    const thrown = c.f >= rel;
    return shot(c, E, {from: [3.8, 4.1, 3.2], to: [3.0, 4.0, 2.4], at: [1.05, 3.2, 0], fov: 50, ap: 6, shake: [rel, 0.08]}, <>
      {duel({c, E, kk: 1, rider: thrown ? 'pratap_throw' : 'pratap_spear', riderFrame: thrown ? 0 : c.f >= rel - 6 ? 1 : 0})}
      {thrown && <K.FlySpear at={p} dir={dir} />}{behind(c, E, 2830)}</>); }],
  [215, c => { const E = arena(c, 284, 'smoke');
    const hit = Math.floor(c.d * 0.3);
    const tip = new THREE.Vector3(0.1, E.h(0, 0) + 3.25, 0.05), from = new THREE.Vector3(3.4, E.h(0, 0) + 4.3, 0.6);
    const dir = tip.clone().sub(from).normalize(), pass = clamp((c.f - hit) / 6);
    const p = from.clone().lerp(tip, clamp(c.f / hit)).addScaledVector(dir, pass * 0.75);
    return shot(c, E, {from: [2.4, 3.6, 4.6], to: [1.8, 3.5, 4.0], at: [0.1, 3.2, 0], fov: 40, ap: 8, shake: [hit, 0.1]}, <>
      {duel({c, E, kk: 1, rider: 'pratap_throw', mahout: c.f < hit + 10, duck: seg(c.u, 0.3, 0.7) * 0.6, eleFrame: 0})}
      <K.FlySpear at={p} dir={dir} />
      <K.Spray t={(c.f - hit) / 30} a={[0.7, E.h(0, 0) + 3.45, 0.2]} b={[0.55, E.h(0, 0) + 3.2, 0.2]} ground={E.h(0.6, 0.4)} n={200} speed={1.5} up={1.5} seed={481} />
      <K.Burst t={(c.f - hit - 6) / 30} at={[tip.x - 0.4, tip.y - 0.1, tip.z]} n={20} size={0.8} color={[3.0, 2.0, 0.9]} seed={482} /></>); }],
  [216, c => { const E = arena(c, 285, 'smoke');
    const quiver = Math.sin(c.f * 2.2) * 0.06 * Math.exp(-c.f / 14);
    return shot(c, E, {from: [-2.6, 4.1, 3.0], to: [-1.8, 3.9, 2.5], at: [-0.35, 3.3, 0], fov: 38, ap: 9}, <>
      {duel({c, E, kk: 1, rider: 'pratap_throw', mahout: false, duck: 0.6 + seg(c.u, 0, 0.55) * 0.7, eleFrame: 2})}
      <K.FlySpear at={new THREE.Vector3(-0.75, E.h(0, 0) + 3.55, 0.05)} dir={new THREE.Vector3(-1, -0.28 + quiver, -0.12)} /></>); }],
  [217, c => { const E = arena(c, 286, 'hot', 30);
    const fall = Math.floor(c.d * 0.12);
    const k = clamp((c.f - fall) / 22);
    const run = seg(c.u, 0.2, 1) * 9;
    return shot(c, E, {from: [6.4, 3.4, 9], to: [5.4, 3.0, 11], at: [0, 2.0, 2], at2: [0, 2.0, 7], fov: 48, ap: 2, shake: [Math.floor(c.d * 0.4), 0.14]}, <>
      {tusker(c, E, 0, -1 + run, 0, {howdah: 'mansingh__crouch', mahout: null, rate: 0.75, rz: Math.sin(c.f * 0.25) * 0.05, key: 'm'})}
      <group position={[1.6 + k * 0.5, E.h(1.8, 0) + lerp(2.4, 0.2, k * k), -0.2]} rotation={[-k * 0.6, 0.6, -k * 2.1]}><K.Model a={c.a.mahout__stand} position={[0, -0.9, 0]} /></group>
      <K.Falling c={c} env={E} list={Array.from({length: 18}).map((_, i) => ({side: 'mug' as const, x: (i % 2 ? 1 : -1) * (0.7 + rnd(i + 286) * 1.8), z: 2 + i * 0.55, ry: (i % 2 ? -1 : 1) * 2.3, hit: Math.floor(c.d * (0.28 + i * 0.034)), seed: 2860 + i, move: 0}))} />
      {troops(c, E, {side: 'mug', x: -6, z: 8, rows: 4, cols: 4, ry: -0.9, speed: 0.06, seed: 2861}, {side: 'mug', x: 6.5, z: 5, rows: 4, cols: 4, ry: 0.9, speed: 0.06, seed: 2862})}
      <K.DustClouds f={c.f} sources={[[0, 0, -1 + run], [0.5, 0, run - 3]]} per={11} size={2.2} opacity={0.45} /></>); }],
  [218, c => { const E = arena(c, 287, 'hot', 30);
    const run = c.u * 12;
    return shot(c, E, {from: [-2.6, 2.6, -8], to: [-2.0, 3.0, -6], at: [0, 2.6, 5], at2: [2, 2.4, 14], fov: 42, ap: 4}, <>
      {tusker(c, E, 0.4 + Math.sin(c.u * 7) * 1.3, 3 + run, Math.sin(c.u * 7 + 1) * 0.3, {howdah: undefined, mahout: null, rate: 0.85, rz: Math.sin(c.f * 0.3) * 0.06, key: 'm'})}
      {mounted(c, E, 'chetak_stand', 'pratap__ride', -2.4, -2.4, 0.3, {rate: 0})}
      {troops(c, E, {side: 'mug', x: -8, z: 12, rows: 3, cols: 5, ry: -1.2, speed: 0.06, seed: 2870}, {side: 'mug', x: 8, z: 9, rows: 3, cols: 5, ry: 1.2, speed: 0.06, seed: 2871})}
      <K.DustClouds f={c.f} sources={[[0.4, 0, 3 + run], [0.4, 0, run]]} per={10} size={2.2} opacity={0.45} /></>); }],
  [218.56, c => { const E = arena(c, 288, 'dusk', 16);
    const turn = seg(c.u, 0.1, 0.55);
    const x = -seg(c.u, 0.5, 1) * 4.2;
    return shot(c, E, {from: [2.4, 1.6, 5.4], to: [1.6, 1.8, 5.8], at: [-0.2, 1.9, 0], at2: [-1.8, 1.8, 0], fov: 44, ap: 4}, <>
      {mounted(c, E, c.u < 0.55 ? 'chetak_stand' : 'chetak_walk', 'pratap__ride', x, 0, lerp(1.4, -PI / 2, turn), {rate: c.u < 0.55 ? 0 : 0.45})}
      {tusker(c, E, 9 + c.u * 5, -13, PI / 2, {howdah: undefined, mahout: null, rate: 0.8, key: 'm'})}
      {troops(c, E, {side: 'raj', x: -8, z: -5, rows: 3, cols: 5, ry: PI / 2, seed: 2880})}</>); }],
  [219, c => { const E = arena(c, 289, 'smoke', 60);
    return shot(c, E, {from: [-17, 14, -10], to: [-6, 16, -19], at: [0, 0, 3], fov: 46, ap: 0}, <>
      {tusker(c, E, 4 + c.u * 4, 8 + c.u * 3, 0.9, {howdah: undefined, mahout: null, rate: 0.6, key: 'm'})}
      {mounted(c, E, 'chetak_walk', 'pratap__ride', -3 - c.u * 2, -1, -PI / 2, {rate: 0.3})}
      {troops(c, E, {side: 'mug', x: 8, z: 14, rows: 5, cols: 9, ry: PI, riders: 4, seed: 2890}, {side: 'mug', x: -9, z: 12, rows: 5, cols: 8, seed: 2891}, {side: 'raj', x: -9, z: -6, rows: 4, cols: 8, riders: 3, seed: 2892}, {side: 'raj', x: 7, z: -8, rows: 3, cols: 8, seed: 2893})}
      <K.DustClouds f={c.f} sources={[[4, 0, 8], [-4, 0, 3], [8, 0, 12], [-10, 0, 6]]} per={7} size={2.6} opacity={0.4} /></>); }],
  [220, c => { const E = arena(c, 290, 'overcast');
    const creep = c.u * 0.24;
    return shot(c, E, {from: [-0.9, 3.9, 2.7], to: [-0.35, 3.7, 2.1], at: [-0.35, 3.35, 0], fov: 34, ap: 11, tint: [1.1, 0.95, 0.78]}, <>
      {duel({c, E, kk: 1, rider: 'pratap_throw', mahout: false, duck: 1.05, eleFrame: 2, horseFrame: 3})}
      <K.FlySpear at={new THREE.Vector3(-0.2 - creep, E.h(0, 0) + 3.6 - creep * 0.45, 0.14)} dir={new THREE.Vector3(-1, -0.4, -0.05)} /></>); }],
  [220.54, c => { const E = arena(c, 291, 'overcast', 20);
    return shot(c, E, {from: [3.4, 1.4, -5.4], to: [2.4, 1.9, -4.2], at: [0, 1.6, 2], fov: 46, ap: 4, tint: [1.1, 0.95, 0.78], exp: 0.95}, <>
      <K.Flag f={c.f} kind="mughal" p={[-0.4, E.h(-0.4, 0), 0]} h={4.6} s={1.3} fallen={seg(c.u, 0.25, 0.85)} />
      {['mughal__sad', 'mughal2__guard', 'mughal__think'].map((n, i) => <React.Fragment key={i}>{man(c, E, n, -2.4 + i * 2.0, 1.2 + (i % 2), PI + (i - 1) * 0.3)}</React.Fragment>)}
      {troops(c, E, {side: 'mug', x: -1, z: 5, rows: 4, cols: 10, ry: 0, speed: 0.035, seed: 2910, start: 20})}
      {H.lying(c, E, 'mughal2__stand', 1.6, -0.6, 2.4)}</>); }],
  [221, c => { const E = arena(c, 292, 'hot');
    const swing = seg(c.u, 0.35, 0.62);
    const y = E.h(0, 0);
    const grip = new THREE.Vector3(-1.9, y + 1.5, 1.5);
    const dir = new THREE.Vector3(0.2, 0.95, -0.1).lerp(new THREE.Vector3(0.9, -0.3, -0.45), swing).normalize();
    return shot(c, E, {from: [2.6, 1.2, 6.4], to: [1.6, 1.3, 5.6], at: [-0.6, 1.7, 0.4], fov: 46, ap: 5, shake: [Math.floor(c.d * 0.62), 0.1]}, <>
      {tusker(c, E, -4.0, 0.9, PI / 2 + 0.15, {howdah: 'mansingh__crouch', mahout: null, rate: 0.3, key: 'm'})}
      <K.TrunkBlade at={grip} dir={dir} />
      {mounted(c, E, 'chetak_walk', 'pratap__ridesword', 1.0, 0.2, -PI / 2 + 0.35, {rate: 0.2})}
      <K.DustClouds f={c.f} sources={[[1, 0, 0]]} per={8} size={1.3} opacity={0.35} /></>); }],
  [222, c => { const E = arena(c, 293, 'hot');
    const hit = Math.floor(c.d * 0.36), T = c.f - hit, y = E.h(0, 0);
    const swing = seg(c.f, hit - 9, hit + 4);
    const grip = new THREE.Vector3(1.75, y + 0.72, 0.15);
    const dir = new THREE.Vector3(0.15, 0.98, -0.12).lerp(new THREE.Vector3(-0.82, -0.3, -0.42), swing).normalize();
    return shot(c, E, {from: [1.7, 0.95, 3.6], to: [1.2, 0.85, 3.0], at: [0.45, 0.7, 0], fov: 42, ap: 7, shake: [hit, 0.1]}, <>
      {mounted(c, E, T < 4 ? 'chetak_walk' : 'chetak_limp', 'pratap', 0, -0.1, -PI / 2, {rate: T < 4 ? 0.4 : 0.14})}
      {tusker(c, E, 3.9, -0.6, -PI / 2, {howdah: 'mansingh__crouch', mahout: null, rate: 0.1, key: 'm'})}
      <K.TrunkBlade at={grip} dir={dir} />
      <K.Trail pts={[[0.45, y + 1.9, 0.4], [0.35, y + 1.3, 0.3], [0.45, y + 0.7, 0.2], [0.8, y + 0.3, 0.2]]} head={(T + 5) / 8} fade={T < 2 ? 0.95 : 0.95 - (T - 2) / 9} width={0.2} />
      <K.Spray t={T / 30} a={[0.55, y + 0.62, 0.2]} b={[0.55, y + 0.45, 0.2]} ground={y} n={240} speed={1.5} up={2.0} size={0.6} seed={483} />
      <K.Pool x={0.6} y={y} z={0.25} r={clamp((T - 5) / 40) * 0.42} seed={484} /></>); }],
  [222.55, c => { const E = arena(c, 294, 'hot');
    const y = E.h(0, 0), lurch = Math.sin(PI * clamp(c.u * 2.4)) * 0.13;
    const x = 0.4 - c.u * 1.3;
    return shot(c, E, {from: [-4.6, 1.3, 4.6], to: [-3.8, 1.6, 4.2], at: [0, 1.2, 0], fov: 46, ap: 5}, <>
      <group position={[x, -lurch, 0]} rotation={[0, 0, -lurch * 0.6]}>{mounted(c, E, 'chetak_limp', 'pratap', 0, 0, -PI / 2, {rate: 0.22})}</group>
      {tusker(c, E, 5.4, -1.2, -PI / 2, {howdah: 'mansingh__crouch', mahout: null, rate: 0.06, key: 'm'})}
      <K.TrunkBlade at={new THREE.Vector3(3.2, y + 1.0, -0.3)} dir={new THREE.Vector3(-0.8, -0.45, 0.2).normalize()} />
      {[2, 9, 16, 23].map((s0, n) => <K.Spray key={s0} t={(c.f - s0) / 30} a={[x + 0.5 - n * 0.02, y + 0.55, 0.15]} b={[x + 0.5, y + 0.45, 0.15]} ground={E.h(x + 0.5, 0.15)} n={10} speed={0.25} up={0.2} size={0.9} seed={485 + n * 13} />)}
      <K.Pool x={1.1} y={E.h(1.1, 0.15)} z={0.15} r={0.35} seed={486} /></>); }],
  [223, c => { const E = arena(c, 295, 'dusk');
    return shot(c, E, {from: [3.6, 0.6, 4.2], to: [3.0, 1.1, 3.6], at: [0, 1.3, 0], at2: [0, 1.9, 0], fov: 46, ap: 5}, <>
      {mounted(c, E, 'chetak_stand', 'pratap__ridesword', 0, 0, 0.35 + Math.sin(c.u * 4) * 0.08, {rate: 0})}
      <K.Pool x={0.35} y={E.h(0.35, -0.6)} z={-0.6} r={0.34} seed={487} />
      {troops(c, E, {side: 'mug', x: 0, z: 9, rows: 3, cols: 10, seed: 2950})}
      <K.DustClouds f={c.f} sources={[[-2, 0, 2], [2.4, 0, -1]]} per={7} size={1.3} opacity={0.32} /></>); }],
  [223.52, c => { const E = arena(c, 296, 'smoke');
    const t = Math.floor(c.d * 0.4), T = c.f - t, y = E.h(0, 0);
    return shot(c, E, {from: [-4.0, 2.2, 2.6], to: [-3.2, 2.0, 3.4], at: [0, 1.8, 0.4], fov: 46, ap: 4, shake: [t, 0.09]}, <>
      {mounted(c, E, 'chetak_limp', 'pratap_strike', 0, 0, 0.1, {rate: 0.12})}
      <K.Falling c={c} env={E} list={[{side: 'mug', x: 0.5, z: 1.6, ry: PI + 0.3, hit: t, seed: 2960, move: 0.006}, {side: 'mug', x: -1.4, z: 1.9, ry: PI - 0.4, hit: t + 20, seed: 2961, move: 0.008}]} />
      <K.Trail pts={[[0.3, y + 3.2, 0.2], [0.75, y + 2.6, 1.0], [0.45, y + 1.5, 1.5]]} head={(T + 5) / 7} fade={T < 3 ? 1 : 1 - (T - 3) / 8} width={0.26} />
      <K.Spray t={T / 30} a={[0.4, y + 1.5, 1.4]} b={[0.4, y + 1.2, 1.5]} ground={y} n={160} seed={488} />
      {troops(c, E, {side: 'mug', x: 0, z: 8, rows: 3, cols: 9, seed: 2962})}</>); }],
  [224, c => { const E = arena(c, 297, 'smoke', 40);
    const a = lerp(2.35, 3.95, c.u);
    return shot(c, E, {from: [Math.sin(a) * 3.9, 2.7, Math.cos(a) * 3.9], to: [Math.sin(a) * 3.9, 2.7, Math.cos(a) * 3.9], at: [0, 1.6, 0], fov: 58, ap: 2, lin: true}, <>
      {mounted(c, E, 'chetak_stand', 'pratap__ridesword', 0, 0, c.u * 1.4, {rate: 0})}
      {H.ring(c, E, ['mughal__guard', 'mughal2__guard'], 0, 0, 7.6, 22, {close: 0.3})}{H.ring(c, E, ['mughal2__stand', 'mughal__slash0'], 0, 0, 10.4, 30, {close: 0.3})}</>); }],
  [225, c => { const E = arena(c, 298, 'smoke');
    const k = seg(c.u, 0, 0.6);
    return shot(c, E, {from: [-2.6, 1.3, 5.0], to: [-1.8, 1.6, 4.4], at: [0, 1.6, 0], fov: 46, ap: 5}, <>
      {mounted(c, E, 'chetak_stand', 'pratap__ride', 0.6, -2.2, 0.15, {rate: 0})}
      {walk(c, E, 'ramshah__walk', [-3.0, -0.6], [-0.1, 0.5], {t1: 0.6, still: 'ramshah__guard', face: 0})}
      <K.ShieldProp p={[lerp(-2.9, 0.0, k), E.h(0, 0.9) + 1.2, lerp(-0.2, 0.95, k)]} s={1.5} />
      <K.Arrows f={c.f} from={[2, 1.5, 22]} to={[0, 1.4, 1.2]} n={16} start={6} />
      {troops(c, E, {side: 'mug', x: 0, z: 10, rows: 3, cols: 9, speed: 0.02, seed: 2980})}</>); }],
  [226, c => { const E = arena(c, 299, 'dusk');
    const t = Math.floor(c.d * 0.42), y = E.h(0, 0);
    return shot(c, E, {from: [3.4, 1.1, 2.8], to: [2.8, 0.9, 2.4], at: [0, 0.9, 0], at2: [0, 0.4, -0.3], fov: 44, ap: 6, shake: [t, 0.08]}, <>
      {c.f < t ? man(c, E, `ramshah__slash${Math.floor(c.f / 9) % 3}`, 0, 0, 0.1, {idle: 0}) : H.topple(c, E, 'ramshah__guard', 0, 0, 0.1, t)}
      <K.Burst t={(c.f - t) / 30} at={[0.05, y + 1.35, 0.25]} n={10} size={0.45} color={[3.4, 2.0, 1.0]} seed={489} core={false} />
      <K.Spray t={(c.f - t) / 30} a={[0, y + 1.35, 0.2]} b={[0, y + 1.1, 0.2]} ground={y} n={140} speed={1.3} up={1.5} size={0.7} seed={490} />
      <K.Pool x={-0.1} y={E.h(-0.1, -0.8)} z={-0.8} r={clamp((c.f - t - 16) / 40) * 0.55} seed={491} />
      {man(c, E, 'mughal__slash2', 0.7, 1.4, PI + 0.4)}{man(c, E, 'mughal2__guard', -1.2, 1.7, PI - 0.5)}{mounted(c, E, 'chetak_walk', 'pratap__ride', -2.6, -3.2, 0.3, {rate: 0.06})}</>); }],
  [227, c => { const E = arena(c, 300, 'smoke', 20);
    const t = [0.3, 0.52, 0.74].map(k => Math.floor(c.d * k));
    return shot(c, E, {from: [-5.4, 1.8, 4.6], to: [2.6, 1.7, 5.2], at: [-1.6, 1.0, 0], at2: [1.4, 0.9, 0], fov: 44, ap: 3, lin: true}, <>
      {[1, 2, 3].map((n, i) => { const x = -2.6 + i * 2.6, z = -(i % 2) * 0.6; return <React.Fragment key={n}>{c.f < t[i] ? man(c, E, `tomar${n}__slash${Math.floor(c.f / 8 + i) % 3}`, x, z, 0.1, {idle: 0}) : H.topple(c, E, `tomar${n}__guard`, x, z, 0.1, t[i])}
        {man(c, E, i % 2 ? 'mughal2__slash1' : 'mughal__guard', x + 0.2, z + 1.5, PI)}
        <K.Spray t={(c.f - t[i]) / 30} a={[x, E.h(x, z) + 1.35, z + 0.2]} b={[x, E.h(x, z) + 1.1, z + 0.2]} ground={E.h(x, z)} n={90} speed={1.2} up={1.4} size={0.7} seed={492 + i} />
        <K.Pool x={x} y={E.h(x, z - 0.8)} z={z - 0.8} r={clamp((c.f - t[i] - 16) / 40) * 0.45} seed={495 + i} /></React.Fragment>; })}
      {troops(c, E, {side: 'mug', x: 0, z: 8, rows: 3, cols: 10, seed: 3000}, {side: 'raj', x: 0, z: -7, rows: 3, cols: 8, seed: 3001})}</>); }],
  [228, c => { const E = arena(c, 301, 'gold', 30);
    return shot(c, E, {from: [8, 3.4, -9], to: [6.6, 4.0, -5], at: [0, 1.4, 1], at2: [0, 1.4, 6], fov: 46, ap: 2}, <>
      {troops(c, E, {side: 'raj', x: -2, z: -2, rows: 6, cols: 9, speed: 0.035, riders: 5, seed: 3010}, {side: 'mug', x: -2, z: 9, rows: 5, cols: 9, ry: PI, speed: -0.028, seed: 3011})}
      {[-6, 3].map(x => <K.Flag key={x} f={c.f} p={[x, E.h(x, -4 + c.u * 4), -4 + c.u * 4]} h={4.4} />)}
      <K.DustClouds f={c.f} sources={[[-4, 0, 4], [1, 0, 5], [4, 0, 4]]} per={8} size={1.9} opacity={0.4} /></>); }],
  [229, c => { const E = arena(c, 302, 'dawn', 12);
    return shot(c, E, {from: [0, 1.5, 4.4], to: [0, 1.55, 3.2], at: [0, 1.4, 0], fov: 40, ap: 5}, <>
      {man(c, E, 'sipahi__guard', -0.85, 0, 1.35)}{man(c, E, 'mughal__guard', 0.85, 0, -1.35)}
      <K.Flag f={c.f} p={[-2.6, E.h(-2.6, -2), -2]} h={3.8} /><K.Flag f={c.f} kind="mughal" p={[2.6, E.h(2.6, -2), -2]} h={3.8} /></>); }],
  [230, c => { const E = field({sky: 'morning', land: 'flat', seed: 303, ground: 'ochre', veg: 'scrub', clear: 10});
    return shot(c, E, {from: [3.6, 1.7, 4.8], to: [2.2, 1.55, 3.8], at: [-0.2, 1.1, 0], fov: 42, ap: 4}, <>
      <K.House p={[-2.6, 0, -3.6]} seed={303} ry={0.25} /><K.Hut p={[3, 0, -5]} seed={304} /><K.Tree p={[-6, E.h(-6, -1), -1]} seed={305} />
      {man(c, E, 'gaon__namaste', -1.0, -0.6, 0.8)}{man(c, E, 'bachcha1__raise', -0.3, 0.1, 1.0)}{man(c, E, 'dasi__stand', -1.9, -1.2, 0.8)}{man(c, E, 'kisan__stand', -2.6, -0.2, 1.2)}
      {walk(c, E, 'sipahi__walk', [0.4, 0.2], [2.8, 0.8], {t0: 0.15, stride: 1.1})}<K.Pot p={[-3.4, E.h(-3.4, -1), -1]} /><H.Flock p={[5, E.h(5, -1), -1]} n={3} go={c.u * 2} cattle seed={303} /></>); }],
  [231, c => { const E = hall(c.f, 'night', 304, {w: 10, depth: 10});
    return shot(c, E, {from: [1.8, 1.0, -3.4], to: [1.0, 1.35, -4.2], at: [0, 1.3, -7], fov: 42, ap: 4}, <>
      <K.Throne p={[0, 0.3, -7.6]} dais={3} />{man(c, E, 'akbar__throne', 0, -7.7, 0, {y: 0.3})}
      <K.LowTable p={[0, 0, -5.4]} w={2.4} d={1.0} /><K.Scroll p={[0, 0.4, -5.4]} w={1.3} l={0.8} lines={0} seed={304} /><K.Coins p={[-0.95, 0.4, -5.3]} n={120} r={0.22} seed={305} />
      {[-0.4, -0.05, 0.35].map((x, i) => <group key={i} position={[x, 0.42, -5.4 + (i % 2) * 0.2]} visible={c.u > 0.2 + i * 0.2}><K.Cyl p={[0, 0.09, 0]} r={0.008} h={0.18} c="#5a3a20" /><K.Box p={[0.05, 0.15, 0]} s={[0.09, 0.06, 0.004]} c="#2e6a3c" /></group>)}
      <K.Lamp f={c.f} position={[1.8, 1.2, -5.8]} power={14} seed={304} /></>); }],
  [232, c => { const E = field({sky: 'hot', land: 'dunes', seed: 305, ground: 'sand', veg: 'none', clear: 10, exp: 1.14});
    return shot(c, E, {from: [1.4, 0.6, 4.6], to: [0.8, 0.8, 3.8], at: [0, 1.2, 0], at2: [0, 2.0, 0], fov: 46, ap: 6, tint: [1.12, 1.0, 0.82]}, <>
      {man(c, E, 'mughal__mourn', -0.9, 0.2, 0.5)}{man(c, E, 'mughal2__heart', 0.7, -0.4, -0.3, {rz: Math.sin(c.f * 0.06) * 0.05})}{H.lying(c, E, 'mughal2__stand', 1.9, 0.4, 1.8)}
      <K.Pot p={[0.2, E.h(0.2, 1.2) + 0.12, 1.2]} broken seed={305} /></>); }],
  [233, c => { const E = field({sky: 'hot', land: 'valley', seed: 306, ground: 'turmeric', veg: 'scrub', clear: 14, exp: 1.1});
    return shot(c, E, {from: [-6.4, 1.8, 2.0], to: [-5.0, 1.6, 3.4], at: [0, 1.2, 0.6], at2: [0.4, 1.2, 1.4], fov: 46, ap: 3, tint: [1.08, 1.0, 0.86]}, <>
      {['sipahi__stand', 'netsi__stand', 'sipahi2__guard', 'punja__stand'].map((n, i) => <React.Fragment key={n}>{man(c, E, n, -2.4 + i * 1.3, -1.6, 0.05)}</React.Fragment>)}
      {[['mughal__mourn', -2.0, 2.6], ['mughal2__crouch', -0.4, 3.2], ['mughal__heart', 1.2, 2.4], ['mughal2__sad', 2.6, 3.4]].map(([n, x, z], i) => <React.Fragment key={i}>{man(c, E, n as string, x as number, z as number, PI + (i - 2) * 0.2, {rz: Math.sin(c.f * 0.07 + i * 2) * 0.07})}</React.Fragment>)}
      {troops(c, E, {side: 'raj', x: 0, z: -4.4, rows: 3, cols: 9, seed: 3060})}</>); }],
  [234, c => { const E = field({sky: 'dusk', land: 'valley', seed: 307, ground: 'turmeric', veg: 'scrub', clear: 26});
    return shot(c, E, {from: [-10, 6, -3], to: [-9, 6.6, 1], at: [0, 1, 6], at2: [0, 1, 10], fov: 46, ap: 2}, <>
      {troops(c, E, {side: 'mug', x: 0, z: 6, rows: 5, cols: 9, ry: PI, speed: -0.035, riders: 4, seed: 3070}, {side: 'raj', x: 0, z: -2, rows: 4, cols: 9, speed: 0.022, seed: 3071})}
      <K.DustClouds f={c.f} sources={[[0, 0, 8], [-3, 0, 11], [3, 0, 10]]} per={8} size={1.8} opacity={0.38} /></>); }],
];

import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Post} from '../haldighati/post';
import {C, Cut, Loader, S, useLazy} from './core';
import {Captions} from './overlay';
import {SHOTS} from './ch';
import {DURATION, SENTS, WORDS} from './timing';

export const FPS = 30;
// A shot starts just before its first word: [sentence + fraction] snapped to the nearest word of that sentence.
export const TIMES: {from: number; key: number; make: Cut[1]}[] = (() => {
  const list = SHOTS.map(([key, make]) => {
    const sid = Math.floor(key + 1e-6), frac = key - sid;
    const s = SENTS[sid - 1];
    let t = s.t0;
    if (frac > 0.001) {
      const want = s.t0 + frac * (s.t1 - s.t0);
      const ws = WORDS.filter(w => w.sid === sid);
      t = ws.reduce((best, w) => (Math.abs(w.s - want) < Math.abs(best - want) ? w.s : best), ws[0].s);
    }
    const prevEnd = WORDS.filter(w => w.s < t - 1e-6).pop()?.e ?? 0;
    const lead = Math.min(0.2, Math.max(0.04, (t - prevEnd) / 2));
    return {from: Math.max(0, Math.round((t - lead) * FPS)), key, make};
  });
  list.sort((a, b) => a.from - b.from);
  if (list.length) list[0].from = 0;
  return list;
})();
export const TOTAL = Math.round(DURATION * FPS);

const Cam: React.FC<{s: S}> = ({s}) => {
  const camera = useThree(x => x.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.copy(s.pos); camera.fov = s.fov; camera.near = s.near ?? 0.1; camera.far = 900; camera.lookAt(s.look); camera.updateProjectionMatrix();
  });
  return null;
};

export const indexAt = (frame: number) => {
  let lo = 0, hi = TIMES.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (TIMES[m].from <= frame) lo = m; else hi = m - 1; }
  return lo;
};

export const HaldiLong: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const lazy = useLazy();
  const i = indexAt(frame);
  const cut = TIMES[i];
  const f = frame - cut.from;
  const d = Math.max(1, (i + 1 < TIMES.length ? TIMES[i + 1].from : TOTAL) - cut.from);
  const u = Math.min(1, f / d);
  const c: C = {a: lazy.a, f, d, u, t: u * u * (3 - 2 * u) * 0.55 + u * 0.45, s: frame / FPS};
  const s = cut.make(c);
  if (lazy.missing.size) return <AbsoluteFill style={{background: '#000'}}><Loader request={lazy.request} /></AbsoluteFill>;
  // entrance: a dip from black or a white-gold flash
  const veil = s.fade === 'dip' ? Math.max(0, 1 - f / 12) : s.fade === 'flash' ? Math.max(0, 1 - f / 7) : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {!s.flat && (
        <ThreeCanvas key={s.set} width={width} height={height} shadows={{type: THREE.PCFShadowMap}} gl={{antialias: false}} dpr={1}>
          <Cam s={s} />
          {s.scene}
          <Post w={width} h={height} focus={s.focus ?? s.pos.distanceTo(s.look)} aperture={s.aperture} exposure={s.exposure} tint={s.tint} />
        </ThreeCanvas>
      )}
      {s.layer}
      {i === TIMES.length - 1 && <AbsoluteFill style={{background: '#000', opacity: Math.max(0, (f - (d - 30)) / 30)}} />}
      {veil > 0 && <AbsoluteFill style={{background: s.fade === 'flash' ? '#ffe6bc' : '#000', opacity: veil}} />}
      <Captions time={frame / FPS} />
      <lazy.Done />
    </AbsoluteFill>
  );
};

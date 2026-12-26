import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';

export type Part = {metal: boolean; geoms: THREE.BufferGeometry[]};
export type Asset = {parts: Part[]; frames: number; saddle?: number[][]; pelvis?: number[]};
export type Assets = Record<string, Asset>;

export const NAMES = ['pratap', 'mansingh', 'akbar', 'court0', 'court1', 'court2', 'court3', 'mahout', 'chetak_gallop', 'chetak_walk', 'chetak_stand', 'elephant', 'elephant_far',
  ...[0, 1, 2, 3, 4, 5].flatMap(i => [`rajfoot${i}`, `mugfoot${i}`]), ...[0, 1, 2].flatMap(i => [`rajrider${i}`, `mugrider${i}`, `rajhorse${i}`, `mughorse${i}`])];

const load = async (name: string): Promise<Asset> => {
  const meta = await (await fetch(staticFile(`haldighati/${name}.json`))).json();
  const buf = await (await fetch(staticFile(`haldighati/${name}.bin`))).arrayBuffer();
  const parts = meta.parts.map((p: any) => {
    const index = new THREE.BufferAttribute(new Uint32Array(buf, p.idx, p.ni), 1);
    const color = new THREE.BufferAttribute(new Float32Array(buf, p.col, p.nv * 3), 3);
    const geoms = p.pos.map((off: number) => {
      const g = new THREE.BufferGeometry();
      g.setIndex(index);
      g.setAttribute('color', color);
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf, off, p.nv * 3), 3));
      g.computeVertexNormals();
      g.computeBoundingSphere();
      return g;
    });
    return {metal: p.metal, geoms};
  });
  return {parts, frames: meta.frames, saddle: meta.saddle, pelvis: meta.pelvis};
};

export const useAssets = () => {
  const [assets, set] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender('load meshes', {timeoutInMilliseconds: 240000}));
  useEffect(() => {
    Promise.all(NAMES.map(load)).then(list => {
      set(Object.fromEntries(NAMES.map((n, i) => [n, list[i]])));
      continueRender(handle);
    });
  }, [handle]);
  return assets;
};

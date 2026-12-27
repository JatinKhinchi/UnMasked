import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {Asset, Assets, NAMES} from '../haldighati/assets';

const EXTRA = ['pratap_strike', 'pratap_spear', 'pratap_stand', 'mansingh_stand', 'bhil0', 'bhil1', 'bhil2', 'hakim', 'jhala', 'bahlol', 'chetak_rear', 'horse_hakim', 'horse_jhala', 'horse_bahlol', 'chetak_limp', 'raja0', 'raja1', 'pratap_cleave', 'pratap_throw'];
const ALL = [...NAMES, ...EXTRA];

const load = async (name: string): Promise<Asset> => {
  const meta = await (await fetch(staticFile(`haldighati/${name}.json`))).json();
  const buf = await (await fetch(staticFile(`haldighati/${name}.bin`))).arrayBuffer();
  const parts = meta.parts.map((p: any) => {
    const index = new THREE.BufferAttribute(new Uint32Array(buf, p.idx, p.ni), 1);
    const color = new THREE.BufferAttribute(new Float32Array(buf, p.col, p.nv * 3), 3);
    return {metal: p.metal, geoms: p.pos.map((off: number) => {
      const g = new THREE.BufferGeometry();
      g.setIndex(index); g.setAttribute('color', color);
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf, off, p.nv * 3), 3));
      g.computeVertexNormals(); g.computeBoundingSphere();
      return g;
    })};
  });
  return {parts, frames: meta.frames, saddle: meta.saddle, pelvis: meta.pelvis};
};

export const useShortAssets = () => {
  const [assets, set] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender('load meshes', {timeoutInMilliseconds: 280000}));
  useEffect(() => {
    Promise.all(ALL.map(load)).then(list => { set(Object.fromEntries(ALL.map((n, i) => [n, list[i]]))); continueRender(handle); });
  }, [handle]);
  return assets;
};

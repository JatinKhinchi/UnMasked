import * as THREE from 'three';
import {rnd} from './util';
// Procedural mud-brick texture (no external assets).
export const brickTexture = (base: [number, number, number], rx: number, ry: number) => {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#5a3d26'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 16; r++) for (let k = -1; k < 5; k++) {
    const v = (rnd(r * 17 + k) - 0.5) * 34;
    g.fillStyle = `rgb(${base[0] + v},${base[1] + v},${base[2] + v})`;
    g.fillRect(k * 64 + (r % 2) * 32 + 1, r * 16 + 1, 62, 14);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

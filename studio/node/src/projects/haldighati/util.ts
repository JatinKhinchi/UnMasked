import {Easing} from 'remotion';
import * as THREE from 'three';
export const rnd = (n: number) => { const x = Math.sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
const e = Easing.inOut(Easing.cubic);
export const seg = (f: number, a: number, b: number) => e(clamp((f - a) / (b - a)));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const v3 = (a: number[], b: number[], t: number) => new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));

export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rx = 1, ry = 1) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  return t;
};

const vn = (x: number, z: number) => {
  const i = Math.floor(x), j = Math.floor(z); let fx = x - i, fz = z - j; fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
  const h = (a: number, b: number) => rnd(a * 157.3 + b * 113.9);
  return lerp(lerp(h(i, j), h(i + 1, j), fx), lerp(h(i, j + 1), h(i + 1, j + 1), fx), fz);
};
export const fbm = (x: number, z: number) => vn(x, z) * 0.55 + vn(x * 2.3, z * 2.3) * 0.28 + vn(x * 5.1, z * 5.1) * 0.17;

export const LOOKOUT = {x: 22, z: -52};
// Narrow valley running along Z, rugged ridges on both sides.
export const height = (x: number, z: number) => {
  const side = clamp((Math.abs(x + 6 * Math.sin(z * 0.018)) - 30) / 55);
  const ridge = side * side * (3 - 2 * side) * (16 + 22 * fbm(x * 0.028 + 7, z * 0.028));
  const d = Math.hypot(x - LOOKOUT.x, z - LOOKOUT.z);
  const hill = 6 * (1 - seg(d, 3, 17));
  return (fbm(x * 0.07, z * 0.07) - 0.5) * 1.1 + ridge + side * fbm(x * 0.14, z * 0.14) * 7 + hill;
};

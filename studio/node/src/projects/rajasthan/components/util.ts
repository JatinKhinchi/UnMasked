import {Easing} from 'remotion';
export const W = 1920, H = 1080;
export const C = {navy: '#0b1626', brown: '#2b1d12', gold: '#c9a24a', light: '#f3e2b3', sand: '#c8a77a'};
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
const e = Easing.inOut(Easing.cubic);
export const seg = (f: number, a: number, b: number) => e(clamp((f - a) / (b - a)));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

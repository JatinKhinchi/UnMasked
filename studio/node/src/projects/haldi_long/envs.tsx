// Settings for the shots: outdoor landscapes under different skies, and built interiors. `seed` changes the layout.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {canvasTex, clamp, fbm, lerp, rnd} from '../haldighati/util';
import {EnvLight} from '../haldighati/env';
import {grain} from '../haldighati/materials';
import {Env} from './core';

type SkyDef = {top: string; mid: string; low: string; fog: string; near: number; far: number; sun: [number, number, number]; sunCol: string; sunI: number; sky: string; ground: string; hemiI: number; cloud: number; cloudCol: string; stars?: boolean; disc?: number; exp?: number; tint?: [number, number, number]};
export const SKIES: Record<string, SkyDef> = {
  day: {top: '#2d5a94', mid: '#7ea2c8', low: '#e8d2a8', fog: '#d9bd90', near: 70, far: 340, sun: [-0.55, 0.6, 0.4], sunCol: '#fff0d0', sunI: 3.1, sky: '#cfe0f8', ground: '#8a6a3c', hemiI: 0.9, cloud: 0.55, cloudCol: '#fff4e4', disc: 1},
  hot: {top: '#6a7f9c', mid: '#d9b783', low: '#f3cf8c', fog: '#e3b878', near: 45, far: 260, sun: [-0.3, 0.85, 0.3], sunCol: '#ffe2a8', sunI: 3.8, sky: '#f0dcb4', ground: '#9a6c32', hemiI: 0.95, cloud: 0.2, cloudCol: '#ffe9c4', disc: 2.4, exp: 1.02},
  dawn: {top: '#27366a', mid: '#a9718f', low: '#f7a56a', fog: '#c98a70', near: 55, far: 300, sun: [0.75, 0.16, 0.45], sunCol: '#ffb27a', sunI: 2.9, sky: '#b9b0e0', ground: '#6a4230', hemiI: 0.85, cloud: 0.6, cloudCol: '#ffb08a', disc: 1.6},
  dusk: {top: '#1d2a55', mid: '#8a4a5a', low: '#f08a3c', fog: '#b56a48', near: 50, far: 290, sun: [-0.7, 0.14, 0.5], sunCol: '#ff9a50', sunI: 3.0, sky: '#a8a0d0', ground: '#6a3c22', hemiI: 0.8, cloud: 0.65, cloudCol: '#ff8a50', disc: 1.8},
  gold: {top: '#33548a', mid: '#c9a06a', low: '#f6b868', fog: '#dca56a', near: 70, far: 330, sun: [-0.62, 0.36, 0.45], sunCol: '#ffcf8f', sunI: 3.4, sky: '#bcd0f0', ground: '#8a5a2c', hemiI: 0.85, cloud: 0.6, cloudCol: '#ffb87a', disc: 1.3},
  night: {top: '#050a1c', mid: '#101d3e', low: '#243458', fog: '#16223c', near: 30, far: 220, sun: [-0.4, 0.55, 0.6], sunCol: '#9ab4ee', sunI: 1.25, sky: '#5a76b8', ground: '#241c20', hemiI: 0.75, cloud: 0.25, cloudCol: '#3a4a70', stars: true, disc: 0.9, exp: 1.2},
  overcast: {top: '#4c5868', mid: '#8a8e92', low: '#b9aa94', fog: '#9d9384', near: 40, far: 250, sun: [-0.3, 0.7, 0.3], sunCol: '#e8e0d0', sunI: 1.5, sky: '#c8ccd4', ground: '#5c4a38', hemiI: 1.25, cloud: 0.95, cloudCol: '#cfc8bc'},
  smoke: {top: '#3a2a2c', mid: '#7a4a36', low: '#c8743a', fog: '#8a5236', near: 18, far: 170, sun: [-0.6, 0.25, 0.3], sunCol: '#ff8a48', sunI: 2.4, sky: '#b08a7a', ground: '#4a2a1c', hemiI: 0.8, cloud: 0.9, cloudCol: '#4a3430', disc: 1},
  morning: {top: '#3f74b0', mid: '#a8c4dc', low: '#f4dcb0', fog: '#cfc7b0', near: 60, far: 320, sun: [0.6, 0.4, 0.45], sunCol: '#ffe6b8', sunI: 3.0, sky: '#d0e4f8', ground: '#7a6a40', hemiI: 0.95, cloud: 0.5, cloudCol: '#fff0dc', disc: 1},
};

const Sky: React.FC<{d: SkyDef; seed: number}> = ({d, seed}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {sun: {value: new THREE.Vector3(...d.sun).normalize()}, top: {value: new THREE.Color(d.top)}, mid: {value: new THREE.Color(d.mid)}, low: {value: new THREE.Color(d.low)},
      cc: {value: new THREE.Color(d.cloudCol)}, sc: {value: new THREE.Color(d.sunCol)}, cloud: {value: d.cloud}, disc: {value: d.disc ?? 0}, sd: {value: seed}},
    vertexShader: 'varying vec3 vD; void main(){vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `uniform vec3 sun,top,mid,low,cc,sc; uniform float cloud,disc,sd; varying vec3 vD;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec3 d=normalize(vD); float y=max(d.y,0.0);
 vec3 col=mix(low,mid,smoothstep(0.0,0.2,y)); col=mix(col,top,smoothstep(0.14,0.75,y));
 float s=max(dot(d,sun),0.0); col+=sc*(pow(s,8.0)*0.4+pow(s,900.0)*2.6)*disc;
 vec2 p=d.xz/(y+0.12)*1.6+sd*3.7; float c=n(p)*0.55+n(p*2.7)*0.3+n(p*7.0)*0.15;
 col=mix(col,cc,smoothstep(0.75-cloud*0.4,0.98-cloud*0.2,c)*smoothstep(0.02,0.16,y)*0.75);
 gl_FragColor=vec4(col,1.0);
}`,
  }), [d, seed]);
  return <mesh material={mat} renderOrder={-1} frustumCulled={false}><sphereGeometry args={[700, 40, 20]} /></mesh>;
};

const Stars: React.FC = () => {
  const g = useMemo(() => {
    const p: number[] = [];
    for (let i = 0; i < 900; i++) { const a = rnd(i) * 6.283, y = 0.08 + rnd(i + 1) * 0.9, r = Math.sqrt(1 - y * y); p.push(Math.cos(a) * r * 500, y * 500, Math.sin(a) * r * 500); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return geo;
  }, []);
  return <><points geometry={g}><pointsMaterial color="#dfe8ff" size={1.8} sizeAttenuation={false} fog={false} /></points><mesh position={[-90, 150, 320]}><sphereGeometry args={[10, 24, 16]} /><meshBasicMaterial color={[1.7, 1.75, 1.9] as any} fog={false} /></mesh></>;
};

const Lights: React.FC<{d: SkyDef; target: [number, number, number]; size: number}> = ({d, target, size}) => {
  const ref = useRef<THREE.DirectionalLight>(null);
  const tgt = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const l = ref.current!;
    tgt.position.set(...target); tgt.updateMatrixWorld();
    l.position.copy(tgt.position).addScaledVector(new THREE.Vector3(...d.sun).normalize(), 90);
    l.target = tgt;
    const c = l.shadow.camera;
    c.left = c.bottom = -size; c.right = c.top = size; c.near = 10; c.far = 220; c.updateProjectionMatrix();
  });
  return (
    <>
      <hemisphereLight args={[d.sky, d.ground, d.hemiI]} />
      <directionalLight ref={ref} color={d.sunCol} intensity={d.sunI} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} />
    </>
  );
};

// ---------------- land ----------------
export type Land = 'flat' | 'valley' | 'pass' | 'hills' | 'dunes' | 'river' | 'lake' | 'rise' | 'mouth' | 'gorge';
// Chetak's chasm: a jagged cleft across the path (it runs along x, the riders travel along z)
export const chasm = (x: number) => ({zc: 9 + 1.5 * Math.sin(x * 0.09) + (fbm(x * 0.22, 3.1) - 0.5) * 2.0, w: 4.3 + (fbm(x * 0.45, 8.2) - 0.5) * 1.6});
export const heightOf = (land: Land, seed: number) => (x: number, z: number) => {
  const sx = x + seed * 57.3, sz = z + seed * 31.7;
  const small = (fbm(sx * 0.07, sz * 0.07) - 0.5) * 0.7;
  const r = Math.hypot(x, z);
  const ring = (from: number, w: number, amp: number) => { const k = clamp((r - from) / w); return k * k * (3 - 2 * k) * amp * (0.45 + fbm(sx * 0.02, sz * 0.02)); };
  switch (land) {
    case 'flat': return small * 0.6 + ring(110, 90, 22);
    case 'valley': case 'pass': {
      const half = land === 'pass' ? 8 : 30;
      const side = clamp((Math.abs(x + (land === 'pass' ? 3 : 6) * Math.sin(z * 0.018 + seed)) - half) / (land === 'pass' ? 26 : 55));
      return small + side * side * (3 - 2 * side) * (16 + 22 * fbm(sx * 0.028, sz * 0.028)) + side * fbm(sx * 0.14, sz * 0.14) * 7;
    }
    case 'mouth': { // a narrow pass behind (z < 0) that opens into a wide plain ahead
      const half = 6 + 48 * clamp((z + 8) / 26);
      const side = clamp((Math.abs(x) - half) / 22);
      return small + side * side * (3 - 2 * side) * (15 + 18 * fbm(sx * 0.028, sz * 0.028)) + side * fbm(sx * 0.14, sz * 0.14) * 6;
    }
    case 'gorge': {
      const rim = small * 0.5 + ring(110, 90, 22);
      const {zc, w} = chasm(x); const d = w - Math.abs(z - zc);
      if (d <= 0) return rim;
      const k = clamp(d / 1.5 + Math.sin(d * 9 + x * 0.8) * 0.05);
      const channel = clamp(1 - Math.abs(z - zc) / 1.2);
      return lerp(rim, -22 - channel * 1.3 + (fbm(x * 0.6, z * 0.6) - 0.5) * 1.4, k);
    }
    case 'hills': return small + ring(28, 80, 30) + Math.max(0, fbm(sx * 0.035, sz * 0.035) - 0.45) * 14 * clamp((r - 14) / 30);
    case 'rise': return small + 7 * Math.exp(-((x * x + (z - 45) ** 2) / 500)) + ring(95, 90, 20);
    case 'dunes': return Math.sin(sx * 0.09 + Math.sin(sz * 0.045) * 2.2) * 1.5 * clamp((r - 6) / 20) + Math.sin(sz * 0.11 + sx * 0.03) * 0.7 * clamp((r - 6) / 25) + small * 0.2;
    case 'river': { const k = clamp((Math.abs(z - 9 - 3 * Math.sin(x * 0.05)) - 4) / 5); return lerp(-1.3, small, k) + ring(80, 90, 24); }
    case 'lake': { const k = clamp((r - 34) / 10), isl = clamp((11 - Math.hypot(x, z)) / 3); return lerp(lerp(-2.2, 1.2 + small, k), 0.35, isl) + ring(70, 80, 30); }
  }
};

export const GROUNDS: Record<string, [string, string, string, string]> = { // base, light, soil patches, high ground
  ochre: ['#a8743a', '#cfa157', '#6e4526', '#8a6a48'], turmeric: ['#c08a1e', '#e6b838', '#8a5a14', '#9a7a44'], green: ['#667232', '#8a9446', '#5a4a2a', '#5c6a36'],
  sand: ['#c9a060', '#e6c488', '#a8804a', '#b08a58'], earth: ['#7a5432', '#94704a', '#4e3420', '#6a5236'], ash: ['#6a5a4c', '#8a7864', '#2e2622', '#5a4a3c'], red: ['#96502c', '#b8724a', '#5e2a18', '#80563c'],
};

const Terrain: React.FC<{land: Land; seed: number; ground: string}> = ({land, seed, ground}) => {
  const geo = useMemo(() => {
    const h = heightOf(land, seed);
    // the chasm needs thin rows of ground where its walls drop, so those rows are packed around it
    const rows: number[] = [];
    if (land === 'gorge') { for (let z = -260; z < -8; z += 4) rows.push(z); for (let z = -8; z < 26; z += 0.3) rows.push(z); for (let z = 26; z <= 260; z += 3) rows.push(z); }
    const g = new THREE.PlaneGeometry(440, 520, 220, rows.length ? rows.length - 1 : 260);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position; const col: number[] = [];
    if (rows.length) { const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const z = rows[Math.round(((p.getZ(i) + 260) / 520) * (rows.length - 1))]; p.setZ(i, z); uv.setY(i, (260 - z) / 520); } }
    const [a, b, c_, d] = GROUNDS[ground];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = h(x, z);
      p.setY(i, y);
      const n = fbm(x * 0.11 + seed * 9, z * 0.11), m = fbm(x * 0.45, z * 0.45);
      const c = new THREE.Color(a).lerp(new THREE.Color(b), clamp((n - 0.35) * 2.4)).lerp(new THREE.Color(c_), Math.max(0, m - 0.52) * 2.6);
      if (y > 3) c.lerp(new THREE.Color(d), Math.min(1, (y - 3) / 10));
      if (y > 2 && fbm(x * 0.2 + 20, z * 0.2) > 0.52) c.lerp(new THREE.Color(ground === 'sand' ? '#8a6a3c' : '#55582c'), 0.6);
      if (land === 'gorge' && y < -0.45) { // layered rock, darker the deeper it goes
        const band = Math.floor(y * 0.8 + fbm(x * 0.3, z * 0.3) * 3);
        c.set(['#8a5436', '#6b3f28', '#9c6a44', '#5a3626'][((band % 4) + 4) % 4]).multiplyScalar(1 - Math.min(0.55, -y / 36));
      } else if (y < -0.5) c.lerp(new THREE.Color('#4a3a26'), 0.6);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, [land, seed, ground]);
  const tex = useMemo(() => canvasTex(1024, 1024, c => {
    c.fillStyle = '#d9d2c6'; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 26000; i++) {
      const v = 150 + rnd(i) * 105;
      c.fillStyle = `rgba(${v},${v * 0.95},${v * 0.86},0.55)`;
      const r = rnd(i + 1) < 0.985 ? 1 + rnd(i + 2) * 3 : 5 + rnd(i + 3) * 9;
      c.beginPath(); c.ellipse(rnd(i + 4) * 1024, rnd(i + 5) * 1024, r, r * 0.7, rnd(i) * 3, 0, 7); c.fill();
    }
  }, 44, 52), []);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial vertexColors map={tex} bumpMap={tex} bumpScale={1.2} roughness={0.96} /></mesh>;
};

export const Water: React.FC<{f: number; y: number; size?: number; color?: string; position?: [number, number]}> = ({f, y, size = 200, color = '#3d5f74', position = [0, 0]}) => {
  const tex = useMemo(() => canvasTex(512, 512, g => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { const v = 90 + rnd(i) * 90; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(rnd(i + 1) * 512, rnd(i + 2) * 512, 6 + rnd(i + 3) * 18, 2 + rnd(i + 4) * 3, 0, 0, 7); g.fill(); }
  }, 24, 24), []);
  tex.offset.set((f * 0.0016) % 1, (f * 0.0029) % 1);
  return <mesh position={[position[0], y, position[1]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[size, size]} /><meshStandardMaterial color={color} roughness={0.14} metalness={0.55} bumpMap={tex} bumpScale={2.4} envMapIntensity={1.6} /></mesh>;
};

// ---------------- scattered nature ----------------
type Item = {p: number[]; s: number[]; r: number; c: string};
const Scatter: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; items: Item[]; shadow?: boolean}> = ({geo, mat, items, shadow = true}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return; const o = new THREE.Object3D(); const c = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(it.p[0], it.p[1], it.p[2]); o.rotation.set(0, it.r, 0); o.scale.set(it.s[0], it.s[1], it.s[2]); o.updateMatrix();
      m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(it.c));
    });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere();
  }, [items]);
  if (!items.length) return null;
  return <instancedMesh key={items.length} ref={ref} args={[geo, mat, items.length]} castShadow={shadow} receiveShadow />;
};

const G = (() => {
  let v: any = null;
  return () => {
    if (v) return v;
    const rock = new THREE.IcosahedronGeometry(1, 1);
    { const p = rock.attributes.position; const q = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); const k = 1 + (fbm(q.x * 2.1 + q.y * 1.3, q.z * 2.1 - q.y) - 0.5) * 0.7; p.setXYZ(i, q.x * k, q.y * k, q.z * k); } rock.computeVertexNormals(); }
    const pos: number[] = [], nor: number[] = [];
    for (let i = 0; i < 260; i++) {
      const a = rnd(i) * 6.28, b = Math.acos(rnd(i + 1) * 2 - 1), r = Math.cbrt(rnd(i + 2));
      const c = new THREE.Vector3(Math.sin(b) * Math.cos(a), Math.cos(b) * 0.65, Math.sin(b) * Math.sin(a)).multiplyScalar(r);
      const u = new THREE.Vector3(rnd(i + 3) - 0.5, rnd(i + 4) - 0.5, rnd(i + 5) - 0.5).normalize().multiplyScalar(0.11);
      const w = new THREE.Vector3(rnd(i + 6) - 0.5, rnd(i + 7) - 0.5, rnd(i + 8) - 0.5).cross(u).normalize().multiplyScalar(0.055);
      for (const q of [c.clone().add(u), c.clone().add(w), c.clone().sub(u), c.clone().add(u), c.clone().sub(u), c.clone().sub(w)]) pos.push(q.x, q.y, q.z);
      const n = c.clone().add(new THREE.Vector3(0, 0.6, 0)).normalize();
      for (let k = 0; k < 6; k++) nor.push(n.x, n.y, n.z);
    }
    const leaf = new THREE.BufferGeometry();
    leaf.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); leaf.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    v = {rock, leaf, trunk: new THREE.CylinderGeometry(0.7, 1.1, 1, 7), tuft: new THREE.ConeGeometry(0.45, 1, 7, 1, true),
      stone: new THREE.MeshStandardMaterial({roughness: 0.95, flatShading: true}), foliage: new THREE.MeshStandardMaterial({roughness: 0.9, side: THREE.DoubleSide}),
      straw: new THREE.MeshStandardMaterial({roughness: 1, side: THREE.DoubleSide, wireframe: true})};
    return v;
  };
})();

export type Veg = 'none' | 'sparse' | 'scrub' | 'forest';
// Rocks, grass, bushes and trees. Nothing tall inside `clear` metres of the middle, so actors are never buried.
const Nature: React.FC<{land: Land; seed: number; veg: Veg; clear: number; ground: string}> = ({land, seed, veg, clear, ground}) => {
  const d = useMemo(() => {
    const h = heightOf(land, seed);
    const rocks: Item[] = [], bushes: Item[] = [], tufts: Item[] = [], trunks: Item[] = [], crowns: Item[] = [];
    const k = veg === 'forest' ? 1 : veg === 'scrub' ? 0.45 : veg === 'sparse' ? 0.15 : 0;
    const R = (i: number) => rnd(i + seed * 977);
    const ok = (x: number, z: number, m: number) => Math.hypot(x, z) > m && h(x, z) > -0.3;
    const lipDist = (x: number, z: number) => land === 'gorge' ? Math.abs(z - chasm(x).zc) - chasm(x).w : 99;
    for (let i = 0; i < 2000; i++) {
      const x = (R(i) - 0.5) * 190, z = (R(i + 1) - 0.5) * 340;
      const s = (ok(x, z, clear) ? 0.2 + R(i + 2) ** 3 * 2.0 : 0.05 + R(i + 2) ** 3 * 0.18) * (lipDist(x, z) < 11 ? 0.3 : 1);
      if (h(x, z) > -0.3 && (veg !== 'none' || i % 4 === 0)) rocks.push({p: [x, h(x, z) + s * 0.15, z], s: [s * 1.3, s * 0.8, s], r: R(i + 3) * 6, c: ['#9c7a55', '#b08a5c', '#7d6248', '#a98f70'][i % 4]});
    }
    const green = ground === 'green' || veg === 'forest';
    for (let i = 0; i < 4200 * (0.3 + k); i++) {
      const x = (R(i + 5000) - 0.5) * 150, z = (R(i + 5001) - 0.5) * 240;
      if (!ok(x, z, 4) || ground === 'sand' && i % 5) continue;
      const s = 0.16 + R(i + 5002) * (green ? 0.36 : 0.26);
      tufts.push({p: [x, h(x, z) + s * 0.4, z], s: [s, s * 1.2, s], r: R(i) * 6, c: green ? ['#6a7a30', '#7d8c3a', '#56682a'][i % 3] : ['#b39a4c', '#8f7a3a', '#c7ad62'][i % 3]});
    }
    for (let i = 0; i < 1400 * k; i++) {
      const x = (R(i + 9000) - 0.5) * 180, z = (R(i + 9001) - 0.5) * 320;
      if (!ok(x, z, clear + 3) || lipDist(x, z) < 6) continue;
      const s = 0.6 + R(i + 9002) * 1.2;
      bushes.push({p: [x, h(x, z) + s * 0.45, z], s: [s, s, s], r: R(i) * 6, c: ['#5f6a30', '#74742f', '#4d5a2c', '#857a38'][i % 4]});
    }
    for (let i = 0; i < 620 * k * k; i++) {
      const x = (R(i + 700) - 0.5) * 150, z = (R(i + 701) - 0.5) * 220;
      if (!ok(x, z, clear + 6) || lipDist(x, z) < 7) continue;
      const ht = 2.2 + R(i + 702) * 3.2, y = h(x, z);
      trunks.push({p: [x, y + ht / 2, z], s: [0.17, ht, 0.17], r: R(i), c: '#5a4230'});
      for (let q = 0; q < 4; q++) crowns.push({p: [x + (R(i * 5 + q) - 0.5) * 2.6, y + ht + (R(i * 7 + q) - 0.3) * 1.1, z + (R(i * 9 + q) - 0.5) * 2.6], s: [1.6, 1.3, 1.6], r: R(q + i) * 6, c: ['#59662e', '#6d7232', '#4c5a2a'][q % 3]});
    }
    return {rocks, bushes, tufts, trunks, crowns};
  }, [land, seed, veg, clear, ground]);
  const g = G();
  return (
    <>
      <Scatter geo={g.rock} mat={g.stone} items={d.rocks} />
      <Scatter geo={g.leaf} mat={g.foliage} items={d.bushes} />
      <Scatter geo={g.tuft} mat={g.straw} items={d.tufts} shadow={false} />
      <Scatter geo={g.trunk} mat={g.stone} items={d.trunks} />
      <Scatter geo={g.leaf} mat={g.foliage} items={d.crowns} />
    </>
  );
};

// boulders jutting out of the chasm walls and lying along both lips
const CliffRocks: React.FC = () => {
  const items = useMemo(() => {
    const h = heightOf('gorge', 0); const out: Item[] = [];
    for (let i = 0; i < 1500; i++) {
      const x = (rnd(i + 41) - 0.5) * 110, side = i % 2 ? 1 : -1, {zc, w} = chasm(x);
      const deep = rnd(i + 42) ** 0.8 * 20;
      const s = 0.25 + rnd(i + 43) ** 2 * 1.1;
      out.push({p: [x, -0.7 - deep, zc + side * (w - 0.15 - (deep / 20) * 0.7 + 0.2)], s: [s * 1.2, s * (0.6 + rnd(i + 44)), s * 0.7], r: rnd(i + 45) * 6, c: ['#8a5a3a', '#6e442c', '#9c6c46', '#5c3a28'][i % 4]});
    }
    for (let i = 0; i < 260; i++) {
      const x = (rnd(i + 91) - 0.5) * 90, side = i % 2 ? 1 : -1, {zc, w} = chasm(x);
      if (Math.abs(x) < 2.4) continue; // the take-off and landing stay clear
      const s = 0.14 + rnd(i + 92) ** 3 * 0.8, z = zc + side * (w + 0.25 + rnd(i + 93) * 0.5);
      out.push({p: [x, h(x, z) + s * 0.1, z], s: [s * 1.2, s * 0.8, s], r: rnd(i + 94) * 6, c: ['#a8744a', '#8a5c3c', '#b88656'][i % 3]});
    }
    return out;
  }, []);
  const g = G();
  return <Scatter geo={g.rock} mat={g.stone} items={items} />;
};

export type FieldOpts = {sky?: keyof typeof SKIES; land?: Land; ground?: string; veg?: Veg; seed?: number; clear?: number; shadow?: number; at?: [number, number, number]; fog?: [number, number]; water?: boolean; f?: number; exp?: number};
export const field = (o: FieldOpts = {}): Env => {
  const sky = o.sky ?? 'gold', land = o.land ?? 'flat', seed = o.seed ?? 1, ground = o.ground ?? 'ochre', veg = o.veg ?? 'scrub';
  const d = SKIES[sky];
  const hf = heightOf(land, seed);
  const wet = o.water ?? (land === 'river' || land === 'lake');
  return {
    key: `field:${sky}:${land}:${seed}:${ground}:${veg}`, h: hf, exposure: o.exp ?? d.exp, tint: d.tint,
    node: kids => (
      <>
        <color attach="background" args={[d.mid]} />
        <fog attach="fog" args={[d.fog, o.fog?.[0] ?? d.near, o.fog?.[1] ?? d.far]} />
        <EnvLight top={d.top} mid={d.low} low={d.ground} />
        <Lights d={d} target={o.at ?? [0, 0, 0]} size={o.shadow ?? 28} />
        <Sky d={d} seed={seed} />
        {d.stars && <Stars />}
        <Terrain land={land} seed={seed} ground={ground} />
        <Nature land={land} seed={seed} veg={veg} clear={o.clear ?? 14} ground={ground} />
        {land === 'gorge' && <><CliffRocks /><Water f={o.f ?? 0} y={-22.7} color="#5a6a66" /></>}
        {wet && <Water f={o.f ?? 0} y={land === 'lake' ? -0.45 : -0.55} color={sky === 'night' ? '#14233c' : sky === 'dusk' || sky === 'dawn' ? '#6a5466' : '#3d5f74'} />}
        {kids}
      </>
    ),
  };
};

// ---------------- interiors ----------------
export type HallStyle = 'rajput' | 'mughal' | 'marble' | 'night' | 'stone' | 'dim';
const HALL: Record<HallStyle, {wall: string; trim: string; pillar: string; floor: [string, string]; carpet: string; drape: string; sky: string; amb: number; lamp: string; lampI: number; sunI: number}> = {
  rajput: {wall: '#c58a4e', trim: '#f0d8a8', pillar: '#e8cfa0', floor: ['#8a5436', '#b07a50'], carpet: '#8c2a22', drape: '#d2691e', sky: '#f6c17a', amb: 0.75, lamp: '#ffb056', lampI: 9, sunI: 2.2},
  mughal: {wall: '#9a4432', trim: '#e2c48a', pillar: '#b4573c', floor: ['#6a2c22', '#9a5a3a'], carpet: '#1f4a38', drape: '#1f5a42', sky: '#f0cf9a', amb: 0.72, lamp: '#ffc070', lampI: 9, sunI: 2.0},
  marble: {wall: '#e4d8c2', trim: '#c89a50', pillar: '#f4ecdc', floor: ['#c9bca4', '#efe6d4'], carpet: '#33467a', drape: '#8a2c50', sky: '#cfe0f4', amb: 0.85, lamp: '#ffd090', lampI: 5, sunI: 2.0},
  night: {wall: '#54405a', trim: '#b89058', pillar: '#7a5c66', floor: ['#2e2030', '#4a3240'], carpet: '#5a1c24', drape: '#3a2a5a', sky: '#1a2850', amb: 0.3, lamp: '#ff9a3c', lampI: 18, sunI: 0.5},
  stone: {wall: '#8c7a66', trim: '#b09a7c', pillar: '#a08c74', floor: ['#56483a', '#726050'], carpet: '#6a4a2a', drape: '#7a4a28', sky: '#d8c4a0', amb: 0.55, lamp: '#ffa850', lampI: 11, sunI: 1.6},
  dim: {wall: '#5a3a28', trim: '#9a7440', pillar: '#6e4a30', floor: ['#35241a', '#4a3222'], carpet: '#4a1c16', drape: '#4a2a1a', sky: '#8a6a44', amb: 0.3, lamp: '#ff9a3c', lampI: 14, sunI: 0.9},
};
const pattern = (base: string, line: string, seed: number) => canvasTex(512, 512, g => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = line; g.lineWidth = 3; g.globalAlpha = 0.5;
  for (let i = 0; i < 9000; i++) { const v = rnd(i + seed); g.fillStyle = v > 0.5 ? '#ffffff' : '#000000'; g.globalAlpha = 0.05; g.fillRect(rnd(i + 1) * 512, rnd(i + 2) * 512, 3, 3); }
  g.globalAlpha = 0.45;
  for (let y = 0; y <= 512; y += 64) for (let x = (y / 64) % 2 * 64; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, y - 26); g.quadraticCurveTo(x + 26, y, x, y + 26); g.quadraticCurveTo(x - 26, y, x, y - 26); g.stroke(); }
}, 4, 2);
const carpetTex = (c: string, trim: string, seed: number) => canvasTex(512, 1024, g => {
  g.fillStyle = c; g.fillRect(0, 0, 512, 1024);
  g.strokeStyle = trim; g.lineWidth = 14; g.strokeRect(20, 20, 472, 984); g.lineWidth = 4; g.strokeRect(48, 48, 416, 928);
  g.fillStyle = trim;
  for (let y = 90; y < 940; y += 74) for (let x = 90 + ((y / 74) % 2) * 37; x < 440; x += 74) { g.globalAlpha = 0.55; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * 0.785, r = k % 2 ? 8 : 20; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); }
  for (let i = 0; i < 5000; i++) { g.globalAlpha = 0.12; g.fillStyle = rnd(i + seed) > 0.5 ? '#000' : '#fff'; g.fillRect(rnd(i + 1) * 512, rnd(i + 2) * 1024, 4, 2); }
});

const arch = (w: number, h: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * 0.66);
  s.quadraticCurveTo(-w / 2, h * 0.86, -w * 0.18, h * 0.9); s.quadraticCurveTo(-w * 0.04, h * 0.92, 0, h); s.quadraticCurveTo(w * 0.04, h * 0.92, w * 0.18, h * 0.9);
  s.quadraticCurveTo(w / 2, h * 0.86, w / 2, h * 0.66); s.lineTo(w / 2, 0);
  return new THREE.ShapeGeometry(s, 16);
};

export const Lamp: React.FC<{f: number; position: [number, number, number]; col?: string; power?: number; stand?: boolean; seed?: number; shadow?: boolean}> = ({f, position, col = '#ffab4a', power = 10, stand = true, seed = 0, shadow}) => {
  const fl = 1 + Math.sin(f * 0.61 + seed * 3) * 0.1 + Math.sin(f * 1.7 + seed) * 0.06;
  return (
    <group position={position}>
      {stand && <mesh position={[0, -0.6, 0]} castShadow><cylinderGeometry args={[0.04, 0.14, 1.2, 10]} /><meshStandardMaterial color="#b08a40" metalness={0.8} roughness={0.35} /></mesh>}
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.13, 0.07, 0.07, 14]} /><meshStandardMaterial color="#c9a24a" metalness={0.85} roughness={0.3} /></mesh>
      <mesh position={[0, 0.13, 0]} scale={[1, 1.9 * fl, 1]}><sphereGeometry args={[0.045, 10, 8]} /><meshBasicMaterial color={[5, 2.6, 0.6] as any} /></mesh>
      <pointLight position={[0, 0.3, 0]} color={col} intensity={power * fl} distance={12} castShadow={shadow} shadow-bias={-0.002} />
    </group>
  );
};

// A hall: back wall with arched openings to the sky, two pillar rows, patterned floor, carpet, hanging drapes, lamps.
const Hall: React.FC<{f: number; style: HallStyle; seed: number; w: number; depth: number; carpet: boolean; open: number; lamps: boolean}> = ({f, style, seed, w, depth, carpet, open, lamps}) => {
  const s = HALL[style];
  const t = useMemo(() => ({wall: pattern(s.wall, s.trim, seed), floor: (() => canvasTex(512, 512, g => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = s.floor[(i + j + seed) % 2]; g.fillRect(i * 64, j * 64, 64, 64); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.strokeRect(i * 64, j * 64, 64, 64); }
    for (let k = 0; k < 7000; k++) { g.fillStyle = rnd(k) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'; g.fillRect(rnd(k + 1) * 512, rnd(k + 2) * 512, 3, 3); }
  }, 6, 6))(), carpet: carpetTex(s.carpet, s.trim, seed)}), [style, seed]);
  const g = useMemo(() => ({hole: arch(1.9, 3.6), rim: arch(2.3, 3.9)}), []);
  const bays = 3 + (seed % 2);
  const step = w / bays;
  return (
    <>
      <color attach="background" args={[s.sky]} />
      <fog attach="fog" args={[style === 'night' ? '#20182c' : s.sky, depth + 6, depth + 60]} />
      <EnvLight top={s.sky} mid={s.trim} low={s.floor[0]} />
      <hemisphereLight args={[s.sky, s.floor[0], s.amb]} />
      <directionalLight position={[-6 + (seed % 3) * 6, 9, 7]} intensity={s.sunI} color="#ffe0b0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -depth / 2 + 8]} receiveShadow><planeGeometry args={[w + 14, depth + 20]} /><meshStandardMaterial map={t.floor} roughness={0.55} /></mesh>
      {carpet && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -depth / 2 + 4]} receiveShadow><planeGeometry args={[3.4 + (seed % 3) * 0.5, depth + 2]} /><meshStandardMaterial map={t.carpet} roughness={0.95} /></mesh>}
      <mesh position={[0, 3.6, -depth]} receiveShadow><planeGeometry args={[w + 14, 7.2]} /><meshStandardMaterial map={t.wall} roughness={0.85} /></mesh>
      {Array.from({length: bays}).map((_, i) => {
        const x = (i - (bays - 1) / 2) * step, window_ = (i + seed) % 3 < open;
        return (
          <group key={i} position={[x, 0.1, -depth + 0.02]}>
            <mesh geometry={g.rim} position={[0, 0, 0]}><meshStandardMaterial color={s.trim} roughness={0.5} metalness={0.2} /></mesh>
            {window_ ? <mesh geometry={g.hole} position={[0, 0.05, 0.02]}><meshBasicMaterial color={s.sky} fog={false} /></mesh>
              : <mesh geometry={g.hole} position={[0, 0.05, 0.02]}><meshStandardMaterial color={s.drape} roughness={0.9} /></mesh>}
            {window_ && [-0.5, 0, 0.5].map(k => <mesh key={k} position={[k * 0.95, 1.3, 0.06]}><boxGeometry args={[0.04, 2.3, 0.04]} /><meshStandardMaterial color={s.trim} /></mesh>)}
            <mesh position={[0, 0.5, 0.12]}><boxGeometry args={[2.3, 0.12, 0.25]} /><meshStandardMaterial color={s.trim} /></mesh>
          </group>
        );
      })}
      {[4.9, 5.25, 6.6].map(y => <mesh key={y} position={[0, y, -depth + 0.14]}><boxGeometry args={[w + 14, 0.16, 0.28]} /><meshStandardMaterial color={s.trim} roughness={0.5} /></mesh>)}
      {[-1, 1].map(side => <group key={side}>
        <mesh position={[side * (w / 2 + 2.6), 3.6, -depth / 2 + 6]} rotation={[0, -side * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[depth + 14, 7.2]} /><meshStandardMaterial map={t.wall} roughness={0.85} /></mesh>
        {Array.from({length: Math.floor(depth / 3.4) + 1}).map((_, i) => (
          <group key={i} position={[side * (w / 2), 0, -depth + 2.2 + i * 3.4]}>
            <mesh position={[0, 0.3, 0]} castShadow receiveShadow><boxGeometry args={[0.72, 0.6, 0.72]} /><meshStandardMaterial color={s.trim} roughness={0.5} /></mesh>
            <mesh position={[0, 2.55, 0]} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.26, 3.9, seed % 2 ? 8 : 20]} /><meshStandardMaterial color={s.pillar} roughness={0.6} /></mesh>
            {[1.0, 4.1, 4.3].map(y => <mesh key={y} position={[0, y, 0]}><torusGeometry args={[0.25, 0.05, 8, 24]} /><meshStandardMaterial color="#c9a24a" metalness={0.7} roughness={0.35} /></mesh>)}
            <mesh position={[0, 4.66, 0]} castShadow><boxGeometry args={[0.95, 0.35, 0.95]} /><meshStandardMaterial color={s.trim} /></mesh>
            <mesh position={[side * 0.05, 5.0, 0]}><boxGeometry args={[0.5, 0.35, 3.4]} /><meshStandardMaterial color={s.pillar} /></mesh>
            {i % 2 === 1 && <mesh position={[side * -0.1, 3.9, 1.7]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.0, 1.4]} /><meshStandardMaterial color={s.drape} roughness={0.9} side={THREE.DoubleSide} /></mesh>}
          </group>
        ))}
      </group>)}
      {lamps && [[-w / 2 + 0.9, -depth + 1.6], [w / 2 - 0.9, -depth + 1.6], [-w / 2 + 0.9, -depth / 2 + 1]].map(([x, z], i) => <Lamp key={i} f={f} position={[x, 1.25, z]} col={s.lamp} power={s.lampI} seed={i} />)}
    </>
  );
};
export const hall = (f: number, style: HallStyle, seed = 1, o: {w?: number; depth?: number; carpet?: boolean; open?: number; lamps?: boolean; exp?: number} = {}): Env => ({
  key: `hall:${style}:${seed}:${o.w ?? 10}:${o.depth ?? 11}`, h: () => 0, exposure: o.exp ?? 1.12,
  node: kids => <><Hall f={f} style={style} seed={seed} w={o.w ?? 10} depth={o.depth ?? 11} carpet={o.carpet ?? true} open={o.open ?? 2} lamps={o.lamps ?? true} />{kids}</>,
});

// ---------------- a plain cloth-covered table top for close-ups of objects ----------------
const TableBase: React.FC<{f: number; seed: number; cloth: string; light: 'lamp' | 'day' | 'moon'}> = ({f, seed, cloth, light}) => {
  const tex = useMemo(() => canvasTex(512, 512, g => {
    g.fillStyle = cloth; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 14000; i++) { g.fillStyle = rnd(i + seed) > 0.5 ? 'rgba(255,230,190,0.07)' : 'rgba(0,0,0,0.1)'; g.fillRect(rnd(i + 1) * 512, rnd(i + 2) * 512, 4, 1.5); }
    g.strokeStyle = 'rgba(210,166,84,0.55)'; g.lineWidth = 5; for (const m of [30, 46]) g.strokeRect(m, m, 512 - 2 * m, 512 - 2 * m);
  }, 2, 2), [cloth, seed]);
  const col = light === 'moon' ? '#8aa8e8' : light === 'day' ? '#ffe8c0' : '#ffb466';
  return (
    <>
      <color attach="background" args={[light === 'moon' ? '#0c1226' : light === 'day' ? '#a07850' : '#1c0e08']} />
      <EnvLight top={col} mid="#8a6038" low="#2a1608" />
      <hemisphereLight args={[col, '#2a1608', light === 'day' ? 0.9 : 0.35]} />
      <directionalLight position={[-3 + (seed % 3) * 3, 5, 2]} intensity={light === 'day' ? 3 : 1.6} color={col} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} />
      {light === 'lamp' && <pointLight position={[1.6, 1.3, -0.8]} color="#ff9a3c" intensity={7 + Math.sin(f * 0.63) * 0.7 + Math.sin(f * 1.9) * 0.4} distance={10} />}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><meshStandardMaterial map={tex} roughness={0.92} /></mesh>
    </>
  );
};
export const table = (f: number, seed = 1, o: {cloth?: string; light?: 'lamp' | 'day' | 'moon'} = {}): Env => {
  const cloth = o.cloth ?? '#5a2418', light = o.light ?? 'lamp';
  return {key: `table:${seed}:${cloth}:${light}`, h: () => 0, exposure: 1.1, node: kids => <><TableBase f={f} seed={seed} cloth={cloth} light={light} />{kids}</>};
};
export {grain};

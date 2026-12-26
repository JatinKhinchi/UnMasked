import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {canvasTex, fbm, height, rnd, lerp} from './util';

export const EnvLight: React.FC<{top: string; mid: string; low: string}> = ({top, mid, low}) => {
  const {gl, scene} = useThree();
  const tex = useMemo(() => {
    const s = new THREE.Scene();
    const geo = new THREE.SphereGeometry(50, 32, 16);
    const col: number[] = [];
    const [a, b, c] = [top, mid, low].map(x => new THREE.Color(x));
    for (let i = 0; i < geo.attributes.position.count; i++) {
      const y = geo.attributes.position.getY(i) / 50;
      const k = y > 0 ? b.clone().lerp(a, y) : b.clone().lerp(c, -y);
      col.push(k.r, k.g, k.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide})));
    const p = new THREE.PMREMGenerator(gl);
    return p.fromScene(s).texture;
  }, [gl, top, mid, low]);
  useLayoutEffect(() => { scene.environment = tex; scene.environmentIntensity = 0.55; });
  return null;
};

export const SUN = new THREE.Vector3(-0.62, 0.36, 0.45).normalize();

export const Sun: React.FC<{target: [number, number, number]; size?: number; intensity?: number; dir?: THREE.Vector3}> = ({target, size = 30, intensity = 3.4, dir = SUN}) => {
  const ref = useRef<THREE.DirectionalLight>(null);
  const tgt = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const l = ref.current!;
    tgt.position.set(...target); tgt.updateMatrixWorld();
    l.position.copy(tgt.position).addScaledVector(dir, 90);
    l.target = tgt;
    const c = l.shadow.camera;
    c.left = c.bottom = -size; c.right = c.top = size; c.near = 10; c.far = 220; c.updateProjectionMatrix();
  });
  return <directionalLight ref={ref} color="#ffcf8f" intensity={intensity} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} />;
};

export const Sky: React.FC<{sunDir?: THREE.Vector3}> = ({sunDir = SUN}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {sun: {value: sunDir}},
    vertexShader: 'varying vec3 vD; void main(){vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `uniform vec3 sun; varying vec3 vD;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec3 d=normalize(vD); float y=max(d.y,0.0);
 vec3 col=mix(vec3(0.95,0.60,0.30),vec3(0.42,0.46,0.55),smoothstep(0.0,0.28,y));
 col=mix(col,vec3(0.11,0.19,0.36),smoothstep(0.2,0.8,y));
 float s=max(dot(d,sun),0.0); col+=vec3(1.0,0.62,0.28)*pow(s,8.0)*0.55+vec3(1.6,1.2,0.7)*pow(s,900.0)*3.0;
 vec2 p=d.xz/(y+0.12)*1.6; float c=n(p)*0.55+n(p*2.7)*0.3+n(p*7.0)*0.15;
 col=mix(col,vec3(1.0,0.72,0.48),smoothstep(0.52,0.8,c)*smoothstep(0.02,0.18,y)*0.65);
 gl_FragColor=vec4(col,1.0);
}`,
  }), [sunDir]);
  return <mesh material={mat} renderOrder={-1} frustumCulled={false}><sphereGeometry args={[700, 48, 24]} /></mesh>;
};

export const Terrain: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(420, 520, 260, 320);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    const col: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = height(x, z);
      p.setY(i, y);
      const n = fbm(x * 0.11 + 3, z * 0.11), m = fbm(x * 0.45, z * 0.45);
      const c = new THREE.Color('#a8743a').lerp(new THREE.Color('#cfa157'), Math.max(0, Math.min(1, (n - 0.35) * 2.4))).lerp(new THREE.Color('#6e4526'), Math.max(0, m - 0.52) * 2.6);
      if (y > 3) c.lerp(new THREE.Color('#8a6a48'), Math.min(1, (y - 3) / 10));
      if (y <= 2 && fbm(x * 0.06 + 40, z * 0.06) > 0.58) c.lerp(new THREE.Color('#77703a'), 0.4);
      if (y > 2 && fbm(x * 0.2 + 20, z * 0.2) > 0.55) c.lerp(new THREE.Color('#5c5a2e'), 0.6);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const tex = useMemo(() => canvasTex(1024, 1024, c => {
    c.fillStyle = '#d9d2c6'; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 26000; i++) {
      const v = 150 + rnd(i) * 105;
      c.fillStyle = `rgba(${v},${v * 0.95},${v * 0.86},0.55)`;
      const r = rnd(i + 1) < 0.985 ? 1 + rnd(i + 2) * 3 : 5 + rnd(i + 3) * 9;
      c.beginPath(); c.ellipse(rnd(i + 4) * 1024, rnd(i + 5) * 1024, r, r * 0.7, rnd(i) * 3, 0, 7); c.fill();
    }
    c.strokeStyle = 'rgba(90,60,35,0.35)';
    for (let i = 0; i < 90; i++) {
      let x = rnd(i + 900) * 1024, y = rnd(i + 901) * 1024; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (rnd(i * 7 + k) - 0.5) * 70; y += (rnd(i * 11 + k) - 0.5) * 70; c.lineTo(x, y); }
      c.stroke();
    }
  }, 42, 52), []);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial vertexColors map={tex} bumpMap={tex} bumpScale={1.4} roughness={0.96} /></mesh>;
};

const Scatter: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; items: {p: number[]; s: number[]; r: number; c: string}[]; shadow?: boolean}> = ({geo, mat, items, shadow = true}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current!; const o = new THREE.Object3D(); const c = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(it.p[0], it.p[1], it.p[2]); o.rotation.set(0, it.r, 0); o.scale.set(it.s[0], it.s[1], it.s[2]); o.updateMatrix();
      m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(it.c));
    });
    m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true; m.computeBoundingSphere();
  }, [items]);
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} castShadow={shadow} receiveShadow />;
};

const jagged = (detail: number, amt: number) => {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + (fbm(v.x * 2.1 + v.y * 1.3, v.z * 2.1 - v.y) - 0.5) * amt;
    p.setXYZ(i, v.x * k, v.y * k, v.z * k);
  }
  g.computeVertexNormals();
  return g;
};

const leafCluster = () => {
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
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
};

export const Vegetation: React.FC = () => {
  const d = useMemo(() => {
    const rocks: any[] = [], bushes: any[] = [], tufts: any[] = [], trunks: any[] = [], crowns: any[] = [];
    for (let i = 0; i < 2400; i++) {
      const x = (rnd(i) - 0.5) * 180, z = (rnd(i + 1) - 0.5) * 340;
      const inField = Math.abs(x) < 24;
      const s = inField ? 0.08 + rnd(i + 2) ** 3 * 0.35 : 0.2 + rnd(i + 2) ** 3 * 2.4;
      rocks.push({p: [x, height(x, z) + s * 0.15, z], s: [s * 1.3, s * 0.8, s], r: rnd(i + 3) * 6, c: ['#9c7a55', '#b08a5c', '#7d6248', '#a98f70'][i % 4]});
    }
    for (let i = 0; i < 5200; i++) {
      const x = (rnd(i + 5000) - 0.5) * 190, z = (rnd(i + 5001) - 0.5) * 340;
      if (Math.abs(x) < 16 && rnd(i) < 0.86) continue;
      const s = 0.18 + rnd(i + 5002) * 0.3;
      tufts.push({p: [x, height(x, z) + s * 0.4, z], s: [s, s * 1.2, s], r: rnd(i) * 6, c: ['#b39a4c', '#8f7a3a', '#c7ad62'][i % 3]});
    }
    for (let i = 0; i < 1100; i++) {
      const side = i % 2 ? 1 : -1;
      const x = side * (24 + rnd(i + 9000) ** 1.4 * 75), z = (rnd(i + 9001) - 0.5) * 340;
      const s = 0.6 + rnd(i + 9002) * 1.2;
      if (Math.hypot(x - 22, z + 52) < 19) continue;
      bushes.push({p: [x, height(x, z) + s * 0.45, z], s: [s, s, s], r: rnd(i) * 6, c: ['#5f6a30', '#74742f', '#4d5a2c', '#857a38'][i % 4]});
    }
    for (let i = 0; i < 90; i++) {
      const side = i % 2 ? 1 : -1;
      const x = side * (22 + rnd(i + 700) * 30), z = (rnd(i + 701) - 0.5) * 300;
      if (Math.hypot(x - 22, z + 52) < 22) continue;
      const h = 2.2 + rnd(i + 702) * 2.2, y = height(x, z);
      trunks.push({p: [x, y + h / 2, z], s: [0.16, h, 0.16], r: rnd(i), c: '#5a4230'});
      for (let k = 0; k < 4; k++) crowns.push({p: [x + (rnd(i * 5 + k) - 0.5) * 2.6, y + h + (rnd(i * 7 + k) - 0.3) * 1.1, z + (rnd(i * 9 + k) - 0.5) * 2.6], s: [1.6, 1.3, 1.6], r: rnd(k + i) * 6, c: ['#59662e', '#6d7232'][k % 2]});
    }
    return {
      rocks, bushes, tufts, trunks, crowns,
      rockG: jagged(1, 0.7), leafG: leafCluster(), trunkG: new THREE.CylinderGeometry(0.7, 1.1, 1, 7),
      tuftG: (() => { const g = new THREE.ConeGeometry(0.45, 1, 7, 1, true); return g; })(),
      stone: new THREE.MeshStandardMaterial({roughness: 0.95, flatShading: true}),
      leaf: new THREE.MeshStandardMaterial({roughness: 0.9, side: THREE.DoubleSide}),
      straw: new THREE.MeshStandardMaterial({roughness: 1, side: THREE.DoubleSide, wireframe: true}),
    };
  }, []);
  return (
    <>
      <Scatter geo={d.rockG} mat={d.stone} items={d.rocks} />
      <Scatter geo={d.leafG} mat={d.leaf} items={d.bushes} />
      <Scatter geo={d.tuftG} mat={d.straw} items={d.tufts} shadow={false} />
      <Scatter geo={d.trunkG} mat={d.stone} items={d.trunks} />
      <Scatter geo={d.leafG} mat={d.leaf} items={d.crowns} />
    </>
  );
};

let puff: THREE.Texture | null = null;
const puffTex = () => (puff ??= canvasTex(128, 128, g => {
  for (let i = 0; i < 46; i++) {
    const x = 64 + (rnd(i) - 0.5) * 66, y = 64 + (rnd(i + 1) - 0.5) * 56, r = 12 + rnd(i + 2) * 24;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
}));

// Dust puffs that rise and drift from a set of moving source points.
export const DustClouds: React.FC<{f: number; sources: number[][]; per?: number; size?: number; opacity?: number; color?: string}> = ({f, sources, per = 4, size = 1.6, opacity = 0.42, color = '#c99559'}) => (
  <>
    {sources.flatMap((s, i) => Array.from({length: per}).map((_, k) => {
      const life = ((f * 0.035 + k / per + rnd(i * 13 + k)) % 1);
      const sc = size * (0.45 + life * 1.5);
      return (
        <sprite key={`${i}-${k}`} position={[s[0] + (rnd(i + k * 31) - 0.5) * size + life * 0.7, s[1] + 0.2 + life * size * 0.8, s[2] + (rnd(i * 3 + k) - 0.5) * size - life * (s[3] ?? 0.9)]} scale={[sc * 1.3, sc, 1]}>
          <spriteMaterial map={puffTex()} color={color} transparent depthWrite={false} opacity={opacity * Math.sin(Math.PI * life)} rotation={rnd(i + k) * 6} />
        </sprite>
      );
    }))}
  </>
);

export const Banner: React.FC<{f: number; position: [number, number, number]; kind: 'mewar' | 'mughal' | 'mughal2'; ry?: number; h?: number; seed?: number}> = ({f, position, kind, ry = 0, h = 4.2, seed = 0}) => {
  const tex = useMemo(() => canvasTex(256, 160, g => {
    const [bg, fg] = kind === 'mewar' ? ['#d8641a', '#8e1d14'] : kind === 'mughal' ? ['#2f5a3e', '#d0a548'] : ['#8c2620', '#d0a548'];
    g.fillStyle = bg; g.fillRect(0, 0, 256, 160);
    g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, 240, 144);
    g.fillStyle = fg;
    if (kind === 'mewar') {
      g.beginPath(); g.arc(118, 80, 30, 0, 7); g.fill();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; g.beginPath(); g.moveTo(118 + Math.cos(a - 0.1) * 34, 80 + Math.sin(a - 0.1) * 34); g.lineTo(118 + Math.cos(a) * 58, 80 + Math.sin(a) * 58); g.lineTo(118 + Math.cos(a + 0.1) * 34, 80 + Math.sin(a + 0.1) * 34); g.fill(); }
    } else {
      for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(46 + i * 55, 40 + k * 40, 9, 0, 7); g.fill(); }
    }
  }), [kind]);
  const geo = useMemo(() => new THREE.PlaneGeometry(1.7, 1.05, 18, 8), []);
  const g = geo.clone();
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = (p.getX(i) + 0.85) / 1.7;
    p.setXYZ(i, p.getX(i) + 0.85, p.getY(i) - u * u * 0.18 + Math.sin(u * 7 - f * 0.25 + seed) * 0.05 * u, Math.sin(u * 8 - f * 0.3 + seed + p.getY(i)) * 0.2 * u);
  }
  g.computeVertexNormals();
  return (
    <group position={position} rotation={[0, ry, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.028, 0.035, h, 7]} /><meshStandardMaterial color="#5c3d22" /></mesh>
      <mesh position={[0, h + 0.07, 0]}><sphereGeometry args={[0.075, 10, 8]} /><meshStandardMaterial color="#c9a24a" metalness={0.8} roughness={0.3} /></mesh>
      <mesh geometry={g} position={[0, h - 0.6, 0]} castShadow><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.85} /></mesh>
    </group>
  );
};
export const mix = lerp;

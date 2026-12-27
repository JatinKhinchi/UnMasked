import React, {useMemo} from 'react';
import * as THREE from 'three';
import {canvasTex, height, rnd} from '../haldighati/util';

const GOLD = '#c99b4a';
// Royal parasol (the insignia Jhala takes over).
export const Parasol: React.FC<{position: [number, number, number]; tilt?: number}> = ({position, tilt = 0}) => (
  <group position={position} rotation={[0, 0, tilt]}>
    <mesh position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, 1.8, 8]} /><meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} /></mesh>
    <mesh position={[0, 1.88, 0]} castShadow><coneGeometry args={[0.72, 0.26, 16, 1, true]} /><meshStandardMaterial color="#c2451a" side={THREE.DoubleSide} roughness={0.8} /></mesh>
    <mesh position={[0, 1.75, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.72, 0.022, 8, 48]} /><meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} /></mesh>
    {Array.from({length: 24}).map((_, i) => <mesh key={i} position={[Math.cos(i / 24 * 6.283) * 0.72, 1.68, Math.sin(i / 24 * 6.283) * 0.72]}><coneGeometry args={[0.025, 0.11, 6]} /><meshStandardMaterial color="#e8c56a" /></mesh>)}
    <mesh position={[0, 2.08, 0]}><sphereGeometry args={[0.07, 12, 10]} /><meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} /></mesh>
  </group>
);

// Stone rampart with merlons, running along X.
export const Rampart: React.FC<{position: [number, number, number]; length?: number; ry?: number}> = ({position, length = 26, ry = 0}) => {
  const tex = useMemo(() => canvasTex(512, 256, g => {
    g.fillStyle = '#9a6f4a'; g.fillRect(0, 0, 512, 256);
    for (let r = 0; r < 8; r++) for (let c = -1; c < 9; c++) { const x = c * 64 + (r % 2) * 32, y = r * 32; g.fillStyle = `rgb(${138 + rnd(r * 13 + c) * 40},${98 + rnd(r * 7 + c) * 30},${64 + rnd(c * 11 + r) * 24})`; g.fillRect(x + 2, y + 2, 60, 28); }
  }, 6, 1), []);
  const n = Math.floor(length / 1.2);
  return (
    <group position={position} rotation={[0, ry, 0]}>
      <mesh position={[0, -2.4, 0]} castShadow receiveShadow><boxGeometry args={[length, 6, 1.2]} /><meshStandardMaterial map={tex} roughness={0.92} /></mesh>
      {Array.from({length: n}).map((_, i) => <mesh key={i} position={[(i - (n - 1) / 2) * 1.2, 0.85, 0.35]} castShadow receiveShadow><boxGeometry args={[0.7, 0.55, 0.45]} /><meshStandardMaterial map={tex} roughness={0.92} /></mesh>)}
      {[-length / 2, length / 2].map(x => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, -1.2, 0]} castShadow receiveShadow><cylinderGeometry args={[1.7, 2.1, 7, 20]} /><meshStandardMaterial map={tex} roughness={0.92} /></mesh>
          <mesh position={[0, 2.9, 0]}><sphereGeometry args={[1.25, 20, 12, 0, 6.283, 0, Math.PI / 2]} /><meshStandardMaterial color="#c9a57a" roughness={0.7} /></mesh>
          {Array.from({length: 8}).map((_, i) => <mesh key={i} position={[Math.cos(i * 0.785) * 1.1, 2.6, Math.sin(i * 0.785) * 1.1]}><cylinderGeometry args={[0.07, 0.07, 0.7, 8]} /><meshStandardMaterial color="#d8bd92" /></mesh>)}
        </group>
      ))}
    </group>
  );
};

export const Campfire: React.FC<{f: number; position: [number, number, number]}> = ({f, position}) => (
  <group position={position}>
    <pointLight position={[0, 0.7, 0]} color="#ff8a2a" intensity={16 + Math.sin(f * 0.7) * 3 + Math.sin(f * 1.9) * 1.5} distance={14} castShadow />
    {[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[Math.cos(i * 1.26) * 0.18, 0.08, Math.sin(i * 1.26) * 0.18]} rotation={[0, -i * 1.26, 1.2]}><cylinderGeometry args={[0.05, 0.06, 0.55, 7]} /><meshStandardMaterial color="#3a2416" /></mesh>)}
    {Array.from({length: 9}).map((_, i) => {
      const k = ((f * 0.06 + rnd(i)) % 1);
      return <mesh key={'f' + i} position={[(rnd(i + 2) - 0.5) * 0.26 * (1 - k), 0.12 + k * 0.62, (rnd(i + 3) - 0.5) * 0.26 * (1 - k)]} scale={[1 - k, 1.9 * (1 - k * 0.5), 1 - k]}><sphereGeometry args={[0.1, 8, 6]} /><meshBasicMaterial color={[4.5, 2.2 - 1.5 * k, 0.35] as any} transparent opacity={0.85 * (1 - k)} depthWrite={false} /></mesh>;
    })}
    {Array.from({length: 16}).map((_, i) => { const k = ((f * 0.018 + rnd(i + 20)) % 1); return <mesh key={'s' + i} position={[Math.sin(f * 0.05 + i) * 0.3 + (rnd(i + 21) - 0.5) * 0.4, 0.4 + k * 2.6, (rnd(i + 22) - 0.5) * 0.4]}><sphereGeometry args={[0.012 * (1 - k), 5, 4]} /><meshBasicMaterial color={[1.6, 0.9, 0.3] as any} /></mesh>; })}
  </group>
);

export const NightSky: React.FC = () => {
  const stars = useMemo(() => {
    const p: number[] = [];
    for (let i = 0; i < 900; i++) { const a = rnd(i) * 6.283, y = 0.06 + rnd(i + 1) * 0.9, r = Math.sqrt(1 - y * y); p.push(Math.cos(a) * r * 500, y * 500, Math.sin(a) * r * 500); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g;
  }, []);
  return (
    <>
      <color attach="background" args={['#0c1530']} />
      <points geometry={stars}><pointsMaterial color="#dfe8ff" size={1.7} sizeAttenuation={false} fog={false} /></points>
      <mesh position={[-90, 130, 330]}><sphereGeometry args={[11, 24, 16]} /><meshBasicMaterial color={[1.7, 1.75, 1.9] as any} fog={false} /></mesh>
    </>
  );
};

// Arrows in flight along arcs.
export const Arrows: React.FC<{f: number; from: [number, number, number]; to: [number, number, number]; n?: number; start?: number}> = ({f, from, to, n = 30, start = 0}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const k = (f - start - rnd(i) * 26) / 30;
      if (k < 0 || k > 1) return null;
      const off = new THREE.Vector3((rnd(i + 1) - 0.5) * 8, (rnd(i + 2) - 0.5) * 1.5, (rnd(i + 3) - 0.5) * 6);
      const at = (t: number) => new THREE.Vector3(...from).lerp(new THREE.Vector3(...to), t).add(off).add(new THREE.Vector3(0, Math.sin(Math.PI * t) * 5, 0));
      const p = at(k), dir = at(Math.min(1, k + 0.02)).sub(p).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      return (
        <group key={i} position={p} quaternion={q}>
          <mesh><cylinderGeometry args={[0.018, 0.018, 0.9, 5]} /><meshStandardMaterial color="#4a2e18" /></mesh>
          <mesh position={[0, 0.5, 0]}><coneGeometry args={[0.04, 0.13, 6]} /><meshStandardMaterial color="#cfd3d8" metalness={0.8} roughness={0.3} /></mesh>
          <mesh position={[0, -0.4, 0]}><boxGeometry args={[0.1, 0.16, 0.006]} /><meshStandardMaterial color="#e8dcc0" /></mesh>
        </group>
      );
    })}
  </>
);

export const FallenArms: React.FC<{x: number; z: number; t: number}> = ({x, z, t}) => {
  const y = height(x, z);
  const drop = (d: number) => Math.max(0, 1 - Math.min(1, t * 1.7 - d)) ** 2 * 2.6 + Math.abs(Math.sin(Math.max(0, t * 1.7 - d - 1) * 14)) * Math.max(0, 1.5 - t * 1.7 + d) * 0.12;
  return (
    <>
      <group position={[x - 0.55, y + 0.22 + drop(0), z]} rotation={[0.5 + Math.max(0, 1 - t) * 2, 0.4, 0.25]}>
        <mesh castShadow><sphereGeometry args={[0.3, 24, 14, 0, 6.283, 0, Math.PI / 2]} /><meshStandardMaterial color="#6a6864" metalness={0.8} roughness={0.35} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0.34, 0]}><coneGeometry args={[0.045, 0.18, 8]} /><meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.305, 0.028, 8, 32]} /><meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} /></mesh>
      </group>
      {[-1, 1].map(side => {
        const open = Math.max(0, Math.min(1, t * 2.2 - 1.1));
        return (
          <group key={side} position={[x + 0.5 + side * (0.02 + open * 0.17), y + 0.1 + drop(0.3), z + 0.35 + side * open * 0.06]} rotation={[-0.12, side * open * 0.3, side * open * 0.08]}>
            <mesh castShadow><cylinderGeometry args={[0.46, 0.46, 0.07, 32, 1, false, side > 0 ? 0 : Math.PI, Math.PI]} /><meshStandardMaterial color="#33261e" roughness={0.6} side={THREE.DoubleSide} /></mesh>
            <mesh rotation={[Math.PI / 2, 0, side > 0 ? -Math.PI / 2 : Math.PI / 2]} position={[0, 0.04, 0]}><torusGeometry args={[0.44, 0.032, 8, 32, Math.PI]} /><meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} /></mesh>
            {[0.6, 2.5].map(k => <mesh key={k} position={[side * Math.sin(k) * 0.24, 0.07, Math.cos(k) * 0.24]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} /></mesh>)}
          </group>
        );
      })}
    </>
  );
};

// Rocky walls of a narrow pass along Z.
export const Gorge: React.FC<{z0: number; z1: number; gap?: number}> = ({z0, z1, gap = 7}) => {
  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 2); const p = g.attributes.position; const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.75 + 0.5 * rnd(Math.round(v.x * 40) * 7 + Math.round(v.y * 40) * 13 + Math.round(v.z * 40)); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
    g.computeVertexNormals(); return g;
  }, []);
  const rocks = useMemo(() => Array.from({length: 130}).map((_, i) => {
    const side = i % 2 ? 1 : -1, z = z0 + rnd(i + 3) * (z1 - z0), s = 2 + rnd(i + 4) * 4.5;
    const x = side * (gap + s * 0.8 + rnd(i + 5) * 7 + 2.5 * Math.sin(z * 0.11));
    return {p: [x, height(x, z) + s * (0.3 + rnd(i + 6) * 0.9), z] as [number, number, number], s: [s, s * (1 + rnd(i + 7)), s] as [number, number, number], r: [rnd(i) * 0.4, rnd(i + 1) * 6, rnd(i + 2) * 0.4] as [number, number, number], c: ['#a8794c', '#c29360', '#8c6240', '#b98a58'][i % 4]};
  }), [z0, z1, gap]);
  return <>{rocks.map((r, i) => <mesh key={i} geometry={geo} position={r.p} scale={r.s} rotation={r.r} castShadow receiveShadow><meshStandardMaterial color={r.c} roughness={0.96} flatShading /></mesh>)}</>;
};

export const Boulder: React.FC<{position: [number, number, number]; s: [number, number, number]; ry?: number; color?: string}> = ({position, s, ry = 0, color = '#9a7650'}) => (
  <mesh position={position} scale={s} rotation={[0, ry, 0]} castShadow receiveShadow><dodecahedronGeometry args={[1, 1]} /><meshStandardMaterial color={color} roughness={0.96} flatShading /></mesh>
);

export const PlantedSword: React.FC<{position: [number, number, number]; rz?: number}> = ({position, rz = 0.08}) => (
  <group position={position} rotation={[0, 0, rz]}>
    <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[0.085, 0.95, 0.018]} /><meshStandardMaterial color="#d5d9de" metalness={0.9} roughness={0.22} /></mesh>
    <mesh position={[0, 0.95, 0]} castShadow><boxGeometry args={[0.36, 0.055, 0.07]} /><meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.3} /></mesh>
    <mesh position={[0, 1.09, 0]}><cylinderGeometry args={[0.032, 0.032, 0.24, 10]} /><meshStandardMaterial color="#5a2a1a" /></mesh>
    <mesh position={[0, 1.24, 0]}><sphereGeometry args={[0.055, 12, 10]} /><meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.3} /></mesh>
    <mesh position={[0.07, 0.83, 0.03]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.05, 0.42, 0.008]} /><meshStandardMaterial color="#c2451a" side={THREE.DoubleSide} /></mesh>
  </group>
);

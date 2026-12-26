import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Assets} from './assets';
import {Model} from './models';
import {canvasTex, rnd} from './util';

const carpet = () => canvasTex(1024, 1024, g => {
  g.fillStyle = '#5e1418'; g.fillRect(0, 0, 1024, 1024);
  const frame = (m: number, w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.strokeRect(m, m, 1024 - 2 * m, 1024 - 2 * m); };
  frame(16, 30, '#1d2a4a'); frame(42, 10, '#c99b4a'); frame(92, 56, '#27365c'); frame(130, 10, '#c99b4a');
  for (let i = 0; i < 26; i++) for (const [x, y] of [[60 + i * 36, 92], [60 + i * 36, 932], [92, 60 + i * 36], [932, 60 + i * 36]]) { g.fillStyle = i % 2 ? '#d8b36a' : '#8e2a24'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); }
  for (let x = 170; x < 880; x += 62) for (let y = 170; y < 880; y += 62) { g.fillStyle = '#c99b4a'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = '#20355a'; for (let a = 0; a < 4; a++) { g.beginPath(); g.ellipse(x + Math.cos(a * 1.57) * 15, y + Math.sin(a * 1.57) * 15, 9, 4, a * 1.57, 0, 7); g.fill(); } }
  for (const [r, c] of [[230, '#c99b4a'], [215, '#1d2a4a'], [170, '#d8c9a0'], [150, '#8e2a24'], [80, '#c99b4a'], [62, '#27365c']] as [number, string][]) {
    g.fillStyle = c; g.beginPath();
    for (let i = 0; i <= 64; i++) { const a = (i / 64) * 6.283, k = r * (1 + 0.09 * Math.abs(Math.sin(a * 8))); g.lineTo(512 + Math.cos(a) * k, 512 + Math.sin(a) * k); }
    g.fill();
  }
});

const mapTex = () => canvasTex(1200, 800, g => {
  g.fillStyle = '#d9bd86'; g.fillRect(0, 0, 1200, 800);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(120,80,40,${rnd(i) * 0.09})`; g.beginPath(); g.arc(rnd(i + 1) * 1200, rnd(i + 2) * 800, rnd(i + 3) * 40, 0, 7); g.fill(); }
  g.strokeStyle = '#7a4a24'; g.lineWidth = 3; g.strokeRect(30, 30, 1140, 740); g.strokeRect(44, 44, 1112, 712);
  for (let i = 0; i < 90; i++) { const x = 180 + rnd(i + 40) * 420, y = 260 + rnd(i + 41) * 420; g.beginPath(); g.moveTo(x - 22, y + 14); g.lineTo(x, y - 18 - rnd(i) * 12); g.lineTo(x + 22, y + 14); g.stroke(); }
  g.strokeStyle = '#4a6a74'; g.lineWidth = 6; g.beginPath(); g.moveTo(120, 150); for (let x = 120; x < 1100; x += 80) g.lineTo(x, 150 + x * 0.42 + Math.sin(x * 0.02) * 40); g.stroke();
  g.setLineDash([18, 12]); g.strokeStyle = '#8e1d14'; g.lineWidth = 7; g.beginPath(); g.moveTo(930, 230); g.quadraticCurveTo(700, 240, 560, 380); g.quadraticCurveTo(460, 470, 350, 500); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#4a2410'; g.font = 'bold 44px DejaVu Serif';
  for (const [t, x, y] of [['AJMER', 880, 205], ['MANDALGARH', 610, 330], ['HALDIGHATI', 250, 468], ['GOGUNDA', 170, 560]] as [string, number, number][]) { g.fillText(t, x, y); g.beginPath(); g.arc(x + 40, y + 28, 10, 0, 7); g.fill(); }
});

const stoneTex = (base: string) => canvasTex(512, 512, g => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,220,190' : '60,20,10'},${rnd(i + 1) * 0.16})`; g.fillRect(rnd(i + 2) * 512, rnd(i + 3) * 512, 2 + rnd(i + 4) * 6, 2); }
});

const jali = () => canvasTex(256, 512, g => {
  g.fillStyle = '#6b2f1f'; g.fillRect(0, 0, 256, 512);
  g.globalCompositeOperation = 'destination-out';
  for (let y = 18; y < 505; y += 28) for (let x = 18 + ((y / 28) % 2) * 14; x < 245; x += 28) {
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.39, r = i % 2 ? 11 : 7; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill();
  }
});

const archShape = (w: number, spring: number, top: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 - 0.2, spring); s.lineTo(-w / 2 - 0.2, top); s.lineTo(w / 2 + 0.2, top); s.lineTo(w / 2 + 0.2, spring); s.lineTo(w / 2, spring);
  const lobes = 9;
  for (let i = 1; i <= lobes; i++) {
    const t = i / lobes, a = Math.PI * t, pa = Math.PI * (t - 0.5 / lobes);
    const rise = (top - spring) * 0.72;
    const pt = (q: number, k: number) => [Math.cos(q) * (w / 2) * k, spring + Math.sin(q) ** 0.8 * rise * k] as const;
    s.quadraticCurveTo(...pt(pa, 0.86), ...pt(a, 1));
  }
  s.lineTo(-w / 2 - 0.2, spring);
  return s;
};

export const Court: React.FC<{a: Assets; f: number}> = ({a, f}) => {
  const m = useMemo(() => {
    const profile = [[0.34, 0], [0.36, 0.12], [0.27, 0.2], [0.3, 0.45], [0.2, 0.62], [0.19, 2.6], [0.17, 3.0], [0.24, 3.08], [0.18, 3.16], [0.34, 3.38], [0.36, 3.5]].map(p => new THREE.Vector2(p[0], p[1]));
    const col = new THREE.LatheGeometry(profile, 24);
    const p = col.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (y > 0.6 && y < 3.0) { const k = 1 + 0.07 * Math.abs(Math.sin(Math.atan2(z, x) * 8)); p.setXYZ(i, x * k, y, z * k); }
    }
    col.computeVertexNormals();
    return {
      col, arch: new THREE.ExtrudeGeometry(archShape(2.45, 3.45, 4.7), {depth: 0.3, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, curveSegments: 8}),
      red: new THREE.MeshStandardMaterial({map: stoneTex('#8e4a32'), roughness: 0.75}),
      cream: new THREE.MeshStandardMaterial({map: stoneTex('#c6a67c'), roughness: 0.7}),
      brass: new THREE.MeshStandardMaterial({color: '#b98a36', metalness: 0.9, roughness: 0.32}),
      wood: new THREE.MeshStandardMaterial({color: '#4a2413', roughness: 0.55}),
      carpet: new THREE.MeshStandardMaterial({map: carpet(), roughness: 0.95}),
      map: new THREE.MeshStandardMaterial({map: mapTex(), roughness: 0.85}),
      jali: new THREE.MeshStandardMaterial({map: jali(), transparent: true, alphaTest: 0.5, roughness: 0.8}),
      floor: new THREE.MeshStandardMaterial({map: stoneTex('#8a6a52'), roughness: 0.35, metalness: 0.1}),
    };
  }, []);
  return (
    <>
      <color attach="background" args={['#1a0d08']} />
      <fog attach="fog" args={['#2a150b', 12, 34]} />
      <hemisphereLight args={['#ffd9a8', '#2a140a', 0.55]} />
      <directionalLight position={[-9, 7.5, 2]} intensity={2.7} color="#ffc27a" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-normalBias={0.02} />
      <directionalLight position={[5, 3, 7]} intensity={0.75} color="#ffe2c4" />
      <pointLight position={[2.6, 2.3, -1.4]} color="#ff9a3c" intensity={9 + Math.sin(f * 0.6)} distance={9} />
      <pointLight position={[-2.8, 2.3, -2.2]} color="#ff9a3c" intensity={8 + Math.sin(f * 0.8)} distance={9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.floor} receiveShadow><planeGeometry args={[30, 30]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.5]} material={m.carpet} receiveShadow><planeGeometry args={[6.4, 9]} /></mesh>
      {[-6.6, -3.9, 3.9, 6.6].flatMap(x => [-5.5, -2.6, 0.3, 3.2].map(z => <mesh key={`${x}_${z}`} geometry={m.col} material={m.red} position={[x, 0, z]} castShadow receiveShadow />))}
      {[-3.9, -1.3, 1.3, 3.9].map(x => <mesh key={x} geometry={m.col} material={m.cream} position={[x, 0, -5.6]} castShadow receiveShadow />)}
      {[-2.6, 0, 2.6, -5.25, 5.25].map(x => <mesh key={'a' + x} geometry={m.arch} material={m.cream} position={[x, 0, -5.75]} castShadow />)}
      {[-3.9, 3.9].flatMap(x => [-4.05, -1.15, 1.75].map(z => <mesh key={`s${x}${z}`} geometry={m.arch} material={m.red} position={[x - 0.15, 0, z]} rotation={[0, Math.PI / 2, 0]} scale={[1.16, 1, 1]} castShadow />))}
      <mesh position={[0, 5, -5.7]} material={m.red}><boxGeometry args={[16, 0.7, 0.6]} /></mesh>
      <mesh position={[0, 4.72, -5.4]} material={m.brass}><boxGeometry args={[16, 0.08, 0.1]} /></mesh>
      {/* light behind pierced screens */}
      {[-2.6, 0, 2.6, -5.25, 5.25].map(x => (
        <group key={'j' + x} position={[x, 2.1, -6.9]}>
          <mesh><planeGeometry args={[2.4, 4.2]} /><meshBasicMaterial color={[1.25, 0.78, 0.4] as any} /></mesh>
          <mesh position={[0, 0, 0.05]} material={m.jali}><planeGeometry args={[2.4, 4.2]} /></mesh>
        </group>
      ))}
      {[-6, -2.3, 2.3, 6].map((x, i) => <mesh key={'d' + x} position={[x * 1.02, 3.55, -5.35]} castShadow><cylinderGeometry args={[0.34, 0.5, 2.3, 18, 1, true]} /><meshStandardMaterial color={i % 2 ? '#7c1a1e' : '#1f3a34'} side={THREE.DoubleSide} roughness={0.9} /></mesh>)}
      {[[2.6, -1.4], [-2.8, -2.2]].map(([x, z]) => (
        <group key={x} position={[x, 0, z]}>
          <mesh position={[0, 0.85, 0]} material={m.brass} castShadow><cylinderGeometry args={[0.04, 0.16, 1.7, 12]} /></mesh>
          <mesh position={[0, 1.75, 0]} material={m.brass}><cylinderGeometry args={[0.22, 0.09, 0.14, 16]} /></mesh>
          <mesh position={[0, 1.95 + Math.sin(f * 0.7 + x) * 0.015, 0]} scale={[1, 1.9 + 0.25 * Math.sin(f * 0.9 + z), 1]}><sphereGeometry args={[0.075, 10, 8]} /><meshBasicMaterial color={[5, 2.2, 0.5] as any} /></mesh>
        </group>
      ))}
      {/* map table */}
      <group position={[0.15, 0, 0.55]}>
        <mesh position={[0, 0.8, 0]} material={m.wood} castShadow receiveShadow><boxGeometry args={[2.3, 0.09, 1.35]} /></mesh>
        <mesh position={[0, 0.851, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.map} receiveShadow><planeGeometry args={[2.05, 1.2]} /></mesh>
        {[[-1.02, -0.57], [1.02, -0.57], [-1.02, 0.57], [1.02, 0.57]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.4, z]} material={m.wood} castShadow><cylinderGeometry args={[0.07, 0.045, 0.8, 12]} /></mesh>)}
        {[[-0.55, 0.12], [-0.4, 0.22], [0.45, -0.25]].map(([x, z], i) => <mesh key={i} position={[x, 0.91, z]} material={m.brass} castShadow><coneGeometry args={[0.04, 0.12, 10]} /></mesh>)}
      </group>
      <Model a={a.akbar} frame={f > 60 ? 1 : 0} position={[0, 0, -0.55]} ry={-0.08} />
      <Model a={a.court0} position={[-2.0, 0, -0.2]} ry={0.75} />
      <Model a={a.court1} position={[1.95, 0, -0.5]} ry={-0.8} />
      <Model a={a.court2} position={[-1.7, 0, -2.5]} ry={0.35} />
      <Model a={a.court3} position={[1.55, 0, -2.3]} ry={-0.35} />
      {/* shafts of light */}
      {[0, 1, 2].map(i => <mesh key={i} position={[-4 + i * 1.4, 2.6, -2.5 + i * 0.8]} rotation={[0, 0.3, -0.75]}><planeGeometry args={[0.55, 8]} /><meshBasicMaterial color="#ffc87a" transparent opacity={0.018} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
    </>
  );
};

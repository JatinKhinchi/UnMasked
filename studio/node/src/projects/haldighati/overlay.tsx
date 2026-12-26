import React from 'react';
import {AbsoluteFill} from 'remotion';
import {seg} from './util';

const Label: React.FC<{f: number; a: number; b: number; title: string; sub: string}> = ({f, a, b, title, sub}) => {
  const o = seg(f, a, a + 10) * (1 - seg(f, b - 8, b));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 96, bottom: 92, opacity: o, transform: `translateX(${(1 - seg(f, a, a + 16)) * -30}px)`, textShadow: '0 2px 12px rgba(0,0,0,0.95)'}}>
      <div style={{width: 200 * seg(f, a, a + 24), height: 3, background: '#d7ac54', marginBottom: 12}} />
      <div style={{color: '#f8e9c0', font: '700 48px "DejaVu Serif", serif', letterSpacing: 3}}>{title}</div>
      <div style={{color: '#e1b961', font: '600 25px Inter, sans-serif', letterSpacing: 5, marginTop: 6}}>{sub}</div>
    </div>
  );
};

export const Overlay: React.FC<{frame: number}> = ({frame: f}) => {
  const flash = Math.max(0, 1 - Math.abs(f - 120) / 10);
  const dip = [240, 360, 510].reduce((m, c) => Math.max(m, 1 - Math.abs(f - c) / 5), 0);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#f4c98a', opacity: flash}} />
      <AbsoluteFill style={{background: '#000', opacity: Math.max(dip * 0.85, 1 - seg(f, 0, 14), seg(f, 588, 600) * 0.9)}} />
      <Label f={f} a={10} b={104} title="EMPEROR AKBAR" sub="THE MUGHAL COURT · 1576" />
      <Label f={f} a={136} b={232} title="MAHARANA PRATAP" sub="WITH CHETAK · HALDIGHATI" />
      <Label f={f} a={272} b={352} title="RAJA MAN SINGH I" sub="COMMANDER OF THE IMPERIAL ARMY" />
      <Label f={f} a={368} b={450} title="18 JUNE 1576" sub="THE BATTLE OF HALDIGHATI" />
      {f >= 528 && (
        <div style={{position: 'absolute', top: 92, width: '100%', textAlign: 'center', opacity: seg(f, 528, 555), textShadow: '0 3px 18px rgba(0,0,0,0.9)'}}>
          <div style={{color: '#f8e9c0', font: '700 70px "DejaVu Serif", serif', letterSpacing: 12}}>HALDIGHATI</div>
          <div style={{color: '#e1b961', font: '600 27px Inter, sans-serif', letterSpacing: 9, marginTop: 8}}>A LEGACY THAT ENDURES</div>
        </div>
      )}
      <div style={{position: 'absolute', right: 40, bottom: 26, color: 'rgba(248,233,192,0.7)', font: '500 20px Inter, sans-serif', letterSpacing: 2, textShadow: '0 1px 4px #000'}}>Illustrative 3D reconstruction</div>
    </AbsoluteFill>
  );
};

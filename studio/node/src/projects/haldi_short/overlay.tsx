import React from 'react';
import {AbsoluteFill, staticFile, useVideoConfig, delayRender, continueRender} from 'remotion';
import {seg} from '../haldighati/util';
import {CUTS} from './shots';

const fontHandle = delayRender('font');
new FontFace('Lora', `url(${staticFile('fonts/Lora.ttf')})`, {weight: '400 700'}).load().then(f => { (document.fonts as any).add(f); continueRender(fontHandle); });

// [start s, end s, text]; *word* is gold. Single line only.
export const CAPS: [number, number, string][] = [
  [0.0, 1.75, 'So who actually *won*'], [1.75, 3.55, 'the battle of *Haldighati?*'],
  [3.78, 5.0, '*Akbar\'s* empire'], [5.0, 6.55, 'was spreading fast.'],
  [6.68, 9.45, 'Many Rajput states joined him,'], [9.5, 11.25, 'but *Maharana Pratap*'], [11.25, 12.95, 'refused to bow.'],
  [13.38, 15.45, '*18 June 1576.*'], [15.45, 16.55, '*Haldighati.*'],
  [16.65, 19.15, 'Facing him: a huge Mughal army'], [19.15, 21.3, 'led by *Man Singh* of Amber.'],
  [21.5, 24.05, 'With Pratap: *Bhil* warriors'], [24.05, 26.2, 'and general *Hakim Khan Sur.*'],
  [26.9, 28.55, "Mewar's first charge"], [28.55, 30.3, 'shattered the Mughal lines.'],
  [30.5, 32.15, '*Maharana Pratap,*'], [32.15, 33.45, 'with one stroke of his sword,'], [33.45, 35.6, 'cut Mughal chief *Bahlol Khan*'], [35.75, 37.0, 'and even his horse'], [37.0, 38.55, 'into *two halves.*'],
  [38.75, 40.05, '*Chetak* planted his hooves'], [40.05, 41.35, 'on *Man Singh\'s* elephant'], [41.45, 43.45, 'and Pratap hurled his spear.'],
  [43.6, 45.0, '*Man Singh* survived.'], [45.05, 46.95, '*Chetak* was wounded.'],
  [47.2, 48.6, 'The tide began to turn.'], [48.65, 51.0, 'Then *Jhala Man* took charge,'], [51.05, 52.65, 'gave his life,'], [52.65, 54.7, 'and bought Pratap time to leave.'],
  [55.25, 57.05, 'The Mughals held the field,'], [57.05, 59.9, 'but Pratap: never caught, never *bowed.*'],
  [60.5, 61.95, 'Later, he won back'], [61.95, 63.4, 'much of *Mewar.*'],
  [63.45, 65.45, 'Now you tell us...'], [65.55, 67.65, 'Who *really* won?'],
  [67.8, 70.75, 'For the full Haldighati story,'], [70.75, 74.1, 'watch our full *long video.*'],
  [74.35, 76.0, '*Like* this video,'], [76.0, 79.2, 'and *subscribe* to the channel!'],
];
const gold = '#f2c96a', ivory = '#fbf2dd';
const shadow = '0 3px 6px rgba(0,0,0,0.95), 0 0 22px rgba(0,0,0,0.85), 0 0 3px #000';

const Caption: React.FC<{t: number}> = ({t}) => {
  const c = CAPS.find(x => t >= x[0] && t < x[1]);
  if (!c) return null;
  const plain = c[2].replace(/\*/g, '');
  const size = Math.min(66, Math.floor(1780 / plain.length));
  const o = Math.min(1, (t - c[0]) / 0.14, (c[1] - t) / 0.1);
  let g = false;
  return (
    <div style={{position: 'absolute', top: 1385, left: 0, width: 1080, textAlign: 'center', whiteSpace: 'nowrap', font: `700 ${size}px Lora, serif`, color: ivory, textShadow: shadow, opacity: o, transform: `scale(${0.95 + 0.05 * Math.min(1, (t - c[0]) / 0.18)})`}}>
      {c[2].split(/(\*)/).map((p, i) => { if (p === '*') { g = !g; return null; } return <span key={i} style={{color: g ? gold : ivory}}>{p}</span>; })}
    </div>
  );
};

const Thumb: React.FC = () => <svg width="74" height="74" viewBox="0 0 24 24"><path fill="currentColor" d="M2 10h4v11H2zM8 21h9.2c.9 0 1.7-.6 1.9-1.5l2-7c.3-1.3-.6-2.5-1.9-2.5H14l.8-4.2C15.100 4.300 13.900 3 12.800 3L8 10.400z" /></svg>;
const Buttons: React.FC<{t: number}> = ({t}) => {
  if (t < 74.4) return null;
  const pop = (a: number) => { const x = seg(t * 30, a * 30, (a + 0.35) * 30); return x * (1 + 0.18 * Math.sin(Math.PI * x)); };
  const press = (a: number) => 1 - 0.12 * Math.max(0, 1 - Math.abs(t - a) / 0.15);
  return (
    <div style={{position: 'absolute', top: 260, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 42}}>
      <div style={{width: 150, height: 150, borderRadius: 75, display: 'flex', alignItems: 'center', justifyContent: 'center', background: t > 75.5 ? gold : 'rgba(20,8,4,0.78)', color: t > 75.5 ? '#2a1206' : ivory, border: `4px solid ${gold}`, transform: `scale(${pop(74.45) * press(75.5)})`}}><Thumb /></div>
      <div style={{padding: '28px 66px', borderRadius: 70, background: t > 77.1 ? 'rgba(60,40,30,0.92)' : '#c4231c', color: '#fff', font: '700 56px Lora, serif', letterSpacing: 3, transform: `scale(${pop(76.1) * press(77.1)})`, boxShadow: '0 10px 30px rgba(0,0,0,0.6)'}}>{t > 77.1 ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}</div>
    </div>
  );
};

export const Overlay: React.FC<{frame: number}> = ({frame: f}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const t = f / fps;
  let flash = 0, dip = 0;
  for (const c of CUTS) {
    const d = Math.abs(f - Math.round(c.at * fps));
    if (c.fade === 'flash') flash = Math.max(flash, 1 - d / 6);
    if (c.fade === 'dip') dip = Math.max(dip, 1 - d / 5);
  }
  // a short white blink on the frame the blade lands (shots.tsx HIT)
  const hitF = Math.round(35.75 * fps) + 18;
  if (f >= hitF && f < hitF + 4) flash = Math.max(flash, 0.5 * (1 - (f - hitF) / 4));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.34) 0%, transparent 22%, transparent 62%, rgba(0,0,0,0.5) 74%, rgba(0,0,0,0.12) 90%)'}} />
      <AbsoluteFill style={{background: '#fbd9a0', opacity: flash * 0.92}} />
      <AbsoluteFill style={{background: '#000', opacity: Math.max(dip * 0.85, seg(f, durationInFrames - 8, durationInFrames) * 0.9)}} />
      <Buttons t={t} />
      <Caption t={t} />
    </AbsoluteFill>
  );
};

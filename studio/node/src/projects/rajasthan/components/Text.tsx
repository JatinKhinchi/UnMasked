import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import gsap from 'gsap';
import {C, seg} from './util';

export const ChapterTag: React.FC<{title: string; sub: string; from?: number; to?: number}> = ({title, sub, from = 10, to = 130}) => {
  const f = useCurrentFrame();
  const a = seg(f, from, from + 20) * (1 - seg(f, to - 15, to));
  return (
    <div style={{position: 'absolute', left: 110, bottom: 130, opacity: a, transform: `translateX(${(1 - seg(f, from, from + 25)) * -40}px)`}}>
      <div style={{width: 260 * seg(f, from, from + 35), height: 3, background: C.gold, marginBottom: 16}} />
      <div style={{color: C.light, font: '700 58px "DejaVu Serif", serif', letterSpacing: 4, textShadow: '0 3px 14px #000'}}>{title}</div>
      <div style={{color: C.gold, font: '500 28px Inter, sans-serif', letterSpacing: 6, marginTop: 8, textShadow: '0 2px 8px #000'}}>{sub}</div>
    </div>
  );
};

// GSAP timeline seeked by the Remotion frame clock: letters rise one by one.
export const RevealLine: React.FC<{text: string; delay: number; size: number; color: string; spacing: number}> = ({text, delay, size, color, spacing}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const chars = text.split('');
  const state = useMemo(() => chars.map(() => ({y: 46, o: 0})), [text]);
  const tl = useMemo(() => gsap.timeline({paused: true}).to(state, {y: 0, o: 1, duration: 0.7, stagger: 0.028, ease: 'power3.out'}), [state]);
  tl.time(Math.max(0, f / fps - delay));
  return (
    <div style={{font: `700 ${size}px "DejaVu Serif", serif`, color, letterSpacing: spacing, whiteSpace: 'pre', textAlign: 'center', textShadow: '0 4px 22px rgba(0,0,0,0.85)'}}>
      {chars.map((ch, i) => <span key={i} style={{display: 'inline-block', opacity: state[i].o, transform: `translateY(${state[i].y}px)`}}>{ch}</span>)}
    </div>
  );
};

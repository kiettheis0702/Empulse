import React, {useEffect, useState} from 'react';
import {
  cancelRender, continueRender, delayRender, Img, spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';

// Green Empire English palette.
export const C = {
  bg: '#EAF7EE', bg2: '#D6F0DE', ink: '#0B3B2A', green: '#16A34A', deep: '#0F5C3A', night: '#08301F',
  lime: '#C6F432', mint: '#BFEBD0', yellow: '#FFD43B', red: '#E5484D', white: '#FFFFFF', muted: '#4F7A65',
  paper: '#FFFFFF',
};
export const FONT = 'BVP, sans-serif';

// TikTok-safe content box on a 1080x1920 canvas. Nothing with text leaves it.
export const SAFE = {x: 80, y: 250, w: 860, h: 1150};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const easeOut = (p: number) => 1 - Math.pow(1 - clamp(p), 3);
export const easeInOut = (p: number) => {const v = clamp(p); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;};
export const prog = (t: number, start: number, dur = .5) => easeOut((t - start) / dur);
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export function useT() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {t: frame / fps, frame, fps};
}

/** Spring 0→1 (overshoots) starting at `start` seconds of the local sequence. */
export function usePop() {
  const {frame, fps} = useT();
  return (start: number, damping = 11, stiffness = 170) =>
    spring({frame: frame - Math.round(start * fps), fps, config: {damping, stiffness, mass: .6}});
}

export function useFonts() {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const list: [string, string][] = [['500', 'Medium'], ['700', 'Bold'], ['800', 'ExtraBold'], ['900', 'Black']];
    Promise.all(list.map(async ([w, f]) => {
      const face = new FontFace('BVP', `url("${staticFile(`fonts/BeVietnamPro-${f}.ttf`)}")`, {weight: w});
      await face.load();
      document.fonts.add(face);
    })).then(() => continueRender(handle)).catch(cancelRender);
  }, [handle]);
}

export const Box: React.FC<{x?: number; y?: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode}> =
  ({x = 0, y = 0, w, h, style, children}) =>
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...style}}>{children}</div>;

/** Scene enter/exit: slide from the right, leave to the left. */
export const Shell: React.FC<{dur: number; children: React.ReactNode; noEnter?: boolean}> = ({dur, children, noEnter}) => {
  const {t} = useT();
  const pin = noEnter ? 1 : prog(t, 0, .45);
  const pout = easeInOut((t - (dur - .35)) / .35);
  const x = (1 - pin) * 140 - pout * 160;
  return <div style={{position: 'absolute', left: SAFE.x, top: SAFE.y, width: SAFE.w, height: SAFE.h,
    transform: `translateX(${x}px) scale(0.95)`, transformOrigin: '0 0', opacity: Math.min(pin, 1 - pout)}}>{children}</div>;
};

export const Tile: React.FC<{children: React.ReactNode; bg?: string; color?: string; size?: number; p?: number;
  rot?: number; style?: React.CSSProperties; edge?: string}> =
  ({children, bg = C.ink, color = C.white, size = 56, p = 1, rot = 0, style, edge}) =>
    <span style={{display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: bg, color,
      fontWeight: 900, fontSize: size, lineHeight: 1.05, padding: `${size * .2}px ${size * .34}px`, borderRadius: size * .32,
      boxShadow: `0 ${size * .13}px 0 ${edge || 'rgba(8,48,31,.35)'}`, transform: `scale(${p}) rotate(${rot}deg)`,
      opacity: clamp(p * 1.5), whiteSpace: 'nowrap', ...style}}>{children}</span>;

export const Label: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> =
  ({children, color = C.muted, size = 28, style}) =>
    <div style={{fontWeight: 800, fontSize: size, letterSpacing: 3, color, textTransform: 'uppercase', ...style}}>{children}</div>;

/** Chapter tag at the top of each content scene. */
export const Tag: React.FC<{n: string; text: string}> = ({n, text}) => {
  const pop = usePop();
  const p = pop(.05);
  return <div style={{display: 'flex', alignItems: 'center', gap: 16, transform: `translateY(${(1 - p) * -30}px)`, opacity: clamp(p)}}>
    <span style={{background: C.green, color: C.white, fontWeight: 900, fontSize: 30, borderRadius: 14, padding: '6px 16px'}}>{n}</span>
    <span style={{fontWeight: 800, fontSize: 30, color: C.deep, letterSpacing: 1}}>{text}</span>
  </div>;
};

/** Marker-pen highlight that sweeps left to right. */
export const Mark: React.FC<{p: number; color?: string; children: React.ReactNode}> = ({p, color = C.yellow, children}) =>
  <span style={{backgroundImage: `linear-gradient(${color}, ${color})`, backgroundRepeat: 'no-repeat',
    backgroundSize: `${clamp(p) * 100}% 42%`, backgroundPosition: '0 88%', padding: '0 4px', borderRadius: 6}}>{children}</span>;

/** Character reveal (type-on). */
export const Type: React.FC<{text: string; p: number}> = ({text, p}) => {
  const n = Math.round(text.length * clamp(p));
  return <>{text.slice(0, n)}<span style={{opacity: 0}}>{text.slice(n)}</span></>;
};

export const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties; p?: number; bg?: string}> =
  ({children, style, p = 1, bg = C.paper}) =>
    <div style={{background: bg, borderRadius: 34, padding: '30px 36px', boxShadow: '0 14px 0 rgba(11,59,42,.12), 0 24px 50px rgba(11,59,42,.12)',
      border: `3px solid ${C.ink}`, transform: `translateY(${(1 - p) * 70}px) scale(${mix(.94, 1, p)})`, opacity: clamp(p * 1.4), ...style}}>{children}</div>;

export const Sticker: React.FC<{name: string; x: number; y: number; w: number; start?: number; flip?: boolean; bob?: number; tilt?: number}> =
  ({name, x, y, w, start = 0, flip, bob = 1, tilt = 0}) => {
    const {t} = useT();
    const pop = usePop();
    const p = pop(start, 10, 140);
    const wob = Math.sin((t - start) * 2.4) * 8 * bob;
    const rot = Math.sin((t - start) * 1.7) * 2 * bob + tilt;
    return <div style={{position: 'absolute', left: x, top: y, width: w, transformOrigin: '50% 100%',
      transform: `translateY(${(1 - p) * 260 + wob}px) scale(${mix(.6, 1, p)}) rotate(${rot}deg) scaleX(${flip ? -1 : 1})`,
      opacity: clamp(p * 2), filter: 'drop-shadow(0 18px 18px rgba(8,48,31,.25))'}}>
      <Img src={staticFile(`stickers/${name}.png`)} style={{width: '100%', display: 'block'}}/>
    </div>;
  };

export const Bubble: React.FC<{x: number; y: number; p: number; children: React.ReactNode; tail?: 'left' | 'right'; bg?: string; color?: string; size?: number}> =
  ({x, y, p, children, tail = 'left', bg = C.white, color = C.ink, size = 34}) =>
    <div style={{position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: tail === 'left' ? '10% 100%' : '90% 100%',
      opacity: clamp(p * 2), background: bg, color, fontWeight: 900, fontSize: size, padding: '16px 26px', borderRadius: 30,
      border: `3px solid ${C.ink}`, whiteSpace: 'nowrap', boxShadow: '0 8px 0 rgba(11,59,42,.18)'}}>
      {children}
      <div style={{position: 'absolute', bottom: -20, [tail]: 34, width: 30, height: 30, background: bg,
        borderRight: `3px solid ${C.ink}`, borderBottom: `3px solid ${C.ink}`, transform: 'rotate(45deg) skew(8deg,8deg)'}}/>
    </div>;

export const Arrow: React.FC<{w?: number; color?: string; p?: number}> = ({w = 70, color = C.green, p = 1}) =>
  <svg width={w} height={w * .55} viewBox="0 0 100 55" style={{opacity: clamp(p), transform: `translateX(${(1 - p) * -20}px)`}}>
    <path d="M4 27 H84 M62 6 L88 27 L62 48" fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;

export const Check: React.FC<{size?: number; p?: number}> = ({size = 54, p = 1}) =>
  <svg width={size} height={size} viewBox="0 0 60 60" style={{transform: `scale(${p})`, flexShrink: 0}}>
    <circle cx="30" cy="30" r="28" fill={C.green}/>
    <path d="M17 31 L26 40 L44 21" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray={45} strokeDashoffset={45 * (1 - clamp(p))}/>
  </svg>;

export const Cross: React.FC<{size?: number; p?: number}> = ({size = 54, p = 1}) =>
  <svg width={size} height={size} viewBox="0 0 60 60" style={{transform: `scale(${clamp(p * 1.3, 0, 1.15)})`, flexShrink: 0}}>
    <circle cx="30" cy="30" r="28" fill={C.red}/>
    <path d="M19 19 L41 41 M41 19 L19 41" stroke="#fff" strokeWidth={7} strokeLinecap="round"/>
  </svg>;

/** Big rubber stamp that slams down. */
export const Stamp: React.FC<{p: number; children: React.ReactNode; color?: string; rot?: number}> = ({p, children, color = C.red, rot = -8}) =>
  <div style={{display: 'inline-block', border: `7px solid ${color}`, color, fontWeight: 900, fontSize: 64, padding: '8px 30px',
    borderRadius: 18, transform: `scale(${mix(2.4, 1, easeOut(p))}) rotate(${rot}deg)`, opacity: clamp(p * 3), letterSpacing: 2,
    background: 'rgba(255,255,255,.88)'}}>{children}</div>;

/** Strike line drawn across inline content. */
export const Strike: React.FC<{p: number; children: React.ReactNode; color?: string}> = ({p, children, color = C.red}) =>
  <span style={{position: 'relative', display: 'inline-block'}}>{children}
    <span style={{position: 'absolute', left: -6, top: '52%', height: 8, borderRadius: 4, background: color,
      width: `calc(${clamp(p) * 100}% + 12px)`, transform: 'rotate(-6deg)'}}/></span>;

/** Empire crown (cropped from the original logo, not redrawn). */
export const Crown: React.FC<{w: number; style?: React.CSSProperties}> = ({w, style}) =>
  <Img src={staticFile('crown.png')} style={{width: w, display: 'block', ...style}}/>;

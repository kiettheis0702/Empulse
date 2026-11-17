import React, {createContext, useContext, useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, Img, spring, staticFile} from 'remotion';

// Notebook-on-a-green-desk look. Print font for exam sentences, handwriting for notes.
export const C = {
  desk: '#1D5A3C', deskDark: '#123F29', paper: '#F7FCF6', grid: 'rgba(30,130,75,.13)',
  ink: '#13392A', pen: '#1E9E55', red: '#E0453A', blue: '#2F6FD6', muted: '#5D7D6C',
  hlYellow: 'rgba(255,224,64,.78)', hlGreen: 'rgba(140,232,110,.75)', hlPink: 'rgba(255,150,190,.6)',
  noteYellow: '#FFE45C', noteLime: '#CDF27D', notePink: '#FFC2D3', noteBlue: '#BDE3FF', white: '#FFFFFF',
};
export const PRINT = 'BVP, sans-serif';
export const HAND = 'Hand, cursive';
export const FPS = 30;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const easeOut = (p: number) => 1 - Math.pow(1 - clamp(p), 3);
export const easeInOut = (p: number) => {const v = clamp(p); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;};
export const prog = (t: number, start: number, dur = .5) => easeOut((t - start) / dur);
export const pop = (t: number, start: number, damping = 11, stiffness = 170) =>
  spring({frame: Math.round((t - start) * FPS), fps: FPS, config: {damping, stiffness, mass: .6}});

/** Page-local time, provided by each notebook page. */
export const TimeCtx = createContext(0);
export const useLocal = () => useContext(TimeCtx);

export function useFonts() {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const list: [string, string, string][] = [
      ['BVP', '700', 'BeVietnamPro-Bold'], ['BVP', '800', 'BeVietnamPro-ExtraBold'], ['BVP', '900', 'BeVietnamPro-Black'],
      ['BVP', '500', 'BeVietnamPro-Medium'], ['Hand', '400', 'Pangolin-Regular'],
    ];
    Promise.all(list.map(async ([fam, w, f]) => {
      const face = new FontFace(fam, `url("${staticFile(`fonts/${f}.ttf`)}")`, {weight: w});
      await face.load();
      document.fonts.add(face);
    })).then(() => continueRender(handle)).catch(cancelRender);
  }, [handle]);
}

export const Abs: React.FC<{x?: number; y?: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode}> =
  ({x = 0, y = 0, w, h, style, children}) =>
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...style}}>{children}</div>;

/** Handwriting reveal: wipes the block left→right like a pen stroke. */
export const Write: React.FC<{at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties}> =
  ({at, dur = .8, children, style}) => {
    const t = useLocal();
    const p = clamp((t - at) / dur);
    return <div style={{clipPath: `inset(-20% ${100 - p * 100}% -30% -5%)`, ...style}}>{children}</div>;
  };

/** Hand-drawn SVG stroke that draws itself. */
export const Stroke: React.FC<{d: string; at: number; dur?: number; color?: string; width?: number; vb?: string;
  w: number; h: number; style?: React.CSSProperties; fill?: string}> =
  ({d, at, dur = .5, color = C.red, width = 6, vb, w, h, style, fill = 'none'}) => {
    const t = useLocal();
    const p = clamp((t - at) / dur);
    return <svg width={w} height={h} viewBox={vb || `0 0 ${w} ${h}`} preserveAspectRatio="none"
      style={{position: 'absolute', overflow: 'visible', pointerEvents: 'none', ...style}}>
      <path d={d} pathLength={1} fill={fill} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={1} strokeDashoffset={1 - p}/>
    </svg>;
  };

/** Rough ellipse drawn around inline content. */
export const Ring: React.FC<{at: number; color?: string; children: React.ReactNode; pad?: number}> = ({at, color = C.red, children, pad = 16}) =>
  <span style={{position: 'relative', display: 'inline-block'}}>
    {children}
    <Stroke at={at} dur={.55} color={color} width={5} w={100} h={100} vb="0 0 100 100"
      style={{left: -pad, top: -pad * .7, width: `calc(100% + ${pad * 2}px)`, height: `calc(100% + ${pad * 1.4}px)`}}
      d="M58 4 C88 4 99 22 98 50 C97 80 74 97 47 96 C18 95 2 78 3 50 C4 22 24 3 55 6 C62 7 68 9 72 12"/>
  </span>;

/** Highlighter stroke behind inline text (slightly skewed, like a marker). */
export const HL: React.FC<{p: number; color?: string; children: React.ReactNode}> = ({p, color = C.hlYellow, children}) =>
  <span style={{position: 'relative', display: 'inline-block'}}>
    <span style={{position: 'absolute', left: -6, right: -6, top: '38%', bottom: '2%', transformOrigin: '0 50%',
      transform: `scaleX(${clamp(p)}) skewX(-8deg)`, background: color, borderRadius: 6}}/>
    <span style={{position: 'relative'}}>{children}</span>
  </span>;

/** Red-pen cross-out over inline text. */
export const XOut: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) =>
  <span style={{position: 'relative', display: 'inline-block'}}>
    {children}
    <Stroke at={at} dur={.35} w={100} h={100} vb="0 0 100 100" width={6}
      style={{left: -4, top: 0, width: 'calc(100% + 8px)', height: '100%'}} d="M2 62 C30 55 60 48 98 36"/>
  </span>;

/** Sticky note with tape, slaps onto the page. */
export const Note: React.FC<{at: number; x: number; y: number; w: number; h?: number; color?: string; rot?: number;
  children: React.ReactNode; style?: React.CSSProperties}> =
  ({at, x, y, w, h, color = C.noteYellow, rot = -2, children, style}) => {
    const t = useLocal();
    const p = pop(t, at, 12, 190);
    return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: color, padding: '26px 30px',
      boxShadow: '0 18px 28px rgba(10,40,25,.22), 0 2px 0 rgba(0,0,0,.05)', borderRadius: 6,
      transform: `rotate(${rot + (1 - clamp(p)) * 8}deg) scale(${mix(1.35, 1, clamp(p))})`, opacity: clamp(p * 3),
      transformOrigin: '50% 0', ...style}}>
      <div style={{position: 'absolute', left: '50%', top: -18, width: 130, height: 36, marginLeft: -65,
        background: 'rgba(255,255,255,.55)', border: '1px solid rgba(0,0,0,.06)', transform: 'rotate(-3deg)'}}/>
      {children}
    </div>;
  };

export const Sticker: React.FC<{name: string; x: number; y: number; w: number; at: number; out?: number; flip?: boolean; tilt?: number}> =
  ({name, x, y, w, at, out = 1e9, flip, tilt = 0}) => {
    const t = useLocal();
    const p = pop(t, at, 10, 140);
    const o = easeInOut((t - out) / .45);
    const wob = Math.sin((t - at) * 2.6) * 7;
    return <div style={{position: 'absolute', left: x, top: y, width: w, transformOrigin: '50% 100%',
      transform: `translateY(${(1 - p) * 240 + wob + o * 500}px) scale(${mix(.6, 1, p)}) rotate(${Math.sin((t - at) * 1.8) * 2 + tilt}deg) scaleX(${flip ? -1 : 1})`,
      opacity: clamp(p * 2) * (1 - o), filter: 'drop-shadow(0 16px 16px rgba(10,40,25,.25))'}}>
      <Img src={staticFile(`stickers/${name}.png`)} style={{width: '100%', display: 'block'}}/>
    </div>;
  };

export const Hand: React.FC<{size?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties}> =
  ({size = 44, color = C.ink, children, style}) =>
    <div style={{fontFamily: HAND, fontSize: size, color, lineHeight: 1.25, ...style}}>{children}</div>;

export const Crown: React.FC<{w: number; style?: React.CSSProperties}> = ({w, style}) =>
  <Img src={staticFile('crown.png')} style={{width: w, display: 'block', ...style}}/>;

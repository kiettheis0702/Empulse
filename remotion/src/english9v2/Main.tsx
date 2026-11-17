import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {C, FPS, HAND, PRINT, TimeCtx, easeInOut, mix, useFonts} from './kit';
import {Cheat, End, Intro, Page1, Page2, Page3, Page4, Page5} from './pages';

// One continuous world: notebook pages laid side by side on a green desk.
// The camera flies between pages instead of cutting.
const W = 1080, H = 1920, GAP = 1320;
const PAGES: {C: React.FC; start: number; label: string; rot: number}[] = [
  {C: Intro, start: 0, label: '', rot: -1.2},
  {C: Page1, start: 6, label: '1', rot: .8},
  {C: Page2, start: 32, label: '2', rot: -.9},
  {C: Page3, start: 54, label: '3', rot: 1.1},
  {C: Page4, start: 81, label: '4', rot: -.6},
  {C: Page5, start: 107, label: '5', rot: .9},
  {C: Cheat, start: 131, label: '', rot: -.8},
  {C: End, start: 141, label: '', rot: .6},
];
export const TOTAL = 147;
const cx = (i: number) => i * GAP + W / 2;
const MAP_X = (cx(0) + cx(PAGES.length - 1)) / 2, MAP_S = 1080 / (cx(PAGES.length - 1) - cx(0) + W + 600);

type Key = {t: number; x: number; s: number; dip?: number};
const KEYS: Key[] = [
  {t: 0, x: cx(0), s: 1}, {t: 4.1, x: cx(0), s: 1},
  {t: 5.4, x: MAP_X, s: MAP_S}, {t: 6.0, x: MAP_X, s: MAP_S},
  {t: 7.4, x: cx(1), s: 1},
  ...PAGES.slice(2).flatMap((p, k) => [{t: p.start, x: cx(k + 1), s: 1}, {t: p.start + 1.4, x: cx(k + 2), s: 1, dip: .3}]),
];

function camera(t: number) {
  let i = KEYS.findIndex((k, j) => j < KEYS.length - 1 && t >= k.t && t < KEYS[j + 1].t);
  if (i < 0) i = t < 0 ? 0 : KEYS.length - 1;
  const a = KEYS[i], b = KEYS[i + 1] || a;
  const p = b === a ? 0 : easeInOut((t - a.t) / (b.t - a.t));
  const s = Math.exp(mix(Math.log(a.s), Math.log(b.s), p)) * (1 - (b.dip || 0) * Math.sin(Math.PI * p));
  // pan in "zoomed" space so zoom-out/in feel like one move
  return {x: mix(a.x, b.x, p), s};
}

const Paper: React.FC<{children: React.ReactNode}> = ({children}) =>
  <div style={{position: 'absolute', inset: 0, background: C.paper, borderRadius: 14, overflow: 'hidden',
    boxShadow: '0 40px 80px rgba(0,0,0,.35)'}}>
    <div style={{position: 'absolute', inset: 0, backgroundImage:
      `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`,
      backgroundSize: '48px 48px'}}/>
    <div style={{position: 'absolute', left: 52, top: 0, bottom: 0, width: 3, background: 'rgba(224,69,58,.35)'}}/>
    {children}
  </div>;

export const English9Quiz: React.FC<{debug?: boolean}> = ({debug}) => {
  useFonts();
  const t = useCurrentFrame() / FPS;
  const cam = camera(t);
  const visibleHalf = W / 2 / cam.s + GAP;
  return <AbsoluteFill style={{background: C.desk, overflow: 'hidden', fontFamily: PRINT}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0',
      transform: `translate(${W / 2 - cam.x * cam.s}px, ${H / 2 - H / 2 * cam.s}px) scale(${cam.s})`}}>
      {/* desk texture + pencil path that links the pages */}
      <div style={{position: 'absolute', left: -6000, top: -6000, width: 24000, height: 14000,
        backgroundImage: `radial-gradient(rgba(255,255,255,.06) 3px, transparent 3.5px)`, backgroundSize: '60px 60px'}}/>
      <svg style={{position: 'absolute', left: 0, top: -700, overflow: 'visible'}} width={10} height={10}>
        <path d={`M${cx(0)} 380 ` + PAGES.slice(1).map((_, i) => `Q ${cx(i) + GAP / 2} ${i % 2 ? 160 : 600} ${cx(i + 1)} 380`).join(' ')}
          fill="none" stroke="rgba(255,255,255,.45)" strokeWidth={22} strokeDasharray="50 40" strokeLinecap="round"/>
        {PAGES.map((p, i) => p.label && <g key={i} transform={`translate(${cx(i)} 380)`}>
          <circle r={190} fill={C.noteYellow} stroke={C.deskDark} strokeWidth={18}/>
          <text textAnchor="middle" dy={110} fontFamily={HAND} fontSize={300} fill={C.ink}>{p.label}</text>
        </g>)}
      </svg>
      {PAGES.map((p, i) => {
        if (Math.abs(cx(i) - cam.x) > visibleHalf) return null;
        const Comp = p.C;
        // pages hold their first frame until their turn and keep their last frame afterwards
        const end = PAGES[i + 1]?.start ?? TOTAL;
        const local = Math.min(t, end + 1.4) - p.start;
        return <div key={i} style={{position: 'absolute', left: i * GAP, top: 0, width: W, height: H,
          transform: `rotate(${p.rot * Math.max(Math.min(1, Math.abs(cx(i) - cam.x) / (GAP * .5)), Math.min(1, (1 - cam.s) * 4))}deg)`}}>
          <Paper>
            {p.label && <div style={{position: 'absolute', right: 30, bottom: 120, fontFamily: HAND, fontSize: 900, lineHeight: 1,
              color: 'rgba(30,130,75,.08)'}}>{p.label}</div>}
            {/* fit the 80..940 layout into the repo's TikTok guide (x 76..897) */}
            <div style={{position: 'absolute', inset: 0, transformOrigin: '80px 250px', transform: 'scale(0.95)'}}>
              <TimeCtx.Provider value={local}><Comp/></TimeCtx.Provider></div></Paper>
        </div>;
      })}
    </div>
    {debug && <div style={{position: 'absolute', left: 80, top: 250, width: 860, height: 1150, outline: '4px dashed red'}}/>}
  </AbsoluteFill>;
};

const Root = () => <Composition id="English9" component={English9Quiz} width={W} height={H} fps={FPS}
  durationInFrames={Math.round(TOTAL * FPS)} defaultProps={{debug: false}}/>;
registerRoot(Root);

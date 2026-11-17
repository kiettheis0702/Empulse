import React from 'react';
import {Abs, C, HAND, Hand, PRINT, Stroke, Write, clamp, easeInOut, mix, pop, prog, useLocal} from './kit';

// Fixed beat of every question page (page-local seconds). The camera lands at ~1.4 s.
export const Q = {label: 1.2, question: 1.6, options: 2.8, countFrom: 4.0, countTo: 7.0, reveal: 7.2, fill: 9.0, clear: 10.0};

export type QuizSpec = {
  n: number; topic: string; before: string; after: string; hint?: string; size?: number;
  options: string[]; correct: number; wrongNotes?: (string | null)[];
};

const BADGE = ['#FFD43B', '#8FD3FF', '#FFAFC8'];
const CARD_Y = 610, CARD_H = 146, CARD_GAP = 28, CARD_W = 640;

/** Words of the exam sentence drop in one by one. */
const Words: React.FC<{text: string; start: number}> = ({text, start}) => {
  const t = useLocal();
  return <>{text.split(' ').filter(Boolean).map((w, i) => {
    const p = pop(t, start + i * .07, 12, 220);
    return <span key={i} style={{display: 'inline-block', marginRight: '.26em', opacity: clamp(p * 2),
      transform: `translateY(${(1 - clamp(p)) * -50}px) rotate(${(1 - clamp(p)) * (i % 2 ? 8 : -8)}deg)`}}>{w}</span>;
  })}</>;
};

/** Burst of short ink rays, used when the answer lands in the slot. */
const Burst: React.FC<{at: number; color?: string}> = ({at, color = C.pen}) => {
  const t = useLocal();
  const p = clamp((t - at) / .45);
  if (p <= 0 || p >= 1) return null;
  return <svg width={10} height={10} style={{position: 'absolute', left: '50%', top: '50%', overflow: 'visible', pointerEvents: 'none'}}>
    <circle r={60 + 120 * p} fill="none" stroke={color} strokeWidth={8 * (1 - p)} opacity={1 - p}/>
    {Array.from({length: 10}, (_, k) => {
      const a = k / 10 * Math.PI * 2, r1 = 70 + 90 * p, r2 = r1 + 34 * (1 - p);
      return <line key={k} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1 * .7} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2 * .7}
        stroke={k % 2 ? C.red : color} strokeWidth={8} strokeLinecap="round" opacity={1 - p}/>;
    })}
  </svg>;
};

/** Big pencil ring timer with a heartbeat on every second. */
const Countdown: React.FC = () => {
  const t = useLocal();
  if (t < Q.countFrom - .3 || t > Q.countTo + .4) return null;
  const left = clamp(1 - (t - Q.countFrom) / (Q.countTo - Q.countFrom));
  const n = Math.max(1, Math.ceil(left * 3));
  const tick = pop(t, Q.countFrom + (3 - n), 7, 300);
  const out = easeInOut((t - Q.countTo) / .35);
  const r = 92, L = 2 * Math.PI * r;
  return <Abs x={738} y={640} w={210} h={300} style={{opacity: prog(t, Q.countFrom - .3, .3) * (1 - out),
    transform: `scale(${mix(.6, 1, prog(t, Q.countFrom - .3, .3)) * (1 + out * .4)})`}}>
    <svg width={210} height={210} style={{transform: 'rotate(-90deg)'}}>
      <circle cx={105} cy={105} r={r} fill={C.white} stroke="rgba(19,57,42,.12)" strokeWidth={16}/>
      <circle cx={105} cy={105} r={r} fill="none" stroke={n === 1 ? C.red : C.pen} strokeWidth={16} strokeLinecap="round"
        strokeDasharray={L} strokeDashoffset={L * (1 - left)}/>
    </svg>
    <div style={{position: 'absolute', left: 0, top: 0, width: 210, height: 210, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: HAND, fontSize: 130, color: n === 1 ? C.red : C.ink, transform: `scale(${mix(1.7, 1, clamp(tick))})`}}>{n}</div>
    <Hand size={36} color={C.muted} style={{textAlign: 'center', marginTop: 4}}>nghĩ nhanh!</Hand>
  </Abs>;
};

export const Quiz: React.FC<{spec: QuizSpec}> = ({spec}) => {
  const t = useLocal();
  const fill = pop(t, Q.fill, 10, 200);
  const answer = spec.options[spec.correct];
  const thinking = t >= Q.countFrom && t < Q.reveal;
  const shake = t > Q.reveal + .35 && t < Q.reveal + .65 ? Math.sin(t * 90) * 9 * (1 - (t - Q.reveal - .35) / .3) : 0;
  const slotPulse = thinking ? 1 + .05 * Math.sin((t - Q.countFrom) * Math.PI * 2) : 1;
  const nWords = spec.before.split(' ').length;
  const lead = /^[,.;!?]/.test(spec.after) ? spec.after[0] : '';
  const rest = lead ? spec.after.slice(1) : spec.after;
  return <div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px, ${shake * .4}px)`}}>
    {/* label + topic (topic is revealed only after the answer) */}
    <Abs x={80} y={250} w={860} style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
      <Write at={Q.label} dur={.5}><Hand size={70} color={C.pen}>Câu {spec.n}/5</Hand></Write>
      <div style={{position: 'relative'}}>
        {spec.hint && <Hand size={44} color={C.red} style={{position: 'absolute', left: 0, bottom: 0, whiteSpace: 'nowrap',
          opacity: prog(t, Q.question + 1, .3) * (1 - prog(t, Q.fill - .3, .3)), transform: `rotate(-3deg)`}}>gợi ý: {spec.hint}</Hand>}
        <Write at={Q.fill} dur={.8}><Hand size={44} color={C.muted}>· {spec.topic}</Hand></Write>
      </div>
    </Abs>
    {/* the exam sentence, kinetic */}
    <Abs x={80} y={345} w={860} style={{fontFamily: PRINT, fontWeight: 800, fontSize: spec.size || 64, color: C.ink, lineHeight: 1.45}}>
      <Words text={spec.before} start={Q.question}/>
      <span style={{position: 'relative', display: 'inline-block', marginRight: lead ? 0 : '.26em', verticalAlign: 'baseline',
        transform: `scale(${pop(t, Q.question + nWords * .07, 10, 200) * slotPulse})`}}>
        <span style={{display: 'inline-block', padding: '0 18px', borderRadius: 18, whiteSpace: 'nowrap', minWidth: 170, textAlign: 'center',
          border: `5px ${t < Q.fill ? 'dashed' : 'solid'} ${t < Q.fill ? C.pen : 'transparent'}`,
          background: t < Q.fill ? 'rgba(140,232,110,.18)' : `rgba(140,232,110,${.75 * clamp(fill)})`, lineHeight: 1.15}}>
          <span style={{visibility: 'hidden'}}>{answer}</span>
        </span>
        <span style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: HAND, fontWeight: 400, fontSize: 70, color: C.pen, opacity: 1 - clamp(fill * 3),
          transform: `rotate(${thinking ? Math.sin(t * 8) * 8 : 0}deg)`}}>?</span>
        <span style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.ink,
          whiteSpace: 'nowrap', transform: `translateY(${(1 - clamp(fill)) * 260}px) scale(${mix(1.6, 1, clamp(fill))})`, opacity: clamp(fill * 3)}}>{answer}</span>
        <Burst at={Q.fill + .15}/>
      </span>
      {lead && <span style={{marginRight: '.26em', opacity: prog(t, Q.question + (nWords + 1) * .07, .2)}}>{lead}</span>}
      <Words text={rest} start={Q.question + (nWords + 1) * .07}/>
    </Abs>
    {/* option cards */}
    {spec.options.map((o, i) => {
      const enter = pop(t, Q.options + i * .22, 12, 170);
      const right = i === spec.correct;
      const rv = clamp((t - Q.reveal) / .35);
      const sweep = right ? easeInOut((t - Q.reveal) / .35) : 0;
      const loser = right ? 0 : easeInOut((t - Q.reveal - .3) / .35);
      const leave = easeInOut((t - Q.clear - i * .08) / .55);
      const note = spec.wrongNotes?.[i];
      const y = CARD_Y + i * (CARD_H + CARD_GAP);
      const breathe = thinking ? Math.sin((t - Q.countFrom) * 5 + i * 1.3) * 1.2 : 0;
      return <div key={o} style={{position: 'absolute', left: 80, top: y, width: CARD_W, height: CARD_H, perspective: 1400,
        transform: `translate(${leave * (i % 2 ? 1300 : -1300)}px, ${leave * 200}px) rotate(${leave * (i % 2 ? 25 : -25)}deg)`, opacity: 1 - leave}}>
        <div style={{width: '100%', height: '100%', borderRadius: 26, border: `5px solid ${C.ink}`, background: C.white, position: 'relative',
          overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 26, padding: '0 26px',
          boxShadow: `0 ${mix(12, 18, sweep)}px 0 ${right && sweep > 0 ? '#0E6B37' : 'rgba(19,57,42,.85)'}`,
          transformOrigin: '50% 0', opacity: clamp(enter * 2) * (1 - .45 * loser),
          transform: `rotateX(${(1 - clamp(enter)) * -95}deg) scale(${(1 + .06 * sweep) * (1 - .07 * loser)}) rotate(${breathe + loser * (i % 2 ? 2.5 : -2.5)}deg)`}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${sweep * 100}%`, background: C.pen}}/>
          <div style={{position: 'relative', width: 86, height: 86, borderRadius: '50%', flexShrink: 0, background: right && rv > .5 ? C.white : BADGE[i],
            border: `4px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: HAND, fontSize: 52, color: C.ink}}>
            {right && rv > .5 ? <Stroke at={Q.reveal + .2} dur={.3} color={C.pen} width={9} w={44} h={36} style={{left: 18, top: 22}} d="M3 18 L16 32 L42 4"/> : 'ABC'[i]}
          </div>
          <span style={{position: 'relative', fontFamily: PRINT, fontWeight: 900, fontSize: 64, whiteSpace: 'nowrap',
            color: right && sweep > .5 ? C.white : C.ink}}>{o}</span>
          {!right && loser > 0 && <Stroke at={Q.reveal + .35 + i * .1} dur={.3} w={CARD_W} h={CARD_H} color={C.red} width={9}
            style={{left: 0, top: 0}} d={`M120 ${CARD_H * .62} C260 ${CARD_H * .5} 420 ${CARD_H * .45} 600 ${CARD_H * .32}`}/>}
        </div>
        {right && <div style={{position: 'absolute', right: -150, top: 8, border: `7px solid ${C.red}`, borderRadius: 16, padding: '4px 22px',
          fontFamily: PRINT, fontWeight: 900, fontSize: 60, color: C.red, background: 'rgba(255,255,255,.9)', letterSpacing: 2,
          transform: `rotate(-14deg) scale(${mix(2.6, 1, easeInOut((t - Q.reveal - .3) / .12))})`, opacity: t > Q.reveal + .3 ? 1 : 0}}>ĐÚNG!</div>}
        {note && <div style={{position: 'absolute', left: CARD_W - 40, top: 18, width: 250, background: C.notePink, padding: '12px 18px',
          boxShadow: '0 10px 16px rgba(10,40,25,.2)', transformOrigin: '0 0',
          transform: `rotate(${i % 2 ? 4 : -3}deg) scale(${pop(t, Q.reveal + .8 + i * .15, 11, 200)})`}}>
          <Hand size={32} color={C.red}>{note}</Hand>
        </div>}
      </div>;
    })}
    <Countdown/>
  </div>;
};

export {Stroke};

import React from 'react';
import {Abs, C, HAND, HL, Hand, PRINT, Stroke, Write, XOut, clamp, easeInOut, mix, pop, prog, useLocal} from './kit';

// Fixed beat of every question page (page-local seconds). The camera lands at ~1.4 s.
export const Q = {label: 1.2, question: 1.6, options: 2.8, countFrom: 4.0, countTo: 7.0, reveal: 7.2, fill: 9.0, clear: 10.0};

export type QuizSpec = {
  n: number; topic: string; before: string; after: string; hint?: string;
  options: string[]; correct: number; wrongNotes?: (string | null)[];
};

/** Answer-sheet bubble: letter in a circle, pencil scribble when chosen. */
const Bubble: React.FC<{letter: string; filled: number}> = ({letter, filled}) =>
  <div style={{position: 'relative', width: 70, height: 70, flexShrink: 0}}>
    <svg width={70} height={70} style={{position: 'absolute', inset: 0}}>
      <circle cx={35} cy={35} r={30} fill="#fff" stroke={C.ink} strokeWidth={4}/>
    </svg>
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: HAND, fontSize: 40, color: C.ink}}>{letter}</div>
    <svg width={70} height={70} style={{position: 'absolute', inset: 0}}>
      <path pathLength={1} strokeDasharray={1} strokeDashoffset={1 - filled}
        d="M14 30 L30 12 M12 44 L44 12 M14 56 L56 14 M22 60 L58 24 M36 60 L58 38"
        stroke={C.ink} strokeWidth={9} strokeLinecap="round" fill="none" opacity={.88}/>
    </svg>
  </div>;

const Countdown: React.FC = () => {
  const t = useLocal();
  if (t < Q.countFrom - .3 || t > Q.countTo + .35) return null;
  const left = clamp(1 - (t - Q.countFrom) / (Q.countTo - Q.countFrom));
  const n = Math.max(1, Math.ceil(left * 3));
  const tick = pop(t, Q.countFrom + (3 - n), 8, 260);
  const fade = 1 - easeInOut((t - Q.countTo) / .3);
  const r = 74, L = 2 * Math.PI * r;
  return <Abs x={740} y={640} w={190} h={190} style={{opacity: prog(t, Q.countFrom - .3, .3) * fade}}>
    <svg width={190} height={190} style={{transform: 'rotate(-90deg)'}}>
      <circle cx={95} cy={95} r={r} fill={C.noteYellow} stroke="rgba(19,57,42,.15)" strokeWidth={14}/>
      <circle cx={95} cy={95} r={r} fill="none" stroke={C.red} strokeWidth={14} strokeLinecap="round"
        strokeDasharray={L} strokeDashoffset={L * (1 - left)}/>
    </svg>
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: HAND, fontSize: 104, color: C.ink, transform: `scale(${mix(1.5, 1, clamp(tick))})`}}>{n}</div>
  </Abs>;
};

export const Quiz: React.FC<{spec: QuizSpec}> = ({spec}) => {
  const t = useLocal();
  const clear = easeInOut((t - Q.clear) / .5);
  const fill = pop(t, Q.fill, 10, 200);
  const answer = spec.options[spec.correct].replace(/^[A-C]\.\s*/, '');
  return <>
    {/* label + topic (topic is revealed only after the answer) */}
    <Abs x={80} y={250} w={860} style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
      <Write at={Q.label} dur={.5}><Hand size={70} color={C.pen}>Câu {spec.n}/5</Hand></Write>
      <Write at={Q.fill} dur={.8}><Hand size={44} color={C.muted}>· {spec.topic}</Hand></Write>
    </Abs>
    {/* the exam sentence */}
    <Abs x={80} y={345} w={860} style={{fontFamily: PRINT, fontWeight: 800, fontSize: 64, color: C.ink, lineHeight: 1.35,
      opacity: prog(t, Q.question, .4), transform: `translateY(${(1 - prog(t, Q.question, .5)) * 30}px)`}}>
      {spec.before}{' '}
      <span style={{position: 'relative', display: 'inline-block', minWidth: 170, padding: '0 6px', textAlign: 'center', whiteSpace: 'nowrap'}}>
        <span style={{visibility: 'hidden'}}>{answer}</span>
        <span style={{position: 'absolute', left: 0, right: 0, bottom: 8, height: 5, background: C.muted, borderRadius: 3, opacity: 1 - clamp(fill * 2)}}/>
        <span style={{position: 'absolute', left: 0, right: 0, top: 0, transform: `scale(${fill}) rotate(${(1 - clamp(fill)) * -10}deg)`,
          color: C.pen, whiteSpace: 'nowrap'}}><HL p={prog(t, Q.fill + .3, .4)} color={C.hlGreen}>{answer}</HL></span>
      </span>
      {/^[,.;!?]/.test(spec.after) ? '' : ' '}{spec.after}
      {spec.hint && <span style={{fontFamily: HAND, fontWeight: 400, fontSize: 46, color: C.red, whiteSpace: 'nowrap'}}> {spec.hint}</span>}
    </Abs>
    {/* options */}
    <Abs x={80} y={610} w={860} style={{opacity: 1 - clear, transform: `translateY(${clear * 60}px)`}}>
      {spec.options.map((o, i) => {
        const p = pop(t, Q.options + i * .25, 12, 190);
        const right = i === spec.correct;
        const rv = t >= Q.reveal;
        const note = spec.wrongNotes?.[i];
        return <div key={o} style={{display: 'flex', alignItems: 'center', gap: 26, height: 124,
          transform: `translateX(${(1 - clamp(p)) * -300}px)`, opacity: clamp(p * 2) * (rv && !right ? .75 : 1)}}>
          <div style={{transform: 'scale(1.2)', transformOrigin: '0 50%', width: 84}}><Bubble letter={'ABC'[i]} filled={right ? prog(t, Q.reveal, .45) : 0}/></div>
          <span style={{fontFamily: PRINT, fontWeight: 800, fontSize: 62, color: C.ink, whiteSpace: 'nowrap'}}>
            {right ? <HL p={prog(t, Q.reveal + .3, .4)} color={C.hlGreen}>{o}</HL> : rv ? <XOut at={Q.reveal + .5 + i * .15}>{o}</XOut> : o}
          </span>
          {note && <Write at={Q.reveal + .9} dur={.6}><Hand size={38} color={C.red}>{note}</Hand></Write>}
        </div>;
      })}
    </Abs>
    <Countdown/>
  </>;
};

/** Hand-drawn arrow (curved), drawn on. */
export const CurvedArrow: React.FC<{at: number; x: number; y: number; w: number; h: number; d: string; color?: string}> =
  ({at, x, y, w, h, d, color = C.red}) => {
    const t = useLocal();
    const p = clamp((t - at) / .6);
    return <svg width={w} height={h} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
      <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round"/>
    </svg>;
  };

export {Stroke};

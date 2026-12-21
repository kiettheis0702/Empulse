import React from 'react';
import {
  Box, Bubble, C, Card, Check, Crown, Cross, Label, Mark, Shell, Sticker, Strike, Tag, Tile, Type,
  clamp, easeInOut, mix, prog, usePop, useT,
} from './kit';
import type {SceneProps} from './scenes1';

/** Render a sentence with one highlighted phrase. */
const Hi: React.FC<{text: string; hit: string; p: number}> = ({text, hit, p}) => {
  const i = text.indexOf(hit);
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<Mark p={p}>{hit}</Mark>{text.slice(i + hit.length)}</>;
};

// ───────────────────────── 03 PHRASAL VERBS ─────────────────────────
export const PHRASALS: {v: string; part: string; mean: string; ex: string; hit: string; d: number}[] = [
  {v: 'look', part: 'at', mean: 'nhìn vào', ex: 'Look at the board, please.', hit: 'Look at', d: 3.4},
  {v: 'get', part: 'up', mean: 'thức dậy', ex: 'I get up at 6 a.m.', hit: 'get up', d: 3.4},
  {v: 'turn', part: 'down', mean: 'vặn nhỏ · từ chối', ex: 'She turned down my offer.', hit: 'turned down', d: 4.4},
  {v: 'break', part: 'down', mean: 'bị hỏng (máy móc)', ex: 'My car broke down yesterday.', hit: 'broke down', d: 3.6},
  {v: 'give', part: 'up', mean: 'từ bỏ', ex: 'Don’t give up your dream.', hit: 'give up', d: 3.4},
  {v: 'come', part: 'down with', mean: 'bị ốm (vì bệnh gì)', ex: 'He came down with the flu.', hit: 'came down with', d: 3.8},
  {v: 'hang', part: 'out with', mean: 'đi chơi cùng ai', ex: 'I often hang out with my friends.', hit: 'hang out with', d: 4.0},
  {v: 'cut', part: 'down on', mean: 'cắt giảm', ex: 'You should cut down on sugar.', hit: 'cut down on', d: 3.6},
];

export const Phrasal: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t, frame, fps} = useT();
  const pop = usePop();
  const starts: number[] = [];
  PHRASALS.reduce((s, it) => {starts.push(s); return s + it.d;}, .3);
  const idx = Math.max(0, starts.filter(s => t >= s).length - 1);
  const it = PHRASALS[idx];
  const s = starts[idx];
  const ti = t - s;
  const snap = pop(s + .1, 12, 220);
  const gap = (1 - clamp(snap)) * 260;
  const out = idx < PHRASALS.length - 1 ? easeInOut((ti - (it.d - .3)) / .3) : 0;
  const ring = clamp((ti - .25) / .4);
  void frame; void fps;
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="03" text="CỤM ĐỘNG TỪ"/>
    <Box x={700} y={0} w={160} style={{textAlign: 'right', fontWeight: 900, fontSize: 40, color: C.green}}>
      {idx + 1}<span style={{color: C.muted, fontSize: 30}}>/8</span>
    </Box>
    <div style={{position: 'absolute', left: 0, top: 0, width: 860, height: 640,
      transform: `translateX(${-out * 200}px)`, opacity: 1 - out}}>
      <Box y={110} w={860} h={170} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
        <div style={{position: 'absolute', left: 430 - 180 * ring, top: 85 - 180 * ring, width: 360 * ring, height: 360 * ring,
          borderRadius: '50%', border: `6px solid ${C.lime}`, opacity: (1 - ring) * (ti > .25 ? 1 : 0)}}/>
        <span style={{transform: `translateX(${-gap}px)`}}><Tile size={84} p={1}>{it.v}</Tile></span>
        <span style={{transform: `translateX(${gap}px)`}}><Tile size={84} bg={C.lime} color={C.ink}>{it.part}</Tile></span>
      </Box>
      <Box y={310} w={860} style={{display: 'flex', justifyContent: 'center'}}>
        <Tile size={46} bg={C.yellow} color={C.ink} p={pop(s + .6)}>{it.mean}</Tile>
      </Box>
      <Box y={430} w={860}>
        <Card p={pop(s + 1.1, 13)} style={{padding: '22px 30px', textAlign: 'center'}}>
          <div style={{fontWeight: 900, fontSize: 46, color: C.ink, lineHeight: 1.3}}>
            <Hi text={it.ex} hit={it.hit} p={prog(t, s + 1.5, .5)}/>
          </div>
        </Card>
      </Box>
    </div>
    <Box y={700} style={{opacity: prog(t, 1.5, .4)}}><Label size={26}>Đã học</Label></Box>
    {PHRASALS.map((p, i) => {
      const done = pop(starts[i] + p.d - .35, 12, 200);
      const col = i % 2, row = Math.floor(i / 2);
      return <Box key={p.v} x={col * 262} y={750 + row * 100} w={248} h={80}
        style={{border: `3px dashed ${C.mint}`, borderRadius: 20}}>
        <div style={{width: '100%', height: '100%', borderRadius: 18, background: C.white, border: `3px solid ${C.green}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 28, color: C.ink,
          transform: `scale(${done})`, opacity: clamp(done * 2), margin: -3}}>{p.v} {p.part}</div>
      </Box>;
    })}
    <Sticker name="chibi" x={550} y={900} w={310} start={.6}/>
  </Shell>;
};

// ───────────────────────── 04a CONDITIONAL TYPE 1 ─────────────────────────
const MODALS = ['will', 'can', 'must', 'may', 'should', 'might'];

const Rain: React.FC<{t: number; p: number}> = ({t, p}) =>
  <svg width={420} height={300} viewBox="0 0 420 300" style={{opacity: p}}>
    {Array.from({length: 16}, (_, i) => {
      const x = 70 + (i * 37) % 200;
      const y = ((t * 340 + i * 53) % 170) + 95;
      return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 22} stroke="#4DA3E0" strokeWidth={6} strokeLinecap="round" opacity={.85}/>;
    })}
    <g transform={`translate(${Math.sin(t * 1.2) * 6} 0)`}>
      <ellipse cx="170" cy="80" rx="120" ry="48" fill="#fff" stroke={C.ink} strokeWidth={5}/>
      <circle cx="120" cy="60" r="44" fill="#fff" stroke={C.ink} strokeWidth={5}/>
      <circle cx="195" cy="45" r="55" fill="#fff" stroke={C.ink} strokeWidth={5}/>
      <ellipse cx="170" cy="86" rx="115" ry="40" fill="#fff"/>
    </g>
    <g transform="translate(290 170)">
      <polygon points="0,50 60,0 120,50" fill={C.red} stroke={C.ink} strokeWidth={5} strokeLinejoin="round"/>
      <rect x="12" y="50" width="96" height="76" fill={C.yellow} stroke={C.ink} strokeWidth={5}/>
      <rect x="46" y="80" width="28" height="46" fill={C.deep}/>
    </g>
  </svg>;

export const CondFormula: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const roll = clamp((t - 2.6) / 3.2);
  const pos = roll < 1 ? roll * MODALS.length * 1.0 : MODALS.length; // ends on index 6 ≡ will (wrap)
  const slotH = 72;
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="04" text="CÂU ĐIỀU KIỆN LOẠI 1"/>
    <Box y={86} w={860}>
      <div style={{background: C.green, borderRadius: 30, padding: '20px 30px', color: C.white,
        transform: `translateX(${(1 - pop(.3)) * -600}px)`, boxShadow: '0 10px 0 rgba(8,48,31,.3)'}}>
        <div style={{fontWeight: 900, fontSize: 56}}>If + S + V(s/es)<span style={{color: C.yellow}}>,</span></div>
        <div style={{fontWeight: 800, fontSize: 30, color: C.lime, marginTop: 4}}>mệnh đề If · hiện tại đơn</div>
      </div>
    </Box>
    <Box y={300} w={860}>
      <div style={{background: C.ink, borderRadius: 30, padding: '20px 30px', color: C.white,
        transform: `translateX(${(1 - pop(1.4)) * 600}px)`, boxShadow: '0 10px 0 rgba(8,48,31,.3)'}}>
        <div style={{fontWeight: 900, fontSize: 56, display: 'flex', alignItems: 'center', gap: 16}}>
          S +
          <span style={{display: 'inline-block', height: slotH + 16, overflow: 'hidden', background: C.yellow, borderRadius: 18,
            padding: '0 20px', color: C.ink, width: 230, textAlign: 'center'}}>
            <span style={{display: 'block', transform: `translateY(${-pos * slotH + 8}px)`}}>
              {[...MODALS, 'will'].map((m, i) => <span key={i} style={{display: 'block', height: slotH, lineHeight: `${slotH}px`}}>{m}</span>)}
            </span>
          </span>
          + V
        </div>
        <div style={{fontWeight: 800, fontSize: 30, color: C.lime, marginTop: 6}}>mệnh đề chính · modal + V nguyên mẫu</div>
      </div>
    </Box>
    <Box y={540} w={860}>
      <Card p={pop(6.6, 13)} style={{padding: '22px 30px'}}>
        <div style={{fontWeight: 900, fontSize: 50, color: C.ink, lineHeight: 1.3}}>
          If it <Mark p={prog(t, 7.1, .4)}>rains</Mark>, we <Mark p={prog(t, 7.8, .5)} color={C.lime}>will stay</Mark> at home.
        </div>
        <div style={{fontWeight: 700, fontSize: 34, color: C.muted, marginTop: 8}}>
          <Type text="Nếu trời mưa, chúng ta sẽ ở nhà." p={(t - 8.6) / 1.3}/>
        </div>
      </Card>
    </Box>
    <Box y={840} x={-20}><Rain t={t} p={prog(t, 7.0, .5)}/></Box>
    <Box y={880} x={440} w={420}>
      <div style={{background: C.lime, borderRadius: 26, padding: '22px 26px', fontWeight: 800, fontSize: 36, color: C.ink, lineHeight: 1.3,
        border: `3px solid ${C.ink}`, transform: `scale(${pop(10.3)})`, opacity: clamp(pop(10.3) * 2)}}>
        Điều <b style={{fontWeight: 900}}>có thể xảy ra</b> ở hiện tại hoặc tương lai
      </div>
    </Box>
  </Shell>;
};

// ───────────────────────── 04b THREE NOTES ─────────────────────────
export const CondNotes: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const panel = (i: number, start: number, end: number) => ({
    opacity: prog(t, start, .4) * (t > end ? .5 : 1),
    transform: `translateY(${(1 - prog(t, start, .45)) * 60}px)`,
  });
  const split = easeInOut((t - 1.0) / .7);
  const swap = easeInOut((t - 6.1) / .8);
  const comma = clamp((t - 5.9) / 1.0);
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="04" text="3 LƯU Ý"/>
    {/* 1. Unless */}
    <Box y={80} w={860} h={330} style={panel(0, .1, 4.8)}>
      <Label color={C.deep} size={30}>1 · Unless = If … not</Label>
      <Box y={60} w={600} h={110}>
        <div style={{position: 'absolute', left: 170, top: 0, transform: `scale(${1 - split})`, opacity: 1 - split}}>
          <Tile size={66} bg={C.yellow} color={C.ink}>Unless</Tile></div>
        <div style={{position: 'absolute', left: mix(220, 40, split), top: 0, opacity: split}}><Tile size={66} bg={C.green}>If</Tile></div>
        <div style={{position: 'absolute', left: 205, top: 10, fontWeight: 900, fontSize: 60, color: C.muted, opacity: split}}>…</div>
        <div style={{position: 'absolute', left: mix(220, 330, split), top: 0, opacity: split}}><Tile size={66} bg={C.red}>not</Tile></div>
      </Box>
      <Box y={200} w={620} style={{fontWeight: 900, fontSize: 40, color: C.ink, opacity: prog(t, 2.4, .4)}}>
        <Mark p={prog(t, 2.8, .4)}>Unless</Mark> you hurry, you will be late.
      </Box>
      <Sticker name="fairy" x={640} y={-10} w={220} start={.5}/>
    </Box>
    {/* 2. If-clause second → no comma */}
    <Box y={430} w={860} h={320} style={panel(1, 4.8, 9.0)}>
      <Label color={C.deep} size={30}>2 · If đứng sau: bỏ dấu phẩy</Label>
      {[0, 1].map(k => {
        const y = k === 0 ? mix(60, 160, swap) : mix(160, 60, swap);
        const after = swap > .5;
        const text = k === 0 ? (after ? 'if it rains.' : 'If it rains') : (after ? 'We will stay at home' : 'we will stay at home.');
        return <Box key={k} y={y}>
          <div style={{display: 'inline-flex', alignItems: 'center', background: k === 0 ? C.green : C.ink, color: C.white,
            fontWeight: 900, fontSize: 44, borderRadius: 22, padding: '12px 26px'}}>
            {text}
            {k === 0 && <span style={{display: 'inline-block', color: C.yellow, marginLeft: 2,
              transform: `translate(${comma * 160}px, ${comma * comma * 260}px) rotate(${comma * 300}deg)`, opacity: 1 - comma}}>,</span>}
          </div>
        </Box>;
      })}
      <Box x={600} y={95}><Cross size={70} p={pop(7.0)}/></Box>
      <Box x={540} y={175} style={{fontWeight: 900, fontSize: 30, color: C.red, opacity: prog(t, 7.1)}}>không phẩy</Box>
    </Box>
    {/* 3. modal + bare infinitive */}
    <Box y={770} w={860} h={380} style={panel(2, 9.0, 99)}>
      <Label color={C.deep} size={30}>3 · Sau modal: V nguyên mẫu</Label>
      {[
        {at: 9.6, el: <>will stay<Strike p={prog(t, 10.0, .3)}>s</Strike></>, ok: false},
        {at: 10.6, el: <>will <Strike p={prog(t, 11.0, .3)}>to</Strike> stay</>, ok: false},
        {at: 11.6, el: <>will stay</>, ok: true},
      ].map((r, i) => <Box key={i} y={60 + i * 90} style={{display: 'flex', alignItems: 'center', gap: 22,
        opacity: prog(t, r.at, .3), transform: `translateX(${(1 - prog(t, r.at, .35)) * -80}px)`}}>
        <span style={{fontWeight: 900, fontSize: 52, color: r.ok ? C.green : C.ink, minWidth: 330}}>{r.el}</span>
        {r.ok ? <Check size={58} p={pop(r.at + .3)}/> : <Cross size={58} p={pop(r.at + .5)}/>}
      </Box>)}
      <Box x={440} y={160}><Tile size={32} bg={C.lime} color={C.ink} p={pop(12.3)}>không chia · không “to”</Tile></Box>
    </Box>
  </Shell>;
};

// ───────────────────────── 05a MODALS ─────────────────────────
export const Modals: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const H = 470, top = 140;
  const marks: [string, string, number, number][] = [
    ['will', 'sẽ · chắc chắn xảy ra', .95, .3],
    ['may', 'có thể, có lẽ · cho phép (lịch sự)', .6, 2.0],
    ['might', 'có lẽ · khả năng thấp', .3, 3.7],
  ];
  const cur = marks.filter(m => t >= m[3]);
  const level = cur.length ? cur[cur.length - 1][2] : 0;
  const prev = cur.length > 1 ? cur[cur.length - 2][2] : 0;
  const lv = mix(prev, level, prog(t, cur.length ? cur[cur.length - 1][3] : 0, .7));
  const funcs: [string, string, string, number][] = [
    ['can', 'có thể', 'khả năng làm được · sự cho phép', 5.4],
    ['must', 'phải', 'bắt buộc, cần thiết', 8.0],
    ['should', 'nên', 'lời khuyên', 10.0],
  ];
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="05" text="ĐỘNG TỪ KHUYẾT THIẾU"/>
    <Box y={86} style={{opacity: prog(t, .1)}}><Label>Mức độ chắc chắn</Label></Box>
    <Box x={20} y={top} w={60} h={H} style={{borderRadius: 30, border: `4px solid ${C.ink}`, background: C.white, overflow: 'hidden'}}>
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: `${lv * 100}%`,
        background: `linear-gradient(${C.green}, ${C.lime})`}}/>
    </Box>
    {marks.map(([w, m, lvl, at]) => {
      const p = pop(at);
      const y = top + H * (1 - lvl) - 40;
      return <Box key={w} x={110} y={y} style={{display: 'flex', alignItems: 'center', gap: 20,
        transform: `translateX(${(1 - clamp(p)) * 120}px)`, opacity: clamp(p * 2)}}>
        <Tile size={50} bg={C.yellow} color={C.ink} style={{minWidth: 190}}>{w}</Tile>
        <span style={{fontWeight: 800, fontSize: 33, color: C.ink, maxWidth: 480, lineHeight: 1.2}}>{m}</span>
      </Box>;
    })}
    {funcs.map(([w, vi, use, at], i) => {
      const p = pop(at, 12);
      return <Box key={w} y={680 + i * 158} w={860} h={140} style={{transform: `translateY(${(1 - clamp(p)) * 80}px)`, opacity: clamp(p * 2)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 24, height: '100%', background: C.white, borderRadius: 28,
          border: `3px solid ${C.ink}`, padding: '0 24px', boxShadow: '0 8px 0 rgba(11,59,42,.15)'}}>
          <Tile size={48} bg={C.green} style={{minWidth: 200}}>{w}</Tile>
          <div>
            <div style={{fontWeight: 900, fontSize: 40, color: C.ink}}>{vi}</div>
            <div style={{fontWeight: 700, fontSize: 30, color: C.muted}}>{use}</div>
          </div>
        </div>
      </Box>;
    })}
  </Shell>;
};

// ───────────────────────── 05b SWAP THE MODAL ─────────────────────────
const Bus: React.FC<{x: number}> = ({x}) =>
  <svg width={260} height={150} viewBox="0 0 260 150" style={{position: 'absolute', left: x, top: 0}}>
    <rect x="8" y="10" width="236" height="104" rx="22" fill={C.yellow} stroke={C.ink} strokeWidth={6}/>
    {[0, 1, 2].map(i => <rect key={i} x={28 + i * 62} y="28" width="48" height="38" rx="8" fill="#BDE6FF" stroke={C.ink} strokeWidth={4}/>)}
    <rect x="214" y="28" width="22" height="60" rx="6" fill="#BDE6FF" stroke={C.ink} strokeWidth={4}/>
    <circle cx="62" cy="118" r="20" fill={C.ink}/><circle cx="192" cy="118" r="20" fill={C.ink}/>
    <circle cx="62" cy="118" r="8" fill="#ccc"/><circle cx="192" cy="118" r="8" fill="#ccc"/>
  </svg>;

export const ModalSwap: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const flip = easeInOut((t - 4.0) / .5);
  const word = flip < .5 ? 'will' : 'might';
  const sure = mix(1, .32, easeInOut((t - 4.2) / .8));
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="05" text="ĐỔI MODAL = ĐỔI NGHĨA"/>
    <Box y={90} w={860}>
      <Card p={pop(.1, 13)} style={{padding: '26px 32px'}}>
        <div style={{fontWeight: 900, fontSize: 54, color: C.ink, lineHeight: 1.5}}>
          If we hurry, we{' '}
          <span style={{display: 'inline-block', transform: `rotateX(${Math.sin(flip * Math.PI) * 90}deg)`}}>
            <Tile size={54} bg={word === 'will' ? C.green : C.yellow} color={word === 'will' ? C.white : C.ink}>{word}</Tile>
          </span>{' '}
          catch the bus.
        </div>
      </Card>
    </Box>
    <Box y={420} w={860} style={{display: 'flex', alignItems: 'center', gap: 24, opacity: prog(t, 1.2, .4)}}>
      <div style={{width: 340, height: 46, borderRadius: 23, background: C.white, border: `3px solid ${C.ink}`, overflow: 'hidden'}}>
        <div style={{width: `${sure * 100}%`, height: '100%', background: word === 'will' ? C.green : C.yellow}}/>
      </div>
      <span style={{fontWeight: 900, fontSize: 42, color: C.ink}}>{word === 'will' ? 'chắc chắn kịp' : 'có lẽ kịp thôi'}</span>
    </Box>
    <Box y={540} w={860} h={170} style={{overflow: 'hidden', opacity: prog(t, .6, .4)}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 140, height: 8, borderRadius: 4, background: C.ink, opacity: .25}}/>
      <Bus x={((t * 210) % 1200) - 280}/>
    </Box>
    <Sticker name="apple" x={600} y={760} w={240} start={2.0}/>
    <Bubble x={40} y={900} p={pop(5.6)} tail="right" bg={C.lime}>Đổi 1 từ, đổi cả nghĩa!</Bubble>
  </Shell>;
};

// ───────────────────────── RECAP ─────────────────────────
export const RECAP: [string, string][] = [
  ['Từ để hỏi + to V', 'S + V + what / where / how… + to V · không dùng why'],
  ['So sánh kép', 'The + so sánh hơn + S + V, the + so sánh hơn + S + V'],
  ['Cụm động từ', 'look at · get up · turn down · break down · give up · come down with · hang out with · cut down on'],
  ['Câu điều kiện loại 1', 'If + S + V(s/es), S + modal + V · Unless = If … not'],
  ['Động từ khuyết thiếu', 'will sẽ · can có thể · must phải · may có thể · should nên · might có lẽ'],
];

export const Recap: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const flash = Math.max(0, 1 - Math.abs(t - 10.3) / .25);
  return <Shell dur={dur} noEnter={noEnter}>
    <Box y={0} w={860} style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', opacity: prog(t, .1)}}>
      <span style={{fontWeight: 900, fontSize: 64, color: C.ink}}>Tóm tắt <span style={{color: C.green}}>5 điểm</span></span>
      <Crown w={70} style={{transform: `scale(${pop(.3)}) rotate(12deg)`}}/>
    </Box>
    {RECAP.map(([h, b], i) => {
      const p = pop(.7 + i * 1.5, 13);
      return <Box key={h} y={105 + i * 204} w={860} h={188} style={{transform: `translateX(${(1 - clamp(p)) * 700}px) rotate(${(1 - clamp(p)) * 6}deg)`}}>
        <div style={{display: 'flex', gap: 22, height: '100%', background: C.white, borderRadius: 28, border: `3px solid ${C.ink}`,
          padding: '20px 24px', boxShadow: '0 8px 0 rgba(11,59,42,.15)', alignItems: 'flex-start'}}>
          <span style={{flexShrink: 0, width: 62, height: 62, borderRadius: 18, background: C.green, color: C.white, fontWeight: 900,
            fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</span>
          <div>
            <div style={{fontWeight: 900, fontSize: 38, color: C.ink}}>{h}</div>
            <div style={{fontWeight: 700, fontSize: 28, color: C.deep, lineHeight: 1.3, marginTop: 4}}>{b}</div>
          </div>
        </div>
      </Box>;
    })}
    <div style={{position: 'absolute', left: -80, top: -250, width: 1080, height: 1920, background: '#fff', opacity: flash, pointerEvents: 'none'}}/>
  </Shell>;
};

// ───────────────────────── OUTRO ─────────────────────────
export const Outro: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  return <Shell dur={dur} noEnter={noEnter}>
    {Array.from({length: 46}, (_, i) => {
      const x = (i * 97) % 1080 - 80;
      const y = ((t * (180 + (i % 5) * 40) + i * 131) % 1500) - 300;
      const cols = [C.lime, C.yellow, C.green, C.red, C.white];
      return <div key={i} style={{position: 'absolute', left: x, top: y - 250, width: 18, height: 30, borderRadius: 5,
        background: cols[i % 5], transform: `rotate(${t * 200 + i * 40}deg)`, opacity: prog(t, .2, .4) * .9}}/>;
    })}
    <Box y={20} w={860} style={{textAlign: 'center'}}>
      <div style={{fontWeight: 900, fontSize: 72, color: C.ink, transform: `scale(${pop(.15)})`}}>Chúc bạn</div>
      <div style={{fontWeight: 900, fontSize: 104, color: C.green, transform: `scale(${pop(.4, 9)})`}}>đạt điểm 10!</div>
    </Box>
    <Sticker name="grad" x={180} y={330} w={500} start={.3} bob={.6}/>
    <Box y={1010} w={860} style={{display: 'flex', justifyContent: 'center'}}>
      <Tile size={40} bg={C.lime} color={C.ink} p={pop(1.0)} style={{border: `4px solid ${C.ink}`, gap: 12}}>
        <Crown w={46}/>Follow để đón chờ phần 2 nhé!</Tile>
    </Box>
  </Shell>;
};

export {Type};

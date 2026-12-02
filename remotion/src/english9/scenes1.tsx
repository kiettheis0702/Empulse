import React from 'react';
import {Img, staticFile} from 'remotion';
import {
  Arrow, Box, Bubble, C, Card, Crown, Check, Cross, Label, Mark, Shell, Stamp, Sticker, Strike, Tag, Tile, Type,
  clamp, easeInOut, easeOut, mix, prog, usePop, useT,
} from './kit';

export type SceneProps = {dur: number; noEnter?: boolean};

const Plus = ({p = 1}: {p?: number}) =>
  <span style={{fontWeight: 900, fontSize: 52, color: C.green, opacity: clamp(p), margin: '0 2px'}}>+</span>;

/** Inline slot: dashed placeholder that a tile pops into. */
const Slot: React.FC<{p: number; children: React.ReactNode; bg: string; color?: string; size?: number}> = ({p, children, bg, color, size = 54}) =>
  <span style={{position: 'relative', display: 'inline-block', margin: '0 6px', verticalAlign: 'middle'}}>
    <span style={{position: 'absolute', inset: 0, border: `4px dashed ${C.muted}`, borderRadius: size * .32, opacity: 1 - clamp(p * 2)}}/>
    <Tile bg={bg} color={color} size={size} p={p} rot={(1 - clamp(p)) * -12}>{children}</Tile>
  </span>;

// ───────────────────────── HOOK ─────────────────────────
export const Hook: React.FC<SceneProps> = ({dur}) => {
  const {t} = useT();
  const pop = usePop();
  const lines: [string, string, number][] = [['ÔN TRỌN', C.ink, .25], ['NGỮ PHÁP', C.ink, .5], ['CUỐI KỲ', C.green, .75]];
  const chips = ['Từ để hỏi + to V', 'So sánh kép', 'Cụm động từ', 'Câu điều kiện loại 1', 'Động từ khuyết thiếu'];
  return <Shell dur={dur} noEnter>
    <Box y={-4} style={{display: 'flex', alignItems: 'center', gap: 16}}>
      <Crown w={64} style={{transform: `scale(${pop(0, 9)}) rotate(${(1 - clamp(pop(0, 9))) * -40}deg)`}}/>
      <Tile bg={C.green} size={34} p={pop(.15)}>TIẾNG ANH 9 · UNIT 1–3</Tile>
    </Box>
    {lines.map(([s, col, at], i) => {
      const p = pop(at, 9, 200);
      return <Box key={s} y={80 + i * 150} style={{fontWeight: 900, fontSize: 130, lineHeight: 1.15, color: col, letterSpacing: -2,
        transform: `scale(${mix(1.6, 1, clamp(p))})`, transformOrigin: '0 50%', opacity: clamp(p * 2)}}>
        {i === 2 ? <><Mark p={prog(t, 1.2, .5)} color={C.lime}>{s}</Mark>
          <span style={{display: 'inline-block', marginLeft: 18, fontSize: 56, letterSpacing: 0, color: C.ink, verticalAlign: 'middle',
            transform: `scale(${pop(1.35, 9, 220)}) rotate(-4deg)`, opacity: clamp(pop(1.35) * 2)}}>(PHẦN 1)</span></> : s}
      </Box>;
    })}
    <Box y={560} style={{fontWeight: 800, fontSize: 46, color: C.deep, opacity: prog(t, 1.4, .4)}}>
      5 chủ điểm · Unit 1, 2, 3
    </Box>
    {chips.map((c, i) => {
      const p = pop(2.0 + i * .32, 12, 160);
      return <Box key={c} y={665 + i * 96} style={{transform: `translateX(${(1 - p) * -500}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, background: C.white, border: `3px solid ${C.ink}`,
          borderRadius: 22, padding: '12px 22px 12px 12px', boxShadow: '0 7px 0 rgba(11,59,42,.18)'}}>
          <span style={{background: C.green, color: C.white, fontWeight: 900, fontSize: 30, borderRadius: 14, width: 56, height: 52,
            display: 'flex', alignItems: 'center', justifyContent: 'center'}}>0{i + 1}</span>
          <span style={{fontWeight: 800, fontSize: 34, color: C.ink}}>{c}</span>
        </div>
      </Box>;
    })}
    <Box x={500} y={640} w={380} h={380} style={{opacity: prog(t, 1.0, .6)}}>
      <svg viewBox="-100 -100 200 200" width={380} height={380} style={{transform: `rotate(${t * 25}deg)`}}>
        <polygon fill={C.lime} points={Array.from({length: 24}, (_, k) => {
          const r = k % 2 ? 62 : 96; const a = Math.PI * k / 12;
          return `${Math.cos(a) * r},${Math.sin(a) * r}`;
        }).join(' ')}/>
      </svg>
    </Box>
    <Sticker name="score-cuoiky" x={540} y={580} w={320} start={1.0} tilt={4}/>
  </Shell>;
};

// ───────────────────────── CHAPTER CARD ─────────────────────────
export const ChapterCard: React.FC<{dur: number; n: string; title: string; sub: string}> = ({dur, n, title, sub}) => {
  const {t} = useT();
  const pop = usePop();
  const open = easeOut(t / .45);
  const leave = easeInOut((t - (dur - .5)) / .5);
  return <div style={{position: 'absolute', inset: 0, background: C.deep, overflow: 'hidden',
    clipPath: `circle(${open * 150}% at 50% 45%)`, transform: `translateY(${-leave * 100}%)`}}>
    <div style={{position: 'absolute', inset: -200, transform: `translateX(${(t * 60) % 120}px)`,
      backgroundImage: `repeating-linear-gradient(-45deg, rgba(198,244,50,.07) 0 40px, transparent 40px 120px)`}}/>
    <div style={{position: 'absolute', left: 448, top: 330, transform: `translateY(${(1 - pop(.15, 10)) * -200}px)`, opacity: clamp(pop(.15) * 2)}}>
      <Crown w={80}/></div>
    <div style={{position: 'absolute', left: 80, width: 817, top: 470, textAlign: 'center', fontWeight: 900, fontSize: 400, lineHeight: 1,
      color: 'transparent', WebkitTextStroke: `8px ${C.lime}`, transform: `scale(${mix(.6, 1, pop(.05, 10, 150))})`}}>{n}</div>
    <div style={{position: 'absolute', left: 80, width: 817, top: 930, textAlign: 'center', fontWeight: 900, fontSize: 84, lineHeight: 1.1,
      color: C.white, transform: `translateY(${(1 - pop(.25)) * 80}px)`, opacity: clamp(pop(.25) * 2)}}>{title}</div>
    <div style={{position: 'absolute', left: 80, width: 817, top: 1150, textAlign: 'center', fontWeight: 800, fontSize: 44,
      color: C.lime, opacity: prog(t, .55, .4)}}>{sub}</div>
  </div>;
};

// ───────────────────────── 01a FORMULA + EXAMPLE ─────────────────────────
export const WhFormula: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const wh = ['what', 'where', 'when', 'how', 'who', 'which + N'];
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="01" text="TỪ ĐỂ HỎI + TO V"/>
    <Box y={86}><Label>Công thức</Label></Box>
    <Box y={136} style={{display: 'flex', alignItems: 'center', gap: 12}}>
      <Tile size={50} p={pop(.3)}>S + V</Tile><Plus p={prog(t, .9)}/>
      <Tile size={50} bg={C.yellow} color={C.ink} p={pop(1.3)}>từ để hỏi</Tile><Plus p={prog(t, 2.2)}/>
      <Tile size={50} bg={C.green} p={pop(2.6)}>to V</Tile>
    </Box>
    <Box y={262} w={860} style={{display: 'flex', flexWrap: 'wrap', gap: 12}}>
      {wh.map((w, i) => <Tile key={w} size={32} bg={C.white} color={C.ink} p={pop(3.1 + i * .14)}
        style={{border: `3px solid ${C.yellow}`}} edge="rgba(255,212,59,.6)">{w}</Tile>)}
    </Box>
    <Box y={380} w={860}>
      <Card p={pop(4.6, 13)}>
        <Label size={26}>Ví dụ</Label>
        <div style={{fontWeight: 900, fontSize: 58, color: C.ink, lineHeight: 1.6, marginTop: 6}}>
          I don’t know <Slot p={pop(5.9)} bg={C.yellow} color={C.ink}>what</Slot>
          <Slot p={pop(6.4)} bg={C.green}>to do</Slot> next.
        </div>
        <div style={{fontWeight: 700, fontSize: 38, color: C.muted, marginTop: 8}}>
          <Type text="Tôi không biết nên làm gì tiếp theo." p={(t - 7.6) / 1.6}/>
        </div>
      </Card>
    </Box>
    <Box y={1010}><Tile size={42} bg={C.lime} color={C.ink} p={pop(9.3)}>what to do = nên làm gì</Tile></Box>
    <Sticker name="books" x={650} y={700} w={190} start={4.4}/>
    {t < 7.8
      ? <Bubble x={250} y={790} p={pop(5.0)} tail="right">Làm gì đây ta?</Bubble>
      : <Bubble x={230} y={790} p={pop(7.8)} tail="right" bg={C.lime}>À, what to do!</Bubble>}
  </Shell>;
};

// ───────────────────────── 01b EXAMPLE 2 + CLAUSE SQUEEZE ─────────────────────────
export const WhUsage: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const strike = prog(t, 5.2, .5);
  const squeeze = easeInOut((t - 6.0) / .8);
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="01" text="TỪ ĐỂ HỎI + TO V"/>
    <Box y={80} w={860}>
      <Card p={pop(.15, 13)}>
        <Label size={26}>Ví dụ 2</Label>
        <div style={{fontWeight: 900, fontSize: 54, color: C.ink, lineHeight: 1.3, marginTop: 8}}>
          Can you show me <Mark p={prog(t, 1.0, .6)}>how to use</Mark> this machine?
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 18}}>
          <Tile size={36} bg={C.green} p={pop(1.7)}>how to use</Tile>
          <Arrow w={60} p={prog(t, 1.9, .3)}/>
          <Tile size={36} bg={C.yellow} color={C.ink} p={pop(2.0)}>cách dùng</Tile>
        </div>
        <div style={{fontWeight: 700, fontSize: 36, color: C.muted, marginTop: 14}}>
          <Type text="Bạn chỉ tôi cách dùng máy này nhé?" p={(t - 2.4) / 1.5}/>
        </div>
      </Card>
    </Box>
    <Box y={560} style={{opacity: prog(t, 4.4, .4)}}><Label color={C.deep}>Thay cho cả một mệnh đề</Label></Box>
    <Box y={620} w={860} style={{opacity: prog(t, 4.6, .4), transform: `translateY(${(1 - prog(t, 4.6, .4)) * 40}px)`}}>
      <div style={{background: C.white, borderRadius: 30, border: `3px dashed ${C.green}`, padding: '24px 32px',
        fontWeight: 900, fontSize: 54, color: C.ink, lineHeight: 1.35}}>
        I don’t know<br/>what{' '}
        <span style={{display: 'inline-block', maxWidth: mix(320, 0, squeeze), overflow: 'hidden', whiteSpace: 'nowrap',
          verticalAlign: 'bottom', color: C.red, opacity: 1 - squeeze}}>
          <Strike p={strike}>I should</Strike>&nbsp;
        </span>
        <span style={{display: 'inline-block', maxWidth: mix(0, 140, squeeze), overflow: 'hidden', whiteSpace: 'nowrap', verticalAlign: 'bottom'}}>
          <span style={{color: C.green}}>to</span>&nbsp;
        </span>
        do
      </div>
    </Box>
    <Box y={880} style={{display: 'flex', flexDirection: 'column', gap: 18}}>
      <Tile size={38} bg={C.lime} color={C.ink} p={pop(7.0)}>= nên làm gì</Tile>
      <Tile size={38} bg={C.lime} color={C.ink} p={pop(7.5)}>= có thể làm gì</Tile>
    </Box>
    <Sticker name="chibi" x={520} y={890} w={330} start={4.8}/>
  </Shell>;
};

// ───────────────────────── 01c VERBS + WHY TRAP ─────────────────────────
export const WhTrap: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const verbs = ['know', 'decide', 'ask', 'wonder', 'tell', 'show', 'explain', 'learn', 'find out'];
  const shake = Math.sin(t * 46) * 14 * (t > 6.3 && t < 7.0 ? 1 : 0);
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="01" text="TỪ ĐỂ HỎI + TO V"/>
    <Box y={86}><Label>Hay đi sau các động từ</Label></Box>
    <Box y={140} w={860} style={{display: 'flex', flexWrap: 'wrap', gap: 18}}>
      {verbs.map((v, i) => {
        const p = pop(.4 + i * .42);
        return <span key={v} style={{transform: `translateY(${Math.sin(t * 2 + i) * 4}px)`}}>
          <Tile size={44} bg={i % 2 ? C.white : C.mint} color={C.ink} p={p} style={{border: `3px solid ${C.ink}`}}>{v}</Tile>
        </span>;
      })}
    </Box>
    <Box y={500} style={{opacity: prog(t, 5.4, .3)}}><Label color={C.red} size={32}>Bẫy hay gặp</Label></Box>
    <Box y={560} style={{display: 'flex', alignItems: 'center', gap: 14}}>
      <span style={{position: 'relative', transform: `translate(${shake}px, ${(1 - pop(5.7, 9)) * -160}px)`, display: 'inline-block'}}>
        <Tile size={64} bg={C.yellow} color={C.ink} p={clamp(pop(5.7, 9) * 2)}>why</Tile>
        <span style={{position: 'absolute', right: -26, top: -26}}><Cross size={62} p={pop(6.9)}/></span>
      </span>
      <Plus p={prog(t, 5.7)}/>
      <Tile size={64} bg={C.green} p={pop(5.8)}>to V</Tile>
    </Box>
    <Box y={720} x={10}><Stamp p={prog(t, 7.3, .3)}>KHÔNG DÙNG!</Stamp></Box>
    <Sticker name="witch" x={500} y={790} w={350} start={6.0}/>
    <Bubble x={40} y={900} p={pop(8.0)} tail="right" bg={C.lime}>Đừng sa bẫy nha!</Bubble>
  </Shell>;
};

// ───────────────────────── 02a DOUBLE COMPARATIVE ─────────────────────────
export const DoubleFormula: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const row = (start: number, the: string, comma = false) =>
    <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
      <Tile size={46} bg={C.lime} color={C.ink} p={pop(start)}>{the}</Tile><Plus p={prog(t, start + .3)}/>
      <Tile size={46} bg={C.yellow} color={C.ink} p={pop(start + .6)}>so sánh hơn</Tile><Plus p={prog(t, start + .9)}/>
      <Tile size={46} p={pop(start + 1.2)}>S + V</Tile>
      {comma && <span style={{fontWeight: 900, fontSize: 80, color: C.red, opacity: prog(t, 2.6), lineHeight: 1,
        transform: `scale(${mix(2, 1, prog(t, 2.6, .3))})`}}>,</span>}
    </div>;
  const pump = t < 8.4 ? prog(t, 7.2, 1.2) : .55 + .45 * Math.cos((t - 8.4) * 2.2);
  const bar = (label: string, color: string, y: number) =>
    <Box y={y} style={{display: 'flex', alignItems: 'center', gap: 20, opacity: prog(t, 7.0, .4)}}>
      <span style={{width: 190, fontWeight: 800, fontSize: 32, color: C.ink, whiteSpace: 'nowrap'}}>{label}</span>
      <div style={{width: 280, height: 44, borderRadius: 22, background: C.white, border: `3px solid ${C.ink}`, overflow: 'hidden'}}>
        <div style={{width: `${12 + 88 * pump}%`, height: '100%', background: color, borderRadius: 22}}/>
      </div>
    </Box>;
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="02" text="SO SÁNH KÉP"/>
    <Box y={70} style={{fontWeight: 900, fontSize: 96, color: C.ink, opacity: prog(t, .1, .4)}}>
      Càng… <span style={{color: C.green}}>càng…</span>
    </Box>
    <Box y={210} style={{display: 'flex', flexDirection: 'column', gap: 22}}>
      {row(.9, 'The', true)}
      {row(3.0, 'the')}
    </Box>
    <Box y={500} w={860}>
      <Card p={pop(5.5, 13)} style={{padding: '24px 32px'}}>
        <div style={{fontWeight: 900, fontSize: 50, color: C.ink, lineHeight: 1.35}}>
          The <Mark p={prog(t, 6.2, .5)}>harder</Mark> you study,<br/>
          the <Mark p={prog(t, 7.4, .5)}>better</Mark> results you get.
        </div>
      </Card>
    </Box>
    {bar('Học chăm', C.green, 760)}
    {bar('Kết quả', C.yellow, 840)}
    <Box y={940} w={480} style={{fontWeight: 800, fontSize: 40, color: C.deep, lineHeight: 1.3}}>
      <Type text="Càng học chăm, kết quả càng tốt." p={(t - 10.0) / 1.4}/>
    </Box>
    <Sticker name="desk" x={540} y={780} w={320} start={7.0}/>
  </Shell>;
};

// ───────────────────────── 02b MORE + IRREGULAR ─────────────────────────
export const DoubleIrregular: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const pairs: [string, string, number][] = [['good', 'better', 5.0], ['bad', 'worse', 6.2], ['much / many', 'more', 7.4], ['little', 'less', 8.7]];
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="02" text="SO SÁNH KÉP"/>
    <Box y={80} w={860}>
      <Card p={pop(.1, 13)} style={{padding: '24px 32px'}}>
        <div style={{fontWeight: 900, fontSize: 48, color: C.ink, lineHeight: 1.35}}>
          The <Mark p={prog(t, .8, .4)}>more</Mark> you practise,<br/>the <Mark p={prog(t, 1.6, .4)}>more</Mark> confident you become.
        </div>
        <div style={{fontWeight: 700, fontSize: 34, color: C.muted, marginTop: 10}}>
          <Type text="Càng luyện tập, bạn càng tự tin." p={(t - 2.4) / 1.3}/>
        </div>
      </Card>
    </Box>
    <Box y={470} style={{opacity: prog(t, 4.0, .4)}}><Label color={C.deep} size={32}>Bất quy tắc · nhớ kỹ</Label></Box>
    {pairs.map(([a, b, at], i) => {
      const flip = easeInOut((t - at) / .6);
      const showBack = flip > .5;
      const p = pop(4.2 + i * .12);
      return <Box key={a} x={(i % 2) * 440} y={530 + Math.floor(i / 2) * 210} w={420} h={180}
        style={{perspective: 1200, transform: `scale(${p})`, opacity: clamp(p * 2)}}>
        <div style={{width: '100%', height: '100%', borderRadius: 30, border: `4px solid ${C.ink}`,
          background: showBack ? C.green : C.white, color: showBack ? C.white : C.ink,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontWeight: 900, fontSize: showBack ? 70 : 58,
          transform: `rotateY(${flip * 180 + (showBack ? 180 : 0)}deg)`, boxShadow: '0 10px 0 rgba(11,59,42,.18)'}}>
          {showBack ? b : a}
        </div>
      </Box>;
    })}
    <Box y={1000} style={{display: 'flex', alignItems: 'center', gap: 18, opacity: prog(t, 9.6, .3)}}>
      <span style={{fontWeight: 900, fontSize: 50, color: C.red}}><Strike p={prog(t, 9.8, .4)}>gooder</Strike></span>
      <Cross size={52} p={pop(9.9)}/>
      <span style={{width: 30}}/>
      <Tile size={46} bg={C.green} p={pop(10.2)}>better</Tile>
      <Check size={52} p={pop(10.3)}/>
    </Box>
  </Shell>;
};

export {Img, staticFile};

import React from 'react';
import {
  Arrow, Box, Bubble, C, Card, Check, Cross, Crown, Label, Mark, Shell, Stamp, Sticker, Strike, Tag, Tile, Type,
  clamp, easeInOut, mix, prog, usePop, useT,
} from '../english9/kit';

// Part 2 (Unit 4–6) keeps the Part 1 motion language: tiles, cards, chapter cards, stickers on mint.
export type SceneProps = {dur: number; noEnter?: boolean};

const Plus = ({p = 1}: {p?: number}) =>
  <span style={{fontWeight: 900, fontSize: 46, color: C.green, opacity: clamp(p), margin: '0 2px'}}>+</span>;

const Sign: React.FC<{s: string; p: number}> = ({s, p}) =>
  <span style={{width: 70, height: 70, borderRadius: '50%', flexShrink: 0, background: C.ink, color: C.lime, fontWeight: 900, fontSize: 40,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, opacity: clamp(p * 2)}}>{s}</span>;

type T3 = [string, string, string?];  // text, bg, color
const tile = (x: T3, p: number, size = 44) =>
  <Tile size={size} bg={x[1]} color={x[2] || (x[1] === C.ink || x[1] === C.green ? C.white : C.ink)} p={p}>{x[0]}</Tile>;

/** Three formula rows (+)(–)(?), tiles pop left→right. */
const Formula: React.FC<{rows: {sign: string; at: number; tiles: T3[]}[]; y: number}> = ({rows, y}) => {
  const {t} = useT();
  const pop = usePop();
  return <>{rows.map((r, i) => <Box key={i} y={y + i * 104} style={{display: 'flex', alignItems: 'center', gap: 10}}>
    <Sign s={r.sign} p={pop(r.at)}/>
    {r.tiles.map((x, k) => <React.Fragment key={k}>
      {k > 0 && <Plus p={prog(t, r.at + k * .22)}/>}
      {tile(x, pop(r.at + k * .22), 38)}
    </React.Fragment>)}
  </Box>)}</>;
};

/** Pronoun chips fly from a pool row into two labelled baskets. */
const PronounSort: React.FC<{y: number; heads: [string, string]; groups: [string[], string[]]; at: [number, number]}> = ({y, heads, groups, at}) => {
  const {t} = useT();
  const pop = usePop();
  const all = [...groups[0].map((w, k) => ({w, b: 0, k})), ...groups[1].map((w, k) => ({w, b: 1, k}))];
  const BW = 415, poolY = y, binY = y + 110;
  return <>
    {[0, 1].map(b => <Box key={b} x={b * 445} y={binY} w={BW} h={250} style={{opacity: prog(t, at[0] - .6, .4)}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 30, border: `4px dashed ${b ? C.green : C.ink}`, background: 'rgba(255,255,255,.55)'}}/>
      <div style={{position: 'absolute', left: 20, top: 20}}>{tile([heads[b], b ? C.green : C.ink], pop(at[0] - .5), 48)}</div>
    </Box>)}
    {all.map(({w, b, k}, i) => {
      const fly = easeInOut((t - (at[b] + k * .22)) / .55);
      const x0 = 10 + i * 122, y0 = poolY;
      const x1 = b * 445 + 22 + (k % 3) * 128, y1 = binY + 110 + Math.floor(k / 3) * 66;
      const x = mix(x0, x1, fly), yy = mix(y0, y1, fly) - Math.sin(Math.PI * fly) * 90;
      const p = pop(at[0] - .9 + i * .06);
      return <Box key={w} x={x} y={yy} style={{transform: `scale(${p})`, opacity: clamp(p * 2)}}>
        <Tile size={34} bg={C.white} color={C.ink} style={{border: `3px solid ${fly > .9 ? (b ? C.green : C.ink) : C.muted}`, minWidth: 100}}>{w}</Tile>
      </Box>;
    })}
  </>;
};

// ───────────────────────── HOOK ─────────────────────────
export const Hook: React.FC<SceneProps> = ({dur}) => {
  const {t} = useT();
  const pop = usePop();
  const lines: [string, string, number][] = [['ÔN TRỌN', C.ink, .25], ['NGỮ PHÁP', C.ink, .5], ['CUỐI KỲ', C.green, .75]];
  const chips = ['Quá khứ tiếp diễn', 'Câu ước ở hiện tại', 'Hiện tại hoàn thành', 'Động từ + to V / V-ing'];
  return <Shell dur={dur} noEnter>
    <Box y={-4} style={{display: 'flex', alignItems: 'center', gap: 16}}>
      <Crown w={64} style={{transform: `scale(${pop(0, 9)}) rotate(${(1 - clamp(pop(0, 9))) * -40}deg)`}}/>
      <Tile bg={C.green} size={34} p={pop(.15)}>TIẾNG ANH 9 · UNIT 4–6</Tile>
    </Box>
    {lines.map(([s, col, at], i) => {
      const p = pop(at, 9, 200);
      return <Box key={s} y={80 + i * 150} style={{fontWeight: 900, fontSize: 130, lineHeight: 1.15, color: col, letterSpacing: -2,
        transform: `scale(${mix(1.6, 1, clamp(p))})`, transformOrigin: '0 50%', opacity: clamp(p * 2)}}>
        {i === 2 ? <><Mark p={prog(t, 1.2, .5)} color={C.lime}>{s}</Mark>
          <span style={{display: 'inline-block', marginLeft: 18, fontSize: 56, letterSpacing: 0, color: C.ink, verticalAlign: 'middle',
            transform: `scale(${pop(1.35, 9, 220)}) rotate(-4deg)`, opacity: clamp(pop(1.35) * 2)}}>(PHẦN 2)</span></> : s}
      </Box>;
    })}
    <Box y={560} style={{fontWeight: 800, fontSize: 46, color: C.deep, opacity: prog(t, 1.4, .4)}}>4 chủ điểm · Unit 4, 5, 6</Box>
    {chips.map((c, i) => {
      const p = pop(2.0 + i * .35, 12, 160);
      return <Box key={c} y={670 + i * 100} style={{transform: `translateX(${(1 - p) * -500}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, background: C.white, border: `3px solid ${C.ink}`,
          borderRadius: 22, padding: '12px 22px 12px 12px', boxShadow: '0 7px 0 rgba(11,59,42,.18)'}}>
          <span style={{background: C.green, color: C.white, fontWeight: 900, fontSize: 30, borderRadius: 14, width: 56, height: 52,
            display: 'flex', alignItems: 'center', justifyContent: 'center'}}>0{i + 1}</span>
          <span style={{fontWeight: 800, fontSize: 34, color: C.ink}}>{c}</span>
        </div>
      </Box>;
    })}
    <Box x={540} y={620} w={340} h={340} style={{opacity: prog(t, 1.0, .6)}}>
      <svg viewBox="-100 -100 200 200" width={340} height={340} style={{transform: `rotate(${t * 25}deg)`}}>
        <polygon fill={C.lime} points={Array.from({length: 24}, (_, k) => {
          const r = k % 2 ? 62 : 96; const a = Math.PI * k / 12;
          return `${Math.cos(a) * r},${Math.sin(a) * r}`;
        }).join(' ')}/>
      </svg>
    </Box>
    <Sticker name="score-cuoiky" x={540} y={580} w={320} start={1.0} tilt={4}/>
  </Shell>;
};

// ───────────────────────── 01 PAST CONTINUOUS ─────────────────────────
export const PcFormula: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="01" text="QUÁ KHỨ TIẾP DIỄN"/>
    <Box y={70} style={{fontWeight: 900, fontSize: 64, color: C.ink, opacity: prog(t, .2, .4)}}>
      Đang làm gì… <span style={{color: C.green}}>lúc đó?</span>
    </Box>
    <Formula y={180} rows={[
      {sign: '+', at: .9, tiles: [['S', C.ink], ['was / were', C.yellow], ['V-ing', C.green]]},
      {sign: '–', at: 3.3, tiles: [['S', C.ink], ['was / were', C.yellow], ['not', C.red, C.white], ['V-ing', C.green]]},
      {sign: '?', at: 5.0, tiles: [['Was / Were', C.yellow], ['S', C.ink], ['V-ing', C.green]]},
    ]}/>
    <PronounSort y={530} heads={['was', 'were']} groups={[['I', 'he', 'she', 'it'], ['you', 'we', 'they']]} at={[8.5, 10.6]}/>
    <Sticker name="desk" x={650} y={935} w={210} start={1.0}/>
  </Shell>;
};

export const PcUsage: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const grow = easeInOut((t - 1.0) / 3.0);
  const hit = pop(4.2, 8, 260);
  const flash = Math.max(0, 1 - Math.abs(t - 4.3) / .2);
  const signs = ['at 8 p.m. yesterday', 'at this time last week', 'when', 'while'];
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="01" text="QUÁ KHỨ TIẾP DIỄN"/>
    <Box y={70} style={{fontWeight: 900, fontSize: 56, color: C.ink, opacity: prog(t, .2, .4)}}>
      Đang làm thì… <span style={{color: C.red}}>bị chen ngang!</span>
    </Box>
    <Box y={170} w={860} h={330} style={{opacity: prog(t, .4, .4)}}>
      <svg width={860} height={330} style={{overflow: 'visible'}}>
        <line x1={10} y1={250} x2={840} y2={250} stroke={C.ink} strokeWidth={6} strokeLinecap="round"/>
        <path d="M822 236 L846 250 L822 264" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"/>
        <rect x={60} y={150} width={grow * 640} height={60} rx={30} fill={C.yellow} stroke={C.ink} strokeWidth={4}
          style={{filter: `brightness(${1 + flash * .4})`}}/>
        <g transform={`translate(430 ${mix(-60, 0, clamp(hit))})`} opacity={clamp(hit * 2)}>
          <polygon points="0,10 -26,110 -2,110 -18,200 34,80 8,80 26,10" fill={C.red} stroke={C.ink} strokeWidth={4} strokeLinejoin="round"/>
        </g>
      </svg>
      <div style={{position: 'absolute', left: 70, top: 160, fontWeight: 900, fontSize: 34, color: C.ink, opacity: prog(t, 1.4, .3)}}>was cooking</div>
      <div style={{position: 'absolute', left: 60, top: 268, fontWeight: 800, fontSize: 28, color: C.muted, opacity: prog(t, 2.0, .4)}}>đang nấu ăn · quá khứ tiếp diễn</div>
      <div style={{position: 'absolute', left: 520, top: 40, opacity: clamp(hit * 2)}}>{tile(['phone rang', C.red, C.white], hit, 38)}</div>
      <div style={{position: 'absolute', left: 470, top: 105, whiteSpace: 'nowrap', fontWeight: 800, fontSize: 28, color: C.red, opacity: prog(t, 4.8, .4)}}>chen ngang · quá khứ đơn</div>
    </Box>
    <Box y={540} w={860}>
      <Card p={pop(5.5, 13)} style={{padding: '24px 32px'}}>
        <Label size={26}>Ví dụ</Label>
        <div style={{fontWeight: 900, fontSize: 52, color: C.ink, lineHeight: 1.35, marginTop: 6}}>
          She <Mark p={prog(t, 6.2, .5)}>was cooking</Mark> when the phone <Mark p={prog(t, 7.0, .4)} color={C.lime}>rang</Mark>.
        </div>
        <div style={{fontWeight: 700, fontSize: 34, color: C.muted, marginTop: 10}}>
          <Type text="Cô ấy đang nấu ăn thì điện thoại reo." p={(t - 7.2) / 1.2}/>
        </div>
      </Card>
    </Box>
    <Box y={880} style={{opacity: prog(t, 8.3, .3)}}><Label color={C.deep}>Dấu hiệu</Label></Box>
    <Box y={930} w={860} style={{display: 'flex', flexWrap: 'wrap', gap: 14}}>
      {signs.map((s, i) => <Tile key={s} size={34} bg={C.white} color={C.ink} p={pop(8.6 + i * .7)}
        style={{border: `3px solid ${C.green}`}} edge="rgba(22,163,74,.4)">{s}</Tile>)}
    </Box>
  </Shell>;
};

// ───────────────────────── 02 WISH ─────────────────────────
export const WishFormula: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const flip = easeInOut((t - 4.0) / .5);
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="02" text="CÂU ƯỚC Ở HIỆN TẠI"/>
    <Box y={70} style={{fontWeight: 900, fontSize: 60, color: C.ink, opacity: prog(t, .2, .4)}}>
      Ước gì… <span style={{color: C.green}}>trái với hiện tại</span>
    </Box>
    <Box y={180} style={{display: 'flex', alignItems: 'center', gap: 10}}>
      {tile(['S', C.ink], pop(1.1), 46)}<Plus p={prog(t, 1.4)}/>
      {tile(['wish', C.green], pop(1.6), 46)}<Plus p={prog(t, 1.9)}/>
      {tile(['S', C.ink], pop(2.4), 46)}<Plus p={prog(t, 2.7)}/>
      {tile(['V2 / V-ed', C.yellow], pop(3.0), 46)}
    </Box>
    <Box y={300} style={{display: 'flex', alignItems: 'center', gap: 20, opacity: prog(t, 3.4, .3)}}>
      <span style={{display: 'inline-block', transform: `rotateX(${Math.sin(flip * Math.PI) * 90}deg)`}}>
        {tile([flip < .5 ? 'have' : 'had', flip < .5 ? C.white : C.yellow], 1, 50)}
      </span>
      <Arrow w={70} p={prog(t, 4.4, .3)}/>
      <span style={{fontWeight: 800, fontSize: 34, color: C.deep, opacity: prog(t, 4.5, .3)}}>lùi về quá khứ đơn</span>
    </Box>
    <Box y={430} w={860}>
      <Card p={pop(5.9, 13)} style={{padding: '20px 30px', background: '#F4F4F4'}}>
        <Label size={26}>Thực tế</Label>
        <div style={{fontWeight: 800, fontSize: 44, color: C.muted, marginTop: 4}}>
          <Strike p={prog(t, 6.9, .4)}>I don’t have much free time.</Strike>
        </div>
      </Card>
    </Box>
    <Box y={650} w={860} style={{transform: `scale(${pop(7.3, 10)})`, transformOrigin: '50% 0', opacity: clamp(pop(7.3) * 2)}}>
      <div style={{position: 'relative', background: C.white, border: `4px solid ${C.ink}`, borderRadius: 70, padding: '30px 40px',
        boxShadow: '0 12px 0 rgba(11,59,42,.15)'}}>
        <Label size={26} color={C.green}>Điều ước</Label>
        <div style={{fontWeight: 900, fontSize: 50, color: C.ink, lineHeight: 1.3, marginTop: 4}}>
          I <Mark p={prog(t, 7.9, .4)} color={C.lime}>wish</Mark> I <Mark p={prog(t, 8.3, .4)}>had</Mark> more free time.
        </div>
        <div style={{fontWeight: 700, fontSize: 32, color: C.muted, marginTop: 8}}>
          <Type text="Ước gì tôi có nhiều thời gian rảnh hơn." p={(t - 8.7) / 1.3}/>
        </div>
        {[[60, -34, 30], [20, -70, 18]].map(([x, y, r], i) =>
          <div key={i} style={{position: 'absolute', right: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: C.white,
            border: `4px solid ${C.ink}`, opacity: prog(t, 7.6 + i * .15, .2)}}/>)}
      </div>
    </Box>
    <Sticker name="fairy" x={620} y={930} w={230} start={7.2}/>
  </Shell>;
};

export const WishBe: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const prons = ['I', 'he', 'she', 'it', 'you', 'we', 'they'];
  const pulse = 1 + .08 * Math.max(0, Math.sin(Math.PI * clamp((t - 2.4) / .4)));
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="02" text="CÂU ƯỚC Ở HIỆN TẠI"/>
    <Box y={70} style={{display: 'flex', alignItems: 'center', gap: 20, opacity: prog(t, .2, .4)}}>
      <span style={{fontWeight: 900, fontSize: 64, color: C.ink}}>Động từ be</span>
      <Arrow w={80} p={prog(t, .8, .3)}/>
      {tile(['were', C.green], pop(1.0), 56)}
    </Box>
    {prons.map((w, i) => {
      const fly = easeInOut((t - (1.3 + i * .12)) / .6);
      const x = mix(10 + i * 122, 330, fly), y = mix(230, 400, fly) - Math.sin(Math.PI * fly) * 60;
      const p = pop(.4 + i * .06);
      return <Box key={w} x={x} y={y} style={{transform: `scale(${p * (1 - .6 * fly)})`, opacity: clamp(p * 2) * (1 - clamp((fly - .8) * 5))}}>
        <Tile size={34} bg={C.white} color={C.ink} style={{border: `3px solid ${C.muted}`, minWidth: 100}}>{w}</Tile>
      </Box>;
    })}
    <Box x={270} y={380} style={{transform: `scale(${pulse})`, opacity: prog(t, 1.2, .3)}}>{tile(['were', C.green], 1, 64)}</Box>
    <Box x={590} y={392} style={{display: 'flex', alignItems: 'center', gap: 10, opacity: prog(t, 2.6, .3)}}>
      <span style={{fontWeight: 900, fontSize: 50, color: C.muted}}><Strike p={prog(t, 2.9, .3)}>was</Strike></span>
      <Cross size={50} p={pop(3.1)}/>
    </Box>
    <Box y={540} x={150}><Stamp p={prog(t, 3.4, .3)} color={C.green} rot={-6}>MỌI NGÔI</Stamp></Box>
    <Box y={700} w={860}>
      <Card p={pop(4.8, 13)} style={{padding: '24px 32px'}}>
        <Label size={26}>Ví dụ</Label>
        <div style={{fontWeight: 900, fontSize: 52, color: C.ink, marginTop: 6}}>
          I wish it <Mark p={prog(t, 5.6, .4)}>were</Mark> Sunday.
        </div>
        <div style={{fontWeight: 700, fontSize: 34, color: C.muted, marginTop: 8}}>
          <Type text="Ước gì hôm nay là Chủ nhật." p={(t - 6.0) / 1.0}/>
        </div>
      </Card>
    </Box>
    <Sticker name="apple" x={680} y={950} w={170} start={4.8}/>
  </Shell>;
};

// ───────────────────────── 03 PRESENT PERFECT ─────────────────────────
export const PpFormula: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="03" text="HIỆN TẠI HOÀN THÀNH"/>
    <Box y={70} style={{fontWeight: 900, fontSize: 64, color: C.ink, opacity: prog(t, .2, .4)}}>
      Đã… <span style={{color: C.green}}>đến bây giờ</span>
    </Box>
    <Formula y={180} rows={[
      {sign: '+', at: .9, tiles: [['S', C.ink], ['have / has', C.yellow], ['V3/V-ed', C.green]]},
      {sign: '–', at: 3.3, tiles: [['S', C.ink], ['have / has', C.yellow], ['not', C.red, C.white], ['V3/V-ed', C.green]]},
      {sign: '?', at: 5.0, tiles: [['Have / Has', C.yellow], ['S', C.ink], ['V3/V-ed', C.green]]},
    ]}/>
    <PronounSort y={530} heads={['have', 'has']} groups={[['I', 'you', 'we', 'they'], ['he', 'she', 'it']]} at={[8.5, 10.6]}/>
    <Sticker name="witch" x={660} y={950} w={200} start={1.0}/>
  </Shell>;
};

export const PpUsage: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const uses: [string, string[], number][] = [
    ['Trải nghiệm', ['ever', 'never'], .4],
    ['Đã xảy ra, không rõ khi nào', ['already', 'just', 'yet'], 2.2],
    ['Từ quá khứ kéo dài đến nay', ['since', 'for', 'so far'], 4.2],
  ];
  const arc = easeInOut((t - 7.8) / .8);
  const brace = easeInOut((t - 9.3) / .7);
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="03" text="HIỆN TẠI HOÀN THÀNH"/>
    {uses.map(([h, ws, at], i) => {
      const p = pop(at, 12);
      return <Box key={h} y={70 + i * 118} w={860} h={104} style={{transform: `translateX(${(1 - clamp(p)) * -600}px)`, opacity: clamp(p * 2)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, height: '100%', background: C.white, borderRadius: 24,
          border: `3px solid ${C.ink}`, padding: '0 20px', boxShadow: '0 7px 0 rgba(11,59,42,.15)'}}>
          <span style={{width: 54, height: 54, borderRadius: 16, background: C.green, color: C.white, fontWeight: 900, fontSize: 30,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{i + 1}</span>
          <span style={{fontWeight: 900, fontSize: 28, color: C.ink, flex: 1, whiteSpace: 'nowrap'}}>{h}</span>
          {ws.map((w, k) => <Tile key={w} size={26} bg={C.yellow} color={C.ink} p={pop(at + .4 + k * .2)}>{w}</Tile>)}
        </div>
      </Box>;
    })}
    <Box y={450} w={860} h={250} style={{opacity: prog(t, 6.8, .4)}}>
      <svg width={860} height={250} style={{overflow: 'visible'}}>
        <line x1={10} y1={150} x2={790} y2={150} stroke={C.ink} strokeWidth={6} strokeLinecap="round"/>
        <circle cx={800} cy={150} r={16} fill={C.green}/>
        <path d={`M200 150 Q ${mix(200, 500, arc)} ${mix(150, 40, arc)} ${mix(200, 800, arc)} 150`} fill="none" stroke={C.green}
          strokeWidth={8} strokeDasharray="18 12" opacity={arc > 0 ? 1 : 0}/>
        <circle cx={200} cy={150} r={14} fill={C.red} opacity={prog(t, 7.6, .2)}/>
        <path d={`M200 ${185} v20 h${600 * brace} v-20`} fill="none" stroke={C.deep} strokeWidth={6} strokeLinejoin="round" opacity={brace > 0 ? 1 : 0}/>
      </svg>
      <div style={{position: 'absolute', left: 730, top: 92, fontWeight: 900, fontSize: 28, color: C.green}}>bây giờ</div>
      <div style={{position: 'absolute', left: 120, top: 90, opacity: prog(t, 7.7, .3)}}>{tile(['since 2020', C.red, C.white], pop(7.7), 30)}</div>
      <div style={{position: 'absolute', left: 300, top: 222, opacity: prog(t, 9.6, .3)}}>{tile(['for 6 years', C.deep, C.white], pop(9.6), 30)}</div>
      <div style={{position: 'absolute', left: 390, top: 20, fontWeight: 800, fontSize: 28, color: C.green, opacity: prog(t, 8.4, .3)}}>since + mốc thời gian</div>
      <div style={{position: 'absolute', left: 560, top: 230, fontWeight: 800, fontSize: 28, color: C.deep, opacity: prog(t, 10.2, .3)}}>for + khoảng</div>
    </Box>
    <Box y={760} w={860}>
      <Card p={pop(11.2, 13)} style={{padding: '24px 32px'}}>
        <Label size={26}>Ví dụ</Label>
        <div style={{fontWeight: 900, fontSize: 52, color: C.ink, marginTop: 6, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap'}}>
          <span>I <Mark p={prog(t, 11.9, .5)}>have visited</Mark> Hue <Mark p={prog(t, 13.0, .4)} color={C.lime}>twice</Mark>.</span>
          {[0, 1].map(k => <span key={k} style={{transform: `scale(${pop(13.4 + k * .4, 8, 240)})`}}><Check size={46} p={pop(13.4 + k * .4)}/></span>)}
        </div>
        <div style={{fontWeight: 700, fontSize: 34, color: C.muted, marginTop: 8}}>
          <Type text="Tôi đã đến Huế hai lần." p={(t - 12.6) / 1.0}/>
        </div>
      </Card>
    </Box>
  </Shell>;
};

// ───────────────────────── 04 VERB + TO V / V-ING ─────────────────────────
const TO_V = ['want', 'hope', 'decide', 'plan', 'agree', 'need', 'learn', 'would like'];
const V_ING = ['enjoy', 'avoid', 'finish', 'mind', 'keep', 'practise', 'suggest'];
export const SORT_AT = {toV: 1.2, ing: 8.7, stepToV: .3, stepIng: .32};

export const VerbSort: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const basket = (x: number, head: string, col: string, words: string[], at: number, step: number) =>
    <Box x={x} y={90} w={415} h={540}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 34, border: `4px solid ${col}`, background: 'rgba(255,255,255,.6)',
        transform: `scale(${pop(.3 + (x ? .25 : 0))})`, transformOrigin: '50% 0'}}/>
      <div style={{position: 'absolute', left: 0, right: 0, top: 26, display: 'flex', justifyContent: 'center'}}>
        {tile([head, col], pop(.5 + (x ? .25 : 0)), 50)}</div>
      <div style={{position: 'absolute', left: 22, right: 22, top: 130, display: 'flex', flexWrap: 'wrap', gap: 14, alignContent: 'flex-start'}}>
        {words.map((w, i) => {
          const p = pop(at + i * step, 10, 170);
          return <span key={w} style={{transform: `translateY(${(1 - clamp(p)) * -320}px) rotate(${(1 - clamp(p)) * (i % 2 ? 14 : -14)}deg)`,
            opacity: clamp(p * 3)}}>
            <Tile size={36} bg={C.white} color={C.ink} style={{border: `3px solid ${col}`}}>{w}</Tile>
          </span>;
        })}
      </div>
    </Box>;
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="04" text="ĐỘNG TỪ + TO V / V-ING"/>
    {basket(0, '+ to V', C.green, TO_V, SORT_AT.toV, SORT_AT.stepToV)}
    {basket(445, '+ V-ing', C.yellow, V_ING, SORT_AT.ing, SORT_AT.stepIng)}
    <Sticker name="chibi" x={270} y={700} w={320} start={.8}/>
  </Shell>;
};

export const VerbBoth: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const both = ['like', 'love', 'hate', 'start', 'begin', 'continue'];
  return <Shell dur={dur} noEnter={noEnter}>
    <Tag n="04" text="ĐỘNG TỪ + TO V / V-ING"/>
    <Box y={70} style={{fontWeight: 900, fontSize: 64, color: C.ink, opacity: prog(t, .2, .4)}}>
      Dùng được <span style={{color: C.green}}>cả hai</span>
    </Box>
    <Box y={160} style={{opacity: prog(t, 1.0, .4)}}><Label color={C.deep}>nghĩa gần như không đổi</Label></Box>
    {both.map((w, i) => {
      const p = pop(2.3 + i * .45, 11);
      return <Box key={w} x={(i % 3) * 290} y={225 + Math.floor(i / 3) * 120} w={270} h={96}
        style={{transform: `scale(${p}) rotate(${(1 - clamp(p)) * 10}deg)`, opacity: clamp(p * 2)}}>
        <div style={{width: '100%', height: '100%', borderRadius: 26, border: `4px solid ${C.ink}`, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontWeight: 900, fontSize: 44, color: C.ink, boxShadow: '0 8px 0 rgba(11,59,42,.2)',
          background: `linear-gradient(115deg, #8BE08F 0 50%, ${C.yellow} 50% 100%)`}}>{w}</div>
      </Box>;
    })}
    <Box y={520} w={860}>
      <Card p={pop(5.5, 13)} style={{padding: '24px 30px'}}>
        <Label size={26}>Ví dụ tổng hợp</Label>
        <div style={{fontWeight: 900, fontSize: 46, color: C.ink, lineHeight: 1.4, marginTop: 6}}>
          He <Mark p={prog(t, 6.6, .5)}>enjoys playing</Mark> football,<br/>
          and he <Mark p={prog(t, 8.6, .5)} color={C.lime}>wants to become</Mark> a footballer.
        </div>
        <div style={{display: 'flex', gap: 14, marginTop: 12}}>
          {tile(['enjoy + V-ing', C.yellow], pop(7.2), 30)}
          {tile(['want + to V', C.green], pop(9.2), 30)}
        </div>
        <div style={{fontWeight: 700, fontSize: 32, color: C.muted, marginTop: 12}}>
          <Type text="Anh ấy thích chơi bóng đá và muốn trở thành cầu thủ." p={(t - 9.8) / 1.5}/>
        </div>
      </Card>
    </Box>
    <Sticker name="books" x={700} y={985} w={140} start={5.6}/>
  </Shell>;
};

// ───────────────────────── RECAP + OUTRO ─────────────────────────
export const RECAP: [string, string][] = [
  ['Quá khứ tiếp diễn', 'S + was/were + V-ing · dấu hiệu: when, while, at 8 p.m. yesterday'],
  ['Câu ước ở hiện tại', 'S + wish + S + V2/V-ed · động từ be dùng were cho mọi ngôi'],
  ['Hiện tại hoàn thành', 'S + have/has + V3/V-ed · ever, never, already, yet, just, since, for, so far'],
  ['Động từ + to V / V-ing', 'to V: want, hope, decide, plan… · V-ing: enjoy, avoid, finish… · cả hai: like, love, start…'],
];

export const Recap: React.FC<SceneProps> = ({dur, noEnter}) => {
  const {t} = useT();
  const pop = usePop();
  const flash = Math.max(0, 1 - Math.abs(t - 11.0) / .25);
  return <Shell dur={dur} noEnter={noEnter}>
    <Box y={0} w={860} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: prog(t, .1)}}>
      <span style={{fontWeight: 900, fontSize: 64, color: C.ink}}>Tóm tắt <span style={{color: C.green}}>4 điểm</span></span>
      <Crown w={70} style={{transform: `scale(${pop(.3)}) rotate(12deg)`}}/>
    </Box>
    {RECAP.map(([h, b], i) => {
      const p = pop(.7 + i * 1.8, 13);
      return <Box key={h} y={110 + i * 250} w={860} h={230} style={{transform: `translateX(${(1 - clamp(p)) * 700}px) rotate(${(1 - clamp(p)) * 6}deg)`}}>
        <div style={{display: 'flex', gap: 22, height: '100%', background: C.white, borderRadius: 28, border: `3px solid ${C.ink}`,
          padding: '22px 26px', boxShadow: '0 8px 0 rgba(11,59,42,.15)', alignItems: 'flex-start'}}>
          <span style={{flexShrink: 0, width: 62, height: 62, borderRadius: 18, background: C.green, color: C.white, fontWeight: 900,
            fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</span>
          <div>
            <div style={{fontWeight: 900, fontSize: 40, color: C.ink}}>{h}</div>
            <div style={{fontWeight: 700, fontSize: 30, color: C.deep, lineHeight: 1.35, marginTop: 6}}>{b}</div>
          </div>
        </div>
      </Box>;
    })}
    <div style={{position: 'absolute', left: -80, top: -250, width: 1080, height: 1920, background: '#fff', opacity: flash, pointerEvents: 'none'}}/>
  </Shell>;
};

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
      <Tile size={42} bg={C.lime} color={C.ink} p={pop(1.0)} style={{border: `4px solid ${C.ink}`, gap: 12}}>
        <Crown w={48}/>Follow để ôn thêm nhé!</Tile>
    </Box>
  </Shell>;
};

export {Bubble};

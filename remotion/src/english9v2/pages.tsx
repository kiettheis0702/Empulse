import React from 'react';
import {Abs, C, Crown, HAND, HL, Hand, Note, PRINT, Ring, Sticker, Stroke, Write, XOut, clamp, easeInOut, mix, pop, prog, useLocal} from './kit';
import {Q, Quiz} from './quiz';

const P: React.CSSProperties = {fontFamily: PRINT, fontWeight: 800, color: C.ink};

// ───────────────────────── INTRO ─────────────────────────
export const Intro: React.FC = () => {
  const t = useLocal();
  return <>
    <Abs x={80} y={260}><Crown w={86} style={{transform: `rotate(${-14 + (1 - clamp(pop(t, .1))) * -60}deg) scale(${pop(t, .1)})`}}/></Abs>
    <Write at={.3} dur={.7} style={{position: 'absolute', left: 80, top: 370}}><Hand size={84} color={C.pen}>Thi thử giữa kỳ</Hand></Write>
    <Abs x={80} y={520} style={{...P, fontWeight: 900, fontSize: 176, lineHeight: 1.12, letterSpacing: -4,
      transform: `scale(${mix(1.4, 1, clamp(pop(t, .9, 9)))})`, transformOrigin: '0 0', opacity: clamp(pop(t, .9) * 2)}}>
      Tiếng<br/><HL p={prog(t, 1.5, .5)} color={C.hlGreen}>Anh 9</HL>
    </Abs>
    <Write at={2.0} dur={.8} style={{position: 'absolute', left: 80, top: 930}}>
      <Hand size={64}>5 câu · Unit 1–3</Hand>
    </Write>
    <Write at={2.8} dur={.9} style={{position: 'absolute', left: 80, top: 1030, width: 470}}>
      <Hand size={50} color={C.red}>Sai câu nào,<br/>giải thích liền câu đó!</Hand>
    </Write>
    <Sticker name="desk" x={550} y={1000} w={370} at={.6}/>
  </>;
};

// ───────────────────────── 1 · WH + TO V ─────────────────────────
export const Page1: React.FC = () => {
  const t = useLocal();
  const verbs = ['know', 'decide', 'ask', 'wonder', 'tell', 'show', 'explain', 'learn', 'find out'];
  return <>
    <Quiz spec={{n: 1, topic: 'Từ để hỏi + to V', before: 'I don’t know', after: 'to do next.',
      options: ['what', 'why', 'that'], correct: 0, wrongNotes: [null, 'bẫy! why không đi với to V', null]}}/>
    <Sticker name="books" x={745} y={965} w={180} at={2.6} out={Q.reveal}/>
    <Sticker name="witch" x={660} y={1120} w={260} at={Q.reveal + .5} out={Q.clear} tilt={-4}/>
    <Note at={10.6} x={80} y={540} w={860} rot={-1.5}>
      <Hand size={36} color={C.muted}>Công thức</Hand>
      <div style={{...P, fontWeight: 900, fontSize: 58, marginTop: 6}}>
        S + V + <HL p={prog(t, 11.4, .4)}>từ để hỏi</HL> + <HL p={prog(t, 12.0, .4)} color={C.hlGreen}>to V</HL>
      </div>
      <Write at={12.6} dur={1}><Hand size={44} style={{marginTop: 10}}>what · where · when · how · who · which + N</Hand></Write>
    </Note>
    <Abs x={80} y={830} w={860}>
      <Write at={13.8} dur={.4}><Hand size={44} color={C.pen}>Hay đi sau:</Hand></Write>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: '6px 22px', marginTop: 6}}>
        {verbs.map((v, i) => <span key={v} style={{...P, fontSize: 50, opacity: prog(t, 14.2 + i * .38, .25),
          transform: `translateY(${(1 - prog(t, 14.2 + i * .38, .3)) * -20}px)`}}><HL p={prog(t, 14.3 + i * .38, .3)} color={C.hlYellow}>{v}</HL></span>)}
      </div>
    </Abs>
    <Abs x={80} y={1060} w={860} style={{opacity: prog(t, 18.0, .4), transform: `rotate(1deg) translateY(${(1 - prog(t, 18, .5)) * 50}px)`,
      background: C.white, padding: '22px 28px', boxShadow: '0 10px 22px rgba(10,40,25,.15)'}}>
      <div style={{...P, fontSize: 48, lineHeight: 1.4}}>Can you show me <Ring at={19.0}>how to use</Ring> this machine?</div>
      <Write at={19.7} dur={.6}><Hand size={40} color={C.red}>how to use = cách dùng</Hand></Write>
    </Abs>
    <Write at={21.6} dur={1} style={{position: 'absolute', left: 80, top: 1320, width: 860}}>
      <Hand size={44} color={C.pen}>= thay cho cả mệnh đề: nên / có thể làm gì</Hand>
    </Write>
  </>;
};

// ───────────────────────── 2 · DOUBLE COMPARATIVES ─────────────────────────
export const Page2: React.FC = () => {
  const t = useLocal();
  const pairs: [string, string][] = [['good', 'better'], ['bad', 'worse'], ['much/many', 'more'], ['little', 'less']];
  return <>
    <Quiz spec={{n: 2, topic: 'So sánh kép: càng… càng…', before: 'The', after: 'you study, the better results you get.', size: 54,
      options: ['hard', 'harder', 'hardest'], correct: 1, wrongNotes: [null, null, 'phải là so sánh hơn']}}/>
    <Sticker name="chibi" x={720} y={1000} w={230} at={2.6} out={Q.reveal}/>
    <Abs x={80} y={560} w={860} h={300}>
      <div style={{...P, fontSize: 54, lineHeight: 1.9, opacity: prog(t, 10.5, .4)}}>
        <HL p={prog(t, 10.9, .4)} color={C.hlGreen}>The + so sánh hơn</HL> + S + V,<br/>
        <HL p={prog(t, 11.9, .4)} color={C.hlGreen}>the + so sánh hơn</HL> + S + V
      </div>
      <Write at={12.6} dur={.7} style={{position: 'absolute', left: 0, top: 205}}><Hand size={54} color={C.red}>= càng… càng…</Hand></Write>
    </Abs>
    <Abs x={80} y={880} w={860} style={{opacity: prog(t, 14.0, .4), transform: `rotate(-1deg)`, background: C.white,
      padding: '18px 26px', boxShadow: '0 10px 22px rgba(10,40,25,.15)'}}>
      <div style={{...P, fontSize: 46, lineHeight: 1.35}}>The <Ring at={14.6} color={C.pen}>more</Ring> you practise, the <Ring at={15.1} color={C.pen}>more</Ring> confident you become.</div>
    </Abs>
    {pairs.map(([a, b], i) => <Note key={a} at={16.4 + i * .8} x={80 + (i % 2) * 440} y={1080 + Math.floor(i / 2) * 160} w={410} h={130}
      color={[C.notePink, C.noteBlue, C.noteLime, C.noteYellow][i]} rot={[-3, 2, 1.5, -2][i]}
      style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, padding: '10px 18px'}}>
      <span style={{fontFamily: HAND, fontSize: 44, color: C.ink, whiteSpace: 'nowrap'}}>{a}</span>
      <svg width={54} height={30}><path d="M4 15 H46 M34 4 L48 15 L34 26" fill="none" stroke={C.red} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"/></svg>
      <span style={{...P, fontWeight: 900, fontSize: 46}}>{b}</span>
    </Note>)}
  </>;
};

// ───────────────────────── 3 · PHRASAL VERBS (speed round) ─────────────────────────
export const CARDS: [string, string, string][] = [
  ['look at', 'nhìn vào', 'Look at the board, please.'],
  ['get up', 'thức dậy', 'I get up at 6 a.m.'],
  ['turn down', 'vặn nhỏ · từ chối', 'She turned down my offer.'],
  ['break down', 'bị hỏng (máy móc)', 'My car broke down yesterday.'],
  ['give up', 'từ bỏ', 'Don’t give up your dream.'],
  ['come down with', 'bị ốm (vì bệnh gì)', 'He came down with the flu.'],
  ['hang out with', 'đi chơi cùng ai', 'I often hang out with my friends.'],
  ['cut down on', 'cắt giảm', 'You should cut down on sugar.'],
];
export const CARD_START = 10.5, CARD_DUR = 2.0;

export const Page3: React.FC = () => {
  const t = useLocal();
  return <>
    <Quiz spec={{n: 3, topic: 'Cụm động từ', before: 'My car', after: 'yesterday.', hint: 'bị hỏng',
      options: ['broke down', 'gave up', 'got up'], correct: 0, wrongNotes: [null, '= từ bỏ', '= thức dậy']}}/>
    <Sticker name="apple" x={745} y={970} w={190} at={2.6} out={Q.reveal}/>
    {t > CARD_START - .5 && <Write at={CARD_START - .4} dur={.5} style={{position: 'absolute', left: 80, top: 550}}>
      <Hand size={40} color={C.red}>Tốc độ: 8 cụm, 16 giây!</Hand></Write>}
    {CARDS.map(([pv, mean, ex], i) => {
      const s = CARD_START + i * CARD_DUR;
      const enter = pop(t, s, 13, 170);
      const leave = easeInOut((t - (s + CARD_DUR - .35)) / .45);
      if (t < s - .1) return null;
      // after leaving, the card shrinks into the pile at the bottom
      const pileX = 80 + (i % 4) * 215, pileY = 1190 + Math.floor(i / 4) * 105;
      const x = mix(mix(900, 80, clamp(enter)), pileX, leave);
      const y = mix(620, pileY, leave);
      const sc = mix(1, .25, leave);
      return <div key={pv} style={{position: 'absolute', left: x, top: y, width: 860, height: 520, transformOrigin: '0 0',
        transform: `scale(${sc}) rotate(${mix((1 - clamp(enter)) * 12 + (i % 2 ? 1.5 : -1.5), (i % 3) - 1, leave)}deg)`,
        background: C.white, borderRadius: 18, boxShadow: '0 16px 30px rgba(10,40,25,.22)', zIndex: 10 + i, overflow: 'hidden'}}>
        <div style={{height: 14, background: C.red, opacity: .7}}/>
        {Array.from({length: 7}, (_, k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 110 + k * 58, height: 2, background: 'rgba(47,111,214,.18)'}}/>)}
        <div style={{position: 'absolute', right: 30, top: 34, fontFamily: HAND, fontSize: 40, color: C.muted}}>{i + 1}/8</div>
        <div style={{position: 'absolute', left: 50, top: 60, ...P, fontWeight: 900, fontSize: 92, color: C.ink, whiteSpace: 'nowrap'}}>{pv}</div>
        <div style={{position: 'absolute', left: 50, top: 210}}><Hand size={60} color={C.pen}>= {mean}</Hand></div>
        <div style={{position: 'absolute', left: 50, top: 330, width: 760, ...P, fontWeight: 700, fontSize: 44, color: C.ink, lineHeight: 1.3}}>{ex}</div>
      </div>;
    })}
  </>;
};

// ───────────────────────── 4 · CONDITIONAL TYPE 1 ─────────────────────────
export const Page4: React.FC = () => {
  const t = useLocal();
  const join = easeInOut((t - 11.4) / .6);
  const row = (at: number, y: number, children: React.ReactNode, num: string) =>
    <Abs x={80} y={y} w={860} style={{opacity: prog(t, at, .35), transform: `translateX(${(1 - prog(t, at, .45)) * -60}px)`}}>
      <div style={{display: 'flex', gap: 18, alignItems: 'flex-start'}}>
        <span style={{fontFamily: HAND, fontSize: 52, color: C.white, background: C.pen, borderRadius: '50%', width: 64, height: 64,
          flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1}}>{num}</span>
        <div>{children}</div>
      </div>
    </Abs>;
  return <>
    <Quiz spec={{n: 4, topic: 'Câu điều kiện loại 1', before: 'If it', after: ', we will stay at home.',
      options: ['rains', 'will rain', 'rained'], correct: 0, wrongNotes: [null, 'không dùng will sau If', null]}}/>
    <Sticker name="fairy" x={725} y={980} w={215} at={2.6} out={Q.reveal}/>
    {/* two torn halves that slide together */}
    <Abs x={80} y={545} w={860} h={250} style={{opacity: prog(t, 10.4, .3)}}>
      <div style={{position: 'absolute', left: mix(-40, 0, join), top: 0, width: 860, background: C.noteLime, padding: '14px 24px',
        transform: `rotate(${mix(-4, -1, join)}deg)`, boxShadow: '0 8px 18px rgba(10,40,25,.15)'}}>
        <span style={{...P, fontWeight: 900, fontSize: 48}}>If + S + V(s/es),</span>
        <Hand size={34} color={C.muted} style={{display: 'inline', marginLeft: 16}}>hiện tại đơn</Hand>
      </div>
      <div style={{position: 'absolute', left: mix(40, 0, join), top: mix(150, 100, join), width: 860, background: C.noteYellow, padding: '14px 24px',
        transform: `rotate(${mix(3, .5, join)}deg)`, boxShadow: '0 8px 18px rgba(10,40,25,.15)', opacity: prog(t, 10.9, .3)}}>
        <span style={{...P, fontWeight: 900, fontSize: 46}}>S + will / can / must /<br/>may / should / might + V</span>
      </div>
    </Abs>
    {row(13.6, 850, <>
      <div style={{...P, fontWeight: 900, fontSize: 48}}><HL p={prog(t, 14.0, .4)}>Unless</HL> = If … not</div>
      <div style={{...P, fontWeight: 700, fontSize: 38, marginTop: 4}}>Unless you hurry, you will be late.</div>
    </>, '1')}
    {row(17.6, 1040, <>
      <Hand size={42} color={C.pen}>If đứng sau: không dấu phẩy</Hand>
      <div style={{...P, fontWeight: 700, fontSize: 40, marginTop: 4}}>We will stay at home<XOut at={18.6}><span style={{color: C.red}}>,</span></XOut> if it rains.</div>
    </>, '2')}
    {row(21.0, 1215, <>
      <Hand size={42} color={C.pen}>Sau modal: V nguyên mẫu</Hand>
      <div style={{...P, fontWeight: 800, fontSize: 42, marginTop: 4, display: 'flex', gap: 34}}>{/* check mark needs room */}
        <span style={{color: C.pen, position: 'relative', marginRight: 50}}>will stay<Stroke at={21.4} dur={.35} color={C.pen} width={7} w={40} h={34} style={{right: -52, top: 8}} d="M3 18 L14 30 L38 4"/></span>
        <span style={{opacity: prog(t, 21.8, .3)}}><XOut at={22.1}>will stays</XOut></span>
        <span style={{opacity: prog(t, 22.6, .3)}}><XOut at={22.9}>will to stay</XOut></span>
      </div>
    </>, '3')}
  </>;
};

// ───────────────────────── 5 · MODAL VERBS ─────────────────────────
export const Page5: React.FC = () => {
  const t = useLocal();
  const ruler: [string, string, number, number][] = [['will', 'sẽ (chắc chắn)', 0, 10.8], ['may', 'có thể, có lẽ', .5, 12.0], ['might', 'có lẽ (ít chắc)', 1, 13.2]];
  const notes: [string, string, string][] = [['can', 'có thể', 'làm được · được phép'], ['must', 'phải', 'bắt buộc'], ['should', 'nên', 'lời khuyên']];
  const swap = t >= 21.0;
  return <>
    <Quiz spec={{n: 5, topic: 'Động từ khuyết thiếu', before: 'If you’re sick, you', after: 'see a doctor.', hint: 'lời khuyên',
      options: ['should', 'might', 'will'], correct: 0, wrongNotes: [null, '= có lẽ', '= sẽ']}}/>
    <Sticker name="books" x={745} y={965} w={180} at={2.6} out={Q.reveal} flip/>
    <Abs x={80} y={545} w={860} h={260} style={{opacity: prog(t, 10.4, .3)}}>
      <div style={{display: 'flex', justifyContent: 'space-between'}}><Hand size={36} color={C.muted}>chắc chắn</Hand><Hand size={36} color={C.muted}>ít chắc</Hand></div>
      <Stroke at={10.4} dur={.6} color={C.ink} width={6} w={820} h={40} style={{left: 20, top: 90}}
        d="M0 20 L820 20 M0 6 L0 34 M410 6 L410 34 M820 6 L820 34"/>
      {ruler.map(([w, m, pos, at]) => {
        const p = pop(t, at, 10, 200);
        return <div key={w} style={{position: 'absolute', left: mix(20, 640, pos), top: 130, width: 220, textAlign: pos === 0 ? 'left' : pos === 1 ? 'right' : 'center',
          marginLeft: pos === .5 ? -110 : pos === 1 ? -20 : -10, transform: `translateY(${(1 - clamp(p)) * -80}px)`, opacity: clamp(p * 2)}}>
          <div style={{...P, fontWeight: 900, fontSize: 52}}>{w}</div>
          <Hand size={32} color={C.pen}>{m}</Hand>
        </div>;
      })}
    </Abs>
    {notes.map(([w, vi, use], i) => <Note key={w} at={14.0 + i * 1.5} x={80 + i * 293} y={840} w={268} h={210}
      color={[C.noteBlue, C.notePink, C.noteLime][i]} rot={[-3, 1.5, -1][i]} style={{padding: '20px 22px'}}>
      <div style={{...P, fontWeight: 900, fontSize: 50}}>{w}</div>
      <Hand size={40} color={C.red}>{vi}</Hand>
      <Hand size={30} color={C.muted}>{use}</Hand>
    </Note>)}
    <Abs x={80} y={1110} w={860} style={{opacity: prog(t, 19.0, .4), background: C.white, padding: '20px 28px', transform: 'rotate(.8deg)',
      boxShadow: '0 10px 22px rgba(10,40,25,.15)'}}>
      <div style={{...P, fontSize: 46, lineHeight: 1.5}}>
        If we hurry, we{' '}
        <span style={{position: 'relative', display: 'inline-block'}}>
          {swap ? <XOut at={21.0}>will</XOut> : 'will'}
          <span style={{position: 'absolute', left: -6, top: -46, fontFamily: HAND, fontWeight: 400, fontSize: 48, color: C.red,
            opacity: prog(t, 21.4, .3), transform: 'rotate(-6deg)'}}>might</span>
        </span>{' '}catch the bus.
      </div>
      <Hand size={38} color={C.pen}>{t < 21.4 ? 'will: chắc chắn kịp' : 'might: có lẽ kịp thôi'}</Hand>
    </Abs>
  </>;
};

// ───────────────────────── CHEAT SHEET ─────────────────────────
export const CHEAT: [string, string][] = [
  ['Từ để hỏi + to V', 'S + V + what/where/how… + to V  (không dùng why)'],
  ['So sánh kép', 'The + SS hơn + S + V, the + SS hơn + S + V'],
  ['Cụm động từ', 'look at · get up · turn down · break down · give up · come down with · hang out with · cut down on'],
  ['Điều kiện loại 1', 'If + S + V(s/es), S + modal + V  ·  Unless = If … not'],
  ['Modal', 'will sẽ · can có thể · must phải · may có thể · should nên · might có lẽ'],
];

export const Cheat: React.FC = () => {
  const t = useLocal();
  const flash = Math.max(0, 1 - Math.abs(t - 8.6) / .22);
  return <>
    <Write at={.4} dur={.6} style={{position: 'absolute', left: 80, top: 255}}><Hand size={66} color={C.red}>Chụp lại để ôn!</Hand></Write>
    <Abs x={830} y={250}><Crown w={90} style={{transform: `rotate(12deg) scale(${pop(t, .6)})`}}/></Abs>
    {CHEAT.map(([h, b], i) => <Abs key={h} x={80} y={370 + i * 205} w={860}>
      <Write at={1.0 + i * 1.3} dur={.5}><Hand size={46} color={C.pen}>{i + 1}. <HL p={prog(t, 1.3 + i * 1.3, .4)} color={C.hlYellow}>{h}</HL></Hand></Write>
      <Write at={1.4 + i * 1.3} dur={.8}>
        <div style={{...P, fontWeight: 700, fontSize: 34, lineHeight: 1.35, marginTop: 4}}>{b}</div>
      </Write>
    </Abs>)}
    <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}}/>
  </>;
};

// ───────────────────────── END ─────────────────────────
export const End: React.FC = () => {
  const t = useLocal();
  return <>
    <Write at={.3} dur={.7} style={{position: 'absolute', left: 80, top: 270}}><Hand size={72}>Bạn đúng mấy câu?</Hand></Write>
    <Abs x={80} y={360} style={{...P, fontWeight: 900, fontSize: 200, color: C.pen, lineHeight: 1,
      transform: `scale(${pop(t, .9, 8)})`, transformOrigin: '0 50%'}}>?/5</Abs>
    <Write at={1.6} dur={.8} style={{position: 'absolute', left: 80, top: 600, width: 480}}>
      <Hand size={46} color={C.red}>Comment số câu đúng nhé!</Hand>
    </Write>
    <Abs x={80} y={790} style={{display: 'flex', alignItems: 'center', gap: 14, background: C.noteLime, padding: '14px 26px', borderRadius: 40,
      border: `4px solid ${C.ink}`, transform: `scale(${pop(t, 2.4)})`, transformOrigin: '0 50%'}}>
      <Crown w={52}/><span style={{...P, fontWeight: 900, fontSize: 40}}>Follow để ôn tiếp</span>
    </Abs>
    <Sticker name="score" x={520} y={720} w={410} at={1.0} tilt={5}/>
  </>;
};

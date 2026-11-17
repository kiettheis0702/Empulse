import React from 'react';
import {AbsoluteFill, Composition, Sequence, registerRoot} from 'remotion';
import {C, FONT, SAFE, useFonts, useT} from './kit';
import {ChapterCard, DoubleFormula, DoubleIrregular, Hook, WhFormula, WhTrap, WhUsage} from './scenes1';
import {CondFormula, CondNotes, Modals, ModalSwap, Outro, Phrasal, Recap} from './scenes2';

const FPS = 30;
const CARD = 2.2;      // chapter card length (s)
const OVERLAP = .5;    // card slides away over the start of the next scene

type Item = {id: string; dur: number; ch: number; card?: [string, string, string]; C?: React.FC<{dur: number; noEnter?: boolean}>};

export const TIMELINE: Item[] = [
  {id: 'hook', dur: 6.5, ch: 0, C: Hook},
  {id: 'card1', dur: CARD, ch: 1, card: ['01', 'Từ để hỏi + to V', 'Wh-word + to-infinitive · Unit 1']},
  {id: 'wh-formula', dur: 11.5, ch: 1, C: WhFormula},
  {id: 'wh-usage', dur: 9.5, ch: 1, C: WhUsage},
  {id: 'wh-trap', dur: 10, ch: 1, C: WhTrap},
  {id: 'card2', dur: CARD, ch: 2, card: ['02', 'So sánh kép', 'Double comparatives · Unit 2']},
  {id: 'double-formula', dur: 14, ch: 2, C: DoubleFormula},
  {id: 'double-irregular', dur: 11, ch: 2, C: DoubleIrregular},
  {id: 'card3', dur: CARD, ch: 3, card: ['03', 'Cụm động từ', 'Phrasal verbs · Unit 1 & 2']},
  {id: 'phrasal', dur: 30, ch: 3, C: Phrasal},
  {id: 'card4', dur: CARD, ch: 4, card: ['04', 'Câu điều kiện loại 1', 'Conditional type 1 · Unit 3']},
  {id: 'cond-formula', dur: 13, ch: 4, C: CondFormula},
  {id: 'cond-notes', dur: 14, ch: 4, C: CondNotes},
  {id: 'card5', dur: CARD, ch: 5, card: ['05', 'Động từ khuyết thiếu', 'Modal verbs trong câu điều kiện loại 1']},
  {id: 'modals', dur: 13, ch: 5, C: Modals},
  {id: 'modal-swap', dur: 8, ch: 5, C: ModalSwap},
  {id: 'recap', dur: 12, ch: 6, C: Recap},
  {id: 'outro', dur: 5.5, ch: 6, C: Outro},
];

export const SCHEDULE = (() => {
  let s = 0;
  return TIMELINE.map(it => {const r = {...it, start: s}; s += it.dur; return r;});
})();
export const TOTAL = SCHEDULE.reduce((a, it) => a + it.dur, 0);

const Background: React.FC = () => {
  const {t} = useT();
  return <AbsoluteFill style={{background: `linear-gradient(170deg, ${C.bg} 0%, ${C.bg2} 100%)`, overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: -80, backgroundImage: 'radial-gradient(rgba(15,92,58,.16) 3px, transparent 3.5px)',
      backgroundSize: '54px 54px', transform: `translate(${(t * 12) % 54}px, ${(t * 8) % 54}px)`}}/>
    <div style={{position: 'absolute', width: 720, height: 720, borderRadius: '50%', background: 'rgba(198,244,50,.35)', filter: 'blur(90px)',
      left: 520 + Math.sin(t * .3) * 120, top: 120 + Math.cos(t * .25) * 90}}/>
    <div style={{position: 'absolute', width: 640, height: 640, borderRadius: '50%', background: 'rgba(22,163,74,.20)', filter: 'blur(90px)',
      left: -220 + Math.cos(t * .27) * 100, top: 1180 + Math.sin(t * .22) * 120}}/>
  </AbsoluteFill>;
};

/** Debug overlay: TikTok-safe content box (only when inputProps.debug). */
const SafeGuide: React.FC = () =>
  <div style={{position: 'absolute', left: SAFE.x, top: SAFE.y, width: SAFE.w, height: SAFE.h, outline: '4px dashed red', pointerEvents: 'none'}}/>;

export const English9: React.FC<{debug?: boolean}> = ({debug}) => {
  useFonts();
  return <AbsoluteFill style={{fontFamily: FONT}}>
    <Background/>
    {SCHEDULE.filter(it => it.C).map((it, i, arr) => {
      const prev = SCHEDULE[SCHEDULE.indexOf(it) - 1];
      const afterCard = !!prev?.card;
      const Comp = it.C!;
      void arr; void i;
      return <Sequence key={it.id} from={Math.round(it.start * FPS)} durationInFrames={Math.round(it.dur * FPS)} name={it.id}>
        <Comp dur={it.dur} noEnter={afterCard}/>
      </Sequence>;
    })}
    {SCHEDULE.filter(it => it.card).map(it =>
      <Sequence key={it.id} from={Math.round(it.start * FPS)} durationInFrames={Math.round((it.dur + OVERLAP) * FPS)} name={it.id}>
        <ChapterCard dur={it.dur + OVERLAP} n={it.card![0]} title={it.card![1]} sub={it.card![2]}/>
      </Sequence>)}
    {debug && <SafeGuide/>}
  </AbsoluteFill>;
};

const Root = () => <Composition id="English9" component={English9} width={1080} height={1920} fps={FPS}
  durationInFrames={Math.round(TOTAL * FPS)} defaultProps={{debug: false}}/>;

registerRoot(Root);

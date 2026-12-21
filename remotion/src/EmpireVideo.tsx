import React from 'react';
import {AbsoluteFill, Sequence,
  useCurrentFrame, useVideoConfig} from 'remotion';
import {C, normalize, progress} from './motion';
import type {Scene, VideoProps} from './types';
import {Visual} from './Visuals';
import {BrandLogo as Logo, useBrandFonts as useFonts} from './Brand';

function Captions({scene, t}: {scene: Scene; t: number}) {
  const cue = scene.timing.cues.find(c => t >= c.t0 && t < c.t1);
  const keywords = new Set(scene.emphasis.flatMap(v => v.split(/\s+/).map(normalize)));
  return <div data-qa="captions" style={{
    position: 'absolute', top: 1495, left: 100, width: 810, minHeight: 110,
    fontSize: 43, lineHeight: 1.48, fontWeight: 700, textAlign: 'center',
    display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center',
    columnGap: 10, rowGap: 0,
  }}>
    {cue?.words.map((word, i) => <span key={i} style={{
      color: t >= word.t0 && t < word.t1 ? C.accent : C.ink,
      opacity: t >= word.t0 ? 1 : .55,
      fontWeight: keywords.has(normalize(word.text)) ? 900 : 600,
    }}>{word.text}</span>)}
  </div>;
}
function Page({scene, index, count}: {scene: Scene; index: number; count: number}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const enter = progress(t, 0, .55);
  const title = scene.data.title || '';
  return <AbsoluteFill>
    <div style={{position: 'absolute', top: 188, left: 88, right: 100, display: 'flex', justifyContent: 'space-between',
      fontSize: 25, fontWeight: 700, letterSpacing: 2.8, color: C.muted}}>
      <span>{scene.kind === 'outro' ? 'GHI NHỚ CÙNG EMPIRE' : 'MỖI NGÀY HIỂU THÊM MỘT CHÚT'}</span>
      <span>{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
    </div>
    <div data-qa="title" style={{position: 'absolute', left: 82, top: 270, width: 895, fontSize: title.length > 36 ? 70 : 80,
      letterSpacing: -2.8, lineHeight: 1.16, fontWeight: 900, whiteSpace: 'pre-line',
      opacity: enter, transform: `translateY(${18 * (1 - enter)}px)`}}>{title}</div>
    <div data-qa="subtitle" style={{position: 'absolute', left: 88, top: 475, width: 870,
      fontSize: 32, lineHeight: 1.45, color: C.muted, fontWeight: 500, opacity: progress(t, .15, .5)}}>
      {scene.data.subtitle}
    </div>
    <div data-qa="visual" style={{position: 'absolute', left: 88, top: 585, width: 880, height: 650,
      opacity: progress(t, .1, .5), transform: `translateY(${16 * (1 - enter)}px)`}}>
      <Visual scene={scene} t={t}/>
    </div>
    {scene.data.takeaway && <div data-qa="takeaway" style={{position: 'absolute', left: 100, top: 1290, width: 835,
      display: 'flex', gap: 20, alignItems: 'center', color: C.muted, fontSize: 29, fontWeight: 600, lineHeight: 1.45,
      opacity: progress(t, .7, .65)}}>
      <span style={{width: 7, height: 44, background: C.orange, borderRadius: 5, flexShrink: 0}}/>
      <span>{scene.data.takeaway}</span>
    </div>}
    <Captions scene={scene} t={t}/>
  </AbsoluteFill>;
}
export function EmpireVideo(props: VideoProps) {
  useFonts(props.assets.fonts);
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{background: C.paper, color: C.ink, fontFamily: 'Empire, sans-serif'}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(#152D4610 1.4px, transparent 1.4px)', backgroundSize: '28px 28px',
      maskImage: 'linear-gradient(90deg,black,transparent 48%)', opacity: .6}}/>
    <div style={{position: 'absolute', width: 630, height: 630, right: -280, top: -320, borderRadius: '50%',
      background: 'radial-gradient(circle,#FAAD1420,transparent 70%)'}}/>
    <div style={{position: 'absolute', top: 90, left: 88}}><Logo assets={props.assets}/></div>
    <div style={{position: 'absolute', top: 97, right: 112, padding: '10px 18px', borderRadius: 12,
      background: C.tint, fontSize: 24, fontWeight: 700, color: C.accent, letterSpacing: 1.2}}>
      {props.brand.kicker || 'KIẾN THỨC'}
    </div>
    {props.scenes.map((scene, i) => <Sequence key={scene.id} from={scene.from} durationInFrames={scene.durationInFrames}>
      <Page scene={scene} index={i} count={props.scenes.length}/>
    </Sequence>)}
    <div style={{position: 'absolute', bottom: 170, left: 100, width: 810, height: 3, background: C.line}}>
      <div style={{height: 3, width: `${100 * frame / Math.max(1, props.durationInFrames - 1)}%`, background: C.orange, opacity: .65}}/>
    </div>
  </AbsoluteFill>;
}

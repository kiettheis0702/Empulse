import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BrandLogo, EMPIRE as B, useBrandFonts} from './Brand';
import {beat, buoyancyState, currentScene, eventTime, mix, windowAt} from './motion-kit';
import type {Scene, VideoProps} from './types';

const HULL = 'M -388 -70 L 386 -70 C 358 14 325 123 263 171 Q 250 184 220 184 L -242 184 Q -291 176 -318 127 Z';
const INNER = 'M -350 -44 H 344 L 286 107 Q 266 154 224 154 H -236 Q -266 149 -282 115 Z';

function Label({x, y, children, size = 30, color = B.ink, anchor = 'middle', weight = 600, opacity = 1}:
  {x: number; y: number; children: React.ReactNode; size?: number; color?: string;
    anchor?: 'middle' | 'start' | 'end'; weight?: number; opacity?: number}) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight}
    fill={color} opacity={opacity} style={{fontFamily: 'Empire, sans-serif'}}>{children}</text>;
}

function Arrow({x, y, length, up, color, opacity = 1}: {
  x: number; y: number; length: number; up?: boolean; color: string; opacity?: number;
}) {
  const end = y + (up ? -length : length);
  return <g opacity={opacity}>
    <line x1={x} y1={y} x2={x} y2={end + (up ? 13 : -13)} stroke={color} strokeWidth={10} strokeLinecap="round"/>
    <path d={`M ${x - 17} ${end + (up ? 23 : -23)} L ${x} ${end} L ${x + 17} ${end + (up ? 23 : -23)}`}
      fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round"/>
  </g>;
}

function Ocean({t, front = false}: {t: number; front?: boolean}) {
  const wave = (offset: number, amplitude: number) => {
    const points = Array.from({length: 47}, (_, i) => {
      const x = i * 28 - 90;
      const y = 1000 + Math.sin(x / 120 + t * 1.45 + offset) * amplitude
        + Math.sin(x / 47 - t * .65) * 1.9;
      return `${i ? 'L' : 'M'} ${x.toFixed(2)} ${y.toFixed(2)}`;
    }).join(' ');
    return points;
  };
  return <g>
    <path d={`${wave(0, 6)} L 1200 1535 H -100 Z`} fill={front ? 'url(#surface-wash)' : 'url(#sea)'}/>
    <path d={wave(0, 6)} stroke={front ? '#278B9E' : '#C2E4E8'} strokeWidth={front ? 3 : 6} fill="none"/>
    {!front && <g opacity={.2}>{[0, 1, 2, 3, 4, 5].map(i =>
      <path key={i} d={`M -100 ${1070 + i * 73} Q 260 ${1040 + i * 73} 610 ${1080 + i * 73} T 1200 ${1070 + i * 73}`}
        stroke="#FFFFFF" strokeWidth={2} fill="none" transform={`translate(${Math.sin(t * .35 + i) * 40} 0)`}/>)}</g>}
  </g>;
}

function Container({x, y, color, opacity = 1}: {x: number; y: number; color: string; opacity?: number}) {
  return <g transform={`translate(${x} ${y})`} opacity={opacity}>
    <path d="M -58 -74 L -45 -84 H 66 L 57 -74 Z" fill="#FFE4A7"/>
    <rect x={-58} y={-74} width={116} height={72} rx={4} fill={color} stroke="#8B6137" strokeWidth={2}/>
    <path d="M 58 -74 L 66 -84 V -14 L 58 -2 Z" fill="#B77524"/>
    {[-43, -24, -5, 14, 33, 49].map(x => <line key={x} x1={x} y1={-66} x2={x} y2={-10} stroke="#8B6137" opacity={.35} strokeWidth={3}/>)}
    <rect x={-49} y={-17} width={20} height={5} rx={1} fill="#FFF5DA" opacity={.7}/>
  </g>;
}

function Vessel({state, t, loadAt}: {state: ReturnType<typeof buoyancyState>; t: number; loadAt: number}) {
  const {cutaway, flood, recap, cargo} = state;
  const detailOpacity = 1 - cutaway * .6;
  return <g data-qa="persistent-ship" data-x={state.x} data-y={state.y} data-scale={state.scale}
    transform={`translate(${state.x} ${state.y}) scale(${state.scale}) rotate(${state.angle})`}>
    <defs><clipPath id="inside-hull"><path d={INNER}/></clipPath><clipPath id="outer-hull"><path d={HULL}/></clipPath></defs>
    {/* The same hull stays mounted from the opening through the recap. */}
    <ellipse cx={0} cy={195} rx={265} ry={17} fill="#0B6074" opacity={.12}/>
    <g opacity={detailOpacity}>
      <path d="M -305 -74 V -217 Q -305 -226 -293 -226 H -180 L -157 -197 V -74 Z" fill="#F6EFE0" stroke={B.ink} strokeWidth={5}/>
      <path d="M -305 -226 H -183 L -164 -204 H -315 Z" fill={B.ink}/>
      {[-284, -248, -212].map(x => <rect key={x} x={x} y={-198} width={26} height={30} rx={3} fill="url(#glass)" stroke={B.ink} strokeWidth={3}/>)}
      <rect x={-280} y={-145} width={32} height={68} rx={3} fill="#D5E3E1" stroke={B.ink} strokeWidth={3}/>
      <circle cx={-255} cy={-112} r={3} fill={B.ink}/>
      <line x1={-250} y1={-227} x2={-250} y2={-288} stroke={B.ink} strokeWidth={4}/>
      <path d="M -278 -265 H -221 M -269 -280 H -233" fill="none" stroke={B.ink} strokeWidth={3}/>
      <rect x={-178} y={-196} width={35} height={65} rx={3} fill={B.orange} stroke={B.ink} strokeWidth={4}/>
      <path d="M -181 -198 H -140" stroke={B.ink} strokeWidth={7}/>
      <path d="M -130 -81 V -116 H 282 V -81 M -65 -116 V -82 M 30 -116 V -82 M 125 -116 V -82 M 220 -116 V -82"
        stroke={B.ink} strokeWidth={3} fill="none"/>
    </g>
    <path d={HULL} fill="url(#hull-paint)" stroke={B.ink} strokeWidth={7} strokeLinejoin="round"/>
    <path d="M -373 -43 H 374" stroke={B.orange} strokeWidth={13}/>
    <g clipPath="url(#outer-hull)" opacity={1 - cutaway}>
      <path d="M -410 71 Q 0 119 400 31" stroke="#426178" strokeWidth={3} fill="none"/>
      <path d="M -410 145 Q 0 181 390 110" stroke="#8B999D" strokeWidth={2} fill="none" opacity={.5}/>
      {[-270, -190, -110, -30, 50, 130, 210, 290].map(x => <circle key={x} cx={x} cy={-12} r={5} fill="#C7C7BA" opacity={.7}/>)}
      <Label x={130} y={78} size={28} color="#FFFAF2" weight={700}>EMPIRE</Label>
      <path d="M 306 -18 V 42 M 291 27 Q 305 62 320 27 M 287 27 H 323" stroke="#FFF3D7" strokeWidth={4} fill="none"/>
    </g>
    <g opacity={cutaway}>
      <path d={INNER} fill="#FFFBEE" stroke="#80909B" strokeWidth={2}/>
      <g clipPath="url(#inside-hull)">
        <rect x={-400} y={-60} width={800} height={260} fill="url(#air-shading)"/>
        <g opacity={state.airOpacity * .32}>{Array.from({length: 12}, (_, i) =>
          <circle key={i} cx={-260 + (i % 6) * 101} cy={15 + Math.floor(i / 6) * 74 + Math.sin(t * .6 + i) * 6}
            r={i % 2 ? 5 : 3} fill={B.orange}/>)}</g>
        <path d={`M -400 ${state.insideWaterline} Q -100 ${state.insideWaterline + Math.sin(t * 3) * 4} 150 ${state.insideWaterline} T 400 ${state.insideWaterline} V 220 H -400 Z`}
          fill="url(#flood-water)" opacity={beat(flood, .01, .06)}/>
        {[-244, -120, 4, 128, 252].map(x => <path key={x} d={`M ${x} -44 V 155`} stroke="#4D6875" strokeWidth={5} opacity={.45}/>) }
        <path d="M -335 133 H 320" stroke="#78919B" strokeWidth={4} opacity={.5}/>
      </g>
      <path d={INNER} fill="none" stroke="#23475A" strokeWidth={5}/>
      <Label x={8} y={61} size={33} color="#846020" weight={700} opacity={state.airOpacity}>KHOANG RỖNG</Label>
    </g>
    <path d="M -388 -70 H 386" stroke={B.orange} strokeWidth={9} strokeLinecap="round"/>
    {/* Separate cargo pieces move into place; the hull responds after the load. */}
    {[0, 1, 2].map(i => {
      const p = beat(t, loadAt + i * .28, .85) * (1 - recap);
      return <Container key={i} x={-76 + i * 128} y={-76 - (1 - p) * (360 + i * 42)}
        color={i === 1 ? '#EDBA64' : '#EBA138'} opacity={Math.min(1, cargo * 5) * beat(t, loadAt + i * .28, .2)}/>;
    })}
    <g opacity={flood * (1 - recap)} clipPath="url(#outer-hull)">
      <path d="M 330 -10 L 305 15 L 329 36 L 305 60 L 326 82" stroke={B.red} strokeWidth={6} fill="none"/>
      <path d="M 395 30 Q 315 13 244 74" stroke="#34A5C3" strokeWidth={19} fill="none" strokeLinecap="round"/>
      <path d="M 395 30 Q 315 13 244 74" stroke="#C5EFF4" strokeWidth={5} fill="none" strokeDasharray="10 22" strokeDashoffset={-t * 55}/>
    </g>
  </g>;
}

function FilmCaptions({scene, time}: {scene: Scene; time: number}) {
  const cue = scene.timing.cues.find(c => time >= c.t0 && time < c.t1);
  return <div data-qa="captions" style={{position: 'absolute', left: 92, top: 1580, width: 830,
    minHeight: 128, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center',
    columnGap: 11, fontSize: 44, lineHeight: 1.45, fontWeight: 600, textAlign: 'center'}}>
    {cue?.words.map((word, i) => <span key={i} style={{color: time >= word.t0 && time < word.t1 ? '#A8520F' : B.ink,
      opacity: time >= word.t0 ? 1 : .52}}>{word.text}</span>)}
  </div>;
}

export function BuoyancyFilm(props: VideoProps) {
  useBrandFonts(props.assets.fonts);
  const frame = useCurrentFrame();
  const t = frame / props.fps;
  const scene = currentScene(props, frame);
  const state = buoyancyState(props, t);
  const starts = props.scenes.map(s => s.from / props.fps);
  const at = (step: number, event: string) => eventTime(props, step, event);
  const chapter = scene.data.step || 0;
  const end = props.durationInFrames / props.fps;
  const density = windowAt(t, at(1, 'density') - .3, starts[2] + .2, .55);
  const forceBalance = windowAt(t, at(3, 'balance') - .2, starts[4], .45)
    * (1 - beat(t, at(3, 'cargo'), .15) + beat(t, at(3, 'cargo') + 1.95, .4));
  const flooded = windowAt(t, at(4, 'flood'), starts[5], .65);
  const recap = beat(t, starts[5] + .5, .8);
  const cubeY = mix(740, 1290, state.cubeDrop);
  const splashAt = at(0, 'sink') - .25;
  return <AbsoluteFill data-qa="buoyancy-film-v2" style={{background: B.paper, color: B.ink,
    fontFamily: 'Empire, sans-serif', overflow: 'hidden'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
      <defs>
        <mask id="outside-ship" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
          <rect width={1080} height={1920} fill="white"/>
          <path d={HULL} fill="black" transform={`translate(${state.x} ${state.y}) scale(${state.scale}) rotate(${state.angle})`}/>
        </mask>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#9BD4DB"/><stop offset=".6" stopColor="#DCEBE4"/><stop offset="1" stopColor={B.paper}/></linearGradient>
        <linearGradient id="surface-wash" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#B4E3E7" stopOpacity=".12"/><stop offset="1" stopColor="#D4EAE8" stopOpacity="0"/></linearGradient>
        <linearGradient id="hull-paint" x1="0" y1="0" x2=".1" y2="1"><stop stopColor="#234B66"/><stop offset="1" stopColor={B.ink}/></linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#9ADAE0"/><stop offset=".5" stopColor="#356F89"/><stop offset="1" stopColor="#173F59"/></linearGradient>
        <linearGradient id="air-shading" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#FFF9E8"/><stop offset="1" stopColor="#F4DFB5"/></linearGradient>
        <linearGradient id="flood-water" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#7CCBD8"/><stop offset="1" stopColor="#268EA6"/></linearGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#5C7385"/><stop offset="1" stopColor="#163D58"/></linearGradient>
        <pattern id="volume-lines" width={17} height={17} patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1={0} y1={0} x2={0} y2={17} stroke="#25899C" strokeWidth={3} opacity={.4}/></pattern>
      </defs>
      <g opacity={.13} stroke="#A9B4AA" strokeWidth={1}>
        <path d="M 80 560 H 1000 M 80 720 H 1000 M 80 880 H 1000 M 80 1040 H 1000 M 80 1200 H 1000"/>
        {[80, 260, 440, 620, 800, 980].map(x => <path key={x} d={`M ${x} 560 V 1430`}/>)}
      </g>
      <Ocean t={t}/>
      <g opacity={state.cubeOpacity} transform={`translate(220 ${cubeY})`} data-qa="steel-cube" data-y={cubeY}>
        <path d="M -61 -61 L -18 -91 L 97 -91 L 61 -61 Z" fill="#A8B6BC" stroke={B.ink} strokeWidth={3}/>
        <path d="M 61 -61 L 97 -91 V 38 L 61 69 Z" fill="#26475C" stroke={B.ink} strokeWidth={3}/>
        <rect x={-61} y={-61} width={122} height={130} fill="url(#steel)" stroke={B.ink} strokeWidth={3}/>
        <path d="M -45 -40 L -14 -55 M -45 -22 L 8 -50" stroke="#A8B6BC" opacity={.38} strokeWidth={3}/>
        <Label x={0} y={17} size={27} color="#FFF6E2" weight={700}>THÉP</Label>
      </g>
      <g opacity={windowAt(t, splashAt, splashAt + 1.1, .17)}>
        {[0, 1, 2].map(i => <ellipse key={i} cx={235} cy={1000} rx={38 + beat(t, splashAt, 1) * (70 + i * 45)}
          ry={9 + i * 5} fill="none" stroke="#FFFDF2" strokeWidth={3} opacity={1 - i * .2}/>)}
      </g>
      <Vessel state={state} t={t} loadAt={at(3, 'cargo')}/>
      <g mask="url(#outside-ship)"><Ocean t={t} front/></g>
      {/* A detached water silhouette shows displaced volume, never water inside a dry hull. */}
      <g opacity={state.displacement}>
        <path d={`M ${state.x - 245} 1150 C ${state.x - 280} 1240 ${state.x - 240} 1280 ${state.x - 220} 1288`}
          fill="none" stroke={B.teal} strokeWidth={2} strokeDasharray="6 9"/>
        <g transform={`translate(${state.x} ${state.y + 250 * state.displacement}) scale(${state.scale})`}>
          <g clipPath="url(#outer-hull)">
            <rect x={-410} y={(state.waterline - state.y) / state.scale} width={820} height={300} fill="#7CCBD8"/>
            <rect x={-410} y={(state.waterline - state.y) / state.scale} width={820} height={300} fill="url(#volume-lines)"/>
          </g>
          <path d={HULL} fill="none" stroke={B.teal} strokeWidth={2} strokeDasharray="8 8" opacity={.35}/>
        </g>
        <Label x={540} y={1427} size={28} color={B.teal} weight={700}>LƯỢNG NƯỚC BỊ CHIẾM CHỖ</Label>
        <Label x={540} y={1468} size={22} color={B.muted}>Tách riêng phần thể tích để quan sát</Label>
      </g>
      <g opacity={state.forceOpacity * (1 - state.displacement * .78)} data-qa="forces"
        data-weight={state.mass} data-buoyancy={state.buoyancy}>
        <Arrow x={180} y={1355} length={195 * state.buoyancy} up color={B.teal}/>
        <Label x={180} y={1407} size={28} color={B.teal} weight={700}>LỰC ĐẨY</Label>
        <Arrow x={900} y={660} length={195 * state.mass} color={B.orange}/>
        <Label x={900} y={628} size={27} color="#A55A11" weight={700}>TRỌNG LỰC</Label>
      </g>
      <g opacity={windowAt(t, starts[1] + .4, at(1, 'cutaway') + 1.1, .4)}>
        <path d="M 810 710 L 745 806" fill="none" stroke={B.muted} strokeWidth={2}/>
        <Label x={810} y={674} size={28} color={B.muted}>Nhìn vào bên trong</Label>
      </g>
      <g opacity={windowAt(t, at(1, 'volume'), starts[2], .5)}>
        <path d="M 187 1225 H 893 M 187 1212 V 1238 M 893 1212 V 1238" stroke={B.teal} strokeWidth={3}/>
        <Label x={540} y={1281} size={31} color={B.teal}>Bao quanh một thể tích lớn</Label>
      </g>
      <g opacity={windowAt(t, at(3, 'cargo') + .6, starts[4], .5)}>
        <path d="M 940 1000 H 994 M 940 1060 H 994 M 980 1000 V 1060" stroke={B.teal} strokeWidth={3}/>
        <Label x={928} y={1124} size={25} color={B.teal}>Mớn nước tăng</Label>
      </g>
      <g opacity={flooded}>
        <path d={`M 780 755 Q 840 850 ${state.x + 323 * state.scale} ${state.y + 30 * state.scale}`} stroke={B.red} strokeWidth={3} fill="none"/>
        <circle cx={state.x + 323 * state.scale} cy={state.y + 30 * state.scale} r={7} fill={B.red}/>
        <Label x={660} y={718} size={30} color={B.red} weight={700}>Nước vào khoang</Label>
      </g>
      <g opacity={recap}>
        <path d="M 225 1252 H 855" stroke="#C8D0C6" strokeWidth={2}/>
        <Label x={540} y={1315} size={34} color={B.ink} weight={700}>XÉT CẢ THÉP + KHOANG RỖNG</Label>
        <Label x={540} y={1374} size={30} color={B.teal}>Khối lượng riêng trung bình</Label>
        <Label x={540} y={1421} size={30} color={B.teal}>Lượng nước bị chiếm chỗ</Label>
      </g>
    </svg>
    <div style={{position: 'absolute', left: 76, top: 90, fontSize: 24, letterSpacing: 3.2, color: B.muted, fontWeight: 600}}>KHOA HỌC QUANH TA</div>
    <div style={{position: 'absolute', right: 94, top: 88}}><BrandLogo assets={props.assets} width={190}/></div>
    {props.scenes.map((s, i) => {
      const start = s.from / props.fps;
      const finish = (s.from + s.durationInFrames) / props.fps;
      const visible = i === 0 ? 1 - beat(t, finish - .35, .35) :
        beat(t, start, .45) * (i === 5 ? 1 : 1 - beat(t, finish - .35, .35));
      return <div key={s.id} data-qa="chapter-title" style={{position: 'absolute', left: 76, top: 226,
        width: 890, opacity: visible, transform: `translateY(${i ? 14 * (1 - beat(t, start, .45)) : 0}px)`}}>
        <div style={{fontSize: 24, letterSpacing: 2.6, color: i === 4 ? B.red : B.teal, fontWeight: 700, marginBottom: 24}}>
          {['01 / MỘT NGHỊCH LÝ', '02 / NHÌN VÀO CẤU TRÚC', '03 / NGUYÊN LÝ ÁC-SI-MÉT', '04 / THAY ĐỔI ĐIỀU KIỆN', '05 / KHI KHOANG BỊ NGẬP', '06 / NHÌN LẠI'][i]}
        </div>
        <div style={{fontSize: i === 0 ? 94 : 83, lineHeight: 1.13, letterSpacing: -3.8, fontWeight: 900, whiteSpace: 'pre-line'}}>
          {s.data.title}
        </div>
        <div style={{fontSize: 31, lineHeight: 1.5, marginTop: 22, color: B.muted}}>{s.data.subtitle}</div>
      </div>;
    })}
    <div style={{position: 'absolute', left: 110, top: 1390, width: 860, textAlign: 'center', opacity: density,
      fontSize: 33, fontWeight: 700, color: B.teal}}>Khối lượng riêng trung bình giảm ↓</div>
    <div style={{position: 'absolute', left: 280, top: 1415, width: 520, textAlign: 'center', opacity: forceBalance,
      fontSize: 37, fontWeight: 800}}><span style={{color: B.teal}}>LỰC ĐẨY</span> = <span style={{color: '#A55A11'}}>TRỌNG LỰC</span></div>
    <div style={{position: 'absolute', left: 240, top: 1430, width: 600, textAlign: 'center',
      opacity: flooded * beat(t, at(4, 'sink') - .3, .7), fontSize: 32, fontWeight: 700, color: B.red}}>Ngập đủ nhiều → có thể chìm</div>
    <FilmCaptions scene={scene} time={t - scene.from / props.fps}/>
    <div style={{position: 'absolute', left: 92, top: 1767, fontSize: 20, color: B.muted}}>
      Minh họa nguyên lý · Không theo tỷ lệ thực
    </div>
    <div style={{position: 'absolute', right: 98, top: 1767, fontSize: 20, color: B.muted}}>EMPIRE / VẬT LÝ</div>
    <div style={{position: 'absolute', left: 92, top: 1738, width: 890, height: 3, background: '#DDE0D6'}}>
      <div style={{width: `${100 * Math.min(t / end, 1)}%`, height: 3, background: B.orange}}/>
    </div>
  </AbsoluteFill>;
}

import React from 'react';
import {Img, OffthreadVideo, staticFile} from 'remotion';
import {C, progress, spokenAt} from './motion';
import type {Scene} from './types';

const text = {fontFamily: 'Empire', fill: C.ink};
const Small = ({x, y, children, fill = C.muted, size = 29}: {
  x: number; y: number; children: React.ReactNode; fill?: string; size?: number;
}) => <text x={x} y={y} textAnchor="middle" style={{...text, fill}} fontSize={size} fontWeight={600}>{children}</text>;
const Arrow = ({x1, y1, x2, y2, color = C.orange, width = 8}: {
  x1: number; y1: number; x2: number; y2: number; color?: string; width?: number;
}) => {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const points = [[x2, y2],
    [x2 - 20 * Math.cos(angle - 0.5), y2 - 20 * Math.sin(angle - 0.5)],
    [x2 - 20 * Math.cos(angle + 0.5), y2 - 20 * Math.sin(angle + 0.5)]];
  return <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round"/>
    <polygon points={points.map(p => p.join(',')).join(' ')} fill={color}/></g>;
};
const Plate = ({x = 0, y = 0, w = 880, h = 600, fill = C.white, children}: {
  x?: number; y?: number; w?: number; h?: number; fill?: string; children?: React.ReactNode;
}) => <g><rect x={x} y={y + 10} width={w} height={h} rx={32} fill={C.ink} opacity={0.035}/>
  <rect x={x} y={y} width={w} height={h} rx={32} fill={fill} stroke={C.line} strokeWidth={2}/>{children}</g>;

function Percent({scene, t}: {scene: Scene; t: number}) {
  const step = scene.data.step || 0;
  const p = progress(t, spokenAt(scene, step === 1 ? 'bớt hai mươi' : step === 2 ? 'mười sáu' : 'chín mươi sáu', 1), 1.1);
  const number = step === 1 ? 100 - 20 * p : step === 2 ? 80 + 16 * p : 96;
  if (step === 0) return <svg viewBox="0 0 880 650">
    <Plate h={610}/>
    <Small x={440} y={65}>GIẢM RỒI TĂNG CÙNG TỶ LỆ</Small>
    <g transform={`translate(0, ${Math.sin(t * 1.5) * 5})`}>
      <rect x={50} y={125} width={330} height={160} rx={28} fill={C.tealTint}/>
      <text x={215} y={235} textAnchor="middle" style={text} fontSize={88} fontWeight={900}>−20%</text>
      <rect x={500} y={125} width={330} height={160} rx={28} fill={C.tint}/>
      <text x={665} y={235} textAnchor="middle" style={text} fontSize={88} fontWeight={900}>+20%</text>
      <Arrow x1={405} y1={205} x2={472} y2={205}/>
    </g>
    <text x={440} y={425} textAnchor="middle" style={text} fontSize={110} fontWeight={900}>HÒA VỐN?</text>
    <Small x={440} y={505} size={33}>A. Có</Small><Small x={440} y={560} size={33}>B. Không</Small>
  </svg>;
  if (step === 1 || step === 2) {
    const marker = 350 - number * 2.25;
    return <svg viewBox="0 0 880 650"><Plate h={620}/>
      <Small x={440} y={70}>{step === 1 ? 'GIÁ BAN ĐẦU: 100.000 Đ' : 'GIÁ MỚI: 80.000 Đ'}</Small>
      <text x={440} y={200} textAnchor="middle" style={text} fontSize={100} fontWeight={900}>
        {Math.round(number * 1000).toLocaleString('vi-VN')} đ
      </text>
      {Array.from({length: 100}, (_, i) => {
        const filled = i < Math.round(number);
        return <rect key={i} x={155 + (i % 20) * 28} y={260 + Math.floor(i / 20) * 43} width={22} height={31}
          rx={5} fill={filled ? (step === 2 && i >= 80 ? C.orange : C.teal) : '#E7EAE8'}/>;
      })}
      <Small x={440} y={515} size={34} fill={step === 1 ? C.teal : C.accent}>
        {step === 1 ? '20% × 100.000 = 20.000 đ' : '20% × 80.000 = 16.000 đ'}
      </Small>
      <Small x={440} y={573}>{step === 1 ? '100 ô = giá ban đầu' : '80 ô cũ + 16 ô mới = 96 ô'}</Small>
      <line x1={810} x2={810} y1={125} y2={350} stroke={C.line} strokeWidth={5}/>
      <circle cx={810} cy={marker} r={9} fill={C.orange}/>
    </svg>;
  }
  if (step === 3) return <svg viewBox="0 0 880 650"><Plate h={620}/>
    <Small x={440} y={65}>CÙNG 20% · KHÁC GIÁ GỐC</Small>
    {[{v: 100, x: 110, label: 'Ban đầu', color: '#D4DDE6'}, {v: 80, x: 365, label: 'Sau giảm', color: C.teal},
      {v: 96, x: 620, label: 'Sau tăng', color: C.orange}].map((b, i) => {
      const grow = progress(t, 0.2 + i * .2, .85);
      const h = b.v * 3 * grow;
      return <g key={b.label}><rect x={b.x} y={435 - h} width={145} height={h} rx={18} fill={b.color}/>
        <text x={b.x + 72} y={414 - h} style={text} fontSize={50} fontWeight={800} textAnchor="middle">{b.v}</text>
        <Small x={b.x + 72} y={488}>{b.label}</Small></g>;
    })}
    <Small x={440} y={568} size={35} fill={C.red}>Còn thiếu 4% so với ban đầu</Small>
  </svg>;
  if (step === 4) return <svg viewBox="0 0 880 650"><Plate h={610}/>
    <Small x={440} y={80}>MUỐN TỪ 80 TRỞ VỀ 100?</Small>
    <text x={440} y={230} style={text} fontSize={94} fontWeight={900} textAnchor="middle">20 ÷ 80</text>
    <line x1={160} x2={720} y1={285} y2={285} stroke={C.line} strokeWidth={3}/>
    <g opacity={progress(t, spokenAt(scene, 'hai mươi lăm', 3), .35)}>
      <text x={440} y={425} style={{...text, fill: C.teal}} fontSize={128} fontWeight={900} textAnchor="middle">25%</text>
      <Small x={440} y={525} size={34}>80 × 1,25 = 100</Small>
    </g>
  </svg>;
  return <svg viewBox="0 0 880 650"><Plate h={610} fill={C.tint}/>
    <Small x={440} y={85}>LẦN SAU GẶP PHẦN TRĂM…</Small>
    <text x={440} y={240} style={text} fontSize={74} fontWeight={900} textAnchor="middle">Phần trăm</text>
    <text x={440} y={338} style={text} fontSize={74} fontWeight={900} textAnchor="middle">của số nào?</text>
    <path d="M200 380 Q440 410 680 380" fill="none" stroke={C.orange} strokeWidth={10} strokeLinecap="round"
      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress(t, .4, 1)}/>
    <Small x={440} y={500} size={33}>−20% rồi +20% → còn 96%</Small>
  </svg>;
}

function Ship({x, y, scale = 1, flood = 0}: {x: number; y: number; scale?: number; flood?: number}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-205 -40 L205 -40 L148 72 Q0 110 -148 72 Z" fill={C.ink}/>
    <path d="M-179 -24 L179 -24 L132 49 Q0 83 -132 49 Z" fill="#FFF5DE"/>
    {flood > 0 && <g>
      <defs><clipPath id="flood-hull"><path d="M-179 -24 L179 -24 L132 49 Q0 83 -132 49 Z"/></clipPath></defs>
      <rect x={-180} y={75 - flood * 100} width={360} height={110} fill={C.water} clipPath="url(#flood-hull)"/>
    </g>}
    <path d="M-205 -40 L205 -40" stroke={C.orange} strokeWidth={10} strokeLinecap="round"/>
    <rect x={-115} y={-130} width={220} height={78} rx={10} fill={C.white} stroke={C.ink} strokeWidth={5}/>
    <rect x={-35} y={-194} width={50} height={65} rx={6} fill={C.orange}/>
    {[-76, -20, 36].map(cx => <rect key={cx} x={cx} y={-108} width={33} height={29} rx={5} fill={C.blue}/>)}
    {flood > 0 && <path d={`M-179 ${75 - flood * 100} L179 ${75 - flood * 100}`}
      stroke={C.blue} strokeWidth={6} clipPath="url(#flood-hull)"/>}
  </g>;
}
const Wave = ({t, y = 310}: {t: number; y?: number}) => {
  const d = 'M-40 ' + y + Array.from({length: 12}, (_, i) =>
    ` Q${i * 80} ${y + (i % 2 ? -12 : 12)} ${i * 80 + 40} ${y}`).join('');
  return <g><path d={`${d} L920 630 L-40 630 Z`} fill={C.water} opacity={.36}/>
    <path d={d} fill="none" stroke={C.blue} strokeWidth={5} transform={`translate(${Math.sin(t) * 12} 0)`}/></g>;
};

function Buoyancy({scene, t}: {scene: Scene; t: number}) {
  const step = scene.data.step || 0;
  const bob = Math.sin(t * 1.7) * 4;
  if (step === 0) {
    const sink = progress(t, .7, 1.5);
    return <svg viewBox="0 0 880 650"><Plate h={630}/>
      <Small x={215} y={70}>THÉP ĐẶC</Small><Small x={640} y={70}>TÀU THÉP RỖNG</Small>
      <Wave t={t}/>
      <line x1={440} x2={440} y1={105} y2={575} stroke={C.line} strokeDasharray="6 10"/>
      <g transform={`translate(215 ${180 + sink * 235})`}>
        <rect x={-60} y={-50} width={120} height={100} rx={9} fill="#6C8294"/>
        <path d="M-60 -50 l30 -24 h120 l-30 24 Z" fill="#A9BAC5"/><path d="M60 -50 l30 -24 v100 l-30 24 Z" fill="#425E75"/>
      </g>
      <Ship x={650} y={305 + bob} scale={.8}/>
      <Small x={215} y={570} fill={C.muted}>Thể tích nhỏ</Small><Small x={640} y={570} fill={C.teal}>Thể tích lớn</Small>
    </svg>;
  }
  if (step === 1) {
    const open = progress(t, spokenAt(scene, 'thân tàu', 2.4), 2.2);
    const wide = 70 + open * 290;
    return <svg viewBox="0 0 880 650"><Plate h={630}/>
      <Small x={440} y={65}>THAY ĐỔI CẤU TRÚC</Small>
      <g transform="translate(440 295)">
        <path d={`M${-wide} -90 L${wide} -90 L${wide * .72} 110 Q0 155 ${-wide * .72} 110 Z`} fill={C.ink}/>
        <path d={`M${-wide + 18} -70 L${wide - 18} -70 L${wide * .72 - 16} 88 Q0 125 ${-wide * .72 + 16} 88 Z`}
          fill={C.tint} opacity={open}/>
        <line x1={-wide} y1={-90} x2={wide} y2={-90} stroke={C.orange} strokeWidth={9}/>
        <g opacity={progress(t, spokenAt(scene, 'khoang rỗng', 4), .7)}>
          <Small x={0} y={10} size={45} fill={C.accent}>KHOANG RỖNG</Small>
          <Small x={0} y={62} size={26}>Không khí nằm trong thân tàu</Small>
        </g>
      </g>
      <Arrow x1={440} y1={485} x2={440 - wide} y2={485} color={C.teal}/>
      <Arrow x1={440} y1={485} x2={440 + wide} y2={485} color={C.teal}/>
      <Small x={440} y={573} size={30}>Bao quanh thể tích lớn hơn</Small>
    </svg>;
  }
  if (step === 2) return <svg viewBox="0 0 880 650"><Plate h={630}/>
    <Small x={440} y={65}>NƯỚC BỊ THAY CHỖ</Small>
    <Wave t={t} y={305}/>
    <path d="M235 305 L645 305 L588 382 Q440 420 292 382 Z" fill={C.blue} opacity={.2 + .15 * Math.sin(t)}/>
    <Ship x={440} y={255 + 45 * progress(t, .5, 2.2) + bob} scale={1.05}/>
    {[0, 1, 2, 3].map(i => {
      const cycle = (t * .35 + i / 4) % 1;
      return <g key={i} opacity={Math.sin(cycle * Math.PI) * .8}>
        <circle cx={270 - cycle * 190} cy={365 + i * 20} r={7} fill={C.blue}/>
        <circle cx={610 + cycle * 190} cy={365 + i * 20} r={7} fill={C.blue}/>
      </g>;
    })}
    <Arrow x1={440} y1={550} x2={440} y2={530 - 110 * progress(t, spokenAt(scene, 'lực đẩy', 3), 1)} color={C.teal} width={10}/>
    <Small x={220} y={495} fill={C.teal}>Lực đẩy</Small>
    <Small x={440} y={605} size={29}>Bằng trọng lượng phần nước bị chiếm chỗ</Small>
  </svg>;
  if (step === 3) {
    const load = progress(t, spokenAt(scene, 'chất thêm hàng', 3), 1.1);
    const settle = progress(t, spokenAt(scene, 'chất thêm hàng', 3) + .6, 2.5);
    const shipY = 285 + settle * 60 + bob;
    const force = 170 + settle * 55;
    return <svg viewBox="0 0 880 650"><Plate h={630}/>
    <Small x={440} y={65}>KHI TÀU NỔI CÂN BẰNG</Small>
    <Ship x={440} y={shipY}/>
    <g transform={`translate(440 ${shipY - 65 - 160 * (1 - load)})`} opacity={load}>
      {[-120, 0, 120].map(x => <g key={x}>
        <rect x={x - 52} y={0} width={104} height={65} rx={5} fill={C.orange} stroke={C.accent} strokeWidth={3}/>
        {[-28, 0, 28].map(d => <line key={d} x1={x + d} x2={x + d} y1={8} y2={58} stroke={C.accent} opacity={.5}/>)}
      </g>)}
    </g>
    <Wave t={t} y={320}/>
    <Arrow x1={730} y1={215} x2={730} y2={215 + 170 + load * 55} color={C.orange} width={12}/>
    <Arrow x1={150} y1={440} x2={150} y2={440 - force} color={C.teal} width={12}/>
    <Small x={185} y={170} fill={C.teal}>Lực đẩy</Small><Small x={700} y={170} fill={C.accent}>Trọng lực</Small>
    <rect x={190} y={515} width={500} height={75} rx={20} fill={C.white}/>
    <Small x={440} y={564} size={31}>{load > 0 && settle < 1 ? 'THÊM HÀNG → CHÌM SÂU HƠN' : 'LỰC ĐẨY = TRỌNG LỰC'}</Small>
  </svg>;
  }
  if (step === 4) {
    const flood = progress(t, spokenAt(scene, 'nước tràn', 1.5), 2);
    return <svg viewBox="0 0 880 650"><Plate h={630}/>
      <Small x={440} y={65}>KHOANG RỖNG CẦN ĐƯỢC GIỮ KHÔ</Small>
      <Ship x={440} y={285 + flood * 130} flood={flood}/>
      <Wave t={t} y={300}/>
      {[0, 1, 2, 3].map(i => <circle key={i} cx={590 + i * 12} cy={220 + ((t * 80 + i * 33) % 150)} r={7} fill={C.blue} opacity={flood}/>)}
      <Small x={440} y={570} size={32} fill={C.red}>Thêm nước → tăng khối lượng</Small>
    </svg>;
  }
  return <svg viewBox="0 0 880 650"><Plate h={630} fill={C.tealTint}/>
    <Small x={440} y={75}>BÍ QUYẾT NẰM Ở CẢ CHIẾC TÀU</Small>
    <Ship x={440} y={300 + bob} scale={1.1}/>
    <text x={440} y={475} style={text} textAnchor="middle" fontSize={58} fontWeight={900}>Thép + khoang rỗng</text>
    <Small x={440} y={550} size={32}>Khối lượng riêng trung bình thấp hơn nước</Small>
  </svg>;
}

function Planet({moon, x, y, radius = 112, t = 0}: {moon?: boolean; x: number; y: number; radius?: number; t?: number}) {
  return <g transform={`translate(${x} ${y})`}>
    <circle r={radius + 15} fill={moon ? '#E6E8EF' : '#E3F2F7'}/>
    <circle r={radius} fill={moon ? '#ABB3C6' : C.blue}/>
    <g transform={`scale(${radius / 112})`}>{moon ? <g fill="#8B95AE"><circle cx={-38} cy={-36} r={25}/><circle cx={42} cy={10} r={32}/>
      <circle cx={-30} cy={49} r={16}/><circle cx={36} cy={-59} r={12}/></g>
      : <g fill="#58B8A1" transform={`rotate(${Math.sin(t * .3) * 4})`}>
        <path d="M-80 -62 L-38 -90 L0 -59 L-12 -15 L-54 13 L-80 -8Z"/>
        <path d="M18 -16 L53 -29 L89 6 L60 32 L53 78 L9 57 L-5 17Z"/>
      </g>}</g>
  </g>;
}
function Person({x, y, scale = 1}: {x: number; y: number; scale?: number}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round">
    <circle cx={0} cy={-55} r={23} fill={C.orange} stroke="none"/>
    <path d="M0 -19 v73 M-47 10 L0 -7 L47 10 M0 54 L-34 103 M0 54 L34 103"/>
  </g>;
}
function MassWeight({scene, t}: {scene: Scene; t: number}) {
  const step = scene.data.step || 0;
  if (step === 0 || step === 2) {
    const start = step === 0 ? spokenAt(scene, 'mặt trăng', 2.5) : spokenAt(scene, 'sáu mươi', 3);
    const travel = progress(t, start, 2.8);
    const x = 225 + travel * 430;
    const y = 195 - Math.sin(travel * Math.PI) * 90;
    return <svg viewBox="0 0 880 650"><Plate h={635}/>
      <Small x={225} y={65}>TRÁI ĐẤT</Small><Small x={655} y={65}>MẶT TRĂNG</Small>
      <path d="M225 220 Q440 -10 655 220" fill="none" stroke={C.line} strokeDasharray="8 10" strokeWidth={4}/>
      <Planet x={225} y={390} radius={95} t={t}/><Planet x={655} y={390} radius={95} moon/>
      <Person x={x} y={y}/>
      <rect x={x - 76} y={y + 108} width={152} height={59} rx={16} fill={C.ink}/>
      <text x={x} y={y + 150} textAnchor="middle" fill="white" fontFamily="Empire" fontSize={38} fontWeight={800}>60 kg</text>
      <g opacity={progress(t, start + 2.5, .7)}>
        <text x={440} y={555} textAnchor="middle" style={text} fontSize={57} fontWeight={900}>
          {step === 0 ? 'KHỐI LƯỢNG CÓ ĐỔI?' : 'VẪN LÀ 60 kg'}
        </text>
      </g>
      <Small x={440} y={612} size={28}>{step === 0 ? 'Đổi vị trí · cùng một người' : 'Giả sử cơ thể không thêm hay mất vật chất'}</Small>
    </svg>;
  }
  if (step === 4) return <svg viewBox="0 0 880 650"><Plate h={635}/>
    <Small x={225} y={65}>TRÁI ĐẤT</Small><Small x={655} y={65}>MẶT TRĂNG</Small>
    <line x1={440} x2={440} y1={90} y2={580} stroke={C.line} strokeWidth={2}/>
    <Person x={225} y={190}/><Person x={655} y={190}/>
    <Planet x={225} y={390} radius={95} t={t}/><Planet x={655} y={390} radius={95} moon/>
    <g opacity={progress(t, .2, .6)}>
      <text x={225} y={555} textAnchor="middle" style={text} fontSize={63} fontWeight={900}>60 kg</text>
      <text x={655} y={555} textAnchor="middle" style={text} fontSize={63} fontWeight={900}>60 kg</text>
      <Small x={440} y={612} size={28}>Cùng một người · khối lượng không đổi</Small>
    </g>
    <g opacity={progress(t, .7, 1)}>
      <Arrow x1={350} y1={162} x2={350} y2={310} color={C.orange}/>
      <Arrow x1={780} y1={162} x2={780} y2={187} color={C.teal}/>
      {[0, 1, 2].map(i => {
        const f = (t * .6 + i / 3) % 1;
        return <g key={i} opacity={Math.sin(f * Math.PI)}>
          <circle cx={350} cy={162 + f * 148} r={9} fill={C.orange}/>
          <circle cx={780} cy={162 + f * 25} r={6} fill={C.teal}/>
        </g>;
      })}
    </g>
  </svg>;
  if (step === 1) return <svg viewBox="0 0 880 650">
    <Plate x={0} w={420} h={610}/><Plate x={460} w={420} h={610} fill={C.tint}/>
    <text x={210} y={90} textAnchor="middle" style={text} fontSize={41} fontWeight={800}>Khối lượng</text>
    <text x={670} y={90} textAnchor="middle" style={text} fontSize={41} fontWeight={800}>Trọng lượng</text>
    <g transform="translate(210 270)"><rect x={-77} y={-55} width={154} height={140} rx={20} fill={C.teal}/>
      <path d="M-34 -55 v-25 q34 -45 68 0 v25" fill="none" stroke={C.teal} strokeWidth={14}/>
      <text y={40} textAnchor="middle" fill="white" fontFamily="Empire" fontSize={59} fontWeight={800}>kg</text></g>
    <Person x={670} y={240}/><Arrow x1={770} y1={195} x2={770} y2={365} color={C.orange} width={10}/>
    <Small x={210} y={455} size={30}>Mức quán tính</Small><Small x={670} y={455} size={30}>Lực hút hấp dẫn</Small>
    <text x={210} y={555} textAnchor="middle" style={text} fontSize={70} fontWeight={900}>kg</text>
    <text x={670} y={555} textAnchor="middle" style={text} fontSize={70} fontWeight={900}>N</text>
  </svg>;
  if (step === 3) {
    const reveal = progress(t, spokenAt(scene, 'mặt trăng', 2), 1);
    return <svg viewBox="0 0 880 650"><Plate h={635}/>
      <Small x={440} y={65}>TRỌNG LƯỢNG = KHỐI LƯỢNG × g</Small>
      <Planet x={140} y={200} radius={70} t={t}/><Planet x={140} y={410} radius={70} moon/>
      <rect x={260} y={155} width={535} height={75} rx={15} fill={C.orange}/>
      <rect x={260} y={365} width={535 / 6 * reveal} height={75} rx={15} fill={C.teal}/>
      <text x={270} y={285} style={text} fontSize={51} fontWeight={900}>≈ 590 N</text>
      <text x={270} y={495} style={text} fontSize={51} fontWeight={900}>≈ 97 N</text>
      <Small x={440} y={590} size={30}>Người 60 kg · số liệu làm tròn</Small>
    </svg>;
  }
  return <svg viewBox="0 0 880 650"><Plate h={610} fill={C.tint}/>
    <Small x={440} y={80}>MẸO NHỚ TRONG MỘT CÂU</Small>
    <text x={440} y={235} textAnchor="middle" style={text} fontSize={74} fontWeight={900}>Mang theo kg.</text>
    <text x={440} y={340} textAnchor="middle" style={text} fontSize={74} fontWeight={900}>Đổi nơi, đổi N.</text>
    <Planet x={270} y={495} radius={65} t={t}/><Planet x={610} y={495} radius={65} moon/>
    <Arrow x1={385} y1={495} x2={495} y2={495}/>
  </svg>;
}

function Generic({scene, t}: {scene: Scene; t: number}) {
  if (scene.media) {
    const style: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', borderRadius: 32};
    return scene.media.kind === 'video'
      ? <OffthreadVideo src={staticFile(scene.media.src)} muted style={style}/>
      : <Img src={staticFile(scene.media.src)} style={style}/>;
  }
  const points = scene.data.points || (scene.data.value ? [scene.data.value, scene.data.label || ''] : []);
  return <div style={{display: 'flex', flexDirection: 'column', gap: 26}}>
    {points.slice(0, 4).map((p, i) => <div key={i} style={{
      background: C.white, border: `2px solid ${C.line}`, borderRadius: 26, padding: '32px 38px',
      fontSize: 43, fontWeight: 700, opacity: progress(t, i * .3, .6),
      transform: `translateY(${20 * (1 - progress(t, i * .3, .6))}px)`,
    }}>{p}</div>)}
  </div>;
}
export function Visual({scene, t}: {scene: Scene; t: number}) {
  switch (scene.data.visual) {
    case 'percent': return <Percent scene={scene} t={t}/>;
    case 'buoyancy': return <Buoyancy scene={scene} t={t}/>;
    case 'mass-weight': return <MassWeight scene={scene} t={t}/>;
    default: return <Generic scene={scene} t={t}/>;
  }
}

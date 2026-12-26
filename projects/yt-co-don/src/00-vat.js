// ===== BẢNG MÀU: chàm đêm · vàng đèn · hồng phấn; mỗi chương một trời riêng
const Q={dem0:'#0a0a30',dem1:'#15134f',dem2:'#252080',dem3:'#3d35ad',dem4:'#6455d6',den:'#ffc545',den2:'#ffe79a',cam:'#ff8d3d',hong:'#ff6d92',hong2:'#ffb0c0',hong3:'#c23a6e',ngoc:'#22b8b0',kem:'#fff2d8',kem2:'#e8cfae',muc:'#140c38',go:'#8a4a3c',go2:'#6b3338',go3:'#b0654a'};
const ab=(a,b,i)=>lerp(a,b,rand(i));
// ===== NGƯỜI. Mỗi vai một mái tóc, một màu áo
const K=[{da:'#eda57b',toc:'#2d1b52',kt:'bob',ao:'#ff7a68',qu:'#38408f'},{da:'#b9714f',toc:'#22143f',kt:'xoan',ao:'#f2ae33',qu:'#2d3a75'},{da:'#f5c09a',toc:'#efe8f5',kt:'hoi',ao:'#5b937e',qu:'#4a3d6b'},{da:'#8d5342',toc:'#1e1236',kt:'afro',ao:'#7f6ff5',qu:'#23356e'},{da:'#dc9d70',toc:'#2fb8ab',kt:'khan',ao:'#1f7088',qu:'#1c4766'},{da:'#e7aa86',toc:'#d5c9e2',kt:'bui',ao:'#b8456f',qu:'#5a2d5c'},{da:'#ca8762',toc:'#3a2142',kt:'mu',ao:'#4078cf',qu:'#2b2a5e'},{da:'#ffd2aa',toc:'#93404a',kt:'dai',ao:'#58b86c',qu:'#2f4f7a'}];
function dau(k,o={}){const c={...K[k],...(o.c||{})},{look=[0,0],mood=0,smile=.35,open=0,back=0,lid=0}=o,sh=o.shut??blink(T,k*2.3+1),x=look[0]*13,y=look[1]*9,d2=dark(c.toc,.28),l2=lite(c.toc,.16),kt=c.kt,da2=dark(c.da,.13);
  if(kt==='bob')path('M-104-130C-114-264 114-264 104-130C110-74 104-36 94-14Q60-2 40-10H-40Q-60-2-94-14C-104-36-110-74-104-130Z',back?c.toc:d2);
  if(kt==='dai')path('M-104-130C-114-264 114-264 104-130C114-40 124 40 104 96Q60 112 30 92H-30Q-60 112-104 96C-124 40-114-40-104-130Z',back?c.toc:d2);
  if(kt==='afro'){for(let i=0;i<9;i++){const a=PI*.98+i*(PI*1.04)/8;dot(cos(a)*88,-140+sin(a)*88,52,d2)}dot(0,-160,112,c.toc)}
  if(kt==='bui'){dot(0,-258,42,c.toc);ring(0,-236,26,d2,6,.3,2.8)}
  if(kt==='khan')path('M-108-120C-116-262 116-262 108-120C112-60 124-6 96 24Q0 54-96 24C-124-6-112-60-108-120Z',c.toc);
  if(back){if(kt!=='dai'&&kt!=='khan')box(-26,-36,52,44,da2,14);if(kt!=='khan'){dot(-88,-118,19,c.da);dot(88,-118,19,c.da)}
    if(kt==='hoi'){path('M-86-140C-92-236 92-236 86-140C88-70 50-20 0-20C-50-20-88-70-86-140Z',c.da);path('M-90-128C-80-104 80-104 90-128C92-70 60-22 0-18C-60-22-92-70-90-128Z',c.toc)}
    else if(kt==='khan')path('M-60-190Q0-120 74-196Q104-60 40 34Q-60-60-60-190',alpha(d2,.55));
    else{path('M-96-126C-104-250 104-250 96-126C98-66 60-16 0-14C-60-16-98-66-96-126Z',c.toc);path('M20-218C78-200 98-160 96-126C98-66 70-26 30-17C70-80 66-160 20-218Z',alpha(d2,.7));if(kt==='xoan')for(let i=0;i<11;i++){const a=PI*.86+i*PI*1.28/10;dot(cos(a)*90,-124+sin(a)*96,28,i%3?c.toc:l2)}if(kt==='mu'){path('M-98-128C-106-262 106-262 98-128Q0-108-98-128Z','#ff8d3d');box(-100,-146,200,34,'#ffb35c',14)}curve(-50,-206,-20,-226,16,-220,l2,8)}
    return}
  if(kt!=='khan'){dot(-86,-116,19,da2);dot(86,-116,19,da2);dot(86,-116,9,dark(c.da,.3))}
  path('M-86-138C-90-232 90-232 86-138C88-64 52-14 0-14C-52-14-88-64-86-138Z',c.da);clip(()=>poly2([[34,-240],[100,-240],[100,0],[-20,0],[52,-60]]),()=>path('M-86-138C-90-232 90-232 86-138C88-64 52-14 0-14C-52-14-88-64-86-138Z',alpha(da2,.75)));
  if(kt==='mu'){path('M-86-104C-84-40-46-2 0-2C46-2 84-40 86-104C66-74 40-84 0-84C-40-84-66-74-86-104Z',c.toc)}
  if(kt==='bob'||kt==='dai'||kt==='bui'){path('M-90-116C-104-244 104-244 90-116C84-150 62-176 16-186C-16-160-70-152-90-116Z',c.toc);curve(-54,-190,-30,-212,6,-212,l2,8)}
  if(kt==='ngan'){path('M-89-122C-98-240 98-240 89-122C78-168 50-184 0-184C-50-184-78-168-89-122Z',c.toc);curve(-50,-198,-24,-214,10,-212,l2,7)}
  if(kt==='xoan')for(let i=0;i<12;i++){const a=PI*.98+i*PI*1.04/11;dot(cos(a)*82,-148+sin(a)*74,30+4*(i%2),i%4===1?l2:c.toc)}
  if(kt==='afro'){path('M-86-128C-88-200 88-200 86-128C50-172-50-172-86-128Z',c.toc);ring(0,-140,112,'#ffc545',13,PI*1.03,PI*1.97);box(-122,-150,34,66,Q.hong,15);box(88,-150,34,66,Q.hong,15)}
  if(kt==='hoi'){for(const d of[-1,1]){dot(d*86,-140,24,c.toc);dot(d*90,-116,20,c.toc)}}
  if(kt==='khan'){g.beginPath();g.moveTo(-108,-120);g.bezierCurveTo(-116,-262,116,-262,108,-120);g.bezierCurveTo(112,-60,124,-6,96,24);g.quadraticCurveTo(0,54,-96,24);g.bezierCurveTo(-124,-6,-112,-60,-108,-120);g.moveTo(72,-112);g.ellipse(0,-112,72,88,0,0,TAU,true);fill(c.toc);curve(-74,-152,0,-232,74,-152,l2,9);path('M-60-34Q10 20 96-10Q90 40 0 42Q-90 40-104 6Q-90-20-60-34Z',d2)}
  if(kt==='mu'){path('M-94-150C-104-268 104-268 94-150Q0-172-94-150Z','#ff8d3d');box(-98,-170,196,34,'#ffb35c',14);dot(0,-250,20,'#ffd9a0')}
  const ey=-108+y;for(const d of[-1,1]){const X=d*33+x;if(sh>.75)curve(X-12,ey,X,ey+9,X+12,ey,Q.muc,6);else{oval(X,ey,9.5,13*(1-sh),Q.muc);if(sh<.3)dot(X-3,ey-5,3.6,'#ffffff');if(lid>0){box(X-13,ey-17,26,17*lid+3,kt==='mu'?da2:c.da);line(X-12,ey-13+15*lid,X+12,ey-13+15*lid,Q.muc,4)}}
    curve(X-15,ey-29+(mood>0?(d<0?7:-7)*mood:(d<0?-6:6)*-mood),X,ey-36,X+15,ey-29+(mood>0?(d<0?-7:7)*mood:(d<0?6:-6)*-mood),kt==='hoi'||kt==='bui'?'#a596b8':kt==='khan'?'#4a2d2c':d2,6)}
  curve(x*1.4-5,-90+y,x*1.5+7,-80+y,x*1.4-4,-76+y,dark(c.da,.3),5);oval(-56+x*.4,-74,14,8,'#ff5a6e55');oval(56+x*.4,-74,14,8,'#ff5a6e55');
  if(kt==='hoi')path(`M${x-34}-62Q${x}-86 ${x+34}-62Q${x+16}-54 ${x}-60Q${x-16}-54 ${x-34}-62Z`,c.toc);mouth(x,-50+y*.4,kt==='hoi'?22:28,{smile,open,c:'#4a1636',lw:5})}
// ng: gốc ở bàn chân. pose stand|walk|sit|san(ngồi bệt ôm gối). lh/rh = chỗ tay chạm, gốc ở hông
function ng(k,x,y,s=1,o={}){const c={...K[k],...(o.c||{})},{dir=1,pose='stand',sp=1.1,t=T,lean=0,back=0,hd=0,chan=1}=o,w=t*sp*TAU,wk=pose==='walk',hip=pose==='sit'?-112:pose==='san'?-36:-140-(wk?abs(sin(w))*7:0),th=2.2*sin(t*1.9+k),qd=dark(c.qu,.2),ad=dark(c.ao,.17);
  at(x,y,0,s*dir,s);if(o.bong!==0)softShadow(0,6,88,13,.35);
  const L=o.lh||(pose==='san'?[-6,-34]:[-64-(wk?22*sin(w):0),-2]),R=o.rh||(pose==='san'?[24,-36]:[64-(wk?-22*sin(w):0),-2]);
  if(chan)for(const d of[1,-1]){const q=wk?w+(d>0?PI:0):0,fx=pose==='sit'?d*24+34:pose==='san'?d*18+30:wk?34*cos(q):d*24,fy=wk?-max(0,sin(q))*24:0;if(pose==='sit'){line(d*20,hip+4,d*24+30,hip+8,d>0?qd:c.qu,40);line(d*24+32,hip+10,fx,-14,d>0?qd:c.qu,32)}else if(pose!=='san')limb(d*22,hip+6,fx,fy-12,68,68,-1,d>0?qd:c.qu,36);if(pose!=='san')path(`M${fx-18} ${fy}v-16q0-10 14-10h12q24 4 26 20 0 6-6 6z`,d>0?Q.muc:'#2a1a5c')}
  at(0,hip,lean);const tay=(sx,h,b,cc)=>{const p=limb(sx,-100,h[0],h[1],60,60,b,cc,30);dot(p[0],p[1],15,c.da);if(c.dh&&sx>0){glow(p[0],p[1],46,'#7fffd8',.8);dot(p[0]-3,p[1]-12,9,'#7fffd8')}return p};
  if(back){tay(-46,L,1,ad)}else tay(-46,L,1,ad);
  path('M-54 12C-66-52-64-112-30-132H30C64-112 66-52 54 12Q0 28-54 12Z',c.ao);path('M10-132H30C64-112 66-52 54 12Q38 18 20 20C44-30 44-92 10-132Z',ad);if(!back)path('M-26-133Q0-108 26-133L18-138H-18Z',dark(c.da,.12));curve(-52,2,0,18,52,2,alpha('#ffffff',.22),5);
  if(o.chan2||o.men){const m=o.men||Q.hong;path('M-78 34C-96-60-86-128-30-140L-12-120C-40-70-40-20-34 34Z',m);path('M78 34C96-60 86-128 30-140L12-120C40-70 40-20 34 34Z',dark(m,.18));if(back)path('M-78 34C-96-60-86-136 0-142C86-136 96-60 78 34Q0 56-78 34Z',m)}
  if(pose==='san'){for(const d of[1,-1]){const q=d>0?qd:c.qu;line(d*22,4,d*20+26,-58,q,40);line(d*20+26,-58,d*18+32,26,q,34);path(`M${d*18+14} 40v-16q0-10 14-10h12q24 4 26 20 0 6-6 6z`,Q.muc)}}
  box(-15,-146,30,26,dark(c.da,.2),10);if(c.vong&&!back)for(let i=0;i<9;i++){const q=i/8*PI;dot(cos(q)*27,-134+sin(q)*22,4.6,c.vong[i%c.vong.length])}at(0,-134+th,hd,.62);dau(k,{...o});done();
  const p=tay(46,R,-1,back?c.ao:c.ao);if(o.hold){save();g.translate(p[0],p[1]);o.hold();done()}done();done()}
// ngdau: người nhìn thẳng từ trên xuống (đầu + vai)
function ngdau(k,x,y,s=1,r=0,o={}){const c={...K[k],...(o.c||{})};at(x,y,r,s);softShadow(6,14,74,52,.3);if(o.tay!==0){for(const d of[-1,1]){const h=o['h'+(d<0?'l':'r')]||[d*50,-50];limb(d*50,0,h[0],h[1],44,44,d<0?1:-1,dark(c.ao,.15),24);dot(h[0],h[1],13,c.da)}}oval(0,2,72,38,c.ao);oval(0,10,66,26,dark(c.ao,.15));
  if(c.kt==='hoi'){dot(0,-6,38,c.toc);dot(0,-10,29,c.da)}else{dot(0,-6,c.kt==='afro'?50:40,c.kt==='mu'?'#ff8d3d':c.toc);if(c.kt==='bui')dot(0,12,18,lite(c.toc,.2));if(c.kt==='mu'){dot(0,-6,12,'#ffd9a0')}else if(c.kt==='xoan')for(let i=0;i<8;i++)dot(cos(i*.785)*34,-6+sin(i*.785)*34,13,i%3?c.toc:lite(c.toc,.14));else curve(-22,-22,0,-36,20,-24,lite(c.toc,.2),6);if(c.kt==='dai')path('M-38-4Q-44 44-20 58H20Q44 44 38-4Z',c.toc);if(c.kt==='afro')ring(0,-6,50,'#ffc545',7,PI,TAU)}done()}
// ===== LÁ THƯ, THUYỀN GIẤY, PHONG BÌ
function chuViet(x,y,w,p,seed=1,c='#5a4a8e',lw=6){if(p<=0)return[x,y];const n=floor(w/9),m=max(1,round(n*clamp(p)));let X=x,Y=y;g.beginPath();g.moveTo(x,y);for(let i=1;i<=m;i++){const gap=rand(seed*31+floor(i/6))>.93;X=x+i*w/n;Y=y+(gap?0:sin(i*1.9+seed)*7*(.45+rand(seed+i*3)));gap?g.moveTo(X,Y):g.lineTo(X,Y)}pen(c,lw);return[X,Y]}
function thuyen(x,y,s=1,r=0,o={}){const {c=Q.kem,den=1}=o;at(x,y,r,s);if(den)glow(60,-70,330,Q.den,.42*den);
  poly([[0,-150],[-88,-22],[88,-22]],dark(c,.12));poly([[0,-150],[0,-22],[88,-22]],dark(c,.24));poly([[0,-150],[0,-22],[-88,-22]],lite(c,.1));for(let i=0;i<4;i++)line(-16-i*12,-50+i*2-14*(3-i),-6,-50-14*(3-i)+4,'#8d7bb055',4);
  poly([[-166,-34],[-98,52],[98,52],[166,-34],[0,-8]],c);poly([[0,-8],[166,-34],[98,52],[0,52]],dark(c,.13));poly([[-166,-34],[-110,-40],[0,-8]],dark(c,.3));poly([[166,-34],[110,-40],[0,-8]],dark(c,.36));
  for(let i=0;i<3;i++)chuViet(-88+i*8,10+i*14,70-i*8,1,i+4,'#7a68a888',4);path('M34 52L60 4L80 1L56 52Z',Q.hong);done()}
const domThuyen=(x,y,s,r,o={})=>{at(x,y,r,s);dom(104,-92,.42,{fly:0,dir:-1,look:[.5,.2],glow:1,smile:.8,...o});done()};
function phongBi(x,y,s=1,r=0,o={}){const {mo=0,c='#ffe3ec',sap=1}=o;at(x,y,r,s);box(-150+8,-96+12,300,192,'#0a0a3044',12);box(-150,-96,300,192,c,12);path('M-150 88L-12-10H12L150 88Q148 96 138 96H-138Q-148 96-150 88Z',dark(c,.07));path('M-150-84L-10 14Q0 20 10 14L150-84V-60L14 30Q0 38-14 30L-150-60Z','#c23a6e22');
  const k=1-2*mo;at(0,-96,0,1,k);path('M-146 0H146L12 116Q0 126-12 116Z',k>0?lite(c,.35):dark(c,.12));path('M-146 0H146L12 116Q0 126-12 116Z','#c23a6e55',4);done();if(sap){at(0,12-96*2*0,0,1);dot(3,5,40,'#7a1d4855');blob(0,0,38,Q.hong3,{amp:.07,seed:3,t:0});dot(0,0,27,Q.hong);box(-12,-14,24,28,'#ffd9e2',4);line(0,-14,0,14,Q.hong,4);line(-12,0,12,0,Q.hong,4);done()}done()}
// ===== QUẢ CHUÔNG: nỗi cô đơn, nhỏ, hồng, có trách nhiệm. rung = độ mạnh 0..1
function chuong(x,y,s=1,o={}){const {t=T,rung=0,look=[0,0],mood=.4,smile=.2,open=0,lid=0,met=0,chan=1,c=mix(Q.hong,'#a77aa0',met)}=o,a=rung*.3*sin(t*38),cd=dark(c,.25),l=lite(c,.35);
  at(x,y,0,s);if(chan){softShadow(0,8,96,16,.4);for(const d of[-1,1]){line(d*34,-50,d*36,-10,cd,16);path(`M${d*36-18} 6v-12q2-12 18-12t20 14v10z`,Q.muc)}}
  if(rung>0)for(let i=0;i<3;i++){const u=frac(t*1.5+i/3);save();fade((1-u)*rung*.9);for(const d of[-1,1])ring(0,-140,150+u*150,lite(c,.5),9,d>0?-.5:PI-.5,d>0?.5:PI+.5);done()}
  at(0,-226,a);ring(0,-12,22,Q.den,11);dot(0,-32,7,'#fff3c0');const cl=-a*2.4;at(0,150,cl);line(0,-20,0,34,'#7a2a55',10);dot(0,40,20,Q.den);dot(-6,34,6,'#fff3c0');done();
  path('M-26 4Q0-10 26 4C78 20 76 96 92 142Q110 160 116 178Q0 206-116 178Q-110 160-92 142C-76 96-78 20-26 4Z',c);path('M26 4C78 20 76 96 92 142Q110 160 116 178Q70 192 26 193C62 120 58 40 12-1Z',cd);path('M-52 34Q-66 70-72 116',l,11);curve(-94,142,0,168,94,142,Q.den,12);curve(-94,142,-40,158,0,155,'#fff3c0',5);
  const lx=look[0]*12,ly=look[1]*8,sh=o.shut??blink(t,3);for(const d of[-1,1]){const X=d*30+lx,Y=72+ly;if(met>.2)oval(X,Y+14,20,10,alpha('#5a2a66',met*.7));dot(X,Y,19,'#ffffff');if(sh>.7){dot(X,Y,20,c);curve(X-14,Y,X,Y+9,X+14,Y,Q.muc,6)}else{dot(X+look[0]*6,Y+look[1]*6,11,Q.muc);dot(X+look[0]*6-4,Y+look[1]*6-4,4,'#fff');if(lid>0)clip(()=>g.arc(X,Y,20,0,TAU),()=>box(X-22,Y-22,44,44*lid,cd))}
    line(X-15,Y-30-(d<0?-7:7)*mood,X+15,Y-30+(d<0?-7:7)*mood,'#7a1d48',7)}
  oval(-54+lx*.5,100,12,7,'#ffffff44');oval(54+lx*.5,100,12,7,'#ffffff33');mouth(lx,112+ly,26,{smile,open,c:'#6a1844',lw:6});if(o.non)o.non();done();
  const L=o.lh||[-128,-70+6*sin(t*2)],R=o.rh||[128,-70+6*sin(t*2+1)];for(const [d,h] of[[-1,L],[1,R]]){const p=limb(d*74,-128,h[0],h[1],46,46,d<0?1:-1,cd,15);dot(p[0],p[1],14,l)}if(o.cam)o.cam(R);done()}
// ===== LỬA TRẠI, CÂY KEO, SƯ TỬ
function lua(x,y,s=1,o={}){const {m=1}=o;at(x,y,0,s);glow(0,-60,520*m,Q.cam,.5);for(let i=0;i<5;i++)oval(-92+i*46,14+4*(i%2),30,17,i%2?'#4a3560':'#3a2850');at(0,0,.35);box(-86,-12,172,24,'#5a2c34',10);done();at(0,0,-.35);box(-86,-12,172,24,'#7a3f3c',10);done();flame(0,-4,1.25*m,{seed:s*9});flame(-38,2,.7*m,{seed:3});flame(40,2,.62*m,{seed:6});for(let i=0;i<9;i++){const u=frac(T*.42+rand(i));save();fade((1-u));dot(60*sin(i*2+T+u*3),-90-u*330,4.5*(1-u*.5),'#ffd36b');done()}done()}
function keo(x,y,s=1,o={}){const {c='#1f6a62',tr='#3a2348',sway=1}=o;at(x,y,.008*sin(T*.8+x)*sway,s);path('M-20 0C-10-90-16-150-70-250L-52-256C-14-190-2-160 4-120C14-190 60-220 96-290L112-280C70-200 28-150 24 0Z',tr);path('M10-120C40-190 60-230 60-300L74-300C76-220 50-170 22-100Z',tr);
  for(const [X,Y,a,b,q] of[[-90,-270,150,34,1],[110,-300,170,38,1],[20,-345,220,44,0],[-60,-318,150,34,0]]){oval(X,Y+12,a,b,dark(c,.35));oval(X,Y,a,b,q?dark(c,.14):c);for(let i=0;i<5;i++)oval(X-a*.6+i*a*.3,Y-b*.55,a*.24,b*.5,q?c:lite(c,.12))}done()}
function suTu(x,y,s=1,o={}){       // nhìn từ sau vai trái, mặt quay nghiêng về phía lửa
  const {look=[.6,0],sang=0,mieng=0,lui=0}=o,c='#c97b3f',b='#7a3560';at(x-lui*60,y,0,s*(1-lui*.04),s);path('M-560 320C-520 40-330-60-150-30C-40-10 60 120 80 320Z',mix('#7c4460',c,.35));
  for(let i=0;i<17;i++){const a=i/17*TAU;dot(cos(a)*168,-70+sin(a)*158,72+8*sin(T*1.6+i*2),i%2?b:'#8f3f5e')}for(const d of[-1,1]){dot(d*108,-196,42,c);dot(d*108,-190,24,'#6b2c50')}
  path('M-122-90C-126-220 126-220 122-90C118 10 70 72 0 74C-70 72-118 10-122-90Z',c);path('M20-186C126-190 128-110 122-90C118 10 70 72 10 74C60 0 70-110 20-186Z',mix(c,Q.den,.25+.6*sang));path('M-40-60Q0-84 40-60L30 0Q0 14-30 0Z','#e8a860');path('M-26-6H26L0 20Z','#4a1a3c');
  if(mieng>.05){path(`M-34 34Q0 22 34 34Q30 ${40+70*mieng} 0 ${44+74*mieng}Q-30 ${40+70*mieng}-34 34Z`,'#5a1230');for(const d of[-1,1])poly([[d*24-6,35],[d*24+6,35],[d*22,35+22*mieng]],'#fff3dc');oval(0,40+52*mieng,17,14*mieng,'#ff7d8a')}else{curve(0,20,-6,42,-32,38,'#4a1a3c',6);curve(0,20,6,42,32,38,'#4a1a3c',6)}
  for(const d of[-1,1]){const X=d*52,Y=-88;if(mieng>.5)curve(X-18,Y,X,Y+12,X+18,Y,'#4a1a3c',7);else{oval(X,Y,20,17*(1-.95*blink(T,2)),'#ffe07a');dot(X+look[0]*8,Y+look[1]*6,8.5*(1-blink(T,2)),'#2a0f30')}line(X-24,Y-26+(d<0?-6:6),X+24,Y-26+(d<0?6:-6),'#7a3a3c',8);for(let i=0;i<3;i++)line(d*40,10+i*9,d*130,0+i*18,'#ffffff55',3)}done()}

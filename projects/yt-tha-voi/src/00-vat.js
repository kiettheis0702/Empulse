// VẬT VÀ NHÂN VẬT RIÊNG: kiến, voi, chuột, Tí, máy đổi cỡ, giọt nước, khối đường, sổ, gọng vó, phòng.
const VANG='#ffcf3a',CAM='#ff9a2e',NGOC='#16b8a2',NGOCD='#0a6470',HONG='#ff4f86',HONGD='#b3175f',MUC='#24104f',KEM='#fff3d6';
const ve=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};      // path động, không lưu đệm
// ---- tô khối có mảng tối dưới phải và viền sáng trên trái ----
const el2=(x,y,a,b,r=0)=>{const p=new Path2D();p.ellipse(x,y,a,b,r,0,TAU);return p},rr2=(x,y,w,h,r)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p};
const pt2=pts=>{const p=new Path2D();pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p};
function khoiTo(p,c,d=14,o={}){const q=typeof p==='string'?new Path2D(p):p,{sh=dark(c,.27),rim=.38,rw=6,inner}=o;g.save();g.clip(q);g.fillStyle=sh;g.fillRect(-3000,-3000,6000,6000);g.save();g.translate(-d*.6,-d);g.fillStyle=c;g.fill(q);g.restore();if(inner)inner();
  if(rim){g.save();g.translate(3,4);g.strokeStyle=lite(c,rim);g.lineWidth=rw;g.globalAlpha*=.75;g.stroke(q);g.restore()}g.restore()}
function ong(p0,p1,p2,p3,w0,w1,c,o={}){const n=22,L=[],R=[],mid=[];for(let i=0;i<=n;i++){const k=i/n,q=1-k,f=j=>q*q*q*p0[j]+3*q*q*k*p1[j]+3*q*k*k*p2[j]+k*k*k*p3[j],d=j=>3*q*q*(p1[j]-p0[j])+6*q*k*(p2[j]-p1[j])+3*k*k*(p3[j]-p2[j]);
    const X=f(0),Y=f(1),a=atan2(d(1),d(0)),w=lerp(w0,w1,k)/2;L.push([X+cos(a-PI/2)*w,Y+sin(a-PI/2)*w]);R.unshift([X+cos(a+PI/2)*w,Y+sin(a+PI/2)*w]);mid.push([X,Y,a,w])}
  khoiTo(pt2([...L,...R]),c,o.d??9);const e=mid[n];oval(e[0],e[1],e[3]*.42,e[3],dark(c,.18),e[2]);if(o.nhan)for(let i=3;i<n-1;i+=2){const m=mid[i];curve(m[0]+cos(m[2]-PI/2)*m[3]*.8,m[1]+sin(m[2]-PI/2)*m[3]*.8,m[0]+cos(m[2])*7,m[1]+sin(m[2])*7,m[0]+cos(m[2]+PI/2)*m[3]*.75,m[1]+sin(m[2]+PI/2)*m[3]*.75,alpha(dark(c,.35),.55),4)}return e}
function matXoay(x,y,r){dot(x,y,r,'#fff');g.beginPath();for(let i=0;i<34;i++){const a=i*.42+T*5,q=r*.85*i/34;i?g.lineTo(x+cos(a)*q,y+sin(a)*q):g.moveTo(x,y)}pen(MUC,r*.16)}
function van(x,y,r=0,c='#ffd23f'){at(x,y,r);box(-9,-26,18,28,dark(c,.25),4);box(-15,-36,30,14,c,5);done()}        // van bơm hơi của hình nộm
function mieng(x,y,r=0,c='#ffd23f',s=1){at(x,y,r,s);box(-26,-22,52,44,c,8);for(let i=-1;i<=1;i++){line(-34,i*13,-20,i*13,MUC,4);line(20,i*13,34,i*13,MUC,4)}done()}
// ---- KIẾN. Gốc = mặt đất dưới ngực, nhìn sang phải, dài khoảng 470. flat 0..1 = xẹp ----
function kien(x,y,s=1,o={}){const {dir=1,flat:f=0,walk=0,t=T,look=[.4,0],mood=0,smile=.6,open=0,c='#ea4438',load,arms,nom=0,hd=0,dizzy,shut,bob=1,rot=0,shadow=1,swim=0}=o,D=dark(c,.34),D2=dark(c,.5);
  at(x,y,rot,s*dir,s);if(shadow)softShadow(-10,4,250*(1+.3*f),26,.34*shadow);const up=bob*(walk?5*sin(t*walk*TAU*2):3*sin(t*2.3))*(1-f),hy=-104+f*82-up;
  const chan=(i,far)=>{const hx=[-34,8,48][i]+(far?10:0),ph=t*(walk||1)*TAU+(i%2?PI:0)+(far?PI:0),fx0=[-165,-6-120*f,150][i]+(far?26:0);let fx=fx0*(1+.62*f)+(walk?34*cos(ph):0),fy=(far?-16:0)+(walk?min(0,sin(ph))*34:0);
    if(swim){fx=fx0*.92+20*sin(t*9+i*2+far);fy=-20+18*cos(t*8+i*1.7+far*2)}
    if(arms&&i===2){[fx,fy]=arms[far?1:0]}const left=fx<hx-10,b=limbKien(hx,hy+4,fx,fy,102,128,(arms&&i===2)?1:left?1:-1,far?D2:D,far?19:22);dot(b[0],b[1],far?10:12,far?D2:D)};
  for(let i=0;i<3;i++)chan(i,1);
  at(0,-45+f*42-up,0,1+.2*f,1-.5*f);g.translate(0,45);
  khoiTo(el2(-158,-128,118,86,.16),c,20,{inner(){for(let i=0;i<3;i++){g.save();fade(.34);g.beginPath();g.ellipse(-120+i*-46,-124-i*4,30,120,.16,-1.3,1.3);pen(D,15);g.restore()}}});
  oval(-205,-168,34,16,'#ffffff66',-.45);khoiTo(el2(-52,-112,25,32,.1),D,8);khoiTo(el2(10,-126,76,50,-.1),c,14);oval(-14,-150,24,9,'#ffffff55',-.2);
  if(nom){van(-262,-150,-1.2);mieng(-150,-96,.2);g.setLineDash([12,12]);g.beginPath();g.ellipse(-158,-128,70,80,.16,-2.6,-.4);pen(alpha(D2,.7),4);g.setLineDash([])}
  // đầu
  at(78,-142,hd+.05*sin(t*2.1)*(1-f));g.translate(-78,142);const rau=(b,k)=>{const w=8*sin(t*3+k*2)*(1-f),d=f*70;g.beginPath();g.moveTo(b,-216);g.lineTo(b+30+k*10,-288+d+w);g.quadraticCurveTo(b+70+k*20,-300+d*1.5+w,b+108+k*26,-258+d*1.6+w*1.6);pen(k?D:D2,11);dot(b+108+k*26,-258+d*1.6+w*1.6,11,k?c:D)};rau(100,0);
  const ngam=.12*sin(t*5)*(load?0:1)+(open?.25*open:0);for(const k of[0,1]){at(196,-140,(k?1:-1)*(.12+ngam));path(k?'M-14 0C24-4 52 14 46 46C34 30 14 26-14 18Z':'M-14 0C24-34 60-22 62 8C44-6 18 0-14 12Z',k?D:D2);done()}
  khoiTo('M58-160C54-222 104-240 146-232C200-222 226-184 212-142C200-108 150-92 108-102C78-110 60-130 58-160Z',c,16);oval(100,-204,24,11,'#ffffff66',-.5);oval(196,-140,13,8,'#ffb08a88');rau(130,1);
  if(dizzy){matXoay(124,-172,25);matXoay(180,-174,22)}else eyes(152,-172,25,{gap:2.2,look,mood,shut:shut??blink(t,3),bc:MUC});mouth(156,-126,38,{smile,open});done();done();
  for(let i=0;i<3;i++)chan(i,0);if(load){g.save();g.translate(0,-up);load();g.restore()}done()}
function limbKien(x,y,u,v,A,B,bend,c,w){const d0=hypot(u-x,v-y);if(d0>A+B-2){const k=d0/(A+B-4);A*=k;B*=k}return limb(x,y,u,v,A,B,bend,c,w)}
// ---- VOI. Gốc = mặt đất giữa thân, cao khoảng 440, dài khoảng 620. tai 0..1 = dang tai ----
function voi(x,y,s=1,o={}){const {dir=1,t=T,walk=0,look=[.4,.1],mood=0,smile=.8,open=0,c='#2cc0ae',tai=0,voi:vt,legs,nom=1,rot=0,shut,shadow=1,sq=0,hd=0,flap=1,tail=1,lanh=0}=o,C=mix(c,'#7fb4ff',lanh),D=dark(C,.22),E='#ff8db1';
  at(x,y,rot,s*dir*(1+sq*.5),s*(1-sq));if(shadow)softShadow(20,4,330,32,.34*shadow);
  const chan=(hx,i,far)=>{const ph=t*walk*TAU+[0,PI,PI,0][i],a=legs?legs[i]:walk?.24*cos(ph):0,lift=walk?min(0,sin(ph))*22:0,k=far?D:C;at(hx,-190,a);khoiTo(`M-40-10L-39 ${168+lift}Q-50 ${190+lift}-34 ${190+lift}H40Q54 ${190+lift} 42 ${166+lift}L40-10Z`,k,10);for(let q=0;q<3;q++){g.beginPath();g.ellipse(-16+q*23,188+lift,9,11,0,PI,TAU);fill(far?'#cfd6b8':'#fff0c2')}for(let q=0;q<2;q++)curve(-26,120+q*18+lift,0,128+q*18+lift,26,120+q*18+lift,alpha(dark(k,.35),.4),4);done()};
  const wt=.3*sin(t*3.1)*tail;at(-222,-300,wt);curve(0,0,-46,40,-40,112,D,15);path('M-54 100Q-40 170-22 104Z',MUC);done();
  chan(-88,0,1);chan(92,1,1);
  const fl=flap*.12*sin(t*3.3),taiVe=(ax,ay,near)=>{at(ax,ay,near?lerp(.06,.5,tai)+fl*.5:lerp(-.2,-.75,tai)-fl*.5,(near?1:-.82)*(lerp(.92,1.2,tai)+fl),near?lerp(1,1.1,tai):lerp(.9,1,tai));const e='M8-20C-40-92-150-104-186-22C-214 56-176 160-96 188C-44 204 6 150 14 80Z';khoiTo(e,near?C:D,12);path('M-6 0C-48-58-132-66-156-6C-176 54-146 132-92 152C-52 164-12 120-6 66Z',near?E:dark(E,.22));g.save();fade(.35);curve(-10,30,-80,0,-140,20,HONGD,6);curve(-10,40,-80,50,-134,86,HONGD,6);curve(-14,56,-60,90,-96,130,HONGD,5);g.restore();done()};
  khoiTo('M-226-170C-262-330-168-432-10-430C100-430 176-376 186-280C192-206 172-140 128-126L-190-124C-212-130-222-150-226-170Z',C,24,{inner(){g.save();fade(.3);oval(-30,-120,170,56,lite(C,.5));g.restore()}});
  g.save();fade(.45);for(let i=0;i<4;i++)curve(-190+i*30,-240-i*24,-176+i*30,-226-i*24,-160+i*30,-238-i*24,D,5);g.restore();oval(-120,-376,62,18,'#ffffff44',-.35);
  if(nom){van(-150,-388,-.45);mieng(-96,-236,-.2,'#ffcf3a',1.2);g.setLineDash([14,14]);curve(-30,-424,30,-280,-16,-128,alpha(D,.9),5);g.setLineDash([])}
  chan(-150,2,0);chan(44,3,0);
  at(150,-330,hd+.025*sin(t*1.9));g.translate(-150,330);taiVe(250,-392,0);
  const V=vt||[332+10*sin(t*1.7),-74+8*sin(t*2.3)],V1=o.voi1||[352,-250],V2=o.voi2||[300,-120];
  khoiTo('M104-330C100-428 178-474 250-456C318-440 342-384 332-322C324-262 286-224 226-222C160-220 108-256 104-330Z',C,20);oval(196,-432,40,16,'#ffffff55',-.25);
  g.save();mouth(222,-256,56,{smile,open,c:MUC});g.restore();
  path('M252-262C262-226 300-212 332-222C308-232 296-248 292-274Z','#fff6dc');path('M262-240C280-218 306-214 332-222C308-226 288-236 276-256Z','#e8d3a6');
  ong([292,-330],V1,V2,V,86,40,C,{nhan:1,d:10});if(o.cam){g.save();g.translate(V[0],V[1]);o.cam();g.restore()}
  oval(190,-300,20,12,'#ff7da399');eyes(238,-352,22,{gap:2.6,look,mood,shut:shut??blink(t,5),bc:MUC});taiVe(156,-372,1);done();done()}
// ---- CHUỘT. Gốc = mặt đất, dài khoảng 300 (chưa kể đuôi), cao khoảng 240 ----
function chuot(x,y,s=1,o={}){const {dir=1,t=T,walk=0,look=[.4,0],mood=0,smile=.7,open=0,c='#c77b4f',rh,lh,shut,nom=0,hot=0,shadow=1,rot=0,fat=0,tail=1}=o,C=mix(c,'#ff3b2f',hot*.7),D=dark(C,.24),E='#ff9db8';
  at(x,y,rot,s*dir,s);if(shadow)softShadow(0,3,170,18,.32);const w=12*sin(t*2.7)*tail;g.beginPath();g.moveTo(-130,-34);g.bezierCurveTo(-210,-10+w,-230,-90,-290,-70-w);pen(dark(E,.15),13);
  const ch=(fx,i,far)=>{const ph=t*walk*TAU+i*PI*.9;oval(fx+(walk?26*cos(ph):0),-10+(walk?min(0,sin(ph))*20:0),32,13,far?dark(E,.3):E)};ch(-70,0,1);ch(62,1,1);
  khoiTo(el2(104,-206,40,46,.3),D,8);oval(108,-202,25,30,dark(E,.18),.3);
  khoiTo(`M-146-60C-150-${150+60*fat}-70-${206+70*fat} 10-${190+60*fat}C60-226 150-206 186-140C206-112 214-96 206-88C196-74 150-66 130-58C110-10 60-4 0-4H-90C-126-4-146-24-146-60Z`,C,18,{inner(){g.save();fade(.85);path('M-90 8C-60-60 60-70 110-50L120 20Z','#ffe7cc');g.restore()}});oval(-60,-160,36,13,'#ffffff55',-.4);
  khoiTo(el2(58,-212,48,54,-.15),C,10);oval(60,-206,31,37,E,-.15);dot(208,-100,15,HONG);dot(204,-105,5,'#fff');for(let i=-1;i<=1;i++)curve(176,-92+i*8,210,-92+i*20,238,-96+i*30,alpha(MUC,.7),4);
  eyes(142,-134,17,{gap:2.7,look,mood,shut:shut??blink(t,8),bc:MUC});oval(122,-104,13,8,'#ff6f8f77');mouth(166,-88,28,{smile,open});if(open<.1){box(166,-84,12,13,'#fff',3)}
  if(nom){van(-104,-172,-.5);mieng(-30,-120,.12)}ch(-46,1,0);ch(86,0,0);
  for(const [h,k]of[[lh,D],[rh,C]])if(h){limb(74,-62,h[0],h[1],62,62,-1,k,20);dot(h[0],h[1],12,E)}done()}
// ---- TÍ: bạn tình nguyện. Gốc = mặt đất giữa hai chân, cao khoảng 440 ----
function ti(x,y,s=1,o={}){const {dir=1,t=T,walk=0,look=[.3,0],mood=0,smile=.7,open=0,lh,rh,lf,rf,rot=0,shadow=1,shut,hair=0,ao='#ff5f3c',lean=0,squash=0,dep=1,khan=0,ma=0}=o,SK='#ffbd8a',SD='#e58f63',TO='#2b1245';
  at(x,y,rot,s*dir*(1+squash*.4),s*(1-squash));if(shadow)softShadow(0,4,110,18,.34);const w=t*walk*TAU,up=walk?abs(sin(w))*9:3*sin(t*2.2),hy=-124-up;
  const ch=(d,F)=>{const q=w+(d>0?PI:0),fx=F?F[0]:walk?44*cos(q):d*30,fy=F?F[1]:walk?min(0,sin(q))*30-12:-12;limb(d*24,hy,fx,fy,60,60,F&&F[2]?F[2]:-1,d>0?SK:SD,30);at(fx,fy,F?F[3]||0:0);if(dep){box(-22,4,60,12,d>0?HONG:HONGD,6)}path('M-18-14H14Q36-10 38 2Q38 8 30 8H-18Q-24-2-18-14Z',d>0?SK:SD);if(dep)curve(2,6,14,-16,26,4,d>0?'#ffd23f':'#d99a1e',7);done()};
  ch(-1,lf);ch(1,rf);
  at(0,hy,lean);khoiTo('M-56-6L-60 44Q-58 54-44 54H-8L0 26L8 54H46Q60 54 60 44L56-6Z','#1b8f9c',8);
  const L=lh||[-92+(walk?34*sin(w):4*sin(t*2)),-14],R=rh||[92-(walk?34*sin(w):4*sin(t*2)),-14];
  const Lq=limb(-48,-106,L[0],L[1],58,58,1,SD,24);dot(Lq[0],Lq[1],16,SD);
  khoiTo('M-58 6C-66-70-60-130 0-132C60-130 66-70 58 6Q0 20-58 6Z',ao,12,{inner(){for(let i=0;i<3;i++)box(-80,-92+i*34,160,13,'#ffe9c4')}});box(-18,-150,36,34,SD,12);
  // đầu
  at(0,-150,.03*sin(t*1.8));const hh=(b,k)=>{const q=hair*40;ve(`M${b}-150Q${b-10+k*20-q*.4}-${206+q} ${b+20+k*26}-${212+q}Q${b+16+k*8}-190 ${b+26}-150Z`,TO)};
  khoiTo(el2(0,-88,102,96),TO,8,{rim:.15});khoiTo('M-86-84C-88-150 88-150 88-84C90-20 52 8 0 8C-52 8-88-20-86-84Z',SK,12);dot(-90,-66,17,SD);dot(92,-66,17,SK);
  path('M-94-92C-96-176-20-194 24-190C84-186 104-140 96-88C84-108 78-122 70-134C40-112-10-112-34-134C-52-122-74-112-94-92Z',TO);hh(-26,0);hh(0,1);curve(-50,-160,-20,-178,16,-176,'#5b3a86',7);
  oval(-54+ma*4,-34,20*(1+ma*.25),12*(1+ma*.6),'#ff6f6f88');oval(56-ma*4,-34,20*(1+ma*.25),12*(1+ma*.6),'#ff6f6f88');
  eyes(2,-66,19,{gap:3.5,look,mood,shut:shut??blink(t,2),bc:TO});mouth(2,-24,46,{smile,open});dot(2+look[0]*3,-44,6,SD);done();
  if(khan){path('M-64-132Q0-104 64-132L66-104Q0-76-66-104Z','#fff');path('M40-116L74-120L84-14L44-10Z','#fff');box(48,-46,34,9,HONG);box(47,-32,35,9,HONG)}
  const Rq=limb(48,-106,R[0],R[1],58,58,o.khuyu||-1,SK,24);dot(Rq[0],Rq[1],16,SK);if(o.cam){g.save();g.translate(Rq[0],Rq[1]);o.cam();g.restore()}done();done()}
// ---- KHỐI vuông nhìn chéo: (x,y) = tâm đáy, a = cạnh trên màn hình ----
function khoi(x,y,a,o={}){const {n=1,c='#ffffff',t1=lite(c,.2),l=dark(c,.1),r=dark(c,.26),grid=alpha(dark(c,.45),.45),face=0,hat=1,rot=0,k=[1,1,1],gw=max(2,a*.012)}=o,ux=a*.866,uy=a*.5;at(x,y,rot);
  const top=[[0,-a-uy*2],[ux,-a-uy],[0,-a],[-ux,-a-uy]],L=[[-ux,-uy],[0,0],[0,-a],[-ux,-a-uy]],R=[[ux,-uy],[0,0],[0,-a],[ux,-a-uy]];
  poly(L,l);poly(R,r);poly(top,t1);if(hat)for(let i=0;i<26;i++){const u=rand(i+3)*.9+.05,v=rand(i*3+1)*.9+.05,f=i%3,q=a*.02*(1+rand(i));if(f===0)dot((u-v)*ux,-a-uy*2+(u+v)*uy,q,'#ffffff');else dot((f===1?-1:1)*u*ux,-u*uy-v*a,q,f===1?lite(l,.7):lite(r,.45))}
  g.save();for(let i=1;i<n;i++){const u=i/n;line(-ux*u,-uy*u,-ux*u,-uy*u-a,grid,gw);line(-ux,-uy-a*u,0,-a*u,grid,gw);line(ux*u,-uy*u,ux*u,-uy*u-a,grid,gw);line(ux,-uy-a*u,0,-a*u,grid,gw);line(-ux*u,-a-uy*u,ux-ux*u,-a-uy-uy*u,grid,gw);line(ux*u,-a-uy*u,-ux+ux*u,-a-uy-uy*u,grid,gw)}g.restore();
  line(0,0,0,-a,lite(c,.6),max(2,a*.02));line(0,-a,-ux,-a-uy,lite(c,.6),max(2,a*.02));line(0,-a,ux,-a-uy,lite(c,.6),max(2,a*.02));
  if(face){g.save();g.transform(.866,.5,0,1,0,0);const q=a/200;at(-100*q,-104*q,0,q);eyes(0,-6,20,{gap:3,look:o.look||[.3,.2],mood:o.mood||0});mouth(0,38,40,{smile:o.smile??.8,open:o.open||0});done();g.restore()}done()}
// ---- XE TẢI, NHÀ ỐNG ----
function xeTai(x,y,s=1,o={}){const {rot=0,c=HONG,bl=0,t=T,eyeL=[0,0],shadow=1,mood=0}=o;at(x,y,rot,s);if(shadow)softShadow(0,4,330,24,.32);khoiTo(rr2(-300,-230,380,190,14),'#fff0cf',14);for(let i=0;i<6;i++)box(-280+i*60,-214,12,158,'#f3cf8e',4);box(-300,-148,380,26,c);khoiTo('M92-40V-190Q92-204 108-204H190Q210-204 222-186L262-126Q290-120 292-100V-40Z',c,12);path('M118-184H184Q196-184 202-174L228-130H118Z','#bff3ff');path('M118-184H150L128-130H118Z','#ffffff88');
  eyes(170,-152,13,{gap:2.6,look:eyeL,mood,bc:MUC});box(-306,-48,600,20,MUC,8);for(const X of[-210,-120,190]){dot(X,-32,38,MUC);dot(X,-32,18,'#ffd23f');dot(X,-32,7,MUC)}box(272,-88,24,22,bl?'#fff7a8':'#ffb52e',6);if(bl)glow(292,-78,110,'#ffe97a',.8*bl);done()}
function nhaOng(x,y,s=1,o={}){const {rot=0,c='#ffd86b',shadow=1}=o;at(x,y,rot,s);if(shadow)softShadow(0,4,170,20,.3);khoiTo(rr2(-130,-470,260,470,6),c,16);box(-150,-490,300,30,HONG,8);poly([[-120,-490],[0,-560],[120,-490]],HONG);poly([[0,-560],[120,-490],[20,-490]],dark(HONG,.2));for(let f=0;f<3;f++){const Y=-440+f*142;if(f<2){box(-90,Y,180,90,'#7a2b57',8);box(-82,Y+8,78,74,'#9ff0ff',4);box(4,Y+8,78,74,'#7fdcf2',4);box(-110,Y+92,220,14,'#fff',4);for(let i=0;i<9;i++)box(-104+i*25,Y+70,6,24,'#fff');dot(-70,Y+72,20,'#2fbf71');dot(70,Y+74,17,'#2fbf71')}else{box(-92,Y+6,184,150,'#16707d',6);for(let i=0;i<7;i++)line(-86+i*28,Y+12,-86+i*28,Y+152,'#0d4f5c',5);box(-120,Y-22,240,26,'#ff9a2e',6)}}done()}
// ---- MÁY ĐỔI CỠ. Gốc = tâm mặt bệ. can -1..1 (nhỏ..to). hx,hy = vị trí đầu phóng so với gốc ----
function may(x,y,s=1,o={}){const {can=0,t=T,hx=0,hy=-560,look=[0,.6],beam=0,bc='#fff4a3',shut,mood=0,smile=.6,open=0,part='all',tag:nh=1,tay=0,noi=''}=o,J='#13a893',V='#ffcf3a';at(x,y,0,s);
  if(part!=='front'){softShadow(-120,70,760,52,.4);
    // bệ
    khoiTo('M-350 0V46Q-350 92 0 96Q350 92 350 46V0Z',HONG,12);for(let i=0;i<11;i++){const a=PI*(i+.5)/11;dot(-cos(a)*338,30+sin(a)*36,10,frac(t*1.4+i/11)<.5?'#fff3a8':'#ffb52e')}oval(0,0,350,54,'#ff8db1');oval(0,-3,322,46,HONGD);oval(0,-3,250,34,'#d62a74');oval(0,-3,170,22,'#ff6b9a');
    // tủ điều khiển
    khoiTo(rr2(-760,-420,300,500,34),J,18);box(-736,-394,252,190,MUC,18);
    const cx=-610,cy=-238;g.save();g.lineCap='butt';ring(cx,cy,118,'#3b2170',26,PI*1.08,PI*1.92);ring(cx,cy,118,V,26,PI*1.5,PI*1.5+max(.001,can*.42*PI*max(0,sign1(can))));ring(cx,cy,118,'#6fe3ff',26,PI*1.5+min(-.001,can*.42*PI*max(0,-sign1(can))),PI*1.5);g.restore();for(let i=0;i<=8;i++){const a=PI*(1.08+i*.105);line(cx+cos(a)*92,cy+sin(a)*92,cx+cos(a)*(i%4?82:72),cy+sin(a)*(i%4?82:72),'#fff',5)}
    for(let i=0;i<3;i++){dot(-712+i*46,-150,15,[HONG,V,'#6fe3ff'][i]);dot(-716+i*46,-155,5,'#fff')}for(let i=0;i<5;i++)box(-560+0,-168+i*18,76,9,dark(J,.4),4);
    box(-736,-104,252,84,dark(J,.35),14);g.beginPath();for(let i=0;i<=40;i++)g.lineTo(-724+i*5.7,-62+(14+22*abs(can))*sin(i*.55+t*7)*sin(i*.21));pen('#8dffe0',5);box(-770,64,320,30,dark(J,.45),10);
    for(const q of[0,1])curve(-460,-20+q*34,-400,60+q*16,-330,40+q*10,q?V:'#6b2fa0',13);
    // cổ
    const nk=limb(-610,-420,hx-40,hy-70,390,390,1,dark(J,.3),52);limb(-610,-420,hx-40,hy-70,390,390,1,J,34);dot(-610,-420,42,V);dot(-610,-420,18,MUC);
    if(beam>0){const Q=vgrad(hy+60,0,alpha(bc,.85*beam),alpha(bc,.22*beam));poly([[hx-70,hy+60],[hx+70,hy+60],[330,0],[-330,0]],Q);for(let i=0;i<6;i++){const k=frac(i/6+t*1.3);g.save();fade(beam*(1-k)*.8);g.beginPath();g.ellipse(lerp(hx,0,k),lerp(hy+70,0,k),lerp(80,320,k),lerp(14,44,k),0,0,TAU);pen('#fff',6);g.restore()}}}
  if(part!=='back'){
    // cần gạt
    const a=-PI/2+can*.42*PI,px=-610,py=-238;line(px,py,px+cos(a)*176,py+sin(a)*176,'#0a5a60',26);line(px,py,px+cos(a)*176,py+sin(a)*176,'#dff9f0',15);dot(px,py,30,V);dot(px,py,13,MUC);dot(px+cos(a)*190,py+sin(a)*190,38,HONGD);dot(px+cos(a)*190-4,py+sin(a)*190-6,33,HONG);oval(px+cos(a)*190-14,py+sin(a)*190-18,11,7,'#ffffffaa',-.5);
    if(nh){text(-690,-226,'NHỎ',34,{c:'#8fe9ff',w:900});text(-526,-226,'TO',34,{c:V,w:900})}
    // đầu phóng có mắt
    at(hx,hy,.02*sin(t*2));khoiTo('M-52-6L-104 74Q0 104 104 74L52-6Z',V,12);oval(0,76,104,20,'#7a3b00');oval(0,78,86,14,beam>0?'#fffbe0':'#ffe58a');khoiTo(rr2(-128,-156,256,166,72),J,16);oval(-70,-128,34,12,'#ffffff66',-.3);box(-40,-190,80,40,dark(J,.3),12);for(const d of[-1,1]){dot(d*140,-74,26,dark(J,.35));dot(d*140,-74,14,V)}eyes(0,-84,38,{gap:2.7,look,mood,shut:shut??blink(t,11),bc:MUC});mouth(0,-28,46,{smile,open});done()}
  done()}
const sign1=v=>v<0?-1:v>0?1:0,canXY=(x,y,s,can)=>{const a=-PI/2+can*.42*PI;return[x+s*(-610+cos(a)*190),y+s*(-238+sin(a)*190)]};      // toạ độ nắm cần, để tay chạm đúng
// ---- GIỌT NƯỚC nằm trên mặt lá: (x,y) = điểm chạm đáy ----
function giot(x,y,r,o={}){const {t=T,w=.02,trong,c='#36c9f5',a=.62,lom=0,sy=.9,sang=1}=o;const pts=[];for(let i=0;i<30;i++){const q=i/30*TAU,k=r*(1+w*sin(q*3+t*6)+w*.7*sin(q*2-t*4.3)),yy=sin(q)*k*sy;pts.push([x+cos(q)*k+(lom?lom*exp(-pow((q>PI?q-TAU:q)-(PI),2)):0),y-r*sy*.93+min(yy,r*sy*.93)])}
  softShadow(x+r*.1,y+6,r*1.02,r*.16,.4);const ph=()=>smoothPts(pts);g.save();ph();g.clip();g.save();fade(a);g.fillStyle=lgrad(x-r,y-2*r,x+r*.6,y,lite(c,.55),c,dark(c,.35));g.fillRect(x-2*r,y-3*r,4*r,4*r);g.restore();if(trong)trong();g.save();fade(.55);g.beginPath();g.ellipse(x+r*.1,y-r*.86,r*.86,r*.8,0,.25,1.75);pen('#d6fbff',r*.09);g.restore();g.restore();ph();pen(alpha('#e9fdff',.95),max(4,r*.028));
  if(sang){g.save();fade(.92);oval(x-r*.42,y-r*1.36,r*.2,r*.11,'#fff',-.65);dot(x-r*.66,y-r*1.02,r*.055,'#fff');g.restore()}}
// ---- GỌNG VÓ (nhìn chéo) ----
function gongVo(x,y,s=1,o={}){const {t=T,dir=1,cheo=0,c='#5b2a86',look=[.3,.2],mood=0,smile=.6,lom=1,sink=0,long=0}=o;at(x,y,0,s*dir,s);const ch=[[-60,-250,34,1],[30,240,30,-1],[-70,-300,-14,1],[20,270,-22,-1]];
  for(const [hx,fx,fy,b]of ch){const k=cheo*sin(t*3+hx),F=[fx+k*40,fy+12];if(lom){g.save();fade(.85);oval(F[0],F[1]+4,62,15,'#0b5c86');oval(F[0],F[1]+8,46,9,'#0f7fae');g.beginPath();g.ellipse(F[0],F[1]+4,62,15,0,.1,PI-.1);pen('#d9fbff',5);g.restore()}const y0=-74+sink,dd=min(hypot(F[0]-hx,F[1]-y0),399),aa=atan2(F[1]-y0,F[0]-hx),be=aa+b*Math.acos(clamp(dd/400,-1,1)),kx=hx+cos(be)*200,ky=y0+sin(be)*200;limb(hx,y0,F[0],F[1],200,200,b,dark(c,.25),11);if(long>0){const n=atan2(F[1]-ky,F[0]-kx)+PI/2;for(let i=0;i<44;i++){const q=.12+.86*i/44,X=lerp(kx,F[0],q),Y=lerp(ky,F[1],q),d=i%2?1:-1,l=(13+7*rand(i))*long;line(X,Y,X+cos(n)*l*d+4,Y+sin(n)*l*d+5,dark(c,.4),2)}for(let i=0;i<9;i++)dot(F[0]-36+i*9,F[1]+3*sin(i*2+t*4),3.4*long,'#e9fdff')}}
  khoiTo(el2(-20,-78+sink,150,25,-.03),c,8);ve(`M-150 ${-78+sink}Q-20 ${-112+sink} 110 ${-84+sink}L100 ${-76+sink}Q-20 ${-92+sink}-150 ${-78+sink}Z`,'#ff9a2e');khoiTo(el2(136,-92+sink,38,32),c,8);for(const d of[0,1]){limb(96,-74+sink,196+d*26,-30+d*6+sink*.4,60,56,-1,dark(c,.25),10);curve(150,-116+sink,190+d*20,-160+sink,226+d*24,-146+sink+6*sin(t*3+d),dark(c,.2),6)}eyes(146,-100+sink,15,{gap:2.2,look,mood});mouth(154,-76+sink,20,{smile});done()}
// ---- SỔ TAY: trái/phải là hàm vẽ trong khung 480×560 (gốc giữa trang) ----
function soTay(x,y,s=1,o={}){const {trai,phai,rot=0,lat=0,trai2}=o;at(x,y,rot,s);softShadow(0,330,620,60,.45);khoiTo(rr2(-560,-330,1120,670,30),HONGD,14);for(const d of[-1,1]){box(d>0?6:-534,-306,528,620,'#e9d3a4',14);box(d>0?6:-528,-312,522,616,KEM,12);for(let i=0;i<9;i++)line(d>0?36:-498,-236+i*62,d>0?500:-34,-236+i*62,'#f1dcae',4)}
  if(trai){g.save();g.translate(-266,-4);trai();g.restore()}if(phai){g.save();g.translate(266,-4);phai();g.restore()}
  if(lat>0&&lat<1){const k=cos(lat*PI);g.save();g.transform(k,-.10*sin(lat*PI),0,1,0,0);box(0,-312,528,616,k>0?KEM:'#f7e3b8',12);for(let i=0;i<9;i++)line(36,-236+i*62,500,-236+i*62,'#f1dcae',4);if(k>0&&o.trangLat){g.save();g.translate(266,-4);o.trangLat();g.restore()}g.restore()}
  for(let i=0;i<8;i++){const Y=-270+i*78;box(-26,Y,52,13,'#c9b8e8',7);box(-26,Y,52,5,'#fff',3);dot(-26,Y+7,8,MUC);dot(26,Y+7,8,MUC)}done()}
function butChi(x,y,s=1,r=-.7){at(x,y,r,s);path('M0 0L-16-40H16Z','#ffdca8');path('M0 0L-6-15H6Z',MUC);box(-16,-230,32,192,'#ffb52e');box(-16,-230,11,192,'#ffd96b');box(-16,-262,32,34,'#cfd8e8');box(-16,-288,32,30,HONG,8);done()}
// ---- PHÒNG THÍ NGHIỆM: nền tĩnh. kiểu màu theo thí nghiệm ----
const PHONG={tim:{w:['#a98bff','#7a56e0'],w2:'#6a46cf',f:'#3b2a8f',f2:'#33237f',a:VANG,b:HONG,sky:['#ffe9a0','#ffb98a']},ngoc:{w:['#a4f0cf','#4fcfae'],w2:'#36bd9c',f:'#ff9a4a',f2:'#ee8234',a:HONG,b:VANG,sky:['#fff0a8','#ffd0a0']},vang:{w:['#ffe27a','#ffc02e'],w2:'#ffb01f',f:'#e8792b',f2:'#d1601f',a:NGOC,b:HONG,sky:['#8ff0e2','#d8ffe9']},hong:{w:['#ff9b8e','#ff6d86'],w2:'#f2557c',f:'#8a2a78',f2:'#742069',a:'#ffd23f',b:'#1fb6b0',sky:['#ffe9a0','#ffc56b']},xanh:{w:['#1d9fd0','#1668b4'],w2:'#1459a1',f:'#0e3f86',f2:'#0b3474',a:'#ff7fa8',b:'#ffd23f',sky:['#7ff0ff','#d7fff4']}};
function phong(k='vang',o={}){const C=PHONG[k],y=o.y??820,key='phong-'+k+y;stamp(key,-240,-140,2400,1360,()=>{g.translate(240,140);g.fillStyle=vgrad(-140,y,...C.w);g.fillRect(-240,-140,2400,1400);
    for(let i=0;i<13;i++){g.save();fade(.5);poly([[-240+i*190,-140],[-150+i*190,-140],[-150+i*190,y],[-240+i*190,y]],alpha(C.w2,.45));g.restore()}
    // cửa sổ tròn
    dot(1510,300,232,dark(C.w2,.28));dot(1510,300,206,C.sky[0]);clip(()=>g.arc(1510,300,206,0,TAU),()=>{box(1290,80,440,440,vgrad(90,510,...C.sky));cloud(1440,230,.6);cloud(1610,330,.42);for(let i=0;i<9;i++)box(1300+i*50,420-90*rand(i+4),44,300,i%2?mix(C.a,C.sky[0],.35):mix(C.b,C.sky[0],.4),4)});box(1500,94,20,412,dark(C.w2,.28));box(1304,290,412,20,dark(C.w2,.28));g.save();fade(.35);poly([[1370,180],[1450,120],[1560,480],[1480,490]],'#fff');g.restore();
    // kệ và lọ
    for(const [X,Y,L,sd]of[[60,250,430,1],[60,470,430,7],[780,190,360,13]]){box(X,Y,L,20,dark(C.w2,.42),6);box(X,Y+20,L,9,alpha(MUC,.18));for(let i=0;i<L/74-1;i++){const xx=X+44+i*74,h=62+58*rand(sd+i*3),cc=[C.a,C.b,'#fff3d6','#8f6bff','#ff9a2e'][floor(rand(sd+i*5)*5)],q=floor(rand(sd+i)*4);if(q===0){box(xx-26,Y-h,52,h,alpha('#ffffff',.55),12);box(xx-26,Y-h*.62,52,h*.62,cc,12);box(xx-20,Y-h-14,40,16,dark(cc,.3),6);box(xx-18,Y-h+12,8,h-26,'#ffffff99',4)}else if(q===1){ve(`M${xx-10} ${Y-h}V${Y-h*.6}L${xx-34} ${Y-6}Q${xx-34} ${Y} ${xx-26} ${Y}H${xx+26}Q${xx+34} ${Y} ${xx+34} ${Y-6}L${xx+10} ${Y-h*.6}V${Y-h}Z`,alpha('#ffffff',.6));ve(`M${xx-22} ${Y-h*.36}L${xx-34} ${Y-6}Q${xx-34} ${Y} ${xx-26} ${Y}H${xx+26}Q${xx+34} ${Y} ${xx+34} ${Y-6}L${xx+22} ${Y-h*.36}Z`,cc)}else if(q===2){for(let b=0;b<3;b++)box(xx-30+b*21,Y-h+b*9,18,h-b*9,[cc,dark(cc,.2),lite(cc,.3)][b],3)}else{khoi(xx,Y,34,{c:lite(cc,.2),hat:0})}}}
    // ống dẫn
    for(const [a,b,c]of[[600,26,C.a],[652,18,C.b]]){box(a,-140,b,y+140,c);box(a,-140,b*.35,y+140,lite(c,.4));for(const Y of[90,430,700]){box(a-8,Y,b+16,24,dark(c,.25),6)}}
    // áp phích khối vuông
    at(960,420,-.03);box(-112,-150,224,290,'#fff6df',8);khoi(0,60,86,{c:C.b,hat:0,n:3});box(-70,88,140,12,C.a,6);box(-50,110,100,10,alpha(MUC,.3),5);dot(-96,-136,7,C.b);dot(96,-136,7,C.b);done();
    // sàn
    box(-240,y-26,2400,34,dark(C.w2,.4));box(-240,y,2400,600,C.f);for(let i=-9;i<=9;i++)poly([[960+i*150,y],[960+i*150+75,y],[960+i*430+215,1260],[960+i*430,1260]],alpha(C.f2,.65));for(let i=0;i<4;i++)box(-240,y+14+i*i*32,2400,5,alpha(C.f2,.8));g.fillStyle=vgrad(y,y+90,alpha(MUC,.28),alpha(MUC,0));g.fillRect(-240,y,2400,90)});}
function denTreo(x,y,s,c,t=T){at(x,-160,.03*sin(t*1.1+x));line(0,0,0,y+160,MUC,8);g.translate(0,y+160);glow(0,40,230*s,'#fff2a8',.55);path('M-80 30Q-70-46 0-52Q70-46 80 30Z',c);path('M-80 30Q-70-46 0-52Q-40-30-46 30Z',lite(c,.3));oval(0,30,80,13,dark(c,.3));dot(0,34,24,'#fff7c9');done()}
function tienCanh(k,t=T){                       // đồ vật tối ở mép khung, tạo chiều sâu
  const C=k==='xanh'?'#0a2b66':k==='hong'?'#4c1257':'#7c2f1c',L=lite(C,.1);at(-30,1110,.03*sin(t*.9));path('M-40 0V-190Q-40-230 0-230H60V-300H44V-326H136V-300H120V-230Q240-190 250-60Q250 0 210 0Z',C);path('M-20-90Q100-120 240-80Q250 0 210 0H-20Z',L);done();at(1960,1110,-.02*sin(t*.8));path('M-250 0L-222-150H-90L-66 0Z',C);for(let i=0;i<5;i++)line(-206+i*25,-140,-226+i*34+6*sin(t*1.2+i),-300-34*rand(i),i%2?L:C,13);done()}

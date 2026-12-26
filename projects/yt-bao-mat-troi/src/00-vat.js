// ===== BẢNG MÀU: 1859 nâu vàng · 2024 xanh biển, lục cực quang · Mặt Trời vàng lửa
const M5={tuong:'#e39a4c',tuong2:'#d5863c',son:'#8a3b2c',son2:'#6a2a28',go:'#9c4a2c',go2:'#74321f',go3:'#c96a38',kem:'#ffeec4',dong:'#f4b63f',dong2:'#c07a1e',toi:'#3a1520',ruou:'#a32944'};
const M24={nen:'#0b3350',nen2:'#0f4a66',nen3:'#176a80',sang:'#7ff0cf',ngoc:'#24c3b0',san:'#ff7361',toi:'#071c33',ban:'#12405c',vang:'#ffd257'};
// ===== DÂY: sợi dây là vật dẫn cả phim. f(u) cho điểm trên dây
const dayVong=(a,b,sag=60)=>u=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)+sag*4*u*(1-u)];
const dayNoi=(...fs)=>u=>{const n=fs.length,i=min(n-1,max(0,floor(u*n)));return fs[i](clamp(u*n-i))};
function veDay(f,c='#2a1430',w=7,o={}){const {n=40,a=0,b=1,rung=0}=o;g.beginPath();for(let i=0;i<=n;i++){const u=lerp(a,b,i/n),p=f(u);g.lineTo(p[0],p[1]+rung*sin(u*40+T*26)*sin(u*PI))}pen(c,w)}
function xung(f,u,r=16,c='#fff3a6',duoi=.09){if(u<0||u>1)return;for(let i=9;i>=0;i--){const v=u-duoi*i/9;if(v<0||v>1)continue;const p=f(v);g.save();fade((1-i/10)*.8);dot(p[0],p[1],r*(1-i*.075)*.55,c);g.restore()}const p=f(u);glow(p[0],p[1],r*4,c,.75);dot(p[0],p[1],r*.6,'#ffffff')}
function cotGo(x,y,s=1,o={}){const {c='#6e3226',c2='#4f1f22',su='#bff3e0',ng=0}=o;at(x,y,ng,s);path('M-17 0L-12-640Q0-656 12-640L17 0Z',c);path('M3 0L3-648Q10-648 12-640L17 0Z',c2);box(-116,-590,232,22,c,6);box(-88,-520,176,20,c2,6);line(-60,-512,0,-430,c2,9);line(60,-512,0,-430,c2,9);for(const [d,h] of[[-98,-590],[98,-590],[-70,-520],[70,-520]]){path(`M${d-13} ${h}q-2-34 13-38q15 4 13 38z`,su);box(d-15,h-15,30,7,mix(su,'#2a8f86',.45),3)}for(let i=0;i<4;i++)line(-24,-90-i*40,-10,-90-i*40,c2,6);done()}
function cotThep(x,y,s=1,o={}){const {c='#123a5a',c2='#0b2744',su='#ffd257',w=9}=o;at(x,y,0,s);const X=h=>h<420?lerp(120,38,h/420):lerp(38,22,(h-420)/330);for(let i=0;i<9;i++){const a=i*83,b=a+83;line(-X(a),-a,X(b),-b,c2,w*.6);line(X(a),-a,-X(b),-b,c2,w*.6);line(-X(b),-b,X(b),-b,c2,w*.6)}for(const d of[-1,1])poly([[d*120,0],[d*38,-420],[d*22,-747]],c,w,false);poly([[-22,-747],[0,-800],[22,-747]],c,w,false);
  for(const [h,L] of[[520,190],[650,150]])for(const d of[-1,1]){poly([[0,-h-36],[d*L,-h],[0,-h]],c,w*.8,false);line(d*L*.5,-h-18,d*L*.5,-h,c2,w*.5);for(let k=0;k<3;k++)oval(d*L,-h+12+k*13,9,6,su)}done()}
// ===== MÁY ĐIỆN BÁO: gốc ở giữa đáy đế gỗ. go = búa gõ 0..1, bang = pha băng giấy, nong = độ nóng 0..1
const nhipMorse=(t)=>{const m='1011100010101110001010001110111010001011101000',i=floor(max(0,t)*9)%m.length;return +m[i]};
function mayDT(x,y,s=1,o={}){const {go=0,bang=T*60,nong=0,dai=1,cuon='#c22f45'}=o;at(x,y,0,s);
  softShadow(0,8,280,26,.4);box(-250,-46,500,50,M5.go2,10);box(-250,-52,500,34,M5.go3,10);box(-240,-49,480,7,'#ffffff40',4);
  // cuộn giấy và băng giấy chạy ra mép trái
  const pts=u=>u<.3?[lerp(-150,-262,u/.3),-168+20*sin(u/.3*PI)*-1]:[-262-150*dai*((u-.3)/.7),lerp(-168,20,pow((u-.3)/.7,1.6))+14*sin(u*9+T*2)];
  if(dai>0){g.beginPath();for(let i=0;i<=26;i++)g.lineTo(...pts(i/26));pen('#d9b98a',32);g.beginPath();for(let i=0;i<=26;i++)g.lineTo(pts(i/26)[0],pts(i/26)[1]-3);pen('#fff4d8',27);for(let i=0;i<15;i++){const u=(i+frac(bang/60))/15,k=rand(floor(max(0,bang/60))-i+500),p=pts(u),q=pts(min(1,u+(k>.45?.035:.006)));line(p[0],p[1]-3,q[0],q[1]-3,'#2b1838',8)}}
  box(-206,-140,20,96,M5.dong2,5);box(-112,-140,20,96,M5.dong2,5);dot(-150,-196,64,'#e9cf9e');dot(-150,-196,58,'#fff4d8');for(let i=1;i<4;i++)ring(-150,-196,14*i,'#d9b98a',3);dot(-150,-196,12,M5.dong2);at(-150,-122,bang/40);dot(0,0,46,M5.dong2);dot(0,0,38,M5.dong);for(let i=0;i<6;i++)line(0,0,cos(i*TAU/6)*36,sin(i*TAU/6)*36,M5.dong2,7);dot(0,0,11,M5.toi);done();
  // cuộn nam châm
  const cc=mix(cuon,'#ff5a1c',nong),c2=mix(dark(cuon,.3),'#ffb52e',nong);for(const d of[0,84]){box(-6+d,-148,72,98,cc,10);for(let i=0;i<7;i++)box(-6+d,-142+i*13,72,5,c2,2);box(-14+d,-158,88,14,M5.dong,5);box(-14+d,-54,88,12,M5.dong2,4)}if(nong>0)glow(70,-100,150,'#ff6a1c',nong*.7);
  // búa gõ
  box(182,-172,22,126,M5.dong2,5);box(186,-172,7,126,'#ffffff44',3);box(-62,-196,16,148,M5.dong2,4);at(192,-184,-.075*(1-go));path('M-262-14L18-18Q28-6 18 8L-262 6Q-272-4-262-14Z',M5.dong);path('M-262-14L18-18L18-12L-262-8Z','#fff2b8');box(-206,-2,170,14,'#6d6a86',4);dot(0,-5,11,M5.toi);done();
  // khóa gõ tay
  box(212,-64,26,12,M5.dong,4);
  done()}
// ===== DÃY PIN thủy tinh (bình axit có tấm kẽm). on = còn cấp điện
function dayPin(x,y,s=1,o={}){const {on=1,n=4,mat=0}=o;at(x,y,0,s);softShadow((n-1)*62,6,n*70,20,.4);box(-70,-14,n*124+16,24,M5.go2,6);
  for(let i=0;i<n;i++){const X=i*124;box(X-48,-150,96,138,mix('#7d8f9a','#49c6e8',on),16);box(X-48,-150,96,30,'#ffffff30',14);box(X-48,-118,96,106,mix('#5a6c84','#1f8fd0',on),14);box(X-30,-178,18,140,'#d6dbe8',4);box(X+12,-178,18,140,mix('#8a5a44','#ff9a4a',on),4);box(X-40,-140,10,104,'#ffffff66',5);if(on>.3)for(let k=0;k<4;k++){const u=frac(rand(i*7+k)+T*.6);g.save();fade((1-u)*on);dot(X-30+60*rand(i+k*3),-20-u*92,5,'#d9fbff');g.restore()}
   if(i<n-1)curve(X+21,-178,X+62,-226,X+103,-178,M5.dong,8);if(mat&&i===mat-1){eyes(X,-78,13,{gap:2.6,look:o.look||[0,0],shut:on<.3?.75:undefined});mouth(X,-46,20,{smile:on>.3?.6:-.4})}}
  dot(-21,-182,11,M5.dong);dot((n-1)*124+21,-182,11,M5.dong);done()}
// ===== NGƯỜI NỬA THÂN sau bàn: gốc ở mép bàn. lh, rh = chỗ tay chạm trong hệ riêng của người
const NG={mil:{da:'#ffc393',toc:'#c9552a',ao:'#fff3dc',gi:'#8c2c45',tay:'#fff3dc'},por:{da:'#e8a274',toc:'#cfc6d6',ao:'#dfeaf2',gi:'#2f5f7c',tay:'#dfeaf2'},roy:{da:'#ffd0a6',toc:'#33193c',ao:'#f5ecff',gi:'#4a6b4f',tay:'#f5ecff'},cul:{da:'#a8623f',toc:'#23122e',ao:'#ffdf9a',gi:'#35507a',tay:'#ffdf9a'},car:{da:'#ffcaa0',toc:'#5e2f2a',ao:'#fff6e4',gi:'#2f3f6e',tay:'#2f3f6e'},co:{da:'#c97b52',toc:'#26163c',ao:'#19a79b',gi:null,tay:'#19a79b'},gia:{da:'#f7b88c',toc:'#f4eee8',ao:'#f0dcc0',gi:'#5a3a5e',tay:'#5a3a5e'}};
function canhTay(x,y,u,v,b,k,o={}){const L=o.L||132,d=min(hypot(u-x,v-y),2*L-1),a=atan2(v-y,u-x),q=Math.acos(clamp(d/(2*L),-1,1)),A=a+b*q,ex=x+cos(A)*L,ey=y+sin(A)*L,hx=x+cos(a)*d,hy=y+sin(a)*d,c=o.toi?dark(k.tay,.22):k.tay,fa=atan2(hy-ey,hx-ex);
  g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);pen(c,60);g.beginPath();g.moveTo(ex,ey);g.lineTo(lerp(ex,hx,.76),lerp(ey,hy,.76));pen(c,48);line(lerp(ex,hx,.3),lerp(ey,hy,.3),lerp(ex,hx,.7),lerp(ey,hy,.7),alpha('#ffffff',.16),12);
  if(k!==NG.co&&k!==NG.car&&k!==NG.gia){const gx=lerp(x,ex,.62),gy=lerp(y,ey,.62);at(gx,gy,A);box(-9,-33,18,66,M5.ruou,6);done()}
  at(hx,hy,fa);box(-44,-27,22,54,k===NG.co?dark(k.tay,.25):'#ffffff',8);const da=o.toi?dark(k.da,.14):k.da;box(-26,-22,40,44,da,18);if(o.chi){box(6,-19,48,17,da,8);box(6,-2,20,24,da,9)}else{dot(12,0,22,da);for(let i=-1;i<2;i++)curve(16,i*11,26,i*11,30,i*12,dark(da,.22),4)}path('M-14-20q14-26 30-14q2 12-12 18z',da);done();return[hx,hy]}
function nguoi(kd,x,y,s=1,o={}){const k=NG[kd],{look=[0,0],mood=0,open=0,smile=.4,nga=0,dau=0,shut,dt=0,lh=[-158,-8],rh=[158,-8],bl=1,br=-1,sauL=0,sauR=0,lid=0,seed=3}=o,th=3*sin(T*2.1+seed);at(x,y,nga,s);
  const TL=()=>canhTay(-104,-184+th,lh[0],lh[1],bl,k,{toi:1,chi:o.chiL,L:o.L}),TR=()=>canhTay(104,-184+th,rh[0],rh[1],br,k,{chi:o.chiR,L:o.L});if(sauL)TL();if(sauR)TR();
  g.save();g.translate(0,th);path('M-134 40C-160-110-142-208-58-224H58C142-208 160-110 134 40Z',k.ao);path('M40-224H58C142-208 160-110 134 40H70C104-70 96-180 40-224Z',dark(k.ao,.14));
  if(kd==='co'){path('M-40-224L0-168L40-224L22-232H-22Z',dark(k.ao,.35));path('M-30-222L-8-96L10-96L30-222','#ff7361',7);box(-24,-98,48,62,'#fff6e4',7);box(-15,-88,30,26,'#ffb08a',4);box(-15,-54,30,6,'#8fa7b8',3);box(66,-150,40,28,'#ffffff30',6)}
  else if(kd==='car'||kd==='gia'){path('M-134 40C-160-110-142-208-58-224L-26-60L-34 40Z',k.gi);path('M134 40C160-110 142-208 58-224L26-60L34 40Z',dark(k.gi,.2));path('M-58-224L-26-60L-74-128L-52-146L-88-176Z',lite(k.gi,.14));path('M58-224L26-60L74-128L52-146L88-176Z',dark(k.gi,.05));path('M-34-214Q0-190 34-214L26-176Q0-160-26-176Z',M5.ruou);dot(0,-172,9,M5.dong)}
  else{path('M-134 40C-152-60-146-170-84-214L-24-104V40Z',k.gi);path('M134 40C152-60 146-170 84-214L24-104V40Z',dark(k.gi,.2));for(let i=0;i<3;i++)dot(0,-78+i*36,7,dark(k.ao,.4));curve(24,-60,60,-40,92,-66,M5.dong,5);path('M0-208L-44-228V-182ZM0-208L44-228V-182Z',kd==='mil'?'#2f7a6a':M5.toi);dot(0,-206,10,kd==='mil'?'#1f5a50':'#2b1020')}
  line(0,-226,dt*.85+dau*30,-262,dark(k.da,.2),60);
  // đầu xoay quanh cổ
  g.translate(dt,-240);g.rotate(dau);const fx=look[0]*13,fy=look[1]*8;
  if(kd==='co'){dot(-52,-206,44,k.toc);dot(-62,-216,16,lite(k.toc,.16));path('M-100-90C-112-216 112-216 100-90C102-54 96-40 88-34L-88-34C-96-40-102-54-100-90Z',k.toc)}
  if(kd==='roy'||kd==='cul'||kd==='car')path('M-92-88C-104-206 104-206 92-88L84-66H-84Z',k.toc);
  dot(-88,-84,18,dark(k.da,.08));dot(88,-84,18,dark(k.da,.18));
  path('M-86-110C-92-196 92-196 86-110C88-42 60 6 0 8C-60 6-88-42-86-110Z',k.da);g.save();g.beginPath();g.clip(P('M-86-110C-92-196 92-196 86-110C88-42 60 6 0 8C-60 6-88-42-86-110Z'));path('M34-190C120-150 110-20 10 12L100 20V-190Z',dark(k.da,.12));oval(-30,-150,34,16,lite(k.da,.4),-.3);g.restore();
  oval(-52+fx*.6,-54+fy,15,10,'#ff6a5a55');oval(52+fx*.6,-54+fy,15,10,'#ff6a5a55');
  // tóc, râu theo từng người
  if(kd==='mil'){path('M-90-96C-100-140-84-168-60-176L-58-150C-72-140-76-120-78-84Z',k.toc);path('M90-96C100-140 84-168 60-176L58-150C72-140 76-120 78-84Z',dark(k.toc,.16));path('M-60-170C-30-214 40-212 64-168C30-182-20-184-60-170Z',k.toc)}
  if(kd==='por'){path('M-90-92C-96-30-74 48 0 58C74 48 96-30 90-92L74-88C76-56 54-42 30-46C12-54-12-54-30-46C-54-42-76-56-74-88Z',k.toc);path('M20 56C80 40 96-30 90-92L74-88C76-56 60-46 44-44C62-10 52 26 20 56Z',dark(k.toc,.16));path('M-92-96C-104-132-90-150-80-152L-76-100ZM92-96C104-132 90-150 80-152L76-100Z',k.toc)}
  if(kd==='roy'){path('M-90-98C-98-190-20-214 40-196C92-186 96-140 90-98C84-130 70-146 20-150C-20-148-70-150-90-98Z',k.toc);path('M-88-100L-72-104L-70-46L-84-58ZM88-100L72-104L70-46L84-58Z',k.toc)}
  if(kd==='cul'){for(let i=0;i<9;i++)dot(-76+i*19,-152-34*sin((i+.6)/9*PI),24,i%2?k.toc:lite(k.toc,.08))}
  if(kd==='car'){path('M-90-98C-104-180-50-216 10-204C70-206 100-160 90-98C88-128 74-150 40-160C0-176-60-160-90-98Z',k.toc);path('M-92-104L-74-108C-74-60-62-26-34-6C-70-10-92-40-92-104ZM92-104L74-108C74-60 62-26 34-6C70-10 92-40 92-104Z',k.toc)}
  if(kd==='gia'){path('M-92-90C-104-150-84-168-72-170L-74-96ZM92-90C104-150 84-168 72-170L74-96Z',k.toc);path('M-50-34Q0-62 50-34Q56 30 0 44Q-56 30-50-34Z',k.toc)}
  if(kd==='co'){path('M-94-84C-108-196 20-214 60-186C98-172 102-120 94-84C88-124 74-138 40-144C10-122-60-122-94-84Z',k.toc);curve(-40,-176,0,-190,40,-176,lite(k.toc,.22),7)}
  eyes(fx,-98+fy,22,{gap:3.1,look,mood,shut,lid,seed,bc:kd==='por'||kd==='gia'?'#8a7f96':k.toc,brow:1});
  if(kd==='por'){ring(fx-34,-98+fy,32,M5.dong,6);ring(fx+34,-98+fy,32,M5.dong,6);curve(fx-4,-100+fy,fx,-106+fy,fx+4,-100+fy,M5.dong,6)}
  path(`M${fx*1.7-9} ${-76+fy}q9-20 18 0q4 14-9 15q-13-1-9-15z`,dark(k.da,.2));
  mouth(fx,(kd==='por'||kd==='gia'?-28:-36)+fy,44,{smile,open,c:'#3a1428'});
  if(kd==='mil'){const m=6*sin(T*8)*open;path(`M${fx} ${-56+fy}C${fx-22} ${-70+fy} ${fx-52} ${-60+fy} ${fx-70} ${-34+fy-m}C${fx-78} ${-50+fy-m} ${fx-84} ${-46+fy-m} ${fx-82} ${-34+fy-m}C${fx-74} ${-14+fy-m} ${fx-28} ${-24+fy} ${fx} ${-42+fy}C${fx+28} ${-24+fy} ${fx+74} ${-14+fy-m} ${fx+82} ${-34+fy-m}C${fx+84} ${-46+fy-m} ${fx+78} ${-50+fy-m} ${fx+70} ${-34+fy-m}C${fx+52} ${-60+fy} ${fx+22} ${-70+fy} ${fx} ${-56+fy}Z`,k.toc);
    path('M-94-138C-60-160 60-160 94-138L92-124C60-142-60-142-92-124Z','#1c5f4c');path('M-94-134C-66-154 66-154 94-134C128-112 118-98 108-100C60-128-60-128-108-100C-118-98-128-112-94-134Z','#3fbf8f');path('M-94-134C-66-154 66-154 94-134C60-144-60-144-94-134Z','#a8f0c8')}
  if(kd==='co'){curve(-98,-100,-104,-216,0,-218,'#e9f4ff',11);curve(0,-218,104,-216,98,-100,'#e9f4ff',11);box(-116,-122,30,54,'#ff7361',13);box(86,-122,30,54,'#e2564a',13);curve(-100,-70,-88,-20,-44+fx*.5,-22+fy,'#e9f4ff',7);dot(-40+fx*.5,-22+fy,10,'#ff7361')}
  if(o.dung>0)for(let i=0;i<11;i++){const a=-PI/2+(i-5)*.2,r1=150,r2=r1+90*o.dung*(.7+.5*rand(i));poly([[cos(a-.07)*r1*.72,-70+sin(a-.07)*r1*.8],[cos(a)*r2*.86,-70+sin(a)*r2],[cos(a+.07)*r1*.72,-70+sin(a+.07)*r1*.8]],k.toc)}
  if(o.dau2)o.dau2();g.restore();if(!sauL)TL();if(!sauR)TR();done()}
// ===== MẶT TRỜI: người gọi điện. dom = [[dx,dy,cỡ],...] theo bán kính; tay cầm lon có dây
function matTroi(x,y,r,o={}){const {mat=1,look=[0,0],mood=0,open=0,smile=.6,dom=[],t=T,quang=1,phong=0}=o;for(const [k,a] of[[2.1,.10],[1.65,.16],[1.32,.26]])dot(x,y,r*k*(1+.02*sin(t*1.7+k)),alpha('#ff8a1c',a*quang));
  for(let j=0;j<2;j++){const n=30,pts=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+j*.05,h=i%2?0:.05+.07*rand(i+j*40)+.03*sin(t*3+i*1.7);pts.push([x+cos(a)*r*(1.0+h*(j?.75:1.25)),y+sin(a)*r*(1.0+h*(j?.75:1.25))])}smoothPts(pts);fill(j?'#ffa21c':'#f0501e')}
  dot(x,y,r,rgrad(x-r*.25,y-r*.3,0,r*1.25,'#fff6b0','#ffd23c','#ff9a1c'));clip(()=>g.arc(x,y,r,0,TAU),()=>{for(let i=0;i<44;i++){const a=rand(i+5)*TAU+t*.02,q=r*.96*sqrt(rand(i+19)),X=x+cos(a)*q,Y=y+sin(a)*q,z=r*(.05+.07*rand(i+3)),b=rand(i+8)*TAU+t*.3*(i%2?1:-1);g.save();fade(.42);ring(X,Y,z,i%3?'#ff9d1f':'#fff2a0',r*.022,b,b+4.2);dot(X,Y,z*.35,i%3?'#ffb52e':'#fff6c0');g.restore()}
    g.save();fade(.5);g.beginPath();g.rect(x-r,y-r,2*r,2*r);g.arc(x-r*.1,y-r*.12,r*1.02,0,TAU,true);fill('#f0601c');g.restore();
    for(const [a,b,z] of dom)vetDen(x+a*r,y+b*r,z*r)});
  if(mat){const q=r/200;oval(x-104*q,y+34*q,26*q,16*q,'#ff6a3a88');oval(x+104*q,y+34*q,26*q,16*q,'#ff6a3a88');eyes(x+look[0]*10*q,y-14*q+look[1]*8*q,34*q,{gap:3.2,look,mood,shut:o.shut,seed:1,bc:'#8a2a12',brow:1,iris:'#4a1420'});mouth(x+look[0]*12*q,y+(54+look[1]*8)*q,70*q,{smile,open,c:'#8a2a12',tongue:'#ff7a5a'})}}
function vetDen(x,y,z,o={}){smoothPts(blobPts(x,y,z*1.5,{n:14,amp:.16,seed:7,t:T*.4}));fill('#e0621a');for(let i=0;i<22;i++){const a=i/22*TAU;line(x+cos(a)*z*.8,y+sin(a)*z*.8,x+cos(a+.1)*z*1.36,y+sin(a+.1)*z*1.36,'#ffb23a',z*.05)}smoothPts(blobPts(x,y,z*.86,{n:12,amp:.14,seed:3,t:T*.4}));fill('#6a1a1c');smoothPts(blobPts(x-z*.05,y-z*.04,z*.56,{n:10,amp:.1,seed:5,t:T*.4}));fill('#33101c')}
function tayLua(x,y,u,v,b,w=40,L=0){const d=hypot(u-x,v-y),l=L||d*.56;limb(x,y,u,v,l,l,b,'#f0601c',w+14);limb(x,y,u,v,l,l,b,'#ffa62a',w);dot(u,v,w*.82,'#f0601c');dot(u,v,w*.68,'#ffd23c')}
function lonDay(x,y,rot,s=1){at(x,y,rot,s);path('M-54-60L54-60L44 62H-44Z','#d9e3f0');path('M10-60L54-60L44 62H10Z','#a9b7cf');for(let i=0;i<3;i++)box(-50+i*2,-30+i*30,100-i*4,6,'#8d9cb8',3);oval(0,-60,56,16,'#5b6786');oval(0,62,44,10,'#7f8dab');done()}
function vongLua(x,y,r,a,cao=.4,rong=.22,o={}){at(x,y,a);const X=r*.98,w=r*rong,h=r*cao*(o.p??1);for(const [c,l] of[['#d8321e',.11],['#ff7a1c',.065],['#ffd45a',.025]]){g.beginPath();g.moveTo(X,-w);g.bezierCurveTo(X+h*1.3,-w*1.5,X+h*1.3,w*1.5,X,w);pen(c,r*l*(o.day||1))}done()}   // quai lửa đứng trên rìa Mặt Trời theo hướng a
// ===== ĐÁM MÂY NHẬT HOA: bay theo +x trước khi xoay
function mayLua(x,y,s=1,rot=0,o={}){const {t=T,mat=0,seed=2,duoi=1,mood=-.6,look=[.6,0],shut,open=0,smile=-.2,a=1}=o;at(x,y,rot,s);fade(a);
  for(let i=0;i<9;i++){const yy=(i-4)*44,l=(330+190*rand(i+seed))*duoi*(1+.08*sin(t*5+i));path(`M40 ${yy-20}Q${-l*.5} ${yy*1.1-24} ${-l} ${yy*1.5+16*sin(t*3+i)}Q${-l*.5} ${yy*1.1+18} 40 ${yy+22}Z`,i%2?'#c4283088':'#ff7a1c77')}
  for(const [c,k,dx] of[['#a01c3c',1,0],['#e23a24',.86,16],['#ff7f1f',.69,38],['#ffc43a',.5,64]]){oval(dx,0,158*k,218*k,c);const m=15;for(let i=0;i<m;i++){const b=i/m*TAU,q=1+.045*sin(i*2.1+t*2.6+seed);dot(dx+cos(b)*146*k*q,sin(b)*206*k*q,(44+16*rand(i+seed*3)+5*sin(t*3+i*1.9))*k,c)}}
  for(let i=0;i<5;i++){const b=-1.1+i*.55;g.save();fade(.7);curve(60+110*cos(b)-60,200*sin(b),110+60*cos(b),150*sin(b)+20*sin(t*2+i),130+40*cos(b),110*sin(b),'#fff0a8',9);g.restore()}
  if(mat){at(84,0,-rot*0);eyes(0,-20,30,{gap:2.8,mood,look,shut,seed,bc:'#6a1420',brow:1,lid:o.lid||0});mouth(0,46,56,{smile,open,c:'#6a1420'});done()}done()}
// ===== TỪ TRƯỜNG: nen = ép phía trái (phía Mặt Trời), rung = biên độ
function tuTruong(x,y,r,o={}){const {nen=0,rung=0,c='#6fe9ff',w=6,a=1,Ls=[1.7,2.3,3.1,4.2,5.6],ng=.16}=o;at(x,y,ng);fade(a);for(const [j,L] of Ls.entries())for(const d of[-1,1]){const m=Math.acos(1/sqrt(L));g.beginPath();for(let i=0;i<=34;i++){const q=lerp(-m,m,i/34),R=r*L*cos(q)**2;let X=R*cos(q),Y=R*sin(q);const f=X/(r*5);X*=d<0?1-.5*nen*min(1,f*2.4):1+nen*1.1*f;Y*=1-.16*nen*(d>0?f:0);X+=rung*sin(q*6+T*24+j*1.3)*(3+L*4);Y+=rung*cos(q*5+T*21+j)*(1+L*1.6);g.lineTo(d*X,Y)}pen(j%2?c:lite(c,.25),w*(1-j*.09))}done()}
// ===== RÈM CỰC QUANG
function remCQ(o={}){const {y=90,h=440,cs=['#8dffb8','#25e0a4','#7a3df0'],a=.85,n=3,seed=1,t=T,sp=1,x0=-60,x1=W+60}=o;for(let j=0;j<n;j++){const m=88,ws=(x1-x0)/m;for(let i=0;i<m;i++){const u=i/m,x=x0+i*ws,yy=y+j*70+54*sin(u*7+j*2.1+t*.35*sp+seed)+26*sin(u*17+j-t*.6*sp),hh=h*(.55+.32*sin(u*23+t*1.1*sp+j*3)+.16*sin(u*51-t*1.7*sp))*(1-j*.14),al=a*(.45+.45*sin(u*9+j*1.7+t*.5*sp)**2);g.fillStyle=vgrad(yy-hh*.35,yy+hh*.75,alpha(cs[2],0),alpha(cs[2],al*.7),alpha(cs[1],al),alpha(cs[0],al),alpha(cs[0],0));g.fillRect(x,yy-hh*.35,ws+1.5,hh*1.1)}}}
const CQDO=['#ff8a6a','#ff2f55','#8a1466'];
// ===== TRÁI ĐẤT có mặt
function datMat(x,y,r,o={}){earth(x,y,r,{spin:o.spin??T*.02,ang:o.ang??-2.6,atmo:o.atmo});const q=r/100;if(o.tay)o.tay(q);eyes(x+(o.look||[0,0])[0]*8*q,y-6*q,20*q,{gap:2.9,look:o.look||[0,0],mood:o.mood||0,shut:o.shut,seed:4,brow:1,bc:'#0b2a5a'});mouth(x+(o.look||[0,0])[0]*8*q,y+34*q,36*q,{smile:o.smile??.6,open:o.open||0,c:'#0b2a5a'})}
// ===== VỆ TINH canh Mặt Trời: ống kính là mắt
function veTinh(x,y,s=1,rot=0,o={}){const {look=[-.6,0],shut,c='#ffd257'}=o;at(x,y,rot,s);for(const d of[-1,1]){line(d*70,0,d*130,0,'#c9d6ee',12);box(d>0?128:-338,-62,210,124,'#1b3f9a',8);for(let i=0;i<4;i++)for(let k=0;k<2;k++)box((d>0?128:-338)+8+i*50,-54+k*56,44,50,(i+k)%2?'#2f6fe0':'#4b8cf5',4);box((d>0?128:-338),-62,210,10,'#ffffff40',4)}
  box(-78,-86,156,172,dark(c,.25),20);box(-78,-86,130,172,c,20);for(let i=0;i<4;i++)line(-60,-60+i*40,30,-66+i*40,alpha('#ffffff',.35),5);dot(0,-4,64,'#e9f1ff');dot(0,-4,54,'#1b2a5c');eye(0,-4,48,{look,shut,c:'#ffffff',iris:'#1b2a5c'});line(40,-86,62,-140,'#c9d6ee',8);dot(62,-146,12,frac(T*1.1)<.5?'#ff5a4a':'#ffd0c0');done()}
// ===== NEW ZEALAND: bờ biển và lưới điện giản lược từ kinh vĩ độ
const NZ_N=[[172.7,-34.45],[173.4,-34.9],[174.3,-35.2],[174.6,-35.9],[174.9,-36.8],[175.4,-36.5],[175.9,-36.9],[176.2,-37.6],[177,-37.95],[178.55,-37.7],[178,-38.7],[177.9,-39.2],[176.9,-39.4],[177,-39.7],[176.2,-40.9],[175.3,-41.6],[174.7,-41.35],[175,-40.8],[175,-39.95],[174.3,-39.6],[173.75,-39.3],[174.1,-39],[174.65,-38.7],[174.8,-38.1],[174.7,-37.6],[174.4,-37],[174.1,-36.4],[173.4,-35.5],[173,-35.1]],
 NZ_S=[[172.7,-40.5],[173.05,-41.2],[173.9,-40.8],[174.3,-41.1],[174.3,-41.75],[173.7,-42.4],[172.8,-43.2],[173.1,-43.75],[172.5,-43.9],[171.3,-44.4],[171,-45.1],[170.7,-45.85],[169.8,-46.45],[168.3,-46.6],[167.5,-46.3],[166.6,-46.2],[166.5,-45.7],[167.8,-44.6],[169,-43.9],[170.9,-42.7],[171.5,-41.75],[172.1,-41.2],[172.1,-40.75]];
const NUT=[[168.4,-46.3],[170.4,-45.8],[170.2,-44.6],[171.2,-44.3],[172.5,-43.5],[171.6,-42.6],[173.2,-41.4],[173.9,-41.6],[174.9,-41.1],[175.6,-40.3],[174.3,-39.2],[176.7,-39.5],[176,-38.7],[177.8,-38.6],[175.3,-37.8],[176.1,-37.75],[174.8,-37],[174.3,-35.9]],
 CANH=[[0,1],[0,2],[1,2],[2,3],[3,4],[2,4],[4,5],[4,6],[6,7],[7,8],[8,9],[9,10],[9,11],[9,12],[11,12],[11,13],[12,14],[10,14],[12,15],[14,15],[14,16],[16,17]];
const nzP=(p,s)=>[(p[0]-172.4)*.755*s,(-p[1]-40.6)*s];
function banDoNZ(x,y,s,o={}){const {p=1,dat='#1d6f7e',vien='#7ff0cf',day='#ffd257',rung=0,toi=()=>1}=o;at(x,y);for(const A of[NZ_N,NZ_S]){g.beginPath();A.forEach((q,i)=>{const k=nzP(q,s);i?g.lineTo(...k):g.moveTo(...k)});g.closePath();fill(dat);pen(vien,4)}
  CANH.forEach(([a,b],i)=>{const k=clamp(p*CANH.length-i);if(k<=0)return;const A=nzP(NUT[a],s),B=nzP(NUT[b],s),z=toi(i);line(A[0],A[1],lerp(A[0],B[0],k),lerp(A[1],B[1],k),mix('#2c5a70',day,z),6);if(z>.5&&k>=1){const u=frac(T*.5+i*.37);dot(lerp(A[0],B[0],u),lerp(A[1],B[1],u),5,'#ffffff')}});NUT.forEach((q,i)=>{const k=outBack(p*CANH.length*1.02-i*1.15),A=nzP(q,s);if(k>0){glow(A[0],A[1],26,day,.5);dot(A[0]+rung*3*sin(T*30+i),A[1],9*k,'#fff3b8')}});done()}
// ===== ĐỒNG HỒ TREO có quả lắc
function dongHo(x,y,r,h,o={}){const {c='#5a2430',m='#fff4d8',kim='#3a1520'}=o;if(o.lac){at(x,y+r*.8,.16*sin(T*3.4));line(0,0,0,r*1.35,M5.dong2,8);dot(0,r*1.4,r*.26,M5.dong);done()}dot(x+5,y+8,r*1.18,'#00000030');dot(x,y,r*1.18,c);dot(x,y,r,m);for(let i=0;i<12;i++){const a=i*TAU/12;line(x+cos(a)*r*.8,y+sin(a)*r*.8,x+cos(a)*r*.92,y+sin(a)*r*.92,kim,i%3?3:7)}if(h!=null){const a=h/12*TAU-PI/2,b=frac(h)*TAU-PI/2;line(x,y,x+cos(a)*r*.5,y+sin(a)*r*.5,kim,r*.11);line(x,y,x+cos(b)*r*.74,y+sin(b)*r*.74,kim,r*.07)}dot(x,y,r*.09,M5.ruou)}

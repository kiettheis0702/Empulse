// ---------- DÂN LÀNG: đầu to, mũi to, áo chuông viền răng cưa. Gốc tọa độ = chỗ chân chạm đất (hoặc chỗ ngồi) ----------
const NG={
 la:{da:'#f3ae7c',toc:'#a63a2c',ao:'#3cc0a0',vien:KEM,quan:'#1f6f74',kieu:'choi'},              // KẺ KHÁC NGƯỜI: áo bạc hà, chỏm tóc đỏ dựng
 ba:{da:'#eea27a',toc:'#efe3d2',ao:'#a63f45',vien:VANG,quan:'#5a2438',kieu:'khan',khan:'#f2b04c'},
 rau:{da:'#e2895d',toc:'#4a2230',ao:'#d9763f',vien:KEM,quan:'#5f2b36',kieu:'rau'},
 bim:{da:'#ffc296',toc:'#d98a34',ao:'#7a4a86',vien:'#ffd9a0',quan:'#43264f',kieu:'bim'},
 xoan:{da:'#b96a48',toc:'#2b1622',ao:'#f0b04a',vien:'#a63f45',quan:'#7a3a2c',kieu:'xoan'},
 hoi:{da:'#f7b48c',toc:'#8a4a34',ao:'#5f7f3f',vien:KEM,quan:'#3c4a2c',kieu:'hoi'},
 be:{da:'#ffc59c',toc:'#6b3326',ao:'#ee8f8a',vien:KEM,quan:'#8a3a4c',kieu:'be'},
 lao:{da:'#f3ae7c',toc:'#f4ead9',ao:'#3cc0a0',vien:KEM,quan:'#1f6f74',kieu:'choi',gia:1}};
function canhTay(x,y,u,v,b,ao,da,w=28){const L=max(56,hypot(u-x,v-y)/1.96),d=max(1,hypot(u-x,v-y)),a=atan2(v-y,u-x),k=clamp(d/(2*L),-1,1),q=a+b*Math.acos(k),ex=x+cos(q)*L,ey=y+sin(q)*L;g.save();g.lineCap=g.lineJoin='round';
  line(ex,ey,u,v,da,w*.72);g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.lineTo(lerp(ex,u,.42),lerp(ey,v,.42));pen(ao,w);g.lineCap='butt';line(lerp(ex,u,.42),lerp(ey,v,.42),lerp(ex,u,.6),lerp(ey,v,.6),mix(ao,KEM,.6),w+1);g.restore()}
function banTay(x,y,da,r=16,nam=0){if(nam){g.save();g.lineCap='round';for(let i=0;i<4;i++)line(x-13,y-14+i*10,x+13,y-13+i*10,i%2?da:lite(da,.07),11);for(let i=0;i<3;i++)line(x-10,y-9+i*10,x+13,y-8+i*10,dark(da,.24),2);g.restore();return}dot(x,y,r,da);g.save();fade(.35);curve(x-r*.4,y+r*.5,x,y+r*.8,x+r*.5,y+r*.4,dark(da,.5),3);g.restore()}
function dauNguoi(c,o){const {look=[.4,0],smile=.5,open=0,mood=0,shut,ria=0,tai=0,t=T,seed=0,ho=0}=o,da=tai?mix(c.da,'#a9cf8e',tai*.75):c.da,dt=dark(da,.16),K=c.kieu,h=c.toc;
  // tóc sau
  if(K==='bim'){for(const d of[-1,1]){const sw=6*sin(t*3+seed+d);g.save();g.lineCap='round';for(let i=0;i<4;i++)oval(d*(66+i*3)+sw*i*.5,-34+i*26,17-i*2,17,i%2?dark(h,.15):h);dot(d*76+sw*2,68,9,'#ee5a4a');g.restore()}oval(0,-66,76,66,h)}
  else if(K==='khan'){oval(-6,-62,78,72,c.khan);path('M-66-30Q-104-6-92 34Q-60 18-46-6Z',dark(c.khan,.2))}
  else if(K==='xoan'){for(let i=0;i<9;i++){const a=PI*.86+i/8*PI*1.28;dot(cos(a)*62,-64+sin(a)*58,28,i%2?h:lite(h,.08))}}
  else if(K==='hoi'){oval(-4,-52,74,46,h)}else if(K==='rau'){oval(0,-68,74,62,h)}else oval(-2,-66,70,62,h);
  dot(-58,-50,15,dt);dot(-57,-50,8,dark(da,.3));
  oval(4,-56,64,60,da);clip(()=>g.ellipse(4,-56,64,60,0,0,TAU),()=>{path('M30-120C90-100 90 0 24 10C60-20 60-90 30-120Z',alpha(dark(da,.4),.22))});
  g.save();fade(.55);oval(-22,-34,15,10,tai?'#8fbf7a':'#ff6f5f');oval(54,-34,11,9,tai?'#8fbf7a':'#ff6f5f');g.restore();
  const n=eyesN(16,-66,14,{look,mood,shut:shut??blink(t,seed*1.1+.4),bc:dark(h,.25)});
  if(K==='rau'||c.gia){const hh=c.gia?h:h;path('M-54-46C-58 10-24 44 14 42C52 40 70 6 64-42C52-22 34-30 16-28C-6-30-30-20-54-46Z',hh);path('M16-28C34-30 52-22 64-42C70 6 52 40 14 42C44 20 40-10 16-28Z',dark(hh,.14));for(let i=0;i<3;i++)curve(-20+i*20,4,-16+i*18,20,-8+i*14,30,dark(hh,.22),4)}
  mouth(18,-22,30,{smile,open,c:'#4a1626'});
  path('M14-62C36-60 46-44 40-34C32-24 12-26 8-38Z',dt);oval(30,-46,7,5,lite(da,.45),-.4);
  if(K==='la'||K==='choi'){for(const [a,b]of[[-14,-46],[-24,-40],[-8,-38],[50,-46],[58,-40]])dot(a,b,2.6,dark(da,.34))}
  if(ria>0){g.save();fade(ria);path('M-6-27C2-42 14-38 19-34C26-40 42-40 46-26C36-18 28-24 19-24C10-22 2-18-6-27Z','#ffffff');g.restore()}
  // tóc trước
  if(K==='choi'){path('M-60-70C-52-112-6-124 26-116C52-112 66-92 66-78C44-94 20-92-6-92C-30-90-44-84-60-70Z',h);const sw=.09*sin(t*3.1+seed);at(6,-108,sw);path('M-18 6C-30-30-14-66 26-84C18-66 26-58 44-62C34-34 26-10 20 6Z',h);path('M2 4C-4-26 6-54 26-84C18-66 26-58 44-62C34-34 26-10 20 6Z',dark(h,.18));path('M-14 4C-34-14-38-36-28-52C-18-36-6-24 0 0Z',lite(h,.15));done()}
  else if(K==='khan'){path('M-64-64C-58-124 62-128 70-66C40-92-24-92-64-64Z',c.khan);path('M-64-64C-24-92 40-92 70-66L68-56C36-80-26-80-62-52Z',KEM);for(let i=0;i<7;i++)dot(-46+i*17,-72-10*sin((i+.5)/7*PI),3.4,'#a63f45');path('M-34-74Q-20-84 4-84L-4-76Q-22-76-34-68Z',h)}
  else if(K==='bim'){path('M-64-56C-64-120 66-128 68-60C50-92 18-96 2-104C-14-92-44-86-64-56Z',h);line(2,-122,2,-100,dark(h,.3),4)}
  else if(K==='xoan'){for(let i=0;i<6;i++)dot(-46+i*21,-104-9*sin(i/5*PI),20,i%2?h:lite(h,.08));path('M-54-86Q8-108 66-86L66-78Q8-98-54-78Z','#ee5a4a')}
  else if(K==='rau'){path('M-62-60C-64-126 68-130 68-64C48-84-30-92-62-60Z',h)}
  else if(K==='hoi'){path('M-58-62C-66-84-52-92-46-94C-44-78-50-66-52-50Z',h);oval(-14,-104,20,9,'#ffffff44',-.4)}
  else if(K==='be'){path('M-58-66C-56-116 60-122 64-72C40-94-20-96-58-66Z',h);for(let i=0;i<3;i++)curve(4,-112,-6+i*10,-134,-14+i*18,-146,h,8)}
  if(tai>.3){g.save();fade(tai);for(let i=0;i<2;i++){const k=frac(t*.9+i*.5+seed);oval(-44+i*96,-92+k*40,5,9,'#a8f0ff')}g.restore()}}
function eyesN(x,y,r,o){const {look,mood,shut,bc}=o;for(const d of[-1,1]){eye(x+d*r*1.55,y,r,{look,shut});const by=y-r*1.75-(mood>0?mood*7:0),q=mood<0?-mood*8:0;curve(x+d*r*1.55-r*.95,by+(d>0?q:-q*.2)+(mood>0&&d<0?mood*6:0),x+d*r*1.55,by-r*.5,x+d*r*1.55+r*.95,by+(d<0?q:-q*.2)+(mood>0&&d>0?mood*6:0),bc,6.5)}}
// pose: dung | di | chay | ngoi. lh, rh = điểm tay (gốc ở hông). cam/camT = vẽ đồ trong tay phải/trái. bung = 0..1 đèn xưởng (null = không hiện)
function dan(id,x,y,s,o={}){const c={...NG[id],...(o.c||{})},{t=T,dir=1,pose='dung',sp=1.9,lean=0,nod=0,om=0,bung=null,seed=0,tai=0,bong=1,rung=0,nay=0}=o,w=t*sp*TAU+seed*2.1,chay=pose==='chay',di=pose==='di',ngoi=pose==='ngoi',mv=chay||di;
  const A=chay?58:32,bob=chay?-abs(sin(w))*20:di?-abs(sin(w))*7:0,tho=mv?0:1.6*sin(t*2.1+seed),hip=ngoi?0:-70+bob,da=tai?mix(c.da,'#a9cf8e',tai*.7):c.da;
  at(x+(rung?rung*3*sin(t*50+seed):0),y,0,s*dir,s);if(!ngoi&&bong)softShadow(0,4,96,16,.34);
  for(const d of[-1,1]){const xa=d<0,qc=xa?dark(c.quan,.22):c.quan;let fx,fy;g.save();g.lineCap=g.lineJoin='round';
    if(ngoi){const sw=9*sin(t*2.2+d*1.2+seed);g.beginPath();g.moveTo(d*24,-8);g.lineTo(d*27+30,14);g.lineTo(d*27+28+sw*.6,62);pen(qc,30);fx=d*27+30+sw;fy=88;line(d*27+28+sw*.6,60,fx,fy,nay?qc:da,nay?26:20)}
    else{const q=w+(d>0?0:PI);fx=mv?A*cos(q):d*24;fy=mv?-max(0,-sin(q))*(chay?46:22)-8:-8;const hx=d*18,hy=hip+4,L=chay?45:41,dd=min(hypot(fx-hx,fy-hy),2*L-.5),a=atan2(fy-hy,fx-hx),b=a-Math.acos(clamp(dd/(2*L),-1,1)),kx=hx+cos(b)*L,ky=hy+sin(b)*L;line(kx,ky,fx,fy,nay?qc:da,nay?26:20);g.beginPath();g.moveTo(hx,hy);g.lineTo(kx,ky);g.lineTo(lerp(kx,fx,.35),lerp(ky,fy,.35));pen(qc,28)}
    path(`M${fx-15} ${fy+11}V${fy-8}Q${fx} ${fy-14} ${fx+13} ${fy-7}Q${fx+32} ${fy-2} ${fx+30} ${fy+11}Z`,nay?(xa?'#d9d3e4':'#fffaf0'):xa?'#4a2230':'#5f2b34');g.restore()}
  at(0,hip,lean,1,1+tho*.004);const L=o.lh||(om?[-16+3*sin(t*9),-62]:mv?[-58-24*sin(w),-46]:[-74,-32]),R=o.rh||(om?[24+3*sin(t*9+1),-56]:mv?[52+30*sin(w),-52]:[80,-32]);
  const truoc=om||o.lhT;if(!truoc){canhTay(-36,-124,L[0],L[1],1,dark(c.ao,.24),da);if(o.camT){g.save();g.translate(L[0],L[1]);o.camT();g.restore()}banTay(L[0],L[1],dark(da,.08))}
  path('M-62 14C-78-50-58-132-34-146Q0-158 34-146C58-132 80-50 66 14Q0 32-62 14Z',c.ao);path('M18-151C56-134 80-50 66 14Q46 22 24 24C50-40 46-112 18-151Z',dark(c.ao,.18));
  if(nay){path('M-65 0Q0 20 69 0L66 14Q0 32-62 14Z',dark(c.ao,.22));oval(0,-146,31,13,c.vien);path('M-34-34H34V-6Q0 6-34-6Z',dark(c.ao,.1));line(-10,-138,-12,-108,KEM,4);line(12,-138,14,-112,KEM,4)}
  if(!nay)path('M-66-12Q0 8 70-12L66 14Q0 32-62 14Z',c.vien);if(!nay)clip(()=>{poly2([[-70,-14],[74,-14],[70,34],[-66,34]])},()=>{for(let i=0;i<9;i++){const u=-60+i*15.5,yy=13+8*sin((i+.5)/9*PI);poly([[u-7,yy+4],[u,yy-13],[u+7,yy+4]],dark(c.ao,.12))}});
  if(!nay)path('M-30-147L2-104L34-147L24-150L2-122L-20-150Z',c.vien);
  if(bung!=null)cuaBung(4,-62,38,bung,{t});else if(!nay){path('M-71-40Q0-22 74-40L74-28Q0-8-71-28Z',dark(c.quan,.1));path('M-6-27h22v16h-22z',VANG)}
  if(om){for(let i=0;i<2;i++){const k=frac(t*1.4+i*.5+seed);g.save();fade((1-k)*.8);curve(-20+i*60-(8+k*16),-96-k*8,-20+i*60,-110-k*20,-12+i*60+(8+k*16),-96-k*8,KEM,4);g.restore()}}
  at(2,-146+tho,nod);dauNguoi(c,{...o,t,seed,tai});done();
  if(truoc){canhTay(-38,-122,L[0],L[1],1,dark(c.ao,.14),da);if(o.camT){g.save();g.translate(L[0],L[1]);o.camT();g.restore()}banTay(L[0],L[1],da,16,o.camT)}
  canhTay(38,-122,R[0],R[1],o.rb??(R[1]<-72?1:-1),c.ao,da);if(o.cam){g.save();g.translate(R[0],R[1]);o.cam();g.restore()}banTay(R[0],R[1],da,16,o.cam);
  done();done()}
// ---------- bò làng: sừng cong hình đàn lia ----------
function bo(x,y,s,o={}){const {c='#a5512f',t=T,dir=1,di=0,gay=0,bung=null,look=[.3,.2],cui=0,open=0,seed=0,smile=.4}=o,dt=dark(c,.24),w=t*1.2*TAU+seed;at(x,y,0,s*dir,s);softShadow(0,6,230,26,.35);
  for(const [lx,xa,p]of[[-120,1,0],[96,1,PI],[-86,0,PI],[128,0,0]]){const f=di?26*cos(w+p):0,l=di?-max(0,-sin(w+p))*20:0;g.save();g.lineCap='round';line(lx,-120,lx+f*.4,-64,xa?dt:c,40);line(lx+f*.4,-64,lx+f,-20+l,xa?dt:c,28);box(lx+f-17,-24+l,36,24,NAU,6);g.restore()}
  const sw=18*sin(t*1.7+seed);g.save();g.lineCap='round';curve(-176,-210,-226,-180,-214+sw,-104,dt,11);oval(-214+sw*1.1,-92,12,24,NAU);g.restore();
  const g1=gay?14:0;path(`M-186-206C-190-256-130-262-60-${246-g1}C0-${240-g1} 70-262 140-252C186-240 186-130 150-112C80-${84+g1*3} -80-${84+g1*3} -150-108C-184-120-184-170-186-206Z`,c);path('M-172-140C-100-104 90-104 172-150C172-120 160-114 150-110C80-86-80-86-150-108C-164-116-170-126-172-140Z',dt);
  path('M-110-246C-60-262-30-230-52-196C-80-160-130-180-128-214Z',KEM);path('M20-250C60-256 84-226 60-206C34-190 6-214 20-250Z',KEM);
  if(gay){for(let i=0;i<4;i++)curve(10+i*26,-218,0+i*26,-170,14+i*26,-128,alpha(dt,.8),7);curve(-150,-228,-130,-216,-112,-232,alpha(dt,.8),6)}
  path('M-64-100Q-52-62-30-66Q-8-62 2-102Z','#ffb3a0');for(let i=0;i<3;i++)box(-52+i*17,-74,9,20,'#ff9484',4);
  if(bung!=null)cuaBung(20,-166,50,bung,{t});
  at(150,-222,cui+.03*sin(t*1.9+seed));path('M-30-26C-10-60 30-66 60-46L84 40C60 60 10 40-24 20Z',c);
  g.save();g.lineCap='round';for(const d of[-1,1]){g.beginPath();g.moveTo(62+d*24,-56);g.bezierCurveTo(62+d*92,-70,62+d*74,-140,62+d*36,-168);pen(d<0?'#e9d3ac':KEM,17);g.beginPath();g.moveTo(62+d*50,-140);g.quadraticCurveTo(62+d*48,-156,62+d*36,-168);pen(NAU,12)}g.restore();
  at(62,-30);for(const d of[-1,1]){at(d*50,-6,d*(.35+.12*sin(t*2.6+d)));oval(d*22,0,30,14,dt);oval(d*22,2,19,7,'#ffb3a0');done()}
  path('M-48-30C-46-62 46-62 48-30C50 10 40 50 34 78C24 104-24 104-34 78C-40 50-50 10-48-30Z',c);path('M-14-52C-8-20-14 20-20 50H20C14 20 8-20 14-52Z',KEM);path('M-40 62C-46 104-22 118 0 118C22 118 46 104 40 62C20 44-20 44-40 62Z','#ffc6ae');oval(-16,82,6,8,NAU);oval(16,82,6,8,NAU);mouth(0,100,30,{smile,open,c:NAU});
  eyes(0,4,14,{gap:4.1,look,seed,bc:NAU,mood:o.mood||0});path('M-20-52Q0-26 20-52Q10-70 0-62Q-10-70-20-52Z',dt);xoan(0,-34,9,DAT2,4,1.6);done();done();done()}
// ---------- BÌNH GỐM KỂ CHUYỆN: dải tranh quay quanh thân. ve(u0) vẽ tranh trong khung rộng 1100, cao 260, gốc giữa ----------
function binhGom(x,y,s,o={}){const {ve,c=DAT2,xoay=0,vo=0,day=1}=o;at(x,y,0,s);softShadow(0,392,300,40,.5);
  const than=()=>{g.moveTo(-130,-360);g.bezierCurveTo(-150,-300,-330,-250,-380,-60);g.bezierCurveTo(-410,130,-230,330,-150,390);g.lineTo(150,390);g.bezierCurveTo(230,330,410,130,380,-60);g.bezierCurveTo(330,-250,150,-300,130,-360);g.closePath()};
  for(const d of[-1,1]){g.beginPath();g.moveTo(d*122,-330);g.bezierCurveTo(d*300,-400,d*360,-240,d*300,-190);pen(dark(c,.3),44);g.beginPath();g.moveTo(d*122,-330);g.bezierCurveTo(d*290,-388,d*346,-250,d*298,-196);pen(d<0?lite(c,.1):dark(c,.12),26)}
  oval(0,-366,146,30,dark(c,.45));clip(than,()=>{box(-420,-400,840,820,c);
    // vành trên
    for(let i=0;i<22;i++){const a=frac(i/22+xoay*.5)*2-1,px=sin(a*PI/2);line(px*150-4,-330,px*160,-286,NAU,8*cos(a*PI/2)+1)}line(-300,-276,300,-276,NAU,9);
    for(let i=0;i<14;i++){const a=(frac(i/14+xoay*.5)*2-1)*PI/2,k=cos(a);at(sin(a)*318,-222,0,max(.05,k),1);xoan(0,0,32,NAU,8,2);done()}
    box(-420,-170,840,300,KEM);line(-420,-170,420,-170,NAU,12);line(-420,130,420,130,NAU,12);
    if(ve){g.save();g.beginPath();g.rect(-420,-164,840,288);g.clip();g.translate(0,-20);ve();g.restore()}
    for(let i=0;i<20;i++){const a=(frac(i/20+xoay*.5)*2-1)*PI/2,k=cos(a),px=sin(a)*350;poly([[px-34*k,196],[px,146],[px+34*k,196]],NAU)}line(-420,204,420,204,NAU,8);line(-420,226,420,226,NAU,5);
    for(let i=0;i<12;i++){const a=(frac(i/12+xoay*.5)*2-1)*PI/2,k=cos(a),px=sin(a);poly([[px*270-30*k,240],[px*270+30*k,240],[px*160,386]],i%2?DATT:dark(c,.25))}
    g.save();g.globalCompositeOperation='multiply';box(-420,-400,840,820,hgrad(-400,400,'#a86a5a','#fff6ea','#ffffff','#e0a78e','#8f4a48'));g.restore();
    oval(-230,-60,26,130,'#ffffff3a',.12)});
  path('M-146-372Q0-336 146-372Q146-352 132-346Q0-316-132-346Q-146-352-146-372Z',lite(c,.12));done()}
// hình vẽ kiểu gốm đen: nét nâu trên nền kem
function hinhGom(kieu,x,y,s,o={}){const {c=NAU,t=T,seed=0,dir=1,bung=null}=o;at(x,y,0,s*dir,s);g.lineCap=g.lineJoin='round';
  if(kieu==='chay'){const w=t*9+seed;at(0,-abs(sin(w))*6);line(-6,-40,-34*cos(w),-2,c,9);line(-6,-40,34*cos(w),-2,c,9);path('M-24-34L-8-98H14L26-34Z',c);line(10,-90,26,-64,c,8);line(26,-64,2,-58,c,8);line(-6,-90,-20,-66,c,8);line(-20,-66,0,-56,c,8);dot(12,-116,18,c);path('M26-120l14 7l-14 6z',c);dot(16,-120,4,KEM);line(-20,-46,20,-46,KEM,3);done()}
  else if(kieu==='ngoi'){path('M-24-34L-10-98H12L26-34Z',c);line(14,-36,34,-32,c,10);line(34,-32,32,0,c,9);line(8,-90,34,-76,c,8);line(34,-76,40,-96,c,8);path('M32-116h22l-4 22h-14z',c);dot(8,-116,18,c);path('M22-120l12 6l-12 6z',c);path('M4-130Q-2-156 22-160Q12-148 18-132Z',c);dot(12,-120,4,KEM);line(-20,-46,22,-46,KEM,3)}
  else if(kieu==='dung'){line(-10,-36,-12,-2,c,10);line(10,-36,12,-2,c,10);path('M-26-32L-12-98H12L26-32Z',c);line(-10,-90,-30,-60,c,8);line(10,-90,30,-60,c,8);dot(0,-116,18,c);path('M12-120l14 6l-14 6z',c);dot(6,-120,4,KEM);line(-20,-46,20,-46,KEM,3)}
  else if(kieu==='nha'){path('M-52 0V-54H52V0Z',c);path('M-74-48L-24-112H24L74-48Z',c);path('M-12 0V-30Q0-42 12-30V0Z',KEM);for(let i=0;i<3;i++)line(-50+i*10,-62-i*14,50-i*10,-62-i*14,KEM,3)}
  else if(kieu==='bui'){for(let i=0;i<7;i++){const a=PI+i/6*PI;at(cos(a)*16,-10,a+PI/2);path('M0 0Q18-40 0-84Q-18-40 0 0Z',c);line(0,-10,0,-66,KEM,3);done()}}
  else if(kieu==='bo'){path('M-60-66C-20-78 20-74 54-70L58-30L46-30V0H34V-28H-36V0H-48V-30C-62-34-64-50-60-66Z',c);path('M48-72L76-78L88-54L76-46L54-52Z',c);curve(66,-78,52,-104,70,-114,c,6);curve(76,-76,96,-98,80,-114,c,6);curve(-60,-62,-76,-46,-70,-22,c,5);dot(72,-66,3.4,KEM);line(-40,-52,36,-52,KEM,3)}
  if(bung!=null&&bung>0){glow(0,-66,34,'#ff9a2a',.9*bung);dot(0,-66,11*bung,VANG)}done()}

// ===== VẬT VÀ NHÂN VẬT RIÊNG CỦA "BA CÁI KẾT" =====
const cap=(x)=>clamp(x);
// ---------- thiên hà: thân xoắn vẽ sẵn một lần, mặt và mũ vẽ sống ----------
const TH={hong:['#5c1a63','#d4488e','#ff9fc0','#fff0dc'],lam:['#17356e','#3d8de0','#a5e2ff','#fdfbe6'],cam:['#7a2540','#f0713f','#ffc06b','#fff3cf'],ngoc:['#0d4a55','#27a893','#a6f0cf','#fffbe0'],tim:['#35206e','#8a5ce6','#d2b4ff','#fff1e6'],vang:['#7d3f16','#e79a28','#ffe07a','#fffbe6'],bac:['#36405f','#8496bd','#dbe6f7','#ffffff'],bong:['#1a0614','#34101f','#4f1a2c','#64243a']};
function canhXoan(a0,th,r0,b,wm,c,N=46){const A=[],B=[];for(let i=0;i<=N;i++){const k=i/N,q=a0+k*th,r=r0*exp(b*k*th),w=wm*pow(sin(PI*pow(k,.62)),.8)*(.45+.75*k);A.push([cos(q)*(r+w/2),sin(q)*(r+w/2)]);B.push([cos(q)*(r-w/2),sin(q)*(r-w/2)])}poly([...A,...B.reverse()],c)}
function xoan(m,sao=1){return layer('xoan-'+m+sao,640,640,()=>{const c=TH[m];g.translate(320,320);dot(0,0,300,rgrad(0,0,40,300,alpha(c[1],.55),alpha(c[0],.5),alpha(c[0],0)));
  for(let j=0;j<2;j++){const a=j*PI;canhXoan(a,5.1,58,.31,104,c[0]);canhXoan(a+.12,4.9,58,.31,70,c[1]);canhXoan(a+.22,4.5,58,.31,30,c[2]);canhXoan(a+1.45,3.1,74,.36,34,alpha(c[1],.8));canhXoan(a+1.55,2.8,74,.36,13,alpha(c[2],.9))}
  if(sao)for(let i=0;i<120;i++){const j=i%2,k=pow(rand(i+3),.7),q=j*PI+k*5+.35*(rand(i*3)-.4),r=58*exp(.31*k*5)+50*(rand(i*7)-.5);dot(cos(q)*r,sin(q)*r,1.5+3.4*rand(i*5),i%4?c[3]:c[2])}
  dot(0,0,104,rgrad(0,0,20,104,c[3],alpha(c[2],.85),alpha(c[1],0)))})}
function dia(x,y,r,m,o={}){const {rot=0,ng=0,sy=.62,a=1,sao=1}=o;if(r<=0||a<=0)return;at(x,y,ng);g.scale(1,sy);g.rotate(rot);fade(a);g.drawImage(xoan(m,sao),-r*1.02,-r*1.02,r*2.04,r*2.04);done()}
function muTH(k,r){const L='#ffd166',D='#8c1230';
  if(k==='chop'){at(0,-r*.42,-.08,r/100);oval(0,0,78,16,'#22123d');path('M-50 0L-44-98Q0-112 44-98L50 0Q0 14-50 0Z','#2d1a52');path('M-49-20Q0-6 49-20L50-2Q0 13-50-2Z','#e8425a');path('M18-104Q34-102 44-98L50 0Q36 7 24 9Z','#1c0f38');done()}
  else if(k==='hoa'){at(0,-r*.4,.06,r/100);oval(0,4,104,22,'#d9a441');oval(0,-2,100,18,'#ffd98a');path('M-56-4Q-50-60 0-62Q50-60 56-4Q0 12-56-4Z','#ffcf6e');path('M-56-6Q0 10 56-6L54-22Q0-6-54-22Z','#e8425a');for(let i=0;i<5;i++){const a=i/5*TAU;dot(46+cos(a)*13,-22+sin(a)*13,10,'#ff9fc0')}dot(46,-22,8,'#fff3cf');done()}
  else if(k==='len'){at(0,-r*.36,0,r/100);path('M-62 0Q-60-76 0-78Q60-76 62 0Z','#2aa79b');for(let i=-2;i<3;i++)curve(i*22,-4,i*20,-50,i*8,-74,'#1c7f78',5);box(-68,-12,136,26,'#ffe3a8',13);dot(0,-84,17,'#ffe3a8');done()}
  else if(k==='no'){at(-r*.3,-r*.5,-.3,r/100);path('M0 0Q-54-40-58 0Q-54 40 0 0Q54-40 58 0Q54 40 0 0Z','#ff4f79');dot(0,0,13,'#c7224d');done()}
  else if(k==='kinh'){at(0,-r*.04,0,r/100);box(-58,-20,50,36,'#ffffff',8);box(8,-20,50,36,'#ffffff',8);box(-52,-14,38,25,'#ff3b55',5);box(14,-14,38,25,'#24c8e8',5);box(-9,-10,18,8,'#ffffff');done()}
  else if(k==='kinhtron'){at(0,-r*.04,0,r/100);ring(-29,0,26,'#3b1d2e',6);ring(29,0,26,'#3b1d2e',6);line(-4,-3,4,-3,'#3b1d2e',6);done()}
  else if(k==='chuong'){at(0,-r*.42,.1,r/100);path('M-60 0Q-56-66 0-68Q56-66 60 0Z','#ff8a3d');box(-78,-8,156,16,'#d9622a',8);done()}}
// nhân vật thiên hà. r = bán kính đĩa. tay: [[x,y],[x,y]] tọa độ riêng (đơn vị r=100)
function thienHa(x,y,r,m='hong',o={}){const {t=T,rot=t*.18,ng=-.18,look=[0,0],smile=.6,open=0,mood=0,brow,mu,mu2,tay,shut,sy=.6,quang=.35,a=1,nuoc=0,mieng=1,ngu=0,tilt=0,c=TH[m]}=o;if(r<=0||a<=0)return;at(x,y,tilt);fade(a);if(quang)glow(0,0,r*1.5,c[1],quang);dia(0,0,r,m,{rot,ng,sy});
  const f=r*.4;if(tay)tay.forEach((q,i)=>{const d=i?1:-1;limb(d*r*.52,r*.1,q[0]*r/100,q[1]*r/100,r*.42,r*.42,-d*.9,c[1],r*.085);dot(q[0]*r/100,q[1]*r/100,r*.085,c[2])});
  dot(0,0,f*1.12,alpha(c[1],.55));dot(0,0,f,rgrad(-f*.3,-f*.35,0,f*1.3,c[3],c[2],mix(c[2],c[1],.6)));oval(-f*.62,f*.26,f*.17,f*.1,alpha('#ff5b7d',.5));oval(f*.62,f*.26,f*.17,f*.1,alpha('#ff5b7d',.5));
  const sh=ngu?1:(shut??blink(t,x*.013+y*.007+r));eyes(0,-f*.1,f*.25,{gap:2.5,look,mood,brow,shut:sh,iris:'#2a0f35',bc:'#2a0f35'});if(mieng)mouth(0,f*.36,f*.52,{smile,open,c:'#4a1230'});
  if(nuoc){const q=frac(t*.7);for(const d of[-1,1]){g.save();fade(nuoc*(1-q));oval(d*f*.36,f*.1+q*f*.9,f*.09,f*.14,'#8fe3ff');g.restore()}}
  if(mu)muTH(mu,r);if(mu2)muTH(mu2,r);if(ngu)for(let i=0;i<2;i++){const q=frac(t*.4+i/2);g.save();fade(sin(q*PI));path(`M${r*.5+q*r*.3} ${-r*.5-q*r*.5}h${r*.16}l${-r*.16} ${r*.18}h${r*.16}`,'#ffffff',r*.035);g.restore()}done()}
// ---------- bỏng ngô ----------
function bongHoa(x,y,r,seed=1,rot=0,c=['#fff6dc','#ffe3a0','#f2b84b']){at(x,y,rot+rand(seed)*6,r/50);dot(4,8,38,c[2]);for(let i=0;i<5;i++){const a=i/5*TAU+rand(seed+i);dot(cos(a)*26,sin(a)*24,21+7*rand(seed+i*3),i%2?c[0]:c[1])}dot(0,-2,22,c[0]);dot(-10,-14,12,'#fffdf4');oval(7,9,8,6,c[2]);done()}
function hopBong(x,y,s,o={}){const {rot=0,day=1,t=T,nhin=0}=o;at(x,y,rot,s);softShadow(0,150,130,22,.3);
  if(day>0)for(let i=0;i<22;i++){const u=i%8,v=floor(i/8);bongHoa(-98+u*28+(v%2)*13,-128-v*26*day+8*sin(i*2),25,i+4)}
  const T0=[[-118,-128],[118,-128],[88,150],[-88,150]];poly(T0,'#fff4e2');clip(()=>poly2(T0),()=>{for(let i=0;i<4;i++){const a=-118+i*2*33.7+16,b=a+33.7,q=.745;poly([[a,-130],[b,-130],[b*q,152],[a*q,152]],'#e23a4e')}poly([[40,-130],[130,-130],[130,152],[24,152]],'#7a0f3830');box(-130,-130,260,18,'#ffffff55')});
  g.beginPath();g.moveTo(-122,-128);for(let i=0;i<7;i++){const a=-122+i*34.86;g.quadraticCurveTo(a+17.4,-160,a+34.86,-128)}g.lineTo(118,-108);g.lineTo(-118,-108);g.closePath();fill('#ffffff');dot(0,14,46,'#ffd166');dot(0,14,36,'#fff4e2');spark(0,14,24,'#e23a4e');done()}
// ---------- HẠT BẮP: diễn viên đóng thế trong cả ba phim. gốc ở giữa thân, cao khoảng 200 ----------
function hatBap(x,y,s,o={}){const {t=T,rot=0,look=[0,0],smile=.5,open=0,mood=0,shut,do:nong=0,phong=0,mu,lh,rh,lf,rf,chan=1,gian=0,moHoi=0,kinh,khan,sx=1}=o;at(x,y,rot,s*(1+phong*.12)*sx,s*(1+phong*.08));
  const C=mix('#ffc22e','#ff7a2a',nong),D=mix('#e08a12','#c9371d',nong),L=mix('#ffe27a','#ffc27a',nong);
  if(chan){const a=lf||[-34,132],b=rf||[34,132];limb(-26,74,a[0],a[1],34,34,.6,'#7a3b12',11);limb(26,74,b[0],b[1],34,34,-.6,'#7a3b12',11);for(const q of[a,b])oval(q[0]+6,q[1]+2,17,9,'#3b1d2e')}
  const l=lh||[-104,30+6*sin(t*2)],r=rh||[104,30+6*sin(t*2+1)];limb(-62,14,l[0],l[1],36,36,.9,'#c9760f',11);
  if(khan)path(`M52 52Q${110+10*sin(t*2)} ${50+12*sin(t*1.6)} ${150+14*sin(t*2)} ${84+16*sin(t*1.6)}L${138+14*sin(t*2)} ${112+16*sin(t*1.6)}Q96 84 46 80Z`,dark(khan,.15));
  path('M0-104C40-92 84-30 84 26C84 72 48 96 0 96C-48 96-84 72-84 26C-84-30-40-92 0-104Z',D);path('M-6-100C32-88 70-28 70 22C70 64 40 84-4 84C-48 84-80 64-80 22C-80-28-42-90-6-100Z',C);path('M-30-62C-54-34-66-6-64 22C-62 36-52 36-50 22C-48-6-36-32-18-54Z',L);path('M-32 80Q0 50 32 80Q18 96 0 96Q-18 96-32 80Z','#fff0c4');
  if(gian)for(let i=0;i<3;i++)curve(-20+i*20,60,-10+i*14,20,-24+i*24,-20,alpha('#b85a10',gian),4);
  oval(-46,24,12,8,'#ff5b5b77');oval(40,24,12,8,'#ff5b5b77');eyes(-3,-4,19,{gap:2.7,look,mood,shut:shut??blink(t,3),bc:'#5a2a10',iris:'#3b1408'});mouth(-3,32,32,{smile,open,c:'#5a1a10'});
  if(moHoi)for(let i=0;i<4;i++){const q=frac(t*.8+i/4);g.save();fade(moHoi*sin(q*PI));path(`M${[-60,52,-30,66][i]} ${-40+q*70+i*8}q-10 16 0 20q10-4 0-20z`,'#a8ecff');g.restore()}
  if(kinh)at(-3,-6+kinh*0,0),box(-52,-18,46,32,'#1b1030',11),box(4,-18,46,32,'#1b1030',11),box(-10,-12,18,8,'#1b1030'),poly([[-44,-12],[-28,-12],[-40,8],[-48,4]],'#ffffff44'),poly([[12,-12],[28,-12],[16,8],[8,4]],'#ffffff44'),done();
  if(khan){path('M-76 44Q0 84 76 44L78 66Q0 108-74 68Z',khan);path('M-76 44Q0 84 76 44L77 52Q0 92-76 52Z',lite(khan,.25))}
  if(mu==='baohiem'){path('M-74-30C-76-108-34-134 0-134C34-134 74-108 72-30Q0-58-74-30Z','#e23a4e');path('M14-133C48-126 74-100 72-30Q56-37 40-41C44-80 36-116 14-133Z','#a81f3a');path('M-20-134Q0-138 18-134L22-48Q0-51-22-48Z','#ffffff');box(-82,-40,164,14,'#7a1230',7)}
  if(mu==='den'){path('M-60-48C-60-112-30-128 0-128C30-128 60-112 60-48Q0-66-60-48Z','#ffb52e');box(-70,-58,140,14,'#e08a12',7);dot(0,-90,18,'#fff7c9');glow(0,-90,70,'#fff0a0',.6)}
  limb(62,14,r[0],r[1],36,36,-.9,'#e09018',11);dot(l[0],l[1],11,'#ffe27a');dot(r[0],r[1],11,'#ffe27a');done()}
// ---------- "BẠN": áo vàng, tóc xù ----------
const BAN={skin:'#d98a5f',hair:'#2a1746',top:'#ffb52e',leg:'#2d4a8a'};
const ban=(x,y,s,o={})=>folk(1,x,y,s,{...o,c:BAN,bun:false});
// tay của bạn nhìn từ mắt bạn: gốc ở cổ tay, bàn tay hướng lên. nam = ngón cái khép
function tayBan(x,y,s,rot=0,o={}){const {dir=1,nam=1,truoc=0,tro=0,S='#d98a5f',D='#b8694a',L='#eda77c',ao='#ffb52e',aoT='#dd8a1c'}=o;at(x,y,rot,s*dir,s);if(tro&&!truoc){box(-22,-232,38,160,S,19);box(-22,-232,17,160,L,9);box(-14,-226,20,26,'#ffd3b0',9)}
  if(!truoc){path('M-74 430L-60 60Q0 30 62 60L84 430Z',ao);path('M10 44Q40 46 62 60L84 430H20Z',aoT);box(-72,36,146,44,'#fff0c4',20);path('M-56 44C-72-20-70-70-40-104C0-124 46-112 60-70C70-30 64 10 56 44Z',S);path('M10 48C50 20 60-50 40-104C70-86 74-30 56 44Z',D)}
  else for(let i=0;i<4;i++){const y0=-112+i*36;box(-86+i*4,y0,96-i*5,33,i%2?S:L,17);box(-80+i*4,y0+5,24,15,'#ffd3b0',8)}
  done()}
// ---------- CÁI NÚM. v: -1 kéo · 0 giữ nguyên · 1 đẩy hết cỡ ----------
function num(x,y,r,v,o={}){const {t=T,c=['#7b4a14','#d9942c','#ffd37a'],sang=1}=o;at(x,y,0,r/100);const A=-PI/2;
  for(let i=-8;i<=8;i++){const a=A+i*.27,on=v>0?i>=0&&i<=v*8:i<=0&&i>=v*8;const cc=i===0?'#fff6d5':i>0?'#ff7a3d':'#4fd8ff';line(cos(a)*128,sin(a)*128,cos(a)*(i%4?146:158),sin(a)*(i%4?146:158),on?cc:'#ffffff3a',i%4?7:11);if(on&&i&&sang)glow(cos(a)*146,sin(a)*146,24,cc,.6)}
  dot(6,12,112,'#00000055');dot(0,0,112,c[0]);dot(-3,-4,106,c[1]);for(let i=0;i<30;i++){const a=i/30*TAU+v*1.9;line(cos(a)*96,sin(a)*96,cos(a)*108,sin(a)*108,c[0],6)}dot(0,0,88,lgrad(-60,-70,60,70,c[2],c[1],c[0]));dot(0,0,78,lgrad(60,70,-60,-70,c[2],c[1],mix(c[1],c[0],.4)));
  at(0,0,v*2.16);box(-10,-80,20,64,'#7a1230',10);box(-6,-78,7,56,'#ff5a6e',4);done();oval(-34,-46,26,11,'#ffffff66',-.7);done()}
// ---------- dải phim ----------
function daiPhim(x,y,w,n,ve,o={}){const {h=w*.62,c='#1c0f22',cuon=0,le=.17}=o;const H1=h*(1+le*2),W1=w*n;g.save();g.translate(x,y);box(0,0,W1,H1,c);for(let i=0;i<n;i++){g.save();g.translate(i*w+w*.04,h*le);g.beginPath();g.roundRect(0,0,w*.92,h,w*.03);g.clip();ve(i,w*.92,h);g.restore();for(let j=0;j<4;j++){const X=i*w+(j+.5)*w/4-w*.045;box(X,h*le*.26,w*.09,h*le*.46,'#ffeccb',w*.018);box(X,H1-h*le*.72,w*.09,h*le*.46,'#ffeccb',w*.018)}}g.restore()}
// ---------- CÁI MÁY (tưởng là máy chiếu). gốc ở tâm thân máy, ống kính quay sang phải ----------
function may(x,y,s,o={}){const {t=T,quay=t*1.2,den=1,rot=0,cuon=1,than='#23635a'}=o;at(x,y,rot,s);const D=dark(than,.3),L=lite(than,.2);
  path('M-60 120L-150 420H-110L-10 130Z','#3d1b2c');path('M60 120L150 420H110L10 130Z','#2c1220');path('M-18 120V420H18V120Z','#4d2438');
  for(const[X,Y,R,d]of[[-104,-196,112,1],[104,-212,124,1]]){dot(X+5,Y+8,R,'#00000040');dot(X,Y,R,'#241026');if(cuon)dot(X,Y,R*.8,'#6e3a4c');for(let i=0;i<18;i++)ring(X,Y,R*(.34+.46*i/18),'#3a1a2e',1.5);at(X,Y,quay*d);for(let i=0;i<5;i++){at(0,0,i/5*TAU);oval(0,-R*.55,R*.17,R*.25,'#120716');done()}done();ring(X,Y,R*.97,'#d9942c',R*.09);dot(X,Y,R*.2,'#ffd37a');dot(X,Y,R*.09,'#7b4a14')}
  box(-190,-96,380,226,D,26);box(-190,-100,368,214,than,26);box(-176,-88,340,22,L,11);for(let i=0;i<6;i++)box(-160+i*18,40,9,52,D,4);
  box(178,-56,70,112,'#d9942c',10);box(178,-56,70,28,'#ffd37a',10);path('M248-70L318-92V92L248 70Z','#2a1230');path('M248-70L318-92V-40L248-30Z','#4a2350');oval(320,0,30,94,'#120716');oval(322,0,24,78,'#2b6f9e');oval(324,-6,17,58,'#7fe0ff');oval(328,-26,7,16,'#ffffff');
  dot(-128,-34,24,'#120716');const b=den*(.55+.45*sin(t*5));dot(-128,-34,17,mix('#5a0f1e','#ff2b43',b));glow(-128,-34,70,'#ff2b43',.7*b);done()}
// chấm đèn đỏ nhỏ của máy ở cuối rạp: manh mối
const denDo=(x,y,r=7)=>{const b=.5+.5*sin(T*5);dot(x,y,r*1.5,'#1a0610');dot(x,y,r,mix('#7a1026','#ff2b43',b));glow(x,y,r*7,'#ff2b43',.65*b)};
// ---------- NGÔI NHÀ: gốc giữa chân nhà ----------
function boNgBan(x,y,s,c='#5a2a3a',quay=0){at(x,y,0,s);path('M-46 60Q-44 6 0 4Q44 6 46 60Z',c);dot(0,-24,27,c);path('M-30-22C-34-58-8-64 8-58C30-58 34-34 28-16L20-30Q-6-34-22-28Z',c);path('M4-56Q16-72 28-66Q18-62 18-50Z',c);if(quay){oval(0,-20,20,22,'#d98a5f');eyes(0,-22,5,{gap:3,look:[0,-.2]});mouth(0,-10,13,{smile:.9})}
  poly([[8,20],[46,16],[42,60],[14,60]],'#fff4e2');poly([[17,19],[27,18],[27,60],[20,60]],'#e23a4e');poly([[36,17],[46,16],[42,60],[35,60]],'#e23a4e');for(let i=0;i<4;i++)dot(13+i*10,14-4*(i%2),7,'#fff0c4');done()}
function nha(x,y,s,o={}){const {rot=0,p={},sang=1,t=T,khoi=1,quay=0,ban:cb=1,re=0}=o,{tuong='#f3d9b8',tuongT='#d0a684',mai='#a8323f',maiT='#7a1f33',go='#6b3a3a',cua='#ffd65c'}=p;at(x,y,rot,s);
  if(khoi)for(let i=0;i<6;i++){const q=frac(i/6+t*.14);g.save();fade(.5*sin(q*PI));dot(66+q*90+12*sin(i*2+t),-300-q*170,14+30*q,p.khoi||'#ffffff');g.restore()}
  box(48,-306,38,90,maiT,4);box(42,-314,50,18,go,5);
  poly([[-112,6],[-106,-176],[100,-182],[112,6]],tuong);poly([[44,-181],[100,-182],[112,6],[52,6]],tuongT);poly([[-110,-60],[-106,-176],[100,-182],[102,-158]],alpha(maiT,.28));
  path('M-150-150Q-92-176-44-284Q4-304 66-288Q96-190 154-156Q142-142 126-146Q0-186-126-140Q-142-138-150-150Z',mai);path('M22-296Q48-294 66-288Q96-190 154-156Q142-142 126-146Q84-160 46-166Q44-240 22-296Z',maiT);for(let r=0;r<3;r++)for(let i=0;i<5-r*0;i++){const yy=-190-r*32,ww=92-r*20;if(i<4)curve(-ww+i*ww*.42,yy+(3-r),-ww+i*ww*.42+ww*.2,yy+16,-ww+i*ww*.42+ww*.42,yy,lite(mai,.18),4)}
  // cửa ra vào
  path('M62 6V-74Q62-96 80-96Q99-96 99-74V6Z',go);dot(70,-36,4,'#ffd65c');box(56,4,56,12,dark(go,.2),4);
  // ô cửa sổ sáng, có bạn trong đó
  if(sang>0)glow(-26,-94,210,cua,.5*sang);box(-84,-150,116,112,go,8);box(-76,-142,100,96,mix(dark(tuongT,.55),cua,sang),4);if(sang>.1){box(-76,-142,100,40,alpha('#fff6c9',.5*sang),4);if(cb)clip(()=>g.rect(-76,-142,100,96),()=>boNgBan(-26,-92,.78,p.bong||'#6e2f3d',quay))}box(-29,-142,5,96,alpha(go,.8));box(-94,-42,136,13,lite(go,.18),5);
  box(-82,-30,112,18,dark(mai,.1),5);for(let i=0;i<6;i++){dot(-74+i*19,-34,9,i%2?'#ffb3c4':'#ff6f7f');dot(-66+i*18,-28,7,'#3f8f6a')}
  if(re)for(let i=0;i<7;i++)curve(-90+i*30,6,-100+i*32,34,-84+i*30+8*sin(i),60+14*rand(i),go,7);done()}
// ---------- CẢNH NGỌN ĐỒI: cảnh mở đầu dùng chung cho cả ba phim ----------
const doiY=x=>880-262*exp(-pow((x-1190)/560,2))+26*sin(x*.0042);
const MAU_DOI={
 cam:{troi:['#0c3a4a','#1f6f74','#f08a3c','#ffc16b'],xa:['#1c5c66','#17485a'],doi:'#123a48',doiT:'#0c2a3a',sangDoi:'#e8843a',co:'#081e2c',cay:'#0f4250',cayS:'#c96a35',duong:'#2b5a60'},
 hong:{troi:['#4a0818','#a81226','#ef3b36','#ff9a7a'],xa:['#8a1428','#6b0f22'],doi:'#4e0a1c',doiT:'#360614',sangDoi:'#ff6a5a',co:'#24040e',cay:'#7a1228',cayS:'#ff5a4a',duong:'#8f2a36'},
 lam:{troi:['#101b2c','#22384f','#54718a','#a9c0cc'],xa:['#3b566d','#2c4359'],doi:'#1d3044',doiT:'#132233',sangDoi:'#8fb0c2',co:'#0b1624',cay:'#24394e',cayS:'#6f8fa3',duong:'#3a556b'},
 that:{troi:['#0b1240','#1c2a78','#4a3f9c','#c9699a'],xa:['#27307c','#1c2566'],doi:'#1a3a52',doiT:'#102840',sangDoi:'#5fb08c',co:'#081a30',cay:'#1f5a5c',cayS:'#6fc79a',duong:'#5a6f8c'}};
function cayGio(x,y,s,p,gio=0){at(x,y,.02*sin(T*1.6)+gio*.12,s);path('M-14 4Q-2-70-16-140Q-30-180-60-200L-52-208Q-20-196-4-168Q0-206 26-232L34-226Q12-196 10-150Q8-60 18 4Z',p.co);const w=T*(1+gio*3);for(const[a,b,r,c]of[[-70,-220,56,p.cay],[54,-250,64,p.cay],[-10,-276,78,p.cay],[-34,-262,44,p.cayS],[36,-286,34,p.cayS]])blob(a+gio*24*(1-b/-200*.2),b,r,c,{seed:a,amp:.09,sp:.5+gio,t:w});done()}
function ngonDoi(k,o={}){const p=MAU_DOI[k],{gio=0,ve,nhaO={},co=1,xaDx=0,hang=1,matDat}=o;bg(...p.troi);if(ve)ve();
  hills(720,p.xa[0],{amp:46,seed:3,dx:xaDx});hills(800,p.xa[1],{amp:52,seed:8,dx:xaDx*1.5});
  const D=[];for(let x=-300;x<=2300;x+=40)D.push([x,doiY(x)]);cayGio(800,doiY(800)+12,1.05,p,gio);
  poly([[-300,1500],...D,[2300,1500]],p.doi);g.beginPath();D.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));pen(p.sangDoi,9);
  if(matDat)matDat();path(`M1262 ${doiY(1262)+4}C1300 760 1080 770 1010 820C900 900 1060 960 860 1140H620C760 980 860 900 930 830C1010 760 1220 740 1238 ${doiY(1238)+4}Z`,p.duong);poly([[-300,1500],[-300,1010],[200,950],[700,1010],[1300,1020],[2300,930],[2300,1500]],p.doiT);
  if(hang)for(let i=0;i<11;i++){const x=120+i*62,y=doiY(x)+6;at(x,y,.05*sin(i*3));box(-5,-52,10,60,p.co,3);done();if(i<10){const u=x+62,v=doiY(u)+6;line(x,y-38,u,v-38,p.co,6);line(x,y-20,u,v-20,p.co,6)}}
  nha(1190,doiY(1190)+8,1.18,nhaO);if(co){grass(1100,p.co,{n:46,h:150,seed:4,w:22,t:T*(1+gio*2)});grass(1110,p.doiT,{n:30,h:90,seed:9,w:20,t:T*(1+gio*2)})}}
const CUA=[1190-26*1.18,0];CUA[1]=880-262+26*sin(1190*.0042)+8-94*1.18;       // tâm ô cửa sổ trong khung ngọn đồi
// ---------- RẠP: nhìn từ sau hàng ghế cuối ----------
const MAN=[330,96,1260,709];
function ghe(x,y,s,c='#5a1024'){at(x,y,0,s);box(-96,-150,192,420,c,46);box(-84,-140,168,400,lite(c,.09),38);for(let i=0;i<3;i++)for(let j=0;j<2;j++)dot(-42+i*42,-84+j*56,5,c);done()}
function dauKhan(x,y,s,i,sang='#ffd9a8',o={}){const {ng=0,muO=1}=o;at(x,y,.05*sin(T*.8+i*2)+ng,s);const cao=-190-26*rand(i);{const m=['hong','lam','cam','ngoc','tim','vang'][i%6];dot(0,cao,58,dark(TH[m][1],.35));dia(0,cao,126,m,{rot:T*.12+i,sy:.74,ng:.22*sin(i*1.7)});dia(0,cao,128,'bong',{rot:T*.12+i,sy:.74,ng:.22*sin(i*1.7),sao:0,a:.5})}ring(0,cao,101,alpha(sang,.75),6,-PI+.35,-.35);
  if(muO){const k=['chop','','len','no','','hoa','chuong'][i%7];if(k){g.save();g.translate(0,cao+4);muTH(k,96);g.restore()}}done();ghe(x,y,s)}
function khanPhong(ve,o={}){const {tat=1,sang='#ffcf9a',bui=1,hang=3,dau=0}=o;bg('#2a0614','#4a0d22','#1c0410');
  // tường, đèn vách, rèm hai bên
  for(let i=0;i<5;i++){poly([[-40+i*66,-40],[26+i*66,-40],[60+i*58,900],[-40+i*58,900]],i%2?'#6b1230':'#84183a');poly([[1960-i*66,-40],[1894-i*66,-40],[1860-i*58,900],[1960-i*58,900]],i%2?'#6b1230':'#84183a')}
  path('M-20-20H1940V60Q1700 150 1440 70Q1200 150 960 74Q720 150 480 70Q220 150-20 60Z','#a01f40');path('M-20 56Q220 146 480 66Q720 146 960 70Q1200 146 1440 66Q1700 146 1940 56V74Q1700 164 1440 84Q1200 164 960 88Q720 164 480 84Q220 164-20 74Z','#ffc857');
  const[X,Y,Wd,Hd]=MAN;glow(960,450,1000,sang,.3*tat);box(X-22,Y-22,Wd+44,Hd+44,'#ffc857',10);box(X-10,Y-10,Wd+20,Hd+20,'#1a0610',6);
  g.save();g.beginPath();g.rect(X,Y,Wd,Hd);g.clip();g.translate(X,Y);g.scale(Wd/W,Hd/H);ve();g.restore();if(tat<1){box(X,Y,Wd,Hd,alpha('#f4dcc0',(1-tat)*1))}
  // luồng sáng: chụm về phía máy ở cuối rạp, bụi trôi VỀ PHÍA MÁY (manh mối)
  if(bui&&tat>0){g.save();fade(.16*tat);poly([[X,Y],[X+Wd,Y],[X+Wd,Y+Hd],[1040,1300],[880,1300],[X,Y+Hd]],vgrad(Y,1200,alpha(sang,.1),sang));g.restore();for(let i=0;i<34;i++){const q=frac(rand(i)+T*.05*(.6+rand(i+9))),x=lerp(X+rand(i*3)*Wd,960,q),y=lerp(Y+rand(i*5)*Hd,1250,q);g.save();fade(tat*.7*sin(q*PI));dot(x,y,2+4*q,'#fff2d6');g.restore()}}
  for(let r=0;r<hang;r++){const s=[.62,.86,1.24][r],y=[880,1010,1210][r],st=[190,262,384][r],n=ceil2(W/st)+2;for(let i=0;i<n;i++)dauKhan((i-.5+(r%2)*.5)*st-60+dau*st,y+6*sin(T*1.1+i*3+r),s,i*3+r*5+2,sang)}}
const ceil2=x=>Math.ceil(x);
// ---------- áp phích ba phim ----------
function apPhich(k,x,y,w,o={}){const {rot=0,sang=1,ten=0}=o,h=w*1.42;at(x,y,rot,w/200);const hh=284;box(-108,-hh/2-8,216,hh+16,'#ffc857',8);const C=[['#0e4452','#f0772b','#ffc16b'],['#8a1024','#3f7fe0','#eaf6ff'],['#12202f','#4d6c84','#cfe2ea']][k];
  clip(()=>g.rect(-100,-hh/2,200,hh),()=>{box(-100,-hh/2,200,hh,vgrad(-hh/2,hh/2,C[0],C[1],C[2]));
   if(k===0){for(let i=0;i<7;i++){const a=i/7*TAU+.3;at(cos(a)*34,-10+sin(a)*34,a);poly([[0,-26],[46,-18],[60,14],[10,28]],i%2?'#123a48':'#1f6f74');done()}glow(0,-10,60,'#fff2c0',1);for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*84,-10+sin(a)*84,cos(a)*130,-10+sin(a)*130,'#fff2c0',5)}}
   if(k===1){for(let i=5;i>0;i--)ring(0,-4,i*26+6*sin(T*2+i),['#ffffff','#a5dcff','#4a8cf0','#d43a5a','#a81226'][i-1],9);dot(0,-4,19,'#fffbe0');for(let i=0;i<8;i++){const a=i/8*TAU;arrow(cos(a)*128,-4+sin(a)*128,cos(a)*76,-4+sin(a)*76,'#ffffff',6)}}
   if(k===2){dot(0,20,60,'#8fb0c2');dot(0,20,52,'#cfe2ea');for(let i=0;i<6;i++){at(0,20,i/6*TAU);line(0,0,0,-46,'#4d6c84',5);line(0,-28,-12,-42,'#4d6c84',5);line(0,-28,12,-42,'#4d6c84',5);done()}box(-100,96,200,60,'#12202f')}
   if(ten)text(0,hh/2-28,['THE RIP','THE CRUNCH','THE FREEZE'][k],k?29:36,{c:'#ffffff',w:900,max:184})});
  if(sang<1){g.save();fade(1-sang);box(-108,-hh/2-8,216,hh+16,'#12060f',8);g.restore()}done()}
// lớp phim cũ: xước và bụi, chỉ dùng trong phim
function xuoc(a=.5,seed=1){const f=max(0,floor(T*12));g.save();fade(a);for(let i=0;i<3;i++)if(rand(f+i*7+seed)>.55){const x=rand(f*3+i+seed)*W;box(x,-10,2.5,H+20,'#fff4d8')}for(let i=0;i<5;i++)dot(rand(f*5+i*3+seed)*W,rand(f*7+i+seed)*H,2+5*rand(f+i),i%2?'#fff4d8':'#0a0612');g.restore()}
const traiDatAnh=(k='xanh')=>layer('td-'+k,900,900,()=>earth(450,450,400,{spin:.18,atmo:null,...(k==='toi'?{sea:'#1a5a78',land:'#2f8f78'}:{})}));

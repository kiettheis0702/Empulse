// ===== VẬT VÀ NHÂN VẬT RIÊNG CỦA PHIM =====
const TOM='#ec4530',TOM2='#b4242e',TOM3='#ff7a55',CHAM='#2a3192',CHAM2='#171b5c',CHAM3='#0d1040',KEM='#fff2d8',KEM2='#f0d0a0',DONG='#f0a93c',DONG2='#b5661f';
const L0=(n,k)=>max(0,floor(n))%k;                                  // chỉ số an toàn, không bao giờ âm
// ---------- ĐẦU BẾP. Gốc tọa độ ở giữa hai bàn chân, cao khoảng 560 ----------
function bep(x,y,s=1,o={}){
  const {dir=1,look=[.3,0],smile=.7,open=0,mood=0,lean=0,soot=.35,nga=0,di=null,bob=0,ao=0,shut,lid=0,mo=0,kinh=0}=o,t=T,A1=o.bac?'#e6ecfa':KEM,A2=o.bac?'#aab6da':'#e8c89c',A3=o.bac?'#c2cce8':'#f3ddb4';
  at(x,y,0,s*dir,s);if(o.bong!==false)softShadow(0,6,128,24,.4);
  const wk=di!=null,w=wk?di*.052:0,hip=-88-(wk?abs(sin(w))*9:0)-bob;
  for(const d of[1,-1]){const q=w+(d>0?PI:0),fx=wk?46*cos(q):d*38,fy=wk?-max(0,sin(q))*30-10:-10,c=d>0?'#1b2168':'#262d86';if(o.ngoi){limb(d*36,hip,118+d*16,-64,62,66,-1,c,46);limb(118+d*16,-66,112+d*20,-10,30,30,-1,c,40);path(`M${88+d*20} 6h54q12-4 6-18q-12-16-34-14h-26z`,d>0?TOM2:TOM)}
    else{limb(d*36,hip,fx,fy-14,46,48,-1,c,48);path(`M${fx-28} ${fy+14}h64q12-4 6-20q-14-18-40-16h-30z`,d>0?TOM2:TOM);path(`M${fx-28} ${fy+14}h64q8-3 8-10h-72z`,'#4a0f2a')}}
  at(0,hip,lean);const br=1+.012*sin(t*2.3);g.scale(1,br);
  const LH=o.lh||[-128,-46+4*sin(t*2)],RH=o.rh||[128,-46+4*sin(t*2+1)];
  const tay=(sx,h,b,c1,c2,truoc)=>{const p=limb(sx,-166,h[0],h[1],82,82,b,c1,42);const a=atan2(p[1]+166,p[0]-sx);dot(p[0],p[1],21,o.gang||'#f0a878');dot(p[0]-6,p[1]-7,8,o.gang?lite(o.gang,.3):'#ffc79c');return p};
  const BL=o.bl??(LH[1]<-190?-1:1),BR=o.br??(RH[1]<-190?1:-1);if(!o.trTruoc)tay(-70,LH,BL,o.bac?'#9aa6cc':'#e3c49a');
  // thân
  path('M-74-186C-116-160-128-60-112 6C-104 44 104 44 112 6C128-60 116-160 74-186C40-204-40-204-74-186Z',A1);
  path('M30-199C62-200 116-166 122-70C126-20 116 24 88 34C60 42 44 40 44 40C84-20 86-140 30-199Z',A2);
  for(let i=0;i<3;i++)for(const d of[-1,1]){dot(d*24,-140+i*38,8,TOM2);dot(d*24-2,-142+i*38,4,'#ff9a78')}
  // tạp dề chàm
  path('M-108-30C-60-16 60-16 108-30C120-6 118 34 104 60C60 78-60 78-104 60C-118 34-120-6-108-30Z',CHAM);path('M44-20C70-22 92-25 108-30C120-6 118 34 104 60C86 68 60 72 40 73Z',CHAM2);box(-40,2,80,46,'#3d46b8',10);line(-32,12,32,12,'#8f97ff',3);line(18,8,30,-34,'#c9d2e8',6);oval(32,-40,9,13,'#e8eefc',.3);
  // khăn cổ
  path('M-58-190C-30-166 30-166 58-190L50-206H-50Z',TOM);path('M-6-172L-34-134L-6-140L4-120L16-172Z',TOM2);
  // đầu
  at(0,-262,o.dau||0);
  path('M-70-20C-92-8-90 30-66 34Z','#40203a');path('M70-20C92-8 90 30 66 34Z','#40203a');dot(-74,14,15,'#e08a5c');dot(74,14,15,'#d07a50');
  path('M-74-14C-78-84 78-84 74-14C82 74 34 84 0 84C-34 84-82 74-74-14Z','#f6b083');path('M34-62C76-46 80-10 76 16C78 72 34 84 4 84C54 66 66-4 34-62Z','#e39466');
  oval(-46,34,17,11,'#ff6d5a88');oval(46,34,17,11,'#ff6d5a77');
  if(soot>0){g.save();fade(min(1,soot*1.5));oval(-50,-6,20,11,'#4a2a3a99',.5);oval(38,54,24,9,'#4a2a3a88',-.4);if(soot>.6){oval(4,-34,40,12,'#4a2a3a88',.1);oval(56,4,14,24,'#4a2a3a88')}g.restore()}
  const E=min(1,abs(mood));eyes(8,-4,19,{gap:2.7,look,shut:shut??blink(t,3),lid,lidc:'#e39466'});
  for(const d of[-1,1]){const dy=mood<0?(d<0?-9:9)*0:0;const xx=8+d*26,yy=-38-mood*7;g.beginPath();g.moveTo(xx-19,yy+(mood<0?(d<0?-6:10)*E:(d<0?6:0)*E));g.quadraticCurveTo(xx,yy-9,xx+19,yy+(mood<0?(d<0?10:-6)*E:(d<0?0:6)*E));pen('#40203a',10)}
  oval(12,22,12,9,'#e07c50');mouth(10,42,44,{smile,open,c:'#5a1830',lw:7});
  if(mo>0)for(let i=0;i<2;i++){const u=frac(t*.7+i*.5);g.save();fade(mo*sin(u*PI));path('M0-14C10 0 10 12 0 12C-10 12-10 0 0-14','#8fe6ff');g.translate(0,0);oval(-64+i*130,-20+u*60,7,11,'#8fe6ff');g.restore()}
  if(kinh>0){g.save();fade(kinh);for(const d of[-1,1]){dot(8+d*30,-4,30,'#2a1a3a');dot(8+d*30,-4,23,'#6a3fd0');path(`M${-8+d*30}-14l22-6l-10 26z`,'#c9b0ff')}line(-70,-10,-50,-6,'#2a1a3a',9);line(68,-10,86,-6,'#2a1a3a',9);g.restore()}
  // mũ: phồng, cháy sém dần theo soot
  at(0,-58,-.05+nga+.03*sin(t*1.9));
  path('M-66-4C-120-40-122-116-66-122C-62-172 8-184 26-146C64-174 124-140 106-92C122-62 96-26 66-4Q0 18-66-4Z',A1);path('M26-146C64-174 124-140 106-92C122-62 96-26 66-4H20C70-46 76-112 26-146Z',A2);curve(-30,-28,-44,-70,-34,-104,'#e0bd90',5);curve(16,-28,20,-70,12,-112,'#e0bd90',5);
  if(soot>0){g.save();fade(min(1,soot*1.6));path('M-66-122C-62-172 8-184 26-146C10-150-4-140-14-128C-28-136-50-128-66-122Z','#4d2b3d');path('M106-92C120-66 104-40 88-26C84-50 92-70 80-84C88-92 98-92 106-92Z','#4d2b3d');if(soot>.5){path('M-20-140L-4-108L12-138L28-112L30-146C14-160-6-156-20-140Z','#2c1730');dot(56,-116,13,'#2c1730');dot(56,-116,8,CHAM2)}for(let i=0;i<3;i++)line(-60+i*30,-128-8*(i%2),-50+i*30,-122,'#ff8a3a',3);g.restore();
    for(let i=0;i<4;i++){const u=frac(t*.35+i/4);g.save();fade(.5*soot*sin(u*PI));dot(-20+22*sin(u*5+i)+i*18,-150-u*110,9+20*u,'#b9a8d8');g.restore()}}
  path('M-72-22Q0 2 72-22L68 14Q0 34-68 14Z',A1);path('M30-14Q54-17 72-22L68 14Q50 21 26 24Z',A2);line(-70,8,68,8,TOM,7);
  done();done();
  if(o.trTruoc)tay(-70,LH,BL,A3);
  const r=tay(70,RH,BR,A3);if(o.cam){g.save();g.translate(r[0],r[1]);o.cam();g.restore()}if(o.camL){g.save();g.translate(LH[0],LH[1]);o.camL();g.restore()}
  done();done()}
// ---------- GIÁM KHẢO BÓNG ĐÈN. Gốc ở mép bàn, giữa thân ----------
function denGK(x,y,s=1,o={}){const {lit=0,dir=1,look=[.1,.1],lid=.42,smile=-.25,open=0,mood=-.4,nghieng=0,shut,run=0,them=0}=o,t=T;const L=clamp(lit);
  at(x,y,0,s*dir,s);const LH=o.lh||[-150,-14],RH=o.rh||[150,-14];
  const tay=(sx,h,b)=>{limb(sx,-170,h[0],h[1],118,118,b,'#8f2369',46);const d=min(1,40/hypot(h[0]-sx,h[1]+170));const p=limb(sx,-170,h[0],h[1],118,118,b,'#0000',1);
    // găng trắng dài
    const mx=sx,my=-170;const dd=min(hypot(h[0]-mx,h[1]-my),235.5),a=atan2(h[1]-my,h[0]-mx),k=clamp(dd/236,-1,1),B=a+b*Math.acos(k),ex=mx+cos(B)*118,ey=my+sin(B)*118;line(lerp(ex,p[0],.12),lerp(ey,p[1],.12),p[0],p[1],KEM,38);line(lerp(ex,p[0],.2),lerp(ey,p[1],.2)+8,p[0],p[1]+8,'#e6cda6',14);dot(p[0],p[1],24,KEM);dot(p[0]-6,p[1]-8,10,'#ffffff');return p};
  if(L>0){glow(0,-480,700*L+60,'#ffdf5a',.8*L);glow(0,-480,360,'#fff3a0',.7*L)}const BL=o.bl??(LH[1]<-200?-1:1),BR=o.br??(RH[1]<-200?1:-1);
  if(!o.trTruoc)tay(-84,LH,BL);
  // áo choàng mận
  path('M-150 60C-150-90-130-196-60-214H60C130-196 150-90 150 60Z','#a82a78');path('M20-214H60C130-196 150-90 150 60H70C96-60 86-170 20-214Z','#7a1a5c');path('M-34-210L0-60L34-210Z','#5c1148');for(let i=0;i<3;i++)dot(0,-46+i*34,8,DONG);
  // vòng ngọc
  for(let i=0;i<9;i++){const a=PI*(.12+.76*i/8);dot(cos(a)*62,-206+sin(a)*52,9,i%2?'#ffe9c0':'#fff8e8')}
  // cổ xếp nếp
  at(0,-226,nghieng*.5);for(let i=0;i<13;i++){const a=-PI+(i+.5)*TAU/13;oval(cos(a)*84,sin(a)*25+4,27,19,i%2?KEM:'#f0d6ae',a)}oval(0,-2,78,24,'#dcb98c');
  // đầu bóng đèn
  at(0,-6,nghieng+(run?run*.03*sin(t*40):0));
  for(let i=0;i<4;i++){box(-40+i*1.5,-26-i*17,80-i*3,15,i%2?DONG2:DONG,7);box(-34+i*1.5,-24-i*17,26,5,'#ffe09a',3)}
  const OFF='#6f7cc0',c1=mix(OFF,'#ffd23a',L),c2=mix('#4a5599','#ffb01f',L),c0=mix('#a9b6ea','#fff6b8',L);
  const kinh='M-44-84C-52-124-142-160-142-256C-142-346-74-396 0-396C74-396 142-346 142-256C142-160 52-124 44-84Z';
  path(kinh,c2);path('M-44-84C-52-124-142-160-142-256C-142-346-74-396 0-396C56-396 104-368 126-322C118-200 40-170 20-84Z',c1);
  g.save();g.clip(P(kinh));g.save();fade(.35);path('M-116-300C-104-352-64-376-24-380C-60-350-86-316-92-270C-94-240-120-250-116-300Z',c0);g.restore();
  // dây tóc
  const fl=them>0?them*(.4+.6*abs(sin(t*23)*sin(t*9.1))):0,fc=mix(mix('#2f376e','#ff9a2a',fl),'#ffffff',L);if(fl>0)glow(0,-318,110,'#ff9a2a',.6*fl);line(-26,-90,-42,-296,mix('#39427f','#b36a10',L),7);line(26,-90,42,-296,mix('#39427f','#b36a10',L),7);g.beginPath();g.moveTo(-42,-296);for(let i=0;i<=40;i++){const u=i/40;g.lineTo(-42+84*u+13*sin(u*TAU*4),-318+13*cos(u*TAU*4)+4*sin(t*3))}g.lineTo(42,-296);pen(fc,9);g.restore();
  // mặt
  eyes(0,-222,27,{gap:3,look,lid:L>.5?0:lid,lidc:mix('#5561a8','#ffb928',L),shut:shut??blink(t,8)});for(const d of[-1,1]){for(let i=0;i<3;i++)line(d*(40+22+i*2),-236+i*9,d*(40+42+i*3),-250+i*12,'#1b0b3a',5);const yy=-268-(mood>0?10*mood:0);g.beginPath();g.moveTo(d*16,yy+(mood<0?12*-mood:2));g.quadraticCurveTo(d*42,yy-12,d*72,yy-(mood<0?6*-mood:-4));pen('#1b0b3a',9)}
  // kính gọng vàng
  for(const d of[-1,1]){g.beginPath();g.ellipse(d*41,-220,37,34,0,0,TAU);pen(DONG,7);line(d*74,-236,d*100,-256,DONG,7)}curve(-8,-222,0,-232,8,-222,DONG,7);
  mouth(0,-162,44,{smile,open,c:mix('#1b0b3a','#7a2a00',L),lw:8});if(o.son!==0&&open<.05)oval(0,-160,13,4,'#c93a6b');
  done();done();if(o.trTruoc)tay(-84,LH,BL);const r=tay(84,RH,BR);if(o.cam){g.save();g.translate(r[0],r[1]);o.cam();g.restore()}done()}
// nĩa hai răng, trông như phích cắm. Gốc ở giữa cán
function nia(x,y,s=1,r=0,o={}){at(x,y,r,s);path('M-9 110Q0 126 9 110L7-20H-7Z','#c8d2ee');path('M0 118Q8 118 9 110L7-20H0Z','#8f9bc8');path('M-36-20C-36-44 36-44 36-20C36 6 14 10 7 14H-7C-14 10-36 6-36-20Z','#dfe6fa');path('M8-38C30-36 36-32 36-20C36 6 14 10 7 14Z','#a5b0da');for(const d of[-1,1]){box(d*21-8,-104,16,76,'#f7d27a',6);box(d*21+1,-104,7,76,'#c98f2e',4);dot(d*21,-90,3.4,'#7a4a10')}if(o.tia>0){for(let k=0;k<2;k++){g.beginPath();g.moveTo(-20,-98);for(let i=1;i<5;i++)g.lineTo(-20+i*8.4,-98+(rand(i+k*7+floor(max(0,T)*14))-.5)*28);g.lineTo(20,-98);pen(k?'#ffffff':'#7fe6ff',k?3:7)}glow(0,-98,60*o.tia,'#7fe6ff',.8)}done()}
// bàn giám khảo. gốc: giữa mép trên
function banGK(x,y,s=1,o={}){at(x,y,0,s);path('M-430 10H430L392 400H-392Z',TOM2);path('M-430 10H430L424 70H-424Z','#8c1a2c');for(let i=0;i<9;i++){const a=-388+i*86.5;path(`M${a} 74h60l-4 300h-52z`,i%2?TOM:'#d43a2c')}box(-452,-16,904,42,KEM,16);box(-452,8,904,18,KEM2,9);for(let i=0;i<16;i++){const on=(L0(T*4,3)===i%3);dot(-410+i*54.6,48,11,on?'#fff3b0':'#ffb84a');if(on)glow(-410+i*54.6,48,34,'#ffd24a',.6)}
  if(o.nia!==false){path('M150-18L330-24L346-8L142-4Z','#ffffff');path('M142-4L346-8L342 0L146 4Z','#d8c4a4');nia(244,-22,.86,PI/2-.03)}
  if(o.chuong!==false){at(-330,-18);path('M-40 0C-40-48 40-48 40 0Z',DONG);path('M8-37C34-32 40-14 40 0H14C24-14 20-28 8-37Z',DONG2);box(-48,-4,96,10,DONG2,5);dot(0,-42,8,DONG);done()}done()}
// ---------- NỒI. Gốc ở giữa đáy. rộng 300, cao 210 ----------
function noi(x,y,s=1,o={}){const {c=TOM,mood=.6,look=[0,.3],sag=0,hole=0,hot=0,sup=1,tilt=0,smile=-.4,open=0,run=0,mat=true,shut,seo=0,vung=null,mau=['#ff8a1f','#ffd23a','#fff7c9']}=o,t=T;const C2=dark(c,.28),C3=lite(c,.32);
  at(x+(run?run*5*sin(t*43):0),y,tilt+(run?run*.02*sin(t*37):0),s);
  for(const d of[-1,1]){g.beginPath();g.moveTo(d*146,-150);g.bezierCurveTo(d*214,-168,d*214,-92,d*146,-104);pen(C2,24);g.beginPath();g.moveTo(d*146,-152);g.bezierCurveTo(d*208,-168,d*208,-98,d*146,-108);pen(C3,9)}
  const b=`M-156-206C-160-120-158-60-128-22C-108 4-60 ${2+sag*.6} 0 ${2+sag}C60 ${2+sag*.6} 108 4 128-22C158-60 160-120 156-206Z`;path(b,c);g.save();g.clip(P(b));path('M70-210H170V20H10C120-10 116-120 70-210Z',C2);path('M-140-190C-146-110-140-60-116-34C-100-40-110-120-100-196Z',C3);
  if(hot>0){g.save();fade(hot);box(-170,-90,340,120+sag,vgrad(-96,10+sag,alpha('#ffd23a',0),'#ffb02a','#fff3b0'));g.restore()}
  for(const [px,py] of(o.va||[])){box(px-22,py-18,44,36,lite(c,.12),6);for(const a of[[-15,-11],[15,-11],[-15,11],[15,11]])dot(px+a[0],py+a[1],3.4,KEM)}
  if(seo>0){g.save();fade(seo);path('M96-150L124-120L104-104L132-70L108-60L90-98L104-112L84-140Z','#3a1230');g.restore()}g.restore();
  if(hole>0){oval(0,sag*.8-2,70*hole,17*hole+sag*.09,'#ffd23a');oval(0,sag*.8,56*hole,11*hole+sag*.07,'#ffffff')}
  // miệng nồi
  oval(0,-206,166,36,C2);oval(0,-210,166,34,C3);oval(0,-208,150,27,'#3a0f2c');if(sup>0){g.save();g.beginPath();g.ellipse(0,-208,150,27,0,0,TAU);g.clip();oval(0,-208+(1-sup)*40,146,25,mau[0]);oval(-6,-206+(1-sup)*40,118,18,mau[1]);oval(-16+8*sin(t*2),-206+(1-sup)*40,64,9,mau[2]);g.restore()}
  if(mat){eyes(0,-124,21,{gap:3,look,shut:shut??blink(t,x*.01),mood:0});for(const d of[-1,1]){g.beginPath();g.moveTo(d*14,-160-(mood>0?10*mood:0));g.quadraticCurveTo(d*32,-168-(mood>0?4*mood:-6),d*54,-156+(mood>0?4*mood:-10));pen('#4a0f22',8)}mouth(0,-82,44,{smile,open,c:'#4a0f22',lw:8})}
  if(vung){at(vung[0],-214+vung[1],vung[2]||0);path('M-160 4C-150-60 150-60 160 4Z',c);path('M40-41C100-36 156-20 160 4H60C76-14 66-30 40-41Z',C2);box(-168,-2,336,14,C3,7);dot(0,-56,18,DONG);dot(-4,-61,7,'#ffe3a0');done()}
  if(o.moHoi>0)for(let i=0;i<3;i++){const u=frac(t*.8+i/3);g.save();fade(o.moHoi*sin(u*PI));oval(-104+i*104,-176+u*90,8,13,'#9fe9ff');g.restore()}done()}
// ---------- SÚP / PLASMA ----------
const VANG=['#ff6a1f','#ffb52a','#ffe75e','#fffbe0'],HONG=['#8a1fd0','#ff3f9e','#ff9ad0','#fff0fb'];
function plasma(x,y,r,o={}){const {c=VANG,seed=1,cold=0,mat=null,a=1,sy=1,tua=9,sp=1,amp=.1}=o,t=T*sp;if(r<=0)return;const K=i=>cold>0?mix(c[i],['#3b4a68','#5a6d8c','#8397b0','#b7c6d4'][i],cold):c[i];g.save();fade(a);
  if(cold<1)glow(x,y,r*1.95,K(1),.6*(1-cold));for(let i=0;i<tua;i++){const b=i/tua*TAU+t*.25+.3*sin(t+i*2),q=r*(1.02+.2*sin(t*2.3+i*1.7)),w=.24;g.beginPath();g.moveTo(x+cos(b-w)*r*.9,y+sin(b-w)*r*.9*sy);g.quadraticCurveTo(x+cos(b+.08)*q*1.02,y+sin(b+.08)*q*sy*1.02,x+cos(b+.3)*q*1.22,y+sin(b+.3)*q*1.22*sy);g.quadraticCurveTo(x+cos(b+.2)*q*.96,y+sin(b+.2)*q*.96*sy,x+cos(b+w)*r*.9,y+sin(b+w)*r*.9*sy);fill(K(0))}
  blob(x,y,r,K(0),{seed,t,amp,sy,n:16});blob(x-r*.02,y-r*.03,r*.86,K(1),{seed:seed+1,t:t*1.3,amp,sy,n:16});blob(x-r*.05,y-r*.05,r*.64,K(2),{seed:seed+3,t:t*1.6,amp:amp*1.3,sy,n:14});
  g.save();g.lineCap='round';for(let i=0;i<7;i++){const q=r*(.3+.09*i),b=t*(.7+.13*i)*(i%2?1:-1)+i*1.3;g.beginPath();g.ellipse(x,y,q,q*sy*.82,.3*i,b,b+1.1+.4*sin(t+i));pen(i%2?K(3):K(0),r*.035)}g.restore();blob(x-r*.06,y-r*.07,r*.34,K(3),{seed:seed+5,t:t*2,amp:amp*1.4,sy});
  if(mat)mat(x,y,r);g.restore()}
// dòng súp chảy theo danh sách điểm, bề rộng w
function dongSup(pts,w,o={}){const {c=VANG,t=T}=o;const P1=(k,q)=>{const n=pts.length,L=[],R=[];pts.forEach((p,i)=>{const a=pts[max(0,i-1)],b=pts[min(n-1,i+1)],h=atan2(b[1]-a[1],b[0]-a[0])+PI/2,m=w*k*(1+.16*sin(i*1.7-t*14+q)+.1*sin(i*.9-t*9));L.push([p[0]+cos(h)*m/2,p[1]+sin(h)*m/2]);R.unshift([p[0]-cos(h)*m/2,p[1]-sin(h)*m/2])});const A=[...L,...R];g.beginPath();g.moveTo(...A[0]);for(let i=1;i<A.length-1;i++)g.quadraticCurveTo(A[i][0],A[i][1],(A[i][0]+A[i+1][0])/2,(A[i][1]+A[i+1][1])/2);g.closePath()};
  P1(1.25,0);fill(alpha(c[0],.35));P1(1,1);fill(c[0]);P1(.74,2);fill(c[1]);P1(.46,3);fill(c[2]);P1(.18,4);fill(c[3])}
// ---------- HẠT ----------
function hat(x,y,r,k='p',o={}){const {face=true,look=[0,0],mood=0,smile=.2,open=0,rot=0,phong=0,shut}=o;const c={p:'#f2412f',n:'#f7e3bd',e:'#35d6ff'}[k]||k,C=dark(c,.26);at(x,y,rot,1+phong*.1,1-phong*.02);dot(0,0,r,C);dot(-r*.05,-r*.06,r*.93,c);clip(()=>g.arc(0,0,r*.98,0,TAU),()=>{g.save();fade(.5);g.beginPath();g.rect(-r,-r,2*r,2*r);g.arc(-r*.3,-r*.34,r*1.12,0,TAU,true);fill(C);g.restore()});oval(-r*.42,-r*.52,r*.24,r*.12,'#ffffffb0',-.6);
  if(k==='p'||k==='e'){const s=r*.15,yy=-r*.62;box(-s*1.5,yy-s*.42,s*3,s*.84,'#ffffff',s*.3);if(k==='p')box(-s*.42,yy-s*1.5,s*.84,s*3,'#ffffff',s*.3)}
  if(face){const q=k==='n'?'#5a3a2a':'#4a0a20';eyes(0,-r*.06,r*.19,{gap:2.7,look,shut:shut??blink(T,x*.013+r),iris:'#1b0b3a'});for(const d of[-1,1]){g.beginPath();g.moveTo(d*r*.1,-r*.3+(mood<0?r*.1:-r*.04));g.lineTo(d*r*.44,-r*.34-(mood<0?r*.08:-r*.05));pen(q,r*.075)}mouth(0,r*.36,r*.42,{smile,open,c:q});if(phong>0)for(const d of[-1,1])dot(d*r*.56,r*.26,r*.2*phong,'#ff9c86')}done()}
const KIEU={H:[['p',0,0]],D:[['n',.62,.16],['p',-.5,-.1]],T:[['n',.1,-.66],['n',.72,.36],['p',-.52,.22]],He:[['n',.52,-.56],['p',.62,.5],['n',-.62,.56],['p',-.5,-.5]]};
function nhan(x,y,r,k,o={}){at(x,y,o.rot||0);const a=KIEU[k];if(o.sang)glow(0,0,r*4*o.sang,'#ffe45e',.8);a.forEach(([q,u,v],i)=>hat(u*r,v*r,r*.86,q,{...o,rot:-(o.rot||0)+(o.lac||0)*sin(T*5+i),face:o.face===false?false:k==='He'?true:true}));done()}
// ---------- TRƯỜNG QUAY ----------
function _nguoiXem(x,y,s,i,tay){const da=['#ffb27d','#b9694c','#ffd0a1','#8b5148','#f39a72'][i%5],ao=['#ff6b4a','#4b57d8','#ffc24a','#36b8b0','#d8488f','#7a5bd8'][i%6],toc=['#2a1746','#50243a','#7a3a2a','#e0b04a','#1c123b'][(i*3)%5];at(x,y,0,s);if(tay)for(const d of[-1,1]){line(d*30,6,d*(44+8*(i%3)),-74-14*(i%2),ao,17);dot(d*(44+8*(i%3)),-82-14*(i%2),10,da)}path('M-46 60C-48 4-30-8 0-8C30-8 48 4 46 60Z',ao);path('M12-7C36-4 48 10 46 60H18C26 30 26 8 12-7Z',dark(ao,.22));if(i%3===0)oval(0,-40,35,34,toc);dot(0,-36,28,da);if(i%3===1)path('M-30-38C-34-76 34-76 30-38C18-54-14-56-30-38Z',toc);else if(i%3===2){path('M-27-46C-60-60-40-96-14-84C-4-104 34-98 30-78C52-72 44-46 27-46Z',KEM);box(-28,-52,56,12,KEM2,4)}else path('M-30-34C-34-74 34-74 30-34C16-52 0-56-30-34Z',toc);dot(-10,-36,3.6,'#1b0b3a');dot(11,-36,3.6,'#1b0b3a');if(tay){oval(0,-22,8,7,'#5a1830')}else curve(-8,-24,0,-18,8,-24,'#5a1830',3);done()}
function khanDai(o={}){const {hung=.3,y=0,toi=0,t=T}=o;const tay=hung>.6?1:0;for(let r=0;r<3;r++){const yy=430+r*92+y;g.save();for(const nua of[0,1]){const b=hung*16*abs(sin(t*(4.2+.5*r)+r*1.3+nua*1.9));stamp(`khan-${r}-${tay}-${nua}`,-40,yy-130-b,2000,230,()=>{g.translate(40,130);for(let i=0;i<20;i++){if(i%2!==nua)continue;_nguoiXem(i*103+(r%2)*50-20,0,.86+.1*r,i*7+r*3+1,tay)}})}
    g.restore();box(-60,yy+34,2040,66,['#2b2670','#332c86','#3b329a'][r]);box(-60,yy+34,2040,8,'#6a5fe0');for(let i=0;i<20;i++)dot(20+i*100+(r%2)*50,yy+66,6,'#ffcf6a')}if(toi>0){g.save();fade(toi);box(-60,250+y,2040,480,CHAM3);g.restore()}}
function denRoi(x,y,ang,o={}){const {c='#fff2b8',w=170,h=1100,a=.3}=o;at(x,y,ang);g.save();fade(a);poly([[-22,20],[22,20],[w,h],[-w,h]],vgrad(0,h,c,alpha(c,.0)));g.restore();path('M-34-34H34L42 22H-42Z','#23265e');path('M6-34H34L42 22H12Z','#141640');oval(0,24,42,12,c);box(-6,-62,12,30,'#3a3f8c');done()}
function gian(y=70,o={}){stamp('gian',-40,y-46,2000,92,()=>{g.translate(40,46);line(-60,-26,2000,-26,'#4a4fae',12);line(-60,26,2000,26,'#383c90',12);for(let i=0;i<34;i++){line(i*60-20,-26,i*60+10,26,'#41469f',7);line(i*60+10,26,i*60+40,-26,'#41469f',7)}})}
// vòm mặt trời phía sau sân khấu
function vom(o={}){const {x=960,y=660,k=1,sang=1}=o;at(x,y,0,k);for(let i=0;i<22;i++){const a=PI+(i+.5)/22*PI,b=PI/22*.36;poly([[cos(a-b)*560,sin(a-b)*560],[cos(a)*700,sin(a)*700],[cos(a+b)*560,sin(a+b)*560]],i%2?TOM:DONG)}
  const V=[[560,'#6a1748'],[540,TOM2],[500,TOM],[430,'#ff7a3d'],[360,'#ffb23e'],[290,'#ffd86e']];for(const[r,c]of V){g.beginPath();g.arc(0,0,r,PI,TAU);g.closePath();fill(c)}for(let i=0;i<27;i++){const a=PI+(i+.5)/27*PI,on=L0(T*5,3)===i%3;dot(cos(a)*520,sin(a)*520,10,on?'#fffbe0':'#ffcf5a');if(on)glow(cos(a)*520,sin(a)*520,34,'#ffe06a',.7*sang)}done()}
function sanTron(y=900,o={}){const {c1=KEM,c2='#f06a4a',rx=1150,ry=250}=o;stamp('san-'+c1+c2+rx+ry,960-rx-40,y-ry-20,rx*2+80,ry*2+160,()=>{g.translate(rx+40,ry+20);oval(0,70,rx,ry,CHAM3);oval(0,40,rx,ry,TOM2);oval(0,20,rx,ry,DONG);clip(()=>g.ellipse(0,0,rx,ry,0,0,TAU),()=>{box(-rx,-ry,2*rx,2*ry,c1);const N=16;for(let i=-N;i<N;i++)for(let j=0;j<7;j++)if((i+j)%2){const y0=-ry+2*ry*pow(j/7,1.35),y1=-ry+2*ry*pow((j+1)/7,1.35),k0=.55+.45*(y0+ry)/(2*ry),k1=.55+.45*(y1+ry)/(2*ry),w=rx/8;poly([[i*w*k0,y0],[(i+1)*w*k0,y0],[(i+1)*w*k1,y1],[i*w*k1,y1]],c2)}g.save();fade(.35);oval(0,ry*.9,rx,ry*.8,'#7a1a40');g.restore()})})}
function phimTruong(o={}){const {hung=.3,k=1,toi=0,san=true,vomK=1,vomY=660,khan=true,den=1}=o;bg(CHAM3,'#2a2378','#5a2f9a');for(let i=0;i<9;i++){g.save();fade(.35);box(-100+i*240,-200,120,1000,'#1a1a58');g.restore()}if(khan)khanDai({hung,toi:.12+toi*.5});vom({k:vomK,y:vomY});gian(64);if(den)for(let i=0;i<6;i++)denRoi(170+i*316,110,(.32-.128*i)+.12*sin(T*.7+i*1.4),{a:.24*den*(1-toi)});if(san)sanTron(960)}
// quầy bếp. gốc: giữa mép trên. lo = 0..1 lỗ thủng trên mặt
function quayBep(x,y,s=1,o={}){const {w=1000,lo=0,h=250,c=CHAM,lua=true}=o;at(x,y,0,s);box(-w/2+20,20,w-40,h,c,18);box(-w/2+20,20,w-40,46,dark(c,.3),12);const n=round(w/125);for(let i=0;i<n;i++){const a=-w/2+40+i*(w-80)/n,ww=(w-80)/n-14;box(a+7,84,ww,h-90,lite(c,.12),12);box(a+7,84,ww,14,lite(c,.26),7);if(i%3===1){box(a+18,116,ww-22,h-152,'#12144a',10);g.save();fade(.6+.3*sin(T*7+i));box(a+26,150,ww-38,h-196,'#ff8a2f',8);g.restore()}else dot(a+ww*.82,170,8,DONG)}
  box(-w/2,-14,w,40,KEM,14);box(-w/2,8,w,18,KEM2,9);if(lo>0){oval(0,2,110*lo,14*lo,'#3a0f2c');ring(0,0,1,'#0000',1);g.save();g.beginPath();g.ellipse(0,2,112*lo,15*lo,0,0,TAU);pen('#ff8a2f',7);g.restore()}
  done()}
function mayQuay(x,y,s=1,o={}){const {rot=0,c='#0f1140'}=o;at(x,y,0,s);line(0,40,-120,520,c,24);line(0,40,120,520,c,24);line(0,40,10,520,c,24);at(0,0,rot);box(-150,-90,300,150,c,22);box(-130,-76,120,22,'#2a2f86',8);path('M-150-50L-230-84V54L-150 22Z','#191c5c');oval(-232,-14,16,68,'#4b57d8');box(40,-150,120,70,c,12);box(54,-138,90,46,'#5fd8ff',6);dot(120,20,10,L0(T*2,2)?'#ff3b3b':'#5a1030');done();done()}
function dauKhan(y=1080,o={}){const {n=9,hung=.3,c='#14133f'}=o;for(let i=0;i<n;i++){const x=(i+.5)*W/n+30*sin(i*3),b=hung*22*abs(sin(T*4.4+i*1.7)),yy=y-b;at(x,yy,0,1.5+.2*(i%3));path('M-70 90C-72 10-40-4 0-4C40-4 72 10 70 90Z',c);dot(0,-34,36,c);if(i%3===0)path('M-32-50C-70-66-46-112-16-98C-4-120 38-112 34-90C58-84 50-52 30-50Z',c);if(i%3===1)dot(20,-70,20,c);if(hung>.6&&i%2)for(const d of[-1,1])line(d*46,20,d*66,-90,c,22);done()}}
function phaoGiay(n,t,o={}){const {seed=1,x0=0,w=W,sp=1}=o;if(t<0)return;for(let i=0;i<n;i++){const k=rand(seed+i),u=t*(.28+.25*rand(i+7))*sp-k*.9;if(u<0||u>1.25)continue;const x=x0+rand(seed+i*3)*w+50*sin(t*2+i),y=-60+u*1200;at(x,y,t*3+i,1,cos(t*6+i)||.1);box(-11,-7,22,14,[TOM,DONG,'#5fd8ff',KEM,'#d8488f'][i%5],3);done()}}
// tia điện biểu tượng
function tiaDien(x,y,s=1,o={}){const {c='#ffe14a',r=0}=o;at(x,y,r,s);path('M12-60L-34 10H-4L-14 60L36-14H4Z',dark(c,.35));path('M8-62L-38 8H-8L-18 58L32-16H0Z',c);path('M8-62L-38 8H-22L4-34Z',lite(c,.5));done()}
// thìa/vá múc: gốc ở tay cầm, chĩa theo r
function va(x,y,s=1,r=0,o={}){at(x,y,r,s);line(0,0,0,-190,'#8b98c8',15);line(-3,0,-3,-190,'#dfe6fa',6);path('M-52-196C-50-250 50-250 52-196C50-150-50-150-52-196Z','#aab6de');oval(0,-206,50,17,'#eef2ff');if(o.sup){oval(0,-205,42,12,'#ff8a1f');oval(-4,-206,28,7,'#ffe75e');glow(0,-206,80,'#ffb52a',.7)}done()}
// ---------- CÁP dưới gầm bàn ----------
function capDien(pts,w,o={}){const {c='#2b2f3e',t=T,sang=.6}=o;g.save();g.lineJoin='round';const v=()=>{g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length-1;i++)g.quadraticCurveTo(pts[i][0],pts[i][1],(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);g.lineTo(...pts[pts.length-1])};v();pen(dark(c,.45),w*1.1);v();pen(c,w);g.save();g.translate(-w*.06,-w*.2);v();pen(lite(c,.22),w*.3);g.restore();v();g.setLineDash([w*.12,w*.9]);g.lineDashOffset=-t*w*2.4;pen(alpha('#ffe14a',sang),w*.7);g.setLineDash([]);g.restore()}
// ---------- TOKAMAK mở nắp ----------
function tokamak(x,y,s=1,o={}){const {c=HONG,cuon=1,plas=1,mo=1}=o,t=T;at(x,y,0,s);const E=(rx,ry,yy,c1,w)=>{g.beginPath();g.ellipse(0,yy,rx,ry,0,0,TAU);pen(c1,w)};
  // nửa sau vỏ
  oval(0,40,640,250,'#1a2068');oval(0,20,620,236,'#2f3aa8');oval(0,14,560,200,'#141852');
  const cuonD=(a,truoc)=>{const cx=cos(a)*430,cy=sin(a)*150+4,k=.78+.3*(sin(a)*.5+.5),sx=max(.16,abs(cos(a+PI/2))*.35+.65*abs(cos(a)));at(cx,cy-20,0,k*sx*(cos(a)<0?-1:1),k);g.fillStyle=truoc?'#f0932c':'#b8621f';g.fill(P('M-108-170C-20-214 150-150 150 0C150 150-20 214-108 170ZM-76-128C-16-158 104-112 104 0C104 112-16 158-76 128Z'),'evenodd');g.beginPath();g.moveTo(-94,-150);g.bezierCurveTo(-14,-190,128,-130,128,0);pen('#ffd27a',12);done()};
  const N=14;if(cuon)for(let i=0;i<N;i++){const a=i/N*TAU+.12;if(sin(a)<0)cuonD(a,false)}
  if(plas>0){g.save();fade(plas);glow(0,0,560,c[1],.45);E(430,146,0,alpha(c[0],.8),150);E(430,146,-4,c[1],112);E(430,146,-8,c[2],66);E(430,146,-10,c[3],22);for(let i=0;i<26;i++){const a=i/26*TAU+t*1.6,b=a+.24;g.beginPath();g.moveTo(cos(a)*478,sin(a)*166-34*sin(i*1.9));g.quadraticCurveTo(cos((a+b)/2)*430,sin((a+b)/2)*146-10,cos(b)*384,sin(b)*126+34*sin(i*1.9));pen(i%2?c[3]:c[0],6)}g.restore()}
  // trụ giữa
  path('M-96-190H96V120C60 150-60 150-96 120Z','#5a68e0');path('M20-190H96V120C80 136 50 144 20 146Z','#343fb0');for(let i=0;i<6;i++)box(-96,-170+i*48,192,18,i%2?'#ffb23e':'#f08a2a',4);oval(0,-190,96,30,'#8f9bff');oval(0,-190,58,17,'#2c1470');
  if(cuon)for(let i=0;i<N;i++){const a=i/N*TAU+.12;if(sin(a)>=0&&mo<1.01&&(mo<=0||abs(cos(a))>.35+.0*mo))cuonD(a,true)}
  done()}
// nồi hỏng cũ, có lỗ thủng nham nhở ở bụng
function noiHong(x,y,s,r,c,i=0){at(x,y,r,s);noi(0,0,1,{c,sup:0,mat:false,sag:18});path('M-52-120L-24-146L6-128L40-142L58-104L36-70L48-44L6-34L-30-46L-60-72Z','#1b0c2c');path('M-52-120L-24-146L6-128L40-142L58-104L44-108L34-124L6-112L-22-128L-44-108Z',dark(c,.5));if(i%2)for(const d of[-1,1]){line(d*88-10,-134,d*88+10,-114,'#3a0f2c',6);line(d*88+10,-134,d*88-10,-114,'#3a0f2c',6)}done()}
// rèm nhung
function remNhung(o={}){const {c=TOM,x0=-60,x1=1980,y=-40,h=1000,n=16,mo=0}=o,ww=(x1-x0)/n;for(let i=0;i<n;i++){const nua=i<n/2?-1:1,k=nua<0?x0+i*ww*(1-mo):x1-(n-i)*ww*(1-mo),w=ww*(1-mo)+1,l=6*sin(T*.9+i);path(`M${k} ${y}H${k+w}V${y+h+l}Q${k+w/2} ${y+h+26+l} ${k} ${y+h+l}Z`,i%2?c:dark(c,.16));path(`M${k+w*.12} ${y}H${k+w*.34}V${y+h+6+l}H${k+w*.12}Z`,lite(c,.14));path(`M${k+w*.78} ${y}H${k+w}V${y+h+l}H${k+w*.78}Z`,dark(c,.34))}}
// MẶT TRỜI có mặt
function matTroi(x,y,r,o={}){const {look=[0,0],smile=.6,open=0,mood=0,shut,lid=0,mu=0,t=T,mat=true}=o;glow(x,y,r*1.8,'#ff8a2a',.55);g.save();g.translate(x,y);for(let k=0;k<2;k++){g.save();g.rotate(t*(k?-.09:.12));for(let i=0;i<20;i++){const a=i/20*TAU,q=r*(1.2+.07*sin(t*2+i*2.4)+(k?0:.08)),b=.15;g.beginPath();g.moveTo(cos(a-b)*r*.96,sin(a-b)*r*.96);g.quadraticCurveTo(cos(a-.02)*q*.98,sin(a-.02)*q*.98,cos(a+.1)*q,sin(a+.1)*q);g.quadraticCurveTo(cos(a+.12)*q*.9,sin(a+.12)*q*.9,cos(a+b)*r*.96,sin(a+b)*r*.96);fill(k?'#ffa52a':'#ff6a24')}g.restore()}g.restore();
  dot(x,y,r,rgrad(x-r*.25,y-r*.3,0,r*1.35,'#fff2a0','#ffcf3a','#ff9a26','#f2641e'));clip(()=>g.arc(x,y,r*.99,0,TAU),()=>{for(let i=0;i<18;i++){const a=rand(i+5)*TAU+t*.04,q=r*.93*sqrt(rand(i+19));g.save();fade(.3);oval(x+cos(a)*q,y+sin(a)*q,r*(.05+.12*rand(i)),r*.035,i%3?'#ff7a1f':'#fff3a0',a+1);g.restore()}});
  if(mat){for(const d of[-1,1])oval(x+d*r*.5,y+r*.2,r*.14,r*.085,'#ff5a3a77');eyes(x,y-r*.05,r*.15,{gap:3.6,look,lid,lidc:'#ffab2e',shut:shut??blink(t,5)});for(const d of[-1,1]){const X=x+d*r*.27,Y=y-r*.33-mood*r*.05;curve(X-r*.13,Y+(d<0?1:-1)*(mood<0?-r*.05:r*.03),X,Y-r*.06,X+r*.13,Y+(d<0?-1:1)*(mood<0?-r*.05:r*.03),'#8a2a12',r*.045)}mouth(x,y+r*.3,r*.34,{smile,open,c:'#8a2a12'})}
  if(mu>0){at(x-r*.1,y-r*.78,-.16,r/200*mu);path('M-120 20C-70-120 60-190 190-110C120-130 90-80 118 26Z',CHAM);path('M40-138C90-152 140-140 190-110C120-130 90-80 118 26H60C70-40 60-100 40-138Z',CHAM2);for(let i=0;i<5;i++)spark(-50+i*34,-30-26*(i%3),11,'#ffd86e');box(-136,8,270,40,KEM,20);dot(196+6*sin(t*2),-100,26,KEM);done()}}
// bát sứ đựng súp sao
function batSup(x,y,s=1,o={}){const {sang=1,cold=0}=o;at(x,y,0,s);if(sang>0)glow(0,-110,260*sang,'#ffb52a',.8*sang);if(sang>0&&o.qua!==false)plasma(0,-124,64*sang,{sy:.8,tua:8,cold});path('M-120-110C-112-30-60-6-46 0H46C60-6 112-30 120-110Z',KEM);path('M40-110H120C112-30 60-6 46 0H10C50-20 60-60 40-110Z','#e6c795');path('M-114-84Q0-56 114-84L110-66Q0-38-110-66Z',TOM);box(-50,-6,100,14,'#e6c795',5);g.save();g.beginPath();g.ellipse(0,-110,120,17,0,0,PI);pen('#ffffff',7);g.restore();done()}
// bong bóng khói hình thoại không lời
function donTien(x,y,s,c='#ffffff'){at(x,y,0,s);for(const[a,b,r]of[[-90,0,62],[-20,-34,78],[60,-16,70],[108,16,48],[-30,30,70],[50,34,58]])dot(a,b,r,c);dot(-96,92,20,c);dot(-122,132,11,c);done()}
// ánh viền lạnh ở mép phải giám khảo khi bóng tối: vẽ sau denGK, cùng gốc
function vienGK(x,y,s,a=1,c='#9db8ff',o={}){const {than=false,nghieng=0}=o;at(x,y,0,s);g.save();fade(a);if(than)path('M150 60C150-90 130-196 60-214',c,7);at(0,-226,nghieng*.5);at(0,-6,nghieng);g.translate(0,232);path('M44-316C44-356 142-392 142-488C142-578 74-628 0-628C-40-628-76-614-102-590',c,8);path('M118-440C130-456 132-474 132-490',lite(c,.5),5);done();done();g.restore();done()}
// mũ bếp cho đầu bếp trẻ (gắn vào folk qua hat)
function muTre(c=KEM){box(-46,-226,92,24,c,8);for(const[a,b,r]of[[-28,-246,26],[4,-256,32],[34,-244,25]])dot(a,b,r,c);box(-46,-210,92,8,TOM,3)}

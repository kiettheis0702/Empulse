// ===== 4. XƯỞNG ĐÚC (28–33)
KZ.film({
'cua-xoay'(s){const a=s.hit('One spent coin'),b=s.hit('one fresh coin'),z=s.on('Always a swap',.7,.3,inOut),q0=max(0,s.t-.2)*.62,rot=(floor(q0)+inOut(clamp(frac(q0)/.75)))*TAU/3;camera(960,lerp(560,540,z),lerp(1.0,1.55,z),lerp(-.05,.06,z));
  // nhìn thẳng từ trên: trái là phố tối, phải là sảnh đúc đỏ
  bg('#2b1450');for(let i=0;i<9;i++)for(let j=0;j<8;j++)box(-120+i*112+(j%2)*56,-140+j*170,104,160,(i+j)%3?'#371a62':'#3f1f6e',22);box(960,-400,1600,1900,'#a82e4a');for(let i=0;i<9;i++)for(let j=0;j<8;j++)dot(1080+i*130+(j%2)*65,-60+j*160,58,(i+j)%2?'#b93a50':'#c2454f');glow(1700,540,700,'#ffb45e',.5);
  // tường màng dọc giữa khung
  g.save();g.translate(960,0);g.rotate(PI/2);mang(0,120,{r:40,x0:-300,x1:1500,ho:[[190,890]]});g.restore();
  for(const d of[-1,1]){box(850,540+d*400-60,220,120,NGOC3,40);box(850,540+d*400-66,214,112,NGOC2,40)}
  // hàng đợi bên trái và đường ra phía dưới
  for(let i=0;i<7;i++){const u=i+frac(q0)*1;xn(620-u*0-i*118+inOut(clamp(frac(q0)/.75))*0-20,430-26*sin(i*1.3),46,2,0,.1*sin(s.t*3+i),1,1)}
  for(let i=0;i<8;i++){const u=frac(i/8+q0/8);xn(lerp(620,-260,u),700+36*sin(u*6),46,3,1,.14*sin(s.t*7+i),1,1)}
  for(let i=0;i<8;i++){const u=frac(i/8+q0/8);xn(lerp(1300,2200,u),420-60*u+30*sin(i),44,2,0,.1*sin(s.t*3+i),1,1)}
  for(let i=0;i<7;i++){const u=frac(i/7+q0/8);xn(lerp(2200,1300,u),690+30*sin(u*7),46,3,1,.14*sin(s.t*7+i),1,1)}
  // cửa xoay
  softShadow(976,566,350,350,.4);dot(960,540,338,NGOC3);dot(960,540,322,'#0f8f88');for(let i=0;i<24;i++){const t=i/24*TAU;dot(960+cos(t)*300,540+sin(t)*300,7,NGOC4)}dot(960,540,280,'#0b5a66');
  at(960,540,rot);for(let i=0;i<3;i++){at(0,0,i*TAU/3);box(0,-17,300,42,'#5e1431',18);box(0,-24,300,38,SAN,18);box(18,-20,260,10,SAN4,5);done()}
  for(let i=0;i<3;i++){const c=i*TAU/3+TAU/6,X=cos(c)*182,Y=sin(c)*182,g0=((c+rot)%TAU+TAU)%TAU,vao=g0>PI?1:0;at(X,Y,-rot);xn(0,14,58,vao?2:3,vao?0:1,0,1,1);done()}done();
  // bác gác cửa: trục giữa là khuôn mặt nghiêm nghị
  dot(966,550,118,SAN3);dot(960,540,112,'#ff9a3d');dot(950,528,96,'#ffb25e');eyes(960,520,27,{gap:2.6,mood:-.8,look:[a>0&&b<0?-.9:b>0&&z<.2?.9:-.2,.2],lid:.25,lidc:'#e0812c'});path('M900 572Q960 536 1020 572Q990 590 960 578Q930 590 900 572Z',MAN);path('M850 478C880 400 1040 400 1070 478Q960 440 850 478Z',SAN2);box(838,470,244,20,SAN3,10);
  // hai mũi tên đổi ngang
  if(z>0)for(const d of[-1,1]){g.save();g.translate(960,540);g.beginPath();g.arc(0,0,232,d<0?PI+.35:.35,(d<0?PI+.35:.35)+1.9*z);pen(VANG,18);const e=(d<0?PI+.35:.35)+1.9*z;at(cos(e)*232,sin(e)*232,e+PI/2);poly([[34,0],[-10,-30],[-10,30]],VANG);done();g.restore()}
  done();vignette(.42,'#170726')},
'nep-gap'(s){const n1=s.hit('folded, and folded'),m=s.on('More wall',.8,.3,inOut),v=s.t*.105+.02*sin(s.t),r=.10*sin(s.t*.9);
  // bay xuyên hẻm núi màng: các vách mọc so le từ hai bên
  bg('#ff9a55','#ffcf7a','#ff8a5c');glow(960,520,620,'#fff0b8',.95);camera(960+90*sin(s.t*.9),540+40*sin(s.t*1.3),1.05,r);const N=11,L=[];for(let i=0;i<N;i++)L.push([frac(i/N+v),i]);L.sort((a,b)=>a[0]-b[0]);
  for(const[q,i]of L){const z=.10*pow(26,q),d=i%2?1:-1,mo=clamp(q*8)*clamp((1.02-q)*9),c=mix('#ffb070',lay(['#d13f55','#b52d55','#c93650'],i),clamp(q*1.7)),x=960+d*(210+60*sin(i*2.1))*z*1.5,wv=16*z*sin(s.t*1.6+i);g.save();fade(mo);
    const vach=(o,cc)=>{g.beginPath();g.moveTo(960+d*3600,540-1500*z-900);g.lineTo(x+d*(300*z+o),540-1500*z-900);g.bezierCurveTo(x+d*(o-20*z)+wv,540-700*z,x+d*(o-60*z)-wv,540+200*z,x+d*(o+40*z),540+900*z);g.quadraticCurveTo(x+d*(120*z+o),540+1500*z+500,x+d*(500*z+o),540+1500*z+900);g.lineTo(960+d*3600,540+1500*z+900);g.closePath();fill(cc)};
    vach(0,dark(c,.35));vach(26*z,c);vach(120*z,mix(c,dark(c,.25),.5));
    // hàng hạt màng ở mép và các máy gắn trên vách, sáng dần
    for(let j=0;j<9;j++){const y=540+(j-4.2)*190*z+0;dot(x+d*(30*z)+wv*.5*sin(j),y,20*z,lite(c,.35))}
    if(z>.22)for(let j=0;j<4;j++){const b=max(j===i%4?.75:0,clamp(m*5-j*.7-(N-i)*.06)),y=540+(j-1.6)*330*z;if(b>0){const e=outBack(b);glow(x+d*260*z,y,230*z,'#ffd98f',.55*b);tuaNho(x+d*(52*z),y,.52*z*e,s.t*5+i+j,d>0?-PI/2:PI/2)}}g.restore()}
  for(let i=0;i<34;i++){const q=frac(rand(i)+s.t*(.22+.1*rand(i+3))),z=pow(q,2.2)*1.6,a=rand(i*3)*TAU;g.save();fade(clamp(q*3));pro(960+cos(a)*(120+900*z),540+sin(a)*(70+620*z),4+20*z);g.restore()}
  done();vignette(.4,'#3a0a2e')},
'bua-sang'(s){const n=s.hit('Not the toast'),x=s.on('Just tiny carriers',.7,.35,inOut),ld=s.hit('electrons');
  const A=()=>{camera(lerp(980,930,s.p*2),lerp(560,600,s.p*2),lerp(1.1,1.25,clamp(s.p*2.4)));bg('#ffdf9e','#ffc48f');sun(1500,240,110);for(let i=0;i<4;i++){box(180+i*430,-60,34,640,'#fff2d6');}box(-200,300,2400,26,'#fff2d6');hills(520,'#53c3a8',{amp:30,seed:3});box(-200,560,2400,60,'#fff2d6');
    box(-200,620,2400,700,'#e27f57');for(let i=0;i<7;i++)for(let j=0;j<4;j++)if((i+j)%2)poly([[-100+i*330-j*60,620+j*j*40+j*60],[230+i*330-j*50,620+j*j*40+j*60],[230+i*345-j*90,760+j*j*60+j*80],[-130+i*345-j*110,760+j*j*60+j*80]],'#ee9668');
    // ly sữa, hũ mứt
    softShadow(1560,850,150,30,.3);path('M1450 480H1670L1640 850H1480Z','#ffffff');path('M1462 560H1658L1636 838H1484Z','#e8f3ff');box(280,560,220,280,'#d5304a',34);box(270,520,240,60,KEM,16);box(300,640,180,110,KEM,12);path('M392 660c-30-26-60 6 0 56c60-50 30-82 0-56Z',SAN);softShadow(390,850,150,26,.3);
    // đĩa, bánh mì, miếng bị cắn
    softShadow(980,930,470,60,.4);oval(980,890,470,96,'#d9e6ea');oval(980,876,450,84,'#ffffff');oval(980,876,330,54,'#e6f0f2');const nat=n>0?clamp(n/.9):0;g.save();fade(1-nat);const cat=clamp((s.t-.5)/.12);path('M690 860C650 640 640 560 700 520C760 470 1200 470 1260 520C1320 560 1310 640 1270 860Q980 900 690 860Z','#a8562a');path('M700 846C666 640 656 566 712 530C770 488 1190 488 1246 530C1300 566 1292 640 1260 846Q980 884 700 846Z','#f0b468');path('M750 800C724 640 720 600 760 574C820 540 1150 540 1200 574C1236 600 1232 640 1208 800Q980 830 750 800Z','#ffd896');path('M860 560q120-40 230 10q40 60-30 96q-60 22-120-6q-110-8-80-100Z','#ffe26a');if(cat>0)for(let i=0;i<4;i++)dot(1262+20*sin(i*2),548+i*62,56*outBack(cat),'#ffc48f');g.restore();
    if(n<0){eyes(960,690,26,{gap:2.6,look:[.2,-.5],mood:.7});mouth(960,750,44,{smile:-.2,open:s.t>.5?.5:0})}
    if(n>0)for(let i=0;i<90;i++){const u=clamp(n*1.1-.4*rand(i)),x0=720+rand(i*3)*520,y0=540+rand(i*7)*300;g.save();fade(1-inCubic(u*.9));if(i%3)dot(x0+u*(rand(i)*700-350),y0-u*u*620*rand(i+2)-u*40,14*(1-.5*u),lay(['#f0b468','#ffd896','#a8562a'],i));else dien(x0+u*(rand(i)*700-350),y0-u*380,15*clamp(u*4));g.restore()}
    done()};
  const B=()=>{const cn=s.on('loaded with',.8,.3,inOut)-s.on('the sugar and fat',.8,.1,inOut);camera(lerp(lerp(860,1040,s.p),1150,cn),lerp(540,660,cn),lerp(1.04,2.0,cn),lerp(-.02,.05,cn));bg('#4a1040','#a62c55','#ff9a5c');glow(1500,420,700,'#ffcf7a',.6);for(let i=0;i<6;i++){const X=100+i*360;path(`M${X-70} -80C${X-90} 200 ${X-40} 420 ${X-80} 700H${X+80}C${X+40} 420 ${X+90} 200 ${X+70}-80Z`,i%2?'#8c1f4c':'#c43a56')}
    mang(700,70,{r:26});box(-300,775,2600,600,'#5a1240');for(let i=0;i<16;i++)box(-200+i*150,790,130,20,'#7a1a48',8);
    // cỗ máy đầu tiên nhận hàng
    at(1560,770,0,1.25);path('M-190 0C-230-190-160-330 0-340C160-330 230-190 190 0Z','#4a3ab0');path('M-184-6C-220-190-156-318-6-328C130-316 196-190 160-6Z','#8b7cf5');path('M-190-120C-280-130-290-20-200-20Z','#5a49c8');oval(-196,-74,34,56,MAN2);eyes(-20,-210,30,{gap:2.6,look:[-1,.6]});mouth(-20,-140,60,{open:.35+.25*sin(s.t*6),smile:.8});for(let i=0;i<4;i++)dien(-70+i*52,-50+12*sin(s.t*5+i),16);done();
    // xe chở tí hon
    for(let i=0;i<6;i++){const u=frac(i/6+s.t*.075),X=lerp(-260,1270,u),Y=770-abs(sin(s.t*8+i*2))*6,c=lay(['#ffb03a',NGOC,'#ff7fa8'],i),day_=u<.96;at(X,Y,0,1.35);softShadow(0,2,80,12,.3);path('M-78-96H78L58-26H-58Z',dark(c,.3));path('M-78-100H70L52-32H-58Z',c);line(-78,-96,-116,-130,MAN2,9);for(const d of[-1,1]){dot(d*38,-14,17,MAN2);dot(d*38,-14,7,KEM)}if(day_)for(let j=0;j<5;j++)dien(-46+j*23,-112-((j%2)*20)+3*sin(s.t*9+j+i),17);eyes(0,-68,10,{gap:2.6,look:[1,-.2],seed:i});mouth(0,-50,16,{smile:.8});done()}
    for(let i=0;i<4;i++){const u=frac(s.t*.9+i/4);dien(lerp(1220,1330,u),lerp(620,690,u)-90*sin(u*PI),16)}cayBui(60,1150,.9,'#3a0a30');done()};
  if(x<1)A();if(x>0){g.save();g.beginPath();g.arc(980,700,1350*x+.01,0,TAU);g.clip();B();g.restore()}vignette(.28,'#3a0a2e')},
'cau-thang'(s){const st=s.hit('staircase'),th=s.hit('throw protons'),v=clamp(s.t/(s.d-.4)),cx=lerp(520,2250,smooth(v)),z=s.on('throw protons',.9,.3,inOut);
  const ST=[[420,470],[1080,640],[1740,810],[2400,980]],cy=lerp(420,900,smooth(v));camera(lerp(cx,1500,z*.6),lerp(cy,720,z*.7),lerp(1.16,.72,z),-.07);
  bg('#1d0f52','#4a1a62','#a62c55');for(let i=0;i<7;i++){const X=-300+i*560;path(`M${X} -900C${X+60} -200 ${X-60} 600 ${X+30} 2400H${X+190}C${X+110} 600 ${X+230}-200 ${X+170}-900Z`,i%2?'#5a1a5e':'#6d1f5c')}
  // dốc màng chạy xiên
  at(1410,560,.252);mang(0,90,{r:30,x0:-2400,x1:2400});done();
  // hồ prô-tông phía trên dốc
  for(let i=0;i<80;i++){const x=-500+rand(i)*3900,y=560+(x-1410)*.257-190-rand(i+5)*(120+260*v)+10*sin(s.t*2+i);if(rand(i*7)<.35+.65*v)pro(x,y,22)}
  // bốn cỗ máy bậc thang, máy thứ tư là chỗ ô-xy đứng đợi
  ST.forEach(([x,y],i)=>{const e=(smooth(v)*3.1-i),hit=e>-.1&&e<.35?sin((e+.1)/.45*PI):0,c=lay(['#8b7cf5','#22c1a4','#ffb03a','#ff7fa8'],i);at(x,y+90,.0,1);const sy=1-.14*hit;g.scale(1+.08*hit,sy);
    path('M-210 60C-250-140-150-300 0-300C150-300 250-140 210 60C120 120-120 120-210 60Z',dark(c,.42));path('M-204 50C-240-140-146-288-8-290C124-286 210-140 176 46C110 96-120 100-204 50Z',c);oval(-80,-222,54,26,lite(c,.55),-.5);box(-150,-318,300,46,dark(c,.25),23);box(-150,-324,292,40,lite(c,.15),20);eyes(0,-170,34,{gap:2.6,look:[hit>.2?0:-.6,hit>.2?-1:-.4],mood:hit>.2?-.5:.1});mouth(0,-92,64,{open:hit>.1?.9:.12,smile:.7});done();
    // hất prô-tông lên trên tường
    for(let k=0;k<4;k++){const f=e+.05-k*.07;if(f>0&&f<1.1&&i<3){const u=f/1.1,X=x+80+k*46+u*120,Y=y-150-620*sin(u*PI*.62)+k*20;pro(X,Y,26);g.save();fade(.4*(1-u));line(X-8,Y+80,X,Y+20,'#ffe27a',12);g.restore()}}});
  // chùm ê-lếch-trôn nảy theo bậc
  for(let k=0;k<5;k++){const e=max(0,smooth(v)*3.1-k*.07),i=min(2,floor(e)),f=min(1,e-i),a=ST[i],b=ST[i+1];const X=lerp(a[0],b[0],f),Y=lerp(a[1],b[1],f)-230-330*sin(f*PI)*(1-.2*f);dien(X-k*8,Y,34-k*3)}
  done();vignette(.38,'#160726')},
'o-xy'(s){const c=s.hit('It catches'),w=s.hit('becomes water'),b=s.on('That is why',.6,.35,inOut),hit=s.hit('you breathe');
  const A=()=>{camera(960,lerp(560,520,s.p),lerp(1.0,1.18,clamp(s.p*1.5)),.03*sin(s.t));bg('#3a0f5a','#7a2462','#e0603f');for(let i=0;i<8;i++){const a=(i-3.5)*.23;poly([[960+a*300,-100],[960+a*300+60,-100],[960+a*3400+320,1300],[960+a*3400-100,1300]],i%2?'#8c1f4c66':'#c43a5655')}glow(960,-40,560,'#7fdcff',.6);
    // nhìn từ dưới lên: bốn bậc thang mờ xa phía trên, ê-lếch-trôn rơi về phía ta
    for(let i=0;i<3;i++){const S=.35+.2*i,Y=60+i*70,X=700+i*170;at(X,Y,.1,S);path('M-210 60C-250-140-150-200 0-200C150-200 250-140 210 60C120 120-120 120-210 60Z',dark(lay(['#8b7cf5','#22c1a4','#ffb03a'],i),.35));done()}
    const X=960,Y=690,wt=w>-.1?outBack(clamp((w+.1)/.5)):0,sq=c>0&&c<.4?sin(c/.4*PI)*.12:0;
    for(let i=0;i<4;i++){const u=clamp((s.t-.3-i*.22)/Math.max(.6,s.at('It catches')-.3)),px=lerp(860+i*70,900+i*40,u),py=lerp(-60,Y-150,inCubic(u));if(wt<.5)dien(px,py,lerp(14,30,u))}
    if(wt<1){at(X,Y,.04*sin(s.t*3),(1-wt*.8)*(1+sq),(1-wt*.8)*(1-sq));softShadow(0,240,330,40,.4);for(const d of[1,-1]){dot(d*150+6,10,176,'#7c1230');dot(d*150,0,168,'#ff4a4a');dot(d*150-14,-18,134,'#ff7466');shine(d*150,0,160,.6)}
      eyes(0,-40,44,{gap:3.4,look:[0,c>0?.3:-1],mood:c>0?-.2:.4,lid:c<0?.2:0,lidc:'#e0404a'});mouth(0,56,80,{open:c>0?.8:.1,smile:.8});
      // tấm lưới giơ lên
      const h=c>0?-250+30*sin(min(1,c*5)*PI):-290+14*sin(s.t*4);limb(-290,-20,-260,h,170,170,1,'#c02a3c',44);limb(290,-20,260,h,170,170,-1,'#c02a3c',44);curve(-260,h,0,h+(c>0?190:110),260,h,KEM,12);for(let i=1;i<9;i++){const p=quad([-260,h],[0,h+(c>0?190:110)],[260,h],i/9);line(p[0],p[1],p[0]*.9,h-6,'#fff0cf77',5)}line(-260,h,260,h,KEM,9);dot(-260,h,30,'#ff7466');dot(260,h,30,'#ff7466');done()}
    if(wt>0){giot(X-190*0,Y-20,200*wt,{look:[0,.1],c:'#5cc8ff'});for(let i=0;i<7;i++){const u=frac(i/7+s.t*.5);giot(X+cos(i*2.4)*(260+240*u),Y+sin(i*2.4)*200+260*u*u,26*(1-u*.6),{mat:0})}burst(X,Y,w+.1,{n:30,r:620,size:22,c:['#bfeaff','#5cc8ff',KEM]});shock(X,Y,w+.1,{r:560,c:'#bfeaff'})}done()};
  const B=()=>{const hit_=clamp((hit+.35)/1.1),tho=smooth(hit_)-.6*smooth((hit-1.1)/.9);camera(lerp(1080,1010,s.p),lerp(520,560,s.p),1.03);bg('#4bb8d8','#ffd9a0','#ff9f7a');sun(520,560,120);clouds(5,{y0:80,y1:360,c:'#fff3dd',s:1.2});peaks(720,'#d9727a',{n:5,h:300,seed:6,snow:'#fff0dc'});hills(700,'#3aa894',{amp:50,seed:5});hills(810,'#1f8a80',{amp:40,seed:8,n:6});for(let i=0;i<7;i++)tree(60+i*150,840+20*(i%2),.5+.2*rand(i),{c:i%3?'#23a77c':'#f2784f',seed:i});
    path('M900 1300C980 960 1160 860 1400 850C1700 850 1900 960 2300 1000V1300Z','#0f6b66');path('M960 1300C1040 1000 1200 890 1420 880C1700 880 1900 990 2300 1030V1300Z','#0b5558');
    at(1420,872,0,1);g.scale(1+.02*tho,1);ban(0,0,2.1,{dir:-1,look:[.3,-.4],shut:hit>-.2&&hit<1.2?1:0,smile:.5,lh:[-60-10*tho,-30-24*tho],rh:[62+10*tho,-30-24*tho],lean:.05*tho,open:hit>-.35&&hit<.7?.35:0});done();
    // luồng khí uốn vào mũi
    for(let i=0;i<5;i++){const u=frac(s.t*.55+i/5);g.save();fade(.75*sin(u*PI));const Xx=lerp(300,1340,u),Yy=lerp(300+i*90,540,u)+40*sin(u*7+i);curve(Xx-180,Yy-30,Xx-80,Yy-50*cos(i),Xx,Yy,'#ffffff',12);g.restore()}
    for(let i=0;i<8;i++){const u=frac(s.t*.45+i/8),Xx=lerp(200,1345,u),Yy=lerp(260+rand(i)*420,545,u*u)+26*sin(u*8+i);for(const d of[-1,1])dot(Xx+d*13*(1-u*.4),Yy,16*(1-u*.4),'#ff5a52')}grass(1090,'#0a4657',{h:90});done()};
  if(b<1)A();if(b>0){clip(()=>{const x=lerp(-300,2300,b);g.moveTo(-200,-100);g.lineTo(x+200,-100);g.lineTo(x-200,1200);g.lineTo(-200,1200);g.closePath()},B)}vignette(.24,'#2a0a35')},
'con-dap'(s){const p1=s.hit('piling up'),w=s.on('Every one of them',.6,.35,inOut),q=s.hit('come back'),D=s.on('You have built',.9,.45,inOut),dm=s.hit('a dam');const sh=shake(q>0&&D<.2?7:dm>0&&dm<.6?18*(1-dm/.6):0);
  if(D<1){ // pha 1–2: đám đông vàng ép sát tường, rồi cận những gương mặt nhìn xuống
    camera(lerp(960,1120,w)+sh[0],lerp(500,560,w)+sh[1],lerp(1,1.9,w),lerp(0,.08,w));bg('#1b1050','#33208a','#5a2a9a');for(let i=0;i<5;i++)curve(-300,40+i*110,900,-20+i*110+30*sin(s.t+i),2200,70+i*110,'#8f80ff22',26);glow(960,560,900,'#ffb52e',.35+.3*s.p*2);
    const day_=lerp(3,9,clamp(s.t/Math.max(1,s.at('Every one of them'))));for(let r=9;r>=0;r--){if(r>day_)continue;const f=clamp(day_-r);for(let i=0;i<23;i++){const x=-130+i*98+(r%2)*49+5*sin(s.t*6+i*2+r),y=640-r*78-(1-outBack(f))*500+(r===0?6*abs(sin(s.t*9+i)):5*sin(s.t*7+i+r));pro(x,y,34);if((i*3+r)%4===0){dot(x,y-3,25,'#ffd34d');eyes(x,y-9,10.5,{gap:2.3,look:[.1,1],mood:-.9,seed:i+r});mouth(x,y+10,17,{smile:-.6,open:q>-.2?.4+.4*sin(s.t*13+i):0})}}}
    // tường phập phồng vì bị ép
    for(let j=0;j<1;j++){g.save();const ph=10+8*sin(s.t*5);box(-300,790,2600,900,vgrad(790,1100,'#4a1040','#2a0a30'));for(let i=0;i<50;i++){const x=-180+i*50,b=ph*sin(x*.004+1)+4*sin(s.t*8+i);for(const d of[-1,1]){for(const e of[-1,1])curve(x+e*9,760+d*62+b,x+e*9+5*sin(i),760+d*30+b,x+e*7,760+d*6+b,d<0?SAN2:'#a02350',9);dot(x,760+d*72+b,25,d<0?SAN:'#d8434f');dot(x-6,753+d*72+b,10,SAN4)}}g.restore()}
    for(let i=0;i<7;i++){const X=200+i*260;at(X,1090,0,1);dan(i,0,60,.9,{look:[.1,-1],mood:.9,open:.4,lh:[-40,-190],rh:[44,-190]});done()}done()}
  if(D>0){ // pha 3: lùi ra, bức tường hóa thành con đập khổng lồ giữa hẻm núi
    g.save();fade(clamp(D*2.2));camera(lerp(760,960,D)+sh[0],lerp(300,540,D)+sh[1],lerp(2.3,1,outCubic(D)));bg('#1a0d4a','#5a2a8a','#ff8a5c');rays(560,420,{a:.12,c:'#ffe27a',n:18});stars({n:60,a:.6});for(let i=0;i<4;i++)cloud(200+i*520+20*sin(s.t*.3+i),150+50*(i%2),1.1,'#7a4aa8');
    // vách núi xa
    peaks(640,'#4a1f6e',{n:5,h:420,seed:4,snow:null});
    // hồ vàng dâng cao bên trái
    const muc=300-10*sin(s.t*2);path(`M-400 ${muc}H1010V1400H-400Z`,'#c97a12');g.save();g.beginPath();g.rect(-400,muc-30,1400,1400);g.clip();g.fillStyle=vgrad(muc,1080,'#ffe27a','#ffb52e','#b85a14');g.fillRect(-400,muc,1420,1300);for(let i=0;i<120;i++){const x=-60+rand(i)*1040+10*sin(s.t*3+i),y=muc+14+rand(i*3)*760+8*sin(s.t*4+i*2);pro(x,y,17+9*rand(i+5));if(i%9===0)eyes(x,y-3,6.5,{gap:2.3,look:[1,.3],mood:-.9,seed:i})}for(let i=0;i<9;i++){const u=frac(i/9+s.t*.12);curve(u*1300-300,muc+4,u*1300-200,muc-18,u*1300-100,muc+4,'#fff6c0',12)}g.restore();
    // thân đập cong, lát bằng hạt màng
    const th=(o,c)=>{g.beginPath();g.moveTo(900+o,220);g.lineTo(1080-o,220);g.bezierCurveTo(1100-o,560,1180-o,900,1400-o,1300);g.lineTo(780+o,1300);g.bezierCurveTo(860+o,900,890+o,560,900+o,220);g.closePath();fill(c)};th(-14,'#4a0c2e');th(0,SAN2);th(26,'#b32347');for(let r=0;r<13;r++){const y=280+r*66,xl=lerp(900,826,r/13),xr=lerp(1084,1300,pow(r/13,1.8));for(const X of[xl+6,xr-2]){dot(X+4,y+5,32,'#5e0f35');dot(X,y,30,SAN);dot(X-8,y-9,12,SAN4)}for(let k=0;k<3;k++)curve(xl+34,y+(k-1)*14,(xl+xr)/2,y+(k-1)*14+7*sin(s.t*3+r+k),xr-32,y+(k-1)*14,'#ff8a72',7)}
    box(850,176,280,62,MAN2,16);box(850,170,280,52,'#a83e5e',16);for(let i=0;i<5;i++){line(870+i*60,170,870+i*60,120,MAN2,8);denLong(870+i*60,104,16,VANG,1)}
    // vết rỉ và thung lũng xưởng đúc tối phía dưới
    path('M1180 1300C1260 1010 1500 930 1900 940C2100 944 2300 960 2300 960V1400H1100Z','#2a0a35');for(let i=0;i<7;i++){const x=1420+i*90,h=60+50*rand(i);thap(x,1010+10*(i%2),70,h,'#3f1650',i)}tyThe(1660,985,.3,{mo:.6});for(const[y,k]of[[620,0],[760,.4]]){for(let i=0;i<5;i++){const u=frac(i/5+s.t*.9+k);pro(lerp(1130,1230,u)+30*k,y+u*u*340,10*(1-.4*u))}}
    // người dân bé xíu trên đỉnh
    dan(1,960,172,.42,{look:[-1,.4],mood:.8,open:.5});dan(3,1030,172,.42,{look:[-1,.4],mood:.8,lh:[-40,-190],rh:[40,-190],open:.7});
    path('M-400 1300V700C-260 720-140 860-120 1300Z','#1a0833');path('M2320 1300V240C2060 300 1960 500 1930 760C1910 900 1860 1000 1800 1300Z','#1a0833');done();g.restore()}
  vignette(.36,'#12062e')},
});

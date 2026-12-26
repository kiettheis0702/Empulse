// ===== CHƯƠNG 2: loại từng nghi phạm (cảnh 11–15)
KZ.enter({'hinh-bom':{type:'zoom',x:960,y:560,len:.7},'mat-troi':{type:'push',dir:'left',len:.55},'gach-ten':{type:'wipe',dir:'right',len:.55},'cho-doi':{type:'push',dir:'left',len:.55},'muoi-sau':{type:'iris',x:960,y:540,len:.6},'dua-toc-do':{type:'wipe',dir:'left',len:.55},'con-song':{type:'push',dir:'up',len:.6}});
const caoHai=x=>330*exp(-pow((x-690)/150,2))+0,dinhHai=x=>560*exp(-pow((x-640)/170,2))+440*exp(-pow((x-1270)/210,2));
function xuongRong(x,y,s,c='#2f7a55'){at(x,y,0,s);box(-18,-190,36,200,c,18);box(4,-190,14,200,dark(c,.2),8);line(-18,-70,-60,-70,c,26);line(-60,-70,-60,-130,c,26);line(18,-100,58,-100,c,24);line(58,-100,58,-150,c,24);done()}
function nguoiNgam(i,x,y,s,o={}){const C=[['#d9563f','#f0b233'],['#2f8f88','#ffe0a0'],['#8a4fa0','#ffb0c0'],['#e0a030','#7a2a3a'],['#3f6fc9','#ffd08a']][i%5];at(x,y,0,s);path('M-92 40C-104-60-80-120 0-128C80-120 104-60 92 40Z',C[0]);path('M30-126C84-116 104-60 92 40H50C66-40 60-96 30-126Z',dark(C[0],.2));path('M-50-116Q0-86 50-116L46-92Q0-64-46-92Z',C[1]);g.save();g.translate(0,-120);g.rotate(-.16+.05*sin(T*1.6+i));dot(0,-62,64,['#f2b488','#8a5638','#d99a6a','#5f3a28','#f0c8a0'][i%5]);path('M-66-58C-76-140 60-160 68-66C40-104-20-112-40-70L-44-20Q-64-34-66-58Z',['#2a1a18','#1a1214','#7a3a1e','#1c1416','#c98a3a'][i%5]);eyes(14,-72,13,{gap:3,look:[.2,-.95],...o});mouth(16,-34,22,{smile:.4,open:.55});if(i%3===1){path('M-72-86Q0-176 76-90Q0-116-72-86Z',C[1])}done();done()}
function anhTreo(x,y,s,rot,ve,o={}){at(x,y,rot,s);box(-168,-196,346,420,'#2a140a55',8);box(-176,-208,346,420,'#fdf4dc',8);box(-150,-184,294,290,o.nen||'#25406a',4);clip(()=>g.rect(-150,-184,294,290),()=>{at(-3,-34,0,.78);ve();done()});box(-110,136,214,16,'#c9b483',6);box(-80,166,154,12,'#d9c89a',6);dot(0,-196,20,QS.do);dot(-6,-202,7,'#ffffffaa');done()}
function dauX(p,r=120,w=36,c=QS.do){if(p<=0)return;const a=clamp(p*2),b=clamp(p*2-1);line(-r,-r,lerp(-r,r,a),lerp(-r,r,a),c,w);if(b>0)line(r,-r,lerp(r,-r,b),lerp(-r,r,b),c,w)}
// bãi thử giữa sa mạc: núi bàn, tháp thép, hầm quan sát có hai kính tiềm vọng
function baiThu(t){sun(1620,250,80,{halo:1.8});clouds(5,{c:'#fff6e0',y0:110,y1:330,s:1.1,a:.9});
  for(const [x,y,w,h,c]of[[1130,640,420,250,'#d98a5a'],[1560,660,520,330,'#c9704a'],[330,660,460,210,'#d98a5a']]){poly([[x-w*.5,y+90],[x-w*.36,y-h*.75],[x-w*.3,y-h],[x+w*.28,y-h],[x+w*.36,y-h*.7],[x+w*.5,y+90]],c);poly([[x+w*.05,y-h],[x+w*.28,y-h],[x+w*.36,y-h*.7],[x+w*.5,y+90],[x+w*.12,y+90]],dark(c,.18));for(let i=0;i<3;i++)box(x-w*.33+i*8,y-h*.62+i*46,w*.62,9,dark(c,.12),4)}
  hills(700,'#e8b06a',{amp:20,seed:5});hills(760,'#d9925a',{amp:24,seed:11});
  at(1010,730);for(const q of[-1,1])line(q*60,0,q*18,-250,'#6a3a30',11);for(let i=0;i<5;i++)line(-56+i*9,-i*52,48-i*9,-46-i*52,'#6a3a30',7);box(-34,-276,68,30,'#6a3a30',4);done();
  xuongRong(1330,800,.9);xuongRong(1760,840,1.3,'#256a4c');
  at(250,800);path('M-190 40Q-180-90 0-96Q180-90 190 40Z','#7a8f7a');path('M20-96Q180-90 190 40H90Q90-60 20-96Z','#5f7362');box(-120,-46,240,34,'#1f2f2a',8);for(const q of[-70,60]){box(q-9,-210,18,130,'#4a5f52',5);box(q-9,-214,56,28,'#4a5f52',8);dot(q+46,-200,12,'#bfeaf0')}done()}
KZ.film({
'hinh-bom'(s){const a=s.hit('A bomb gives')+.05,b=s.hit('shorter than')+.2,c=s.hit('After that')+.15,t=s.t;
  const f=x=>x<640?0:x<700?520*(x-640)/60:x<760?lerp(520,300,(x-700)/60):300*exp(-(x-760)/620);
  const x0=a<0?lerp(120,600,clamp(t/max(.6,t-a))):c<0?lerp(600,770,outCubic(a/.6)):lerp(770,1840,clamp(c/2.6)),k=c>0?inOut(clamp(c/1)):0,sk=a>0&&a<.5?shake(22*(1-a*2)):[0,0];
  camera(lerp(lerp(620,860,smooth(clamp(a/1.2))),1000,k)+sk[0],lerp(lerp(620,530,smooth(clamp(a/.6))),560,k)+sk[1],lerp(lerp(1.35,1.16,smooth(clamp(a/.6))),1.04,k)+(a>0&&c<0?.03*a/3:0));bg('#3fa9b8','#a9dcc4','#ffe7b0');baiThu(t);
  // lưới của giấy ghi phủ lên cảnh
  for(let i=-4;i<30;i++){box(i*80-frac(t*.2)*80,-300,3,1800,i%5?'#ffffff1c':'#ffffff44');box(-400,i*80-200,2800,3,i%5?'#ffffff1c':'#ffffff44')}
  g.beginPath();g.moveTo(60,860);for(let x=60;x<=x0;x+=6)g.lineTo(x,860-f(x)+(x<640?5*sin(x*.11):3*sin(x*.2)));g.lineTo(x0,1300);g.lineTo(60,1300);g.closePath();fill(vgrad(240,1100,'#ffb04a','#ea3b2e'));g.beginPath();for(let x=60;x<=x0;x+=6)g.lineTo(x,860-f(x)+(x<640?5*sin(x*.11):3*sin(x*.2)));pen(QS.do2,14);
  if(a>0&&a<.9)burst(700,340,a,{r:380,n:26});
  // ngòi bút của máy ghi
  const py=860-f(x0);if(c<1.2){at(x0,py,0);poly([[0,0],[34,-52],[78,-20]],'#23302c');line(56,-40,520,-420,'#3a4f49',44);line(56,-40,520,-420,'#5f8074',14);dot(520,-420,70,QS.mut2);dot(520,-420,34,QS.mut);done()}
  // đồng hồ bấm vỡ kim
  if(b>0&&k<1){const p=outBack(clamp(b/.4))*(1-k);at(1180,560,.08+.05*sin(t*34),p*1.45);box(-26,-206,52,60,QS.mut2,10);dot(0,0,160,QS.mut);dot(0,0,130,'#fffdf0');for(let i=0;i<12;i++)line(cos(i*TAU/12)*104,sin(i*TAU/12)*104,cos(i*TAU/12)*122,sin(i*TAU/12)*122,'#2a3326',8);poly([[0,0],[8,-122],[20,-120]],QS.do);line(0,0,0,-112,QS.den,10);dot(0,0,14,QS.den);eyes(0,44,20,{gap:3,look:[0,-1],shut:0});done()}
  // quả bom được đỉnh nhọn hất lên, đậu chênh vênh, rồi trượt dốc
  if(a>.12&&c<=.5){const u=outBack(clamp((a-.12)/.5)),n=1-clamp(c/.5);at(700,lerp(900,340,u),.1*sin(t*5.5)*n);bom(0,-132,.74,0,{smile:b>0?-.2:.8,open:b>0?.2:.6,mood:b>0?.9:.2,look:[b>0?.9:.5*sin(t*3),b>0?.6:-.4]});done()}
  if(c>.5){const q=clamp((c-.5)/3),x=lerp(700,1560,smooth(q)),y=860-f(x),sl=Math.atan(300/620*exp(-(x-760)/620))*clamp((x-700)/90);bom(x,y-lerp(132,128,q),lerp(.74,.95,clamp(q*4)),sl*.8,{smile:1,open:.6,mood:.4,look:[.8,.4]});for(let i=0;i<4;i++)line(x-130-i*50,y-150-i*28,x-190-i*50,y-190-i*28,alpha(QS.do2,.5),8)}
  // vệt ngòi bút khi chưa có xung: đom chấm
  done();vignette(.16,'#7a3a10')},
'hai-dinh'(s){const b=s.hit('Two peaks')+.25,c=s.hit('No known')+.2,t=s.t,A=s.at('Two peaks');
  if(b<0){const u=clamp((t-.05)/(A-.35)),x0=lerp(60,1860,smooth(u)),z=1.32-.3*smooth(u);camera(lerp(700,960,smooth(u)),lerp(560,560,u),z);bg('#0f3a44','#1a6a6c');for(let i=-4;i<30;i++){box(i*80,-300,3,1800,'#ffffff18');box(-400,i*80-200,2800,3,'#ffffff18')}
    g.beginPath();g.moveTo(-100,1300);g.lineTo(-100,880);for(let x=-100;x<=x0;x+=8)g.lineTo(x,880-dinhHai(x)+3*sin(x*.14));g.lineTo(x0,1300);g.closePath();fill(vgrad(280,1100,'#ff9a5a','#d9353a','#7a1f3a'));g.beginPath();for(let x=-100;x<=x0;x+=8)g.lineTo(x,880-dinhHai(x)+3*sin(x*.14));pen('#ffe0a0',14);const py=880-dinhHai(x0);glow(x0,py,200,'#ffe9a0',.8);dot(x0,py,24,'#fff');at(x0,py);poly([[0,0],[34,-52],[78,-20]],'#0b1c1c');line(56,-40,520,-420,'#0f2a2c',44);line(56,-40,520,-420,'#5fc0b0',12);done();
    if(u>.42)for(let i=0;i<1;i++)u>.78?ring(1270,440,60+30*sin(t*5),alpha('#ffe9a0',.7),8):ring(640,320,60+30*sin(t*5),alpha('#ffe9a0',.7),8);done()}
  else{const k=outCubic(b/1.1),n=clamp(b/.8);camera(lerp(960,900,k),lerp(540,570,k),1.03+.03*b);bg('#ff8a5a','#ffb46a','#ffe6a8');sun(1560,250,96,{halo:2});clouds(5,{c:'#fff0d8',y0:120,y1:260,s:.8,a:.9});
    // đường đồ thị hoá hai ngọn núi thật
    const mt=(sc,dx,c1)=>{g.beginPath();g.moveTo(-200,1300);for(let x=-200;x<=2120;x+=14)g.lineTo(x,900-dinhHai(x-dx)*sc-26*n*rand(floor(x/42))-12*sin(x*.05)*n);g.lineTo(2120,1300);fill(c1)};mt(1.08,60,'#d97a55');mt(1,0,vgrad(280,1000,'#c9483a','#7a2a4a'));clip(()=>{g.beginPath();g.moveTo(640,300);g.lineTo(900,1100);g.lineTo(640,1100);g.moveTo(1270,440);g.lineTo(1570,1100);g.lineTo(1270,1100)},()=>{g.beginPath();g.moveTo(-200,1300);for(let x=-200;x<=2120;x+=14)g.lineTo(x,900-dinhHai(x)-26*n*rand(floor(x/42))-12*sin(x*.05)*n);g.lineTo(2120,1300);fill('#5a1f4055')});
    hills(900,'#e8a25a',{amp:26,seed:6});hills(990,'#c97a3f',{amp:30,seed:9});xuongRong(240,960,1.15);xuongRong(1700,1010,1.6,'#256a4c');xuongRong(1060,930,.6);
    // các quả bom thử đo dáng mình
    if(c>-.3){const p=outBack(clamp((c+.3)/.5)),h=.18*sin(c*5)*clamp(c);bom(560,lerp(1300,850,p),1.5,h*.4,{look:[.7*sin(c*3),-.9],mood:.9,smile:-.6,open:.2});bom(930,lerp(1350,900,outBack(clamp((c-.05)/.5))),1.05,-h*.5,{c:'#6a7a8a',v:'#ff8a5a',look:[.4,-.9],mood:.8,smile:-.5});bom(1310,lerp(1350,880,outBack(clamp((c-.2)/.5))),1.25,h*.4,{c:'#8a5a4a',v:'#9fe0d0',look:[-.6,-.9],mood:.9,smile:-.6});for(let i=0;i<3;i++){const x=[560,930,1310][i],q=clamp((c-.6-i*.2)/.3);if(q>0){at(x+100,[600,700,640][i],.1,outBack(q));curve(-22,-34,0,-74,24,-36,'#fff8e0',18);line(24,-36,0,4,'#fff8e0',18);dot(0,40,12,'#fff8e0');done()}}}done()}
  vignette(.24)},
'mat-troi'(s){const b=s.hit('When it flares')+.15,c=s.hit('But that day')+.2,t=s.t;
  const den=(a)=>{line(300,-100,560,180,'#1c1020',26);at(600,220,.75);path('M-150 60Q-140-90 0-96Q140-90 150 60Z','#2f6a58');path('M20-96Q140-90 150 60H70Q80-60 20-96Z','#1f4a40');oval(0,60,150,30,'#fff3c0');done();chumSang(620,240,.62,1500,560,'#fff0b0',a)};
  if(c<0){const f=b>0?clamp(b/.6):0,sk=b>.2&&b<1.6?shake(10):[0,0];camera(1000+sk[0],560+sk[1],1.05+.05*f);bg('#1c1236','#3a1f5a','#6a2f5a');for(let i=0;i<12;i++)box(-100+i*190,-100,6,1000,'#ffffff08');box(-300,900,W+600,500,'#2a1430');box(-300,900,W+600,18,'#8a4a6a');
    glow(1200,620,900,'#ff8a2a',.5+.4*f);
    // ngọn lửa bùng: vòng cung plasma
    if(f>0)for(let i=0;i<5;i++){const a=-2.7+i*.62,r=350,h=(210+90*sin(t*5+i*2))*f;at(1200+cos(a)*r*.92,640+sin(a)*r*.92,a+PI/2);path(`M-70 20Q-90-${h} 0-${h*1.2}Q90-${h} 70 20L34 20Q40-${h*.72} 0-${h*.78}Q-40-${h*.72}-34 20Z`,i%2?'#ff5a2a':'#ff8a2a');done()}
    sun(1200,640,350,{halo:1.3,n:22});eyes(1180,600,62,{gap:2.7,look:[-.8,-.35],mood:b>0?-.5:.8,shut:b>0?0:undefined,brow:1,bc:'#a8430f'});mouth(1180,750,130,{smile:b>0?.2:-.5,open:b>0?.8:.1,c:'#7a2a0f'});for(const d of[-1,1])oval(1180+d*180,700,40,22,'#ff7a3a88');
    if(b<0)for(let i=0;i<2;i++){const u=frac(t*.6+i*.5);path(`M${1420+i*20} ${440+u*190}q22 34 0 48q-22-14 0-48z`,'#9fe0ff')}
    if(f>0)for(let i=0;i<7;i++){const u=frac(t*.7+i*.143);hatSang(1100-u*1250,300+i*95+30*sin(t*3+i),26+9*(i%3),'#ff4a4a',{duoi:130,ng:0,look:[-1,0],mood:-.6})}
    den(b>0?.22:.38);
    // tay cầm bút ghi
    if(b<0)banTay(260,860,PI-.5,.9,{ao:QS.luc2,kieu:'chi'});done()}
  else{const k=outCubic(c/.7),z=.03*sin(t*1.7);camera(960,540,lerp(1.14,1.02,k));bg('#8fd6e8','#d8f0dc','#fff0c0');clouds(6,{c:'#ffffff',y0:110,y1:330,s:1.1});
    at(960,690,0,1+z);sun(0,0,400,{halo:1.15,n:18,t:t*.3});eyes(0,-60,60,{gap:3,shut:1,look:[0,0]});mouth(0,70,80,{smile:.5,open:.18+z*2,c:'#7a2a0f'});for(const d of[-1,1])oval(d*200,30,48,26,'#ff9a5a99');path('M-330-240Q-230-520 60-440Q330-380 520-170Q400-190 300-250Q40-350-330-240Z','#3f7fc9');path('M60-440Q330-380 520-170Q400-190 300-250Q230-380 60-440Z','#2f5f9f');for(let i=0;i<4;i++)curve(-240+i*130,-272-i*10,-200+i*130,-370,-120+i*130,-405+i*18,'#ffe08a',18);dot(532,-158,48,'#fff6dc');done();
    for(let i=0;i<3;i++){const u=frac(t*.32+i/3),r=20+34*u;at(1330+u*210,430-u*230,-.2);g.save();fade(sin(u*PI));path(`M-${r}-${r}H${r}L-${r*.5} ${r*.8}H${r}`,'#00000000');g.beginPath();g.moveTo(-r,-r);g.lineTo(r,-r);g.lineTo(-r,r);g.lineTo(r,r);pen('#3f6fa9',11+6*u);g.restore();done()}
    for(let i=0;i<6;i++)cloud(120+i*350+20*sin(t*.6+i),1000+20*(i%2),1.9,i%2?'#ffffff':'#f4f8ff');done()}
  vignette(.24,'#1c0a20')},
'sao-no'(s){const b=s.hit('People all over')+.25,c=s.hit('Nobody had')+.15,t=s.t;
  if(b<0){const f=clamp((t-.35)/.7),r=230*outBack(f);camera(960,lerp(420,520,smooth(t/3)),1.1);bg('#1c1f5a','#4a3a9a','#c96aa0');stars({n:120});const sx=1240,sy=270;glow(sx,sy,900*f,'#fff0c0',.8);rays(sx,sy,{n:16,c:'#fff3c8',a:.3*f,r:1500});if(f>0){for(let i=0;i<4;i++)burst(sx,sy,t-.35-i*.05,{r:500,n:20,seed:i});at(sx,sy,t*.12);spark(0,0,r*1.7,'#ffb0d0');spark(0,0,r*1.35,'#ffffff',.78);done();dot(sx,sy,r*.45,'#fff')}
    for(let i=0;i<4;i++){const y=640+i*120;path(`M-200 ${y+60}Q300 ${y-70} 900 ${y+10}T2120 ${y-40}V1400H-200Z`,['#4f5fa9','#3f7f8f','#2f6f5f','#1f4a4a'][i]);curve(-200,y+60,300,y-70,900,y+10,alpha('#fff0c0',.35*f+.1),7)}
    for(let i=0;i<7;i++){const x=200+i*250,y=720+70*(i%3);poly([[x-60,y],[x,y-60],[x+60,y]],'#7a3a3a');box(x-46,y,92,60,'#d99a5a');box(x-16,y+16,32,30,'#ffe08a')}nguoiNgam(1,330,1150,2.1,{look:[.7,-.8]});nguoiNgam(4,640,1180,1.6,{look:[.6,-.9]});done()}
  else if(c<0){const k=outCubic(b/.6);camera(960,540,1.02);const S=[['#2a2a7a','#8a4fa9'],['#0f4a6a','#3fa0a0'],['#5a1f5a','#e8705a'],['#1f3a5a','#5aa06a']];split(4,S.map((q,i)=>cx=>{bg(q[0],q[1]);stars({n:50,seed:i+2});const y=210+20*i%50;glow(cx,y,360,'#fff0c0',.8);spark(cx,y,120+16*sin(t*8+i),'#ffffff',t*.3);if(i===0)peaks(860,'#3a3a7a',{n:5,h:240});if(i===1){water(800,'#1f7a8a',{});}if(i===2){hills(840,'#7a2a4a',{seed:4});poly([[cx-160,860],[cx-20,620],[cx+130,860]],'#c9704a')}if(i===3)for(let j=0;j<4;j++)tree(cx-200+j*140,900,1.2,{c:'#2f7a5a',seed:j});nguoiNgam([0,1,3,2][i],cx-80,1080,1.65,{});nguoiNgam([4,3,2,0][i],cx+110,1100,1.35,{})}),{p:k,line:'#fff3c0'});done()}
  else{const h=outCubic(c/.8);camera(1120,610,1.42-.04*c);bg('#0a1430','#16305a','#2f5a7a');stars({n:220,seed:4});if(h<1){glow(1240,270,700*(1-h),'#fff',.8);spark(1240,270,260*(1-h),'#ffffff')}moon(760,330,70,{c:'#e8e0c8'});hills(820,'#1f3f5a',{amp:60,seed:5});hills(930,'#14304a',{amp:40,seed:7});
    // người gác đài thiên văn ngủ gật bên ống kính
    path('M900 860Q910 560 1190 540Q1470 560 1480 860Z','#c9d6d8');path('M1190 540Q1470 560 1480 860H1330Q1360 620 1190 540Z','#8fa6b0');box(870,850,640,260,'#7a8f9a');box(870,850,640,20,'#dfe9e6');poly([[1120,552],[1220,540],[1270,840],[1090,840]],'#0c1a2c');at(1180,720,-.95);box(-10,-52,440,104,'#d9a13a',20);box(-10,14,440,38,'#a8742a',14);box(400,-66,56,132,'#7a4a1c',12);done();const w=.05*sin(t*2);nguoiNgam(1,1050,1110,1.2,{look:[.6,-.6],shut:c>1?.75:0});
    if(c>.9)for(let i=0;i<2;i++){const u=frac(t*.5+i*.5);at(1160+u*70,860-u*120,-.1);g.save();fade(sin(u*PI));g.beginPath();g.moveTo(-18,-18);g.lineTo(18,-18);g.lineTo(-18,18);g.lineTo(18,18);pen('#cfe6ff',9);g.restore();done()}
    for(let i=0;i<9;i++){const u=frac(t*.25+rand(i));dot(200+rand(i+4)*700,980-u*160,5,alpha('#ffe98a',sin(u*PI)))}done()}
  vignette(.28,'#080a24')},
'gach-ten'(s){const L=['not a bomb','Not the Sun','Not any star'],hs=L.map(x=>s.hit(x)+.1),e=s.hit('The list')+.2,t=s.t;
  let cx=lerp(480,960,smooth(clamp((hs[1]+.3)/.4)));cx=lerp(cx,1440,smooth(clamp((hs[2]+.3)/.4)));const w=inOut(clamp((e+.1)/.7));cx=lerp(cx,960,w);const z=lerp(1.5,1,w);camera(cx,lerp(500,540,w),z);
  bg('#d99a2a');box(-200,-200,W+400,H+400,'#e0a435');for(let i=0;i<160;i++)dot(rand(i)*2100-90,rand(i+50)*1200-60,4+6*rand(i+9),i%2?'#c98a22':'#f0bc55');box(-60,-60,W+120,64,'#7a4326');box(-60,1020,W+120,120,'#7a4326');box(-60,1020,W+120,12,'#a8653a');
  // dây đỏ nối các tấm ảnh
  if(e<.6){curve(480,300,720,420,960,280,QS.do2,7);curve(960,280,1200,430,1440,300,QS.do2,7)}
  const V=[()=>{bom(0,10,.95,0,{mood:hs[0]>.2?.9:.2,smile:hs[0]>.2?.8:-.2,look:[.3,0]})},()=>{sun(0,20,110,{halo:1.4});eyes(0,0,26,{gap:2.7,shut:hs[1]>.2?1:0});mouth(0,48,46,{smile:.7})},()=>{stars({n:14});for(let i=0;i<9;i++)dot(-160+rand(i)*320,-170+rand(i+5)*320,5,'#fff');spark(0,10,130,'#ffffff',t*.3);dot(0,10,38,'#ffb0d0');eyes(0,6,13,{gap:2.6})}],N=['#3f7a5a','#2f6fb0','#4a2f8a'];
  for(let i=0;i<3;i++){const x=480+i*480,h=hs[i],f=clamp((e-i*.16)/.9),fy=f*f*1300;at(0,fy);anhTreo(x,500+(i%2)*-24,1.12,[-.06,.04,.07][i]+f*(i-1.2)*.9+(h>0?.05*sin(h*24)*exp(-h*5):0),V[i],{nen:N[i]});if(h>0){at(x,460,-.06);dauX(h/.32,132,40);done()}done()}
  // hết nghi phạm: ảnh rơi thành đống, dây đỏ chụm về một khung chỉ có cái bóng
  if(e>.45){const p=outBack(clamp((e-.45)/.5)),q=outCubic(clamp((e-.6)/.7));for(const [x,y]of[[300,240],[660,190],[1330,200],[1640,260],[260,620],[1690,640]]){line(x,y,lerp(x,960,q),lerp(y,430,q),QS.do2,7);dot(x,y,15,QS.do)}
    at(960,430,.03*sin(t*2),p);box(-206,-256,424,520,'#5a320a55',10);box(-214,-266,424,520,'#fdf4dc',10);box(-186,-238,368,410,'#2a2452',6);clip(()=>g.rect(-186,-238,368,410),()=>{stars({n:16,seed:5});glow(0,30,260,'#7a5af0',.7);path('M-150 180Q-150 40-50 20Q-96-20-92-84Q-88-170 0-172Q88-170 92-84Q96-20 50 20Q150 40 150 180Z','#120d2c');curve(-34,-96,-30,-146,14,-140,'#ffd257',22);curve(14,-140,62,-122,40,-76,'#ffd257',22);curve(40,-76,4,-56,4,-18,'#ffd257',22);dot(4,26,15,'#ffd257')});box(-120,196,230,20,'#c9b483',8);done();
    for(let i=0;i<9;i++){const k=outCubic(clamp((e-.5-i*.05)/.4)),x=420+i*136;at(x,lerp(1500,1000-30*(i%3),k),(rand(i+3)-.5)*1.5,.62);box(-176,-208,346,420,'#fdf4dc',8);box(-150,-184,294,290,N[i%3],4);if(i%3===0)bom(0,-30,.8,0,{mood:.6});else if(i%3===1)sun(0,-30,84,{halo:1.1});else spark(0,-30,110,'#fff');dauX(1,120,34);done()}}
  // đom đóm cầm bút đỏ gạch từng ảnh
  let i=hs[2]>-.35?2:hs[1]>-.35?1:0;const q=clamp(hs[i]/.32),bx=480+i*480,mx=q<.5?lerp(-132,132,q*2):lerp(132,-132,q*2-1),my=q<.5?lerp(-132,132,q*2):lerp(-132,132,q*2-1);let px=bx+(hs[i]<0?-132:mx),py=460+(hs[i]<0?-132:my);const go=inOut(clamp((e-.1)/.8));const dx=lerp(px+200,1420,go),dy=lerp(py+150,650+16*sin(t*2),go);
  if(go<1)line(px,py,dx-46,dy+4,'#b3202a',26);dom(dx,dy,lerp(1.05,1.75,go),{dir:-1,look:go<.5?[.8,-.4]:[.9,-.5],mood:go>.5?.6:0,smile:go>.5?-.1:.7});if(go>.6){at(dx-190+14*sin(t*2.4),dy-60,-.5,outBack((go-.6)/.4));box(-14,60,28,130,'#7a4326',10);dot(0,0,74,'#c98a2a');dot(0,0,58,'#cfeef4');dot(-18,-20,16,'#ffffff');done()}done();vignette(.22,'#5a2a08')}
});

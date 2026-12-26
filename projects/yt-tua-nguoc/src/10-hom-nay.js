// ===== CHƯƠNG 1: hôm nay chạy lùi (cảnh 1–9)
KZ.enter({'nut-tua':{type:'push',dir:'up',len:.5},'luat-bang':{type:'zoom',x:900,y:520,len:.6},'thanh-pho':{type:'wipe',dir:'left',len:.5},'mat-troi-uong':{type:'iris',x:1500,y:240,len:.6},'mot-phan-ba':{type:'iris',x:618,y:795,len:.6}});
const TIEM=[['#c2456b','#ffd27a','#fff1d6'],['#2a8f9c','#ff8a5a','#e8fbff'],['#e08a3a','#8fe0d0','#3b1d4a'],['#5a4bb0','#ffc93d','#ffd9ec'],['#d9574a','#fff1d6','#2ad1b8'],['#2f7f62','#ff9fb8','#fff1d6']];
// phố đêm: hai dãy nhà, tiệm sáng đèn. mặt vỉa hè ở y=800
function phoNha(){stamp('phonha',-900,-320,3800,1130,()=>{g.translate(900,320);
  for(let i=0;i<26;i++){const x=-900+i*150,h=330+330*rand(i+2);box(x,800-h,146,h,i%2?'#1d5a78':'#174c69',4);for(let r=0;r<h/46-1;r++)for(let q=0;q<4;q++)if(rand(i*31+r*7+q)<.42)box(x+16+q*31,820-h+r*46,17,24,rand(i+r+q)<.8?'#ffd77a99':'#9fe8ff88',2)}
  for(let i=0;i<10;i++){const [c,m,l]=TIEM[i%6],x=-900+i*382,h=470+150*rand(i+40);box(x,800-h,374,h,c,6);box(x+300,800-h,74,h,dark(c,.2));box(x-8,800-h,390,22,lite(c,.25),6);
    for(let r=0;r<(h-300)/120;r++)for(let q=0;q<3;q++){const xx=x+34+q*110,yy=834-h+r*120,on=rand(i*9+r*3+q)<.7;box(xx-6,yy-6,82,96,dark(c,.35),6);box(xx,yy,70,84,on?'#ffe19a':'#2d4a73',3);if(on&&rand(i+q+r)<.5){dot(xx+36,yy+44,13,'#8a4a4a');box(xx+18,yy+56,36,28,'#8a4a4a',10)}line(xx+35,yy,xx+35,yy+84,dark(c,.35),5);box(xx-10,yy+88,90,9,lite(c,.3),3)}
    box(x+16,560,252,240,'#1a1440',8);box(x+24,568,236,232,rgrad(x+142,680,10,220,'#fff0b8',l==='#3b1d4a'?'#ff9a6a':lite(m,.35),m),6);
    for(let q=0;q<4;q++){const hx=x+52+q*58,hh=30+46*rand(i*5+q);box(hx-18,796-hh,38,hh,dark(m,.45),7);dot(hx,790-hh,15,dark(m,.55))}box(x+282,590,76,210,dark(c,.45),6);box(x+290,600,60,120,'#ffdf94',4);dot(x+346,712,6,'#fff');
    for(let q=0;q<7;q++){const ax=x+4+q*40;g.beginPath();g.moveTo(ax+8,520);g.lineTo(ax+48,520);g.lineTo(ax+40,590);g.arc(ax+20,590,20,0,PI);g.closePath();fill(q%2?l:m)}
    const sx=x+320,sy=470;box(sx-6,sy-4,12,30,'#1a1440');dot(sx,sy-40,40,'#1a1440');ring(sx,sy-40,34,m,7);if(i%3===0)path(`M${sx-16} ${sy-46}h32l-6 26h-20z`,l);else if(i%3===1){dot(sx-6,sy-34,12,l);line(sx+5,sy-34,sx+5,sy-62,l,6)}else for(let q=0;q<3;q++)dot(sx-14+q*14,sy-40+(q%2)*10,8,l)}
  box(-900,790,3800,20,'#0f3247')})}
function phoTroi(){g.fillStyle=vgrad(-300,800,'#0a1c44','#14506f','#2f8f96','#ffb98a');g.fillRect(-1200,-900,4400,1720)}
function matDuong(o={}){const {y=808}=o;g.fillStyle=vgrad(y,y+480,'#1c5870','#113a55','#0a2440');g.fillRect(-1200,y,4400,1200);
  for(let i=0;i<10;i++){const [c,m]=TIEM[i%6],x=-900+i*382;g.save();fade(.34);for(let q=0;q<7;q++){const yy=y+36+q*44,ww=230-q*14;box(x+142-ww/2+14*sin(T*2+q*1.3+i),yy,ww,15,q%2?m:'#ffe6a8',8)}g.restore()}
  box(-1200,y-8,4400,34,'#7fb3b8');box(-1200,y+16,4400,14,'#3a7484');for(let i=0;i<24;i++)line(-1150+i*180,y-8,-1160+i*180,y+16,'#5a939c',4)}
function cotDen(x,y,s){at(x,y,0,s);box(-9,-560,18,560,'#0c2238',6);box(-24,-20,48,24,'#0c2238',6);curve(0,-550,0,-610,70,-606,'#0c2238',14);box(48,-612,70,22,'#0c2238',8);poly([[50,-590],[116,-590],[240,0],[-70,0]],vgrad(-590,0,'#ffe9a855','#ffe9a800'));glow(83,-588,120,'#ffe28a',.8);done()}
// vũng nước chạy ngược: vòng sóng co vào rồi bật ra một giọt bay lên
function vungNuoc(x,y,a,b,o={}){const {n=5,cao=520,seed=1,c='#8fe0ee',ai=-1}=o;oval(x,y+4,a*1.03,b*1.1,'#0a2c44');oval(x,y,a,b,'#5fc4d6');clip(()=>g.ellipse(x,y,a,b,0,0,TAU),()=>{oval(x-a*.2,y-b*.3,a*.9,b*.7,'#9fe6e6');for(let i=0;i<5;i++)box(x-a+i*a*.42+20*sin(T+i),y-b,a*.12,b*2,['#ffd27a','#ff8a9a','#ffffff'][i%3]+'66',6);
    for(let i=0;i<n;i++){const u=frac(rand(seed+i)+T*.75),px=x+(rand(seed+i*3)-.5)*a*1.5,py=y+(rand(seed+i*5)-.5)*b*1.1;if(u<.5){const k=1-u/.5;for(const q of[1,.62]){g.save();fade((1-k)*1.2);g.beginPath();g.ellipse(px,py,a*.3*k*q+1,b*.42*k*q+1,0,0,TAU);pen('#ffffff',5);g.restore()}}}});
  for(let i=0;i<n;i++){const u=frac(rand(seed+i)+T*.75),px=x+(rand(seed+i*3)-.5)*a*1.5,py=y+(rand(seed+i*5)-.5)*b*1.1;if(u>=.5){const k=(u-.5)/.5,h=cao*k*k+16*k;for(let q=0;q<5;q++){const an=PI+q/4*PI,d=(1-k)*44*clamp(k*5);if(k<.45)dot(px+cos(an)*d,py+sin(an)*d*1.1-6,5*(1-k*2),'#e8fdff')}oval(px,py-h,9,13+13*k,c);dot(px-3,py-h-3,3,'#fff')}}}
KZ.film({
'mua-len'(s){const t=s.t,k=inOut((t-s.at('A soaking')+.55)/1.2),kd=clamp((t-s.at('A soaking')+.35)/max(1,s.d-s.at('A soaking')+.2));
  camera(lerp(560+30*t,1000,k),lerp(800-14*t,560,k),lerp(1.75,1.02,k),lerp(-.05,0,k));phoTroi();moon(1620,-40,70);phoNha();matDuong();cotDen(330,806,1);cotDen(1510,806,1);
  mua({n:150,sp:1.05,seed:5,a:.85,x0:-300,x1:2300,y0:-250,y1:830,day:[5,74],c:'#d4f7ff'});
  // người che ô đi giật lùi phía sau
  {const px=1700-230*max(0,t-1.2);folk(1,px,872,1.05,{pose:'walk',t:20-t*.8,dir:1,lh:[-40,-20],rh:[36,-120],c:{top:'#7a5af0'}});caiO(px+38,628,1.05,{c:'#ffcf3d'});if(t>3.7)vqc(px+38,478,13,{look:[-.4,.6],mood:.3});for(let i=0;i<6;i++){const u=frac(rand(i+4)+t*1.1);oval(px-90+i*52,520-u*420,6,18,'#c8f4ff')}}
  vungNuoc(560,962,360,58,{n:7,seed:4,cao:900});vungNuoc(1420,1010,260,40,{n:4,seed:21,cao:700});vungNuoc(-60,1000,240,44,{n:4,seed:31});
  // con chó: ướt sũng bên trái, khô dần khi lùi sang phải, nước trên lưng bay lên
  if(kd>0){const x=lerp(430,1830,kd)-850*pow(1-clamp(kd*5),3),uot=clamp(1.12-kd*1.25);choNho(x,1010,1.5,{uot,dir:-1,t:30-t,sp:1.25,look:[-.3,-.4]});for(let i=0;i<26;i++){const u=frac(rand(i+60)+t*1.05),xx=x+(rand(i+70)-.5)*330;if(rand(i+90)<uot+.05)oval(xx+(1-u)*8,846-u*760,7,20+10*u,'#d6f8ff')}}
  done();
  mua({n:16,sp:1.7,seed:77,a:.75,day:[11,190],c:'#e6fbff'});
  // giọt nước to ở tiền cảnh, bay ngang ống kính; trong giọt có ai đó
  for(let i=0;i<3;i++){const q=(t-[.5,1.9,3.1][i])/[3.2,2.4,2.6][i];if(q>0&&q<1)giotNuoc([1330,250,1690][i]+30*sin(t*2+i),lerp(1330,-260,q*(1.06-.06*q)),[128,92,74][i],{ai:i?0:17,rot:.05*sin(t*3+i)})}
  vignette(.35,'#04122a');giatBang(s,{len:.4})},
'nut-tua'(s){const t=s.t,p=s.at('pressed rewind'),n=t-p,nhan=bump(t,p-.12,p+.03,p+.75,p+1),k=inOut((t-s.at('Not on a movie')+.35)/1.3),v=T*.02+max(0,n)*.16+k*.1;
  // trời xoay ngược
  bg('#0b1238','#23306e','#5b4a9c','#ff9a86');g.save();g.translate(1100,1180);g.rotate(-v*2.2);for(let i=0;i<150;i++){const r=260+1350*sqrt(rand(i+3)),a=rand(i+11)*TAU,l=(.02+.22*clamp(n/1.4)*(.5+rand(i)))*TAU*.5;ring(0,0,r,i%6?'#dfe6ff':'#ffd98a',2+3*rand(i+5),a,a+l*.6)}g.restore();
  {const mx=1650-n*150*(n>0?1:0),my=280+.00016*pow(mx-1100,2);moon(mx,my,94)}for(let i=0;i<6;i++){const sp=.02+.13*clamp(n)*k+.05*clamp(n);cloud(frac(rand(i+4)-t*sp)*2700-380,lerp(430,900,rand(i+2))-k*70,1+rand(i)*1.1,i%2?'#7a6cc0':'#a78ad0')}
  g.save();g.translate(0,lerp(0,130,k));for(let j=0;j<2;j++)for(let i=0;i<20;i++){const h=(j?170:290)*(.5+.8*rand(i+j*40)),x=-60+i*108;box(x,1010-h,104,h+260,j?'#1a1246':'#33266e',5);if(j)for(let r=0;r<h/40-1;r++)for(let q=0;q<3;q++)if(frac(rand(i*17+r*5+q)+floor(T*3)*.27)<.45)box(x+16+q*28,1024-h+r*40,14,18,'#ffd27a',2)}{const h4=max(...[2,3,4,5].map(i=>.5+.8*rand(i+40))),i4=[2,3,4,5].find(i=>.5+.8*rand(i+40)===h4);vqc(-60+i4*108+52,1010-170*h4-15,15,{look:[.7,-.5],mood:.3,quang:.2})}g.restore();
  mua({n:80,sp:1.3+.9*clamp(n),seed:9,a:.5,day:[4,70]});
  const q=lerp(1.62,.78,k);tayCam(lerp(1010,1390,k)-10*t,lerp(690,800,k)+8*sin(t*1.7),q,{rot:lerp(-.12,-.3,k),nhan,sang:.4+.3*sin(t*5),nhiet:.1});
  if(n>0){shock(lerp(1010,1330,k),lerp(520,690,k),n,{r:900,c:'#ffe08a',w:26});}
  {const u=(t-.3)/3.6;giotNuoc(420+40*sin(t),lerp(1150,-220,u),86,{})}
  // vòng tua khổng lồ trên trời
  if(k>0){g.save();fade(k*.9);muiTua(620,400,2.5+.12*sin(t*5),'#fff4cf');g.restore()}vignette(.35,'#060620')},
'nhieu-dau'(s){const t=s.t,a=s.at('skipped it'),h=t-a,k=inOut((t-s.at('Everybody')+.3)/.9),hut=inCubic(clamp((h+.05)/.4));
  camera(lerp(960+14*t,960,k),lerp(520,560,k),lerp(1.16,1,k));bg('#3a1c4e','#5e2a56','#8f3f4e');for(let i=0;i<14;i++)box(-200+i*180,-200,90,1040,'#ffffff08');
  // cửa sổ mưa ngược, khung ảnh, đèn
  box(1390,70,400,440,'#2a1338',12);clip(()=>g.rect(1410,90,360,400),()=>{box(1400,80,400,420,vgrad(80,500,'#123a66','#2f8f96'));city(520,{c:'#174c69',n:26,h:300,seed:3,t:0});mua({n:34,x0:1380,x1:1800,y0:60,y1:520,sp:.9,day:[2,34]})});line(1590,90,1590,490,'#2a1338',12);line(1410,290,1770,290,'#2a1338',12);path('M1360 50Q1450 300 1350 560H1300V50Z','#c2456b');path('M1820 50Q1740 300 1840 560H1900V50Z','#a5355c');
  box(120,150,210,260,'#d99a4e',10);box(142,172,166,216,'#ffe6b8',4);path('M142 388L200 280L240 330L270 296L308 388Z','#e0705a');dot(270,226,22,'#ffb03d');
  box(-300,830,2600,500,'#3a1632');for(let i=0;i<12;i++)line(-200+i*220,830,-420+i*260,1200,'#2a0f26',6);oval(860,960,780,110,'#c2456b');oval(860,956,690,88,'#e0705a');oval(860,952,560,66,'#ffb07a');
  // tivi: nhiễu bị kéo tuột sang trái, lộ phố mưa
  const bat=clamp(t/.16);softShadow(860,884,420,40,.5);tiviCu(860,560,1.02,(w,hh)=>{box(0,0,w,hh,vgrad(0,hh,'#14506f','#ffb98a'));for(let i=0;i<9;i++)box(i*56,hh*.86-130-90*rand(i+5),50,300,TIEM[i%6][0],3);box(0,hh*.86,w,90,'#113a55');mua({n:36,x0:-10,x1:w,y0:-20,y1:hh,sp:1.1,day:[2,24],a:.8});vqc(w*.24,hh*.78,13);
    if(hut<1){const dx=-w*1.25*hut;g.save();g.translate(dx,0);g.transform(1+hut*.8,0,-hut*.7,1,0,0);hatNhieu(0,0,w,hh,{o:5.2,a:1});hatCam(0,0,w,hh,5.2,.95);g.restore()}
    if(bat<1)box(0,hh*.5*bat,w,hh*(1-bat),'#ffffff')},{ang:.25*sin(t*3)*(1-hut)});if(hut<1)glow(790,540,620,'#dfe8ff',.28+.04*sin(t*7));
  // lưng ghế bành và bàn tay của bạn
  if(k<1){g.save();g.translate(0,900*k);path('M930 1300C900 960 960 800 1130 780C1330 760 1560 770 1640 840C1720 910 1710 1100 1720 1300Z','#1f5d6b');path('M930 1300C930 1010 980 850 1130 830C1330 812 1520 820 1590 880C1650 940 1640 1100 1650 1300Z','#2d8791');for(let i=0;i<4;i++)dot(1130+i*130,920+10*(i%2),9,'#1f5d6b');oval(1330,800,120,128,'#2a1430');oval(1330,770,112,100,'#3d1d42');g.restore();tayCam(1500-1500*k*.2,910+700*k,.62,{rot:-.5,nhan:bump(t,a-.12,a,a+.4,a+.6),uot:0,ao:'#8f6cf0',nhiet:.08})}
  // ai cũng tua: em bé, bà, và một cái chân mèo
  if(k>0){const vao=i=>outBack(clamp((t-s.at('Everybody')-.1-i*.28)/.5));const v0=vao(0),v1=vao(1),v2=vao(2);tayCam(330,1120-300*v0,.52,{rot:.42,nhan:v0>.9?1:0,uot:0,ao:'#5fe08a',da:'#ffd0a1'});tayCam(1640,1120-290*v1,.56,{rot:-.5,nhan:v1>.9?1:0,uot:0,ao:'#e06aa8',da:'#8b5148'});
    if(v2>0){at(990,1230-250*v2,.05,.6);dieuKhien(0,0,1.05,{nhan:v2>.85?1:0,rot:0});path('M-10 380C-30 200-90 60-70-70C-60-150 70-150 86-70C100 40 170 220 190 380Z','#ffb35c');for(let i=0;i<3;i++)path(`M${10+i*18} ${40+i*70}q50 20 90 0v20q-50 16-90 0z`,'#e0803a');for(let i=0;i<4;i++)oval(-52+i*40,-104-(i%3?14:0),19,24,'#ffd9a0');done()}}
  done();vignette(.45,'#160620');giatBang(s,{len:.3})},
'luat-bang'(s){const t=s.t,a=s.at('Someone breathes in'),k=inOut((t-a+.55)/.7),q=T*1.9;
  if(k<1){const f=1-k,z=1+inCubic(k)*6+.75*(1-inOut(t/2.6));camera(lerp(lerp(560,960,inOut(t/2.6)),1000,k),lerp(lerp(420,520,inOut(t/2.6)),600,k),z,-.05+.012*t);bg('#0f3a46','#125c62','#1c8a80');for(let i=0;i<16;i++)box(-300+i*170,-300,8,1800,'#ffffff0c');for(let i=0;i<7;i++){dot(150+i*300,60+(i%2)*930,26,'#0b2a33');line(136+i*300,60+(i%2)*930,164+i*300,60+(i%2)*930,'#2f8f96',6)}
    loiBang(250,300,430,.93-.02*t,-q,{c:'#1a1430'});loiBang(1700,330,400,.4+.02*t,-q*1.4,{c:'#1a1430'});dot(620,930,74,'#0b2a33');dot(620,930,60,TN.kem);dot(1360,930,74,'#0b2a33');dot(1360,930,60,TN.kem);for(const x of[620,1360]){at(x,930,-q*3);for(let i=0;i<5;i++){at(0,0,i*TAU/5);box(-6,24,12,26,'#c9a878',4);done()}done()}
    // dải băng căng ngang, từng ô hình chạy lùi
    const y=640;daiBang([[-60,560],[150,690],[620,1000],[990,y+230],[1360,1000],[1800,700],[2000,560]],26);
    g.save();g.translate(0,-40);box(-200,y-150,2400,310,'#0c0718');box(-200,y-140,2400,290,'#33244f');for(let i=-1;i<8;i++){const x=i*330+caiDat(4000-T*250,330)*1-0,id=caiDat(i+100+floor(max(0,4000-T*250)/330)*-1+4000,5);box(x,y-112,300,234,['#ffd98a','#8fe6d8','#ff9f8a','#b7a6ff','#a8e58a'][id],10);at(x+150,y+6,0,1);
      if(id===0){path('M-60 60C-70-20-30-70 0-70C30-70 70-20 60 60Z','#fff');dot(0,24,26,'#ff9a2e')}else if(id===1){box(-70,-14,140,74,'#c2456b',12);box(-40,-70,18,60,'#fff',4);box(22,-70,18,60,'#fff',4);flame(-31,-70,.3);flame(31,-70,.3)}else if(id===2){dot(0,10,52,'#fff');for(let j=0;j<5;j++)dot(cos(j*TAU/5)*30,10+sin(j*TAU/5)*30,12,'#221836')}else if(id===3){box(-60,-60,34,120,'#4b3ab0',3);box(-16,-84,40,144,'#5a49c8',3);box(32,-30,34,90,'#4b3ab0',3)}else{path('M0-80L50 30H-50Z','#2f8f5a');box(-9,30,18,34,'#7a4a2a')}done()}
    box(-200,y-140,2400,14,'#5a4386');box(-200,y+134,2400,14,'#5a4386');for(let i=0;i<9;i++)poly([[i*300-200+caiDat(9000-T*420,300),y-150],[i*300-130+caiDat(9000-T*420,300),y-150],[i*300-230+caiDat(9000-T*420,300),y+160],[i*300-300+caiDat(9000-T*420,300),y+160]],'#ffffff12');g.restore();
    at(250,300,-q);vqc(0,-150,25,{look:[.4,.3],mood:.4,tay:1,rot:q,smile:.8});done();done()}
  if(k>0){g.save();fade(clamp(k*1.8-.6));const c=s.at('catches fire'),hit=clamp((t-a)/(c-a+.1)),b=t-c;camera(960-10*max(0,t-a),540,lerp(1.18,1.04,k));bg('#3a1658','#7a2a78','#ff8a6a');for(let i=0;i<7;i++){const x=i*330-20;curve(x,30,x+165,150,x+330,30,'#ffe6a8',5);for(let j=0;j<4;j++){const u=(j+.5)/4,p=quad([x,30],[x+165,150],[x+330,30],u);poly([[p[0]-20,p[1]],[p[0]+20,p[1]],[p[0],p[1]+46]],['#ffd23d','#5fe0c8','#ff6f8a','#8fb4ff'][(i+j)%4])}}for(let i=0;i<9;i++){const x=120+i*230,y=330+90*sin(i*2);dot(x,y,14,'#ffffff22')}
    for(const[x,y,cc]of[[1660,250,'#5fe0c8'],[1800,380,'#ffd23d'],[90,240,'#ff6f8a']]){curve(x,y+90,x+30,y+240,x-10,y+430,'#ffffff66',4);oval(x,y+8*sin(t*2+x),74,92,cc);oval(x-24,y-34,16,24,'#ffffff88',-.4)}
    box(-300,900,2600,400,'#5fc9c0');for(let i=0;i<18;i++)for(let j=0;j<3;j++)if((i+j)%2)box(-200+i*140,900+j*90,140,90,'#4bb0a8');
    // mặt cậu bé, hít căng ngực
    at(430,560,-.02+.05*hit,1.18+.05*hit);path('M-260 520C-250 250-120 190 0 190C130 190 250 250 260 520Z','#ff9a3d');oval(0,-20,250,240,'#5a2c1c');oval(14,20,226,226,'#d98a5e');path('M-222-20C-200-190 60-250 200-110C230-70 236-30 232 10C190-60 120-96 40-80C-60-60-150-70-222-20Z','#5a2c1c');dot(-216,40,40,'#d98a5e');oval(150,108,46,30,'#ff7d6a77');for(const d of[-20,130])eye(d,4,34,{look:[.8,.35],mood:.4,shut:0});curve(-54,-56,-20,-80,20,-64,'#5a2c1c',12);curve(100,-66,140,-84,174,-54,'#5a2c1c',12);oval(150,118,lerp(18,30,hit),lerp(14,34,hit),'#5a1a2a');path('M210 40Q250 60 214 84','#c97648',9);path('M-90-190L30-420L110-196Z','#5fe0c8');for(let i=0;i<4;i++)dot(-30+i*30,-220-i*36,14,'#ffd23d');dot(30,-424,24,'#ff6f8a');done();
    if(b<.1)for(let i=0;i<9;i++){const u=frac(i/9+t*1.1),yy=690+(rand(i+5)-.5)*230*(1-u);g.save();fade(.8*sin(u*PI)*hit);curve(lerp(1080,640,u),lerp(yy,696,u),lerp(1000,600,u),lerp(yy,696,u)-20,lerp(930,610,u),lerp(yy,696,u),'#ffffff',7);g.restore()}
    // khói bị hút lại vào bấc, rồi lửa bùng
    at(1290,900,0,1.12);oval(0,8,370,40,'#2a7f7a');oval(0,-4,360,36,TN.kem);box(-280,-200,560,196,'#ff8fae',26);path('M-280-150Q-240-96-200-150Q-160-90-120-150Q-80-100-40-150Q0-92 40-150Q80-96 120-150Q160-90 200-150Q240-100 280-150V-186Q280-204 260-204H-260Q-280-204-280-186Z','#fff4e0');box(-190,-340,380,150,'#ffd98a',22);path('M-190-300Q-150-250-110-300Q-70-244-30-300Q10-250 50-300Q90-246 130-300Q160-262 190-300V-326Q190-344 172-344H-172Q-190-344-190-326Z','#ff6f8a');for(let i=0;i<8;i++)dot(-240+i*68,-70,16,['#5fe0c8','#ffd23d','#8fb4ff'][i%3]);
    vqc(-222,-220,20,{look:[.4,-.4],mood:.5});dot(224,-226,30,'#ff5a4c');curve(224,-254,240,-300,270,-300,'#2f8f5a',7);dot(-20,-366,24,'#ff5a4c');
    for(let i=0;i<5;i++){const x=-140+i*70;box(x-9,-450,18,108,i%2?'#8fb4ff':'#5fe0c8',5);for(let j=0;j<4;j++)line(x-9,-430+j*26,x+9,-440+j*26,'#ffffff',5);line(x,-450,x,-466,'#3a2030',4);
      if(b<0)for(let j=0;j<7;j++){const u=frac(j/7+t*.8),r=1-u;g.save();fade(min(1,u*3)*.7*clamp(hit*3+.25));dot(x+(-420*r*r*(.5+.12*i))+22*sin(j*2+t*3)*r,-470-190*r,5+24*r,'#e8dcff');g.restore()}
      else{const e=outBack(clamp((b-i*.03)/.28));flame(x,-462,(.55+.55*exp(-b*2.2))*e,{seed:i});glow(x,-510,170,'#ffb03a',.45*e)}}done();
    if(b>-.03&&b<.3)dim(.45*(1-max(0,b)/.3),'#fff0b0');done();g.restore();vignette(.3,'#2a0a3a')}},
'ban-thang'(s){const t=s.t,a=s.at('leaves the net'),b=s.at('stops it'),k=inOut((t-s.at('and the striker')+.25)/.7),c=inOut((t-s.at('Nobody looks')+.3)/.6),san=()=>{for(let i=-9;i<10;i++)poly([[960+i*150,430],[960+(i+1)*150,430],[960+(i+1)*620,1300],[960+i*620,1300]],i%2?'#3fbf5f':'#34ad55')};
  const khan=(y,o={})=>{for(let r=0;r<5;r++)for(let i=0;i<34;i++){const x=i*62+(r%2)*31-60,yy=y+r*48-(o.ngoi?0:14*abs(sin(t*6+i))),q=(i*7+r*13)%5;dot(x,yy,17,FOLK[q].skin);box(x-22,yy+13,44,44,FOLK[(q+r)%5].top,12)}};
  if(k<1){camera(960+20*sin(t*.7),lerp(560,520,k),1.08+.5*inCubic(k));bg('#7fe0f5','#d8f8e8');clouds(5,{y0:-40,y1:120});box(-300,170,2600,290,'#2f4a8a');khan(210);box(-300,420,2600,40,'#fff1d6');for(let i=0;i<9;i++)box(-100+i*260,424,180,32,['#ff6f8a','#ffc93d','#4aa3ff'][i%3],4);san();line(-200,560,2200,560,'#ffffffcc',8);
    // tiền đạo ở xa, thủ môn bay ngược dậy
    const day=clamp((t-a+.6)/1.4);folk(3,1010,640,.62,{pose:'run',t:9-t,dir:-1,mood:.4});at(lerp(560,760,day),lerp(960,850,day),lerp(-1.35,0,smooth(day)));folk(2,0,0,1.5,{dir:1,lh:[-92,-150],rh:[96,-160],c:{top:'#ffd23d',leg:'#1f2a5a'},look:[.6,-.6],mood:.7,open:.6});done();
    const m=t-a,u=clamp(m/1.25),bx=lerp(1330,1010,outCubic(u)),by=lerp(520,600,u)-160*sin(u*PI),br=lerp(150,16,outCubic(u)),phong=m<0?1:exp(-m*5)*cos(m*20);
    // lưới phồng ở tiền cảnh
    const nx=i=>i*110-120,ny=j=>j*96-60,day2=(x,y)=>{const d=hypot(x-1330,y-520),f=exp(-d*d/70000)*phong;return[x+(x-1330)*f*.35,y+(y-520)*f*.35+18*sin(x*.01+t*2)]};
    if(m>0)bongDa(bx,by,br,-t*7);g.save();fade(.92);for(let i=0;i<21;i++){g.beginPath();for(let j=0;j<=26;j++){const p=day2(nx(i),j*48-60);j?g.lineTo(...p):g.moveTo(...p)}pen('#ffffff',5)}for(let j=0;j<14;j++){g.beginPath();for(let i=0;i<=44;i++){const p=day2(i*50-120,ny(j));i?g.lineTo(...p):g.moveTo(...p)}pen('#ffffff',5)}g.restore();if(m<=0)bongDa(bx+4*sin(t*40),by,br,-t*7);
    box(120,-80,46,1300,'#ffffff');box(152,-80,14,1300,'#c8d8e8');box(1780,-80,46,1300,'#ffffff');box(1812,-80,14,1300,'#c8d8e8');box(120,690,130,16,'#c8d8e8',8);vqc(214,668,20,{look:[.8,.2],mood:.4,sx:1});done()}
  if(k>0){g.save();g.beginPath();const w=k*1.2*W;poly2([[W-w,0],[W+9,0],[W+9,H],[W-w-260,H]]);g.clip();const h=t-b,z=lerp(1.12,1,clamp((t-b+1)/1.5));camera(960,lerp(560,330,c),lerp(z,1.55,c));bg('#6fd0f0','#bff0e8');box(-300,-60,2600,640,'#27407c');for(let r=0;r<6;r++)for(let i=0;i<22;i++){const x=i*100+(r%2)*50-60,ng=clamp((h+.5)*2-rand(i+r*7)*.8),yy=40+r*92-(1-ng)*46-(1-ng)*20*abs(sin(t*7+i)),q=(i*7+r*13)%5,f=FOLK[q];box(x-36,yy+28,72,80,FOLK[(q+r)%5].top,20);if(ng<.8)for(const d of[-1,1])limb(x+d*30,yy+44,x+d*46,yy-46,46,50,-d,FOLK[(q+r)%5].top,15);oval(x,yy-5,33,33,f.hair);oval(x,yy+3,29,28,f.skin);const vui=1-ng;eye(x-10,yy-1,6.5,{look:[0,.6]});eye(x+10,yy-1,6.5,{look:[0,.6]});mouth(x,yy+(vui>.4?12:19),17,{smile:vui>.4?1:-.8,open:vui>.4?.6:0});if((i+r*3)%6===1){poly([[x-34,yy-26],[x+34,yy-26],[x,yy-74]],TIEM[i%6][1])}}
    vqc(1185,392,22,{look:[0,.5],mood:-.2,smile:-.6});
    for(let i=0;i<50;i++){const u=clamp(1-(h+1.3)/2-rand(i)*.25);if(u>0){at(rand(i+9)*1900,lerp(-60,560,rand(i+3))*u+(1-u)*-80,t*4+i);box(-9,-5,18,10,['#ffd23d','#ff6f8a','#fff'][i%3],2);done()}}
    box(-300,586,2600,60,'#fff1d6');for(let i=0;i<9;i++)box(-100+i*260,594,180,44,['#ff6f8a','#ffc93d','#4aa3ff'][i%3],6);
    // bảng tỉ số lật về
    const lat=clamp((h-.05)/.35);box(1500,60,340,190,'#141433',18);box(1512,72,316,166,'#20224d',12);g.save();g.translate(1590,155);g.scale(1,abs(cos(lat*PI))+.02);text(0,4,lat<.5?'1':'0',116,{c:'#ffd23d',qa:lat<=0||lat>=1});g.restore();text(1670,150,'–',80);text(1750,159,'0',116,{c:'#ffd23d'});
    if(c<1){g.save();g.translate(0,1500*c);box(-300,640,2600,700,'#3fbf5f');for(let i=0;i<8;i++)box(-200+i*330,640,165,700,'#34ad55');
      // chân tiền đạo đỡ bóng
      const u=clamp((h+.75)/.75),px=lerp(1750,1010,u),py=lerp(560,868,u*u);limb(620,560,560,1010,250,260,1,'#1f2a5a',96);path('M500 970h110q60 0 70 50h-190z','#1b1436');box(500,860,96,110,'#fff',20);limb(660,540,lerp(860,880,smooth(u)),lerp(960,890,smooth(u)),250,250,-1,'#27357a',100);at(lerp(860,880,u),lerp(960,890,u),lerp(-.1,-.35,u));box(-60,-130,92,110,'#fff',18);path('M-64-30h100q84 6 96 56h-196z','#ff5a4c');box(-60,20,190,14,'#fff',6);done();limb(450,60,300,430,220,220,1,'#ff5a4c',84);dot(300,440,40,'#8b5148');path('M400 600C380 300 400 0 430-400H800C800 0 800 300 770 600Z','#ff5a4c');path('M690-400H800C800 0 800 300 770 600H680C720 300 720 0 690-400Z','#d93a3f');text(560,190,'9',210,{c:'#fff1d6',qa:false});limb(770,40,960,380,220,220,-1,'#d93a3f',84);dot(964,388,40,'#8b5148');box(396,520,378,110,'#27357a',34);
      bongDa(px,h>0?868+min(130,900*h*h)*0+(h>.1?lerp(0,90,smooth((h-.1)/.4)):0):py,78,-t*6*(h<0?1:0));if(h>0&&h<.4)puff(1010,900,h,{r:120,dur:.4,c:'#d8ffb8',rise:10});g.restore()}
    done();g.restore()}
  if(t<s.at('leaves the net')+3)giatBang(s,{len:.35})},
'thanh-pho'(s){const t=s.t,a=s.at('Towers'),b=s.at('Roads roll up'),c=s.at('The forest'),k=clamp((t-a+.3)/(b-a+1.2)),du=inOut((t-b+.2)/1.6),rg=(t-c+.45);
  camera(lerp(900,1010,s.p),lerp(500,600,smooth(s.p)),lerp(1.12,1,s.p));bg('#5fd6e0','#b5f0dd','#ffe6b0');sun(1560,190,86,{halo:1.8});for(let i=0;i<6;i++)cloud(frac(rand(i+4)-t*.05*(1+rand(i)))*2700-380,90+190*rand(i+2),.8+rand(i)*.7);peaks(640,'#6fb8c8',{h:220,snow:'#ffffff',seed:5,n:7});hills(640,'#57c08a',{amp:36,seed:3});
  g.fillStyle=vgrad(640,1200,'#8fd66a','#4fae5a');g.fillRect(-400,660,2800,900);
  // tháp: tầng trên cùng nhấc lên rồi biến khỏi hình
  const T5=[[250,11,'#ff8a6a',210],[560,15,'#ffffff',230],[900,13,'#5a7bf0',220],[1230,17,'#ffc93d',210],[1550,10,'#c86ad0',230]];
  T5.forEach(([x,n,cc,w],i)=>{const con=max(0,n*(1-k*1.16)+i*.35*(k>0?-k:0)),fl=floor(con),du2=con-fl,y0=790+(i%2)*36;softShadow(x+w/2,y0+4,w*.7,24,.3);for(let f=0;f<fl;f++)tangNha(x,y0-(f+1)*48,w,cc,i*40+f);
    if(fl<n&&con>0){const y=y0-(fl+1)*48-(1-du2)*150;tangNha(x,y,w,cc,i*40+fl);line(x+20,y,x+w/2,y-70,'#3a2a5a',4);line(x+w-20,y,x+w/2,y-70,'#3a2a5a',4);line(x+w/2,y-70,x+w/2,-300,'#3a2a5a',5);box(x+w/2-13,y-86,26,24,'#ffc93d',5);if(i===1)vqc(x+w/2,y-100,19,{look:[.5,.6],mood:.5,smile:.8})}
    if(con<=0){box(x-10,y0-12,w+20,16,'#b98a5a',5);for(let q=0;q<4;q++)box(x+10+q*w/4,y0-34,10,26,'#d9a868',3)}});
  // cần cẩu tháp
  for(const[x,h,d]of[[480,650,1],[1470,600,-1]]){g.save();fade(1-smooth((t-c)/.8));for(let i=0;i<h/50;i++){line(x-16,810-i*50,x+16,760-i*50,'#e08a2a',5);line(x+16,810-i*50,x-16,760-i*50,'#e08a2a',5)}line(x-16,810,x-16,810-h,'#ff9a2e',9);line(x+16,810,x+16,810-h,'#ff9a2e',9);at(x,810-h,.03*sin(t));line(-150*d,0,430*d,0,'#ff9a2e',14);line(0,-60,430*d,0,'#e08a2a',5);line(0,-60,-150*d,0,'#e08a2a',5);line(0,0,0,-60,'#ff9a2e',9);box(-160*d-24,-6,52,46,'#5a4a6e',5);box(-24,0,48,50,'#ffe19a',6);done();g.restore()}
  // đường cuộn lại như thảm: từ phải sang trái
  const xr=lerp(2300,-300,du);g.save();g.beginPath();g.rect(-600,800,xr+600,400);g.clip();box(-600,872,3200,168,'#4a4668');box(-600,872,3200,12,'#fff1d6');box(-600,1028,3200,12,'#fff1d6');for(let i=0;i<20;i++)box(-560+i*170,948,96,14,'#ffd23d',4);g.restore();
  // xe tải chạy lùi, chở mảnh nhà
  for(let i=0;i<4;i++){const x=frac(rand(i+3)+.25*i-t*.17)*2700-380;if(x<xr-140||du<=0)xeTai(x,i%2?1012:938,i%2?1:.86,T5[i%5][2],t)}
  if(du>0&&du<1){const r=70+90*du;oval(xr+6,1050,r*1.1,24,'#17301c55');dot(xr,1040-r,r,'#4a4668');g.save();g.beginPath();for(let i=0;i<60;i++){const q=i/59,an=q*TAU*2.6+t*5,d=r*(1-q*.85);i?g.lineTo(xr+cos(an)*d,1040-r+sin(an)*d):g.moveTo(xr+cos(an)*d,1040-r+sin(an)*d)}pen('#ffd23d',8);g.restore();box(xr-8,870,10,168,'#2f2c48')}
  // rừng đi bộ về, từ hai bên
  if(rg>0)for(let i=0;i<17;i++){const tr=i%2,z=i/17,yy=740+z*330,vao=outCubic(clamp((rg-rand(i+2)*.9)/1.9)),x=lerp(tr?2250:-320,140+rand(i*3+1)*1640,vao),di=vao<.97?1:0,b2=di*abs(sin(t*9+i))*16;for(const d of[-1,1]){const st=di*sin(t*9+i+(d>0?0:PI));limb(x+d*14,yy-30-b2,x+d*20+st*26,yy-max(0,st)*10,20,22,d,'#6b3f5c',12)}tree(x,yy-26-b2,.95+z*.75,{seed:i,c:['#2fbf71','#3fa35a','#7ac24a'][i%3],kind:i%4===0?'pine':'round',sway:.05+di*.05,t:t*2});if(i%3===0){eyes(x,yy-170-z*90,12,{gap:3,look:[tr?-.7:.7,0],seed:i})}}
  {const con=max(0,15*(1-k*1.16)+.35*(k>0?-k:0));if(con<=0){const e=clamp((k-.862)*8);vqc(675,lerp(700,808,e*e)-10*abs(sin(t*3)),19,{look:[.7,.2],mood:.5})}}done();giatBang(s,{len:.4,dau:0})},
'mat-troi-uong'(s){const t=s.t,a=s.at('swallows it'),b=s.at('On this tape'),k=inOut((t-b+.3)/1.1),nuot=clamp((t-.8)/1.2);
  camera(960,lerp(560,600,k),lerp(1,1.04,k),.02*sin(t*.5));bg('#14092e','#4a1036','#b3321f');stars({n:90,a:.8});
  if(k<1){g.save();fade(1-k*1.3);
    // dải sáng đổ về
    for(let i=0;i<26;i++){const an=PI+(i+.5)/26*PI+.05*sin(t+i),r0=1500,L=smooth(clamp((t+.4-rand(i)*.4)/.9));g.beginPath();for(let j=0;j<=24;j++){const u=j/24,r=lerp(r0,420,u*L),q=an+.09*sin(u*7+t*4+i)*(1-u);const x=960+cos(q)*r,y=1010+sin(q)*r*.98;j?g.lineTo(x,y):g.moveTo(x,y)}pen(['#fff3a6','#ffc93d','#ff9340'][i%3]+'cc',10+16*rand(i+4));for(let j=0;j<3;j++){const u=frac(rand(i*3+j)+t*.7),r=lerp(1500,470,u);dot(960+cos(an)*r,1010+sin(an)*r*.98,9+8*u,'#ffffff')}}
    {const z2=smooth((t-a+.35)/.9);if(z2>0){g.translate(960,860);g.scale(1+.85*z2,1+.85*z2);g.translate(-960,-860-40*z2)}}glow(960,1010,1100,'#ff8a2a',.6);const w=1+.02*sin(t*8)*nuot;at(960,1010,0,w,2-w);sun(0,0,560,{halo:1.3});
    eyes(0,-330,62,{gap:3.1,look:[0,-.7],mood:.2,shut:nuot>.6?.32+.1*sin(t*8):blink(),bc:'#8a2410'});const mo=.5+.5*abs(sin(t*8));oval(0,-150,lerp(96,120,mo),lerp(70,104,mo),'#7a1c14');clip(()=>g.ellipse(0,-150,lerp(90,112,mo),lerp(62,96,mo),0,0,TAU),()=>{for(let i=0;i<9;i++)curve(-150+i*38,-420,-60+i*15+20*sin(t*9+i),-250,0,-60,['#fff3a6','#ffc93d','#fff'][i%3],14)});for(const d of[-1,1])oval(d*250,-210,66*(1+.12*mo),44*(1+.12*mo),'#ff6a2a88');done();
    vqc(1420,640,34,{look:[-.8,.4],mood:.6,smile:.2,rot:.2*sin(t*3)});caiO(1442,572,.48,{c:'#5fe0c8',rot:.25+.1*sin(t*3)});g.restore()}
  if(k>0){g.save();fade(k);const z=1.4-.4*k;g.translate(960,540);g.scale(z,z);g.translate(-960,-540);bg('#ff9a2e','#ff7a1f','#e0481a');
    for(let i=0;i<46;i++){const x=rand(i+5)*2100-90,y=rand(i+50)*1200-60;g.save();fade(.35);oval(x,y,50+70*rand(i),16+18*rand(i+3),i%2?'#ffc93d':'#d93a16',rand(i)*3+.2*sin(t+i));g.restore()}
    // những cái cống trên mặt Mặt Trời
    congXoay(1010,560,400,t,{to:1});congXoay(210,250,150,t+2);congXoay(1780,230,170,t+5);congXoay(300,930,170,t+9);congXoay(1720,960,130,t+4);
    const u=t*1.6,r=300-46*max(0,t-b);if(r>40)vqc(1010+cos(-u)*r,560+sin(-u)*r*.62,38,{rot:-u,look:[0,1],mood:.8,open:.6});for(let i=0;i<22;i++){const q=frac(rand(i+3)-t*.0+t*.35),an=rand(i)*TAU-q*7,rr=lerp(900,150,q);dot(1010+cos(an)*rr,560+sin(an)*rr*.7,12*(1-q*.5),'#fff7c2')}g.restore()}
  done();vignette(.35,'#2a0618')},
'trai-dat-tan'(s){const t=s.t,a=s.at('comes apart'),b=s.at('and the rocks into dust'),c=s.at('The Sun spreads'),d=s.at('and goes out'),k=inOut((t-b+.35)/.9),v=t-a;
  if(k<1){const sk=v>0?shake(22*exp(-v*1.6)+4):[0,0];camera(960+sk[0],540+sk[1],lerp(1.12,1,smooth(t/2))+inCubic(k)*-.35);space({c:['#070b2a','#101d4d','#1d3a7a'],neb:['#1c4fb8','#7a2a8f','#0f6a8f'],seed:4});sun(1690,170,64,{halo:2.6});moon(lerp(330,190,t/4),260-30*t,lerp(70,60,t/4));
    const nong=clamp((t-.3)/(a-.2)),R=430;
    if(v<0){glow(900,600,R*1.7,'#ff5a1f',.8*nong);earth(900,600,R,{spin:-T*.12,burn:nong*.5,ang:-.8});g.save();fade(nong*.82);dot(900,600,R*.99,rgrad(900,600,R*.1,R,'#ffd23d','#ff7a1f','#c92a1a'));for(let i=0;i<14;i++){const an=rand(i+3)*TAU,q=R*.8*sqrt(rand(i+31));blob(900+cos(an)*q,600+sin(an)*q,50+46*rand(i),'#7a1f1a',{seed:i})}g.restore()}else{glow(900,600,760,'#ff7a2a',.6*exp(-v*.5));for(let i=0;i<54;i++){const an=rand(i+2)*TAU,q=sqrt(rand(i+20))*R*.92,sp=(130+470*rand(i+8))*(.6+q/R),x=900+cos(an)*(q+sp*v*.75),y=600+sin(an)*(q+sp*v*.62),z=(50+92*rand(i+30))*(1+v*.35*rand(i+4)),lo=mix(['#c2552e','#9a3d33','#d97a3a'][i%3],i%3?'#3a7fc0':'#4fae5a',clamp(.5-v*.35));rock(x,y,z,{c:lo,seed:i,rot:v*(rand(i)-.5)*4});if(i%2)glow(x,y,z*1.1,'#ff8a2a',.35*exp(-v*.7))}
      sphere(900,600,max(1,R*.55*(1-v*.55)),'#ffb03a',{sh:'#ff5a1f',atmo:'#ff8a2a'})}
    if(v<0)for(let i=0;i<9;i++){const an=i*.7+.3,l=nong*R*(.5+.4*rand(i));let p=[900+cos(an)*60,600+sin(an)*60];g.beginPath();g.moveTo(...p);for(let j=1;j<6;j++)g.lineTo(900+cos(an+.18*(rand(i*7+j)-.5)*3)*(60+l*j/5),600+sin(an+.18*(rand(i*7+j)-.5)*3)*(60+l*j/5));if(l>20)pen('#fff3a6',17*nong)}
    if(v>0)for(let i=0;i<3;i++)rock(lerp([300,1700,980][i],[-500,2500,1200][i],v/1.6),lerp([800,820,300][i],[1500,1300,-500][i],v/1.6),170+130*v,{c:'#6a3a4a',seed:i+70,rot:v+i});
    const ex=v<0?1480:1480+150*v,ey=v<0?780:780-80*v;rock(ex,ey+60,66,{c:'#8a6a8e',seed:9,rot:.2*sin(t)});vqc(ex,ey-26,36,{look:[-.8,-.1],mood:v>0?.9:.3,open:v>0?.7:0});done()}
  if(k>0){g.save();fade(k);const e=t-c,tan=smooth(clamp((e+.1)/(d-c+.2))),tat=smooth(clamp((t-d)/.45));camera(960,540,lerp(1.5,1,smooth((t-b)/3)),-.14);bg(mix('#1a1038','#070a1e',tat),mix('#4a1d4e','#0d1432',tat),mix('#a8452f','#141d3f',tat));stars({n:120,seed:9});for(let i=9;i>0;i--)oval(960,560,(230+i*88)*(1+tan*.5),(66+i*27)*(1+tan),alpha(mix(['#ffb05a','#d9604a','#8a4a8f'][i%3],'#22305f',tat),.2*(1-tan*.55)));
    for(let j=0;j<2;j++){for(let i=0;i<700;i++){const lop=j,rr=230+780*sqrt(rand(i+j*500)),an=rand(i*3+j*77)*TAU-t*(520/rr)*.55*(1+tan*.3),y=sin(an)*rr*.3,tr=y<0;if(tr===(lop===1))continue;const rx=rr*(1+tan*.6),x=960+cos(an)*rx,yy=560+y*(1+tan*1.1);const z=2+11*pow(rand(i*7+j),4)*(1-tan*.7);dot(x,yy,z,i%4===0?mix('#ffd98a','#5a6aa0',tat):i%3?mix('#d9805a','#3a4a80',tat):mix('#8a5a9c','#2a3a6a',tat))}
      if(j===0){const r=150+520*tan;g.save();fade(1-tat*.96);if(tan<.35)sun(960,560,150*(1+tan*1.6),{halo:2.4});g.save();fade(clamp(tan*3));for(let i=0;i<13;i++){const an=i*2.4;glow(960+cos(an+t*.2)*r*.6*rand(i+3),560+sin(an)*r*.42*rand(i+9),r*.72,['#ffb03a','#ff7a3a','#e0508a'][i%3],.4*(1-tan*.45))}g.restore();eyes(960,540,34*(1+tan),{gap:3+tan*2,look:[0,.2],shut:clamp(.15+tan*1.05),bc:'#7a2410'});mouth(960,540+90*(1+tan),50*(1+tan),{smile:.2,open:tan*.5,c:'#7a2410'});g.restore()}}
    {const an=-t*.5+.9;vqc(960+cos(an)*640,560+sin(an)*230,36,{look:[-.7,0],mood:tat?.8:.2,smile:.1})}done();g.restore()}
  vignette(.35,'#05061a');if(t<1)giatBang(s,{len:.4})},
'mot-phan-ba'(s){const t=s.t,a=s.at('a third'),b=s.at('lost the only'),c=s.at('The rest'),k=inOut((t-c+.4)/1.3);
  camera(lerp(980,1400,k)+8*t,lerp(560,250,k),lerp(1.02,1.75,k));bg('#141650','#3f3a9c','#a868c0','#ffb59a');stars({n:130,seed:14});
  for(let i=0;i<8;i++){const x=[180,520,1500,1760,1120,800,320,1420][i]-t*(5+3*i),y=[210,110,180,360,90,250,400,400][i],r=[120,60,170,70,54,90,50,60][i]*(1+.75*k);thienHa(x,y,r,{k:i,rot:i,quay:-t*.15,nghieng:.35+.4*rand(i+2)});if(i===2||i===0){const ng=i===2&&t>c+.5?bump(t,c+.5,c+1,c+2,c+2.6):0;eyes(x,y,i?15:12,{gap:2.6,shut:.45+.5*ng,look:[.6,0]});mouth(x,y+30,22,{smile:.1,open:ng})}}
  hills(720,'#4a3a92',{amp:30,seed:8});hills(800,'#36297a',{amp:36,seed:18});
  // dải băng làm con đường tới chân trời, một phần ba đã cuộn vào lõi
  {const pt=(e,u)=>[lerp(960+e*22,520+e*800,u)+130*sin(u*PI),716+584*u];const dai=(e0,e1,u0,u1,c)=>{const p=[];for(let q=0;q<=8;q++)p.push(pt(e0,lerp(u0,u1,q/8)));for(let q=8;q>=0;q--)p.push(pt(e1,lerp(u0,u1,q/8)));poly(p,c)};dai(-1.12,1.12,0,1,'#1a1236');dai(-1,1,0,1,'#5a4290');for(let i=0;i<9;i++){const w=i+frac(t*.55),u0=pow(w/9,2.3),u1=pow(min(9,w+.82)/9,2.3);dai(-.84,.84,u0,u1,['#5fd6e0','#ff9a2e','#3fbf5f','#ff8fae','#2f8f96','#ffd23d'][caiDat(i-floor(t*.55)+600,6)]);dai(-.84,-.3,u0,u1,'#ffffff2e')}}
  // lõi băng to bên phải đang quấn
  softShadow(1560,1030,330,36,.5);loiBang(1560,760,280,.55+.012*t,-t*2.2,{c:'#171030'});daiBang([[1010,1010],[1200,1040],[1420,1046],[1560,1038]],22);
  // chỗ Trái Đất vừa đứng
  const px=640,py=470,m=t-b;g.save();g.setLineDash([22,18]);g.lineDashOffset=t*30;ring(px,py,118,'#dff3ff',7);g.setLineDash([]);g.restore();const lo=1-smooth((t-.5)/1.2);if(lo>0){g.save();fade(lo);earth(px,py,112,{spin:-T*.1});g.restore()}else puff(px,py,t-1.6,{r:150,c:'#cfe6ff',dur:1.3});for(let i=0;i<8;i++){const u=frac(i/8+t*.12);g.save();fade(.6*sin(u*PI));dot(px+cos(i*2.1)*(110+60*u),py+sin(i*2.1)*(110+60*u),6,'#bfe0ff');g.restore()}
  oval(500,866,60,11,'#120c2a66');vqc(500,824,34,{look:[.3,-.9],mood:.6,smile:-.5});if(k>.5)vqc(1190,330,34,{look:[.7,-.4],mood:.5,smile:-.3});
  tayCam(lerp(1150,1250,k),lerp(890,1000,k),.8,{rot:-.42,nut:'tua',nhan:.9-.9*bump(t,b,b+.3,c,c+.4),nhiet:.1});
  // thước một phần ba
  {const q=s.on('a third',.6,.2),x0=1330,w=460,y=96;g.save();fade(clamp(t*2)*(1-k));box(x0,y,w,34,'#120c2a',17);box(x0+5,y+5,(w-10)*q*.335,24,TN.vang,12);for(const u of[1/3,2/3])line(x0+w*u,y-8,x0+w*u,y+42,'#ffffff',5);muiTua(x0+w+52,y+17,.5);g.restore()}
  done();vignette(.35,'#070620')},
});
function bongDa(x,y,r,rot){softShadow(x,y+r*1.04,r*.8,r*.16,.25);sphere(x,y,r,'#ffffff',{sh:'#a9b4d8',draw(R){g.rotate(rot);const p=(a,b,q)=>poly(Array.from({length:5},(_,i)=>[a+cos(i*TAU/5+q)*R*.27,b+sin(i*TAU/5+q)*R*.27]),'#221a3e');p(0,0,0);for(let i=0;i<5;i++){const an=i*TAU/5;p(cos(an)*R*.86,sin(an)*R*.86,an);line(cos(an)*R*.27,sin(an)*R*.27,cos(an)*R*.62,sin(an)*R*.62,'#221a3e',R*.045)}}})}
function tangNha(x,y,w,c,seed){box(x,y,w,46,c);box(x+w*.76,y,w*.24,46,dark(c,.2));box(x-4,y,w+8,7,lite(c,.35));for(let q=0;q<5;q++)box(x+14+q*(w-24)/5,y+14,(w-24)/5-12,24,rand(seed+q)<.6?'#cfeffa':'#3a5a9a',3)}
function xeTai(x,y,s,c,t){at(x,y,0,s);oval(0,4,150,14,'#17162e55');box(-150,-34,300,22,'#2f2a4a',6);tangNha(-140,-82,180,c,3);tangNha(-120,-128,130,c,7);box(56,-104,92,82,'#ff5a4c',14);box(92,-94,48,36,'#bff0ff',6);for(const d of[-96,-20,98]){dot(d,-8,23,'#17122e');dot(d,-8,10,'#c9c3dc');at(d,-8,-t*8);line(-9,0,9,0,'#5a5478',4);done()}done()}
function congXoay(x,y,r,t,o={}){at(x,y,0,1,.68);dot(0,0,r*1.12,'#c23212');dot(0,0,r,'#ffb03a');for(let i=0;i<9;i++){const q=1-i/9;g.beginPath();for(let j=0;j<=40;j++){const u=j/40,an=i*TAU/9+u*4.4-t*2.4,d=r*(1-u*.72);j?g.lineTo(cos(an)*d,sin(an)*d):g.moveTo(cos(an)*d,sin(an)*d)}pen(i%3===0?'#fffbe0':i%3===1?'#ffd84d':'#ff7a1f',r*(.05+.05*rand(i)))}dot(0,0,r*.3,'#7a1c14');dot(0,r*.03,r*.25,'#3a0a1a');if(o.to)for(let i=-2;i<3;i++){line(i*r*.09,-r*.22*cos(i*.5),i*r*.09,r*.22*cos(i*.5),'#8f8aa8',r*.03)}ring(0,0,r*.29,o.to?'#d8d2ea':'#c23212',r*.035);done()}

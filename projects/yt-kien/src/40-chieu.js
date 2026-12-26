// ===== CHIỀU: CON NON NHÀ KHÁC (38–44)
KZ.enter({'to-khac':{type:'wipe',dir:'left',len:.6},'mai-lo':{type:'push',dir:'up',len:.55},'hon-soi':{type:'iris',x:1290,y:560,len:.55},'chua-lai':{type:'iris',x:1000,y:760,len:.7},'hai-dao-quan':{type:'zoom',x:960,y:540,len:.6}});
const CH=GIO.chieu;
const OL={...CH,dat:'#5a6a2a',dat2:'#9aa83a',gan:'#3a4f22',giua:'#5f7a30',sang:'#fff0a0',toi:'#1f2a10',la:'#e0a03a',la2:'#ffd15a',la3:'#a8702a',reu:'#b9cf4f'};
const TT={...CH,dat:'#3a2a72',dat2:'#5a4aa0',gan:'#241a56',giua:'#4a3a92',sang:'#ffb8c8',toi:'#120a36',la:'#e0709a',la2:'#ff9a8a',la3:'#6a4ab0',reu:'#7a8ad0'};
// màu các nhà kiến khác
const KHA={tim:{dau:'#8a6ad0',nguc:'#5f45a8',bung:'#33246e',chan:'#2a1c58',tat:'#d9c8ff',vien:'#c4a8ff',ham:'#20123f',mieng:'#3a206a'},
 moc:{dau:'#4f8f86',nguc:'#33706e',bung:'#173f4a',chan:'#12323c',tat:'#c8f0d8',vien:'#a8e8d0',ham:'#0c242c',mieng:'#123a40'},
 az:{dau:'#5f9ad8',nguc:'#3f74b8',bung:'#1f3f80',chan:'#1a3068',tat:'#d8f0ff',vien:'#b8e0ff',ham:'#122450',mieng:'#1a3a70'},
 ti:{dau:'#ffc34d',nguc:'#e0902a',bung:'#8a4a1a',chan:'#6a3414',tat:'#fff0c0',vien:'#fff0a8',ham:'#4a200a',mieng:'#8a3a10'},
 ban:{dau:'#ffc04a',nguc:'#d97a24',bung:'#5a2310',chan:'#45180c',tat:'#fff0c8',vien:'#ffe0a0',ham:'#38140a',mieng:'#7a3410',nga:'#ffe2a0'}};
// ống hầm trong mặt cắt đất
function ham(c,w,o={}){const {c1='#a8432f',c2='#e88a4a'}=o;g.save();g.lineCap=g.lineJoin='round';net(c,0,c.dai);pen(alpha('#ffcf8a',.5),w+12);net(c,0,c.dai);pen(c1,w);g.translate(0,w*.12);net(c,0,c.dai);pen(c2,w*.66);g.restore()}
KZ.film({
'to-khac'(s){const p=CH,m=s.on('bắt được mùi',.9,.35),mh=s.hit('bắt được mùi'),b=s.on('Hơn nửa',.8,.35,inOut),h=s.hit('Hơn nửa'),V='#d98aff';
  if(b<1){camera(lerp(1080,1010,s.p*2),lerp(540,500,m),lerp(1.12,1.24,m)+1.2*b);phongCan(p,{key:'c',dx:s.t*16});sun(470,430,150,{c:'#ffd15a',hot:'#fff6c0',edge:'#ff5a2f'});g.save();fade(.5);for(let i=0;i<4;i++)poly([[470,430],[2100,140+i*230],[2100,220+i*230]],alpha('#ffe08a',.35));g.restore();
    canhNgang(-300,2300,900,260,p.gan,{reu:p.reu,seed:5});hang(906,{n:5,s:.8,v:110,k:{...p.k,dau:p.la,nguc:p.giua,bung:p.gan,chan:p.gan,tat:p.xa,vien:p.xa2},seed:4});
    const c=cong([[2200,300],[1900,430],[1720,300],[1540,420],[1420,330],[1330,420]]);soiMui(c,{col:V,w:30,p:max(.05,m),dam:1});
    const X=760;kien(X,930,2.7,{k:p.k,sau:1,look:mh>-.2?[.9,-.45]:[.4,.1],gat:mh>-.2?-.18-.05*sin(s.t*9):.04*sin(s.t*2),nang:.1*m,mayN:mh>.6?.3:-.1,cuoi:mh>.7?.9:.3,sang:m*.8,rauN:[36,-104,130+14*sin(s.t*11)*m,-128+18*sin(s.t*9)*m],rauX:[62,-92,174,-104]});done()}
  if(b>0){g.save();fade(b);const z=lerp(1.25,1,outCubic(h/2.4));bg('#ffd76a','#ff7a4a','#c02846');camera(960,470,z);sun(1240,430,120,{c:'#ffe07a',hot:'#fff6c0',edge:'#ff5a2f'});for(let i=0;i<9;i++){g.save();g.translate(300+i*180,760);than(40+50*rand(i),760,mix('#c5344a','#e8543f',rand(i+3)),{vach:0,re:.4});g.restore()}box(-300,700,2600,500,'#8d1f48');
     // đoàn quân tới miệng hang, ngược nắng
     const S0={dau:'#4a0f3a',nguc:'#3f0c36',bung:'#2f0a30',chan:'#2a0a2e',tat:'#8a2a4a',vien:'#ff9a5a',ham:'#1c0620',mieng:'#2a0a2e',nga:'#6a1f44'};for(let i=0;i<6;i++){const x=1560+i*150-min(h+.4,2.2)*90;conNgang(x,716,.62,s.t*150+i*30,S0,{dir:-1,loai:i%3===1?'linh':''})}
     const sx=lerp(1500,1090,outCubic((h+.3)/1.3));kien(sx,730,1.5,{k:S0,dir:-1,sau:1,di:sx/1.5,look:[.5,.5],gat:.12,ngui:h>1.1?.7:0,bong:0});
     {const cn=s.on('con non',1.3,.2);if(cn>0)for(const d of[-1,1])kien(960+d*lerp(1250,470,outCubic(cn)),800,1.9,{k:S0,dir:-d,loai:'linh',look:[.6,.4],ham:.3+.4*abs(sin(s.t*5)),gat:.1,bong:0})}
     // vách hang tối, chừa miệng tròn
     g.save();g.beginPath();g.rect(-600,-600,3200,2400);const mq=blobPts(960,430,1,{n:16,amp:.06,seed:3,t:0}).map(q=>[960+(q[0]-960)*640,430+(q[1]-430)*400]).reverse();g.moveTo(mq[0][0],mq[0][1]);for(const q of mq)g.lineTo(q[0],q[1]);g.closePath();g.fillStyle='#2a1030';g.fill('evenodd');g.restore();smoothPts(mq);pen('#ff9a5a',9);smoothPts(blobPts(960,430,1,{n:16,amp:.06,seed:3,t:0}).map(q=>[960+(q[0]-960)*690,430+(q[1]-430)*440]));pen('#5a1f4a',26);
     // khay nhộng của nhà này + hai con thợ tím ôm con
     box(-300,850,2600,500,'#45183f');box(-300,850,2600,14,'#8a3a6a');
     for(let i=0;i<10;i++){const u=outBack((h-.25-i*.09)/.3),x=375+i*130;if(u<=0)continue;g.save();g.translate(x,930);g.scale(u,u);{const cn=s.hit('con non');if(i<6&&cn>0)g.translate(0,-26*abs(sin((cn-i*.08)*7))*exp(-cn*1.2))}dot(0,0,60,i<6?'#ffd98a':'#6a2a5a');if(i<6)i%2?nhong(0,2,.95,-.3):auTrung(0,2,.8,{seed:i});else i===6?cangBoCap(-14,0,.7,.2):i===7?chauChau(10,34,.42):i===8?gian(6,26,.24):monAn(0,0,1,0);g.restore()}
     tag(700,800,'hơn nửa khẩu phần',{p:s.on('khẩu phần',.5,.2),size:56,b:'#f2245f'});kien(130,868,.95,{k:KHA.tim,look:[.8,-.5],mayN:-.5,cuoi:-.8,ham:.3,gat:-.1,lun:3*sin(s.t*30),om:()=>hangNgang(1)});kien(1800,868,.95,{k:KHA.tim,dir:-1,look:[.8,-.5],mayN:-.5,cuoi:-.8,gat:-.1,lun:3*sin(s.t*31+1),om:()=>hangNgang(1)});done();g.restore()}
  vignette(.35,p.toi)},
'om-con-chay'(s){const p=CH,d=s.hit('Địch còn'),r=s.on('Địch còn',.6,.0),l=s.on('họ đã ôm',1.9,.1,inOut),q=s.hit('trèo lên');const K=KHA.moc;
  // thân cỏ cao vút: thế giới cao 2600
  camera(lerp(860,980,l),lerp(600,-900,l),lerp(1.0,1.08,l));box(-400,-2200,2800,3000,vgrad(-2000,800,'#f0a83a','#ffd76a','#fff6b8'));sun(420,-180,170,{c:'#fff0a0',hot:'#ffffff',edge:'#ffb03a'});
  for(let i=0;i<12;i++){const x=-250+i*210+60*rand(i);g.save();g.translate(x,760);than(50+80*rand(i+3),2900,mix('#d9b84a','#6a8a3a',.2+.7*rand(i+7)),{seed:i,re:.5});g.restore()}
  for(let i=0;i<18;i++){g.save();g.translate(rand(i)*2300-200,-1900+rand(i+5)*1700);g.rotate(rand(i+2)*TAU);la(170+170*rand(i+8),mix('#9aa83a','#4a7a3a',rand(i+1)));g.restore()}
  datRung(OL,{dx:300,y:770});
  // tổ thợ mộc dưới gốc
  path('M760 800C800 690 900 650 980 652C1100 654 1180 700 1230 800Z','#7a5a2a');path('M980 652C1100 654 1180 700 1230 800H1090C1080 740 1040 690 980 652Z','#5a3f22');oval(900,770,60,44,'#241a10');
  const st=cong([[985,800],[1000,500],[960,150],[1010,-250],[980,-650],[1010,-1010]]);net(st,0,st.dai);pen('#2f5f4a',78);net(st,0,st.dai);pen('#5f9a4f',52);g.save();g.translate(-14,0);net(st,0,st.dai);pen('#a8c85a',12);g.restore();
  for(const [y,dir,L] of[[330,1,420],[-60,-1,460],[-420,1,400]]){g.save();g.translate(985,y);g.scale(dir,1);g.rotate(-.35+.03*sin(s.t*1.4+y));la(L,'#5f8f4a',{gan:'#d8f09a66'});g.restore()}
  // đoàn bế con leo lên: con nào cũng ôm một nhộng
  dan(st,{n:26,s:.6,v:230,k:K,rong:12,mang:()=>1,p:clamp(.25+s.t*.22)});for(let i=0;i<4;i++){const u=frac(s.t*.55+i/4);conNgang(lerp(1240,1010,u)+(i%2?0:-0),798,.52,s.t*220+i*20,K,{dir:-1,mang:1})}
  // tán lá trên cùng: cả nhà ngồi nép
  g.save();g.translate(1010,-1010);const lx=[[-1,-.12,760],[1,-.08,800]];for(const [dir,a,L] of lx){g.save();g.scale(dir,1);g.rotate(a);la(L,'#7fae4a',{rong:.16,gan:'#e8ffb088'});g.restore()}for(let i=0;i<8;i++){const x=-560+i*150+(i>3?70:0),nh=6*abs(sin(s.t*5+i*1.3));kien(x,-24-34*sin((i%4+1)/5*PI)-nh,.82+.1*(i%3),{k:K,dir:i<4?1:-1,look:[.7,.9],mayN:-.4,cuoi:q>1.2?.8:-.3,gat:.22,bong:0,om:()=>hangNgang(1)})}g.restore();
  // sóng kiến đỏ phía xa
  for(let R=0;R<3;R++)hang(812+R*46,{n:7,s:.5+.09*R,v:90,k:p.k,seed:R*5+2,x0:-900+min(s.t,3)*60+l*500,span:1050,loai:i=>i%4===2?'linh':''});
  if(r>0&&l<.6){const x0=lerp(330,330,0),x1=880;g.save();fade(1-l*2);line(x0,700,lerp(x0,x1,outCubic(r)),700,'#fff4d6',9);line(x0,672,x0,728,'#fff4d6',9);if(r>.8)line(x1,672,x1,728,'#fff4d6',9);g.restore();tag(605,620,'hơn 2 mét',{p:r*(1-l*3),size:66,b:'#f2245f'})}
  done();tienCanh(OL,{trai:1,phai:0,tren:0,dx:l*900});vignette(.22,OL.toi)},
'mai-lo'(s){const p=CH,K=KHA.az,n=s.on('nộp tiền',.5,.1),th=s.hit('Họ thả'),f=s.on('Họ thả',1.5,-.2,inOut),x=s.hit('xúm lại'),di=s.on('đi tiếp',1.3,.2,inOut),up=s.on('cái tổ trên cao',1.2,.2,inOut);
  const cy=lerp(lerp(330,1720,f),60,up),z=lerp(lerp(1.08,1,f),1.55,up);camera(lerp(lerp(960,1000,f),830,up),cy,z);box(-500,-600,3000,2900,vgrad(-500,1900,'#3a3a9a','#a86ac8','#ffb0a8'));glow(300,1500,900,'#ffe0d0',.7);
  for(let i=0;i<9;i++){g.save();g.translate(-200+i*290,2000);than(90+70*rand(i),2900,mix('#8a6ac8','#5a4aa8',rand(i+4)),{seed:i+2,re:.7});g.restore()}for(let i=0;i<16;i++){g.save();g.translate(rand(i+3)*2300-200,-500+rand(i+15)*1000);g.rotate(rand(i+2)*TAU);la(220+190*rand(i+8),mix('#4a4ab0','#2a2a78',rand(i+1)));g.restore()}
  // thân cây chủ
  g.save();g.translate(1500,2010);than(330,3000,'#3a2a72',{seed:3,li:'#7a5ac0'});g.restore();canhNgang(170,1500,-40,90,'#3a2a72',{reu:TT.reu,seed:4});
  // tổ giấy Azteca: thạch nhũ dưới cành
  const lac=.012*sin(s.t*1.3);g.save();g.translate(1010,30);g.rotate(lac);path('M-250-10C-330 120-300 300-210 420C-180 540-120 520-90 440C-60 600 10 620 40 470C80 560 150 540 160 420C260 320 300 130 230-10Z','#d9a86a');path('M60-10C120 150 110 330 40 470C80 560 150 540 160 420C260 320 300 130 230-10Z','#a86a45');for(let i=0;i<13;i++){const y=30+i*32,w=240-abs(i-4)*13;curve(-w,y,0,y+34,w*.92,y,alpha('#7a3f3a',.45),7)}for(const [a,b,r] of[[-120,150,34],[40,250,40],[-40,80,24],[130,130,26],[-150,290,24]]){oval(a,b+4,r+9,r*.8+8,'#7a3f3a');oval(a,b,r,r*.75,'#2a0a2e')}
   for(let i=0;i<14;i++){const u=s.t*.35*(rand(i)<.5?-1:1)+i*2.7,x=-20+170*sin(u*.7+i)*cos(i),y=210+165*sin(u*.5+i*1.9),x2=-20+170*sin((u+.05)*.7+i)*cos(i),y2=210+165*sin((u+.05)*.5+i*1.9);conTren(x,y,atan2(y2-y,x2-x)+(rand(i)<.5?PI:0),.4+.1*rand(i+3),s.t*60+i*20,K)}g.restore();
  // hàng thợ đứng mép cành ném nhộng xuống như trả tiền
  for(let i=0;i<4;i++){const X=370+i*190,nem=bump(frac((th+1+i*.3)*.8),.05,.2,.3,.5);kien(X-60,-38,.72,{k:K,dir:1,look:up>.5?[.7,.3]:[.5,.9],cuoi:up>.6?1:-.6,mayN:-.3,gat:.25-.4*nem,bong:0,lun:up>.7?-10*abs(sin(s.t*8+i)):0,om:up<.3&&nem<.6?()=>hangNgang(1):null})}
  // nhộng rơi: xoay lấp lánh như đồng xu
  for(let i=0;i<13;i++){const t0=-.55+i*.19,u=(th-t0)/1.35;if(u<0)continue;const X=400+(i%3)*190+50*rand(i),Y=u<1?lerp(-60,1905,u*u*.55+u*.45):1905-60*abs(sin(clamp((u-1)*3)*PI))*(u<1.34);if(x>.1+i*.07)continue;nhong(X,Y,.95,u<1?s.t*9+i:rand(i)*.6);if(u<1)spark(X+30,Y-40,20*abs(sin(s.t*8+i)),'#ffe45e',s.t)}
  // đoàn quân dưới gốc
  datRung(TT,{dx:900,y:1900});for(let R=0;R<3;R++)for(let i=0;i<8;i++){const tx=330+i*165+R*60,sx=-500+i*70,X=lerp(lerp(sx,tx,outCubic((th+.6)/2.2)),tx-2100,di*di),mang=x>.2+i*.07;conNgang(X,1945+R*56,.7+.1*R,(di>.02?-X:X)+i*30,p.k,{dir:di>.02?-1:1,mang:mang?1:0,loai:i%6===3?'linh':''})}
  tag(1000,1590,'phí qua đường',{p:s.on('xuống gốc',.5,.1)*(1-di*3),size:66,b:'#f2245f'});done();vignette(.3,TT.toi)},
'hon-soi'(s){const K=KHA.ti,p=CH,k=s.on('kéo vào',1.1,.4,inOut),v=s.hit('Vừa khít'),o=s.hit('Nhà không'),e=s.hit('đâu nhé');camera(lerp(1000,900,k)+80*s.on('Nhà không',1.2,0,inOut),lerp(560,580,k),lerp(1.34,1.16,k));
  // lát cắt căn hộ tí hon trong cành khô, ngoài cửa là trời đỏ
  bg('#8fe0d0','#3fa8b0','#1f5f86');glow(1700,300,700,'#f0fff0',.7);for(let i=0;i<7;i++){g.save();g.translate(1360+i*110,1100);g.rotate(-PI/2+(rand(i)-.5)*.8);la(420+260*rand(i+3),mix('#2a8a9a','#174f78',rand(i+5)));g.restore()}
  path('M-400-400H1330C1260-120 1390 60 1330 260C1300 380 1300 420 1310 440H-400Z','#6a3a3a');path('M-400 1500H1390C1330 1250 1410 1050 1350 860C1320 740 1310 700 1310 680H-400Z','#6a3a3a');for(let i=0;i<15;i++){const y=i<7?-20+i*44:760+(i-7)*46;curve(-300,y,500,y+16*sin(i),1290,y+8*cos(i*2),i%2?'#7f4a44':'#542a34',9)}
  // phòng: trần ấm, đèn là vệt nấm sáng
  path('M-300 330C-100 210 560 210 860 330C980 400 1040 440 1320 440V680C1060 680 980 720 860 800C560 900-100 900-300 800Z','#c96a3a');path('M-300 330C-100 210 560 210 860 330C980 400 1040 440 1320 440V470C1040 470 960 440 840 380C560 290-60 300-300 400Z','#8a3a34');path('M-300 800C-100 900 560 900 860 800C980 720 1060 680 1320 680V650C1040 650 960 690 850 760C560 850-80 850-300 740Z','#f0a35a');for(let i=0;i<5;i++)glow(80+i*170,330+20*sin(i),120,'#ffe08a',.35+.1*sin(s.t*2+i));for(let i=0;i<6;i++){g.save();g.translate(80+i*140,312);g.rotate(PI);nam(.3+.12*rand(i),'#ffd15a');g.restore()}
  // giường nhộng và hai đứa canh
  for(let i=0;i<8;i++)nhong(70+i*62,800-(i%2)*34,.62,-.2+.1*i,'#fff0c8');
  const run=v>0&&v<1?0:1;const lo=o>.2?.6:0;
  // hòn sỏi: lăn từ trong ra miệng
  const px=lerp(760,1235,k),pr=118;const zit=v>-.05?1:0;
  for(let i=0;i<3;i++){const X=lerp(560-i*110,1010-i*120,k)-(zit?20:0);kien(X,745-(i?0:8)+lerp(20,-30,clamp((X-800)/200))*(X>800?1:0),.98-.08*i,{k:K,di:X,look:o>0?[.8,-.1]:[.8,.1],cuoi:e>0?1:zit?.6:.1,mayN:zit?-.2:.4,lid:o>0&&e<0?.1:0,gat:zit?-.05:.1,lun:o>-.1&&o<1.6?2.2*sin(s.t*34+i):0,bat:!zit?{}:{0:[126,-64]}})}
  kien(330,770,.86,{k:K,look:[.9,-.1],cuoi:e>0?1:.1,mayN:-.4,lun:o>0?2*sin(s.t*31):0,om:()=>hangNgang(1)});
  // râu quân địch sờ ngoài cửa rồi bỏ đi
  const dich=smooth((v+.5)/.7)*(1-smooth((e+.1)/.8)),dx=lerp(620,0,dich);if(dich>0){kien(1990+dx,1010,3.1,{k:p.k,dir:-1,look:[.7,.1],mayN:.4,ham:.4+.3*abs(sin(s.t*7)),gat:.05+.05*sin(s.t*4),rauN:[36,-104,170+26*sin(s.t*10),-104+60*sin(s.t*7)],rauX:[62,-92,186+20*sin(s.t*9+1),-40+50*sin(s.t*8)],bong:0});for(let i=0;i<3;i++)goGo(1372,500+50*i,frac(s.t*1.4+i*.33)*.8,'#ffffff')}
  at(px,560+0*k,k*5+(zit?.02*sin(s.t*30)*dich:0),1);dot(0,0,pr+6,'#3a1a34');dot(0,0,pr,'#b9a8c8');path('M-70 94C-20 60 70 60 112-34C130 30 96 112 0 118C-30 118-50 110-70 94Z','#8a78a4');oval(-38,-50,40,22,'#e8dcf4',-.6);dot(34,10,13,'#8a78a4');dot(-30,40,9,'#8a78a4');done();
  if(v>0)shock(px,560,v,{r:300,c:'#fff0c0',w:20,dur:.5});
  // biển vắng nhà treo ngoài cửa; khe hé một con mắt
  if(o>-.1){const u=outBack((o+.1)/.4);at(1490,200,.08*sin(s.t*3)*(.4+.6*exp(-o)),u);line(-90,-300,-60,0,'#4a2030',7);line(90,-300,60,0,'#4a2030',7);done();tag(1490,235,'VẮNG NHÀ',{p:u,size:62,b:'#0f5a5f',r:.03*sin(s.t*3)})}
  if(e>.2){const u=smooth((e-.2)/.3);at(px-10,560-pr-4,0,1);oval(0,0,62,36*u,'#2a0a20');eye(6,0,27*u+.1,{look:[.8,.2*sin(s.t*5)],shut:e>.75&&e<.9?1:0,iris:'#2a1038'});done()}
  done();vignette(.34,p.toi)},
'tran-vao'(s){const p=CH,A={c:'#f0914a',c2:'#a8432f'},t1=s.on('Quân của Sáu',1.2,.4,inOut),b=s.on('bế đi',.8,.2),w=s.on('lũ kiến mới nở',1,.6,inOut);const be=s.on('từng phòng',1.4,.3,inOut),cy=lerp(lerp(lerp(330,560,t1),960,be),1060,w),cx=lerp(lerp(lerp(960,760,t1),760,be),1290,w),z=lerp(lerp(lerp(1.0,1.45,t1),1.4,be),1.75,w);camera(cx,cy,z);
  box(-900,-900,3800,1200,vgrad(-300,170,'#c02846','#ff7a4a','#ffd76a'));sun(1500,60,120,{c:'#ffd15a',hot:'#fff6c0',edge:'#ff5a2f'});for(let i=0;i<12;i++){g.save();g.translate(-500+i*260,180);than(60+50*rand(i),900,mix('#8d1f48','#c5344a',rand(i)),{seed:i});g.restore()}
  matDat(p,170,{A:'#7a2f3a',B:'#4f1c38',C:'#2f1030'});matDat;box(-900,1560,3800,900,'#2f1030');box(-900,164,3800,16,'#e06a3f');g.save();g.drawImage(layer('catphu',2,2,()=>{}),0,0);g.restore();
  const H1=cong([[930,120],[940,330],[760,480],[600,560]]),H2=cong([[900,420],[1080,560],[1290,640]]),H3=cong([[640,600],[700,820],[560,1010]]),H4=cong([[1260,700],[1180,900],[1270,1060]]),HS=[H1,H2,H3,H4];HS.forEach(c=>ham(c,104));
  const P=[[560,590,250,125,1],[1330,660,270,130,2],[540,1060,300,140,3],[1290,1100,320,150,4]];P.forEach(q=>phong(q[0],q[1],q[2],q[3],{...A,seed:q[4]}));
  // con non trong phòng, vơi dần
  const voi=clamp((s.t-s.at('bế đi'))/(s.d-s.at('bế đi'))*1.1);P.forEach((q,j)=>{for(let i=0;i<11;i++){if(i/11<voi*(1.1-.12*j)-.05)continue;const x=q[0]-q[2]*.62+i*q[2]*.124,y=q[1]+q[3]*.55-(i%2)*30;j%2?nhong(x,y,.62,.3*(i%3-1)):auTrung(x,y,.55,{seed:i+j,rot:.1*(i%3-1),cuoi:-.6})}});
  // dòng quân đỏ chảy xuống, luồng bế gói trắng chạy ngược lên
  const vao=clamp((s.t+.3)/(s.at('từng phòng')+.6));HS.forEach((c,i)=>{const pp=clamp(vao*2.2-[0,.45,.8,1][i]);if(pp<=0)return;dan(c,{n:round(c.dai/38),s:.56,v:300,k:p.k,lan:-22,rong:10,p:pp,seed:i*7+1,loai:j=>j%9===4?'linh':''});if(b>0)dan(c,{n:round(c.dai/52),s:.56,v:210,k:p.k,lan:-24,dir:-1,rong:8,mang:()=>1,seed:i*5+3})});
  P.forEach((q,j)=>{const v=clamp(vao*2.4-[.5,.9,1.3,1.5][j]);for(let i=0;i<7*v;i++){const u=s.t*.5+i/7+j*.2,x=q[0]+q[2]*.66*sin(u*2.1+i),d=cos(u*2.1+i)>0?1:-1;conNgang(x,q[1]+q[3]*(.55+.05*(i%3)),.5,s.t*170+i*30,p.k,{dir:d,mang:i%2&&b>0?1:0})}
    for(let i=0;i<3;i++){const x=q[0]+q[2]*(.3+.17*i)*(j%2?1:-1);kien(x,q[1]+q[3]*.6,.46,{k:KHA.tim,look:[.5,-.4],mayN:-.5,cuoi:-.8,dir:j%2?-1:1,lun:3*sin(s.t*29+i),bong:0})}});
  // mặt đất: quân kéo tới
  for(let R=0;R<2;R++)hang(160+R*10,{n:12,s:.44,v:230,k:p.k,x0:-900,span:1840,seed:R*4+2});if(b>0)hang(172,{n:9,s:.46,v:210,dir:1,k:p.k,x0:950,span:1900,seed:12,mang:()=>1});
  // kiến mới nở: nhợt màu, ngơ ngác
  for(let i=0;i<3;i++){const N={...KHA.tim,dau:'#e8d8f4',nguc:'#d0bce4',bung:'#b09acb',chan:'#9a86b8',tat:'#ffffff'};const x=1170+i*120;kien(x,1186,.62,{k:N,look:[sin(s.t*2+i),-.5],cuoi:-.1,mayN:-.4,mat:1.25,bong:.2,lun:w>0?-18*abs(sin(s.t*5+i)):0})}
  done();vignette(.36,'#1c0620')},
'chua-lai'(s){const K=KHA.tim,m=s.on('mất gần hết',.7,.2),me=s.on('còn mẹ',1.3,.3,inOut),h=s.hit('còn mẹ'),l=s.on('sẽ đông lại',.9,.2),kc=s.on('hầu như',.8,.2);camera(lerp(960,1040,me),lerp(520,600,me),lerp(1.0,1.42,me));bg('#1f1440','#2f1c5a','#20123f');matDat(CH,-240,{A:'#3a2a6a',B:'#2a1a50',C:'#1a0f38',re:1});
  // giếng trời nhỏ rọi ánh chiều cuối
  phong(960,620,860,390,{c:'#5a4aa8',c2:'#352570',vien:'#b8a0ff',seed:5});ham(cong([[1500,-300],[1440,60],[1330,330]]),130,{c1:'#352570',c2:'#4a3a90'});g.save();fade(.55);poly([[1385,60],[1500,60],[1330,940],[760,940]],lgrad(1440,60,1000,940,'#ffb08a',alpha('#ffb08a',.02)));g.restore();glow(1430,120,260,'#ff9a6a',.5);
  path('M130 830C400 780 700 800 960 806C1240 800 1540 780 1800 826C1700 960 1300 1010 960 1010C600 1010 240 960 130 830Z','#7a68c8');path('M130 830C400 780 700 800 960 806C1240 800 1540 780 1800 826C1500 830 1240 836 960 838C700 836 400 830 130 830Z','#a492ea');
  // vỏ kén trống, dấu chân: con đã bị bế đi
  for(let i=0;i<9;i++){const x=250+i*165+40*rand(i);g.save();fade(.75);g.translate(x,850+34*rand(i+3));g.rotate(rand(i+7)-.5);path('M-34 0C-34-20 10-26 34-10L20-4L36 4C20 20-34 18-34 0Z','#d8ccf4');path('M34-10L20-4L36 4C10 10 0-2 34-10Z','#4a3a90');g.restore()}
  for(let i=0;i<14;i++){const u=frac(i/14+s.t*.035);g.save();fade(.6*sin(u*PI));dot(1340-420*u+30*sin(i+s.t),200+640*u,4+3*rand(i),'#ffd0b0');g.restore()}
  const rh=max(0,h-.9),x=1060;
  // quân đỏ bế con đi ngang, ngửi kiến chúa rồi thôi
  for(let i=0;i<4;i++){const T0=s.t+1.7-i*.75,dung=i===2?1.5:0,tt=T0<2.6?T0:max(2.6,T0-dung),X=-260+tt*420,ng=i===2&&T0>2.6&&T0<4.1;if(X<2300)kien(X,834+8*(i%2),1.0,{k:GIO.chieu.k,di:X/1.02,look:ng?[.4,-.8]:[.7,0],gat:ng?-.25:0,cuoi:.4,om:ng?null:()=>hangNgang(1),rauN:ng?[36,-104,120+16*sin(s.t*14),-150]:undefined})}
kienChua(x,850,1.35,{k:K,look:me>.2?[-.9,.5]:[.2,.3+.2*sin(s.t)],cuoi:me>.4?.9:-.5,gat:me>.2?-.16:.1+.03*sin(s.t*1.6),phong:1+.05*bump(h,.3,.7,.9,1.2)});
  // quả trứng mới
  if(h>.7){const u=outBack((h-.7)/.5);glow(672,840,150*u,'#fff0c0',.55+.15*sin(s.t*3));at(672,846-20*(1-u),-.1,u);oval(0,-22,40,27,'#fff6e0');path('M-40-22C-30 0 30 0 40-22C38 8-38 8-40-22Z','#e0c8d8');oval(-12,-32,14,6,'#ffffff');done()}
  // thợ sống sót bò về
  for(let i=0;i<4;i++){const u=outCubic((h+.4-i*.28)/1.6),X=lerp(-240-i*160,470-i*150,u);if(h>-.6)kien(X,870+(i%2)*26,.92,{k:K,di:X/.92,look:[.8,.3],cuoi:.8,mayN:-.2,lun:h>2?-8*abs(sin(s.t*5+i)):0})}
  for(let i=0;i<2;i++){const u=outCubic((h-i*.4)/1.8);if(h>0)kien(lerp(2200,1560+i*150,u),868+20*i,.92,{k:K,dir:-1,di:u*600,look:[.8,.3],cuoi:.8})}
  done();if(kc>0&&me<.5)tag(1500,250,'mẹ còn nguyên',{p:kc*(1-me*3),size:60,b:'#7a4ad0'});vignette(.45,'#0d0628')},
'hai-dao-quan'(s){const p=CH,K=p.k,B=KHA.ban,z=s.on('Mỗi bên',.7,.4,inOut),x=s.hit('xô nhau'),r=s.on('rồi thôi',.8,.35,inOut),q=s.hit('đại chiến');const gan=z*(1-r);
  if(gan<1){camera(960,540,lerp(1.1,1.0,s.p)*(1+1.6*gan));thamLa(p,'ng',{});
    // rễ cây chia ngã ba
    const R1=cong([[-300,300],[300,420],[860,540],[1000,560],[1500,300],[2250,-60]]),R2=cong([[2250,860],[1600,760],[1040,560],[900,560],[420,820],[-300,1130]]);for(const c of[R1,R2]){g.lineCap='round';g.save();g.translate(12,26);net(c,0,c.dai);pen(alpha('#12062e',.45),190);g.restore();net(c,0,c.dai);pen('#6a2446',180);net(c,0,c.dai);pen('#a83a4f',128);g.save();g.translate(-6,-34);net(c,0,c.dai);pen('#d96a55',26);g.restore()}
    // hai đoàn: trước ngã ba thì chững lại, sau thì ai về đường nấy
    const L1=cong([[-300,300],[300,420],[800,530]]),L2=cong([[2250,860],[1600,760],[1110,590]]),O1=cong([[-300,300],[300,420],[700,520],[840,600],[420,820],[-300,1130]]),O2=cong([[2250,860],[1600,760],[1180,610],[1090,520],[1500,300],[2250,-60]]);
    if(r<.3){const pp=clamp(.45+s.t*.32);dan(L1,{n:30,s:.66,v:q>-.4?60:220,k:K,rong:36,p:pp,seed:3,loai:i=>i%6===2?'linh':''});dan(L2,{n:30,s:.66,v:q>-.4?60:220,k:B,rong:36,p:pp,seed:5,loai:i=>i%6===2?'linh':''})}else{dan(O1,{n:46,s:.66,v:260,k:K,rong:30,seed:3,loai:i=>i%6===2?'linh':''});dan(O2,{n:46,s:.66,v:260,k:B,rong:30,seed:5,loai:i=>i%6===2?'linh':''})}
    const dg=.9+.1*sin(s.t*12);for(let i=0;i<4;i++){const y=470+i*56,day=18*max(0,sin(s.t*7+i));kienTren(872+day-(r>.3?14:0),y,.12,.72,{k:K,loai:'linh',look:[.7,0]});kienTren(1048-day+(r>.3?14:0),y+16,PI+.12,.72,{k:B,loai:'linh',look:[.7,0]})}done()}
  if(gan>0){g.save();fade(smooth(gan*1.6));const xo=x>-.15?[0,.55,1.1].reduce((a,t0)=>a+bump(x+.15,t0,t0+.13,t0+.16,t0+.42),0):0,sh=xo>.7?shake(9):[0,0];bg('#ffd76a','#ff7a4a','#c02846');camera(960+sh[0],560+sh[1],lerp(1.3,1.02,gan));sun(960,430,210,{c:'#ffd15a',hot:'#fff6c0',edge:'#ff5a2f'});for(const d of[-1,1])for(let i=0;i<5;i++){g.save();g.translate(960+d*(330+i*190),930);than(90+60*rand(i),1200,mix('#8d1f48','#c5344a',i/6),{seed:i});g.restore()}canhNgang(-300,2300,900,260,p.gan,{reu:p.reu,seed:12});
     for(const d of[-1,1]){const k=d<0?K:B;for(let i=0;i<3;i++)kien(960+d*(760+i*230),900-4*i,1.15,{k,dir:-d,loai:i%2?'linh':'tho',look:[.8,-.2],cuoi:-.2,gat:-.1+.07*sin(s.t*9+i),lun:-8*abs(sin(s.t*7+i))});
       const X=960+d*(lerp(520,410,xo));kien(X,930,2.25,{k,dir:-d,loai:'linh',look:[.8,.0],mayN:.75,lid:.2,ham:.15+.5*(1-xo)*(.5+.5*sin(s.t*10+d)),gat:.05+.16*xo,cuoi:-.8,nang:.05,di:X*.4})}
     for(const t0 of[0,.55,1.1]){const u=x+.02-t0;burst(960,650,u,{n:12,r:230,c:['#ffffff','#ffe45e'],size:14,dur:.45})}done();g.restore()}
  tag(960,130,'lính canh ngã ba',{p:s.on('lính canh',.5,.1)*(1-r*3),size:64,b:'#541440'});vignette(.32,p.toi)},
});

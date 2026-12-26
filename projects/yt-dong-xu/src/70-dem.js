// ===== ĐÊM: 58–63
KZ.enter({'dem-xuong':{type:'fade',len:.5,c:'#141a4a'},'tran-trui':{type:'wipe',dir:'left',len:.5},'dong-dan':{type:'push',dir:'up',len:.5},'thi-tham':{type:'zoom',x:960,y:430,len:.6},'ca-phe':{type:'wipe',dir:'right',len:.45},'ngu-day':{type:'fade',len:.6,c:'#0c0a2a'}});
// đầu người xem khi nằm: mặt hướng +x, xoay tùy ý. nham = 1 nhắm mắt
function dauBan(x,y,s,rot,o={}){const {nham=1,look=[.3,0],smile=.4,open=0,mood=0}=o;at(x,y,rot,s);dot(-30,-46,26,'#7a2d4d');oval(0,0,62,60,'#7a2d4d');oval(4,12,54,50,'#ffd0a1');clip(()=>g.ellipse(4,12,55,51,0,0,TAU),()=>path('M-60 6C-30 4-6-20 4-38C24-14 44-10 66-8L60-54H-64Z','#7a2d4d'));dot(-46,16,11,'#ffd0a1');oval(38,30,10,6,'#ff6f6f66');eyes(18,10,8.5,{gap:4,look,shut:nham,mood,bc:'#7a2d4d'});mouth(20,34,20,{smile,open});done()}
// giường có người nằm nhìn ngang; gốc giữa mép dưới nệm
function giuong(x,y,s,o={}){const {nham=1,tay=0,look,tho=T}=o;at(x,y,0,s);const h=6*sin(tho*1.6);softShadow(0,96,620,34,.45);for(const X of[-560,520])box(X,-10,44,110,'#5e2140',10);box(-620,-250,60,320,'#8a3a4e',26);box(-606,-240,26,300,'#b8566a',13);box(-580,-30,1160,70,'#8a3a4e',18);box(-566,-96,1130,80,'#fff0dc',34);box(-566,-60,1130,44,'#e8cbb8',22);path('M-540-104C-560-190-330-200-310-120C-300-90-520-80-540-104Z','#ffffff');
  dauBan(-392,-176+h*.4,1.25,-PI/2+.32,{nham,look});
  g.beginPath();g.moveTo(-318,-92);g.bezierCurveTo(-300,-190+h,-190,-226+h,-60,-214+h);g.bezierCurveTo(120,-214+h,180,-190,300,-250);g.bezierCurveTo(380,-280,420,-220,520,-190);g.quadraticCurveTo(580,-140,560,-50);g.lineTo(-300,-50);g.closePath();fill('#5a48c8');g.save();g.clip();for(let i=0;i<9;i++)curve(-260+i*100,-260,-220+i*100,-140,-280+i*104,-40,i%2?'#8f80ff':'#7566e8',34);curve(-318,-92,-250,-210+h,-60,-214+h,'#c9c0ff',26);g.restore();if(tay>0){const p=limb(-250,-170,lerp(-200,-470,tay),lerp(-150,-330,tay),110,110,1,'#7a6cf0',36);dot(p[0],p[1],21,'#ffd0a1')}done()}
KZ.film({
'dem-xuong'(s){const l=s.hit('switch off'),b=s.on('The market does not',1.5,.5,inOut),toi=clamp((l+.05)/.18);camera(lerp(820,960,b),lerp(330,1290,b),lerp(1.22,1.0,smooth(clamp(s.t/2)))+.0*b);
  // tầng dưới: khu chợ vẫn sáng
  at(0,740);troiCho({y:600,c:['#141a52','#3a3a9a','#c4609a','#ffb380']});phoXa(300+s.t*12,560,{c1:'#7a4a9e',c2:'#2a5a8e'});choTang(1);at(1500,980,0,1.0);done();at(330,1000,.03*sin(s.t*2));done();done();
  // tầng trên: phòng ngủ
  box(-600,-900,3200,1560,vgrad(-300,660,'#2c3488','#4a4aa8','#6a5ab8'));for(let i=0;i<14;i++)for(let j=0;j<8;j++)spark(-120+i*170+(j%2)*85,-260+j*120,9,'#8f8ae866');
  box(1180,-60,470,470,'#c9c0ff',235);clip(()=>g.arc(1415,175,212,0,TAU),()=>{g.fillStyle=vgrad(-60,400,'#10164a','#3a4ab0');g.fillRect(1180,-60,480,480);for(let i=0;i<22;i++)dot(1200+rand(i)*430,-40+rand(i*3)*420,2+2*rand(i),'#fff');moon(1460,130,66,{c:'#fff0cf'});hills(330,'#1c2470',{amp:20,seed:3,base:500})});box(1406,-40,18,430,'#c9c0ff');box(1200,166,430,18,'#c9c0ff');poly([[1230,400],[1600,400],[1360,660],[760,660]],'#c9d6ff1f');
  box(-600,650,3200,24,'#8a5a8e');const den=1-toi;
  // tủ đầu giường và đèn ngủ
  box(120,440,190,214,'#6b2a4a',14);box(136,470,158,70,'#8a3a5a',10);dot(215,505,9,VANG);if(den>0)glow(214,330,620*den,'#ffd98f',.75);line(214,440,214,350,MAN2,12);path('M140 356L176 236H252L288 356Z',mix('#6a6aa8',VANG,den));
  giuong(880,612,1.12,{nham:clamp((s.t-s.at('You lie down')-.5)/.3),tay:bump(l,-.7,-.1,.2,.8),look:[-.4,.2]});
  if(toi>0){g.save();fade(.34*toi*(1-.0*b));box(-600,-900,3200,1560,'#0a0c3a');g.restore();for(let i=0;i<3;i++){const u=frac(s.t*.32+i/3);g.save();fade(sin(u*PI)*toi);text(420+120*u+i*14,310-200*u,'z',60+50*u,{c:'#dfe4ff',w:900,qa:false});g.restore()}}
  // sàn nhà cắt ngang
  box(-600,662,3200,86,'#3a1840');box(-600,662,3200,18,'#b8566a');for(let i=0;i<22;i++)box(-560+i*150,692,120,40,i%2?'#5e2a50':'#4e2046',8);
  done();vignette(.35,'#080a2e')},
'tran-trui'(s){const r=s.hit('loses all'),b=s.on('Only the bare metal',.9,.3,inOut),n=s.hit('called adenosine'),mk=clamp((n+.15)/.5),co=s.hit('bare metal');
  camera(lerp(1050,860,b),lerp(610,600,b),lerp(1.9,1.22,b),lerp(.05,0,b));
  // mái chợ đêm, trăng to
  bg('#0c1046','#27308a','#6a4aa8','#c4708f');stars({n:90,a:.8});glow(1300,330,520,'#dfe6ff',.5);moon(1300,330,190,{c:'#f4ecd8'});phoXa(1300,900,{c1:'#3a3f94',c2:'#23296e'});for(let i=0;i<4;i++)cloud(200+i*560+14*s.t,470+60*(i%2),1,'#4a4a9e');
  for(let i=0;i<3;i++)day(-60+i*700,610+20*i,700+i*700,640,120,'#0a0c34',5,6,.7);
  // sống mái ngói
  box(-300,884,2600,500,'#2a1450');for(let r=0;r<4;r++)for(let i=0;i<24;i++){const X=-120+i*92+(r%2)*46,Y=890+r*62;dot(X,Y+20,50,dark('#7a2a5e',.1+r*.14));dot(X,Y+12,44,mix('#a83e6e','#4a1c56',r*.26))}
  const X=1010,Y=712,run=co>0?.05*sin(s.t*30)*exp(-max(0,co-.4)*.7):0;
  // ba hạt rời đầu, lăn xuống mái rồi tan thành bụi sáng
  const con=max(0,3-floor(max(0,(r+.45)/.38)+(r>-.45?1:0)));
  const ao=outBack(clamp((co-1.1)/.5));at(X,Y,run);xu(0,0,1,{b:con,sh:con===3?1:con?.5:.1,look:con?[.2,-.9]:ao>.5?[-.3,.1]:[0,.8],mood:1,smile:-.4,open:r>-.4&&con?.5:.05,lid:ao>.5?.2:0,lh:ao>.3?[-60,58]:co>-.1?[-40,40]:[-130,-60],rh:ao>.3?[60,58]:co>-.1?[40,52]:[130,-60],seed:3,bong:true});if(ao>0){g.save();fade(ao*2);g.translate(0,(1-ao)*-190);aoNgu(0,0,1);g.restore()}done();
  for(let k=0;k<3;k++){const u=r+.45-k*.38;if(u<0||u>1.7)continue;const p=hatXu(2-k,{t:s.t,seed:3}),d=k%2?1:-1,bx=X+p[0]+d*u*330,by=min(Y+p[1]-300*u+980*u*u,Y+130-90*abs(sin(u*7)));g.save();fade(1.7-u);dot(bx+3,by+4,30,dark(SAN,.4));dot(bx,by,29,SAN);shine(bx,by,29,.7);g.restore();burst(X+p[0],Y+p[1],u,{n:8,r:110,size:9,dur:.4,seed:k+3,c:[VANG,SAN4]})}
  if(co>.2)for(let i=0;i<3;i++){const u=frac(s.t*.5+i/3);g.save();fade(.6*sin(u*PI)*b);curve(1180+u*120,640+i*60,1230+u*120,610+i*60,1290+u*120,640+i*60,'#dfe6ff',8);g.restore()}
  // thẻ tên thả xuống bằng dây
  if(mk>0){const y=lerp(-160,300,elastic(clamp((n+.15)/1.1)));at(480,120,.06*sin(s.t*2.2)*1);line(-200,-200,-200,y-60,'#0a0c34',7);line(200,-200,200,y-60,'#0a0c34',7);box(-330,y-70,660,150,dark(DONG2,.3),22);box(-336,y-80,660,150,'#a8683c',22);box(-318,y-62,624,114,'#c98a52',14);text(-6,y-3,'ADENOSINE',92,{c:MAN2,w:900});done()}
  done();vignette(.4,'#07082a')},
'dong-dan'(s){const g0=s.hit('slowly gather'),b=s.on('slowly gather',1.0,.4,inOut),q=s.on('The longer the cat',3.0,0,x=>x),m=s.hit('the more there was');camera(lerp(1150,960,b),lerp(600,500,b),lerp(.98,1.0,b));
  // cửa sổ đêm, trăng chạy một vòng
  bg('#2a2a78','#4a3f98','#7a5ab0');for(let i=0;i<16;i++)box(-200+i*160,-200,80,1100,'#ffffff08');
  const wx=960,ww=lerp(760,1200,b);box(wx-ww/2-40,60-90*b,ww+80,700+60*b,'#c9a0c8',30);box(wx-ww/2,100-90*b,ww,630+60*b,vgrad(100,720,mix('#0c1046','#3a2a7a',q),mix('#3a4ab0','#ff9a8a',q)),16);clip(()=>g.rect(wx-ww/2,100-90*b,ww,690),()=>{for(let i=0;i<50;i++)dot(wx-600+rand(i)*1200,20+rand(i*3)*560,2+2*rand(i+2),'#ffffffcc');const u=clamp(s.p*.35+q*.6);moon(wx-560+u*1150,420-330*sin(u*PI),74,{c:'#fff0cf'});phoXa(700,650,{c1:'#2c3484',c2:'#1c2264'})});box(wx-9,100-90*b,18,690,'#c9a0c8');
  box(-300,770,2600,60,'#d9b0c4');box(-300,820,2600,600,'#5a3f7a');for(let i=0;i<8;i++)box(-100+i*300,850,240,300,'#4a3368',16);
  // người ngủ say ở góc xa
  if(b<1){g.save();fade(1-b);at(330,1010,0,.9);giuong(0,0,1,{});done();g.restore()}
  // mèo: xa rồi cận, trong đầu lộ một góc não
  const k=lerp(1.0,2.75,b),X=lerp(1300,960,b),Y=lerp(778,1500,b),mt=clamp(q*1.1-.1);meo(X,Y,k,{look:b<.3?[-.9,.2]:[.15*sin(s.t*3),-.5+.3*mt],lid:.62*mt});
  if(b>.35){const hx=X,hy=Y-330*k,p=clamp((b-.35)/.4);g.save();fade(p);
    // vùng não trong suốt trên trán
    const na=()=>{g.moveTo(hx-250,hy-150);g.bezierCurveTo(hx-300,hy-330,hx-120,hy-400,hx,hy-360);g.bezierCurveTo(hx+120,hy-400,hx+300,hy-330,hx+250,hy-150);g.bezierCurveTo(hx+130,hy-104,hx-130,hy-104,hx-250,hy-150)};g.beginPath();na();fill('#ffb3c8');clip(na,()=>{g.fillStyle=vgrad(hy-400,hy-100,'#ffc9d6','#e07a9e');g.fillRect(hx-320,hy-420,640,340);for(let i=0;i<8;i++)curve(hx-270+i*74,hy-400,hx-230+i*70+(i%2?30:-30),hy-300,hx-270+i*78,hy-170,'#c4557f88',12);
      // một góc tối nơi xu trọc đọng lại như tuyết
      oval(hx+60,hy-150,176,120,'#6a2a6e');const N=floor(clamp((g0-.2)*.05,0,.12)*60+q*54);for(let i=0;i<N;i++){const f=clamp((N>=60?2:1)*0+ (g0*7-i*.7)),row=floor(sqrt(i*1.15)),X1=hx+60+(rand(i*3)-.5)*(290-row*18),Y1=hy-66-row*19;cham(X1,lerp(hy-420,Y1,outCubic(clamp(f+.0))),17,0)}});g.beginPath();na();pen('#fff0f4',9);g.restore();
    // đồng hồ chạy nhanh trên bệ cửa
    const cx=1630,cy=640,a=s.t*.4+q*TAU*1.5;dot(cx+8,cy+10,128,MAN2);dot(cx,cy,126,SAN);dot(cx,cy,104,KEM);for(let i=0;i<12;i++)line(cx+cos(i*TAU/12)*84,cy+sin(i*TAU/12)*84,cx+cos(i*TAU/12)*96,cy+sin(i*TAU/12)*96,MAN2,6);line(cx,cy,cx+cos(a/12-1)*52,cy+sin(a/12-1)*52,MAN2,13);line(cx,cy,cx+cos(a)*80,cy+sin(a)*80,SAN2,9);dot(cx,cy,11,MAN2);for(const d of[-1,1])line(cx+d*70,cy+100,cx+d*92,cy+134,MAN2,16)}
  done();vignette(.4,'#0a0830')},
'thi-tham'(s){const w=s.hit('whispers'),e=s.hit('enough for today'),b=s.on('Many scientists think',.5,.2,inOut),y=s.hit('you get sleepy');
  const A=()=>{const ng=outBack(clamp((s.t-.25)/.5)),mm=clamp((e+.2)/1.6);camera(lerp(1040,960,s.p*2),lerp(520,560,s.p*2),lerp(1.0,1.16,clamp(s.p*2)),-.03);bg('#160a3c','#2c1a6e','#5a2a7e');for(let i=0;i<7;i++)noron(-40+i*330,330+100*sin(i*2),.7,{seed:i%4+1,c:'#33247a'});motes(24,{c:'#b9a8ff',a:.5,r:5});
    // tế bào khổng lồ quay mặt nghe, cành cây to có hàng ghế
    noron(1470,470,2.15,{seed:2,c:'#6a58d8',sang:.55*(1-mm),mat:0});at(1420,440,0,1.0);eyes(0,0,74,{gap:2.7,look:[-.85,.35],lid:lerp(.05,.85,mm),lidc:mix('#e0a860','#5a49c8',mm),mood:.3,shut:mm>.98?1:undefined,bc:MAN2});mouth(-30,128,110,{smile:.5,open:e>.3&&e<1.3?.7*sin((e-.3)*PI):0});done();
    g.beginPath();g.moveTo(-200,1010);g.bezierCurveTo(300,900,800,900,1300,740);pen('#3a2a8a',150);g.beginPath();g.moveTo(-200,990);g.bezierCurveTo(300,880,800,880,1300,720);pen('#6a58d8',118);for(let i=0;i<9;i++)dot(20+i*140,940-i*20+(i>5?-(i-5)*22:0),16,'#8b7cf5');
    ghe(230,872,1.55,-.06);ghe(960,790,1.4,-.18);const Xc=590,Yc=lerp(480,700,ng);ghe(590,846,1.75,-.05);troc(Xc,Yc,1.16,{look:[.95,-.45],smile:.5,open:w>-.2?.2+.25*abs(sin(s.t*8)):0,pose:'sit',lid:.3,lh:[-108,96],rh:w>-.3?[96,-26]:[112,96],seed:4});
    // sóng thì thầm
    if(w>-.1)for(let i=0;i<5;i++){const u=frac((s.t-s.at('whispers'))*.7-i/5);if(w<i*.28)continue;const r=140+u*430;g.save();fade(.85*sin(u*PI));ring(690,650,r,'#ffe9b8',13,-.72,.12);g.restore()}cayBui(1840,1160,1.0,'#1a0f4a');done()};
  const B=()=>{const im=clamp((s.t-s.at('Many scientists think')-.1)/2.4);camera(960,lerp(520,560,b),lerp(1.25,.96,b));bg(mix('#1c1058','#0a0828',im),mix('#3a2288','#1a1450',im),mix('#7a3a9a','#2e1c5e',im));
    // rừng tế bào tắt dần từ xa tới gần
    for(let r=0;r<3;r++)for(let i=0;i<6-r;i++){const X=960+(i-(5-r)/2)*(330+r*110),Y=300+r*190+30*sin(i*2.3+r),d=clamp(im*2.6-((i*2+r*3)%7)/5);noron(X,Y,.5+r*.24,{seed:(i+r)%5+1,c:lay(['#5a49c8','#8b4fb8','#2a6a9e'],i+r),sang:.95*(1-d),mat:1,lid:d*.9,shut:d>.95?1:undefined,smile:.5,look:[0,.3]})}
    // người xem ngáp, phía trước
    const m=clamp((y+.7)/.5);if(m>0){const z=sin(clamp((y+.2)/1.3)*PI);at(960,lerp(1500,1130,outBack(m)),0,2.6);path('M-120 40C-130-40-80-70 0-74C80-70 130-40 120 40Z','#7a6cf0');box(-20,-100,40,40,'#e0a884',14);done();dauBan(945,lerp(1300,790,outBack(m))-10*z,2.7,-.05*z,{nham:clamp(.45+y),smile:.2,open:z,mood:.6});const h=limb(1190,1120,lerp(1240,1110,z),lerp(1080,930,z),170,170,-1,'#6a5ce0',70);dot(h[0],h[1],42,'#ffd0a1')}
    done()};
  if(b<1)A();if(b>0){g.save();fade(clamp(b*1.4));B();g.restore()}vignette(.42,'#0a0428')},
'ca-phe'(s){const c=s.hit('Caffeine just'),b=s.on('takes the same chairs',.8,.55,inOut),n=s.hit('nobody can deliver'),dl=s.hit('deliver the message');
  const A=()=>{camera(960,540,lerp(1.32,1.05,smooth(s.p*2.2)),lerp(-.2,.06,s.p*2));bg('#1f7f86');for(let i=0;i<9;i++){box(-400+i*330,-600,165,2300,'#2a9a98');box(-700,-500+i*330,3400,165,'#ffffff12')}
    // nhìn từ trên: tách, đĩa, bánh, tờ báo
    at(330,300,-.3);box(-220,-260,460,560,'#0f5a66',10);box(-230,-272,460,560,KEM,10);for(let i=0;i<9;i++)box(-196,-120+i*42,i%3===2?250:390,16,'#c9b89a',6);box(-196,-236,390,84,'#8a7ac8',6);done();
    softShadow(990,590,470,440,.4);dot(970,550,410,'#fff6e4');dot(970,550,380,'#ffe6c4');ring(970,550,300,SAN,20);box(1230,500,270,96,'#d8434f',48);box(1246,512,220,72,'#ff7a6a',36);dot(970,550,280,'#d8434f');dot(962,540,268,SAN);dot(970,550,232,'#3a1a14');dot(966,546,226,'#6b3520');
    for(let k=0;k<3;k++){g.beginPath();for(let i=0;i<60;i++){const u=i/60,a=u*TAU*1.6+k*TAU/3+s.t*1.7,r=u*200;i?g.lineTo(966+cos(a)*r,546+sin(a)*r):g.moveTo(966+cos(a)*r,546+sin(a)*r)}pen(k%2?'#c98a5a':'#e8b98a',16)}
    for(let i=0;i<5;i++){at(1560+80*cos(i*2.2),860+60*sin(i*2.9),i*1.3);oval(4,5,38,26,'#1a0c14aa');oval(0,0,38,26,'#5a2c1a');curve(-34,0,0,10,34,0,'#2a120c',6);done()}
    // "không cho thêm xu": một xu bật ra rồi bị gạch
    const x0=s.hit('more coins');if(x0>-.6&&c<0){const u=clamp((x0+.6)/.4);xn(970,lerp(550,420,outBack(u)),110*u,3,1,.1*sin(s.t*6),1,1);if(x0>0){const v=outCubic(x0*4);line(840,290,lerp(840,1100,v),lerp(290,560,v),MAN2,40);line(840,290,lerp(840,1100,v),lerp(290,560,v),SAN2,26)}}
    // caffeine nhảy khỏi tách
    if(c>-.3)for(let i=0;i<5;i++){const u=clamp((c+.3-i*.12)/.75);if(u<=0)continue;const a=-2.7+i*.62,r=u*760;cafe(970+cos(a)*r,550+sin(a)*r*.8-120*sin(u*PI),(.6+.75*u),{rot:u*4*(i%2?1:-1)})}
    for(let i=0;i<4;i++){const u=frac(s.t*.35+i/4);g.save();fade(.35*sin(u*PI));blob(900+i*50,460-u*150,60+90*u,'#fff6e4',{seed:i,amp:.2});g.restore()}done()};
  const B=()=>{const sh=0;const zz=s.on('nobody can deliver',1.3,.2,inOut);camera(lerp(lerp(1040,900,smooth(clamp((s.t-s.at('takes the same chairs'))/2))),1420,zz),lerp(570,680,zz),lerp(1.04,1.7,zz),lerp(.02,-.05,zz));bg('#1a0c44','#3a2288','#8a4a9e');for(let i=0;i<6;i++)noron(80+i*380,250+70*sin(i*2),.75,{seed:i%4+1,c:'#4a379e'});glow(960,1000,900,'#ffd98f',.25);
    // lưng tế bào như ngọn đồi phát sáng, ba ghế
    path('M-300 1300C-200 860 400 800 960 800C1500 800 2100 880 2300 1300Z','#c98a2a');path('M-300 1310C-190 880 410 822 950 822C1480 822 2060 900 2240 1310Z','#ffc45a');for(let i=0;i<8;i++)curve(-100+i*300,1200,0+i*290,1010,-30+i*300,860+30*abs(i-3.5)*.6,'#ffe0a088',16);eyes(760,1000,62,{gap:2.8,look:[.7,-.8],mood:.4,shut:undefined});
    for(let i=0;i<3;i++){const X=420+i*330,Y=[800,776,772][i],k=clamp((s.t-s.at('takes the same chairs')+.1-i*.22)/.4);ghe(X,Y,1.9);if(k>0)cafe(X,lerp(Y-700,Y-134,outBack(k)),1.25,{ngoi:1,rot:.05*sin(s.t*5+i)})}
    // xu trọc cầm thư, không còn chỗ
    const X=lerp(2100,1570,outCubic(clamp((s.t-s.at('takes the same chairs')-.5)/.9)));troc(X,740,1.2,{look:n>0?[-.9,.1]:[-.8,-.2],mood:.9,smile:-.4,open:n>-.1&&n<.9?.5:0,lid:.15,dir:1,rot:dl>.3?.06:0,lh:[-140,dl>.2?70:-40],rh:[124,90],seed:2});at(X-168,dl>.2?838:706,-.2+.05*sin(s.t*3));box(-64,-44,128,88,'#c9b89a',8);box(-68,-50,128,88,KEM,8);poly([[-68,-46],[-4,8],[60,-46]],'#e8b98a');dot(-4,4,14,SAN);done();
    cayBui(60,1180,1.1,'#2a1450');done()};
  if(b<1)A();if(b>0){clip(()=>{const e=b*1.4;g.moveTo(W*(1-e),0);g.lineTo(W+9,0);g.lineTo(W+9,H);g.lineTo(W*(1-e)+W*.3,H);g.closePath()},B)}vignette(.3,'#14062e')},
'ngu-day'(s){const f=clamp((s.t-.5)/max(1,s.at('In rats')-.3)),b=s.on('In rats',1.5,.45,inOut),k=clamp((s.hit('gained fresh coins')+.5)/2.2);
  camera(lerp(960,980,b),lerp(lerp(1500,650,smooth(f)),560,b),lerp(1.35,1,b),0);
  // hang chuột tròn, trăng ngoài cửa hang
  if(b>0){bg('#2a1430','#4a2240');for(let i=0;i<60;i++)dot(rand(i)*2100-90,rand(i*3)*1200-60,14+26*rand(i+4),i%2?'#5e2c4a':'#3a1a38');dot(1600,240,230,'#141a52');clip(()=>g.arc(1600,240,214,0,TAU),()=>{g.fillStyle='#26308a';g.fillRect(1380,20,440,440);stars({n:140,a:.8});moon(1650,200,60,{c:'#fff0cf'});for(let i=0;i<14;i++)curve(1400+i*30,460,1410+i*30,390,1396+i*32+10*sin(s.t+i),340,'#0f5a5a',10)});
    for(let i=0;i<70;i++){const a=rand(i)*PI;line(960+cos(a)*860-120,900+130*rand(i+3),960+cos(a)*860+120,930+130*rand(i+8),lay(['#d9a05a','#b8783a','#f0c98a'],i),13)}
    // chuột cuộn tròn: thân, đuôi, tai, đầu to ở bên trái
    const h=1+.014*sin(s.t*1.7);at(1180,760,0,1.0,h);path('M-420 190C-520-60-360-330-20-340C360-350 560-120 520 90C500 230 300 250 0 250C-200 250-360 250-420 190Z','#5a4a78');path('M-400 170C-496-50-344-314-20-322C340-332 536-116 500 78C470 200 290 226 0 226C-190 226-340 226-400 170Z','#8a78ae');path('M-120-300C160-360 440-240 480-20C420-160 200-250-120-300Z','#a898cc');g.beginPath();g.moveTo(460,150);g.bezierCurveTo(560,330,60,330,-420,270);pen('#e88a9e',34);oval(330,200,90,50,'#6a5a8e');done()}
  else bg('#1c1048','#2e1a5e');
  // đầu chuột / lòng não: các kệ từng tầng sáng lên
  const dau=()=>{g.moveTo(170,900);g.bezierCurveTo(130,560,330,300,640,300);g.bezierCurveTo(980,300,1180,560,1150,800);g.bezierCurveTo(1130,960,900,1000,640,1000);g.bezierCurveTo(420,1000,220,1010,170,900)};
  const z=1-b,ke=(x0,y0,w,n,row,all)=>{for(let r=0;r<row;r++){const Y=y0-r*(all?200:94),on=clamp((all?f:.35+.65*k)*(row+.5)-r);if(on>0)glow(x0+w/2,Y-40,w*.5,'#ffb84d',.32*on);box(x0,Y,w,all?22:13,'#a8683c',6);box(x0,Y+(all?16:9),w,8,'#5e2a2a',4);for(let i=0;i<n;i++){const u=clamp(on*1.5-i/n*.7);if(u<=0)continue;const q=w/n;for(let j=0;j<2;j++)cham(x0+q*(i+.5)+(j?q*.25:-q*.1),Y-(all?26:15)-j*(all?34:20)-(1-outBack(u))*60,(all?23:13.5)*u)}}};
  if(b<1){g.save();fade(1-clamp(b*3-.25));for(let i=0;i<4;i++){box(120+i*560,-600,26,2900,'#7a3a3a',8)}for(let i=0;i<3;i++)ke(146+i*560,1960,534,9,10,1);for(let i=0;i<6;i++){const u=frac(s.t*.22+i/6);glow(300+i*280,1900-u*1500,90,'#ffd98f',.4*sin(u*PI))}g.restore()}
  if(b>0){g.save();fade(clamp(b*6));
    dot(520,330,150,'#5a4a78');dot(512,322,138,'#8a78ae');dot(516,330,92,'#e88a9e');dot(930,340,170,'#5a4a78');dot(922,330,156,'#a898cc');dot(926,340,106,'#ff9fb0');
    g.beginPath();dau();fill('#5a4a78');at(-8,-12);g.beginPath();dau();fill('#a898cc');done();
    // cửa sổ vào não ở phía sau đầu
    const no=()=>g.ellipse(790,560,300,196,.12,0,TAU);g.beginPath();no();fill('#2e1250');clip(no,()=>{g.fillStyle='#3a1a5e';g.fillRect(400,300,800,600);ke(480,700,300,9,4,0);ke(806,730,290,9,4,0);box(786,330,14,500,'#7a3a3a',5)});g.beginPath();no();pen('#ffe0c4',12);
    curve(330,800,390,836,450,800,MAN2,13);curve(300,776,316,790,328,804,MAN2,8);oval(166,872,40,32,'#ff8a9e');oval(156,862,14,9,'#ffd0d8');curve(210,930,270,960,330,936,MAN2,9);for(let i=0;i<4;i++)curve(230,890+i*9,60,860+i*34,-20+i*12,850+i*50+6*sin(s.t*2+i),'#ffffff88',5);oval(420,890,60,30,'#ff8a9e55');
    for(let i=0;i<3;i++){const u=frac(s.t*.3+i/3);g.save();fade(sin(u*PI));text(1190+150*u,400-240*u,'z',70+60*u,{c:'#dfe4ff',w:900,qa:false});g.restore()}g.restore()}
  done();vignette(.45,'#0a0424')}
});

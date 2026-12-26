// ===== CHƯƠNG 3: cửa sau, và cơn bão chọn ai ở lại =====
function mua(o={}){const {n=70,a=.5,c='#d8f3ff',ang=.35,sp=2.6,len=90,w=4,seed=1}=o;g.save();fade(a);for(let i=0;i<n;i++){const k=frac(rand(seed+i)+T*sp*(.7+.5*rand(i+3))),L=len*(.5+rand(i+8)),x=lerp(-500,W+300,rand(i*3+seed))+k*H*Math.tan(ang)*1.0,y=lerp(-200,H+200,k);line(x,y,x+sin(ang)*L,y+cos(ang)*L,c,w*(.4+.8*rand(i+5)))}g.restore()}
// cành cây to nằm ngang, vỏ sần
function canh(x0,y0,x1,y1,w,c='#8a4a4a',o={}){const q=duong([[x0,y0],[lerp(x0,x1,.33),lerp(y0,y1,.33)+w*.25],[lerp(x0,x1,.66),lerp(y0,y1,.66)-w*.2],[x1,y1]],10);dai(q,u=>w*lerp(.55,.42,u),c);dai(q,u=>w*lerp(.16,.12,u),dark(c,.28),-1.9);dai(q,u=>w*.05,lite(c,.35),7);for(let i=0;i<16;i++){const p=doan(q,(i+.5)/16);at(p[0],p[1]+w*.3*(rand(i)-.5),p[2]);curve(-w*.4,0,0,(i%2?1:-1)*w*.12,w*.45,0,dark(c,.22),w*.05);done()}return q}
const LA3=(x,y,r,k,c)=>{at(x,y,r,k);path('M0 0C30-50 110-60 170 0C110 50 30 46 0 0Z',c);path('M0 0C30 46 110 50 170 0Z',dark(c,.18));line(0,0,160,0,lite(c,.3),4);done()};
KZ.enter({'mo-cua':{type:'fade',len:.5},'the-gioi':{type:'zoom',x:1530,y:470,len:.8},'ngay-lang':{type:'push',dir:'up',len:.6},'gio-toi':{type:'wipe',dir:'right',len:.6},'chin-phan-tram':{type:'push',dir:'left',len:.55},'lu-con':{type:'iris',x:960,y:760,len:.6},'hai-nua':{type:'zoom',x:960,y:600,len:.6}});
KZ.film({
'mo-cua'(s){const t=s.t,mt=s.on('and a mountain',1.0,.3,inOut),d=s.hit('open the'),D=outBack(clamp((d+.05)/.45)),hut=clamp((d-.1)/1.6);
  camera(lerp(620,lerp(960,1090,D),mt),lerp(400,520,mt),lerp(1.55,1.0,mt)+.12*D);bg('#24104c','#3f1c78','#5b2a86');
  // trần nhìn từ dưới lên
  for(let i=0;i<11;i++){const x=-300+i*250;line(960+(x-960)*.35,-60,x,470,'#ffffff12',6)}for(let i=0;i<3;i++){const x=420+i*520;path(`M${x-110} 60L${x-50}-30H${x+50}L${x+110} 60Z`,X.la3);oval(x,62,96,24,'#efffb8');glow(x,110,230,X.quet,.35)}
  for(let r=0;r<4;r++){box(-200,230+r*150,560,18,'#1a0a35');for(let i=0;i<8;i++){const h=40+70*rand(i+r*11);box(-190+i*68,230+r*150-h,58,h,['#ffd9a0','#c9f5b0','#e8dcff','#ff9a7a'][(i+r)%4],4)}}
  // cửa sau
  box(1380,150,330,560,'#120630',10);clip(()=>g.rect(1400,170,290,540),()=>{box(1400,170,290,540,vgrad(170,710,'#ffe08a','#ff9a4a','#e0503f'));sun(1550,430,54,{halo:1.6})});if(D>0){glow(1545,440,620*D,'#ffb45a',.75);g.save();fade(.3*clamp(D));poly([[1400,170],[1690,170],[1200,1300],[-300,1300]],'#ffc06a');g.restore()}at(1400,170,0,lerp(1,.12,clamp(D)),1);box(0,0,290,540,'#8a4fc0',6);box(26,28,238,210,'#6a35a0',8);box(26,268,238,240,'#6a35a0',8);dot(256,290,15,'#ffc93d');done();
  may(470,640,.86,{quet:frac(t*.8),rung:1,look:[.3,.5],luoi:0});
  // núi giấy
  stamp('nui',-300,250,2700,1000,()=>{g.translate(300,-250);const top=x=>1120-660*exp(-pow((x-960)/520,2))-120*exp(-pow((x-300)/260,2));for(let r=0;r<11;r++)for(let i=0;i<36;i++){const x=-280+i*76+30*rand(i+r*40),b=top(x)+r*62+24*rand(i*3+r);if(b>1230)continue;giay(x,b+30,.62+.05*(r%3),(rand(i*7+r)-.5)*2.2,'tl',{ngon:.6+1.3*rand(i+r*9),sau:.75+.5*rand(i*5+r),lem:rand(i+r*3)>.7?1:0,c:mix(['#fff6df','#fff0c9','#f3e6ff','#ffe6d0'][(i+r)%4],'#8a5ab0',clamp(.35-r*.04)),bong:1})}});
  // giấy từ miệng máy bay lên núi
  for(let i=0;i<7;i++){const k=frac(t*.7+i/7),x=lerp(470,960+300*(rand(i)-.3),k),y=lerp(470,560,k)-330*sin(k*PI);giay(x,y,.3+.32*k,k*5+i,'tl',{ngon:.6+1.4*rand(i+2),lem:i%2,bay:1})}
  // gió hút giấy ra cửa
  if(d>-.05)for(let i=0;i<26;i++){const q=clamp(hut*1.9-rand(i)*.9);if(q<=0||q>=1)continue;const x=lerp(560+900*rand(i+4),1545,inCubic(q)*.9+q*.1),y=lerp(560+420*rand(i+8),440,smooth(q))-160*sin(q*PI);giay(x,y,lerp(.72,.16,q),q*7+i,'tl',{ngon:.6+1.4*rand(i+2),bay:1.4})}
  // Đom soi đèn trên đỉnh núi, bị gió đẩy
  const ex=lerp(960,840,D),ey=lerp(330,300,D);glow(ex,ey+80,360,'#ffe04a',.35);dom(ex,ey,.82,{look:D>.2?[.8,.2]:[-.2,.7],open:D>.2?.5:0,mood:D>.2?.6:0,lh:D>.2?[-70,-40]:[-60,60],rh:[96,D>.2?-20:70]});
  done();if(D>.2)gio({n:10,c:'#ffe9b8',a:.45*clamp(d),sp:1.2,y0:200,y1:900,len:500,w:6});vignette(.35,'#0d0524')},
'the-gioi'(s){const t=s.t,k=s.on('It just takes',.5,.2),h=s.hit('It just takes'),cx=lerp(820,2380,inOut(s.p*1.02));bg('#ffb36a','#ff8a72','#ffd9a0');
  sun(1330-cx*.05,250,130,{halo:2.4});rays(1330-cx*.05,250,{a:.1,c:'#fff3c0'});clouds(6,{c:'#ffe3d0',y0:80,y1:300,s:.9,a:.8});g.save();g.translate(-cx*.25+240,0);peaks(640,'#d9668a',{n:9,h:300,snow:'#ffe9d8',sh:'#b84a7a'});g.restore();
  camera(cx,540,1);
  // biển, rừng, sa mạc nối nhau
  hills(690,'#b8487a',{amp:50,seed:4,n:14,dx:-600});
  path('M-300 700H1250Q1180 860 1330 1300H-300Z',vgrad(690,1080,'#2fb7c4','#12708f'));for(let i=0;i<22;i++)box(-200+1450*rand(i),720+320*rand(i+3),70+80*rand(i),6,'#ffffff55',3);path('M1180 700Q1120 860 1260 1300H1330Q1210 860 1250 700Z','#ffe9b8');
  path('M1240 690Q1700 610 2150 690Q2060 900 2200 1300H1330Q1210 860 1240 690Z','#5fae4a');for(let i=0;i<13;i++)tree(1330+i*66,760+90*(i%3),.62+.2*(i%3),{kind:i%3?'round':'pine',c:['#2f9a5a','#5fbb35','#1f7a5a'][i%3],seed:i});
  path('M2140 690Q2600 620 3500 680V1300H2200Q2060 900 2140 690Z',vgrad(660,1080,'#ffc56a','#f0843a'));for(let i=0;i<5;i++)curve(2250+i*220,760+60*(i%2),2360+i*220,720+60*(i%2),2480+i*220,770+60*(i%2),'#ffdf9a',9);
  const xr=(x,y,q)=>{at(x,y,0,q);box(-30,-300,60,310,'#2f8a5a',30);box(-130,-200,46,110,'#2f8a5a',23);box(-130,-110,120,42,'#2f8a5a',20);box(88,-240,46,120,'#2f8a5a',23);box(10,-140,120,42,'#2f8a5a',20);for(let i=0;i<6;i++)line(-6,-270+i*46,-6,-250+i*46,'#8fd98a',5);done()};xr(2560,900,1.15);xr(3050,860,.9);
  // đàn giấy bay như chim, vài tờ bị giữ lại
  const J=[[-560,300,0],[-420,520,1],[-300,220,0],[-170,430,2],[-20,620,0],[90,270,0],[230,480,3],[360,190,0],[430,640,0],[-640,680,0],[560,400,0]];
  J.forEach(([dx,dy,g1],i)=>{let x=cx+dx+30*sin(t*1.3+i),y=dy+34*sin(t*1.7+i*1.9),r=.25*sin(t*1.9+i),sc=.62+.16*(i%3),o={ngon:.6+1.4*rand(i+2),bay:1.3,lat:1};
    if(g1&&h>-.1){const q=clamp((h+.1-(g1-1)*.45)/1.1);if(g1===1){const wx=x,e=smooth(q);if(q>0){y=lerp(y,1240,e);r+=2*e;path(`M${wx-150} 1200Q${wx-190} ${1200-700*sin(q*PI)} ${wx} ${1130-560*sin(q*PI)}Q${wx+80} ${1160-520*sin(q*PI)} ${wx+40} ${1190-420*sin(q*PI)}Q${wx+190} ${1100-300*sin(q*PI)} ${wx+190} 1220Z`,'#2fb7c4');path(`M${wx} ${1130-560*sin(q*PI)}Q${wx+80} ${1160-520*sin(q*PI)} ${wx+40} ${1190-420*sin(q*PI)}Q${wx-20} ${1160-470*sin(q*PI)} ${wx} ${1130-560*sin(q*PI)}`,'#ffffff')}}
      if(g1===2){x+=1300*inCubic(q);y-=460*inCubic(q);r+=8*q;sc*=1-.6*q}if(g1===3){if(q>0){o.c=mix(X.giay,'#5b2a2a',q);sc*=1-.55*inCubic(q);g.save();flame(x,y+60,1.3*sin(q*PI));g.restore();smoke(x,y,{n:5,h:180,w:20,c:'#7a3a4a'})}if(q>=1)return}}
    giay(x,y,sc,r,['tl','buom','ca','nam','voi'][i%5],o)});
  done();gio({n:9,c:'#fff3d8',a:.45,sp:.8,y0:120,y1:800,len:560,w:6});vignette(.2,'#8a2a4a')},
'ngay-lang'(s){const t=s.t,A=s.on('Some lizards',.8,.35,inOut),B=s.on('Some have smaller',.8,.3,inOut),C=s.on('On a calm',.8,.3,inOut),c=s.hit('nobody cares');
  const cx=lerp(lerp(lerp(960,560,A),1330,B),960,C),cy=lerp(lerp(lerp(560,470,A),470,B),545,C),z=lerp(lerp(lerp(1.0,1.75,A),1.75,B),1.04,C);
  camera(cx,cy,z);bg('#8fe6ff','#c9f7d0','#f3ffb0');sun(1640,150,90,{halo:1.9});clouds(4,{y0:60,y1:240,s:.7,seed:3});
  // rừng thấp xa
  hills(700,'#8fdc7a',{amp:50,seed:2});for(let i=0;i<12;i++)dot(i*190-40,720+30*sin(i*2),130,i%2?'#5fc45a':'#74d060');hills(860,'#3fa850',{amp:30,seed:7});co(330,900,1.15,.1,{c:'#2f9a5a'});co(1690,930,1.25,-.12,{seed:2,c:'#2f9a5a'});
  canh(-200,800,2150,690,130,'#a8623f');for(let i=0;i<7;i++)LA3(80+i*310,(i%2?690:830)-i*14,(i%2?-1.1:1.0)+.06*sin(t*1.3+i),.8,i%2?'#6fce3a':'#3fa850');
  const nga=c>0?bump(c,.1,.5,1.3,1.8):0;
  // con 1: ngón to
  const con=(x,y,sg,ng,o={})=>{const q=[[x+150*sg,y-150],[x+100*sg,y-118],[x+20*sg,y-66],[x-80*sg,y-40],[x-190*sg,y-26],[x-300*sg,y+6],[x-380*sg,y+80+16*sin(t*1.8+x)]];lan(q,{w:52,ngon:ng,goc:o.goc,chan:[{u:.08,x:x+165*sg,y:y+2,b:sg,r:sg>0?0:PI,xa:1},{u:.4,x:x-40*sg,y:y+4,b:-sg,r:sg>0?0:PI,xa:1,l:54},{u:.43,x:x-120*sg,y:y+18,b:-sg,r:sg>0?0:PI,l:54},{u:.1,x:o.hx??x+95*sg,y:o.hy??y+20,b:o.hx?-sg:sg,r:o.hr??(sg>0?0:PI),xoe:o.hx?1.15:1}],...o})};
  const ga=bump(s.hit('Some lizards'),.2,.7,2.6,3.0),gb=bump(s.hit('Some have smaller'),.2,.6,1.9,2.3);
  con(400,748,1,1.75,{goc:-.18,look:[ga>.3?.3:.6,ga>.3?.6:-.2],vui:.7,...(ga>.02?{hx:lerp(495,664,ga),hy:lerp(768,428,ga),hr:-1.5*ga+.1*sin(t*4)}:{})});
  con(1500,700,-1,.62,{goc:PI+.18,look:[gb>.3?.3:.6,gb>.3?.6:-.2],vui:gb>.3?-.3:.3,mood:0,...(gb>.02?{hx:lerp(1405,1236,gb),hy:lerp(720,390,gb),hr:PI+1.5*gb+.1*sin(t*4)}:{})});
  // con giữa ngủ, ngáp
  {const q=[[930,640],[890,655],[830,676],[760,690],[690,704],[620,716],[560,760+12*sin(t*1.5)]].map(([x,y])=>[x+90,y+40]);lan(q,{w:36,ngon:1.1,goc:-.05-.25*nga,shut:nga>.5?1:1,ha:nga*.95,L:.7,vui:.6,chan:[{u:.1,x:1050,y:738,b:1,r:0,xa:1},{u:.4,x:900,y:752,b:-1,r:0},{u:.13,x:1010,y:752,b:1,r:0}]});if(nga<.2)for(let i=0;i<3;i++){const k=frac(t*.35+i/3);g.save();fade(sin(k*PI));text(1130+60*k,600-120*k,'z',34+30*k,{c:'#2f7a3a',w:900,qa:false});g.restore()}}
  // con ruồi
  {const fx=960+560*sin(t*.9),fy=330+90*sin(t*2.3);at(fx,fy,.2*sin(t*5));for(const d of[-1,1])oval(d*13,-12,15,8+4*sin(t*60),'#ffffffaa',d*.5);oval(0,0,14,10,'#3a1766');dot(cos(t)>0?12:-12,-2,7,'#d9342f');done()}
  done();leafy(20,1160,1.1,.45,{a:'#1f7a4a',b:'#3fa850'});leafy(1900,1160,1.1,-.45,{a:'#1f7a4a',b:'#3fa850'})},
'gio-toi'(s){const t=s.t,a=s.hit('arrives'),v=s.on('arrives',1.0,.9,inOut),n=s.on('not fair',.5,.2),sh=shake(10*v+16*bump(s.hit('not fair'),0,.05,.2,.6),t);const gan=inOut(clamp((s.p-.36)/.26));camera(lerp(960,790,gan)+sh[0],lerp(lerp(520,560,s.p),500,gan)+sh[1],lerp(1.12,1.0,v)+.06*s.p+.72*gan);
  bg(mix('#6fc3c9','#2a2a5e',v),mix('#c9f0c9','#3f5a6e',v),mix('#fff0b8','#7a9a7a',v));
  // bức tường bão dày lên
  const wx=lerp(1500,0,v);g.save();g.translate(wx*.25,0);for(let r=0;r<4;r++)for(let i=0;i<13;i++){const x=-150+i*190+60*sin(r*2)+26*sin(t*.9+i+r),y=60+r*120+40*sin(i*1.7+r);blob(x,y+(1-v)*-560,190+50*rand(i+r*7),['#1f1440','#2f1f5a','#3f2f72','#4a4a86'][r],{seed:i+r*3,amp:.09,sp:.9})}g.restore();
  const cl=frac(t*.77);if(v>.6&&cl<.13){dim(.0);glow(700,380,420,'#fff8c0',.7);path('M770 210L640 420L712 412L610 660L812 372L738 382L846 210Z','#fff8c0');g.save();fade(.25*(1-cl/.13));bg('#fff8d0');g.restore()}
  // sóng dựng
  const sea=(y,c,A,ph)=>{g.beginPath();g.moveTo(-200,1300);for(let i=0;i<=40;i++){const x=-200+i*60;g.lineTo(x,y-A*v*pow(abs(sin(i*.32+ph+t*1.7)),.7)*1.0-10*sin(i*.7+t*2))}g.lineTo(2300,1300);g.closePath();fill(c)};
  sea(650,'#2f7f8f',90,0);sea(740,'#1f5f7a',130,1.4);for(let i=0;i<24;i++){const k=frac(t*1.1+rand(i));dot(rand(i+3)*2100-60+260*k,720-240*sin(k*PI)*v,7*(1-k)+3,'#e8fbff')}
  // mũi đất, cọ oằn, thằn lằn bám thân
  path('M-300 900Q300 760 1000 850T2300 830V1300H-300Z','#1f4a3a');path('M-300 940Q300 810 1000 890T2300 880V1300H-300Z','#163a34');
  const ng=lerp(.12,.95,v)+.06*sin(t*7)*v;co(430,900,1.5,ng,{c:'#2f8a5a',gio:v});co(1010,890,1.15,ng*.95,{c:'#24704f',seed:2,gio:v});co(1500,910,1.75,ng*1.02,{c:'#2f8a5a',seed:5,gio:v});
  // các con thằn lằn trên thân cây gần
  [[1500,910,1.75,.36],[1500,910,1.75,.62],[430,900,1.5,.42],[430,900,1.5,.72],[1010,890,1.15,.5]].forEach(([bx,by,k,u],i)=>{const pp=doan(duong([[0,0],[ng*60,-150],[ng*190,-300],[ng*380,-430+abs(ng)*90]],8),u),x=bx+pp[0]*k,y=by+pp[1]*k;const fly=(i===1||i===3)?clamp((s.hit('not fair')-.05-(i===3?.2:0))/.8):0;if(fly>0)lanTren(x+1500*fly,y-300*sin(fly*2),fly*14,.5,{mau:1,ngon:.7,vay:t*20});else lanTren(x,y,pp[2]+PI/2,.5,{mau:1,ngon:i===1||i===3?.7:1.6,vay:t*12+i})});
  mua({a:.55*v,ang:lerp(.2,1.05,v),n:110,len:130});
  for(let i=0;i<14;i++){const k=frac(rand(i)+t*.9);if(v<.4)break;at(lerp(-200,2200,k),150+760*rand(i+4)+60*sin(t*6+i),t*9+i,.6);path('M-40 0Q0-30 40 0Q0 30-40 0','#5fae4a');done()}
  done();vignette(.45,'#0d0a2e')},
'buong-tay'(s){const t=s.t,A=s.on('A bit less',.7,.3,inOut),e=s.hit('is empty'),L=clamp((s.hit('A bit less')+.1)/(s.at('is empty')-s.at('A bit less'))),sh=shake(7+18*bump(e,0,.04,.15,.5),t);
  camera(lerp(600,1300,A)+sh[0],560+sh[1],lerp(1.12,1.04,A)-.12*smooth((e-.25)/.6));bg('#12304e','#1f5a66','#2f7f72');
  for(let i=0;i<9;i++){g.save();fade(.35);blob(i*280-100,300+260*rand(i),230,i%2?'#174a5a':'#103a50',{seed:i,sp:2});g.restore()}for(let i=0;i<9;i++)LA3(i*270-100,150+120*rand(i),.1+.12*sin(t*13+i),1.3,'#1f6a5a');
  mua({a:.35,ang:1.15,n:60,len:200,c:'#9fe0e0'});
  const cong=8*sin(t*9);canh(-400,800+cong,2600,720-cong,190,'#6a3a5a');
  for(let i=0;i<5;i++)LA3(120+i*520,(i%2?700:870),(i%2?-.35:.35)+.2*sin(t*17+i),1.05,'#2f8a5a');
  // con ngón to
  {const j=3*sin(t*31),q=[[560,470+j],[660,452+j],[780,486],[900,560],[1000,590+14*sin(t*13)],[1130,570+34*sin(t*13-1)],[1270,580+60*sin(t*13-2)]];lan(q,{w:92,ngon:1.9,goc:PI+.12,shut:1,vui:-1,mat:1.08,ha:.0,chan:[{u:.09,x:470,y:735+cong,b:1,r:PI-.1,xa:1,l:66},{u:.4,x:880,y:730,b:1,r:PI,xa:1,l:50},{u:.43,x:960,y:752,b:1,r:PI,l:50},{u:.12,x:640,y:752,b:1,r:PI-.1,l:66}]})}
  // con ngón nhỏ: tuột dần từng ngón rồi mất
  if(e<.02){const j=6*sin(t*37),sl=L*150,up=L*60,q=[[1480+sl,470+j-up*.3],[1570+sl,450-up*.6],[1690+sl,460-up],[1820+sl,500-up*1.6],[1930+sl,480-up*2+20*sin(t*15)],[2060+sl,450-up*2+44*sin(t*15-1)],[2200+sl,430-up*2+70*sin(t*15-2)]];lan(q,{w:84,ngon:.6,goc:PI+.05,look:[.5,.7],lid:0,mood:1,mat:1.2,ha:.35+.5*L,chan:[{u:.09,x:1410+sl*.55,y:728-cong-8*L,b:1,r:PI+.3*L,xa:1,l:70+L*14,xoe:1-.3*L},{u:.4,x:lerp(1800,2060,L),y:lerp(716,430,L),b:1,r:PI-2.4*L,xa:1,l:54},{u:.43,x:lerp(1870,2100,L),y:lerp(738,560,L),b:1,r:PI-2.6*L,l:54},{u:.12,x:1560+sl*.7,y:742-cong-10*L,b:1,r:PI+.35*L,l:70+L*14,xoe:1-.35*L}]});for(let i=0;i<5;i++)line(1590+sl*.7+i*16,764-cong,1590+i*16,766-cong,'#c9a0b0',5)}
  else{const q=clamp(e/.5);if(q<1){lanTren(1700+1700*q,420-300*q,q*9,1.5*(1-.4*q),{mau:1,ngon:.7,vay:t*25})}for(let i=0;i<5;i++){line(1590+i*16,764-cong,1770+i*16,760-cong,'#c9a0b0',5)}puff(1600,700,e,{c:'#cfeef0',r:120,dur:.7});
    at(1610+40*sin(t*2),lerp(300,690,outCubic(e/1.2)),t*2,.8);path('M-40 0Q0-30 40 0Q0 30-40 0','#ffc93d');done()}
  done();mua({a:.6,ang:1.2,n:50,len:260,w:6});vignette(.45,'#071a30')},
'canh-buom'(s){const t=s.t,l=s.hit('Long ones'),sa=s.on('like a sail',.5,.35,outBack),sf=s.hit('Shorter'),p=clamp((t+.25)/.8),fl=s.hit('like a sail')>.75?clamp((s.hit('like a sail')-.75)/.7):0;
  const vao=l+.45;if(vao<.75){camera(lerp(1180,1330,smooth(t/1.8)),lerp(470,500,smooth(t/1.8)),lerp(1.7,2.15,smooth(t/1.8)));phongLab();gio({n:20,c:'#fff3d0',a:.55,sp:1.9,y0:150,y1:900,len:520,w:7});box(700,-60,34,1200,'#ffd9a0',14);
    const q=[];for(let i=0;i<8;i++){const u=i/7;q.push([790+u*960,480+60*pow(u,.8)*sin(u*5.2-t*14)-10])}const f=t*13;lan(q,{w:70,goc:PI+.08,look:[.7,.1],mat:1.12,ngon:1.1,chan:[{u:.05,x:716,y:410,b:-1,r:PI,xa:1},{u:.4,x:1490,y:330+46*sin(f),b:1,r:-.35,xa:1,xoe:.7,l:100},{u:.43,x:1510,y:640+46*sin(f+1.2),b:-1,r:.35,xoe:.7,l:100},{u:.07,x:718,y:556,b:1,r:PI}]});
    for(const[d,y]of[[0,330+46*sin(f)],[1.2,640+46*sin(f+1.2)]])for(let i=0;i<3;i++){g.save();fade(.5-.14*i);curve(1560+i*26,y-60,1600+i*30,y,1560+i*26,y+60,'#fff3d0',7);g.restore()}done();vignette(.28,'#4a0f3a')}
  if(vao<=0)return;if(vao>=.75)bg('#3a1430');
  split(2,[
   ()=>{bg('#ffb25a','#ff7a4a','#c93f52');gio({n:16,c:'#fff0c8',a:.6,sp:1.7,len:480,w:8});const S=1.04;at(0,0,0,1);box(238,-50,44,1200,'#7a2f4a',12);box(262,-50,16,1200,'#5b1f3f',6);
     const x=290+1500*inCubic(fl),y=430-420*fl+8*sin(t*19);at(x,y,-.5*fl,1.0);const w=8*sin(t*15),q=[[40,0],[110,-14],[200,10+w],[320,24-w],[430,40+w],[540,20+w*2],[660,40+w*3]];const fx=640,fy=-230+w,gx=600,gy=300-w;
      // cánh buồm căng giữa hai chân sau
      if(sa>0){const c=[290,20],b=150*sa;g.save();fade(.96);path(`M${c[0]} ${c[1]}L${lerp(400,fx,sa)} ${lerp(0,fy,sa)}Q${520+b*1.6} ${30} ${lerp(390,gx,sa)} ${lerp(50,gy,sa)}Z`,X.giay);path(`M${c[0]} ${c[1]}L${lerp(400,fx,sa)} ${lerp(0,fy,sa)}Q${520+b*1.6} ${30} ${lerp(500,700,sa)} 40Z`,'#ffd98a');line(c[0],c[1],520+b*.85,34,'#d9552f',6);g.restore()}
      lan(q,{w:62,ngon:.9,goc:PI+.04,look:[-.6,.1],lid:0,mat:1.15,ha:.3+.6*sa,chan:[{u:.06,x:fl?-60:-10,y:-70,b:-1,r:PI,xa:1},{u:.41,x:fx,y:fy,b:1,r:-.6,xa:1,l:118},{u:.43,x:gx,y:gy,b:-1,r:.6,l:118},{u:.08,x:fl?-60:-10,y:70,b:1,r:PI}]});done();done()},
   ()=>{bg('#2f9a9a','#1f6f86','#174a70');gio({n:16,c:'#d8fff0',a:.5,sp:1.7,len:480,w:8});box(1180,-50,44,1200,'#0f3a56',12);box(1206,-50,16,1200,'#0a2a44',6);const y=440+5*sin(t*17),w=4*sin(t*15);at(1232,y,0,1.12);const q=[[36,0],[100,-6],[180,4],[270,8+w],[350,4+w],[440,12+w*2],[540,4+w*3]];lan(q,{w:62,ngon:1.7,goc:PI+.02,look:[.4,-.3],lid:.3,mat:1.05,vui:sf>0?1:.1,chan:[{u:.06,x:-10,y:-66,b:-1,r:PI,xa:1},{u:.4,x:150,y:-58,b:-1,r:PI,xa:1,l:42},{u:.43,x:160,y:80,b:1,r:PI,l:42},{u:.08,x:-10,y:66,b:1,r:PI}]});done();
     if(sf>-.1){const k=outBack((sf+.1)/.4);at(1640,820,-.06,k);dot(8,10,96,'#0a2a4466');dot(0,0,92,'#c9ff5a');poly([[-44,2],[-12,36],[48,-34]],'#174a70',20,false);done()}}
  ],{p:clamp(vao/.75)*1.02,gap:16});vignette(.2,'#1a1038')},
'chin-phan-tram'(s){const t=s.t,A=s.on('On average',.8,.4,inOut),n=s.on('clearly bigger',.5,.15),G=s.on('Most likely',1.4,.0,inOut),gone=s.hit('Most likely');bg('#ffe9b8','#ffd38a','#f7b56a');
  camera(960,540,lerp(1.06,1,A)+.05*s.p);stamp('go',-300,-200,2600,1500,()=>{g.translate(300,200);for(let i=0;i<9;i++){box(-300,-200+i*170,2600,164,i%2?'#e8a45a':'#eeb06a');for(let j=0;j<5;j++)curve(-300+520*j,-120+i*170,-100+520*j,-150+i*170+60*rand(i+j),200+520*j,-120+i*170,'#d08a44',5)}});
  if(A<1){g.save();g.translate(-2100*A,0);// đo con thật
    at(960,560,-.04);box(-720,-420,1440,860,X.giay,14);for(let i=0;i<22;i++)line(-720+i*66,-420,-720+i*66,440,'#cfe6e0',3);for(let i=0;i<13;i++)line(-720,-420+i*66,720,-420+i*66,'#cfe6e0',3);done();
    softShadow(800,620,300,200,.2);lanTren(800,560,.25,2.9,{mau:1,ngon:1.55,vay:t*3});
    // thước kẹp
    const o=lerp(60,0,smooth((t-1.2)/.8)),X0=1010,Y0=360;at(X0,Y0,.35);box(-40,-190,760,46,'#c9d2e8',8);box(-40,-190,760,14,'#eef2fb',7);for(let i=0;i<24;i++)line(20+i*28,-160,20+i*28,i%5?-146:-138,'#5b6a8a',4);path('M-40-190H10V50L-14 80L-40-150Z','#a9b4d0');at(118+o,0);path('M-40-190H10L-14 80L-40 50Z','#a9b4d0');box(-52,-214,150,80,'#d9552f',10);box(-40,-204,90,40,'#c9ff5a',5);done();done();
    tay(1580+o*.6,560,PI+.42,1.6,{ao:'#5fae9a',da:'#8b5148',nam:.6,lat:-1});tay(300,1080,-.75,1.6,{ao:'#d9552f',da:'#ffc9a0',nam:.2});g.restore()}
  if(A>0){g.save();g.translate(2100*(1-A),0);at(960,540,.0);box(-850,-440,1700,900,'#b5651a44',16);box(-862,-456,1700,900,X.giay,16);done();
    // mười con trước bão; con ngón nhỏ mờ dần thành nét đứt
    const sz=[.65,1.5,.8,1.8,1.1,.6,1.65,.9,1.95,.7];sz.forEach((z,i)=>{const x=250+(i%5)*355,y=300+floor(i/5)*400,be=z<1,k=be?1-smooth((gone-.15-.12*i)/.45):1,e=outBack(clamp((s.hit('On average')+.45-i*.05)/.35));at(x,y,0,e||.01);g.save();fade(lerp(.16,1,k));lanTren(0,0,(i%2?.06:-.06)+.04*sin(t*2+i),1.18,{mau:k>.5?1:0,c:'#c9a878',ngon:z,vay:t*2+i});g.restore();if(be&&k<.5&&gone>0){g.save();fade(1-k*2);const w=(1-k*2);LA3(20*sin(t*2+i),60,.6+i,.5*w,'#7ac05a');g.restore()}
      if(!be&&gone<.2)ring(58*1.18,-66*1.18,40+18*z*(.9+.1*sin(t*5)),alpha('#d9552f',.0),4);done()});
    if(n>0){at(960,505,-.03,1);{const k=outBack(n)*lerp(1,.82,G);g.scale(k,k);box(-250,-92,500,184,'#d9552f',30);lanTren(-150,-14,-.3,.5,{c:'#ffe9b8',ngon:.65});arrow(-66,0,46,0,'#ffe9b8',16,n);lanTren(150,-14,.12,.56,{c:'#fff6df',ngon:2.1})}done()}
    // tay cầm bút chì chỉ lần lượt
    const px=lerp(1900,1500,A)-60*sin(t*1.4),py=900+40*sin(t*1.1);at(px,py,PI+.55);box(-120,-12,300,24,'#5b2a86',8);poly([[180,-12],[180,12],[222,0]],'#ffe0b0');done();tay(px+140,py+100,PI+.6,1.3,{ao:'#5fae9a',da:'#8b5148',nam:.75,lat:-1});g.restore()}
  done();vignette(.22,'#8a3a1a')},
'lu-con'(s){const t=s.t,b=s.hit('full of babies'),f=s.hit('They had'),sw=clamp((t-1.2)/(s.at('full of babies')-1.0)),Z=s.on('They had',.8,.3,inOut);camera(lerp(960,1010,Z),lerp(560,640,Z),lerp(1.12,1.32,Z));bg('#fff0a8','#b8ea7a','#4fb86a');
  glow(1300,140,700,'#fffbd0',.9);lightShafts({c:'#fffbd0',a:.28,h:1000});for(let i=0;i<9;i++){const x=i*250-60;box(x,-100,50+30*rand(i),1000,i%2?'#7acb5f':'#5fb85a',20)}for(let i=0;i<13;i++)LA3(i*170-120,120+90*rand(i),.5+.6*rand(i)+.05*sin(t*1.5+i),1.5,i%2?'#6fce3a':'#3fa850');
  // cây gãy còn dấu bão, chồi non
  at(1560,880,-.12);box(-60,-520,130,560,'#a8623f',24);poly([[-60,-500],[-30,-600],[0,-520],[30,-580],[70,-500]],'#e8a86a');for(let i=0;i<4;i++)LA3(40,-150-i*90,-.7+.1*sin(t*2+i),.7,'#8fe03a');done();
  path('M-300 830Q500 760 1100 820T2300 800V1300H-300Z',vgrad(780,1080,'#c98a4a','#8a4a3a'));for(let i=0;i<34;i++){at(2300*rand(i)-150,850+230*rand(i+3),rand(i)*6);path('M-44 0Q0-30 44 0Q0 30-44 0',['#e0a050','#b86a3a','#8fbf4a'][i%3]);done()}
  // trứng nở lần lượt khi vệt sáng quét qua
  const E=[[430,880,.95],[660,940,1.15],[900,870,.95],[1130,950,1.2],[1370,890,1]];const sx=lerp(150,1650,sw);
  E.forEach(([x,y,k],i)=>{const h=(sx-x)/340,c=clamp(h),bb=t-lerp(1.2,s.at('full of babies')+.2,clamp((x-150)/1500))-.35;softShadow(x,y+66*k,90*k,16*k,.35);
    if(bb<0){at(x,y+60*k,.09*sin(t*30)*clamp(h*3)*(1-0),k);oval(0,-66,66,84,'#fff6e6');oval(18,-56,46,70,'#f0dcc0');oval(-20,-96,16,24,'#ffffff');if(h>.05)poly([[-52,-70],[-26,-50],[-6,-78],[18,-48],[38,-74],[58,-58]],'#8a5a4a',5,false);done()}
    else{const u=outBack(clamp(bb/.45)),run=Z>0&&i%2===0?0:0;at(x,y+60*k,0,k);path('M-66-60L-40-40L-16-66L10-38L36-64L66-54C70 8 34 16 0 16C-34 16-70 8-66-60Z','#f0dcc0');at(110*u,-10,.9*u);path('M-60 0C-56-70 56-70 60 0L34-18L10 6L-14-18L-38 4Z','#fff6e6');done();done();
      const X0=x-6,Y=y-20*k,up=f>i*.09-.1?outBack(clamp((f+.1-i*.09)/.4)):0,m=k*1.25;const q=[[X0+34*m,Y-(100*u)*m],[X0+16*m,Y-(76*u)*m],[X0-4*m,Y-38*m*u],[X0-10*m,Y+10*m],[X0-40*m,Y+42*m]];lan(q,{w:27*m,ngon:2.1,mat:1.32,goc:-.25+.1*sin(t*4+i),look:up>.5?[.1,-.7]:[.5*sin(t*2+i),-.2],vui:1,ha:up>.4?.35:0,L:.9,vach:0,chan:[{u:.2,x:X0-46*m,y:Y-(30+90*up)*m,b:-1,r:-1.9,xa:1,l:58},{u:.22,x:X0+(58)*m,y:Y-(30+118*up)*m,b:1,r:-1.2+.2*sin(t*8+i),l:62}]})}
    burst(x,y-20,bb,{n:10,r:170,c:['#fff6e6',X.quet],size:12,dur:.5,seed:i})});
  if(sw>0&&sw<1){glow(sx,700,360,X.quet,.7);g.save();fade(.85);poly([[sx-16,-100],[sx+16,-100],[sx+30,1200],[sx-30,1200]],'#f4ffd0');g.restore()}
  done();leafy(10,1130,1.05,.5,{a:'#1f7a4a',b:'#2f9a5a'});leafy(1910,1130,1.05,-.5,{a:'#1f7a4a',b:'#2f9a5a'});vignette(.2,'#1f5a3a')},
'hai-nua'(s){const t=s.t,a=s.hit('luck'),B=s.on('What stays',.7,.35,inOut),b=s.hit('What stays'),C=s.on('No goal',1.0,.25,inOut),F=s.hit('the lizards fit');
  if(B<1){bg('#ff9a56','#f0673f','#b63a52');rays(960,700,{a:.1,c:'#fff3c0',n:16});camera(960,540,lerp(1.12,1,s.p*4)*(1+1.4*inCubic(B)));
    path('M-300 760Q960 690 2220 760V1300H-300Z',vgrad(720,1080,'#7a2450','#4a1440'));for(let i=0;i<9;i++)curve(-200+i*270,800,-120+i*270,900,-190+i*280,1080,'#ffffff12',8);
    // viên xúc xắc lớn lăn vào rồi đứng, mỗi mặt một kiểu ngón
    const xx=(x,y,k,q,c,c2,hs)=>{const u=outCubic(clamp(q)),r=(1-u)*-5.2,h=abs(sin(u*PI*2.5))*(1-u)*260;softShadow(x-900*(1-u),y+150*k,190*k,26*k,.4);at(x-900*(1-u),y-h,r,k);box(-150,-150,300,300,c,46);path('M-150-104Q-150-150-104-150L-40-222Q-30-232-10-232H222Q250-232 226-206L150-120V-104Q150-150 104-150Z',lite(c,.4));path('M150-120L226-206Q240-222 240-190V56Q240 76 226 92L146 132Q150 120 150 104Z',c2);
      lanTren(4,14,0,1.02,{c:'#3a1766',ngon:hs[0]});at(192,-46,0,.62,1);g.transform(1,-.9,0,1,0,0);lanTren(0,10,0,.86,{c:'#5b1a48',ngon:hs[1]});done();at(46,-190,0,1,.34);g.transform(1,0,-.6,1,0,0);lanTren(0,0,PI/2,.86,{c:'#8e2f52',ngon:hs[2]});done();done()};
    xx(470,560,.72,t/1.5+.12,'#ffd36b','#e09a3a',[.55,1.2,1.9]);xx(1480,600,.86,t/1.7+.05,'#8ed0c0','#4a9a94',[1.2,.6,2]);xx(930,690,1.35,t/1.5+.22,'#fff6df','#e0c8a0',[2.1,.6,1.3]);
    if(a>0){burst(960,470,a,{n:26,r:760,c:['#fff6df','#ffd36b','#c9ff5a'],size:20})}done()}
  if(B>0){g.save();fade(smooth(B*1.6-.4));bg('#2f9a9a','#1f6f86','#174a70');const z=lerp(1.0,.58,C);camera(lerp(960,1220,C),lerp(560,620,C),z*lerp(1.12,1,B));
    // bức tường gió, có ô khoét hình con thằn lằn ngón to
    const O=[[1240,560,0,0,1],[-150,60,1,3,.8],[560,-190,1,8,.95],[330,1130,1,5,1.1],[1210,1290,1,2,.75],[2060,-130,1,9,.9],[2640,430,1,4,1.05],[2010,1090,1,7,.95],[-300,720,1,6,.7],[2700,1300,1,1,.8],[1380,-330,1,10,.6]];
    box(-3000,-3000,8000,8000,vgrad(-1000,2000,'#5fc3b8','#2f8a96','#1f5a80'));for(let i=0;i<70;i++){const y=-1500+i*62;curve(-2200,y,500+300*sin(i),y+50*sin(t*2+i),4200,y,i%2?'#ffffff16':'#0a2a4418',22)}
    // luồng gió uốn quanh từng ô
    O.forEach(([x,y,p,i])=>{for(let k=0;k<4;k++){if(p&&C<=0)break;const w=130+k*42,d=24*sin(t*5+k+i);g.save();fade(.3-.05*k);path(`M${x-420} ${y-60-k*18}C${x-200} ${y-w-70+d} ${x+200} ${y-w-70-d} ${x+420} ${y-60-k*18}`,'#e8fff6',7);path(`M${x-420} ${y+60+k*18}C${x-200} ${y+w+90+d} ${x+200} ${y+w+90-d} ${x+420} ${y+60+k*18}`,'#e8fff6',7);g.restore()}});
    const vk=clamp((b-1.05)/.42),khit=b>1.47;
    O.forEach(([x,y,p,i])=>{const kk=p?C:1;if(kk<=0)return;at(x,y,-PI/2+(p?.35*sin(i*2.3):0),O[O.findIndex(o=>o[3]===i)][4]);lanTren(-12,8,0,2.1,{c:'#8fe0d0',ngon:1.75});lanTren(0,0,0,2.1,{c:'#123a56',ngon:1.75});
      if(p){const q=outBack(clamp((C-.25-.35*rand(i+40))/.35));if(q>0)lanTren(0,0,(1-q)*2,2.02*lerp(1.6,1,q),{mau:1,ngon:1.7})}done()});
    // con ngón nhỏ trượt khỏi, con ngón to lọt vừa khít
    {const q=clamp((b+.25)/1.1);if(q<1&&q>0){const u=q<.5?outCubic(q*2):1,v=q>.5?(q-.5)*2:0;lanTren(lerp(-300,1240,u)+260*v+30*sin(t*40)*(q>.4&&q<.6?1:0),560+900*v*v,lerp(-5,-PI/2,u)+5*v,2.05,{mau:1,ngon:.55,vay:t*14})}}
    if(vk>0){const u=outBack(vk),n=b-1.47,sq=khit?1+.07*nay(n,3,6):lerp(1.7,1,u);lanTren(lerp(-500,1240,outCubic(vk)),lerp(200,560,outCubic(vk)),lerp(-5,-PI/2,outCubic(vk)),2.05*sq,{mau:1,ngon:1.75,vay:khit?0:t*14});shock(1240,560,n,{r:620,c:'#c9ff5a',w:30})}
    gio({n:14,c:'#e8fff6',a:.4,sp:1.5,y0:-600,y1:1700,len:700,w:8});
    if(F>0)O.forEach(([x,y],i)=>{const h=F-.1-.05*(i%7);if(h>0&&h<.7){g.save();fade(1-h/.7);ring(x,y,150+220*outCubic(h/.7),'#c9ff5a',16);g.restore()}});
    done();g.restore()}
  vignette(.3,'#0d1a34')},
});

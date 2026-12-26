// CHƯƠNG 1: bản tin khẩn → tua lại → vết xước → hẻm núi
KZ.enter({'nghi-pham':{type:'push',dir:'left',len:.55},'hem-nui':{type:'zoom',x:960,y:560,len:.8},'mai-ngoi':{type:'wipe',dir:'right',len:.6}});
function _tvNen(t,hot){g.fillStyle=vgrad(-342,342,mix('#0f7f8c','#8c1240',hot),mix('#3fc9b4','#ff6a4a',hot));g.fillRect(-600,-350,1200,700);for(let i=0;i<9;i++){g.save();fade(.14);ring(150,-20,70+((t*60+i*110)%1000),'#ffffff',16);g.restore()}}
// bàn tay nhìn nghiêng, chỉ sang phải. ex,ey: đầu ngón trỏ (tâm toạ độ)
function vTay(x,y,s,o={}){const {rot=0,cut=0,sleeve='#17a89b',blood=0}=o;at(x,y,rot,s);const d=dark(DAN,.3),m=dark(DAN,.1),l=lite(DAN,.2);
  const nhong=(x0,y0,x1,y1,w,c)=>{line(x0,y0+5,x1+3,y1+5,d,w+8);line(x0,y0,x1,y1,c,w);line(x0+10,y0-w*.27,x1-10,y1-w*.27,lite(c,.2),w*.13)};
  // cẳng tay và cổ tay áo
  poly([[-1700,150],[-560,-20],[-520,196],[-1700,420]],d);poly([[-1700,140],[-560,-26],[-524,176],[-1700,392]],DAN);poly([[-1700,150],[-560,-20],[-556,12],[-1700,190]],l);
  poly([[-1700,70],[-960,-28],[-900,286],[-1700,480]],dark(sleeve,.32));poly([[-1700,70],[-960,-28],[-908,246],[-1700,430]],sleeve);poly([[-1700,86],[-957,-14],[-951,22],[-1700,130]],lite(sleeve,.3));poly([[-984,-40],[-926,-48],[-866,276],[-924,292]],dark(sleeve,.18));poly([[-984,-40],[-940,-46],[-884,262],[-924,276]],lite(sleeve,.12));
  // mu bàn tay
  path('M-600-34C-520-84-400-84-330-62L-300 60L-330 226C-430 262-540 240-590 186Z',d);path('M-600-40C-520-88-400-88-330-66L-306 50L-340 204C-430 240-540 220-590 170Z',DAN);
  // ba ngón gập, xếp chồng dưới ngón trỏ
  nhong(-420,214,-300,206,64,dark(DAN,.16));nhong(-420,150,-262,142,72,dark(DAN,.08));nhong(-420,80,-236,74,78,m);for(const[X,Y,r]of[[-226,78,22],[-250,146,20],[-290,210,17]])oval(X,Y,r*.62,r,lite(DAN,.4),-.1);
  // ngón trỏ duỗi
  line(-470,6,-54,6,d,112);line(-470,-2,-58,-2,DAN,102);line(-450,-34,-90,-34,l,13);for(const X of[-262,-246])curve(X,-46,X-12,-8,X,30,alpha('#c2553f',.55),6);path('M-110-48C-66-58-4-52 0-14C0 0-40-8-108-14Z','#ffd9c9');path('M-108-47C-72-54-44-52-24-44C-54-42-78-38-106-34Z','#fff6ee');
  // ngón cái đè lên
  nhong(-560,96,-352,128,82,DAN);path('M-368 92C-334 90-308 108-314 134C-324 146-350 140-372 130Z','#ffd9c9');
  if(cut>0){g.beginPath();for(let k=0;k<=10;k++){const u=k/10*cut,X=-150-u*190,Y=24+16*sin(u*3)+(k%2)*3;k?g.lineTo(X,Y):g.moveTo(X,Y)}pen('#8c0f2e',15);pen('#ff3b52',7);for(let i=0;i<3;i++){const k=clamp(blood*2-i*.4);if(k>0){const X=-190-i*58,Y=40+k*(16+8*i);path(`M${X} ${Y-22*k}Q${X+13*k} ${Y-2} ${X} ${Y+13*k}Q${X-13*k} ${Y-2} ${X} ${Y-22*k}`,'#d6143a');dot(X-3,Y+2,3.4*k,'#ff8a9a')}}}
  done()}
function _gian(o={}){const {t=T,lay=0}=o,sw=6*sin(t*1.1);   // giàn hoa giấy treo từ góc phải trên xuống, gai chính ở (1180,560)
  vCanh([[2050,120],[1760,250],[1500,430],[1240,560+sw*.3],[1010,610+sw],[760,560+sw*1.5]],34);vCanh([[1700,280],[1560,180],[1380,120],[1180,60]],24);vCanh([[1500,430],[1440,640],[1500,820]],20);
  for(const[x,y,r,z]of[[1640,330,.5,.8],[1420,480,-.5,.8],[1340,515,2.7,.75],[920,612,2.8,.7],[820,585,-.3,.62],[1560,200,.2,.6]])vGai(x,y+sw*.4,z,r);
  const L=[[1900,150,2.1,1.3],[1720,300,2.9,1.1],[1580,370,-.4,1.2],[1480,470,2.4,1.1],[1300,540,-.2,.9],[1060,600,3.4,1],[900,600,.3,.9],[760,560,-1.4,1],[1380,120,2.7,1],[1180,60,-1.9,1.1],[1500,820,3,1.1],[1450,680,1.8,1]];L.forEach(([x,y,r,z],i)=>vLa(x,y+sw*(i%3)*.4,z,r+.08*sin(t*1.3+i)+lay*.16*sin(t*26+i),['#1f9d74','#178a78','#2fb56b'][i%3]));
  const B=[[1880,220,1.3],[1760,130,1.15],[1640,150,1],[1600,260,1.1],[1490,90,1.05],[1330,80,.95],[1200,110,1.1],[1090,70,.9],[1530,780,1.2],[1450,870,1],[1600,890,1.15],[740,540,1.05],[660,600,.85],[1840,380,1.2],[1730,440,1]];B.forEach(([x,y,z],i)=>vBong(x+lay*8*sin(t*24+i),y+sw*(i%4)*.4,z,i*1.3+.07*sin(t*1.2+i),['#ff3f9b','#ff5a7d','#e0389f','#ff7a5a'][i%4]))}
KZ.film({
khan(s){const k=outCubic(vEnv(s.t,s.at('Một ngón tay')+.2,s.at('đỏ rực')+.5)),sw=s.on('sưng to',.9,.1,outBack),red=.25*seg(s.t,0,.6)+.75*s.on('đỏ rực',.6),hot=s.on('nóng ran',.6),pus=s.on('đang có mủ',.6,.3,outBack),dr=smooth(clamp((s.hit('mủ')-.1)/1.6));
  camera(lerp(1148,960,k),lerp(470,540,k),lerp(1.62,1,k));vPhongThu({alarm:1,screen(){_tvNen(s.t,red);vNgon(80+10*sin(s.t*2),200,.86+.012*sin(s.t*7)*hot,{swell:sw,red,pus,drip:dr,heat:hot,rot:.05*sin(s.t*1.3),cut:1,face:1,mood:1.2});if(s.t<2.6){tag(-250,-262,'BẢN TIN KHẨN',{p:bump(s.t,.05,.35,2.2,2.5),size:58,b:'#e3203f',r:-.04})}}});
  vNo(300,730,1.75,{look:[.9,-.3],open:talk(s.t),mood:1,zap:1});vMic(560,800,-.2,1.1);
  // máy quay tiền cảnh
  at(1640,1010+4*sin(s.t*2),-.06,1.2);box(-120,-110,300,190,'#1c0730',22);box(-120,-110,300,26,'#4b1f6b',12);box(-230,-70,120,110,'#1c0730',14);dot(-240,-16,58,'#35104f');dot(-240,-16,40,'#17a89b');dot(-252,-28,13,'#d6fff6');dot(150,-80,11,sin(s.t*7)>0?'#ff3d5a':'#5a1030');box(10,80,30,200,'#1c0730');done();done();vignette(.28,'#2a083a')},
'nghi-pham'(s){const q=s.on('chỉ tay',.5,.1,outBack),st=s.on('rõ rành rành',.22,.1,inCubic),lat=s.on('ba ngày sau',.5),xl=s.on('xin lỗi',.6),[sx,sy]=shake(18*clamp(1-abs(s.hit('rõ rành rành')-.2)*3),s.t);
  bg('#0b4a5c','#128a8a','#5fd6b0');save();g.translate(sx,sy);for(let i=0;i<8;i++){const y=130+i*108;box(-40,y,2000,i%2?4:8,'#0a5f66');if(i%2===0)for(let k=0;k<20;k++)box(k*100,y,6,26,'#0a5f66')}
  save();fade(lerp(.32,.12,xl));poly([[850,-20],[1070,-20],[1520,1080],[400,1080]],'#fff6c2');done();
  // bục và nghi phạm
  oval(960,960,520,86,'#073b47');oval(960,935,520,86,'#ff9a4a');oval(960,926,470,70,'#ffb969');
  const hop=abs(sin(s.t*5.2))*14*(1-st),al=lerp(-1,.2,xl);softShadow(960,930,230,34,.4);at(960,700-hop+8*xl,.03*sin(s.t*2.4),1+.06*st*(1-xl),1-.09*st*(1-xl));vCau(0,0,4.3,{mood:lerp(-.8,1.4,q*(1-xl)),look:[lerp(.8*sin(s.t*2.2),0,q),.2],smile:lerp(.7,-.5,q*(1-xl)),open:0,seed:2,shut:xl>.4&&s.hit('xin lỗi')<1.3?1:undefined});done();
  // cái còng
  if(1){vCau(560,890,1.25,{mood:1,look:[.6,-.2],smile:-.4,seed:5});vCau(1370,895,1.1,{mood:1,look:[-.6,-.2],smile:-.4,seed:9})}
  for(let i=0;i<2;i++){const u=s.hit('ba ngày sau')-.57-i*.42;if(u>0&&u<1.3){at(326-u*330,300+u*u*620-u*260,-u*2.2,1);box(-116,-70,232,184,i?'#ffe9cf':'#ffd9b0',12);box(-80,0,160,40,'#c9a88c',8);done()}}
  if(lat>0){at(330,250,-.04,outBack(lat));box(-112,-104,232,250,'#06323d',14);box(-120,-116,232,250,'#fff3e0',14);box(-120,-116,232,62,'#e3203f',14);for(const X of[-70,62])box(X,-138,14,46,'#3a0a3c',7);const n=min(3,1+floor(max(0,s.hit('ba ngày sau')-.15)/.42));if(lat>.8)text(-4,48,'NGÀY '+n,50,{c:'#4a1238',w:900});done()}
  // đèn chớp máy ảnh
  for(let i=0;i<6;i++){const u=frac(s.t*.55+rand(i+3))*1.8;if(u<.22&&xl<.3){const X=[180,1760,520,1420,90,1840][i],Y=[660,720,980,1000,420,460][i];glow(X,Y,260*(1-u*3),'#ffffff',.8);spark(X,Y,70*(1-u*4),'#ffffff')}}
  // các cánh tay chỉ vào
  const tay=(x0,y0,x1,y1,c,w,d)=>{const k=clamp(q*1.35-d);const X=lerp(x0,x1,k)+9*sin(s.t*8+d*9),Y=lerp(y0,y1,k)+5*sin(s.t*6+d*7),a=atan2(y1-y0,x1-x0),dn=x1>x0?1:-1;line(x0-cos(a)*200,y0-sin(a)*200,X-cos(a)*150,Y-sin(a)*150,dark(c,.36),w+14);line(x0-cos(a)*200,y0-sin(a)*200-5,X-cos(a)*150,Y-sin(a)*150-5,c,w);
    at(X,Y,a,w/100,w/100*dn);box(-226,-66,46,132,'#ff5a4a',16);box(-226,-66,46,40,'#ffb09a',14);box(-190,-70,132,146,'#cfc3b4',56);box(-190,-74,128,140,'#fff8ec',54);line(-90,-34,-8,-34,'#cfc3b4',50);line(-90,-38,-10,-38,'#fff8ec',44);for(let i=0;i<3;i++){box(-108,-8+i*26,62-i*7,30,'#cfc3b4',15);box(-108,-11+i*26,58-i*7,27,'#fff8ec',14)}line(-160,-46,-104,-6,'#cfc3b4',36);line(-160,-50,-106,-11,'#fff8ec',30);done()};
  const back=xl*260;tay(-60-back,300,560-back*1.6,560,CAMM,110,0);tay(-60-back,930,470-back*1.6,770,'#86c8ff',88,.12);tay(1990+back,260,1370+back*1.6,540,'#ffc23a',84,.06);tay(1990+back,960,1450+back*1.6,790,'#a45cf0',96,.18);
  if(st>0){at(960,250,lerp(-.05,-.5,smooth(xl*.9)),lerp(2.4,1,st));g.translate(0,xl*xl*60);box(-330,-86,660,172,'#e3203f',18);box(-312,-68,624,136,'#fff3e0',10);text(0,4,'THỦ PHẠM',112,{c:'#e3203f',w:900});done()}
  done();
  if(xl>0){const k=outBack(xl);tag(1560,330,'NHẦM RỒI?',{p:xl,size:64,b:'#ffb347',c:'#4a1238',r:.05})}
  leafy(-20,1130,.9,.7,{a:'#063a47',b:'#0a6a6a'});leafy(1950,1130,.9,-.7,{a:'#063a47',b:'#0a6a6a'});vignette(.3,'#04303c')},
'tua-lai'(s){const tw=s.at('Một buổi chiều')-.1,r=vEnv(s.t,s.at('tua lại')-.1,tw);
  if(s.t<tw){const k=inOut(r);save();_tvBig(s,1-k);done();return}
  const z=s.on('giàn hoa giấy',1.3,.1,inOut),z2=s.on('một cái gai',1.3,.1,inOut);camera(lerp(lerp(900,1230,z),1262,z2),lerp(lerp(560,430,z),545,z2),lerp(lerp(1,1.34,z),4.1,z2));vBanCong({t:s.t});
  // chậu và người tưới cây
  const px=430;folk(2,px,990,1.9,{look:[.9,-.4],smile:.9,rh:[96,-150+5*sin(s.t*2)],hold(){at(6,0,.32+.08*sin(s.t*2),1);box(-16,-26,66,60,'#17a89b',10);box(-16,-26,66,14,'#5fe0cf',6);line(48,10,104,-24,'#17a89b',13);curve(-14,-20,-46,4,-14,28,'#0e7f86',9);for(let i=0;i<7;i++){const u=frac(s.t*1.4+i/7);dot(108+u*46,-26+u*u*120+i%3*7,4.5,'#d6fff6')}done()}});
  box(1560,860,330,150,'#a8443f',18);box(1540,840,370,46,'#e0694f',14);box(1540,840,370,12,'#ffa37a',6);_gian({t:s.t});vGai(1250,556,1,-.15,s.on('cái gai',.5)*(.6+.4*sin(s.t*7)));done();
  if(z2<.6){leafy(40,1120,1.3,.55,{a:'#0e5a5c',b:'#1f9d74'})}
  if(s.t<tw+.35){dim(1-(s.t-tw)/.35,'#ffffff')}},
xuoc(s){const x=s.on('Xoẹt',.42,.12,inOut),sau=s.on('nhỏ tới mức',1.6),z=smooth(vEnv(s.t,s.d-1.5,s.d));camera(lerp(960,900,z),lerp(540,606,z),lerp(1,1.9,z*z));save();const[a,b]=shake(16*bump(s.t,s.at('Xoẹt')-.05,s.at('Xoẹt')+.05,s.at('Xoẹt')+.2,s.at('Xoẹt')+.6),s.t);g.translate(a,b);
  g.save();g.translate(-300,-160);g.scale(1.3,1.3);vBanCong({t:s.t});g.restore();dim(.12,'#7a1650');save();g.translate(-150,-30);g.scale(1.06,1.06);_gian({t:s.t,lay:bump(s.t,s.at('Xoẹt'),s.at('Xoẹt')+.1,s.at('Xoẹt')+.3,s.at('Xoẹt')+1)});done();
  const hx=lerp(lerp(560,1010,smooth(s.t/.35)),1360,x)-lerp(0,130,sau),hy=lerp(640,560,x)+lerp(0,10,sau)+4*sin(s.t*2);vTay(hx,hy,1.12,{rot:lerp(.02,-.03,x),cut:clamp(x*1.3-.2),blood:s.on('một vết xước',1.6,0)});
  vGai(1085,640,1.75,-.12,1-x);vCanh([[1000,672],[1080,648],[1190,628],[1330,600],[1560,560]],50);vLa(1250,640,1.5,2.6,'#1f9d74');vLa(1420,600,1.3,-.5,'#2fb56b');vBong(1530,560,1.7,.4,'#ff3f9b');vBong(1690,640,1.5,1.4,'#ff5a7d');
  if(x>0&&x<1)for(let i=0;i<5;i++)curve(700+i*30,470+i*42,980,430+i*46,1250+i*20,470+i*44,'#ffffff',5);for(let i=0;i<7;i++){const u=s.hit('Xoẹt')-.1-i*.05;if(u>0){at(1150+i*60+u*70,480+u*u*170+u*60+30*sin(u*4+i),u*3+i,.42);path('M0 0C-52-18-60-78 0-112C60-78 52-18 0 0Z',i%2?'#ff5a9b':'#ffa0c4');done()}}
  done();done()},
'hem-nui'(s){const op=s.on('hẻm núi',1.0,.25,outBack),k=smooth(s.t/s.d),dn=s.on('nứt toác',1.7,-.1,inOut);const[a,b]=shake(20*bump(s.t,s.at('hẻm núi')-.2,s.at('hẻm núi'),s.at('hẻm núi')+.8,s.at('hẻm núi')+1.6),s.t);
  camera(960+a,lerp(-60,210,dn)+b,lerp(1.06,.92,dn));vHemNen();save();glow(1500,-560,420,'#fff3b0',.9);dot(1500,-560,120,'#fff6d6');done();for(let i=0;i<5;i++)cloud(300+i*420+s.t*14,-430+60*sin(i*2),.8+.3*rand(i),'#fff2d8');
  // các mảng da xa
  hills(-40,'#e98a5a',{seed:4,amp:44,base:20});vHem({open:clamp(op,0,1.06)});
  // khói bụi bốc từ mép
  for(let i=0;i<5;i++)puff(960+(i-2)*170,30,s.hit('hẻm núi')-i*.07,{r:190,c:'#ffd9a8',dur:1.7,seed:i+3,rise:210});
  const run=(x,sd,z,i)=>{const go=max(0,s.hit('hẻm núi')+.1),dir=x<960?-1:1,X=x+dir*(min(go,1.2)*150+dir*0)+ (dir<0?-1:1)*0,j=go>0&&go<1.4?abs(sin(go*11+i))*46:4*abs(sin(s.t*3+i));vCau(X,-22-50*z-j,z,{seed:sd,mood:go>0?1.6:.2,look:go>0?[-dir*.9,.5]:[.7*sin(s.t*1.4+i),0],open:go>0&&go<1.8?.8:0,smile:go>0?-.2:.8,rot:.1*sin(s.t*3+i)})};
  [[250,1,1.25],[430,2,.95],[610,3,1.35],[780,4,.9],[1130,5,1.1],[1300,6,1.45],[1500,7,.95],[1690,8,1.3]].forEach(([x,q,z],i)=>run(x,q,z,i));vQue(60,-66,1.15,{seed:3,open:op>.1?.7:0,mood:op>.1?1.4:-.3});
  for(let i=0;i<12;i++){const u=s.hit('hẻm núi')-.05*i;if(u>0){const x=960+(rand(i)-.5)*620;at(x,10+u*u*620-60*u,u*(3+i%4)*(i%2?1:-1),.8);box(-60,-14,120,28,dark('#ffb873',.3),12);box(-60,-17,118,24,'#ffc98c',11);done()}}
  done();vignette(.22,'#4a0c40')},
'dom-xuong'(s){const hh=s.on('hối hận',.5),d=smooth(s.t/(s.d*.86)),y=lerp(-190,560,d),X=960+40*sin(s.t*.9);camera(960,y+70,1.12);vHemNen();vHem();
  for(let i=0;i<9;i++){const u=frac(rand(i)+s.t*.16*(.6+rand(i+3)));at(650+rand(i*3)*620,lerp(-500,1300,u),s.t*2+i,.35+.4*rand(i+5));box(-60,-14,120,28,dark('#ffb873',.3),12);box(-60,-17,118,24,'#ffc98c',11);done()}
  line(X+4,-1200,X+4,y-150,'#fff0cf',7);line(X-1,-1200,X-1,y-150,'#d99a5a',3);
  const ph=s.on('mũ bảo hiểm',.3);vDom(X,y,1.95,{look:hh>.3?[.2,.9]:[.5,.2+.4*sin(s.t)],open:hh>.3?.2:talk(s.t,.9),smile:hh>.3?-.6:.8,mood:hh*1.6,glow:.55+.2*ph,lamp:900,lampA:lerp(.9,1.35,.5+.5*sin(s.t*.8)),lh:[-24,-150+ -8*sin(s.t*2)],rh:[104,lerp(66,30,s.on('một micro',.3))],fly:.5});
  // giọt máu và mảnh ngói lao qua gần máy
  const u=s.hit('hối hận')+.35;if(u>0&&u<1.4){const yy=y-820+u*1500;path(`M1330 ${yy-190}C1370 ${yy-60} 1450 ${yy-20} 1450 ${yy+60}C1450 ${yy+130} 1395 ${yy+170} 1330 ${yy+170}C1265 ${yy+170} 1210 ${yy+130} 1210 ${yy+60}C1210 ${yy-20} 1290 ${yy-60} 1330 ${yy-190}Z`,'#c4123a');oval(1290,yy+40,30,60,'#ff7a8c',.2)}
  done();vignette(.42,'#2a0626');vDai(s,'TRỰC TIẾP · GIÂY 0',{p:seg(s.t,.2,.6)})}
});
// màn hình tivi chiếm trọn khung, tua ngược: ngón tay từ mưng mủ về lành
function _tvBig(s,k){const w=s.on('tua lại',.3),t=lerp(s.t,s.t-7*w*s.t,w);g.save();g.translate(960,540);g.scale(1.72,1.72);_tvNen(t,k);vNgon(0,120,.72,{swell:k,red:k,pus:max(0,k*1.6-.6),cut:k>.12?1:0,heat:k*(1-w)+k*.3,face:1,mood:lerp(-.0,1.2,k),t,rot:.05*sin(t*3)});g.restore();
  if(w>0){for(let i=0;i<7;i++){const y=frac(i/7-s.t*1.6)*H,h=16+50*rand(i+floor(s.t*12));g.save();fade(.45*w);box(0,y,W,h,'#ffffff');fade(.6);box(0,y+h,W,h*.4,'#ff3d8a');box(0,y-h*.4,W,h*.4,'#3de0ff');g.restore()}g.save();const a=.6+.4*sin(s.t*16);for(let i=0;i<2;i++){poly([[1000-i*150-20,430],[1000-i*150-20,650],[1000-i*150-170,540]],alpha('#ffffff',.55+.4*a))}g.restore()}else{g.save();fade(.12);for(let i=0;i<54;i++)box(0,i*20,W,7,'#1b0b3a');g.restore()}}

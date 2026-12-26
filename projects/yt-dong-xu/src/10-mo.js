// ===== 1. BỊ TIÊU (cảnh 1–9)
KZ.enter({'ngon-tay':{type:'fade',len:.4,c:'#5a1f3a'},'ba-hat':{type:'wipe',dir:'left',len:.5},'len-can':{type:'iris',x:960,y:540,len:.55},'ket-rong':{type:'cut'},'mot-phut':{type:'push',dir:'left',len:.55}});
// bàn tay người nằm nghiêng, ngón trỏ chỉ sang trái. n = độ nhấc ngón (0..1). Trả về đầu ngón
function tayNguoi(x,y,s,n,o={}){const c='#c9805a',c2='#a85f48',c3='#e6a57c';let tip;at(x,y,0,s);
  // cẳng tay
  path('M430-150C760-190 1100-150 1500-190V260C1100 220 760 200 430 190Z',c2);path('M430-156C760-196 1100-156 1500-196V170C1100 140 760 130 430 110Z',c);
  // các ngón gập phía sau
  for(let i=2;i>=0;i--){const X=170-i*18,Y=92+i*38;g.beginPath();g.moveTo(420,Y-10);g.quadraticCurveTo(X-60,Y-44,X-70,Y+16);g.quadraticCurveTo(X-60,Y+60,X+70,Y+50);pen(i%2?c2:dark(c,.12),84)}
  // ngón trỏ
  const a=PI-.05+n*.52,kx=170,ky=-70,L=[230,190],ex=kx+cos(a)*L[0],ey=ky+sin(a)*L[0]-0,b=a-n*.34,tx=ex+cos(b)*L[1],ty=ey+sin(b)*L[1];
  g.beginPath();g.moveTo(300,-70);g.lineTo(kx,ky);g.lineTo(ex,ey);g.lineTo(tx,ty);pen(c2,128);g.beginPath();g.moveTo(300,-76);g.lineTo(kx,ky-6);g.lineTo(ex,ey-6);g.lineTo(tx,ty-6);pen(c,114);
  for(const[X,Y]of[[ex,ey]])for(let i=-1;i<2;i++)curve(X+i*17,Y-50,X+i*17+7,Y-36,X+i*17,Y-20,c2,6);
  at(tx,ty,b-PI);oval(-22,-34,50,23,'#ffd6bd',-.05);oval(-28,-38,34,11,'#ffeadd',-.05);done();
  path('M196-90C230-190 440-216 570-150C640-60 620 150 480 200C330 240 140 180 118 60C126 0 170-40 196-90Z',c);path('M150 70C240 160 430 190 520 130C500 190 420 220 330 214C240 206 160 160 150 70Z',alpha(c2,.7));for(let i=0;i<3;i++)curve(180+i*8,24+i*52,230,30+i*52,262,52+i*46,alpha(c2,.8),7);curve(300,-160,420,-172,520,-132,c3,12);
  path('M800-200C1000-216 1200-226 1600-236V330C1200 300 1000 280 800 250Q770 20 800-200Z',SAN2);path('M800-206C1000-222 1200-232 1600-242V230C1200 210 1000 200 800 180Q774 0 800-206Z',SAN);for(let i=0;i<4;i++)curve(880+i*150,-200,850+i*150,20,884+i*150,220,SAN4,20);box(772,-222,66,480,KEM,30);
  // xu chạy trong ngón khi nhấc
  if(n>.05){g.save();fade(n);g.beginPath();g.moveTo(420,-60);g.lineTo(kx,ky);g.lineTo(ex,ey);g.lineTo(tx,ty);pen('#ffd98a66',62);for(let i=0;i<9;i++){const p=frac(i/9+T*.55),q=p<.36?[lerp(430,kx,p/.36),lerp(-58,ky,p/.36)]:p<.7?[lerp(kx,ex,(p-.36)/.34),lerp(ky,ey,(p-.36)/.34)]:[lerp(ex,tx,(p-.7)/.3),lerp(ey,ty,(p-.7)/.3)];xn(q[0],q[1],21,3,1,T*2+i,1,1)}g.restore()}
  tip=[x+tx*s,y+(ty-60)*s];done();return tip}
KZ.film({
'chop-mat'(s){const m=s.hit('spent me'),ag=s.hit('Again'),lui=s.on('And all',1.5,.55,inOut),ch=s.hit('one blink'),dong=ch<-.05?0:seg(ch,-.12,.24)-(seg(ch,.8,1.25)*.8);
  const sh=shake(m>0&&m<.45?26*(1-m/.45):0),k=lerp(1.5,.99,lui);
  camera(960+lerp(150,0,lui)-sh[0],540+lerp(60,0,lui)-sh[1],k);const look=lui<.3?[.2,.5]:[lerp(.2,-.5,lui),lerp(.5,.62,lui)];const lid=matTo(960,560,1,{dong,look,co:.4*sin(s.t*1.5)});
  // đội kéo mi
  const keo=clamp((ch+.5)/.5);if(lui>0){for(let i=0;i<9;i++){const X=250+i*190,p=.14+i*.09,q=lid(p),up=lerp(1360,1108,outBack(lui*1.2-i*.02));curve(q[0],q[1],lerp(q[0],X,.5)+22*sin(T*3+i)*(1-keo),lerp(q[1],up,.5)+30*(1-keo),X+20,up-150,MAN2,9);dan(i,X,up+(keo?16*abs(sin(T*9+i)):0),1.02,{k:[0,3,1,5,4,2][i%6],look:[.1,-1],open:keo*.7,mood:-.5*keo,smile:.2,lh:[-14,-196],rh:[34,-206+keo*46]})}}
  done();
  // đồng xu trong tay san hô, tách lớp riêng
  const roi=ag>0?ag:0,q=lui,z=lerp(3.05,.86,q),X=lerp(690,330,q)+sh[0]*1.4,Y=lerp(760,790,q)+sh[1]+(ag>0&&q<.5?-30*sin(clamp(ag/.5)*PI):0);
  const het=m>0,hx=hatXu(2,{t:s.t,ng:het?0:.05});const rt=het?.16*sin(m*13)*exp(-m*2.2)+lerp(0,-.12,q):-.05+.02*sin(s.t*9);
  if(q>.6)softShadow(X,Y+172*z,130,22,.35);
  xu(X,Y,z,{b:het?2:3,sh:1-.92*clamp(m/.35),look:het?(q>.6?[.6,-.6]:[.75,-.7]):[.7,-.8],open:het&&m<1?.9:q>.6?.0:.25,smile:het?-.4:-.1,mood:1,rot:rt,t:s.t,ng:het?0:.05,lh:q>.5?[-112,120]:[-150,10],rh:q>.5?[112,110]:het?[150,-90+20*sin(m*18)]:[126,-128]});
  const hw=[X+hx[0]*z*cos(rt)-hx[1]*z*sin(rt),Y+hx[1]*z*cos(rt)+hx[0]*z*sin(rt)],di=het?outCubic(m/.55):0,tx=hw[0]+di*330+lui*900,ty=hw[1]-di*170-lui*500;
  if(lui<.9){if(het){glow(tx,ty,190,VANG,.6);dot(tx,ty,30*2.9,dark(SAN,.4));dot(tx-5,ty-7,86,SAN);shine(tx,ty,84,.8)}tayEn(tx+(het?0:26),ty,1.12,-.42-di*.2,{mo:het?.55:.62+.1*sin(s.t*11)})}
  if(m>0){burst(hw[0],hw[1],m,{n:24,r:520,size:26,dur:.6,c:[VANG,KEM,SAN4]});shock(hw[0],hw[1],m,{r:560,dur:.5,w:34,c:KEM})}
  if(q>.7){box(X-150,Y+172*z-4,300,16,MAN,8);line(X-120,Y+172*z+6,X-190,1150,MAN,18);line(X+120,Y+172*z+6,X+190,1150,MAN,18)}},
'ngon-tay'(s){const n=s.on('lift a finger',.7,.1,outBack)-.35*s.on('without me',.6,-.2),v=s.p;const lg=smooth(clamp((s.t-s.at('You have never')+.2)/1.1)),nx=s.on('without me',.9,.45,inOut);camera(lerp(lerp(930,1010,lg),880,nx),lerp(lerp(500,560,lg),690,nx),lerp(lerp(2.05,1.0,lg),1.42,nx),lerp(lerp(-.05,0,lg),.06,nx));
  // phòng sáng sớm
  bg('#ff9f7a','#ffc48f','#ffe1ab');for(let i=0;i<9;i++)box(-100+i*250,-100,120,1000,'#ffffff12');
  box(330,20,760,640,'#fff2d6',26);box(356,46,708,588,vgrad(46,634,'#5cc7d8','#ffd9a0','#ff9b6e'),14);clip(()=>g.rect(356,46,708,588),()=>{sun(830,560-60*v,76);hills(560,'#2aa08e',{amp:26,seed:4,n:7,base:700});hills(606,'#14736f',{amp:18,seed:9,n:8,base:700});clouds(3,{y0:120,y1:240,s:.6,a:.8})});box(700,40,22,600,'#fff2d6');box(350,330,720,20,'#fff2d6');box(300,650,820,34,'#e9b98a',10);
  for(const[X,d]of[[250,1],[1170,-1]]){path(`M${X-110} -60C${X-60} 200 ${X+d*70} 420 ${X-60*d} 700H${X-d*190}V-60Z`,NGOC);for(let i=0;i<3;i++)curve(X-d*(30+i*44),-60,X-d*(20+i*44)+18,320,X-d*(70+i*40),700,NGOC2,10)}
  at(1500,650,0,1.1);box(-70,-110,140,120,SAN,18);box(-82,-122,164,32,SAN2,12);for(let i=0;i<5;i++){at(0,-110,(i-2)*.42+.04*sin(T+i),.62);path('M0 0Q-60-130 0-260Q60-130 0 0',i%2?NGOC2:'#23a77c');done()}done();
  box(-100,660,2200,40,'#c97b5e');box(-100,700,2200,60,'#a85c50');for(let i=0;i<4;i++)poly([[380+i*190,700],[520+i*190,700],[380+i*190-260,1200],[180+i*190-260,1200]],'#fff3c71c');
  // nệm và chăn
  g.beginPath();g.moveTo(-200,860);g.bezierCurveTo(300,770,700,880,1100,820);g.bezierCurveTo(1500,770,1800,830,2200,800);g.lineTo(2200,1300);g.lineTo(-200,1300);g.closePath();fill(vgrad(800,1100,'#74dcc4','#2a9f9a'));for(let i=0;i<7;i++)curve(-100+i*330,900+20*(i%2),80+i*330,840+40*(i%3),260+i*330,950,'#c9fff022',22);for(let i=0;i<5;i++)curve(60+i*420,1000,220+i*420,930,420+i*420,1040,'#15777a66',16);
  softShadow(1080,884,620,44,.35);const p=tayNguoi(900,800,1,n);
  // xu đứng trên đầu ngón tay
  const nh=s.hit('lift a finger'),b=nh>0?.12*sin(nh*9)*exp(-nh*1.6):0;xu(p[0]+4,p[1]-150*.98-8+2,.98,{b:3,look:nh>-.3&&nh<1?[0,.8]:[.1,.1],smile:.8,open:s.t<2.2?.25*abs(sin(s.t*7)):nh>0&&nh<.8?.7:.1*abs(sin(s.t*8)),rot:b+.03*sin(s.t*2),lh:nh>0&&nh<1.6?[-150,-30+40*sin(nh*12)]:[-116,66],rh:nh>0&&nh<1.6?[150,-30-40*sin(nh*12)]:s.t<2?[130,-70+16*sin(s.t*8)]:[116,66],seed:2});
  motes(16,{c:'#fff6d8',r:6,a:.5});done();for(let i=0;i<3;i++)cayBui(-30+i*80,1130,.9-.15*i,'#1c8f86');vignette(.22,'#5a1f3a')},
'bang-ten'(s){const nf=s.hit('never fits'),A=s.hit('A T P'),gay=clamp(nf/.75),vo=nf>.15;camera(960,540,1.02+.03*s.p);troiCho({y:760,c:['#15697a','#3fb3a2','#ffd9a3','#ffb98a']});phoXa(260+s.t*10,800,{c1:'#ee9a78',c2:'#16808a'});datCho(900);
  // hiệu nhỏ xíu so với biển
  quay(960,962,1.24,{c1:'#ffb03a',c2:KEM,mat:SAN2,seed:3,hang(){loTien(150,-128,.8,.6);for(let i=0;i<4;i++)xn(-150+i*46,-146,21,3,1,.1*i)}});
  dan(2,300,975,1.2,{look:[.3,-1],mood:nf>0?1:.2,open:nf>0&&nf<1?.8:.1,lh:[-70,-190],rh:[30,-210],dir:1});dan(4,1640,975,1.15,{k:3,look:[-.6,-1],mood:nf>0?1:0,open:nf>0&&nf<1?.8:0,lh:[-40,-262],rh:[60,-250],dir:-1});
  const lac=.022*sin(s.t*3.1)+.012*sin(s.t*5.3),yb=356+8*sin(s.t*2.2),vao=outBack(clamp(s.t/.5+.55));
  if(!vo){for(const x of[330,1600])line(x,-60,x,yb-50,MAN2,9);at(960,yb-(1-vao)*330,lac);box(-846,-84,1692,176,MAN2,24);box(-846,-92,1692,170,'#fff0cf',24);box(-826,-74,1652,134,SAN,16);text(0,-4,'ADENOSINE TRIPHOSPHATE',104,{c:'#fff6dc',w:900});for(const x of[-800,800])dot(x,-8,12,VANG);done()}
  else{const f=nf-.15;for(const d of[-1,1]){at(960+d*(430+f*330),yb+f*f*1500-f*180,d*(.12+f*1.3));clip(()=>g.rect(-430,-120,860,240),()=>{box(d<0?-416:-1276,-92,1692,170,'#fff0cf',24);box(d<0?-396:-1256,-74,1652,134,SAN,16);text(d<0?430:-430,-4,'ADENOSINE TRIPHOSPHATE',104,{c:'#fff6dc',w:900,qa:false})});done()}burst(960,yb,f,{n:22,r:520,size:20,dur:.7,c:[KEM,'#c98a5a',VANG],grav:200});puff(960,960,f-.55,{n:12,r:360,c:'#ffe3bb',dur:1})}
  // đồng xu
  const cam=A>-.25,k=outBack(clamp((A+.25)/.35));xu(cam||nf>.6?960:690,cam||nf>.6?600-(cam?0:0):812,cam||nf>.6?1.02:.9,{b:3,look:cam?[0,.2]:[.3,-.9],smile:cam?.9:.1,mood:nf>0&&!cam?1:.1,open:cam?.35*abs(sin(s.t*9)):nf>0?.8:.15*abs(sin(s.t*8)),lh:cam?[-118,150]:[-130,-40],rh:cam?[118,150]:[130,-40],seed:4});
  if(cam){at(960,770,.03*sin(s.t*4),k);box(-196,-84,392,176,MAN2,26);box(-196,-92,392,170,KEM,26);box(-178,-75,356,136,SAN,18);text(0,-4,'ATP',128,{c:'#fff6dc',w:900});done();for(const d of[-1,1])dot(960+d*122,752,19,KEM)}
  done();vignette(.24,'#0a2a3a')},
'ba-hat'(s){const h1=s.hit('Three beads'),h2=s.hit('Take one away'),mv=s.hit('something in you'),f=s.hit('I am finished'),A=s.on('something in you',.7,.55,inOut),B=s.on('and I am finished',.7,.35,inOut),cx=lerp(lerp(790,2620,A),790,B),cy=lerp(lerp(500,520,A),lerp(520,760,1),B),kk=lerp(1,.8,B);
  camera(cx,cy,kk*(1+.03*sin(s.t*.5)));const toi=clamp(f+.4);
  bg('#0b4a5e','#138a86',mix('#ffb27c','#3a7a80',toi*.7));for(let i=0;i<26;i++){const x=-300+i*150+60*rand(i),yy=120+760*rand(i+4),r=40+90*rand(i+8);g.save();fade(.3);dot(x,yy,r,lay([VANG,SAN4,NGOC4,'#ffb03a'],i));fade(.6);dot(x,yy,r*.62,lay(['#fff1c4','#ffd0c2','#d8fff2'],i));g.restore()}
  for(let j=0;j<2;j++)day(-300+j*1700,120+j*40,1500+j*1700,90,120,MAN2,9,7);
  const khoe=h1>-.1?clamp((h1+.1)/1.15)*3.4:0,het=h2>.12;
  const X=700,Y=1010,Z=3.5,t=s.t;xu(X,Y,Z,{b:het?2:3,sh:1-.9*clamp((f+.35)/.4),khoe:h2<-.2?khoe:max(0,3-(h2+.2)*6),look:B>.4?[.2,.1]:[.1,-1],mood:h2>-.2?1:0,smile:B>.4?-.5:.5,lid:B>.4?.45:0,chan:0,tay:0,t,seed:5});
  const hx=hatXu(2,{t,seed:5}),px=X+hx[0]*Z,py=Y+hx[1]*Z,vt=clamp((h2+.75)/.6),di=het?inOut(clamp((h2-.12)/1.0)):0;
  // hạt đi sang phải, lăn vào phễu
  const bx=lerp(px,2210,di),by=lerp(py,300,di)-140*sin(di*PI);if(het&&di<1){glow(bx,by,170,VANG,.7);dot(bx+4,by+8,100,dark(SAN,.4));dot(bx,by,100,SAN);shine(bx,by,98,.8)}
  if(h2>-.75&&A<.98)tayEn(lerp(px+760,bx+18,het?1:outCubic(vt)),lerp(py-460,by,het?1:outCubic(vt)),1.15,-.55+.25*di,{mo:het?.55:lerp(1.1,.6,clamp((h2+.2)/.3))});
  if(h2>.1)burst(px,py,h2-.1,{n:18,r:330,size:20,dur:.55,c:[VANG,KEM]});
  // bộ máy: phễu, bánh răng, cánh tay đòn nhấc quả tạ
  if(A>0&&B<1){const w=clamp((mv-.25)/.7),up=outBack(w);box(1500,930,2600,500,NGOC3);box(1500,930,2600,16,NGOC);for(let i=0;i<9;i++)box(1560+i*250,960,180,60,'#0d5566',14);
    path('M2060 330H2360L2262 470V600H2158V470Z',DONG2);path('M2070 322H2350L2250 462V592H2166V462Z',DONG);box(2050,302,320,34,DONG3,12);for(const[x,y,r,d,n]of[[2300,690,120,1,12],[2478,592,84,-1.43,9]]){at(x,y,d*w*2.4);for(let i=0;i<n;i++){g.save();g.rotate(i*TAU/n);box(-17,-r-20,34,40,'#ffb03a',7);g.restore()}dot(0,0,r,'#ffb03a');dot(-4,-5,r*.8,VANG);dot(0,0,r*.3,MAN);for(let i=0;i<4;i++){g.save();g.rotate(i*TAU/4+.4);box(-9,r*.34,18,r*.34,'#c9782a',8);g.restore()}done()}
    box(2430,700,560,240,SAN2,26);box(2430,690,560,220,SAN,26);for(let i=0;i<4;i++)dot(2490+i*146,740,13,VANG);const sx=2600,sy=690,ex=lerp(2830,2770,up),ey=lerp(600,360,up),hx2=lerp(3010,3050,up),hy2=lerp(850,440,up);
    limb(sx,sy,hx2,hy2,300,280,-1,dark(SAN4,.3),104);limb(sx,sy-6,hx2,hy2-6,300,280,-1,'#ff8f78',82);dot(sx,sy,66,SAN2);dot(sx-5,sy-6,46,VANG);
    at(hx2,hy2+6,.05*sin(s.t*5));box(-160,-22,320,44,'#6a7f95',14);for(const d of[-1,1]){box(d*170-46,-104,92,208,MAN2,20);box(d*170-46,-108,78,200,'#5a2a78',18)}done();dot(hx2,hy2,52,'#ff8f78');for(let i=0;i<4;i++)dot(hx2-36+i*24,hy2-34,17,'#ffb09c');
    if(w>0&&w<1)speedLines({n:8,a:.25,ang:-PI/2});shock(hx2,hy2,mv-.95,{r:300,dur:.5,w:18})}
  done();if(B>.5)for(let i=0;i<3;i++){const u=frac(s.t*.5+i/3);g.save();fade(.5*sin(u*PI)*B);dot(500+i*420,300-u*160,34*(1-u*.4),'#8fa8a4');g.restore()}vignette(.3)},
'nghin-lan'(s){const th=s.on('a thousand',.5,.1,outBack),v=.62+.25*s.p,k=lerp(1.16,1,smooth(s.t/1.6));camera(960,540,k,.05*sin(s.t*.4)-.02);bg('#3a1348','#2b0c3c');
  // mặt bàn nhìn từ trên: đường đua số tám
  for(let i=0;i<30;i++)for(let j=0;j<14;j++){const kq=(i*7+j*3)%5===0;const x=40+i*66,y=40+j*78;if(hypot((x-500)/1,(y-540)/1)<400||hypot(x-1420,y-540)<400)continue;const n=(floor(s.t*9)+i*3+j)%5;g.save();fade(.34);for(let q=0;q<4;q++)line(x+q*11,y-20,x+q*11,y+20,'#ff9c86',5);if(n>1)line(x-8,y+14,x+42,y-14,'#ff9c86',5);g.restore()}
  const C=p=>{const a=p*TAU,d=1+sin(a)**2*.32;return[960+690*cos(a)/d*1.0,540+ (430*sin(a)*cos(a)*1.72)/d]};
  for(const[w,c]of[[176,'#15061f'],[158,'#7a2a55'],[128,'#a83e5e']]){g.beginPath();for(let i=0;i<=90;i++){const q=C(i/90);i?g.lineTo(...q):g.moveTo(...q)}pen(c,w)}g.save();g.setLineDash([26,30]);g.lineDashOffset=-s.t*160;g.beginPath();for(let i=0;i<=90;i++){const q=C(i/90);i?g.lineTo(...q):g.moveTo(...q)}pen('#ffb79c88',7);g.restore();
  // hai cổng: trái = tiêu (san hô), phải = đúc lại (ngọc)
  const xs=[];for(let i=0;i<26;i++){const p=frac(i/26+s.t*v*.24),q=C(p),fresh=p<.5;xs.push([q,p,fresh,i])}
  for(const[q,p,fr,i]of xs){if(i%26===0)continue;const q2=C(p+.004),a=atan2(q2[1]-q[1],q2[0]-q[0]);xn(q[0],q[1],33,fr?3:2,fr?1:0,.2*sin(s.t*8+i),1,1)}
  const pm=frac(s.t*v*.24+.02),qm=C(pm),fr=pm<.5;for(let i=5;i>0;i--){const q=C(pm-i*.012);g.save();fade(.13);dot(q[0],q[1],70-6*i,fr?VANG:'#b8c4b4');g.restore()}xu(qm[0],qm[1]+6,.86,{b:fr?3:2,sh:fr?1:.05,chan:1,pose:'run',look:[cos(pm*TAU+2),sin(pm*TAU+2)],open:.5,smile:fr?.8:-.3,mood:fr?0:1,t:s.t*1.4});
  for(const[x,c,c2,d]of[[270,SAN,SAN2,-1],[1650,NGOC,NGOC2,1]]){const gan=clamp(1-hypot(qm[0]-x,qm[1]-540)/190);glow(x,540,230,c,.35+.5*gan);box(x-34,420,68,240,c2,20);box(x-34,412,68,232,c,20);for(let i=0;i<4;i++)dot(x,446+i*56,12,VANG);if(d<0)tayEn(x-8,392,.42,-PI/2-.3+.1*sin(s.t*12),{mo:.4+.4*sin(s.t*12)});else{box(x-70,330-14*gan,140,70,DONG2,14);box(x-70,322-14*gan,140,64,DONG,14);box(x-16,250-14*gan,32,80,'#6b2a4a',8)}}
  // bộ đếm
  const n=th>0?1000:floor(min(999,(s.t/max(.1,s.at('a thousand')))**1.6*940)+7);if(th>0)shock(960,540,s.hit('a thousand'),{r:520,c:VANG,dur:.7});at(960,540,0,1+.1*th);box(-256,-84,512,168,'#15061f',26);box(-248,-78,496,152,KEM,22);text(0,2,th>.3?'1,000+':enNum(n),th>.3?96:112,{c:SAN2,w:900});done();
  done();for(const[x,y,r]of[[-10,-10,.5],[1930,1090,PI+.5]])cayBui(x,y,.8,'#8a2f5c');vignette(.4,'#14041e')},
'len-can'(s){const e=s.on('an egg',.5,.3,outBack),a=s.on('a big apple',.55,.3,outBack),d=clamp((s.hit('every one of us')+.3)/1.9),kim=d*.62+.03*sin(s.t*7)*(1-d)+.25*0;const gn=s.on('together',.8,.5,inOut)*(1-s.on('an egg',.7,.45,inOut));camera(lerp(960+30*s.p,880,gn),lerp(560-10*s.p,520,gn),lerp(1.05-.03*s.p,1.62,gn));
  // bếp
  bg('#0f8b86','#24b39c');for(let i=0;i<17;i++)for(let j=0;j<7;j++)box(-20+i*122,-10+j*112,112,102,(i*3+j*5)%7===0?'#8af2d2':(i+j)%2?'#4fd0b6':'#5ad9bf',10);for(let i=0;i<17;i++)box(-20+i*122,-10,112,740,'#0b6f7010');
  box(1290,60,520,430,KEM,20);box(1312,82,476,386,vgrad(82,468,'#ffcf7d','#ff9e78'),12);clip(()=>g.rect(1312,82,476,386),()=>{sun(1660,200,52);hills(420,'#e0663f',{amp:22,seed:3,n:6,base:600})});box(1540,76,18,396,KEM);box(60,300,560,24,'#a8431c',8);for(let i=0;i<5;i++){const x=110+i*108;box(x-36,204-14*(i%2),72,98+14*(i%2),lay([SAN,VANG,'#7a6cf0',KEM,NGOC2],i),14);box(x-40,190-14*(i%2),80,20,MAN,6)}for(let i=0;i<3;i++){line(150+i*170,324,150+i*170,372,MAN,6);lay([()=>{ring(150,420,46,DONG2,20)},()=>{path('M296 372h50v120q-25 30-50 0z',SAN2)},()=>{oval(490,430,34,56,'#ffb03a')}],i)()}
  box(-200,800,2400,60,'#ffdba6');box(-200,850,2400,400,'#d98a55');for(let i=0;i<9;i++)curve(-100+i*260,900+18*(i%3),40+i*260,886+20*(i%2),200+i*260,910,'#b9683f',8);
  // cân
  softShadow(880,806,360,26,.4);path('M640 800L700 560H1060L1120 800Q1120 812 1106 812H654Q640 812 640 800Z',SAN2);path('M640 792L700 552H1060L1120 792Z',SAN);path('M700 552H1060L1072 600H688Z',SAN4);dot(880,686,112,MAN2);dot(880,680,106,KEM);for(let i=0;i<=10;i++){const q=-2.3+i*.46-PI/2;line(880+cos(q)*82,680+sin(q)*82,880+cos(q)*98,680+sin(q)*98,MAN2,i%5?5:10)}at(880,680,-2.3+kim*4.6);path('M-8 12L0-84L8 12Z',SAN2);done();dot(880,680,15,MAN2);
  const lun=10*d;box(852,480+lun,56,80,'#8a93b5');path(`M560 ${452+lun}H1200Q1170 ${506+lun} 1060 ${506+lun}H700Q590 ${506+lun} 560 ${452+lun}Z`,'#aeb8d8');box(546,440+lun,668,20,'#dfe6fb',10);
  // xu rơi thành đống
  const N=34;for(let i=0;i<N;i++){const r=i<13?0:i<23?1:i<30?2:3,n=[13,10,7,4][r],j=i-[0,13,23,30][r],tx=880+(j-(n-1)/2)*43,ty=424+lun-r*38,t0=i/N*1.7,q=s.hit('every one of us')+.35-t0;if(q<0)continue;const f=clamp(q/.42),y=lerp(-90,ty,f*f)-(q>.42?16*sin(clamp((q-.42)/.2)*PI):0);xn(tx+6*(rand(i)-.5),y,27,3,1,(rand(i+3)-.5)*.6+(1-f)*4,1,1)}
  if(s.t<.9)xu(880,300+lun+130-240*sin(clamp(s.t/.9)*PI)*0,.72,{look:[0,.8],pose:'sit',smile:.6,seed:3});else xu(880,424+lun-4*38+(-62),.6,{pose:'sit',look:e>0&&a<=0?[-.9,.3]:a>0?[.9,.2]:[0,-.6],smile:.7,open:d<1?.5:.1,lh:[-130,-20+20*sin(s.t*9)],rh:[130,-20-20*sin(s.t*9)],seed:3});
  // trứng và táo
  if(e>0){const x=lerp(100,400,e),hop=-70*abs(sin(clamp(s.hit('an egg')/.8)*TAU))*(s.hit('an egg')<.8?1:0);softShadow(x,806,84,14,.35);at(x,800+hop,.05*sin(s.t*3),1.12);path('M0-206C70-206 98-106 84-58C70-12 34 0 0 0C-34 0-70-12-84-58C-98-106-70-206 0-206Z','#e9b083');path('M-6-200C54-200 78-108 66-62C56-20 28-8-4-8C-36-8-66-20-76-60C-88-108-62-200-6-200Z','#ffd2a6');oval(-34,-140,16,32,'#ffeed8',.3);eyes(2,-104,14,{gap:2.6,look:[.8,-.2]});mouth(4,-70,28,{smile:.7});done()}
  if(a>0){const x=lerp(1900,1420,a);softShadow(x,806,150,20,.35);at(x,800,-.04*sin(s.t*2.6),1.36);path('M0-190C50-230 150-210 150-110C150-30 90 6 46 0C20-6-20-6-46 0C-90 6-150-30-150-110C-150-210-50-230 0-190Z','#a81f3c');path('M-6-182C44-222 134-204 134-112C134-40 84-6 40-12C18-16-22-16-48-12C-88-6-138-40-138-112C-138-204-50-222-6-182Z','#ef3b45');oval(-84,-150,20,36,'#ff9d92',.5);curve(0,-186,6,-230,34,-252,'#6b3f2c',12);path('M22-226C50-272 110-262 122-240C96-214 50-206 22-226Z',NGOC);eyes(0,-104,19,{gap:2.6,look:[-.7,-.3]});mouth(0,-60,38,{smile:.8,open:.2});done()}
  done();if(a>.6)tag(420,112,'50–250 g',{size:66,p:clamp((a-.6)*2.5),b:MAN,r:-.02});vignette(.2)},
'bap-benh'(s){const th=clamp((s.hit('you spend')+.7)/1.9),cb=s.on('body weight',.7,.45,inOut),nghi=lerp(.235,0,cb)+.02*sin(s.t*4)*cb*exp(-max(0,s.hit('body weight'))*1.5);camera(960+40*(1-s.p),lerp(500,540,s.p),lerp(1.12,1,smooth(s.p*1.4)));
  bg('#2f8fd0','#7fd3df','#ffe6b6');rays(1500,250,{a:.16,c:'#fff3c4'});sun(1500,250,96);clouds(7,{y0:90,y1:470,s:1.15});hills(840,'#5ac8a0',{amp:50,seed:7,n:7});hills(910,'#28a083',{amp:36,seed:12,n:8});for(let i=0;i<6;i++)tree(120+i*340,900+16*(i%2),.62,{c:lay(['#1f9b78','#f2784f','#2fb88a'],i),seed:i});hills(970,'#157a68',{amp:14,seed:21,n:9});
  // bập bênh
  const px=960,py=640,L=690,l=[px-cos(nghi)*L,py-sin(nghi)*-L*-1],Lx=px-cos(nghi)*L,Ly=py-sin(nghi)*L,Rx=px+cos(nghi)*L,Ry=py+sin(nghi)*L;
  path('M960 610L1100 992H820Z',SAN2);path('M960 610L1062 992H820Z',SAN);line(870,870,1056,870,SAN4,16);
  at(px,py,nghi);box(-760,-20,1520,44,DONG2,18);box(-760,-28,1520,38,DONG,18);for(let i=0;i<14;i++)line(-690+i*106,-24,-690+i*106,6,DONG2,5);done();dot(px,py,34,MAN);dot(px-4,py-5,17,VANG);
  // chậu xu bên trái (Lx,Ly)
  at(Lx+20,Ly-24,nghi);const N=66;for(let i=0;i<N;i++){const r=i<15?0:i<28?1:i<39?2:i<48?3:i<56?4:i<62?5:6,n=[15,13,11,9,8,6,4][r],j=i-[0,15,28,39,48,56,62][r],q=th*N*1.05-i;if(q<0)continue;xn(70+(j-(n-1)/2)*37,-28-r*35,25,3,1,(rand(i)-.5)*.7,1,1)}done();
  for(let i=0;i<54;i++){const q=(s.t*1.7+rand(i))%1;if(th<=0||cb>=.9)break;const x=Lx+90+(rand(i*3)-.5)*330;g.save();fade((1-cb)*1.2);xn(x,-60+q*(Ly-120),23,3,1,q*9+i,cos(q*12+i),1);g.restore()}
  // người ngồi bên phải
  const nhun=max(0,s.hit('body weight'))<.8&&cb>.5?-14*sin(max(0,s.hit('body weight'))*8):0;at(Rx-60,Ly*0+Ry-26+nhun,nghi);folk(2,0,-2,1.95,{pose:'sit',dir:-1,look:[.9,cb>.4?-.1:-.9],open:cb<.4?.6:.2,mood:cb<.5?.8:0,smile:.7,lh:[-40,-30],rh:[70,-20]});done();
  const tx=Lx+100,ty=Ly-24-(6*37+100)*clamp(th*1.1)-60;xu(tx,ty,.72,{pose:'sit',rot:nghi*.5,look:[.9,cb>.4?0:.5],smile:.9,open:th<1?.6:.2,lh:[-140,-60+20*sin(s.t*9)],rh:[140,-60-20*sin(s.t*9)],seed:8});
  done();grass(1096,'#0f6b5e',{n:70,h:130,w:22});grass(1110,'#0a4f55',{n:46,h:170,w:28,seed:4});if(cb>.2)shock(960,540,s.hit('body weight'),{r:700,c:KEM,dur:.6,w:20})},
'ket-rong'(s){const mo=smooth((s.t+.2)/1.5),w=s.hit('no savings'),d=s.on('why does your body',.9,.2,inOut);const gz=s.on('almost no savings',1.1,.35,inOut),k=lerp(lerp(1.0,1.06,s.p),1.5,gz);camera(lerp(960,1180,gz),lerp(540,720,gz),k,.012*sin(s.t));bg('#120722','#1d0b33');
  // lòng két: tường, kệ hội tụ về tâm cửa
  const R=lerp(236,330,smooth(s.p));for(let i=0;i<8;i++){const a=i/8*TAU+PI/8;const q=lerp(.3,1,mo);poly([[960+cos(a)*250,480+sin(a)*250],[960+cos(a+TAU/8)*250,480+sin(a+TAU/8)*250],[960+cos(a+TAU/8)*1500,480+sin(a+TAU/8)*1300],[960+cos(a)*1500,480+sin(a)*1300]],mix(i%2?'#2a1248':'#331757',i<3?'#8a3f5a':'#1a6a70',.42*q))}
  for(const c of[[440,.18],[700,.11],[1060,.07]])ring(960,480,c[0],alpha('#ffcf8f',c[1]),14);
  for(const dd of[-1,1])for(let j=0;j<4;j++){const y0=300+j*122,y1=60+j*330;poly([[960+dd*300,y0],[960+dd*300,y0+9],[960+dd*1080,y1+44],[960+dd*1080,y1]],'#5a2a66');poly([[960+dd*300,y0+9],[960+dd*300,y0+16],[960+dd*1080,y1+72],[960+dd*1080,y1+44]],'#321242');for(let q=0;q<5;q++){const u=.12+q*.19,X=960+dd*lerp(300,1080,u),Y=lerp(y0,y1,u),z=lerp(.35,1.25,u);path(`M${X-34*z} ${Y+2}a${34*z} ${13*z} 0 0 0 ${68*z} 0z`,'#20092e');line(X-36*z,Y+3*z,X+36*z,Y+3*z,'#8a5a9e',5*z)}}
  // ánh sáng tràn vào
  for(let i=0;i<3;i++)poly([[960-210*mo,480],[960+210*mo,480],[960+(620+i*140)*mo,1200],[960-(620+i*140)*mo,1200]],alpha('#ffd98f',.13));
  dot(960,480,246,MAN2);dot(960,480,232,'#7b5a8f');dot(960,480,216,'#4a2a62');clip(()=>g.arc(960,480,206,0,TAU),()=>{bg('#ffe9b0','#ffbf7a');glow(960,470,300,'#ffffff',.8);for(let i=0;i<5;i++)thap(790+i*88,600,66,110+50*(i%2),'#f0935e',i);
    // xu đứng ở cửa
    xu(960,506,.86,{lung:0,look:[0,.2],open:s.t<2?.35*abs(sin(s.t*8)):.1,mood:d>0?1:0,smile:.2,rh:s.t<2.1?[136,-30+16*sin(s.t*6)]:[100,90],seed:6,sh:1});
    // cánh cửa tròn đang mở
    const ox=lerp(0,470,mo);dot(960+ox,480,206,'#5d3a78');dot(960+ox-8,474,186,'#8661a6');ring(960+ox,480,120,'#c3a1dd',14);for(let i=0;i<5;i++){at(960+ox,480,i*TAU/5+mo*5);box(-11,-150,22,150,'#ffcf6a',10);dot(0,-150,22,'#ffb03a');done()}});ring(960,480,222,alpha('#ffe7b8',.75),9);for(let i=0;i<16;i++){const a=i/16*TAU;dot(960+cos(a)*239,480+sin(a)*239,7,VANG)}
  // sàn két, một đồng xu duy nhất, mạng nhện
  const lx=lerp(1900,1400,outCubic(d)),ly=420+30*sin(s.t*2);if(d>0){const G=(x,y)=>glow(x,y,520,'#ffe46a',.42*d);G(lx,ly+80)}
  const net=(x,y,r,f)=>{at(x,y,0,f,1);for(let i=0;i<6;i++){const a=i/5*PI/2;line(0,0,cos(a)*r,sin(a)*r,'#e8dcff77',3)}for(let j=1;j<6;j++){g.beginPath();for(let i=0;i<6;i++){const a=i/5*PI/2,q=r*j/6;i?g.quadraticCurveTo(cos(a-.157)*q*.9,sin(a-.157)*q*.9,cos(a)*q,sin(a)*q):g.moveTo(q,0)}pen('#e8dcff66',3)}done()};net(-10,-10,460,1);net(1930,-10,400,-1);
  const yt=lerp(-60,240,outBack(clamp(s.t/1.6)))+14*sin(s.t*2);line(1690,-20,1690,yt,'#e8dcff88',3);dot(1690,yt+24,26,'#1b0b2e');for(const e of[-1,1])for(let i=0;i<4;i++)curve(1690,yt+24,1690+e*(40+i*4),yt-6+i*14,1690+e*(56),yt+30+i*13,'#1b0b2e',5);eyes(1690,yt+26,8,{gap:2.3,look:[-.6,.6]});
  if(d>0){dom(lx,ly,1.12,{dir:-1,glow:1,look:[.4,.9],mood:.8,smile:-.2,open:w>0?.5:.1,lh:[-80,60],rh:[100,96]});}
  softShadow(1130,958,70,12,.6);xn(1130,914,44,3,1,.12+.03*sin(s.t*3));if(w>0){glow(1130,910,170,VANG,.5);for(let i=0;i<3;i++)spark(1064+i*66,820-26*(i%2),13*outBack(clamp(w*3-i*.4)),KEM,s.t)}
  for(let i=0;i<7;i++){const u=frac(rand(i)+s.t*.05);g.save();fade(.35*sin(u*PI));dot(300+i*210,1000-u*700,5,'#ffe9b0');g.restore()}
  done();vignette(.5,'#0a0318')},
'mot-phut'(s){const h=s.hit('hurry'),go=s.hit('starts now'),nh=clamp((go+.15)/1.35),zoom=smooth(nh),mm=s.on('gets spent',.7,.2,inOut);const k=lerp(lerp(1,1.12,mm),1.9,zoom*zoom),cx=lerp(960,1180,zoom),cy=lerp(540,690,zoom);camera(cx,cy,k,.05*zoom);
  bg('#0b2f56','#0c6a7e','#1aa79b');for(let i=0;i<30;i++){const x=W*rand(i),y=430*rand(i+4);g.save();fade(.45);dot(x+20*sin(T*.4+i),y,4+10*rand(i+7),i%3?'#8df0dc':SAN4);g.restore()}
  for(let i=0;i<5;i++){g.save();fade(.38);blob(180+i*420,150+70*(i%2),120+40*rand(i),lay(['#0e8a90','#d8576a','#0e7a8a'],i),{seed:i});done()}
  // tế bào như hành tinh phía dưới
  const X=1180,Y=1240,Rr=880;glow(X,Y,Rr*1.36,'#7ff0cf',.4);dot(X,Y,Rr+16,NGOC2);for(let i=0;i<150;i++){const a=-PI*1.02+i/149*PI*1.04,r=Rr+20+15*sin(i*2.3+T*2);line(X+cos(a)*(Rr-6),Y+sin(a)*(Rr-6),X+cos(a+.006*sin(T*2+i))*(r+24),Y+sin(a)*(r+24),i%2?'#5fe0c2':'#39c4a8',9);dot(X+cos(a)*(r+26),Y+sin(a)*(r+26),8,i%2?'#a9ffe5':SAN4)}
  dot(X,Y,Rr,vgrad(Y-Rr,Y-Rr*.2,'#48d7b8','#129a94','#0a5a6e'));clip(()=>g.arc(X,Y,Rr-14,0,TAU),()=>{for(let i=0;i<30;i++){const a=-PI*rand(i),q=Rr*(.35+.6*rand(i+3)),x=X+cos(a)*q,y=Y+sin(a)*q*.96;if(i%4===0){at(x,y,rand(i)*3);oval(4,6,82,38,SAN2);oval(0,0,82,38,SAN);for(let j=0;j<5;j++)curve(-54+j*26,-24,-42+j*26,0,-56+j*26,22,SAN4,7);done()}else{dot(x,y,12+20*rand(i+5),i%3?'#8af2d255':'#ffd04d99')}}glow(1390,760,300,'#ffb27c',.5);dot(1500,860,190,'#c4457a');dot(1484,842,174,'#e0608c');dot(1450,810,90,'#f58aa6')});
  // miệng cổng trên tế bào
  oval(1180,Y-Rr+4,130,34,MAN2);oval(1180,Y-Rr+1,110,25,VANG);glow(1180,Y-Rr,240,VANG,.6);
  // vách đá + ván nhảy
  path('M-200 700C40 640 220 690 470 668C560 662 590 700 560 740C520 800 470 940 480 1300H-200Z',SAN3);path('M-200 690C40 630 220 680 470 658C540 654 570 680 556 706C400 730 120 720-200 780Z',SAN);for(let i=0;i<6;i++)dot(-40+i*92,720+12*(i%2),15,SAN4);box(330,640,440,26,DONG2,10);box(330,632,440,24,DONG,10);
  // xu nhìn từ sau vai rồi quay lại
  const quay_=h>-.3&&go<-.6?1:0,jx=lerp(560,1180,inOut(nh)),jy=nh>0?lerp(462,330,nh)-210*sin(nh*PI)*(1-nh*.35):462;
  if(nh<1){const z=nh>0?lerp(1,.16,nh):1;xu(jx,nh>0?jy:462-(go>-.55&&go<-.15?-14:0),z,{lung:!quay_&&s.t>1.0&&nh<=0?1:0,look:quay_?[-.2,.5]:[.8,.6],pose:nh>0?'fall':s.t<.8?'run':'stand',open:nh>0?.9:.35*abs(sin(s.t*8)),mood:.4,smile:.7,rh:nh>0?undefined:mm>.4?[132,-60]:[120,-8],seed:4,rot:nh*TAU*1})}
  // đồng hồ bấm
  if(nh<=0){const wx=lerp(712,1080,mm),wy=lerp(424,330,mm),wz=lerp(.6,1.9,mm);at(wx,wy,.05*sin(s.t*8),wz);box(-15,-124,30,30,DONG2,6);dot(0,0,100,MAN2);dot(0,-3,96,DONG);dot(0,-3,80,KEM);const p=frac(max(0,s.t-s.at('hurry'))/2.6);g.beginPath();g.moveTo(0,-3);g.arc(0,-3,72,-PI/2,-PI/2+TAU*(1-p));g.closePath();fill(p>.7?SAN:NGOC);dot(0,-3,42,KEM);for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*66,-3+sin(a)*66,cos(a)*76,-3+sin(a)*76,MAN2,5)}at(0,-3,p*TAU);path('M-6 8L0-64L6 8Z',MAN2);done();dot(0,-3,9,MAN2);done()}
  done();if(nh>0)speedLines({n:26,a:.3*sin(nh*PI),ang:PI/2-.2,sp:3});cayBui(1960,1100,.9,'#0b4f63');vignette(.35,'#062033')},
});

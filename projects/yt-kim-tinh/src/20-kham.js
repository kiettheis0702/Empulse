// ===== B. Khám: họ Venera, ra đa, cái mùi =====
KZ.enter({'que-tham':{type:'iris',x:960,y:420,len:.7},'thi-tham':{type:'wipe',dir:'down',len:.5},'nap-che':{type:'push',dir:'left',len:.5},'chup-ra-da':{type:'wipe',dir:'up',len:.6},'dung-nham-moi':{type:'zoom',x:1180,y:520,len:.6},'dau-hoi':{type:'push',dir:'left',len:.5}});
KZ.film({
'que-tham'(s){const x=s.on('The Soviet Union',.8,.25,inOut),h=s.on('hard to kill',.6,.1);
  if(x<1){const u=seg(s.t,-.2,3.6,inOut),[sx,sy]=shake(5*u);camera(960+sx,540+sy,1.04+.1*u,.04*sin(s.t*.8));
    // vẽ từ xa tới gần: trời sáng ở cuống họng, rồi từng vòng mây
    bg('#fff6d8');glow(960,430,620,'#ffffff',.9);const V=[[250,'#ffe9a0'],[345,'#ffcf5a'],[470,'#f0a338'],[640,'#cf7428'],[850,'#96401f'],[1120,'#4f1a1f']];V.forEach(([r,c],j)=>{const X=960+16*sin(s.t*.7+j)*(j*.4),Y=430+j*20,m=15;g.beginPath();g.rect(-W,-H,3*W,3*H);for(let q=1;q>=0;q--){g.beginPath();g.rect(-W,-H,3*W,3*H);const p=[];for(let i=0;i<m*6;i++){const a=-i/(m*6)*TAU,b=abs(sin(a*m/2+j*1.3+s.t*.12)),z=r*(1+(q?-.035:0)-.16*b);p.push([X+cos(a)*z,Y+sin(a)*z*.86])}poly2(p);fill(q?lite(c,.35):c)}
      if(j===2){at(960+20*sin(s.t),lerp(-420,300,u),.05*sin(s.t*2),.5+.25*u);line(0,-1500,0,-330,'#d5e2d8',26);line(-6,-1500,-6,-330,'#ffffff',9);done();venera(960+20*sin(s.t),lerp(-420,330,u),lerp(.5,1.02,u),{bay:1,rot:.05*sin(s.t*2),look:[.2*sin(s.t*2),.7],nong:.35*h})}});
    for(let i=0;i<4;i++){const k=frac(s.t*.5+i/4);giotMoHoi(300+i*440,lerp(-80,1150,k),1.2,'#ffe98a')}done()}
  if(x>0){g.save();g.beginPath();g.rect(0,H*(1-x),W,H*x);g.clip();const c=s.on('called Venera',.6,.1);troiVu({seed:33,dx:-s.t*90});kim(1700,980,640,{look:[-1,-.6],mat:'to',ho:.6,ph:s.t*.02});
    // cả họ bay thành đội hình, tàu đầu đàn sát ống kính
    for(let i=5;i>=0;i--){const z=[1.18,.78,.6,.46,.36,.28][i],X=[620,1010,330,1230,140,860][i]+14*sin(s.t*1.3+i)+(1-outCubic(x))*-600*(i+1)*.3,Y=[640,330,300,560,560,150][i]+12*cos(s.t*1.1+i*2);for(let q=1;q<4;q++){g.save();fade(.3/q);line(X-120*z,Y,X-(260+130*q)*z,Y+30*q*z-30*z,'#8fe6f0',34*z/q);g.restore()}if(i%2&&i>2)trung(X,Y,z*1.1,{look:[.8,.2],rot:.1,mood:0});else venera(X,Y,z,{bay:1,rot:.09+.03*sin(s.t*2+i),look:[.8,.25]})}
    if(c>0)tag(330,950,'VENERA',{p:c,size:96,b:K.doD,r:-.03});g.restore()}vignette(.3,'#2a0814')},
'ba-que-dau'(s){const D=1500,k=seg(s.t,.1,s.at('until the air')+.4,inOut),cy=540+D*k,c=s.hit('crushed them');camera(960,cy,1);
  g.fillStyle=vgrad(0,D+1080,'#ffe9a0','#ffc04a','#ee7f2c','#b03a20','#5a141c');g.fillRect(-W,-H,3*W,D+3*H);for(let j=0;j<6;j++)hangMay(170+j*120,mix('#fff3c8','#ee9a34',j/6),{r:100,n:11,seed:j*3+2,dx:s.t*50*(j%2?1:-1),base:170+j*120+150});
  for(let j=0;j<12;j++){g.save();fade(.18);box(((j*510+s.t*70)%2700)-600,1000+j*140,800,38,'#ffc07a',19);g.restore()}
  // ba quả treo dù, sâu dần, bẹp lần lượt
  [[400,-190,1.02,0,-170],[960,130,1.2,.28,60],[1540,430,1.36,.56,270]].forEach(([X,off,z,d,cuoi],i)=>{const b=outBack(clamp((c+.15-d)/.32)),Y=cy+lerp(off,cuoi,k)+14*sin(s.t*1.7+i*2)+(c>d?(c-d)*60:0),sw=.09*sin(s.t*1.6+i*2);trung(X+20*sin(s.t+i),Y,z*1.15,{rot:sw+(b>.5?.3*(b-.5):0),bep:clamp(b),du:1,look:[.3*sin(s.t*2+i),.7],nong:.3+.2*i});
    if(b<.4){songRa(X+20,Y-160*z,s.t*.9+i*.3,{n:3,r:230,a0:-2.4,a1:-.75,c:'#fffbe0',w:12})}
    if(b>.02&&b<1){for(const q of[-1,1])for(let e=0;e<3;e++)line(X+q*(150+e*40),Y-60+e*50,X+q*(110+e*40),Y-50+e*44,'#fff0b8',10)}burst(X,Y,c-d,{n:16,r:300,c:['#fff0b8','#ffb04a','#c9d6d2'],size:12})});
  // số họ gọi về, biến mất khi im tiếng
  const S0=[['33°',s.on('calling out',.4,.05)],['150°',s.on('calling out',.4,-.35)],['262°',s.on('calling out',.4,-.75)]];S0.forEach(([w,p],i)=>{const d=[0,.28,.56][i],q=p*(1-clamp((c+.1-d)*5)),X=[400,960,1540][i]+[215,-245,-275][i],Y=cy+lerp([-190,130,430][i],[-170,60,270][i],k)-40;if(q>0)tag(X,Y,w,{p:q,size:62,b:K.xanhD})});
  done();const m=['#fff0c0','#c2501f'];for(let i=0;i<2;i++){const y=1500-frac(k*1.1+i*.5)*2200;cloud(i?1960:-60,y,1.7,mix(m[0],m[1],k))}vignette(.32,'#2a0814')},
'thi-tham'(s){const h=s.hit('hit the ground'),w=s.on('Weeks later',.6,.25,inOut),q=s.on('It had been',.9,.2,inOut),HG=s.at('hit the ground');
  if(w<1||q>0){const xa=q>0;const P0=pha(DAT.dem,DAT.ngay,.28);g.save();if(xa){fade(q);khungDay()}
    const [sx,sy]=shake(h>0&&h<.6?34*(1-h/.6):0);camera(xa?lerp(960,1010,q):960+sx,xa?lerp(560,640,s.p):540+sy,xa?lerp(1.05,1.5,s.p*q):1);matDat(P0,{y:560,seed:22,sang:.7});
    const f=clamp((s.t+.25)/(HG+.25)),Y=h<0&&!xa?lerp(40,820,f*f):826,im=xa?1:clamp(h*1.4-.3);
    if(!xa&&h<0){// dù rách bay lại phía sau
      at(980-160*f,Y-430,-.3+.2*sin(s.t*8));path('M-190 40Q-160-130 0-134Q150-120 200 30Q140-10 96 40L60-20L20 44Q-40 6-96 46Q-150 10-190 40Z','#f4f0e0');path('M0-134Q60-60 60-20L20 44Q-40 6-96 46Q-60-60 0-134Z',K.do);done();for(const d of[-1,.2,1])curve(1000,Y-90,980-80*f+d*60,Y-260,980-160*f+d*150,Y-400,'#f6ead0',5);speedLines({n:14,ang:-PI/2,a:.3,c:'#ffd9a0',len:360})}
    if(!xa)puff(1000,870,h,{n:14,r:420,c:'#d9743c',dur:1.8,rise:90});if(!xa)burst(1000,860,h,{n:24,r:520,c:['#3b1520','#8a2f22','#ffb04a'],size:22,grav:260});softShadow(1010,912,190,30,h>0||xa?.5:0);
    trung(1000,Y,1.42,{rot:h>0||xa?1.15*outBack(clamp(h/.35+(xa?1:0))):.1,look:xa?[-.6,-.3]:[0,.9],shut:h>0&&!xa?1:xa?.25+.15*sin(s.t*2):0,mood:.7,nong:.35});
    if(xa){for(let i=0;i<5;i++){const e=frac(s.t*.45+i/5);g.save();fade(.85*sin(e*PI));ring(1160,790,30+520*e,'#8fe6f0',7*(1-e)+2,-1.25,.1);g.restore()}tag(1390,470,'23 min',{p:s.on('twenty three',.5,.1),size:88,b:K.xanhD})}
    else if(im>0)dim(.38*im,'#12060f');daGan(P0,{seed:6,y:1040});done();g.restore()}
  if(w>0&&q<1){g.save();g.beginPath();g.rect(0,0,W*w,H);g.clip();const e=s.hit('Weeks later'),nghe=s.on('checked the tapes',1.2,-.2);bg('#123f3a','#0d5a52','#0a2f33');
    // phòng nghe băng: máy băng cối cỡ lớn, cửa sổ tuyết
    for(let i=0;i<6;i++)box(i*330,0,318,700,i%2?'#14544c':'#114a44');box(1330,70,460,400,'#083230',14);box(1352,92,416,356,'#1d3f6a',8);for(let i=0;i<26;i++){const y=frac(rand(i)+s.t*.12)*356;dot(1352+rand(i*3)*416,92+y,4+4*rand(i*5),'#ffffff')}box(1552,92,14,356,'#083230');box(-20,820,1960,300,'#6a3f22');box(-20,820,1960,26,'#a8703c');
    box(150,150,1080,690,'#c3b48f',34);box(150,150,1080,690,'#00000018',34);box(180,180,1020,630,'#e6d9b4',24);
    for(const[X,rr,v]of[[440,220,1],[940,170,1.35]]){dot(X+8,410+10,232,'#0003');dot(X,410,228,'#4a3a2a');dot(X,410,rr,'#6b3a22');for(let i=0;i<5;i++)ring(X,410,rr-14-i*13,'#58301d',3);at(X,410,s.t*2.6*v);for(let i=0;i<3;i++){at(0,0,i/3*TAU);path('M-34-40Q0-190 34-40Z','#e6d9b4');done()}dot(0,0,54,'#f7fbf6');dot(0,0,18,'#4a3a2a');done()}
    curve(560,600,690,740,820,560,'#6b3a22',11);box(620,610,140,92,'#4a3a2a',10);
    // màn sóng: nhiễu tan, còn nhịp thở nhỏ
    box(210,700,960,96,'#0a2f33',12);g.beginPath();for(let x=0;x<=930;x+=6){const ph=x/930*9-s.t*2.2,pu=exp(-(((frac(ph/3)-.5)*9)**2)),n=(rand(floor(x/6)+floor(s.t*24)*13)-.5)*70*(1-nghe*.93),y=748+n+pu*28*sin(ph*18)*nghe;x?g.lineTo(225+x,y):g.moveTo(225,y)}pen(mix('#5a8f86','#8ff0d0',nghe),5);
    const u=outBack(clamp(e*1.5));dom(1470,lerp(1200,690,u),1.7,{dir:-1,look:[.7,nghe>.5?.4:-.1],shut:nghe>.5?0:undefined,open:nghe>.7?.5:0,mood:nghe>.7?.5:0,glow:.5+.5*nghe,rh:[88,-46],lh:[-88,-46],fly:.3,hat:()=>{g.beginPath();g.arc(0,-56,92,-PI*.98,-PI*.02);pen('#1b2f3a',15);for(const d of[-1,1]){box(d*88-20,-84,40,70,K.do,16);box(d*88-(d<0?20:2),-84,22,70,K.doD,12)}}});curve(1330,770,1250,900,1160,800,'#1b2f3a',9);g.restore()}
  vignette(.3,'#12060f')},
'buc-anh'(s){const r=s.on('Flat',1.2,.35,inOut),q=clamp((s.t+1.1)/(s.at('Flat')+.5));
  const anh=()=>{// chính bức ảnh: máy sát đất, trời thấp như nắp
    const P0=DAT.ngay;bg('#ffd98a','#f2a040','#d5762c');nuiKhien(1500,470,1100,90,'#c2602a');hills(474,'#a84c24',{amp:10,seed:7});phienDa(488,P0,{seed:41,rows:6,far:46,k:1.5});for(let i=0;i<26;i++){const y=560+430*rand(i)**.7,z=(y-440)/600;at(rand(i*3)*1920,y,.2*(rand(i*5)-.5),z);poly([[-90,10],[-60,-46],[40,-58],[104,-10],[70,26],[-40,30]],'#5d2a22');poly([[-90,10],[-60,-46],[40,-58],[14,-14]],'#b8653a');done()}};
  const den=()=>{anh();g.save();g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,W,H);g.restore()};
  if(r<1){bg('#0a2f40','#0f5f68','#0a2f40');for(let i=0;i<20;i++)box(i*100,0,3,H,'#ffffff0c');for(let i=0;i<11;i++)box(0,i*100,W,3,'#ffffff0c');const [sx,sy]=shake(2);
    // tấm toàn cảnh in ra từng dải dọc trên trống máy
    const w=1660,h=640,X=130,Y=200;camera(960+sx+lerp(-150,150,q)*(1-r),540+sy,lerp(1.18,1.05,q)*(1+.5*r));box(X-60,Y-70,w+120,h+150,'#083746',26);box(X-60,Y-70,w+120,34,K.thepD,17);box(X-60,Y+h+44,w+120,34,K.thepD,17);box(X-16,Y-16,w+32,h+32,'#f7fbf6',8);box(X,Y,w,h,'#d5e2d8');
    const c=floor(q*50)/50;g.save();g.beginPath();g.rect(X,Y,w*clamp(c),h);g.clip();g.translate(X,Y);g.scale(w/W,h/H*1.45);g.translate(0,-250);den();g.restore();for(let i=0;i<50*c;i+=1){g.save();fade(.10*rand(i));box(X+i*w/50,Y,w/50,h,i%2?'#000':'#fff');g.restore()}
    if(q<1){const px=X+w*q;box(px-9,Y-54,18,h+108,'#8ff0d0',9);glow(px,Y+h/2,260,'#8ff0d0',.5);box(px-46,Y-86,92,50,K.do,12);box(px-46,Y+h+36,92,50,K.do,12)}
    gang(1640,1010,1.25,-.25,{kieu:'nem'});done()}
  if(r>0){g.save();const z=lerp(.62,1.04,r)+.05*max(0,s.p-.6);g.beginPath();g.rect(lerp(130,0,r),lerp(200,0,r),lerp(1660,W,r),lerp(640,H,r));g.clip();camera(960,560-20*s.p,max(1,z));anh();const m=s.on('under a sky',1.3,.2,inOut);
    // bầu trời hạ xuống như nắp đậy
    if(m>0){for(let i=0;i<4;i++)hangMay(lerp(-260,250-i*78,m),['#c9702a','#e0893a','#f0a850','#ffc772'][i],{r:110,n:10,seed:60+i,dx:s.t*26*(i+1),up:-1,base:H+900})}
    // đế răng cưa của tàu ở mép dưới
    for(let i=0;i<15;i++){const a=lerp(-.62,.62,i/14),X=960+sin(a)*1500,Y=2280-cos(a)*1290;at(X,Y,a);poly([[-54,40],[-30,-62],[30,-62],[54,40]],'#7d9492');poly([[-54,40],[-30,-62],[-4,-62],[-16,40]],'#d5e2d8');done()}g.beginPath();g.arc(960,2280,1262,0,TAU);fill('#93a8a4');g.beginPath();g.arc(960,2284,1232,0,TAU);fill('#5d7472');done();g.restore()}
  vignette(.26,'#2a0814')},
'nap-che'(s){const t2=s.on('Two of them',.7,.15,inOut),k=s.hit('inside of a lid'),r=s.hit('refused');
  if(t2<1){const P0=pha(DAT.ngay,DAT.dem,.35);camera(lerp(900,1020,s.p*1.6),540,1.06);matDat(P0,{y:520,seed:31});
    [[210,650,.62],[640,700,.82],[1130,760,1.02],[1730,820,1.3]].forEach(([X,Y,z],i)=>{const j=r>-.3?6*sin(s.t*40+i)*(1-clamp(r)):0,g2=.05*sin(s.t*30+i*2)*(r>-.3?1-clamp(r-.3):0);venera(X+j,Y,z,{rot:g2,nap:1,nong:.15});if(r>-.2&&r<.9){for(let e=0;e<3;e++){const a=-1.1+e*.5;line(X+cos(a)*80*z,Y+sin(a)*80*z,X+cos(a)*125*z,Y+sin(a)*125*z,'#fff0b8',9*z)}}});daGan(P0,{seed:2,y:1060});done()}
  if(t2>0){// trong lòng ống kính: chỉ thấy mặt trong cái nắp
    g.save();const rr=1300*t2;g.beginPath();g.arc(1130,770,rr,0,TAU);g.clip();camera(960,540+8*sin(s.t*1.3),1.02+.02*sin(s.t),.015*sin(s.t*.7));bg('#03090c');for(let i=0;i<5;i++)dot(960,540,780-i*52,['#0b1a20','#12272f','#0b1a20','#183540','#0a171c'][i]);for(let i=0;i<40;i++){at(960,540,i/40*TAU);box(562,-5,34,10,'#2a4a54',5);done()}
    dot(960,540,520,'#5d3418');dot(960,540,505,'#7a4420');for(let i=0;i<6;i++)ring(960,540,470-i*62,i%2?'#6b3a1c':'#8a5028',10);for(let i=0;i<60;i++){const a=rand(i)*TAU,d=480*sqrt(rand(i*3));curve(960+cos(a)*d,540+sin(a)*d,960+cos(a+.1)*d,540+sin(a+.1)*d,960+cos(a+.2)*d,540+sin(a+.2)*d,'#93582c',3)}
    for(const[u,v]of[[-300,-180],[300,-180],[0,350]]){dot(960+u+5,540+v+7,46,'#3b1f0e');dot(960+u,540+v,44,'#c9d6d2');at(960+u,540+v,.6+u*.01);box(-34,-7,68,14,'#5d7472',5);done()}
    dot(966,550,86,'#3b1f0e');dot(960,540,82,'#a8683a');dot(960,540,54,'#7a4420');
    // khe sáng mảnh quanh nắp: thế giới bên ngoài ở ngay đó
    g.save();g.translate(960,540);g.rotate(s.t*.12);ring(0,0,513,'#ff9a3a',6,0,1.2+.3*sin(s.t*2));ring(0,0,513,'#ffd98a',6,2.5,3.2);ring(0,0,513,'#ff9a3a',6,4.2,4.9);g.restore();for(let i=0;i<3;i++){const a=.6+i*2.2+s.t*.12;glow(960+cos(a)*513,540+sin(a)*513,120,'#ff9a3a',.5)}
    // mắt tàu phản trong kính, chớp một cái
    g.save();fade(.62);for(const d of[-1,1]){}eyes(960,540,150,{gap:3.4,look:[.5*sin(s.t*1.4),k>.2?.9:-.2],shut:k>.35&&k<.6?1:0,mood:.7,c:'#d9f4f4',iris:'#0b1a20',bc:'#d9f4f4',lid:.12,lidc:'#4a2a18'});g.restore();
    // bóng kính cong
    g.save();fade(.16);path('M330 260Q520 40 860 30Q560 160 440 420Z','#ffffff');g.restore();done();g.restore()}vignette(.36,'#03090c')},
'an-nham'(s){const p=s.hit('popped off'),v=s.on('reached out',1.5,.1,inOut),h=s.hit('on the cap'),P0=DAT.ngay;
  const z=lerp(1.0,1.38,s.on('It came down',.9,.3,inOut)),[sx,sy]=shake(h>0&&h<.35?12*(1-h/.35):0);camera(lerp(960,1010,(z-1)/.38)+sx,lerp(540,660,(z-1)/.38)+sy,z);matDat(P0,{y:500,seed:52});
  const X=560,Y=590,bay=clamp((p+.05)/.95),NX=1330,NY=884;
  venera(X,Y,1.42,{nap:p<-.05?1:0,look:h>0?[.7,.95]:v>.2?[.95,.5]:p>-.05?[.95,-.2+.9*bay]:[0,0],nham:h>.5?.25:0,nong:.12});
  // nắp bung, nảy, lăn rồi nằm ngửa
  if(p>=-.05){const q=bay,x=lerp(X+3,NX,q),y=q<.6?lerp(Y+14,NY,q/.6)-430*sin(q/.6*PI):NY-90*abs(sin((q-.6)/.4*PI)),tr=h>0?6*max(0,1-h*4):0;softShadow(x,NY+14,84,14,.45*q);napRoi(x,y+tr,1.42,q<1?q*9:.1,smooth(q))}
  // cánh tay lò xo: gốc ở vành đế, đầu gõ
  if(v>0){const treo=1-inCubic(clamp((h+.22)/.22)),a0=[X+262,Y+190],tx=lerp(a0[0]+60,NX,outBack(v)),ty=lerp(a0[1]-120,NY-32-190*treo-(h>0?26*exp(-h*6)*abs(sin(h*22)):0),v);const e=limb(a0[0],a0[1],tx,ty,330,380,-1,'#5d7472',46);limb(a0[0],a0[1],tx,ty,330,380,-1,'#c9d6d2',26);dot(a0[0],a0[1],34,K.do);dot(a0[0],a0[1],14,'#fff');at(e[0],e[1],0);for(let i=0;i<5;i++)line(-20,-52+i*14,20,-46+i*14,K.dong,8);path('M-30 6H30L16 40H-16Z',K.do);box(-34,-64,68,16,K.thepD,6);done()}
  if(h>0&&h<.5)for(let i=0;i<7;i++){const a=-PI+i*PI/6,d=90+190*outCubic(h/.5);g.save();fade(1-h*2);line(NX+cos(a)*d*.7,NY-20+sin(a)*d*.6,NX+cos(a)*d,NY-20+sin(a)*d*.85,'#fff6d8',12);g.restore()}
  daGan(P0,{seed:9,y:1070});done();vignette(.24,'#2a0814')},
'ky-luc'(s){const w=s.on('it worked for',1.0,.2,inOut),x=s.on('before the heat',1.6,.3,inOut),b=s.on('Built to last',.5,.1),P0=pha(DAT.ngay,DAT.dem,.25+.6*w);
  camera(960,560-20*s.p,1.03+.05*s.p,-.035);matDat(P0,{y:860,seed:61,sang:.4+.4*w,sx:1560,sy:300});reoNong(6,'#ffb06a',.1+.12*w);
  // máy sát đất nhìn ngước: tàu sừng sững, vỏ cắt mở thấy lõi lạnh teo dần
  const X=640,Y=520,z=2.25,lanh=clamp(1-.62*w-.38*x);venera(X,Y,z,{mat:0,nong:.35+.65*max(w*.7,x)});const R=92*z;
  clip(()=>g.arc(X-6,Y+22,R,0,TAU),()=>{dot(X-6,Y+22,R,mix('#c2401f','#ff7a2a',.5+.5*sin(s.t*5)));for(let i=0;i<4;i++)ring(X-6,Y+22,R-14-i*20,['#8a2f22','#d9743c','#f2b230','#8a2f22'][i],13);const r=lerp(0,R*.74,lanh);glow(X-6,Y+22,r*1.5,'#8fe6f0',.8);dot(X-6,Y+22,r,'#17a8c4');dot(X-12,Y+14,r*.9,'#5fd6e4');for(let i=0;i<6;i++){const a=i/6*TAU+.3;line(X-6+cos(a)*r*.3,Y+22+sin(a)*r*.3,X-6+cos(a)*r*.86,Y+22+sin(a)*r*.86,'#dffafa',6)}
    for(let i=0;i<16;i++){const a=rand(i)*TAU+s.t*.3,q=frac(s.t*.6+rand(i*3)),d=lerp(R,r,q);dot(X-6+cos(a)*d,Y+22+sin(a)*d,9*(1-q*.5),'#fff0a0')}});ring(X-6,Y+22,R,'#5d7472',16);
  eyes(X-6,Y+10,lerp(30,40,lanh),{gap:2.6,look:[.6,-.2],mood:.5+x*.4,shut:x>.72?1:0,lid:.2+.5*x,lidc:'#0d7391',bc:'#0a3345'});mouth(X-6,Y+72,46,{smile:x>.3?-.2:.4,c:'#0a3345'});
  // đồng hồ phút: vạch 32 phút dự kiến, kim chạy tới 127
  const cx=1450,cy=430,r=250,m=lerp(32*b,127,w);dot(cx+10,cy+14,r+34,'#0005');dot(cx,cy,r+34,K.mo);dot(cx,cy,r+6,'#0a2f40');const A=v=>-PI/2+v/140*TAU;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,r-14,A(0),A(max(.1,m)));g.closePath();fill(K.nghe);g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,r-14,A(0),A(min(32,max(.1,m))));g.closePath();fill(K.xanh);for(let i=0;i<28;i++){const a=A(i*5);line(cx+cos(a)*(r-4),cy+sin(a)*(r-4),cx+cos(a)*(r-(i%2?22:40)),cy+sin(a)*(r-(i%2?22:40)),'#f7fbf6',i%2?4:7)}dot(cx,cy,136,'#f7fbf6');text(cx,cy-26,String(round(m)),104,{c:'#0a2f40',w:900});text(cx,cy+72,'min',46,{c:'#0d7391',w:700});const a=A(m);line(cx+cos(a)*140,cy+sin(a)*140,cx+cos(a)*(r+20),cy+sin(a)*(r+20),K.do,14);
  if(x>.6)smoke(X-6,Y-170*z*.6,{n:8,h:360,w:44,c:'#3b1520',sp:.3});daGan(P0,{seed:14,y:1110});done();vignette(.3,'#2a0814')},
'chup-ra-da'(s){const q=s.on('used radar',.8,.2,inOut),m=s.on('and mapped',1.8,.2,inOut),k=clamp((s.t-s.at('used radar'))/(s.d-s.at('used radar')));
  camera(960+30*sin(s.t*.4),540,1.04-.03*s.p);bg('#04131f','#0a2f40','#17525a');stars({seed:71,dx:-s.t*40});const X=930,Y=1500,R=1130;
  // hành tinh cỡ lớn bên dưới, dải ra đa bóc lớp mây
  glow(X,Y,R*1.25,'#f2b230',.6);kim(X,Y,R,{face:0,ph:s.t*.02,quang:0});const w=lerp(0,2.4,k)*q;clip(()=>{g.moveTo(X,Y);g.arc(X,Y,R*.997,-PI/2-w*.5-.08*0,-PI/2+w*.5);g.closePath()},()=>{dot(X,Y,R,'#0a3a34');g.save();g.translate(X,Y);g.rotate(-s.t*.02);for(let i=0;i<64;i++){const a=-PI/2+(rand(i)-.5)*2.6,d=R*(.62+.36*rand(i*3)),z=18+70*rand(i*5);blob(cos(a)*d,sin(a)*d,z,i%3?'#17695a':'#2fae86',{seed:i,t:0,sy:.5});if(i%4===0){ring(cos(a)*d,sin(a)*d*1,z*.6,'#8ff0d0',5);dot(cos(a)*d,sin(a)*d,z*.2,'#d9fff0')}}for(let i=0;i<14;i++){const a=-PI/2+(i-7)*.17;curve(cos(a)*R*.6,sin(a)*R*.6,cos(a+.05)*R*.8,sin(a+.09)*R*.8,cos(a-.03)*R,sin(a-.03)*R,'#5fd6a8',5)}g.restore();for(let i=0;i<16;i++)ring(X,Y,R*(.6+i*.027),'#8ff0d022',4)});
  g.save();fade(q);const mx=1430,my=300;for(const d of[-1,1]){const a=-PI/2+d*w*.5;line(X+cos(a)*R*.6,Y+sin(a)*R*.6,X+cos(a)*R,Y+sin(a)*R,'#8ff0d0',12)}poly([[mx-90,my+60],[X+cos(-PI/2-w*.5)*R*.995,Y+sin(-PI/2-w*.5)*R*.995],[X+cos(-PI/2+w*.5)*R*.995,Y+sin(-PI/2+w*.5)*R*.995],[mx-50,my+70]],alpha('#8ff0d0',.2));for(let i=0;i<5;i++){const u=frac(s.t*1.1+i/5),px=lerp(mx-70,X,u),py=lerp(my+60,Y-R,u);g.save();fade(sin(u*PI)*.9);line(px-w*300*u,py+30*u,px+w*300*u,py+30*u,'#d9fff0',9);g.restore()}g.restore();
  magellan(mx+20*sin(s.t*.8),my+10*sin(s.t*1.3),1.35,2.65+.03*sin(s.t));
  // bác sĩ thôi sờ, giơ hai tay lùi lại
  const e=1-s.on('The Magellan',.8,.2,inOut);if(e>0){khoang(0,lerp(-300,330,e),440,1.4,{look:[.5,.8],lh:[-150,-90],rh:[150,-90],mood:.4,open:.4});khoang(1,lerp(-500,800,e),270,.95,{look:[.3,1],lh:[-150,-90],rh:[150,-90],mood:.5})}
  if(m>0)tag(400,280,'98%',{p:m*2,size:130,b:'#17695a'});done();vignette(.3,'#020c14')},
'mieng-nui'(s){const k=s.on('Then two',1.0,.3,inOut),d=s.on('had doubled',1.1,.15,inOut),h=s.hit('had doubled');
  // hộp đèn nhìn thẳng từ trên xuống
  bg('#0a2622');camera(lerp(960,1130,d),lerp(540,520,d),lerp(1,1.55,d)*(1+.03*sin(s.t*.5)));box(-300,-200,2600,1500,'#10352f');for(let i=0;i<12;i++)for(let j=0;j<7;j++)dot(60+i*170,60+j*170,5,'#1d564c');
  const phim=(x,y,r,to,ten)=>{at(x,y,r);box(-330,-330,684,684,'#00000055',16);box(-342,-342,684,684,'#0b1f1d',14);box(-300,-300,600,600,'#cfeee0',6);clip(()=>g.rect(-300,-300,600,600),()=>{for(let i=0;i<60;i++){const u=(rand(i+1)-.5)*640,v=(rand(i*3+1)-.5)*640;blob(u,v,26+70*rand(i*7),['#8fc4ae','#b5dcc8','#6fa892','#e2f7ec'][i%4],{seed:i,t:0,n:9})}for(let i=0;i<10;i++){const a=i/10*TAU;curve(cos(a)*70,sin(a)*70,cos(a+.2)*190,sin(a+.2)*190,cos(a)*420,sin(a)*420,'#4d8672',7)}
      ring(0,0,to?128:92,'#e9fff4',to?16:20);if(to){blob(14,6,130,'#2c5a4c',{seed:4,t:0,amp:.2,n:9});blob(14,6,112,'#123a31',{seed:4,t:0,amp:.2,n:9})}else{dot(0,0,84,'#2c5a4c');dot(0,0,70,'#123a31')}});for(let i=0;i<9;i++)for(const q of[-1,1])box(-322+i*74,q*321-9,26,18,'#cfeee0',4);done()};
  const nho=k;phim(lerp(600,560,nho),540,-.05,0);phim(lerp(1690,1300,nho),lerp(440,530,nho),lerp(.3,.04,nho),1);
  // lửa bừng sau lỗ phim mới
  if(d>0){glow(1310,536,380*d,'#ff7a2a',.55*d);blob(1314,536,112*d,'#ff7a2a',{seed:4,amp:.2,n:9});blob(1310,530,78*d,'#ffd34a',{seed:7,amp:.2,n:9})}
  // tay cầm kính lúp soi từng tấm; bụi thời gian bị thổi đi
  if(k<1)for(let i=0;i<60;i++){const u=clamp(s.t*.9-rand(i)*.7-1.6);dot(300+1300*rand(i*3)+700*u,140+800*rand(i*7)-160*u,(8+16*rand(i))*(1-u),'#9fb8ac')}
  const lx=lerp(lerp(600,560,k),1310,d>0?d:seg(s.t,s.at('by eye')-.1,s.at('by eye')+.9,inOut)),ly=lerp(560,535,d);if(k>0){at(lx+lerp(900,0,outCubic(k)),ly);ring(8,12,196,'#0006',34);ring(0,0,196,K.thepD,34);ring(-3,-3,196,K.thep,18);g.save();fade(.14);dot(0,0,180,'#ffffff');g.restore();path('M-120-110Q-60-160 10-160Q-70-120-104-60Z','#ffffff88');line(146,146,330,330,K.thepD,44);line(143,143,326,326,K.nau,30);gang(370,410,1.05,-.72,{kieu:'nem'});done()}
  if(h>-.1)tag(1310,250,'×2',{p:clamp(h*2+.2),size:96,b:K.doD});
  done();vignette(.34,'#03100e')},
'dung-nham-moi'(s){const l=s.on('fresh rock',2.4,.9,inOut),w=s.on('while the probe',1.0,.2,inOut),b=s.on('The patient',1.0,.25,inOut);
  if(b<1){const P0=pha(DAT.dem,DAT.ngay,.8);camera(960,540-20*s.p,1.02+.05*s.p);bg('#4a1420','#8f2626','#e0522a');nuiKhien(1180,520,1300,300,'#5d1a26',{sang:1});nuiKhien(260,520,700,130,'#7a2028');phienDa(500,P0,{seed:77,rows:6,far:44,k:1.55});
    // hai dòng dung nham bò về phía máy
    const song=(p,w0,w1,k,sd)=>{const L=[],Rr=[];for(let i=0;i<=16;i++){const u=i/16*k,q=quad(p[0],p[1],p[2],u),ww=lerp(w0,w1,u*u)*(1+.1*sin(i*1.4+sd));L.push([q[0]-ww+18*sin(i*1.1+sd),q[1]]);Rr.unshift([q[0]+ww+18*sin(i*1.3+sd),q[1]])}const e=quad(p[0],p[1],p[2],k),we=lerp(w0,w1,k*k);const T0=[[e[0]-we*.6,e[1]+we*.3],[e[0],e[1]+we*.46],[e[0]+we*.6,e[1]+we*.3]];const all=[...L,...T0,...Rr];const sc=(f,c)=>{smoothPts(all.map(([x,y],i)=>{const cx0=quad(p[0],p[1],p[2],clamp((y-p[0][1])/(p[2][1]-p[0][1])))[0];return[cx0+(x-cx0)*f,y-(1-f)*30]}));fill(c)};glow(e[0],e[1],we*2,'#ff7a2a',.7);sc(1.12,'#2a0c14');sc(1,'#c2301c');sc(.78,'#ff6a2a');sc(.46,'#ffc23a');for(let i=0;i<9;i++){const u=frac(s.t*.09+i/9)*k,q=quad(p[0],p[1],p[2],u),ww=lerp(w0,w1,u*u);at(q[0]+(rand(i+sd)-.5)*ww,q[1],rand(i)*3,ww/130);poly([[-40,-12],[10,-22],[44,4],[6,20],[-34,14]],'#4a1420');done()}};
    if(l>0){song([[1180,250],[900,560],[1060,1180]],10,260,max(.03,l),1);song([[1240,250],[1560,520],[1800,900]],8,130,max(.03,l*.9),5)}for(let i=0;i<14;i++){const u=frac(s.t*.8+rand(i));dot(1180+(rand(i*3)-.5)*380*u,236-300*sin(u*PI)*rand(i*5),9*(1-u)+2,'#ffd34a')}smoke(1190,240,{n:9,h:330,w:70,c:'#3b1520',lean:-220});
    // vạch quét của tàu lướt qua khi dung nham còn đang chảy
    if(w>0&&w<1){const x=lerp(-200,2100,w);poly([[x-40,0],[x+40,0],[x+190,H],[x-190,H]],'#8ff0d055');line(x,0,x,H,'#d9fff0',8)}magellan(lerp(-300,330,outCubic(clamp(s.hit('while the probe')+.4))),150,.62,2.7);done()}
  if(b>0){g.save();const X=960,Y=560,R=430;g.beginPath();g.arc(1180,520,1500*b,0,TAU);g.clip();troiVu({seed:81,dx:s.t*15});const dap=.5+.5*sin(s.t*5.2)**3;camera(960,540,1.04);kim(X,Y,R*(1+.008*dap),{face:0,ph:s.t*.02});
    // mặt cắt một phần tư: lòng còn nóng
    clip(()=>{g.moveTo(X-20,Y+30);g.arc(X-20,Y+30,R*1.05,-.75,.95);g.closePath()},()=>{dot(X,Y,R*.985,'#5d1a26');dot(X-6,Y+10,R*.93,'#a8301f');dot(X-10,Y+18,R*.8,'#e0522a');dot(X-14,Y+24,R*(.56+.03*dap),'#ff9a2a');dot(X-18,Y+28,R*(.33+.04*dap),'#ffe07a');for(let i=0;i<4;i++){const a=-.55+i*.42,u=frac(s.t*.35+i*.27);blob(X+cos(a)*R*lerp(.5,.88,u),Y+sin(a)*R*lerp(.5,.88,u),34*sin(u*PI)+6,'#ffc23a',{seed:i})}});
    for(const a of[-.75,.95])line(X-20,Y+30,X+cos(a)*R*.99,Y+sin(a)*R*.99,'#fff0b8',7);for(let i=0;i<2;i++){const a=[-.3,.42][i];glow(X+cos(a)*R,Y+sin(a)*R,120,'#ff7a2a',.8);for(let j=0;j<4;j++){const u=frac(s.t*.7+j/4);dot(X+cos(a)*(R+130*u),Y+sin(a)*(R+130*u),14*(1-u),'#ffc23a')}}
    at(X-R*.4,Y,0,R/115);eyes(0,-10,13,{gap:3.2,look:[1,.1],mood:.5,mat:0,seed:.3,bc:'#7a3a14',lid:.25,lidc:'#e08f2c'});mouth(0,22,20,{open:.35,smile:.2,c:'#5a1a24'});done();khoang(1,1610,480,1.35,{look:[-.9,.1],open:talk(s.t,.7),mood:.3,lh:[-160,-20]});khoang(0,280,760,1.05,{look:[.9,-.3],rh:[150,-80]});done();g.restore()}vignette(.3,'#2a0814')},
'mui-la'(s){const e=s.on('On Earth',.8,.2,inOut),n=s.on('one team',.9,.3,inOut),p=s.on('phosphine',.8,.15,outBack);
  const nen=()=>{bg('#fff3c4','#ffd76a','#f0a63a');glow(1450,200,600,'#ffffff',.6);bienMay(620,{dx:s.t*60,seed:91,r:130,gap:110});for(let i=0;i<5;i++){const q=frac(s.t*.16+i*.21);g.save();fade(.55*sin(q*PI));const x=lerp(-100,1500,q),y=420+100*sin(i*2);g.beginPath();for(let j=0;j<=14;j++)g.lineTo(x+j*26,y+26*sin(j*.7+s.t*3+i));pen('#a78af2',14);g.restore()}};
  if(e<1){camera(960,540,1.03+.03*s.p);nen();const z=lerp(.25,1,n);// hít: phân tử bị hút lại gần vòi
    const X=lerp(1750,1240,n),Y=lerp(300,470,n)+22*sin(s.t*1.5);glow(X,Y,460*z,'#8f6bea',.4);phosphine(X,Y,200*z,.2*sin(s.t*.9),{look:[-.7,.2]});for(let i=0;i<6;i++){const q=frac(s.t*.25+i/6);phosphine(1980-1500*q,260+110*i%620+30*sin(s.t+i),26+14*rand(i),s.t+i,{mat:0})}
    khoang(2,430,560,2.1,{look:[.9,-.1],mood:n<.5?.3:.6,open:n>.6?.5:0,rh:[158,-58+10*sin(s.t*6)]});at(760,440+10*sin(s.t*6),-.15);path('M-10-30H120L170-86V90L120 34H-10Z',K.thep);path('M-10 2H120L170 2V90L120 34H-10Z',K.thepD);oval(170,2,24,88,'#24434c');done();for(let i=0;i<4;i++){const q=frac(-s.t*.9+i/4);g.save();fade(.6*(1-q));curve(940+190*q,380-40*q,960+200*q,440,940+190*q,500+40*q,'#ffffff',9);g.restore()}
    hangMay(1010,'#fff0b8',{r:120,n:9,seed:95,dx:s.t*130});if(p>0&&e<.25)tag(1240,840,'PH₃',{p:p*(1-4*e),size:104,b:'#6a48c4'});done()}
  if(e>0){// hai nguồn trên Trái Đất: ống khói và vi khuẩn
    g.save();fade(e);khungDay();split(2,[cx=>{bg('#8fd0e8','#d9eef0','#f7e9c8');clouds(4,{y0:60,y1:240});city(860,{c:'#2a5a78',n:14,h:260,seed:7});box(-40,850,1000,300,'#3a7a5a');for(const[x,h]of[[220,420],[430,540],[640,380]]){path(`M${x-58} 900L${x-36} ${900-h}H${x+36}L${x+58} 900Z`,'#c9604a');path(`M${x+8} ${900-h}H${x+36}L${x+58} 900H${x+18}Z`,'#8f3a34');box(x-44,900-h-8,88,34,'#f7fbf6',6);smoke(x,900-h-10,{n:10,h:340,w:46,c:'#8f7ab8',lean:170,sp:.25})}box(90,780,720,160,'#8a96a8',8);for(let i=0;i<6;i++)box(130+i*112,820,64,50,'#ffe08a',6);phosphine(610,230,60,s.t*.5,{look:[-.2,.6]})},
      cx=>{bg('#1a4a2a','#2f7a3a','#0f3320');for(let i=0;i<12;i++)blob(1000+rand(i)*960,rand(i*3)*1080,60+120*rand(i*5),i%2?'#256a34':'#3a8f45',{seed:i,sp:.2});for(let i=0;i<5;i++)bacteria([1180,1580,1260,1700,1450][i]+14*sin(s.t+i),[330,250,720,650,930][i],[1.15,.9,1.3,1.05,.8][i],{rot:[.2,-.3,-.1,.3,0][i],seed:i,c:['#c8e04a','#8fd84a','#e0c84a','#7bd8a0','#c8e04a'][i],mood:.2,open:.4+.3*sin(s.t*5+i)});for(let i=0;i<7;i++){const q=frac(s.t*.22+i/7);phosphine(1080+i*120,1130-1200*q,30,s.t+i,{mat:0})}bubbles(12,{x0:1000,w:900,c:'#d9ffd0'})}],{p:clamp(s.hit('On Earth')*.7+.75)});g.restore()}vignette(.22,'#2a1440')},
'dau-hoi'(s){const h=s.on('found nothing',.6,.15,inOut),r=s.on('The first team',.7,.2,inOut),c=s.on('The chart',.7,.2,inOut);
  // cùng một dải tín hiệu: soi bằng kính lúp, rồi hai bên kéo co
  const dai=(x0,y0,x1,y1,sag,o={})=>{const {w=84,lom=1,rung=0}=o,n=64,P0=[],Q=[],tr=[];for(let i=0;i<=n;i++){const u=i/n,x=lerp(x0,x1,u),y=lerp(y0,y1,u)+sag*4*u*(1-u)+rung*sin(u*14+s.t*22)*sin(u*PI);P0.push([x,y-w]);Q.unshift([x,y+w]);tr.push([x,y+(rand(i*3+1)-.5)*w*.34+lom*w*.72*exp(-(((u-.5)*11)**2))])}poly([...P0.map(([a,b])=>[a+8,b+16]),...Q.map(([a,b])=>[a+8,b+16])],'#02101a66');poly([...P0,...Q],'#fbf6e4');for(let k=1;k<6;k++){g.beginPath();P0.forEach(([a,b],i)=>i?g.lineTo(a,b+k*w/3):g.moveTo(a,b+k*w/3));pen('#c9dcd8',3)}g.beginPath();tr.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));pen('#6a48c4',9)};
  if(r<1){bg('#071a33','#123a5a','#2f6a78');camera(960,540,1.04+.03*s.p);const X=lerp(420,960,seg(s.t,0,s.at('found nothing')-.2,inOut)),k=s.on('found nothing',.5,.1);for(let i=0;i<7;i++)curve(-100,120+i*150,960,60+i*160,2020,130+i*150,'#ffffff10',26);dai(-300,600,2220,520,40,{w:120,lom:1});
    // tròng kính: phóng to, và càng soi càng chỉ thấy nhiễu
    const Y=570;softShadow(X+20,Y+290,250,40,.4);dot(X,Y,268,'#24434c');dot(X,Y,246,'#fbf6e4');clip(()=>g.arc(X,Y,240,0,TAU),()=>{for(let j=-4;j<5;j++)line(X-250,Y+j*56,X+250,Y+j*56,'#c9dcd8',5);g.beginPath();for(let i=0;i<=60;i++){const u=i/60,wx=X-250+u*500,e=(wx-960)/150;g.lineTo(wx,Y+(rand(i+floor(X/14)*0+floor(s.t*7)*61)-.5)*76+130*(1-k)*exp(-e*e))}pen('#6a48c4',17);g.save();fade(.35);oval(X-90,Y-120,90,46,'#ffffff',-.6);g.restore()});ring(X,Y,256,'#93a8a4',18);line(X+190,Y+190,X+330,Y+330,'#24434c',50);gang(X+400,Y+390,1.35,-.75);if(k>0){at(X,Y,-.06,outBack(k)*1.15);dot(0,0,96,K.doD);line(-38,-38,38,38,'#fff',22);line(38,-38,-38,38,'#fff',22);done()}done()}
  if(r>0&&c<1){g.save();fade(r);khungDay();const h=s.hit('The first team'),lac=70*sin(h*3.4)+16*sin(h*15);camera(960,540,1.05);bg('#0a2038','#1f5068','#c98a4a');stars({seed:101,n:90});kim(960,1240,560,{ho:.7,look:[sin(h*3.4)>0?.9:-.9,-.9],quang:.6,ph:s.t*.02});
    khoang(2,330+lac,470,1.75,{rot:-.3,look:[.9,.1],mood:-.7,open:talk(s.t),rh:[128,6],lh:[108,58],lua:2.2});khoang(1,1590+lac,470,1.75,{rot:.3,look:[-.9,.1],mood:-.7,open:talk(s.t+2),lh:[-128,6],rh:[-108,58],lua:2.2});khoang(0,1880+lac*.8,560,1.25,{rot:.34,look:[-.9,.1],mood:-.5,lh:[-140,-10],rh:[-60,90],lua:2});dai(560+lac,500,1360+lac,500,20,{w:88,lom:1,rung:7});
    for(const[x,d]of[[560,-1],[1360,1]])for(let i=0;i<3;i++){const u=frac(s.t*2+i/3);g.save();fade(1-u);line(x+lac+d*20,390-60*u-i*8,x+lac+d*(50+20*i),350-90*u,'#fff6d8',9);g.restore()}
    // mốc giữa như dây kéo co
    path(`M${960+lac-26} 590H${960+lac+26}L${960+lac} 668Z`,K.do);line(960,700,960,790,'#fff6d8',9);done();g.restore()}
  if(c>0){g.save();g.translate(0,(1-c)*1100);khungDay();camera(990,520,1.05+.08*s.p);bg('#ffd76a','#f0a338','#c9702a');bienMay(500,{dx:s.t*50,seed:15});const q=s.on('question mark',.9,.3);benhAn(980,560,1.62,-.05,{sot:1,hoi:q});gang(330,820,1.7,.5,{lat:-1});
    // bút viết dấu hỏi
    const px=1372+22*sin(q*7),py=lerp(350,585,q);at(px,py,.5);path('M0 0L-16-50L-18-330H18L16-50Z','#f7fbf6');path('M2 0L16-50L18-330H4Z','#c3d2d6');path('M0 0L-16-50H16Z','#0d7391');box(-18,-300,36,40,K.xanh);done();gang(px+290,py-120,1.35,-.8,{kieu:'nem'});done();g.restore()}vignette(.3,'#04131f')}
});

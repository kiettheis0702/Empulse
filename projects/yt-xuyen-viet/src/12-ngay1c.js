// vỏ cứng, cơn mưa, tinh thể, biển rộng, Mặt Trời yếu, ống nhòm, đêm đầu tiên
function khoiHoi(x,y,r,c,li,seed){const b=[[-.86,.2,.5],[-.5,-.2,.56],[0,-.42,.66],[.52,-.16,.55],[.9,.22,.46],[-.3,.24,.6],[.34,.26,.6]],q=i=>1+.05*sin(T*1.1+seed+i*2);b.forEach(([a,d,e],i)=>dot(x+a*r,y+d*r,e*r*q(i),c));b.forEach(([a,d,e],i)=>{if(i<5)dot(x+a*r-r*.07,y+d*r-r*.09,e*r*.8*q(i),li)});b.forEach(([a,d,e],i)=>{if(i<3)dot(x+a*r-r*.13,y+d*r-r*.17,e*r*.46*q(i),lite(li,.2))})}
function manh(x,y,w,h,c,li,seed){const p=[];for(let i=0;i<8;i++){const a=i/8*TAU+.3*rand(seed+i),q=.84+.3*rand(seed*3+i);p.push([x+cos(a)*w*q,y+sin(a)*h*q])}poly(p.map(([a,b])=>[a,b+h*.22]),'#1c0a2e');poly(p,c);poly([p[4],p[5],p[6],[x,y-h*.25],[x-w*.3,y]],li)}
function giotNuoc(x,y,s,c='#8fd8ff'){at(x,y,0,s);path('M0-46C22-14 30 2 30 18C30 38 16 48 0 48S-30 38-30 18C-30 2-22-14 0-46Z',c);path('M0-46C22-14 30 2 30 18C30 38 16 48 0 48C18 34 18 6 0-46Z',dark(c,.18));oval(-11,20,6,12,'#ffffff',.2);done()}
function vatGach(x,y,s,k,fn,c='#fff6d8'){                                          // hình ma nét đứt của thứ không có ở đây: hiện, rung, bị gạch, tắt. k = giây kể từ lúc gọi tên
  if(k<=0||k>1.9)return;const q=outBack(clamp(k/.35)),o=1-clamp((k-1.5)/.4);at(x,y,.03*sin(k*18)*clamp(1-k),s*q);g.save();fade(o);g.setLineDash([20,14]);g.lineDashOffset=-k*40;g.beginPath();fn();pen(c,9);g.setLineDash([]);const e=clamp((k-.55)/.25);if(e>0){line(-120,-110,-120+240*e,-110+220*e,'#ef4668',20);const e2=clamp((k-.75)/.25);if(e2>0)line(120,-110,120-240*e2,-110+220*e2,'#ef4668',20)}g.restore();done()}
const _maCo=()=>{g.moveTo(-14,110);g.quadraticCurveTo(-4,20,12,-50);g.moveTo(16,110);g.quadraticCurveTo(18,20,24,-46);for(const[a,b]of[[-90,-40],[-70,-100],[30,-120],[110,-90],[116,-20]]){g.moveTo(16,-50);g.quadraticCurveTo(16+a*.6,-60+b*.5,16+a,-10+b*.6)}g.moveTo(-90,112);g.quadraticCurveTo(0,76,100,112)},
 _maThuyen=()=>{g.moveTo(-110,40);g.lineTo(110,40);g.lineTo(70,92);g.lineTo(-74,92);g.closePath();g.moveTo(-6,36);g.lineTo(-6,-110);g.lineTo(-90,24);g.lineTo(-6,24);g.moveTo(10,-96);g.lineTo(84,24);g.lineTo(10,24)},
 _maCa=()=>{g.moveTo(-60,0);g.quadraticCurveTo(10,-74,100,0);g.quadraticCurveTo(10,74,-60,0);g.lineTo(-116,-46);g.lineTo(-104,0);g.lineTo(-116,46);g.closePath();g.moveTo(66,-10);g.arc(58,-10,8,0,TAU)},
 _maLa=()=>{g.moveTo(-90,70);g.quadraticCurveTo(-90,-60,90,-90);g.quadraticCurveTo(96,60,-50,70);g.moveTo(-110,96);g.quadraticCurveTo(-40,10,50,-46)},
 _maRuoi=()=>{g.ellipse(0,24,34,50,0,0,TAU);g.moveTo(26,-42);g.arc(0,-42,26,0,TAU);g.moveTo(24,-8);g.quadraticCurveTo(120,-90,110,20);g.quadraticCurveTo(80,40,30,16);g.moveTo(-24,-8);g.quadraticCurveTo(-120,-90,-110,20);g.quadraticCurveTo(-80,40,-30,16)},
 _maDom=()=>{g.arc(0,0,70,0,TAU)};
const _GAO=()=>{g.moveTo(-430,40);g.bezierCurveTo(-400,-130,-60,-190,220,-140);g.bezierCurveTo(400,-110,450,-40,430,20);g.bezierCurveTo(400,120,100,170,-160,150);g.bezierCurveTo(-330,136,-430,110,-430,40);g.closePath()};
function zircon(x,y,s,rot=0){                                                    // tinh thể hai chóp, nhiều mặt
  at(x,y,rot,s);poly([[0,-190],[92,-104],[92,104],[0,190],[-92,104],[-92,-104]],'#b8325e');poly([[0,-190],[-92,-104],[-26,-86]],'#ff9fae');poly([[0,-190],[-26,-86],[92,-104]],'#e8567a');poly([[-92,-104],[-26,-86],[-26,96],[-92,104]],'#f27a92');poly([[-26,-86],[92,-104],[92,104],[-26,96]],'#c93c66');poly([[-92,104],[-26,96],[0,190]],'#a8264f');poly([[-26,96],[92,104],[0,190]],'#7d1a42');
  g.save();fade(.35);for(let i=1;i<4;i++)poly([[-26+i*22,-74+i*16],[92-i*8,-88+i*18],[92-i*8,88-i*18],[-26+i*22,84-i*16]],'#ffc2cf',4);g.restore();poly([[-80,-82],[-58,-78],[-58,60],[-80,64]],'#ffd9df');done()}
KZ.film({
'mua-nuoc'(s){                                                                    // bão trên biển đang dâng; rồi cùng cơn bão đó đo trên mặt đường: một cột mưa rộng 3 m
  const c=s.on('On your road',.8,.15,inOut);
  const day=s.on('long enough',.6,.2,inOut);
  if(day<1){const off=s.t*900+300;bien(off*.5,{p:BIEN.mua,hz:430,may:0});for(let i=0;i<9;i++)blob(vong(i*280-off*.05,2520)-280,40+26*sin(i*2+s.t),200+60*rand(i),i%2?'#1a2048':'#232c5c',{seed:i,amp:.1});    // máy sát bánh trước, nước bắn tung
    for(const[a,x,q]of[[.3,1500,3],[2.1,700,8]])set(x,s.t-a,{y1:450,seed:q});mua(.6,{n:90,sp:2.4});song(560,BIEN.mua.s[1],BIEN.mua.li,off,{b:260,a:30});box(-20,820,2000,300,'#2c2450');box(-20,816,2000,10,'#5a4d86');for(let i=0;i<8;i++)box(vong(i*420-off*1.6,3360)-500,960,260,22,'#c9b070',8);
    at(620,850,0,3.5);g.translate(-168,0);xe(0,0,1,{lan:off/50,nhun:1.4*sin(s.t*19),den:1,hang:1,lai:{look:[.7,-.2],mood:.9,smile:-.5,open:.35},bong:0});done();
    for(let i=0;i<46;i++){const q=vong(s.t*1.9+rand(i),1),a=-2.7+rand(i+3)*1.5,L=(260+520*rand(i+5));dot(560+cos(a)*L*q,850+sin(a)*L*q*.8+520*q*q,(26-20*q)*(.4+rand(i+8)),i%3?'#a9dcff':'#e9f8ff')}for(let i=0;i<3;i++){const u=vong(s.t*2.2+i/3,1);g.save();fade(1-u);curve(560-60*u,860,300-400*u,700-260*u,-60-300*u,860,'#dff2ff',34*(1-u)+6);g.restore()}song(990,BIEN.mua.s[3],'#4f86c0',off*1.8,{b:330,a:50,seed:7});mua(1,{n:80,sp:3.4})}
  if(day>0&&c<1)moTo(day,()=>{const q=seg(s.t,s.at('long enough'),s.at('On your road'),x=>clamp(x)),yw=lerp(1010,640,q);bg('#0c1030','#1d2757','#3a5a92');for(let i=0;i<9;i++)khoiHoi(vong(i*280-s.t*30,2520)-280,60,170,'#1c2450',i%2?'#2c376e':'#34417c',i);path('M-20 560L240 600L420 900L760 1000H1240L1560 880L1700 610L1940 560V1100H-20Z','#241a40');   // lòng chảo đang đầy nước, xe là một chấm trên cầu
    clip(()=>P2D('M240 600L420 900L760 1000H1240L1560 880L1700 610Z'),()=>{g.fillStyle=vgrad(yw,1080,'#4f8fd0','#1c4a92','#102a66');g.fillRect(-20,yw,2000,600);for(let i=0;i<9;i++)box(vong(i*260-s.t*80,2100),yw+4+(i%3)*12,120,5,'#a9d8f5',3)});for(let i=0;i<6;i++)box(420+i*210,566,20,440,'#4a3a75');box(-20,548,2000,22,CAU.ast);box(-20,546,2000,6,CAU.ast2);xe(780+160*q,554,.26,{den:1,bong:0,lan:s.t*20});set(1500,s.hit('long enough')-.5,{y1:560,seed:5});mua(.9,{n:140,sp:2.6})});
  if(c>0){g.save();g.beginPath();g.moveTo(W+300-(W+600)*c,-10);g.lineTo(W+20,-10);g.lineTo(W+20,H+10);g.lineTo(W+0-(W+300)*c,H+10);g.closePath();g.clip();
    const tt=max(0,s.t-s.at('On your road')),off=2000,L=560*1.75/5.7,w=3*L,x0=930-w/2,y=850,xc=lerp(-120,560,inOut(clamp((tt-.5)/2.6)));   // cùng tỉ lệ với xe: 560 đơn vị = 5,7 m
    bg('#4a3f8f','#a07ac0','#ffc09a','#ffe3b0');glow(1500,560,620,'#fff0c0',.8);for(let i=0;i<4;i++)hills(560+i*40,['#a37ab8','#8560a5','#6a4a90','#553a7c'][i],{seed:i+3,amp:50});box(-20,720,2000,400,'#46306a');
    cauSau(y,0,CAU,{tru:0});box(-20,y+34,2000,300,'#2f2050');
    g.save();fade(.28);box(x0,200,w,y-200,'#cfe6ff');g.restore();oval(930,y-28,w*.55,22,'#7fb8e8');
    xeChay(xc,y-18,1.75,tt*300*(xc<555?1:0),{lai:{look:[.9,-.3],open:.4*s.on('three meters',.4),mood:.6}});
    clip(()=>g.rect(x0,200,w,y-190),()=>mua(1,{n:190,x0:x0-80,w:w+240,ang:-.04,sp:2.4,c:'#5f9fe0'}));for(let i=0;i<7;i++)burst(x0+30+i*w/7,y-24,vong(s.t*2.2+i*.37,1)*.7,{n:6,r:64,size:10,c:['#dff2ff','#8fc8f0'],seed:i,dur:.45,grav:60});
    for(let i=0;i<4;i++)khoiHoi(x0+40+i*(w-80)/3,190+14*sin(s.t*2+i),120,'#4a5a9a','#7f8fd0',i);
    const e=s.on('three meters',.6);if(e>0){const yy=y+84;line(930-w/2*e,yy,930+w/2*e,yy,'#ffe08a',12);for(const d of[-1,1])line(930+d*w/2*e,yy-34,930+d*w/2*e,yy+34,'#ffe08a',12);tag(930,yy+70,'3 meters',{p:e,size:68,b:'#ef4668',r:0})}
    g.restore()}},
'can-gat'(s){                                                                     // một cú gạt kính: gạt tới đâu trời tạnh tới đó
  const q=s.on('swings',.62,-.02,inOut),ve=s.on('swings',.7,-.75,inOut),het=s.on('The storm',.7,-.1),off=s.t*8;
  const bao=()=>{bien(s.t*200,{p:BIEN.mua,hz:430,may:0});for(let i=0;i<8;i++)blob(vong(i*290-s.t*90,2400)-250,90,210,i%2?'#1a2048':'#232c5c',{seed:i,amp:.1});song(560,BIEN.mua.s[2],BIEN.mua.li,s.t*500,{b:300,a:40});duongThang({hz:430,off,day:900});mua(1,{n:150,sp:3});for(let i=0;i<46;i++)oval(rand(i)*W,80+rand(i+5)*600+vong(s.t*60*rand(i+2),40),9+14*rand(i+3),13+18*rand(i+7),'#cfe8ff88')},
   nang=()=>{bien(s.t*200,{p:BIEN.som,hz:430,may:5});sun(1380,250,76,{});rays(1380,250,{n:12,a:.12,c:'#fff3c0'});song(560,BIEN.som.s[2],BIEN.som.li,s.t*300,{b:300,a:22});duongThang({hz:430,off,day:900})};
  buongLai({km:43+s.t*.3,gat:ve>0&&s.t<s.at('swings')?1-0*ve-0:q>0&&q<1?q:q>=1?1-seg(s.hit('swings'),.75,1.3):0,ngoai(){bao();if(q>0)g.save(),g.beginPath(),[[640,712],[1290,712]].forEach(([x,y])=>{g.moveTo(x,y);g.arc(x,y,640,-PI/2-1.35,-PI/2+lerp(-1.35,1.05,q));g.closePath()}),g.clip('nonzero'),nang(),g.restore();if(het>0){g.save();fade(het);nang();g.restore()}}});
  if(het>0&&het<1)spark(1470,170,64*bump(het,0,.3,.5,1),'#ffffff',s.t)},
'tinh-the'(s){                                                                    // cột km 136 bên biển; rồi hạt gạo khổng lồ và tinh thể bé xíu trên lưng nó
  tatChu(s,"We know",0.15);
  const c=s.on('We know',.8,.15,inOut);
  if(c<1){const z=lerp(.12,1,pow(clamp((s.t+.5)/3),2.2)),hz=430,X=z=>1010+(z-.12)*-160,Y=z=>hz+640*z,nu=s.hit('water')+.1;bien(200,{p:BIEN.som,hz});song(620,BIEN.som.s[1],BIEN.som.li,s.t*60,{b:240,a:18});song(800,BIEN.som.s[2],BIEN.som.li,s.t*90,{b:320,a:28});duongThang({hz,off:-s.t*.0,day:1100,rong:640,x0:960});   // xe chạy tới ống kính rồi phanh cạnh cột 136
    if(nu>0&&nu<1.6)for(let i=0;i<34;i++){const q=clamp((nu-.02*(i%8))/1.2),x=60+rand(i)*620+q*620*rand(i+2),yy=990-(640+320*rand(i+5))*q*(1-q)*2.3;if(q>0&&q<1)giotNuoc(x,yy,(.6+1.1*rand(i+3))*(1-q*.4),i%3?'#a9dcff':'#dff2ff')}
    xeToiDung(X(z),Y(z)-40,z*1.55,{den:1-z*.6,lai:{look:[.6,-.1],smile:.7,open:nu>0&&nu<1.2?.6:0},r:z<1?.006*sin(s.t*20):0});moc(1610,1040,3.1,'136')}
  if(c>0){chuMoi(c);g.save();g.beginPath();g.arc(1330,500,2100*c,0,TAU);g.clip();
    bg('#173a5f','#1f6f86','#4fb0a5');for(let i=0;i<14;i++){g.save();fade(.16);dot(rand(i)*W,rand(i+4)*H,60+110*rand(i+7),'#c9fff0');g.restore()}box(-20,890,2000,300,'#0f3350');box(-20,890,2000,12,'#2f86a0');
    const z=s.on('oldest piece',1,.2,inOut),gx=900,gy=690;softShadow(gx+20,890,470,40,.5);
    at(gx,gy,-.05,1.12);clip(_GAO,()=>{g.fillStyle=vgrad(-190,170,'#fffdf2','#f3e6c8','#d9c49a');g.fillRect(-500,-250,1000,500);g.save();fade(.6);oval(-80,-110,250,34,'#ffffff',-.08);g.restore();for(let i=0;i<5;i++)curve(-380+i*20,40+i*24,0,-10+i*34,390-i*30,10+i*22,'#e0cfa6',5)});done();
    // tinh thể thật: chừng 1/15 hạt gạo
    const tx=1010,ty=520;zircon(tx,ty,.13,.3);
    const q=s.on('smaller than',.9,.4,inOut),lx=lerp(1700,1030,q),ly=lerp(180,430,q),R=lerp(190,330,z);
    // Đom cầm kính lúp
    dom(lx+R*1.2+130,ly+150,1.75,{dir:-1,look:[.9,-.3],smile:.9,open:.3*z,lh:[110,70],mood:.3});
    limb(0,0,0,0,1,1,1,'#00000000',1);at(lx,ly,.95);box(R-6,-24,190,48,'#a86a12',22);box(R-6,-24,190,18,'#ffc531',10);done();
    clip(()=>g.arc(lx,ly,R,0,TAU),()=>{g.fillStyle=rgrad(lx,ly,0,R,'#fffdf2','#f0dfb8');g.fillRect(lx-R,ly-R,R*2,R*2);for(let i=0;i<4;i++)curve(lx-R,ly+R*.3+i*50,lx,ly+R*.1+i*50,lx+R,ly+R*.36+i*50,'#e0cfa6',8);const g2=clamp(1-hypot(lx-tx,ly-ty+90)/520);if(g2>0){softShadow(lx+10,ly+R*.62,R*.5,26,.4*g2);zircon(lx+(tx-lx)*1.6,ly+10+(ty-90-ly)*1.6,R/330*1.42*smooth(g2*1.4),.22+.05*sin(s.t*1.4))}g.save();fade(.35);oval(lx-R*.4,ly-R*.5,R*.4,R*.18,'#ffffff',-.6);g.restore()});ring(lx,ly,R,'#ffc531',30);ring(lx,ly,R+12,'#a86a12',7);ring(lx,ly,R-14,'#fff3b0',5);
    const k=s.hit('oldest piece');for(let i=0;i<4;i++)spark(lx+[-120,150,60,-170][i],ly+[-190,-110,170,90][i],64*bump(vong(max(0,k)+i*.4,1.6),0,.2,.3,.7)*(k>0),'#ffffff',k);
    tag(430,250,'4.4 billion years old',{p:s.on('oldest piece',.5),size:58,b:'#ef4668',r:-.03});g.restore()}},
'bien-rong'(s){                                                                   // nhìn từ trên cao phía sau: cầu uốn lượn ra biển, ba thứ vắng mặt hiện nét đứt rồi bị gạch
  const hz=330,p=BIEN.som,tr=s.t*.55;g.fillStyle=vgrad(-60,hz,'#2b2a78','#6a6fd0','#ffc2a0','#ffe6b8');g.fillRect(-W,-H,W*3,H*2);glow(960,hz,900,'#fff0c0',.6);dot(1420,hz-40,70,'#fff3cf');
  for(let i=0;i<7;i++){const x=vong(rand(i+2)*2700-s.t*10,2700)-380;box(x,60+rand(i*3)*170,300+160*rand(i),30,'#a9a5e0',15);box(x+70,44+rand(i*3)*170,180,30,'#d9c3e6',15)}
  g.fillStyle=vgrad(hz,1080,'#7fb8e6','#3f86cc','#235aa8','#163c86');g.fillRect(-W,hz,W*3,H*2);box(-W,hz,W*3,5,'#e6f6ff');
  for(let i=0;i<120;i++){const z=vong(rand(i)-0+tr*.09,1),q=z*z,y=hz+6+q*820,x=960+(rand(i*3)-.5)*2*(900+q*1900),w=(16+90*q)*(1+rand(i+5));g.save();fade(.3+.4*rand(i+9));g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y+4+16*q,x+w,y);pen('#bfe2ff',2+6*q);g.restore()}
  const nui=s.on('black volcanoes',1.1,.6,outBack);
  for(const[x,y,w,h,d]of[[330,430,330,220,0],[1590,470,420,290,.12],[760,372,190,110,.2]]){const k=outBack(clamp(s.on('Only water',1.4,-.3)*1.5-d*2)),k2=.45+.55*k;clip(()=>g.rect(x-w,-200,w*2,200+y),()=>nonLua(x,y+(1-k2)*h,w,h,'#241a3f',{mieng:'#ff8a4a',li:'#40305f',sh:'#160f2c'}));oval(x,y+3,w*.52,10,'#d6eeff');smoke(x,y-h*k2,{n:7,h:150,w:26,c:'#4a3a6b',t:s.t+d*9,lean:70})}
  // cầu uốn lượn: mẫu dọc theo chiều sâu
  const P3=u=>{const q=u*u,xx=960+(300*sin(u*5.2+tr*.5+1.1)*(1-u)+90*sin(u*9)*(1-u)*u)*1.5,y=hz+4+q*860;return[xx,y,7+q*300]};
  const bo=(f,c)=>{g.beginPath();for(let i=0;i<=50;i++){const[a,b,w]=P3(i/50);g.lineTo(a-w*f,b)}for(let i=50;i>=0;i--){const[a,b,w]=P3(i/50);g.lineTo(a+w*f,b)}g.closePath();fill(c)};
  g.save();g.translate(30,46);fade(.28);bo(1.05,'#0b1c4a');g.restore();for(let i=0;i<22;i++){const u=vong(i/22+tr*.05,1),[a,b,w]=P3(u);if(b<1080)for(const d of[-1,1])box(a+d*w*.86-w*.05,b,w*.1,20+w*.55,CAU.tru2)}
  bo(1.12,CAU.ben);bo(1,CAU.ast);bo(.94,CAU.ast2);bo(.9,CAU.ast);for(let i=0;i<34;i++){const u=vong(i/34+tr*.05,1),[a,b,w]=P3(u),[a2,b2,w2]=P3(min(1,u+.012));poly([[a-w*.03,b],[a+w*.03,b],[a2+w2*.03,b2],[a2-w2*.03,b2]],CAU.vach)}
  const[xa,ya,wa]=P3(.72+.02*sin(s.t)),[xb]=P3(.66);at(xa+wa*.42,ya,.0+(xb-xa)*.0008,wa/170);  // xe nhìn từ sau
  softShadow(0,6,100,16,.45);box(-84,-30,34,38,'#0f0c2a',10);box(50,-30,34,38,'#0f0c2a',10);box(-96,-96,192,76,XE.than,16);box(-96,-60,192,30,XE.go);box(-96,-60,192,7,XE.go3);path('M-82-92L-62-166H62L82-92Z',XE.than2);path('M-68-98L-52-154H52L68-98Z','#8fd9ee');dot(20,-112,17,NGUOI.toc);dot(20,-112,24,'#ffffff44');box(-94,-92,24,20,'#ff4b4b',5);box(70,-92,24,20,'#ff4b4b',5);box(-100,-34,200,14,XE.xich,7);box(-60,-180,120,10,XE.xich,4);box(-54,-216,46,38,'#ef4668',7);box(2,-210,56,32,'#2f6df0',16);done();
  vatGach(420,690,1.25,s.hit('No palm'),_maCo);vatGach(1480,650,1.2,s.hit('no boats'),_maThuyen);vatGach(480,820,1.2,s.hit('no fish'),_maCa)},
'mat-troi-yeu'(s){                                                                // Mặt Trời ngái ngủ và cái núm vặn
  const v=s.on('seventy percent',1.3,.5,inOut),sg=lerp(1,.7,v),x=700,y=480,R=lerp(300,278,v),n=s.on('turned it down',.5);
  bg(mix('#3a5fc0','#141545',v),mix('#6fa6e6','#2f2f7a',v),mix('#ffd9a0','#a0608a',v));if(v>0)stars({n:80,seed:3,a:.7*v});rays(x,y,{n:18,r:1500,a:lerp(.3,.1,v),c:'#fff3c0',sp:.02});glow(x,y,lerp(980,620,v),'#ffcf5a',lerp(.9,.55,v));
  g.setLineDash([26,18]);g.lineDashOffset=-s.t*20;ring(x,y,372,alpha('#fff3c0',v),8);g.setLineDash([]);
  sun(x,y,R,{c:mix('#ffd23f','#f59a35',v),hot:mix('#fff6b8','#ffc766',v),edge:'#ff7a1f',halo:1.5});
  const ngu=lerp(.1,.62,v)+.32*n*(.5+.5*sin(s.t*2.4));eyes(x,y-30,62,{gap:2.7,look:[.6,.3-.2*v],shut:clamp(ngu)});mouth(x,y+86,120,{smile:.4,open:.75*bump(s.t,s.at('as if')-.2,s.at('as if')+.3,s.at('as if')+.9,s.at('as if')+1.4)});oval(x-150,y+44,40,22,'#ff7a4a88');oval(x+150,y+44,40,22,'#ff7a4a88');
  // biển và xe nhỏ ở dưới
  song(860,mix('#3f86cc','#26357f',v),mix('#d6eeff','#7f8fd8',v),s.t*120,{b:240,a:20});g.save();fade(.5);for(let i=0;i<7;i++)box(x-150+rand(i)*200+20*sin(s.t+i),880+i*18,130+120*rand(i+2),7,'#ffd98a',4);g.restore();const yy=985;cauSau(yy,s.t*500,CAU,{});xeChay(1050+50*s.p,yy-20,.62,s.t*500,{den:v});cauTruoc(yy,s.t*500);
  // núm vặn
  const px=1500,py=470,vao=s.on('It gives',.7,.3);if(vao>0){at(px+260*(1-vao),py);fade(vao*1.6-.6);box(-236,-316,480,640,'#0b032255',46);box(-244,-330,480,640,'#fff0d2',46);box(-200,-322,392,9,'#ffffff',5);for(let i=0;i<10;i++){const a=PI*.75+i*PI*1.5/9,on=i<round(lerp(10,7,v));at(cos(a)*188,-60+sin(a)*188,a+PI/2);box(-14,-26,28,52,on?'#ffb52e':'#d9c9ae',12);if(on)box(-9,-21,9,34,'#fff0a0',5);done()}
    const a=PI*.75+PI*1.5*lerp(.98,.66,v);dot(6,-50,136,'#0b032233');dot(0,-60,132,'#1b2a55');dot(0,-60,112,'#33478f');for(let i=0;i<20;i++){const b=i*TAU/20+a;line(cos(b)*116,-60+sin(b)*116,cos(b)*130,-60+sin(b)*130,'#0f1a3a',6)}line(cos(a)*46,-60+sin(a)*46,cos(a)*96,-60+sin(a)*96,'#ffd34d',20);
    text(0,222,round(lerp(100,70,v))+'%',118,{c:'#1b2a55',w:900});done()}},
'ong-nhom'(s){                                                                    // ba khung giờ chán dần; tìm bằng ống nhòm; rồi ôm một hòn đá
  const c=s.on('You look',.55,.15,inOut),r=s.on('You find',.01,.2),kq=s.on("you're happy",.55,.25,inOut);
  if(c<1){bg('#0f3a5a');const k=(a)=>outBack(clamp((s.t-a+.25)/.5));split(3,[0,1,2].map(i=>cx=>{const cs=[['#5a6fd0','#ffc9a8','#3f7fc0'],['#3f8fd8','#bfe4f5','#2f74b8'],['#6a3f9a','#ff9a6a','#3a4f9f']][i];g.fillStyle=vgrad(0,700,cs[0],cs[1]);g.fillRect(cx-560,-10,1120,720);box(cx-560,690,1120,420,cs[2]);for(let j=0;j<12;j++)box(cx-540+vong(rand(j+i*9)*1000-s.t*160,1000),710+j*22,90+60*rand(j),7,lite(cs[2],.35),4);dot(cx+[-180,60,190][i],[380,170,470][i],62,'#fff3cf');
      box(cx-420,150,40,800,XE.than);path(`M${cx-560} 820H${cx+560}V1100H${cx-560}Z`,XE.than);box(cx-560,820,1120,18,XE.sang);box(cx-560,900,1120,70,XE.go);taiXe(cx+10,690,2.15,{look:[[.7,0],[-.2,.5],[.1,.9]][i],mood:[.3,.7,1][i],smile:[.4,-.2,-.6][i],ngh:[0,.08,.24+.04*sin(s.t*2)][i],shut:i===2?.55:undefined});}),{p:clamp((s.t+.5)/.7)});
    [['Hour three',3],['Hour five',5],['Hour seven',7]].forEach(([a,h],i)=>{const q=clamp((s.t-s.at(a)+.2)/.4)*(1-s.on('You look',.25,.45));if(q>0){const x=330+i*630;at(x,190,0,lerp(.7,1,outBack(q)));fade(q*1.5-.5);dot(6,8,112,'#0b032255');dot(0,0,112,'#fff0d2');ring(0,0,104,'#1b2a55',12);text(0,4,h+' h',84,{c:'#1b2a55',w:900});done()}})}
  if(c>0&&kq<1){g.save();fade(c*3);const quet=s.t-s.at('You look'),pan=960+(r>0?0:260*sin(quet*1.5)),off=600+pan*1.4;
    const tim=s.hit('You find')+.2,z=tim>0?lerp(1,1.5,inOut(tim/.7)):1;camera(960,560,z);bien(off,{p:BIEN.som,hz:520,nui:0,may:7});
    const rx=1500-(pan-700)*0.9+(tim>0?lerp(0,960-(1500-260*.9),inOut(tim/.5)):0);if(tim>-.4){const X=lerp(1500,960,inOut((tim+.4)/.8));rock(X,640,86,{c:'#8a7f9f',seed:4});rock(X-90,668,42,{c:'#6d6386',seed:7});oval(X-10,690,170,12,'#d6eeff');if(tim>.4)for(let i=0;i<5;i++)spark(X+cos(i*1.3)*150,610+sin(i*1.3)*100,30*(.5+.5*sin(s.t*6+i)),'#ffffff')}done();
    vatGach(620,470,1.15,s.hit('for a leaf'),_maLa);vatGach(1300,500,1.1,s.hit('a fly'),_maRuoi);vatGach(960,560,1.15,s.hit('small green'),_maDom,'#7fe07a');
    // khung ống nhòm
    g.beginPath();g.rect(-20,-20,W+40,H+40);g.moveTo(1160,540);g.arc(660,540,500,0,TAU,true);g.closePath();const sh=6*sin(s.t*3);
    layerNhom(sh);g.restore()}
  if(kq>0){g.save();g.beginPath();g.rect(0,H*(1-kq),W,H+10);g.clip();const f=s.on("you're happy",.8,-.3,outBack);bg('#5a4ab0','#ff9f8a','#ffe0a8');sun(400,360,90,{});song(640,BIEN.som.s[0],BIEN.som.li,s.t*300,{b:220,a:18});song(740,BIEN.som.s[1],BIEN.som.li,s.t*420,{b:260,a:24});
    // cửa sổ xe cận
    path('M-20 1100V820H1940V1100Z',XE.than);path('M420-20L330 830H440L520-20Z',XE.than);path('M1560-20L1720 830H1590L1450-20Z',XE.than);box(-20,812,1960,22,XE.sang);box(-20,940,1960,100,XE.go);box(-20,940,1960,16,XE.go3);
    taiXe(930,700,3,{look:[.5,.75],smile:1,open:.35,ngh:.1*sin(s.t*3)});at(1110,812+10*sin(s.t*3),.08*sin(s.t*3),f);rock(0,0,150,{c:'#8a7f9f',seed:4});done();limb(720,900,985,850,190,190,1,NGUOI.ao2,84);dot(985,850,46,NGUOI.da);limb(1190,930,1235,850,150,150,-1,NGUOI.ao,84);dot(1235,850,46,NGUOI.da);
    for(let i=0;i<5;i++){const q=vong(s.t*.6+i*.2,1);at(1180+i*56-60*sin(q*5+i),560-300*q,.2*sin(s.t*3+i),(.8+.4*rand(i))*sin(q*PI));path('M0 26C-46-6-26-42 0-20C26-42 46-6 0 26Z','#ef4668');done()}g.restore()}},
});
function xeToiDung(x,y,s,o){xeTruoc(x,y,s,o)}
function P2D(d){const n=d.match(/[A-Z]|-?[\d.]+/g);let x=0,y=0,c='';for(let i=0;i<n.length;){if(/[A-Z]/.test(n[i]))c=n[i++];if(c==='Z')break;if(c==='H')x=+n[i++];else if(c==='V')y=+n[i++];else{x=+n[i++];y=+n[i++]}c==='M'?(g.moveTo(x,y),c='L'):g.lineTo(x,y)}g.closePath()}
function ceil2(a){return Math.ceil(a)}
function layerNhom(sh){stamp('nhom',-60+sh,-60,W+120,H+120,()=>{g.fillStyle='#0b0620';g.fillRect(0,0,W+120,H+120);g.globalCompositeOperation='destination-out';dot(700,600,500,'#000');dot(1340,600,500,'#000');g.globalCompositeOperation='source-over';g.save();g.beginPath();g.rect(0,0,1020,1200);g.clip();ring(700,600,506,'#3b2d5e',18);g.restore();g.save();g.beginPath();g.rect(1020,0,1100,1200);g.clip();ring(1340,600,506,'#3b2d5e',18);g.restore()})}
KZ.enter({'vo-nguoi':{type:'fade',len:.6},'can-gat':{type:'cut'},'tinh-the':{type:'push',dir:'left',len:.5},'mat-troi-yeu':{type:'iris',len:.7,x:1420,y:290},'ong-nhom':{type:'wipe',dir:'left',len:.5},'het-ngay-mot':{type:'fade',len:.8}});

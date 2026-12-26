// ===== E–F. MỘT PHẦN BA và MỘT PHẦN TƯ =====
KZ.enter({'cang-bien':{type:'fade',len:.4,c:'#ff9a6a'},'buc-tuong-nuoc':{type:'push',dir:'up',len:.6},'mot-phan-tu':{type:'zoom',x:1300,y:260,len:.8},'dat-tho':{type:'wipe',dir:'up',len:.6},'io':{type:'iris',x:1200,y:300,len:.7},'nui-lua-noi':{type:'push',dir:'down',len:.6},'nhat-thuc-day':{type:'fade',len:.4,c:'#14062a'},'hoi-nhieu':{type:'iris',x:960,y:540,len:.6}});
const THUNG=['#ff6a5a','#ffc53d','#35b8b0','#f78fb0','#5a8ae0','#fff0d8'];
function thungHang(x,y,w,h,i){const c=THUNG[i%6];box(x,y,w,h,c,3);box(x,y+h*.78,w,h*.22,dark(c,.25),3);for(let k=1;k<6;k++)line(x+k*w/6,y+5,x+k*w/6,y+h-5,dark(c,.18),3)}
function tauHang(x,y,s,o={}){const {dir=1,c='#c9385a',seed=1,rot=0,h=3}=o;at(x,y,rot,s*dir,s);for(let r=0;r<h;r++)for(let i=0;i<7-(r===h-1?2:0);i++)thungHang(-250+i*62,-96-r*42,60,40,floor(rand(seed+i*3+r*7)*6));box(196,-222,96,180,'#fff4e6',6);box(262,-222,30,180,'#d8c0c8',6);box(184,-240,120,26,'#3a2468',5);for(let r=0;r<3;r++)for(let i=0;i<3;i++)box(206+i*26,-200+r*40,16,20,'#ffe07a',2);box(226,-290,34,54,'#ffc53d',4);path('M-310-56H320Q326 6 296 62H-262Q-300 16-310-56Z',c);path('M-310-56H320L318-34H-306Z','#fff4e6');path('M-290 20H310L296 62H-262Z',dark(c,.35));done()}
function cauCang(x,y,s,o={}){const {c='#ff7a4d',day=.4}=o,D=dark(c,.28);at(x,y,0,s);for(const d of[-1,1]){line(d*110,0,d*80,-430,d>0?D:c,24);line(d*110,-120,-d*88,-330,D,9)}line(-98,-160,98,-160,D,16);box(-380,-456,760,36,c,4);box(-380,-430,760,12,D);for(let i=0;i<14;i++)line(-370+i*54,-456,-343+i*54,-430,D,4);line(0,-600,0,-440,c,20);line(0,-600,-370,-452,c,7);line(0,-600,370,-452,D,7);box(-60,-420,84,54,'#fff4e6',5);const tx=-220-60*sin(T*.7);line(tx-24,-430,tx-24,-430+260*day,'#2a1040',4);line(tx+24,-430,tx+24,-430+260*day,'#2a1040',4);thungHang(tx-52,-430+260*day,104,58,2);dot(0,-606,10,'#ffe07a');done()}
// lều trại, nhìn chéo
function leu(x,y,s,i=0,on=1){const c=['#ff7a6a','#ffc05a','#4fc0b0','#b98af0'][i%4];at(x,y,0,s);softShadow(0,6,150,22,.4);poly([[-130,0],[-20,-150],[60,0]],on?mix(c,'#ffe9a0',.35):c);poly([[60,0],[-20,-150],[120,-132],[176,-10]],dark(c,.22));poly([[-62,0],[-22,-108],[8,0]],on?'#fff0b0':'#3a2468');line(-20,-150,120,-132,lite(c,.4),6);if(on)glow(-24,-40,170,'#ffd070',.5);done()}
KZ.film({
'cang-bien'(s){const n=s.on('No harbor',1.6,1.2,inOut),l=s.on('Ships leave',1.4,.3,inOut),tt=s.on('fifteen meters',.5,.15),y=lerp(860,700,n)+9*sin(s.t*2),v=max(0,s.hit('Ships leave')+.3);bg('#ff9a6a');box(-400,-400,2800,1500,vgrad(-60,800,'#5a1f7a','#d8487a','#ff8a5a','#ffd38a'));
  camera(lerp(760,1010,l),lerp(560,480,l),lerp(1.22,1,l)+.02*s.p,.008*sin(s.t));trang(1500,250,214,{khan:{huong:.2,bay:.4,dai:1},ang:2.4,toi:.35,c:'#ffe4e0',qc:'#ffd0b0',quang:.7,mat:{look:[-.4,.8],lid:.34,smile:.6,brow:-.2}});
  for(let i=0;i<5;i++)cloud(frac(rand(i+3)+s.t*.004)*2200-100,150+rand(i+8)*330,.7+.7*rand(i),i%2?'#ff9f8a':'#e86a8a');
  water(660,vgrad(660,1200,'#ff9f7a','#b0487e','#4a1f6a'),{amp:4,line:'#ffe0b0'});for(let i=0;i<10;i++){const w=(330-20*i)*(.6+.4*sin(s.t*2+i*1.7));box(1500-w/2+14*sin(s.t+i),672+i*15,w,7,'#fff0d8bb',4)}
  // đoàn tàu nối đuôi ra khơi: nhỏ dần về chân trời
  for(let i=4;i>=0;i--){const q=i?clamp(.3+i*.15+v*.045):0,X=lerp(720,1880,q),Y=lerp(900,690,pow(q,.6)),k=lerp(.86,.13,pow(q,.62));if(i&&l>0&&q<1){g.save();fade(l*1.5);tauHang(X,Y+5*sin(s.t*1.6+i),k,{dir:-1,seed:i*5+2,c:['#c9385a','#2a7fb8','#5a3a9a','#d8643a','#2f8f88'][i]});for(let j=0;j<4;j++){const u=frac(s.t*.4+j/4);g.save();fade((1-u)*.5);dot(X-k*(245)-u*60*k,Y-k*300-u*90*k,k*(26+50*u),'#7a3a72');g.restore()}g.restore()}}
  // cầu cảng ngập
  box(-500,820,1150,600,'#6a2f5e');box(-500,820,1150,18,'#a85a72');for(let i=0;i<9;i++)box(-440+i*122,838,22,500,'#4a1f4a');for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){const fl=n>.55&&r===0?1:0;at(-150+i*128+r*40+(n>.5?18*sin(s.t+i+r):0),820-r*62-31-max(0,820-y)*(n>.3?1:0)*.94+(n>.3?4*sin(s.t*2+i):0),(n>.4?.07*sin(s.t*1.4+i*2+r):0));thungHang(-61,-31,122,60,i+r*2);done()}
  cauCang(40,824,1.05,{c:'#ff7a4d',day:.32});cauCang(520,824,1.0,{c:'#ffb03d',day:.5});
  {const q=smooth(v/6.2)*.42,X0=lerp(960,1090,smooth(s.t/5));tauHang(lerp(X0,1330,q/.42),lerp(y+18,722,pow(q/.42,.8)),lerp(1.02,.42,q/.42),{seed:4,rot:.02*sin(s.t*1.3)})}
  // thước 15 m bên cẩu
  if(tt>0){const Y0=870,Y1=lerp(Y0,470,outCubic(tt));line(716,Y0,716,Y1,'#fff4e6',9);line(692,Y1,740,Y1,'#fff4e6',9);line(692,Y0,740,Y0,'#fff4e6',9);if(l<.7){g.save();fade(1-l*1.6);tag(840,440,'15 m',{p:tt,size:78,b:'#5a1d6e'});g.restore()}}
  g.save();fade(.93);water(y+34,vgrad(y,1200,'#e8648a','#8a2f7a','#3a1660'),{amp:12,line:'#ffd8c0',t:s.t*1.3});g.restore();done();vignette(.24)},
// thẳng từ trên xuống: bức tường nước chạy ngược sông, tràn thành hồ, rồi rút
'buc-tuong-nuoc'(s){const a=s.at('The tide climbs'),b=s.at('turns around'),k=clamp((s.t+.25)/(b-.2)),r=inOut((s.t-b)/(s.d-b-.35)),L=lerp(-300,2300,k);const ph=u=>[960+270*sin(u*.0021+.7)+62*sin(u*.0053),1080-u*.62],cy=lerp(760,330,inOut(s.t/(b+.3)))+60*r;
  bg('#5a9a5a');camera(960,cy,lerp(1.2,1.02,s.p),lerp(-.12,.06,s.p));
  // ruộng: ô nghiêng, mỗi ô một luống
  at(960,300,.32);for(let i=-8;i<8;i++)for(let j=-7;j<7;j++){const q=rand(i*13+j*7+90),w=236,h=190,c=['#7cc46a','#a8d06a','#f0cf6a','#5fae62','#e6b25a','#8ed088'][floor(q*6)];box(i*w+4,j*h+4,w-8,h-8,c,10);for(let m=1;m<6;m++)q<.5?line(i*w+m*w/6,j*h+16,i*w+m*w/6,j*h+h-16,dark(c,.13),5):line(i*w+16,j*h+m*h/6,i*w+w-16,j*h+m*h/6,dark(c,.13),5)}done();
  const ve=(l0,l1,w,c,o=0)=>{if(l1<=l0)return;g.beginPath();for(let i=0;i<=70;i++){const p=ph(lerp(l0,l1,i/70));i?g.lineTo(p[0]+o,p[1]):g.moveTo(p[0]+o,p[1])}const cap=g.lineCap;g.lineCap='round';pen(c,w);g.lineCap=cap};
  // bùn để lại sau khi rút
  const bun=smooth((k-.25)*1.6);if(r>0){g.save();fade(.92);ve(-400,L-160,720,'#8a5f4a');ve(-400,L-190,640,'#a3745a');g.restore()}
  // hồ tràn: rộng dần phía sau đầu sóng, rút hẹp lại khi quay đầu
  ve(-600,2700,132,'#e8d9a8');ve(-600,2700,104,'#3f9fd0');const rong=lerp(1,.16,r);for(let i=0;i<7;i++){const u=i/7;ve(-400,L-150-u*420,lerp(120,700*(1-u*.1),clamp((k*1.5-.1)*(.35+u)))*rong,i<2?'#7ab8d8':i<4?'#4a9fd0':'#357fc0')}
  if(r>0)for(let i=0;i<34;i++){const u=rand(i+4)*1900-200,p=ph(u);if(u>L-250)continue;const X=p[0]+(rand(i+9)-.5)*620*r,Y=p[1]+(rand(i+3)-.5)*60;oval(X,Y,30+50*rand(i),9+14*rand(i+1),i%3?'#7a4f40':'#5fb0d0')}
  // mái nhà đã đóng cửa, cây, đống rơm trôi
  for(let i=0;i<22;i++){const u=rand(i+31)*1900-100,p=ph(u),d=(i%2?1:-1)*(170+250*rand(i+12)),X=p[0]+d,Y=p[1]+(rand(i)-.5)*80,wet=u<L-260-abs(d)*.9&&r<.7;if(i%3===0){at(X,Y,.32+rand(i)*.3);box(-37,-27,82,66,'#1a3a4a55',4);box(-42,-34,84,34,'#d9486a',3);box(-42,0,84,34,'#a83258',3);line(-42,0,42,0,'#ff9aa8',5);done()}else{dot(X+5,Y+7,30,'#1a4a4a55');dot(X,Y,28,'#2f7f5a');dot(X-6,Y-7,17,'#4aa56a')}if(wet)ring(X,Y,46+7*sin(s.t*4+i),'#dff6ffaa',5)}
  // đầu sóng: bọt trắng dày hai lớp, cuộn ngang lòng sông
  if(r<.12&&k<1){const p=ph(L),p2=ph(L+30),an=atan2(p2[1]-p[1],p2[0]-p[0]);at(p[0],p[1],an);for(const[o,w,c]of[[-46,300,'#bfe9ff'],[-16,260,'#ffffff']]){g.beginPath();for(let i=0;i<=20;i++){const v=i/20-.5,x=o-abs(v)*abs(v)*330+13*sin(i*2+s.t*16),y=v*w*1.5;i?g.lineTo(x,y):g.moveTo(x,y)}pen(c,o<-20?64:40)}for(let i=0;i<26;i++){const q=frac(s.t*2+rand(i));g.save();fade(1-q);dot(12+q*85,(rand(i+7)-.5)*330,15*(1-q)+4,'#ffffff');g.restore()}done()}
  // khi rút: vệt nước trôi ngược, kéo theo gỗ và rơm
  if(r>0)for(let i=0;i<20;i++){const u=lerp(1500,-250,frac(rand(i)+s.t*.35)),p=ph(u),p2=ph(u+20),an=atan2(p2[1]-p[1],p2[0]-p[0]);at(p[0]+(rand(i+6)-.5)*90,p[1],an);i%4===0?box(-34,-8,68,16,'#8a4f3a',5):box(-50,-3,100,6,'#dff6ffcc',3);done()}
  for(let i=0;i<5;i++){g.save();fade(.92);cloud(frac(rand(i+2)+s.t*.02)*2500-300,lerp(cy-460,cy+470,rand(i+5)),.62+.4*rand(i),'#ffffff');g.restore()}done();vignette(.22)},
// từ trại trên đồi nhìn xuống vịnh vắng
'vinh-vang'(s){const u=s.t/s.d,ph=u*TAU*1.05-1.0,muc=-20+135*sin(ph),bx=1560+130*sin(ph-.5);bg('#1a1148');camera(lerp(1060,1000,s.p),lerp(600,560,s.p),lerp(1.07,1,s.p));
  vinh({gio:'dem',lit:0,muc,boat:0,trang:[lerp(720,980,u),210,150,{khan:{huong:.3,bay:.2},ang:2.2,mat:{look:[.2,.9],lid:.45,smile:.1,brow:.4}}],ve(t){if(t==='nuoc'){g.beginPath();g.moveTo(300,1300);g.lineTo(300,900);g.bezierCurveTo(900,868,1300,925,1700,890);g.lineTo(2500,960);g.lineTo(2500,1300);g.closePath();if(muc<-20){g.save();fade(clamp((-20-muc)/60));fill('#5a3560');g.restore()}}}});
  thuyen(bx,max(-0,856-muc)+6*sin(s.t*1.6),.85,{rot:.05*sin(s.t*1.3)+(muc<-120?.12:0)});done();
  // sườn đồi trước mặt, lều và người ngồi nhìn xuống
  camera(lerp(1000,960,s.p),540,lerp(1.08,1,s.p));hills(900,'#2a1a5a',{amp:46,seed:31,n:6});g.beginPath();g.moveTo(-300,1400);g.lineTo(-300,790);g.bezierCurveTo(200,740,520,930,1000,985);g.bezierCurveTo(1400,1050,1750,1010,2300,940);g.lineTo(2300,1400);g.closePath();fill('#1d1246');
  for(let i=0;i<9;i++)tree(-20+i*42+20*rand(i),822+i*9,.36+.12*rand(i+3),{c:'#2c2a6a',tr:'#1a1040',seed:i,kind:i%2?'pine':'round'});
  leu(300,936,.86,1);leu(560,1000,1.05,0);leu(1700,1064,.8,2);leu(1880,1030,.8,3);
  // đống lửa
  glow(980,1000,330,'#ff9a4a',.5+.06*sin(s.t*9));for(const d of[-1,1])line(980-d*46,1034,980+d*40,1012,'#5a2a3a',15);flame(980,1024,.62,{seed:2});
  const ng=(i,x,y,k,d,o={})=>folk(i,x,y,k,{pose:'sit',dir:d,look:[.3,.2],smile:.05,mood:.3,...o});ng(2,810,1040,.78,1,{rh:[56,-120]});ng(1,1160,1046,.8,-1);ng(3,1300,1040,.62,-1,{smile:.2});folk(0,700,1010,.82,{dir:1,look:[.7,.1],smile:0,mood:.4,lh:[-20,-46],rh:[30,-46]});done();vignette(.36)},
'mot-phan-tu'(s){const m=s.on('Ninety-six',1.1,.25,inOut),b=s.on('And now',1.0,.1,inOut),y=s.on('It is you',.5,.12,elastic),h=s.hit('It is you')+.1,[sx,sy]=h>0?shake(24*exp(-h*1.6)):[0,0];khong(BANG.man,{fx:1650,fy:160,seed:201,dx:s.t*18});
  camera(lerp(1040,900,b)+sx,lerp(500,660,b)+sy,lerp(1,1.34,b)-.12*clamp(y)*b,lerp(-.02,.05,b));
  trang(lerp(1900,1640,m),lerp(-60,90,m),lerp(250,400,m),{khan:{huong:-.3,bay:.3},quang:.6,ang:-1.0,rot:.3,mat:{look:[-.95,.7],lid:.32,smile:.6,brow:-.2}});
  const X=800,Y=660,R=350,A=-.62,st=.16*clamp(y,0,1.4)+.018*sin(s.t*5)*clamp(h),e=.12+.22*m;
  // cả thân cầu giãn theo hướng Mặt Trăng, mặt vẫn đứng thẳng
  at(X,Y,A,1+st,1-st*.72);dat(0,0,R,{nuoc:[0,e],toc:0,rot:-A,lon:-.3+s.t*.03,ang:-2.3-A,quang:.5,may:.7});done();
  // vết nứt đỏ chạy trên bụng
  if(h>0){const nut=(P,k,w)=>{const n=P.length-1,q=clamp(k)*n;g.beginPath();g.moveTo(...P[0]);for(let i=1;i<=n;i++){if(i<=q)g.lineTo(...P[i]);else{const f=q-i+1;if(f>0)g.lineTo(lerp(P[i-1][0],P[i][0],f),lerp(P[i-1][1],P[i][1],f));break}}pen('#3a0f3a',w+13);pen('#ff8a2e',w);pen('#ffe27a',w*.4)};const k=h/.9;nut([[560,850],[620,880],[650,846],[720,893],[770,862],[820,905],[880,868],[925,892],[985,838]],k,14);nut([[720,893],[735,935],[705,972]],k-.35,10);nut([[880,868],[905,925],[950,940]],k-.6,10);nut([[650,846],[630,806],[590,790]],k-.3,9);for(let i=0;i<10;i++){const u=frac(h*.8+rand(i));g.save();fade((1-u)*.9);dot(700+rand(i+5)*260,850-u*140,13*(1-u)+3,i%2?'#ffd35e':'#ff8a2e');g.restore()}}
  at(X,Y,.06*sin(s.t*9)*exp(-max(0,h))*(h>0?1:0));tocMay(R*(1+st*.3),{rung:h>0?exp(-h*1.5):0,xu:b});done();at(X+20,Y-46,0,R/100);khuonMat({da:'#2f8fe8',iris:'#1d1a5c',may:1,look:h>0?[.1,.95]:[lerp(.9,.1,b),lerp(-.6,.95,b)],browy:.6+.8*clamp(y),brow:.4+.6*clamp(y),open:.55*clamp(y),smile:.05,blush:.7,lid:0,mw:30});done();
  for(let i=0;i<14;i++){const a=A+PI*(i%2)+(rand(i)-.5)*1.1,u=frac(s.t*.6+rand(i+3));g.save();fade((1-u)*.8);dot(X+cos(a)*(R*1.3+u*150),Y+sin(a)*(R*1.2+u*150)+u*u*90,14*(1-u)+3,'#8fe0ff');g.restore()}done();
  if(b<1){g.save();fade(1-b*4);kmTag('96,000 km',420,170,s.on('Ninety-six',.45,.1),{size:96});g.restore()}vignette(.3)},
// mặt cắt làng trên lớp đá
'dat-tho'(s){const u=s.t*TAU/4.2,up=.5-.5*cos(u),dy=-46*up,m=s.on('thirty centimeters',.5,.2),z=s.on('nobody notices',1.2,.5,inOut),qn=frac(s.t/8.4+.08),ng=clamp(.55+1.2*sin(qn*TAU));bg('#8fd8e0');box(-400,-400,2800,1500,vgrad(0,700,mix('#2a2a78','#4fc0d8',ng),mix('#8a4a9a','#a8e6e0',ng),mix('#ff9a8a','#ffe8c0',ng)));
  camera(lerp(960,1150,z),lerp(560,520,z),lerp(1,2.05,z)+.03*s.p);sun(lerp(-250,2200,qn*2),420-260*sin(clamp(qn*2)*PI),62);trang(lerp(-250,2200,qn*2-1),420-250*sin(clamp(qn*2-1)*PI),52,{quang:.3,c:'#f2f4ff'});
  for(let i=0;i<4;i++)cloud(frac(rand(i+4)+s.t*.01)*2300-200,130+rand(i+9)*190,.6+.5*rand(i),'#ffffff');hills(640+dy*.3,'#6ab8a0',{amp:50,seed:41,n:7});
  // lớp đá: mỗi lớp nhô một chút khác nhau, thở chậm
  const lop=(y,k,c)=>{g.beginPath();g.moveTo(-400,1500);for(let i=0;i<=24;i++){const x=-200+i*100;g.lineTo(x,y+dy*k*(1+.25*sin(x*.002+1))+9*sin(x*.006+y))}g.lineTo(2300,1500);g.closePath();fill(c)};lop(700,1,'#5fb868');lop(722,1,'#8a5a3e');lop(790,.92,'#b06f4a');lop(880,.8,'#7a4a5e');lop(980,.62,'#5a3560');lop(1060,.4,'#3a2050');
  for(let i=0;i<26;i++){const y=745+rand(i+3)*300,x=rand(i)*2000-40;g.save();g.translate(0,dy*lerp(1,.5,(y-745)/300));rock(x,y,12+18*rand(i+7),{c:i%2?'#c98a62':'#8a5a72',seed:i});g.restore()}
  for(let k=0;k<3;k++){const q=frac(s.t/4.2+k/3);g.save();fade(.35*sin(q*PI));curve(300,1040-q*250,960,980-q*270,1620,1040-q*250,'#ffe0b0',9);g.restore()}
  g.save();g.translate(0,dy*1.12);const P=GIO.sang;for(const[x,w,h,i]of[[180,170,200,1],[370,140,150,4],[1460,160,210,3],[1640,190,160,0]])nha(x,712,w,h,i,P,ng<.4?1:0);tree(610,716,.85,{seed:2});tree(1390,714,.7,{seed:5});tree(90,716,.7,{seed:3,c:'#2a9f7a'});
  // bàn trà
  box(1056,612,188,15,'#fff2dc',6);line(1090,624,1078,716,'#c98a5c',11);line(1210,624,1222,716,'#c98a5c',11);for(const X of[968,1335]){box(X-34,652,68,12,'#c98a5c',5);line(X-24,660,X-30,716,'#8f5638',9);line(X+24,660,X+30,716,'#8f5638',9)}folk(2,985,716,.98,{pose:'sit',look:[.7,.1],smile:.7,rh:[78,-118-10*bump(frac(s.t/3),.2,.4,.6,.8)],hold(){path('M-15-26h30l-5 28h-20Z','#ff7a8a')}});folk(1,1318,716,.98,{pose:'sit',dir:-1,look:[.6,0],smile:.8,open:.3*abs(sin(s.t*5)),rh:[70,-108]});path('M1126 612v-32q24-14 48 0v32Z','#4fa8d8');curve(1174,590,1200,586,1194,606,'#4fa8d8',7);for(let i=0;i<2;i++){const q=frac(s.t*.6+i/2);g.save();fade((1-q)*.8);curve(1142+i*14,574-q*46,1156+i*14,556-q*46,1144+i*14,538-q*46,'#ffffff',6);g.restore()}g.restore();
  // thước: mốc cũ đứng yên, vạch mặt đất lên xuống
  g.save();fade(1-z);g.setLineDash([16,14]);line(640,712,1000,712,'#ffffff',5);line(640,652,1000,652,'#ffffff',5);g.setLineDash([]);arrow(770,682,770,646,'#ff3f6e',11,m);arrow(770,682,770,718,'#ff3f6e',11,m);if(m>0&&z<.5)tag(810,560,'30 cm',{p:m,size:72,b:'#c2264f'});g.restore();done();vignette(.16)}
});

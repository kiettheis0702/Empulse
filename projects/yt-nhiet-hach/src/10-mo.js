// ===== MỞ (1–7)
KZ.enter({'san-khau':{type:'wipe',dir:'up',len:.5},'giam-khao':{type:'wipe',dir:'left',len:.55},'luat':{type:'iris',x:960,y:430,len:.6},'cau-hoi':{type:'fade',len:.5}});
const MAU_NOI=[TOM,'#3aa7a0','#d8488f','#ffb23e','#5a68e0','#8a4fc0'];
KZ.film({
'noi-thung'(s){const m=s.hit('melted'),tb=s.hit('through the table'),fl=s.hit('through the floor')+.12,A=inOut((tb+.1)/.7),B=inOut((fl+.3)/.7),end=clamp((fl-.7)/1.6);
  const sh=shake(tb>0&&tb<.5?16*(1-tb*2):fl>0&&fl<.6?22*(1-fl/.6):2);const ag=s.on('Again',.18,.05);camera(960+sh[0]+110*ag*(1-A),lerp(lerp(505,960,A),1905,B)+sh[1],lerp(lerp(1.06+.2*ag*(1-A),1.0,A),1.06,B)+.04*s.p);
  phimTruong({hung:.25,san:true,vomY:640});
  // đầu bếp sau bàn
  const lo=m>0?1:.55;bep(350,1190,2.05,{soot:.75,look:[.8,A>.4?1:.15],mood:1,open:m>0?.9:.25,smile:-.5,mo:1,bong:false,lean:.05+.05*A,lh:[-86,-236],rh:m>-.1?[104,-250]:[150,-120],nga:.06*sin(T*5)});
  // bàn thép dài
  for(const x of[150,1790]){box(x-26,760,52,430,'#5c68b8');box(x+4,760,22,430,'#3f4a94')}box(120,1010,1700,26,'#6f7bd0');for(let i=0;i<5;i++){const x=760+i*210;box(x-52,960-(i%2)*16,104,52+(i%2)*16,['#ffb23e','#d8488f','#3aa7a0','#ff7a3d','#8a4fc0'][i],10);box(x-60,948-(i%2)*16,120,14,KEM2,6)}
  const hot=clamp(.45+s.t*.4),sag=lerp(26,74,smooth(s.t/1.2))+(m>0?26:0),hole=outBack(clamp(m/.28));
  // vũng súp trên mặt bàn
  const vung=clamp((m-.05)/.5);box(60,700,1800,62,'#c3cbee',14);box(60,734,1800,28,'#8b96d4',10);box(60,700,1800,10,'#eef2ff',5);
  if(vung>0){oval(1080,712,300*outCubic(vung),20*vung,'#ff6a1f');oval(1080,710,240*outCubic(vung),14*vung,'#ffb52a');oval(1080,708,150*outCubic(vung),8*vung,'#fff3a0')}
  const kg=tb>-.02;if(kg){const w=outBack(clamp(tb/.25));path(`M${1080-120*w} 700L${1080-86*w} 766L${1080+94*w} 766L${1080+124*w} 700Z`,'#2a0d2a');ring(1080,700,1,'#0000',1)}
  // sàn và hầm
  const FL=1190;box(-400,FL+8,2800,190,'#4a1838');for(let i=0;i<22;i++)poly([[-100+i*100,FL-2],[i*100,FL-2],[i*100-6,FL+34],[-106+i*100,FL+34]],i%2?KEM:'#f06a4a');box(-400,FL+34,2800,14,'#b9875a');for(let i=0;i<16;i++){box(-60+i*130,FL+48,118,64,i%2?'#8a5a3e':'#7a4c36',4);line(-50+i*130,FL+76,30+i*130,FL+80,'#6a3f2e',4)}box(-400,FL+112,2800,86,'#33204a');for(let i=0;i<9;i++)box(-20+i*240,FL+112,44,86,'#4a3060');
  const H0=FL+198;box(-400,H0,2800,1500,vgrad(H0,H0+1000,'#10424c','#0b2a3c','#07192c'));
  if(B>0){for(let i=0;i<12;i++)for(let j=0;j<7;j++){g.save();fade(.35);box(-40+i*180+(j%2)*90,H0+20+j*110,164,94,'#155460',6);g.restore()}
    line(-100,H0+70,2100,H0+70,'#e08a3a',30);line(-100,H0+62,2100,H0+62,'#ffb85e',8);for(let i=0;i<7;i++)box(120+i*300,H0+48,26,46,'#a85a26',5);line(1640,H0+70,1640,H0+900,'#3d8f96',36);line(1632,H0+70,1632,H0+900,'#66c0c4',8);
    for(let k=0;k<2;k++){box(60+k*1400,H0+300,360,18,'#7a4c36',4);for(let i=0;i<4;i++)noiHong(120+k*1400+i*82,H0+300,.26,.02*i,MAU_NOI[(i+k*2)%6],i)}
    g.save();g.beginPath();g.moveTo(1920,H0);g.quadraticCurveTo(1760,H0+20,1730,H0+200);for(let i=0;i<4;i++)g.moveTo(1920,H0),g.lineTo(1740+i*50,H0+200-i*22);for(let j=1;j<4;j++){g.moveTo(1920-46*j,H0+4);g.quadraticCurveTo(1904-30*j,H0+34*j,1920,H0+52*j)}pen('#8fd0d055',3);g.restore();
    const gl=clamp((fl-.35)/.4);glow(1080,H0+640,900,'#ff9a2a',.55*gl);
    // núi nồi thủng
    const DO=H0+880;box(-400,DO-10,2800,500,'#0a2233');box(-400,DO-10,2800,14,'#1f6a74');const row=[7,6,4,3];row.forEach((n,r)=>{for(let i=0;i<n;i++){const q=fl>.4?.03*sin(T*9+i+r)*exp(-(fl-.4)*2):0;noiHong(1080+(i-(n-1)/2)*206+(r%2)*24+20*(rand(i+r*9)-.5),DO-r*112+6,.78,(rand(i*3+r)-.5)*.5+q,MAU_NOI[(i*2+r)%6],i+r)}});
    if(gl>0){for(const[x,y,r]of[[1080,DO-430,190],[960,DO-300,120],[1230,DO-240,130],[860,DO-130,110],[1360,DO-60,120]]){const u=outCubic(clamp((fl-.4-abs(x-1080)/900)/.6));oval(x,y,r*u,26*u,'#ff6a1f');oval(x,y-3,r*.8*u,18*u,'#ffb52a');oval(x,y-5,r*.5*u,9*u,'#fff3a0')}for(let i=0;i<8;i++){const u=frac(T*.5+i*.13);g.save();fade(.8*(1-u));dot(900+i*52+30*sin(u*6+i),DO-430-u*330,8*(1-u)+3,'#ffd23a');g.restore()}}}
  // dòng súp
  if(m>0){const y1=tb<0?704:fl<.02?min(FL+10,760+2600*tb*tb+500*tb):min(H0+440,FL+10+(max(0,fl)*900+2600*fl*fl));if(y1>712||tb>=0){const n=14,p=[];for(let i=0;i<=n;i++){const y=lerp(640,y1,i/n);p.push([1080+7*sin(y*.012-T*12),y])}dongSup(p,96-14*A);
      if(tb>0&&fl<.02&&y1>=FL){oval(1080,FL,230*outCubic(clamp((tb-.5)/.5)),18,'#ff8a1f');oval(1080,FL-2,150*outCubic(clamp((tb-.5)/.5)),10,'#fff3a0')}
      if(fl>0){const w=outBack(clamp(fl/.25));for(const d of[-1,1])path(`M${1080+d*62} ${FL-4}l${d*40*w} 10l${d*8} 60l${-d*22*w} 40l${d*4} 84l${-d*30*w} 0z`,'#ff9a2a');glow(1080,FL+100,240,'#ff9a2a',.6)}
      if(y1>=H0+430)for(let i=0;i<12;i++){const u=frac(T*1.8+i/12),a=-PI*(.12+.76*rand(i));dot(1080+cos(a)*260*u,H0+440+sin(a)*200*u+240*u*u,13*(1-u)+3,VANG[i%4])}}}
  // kiềng ba chân rồi tới nồi
  for(const x of[850,1310]){line(x,520,x+(x<1080?-40:40),702,'#2a2f6e',22);line(x-5,520,x-5+(x<1080?-40:40),702,'#5a68c0',7)}line(836,520,1324,520,'#2a2f6e',18);
  noi(1080,548-(m>0&&m<.4?10*sin(m*40)*(1-m*2.5):0),1.82,{sag,hole:hole*.9,hot,mood:1,look:m>0?[0,.9]:[-.7,.2],open:m>-.05?.9:.2,smile:-.6,moHoi:1,run:m<0?1:.4,sup:1-.75*clamp(m/2.6),va:[[96,-92]]});
  if(m<.2)for(let i=0;i<3;i++){const u=frac(s.t*1.5+i/3);dot(1050+i*30,590+u*110,9,'#ffd23a')}burst(1080,706,m-.12,{n:22,r:420,size:20,dur:.7});burst(1080,760,tb,{n:20,r:360,size:18,dur:.7,grav:200});burst(1080,H0+430,fl-.45,{n:30,r:520,size:24,dur:.9,grav:120});
  done();vignette(.3)},
'san-khau'(s){const f=s.on('front-row',.7,.45,inOut),c=s.on('One chef',.5,.2),d=s.on('one dish',.5,.2),y=s.on('almost seventy',.6,.25,outBack),toi=.62*max(c,0);
  const zc=c*(1-d),zd=d*(1-clamp(y));camera(lerp(lerp(210,400,smooth(s.t/2.4)),lerp(lerp(960,470,zc),985,zd),f),lerp(lerp(500,535,smooth(s.t/2.4)),lerp(lerp(560,640,zc),660,zd),f),lerp(2.1,1.05+.5*zc+.62*zd,f));phimTruong({hung:f<.6?1:.75,toi,den:toi<.3?1:0});
  if(toi>0){denRoi(330,60,-.02,{a:.75*c,w:210,h:900});denRoi(990,60,0,{a:.75*d,w:250,h:830});for(const [x,q,yy]of[[340,c,955],[990,d,955]]){g.save();fade(.5*q);oval(x,yy,250,46,'#fff2b8');g.restore()}}
  quayBep(990,800,1,{w:620,h:190});at(990,790-26*abs(sin(d*PI)));noi(0,0,.95,{look:[-.8,-.3],mood:.5,smile:.4,va:[[-90,-70]],vung:[0,0,.03*sin(T*3)]});done();
  bep(340,960,1.12,{soot:.8,look:c>.5?[.2,-.1]:[.8,-.3],smile:1,open:c>.5?.3:.55,lh:[-150,-250+26*sin(T*7)],rh:c>.4?[120,-50]:[150,-246-24*sin(T*7)],mood:.4});
  // bảng năm hạ xuống
  if(y>0){const Y=lerp(-260,265,y),v=s.hit('almost seventy'),n=min(2026,1958+floor(68*smooth(clamp((v-.15)/1.3))));at(1535,Y);line(-190,-120,-190,-700,'#8f9bff',7);line(190,-120,190,-700,'#8f9bff',7);box(-270,-122,540,250,CHAM3,26);box(-256,-108,512,222,TOM,20);box(-236,-90,472,186,'#1c1147',14);for(let i=0;i<12;i++)dot(-240+i*43.6,-99,6,L0(T*6,3)===i%3?'#fff6c0':'#ffb23e');text(0,6,String(n),150,{c:'#ffd86e',w:900,qa:Y>150});done()}
  // cần cẩu máy quay
  const cx=lerp(-300,2350,clamp((s.t-2.3)/3.2));if(cx<2300){line(cx-60,1200,cx+240,330,'#0b0d33',34);mayQuay(cx+250,320,1.05,{rot:.12+.06*sin(T)})}
  done();
  // hàng ghế đầu: bạn cầm hộp bắp rang
  const u=outCubic(f);if(u>0){at(0,(1-u)*400);dauKhan(1100,{hung:.7,n:8});path('M690 1200C700 1010 1220 1010 1230 1200Z','#0b0c34');for(const x of[800,1120])line(x,1200,x+(x<960?70:-70),985,'#f0a878',64);path('M850 1100L828 880H1092L1070 1100Z',KEM);for(let i=0;i<4;i++)path(`M${844+i*68} 880h34l-4 220h-30z`,TOM);for(let i=0;i<17;i++)dot(850+i*14,872-16*(i%3)-(i%5)*5,21,i%3?'#fff0b8':'#ffd86e');for(const d of[-1,1])oval(960+d*122,1000,30,44,'#f0a878',d*.2);const j=frac(s.t*.7);if(j<.5)dot(960+60*j,850-180*sin(j*TAU),17,'#fff0b8');done()}
  if(f<1){g.save();fade(1-f);dauKhan(1120,{hung:1,n:7});g.restore()}vignette(.26)},
'mon-an'(s){const n=s.on('Not all',.5,.2),b=s.on('Just one',.75,.2,inOut),ct=s.on('power a city',1.0,.25),e=s.hit('power a city');
  camera(960+20*sin(s.t),lerp(540,560,b),1.02+.05*s.p+.1*b);bg('#0e1246','#3b2a86','#a0408a','#ff8a5a');stars({n:90,a:.8});
  // cửa phim trường mở ra thành phố
  city(830,{c:'#2a2a72',win:'#ffe07a',n:15,h:470,seed:3,lit:.02+.8*ct,dx:0});if(ct>0)glow(960,760,1000,'#ffd86e',.35*ct);city(860,{c:'#1b1c58',win:'#ffc24a',n:11,h:270,seed:9,lit:.02+.85*ct});
  for(const d of[0,1]){const x=d?1660:-60;box(x,-40,330,980,TOM2);for(let i=0;i<5;i++)box(x+i*66,-40,33,980,TOM);box(d?x:x+306,-40,24,980,DONG)}gian(60);
  box(-100,850,2120,300,'#f06a4a');for(let i=0;i<14;i++)poly([[i*160-100,850],[i*160-20,850],[i*200-300,1100],[i*200-400,1100]],KEM);box(-100,846,2120,12,DONG);
  // mặt trời thu nhỏ chui vào bát
  const R=lerp(430+8*sin(T*3),58,b),X=lerp(760-70*n*(1-b),1010,b),Y=lerp(420,694,b)-240*sin(b*PI)*.5;
  quayBep(1010,830,1,{w:560,h:210});if(b<1)matTroi(X,Y,R,{look:[.7,.1],smile:n>.3?-.4:.9,open:n>.3?.3:.5,mood:n>.3?.8:.2});
  if(b>.55)batSup(1010,826,1.15,{sang:clamp((b-.55)/.45)});
  const pu=(1-n)*(1-b);bep(lerp(lerp(1420,1330,n),1430,b),1010,1.45,{dir:-1,soot:.6,look:b>.6?[.6,.1]:[.7,-.4],lean:-.02+.16*(1-b)*(.6+.4*sin(T*6)*pu),lh:b>.6?[-120,-60]:[132,-200],rh:b>.6?[176,-150-26*abs(sin(T*5))*ct]:[150,-150],smile:b>.6?1:-.4,open:b>.6?.35*ct:.3,mood:b>.6?.5:-.7,mo:1-b,trTruoc:b<.6,bl:1,br:b>.6?1:-1});
  if(ct>0)rays(1010,700,{c:'#ffe07a',a:.12*ct,r:1200});burst(1010,690,s.hit('Just one')-.55,{n:18,r:300,size:16});
  // khán giả nhỏ reo ở mép dưới
  dauKhan(1130,{n:10,hung:.2+.7*ct});done();vignette(.24)},
'giam-khao'(s){const l=s.on('light bulb',.8,.55,inOut),pr=s.hit('pretty'),pi=s.on('She does',.6,.1),day=s.on('pretty',.5,-.12,inCubic),e=s.on('eats electricity',.7,.3),ee=s.hit('eats electricity');
  camera(lerp(1130,960,l)+30*e,lerp(800,520,l)-20*e,lerp(2.0,1.04,l)+.16*e);bg('#5c1148','#a02040');remNhung({c:'#c93434',n:15,h:900});
  for(const x of[250,1670]){line(x,640,x,1100,DONG2,22);line(x-5,640,x-5,1100,DONG,8);path(`M${x-120} 640L${x-70} 500H${x+70}L${x+120} 640Z`,KEM);path(`M${x+20} 500H${x+70}L${x+120} 640H${x+30}Z`,KEM2);glow(x,650,330,'#ffd86e',.5)}
  for(let i=0;i<9;i++){path(`M${i*240-60} -30Q${i*240+60} 150 ${i*240+180} -30Z`,'#e8452f');curve(i*240-60,0,i*240+60,150,i*240+180,0,DONG,12)}
  const go=max(0,sin(T*7))*(1-pi)*14;const fx=pr>-.1?clamp((pr+.1)/.22):0,px=lerp(lerp(2150,1330,outCubic(pi)),2300,day);
  denGK(940,850,1.24,{nghieng:.05*sin(T*.8)+.05*e,look:e>.2?[.2,.9]:pi>.2?[.9,.75]:[.1,.35],lid:e>.3?0:.42,mood:e>.3?.9:-.6,smile:e>.3?.9:-.3,open:e*.55,them:e,lh:[-172,-22-go],rh:pr>-.15&&day<1?[lerp(170,232,fx),lerp(-24,-52,fx)]:[172,-24-max(0,sin(T*7+1.2))*(1-pi)*14]});
  banGK(960,850,1.28,{});
  if(pi>0&&day<1){at(px,824,.1*day,1.15);oval(0,4,150,24,'#c9d2f0');oval(0,-2,150,22,'#ffffff');oval(0,-4,104,13,'#e3e9fb');path('M-70-6C-76-90-20-120 0-120C20-120 76-90 70-6Z','#ff8fb8');path('M-70-6C-50-40 50-40 70-6Z','#ffd0e2');for(let i=0;i<5;i++){at(-54+i*27,-70-24*sin(i*.8),i*.4);for(let k=0;k<5;k++)oval(cos(k*TAU/5)*13,sin(k*TAU/5)*13,10,7,i%2?'#ffd23a':'#ffffff',k*TAU/5);dot(0,0,7,TOM);done()}path('M0-120C-30-170-60-160-66-190C-20-186 0-160 0-120Z','#46b070');path('M4-120C20-176 54-172 70-196C66-156 34-130 4-120Z','#2f8f5a');for(let i=0;i<4;i++)spark(-120+i*80,-150-26*(i%2),14*(.6+.4*sin(T*6+i)),'#fff7c0',T);done()}
  if(e>0){const q=lerp(-300,560,outBack(e));at(q,822,0,1.2);oval(0,4,170,26,'#c9d2f0');oval(0,-2,170,24,'#ffffff');for(let i=0;i<6;i++)tiaDien(-90+i*36,-56-18*(i%2)-10*abs(sin(T*8+i)),.8,{r:-.3+i*.12});glow(0,-70,240,'#ffe14a',.55+.2*sin(T*18));done()}
  done();vignette(.32,'#2a0626')},
'luat'(s){const v=s.on('give back',.6,.2),k=s.on('whole kitchen',.7,.2),x=s.on('Only the extra',.7,.25),lt=s.on('light her up',.6,.1),h=s.hit('light her up');
  const q1=v*(1-k),q2=k*(1-x),q3=x;camera(lerp(lerp(lerp(700,1150,v),900,k),1250,q3),lerp(lerp(lerp(560,552,v),545,k),535,q3)-8*sin(s.t),lerp(lerp(lerp(1.34,1.17,v),1.06,k),1.18,q3)+.02*sin(s.t*.8));bg('#ffe9c2','#ffd9a0');for(let i=0;i<14;i++)for(let j=0;j<8;j++)dot(70+i*140+(j%2)*70,60+j*140,6,'#f5c27e');
  if(lt>0)rays(1610,430,{c:'#ffd23a',a:.4*lt,r:1100});
  for(const[x,y,r]of[[150,930,.2],[620,960,-.1],[1010,930,.15],[1290,130,-.2],[330,120,.1]]){at(x,y,r);box(-54,-8,108,16,'#f0c488',8);dot(54,0,30,'#f0c488');dot(-54,0,18,'#f0c488');done()}
  box(470,250,860,560,'#e9b978',46);box(456,232,860,560,CHAM,46);box(456,232,860,90,CHAM2,46);box(456,290,860,40,CHAM2);clip(()=>g.roundRect(456,232,860,560,46),()=>{box(456,650,860,160,'#f06a4a');for(let i=0;i<8;i++)poly([[470+i*120,650],[530+i*120,650],[500+i*140,800],[430+i*140,800]],KEM);for(let i=0;i<5;i++){const xx=520+i*180;line(xx,232,xx,300+20*(i%2),'#8f9bff',5);path(`M${xx-44} ${340+20*(i%2)}Q${xx} ${270+20*(i%2)} ${xx+44} ${340+20*(i%2)}Z`,[TOM,DONG,'#3ac0b0','#d8488f',TOM][i]);glow(xx,350+20*(i%2),90,'#ffe07a',.5)}box(490,440,170,220,'#7fd6e8',14);box(500,452,150,90,'#b5ecf6',8);box(500,552,150,98,'#a0e2ef',8);box(640,480,8,40,CHAM,4);box(640,580,8,40,CHAM,4)});
  if(k>0){g.save();g.setLineDash([34,22]);g.lineDashOffset=-T*60;g.beginPath();g.roundRect(436,212,900,600,56);g.globalAlpha*=k;pen('#f2245f',12);g.restore()}
  bep(735,770,.72,{soot:.4,look:[.7,.3],rh:[150+10*sin(T*5),-150],smile:.7});quayBep(990,690,.62,{w:620,h:150});noi(1000,682,.72,{look:[.4,-.2],mood:.2,smile:.6,run:.3});
  // tia điện đi vào: 4 mỗi lượt
  const V=(u,a,b)=>quad(a,[(a[0]+b[0])/2,a[1]-150],b,u);capDien([[-60,560],[120,610],[300,560],[470,570]],44,{c:'#4b3a6a',sang:1});for(let i=0;i<4;i++){const u=frac(s.t*.42+i/4);tiaDien(lerp(-40,470,u),500-60*sin(u*PI)-0,.9*sin(min(1,u*6)*PI/2)*(1-smooth((u-.88)/.12)),{r:.1*sin(T*5+i),c:'#5fd8ff'})}
  // món ăn trả ra: 4 xanh bù lại + phần dư vàng
  if(v>0)for(let i=0;i<5;i++){const u=frac(s.t*.42+i/5),du=i===4,q=V(u,[1010,520],du?[1590,470]:[1500,860]);const a=v*sin(min(1,u*6)*PI/2)*(1-smooth((u-.9)/.1));if(du&&x<=0)continue;tiaDien(q[0],q[1],(du?1.35:.9)*a,{r:.1*sin(T*5+i),c:du?'#ffd21f':'#5fd8ff'})}
  if(v>0){at(1500,900,0,outBack(v));path('M-120-70H120L96 70H-96Z','#3aa7a0');path('M40-70H120L96 70H50Z','#237a78');box(-132,-84,264,26,'#7fd6cf',10);const N=min(4,1+L0(s.t*1.2,5));for(let i=0;i<4;i++)tiaDien(-72+i*48,-10,.6,{c:'#5fd8ff'});done()}
  const L=lt*(1);at(1610,640,0,.98);if(x>0||true){denGK(0,0,.92,{lit:L,lid:lerp(.42,0,L),smile:lerp(-.3,1,L),open:.4*L,mood:lerp(-.5,.9,L),look:[-.7,L>.3?0:.4],lh:[-130,-20],rh:L>.3?[150,-300]:[130,-20],them:x*(1-L)});box(-190,-10,380,34,KEM,12);box(-170,20,340,60,TOM,10)}done();
  done()},
'chua-sang'(s){const D=max(.6,s.at('never lit')-.15),k=clamp(s.t/D)*2,f=L0(k,3),u=f<2?frac(k):0,no=s.on('Not once',.7,.2,inOut),nv=s.hit('never lit');
  if(no<1){
  if(f===0){ // thời gỗ lửa: máy đặt thấp dưới đĩa, giám khảo sừng sững
    bg('#5a2f16','#c98a42','#f0c880');camera(960+20*u,540,1.05,-.07+.02*u);for(let i=0;i<7;i++){box(i*330-150,-300,90,1600,'#7a4a22');box(i*330-150,-300,24,1600,'#a06a34')}box(-300,120,2600,70,'#6a3c1a');for(let i=0;i<4;i++){glow(200+i*520,80,240,'#ffd86e',.6);flame(200+i*520,110,.6,{seed:i})}
    const n0=sin(clamp(u*1.6)*PI);denGK(600,1190,2.15,{look:[.9,.5],lid:.42,mood:-.6,smile:-.45,open:.3*n0,nghieng:.05,lh:[-150,-20],rh:[196,-150-70*n0],cam:()=>{line(0,14,34,-64,'#dfe6fa',10);oval(42,-84,18,26,'#dfe6fa',.4)}});
    at(1430,960+16*sin(T*2),0,2.1);oval(0,16,240,40,'#4a2410');oval(0,0,236,40,'#e9c890');oval(0,-6,190,26,'#c79a5e');for(let q=0;q<4;q++){g.beginPath();g.ellipse(0,-34-q*24,120-q*16,30-q*4,0,0,TAU);pen(q%2?'#a86a34':'#d9984e',28)}for(let i=0;i<3;i++)curve(-60+i*60,-150,-80+i*60+20*sin(T*2+i),-190,-60+i*60,-230,'#fff2d888',10);done();done()}
  else if(f===1){ // nhìn thẳng từ trên xuống bàn tròn
    bg('#0f5a66');camera(960,540,1.0+.1*u,.1-.14*u);for(let i=-3;i<14;i++)for(let j=-2;j<9;j++)if((i+j)%2===0)box(i*170,j*170,170,170,'#147682');dot(800,620,560,'#0a3a44');dot(800,600,550,'#e8f4ee');dot(800,600,510,'#ff8a5a');dot(800,600,480,'#fff2d8');for(let i=0;i<8;i++){at(800+cos(i*TAU/8+.4)*380,600+sin(i*TAU/8+.4)*380,i);oval(0,0,60,60,'#ffffff');oval(0,0,40,40,['#ffd23a','#5ac0a0','#d8488f'][i%3]);done()}
    dot(700,640,212,'#00000022');dot(690,625,205,'#ffffff');dot(690,625,160,'#dfe6f6');for(let i=0;i<5;i++){g.beginPath();g.arc(690,625,120-i*22,.4+i,4.6+i);pen(i%2?'#ffd0a0':'#e8683a',26)}
    // giám khảo thấy từ đỉnh đầu
    const X=1330,Y=330;at(X,Y,2.45);oval(0,30,330,170,'#7a1a5c');oval(0,16,318,156,'#a82a78');for(let i=0;i<18;i++){const a=i/18*TAU;oval(cos(a)*188,sin(a)*188,44,30,i%2?KEM:'#f0d6ae',a)}done();const hx=lerp(980,840,sin(clamp(u*1.5)*PI)),hy=lerp(520,570,sin(clamp(u*1.5)*PI));limb(X-190,Y+60,hx,hy,250,250,1,'#8f2369',90);dot(hx,hy,48,KEM);line(hx,hy,hx-110,hy+50,'#8fa2d0',18);oval(hx-130,hy+58,42,28,'#dfe6fa',-.4);limb(X+60,Y+240,1240,840,220,220,-1,'#8f2369',90);dot(1240,840,48,KEM);
    dot(X,Y,172,'#4a5599');dot(X-10,Y-12,158,'#6f7cc0');dot(X-40,Y-50,90,'#8b98dc');g.beginPath();for(let i=0;i<60;i++){const a=i/59*TAU*3;g.lineTo(X+cos(a)*(18+i*.5)+20,Y+sin(a)*(18+i*.5)+20)}pen('#2f376e',8);for(const d of[-1,1]){at(X-118+d*46,Y+118+d*46,PI/4);oval(0,0,52,14,DONG);oval(0,0,40,7,'#fff6d8');done()}done()}
  else{ // cận cặp kính, món hồng phản chiếu trong mắt
    const m=clamp(nv+.15);bg('#4a5599','#6f7cc0');camera(960+30*sin(s.t),540,1.02+.14*smooth(m/1.6));for(let i=0;i<5;i++){g.save();fade(.3);line(-100+i*520,-100,-300+i*520,1200,'#8b98dc',90);g.restore()}
    for(const d of[-1,1]){const x=960+d*430;dot(x,560,330,'#3a4585');eye(x,560,290,{look:[-d*.25,.55-.35*smooth(m*1.4)],lid:.5+.12*sin(s.t*2),lidc:'#5561a8',shut:m>.75&&m<.95?1:0});g.save();fade(.95);for(let q=0;q<10;q++){const a=q/10*TAU+T;line(x-d*70+cos(a)*46,650+sin(a)*46,x-d*70+cos(a)*84,650+sin(a)*84,'#ff7ab0',12)}dot(x-d*70,650,40,'#ffb0da');g.restore();ring(x,560,342,'#b5661f',44);ring(x-4,555,342,DONG,30);g.beginPath();g.arc(x,560,342,PI*1.1,PI*1.5);pen('#ffe9a0',12);for(let i=0;i<4;i++)line(x+d*(300+i*14),380+i*46,x+d*(400+i*20),320+i*50,'#1b0b3a',18);line(x-250,200-(d<0?30:-30)*-1,x+250,200+(d<0?30:-30)*1,'#1b0b3a',34)}curve(860,540,960,470,1060,540,DONG,34);done()}
  vignette(.28)}
  if(no>0){g.save();g.beginPath();g.rect(-60,1120*(1-no)-40,2100,1300);g.clip(); // còn mình bà giữa rạp tối, ánh viền từ sau lưng
    bg('#0a0a30','#15144a');const o2=s.hit('Not once');camera(lerp(1010,1100,smooth(o2/2)),540,1.04+.12*smooth(o2/2.4));for(let i=0;i<7;i++){box(i*330-200,-100,120,1300,'#10103c')}g.save();fade(.55);poly([[1500,-80],[1640,-80],[1820,1100],[960,1100]],vgrad(-80,1100,'#5a78e0','#5a78e000'));g.restore();glow(1360,520,430,'#4a68e0',.6);
    box(-400,900,2800,400,'#0c0c34');box(-400,894,2800,8,'#3a4aa0');banGK(1310,860,.8,{nia:false});denGK(1310,860,.95,{look:[-.2,.1],lid:.5,mood:-.5,smile:-.35,shut:o2>.9&&o2<1.06||o2>1.2&&o2<1.36?1:undefined});vienGK(1310,860,.95,1);
    // chồng đĩa đã nếm
    for(let c=0;c<3;c++)for(let i=0;i<13-c*4;i++){const x=300+c*230+8*sin(i*2+c),y=900-i*27;oval(x,y,100,20,'#1c1f5c');g.beginPath();g.ellipse(x,y-3,98,17,0,PI*1.35,PI*2.02);pen('#6a86f0',5)}
    done();vignette(.32,'#04041c');g.restore()}},
'cau-hoi'(s){const w=s.on('And why',.7,.2,inOut),q=s.on('so hard',.5,.2),lv=s.hit('leave the kitchen');camera(lerp(620,1730,w),lerp(590,560,w),lerp(1.2,1.14,w)+.03*s.p);
  bg('#12305e','#1f6f86');for(let i=0;i<24;i++)for(let j=0;j<9;j++){g.save();fade(.22);box(i*120+(j%2)*60-60,j*120,112,112,'#2f94a4',8);g.restore()}
  // giá treo xoong chảo
  line(40,150,1080,150,DONG2,20);line(40,144,1080,144,DONG,8);for(let i=0;i<7;i++){const x=110+i*145,sw=.08*sin(T*1.4+i);at(x,150,sw);line(0,0,0,60,'#c8d2ee',7);if(i%3===0){line(0,56,0,150,'#8b98c8',14);dot(0,196,56,'#4a5599');dot(-6,190,42,'#6a76bd');if(i===3){dot(6,200,20,'#12305e')}}else if(i%3===1){at(0,150,PI);va(0,0,.6,0);done()}else{noiHong(0,190,.42,0,MAU_NOI[i%6],i)}done()}
  box(-200,900,3000,300,'#f06a4a');for(let i=0;i<24;i++)poly([[i*150-300,900],[i*150-225,900],[i*170-560,1130],[i*170-645,1130]],KEM);box(-200,892,3000,14,DONG);
  // cửa EXIT giăng mạng nhện
  const X=1575;box(X-190,290,380,620,'#0c2148',10);box(X-166,316,332,594,'#c93434',6);box(X-166,316,332,594,'#c93434');path(`M${X+40} 316H${X+166}V910H${X+70}Z`,'#a02232');for(const y of[350,620])box(X-130,y,260,230,'#e8583a',10);box(X-116,364,232,200,'#7fd6e8',8);path(`M${X-116} 520L${X+60} 364H${X+110}L${X-116} 564Z`,'#b5ecf6');dot(X+126,640,17,DONG);
  box(X-120,196,240,82,'#0b5a3a',14);box(X-112,204,224,66,'#22c06a',10);glow(X,238,230,'#3cff9a',.35+.12*sin(T*3));text(X,240,'EXIT',50,{c:'#ffffff',w:900});
  g.save();for(let k=0;k<2;k++){const sx=k?1:-1,ox=X+sx*190,oy=290;g.beginPath();for(let i=0;i<6;i++){const a=(k?PI:0)+(k?-1:1)*(.12+i*.26);g.moveTo(ox,oy);g.lineTo(ox+cos(a)*330,oy+sin(a)*330)}for(let j=1;j<6;j++){for(let i=0;i<6;i++){const a=(k?PI:0)+(k?-1:1)*(.12+i*.26),r=58*j;i?g.quadraticCurveTo(ox+cos(a+(k?.13:-.13))*r*.86,oy+sin(a+(k?.13:-.13))*r*.86,ox+cos(a)*r,oy+sin(a)*r):g.moveTo(ox+cos(a)*r,oy+sin(a)*r)}}pen('#e8f4ffcc',4)}g.restore();
  const sy=560+70*sin(T*1.1);line(X-60,316,X-60,sy,'#e8f4ff',3);dot(X-60,sy+16,20,'#2a1746');dot(X-60,sy+38,13,'#2a1746');for(const d of[-1,1])for(let i=0;i<4;i++)curve(X-60+d*14,sy+12+i*6,X-60+d*44,sy-10+i*12,X-60+d*40,sy+24+i*13,'#2a1746',5);eyes(X-60,sy+36,5,{gap:2.6});
  // thợ bếp xếp hàng đi vào, ngược chiều cửa ra
  if(w>0)for(let i=0;i<3;i++){const x=2570-i*225-190*w*outCubic(clamp((s.hit('And why')+.2)/4.5));bep(x,985,.86+.04*i,{dir:-1,soot:0,di:(s.t*110),look:[.6,.1],smile:1,mood:.3,trTruoc:true,bl:1,lh:[96,-140],rh:[116,-136]});noi(x-104,875,.42,{c:MAU_NOI[i+1],look:[-.5,0],mood:.4,smile:.7})}
  // đầu bếp ngồi trên nồi úp
  const nod=.05*sin(T*2);at(560,985);at(0,-118,PI,.92);noi(0,0,1,{sup:0,mat:false,c:TOM});done();path('M-44-120L-20-134L10-124L40-136L52-112L10-104Z','#1b0c2c');done();
  bep(560,985,1.28,{ngoi:true,bob:30,soot:.95,look:q>.5?[.3,-.8]:[.5,.5],mood:.9,smile:-.35,dau:nod,lh:[-60,-268-8*sin(T*9)*1],rh:[96,-70],nga:.02,bong:false,bl:-1});
  // khói mũ thành dấu hỏi
  if(q>0&&w<.9){g.save();fade(q*(1-w));at(840,430+8*sin(T*2),.05*sin(T*1.6),q);g.beginPath();g.arc(0,-60,72,PI*.95,TAU+PI*.35);g.quadraticCurveTo(10,34,4,66);pen('#d9f4ff',38);g.beginPath();g.arc(-6,-66,66,PI*1.0,PI*1.6);pen('#ffffff',14);dot(4,128,24,'#d9f4ff');done();g.restore()}
  done();vignette(.3)}
});

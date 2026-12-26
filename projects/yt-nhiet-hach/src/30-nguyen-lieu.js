// ===== ĂN GIAN: NGUYÊN LIỆU, LỬA, PLASMA (17–24)
KZ.enter({'nguyen-lieu':{type:'wipe',dir:'down',len:.5},'de-dinh':{type:'cut'},'lua':{type:'push',dir:'left',len:.5},'nhiet-ke':{type:'fade',len:.4},'plasma':{type:'zoom',x:960,y:640,len:.55},'nguoi':{type:'wipe',dir:'left',len:.5},'cau-do':{type:'iris',x:960,y:480,len:.6}});
const KEM3=['#ffb23e','#ff5fa0','#7a5bd8','#36b8b0','#ff7a4a','#5a7bff'];
// hũ nguyên liệu thủy tinh
function huGiaVi(x,y,s,c,o={}){at(x,y,0,s);softShadow(0,2,86,12,.25);box(-70,-170,140,170,'#ffffff66',26);clip(()=>g.roundRect(-62,-162,124,154,20),()=>{box(-70,-110+(o.voi||0),140,130,c);for(let i=0;i<9;i++)dot(-50+rand(i)*100,-100+(o.voi||0)+rand(i+4)*90,9,i%2?lite(c,.3):dark(c,.15));box(26,-170,44,180,dark(c,.4)+'33')});box(-56,-150,14,110,'#ffffffaa',7);if(o.nap!==false){box(-62,-200,124,36,DONG,8);box(-62,-176,124,12,DONG2,4)}done()}
// một nguyên tử: nhân + quỹ đạo + electron. tan=0..1 electron rời
function nguyenTu(x,y,r,i,tan=0,rung=0){const a=T*2.4+i*1.3,rx=rung*r*.25*sin(T*41+i*3),ry=rung*r*.25*cos(T*37+i*5);if(tan<1){g.save();fade(.75*(1-tan));g.beginPath();g.ellipse(x+rx,y+ry,r*1.75*(1+tan),r*.9*(1+tan),.5+i,0,TAU);pen('#9fb4ff',r*.1);g.restore()}hat(x+rx,y+ry,r*.62,'p',{mood:rung>.1?.9:.1,smile:rung>.1?-.6:.5,open:rung>.1?.7:0,look:[.3,rung>.1?-.5:.2]});
  const q=.5+i,ex=cos(a)*r*1.75,ey=sin(a)*r*.9,X=ex*cos(q)-ey*sin(q),Y=ex*sin(q)+ey*cos(q);return[x+rx+X,y+ry+Y]}
// bộ mặt của đám plasma. k: hiền → dữ → sợ
function matPlasma(x,y,r,o={}){const {look=[0,0],mood=-1,smile=.5,open=.5,c='#4a0a50',mh=0}=o;eyes(x,y-r*.12,r*.17,{gap:2.7,look,shut:o.shut??blink(T,3)});for(const d of[-1,1]){line(x+d*r*.1,y-r*(mood<0?.3:.46),x+d*r*.42,y-r*(mood<0?.48:.34),c,r*.075)}mouth(x,y+r*.3,r*.5,{smile,open,c});if(mh>0)for(let i=0;i<5;i++){const u=frac(T*.9+i/5);g.save();fade(mh*sin(u*PI));at(x+(i%2?1:-1)*r*(.62+.1*i%.3),y-r*.5+u*r*.9,0,r/160);path('M0-22C12-4 14 8 0 14C-14 8-12-4 0-22Z','#9fe9ff');done();g.restore()}}
KZ.film({
'nguyen-lieu'(s){const m=s.on('Cheat number one',.6,.25,outBack),b=s.on('better ingredients',.6,.2),d=s.hit('deuterium'),t=s.hit('tritium'),z=s.on('Two heavy',.8,.3,inOut);
  const soi=z*(1-inOut(clamp((d+.35)/.55))),het=clamp((d+.2)/.4);camera(lerp(lerp(1040,960,z),1130,soi),lerp(lerp(530,560,z),470,soi),lerp(1.12,1,z)+.75*soi+.03*s.p);bg('#8fe0c4','#43b8a4');for(let i=0;i<9;i++)for(let j=0;j<6;j++){g.save();fade(.35);path(`M${i*240+(j%2)*120-60} ${j*200}l60 60l-60 60l-60-60Z`,'#c3f2dc');g.restore()}
  box(-200,930,2400,300,'#1d6a6e');box(-200,922,2400,18,DONG);
  // tủ
  at(1130,0);box(-560,70,1120,870,'#0f4a55',18);box(-530,100,1060,810,'#17616a',10);if(b>0){g.save();fade(b);glow(0,500,700,'#fff3a8',.75);rays(0,500,{n:18,c:'#fff7c8',a:.22*b,r:900});g.restore();}
  for(let r=0;r<3;r++){const y=330+r*270;box(-530,y,1060,22,'#0c3a46');for(let i=0;i<7;i++){if(r===1&&(i===1||i===2||i===4||i===5))continue;huGiaVi(-450+i*150,y,.86+.1*rand(i+r),KEM3[(i*2+r)%6],{voi:30*rand(i*3+r)})}}
  if(het>0)box(-530,100,1060,810,'#0b2f3acc'.slice(0,7)+(floor(150*het)).toString(16).padStart(2,'0'),10);const lk=soi*.05;const nD=d>-.1?clamp((d+.1)/.3):0,nT=t>-.1?clamp((t+.1)/.3):0;huGiaVi(-225,600,1.35,'#ff7a5a',{nap:nD<=0,voi:nD*70});huGiaVi(225,600,1.35,'#ff5fa0',{nap:nT<=0,voi:nT*70});
  if(nD<1&&d<0)nhan(-225+soi*8*sin(T*9),510-26*abs(sin(T*6))*soi,lerp(34,46,soi),'D',{look:[.6,-.1],smile:.9,open:.5*soi,rot:soi*.2*sin(T*5)});if(nT<1&&t<0)nhan(225+(1-0)*soi*8*sin(T*8+2),510-26*abs(sin(T*6.6+1))*soi,lerp(34,46,soi),'T',{look:[-.6,-.1],smile:.9,open:.5*soi,rot:soi*.2*sin(T*5.5)});
  for(const[k,x]of[[d,-225],[t,225]])if(k>-.1&&k<1){const u=clamp((k+.1)/1);at(x+u*120*Math.sign(x),360-460*sin(u*PI*.8),u*9);box(-84,-24,168,48,DONG,8);done()}
  // cánh cửa mở toang
  for(const q of[-1,1]){const w=lerp(530,-150,m);g.save();g.translate(q*530,0);const x=q>0?-w:0;poly([[0,100],[-q*w,100-(m)*50*(w<0?1:0)],[-q*w,910+(m)*50*(w<0?1:0)],[0,910]],q>0?'#e8583a':TOM);if(w>120){poly([[-q*w*.12,150],[-q*w*.88,150],[-q*w*.88,860],[-q*w*.12,860]],'#ff7a55');dot(-q*w*.93,500,18,DONG)}g.restore()}done();
  // đầu bếp kéo cửa
  bep(lerp(385,265,z),1010,1.4,{soot:.55,look:[.9,-.1],smile:1,open:b*.5,mood:.6,rh:[150+20*m,-210],lh:[-110,-60],br:1});
  // hai ngôi sao nhảy ra
  for(const[k,x,kind,r,nm,c]of[[d,690,'D',112,'DEUTERIUM','#b3262b'],[t,1510,'T',118,'TRITIUM','#8a1f7a']])if(k>-.1){const u=clamp((k+.1)/.65),sx=1130+(kind==='D'?-225:225),X=lerp(sx,x,u),Y=lerp(500,640,u)-330*sin(u*PI),nay=u>=1?abs(sin(T*4.4+(kind==='T'?1.2:0)))*34:0;softShadow(x,820,190*u,24,.4*u);nhan(X,Y-nay,lerp(34,r,outCubic(u)),kind,{rot:u<1?u*TAU:0,smile:1,open:.55+.3*sin(T*4),mood:.5,look:[kind==='D'?.5:-.5,-.1],lac:.08});tag(x,905,nm,{p:clamp((k-.45)/.35),size:62,b:c,r:kind==='D'?-.03:.03});burst(sx,430,k,{n:18,r:300})}
  done();vignette(.18,'#0a3a3a')},
'de-dinh'(s){const he=s.hit('helium'),f=s.hit('one neutron'),gan=s.hit('far more easily'),en=s.on('most of the energy',.6,.2),ch=s.on('one neutron',1,.1,inOut);const u=clamp((s.t+.1)/(max(.3,s.t-gan)+.1)),A=inCubic(u),ep=smooth(clamp((he+1.1)/1.0)),om=he<-.05;const sh=shake(he>0&&he<.5?22*(1-he*2):0);
  bg(mix('#ff8ab0','#1a1a6e',ch),mix('#ffc27a','#6a2aa0',ch));if(ch<1){g.save();fade(1-ch);rays(960,540,{n:20,c:'#ffffff',a:.25});for(let i=0;i<12;i++){const u=frac(T*.25+i/12);at(140+rand(i)*1640,1100-u*1150,.3*sin(T+i),.6+.7*rand(i+3));path('M0 46C-70-4-52-56-18-48C-6-44 0-32 0-26C0-32 6-44 18-48C52-56 70-4 0 46Z','#ffffff88');done()}g.restore()}
  if(ch>0){g.save();fade(ch);stars({n:90,dx:-s.t*900});g.restore();speedLines({n:40,a:.4*ch,c:'#ffd86e',sp:3.4,len:460})}
  camera(960+sh[0],540+sh[1],lerp(1.02+.05*sin(s.t*.7),1.3,ep*(om?1:0))*(om?1:lerp(1.3,1,smooth(clamp((he+.05)/.5)))));
  if(om){const gap=gan<0?lerp(700,212,A):lerp(212,140,ep)+(1-ep)*10*sin(T*7),b=gan>0?abs(sin(T*7))*16*(1-ep):0;glow(960,540,420*A,'#fff3b0',.8);for(let i=0;i<3;i++)if(u>0&&u<1)for(const d of[-1,1])line(960+d*(gap+240),440+i*90,960+d*(gap+420+40*i),440+i*90,'#ffffff',12);
    nhan(960-gap,560-b,150,'D',{smile:1,open:.7,mood:.6,look:[.9,0],rot:.18*A+.16*sin(T*3.5)*clamp(gan)});nhan(960+gap,560-b,152,'T',{smile:1,open:.7,mood:.6,look:[-.9,0],rot:-.18*A,shut:gan>.1&&ep<.5?.9:undefined});shock(960,540,gan,{r:560,dur:.6});if(gan>0)for(let i=0;i<7;i++){const v=frac(gan*.7+rand(i*3)),X=640+i*106+30*sin(T*2+i);g.save();fade(sin(v*PI)*(1-ep));at(X,340-v*280,.2*sin(T*3+i),.8+.7*rand(i+2));path('M0 46C-70-4-52-56-18-48C-6-44 0-32 0-26C0-32 6-44 18-48C52-56 70-4 0 46Z','#f2245f');done();g.restore()}}
  else{const X=lerp(960,-620,inOut(clamp((f-.05)/.95))),nx=f<0?lerp(960,1150,outBack(clamp((he)/.4))):lerp(1150,1090,ch)+90*sin(clamp(f/2)*PI)+30*sin(T*2),ny=560+34*sin(T*2.6);
    // heli ở lại, xách túi con
    if(X>-400){nhan(X,560,140,'He',{smile:.8,look:[.9,-.1],rot:.06*sin(T*3)});at(X-60,790,.1*sin(T*3));path('M-50 0C-70-60-20-70 0-80C20-70 70-60 50 0Q0 24-50 0Z','#ffd23a');tiaDien(0,-26,.4,{c:'#ff8a1f'});done()}
    // nơtron vác bao năng lượng khổng lồ
    const k=f>.1?outBack(clamp((f-.1)/.5)):0;if(k>0){const bx=nx-190,by=ny-170+12*sin(T*9);glow(bx,by,560*k,'#ffd23a',.8);for(let i=0;i<8;i++){const v=frac(T*1.4+i/8);g.save();fade(1-v);dot(bx-220-v*900,by+(rand(i)-.5)*380,20*(1-v)+5,i%2?'#ffe75e':'#ff9a3a');g.restore()}
      at(bx,by,-.12+.05*sin(T*9),k*1.25);path('M-190 40C-240-120-120-210 10-196C150-200 226-90 176 50C140 160-140 170-190 40Z','#ffb52a');path('M60-186C190-170 220-70 176 50C140 140 40 160-20 150C130 90 150-70 60-186Z','#f08a1f');path('M-150-30C-160-110-80-160-30-158C-90-120-116-80-120-16Z','#ffe075');path('M120 70C160 96 170 120 196 128L150 160C140 130 110 120 96 100Z','#d8661a');tiaDien(-20,-10,1.6,{c:'#ffffff'});done()}
    hat(nx,ny,118,'n',{look:[.9,0],mood:-.8,smile:.7,open:.4+.2*sin(T*12),rot:.12});if(k>0){limb(nx-30,ny+10,nx-84,ny-120,80,80,-1,'#d9bd8c',34);for(const d of[0,1]){const w=T*16+d*PI;limb(nx-20+d*30,ny+100,nx-30+60*cos(w),ny+180-20*max(0,sin(w)),50,50,-1,d?'#d9bd8c':'#b89a68',26)}}
    if(he<.7){burst(960,540,he,{n:36,r:800,size:28});shock(960,540,he,{r:900,dur:.6});glow(960,540,900*(1-clamp(he/.5)),'#ffffff',1)}}
  tag(1470,890,'80%',{p:en,size:130,b:TOM});done();vignette(.22)},
'lua'(s){const v=s.on('bigger fire',1.5,.3,inOut),w=s.on('Without',.9,.3,inOut),n=s.hit('one hundred and fifty'),big=lerp(.35,1,v);const sh=shake(6*v+8*(n>0?1:0));
  bg('#2a0f3a','#6a1838','#c93a1a');camera(lerp(620,960,w)+sh[0],lerp(560,540,w)+sh[1],lerp(1.34,1,w));
  for(let i=0;i<10;i++)box(i*210-100,-60,190,900,i%2?'#3a1444':'#34103e',10);glow(960,900,1200,'#ff5a1f',.35+.45*v);
  // tường lửa sau
  for(let i=0;i<13;i++)flame(i*165-20,960,lerp(1,4.7+.8*sin(i*2),v)*lerp(.8,1,rand(i)),{seed:i*3,c:['#b3261c','#e8451f','#ff7a1f'],t:T*.6});
  // nồi trên dàn bếp
  box(700,560,1300,36,'#4a5599',8);for(let i=0;i<6;i++)box(740+i*230,560,26,420,'#2f3878');noi(1290,570,1.62,{hot:v,mood:.9,look:[-.7,.4],smile:-.6,open:.3+.5*v,run:.4+v,moHoi:1,mau:VANG});
  for(let i=0;i<8;i++)flame(760+i*160,925,lerp(1,2.65,v)*(1+.12*sin(T*7+i)),{seed:i,t:T*.9});box(660,910,1400,60,CHAM3,14);for(let i=0;i<14;i++)box(700+i*96,922,56,14,'#ffb23e',5);
  // núm vặn to bằng người
  at(560,650);dot(0,14,236,'#180a2c');dot(0,0,226,'#3a4488');dot(0,0,200,KEM);for(let i=0;i<11;i++){const a=PI*.75+i/10*PI*1.5;line(cos(a)*160,sin(a)*160,cos(a)*190,sin(a)*190,i>7?TOM:'#4a2140',i>7?17:10)}const ga=PI*.75+PI*1.5*lerp(.2,1,v)+.02*sin(T*40)*v;g.save();g.rotate(ga);dot(0,0,104,TOM2);dot(-5,-5,98,TOM);box(20,-20,150,40,TOM,14);box(26,-14,140,12,TOM3,6);g.restore();const hx=cos(ga)*128,hy=sin(ga)*128;done();
  bep(240,1050,1.55,{soot:.6,look:[.8,-.3],smile:.9,mood:-.5,open:.4+.4*v,lean:.1+.1*v,rh:[(560+hx*.8-240)/1.55-10,(650+hy*.8-1050)/1.55+60],lh:[-104,-60],nga:-.05,bong:false,br:1,trTruoc:false});
  for(let i=0;i<30;i++){const u=frac(T*(.4+.3*rand(i))+rand(i+3));g.save();fade(v*sin(u*PI));dot(rand(i*3)*1960+40*sin(u*7+i),1000-u*1050,4+7*rand(i),i%2?'#ffe75e':'#ff9a3a');g.restore()}
  if(n>-.1)tag(1290,112,enNum(Math.round(lerp(15,150,smooth(clamp(n/1.5))))*1e6)+' °C',{p:clamp((n+.1)/.3),size:88+8*bump(clamp(n/2),.6,.75,.76,.95),b:'#8c1a2c',r:-.02});done();vignette(.3,'#1a0418')},
'nhiet-ke'(s){const up=s.hit('ten times'),st=s.on('Steel melts',1.15,.45,inOut),tm=s.on('one thousand',.45,.15);const H0=880,cao=3600,sunY=H0-cao/10-60;
  // nhiệt kế đúng tỉ lệ: vạch Mặt Trời ở 1/10 chiều cao
  const len=inOut(clamp((s.t-.35)/2.2)),cy=lerp(lerp(520,H0-cao+430,len),640,st),dong=H0-cao*lerp(.1,1,len);
  const k=clamp((520-cy)/2600);bg(mix('#ffb27a','#0c0a3a',k),mix('#ffdf9a','#4a1f8c',k));if(k>.25){g.save();fade(clamp((k-.25)*2));stars({n:140,dy:-cy*.2});g.restore()}
  camera(960+shake(6*len*(1-st))[0],cy,lerp(1,1.22,st));
  for(let i=0;i<9;i++)cloud(i%2?180+rand(i)*480:1330+rand(i)*430,H0-700-i*330,1+.7*rand(i+3),i<5?'#fff3dc':'#c8b0ff');
  city(H0+40,{c:'#c05a6a',win:'#ffe9a0',n:16,h:300,seed:9});hills(H0+30,'#8a3a5c',{amp:30,seed:4});box(-300,H0+40,2600,700,'#5a2450');
  // nóc trường quay bị thủng
  path(`M340 ${H0+60}V${H0-90}Q960 ${H0-420} 1580 ${H0-90}V${H0+60}Z`,TOM);path(`M1200 ${H0+60}V${H0-219}Q1440 ${H0-180} 1580 ${H0-90}V${H0+60}Z`,TOM2);for(let i=0;i<13;i++)dot(400+i*94,H0-66,13,(floor(T*4)+i)%2?'#ffe75e':'#fff');box(320,H0-40,1280,30,DONG,8);path(`M850 ${H0-236}l34 40l26-30l30 38l40-36l32 34l44-40l-10 70H866Z`,'#3a0f2c');
  // ống thủy tinh
  box(900,H0-cao-60,120,cao+40,'#ffffff55',60);box(918,H0-cao-40,84,cao+20,'#ffffff44',42);box(926,dong,68,H0-dong-20,'#ff3f2f',30);box(934,dong+14,16,H0-dong-60,'#ff9a78',8);glow(960,dong,190,'#ffd23a',.9);blob(960,dong,46+10*sin(T*14),'#ffe75e',{sp:3,amp:.16});for(let i=1;i<=30;i++){const y=H0-cao*i/30;line(1020,y,i%3?1050:1080,y,'#ffffff',i%3?5:9)}
  // vạch Mặt Trời ở 1/10
  line(1000,H0-cao*.1,1290,H0-cao*.1,'#ffffff',9);matTroi(1410,H0-cao*.1-30,108,{look:[-.8,-.8],smile:-.1,open:.5,mood:.9});tag(1410,H0-cao*.1+118,'15,000,000 °C',{p:clamp((s.t-.3)*3),size:46,b:'#b3262b',r:0});
  tag(1290,H0-cao+60,'150,000,000 °C',{p:clamp((s.t-2.0)/.35)*(1-st),size:62,b:TOM,r:0});
  // Đom bay kèm để thấy tốc độ
  if(st<.7)dom(620+50*sin(T*1.6),lerp(620,dong+130,smooth(clamp((s.t-.25)/2.2))),1.25,{look:[.6,-.8],open:.5,mood:.8,smile:.6});
  // đáy: chảo thép chảy, ngay sát vạch 0
  if(st>0){g.save();fade(st*2);const m=clamp((s.hit('Steel melts')-.2)/2.2);at(560,H0+10);box(-250,60,500,50,CHAM3,12);for(let i=0;i<5;i++)flame(-170+i*85,66,.8,{seed:i});line(170,-46,520-60*m,-86+190*m*m,'#5a68a8',34);path(`M-230-60Q-210 ${30+20*m} 0 ${34+34*m}Q210 ${30+20*m} 230-60Z`,'#8b98c8');path(`M90 ${30+14*m}Q210 ${20+20*m} 230-60H130Z`,'#5a68a8');oval(0,-60,230,38,'#c8d2ee');oval(0,-56,196,27,mix('#6a76bd','#ff9a2a',m));for(let i=0;i<4;i++){const q=clamp(m*1.6-i*.22);if(q>0){box(-150+i*96-16,10,32,30+110*q,'#ffb52a',16);dot(-150+i*96,44+110*q,20,'#ffe075')}}eyes(0,-10,19,{gap:3,look:[.4,-.9]});mouth(0,24,34,{smile:-.5,open:.6,c:'#2a1746'});glow(0,0,330,'#ff8a2a',.5*m);done();line(790,H0-8,905,H0-8,'#ffe75e',12);g.restore();tag(560,H0-210,'1,500 °C',{p:tm,size:80,b:CHAM,r:0})}
  oval(960,H0+30,96,88,'#c2281f');oval(948,H0+20,70,62,'#ff5a3f');done();vignette(.24)},
'plasma'(s){const f=s.hit('fall apart'),b=s.on('becomes plasma',.9,.25,inOut),h=s.on('all in a hurry',.7,.25,inOut),rung=clamp((s.t-.2)/1.2);
  bg('#1a0f5c','#4a1a9c','#c02a8a');glow(960,540,1100,'#ff3f9e',.35*b);const sh=shake(f>0&&f<.6?20*(1-f):3*rung);camera(960+sh[0],540+sh[1],lerp(1.12,1,b)+.02*s.p);
  g.save();fade(.2);for(let i=0;i<9;i++){g.beginPath();for(let x=-100;x<=2050;x+=70){const y=120*i+40*sin(x*.006+T*1.4+i);x<0?g.moveTo(x,y):g.lineTo(x,y)}pen('#ff9ad0',10)}g.restore();
  const tan=clamp((f+.1)/.7);if(b>0){g.save();fade(b*(1-h*.55));plasma(960+80*h,540,300*b,{c:HONG,amp:.16,sp:1.8,tua:13,sy:.8});g.restore()}
  for(let i=0;i<24;i++){const c=i%6,r=floor(i/6),x0=210+c*300,y0=170+r*245,ph=rand(i)*TAU;let x=x0,y=y0;if(b>0){const R=250+320*rand(i+5),a=ph+T*(1.1+rand(i));x=lerp(x0,960+cos(a)*R*1.6,b);y=lerp(y0,540+sin(a)*R*.85,b)}
    if(h>0){const v=frac(rand(i+8)+s.hit('all in a hurry')*(.55+.25*rand(i)));x=lerp(x,-160+v*2300,h);y=lerp(y,150+rand(i+2)*780+24*abs(sin(T*9+i)),h)}
    if(b<1&&tan<1){const e=nguyenTu(x,y,74,i,tan,rung*(1-b));const a=ph,d=tan*tan*700;hat(e[0]+cos(a)*d,e[1]+sin(a)*d,24,'e',{look:[cos(a),sin(a)],mood:tan>0?.8:0,open:tan>0?.8:0})}
    else{const run=h>.2,q=46+18*rand(i+4);{hat(x,y,q,'p',{look:[.8,0],mood:run?.9:-.8,smile:run?-.4:.6,open:.6,rot:run?.15*sin(T*14+i):.35*sin(T*5+i)});if(run&&i%2===0){at(x+q*.4,y-q*1.0,-.1);path('M-20 0H20L16-22H-14Z','#1b0b3a');box(-28,-2,56,7,'#1b0b3a',3);done();at(x-q*.9,y+q*.8);box(-20,-4,40,28,'#8a4a2a',5);line(-8,-6,8,-6,'#ffb23e',5);done()}}}}
  if(tan>=1)for(let i=0;i<30;i++){const a=rand(i*3)*TAU+T*(2+2*rand(i)),R=180+520*rand(i+6);let x=960+cos(a)*R*1.5,y=540+sin(a)*R*.8;if(h>0){const v=frac(rand(i+18)+s.hit('all in a hurry')*(.9+.4*rand(i)));x=lerp(x,-100+v*2200,h);y=lerp(y,80+rand(i+11)*920,h)}const vx=h>.5?-60:-cos(a+PI/2)*40,vy=h>.5?0:-sin(a+PI/2)*30;line(x,y,x+vx,y+vy,'#8ff0ff88',10);hat(x,y,22,'e',{look:[.8,0],mood:-.7,open:.6})}
  shock(960,540,f,{r:1200,dur:.8,c:'#8ff0ff'});done();vignette(.3)},
'tuong'(s){const br=s.on('burn through',.8,.35),d=s.on('not the one',.35,.05,outBack),dt=s.hit('not the one'),lo=lerp(1,1.42,br)*lerp(1,.46,d);
  bg(mix('#7a1030','#0f5a78',clamp(d)),mix('#e8451f','#3aa7a0',clamp(d)));camera(lerp(960,1010,br),lerp(540,520,br),lerp(1,1.09,br)*lerp(1,.96,d)+.03*s.p);
  rays(lerp(1250,560,clamp(d)),lerp(420,520,clamp(d)),{n:20,c:d>.5?'#d8fff0':'#ffb52a',a:.2,r:1700});box(-300,900,2600,400,d>.5?'#0d4258':'#4a0c28');oval(960,906,1150,60,d>.5?'#17607a':'#6a1434');
  // cái bóng khổng lồ của plasma trùm lên nồi
  if(d<.5){g.save();fade(.35*(.4+br));blob(700,420,700*lo,'#3a0420',{amp:.12,sp:1.4});g.restore()}
  const run=(1-clamp(d))*(.5+br);softShadow(540,905,360,36,.5);noi(540,900,lerp(1.5,1.95,clamp(d)),{c:'#7f8cc9',sup:0,run,mood:lerp(1,-.5,clamp(d)),smile:lerp(-.8,.5,clamp(d)),open:lerp(.6,0,clamp(d)),look:[.9,lerp(-.7,-.1,clamp(d))],moHoi:1-clamp(d),va:[[-92,-62],[100,-58]]});
  if(d>.5)for(let i=0;i<4;i++)spark(330+i*140,520+60*(i%2),26*(.5+.5*sin(T*5+i*2)),'#ffffff',T);
  const px=lerp(1330-70*br,1420,clamp(d)),py=lerp(470,690,clamp(d))+(d>.5?8*sin(T*30):0);if(d>.5)softShadow(px,905,220,26,.45);
  // hai tay lửa vươn tới cái nồi
  if(d<.6)for(const q of[-1,1]){const tx=lerp(1050,800,br),ty=470+q*190+20*sin(T*5+q);dongSup([[px-120,py+q*120],[px-300,py+q*230],[tx,ty],[tx-60,ty-q*40]],70*lo*(1-d),{c:HONG});for(let i=0;i<3;i++)at(tx-50,ty-q*34,PI+(i-1)*.45,1),flame(0,0,.01),path('M0-22Q80-20 100 0Q80 20 0 22Z','#ff3f9e'),done()}
  plasma(px,py,330*lo,{c:HONG,amp:.12,sp:d>.5?2.6:1.5,tua:d>.5?7:13,cold:clamp(d)*.22,mat:(x,y,r)=>matPlasma(x,y,r,{look:[-.9,d>.5?-.2:.5],mood:d>.5?1:-1,smile:d>.5?-.6:.9,open:d>.5?.35:.85,mh:clamp(d)})});
  if(dt>0&&dt<.35){g.save();fade(.6*(1-dt/.35));bg('#ffffff');g.restore()}done();vignette(.3)},
'nguoi'(s){const a=s.hit('One touch'),c=s.hit('goes cold'),sc=s.on('gets a scar',.5,.25),mo=s.on('One touch',.8,.45,inOut),end=s.on('dinner is over',.5,.2);
  if(mo<1){// so mật độ: bên trái chật ních, bên phải mấy trăm nghìn lần thưa hơn
    const pp=s.on('hundreds of thousands',.9,.35,inOut);camera(lerp(520,985,pp),540,lerp(1.5,1.03,pp)+.03*sin(s.t*.8));box(-400,-60,1360,1200,'#ffd27a');box(960,-60,1020,1200,'#2a1466');const p=s.on('hundreds of thousands',.5,.3);for(let i=-3;i<12;i++)for(let j=0;j<14;j++){const x=36+i*84+(j%2)*42+11*sin(T*5+i*3+j),y=8+j*82+11*cos(T*6+j*2+i);if(x>915)continue;const e=(i*5+j*3+60)%7===0;dot(x,y,44,'#2a78c4');dot(x-2,y-3,41,e?'#ff8a5a':['#5ab4f0','#7cc8f7','#48a2e6'][(i+j*2+30)%3]);dot(x-12,y-16,9,'#e3f5ff');if(e){eyes(x,y-3,9,{gap:2.7,shut:blink(T,i)});mouth(x,y+18,18,{smile:-.7,open:.4,c:'#5a1a2a'})}}
    glow(1440,540,620,'#ff3f9e',.35+.1*p);for(let i=0;i<4;i++){const q=[[1180,300],[1650,260],[1330,800],[1730,790]][i];hat(q[0]+60*sin(T*1.7+i*2),q[1]+50*cos(T*1.4+i),i%2?46:62,i%2?'e':'p',{look:[sin(T+i),0],smile:-.1,mood:.6})}box(948,-60,24,1200,KEM);done()}
  if(mo>0){g.save();g.beginPath();g.rect(1960*(1-mo),-40,2100,1200);g.clip();const lanh=clamp((c+.35)/1.1);bg(mix('#4a1180','#33475e',lanh),mix('#a0207a','#5f7690',lanh));const sh=shake(a>0&&a<.4?16*(1-a/.4):0);camera(lerp(960,1190,sc)+sh[0],lerp(540,560,sc)+sh[1],lerp(1,1.26,sc)*(1-.1*end));
    // vách nồi bên phải
    box(1560,-200,700,1500,'#8b98c8');box(1560,-200,60,1500,'#dfe6fa');box(1760,-200,500,1500,'#5a68a8');for(let i=0;i<7;i++){dot(1700,40+i*180,22,'#5a68a8');dot(1694,34+i*180,17,'#c8d2ee')}
    const q=a>-.7?inCubic(clamp((a+.7)/.7)):0,rut=smooth(clamp((c-.3)/.8)),r=300*(1-.55*lanh);
    if(q>0&&rut<1)dongSup([[lerp(820,760,lanh),520],[1000,480],[lerp(1050,1300,q),500-30*q],[lerp(1080,1560,q),520]],150*(1-rut)*(1-.4*lanh),{c:HONG.map((x,i)=>mix(x,['#3b4a68','#5a6d8c','#8397b0','#b7c6d4'][i],lanh))});
    if(end>.5)softShadow(690,905,180,24,.5);plasma(690,540+320*end*end,r,{c:HONG,cold:lanh,sp:1.5*(1-.75*lanh),tua:lanh>.6?0:11,mat:(x,y,R)=>matPlasma(x,y,R,{look:[.9,lanh>.5?.4:0],mood:lanh>.3?1:.6,smile:lanh>.3?-.7:.2,open:lanh>.3?0:.5,c:lanh>.5?'#1c2a40':'#4a0a50'})});
    // vầng lạnh lan ngược từ chỗ chạm
    if(a>0&&a<2.4)for(let i=0;i<3;i++){const u=clamp((a-i*.18)/1.5);if(u>0&&u<1){g.save();fade(1-u);g.beginPath();g.arc(1560,520,1250*u,0,TAU);pen('#c8f0ff',34*(1-u)+5);g.restore()}}
    if(lanh>.4)for(let i=0;i<26;i++){const u=frac(T*.13+rand(i));g.save();fade((lanh-.4)*sin(u*PI)*1.4);at(rand(i*3)*1560,u*1150-40,T+i,.6+rand(i));for(let k=0;k<3;k++){const b=k*PI/3;line(cos(b)*13,sin(b)*13,-cos(b)*13,-sin(b)*13,'#e8f8ff',4)}done();g.restore()}
    if(a>0){spark(1560,520,190*max(0,1-a*1.5),'#ffffff',a);const sv=clamp(a/.5);at(1590,520,0,sv);path('M-34-110L14-70L-8-30L34 6L-2 44L22 96L-34 120Z','#3a1a3a');path('M-34-70L-6-44L-22-10L8 14L-16 50L-34 70Z','#ff7a2a');done();if(sc>0)for(const yy of[-1,1]){at(1690,520+yy*0,yy*.75*sc,sc);box(-90,-24,180,48,'#f3c9a0',22);box(-28,-24,56,48,'#e0a878',4);done()}burst(1560,520,a,{n:20,r:320})}
    done();g.restore();if(mo<1)box(1960*(1-mo)-12,-20,24,1130,KEM)}
  // quán đóng cửa: ghế úp lên bàn, cục súp xám nằm trong nồi, đầu bếp lau sàn
  const dg=s.on('dinner is over',.55,.35,inOut);if(dg>0){g.save();g.beginPath();g.rect(-60,1160*(1-dg)-40,2100,1300);g.clip();bg('#1f2f52','#35507a','#5a7090');camera(960,540,1.12-.09*smooth(s.hit('dinner is over')/1.6));for(let i=0;i<4;i++){box(120+i*480,110,250,330,'#16223e',10);box(134+i*480,124,222,302,'#4a6a98',6);line(245+i*480,124,245+i*480,426,'#16223e',12);line(134+i*480,275,356+i*480,275,'#16223e',12)}box(-200,700,2400,500,'#24304e');for(let i=0;i<12;i++)line(-200+i*220,1100,200+i*150,700,'#2c3a5c',6);
    for(let t=0;t<3;t++){const x=250+t*690,y=690;box(x-150,y,300,22,'#8a6a5a',6);line(x,y+20,x,y+150,'#6a4a42',22);for(const d of[-1,1]){const X=x+d*78;box(X-50,y-26,100,24,'#a88070',6);for(const e2 of[-1,1])line(X+e2*36,y-26,X+e2*44,y-150,'#a88070',12);line(X-44,y-110,X+44,y-110,'#a88070',9)}}
    at(960,-40,.05*sin(T*1.4));line(0,0,0,210,'#16223e',8);path('M-90 270L-40 200H40L90 270Z','#c8a25a');glow(0,300,330,'#ffe0a0',.5);done();
    softShadow(640,1010,330,34,.5);path('M330 760C340 930 440 1010 640 1010C840 1010 940 930 950 760Z','#8b98c8');path('M720 1008C860 990 940 920 950 760H850C850 880 800 970 720 1008Z','#5a68a8');oval(640,760,310,60,'#c8d2ee');oval(640,764,280,46,'#232c4e');plasma(640,700,150,{c:HONG,cold:1,sp:.3,tua:0,sy:.72,mat:(x,y,R)=>matPlasma(x,y+10,R,{look:[.5,-.3],mood:1,smile:-.8,open:.05,c:'#1c2a40'})});path('M330 760C340 930 440 1010 640 1010C840 1010 940 930 950 760C860 822 420 822 330 760Z','#a3b0da');for(let i=0;i<3;i++){const v=frac(T*.4+i/3);g.save();fade(.6*sin(v*PI));dot(560+i*80+20*sin(v*5),600-v*150,14+20*v,'#c8d8e8');g.restore()}
    const m=sin(T*3.2);bep(1440+20*m,1040,1.4,{dir:-1,soot:.55,look:[.7,.5],mood:1,smile:-.6,lean:.1,lh:[60,-120],rh:[120+30*m,-190],trTruoc:true,cam:()=>{at(0,0,-.35-.15*m);line(0,-120,0,290,'#c8a070',13);for(let i=0;i<9;i++)line(-24+i*6,285,-54+i*13,360,'#e8ecf8',11);done()}});done();g.restore()}
  vignette(.26)},
'cau-do'(s){const r=s.on('riddle',.6,.2),h=s.hit('How do you hold'),n=s.on('nothing is allowed',.5,.1),z=s.on('How do you hold',.9,.2,inOut);
  camera(lerp(960,960,z),lerp(540,560,z),lerp(1.02,1.12,z)+.03*s.p);phimTruong({hung:.2,toi:.35,vomY:700});const Y=560+16*sin(T*1.7);denRoi(960,-60,.02*sin(T),{w:330,h:1200,a:.3});
  softShadow(960,930,300,36,.5);plasma(960,Y,175,{sp:1.4,mat:(x,y,q)=>matPlasma(x,y,q,{look:[sin(T*2.2),.1],mood:1,smile:-.1,open:.35,c:'#7a2410'})});
  // hơi nóng cuộn thành dấu hỏi
  if(r>0){g.save();g.lineCap='round';at(960,Y-290,.05*sin(T*1.5),r*1.0);for(const[c,w]of[['#ff8a2a',58],['#fff3b0',34]]){g.beginPath();g.moveTo(-64,-70);g.bezierCurveTo(-60,-150,74,-150,68,-62);g.bezierCurveTo(64,-6,0,-10,0,48);pen(c,w);dot(0,102,w*.62,c)}done();g.restore()}
  // ba dụng cụ thò tới rồi rụt lại
  const tho=(d,p)=>{const u=clamp((h+.9-d)/1.5);return u<=0||u>=1?0:u<.45?outCubic(u/.45):u<.55?1:1-inCubic((u-.55)/.45)};const a1=max(tho(0),.18),a2=max(tho(1.1),.18),a3=max(tho(2.1),n>0?.5+.12*sin(T*9):.18);
  at(lerp(80,720,a1),lerp(1050,740,a1),-.95+.05*sin(T*20)*(a1>.8?1:0),2.1);va(0,130,1,0);if(a1>.7){glow(0,-80,80,'#ff5a1f',.8)}done();
  at(lerp(1870,1230,a2),lerp(180,430,a2),.5+PI);line(0,0,0,-560,'#b5662a',26);g.save();fade(.9);path('M-120 10C-110 190 110 190 120 10Z','#c8f5e888');for(let i=0;i<7;i++){line(-100+i*33,20,-70+i*23,130,'#ffffff',4);line(-110+i*4,20+i*18,110-i*4,20+i*18,'#ffffff',4)}g.restore();oval(0,8,124,32,'#ffffff00');g.beginPath();g.ellipse(0,8,124,32,0,0,TAU);pen('#36b8b0',18);if(a2>.7)flame(0,140,1,{seed:4});done();
  at(lerp(1960,1210,a3),lerp(1040,700,a3),-.5+.04*sin(T*26)*(a3>.4?1:0),1.25);path('M330 90L20 84C-60 90-130 60-150 10C-160-20-120-40-90-24L-60-6C-80-60-60-100-30-92C-4-90 6-60 14-30L330-50Z','#d8488f');path('M330 90L20 84C-60 90-130 60-150 10C-80 50 60 40 330 34Z','#a82a6e');box(250,-66,60,170,KEM,12);if(a3>.6)for(let i=0;i<3;i++){const u=frac(T*1.3+i/3);g.save();fade(1-u);dot(-120+20*i,-40-120*u,16+22*u,'#e8dcff');g.restore()}done();
  // giám khảo gõ đồng hồ
  denGK(330,930,.92,{look:[.7,.1],lid:.3,mood:-.8,smile:-.5,lh:[-30,-104],rh:[lerp(20,34,abs(sin(T*7))),-128+18*abs(sin(T*7))],nghieng:.04*sin(T*2)});at(296,832);dot(0,0,34,DONG);dot(0,0,26,'#fff');line(0,0,0,-18,CHAM,5);line(0,0,14*cos(T),14*sin(T),TOM,4);done();banGK(330,930,.92);
  done();dauKhan(1100,{hung:.1});vignette(.34)}
});

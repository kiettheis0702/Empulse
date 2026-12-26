// CẢNH 1–5: đáp án ngây thơ, bảng, Cục Tẩy, luật chơi, hố đen thật
KZ.enter({'bang-dau':{type:'fade',len:.5,c:'#08020f'},'luat-choi':{type:'push',dir:'left',len:.5},'lo-dien':{type:'iris',x:1480,y:470,len:.7},trom:{type:'wipe',dir:'left',len:.6}});
const BX=1080,BY=420,BS=.92;                                                  // chỗ đặt bảng trên sân thượng
const tuBang=(x,y)=>[BX+x*BS,BY+y*BS];
KZ.film({
'may-hut'(s){const z=s.on('nuốt sạch',2.3,.1,inCubic),mx=735,my=545,cx=lerp(960,mx-20,smooth(z*1.4)),cy=lerp(540,my,smooth(z*1.4)),k=1+4.6*z;camera(cx,cy,k);
  bg('#35115f','#b02a78','#ff8246');nebula(['#ff5a3d','#7a2bd1','#ffb03a'],{seed:6,a:.55});stars({n:120,dx:-s.t*90,seed:3});
  // hành tinh xa bị kéo nghiêng
  for(let i=0;i<3;i++)sphere(170+i*520,150+90*(i%2)+16*sin(s.t+i),[70,38,54][i],['#ffb347','#35d6a8','#8a6cff'][i],{draw(r){for(let j=0;j<4;j++)box(-r,-r*.7+j*r*.45,2*r,r*.14,'#ffffff30')}});
  for(let i=0;i<26;i++){const q=frac(rand(i+3)+s.t*.8),a=PI+(rand(i*7)-.5)*2.1,d0=1100*(1-q);g.save();fade(.5*q);line(mx+cos(a)*d0,my+sin(a)*d0,mx+cos(a)*(d0+130*(1-q)+30),my+sin(a)*(d0+130*(1-q)+30),'#ffe9b8',5);g.restore()}
  oval(960,1330,1700,470,'#5c1766');oval(960,1352,1700,470,'#7d2170');for(let i=0;i<9;i++)oval(120+i*230,945+50*abs(i-4)*.3+30*(i%2),50+30*rand(i),11,'#4a1258');
  mayHut(1370,665,1.13,{mieng:[-500,-100],t:s.t});
  // đồ vật bị hút: mỗi món bay cong, xoay, nhỏ dần
  for(let i=0;i<13;i++){const st=i<8?-.35*i+.1:.5*(i-7),c=2.9,u=(s.t-st)/c,q=i<8?frac(u):u;if(q<0||q>1)continue;const e=q*q*(1.6-.6*q),n=floor(max(0,u)),yy=lerp(120,960,rand(i*3+n)),xx=-160+260*rand(i+n*5),X=lerp(xx,mx-6,e),Y=lerp(yy,my,e)+90*sin(q*PI)*(i%2?1:-1),sc=lerp(1.55,.12,pow(q,2.2));at(X,Y,q*7*(i%2?1:-1)+i,sc);_vatHut[i%8](1);done()}
  for(let i=0;i<4;i++)rock(120+i*620-s.t*40,1040+20*(i%2),120+40*rand(i),{seed:i+2,c:'#4d1a5e'});done();
  dim(smooth((z-.8)/.2),'#08020f')},

'bang-dau'(s){const z=1-outCubic(s.t/1.5),hc=tuBang(330,60);mayToi(hc[0],hc[1],1+5*z,z);sanThuong('sang');phoiDo(-60,210,430,120);chauCay(110,930,1.25);chauCay(1850,960,1.4,1);
  const L=['lo','den','hut','mai'],ph=['cái lỗ','đen','hút mọi','mãi mãi'],tm=['cái lỗ','lỗ đen','hút mọi','mãi mãi'],dur=[.55,.4,.75,.6],pr=L.map((l,i)=>clamp((s.t-s.at(tm[i])+.25-(i===1?.2:0))/dur[i]));
  bang(BX,BY,BS,()=>{at(330,0);hinhLo();hinhVoi();done();L.forEach((l,i)=>chuBang(l,{ghi:pr[i]}))});
  // Đom viết: đầu phấn chạy theo chữ
  let i=0;for(let j=0;j<4;j++)if(pr[j]>0)i=j;const y0=CHU[L[i]][2],w=[300,180,610,400][i],tip=tuBang(-560+w*pr[i],y0),nx=i<3&&pr[i]>=1?tuBang(-560,CHU[L[i+1]][2]):null,kk=nx?smooth((s.t-s.at(tm[i])-dur[i]+.25)/.25):0,px=nx?lerp(tip[0],nx[0],kk):tip[0],py=nx?lerp(tip[1],nx[1],kk):tip[1];
  const bay=smooth((s.t-s.at('mãi mãi')-.38)/.6),ds=1.05,dx=lerp(px+190,1600,bay),dy=lerp(872,650,bay),dau=[px+10,py+6+8*sin(s.t*30)],g0=[dx-96,dy-96],tay1=bay<.05?rieng(dx,dy,ds,-1,...g0):[86,40];
  // Đom đứng dưới bảng, cầm sào tre gắn phấn viết từ xa nên không che chữ
  if(bay<.05){line(g0[0]+30,g0[1]+84,dau[0]+6,dau[1]+20,'#8a6a1c',15);line(g0[0]+28,g0[1]+82,dau[0]+4,dau[1]+20,'#d9b84a',8)}
  dom(dx,dy,ds+.35*bay,{dir:-1,look:bay>.4?[.3,.2]:[.6,.1],rh:bay>.4?[70,-30+10*sin(s.t*9)]:tay1,open:talk(s.t,1)*.7,smile:1,glow:.6+.4*bay});if(bay<.05){at(dau[0],dau[1],atan2(g0[1]-dau[1],g0[0]-dau[0])-PI/2);box(-9,-4,18,40,'#fff9ea',6);box(-12,30,24,20,'#ff9f43',4);done();dot(g0[0],g0[1],13,'#ffd9a0')}
  // Tẩy ngủ trên máng phấn
  const [tx,ty]=tuBang(-430,300),wake=s.on('tan học',.4,.1);tay(tx,ty,.62,{chan:0,rot:-.05*(1-wake)+.03*sin(s.t*1.7),shut:wake>.5?.35:1,look:[.6,-.4],mood:-.8*wake,smile:wake>.5?-.5:.3,lh:[-120,60],rh:[120,60],bep:.2+.15*sin(s.t*1.7)*(1-wake)});
  if(s.t<s.at('mãi mãi')-.5)for(let k=0;k<3;k++){const q=frac(s.t*.45+k/3);g.save();fade(sin(q*PI));path2(()=>{const a=tx-110-60*q,b=ty-60-110*q,c=16+14*q;g.moveTo(a,b);g.lineTo(a+c,b);g.lineTo(a,b+c);g.lineTo(a+c,b+c)},'#ffffff',5);g.restore()}
  leafy(-20,1120,1.25,.5,{a:'#0f6b5a',b:'#1f9a6c'});done()},

'cuc-tay'(s){const k=1+.05*s.p;camera(960,540,k);bg('#1b5c54','#123f3c');for(let i=0;i<10;i++){g.save();fade(.05);oval(rand(i)*W,rand(i*3)*H,380,90,'#fff',-.4);g.restore()}
  at(790,430,-.035,1.18);for(const l of['lo','den','hut','mai'])chuBang(l,{x:-500});
  const ph=[0,.33,.66,1],w=[300,180,610,400];['lo','den','hut','mai'].forEach((l,i)=>{const q=clamp((s.t-s.at('sai')-i*.42)/.4);if(q>0)netPhan(vongTron(-500+w[i]/2,CHU[l][2],w[i]/2+44,68,.02*(i%2?1:-1),40,-2.6,-2.6+TAU*1.06),q,{c:'#ff4f6d',w:11})});done();
  at(1430,430,.03,1.35);hinhLo();hinhVoi();netPhan([[-250,-260],[250,220]],s.on('bốn chỗ',.3),{c:'#ff4f6d',w:16});netPhan([[250,-260],[-250,220]],clamp(s.on('bốn chỗ',.6)*2-1),{c:'#ff4f6d',w:16});done();
  // máng phấn
  box(-100,930,W+200,220,'#8f4a22');box(-100,930,W+200,34,'#e79a55');for(let i=0;i<5;i++){box(80+i*190,900+(i%2)*8,150,36,['#fff9ea','#ffd23f','#6fd8ff','#ff8fa8','#fff9ea'][i],16);box(80+i*190,920+(i%2)*8,150,14,'#00000022',8)}
  const be=s.on('ngứa tay',.35,.1),kn=be?abs(sin((s.t-s.at('ngứa tay'))*7))*be:0,b=s.on('Cục Tẩy',.6,.2,outBack);
  at(1480,lerp(1250,700,b));tay(0,0,2.05,{look:[-.75,-.25+.2*kn],mood:-1,smile:be>.5?.9:-.35,bep:.1*kn+.05*sin(s.t*3),lh:be?[lerp(-150,-26+10*kn,be),lerp(26,62,be)]:[-150,26],rh:be?[lerp(150,26-10*kn,be),lerp(26,62,be)]:[150,26],bui:.8});
  if(kn>.8)for(let i=0;i<6;i++){const a=i/6*TAU;line(cos(a)*70,130+sin(a)*50,cos(a)*(110),130+sin(a)*84,'#ffe88f',9)}done();
  motes(26,{c:'#ffffff',r:6,a:.5,dy:-.03});done()},

'luat-choi'(s){const a=s.on('Cái gì con người',.6,.25,inOut),b=s.on('Cái gì mới',.6,.25,inOut),xo=clamp((s.t-s.at('xóa chỗ đó')+.1)/.75);
  bg('#1b5c54','#123f3c');for(let i=0;i<10;i++){g.save();fade(.05);oval(rand(i+4)*W,rand(i*3+1)*H,400,90,'#fff',-.35);g.restore()}
  // nét vẽ cũ còn mờ trên bảng, trượt chậm hơn vật chính
  g.save();fade(.3);g.translate(-W*.45*a,0);for(let k=0;k<2;k++){const X=k*1260;netPhan(vongTron(X+170,190,96,96,0,30),1,{w:6});for(let i=0;i<8;i++){const q=i/8*TAU;netPhan([[X+170+cos(q)*122,190+sin(q)*122],[X+170+cos(q)*158,190+sin(q)*158]],1,{w:6})}netPhan([[X+400,740],[X+400,540],[X+640,740],[X+400,740]],1,{w:6});netPhan([[X+400,710],[X+430,710],[X+430,740]],1,{w:5});netPhan(Array.from({length:40},(_,i)=>[X+760+i*9,150+46*sin(i*.42)]),1,{w:6});netPhan(xoan(X+1080,650,110,3),1,{w:6});for(let i=0;i<5;i++)netPhan(vongTron(X+60+i*58,560+40*(i%2),20,20,0,14),1,{w:5});netPhan([[X+1130,260],[X+1230,120],[X+1330,260],[X+1330,400],[X+1130,400],[X+1130,260],[X+1330,260]],1,{w:6})}g.restore();
  // phần 1: 1 + 1 = 3
  at(-W*a,0);if(a<1){text(640,460,'1 + 1 =',270,{c:'#fff6e0',qa:a<=0});if(xo<1){g.save();g.beginPath();g.rect(1110+430*xo,150,900,700);g.clip();text(1330,460,'3',320,{c:'#ffe9a8',qa:xo<=0});g.restore()}vetLau(1180,470,310,320,xo,3);if(xo<=0){const q=s.on('Sai chỗ',.4);if(q)netPhan(vongTron(1330,450,170,200,0,40,-2.4,-2.4+TAU*1.05),q,{c:'#ff4f6d',w:15})}
    const v2=clamp((s.t-s.at('xóa chỗ đó')-.75)/.4);if(v2>0)text(1330,460,'2',320*outBack(v2),{c:'#fff6e0',qa:v2>=1&&a<=0});
    const cho=lerp(1980,1660,outBack(s.t/.5)),X=xo>0?lerp(1130,1540,xo)+40:cho,Y=xo>0?480+70*sin(xo*PI*5):760,g1=s.on('xóa chỗ đó',.2,.35),v3=smooth(v2);tay(lerp(lerp(cho,X,g1),1690,v3),lerp(lerp(760,Y,g1),780,v3),1.75,{rot:xo>0&&xo<1?-.25+.12*sin(xo*30):0,buoc:xo>0?0:s.t*2*(s.t<.6),mood:-.8,smile:.7,look:[-.7,-.4],lh:[-120,-50],rh:[120,-50+20*sin(s.t*8)],san:0});for(let i=0;i<3;i++)puff(1200+i*130,560,s.t-s.at('xóa chỗ đó')-i*.22,{r:150,c:'#e8f4ee',seed:i})}done();
  // phần 2: phấn trắng nét liền, Tẩy dựng thước đo hành tinh
  if(a>0){at(W*(1-a)+430*(1-b),0);const d=clamp((s.t-s.at('đo được')+.45)/1.5),cx=560,cy=430,P=vongTron(cx,cy,205,205,0,40,-1.2,-1.2+TAU),Q=vongTron(cx,cy,350,86,-.3,40,-.35,PI+.35),pt=d<.55?diemNet(P,d/.55):diemNet(Q,(d-.55)/.45);
    if(d>=1){g.save();fade(.16*s.on('phấn trắng',.4));dot(cx,cy,200,'#ffffff');g.restore()}netPhan(P,d/.55,{w:15});netPhan(Q,(d-.55)/.45,{w:15});if(d>.2)for(const [x,y,r]of[[-70,-70,42],[74,70,56],[50,-96,26]])netPhan(vongTron(cx+x,cy+y,r,r*.8,0,16),(d-.2)*3,{w:8});phanVien(pt[0]+30,pt[1]-50,2,.55+.1*sin(s.t*25)*(d<1&&d>0));
    for(let i=0;i<6;i++){const q=s.hit('phấn trắng')-i*.09;if(q>0){const w2=i/6*TAU+.4;netPhan([[cx+cos(w2)*262,cy+sin(w2)*262],[cx+cos(w2)*318,cy+sin(w2)*318]],q*5,{c:'#ffe88f',w:9})}}
    const th=outBack(clamp((s.t-s.at('đo được')-.1)/.5)),h0=640*th;box(176,800-h0,50,h0,'#ffd23f',6);box(210,800-h0,16,h0,'#e09d1c',6);for(let i=1;i<21;i++)if(i*31<h0)line(176,800-i*31,176+(i%2?18:30),800-i*31,'#5a2a12',5);tay(128,852,1.05,{look:[.7,-.7],mood:-.2,smile:.9,open:s.on('phấn trắng',.3)*.3,lh:[-128,40],rh:[69,lerp(20,-80,min(1,th))],san:0});
    text(600,850,'ĐO ĐƯỢC RỒI',74,{c:'#fff6e0',qa:a>=1});done()}
  // phần 3: phấn xanh nét đứt, con ma vẽ xong thì bay chập chờn
  if(b>0){at(W*(1-b),0);line(990,110,990,930,'#ffffff44',5);const d=clamp((s.t-s.at('trên giấy')+.5)/1.4),fx=d>=1?26*sin((s.t-s.at('trên giấy'))*3.1):0,fy=d>=1?-20*abs(sin((s.t-s.at('trên giấy'))*2.6)):0;at(1450+fx,410+fy);const P=[...vongTron(0,-20,195,170,0,30,PI,TAU),[195,230],[130,166],[65,230],[0,166],[-65,230],[-130,166],[-195,230],[-195,-20]],pt=diemNet(P,d);g.save();fade(.2*smooth(d*3-2));poly(P,'#7fe0ff');g.restore();netPhan(P,d,{c:'#7fe0ff',w:15,dut:1});if(d>.75){const e=outBack((d-.75)*4);for(const q of[-1,1]){dot(q*68,-10,26*e,'#7fe0ff');dot(q*68+8*sin(s.t*2),-10,11*e,'#123f3c')}netPhan(vongTron(0,70,34,26*e,0,14),1,{c:'#7fe0ff',w:9})}if(d<1)phanVien(pt[0]+30,pt[1]-50,2,.55+.1*sin(s.t*25)*(d>0),'#7fe0ff');done();text(1450,850,'MỚI TRÊN GIẤY',74,{c:'#7fe0ff',qa:b>=1});done()}
  // máng phấn và đồ lặt vặt
  box(-100,980,W+200,200,'#8f4a22');box(-100,980,W+200,28,'#e79a55');for(let i=0;i<9;i++){const x=((i*330-W*a*.9)%2970+2970)%2970-400;if(i%3===0){box(x,900,110,86,'#3f7bff',14);box(x,900,110,22,'#8fb4ff',12)}else box(x,958,96,26,['#ffd23f','#ff8fa8','#fff9ea','#6fd8ff'][i%4],12)}motes(20,{a:.35})},

'lo-dien'(s){const z=1-inOut(s.t/(s.d*.86)),hx=1060,hy=430;bg('#04030f','#0a1440','#12306b');
  camera(lerp(960,hx+40,z),lerp(540,hy-10,z),lerp(1,3.1,z),.05*z);nebula(['#123a9c','#0c6fb8','#5a1d8f'],{seed:9,a:.5});saoCong(hx,hy,290,{n:300,dx:s.t*26,seed:5});hoDen(hx,hy,136,{inc:81,rot:-.14,t:s.t+4,sp:1.2});
  // hành tinh nhỏ trôi trước
  moon(260+14*s.t,250,46,{c:'#8fa8e0'});rock(1700-20*s.t,180,40,{seed:3,rot:s.t*.2,c:'#3b4a8f'});
  peaks(1010,'#0d1a55',{n:5,h:260,snow:null,seed:7});peaks(1060,'#0a1240',{n:7,h:240,snow:null,seed:11});
  box(-300,1050,2600,400,'#0a1240');
  // mỏm đá tiền cảnh + Tí nhìn từ sau, viền cam vì sáng đĩa
  path('M-200 1300V980L120 930L260 860L420 880L560 830L760 850L900 905L1040 900L1160 1000L1400 1060V1300Z','#0a0c2e');path('M120 930L260 860L420 880L560 830L760 850L900 905L1040 900L1000 930L880 930L740 880L570 862L430 912L270 892L130 956Z','#e0672a');path('M1500 1300L1560 1030L1700 960L1820 1000L2000 900V1300Z','#070822');path('M1560 1030L1700 960L1820 1000L2000 900V930L1822 1026L1702 988L1566 1052Z','#a8432c');
  at(640,800);softShadow(0,52,90,14,.6);ti(0,-58,.78,{lung:1,lh:[-72,-14],rh:[lerp(74,104,s.on('kỳ lạ',.5)),lerp(-14,-150,s.on('kỳ lạ',.5))],san:0});done();g.save();g.globalCompositeOperation='screen';glow(660,690,150,'#ff8a1c',.22);g.restore();
  done();vignette(.45,'#020110')}
});

// ===== CHƯƠNG 2: lỗi có trước hay mối nguy có trước. Phép thử miếng nhung =====
// vi khuẩn tròn mập, mặt đơn giản. chet 0..1 xẹp, ao = áo mưa (kháng thuốc)
function khuan(x,y,s,o={}){const {c='#ffb34a',chet=0,ao=0,t=T,i=0,look=[0,0],mat=1,vui=.5,r=0,shut}=o,q=1+.04*sin(t*3+i)*(1-chet);at(x,y,r,s/q,s*q*lerp(1,.34,chet));const b=mix(c,'#8a6a98',chet*.85);
  for(let k=0;k<5;k++)curve(-46+k*23,-6,-52+k*24+6*sin(t*5+k+i),18,-46+k*23,22,dark(b,.3),7);
  path('M-74-52C-74-112 74-112 74-52C80 8-80 8-74-52Z',b);path('M18-96C66-90 74-74 74-52C78-14 30-6 0-8C46-24 50-66 18-96Z',dark(b,.16));oval(-34,-76,20,10,lite(b,.45),-.4);
  if(ao){path('M-84-46C-90-130 90-130 84-46C88 2 60 12 50 12C62-40 40-92 0-92C-40-92-62-40-50 12C-60 12-88 2-84-46Z','#ffd42e');path('M30-104C74-96 88-76 84-46C88 2 60 12 50 12C58-30 54-70 30-104Z','#e8a81a');for(let k=0;k<2;k++)dot(-66,-30+k*22,5,'#b5651a')}
  if(mat){if(chet>.5){for(const d of[-1,1]){line(d*20-8,-62,d*20+8,-46,'#3a1a50',6);line(d*20+8,-62,d*20-8,-46,'#3a1a50',6)}}else{eyes(0,-56,12,{gap:3.2,look,shut:shut??blink(t,i*.37),mood:o.mood||0});mouth(0,-34,18,{smile:vui,open:o.open||0})}}done()}
// đĩa petri nhìn từ trên; dom = danh sách [góc, bán kính tỉ lệ, cỡ, kháng]
const DOM=[];for(let i=0;i<64;i++)DOM.push([rand(i*3+1)*TAU,.9*sqrt(rand(i*7+2)),.55+.75*rand(i+5),[7,22,41].includes(i)]);
function dia(x,y,r,o={}){const {thach='#ffcf7a',mo=1,hien=1,thuoc=0,dau=0,c='#c9553f',ck='#ff8a2a',nap=0}=o;softShadow(x+r*.08,y+r*.16,r*1.12,r*1.1,.35);dot(x,y,r*1.06,'#d9f3f0');dot(x,y,r*1.01,'#8fc9c8');dot(x,y,r*.97,mix(thach,'#a07ae0',thuoc));g.save();fade(.35);dot(x-r*.2,y-r*.25,r*.6,lite(mix(thach,'#a07ae0',thuoc),.4));g.restore();
  DOM.forEach(([a,k,z,kh],i)=>{const px=x+cos(a)*k*r*.9,py=y+sin(a)*k*r*.9,h=clamp(hien*1.6-rand(i+90)*.6);if(h<=0)return;const song=kh?1:mo,R=r*.052*z*h;if(song<=.02)return;g.save();fade(song);dot(px+R*.2,py+R*.25,R,'#7a3a2a55');dot(px,py,R,kh&&thuoc>.3?ck:c);dot(px-R*.25,py-R*.3,R*.4,'#ffffff88');g.restore();if(kh&&dau>0)ring(px,py,r*.12*outBack(dau),'#ffffff',r*.018)});
  ring(x,y,r*1.03,'#ffffff',r*.02,-2.6,-1.4);ring(x,y,r*1.03,'#ffffffaa',r*.014,.4,1.0)}
function khoiNhung(x,y,r,o={}){const {in:p=0,k=1}=o;at(x,y,0,k);softShadow(r*.1,r*.2,r*1.15,r*1.1,.4);dot(0,0,r*1.02,'#5b1440');dot(0,0,r*.96,'#8e2560');for(let i=0;i<150;i++){const a=rand(i)*TAU,q=r*.92*sqrt(rand(i+3));line(cos(a)*q,sin(a)*q,cos(a)*q+5,sin(a)*q-9,i%3?'#a8347a':'#741a50',4)}ring(0,0,r*.99,'#d9a0b8',r*.05);if(p>0)DOM.forEach(([a,b,z],i)=>{g.save();fade(p*.8);dot(cos(a)*b*r*.9,sin(a)*b*r*.9,r*.045*z,'#ff9a7a');g.restore()});done()}
// hai nhà khoa học nhìn từ sau lưng, soi đĩa trước cửa sổ
function haiNguoi(s){const t=s.t,u=s.on('Esther',.6,.3),k=outCubic(t/3.5);bg('#0f4557','#14606e','#1c7f86');camera(960,540,lerp(1.18,1.0,k));
  box(420,-60,1080,760,'#0a3040',20);box(450,-40,1020,710,vgrad(-40,670,'#ffd98a','#ffb27a','#ff8f7a'),10);clip(()=>g.rect(450,-40,1020,710),()=>{sun(1120,250,90,{halo:2});for(let i=0;i<7;i++){box(440+i*160,430-80*rand(i+3),130,400,'#c95a6a');box(470+i*160,470-80*rand(i+3),24,30,'#ffd98a')}tree(560,720,1.1,{c:'#7a3a6a',tr:'#5b2a56'});tree(1420,740,1.3,{c:'#7a3a6a',tr:'#5b2a56'})});for(const x of[780,1120])box(x,-40,20,710,'#0a3040');box(450,300,1020,18,'#0a3040');
  for(const x of[-40,1540]){for(let r=0;r<4;r++){box(x,150+r*170,420,18,'#0a3040',6);for(let i=0;i<6;i++){const h=60+60*rand(i+r*7+x);box(x+14+i*66,150+r*170-h,48,h,['#2fa89a','#ff9a56','#ffe3a0','#c94a6a','#8fd0c0'][(i+r)%5],10);box(x+24+i*66,140+r*170-h,28,14,'#0a3040',4)}}}
  box(-200,850,2400,500,'#0a3040');box(-200,850,2400,24,'#2fa89a');for(let i=0;i<11;i++)dia(140+i*170,866-(i%2)*4,50,{});
  const nguoi=(x,to,toc,da,kieu,nh)=>{at(x,1120+4*sin(t*1.6+x),.02*sin(t*1.1+x),to);path('M-230 60C-240-190-190-330 0-340C190-330 240-190 230 60Z','#f3fffb');path('M60-334C190-310 240-190 230 60H120C150-100 130-260 60-334Z','#c3dfdc');line(0,-330,0,60,'#c3dfdc',6);path('M-80-332Q0-280 80-332L60-372H-60Z','#ffffff');box(-36,-420,72,80,dark(da,.12),20);at(0,-470,nh);
    if(kieu){path('M-128 40C-160-100-90-170 0-170C90-170 160-100 128 40C140 84 70 96 0 92C-70 96-140 84-128 40Z',toc);for(let i=0;i<5;i++)curve(-92+i*46,70,-104+i*50,-30,-60+i*30,-130,lite(toc,.16),9)}else{dot(0,-40,112,da);dot(-110,-24,24,da);dot(110,-24,24,da);path('M-114-20C-126-150 126-150 114-20C96 34 60 46 0 46C-60 46-96 34-114-20Z',toc);path('M-70 40Q0 66 70 40L56 70H-56Z',da)}done();done()};
  const nang=smooth((t-1.0)/1.2),dx=960+20*sin(t*.9),dy=lerp(560,330,nang)+6*sin(t*1.4);
  limb(700,860,dx-120,dy+20,300,320,-1,'#dff3ef',92);dot(dx-118,dy+18,44,'#ffc9a0');nguoi(560,1.0,'#7a3a2a','#ffc9a0',1,.12);nguoi(1370,1.08,'#3a2430','#f0b48a',0,-.1);
  glow(dx,dy,260,'#fff3c0',.6*nang);dia(dx,dy,122,{});for(let i=0;i<4;i++)box(dx-128+(i%2)*4,dy-26+i*20,52,17,'#ffc9a0',8);
  tag(1630,120,'1952',{p:smooth((t-.5)/.4),size:84,b:'#c94a6a',r:.03});done();vignette(.35,'#06222e')}
// cận cực ngang mặt thạch: sợi nhung chạm xuống, nhấc vi khuẩn dính theo. k = 0..1
function soiNhung(k){const t=T,ha=bump(k,0,.36,.5,.95),y0=lerp(-330,60,ha);bg('#4a1038','#8e2560','#e8765a');glow(960,700,900,'#ffb27a',.6);
  for(let i=0;i<30;i++){const x=-60+i*70,q=duong([[x,y0-60],[x+16*sin(i+t),y0+140],[x-12*sin(i*2+t),y0+320+30*rand(i)]],6);dai(q,u=>17-7*u,i%2?'#6a1648':'#7a1c54')}
  path('M-200 800Q960 740 2120 800V1300H-200Z',vgrad(760,1080,'#ffd98a','#f09a3a'));for(let i=0;i<24;i++)oval(2100*rand(i)-60,840+220*rand(i+4),50+40*rand(i),6,'#ffe9b0');
  const V=[150,430,760,1080,1400,1730];V.forEach((x,i)=>{softShadow(x,836,96,16,.3);khuan(x,830,1.35,{i,c:i%2?'#ff8a5a':'#ffb04a',look:[0,-.9],mood:.7,open:ha>.6?.4:0,vui:.2})});
  for(let i=0;i<13;i++){const x=-20+i*164+20*sin(i*3),co=i%2,L=co?600:520+70*rand(i),q=duong([[x,y0-80],[x+30*sin(i+t*1.2),y0+L*.4],[x-24*sin(i*2+t),y0+L*.75],[x+10*sin(i+t*2),y0+L]],7);dai(q,u=>30-12*u,i%3?'#b8387e':'#a02c6c');dai(q,u=>8-3*u,'#e070a8',-1.4);const e=q[q.length-1];dot(e[0],e[1],19,'#d85a9a');
    if(co&&k>.46){const d=.1*sin(t*5+i);at(e[0],e[1],d);khuan(0,112,1.05*outBack((k-.46)/.1),{i:i+2,c:i%4===1?'#ff8a5a':'#ffb04a',look:[.6*sin(i),.8],mood:1,open:.35,vui:.5});done()}}
  box(-200,y0-900,2400,860,'#5b1440');for(let i=0;i<20;i++)dot(-40+i*106,y0-44,40,'#5b1440');vignette(.35,'#2a0620')}
KZ.enter({'nghi-ngo':{type:'iris',x:960,y:560,len:.6},'mieng-nhung':{type:'push',dir:'left',len:.6},'dia-thuoc':{type:'zoom',x:1330,y:560,len:.7},'truoc-bao':{type:'zoom',x:960,y:500,len:.6}});
KZ.film({
'nghi-ngo'(s){const t=s.t,a=s.hit('danger comes'),b=s.on('right mistake',.6,.2),r=s.on('For a long time',1.0,.2,inOut),z=lerp(1.1,1,s.p);camera(960,540,z);bg('#3a1766','#8a2f6a','#ff7a4a');
  // tường gạch, cửa sổ hắt sáng
  g.save();fade(.18);for(let y=0;y<9;y++)for(let x=0;x<16;x++)box(-100+x*140+(y%2)*70,y*92-10,132,84,'#ffffff',6);g.restore();poly([[560,-60],[2000,-60],[2000,880],[760,880]],'#ffb56a');poly([[620,-60],[1960,-60],[1960,860],[800,860]],alpha('#ffe08a',.55));
  // bóng quái vật
  const m=clamp((a+.9)/.9)*(1),q=outBack(m),br=1+.03*sin(t*4);if(m>0){g.save();fade(.9);at(lerp(2300,1380,q),880,0,1.0*br,br*lerp(.8,1,q));path('M-330 0C-360-260-330-520-230-600L-270-760L-150-660C-60-700 60-700 130-660L250-780L220-600C330-500 350-250 330 0Z','#3a0f4a');for(const d of[-1,1])for(let i=0;i<3;i++)at(d*330,-330+i*26,d*(.5-.35*i)+(d<0?PI:0)+.1*sin(t*5+i)),box(0,-16,170,32,'#3a0f4a',16),done();path('M-150-330L-110-250L-70-330L-30-250L10-330L50-250L90-330L130-250L150-330Q0-210-150-330Z','#ff7a4a');for(const d of[-1,1])poly([[d*40,-480],[d*150,-530],[d*130,-440]],'#ffe08a');done();g.restore()}
  box(-400,880,2800,400,vgrad(880,1080,'#5b1f5e','#2a0f40'));box(-400,872,2800,16,'#ff9a5a');
  // tờ giấy nhân vật có tay chân, khiên mọc ra; rồi đảo thứ tự: khiên có trước
  const fear=a>-.4?1:0,sw=r;const px=560,py=612;softShadow(px,884,190,24,.5);for(const d of[-1,1])limb(px+d*46,py+130,px+d*58,880,72,78,-1,X.muc,16);for(const d of[-1,1])box(px+d*58-22+d*8,868,52,18,X.muc,9);
  const sh=fear*2.5*sin(t*46)*(1-b);at(px+sh,py,-.05*fear*(1-b)+.03*sin(t*2));giay(0,0,1.12,0,'',{bay:.25});eyes(0,-52,30,{gap:2.5,look:a>-.5?[.8,-.35]:[sin(t*2)*.6,.1],mood:fear*(1-b)*1.1});mouth(0,18,56,{smile:b>.5?.7:-.5,open:fear*(1-b)*.5});done();
  const kh=max(outBack(b),0);if(kh>0){const hx=px+205;limb(px+118,py+10,hx-30,py+30,90,90,-1,X.muc,16);at(hx,py+30,.05*sin(t*3),kh);path('M-92-116Q0-150 92-116C98 20 60 96 0 134C-60 96-98 20-92-116Z','#ffe08a');path('M-72-98Q0-126 72-98C76 14 46 76 0 106C-46 76-76 14-72-98Z','#5fae2c');path('M0-114Q40-112 72-98C76 14 46 76 0 106Z','#3f8a3a');lanTren(0,0,0,.62,{c:X.giay});done()}
  if(b<=0)limb(px+118,py+10,px+180,py+70+10*sin(t*9),70,70,-1,X.muc,16);limb(px-118,py+10,px-180,py-60*fear+30,80,80,fear?-1:1,X.muc,16);
  // hai tờ thẻ thứ tự bay lên, đổi chỗ qua lại: chưa ai chắc
  if(r>0){dim(.5*r,'#1f0d3d');const ph=smooth(.5+.5*sin((s.hit('For a long time'))*2.6)*1.6),yy=lerp(1500,520,outBack(r));const the=(x,k,c)=>{at(x,yy+8*sin(t*2+x),.03*sin(t+x),1.15);box(-172,-222,360,460,'#12062e66',30);box(-180,-230,360,460,c,30);if(k){path('M-100 110C-110-20-90-100-60-120L-80-180L-30-140C-10-146 10-146 30-140L80-180L60-120C90-100 110-20 100 110Z','#3a0f4a');for(const d of[-1,1])poly([[d*14,-60],[d*56,-80],[d*50,-46]],'#ffe08a')}else{path('M-92-116Q0-150 92-116C98 20 60 96 0 134C-60 96-98 20-92-116Z','#5fae2c');path('M0-134Q50-130 92-116C98 20 60 96 0 134Z','#3f8a3a')}done()};
    const u=lerp(610,1310,ph),v=lerp(1310,610,ph);the(u,1,'#ff9a5a');the(v,0,'#fff0d0');g.save();fade(r);arrow(870,yy,1050,yy,'#ffffff',18,r);text(960,yy-130,'?',150*(1+.06*sin(t*6)),{c:'#ffd36b',w:900});g.restore()}
  done();vignette(.35,'#1f0a3a')},
'mieng-nhung'(s){const V=s.on('pressed a piece',.7,.75,inOut);if(V<1)haiNguoi(s);if(V<=0)return;g.save();if(V<1){g.beginPath();g.arc(760,560,1500*V,0,TAU);g.clip()}const t=s.t,a=s.hit('pressed a piece'),b=s.hit('Then they pressed'),B=s.on('Then they pressed',.9,.4,inOut);bg('#1c7f86','#14606e','#0f4557');
  camera(lerp(760,1330,B),lerp(560,555,B),lerp(1.18,.98,B)+.02*s.p);
  stamp('ban',-300,-200,2900,1600,()=>{g.translate(300,200);for(let i=0;i<10;i++)box(-300,-200+i*170,2900,160,i%2?'#23909680':'#1a748080',0);for(let i=0;i<40;i++)curve(-300+2900*rand(i),-200+1600*rand(i+3),-200+2900*rand(i),-190+1600*rand(i+3),-100+2900*rand(i),-196+1600*rand(i+3),'#ffffff12',5)});
  // đồ trên bàn
  at(180,180,-.3);box(-120,-160,300,400,X.giay,10);for(let i=0;i<8;i++)box(-90,-120+i*40,180+40*rand(i),10,'#8fb8b0',5);dot(110,170,34,'#ffb34a');done();at(60,900,.4);box(-20,-240,40,480,'#ff7a3c',14);poly([[-20,240],[20,240],[0,300]],'#ffe0b0');done();
  at(2230,200,.2);dot(0,0,130,'#ffffff22');dot(0,0,100,'#7a4a2a');ring(0,0,118,'#f3fffb',26);ring(140,0,50,'#f3fffb',22);done();
  const gio2=[1130,1530,1930];
  dia(700,600,250,{c:'#c9553f'});gio2.forEach((x,i)=>{const hi=clamp((b-.95-i*.85)/.6);dia(x,600,186,{hien:hi,thach:'#ffe3a0'})});
  // khối nhung: hạ xuống đĩa gốc, nhấc lên, rồi in lần lượt
  const hv=smooth((a-1.0)/max(.5,s.at('Then they pressed')-s.at('pressed a piece')-1.2));let kx=700,ky=600,kk=1.5,P0=0;const da=clamp((a+.35)/.55),up=smooth((a-.75)/.5);if(a<.75){const e=outCubic(da);kx=lerp(1250,700,e);ky=lerp(-420,600,e);kk=lerp(1.75,1.0,inCubic(da))}else{kx=lerp(700,860,up)+130*hv;ky=lerp(600,360,up)+22*sin(hv*PI*3);kk=lerp(1,1.12,up);P0=1}
  if(b>-.2){const j=clamp(floor((b+.2)/.85),0,3),f=frac((b+.2)/.85),x0=j===0?990:gio2[j-1],y0=j===0?360:600;if(j<3){const m=smooth(f/.5);kx=lerp(x0,gio2[j],m);ky=lerp(y0,600,m)-90*sin(m*PI);kk=f<.5?1.0+.35*sin(m*PI)+.12*(1-m):f<.72?lerp(1.0,.93,sin((f-.5)/.22*PI)):lerp(1,1.12,(f-.72)/.28)}else{const m=smooth((b+.2-2.55)/.6);kx=lerp(1930,2150,m);ky=lerp(600,-300,m);kk=1.2}P0=1}
  if(a>-1.2||b>0){khoiNhung(kx,ky,b>-.2?lerp(238,186,clamp((b+.2)*3)):238,{in:P0,k:kk});tay(kx+300*kk,ky-250*kk,2.36,1.25,{ao:'#f3fffb',da:'#ffc9a0',nam:.35})}
  // tay thứ hai giữ đĩa
  tay(700-330,600+290,-.72,1.2,{ao:'#d8efe8',da:'#f0b48a',nam:.2,lat:1});
  done();{const m0=.95,m1=s.at('Then they pressed')-s.at('pressed a piece')-.45;if(a>m0&&a<m1)clip(()=>g.arc(960,540,1300*min(outCubic((a-m0)/.4),1-inCubic((a-m1+.35)/.35)),0,TAU),()=>soiNhung(clamp((a-m0-.15)/(m1-m0-.35))))}vignette(.35,'#06222e');g.restore()},
'dia-thuoc'(s){const t=s.t,a=s.hit('Almost everything'),b=s.hit('But a few'),C=s.on('And from copy',.8,.2,inOut),wv=clamp((t-.3)/(s.at('Almost everything')+.7)),cx=lerp(-300,2300,wv);
  if(C<1){{const f=smooth(b/1.0);camera(lerp(lerp(900,960,s.p),930,f),lerp(540,700,f),lerp(1.06,1.5,f))}bg('#ffdf8a','#ffb25a','#f0843a');glow(1500,200,600,'#fff6c8',.8);
    // thành đĩa như vách kính xa, đồng thạch
    g.save();fade(.6);path('M-200 470Q960 250 2120 470V540Q960 330-200 540Z','#ffffff88');g.restore();for(let i=0;i<26;i++){const x=(i*97)%2100-60,k=.28;const de=smooth((cx-x)/160)*(i===7?0:1);khuan(x,520+20*sin(i),k,{i,chet:de,mat:0,c:'#e8765a'})}
    path('M-300 540Q960 440 2220 540V1300H-300Z',vgrad(480,1080,'#ffcf6a','#f09a3a'));
    const dam=wv>0?1:0;g.save();g.beginPath();g.rect(-300,430,cx+300+60*sin(t*3),900);g.clip();fade(.62);path('M-300 540Q960 440 2220 540V1300H-300Z',vgrad(480,1080,'#a884f0','#6a3ab8'));g.restore();
    // hàng vi khuẩn gần
    const L=[];for(let i=0;i<9;i++)L.push([40+i*235,690+18*sin(i*2),.95,i]);for(let i=0;i<7;i++)L.push([-20+i*330,930+20*cos(i*2),1.65,i+20]);
    L.forEach(([x,y,k,i])=>{const kh=[3,23,25].includes(i),de=kh?0:smooth((cx-x-90)/200);softShadow(x,y+18*k,84*k,14*k,.3);khuan(x,y,k,{i,chet:de,c:i%3?'#ff8a5a':'#ffb04a',ao:kh&&cx>x-60?1:0,look:cx<x?[-.8,-.2]:b>0?[0,-.5]:[.7,0],mood:de>0&&de<.5||cx<x&&x-cx<500?1:0,vui:kh?.8:cx<x?.4:-.4,open:kh&&b>0?.35:0})});
    // làn thuốc tím như sóng
    if(wv<1){for(let i=0;i<16;i++){const y=420+i*46;dot(cx+60*sin(t*5+i*1.3),y,58+18*sin(i*2+t*4),i%2?'#8a5ae0':'#a884f0')}for(let i=0;i<18;i++){const k=frac(rand(i)+t*.8);dot(cx+40+220*k,380+650*rand(i+4)-90*sin(k*PI),13*(1-k)+3,'#c9b0ff')}}
    done()}
  if(C>0){g.save();fade(C);bg('#1c5f78','#174a66','#123a56');const m=s.on('same places',.9,.55,inOut);camera(960,540,lerp(1.0,1.12,m));for(let i=0;i<10;i++)box(-300,-200+i*170,2900,160,i%2?'#ffffff08':'#00000010');
    const X3=[400,960,1520];const dd=s.on('from copy',.5,-.1);
    // các đĩa chồng khít lên nhau
    [0,2,1].forEach(i=>{const x=lerp(X3[i],960,m),y=lerp(540+(i%2?40:-20),540,m);g.save();if(i!==1)fade(1-m*.4);dia(x,y,lerp(250,330,m),{thuoc:1,mo:.0,dau:dd,ck:'#ffd42e'});g.restore()});
    if(m>.6){const p=(m-.6)/.4;[7,22,41].forEach((i)=>{const[a1,k]=DOM[i],px=960+cos(a1)*k*330*.9,py=540+sin(a1)*k*330*.9;khuan(px,py+34,.62*outBack(p),{ao:1,i,vui:.9})})}
    done();g.restore()}
  vignette(.28,'#2a1040')},
'co-san'(s){const t=s.t,v=s.on('And there',.8,.2,inOut),a=s.on('already sitting',.6,.35),nv=s.on('never touched',.5,.2);
  if(v<1){camera(lerp(960,1070,v),lerp(540,600,v),lerp(1.02,3,inCubic(v)));bg('#1c7f86','#14606e','#0f4557');for(let i=0;i<10;i++)box(-300,-200+i*170,2900,160,i%2?'#ffffff0a':'#00000010');
    // ba đĩa tím gạt sang trái, đĩa đầu trượt vào
    const p=outBack(clamp((t+.05)/.9)),pp=inOut(t/1.6);for(let i=0;i<3;i++)dia(lerp(560+i*380,-260+i*150,pp),lerp(300,250+i*230,pp),170,{thuoc:1,mo:0,ck:'#ffd42e'});
    dia(lerp(2500,1060,p),590,400,{});
    // kính lúp do tay cầm, lướt rồi dừng
    const D=DOM[22],tx=1060+cos(D[0])*D[1]*360,ty=590+sin(D[0])*D[1]*360,q=inOut(clamp((t-1.2)/2.4)),lx=lerp(1500,tx,q)+60*sin(t*1.6)*(1-q),ly=lerp(330,ty,q)+50*cos(t*1.3)*(1-q);if(t>.6){const e=outBack((t-.6)/.6);at(lx+900*(1-e),ly+500*(1-e),0);clip(()=>g.arc(0,0,150,0,TAU),()=>{dot(0,0,150,'#ffdc98');g.save();g.scale(2.4,2.4);g.translate(-lx,-ly);DOM.forEach(([a1,k,z],i)=>{const px=1060+cos(a1)*k*360,py=590+sin(a1)*k*360,R=21*z;dot(px,py,R,'#c9553f');dot(px-R*.25,py-R*.3,R*.4,'#ffffff88')});g.restore();oval(-60,-80,60,26,'#ffffff55',-.6)});ring(0,0,152,'#ffc93d',22);ring(0,0,164,'#b5651a',5);at(0,0,.75);box(158,-20,210,40,'#7a2a4a',18);done();at(112*1.7,112*1.6+40,PI+.75);done();tay(330,322,PI+.75,1.25,{ao:'#f3fffb',da:'#ffc9a0',nam:.8});done()}
    if(nv>0&&v<.2){at(1530,200,.04);tag(0,0,'NO DRUG',{p:nv,size:60,b:'#5fae2c',r:0});done()}
    done()}
  if(v>.55){const al=smooth((v-.55)/.4),k=lerp(1.25,1,al);g.save();fade(al);camera(lerp(960,985,al),lerp(560,640,smooth((s.p-.55)/.4)),k+.45*smooth((s.p-.55)/.4));
    // trên mặt thạch, trời nắng: con kháng thuốc mặc áo mưa ngồi uống trà
    bg('#8fe3f0','#d6f7d8','#fff0b0');sun(1560,190,96,{halo:1.8});clouds(4,{y0:90,y1:260,s:.8});path('M-200 560Q960 420 2120 560V1300H-200Z',vgrad(500,1080,'#ffd98a','#f5a94a'));for(let i=0;i<30;i++){const x=2100*rand(i)-60,y=580+470*rand(i+4);oval(x,y,40+30*rand(i),6,'#ffe9b0')}
    [[250,700,1.0],[520,640,.75],[1330,650,.8],[1650,730,1.05],[180,960,1.7],[1700,985,1.8]].forEach(([x,y,q,],i)=>{softShadow(x,y+16*q,84*q,14*q,.3);khuan(x,y,q,{i:i+3,c:i%2?'#ff8a5a':'#ffb04a',look:[x<960?.9:-.9,0],mood:.4,vui:.1})});
    const e=1,x=940,y=860;softShadow(x,y+30,260,34,.35);path('M700 890h90v-90h330v90h90v-130q0-40-40-40H740q-40 0-40 40Z','#7a45b0');box(690,740,60,170,'#5b2a86',26);box(1130,740,60,170,'#5b2a86',26);khuan(x,y-40,2.7,{ao:1,i:2,look:[.2+.5*sin(t*.9),.1],vui:.9,shut:a>.5?bump(s.hit('already sitting'),.2,.35,.9,1.1):undefined});
    // ô che, tách trà
    const cup=a*bump(s.hit('already sitting'),-.2,.3,1.1,1.6);const tx=lerp(1180,1035,cup),ty=lerp(770,706,cup);limb(1080,760,tx+30,ty+16,110,110,-1,'#ffb34a',26);at(tx,ty,-.35*cup,1.1);path('M-44-34h88C44 10 26 34 0 34C-26 34-44 10-44-34Z','#fff');ring(48,-8,17,'#fff',9);oval(0,-34,44,10,'#c97a3a');done();smoke(tx,ty-40,{n:5,h:150,w:16,c:'#ffffff',lean:20});
    done();g.restore()}
  vignette(.28,'#0f2f3a')},
'truoc-bao'(s){const t=s.t,p=s.on('already in the pile',.8,.3,inOut),u=s.hit('umbrella'),d=s.on('sunny day',1.2,.1);
  camera(lerp(520,1090,p),lerp(800,560,p),lerp(1.7,1.12,p)+.02*s.p);bg('#4fc3e8','#a5ecea','#fff0b8');sun(420,190,110,{halo:2});clouds(4,{y0:70,y1:230,s:.75,seed:8});
  // mây đen ló ra góc phải khi nói "sunny day"
  at(lerp(2500,1820,d),190,0,2.0);cloud(0,0,1,'#4a2a7a');cloud(-130,40,.8,'#5b3a90');done();if(d>.7&&frac(t*1.4)<.12)path('M1700 260L1650 380L1700 370L1660 480',"#fff3a0",12);
  water(470,vgrad(470,650,'#1fb0c4','#6fe0d2'),{amp:7});at(1250+30*sin(t*.3),470,.03*sin(t));path('M-90 0H90L60 40H-60Z','#ff7a3c');path('M0-6V-170L80-20Z',X.giay);path('M-8-6V-140L-66-20Z','#ffd36b');done();
  path('M-300 640Q500 560 1100 620T2300 600V1300H-300Z',vgrad(600,1080,'#ffe6a0','#ffc46a'));for(let i=0;i<60;i++)dot(2300*rand(i)-150,680+400*rand(i+5),4,i%2?'#fff3c8':'#e8a85a');
  co(150,720,1.0,.12);co(1790,700,.9,-.14,{seed:3});
  // dân tắm nắng: thằn lằn nằm khăn
  const khan=(x,y,k,c,dir,i)=>{at(x,y,0,k*dir,k);path('M-230-14L190-30L230 26L-200 46Z',c);path('M-120-18L-60-20L-28 40L-94 42Z','#ffffff66');path('M40-24L100-26L136 32L72 35Z','#ffffff66');const lk=u>-.1?1:0;const q=[[92,-62],[60,-34],[0,-18],[-70,-10],[-150,2],[-230,14+6*sin(t*2+i)]];lan(q,{w:34,goc:lk?-.25-.2*lk:-.5,look:lk?[.7,-.2]:[0,-.5],lid:lk?.05:.5,shut:lk?undefined:(i%2?1:0),vui:lk?.1:.8,L:.8,chan:[{u:.1,x:96,y:10,b:-1,r:.2,xa:1},{u:.4,x:-50,y:22,b:-1,r:.2,xa:1},{u:.42,x:-100,y:34,b:-1,r:.2},{u:.12,x:60,y:26,b:-1,r:.2}]});done()};
  khan(420,770,.95,'#ff6f86',1,0);khan(760,690,.7,'#7a5ad0',1,1);khan(1500,700,.7,'#ff9a3c',-1,2);khan(1620,850,1.1,'#2fa89a',-1,3);
  // chồng giấy: lỗi nằm sẵn, chính là con cầm ô
  const o=outBack(clamp((u+.1)/.5)),x=1060,y=880;softShadow(x,y+10,200,26,.35);
  for(let i=0;i<9;i++){at(x+6*sin(i*2),y-6-i*9,.03*sin(i*3));box(-150,-6,300,10,i%2?X.giay:X.giay2,3);done()}
  {const Y=y-84,q=[[x-6,Y-236],[x+14,Y-196],[x+36,Y-130],[x+34,Y-62],[x+86,Y-20],[x+190,Y-6],[x+262,Y-50+10*sin(t*3)]];lan(q,{w:46,goc:PI+.1,look:[u>1?-.4:.5*sin(t*1.6),-.1],mat:1.1,vui:.7,lid:.1,chan:[{u:.09,x:x-70,y:Y-120,b:1,r:PI-.4,xa:1},{u:.4,x:x-16,y:Y,b:1,r:PI,xa:1},{u:.43,x:x+44,y:Y,b:1,r:PI},{u:.12,x:x-40,y:Y-196,b:1,r:-1.8}]});
    line(x-46,Y-150,x-46,Y-430-40*o,'#7a3a2a',11);at(x-46,Y-430-40*o,.05*sin(t*1.7),lerp(.14,1,o),1);path('M-270 44C-250-130 250-130 270 44Q216 8 162 44Q108 8 54 44Q0 8-54 44Q-108 8-162 44Q-216 8-270 44Z','#d9342f');path('M54 44C50-60 30-92 0-92C60-108 246-70 270 44Q216 8 162 44Q108 8 54 44Z','#a8253a');path('M-54 44C-50-60-30-92 0-92C-20-92-150-60-162 44Q-108 8-54 44Z','#ff6a5a');done()}
  khan(240,985,1.35,'#ffd36b',1,4);
  done();vignette(.18,'#8a4a2a')},
});

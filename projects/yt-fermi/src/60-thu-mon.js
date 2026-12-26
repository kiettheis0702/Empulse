// ===== BỘ LỌC LỚN, phần sau: cỏ xanh dưới đèn, rồi Sao Hỏa =====
KZ.enter({'cu-sut':{type:'push',dir:'left',len:.5},'hai-nga':{type:'wipe',dir:'left',len:.5},'tin-buon':{type:'push',dir:'up',len:.6},'vien-da':{type:'push',dir:'left',len:.6}});
KZ.film({
'cu-sut'(s){const M=[s.at('cú sút'),s.at('hóa chất'),s.at('tế bào'),s.at('bộ não'),s.at('tàu liên sao'),s.at('chực vồ')],X=[200,900,1800,2700,3600,4300];let xb=200;for(let i=0;i<5;i++)if(s.t>M[i])xb=lerp(X[i],X[i+1],i?smooth((s.t-M[i])/(M[i+1]-M[i])):outCubic((s.t-M[i])/(M[i+1]-M[i])));
  const sut=s.t-M[0],gd=M.slice(1).filter(m=>s.t>=m-.15).length,cx=lerp(480,max(480,xb+190),smooth((s.t-M[0])/.5)),bat=s.on('chực vồ',.28,.02,inCubic),dam=s.hit('chực vồ')-.26,[qx,qy]=dam>0?shake(26*exp(-dam*5)):[0,0];
  bg('#06203f','#0f5a78','#7ad0a0');stars({seed:61,n:80,a:.7});fDenSan(220-(cx*.12)%500,150,.9);fDenSan(1650-(cx*.12)%500,120,1);fKhanDai(430,{dx:cx*.35});camera(cx+qx,540+qy,1);fCo(686,{dx:0});
  for(let i=-1;i<16;i++)box(-200+i*380,930,210,16,'#ffffffaa',7);
  // bốn cổng, mỗi cổng một chặng
  for(let j=0;j<4;j++){const x=X[j+1],k=outBack((s.t-M[j+1]+.55)/.5),qua=s.t-M[j+1]-.12;box(x-22,330,30,560,'#dfe8f5',8);box(x+150,250,34,700,'#ffffff',8);path(`M${x-22} 330L${x+150} 250H${x+184}L${x+8} 330Z`,'#ffffff');for(let i=0;i<5;i++)line(x-8,400+i*96,x+160,340+i*122,'#ffffff55',5);
    if(k>0){dot(x+70,176,118*k,'#0a2a40');dot(x+70,170,112*k,['#0f6a7a','#c2502f','#5a2f8a','#1f3f8f'][j]);ring(x+70,170,106*k,'#ffd35c',9);fBieuTuong(j,x+70,172,.86*k)}
    // găng vồ trượt quả chính nhưng tóm quả theo sau
    const v=qua>-.1&&qua<1.4?bump(qua,.12,.34,.75,1.25):0;if(v>0){const vy=lerp(-420,760,v);fVo(x-150,vy,.86,{rot:.05});if(qua>.34)fHanhTinh(['nhot','bang','xop','lava'][j],x-150,vy+150,70,{mat:1,mood:1,smile:-.8,open:.5,atmo:null});if(qua>.34)puff(x-150,920,qua-.34,{r:190,n:9,c:'#c8ffd0'})}
    if(qua<.34){const fx=lerp(x-1050,x-150,smooth((qua+1.1)/1.44));if(qua>-1.1)fHanhTinh(['nhot','bang','xop','lava'][j],fx,890-150*abs(sin(qua*5+j)),64,{mat:1,look:[.8,0],mood:.5,open:.3,rot:s.t*5,atmo:null})}}
  // giày sút
  const g0=sut<0?lerp(-.2,.9,smooth((sut+.7)/.45)):lerp(.9,-.9,outCubic(sut/.22));if(sut<1.2){at(-120,420,g0);box(-70,-500,140,760,'#1f3f8f',50);box(-62,60,124,220,'#ffffff',30);path('M-84 260H70Q190 280 226 356Q226 396 180 396H-84Z','#ff6a2a');path('M-84 260H70Q120 268 150 292Q40 330-84 316Z','#ff9a4a');for(let i=0;i<5;i++)box(-70+i*56,392,30,26,'#1c1433',6);done();if(sut>0)burst(130,850,sut,{r:300,n:18,c:['#fff','#ffe08a','#8fe8a0']})}
  // Trái Đất là quả bóng chính
  const by=sut<0?880:880-210*abs(sin((s.t-M[0])*4.2))*(1-bat),sq=dam>0?.72+.28*smooth(dam*3):1;if(sut>0)for(let i=1;i<5;i++){g.save();fade(.16*(5-i)/4);dot(xb-i*62,by+i*8,86-i*10,'#c8f6ff');g.restore()}
  at(xb,by+(1-sq)*90,0,1/sq,sq);earth(0,0,96,{spin:s.t*.6,atmo:null});eyes(6,-10,22,{gap:2.9,look:[.8,bat>.3?-.9:0],mood:.6,seed:3});mouth(6,34,34,{open:.35+.3*bat,smile:sut<0?-.2:.5});done();
  if(bat>0){oval(xb,980,lerp(420,240,bat),34,'#06203f77');fVo(xb+(dam>.7?14*sin(dam*26)*exp(-(dam-.7)*2):0),lerp(-520,690,bat)-(dam>.5?70*abs(sin((dam-.5)*5)):0),1.1);if(dam>.5)eyes(xb+4,905,24,{gap:2.9,look:[0,-.9],mood:1,seed:3});puff(xb,950,dam,{r:380,n:12,c:'#c8ffd0'})}
  done();vignette(.28,'#04182c')},
'truoc-hay-sau'(s){const xu=s.on('Vậy Trái Đất',1.1,.5,inOut),qua=s.on('lọt qua anh rồi',.8,.45,inOut),hay=s.on('hay anh còn',.7,.15,inOut),phia=s.on('phía trước',.6,.25,outBack);
  bg('#041a2c','#0c4a52','#2f8a6a');stars({seed:62,n:120});camera(960,lerp(360,640,xu),lerp(1.05,1.12,xu)+.05*s.p);
  fKhanDai(250,{im:1,c:['#0a3040','#0d3a4a']});fCo(520,{c1:'#14643c',c2:'#1a7345'});fDenSan(120,-10,.9);fDenSan(1800,-10,.9);
  // bảng điểm trống trơn, nhện giăng tơ
  const b=1-xu;box(560,-20,800,300,'#0a2a40',24);box(576,-4,768,268,'#04141f',16);for(const x of[720,960,1200])ring(x,130,70,'#1f6a5a',5);for(const x of[720,960,1200])text(x,134,'0',150,{c:'#8bffb0',w:900,qa:x===720&&b>.6});for(const d of[-1,1])box(960+d*330-14,280,28,260,'#0a2a40');for(let i=0;i<4;i++){line(1356,-10,1356-150+i*46,130-i*8+i*i*6,'#ffffff66',3)}for(let i=1;i<4;i++)curve(1356-i*46,-10,1356-i*30,20+i*24,1356,i*44,'#ffffff66',3);{const ny=120+50*sin(s.t*1.4);line(1290,0,1290,ny,'#ffffff88',3);dot(1290,ny,16,'#2a1a3a');eyes(1290,ny,5,{gap:3});for(const d of[-1,1])for(let i=0;i<3;i++)curve(1290+d*12,ny,1290+d*30,ny-14+i*8,1290+d*34,ny+10+i*8,'#2a1a3a',3)}
  // đống bóng vỡ hai bên khung thành, cỏ khô lăn
  fKhungThanh(960,650,900,300);for(let i=0;i<9;i++){const d=i%2?1:-1,x=960+d*(520+60*(i%4)),y=650-(i>5?70:0)-20*rand(i);fHanhTinh(i*2+1,x,y,46+14*rand(i),{mat:1,shut:1,smile:-.5,atmo:null,rot:i})}
  { // một quả nữa lăn tới, sắp vào thì bị vớt mất
    const q=s.t-.5,R=1.7;if(q>0&&b>.02){const k=clamp(q/R),X=lerp(-60,940,smooth(k)),Y=655-190*abs(sin(k*PI*2.5))*(1-k*.5),v=bump(q,R-.32,R,R+.5,R+1.1),bat=q>R;if(!bat)fHanhTinh('khi',X,Y,56,{mat:1,look:[.9,0],open:.5,smile:.8,rot:s.t*5,atmo:null});if(v>0){const vy=lerp(-500,570,v);fVo(950,vy,.8);if(bat)fHanhTinh('khi',950,vy+140,56,{mat:1,shut:0,mood:1,smile:-.8,open:.4,atmo:null})}puff(950,650,q-R,{r:200,n:9,c:'#c8ffd0'})}}
  { const k=frac(s.t*.22),x=lerp(-100,2050,k),y=680-60*abs(sin(s.t*3));at(x,y,s.t*4);for(let i=0;i<7;i++)ring(8*cos(i),8*sin(i*2),34-i*2,'#c9a05a',4,i,i+4.6);done()}
  // Trái Đất lăn giữa sân
  if(xu>0){const X=960+110*sin(s.t*.8),Y=lerp(1500,830,outCubic(xu));
    // kẻ đứng phía sau: bóng thủ môn nhỏ dần ở bên trái
    const a=qua*(1-hay);if(a>0){g.save();fade(a);g.save();g.translate(330,900);g.scale(.62,.62);fThuMon(0,0,1,{look:[1,.2],lh:[-330,-300],rh:[330,-300],mood:.4,smile:-.3});g.restore();for(let i=0;i<4;i++)curve(X-190-i*60,Y+90,X-215-i*60,Y+76,X-240-i*60,Y+92,'#c8ffd0',7);g.restore()}
    // kẻ đứng phía trước: găng khổng lồ từ sương mù bên phải
    if(phia>0||hay>0){g.save();fade(hay);const gx=lerp(2500,1560,phia);oval(X+60,Y+150,lerp(200,640,phia),60,'#021018aa');for(const [dy,r] of [[-330,-.85],[60,-1.35]]){at(gx,Y+dy+14*sin(s.t*3+dy),r);box(-80,60,160,900,'#8e1230',40);box(-80,60,100,900,'#d8203f',40);fGang(0,0,-1,1.9);done()}g.restore()}
    softShadow(X,Y+160,190,28,.5);earth(X,Y,168,{spin:s.t*.2,atmo:'#8fe8ff'});const lk=hay>.3?[.95,-.2]:qua>.2?[-.95,0]:[.7*sin(s.t*2.4),-.1];eyes(X+30*lk[0],Y-20,38,{gap:2.8,look:lk,mood:.5+.5*hay,seed:2});mouth(X+30*lk[0],Y+58,54,{smile:hay>.3?-.7:qua>.3?.7:-.1,open:hay>.3?.5:0});for(const d of[-1,1])limb(X+d*150,Y+40,X+d*(210-60*hay),Y+40-80*hay+10*sin(s.t*9)*hay,60,60,d,'#1f7fe0',24)}
  for(let i=0;i<9;i++){const x=(rand(i+3)*2500+s.t*(30+20*i))%2500-300;g.save();fade(.16+.12*xu);oval(x,960+40*sin(i),330,60,'#c8ffe8');g.restore()}
  done();vignette(.4,'#02121c')},
'hai-nga'(s){const k=s.on('Nếu anh ở phía trước',.8,.35,inOut),n=s.t-.2;
  const A=cx=>{bg('#ffcf5a','#ffe9a0','#8fd87a');rays(cx,560,{n:16,r:1500,c:'#ffffff',a:.3});box(-100,760,2200,400,'#3fae5c');for(let i=0;i<16;i++)if(i%2)poly([[cx+(i-8)*140,760],[cx+(i-7)*140,760],[cx+(i-7)*300,1100],[cx+(i-8)*300,1100]],'#4fc06c');
    const k2=smooth(k),ex=cx+lerp(90,-190,k2);at(cx-60,770,0);g.save();g.translate(lerp(330,10,k2),20-30*k2);g.rotate(PI/2*.98);const z0=lerp(.62,.5,k2);g.scale(z0,z0);fThuMon(0,0,1,{look:[0,1],lh:[-420,-560],rh:[420,-560],mood:.8,smile:-.4,open:.3});g.restore();done();for(let i=0;i<5;i++){const a=s.t*3+i*TAU/5;const hx=lerp(cx+880,cx+420,k2);spark(hx+110*cos(a),660+30*sin(a),26,'#fff')}
    const j=170*abs(sin(s.t*4.2)),y=790-j;softShadow(ex,985,170-j*.4,26,.35);earth(ex,y,160,{spin:.12,atmo:'#ffffff'});eyes(ex+6,y-26,36,{gap:2.8,look:[0,-.2],mood:.2});mouth(ex+6,y+38,66,{open:.7,smile:1});for(const d of[-1,1])limb(ex+d*146,y+10,ex+d*220,y-150+20*sin(s.t*12),90,90,d,'#1f7fe0',26);path(`M${ex-60} ${y+130}L${ex} ${y+210}L${ex+60} ${y+130}Z`,'#e8303f');dot(ex,y+216,42,'#d98a1f');dot(ex-4,y+212,36,'#ffd35c');spark(ex-2,y+213,24,'#fff');
    for(let i=0;i<46;i++){const h=frac(rand(i)+s.t*.35);at(cx-1000+2000*rand(i+7),-60+1200*h,s.t*4+i);box(-9,-15,18,30,['#ff4f8f','#19c3c0','#fff','#7a6cf0'][i%4],3);done()}};
  const B=cx=>{bg('#22040a','#6a0f14','#e0481f');for(let i=0;i<7;i++)smoke(cx-700+i*230,760,{n:7,h:600,w:90,c:'#3a0a12'});box(-100,820,3000,400,'#2a060c');for(let i=0;i<9;i++)poly([[cx-900+i*220,820],[cx-820+i*220,760-60*rand(i)],[cx-740+i*220,820]],'#2a060c');
    // hai găng chờ sẵn ở phía trước
    for(const d of[-1,1]){at(cx+d*270,250+16*sin(s.t*2.6),PI+d*.42);box(-90,60,180,900,'#5a0a1e',40);fGang(0,0,-d,2);done()}
    const y=800;softShadow(cx,y+165,180,26,.5);const q=6*sin(s.t*30);earth(cx+q*.3,y,150,{spin:.4,atmo:null,burn:.1});eyes(cx+6,y-22,34,{gap:2.8,look:[.6,.7],mood:.9});mouth(cx+6,y+44,56,{smile:.3,open:.25});
    const bx=cx+250,by=y+50;limb(cx+130,y+20,bx-60,by,80,80,-1,'#1f7fe0',26);dot(bx+10,by,92,'#120a1c');dot(bx,by-8,82,'#33284a');dot(bx-28,by-38,24,'#8d7ab0');box(bx-24,by-112,48,34,'#6a5a86',8);const cg=clamp(s.p*1.2-.1);fDay([[bx,by-112],[bx+26,by-160],[bx+lerp(74,30,cg),by-lerp(176,150,cg)]],'#ffd9a0',9);const ex=bx+lerp(78,32,cg),ey=by-lerp(178,152,cg);glow(ex,ey,130,'#ffb04a',.9);for(let i=0;i<6;i++)line(ex,ey,ex+50*cos(s.t*20+i),ey+50*sin(s.t*20+i),'#fff0a0',6);spark(ex,ey,36,'#fff',s.t*9);
    limb(cx-130,y+20,cx-206,y-96,80,80,1,'#1f7fe0',26);line(cx-206,y-96,cx-226,y-170,'#ffd9a0',10);flame(cx-227,y-172,.36);};
  if(k<1){A(lerp(960,470,k))}else{g.save();g.beginPath();poly2([[0,0],[1040,0],[880,H],[0,H]]);g.clip();A(470);g.restore()}
  if(k>0){const x=lerp(2100,960,k);g.save();g.beginPath();poly2([[x+80,0],[2000,0],[2000,H],[x-80,H]]);g.clip();B(lerp(2400,1440,k));g.restore();line(x+80,-10,x-80,H+10,'#ffffff',16)}
  vignette(.22)},
'tin-buon'(s){const lo=s.hit('hóa thạch'),nhin=s.on('Sự sống càng',1.2,.3,inOut),them=s.on('dễ nảy sinh',2.6,.3,x=>x),tm=s.on('thủ môn càng',2,.4,x=>smooth(x));
  bg('#c97a4a','#eab07a','#f7d9a8');glow(1500,240,420,'#dff2ff',.75);dot(1500,240,46,'#ffffff');clouds(4,{c:'#f7d0a0',a:.5,y0:60,y1:260});camera(lerp(880,1000,nhin),lerp(660,540,nhin),lerp(1.32,1,nhin));
  peaks(700,'#b85f3c',{h:260,snow:null,seed:9,n:5});
  // thủ môn đứng chờ sau dãy đồi, càng nhiều hóa thạch càng nhô cao
  if(nhin>0){g.save();g.translate(1420,lerp(1700,1130,tm));fThuMon(0,0,.92,{look:[-.8,.5],lh:[-440,-560],rh:[440,-560],gl:-.2,gr:.2});g.restore()}
  hills(740,'#a34a2c',{seed:3,amp:60});hills(830,'#c25e34',{seed:7,amp:40});path('M-300 900Q960 850 2300 910V1500H-300Z','#dc7a44');for(let i=0;i<14;i++)oval(-100+i*170,960+110*rand(i),70+50*rand(i+4),13,'#b8552e');rock(160,950,70,{c:'#8a3f2a',seed:3});rock(1840,1000,110,{c:'#8a3f2a',seed:5});
  const amo=(x,y,r,k,i)=>{if(k<=0)return;at(x,y-r*.7*k,.08*sin(s.t*5+i),1);dot(0,0,r,'#8f7a5a');dot(-3,-4,r*.94,'#ecdcb4');g.beginPath();for(let j=0;j<=60;j++){const a=j*.24,q=r*.86*(1-j/62);g.lineTo(cos(a)*q,sin(a)*q)}pen('#a88f62',r*.09);for(let j=0;j<14;j++){const a=j*.45;line(cos(a)*r*.72,sin(a)*r*.72,cos(a)*r*.93,sin(a)*r*.93,'#c9b286',r*.06)}eyes(0,-r*.1,r*.2,{gap:2.6,look:[.2,-.5],seed:i});mouth(0,r*.3,r*.34,{smile:.8});done()};
  // hóa thạch thứ nhất lòi lên, triết gia hất cát lấp vội
  const len=outBack(clamp((lo+.35)/.4)),hat=lo>.5?clamp((lo-.5)/2):0;amo(1030,930,96,len*(1-.35*abs(sin(hat*PI*3))),1);
  if(lo>.45&&lo<5)for(let i=0;i<16;i++){const u=frac((lo-.45)*1.5+i/16);g.save();fade(1-u*.6);dot(lerp(790,1010+60*rand(i),u),840-230*sin(u*PI)*(.6+.6*rand(i+3))+70*u,9+9*rand(i),i%2?'#f2a066':'#b8552e');g.restore()}
  path(`M880 ${990}Q1030 ${960-90*hat} 1180 ${990}Z`,'#e88d54');
  const xc=lo>.45?sin((lo-.45)*9.4):0;fPhiHanh(1,680,980,2,{look:nhin>.5?[.8,-.5]:[.9,.3],mood:1,smile:-.6,open:lo>-.2?.5:0,lean:lo>.4?.22+.1*xc:0,lh:[70,-30+20*xc],rh:[104,-50+30*xc]});if(lo>.35){at(680+2*108,980+2*(-50+30*xc),.95-.35*xc);box(-9,-150,18,200,'#7a4a2a',7);path('M-46 44H46V96Q0 140-46 96Z','#dfe3f5');done()}
  // hóa thạch mới cứ nảy lên chỗ khác
  [[1290,960,70],[420,1000,60],[1500,1010,84],[230,1030,70],[1690,950,56],[1180,1050,66]].forEach(([x,y,r],i)=>{const k=outBack(clamp((them*7-i)/.8));amo(x,y,r,k,i+3);if(k>0)puff(x,y,them*2.6*.9-i*.36,{r:120,n:7,c:'#f2b080',dur:.8})});
  fXeSaoHoa(1540,900,.5,{look:nhin>.4?[-.6,.6]:[-1,.4],tay:[-380,-190],mood:1,nga:-.1+.06*sin(s.t*2),q:0});
  motes(26,{c:'#ffe0b8',dx:.05,a:.6});done();vignette(.25,'#5a1f12')},
'vien-da'(s){const sang=s.on('dấu hiệu khả nghi',.8,.2),lui=s.on('Mới là khả nghi',1,.3,inOut),kt=s.on('chưa ai dám',.7,.2,outBack),quet=s.on('NASA',2.2,.2,inOut);
  // hoàng hôn trên Sao Hỏa có màu xanh
  bg('#2a3a5a','#6a86a0','#c98a6a');stars({seed:70,n:60,a:.5});glow(1430,430,620,'#9fe0ff',.8);glow(1430,430,220,'#ffffff',.8);dot(1430,430,34,'#ffffff');{const ex=520,ey=170;glow(ex,ey,60,'#8fd0ff',.8);earth(ex,ey,26,{atmo:null})}
  camera(lerp(870,960,lui),lerp(640,540,lui),lerp(1.42,1,lui)+.03*sin(s.t*.6));peaks(720,'#5a4458',{h:240,snow:null,seed:11,n:5});hills(740,'#6f4a4a',{seed:12,amp:40});path('M-300 820Q960 780 2300 830V1500H-300Z','#9a553f');for(let i=0;i<12;i++)oval(-100+i*190,900+140*rand(i),90,14,'#7a3f34');
  // viên đá hình mũi tên, đốm da báo
  at(820,850,-.05+.01*sin(s.t*20)*sang*(1-lui));path('M-330 70L-210-190L60-250L330-90L350 60L180 130L-240 126Z','#6a3a30');path('M-330 60L-210-198L60-258L330-98L342 40L160 100L-240 100Z','#b9765a');path('M-210-198L60-258L330-98L110-70Z','#d99a78');path('M-300 20Q0-30 336-10L338 16Q0 6-316 46Z','#e8d9c0');
  const D=[[-190,-60,34],[-110,-130,26],[-90,30,30],[-20,-70,40],[60,-150,28],[70,40,36],[150,-60,30],[220,20,26],[-230,20,22],[250,-80,22],[0,60,20],[140,-140,18]];D.forEach(([x,y,r],i)=>{const k=clamp(sang*1.6-i*.05);if(k>0)glow(x,y,r*2.4,'#8bffb0',.75*k*(.7+.3*sin(s.t*4+i)));blob(x,y,r,'#3a1f2a',{seed:i,amp:.14,t:0});blob(x,y,r*.66,mix('#d9b090','#c8ffd8',k),{seed:i+4,amp:.14,t:0})});
  if(lui>.2){eyes(20,-30,30,{gap:3,look:[.7*sin(s.t*1.4),-.3],mood:.4});mouth(20,36,40,{smile:0})}done();
  // cánh tay soi
  const qx=lerp(560,1040,quet)+30*sin(s.t*1.6)*(1-lui),qy=640+40*sin(quet*PI*3);const X=1500,Y=930,S=1,rx=lerp((qx-X)/S,-330,lui),ry=lerp((qy-Y)/S,-420,lui);limb(1290,740,X+rx*S,Y+ry*S,460,460,1,'#6f688f',34);limb(1290,740,X+rx*S,Y+ry*S,460,460,1,'#dfe3f5',18);
  if(lui<.6){g.save();fade((1-lui)*.55);poly([[qx-14,qy+20],[qx+14,qy+20],[qx+110,qy+210],[qx-110,qy+210]],'#8bffd0');g.restore()}at(X+rx*S,Y+ry*S);box(-52,-60,104,84,'#6a628c',16);box(-52,-60,104,26,'#ff8a3d',12);dot(0,26,34,'#1c1433');dot(0,26,22,'#8bffd0');done();
  fXeSaoHoa(X,Y,S,{look:lui>.4?[.2+.6*sin(s.t*1.8),.3]:[-.9,.5],tay:[-240,-190],mood:1,nga:lui>.4?.12*sin(s.t*2.2):-.12});
  // các nhà khoa học ló lên, nhìn nhau, không ai dám nói
  if(kt>0){[[130,'kinh'],[400,'ray'],[1190,'hoi']].forEach(([x,k],i)=>{const kk=outBack(clamp(kt*1.5-i*.22));fNguoi([2,1,0][i],x,1290-190*kk,.72,{D:{ao:'#f4f0ff',ca:['#19c3c0','#ff8a3d','#7a6cf0'][i]},look:[.9*sin(s.t*2.2+i*2.1),0],mood:.8,smile:-.1,lh:[-60,-226],rh:[60,-226]})})}
  done();tag(330,150,'KHẢ NGHI',{p:s.on('khả nghi',.45),size:78,b:'#1f7a5a',pad:38});vignette(.35,'#1a1230')},
});

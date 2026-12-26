// CHƯƠNG 0 + NẤC 1: con hẻm, thang, sao lùn đỏ
KZ.enter({'bay-tang':{type:'cut'},'go-cua':{type:'zoom',x:960,y:260,len:.7},'cau-hoi':{type:'push',dir:'up',len:.5},'tau-hoa':{type:'wipe',dir:'left',len:.6},'chan-troi-do':{type:'iris',x:1230,y:430,len:.6},'bung-phat':{type:'cut'},'noi-che':{type:'zoom',x:1330,y:520,len:.7},'ngon-nen':{type:'wipe',dir:'up',len:.6},'cat-tui':{type:'wipe',dir:'right',len:.5}});
KZ.film({
'hon-bi'(s){
  const k=xAt(s,'thu nhỏ','Vừa bằng'),R=640*pow(92/640,k),ve=s.hit('Vừa bằng'),t0=s.at('thả nó')-.1,u=s.t-t0,ir=seg(u,0,.55,inOut);
  if(ir<1){space({c:['#0c0a3a','#2b1370','#5a1f8c'],neb:['#b32b8f','#ff6a3a','#3a4fd8'],seed:3,dx:-s.t*20});
    for(let i=0;i<46;i++){const a=rand(i)*TAU,q=frac(rand(i+9)-s.t*.9),d=lerp(180,1250,q);g.save();fade(k*(1-k)*3.4*(1-q));line(960+cos(a)*d,540+sin(a)*d,960+cos(a)*(d+130*q+30),540+sin(a)*(d+130*q+30),i%2?'#ffd28a':'#ff8ac0',5);g.restore()}
    const pr=[['#c9a58a',.9,16],['#ffc98a',1.12,26],['#3f9bff',1.36,28],['#ff6a4a',1.6,20],['#e8b07a',2.05,64]];
    pr.forEach(([c,d,r],i)=>{const a=i*2.2+.6+s.t*.25,q=R/640,D=640*d*pow(q,1.15);g.save();fade((1-k*.9)*.5);g.beginPath();g.ellipse(960,540,D*1.15,D*.62,-.12,0,TAU);pen('#ffd9b0',3);g.restore();if(q>.17){const x=960+cos(a)*D*1.15,y=540+sin(a)*D*.62;if(sin(a)<0)sphere(x,y,r*q+3,c)}});
    if(ve<0)sao(960,540,R,'vang',{seed:2,spin:.03,loops:7});else{const z=seg(ve,.05,.75,outBack),rr=lerp(92,235,z),kep=seg(ve,.35,.8,outCubic)-seg(u,-.02,.2),dr=u>-.02?1500*pow(max(0,u+.02),2):0;ngonTay(960-rr*kep-520*(1-kep),620+260*(1-kep),-1,.95);bi(960,540+dr,rr,{rot:-.4+s.t*.5});ngonTay(960+rr*kep+520*(1-kep),620+260*(1-kep),1,.95)}
    pr.forEach(([c,d,r],i)=>{const a=i*2.2+.6+s.t*.25,q=R/640,D=640*d*pow(q,1.15);if(q>.17&&sin(a)>=0){const x=960+cos(a)*D*1.15,y=540+sin(a)*D*.62;if(i===2)earth(x,y,r*q+3,{});else sphere(x,y,r*q+3,c)}});
    burst(960,540,ve,{r:420,n:34,size:18});shock(960,540,ve,{r:560,c:'#ffe9a8'});
    if(ve>.6)ruler(725,850,470,'1,5 cm',{p:seg(ve,.6,1.1)*(u>-.1?0:1),up:false,size:76,c:'#ffe9a8'});else ruler(868,690,184,'1,5 cm',{p:s.on('một phân rưỡi',.5)*seg(ve,.12,0),up:false,size:54,c:'#ffe9a8'})}
  if(ir>0){g.save();g.beginPath();g.arc(960,540,ir*1130,0,TAU);g.clip();
    const Z=lerp(2.5,1.22,seg(u,.1,2.1,outCubic)),h=nay(u-.42,[[.46,300],[.36,130],[.26,46]]),fy=u<.42?lerp(-900,0,inCubic(u/.42)):-h,X=lerp(90,-60,seg(u,.4,2.3)),[bx,by]=p3(X,DAT+fy,Z),[gx,gy]=p3(X,DAT,Z),br=62/Z*1.3;
    camera(960,540+40*(1-ir),1.03);troi('chieu');hem('chieu');glow(gx,gy,360/Z,'#ffb03a',.75);softShadow(gx,gy,90/Z*1.2,20/Z,.4);
    xeSo(300,985,1.15);meo(1500,985,1.25,{dir:-1,look:[clamp((bx-1500)/-300,-1,1),clamp((by-880)/300,-1,.8)],dau:.1*sin(s.t*3)});ghe(1730,1050,1.05);ghe(1590,1086,.8,'#3a9bff');
    bi(bx,by-br,br,{rot:-u*5});for(const q of[.42,.88,1.24]){puff(gx,gy,u-q,{r:70/Z,dur:.5,c:'#ffd9a0',rise:16});}
    leafy(-20,1130,1.35,.45);motes(24,{c:'#ffe08a',a:.6});done();g.restore();ring(960,540,ir*1130,'#ffe9a8',14*(1-ir)+.1)}
},
'bay-tang'(s){
  const k=seg(s.t,.25,s.at('tòa nhà')+.15,x=>pow(smooth(x),1.25)),R=lerp(34,385,k)*(1+.03*sin(s.t*8)*k*(1-k)*4),cy=lerp(540,175,smooth(k*1.1)),ru=k*(1-seg(k,.92,1));
  const [sx,sy]=shake(10*ru);camera(960+sx,cy+sy,1.0+.02*s.p);troi('chieu');glow(960,470-R,R*2.3,'#ff5a3a',.6*k);
  saoMo(960,500-R*.98,R,{seed:4,spin:.02});hem('chieu',{rung:ru*1.4});g.save();fade(k*.22);box(-60,300,2040,900,vgrad(300,1100,'#ff4a3000','#ff4a30'));g.restore();
  bi(...p3(-40,DAT-46,1.22),44,{rot:-9});const p=s.on('tòa nhà',.8);thuocDo(960+R*1.04+46,490,500-R*1.98,7,p);
  tag(960+R*1.04+190,500-R*1.98+60,'7 TẦNG',{p:s.on('bảy tầng',.45),size:66,b:'#2a1550',c:'#ffe08a'});done();
  const d=(540-cy)*.55;folk(0,250,1130+d*.6,2.15,{look:[.7,-1],open:.7*k,mood:1,rh:[74,-110-60*k]});folk(3,1690,1150+d*.6,2.25,{dir:-1,look:[.6,-1],open:.6*k,mood:1,lh:[-60,-40]});meo(1395,1075+d*.6,1.15,{dir:-1,look:[.5,-1],xu:seg(k,.3,.6)});leafy(-10,1130,1.2,.45);leafy(1930,1130,1.2,-.45);vignette(.25)
},
'go-cua'(s){
  const g1=s.at('gõ cửa'),vao=s.on('khoảng không',.6,.2,inOut),den=seg(s.t,-.5,s.at('bay tới')+.4,inOut),kn=[0,.28,.56].map(d=>s.t-g1-d+.15),nk=max(...kn.map(u=>u>-.12&&u<.14?1-abs(u)/.14:0)),mo=s.on('không có tường',.9,.3,inOut);
  bg('#33176b','#8a2f8c','#ff7a5a','#ffc26a');stars({n:60,a:.5,seed:5});clouds(5,{c:'#ff9a7a',a:.45,y0:140,y1:420});maiNha(960,'#6a2a78',3,s.t*8);maiNha(1075,'#3a1a5a',8,s.t*16);
  camera(lerp(900,1040,vao),540,lerp(1.02,1.12,vao)-.08*mo);saoMo(1640,560,830,{seed:4,spin:.01,n:70,cells:46});
  const cx=850,cy=560;kn.forEach(u=>{if(u>0&&u<.9)for(let i=0;i<3;i++){const q=u/.9-i*.12;if(q>0){g.save();fade((1-q)*.8);g.beginPath();g.ellipse(cx,cy,30+80*q,60+190*q,.05,0,TAU);pen('#ffe0b0',9*(1-q)+1);g.restore()}}});
  const x=lerp(lerp(120,640,den),1120,vao),y=lerp(700,560,den)+20*vao+18*sin(s.t*2)*(1-den);
  // chỗ gõ mở toang: bên trong chỉ là khí loãng, vài hạt trôi
  if(vao>.02){const wx=lerp(900,1130,vao)+60*mo,wy=560,wr=lerp(60,400,vao)+230*mo,V=(k,c)=>{smoothPts(Array.from({length:44},(_,i)=>{const a=i/44*TAU,q=wr*(k+(i%2?.045:-.03)*(1+.5*sin(i*1.7+s.t*3))+.03*sin(a*3+s.t));return[wx+cos(a)*q*1.12,wy+sin(a)*q]}));fill(c)};
    g.save();g.beginPath();g.arc(1640,560,862,0,TAU);g.clip();V(1.13,'#8a1236');V(1.07,'#ff6a35');V(1.0,'#ffd9a8');g.save();smoothPts(Array.from({length:40},(_,i)=>{const a=i/40*TAU;return[wx+cos(a)*wr*1.06,wy+sin(a)*wr*.95]}));g.clip();
    g.fillStyle=vgrad(wy-wr,wy+wr,'#ffc7a8','#ffe9cf','#ffb59a');g.fillRect(wx-wr*1.3,wy-wr*1.2,wr*2.6,wr*2.4);for(let i=0;i<9;i++){const yy=wy-wr+rand(i)*2*wr,xx=wx+(rand(i+5)-.5)*2*wr+30*sin(s.t*.6+i);g.save();fade(.5);for(let j=0;j<4;j++)oval(xx+j*70-100,yy+14*sin(j*2+i),110-12*j,30,i%2?'#ffffff':'#ff9f90');g.restore()}
    for(let i=0;i<15;i++){const a=rand(i)*TAU+s.t*(.25+.4*rand(i+2)),q=wr*(.32+.62*rand(i+8)),px=wx+cos(a)*q,py=wy+sin(a)*q*.86;curve(px,py,px+34*sin(a),py-34*cos(a),px+62*sin(a+.35),py-62*cos(a+.35),'#ff8a6a99',7);hat(px,py,15+10*rand(i+3),{c:i%2?'#ff6a4a':'#ffa03a',look:[-sin(a),cos(a)],open:.1})}
    g.restore();g.restore();
    // vệt khí cuộn sau lưng Đom
    for(let i=0;i<4;i++){const q=i/4;ring(x-150-90*i,y+30*(i%2?1:-1)+10*sin(s.t*3+i),34+10*i,alpha('#fff3dc',.75*(1-q)*vao),9,s.t*2+i,s.t*2+i+4.4)}}
  const tim=s.on('không có tường',.5);dom(x,y,2.0,{dir:tim>0&&sin(s.t*2.4)<0?-1:1,look:tim>.5?[.7,-.1]:[.9,0],mood:vao>.4?1:0,open:vao*.6,glow:.95,lh:tim>.3?[-104,-10+40*sin(s.t*8)]:undefined,rh:tim>.3?[104,-10+40*sin(s.t*8+2)]:vao>.2?[118,20+14*sin(s.t*14)]:den>.8?[100+22*nk,6]:undefined,smile:vao>.4?.1:.8});
  done();vignette(.2)
},
'cau-hoi'(s){
  const xg=seg(s.t,.15,s.at('Muốn biết')-.1,inOut),leo=s.on('leo từng nấc',2.2,.2,smooth),cy=lerp(lerp(-2550,520,xg),260,leo),kk=lerp(.82,1,xg);
  camera(lerp(1080,960,xg),cy,kk);g.fillStyle=vgrad(-4300,1300,'#12063a','#3a1288','#a0258f','#ff5f6a','#ffb45a','#fff0a8');g.fillRect(-900,-4400,3800,6400);
  for(let i=0;i<150;i++){const y=-4300+3300*rand(i*3.1),x=-400+2800*rand(i);g.save();fade((.5+.5*sin(s.t*2+i))*clamp((-900-y)/900));i%13?dot(x,y,2.5+3*rand(i+7),'#fff'):spark(x,y,16,'#ffe9b8');g.restore()}
  saoMo(1500,-2550,900,{seed:4,spin:.012,n:70,cells:46});
  mayCuon(300,-1700,1.5,'#7a1f86',{seed:3});mayCuon(1900,-1500,1.7,'#a8288a',{seed:5});sao(1380,-960,430,'cam',{seed:7});mayCuon(250,-900,1.3,'#d8407f',{seed:8});sao(1270,-250,205,'xanh',{seed:3});mayCuon(1950,-420,1.3,'#f0706f',{seed:2});mayCuon(120,-160,1.2,'#ff8f6a',{seed:9});
  bi(1130,170,72,{rot:s.t});vung(1040,430,.34);mayCuon(1700,330,1.2,'#ffb87a',{seed:4});
  // thang tre
  const TX=y=>770+(900-y)*.035;for(const d of[0,150]){g.beginPath();g.moveTo(TX(1100)+d,1100);g.lineTo(TX(-3400)+d,-3400);pen('#b9762f',30);g.beginPath();g.moveTo(TX(1100)+d-7,1100);g.lineTo(TX(-3400)+d-7,-3400);pen('#f0b65a',10)}
  for(let y=1000;y>-3300;y-=104){line(TX(y)-16,y,TX(y)+166,y-5,'#8a5220',24);line(TX(y)-14,y-5,TX(y)+164,y-10,'#ffd07a',9);for(const d of[0,150])ring(TX(y)+d,y,16,'#7a4418',7)}
  for(const [y,x2,yy] of[[376,1040,392],[64,1130,104],[-560,1270,-440],[-1496,1380,-1370]]){curve(TX(y)+150,y,(TX(y)+x2)/2+40,y+10,x2,yy,'#7a4418',9);dot(TX(y)+150,y,13,'#ffd07a')}
  hills(930,'#e8703f',{seed:4,amp:50,base:1700});hills(1010,'#b83a5a',{seed:9,amp:40,base:1700});
  const dy=lerp(760,330,leo),bob=abs(sin(s.t*7))*16*(leo>0&&leo<1?1:0);dom(560,dy-bob,1.55,{look:[.7,-.9],open:.35*leo,glow:.9,lh:[-20,74],rh:[34,74],hat(){bi(8,84,40,{rot:s.t*.5,gl:.8});dot(-28,84,12,'#ffd9a0');dot(44,84,12,'#ffd9a0')}});
  leafy(140,1130,1.4,.3,{a:'#8a1f4a',b:'#d8483f'});leafy(1800,1140,1.5,-.35,{a:'#8a1f4a',b:'#d8483f'});done()
},
'hat-vung'(s){
  const u=s.hit('sao lùn đỏ')+.15,x=lerp(2050,1170,seg(u,0,1.25,outCubic)),h=nay(u,[[.42,230],[.36,130],[.27,60],[.2,24]]),gi=seg(u,.75,.95)-seg(u,1.3,1.8),so=s.on('Đặt cạnh',.8,.1,inOut);
  camera(lerp(900,985,so),lerp(560,600,so),lerp(1.02,1.16,so));hemXa('chieu',960,640,2.1,'#5a1f6a',.35);bokeh(16,['#ffd24a','#ff7a9a','#6fe0d8'],{y0:-40,y1:330,r:60,a:.6});sanGach('chieu',GACH.chieu,350);
  dep(1560,470,1.15,.06,'#f4f6ff');dep(1880,560,1.2,-.16,'#f4f6ff');ghe(300,470,1.5,'#e8354f');
  g.save();fade(.5);softShadow(760,868,330,46,.7);g.restore();glow(790,880,520,'#ffb03a',.5);
  bi(740,560-10*gi,300,{rot:-.5+.06*sin(s.t)+gi*.1,face:(x,y,r)=>mat(x+20,y-10,r,{k:.13,look:[u>0?.9:-.3,u>0?.55:0],mood:gi>.1?1:0,open:gi*.5,smile:.7})});
  if(u>0){softShadow(x,868,60,12,.5);vung(x,816-h,.5,{rot:-u*7*(1-seg(u,1,1.3)),look:[-.8,-.7],sq:nay(u,[[.42,-1],[.36,0]])*0,open:so*.5})}
  tag(700,190,'MẶT TRỜI',{p:s.on('Đặt cạnh',.4),size:46,b:'#7a1f5a',c:'#ffe08a'});tag(1230,680,'CẬN TINH',{p:s.on('Cận Tinh',.4,-.7),size:46,b:'#c91f3f'});
  leafy(1960,1120,1.1,-.5,{a:'#3a1050',b:'#8a2468'});done();vignette(.3)
},
'tau-hoa'(s){
  const t1=s.at('Hà Nội'),t2=s.at('hơn bốn trăm'),ta=s.at('mà vẫn'),q=clamp((s.t-ta)/(t2-ta+.35)),v=1500*(1-cos(q*PI))*.5*3.2,dx=v,run=sin(q*PI);
  bg('#2b3f9e','#ff7f7a','#ffc27a','#ffe9a0');glow(1320,540,620,'#fff0a0',.85);sun(1320,520,115,{halo:1.6});clouds(6,{c:'#ffb0a0',y0:90,y1:330,a:.8,s:1});
  // núi đá vôi xa, biển
  for(let i=0;i<9;i++){const x=(i*330-dx*.05)%2700-200,h=90+130*rand(i+4);path_da(x,590,150+60*rand(i),h,'#8f5a9e')}
  box(0,585,W,240,vgrad(585,800,'#ff9f7a','#2fb0b8'));for(let i=0;i<40;i++){const y=596+i*i*.13,x=frac(rand(i)-dx*.00002*(i+4)+s.t*.004)*2100-90;box(x,y,50+90*rand(i+4),4,'#fff0c0aa',2)}
  for(let i=0;i<3;i++){const x=(1700-i*820-dx*.12+3000)%2600-200;at(x,650+i*16,.03*sin(s.t*2+i),.8+.2*i);path('M-90 0H90L62 34H-66Z','#7a2f4a');path('M-84 6H84L78 14H-78Z','#ffd24a');box(-20,-34,44,34,'#2f6f9a',6);line(30,0,30,-110,'#5a2440',6);path('M34-108L92-24H34Z','#ff6a4a');done()}
  hills(790,'#3fb58a',{seed:3,amp:26,dx:dx*.35});for(let i=0;i<12;i++){const x=(i*230-dx*.55)%2700;dua(x<-200?x+2700:x,850,1.0+.25*rand(i),i)}
  box(0,840,W,300,'#1f8f7a');grass(860,'#46c98a',{h:46,n:70});
  // đường ray
  box(0,952,W,60,'#5a3a5e');for(let i=0;i<34;i++){const x=(i*70-dx*1.0)%2380;box((x<0?x+2380:x)-120,944,34,30,'#8a5a5a',4)}box(0,936,W,12,'#d8d0e8');box(0,944,W,5,'#7a7096');
  const b=5*sin(s.t*23)*run;at(0,b*.5);toa(1420,930,dx,'dau');toa(690,930,dx,'cho');toa(-40,930,dx,'khach');done();
  const xg=seg(q,.97,1);vung(690,728+b-10*abs(sin(s.t*6))*run-46*xg*abs(sin(s.t*5)),1.12,{look:[.8,-.2],open:.5*run,smile:.9,rot:-.07*run});g.save();fade(run*.8);for(let i=0;i<5;i++)curve(560-i*6,640+i*46,430,640+i*46+8*sin(s.t*9+i),330-i*20,650+i*46,'#fff4d0',6);g.restore();
  // cột cây số
  cot((1180-dx+0),'HÀ NỘI','0 km');cot(430+4800-dx,'ĐỒNG HỚI','');
  tag(960,120,vn(round(q*433))+' km',{p:s.on('xa lắc',.4),size:78,b:'#2b1a5e',c:'#ffe08a',r:-.02});if(run>.05)speedLines({n:14,a:.35*run,sp:2.4,c:'#fff6d8'})
},
'sao-tho'(s){
  const b=s.on('Nhẹ hơn chút nữa',.6,.25,inOut);
  if(b<1){bg('#0a2f4a','#0f6f7a','#e8a04a');stars({n:90,a:.8,seed:8});nebula(['#1fa89a','#ffb04a'],{a:.35,seed:3});const v=s.on('Một trong những',.8,.1,outBack);
    camera(960,540,1+.03*s.p);saoTho(560,540,250,s.t);const R=250*max(.01,v);sao(1400,540,R,'do',{seed:6,face:(x,y,r)=>mat(x,y,r,{look:[-.9,0],smile:.8,open:.3*s.on('cỡ Sao Thổ',.3),k:.14})});
    const e=s.on('cỡ Sao Thổ',.5);if(e>0){g.setLineDash([22,18]);line(960-900*e,290,960+900*e,290,'#fff4c0',5);line(960-900*e,790,960+900*e,790,'#fff4c0',5);g.setLineDash([])}
    tag(560,930,'SAO THỔ',{p:seg(s.t,.5,.9)*(1-s.on('Nhẹ hơn chút nữa',.2,.5)),size:50,b:'#8a4a1a'});tag(1400,930,'MỘT NGÔI SAO THẬT',{p:s.on('nhỏ nhất',.4)*(1-s.on('Nhẹ hơn chút nữa',.2,.5)),size:50,b:'#c91f3f'});rock(960+20*sin(s.t),1010,60,{c:'#4a8a8a',rot:s.t*.2});rock(120,160,90,{c:'#2f6a7a',seed:4,rot:-s.t*.1});done()}
  if(b>0){g.save();g.beginPath();poly2([[W*(1-b*1.35),0],[W+9,0],[W+9,H],[W*(1-b*1.35)+W*.3,H]]);g.clip();
    const hut=s.on('nhóm bếp hụt',.8,.1),ch=(1-hut)*(.45+.35*abs(sin(s.t*3.1)*sin(s.t*7.7)));bg('#1a1140','#3a1a5a','#7a3a4a');
    // bếp quê: vách, kệ, chai lọ
    for(let i=0;i<9;i++)box(i*220-20,0,206,800,i%2?'#4a2458':'#43204f',6);box(0,300,W,26,'#2a1238');for(let i=0;i<9;i++){const x=120+i*210,c=['#2fa89a','#e8703f','#ffc24a','#c94a7a'][i%4];if(i>3&&i<6)continue;path(`M${x-34} 300V${230-20*rand(i)}Q${x-34} 200 ${x-12} 192V160H${x+12}V192Q${x+34} 200 ${x+34} ${230-20*rand(i)}V300Z`,c);box(x-22,214,10,70,lite(c,.4),5)}
    box(0,800,W,300,vgrad(800,1080,'#8a4a3a','#4a2038'));for(let i=0;i<8;i++)line(i*280-60,1080,i*230+160,800,'#5a2a34',6);glow(900,640,720,'#ff5a2a',.75*ch+.05);
    bepThan(900,900,1.35,ch);const by=520+4*sin(s.t*3);sao(900,by,200,s_mixPal(SAO.nau,SAO.do,ch*.55),{halo:1.5,ga:.5*ch,fl:.5+ch*.5,seed:9,face:(x,y,r)=>mat(x,y,r,{k:.13,lid:.35+.35*hut,look:[.5,.2],smile:hut>.5?-.5:.2,shut:hut>.8?1:undefined,ma:0,c:'#1a0616'})});
    smoke(900,340,{n:12,h:360,w:60+50*hut,c:'#8a7aa8'});puff(900,480,s.hit('nhóm bếp hụt')-.15,{r:330,c:'#a59ac0',dur:1.4,n:12});for(let i=0;i<10;i++){const q=frac(i/10+s.t*.7);g.save();fade((1-q)*ch*1.6);dot(900+(rand(i)-.5)*340+30*sin(s.t*4+i),760-q*420,6+4*rand(i),'#ffd24a');g.restore()}
    const f=(1-hut)*sin(s.t*13);folk(0,1420,1010,2.3,{dir:-1,look:[.7,.1],mood:hut?1:0,smile:hut>.5?-.4:.6,open:(1-hut)*.3,rh:[92,-86+26*f],lh:[-66,-30],hold(){at(0,0,.35+.5*f,.95);path('M-7 6L-9-20C-86-40-92-140 0-152C92-140 86-40 9-20L7 6Z','#e8c07a');for(let i=0;i<5;i++)line(0,-20,-56+i*28,-134+abs(i-2)*8,'#b98a44',4);dot(0,4,12,'#ffb27d');done()}});
    g.restore()}
},
'chan-troi-do'(s){
  const c1=s.on('Từ hành tinh',.55,.3,inOut);
  doi(c1,()=>{ // lao tới gần: hạt vừng tí teo hóa ra khổng lồ
    const k=seg(s.t,-.2,s.at('Từ hành tinh')+.2,x=>(x=clamp(x),x*x*x*.8+x*.2)),R=lerp(90,900,k);space({c:['#12063a','#43105e','#a81f5a'],neb:['#ff4a6a','#7a2fb8','#ff8a4a'],seed:7,dx:-s.t*60});speedLines({n:26,a:.35*k,sp:1.6,ang:-.35,c:'#ffc0a0'});
    const X=lerp(1230,1330,k),Y=lerp(420,640,k);sao(X,Y,R,'do',{seed:6,spin:.02,halo:1.6,n:54,loops:6,face:(x,y,r)=>mat(x,y,r,{k:.13,look:[-.7,.3],smile:.9,open:.25,mood:-.25*k})});
    const rx=lerp(330,520,k)+8*sin(s.t*9),ry=lerp(760,700,k)+6*cos(s.t*7);smoke(rx-150,ry+110,{n:8,h:240,w:26,c:'#ffb0a0',lean:-190,sp:.9});rocket(rx,ry,lerp(1.9,1.25,k),1.08,{});vignette(.3)
  },()=>{
    const u=s.t-s.at('Từ hành tinh'),len=seg(u,.1,1.5,outCubic),R=350,y=lerp(1000,455,len),t0=s.at('gấp hơn ba lần')-.35,lan=seg(s.t,t0,s.at('nhà mình')+.25,inOut),z=lerp(1.02,1.16,lan),r=R/3.34,sx=lerp(960-R-900,960+R+30-r+60,lan);
    bg('#1a0a3e','#5a1258','#c22a4a','#ff7a4a');stars({n:120,a:.8,seed:12});spark(330,170,30,'#fff3c0');camera(960,lerp(540,470,lan),z);
    sao(960,y,R,'do',{seed:6,spin:.02,halo:2.1,n:54,loops:6});for(let i=0;i<5;i++){g.save();fade(.35);box(260+i*90+20*sin(s.t*.3+i),640+i*22,1300-i*150,7,'#ffb08a',4);g.restore()}
    // Mặt Trời nhà mình lăn ngang, in lại dấu từng vòng
    for(let i=0;i<3;i++){const cx=960-R+r*(2*i+1),a=clamp((sx-cx)/r+.6);if(a>0){dot(cx,y,r*outBack(a),'#ffe27a55');g.save();g.setLineDash([16,13]);ring(cx,y,r*outBack(a),'#fff6d8',7);g.setLineDash([]);g.restore()}}
    if(lan>0){glow(sx,y,r*1.9,'#ffcf4a',.6);at(sx,y,(sx-960)/r);dot(0,0,r,'#ffb52a');dot(-r*.12,-r*.14,r*.8,'#ffd84f');for(let i=0;i<6;i++)oval(cos(i)*r*.55,sin(i*1.9)*r*.55,r*.16,r*.08,'#ff9a2a',i);done();mat(sx,y,r,{k:.17,look:[.8,0],smile:.8,open:.2})}
    peaks(800,'#7a1a5a',{n:7,h:210,seed:5,snow:null});peaks(860,'#54124e',{n:5,h:190,seed:11,snow:null});box(-200,850,W+400,500,vgrad(850,1080,'#8a1f5a','#2a0a3e'));
    g.save();g.beginPath();g.ellipse(1060,935,560,50,0,0,TAU);g.clip();box(300,860,1420,140,'#c9304a');glow(960,920,420,'#ffb05a',.9);for(let i=0;i<14;i++)box(960-220*rand(i)-60+30*sin(s.t*1.4+i),884+i*7,150+200*rand(i+3),5,'#ffd9a0',3);g.restore();g.beginPath();g.ellipse(1060,935,560,50,0,0,TAU);pen('#ff8a6a',5);
    for(const [x,yy,q,c] of[[120,980,150,'#4a1450'],[1800,970,170,'#4a1450'],[1530,1020,90,'#5e1a58'],[640,1040,80,'#5e1a58']])rock(x,yy,q,{c,seed:q});
    softShadow(250,890,90,16,.5);rocket(250,800,.85,0,{fire:0});
    folk(2,430,1010,1.55,{c:{top:'#f2f4ff',leg:'#cfd6f5',hair:'#7a2d4d'},look:[.8,-.8],open:.3+.3*lan,mood:.7,rh:lan>.3?[62,-150+8*sin(s.t*7)]:[62,-120],lh:[-52,-10],hat(){ring(2,-168,72,'#f2f4ff',12);g.save();fade(.2);dot(2,-168,68,'#8fe8ff');g.restore();curve(-34,-206,-20,-226,8,-228,'#ffffff',8);box(-62,-96,18,62,'#c9d0ee',8)}});
    done();callout(1590,250,sx*z-960*z+960+90,(y-lerp(540,470,lan))*z+540-70,'Mặt Trời nhà mình',{p:s.on('nhà mình',.5,.35),size:44,b:'#2a0a3e'});tag(300,190,'HƠN 3 LẦN',{p:s.on('gấp hơn ba lần',.4,-.2),size:72,b:'#c9213f',c:'#ffe9a0'});motes(26,{c:'#ffb08a',a:.6,dx:.02});vignette(.35)
  })
},
'bung-phat'(s){
  const lay=xAt(s,'Có lần','bùng sáng'),b=s.hit('bùng sáng'),no=seg(b,-.05,.3,outCubic),tan=seg(b,1.6,3),gr=s.on('khó tính',.4)*(1-no*.0),sy=no*(1-tan);
  bg('#0f1a5a','#4a1a7a','#c22a5a');stars({n:110,seed:15,a:.9});nebula(['#ff3a5a','#3a3ad8'],{a:.4,seed:8});dim(.75*sy,'#ff5a2a');
  const [kx,ky]=shake(26*sy);camera(960+kx,540+ky,1+.05*no);const R=310*(1-.09*lay*(1-no)+.07*sy);rays(1340,520,{a:.28*sy,n:18,c:'#ffe9a0'});
  // vòng lửa quất
  if(no>0){const L=no*(1-tan*.96);for(const [w,c] of[[230,'#e8213a'],[160,'#ff6a2a'],[96,'#ffc24a'],[44,'#fff6d8']]){g.save();fade(1-tan);g.beginPath();for(let i=0;i<=16;i++){const q=i/16*L,[x,y]=quad([1130,470],[760,60+40*sin(s.t*7)],[260,720],q),z=w*(1-.93*pow(i/16,2.2))*(.85+.25*sin(i*1.7-s.t*20));i?g.lineTo(x,y-z*.5):g.moveTo(x,y-z*.5)}for(let i=16;i>=0;i--){const q=i/16*L,[x,y]=quad([1130,470],[760,60+40*sin(s.t*7)],[260,720],q),z=w*(1-.93*pow(i/16,2.2))*(.85+.25*sin(i*1.7-s.t*20+2));g.lineTo(x,y+z*.5)}g.closePath();fill(c);g.restore()}
    for(let i=0;i<26;i++){const q=frac(rand(i)+s.t*1.1),[x,y]=quad([1130,470],[760,60],[180,760],q);g.save();fade(sy);dot(x+(rand(i+3)-.5)*260,y+(rand(i+6)-.5)*200,6+12*rand(i+9),i%2?'#ffd24a':'#ff7a3a');g.restore()}}
  sao(1340,520,R,s_mixPal(SAO.do,{...SAO.vang,h:'#ffffff'},sy*.75),{seed:6,halo:1.6+1*sy,fl:1+sy*1.5,face:(x,y,r)=>mat(x-30,y-20,r,{k:.15,look:[-.9,.3],mood:-1.2*max(gr,.2),smile:no>.3&&!tan?.9:-.5,open:sy*.9,ma:0,c:'#3a0416'})});
  // hành tinh hàng xóm + rèm
  const px=430-50*sy,py=655+14*sin(s.t*2),chay=seg(b,.1,.7);
  for(let i=0;i<9;i++){const v=max(0,b)*(260+200*rand(i))*(1-.0),x=[90,250,700,820,640,110,900,520,1010][i]-(b>0?v:0),y=[180,330,190,330,900,960,900,90,70][i]+12*sin(s.t*1.5+i)+(b>0?v*.35:0);rock(x,y,26+30*rand(i+2),{seed:i+3,rot:s.t*(rand(i)-.5)*(b>0?6:1),c:['#7a4aa8','#94509a','#5a48b0'][i%3]})}
  const la=s.t*.8+1,lx=px+330*cos(la),ly=py-10+90*sin(la);if(sin(la)<0){moon(lx,ly,44)}
  at(px,py,0,1.25);at(-px,-py);sphere(px,py,175,mix('#2fa8a0','#5a2a3a',chay*.8),{ang:-.5,atmo:'#5fe0d0',draw(r){for(let i=0;i<7;i++){const a=rand(i+4)*TAU,q=r*.8*sqrt(rand(i+8));oval(cos(a)*q,sin(a)*q,r*.2,r*.12,mix('#4fd0a8','#8a3a3a',chay),a)}}});
  mat(px+10,py-20,175,{k:.16,look:[.9,-.4],mood:1,open:.3+.7*sy,smile:-.2,ma:0,c:'#0d2a3a'});const re=clamp(.3+.35*seg(b,.0,.4)-.1*lay);at(px,py-190);box(-230,-14,460,20,'#ffcf7a',10);for(const d of[-1,1])dot(d*232,-4,17,'#e8a03a');for(const d of[-1,1]){const w=230*re;for(let i=0;i<4;i++){const x=d*(230-w*(i+.5)/4);path_rem(x,0,w/4+3,250-40*chay*rand(i+d+3),i%2?'#ff7ab0':'#e8508f',chay,i+d*4)}}done();if(chay>0)smoke(px-60,py-120,{n:7,h:260,w:34,c:'#6a4a7a'});done();done();if(sin(la)>=0)moon(lx,ly,48);
  tag(1340,950,'SÁNG GẤP 68 LẦN',{p:s.on('bảy chục',.4)*(1),size:58,b:'#2a0a4e',c:'#ffe08a'});done();flash(b,.4,.85,'#fff3d8')
},
'noi-che'(s){
  // nhìn từ trên xuống: nồi chè là hạt vừng bổ ngang
  bg('#12806f','#1fa88a');for(let i=0;i<20;i++)for(let j=0;j<12;j++)if((i+j)%2)box(i*110-60,j*110-60,110,110,'#ffffff16');for(let i=0;i<20;i++)if(i%2)box(i*110-60,0,110,H,'#ffffff12');
  camera(960,540,1.02+.04*s.p);
  for(const [x,y,c,e] of[[215,250,'#ffd24a','#7a3a1a'],[250,850,'#ff8aa8','#fff']]){softShadow(x+14,y+22,150,140,.4);dot(x,y,134,'#ffffff');dot(x,y,118,'#dfe8ff');dot(x,y,102,c);for(let i=0;i<12;i++){const a=rand(i+x)*TAU,q=80*sqrt(rand(i+y));dot(x+cos(a)*q,y+sin(a)*q,15,i%2?e:'#c9213f')}ring(x,y,124,'#5a8ae8',5)}
  at(110,560,.5);box(-14,-150,28,220,'#dfe4f8',14);oval(0,96,40,56,'#eef1ff');oval(0,100,28,42,'#b9c2e8');done();path_leaf(1700,1020,-1.2,460,'#5fd05a');path_leaf(1740,1040,-1.65,430,'#3aa84a');
  const X=900,Y=550,R=400,w=s.t*.9;softShadow(X+26,Y+44,R*1.24,R*1.2,.5);for(const d of[-1,1]){box(X+d*(R+66)-60,Y-74,120,148,'#7a86b8',40);box(X+d*(R+66)-32,Y-44,64,88,'#1a8f7a',24)}dot(X,Y,R*1.13,'#aab4dc');dot(X,Y,R*1.08,'#7680b0');dot(X,Y,R*1.03,'#8f0f3a');
  clip(()=>g.arc(X,Y,R,0,TAU),()=>{dot(X,Y,R,'#d81f35');for(let k=0;k<3;k++)for(let i=0;i<6;i++){g.beginPath();const a0=i/6*TAU+w*(1+k*.1)+k*.5,wd=[.5,.34,.16][k];for(let j=0;j<=18;j++){const q=j/18,r=R*(1.05-q),a=a0+q*2.6;j?g.lineTo(X+cos(a)*r,Y+sin(a)*r):g.moveTo(X+cos(a)*r,Y+sin(a)*r)}for(let j=18;j>=0;j--){const q=j/18,r=R*(1.05-q),a=a0+q*2.6+wd*(1-q*.2);g.lineTo(X+cos(a)*r,Y+sin(a)*r)}g.closePath();fill(['#f2452f','#ff7a3a','#ffb45a'][k])}
    glow(X,Y,R*.6,'#fff0a0',.95);dot(X,Y,62+6*sin(s.t*6),'#fff6d0')});ring(X,Y,R*1.0,'#ff9a6a',9);
  for(let i=0;i<13;i++){const c=frac(i/13+s.t*.16),ph=c<.62?c/.62:0,vao=c<.62,a=i*2.4+w*1.05+c*2.2,q=vao?lerp(R*.86,40,smooth(ph)):0,x=X+cos(a)*q,y=Y+sin(a)*q;if(vao){hat(x,y,33*(1-.35*ph)*seg(c,0,.05),{c:i%2?'#5fc8ff':'#7ad8ff',look:[cos(a+PI),sin(a+PI)],open:ph>.6?.7:.1})}else{const e=(c-.62)/.14;if(e<1){burst(X,Y,e*.5,{r:210,n:9,dur:.5,seed:i,size:20,c:['#fff','#ffe27a','#ff9a3a']})}}}
  // muôi + Đom
  const ma=s.t*1.7,mx=X+cos(ma)*205,my=Y+sin(ma)*150,hx=1430,hy=640+8*sin(ma);g.save();fade(.35);line(mx+16,my+26,hx+16,hy+30,'#5a0a2a',24);g.restore();line(mx,my,hx,hy,'#8a5220',26);line(mx,my-6,hx,hy-6,'#e0a35a',9);oval(mx,my,62,50,'#dfe4f8',ma);oval(mx,my,46,36,'#ff8a4a',ma);
  nguoi(2,1640,1230,2.55,{dir:-1,c:BA,bun:true,look:[.7,.4],smile:.9,open:.25,tr:[hx,hy],lh:[-70,-20],hat(){at(2,-112,0,1);path('M-62-108C-110-150-70-206-26-190C-10-226 40-222 46-190C94-196 108-140 64-106Z','#ffffff');path('M-62-116H64V-84Q0-70-62-84Z','#e4e9ff');done()}});
  for(let i=0;i<5;i++){const q=frac(i/5+s.t*.18);g.save();fade(sin(q*PI)*.25);curve(X-220+i*110,Y-q*260,X-260+i*110+60*sin(s.t+i),Y-80-q*260,X-210+i*110,Y-170-q*260,'#ffffff',26);g.restore()}
  tag(X,965,'KHUẤY ĐỀU',{p:s.on('khuấy đều',.4),size:46,b:'#0d4a4a',c:'#fff2b8'});done()
},
'ngon-nen'(s){
  const TOP=-3300,len=seg(s.t,s.at('sống tới')-.2,s.at('Vũ trụ')-.05,inOut),gan=s.on('mười bốn tỉ tuổi',.9,.6,inOut),rong=s.on('chưa hạt vừng',1.1,.3,inOut),cy=lerp(620,TOP+90,len),k=lerp(lerp(1,1.75,gan),.72,rong);
  camera(960,lerp(lerp(cy,TOP+10,gan),TOP+330,rong),k);g.fillStyle=vgrad(TOP-900,1300,'#0a1246','#1f2f9a','#6a2fa8','#d8407a','#ff9a5a');g.fillRect(-1200,TOP-1200,4400,6200);
  for(let i=0;i<120;i++){const y=TOP-900+4200*rand(i*3.7);g.save();fade(.3+.6*sin(s.t*2+i)**2);dot(-900+3800*rand(i),y,3+3*rand(i+5),'#fff2c8');g.restore()}
  // rừng nến xa
  for(let i=0;i<16;i++){const x=-560+i*200+60*rand(i),t0=TOP+260+560*rand(i+3),w=60+36*rand(i+9);if(abs(x+w/2-960)<230)continue;box(x,t0,w,5000,mix('#5a3aa8','#ff8a9a',.15+.25*rand(i)),20);oval(x+w/2,t0+6,w/2,12,'#ffb0a8');vung(x+w/2,t0-46,.36+.1*rand(i),{seed:i,look:[rong*.6*(x<960?1:-1),rong*.4],open:rong*.6,smile:.9})}
  // nến khổng lồ của hạt vừng
  box(790,TOP,340,5200,'#f2553f',34);box(1010,TOP,120,5200,'#c92f45',34);box(822,TOP+30,34,5000,'#ffa07a',17);for(let i=0;i<30;i++){const y=TOP+300+i*132;line(790,y,850+(i%5===0?60:0),y,'#ffe0b0',7)}
  oval(960,TOP+8,170,34,'#ff8a6a');oval(960,TOP+10,130,22,'#ffc09a');for(const [x,h] of[[810,150],[880,86],[1070,190],[1112,110]]){box(x-22,TOP+6,44,h,'#ff7a5a',22);dot(x,TOP+h,25,'#ff7a5a');dot(x-7,TOP+h+4,7,'#ffd0b0')}
  g.setLineDash([14,12]);poly([[792,TOP-2],[792,TOP-26],[1128,TOP-26],[1128,TOP-2]],'#ffffff',5,false);g.setLineDash([]);
  line(960,TOP+8,960,TOP-46,'#4a1a2a',10);vung(960+7*sin(s.t*2.1),TOP-150-9*abs(sin(s.t*2.6)),1.15,{look:[gan>.3&&rong<.3?.8:0,gan>.3&&rong<.3?.7:0],smile:.9,open:rong*.7,hat:rong>.05?()=>{at(0,-96,0,outBack(rong));poly([[-34,14],[0,-74],[34,14]],'#3fd0c0');poly([[-20,-22],[14,-40],[20,-22],[-26,-4]],'#ffe27a');dot(0,-76,13,'#ff8ac0');done()}:undefined});
  // giọt sáp lăn, tàn lửa bay lên, khói nến nhỏ
  for(let i=0;i<2;i++){const q=frac(s.t*.3+i*.5),x=[880,1070][i],y0=TOP+[86,190][i],y=y0+q*q*620;g.save();fade(seg(q,0,.12)*(1-seg(q,.85,1)));curve(x,y-70*q,x,y-20,x,y,'#ff8a6a',22);dot(x,y,19,'#ff8a6a');dot(x-6,y-5,6,'#ffe0c8');g.restore()}
  for(let i=0;i<22;i++){const q=frac(i/22+s.t*.33);g.save();fade(sin(q*PI));dot(960+(rand(i)-.5)*300*(.4+q)+34*sin(s.t*2.4+i),TOP-60-q*560,5+7*rand(i+2),i%3?'#ffb04a':'#ff6a4a');g.restore()}
  if(gan>0&&rong<.6)callout(1310,TOP-120,1134,TOP-14,'Mới cháy 14 tỉ năm',{p:gan*(1-rong*1.7),size:27,lw:4,b:'#2a0a4e',c:'#ffe08a',tc:'#ffe08a'});
  // hai cây đã cháy dưới chân
  box(-900,990,3800,700,'#6a1f5a');box(-900,990,3800,16,'#ff9a7a');oval(1480,1004,230,40,'#8fd8ff');oval(1470,998,170,26,'#d8f4ff');line(1480,1000,1492,962,'#2a1a3a',8);smoke(1492,950,{n:6,h:180,w:16,c:'#c9b8e8'});box(360,700,150,300,'#ffc93d',20);box(456,700,54,300,'#f0982a',20);oval(435,702,75,17,'#fff0b0');line(435,702,435,672,'#4a1a2a',8);sao(435,610,58,'vang',{face:(x,y,r)=>mat(x,y,r,{k:.2,look:[.8,-.8],mood:1}),loops:0});tag(1480,890,'SAO XANH',{p:s.t<.05?0:seg(s.t,.05,.4)*(1-len*4),size:36,b:'#1546d8',r:0});tag(435,470,'MẶT TRỜI',{p:seg(s.t,.05,.4)*(1-len*4),size:36,b:'#c9641a',r:0});
  done();if(len>0&&len<1){speedLines({n:26,a:.4*sin(len*PI),sp:3,ang:PI/2,c:'#ffd9a0'})}
  if(len>.55)tag(420,200,'HÀNG NGHÌN TỈ NĂM',{p:seg(len,.6,.9)*(1-s.on('Vũ trụ',.4)),size:52,b:'#c91f3f'})
},
'cat-tui'(s){
  const v=s.on('vào túi',.45,.35,inOut),dong=s.hit('vào túi')>.35,vo=dong?exp(-3*(s.hit('vào túi')-.35)):0;
  bg('#1a2f7a','#7a3fa8','#ff8a7a','#ffd08a');stars({n:60,a:.5,seed:3});glow(1500,520,560,'#fff0b0',.8);clouds(5,{c:'#ffb0b8',a:.7,y0:140,y1:420});maiNha(900,'#8a4a9a',5,s.t*10);maiNha(1010,'#4a2a78',9,s.t*22);
  camera(960,540,1+.05*s.p);const D=2.55,x=900,y=505,p0=[150,-30+10*sin(s.t*3)],p1=[62,64],hx=lerp(p0[0],p1[0],v),hy=lerp(p0[1],p1[1],v)-46*sin(v*PI);
  dom(x,y,D,{look:s.p>.75?[.3,-.1]:[.8,lerp(-.1,.9,v)],smile:1,open:dong?.5:.15,glow:.85,fly:.6,rh:dong?[70+10*sin(s.t*16)*vo,88]:[hx,hy],lh:[-78,70],hat(){tui({mo:dong?0:1,gl:dong?.7:.2,vo})();if(!dong){vung(hx+4,hy-26+v*20,.27,{look:[-.8,-.3],smile:.9});dot(hx,hy,11,'#ffd9a0')}else dot(70+10*sin(s.t*16)*vo,88,11,'#ffd9a0')}});
  if(dong)burst(x+58*D,y+110*D,s.hit('vào túi')-.35,{r:230,n:16,size:14,c:['#ff8a6a','#ffe27a']});leafy(120,1110,1.5,.4,{a:'#2a1a5e',b:'#6a3a9a'});leafy(1830,1120,1.4,-.4,{a:'#2a1a5e',b:'#6a3a9a'});done();motes(20,{c:'#ffe08a',a:.7})
}
});
function path_da(x,y,w,h,c){path2q([[x-w/2,y],[x-w*.42,y-h*.6],[x-w*.2,y-h*.95],[x+w*.05,y-h],[x+w*.28,y-h*.72],[x+w*.46,y-h*.5],[x+w/2,y]],c);path2q([[x+w*.02,y],[x+w*.1,y-h*.6],[x+w*.05,y-h],[x+w*.28,y-h*.72],[x+w*.46,y-h*.5],[x+w/2,y]],dark(c,.16))}
function path2q(p,c){smoothPts(p,false);g.closePath();fill(c)}
function path_rem(x,y,w,h,c,ch,sd){g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x+w/2,y);const b=6*sin(T*5+sd);g.lineTo(x+w/2+b,y+h);if(ch>.2){g.lineTo(x+w*.2+b,y+h-34);g.lineTo(x+b,y+h+4);g.lineTo(x-w*.25+b,y+h-46)}else g.quadraticCurveTo(x+b,y+h+16,x-w/2+b,y+h);g.lineTo(x-w/2+b,y+h);g.closePath();fill(mix(c,'#4a1a2a',ch*.55))}
function dua(x,y,s,i){at(x,y,.03*sin(T*1.2+i),s);curve(0,0,18,-120,-14,-250,'#7a4a5a',18);for(let j=0;j<8;j++)path_leaf(-14,-250,-PI+j*PI/7+.1*sin(T*1.5+i+j),130-20*abs(j-3.5)*.3,j%2?'#1f9f7a':'#2fc48a');dot(-22,-240,12,'#c97a3a');dot(0,-236,12,'#a85a2a');done()}
function cot(x,ten,so){if(x<-200||x>2200)return;at(x,860,0,1);softShadow(0,70,120,18,.4);g.save();g.scale(1.3,1.1);path('M-92 62V-60C-92-150 92-150 92-60V62Z','#ffffff');path('M30-124C70-116 92-94 92-60V62H50V-60C50-94 46-114 30-124Z','#d8d4f0');path('M-92-44V-60C-92-150 92-150 92-60V-44Z','#f2355a');path('M30-124C70-116 92-94 92-60V-44H50C50-90 46-114 30-124Z','#c41f48');g.restore();g.save();fade(clamp((x-260)/160)*clamp((1720-x)/120));text(0,6,ten,34,{c:'#2b1a5e'});if(so)text(0,46,so,34,{c:'#f2355a',w:700});g.restore();done()}
function saoTho(x,y,r,t){const v=(a,b,m)=>{for(const [k,c,w] of[[1.95,'#e8c88a',30],[1.68,'#fff0c4',34],[1.42,'#c99a5e',22]]){g.beginPath();g.ellipse(x,y,r*k,r*k*.3,-.22,a,b);pen(c,w*r/250)}};v(PI,TAU);sphere(x,y,r,'#f0c27a',{ang:-2.3,draw(R){g.rotate(-.22);for(const [q,h,c] of[[-.8,.22,'#ffe0a0'],[-.42,.16,'#d8985a'],[-.12,.2,'#ffe9b8'],[.2,.14,'#e0a868'],[.44,.2,'#fff0c8'],[.78,.2,'#c98a52']])box(-R*1.1,R*q-R*h/2,R*2.2,R*h,c);for(let i=0;i<7;i++){const u=frac(rand(i)+t*.05)*2.6-1.3;oval(R*u,R*(-.7+.23*i),R*.16,R*.035,i%2?'#fff6d8':'#c98a52')}}});v(0,PI)}
function bepThan(x,y,s,ch){at(x,y,0,s);softShadow(0,8,170,30,.5);path('M-124-190L-104 0H104L124-190Z','#7a86b0');path('M40-190H124L104 0H60Z','#5a6494');for(const q of[-150,-40])box(-122+(q+190)*.1,q,244-(q+190)*.2,12,'#c9d2f0',4);box(-44,-104,88,58,'#1a1030',10);glow(0,-76,90,'#ff6a2a',.8*ch+.1);box(-34,-94,68,38,mix('#3a1424','#ff7a2a',ch),8);oval(0,-190,124,34,'#4a5484');oval(0,-194,104,27,mix('#2a1a2e','#e8452a',ch));for(let i=0;i<11;i++){const a=i*2.4,q=i?18+7.2*i:0;oval(cos(a)*q,-194+sin(a)*q*.26,10,4,mix('#120818','#ffe27a',ch))}for(const d of[-1,1])curve(d*122,-150,d*176,-150,d*150,-96,'#c9d2f0',9);done()}
// toa tàu: 'dau' đầu máy, 'cho' toa trần chở hạt vừng, 'khach' toa khách. x = tâm, y = mặt ray
function toa(x,y,dx,k){at(x,y);const w=k==='dau'?660:k==='cho'?640:700;for(const d of[-1,1])for(const e of[-46,46])banh(d*(w/2-110)+e,-34,34,dx/34);box(-w/2+20,-84,w-40,30,'#3a2a5a',8);if(k!=='dau')box(w/2-12,-80,60,16,'#2a1a4a',6);
  if(k==='dau'){path('M-320-84V-330Q-320-350-300-350H120C200-350 262-300 300-196L318-130Q322-84 290-84Z','#e8354f');path('M-320-84V-150H312L318-130Q322-84 290-84Z','#fff4dc');path('M-320-150H312L306-176H-320Z','#2b4fc8');path('M90-326H128C182-324 226-284 250-226H90Z','#bff0ff');path('M90-326H112L150-226H90Z','#eafcff');for(let i=0;i<4;i++)box(-290+i*86,-310,60,92,'#b81f42',8);for(let i=0;i<4;i++)for(let j=0;j<4;j++)box(-284+i*86,-300+j*20,48,8,'#7a1430',4);dot(286,-128,17,'#fff3a0');glow(300,-128,120,'#fff3a0',.7);box(-130,-376,150,28,'#8a1a3a',8)}
  else if(k==='cho'){box(-w/2,-112,w,34,'#c97a3a',6);box(-w/2,-112,w,10,'#ffb870',5);for(let i=0;i<7;i++)box(-w/2+8+i*104,-150,12,40,'#8a4a2a',3);box(-w/2,-158,w,12,'#a85f30',5);for(const [q,h] of[[-240,62],[236,54],[166,40]]){box(q-44,-112-h,88,h,'#e8b06a',6);line(q-44,-112-h,q+44,-112,'#a86a3a',6)}for(const d of[-1,1])curve(d*200,-108,d*110,-190,d*70,-186,'#ffe9b0',7)}
  else{path('M-350-84V-330Q-350-352-328-352H328Q350-352 350-330V-84Z','#fff4dc');box(-350,-150,700,40,'#2b4fc8');box(-350,-352,700,34,'#e8354f',14);for(let i=0;i<6;i++){box(-318+i*110,-296,82,104,'#2a3a7a',10);box(-312+i*110,-290,70,92,i%2?'#ffe08a':'#bfe8ff',8);if(i%2===0){dot(-277+i*110,-222,20,'#2a1746');dot(-277+i*110,-216,16,FOLK[i%5].skin)}}}done()}
// ngón tay trẻ con kẹp hòn bi: (x,y) = đầu ngón, d = -1 trái, 1 phải
function ngonTay(x,y,d,s){at(x,y,0,s*d,s);path('M0-40C40-120 150-120 230-40C420 120 640 330 900 620L1240 1060H640L420 620C300 420 150 260 20 120C-30 60-24-4 0-40Z','#ffb27d');path('M20 120C-14 74-22 36-14 0C60 70 200 180 300 290C380 380 440 480 500 620L730 1060H640L420 620C300 420 150 260 20 120Z','#ea8a62');path('M64-78C110-104 170-84 206-46C190-6 140 6 100-10C70-24 56-50 64-78Z','#ffe0c4');curve(270,70,310,60,340,96,'#ea8a62',9);curve(290,104,322,96,350,124,'#ea8a62',7);done()}

// BUỒNG LÁI nhìn về trước, KHOANG XE nhìn về sau, đường thẳng tắp
function duongThang(o={}){                                                      // đường chạy về chân trời, trong khung kính lái
  const {hz=430,off=0,c=CAU,rong=760,x0=960,day=860,cong=0}=o;const Y=k=>hz+(day-hz)*k,X=(k,u)=>x0+cong*(1-k)*(1-k)+u*rong*(.018+.982*k);
  g.beginPath();for(let i=0;i<=12;i++){const k=i/12;g.lineTo(X(k,-1.12),Y(k))}for(let i=12;i>=0;i--){const k=i/12;g.lineTo(X(k,1.12),Y(k))}g.closePath();fill(c.ben);
  g.beginPath();for(let i=0;i<=12;i++){const k=i/12;g.lineTo(X(k,-1),Y(k))}for(let i=12;i>=0;i--){const k=i/12;g.lineTo(X(k,1),Y(k))}g.closePath();fill(vgrad(hz,day,c.ast2,c.ast));
  for(let i=0;i<16;i++){const z=1+vong(i-off,16),k=1/z,k2=1/(z+.45);if(k>1.02)continue;poly([[X(k,-.028),Y(k)],[X(k,.028),Y(k)],[X(k2,.028),Y(k2)],[X(k2,-.028),Y(k2)]],c.vach);for(const d of[-1,1]){const q=22*k;box(X(k,d*1.07)-q/2,Y(k)-q*4,q,q*4,c.toi,q*.2);box(X(k,d*1.07)-q/2,Y(k)-q*4,q,q*1.2,'#ff8a5c')}}}
const _KINHLAI=()=>{g.moveTo(130,66);g.quadraticCurveTo(960,20,1790,66);g.quadraticCurveTo(1840,70,1852,120);g.lineTo(1920,720);g.quadraticCurveTo(960,660,0,720);g.lineTo(68,120);g.quadraticCurveTo(80,70,130,66);g.closePath()};
function buongLai(o={}){
  const {ngoai,guong,gat,km=0,tay=1,lac=0,xoay=0,toi=0,gx=960,gy=150,gs=1}=o;bg('#0b6d78','#0a4f60');
  clip(_KINHLAI,()=>{ngoai&&ngoai();g.save();fade(.1);poly([[300,0],[560,0],[260,760],[0,760]],'#ffffff');poly([[620,0],[690,0],[390,760],[320,760]],'#ffffff');g.restore()});
  g.beginPath();_KINHLAI();pen('#083a4c',26);g.beginPath();_KINHLAI();pen(XE.kem2,9);
  if(gat!=null)for(const[x,l]of[[640,560],[1290,560]]){at(x,712,lerp(-1.35,1.05,gat));box(-7,-l*.45,14,l*.45,'#120b30',6);box(-10,-l,20,l*.62,'#120b30',8);box(-4,-l+8,6,l*.58,'#5a4d86',3);done()}
  // bảng điều khiển
  g.beginPath();g.moveTo(-60,740);g.quadraticCurveTo(960,640,1980,740);g.lineTo(1980,1200);g.lineTo(-60,1200);g.closePath();fill(vgrad(680,1080,XE.than,XE.than2,'#075564'));
  g.beginPath();g.moveTo(-60,740);g.quadraticCurveTo(960,640,1980,740);pen(XE.sang,12);box(-60,930,2100,44,XE.go);box(-60,930,2100,12,XE.go3);box(-60,970,2100,6,XE.kem);
  box(1330,770,470,130,'#083a4c',22);for(let i=0;i<9;i++)box(1352+i*48,790,26,90,'#0d5a68',8);dot(1210,834,54,'#083a4c');dot(1210,834,44,XE.xich);dot(1210,834,34,'#1a1240');line(1210,834,1210+26*cos(-2+lac),834+26*sin(-2+lac),'#ff7a45',6);
  dongHo(960,800,.86,km,{n:4});
  at(620,1090,xoay);ring(0,0,292,'#2a1c4a',50);ring(0,0,292,'#4c3b74',18,-2.7,-.5);path('M-270-20Q0 60 270-20L262 40Q120 70 60 130H-60Q-120 70-262 40Z','#3b2d5e');dot(0,30,62,'#4c3b74');dot(0,30,44,XE.go);done();
  if(tay)for(const d of[-1,1]){at(620,1090,xoay);const hx=d*236,hy=-172;limb(d*620,170,hx,hy,330,250,d,d<0?NGUOI.ao:NGUOI.ao2,104);at(hx,hy,d*.75);box(-36,-54,72,112,NGUOI.da,34);for(let i=0;i<4;i++)box(-40,-48+i*25,62,22,i%2?NGUOI.da:lite(NGUOI.da,.12),11);done();done()}
  if(guong!==0){line(gx,0,gx,gy-60*gs,'#120b30',16);at(gx,gy,0,gs);box(-250,-74,500,152,'#120b30',44);clip(()=>g.roundRect(-234,-60,468,122,34),()=>{(guong||(()=>{box(-300,-100,600,220,'#33507e');}))()});g.beginPath();g.roundRect(-234,-60,468,122,34);pen(XE.xich,8);done()}
  if(toi)dim(toi)}
const _CUASAU=()=>{g.roundRect(640,190,640,300,54)},_CUAT=()=>{g.moveTo(-20,150);g.lineTo(500,196);g.quadraticCurveTo(530,200,532,232);g.lineTo(540,480);g.quadraticCurveTo(540,512,506,520);g.lineTo(-20,640);g.closePath()},_CUAP=()=>{g.moveTo(1940,150);g.lineTo(1420,196);g.quadraticCurveTo(1390,200,1388,232);g.lineTo(1380,480);g.quadraticCurveTo(1380,512,1414,520);g.lineTo(1940,640);g.closePath()};
function khoangXe(o={}){                                                         // nhìn từ bảng điều khiển về ghế sau
  const {ngoai,khach,lai={},laiX=560,lx=.62,truoc}=o;bg('#0f6f7c','#0a4557');
  clip(()=>{_CUASAU();_CUAT();_CUAP()},()=>{ngoai&&ngoai();g.save();fade(.12);poly([[100,0],[260,0],[60,760],[-100,760]],'#fff');poly([[1500,0],[1700,0],[1500,760],[1300,760]],'#fff');poly([[820,0],[960,0],[800,760],[660,760]],'#fff');g.restore()});
  for(const f of[_CUASAU,_CUAT,_CUAP]){g.beginPath();f();pen('#083a4c',30);g.beginPath();f();pen(XE.kem2,8)}
  path('M-20 0H1940V110Q960 60-20 110Z','#0a4557');path('M-20 0H1940V92Q960 44-20 92Z',XE.kem2);
  // ghế sau
  path('M330 1100V620Q334 520 440 512Q960 470 1480 512Q1586 520 1590 620V1100Z','#5a2d5e');path('M360 1100V636Q366 548 452 542Q960 502 1468 542Q1554 548 1560 636V1100Z','#7a3d72');for(let i=0;i<7;i++)line(500+i*153,560+abs(i-3)*4,500+i*153,820,'#5a2d5e',7);
  path('M330 1100V860Q960 800 1590 860V1100Z','#8f4b80');path('M330 880Q960 818 1590 880L1590 860Q960 800 330 860Z','#a9618f');
  if(khach)khach();
  // người lái, ghế trước
  path(`M${laiX-250} 1120V640Q${laiX-240} 560 ${laiX-150} 556H${laiX+150}Q${laiX+240} 560 ${laiX+250} 640V1120Z`,'#3f1f4d');path(`M${laiX-216} 1120V650Q${laiX-208} 590 ${laiX-140} 588H${laiX+140}Q${laiX+208} 590 ${laiX+216} 650V1120Z`,'#5a2d5e');box(laiX-100,470,200,120,'#5a2d5e',40);
  taiXe(laiX,790,2.05,{non:1,lh:[-118,128],rh:[120,120],L:66,am:30,look:[lx,0],...lai});if(truoc)truoc();
  at(laiX,1190);ring(0,0,270,'#2a1c4a',46);ring(0,0,270,'#4c3b74',15,-2.6,-.6);done()}

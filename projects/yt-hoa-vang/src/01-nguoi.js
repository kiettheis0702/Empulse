// ---------- NHÀ VUA: rối giấy có khớp. Chân ở (0,0), cao khoảng 620. Mười đầu ngón tay vàng ----------
const DA='#e59a68',DAT_='#c97546';
function dauNgon(x,y,r){dot(x,y,r,'#ffc93f');dot(x-r*.25,y-r*.3,r*.4,'#fff2b0')}
const banTay=k=>manh('tay-'+k,170,170,60,85,()=>{box(-46,-27,44,54,'#fff6e6',10);for(let i=0;i<3;i++)oval(-34+i*12,-12+i*13,4,8,MUC,.4);
  const ng=(x,y,u,v,w=21)=>{line(x,y,u,v,DA,w);dauNgon(u,v,w*.56)};
  if(k==='mo'){dot(22,0,31,DA);ng(30,-20,70,-44);ng(38,-7,86,-14);ng(38,8,84,14);ng(30,20,68,38);ng(8,-20,18,-56)}
  else if(k==='nam'){dot(22,0,33,DA);for(let i=0;i<4;i++){box(18,-31+i*16,36,15,i%2?DA:lite(DA,.08),8);dauNgon(24,-23+i*16,8)}line(4,-26,34,-32,lite(DA,.06),19);dauNgon(38,-32,10)}
  else if(k==='gang'){path('M-26-34Q10-52 56-44Q100-34 100 2Q98 38 54 42Q8 46-26 34Z',SAP);path('M0-34Q-2-74 30-76Q56-72 50-38Z',SAP);for(let i=0;i<5;i++)sap([[-10+i*20,-32],[2+i*20,34]],lite(SAP,.18),7,1,i);box(-50,-38,32,76,'#ffffff',8);for(let i=0;i<4;i++)line(-46,-26+i*17,-22,-26+i*17,'#d5dcf0',5)}
  else{dot(20,0,30,DA);line(26,-14,94,-16,lite(DA,.05),22);dauNgon(94,-16,12);for(let i=0;i<3;i++){box(22,-4+i*13,30,13,dark(DA,.05*i),7);dauNgon(30,2+i*13,7)}line(2,-22,30,-34,DA,18);dauNgon(34,-35,10)}},{q:1.6,e:5});
const vuaThan=()=>manh('vuaThan',520,470,260,430,()=>{oval(-62,14,58,20,'#3a1030');oval(62,14,58,20,'#3a1030');path('M-206 10Q-214-120-150-250Q-116-352-40-366H40Q116-352 150-250Q214-120 206 10Q0 44-206 10Z',MAN2);
    path('M60-362Q118-346 150-250Q214-120 206 10Q160 20 100 26Q150-150 60-362Z',MAN);path('M-206 10Q-206-22-202-48Q0-12 202-48Q206-20 206 10Q0 44-206 10Z','#fff6e6');for(let i=0;i<15;i++)path(`M${-180+i*26} ${-14+abs(i-7)*-1.6+8}q8 10 0 22q-8-12 0-22Z`,MUC);
    path('M-34-366H34L46-30Q0-22-46-30Z','#fff6e6');for(let i=0;i<9;i++)path(`M${(i%2?14:-14)} ${-336+i*34}q7 10 0 20q-7-10 0-20Z`,MUC);
    for(let i=0;i<7;i++)for(const d of[-1,1]){const y=-300+i*42,x=d*(74+i*13);if(abs(x)<176)path(`M${x} ${y-15}L${x+11} ${y}L${x} ${y+15}L${x-11} ${y}Z`,d<0?'#d85a83':'#94275a')}
    path('M-196-86Q0-34 196-86L190-124Q0-76-184-124Z','#2f2a7c');box(-32,-124,64,52,'#cfd6f2',9);box(-18,-112,36,28,'#2f2a7c',5)},{q:1.5});
const vuaDau=()=>manh('vuaDau',440,430,220,250,()=>{for(const d of[-1,1])dot(d*122,-8,28,DAT_);oval(0,-20,124,130,DA);
    // râu cuộn giấy
    path('M-130-6C-160 90-120 160-34 168Q0 186 34 168C120 160 160 90 130-6Q100 40 60 26Q0 60-60 26Q-100 40-130-6Z','#f4ecff');for(const[x,y,r]of[[-86,74,30],[-34,112,32],[34,112,32],[86,74,30],[0,146,24]]){ring(x,y,r,'#c9b8ec',8,.4,5.4);ring(x,y,r*.45,'#c9b8ec',7,2,6.6)}
    path('M-120-60Q-150-150-60-150H60Q150-150 120-60Q96-104 0-108Q-96-104-120-60Z','#f4ecff');for(let i=0;i<6;i++)curve(-100+i*36,-128,-86+i*36,-150,-70+i*36,-122,'#d5c7f0',7);
    oval(-74,24,24,15,'#f0785f99');oval(74,24,24,15,'#f0785f99')},{q:1.8});
const vuaMien=()=>manh('vuongMien',330,200,165,170,()=>{path('M-128 0L-150-104L-84-58L-56-134L0-70L56-134L84-58L150-104L128 0Q0 26-128 0Z','#c3cbee');path('M20 10L56-134L84-58L150-104L128 0Q90 10 20 10Z','#98a3da');path('M-128 0L-134-28Q0 0 134-28L128 0Q0 26-128 0Z','#7f8bcb');for(const[x,y]of[[-150,-104],[-56,-134],[56,-134],[150,-104]])dot(x,y,13,'#eef1ff');for(let i=-2;i<3;i++)dot(i*46,-2+(2-abs(i))*4,11,i%2?NGOC:DO)},{q:1.6,e:6});
function vua(x,y,s=1,o={}){const {look=[0,0],mood=0,smile=.6,open=0,lh=[-190,-150],rh=[190,-150],kl='mo',kr='mo',rl,rr,nghieng=0,dau=0,mien=0,my=0,t=T,truoc=1,shut,lid=0,mau,than=1,vMien=0,bl=-1,br=1}=o;
  at(x,y,nghieng,s);if(o.bong!==0)softShadow(0,10,230,30,.4);const tay=(d,p,k,r,b)=>{const q=canh(d*128,-292,p[0],p[1],128,b,d<0?'#bb3f70':MAN2,56);const m=banTay(k);ve(m,q.x,q.y,r??q.r,k==='gang'?1.25:1,{sy:cos(r??q.r)<0?-1:1,sh:6,v:k==='gang'?(o.gv||0):0});return q};
  if(!truoc){tay(-1,lh,kl,rl,bl);tay(1,rh,kr,rr,br)}
  if(than)ve(vuaThan(),0,0,0,1,{sh:10});
  at(0,-352,dau+.012*sin(t*1.7));ve(vuaDau(),0,-128,0,1,{sh:9});
  const ey=-158;eyes(0,ey,24,{gap:3.5,look,shut,mood:0,lid:0});for(const d of[-1,1]){const b=mood*13*1;g.beginPath();g.moveTo(d*76,ey-36+b*.5*(mood>0?1:-1)+(mood>0?8:0)+my);g.quadraticCurveTo(d*48,ey-58+my,d*20,ey-38-b+my);pen('#e6daf8',17);if(lid)box(d*42-27,ey-28,54,28*lid*1.7,DA,8)}
  path('M-26-128Q-34-88 0-84Q34-88 26-128Q14-146 0-146Q-14-146-26-128Z','#d2714c');oval(-9,-118,8,12,'#f2a07c',.3);
  for(const d of[-1,1])path(`M0-84C${d*34}-108 ${d*78}-92 ${d*96}-116C${d*112}-84 ${d*66}-48 0-68Z`,'#ffffff');
  mouth(0,-52,54,{smile,open,c:'#5a1634'});
  at(mien*30,-256-abs(mien)*4+(o.mienY||0),mien);ve(vuaMien(),0,0,0,1,{sh:6,v:vMien});done();done();
  if(truoc){tay(-1,lh,kl,rl,bl);tay(1,rh,kr,rr,br);dinh(-128,-292,11);dinh(128,-292,11)}
  if(o.sau)o.sau();done()}
// ---------- NHÀ VẬT LÝ: con rối que, vẽ bằng sáp trên bìa trắng, dán lên một cây thước gỗ ----------
const nvlThan=()=>manh('nvlThan',330,360,165,250,()=>{ // quần ngủ hình sao, dép
    for(const d of[-1,1]){box(d*40-27,20,54,74,'#4f6fd0',6);for(let i=0;i<3;i++)spark(d*40+(i%2?11:-12),32+i*22,8,'#ffe27a');oval(d*46,100,36,16,'#ff8fa8');dot(d*56,92,8,'#fff')}
    path('M-86-218L-116 38Q0 56 116 38L86-218Q0-246-86-218Z','#fdfcf6');path('M30-226Q86-226 86-218L116 38Q80 48 48 48Z','#e3e6f0');path('M-30-230L0-120L30-230Z','#7fd0c4');for(let i=0;i<4;i++)dot(-2,-96+i*36,7,'#6b7aa8');
    box(38,-70,48,52,'#eef0f6',4);line(50,-70,50,-96,DO,7);line(66,-70,66,-90,'#3d63d8',7)
    ;for(const p of[[[-86,-216],[-116,38],[0,50],[116,38],[86,-216]],[[0,-120],[-1,46]],[[38,-70],[38,-18],[86,-18],[86,-70],[38,-70]]])sap(p,'#40407a',7,1,3)},{q:1.5,e:9,ec:'#ffffff'});
const nvlDau=()=>manh('nvlDau',330,320,165,190,()=>{oval(0,-10,98,100,'#f5bd8c');dot(-98,-4,19,'#f5bd8c');dot(98,-4,19,'#f5bd8c');path('M-104-20Q-130-120-60-128Q-40-168 4-140Q50-172 74-124Q134-108 104-20Q90-74 40-84Q-20-66-60-84Q-92-66-104-20Z','#5c3a24');
    for(let i=0;i<9;i++)sap(cung(-70+i*17,-106+6*sin(i*2),22,26,2.6,5.6,8),i%2?'#7d5130':'#3f2616',9,1,i);sap(cung(0,-10,98,100,.05,PI-.05),'#a2603a',7,1,2);for(const d of[-1,1])for(let i=0;i<4;i++)line(d*62-12+i*8,40,d*62-18+i*8,54,'#f2857a',4)},{q:1.7,e:9,ec:'#ffffff'});
function thuoc(h){return manh('thuoc'+h,70,h,35,0,()=>{box(-24,4,48,h-10,'#eac07c',4);box(-24,4,13,h-10,'#d9a55b',3);for(let i=0;i<h/16-1;i++)line(24,14+i*16,24-(i%5?11:22),14+i*16,'#7b4a26',3)},{e:4})}
function nvl(x,y,s=1,o={}){const {look=[.3,0],smile=.5,open=0,lh=[-150,-60],rh=[150,-60],dau=0,nghieng=0,que=900,hold,holdL,shut,t=T,ngap=0,wl=0,wr=0}=o;
  at(x,y,nghieng+.015*sin(t*2.1),s);ve(thuoc(que),0,40,0,1,{sh:8});const tay=(sx,p,b)=>{const q=canh(sx,-196,p[0],p[1],92,b,'#f7f7f2',44);dot(q.x+cos(q.r)*16,q.y+sin(q.r)*16,16,'#f5bd8c');box2(q.x,q.y,q.r);return q};
  const box2=(a,b,r)=>{at(a,b,r);box(-26,-27,30,54,'#ffffff',7);line(2,-25,2,25,'#40407a',5);done()};
  const L=tay(-78,lh,1);if(holdL){at(L.x+cos(L.r)*20,L.y+sin(L.r)*20);holdL();done()}
  ve(nvlThan(),0,0,0,1,{sh:9});at(0,-240,dau+.02*sin(t*1.6+1));ve(nvlDau(),0,-70,0,1,{sh:7});
  // kính: hai tròng vẽ lệch cỡ
  eye(-37,-76,20,{look,shut:max(shut??blink(t,3),ngap*.95)});eye(38,-74,20,{look,shut:max(shut??blink(t,3),ngap*.95)});sap(cung(-40,-76,33,33),'#2b2f86',9,1,4);sap(cung(42,-74,41,38),'#2b2f86',9,1,9);line(-8,-78,2,-78,'#2b2f86',9);line(-73,-80,-96,-84,'#2b2f86',8);line(83,-78,98,-82,'#2b2f86',8);
  g.save();fade(.35);line(-58,-62,-34,-94,'#ffffff',7);line(20,-56,50,-96,'#ffffff',8);g.restore();
  mouth(2,-22,lerp(38,34,ngap),{smile,open:max(open,ngap),c:'#7a2c2c'});done();
  const R=tay(78,rh,-1);if(hold){at(R.x+cos(R.r)*20,R.y+sin(R.r)*20);hold(R);done()}dinh(-78,-196,9);dinh(78,-196,9);done()}
// ---------- mèo giấy, chuột, lính, khách ----------
function meo(x,y,s=1,o={}){const {look=[0,.2],shut,ngap=0,sx=1}=o;at(x,y,0,s*sx,s);const m=manh('meo',300,360,150,330,()=>{path('M70-20Q150-10 128-90Q112-120 130-150',  '#e8854a',30);path('M-86 6Q-104-120-50-196H50Q104-120 86 6Q0 26-86 6Z','#f29a55');path('M-34 14Q-44-90 0-130Q44-90 34 14Z',GIAY);for(let i=0;i<3;i++)for(const d of[-1,1])path(`M${d*88} ${-60-i*36}Q${d*50} ${-56-i*36} ${d*48} ${-50-i*36}Q${d*56} ${-44-i*36} ${d*88} ${-46-i*36}Z`,'#c95f33');path('M-84-206L-92-314L-28-268H28L92-314L84-206Q60-150 0-150Q-60-150-84-206Z','#f29a55');path('M-76-270L-82-296L-52-272Z','#ffc7b0');path('M76-270L82-296L52-272Z','#ffc7b0');for(let i=-1;i<2;i++)line(i*14,-262,i*11,-236,'#c95f33',9);oval(-34,8,30,14,GIAY);oval(34,8,30,14,GIAY)},{q:1.4,e:6});ve(m,0,0,0,1,{sh:8});
  eyes(0,-214,15,{gap:4.2,look,shut:max(shut??blink(T,2),ngap),iris:'#1f4a3a'});path('M-8-196H8L0-186Z','#e2556a');if(ngap>.1)mouth(0,-180,34,{open:ngap,smile:.5});else{curve(0,-186,-8,-176,-20,-180,MUC,4);curve(0,-186,8,-176,20,-180,MUC,4)}for(const d of[-1,1])for(let i=0;i<2;i++)line(d*36,-192+i*10,d*88,-198+i*18,GIAY,3);done()}
function chuot(x,y,s=1,o={}){const {shut=0,look=[0,-.6]}=o;at(x,y,0,s);ve(manh('chuot',220,180,110,160,()=>{curve(60,-20,120,-10,96,-70,'#f0a4a8',9);path('M-64 0Q-76-86 0-96Q76-86 66 0Z','#9b8fc4');dot(-46,-112,30,'#9b8fc4');dot(46,-112,30,'#9b8fc4');dot(-46,-112,18,'#f7b9c2');dot(46,-112,18,'#f7b9c2');oval(0,-66,56,48,'#b3a8d8');oval(0,-14,34,20,'#d8d0f0')},{q:1.5,e:5}),0,0,0,1,{sh:6});eyes(0,-78,12,{gap:3,look,shut});dot(0,-56,7,'#e2556a');done()}
function linh(x,y,s=1,o={}){const {i=0,look=[0,0],smile=.1,mood=0,ngoi=0}=o;at(x,y,o.r||0,s);const c=[NGOC,'#d9722f'][i%2],m=manh('linh'+i%2,300,520,150,490,()=>{box(-52,-70,42,72,'#2b2560',6);box(10,-70,42,72,'#2b2560',6);oval(-34,4,34,14,MUC);oval(34,4,34,14,MUC);path('M-84-60L-70-282Q0-310 70-282L84-60Q0-40-84-60Z',c);path('M20-294Q70-290 70-282L84-60Q60-52 34-50Z',dark(c,.2));for(let j=0;j<4;j++)line(-70+j*2,-238+j*46,70-j*2,-238+j*46,GIAY,7);box(-84,-128,168,24,'#5a2a35',5);oval(0,-346,56,60,['#c98357','#f2bd8e'][i%2]);path('M-66-352Q-70-440 0-452Q70-440 66-352Q0-380-66-352Z','#aeb6d8');path('M8-452Q70-440 66-352Q50-362 30-366Z','#8790bd');path('M0-448Q-14-490 22-486Q50-480 34-452Z',DO);path('M-40-322Q0-300 40-322Q30-292 0-296Q-30-292-40-322Z','#4a2436')},{q:1.3,e:6});ve(m,0,0,0,1,{sh:10});eyes(0,-350,12,{gap:3.6,look,mood});done()}
const KH=[['#f0b088','#6a3fa8','#3d2166'],['#b9714d','#1f9e93','#2a1240'],['#ffd2a8','#e2374a','#a04a2a'],['#8b5148','#f0a63a','#24123f'],['#e59a68','#3c6fd6','#e8d9ff'],['#ffc79c','#d85a83','#f0a63a']];
function khach(i,x,y,s=1,o={}){const {look=[0,.4],open=0,smile=.4,k=1,xo=1}=o,[da,ao,toc]=KH[i%6],m=manh('khach'+i%6,300,360,150,340,()=>{path('M-116 0Q-120-120-40-140H40Q120-120 116 0Z',ao);path('M30-140Q120-120 116 0H50Q80-80 30-140Z',dark(ao,.2));path('M-40-142Q0-96 40-142L56-118Q0-66-56-118Z',GIAY);oval(0,-204,62,66,da);
    if(i%6===0){path('M-70-206Q-76-300 0-300Q76-300 70-206Q50-258 0-258Q-50-258-70-206Z',toc);dot(0,-308,26,toc)}else if(i%6===1){path('M-72-230Q0-262 72-230L60-292Q0-322-60-292Z',ao);path('M-72-230Q0-262 72-230L70-216Q0-244-70-216Z',GIAY)}else if(i%6===2){path('M-66-150Q-92-290 0-290Q92-290 66-150Q74-250 0-250Q-74-250-66-150Z',toc);for(const d of[-1,1])dot(d*72,-160,22,toc)}else if(i%6===3){for(let j=0;j<8;j++)dot(cos(PI+j/7*PI)*60,-226+sin(PI+j/7*PI)*50,26,toc)}else if(i%6===4){path('M-66-214Q-60-290 0-286Q60-290 66-214Q30-262 0-240Q-30-262-66-214Z',toc);path('M-36-168Q0-128 36-168Q40-120 0-112Q-40-120-36-168Z',toc)}else{path('M-60-240L0-338L60-240Q0-266-60-240Z',ao);dot(0,-338,13,GIAY);path('M-64-190Q-70-256 0-262Q70-256 64-190Q44-236 0-236Q-44-236-64-190Z',toc)}},{q:1,e:6});
  at(x,y,0,s,s*k);ve(m,0,0,0,1,{sh:8});eyes(0,-208,11,{gap:3.8,look,seed:i*1.3});mouth(0,-174,26,{smile,open,c:'#5a1634'});if(o.dao){line(-96,-20,-96,-150-20*o.dao,'#dfe4f7',9);for(const d of[-1,0,1])line(-96+d*11,-148-20*o.dao,-96+d*11,-186-20*o.dao,'#dfe4f7',6);line(96,-20,96,-190-20*o.dao,'#eef1ff',13);dot(-96,-46,16,da);dot(96,-46,16,da)}done()}

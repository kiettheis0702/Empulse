// ---------- Chương 1: quả táo. Đỏ mận, hồng san hô, kem ----------
function phongTiec(o={}){const {k=1,dx=0}=o;bg('#6a1a4c','#8c2456','#4a1240');
  stamp('phongTiec',-160+dx*.4,-40,2240,900,()=>{for(let i=0;i<7;i++){const x=170+i*320;path(`M${x-104} 760V330Q${x} 150 ${x+104} 330V760Z`,GIAY);path(`M${x-94} 760V334Q${x} 164 ${x+94} 334V760Z`,'#2d2170');g.save();clip(()=>g.rect(x-93,170,186,600),()=>{path(`M${x-94} 760V334Q${x} 164 ${x+94} 334V760Z`,vgrad(200,760,'#3a2a92','#c0487e','#ff9a5c'));for(let j=0;j<6;j++)spark(x-70+rand(i*7+j)*140,230+rand(i+j*3)*170,7+6*rand(j),'#ffe9b0');poly([[x-94,760],[x-50,600],[x+4,690],[x+50,580],[x+94,760]],'#5a2a7c')});g.restore();line(x,190,x,760,GIAY,8);line(x-94,470,x+94,470,GIAY,8)}
    for(let i=0;i<8;i++){const x=10+i*320;box(x-34,60,68,740,GIAY,8);box(x-26,60,52,740,'#a83263',6);box(x+6,60,20,740,'#7c1f4e',4);box(x-52,130,104,30,GIAY,8);box(x-46,136,92,20,'#d85a83',5);for(let j=0;j<7;j++)path(`M${x} ${210+j*80}l14 22l-14 22l-14-22Z`,'#d85a83')}phuTho(2240,900,.12)});
  for(let i=0;i<9;i++){const x=(i*260-100+dx*.7),y=120+26*sin(i*1.9);curve(x,40+(i%2)*10,x+130,130,x+260,40+((i+1)%2)*10,'#ffd9a0',4);at(x+130,88,.07*sin(T*1.4+i));glow(0,54,120,'#ffb24a',.45);ve(manh('longDen',130,170,65,20,()=>{box(-14,0,28,14,'#5a2a35',4);path('M-34 16H34Q62 66 34 116H-34Q-62 66-34 16Z','#ffcf6a');path('M10 16H34Q62 66 34 116H10Q32 66 10 16Z','#f79a3c');for(let j=-1;j<2;j++)curve(j*18,16,j*34,66,j*18,116,'#e2602f',4);path('M-10 116H10L0 146Z',DO)},{e:5}),0,0,0,.8,{sh:8});done()}}
const khanBan=(y,c='#fff0d8')=>{box(-60,y-14,W+120,H,'#1a052633');box(-60,y,W+120,H,GIAY);box(-60,y+10,W+120,H,vgrad(y,H,c,dark(c,.16)));for(let i=0;i<22;i++){const x=i*96-40;path(`M${x} ${y+70}l30 34l-30 34l-30-34Z`,'#e8a0a0');path(`M${x+48} ${y+92}l12 14l-12 14l-12-14Z`,'#b8436a')}};
function matVuaTo(x,y,s,o){at(x,y,0,s);at(0,480);vua(0,0,1,{than:1,bong:0,...o});done();done()}
KZ.film({
'tao-vang'(s){const cham=s.at('touches'),hoa=s.at('turns to gold'),v=clamp(.02*seg(s.t,cham+.1,cham+.4)+outCubic((s.t-hoa+.15)/1.2)),gio=s.at('hand goes up'),k=outBack((s.t-gio+.35)/.55);
  const z=1.16-.12*seg(s.t,0,gio,inOut);camera(960+40*seg(s.t,0,s.d),540,z);phongTiec({dx:-s.t*8});khanBan(810);
  const vui=seg(s.t,hoa+.1,hoa+.6);matVuaTo(1330,470-26*abs(sin(s.t*8))*bump(s.t,hoa+.4,hoa+.6,gio,gio+.2),1.42,{look:[lerp(-.7,-.75,vui),lerp(.55,.5,vui)-k*.1],mood:lerp(.7,-.0,vui)-.2,smile:lerp(.1,1,vui),open:vui*.75*(1-k*.6),lh:[-60,-60],rh:[210,-40],my:-14*vui});
  ve(diaN(),620,960,0,1.25,{sh:18});const nay=1+.03*elastic((s.t-hoa)/.8)*bump(s.t,hoa,hoa+.1,hoa+.7,hoa+1);glow(620,700,560,'#ffd36a',.5*v);if(v>.5)tia(620,690,{r:900,c:'#ffe9a0',a:.12*v});
  ve(taoTo(),620,700,.02*sin(s.t),1.0*nay,{v,gx:286,gy:140,R:800,sh:20});if(v>.2)lapLanh(620,690,620,560,9,3,v,30);
  const hx=lerp(1200,902,outCubic(s.t/(cham+.12)))+130*seg(s.t,gio-.6,gio);ve(tayTo(),hx,846+6*sin(s.t*2),.1,.84,{sh:26});shock(906,840,s.t-cham-.05,{r:260,c:'#fff3b8',w:26});burst(906,840,s.t-hoa,{r:420,n:30,size:15,c:['#fff7c2','#ffc93d','#ffe27e']});done();
  if(k>0)ve(tayAo(),1130,lerp(1250,330,min(1.03,k)),.05+.05*sin(s.t*5)*k,.92,{sh:26})},
'gio-tay'(s){const len=outBack((s.t-.1)/.6),hoi=s.at('one question'),can=s.on('Does',.6,.2,outBack),z=1+.07*seg(s.t,hoi,s.d,inOut);camera(960,560-20*s.p,z);phongTiec({dx:160});
  // bàn nhìn từ dưới lên: mép bàn trên cao
  vua(1430,980,1.12,{look:[-.7,lerp(.7,.2,can)],smile:.2,mood:.6*seg(s.t,hoi,hoi+.4),lh:[-150,-250+10*sin(s.t*2)],rh:[190,-120],dau:-.08});
  khanBan(760);ve(diaN(),1160,790,0,.62,{sh:12});ve(taoNho(),1150,700,.0,1.15,{v:1,sh:12});lapLanh(1150,690,200,180,4,2,1,20);
  for(let i=0;i<3;i++)khach(i+1,[1700,1860,90][i],800+30*(i%2),.8,{look:[-.6,-.1]});
  nvl(560,lerp(1500,900,len),1.45,{look:[.8,-.1],smile:.35,open:talk(s.t,.8*bump(s.t,.6,.9,s.d-.8,s.d-.3)),rh:lerp2([150,-60],[96,-392],seg(s.t,.3,.8)-can*.75),lh:[-120,-40],dau:.05*sin(s.t*3)});
  if(can>0){at(960,1010,0,1);softShadow(0,20,260,30,.35*can);done();const ng=.16*sin(s.t*2.6)*(1-.3*s.p);canDia(960,1010,.98*can,ng,()=>ve(taoNho(),0,-76,0,.9,{sh:6}),()=>{ve(taoNho(),0,-76,0,.9,{v:1,sh:6})});if(can>.6)hoiCham(1000,330,1.5,seg(s.t,s.at('Does')+.2,s.at('Does')+.9))}
  done()},
'ovid'(s){bg('#f7b267','#f79d65','#f27a5e');sun(1490,330,150,{c:'#fff0c0',hot:'#ffffff',edge:'#ffb27a',halo:1.8});for(let i=0;i<4;i++)mayGiay([260,760,1180,1720][i]+14*s.t,[190,130,240,170][i],[.9,.6,.55,.8][i],'#ffe2c0');
  const m=s.at('two thousand'),kh=s.at('About the weight'),hut=seg(s.t,kh-.3,kh+.7,inOut);camera(960+90*hut,540+70*hut,1+.32*hut);
  doiGiay(640,'#d9705a',{amp:46,ph:1});doiGiay(720,'#b9506a',{amp:36,ph:3,wl:380});san(770,'#c96a58',{hc:'#d98068'});
  const den=manh('denLaMa',1000,640,500,610,()=>{path('M-420-380L0-590L420-380Z','#ffe6c4');path('M-340-396L0-556L340-396Z','#f2a56e');dot(0,-450,40,'#ffe6c4');spark(0,-450,34,'#c4506a');box(-430,-386,860,50,'#fff1da',5);for(let i=0;i<13;i++)box(-410+i*66,-374,34,24,'#e89a72',3);for(let i=0;i<6;i++){const x=-370+i*148;box(x-32,-336,64,290,'#fff1da',8);box(x+6,-336,26,290,'#f0c9a0',6);for(const q of[-16,-2])line(x+q,-320,x+q,-60,'#e8bd92',5);box(x-44,-342,88,24,'#ffe6c4',5);box(x-44,-58,88,24,'#ffe6c4',5)}for(let i=0;i<4;i++)box(-450-i*14,-36+i*14,900+i*28,20,i%2?'#ffe6c4':'#f3cfa4',3);box(-60,-300,120,262,'#8c3560',4)},{q:1.1});
  dung(den,700,820,bat(s.t,0),1,{sh:20});for(let i=0;i<5;i++)cayGiay([110,1180,1330,1590,1810][i],[850,800,860,830,890][i],[1.25,.9,1.15,1,1.4][i],i%2?0:12,bat(s.t,1+i),{c:['#3d2a6a','#5c4a9c']});
  // thi sĩ: bóng dáng, ngồi viết
  const tn=bat(s.t,3);dung(manh('thiSi',300,360,150,330,()=>{box(-110,-86,220,90,'#6a2650',8);path('M-90-80Q-110-220-30-250H30Q96-220 92-80Q60-40-90-80Z','#3a1548');path('M-60-230Q0-150 80-100L60-80Q-40-140-90-190Z','#5a2468');oval(0,-284,42,46,'#3a1548');for(let i=0;i<6;i++)oval(-38+i*15,-312-8*sin(i/5*PI),14,7,'#f2a56e',-.8+i*.3)},{q:1.4}),470,850,tn,1.1,{sh:14});if(tn>.8){const q=8*sin(s.t*9);line(560,650,600+q,718,'#3a1548',20);line(600+q,722,650+q,610,GIAY,9)}
  // cuộn giấy chạy về phía người xem
  const p=seg(s.t,.4,m+.6,inOut),x0=600,y0=742;const mep=k=>{const y=y0+(H+60-y0)*k*k,xx=x0+620*k+60*sin(k*5);return[xx,y,52+250*k]};
  g.beginPath();const N=30;for(let i=0;i<=N;i++){const[a,b,w]=mep(i/N*p);i?g.lineTo(a-w,b):g.moveTo(a-w,b)}for(let i=N;i>=0;i--){const[a,b,w]=mep(i/N*p);g.lineTo(a+w,b)}g.closePath();g.save();g.translate(14,16);fill('#1a052644');g.restore();fill('#fff6de');pen('#ffffff',7);
  for(let i=1;i<24;i++){const k=i/24;if(k>p-.05||(k>.55&&k<.86))continue;const[a,b,w]=mep(k);for(let j=0;j<4;j++){const u=-w*.8+j*w*.42;line(a+u,b,a+u+w*(.2+.14*rand(i*4+j)),b,alpha('#5a2a6a',.8),2+6*k)}}
  const[ax,ay,aw]=mep(p);oval(ax,ay,aw+10,16+16*p,'#f0d5a4');oval(ax,ay-4,aw+10,14+14*p,'#fff6de');
  if(hut>0){const[a,b,w]=mep(.71);g.save();fade(hut);g.setLineDash([16,12]);g.beginPath();g.ellipse(a,b,w*.72,56,0,0,TAU);pen('#e0263c',6);g.restore();
    const dx=a-190+380*(.5-.5*cos(max(0,s.t-kh)*1.7));glow(dx,b,190,'#ffe27a',.55*hut);dom(dx,b-150,.8,{look:[0,1],mood:.6,smile:-.1,glow:1,rh:[60,96],lh:[-60,96]})}
  done()},
'ba-luat'(s){const a1=s.at('weight'),a2=s.at('size'),a3=s.at('number of atoms');bg('#3a2470','#2a1a58');stamp('banGo',0,0,1920,1080,()=>{for(let i=0;i<9;i++){box(0,i*122,1920,118,i%2?'#46307f':'#3f2a76');for(let j=0;j<5;j++)curve(rand(i*5+j)*1700,i*122+20+rand(j+i)*80,rand(i*5+j)*1700+130,i*122+10+rand(j+i)*80,rand(i*5+j)*1700+260,i*122+24+rand(j+i)*80,'#543b94',4)}for(let i=0;i<26;i++){at(rand(i*3)*1920,rand(i*5)*1080,rand(i)*TAU);poly([[0,0],[40+40*rand(i),10],[20,30+30*rand(i+2)]],['#d85a83','#3fb8a8','#ffb74a',GIAY][i%4]);done()}});
  camera(960,600-30*seg(s.t,0,1),1.04+.06*sin(s.p*PI));
  const buoc=TAU/3,rot=-TAU*3.2*pow(1-clamp(s.t/(a1-.2)),1.7)-buoc*(outBack((s.t-a2+.3)/.45)+outBack((s.t-a3+.3)/.45))+.05*sin(s.t*3),R=560;
  const dia=manh('diaXoay',1200,1200,600,600,()=>{dot(0,0,570,'#e2374a');for(let i=0;i<36;i++){at(0,0,i/36*TAU);poly([[-16,-560],[16,-560],[0,-520]],GIAY);done()}for(let i=0;i<3;i++){at(0,0,i*TAU/3);poly2p([[0,0],...cung(0,0,500,500,-PI/2-PI/3+.05,-PI/2+PI/3-.05,20)],['#2f8f8a','#5a3fb8','#f0a63a'][i]);done()}ring(0,0,506,GIAY,9);dot(0,0,104,GIAY);dot(0,0,88,'#7c1f4e');for(let i=0;i<8;i++){at(0,0,i/8*TAU);path('M0-26Q16-52 0-78Q-16-52 0-26Z','#ffb74a');done()}},{q:1,e:12});
  const X=960,Y=740;ve(dia,X,Y,rot,1,{sh:26});dinh(X,Y,26);
  for(let i=0;i<3;i++){const an=rot+i*TAU/3,chon=max(0,cos(an)),z=.82+.32*pow(chon,6);at(X+sin(an)*318,Y-cos(an)*318,an,z);bieu(['nang','co','hat'][i]);done()}
  path('M900 60H1020L960 176Z',GIAY);path('M914 70H1006L960 158Z','#ffb74a');
  const day2=s.t>a3-.3?3:s.t>a2-.3?2:1,ph=[a1,a2,a3][day2-1],q=seg(s.t,ph-.5,ph-.3)-seg(s.t,ph-.05,ph+.3),hx=1520-q*90,hy=700+q*-70;at(hx+60,hy,-1.02);ve(tayAo(),0,0,0,.8,{sh:24});done();
  shock(960,420,s.t-a1,{r:320,c:GIAY,w:20});shock(960,420,s.t-a2,{r:320,c:GIAY,w:20});shock(960,420,s.t-a3,{r:320,c:GIAY,w:20});done()},
});
const lerp2=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];
function poly2p(p,c){g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();fill(c)}
function hoiCham(x,y,s,p,c=SAP){at(x,y,.06*sin(T*2),s);{sap([...cung(0,-40,46,46,-PI*.95,PI*.42,16),[0,34],[0,56]],GIAY,40,p*1.3,3);sap([...cung(0,-40,46,46,-PI*.95,PI*.42,16),[0,34],[0,56]],c,24,p*1.3,3)};if(p>.8){dot(0,98,24,GIAY);dot(0,98,15,c)};done()}
// ba biểu tượng của ba luật: cân nặng, kích cỡ, số hạt
function bieu(k){if(k==='nang')ve(manh('bNang',260,260,130,140,()=>{ring(0,-78,26,GIAY,18);path('M-70-56H70L104 96H-104Z',GIAY);path('M20-56H70L104 96H40Z','#d9d2ee');g.save();text(0,36,'kg',74,{c:'#2f8f8a',w:900,qa:false});g.restore()},{q:1.4,e:7,ec:'#17443f'}),0,0,0,1.15,{sh:8});
  else if(k==='co')ve(manh('bCo',320,200,160,100,()=>{box(-140,-44,280,88,GIAY,10);for(let i=0;i<13;i++)line(-126+i*21,-44,-126+i*21,-44+(i%3?26:46),'#5a3fb8',7);line(-110,26,110,26,'#e2374a',10);poly([[-126,26],[-96,10],[-96,42]],'#e2374a');poly([[126,26],[96,10],[96,42]],'#e2374a')},{q:1.4,e:7,ec:'#2a1a58'}),0,0,0,1.1,{sh:8});
  else ve(manh('bHat',280,260,140,130,()=>{for(const[x,y,c]of[[-54,-54,GIAY],[14,-62,'#8fe3d8'],[70,-20,GIAY],[-80,10,'#8fe3d8'],[-14,2,'#ff8fa8'],[46,44,'#8fe3d8'],[-36,66,GIAY]]){dot(x,y,34,c);dot(x-10,y-11,9,'#ffffff')}},{q:1.4,e:7,ec:'#7a4a10'}),0,0,0,1.1,{sh:8})}
KZ.enter({'gio-tay':{type:'wipe',dir:'up',len:.5},'ovid':{type:'push',dir:'left',len:.7},'ba-luat':{type:'iris',len:.5,x:1300,y:800}});

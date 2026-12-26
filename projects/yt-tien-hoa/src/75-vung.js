// ===== CHƯƠNG 8: đồ vụng mà vẫn chạy: dây thần kinh đi vòng, điểm mù =====
// HƯƠU CAO CỔ, gốc = mặt đất giữa thân, mặt hướng +x. cat = 0..1 nhìn xuyên thấy tim và mạch
const HC={vang:'#ffc85a',dom:'#c9703a',kem:'#fff0cf',sam:'#7a3a3a'};
const CO=duong([[150,-880],[230,-1080],[318,-1320],[392,-1560],[440,-1760]],10);
const DAY=duong([[452,-1836],[420,-1770],[352,-1560],[276,-1320],[196,-1080],[118,-900],[70,-812],[84,-770],[128,-776],[150,-830],[206,-960],[300,-1230],[372,-1470],[420,-1640],[446,-1706]],10);
function huouCao(x,y,s,o={}){const {t=T,cat=0,nhai=0,look=[.4,.2],lid=.25,mood=0}=o;at(x,y,0,s);
  for(const[a,b,c]of[[-150,0,1],[110,0,1],[-210,0,0],[170,0,0]]){const m=c?dark(HC.vang,.16):HC.vang;path(`M${a-34}-640L${a-20}-300L${a-24}-40H${a+24}L${a+20}-300L${a+34}-640Z`,m);dot(a,-318,27,m);box(a-28,-44,56,44,HC.sam,8);for(let i=0;i<3;i++)oval(a-4+8*(i%2),-560+i*90,18,24,alpha(HC.dom,.8))}
  curve(-290,-800,-380,-700+20*sin(t*2),-350,-560,HC.vang,16);oval(-348,-540,18,40,HC.sam,.1);
  path('M-300-760C-310-900-180-930-40-930C80-960 200-960 236-850C260-740 220-600 100-580C-40-560-280-570-300-760Z',HC.vang);path('M-270-660C-180-570 40-560 130-590C190-610 220-660 232-700C160-640-120-620-270-660Z',HC.kem);
  dai(CO,u=>lerp(98,50,pow(u,.6)),HC.vang);dai(CO,u=>lerp(16,9,u),dark(HC.vang,.14),-5);
  // bờm
  for(let i=0;i<26;i++){const p=doan(CO,i/25),n=lerp(96,50,pow(i/25,.6));at(p[0]-cos(p[2]+PI/2)*-n*-1*0+sin(p[2])*n,p[1]-cos(p[2])*n,p[2]);path('M-22 4L-8-26L18 4Z',HC.sam);done()}
  // đốm
  const D=[[-200,-800,52],[-90,-850,58],[30,-840,54],[140,-800,50],[-140,-710,48],[-10,-730,52],[110,-690,44],[-240,-720,34]];D.forEach(([a,b,r],i)=>{blob(a,b,r,HC.dom,{seed:i,sp:0,amp:.16,n:7})});for(let i=0;i<11;i++){const p=doan(CO,.06+i*.083),n=lerp(98,50,pow(.06+i*.083,.6));for(const e of[-1,1])blob(p[0]+sin(p[2])*n*.45*e,p[1]-cos(p[2])*n*.45*e,n*.3,HC.dom,{seed:i*3+e,sp:0,amp:.18,n:7})}
  // đầu
  at(452,-1806,.18+.02*sin(t*1.3));for(const d of[-1,1]){line(-20+d*18,-60,-26+d*26,-136,dark(HC.vang,.14),20);dot(-26+d*26,-142,16,HC.sam);at(-52,-44+d*6,-2.7+d*.28+.1*sin(t*2+d));path('M0-14C40-44 90-34 112-4C86 22 40 28 0 14Z',d>0?HC.vang:dark(HC.vang,.16));path('M20-6C48-24 80-18 96-4C76 10 44 14 20 6Z','#ffb8a0');done()}
    path('M-78-20C-80-86 20-96 64-62C110-40 190-16 226 14C250 40 236 74 200 80C140 90 90 74 40 66C-30 62-76 40-78-20Z',HC.vang);const q=nhai?5*sin(t*9):0;path(`M120 50C160 70 214 74 236 ${46+q}C240 ${84+q} 206 ${96+q} 170 ${92+q}C140 ${88+q} 118 72 120 50Z`,HC.kem);path('M150-26C196-10 236 14 238 42C216 62 176 58 146 40C132 18 134-10 150-26Z',HC.kem);oval(212,20,8,5,HC.sam,.6);curve(148,52+q*.4,190,68+q*.6,232,50+q*.3,HC.sam,6);
    blob(-20,20,20,HC.dom,{seed:4,sp:0,n:7,amp:.16});blob(60,22,15,HC.dom,{seed:5,sp:0,n:7,amp:.16});eye(46,-28,24,{look,lid,lidc:dark(HC.vang,.12),mood,iris:'#3a1a2a'});for(let i=0;i<3;i++)line(32+i*14,-54,26+i*16,-68,HC.sam,5);if(o.la)o.la(q);done();
  // nhìn xuyên: tim, động mạch chủ, thanh quản
  if(cat>0){g.save();fade(cat);const nh=1+.07*sin(t*7);blob(120,-790,190,alpha('#5b1f3f',.55),{seed:2,sp:.2,amp:.05});at(120,-740,.2,nh);path('M0 86C-78 24-84-44-40-58C-14-64 0-40 2-26C8-46 30-64 54-54C92-34 74 30 0 86Z','#e8304a');path('M-40-46C-62-36-58 0-40 20','#ff8a9a',9);done();path('M96-800C90-880 170-890 172-820L176-640','#ff5a6a',34);path('M96-800C90-880 170-890 172-820L176-640','#ff9aa0',9);
    at(452,-1700,.2);box(-26,-30,52,60,'#ff9ab0',16);for(let i=0;i<3;i++)line(-20,-14+i*14,20,-14+i*14,'#c9506a',5);done();g.restore()}
  done()}
// sợi dây thần kinh có mặt ở đầu mút. u = đã đi tới đâu
function soiDay(D,u,o={}){const {w=15,c='#ffe04a',t=T,mat=1,k=1}=o,n=max(2,floor(D.length*u)),q=D.slice(0,n);const e=doan(D,u);q.push([e[0],e[1]]);poly(q,'#7a4a1a',w+9,false);poly(q,c,w,false);for(let i=0;i<5;i++){const v=frac(t*.35+i/5)*u,p=doan(D,v);dot(p[0],p[1],w*.72,'#ffffff')}if(mat){at(e[0],e[1],0,k);dot(0,0,31,'#7a4a1a');dot(0,0,26,c);eyes(0,-5,9.5,{gap:2.3,look:o.look||[.5,0],mood:o.mood||0});mouth(0,11,13,{smile:o.vui??.6,open:o.open||0});done()}}
const troiChau=(y=760)=>{bg('#5fc8d0','#a8e0cf','#ffe6b0');sun(1560,240,110,{halo:1.8});hills(y-40,'#e8804a',{amp:40,seed:12});};
const keo=(x,y,s)=>{at(x,y,0,s);line(0,0,-10,-210,'#7a4a3a',20);line(-6,-130,70,-210,'#7a4a3a',12);for(const[a,b,r]of[[-90,-230,70],[-10,-262,90],[90,-236,74],[150,-216,44]])oval(a,b,r,30,'#4f9a4a');for(const[a,b,r]of[[-70,-242,50],[20,-276,56]])oval(a,b,r,16,'#7fc45a');done()};
// màn thử điểm mù: hai điểm cách nhau 1260/1920 = 65,6% bề ngang, cùng độ cao, nền phẳng tuyệt đối
const MU={x0:330,x1:1590,y:540,nen:'#ffe6b0'};
function thuMu(t){bg(MU.nen);const c='#3a1766';box(MU.x0-62,MU.y-15,124,30,c,6);box(MU.x0-15,MU.y-62,30,124,c,6);dot(MU.x1,MU.y,118,'#5b2a86');clip(()=>g.arc(MU.x1,MU.y,118,0,TAU),()=>{lanTren(MU.x1+7*sin(t*1.3),MU.y-8,.34*sin(t*1.7),.8,{mau:1,ngon:1.6,vay:t*4,di:t*5})})}
KZ.enter({'huou':{type:'wipe',dir:'right',len:.6},'tu-loai-ca':{type:'wipe',dir:'left',len:.6},'khong-ve-lai':{type:'push',dir:'up',len:.6},'diem-mu':{type:'fade',len:.5,c:'#ffe6b0'},'bach-tuoc':{type:'iris',x:960,y:540,len:.7}});
KZ.film({
'huou'(s){const t=s.t,N=s.hit('The nerve for'),V=s.hit('The voice box is'),S=s.hit('a short trip'),Z=s.on('The nerve for',.9,.25,inOut);troiChau();keo(260,900,1.5);keo(1660,860,1.1);clouds(3,{y0:90,y1:200,s:.7,c:'#ffe9d0',a:.8});path('M-200 900Q960 850 2120 900V1300H-200Z','#c9604a');
  {const v=smooth((V+.25)/.9);camera(lerp(lerp(1010,968,Z),760,v),lerp(lerp(560,600,Z),590,v),lerp(lerp(1,1.24,Z),1.95,v)+.02*sin(t*.6))}
  const la=q=>{for(let i=0;i<4;i++){at(230,48+q*.6,-.9+i*.5+.08*sin(t*9));path('M0 0C10-18 40-22 58 0C40 16 10 14 0 0Z',i%2?'#5fae4a':'#8fd05a');done()}};
  huouCao(960-1290,5010,2.55,{nhai:N<0?1:0,la:N<.2?la:null,look:N>0?[.1,.7]:[.7,.1],lid:.3,shut:0,cat:0});
  // trong đầu: dây thần kinh thò ra, ngó thanh quản ngay bên dưới
  const X=(a,b)=>[-330+a*2.55,5010+b*2.55],hq=X(470,-1660);if(N>-.2){const k=smooth((N+.2)/.5);g.save();fade(k);const b=X(414,-1842);blob(b[0],b[1],78,'#ff9ab0',{amp:.08,sp:.2});for(let i=0;i<4;i++)curve(b[0]-50+i*26,b[1]-30,b[0]-36+i*26,b[1],b[0]-52+i*28,b[1]+34,'#d9607f',7);g.restore();
    const vk=outBack((V+.3)/.45);if(vk>0){at(hq[0],hq[1],.2,vk*(1+.05*sin(t*8)));dot(0,0,104,'#7a3a3a66');box(-58,-72,116,144,'#ff9ab0',34);for(let i=0;i<4;i++)line(-44,-42+i*28,44,-42+i*28,'#c9506a',9);path('M-30-72Q0-30 30-72Z','#7a1f3a');done();for(let i=0;i<3;i++){const v=frac(t*.9+i/3);g.save();fade(1-v);ring(hq[0]+60,hq[1]-20,60+90*v,'#fff6df',8,-.7,.5);g.restore()}}
    const u=clamp((N-.2)/1.0),D=duong([[b[0]+20,b[1]+40],[b[0]+36,b[1]+130],[b[0]+30,b[1]+196]],8);if(u>0)soiDay(D,u,{w:20,k:1.7,look:V>-.2?[.7,.6]:[.4*sin(t*2),.2],vui:.9,open:S>-.3?.6:.1});
    if(S>-1.1){const p=clamp((S+1.1)/.7);const a0=[b[0]+72,b[1]+226],a1=[hq[0]-20,hq[1]-96];for(let i=0;i<5;i++){if(p*5<i)continue;const q=i/4;dot(lerp(a0[0],a1[0],q),lerp(a0[1],a1[1],q),11,'#fff6df')}}}
  done();vignette(.22,'#6a2a2a')},
'duong-vong'(s){const t=s.t,dn=s.at('it runs down'),tn=s.at('turns around'),cl=s.at('climbs all'),ed=s.at('In a tall'),R=s.on('In a tall',1.1,.1,inOut),m=s.hit('five meters');
  const u=t<tn?lerp(.02,.40,smooth((t-dn+.5)/(tn-dn+.5))):t<cl?lerp(.40,.66,smooth((t-tn)/(cl-tn))):lerp(.66,1,smooth((t-cl)/(ed-cl+.1)));
  const p=doan(DAY,u),X0=700,Y0=0;bg('#5fc8d0','#a8e0cf','#ffe6b0');
  if(R<1||1){const z=lerp(1.75,.5,R),cx=lerp(X0+p[0]+40,X0+330,R),cy=lerp(p[1]+(u<.4?90:u<.66?0:-90),-930,R);g.save();sun(1560,240,110,{halo:1.8});camera(cx,cy,z,lerp(.05*sin(t*1.6),0,R));
    hills(-60,'#e8804a',{amp:60,seed:12});for(let i=0;i<9;i++)keo(-1500+i*520,30,2.1+.5*(i%2));box(-3000,0,8000,1200,'#c9604a');for(let i=0;i<30;i++)oval(-2200+i*200,60+70*rand(i),80,10,'#ffffff1c');
    for(let i=0;i<5;i++)cloud(-600+i*620,-1500+260*(i%2)-100*i%3,1.6,'#ffe9d0');
    huouCao(X0,0,1,{cat:1,look:[.1,.8],lid:.2,mood:.5});at(X0,0);soiDay(DAY,u,{w:15,k:lerp(1,1.7,R),look:u<.4?[-.3,.9]:u<.66?[.9,.2]:[.3,-.9],mood:u<.95?1:0,vui:u>.98?.9:-.1,open:u<.95?.5:.3});done();
    if(R<.5&&u<.99&&u>.03)for(let i=0;i<9;i++){const v=u-.006*i-.012,q=doan(DAY,max(0,v));g.save();fade(.5-.05*i);const w=30+8*i;line(X0+q[0]-w,q[1]-20,X0+q[0]-w,q[1]+20,'#fff6df',5);line(X0+q[0]+w,q[1]-20,X0+q[0]+w,q[1]+20,'#fff6df',5);g.restore()}
    done();g.restore()}
  if(R>.3&&s.hit('In a tall')>.45){g.save();fade((R-.3)*2);// thước: cả đi lẫn về
    const Y=v=>540+(v+930)*.5,x=1330,k=smooth((s.hit('In a tall')-.4)/.7);line(x,Y(-1836),x,lerp(Y(-1836),Y(-770),k),'#3a1766',12);line(x+70,Y(-770),x+70,lerp(Y(-770),Y(-1700),k),'#3a1766',12);if(k>.95){arrow(x,Y(-1000),x,Y(-770),'#3a1766',12);arrow(x+70,Y(-1500),x+70,Y(-1700),'#3a1766',12);curve(x,Y(-770)+4,x+35,Y(-770)+44,x+70,Y(-770)+4,'#3a1766',12)}for(let i=0;i<9;i++){const yy=lerp(Y(-1836),Y(-770),i/8);if(yy<=lerp(Y(-1836),Y(-770),k))line(x-26,yy,x-6,yy,'#3a1766',7)}
    if(m>-.35)bigNumber(1610,470,'≈ 5 m','',{p:smooth((m+.35)/.4),size:150,c:'#3a1766'});g.restore()}
  vignette(.24,'#6a2a2a')},
'tu-loai-ca'(s){const t=s.t,A=s.on('Then necks',2.6,.1,inOut),B=s.on('Each copy',1.6,.0,inOut),n=clamp(A*.62+B*.38),c=s.hit('got caught'),q3=(a,b,d)=>n<.5?lerp(a,b,smooth(n*2)):lerp(b,d,smooth(n*2-1));
  // nước rút dần thành đồng cỏ
  bg(mix('#4fc0d0','#ffd98a',n*1.4),mix('#2f8fb0','#ffb27a',n*1.4),mix('#1a5a8a','#ff8a6a',n*1.4));if(n<.7){g.save();fade(1-n*1.5);lightShafts({n:6,a:.2});bubbles(14,{a:.5});g.restore()}const day=lerp(1010,900,n);hills(day,mix('#c9b07a','#c9604a',n),{amp:24,seed:3});if(n>.4){g.save();fade((n-.4)*2.5);keo(1700,day+10,1.4);keo(170,day+20,1.1);g.restore()}else for(const x of[120,1780])rong(x,1100,1.4*(1-n*2.4),'#2f7a6a',x);
  camera(lerp(1080,960,n*2),lerp(560,500,n),lerp(lerp(1.22,1,n*2),.93,n)+.02*s.p);
  const K=[[-470,-470,-350],[10,70,60],[-190,-190,-230],[0,-16,-90],[90,80,60],[-6,-20,-110],[230,260,190],[0,-90,-350],[360,400,330],[0,-170,-620]],kp=i=>[720+q3(...K[i*2]),q3(620,640,700)+q3(...K[i*2+1])];const pts=[0,1,2,3,4].map(kp),Q=duong(pts,10),mau=mix(n<.5?'#5fa8c0':'#8fbf6a',n<.5?'#8fbf6a':'#ffc85a',n<.5?n*2:n*2-1),toi=dark(mau,.2);
  const W0=u=>u<.25?lerp(10,q3(96,92,112),smooth(u*4)):u<.55?q3(118,104,118)*lerp(.9,1,sin((u-.25)/.3*PI)):lerp(q3(116,96,104),q3(92,58,48),smooth((u-.55)/.45));
  // chân mọc, vây rút
  const ch=smooth((n-.18)/.4);if(ch>0)for(const[j,xa]of[[-40,1],[110,1],[-90,0],[70,0]]){const b=doan(Q,.25+(j+90)/700*.7),L0=lerp(0,day+34-b[1],ch),dc=26*sin(t*5+j*.04)*(1-clamp((n-.9)*10));line(b[0]+j*.4,b[1],b[0]+j*.5+10+dc,b[1]+L0-10-10*max(0,cos(t*5+j*.04)),xa?dark(mau,.3):toi,lerp(40,44,n));}
  if(n<.5){g.save();fade(1-n*2);const e=pts[0];at(e[0]+20,e[1],.16*sin(t*7));path('M10 0C-40-20-90-110-120-96C-92-30-92 30-120 96C-90 110-40 20 10 0Z','#ff9a6a');done();path(`M${pts[1][0]} ${pts[1][1]-90}L${pts[2][0]-30} ${pts[2][1]-190}L${pts[2][0]+70} ${pts[2][1]-96}Z`,'#ff9a6a');g.restore()}
  dai(Q,W0,mau);dot(pts[0][0],pts[0][1],W0(0)*.98*smooth(n*2),mau);dai(Q.slice(6,34),u=>2+26*sin(PI*u),lite(mau,.4),1.9);if(n>.6){g.save();fade((n-.6)*2.5);for(let i=0;i<12;i++){const p=doan(Q,.24+i*.06);blob(p[0]+(i%2?26:-26),p[1]+(i%3-1)*26,24,HC.dom,{seed:i,sp:0,n:7,amp:.18})}g.restore()}
  const hd=pts[4];at(hd[0],hd[1],q3(0,-.1,.15));path(`M-90-30C-90-110 30-110 80-70C${q3(130,170,190)}-40 ${q3(150,196,220)} 20 ${q3(130,170,190)} 46C70 90-60 84-90 30Z`,mau);curve(q3(150,190,212),14,110,40,70,36,toi,8);eye(24,-34,26,{look:[.5,.2],lid:.12*n,lidc:toi});if(n>.7)for(const d of[-1,1]){line(-30+d*16,-82,-34+d*22,-82-60*(n-.7)*3.3,toi,16);dot(-34+d*22,-86-60*(n-.7)*3.3,13,HC.sam)}done();
  // cửa sổ nhìn xuyên: tim trôi xuống, mạch móc vào dây, kéo dây dài theo
  const tim=[720+q3(180,120,70),q3(620,640,700)+q3(50,24,-60)],nh=1+.08*sin(t*7),nao=[hd[0]-24,hd[1]-20],tq=[hd[0]-q3(70,54,34),hd[1]+q3(66,78,96)];dot(nao[0],nao[1],30,'#ff9ab0');box(tq[0]-20,tq[1]-22,40,44,'#ff9ab0',12);for(let i=0;i<2;i++)line(tq[0]-14,tq[1]-8+i*14,tq[0]+14,tq[1]-8+i*14,'#c9506a',5);
  const mo=[tim[0]+20,tim[1]-64];const dayN=duong(n<.02?[nao,[lerp(nao[0],mo[0],.35)-6,nao[1]+50],[mo[0]+52,mo[1]+34],[tq[0]-34,tq[1]+26],tq]:[nao,[lerp(nao[0],mo[0],.4)-20,lerp(nao[1],mo[1],.45)],[mo[0]-26,mo[1]-26],[mo[0]+4,mo[1]+34],[mo[0]+40,mo[1]-20],[lerp(tq[0],mo[0],.4)+20,lerp(tq[1],mo[1],.45)],tq],9);
  poly(dayN,'#7a4a1a',21,false);poly(dayN,'#ffe04a',12,false);for(let i=0;i<4;i++){const p=doan(dayN,frac(t*.4+i/4));dot(p[0],p[1],9,'#fff')}
  at(tim[0],tim[1],.2,.92*nh);path('M0 70C-64 20-70-36-34-48C-12-52 0-34 2-22C6-38 26-52 46-44C76-28 60 24 0 70Z','#e8304a');done();path(`M${tim[0]-16} ${tim[1]-36}C${tim[0]-20} ${tim[1]-104} ${tim[0]+54} ${tim[1]-108} ${tim[0]+50} ${tim[1]-24}`,'#ff5a6a',22);
  if(c>-.1&&c<1.0){g.save();fade(1-c);ring(mo[0]+6,mo[1]+6,60+130*outCubic(c),'#fff6df',10);g.restore()}
  done();
  // vệt sáng máy photo quét qua mỗi lần có đời mới
  const f=frac(max(0,t-s.at('Then necks'))*.75);if(A>0&&B<1){const x=lerp(-200,2120,f);glow(x,540,420,X.quet,.4);box(x-16,-20,32,1120,'#f4ffd0aa')}
  vignette(.24,'#3a1a3a')},
'khong-ve-lai'(s){const t=s.t,r=s.hit('redraw the page'),B=s.on('And by the way',.8,.3,inOut),y=s.hit('you have');
  if(B<1){// bàn vẽ: định tẩy khúc vòng, nhưng băng giấy không chịu dừng
    bg('#5b2a86','#8a3f86','#d9607a');for(let i=0;i<10;i++)box(i*220-60,0,8,700,'#ffffff0c');box(-200,740,2400,600,'#3a1766');box(-200,740,2400,22,'#8a5ab8');camera(960,540,lerp(1.12,1,s.p*2));const v=t*430,w0=620;
    for(let i=-1;i<6;i++){const k=floor(v/w0),x=2100+(i-3)*w0-(v-k*w0)+w0*.0-600+600*0;at(x,520,.02*sin(i+k),1);box(-250,-330,500,640,'#1a083355',12);box(-262,-344,500,640,X.giay,12);path('M-120 210C-150 100-60 90 0 80C30 0 50-120 70-200C90-250 170-240 190-200L150-170L116-160C110-40 100 70 90 210Z',alpha(X.muc,.16));for(const a of[-100,-50,30,70])box(a,190,22,70,alpha(X.muc,.16));poly(duong([[96,-204],[60,-90],[20,40],[24,110],[60,100],[84,-30],[112,-150]],8),'#e8304a',13,false);dot(96,-204,14,'#e8304a');done()}
    // tay cầm tẩy đuổi theo, hụt
    const ch=frac(t*.7+.2),hx=1120-260*smooth(ch*1.4)+240*smooth((ch-.72)/.28),hy=590-70*abs(sin(ch*PI*2));at(hx,hy,-.5);box(-70,-34,120,68,'#ff8fb0',14);box(-70,-34,46,68,'#7ad0ff',14);done();tay(hx+170,hy+120,PI+.62,1.5,{nam:.75,ao:'#ff7a3c',lat:-1});for(let i=0;i<3;i++){const u=frac(t*1.6+i/3);g.save();fade(1-u);curve(hx+90+60*u,hy-120+i*20,hx+130+60*u,hy-130+i*20,hx+160+60*u,hy-110+i*20,'#fff6df',7);g.restore()}done()}
  if(B>0){g.save();fade(B);// trước gương phòng tắm, ngân nga
    bg('#bfeee0','#9adfd8','#7fc9d0');for(let yy=0;yy<9;yy++)for(let x=0;x<16;x++)box(-60+x*132,yy*132-40,124,124,(x+yy)%2?'#d8f6ea':'#c9f0e4',10);const z=smooth((y+.5)/1.0);camera(lerp(960,960,z),lerp(540,560,z),lerp(1.0,1.25,z));box(470,40,980,860,'#ffb27a',60);box(500,70,920,800,'#8fd0d8',46);
    clip(()=>g.roundRect(500,70,920,800,46),()=>{box(500,70,920,800,vgrad(70,870,'#dff6f6','#a8dce0'));at(960,905,.02*sin(t*2),1);path('M-300 60C-310-170-180-270 0-276C180-270 310-170 300 60Z','#ff7a3c');box(-62,-360,124,120,'#a85f45',30);path('M-62-280Q0-220 62-280L70-262Q0-190-70-262Z','#d9552f');dot(-172,-500,34,'#b9694c');dot(172,-500,34,'#b9694c');path('M-172-520C-180-700 180-700 172-520C172-390 100-330 0-330C-100-330-172-390-172-520Z','#c9785a');path('M-182-520C-210-740 210-740 182-520C150-620 40-650-20-640C-90-640-160-600-182-520Z','#2a1746');eyes(0,-510,24,{gap:4.6,look:[0,.1],lid:0,mood:0,bc:'#2a1746'});oval(-104,-450,30,18,'#ff7a7a55');oval(104,-450,30,18,'#ff7a7a55');mouth(0,-420,56,{smile:.8,open:.25+.4*abs(sin(t*6))});
      if(y>-.35){const k=clamp((y+.35)/1.0);g.save();fade(k);dot(30,-110,26,'#e8304a');path('M-4-120C-10-172 60-176 58-116','#ff5a6a',18);g.restore();soiDay(duong([[40,-352],[30,-290],[2,-200],[0,-138],[20,-108],[40,-140],[34,-220],[12,-300]],8),k,{w:11,k:.8,vui:.9,look:[0,-.4]});at(4,-318,0,k);box(-22,-20,44,40,'#ff9ab0',12);done()}done();poly([[560,870],[760,70],[840,70],[640,870]],'#ffffff44')});
    for(let i=0;i<3;i++){const u=frac(t*.45+i/3);g.save();fade(sin(u*PI));at(1300+110*u+40*i,420-240*u,.2*sin(t*3+i),1.2);dot(0,0,17,'#5b2a86');line(15,0,15,-64,'#5b2a86',7);curve(15,-64,40,-52,40,-32,'#5b2a86',7);done();g.restore()}
    box(360,930,1200,60,'#fff6ea',20);box(420,980,1080,300,'#f3e2d0',30);at(1340,930);box(-40,-110,80,110,'#7ad0ff',14);line(-10,-100,-30,-200,'#ff7a3c',12);line(16,-100,34,-190,'#5fbf9f',12);done();done();g.restore()}
  vignette(.2,'#2a1a4a')},
'diem-mu'(s){const t=s.t,c=s.hit('Close your'),m=s.hit('and move slowly');thuMu(T);
  // chỉ dẫn bằng hình, đặt sát dấu cộng, để nửa phải khung hoàn toàn phẳng
  const k=outBack(clamp((c+.2)/.4));if(k>0){at(330+16*sin(T*1.5),250,.07*sin(T*1.5),k);dot(0,0,104,'#ffb27a');path('M-108-20C-116-130 116-130 108-20C70-72-70-72-108-20Z','#3a1766');const d=smooth((c-.1)/.3);if(d<.5)eye(-40,2,21,{shut:0});else{line(-62,4,-18,4,'#3a1766',10);for(let i=0;i<3;i++)line(-56+i*16,8,-60+i*18,20,'#3a1766',6)}eye(40,2,21,{look:[.5+.1*sin(t),.5],shut:0});mouth(0,52,34,{smile:.6});done()}
  if(m>-.2){const e=smooth((m+.2)/.5),z=.5-.5*cos(max(0,m)*1.15);g.save();fade(e);const y=850,x=110;box(x,y-78,16,156,'#3a1766',8);const h=lerp(330,560,z);dot(h,y,44,'#ffb27a');path(`M${h-6} ${y-46}C${h+66} ${y-54} ${h+66} ${y+30} ${h+20} ${y+40}C${h+30} ${y} ${h+20} ${y-20} ${h-6} ${y-46}Z`,'#3a1766');dot(h-22,y-4,6,'#3a1766');for(let i=0;i<9;i++){const q=x+46+i*24;if(q<h-62)dot(q,y,5,'#c98a4a')}arrow(h-30,y+86,h-110,y+86,'#c98a4a',9);arrow(h+30,y+86,h+110,y+86,'#c98a4a',9);g.restore()}},
'cham-bien-mat'(s){const t=s.t,h=s.hit('That is the hole'),A=smooth((h+.15)/.7),B=s.on('You have carried',.9,.25,inOut),b=s.hit('your brain never');
  if(A<1){thuMu(T);at(330+16*sin(T*1.5),250,.07*sin(T*1.5));dot(0,0,104,'#ffb27a');path('M-108-20C-116-130 116-130 108-20C70-72-70-72-108-20Z','#3a1766');line(-62,4,-18,4,'#3a1766',10);for(let i=0;i<3;i++)line(-56+i*16,8,-60+i*18,20,'#3a1766',6);eye(40,2,21,{look:[.5,.5],shut:0});mouth(0,52,34,{smile:.6});done()}
  if(A>0){g.save();g.beginPath();g.arc(MU.x1+(960-MU.x1)*A,540,max(1,1300*pow(A,1.6)),0,TAU);g.clip();
    // đáy mắt: mọi dây chạy phía trước bức hình rồi chui chung một lỗ
    const z=lerp(lerp(1.35,1,A),1,B);bg('#ff8a5a','#e8503f','#a82f4a');camera(lerp(1080,960,A),540,z+.02*sin(t));dot(960,560,900,rgrad(960,520,60,900,'#ffb27a','#f0603f','#a82f4a'));for(let r=0;r<9;r++)for(let i=0;i<18;i++){const x=-60+i*122+(r%2)*60,y=-20+r*140;if(hypot(x-1180,y-540)<230)continue;const v=.5+.5*sin(t*2+i*1.3+r*2);box(x-24,y-24,48,48,mix('#c9402f','#ffd36b',v*.7),16)}
    const L=[];for(let i=0;i<26;i++){const a=i/26*TAU+.12*sin(i*3),r=1500;L.push(duong([[1180+cos(a)*r,540+sin(a)*r*.8],[1180+cos(a+.12)*620,540+sin(a+.12)*430],[1180+cos(a+.05)*250,540+sin(a+.05)*220],[1180+cos(a)*96,540+sin(a)*92]],8))}L.forEach((q,i)=>{poly(q,'#7a3a1a88',22,false);poly(q,i%3?'#ffe04a':'#ffc93d',13,false);const p=doan(q,frac(t*.5+rand(i)));dot(p[0],p[1],11,'#fff')});
    dot(1180,540,150,'#7a1f3a');dot(1180,540,122,'#1a0818');for(let i=0;i<11;i++){const a=i/11*TAU+.3;poly(duong([[1180+cos(a)*112,540+sin(a)*110],[1180+cos(a+.5)*70,540+sin(a+.5)*66],[1180+cos(a+1.2)*26,540+sin(a+1.2)*24]],6),i%2?'#c9902a':'#a8701f',15,false)}ring(1180,540,150,'#ff9a7a',14);
    // não quét sơn lấp cái lỗ cho phẳng, vừa làm vừa huýt sáo
    if(B>0){const e=outBack(B),q=smooth((b+1.5)/2.0),rx=1180+190*sin(max(0,b+1.5)*3.4),ry=lerp(400,690,q);if(q>0){g.save();g.beginPath();g.arc(1180,540,190,0,TAU);g.clip();box(980,340,420,ry-340,MU.nen);for(let i=0;i<7;i++)box(1000+i*58,ry-10,34,24+30*rand(i),MU.nen,14);g.restore()}
      const nx=lerp(-300,520,e),ny=600+12*sin(t*3);limb(nx+150,ny+20,rx-60,ry+30,360,360,-1,'#d9607f',44);at(rx,ry);box(-120,-36,240,72,'#fff6df',30);box(-120,-36,240,22,'#ffffff',14);line(-60,30,-120,30,'#5b2a86',14);done();at(nx,ny,.04*sin(t*3));for(const[a,c,r]of[[-120,-60,100],[-30,-130,110],[90,-110,104],[150,-10,96],[90,80,96],[-40,90,110],[-140,40,96]])dot(a,c,r,'#ff9ab0');for(const d of[[-130,-90,-60,-150,0,-90],[60,-196,90,-130,150,-160],[-150,30,-90,60,-60,120],[60,60,120,20,170,40]])curve(...d,'#d9607f',14);eyes(20,-30,30,{gap:3,look:[.8,b>.2?-.6:.1],lid:.1,lidc:'#d9607f'});dot(26,58,b>-.6?16:10,'#7a1f3a');for(const d of[-1,1])limb(d*60,150,d*70,300,80,80,d,'#d9607f',34);path('M-120-190C-60-270 100-270 150-180L110-170H-90Z','#5b2a86');done();
      for(let i=0;i<2;i++){const u=frac(t*.6+i/2);g.save();fade(sin(u*PI));at(nx+120+80*u,ny-60-190*u);dot(0,0,15,'#fff6df');line(13,0,13,-52,'#fff6df',6);curve(13,-52,34,-42,34,-26,'#fff6df',6);done();g.restore()}}
    done();vignette(.3,'#4a0f2a');g.restore()}},
'bach-tuoc'(s){const t=s.t,A=s.on('Its wires run',.9,.3,inOut),P=s.on('Nobody planned',.8,.3,inOut),q=s.hit('a different page');
  if(A<1){// con mắt đầy khung
    bg('#c9503f');camera(960,540,lerp(1.18,1.0,smooth(t/2))+.3*A);blob(960,560,1100,'#e8604a',{amp:.03,sp:.2});for(let i=0;i<44;i++){const a=rand(i)*TAU,r=560+520*rand(i+3);blob(960+cos(a)*r*1.3,560+sin(a)*r*.85,26+40*rand(i+7),i%2?'#c9402f':'#ff8a6a',{seed:i,sp:.5+rand(i),amp:.12})}
      oval(960,560,660,420,'#b83a2f');oval(960,560,600,370,'#ffb27a');const bl=bump(t,1.35,1.5,1.55,1.75);clip(()=>g.ellipse(960,560,560,max(4,330*(1-bl)),0,0,TAU),()=>{dot(960,560,600,rgrad(960,560,80,580,'#fff0a0','#ffc93d','#e8803a'));for(let i=0;i<40;i++){const a=i/40*TAU;line(960+cos(a)*240,560+sin(a)*170,960+cos(a)*560,560+sin(a)*340,'#d9702a55',9)}const lx=60*sin(t*1.4);path(`M${560+lx} 500Q${760+lx} 660 ${960+lx} 560T${1360+lx} 500L${1370+lx} 610Q${1160+lx} 730 ${960+lx} 660T${560+lx} 620Z`,'#1b0b3a');oval(740+lx*.5,430,90,46,'#ffffffcc',-.4);dot(1180,690,22,'#ffffffaa')});done()}
  if(A>0){g.save();fade(A);// cắt ngang: bức hình phía trước, dây gọn phía sau, tám tay cầm
    bg('#3a2a8a','#5b3a9a','#c9508a');for(let i=0;i<6;i++)rong(100+i*350,1130,1.5+.4*(i%2),i%2?'#8a3a7a':'#6a3a9a',i);bubbles(16,{a:.4});camera(960,540,lerp(1.1,1,A));
    if(P<1){g.save();fade(1-P);const X1=690;bachTuoc(1390,560,1.35,{look:[-.7,.1],lid:0,tay8:i=>{const y=(i-3.5)*66;return[(X1+190-1390)/1.35,y/1.35-20]}});
      box(X1-360,150,300,780,'#1f1450',30);// tấm hình liền mạch, không lỗ
      box(X1-340,170,260,740,vgrad(170,910,'#7fe0e0','#2f8fb0'),20);at(X1-210,520,0,1.05);path('M-92 0C-50-48 30-44 62 0C30 44-50 48-92 0Z','#ff7a3c');poly([[52,0],[104,-36],[90,0],[104,36]],'#d9552f');eye(-52,-8,13,{look:[-.4,.1]});done();for(let i=0;i<11;i++){const y=196+i*68;box(X1-76,y,74,52,i%2?'#ffcf3a':'#ffdf7a',14)}
      for(let i=0;i<8;i++){const y=560+(i-3.5)*66-27;poly(duong([[X1,196+i*98],[X1+70,lerp(196+i*98,y,.5)],[X1+190,y]],8),'#ffe04a',13,false);const p=frac(t*.6+i*.13);dot(lerp(X1,X1+190,p),lerp(196+i*98,y,smooth(p)),9,'#fff')}g.restore()}
    if(P>0){g.save();fade(P);const e=outBack(clamp((q+.6)/.5));bachTuoc(560,560,1.25,{look:[.5,-.1],lid:0,tay8:i=>i>3?[230+20*(i-4),-120+70*(i-4)]:[-150-60*i,190+30*sin(t*2+i)]});
        // hai tờ giấy khác nhau ngay từ đầu
        at(1010,470,-.07+.03*sin(t*2),1.45);box(-110,-150,220,300,X.giay,6);line(-88,-124,-26,-124,alpha(X.muc,.35),6);at(0,14,0,.5);path('M-120 60C-150-10-190-120-120-210C-60-280 80-280 130-200C190-110 140-10 116 60Z',X.muc);for(let i=0;i<6;i++)poly(duong([[-90+i*36,40],[-120+i*48,110],[-100+i*40+20*(i%2?1:-1),170]],6),X.muc,24,false);for(const d of[-1,1])oval(d*56,-30,26,18,X.giay);done();dot(80,-118,13,X.muc);done();
        folk(2,1640,930,1.7,{look:[-.7,.2],dir:-1,smile:.4,lh:[-40,-20],rh:[96,-96]});at(1420,600,.08+.03*sin(t*2.3),1.25*max(.01,e));box(-110,-150,220,300,X.giay,6);line(-88,-124,-26,-124,alpha(X.muc,.35),6);dot(0,-64,36,X.muc);path('M-46-20H46L40 66H24V130H-24V66H-40Z',X.muc);dot(70,-110,16,X.muc);dot(84,-86,8,X.muc);done();g.restore()}
    done();g.restore()}
  vignette(.25,'#2a0f3a')},
});

// ===== CHƯƠNG 2: HAI PHƯƠNG TIỆN =====
KZ.enter({'xe-mot':{type:'push',dir:'up',len:.55},'doi-66':{type:'iris',len:.6,x:1300,y:330},'xe-hai':{type:'wipe',dir:'left',len:.55},'cung-que':{type:'push',dir:'down',len:.5}});
function thuyen(x,y,s,o={}){at(x,y,.035*sin(T*1.3),s);path('M-230-40H240C220 30 180 66 120 70H-130C-190 60-220 20-230-40Z','#e2513a');path('M-230-40H240L228-8H-222Z',KEM);path('M60 20H226C200 52 160 70 120 70H40Z','#b2362a');box(-150,-150,130,112,'#ffd98f',10);box(-160,-164,150,22,CT,8);box(-132,-128,44,44,'#8fe0f2',6);box(-78,-128,44,44,'#8fe0f2',6);line(-86,-164,-86,-260,MUC,8);poly([[-86,-256],[-20,-234],[-86,-212]],CT);done()}
function thu(x,y,s,rot=0){at(x,y,rot,s);box(-42,-28,84,56,'#fff6e2',6);path('M-42-26L0 8L42-26',CT2,6);path('M-42 26L-12-2M42 26L12-2','#d9b98a',4);dot(0,8,9,CT);done()}
KZ.film({
'xe-mot'(s){const b=s.at('It passes along')-.15;
  if(s.t<b){const u=s.t/b;troi('ngay',{dx:T*8});sun(1660,170,90,{halo:3});vanh({b:'ngay',y:900,spin:T*.016,seed:21,R:2300});const p=s.on('four meters',.9,.2);
    at(0,lerp(40,-50,inOut(u)));iri(1000,540,2.15,.07*sin(T*.5)-.03,{look:[lerp(-.9,-.6,u),lerp(.1,.8,u)],smile:.7,shut:bump(s.t,1.5,1.58,1.6,1.7)});
    const X=1500;if(p>0){const y0=950,y1=lerp(950,110,outCubic(p));box(X-22,y1,44,y0-y1,VG,6);box(X+8,y1,14,y0-y1,'#e0a61e',4);for(let i=0;i<21;i++){const y=y0-i*40;if(y>y1+6)box(X-22,y,i%5?18:32,6,MUC)}line(X-60,y1,X+60,y1,MUC,8)}
    mu(1650+8*sin(T*2),lerp(870,p>0?860:870,p)+10*sin(T*1.7),1.05,{dir:-1,phut:.8,look:[.3,-.8],smile:.8,lh:[-80,-10],rh:p>0?[136,-40]:[110,-90]});done();
    tag(330,250,'IRIDIUM 33',{p:s.on('Iridium',.4),size:62,b:MUC});tag(1690,420,'4 m',{p:clamp(p*2-1),size:60,b:CT,c:MUC,r:.04});vignette(.2)}
  else{const u=s.t-b,h=s.on('satellite phones',.5,.6);bg('#ffe2a8','#ff9d76','#8a5aa6','#3d3f86');stars({n:50,a:.6});sun(420,560,78,{halo:4,c:'#ffe08a'});clouds(5,{y0:180,y1:420,c:'#ffc9b0',a:.7,s:.8});water(600,vgrad(600,1080,'#5a63b0','#1f3f7c'),{amp:9,line:'#ffd3a0'});
    const gx=1290,gy=650+8*sin(T*1.4),k=clamp(u/.7);if(k>0){for(let i=0;i<8;i++){const q=frac(i/8+T*.55);mo(sin(q*PI)*k,()=>{at(lerp(gx+46,1560,q),lerp(gy-160,150,q),.42);ring(0,0,24+46*q,'#e2fbff',9,-PI*.8,-PI*.2);done()})}}
    at(1590,130+8*sin(T),.2,.62);iri(0,0,1,0,{look:[-.6,.9],smile:.9,open:.3*k});done();
    thuyen(1080,gy+80,1.35);folk(1,1230,gy+42,1.05,{look:[.4,-.6],smile:.8,open:talk(T,k),rh:[40,-148],lh:[-60,-30],hold:()=>{box(-12,-46,24,56,MUC,6);box(-8,-40,16,18,'#8ff2ff',3);line(8,-46,16,-86,THEP,6)}});
    water(740,'#24508f',{amp:16,line:'#ffd3a0'});water(880,'#173a70',{amp:22,line:'#8fd4ff',t:T*1.3});for(let i=0;i<3;i++)fish(frac(.1+i*.31+T*.035)*2100-80,950+i*34,.6+.15*i,{c:CT,seed:i});vignette(.2)}},
'doi-66'(s){const b=s.at('like people')-.2;
  if(s.t<b){const u=s.t/b,X=lerp(700,640,u),Y=560,r=lerp(330,400,u),R=r*1.23;troi('dem',{dx:T*12,seed:5});const F=Array.from({length:6},(_,i)=>qd(X,Y,R,1.508,i*PI/6+T*.06,.42));
    const n=s.on('sixty-six',1.1,.7)*66;for(const f of F)vong(f,'#3f7fae88',4,{truoc:0});const pt=[];F.forEach((f,i)=>{for(let j=0;j<11;j++)pt.push([...f(j/11*TAU+T*.12+i*.28),i*11+j])});
    for(const p of pt)if(p[2]<0&&p[3]<n)dot(p[0],p[1],7,'#5e93b6');cau(X,Y,r,{b:'ngay',spin:T*.012+.2});for(const f of F)vong(f,'#9fe6ff',5);
    for(const p of pt)if(p[2]>=0&&p[3]<n){glow(p[0],p[1],34,CT3,.6);at(p[0],p[1],.4);box(-26,-6,52,12,'#3b86e0',2);box(-7,-13,14,26,KEM,3);done()}
    // cuộc gọi nhảy từ hạt sang hạt
    if(n>60){const q=max(0,T*2.6),k=floor(q),e=smooth(frac(q)*1.6),A=F[1](((k%5)-1)/11*TAU+T*.12+.28),B=F[1](((k%5))/11*TAU+T*.12+.28);const hx=lerp(A[0],B[0],e),hy=lerp(A[1],B[1],e);line(A[0],A[1],hx,hy,VG,9);glow(hx,hy,80,VG,.9);dot(hx,hy,17,'#fff8d8')}
    for(let i=0;i<4;i++)mv(i,1500+i*110+20*sin(T*.4+i),160+260*(i%3),.25,T*.3+i);
    bigNumber(1500,500,String(round(n)),'',{p:s.on('sixty-six',.4,.8),size:300,c:KEM});at(1500,740,0,1);iri(0,0,.55,PI/2+.05*sin(T),{mat:0});done();vignette(.3)}
  else{const u=s.t-b;bg('#8fe0ef','#3ba6d8','#2371b4');clouds(4,{y0:60,y1:260,a:.5,s:.7});vanh({b:'ngoc',y:800,spin:-T*.03,seed:7,R:2100});
    const px=i=>-60+i*480-u*36,py=i=>560-i*52+14*sin(T*1.6+i*1.3),S=i=>1.1+.09*i,q=u/.75,k=floor(max(0,q)),e=inOut(clamp(frac(max(0,q))*1.35-.1));
    const hand=(i,d)=>[px(i)+d*170*S(i),py(i)+60*S(i)];const bx=(k%5)-0,A=[lerp(px(bx),px(bx+1),.5),0];
    const from=[px(bx)+30,py(bx)+90],to=[px(bx+1)+30,py(bx+1)+90],h=[lerp(from[0],to[0],e),lerp(from[1],to[1],e)-90*sin(e*PI)];
    for(let i=0;i<5;i++){const near=v=>hypot(v[0]-px(i),v[1]-py(i))<330*S(i);const T1=near(h)?[(h[0]-px(i))/S(i),(h[1]-py(i))/S(i)-26]:null,d=T1&&T1[0]<0?-1:1;
      iri(px(i),py(i),S(i),0,{tay:1,canh:.55,look:[clamp((h[0]-px(i))/260,-1,1),.5],smile:.8,open:T1?.4:0,lh:T1&&d<0?T1:[-120,90+8*sin(T*2+i)],rh:T1&&d>0?T1:[120,90+8*sin(T*2.3+i)]})}
    glow(h[0],h[1]+30,190,'#fff2a0',.8);at(h[0],h[1],.12*sin(T*7),1.25);curve(-42,0,0,-54,42,0,THEP2,8);path('M-46 0H46L34 78H-34Z',CT);path('M14 0H46L34 78H10Z',CT2);oval(0,0,46,13,'#fff6c8');for(let i=0;i<3;i++)ring(0,-8,22+i*22+10*sin(T*6),alpha('#fffbe0',.8-.22*i),6,-PI*.8,-PI*.2);done();vignette(.15)}},
'xe-hai'(s){const a=s.at('launched')-.1,b=s.at('to carry')-.1;
  if(s.t<a){const u=s.t/a;bg('#ffdcc8','#f59aa6','#8a6bb8','#4a4f96');for(let i=0;i<9;i++)peaks(1010+i,'#7a6cae',{n:5,h:260,seed:3,snow:0,sh:'#6a5c9e'});for(let i=0;i<16;i++)tree(i*130-20,1120+20*rand(i),.9+.5*rand(i+2),{kind:'pine',c:i%2?'#3f7a8a':'#2f6478',tr:'#3a2c50',seed:i});
    // hai nửa vỏ che khép dần quanh Cosmos trên đỉnh tên lửa
    const kh=inOut((s.t-.2)/(a*.9)),o=lerp(330,150,kh);box(640,900,640,300,'#e9ecef',10);box(960,900,320,300,'#c3ccd6');box(640,930,640,34,CT);for(let i=0;i<6;i++)box(120,300+i*150,430,18,'#5a5488');line(150,140,150,1100,'#46427a',22);line(520,140,520,1100,'#46427a',22);for(let i=0;i<6;i++)line(150,300+i*150,520,450+i*150,'#5a5488',9);box(520,640,170,26,'#46427a');
    at(960,760);path(`M${-o-250} 160V-260C${-o-250}-520 ${-o-90}-660 ${-o} -690V160Z`,'#f7f3ea');path(`M${-o-250} 160V-260C${-o-250}-520 ${-o-90}-660 ${-o} -690V-640C${-o-70}-600 ${-o-200}-500 ${-o-200}-260V160Z`,'#d2dae2');path(`M${o+250} 160V-260C${o+250}-520 ${o+90}-660 ${o} -690V160Z`,'#d9dfe6');path(`M${o+250} 160V-260C${o+250}-520 ${o+90}-660 ${o} -690V-640C${o+70}-600 ${o+200}-500 ${o+200}-260V160Z`,'#aab8c6');done();
    kos(960,660,1.5,.02*sin(T*2),{chet:0,shut:bump(s.t,1.2,1.28,1.32,1.4),lid:0,look:[.4*sin(T*1.1),-.3],smile:.8,can:.28});
    mu(1560,860+8*sin(T*2),.95,{dir:-1,look:[.5,-.4],chan:'dung',rh:[140,-90],lh:[-90,-10]});box(1400,950,420,30,'#46427a');for(let i=0;i<4;i++)line(1430+i*120,980,1430+i*120,1100,'#46427a',14);
    for(let i=0;i<60;i++)dot(frac(rand(i)+.03*sin(T+i))*1960-20,frac(rand(i+7)+T*(.05+.05*rand(i)))*1140-30,3+5*rand(i+3),'#ffffff');
    tag(400,190,'COSMOS 2251',{p:s.on('Cosmos',.4),size:62,b:MUC});tag(1500,430,'900 kg',{p:s.on('Nine hundred',.4),size:60,b:CT,c:MUC,r:.04});vignette(.15)}
  else if(s.t<b){const u=s.t-a,y=lerp(760,-240,inCubic((u+.55)/(b-a+.6))),[sx,sy]=shake(12);bg('#ffe6c4','#ff9d8a','#a466a8','#4a4590');sun(300,760,90,{halo:3.5});peaks(960,'#9a6fae',{n:6,h:220,seed:8,snow:'#ffd9d0'});at(sx*.4,sy*.4);
      smoke(1060,1010,{n:14,h:260,w:120,c:'#ffe9dc',lean:-260,sp:.5});for(let i=0;i<20;i++)dot(1060+(rand(i)-.5)*(260+260*u)*2,980-60*rand(i+3),70+60*rand(i+7),i%3?'#fff1e6':'#f2b7a8');
      poly([[1020,y+300],[1100,y+300],[1150,1000],[970,1000]],vgrad(y+300,1000,'#fff3c0','#ffb36a',alpha('#ffb36a',.2)));
      at(1060,y,.0,1.25);at(0,235,PI,1.5,1.7);flame(0,0,1);done();box(-44,-120,88,340,'#eef0f2',8);box(8,-120,36,340,'#bcc6d2',6);box(-44,-40,88,30,CT);box(-44,150,88,36,'#5d6b7c');path('M-54-120C-58-210-26-270 0-292C26-270 58-210 54-120Z','#f7f3ea');path('M0-292C26-270 58-210 54-120H16C26-200 18-250 0-292Z','#c6d0da');for(const d of[-1,1])path(`M${d*44} 150L${d*84} 226H${d*44}Z`,CT2);done();done();
      for(let i=0;i<13;i++)tree(i*165-30,1160+30*rand(i+5),.75+.5*rand(i),{kind:'pine',c:i%2?'#27586e':'#1f4a60',tr:'#2a2140',seed:i,sway:.05});for(let i=0;i<13;i++){const x=i*165-30,z=.75+.5*rand(i);mo(.9,()=>{for(let j=0;j<4;j++)poly([[x-44*z,1160+30*rand(i+5)-(120+j*62)*z],[x,1160+30*rand(i+5)-(230+j*62)*z],[x+44*z,1160+30*rand(i+5)-(120+j*62)*z],[x+10*z,1160+30*rand(i+5)-(140+j*62)*z]],'#fff4f2')})}
      tag(330,230,'1993',{p:s.on('nineteen',.4,.3),size:84,b:MUC});vignette(.15)}
  else{const u=s.t-b;troi('ngoc',{dx:T*20});vanh({b:'ngoc',y:800,spin:T*.02,seed:17});kos(960,480+14*sin(T*1.5),1.45,.08*sin(T*.8),{chet:0,shut:0,look:[sin(T*3),.1],smile:.9,open:.35,tay:1,lh:[-200,20+40*sin(T*5)],rh:[200,20-40*sin(T*5)]});
    for(let i=0;i<7;i++){const q=frac(i/7+T*.24);if(q<.5){const e=q*2;thu(lerp(-120,720,e),lerp(820-i*70,520,e)-140*sin(e*PI),1.25,.3*sin(T*3+i))}else{const e=q*2-1;thu(lerp(1220,2060,e),lerp(520,180+i*90,e)-160*sin(e*PI),1.25,.4*sin(T*3+i))}}vignette(.2)}},
'tat-may'(s){const k=s.on('stopped working',1.6,.1),b=s.at('Nobody came')-.2,z=s.t<b?0:clamp((s.t-b)/(s.d-b)),sc=2.5*pow(.1,inOut(z)*.92+z*.08),ph=s.t*.16+max(0,s.t-s.at('stopped working'))*.45;
  const day=.5+.5*cos(ph*TAU),C=['#5f86a8','#36557c','#1b2c4d'].map((c,i)=>mix(['#33476b','#22345a','#111c38'][i],c,day));troi('dem',{c:C,dx:T*30});
  vanh({b:'dem',y:lerp(980,640,inOut(z)),spin:T*.02+ph*.12,seed:11,R:lerp(2600,1500,inOut(z)),den:1});
  const sa=-PI*.95+frac(ph+.3)*PI*1.1;sun(960+cos(sa)*1100,760+sin(sa)*620,74,{halo:3});
  for(let i=0;i<5;i++)mv(i,frac(rand(i+4)+T*.025)*2200-140,140+rand(i+9)*560,.22+.12*rand(i),T*.3+i);
  kos(lerp(900,1010,z),lerp(560,420,inOut(z)),sc,lerp(0,-.5,z)+.03*sin(T),{chet:k,shut:clamp(k*1.3),lid:k*.6,look:[0,lerp(-.1,.8,k)],smile:lerp(.6,.05,k),can:z>.1?1:.5,den:1-k,ngay:clamp(k*2-1)*(z<.6?1:0)});
  if(k<1&&s.t<b)for(let i=0;i<2;i++){const q=clamp(s.t*.5-i*.35+.4);thu(lerp(2050,1480+i*170,outCubic(q)),lerp(60,330+i*250,outCubic(q))+16*sin(T*2+i),1.5,.2*sin(T*2+i)+(1-q)*2)}else for(let i=0;i<2;i++)mo(1-z*2,()=>thu(1480+i*170+(s.t-b)*120,330+i*250,1.5,(s.t-b)*.8+i));
  vignette(.35)},
'xe-chet'(s){const b=s.at('In orbit')-.2,w=inOut((s.t-b)/.5);
  if(w<1){const g1=clamp(s.t/(b*.9));bg('#fff2c4','#9be3e8','#49b3de');sun(1560,190,80,{halo:2.4});clouds(6,{y0:120,y1:330,s:.9});hills(660,'#7cc98f',{seed:4,amp:50});hills(740,'#55b374',{seed:9,amp:40});for(let i=0;i<4;i++)tree(140+i*110,760+14*i,.7+.1*i,{seed:i,c:'#2fa06a'});tree(1700,800,1.15,{c:'#ffa94d',seed:7});box(-20,830,1960,300,'#3f9f60');
    xeHoi(960,900,2,{gi:1,c:'#35a9a4'});at(960,900,0,2);// mèo ngủ trên nóc
    const bh=3*sin(T*2);path(`M-58-190C-60-${232+bh} 30-${236+bh} 44-196Q30-186-50-188Z`,'#ff9f45');path('M-58-192Q-96-196-90-222','#ff9f45',11);dot(38,-206-bh*.4,23,'#ff9f45');poly([[22,-222],[26,-244],[40,-228]],'#ff9f45');poly([[42,-228],[56,-242],[58,-218]],'#ff9f45');curve(26,-204,32,-199,38,-204,MUC,3);curve(44,-204,50,-199,56,-204,MUC,3);for(let i=0;i<3;i++)line(-40+i*18,-222-bh,-36+i*18,-206,'#d9762a',5);
    for(let i=0;i<9;i++){const h=(50+90*rand(i+2))*g1,x=-190+i*46;curve(x,0,x+20*sin(i),-h*.6,x+14*sin(i*2+T*.8),-h,'#2f8a50',8);if(g1>.4){const r=9*clamp(g1*2-.8);for(let j=0;j<5;j++)dot(x+14*sin(i*2+T*.8)+cos(j*1.257)*r,-h+sin(j*1.257)*r,r*.72,i%3?'#ffffff':'#ff7aa2');dot(x+14*sin(i*2+T*.8),-h,r*.6,VG)}}done();
    grass(1080,'#2f8a50',{n:70,h:200,w:20});for(let i=0;i<4;i++){const x=300+i*430+90*sin(T*.6+i),y=560+60*sin(T*1.1+i*2);for(const d of[-1,1])oval(x+d*13,y,14*abs(sin(T*9+i)),18,i%2?CT:'#ffffff',d*.4)}}
  if(w>0){g.save();g.beginPath();poly2([[W*(1-w*1.3)+80,-9],[W+9,-9],[W+9,H+9],[W*(1-w*1.3)-140,H+9]]);g.clip();const u=s.t-b;troi('dem',{dx:-T*320,c:['#1f5f86','#17406b','#0b1b38']});vanh({b:'dem',y:600,spin:-T*.16,seed:23,den:1,n:20,R:1900});lao(0,{n:44,a:.5,sp:3.2,len:640});
    const [sx,sy]=shake(5);at(1080+sx-60*sin(T*.7),500+sy,PI/2+.05*sin(T*1.3),1.75);nho(0,-60,-PI/2,-10,CT,1);kos(0,0,1,0,{ngay:1,den:0});done();for(let i=0;i<4;i++){const q=frac(rand(i)+T*1.3);mv(i,lerp(2300,-400,q),180+i*230,1.1+.6*rand(i),T*4+i)}
    tag(420,900,'27,000 km/h',{p:s.on('twenty-seven',.4)*s.off('with the lights off',.25,.45),size:80,b:KEM,c:MUC});
    const e=s.on('with the lights off',.35,.2),v=max(0,s.t-s.at('with the lights off')+.2);if(e>0){save();g.beginPath();g.rect(0,H*(1-e),W,H*e);g.clip();bg('#0f2a4c','#0a1a35','#060e20');stars({n:160,dx:T*60});vanh({b:'dem',y:820,spin:T*.1,seed:2,den:1,R:1700});const z=.7*pow(4.4,clamp(v/1.7));at(960+[...shake(8)][0],lerp(420,600,clamp(v/1.7)),.16+.05*sin(T*2),z);kos(0,0,1,0,{den:0,can:.6});clip(()=>{g.roundRect(-134,-196,268,330,16)},()=>{save();fade(.62);g.fillStyle='#081427';g.fillRect(-200,-260,400,460);done()});path('M-132-132V130','#5fc7e8',5);path('M-96-128Q0-198 96-128','#5fc7e8',5);done();done()}
    g.restore()}vignette(.2)},
'cung-que'(s){const k=s.on('both rode',.6,.3),v=T*1.1,z=inOut((s.t-s.at('And they had more')+.4)/1.3);bg('#ffd9a0','#f7a07a','#b0609a','#4b4a9a');sun(960,1000,150,{halo:3});stars({n:60,a:.5,dy:T*300});for(let i=0;i<9;i++){const z=.5+.9*rand(i+2),q=frac(rand(i)+v*.34*z);mo(.55,()=>cloud(rand(i*3+1)*2200-140,-200+q*1500,z*1.5,'#ffe3cd'))}
  camera(960,lerp(800,300,z),lerp(.6,1.42,z));const [sx,sy]=shake(5,s.t);[[600,0],[1320,1]].forEach(([x,j])=>{const y=560+20*sin(T*1.6+j*2)+(j?sy:sx)*.6;at(x,y,(j?-1:1)*.03+.008*sin(T*3+j),1.32);
    poly([[-60,560],[60,560],[110,1400],[-110,1400]],alpha('#fff3c0',.7));at(0,470,PI,1.9,2.2);flame(0,0,1,{seed:j});done();
    box(-118,-150,236,620,'#f3f1ea',14);box(20,-150,98,620,'#c4cdd8',14);box(-118,250,236,56,j?'#3f7f8c':CT);box(20,250,98,56,j?'#2b5f6c':CT2);for(let i=0;i<4;i++)box(-118,330+i*36,236,10,'#9aa8b8');for(const d of[-1,1])path(`M${d*118} 330L${d*196} 480H${d*118}Z`,j?'#3f7f8c':CT2);
    path('M-140-150C-150-330-70-470 0-520C70-470 150-330 140-150Z','#fbf8f0');path('M0-520C70-470 150-330 140-150H44C70-300 50-430 0-520Z','#ccd5de');box(-150,-160,300,26,THEP2,8);
    dot(0,-250,104,THEP2);dot(0,-250,92,'#ffe9b8');clip(()=>g.arc(0,-250,92,0,TAU),()=>{j?kos(6,-236,.62,0,{chet:0,shut:0,look:[-.9,.1],smile:.8,open:.3*k,tay:1,lh:[-150,-30-60*k+26*sin(T*7)*k],rh:[170,90]}):iri(0,-176,.72,0,{look:[.9,.1],smile:.8,open:.3*k,canh:0,tay:1,rh:[74,-170-26*sin(T*7)*k],lh:[-90,60]});save();fade(.28);poly([[-70,-360],[-20,-360],[-90,-140],[-140,-140]],'#ffffff');done()});ring(0,-250,98,'#8595a8',10);for(let i=0;i<10;i++)dot(cos(i*.628)*98,-250+sin(i*.628)*98,5,KEM);done()});
  for(let i=0;i<5;i++){const q=frac(rand(i+20)+v*.95);cloud([-260,960,2150,-420,2280][i]+90*(rand(i)-.5),-700+q*2900,2.6,'#fff3e6')}done();
  tag(330,300,'USA',{p:s.on('American',.35)*(1-z),size:64,b:CT,c:MUC});tag(1590,300,'RUSSIA',{p:s.on('Russian',.35)*(1-z),size:64,b:'#2b5f6c',r:.03});vignette(.15)}
});

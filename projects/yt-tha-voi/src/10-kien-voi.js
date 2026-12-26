// THÍ NGHIỆM 1: KIẾN TO BẰNG VOI
const tayDom=(x,y,s,X,Y,fly=1)=>{const b=8*sin(T*2.6)*fly,r=.04*sin(T*1.7)*fly,dx=X-x,dy=Y-y-b;return[(dx*cos(r)+dy*sin(r))/s,(-dx*sin(r)+dy*cos(r))/s]};
function duong(x,y,a,o={}){khoi(x,y,a,{c:'#ffffff',l:'#ffeef0',r:'#ffc9d8',grid:'#f08fb277',...o})}          // viên đường: vật dẫn xuyên phim
function banBep(dx){                                 // mặt bàn bếp nhìn sát đất, trôi theo bước kiến
  bg('#ffe9a3','#ffc24a','#ff9b3d');glow(1500,140,620,'#fff7c9',.9);
  const wx=(x,z,L)=>((x-dx*z)%L+L)%L-L*.18;
  for(let i=0;i<9;i++){const x=wx(i*330,.12,2970);box(x,-40,300,300,i%2?'#ffd873':'#ffdf8a',10);box(x,280,300,300,i%2?'#ffe08e':'#ffd367',10)}
  for(let i=0;i<4;i++){const x=wx(i*1150+260,.3,4600);if(i%2){khoiTo(rr2(x-190,60,380,700,60),'#18b3a0',34);g.save();g.beginPath();g.ellipse(x+240,400,120,170,0,-1.4,1.4);pen('#0f8c80',54);g.restore();for(let q=0;q<3;q++)oval(x-60+q*60,300+q*60,22,50,'#ffe27a',.5);for(let q=0;q<3;q++){const k=frac(T*.25+q/3);g.save();fade(.5*sin(k*PI));curve(x-80+q*80,40,x-120+q*80+30*sin(T+q),-40-k*60,x-70+q*80,-120-k*80,'#fff',16);g.restore()}}
    else{khoiTo(`M${x-240} 400H${x+240}Q${x+230} 760 ${x+90} 790H${x-90}Q${x-230} 760 ${x-240} 400Z`,HONG,30);for(let q=0;q<5;q++)duong(x-150+q*76,416+(q%2)*16,84,{hat:0});box(x-262,392,524,34,'#ff86ac',17)}}
  box(-200,730,2400,500,'#d9603b');box(-200,730,2400,16,'#ffb36b');
  for(let i=0;i<14;i++){const x=wx(i*230,1,3220);for(let j=0;j<4;j++)if((i+j)%2){const y0=746+j*j*24+j*20,y1=746+(j+1)*(j+1)*24+(j+1)*20,c=x-960;poly([[960+c*(1+(y0-900)*.0014),y0],[960+(c+230)*(1+(y0-900)*.0014),y0],[960+(c+230)*(1+(y1-900)*.0014),y1],[960+c*(1+(y1-900)*.0014),y1]],'#f0835099')}}
}
function bui(x,y,t,o={}){const {r=200,c='#ffe3b8',dur=1.1,seed=5,n=12}=o;if(t<0||t>dur)return;const k=t/dur;g.save();for(let i=0;i<n;i++){const d=i%2?1:-1,q=outCubic(k)*(.35+.75*rand(seed+i)),R0=r*(.1+.13*rand(seed+i*3))*(1-k*.75);dot(x+d*r*q,y-R0*.6-r*.42*q*rand(seed+i*7)-20*k,R0,i%3?c:lite(c,.4))}g.restore()}
function vunBanh(dx,y,z,n,sd,sz){for(let i=0;i<n;i++){const L=2600,x=((rand(sd+i)*L-dx*z)%L+L)%L-300,r=sz*(.5+rand(sd+i*3));softShadow(x,y+r*.7,r*1.2,r*.25,.3);khoiTo(el2(x,y,r,r*.72,rand(i)),i%3?'#ffd58a':'#ffb765',r*.25);dot(x-r*.3,y-r*.2,r*.12,'#d98a3e');dot(x+r*.25,y+r*.1,r*.1,'#d98a3e')}}
function tao(x,y,s,o={}){at(x,y,o.rot||0,s*(1+(o.sq||0)*.5),s*(1-(o.sq||0)));softShadow(0,0,80,12,.4);khoiTo('M0-128C40-160 110-140 104-70C98-10 50 8 0-4C-50 8-98-10-104-70C-110-140-40-160 0-128Z','#ff3f5e',14);curve(0,-126,4,-160,20,-172,'#6b3322',10);path('M14-150C40-190 80-180 92-166C70-140 40-134 14-150Z','#34c77b');oval(-52,-100,22,12,'#ffffff99',-.6);eyes(0,-74,13,{gap:3,look:o.look||[.3,-.3],mood:o.mood||0});mouth(0,-42,28,{open:o.open||0});done()}
function mayTuong(k=1,c='#ffffff'){                    // viền bong bóng tưởng tượng quanh khung
  g.save();const o=(1-k)*520;for(let i=0;i<13;i++){const x=i*165-30,w=10*sin(T*1.3+i);dot(x,-60-o+w,150,c);dot(x,1150+o-w,150,c)}for(let i=0;i<8;i++){const y=i*165-20,w=10*sin(T*1.1+i*2);dot(-70-o+w,y,142,c);dot(1990+o-w,y,142,c)}g.restore()}
function pho(o={}){bg('#ff7f8e','#ffb45e','#ffe48a');sun(1480,330,120,{halo:1.8});city(800,{c:'#c9417f',win:'#ffe28a',h:420,seed:4,n:14,lit:.35});city(850,{c:'#8a2f86',win:'#ffd35c',h:300,seed:9,n:18,lit:.4});box(-100,840,2200,400,'#4a1f6e');box(-100,840,2200,16,'#7d3f9c');for(let i=0;i<12;i++)box(-60+i*180,960,100,14,'#ffd86b',5)}
function giay(x,y,w,h,r,fn,c=KEM){at(x,y,r);box(-w/2+8,-h/2+12,w,h,'#1d114744',8);box(-w/2,-h/2,w,h,c,8);if(fn)fn();done()}
function dauHoi(x,y,s,k,r=.1,c=HONG){if(k<=0)return;const q=outBack(k);at(x,y,r,s*lerp(2.2,1,min(1,k*1.3)));fade(k*3);khoiTo(rr2(-88,-96,176,192,20),c,12);text(0,6,'?',150,{w:900});at(0,-96,-.06);box(-46,-16,92,32,'#ffffffaa',3);done();done()}

KZ.enter({'cau-hoi':{type:'iris',x:700,y:420,len:.7},may:{type:'wipe',dir:'up',len:.6},'du-doan':{type:'zoom',x:300,y:760,len:.7},'hinh-nom':{type:'push',dir:'left',len:.55},'chan-kien':{type:'zoom',x:1080,y:760,len:.7},'can-nang':{type:'wipe',dir:'left',len:.55},'dau-hoi':{type:'push',dir:'up',len:.6}});
KZ.film({
'kien-khieng'(s){const w=1.15,k=bump(s.t,s.at('Không thở dốc')-.2,s.at('Không thở dốc')+.35,s.at('Không thở dốc')+.7,s.at('Không thở dốc')+1.2),v=68*1.72*2*w,dx=s.t*v,c=lerp(1.13,1,smooth(s.t/2.2)),nghieng=.03*sin(s.t*w*TAU*2)-.26*k+.13*bump(s.t,s.at('Không thở dốc')+.7,s.at('Không thở dốc')+1,s.at('Không thở dốc')+1.1,s.at('Không thở dốc')+1.6);
  camera(lerp(900,960,s.p),lerp(600,540,smooth(s.t/2)),c);banBep(dx);vunBanh(dx,800,1,7,3,34);
  kien(850,900,1.72,{walk:w,mood:.5*k,look:[.5,-.5*k],smile:.7,open:.35*s.on('than vãn',.3),hd:-.05-.12*k,load(){at(150,-226,nghieng);duong(0,10,132,{});done()}});
  if(s.hit('than vãn')>-.2)for(let i=0;i<3;i++){const q=frac((s.t+i*.4)*.8);g.save();fade(sin(q*PI));at(1290+i*40+q*90,560-q*130,.2*sin(s.t*5+i),1.2);dot(0,0,15,'#fff');line(13,0,13,-52,'#fff',7);curve(13,-52,34,-46,36,-26,'#fff',7);done();g.restore()}
  vunBanh(dx,1040,1.7,6,11,86);done();vignette(.16,'#8a2a1a')},

'cau-hoi'(s){const a=s.on('to bằng con voi',.9),x1=s.hit('xe tải'),x2=s.hit('căn nhà'),n1=x1>0?elastic(x1/.8):0,n2=x2>0?elastic(x2/.8):0,sq=.05*(x1>0?exp(-x1*5)*cos(x1*18):0)+.07*(x2>0?exp(-x2*5)*cos(x2*18):0);
  const sh=x2>0&&x2<.5?shake(16*(1-x2*2)):[0,0];camera(960+sh[0],lerp(620,540,s.on('xe tải',.8))+sh[1],lerp(1.16,1,s.on('xe tải',.8)));pho();clouds(4,{c:'#fff0d8',y0:150,y1:360,s:.8});
  const K=lerp(.5,1.5,outBack(a)),ax=760,ay=985,ge=s.on('khiêng được',.35)*(1-s.on('xe tải',.2,.5));for(let i=0;i<5;i++)folk(i,1330+i*108,1010,.42,{pose:'stand',look:[-.7,-.8],open:.5+.3*sin(s.t*4+i),lh:[-58,-160+6*sin(s.t*6+i)],rh:[58,-160+6*sin(s.t*7+i)]});
  at(ax,ay,0,1+sq,1-sq);kien(0,0,K,{look:[.5,-.1],mood:0,smile:.95,open:.3*s.on('xe tải'),walk:0,bob:.6,hd:-.1*ge,arms:ge>.02?[[lerp(150,0,ge),lerp(0,-306+16*sin(s.t*9),ge)],[lerp(176,222,ge),lerp(-16,-290-16*sin(s.t*9),ge)]]:undefined});if(ge>0)rays(0,-180,{r:900,a:.14*ge,c:'#fff7c9'});done();
  if(x1>-.35){const y=lerp(-420,ay-222*K,x1<0?inCubic((x1+.35)/.35)*.999:1);xeTai(ax+72,y+8,.98,{rot:-.03*(1-n1),shadow:0,eyeL:[-.2,.8],mood:.6,bl:.5+.5*sin(s.t*9)})}
  if(x2>-.35){const y=lerp(-700,ay-222*K-222,x2<0?inCubic((x2+.35)/.35):1);nhaOng(ax+0,y+4,.6,{rot:.05*(1-n2)+.02*sin(s.t*4),shadow:0})}
  burst(ax,ay-360,x1,{r:380});burst(ax,ay-600,x2,{r:420,c:['#fff','#ffd23f','#ff86ac']});bui(ax-200,ay,x1,{r:160,c:'#ffd9b0'});bui(ax+240,ay,x2,{r:200,c:'#ffd9b0'});done();mayTuong(smooth(s.t/.6),'#fff7e4');
  dot(110,930,62,'#fff7e4')},

may(s){const den=s.on('phòng thí nghiệm',.35,.05),l=s.hit('Lên là to'),x=s.hit('xuống là nhỏ'),g0=s.on('giữ nguyên',.5),up=s.on('Lên là to',.45),dn=s.on('xuống là nhỏ',.45),can=lerp(lerp(0,1,outBack(up)),-1,outBack(dn))*(1-g0),k=lerp(lerp(1,2.75,l>0?elastic((l-.2)/1):0),.42,x>0?elastic((x-.2)/1):0),kk=lerp(k,1.5,g0);
  const z=lerp(1.32,1,s.on('cỗ máy',1));camera(lerp(1090,960,s.on('cỗ máy',1)),lerp(500,540,s.on('cỗ máy',1)),z);phong('vang');denTreo(250,120,1,HONG);denTreo(1190,70,.8,NGOC);
  const mx=1120,my=880,ms=.86,beam=max(bump(l,0,.15,.7,1.1),bump(x,0,.15,.7,1.1));may(mx,my,ms,{part:'back',can,beam,hy:lerp(-560,-640,up*(1-dn)),shut:den<.6?1:undefined,look:[-.1,.5]});
  tao(mx,my-2,kk*1.05,{sq:.05*sin(s.t*14)*beam,open:l>0&&x<0?.7:0,mood:l>0?.7:0});may(mx,my,ms,{part:'front',can,beam,hy:lerp(-560,-640,up*(1-dn)),shut:den<.6?1:undefined,look:[-.1,.6],open:.6*beam});
  const nam=can<.12,h=canXY(mx,my,ms,min(can,0)),dx0=lerp(330,h[0]-138,smooth(s.t/1)),dy0=h[1]-54;const th=tayDom(dx0,dy0,1.25,h[0],h[1]);dom(dx0,dy0,1.25,{rh:nam?th:[74,-40+10*sin(s.t*14)],lh:[-90,20+20*sin(s.t*4)],look:[.8,-.1+can*-.4],smile:1,open:.4*beam,glow:lerp(1,.6,den)});
  if(g0>0)for(const d of[-1,1])arrow(mx+d*150,my-120,mx+d*(215+10*sin(s.t*5)),my-120,'#fff',11,g0);
  tienCanh('vang');done();dim(.78*(1-den),'#1a0b3d');if(den<1)glow(lerp(360,560,s.t),620,420,'#ffe04a',.4*(1-den))},

'du-doan'(s){const v=s.on('Kiến voi sẽ',2.1,.1,x=>clamp(x)),st=s.hit('hợp lý'),cx=lerp(-215,215,v);bg('#ff8a4d','#e2566a','#a8326f');for(let i=0;i<9;i++)box(-100,i*140-30,2200,66,alpha('#ffb35c',.22));
  at(1650,150,.3);duong(0,90,170);done();oval(230,930,190,60,'#7a205544');khoiTo(el2(220,900,170,60),'#fff',12);khoiTo(rr2(110,650,220,240,40),NGOC,18);g.beginPath();g.ellipse(340,770,62,72,0,-1.4,1.4);pen('#0f8c80',26);oval(220,664,104,24,'#5a2a1c');for(let i=0;i<2;i++){const q=frac(s.t*.3+i/2);g.save();fade(.5*sin(q*PI));curve(190+i*60,630,160+i*60+20*sin(s.t+i),570-q*40,200+i*60,510-q*60,'#fff',12);g.restore()}
  const c=lerp(1.03,1.14,smooth(s.p));camera(960,545,c,-.012);
  soTay(960,540,1.28,{rot:.015,trai(){text(0,-236,'THÍ NGHIỆM 1',42,{c:HONGD,w:900});at(0,70,0,.92);kien(10,130,.78,{nom:0,look:[.7,-.2]});done();line(-150,232,150,232,MUC,5);line(-150,220,-150,244,MUC,5);line(150,220,150,244,MUC,5)},
   phai(){text(0,-236,'DỰ ĐOÁN',42,{c:NGOCD,w:900});g.save();g.beginPath();g.rect(-250,-300,250+cx+14,620);g.clip();kien(-26,150,.66,{smile:1,look:[.4,-.4],load(){xeTai(100,-226,.92,{shadow:0,rot:-.05,eyeL:[0,.7]})}});g.restore()}});
  const bx=960+(266+cx)*1.28,by=620+95*sin(s.t*11)*(v<1?1:0);if(st<-.1)butChi(v>0?lerp(1000,bx,min(1,v*8)):1250+20*sin(s.t*2),v>0?by:760,1.35,1);
  if(st>-.18){const q=clamp((st+.18)/.18),sc=lerp(2.2,1,q);at(1310,866,-.1,sc);fade(q);box(-190,-52,380,104,NGOC,14);box(-180,-42,360,84,KEM,10);text(0,3,'HỢP LÝ!',58,{c:NGOCD,w:900});done();shock(1310,866,st,{r:300,c:'#fff',w:20})}done();
  leafy(1900,1130,1.1,-.7,{a:'#7a1d5c',b:'#c03a78'})},

'gat-can'(s){const a=s.hit('Gạt lên'),up=s.on('Gạt lên',.4,.1),b=s.hit('Dài gấp'),st=[0,.5,1,1.55].reduce((n,o,i)=>n+(b>o?elastic((b-o)/.6):0),0)/4,fin=s.on('năm mét',.5,.35),k=lerp(.1,1.5,st*.86+fin*.14),beam=bump(b,-.1,.1,2.4,3);
  const mx=960,my=862,ms=.84,zz=smooth((s.t-.1)/1.6),sh=beam?shake(5*beam):[0,0];camera(lerp(700,960,zz)+sh[0],lerp(680,540,zz)+sh[1],lerp(1.55,1,zz));phong('vang');denTreo(1300,40,.8,HONG);
  const o={can:outBack(up),beam,hy:lerp(-540,-870,st),hx:lerp(0,30,st),look:[0,.7],open:.7*beam,mood:.6*st};may(mx,my,ms,{...o,part:'back'});
  xeTai(1960,960,1.25,{eyeL:[-.9,-.1],bl:.4+.4*sin(s.t*8)});kien(mx+lerp(-10,60,st),my-4,k,{nom:1,mood:.7*beam,look:[.4,-.6],open:.5*beam,smile:.7,bob:.4});may(mx,my,ms,{...o,part:'front'});
  if(fin>0)ruler(mx-350,my+118,820,'5 mét',{p:fin,size:54,up:false});ti(1480,1000,.52,{look:[-.8,-.8],open:.8*st,mood:.8*st,hair:st,lh:[-74,-205],rh:[74,-205]});
  for(let i=0;i<4;i++)shock(mx,my-160,b-[0,.5,1,1.55][i],{r:560,c:'#fff7c2',w:22,dur:.55});done();tienCanh('vang')},

'xep-lep'(s){const a=s.hit('xẹp xuống'),b=s.hit('bánh xèo'),me=s.hit('chính mình'),rung=bump(s.t,.1,.4,s.at('xẹp xuống'),s.at('xẹp xuống')+.2),f0=.34*seg(a,-.1,.35,outBack)+.3*seg(a,.45,.8,outBack),f1=b>-.12?lerp(f0,1.08,inCubic((b+.12)/.14)):f0,nay=b>.02?.16*exp(-b*4)*abs(cos(b*9)):0,co=.2*bump(me,-.5,-.1,.35,.5),f=min(1.05,f1-nay-co);
  const sh=b>0?shake(26*exp(-b*5)):shake(3*rung),z=lerp(1,1.08,s.on('Nó còn không',.9));camera(lerp(960,940,s.on('Nó còn không',.9))+sh[0],lerp(540,640,s.on('Nó còn không',.9))+sh[1],z);phong('vang',{y:800});denTreo(330,130+(b>0?0:0),1,NGOC);
  xeTai(1570,880,.86,{eyeL:[-.9,b>0?.5:-.5],mood:.8,bl:s.hit('xe tải')>0?.5+.5*Math.sign(sin(s.t*14)):0});
  const X=690+(rung*6*sin(s.t*50));kien(X,980,1.68,{nom:1,flat:max(0,f),dizzy:b>.15&&me<-.6,look:me>-.6?[.6,-.5]:[.5,.6],mood:.9,smile:b>0?-.3:-.1,open:b>0?.15:.55,bob:.3});
  if(b>0){shock(X-40,960,b,{r:900,c:'#fff3c2',w:36});bui(X-380,970,b,{r:230,c:'#ffe3ad'});bui(X+400,970,b,{r:230,c:'#ffe3ad',seed:9})}
  for(let i=0;i<8;i++){const q=frac(s.t*1.5+i/8);if(a>.1){g.save();fade((1-q)*.8*bump(s.t,s.at('xẹp xuống'),s.at('xẹp xuống')+.3,s.at('bánh xèo')+1.4,s.at('bánh xèo')+2.4));dot(X-480-q*230,730+f*150-q*90+30*sin(i*3),14+q*34,'#fff6da');g.restore()}}
 
  if(b>.3&&me<0)for(let i=0;i<4;i++){const q=s.t*2.4+i*TAU/4;spark(X+250+130*cos(q),710+36*sin(q),24,'#fff')}done()},

'hinh-nom'(s){const nhip=s.t*1.9,ep=.5-.5*cos(nhip*TAU),len=s.on('bơm hơi',1.6,.8,x=>clamp(x)),f=max(0,1-len*1.05+.06*sin(nhip*TAU)*(1-len)),r=s.hit('Thứ duy nhất');bg('#ffb7a0','#ff8fa3');phong('hong',{y:800});denTreo(1500,110,1,VANG);
  const z=lerp(1.12,1,smooth(s.t/2.5));camera(960,lerp(600,540,smooth(s.t/2.5)),z);const kx=1130,ky=950;kien(kx,ky,1.6,{nom:1,flat:f,mood:f>.4?.7:0,look:[-.6,f>.4?.2:-.1],smile:f>.4?0:.9,dizzy:0,dir:1,c:'#ea4438'});
  // bơm tay của Đom, vòi nối vào van ở bụng kiến
  const px=330,py=930,hy=py-330+ep*120,vx=kx-1.6*(262+45*f),vy=ky-1.6*lerp(160,85,f);g.beginPath();g.moveTo(px+36,py-30);g.bezierCurveTo(px+190,py+70,vx-160,vy+130,vx-10,vy);pen('#5b2a86',20);g.beginPath();g.moveTo(px+36,py-30);g.bezierCurveTo(px+190,py+70,vx-160,vy+130,vx-10,vy);pen('#8f5bd0',8);
  for(let i=0;i<3;i++){const q=frac(nhip+i/3);if(len>0&&len<1)dot(quad([px+36,py-30],[px+230,py+110],[vx-10,vy],q)[0],quad([px+36,py-30],[px+230,py+110],[vx-10,vy],q)[1],15,'#ffe27a')}
  box(px-90,py-6,180,22,MUC,10);line(px,py-200,px,hy,'#dfe7f5',15);khoiTo(rr2(px-40,py-230,80,226,18),VANG,12);box(px-40,py-150,80,20,HONG);box(px-86,hy-14,172,28,HONGD,14);
  const D=[px,hy-168];dom(D[0],D[1],1.35,{fly:0,lh:tayDom(...D,1.35,px-66,hy-10,0),rh:tayDom(...D,1.35,px+66,hy-10,0),look:[.8,.2],smile:1,open:len>=1?.6:.15+.2*ep,mood:r>0?.6:0});
  if(r>-.4){const q=clamp((r+.4)/1.4),x=lerp(1500,1560,q)+90*sin(q*7)*(1-q),y=lerp(-160,905,q);giay(x,y-30,430,320,.5*sin(q*8)*(1-q)-.1,()=>{at(-10,112,0,.56);kien(-30,0,.9,{load(){xeTai(90,-226,.9,{shadow:0,rot:-.04})}});done();line(-160,-120,160,124,HONG,16);line(160,-120,-160,124,HONG,16);if(r>1.2){at(0,0,.5,outBack((r-1.2)/.35));box(-96,-28,192,56,'#ffc99a',28);box(-30,-24,60,48,'#ffe3c7',6);for(let i=0;i<6;i++)dot(-14+(i%3)*14,-9+floor(i/3)*18,3.5,'#d98f5e');done()}})}
  done();tienCanh('hong')},

'chan-kien'(s){const cxx=n=>lerp(1130,900,n);const cut=s.hit('bề dày'),n=s.on('Dày gấp',1.5,.1,inOut),tr=s.hit('khỏe gấp'),R=lerp(84,392,n),E=.66,p0=s.on('một cái chân',.6);bg('#4a1160','#a01f74','#ff5f6d');
  // giảng đường: đèn mổ trên trần, khán giả ngồi bậc thang xem mổ xẻ cái chân
  for(let i=0;i<13;i++)box(-60+i*170,-20,14,560,'#ffffff10');for(let i=0;i<4;i++){const x=240+i*480;g.save();fade(.16);poly([[x-60,120],[x+60,120],[x+260,1080],[x-260,1080]],'#fff2a8');g.restore();line(x,-20,x,70,'#3a0d50',12);khoiTo(`M${x-86} 130Q${x-70} 60 ${x} 56Q${x+70} 60 ${x+86} 130Z`,i%2?NGOC:VANG,10);oval(x,130,86,14,'#fffbe0')}
  for(let r=0;r<2;r++){const Y=880+r*170;for(let i=0;i<9;i++){const x=-20+i*240+r*120,jump=cut>0&&cut<1?abs(sin(cut*PI*2+i))*24:0;folk(i+r*2,x,Y+100-jump,1.0+.12*r,{look:[(cxx(n)-x)/900,-.9],open:cut>-.2?.7:.15,mood:cut>-.2&&cut<.6?.5:.1,smile:.7,lh:cut>-.1&&cut<1.6?[-60,-190]:undefined,rh:cut>-.1&&cut<1.6?[60,-190]:undefined})}box(-100,Y+10,2200,26,r?'#c02c7c':'#a8246f',8);box(-100,Y+34,2200,160,r?'#7a1868':'#6a1460')}box(-100,560,2200,620,'#3a0d5073');motes(26,{c:['#ffd23f','#ff9db0'],r:8});
  const cx=lerp(1130,900,n),cy=lerp(470,560,n),than=(X,Y,r,x0)=>{khoiTo(rr2(x0,Y-r,X-x0,2*r,r*.3),'#ea4438',r*.26);g.save();fade(.35);for(let i=0;i<14;i++)box(X-150-i*170,Y-r,30,2*r,'#8c1d3f');box(x0,Y-r*.72,X-x0-r*.3,r*.16,'#ffb39a',r*.08);g.restore();for(let i=0;i<18;i++){const q=X-60-i*94-20*rand(i),d=i%2?1:-1;curve(q,Y+d*r*.97,q-14,Y+d*(r+26),q-40+8*sin(s.t*3+i),Y+d*(r+54),'#8c1d3f',10)}};
  const tach=cut>0?outCubic(cut/.55):0;if(cut<.9){g.save();g.translate(tach*1100,tach*tach*420);g.rotate(tach*.4);khoiTo(rr2(cx+10,cy-R,1100,2*R,R*.3),'#ea4438',R*.26);g.restore()}than(cx,cy,R,-700);
  if(cut>-.05){const ex=R*E*clamp(tach*1.4);oval(cx,cy,ex+1,R,'#8c1d3f');oval(cx,cy,ex*.9+1,R*.92,'#ffc2a6');clip(()=>g.ellipse(cx,cy,ex*.88+1,R*.9,0,0,TAU),()=>{const c=lerp(58,66,n);for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){const X=(i+(j%2?.5:0))*c*E,Y=j*c*.88,dd=hypot(X/E,Y)/R,q=clamp((n*1.5-dd)*5+(abs(i)+abs(j)<2?1:0)),pu=1+.07*sin(s.t*7-dd*6);if(q>0){oval(cx+X,cy+Y,28*E*q*pu,28*q*pu,'#c81e55');oval(cx+X-2,cy+Y-3,23*E*q*pu,23*q*pu,'#ff5a7f');for(let m=0;m<5;m++){const a=m*TAU/5+i;dot(cx+X+cos(a)*11*E*q,cy+Y+sin(a)*11*q,5*q,'#ffb3c4')}}}})}
  if(cut>-.35&&cut<.35){const q=(cut+.35)/.7,yy=lerp(-60,1140,inOut(q));g.save();fade(sin(q*PI));line(cx+8,-60,cx+8,yy,'#fffbd0',20);line(cx+8,-60,cx+8,yy,'#ffffff',8);glow(cx+8,yy,220,'#fff2a0',1);g.restore();burst(cx,cy,cut,{r:340})}
  const lk=1-seg(cut,-1.1,-.6);if(lk>0){const x=lerp(1900,560,smooth((s.t-.1)/2.6)),y=470+30*sin(s.t*2);g.save();fade(lk*2);clip(()=>g.arc(x,y,284,0,TAU),()=>{box(x-300,y-300,600,600,'#ff9d7a');for(let i=0;i<6;i++)dot(x-200+i*90,y-210+60*(i%2),50,'#ffb58f');than(x+500,470,196,x-700);for(let i=0;i<9;i++)curve(x-260+i*66,470-190,x-280+i*66,470-240,x-250+i*66+10*sin(s.t*4+i),470-280,'#8c1d3f',14)});ring(x,y,300,'#ffd23f',36);ring(x,y,306,'#fff3b0',9);line(x+215,y+215,x+440,y+440,'#5b2a86',58);line(x+215,y+215,x+440,y+440,'#8f5bd0',20);curve(x-210,y-110,x-160,y-215,x-50,y-244,'#ffffffcc',14);g.restore()}
  const be=outBack(cut/.5);if(cut>0){const Y=lerp(560,0,be);dot(1610,720+Y,330,'#ffd98a');dot(1610,720+Y,290,'#fff0c4');khoiTo(rr2(1300,880+Y,760,300,40),'#3a0d50',10);kien(1600,884+Y,.86,{look:[-.8,-.4],smile:1,open:tr>0?.6:.1,arms:tr>0?[[0,-306+14*sin(s.t*9)],[222,-290-14*sin(s.t*9)]]:undefined});}
  tag(1590,300,'mặt cắt\n× 1 triệu',{p:s.on('mặt cắt',.5),size:80,b:'#ffd23f',c:MUC});if(tr>0){burst(1600,560,tr,{r:380});shock(cx,cy,tr,{r:760,c:'#ffd9a0'})}vignette(.22)},

'can-nang'(s){const b=s.hit('bước lên cân'),t5=s.hit('năm tấn'),h=s.hit('Gấp một tỉ'),lun=b>0?26*(1-exp(-b*4)*cos(b*13)):0,l2=t5>0?70*outBack(clamp(t5/.35)):0;const sh=t5>0?shake(20*exp(-t5*4)):[0,0];camera(960+sh[0],540+sh[1],lerp(1.08,1,s.p));phong('hong',{y:830});denTreo(300,60,.9,NGOC);denTreo(1720,150,.8,VANG);
  const cx=960,cy=862+l2,py=cy-250+lun;if(t5>0)for(let i=0;i<9;i++){const a=PI+i/8*PI,q=outCubic(t5/.4);g.beginPath();g.moveTo(cx+cos(a)*300,950-sin(a)*0);g.lineTo(cx+cos(a)*(300+150*q),950+30*rand(i)*q);g.lineTo(cx+cos(a)*(300+300*q),950-20+70*rand(i+4)*q);pen('#4c1257',10*(1-i%3*.2))}
  softShadow(cx,cy+30,520,40,.4);khoiTo(rr2(cx-440,cy-190,880,220,50),NGOC,20);khoiTo(rr2(cx-90,py-6,180,90,10),dark(NGOC,.4),8);khoiTo(rr2(cx-500,py-26,1000,52,26),VANG,10);
  // mặt đồng hồ cân
  const dx=cx,dy=cy-78;khoiTo(el2(dx,dy,176,176),'#fff',12,{sh:'#e3d2ee'});ring(dx,dy,176,MUC,14);for(let i=0;i<20;i++){const a=i/20*TAU;line(dx+cos(a)*154,dy+sin(a)*154,dx+cos(a)*(i%5?140:126),dy+sin(a)*(i%5?140:126),MUC,i%5?5:9)}
  const an=-PI/2+(b>0?.4*(1-exp(-b*3))+.12*sin(b*16)*exp(-b*2):0)+(t5>-.9?inOut((t5+.9)/1.1)*TAU*3.35:0)+(t5>.2?.05*sin(s.t*40):0);line(dx-cos(an)*34,dy-sin(an)*34,dx+cos(an)*132,dy+sin(an)*132,HONG,14);dot(dx,dy,20,HONGD);
  const kx=lerp(cx-1500,cx-20,seg(b,-1.4,0,outCubic)),ky=lerp(cy+10,py-24,seg(b,-.5,-.05));kien(kx,ky,1.24,{nom:1,walk:b<0?1.5:0,look:t5>0?[-.1,.9]:[.6,0],mood:t5>-.4?.9:0,smile:t5>0?-.2:.8,open:t5>0?.4:0,flat:t5>0?.16+.05*sin(s.t*30)*exp(-t5):0});
  if(t5>0){bui(cx-480,960,t5,{r:180,c:'#ffd2c2'});bui(cx+480,960,t5,{r:180,c:'#ffd2c2',seed:8});for(let i=0;i<3;i++){const q=clamp(t5/1.1);at(cx+(i-1)*330,cy-150-sin(q*PI)*300*(.6+.3*i),t5*6+i);g.beginPath();for(let j=0;j<30;j++)g.lineTo(-36+j*2.4,14*sin(j*1.25));pen('#e8edf8',7);done()}}
  const p1=s.on('Từ năm',.4)-s.on('Gấp một tỉ',.3);if(p1>0){at(300,430,0,outBack(p1));dot(0,0,136,'#ffffffee');kien(8,40,.36,{});done();tag(300,600,'5 mg',{p:p1,size:62,b:MUC})}
  tag(1600,430,'5 tấn',{p:s.on('năm tấn',.35),size:104,b:HONG});tag(300,480,'× 1 tỉ',{p:s.on('Gấp một tỉ',.4),size:92,b:MUC,c:'#ffd23f'});done();tienCanh('hong')},

'chia-ganh'(s){const a=s.hit('Khỏe gấp triệu'),b=s.hit('nặng gấp tỉ'),m=s.on('Tính ra',.8),sm=s.hit('Sụm'),q=b>-.1?clamp((b+.1)/.22):0,an=lerp(-.13+.02*sin(s.t*3),.27,inCubic(q))+(b>.12?-.05*exp(-(b-.12)*4)*cos((b-.12)*14):0);
  bg('#0c7f86','#12b39f','#9be8a8');rays(960,700,{c:'#fff',a:.1,n:18});hills(860,'#0b6b78',{amp:40,seed:3});box(-100,880,2200,300,'#0a5563');for(let i=0;i<9;i++)oval(120+i*230,960+20*(i%2),90,14,'#0d6b77');
  const sh=b>.1?shake(20*exp(-(b-.1)*5)):sm>0?shake(18*exp(-sm*5)):[0,0];camera(960+sh[0],540+sh[1],lerp(1,1.06,m),0);if(m>0)g.translate(0,lerp(0,40,m));
  const px=960,py=700;duong(px,900,206,{n:3});at(px,py-4,an);khoiTo(rr2(-690,-24,1380,42,20),VANG,9);
  // phải: quả tạ có mặt kiến
  const roi=b>-.1?lerp(-900,0,inCubic(q)):-1200;at(520,-26+roi,-an);khoiTo(el2(0,-190,200,190),'#ea4438',30);for(let i=0;i<3;i++)curve(-150+i*20,-90+i*30,0,-40+i*28,150-i*20,-90+i*30,'#8c1d3f66',14);oval(-80,-290,50,24,'#ffffff66',-.5);eyes(0,-220,30,{gap:2.6,mood:-.2,look:[-.7,.1]});mouth(0,-160,60,{smile:.6});done();
  // trái: bó chân gồng
  if(b<.12){at(-530,-24,-an);for(let i=0;i<5;i++)chanGong(-90+i*45,0,i);done()}done();
  if(b>=.12){const u=b-.12;at(px-520+u*-70,py-60-u*980+u*u*520,u*3.4);for(let i=0;i<5;i++)chanGong(-90+i*45,70,i);done()}
  if(b>.1){shock(1490,900,b-.1,{r:520,c:'#eafff2'});bui(1500,890,b-.1,{r:230,c:'#d6ffe6'})}done();
  if(m<.5){tag(730,150,'sức chân\n× 1 triệu',{p:s.on('Khỏe gấp triệu',.4)*(1-m*2),size:58,b:NGOCD});tag(1480,150,'cân nặng × 1 tỉ',{p:s.on('nặng gấp tỉ',.35)*(1-m*2),size:58,b:HONG})}
  if(m>0){const k=smooth(m);at(960,lerp(1500,0,k));g.save();g.translate(-960,0);g.beginPath();g.rect(-700,-200,3400,1700);g.clip();pho();for(let i=0;i<4;i++)folk(i,[210,330,1590,1710][i],925,.5,{look:[i<2?.6:-.6,-.4],open:.5,mood:.5,lh:[-46,-190],rh:[46,-190]});g.restore();
    const f=sm>-.05?min(1,inCubic((sm+.05)/.2)):.1+.05*sin(s.t*24),y0=910;const H=lerp(640,150,f);softShadow(20,y0+4,260,26,.4);const kn=()=>{const d=hypot(50,H-10),a=atan2(H-10,50),b=a-Math.acos(clamp(d/660,0,1));return[-10+cos(b)*330,y0-H+sin(b)*330]},K=kn();limb(-10,y0-H,40,y0-10,330,330,-1,'#8c1d3f',132);limb(-10,y0-H,40,y0-10,330,330,-1,'#ea4438',104);path('M-60 868H130Q190 874 186 914H-90Z','#8c1d3f');dot(K[0],K[1],84,'#8c1d3f');dot(K[0]-3,K[1]-4,72,'#f2604a');eyes(K[0]-4,K[1]-12,21,{gap:2.6,mood:.9,look:[-.3,-.9],shut:f>.8?.75:0});mouth(K[0],K[1]+30,40,{smile:-.4,open:.5*f+.15});for(let i=0;i<3;i++){const q=frac(s.t*1.1+i/3);g.save();fade(1-q);dot(K[0]+90+60*q,K[1]-40+i*30+90*q*q,11,'#8fe9ff');g.restore()}
    at(-10,y0-H-20,.02*sin(s.t*20)*(1-f));for(let j=0;j<3;j++)for(let i=0;i<7-j*2;i++){const X=(i-(6-j*2)/2)*138,Y=-j*92;kien(X-10,Y,.29,{mood:.6,look:[0,.7],bob:.3,shadow:0,t:s.t+i})}done();
    if(sm>0){shock(0,y0,sm,{r:800,c:'#fff'});bui(-300,y0,sm,{r:220,c:'#fff0c2'});bui(300,y0,sm,{r:220,c:'#fff0c2',seed:4})}tag(-700,560,'mỗi chân gánh\n× 1.000',{p:s.on('một nghìn lần',.4),size:58,b:HONG});done()}},

'dau-hoi'(s){const q=s.hit('dấu hỏi'),l=s.on('Vậy thu nhỏ',.8,.3,inOut),d=s.on('thu nhỏ',.7,.1);bg('#14606e','#0f8f8c','#5fd6b4');for(let i=0;i<8;i++)box(-100,i*150,2200,70,'#ffffff0c');at(210,860,-.2);duong(0,60,190);done();khoiTo(el2(1770,220,150,150),'#ffd23f',18);dot(1770,220,108,'#7a3b1c');curve(1690,190,1760,150,1830,190,'#a8643a',10);
  const z=lerp(1.2,1.06,smooth(s.t/2));camera(lerp(820,960,l),540,z,.01);
  soTay(960,540,1.28,{rot:-.02,lat:l,trai(){if(l<.5||l>=1||1){if(l<1){if(l<.5)text(0,-236,'KẾT QUẢ 1',42,{c:HONGD,w:900});at(0,170,0,.86);kien(4,0,.8,{nom:1,flat:1,dizzy:1,bob:0});done()}else{at(0,150,0,.9);kien(-26,0,.7,{bob:0,load(){xeTai(100,-226,.92,{shadow:0,rot:-.05})}});line(-190,-330,190,10,HONG,18);line(190,-330,-190,10,HONG,18);done()}}},
   phai(){if(l>0){if(l>.5)text(0,-236,'THÍ NGHIỆM 2',42,{c:NGOCD,w:900});const k=lerp(1.02,.24,d);voi(-14,216,.68*k,{look:[-.4,-.4],mood:.6*d,nom:0,bob:0});g.setLineDash([16,14]);g.beginPath();g.roundRect(-226,-110,440,330,20);pen(alpha(NGOCD,.55),5);g.setLineDash([]);if(d>0)for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])arrow(a*196,b*150+56,a*(196-90*d),b*(150-66*d)+56,HONG,10,d)}},
   trangLat(){}});
  if(l<.5&&q>-.15)dauHoi(960-300,600-90,1.15,(q+.15)/.35,-.12);done();if(q>0)shock(660,520,q,{r:360,c:'#fff',w:18});butChi(lerp(1500,1720,l),lerp(960,1010,l)+8*sin(s.t*2),1.5,.6)}
});
function chanGong(x,y,i){at(x,y,.03*sin(T*9+i));khoiTo('M-20 0C-30-60-46-120-20-170C-6-196 24-190 30-160C44-110 24-60 20 0Z','#ea4438',9);dot(4,-196,30,'#ffd23f');oval(-8,-128,7,24,'#ffffff55',.1);box(-26,-14,54,16,'#8c1d3f',6);done()}

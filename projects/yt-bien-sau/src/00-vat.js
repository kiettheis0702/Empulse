// ================= YT-BIEN-SAU: nhân vật và vật riêng =================
const XANH='#6dff9e';                                    // đốm các-bon, đi suốt phim
// tô khối theo path SVG rồi vẽ phần trong bị cắt theo khối
const khoi=(d,c,trong)=>{path(d,c);if(trong){g.save();g.clip(P(d));trong();g.restore()}};
const nhip=(t,f,p=0)=>.5+.5*sin(t*f*TAU+p);
const rung=(k,t=T)=>[k*sin(t*53),k*cos(t*47+1)];
// vật nhỏ vẽ sẵn thành tranh, dán lại nhiều lần cho nhẹ
function dan(key,size,x,y,s,r,a,draw){if(a<=0)return;const c=layer(key,size,size,()=>{g.translate(size/2,size/2);const t0=T;T=1;draw();T=t0});g.save();fade(a);g.translate(x,y);if(r)g.rotate(r);g.scale(s,s);g.drawImage(c,-size/2,-size/2);g.restore()}
// rải n vật trôi dọc (dy<0 là trôi lên) có thị sai; ve(i,x,y,z,xoay)
function rai(n,seed,dy,ve,o={}){const {m=260,t=T,z0=.4,dx=0}=o;for(let i=0;i<n;i++){const z=z0+(1-z0)*rand(seed+i*2.7),x=-m+frac(rand(seed+i*1.31)+t*dx*z/W)*(W+2*m)+18*sin(t*.6+i),y=-m+frac(rand(seed+i*3.7+4)+t*dy*z/(H+2*m))*(H+2*m);ve(i,x,y,z,rand(seed+i*9)*TAU+t*(rand(i+seed)-.5)*.6)}}

// ---------- ĐỐM XANH (các-bon) ----------
function dom0(x,y,r,o={}){const {a=1,t=T}=o;if(a<=0||r<=0)return;const p=1+.12*sin(t*4);glow(x,y,r*4.2*p,XANH,.55*a);g.save();fade(a);dot(x,y,r*p,'#23c777');dot(x,y,r*.78*p,XANH);dot(x-r*.25,y-r*.28,r*.3,'#f2fff0');g.restore()}

// ---------- VỤN ----------
const TAM={vui:{smile:.9},binh:{smile:.35},lo:{mood:1,smile:-.5,big:1.12},so:{mood:1,open:.75,smile:-.3,big:1.28},ngu:{shut:1,smile:.5},luom:{mood:-1,smile:-.35,lid:.42},khoai:{lid:.3,smile:1},choang:{choang:1,open:.3},haha:{open:.7,smile:1},chan:{lid:.62,smile:-.1}};
function vun(x,y,s=1,o={}){
  const {form='bong',tam='binh',look=[.3,.1],r=0,t=T,core=1,keo=0,bep=0,manh=1,mat=1}=o,q=TAM[tam]||TAM.binh,C=['#fff4d8','#ffd9ae','#f79d84','#c9607a'];
  at(x,y,r+.05*sin(t*1.7),s*(1+bep*.35),s*(1-bep*.35));
  if(form!=='vien'){                                      // sợi nhầy bay ngược phía sau khi rơi
    for(let i=0;i<6;i++){const a=-PI/2+(i-2.5)*.42,L=(66+44*rand(i+3))*(1+keo*1.5);const x0=cos(a)*74,y0=sin(a)*70,w=sin(t*2.1+i*1.4)*18;curve(x0,y0,x0+cos(a)*L*.5+w,y0-L*.5,x0+cos(a)*L*.55-w*.6,y0-L,'#ffe9f3aa',5-.4*i);dot(x0+cos(a)*L*.55-w*.6,y0-L,5+5*rand(i),i%2?'#ff9fb8':'#fff4d8')}
    if(manh){at(-86,-58,-.6+.05*sin(t*1.3));path('M0 0L-16-104',C[0],7);path('M-16-104L-44-128M-16-104L8-132M-8-52L-40-66',C[0],4);done();   // que gai
      at(70,-74,.45+.06*sin(t*1.1));dot(0,0,52,'#1aa6b8');dot(0,0,45,'#7ff0e2');for(let i=0;i<14;i++)line(cos(i*TAU/14)*18,sin(i*TAU/14)*18,cos(i*TAU/14)*40,sin(i*TAU/14)*40,'#22a9b9',4);dot(0,0,15,'#f8ffcf');done()}      // mảnh tảo tròn
  }
  const ve=()=>{
    if(form==='vien'){const d='M-72-104C-20-134 48-130 78-88C104-46 106 50 78 98C46 138-36 138-74 100C-106 50-108-60-72-104Z';
      khoi(d,C[1],()=>{oval(44,40,92,132,C[2]);oval(-16,-12,86,128,C[1]);oval(-26,-26,62,96,C[0]);for(let i=-2;i<3;i++)curve(-110,i*52-6,0,i*52+34,110,i*52-14,'#f79d8477',7);
        dot(52,-66,17,'#7ff0e2');dot(-58,70,13,'#b98bff');box(28,72,40,16,'#ff8f5a',8)});
      path(d,'#ffffff66',5);for(const k of[-1,1]){at(0,k*112,0,1,k);path('M-22 4Q-30 26-46 34M0 8Q0 30 6 42M22 4Q34 22 48 26','#ffe9f3cc',5);done()}}
    else{for(let i=0;i<10;i++){const a=i/10*TAU+.2,k=78+7*sin(t*1.9+i*2.1);dot(cos(a)*k+5,sin(a)*k*.93+8,40+7*rand(i+2),C[3])}
      for(let i=0;i<10;i++){const a=i/10*TAU+.2,k=78+7*sin(t*1.9+i*2.1),R=40+7*rand(i+2);dot(cos(a)*k,sin(a)*k*.93,R,C[2]);dot(cos(a)*k-4,sin(a)*k*.93-5,R*.88,a>.2&&a<2.4?C[1]:C[0])}
      dot(0,2,90,C[1]);dot(-5,-5,84,C[0]);
      for(let i=0;i<9;i++){const a=rand(i+8)*TAU,k=66+30*rand(i+40);dot(cos(a)*k,sin(a)*k*.92,4+6*rand(i+5),['#ffb39a','#b98bff','#5fd9cf','#ffcf5a'][i%4])}
      if(manh){at(-78,44,.5);khoi('M-34 6C-30-34 26-38 36-4C24 6 6 12-4 26C-16 20-26 14-34 6Z','#ff8a4c',()=>{oval(10,14,40,16,'#d9543f')});path('M-24-6Q-2-22 24-10','#ffd2a0',5);done();                                  // mảnh vỏ giáp xác
        at(84,46,.3);poly([[-16,-10],[4,-20],[20,-4],[10,16],[-12,14]],'#8a5bd6');poly([[-16,-10],[4,-20],[8,-2],[-6,4]],'#c3a0ff');done()}}                                                                       // hạt bụi
    if(core>0){glow(0,58,58,XANH,.8*core);dom0(0,58,11*core,{t})}
    if(mat){const R=23*(q.big||1);
      if(q.choang)for(const d of[-1,1]){at(d*32,-14,t*5*d);dot(0,0,R,'#fff');g.beginPath();for(let a=0;a<13;a+=.4)g.lineTo(cos(a)*a*1.6,sin(a)*a*1.6);pen('#3a1645',5);done()}
      else eyes(0,-14,R,{gap:2.75,look,mood:q.mood||0,shut:q.shut??blink(t,3),lid:q.lid||0,lidc:C[1],bc:'#7a2f50',iris:'#3a1645'});
      oval(-58,14,13,8,'#ff7d8a88');oval(58,14,13,8,'#ff7d8a88');mouth(0,20,30,{smile:q.smile??.5,open:q.open||0,c:'#7a2f50'})}};
  if(form==='nua'){const CAN=[[142,-86,84],[118,34,72],[134,132,82]];g.save();for(const[a,b,R]of CAN){g.beginPath();g.rect(-260,-320,520,640);g.moveTo(a+R,b);g.arc(a,b,R,0,TAU,true);g.clip('evenodd')}g.beginPath();g.rect(-260,-320,392,640);g.clip();ve();g.restore();
    ring(142,-86,84,C[2],11,2.4,3.3);ring(118,34,72,C[2],11,2.75,3.6);ring(134,132,82,C[2],11,3.15,3.72)}
  else ve();
  done()}

// ---------- SINH VẬT PHÙ DU ----------
const TC=[['#ffd84d','#e28a1f','#fff6b8'],['#8df06a','#2a9d5c','#efffc0'],['#5ff0e0','#1590a8','#e8fff8'],['#ff9d6b','#d3476a','#ffe3c2'],['#c69bff','#6b3fc4','#f0e3ff']];
// tảo tròn: hộp kính 2 lớp. o.mo 0..1 mở nắp, o.mat mặt, o.xanh đốm xanh
function taoTron(x,y,s,o={}){const {c=0,mo=0,mat,r=0,t=T,xanh=0,nut=0,mau}=o,[a,b,l]=mau||TC[c%5];at(x,y,r,s);
  dot(5,9,128,alpha(dark(b,.35),.55));dot(0,0,128,alpha(l,.55));ring(0,0,124,'#ffffff',9);dot(0,0,110,b);
  for(let i=0;i<28;i++){const k=i/28*TAU;line(cos(k)*70,sin(k)*70,cos(k)*104,sin(k)*104,alpha(l,.65),i%2?4:7)}
  for(let i=0;i<9;i++){const k=i/9*TAU+.3;oval(cos(k)*74,sin(k)*74,25,17,a,k+PI/2);oval(cos(k)*72-3,sin(k)*72-4,14,8,l,k+PI/2)}
  dot(0,0,66,a);dot(-6,-8,56,mix(a,l,.45));if(xanh)dom0(0,40,13*xanh);
  if(mat){eyes(0,-10,19,{gap:2.6,bc:dark(b,.4),iris:'#2a1240',...mat});mouth(0,16,26,{c:dark(b,.45),...mat})}
  g.save();fade(.75);ring(0,0,117,'#ffffff',6,3.5,4.6);ring(0,0,117,'#ffffff',6,4.75,4.95);g.restore();
  if(nut>0){g.save();fade(nut);path('M-90-86L-52-50L-62-18L-24 4M-52-50L-20-62M96 40L62 28L48 56','#ffffff',6);g.restore()}
  if(mo>0){at(26*mo,-178*mo,.2*mo);const h=lerp(122,40,mo);oval(4,10,130,h,alpha(dark(b,.3),.5*mo));oval(0,0,130,h,alpha(l,.72));g.beginPath();g.ellipse(0,0,126,h-3,0,0,TAU);pen('#ffffff',9);if(mo>.4)for(let i=0;i<12;i++){const k=i/12*TAU;line(cos(k)*60,sin(k)*h*.46,cos(k)*104,sin(k)*h*.8,alpha(b,.6),5)}oval(-50,-h*.45,30,h*.14,'#ffffff');done()}done()}
function taoThuyen(x,y,s,r=0,c=1,mat){const [a,b,l]=TC[c%5];at(x,y,r,s);const d='M-210 0C-150-62 150-62 210 0C150 62-150 62-210 0Z';path(d,b);g.save();g.scale(.93,.86);khoi(d,alpha(l,.9),()=>{for(let i=-13;i<14;i++)line(i*15,-60,i*15+4,60,alpha(b,.5),4);oval(-84,2,74,26,a);oval(84,2,74,26,a);oval(-90,-6,50,11,l);oval(80,-6,50,11,l)});g.restore();line(-190,0,190,0,alpha(b,.6),4);dot(0,0,24,a);path(d,'#ffffff',5);if(mat){eyes(0,-6,15,{gap:2.6,...mat});mouth(0,14,20,mat)}done()}
function taoChuoi(x,y,s,r=0,c=1,n=5){const [a,b,l]=TC[c%5];at(x,y,r,s);for(let i=0;i<n;i++){const X=(i-(n-1)/2)*92,w=sin(T*1.2+i)*9;for(const k of[-1,1]){curve(X-34,k*34,X-60,k*90,X-120+w,k*170,alpha(l,.85),5);curve(X+34,k*34,X+60,k*90,X+120+w,k*170,alpha(l,.85),5)}}for(let i=0;i<n;i++){const X=(i-(n-1)/2)*92;box(X-38,-40,76,80,b,14);box(X-32,-34,64,64,alpha(l,.8),12);dot(X-12,2,17,a);dot(X+14,-8,13,a);dot(X+10,16,10,b)}done()}
function taoTamGiac(x,y,s,r=0,c=3){const [a,b,l]=TC[c%5],d='M0-130C22-60 60 4 122 66C40 60-40 60-122 66C-60 4-22-60 0-130Z';at(x,y,r,s);path(d,b);g.save();g.translate(0,4);g.scale(.84,.84);khoi(d,a,()=>{for(let i=0;i<7;i++)for(let j=0;j<7;j++)dot(-96+i*32+(j%2)*16,-110+j*28,7,alpha(l,.7))});g.restore();dot(0,8,22,l);path(d,'#ffffffcc',5);done()}
function taoSao(x,y,s,r=0,c=1){const [a,b,l]=TC[c%5];at(x,y,r,s);for(let i=0;i<8;i++){at(0,0,i*TAU/8);box(16,-9,130,18,b,9);box(20,-6,120,9,l,5);dot(140,0,15,a);done()}dot(0,0,20,a);done()}
function trungTia(x,y,s,o={}){const {c=3,r=0,t=T,sang=0}=o,[a,b,l]=TC[c%5];at(x,y,r,s);if(sang)glow(0,0,260,a,.5*sang);for(let i=0;i<14;i++){const k=i*TAU/14;line(cos(k)*80,sin(k)*80,cos(k)*(150+34*(i%2)+5*sin(t*2+i)),sin(k)*(150+34*(i%2)),i%2?l:a,i%2?4:7)}dot(0,0,98,b);dot(-5,-6,88,alpha(a,.9));for(let i=0;i<19;i++){const k=i<1?0:i<7?1:2,q=k?(i-(k<2?1:7))*TAU/(k<2?6:12)+.2*k:0,R=k*36;dot(cos(q)*R,sin(q)*R,15-2.6*k,b);dot(cos(q)*R-2,sin(q)*R-3,9-1.6*k,dark(b,.3))}ring(0,0,93,alpha(l,.8),6,3.3,5);done()}
function tao3Sung(x,y,s,r=0,c=0){const [a,b,l]=TC[c%5],d='M-14-60C-16-150-6-230 8-300C16-230 18-140 22-60C66-52 80-20 76 14C96 70 130 96 150 84C140 140 78 124 48 62C22 76-10 78-34 66C-50 124-92 150-130 130C-104 116-82 70-72 24C-84-20-60-52-14-60Z';at(x,y,r,s);path(d,b);g.save();g.translate(-3,-3);g.scale(.88,.93);path(d,a);g.restore();curve(-76,6,0,30,78,2,b,9);curve(-52,-30,0,-50,46,-34,l,7);dot(-20,34,9,l);dot(20,40,7,l);dot(4,-14,12,l);curve(-40,8,90,60+20*sin(T*3),120,-40+30*sin(T*2),alpha(l,.8),4);done()}
function phuDu(k,x,y,s,r=0,c=0){[()=>taoTron(x,y,s,{r,c}),()=>taoThuyen(x,y,s,r,c),()=>taoChuoi(x,y,s,r,c),()=>taoTamGiac(x,y,s,r,c),()=>taoSao(x,y,s,r,c),()=>trungTia(x,y,s,{r,c}),()=>tao3Sung(x,y,s*.8,r,c)][k%7]()}
const phuDuNho=(k,c,x,y,s,r,a)=>dan(`pd${k}-${c}`,520,x,y,s,r,a,()=>phuDu(k,0,0,.82,0,c));
const bongPD=(k,c,x,y,s,r,a)=>dan(`bpd${k}-${c}`,520,x,y,s,r,a,()=>{phuDu(k,0,0,.82,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(-300,-300,600,600)});   // bóng một màu

// ---------- GIÁP XÁC CHÂN CHÈO (hướng phải, dài ~900) ----------
// gap: 0 râu xoè, 1 râu gập; mieng 0..1; look; ruot(): vẽ trong bụng; chan: nhịp chân
function chanCheo(x,y,s,o={}){const {gap=0,mieng=.2,look=[.4,.3],r=0,dir=1,t=T,chan=1,trong=0,ruot,mood=0,mau=['#ff8a4c','#e2476b','#ffd07a','#8f2358'],matto=1}=o,[A,B,L,D]=mau;at(x,y,r,s*dir,s);
  const rau=(k,x0,y0)=>{const pts=[];for(let i=0;i<=10;i++){const u=i/10,w=sin(t*1.6-u*3+k)*22*u*(1-gap);pts.push([lerp(x0+u*150*(k?1.3:.9)-u*u*(k?620:760),x0-u*640,gap)+w*.4,lerp(y0-sin(u*2.3)*(k?300:430),y0-40-u*70*(1-u)+(k?26:0),gap)+w])}
    pts.forEach(([a,b],i)=>{if(i<2)return;const l=(20+50*(i/10))*(1-gap*.6);curve(a,b,a-10,b-l*.6,a-30,b-l,alpha(L,.8),4);if(i%2)curve(a,b,a+14,b+l*.5,a+8,b+l*.8,alpha(L,.6),3)});
    for(let i=0;i<10;i++)line(...pts[i],...pts[i+1],k?D:A,(k?20:24)-i*1.7);for(let i=1;i<10;i++)dot(pts[i][0],pts[i][1],(k?9:11)-i*.7,k?B:L)};
  rau(1,250,-96);
  // đuôi
  for(const k of[-1,1])for(let i=0;i<4;i++)curve(-560,6+k*14,-640,k*(20+i*16),-730-10*i,k*(24+i*34)+10*sin(t*3+i),alpha(L,.85),5);
  for(const k of[-1,1])at(-520,8+k*12,k*.14,1),box(-60,-9,80,18,k>0?B:A,9),done();
  for(let i=0;i<4;i++){box(-376-i*46,-34+i*5,58,74-i*11,i%2?B:A,16);box(-372-i*46,-30+i*5,46,20-i*2,L,9)}
  // chân chèo
  for(let i=0;i<5;i++){const X=130-i*74,q=sin(t*5*chan-i*.7)*.5*(chan?1:0)+.25;at(X,108-abs(i-1.5)*8,q);box(-15,-10,30,92,D,15);box(-11,-6,14,80,B,7);at(0,78,q*.7);box(-12,-8,24,86,B,12);for(let j=0;j<5;j++)curve(0,20+j*14,-24,40+j*16,-44,66+j*15,alpha(L,.8),4);done();done()}
  const d='M338-6C334-122 196-176 30-166C-150-156-310-88-346-26C-352-2-352 22-340 40C-286 96-140 142 20 142C206 142 340 104 338-6Z';
  g.save();if(trong)fade(1-trong*.45);khoi(d,A,()=>{oval(-20,120,420,112,B);oval(60,-70,330,88,mix(A,L,.55));oval(100,-104,230,40,L);
    for(const X of[120,-10,-130,-232]){curve(X,-190,X+58,0,X-10,170,alpha(D,.55),10);curve(X+12,-190,X+70,0,X+2,170,alpha(L,.5),6)}});g.restore();path(d,alpha('#fff3d0',.55),6);
  if(ruot){g.save();g.clip(P(d));ruot();g.restore()}
  else{khoi('M150-26C60-60-120-40-250 4C-120 44 60 50 150 26C172 10 172-10 150-26Z',alpha('#ffe07a',.55),()=>{for(let i=0;i<6;i++)dot(110-i*62,4+8*sin(i*2),19,alpha('#5fbf5a',.75))});oval(20,-52,110,26,alpha('#fff0b0',.6),-.05)}
  // miệng: chổi lông
  for(let i=0;i<4;i++){const q=(i-1.5)*.34+sin(t*7+i)*.16*(.4+mieng)-mieng*.35;at(262-i*26,92-i*3,q-.5);box(-9,-6,18,96+mieng*30,D,9);for(let j=0;j<6;j++)curve(0,20+j*13,26,30+j*14,46,24+j*18,alpha(L,.9),4);done()}
  if(mieng>.3){oval(286,66,46*mieng,38*mieng,'#4a0f3a',.4);oval(286,78,26*mieng,16*mieng,'#ff6b81',.4)}
  // mắt đỏ duy nhất
  if(matto){dot(246,-50,56,D);dot(246,-50,48,'#fff1dc');clip(()=>g.arc(246,-50,48,0,TAU),()=>{const X=246+look[0]*18,Y=-50+look[1]*18;dot(X,Y,31,'#ff2f4e');dot(X,Y,17,'#3a0626');dot(X-9,Y-11,9,'#fff');if(mood<0){at(246,-94,.32);box(-80,-40,160,62,D);done()}});if(blink(t,2)>.5)dot(246,-50,48,D)}
  rau(0,284,-80);done()}

// ---------- CÁ ĐÈN LỒNG (hướng phải, dài ~560) ----------
function caDen(x,y,s,o={}){const {mieng=0,dir=1,r=0,t=T,bung,look=[.4,0],c='#3f6be0',seed=0,taxi=0,mood=0,sang=1}=o,D=dark(c,.45),L=lite(c,.45),w=sin(t*7+seed);at(x,y,r,s*dir,s);
  at(-214,4,.2*w);khoi('M12 0C-20-14-60-86-116-92C-98-50-92-20-86 0C-92 24-98 56-116 96C-60 88-20 18 12 0Z','#ff7fb0',()=>{for(let i=0;i<6;i++)line(0,0,-130,-100+i*40,'#c23f86',5)});done();
  path('M-40-104C-30-166 30-184 84-150C70-128 60-114 54-96Z','#ff7fb0');path('M-30-96L10-160M0-96L46-156','#c23f86',5);path('M-60 92C-60 140-30 160 10 150C10 126 0 108-8 92Z','#ff7fb0');
  const d=`M236 ${-14-mieng*26}C196-92 96-124-10-112C-110-100-180-40-232-10C-240 0-240 12-232 20C-170 60-90 104 10 106C80 108 ${140-mieng*20} ${96+mieng*20} ${206-mieng*22} ${44+mieng*62}C${190-mieng*34} ${30+mieng*28} 150 24 120 12C170 10 210 0 236 ${-14-mieng*26}Z`;
  if(mieng>.05)khoi(`M120 10L236 ${-14-mieng*26}L${206-mieng*22} ${44+mieng*62}Z`,'#4a0f3a',()=>oval(150,40+mieng*40,50,20,'#ff6b81'));
  khoi(d,c,()=>{oval(0,80,260,66,L);oval(-10,-84,250,50,D);for(let i=0;i<7;i++)for(let j=0;j<3;j++)ring(-150+i*42+j*14,-34+j*30,20,alpha(L,.35),4,-1.2,1.2);if(bung){oval(0,34,120,58,'#20105a');bung()}});
  path(d,alpha('#d8f0ff',.55),5);if(bung){g.beginPath();g.ellipse(0,34,120,58,0,0,TAU);pen('#ffd1e6',7)}
  if(mieng>.2)for(let i=0;i<5;i++){poly([[140+i*19,4-i*(3+mieng*4)],[152+i*19,3-i*(3+mieng*4)],[147+i*19,20-i*2]],'#fff')}
  for(let i=0;i<9;i++){const X=-190+i*38,Y=54+26*sin((i+1)/10*PI);if(sang)glow(X,Y,26,'#7df6ff',.6*sang);dot(X,Y,7,'#e9ffff')}for(let i=0;i<5;i++)dot(-150+i*46,20-i*2,5,'#bff6ff');
  if(!bung)curve(40,40,24,64,-10,86,D,7);if(!bung)path(`M54 24C20 ${40+20*w} -10 ${60+24*w} -34 ${58+26*w}C-20 30 10 14 54 24Z`,'#ff9dc4');
  dot(142,-42,50,D);eye(142,-42,44,{look,iris:'#10143c'});if(mood<0)line(100,-96,190,-74,D,14);
  if(taxi>0){at(20,-126,0,taxi);box(-58,-40,116,46,'#ffd23a',10);box(-58,-40,116,12,'#fff0a0',6);if(dir>0&&taxi>.85)text(0,-14,'TAXI',32,{c:'#2a1240',w:900});done()}done()}

// ---------- CÁ RÌU ----------
function caRiu(x,y,s,o={}){const {den=1,dir=1,t=T,bong=0,r=0}=o,w=sin(t*5);at(x,y,r,s*dir,s);const d='M150-70C120-120 40-130-30-104C-80-60-110-20-196-8L-196 18C-130 24-90 60-60 128C-20 190 70 190 110 110C130 66 156 10 160-20C164-40 160-56 150-70Z',f='M-196 4C-230-40-250-52-270-50C-262-20-262 26-270 58C-250 60-226 40-196 4Z';
  if(bong){path(f,'#0a1a55');path(d,'#0a1a55');done();return}
  at(-196,4,.18*w);g.translate(196,-4);path(f,'#7fd8ff');done();path('M-20-104L20-170L60-120Z','#7fd8ff');khoi(d,'#b8d4ff',()=>{oval(60,150,150,90,'#6d86e8');oval(-60,-70,190,60,'#3a4fb8');oval(108,30,58,96,'#d2e4ff');for(let i=0;i<8;i++)line(120-i*28,-60+i*6,96-i*24,130,'#8fa8f088',6)});path(d,'#ffffffaa',5);
  for(let i=0;i<8;i++){const X=-56+i*24,Y=132+30*sin((i+1)/9*PI);if(den){glow(X,Y+8,54,'#6ff3ff',.8*den)}box(X-8,Y-14,16,30,den?mix('#4460c0','#e6ffff',den):'#4460c0',8)}
  dot(104,-76,46,'#1c2468');eye(104,-78,38,{look:[.1,-1],iris:'#140c3c'});path('M158-34C150 0 140 14 118 16','#2a3488',9);done()}

// ---------- MỰC MA CÀ RỒNG ----------
// xoe 0..1 mở áo, lat 0..1 lật ngược, look, chop: đầu tay chớp
function mucMa(x,y,s,o={}){const {xoe=.6,lat=0,look=[0,.4],t=T,r=0,chop=0,mood=0,shut=false,taySua}=o,A='#c22a4f',B='#7a1238',D='#3d0a2c',L='#ff7a6b',I='#24103f';at(x,y,r,s);
  const tip=i=>{const a=i*.36*(.5+xoe*.9),R=330+18*sin(t*1.5+i),n=[sin(a)*R*(.5+xoe*.85),70+cos(a)*R*(.95)],u=[sin(i*.5)*250,-330+abs(i)*62+12*sin(t*3+i)];return[lerp(n[0],u[0],lat),lerp(n[1],u[1],lat)]},N=[-3,-2,-1,0,1,2,3],tp=N.map(tip);
  const than=()=>{for(const d of[-1,1]){at(d*88,-196,d*(.3+.25*sin(t*3)),d,1);khoi('M0 26C40-30 116-34 140 4C112 40 40 54 0 26Z',A,()=>oval(80,34,90,26,B));done()}
    const m='M-118 30C-136-120-100-290 0-300C100-290 136-120 118 30Z';khoi(m,A,()=>{oval(70,-100,84,220,B);oval(-46,-170,40,96,L);for(let i=0;i<16;i++)dot(-90+rand(i)*180,-260+rand(i+20)*250,5+5*rand(i+4),i%2?'#ffb08a':'#8f1a44')})};
  const ao=(mau,trong)=>{g.beginPath();const y0=lerp(6,10,lat);g.moveTo(-112,y0-30);g.quadraticCurveTo(lerp(-150,-230,lat),lerp(110,-20,lat),tp[0][0],tp[0][1]);for(let i=0;i<6;i++){const p=tp[i],q=tp[i+1],k=lerp(-.2,-.32,lat),cx=(p[0]+q[0])/2*(1+k*.6),cy=lerp((p[1]+q[1])/2-88,(p[1]+q[1])/2+104,lat);g.quadraticCurveTo(cx,cy,q[0],q[1])}g.quadraticCurveTo(lerp(150,230,lat),lerp(110,-20,lat),112,y0-30);g.closePath();fill(mau);if(trong){g.save();g.clip();trong();g.restore()}};
  if(lat<.5){than();ao(B,()=>{dot(-60,60,300,A);for(let i=0;i<7;i++){const[a,b]=tp[i];curve(i*28-84,-10,a*.5+(i*28-84)*.5,b*.5,a,b,i%2?D:'#8f1a44',26);curve(i*28-90,-10,a*.5+(i*28-84)*.5-8,b*.5,a-6,b,L,5)}});
for(let i=1;i<6;i++){const[a,b]=tp[i];for(let j=2;j<6;j++){const u=j/6.4,p=quad([i*28-84,-10],[a*.5+(i*28-84)*.5,b*.5],[a,b],u);dot(p[0],p[1],7*xoe+2,'#ffb08a')}}}
  else{ao(I,()=>{for(let i=0;i<7;i++){const[a,b]=tp[i],bx=i*30-90;curve(bx,10,a*.6+bx*.4,b*.35,a,b,'#5b1f6e',34);for(let j=1;j<7;j++){const u=j/7,p=quad([bx,10],[a*.6+bx*.4,b*.35],[a,b],u);for(const d of[-1,1])curve(p[0],p[1],p[0]+d*16,p[1]-6,p[0]+d*30,p[1]+16*(d*0+1),'#ff8fa0',7);dot(p[0],p[1],7,'#ffd0c0')}}})
    ;oval(0,40,128,66,B);oval(-20,26,90,34,A)}
  if(chop)tp.forEach(([a,b],i)=>{const k=chop*(.25+.75*nhip(t,3.2,i*1.9));glow(a,b,120,'#4fd8ff',k);dot(a,b,17,'#e6ffff')});else tp.forEach(([a,b])=>dot(a,b,11,L));
  // mắt xanh lớn
  for(const d of[-1,1]){const X=d*62,Y=lerp(-18,34,lat);dot(X,Y,48,D);dot(X,Y,42,'#aef4ff');clip(()=>g.arc(X,Y,42,0,TAU),()=>{const a=X+look[0]*13,b=Y+look[1]*13;dot(a,b,30,'#1f7fe8');dot(a,b,17,'#0a1038');dot(a-9,b-11,8,'#fff');if(mood<0){at(X,Y-42,d*-.3);box(-60,-34,120,46,B);done()}});if(shut||blink(t,1)>.5){dot(X,Y,43,B);curve(X-30,Y+4,X,Y+22,X+30,Y+4,D,8)}}
  if(taySua)taySua(tp);done()}

// ---------- CÁ CẦN CÂU (hướng trái, rộng ~900) ----------
function canCau(x,y,s,o={}){const {ham=.6,den=1,look=[-.6,.1],t=T,dir=1,duc=0,r=0,lx=-360,ly=-300}=o,A='#7b2fa0',B='#3d1466',D='#210a40',L='#d15bc0',w=sin(t*2.2);at(x,y,r,s*dir,s);const dl=[lx+18*sin(t*1.7),ly+16*cos(t*2.1)];
  if(den)glow(dl[0],dl[1],520,'#b8ff6a',.42*den);
  at(330,10,.16*w);khoi('M-20-60C60-100 150-130 210-120C190-60 190 60 214 126C150 130 60 100-20 60Z',L,()=>{for(let i=0;i<7;i++)line(-20,-30+i*10,230,-150+i*50,A,8)});done();
  path('M90-250C130-330 230-330 270-260C250-220 220-190 190-170Z',L);path('M120-250L160-300M160-236L214-290M196-210L250-262',A,8);path('M120 230C150 300 230 310 270 250C250 220 220 200 180 190Z',L);
  const hm=ham*.62;                                      // góc mở
  {const X=150-440*cos(hm)+20*sin(hm),Y=90+440*sin(hm);g.beginPath();g.moveTo(-318,-40);g.lineTo(170,20);g.lineTo(200,170);g.lineTo(X,Y);g.quadraticCurveTo(lerp(-318,X,.5)+90,(Y-40)/2,-318,-40);g.closePath();fill('#5a0f3e');glow(20,90+200*hm,260,'#ff4f7a',.35)}
  at(150,70,-hm);khoi('M60-40C-60 40-260 60-404 14C-420 60-390 150-280 196C-140 244 60 220 110 100Z',A,()=>{oval(-150,190,280,80,B);oval(-250,60,180,30,L)});for(let i=0;i<7;i++){const X=-392+i*66,h=64+42*rand(i+3);path(`M${X} ${22+8*sin(i)}Q${X+6} ${-h*.5} ${X+22} ${-h}Q${X+36} ${-h*.3} ${X+34} ${26+6*sin(i)}Z`,'#f4ffe0');}for(let i=0;i<4;i++)curve(-300+i*70,190,-310+i*70,240,-290+i*70+12*sin(t*2+i),280,L,6);done();
  const d='M-330-30C-330-150-190-270 20-280C230-290 350-150 356 0C350 160 230 262 90 250C120 180 130 110 150 60C40 90-140 60-330-30Z';
  khoi(d,A,()=>{oval(170,190,270,150,B);oval(-60,-200,300,90,mix(A,L,.55));for(let i=0;i<24;i++){const a=-250+rand(i)*580,b=-240+rand(i+30)*440;dot(a,b,8+10*rand(i+9),i%2?D:L);dot(a-3,b-4,4,'#ffc2f0')}for(let i=0;i<3;i++)curve(150+i*34,-60,190+i*36,20,140+i*34,100,D,9)});path(d,den?alpha('#caff8a',.5*den):'#ffffff44',7);
  for(let i=0;i<7;i++){const u=i/6.4,X=lerp(-318,90,u),Y=lerp(-34,54,u)+20*sin(u*PI),h=58+50*rand(i+11);path(`M${X} ${Y-8}Q${X+4} ${Y+h*.5} ${X+20} ${Y+h}Q${X+38} ${Y+h*.3} ${X+40} ${Y+2}Z`,'#fbfff0')}
  at(210,40,.3+.2*w);khoi('M0 0C50-50 110-40 130 0C110 50 50 50 0 0Z',L,()=>{for(let i=0;i<4;i++)line(0,0,140,-50+i*34,A,7)});done();
  dot(-150,-130,46,D);eye(-150,-130,38,{look,c:'#f6ffd0',iris:'#1b0b3a'});
  // cần và đèn
  g.beginPath();g.moveTo(-90,-262);g.bezierCurveTo(-110,-420,-300,-430,dl[0],dl[1]-26);pen(L,16);g.beginPath();g.moveTo(-94,-262);g.bezierCurveTo(-114,-420,-300,-434,dl[0],dl[1]-28);pen('#ffb6ec',5);
  for(let i=0;i<5;i++)curve(dl[0],dl[1],dl[0]-30+i*15,dl[1]+50,dl[0]-44+i*22+8*sin(t*3+i),dl[1]+78,L,5);dot(dl[0],dl[1],38,'#4f7a1c');dot(dl[0],dl[1],32,den?mix('#4a5a2a','#eaff7a',den):'#4a5a2a');dot(dl[0]-9,dl[1]-10,10,'#ffffff');if(den)glow(dl[0],dl[1],130,'#f3ffb0',.75*den);
  if(duc>0){at(60,262,-.5,.42*duc);caDuc(0,0);done()}done()}
function caDuc(x,y,s=1){at(x,y,0,s);khoi('M-120 0C-110-70 20-84 90-20L160-60L150 60L90 20C20 84-110 70-120 0Z','#b05ad0',()=>oval(0,50,140,40,'#6a2a90'));path('M-120 0C-110-70 20-84 90-20L160-60L150 60L90 20C20 84-110 70-120 0Z','#ffc2f088',6);eye(-50,-16,34,{look:[-.3,-.6],lid:.3,lidc:'#b05ad0'});done()}

// ---------- SỨA ỐNG: f(u)→[x,y], u 0..1 ----------
function suaOng(f,o={}){const {n=60,s=1,t=T,sang=[1,1,1],c='#6ff3ff'}=o,pt=[];for(let i=0;i<=n;i++)pt.push(f(i/n));
  g.beginPath();pt.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));pen(alpha(c,.16),64*s);pen(alpha(c,.3),30*s);
  for(let i=n;i>=0;i--){const[x,y]=pt[i],q=pt[min(n,i+1)],p=pt[max(0,i-1)],a=atan2(q[1]-p[1],q[0]-p[0]),k=nhip(t,.6,-i*.35)**2;
    if(i>n*.14){const kind=i%3;at(x,y,a,s);const wv=sin(t*1.8+i*.5)*14;
      if(kind===0){for(let j=0;j<2;j++){const L=120+50*rand(i+j*7);g.beginPath();g.moveTo(j*16-8,10);g.quadraticCurveTo(-20+wv,L*.5,j*22-11+wv*1.8,L);pen(alpha('#ff9df0',.35+.5*sang[1]),4);for(let m=1;m<5;m++)dot(j*16-8+(wv*1.6)*(m/5)**2-8*sin(m),10+L*m/5,5+2*k,mix('#c04ab0','#ffe3ff',k*sang[1]))}}
      else if(kind===1){khoi('M-20 0C-30 30-22 66 0 74C22 66 30 30 20 0Z',mix('#7a3a1c','#ff9a4a',.4+.6*sang[2]),()=>oval(-8,30,8,30,'#ffe0a0'))}
      else{g.save();fade(.7);path('M-26-4C-20-60 20-60 26-4Z',mix('#1a4a8a',c,.35+.5*k));path('M-26-4C-20-60 20-60 26-4Z','#e6ffff',3);g.restore()}
      done()}}
  g.beginPath();pt.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));pen('#e9ffff',9*s);pen(c,4*s);
  for(let i=0;i<=n*.14;i+=1){const[x,y]=pt[i],q=pt[i+1],a=atan2(q[1]-y,q[0]-x);for(const d of[-1,1]){at(x,y,a+d*(1.05+.12*sin(t*6+i)),s);khoi('M0 0C-26-30-30-90 0-104C30-90 26-30 0 0Z',mix('#1c4ca0','#8ff6ff',.35+.45*sang[0]),()=>{oval(8,-44,12,36,'#e8ffff')});path('M0 0C-26-30-30-90 0-104C30-90 26-30 0 0Z','#eaffff',4);done()}}
  const[x,y]=pt[0];glow(x,y,120*s,c,.7);dot(x,y,26*s,'#ff7fb0');dot(x-6*s,y-8*s,9*s,'#fff')}

// ---------- LỢN BIỂN (hướng phải, dài ~520) ----------
function lonBien(x,y,s,o={}){const {t=T,di=1,hup=0,nuoc=0,dir=1,ruot=0,look=[.4,.4],mau=['#ff9db8','#d9507f','#ffe0e4','#8f2a62']}=o,[A,B,L,D]=mau,ph=t*1.1*di;at(x,y+4*sin(ph*TAU*2),0,s*dir,s);
  softShadow(0,196,260,26,.4);
  const chan=(X,i,c1,c2)=>{const q=frac(ph+i*.29),st=q<.6?lerp(34,-34,q/.6):lerp(-34,34,(q-.6)/.4),up=q<.6?0:sin((q-.6)/.4*PI)*34;const fx=X+st*di,fy=190-up;g.beginPath();g.moveTo(X-22,60);g.quadraticCurveTo(X-30,130,fx-14,fy-14);g.quadraticCurveTo(fx,fy+16,fx+18,fy-12);g.quadraticCurveTo(X+34,130,X+24,60);g.closePath();fill(c1);curve(X-10,80,X-14,130,fx-4,fy-24,c2,8);oval(fx+2,fy-2,24,11,c2)};
  for(let i=0;i<5;i++)chan(-170+i*82,i+.5,D,B);
  for(let i=0;i<4;i++){const X=[-150,-60,60,150][i],h=i%2?150:190,w=sin(t*1.7+i)*16;g.beginPath();g.moveTo(X-18,-70);g.quadraticCurveTo(X-20+w*.3,-70-h*.6,X+(i<2?-34:30)+w,-80-h);g.quadraticCurveTo(X+16+w*.3,-70-h*.5,X+20,-70);g.closePath();fill(i%2?B:A);dot(X+(i<2?-34:30)+w,-80-h,9,L)}
  const d='M-262 10C-270-70-190-122-40-124C120-126 236-96 262-20C276 50 210 104 60 110C-100 116-250 96-262 10Z';khoi(d,A,()=>{oval(-10,96,290,70,B);oval(-10,-78,220,46,L);if(ruot){g.save();fade(ruot);g.beginPath();for(let i=0;i<=20;i++)g.lineTo(230-i*23,10+24*sin(i*.9));pen('#7a4a2a',34);pen('#c08a50',18);g.restore()}for(let i=0;i<14;i++)dot(-220+rand(i)*440,-90+rand(i+9)*160,5+6*rand(i+3),alpha(L,.75))});path(d,'#ffffff77',6);
  for(let i=0;i<6;i++)chan(-206+i*82,i,mix(A,'#4fd0ff',nuoc),mix(L,'#e8ffff',nuoc));
  const m=hup*18*sin(t*9);for(let i=0;i<6;i++){const a=.15+i*.32,L2=74+m*(i%2?1:-1);curve(244,40,244+cos(a)*L2*.6,40+sin(a)*L2*.6,238+cos(a)*L2,52+sin(a)*L2*1.25,i%2?B:A,17);dot(238+cos(a)*L2,52+sin(a)*L2*1.25,14,L);for(let j=-1;j<2;j++)line(238+cos(a)*L2,52+sin(a)*L2*1.25,238+cos(a)*L2+j*10+6,66+sin(a)*L2*1.25,L,4)}
  eyes(196,-30,15,{gap:2.5,look,bc:D});done()}

// ---------- CÁ ỐC RÃNH SÂU (hướng phải, dài ~700) ----------
function caOc(x,y,s,o={}){const {t=T,dir=1,look=[.3,.1],r=0,cuoi=.7,vay=0,seed=0,tr=0}=o,A='#ffc3d8',B='#e079b0',L='#fff0f4';at(x,y,r,s*dir,s);const w=u=>sin(t*3.2+seed-u*4.2)*46*u*u;
  const up=[],dn=[];for(let i=0;i<=12;i++){const u=i/12,X=230-u*640,h=u<.3?118*sqrt(clamp(.12+u/.3)):max(5,118*pow(max(0,1-(u-.3)/.7),1.25));up.push([X,-h*.92+w(u)]);dn.unshift([X,h*.98+w(u)])}
  g.save();fade(.6);smoothPts([...up.slice(3).map(([a,b],i)=>[a-(i===9?40:0),b-(i?36:0)-6*sin(t*5-i)]),...dn.slice(0,9).map(([a,b],i)=>[a-(i?0:40),b+(i<8?34:0)+6*sin(t*5-i)])]);fill('#ffd9ec');g.restore();
  smoothPts([...up,...dn]);const base=()=>smoothPts([...up,...dn]);fill(alpha(A,1-tr*.4));g.save();base();g.clip();oval(20,110,330,74,B);oval(60,-78,210,40,L);oval(40,34,92,54,'#ff7f8a');oval(30,24,60,30,'#ffb09a');oval(-70,20,50,26,'#c65aa8');for(let i=0;i<14;i++)curve(-60-i*24,-60+w((290+i*24)/640),-74-i*24,0+w((290+i*24)/640),-60-i*24,56+w((290+i*24)/640),alpha('#ffffff',.5),5);line(60,-10,-380,w(.95),alpha('#ffffff',.6),7);g.restore();base();pen('#ffffffbb',6);
  at(96,58,.5+.35*sin(t*2.6)+vay*.8*sin(t*9));khoi('M0-20C-40 20-120 60-150 120C-110 130-90 118-76 140C-50 128-30 128-16 140C0 100 30 40 34 0Z',L,()=>{for(let i=0;i<6;i++)line(10,-10,-150+i*30,150,B,6)});path('M0-20C-40 20-120 60-150 120C-110 130-90 118-76 140C-50 128-30 128-16 140C0 100 30 40 34 0Z','#ffffffaa',5);done();
  eye(150,-34,19,{look,iris:'#241040'});eye(206,-30,15,{look,iris:'#241040'});mouth(196,24,52,{smile:cuoi,c:'#a03a78'});oval(134,8,18,10,'#ff7d9a88');done()}

// ---------- CÁ VOI: thit 1..0 (0 = chỉ còn xương), hướng phải, dài ~1700 ----------
function xuongVoi(o={}){const {c='#fff0cf',b='#d9a08a'}=o;
  for(let i=0;i<22;i++){const X=250-i*46,Y=-40+34*sin((i+3)/25*PI*1.1)*-1+i*2.4,k=1-i/30;if(i<11){const L=230*sin((i+2.2)/13*PI)+30;g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X-70,Y+40,X-86,Y+L*.8,X-20,Y+L);pen(b,24*k);g.beginPath();g.moveTo(X-3,Y);g.bezierCurveTo(X-74,Y+38,X-90,Y+L*.78,X-24,Y+L-4);pen(c,14*k)}
    box(X-19,Y-24*k,38,48*k,b,10);box(X-17,Y-24*k,32,34*k,c,9);poly([[X-10,Y-22*k],[X-20,Y-84*k],[X+8,Y-22*k]],c)}
  khoi('M250-90C340-140 460-120 560-60C660-10 760 30 830 40C700 70 560 60 470 50C400 50 300 60 262 30Z',c,()=>{oval(520,60,330,36,b);oval(350,-10,44,34,'#5a2348');oval(352,-4,30,20,'#2d0f38')});
  g.beginPath();g.moveTo(290,60);g.bezierCurveTo(420,210,660,190,840,70);pen(b,30);g.beginPath();g.moveTo(290,54);g.bezierCurveTo(420,200,660,180,838,64);pen(c,18);
  at(120,130,.5);for(let i=0;i<4;i++){box(i*8-20,40+i*4,14,110-i*12,c,7);box(i*8-20,160+i*2-i*10,14,44,c,7)}box(-24,-30,46,76,c,16);done()}
function caVoi(x,y,s,o={}){const {thit=1,r=0,dir=1,mat=1}=o,A='#5a7fd6',B='#2f3f98',L='#c9d8ff',D='#1f2468';at(x,y,r,s*dir,s);
  if(thit<1)xuongVoi();
  if(thit>0){g.save();fade(thit);khoi('M-760 20C-860-60-960-90-1010-60C-980-20-920 10-900 40C-950 70-980 120-960 160C-880 150-800 100-740 60Z',B,()=>oval(-900,-40,90,24,A));
    const d='M860 40C840-90 640-190 330-200C-60-210-480-110-780 10L-770 60C-520 130-260 220 60 240C420 262 820 220 860 40Z';khoi(d,A,()=>{oval(-60,-190,900,120,mix(A,L,.28));path('M880 60C700 40 460 60 200 110C-100 160-400 130-800 50L-600 300H900Z',L);path('M880 60C700 40 460 60 200 110C-100 160-400 130-800 50L-600 60C-300 100 0 90 200 60C460 20 700 10 880 30Z',alpha(D,.35));for(let i=0;i<11;i++)curve(850-i*8,92+i*13,480,130+i*17,60-i*24,140+i*11,'#8f9fe0',7);for(let i=0;i<20;i++)dot(-600+rand(i)*1200,-150+rand(i+7)*160,7+12*rand(i+3),alpha(D,.35))});path(d,'#ffffff55',8);
    path('M850 66C770 72 700 56 640 26',D,12);path('M-300-130L-360-200L-250-150Z',B);
    khoi('M330 130C280 220 180 320 90 350C100 260 150 170 230 110Z',B,()=>oval(180,220,40,140,A,.6));
    if(mat){curve(556,-22,586,2,616,-16,D,12);curve(546,-54,580,-74,616,-60,D,7)}g.restore()}
  done()}
// giun ăn xương
function giunXuong(x,y,s,o={}){const {t=T,seed=0,no=1}=o;at(x,y,.12*sin(t*1.4+seed),s);box(-7,-90*no,14,96*no,'#ffb0a0',7);for(let i=0;i<7;i++){const a=-PI/2+(i-3)*.34+.08*sin(t*2+i+seed);curve(0,-86*no,cos(a)*50*no,-86*no+sin(a)*44*no,cos(a)*84*no+6*sin(t*2+i),-90*no+sin(a)*76*no,i%2?'#ff3f62':'#ff7f70',10)}done()}
function cua(x,y,s,o={}){const {t=T,c='#ff8a4c',seed=0}=o;at(x,y,0,s);for(const d of[-1,1])for(let i=0;i<4;i++)limb(d*46,6,d*(92+i*22)+5*sin(t*6+i+seed),46-abs(i-1.5)*6,50,60,-d,dark(c,.25),10);for(const d of[-1,1]){limb(d*40,-8,d*(76+8*sin(t*3+seed)),-64-12*sin(t*4+d),46,46,d,c,13);at(d*(76+8*sin(t*3+seed)),-66-12*sin(t*4+d),d*.4);path('M-16 8C-26-20-6-40 4-44L2-20L20-38C30-16 18 10 0 12Z',c);done()}khoi('M-66 6C-60-38 60-38 66 6C50 40-50 40-66 6Z',c,()=>{oval(0,34,80,20,dark(c,.3));oval(-14,-22,36,9,lite(c,.4))});eyes(0,-32,10,{gap:3.4});done()}
function trai(x,y,s,r=0,c='#f2b04a'){at(x,y,r,s);khoi('M-40 30C-52-20-20-60 0-62C22-58 50-20 40 30C20 44-20 44-40 30Z',c,()=>{for(let i=0;i<4;i++)ring(0,34,30+i*18,dark(c,.25),6);oval(-16,-24,9,20,lite(c,.5),.4)});done()}

// ---------- TÔM ĐỎ (hướng phải) ----------
function tom(x,y,s,o={}){const {t=T,c='#ff3b3f',toi=0,dir=1,look=[.4,0],r=0,mat=1}=o,C=k=>mix(k,'#142a78',toi),A=C(c),B=C(dark(c,.35)),L=C(lite(c,.45));at(x,y,r,s*dir,s);
  for(const k of[-1,1])curve(150,-36,280,-150+k*26,-60+k*60,-210+k*30+16*sin(t*2+k),L,5);for(let i=0;i<5;i++){const q=.35*sin(t*8-i*.8);at(-20-i*34,56-i*3,q);box(-7,0,14,56,B,7);done()}for(let i=0;i<5;i++)limb(110-i*24,48,140-i*32+8*sin(t*5+i),130,48,50,1,B,8);
  path('M-190 0L-280-44L-262 4L-284 46Z',A);path('M-190 0L-270-14L-268 22Z',L);const d='M210-20C170-76 60-86-40-70C-120-56-180-30-204 0C-190 40-110 52-30 56C60 62 160 50 210-20Z';khoi(d,A,()=>{oval(0,58,220,34,B);oval(30,-60,160,22,L);for(let i=0;i<5;i++)curve(30-i*46,-90,2-i*46,-10,24-i*46,80,B,8)});path('M150-58L268-50L160-30Z',A);if(mat){dot(146,-34,25,B);eye(146,-34,20,{look})}done()}
// bóng rùa biển đội tuyết
function rua(x,y,s,o={}){const {t=T,c=['#3fae8a','#1d6b6e','#b9f0a8'],tuyet=0}=o,w=sin(t*1.6);at(x,y,.04*w,s);at(70,40,.5+.5*w);path('M0 0C40 60 30 160-30 210C-50 130-60 60-30 0Z',c[1]);done();khoi('M150-20C190-70 260-70 280-30C284 10 220 30 160 24Z',c[0],()=>oval(220,20,70,20,c[1]));eye(238,-34,13,{look:[.4,.2]});path('M-190 30L-260 70L-200 60Z',c[1]);khoi('M-210 30C-190-90 60-150 176 0C170 60-150 80-210 30Z',c[1],()=>{for(let i=0;i<9;i++)rock(-150+(i%5)*76,-60+floor(i/5)*66+(i%2)*16,36,{c:c[0],seed:i+2,rot:i});oval(-20,56,200,22,c[2])});at(90,30,-.4-.6*w);khoi('M0 0C70 40 90 160 50 240C0 180-50 90-40 10Z',c[0],()=>oval(-20,120,30,130,c[1]));done();if(tuyet)for(let i=0;i<9;i++)dot(-150+i*34,-26-66*sin((i+1)/10*PI),16+8*rand(i),i%2?'#fff4d8':'#ffe3c2');done()}

// ĐOM lặn biển: đội bong bóng khí
function domBien(x,y,s,o={}){dom(x,y,s,{...o,fly:o.fly??.35,hat(){if(o.hat)o.hat();g.save();dot(0,-62,142,'#d8fbff2e');ring(0,-62,142,'#ffffffcc',7);ring(0,-62,124,'#ffffff',9,3.4,4.3);dot(-62,-150,11,'#fff');box(-44,64,88,20,'#ffffffaa',10);g.restore()}})}

// ---------- PHÔNG NƯỚC THEO TẦNG ----------
const dai=(y,c,o={})=>{const {amp=60,n=7,sp=.12,seed=1,h=300}=o;g.beginPath();g.moveTo(-60,y);for(let i=0;i<=n*4;i++){const u=i/(n*4);g.lineTo(-60+u*(W+120),y+amp*sin(u*n+seed*2.3+T*sp)+amp*.4*sin(u*n*2.3+seed-T*sp*1.4))}for(let i=n*4;i>=0;i--){const u=i/(n*4);g.lineTo(-60+u*(W+120),y+h+amp*.8*sin(u*n*.8+seed*1.1+T*sp*.8))}g.closePath();fill(c)};
function nenNgoc(o={}){const {v=60,dem=0,tia=1,da=1}=o;bg(mix('#f9f490','#3b4fb0',dem),mix('#8ff0a8','#2a4aa8',dem),mix('#22c9b4','#17328c',dem),mix('#0b86a6','#101d66',dem));dai(140,alpha(mix('#fffbc0','#6f8bff',dem),.32),{seed:2,h:120});dai(420,alpha('#ffffff',.10),{seed:5,h:170,n:5});dai(720,alpha(mix('#066f96','#0a1050',dem),.32),{seed:9,h:420,amp:80});if(tia&&dem<.6)lightShafts({a:.24*(1-dem),c:'#fffcc0',h:1080});
  if(da){rai(10,31,-v*.35,(i,x,y,z,r)=>bongPD(i,mix('#19a7a8','#22409c',dem),x,y,.5+.5*z,r,.45),{z0:.6});rai(26,71,-v*.6,(i,x,y,z)=>dot(x,y,3+5*z,alpha('#fffbe0',.7)))}}
function nenHong(o={}){const {v=60,dem=0}=o;bg(mix('#ff8fb4','#3a2f9a',dem),mix('#a35fe0','#2a2a94',dem),mix('#3a49cf','#151f78',dem),mix('#1b2794','#0b1250',dem));dai(60,alpha('#ffd0b0',.35*(1-dem)),{seed:3,h:130});dai(330,alpha('#ff7fc0',.22),{seed:6,h:180,n:5});dai(660,alpha('#111a78',.45),{seed:8,h:500,amp:90});rai(9,45,-v*.35,(i,x,y,z,r)=>bongPD(i+4,mix('#6a55d8','#2b3aa8',dem),x,y,.5+.5*z,r,.5),{z0:.6});rai(30,17,-v*.6,(i,x,y,z)=>dot(x,y,3+5*z,alpha(i%3?'#ffe6f2':'#9fe8ff',.75)))}
// đêm sâu: nền xanh đen có dải sáng sinh học, luôn đủ sáng để thấy hình
function nenDem(o={}){const {v=40,mau=['#0b1147','#120f4a','#1b1257'],anh='#19c9c9',seed=3}=o;bg(...mau);dai(200,alpha('#2c3fb0',.30),{seed,h:240,amp:80,n:5});dai(620,alpha('#4a1f8a',.38),{seed:seed+4,h:500,amp:110,n:4});glow(300,820,620,anh,.22);glow(1650,240,560,'#8a3df0',.25);rai(8,seed+60,-v*.3,(i,x,y,z,r)=>bongPD(i*3+5,'#2a3596',x,y,.55+.5*z,r,.55),{z0:.6});rai(46,seed+90,-v*.7,(i,x,y,z)=>{const k=nhip(T,.25+.3*rand(i),i);dot(x,y,2.5+4.5*z,alpha(['#7df6ff','#c69bff','#fff4d8','#8affb0'][i%4],.35+.6*k))})}
// tiền cảnh: sinh vật to mờ tối ở góc
function tienCanh(c,o={}){const {v=0,l=[[0,-60,980,1.5,.5],[6,1960,130,1.4,2.6]]}=o;l.forEach(([k,x,y,s,r],i)=>bongPD(k,c,x+14*sin(T*.5+i),y-v+12*cos(T*.4+i),s,r+.05*sin(T*.4+i),.92))}
const tuyetNho=(n,seed,v,o={})=>rai(n,seed,-v,(i,x,y,z)=>{const c=(o.c||['#fff4d8','#ffd9ae','#ffc0b0'])[i%3];g.save();fade((o.a||.9)*(.4+.6*z));const R=(o.r||13)*z;dot(x,y,R,c);dot(x+R*.8,y+R*.3,R*.7,c);dot(x-R*.6,y+R*.5,R*.6,c);dot(x-R*.2,y-R*.7,R*.5,'#fff');g.restore()},o);
// mặt nước nhìn ngang, y = mực nước
function matNuoc(y,o={}){const {c='#fffbd0',amp=9}=o;g.beginPath();for(let i=0;i<=40;i++)g.lineTo(i*W/40,y+amp*sin(i*.8+T*2)+amp*.6*sin(i*1.9-T*1.4));pen(c,8)}
// nón lá, mái bạt, hạt gạo
function nonLa(x,y,s,r=0){at(x,y,r,s);khoi('M-120 34Q0-10 120 34Q60-30 0-74Q-60-30-120 34Z','#f6d98a',()=>{for(let i=1;i<6;i++)curve(-20*i,-74+i*18,0,-74+i*26-10,20*i,-74+i*18,'#d9a84a',4);poly([[0,-80],[130,40],[30,40]],'#d9a84a55')});oval(0,28,112,12,'#c98f3a');done()}
function maiBat(x,y,w,c='#ff5f6d',c2='#fff4d8'){const n=round(w/46),k=w/n;for(let i=0;i<n;i++){const X=x-w/2+i*k;g.beginPath();g.moveTo(X+k*.1,y);g.lineTo(X+k*.9,y);g.lineTo(X+k,y+62);g.arc(X+k/2,y+62,k/2,0,PI);g.closePath();fill(i%2?c:c2)}box(x-w/2,y-10,w,16,dark(c,.25),6)}
function hatGao(x,y,s,r=0){at(x,y,r,s);khoi('M-470 0C-440-150-120-190 180-160C380-140 480-70 470 10C460 110 280 170 20 170C-240 170-480 130-470 0Z','#fff6e0',()=>{oval(60,150,480,110,'#ecc9a8');oval(-120,-110,260,50,'#ffffff');for(let i=0;i<4;i++)curve(-330+i*60,-60+i*30,0,-20+i*30,330,-50+i*34,'#f3dcbc',9);dot(430,-60,70,'#ecc9a8')});done()}
// ---------- ĐÁY BIỂN VÀ RÃNH ----------
function hueBien(x,y,s,o={}){const {t=T,c='#ffd23a',seed=0}=o;at(x,y,.05*sin(t+seed),s);curve(0,0,18*sin(t+seed),-130,6,-260,dark(c,.35),12);for(let i=0;i<9;i++){const a=-PI/2+(i-4)*.33;curve(6,-260,6+cos(a)*70,-280+sin(a)*60,6+cos(a)*120+8*sin(t*1.6+i),-300+sin(a)*92,i%2?c:lite(c,.3),9)}dot(6,-262,20,dark(c,.2));done()}       // huệ biển
function nenDay(o={}){const {dx=0,y=700}=o;bg('#0b0630','#200c54','#561b66','#a8483f');glow(960,y+40,1000,'#ff9a5a',.34);rai(8,14,-16,(i,x,yy,z,r)=>bongPD(i*2+1,'#3f1c78',x,yy*.6,.5*z+.2,r,.5));hills(y-90,'#3a1766',{seed:4,amp:46,dx:dx*.15});hills(y-20,'#5e2168',{seed:9,amp:34,dx:dx*.35});
  hills(y+70,'#983a5c',{seed:12,amp:22,dx:dx*.7});hills(y+170,'#d2703f',{seed:7,amp:14,n:7,dx});rai(34,77,-26,(i,x,yy,z)=>dot(x,yy,2.5+4*z,alpha(['#ffe9c0','#ffb0c8','#ffd23a'][i%3],.8)))
  ;for(let i=0;i<22;i++){const x=frac(rand(i+4)-dx*.7/(W+300))*(W+300)-150,yy=y+130+rand(i+9)*46;oval(x,yy,22+22*rand(i),10+8*rand(i),'#7a2352');oval(x-4,yy-4,14+14*rand(i),5+4*rand(i),'#c04a72')}
  for(let i=0;i<5;i++)hueBien(frac(rand(i*7+2)-dx*.7/(W+400))*(W+400)-200,y+100,.7+.4*rand(i),{seed:i,c:['#ffd23a','#ff9fc8','#7df0d8'][i%3]})}
function matBun(y,dx=0){for(let i=0;i<26;i++){const x=frac(rand(i+31)-dx/(W+300))*(W+300)-150,yy=y+rand(i+3)*260;curve(x-50,yy,x,yy-12-10*rand(i),x+60,yy,i%2?'#ffb27a':'#c9583f',7)}}
function nenRanh(o={}){const {v=30,mo=1}=o;bg('#06031c','#150730','#34104a','#8a3c2a');glow(960,1120,860,'#ffb040',.5);const vach=(d,c,k,sd)=>{g.beginPath();g.moveTo(960+d*1100,-60);for(let i=0;i<=11;i++){const u=i/11;g.lineTo(960+d*(lerp(780,k,pow(u,1.15))*mo+70*(rand(sd+i)-.5)),-60+u*1240)}g.lineTo(960+d*1100,1200);g.closePath();fill(c)};
  for(const d of[-1,1]){vach(d,'#3a1762',210,3+d);vach(d,'#280f4c',420,9+d);vach(d,'#170836',640,17+d)}for(let i=0;i<14;i++){const d=i%2?1:-1,yy=60+i*72;box(960+d*(690-i*8)-60,yy,120+60*rand(i),12,'#5c2a80',6)}rai(40,55,-v,(i,x,y,z)=>dot(x,y,3+6*z,alpha(['#ffe08a','#ffd0a0','#ffb0d0'][i%3],.85)))}

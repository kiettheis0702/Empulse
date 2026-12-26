// VẬT CHỦ ĐẠO của "Ngôi sao lớn nhất". Tiền tố s_ cho hàm riêng để không trùng kit.
// ---------- bảng màu sao: o viền ngoài, e ngọn lửa, b thân, m vệt, h chỗ nóng, d chỗ tối, g quầng ----------
const SAO={
 do:{o:'#8f0f3a',e:'#ff4a2e',b:'#d81f35',m:'#f2452f',h:'#ff9a4a',d:'#a00f34',g:'#ff3048'},
 vang:{o:'#f2541b',e:'#ff9a1f',b:'#ffbe2b',m:'#ffd94f',h:'#fff3a8',d:'#f58a1c',g:'#ff8a2a'},
 trang:{o:'#7fd6ff',e:'#d8f4ff',b:'#f4fbff',m:'#ffffff',h:'#ffffff',d:'#bfe6fb',g:'#a5e4ff'},
 xanh:{o:'#1546d8',e:'#38a8ff',b:'#3fc3ff',m:'#86e6ff',h:'#f0fdff',d:'#1f7df0',g:'#2f7dff'},
 cam:{o:'#a3122f',e:'#ff6a1f',b:'#f2502a',m:'#ff8a35',h:'#ffd36b',d:'#c72a2c',g:'#ff5a2a'},
 khong:{o:'#6d0b35',e:'#f23a2a',b:'#c91f33',m:'#ff6a35',h:'#ffc05a',d:'#8a1236',g:'#ff2f3f'},
 nau:{o:'#3a1430',e:'#6b2338',b:'#5c2036',m:'#7d2f3a',h:'#a8483a',d:'#40152d',g:'#7a2038'}};
const s_mixPal=(a,b,k)=>Object.fromEntries(Object.keys(a).map(q=>[q,mix(a[q],b[q],k)]));
// Ngôi sao: đốm trên mặt nằm trên mặt cầu thật nên quay được; mép là lưỡi lửa cuộn
function sao(x,y,r,pal='vang',o={}){
  const p=typeof pal==='string'?SAO[pal]:pal,{t=T,seed=1,spin=.05,halo=1.7,ga=.75,fl=1,n=max(16,min(54,floor(r/8))),cells=max(18,min(46,floor(14+r/11))),face,loops=3,tilt=.25,shade=.5,cut}=o;if(r<=0)return;
  if(halo){glow(x,y,r*halo,p.g,ga);glow(x,y,r*1.22,p.e,ga)}
  if(r<16){dot(x,y,r*1.12,p.e);dot(x,y,r,p.b);dot(x-r*.25,y-r*.25,r*.45,p.h);return}
  const vien=(k,amp,c,sp,ph)=>{smoothPts(Array.from({length:n*2},(_,i)=>{const a=i/(n*2)*TAU,q=r*(k+fl*amp*((i%2?1:0)*(.55+.45*sin(i*1.9+t*sp+ph))+.35*sin(i*.73+t*sp*.6+ph)));return[x+cos(a+.02*sin(t+i))*q,y+sin(a+.02*sin(t+i))*q]}));fill(c)};
  for(let i=0;i<loops;i++){const a=rand(seed*7+i*3)*TAU+t*.02,k=.5+.5*sin(t*.55+i*2.1+seed);if(k<.12)continue;at(x+cos(a)*r*.985,y+sin(a)*r*.985,a+PI/2);const w=r*(.07+.06*rand(i+seed)),h=r*(.1+.13*rand(i+seed+4))*k;g.beginPath();g.ellipse(0,0,w,h,0,PI,TAU);pen(p.o,r*.034);g.beginPath();g.ellipse(0,0,w,h,0,PI,TAU);pen(p.m,r*.016);done()}
  if(fl&&r>36)for(let i=0;i<n;i++){const a=i/n*TAU+t*.03,L=r*(.05+.13*rand(seed*5+i)**2)*(.75+.25*sin(t*2.4+i*1.7))*fl,b=.35+.25*sin(t*1.7+i);at(x+cos(a)*r*.985,y+sin(a)*r*.985,a+PI/2);const w=r*.052;g.beginPath();g.moveTo(-w,r*.03);g.quadraticCurveTo(-w*.4,-L*.6,L*b,-L);g.quadraticCurveTo(w*.9,-L*.35,w,r*.03);g.closePath();fill(i%3?p.e:p.o);done()}
  vien(1.035,.05,p.o,1.6,seed);vien(1.0,.045,p.e,2.1,seed+2);dot(x,y,r*.975,p.b);
  clip(()=>g.arc(x,y,r*.975,0,TAU),()=>{
    dot(x-r*.16,y-r*.2,r*.86,mix(p.b,p.m,.4));dot(x-r*.24,y-r*.3,r*.58,mix(p.b,p.m,.72));
    for(let i=0;i<(r>40?30:0);i++){const la=(rand(seed+i*5)-.5)*2.6,l0=rand(seed*9+i)*TAU+t*spin*TAU*(1-.25*sin(la)**2),L=.45+.8*rand(i+seed*2),W2=.022+.05*rand(i*3+seed)**2,A=[],B=[];for(let j=0;j<=12;j++){const u=j/12,lo=l0+L*u,z=cos(la)*cos(lo);if(z<.03)continue;const f=q=>{const l2=la+.035*sin(u*5+i+t*.5)+q*W2*sin(u*PI)**.7,X=cos(l2)*sin(lo),Y=sin(l2);return[x+(X*cos(tilt)-Y*sin(tilt))*r*.95,y+(X*sin(tilt)+Y*cos(tilt))*r*.95]};A.push(f(-1));B.unshift(f(1))}if(A.length<3)continue;poly([...A,...B],i%4===0?p.h:i%4===1?p.m:mix(p.d,p.b,i%4===2?.25:.6))}
    for(let i=0;i<cells;i++){const la=Math.asin(clamp(2*(i+.5)/cells-1,-1,1))*.96,lo=(i*2.39996+rand(seed+i)*.5+t*spin*TAU*(1-.25*sin(la)**2)),z=cos(la)*cos(lo);if(z<.06)continue;
      let X=cos(la)*sin(lo),Y=sin(la);[X,Y]=[X*cos(tilt)-Y*sin(tilt),X*sin(tilt)+Y*cos(tilt)];const q=r*(.04+.115*rand(seed*3+i*7)**1.6),a=atan2(Y,X),px=x+X*r*.95,py=y+Y*r*.95,ty=i%5;g.save();fade(min(1,z*3.2));
      if(ty===0){oval(px,py,q*1.25*z,q*1.25,p.d,a);oval(px+q*.12,py+q*.1,q*.95*z,q*.95,mix(p.d,p.b,.5),a)}
      else if(ty===1){oval(px,py,q*1.2*z,q*1.2,p.h,a);oval(px,py,q*.72*z,q*.72,p.m,a)}
      else if(ty===2){g.beginPath();g.ellipse(px,py,q*z+.1,q,a,0,TAU);pen(p.m,r*.02);oval(px,py,q*.35*z,q*.35,p.h,a)}
      else if(ty===3){for(let j=0;j<3;j++)oval(px+(j-1)*q*1.1*cos(tilt)*z,py+(j-1)*q*1.1*sin(tilt)+j%2*q*.3,q*.62*z,q*.34,j%2?p.h:p.m,tilt)}
      else oval(px,py,q*.8*z,q*.8,p.d,a);g.restore()}
    if(shade){g.save();fade(shade);g.beginPath();g.rect(x-r*1.1,y-r*1.1,r*2.2,r*2.2);g.arc(x-r*.2,y-r*.22,r*1.06,0,TAU,true);fill(p.d);g.restore()}
    ring(x,y,r*.955,alpha(p.h,.75),r*.035,PI*.95,PI*1.75);ring(x,y,r*.96,alpha(p.h,.3),r*.02)});
  if(face)face(x,y,r)}
// mặt gắn lên sao. m: vui ngu gian so met
function mat(x,y,r,o={}){const {look=[0,0],mood=0,smile=.7,open=0,k=.15,gap=2.7,shut,dy=0,ma=1,c='#3a0a2a',lid}=o,q=r*k;eyes(x,y+dy,q,{look,mood,gap,shut,bc:c,iris:c,lid,lidc:c});mouth(x,y+dy+q*2.1,q*2.2,{smile,open,c});if(ma)for(const d of[-1,1])oval(x+d*q*2.7,y+dy+q*1.35,q*.7,q*.42,'#ff4d6d66')}
// HÒN BI: thủy tinh, dải màu xoắn bên trong lăn theo rot
function bi(x,y,r,o={}){const {rot=0,gl=1,face,t=T}=o;if(r<=0)return;if(gl){glow(x,y,r*3.1,'#ff9a2a',.55*gl);glow(x,y,r*1.7,'#ffd24a',.6*gl)}
  if(r<9){dot(x,y,r*1.15,'#ff8a1f');dot(x,y,r*.9,'#ffe27a');return}
  dot(x,y,r,'#f0691a');clip(()=>g.arc(x,y,r,0,TAU),()=>{dot(x-r*.07,y-r*.09,r*.93,'#ffa524');dot(x-r*.1,y-r*.14,r*.76,'#ffc53a');
    at(x,y,rot,r/100);for(const [q,c,w] of[[0,'#fff6c9',1],[1.05,'#ff5a2a',.8],[2.1,'#ffffff',.62]]){at(0,0,q,1,w);path('M-96-8C-60-62-18-40 0 0C18 40 60 62 96 8C70 86 16 74-8 22C-28-22-66-30-96-8Z',c);done()}
    for(let i=0;i<9;i++)dot((rand(i+3)-.5)*150,(rand(i+31)-.5)*150,2.5+4*rand(i),'#fff8dd');done();
    g.save();fade(.3);g.beginPath();g.rect(x-r,y-r,2*r,2*r);g.arc(x-r*.22,y-r*.26,r*1.06,0,TAU,true);fill('#c2330f');g.restore();
    ring(x,y,r*.93,'#fff3b0aa',r*.06,.5,1.5)});
  g.save();fade(.95);oval(x-r*.38,y-r*.5,r*.25,r*.13,'#ffffff',-.65);dot(x-r*.68,y-r*.14,r*.055,'#ffffff');g.restore();if(face)face(x,y,r)}
// HẠT VỪNG: sao lùn đỏ của phim. s=1 cao chừng 200px
function vung(x,y,s=1,o={}){const {rot=0,look=[0,0],smile=.7,open=0,mood=0,gl=1,sq=0,shut,hat,t=T,k}=o;const q=.55+.45*sin(t*2.3);if(gl){glow(x,y,260*s,'#ff2f4a',.6*gl);glow(x,y,150*s,'#ff7a3a',(.4+.25*q)*gl)}if(s<.12){oval(x,y,s*70,s*96,'#ff4a35');oval(x-s*14,y-s*20,s*32,s*44,'#ffb067');return}
  at(x,y,rot,s*(1+sq*.25),s*(1-sq*.25));path('M0-104C46-64 74-12 70 34C66 84 34 104 0 104C-34 104-66 84-70 34C-74-12-46-64 0-104Z','#a30f38');path('M-3-97C38-58 62-12 58 30C54 74 28 94-4 95C-36 94-62 76-64 32C-66-10-40-60-3-97Z','#e62a3a');path('M-10-84C16-52 32-14 28 18C22 52-8 66-34 56C-60 40-56-2-42-34C-32-56-20-72-10-84Z','#ff5a3f');
  for(let i=0;i<8;i++)dot(-44+88*rand(i+2),-20+100*rand(i+12),3+4*rand(i+5),i%2?'#ffb35c':'#b81535');path('M-22-58C-34-36-42-14-42 6','#ffd9a0',7);dot(-40,22,4.5,'#ffd9a0');
  eyes(0,14,17,{gap:2.6,look,mood,shut,bc:'#4a0620',iris:'#3a0620'});mouth(0,44,30,{smile,open,c:'#4a0620'});oval(-46,42,9,6,'#ff9a9a88');oval(46,42,9,6,'#ff9a9a88');if(hat)hat();done()}
// ---------- CON HẺM phối cảnh một điểm tụ ----------
const VX=960,VY=452,p3=(X,Y,Z)=>[VX+X/Z,VY+Y/Z],DAT=640;          // Y dương xuống dưới; mặt đất Y=DAT
const q3=(ps,c)=>poly(ps.map(a=>p3(...a)),c);
const HEM={ // tường, cửa sổ sáng, trời, đất, sương xa
 chieu:{w:['#c8436a','#f0803c','#8a3f9a','#e8a83a','#4c57b8','#d95a4a'],win:'#ffe08a',sky:['#33176b','#8a2f8c','#ff7a5a','#ffc26a'],g:['#4a2a72','#7a3a7a'],far:'#b0457e',tr:'#2a1550',lit:.75,la:['#1d5a5e','#2f8f74']},
 trua:{w:['#ffd45e','#5fd0c0','#ff9f80','#8fd66a','#7fb8ff','#ffb347'],win:'#2f6f9a',sky:['#19a8e8','#7fe0f5','#eafbd0'],g:['#e8c98a','#f7e2a8'],far:'#bfeee0',tr:'#23617a',lit:0,la:['#138a5a','#5cc74a']},
 toi:{w:['#2f3f9c','#5a2f96','#1f6a96','#7a2f80','#25508a','#46308c'],win:'#ffd25a',sky:['#0b0b3a','#1f1a6b','#46309a'],g:['#1d1c55','#33307a'],far:'#3a2f8a',tr:'#0d0d38',lit:.8,la:['#0f3f5a','#1a6f6a']},
 sang:{w:['#ff9f8a','#ffcf7a','#8fd6c0','#ffb0b8','#9fc8f0','#ffd98a'],win:'#fff2b8',sky:['#6fc6d8','#c9efd8','#fff0b0','#ffcf90'],g:['#c79aa8','#f0c8a8'],far:'#ffe0b8',tr:'#4a4a80',lit:.35,la:['#1a8a70','#7ccf60']}};
function _hem(key){const C=HEM[key],z=[1,1.45,2.05,2.9,4.1,5.8,8.2];
  // mặt đường
  q3([[-1000,DAT,.8],[1000,DAT,.8],[1000,DAT,9],[-1000,DAT,9]],vgrad(VY,H,C.g[0],C.g[1]));
  for(let i=0;i<15;i++){const a=.9*pow(1.17,i),b=a*1.02;q3([[-1000,DAT,a],[1000,DAT,a],[1000,DAT,b],[-1000,DAT,b]],alpha(dark(C.g[0],.35),.6))}
  for(const X of[-560,-140,300,690])q3([[X-6,DAT,.85],[X+6,DAT,.85],[X+6,DAT,9],[X-6,DAT,9]],alpha(dark(C.g[0],.35),.35));
  for(const d of[-1,1])for(let i=5;i>=0;i--){const a=z[i],b=z[i+1],X=d*1000,k=i/7.5,cc=c=>mix(c,C.far,k*.85),w=cc(C.w[(i*2+(d>0?3:0))%6]),R=j=>rand(i*17+j+(d>0?90:0)),hh=-(560+520*R(1)+90*i),L=(u)=>a*pow(b/a,u);
    q3([[X,DAT,a],[X,hh,a],[X,hh,b],[X,DAT,b]],d<0?w:dark(w,.12));q3([[X,hh,a],[X,hh-34,a*.995],[X,hh-34,b],[X,hh,b]],lite(w,.25));q3([[X-d*40,hh-6,a],[X-d*40,hh+22,a],[X-d*40,hh+22,b],[X-d*40,hh-6,b]],dark(w,.3));
    q3([[X,DAT,a],[X,DAT-46,a],[X,DAT-46,b],[X,DAT,b]],dark(w,.4));
    // tầng trệt: cửa cuốn hoặc cửa gỗ + mái hiên
    const g0=.12,g1=.62;q3([[X,DAT-10,L(g0)],[X,170,L(g0)],[X,170,L(g1)],[X,DAT-10,L(g1)]],dark(w,.5));
    if(R(2)<.55){q3([[X,DAT-10,L(g0+.03)],[X,196,L(g0+.03)],[X,196,L(g1-.03)],[X,DAT-10,L(g1-.03)]],cc(C.lit?lite(C.win,.05):'#3a8aa0'));q3([[X,DAT-10,L(g0+.05)],[X,430,L(g0+.05)],[X,430,L(g1-.05)],[X,DAT-10,L(g1-.05)]],cc(mix(C.win,C.w[2],.55)))}
    else for(let j=0;j<8;j++){const y=200+j*54;q3([[X,y,L(g0+.02)],[X,y+40,L(g0+.02)],[X,y+40,L(g1-.02)],[X,y,L(g1-.02)]],cc(j%2?'#8fa0c8':'#7788b8'))}
    if(R(3)<.75){const cs=[cc(['#ff5a5a','#2fc7a0','#ffc93d'][i%3]),cc('#fff4dc')],N=8;for(let j=0;j<N;j++){const u=g0-.04+(g1-g0+.08)*j/N,v=g0-.04+(g1-g0+.08)*(j+1)/N;q3([[X,120,L(u)],[X,120,L(v)],[X-d*210,214,L(v)],[X-d*210,214,L(u)]],cs[j%2]);q3([[X-d*210,214,L(u)],[X-d*210,214,L(v)],[X-d*210,248,L(v)],[X-d*210,248,L(u)]],dark(cs[j%2],.18))}}
    // các tầng trên
    for(let f=0;f<3;f++){const y0=60-f*330,y1=y0-210;if(y1<hh+40)break;for(const [u,v] of[[.12,.4],[.55,.84]]){const on=R(10+f*3+u*9)<C.lit;q3([[X,y0+12,L(u-.02)],[X,y1-12,L(u-.02)],[X,y1-12,L(v+.02)],[X,y0+12,L(v+.02)]],lite(w,.3));q3([[X,y0,L(u)],[X,y1,L(u)],[X,y1,L(v)],[X,y0,L(v)]],on?cc(C.win):cc(mix(C.tr,w,.25)));q3([[X,y0,L((u+v)/2-.008)],[X,y1,L((u+v)/2-.008)],[X,y1,L((u+v)/2+.008)],[X,y0,L((u+v)/2+.008)]],lite(w,.2));
        if(R(20+f+u*7)<.4)q3([[X-d*70,y0+20,L(u+.02)],[X-d*70,y0+100,L(u+.02)],[X-d*70,y0+100,L(v-.04)],[X-d*70,y0+20,L(v-.04)]],cc('#e8ecff'))}
      if(R(30+f)<.62){const u=.05,v=.93,Y=y0+42;q3([[X,Y,L(u)],[X-d*190,Y,L(u)],[X-d*190,Y,L(v)],[X,Y,L(v)]],dark(w,.35));q3([[X-d*190,Y,L(u)],[X-d*190,Y+26,L(u)],[X-d*190,Y+26,L(v)],[X-d*190,Y,L(v)]],lite(w,.18));const n=12;for(let j=0;j<=n;j++){const q=L(u+(v-u)*j/n);const [x0,yy0]=p3(X-d*190,Y,q),[x1,yy1]=p3(X-d*190,Y-108,q);line(x0,yy0,x1,yy1,cc('#fff1d8'),max(1.5,6/q))}{const [x0,y0b]=p3(X-d*190,Y-108,L(u)),[x1,y1b]=p3(X-d*190,Y-108,L(v));line(x0,y0b,x1,y1b,cc('#fff1d8'),max(2,9/a))}
        for(let j=0;j<4;j++){const q=L(.16+.2*j),[cx,cy]=p3(X-d*150,Y-20,q),rr=54/q;dot(cx,cy-rr*.6,rr,cc(C.la[0]));dot(cx-rr*.4,cy-rr,rr*.7,cc(C.la[1]));for(let h=0;h<5;h++)dot(cx+(rand(h+j*5)-.5)*rr*2,cy-rr*1.3*rand(h*3+j),rr*.2,cc(j%2?'#ff5a9a':'#ffb03a'))}}}
    // bồn nước trên mái
    if(R(5)<.7){const [tx,ty]=p3(X+d*0,hh-34,L(.5)),q=1/L(.5);box(tx-(d>0?0:150*q),ty-170*q,150*q,130*q,cc('#c9d4f0'),30*q);box(tx-(d>0?0:150*q)+16*q,ty-44*q,16*q,44*q,cc('#8c97c4'));box(tx-(d>0?0:150*q)+116*q,ty-44*q,16*q,44*q,cc('#8c97c4'))}
    // chậu cây sát tường
    for(let j=0;j<2;j++){const q=L(.72+.16*j),[cx,cy]=p3(X-d*90,DAT-4,q),k2=1/q;poly([[cx-44*k2,cy-70*k2],[cx+44*k2,cy-70*k2],[cx+32*k2,cy],[cx-32*k2,cy]],cc(j?'#e0603a':'#3aa0c0'));for(let h=0;h<7;h++){const an=-2.6+h*.35;path_leaf(cx,cy-66*k2,an,(110+50*R(h+j))*k2,cc(h%2?C.la[0]:C.la[1]))}}}
  // cột điện + dây
  const [ex,ey]=p3(-800,DAT,1.75),[,et]=p3(-800,-760,1.75);box(ex-10,et,20,ey-et,mix('#6a5a8a',C.tr,.5));box(ex-60,et+40,120,14,mix('#6a5a8a',C.tr,.6));box(ex+12,et+90,46,64,mix('#8a93b8',C.tr,.4),8)}
function path_leaf(x,y,a,l,c){at(x,y,a+PI/2,l/100);path('M0 0Q-26-46 0-100Q26-46 0 0',c);done()}
function troi(key,o={}){const C=HEM[key];bg(...C.sky);if(key==='toi'||key==='chieu')stars({n:80,a:key==='toi'?.9:.45,seed:9});if(key==='chieu'){glow(960,520,900,'#ffb04a',.55);clouds(5,{c:'#ff9a7a',y0:120,y1:330,a:.45,s:.9})}if(key==='trua'){sun(1500,40,90);clouds(5,{y0:60,y1:260,a:.95})}if(key==='sang'){glow(960,430,900,'#fff3a0',.9);clouds(5,{c:'#fff6e0',y0:80,y1:300,a:.8})}if(key==='toi')moon(1190,150,58)}
// hẻm: vẽ troi() trước, rồi vật ở xa (nếu có), rồi hem(). rung = độ rung dây
function hem(key,o={}){const C=HEM[key],{rung=0,phoi=1,t=T}=o;stamp('hem'+key,-60,-480,2040,1620,()=>{g.translate(60,480);_hem(key)});
  // dây điện chăng ngang, dây phơi
  for(let i=0;i<7;i++){const z=1.15+i*.42,a=p3(-1000,-520+i*30,z),b=p3(1000,-600+i*40+60*(i%3),z*1.1),sg=(70+30*rand(i))/z+rung*24*sin(t*38+i*2);curve(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2+sg*2,b[0],b[1],C.tr,max(1.6,6/z))}
  if(phoi){const a=p3(-810,-170,2.3),b=p3(810,-210,2.3);const Q=u=>quad(a,[(a[0]+b[0])/2,a[1]+70+rung*16*sin(t*30)],b,u);curve(a[0],a[1],(a[0]+b[0])/2,a[1]+70+rung*16*sin(t*30),b[0],b[1],C.tr,3);
    ['#ff6a8a','#fff4dc','#ffd24a','#5fd6e0','#ff9a4a','#c9a0ff'].forEach((c,i)=>{const [x,y]=Q(.14+i*.145),s=.42+.04*(i%2);at(x,y,.12*sin(t*1.9+i)*(1+rung*2),s);if(i%3===0){path('M-60 0L60 0L84 60L48 76L44 170H-44L-48 76L-84 60Z',c);path('M10 0H60L84 60L48 76L44 170H14Z',dark(c,.16))}else if(i%3===1){box(-52,0,104,150,c,4);box(12,0,40,150,dark(c,.12),4);box(-52,118,104,12,dark(c,.25))}else{path('M-46 0H46L52 160H12L0 60L-12 160H-52Z',c);path('M8 0H46L52 160H12Z',dark(c,.16))}done()})}}
// ---------- xe số ----------
function banh(x,y,r,a,c='#1c1440'){dot(x,y,r,c);dot(x,y,r*.74,'#4a4378');for(let i=0;i<8;i++){const b=a+i*TAU/8;line(x,y,x+cos(b)*r*.72,y+sin(b)*r*.72,'#cfd3f5',r*.045)}ring(x,y,r*.76,'#e8eaff',r*.07);dot(x,y,r*.17,'#ffd24a')}
function xeSo(x,y,s,o={}){const {rot=0,c='#19b8a6',lat=0,den=0,t=T}=o;at(x,y,lat,s);if(den){g.save();fade(.5);poly([[150,-150],[620,-240],[620,40]],hgrad(150,620,'#fff3b0','#fff3b000'));g.restore()}
  line(-60,-70,-128,-46,'#8a8fb8',12);box(-190,-62,96,20,'#b9bfe0',10);banh(-118,-46,46,rot);banh(132,-46,46,rot);line(132,-46,96,-176,'#c9cff0',13);path('M112-108C150-112 178-84 180-56L166-54C160-76 140-88 112-88Z',c);path('M-166-60C-164-100-128-116-96-108L-92-92C-126-98-148-82-152-56Z',dark(c,.2));
  path('M70-172L104-176L112-92C100-56 60-46 26-50L-30-58L-20-86L44-84C66-90 76-120 70-172Z','#fff4dc');path('M84-174L104-176L112-92C100-56 60-46 26-50L8-52C60-60 92-90 84-174Z','#e0cfb8');path('M-24-54C-50-60-66-70-72-96L-28-92Z',dark(c,.35));box(-46,-66,66,30,'#6a6f9c',9);dot(-10,-50,17,'#9aa0c8');
  path('M-150-118C-110-128-40-126-6-104L-22-78C-60-70-128-84-150-118Z',c);path('M-150-118C-128-84-60-70-22-78L-26-70C-66-60-134-78-150-118Z',dark(c,.3));path('M-156-140C-120-156-40-150-2-132C-2-118-20-112-40-114C-80-118-130-116-156-126Z','#2a1a4a');path('M-150-136C-110-148-50-144-16-132','#5a4a8a',5);
  path('M76-176C70-214 96-232 122-218C132-206 128-186 112-174Z',c);dot(118,-196,14,'#fff3a0');dot(118,-196,8,'#ffffff');line(92,-212,58,-226,'#2a1a4a',11);line(100,-216,110,-246,'#8a8fb8',5);oval(112,-252,14,10,'#cfd3f5',-.2);done()}
// ---------- mèo ----------
function meo(x,y,s,o={}){const {c='#ffb14a',look=[.6,0],xu=0,dir=1,t=T,dau=0}=o;at(x,y,0,s*dir,s);const w=sin(t*2)*.2;g.beginPath();g.moveTo(-52,-26);g.quadraticCurveTo(-130,-30+w*30,-118,-110-xu*40+w*30);pen(xu?dark(c,.05):c,22+xu*20);path('M-66 0C-80-70-40-100 4-92C40-86 48-40 44 0Z',c);path('M10-90C40-84 48-40 44 0H22C28-30 26-66 10-90Z',dark(c,.14));for(let i=0;i<3;i++)curve(-58+i*14,-60-i*10,-44+i*14,-54-i*9,-40+i*16,-40-i*6,dark(c,.3),7);
  if(xu)for(let i=0;i<8;i++){const a=-2.9+i*.24;poly([[-14+cos(a)*56,-48+sin(a)*50],[-14+cos(a+.12)*92,-48+sin(a+.12)*82],[-14+cos(a+.24)*56,-48+sin(a+.24)*50]],c)}
  box(-20,-14,30,16,lite(c,.35),8);box(18,-14,30,16,lite(c,.35),8);at(26,-112,dau);path('M-50-22L-46-78L-14-48Z',c);path('M50-22L46-78L14-48Z',dark(c,.12));path('M-42-34L-40-62L-24-46Z','#ff8a9a');path('M42-34L40-62L24-46Z','#ff8a9a');oval(0,-14,56,46,c);oval(0,6,26,18,lite(c,.55));eyes(0,-20,13,{gap:3.2,look,iris:'#173a3a',c:'#d8ffb0',mood:xu?1:0});poly([[-6,-2],[6,-2],[0,5]],'#ff6a80');curve(-12,9,-6,14,0,7,'#3a1a3a',3.5);curve(12,9,6,14,0,7,'#3a1a3a',3.5);for(const d of[-1,1])for(const q of[-1,1])line(d*24,2+q*3,d*62,-2+q*9,'#ffffffcc',2.5);done();done()}
// ---------- hai võ sĩ của thế hòa: NẶNG (trọng lực) và NÓNG (sức nóng) ----------
function nang(x,y,s,o={}){const {look=[.6,.2],go=0,t=T,mood=-.8}=o;at(x,y,0,s);softShadow(0,8,190,30,.35);
  for(const d of[-1,1])oval(d*84,2,78,30,'#20145e');path('M-160 4C-230-60-220-250-90-300C-20-318 70-312 120-262C200-190 210-50 150 4C80 26-90 26-160 4Z','#3a2a9c');path('M40-306C150-290 220-60 150 4C130 12 110 14 90 16C150-100 120-240 40-306Z','#2a1b78');path('M-150-60C-170-150-140-240-70-268','#7a68e8',14);for(const [a,b,c] of[[-110,-60,26],[-40,-30,16],[90,-70,22],[-130,-170,14]]){dot(a,b,c,'#2a1b78');ring(a,b,c,'#5a48cc',5,2.6,5.4)}
  path('M-150-262C-120-330-40-352 30-344C96-336 140-300 146-262C90-286-90-290-150-262Z','#20145e');eyes(10,-196,30,{gap:2.8,look,mood,bc:'#160c48',lid:.25,lidc:'#3a2a9c'});mouth(10,-128,60,{smile:go?-.5:-.25,open:go?.35:0,c:'#160c48'});if(go)for(let i=0;i<3;i++)curve(-120+i*18,-300-i*6,-128+i*18,-320-i*6,-118+i*18,-336-i*8,'#8fd0ff',7);done()}
function nong(x,y,s,o={}){const {look=[-.6,.2],go=0,t=T,mood=-.4}=o;at(x,y,0,s);softShadow(0,8,180,30,.35);glow(0,-160,330,'#ff8a2a',.55);
  const L=(k,c,ph)=>{g.beginPath();g.moveTo(-150*k,0);const n=9;for(let i=0;i<=n;i++){const a=PI+i/n*PI,h=(i%2?1.28:.96)+.08*sin(t*9+i*2+ph);g.quadraticCurveTo(cos(a-.17)*150*k*1.12,-150*k+sin(a-.17)*150*k*(h+.05)*1.05,cos(a)*150*k*(i%2?1.02:1.06),-150*k+sin(a)*160*k*h)}g.quadraticCurveTo(150*k,20,60*k,24);g.lineTo(-60*k,24);g.quadraticCurveTo(-150*k,20,-150*k,0);g.closePath();fill(c)};for(const d of[-1,1])oval(d*70,20,66,24,'#b81f1a');
  L(1.12,'#e8321f',0);L(.98,'#ff7a1f',1);L(.78,'#ffb52a',2);eyes(-8,-160,29,{gap:2.8,look,mood,bc:'#6a1408',iris:'#5a1208'});mouth(-8,-96,58,{smile:go?.2:.6,open:go?.5:0,c:'#6a1408'});done()}
// ---------- bàn tay trọng lực khổng lồ, chỉ sang phải; dir=-1 để lật ----------
function tayNang(x,y,s,dir=1,bop=0){at(x,y,0,s*dir,s);const A='#5f4ce6',B='#3f2db4',C2='#9a8bff',ng=(a,L,w,dy,b)=>{const q=bop*.05*sin(T*5+dy),x1=-20+cos(a)*L*.55,y1=dy+sin(a)*L*.55,x2=x1+cos(a+b+q)*L*.55,y2=y1+sin(a+b+q)*L*.55;g.beginPath();g.moveTo(-40,dy*.8);g.lineTo(x1,y1);g.lineTo(x2,y2);pen(B,w+12);g.beginPath();g.moveTo(-40,dy*.8);g.lineTo(x1,y1);g.lineTo(x2,y2);pen(A,w);g.beginPath();g.moveTo(-20,dy*.8-w*.22);g.lineTo(x1,y1-w*.24);pen(C2,w*.13);oval(x2+cos(a+b)*w*.18,y2+sin(a+b)*w*.18,w*.3,w*.24,'#cfc6ff',a+b);oval(x1,y1,w*.2,w*.12,B,a+PI/2)};
  path('M-1100-130L-260-112L-230 118L-1100 180Z',B);path('M-1100-130L-260-112L-250-10L-1100 20Z',A);for(let i=0;i<5;i++)curve(-1000+i*150,-128+i*3,-960+i*150,20,-1000+i*150,170-i*10,'#3423a0',10);
  ng(.95,250,66,86,-.75);path('M-250-112C-190-190-20-190 20-110C50-30 40 80-10 130C-80 190-210 170-240 110Z',B);path('M-250-112C-190-190-20-190 20-110C34-60 30-10 10 20C-80 60-200 60-246 30Z',A);
  ng(-.62,270,60,-120,.62);ng(-.24,310,64,-62,.42);ng(.1,310,64,0,.2);ng(.4,270,58,62,-.02);
  box(-330,-138,104,284,'#ffcf4a',22);box(-330,40,104,106,'#e09a2a',22);box(-330,-138,104,26,'#ffe9a0',12);done()}
// hạt hiđrô nhỏ có mặt
function hat(x,y,r,o={}){const {c='#ff5a4a',look=[0,0],smile=.6,open=0,mood=0,rot=0}=o;dot(x+r*.06,y+r*.08,r,dark(c,.35));dot(x,y,r*.96,c);dot(x-r*.18,y-r*.2,r*.62,lite(c,.2));oval(x-r*.42,y-r*.5,r*.2,r*.12,'#ffffffcc',-.6);if(r>20){at(x,y,rot);eyes(0,-r*.05,r*.2,{look,mood});mouth(0,r*.34,r*.5,{smile,open});done()}}
// dép tổ ong, ghế nhựa, chum
function dep(x,y,s,rot=0,c='#ffffff'){at(x,y,rot,s,s*.62);path('M-250 40C-270-60-170-96-20-70C120-90 250-80 262 10C268 90 160 110 0 96C-130 116-240 110-250 40Z',dark(c,.4));path('M-250 14C-270-86-170-122-20-96C120-116 250-106 262-16C268 64 160 84 0 70C-130 90-240 84-250 14Z',c);for(let i=0;i<9;i++)for(let j=0;j<4;j++)dot(-200+i*50,-74+j*36,8,dark(c,.22));path('M-10-120C40-210 170-200 190-96L176 56C120 96 40 96-8 70Z',dark(c,.1));path('M-10-120C40-210 170-200 190-96C120-140 50-146-10-120Z',lite(c,.4));for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(18+i*52,-92+j*36,30,18,dark(c,.36),8);done()}
function ghe(x,y,s,c='#ff4a5a'){at(x,y,0,s);poly([[-70,-130],[-92,0],[-66,0],[-50,-130]],dark(c,.25));poly([[70,-130],[92,0],[66,0],[50,-130]],dark(c,.3));poly([[-46,-130],[-58,-14],[-36,-14],[-28,-130]],c);poly([[46,-130],[58,-14],[36,-14],[28,-130]],dark(c,.12));box(-84,-154,168,30,c,12);box(-84,-154,168,11,lite(c,.35),6);box(-66,-96,132,14,dark(c,.12),4);done()}
function chum(x,y,s,o={}){const {rot=0,khi='#ff7ad0',day=1}=o;at(x,y,rot,s);path('M-92-190C-170-150-176-40-96 40H96C176-40 170-150 92-190Z','#a3502f');path('M30-190C130-160 170-60 96 40H30C110-40 100-140 30-190Z','#7a3526');path('M-120-130C-140-90-136-50-112-12','#e08a56',14);for(let i=0;i<7;i++)curve(-124+i*36,-70,-106+i*36,-92,-88+i*36,-70,'#6a2c24',8);oval(0,-190,102,28,'#7a3526');oval(0,-192,86,20,'#3a1430');if(day){glow(0,-210,170,khi,.8);for(let i=0;i<7;i++)dot(-66+i*22,-200-14*sin(T*2+i*1.3),24,i%2?khi:lite(khi,.3))}done()}
// sàn gạch bông phối cảnh, vẽ sẵn một lần. hy = đường chân trời
function sanGach(key,c,hy=330){stamp('san'+key,-60,hy-10,2040,H-hy+80,()=>{g.translate(60,-hy+10);const F=(u,v)=>{const z=1/(v+.0001);return[960+(u)*z*1,hy+(H+40-hy)*z]};box(-60,hy-10,2040,H,c[0]);
  const S=430;for(let r=0;r<14;r++){const v0=1+r*.62;for(let k=-1-r*2;k<=1+r*2;k++){const Q=(a,b)=>{const v=v0+b*.62,z=1/v;return[960+(k+a-.5)*S*1.55*z*1.0*1.6,hy+(H+140-hy)*z]};if(Q(1,0)[0]<-80||Q(0,0)[0]>2000)continue;const q=min(1,r/13),m=x=>mix(x,c[4],q*.8),py=(P2,cc)=>poly(P2.map(p=>Q(...p)),m(cc));
    py([[0,0],[1,0],[1,1],[0,1]],(r+k)%2?c[1]:c[0]);py([[.5,.06],[.94,.5],[.5,.94],[.06,.5]],c[2]);py([[.5,.2],[.8,.5],[.5,.8],[.2,.5]],(r+k)%2?c[0]:c[1]);py([[.5,.32],[.58,.42],[.68,.5],[.58,.58],[.5,.68],[.42,.58],[.32,.5],[.42,.42]],c[3]);for(const [a,b] of[[0,0],[1,0],[0,1],[1,1]]){const da=a?-1:1,db=b?-1:1;py([[a,b],[a+da*.24,b],[a+da*.16,b+db*.16],[a,b+db*.24]],c[3])}
    const A=Q(0,0),B=Q(1,0),D=Q(0,1);line(...A,...B,m(dark(c[0],.35)),5/v0+1);line(...A,...D,m(dark(c[0],.35)),5/v0+1)}}})}
const GACH={chieu:['#7a2f86','#b8457e','#ffb84a','#ffe3b0','#ff9a6a'],dem:['#1d3f86','#2a63a8','#ff8a5a','#d8f0ff','#5a3f9c']};
// bokeh nền
function bokeh(n,cs,o={}){const {seed=1,y0=0,y1=500,r=90,a=.4}=o;for(let i=0;i<n;i++){g.save();fade(a*(.4+.6*rand(seed+i)));dot(1920*rand(seed+i*3)+20*sin(T*.4+i),lerp(y0,y1,rand(seed+i*7)),r*(.3+.8*rand(seed+i*11)),cs[i%cs.length]);g.restore()}}
// mây cuộn kiểu dải tròn (tinh vân), khối phẳng
function mayCuon(x,y,s,c,o={}){const {seed=1,n=9,t=T,hi=lite(c,.18)}=o;at(x,y,o.rot||0,s,s*(o.sy||1));for(let k=0;k<2;k++){for(let i=0;i<n;i++){const u=i/(n-1)*2-1,rr=(120*(1-u*u*.65)+46*rand(seed+i))*(k?.74:1);dot(u*330-(k?16:0),-40*(1-u*u)+22*sin(i*2.1+seed+t*.5)-(k?18:0),rr,k?hi:c)}}done()}
// cây muôi / gáo
function gao(x,y,rot,s,o={}){at(x,y,rot,s);box(-10,-300,20,300,'#c98a4a',10);box(2,-300,8,300,'#9a6030',6);path('M-70 0H70C70 60 40 84 0 84C-40 84-70 60-70 0Z','#c9d0ee');path('M10 0H70C70 60 40 84 10 84C40 50 40 20 10 0Z','#969ec8');oval(0,0,70,16,'#7880b0');if(o.khi){for(let i=0;i<5;i++)dot(-46+i*23,-8-8*sin(T*3+i),24,i%2?o.khi:lite(o.khi,.3))}done()}
// quả cầu đỏ khổng lồ mép mờ: nhiều lớp sương chồng nhau
function saoMo(x,y,r,o={}){const {t=T,a=1,pal=SAO.khong}=o;for(let i=6;i>=1;i--){g.save();fade(a*.17);blob(x,y,r*(1+i*.035),i%2?pal.e:'#ff7a5a',{n:26,amp:.018,seed:i*3,t,sp:.25});g.restore()}sao(x,y,r,pal,{halo:1.35,ga:.5,fl:1.3,cells:34,spin:.012,seed:4,loops:5,...o})}

// ---------- tiện ích cảnh ----------
const xAt=(s,a,b,e=inOut)=>seg(s.t,s.at(a)-.12,s.at(b)-.05,e);                  // 0→1 giữa hai cụm từ
function nay(u,l){for(const [d,h] of l){if(u<0)return h;if(u<d){const k=u/d;return 4*h*k*(1-k)}u-=d}return 0}   // độ cao khi nảy
function hemXa(key,x,y,k,phu,a=.35){camera(x,y,k);troi(key);hem(key,{phoi:0});done();dim(a,phu)}                    // hẻm phóng to làm nền xa
function thuocDo(x,y0,y1,n,p,c='#fff6c9'){const k=outCubic(p),y=lerp(y0,y1,k);line(x,y0,x,y,c,7);for(let i=0;i<=n;i++){const yy=lerp(y0,y1,i/n);if((yy-y)*(y1<y0?1:-1)<-1)continue;line(x-(i===0||i===n?26:14),yy,x+(i===0||i===n?26:14),yy,c,6)}}
function flash(u,d=.35,a=.9,c='#ffffff'){if(u>=0&&u<d)dim(a*(1-u/d),c)}
function tui(o={}){const {mo=0,gl=0,vo=0}=o;return()=>{curve(-50,24,10,60,58,96,'#7a3b2a',11);if(gl)glow(56,122,90,'#ff4a4a',.55*gl);at(56,96,.05+vo*.12*sin(T*22),1-.04*vo);path('M-44 0H44L52 58Q0 84-52 58Z','#c9743a');path('M12 0H44L52 58Q36 68 18 70Z','#a3552c');if(gl)oval(0,40,24,18,alpha('#ff6a4a',.5*gl));path(mo>.5?'M-46 2L-40-34L40-34L46 2Z':'M-46-4H46L38 30Q0 46-38 30Z','#e08f4a');if(mo<=.5)dot(0,26,6,'#ffe08a');done()}}
function maiNha(y,c,seed=1,dx=0){for(let i=-1;i<13;i++){const x=i*170-dx%170,h=60+120*rand(seed+i),w=172;box(x,y-h,w,h+500,i%2?c:dark(c,.12));poly([[x-10,y-h],[x+w/2,y-h-44-30*rand(i+seed*2)],[x+w+10,y-h]],dark(c,.3));if(i%3===0){box(x+30,y-h-70,54,46,lite(c,.16),12);line(x+40,y-h-26,x+40,y-h,dark(c,.3),6);line(x+74,y-h-26,x+74,y-h,dark(c,.3),6)}for(let j=0;j<2;j++)box(x+26+j*70,y-h+34,42,54,rand(i*3+j+seed)<.6?'#ffd98a':dark(c,.35),4);if(i%4===2){line(x+120,y-h-20,x+120,y-h-150,dark(c,.35),6);for(let j=0;j<4;j++)line(x+90+j*4,y-h-140+j*24,x+150-j*4,y-h-140+j*24,dark(c,.35),5)}}}
// người với tay chạm đúng điểm toàn cục: tr = tay thuận (bên hướng mặt), tl = tay kia
function nguoi(i,x,y,s,o={}){const d=o.dir||1,q=(P,vx)=>{if(!P)return undefined;const a=(P[0]-x)/(s*d)-vx,b=(P[1]-y)/s+92+84,L=hypot(a,b),k=L>84?84/L:1;return[vx+a*k,-84+b*k]};folk(i,x,y,s,{...o,rh:q(o.tr,36)||o.rh,lh:q(o.tl,-36)||o.lh})}
const BA={skin:'#ffc79a',hair:'#d9dcf0',top:'#1fa08a',leg:'#3a1f6e'};
function xu(k=1){for(let i=0;i<7;i++)curve(-54+i*18,-214,-62+i*20,-240-10*k,-74+i*25+6*sin(T*5+i),-262-22*rand(i+2)*k,'#d9dcf0',7);for(let i=0;i<5;i++)dot(-34+i*20,-150+26*rand(i+4),5+4*rand(i),'#3a2a5a77')}

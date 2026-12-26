// ===== NỀN: Trái Đất nhìn từ quỹ đạo, bầu trời, quỹ đạo 3 chiều, lãnh nguyên =====
const BM={dem:{sea:'#16365c',land:'#24607a',li:'#3f8c9c',may:'#5b8fb4',atm:'#53e0e6',sky:['#1c4468','#122a49','#0b1830']},
 ngay:{sea:'#1f97e6',land:'#58c56e',li:'#a5e07c',may:'#ffffff',atm:'#c5f6ff',sky:['#2f7fbd','#1c4f86','#122f58']},
 hoang:{sea:'#40509e',land:'#8a5b9c',li:'#d5809a',may:'#ffc2a0',atm:'#ffab6b',sky:['#e2705a','#6d4a86','#25305f']},
 tuyet:{sea:'#2c6f9e',land:'#dcecf5',li:'#ffffff',may:'#f4fbff',atm:'#9fe8f5',sky:['#2d6488','#1b3e60','#10233f']},
 ngoc:{sea:'#12a8b8',land:'#f2cf7c',li:'#ffe7ad',may:'#ffffff',atm:'#d5fff5',sky:['#1f8ba6','#17567f','#10305a']},
 cam:{sea:'#c4502c',land:'#ff9a4a',li:'#ffc27a',may:'#ffe3bd',atm:'#ffe08a',sky:['#f2894a','#a83c4a','#46204e']}};
const troi=(b,o={})=>{const p=BM[b]||BM.dem;bg(...(o.c||p.sky));if(o.dai!==0){for(let i=0;i<4;i++)glow(200+i*520,170+230*rand(i+(o.seed||1)),460+160*rand(i+4),p.atm,.13)}stars({n:o.n||120,seed:o.seed||1,dx:o.dx||0,dy:o.dy||0,a:o.a??.9,c:['#ffffff','#ffe2b0','#bfe6ff']})};
// mép Trái Đất: y = đỉnh cong tại x; spin làm mặt đất trôi
function vanh(o={}){const {x=960,y=760,R=2600,spin=T*.012,b='dem',may=1,n=15,den=0,atm=1,seed=1}=o,p=BM[b],cy=y+R;
  if(atm){dot(x,cy,R*1.055,rgrad(x,cy,R*.985,R*1.055,alpha(p.atm,.85),alpha(p.atm,.28),alpha(p.atm,0)))}
  clip(()=>g.arc(x,cy,R,0,TAU),()=>{dot(x,cy,R,p.sea);const span=1.15;
    for(let i=0;i<n;i++){const a=(frac(rand(seed+i*3.3)+spin)-.5)*span,d=pow(rand(seed+i*5.1),1.3)*.34,rr=R*(1-d*.55),k=R/2600*(1.1+1.6*d+rand(i+seed)*.9),sq=.16+d*1.7;if(abs(a)>.56)continue;at(x+sin(a)*rr,cy-cos(a)*rr,a,k*1.25,k*min(1,sq));path(_LAND[i%4],p.land);save();fade(.5);g.translate(-7,-9);g.scale(.8,.8);path(_LAND[i%4],p.li);done();
      if(den)for(let j=0;j<9;j++)dot((rand(i*7+j)-.5)*150-(i%4===1?-90:0),(rand(i*3+j*2)-.5)*110,3.2,j%3?'#ffd36b':'#fff3c0');done()}
    if(may)for(let i=0;i<26;i++){const a=(frac(rand(seed+i*7.7)+spin*1.35)-.5)*span,d=pow(rand(seed+i*2.9),1.2)*.33,rr=R*(1-d*.55);if(abs(a)>.56)continue;at(x+sin(a)*rr,cy-cos(a)*rr,a,R/2600*(1+d*2),R/2600*(.35+d*1.9));save();fade(.75*may);box(-110,-12,220,24,p.may,12);box(-60,-28,130,24,p.may,12);box(-20,2,160,20,p.may,10);done();done()}
    ring(x,cy,R-10*R/2600,alpha(p.atm,.7),20*R/2600);ring(x,cy,R-46*R/2600,alpha(p.atm,.22),56*R/2600)})}
function cau(x,y,r,o={}){const {b='ngay',spin=T*.03,may=1}=o,p=BM[b];earth(x,y,r,{sea:p.sea,land:p.land,atmo:p.atm,spin,clouds:may,...o})}
// quỹ đạo: nghiêng inc, xoay node, nhìn từ góc tilt. Trả [x,y,z], z>0 là phía trước
const qd=(cx,cy,R,inc,node=0,tilt=.35)=>ph=>{let x=cos(ph),y=0,z=sin(ph);[y,z]=[-z*sin(inc),z*cos(inc)];[x,z]=[x*cos(node)+z*sin(node),-x*sin(node)+z*cos(node)];[y,z]=[y*cos(tilt)+z*sin(tilt),-y*sin(tilt)+z*cos(tilt)];return[cx+x*R,cy+y*R,z]};
function vong(f,c,w,o={}){const {truoc=1,a=0,b=TAU,che,dash}=o,n=max(6,floor(110*(b-a)/TAU));save();g.lineCap='butt';if(dash)g.setLineDash(dash);g.beginPath();let on=false;for(let i=0;i<=n;i++){const p=f(a+(b-a)*i/n);if((p[2]>=0)===!!truoc){on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=true}else on=false}pen(c,w);g.setLineDash([]);done()}
// ---------- cực quang ----------
function cq(y,o={}){const {c='#5dffc0',c2='#3cb7ff',a=.55,h=360,n=46,seed=1,x0=-60,w=2040}=o;for(let i=0;i<n;i++){const u=i/n,x=x0+u*w,yy=y+70*sin(u*7+T*.35+seed)+34*sin(u*17-T*.5),hh=h*(.55+.45*sin(u*23+T*.9+seed)**2),ww=w/n+2;save();fade(a*(.5+.5*sin(u*11+T*.6)**2));g.fillStyle=vgrad(yy-hh,yy,alpha(c2,0),alpha(c,.55),c,alpha(c,0));g.fillRect(x,yy-hh,ww,hh);done()}}
// ---------- TUẦN LỘC: gốc ở chân trước, cao khoảng 330 kể cả sừng ----------
function dauTL(x,y,s,o={}){const {nhai=1,look=[.3,.2],shut,rot=0,mieng=1,c='#8a6553'}=o,j=nhai*sin(T*7.5)*5;at(x,y,rot,s);
  for(const d of[1,-1]){const cc=d>0?'#c9a37a':'#e7c79c';at(d*8-10,-58,d*.12);path('M0 0C-20-40-66-60-62-120',cc,11);path('M-34-54C-60-54-78-66-88-86',cc,9);path('M-56-88C-74-96-80-110-80-128',cc,8);path('M-10-26C16-54 26-84 14-122',cc,10);path('M20-76C36-84 44-96 46-112',cc,8);done()}
  oval(-46,-34,30,13,dark(c,.2),.45);oval(-44,-34,18,7,'#d9a08c',.45);
  path('M-40-44C-20-72 34-66 52-34L96 6C108 24 96 40 78 42L20 40C-20 40-52 10-40-44Z',c);
  save();g.translate(0,j);path('M24 38C44 46 74 46 86 36C88 58 62 66 44 58Z','#cbb09b');done();
  path('M56-28L96 6C108 24 96 40 78 42L54 40C44 18 46-8 56-28Z','#e6d3c0');oval(94,14,12,9,'#3a2730');mieng&&curve(52,34+j*.4,70,42+j,88,34+j*.4,'#3a2730',4);
  if(nhai)for(let i=0;i<3;i++)curve(88,34+j,102+i*8,40+i*8+j,104+i*4,56+i*7+j,'#8fae6a',4);
  eye(12,-22,13,{look,shut:shut??blink(T,x*.003),iris:'#24141c'});curve(-4,-40,12,-46,26,-36,dark(c,.4),5);done()}
function tuanLoc(x,y,s,o={}){const {dir=1,ng=0,c='#8a6553',nhai=1,look,shut}=o,w=T*1.2+x;at(x,y,0,s*dir,s);softShadow(-60,4,150,18,.3);
  for(const[a,d]of[[-150,1],[14,1],[-120,0],[-8,0]]){const cc=d?dark(c,.35):c;path(`M${a-13} ${-120}L${a-9} ${-60}L${a-11} -8H${a+11}L${a+8} ${-60}L${a+15} ${-120}Z`,cc);box(a-14,-12,28,14,'#2c1c26',4);box(a-10,-40,20,12,d?'#a8988c':'#d8c8b8',4)}
  path('M-178-150C-184-206-130-214-60-206C0-202 34-206 44-172C48-128 20-100-30-100H-140C-168-104-176-122-178-150Z',c);path('M-170-128C-120-104-20-104 40-138C30-110 10-100-30-100H-140C-160-104-168-112-170-128Z','#cbb09b');oval(-182,-170,14,22,'#efe2d2',.5);
  path('M-6-196C24-232 40-250 60-262L96-226C78-190 60-160 36-140C10-140-10-160-6-196Z','#b99d8a');path('M26-170C40-190 60-214 84-232L96-226C78-190 60-160 36-140Z','#efe2d2');
  dauTL(86,-262+4*sin(w),.74,{nhai,look,shut,rot:ng,c});done()}
// lãnh nguyên đêm hoặc sáng, chân trời tại y
function langNguyen(y,o={}){const {b=0,dx=0}=o,A=b?['#f7c9b8','#d99ab4','#8f7fb8']:['#3d6e98','#2a4f7c','#1a335a'];hills(y-60,A[2],{amp:36,seed:31,n:6,dx:dx*.3});hills(y-10,A[1],{amp:44,seed:12,n:7,dx:dx*.6});hills(y+60,A[0],{amp:26,seed:5,n:6,dx});
  for(let i=0;i<20;i++){const xx=((rand(i*3+2)*2300-dx*1.0)%2300+2300)%2300-180,yy=y+110+rand(i+7)*240;for(let j=0;j<4;j++)curve(xx+j*8,yy,xx+j*8+6*(j-1.5),yy-22,xx+j*8+16*(j-1.5),yy-34-10*rand(i+j),b?'#7a4a6a':'#122743',4)}
  for(let i=0;i<12;i++){save();fade(.5);oval(((rand(i*5+1)*2300-dx)%2300+2300)%2300-180,y+130+rand(i+3)*260,130+90*rand(i),10,b?'#ffe6d8':'#6ea3c6');done()}}

// Đạo cụ giấy
const IM=id=>document.getElementById(id);
// ---- vương miện: miếng giấy vàng viền kem, treo chỉ
let CRW;function mkCrown(){const c=new OffscreenCanvas(420,360),o=g,src=IM('em');const wh=new OffscreenCanvas(320,266),q=wh.getContext('2d');q.drawImage(src,0,0,320,266,0,0,320,266);q.globalCompositeOperation='source-in';q.fillStyle='#FFFDF4';q.fillRect(0,0,320,266);
  const gd=new OffscreenCanvas(320,266),p=gd.getContext('2d');p.drawImage(src,0,0,320,266,0,0,320,266);p.globalCompositeOperation='source-in';const l=p.createLinearGradient(0,0,60,266);l.addColorStop(0,'#FFC23A');l.addColorStop(.55,'#FBA616');l.addColorStop(1,'#EE8A08');p.fillStyle=l;p.fillRect(0,0,320,266);
  g=c.getContext('2d');for(let i=0;i<30;i++){const a=i/30*TAU;g.drawImage(wh,50+Math.cos(a)*19,50+Math.sin(a)*19)}for(let i=0;i<20;i++){const a=i/20*TAU;g.drawImage(wh,50+Math.cos(a)*10,50+Math.sin(a)*10)}g.drawImage(gd,50,50);g=o;CRW=c}
function crownAt(x,y,w,r=0,sx=1,sy=1){const k=w/300;at(x,y,[k*sx,k*sy],r,()=>{shadow(9,.42);g.drawImage(CRW,-207,-313)})} // y = chân vương miện
// ---- màn nhung bằng giấy gấp nếp: c 0 mở … 1 khép
const DR={};function drapeHalf(){if(!DR.c){const c=new OffscreenCanvas(640,H+40),o=g;g=c.getContext('2d');const n=9;for(let i=0;i<n;i++){const x=i*64+20;pa([[x-30,-20],[x+58,-20],[x+66,H-60+(i%2)*26],[x+18,H-20+(i%2)*20],[x-36,H-60]],{fill:i%2?RED:shade(RED,-.14),e:13,sa:.5})}stitch([[10,H-110],[600,H-110]],YE,{w:9,dash:[26,16]});g=o;DR.c=c}return DR.c}
function drape(c){const k=lp(.16,1,c),h=drapeHalf();if(c<=.001)return;g.save();shadow(30,.5);const w=600*k,off=(1-c)*-150;g.drawImage(h,off,0,w,H+40);g.translate(W,0);g.scale(-1,1);g.drawImage(h,off,0,w,H+40);g.restore()}
// ---- nền sàn sách nổi: mép sau sàn y, gáy giữa
function floor(c,y=GY-46,o={}){pa([[-90,y],[W+90,y],[W+90,H+90],[-90,H+90]],{fill:c,e:o.e==null?12:o.e,sa:.4});if(o.st!==0)stitch([[-60,y+20],[W+60,y+20]],o.st||'#FFF3D6',{w:4});
  if(o.front!==0){const f=[];for(let i=0;i<=9;i++)f.push(...arcP(-30+i*130,1580,68,46,Math.PI,TAU,8));pa([...f,[W+90,H+90],[-90,H+90]],{fill:shade(c,-.16),e:12});stitch([[-60,1622],[W+60,1622]],shade(c,.45),{w:4})}
  if(o.pages!==0){for(let i=0;i<4;i++)pa([[-90,1700+i*30],[540,1716+i*30],[W+90,1700+i*30],[W+90,H+90],[-90,H+90]],{fill:i%2?PAPER:CREAM,e:4,sa:.25})}}
const cloudP=(x,y,s)=>crv([[-90,30],[-104,-6],[-66,-34],[-34,-66],[16,-60],[46,-34],[92,-26],[104,10],[86,32],[0,36],[-90,30]].map(q=>[x+q[0]*s,y+q[1]*s]),6);
const cloud=(x,y,s,o)=>pa(cloudP(x,y,s),{fill:PAPER,e:9,...o});
const hill=(y,a,c,sd,o={})=>pa([...crv([0,1,2,3,4,5,6].map(i=>[-120+i*220,y-hash(sd,i)*a]),12),[W+120,H+90],[-120,H+90]],{fill:c,e:11,...o});
function rays(x,y,r0,r1,n,c,rot=0,o={}){for(let i=0;i<n;i++){const a=rot+i/n*TAU,d=TAU/n*.26;pa([[x+Math.cos(a-d)*r0,y+Math.sin(a-d)*r0],[x+Math.cos(a-d)*r1,y+Math.sin(a-d)*r1],[x+Math.cos(a+d)*r1,y+Math.sin(a+d)*r1],[x+Math.cos(a+d)*r0,y+Math.sin(a+d)*r0]],{fill:c,e:3,...o})}}
function burst(x,y,c1,c2,n=14,rot=0){sheet(c1);for(let i=0;i<n;i++){const a=rot+i/n*TAU,d=TAU/n/4;pa([[x,y],[x+Math.cos(a-d)*2400,y+Math.sin(a-d)*2400],[x+Math.cos(a+d)*2400,y+Math.sin(a+d)*2400]],{fill:c2,e:5,sa:.22,rim:0})}}
function sun(x,y,r,rot=T*.25){rays(x,y,r*1.1,r*1.55,12,OR,rot);circ(x,y,r,{fill:YE,e:8});}
// ---- que kem
function stick(x1,y1,x2,y2,w=26,o={}){const a=Math.atan2(y2-y1,x2-x1),l=Math.hypot(x2-x1,y2-y1);at(x1,y1,1,a,()=>box(-w/2,-w/2,l+w,w,w/2,{fill:WOOD,t:'w',e:6,...o}))}
function peg(x,y,s=1,r=0){at(x,y,s,r,()=>{pa([[-15,-44],[-3,-44],[-2,30],[-11,34]],{fill:WOOD,t:'w',e:5});pa([[3,-44],[15,-44],[11,34],[2,30]],{fill:shade(WOOD,-.1),t:'w',e:5});ln(-13,-8,13,-8,{c:'#8C8A86',w:6,e:2})})}
function tape(x,y,w,r,c='#FFE08A',k=1){if(k<=0)return;at(x,y,[k,1],r,()=>{const h=44,P=[[-w/2,-h/2]];P.push([w/2,-h/2]);for(let i=1;i<=5;i++)P.push([w/2+(i%2?-8:0),-h/2+i*h/5]);P.push([-w/2,h/2]);for(let i=1;i<=4;i++)P.push([-w/2+(i%2?8:0),h/2-i*h/5]);pa(P,{fill:c,a:.86,e:3,sa:.2});for(let i=-2;i<=2;i++)ln(i*w*.18-6,-h/2+3,i*w*.18+6,h/2-3,{c:'rgba(255,255,255,.5)',w:5,cap:'butt'})})}
function egg(x,y,s,c=PAPER,r=0,fc=1){at(x,y,s,r,()=>{const P=[];for(let i=0;i<26;i++){const a=i/26*TAU,yy=-Math.cos(a);P.push([Math.sin(a)*40*(1-.13*Math.cos(a)*1),yy*52])}pa(P,{fill:c,e:5});if(fc===1){for(const d of[-1,1]){g.fillStyle=INK;g.beginPath();g.ellipse(d*12,2,4.4,5.4,0,0,TAU);g.fill()}cur([[-7,14],[0,19],[7,14]],{w:4})}else if(fc===2){for(const d of[-1,1])circ(d*12,0,8,{fill:'#fff',e:0,n:14}),circ(d*12,2,4,{fill:INK,e:0,rim:0,n:10});pa(disc(0,20,6,12),{fill:INK,e:0,rim:0})}})}
function chick(x,y,s,hat=1,sd=0){at(x,y,s,0,()=>{const j=Math.abs(Math.sin(T*7+sd))*8;g.translate(0,-j);for(const d of[-1,1])st([[d*12,-6],[d*12,j+6],[d*20,j+8]],{c:OR2,w:5});circ(0,-44,42,{fill:YE,e:6});pa(crv([[-14,-40],[-40,-30],[-52,-52-j],[-30,-52],[-14,-40]],5),{fill:'#F2AF2A',e:3});g.fillStyle=INK;for(const d of[4,26]){g.beginPath();g.arc(d,-52,4.6,0,TAU);g.fill()}pa([[10,-44],[32,-40],[12,-34]],{fill:OR2,e:2});if(hat)at(2,-54,.56,0,()=>cap10(62))})}
// giỏ đan giấy: x tâm miệng, y miệng
function basketBack(x,y,w){pa(arcP(x,y,w/2,w*.1,0,TAU,30),{fill:shade(KR2,-.35),t:'k',e:4})}
function basket(x,y,w,h,o={}){const n=7,c=o.c||KR,sag=o.sag||0,X=(u,v)=>x-w/2*(1-v*.2)+w*(1-v*.2)*u,Y=(u,v)=>y+h*v+Math.sin(u*Math.PI)*(w*.1*(1-v*.4)+sag*v*46);
  const E_=[];for(let i=0;i<=16;i++)E_.push([X(i/16,0),Y(i/16,0)]);for(let i=16;i>=0;i--)E_.push([X(i/16,1),Y(i/16,1)]);pa(E_,{fill:shade(c,-.2),t:'k',e:12});
  for(let r=0;r<5;r++)for(let i=0;i<n;i++){const u0=i/n+.008,u1=(i+1)/n-.008,v0=r/5+.012,v1=(r+1)/5-.012;pa([[X(u0,v0),Y(u0,v0)],[X(u1,v0),Y(u1,v0)],[X(u1,v1),Y(u1,v1)],[X(u0,v1),Y(u0,v1)]],{fill:(r+i)%2?c:shade(c,.24),t:'k',e:2.5,rim:2})}
  const q=[];for(let i=0;i<=16;i++)q.push([X(i/16,0),Y(i/16,0)]);st(q,{c:shade(c,-.28),w:24,e:6});st(q,{c:shade(c,.3),w:15,dash:[20,13],cap:'butt'})}
// ---- cửa vòm: x tâm, y chân; op 0..1
function archP(x,y,w,h,n=12){return[[x-w/2,y],...arcP(x,y-h+w/2,w/2,w/2,Math.PI,TAU,n),[x+w/2,y]]}
function door(x,y,w,h,c,op,o={}){pa(archP(x,y+3,w+26,h+13),{fill:o.fr||CREAM,e:7});
  const p=archP(x,y,w,h);pa(p,{fill:op>.02?(o.in||'#FFD766'):shade(c,-.45),e:0,rim:0});
  if(op>.02){g.save();g.clip(pth(p));if(o.rays!==0)for(let i=0;i<9;i++){const a=Math.PI+(i+.5)/9*Math.PI,d=.09;pa([[x,y-h*.2],[x+Math.cos(a-d)*h,y-h*.2+Math.sin(a-d)*h],[x+Math.cos(a+d)*h,y-h*.2+Math.sin(a+d)*h]],{fill:'#FFF0B4',e:0,rim:0})}if(o.inside)o.inside();g.restore();
    }
  st(p,{c:'rgba(60,20,0,.28)',w:6});
  const A_=lp(0,1.95,op),cs=Math.cos(A_),sn=Math.sin(A_),L=p.map(q=>{const u=q[0]-(x-w/2),k=1+u*sn*.0011,my=y-h*.42;return[x-w/2+u*cs,my+(q[1]-my)*k]});
  if(Math.abs(cs)>.03){pa(L,{fill:cs>0?c:shade(c,-.25),e:5+sn*10});const m=(u,v)=>{const X=u*w,k=1+X*sn*.0011,my=y-h*.42;return[x-w/2+X*cs,my+(y-h*v-my)*k]};
    if(cs>0){st([m(.18,.12),m(.82,.12),m(.82,.42),m(.18,.42)],{c:shade(c,-.22),w:5,close:true});st([m(.18,.5),m(.82,.5),m(.82,.72),m(.18,.72)],{c:shade(c,-.22),w:5,close:true});const k=m(.86,.46);brad(k[0],k[1],w*.045+3)}}}
// ---- toà nhà pop-up: chân y, k dựng 0..1
function tower(x,y,w,h,c,k,o={}){if(k<=.01)return;const roof=o.roof||'tri';at(x,y,[1+(1-cl(k))*.06,Math.max(.03,k)],0,()=>{
  if(o.flag!==0){ln(0,-h-(roof==='tri'?w*.5:roof==='dome'?w*.42:10),0,-h-(roof==='flat'?90:w*.5+78),{w:7,c:KR2,e:3});const fy=-h-(roof==='flat'?90:w*.5+78),f=Math.sin(T*6+x)*5;pa([[2,fy],[58,fy+14+f],[2,fy+36]],{fill:o.fc||YE,e:4})}
  card(-w/2,-h,w,h,{fill:c,e:10,j:3,sd:w|0});
  if(roof==='tri')pa([[-w/2-20,-h+6],[0,-h-w*.52],[w/2+20,-h+6]],{fill:o.rc||shade(c,-.3),e:8});
  else if(roof==='dome'){pa([...arcP(0,-h+4,w*.42,w*.44,Math.PI,TAU,18)],{fill:o.rc||shade(c,-.3),e:7});box(-w/2-14,-h-8,w+28,24,4,{fill:shade(c,.35),e:6})}
  else{for(let i=0;i<4;i++)card(-w/2-8+i*(w+16)/3.82,-h-26,(w+16)/6,34,{fill:o.rc||shade(c,-.3),e:4,j:2});box(-w/2-12,-h-2,w+24,20,3,{fill:shade(c,.35),e:5})}
  const cols=o.cols||2,rows=o.rows==null?2:o.rows,dh=o.dh||h*.42;for(let r=0;r<rows;r++)for(let i=0;i<cols;i++){const ww=w*.2,xx=(i-(cols-1)/2)*w*.38,yy=-h+34+r*(h-dh-40)/Math.max(1,rows);box(xx-ww/2,yy,ww,ww*1.25,ww*.4,{fill:o.lit===0?shade(c,-.4):'#FFE28A',e:0});ln(xx,yy+2,xx,yy+ww*1.25-2,{w:3,c:shade(c,-.3)})}
  if(o.door!==0)door(0,0,w*.44,dh,o.dc||shade(c,-.32),o.op==null?1:o.op);if(o.sign)lab(o.sign,0,-dh-34,o.sz||36,{bg:CREAM,e:5})})}
// chồng sách: y đáy
function books(x,y,n,w,o={}){const C=o.c||[BL,OR,GR,RED,YE];let yy=y;for(let i=0;i<n;i++){const h=o.h||34,ww=w*(.86+hash(i,o.sd||1)*.2),dx=(hash(i,8,o.sd||1)-.5)*w*.12;yy-=h;box(x+dx-ww/2,yy,ww,h-2,6,{fill:C[i%C.length],e:6});box(x+dx-ww/2+10,yy+7,ww-22,h-16,2,{fill:PAPER,e:0});ln(x+dx-ww/2+12,yy+h/2,x+dx+ww/2-14,yy+h/2,{c:'rgba(120,90,60,.35)',w:2});box(x+dx-ww/2,yy,16,h-2,5,{fill:shade(C[i%C.length],-.15),e:0})}return yy}
function conf(x,y,t0,n,o={}){const u=T-t0;if(u<0||u>(o.d||1.6))return;for(let i=0;i<n;i++){const a=(o.a0==null?-Math.PI:o.a0)+(o.sp||Math.PI)*hash(i,1,n),v=(o.v||900)*(.45+hash(i,2,n)*.75),xx=x+Math.cos(a)*v*u*(1-u*.25),yy=y+Math.sin(a)*v*u+900*u*u;at(xx,yy,[Math.cos(T*9+i),1],i+T*4,()=>pa(i%3?[[-9,-13],[9,-11],[8,13],[-9,11]]:disc(0,0,10,10),{fill:[OR,BL,RED,YE,LF,PAPER][i%6],e:3,a:cl(((o.d||1.6)-u)*3)}))}}
function starP(x,y,r,k=.45,n=5,rot=-Math.PI/2){const P=[];for(let i=0;i<n*2;i++){const a=rot+i/n*Math.PI,q=i%2?r*k:r;P.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}return P}
const star=(x,y,r,c=YE,o={})=>pa(starP(x,y,r,o.k||.47,o.n||5,o.rot==null?-Math.PI/2:o.rot),{fill:c,e:6,...o});
function puff(x,y,t0,s=1){const u=(T-t0)/.45;if(u<0||u>1)return;for(let i=0;i<6;i++){const d=i<3?-1:1,q=(i%3+1)*34*s;circ(x+d*(q*.45+q*.9*eo(u)),y-14-(i%3===1?26:8)*s-hash(i,4)*46*u*s,Math.max(.5,(30-9*(i%3)-15*u)*s),{fill:PAPER,e:4,a:1-u*u*u,n:14})}}
function gear(x,y,r,n,c,rot){at(x,y,1,rot,()=>{const P=[];for(let i=0;i<n;i++){const a=i/n*TAU,d=TAU/n;for(const[o,q]of[[-.27,.82],[-.17,1],[.17,1],[.27,.82]])P.push([Math.cos(a+o*d)*r*q,Math.sin(a+o*d)*r*q])}pa(P,{fill:c,e:7});circ(0,0,r*.52,{fill:shade(c,.25),e:2})})}
function sheetNote(x,y,w,h,r,o={}){at(x,y,o.k==null?1:o.k,r,()=>{card(-w/2,-h/2,w,h,{fill:o.fill||PAPER,e:o.e==null?6:o.e,j:3,sd:w|0});const n=o.n||4;for(let i=0;i<n;i++)ln(-w*.34,-h*.24+i*h*.17,w*(i%2?.16:.34),-h*.24+i*h*.17,{w:Math.max(3,w*.035),c:o.lc||'#BFA98A'});if(o.t)tx(o.t,0,-h*.36,w*.2,{f:'Blk',c:o.tc||RED})})}
function hand(x,y,s,r,o={}){ // bàn tay giấy chỉ trỏ trên que kem; gốc = đầu ngón
  at(x,y,s,r,()=>{stick(0,150,0,o.l||760,40);box(-62,104,124,84,20,{fill:o.c||BL,e:6});stitch([[-50,122],[50,122]],'#fff',{w:3});box(-54,48,108,76,28,{fill:'#F6C9A2',e:5});box(-18,-4,34,90,17,{fill:'#F6C9A2',e:4});for(let i=0;i<3;i++)box(12+i*15-6,44,22,42,11,{fill:shade('#F6C9A2',-.05*(i+1)),e:2.5});box(-66,56,34,48,16,{fill:'#EFBC92',e:3})})}

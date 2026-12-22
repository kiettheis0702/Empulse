// Đạo cụ. Gốc toạ độ mỗi hàm ghi ở chú thích; p = tiến độ tự vẽ nét.
function paper(x,y,w,h,r,t,o={}){at(x,y,o.k==null?1:o.k,r,()=>{ // tâm
  box(-w/2,-h/2,w,h,6,{p:o.p,w:o.w||6,c:o.c});if(t)tx(t,0,o.ty==null?-h*.2:o.ty,o.z||w*.3,{c:o.tc||INK,a:cl(((o.p==null?1:o.p)-.5)*3)});
  if(!o.nolines)for(let i=0;i<(o.n||3);i++)ln(-w*.32,h*(.06+i*.14),w*(i%2?.18:.32),h*(.06+i*.14),{w:4,c:DIM,p:o.p})})}
function pile(x,y,n,w=150,o={}){ // x tâm, y mặt đáy; chồng đề
  for(let i=0;i<n;i++){const k=o.t0==null?1:pop(o.t0+i*(o.dt||.07),.3);if(k<=0)continue;const dx=(hash(i,o.sd||3)-.5)*34,yy=y-9-i*20;at(x+dx,yy-(1-Math.min(1,k))*90,1,(hash(i,9)-.5)*.07,()=>box(-w/2,-9,w,18,4,{w:5,c:INK,fill:(i%4===2&&o.c)?o.c:BG}))}
  return y-n*20}
function desk(x,y,w,o={}){ // x trái, y mặt bàn
  const b=o.y1||GY;ln(x+26,y+16,x+22,b,{p:o.p});ln(x+w-26,y+16,x+w-22,b,{p:o.p});box(x,y,w,20,6,{p:o.p})}
function chair(x,y,o={}){const b=GY;ln(x-46,b,x-46,y-170,{p:o.p});ln(x+46,b,x+46,y,{p:o.p});box(x-54,y,108,16,5,{p:o.p});ln(x-46,y-150,x-46,y-60,{p:o.p,w:16})}
function lamp(x,y,o={}){ // đáy đèn trên bàn
  const c=o.c||OR;if(o.on!==false)al(th(.16,.5)*(o.on==null?1:o.on),()=>{g.beginPath();g.moveTo(x-92,y-150);g.lineTo(x-52,y-172);g.lineTo(x+10,y);g.lineTo(x-250,y);g.closePath();g.fillStyle='#FFD79A';g.fill()});
  box(x-34,y-12,68,12,5,{p:o.p});ln(x,y-12,x+28,y-96,{p:o.p});ln(x+28,y-96,x-42,y-190,{p:o.p});poly([[x-60,y-206],[x-24,y-180],[x-46,y-132],[x-112,y-172]],{p:o.p,fill:c})}
function clock(x,y,r,o={}){ // o.h số giờ
  circ(x,y,r,{p:o.p,fill:o.fill||BG,w:o.w||8});const n=r>90?12:4;for(let i=0;i<n;i++){const a=i/n*TAU,k=i%3===0||n===4?.76:.84;ln(x+Math.cos(a)*r*k,y+Math.sin(a)*r*k,x+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9,{w:r*.045+2,c:o.c,p:o.p})}
  const h=o.h||0,a=h/12*TAU-Math.PI/2,b=h*TAU-Math.PI/2;if((o.p==null?1:o.p)>.6&&!o.nohands){ln(x,y,x+Math.cos(a)*r*.46,y+Math.sin(a)*r*.46,{w:r*.05+5,c:o.c});ln(x,y,x+Math.cos(b)*r*.68,y+Math.sin(b)*r*.68,{w:r*.035+4,c:o.c});circ(x,y,r*.05+2,{fill:o.c||INK,c:o.c,w:2})}}
function cal(x,y,w,h,top,big,o={}){at(x,y,1,o.r||0,()=>{box(-w/2,-h/2,w,h,16,{p:o.p});poly([...rrp(-w/2,-h/2,w,h*.25,16)],{p:o.p,fill:o.c||OR});for(const q of[-.28,.28])ln(w*q,-h/2-20,w*q,-h/2+20,{w:9,p:o.p});const a=cl(((o.p==null?1:o.p)-.5)*3);tx(top,0,-h/2+h*.128,h*.15,{c:'#1a1206',a});tx(big,0,h*.12,o.z||h*.36,{a});})}
function door(x,y,w,h,t,o={}){ // x trái, y đáy; o.open 0..1
  const k=o.open||0;box(x,y-h,w,h,6,{p:o.p,w:9,fill:k>0?(o.in||'#3a2a12'):BG});
  if(k>0&&o.light)glow(x+w/2,y-h/2,h*.9,o.light,.55*k);
  const dw=w*(1-k*.72);poly([[x+4,y-h+4],[x+dw,y-h+4-(k*-26)],[x+dw,y-4-(k*26)*-0.4],[x+4,y-4]],{p:o.p,w:7,fill:o.fill||BG});
  circ(x+dw-20,y-h*.46,7,{fill:INK,w:3,p:o.p});if(t){const tw=o.tw||w*1.5;box(x+w/2-tw/2,y-h-86,tw,64,10,{p:o.p,fill:o.sc||BL2});tx(t,x+w/2,y-h-53,o.z||42,{c:WH,a:cl(((o.p==null?1:o.p)-.5)*3)})}}
function sun(x,y,r,o={}){circ(x,y,r,{fill:OR,p:o.p,w:7});rays(x,y,r*1.25,r*1.7,10,{r:T*.5,c:INK,p:o.p,w:6})}
function moon(x,y,r,o={}){const P=[...arcP(x,y,r,r,-2.2,1.9,26),...arcP(x-r*.42,y-r*.1,r*.86,r*.86,1.35,-1.62,22)];poly(P,{fill:'#E9E2CF',c:INK,w:6,...o})}
function book(x,y,s,o={}){at(x,y,s,o.r||0,()=>{const f=o.fill||BG;poly(crv([[0,4],[-34,-10],[-78,0]]).concat([[-78,-52]],crv([[-78,-52],[-34,-62],[0,-46]])),{w:6,fill:f,p:o.p});poly(crv([[0,4],[34,-10],[78,0]]).concat([[78,-52]],crv([[78,-52],[34,-62],[0,-46]])),{w:6,fill:f,p:o.p});for(const q of[-34,-22]){ln(-62,q,-20,q+6,{w:3,c:DIM,p:o.p});ln(20,q+6,62,q,{w:3,c:DIM,p:o.p})}})}
function flag(x,y,h,t,o={}){const k=o.k==null?1:o.k,w=(o.w||230)*k,fh=o.fh||92;ln(x,y,x,y-h,{w:9,p:o.p});if(k<=.02)return;const n=12,U=[],D=[];for(let i=0;i<=n;i++){const u=i/n,q=Math.sin(u*5-T*6)*9*u;U.push([x+w*u,y-h+6+q]);D.push([x+w*u,y-h+6+fh+q])}
  poly([...U,...D.reverse()],{fill:o.fill||OR,w:7});if(k>.7)tx(t,x+w*.5,y-h+8+fh/2,o.z||46,{c:o.tc||'#1a1206',r:.01+Math.sin(T*6)*.012,a:(k-.7)/.3})}
function bubble(x,y,w,h,t,o={}){const k=o.k==null?1:o.k;if(k<=0)return;at(x,y,k,0,()=>{box(-w/2,-h/2,w,h,h*.42,{w:6});const d=o.d||-1;poly([[d*w*.12,h/2-4],[d*w*.3,h/2-4],[d*w*.3,h/2+30]],{w:6});ln(d*w*.13,h/2-5,d*w*.29,h/2-5,{c:BG,w:9,j:0});tx(t,0,2,o.z||h*.6,{c:o.c})})}
function xmark(x,y,r,t0){const a=K(t0,.12,lin),b=K(t0+.12,.12,lin);ln(x-r,y-r,x+r,y+r,{c:RED,w:30,p:a,j:3});ln(x+r,y-r,x-r,y+r,{c:RED,w:30,p:b,j:3})}
function dust(x,y,t0,n=6,sc=1){const u=(T-t0)/.5;if(u<0||u>1)return;for(let i=0;i<n;i++){const d=i<n/2?-1:1,q=(i%(n/2)+1)*32*sc;circ(x+d*(q*.6+q*eo(u)),y-10-hash(i,4)*36*u*sc,(14-6*u)*sc*(1-u*.5),{w:5,c:DIM,a:1-u,fill:null})}}
function lines(x,y,d,n,o={}){for(let i=0;i<n;i++){const u=(T*3.2+hash(i,1))%1,yy=y+(i-(n-1)/2)*(o.g||46);ln(x-d*(u*120),yy,x-d*(u*120+(60+hash(i,2)*70)),yy,{w:5,c:o.c||DIM,a:Math.sin(u*Math.PI)})}}
const PLANT=(x,y,k)=>{ // y mặt đất trong chậu; k 0..1 mầm -> cây
  const h=lp(36,370,k);cur([[x,y],[x+10*k,y-h*.5],[x,y-h]],{w:lp(6,16,k),c:INK});
  const leaf=(q,d,s)=>{const yy=y-h*q,X=x+6*k;poly(crv([[X,yy],[X+d*s*.5,yy-s*.55],[X+d*s,yy-s*.35],[X+d*s*.6,yy+s*.02],[X,yy]]),{fill:GR,w:5})};
  leaf(1,1,34+20*k);leaf(1,-1,34+20*k);if(k>.2){leaf(.62,1,60*cl((k-.2)*4));}if(k>.35)leaf(.45,-1,64*cl((k-.35)*4));
  if(k>.6){const c=cl((k-.6)/.4),C=back(c);for(const[a,b,r]of[[-70,30,74],[72,24,78],[0,-50,96],[-20,20,70],[40,10,66]])circ(x+a*C,y-h-20+b*C,r*C,{fill:'#4FA866',w:7});for(const[a,b]of[[-70,36],[60,0],[0,-70],[84,56],[-14,26]])circ(x+a*C,y-h-20+b*C,15*C,{fill:OR,w:4})}};
const pot=(x,y,o={})=>{poly([[x-62,y-92],[x+62,y-92],[x+44,y],[x-44,y]],{fill:OR2,...o});box(x-74,y-116,148,30,6,{fill:OR,...o})};

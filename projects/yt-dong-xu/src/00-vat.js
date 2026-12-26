// ===== BẢNG MÀU: đồng, ngọc, đỏ san hô
const DONG='#f28b3b',DONG2='#a8431c',DONG3='#ffca86',NGOC='#1db997',NGOC2='#0d7a78',NGOC3='#0a4657',NGOC4='#93f5d6',SAN='#ff5a52',SAN2='#c92c47',SAN3='#7c1641',SAN4='#ffa48f',KEM='#fff0cf',VANG='#ffd04d',MAN='#431650',MAN2='#260a35',CAM='#ff9d3c',TIMK='#8f6bff';
const NHIEU=[SAN,'#ffb03a','#7a6cf0','#22c1a4','#ff7fa8','#3f9be8'];
// lấy mẫu an toàn (không âm)
const lay=(a,i)=>a[max(0,floor(i))%a.length];
// ---------- ĐỒNG XU (nhân vật chính). Tâm mặt xu ở (x,y), bán kính 100*s, chân ở y+172*s.
// b = số hạt trên đầu (3 mới, 2 đã tiêu) · sh = độ bóng 0..1 · turn = xoay quanh trục đứng
function hatXu(i,{t=T,seed=0,ng=0}={}){let x=2,y=-96,a=-PI/2+.16+ng;const q=.07*sin(t*2.4+seed)+ng*.35;for(let k=0;k<=i;k++){const L=k?52:30;x+=cos(a)*L;y+=sin(a)*L;a+=.24+q}return[x,y]}
function xu(x,y,s=1,o={}){
  const {b=3,sh=1,look=[0,0],smile=.6,open=0,mood=0,lid=0,rot=0,turn=0,pose='stand',t=T,dir=1,lh,rh,chan=1,tay=1,seed=0,shut,bong=false,ng=0,lung=0,rang=0,khoe=0}=o;
  const mx=o.c||DONG,A=mix('#8b8d80',mx,sh),B=mix('#4f524c',o.c?dark(mx,.42):DONG2,sh),C=mix('#b4b7a6',o.c?lite(mx,.5):DONG3,sh),D=mix('#73776b',o.c?dark(mx,.12):'#df6c27',sh),chi='#5b2147',kx=cos(turn);
  at(x,y,rot,s*dir,s);if(bong)softShadow(0,174,96,17,.4);
  const w=t*TAU*1.9;
  if(chan)for(const d of[-1,1]){let fx=d*36,fy=158;if(pose==='run'){const q=w+(d>0?PI:0);fx=6+62*cos(q);fy=158-max(0,sin(q))*50}else if(pose==='sit'){fx=d*34+52;fy=104}else if(pose==='fall'){fx=d*52+12*sin(t*9+d);fy=136+16*sin(t*11+d*2)}
    limb(d*34,74,fx,fy,46,50,pose==='sit'?1:-1,d>0?chi:dark(chi,.2),17);path(`M${fx-15} ${fy-14}h26q22 6 26 20q0 8-8 8h-44q-8 0-8-10z`,d>0?NGOC2:NGOC)}
  const L=lh||(pose==='run'?[-120-34*cos(w),30+30*sin(w)]:pose==='fall'?[-150,-60+24*sin(t*10)]:[-124,78+5*sin(t*2.2+seed)]),R=rh||(pose==='run'?[120+34*cos(w),30-30*sin(w)]:pose==='fall'?[150,-70+24*sin(t*10+2)]:[124,78+5*sin(t*2.2+1+seed)]);
  let HL,HR;if(tay){HL=limb(-78*max(.4,kx),26,L[0],L[1],60,62,1,dark(chi,.2),16);if(!rh||R[0]>60)HR=limb(78*max(.4,kx),26,R[0],R[1],60,62,-1,chi,16)}
  // hạt trên đầu
  if(b>0){g.beginPath();g.moveTo(2*kx,-90);for(let i=0;i<b;i++){const p=hatXu(i,{t,seed,ng});g.lineTo(p[0]*(kx<0?-1:1),p[1])}pen(B,15);if(sh>.6&&b>2){const p=hatXu(b-1,{t,seed,ng});glow(p[0],p[1],92,'#ffb36b',.55*sh)}
    for(let i=0;i<b;i++){const p=hatXu(i,{t,seed,ng}),X=p[0]*(kx<0?-1:1),kh=khoe>i?outBack(khoe-i):0,r=29+7*kh,c=mix('#9a7276',SAN,.25+.75*sh);if(kh>0)glow(X,p[1],r*2.4,VANG,.7*kh);dot(X+3,p[1]+4,r,dark(c,.42));dot(X,p[1],r,c);dot(X-3,p[1]-4,r*.72,lite(c,.16));shine(X,p[1],r,.75)}}
  // mặt xu: cạnh dày, vành, lòng
  g.save();g.scale(max(.12,abs(kx)),1);const ex=9+16*abs(sin(turn));dot(ex,7,100,dark(B,.25));g.save();g.setLineDash([7,8]);g.lineCap='butt';ring(ex,7,94,alpha(C,.55),11,-1.2,1.9);g.restore();
  dot(0,0,100,A);clip(()=>g.arc(0,0,100,0,TAU),()=>{dot(16,22,104,alpha(B,.35));dot(-10,-12,100,A)});ring(0,0,93,C,8,2.5,5.6);ring(0,0,93,B,6,-.5,2.3);dot(0,0,80,D);dot(-3,-4,77,mix(A,C,.18));
  for(let i=0;i<18;i++){const a=i/18*TAU+.17;dot(cos(a)*87,sin(a)*87,3.2,i>4&&i<13?C:B)}
  if(sh<.6){for(const[p,q,r]of[[-52,44,17],[50,-46,13],[34,62,11],[-64,-24,9]]){g.save();fade((.6-sh)*1.5);dot(p,q,r,'#4f9c84');dot(p-3,q-3,r*.55,'#6fbd9f');g.restore()}}
  clip(()=>g.arc(0,0,96,0,TAU),()=>{const q=frac(t*.16+seed*.37)*3.2-1.1;g.save();fade(.34*sh);poly([[q*150-34,-110],[q*150+18,-110],[q*150-62,110],[q*150-114,110]],'#fff6dc');poly([[q*150+30,-110],[q*150+42,-110],[q*150-38,110],[q*150-50,110]],'#fff6dc');g.restore()});
  if(lung||kx<0){ring(0,0,44,B,7);for(let i=0;i<3;i++){const a=i/3*TAU-PI/2;dot(cos(a)*24,sin(a)*24,9,C)}line(-24,60,24,60,B,7)}
  else{oval(-52,18,12,8,alpha(SAN,.38*sh+.08));oval(52,18,12,8,alpha(SAN,.38*sh+.08));eyes(0,-14,21,{gap:2.55,look,mood,lid,lidc:mix(A,B,.35),seed,shut,bc:MAN2});mouth(0,30,40,{smile,open,c:MAN2});
    if(rang)for(let i=0;i<4;i++)oval(66+7*sin(i*1.2),-44+i*19,8,8,B)}
  g.restore();
  if(tay){if(HL)dot(HL[0],HL[1],16,KEM);if(HR)dot(HR[0],HR[1],16,KEM);else if(rh){const h=limb(78*max(.4,kx),26,R[0],R[1],60,62,-1,chi,16);dot(h[0],h[1],16,KEM)}}
  done();return{L:HL,R:HR}}
// xu nhỏ vẽ sẵn, dùng cho đám đông. r = bán kính, kx = độ xoay ngang
function xn(x,y,r,b=3,sh=1,rot=0,kx=1,mat=1){const q=sh>.75?1:sh>.3?.5:0,k=r/100,d=layer(`xn${b}${q}${mat}`,250,400,()=>{at(112,290,0,1);xu(0,0,1,{b,sh:q,chan:0,tay:0,t:1.3,shut:q?0:.45,lung:!mat,smile:q?.6:-.4,mood:q?0:.8});done()});at(x,y,rot,k*(abs(kx)<.1?.1:kx),k);g.drawImage(d,-112,-290);done()}
// ---------- BÀN TAY ENZYME: hai ngón chụm tại (0,0) khi mo=0, cánh tay đi về hướng +x
function tayEn(x,y,s=1,rot=0,o={}){const {mo=0,c=SAN,dai=1500}=o,c2=dark(c,.3),c3=lite(c,.25);at(x,y,rot,s);
  const ngon=(d,cc)=>{const tx=6,ty=d*(20+mo*78),kx=120+mo*20,ky=d*(112+mo*46);g.beginPath();g.moveTo(290,d*36);g.quadraticCurveTo(kx+90,ky*1.25,kx,ky);g.quadraticCurveTo(kx-60,ky*.92,tx,ty);pen(dark(cc,.28),88);g.beginPath();g.moveTo(290,d*36-6);g.quadraticCurveTo(kx+90,ky*1.25-7,kx,ky-7);g.quadraticCurveTo(kx-60,ky*.92-7,tx,ty-5);pen(cc,70);for(const p of[.25,.62]){const q=quad([290,d*36],[kx+60,ky*1.3],[kx-30,ky*.9],p);curve(q[0]-16,q[1]-24*d,q[0],q[1]-34*d,q[0]+18,q[1]-28*d,alpha(c3,.8),8)}dot(tx+4,ty-6,20,c3)};
  ngon(1,c2);
  g.beginPath();g.moveTo(330,-105);g.bezierCurveTo(600,-150,dai*.7,-90,dai,-120);g.lineTo(dai,140);g.bezierCurveTo(dai*.7,110,600,150,330,110);g.closePath();fill(c2);
  g.beginPath();g.moveTo(330,-112);g.bezierCurveTo(600,-158,dai*.7,-98,dai,-128);g.lineTo(dai,70);g.bezierCurveTo(dai*.7,50,600,96,330,60);g.closePath();fill(c);
  for(let i=0;i<9;i++)dot(470+i*110,-40+42*sin(i*2.3),30+12*rand(i),i%2?alpha(c3,.5):alpha(c2,.55));
  dot(336,6,128,c2);dot(330,-4,118,c);dot(296,-44,52,alpha(c3,.7));dot(380,44,34,alpha(c2,.6));ngon(-1,c);done()}
// ---------- DÂN PROTEIN: chân ở (x,y). Sáu dáng
const DANG=['M-60-40C-96-150-46-224 20-208C82-192 92-110 58-66C40-26-42-8-60-40Z','M-80-50C-92-120-40-130-38-182C-36-228 40-228 42-182C44-130 92-120 80-50C60-10-60-10-80-50Z','M-70-60C-104-110-50-140-62-172C-66-218 0-232 10-192C40-228 92-192 64-150C104-110 82-40 40-36C0-20-50-20-70-60Z','M-46-30C-62-120-52-250 0-256C52-250 62-120 46-30C20-14-20-14-46-30Z','M-100-50C-112-130-50-162 0-160C50-162 112-130 100-50C70-10-70-10-100-50Z','M-76-44C-112-90-82-142-50-142C-62-204-10-228 10-192C50-218 82-172 58-142C104-130 102-70 74-44C40-10-40-10-76-44Z'],DMAT=[-140,-168,-118,-192,-98,-108];
function dan(i,x,y,s=1,o={}){const k=(o.k??i)%6,{c=NHIEU[(i*5+3)%6],look=[.3,0],smile=.6,open=0,mood=0,t=T,dir=1,di=0,lh,rh,rot=0,tay=1,shut,lid=0,mu}=o,w=t*TAU*1.5+i,y0=di?-abs(sin(w))*7:0,no=1+.018*sin(t*2.6+i*1.7);
  at(x,y,rot,s*dir,s);softShadow(0,4,84,14,.32);for(const d of[-1,1]){const q=w+(d>0?PI:0),fx=d*26+(di?26*cos(q):0),fy=di?-max(0,sin(q))*18:0;line(d*24,-34,fx,fy-6,dark(c,.45),17);oval(fx+7,fy-3,20,10,dark(c,.62))}
  const L=lh||[-96,-74+6*sin(t*2+i)],R=rh||[96,-74+6*sin(t*2+i+1)];let q1;if(tay){q1=limb(-52,-92,L[0],L[1],58,58,1,dark(c,.36),19);dot(q1[0],q1[1],14,dark(c,.2))}
  g.save();g.translate(0,y0);g.scale(1/no,no);path(DANG[k],c);clip(()=>g.rect(-140,-280,280,290),()=>{g.save();g.clip(P(DANG[k]));g.save();g.translate(26,20);path(DANG[k],alpha(dark(c,.4),.42));g.restore();g.save();g.translate(-20,-14);path(DANG[k],alpha(c,.95));g.restore();g.save();fade(.4);oval(-30,DMAT[k]-52,26,12,lite(c,.7),-.5);g.restore();for(let j=0;j<5;j++)dot(-60+rand(i+j)*120,-36-rand(i*3+j)*50,5+6*rand(j+i),alpha(dark(c,.35),.45));g.restore()});
  eyes(4,DMAT[k],15,{gap:2.5,look,mood,lid,lidc:dark(c,.2),seed:i*1.3,shut,bc:MAN2});mouth(6,DMAT[k]+32,28,{smile,open,c:MAN2});if(mu)mu(DMAT[k]);g.restore();
  if(tay){const h=limb(52,-92,R[0],R[1],58,58,-1,dark(c,.12),19);dot(h[0],h[1],14,lite(c,.12));if(o.cam){g.save();g.translate(h[0],h[1]);o.cam();g.restore()}}done()}
// ---------- KHU CHỢ
function mai(x,y,w,h,c1,c2,n=8,loe=28){for(let i=0;i<n;i++){const a=x-w/2+loe+i*(w-2*loe)/n,b=a+(w-2*loe)/n,p=x-w/2+i*w/n,q=p+w/n,c=i%2?c1:c2;poly([[a,y],[b+.6,y],[q+.6,y+h],[p,y+h]],c);g.beginPath();g.arc((p+q)/2,y+h,w/n/2+.4,0,PI);fill(dark(c,.12))}box(x-w/2+loe-6,y-10,w-2*loe+12,16,dark(c1,.35),7)}
function denLong(x,y,r,c=VANG,bat=1){if(bat>0)glow(x,y,r*3.4,c,.42*bat);const m=mix('#5d6f74',c,bat);line(x,y-r*1.7,x,y-r*.8,MAN2,4);oval(x,y,r*.92,r,dark(m,.18));oval(x-r*.1,y-r*.06,r*.74,r*.86,m);oval(x-r*.26,y-r*.3,r*.24,r*.3,lite(m,.6));box(x-r*.42,y-r*1.12,r*.84,r*.26,MAN,4);box(x-r*.34,y+r*.86,r*.68,r*.2,MAN,4)}
function day(x,y,u,v,vong,c,w=6,n=0,bat=1){const mx=(x+u)/2,my=(y+v)/2+vong;curve(x,y,mx,my,u,v,c,w);for(let i=1;i<=n;i++){const p=quad([x,y],[mx,my],[u,v],i/(n+1));denLong(p[0],p[1]+26,15,lay([VANG,SAN4,NGOC4],i),bat)}}
function quay(x,y,s,o={}){const {c1=SAN,c2=KEM,mat=NGOC2,w=460,hang,sau,bat=1,seed=1}=o;at(x,y,0,s);softShadow(0,4,w*.56,22,.4);box(-w/2+16,-330,18,330,'#6b2a4a',6);box(w/2-34,-330,18,330,'#4e1c3c',6);box(-w/2+30,-300,w-60,190,'#2a1040dd');for(let i=0;i<7;i++)box(-w/2+44+i*(w-88)/7,-286,(w-88)/7-12,26+34*rand(seed+i),lay(NHIEU,seed+i),6);box(-w/2+34,-222,w-68,9,'#6b2a4a');if(sau)sau();
  box(-w/2,-128,w,128,mat,12);box(-w/2,-128,w,22,lite(mat,.28),10);box(-w/2,-30,w,30,dark(mat,.3),8);for(let i=0;i<5;i++){const a=-w/2+28+i*(w-56)/5;box(a,-94,(w-56)/5-14,54,dark(mat,.18),10);dot(a+(w-56)/10-7,-67,9,lite(mat,.2))}if(hang)hang();mai(0,-420,w+70,92,c1,c2,9);denLong(-w/2+4,-272,19,VANG,bat);done()}
function loTien(x,y,s,day_=.6,sh=1){at(x,y,0,s);box(-38,-92,76,92,'#ffffff30',16);clip(()=>g.roundRect(-34,-88,68,84,13),()=>{for(let i=0;i<14*day_;i++)xn(-22+(i%4)*15+4*rand(i),-12-floor(i/4)*15,11,3,sh,rand(i)*1.2-.6)});box(-38,-92,76,92,'#ffffff18',16);box(-30,-84,9,62,'#ffffff66',5);box(-42,-102,84,15,'#7c1641',7);done()}
// thành phố xa: hai lớp vẽ sẵn, dx = cuộn ngang
function thap(x,y,w,h,c,i){box(x-w/2,y-h,w,h+400,c,w*.3);dot(x,y-h+w*.14,w*.5,c);if(i%3===0){dot(x,y-h-w*.34,w*.17,c);line(x,y-h-w*.5,x,y-h-w*.95,c,6)}clip(()=>{g.roundRect(x-w/2,y-h-w*.4,w,h+400,w*.3)},()=>{box(x+w*.16,y-h-60,w*.4,h+460,alpha(MAN2,.17))});for(let r=0;r<h/56-1;r++)for(let q=0;q<2+floor(w/90);q++)if(rand(i*17+r*5+q)<.62){const X=x-w*.3+q*44;g.beginPath();g.roundRect(X,y-h+44+r*56,19,27,[10,10,3,3]);fill(rand(i+r+q)<.75?'#ffdf8f':SAN4)}}
function phoXa(dx=0,y=620,o={}){const {c1='#2aa394',c2='#127a7c',k=1,a=1}=o,ve=(key,c,n,h0,sd)=>layer(key,2600,900,()=>{for(let i=0;i<n;i++)thap((i+.5)*2600/n+40*(rand(sd+i)-.5),760,110+80*rand(sd+i*3),h0*(.55+.75*rand(sd+i*7)),mix(c,NGOC3,.18*rand(i+sd)),i+sd)});
  g.save();fade(a);for(const[key,c,n,h0,sd,z,dy]of[['px1'+c1,c1,17,440,3,.35,0],['px2'+c2,c2,13,330,41,.7,120]]){const m=ve(key,c,n,h0,sd),X=-((dx*z)%2600+2600)%2600;for(let j=0;j<2;j++)g.drawImage(m,X+j*2600,y-760+dy)}g.restore()}
function troiCho(o={}){const {c=['#0a4f63','#1a9a93','#7fe0bd','#ffd9a3'],y=700,bot=1}=o;stamp('troi'+c.join(''),-240,-200,1200,740,()=>{g.fillStyle=vgrad(0,740,...c);g.fillRect(0,0,1200,740)},2);glow(960,y,900,'#ffe2a6',.42);if(bot)for(let i=0;i<12;i++){const x=frac(rand(i+5)+T*.004*(1+i%3))*(W+360)-180,yy=90+rand(i*3+1)*430+14*sin(T*.8+i),r=22+46*rand(i+9);g.save();fade(.4);dot(x,yy,r,i%3?'#c6fff0':'#ffe39a');dot(x-r*.12,yy-r*.12,r*.78,i%3?'#8fe9d6':'#fff0bf');oval(x-r*.36,yy-r*.4,r*.24,r*.14,'#ffffff',-.6);g.restore()}}
function datCho(y,o={}){const {c='#0d6a70',c2='#0a3f52',dx=0}=o;box(-300,y,W+600,900,vgrad(y,y+420,c,c2));const m=layer('dat'+c,2600,420,()=>{for(let r=0;r<9;r++){const yy=8+r*r*5.4,hh=5+r*4.2,n=max(10,46-r*4);for(let i=0;i<n;i++)oval((i+.5*(r%2)+.12*rand(i+r*9))*2600/n,yy+hh*.4,2600/n*.45,hh*.62,alpha(rand(i*3+r)<.5?lite(c,.13):dark(c,.16),.75))}});const X=-((dx%2600)+2600)%2600;for(let j=0;j<2;j++)g.drawImage(m,X+j*2600-60,y)}
// ---------- ION, PROTON, MÀNG
function ion(x,y,r,k,chu=1){const c=k==='Na'?CAM:TIMK;dot(x+r*.07,y+r*.09,r,dark(c,.4));dot(x,y,r,c);dot(x-r*.1,y-r*.12,r*.78,lite(c,.16));shine(x,y,r,.65);if(chu&&r>34)text(x,y+r*.04,k==='Na'?'Na⁺':'K⁺',r*.72,{c:MAN2,w:900})}
function pro(x,y,r=14){const m=layer('pro',96,96,()=>{glow(48,48,46,'#ffd34d',.75);dot(49.5,50,20,'#c96a10');dot(48,48,20,'#ffc531');dot(45,44,14,'#ffe27a');box(37,45.5,22,5,'#a24a08',2);box(45.5,37,5,22,'#a24a08',2)}),q=r/20;g.drawImage(m,x-48*q,y-48*q,96*q,96*q)}
// màng lipid nằm ngang, tâm y, dày 2h. ho = [[x0,x1]…] các khoảng hở
function mang(y,h=70,o={}){const {c=SAN,c2=SAN2,ho=[],x0=-120,x1=W+120,r=22}=o,B=r*2.05;for(let x=x0,i=0;x<=x1;x+=B,i++){if(ho.some(a=>x>a[0]&&x<a[1]))continue;for(const d of[-1,1]){for(const e of[-1,1]){g.beginPath();g.moveTo(x+e*r*.4,y+d*(h-r));g.quadraticCurveTo(x+e*r*.4+6*sin(i*1.9+e+T*1.4),y+d*h*.45,x+e*r*.3,y+d*5);pen(d<0?alpha(c2,.95):alpha(dark(c2,.2),.95),r*.36)}dot(x,y+d*(h-r*.4),r,d<0?c:dark(c,.12));dot(x-r*.25,y+d*(h-r*.4)-r*.28,r*.4,lite(c,.35))}}}
// ---------- TUA BIN ATP SYNTHASE. Gốc (x,y) = tâm bánh xe nằm trong màng; đầu treo phía dưới. rot = góc quay (rad)
function banhXe(rot,o={}){const {R=118,h=210,nap=[],c1=SAN,c2='#ff8a5c'}=o,L=[];for(let k=0;k<8;k++){const a=rot+k*TAU/8;L.push([sin(a),cos(a),k])}L.sort((a,b)=>a[0]-b[0]);oval(0,-h/2+6,R+18,30,dark(c1,.55));
  for(const[z,cx,k]of L){const X=cx*R,ww=64*(.74+.26*(z+1)/2)*(.42+.58*sqrt(max(0,1-cx*cx*.72))),sang=(z+1)/2,c=mix(dark(k%2?c1:c2,.55),k%2?c1:c2,.25+.75*sang),yy=z*13;g.save();g.translate(X,yy);box(-ww/2,-h/2,ww,h,dark(c,.25),ww*.48);box(-ww/2,-h/2,ww*.82,h,c,ww*.42);if(z>-.2){box(-ww*.32,-h/2+16,ww*.17,h-40,lite(c,.35),6);dot(0,6,ww*.27,dark(c,.6));if(nap.includes(k)||nap==='het')pro(0,6,ww*.24)}g.restore()}}
function trucXoan(rot,y0,y1,o={}){const {w=34,c='#ffd07a',lech=16}=o,n=14;for(let i=0;i<n;i++){const p=i/n,y=lerp(y0,y1,p),X=lech*sin(p*PI)*cos(rot),ww=w*(1+.12*sin(p*9)),hh=(y1-y0)/n+1.5;box(X-ww/2,y,ww,hh,dark(c,.34));box(X-ww/2,y,ww*.72,hh,c);const q=cos(rot+p*5);if(sin(rot+p*5)>0)box(X+q*ww*.34-5,y,10,hh,'#fff4cf')}}
const CANH='M0 0C46 6 82 62 78 138C74 206 38 238 0 240C-38 238-74 206-78 138C-82 62-46 6 0 0Z';
function tuabin(x,y,s,rot,o={}){const {dau=1,nap=[],mo=-1,bong=1}=o;at(x,y,0,s);if(bong)glow(0,330,430,'#ffb469',.35);
  // cánh sau của đầu
  if(dau)for(const[k,d]of[[0,-1],[1,1]]){at(d*134,232,-d*.16,.92);path(CANH,k?dark(NGOC2,.25):dark(SAN2,.25));done()}
  if(dau){at(0,222,0,.95);path(CANH,dark(NGOC3,.1));done()}
  // tay giữ bên hông
  path('M-196-104C-226-60-222 60-214 190C-208 270-190 320-150 340L-128 312C-164 292-176 240-180 180C-186 60-186-40-160-96Z',NGOC3);path('M-196-104C-222-60-216 60-208 190C-203 262-186 306-150 326L-146 318C-176 300-192 250-196 184C-202 60-206-40-176-100Z',NGOC);for(let i=0;i<4;i++)dot(-202+i*3,-50+i*88,13,NGOC4);
  trucXoan(rot,92,430);banhXe(rot,{nap});oval(0,108,66,20,'#ffe0a0');oval(0,104,58,15,'#c98a3a');
  // cánh trước, hé khe giữa để thấy trục
  if(dau){for(const d of[-1,1]){const hh=mo===(d<0?0:1)?.16:0;at(d*(70+hh*120),250,-d*(.1+hh),1);path(CANH,d<0?SAN:NGOC);g.save();g.clip(P(CANH));dot(d*-30+34,150,104,alpha(d<0?SAN2:NGOC2,.55));dot(-28,70,50,alpha('#ffffff',.17));g.restore();path('M-20 60C-40 90-44 140-34 180',alpha('#ffffff',.4),9);done()}
    oval(0,484,54,24,dark(DONG2,.2));oval(0,478,48,18,DONG)}
  done()}
// ---------- MẮT KHỔNG LỒ (mở và kết). dong = 0 mở, 1 nhắm
function bez(a,b,c,d,p){const q=1-p;return[q*q*q*a[0]+3*q*q*p*b[0]+3*q*p*p*c[0]+p*p*p*d[0],q*q*q*a[1]+3*q*q*p*b[1]+3*q*p*p*c[1]+p*p*p*d[1]]}
function matTo(x,y,s,o={}){const {dong=0,look=[0,0],co=0}=o,yu=lerp(-560,360,dong),yl=430,A=[-860,60],D=[860,30],U1=[-470,yu],U2=[430,yu-20];
  bg('#e8705a','#f79a6e','#ffbf86');at(x,y,0,s);for(let i=0;i<5;i++)curve(-1000,-300-i*92,0,-900-i*96,1000,-330-i*92,alpha('#c94f52',.32-.05*i),26);for(let i=0;i<3;i++)curve(-820,330+i*70,0,560+i*96,840,320+i*70,alpha('#c94f52',.3-.08*i),20);
  const khe=()=>{g.moveTo(...A);g.bezierCurveTo(...U1,...U2,...D);g.bezierCurveTo(430,yl,-450,yl,...A);g.closePath()};
  clip(khe,()=>{g.fillStyle='#fff3e2';g.fillRect(-900,-500,1800,1000);dot(-840,60,120,'#ffb9a0');const X=look[0]*150,Y=-10+look[1]*90;for(let i=0;i<7;i++){const d=i%2?1:-1,yy=-120+i*48;curve(d*860,yy*.5,d*620,yy,d*(430+40*rand(i)),yy*1.1+20,alpha('#ff7d74',.45),6)}
    dot(X,Y,352,NGOC3);dot(X,Y,336,NGOC2);for(let i=0;i<54;i++){const a=i/54*TAU,r1=150+20*rand(i),r2=300+26*rand(i+9);line(X+cos(a)*r1,Y+sin(a)*r1,X+cos(a+.05)*r2,Y+sin(a+.05)*r2,i%3?NGOC:lay([NGOC4,VANG,'#38d6ad'],i),i%3?15:8)}ring(X,Y,176,VANG,16);const pr=150-26*co;dot(X,Y,pr,MAN2);dot(X-118,Y-128,62,'#ffffff');dot(X+112,Y+118,27,'#ffffffcc');
    g.beginPath();g.moveTo(-860,yu-220);g.lineTo(860,yu-220);g.lineTo(...D);g.bezierCurveTo(430,yu+120,-470,yu+130,...A);g.closePath();fill(alpha('#7c2a55',.3))});
  // mí và lông mi
  g.beginPath();g.moveTo(...A);g.bezierCurveTo(...U1,...U2,...D);pen(MAN2,40);for(let i=0;i<19;i++){const p=.05+i*.05,q=bez(A,U1,U2,D,p),dx=(p-.5)*1.5,up=lerp(-1,.95,smooth(dong*1.05)),L=112+44*sin(p*PI);g.beginPath();g.moveTo(q[0]-17,q[1]);g.quadraticCurveTo(q[0]+dx*30,q[1]+up*L*.6,q[0]+dx*150,q[1]+up*L);g.quadraticCurveTo(q[0]+dx*60+14,q[1]+up*L*.4,q[0]+17,q[1]);fill(MAN2)}
  g.beginPath();g.moveTo(...A);g.bezierCurveTo(-450,yl,430,yl,...D);pen('#a83a55',16);for(let i=0;i<13;i++){const p=.12+i*.063,q=bez(A,[-450,yl],[430,yl],D,p);line(q[0],q[1],q[0]+(p-.5)*70,q[1]+44,MAN2,8)}
  done();return p=>{const q=bez(A,U1,U2,D,p);return[x+q[0]*s,y+q[1]*s]}}
// ---------- vật nhỏ
function cayBui(x,y,s,c=NGOC2){leafy(x,y,s,0,{a:dark(c,.35),b:c})}
function giot(x,y,r,o={}){const {c='#5cc8ff',mat=1,rot=0,look=[0,0]}=o;at(x,y,rot,r/40);path('M0-62C14-34 42-14 42 14C42 38 22 52 0 52C-22 52-42 38-42 14C-42-14-14-34 0-62Z',dark(c,.2));path('M-3-54C10-30 34-12 34 12C34 34 16 44-3 44C-22 44-38 32-38 10C-38-14-14-32-3-54Z',c);oval(-20,-2,7,14,'#ffffffcc',.3);if(mat){eyes(0,8,8,{gap:2.7,look});mouth(0,24,16,{smile:.8})}done()}

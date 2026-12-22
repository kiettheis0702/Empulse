// ---------- nền hai thế giới (dựng một lần) ----------
const paperC=new OffscreenCanvas(1200,1200);{const q=paperC.getContext('2d');q.fillStyle='#FCFAF3';q.fillRect(0,0,1200,1200);
  const im=q.getImageData(0,0,1200,1200),d=im.data;for(let i=0;i<d.length;i+=4){const n=(hash(i,77)-.5)*6;d[i]+=n;d[i+1]+=n;d[i+2]+=n}q.putImageData(im,0,0);
  for(let i=0;i<=50;i++){const b=i%5===0;q.strokeStyle=b?'rgba(92,132,214,.40)':'rgba(120,156,226,.20)';q.lineWidth=b?2.4:1.4;q.beginPath();q.moveTo(i*24,0);q.lineTo(i*24,1200);q.moveTo(0,i*24);q.lineTo(1200,i*24);q.stroke()}}
const vC=new OffscreenCanvas(135,240);{const q=vC.getContext('2d'),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],C=[[20,11,48],[31,17,72],[46,24,98],[70,32,124],[104,42,142]];const im=q.createImageData(135,240);
  for(let y=0;y<240;y++)for(let x=0;x<135;x++){const v=Math.pow(cl(y/178),1.7)*3.9,i=Math.min(4,Math.floor(v+(B[(y%4)*4+x%4]+.5)/16)),c=C[y>=171?0:i],k=(y*135+x)*4;im.data[k]=c[0];im.data[k+1]=c[1];im.data[k+2]=c[2];im.data[k+3]=255}q.putImageData(im,0,0);
  for(let i=0;i<60;i++){q.fillStyle=['#F6EFFF','#FF4FA3','#3CCBFF'][i%3];q.globalAlpha=.25+hash(i,4)*.5;q.fillRect(hash(i,1)*135|0,hash(i,2)*140|0,1,1)}}
let patP=null,CS=-1; // CS: cảnh đang vẽ
// nét bút chì nguệch ngoạc ở lề dưới trang vở (khu vực giao diện TikTok che, chỉ để trang vở có sức sống)
function doodles(sd){const D=[()=>tx('x² + y²',0,0,64,{c:DIM}),()=>{poly([[-50,40],[60,40],[-50,-50]],{w:4,c:DIM,fill:null});sk([[-50,24],[-34,24],[-34,40]],{w:3,c:DIM})},()=>sk(crv([[-70,20],[-40,-30],[-10,20],[20,-30],[50,20],[80,-20]]),{w:4,c:DIM}),()=>{circ(0,0,38,{w:4,c:DIM,fill:null});ln(0,0,38,0,{w:3,c:DIM})},()=>tx('a → b',0,0,60,{c:DIM}),()=>poly([[0,-44],[12,-14],[44,-12],[19,8],[28,40],[0,22],[-28,40],[-19,8],[-44,-12],[-12,-14]],{w:4,c:DIM,fill:null}),()=>tx('∫ f(x)',0,0,62,{c:DIM}),()=>{for(let i=0;i<4;i++)ln(-50,-20+i*16,50-(i%2)*26,-22+i*16,{w:4,c:DIM})}];
  const s0=SID;SID=60000+sd*90;al(.6,()=>{for(let i=0;i<6;i++){const k=Math.floor(hash(i,sd,3)*8);at(170+(i%3)*330+hash(i,sd)*110-40,1500+Math.floor(i/3)*170+hash(i,sd,7)*60,1,(hash(i,sd,9)-.5)*.5,D[(k+i)%8])}});SID=s0}
// trang vở: vẽ theo toạ độ cảnh nên phóng/kéo máy thì ô ly đi theo
function page(o={}){patP=patP||g.createPattern(paperC,'repeat');g.fillStyle=patP;g.fillRect(-3000,-3000,9000,8000);
  if(o.tint){g.save();g.globalCompositeOperation='multiply';g.fillStyle=o.tint;g.fillRect(-3000,-3000,9000,8000);g.restore()}if(CS>=0)SH[CS].halo=o.tint||'#FDFBF4';if(o.dd!==false)doodles(o.dd||CS);if(o.margin!==false){const x=o.mx==null?64:o.mx;g.fillStyle='rgba(232,70,80,.5)';g.fillRect(x,-3000,3.5,8000);g.fillRect(x-9,-3000,2,8000)}}
// nền ảo: chấm dither đứng yên theo màn hình + sàn lưới vẽ tay
function vbg(o={}){g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;o.floor===false?g.drawImage(vC,0,0,135,170,0,0,1080,1920):g.drawImage(vC,0,0,1080,1920);g.restore();
  if(o.floor!==false){const y=o.y||GY;g.fillStyle='#140A31';g.fillRect(-2000,y,5000,2000);const s=SID;for(let i=-9;i<=9;i++)ln(540+i*64,y,540+i*330,y+700,{w:3.4,c:PK,a:.5,j:3});for(let i=0;i<6;i++){const u=(i+(T*.6)%1)/6,yy=y+Math.pow(u,2.2)*640;ln(-200,yy,1280,yy,{w:3.4,c:PK,a:.15+.45*u,j:3})}SID=s+60;ln(-200,y,1280,y,{w:7,c:PK})}}
function gnd(o={}){const y=o.y||GY;ln(o.x0==null?-300:o.x0,y,o.x1==null?1400:o.x1,y+1,{w:7,p:o.p});for(let i=0;i<(o.n==null?15:o.n);i++){const x=(o.hx||30)+i*78+hash(i,3)*30;ln(x,y+16+hash(i,5)*12,x-26,y+40+hash(i,5)*16,{w:4,c:DIM,a:.6})}}
// vẽ một mảng thế giới khác trong đường biên cho trước
function inWorld(w,P,fn){const o=WD;g.save();g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.clip();world(w);fn();world(o);g.restore()}
const as=(w,fn)=>{const o=WD;world(w);fn();world(o)};
// viền kính VR nhìn từ trong
function lens(){g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();g.rect(-5,-5,W+10,H+10);g.roundRect(20,20,W-40,H-40,150);g.fillStyle='#0B0522';g.fill('evenodd');g.restore();
  g.save();g.setTransform(1,0,0,1,0,0);sk(rrp(20,20,W-40,H-40,150),{close:true,w:7,c:PK,j:3,a:.85});sk(rrp(33,33,W-66,H-66,140),{close:true,w:4,c:BL,j:3,a:.7});g.restore()}

// ---------- chữ & hình điểm ảnh ----------
const PXC={};
function pxt(s,c){const k=s+c;if(PXC[k])return PXC[k];const z=24,a=new OffscreenCanvas(10,10).getContext('2d');a.font=z+'px Cap';const w=Math.ceil(a.measureText(s).width)+4,h=40,b=new OffscreenCanvas(w,h),q=b.getContext('2d');q.font=z+'px Cap';q.textBaseline='alphabetic';q.fillStyle=c;q.fillText(s,2,29);
  const im=q.getImageData(0,0,w,h),d=im.data,C=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));for(let i=0;i<d.length;i+=4){const on=d[i+3]>118;d[i]=C[0];d[i+1]=C[1];d[i+2]=C[2];d[i+3]=on?255:0}q.putImageData(im,0,0);return PXC[k]=b}
function ptx(s,x,y,cell,o={}){if((o.k==null?1:o.k)<=0)return;at(x,y,o.k==null?1:o.k,o.r||0,()=>{g.imageSmoothingEnabled=false;const m=pxt(s,o.c||YE),w=m.width*cell,h=m.height*cell,D=(b,dx,dy)=>g.drawImage(b,-w/2+dx*cell,-h/2-cell+dy*cell,w,h);
  if(o.a!=null)g.globalAlpha*=o.a;const dk=pxt(s,'#12082C');for(const q of[[-2,0],[2,0],[0,-2],[0,2],[-1,-1],[1,1],[1,-1],[-1,1],[2,2],[1,2],[2,3],[0,3]])D(dk,...q);if(!o.flat){D(pxt(s,PAL.V.PK),-1,0);D(pxt(s,PAL.V.BL),1,0)}D(m,0,0)})}
const PIX={heart:['.rr.rr.','rwrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],
 coin:['..kkkk..','.kyyyyk.','kyywwyyk','kyywyyyk','kyywyyok','kyyoooyk','.kyyook.','..kkkk..'],
 cup:['kkkkkkkkkkk','kkywyyyyokk','k.kywyyyok.k','k.kywyyyok.k','.kkywyyyokk','...kyyyok..','....kyok...','.....kk....','....kyok...','...kyyyok..','...kkkkkk..'],
 star:['....kk....','...kyyk...','...kyyk...','kkkkyykkkk','kywyyyyyok','.kyyyyyok.','..kyyyyk..','..kyokyk..','.kyok.kok.','.kkk...kk.'],
 bolt:['...kkkk','..kyyk.','.kyyk..','kyyyykk','.kkyyk.','..kyk..','.kyk...','.kk....'],
 cur:['k......','kk.....','kwk....','kwwk...','kwwwk..','kwwwwk.','kwwkkk.','kk.kwk.','....kk.']};
function pix(n,x,y,c,o={}){const k=o.k==null?1:o.k;if(k<=0)return;at(x,y,Array.isArray(k)?k:[k,k],o.r||0,()=>{if(o.a!=null)g.globalAlpha*=o.a;const M=PIX[n],w=Math.max(...M.map(r=>r.length)),P={k:'#12082C',y:o.y||'#FFE14D',o:o.o||'#FF9417',w:'#FFFDF8',r:'#FF4B6B'};M.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(P[r[i]]){g.fillStyle=P[r[i]];g.fillRect((i-w/2)*c,(j-M.length/2)*c,c+.6,c+.6)}})})}

// ---------- kính VR ----------
function goggles(R,w,v,fn){ // trong hệ đầu người; v: 1 = trên mắt, 'up' = đẩy lên mũ
  const up=v==='up',c=INK;at(0,up?-R*.62:0,1,up?-.2:0,()=>{
    if(!up)poly([[-R*.99,-R*.1],[-R*.3,-R*.02],[-R*.3,R*.24],[-R*.95,R*.2]],{fill:'#3B4270',c,w:w*.7});
    vrBody(R*.34,R*.14,R*1.42,R*.62,w*.85,fn)})}
function vrBody(x,y,w,h,lw,fn){ // khối kính: vỏ tối, mặt kính bóng hồng–lam
  box(x-w/2,y-h/2,w,h,h*.34,{fill:'#2A2F57',c:INK,w:lw,flat:true});const P=rrp(x-w*.41,y-h*.33,w*.82,h*.66,h*.24);
  if(fn){inWorld('V',P,()=>{const q=GA;GA=1.4;fn(x,y,w*.82,h*.66);GA=q});sk(P,{close:true,w:lw*.7,c:'#12082C'})}
  else{const q=g.createLinearGradient(x-w*.4,y-h*.3,x+w*.4,y+h*.3);q.addColorStop(0,'#FF4FA3');q.addColorStop(.55,'#7A4BE0');q.addColorStop(1,'#3CCBFF');poly(P,{fill:q,flat:true,c:'#12082C',w:lw*.55});}
  ln(x-w*.3,y+h*.12,x-w*.2,y-h*.18,{c:'#FFFDF8',w:lw*.6,a:.9});ln(x-w*.2,y+h*.12,x-w*.13,y-h*.1,{c:'#FFFDF8',w:lw*.45,a:.8})}

// ---------- giấy bút ----------
const NOTE=['#FFE66B','#FFB3CF','#A8E3FF','#B9F0B4','#FFCB8A','#D9C6FF'];
function hl(x0,y0,x1,y1,w,c,p=1,a=1){if(p<=0)return;g.save();g.globalCompositeOperation='multiply';g.globalAlpha*=a;g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';const n=10,m=n*cl(p);g.beginPath();for(let i=0;i<=m;i++){const k=i/n;const X=lp(x0,x1,k),Y=lp(y0,y1,k)+vn(17,k*3)*w*.06;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke();g.restore()}
function tape(x,y,w,r,c='rgba(255,221,120,.72)'){at(x,y,1,r,()=>{g.fillStyle=c;g.beginPath();const h=17;g.moveTo(-w/2,-h);g.lineTo(w/2,-h);for(let i=0;i<5;i++)g.lineTo(w/2+(i%2?0:5),-h+(i+.5)*h*2/5);g.lineTo(w/2,h);g.lineTo(-w/2,h);for(let i=4;i>=0;i--)g.lineTo(-w/2-(i%2?0:5),-h+(i+.5)*h*2/5);g.fill()})}
function shade(P,dx=8,dy=10,a=.16){g.save();g.fillStyle=`rgba(28,38,96,${a})`;g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0]+dx,q[1]+dy):g.moveTo(q[0]+dx,q[1]+dy));g.closePath();g.fill();g.restore()}
function note(x,y,w,h,c,t,o={}){const k=o.k==null?1:o.k;if((Array.isArray(k)?k[1]:k)<=0)return;at(x,y,k,o.r||0,()=>{const P=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2-h*.12],[w/2-w*.16,h/2],[-w/2,h/2]];if(!o.ns)shade(P,5,8);poly(P,{fill:c,w:o.w||4.5,one:true});poly([[w/2,h/2-h*.12],[w/2-w*.16,h/2],[w/2-w*.14,h/2-h*.12]],{fill:BG,w:3});
  if(t){const L=t.split('|'),z=o.z||h*.4;L.forEach((s,i)=>tx(s,0,(i-(L.length-1)/2)*z*.98-2,z,{c:o.tc||INK}))}if(o.fn)o.fn()})}
function tag(t,x,y,c,k=1,z=46,o={}){if(k>0)at(x,y,k,o.r==null?-.04:o.r,()=>{g.font=z+'px Hand';const w=g.measureText(t).width+42;const P=rrp(-w/2,-z*.66,w,z*1.3,14);if(WD==='R')shade(P,5,7);box(-w/2,-z*.66,w,z*1.3,14,{fill:c,w:6});tx(t,0,1,z,{c:o.c||'#1C1440'})})}
function sheet(x,y,w,h,r=0,o={}){at(x,y,o.k==null?1:o.k,r,()=>{const P=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];shade(P,8,11);poly(P,{fill:o.fill||BG,w:o.w||6,p:o.p});if(o.grid){g.save();g.beginPath();g.rect(-w/2+4,-h/2+4,w-8,h-8);g.clip();g.strokeStyle='rgba(110,148,224,.28)';g.lineWidth=1.6;g.beginPath();for(let q=-w/2;q<w/2;q+=o.grid){g.moveTo(q,-h/2);g.lineTo(q,h/2)}for(let q=-h/2;q<h/2;q+=o.grid){g.moveTo(-w/2,q);g.lineTo(w/2,q)}g.stroke();g.restore()}if(o.fn)o.fn()})}
function pen(x,y,l,r,o={}){at(x,y,1,r,()=>{ // ngòi ở gốc, thân hướng lên
  const w=o.w||l*.085;poly([[0,0],[-w*.42,-w*1.5],[w*.42,-w*1.5]],{fill:'#C9CEE3',w:5});box(-w/2,-l,w,l-w*1.4,w*.3,{fill:o.c||'#4C8DFF',w:o.lw||6});box(-w*.62,-l-w*.9,w*1.24,w*1.3,w*.3,{fill:o.c2||BL2,w:o.lw||6});ln(w*.52,-l+w*.2,w*.52,-l+w*3.4,{w:w*.24,c:INK})})}
function ball(x,y,r,s=1){poly(arcP(0,0,1,1,0,TAU*.98,11).map((q,i)=>{const k=r*(.82+hash(i,s)*.3);return[x+q[0]*k,y+q[1]*k]}),{w:5});for(let i=0;i<3;i++){const a=hash(i,s+4)*TAU;cur([[x,y],[x+Math.cos(a)*r*.3+4,y+Math.sin(a)*r*.4],[x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.6]],{w:3.5,c:DIM})}}
function bookp(x,y,w,h,c,o={}){box(x,y-h,w,h,7,{fill:c,w:5.5});ln(x+w*.86,y-h+4,x+w*.86,y-4,{w:4});if(o.t)tx(o.t,x+w*.43,y-h/2+1,h*.62,{c:o.tc||WH})}
function stool(x,y,h,o={}){at(x,y,1,o.r||0,()=>{const c='#E8443A';poly([[-62,-h],[62,-h],[86,0],[56,0],[44,-h*.42],[-44,-h*.42],[-56,0],[-86,0]],{fill:c,w:7});ln(-52,-h*.62,52,-h*.62,{w:5});box(-74,-h-17,148,24,8,{fill:'#F2645A',w:7})})}
function boba(x,y,s=1){at(x,y,s,0,()=>{ln(10,-150,-2,-20,{w:12,c:PK});poly([[-44,-116],[44,-116],[32,0],[-32,0]],{fill:'#E9BE8E',w:6});for(let i=0;i<7;i++)circ(-20+(i%4)*14-(i>3?-7:0),-12-(i>3?14:0),6,{fill:'#3A2436',w:2,flat:true});box(-52,-128,104,16,6,{w:6})})}
function crackp(x,y,s,p){for(let i=0;i<7;i++){const a=i/7*TAU+.3,l=s*(.6+hash(i,8)*.5);sk([[x,y],[x+Math.cos(a+.2)*l*.45,y+Math.sin(a+.2)*l*.45],[x+Math.cos(a)*l,y+Math.sin(a)*l]],{w:5,p})}}
function redring(x,y,rx,ry,p,o={}){sk(arcP(x,y,rx,ry,-2,TAU*1.08-2,40).map((q,i)=>[q[0]+i*.25,q[1]-i*.18]),{c:RED,w:o.w||8,p,j:3})}
const check=(x,y,r,p=1,c)=>sk([[x-r*.8,y],[x-r*.2,y+r*.6],[x+r,y-r*.8]],{c:c||GR,w:r*.34,p,j:1});
const cross=(x,y,r,p=1,c)=>{ln(x-r,y-r,x+r,y+r,{c:c||RED,w:r*.36,p:cl(p*2)});ln(x+r,y-r,x-r,y+r,{c:c||RED,w:r*.36,p:cl(p*2-1)})};
function arrow(P,o={}){const C=crv(P);sk(C,{w:6,...o});if((o.p==null?1:o.p)>.92){const a=C[C.length-1],b=C[C.length-6]||C[0],t=Math.atan2(a[1]-b[1],a[0]-b[0]),l=o.hd||26;for(const d of[-.5,.5])ln(a[0],a[1],a[0]-Math.cos(t+d)*l,a[1]-Math.sin(t+d)*l,{w:6,...o,p:1})}}
const heart=(x,y,r,c,a=1)=>al(a,()=>poly(crv([[x,y+r],[x-r*1.05,y-r*.1],[x-r*.55,y-r*.85],[x,y-r*.35],[x+r*.55,y-r*.85],[x+r*1.05,y-r*.1],[x,y+r]]),{fill:c,w:4}));
function dust(x,y,t0,n=6,sc=1){const u=(T-t0)/.5;if(u<0||u>1)return;for(let i=0;i<n;i++){const d=i<n/2?-1:1,q=(i%(n/2)+1)*32*sc;circ(x+d*(q*.6+q*eo(u)),y-10-hash(i,4)*36*u*sc,(14-6*u)*sc*(1-u*.5),{w:5,c:DIM,a:1-u,fill:null})}}
function lines(x,y,d,n,o={}){for(let i=0;i<n;i++){const u=(T*3.2+hash(i,1))%1,yy=y+(i-(n-1)/2)*(o.g||46);ln(x-d*(u*120),yy,x-d*(u*120+(60+hash(i,2)*70)),yy,{w:5,c:o.c||DIM,a:Math.sin(u*Math.PI)})}}
const zzz=(x,y,s=1)=>{for(let i=0;i<3;i++){const u=(T*.55+i/3)%1;tx('z',x+u*46*s+Math.sin(u*6)*8,y-u*110*s,(26+u*26)*s,{a:Math.sin(u*Math.PI)})}};
// ô đếm kiểu học sinh: vuông + gạch chéo = 5
function tally(x,y,n,s=44,c){for(let i=0;i<n;i++){const b=Math.floor(i/5),q=i%5,X=x+b*(s*1.38),o={w:7,c:c||INK};q===0?ln(X,y,X,y+s,o):q===1?ln(X,y,X+s,y,o):q===2?ln(X+s,y,X+s,y+s,o):q===3?ln(X,y+s,X+s,y+s,o):ln(X-4,y+s+4,X+s+4,y-4,o)}}

// ---------- con mèo: khán giả tỉnh bơ của thế giới thật ----------
function cat(x,y,s=1,o={}){const f=o.f||1,wag=Math.sin(T*(o.wag||2.6))*14,lk=o.look||[0,0],pt='#C7CDE6';at(x,y,[s*f,s],o.r||0,()=>{
  if(o.pose==='loaf'){cur([[62,-14],[104,-10+wag*.3],[112,-44+wag]],{w:13});poly(crv([[-66,0],[-74,-46],[-20,-78],[48,-66],[76,-26],[66,0],[-66,0]]),{w:7});poly(crv([[10,-74],[34,-46],[62,-54],[48,-66],[10,-74]]),{fill:pt,w:4})}
  else{cur([[34,-10],[84,-6],[98,-46+wag*.4],[78,-78+wag]],{w:13});poly(crv([[-42,0],[-46,-52],[-26,-104],[22,-104],[50,-46],[46,0],[-42,0]]),{w:7});ln(-14,-2,-14,-34,{w:5});ln(12,-2,12,-34,{w:5});poly(crv([[24,-96],[30,-62],[48,-44],[40,-78],[24,-96]]),{fill:pt,w:4})}
  const L=o.pose==='loaf';at(L?-52:-4,L?-74:-138,1,(o.tilt||0),()=>{poly([[-46,-22],[-44,-74],[-12,-44]],{w:7});poly([[46,-22],[44,-74],[12,-44]],{w:7,fill:pt});poly(arcP(0,0,54,44,-1.9,-1.9+TAU*.99,26),{w:7});poly([...arcP(0,0,51,41,-1.2,-.1,8),[20,-6]],{fill:pt,w:0});
    const ex=lk[0]*9,ey=lk[1]*7-2;if(o.e==='sleep'||(T+(o.seed||0))%3.7<.13)for(const q of[-20,20])cur([[q-10,0],[q,5],[q+10,0]],{w:4.5});else if(o.e==='wow')for(const q of[-20,20]){circ(q,-2,13,{w:4});spotc(q+ex*.4,-2+ey*.3,6)}else{for(const q of[-20,20]){spotc(q+ex,ey+2,6.5);ln(q-13,-7,q+13,-7,{w:4.5})}}
    cur([[-9,13],[-3,18],[0,13],[3,18],[9,13]],{w:4});for(const d of[-1,1]){ln(d*36,8,d*68,3,{w:3,c:DIM});ln(d*36,14,d*66,17,{w:3,c:DIM})}})})}
const spotc=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=INK;g.fill()};
function spider(x,y,s,o={}){at(x,y,s,o.r||0,()=>{for(const d of[-1,1])for(let i=0;i<3;i++){const a=Math.sin(T*3+i*2+d)*4;cur([[d*40,-16+i*20],[d*(92+i*4),-52+i*34+a],[d*(112-i*4),6+i*36+a]],{w:7})}
  circ(0,0,58,{fill:'#7E88C9',w:7});circ(-24,-10,20,{w:6});circ(26,-10,20,{w:6});ln(-4,-12,6,-12,{w:6});const q=Math.sin(T*2.6)*8;spotc(-24+q,-2,7);spotc(26+q,-2,7);cur([[-14,24],[2,33],[18,24]],{w:5})})}
function openbook(x,y,s,o={}){at(x,y,s,o.r||0,()=>{const f=o.fill||BG;poly([[-96,-58],[0,-46],[96,-58],[96,16],[0,28],[-96,16]],{fill:o.cv||'#E8443A',w:6});poly(crv([[0,14],[-42,0],[-86,6]]).concat([[-86,-62]],crv([[-86,-62],[-42,-68],[0,-52]])),{w:5,fill:f});poly(crv([[0,14],[42,0],[86,6]]).concat([[86,-62]],crv([[86,-62],[42,-68],[0,-52]])),{w:5,fill:f});for(const q of[-44,-28,-12]){ln(-70,q,-20,q+6,{w:4,c:DIM});ln(20,q+6,70,q,{w:4,c:DIM})}
  if(o.flip){const a=Math.cos(o.flip*Math.PI);poly([[0,14],[84*a,6-26*Math.sin(o.flip*Math.PI)],[84*a,-62-34*Math.sin(o.flip*Math.PI)],[0,-52]],{w:5,fill:f})}})}

// ===== VẬT RIÊNG CỦA PHIM "VỤ ÁN CÁ VOI" =====
// Màu theo nơi chốn
const BIEN={sang:'#7fe3ea',nuoc:'#1fa9d8',giua:'#1277c0',sau:'#0c4a9a',day:'#0a2f73'},SH={c:'#ff6b57',d:'#d63a4e',l:'#ffb08f',h:'#ffe0c2'};
const PT={tuong:'#5f7a3c',tuong2:'#6d8a45',toi:'#33472a',toi2:'#25351f',mu:'#e6a91f',mu2:'#c98613',kem:'#fbeec2',go:'#8a5a2b',go2:'#6b4320',chi:'#e8263c'};
// khối có mảng tối ở mép: vẽ hình bằng màu tối rồi cắt trong hình, dời màu sáng đi (dx,dy)
function khoi(d,c,o={}){const {dx=-8,dy=-8,sh=dark(c,.24),rim=0,rc=lite(c,.45)}=o,p=typeof d==='string'?P(d):d;g.fillStyle=sh;g.fill(p);g.save();g.clip(p);g.translate(dx,dy);g.fillStyle=c;g.fill(p);g.translate(-dx,-dy);if(rim){g.save();g.translate(-dx*.5,-dy*.5);g.strokeStyle=rc;g.lineWidth=rim;g.stroke(p);g.restore()}g.restore()}
const pathOf=pts=>{const p=new Path2D(),n=pts.length;let a=pts[n-1],b=pts[0];p.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);for(let i=0;i<n;i++){const u=pts[i],q=pts[(i+1)%n];p.quadraticCurveTo(u[0],u[1],(u[0]+q[0])/2,(u[1]+q[1])/2)}p.closePath();return p};
// ống thuôn theo dãy điểm (vòi, đuôi, tua): bề rộng w0→w1
function ong(pts,w0,w1,c,o={}){const n=pts.length,L=[],R=[];for(let i=0;i<n;i++){const a=pts[max(0,i-1)],b=pts[min(n-1,i+1)],m=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/m,ny=(b[0]-a[0])/m,w=lerp(w0,w1,i/(n-1))/2;L.push([pts[i][0]+nx*w,pts[i][1]+ny*w]);R.unshift([pts[i][0]-nx*w,pts[i][1]-ny*w])}
  const p=new Path2D();[...L].forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));const e=pts[n-1];p.lineTo(e[0],e[1]);R.forEach(q=>p.lineTo(q[0],q[1]));p.closePath();dot(e[0],e[1],w1/2,o.tip||c);
  if(o.sh)khoi(p,c,{dx:o.dx??-w0*.16,dy:o.dy??-w0*.12,sh:o.sh});else{g.fillStyle=c;g.fill(p)}return{L,R,p}}
const bez=(a,b,c,d,n=22)=>Array.from({length:n+1},(_,i)=>{const t=i/n,q=1-t;return[q*q*q*a[0]+3*q*q*t*b[0]+3*q*t*t*c[0]+t*t*t*d[0],q*q*q*a[1]+3*q*q*t*b[1]+3*q*t*t*c[1]+t*t*t*d[1]]});
const spl=(k,u)=>{let i=0;while(i<k.length-2&&u>k[i+1][0])i++;const a=k[i],b=k[i+1],z=k[max(0,i-1)],e=k[min(k.length-1,i+2)],h=b[0]-a[0],m0=(b[1]-z[1])/(b[0]-z[0]||1)*h,m1=(e[1]-a[1])/(e[0]-a[0]||1)*h,t=clamp((u-a[0])/h),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[1]+(t3-t2)*m1};
// ---------- CÁ VOI (thân uốn theo sống lưng). Dài 1000 đơn vị, mũi bên phải. o.tren(pt) vẽ thêm trong tọa độ cá voi: pt(u,v) u 0 mũi→1 đuôi, v −1 lưng→1 bụng
const LOAI_CA={
 xanh:{top:[[0,3],[.03,20],[.1,36],[.18,50],[.24,60],[.36,74],[.5,72],[.66,52],[.8,32],[.92,15],[1,9]],bot:[[0,5],[.03,34],[.1,66],[.2,92],[.32,102],[.45,88],[.6,58],[.78,30],[.92,13],[1,9]],
   mieng:u=>.12+.5*pow(u/.2,1.5),hinge:.2,c:'#3f92d8',lung:'#2a6fc0',bung:'#c9ecf4',ranh:'#7fb9dc',dom:'#8ccbf0',vay:'#2f7fcb',eyeV:.32,eyeU:.215,arch:0,dorsal:1},
 cong:{top:[[0,6],[.03,40],[.09,86],[.17,118],[.25,112],[.31,92],[.42,112],[.55,104],[.7,68],[.84,34],[.94,16],[1,10]],bot:[[0,8],[.03,58],[.1,104],[.2,130],[.34,134],[.5,116],[.66,74],[.8,38],[.93,15],[1,10]],
   mieng:u=>-.35-.75*sin(clamp(u/.27)*PI*.62)+1.35*pow(clamp(u/.27),2.2),hinge:.27,c:'#3a4a86',lung:'#28336a',bung:'#eef6fb',ranh:'#c4d6ea',dom:'#6d80bd',vay:'#303d78',eyeV:.42,eyeU:.285,arch:0,dorsal:0}};
function caVoi(x,y,s=1,o={}){const {dir=1,t=T,amp=1,sp=.26,rot=0,loai='xanh',look=[.3,.1],shut,gape=0,lod=2,smile=.5,vay=0,mau=0,cm='#ff8a70',phase=0,mi=0}=o,K=LOAI_CA[loai],ph=t*sp*TAU+phase,H0=K.hinge;
  const C=c=>mau?mix(c,cm,mau):c,sy=u=>amp*(-9*sin(ph)*(1-u)+66*u*u*sin(ph-2.1*u)),pouch=u=>gape*150*sin(PI*clamp(u/.58))**1.2;
  const pt=(u,v,ex=0)=>{const h=(v<0?spl(K.top,clamp(u))*v:(spl(K.bot,clamp(u))+(v>0?pouch(u)*v:0))*v)+ex,m=(sy(u+.01)-sy(u-.01))/-20,q=hypot(1,m);return[500-1000*u-m/q*h,sy(u)+h/q]};
  const drop=u=>gape*185*pow(clamp(1-u/H0),.85),mv=K.mieng,jaw=u=>{const p=pt(u,min(mv(u),.98));return[p[0]-gape*36*clamp(1-u/H0),p[1]+drop(u)]};
  at(x,y,rot,s*dir,s);
  const mL=pt(.31,.55);at(mL[0]-14,mL[1]-22,.55+.18*sin(ph+1)+vay,.62,.62);khoi('M0 0C-30 40-90 110-190 150C-176 80-110 6-44-22Z',C(dark(K.vay,.28)));done();        // vây xa
  const tl=pt(1,0),ta=atan2(sy(.98)-sy(1),20),fl=.62+.38*cos(ph-1.2);at(tl[0]+6,tl[1],ta);at(0,0,0,1.3,fl*1.35);khoi('M16-8C-30-14-70-58-150-128C-164-84-146-34-104-4C-60 6-20 6 16 8Z',C(dark(K.c,.16)));khoi('M16-8C-20 6-66 50-140 116C-158 78-146 30-104 2C-70-10-20-10 16 8Z',C(K.lung),{dx:6,dy:-7});done();done();   // đuôi
  const N=lod>1?40:22,up=[],lo=[],mo=[],nU=loai==='xanh'?.56:.36,noi=(i,n,e=0)=>{const u=lerp(H0,nU,i/n);return pt(u,min(1,lerp(mv(H0),.92,pow(i/n,1.3))+e))};for(let i=0;i<=N;i++)up.push(pt(i/N,-1));for(let i=N;i/N>=nU;i--)lo.push(pt(i/N,1));for(let i=10;i>0;i--)lo.push(noi(i,10,.14));const Hn=pt(H0,mv(H0));for(let i=0;i<=8;i++)mo.push(pt(H0*(1-i/8),min(mv(H0*(1-i/8)),.98)));
  if(gape>.02){const inn=[...mo.slice().reverse(),...Array.from({length:9},(_,i)=>jaw(H0*(1-i/8)))];g.beginPath();poly2(inn);fill('#8e1c4a');clip(()=>poly2(inn),()=>{const a=pt(.02,.1),b=Hn;for(let i=0;i<26;i++){const k=i/25,q=pt(H0*k,min(mv(H0*k),.98));poly([[q[0]-5,q[1]-6],[q[0]+5,q[1]-6],[q[0]-3,q[1]+60*gape*(1-k*.6)]],i%2?'#f3dcae':'#d9b878')}})}
  const pp=new Path2D();[...up,...lo,Hn,...mo].forEach((q,i)=>i?pp.lineTo(q[0],q[1]):pp.moveTo(q[0],q[1]));pp.closePath();
  g.fillStyle=C(K.c);g.fill(pp);g.save();g.clip(pp);
  const back=[];for(let i=0;i<=N;i++)back.push(pt(i/N,-1.1));for(let i=N;i>=0;i--)back.push(pt(i/N,-.42+.12*sin(i/N*21)));poly(back,C(K.lung));
  if(lod>0)for(let i=0;i<(lod>1?46:16);i++){const u=.24+.68*rand(i*3.1+2),v=-.85+1.35*rand(i*1.9+7),q=pt(u,v),r=(4+11*rand(i*5.3))*(1.15-u*.6);g.save();fade(.28+.3*rand(i));oval(q[0],q[1],r*1.5,r*.75,C(K.dom),.4*rand(i)-.2);g.restore()}
  const bl=[];for(let i=0;i<=N;i++)bl.push(pt(i/N,1.15));for(let i=N;i>=0;i--)bl.push(pt(i/N,lerp(.5,.72,i/N)));poly(bl,C(K.bung));                                       // bụng sáng
  const rim=[];for(let i=0;i<=N;i++)rim.push(pt(i/N,-1));g.beginPath();rim.forEach((q,i)=>i?g.lineTo(q[0],q[1]+3):g.moveTo(q[0],q[1]+3));pen(alpha(lite(C(K.c),.6),.75),7);g.restore();
  // hàm dưới + túi họng
  const J=[];for(let i=0;i<=8;i++)J.push(jaw(H0*i/8));const jn=[];for(let i=0;i<=10;i++)jn.push(noi(i,10));const jb=[];for(let i=14;i>=0;i--){const u=nU*i/14,q=pt(u,1);jb.push([q[0]-gape*36*clamp(1-u/H0),q[1]+drop(u)])}
  const jp=new Path2D();[...J,...jn,...jb].forEach((q,i)=>i?jp.lineTo(q[0],q[1]):jp.moveTo(q[0],q[1]));jp.closePath();g.fillStyle=C(loai==='xanh'?K.bung:'#34427c');g.fill(jp);g.save();g.clip(jp);
  if(loai==='xanh'){for(let k=0;k<(lod>1?8:4);k++){const z=(k+.6)/(lod>1?8:4),gr=[];for(let i=0;i<=14;i++){const u=nU*i/14,a=u<H0?jaw(u):pt(u,lerp(mv(H0),.92,pow((u-H0)/(nU-H0),1.3))),q=pt(u,1),b=[q[0]-gape*36*clamp(1-u/H0),q[1]+drop(u)];gr.push([lerp(a[0],b[0],z),lerp(a[1],b[1],z)])}for(let q=0;q<2;q++)for(let i=1;i<14;i++)gr[i]=[gr[i][0],(gr[i-1][1]+gr[i][1]*2+gr[i+1][1])/4];smoothPts(gr,false);pen(C(K.ranh),lod>1?lerp(2.4,5,clamp(gape*2)):5)}
    poly([...J,...J.map((q,i)=>[q[0],q[1]+19*pow(1-i/8,.6)]).reverse()],C(K.c))}
  else{const q=pt(.07,.78);g.beginPath();g.ellipse(q[0]+4,q[1]+drop(.07)+6,96,44,-.5,0,TAU);fill(C(K.bung));for(let i=0;i<7;i++){const w=pt(.03+.02*i,.74+.05*(i%3));dot(w[0],w[1]+drop(.05),5,C('#2b3870'))}}
  g.restore();
  if(gape<=.02){g.beginPath();[...mo].reverse().forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));const c2=pt(H0+.022,min(1,mv(H0)+.1-.35*smile));g.quadraticCurveTo(Hn[0]-8,Hn[1]+5,c2[0],c2[1]);pen(C(dark(K.lung,.35)),6)}
  if(K.dorsal){const d=pt(.765,-1);at(d[0],d[1]+3,ta*.8);khoi('M22 2C2-4-10-26-34-32C-30-14-34-4-40 6Z',C(K.lung),{dx:4,dy:-2});done()}
  if(loai==='cong'&&lod>0){for(const[u,v,l,r]of[[.45,-.4,60,.3],[.52,-.1,44,-.3],[.38,-.62,36,.8]]){const q=pt(u,v);at(q[0],q[1],r);line(-l/2,0,l/2,0,'#a9b8e6',4);done()}const q=pt(.9,-.2);oval(q[0],q[1],34,8,'#cfdcf5',.05)}
  const e=pt(K.eyeU,K.eyeV-.05);at(e[0],e[1]);oval(0,0,30,24,C(dark(K.c,.2)));eye(0,0,17,{look,shut:shut??blink(t,3),lid:mi,lidc:C(K.lung)});curve(-22,-17,0,-29,22,-15,C(dark(K.lung,.3)),5);done();
  const f=pt(.33,.62);at(f[0],f[1],.12+.22*sin(ph+.6)+vay);khoi('M14-14C-20 20-90 116-216 168C-200 96-132 10-56-26C-30-38 4-36 14-14Z',C(K.vay),{dx:5,dy:-9,rim:4});done();
  if(o.tren)o.tren(pt);done();return(u,v)=>{const p=pt(u,v),c=cos(rot),z=sin(rot);const a=p[0]*s*dir,b=p[1]*s;return[x+a*c-b*z,y+a*z+b*c]}}
// ---------- VOI nhìn ngang, mặt phải. Chân chạm y=0, cao ~520. o.voi=[x,y] đầu vòi (tọa độ riêng), o.tai = độ vẫy tai
function voi(x,y,s=1,o={}){const {dir=1,t=T,pose='stand',sp=.55,look=[.3,.1],shut,smile=.6,c='#7d9bc4',tai=0,voi:V,nga=1,mi=0,cui=0,open=0}=o,D=dark(c,.24),L=lite(c,.18),w=t*sp*TAU,wk=pose==='walk',bob=wk?6*abs(sin(w)):3*sin(t*1.6);
  at(x,y,0,s*dir,s);softShadow(0,4,330,34,.32);
  const leg=(hx,p,col,near)=>{const q=w+p,fx=wk?hx+46*cos(q):hx,fy=wk?-max(0,sin(q))*34:0,kx=(hx+fx)/2+(wk?14*max(0,sin(q)):0),ky=-112;const pts=bez([hx,-270+bob],[hx,-190],[kx,ky-30],[fx,fy-26],10);dot(hx,-268+bob,52,col);ong(pts,104,80,col,near?{sh:dark(c,.13),dx:9,dy:0}:{});box(fx-42,fy-40,84,40,col,14);for(let i=0;i<3;i++)oval(fx+30-i*22,fy-8,10,9,'#f4e6cf')};
  leg(-150,PI*1.0,D);leg(76,.4,D);
  const tl=bez([-268,-350+bob],[-310,-320],[-306,-250],[-300+18*sin(t*2.3),-190],10);ong(tl,20,10,D);at(-300+18*sin(t*2.3),-190,.2*sin(t*2.3));path('M-8-6C-20 20-14 46 0 58C14 46 20 20 8-6Z','#3c3f73');done();
  khoi(P('M-284-330C-292-452-160-512-20-500C120-512 214-460 214-350C214-240 176-176 60-170C-20-150-120-150-196-178C-262-204-282-262-284-330Z'),c,{dx:-6,dy:-26+bob*.2,sh:D});
  for(let i=0;i<6;i++){const a=-230+i*34;curve(a,-270+i*6,a+14,-250,a+40,-262+i*5,alpha(D,.55),4)}
  leg(-196,0,c,1);leg(140,PI+.4,c,1);
  at(236,-420+bob,cui);                                                    // ĐẦU
  const R=V||[150+10*sin(t*1.1),270+10*sin(t*1.7)],tr=bez([92,34],[170,110],[R[0]+(V?-10:20),R[1]-(V?90:120)],R,26);
  if(nga)path('M70 74C96 128 150 150 204 128C170 126 132 104 112 60Z','#e3cfa8');
  ong(tr,104,34,c,{sh:D,dx:9,dy:-6});for(let i=5;i<24;i+=2){const a=tr[i],b=tr[i+1],m=atan2(b[1]-a[1],b[0]-a[0])+PI/2,wd=lerp(104,34,i/26)*.36;line(a[0]-cos(m)*wd,a[1]-sin(m)*wd,a[0]+cos(m)*wd*.4,a[1]+sin(m)*wd*.4,alpha(D,.6),4)}
  khoi(P('M-96-20C-110-104-30-142 44-126C116-110 150-40 138 30C130 84 84 104 40 98C-20 100-84 60-96-20Z'),c,{dx:8,dy:-14,sh:D,rim:5});
  if(nga)khoi('M52 72C74 134 142 164 206 142C222 136 214 122 200 126C156 134 116 108 100 58Z','#fff3d6',{dx:-3,dy:-6,sh:'#e3cfa8'});
  if(open>.05){at(44,92);mouth(0,0,54,{open,smile:.6});done()}else curve(28,86,48,98+8*smile,72,84,D,6);
  oval(62,-26,30,28,D);eye(62,-26,19,{look,shut:shut??blink(t,5),lid:mi,lidc:D});curve(36,-54,62,-66,88,-48,D,6);oval(84,20,16,10,'#ff9d8f88');
  at(-44,-60,.10*sin(t*1.9)+tai,1+.05*sin(t*1.9),1);khoi(P('M20-28C-20-92-124-104-170-44C-206 10-186 104-130 168C-104 194-78 176-66 138C-52 92 6 96 26 40Z'),L,{dx:6,dy:-10,sh:D});path('M-6-14C-40-60-112-66-140-22C-164 22-148 86-116 128C-98 96-84 70-52 58C-22 48-2 30-6-14Z',mix(c,'#ff9f9a',.42));done();
  if(o.dau)o.dau();done();done()}
// ---------- CHUỘT NHẮT đứng hai chân, mặt phải; chân ở y=0, cao ~260
function chuot(x,y,s=1,o={}){const {dir=1,t=T,c='#b98b6a',look=[.4,0],smile=.6,open=0,mood=0,lh,rh,ngoi=0,shut,nghieng=0}=o,D=dark(c,.24),B=lite(c,.55);at(x,y,nghieng,s*dir,s);softShadow(0,4,96,14,.3);
  ong(bez([-50,-26],[-150,10],[-170,-90],[-120-16*sin(t*2.1),-150],20),16,5,'#f29a9a');
  oval(-34,-8,42,14,'#f29a9a');khoi(P('M-74-60C-82-150-40-176 4-176C52-176 78-130 76-62C74-14 40-4 0-4C-46-4-70-16-74-60Z'),c,{dx:-6,dy:-10,sh:D});oval(16,-66,42,54,B);oval(36,-8,42,13,'#ffb0a8');
  const Lh=lh||[4,-92+3*sin(t*3)],Rh=rh||[62,-92+3*sin(t*3+1)];limb(-30,-128,Lh[0],Lh[1],40,40,1,D,17);dot(...Lh,11,'#ffb0a8');
  for(const[ex,k]of[[-52,.86],[34,1]]){at(ex,-246,.08*sin(t*2.7+ex),k);dot(0,0,50,D);dot(3,3,44,c);dot(6,8,30,'#ffa9a4');done()}
  khoi(P('M-66-190C-70-248-20-262 22-256C74-250 120-206 134-176C138-160 122-150 96-146C50-136-60-134-66-190Z'),c,{dx:-3,dy:-9,sh:D,rim:4});path('M34-146C70-138 122-148 134-172C120-168 80-172 34-146Z',B);
  dot(134,-176,13,'#ff6f7d');dot(130,-180,4,'#ffd0d0');for(const k of[-1,0,1])curve(108,-164+k*5,150,-168+k*12,176,-172+k*22+3*sin(t*9),'#fff3e2',3);
  eyes(46,-204,17,{gap:2.7,look,mood,shut:shut??blink(t,7),bc:D});if(open>.05)mouth(98,-146,30,{open});else curve(78,-146,96,-140+8*smile,116,-150,D,5);if(smile>.3&&open<.3)box(100,-146,9,11,'#fff',2);
  limb(34,-126,Rh[0],Rh[1],40,40,-1,c,17);dot(...Rh,11,'#ffb0a8');if(o.dau)o.dau();done()}
// ---------- CHUỘT DŨI TRỤI LÔNG nằm ngang, mặt phải. Dài ~380, chân ở y=0
function chuotDui(x,y,s=1,o={}){const {dir=1,t=T,c='#f2a7a0',pose='stand',look=[.5,0],smile=.6,rot=0,sp=2,cap=0,mui=0}=o,D=dark(c,.2),w=t*sp*TAU,wk=pose==='walk';at(x,y,rot,s*dir,s);softShadow(0,4,190,18,.3);
  const leg=(hx,p,col)=>{const f=wk?hx+20*cos(w+p):hx,fy=wk?-14*max(0,sin(w+p)):0;limb(hx,-52,f,fy-8,30,30,-1,col,22);for(let i=-1;i<2;i++)line(f+4,fy-6,f+18,fy-4+i*5,'#ffd9d2',5)};
  leg(-104,0,D);leg(76,PI,D);ong(bez([-150,-60],[-200,-50],[-222,-30],[-240,-44+6*sin(t*3)],12),20,8,D);
  khoi(P('M-168-70C-172-132-100-152-20-146C60-146 120-150 170-128C206-112 214-74 196-54C170-26 90-20 0-18C-90-16-160-20-168-70Z'),c,{dx:-4,dy:-14,sh:D,rim:5});
  for(let i=0;i<9;i++){const a=-140+i*30;curve(a,-134+abs(i-4)*3,a-12+3*sin(t*2+i),-96,a+2,-52,alpha(D,.55),4)}
  leg(-132,PI,c);leg(110,0,c);
  dot(96,-128,9,D);oval(202,-88,16,20,'#ff8f95');dot(206,-94,3.5,'#8a3f52');dot(206,-82,3.5,'#8a3f52');
  for(const k of[-1,0,1])curve(188,-74+k*8,216,-70+k*14,236,-64+k*22,'#fff',2.5);
  at(150,-104);eye(0,0,10,{look,shut:o.shut??.35});curve(-12,-16,0,-20,12,-14,D,4);done();
  at(188,-60,cap);path('M-8 0C-2 34 6 44 14 44C20 42 20 20 16-4Z','#fff7dc');path('M10-2C16 30 24 40 32 38C38 34 34 14 30-6Z','#ffeec0');done();curve(130,-50,152,-40+6*smile,180,-52,D,5);if(o.dau)o.dau();done()}
// ---------- HƯƠU CAO CỔ (chân ở y=0). dauX,dauY = vị trí đầu
function huou(x,y,s=1,o={}){const {dir=1,t=T,dauX=250,dauY=-900,look=[.2,.5]}=o,c='#ffc04d',D='#e08a2a',N='#a8501f';at(x,y,0,s*dir,s);softShadow(0,4,230,26,.3);
  for(const[a,k]of[[-120,D],[96,D],[-150,c],[130,c]]){ong([[a,-430],[a+4,-240],[a,-20]],46,30,k);box(a-20,-26,42,26,N,6)}
  khoi(P('M-200-470C-210-560-120-590-20-600C80-620 180-600 180-500C180-420 100-390 0-390C-110-384-190-390-200-470Z'),c,{dx:-4,dy:-22,sh:D});
  const nk=bez([110,-520],[190,-640],[dauX-60,dauY+260],[dauX-20,dauY+20],20);ong(nk,130,66,c,{sh:D});for(let i=1;i<20;i+=2){const p=nk[i];at(p[0],p[1],.4*i);poly([[-17,-13],[10,-18],[20,4],[2,17],[-18,10]],N);done()}
  for(let i=0;i<10;i++){at(-158+(i%5)*66+22*(i>4)+10*rand(i),-(i>4?450:535)+14*rand(i+4)-8*(i%5),i);poly([[-24,-18],[14,-24],[26,6],[4,22],[-22,14]],N);done()}
  ong(bez([-196,-500],[-250,-470],[-240,-400],[-236+14*sin(t*2),-330],8),12,6,D);oval(-236+14*sin(t*2),-318,10,24,N);
  at(dauX,dauY,.35);for(const d of[-22,10]){line(d,-40,d-6,-86,D,12);dot(d-6,-90,12,N)}at(-54,-16,-.4+.1*sin(t*2));oval(-20,0,40,16,D);done();
  khoi(P('M-56-20C-50-64 10-66 40-40C70-18 128 4 136 34C140 62 96 70 60 58C10 50-60 40-56-20Z'),c,{dx:-3,dy:-9,sh:D});path('M92 14C122 14 140 30 136 44C130 66 98 68 78 60Z','#ffe3ad');dot(122,30,5,N);curve(80,54,104,60,128,50,N,4);oval(14,-14,22,20,D);eye(14,-14,16,{look});for(let i=-1;i<2;i++)line(14+i*9,-30,14+i*13,-40,N,4);done();done()}
// ---------- TẾ BÀO HIỀN & KẺ NỔI LOẠN
const TB={lam:{c:'#54b9ee',n:'#2a5fc4'},ngoc:{c:'#38cfc0',n:'#0f7f8c'},hong:{c:'#ffa6b4',n:'#c44a84'},vang:{c:'#ffcf5c',n:'#d9822b'}};
function tbHien(x,y,r,o={}){const {k='lam',seed=1,look=[0,.1],smile=.7,mood=0,t=T,mat=1,open=0,sx=1,sy=1,shut}=o,q=TB[k];at(x,y,0,sx,sy);const p=pathOf(blobPts(0,0,r,{seed,t,amp:.045,n:11}));khoi(p,q.c,{dx:-r*.09,dy:-r*.11,sh:dark(q.c,.26),rim:r*.05});
  for(let i=0;i<5;i++){const a=rand(seed+i)*TAU,d=r*(.62+.16*rand(i+seed*2));oval(cos(a)*d,sin(a)*d,r*.09,r*.05,alpha(lite(q.c,.5),.8),a+.8)}
  dot(r*.02,r*.12,r*.5,q.n);dot(-r*.04,r*.05,r*.42,lite(q.n,.16));shine(0,0,r,.5);if(mat){eyes(-r*.02,-r*.02,r*.15,{gap:2.7,look,mood,bc:dark(q.n,.4),shut});mouth(-r*.02,r*.24,r*.2,{smile,open,c:dark(q.n,.5)})}done()}
function keNoiLoan(x,y,r,o={}){const {seed=2,t=T,gai=1,look=[.3,0],k=1,cuoi=1,open=0,tua=1,sx=1,sy=1,rot=0}=o,c=mix('#54b9ee',SH.c,k),n=mix('#2a5fc4','#7a1450',k);at(x,y,rot,sx,sy);
  if(tua*k>.05)for(let i=0;i<9;i++){const a=i/9*TAU+.25*sin(seed+i),l=r*(.5+.42*rand(seed+i*3))*tua*k,b=a+.35*sin(t*1.9+i*1.7);ong(bez([cos(a)*r*.8,sin(a)*r*.8],[cos(a)*(r+l*.4),sin(a)*(r+l*.4)],[cos(b)*(r+l*.7),sin(b)*(r+l*.7)],[cos(b+.3)*(r+l),sin(b+.3)*(r+l)],8),r*.24,r*.05,mix(c,'#a11d4f',.5))}
  const N=22,pts=[];for(let i=0;i<N;i++){const a=i/N*TAU,q=r*(1+.04*sin(a*3+t*2+seed)+(i%2?.11:-.05)*gai*k);pts.push([cos(a)*q,sin(a)*q])}khoi(pathOf(pts),c,{dx:-r*.1,dy:-r*.12,sh:mix(dark(c,.2),'#9c1a4c',.45*k),rim:r*.05,rc:lite(c,.5)});
  for(let i=0;i<7;i++){const a=rand(seed+i*2)*TAU,d=r*(.55+.28*rand(i+seed));dot(cos(a)*d,sin(a)*d,r*(.05+.05*rand(i))*k,mix(c,'#a11d4f',.6))}
  const np=pathOf(blobPts(r*.04,r*.14,r*.52,{seed:seed+4,t,amp:.09,n:9}));g.fillStyle=n;g.fill(np);dot(-r*.04,r*.02,r*.36,lite(n,.12));shine(0,0,r,.4);
  const er=r*.16;eye(-er*1.45,-r*.08,er*1.12,{look,iris:'#2b0a2e',lid:.25*k,lidc:c});eye(er*1.55,-r*.1,er*.88,{look,iris:'#2b0a2e',lid:.1*k,lidc:c});
  line(-er*2.6,-r*.08-er*lerp(1.5,1.75,k),-er*.5,-r*.08-er*lerp(1.5,.95,k),dark(n,.4),er*.36);line(er*.7,-r*.1-er*lerp(1.4,.85,k),er*2.6,-r*.1-er*lerp(1.4,1.8,k),dark(n,.4),er*.36);
  at(0,r*.27,.08,r/100);if(cuoi>0){const w=30+10*cuoi;path(`M${-w}-8Q0 ${16+20*open} ${w}-14Q${w*.7} ${30+30*open} 0 ${28+34*open}Q${-w*.7} ${26+26*open} ${-w}-8Z`,'#3a0a2e');clip(()=>{g.moveTo(-w,-8);g.quadraticCurveTo(0,16+20*open,w,-14);g.quadraticCurveTo(w*.7,30+30*open,0,28+34*open);g.quadraticCurveTo(-w*.7,26+26*open,-w,-8)},()=>{for(let i=-4;i<5;i++)poly([[i*9-6,-10],[i*9+6,-10],[i*9,13+(i%2?5:0)]],'#fff')})}done();done()}
// ---------- CHUỖI DNA: từ (x,y) tới (u,v); dut = độ hở ở giữa; sai = số thứ tự nấc bị sai
const BAZO=[['#ffd24a','#ff6b57'],['#45d6c4','#6a7dff'],['#ff6b57','#ffd24a'],['#6a7dff','#45d6c4']];
function dna(x,y,u,v,o={}){const {r=70,n=26,t=T,sp=.18,w=14,a='#ffffff',b='#cfe3ff',tw=2.2,sai=-1,p=1,ph=0,mo=0}=o,L=hypot(u-x,v-y);at(x,y,atan2(v-y,u-x));const N=n,K=i=>i/N*tw*TAU+t*sp*TAU+ph,A=[],B=[];
  for(let i=0;i<=N*p;i++){const X=i/N*L,k=K(i),op=typeof mo==='function'?mo(i/N):mo;A.push([X,sin(k)*r-op,cos(k)]);B.push([X,-sin(k)*r+op,-cos(k)])}
  const seg2=(S,c,front)=>{for(let i=0;i<S.length-1;i++)if((S[i][2]>=0)===front)line(S[i][0],S[i][1],S[i+1][0],S[i+1][1],front?c:mix(c,'#3553b8',.35),front?w:w*.8)};
  seg2(A,a,false);seg2(B,b,false);for(let i=0;i<A.length;i++){const c=BAZO[floor(rand(i+3)*4)],op=typeof mo==='function'?mo(i/N):mo,ya=A[i][1],yb=B[i][1],m=(ya+yb)/2,g1=op>4?.32:.5;line(A[i][0],ya,A[i][0],lerp(ya,yb,g1),i===sai?SH.c:c[0],w*.62);line(A[i][0],yb,A[i][0],lerp(yb,ya,g1),i===sai?'#3a0a2e':c[1],w*.62)}
  seg2(A,a,true);seg2(B,b,true);done()}
// ---------- NGƯỜI GÁC TP53: tròn, mũ kê pi, còi, gậy chỉ đường
function nguoiGac(x,y,s=1,o={}){const {t=T,look=[.2,.1],lh,rh,open=0,mood=0,seed=0,c='#2fb7a8',hold}=o,b=3*sin(t*2.4+seed);at(x,y+b,0,s);softShadow(0,96-b,60,12,.3);
  for(const d of[-1,1]){line(d*22,70,d*24,92-b,'#1c5b66',18);oval(d*28,94-b,20,9,'#123c4a')}
  khoi(P('M-62 0C-66-58-30-72 0-72C34-72 66-56 62 4C60 56 34 80 0 80C-38 80-60 52-62 0Z'),c,{dx:-6,dy:-9,sh:dark(c,.26),rim:4});box(-60,24,120,15,'#12505c',4);box(-10,21,22,21,'#ffd24a',4);
  const Lh=lh||[-78,34],Rh=rh||[78,34];limb(-50,-4,...Lh,32,32,1,dark(c,.22),18);limb(50,-4,...Rh,32,32,-1,c,18);dot(...Lh,12,'#fff');dot(...Rh,12,'#fff');if(hold){at(...Rh);hold();done()}
  eyes(4,-22,13,{gap:2.6,look,mood,bc:'#123c4a',shut:blink(t,seed)});mouth(4,2,22,{open,smile:.5,c:'#123c4a'});
  path('M-56-56C-54-106 54-110 58-58C30-72-28-72-56-56Z','#1f6fae');path('M-60-52C-30-76 34-76 62-52C44-44 20-50 0-50C-22-50-44-44-60-52Z','#123c6a');dot(2,-80,10,'#ffd24a');done()}
// ---------- ĐOM THÁM TỬ: mũ dạ mù tạt, khăn quàng, kính lúp / đèn pin
function domTT(x,y,s=1,o={}){dom(x,y,s,{fly:o.fly??1,...o,hat(){path('M-52 24C-20 44 24 44 54 22L50 44C22 60-22 60-50 46Z',SH.c);path('M-44 42L-58 86L-34 92L-26 50Z',SH.d);
   at(0,-100,o.mu||-.05);path('M-100 6C-60-14 60-14 100 6C64 26-64 26-100 6Z','#9a6410');path('M-62 0C-66-64-34-78-6-66C18-80 62-66 60 0C30 12-30 12-62 0Z',PT.mu);path('M24-72C52-66 62-40 60 0C48 5 36 8 24 9C40-20 40-50 24-72Z',PT.mu2);path('M-63-14C-30 0 30 0 61-14L60 4C30 15-30 15-62 4Z','#7a2338');path('M-100 6C-60-10 60-10 100 6C60 2-60 2-100 6Z',lite(PT.mu,.25));done();
   if(o.hold){g.save();const R=o.rh||[86,50];g.translate(...R);o.hold();g.restore()}if(o.them)o.them()}})}
function kinhLup(r=46){line(6,8,r*1.05,r*1.5,'#5a3417',15);dot(-r*.45,-r*.65,r+8,'#c98613');dot(-r*.45,-r*.65,r,'#c9f4ff');g.save();fade(.6);path(`M${-r*1.1} ${-r*.9}Q${-r*.7} ${-r*1.4} ${-r*.1} ${-r*1.35}`,'#ffffff',8);g.restore()}
// ---------- SỢI CHỈ ĐỎ (vật dẫn): võng nhẹ, rung; p = độ dài đã căng
function chiDo(x,y,u,v,p=1,o={}){if(p<=0)return;const {sag=40,w=7,c=PT.chi}=o,m=[(x+u)/2,(y+v)/2+sag+4*sin(T*2+x)],N=24;for(const[dy,k,ww]of[[7,'#00000033',w],[0,c,w],[-1.5,lite(c,.35),w*.3]]){g.beginPath();for(let i=0;i<=N*clamp(p);i++){const q=quad([x,y],m,[u,v],i/N);i?g.lineTo(q[0],q[1]+dy):g.moveTo(q[0],q[1]+dy)}pen(k,ww)}return quad([x,y],m,[u,v],clamp(p))}
function ghim(x,y,c=SH.c){dot(x+3,y+5,11,'#00000030');dot(x,y,11,c);dot(x-3,y-4,4,lite(c,.6))}
// ảnh chụp ghim trên bảng: ve(w,h) vẽ trong khung, gốc ở giữa
function anh(x,y,w,h,r,ve,o={}){const {p=1,nen='#bfe8ee',vien='#fffdf0'}=o;if(p<=0)return;at(x,y,r,outBack(p));g.save();fade(.28);box(-w/2+7,-h/2+11,w,h,'#1c1408',4);g.restore();box(-w/2,-h/2,w,h,vien,4);clip(()=>g.rect(-w/2+12,-h/2+12,w-24,h-46),()=>{g.fillStyle=nen;g.fillRect(-w/2,-h/2,w,h);ve(w,h)});if(o.sau)o.sau();ghim(0,-h/2+4,o.gc);done()}
function dauLoai(x,y,t,s=1,r=-.2,qa=true){if(t<0)return;const k=t<.12?lerp(3,1,t/.12):1+.06*exp(-t*9)*sin(t*50);at(x,y,r,s*k);fade(min(1,t/.08));g.beginPath();g.roundRect(-150,-62,300,124,14);pen('#d61f3c',13);text(0,4,'LOẠI',92,{c:'#d61f3c',w:900,qa});done()}
// ---------- PHÒNG THÁM TỬ (nền tĩnh)
function phongVe(){g.fillStyle=vgrad(0,1080,'#7d9648',PT.tuong,'#46602f');g.fillRect(0,0,W,H);for(let i=0;i<24;i++)box(i*84,0,42,760,'#ffffff0d');box(0,700,W,16,PT.mu2);box(0,716,W,400,'#4c3a1e');box(0,716,W,14,'#6b5228');
  // cửa sổ
  box(118,96,450,470,PT.go2,10);box(138,116,410,430,'#ffb46b');clip(()=>g.rect(138,116,410,430),()=>{g.fillStyle=vgrad(116,546,'#ff9a6b','#ffd08a','#ffe8b0');g.fillRect(138,116,410,430);dot(420,300,64,'#fff1c4');for(let i=0;i<9;i++){const h=90+130*rand(i+2);box(130+i*48,546-h,46,h,i%2?'#a4546a':'#8a4566');for(let r=0;r<h/34-1;r++)for(let q=0;q<2;q++)if(rand(i*7+r*3+q)<.6)box(138+i*48+q*18,556-h+r*32,9,14,'#ffe28a')}});box(334,116,16,430,PT.go2);box(138,320,410,14,PT.go2);
  for(let i=0;i<7;i++)box(130,104+i*17,426,11,i%2?'#f2c14a':'#e6a91f',3);line(520,220,520,330,PT.kem,4);dot(520,334,9,PT.kem);
  // kệ sách
  box(1500,60,380,656,PT.go2,8);for(let r=0;r<4;r++){box(1520,80+r*160,340,140,'#3d2712');let x=1528;for(let i=0;x<1830;i++){const w=16+22*rand(r*9+i),h=78+48*rand(r*5+i*3);if(rand(r*3+i*7)<.86)box(x,220+r*160-h,w,h,['#e8b33a','#c9503f','#4f8c7a','#f3e2b0','#7a9a4a','#a35a2a'][floor(rand(r*11+i)*6)],2),box(x+3,220+r*160-h*.72,w-6,5,'#ffffff66');x+=w+3}}
  // tủ hồ sơ
  box(1300,420,180,296,'#8a9a52',6);for(let i=0;i<3;i++){box(1312,432+i*94,156,84,'#a3b264',5);box(1362,448+i*94,56,18,PT.kem,3);box(1366,486+i*94,48,9,'#4d5a2c',4)}}
const phong=()=>stamp('phong',0,0,W,H,phongVe);
function denBan(x,y,s,sang=1){at(x,y,0,s);if(sang>0){g.save();fade(.5*sang);poly([[-120,-232],[60,-232],[330,60],[-420,60]],vgrad(-232,60,'#fff3b0',alpha('#ffe27a',0)));g.restore()}path('M-70 0h140v-14q-70-22-140 0z','#2d4a34');line(0,-14,30,-120,'#c98613',12);line(30,-120,-30,-220,'#c98613',12);path('M-130-214C-120-286 40-296 66-214Z','#2f8f5f');path('M20-276C50-262 62-240 66-214H10Z','#226b48');box(-132,-218,200,12,'#ffd24a',5);if(sang>0){glow(-32,-200,190,'#ffe88a',.6*sang);oval(-32,-208,42,13,'#fffbe0')}done()}
function banLam(y=820,o={}){box(-40,y,W+80,H,'#7a4c22');box(-40,y,W+80,26,'#a96d35');g.save();fade(.35);for(let i=0;i<9;i++)curve(-40,y+60+i*30,900,y+48+i*34,1960,y+66+i*29,'#5d3817',4);g.restore()}
// bìa hồ sơ, mo 0..1 mở nắp. gốc = giữa
function hoSo(x,y,s,r=0,mo=0,o={}){at(x,y,r,s);g.save();fade(.3);box(-292,-196,600,420,'#1c1408',12);g.restore();khoi(P('M-300-190H-110L-86-222H60L84-190H300V206H-300Z'),'#d99a34',{dx:-5,dy:-7,sh:'#b3771c'});if(mo>0){box(-276,-168,552,350,'#fffaf0',4);if(o.trong)o.trong()}
  const k=1-mo*1.0;if(mo<1){g.save();g.translate(0,206);g.scale(1,max(.02,k));g.translate(0,-206);khoi(P('M-300-170H300V206H-300Z'),'#efb548',{dx:-5,dy:-6,sh:'#cf8d26'});if(mo<.5){box(-210,-96,420,150,PT.kem,8);g.beginPath();g.roundRect(-198,-84,396,126,5);pen('#c98613',4);if(o.bia)o.bia()}g.restore()}done()}
// ---------- nền biển nhiều lớp
function bienSau(o={}){const {c=[BIEN.day,BIEN.sau,BIEN.giua,BIEN.nuoc,BIEN.sang],shaft=1,n=26,ran=1,bub=1}=o;bg(...c);if(shaft)lightShafts({a:.17*shaft,h:1000});if(ran){hills(930,'#0d3f8e',{seed:21,amp:70});hills(1010,'#0a2f73',{seed:33,amp:50})}if(bub)bubbles(n,{a:.4,r:9})}
function sanHo(x,y,s,c=SH.c,seed=1){at(x,y,.03*sin(T*1.1+seed),s);const nh=(a,b,l,w,d)=>{const u=a+cos(l)*w*6,v=b+sin(l)*w*6;line(a,b,u,v,d%2?c:dark(c,.12),w);if(d>0){nh(u,v,l-.42-.2*rand(seed+d),w*.76,d-1);nh(u,v,l+.38+.2*rand(seed*2+d),w*.76,d-1)}else dot(u,v,w*.8,lite(c,.35))};nh(0,0,-PI/2,26,4);done()}
function dan(x,y,n,s,c,seed=1,sp=60){for(let i=0;i<n;i++){const a=x+rand(seed+i)*420+T*sp,b=y+rand(seed+i*3)*180+12*sin(T*2+i);fish((a+300)%(W+600)-300,b,s*(.7+.5*rand(i)),{c,f:lite(c,.4),seed:i,dir:sp>0?1:-1})}}
function tom(x,y,s,seed=0,rot=0){at(x,y,rot+.25*sin(T*8+seed),s);curve(-20,0,0,-16,20,2,'#ff7a5c',11);curve(-20,0,-30,4,-36,-6,'#ffb08f',6);for(let i=0;i<4;i++)line(-10+i*8,0,-14+i*8,12+3*sin(T*14+i+seed),'#ffc7a6',3);dot(17,-1,3.4,'#2b0a2e');line(20,0,36,-8,'#ffc7a6',2.5);done()}
function nguoiTi(x,y,s,i,o={}){const c=['#ff6b57','#ffd24a','#2fb7a8','#ff9f43','#8f6cf0','#fff3d6'][i%6],k=['#ffcf9f','#c98457','#8b5148'][i%3];at(x,y,o.r||0,s);line(-3,0,-3,-10,'#25306b',5);line(3,0,3,-10,'#25306b',5);box(-7,-27,14,19,c,6);dot(0,-33,6.5,k);g.beginPath();g.arc(0,-34.5,6.8,PI,TAU);fill('#2a1746');if(o.gio){line(5,-22,11,-40,c,4.5)}if(o.du){line(9,-24,9,-70,'#5a3417',2);path('M-18-66C-14-92 32-92 36-66C28-71 20-71 9-66C0-71-10-71-18-66Z',c)}done()}

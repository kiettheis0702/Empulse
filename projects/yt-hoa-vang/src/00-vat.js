// ---------- YT-HOA-VANG: thế giới sách dựng đứng (pop-up). Mọi vật là mảnh giấy cắt: viền kem, bóng đổ, đinh tán ở khớp ----------
const GIAY='#fff3da',MAN='#7c1f4e',MAN2='#a83263',MAND='#4a1238',CHAM='#221a56',CHAM2='#37308a',DO='#e2374a',VANG='#ffc53a',NGOC='#1f9e93',SAP='#e0263c',MUC='#2a1240';
const DVANG=[[0,'#4d170f'],[.22,'#a14f10'],[.42,'#dd8a16'],[.62,'#ffc034'],[.8,'#ffe27e'],[1,'#fffbe2']];
const rampVang=k=>{k=clamp(k);for(let i=1;i<DVANG.length;i++)if(k<=DVANG[i][0]){const a=DVANG[i-1],b=DVANG[i];return mix(a[1],b[1],(k-a[0])/(b[0]-a[0]))}return DVANG[5][1]};
let _lut=null;const lutVang=()=>_lut||(_lut=Array.from({length:256},(_,i)=>{const c=rampVang(i/255);return[1,3,5].map(j=>parseInt(c.substr(j,2),16))}));
// thớ giấy: rắc sợi mảnh, phủ lên từng mảnh cắt
const thoGiay=()=>layer('thoGiay',512,512,()=>{for(let i=0;i<620;i++){const x=rand(i)*512,y=rand(i*1.7+3)*512,a=rand(i*2.3)*TAU,l=5+13*rand(i*3.1);curve(x,y,x+cos(a)*l*.6+3,y+sin(a)*l*.6,x+cos(a)*l,y+sin(a)*l,i%2?'#ffffff':'#3a1030',.8+rand(i*7))}});
function phuTho(w,h,a=.1,phang=0){g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;for(let x=0;x<w;x+=512)for(let y=0;y<h;y+=512)g.drawImage(thoGiay(),x,y);g.globalAlpha=phang?0:1;g.fillStyle=lgrad(0,0,w*.7,h,'#ffffff20','#ffffff00','#2a083026');g.fillRect(0,0,w,h);g.restore()}
// mảnh giấy: {base, vàng (2 pha), bóng}. (ox,oy) = điểm neo trong khung w×h. q = độ nét
const _manh=new Map();
function manh(key,w,h,ox,oy,draw,o={}){let m=_manh.get(key);if(m)return m;const {q=1,e=7,ec=GIAY}=o,Wq=round(w*q),Hq=round(h*q);
  const T0=layer('T:'+key,Wq,Hq,()=>{g.save();g.scale(q,q);g.translate(ox,oy);draw();g.restore();phuTho(Wq,Hq,.1,o.phang)});
  const nen=(k,c)=>layer(k,Wq,Hq,()=>{if(e)for(let i=0;i<20;i++)g.drawImage(T0,cos(i/20*TAU)*e*q,sin(i/20*TAU)*e*q);g.drawImage(T0,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,Wq,Hq)});
  const E=nen('E:'+key,ec),S=nen('S:'+key,'#1a0526'),B=layer('B:'+key,Wq,Hq,()=>{g.drawImage(E,0,0);g.drawImage(T0,0,0)});
  m={w,h,ox,oy,q,B,S,G:null,mk(){if(m.G)return m.G;return m.G=[0,1].map(ph=>layer('G'+ph+':'+key,Wq,Hq,()=>{const id=T0.getContext('2d').getImageData(0,0,Wq,Hq),d=id.data,L=lutVang();
    for(let y=0,i=0;y<Hq;y++)for(let x=0;x<Wq;x++,i+=4){if(!d[i+3])continue;const l=(.3*d[i]+.59*d[i+1]+.11*d[i+2])/255,X=x/q,Y=y/q,v=.25+l*.5+.12*sin((X*.8+Y*.62)/64+ph*2.4)+.06*sin((X-Y*.4)/21+ph*3),c=L[max(0,min(255,round(v*255)))];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]}
    const t=document.createElement('canvas');t.width=Wq;t.height=Hq;t.getContext('2d').putImageData(id,0,0);g.save();g.drawImage(E,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#ffeeb0';g.fillRect(0,0,Wq,Hq);g.restore();g.drawImage(t,0,0)}))}};
  _layers.delete('E:'+key);_manh.set(key,m);return m}
// vẽ mảnh. v = 0..1 mức hóa vàng lan từ (gx,gy) (tọa độ riêng của mảnh), R = bán kính lan
function ve(m,x,y,r=0,s=1,o={}){const {v=0,gx=0,gy=0,R=max(m.w,m.h)*1.05,sh=12,sx=1,sy=1,a=1,bong=.3}=o;if(a<=0||s<=0)return;const im=c=>g.drawImage(c,-m.ox,-m.oy,m.w,m.h);
  if(sh&&bong){g.save();fade(bong*a);at(x+sh*.75,y+sh,r,s*sx,s*sy);im(m.S);done();g.restore()}
  g.save();fade(a);at(x,y,r,s*sx,s*sy);
  if(v<1)im(m.B);
  if(v>0){const G=m.mk(),k=.5+.5*sin(T*1.5+x*.004),f=()=>{im(G[0]);g.save();fade(k);im(G[1]);g.restore()};
    if(v>=1)f();else{const q=R*v;g.save();smoothPts(blobPts(gx,gy,q,{n:14,amp:.07,sp:1.4}));g.clip();f();g.restore();g.save();g.globalCompositeOperation='lighter';g.beginPath();g.arc(gx,gy,q+10,0,TAU);g.arc(gx,gy,max(0,q-26),0,TAU,true);g.clip();fade(.75);im(G[1]);g.restore()}}
  done();g.restore()}
const lapLanh=(x,y,w,h,n=6,seed=1,a=1,sz=20)=>{for(let i=0;i<n;i++){const k=frac(T*.55+rand(seed+i));g.save();fade(a*sin(k*PI));spark(x+(rand(seed+i*3+floor(T*.55+rand(seed+i)))-.5)*w,y+(rand(seed+i*5+floor(T*.55+rand(seed+i)))-.5)*h,sz*(.5+.7*rand(i+seed)),'#fffbe0');g.restore()}};
// mảnh dựng đứng bật lên từ nếp gấp: k = 0 nằm rạp, 1 đứng thẳng
function dung(m,x,y,k,s=1,o={}){k=max(0,k);if(k<.02)return;ve(m,x,y,(1-min(1,k))*(o.nga||0),s,{...o,sy:k*(o.sy||1),sh:(o.sh??14)*min(1,k)});if(k<.97)ve(m,x,y,0,s,{...o,sy:k*(o.sy||1),sh:0,a:0})}
const bat=(t,i=0,b=.05,st=.07,len=.5)=>outBack((t-b-i*st)/len);            // độ bật của mảnh thứ i
// đinh tán ở khớp
function dinh(x,y,r=11){dot(x+2,y+3,r,'#1a052666');dot(x,y,r,'#b9793a');dot(x-r*.15,y-r*.2,r*.72,'#e9b878');dot(x-r*.35,y-r*.4,r*.25,'#fff6e0')}
const day=(x,y0,y,c='#fff3da99')=>line(x,y0,x,y,c,2.5);
// tay hai khúc bằng giấy
function canh(x,y,u,v,L,bend,c,w){const d=min(hypot(u-x,v-y),2*L-.5),a=atan2(v-y,u-x),b=a+bend*Math.acos(clamp(d/(2*L),-1,1)),ex=x+cos(b)*L,ey=y+sin(b)*L,X=x+cos(a)*d,Y=y+sin(a)*d;
  const st=(dx,dy,cc,ww)=>{g.beginPath();g.moveTo(x+dx,y+dy);g.lineTo(ex+dx,ey+dy);g.lineTo(X+dx,Y+dy);pen(cc,ww)};st(8,12,'#1a05264d',w+8);st(0,0,GIAY,w+13);st(0,0,c,w);g.beginPath();g.moveTo(ex,ey);g.lineTo(X,Y);pen(lite(c,.09),w*.86);dinh(ex,ey,w*.17);return{x:X,y:Y,r:atan2(Y-ey,X-ex)}}
// ---------- sáp màu ----------
function sap(pts,c=SAP,w=14,p=1,seed=1){if(p<=0)return;const o=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=max(1,floor(hypot(b[0]-a[0],b[1]-a[1])/14));for(let j=0;j<n;j++)o.push([lerp(a[0],b[0],j/n),lerp(a[1],b[1],j/n)])}o.push(pts[pts.length-1]);const m=max(2,ceil2(o.length*clamp(p)));
  for(let j=0;j<4;j++){g.save();fade(j?.55:.8);if(j)g.setLineDash([w*(1.1+j*.4),w*.22,w*.6,w*.3*j]);g.lineDashOffset=j*13+seed*7;g.beginPath();for(let i=0;i<m&&i<o.length;i++){const q=[o[i][0]+(rand(seed*3+i*1.3+j*57)-.5)*w*.34+(j-1.5)*w*.16,o[i][1]+(rand(seed+i*2.1+j*31)-.5)*w*.34+(j-1.5)*w*.12];i?g.lineTo(...q):g.moveTo(...q)}pen(j===2?lite(c,.25):c,j?w*.55:w*.72);g.restore()}}
const ceil2=x=>floor(x)+(x>floor(x)?1:0);
const cung=(x,y,rx,ry,a=0,b=TAU,n=26)=>Array.from({length:n+1},(_,i)=>[x+cos(a+(b-a)*i/n)*rx,y+sin(a+(b-a)*i/n)*ry]);
// ---------- nền sách ----------
function san(y,c,o={}){const {c2=dark(c,.28),gx=960,seed=1,hoa=1,hc=lite(c,.13)}=o;g.fillStyle=vgrad(y,H,c2,c,lite(c,.05));g.fillRect(-W,y,W*3,H*2);
  if(hoa)for(let i=0;i<46;i++){const k=rand(seed+i*1.9),yy=y+18+(H-y+60)*k*k,z=.3+1.1*k,x=gx+(rand(seed+i*3.3)-.5)*2600*(.6+k*.5);at(x,yy,0,z,z*.5);if(i%3)path('M0 0Q14-26 0-52Q-14-26 0 0M0 0Q26 14 52 0Q26-14 0 0M0 0Q14 26 0 52Q-14 26 0 0M0 0Q-26 14-52 0Q-26-14 0 0',hc);else ring(0,0,26,hc,7);done()}
  // nếp gáy sách
  poly([[gx-6,y],[gx+6,y],[gx+110,H+20],[gx-110,H+20]],alpha('#12021e',.16));poly([[gx-2,y],[gx+2,y],[gx+22,H+20],[gx-22,H+20]],alpha('#12021e',.35));line(gx,y,gx+24,H,alpha('#ffffff',.14),4)}
function mayGiay(x,y,s,c=GIAY,o={}){const m=manh('may'+c,420,220,210,150,()=>{path('M-180 40Q-196-30-124-34Q-112-104-40-92Q0-150 66-108Q118-122 132-60Q196-52 180 10Q178 44 140 44H-150Q-172 46-180 40Z',c);path('M-150 44Q-120 4-70 22Q-30-10 20 18Q70-4 104 24Q140 14 160 40L140 44Z',dark(c,.12));for(let i=0;i<4;i++)curve(-110+i*66,-30-10*(i%2),-86+i*66,-58,-60+i*66,-32,dark(c,.13),5)});if(o.day!==0)day(x,-60,y-90*s);ve(m,x,y,.02*sin(T*.8+x),s,{sh:16,...o})}
function cayGiay(x,y,s,i=0,k=1,o={}){const C=o.c||[['#1c7a6d','#2fa58c'],['#c2425f','#e8697a'],['#d98932','#f3b14c'],['#5b3a8e','#8359bd'],['#247b52','#4fae62']][i%5];const kieu=i%3,m=manh('cay'+i%15+(o.c?o.c[0]:''),260,420,130,400,()=>{path('M-14 0L-9-190H9L14 0Z','#5b2a3c');
    if(kieu===0){path('M0-390C96-330 116-190 74-110Q0-70-74-110C-116-190-96-330 0-390Z',C[0]);path('M0-360C64-310 80-200 50-134Q0-108-50-134C-80-200-64-310 0-360Z',C[1]);for(let j=0;j<4;j++)for(const d of[-1,1])curve(0,-140-j*48,d*20,-160-j*48,d*(40-j*6),-190-j*46,C[0],6);line(0,-120,0,-330,C[0],6)}
    else if(kieu===1){for(const[a,b,r,q]of[[-48,-190,62,0],[50,-200,64,0],[0,-270,82,0],[-34,-206,42,1],[40,-222,44,1],[4,-284,54,1]])dot(a,b,r,C[q]);for(let j=0;j<9;j++)dot(-60+rand(j+i)*120,-310+rand(j*3+i)*150,7,GIAY)}
    else for(let j=0;j<4;j++){poly([[-104+j*20,-90-j*70],[0,-200-j*62],[104-j*20,-90-j*70]],C[j%2]);for(let q=-2;q<3;q++)dot(q*(34-j*5),-96-j*70,6,GIAY)}});dung(m,x,y,k,s,{sh:10,nga:.1,...o})}
function doiGiay(y,c,o={}){const {amp=60,wl=520,ph=0,dx=0,b=1,ch=lite(c,.12),e=9}=o,f=x=>y+amp*sin((x+dx)/wl+ph)+amp*.4*sin((x+dx)/wl*2.4+ph*2);const sh=(d,cc)=>{g.beginPath();g.moveTo(-80,H+300);for(let x=-80;x<=W+80;x+=32)g.lineTo(x,f(x)+d);g.lineTo(W+80,H+300);g.closePath();fill(cc)};g.save();g.translate(0,-e-9);sh(0,alpha('#1a0526',.22));g.restore();sh(-e,GIAY);sh(0,c);if(b)for(let j=1;j<5;j++){g.beginPath();for(let x=-80;x<=W+80;x+=32){const v=f(x)+j*(26+j*5);x>-80?g.lineTo(x,v):g.moveTo(x,v)}pen(alpha(ch,.8-j*.14),6)}return f}
// trang giấy lật qua (k 0→1): từ phải sang trái, gáy ở giữa
function latTrang(k,c=GIAY,ve2){if(k<=0||k>=1)return;const a=k*PI,x=cos(a),nang=sin(a);g.save();const X=960+x*1100,bn=-190*nang;g.beginPath();g.moveTo(960,-40);g.bezierCurveTo(lerp(960,X,.35),-40+bn*.8,lerp(960,X,.8),-40+bn,X,-40+bn*.4);g.lineTo(X,H+40-bn*.25);g.bezierCurveTo(lerp(960,X,.8),H+40-bn*.6,lerp(960,X,.35),H+40-bn*.5,960,H+40);g.closePath();
  g.save();g.translate(x>0?-50:50,20);fill('#1a052644');g.restore();fill(hgrad(min(960,X),max(960,X),x>0?dark(c,.3):dark(c,.05),c,x>0?lite(c,.4):dark(c,.34)));pen(GIAY,8);g.clip();if(ve2)ve2(X,x);g.restore()}
const tia=(x,y,o={})=>rays(x,y,{n:18,sp:.012,...o});

// ===== VẬT DÙNG CHUNG CHO NỬA SAU
// nhân viên nhìn từ sau lưng
function nvLung(n,x,y,s=1,o={}){const q=NV[n],{dau=0,lh,rh}=o;at(x,y,0,s);path('M-190 420C-206 80-170-110-64-150H64C170-110 206 80 190 420Z',KEM);path('M-130 420C-140 60-110-90-58-146H58C110-90 140 60 130 420Z',XQ);path('M20-146H58C110-90 140 60 130 420H60C80 120 60-60 20-146Z',XQ2);for(const d of[-1,1])line(d*46,-140,d*20,60,q.m,16);box(-34,-196,68,64,dark(q.da,.25),16);
  at(0,-290,dau);for(const d of[-1,1])oval(d*(q.rx-2),6,20,28,q.da);if(n===0){oval(0,-6,q.rx+12,q.ry+8,q.toc);dot(0,-q.ry-34,50,q.toc);curve(-60,-60,0,-100,60,-60,lite(q.toc,.15),10)}else if(n===1){for(let i=0;i<16;i++){const a=i/16*TAU;dot(cos(a)*78,-8+sin(a)*70,40,i%3?q.toc:lite(q.toc,.1))}dot(0,-6,84,q.toc)}else if(n===2){path('M-122 120C-150-40-128-146 0-150C128-146 150-40 122 120Q0 150-122 120Z',q.toc);for(let i=0;i<4;i++)curve(-70+i*46,-90,-80+i*52,20,-76+i*50,116,lite(q.toc,.18),7)}else if(n===3){box(-q.rx-4,-q.ry-46,q.rx*2+8,200,q.toc,30);box(-q.rx+8,20,q.rx*2-16,60,q.da,26)}else{path('M-116 60C-140-110-60-154 0-150C80-150 134-60 114 60Q0 96-116 60Z',q.toc);curve(-60,-90,0,-120,70,-80,lite(q.toc,.35),9)}
  line(-q.rx-6,-10,-q.rx+14,-10,q.m2,10);line(q.rx+6,-10,q.rx-14,-10,q.m2,10);done();
  for(const[d,h]of[[-1,lh],[1,rh]])if(h){const e=limb(d*140,-86,h[0],h[1],150,150,d<0?1:-1,d<0?KEM:KEM2,58);const a=atan2(h[1]+86,h[0]-d*140);at(e[0],e[1],a);box(-30,-28,30,56,XQ,8);done();tay(e[0]+cos(a)*12,e[1]+sin(a)*12,a,1.05,q.da,{mo:.4,lat:d})}done()}
const muBH=(x,y,s,c=VG)=>{at(x,y,0,s);path('M-44 8C-44-34 44-34 44 8Z',c);box(-52,4,112,11,dark(c,.2),5);box(-8,-26,14,30,lite(c,.35),5);done()};
// tế bào đội mũ công trường
function tho(i,x,y,s,o={}){dan(i,x,y,s,o);muBH(x,y-106*s,s*(o.dir||1)*.92,o.mu||VG)}
// gương mặt người thân, tròn, ấm. Gốc giữa mặt
const GM=[{da:'#e0a07a',toc:'#5a3148',k:'me'},{da:'#c9855f',toc:'#e8e4ee',k:'ong'},{da:'#8f5b47',toc:'#221a38',k:'ban'},{da:'#f3c6a2',toc:'#c9763a',k:'be'},{da:"#d99a78",toc:"#d6cfe0",k:"me"}];
function guongMat(i,x,y,s,o={}){const q=GM[i]||GM[i%4],{look=[0,0],smile=.8,open=0,shut}=o,d2=dark(q.da,.18);at(x,y,o.r||0,s);if(q.k==='me'){path('M-130 110C-160-40-120-140 0-146C120-140 160-40 130 110Q90 150 60 100H-60Q-90 150-130 110Z',q.toc)}if(q.k==='ban'){for(let j=0;j<13;j++){const a=PI*.9+j*PI*1.2/12;dot(cos(a)*98,-26+sin(a)*88,42,q.toc)}}if(q.k==='ong')for(const d of[-1,1])dot(d*96,0,34,q.toc);if(q.k==='be')for(const d of[-1,1]){dot(d*118,-50,44,q.toc);dot(d*84,-64,15,HG)}
  for(const d of[-1,1])oval(d*100,10,18,26,q.da);oval(0,0,102,106,q.da);clip(()=>g.ellipse(0,0,102,106,0,0,TAU),()=>{g.save();fade(.5);g.beginPath();g.rect(-200,-200,400,400);g.ellipse(-16,-10,106,108,0,0,TAU,true);fill(d2);g.restore();if(q.k==='me')path('M-120-20C-70-40-30-70-10-104C30-60 80-44 120-24V-150H-120Z',q.toc);if(q.k==='be')path('M-120-40C-60-60-20-50 0-76C20-50 60-60 120-40V-150H-120Z',q.toc);if(q.k==='ban')path('M-120-54Q0-92 120-54V-150H-120Z',q.toc)});
  if(q.k==='ong'){path('M-46 44C-30 30 30 30 46 44C40 60-40 60-46 44Z',q.toc);for(const d of[-1,1])ring(d*40,-4,32,'#7a4a60',5);curve(-60,-60,-40,-70,-20,-62,q.toc,9);curve(60,-60,40,-70,20,-62,q.toc,9)}for(const d of[-1,1])oval(d*62,34,20,12,'#ff6a5a55');eyes(0,0,19,{gap:4.1,look,shut,bc:q.toc});path('M-4 14Q-10 30 2 31Q10 31 11 27',d2,5);mouth(0,q.k==='ong'?66:54,44,{smile,open,c:'#5a1c3a'});done()}
// giọt nước
const giot=(x,y,r,c,a=0)=>{at(x,y,a,r/20);path('M0-30C12-12 20-2 20 8A20 20 0 0 1-20 8C-20-2-12-12 0-30Z',c);oval(-7,8,4,8,'#ffffff88',.3);done()};
// vi khuẩn vẽ riêng: ba dáng, màu dạ quang trên nền mận
const VKC=['#b6f04a','#ffd23f','#5ff0c8','#ff7ac0','#7ac8ff','#ff9f4a'];
function vk(i,x,y,s,o={}){const c=o.c||VKC[i%6],{rot=0,look=[.3,0],smile=.7,open=0,mood=0,shut,tay:tq=0,vali=0,di=1}=o,c2=dark(c,.35),w=T*7+i*1.7;at(x,y+(di?4*sin(w):0),rot+.05*sin(w*.6),s);const k=i%3;
  if(k===0){for(let j=0;j<8;j++){const X=-56+j*16;curve(X,j%2?30:-30,X+6*sin(w+j),j%2?48:-48,X+11*sin(w+j),j%2?60:-60,c2,5)}box(-72,-34,144,72,c2,36);box(-72,-38,144,68,c,34);box(-54,-32,80,14,lite(c,.45),7)}
  else if(k===1){for(let j=0;j<11;j++){const a=j/11*TAU+.1*sin(w);line(cos(a)*40,sin(a)*40,cos(a)*62,sin(a)*62,c2,6);dot(cos(a)*62,sin(a)*62,6,c)}dot(3,5,48,c2);dot(0,0,47,c);oval(-16,-20,18,10,lite(c,.5),-.5)}
  else{g.beginPath();for(let j=0;j<=20;j++){const X=-84+j*8.4,Y=18*sin(j*.62+w*.5);j?g.lineTo(X,Y):g.moveTo(X,Y)}pen(c2,56);g.beginPath();for(let j=0;j<=20;j++){const X=-84+j*8.4,Y=18*sin(j*.62+w*.5)-4;j?g.lineTo(X,Y):g.moveTo(X,Y)}pen(c,48)}
  const ex=k===1?0:34,ey=k===2?18*sin((118/8.4)*.62+w*.5)-6:-6;eyes(ex,ey,12,{gap:2.6,look,mood,shut,bc:MN,seed:i});mouth(ex,ey+20,20,{smile,open,c:MN});
  if(tq)for(const d of[-1,1]){const e=limb(d*(k===1?30:44),10,d*70,-46-14*sin(w*1.3+d),34,34,d<0?1:-1,c2,8);dot(e[0],e[1],8,c)}if(vali){line(-60,12,-84,30,c2,7);box(-116,26,52,38,[HG,XQ3,VG2][i%3],7);curve(-98,26,-90,12,-82,26,MN,5)}done()}
// chữ ký nguệch ngoạc: đường cong vô nghĩa, không đọc ra tên. v = biến thể; tra điểm theo q 0..1
// búi rối ba vòng lệch tâm + răng cưa + vệt quẹt ngược: cố ý không có hình chữ cái nào
function kyDiem(q,v=0){const R=v?1.3:1,A=(q)=>{const u=q/.46,a=u*TAU*3.35-1.1;return[-235+u*70+118*R*(1+.22*sin(a*1.37+v))*cos(a),6+88*R*(1+.3*cos(a*.83+1+v*.5))*sin(a+.45*cos(a))]},B=(q)=>{const u=(q-.46)/.3;return[-120+u*(v?400:380),-8-lerp(112,34,clamp(u))*cos(u*PI*7.0+v*.25)*(1+.2*sin(u*9+v))]},C=(q)=>{const u=clamp((q-.76)/.24),[x,y]=u<.55?quad([262,30],[330,215],[-40,150],u/.55):quad([-40,150],[-330,96],[v?170:372,v?128:96],(u-.55)/.45);return[x,y]},m=(p,r,k)=>[lerp(p[0],r[0],k),lerp(p[1],r[1],k)],k1=seg(q,.43,.5),k2=seg(q,.74,.79);let P=k1<1?A(q):B(q);if(k1>0&&k1<1)P=m(P,B(q),k1);if(k2>0)P=m(P,C(q),k2);return P}
function kyVe(p,c,w,v=0,o={}){if(p<=0)return;const n=max(2,ceilN(320*p));g.beginPath();for(let i=0;i<=n;i++){const q=i/n*p,[x,y]=kyDiem(q,v);i?g.lineTo(x,y):g.moveTo(x,y)}pen(c,w);}
const ceilN=x=>Math.ceil(x);
// cửa hàng rào, biển khóa
function oKhoa(x,y,s,c=VG){at(x,y,0,s);curve(-22,-10,0,-74,22,-10,'#cfd9e6',12);box(-36,-14,72,60,c,10);box(6,-14,30,60,dark(c,.18),10);dot(0,10,9,MUC);box(-4,12,8,20,MUC);done()}
// chạy lại đúng khung của một cảnh cũ (dùng ở xem-lai)
function chieuLai(id,t,x,y,w,h,fx=960,fy=540,z=1){const sc=KZ.order.find(q=>q.id===id);if(!sc)return;const T0=T,ck=KZ.check;clip(()=>g.roundRect(x,y,w,h,18),()=>{g.save();g.translate(x+w/2,y+h/2);const k=max(w/W,h/H)*z;g.scale(k,k);g.translate(-fx,-fy);T=sc.start+t;KZ.scenes[id](_ctx(sc,T));T=T0;KZ.check=ck;g.restore()})}

// VẬT CHỦ ĐẠO: chiếc xe cũ, người lái ("bạn"), hành khách vi khuẩn, đồng hồ đo đường
// CHỮ TAN TRƯỚC KHI CẮT: tatChu(s,'cụm từ',lead) gọi trước pha cũ thì chữ của pha đó mờ hết ngay trước nhát cắt; chữ pha mới hiện khi nhát cắt đã qua gần hết
let MOCHU=1;const _chuGoc=text;text=function(x,y,s,size=48,o={}){if(MOCHU>=1)return _chuGoc(x,y,s,size,o);g.save();fade(MOCHU);const w=_chuGoc(x,y,s,size,o);g.restore();return w};
const tatChu=(s,ph,lead=.2)=>{MOCHU=1-clamp((s.t-s.at(ph)+lead+.3)/.26)},chuMoi=k=>{MOCHU=clamp((k-.88)/.12)};
{const goc=KZ.film;KZ.film=o=>goc(Object.fromEntries(Object.entries(o).map(([id,f])=>[id,s=>{MOCHU=1;f(s);MOCHU=1}])))}
const XE={than:'#17b3b0',than2:'#0d8791',sang:'#6fe6d6',kem:'#fff0d2',kem2:'#e8cfa6',go:'#b3653a',go2:'#8a452b',go3:'#d78a55',xich:'#cfd8ea',toi:'#1d1740'};
const TAU2=TAU/2,vong=(a,n)=>((a%n)+n)%n;                                       // phần dư luôn dương
function rai(w,n,seed,fn){for(let i=0;i<n;i++){const x=(i+rand(seed+i*1.31))*w/n;for(const d of[-w,0,w])fn(x+d,i)}}   // rải vật vào ô lặp, hai mép khớp nhau
function lop(key,w,h,y,off,draw,x0=-500,x1=W+500){const im=layer(key,w,h,draw);let x=x0-vong(off+x0,w);for(;x<x1;x+=w)g.drawImage(im,round(x),y)}      // lớp nền lặp, trôi theo off
const PX=(d,rule)=>g.fill(P(d),rule);
function banh(x,y,r,rot,o={}){                                                  // bánh xe; chay = 0..1 lốp chảy
  const {chay=0,t=T,seed=0}=o;at(x,y);
  if(chay>0){g.beginPath();g.moveTo(-r*1.02,-r*.1);g.bezierCurveTo(-r*1.1,r*.8,-r*(1.25+.5*chay),r*1.02,-r*(1.3+.5*chay),r*1.04);
    g.lineTo(r*(1.25+.45*chay),r*1.04);g.bezierCurveTo(r*(1.2+.4*chay),r*1,r*1.1,r*.8,r*1.02,-r*.1);g.closePath();fill('#231a45');
    for(let i=0;i<4;i++){const k=vong(t*.55+i*.27+seed*.4,1),xx=(-.9+i*.6)*r;oval(xx,r*(1+k*1.35),r*.11*(1-k*.35),r*(.18+.1*k),'#231a45')}}
  dot(0,0,r,'#231a45');ring(0,0,r*.9,'#3a2d66',r*.07);dot(0,0,r*.64,'#0f0c2a');dot(0,0,r*.58,XE.xich);dot(r*.05,r*.06,r*.5,'#9fb0cf');dot(0,0,r*.48,XE.xich);
  g.save();g.rotate(rot);for(let i=0;i<5;i++){g.rotate(TAU/5);box(-r*.055,-r*.46,r*.11,r*.3,'#6f7fa8',r*.05)}g.restore();dot(0,0,r*.17,'#ff7a45');dot(-r*.05,-r*.05,r*.06,'#ffd9a0');done()}
// ---------- người lái: nửa người. gốc ở cổ. nón = bầu kính thở ----------
const NGUOI={da:'#d98f63',da2:'#b96f4b',toc:'#3a1f45',toc2:'#5a3166',ao:'#ffb52e',ao2:'#e08a1c',khan:'#ef4668'};
function bau(x,y,s=1,o={}){                                                     // bầu kính thở
  at(x,y,0,s);g.save();fade(.2);dot(0,-46,74,'#c9f6ff');g.restore();ring(0,-46,74,'#e9fdff',6);g.save();fade(.85);g.beginPath();g.arc(0,-46,60,-2.7,-1.75);pen('#ffffff',9);g.beginPath();g.arc(0,-46,60,-1.6,-1.45);pen('#ffffff',9);g.restore();
  box(-52,14,104,20,'#dfe7f5',10);box(-52,24,104,10,'#9fb0cf',5);done()}
function taiXe(x,y,s=1,o={}){
  const {look=[.4,0],smile=.4,open=0,mood=0,non=1,ngu=0,ngh=0,mo=0,dir=1,than=1,lh,rh,am=26,L=62,shut}=o;at(x,y,0,s*dir,s);
  if(than){path('M-78 150C-86 70-66 34-26 26H26C66 34 86 70 78 150Z',NGUOI.ao);path('M10 26H26C66 34 86 70 78 150H30C44 96 36 50 10 26Z',NGUOI.ao2);curve(0,60,-2,100,0,150,NGUOI.ao2,5)}
  g.save();g.rotate(ngh);path('M-34 20Q0 48 34 20L36 40Q0 66-36 40Z',NGUOI.khan);path('M14 40L34 32L40 84L18 88Z',dark(NGUOI.khan,.2));box(-14,-6,28,34,NGUOI.da2,10);
  oval(0,-52,58,57,NGUOI.toc);oval(5,-40,46,45,NGUOI.da);dot(-40,-34,11,NGUOI.da);dot(-40,-34,5,NGUOI.da2);
  path('M-54-46C-52-104 44-116 56-62C40-72 24-80 14-90C2-70-20-60-34-58C-36-44-42-40-48-22C-54-26-56-36-54-46Z',NGUOI.toc);path('M-34-88C-18-104 14-106 30-92C10-98-14-96-34-88Z',NGUOI.toc2);path('M4-100Q8-124 28-122Q18-112 20-98Z',NGUOI.toc);
  oval(-14,-20,10,6,'#ff6f6f55');oval(38,-20,8,6,'#ff6f6f55');
  if(ngu){curve(-10,-40,0,-32,10,-40,NGUOI.toc,4.5);curve(24,-40,33,-32,42,-40,NGUOI.toc,4.5)}else eyes(17,-42,10.5,{gap:3.3,look,mood,bc:NGUOI.toc,shut:shut??blink(T,.3)});
  curve(24,-32,30,-24,22,-22,NGUOI.da2,4);mouth(17,-10,24,{smile,open});if(mo){for(let i=0;i<3;i++){const k=vong(T*.8+i*.33,1);g.save();fade((1-k)*mo);path(`M${-36+i*42} ${-78+k*44}q-7 12 0 16q8-3 0-16`,'#8fe9ff');g.restore()}}
  if(non)bau(4,0,.98);g.restore();
  if(lh){limb(-56,62,lh[0],lh[1],L,L,1,NGUOI.ao2,am);dot(lh[0],lh[1],am*.62,NGUOI.da)}if(rh){limb(54,62,rh[0],rh[1],L,L,-1,NGUOI.ao,am);dot(rh[0],rh[1],am*.62,NGUOI.da)}done()}
// ---------- hành khách: chuỗi vi khuẩn. gốc ở đáy chuỗi, đầu ở trên ----------
const VK={hong:{a:'#ff7fa6',b:'#c93f86',c:'#ffd0c2'},luc:{a:'#35d39a',b:'#0f8f7c',c:'#c8ffd0'}};
function vk(x,y,s=1,o={}){
  const {n=4,c=VK.hong,look=[.3,0],smile=.8,open=0,mood=0,t=T,lac=1,rot=0,vay,shut,tach=0,mat=1,seed=0,dir=1}=o;at(x,y,rot,s*dir,s);const pos=[];
  for(let i=0;i<n;i++){const r=i===n-1?54:36+3*sin(i*2);pos.push([lac*(9+i*2.4)*sin(t*2.1+i*.9+seed),0,r])}let yy=0;for(let i=0;i<n;i++){const r=pos[i][2];yy-=i?r+pos[i-1][2]-14:r*.85;pos[i][1]=yy}
  if(tach>0){const h=pos[n-1];pos.push([h[0]+118*tach,h[1]+14*tach,54])}
  for(const[a,b,r]of pos)dot(a,b,r+9,alpha(c.c,.38));
  if(vay!=null){const h=pos[n-1],ax=h[0]+96+14*sin(vay*13),ay=h[1]-66-10*cos(vay*13);curve(h[0]+34,h[1]+18,h[0]+92,h[1]+18,ax,ay,c.b,13);dot(ax,ay,15,c.a)}
  pos.forEach(([a,b,r],i)=>{dot(a,b,r,c.b);dot(a-r*.05,b-r*.06,r*.9,c.a);g.save();fade(.55);dot(a-r*.16,b-r*.2,r*.6,lite(c.a,.28));g.restore();if(i<n-1||!mat){for(let k=0;k<3;k++)dot(a+r*.45*cos(k*2.2+i),b+r*.42*sin(k*2.2+i),r*.13,c.b)}});
  for(let q=n-1;q<pos.length&&mat;q++){const[a,b,r]=pos[q];for(let k=0;k<7;k++){const w=-2.75+k*.42;curve(a+cos(w)*r*.96,b+sin(w)*r*.96,a+cos(w)*r*1.2,b+sin(w)*r*1.2,a+cos(w+.1*sin(t*3+k))*r*1.38,b+sin(w+.1*sin(t*3+k))*r*1.38,c.b,5)}
    dot(a,b,r*.99,c.b);dot(a-r*.05,b-r*.06,r*.9,c.a);oval(a-r*.3,b-r*.55,r*.26,r*.13,lite(c.a,.55),-.5);oval(a-r*.5,b+r*.24,r*.15,r*.1,alpha(c.b,.5));oval(a+r*.62,b+r*.24,r*.13,r*.1,alpha(c.b,.5));
    eyes(a+r*.08,b-r*.02,r*.27,{gap:2.7,look,mood,shut:shut??blink(t,q+seed),bc:'#3a1040'});mouth(a+r*.08,b+r*.36,r*.42,{smile,open,c:'#3a1040'})}
  done()}
// ---------- xe nhìn ngang, đầu xe bên phải. gốc: mặt đường, giữa xe. dài 560 = 5,7 m ----------
const _XE_THAN='M-278-58L-281-104Q-281-118-268-124L-246-190Q-240-207-222-208L36-210Q64-210 82-194L140-130L250-116Q276-112 280-88L283-56Q283-38 268-38H-266Q-279-38-278-58Z',
 _XE_KINH=['M-236-190L-162-192V-130L-256-130Z','M-150-192L-42-194V-130H-150Z','M-30-194L36-194Q54-194 66-182L116-130H-30Z'];
function xe(x,y,s=1,o={}){
  const {lan=0,nhun=0,nghieng=0,chay=0,binh=1,hang=1,khach,lai={},cua=0,den=0,xuong=0,bong=.35,buiMau,dir=1,trong=1,am=0}=o;
  at(x,y,0,s*dir,s);if(bong)softShadow(0,4,320,20,bong);
  at(0,nhun+chay*13,nghieng);
  // trong xe
  g.save();for(const d of _XE_KINH)path(d,'#22346b');g.restore();
  clip(()=>{g.rect(-262,-196,400,68)},()=>{box(-240,-184,70,44,'#8fd9ee');box(-146,-184,98,44,'#8fd9ee');path('M-26-184H30L74-140H-26Z','#a9e8f5');box(-152,-166,30,60,'#5a2d5e',10);box(-44,-170,32,60,'#5a2d5e',10);
    if(khach)khach();if(trong){taiXe(20,-124,.5,{non:1,rh:[116,18],L:44,am:22,...lai});ring(92,-126,24,'#1d1740',7)}});
  // thân
  g.fillStyle=vgrad(-210,-38,lite(XE.than,.12),XE.than,XE.than2);PX(_XE_THAN+_XE_KINH.join(''),'evenodd');
  path('M-246-190Q-240-207-222-208L36-210Q64-210 82-194L84-192Q66-199 40-199H-222Q-236-199-240-190Z',XE.kem);
  path('M-281-104Q-281-116-270-121L142-124L250-112Q274-109 279-94L279-90H-280Z',XE.sang);
  box(-268,-92,436,40,XE.go,6);box(-268,-92,436,12,XE.go3,6);for(let i=0;i<9;i++)curve(-256+i*48,-70+4*sin(i*3),-236+i*48,-76,-214+i*48,-68+3*sin(i),XE.go2,3);g.beginPath();g.roundRect(-268,-92,436,40,6);pen(XE.kem,5);
  line(-156,-122,-156,-46,XE.than2,4);line(-36,-122,-36,-46,XE.than2,4);line(122,-122,122,-46,XE.than2,4);box(-66,-108,24,8,XE.xich,4);box(52,-108,24,8,XE.xich,4);
  box(172,-88,90,7,XE.than2,3);box(172,-74,90,7,XE.than2,3);
  dot(262,-86,17,'#fff7d0');ring(262,-86,17,XE.xich,6);box(-280,-104,12,30,'#ff4b4b',5);if(den){glow(262,-86,90,'#fff2a8',.8*den);g.save();fade(.32*den);poly([[270,-94],[760,-190],[760,34],[270,-76]],hgrad(270,760,'#fff4b8',alpha('#fff4b8',0)));g.restore()}
  box(232,-60,60,15,XE.xich,7);box(-292,-60,62,15,XE.xich,7);box(232,-51,60,6,'#8c9cc2',3);box(-292,-51,62,6,'#8c9cc2',3);
  g.save();fade(.3);path('M-222-190L-190-191L-214-132L-244-131Z','#ffffff');path('M-108-192L-76-193L-104-131L-138-131Z','#ffffff');path('M4-193L26-194L8-131L-18-131Z','#ffffff');g.restore();
  if(cua>0){const w=112*cos(cua*1.25);clip(()=>{g.rect(-152,-196,112,156)},()=>{box(-152,-196,112,156,'#2a1d4f');box(-146,-120,100,74,'#5a2d5e',12);box(-146,-90,100,18,'#7a3d72',9);if(o.trongCua)o.trongCua()});
    g.save();g.translate(-40,0);poly([[0,-196],[0,-40],[w*.62+46*sin(cua*1.25),-22],[w*.62+46*sin(cua*1.25),-214]],XE.than2);poly([[7,-188],[7,-128],[w*.62+38*sin(cua*1.25),-124],[w*.62+38*sin(cua*1.25),-202]],'#9fe3f5');poly([[4,-90],[4,-56],[w*.62+42*sin(cua*1.25),-46],[w*.62+42*sin(cua*1.25),-84]],XE.go);g.restore()}
  // nóc
  box(-226,-222,276,7,XE.xich,3);for(let i=0;i<5;i++)box(-218+i*64,-220,7,14,'#8c9cc2',2);
  if(hang){box(-222,-270,74,48,'#ef4668',9);box(-222,-270,74,14,'#ff8a9a',9);box(-196,-280,24,12,'#8a1f45',5);box(-206,-256,42,4,'#8a1f45');box(-142,-256,58,34,'#ffd34d',7);box(-142,-256,58,10,'#fff3b0',6)}
  if(binh){box(-74,-264,124,42,'#2f6df0',21);box(-74,-264,124,15,'#7fb0ff',10);box(-50,-264,9,42,'#ffffff');box(14,-264,9,42,'#ffffff');dot(-20,-243,9,'#ffffff');dot(-7,-243,9,'#ffffff');dot(-20,-243,4,'#2f6df0');dot(-7,-243,4,'#2f6df0');box(48,-250,16,15,'#ffc531',4);g.beginPath();g.moveTo(62,-242);g.bezierCurveTo(96,-244,88,-206,52,-188);pen('#ffc531',6)}
  done();
  box(-226,-62,104,26,'#0f0c2a',24);box(116,-62,104,26,'#0f0c2a',24);banh(-174,-44,45,lan,{chay});banh(168,-44,45,lan+.6,{chay,seed:1});done()}
// ---------- cầu đường: y = mép trước mặt đường. bánh xe đứng ở y-22 ----------
const CAU={ast:'#3b2d5e',ast2:'#4c3b74',ben:'#76609c',toi:'#2a1c4a',vach:'#ffe08a',tru:'#54417c',tru2:'#3b2b5e'};
function cauSau(y,off,c=CAU,o={}){const {tru=1,sau=520,gian=640}=o;
  if(tru)for(let x=-gian*2-vong(off,gian);x<W+gian*2;x+=gian){poly([[x,y+30],[x+96,y+30],[x+112,y+sau],[x-16,y+sau]],c.tru);poly([[x+60,y+30],[x+96,y+30],[x+112,y+sau],[x+66,y+sau]],c.tru2);box(x-26,y+34,148,20,c.ben,5);box(x-26,y+46,148,8,c.toi,4)}
  box(-W,y-58,W*3,60,c.ast);box(-W,y-58,W*3,7,c.ast2);for(let x=-600-vong(off,210);x<W+600;x+=210)poly([[x+8,y-35],[x+112,y-35],[x+104,y-26],[x,y-26]],c.vach);
  box(-W,y-2,W*3,36,c.ben);box(-W,y-2,W*3,7,lite(c.ben,.35));box(-W,y+24,W*3,10,c.toi)}
function cauTruoc(y,off,c=CAU){for(let x=-600-vong(off,320);x<W+600;x+=320){box(x,y-20,15,30,c.toi,4);box(x+2,y-17,11,9,'#ff8a5c',2)}}
function moc(x,y,s,so,o={}){at(x,y,0,s);box(-9,-150,18,152,'#cfd8ea',4);box(3,-150,6,152,'#8c9cc2',3);box(-92,-250,184,108,'#0f7a6c',14);g.beginPath();g.roundRect(-84,-242,168,92,9);pen('#ffffff',5);text(0,-196,so,o.size||58,{w:900});done()}
// ---------- đồng hồ đo đường ----------
function dongHo(x,y,s,km,o={}){const {n=4,vien='#cfd8ea',don=1}=o,cw=78,h=112,w=n*cw+(don?96:0)+36;at(x,y,o.r||0,s);
  box(-w/2-14,-h/2-24,w+28,h+52,'#120b30',26);box(-w/2-14,-h/2-30,w+28,h+52,vien,26);box(-w/2-4,-h/2-20,w+8,h+32,'#8c9cc2',20);box(-w/2,-h/2-14,w,h+24,'#1a1240',18);
  const v=max(0,km);for(let i=0;i<n;i++){const q=v/pow(10,i),xx=-w/2+18+(n-1-i)*cw,d=floor(q+1e-6)%10,nay=i?0:-9*pow(1-min(1,frac(q)*3),2)*(frac(v)>0);
    box(xx+4,-h/2,cw-8,h,vgrad(-h/2,h/2,'#aab2cc','#ffffff','#aab2cc'),8);box(xx+4,-2,cw-8,4,'#1a124022');text(xx+cw/2,4+nay,String(d),82,{c:'#1a1240',w:800})}
  if(don)text(w/2-54,8,'km',48,{c:'#ffd84d',w:800});done()}

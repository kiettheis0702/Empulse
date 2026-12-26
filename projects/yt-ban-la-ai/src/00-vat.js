// ===== VẬT VÀ NHÂN VẬT RIÊNG: yt-ban-la-ai. Xanh cơ quan, hồng dấu, kem; trong người thì san hô, mận, hổ phách.
const MUC='#14213f',XQ='#1d6a93',XQ2='#154a70',XQ3='#3f9dbf',XQ4='#93d6da',XQ5='#d6f2ec',KEM='#fff3dc',KEM2='#f4dcb2',KEM3='#d8b384',HG='#ff4f84',HG2='#c62a64',HG3='#ffa6c1',VG='#ffc53d',VG2='#ee9222',SH='#ff7a5c',SH2='#d8474f',SH3='#ffb48e',SH4='#ffd9b8',MN='#4b1b47',MN2='#7a2c5e',MN3='#a8456f',TIM='#6a4bc4',TIM2='#4a2f96',LAM='#2fb3a4',LAM2='#157a78';
// ---------- tay: găng tròn ba ngón, xoay theo r. mo = độ xòe
function tay(x,y,r,s,c,o={}){const {mo=.5,lat=1}=o,c2=dark(c,.2);at(x,y,r,s,s*lat);for(let i=0;i<3;i++){at(14,-14+i*15,(i-1)*.3*mo,1);box(-6,-9,46-abs(i-1)*7,18,i%2?c:mix(c,c2,.35),9);done()}dot(0,0,28,c);at(-4,-22,-1.1+.5*mo,1);box(-6,-9,40,19,c2,9);done();done()}
// ---------- NHÂN VIÊN quầy. n = 0..4: cùng đồng phục, cùng kính, khác mặt. Gốc = ngực, ngang mặt quầy
// khác nhau ở ba chỗ nhìn ra được: tóc, kính (dáng + màu), nơ. Cùng áo gi-lê, cùng tư thế
const NV=[{da:'#e9a77d',toc:'#4a2a3c',rx:98,ry:116,k:'tron',m:HG,m2:HG2,m3:HG3},{da:'#c47f5b',toc:'#33213a',rx:112,ry:104,k:'vuong',m:VG,m2:VG2,m3:'#fff0b4'},{da:'#f3c6a2',toc:'#a8432f',rx:100,ry:110,k:'meo',m:'#38b8a4',m2:LAM2,m3:'#b4f2e2'},{da:'#8f5b47',toc:'#2a2140',rx:106,ry:110,k:'vuong',m:'#a184f0',m2:'#5b3fb4',m3:'#ddd0ff'},{da:'#f2b38c',toc:'#e8ac3a',rx:100,ry:112,k:'tron',m:'#ff8a5c',m2:'#cf4a34',m3:'#ffd0b0'}];
function gong(x,y,r,k,d){g.beginPath();if(k==='vuong')g.roundRect(x-r*1.02,y-r*.86,r*2.04,r*1.76,r*.36);else if(k==='meo'){g.ellipse(x,y+r*.06,r*1.02,r*.9,0,0,TAU);g.moveTo(x+d*r*.1,y-r*.8);g.quadraticCurveTo(x+d*r*.8,y-r*.95,x+d*r*1.5,y-r*1.18);g.quadraticCurveTo(x+d*r*1.35,y-r*.35,x+d*r*.98,y+r*.12);g.closePath()}else g.arc(x,y,r,0,TAU)}
function mucKinh(x,y,r,look,mood,shut,phan,q=NV[0],d=1){gong(x,y,r+9,q.k,d);fill(q.m2);gong(x,y,r+4,q.k,d);fill(q.m);if(q.k==='vuong'){box(x-r*.92,y-r*.76,r*1.84,r*1.56,'#e9fbf7',r*.28)}else dot(x,y,r-4,'#e9fbf7');if(phan)clip(()=>g.arc(x,y,r-4,0,TAU),()=>phan(x,y,r));else eye(x,y+2,r*.62,{look,shut:shut??blink(T,1.3),c:'#ffffff'});clip(()=>g.arc(x,y,r-4,0,TAU),()=>poly([[x-r*.9,y+r*.2],[x+r*.1,y-r],[x+r*.45,y-r],[x-r*.6,y+r*.6]],'#ffffff38'));if(q.k==='vuong')line(x-r*.7,y-r*.86,x+r*.2,y-r*.86,q.m3,5);else ring(x,y,r+3,q.m3,5,-2.6,-1.4)}
function dauNV(n,o={}){const {look=[0,0],mood=0,open=0,smile=.15,shut,phan}=o,q=NV[n],d2=dark(q.da,.18),{rx,ry}=q;
  if(n===0){dot(0,-ry-34,50,q.toc);dot(-14,-ry-50,18,lite(q.toc,.18));oval(0,-18,rx+14,ry+12,q.toc)}
  if(n===1){for(let i=0;i<13;i++){const a=PI+.05+i*(PI-.1)/12;dot(cos(a)*(rx+4),-24+sin(a)*(ry+2),36,i%3?q.toc:lite(q.toc,.1))}}
  if(n===2){path('M-122 70C-150-40-128-146 0-150C128-146 150-40 122 70C96 84 80 60 82 20H-82C-80 60-96 84-122 70Z',q.toc)}
  if(n===3){box(-rx-8,-ry-46,rx*2+16,120,q.toc,26)}
  if(n===4){path('M-116 10C-140-120-60-158 20-150C110-150 134-70 114 10Z',q.toc)}
  for(const d of[-1,1]){oval(d*(rx-2),6,20,28,n===2?d2:q.da);if(n!==2)oval(d*(rx-2),8,9,15,d2)}
  oval(0,0,rx,ry,q.da);clip(()=>g.ellipse(0,0,rx,ry,0,0,TAU),()=>{g.save();fade(.6);g.beginPath();g.rect(-200,-200,400,400);g.ellipse(-16,-12,rx+4,ry+2,0,0,TAU,true);fill(d2);g.restore();
    if(n===0)path('M-120-40C-90-70-30-92 10-84C50-92 90-70 120-40V-160H-120Z',q.toc);
    if(n===1){for(let i=0;i<7;i++)dot(-96+i*32,-104+8*(i%2),34,i%2?q.toc:lite(q.toc,.1));box(-116,-60,24,86,q.toc,8);box(92,-60,24,86,q.toc,8)}
    if(n===2){path('M-120-20C-90-60-70-90-40-112C10-60 70-52 120-30V-160H-120Z',q.toc);for(let i=0;i<7;i++)dot((i-3)*15+(i>2?22:-22),44+7*(i%2),3.4,'#c9784f')}
    if(n===3){box(-130,-160,260,86,q.toc);poly([[20,-160],[52,-160],[40,-74],[14,-74]],'#a9aec8')}
    if(n===4){path('M-120-30C-60-100 40-60 130-74V-170H-120Z',q.toc);curve(-90,-70,-20,-108,90,-86,lite(q.toc,.35),8)}});
  for(const d of[-1,1])oval(d*64,48,18,10,'#ff5a5a44');
  const bw=[8,13,7,17,9][n],bc=n===4?'#a8701f':q.toc;for(const d of[-1,1])curve(d*24,-60-mood*(d*0)+(mood<0?12*-mood:0)-(mood>0?4*mood:0),d*54,-78-8*mood,d*86,-62+(mood>0?-6*mood:0),bc,bw);
  if(n===0)path('M-6 6C-10 30-22 44-14 54C-4 62 14 60 18 50C18 36 8 26 8 6Z',d2);if(n===1)dot(0,38,17,d2);if(n===2)path('M-4 14Q-16 40 0 42Q14 40 10 32Q6 24 4 14Z',d2);if(n===3){oval(0,40,26,14,d2);oval(0,34,15,10,q.da)}if(n===4)path('M-5 8L-14 46Q0 54 14 46L5 8Z',d2);
  line(-14,-14,14,-14,q.m,9);for(const d of[-1,1])line(d*92,-18,d*(rx+2),-12,q.m2,8);
  mucKinh(-52,-10,46,look,mood,shut,phan,q,-1);mucKinh(52,-10,46,look,mood,shut,phan,q,1);mouth(0,72,n===3?62:52,{smile,open,c:'#5a1c3a'})}
function nhanVien(n,x,y,s=1,o={}){const {lean=0,lh=[-150,40],rh=[150,40],dau=0,mo=.5,keoTay=true,truoc}=o,q=NV[n];at(x,y,lean,s);
  path('M-160 130C-176-40-150-150-60-172H60C150-150 176-40 160 130Z',KEM);path('M20-172H60C150-150 176-40 160 130H70C110 10 90-110 20-172Z',KEM2);
  path('M-118 130C-126-20-116-120-66-168L0-60L66-168C116-120 126-20 118 130Z',XQ);path('M66-168C116-120 126-20 118 130H60C80 20 84-80 40-128Z',XQ2);path('M-66-168L0-60L-22-40L-96-140Z',XQ3);path('M66-168L0-60L22-40L96-140Z',XQ3);
  dot(-74,-4,17,VG);spark(-74,-4,11,KEM);for(let i=0;i<3;i++)dot(0,-20+i*46,7,VG);
  box(-30,-210,60,70,dark(q.da,.22),18);path('M0-146L-62-180V-108Z',q.m);path('M0-146L62-180V-108Z',q.m2);dot(0,-145,15,q.m2);dot(-2,-147,9,q.m3);
  at(o.dx||0,-300+(o.dy||0),dau);dauNV(n,o);done();
  if(keoTay)for(const[d,h]of[[-1,lh],[1,rh]]){const e=limb(d*132,-104,h[0],h[1],116,116,d<0?1:-1,d<0?KEM:KEM2,54),a=atan2(h[1]+20,h[0]-d*170);if(o.tay!==0){const r=o.tayR?.[d<0?0:1]??(d<0?.9:2.2);at(e[0],e[1],r);box(-34,-26,30,52,XQ,8);done();tay(e[0]+cos(r)*14,e[1]+sin(r)*14,r,1.05,q.da,{mo,lat:d})}}
  if(truoc)truoc();done()}
// ---------- BẠN: áo mưa vàng, chỏm tóc vểnh hình móc câu. cu=1: mười năm trước, áo lục
const DA='#dc9a70',DA2='#b8714f',TOC='#26335e';
function chom(x,y,s,c=TOC,l=0){at(x,y,.12*sin(T*2.2)+l,s);path('M-26 10C-34-30-14-78 34-84C66-86 76-56 56-44C48-62 24-56 18-30C14-12 20 0 24 12Z',c);path('M-14 4C-18-28 0-66 34-72C10-58 2-30 4 4Z',lite(c,.2));done()}
function dauBan(x,y,s,o={}){const {look=[0,0],smile=.5,open=0,mood=0,shut,cu=0,r=0}=o;at(x,y,r,s);chom(4,-112,1.05);oval(0,-22,116,112,TOC);for(const d of[-1,1])oval(d*108,10,19,26,DA);
  oval(0,4,cu?112:106,cu?104:108,DA);clip(()=>g.ellipse(0,4,112,108,0,0,TAU),()=>{g.save();fade(.55);g.beginPath();g.rect(-200,-200,400,400);g.ellipse(-18,-8,112,110,0,0,TAU,true);fill(DA2);g.restore();path('M-130 0C-110-54-70-62-40-88C-10-52 40-46 66-74C86-50 104-34 130-10V-160H-130Z',TOC);path('M-96-66C-70-100-20-112 20-108C-20-96-56-80-76-52Z',lite(TOC,.18))});
  for(const d of[-1,1])oval(d*66,46,20,12,'#ff5a5a55');eyes(0,12,23,{gap:3.5,look,mood,shut,bc:TOC});path('M-5 30Q-12 48 2 50Q12 50 12 44',DA2,6);mouth(0,68,44,{smile,open,c:'#5a1c3a'});if(cu){curve(-22,82,0,96,22,82,DA2,4)}done()}
function banTruoc(x,y,s=1,o={}){const {cu=0}=o,A=cu?'#38b48f':VG,B=cu?'#1f8a76':VG2;at(x,y,0,s);path('M-190 330C-200 140-160 60-70 44H70C160 60 200 140 190 330Z',A);path('M20 44H70C160 60 200 140 190 330H90C120 180 100 90 20 44Z',B);box(-34,-10,68,80,DA2,20);path('M-92 50C-60 20-30 60 0 96C30 60 60 20 92 50L60 128L0 100L-60 128Z',cu?'#8fe0bd':'#ffe08a');line(0,110,0,330,B,7);for(let i=0;i<3;i++)dot(0,150+i*62,11,KEM);dauBan(0,-80,1,o);done()}
// dáng toàn thân nhìn nghiêng/trước, dùng cho cảnh rộng. gait>0: đi
function banDung(x,y,s=1,o={}){const {di=0,dir=1,look=[.5,0],smile=.4,open=0,mood=0,shut,lh,rh}=o,w=T*TAU*1.4,sw=di?sin(w):0;at(x,y,0,s*dir,s);softShadow(0,6,96,18,.32);
  for(const d of[1,-1]){const q=w+(d>0?PI:0),fx=di?38*cos(q):d*24,fy=di?-max(0,sin(q))*30:0;limb(d*16,-126,fx,fy-14,di?60:57,di?60:57,-1,d>0?'#2b3f78':'#3a55a0',32);path(`M${fx-18} ${fy}h50q8-4 4-16q-10-12-28-12h-26z`,HG2)}
  path('M-62-110C-76-230-50-290 0-292C50-290 76-230 62-110Q0-88-62-110Z',VG);path('M8-292C50-290 76-230 62-110Q46-102 24-100C52-170 44-250 8-292Z',VG2);
  const L=lh||[-66+sw*30,-150],R=rh||[66-sw*30,-150];const a=limb(-46,-258,L[0],L[1],62,60,1,VG2,30);dot(a[0],a[1],17,DA);const b=limb(48,-258,R[0],R[1],62,60,-1,'#ffd566',30);dot(b[0],b[1],17,DA);
  dauBan(4,-372,.86,{look,smile,open,mood,shut});done()}
// nhìn từ sau lưng
function banLung(x,y,s=1){at(x,y,0,s);path('M-250 420C-260 160-190 60-80 40H80C190 60 260 160 250 420Z',VG);path('M30 40H80C190 60 260 160 250 420H130C160 220 130 100 30 40Z',VG2);path('M-110 60C-90-10 90-10 110 60C90 130-90 130-110 60Z',VG2);path('M-92 58C-70 16 70 16 92 58C60 96-60 96-92 58Z',dark(VG2,.2));for(const d of[-1,1])oval(d*118,-96,20,28,DA2);chom(0,-216,1.15);path('M-122-100C-130-210-70-236 0-236C70-236 130-210 122-100C118-10 60 20 0 20C-60 20-118-10-122-100Z',TOC);path('M-90-150C-70-200-30-214 10-214C-30-190-56-160-66-110Z',lite(TOC,.16));done()}
// ---------- ẢNH THẺ (ảnh cũ). Gốc giữa, 520×660
function anhThe(x,y,s,r,ve,o={}){at(x,y,r,s);box(-268+12,-338+18,536,676,'#0a163055',16);box(-268,-338,536,676,'#ffffff',16);clip(()=>g.roundRect(-240,-310,480,560,8),()=>{g.fillStyle=vgrad(-310,250,o.c1||'#8fd9dc',o.c2||'#c9efe2');g.fillRect(-240,-310,480,560);ve&&ve()});for(let i=0;i<3;i++)box(-240+i*0,272+i*18,[240,340,180][i],9,i?'#c9d7e4':XQ3,4);dot(200,292,24,HG3);ring(200,292,24,HG,4);spark(200,292,14,HG);done()}
// ---------- TỜ KHAI: tấm giấy ngang có sáu cánh cửa nhỏ. Gốc giữa, 1200×760
const OC=[{x:-370,y:-110,c:SH,l:'#ffd08a'},{x:0,y:-110,c:VG,l:'#ffe9a0'},{x:370,y:-110,c:LAM,l:'#b8ffe0'},{x:-370,y:190,c:'#8ac53e',l:'#e4ff9a'},{x:0,y:190,c:TIM,l:'#d9c8ff'},{x:370,y:190,c:'#3b4a70',l:'#fff1c0'}];
function bieuO(i,s=1){at(0,0,0,s);if(i===0){path('M-52 0L0-50L52 0V54H-52Z',KEM);path('M-66 6L0-58L66 6',HG2,13);box(-15,14,30,40,SH2,6);dot(0,-8,11,VG)}
  if(i===1){box(-52,2,104,52,KEM,10);path('M-52 14Q-34 34-18 16Q0 36 18 16Q34 34 52 14V2H-52Z',HG);for(let k=-1;k<2;k++){box(k*30-5,-32,10,34,k?HG3:XQ4,4);oval(k*30,-42,6,11,VG2)}}
  if(i===2){for(const[a,b,c]of[[0,-28,KEM],[-30,24,SH],[30,24,VG]]){poly([[a,b-30],[a+27,b-15],[a+27,b+15],[a,b+30],[a-27,b+15],[a-27,b-15]],c);poly([[a,b],[a+27,b-15],[a+27,b+15],[a,b+30]],dark(c,.18))}}
  if(i===3){for(const[a,b,r,c]of[[-28,8,30,KEM],[30,-6,34,HG3],[6,42,20,VG]]){dot(a,b,r,c);dot(a-r*.32,b-3,r*.16,MUC);dot(a+r*.32,b-3,r*.16,MUC)}}
  if(i===4){path('M-60 26C-30-50-6-40-18 4C-28 44 2 30 14-6C24-34 40-20 32 6C28 24 44 22 62 6',KEM,10)}
  if(i===5){dot(0,-38,23,HG3);path('M-13-24C-10-4-18 8-34 14H34C18 8 10-4 13-24Z',HG3);box(-48,12,96,24,HG,7);box(-40,36,80,9,KEM,3);line(-44,58,44,58,KEM,7)}done()}
function cuaO(i,m,o={}){const q=OC[i],w=130,h=112,vm=()=>{g.beginPath();g.moveTo(-w,h);g.lineTo(-w,-h+70);g.quadraticCurveTo(-w,-h-24,0,-h-24);g.quadraticCurveTo(w,-h-24,w,-h+70);g.lineTo(w,h);g.closePath()};
  vm();fill(dark(q.c,.45));if(m>.01){vm();fill(rgrad(0,10,0,220,q.l,q.l,q.c));o.trong&&(g.save(),vm(),g.clip(),o.trong(),g.restore())}
  g.save();vm();g.clip();const k=cos(m*1.45);at(-w,0,0,max(.04,k),1);at(w,0);vm();fill(q.c);path(`M0-${h+24}C${w*.8}-${h+24} ${w}-${h-20} ${w}-${h-70}V${h}H40C90 20 80-80 0-${h+24}Z`,dark(q.c,.14));if(k>.3){bieuO(i,1.12);dot(w-26,40,9,KEM)}done();done();g.restore();
  vm();pen(KEM,16);vm();pen(dark(q.c,.35),5);box(-w-16,h-2,w*2+32,20,XQ2,8);box(-w-16,h-6,w*2+32,13,XQ3,6)}
function vanGiay(w,h,c,n=9,seed=1){for(let i=0;i<n;i++){g.beginPath();for(let k=0;k<=60;k++){const x=k/60*w,y=h*(i+.5)/n+16*sin(k*.42+i*.9+seed)*cos(k*.13+i);k?g.lineTo(x,y):g.moveTo(x,y)}pen(c,2.4)}}
function dauHong(x,y,s,o={}){at(x,y,o.r??-.2,s);const c=o.c||HG;fade(o.a??.92);ring(0,0,86,c,10);ring(0,0,68,c,4);for(let i=0;i<20;i++){const a=i/20*TAU;dot(cos(a)*77,sin(a)*77,3.4,c)}path('M-34 2L-10 28L38-30',c,17);done()}
function toKhai(x,y,s,o={}){const {r=0,mo=[],dau=[],trong=[]}=o;at(x,y,r,s);g.drawImage(layer('tk',1300,860,()=>{g.translate(650,430);box(-588,-356,1200,760,'#0a163044',26);g.beginPath();g.roundRect(-600,-380,1200,760,26);fill(KEM);for(let i=0;i<25;i++){dot(-600+i*50,-380,11,'#0000')}
    clip(()=>g.roundRect(-600,-380,1200,760,26),()=>{g.save();g.translate(-600,-380);vanGiay(1200,760,'#8fd0d877',22,1);vanGiay(1200,760,'#ffa6c155',15,4);g.restore();box(-600,-380,1200,104,XQ);box(-600,-290,1200,14,HG);for(let i=0;i<34;i++)dot(-582+i*36,-328,4,XQ3);box(-600,350,1200,30,XQ);
      dot(-520,-332,34,KEM);spark(-520,-332,30,HG);for(let i=0;i<3;i++)box(-460+i*150,-345,[128,128,220][i],22,XQ3,11)});
    g.beginPath();g.roundRect(-584,-364,1168,728,18);pen('#ffffff88',4)}),-650,-430);
  for(let i=0;i<6;i++){at(OC[i].x,OC[i].y+18);cuaO(i,mo[i]||0,{trong:trong[i]});if(dau[i])dauHong(10,-10,1.15*lerp(1.6,1,clamp(dau[i]*2)),{a:clamp(dau[i]*3),r:-.24+.1*(i%3)});done()}done()}
// con dấu tay cầm hồng
function conDau(x,y,s,r=0){at(x,y,r,s);box(-92,-30,184,34,HG2,8);box(-80,-66,160,42,HG,12);path('M-30-60C-20-120-40-150-46-190C-50-250 50-250 46-190C40-150 20-120 30-60Z',HG);path('M8-60C24-120 0-150 14-234C52-232 50-200 46-190C40-150 20-120 30-60Z',HG2);oval(-18,-206,11,20,HG3,.2);box(-80,-66,160,12,HG3,6);done()}
function but(x,y,s,r=0,c=XQ){at(x,y,r,s);path('M0 0L-15-44H15Z','#f0c79a');path('M0 0L-6-17H6Z',MUC);box(-15,-290,30,248,c,4);box(3,-290,12,248,dark(c,.25),4);box(-15,-330,30,48,HG,8);box(-15,-292,30,12,KEM);done()}
// ---------- PHÒNG GIAO DỊCH
function phongNen(dx=0){g.drawImage(layer('phong',2600,1100,()=>{g.fillStyle=vgrad(0,1100,'#2b86ac','#4db0c0','#a7ddd6');g.fillRect(0,0,2600,1100);for(let i=0;i<14;i++)box(i*200,0,100,1100,'#ffffff0b');
    for(const X of[90,720,1780,2260]){box(X-20,120,380,470,XQ2,22);box(X,140,340,430,vgrad(140,570,'#ffe7b0','#ffc7a6'),14);g.save();g.beginPath();g.rect(X,140,340,430);g.clip();dot(X+230,300,56,'#fff6d6');for(let i=0;i<5;i++)box(X+i*76-10,390+40*rand(X+i),60,300,i%2?'#e98f8a':'#f2a992',5);g.restore();box(X+162,140,16,430,XQ2);box(X,340,340,14,XQ2);box(X-34,590,408,24,XQ3,8)}
    box(0,700,2600,24,XQ3);box(0,724,2600,400,vgrad(724,1100,'#1d6a93','#164f77'));for(let i=0;i<14;i++)box(i*190+20,756,150,270,'#ffffff0d',10);
    box(1190,150,460,300,KEM,18);box(1206,166,428,268,HG,12);box(1206,300,428,134,HG2,12);g.save();g.translate(1420,300);ring(0,0,86,KEM,13);path('M-52-20A56 56 0 0 1 48-30M52 20A56 56 0 0 1-48 30',KEM,15);poly([[34,-62],[72,-26],[20,-16]],KEM);poly([[-34,62],[-72,26],[-20,16]],KEM);g.restore()}),-300-dx,0)}
function denTran(n=3,y=170,c=VG){for(let i=0;i<n;i++){const x=W*(i+.5)/n+26*sin(T*.7+i),k=1;line(W*(i+.5)/n,-40,x,y-40,XQ2,7);path(`M${x-78} ${y+18}C${x-70} ${y-60} ${x+70} ${y-60} ${x+78} ${y+18}Z`,HG);path(`M${x+10} ${y-42}C${x+60} ${y-40} ${x+76} ${y-10} ${x+78} ${y+18}H${x+30}Z`,HG2);oval(x,y+18,60,13,'#fff6cc');glow(x,y+60,230,'#ffe9a0',.33)}}
function cayPhong(x,y,s,k=1){at(x,y,0,s);for(let i=0;i<7;i++){at(0,-110,(i-3)*.36+.04*sin(T*1.1+i),k*(.8+.3*rand(i)));path('M0 0Q-54-120 0-250Q54-120 0 0',i%2?LAM2:LAM);path('M0-14V-220','#ffffff33',5);done()}path('M-72-120H72L54 0H-54Z',HG);path('M20-120H72L54 0H10Z',HG2);box(-82,-136,164,32,HG3,10);done()}
// quầy nhìn chính diện: cửa vòm, mặt bàn. y = mép bàn
function quay(x,y,s,trong,o={}){at(x,y,0,s);box(-470,-690,940,720,XQ2,60);g.beginPath();g.roundRect(-400,-630,800,660,[200,200,0,0]);fill(vgrad(-630,20,'#0f3a5c','#1b5e84'));g.save();g.beginPath();g.roundRect(-400,-630,800,660,[200,200,0,0]);g.clip();for(let i=0;i<4;i++){box(-360+i*190,-420,160,16,XQ3,4);for(let k=0;k<4;k++)box(-352+i*190+k*36,-420-[86,70,96,78][(i+k)%4],28,[86,70,96,78][(i+k)%4],[HG2,KEM2,LAM2,VG2][(i*3+k)%4],4)}trong&&trong();g.restore();
  g.beginPath();g.roundRect(-400,-630,800,660,[200,200,0,0]);pen(KEM,20);for(let i=0;i<9;i++){const a=PI+i*PI/8;dot(cos(a)*436,-430+sin(a)*236,9,sin(T*3+i)>0?'#fff3b8':VG2)}
  box(-620,0,1240,46,KEM2,14);box(-620,-8,1240,30,KEM,12);box(-580,46,1160,700,XQ);for(let i=0;i<6;i++){box(-560+i*192,76,168,600,XQ2,12);box(-548+i*192,88,144,576,i===o.van?SH3:mix(XQ,XQ3,.35),8)}done()}
// ---------- NGƯỜI XẾP HÀNG: nhiều kiểu, dáng khối tròn
const KH=[['#7ac6a4','#8a4b3a','#33213a'],['#ff8f6b','#f0b48a','#7a3040'],['#8d7ae0','#c98560','#2a2140'],['#f26d9a','#e9a77d','#c98a2a'],['#4d8fdc','#7a4a3c','#1d1838'],['#f4e0b8','#f3c6a2','#8a8ea8'],['#38a89a','#dca078','#4a2a3c'],['#e85a54','#a86a4c','#241a38']];
function khach(i,x,y,s,o={}){const [a,d,t]=KH[i%8],h=[1,1.16,.88,1.06,1.2,.96,1.1,.8][i%8],b=6*sin(T*1.7+i*2);at(x,y,0,s*(o.dir||1),s);softShadow(0,4,78,15,.28);for(const k of[-1,1]){box(k*24-15,-96,30,92,dark(a,.5),12);path(`M${k*24-18} 2h44q6-20-18-22h-26z`,MUC)}
  at(0,-90,0,1,h);path('M-72 10C-84-120-60-196 0-198C60-196 84-120 72 10Q0 28-72 10Z',a);path('M14-198C60-196 84-120 72 10Q50 18 30 20C60-60 56-150 14-198Z',dark(a,.2));done();
  const hy=-90-198*h-52+b*.5;if(i%4===1)oval(0,hy+16,74,84,t);if(i%4===2)dot(-6,hy-70,30,t);oval(0,hy-6,66,64,t);oval(4,hy+6,58,56,d);clip(()=>g.ellipse(4,hy+6,58,56,0,0,TAU),()=>path(`M-70 ${hy-14}Q-10 ${hy-14-20*(i%3)} 20 ${hy-44}Q40 ${hy-20} 70 ${hy-20}V${hy-90}H-70Z`,t));
  if(i%8===5){box(-70,hy-54,140,18,HG,8);path(`M-46 ${hy-50}C-40 ${hy-110} 40 ${hy-110} 46 ${hy-50}Z`,HG)}
  eyes(16,hy+4,9,{gap:3.8,look:o.look||[.5,0],mood:o.mood||0,seed:i,bc:t});mouth(18,hy+30,22,{smile:o.smile??.1,open:o.open||0});
  if(i%3===0){limb(-54,-90-150*h,-20,-150,54,52,1,dark(a,.12),24);box(-6,-190,62,78,VG2,8);curve(6,-190,25,-226,44,-190,MUC,6)}else limb(56,-90-150*h,50,-130,56,54,-1,dark(a,.12),24);done()}
// ---------- TẾ BÀO
// hồng cầu: đĩa lõm nhìn nghiêng. rot, o2 = số bọt ôxy, gia = độ già 0..1
function hc(x,y,s,o={}){const {rot=0,look=[.4,0],smile=.5,open=0,mood=0,o2=0,gia=0,shut,mat=1,sy=1}=o,c=mix('#f5395a','#a8525e',gia),c2=dark(c,.32),c3=lite(c,.32);at(x,y,rot,s,s*sy);
  oval(7,16,132,92,c2);oval(0,0,132,90,c);oval(0,-6,122,76,mix(c,c3,.25));oval(0,4,84,48,c2);oval(0,10,82,44,mix(c,c2,.45));curve(-104,-30,-60,-78,14,-78,c3,10);
  if(gia>.3){path('M-108 10l26-14 18 18-24 16z','#e8b48c');for(let i=0;i<4;i++)line(-104+i*12,2+i*4,-98+i*12,14+i*4,MN,3);curve(60,-58,80,-46,86,-62,c2,5);curve(70,52,88,44,100,54,c2,5)}
  if(mat){eyes(0,2,21,{gap:2.9,look,mood,shut,bc:MN,lid:gia*.5,lidc:c2});mouth(0,34,34,{smile,open,c:MN})}
  for(let i=0;i<o2;i++){const a=-2.7+i*.62,X=cos(a)*118,Y=-20+sin(a)*76;bong(X,Y,23,i)}done()}
function bong(x,y,r,i=0){const w=2*sin(T*4+i);dot(x-r*.5,y+w,r*.82,'#2aa7c4');dot(x+r*.5,y-w,r*.82,'#48cfe0');dot(x-r*.72,y-r*.3+w,r*.22,'#d9fbff');dot(x+r*.3,y-r*.34-w,r*.22,'#ffffff')}
// tế bào thường dân: khối mềm nhiều màu, có chân, có va li
const DC=['#ff9a7a','#ffc46b','#f77f9b','#8fd6b4','#b79cf0','#ff7f66','#7cc4e8','#ffd9a0'];
function dan(i,x,y,s=1,o={}){const c=o.c||DC[i%8],{look=[.3,0],smile=.5,open=0,mood=0,dir=1,vali=0,di=0,shut,ng=.3,chan=1,a=1,lh,rh}=o,w=T*9+i,bb=di?abs(sin(w))*7:2.5*sin(T*2+i*1.7);at(x,y,di?.05*sin(w):0,s*dir,s);if(a<1)fade(a);
  if(chan){softShadow(0,2,46,9,.25);for(const d of[-1,1]){const q=di?sin(w+(d>0?PI:0)):0;line(d*17,-20-bb,d*17+q*14,-3-max(0,q)*7,dark(c,.45),9);oval(d*17+q*14+5,-2-max(0,q)*7,13,7,dark(c,.55))}}
  at(0,-62-bb);const sq=[[52,50],[44,60],[58,46],[50,54]][i%4];blob(3,5,sq[0],dark(c,.28),{seed:i+1,amp:.05,sy:sq[1]/sq[0]});blob(0,0,sq[0],c,{seed:i+1,amp:.05,sy:sq[1]/sq[0]});blob(-8,-9,sq[0]*.72,lite(c,.2),{seed:i+3,amp:.05,sy:sq[1]/sq[0]});dot(-22,30,10,dark(c,.22));shine(0,0,sq[0],.55);
  eyes(6,-8,12.5,{gap:2.7,look,mood,shut,bc:MN,seed:i*.7});mouth(6,14,22,{smile,open,c:MN});for(const[d,h]of[[-1,lh],[1,rh]])if(h){const e=limb(d*42,4,h[0],h[1],34,34,d<0?1:-1,dark(c,.2),9);dot(e[0],e[1],9,dark(c,.12))}done();
  if(vali){const vx=dir>0?-62:-62;line(-40,-54,vx+4,-40,dark(c,.35),9);box(vx-30,-42,56,40,[VG2,LAM,HG,XQ3][i%4],7);box(vx-30,-28,56,8,'#ffffff55');curve(vx-12,-42,vx-2,-60,vx+10,-42,MN,5)}done()}
function hinhChu(k=1){path('M-30-60C-66-64-70-10-40 0C-70 20-60 70-20 60C10 78 60 60 50 20C80 0 66-52 30-52C16-76-14-78-30-60Z',alpha('#ffffff',k))}
// đại thực bào: khối tím lớn nhiều chân giả
function daiThuc(x,y,s,o={}){const {look=[-.4,.3],om=0,open=.2,smile=.5,trong,t=T}=o;at(x,y,0,s);for(let i=0;i<9;i++){const a=i/9*TAU+.12*sin(t*1.3+i),l=300+34*sin(t*1.7+i*2.2);curve(cos(a)*150,sin(a)*130,cos(a+.16)*l*.8,sin(a+.16)*l*.72,cos(a)*l,sin(a)*l*.86,'#6b52b8',74);dot(cos(a)*l,sin(a)*l*.86,44,'#8a70d6')}
  blob(8,14,250,'#54409c',{seed:4,amp:.05,sy:.9});blob(0,0,246,'#8a70d6',{seed:4,amp:.05,sy:.9});blob(-30,-34,180,'#a48cec',{seed:6,amp:.06,sy:.86});for(const[a,b,r]of[[130,90,46],[-150,80,30],[170,-40,26],[60,150,22]]){dot(a,b,r,'#6b52b8');dot(a-r*.2,b-r*.2,r*.6,'#7d64cc')}if(trong)trong();shine(0,0,240,.35);eyes(-20,-60,40,{gap:3,look,bc:MN});mouth(-20,20,open>.3?120:80,{smile,open,c:MN});done()}
// ---------- TÒA NHÀ HÌNH NGƯỜI: lưu lớp 1200×2300. Chân ở đáy
const KHOI=[[330,1450,230,810,20],[640,1450,230,810,20],[300,700,600,800,46],[120,730,160,800,60],[920,730,160,800,60],[540,600,120,130,10],[410,250,380,380,150]];
function nhaPath(){g.beginPath();for(const[x,y,w,h,r]of KHOI)g.roundRect(x,y,w,h,r)}
function nhaNguoi(){return layer('nha',1200,2300,()=>{for(const[x,y,w,h,r]of KHOI){box(x+14,y+10,w,h,'#7a214a',r);box(x,y,w,h,hgrad(x,x+w,'#ff9a78','#f06a5e'),r);box(x+w*.72,y+r*.6,w*.28,h-r*1.2,'#c9475588')}
  path('M590 262C560 200 590 110 680 100C750 98 766 160 722 172C706 140 660 150 650 200L654 262Z','#8e2a50');path('M612 262C590 200 610 140 680 122C630 150 628 210 634 262Z','#c04a66');
  nhaPath();g.save();g.clip();for(let r=0;r<34;r++)for(let c=0;c<20;c++){const x=24+c*58,y=226+r*62,k=rand(r*31+c*7);if(!KHOI.some(q=>x>q[0]+6&&x+42<q[0]+q[2]-6&&y>q[1]+10&&y+48<q[1]+q[3]-8))continue;box(x-4,y-4,50,56,'#8e2a50',7);box(x,y,42,46,k<.2?'#6b2350':k<.55?'#ffe2a0':k<.8?'#ffd06b':'#fff3cf',5);if(k>.28){const cc=DC[floor(k*97)%8];dot(x+21,y+31,14,cc);dot(x+17,y+28,3,MN);dot(x+26,y+28,3,MN)}box(x-6,y+48,54,7,'#ffb48e',3)}g.restore();
  for(const X of[395,705]){box(X-6,2160,72,100,'#7a214a',30);box(X,2172,60,90,'#ffd06b',26)}})}
function phoXa(y,c1,c2,n,seed,h=360){for(let i=0;i<n;i++){const w=W/n*1.05,x=i*W/n-20,hh=h*(.4+.8*rand(seed+i*3));box(x,y-hh,w*.9,hh+700,i%2?c1:c2,[0,30,60][i%3]);for(let r=0;r<hh/54-1;r++)for(let q=0;q<3;q++)if(rand(i*9+r*5+q+seed)>.45)box(x+16+q*w*.27,y-hh+34+r*54,w*.13,24,'#ffe2a066',4)}}
function vali(x,y,s,c=VG2,r=0){at(x,y,r,s);curve(-18,-52,0,-84,18,-52,MN,9);box(-52,-54,104,74,c,12);box(-52,-30,104,14,lite(c,.4));box(-34,-54,10,74,dark(c,.25));box(24,-54,10,74,dark(c,.25));done()}
const so=(v,d=.1)=>clamp((v+d)/(2*d));   // bật tắt mềm quanh mốc

// ---------- YT-SUA: kem sữa, bạc hà, đất nung. Vật chủ đạo của phim ----------
const KEM='#fff3dc',KEM2='#f3d9b1',DAT='#c8553d',DAT2='#e58a58',DATT='#7d2c33',NAU='#3b1a26',BH='#8fe3c4',BH2='#35b09a',BHT='#12606a',VANG='#ffc95c';
// chu kỳ an toàn: mốc âm không làm hỏng chỉ số
const dem=(x,n)=>{x=floor(x);return((x%n)+n)%n};
// xoắn ốc khắc gốm (hoa văn băng tuyến của người trồng trọt đầu tiên ở Trung Âu): dấu nhận diện của phim
function xoan(x,y,r,c,w=6,vong=2.3,rot=0,p=1){g.beginPath();const n=floor(44*p);for(let i=0;i<=n;i++){const k=i/44,a=rot+k*vong*TAU,q=r*k;i?g.lineTo(x+cos(a)*q,y+sin(a)*q):g.moveTo(x,y)}pen(c,w)}
function rang(x0,x1,y,h,n,c){const w=(x1-x0)/n;g.beginPath();for(let i=0;i<n;i++){g.moveTo(x0+i*w,y);g.lineTo(x0+(i+.5)*w,y-h);g.lineTo(x0+(i+1)*w,y)}fill(c)}
// đồi có đường chỉ khâu
function doiKhau(y,c,o={}){const {amp=50,wl=420,ph=0,dx=0,ch=lite(c,.16),n=5,b=34,dash=[26,20]}=o,f=x=>y+amp*sin((x+dx)/wl+ph)+amp*.45*sin((x+dx)/wl*2.3+ph*2);g.beginPath();g.moveTo(-60,H+80);for(let x=-60;x<=W+60;x+=40)g.lineTo(x,f(x));g.lineTo(W+60,H+80);g.closePath();fill(c);
  if(n){g.save();g.setLineDash(dash);g.lineDashOffset=dx;for(let j=1;j<=n;j++){g.beginPath();for(let x=-60;x<=W+60;x+=40){const v=f(x)+j*b*(1+j*.12);x===-60?g.moveTo(x,v):g.lineTo(x,v)}pen(alpha(ch,.75-.1*j),5)}g.restore()}return f}
function cayLa(x,y,s,c,o={}){const {tr='#5a2a35',sw=.03,seed=0}=o;at(x,y,sw*sin(T*1.1+seed),s);path('M-10 0L-5-150H5L10 0Z',tr);path('M0-60C-92-120-86-260 0-350C86-260 92-120 0-60Z',c);path('M0-60C46-150 44-260 0-350C86-260 92-120 0-60Z',dark(c,.18));line(0,-60,0,-310,alpha(KEM,.4),5);for(let i=0;i<4;i++)for(const d of[-1,1])curve(0,-104-i*50,d*24,-122-i*50,d*(48-i*7),-150-i*46,alpha(KEM,.4),4);done()}
// ---------- nhà đất mái rạ ----------
function nhaDat(x,y,s,o={}){const {tuong=DAT2,mai='#e9b35a',key='a',den=1,v=0}=o;at(x,y,0,s);const nm='nha'+key+v+den;
  g.drawImage(layer(nm,1200,960,()=>{g.scale(2,2);g.translate(300,470);
    path('M-190 0L-176-190Q0-226 176-190L190 0Z',tuong);path('M60-214Q130-206 176-190L190 0H90Q96-110 60-214Z',dark(tuong,.2));
    for(let i=0;i<14;i++)oval(-170+rand(i+v)*330,-20-rand(i*3+v)*150,14*rand(i+4)+5,4,alpha(dark(tuong,.35),.4));
    g.save();g.globalAlpha=.9;rang(-182,182,-6,20,18,KEM);g.restore();line(-184,-2,184,-2,KEM,5);
    xoan(-112,-92,34,KEM,6,2.2);xoan(122,-92,30,KEM2,6,2.2,PI);
    path('M-46 0V-104Q0-150 46-104V0Z',NAU);if(den){path('M-36 0V-100Q0-138 36-100V0Z','#ffb23f');path('M-36 0V-60Q0-96 36-60V0Z','#ffe08a')}else path('M-36 0V-100Q0-138 36-100V0Z','#4a2436');path('M-54 0V-108Q0-160 54-108V0H44V-102Q0-146-44-102V0Z',dark(tuong,.38));
    // mái rạ từng lớp
    const L=[['M-262-150Q-150-226-96-330H96Q150-226 262-150Q130-206 0-206Q-130-206-262-150Z',dark(mai,.2)],['M-216-196Q-130-262-86-346H86Q130-262 216-196Q110-246 0-246Q-110-246-216-196Z',mai],['M-166-256Q-104-310-68-376H68Q104-310 166-256Q84-296 0-296Q-84-296-166-256Z',lite(mai,.16)],['M-112-314Q-70-356-40-412H40Q70-356 112-314Q56-342 0-342Q-56-342-112-314Z',lite(mai,.32)]];
    L.forEach(([d,c],j)=>{path(d,c);const w=[262,216,166,112][j],yy=[-150,-196,-256,-314][j];for(let i=0;i<13;i++){const u=-1+i/6;line(u*w*.97,yy-(1-u*u)*50-2,u*w*.72,yy-(1-u*u)*50-44,alpha(dark(mai,.4),.45),4)}});
    line(-34,-392,26,-448,'#6b3a2e',12);line(34,-392,-26,-448,'#6b3a2e',12)}),-300,-470,600,480);
  if(o.khoi)smoke(0,-440,{n:7,h:260,w:26,c:o.khoi,sp:.12,lean:70});if(den)glow(0,-40,150,'#ffb23f',.35+.05*sin(T*3+x));done()}
// ---------- bụi cây có mắt ----------
function buiCay(x,y,s,o={}){const {rung=0,mat=0,c='#1f8f7c',key='b',seed=1,t=T,nhin=[0,0]}=o;const r=rung*.035*sin(t*38+seed);
  const ve=(n,cao,cc,sd)=>layer(n,900,700,()=>{g.translate(450,640);const vom=u=>cao*sqrt(max(0,1-u*u));
     for(let v=0;v<4;v++){const nn=9-v;for(let i=0;i<nn;i++){const u=(-1+2*(i+.5)/nn)*(1-v*.06),yy=-vom(u)*(1-v*.27)+34,q=72+20*rand(sd+i*3+v*7);dot(u*318,min(-24,yy),q,v===0?dark(cc,.2):v===1?dark(cc,.08):v===2?cc:lite(cc,.07))}}
     for(let i=0;i<150;i++){const u=(rand(sd+i*11)*2-1)*.96,yy=-(vom(u)+20)*rand(sd+i*13)-6,a=(rand(i+sd)-.5)*2.4+u*1.1;at(u*330,yy,a,.75+.6*rand(i*3));path('M0 0Q13-20 0-44Q-13-20 0 0Z',i%4===0?lite(cc,.42):i%4===1?lite(cc,.24):i%4===2?dark(cc,.26):lite(cc,.12));done()}
     for(let i=0;i<11;i++){const u=(rand(sd+i*17)*2-1)*.85,yy=-30-rand(sd+i*19)*vom(u)*.8;dot(u*300,yy,11,'#ff7a5a');dot(u*300-3,yy-4,3.5,'#ffe0c8')}});
  at(x,y,r,s,s*(1+.02*rung*sin(t*31)));softShadow(0,4,330,34,.35);g.drawImage(ve('buiS'+key+c,420,dark(c,.28),seed+40),-450,-660);
  if(mat>0)for(let i=0;i<4;i++){const ex=-190+i*126+14*rand(i+seed),ey=-262-70*sin((i+.5)/4*PI)-26*rand(i*3+seed),k=outBack(clamp(mat*1.6-i*.18));if(k>0){at(ex,ey,0,1,k);oval(0,0,50,34,'#0d2f38');eyes(0,0,17,{gap:2.5,look:nhin,seed:i*1.3+seed,mood:.7,bc:'#0d2f38'});done()}}
  g.save();g.translate(0,26);g.rotate(-r*1.5);g.drawImage(ve('buiT'+key+c,230,c,seed),-450,-560,900,600);g.restore();done()}
// ---------- tường đá thấp ----------
function tuongDa(y,h,o={}){const {dx=0,c='#c99a86',key='t',x0=-60,x1=W+60}=o,w=1200,ve=()=>layer('tuong'+key+h,w,h+60,()=>{g.translate(0,30);box(0,6,w,h+30,dark(c,.42));const n=3,hh=h/n;for(let r=0;r<n;r++){let x=r%2?-60:0,i=0;while(x<w+80){const ww=110+90*rand(r*17+i),q=i;const k=[lite(c,.1),c,dark(c,.12),mix(c,BH2,.18)][dem(r*5+q*3,4)];g.beginPath();g.roundRect(x+4,r*hh+5+(q%2)*3,ww-9,hh-7,18);fill(k);g.beginPath();g.roundRect(x+12,r*hh+10+(q%2)*3,ww*.5,9,5);fill(alpha('#ffffff',.22));x+=ww;i++}}
      for(let i=0;i<12;i++){at(i*102+30*rand(i),2,0,1);path('M-40 6Q-30-14-8-6Q8-20 22-6Q38-10 42 6Z',i%2?BH2:lite(BH2,.2));done()}});
  const a=dem(dx,w);for(let x=-a-w;x<x1;x+=w)if(x+w>x0)g.drawImage(ve(),x,y-30)}
// ---------- CÁI CỐC: vật dẫn. Bụng tròn, một quai, mẻ một miếng ở miệng. Chất liệu đổi theo thời, vết mẻ thì không ----------
const COC=[{c:DAT,v:KEM,ten:'dat'},{c:'#d99a3e',v:'#8a5320',ten:'dong'},{c:'#a5683d',v:'#6b3a22',ten:'go'},{c:'#9fb0bd',v:'#6b7d8e',ten:'thiec'},{c:'#bfeee6',v:'#ffffff',ten:'thuytinh'},{c:'#fff6e6',v:BH2,ten:'su'}];
// gốc = giữa đáy cốc. sua 0..1 = mực sữa, nghieng = góc nghiêng (sữa giữ mặt ngang)
function coc(x,y,s=1,o={}){const {k=0,sua=.8,rot=0,mat=0,sang=0}=o,m=COC[k],kinh=k===4;at(x,y,rot,s);if(sang)glow(0,-60,190,KEM,sang);
  g.save();g.lineCap='round';g.beginPath();g.moveTo(52,-92);g.bezierCurveTo(112,-104,112,-26,50,-30);pen(dark(m.c,.22),19);g.beginPath();g.moveTo(52,-92);g.bezierCurveTo(106,-100,106,-32,50,-34);pen(m.c,11);g.restore();
  const than='M-60-124C-72-70-70-18-42 0Q0 12 42 0C70-18 72-70 60-124Z';
  oval(0,-124,60,17,kinh?'#ffffff66':dark(m.c,.42));
  if(kinh){g.save();fade(.4);path(than,m.c);g.restore()}
  if(sua>0&&(kinh||sua>.3)){const yy=lerp(-14,-118,sua);clip(()=>{kinh?g.addPath?0:0:0;g.moveTo(-60,-124);g.bezierCurveTo(-72,-70,-70,-18,-42,0);g.quadraticCurveTo(0,12,42,0);g.bezierCurveTo(70,-18,72,-70,60,-124);g.ellipse(0,-124,60,17,0,0,PI,true)},()=>{at(0,yy,-rot*.8);if(kinh)box(-120,0,240,200,'#fffaf0');oval(0,0,96,16,kinh?'#ffffff':KEM);oval(-14,-2,60,8,'#ffffff');done()})}
  if(!kinh){path(than,m.c);path('M16 8C34-20 44-70 34-110L60-124C72-70 70-18 42 0Q30 6 16 8Z',dark(m.c,.2));
    if(k===0){line(-65,-92,64,-92,m.v,4);line(-67,-34,66,-34,m.v,4);xoan(-32,-63,17,m.v,5,1.8);xoan(12,-63,17,m.v,5,1.8,PI);xoan(50,-63,13,alpha(m.v,.8),4,1.6)}
    else if(k===1){for(let i=0;i<3;i++)line(-65+i,-96+i*26,64-i,-96+i*26,m.v,4);for(let i=0;i<7;i++)dot(-52+i*17,-83,5,m.v)}
    else if(k===2){for(let i=0;i<4;i++)curve(-50+i*26,-108,-60+i*30,-60,-42+i*24,-8,m.v,4);line(-66,-88,65,-88,dark(m.c,.4),8);line(-68,-36,66,-36,dark(m.c,.4),8)}
    else if(k===3){line(-65,-100,64,-100,m.v,5);line(-60,-16,58,-16,m.v,5);path('M0-86L8-66L28-66L12-54L18-34L0-46L-18-34L-12-54L-28-66L-8-66Z',m.v)}
    else{line(-66,-78,66,-78,m.v,12);line(-67,-56,66,-56,m.v,5)}
    oval(-40,-70,8,30,'#ffffff55',.06)}else{path('M-52-112C-60-70-58-30-40-12L-30-10C-46-34-46-76-40-114Z','#ffffffaa');line(48,-104,50,-40,'#ffffff88',5);g.save();fade(.5);path(than,'#ffffff',4);g.restore()}
  g.beginPath();g.ellipse(0,-124,60,17,0,PI*.02,PI*.98);pen(kinh?'#ffffff':lite(m.c,.25),7);
  path('M-34-117L-24-96L-12-108L-4-107L-2-111Q-20-108-34-117Z',kinh?'#ffffffcc':sua>.75?KEM:dark(m.c,.42));                       // vết mẻ
  if(mat)eyes(0,-60,13,{gap:2.6});done()}
// ---------- cửa sổ bụng: đèn xưởng sáng hay tắt ----------
function keo(x,y,s,mo=.3,c='#d7eef0',rot=0){at(x,y,rot,s);for(const d of[-1,1]){at(0,0,d*mo);path(`M${d*-5} 4L${d*4}-92L${d*13} 0Z`,d>0?c:dark(c,.15));ring(d*15,34,16,'#ff7a5a',9);line(d*2,2,d*8,20,'#ff7a5a',9);done()}dot(0,2,6,NAU);done()}
function cuaBung(x,y,r,on=1,o={}){const {t=T,khung=KEM}=o;if(on>0)glow(x,y,r*2.7,'#ffe08a',.75*on);dot(x,y,r+7,dark(khung,.25));dot(x,y,r+4,khung);clip(()=>g.arc(x,y,r-1,0,TAU),()=>{
   box(x-r,y-r,2*r,2*r,vgrad(y-r,y+r,mix('#2a1830','#ffd35a',on),mix('#3b2140','#ff9f5a',on)));if(on>.02){g.save();fade(on);line(x-r,y+r*.72,x+r,y+r*.72,'#c8553d',r*.2);tho(x-r*.16,y+r*.68,r/128,{cat:.5+.5*sin(t*9),t,seed:x});g.restore()}
   if(on<.98){g.save();fade(1-on);box(x-r,y-r,r*.94,2*r,'#6b3a44');box(x+r*.06,y-r,r,2*r,'#5a2f3c');line(x-r*.6,y-r*.5,x-r*.6,y+r*.5,'#4a2436',r*.08);line(x+r*.55,y-r*.5,x+r*.55,y+r*.5,'#4a2436',r*.08);box(x-r*.42,y-r*.09,r*.84,r*.18,VANG,r*.06);g.restore()}});}

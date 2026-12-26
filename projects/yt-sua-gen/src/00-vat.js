// VẬT CHỦ ĐẠO của "sửa gene": bút đỏ (khăn quàng = mẩu dẫn đường), ô chữ A C G T, sợi xoắn, thang chữ phẳng,
// hồng cầu tròn/liềm, cô bệnh nhân, bàn tay của bạn, đội vá băng keo, lọ mực, máy đọc, sách sống, lòng nhân tế bào.
const KEM='#fff3dc',KEM2='#f1dcb4',KEM3='#d9bb86',MUC='#1d2d6b',MUC2='#121c4a',DO='#f23b3f',DO2='#b51a3c',DO3='#7d0f33',VANG='#ffc53d',VANG2='#e08a1a';
const CHM={A:'#17b59c',C:'#3b7cf5',G:'#8c5cf2',T:'#ff9d2b'},DOI={A:'T',T:'A',C:'G',G:'C'};
const chu4=i=>'ACGT'[floor(rand(i*1.37+2.1)*3.999)];                                     // chữ ngẫu nhiên cố định
const duoi=(n,m)=>((floor(n)%m)+m)%m;
// ==================== 1. Ô CHỮ ====================
// khối nhựa vuông có chữ, tâm ở (x,y), cạnh s. kieu: 'on' (màu thường) | 'sai' (đỏ) | 'mo' (xám) | 'vang'
function oChu(x,y,s,ch,o={}){const {kieu='on',rot=0,a=1,sx=1,sy=1}=o;if(s<=0||a<=0)return;const c=kieu==='sai'?DO:kieu==='mo'?'#b9b3c9':kieu==='vang'?VANG:CHM[ch]||'#7a86b8';
  g.save();if(a<1)fade(a);g.translate(x,y);if(rot)g.rotate(rot);g.scale(s/200*sx,s/200*sy);g.drawImage(layer('oc'+ch+kieu,240,240,()=>{box(22,28,196,196,dark(c,.42),38);box(22,14,196,192,c,38);box(36,26,168,60,lite(c,.24),28);box(22,120,196,86,alpha(dark(c,.3),.28),38);text(120,114,ch,134,{c:kieu==='vang'?MUC:'#ffffff',w:900})}),-120,-120);g.restore()}
// chữ mực in trên giấy (dùng cho trang sách nhìn xa)
const chuIn=(ch,c)=>layer('in'+ch+c,150,150,()=>text(75,80,ch,128,{c,w:900}));
// tờ bản thảo kín chữ, w×h
function to(x,y,w,rot=0,o={}){const {seed=0,h=1.36,c=KEM,a=1,sai=0}=o,k=duoi(seed,6);g.save();if(a<1)fade(a);g.translate(x,y);g.rotate(rot);const s=w/300;g.scale(s,s);g.drawImage(layer('to'+k+c+sai,316,300*h+16,()=>{box(8,12,300,300*h,'#2a174433',8);box(4,4,300,300*h,c,8);poly([[304,4+300*h-44],[304,4+300*h],[260,4+300*h]],dark(c,.12));
    const n=floor((300*h-50)/24);for(let i=0;i<n;i++)for(let j=0;j<16;j++){const q=chu4(k*97+i*17+j);if(sai&&i===5&&j===8){box(24+j*16.4,24+i*24,20,22,DO,4)}text(34+j*16.4,36+i*24,q,17,{c:sai&&i===5&&j===8?'#fff':mix(CHM[q],MUC,.45),w:800})}}),-154,-4-150*h);g.restore()}
// ==================== 2. SỢI ADN ====================
// sợi xoắn chạy theo đường cong f(u)->[x,y], u=0..1. Bỏ đoạn [cat-ho/2, cat+ho/2] khi bị cắt.
function soi(f,o={}){const {n=110,r=46,vong=7,ph=0,w=13,c1='#ff7da0',c2='#5fd4ff',a=1,u0=0,u1=1,bac=1,mau=1,toi}=o;if(u1<=u0)return;g.save();if(a<1)fade(a);const N=max(2,round(n*(u1-u0))),A=[],B=[],Z=[];
  for(let i=0;i<=N;i++){const u=lerp(u0,u1,i/N),p=f(u),q=f(u+.004),d=atan2(q[1]-p[1],q[0]-p[0])+PI/2,g1=u*vong*TAU+ph,k=cos(g1)*r;A.push([p[0]+cos(d)*k,p[1]+sin(d)*k]);B.push([p[0]-cos(d)*k,p[1]-sin(d)*k]);Z.push(sin(g1))}
  const net=(P,sau,c,W)=>{g.beginPath();let on=0;for(let i=0;i<N;i++){const z=(Z[i]+Z[i+1])/2*(P===A?1:-1);if((z<0)===sau){if(!on)g.moveTo(P[i][0],P[i][1]);g.lineTo(P[i+1][0],P[i+1][1]);on=1}else on=0}pen(c,W)};
  const t1=toi||dark(c1,.38),t2=toi||dark(c2,.38);net(A,true,t1,w);net(B,true,t2,w);
  if(bac){const L={A:[],C:[],G:[],T:[]};for(let i=1;i<N;i+=2){if(abs(cos(lerp(u0,u1,i/N)*vong*TAU+ph))<.22)continue;const ch=chu4(i+floor(u0*50)),m=[(A[i][0]+B[i][0])/2,(A[i][1]+B[i][1])/2];L[ch].push(A[i],m);L[DOI[ch]].push(m,B[i])}
    for(const k in L){g.beginPath();for(let i=0;i<L[k].length;i+=2){g.moveTo(...L[k][i]);g.lineTo(...L[k][i+1])}pen(mau?CHM[k]:toi||c1,w*.72)}}
  net(A,false,c1,w*1.12);net(B,false,c2,w*1.12);g.save();fade(.5);net(A,false,lite(c1,.5),w*.3);net(B,false,lite(c2,.5),w*.3);g.restore();g.restore()}
// thang chữ phẳng: hai mạch ghép cặp. x = tâm ô đầu, y = giữa. mo(i)=độ tách 0..1, kt(i)=kiểu ô trên, kd(i)=kiểu ô dưới, bo(i)=bỏ ô trên/dưới
function thang(x,y,s,seq,o={}){const {mo=()=>0,kt=()=>'on',kd=()=>'on',ho=s*1.5,boT=()=>0,boD=()=>0,c1='#ff7da0',c2='#5fd4ff',nh=0,duoiCo=1,ln=(i)=>0}=o,n=seq.length,yt=i=>y-s*.52-ho*mo(i)*.5+nh*sin(T*1.6+i*.35)+ln(i),yd=i=>y+s*.52+ho*mo(i)*.5+nh*sin(T*1.6+i*.35+.5)+ln(i);
  const day=(Y,b,c,d)=>{let on=0;g.beginPath();for(let i=0;i<n;i++){if(b(i)){on=0;continue}const X=x+i*s,yy=Y(i)+d*s*.6;if(!on){g.moveTo(X-s*.5,yy);on=1}g.lineTo(X,yy);g.lineTo(X+s*.5,yy)}g.save();g.translate(0,s*.05);pen(dark(c,.4),s*.3);g.restore();pen(c,s*.26);for(let i=0;i<n;i++)if(!b(i)){dot(x+i*s+s*.5,Y(i)+d*s*.6,s*.085,lite(c,.5))}};
  day(yt,boT,c1,-1);if(duoiCo)day(yd,boD,c2,1);
  for(let i=0;i<n;i++){if(!boT(i))oChu(x+i*s,yt(i),s*.98,seq[i],{kieu:kt(i)});if(duoiCo&&!boD(i))oChu(x+i*s,yd(i),s*.98,DOI[seq[i]]||'A',{kieu:kd(i)})}return{yt,yd}}
// ==================== 3. BÚT ĐỎ ====================
// Gốc ở giữa thân; chân chạm y=+206. nap=1 đậy nắp, 0 = tháo nắp lộ ngòi. keo=0..1 ngòi xòe thành kéo. khan = màu khăn (null = không)
function but(x,y,s=1,o={}){const {t=T,dir=1,rot=0,look=[.3,0],smile=.6,open=0,mood=0,shut,lid=0,nap=1,keo=0,khan=VANG,bay=1,lh,rh,buoc=0,chan=1,bep=0,san=1,ngoiVang=0,quang=0,mieng=1,hold,lot,duoiKhan=1}=o;
  at(x,y,rot,s*dir,s);if(chan&&san)softShadow(0,208,95,15,.35);const nd=sin(t*2.3)*2;
  if(chan)for(const d of[1,-1]){const w=buoc*TAU+(d>0?PI:0),fx=d*32+(buoc?34*cos(w):0),fy=196-(buoc?max(0,sin(w))*30:0);limb(d*28,112,fx,fy-6,46,46,-d*.35,d>0?'#17204f':MUC,17);path(`M${fx-17} ${fy+10}q-3-22 16-22q26 2 34 22z`,'#ffffff');box(fx-19,fy+6,54,8,VANG,4)}
  // đuôi khăn bay phía sau
  if(khan&&duoiKhan){const f=bay*(10+10*sin(t*4)),K=dark(khan,.16);g.save();g.beginPath();g.moveTo(-44,52);g.bezierCurveTo(-96,40+f,-128,82-f,-186,58+f*1.4);g.lineTo(-180,100+f*1.4);g.bezierCurveTo(-130,120-f,-92,82+f,-44,94);g.closePath();fill(K);for(let i=0;i<6;i++){const u=.12+i*.145,X=lerp(-50,-178,u),Y=lerp(72,78,u)+sin(u*5+t*4)*7*bay;box(X-7,Y-9,13,18,Object.values(CHM)[i%4],3)}g.restore()}
  const L=lh||[-104,70+6*sin(t*2)],R=rh||[104,70+6*sin(t*2+1.2)];limb(-58,40,L[0],L[1],50,50,1,MUC,17);
  g.save();g.translate(0,112);g.scale(1+bep*.16,1-bep*.2);g.translate(0,-112+nd*(chan?0:1));
  // ngòi / kéo
  if(nap<1){const M=ngoiVang?'#ffd257':'#dfe6f7',M2=ngoiVang?'#c98a12':'#97a3c9';for(const d of[-1,1]){g.save();g.translate(0,-112);g.rotate(d*keo*.62);path(d<0?'M2 0L-34-8C-40-60-18-104 0-142L2-60Z':'M-2 0L34-8C40-60 18-104 0-142L-2-60Z',d<0?M:M2);g.restore()}dot(0,-122,12,DO3);dot(0,-122,6,M);box(-46,-128,92,26,DO3,8)}
  // thân
  path('M-64-104C-64-116 64-116 64-104V96C64 126 40 138 0 138C-40 138-64 126-64 96Z',DO);path('M22-112C52-112 64-110 64-104V96C64 126 40 138 4 138C30 120 36 60 22-112Z',DO2);box(-50,-96,15,150,lite(DO,.38),8);
  path('M-64 88C-30 100 30 100 64 88V104C30 116-30 116-64 104Z',KEM);path('M-64 104C-30 116 30 116 64 104V110C30 122-30 122-64 110Z',VANG);
  // nắp
  if(nap>0){g.save();const u=1-nap;g.translate(70*u,-150*u);g.rotate(u*1.1);g.save();fade(nap*3);path('M-70-72C-70-150-46-206 0-206C46-206 70-150 70-72Z',DO2);path('M14-204C52-196 70-140 70-72H30C40-120 34-170 14-204Z',DO3);box(-54,-150,15,64,lite(DO2,.3),8);box(-74,-82,148,20,VANG,9);box(-74,-70,148,8,VANG2,4);path('M30-176C52-176 56-164 56-150V-44C56-34 40-34 40-44V-140C40-152 30-156 24-160Z',VANG);dot(48,-46,11,VANG2);g.restore();g.restore()}
  // khăn quấn cổ
  if(khan){path('M-72 48C-40 66 40 66 72 48V82C40 102-40 102-72 82Z',khan);path('M-72 72C-40 92 40 92 72 72V82C40 102-40 102-72 82Z',dark(khan,.2));for(let i=0;i<5;i++)box(-52+i*23,66+5*cos((i-2)*.8)-6,11,17,Object.values(CHM)[(i+1)%4],3)}
  // mặt
  oval(-44,14,12,8,'#ff9a8a88');oval(44,14,12,8,'#ff9a8a88');eyes(2,-22,25,{gap:2.35,look,mood,shut:shut??blink(t,x*.01),lid,lidc:DO,bc:DO3});if(quang)for(const d of[-1,1])curve(2+d*29-18,8,2+d*29,20,2+d*29+18,8,'#7d2a6a',5*quang);if(mieng)mouth(2,20,30,{smile,open,c:DO3});if(lot)lot();
  g.restore();limb(58,40,R[0],R[1],50,50,-1,'#17204f',17);for(const p of[L,R]){dot(p[0],p[1],14,'#ffffff');dot(p[0]+3,p[1]+4,10,'#dfe4f5')}if(hold){g.save();g.translate(R[0],R[1]);hold();g.restore()}done()}
// bút tí hon để làm đám đông: vẽ sẵn vài dáng
const BUTM=[{look:[.6,.1],smile:.9},{look:[.2,.3],smile:.4,open:.5},{look:[.7,-.2],smile:1},{look:[.4,0],smile:-.2,mood:-.8}];
function butCon(x,y,s,i=0,o={}){const {rot=0,dir=1,khan=0,buoc=0}=o,k=duoi(i,4),b=duoi(buoc*6,6),kc=[VANG,'#35d6c0','#ff9ad0','#9ad0ff'][duoi(khan,4)];at(x,y,rot,s*dir,s);g.drawImage(layer('bc'+k+b+kc,420,520,()=>{const kt=T;T=k*.7;but(230,270,1.05,{...BUTM[k],t:1.2+b*.3,shut:0,buoc:b/6+.01,khan:kc,san:0,lh:[-96,20+20*sin(b)],rh:[100,30-20*sin(b)]});T=kt}),-230,-270);done()}
// ==================== 4. HỒNG CẦU ====================
// liem=0 tròn, 1 cong hình móc. bán kính gốc 80
function hongCau(x,y,s,o={}){const {liem=0,rot=0,mat=1,dau=liem,look=[.3,0],t=T,seed=0,nen=1,cuoi=.7}=o,N=30,P1=[];for(let i=0;i<N;i++){const h=i/N,a=-PI*.5+h*TAU,cx=cos(a)*82,cy=sin(a)*78;let X,Y;if(h<.5){const u=h*2,b=lerp(-1.95,1.95,u);X=-34+cos(b)*92;Y=sin(b)*104}else{const u=(h-.5)*2,b=lerp(1.95,-1.95,u);X=-58+cos(b)*64;Y=sin(b)*82}const k=clamp(liem*1.15-.15*sin(h*9+seed));P1.push([lerp(cx,X,k)+2.5*sin(t*3+h*TAU*2+seed)*(1-liem),lerp(cy,Y,k)])}
  at(x,y,rot,s,s*nen);g.save();g.translate(5,9);smoothPts(P1);fill('#7d0f33');g.restore();smoothPts(P1);fill(mix('#ef3350','#c9224a',liem));g.save();smoothPts(P1);g.clip();if(liem<1){g.save();fade(1-liem);oval(4,6,46,42,'#c41f46');oval(0,2,40,35,'#d92c4e');g.restore()}smoothPts(P1.map(([a,b])=>[a-7,b-9]));g.save();fade(.35);pen('#ff97a6',9);g.restore();g.restore();
  if(mat){const X=lerp(4,20,liem),r=lerp(15,12.5,liem);eyes(X,-8,r,{gap:lerp(2.5,2.1,liem),look,mood:dau>.4?1.6:0,bc:'#5c0a26',shut:dau>.7?(frac(t*.5+seed)<.55?.72:.2):undefined,seed});mouth(X,22,24,{smile:lerp(cuoi,-.9,clamp(dau)),c:'#5c0a26'})}done()}
// ==================== 5. CÔ BỆNH NHÂN & BÀN TAY ====================
const DA='#a8623f',DA2='#86482f';
// bán thân, gốc ở cằm. dau=0..1 mức đau, ngu = nhắm mắt
function coAy(x,y,s,o={}){const {rot=0,dir=1,dau=0,ngu=0,look=[.2,0],smile=.6,ao='#8fe3cf',t=T,mo=0,than=1}=o;at(x,y,rot,s*dir,s);const th=sin(t*1.5)*3;
  for(const [a,b,r] of[[-120,-150,78],[-150,-70,66],[122,-150,78],[150,-70,66],[-70,-232,80],[70,-232,80],[0,-255,86],[-130,0,52],[130,0,52]])dot(a,b+th*.4,r,'#2b1640');for(let i=0;i<14;i++){const a=rand(i)*TAU,q=120+50*rand(i+4);ring(cos(a)*q,-120+sin(a)*q*.95,18+10*rand(i),'#432558',6,a,a+3.4)}
  if(than){path(`M-190 320C-200 150-120 ${96+th} -50 ${84+th}H50C120 ${96+th} 200 150 190 320Z`,ao);path(`M40 ${84+th}C120 ${96+th} 200 150 190 320H90C110 210 96 120 40 ${84+th}Z`,dark(ao,.16));for(let i=0;i<12;i++)dot(-150+(i%6)*58+(i>5?28:0),190+floor(i/6)*62+th,7,'#ffffffaa');path(`M-52 ${84+th}Q0 ${140+th} 52 ${84+th}L40 ${70+th}H-40Z`,'#ffffff')}
  box(-36,10,72,90+th,DA2,24);path('M-104-120C-108-10-60 40 0 40C60 40 108-10 104-120C100-200-100-200-104-120Z',DA);path('M40-176C90-160 106-130 104-120C108-10 60 40 0 40C70 10 84-90 40-176Z',DA2);dot(-106,-78,21,DA);dot(106,-78,21,DA2);dot(-108,-50,8,VANG);dot(108,-50,8,VANG);
  path('M-106-128C-90-196 90-196 106-128C80-164-80-164-106-128Z','#ff5a6e');path('M-108-134C-96-214 96-214 108-134C90-176-90-176-108-134Z','#ff7d6b');for(let i=0;i<7;i++)dot(-78+i*26,-176+abs(i-3)*7-6,6,'#ffe08a');
  oval(-62,-44,18,11,'#ff7a7a66');oval(62,-44,18,11,'#ff7a7a66');
  if(ngu||dau>.6){for(const d of[-1,1]){if(ngu)curve(d*42-22,-80,d*42,-64,d*42+22,-80,'#2b1640',7);else{line(d*42-20*d,-92,d*42+14*d,-80,'#2b1640',7);line(d*42+14*d,-80,d*42-20*d,-66,'#2b1640',7)}curve(d*42-24,-118+(dau>.6?-d*0:0),d*42,-128,d*42+24,-118+(dau>.6?-10*0:0),'#2b1640',7)}}else eyes(0,-80,21,{gap:4,look,mood:dau*2+.6,bc:'#2b1640',lid:mo});
  path('M-6-56Q-14-34 4-34',DA2,6);if(dau>.6){at(0,-4);path('M-30 6C-24-14 24-14 30 6C24 20-24 20-30 6Z','#5a1630');box(-22,-6,44,9,'#fff',4);done()}else mouth(0,-10,44,{smile,open:o.open||0,c:'#5a1630'});if(dau>.3)for(let i=0;i<3;i++){const q=frac(t*.7+i*.33);g.save();fade(sin(q*PI));oval(-86+i*84,-150+q*70,6,10,'#a6ecff');g.restore()}done()}
// bàn tay của "bạn": gốc ở cổ tay, ngón hướng lên (-y). dang: 'mo' xòe, 'cam' nắm hờ, 'chi' chỉ
function tayBan(x,y,s,rot=0,o={}){const {dir=1,dang='mo',gang=0,da='#e8a272',tay=MUC,dai=520}=o,D=gang?'#7fd6ee':da,D2=dark(D,.2),D3=lite(D,.22);at(x,y,rot,s*dir,s);
  path(`M-74 40L-104 ${dai}H104L74 40Z`,tay);path(`M20 40L40 ${dai}H104L74 40Z`,dark(tay,.25));box(-84,18,168,56,gang?lite(D,.25):KEM,20);box(20,18,64,56,gang?D2:KEM2,20);
  const F=dang==='mo'?[[-52,-96,-78,-196],[-18,-110,-26,-232],[18,-108,26,-226],[50,-92,72,-184]]:dang==='chi'?[[-52,-96,-60,-250],[-18,-104,-22,-126],[18,-100,18,-122],[48,-88,52,-108]]:[[-50,-94,-70,-150],[-18,-106,-24,-172],[18,-104,22,-168],[50,-90,64,-140]];
  F.forEach(([a,b,c,d],i)=>{line(a,b,c,d,i>1?D2:D,36);line(a,b,c,d,D,30)});path('M-72 30C-86-40-80-112-46-120H46C82-112 84-40 72 30Q0 50-72 30Z',D);path('M30-120H46C82-112 84-40 72 30Q50 40 20 40C50-10 50-70 30-120Z',D2);const th=dang==='cam'?[-104,-96]:[-134,-92];curve(-52,-8,-96,-26,th[0],th[1],D,38);F.forEach(([a,b,c,d])=>dot(c,d,9,D3));path('M-40-50Q-10-20 34-40',D2,5);done()}
// ==================== 6. ĐỘI VÁ, LỌ MỰC, MÁY ĐỌC ====================
const KEO=['#38c7f0','#ffb02e','#a57cff','#5fdc8a'];
// thợ vá: cuộn băng keo có chân. Gốc giữa thân, chân chạm y=+128. keoDai=[u,v] kéo băng tới điểm đó (tọa độ riêng)
function tho(x,y,s,o={}){const {i=0,t=T,dir=1,rot=0,look=[.3,0],smile=.6,open=0,mood=0,buoc=0,lh,rh,bang,den=1,san=1,quay=0}=o,c=KEO[duoi(i,4)];at(x,y,rot,s*dir,s);if(san)softShadow(0,130,80,13,.3);
  for(const d of[1,-1]){const w=buoc*TAU+(d>0?PI:0),fx=d*26+(buoc?30*cos(w):0),fy=118-(buoc?max(0,sin(w))*26:0);limb(d*24,62,fx,fy,34,34,-d*.4,'#2b2350',14);path(`M${fx-15} ${fy+10}q-2-20 15-20q22 2 29 20z`,'#ff7a45')}
  const L=lh||[-104,20+6*sin(t*2.2+i)],R=rh||[104,20+6*sin(t*2.2+i+1)];limb(-66,8,L[0],L[1],42,42,1,'#2b2350',14);if(bang){g.beginPath();g.moveTo(-10,-86);g.lineTo(bang[0],bang[1]-15);g.lineTo(bang[0],bang[1]+15);g.lineTo(30,-60);g.closePath();g.save();fade(.85);fill(lite(c,.3));g.restore()}
  dot(4,6,88,dark(c,.4));dot(0,0,88,c);for(let j=0;j<4;j++)ring(0,0,84-j*6,j%2?lite(c,.18):dark(c,.12),3);for(let j=0;j<9;j++)line(cos(j*.7+quay)*62,sin(j*.7+quay)*62,cos(j*.7+quay)*86,sin(j*.7+quay)*86,alpha('#ffffff',.25),4);dot(0,0,62,'#b98a4c');dot(0,0,56,'#ffe3b3');path('M24-50C66-30 66 36 20 52C44 20 44-20 24-50Z','#eec48a');
  eyes(0,-12,17,{gap:2.5,look,mood,bc:'#3a2352',shut:blink(t,i*3)});mouth(0,18,28,{smile,open,c:'#3a2352'});if(den){path('M-62-56Q0-96 62-56L58-42Q0-80-58-42Z','#2b2350');dot(0,-78,17,'#fff6c8');ring(0,-78,17,'#ff7a45',6)}
  limb(66,8,R[0],R[1],42,42,-1,'#2b2350',14);dot(L[0],L[1],12,'#fff');dot(R[0],R[1],12,'#fff');done()}
// thợ chép: lọ mực đeo kính, tay cầm bút lông. Chân y=+150
function loMuc(x,y,s,o={}){const {t=T,dir=1,rot=0,look=[.3,.3],lh,rh,smile=.4,open=0,long=1}=o;at(x,y,rot,s*dir,s);softShadow(0,152,110,15,.3);for(const d of[-1,1]){limb(d*40,110,d*42,142,20,20,1,'#2b2350',14);oval(d*48,148,24,10,'#2b2350')}
  const L=lh||[-130,40+5*sin(t*2)],R=rh||[130,20+5*sin(t*2+1)];limb(-88,30,L[0],L[1],50,50,1,'#2b2350',14);
  path('M-52-92C-52-70-108-52-108 0V84C-108 116-84 126-56 126H56C84 126 108 116 108 84V0C108-52 52-70 52-92Z','#bfe6ff');path('M-94 6C-60-8-30 14 0 4C40-8 60 12 94 2V82C94 104 78 112 56 112H-56C-78 112-94 104-94 82Z','#2f3f9e');path('M40 4C60 0 80 6 94 2V82C94 104 78 112 56 112H20C50 90 54 50 40 4Z','#222f7d');box(-60,-124,120,40,VANG2,12);box(-60,-124,120,16,VANG,8);path('M-84-10C-76-34-60-46-46-54',"#ffffff",10);
  for(const d of[-1,1]){dot(d*36,26,31,'#ffffff22');eye(d*36,26,23,{look,shut:blink(t,5)});ring(d*36,26,31,VANG,7)}line(-7,24,7,24,VANG,7);mouth(0,72,34,{smile,open,c:'#0f1746'});
  limb(88,30,R[0],R[1],50,50,-1,'#2b2350',14);dot(L[0],L[1],13,'#fff');if(long){at(R[0],R[1],.5);path('M0 34L-5 0L5 0Z',MUC2);path('M0 6C-40-40-34-130 10-190C40-140 34-50 0 6Z','#ffffff');path('M0 6C20-50 30-130 10-190C40-140 34-50 0 6Z','#cfd8f5');line(0,10,8,-160,'#9fb0dd',4);done()}dot(R[0],R[1],13,'#fff');done()}
// máy đọc: kẹp trên sợi, một mắt to, nhả dải giấy. Gốc = chỗ kẹp sợi
function mayDoc(x,y,s,o={}){const {t=T,mat=1,hong=0,giay=0,seed=0,look=[.6,.3]}=o,q=hong?0:sin(t*14)*3;at(x,y+q*.4,hong*.12,s);if(giay>0){g.save();const L=giay;g.beginPath();g.moveTo(-60,-120);for(let i=1;i<=16;i++){const u=i/16;g.lineTo(-60-L*u,-120-60*sin(u*PI)*.8+16*sin(u*9-t*3)*u)}pen(dark(KEM,.2),42);pen(KEM,36);for(let i=1;i<floor(L/34);i++){const u=i*34/L;box(-60-L*u-8,-120-60*sin(u*PI)*.8+16*sin(u*9-t*3)*u-11,15,22,Object.values(CHM)[floor(rand(i+seed)*4)],3)}g.restore()}
  path('M-120-10C-130-120-70-170 0-170C80-170 134-116 122-10Z','#ff9640');path('M30-168C96-158 132-104 122-10H50C76-60 70-130 30-168Z','#d9651f');path('M-112 26C-110 84-60 108 0 108C64 108 112 82 114 26Z','#e8702a');path('M40 104C84 94 112 70 114 26H60C66 60 60 84 40 104Z','#b94c14');box(-134,-22,268,18,'#2b2350',9);box(-128,20,256,16,'#2b2350',8);for(let i=0;i<4;i++)dot(-84+i*56,72,8,'#ffd9a8');
  dot(10,-88,50,'#2b2350');eye(10,-88,40,{look,shut:hong?.6:blink(t,seed)});if(hong)curve(-30,-134,10,-120,52,-140,'#2b2350',10);for(let i=0;i<3;i++){at(-90+i*18,-150,0);dot(0,0,8,hong?'#5a3a5a':[DO,'#7dffb0',VANG][duoi(t*4+i,3)]);done()}done()}
// ==================== 7. SÁCH SỐNG (nhiễm sắc thể) ====================
function sach(x,y,s,o={}){const {c='#ff7da0',t=T,rot=0,so='',mat=1,look=[.2,.1],buoc=0,cao=1,dir=1,chan=1,seed=0,smile=.6}=o,h=190*cao;at(x,y,rot,s*dir,s);if(chan)for(const d of[1,-1]){const w=buoc*TAU+(d>0?PI:0),fx=d*26+(buoc?22*cos(w):0),fy=36-(buoc?max(0,sin(w))*18:0);limb(d*24,-4,fx,fy,24,24,-d*.4,'#2b2350',12);oval(fx+6,fy+4,18,9,'#2b2350')}
  box(-60,-h+8,132,h,dark(c,.45),12);box(46,-h+10,20,h-14,KEM,4);for(let i=0;i<4;i++)line(50+i*5,-h+14,50+i*5,-8,KEM3,1.5);box(-66,-h,118,h,c,12);box(-66,-h,22,h,dark(c,.22),12);box(-34,-h+18,74,10,alpha('#ffffff',.55),5);box(-34,-22,74,8,alpha('#ffffff',.35),4);
  // hai cánh X: gợi hình nhiễm sắc thể trên bìa
  if(cao>.8&&!mat){line(-22,-h*.74,28,-h*.3,'#ffffffcc',13);line(28,-h*.74,-22,-h*.3,'#ffffffcc',13)}if(mat){eyes(4,-h*.55,15,{gap:2.5,look,shut:blink(t,seed)});mouth(4,-h*.55+28,24,{smile})}if(so)text(4,-h*.2,so,34,{c:'#fff',qa:false});done()}
// sách mở lớn: gốc giữa gáy, mép dưới y=0; w = nửa bề ngang
function sachMo(x,y,w,o={}){const {h=w*.72,lat=0,chuTrang=1,seed=0,bia='#b51a3c'}=o;at(x,y);path(`M${-w-24} ${-h+18}Q${-w*.5} ${-h-30} 0 ${-h+26}Q${w*.5} ${-h-30} ${w+24} ${-h+18}V26Q${w*.5} -20 0 30Q${-w*.5} -20 ${-w-24} 26Z`,bia);for(let k=3;k>=0;k--){const e=k*6;path(`M${-w-e} ${-h-4}Q${-w*.5} ${-h-56} 0 ${-h+8}Q${w*.5} ${-h-56} ${w+e} ${-h-4}V${6}Q${w*.5} -44 0 14Q${-w*.5} -44 ${-w-e} 6Z`,k?(k%2?KEM3:KEM2):KEM)}
  path(`M0 ${-h+8}Q${w*.12} ${-h-24} ${w*.24} ${-h-34}V-30Q${w*.1} -14 0 14Z`,alpha('#7a4a1a',.16));path(`M0 ${-h+8}Q${-w*.12} ${-h-24} ${-w*.24} ${-h-34}V-30Q${-w*.1} -14 0 14Z`,alpha('#7a4a1a',.1));
  if(chuTrang){const n=9,m=11;for(const d of[-1,1])for(let i=0;i<n;i++)for(let j=0;j<m;j++){const u=(j+1)/(m+1),X=d*w*(.08+.86*u),yy=-h*.86+i*h*.092-28*sin(u*PI)*.9,q=chu4(seed+i*31+j*7+(d>0?500:0));g.drawImage(chuIn(q,mix(CHM[q],MUC,.45)),X-h*.045,yy-h*.045,h*.09,h*.09)}}
  if(lat>0&&lat<1){const a=lat*PI,X=cos(a)*w,Y=-sin(a)*h*.3;path(`M0 ${-h+8}Q${X*.5} ${-h-50+Y} ${X} ${-h-4+Y}V${6+Y}Q${X*.5} ${-40+Y} 0 14Z`,lat<.5?'#fffaf0':KEM2)}done()}
// ==================== 8. BỐI CẢNH ====================
// lòng nhân tế bào: rừng sợi treo. bo = bảng màu [xa,giữa,gần], dx để trôi thị sai
const BO={ngoc:['#0a4a5c','#0e7a80','#2fc3a6','#0b3350'],tim:['#2a1466','#4b22a0','#8a4be0','#1b0d4a'],dem:['#0d1440','#1b2a78','#3454c4','#0a0f30'],do:['#4a0c2e','#8c1838','#e0483f','#2e0720'],mat:['#8a4a10','#d98a1c','#ffd15c','#5c2c10']};
function trongNhan(bo='ngoc',o={}){const {dx=0,dy=0,t=T,gan=1,lo=1}=o,[c0,c1,c2,c3]=BO[bo];bg(c0,mix(c0,c1,.6),c1);glow(960,420,900,c2,.42);
  const rung=(k,n,c,w,r,sp)=>{const key='rung'+bo+k,WW=2600;const im=layer(key,WW,1300,()=>{for(let i=0;i<n;i++){const x=rand(k*50+i)*WW,a=80+240*rand(k*70+i),y0=-60+500*rand(i*3+k);for(const q of[-WW,0,WW]){g.beginPath();g.moveTo(x-a+q,-80);g.bezierCurveTo(x-a*2+q,y0+500,x+a*1.6+q,y0+300,x+a+q,y0+900*rand(i+9*k)+300);g.bezierCurveTo(x+a*.4+q,y0+1300,x-a*1.4+q,1100,x-a+q,1400);pen(dark(c,.2),w);pen(c,w*.72);g.setLineDash([w*.5,w*.9]);pen(alpha(lite(c,.35),.55),w*.3);g.setLineDash([])}}});const X=-(((dx*sp+300)%WW)+WW)%WW;g.drawImage(im,X,-110-dy*sp);if(X+WW<W+10)g.drawImage(im,X+WW,-110-dy*sp)};
  g.save();fade(.5);rung(1,16,mix(c1,c2,.25),26,0,.2);g.restore();
  if(lo)for(let i=0;i<5;i++){const x=((i*470-dx*.3)%2350+2350)%2350-200,y=130+60*sin(i*2);oval(x,y,74,50,mix(c1,c0,.5));oval(x,y,50,32,lite(c2,.5));oval(x,y,34,20,'#fffbe0')}
  g.save();fade(.8);rung(2,11,mix(c1,c2,.55),40,0,.5);g.restore();motes(26,{c:[lite(c2,.5),'#ffffff'],r:6,a:.5})}
function ganNhan(bo='ngoc',o={}){const {dx=0,tren=1}=o,c=BO[bo][3];for(let i=0;i<4;i++){const x=((i*640-dx*1.6)%2560+2560)%2560-300;g.beginPath();g.moveTo(x-260,1160);g.bezierCurveTo(x-120,900,x+60,900+40*sin(i*3),x+240,1160);pen(c,64);pen(mix(c,BO[bo][1],.35),30)}if(tren)for(let i=0;i<3;i++){const x=((i*860-dx*1.4+200)%2580+2580)%2580-300;g.beginPath();g.moveTo(x-280,-90);g.bezierCurveTo(x-100,110,x+80,90+30*sin(i),x+260,-90);pen(c,58)}}
// tòa soạn đêm: phòng làm việc nhìn từ mắt bạn. sang 0..1 = đèn đã bật
function toaSoan(o={}){const {sang=1,ban=1,mua=1}=o;g.drawImage(layer('toasoan',W,H,()=>{bg('#141c4f','#22306f','#2c3c86');
    for(let i=0;i<9;i++)box(0,60+i*92,W,3,'#ffffff08');
    // cửa sổ lớn nhìn ra thành phố
    box(560,70,800,560,'#0d1438',18);clip(()=>g.rect(580,90,760,520),()=>{box(560,70,800,560,vgrad(90,610,'#2b1b6b','#7a3a9a','#ff8a6a'));dot(1180,210,62,'#ffe9b8');dot(1160,196,50,'#fff6dc');g.save();g.translate(480,-250);g.scale(.52,.9);city(960,{c:'#2a1e62',n:14,h:420,seed:5,t:0,lit:.4});g.restore();g.save();g.translate(540,-60);g.scale(.45,.9);city(760,{c:'#1a1448',n:9,h:260,seed:9,t:0,lit:.5});g.restore()});for(const x of[765,955,1145])box(x-5,90,10,520,'#0d1438');box(580,345,760,10,'#0d1438');box(540,622,840,26,'#3b4c9c',6);
    // tủ hồ sơ trái
    for(let i=0;i<3;i++){box(36,250+i*150,300,142,'#3a4a9a',10);box(36,250+i*150,300,26,'#4b5db4',10);box(136,310+i*150,100,16,VANG,8);box(150,350+i*150,72,34,KEM,4)}for(let i=0;i<6;i++)box(60+i*42,150+rand(i)*40,34,100-rand(i)*40,[DO,'#17b59c',VANG,'#8c5cf2','#ff9d2b','#3b7cf5'][i],4);
    // bảng ghim phải
    box(1450,120,420,430,'#a8683a',12);box(1466,136,388,398,'#d99a5c',6);for(let i=0;i<6;i++){at(1545+(i%3)*112,235+floor(i/3)*170,(rand(i)-.5)*.3,.34);const kc=i;box(-120,-150,240,300,i%3===1?'#cfe8ff':KEM,8);for(let j=0;j<7;j++)box(-90,-110+j*34,180*(.5+.5*rand(kc*9+j)),14,i===4&&j===2?DO:'#9aa4c8',7);done();dot(1545+(i%3)*112,235+floor(i/3)*170-46,9,i%2?DO:VANG)}
    // ống thư khí nén trên trần
    for(const y of[30]){box(0,y-20,W,40,'#c98a3a');box(0,y-20,W,12,'#ffd08a');for(let i=0;i<8;i++)box(i*260+60,y-28,30,56,'#8f5a1c',6)}
  }),0,0);
  if(mua)motes(18,{c:['#ffe9b8'],r:4,a:.35});
  if(ban){box(-10,800,W+20,300,vgrad(800,1080,'#a3573a','#6a2f3c'));box(-10,800,W+20,18,'#d98a5c');for(let i=0;i<6;i++)box(rand(i)*1700,850+i*36,260+200*rand(i+3),5,'#00000018',3)}
  if(sang<1)dim(.55*(1-sang),'#0a0f38')}
function denBan(x,y,s,on=1){at(x,y,0,s);if(on>0){g.save();fade(on*.5);poly([[116,-300],[250,-240],[560,30],[-60,30]],lgrad(180,-280,240,40,'#fff2b0','#fff2b000'));g.restore();glow(190,-250,300*on,'#ffdf7a',.6)}oval(0,6,110,24,MUC2);oval(0,-4,110,24,'#17b59c');line(0,-10,-60,-190,VANG,16);line(-60,-190,80,-330,VANG,16);dot(-60,-190,18,VANG2);at(120,-318,.62);path('M-70 40C-70-40-30-70 0-70C30-70 70-40 70 40Z','#17b59c');path('M20-68C50-56 70-30 70 40H34C44 0 40-40 20-68Z','#0f8576');oval(0,42,70,18,on>.3?'#fff6c4':'#2a3a7a');done();done()}
// phòng bệnh ban đêm / ban ngày
function phongBenh(ng=0,o={}){const c1=mix('#1a2463','#ffd9c2',ng),c2=mix('#34398c','#ffeede',ng);bg(c2,c1);const w1=mix('#0d1440','#9fe2f5',ng);box(1180,110,520,430,mix('#101846','#ffffff',ng),16);box(1200,130,480,390,vgrad(130,520,w1,mix('#4a2f86','#ffe7b0',ng)));if(ng<.5){for(let i=0;i<14;i++)dot(1210+460*rand(i),140+240*rand(i+7),2.5,'#fff');dot(1580,220,38,'#ffe9b8')}else sun(1560,240,44);clip(()=>g.rect(1200,130,480,390),()=>{hills(470,mix('#1c1c58','#7fd0a0',ng),{seed:3,amp:24})});box(1434,130,12,390,mix('#101846','#ffffff',ng));box(1160,530,560,22,mix('#4a56a8','#ffffff',ng),8);
  box(-20,820,W+40,300,mix('#141a4c','#f0b9a0',ng));box(-20,820,W+40,14,mix('#3c489c','#fff',ng))}

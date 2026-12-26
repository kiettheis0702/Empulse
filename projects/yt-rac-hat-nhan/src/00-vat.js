// ===== VẬT CHỦ ĐẠO: gói hàng, người giao hàng, cái nhãn có vết lem, xe =====
const G={v:'#ffc62e',v2:'#ee9a1e',v3:'#b9631c',den:'#241539',kem:'#fff1cf',cam:'#f47c20',son:'#d9481c',la:'#b9f53a',ngoc:'#17a89b',ngoc2:'#0d7277',thep:'#9fb4c7',thep2:'#5c7391',dem:'#0c2348',dem2:'#071531',da:'#c9784a',toc:'#2b1631'};
const dan=(t,a=5)=>t<=0?0:1-exp(-t*a), nay2=(t,f=3.2,d=5)=>t<0?0:exp(-t*d)*cos(t*f*TAU), sap=(t,d=.16)=>t<=0?0:t>=d?1-.12*nay2(t-d,5,11)*(t-d<.6?1:0):inCubic(t/d);
const vao=(u,...m)=>{for(let i=0;i<m.length-1;i++)if(u<m[i+1][0]){const k=inOut((u-m[i][0])/(m[i+1][0]-m[i][0]));return m[i].slice(1).map((v,j)=>lerp(v,m[i+1][j+1],k))}return m[m.length-1].slice(1)};   // mốc [t,giá trị…]: máy quay nhiều pha
// ký hiệu ba cánh
function baCanh(x,y,r,c,rot=0){at(x,y,rot);dot(0,0,r*.2,c);for(let i=0;i<3;i++){const a=-PI/2+i*TAU/3+PI;g.beginPath();g.arc(0,0,r,a-PI/6,a+PI/6);g.arc(0,0,r*.32,a+PI/6,a-PI/6,true);g.closePath();fill(c)}done()}
// VẾT LEM = BÀN TAY. ro 0: chỉ là vết bẩn; ro 1: rõ một bàn tay với các ngón thuôn nhọn
const NGON=[[-46,18,-2.62,64,17],[-30,-34,-1.93,84,13],[-8,-44,-1.62,96,13],[15,-40,-1.33,88,13],[34,-26,-1.0,70,12]];
function dauTay(x,y,s,r=0,ro=1,c=G.cam){at(x,y,r,s);const q=1-ro;
  g.beginPath();g.moveTo(-48,6);g.bezierCurveTo(-52,-34,-34,-48,0,-48);g.bezierCurveTo(34,-48,50,-30,46,8);g.bezierCurveTo(42,46,24,66,-4,64);g.bezierCurveTo(-34,62,-46,38,-48,6);fill(c);
  NGON.forEach(([a,b,k,l,w],i)=>{at(a,b,k);const L=l*(1-q*.25*((i*7)%3));g.beginPath();g.moveTo(-14,-w-q*5);g.quadraticCurveTo(L*.6,-w*(1.05+q*.5),L,-w*.66-q*4);g.quadraticCurveTo(L+w*1.05,0,L,w*.66+q*3);g.quadraticCurveTo(L*.6,w*(1.05+q*.5),-14,w+q*4);fill(c);done()});
  if(q>0){g.save();fade(q);oval(18,-62,66,34,c,-.5);oval(-44,-34,36,40,c,.4);oval(62,-22,46,20,c,-.2);oval(6,46,60,30,c,.2);oval(-10,-86,40,24,c,.9);for(let i=0;i<4;i++){const yy=-58+i*30;curve(30,yy,84,yy-10,92+16*rand(i+2),yy+4*(i%3),alpha(c,.8),16+8*rand(i))}dot(118,-70,7,c);dot(-86,-66,6,c);dot(-90,34,4,c);g.restore()}
  g.save();fade(.35);for(let i=0;i<9;i++)dot(-34+70*rand(i),-30+80*rand(i+4),2.4+3*rand(i+9),lite(c,.45));g.restore();done()}
// nhà máy điện (biểu tượng và vật lớn). gốc giữa đáy
function nhaMay(x,y,s,o={}){const {c1='#f4e9dc',c2='#c9b3c6',m=G.ngoc,hoi=1,t=T,den=1}=o;at(x,y,0,s);if(hoi)for(let i=0;i<6;i++){const k=frac(i/6+t*.12);g.save();fade(.8*sin(k*PI));dot(118+46*k,-250-150*k,24+34*k,'#ffffff');g.restore()}
  path('M60 0C82-90 84-160 70-240H172C158-160 160-90 184 0Z',c1);path('M128 0C140-90 138-160 140-240H172C158-160 160-90 184 0Z',c2);oval(121,-240,51,11,dark(c2,.35));box(-190,-90,250,90,c2,6);box(-190,-90,250,22,c1,6);
  path('M-170 0V-120C-170-206-40-206-40-120V0Z',c1);path('M-84 0V-176C-54-166-40-146-40-120V0Z',c2);baCanh(-112,-106,26,m);for(let i=0;i<4;i++)box(-20+i*20,-58,11,34,den?'#ffd866':dark(c2,.3),3);box(-200,-6,400,12,dark(c2,.45),4);done()}
// CÁI NHÃN cỡ lớn 620x400, gốc giữa
function nhan(x,y,s,r=0,o={}){const {ro=0,gon=0,bong=1,tu=1,chu=1}=o;at(x,y,r,s);if(bong)box(-304,-190,620,400,'#2a103055',22);box(-310,-200,620,400,G.kem,22);box(-310,-200,620,58,G.v,22);box(-310,-170,620,30,G.v);for(let i=0;i<11;i++)poly([[-300+i*58,-142],[-272+i*58,-142],[-250+i*58,-200],[-278+i*58,-200]],G.den);
  if(!gon){save();fade(tu*chu);if(chu>.02)text(-272,-92,'FROM:',40,{c:'#7c5a6c',align:'left',w:700});done();nhaMay(40,-46,.34,{t:T});if(chu>.02){save();fade(chu);text(-272,40,'TO:',52,{c:G.den,align:'left',w:900});done()}}else{box(-272,-104,120,16,'#b99aa0',8);nhaMay(-20,-52,.34);box(-272,34,70,18,'#5a3c54',8)}
  line(-280,-26,280,-26,'#d8bfa4',5);g.setLineDash([16,14]);line(-280,172,280,172,'#d8bfa4',5);g.setLineDash([]);dauTay(44,76,.86,1.18,ro);
  for(let i=0;i<15;i++)box(214+i*5.2,-112,1.4+3*rand(i+3),62,G.den);done()}
// GÓI HÀNG. gốc giữa đáy mặt trước, mặt trước 300x300. nap 0..1 hé nắp, look mắt, lid mi mắt, dan: các dấu đã dán
const DAU={mt:['#ff8a2a',(c)=>{for(let i=0;i<8;i++)line(0,0,cos(i*PI/4)*24,sin(i*PI/4)*24,G.kem,5);dot(0,0,14,G.kem)}],trang:['#7f78b8',()=>{dot(0,0,21,G.kem);dot(9,-7,18,'#7f78b8')}],qd:['#3a2a78',()=>{dot(0,0,11,G.kem);g.beginPath();g.ellipse(0,0,25,10,-.4,0,TAU);pen(G.kem,4)}],bien:['#1573b8',()=>{for(let i=0;i<3;i++){g.beginPath();g.moveTo(-23,-12+i*12);g.quadraticCurveTo(-12,-22+i*12,0,-12+i*12);g.quadraticCurveTo(12,-2+i*12,23,-12+i*12);pen(G.kem,5)}}],bang:['#37b7d6',()=>{for(let i=0;i<3;i++){at(0,0,i*PI/3);line(-23,0,23,0,G.kem,5);done()}}]};
function dau(k,x,y,s,r=0){const d=DAU[k];at(x,y,r,s);dot(3,5,35,'#2a103044');dot(0,0,35,G.kem);dot(0,0,31,d[0]);d[1]();line(-24,24,24,-24,G.son,7);done()}
function goi(x,y,s=1,o={}){const {r=0,look=[.3,.1],lid=.18,shut,nap=0,rung=0,sang=.5,dan:dl=[],mood=0,ro=0,t=T,bong=1,mat=1,ox=0}=o,j=rung*3*sin(t*43),b=1+.008*sin(t*2.1);
  if(bong)softShadow(x+20*s,y+4*s,230*s,34*s,.45);at(x+j,y,r,s*(2-b),s*b);
  glow(20,-300,260,G.la,.16+.34*sang);
  // mặt bên, mặt trên
  poly([[150,-296],[214,-334],[214,-38],[150,0]],G.v3);poly([[150,-90],[214,-128],[214,-84],[150,-46]],G.den);for(let i=0;i<2;i++)poly([[158+i*30,-94-i*18],[172+i*30,-103-i*18],[164+i*30,-54-i*18],[150+i*30,-46-i*18]],G.kem);poly([[188,-318],[214,-334],[214,-290],[202,-283]],G.thep2);
  // khe sáng dưới nắp
  if(nap>0){poly([[-146,-300],[-84,-336],[210,-336],[150,-300]],G.la);glow(30,-320,420*nap,G.la,.9*nap)}
  // mặt trước
  box(-150,-300,300,300,G.v,14);box(-150,-300,300,150,lite(G.v,.14),14);poly([[60,-300],[150,-300],[150,0],[-20,0]],alpha(G.v2,.45));
  // đai chéo cảnh báo
  clip(()=>g.rect(-150,-92,300,46),()=>{box(-150,-92,300,46,G.den);for(let i=-1;i<7;i++)poly([[-140+i*50,-46],[-116+i*50,-46],[-88+i*50,-92],[-112+i*50,-92]],G.kem)});
  // góc thép
  for(const [a,b,u,v] of[[-150,-300,1,1],[150,-300,-1,1],[-150,0,1,-1],[150,0,-1,-1]]){at(a,b,0,u,v);path('M0 14Q0 0 14 0H52L0 52Z',G.thep);path('M0 14Q0 0 14 0H52L38 14H22Q14 14 14 24V38L0 52Z',lite(G.thep,.35));dot(20,20,5,G.thep2);done()}
  // khe mắt
  if(mat){box(-104,-262,208,70,'#8a4a18',34);box(-100,-258,200,62,G.den,31);clip(()=>g.roundRect(-100,-258,200,62,31),()=>{glow(0,-227,120,G.la,.34+.2*sang);for(const d of[-1,1])eye(d*46,-227,24,{look,lid:lid,lidc:'#4a3a2c',shut:shut??blink(t,.7),c:'#f2ffd2',iris:'#2b3a10'});if(mood)for(const d of[-1,1])line(d*46-20,-256+(d*mood>0?0:10),d*46+20,-256+(d*mood>0?10:0),'#4a3a2c',9)})}
  // nhãn nhỏ
  at(-52,-138,-.05,.205);box(-310,-200,620,400,G.kem,24);box(-310,-200,620,60,G.den,24);box(-280,-100,260,34,'#b99aa0',14);box(-280,10,120,40,'#5a3c54',14);dauTay(80,72,.95,1.18,ro);done();baCanh(92,-134,30,G.den);
  dl.forEach((k,i)=>{const p=[[104,-22],[36,-22],[-32,-22],[-100,-20],[182,-206]][i];if(i===4){at(182,-206,0,.62,1);g.transform(1,-.6,0,1,0,0);dau(k,0,0,.9,.2);done()}else dau(k,p[0],p[1],.92,(i%2?1:-1)*.2)});
  // nắp: lật quanh cạnh sau
  at(-150+ox,-300-26*nap,-.22*nap);poly([[0,0],[64,-38],[366,-38],[302,0]],lite(G.v,.34));poly([[24,-6],[72,-32],[338,-32],[292,-6]],lite(G.v,.55));if(nap>0)box(0,0,300,16,G.v2,5);poly([[140,0],[204,-38],[232,-38],[168,0]],G.den);done();done()}
// xe đẩy tay: gốc = bánh xe, đỡ gói bên phải
function xeDay(x,y,s,o={}){const {r=0,quay=0}=o;at(x,y,r,s);path('M-34-26L-108-178',G.thep2,15);path('M-34-26L-108-178',G.thep,7);line(-108,-178,-166,-186,G.den,18);path('M-40-20H300',G.thep2,15);path('M-40-24H300',G.thep,6);for(let i=0;i<2;i++)line(-64-i*26,-88-i*56,-20,-88-i*56,G.thep2,8);for(const u of[-20,250]){dot(u,0,34,G.den);dot(u,0,19,G.thep);at(u,0,quay);for(let i=0;i<4;i++)line(0,0,cos(i*PI/2)*17,sin(i*PI/2)*17,G.thep2,5);done();dot(u,0,6,G.den)}done()}
// NGƯỜI GIAO HÀNG. gốc = giữa hai chân, cao khoảng 350. kieu: 'dung','di','ngoi'. lh/rh điểm tay (tọa độ riêng, vai y=-196)
function giao(x,y,s=1,o={}){const {t=T,dir=1,kieu='dung',look=[.4,0],smile=.5,open=0,mood=0,lean=0,nghieng=0,pha=0,shut,sau=0,mo=0,lh,rh,cam,bong=1,tui=1,mu=1,ngua=0}=o;
  const A=34,di=kieu==='di',ngoi=kieu==='ngoi',bob=di?abs(sin(pha))*7:2.5*sin(t*2.2);at(x,y,0,s*dir,s);if(bong)softShadow(0,4,92,16,.4);const hip=ngoi?-56:-98-bob;
  for(const d of[1,-1]){const q=pha+(d>0?PI:0),fx=ngoi?70+d*12:di?A*cos(q):d*24,fy=ngoi?-8:di?-max(0,-sin(q))*30-8:-8;limb(d*17,hip,fx,fy,50,52,-1,d>0?'#17305c':'#21427a',31);path(`M${fx-18} ${fy+10}h42q9-2 7-12q-7-13-24-13h-25z`,G.den);box(fx-18,fy+4,48,7,G.kem,3)}
  at(0,hip,lean);const L=lh||[-64+(di?30*sin(pha):0),2],R=rh||[62-(di?30*sin(pha):0),2];
  if(!sau){limb(-44,-94,L[0],L[1],52,52,1,G.ngoc2,28);const hp=[L[0],L[1]];const d0=hypot(hp[0]+44,hp[1]+94);const kk=min(1,103.5/d0);dot(-44+(hp[0]+44)*kk,-94+(hp[1]+94)*kk,16,dark(G.da,.12))}
  path('M-56 12C-66-64-54-122 0-124C54-122 66-64 56 12Q0 28-56 12Z',G.ngoc);path('M16-123C54-114 64-60 56 12Q36 19 16 20C38-30 40-84 16-123Z',G.ngoc2);path('M-61-34Q0-18 61-34L60-14Q0 4-60-14Z',G.kem);path('M-61-25Q0-9 61-25L61-21Q0-4-61-21Z',G.cam);
  if(tui){path('M-42-114L52-4',G.v3,12);if(sau)path('M42-114L-52-4',G.v3,12);at(sau?-54:54,4,.08);box(-34,-24,68,58,'#8b4a24',12);box(-34,-24,68,28,'#a8602e',12);dot(0,2,5,G.v);done()}
  // đầu
  at(2,-118,nghieng);box(-15,-14,30,30,dark(G.da,.2),10);
  if(!sau){dot(-58,-52,14,G.da);dot(-58,-52,7,dark(G.da,.2));oval(0,-58,62,58,G.da);clip(()=>g.ellipse(0,-58,62,58,0,0,TAU),()=>{oval(44,-30,46,60,alpha(dark(G.da,.25),.4));path('M-70-60C-50-54-44-78-40-92H-70Z',G.toc)});oval(42,-36,12,7,'#ff5a4a55');oval(-18,-34,12,7,'#ff5a4a55');
    const fy=-60-ngua*18;eyes(16,fy,12.5+mo*3,{gap:3.6,look,mood,shut,bc:G.toc,brow:1,seed:3});oval(24+look[0]*3,fy+20,8,6,dark(G.da,.22));mouth(18,fy+34,24,{smile,open,c:'#5a1f2a'});
    if(mu){path('M-64-78C-66-140 58-142 62-82Q0-104-64-78Z',G.v);path('M10-128C50-124 60-104 62-82Q46-90 22-92C30-108 26-120 10-128Z',G.v2);path(`M-14-88Q40-104 ${92} ${-80-ngua*10}Q${60} ${-70-ngua*6}-8-78Z`,G.v3);dot(-8,-106,13,G.kem);poly([[-14,-112],[2,-106],[-14,-100]],G.cam);dot(-2,-130,6,G.v3)}}
  else{oval(0,-58,62,58,G.toc);box(-50,-40,100,34,G.da,16);path('M-60-60C-56-26 56-26 60-60Z',G.toc);dot(-60,-48,12,G.da);dot(60,-48,12,G.da);path('M-66-66C-68-142 68-142 66-66Q0-50-66-66Z',G.v);path('M14-122C60-116 68-90 66-66Q46-60 24-58C38-84 34-108 14-122Z',G.v2);path('M-30-60Q0-76 30-60Q0-50-30-60',G.toc);dot(0,-122,6,G.v3)}
  if(o.dau)o.dau();done();
  if(sau){limb(-44,-94,L[0],L[1],52,52,1,G.ngoc2,28);const k0=min(1,103.5/hypot(L[0]+44,L[1]+94));dot(-44+(L[0]+44)*k0,-94+(L[1]+94)*k0,16,G.da)}
  const rr=limb(44,-94,R[0],R[1],52,52,-1,sau?G.ngoc2:lite(G.ngoc,.12),28);dot(rr[0],rr[1],16.5,G.da);if(cam){g.save();g.translate(rr[0],rr[1]);cam();g.restore()}done();done()}
// người giao hàng nhìn thẳng từ trên xuống. gốc = tâm mũ, đầu hướng -y; quay = góc mũ
function giaoTren(x,y,s,o={}){const {quay=0,r=0}=o;at(x,y,r,s);softShadow(24,30,150,120,.35);oval(0,12,128,66,G.ngoc);oval(0,18,128,56,G.ngoc2);box(-26,-40,52,110,G.kem,18);oval(-112,30,30,44,G.ngoc);oval(112,30,30,44,lite(G.ngoc,.12));dot(-106,70,18,G.da);dot(106,70,18,G.da);at(0,0,quay);oval(0,-4,76,72,G.toc);dot(0,-66,12,G.da);path('M-52-46C-54-120 54-120 52-46Q0-72-52-46Z',G.v3);dot(0,0,72,G.v);path('M20-68A72 72 0 0 1 20 68Q50 0 20-68',G.v2);for(let i=0;i<6;i++)line(0,0,cos(i*PI/3)*70,sin(i*PI/3)*70,alpha(G.v3,.45),4);dot(0,0,11,G.v3);dot(0,-40,16,G.kem);poly([[-7,-34],[0,-52],[7,-34]],G.cam);done();done()}
// bàn tay người giao: gốc cổ tay, ngón hướng +x; nam 0 xòe..1 nắm; tro=1 chỉ một ngón
function tayG(x,y,r,s,o={}){const {nam=0,tro=0,lat=1,L=900,da=G.da}=o;at(x,y,r,s,s*lat);box(-L,-70,L-24,140,G.ngoc,44);box(-L,10,L-24,60,G.ngoc2,30);box(-86,-78,64,156,G.kem,20);box(-60,-78,16,156,G.cam);path('M-34-50C0-68 64-68 104-52L108 48C64 66 0 62-34 50Z',da);
  for(let i=3;i>=0;i--){const f=tro&&i===0?0:nam,l=lerp([112,122,114,88][i],34,f);at(96,-40+i*27,(i-1.5)*.07*(1-f));box(-20,-14.5,l+20,29,i%2?da:lite(da,.07),14);if(f<.5){box(l-20,-8,15,16,lite(da,.45),7);curve(l*.5,-9,l*.5+4,0,l*.5,9,dark(da,.2),3)}done()}
  at(16,-50,lerp(-.8,.25,nam));box(-14,-16,lerp(98,88,nam),32,dark(da,.08),16);done();done()}
// XE GIAO HÀNG nhìn ngang, đầu xe bên phải. gốc giữa hai bánh, dưới đất. lun = lún vì nặng
function xe(x,y,s,o={}){const {lun=0,quay=0,mo=0,t=T}=o;at(x,y,0,s);softShadow(0,6,330,30,.45);at(0,lun*16,-.02*lun*0);box(-300,-290,400,240,G.v,30);box(-300,-290,400,60,lite(G.v,.3),30);path('M90-250H176C214-250 232-180 262-150C290-140 296-120 296-60H90Z',G.v);path('M112-228H172C196-228 208-184 224-152H112Z','#bdf3ff');path('M150-228H172C196-228 208-184 224-152H196Z','#e6fcff');box(-300,-120,596,30,G.ngoc);box(-300,-72,600,26,G.den,12);box(278,-120,24,34,'#fff6c0',8);path('M-190-206H-60L-60-226L-8-188L-60-150V-170H-190Z',G.kem);box(116,-140,30,8,G.den,4);box(-306,-280,14,200,G.v2,6);done();
  for(const u of[-190,190]){dot(u,-34,56,G.den);dot(u,-34,32,G.thep);at(u,-34,quay);for(let i=0;i<5;i++)line(0,0,cos(i*TAU/5)*28,sin(i*TAU/5)*28,G.thep2,7);done();dot(u,-34,10,G.den)}done()}
// TÊN LỬA riêng của phim: thân kem, chóp có cửa tròn. gốc giữa đáy thân, cao 620
function tenL(x,y,s,o={}){const {r=0,lua=0,t=T,mat,c=G.kem,c2='#d9b7a8',a='#e8456b',cho=1,cua=1}=o;at(x,y,r,s);if(lua>0)for(const u of[-62,0,62])flame(u,-2+0,0,{}),at(u,6,PI,.95,1.7*lua+.14*sin(t*31+u)),flame(0,0,1,{t,seed:u*.01}),done();
  for(const d of[-1,1]){at(d*78,0,0,d,1);path('M-20 0V-330Q0-396 20-330V0Z',d>0?c2:lite(c2,.25));path('M-20-300Q0-396 20-300Z',a);path('M18-90L66-6V10H18Z',dark(a,.2));done()}
  path('M-56 0V-470C-54-560-22-610 0-624C22-610 54-560 56-470V0Z',c);path('M14 0V-616C38-590 54-540 56-470V0Z',c2);path('M-55-480C-50-560-22-610 0-624C22-610 50-560 55-480Q0-462-55-480Z',a);path('M14-616C38-590 52-540 55-480Q40-474 22-470C30-530 28-590 14-616Z',dark(a,.2));
  box(-56,-190,112,26,a);box(-56,-60,112,14,dark(a,.2));if(cua){dot(0,-396,46,G.thep2);dot(0,-396,38,G.den);if(cho)clip(()=>g.arc(0,-396,37,0,TAU),()=>{glow(0,-396,60,G.la,.4);goi(0,-330,.3,{bong:0,look:mat||[0,.3],sang:.2})});ring(0,-396,41,G.thep,8);path('M-26-420Q-14-434 4-434','#ffffff',5)}
  for(const d of[-1,0,1])path(`M${d*34-17} 0h34l8 22h-50z`,G.den);done()}

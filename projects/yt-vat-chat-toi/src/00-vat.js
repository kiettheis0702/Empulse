// VẬT CHỦ ĐẠO của "sổ cái vũ trụ": người (bà kiểm toán, Rubin, Ford, Zwicky), sổ cái, con dấu, khối tối / ô trống,
// thiên hà, hóa đơn, cân mặt đồng hồ, phòng ngân hàng đêm giao thừa.
// Bảng màu: xanh ngân hàng, đồng thau, giấy kem, san hô; TÍM chỉ dành cho phần không nhìn thấy.
const X0='#07231f',X1='#0c3832',X2='#135148',X3='#1c7062',X4='#38a386',X5='#8fe5c0';
const D0='#6d3d0c',D1='#b8771a',D2='#f0ae2e',D3='#ffd667',D4='#fff0b4';
const T0='#150a3c',T1='#29146b',T2='#43229f',T3='#6b3de0',T4='#9b74ff',T5='#d2bdff';
const G0='#cdb17e',G1='#ecd6a6',G2='#fff1d2',G3='#fffaf0',SH='#ff5d55',SH2='#c9333f',MUC='#1d2a3f';
const Q=f=>{g.beginPath();f()};                        // mở nét rồi vẽ theo f
const duong=(pts,c,w)=>{Q(()=>pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])));pen(c,w)};
// ==================== 1. NGƯỜI ====================
// Gốc ở hông. Đầu ở y≈-300, chân ở y≈+176. lh/rh = điểm tay chạm theo tọa độ riêng, vai ở (±78,-164), tầm với 232.
function banTay(x,y,a,da,kieu='mo',d=1){at(x,y,a,1,d);const t=dark(da,.2);
  if(kieu==='nam'){box(-8,-19,38,38,t,17);box(-8,-20,37,35,da,16);for(let i=0;i<3;i++)line(8+i*8,-17,9+i*8,-3,t,3);oval(8,14,13,8,da,.3)}
  else if(kieu==='chi'){line(14,-9,48,-9,da,13);box(-8,-18,36,36,da,16);line(20,3,27,3,t,4);line(18,12,25,12,t,4);line(4,-14,18,-26,da,11)}
  else{for(let i=0;i<4;i++)line(16,-13+i*8.5,37-abs(i-1.3)*4,-17+i*11,i>2?t:da,11);oval(8,0,21,19,da);line(2,-12,15,-29,da,12)}done()}
function canhTay(x,y,u,v,bend,o){const {L=116,c,w=44,da,kieu,co=G3,garter}=o,d=min(hypot(u-x,v-y),2*L-1),a=atan2(v-y,u-x),b=a+bend*Math.acos(clamp(d/(2*L))),ex=x+cos(b)*L,ey=y+sin(b)*L,X=x+cos(a)*d,Y=y+sin(a)*d,f=atan2(Y-ey,X-ex);
  Q(()=>{g.moveTo(x,y);g.quadraticCurveTo(ex,ey,ex+cos(f)*18,ey+sin(f)*18);g.lineTo(X-cos(f)*20,Y-sin(f)*20)});pen(c,w);
  const n=[-sin(f)*w*.26*bend,cos(f)*w*.26*bend];Q(()=>{g.moveTo(ex+n[0],ey+n[1]);g.lineTo(X-cos(f)*22+n[0],Y-sin(f)*22+n[1])});pen(dark(c,.14),w*.42);
  if(garter){const m=[x+cos(b)*L*.62,y+sin(b)*L*.62];line(m[0]-sin(b)*w*.5,m[1]+cos(b)*w*.5,m[0]+sin(b)*w*.5,m[1]-cos(b)*w*.5,garter,12)}
  line(X-cos(f)*16-sin(f)*w*.46,Y-sin(f)*16+cos(f)*w*.46,X-cos(f)*16+sin(f)*w*.46,Y-sin(f)*16-cos(f)*w*.46,co,17);
  banTay(X+cos(f)*4,Y+sin(f)*4,f,da,kieu,bend>0?-1:1);return[X+cos(f)*14,Y+sin(f)*14]}
const BA={da:'#d68a5c',ao:'#fff3dc',gile:X3,quan:'#23324f',giay:SH2,tocMau:'#e6e2f4',kinh:D2,garter:SH,ten:'ba'};
const RUBIN={da:'#f2b78c',ao:'#ffd9a8',gile:'#1f8fa6',quan:'#4a2b57',giay:'#2a1a3c',tocMau:'#4a2a2a',kinh:'#3a2030',ten:'rubin'};
const FORD={da:'#e9a47a',ao:'#f5efe2',gile:'#b3602c',quan:'#3a3558',giay:'#2a1a3c',tocMau:'#8a5a34',ten:'ford'};
const ZWICKY={da:'#eeb08a',ao:'#f4ead4',gile:'#6a7034',quan:'#3f3a2c',giay:'#2c1d14',tocMau:'#6b4a35',ten:'zwicky'};
function nguoi(p,x,y,s=1,o={}){const {t=T,dir=1,rot=0,lh=[-120,-20],rh=[120,-20],kl='mo',kr='mo',look=[.3,0],smile=.6,open=0,mood=0,shut,chan=1,buoc=0,nghieng=0,dau=0,taySau=1,bong=1,hold,mu,run=0}=o,sq=1+.008*sin(t*2.2);
  at(x+(run?run*sin(t*61):0),y,rot,s*dir,s);const gd=dark(p.gile,.22),gl=lite(p.gile,.16),h=buoc?abs(sin(buoc*TAU))*9:0;
  if(chan){if(bong)softShadow(0,184,130,20,.4);for(const d of[1,-1]){const w=buoc*TAU+(d>0?PI:0),fx=buoc?64*cos(w):d*40,fy=160-(buoc?max(0,sin(w))*46:0),c=d>0?dark(p.quan,.2):p.quan;Q(()=>{g.moveTo(d*36,-6-h);g.quadraticCurveTo(d*38+fx*.35+10,80,fx,fy-14)});pen(c,54);at(fx,fy,buoc?-.25*max(0,sin(w)):0);path('M-26 16V-6Q-24-20-6-20H10Q40-14 46 8V16Z',p.giay);box(-28,12,76,9,dark(p.giay,.5),4);done()}}
  g.save();g.translate(0,-h);g.rotate(nghieng);
  const arm=(d,q,k)=>canhTay(d*76,-160,q[0],q[1],(d<0?1:-1)*((d<0?o.nl:o.nr)?-1:1),{c:p.ao,da:p.da,kieu:k,garter:p.garter,co:p.ten==='ba'?G3:lite(p.ao,.4)});
  let L,Rr;if(taySau)L=arm(-1,lh,kl);
  g.save();g.scale(1/sq,sq);const than='M-60-192C-104-184-112-124-108-60C-106-8-92 12-66 18H66C92 12 106-8 108-60C112-124 104-184 60-192Q0-208-60-192Z';
  path(than,p.ao);path('M-60-192C-104-184-112-124-108-60C-106-8-92 12-66 18H66C92 12 106-8 108-60C112-124 104-184 60-192L10-78Z',p.gile);
  clip(()=>g.rect(12,-220,120,260),()=>path('M-60-192C-104-184-112-124-108-60C-106-8-92 12-66 18H66C92 12 106-8 108-60C112-124 104-184 60-192L10-78Z',gd));
  path('M-60-192C-104-184-112-124-108-60C-107-20-96 6-84 12C-92-60-88-150-46-176Z',gl);line(10,-78,10,18,dark(p.gile,.42),4);
  if(p.ten==='ba'){for(let i=0;i<3;i++){dot(24,-58+i*30,7,D2);dot(22,-60+i*30,3,D4)}curve(-70,-40,-30,-14,8,-34,D2,5);dot(-70,-40,9,D3);path('M0-184L-40-204V-160ZM0-184L40-204V-160Z',SH);dot(0,-184,11,SH2)}
  else if(p.ten==='rubin'){path('M-34-196L4-150L38-196L20-206H-18Z',lite(p.ao,.4));dot(24,-50,7,'#fff');dot(24,-16,7,'#fff')}
  else{path('M-34-198L0-172L34-198L18-206H-18Z','#ffffff');path('M-10-176L10-176L16-110L2-92L-12-110Z',p.ten==='ford'?'#2f5fb0':SH2);box(-78,-110,38,6,gd,3)}
  g.restore();
  // đầu
  g.save();g.translate(0,-196);g.rotate(dau+.012*sin(t*1.7));const fx=look[0]*9,hc=p.tocMau,hd=dark(hc,.2),hl=lite(hc,.4);
  box(-22,-34,44,48,dark(p.da,.22),14);
  if(p.ten==='ba'){oval(0,-108,108,104,hd);oval(-6,-218,52,46,hd);oval(-10,-222,46,40,hc);curve(-42,-226,-12,-258,26,-234,hl,6);curve(-36,-210,-10,-236,24,-214,'#ffffff',4);at(-6,-224,-.5);box(-86,-6,172,12,'#ffb52e',3);poly([[86,-6],[104,0],[86,6]],'#ffe0b0');box(-98,-6,16,12,SH,4);done()}
  else if(p.ten==='rubin'){oval(0,-108,112,106,hd);dot(-92,-60,34,hc);dot(92,-60,34,hd);dot(-98,-96,30,hd)}
  else oval(0,-112,101,96,hd);
  for(const d of[-1,1]){oval(d*93-fx*.4,-82,17,22,dark(p.da,.12));oval(d*93-fx*.4,-82,8,12,dark(p.da,.3))}
  Q(()=>{g.moveTo(-92,-112);g.bezierCurveTo(-98,-40,-62,-8,0,-8);g.bezierCurveTo(62,-8,98,-40,92,-112);g.bezierCurveTo(88,-196,-88,-196,-92,-112)});fill(p.da);
  clip(()=>{g.moveTo(-92,-112);g.bezierCurveTo(-98,-40,-62,-8,0,-8);g.bezierCurveTo(62,-8,98,-40,92,-112);g.bezierCurveTo(88,-196,-88,-196,-92,-112)},()=>{g.save();fade(.35);path('M60-220C112-120 90-20 20 6H140V-220Z',dark(p.da,.4));g.restore();
    if(p.ten==='ba'){path('M-110-120C-70-134-34-160-14-196H-120ZM110-112C70-130 20-150-14-196H120Z',hc);path('M110-112C70-130 20-150-14-196C40-180 96-160 110-130Z',hd)}
    else if(p.ten==='rubin'){path('M-112-92C-84-116-70-150-30-160C10-168 66-150 96-96L120-220H-120Z',hc);path('M30-162C66-150 86-120 98-92L120-220H30Z',hd);curve(-70,-128,-40,-164,10,-168,hl,5)}
    else if(p.ten==='ford'){path('M-112-116C-60-128-30-134 40-150C70-150 88-134 100-104L120-230H-120Z',hc);curve(-60,-142,-20,-160,40,-164,hl,5)}
    else{path('M-112-108C-86-120-76-140-66-172C-20-190 40-190 66-170C74-140 86-120 110-108L120-240H-120Z',hc)}});
  oval(-58+fx,-46,16,9,'#ff6a5a66');oval(58+fx,-46,16,9,'#ff6a5a66');
  const ex=37,ey=-78,er=p.kinh?19:17;eyes(fx,ey,er,{gap:ex*2/er,look,shut:shut??blink(t,x*.003+3),c:'#ffffff'});
  for(const d of[-1,1]){const by=ey-(p.kinh?42:32)-(mood>0?mood*10:0),k=mood<0?-mood*9:-3;line(fx+d*(ex-19),by+k,fx+d*(ex+17),by-k*.6,p.ten==='ba'?'#b9b2d6':dark(hc,.15),8)}
  if(p.kinh){for(const d of[-1,1]){dot(fx+d*ex,ey,31,'#ffffff22');ring(fx+d*ex,ey,31,p.kinh,6.5);ring(fx+d*ex,ey,25,'#ffffff55',4,PI*1.1,PI*1.45)}curve(fx-8,ey-4,fx,ey-12,fx+8,ey-4,p.kinh,6);line(-92,ey-6,fx-ex-30,ey-4,p.kinh,5);line(92,ey-6,fx+ex+30,ey-4,p.kinh,5)}
  curve(fx+2,-58,fx+14,-44,fx-1,-42,dark(p.da,.3),5);if(p.ten==='zwicky')path(`M${fx-30}-36Q${fx}-52 ${fx+30}-36Q${fx}-28 ${fx-30}-36Z`,hd);mouth(fx,-26,36,{smile,open:open*.6,c:'#5a1f2a'});
  if(p.ten==='ba'){g.save();fade(.82);path('M-100-122Q0-176 100-122Q122-94 96-88Q0-134-96-88Q-122-94-100-122Z','#26c08c');g.restore();curve(-104,-94,0,-142,104,-94,'#b9ffe0aa',4);Q(()=>{g.moveTo(-99,-124);g.quadraticCurveTo(0,-178,99,-124)});pen(X1,15);Q(()=>{g.moveTo(-99,-127);g.quadraticCurveTo(0,-181,99,-127)});pen(X3,6)}
  if(mu)mu();g.restore();
  if(!taySau)L=arm(-1,lh,kl);Rr=arm(1,rh,kr);if(hold)hold(L,Rr);g.restore();done()}
const ba=(x,y,s,o)=>nguoi(BA,x,y,s,o);
// điểm (X,Y) của khung đổi sang tọa độ riêng của người đứng ở (x,y) cỡ s hướng dir (rot=0)
const rieng2=(x,y,s,X,Y,dir=1)=>[(X-x)/s*dir,(Y-y)/s];
// ==================== 2. SỔ CÁI ====================
// nhìn thẳng từ trên: gốc ở gáy sổ. Trang rộng 700, cao 860. trai/phai(w,h) vẽ trong trang, gốc ở góc trên trái của trang
const TW=700,TH=860;
function dongKe(w,h,o={}){const {c='#7cc7a455',n=13,cot=1}=o;for(let i=1;i<=n;i++)line(34,70+i*(h-110)/n,w-34,70+i*(h-110)/n,c,3);if(cot){line(w*.74,50,w*.74,h-36,'#ff5d5566',3);line(w*.74+8,50,w*.74+8,h-36,'#ff5d5566',3)}}
function soCai(x,y,s=1,o={}){const {rot=0,trai,phai,sangTrai=1,ke=1,nen=G2,day=1}=o;at(x,y,rot,s);
  box(-TW-38+16,-TH/2-30+26,TW*2+76,TH+60,'#04121055',34);box(-TW-38,-TH/2-30,TW*2+76,TH+60,X2,30);box(-TW-38,-TH/2-30,TW*2+76,TH+60-14,X3,30);box(-34,-TH/2-30,68,TH+60,X1);
  for(const a of[-1,1])for(const b of[-1,1]){at(a*(TW+38),b*(TH/2+30),0,a,b);path('M0 0H-104Q-92-22-70-26Q-28-32-26-72Q-22-92 0-104Z',D1);path('M-6-6H-86Q-34-12-12-84Z',D2);dot(-30,-30,8,D4);done()}
  if(day)for(let i=3;i>0;i--)for(const a of[-1,1])box(a<0?-TW-i*7:0,-TH/2+i*3,TW+i*7,TH,i%2?G0:G1,10);
  for(const a of[-1,1]){g.save();g.translate(a<0?-TW:0,-TH/2);box(0,0,TW,TH,nen,a<0?[14,4,4,14]:[4,14,14,4]);clip(()=>g.rect(0,0,TW,TH),()=>{box(0,0,TW,TH,a<0?hgrad(0,TW,'#ffffff00',[.8,'#b88f4a00'],[1,'#9a713a66']):hgrad(0,TW,'#9a713a66',[.2,'#b88f4a00'],'#ffffff00'));if(ke)dongKe(TW,TH);const f=a<0?trai:phai;if(f)f(TW,TH)});g.restore()}
  box(-3,-TH/2,6,TH,'#7a552c88');done()}
// sổ nằm nghiêng nhìn từ phía trước (hình thang): gốc giữa mép dưới. Trả về hàm chiếu (u -1..1, v 0..1 từ trước ra sau)
function soNam(x,y,s=1,o={}){const {w=860,sau=640,cao=330,lech=0,cong=26}=o,P2=(u,v,h=0)=>[x+s*(u*lerp(w,sau,v)),y+s*(-cao*v-h-cong*sin(min(1,abs(u))*PI)*(1-v*.3)+lech*u)];
  const mep=(k,c)=>{poly([P2(-1.03,-.04,-k),P2(1.03,-.04,-k),P2(1.03,1.03,-k),P2(-1.03,1.03,-k)],c)};mep(34*s,'#04121066');mep(22,X1);mep(14,X3);
  for(let i=4;i>=0;i--){Q(()=>{for(let k=-24;k<=24;k++){const q=P2(k/24,0,-i*3);k===-24?g.moveTo(q[0],q[1]):g.lineTo(q[0],q[1])}for(let k=24;k>=-24;k--){const q=P2(k/24,1,-i*2);g.lineTo(q[0],q[1])}g.closePath()});fill(i?(i%2?G0:G1):G2)}
  for(let j=1;j<9;j++)for(const a of[-1,1])duong(Array.from({length:9},(_,k)=>P2(a*(.07+k*.108),j/9)),'#7cc7a477',2.5);
  for(const a of[-1,1])duong([P2(a*.72,.03),P2(a*.72,.97)],'#ff5d5577',3);poly([P2(-.05,0),P2(0,0),P2(.05,0),P2(.04,1),P2(0,1),P2(-.04,1)],'#a77b4455');return P2}
// ==================== 3. CON DẤU ====================
// gốc ở mặt cao su. nhan = độ lún 0..1
function conDau(x,y,s=1,o={}){const {rot=0,go='#c0532f',mat=1}=o;at(x,y,rot,s);const gd=dark(go,.28),gl=lite(go,.3);
  path('M-52-196C-46-250-40-286-54-330H54C40-286 46-250 52-196Z',go);path('M12-196V-330H54C40-286 46-250 52-196Z',gd);path('M-40-200C-34-250-30-286-40-326H-28C-20-286-24-250-26-200Z',gl);
  oval(0,-390,92,86,gd);oval(-5,-395,86,79,go);oval(-34,-428,28,17,gl,-.5);dot(-58,-398,6,'#fff');box(-66,-336,132,22,D1,10);box(-66,-338,132,14,D3,7);
  path('M-150-96C-140-168-90-196-52-200H52C90-196 140-168 150-96Z',go);path('M40-200H52C90-196 140-168 150-96H70C70-150 60-180 40-200Z',gd);curve(-128,-112,-116,-164,-62,-184,gl,9);
  box(-166,-104,332,52,D1,14);box(-166,-106,332,34,D2,12);box(-150,-101,190,9,D4,5);for(const d of[-1,1]){dot(d*142,-80,10,D0);line(d*142-5,-84,d*142+5,-76,D3,3)}
  box(-156,-54,312,42,'#3a2140',8);box(-156,-54,312,14,'#56325c',8);if(mat)box(-148,-14,296,14,SH,4);done()}
// dấu đã đóng: 'dat' = tích xanh, 'trong' = ô vuông tím
function dauMuc(x,y,s,rot,kieu='dat',p=1){if(p<=0)return;at(x,y,rot,s*lerp(1.5,1,outCubic(p)));fade(p*2);const c=kieu==='dat'?'#1a9d6c':T3;ring(0,0,130,c,13);ring(0,0,106,c,5);if(kieu==='dat')duong([[-56,2],[-14,46],[62,-46]],c,28);else{g.setLineDash([24,16]);Q(()=>g.rect(-48,-48,96,96));pen(c,14);g.setLineDash([])}for(let i=0;i<14;i++){const a=rand(i+4)*TAU,r=118*sqrt(rand(i+9));dot(cos(a)*r,sin(a)*r,4+5*rand(i),G2)}done()}
// ==================== 4. KHỐI TỐI: phần nặng mà không phát sáng ====================
// các lớp tím lồng nhau có đường đồng mức nét đứt; không mặt mũi, không tự sáng
function khoiToi(x,y,rx,ry=rx,o={}){const {t=T,a=1,seed=2,n=5,vien=1,c=[T1,T2,T3]}=o;if(a<=0||rx<=0)return;at(x,y,o.rot||0,1,ry/rx);for(let i=0;i<n;i++){const k=1-i/n,r=rx*(k*.94+.06);g.save();fade(a*(.16+.13*i));smoothPts(blobPts(0,0,r,{seed:seed+i*1.7,amp:.03+.012*i,t,sp:.18,n:14}));fill(i<2?c[2]:i<4?c[1]:c[0]);g.restore();
    if(vien&&i<n-1){g.save();fade(a*(.75-.12*i));g.setLineDash([rx*.05+8,rx*.035+8]);g.lineDashOffset=-t*18*(i%2?1:-1);smoothPts(blobPts(0,0,r,{seed:seed+i*1.7,amp:.03+.012*i,t,sp:.18,n:14}));pen(i?T4:T5,max(2.5,rx*.007));g.setLineDash([]);g.restore()}}
  g.save();fade(a*.6);for(let i=0;i<22;i++){const b=rand(seed+i)*TAU+t*.05*(i%2?1:-1),r=rx*(.2+.75*sqrt(rand(seed+i*3)));oval(cos(b)*r,sin(b)*r,rx*.018+3,3,T4,b+1.57)}g.restore();done()}
// lòng ô: khoảng sâu nhìn vào thấy tím chồng tím
function longO(x,y,w,h,o={}){const {t=T,r=14,a=1,sau=1}=o;if(w<=2||h<=2)return;g.save();fade(a);clip(()=>g.roundRect(x,y,w,h,r),()=>{box(x,y,w,h,T0);const cx=x+w/2,cy=y+h/2;for(let i=0;i<6;i++){const k=1-i/6.6,q=.5+.5*sin(t*.6+i);g.save();g.translate(cx+(8*sin(t*.4+i))*i*.4,cy+(6*cos(t*.33+i))*i*.4);box(-w*k/2,-h*k/2,w*k,h*k,mix(T3,T0,(i+.4)/6),r*2);g.setLineDash([22,16]);g.lineDashOffset=t*14*(i%2?1:-1);Q(()=>g.roundRect(-w*k/2,-h*k/2,w*k,h*k,r*2));pen(alpha(T4,.5-.07*i),3);g.setLineDash([]);g.restore()}
    for(let i=0;i<26;i++){const k=frac(rand(i)+t*.03*(1+rand(i*3))),b=rand(i*7)*TAU,q=max(w,h)*.62*(1-k)**1.4;oval(cx+cos(b)*q*w/max(w,h),cy+sin(b)*q*h/max(w,h),2+9*(1-k),2+1.6*(1-k),alpha(T5,.5*(1-k)+.1),b)}
    box(x,y,w,min(h,26),'#05021a88');box(x,y,min(w,20),h,'#05021a66')});g.restore()}
function oTrong(x,y,w,h,o={}){const {t=T,p=1,lw=9,c=T4}=o;longO(x,y,w,h,o);g.save();fade(o.a??1);g.setLineDash([34,22]);g.lineDashOffset=-t*26;Q(()=>g.roundRect(x,y,w,h,14));pen(T0,lw+7);Q(()=>g.roundRect(x,y,w,h,14));pen(c,lw);g.setLineDash([]);g.restore()}
// ==================== 5. THIÊN HÀ ====================
const MAU_TH={tim:['#2a0f5e','#7a2fb8','#f0559f','#ffb3c8','#fff3d8'],vang:['#5a1b46','#c8443f','#ff8f3a','#ffd16a','#fff6d2'],lam:['#0d2a6b','#1f64d0','#39b6f2','#a8ecff','#ffffff'],ngoc:['#0a3b52','#0f8f8c','#3fd6a6','#c9ffd9','#fffbe0'],do_:['#4a0f3a','#a11f4e','#f0574a','#ffb07a','#fff0d0']};
function veThienHa(N,mau,seed,kieu){const c=MAU_TH[mau],R=N/2*.96;g.translate(N/2,N/2);
  if(kieu==='bau'){for(let i=0;i<9;i++)oval(0,0,R*(1-i*.1),R*(1-i*.1)*.72,alpha(c[min(4,1+floor(i/2.2))],.2+.09*i));for(let i=0;i<150;i++){const a=rand(seed+i)*TAU,r=R*pow(rand(seed+i*3),1.2);dot(cos(a)*r,sin(a)*r*.72,1.5+3*rand(i*5),c[3+i%2])}return}
  dot(0,0,R,rgrad(0,0,0,R,alpha(c[2],.75),[.35,alpha(c[1],.62)],[.75,alpha(c[0],.55)],[1,alpha(c[0],0)]));const na=kieu==='thanh'?2:kieu==='nhieu'?4:2,b=kieu==='nhieu'?2.6:3.3,r0=kieu==='thanh'?.27:.13;
  const xo=(a0,r)=>a0+b*Math.log(r/r0)/1.55,band=(a0,wd,cl,o0,o1,sd)=>{const L=[],Z=[];for(let i=0;i<=60;i++){const k=i/60,r=lerp(r0,.985,pow(k,.85)),a=xo(a0,r)+.05*sin(k*17+sd),w=wd*(.35+.9*sin(min(1,k*1.05)*PI)**.7)*(1+.28*sin(k*31+sd*2));L.push([cos(a)*(r+w*.5)*R,sin(a)*(r+w*.5)*R]);Z.unshift([cos(a)*max(.02,r-w*.5)*R,sin(a)*max(.02,r-w*.5)*R])}g.save();fade(o0);Q(()=>[...L,...Z].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])));fill(cl);g.restore()};
  for(let j=0;j<na*2;j++)band(seed+j*PI/na+(j%2?.42:0),j%2?.075:.17,j%2?dark(c[0],.35):c[1],j%2?.8:.85,0,j);
  for(let j=0;j<na;j++){band(seed+j*TAU/na-.06,.105,c[2],.9,0,j+3);band(seed+j*TAU/na-.1,.05,c[3],.9,0,j+5);band(seed+j*TAU/na-.12,.016,c[4],.9,0,j+7)}
  for(let i=0;i<520;i++){const j=i%na,k=pow(rand(seed+i*1.7),.8),r=lerp(r0,1,k),a=xo(seed+j*TAU/na,r)+(rand(seed+i*3.3)-.5)*(i%3?.75:2.2);g.save();fade(.45+.55*rand(i));dot(cos(a)*r*R*.97,sin(a)*r*R*.97,(1+3.2*pow(rand(i*7),3))*N/900,c[i%5===0?2:3+i%2]);g.restore()}
  for(let i=0;i<30;i++){const j=i%na,r=lerp(.26,.93,rand(seed+i*5)),a=xo(seed+j*TAU/na-.06,r)+(rand(i)-.5)*.13;dot(cos(a)*r*R,sin(a)*r*R,(7+9*rand(i*3))*N/900,alpha(c[2],.65));dot(cos(a)*r*R,sin(a)*r*R,(3+4*rand(i*3))*N/900,c[4])}
  if(kieu==='thanh'){at(0,0,seed);oval(0,0,R*.3,R*.075,c[2]);oval(0,0,R*.27,R*.045,c[3]);done()}
  dot(0,0,R*.24,rgrad(0,0,0,R*.24,c[4],[.4,alpha(c[3],.9)],alpha(c[2],0)));dot(0,0,R*.075,c[4])}
function thienHa(x,y,R,o={}){const {tilt=.42,rot=-.35,spin=T*.08,mau='tim',seed=1,kieu='xoan',N=R>330?1400:R>120?700:260,hao=.5,a=1}=o,c=MAU_TH[mau];if(R<=0||a<=0)return;at(x,y,rot);if(a<1)fade(a);if(hao){g.save();g.scale(1,max(.4,tilt));glow(0,0,R*1.35,c[2],hao*.55);g.restore()}
  g.save();g.scale(1,tilt);g.rotate(spin);g.drawImage(layer('th-'+mau+seed+kieu+N,N,N,()=>veThienHa(N,mau,seed,kieu)),-R,-R,2*R,2*R);g.restore();
  if(kieu!=='bau'){const q=max(.5,1-tilt*.5);oval(0,0,R*.19,R*.19*max(tilt,.62),rgrad(0,0,0,R*.19,c[4],[.45,alpha(c[3],.85)],alpha(c[2],0)))}done()}
// điểm trên đĩa thiên hà: r theo R, góc f → tọa độ khung
const trenDia=(x,y,R,tilt,rot,r,f)=>{const a=cos(f)*r*R,b=sin(f)*r*R*tilt;return[x+a*cos(rot)-b*sin(rot),y+a*sin(rot)+b*cos(rot)]};
// ==================== 6. HÓA ĐƠN, CÂN, QUẢ TẠ ====================
function hoaDon(x,y,s=1,o={}){const {rot=0,dai=230,rong=130,p=1,dong=5,tong=1,cuon=0,c=G3}=o,h=dai*p;if(h<4)return;at(x,y,rot,s);const n=8,z=rong/n,ve=(dx,dy,f)=>{Q(()=>{g.moveTo(dx,dy);g.lineTo(rong+dx,dy);g.quadraticCurveTo(rong+dx+cuon,dy+h*.5,rong+dx,dy+h);for(let i=0;i<n;i++){g.lineTo(rong-(i+.5)*z+dx,dy+h-13);g.lineTo(rong-(i+1)*z+dx,dy+h)}g.quadraticCurveTo(dx+cuon,dy+h*.5,dx,dy)});fill(f)};
  g.translate(-rong/2,0);ve(8,10,'#06101a44');ve(0,0,c);clip(()=>g.rect(-20,0,rong+40,h-14),()=>{for(let i=0;i<dong;i++){const yy=30+i*(dai-86)/dong;box(16,yy,rong*(.32+.2*rand(i+2)),8,'#8a94a8',4);box(rong-40,yy,24,8,'#8a94a8',4)}line(14,dai-52,rong-14,dai-52,'#c9ccd6',3);if(tong){box(16,dai-42,rong*.4,13,SH,5);box(rong-48,dai-42,32,13,SH,5)}});done()}
// cân bàn mặt đồng hồ. gốc ở giữa bàn cân; mặt đồng hồ ở dưới. kim = góc 0..1 (cả vòng)
function canLon(x,y,s=1,o={}){const {kim=0,rung=0,c=X3,mat=G3,o2,lun=0}=o;at(x,y,0,s);softShadow(0,392,330,34,.45);
  path('M-150 60H150L236 372Q240 392 218 392H-218Q-240 392-236 372Z',dark(c,.3));path('M-150 60H60L96 392H-218Q-240 392-236 372Z',c);path('M-150 60H-120L-190 392H-218Q-240 392-236 372Z',lite(c,.25));box(-244,372,488,28,dark(c,.5),12);box(-34,20+lun,68,60,D1,8);box(-34,20+lun,26,60,D3,8);
  dot(0,214,152,dark(c,.45));dot(0,210,146,D1);dot(-4,206,140,D2);dot(0,210,124,mat);for(let i=0;i<24;i++){const a=i/24*TAU-PI/2,r=i%4?108:98;line(cos(a)*r,210+sin(a)*r,cos(a)*116,210+sin(a)*116,i%4?'#8a94a8':MUC,i%4?4:7)}if(o2)o2();
  const a=kim*TAU-PI/2+rung*sin(T*38)*.03;line(-cos(a)*26,210-sin(a)*26,cos(a)*94,210+sin(a)*94,SH2,10);line(0,210,cos(a)*94,210+sin(a)*94,SH,6);dot(0,210,15,MUC);dot(-4,206,5,'#fff');g.save();fade(.3);ring(0,210,104,'#ffffff',12,PI*1.08,PI*1.42);g.restore();
  g.save();g.translate(0,lun);box(-290,-2,580,34,D1,16);box(-290,-6,580,24,D2,12);box(-270,-3,340,7,D4,4);g.restore();done()}
// quả tạ tròn có quai. rong = 0..1 độ rỗng (chỉ còn nét đứt tím)
function qta(x,y,s=1,o={}){const {c=D2,rong=0,rot=0}=o;at(x,y,rot,s);if(rong<1){g.save();fade(1-rong);ring(0,-118,30,dark(c,.35),17,PI*.95,PI*2.05);path('M-38-104H38L48-84C92-70 96-34 88-8Q84 0 74 0H-74Q-84 0-88-8C-96-34-92-70-48-84Z',c);path('M14-104H38L48-84C92-70 96-34 88-8Q84 0 74 0H30C60-30 50-80 14-104Z',dark(c,.24));curve(-70,-30,-70,-66,-40,-76,lite(c,.55),9);box(-46,-106,92,13,dark(c,.35),6);g.restore()}
  if(rong>0){g.save();fade(rong);const d='M-38-104H38L48-84C92-70 96-34 88-8Q84 0 74 0H-74Q-84 0-88-8C-96-34-92-70-48-84Z';path(d,alpha(T2,.75));g.setLineDash([16,11]);g.lineDashOffset=-T*20;path(d,T5,6);ring(0,-118,30,T5,6,PI*.95,PI*2.05);g.setLineDash([]);g.restore()}done()}
// ==================== 7. PHÒNG KIỂM TOÁN ĐÊM GIAO THỪA ====================
function phao(x,y,t,o={}){const {r=150,c='#ffd667',c2='#ff7aa8',n=18,dur=1.7}=o;if(t<0||t>dur+.6)return;if(t<.5){const k=t/.5;line(x,y+300*(1-k)+40,x,y+300*(1-k),alpha(c,.8),4);return}const k=(t-.5)/dur;if(k>1)return;const R=r*outCubic(k);glow(x,y,R*1.2,c,.35*(1-k));for(let i=0;i<n;i++){const a=i/n*TAU,q=[x+cos(a)*R,y+sin(a)*R+60*k*k],z=[x+cos(a)*R*.72,y+sin(a)*R*.72+40*k*k];g.save();fade((1-k)*1.4);line(z[0],z[1],q[0],q[1],i%2?c:c2,5*(1-k)+1);dot(q[0],q[1],6*(1-k)+1.5,D4);g.restore()}}
function gaySo(x,y,w,h,c,i){box(x,y-h,w,h,c,3);box(x+w*.7,y-h,w*.3,h,dark(c,.22),3);box(x,y-h+16,w,8,D2);box(x,y-28,w,8,D2);if(i%3===0)box(x+w*.2,y-h*.62,w*.6,h*.2,G2,2)}
function keSo(x,y,w,rows,o={}){const {h=170,seed=1,c=['#a8353f','#1c7062','#2e4f9e','#c46a24','#5a2f7c','#0f5a6b']}=o;box(x-16,y-rows*h-16,w+32,rows*h+32,'#5a2a22',8);box(x,y-rows*h,w,rows*h,'#2a1220');for(let r=0;r<rows;r++){const yy=y-r*h-16;let q=x+8,i=0;while(q<x+w-30){const sw=24+22*rand(seed+r*17+i),sh=h*(.6+.2*rand(seed+r*7+i*3));if(q+sw>x+w-6)break;if(rand(seed+r*5+i*11)>.1)gaySo(q,yy,sw,sh,c[floor(rand(seed+r*3+i*5)*6)],i);q+=sw+2;i++}box(x-8,yy,w+16,16,'#8a4430');box(x-8,yy,w+16,5,'#b8653f')}}
const CS={x:1040,y:60,w:700,h:690};                    // ô cửa sổ vòm
const vom=(m=0)=>{const {x,y,w,h}=CS;g.moveTo(x-m,y+h+m);g.lineTo(x-m,y+w/2);g.arc(x+w/2,y+w/2,w/2+m,PI,TAU);g.lineTo(x+w+m,y+h+m);g.closePath()};
function phong(o={}){const {t=T,phaoHoa=0,ngoai}=o;box(-700,-500,720,2200,X1);box(1900,-500,700,2200,X1);box(-700,-500,3300,520,X1);
  stamp('vp-troi',CS.x-10,CS.y-10,CS.w+20,CS.h+20,()=>{g.translate(-CS.x+10,-CS.y+10);box(CS.x-10,CS.y-10,CS.w+20,CS.h+20,vgrad(60,760,'#141a52','#4b2a86',[.75,'#b8447f'],'#ff8a5e'));for(let i=0;i<60;i++)dot(CS.x+rand(i)*CS.w,CS.y+rand(i*3)*380,1+2*rand(i*5),'#ffffffaa');dot(CS.x+170,CS.y+210,52,'#fff0cf');dot(CS.x+190,CS.y+198,44,'#4a2f86');g.save();g.beginPath();g.rect(CS.x-10,0,CS.w+20,800);g.clip();city(760,{c:'#5a3292',n:15,h:300,seed:4,lit:.3,t:0});city(770,{c:'#2c1c62',n:12,h:210,seed:9,lit:.6,t:0});g.restore()});
  clip(()=>vom(),()=>{if(phaoHoa)for(let i=0;i<phaoHoa;i++){const k=t*.55+i*.61;phao(CS.x+90+rand(i*3+floor(k))*520,CS.y+130+rand(i*7+floor(k))*220,frac(k)/.55*1.0,{r:90+70*rand(i+floor(k)),c:[D3,'#7fe8ff','#ff8fb8'][(i+max(0,floor(k)))%3],c2:['#ff8fb8','#ffffff',D3][(i+max(0,floor(k)))%3]})}if(ngoai)ngoai();for(let i=0;i<26;i++){const k=frac(rand(i)+t*.05*(.6+rand(i*3)));g.save();fade(.7);dot(CS.x+frac(rand(i*7)+.03*sin(t+i))*CS.w,CS.y+k*CS.h,3+2.5*rand(i*5),'#ffffff');g.restore()}});
  stamp('vp-tuong',0,0,W,H,()=>{g.save();Q(()=>{g.rect(0,0,W,H);vom()});g.fillStyle=lgrad(0,0,1920,1080,X1,X2,X1);g.fill('evenodd');g.restore();
    for(const [a,b] of[[640,330],[1800,240]]){Q(()=>g.roundRect(a,70,b,650,20));pen(X3,8);Q(()=>g.roundRect(a+22,92,b-44,606,12));pen(X0,5)}
    Q(()=>vom(26));pen(D0,34);Q(()=>vom(22));pen(D1,22);Q(()=>vom(18));pen(D3,7);const cx=CS.x+CS.w/2;for(const d of[-1,0,1])line(cx+d*175,CS.y+(d?47:0),cx+d*175,CS.y+CS.h,D1,12);line(CS.x,CS.y+CS.w/2,CS.x+CS.w,CS.y+CS.w/2,D1,12);line(CS.x,CS.y+540,CS.x+CS.w,CS.y+540,D1,12);box(CS.x-60,CS.y+CS.h+4,CS.w+120,30,D1,6);box(CS.x-60,CS.y+CS.h+4,CS.w+120,11,D3,5);
    keSo(40,770,520,4,{seed:3});box(0,800,W,300,X0);box(0,790,W,16,D1);box(0,790,W,6,D3);for(let i=0;i<9;i++){box(i*220+20,836,180,260,X1,8);Q(()=>g.roundRect(i*220+36,852,148,240,6));pen(X2,5)}});
  g.save();g.globalCompositeOperation='screen';fade(.16+.02*sin(t));poly([[CS.x+60,CS.y+80],[CS.x+CS.w-60,CS.y+80],[CS.x+300,1080],[CS.x-620,1080]],'#ff9a7a');g.restore()}
function denTran(x,y,s=1,o={}){const {day=400,lac=0,sang=1}=o;at(x,y-day,lac);line(0,0,0,day,D0,7);at(0,day,0,s);if(sang){glow(0,30,330,'#ffe58a',.42*sang);g.save();fade(.13*sang);poly([[-100,20],[100,20],[420,760],[-420,760]],vgrad(0,760,'#fff0b0','#fff0b000'));g.restore()}path('M-120 24Q-104-62-26-74H26Q104-62 120 24Z','#179a70');path('M20-74H26Q104-62 120 24H60Q56-40 20-74Z','#0d6a4e');curve(-92,4,-78,-44,-30,-56,'#9ff2cf',9);box(-126,18,252,13,D2,6);box(-28,-92,56,22,D1,6);oval(0,34,34,16,sang?'#fff8d0':'#6a6048');done();done()}
// bàn gỗ gụ nhìn ngang, mặt bàn ở y
function banGo(x0,x1,y,o={}){const {c='#9c3f33',h=400}=o,d=dark(c,.3);box(x0,y+10,x1-x0,h,d);for(let i=0;i*260<x1-x0;i++){box(x0+i*260+26,y+64,208,h,dark(c,.42),10);Q(()=>g.roundRect(x0+i*260+44,y+84,172,h,8));pen(d,6)}box(x0-20,y-14,x1-x0+40,42,dark(c,.12),12);box(x0-20,y-18,x1-x0+40,28,c,12);box(x0,y-15,x1-x0,7,lite(c,.35),4);box(x0-20,y+30,x1-x0+40,9,D1)}
// mặt bàn nhìn từ trên
function matBan(o={}){const {c='#8f3a30'}=o;stamp('matban'+c,0,0,W,H,()=>{box(0,0,W,H,c);for(let i=0;i<7;i++){box(0,i*160,W,157,i%2?dark(c,.07):lite(c,.04));for(let k=0;k<5;k++){const y=i*160+14+k*30,a=rand(i*5+k);Q(()=>{g.moveTo(0,y);for(let q=0;q<=12;q++)g.lineTo(q*160,y+9*sin(q*.8+a*9+i))});pen(dark(c,.14),3+3*a)}}dot(700,300,1300,rgrad(700,300,100,1300,'#ffcf8a55','#2a081c66'))})}
function tachCaPhe(x,y,s=1,o={}){at(x,y,o.rot||0,s);softShadow(10,14,130,120,.4);dot(0,0,120,'#fff6e2');dot(0,0,104,'#eedcb8');ring(0,0,112,SH,5);line(66,-66,112,-112,'#fff6e2',26);dot(0,0,78,'#ffffff');dot(0,0,66,'#4a2418');dot(-6,-6,56,'#6b3520');curve(-34,-10,-6,-40,24,-20,'#a8683c',7);done()}
// bút máy: ngòi ở gốc, thân chỉ lên theo góc rot
function butMay(x,y,s=1,rot=.6,o={}){const {c=SH}=o;at(x,y,rot,s);poly([[0,0],[-13,-54],[13,-54]],D2);line(0,-4,0,-40,D0,3);dot(0,-42,4,D0);path('M-13-52H13L20-92H-20Z','#22304a');box(-24,-330,48,240,c,[20,20,4,4]);box(8,-330,16,240,dark(c,.25),[0,20,4,0]);box(-17,-316,8,190,lite(c,.5),4);box(-25,-116,50,16,D2,3);box(14,-318,9,120,D3,4);done()}
function buiGiay(t,o={}){const {n=16,x=960,y=700,r=900,seed=3,c=[G2,G1,G3]}=o;if(t<0||t>4)return;for(let i=0;i<n;i++){const a=-PI*(.08+.84*rand(seed+i)),v=r*(.5+.7*rand(seed+i*3)),k=1-exp(-t*1.8),px=x+cos(a)*v*k+40*sin(t*2+i),py=y+sin(a)*v*k+150*t*t*.5+60*t;at(px,py,t*(2+3*rand(i))*(i%2?1:-1),1,abs(cos(t*4+i))*.8+.2);box(-34,-24,68,48,c[i%3],4);box(-22,-10,44,5,'#8a94a8',2);box(-22,4,30,5,'#8a94a8',2);done()}}

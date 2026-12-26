// ===== Đồ dùng cho phần đầu: cửa kín khí, bàn tay cận, hạt không khí, trạm vũ trụ, bảng ghi =====
// Cửa két tròn mở quanh bản lề trái. th = góc mở (rad). Trả về vị trí tay nắm.
const LOP=[['#fff1d6','#e8c79a'],['#3fd0b0','#1d8f86'],['#8a7a9a','#5d4d70'],['#ffb25e','#d9803a'],['#fff1d6','#d8b58a'],['#cf4a2c','#8f2a22'],['#6fe0ff','#2f9ccc'],['#8a7a9a','#4b3a5c']];
function cuaKet(hx,cy,R,th,D=300){const c=cos(th),q=sin(th),k=1+.1*q,r=R*k,rx=max(6,r*c),x0=hx+rx,dz=D*q;
  // thân trụ: từ sau ra trước, mỗi lớp một dải
  const n=LOP.length;for(let i=n-1;i>=0;i--){const x1=x0+dz*(i+1)/n;g.beginPath();g.ellipse(x1,cy,rx,r*(1-.012*i),0,-PI/2,PI/2);g.lineTo(x0,cy+r);g.lineTo(x0,cy-r);g.closePath();fill(vgrad(cy-r,cy+r,LOP[i][0],LOP[i][0],LOP[i][1]));if(q>.3){g.save();fade(.5);g.beginPath();g.ellipse(x1-3,cy,rx,r*(1-.012*i),0,-PI/2,PI/2);pen('#ffffff',4);g.restore()}}
  oval(x0,cy,rx,r,SH.brick);oval(x0,cy,rx*.96,r*.96,SH.red);oval(x0,cy,rx*.8,r*.8,SH.brick);oval(x0-rx*.02,cy-r*.01,rx*.77,r*.77,'#dd5c38');
  for(let i=0;i<14;i++){const a=i/14*TAU;oval(x0+cos(a)*rx*.88,cy+sin(a)*r*.88,14*max(.3,c),14,SH.kem)}
  g.save();g.translate(x0,cy);g.scale(max(.05,c),1);g.rotate(o_quay(th));for(let i=0;i<3;i++){at(0,0,i*PI/3);box(-r*.42,-15,r*.84,30,SH.kemD,14);box(-r*.42,-17,r*.84,20,SH.kem,10);done()}ring(0,0,r*.4,SH.kemD,34);ring(0,-3,r*.4,SH.kem,22);dot(0,0,r*.1,SH.mint);g.restore();
  return[x0+rx*.4*1,cy+20]}
const o_quay=th=>-1.6+th*1.2;
function vachNha(x1,cy,hx,R){                 // tường mô-đun màu kem có lỗ cửa tròn, bên trong ấm sáng
  box(-600,-300,x1+600,1700,SH.kemD);box(-600,-300,x1+560,1700,'#f7e2bd');for(let i=0;i<9;i++)box(-600,-160+i*170,x1+560,6,'#e3c294');for(let i=0;i<8;i++)for(let j=0;j<9;j++)dot(x1-90-i*190,-130+j*170,9,'#d9b482');
  box(x1-40,-300,40,1700,'#d9ab78');const X=hx+R;dot(X,cy,R+66,SH.mintD);dot(X-5,cy-6,R+58,SH.mint);dot(X,cy,R+24,'#176b68');clip(()=>g.arc(X,cy,R+8,0,TAU),()=>{box(X-R-20,cy-R-20,2*R+40,2*R+40,vgrad(cy-R,cy+R,'#5a2a4a','#a84a3a','#f0a050'));glow(X,cy+80,R*1.1,'#ffd98a',.9);box(X-R,cy+R*.62,2*R,R,'#7a3040');for(let i=0;i<4;i++)ring(X,cy,R*(.88-i*.17),alpha('#ffd98a',.3),10);box(X-60,cy+20,120,R*.62,'#4a1d3a',14);dot(X+34,cy+140,8,SH.vang)})}
// bàn tay đeo găng, cận cảnh: các ngón cong quanh điểm nắm (0,0)
function tayTo(x,y,s,r=0,o={}){const {c=SH.kem,d=SH.kemD,ao=SH.mint,aoD=SH.mintD,co=0,cai=1}=o;at(x,y,r,s);line(60,-60,520,-420,aoD,270);line(46,-76,506,-436,ao,220);line(70,-120,178,-6+0,d,0.1);at(132,-116,-.68);box(-26,-150,74,300,d,26);box(-26,-150,40,300,c,20);done();
  for(let i=3;i>=0;i--){const X=-86+i*46,Y=34-i*30;line(X+70,Y-80,X-14,Y+6+co*16,d,60);line(X+70,Y-86,X-14,Y,c,50)}blob(62,-54,112,c,{amp:.03,t:0});blob(84,-30,84,alpha(d,.7),{amp:.03,t:0});if(cai){line(10,-128,-92,-68,d,64);line(8,-134,-92,-76,c,54);curve(-100,-92,-86,-100,-72,-94,d,5)}done()}
// hạt không khí có mặt
function khiHat(x,y,r,o={}){const {c=SH.mint,mat=1,look=[0,0],mood=0,smile=.6,t=T,seed=0,open=0,shut}=o;dot(x+r*.08,y+r*.1,r,dark(c,.3));dot(x,y,r,c);dot(x-r*.2,y-r*.24,r*.62,lite(c,.24));if(mat){eyes(x,y-r*.06,r*.22,{gap:3,look,mood,shut:shut??blink(t,seed),bc:'#17434a'});mouth(x,y+r*.34,r*.5,{smile,open,c:'#17434a'})}}
function binh(x,y,w,h,n,o={}){                 // chuông kính chứa n hạt
  const {t=T,ve}=o;softShadow(x,y+14,w*.72,30,.45);const p=()=>{g.moveTo(x-w/2,y);g.lineTo(x-w/2,y-h+w/2);g.arc(x,y-h+w/2,w/2,PI,TAU);g.lineTo(x+w/2,y);g.closePath()};g.beginPath();p();fill('#ffffff2a');clip(p,()=>{poly([[x-w*.42,y],[x-w*.42,y-h],[x-w*.26,y-h],[x-w*.26,y]],'#ffffff30');ve&&ve()});g.beginPath();p();pen('#eafffa',9);g.beginPath();g.arc(x,y-h+w/2,w*.42,PI*1.08,PI*1.36);pen('#ffffff',15);dot(x,y-h-16,24,SH.kem);box(x-w*.6,y-8,w*1.2,38,SH.brick,12);box(x-w*.6,y-12,w*1.2,24,SH.red,10)}
// trạm vũ trụ
function tramVT(x,y,s=1,r=0){at(x,y,r,s);for(const d of[-1,1])for(const e of[0,1]){const X=d*(330+e*150);for(const v of[-1,1]){box(X-56,v>0?26:-306,112,280,'#8a4a1f',5);box(X-52,v>0?30:-302,104,272,'#f0a23a',4);for(let i=0;i<7;i++)box(X-52,(v>0?30:-302)+i*39,104,4,'#b5652a');box(X-3,v>0?26:-306,6,280,'#fff0c0')}}
  box(-560,-14,1120,28,'#8a8fb8',6);box(-560,-14,1120,11,'#eef0ff',5);for(let i=0;i<22;i++)line(-550+i*50,-12,-525+i*50,12,'#6a6f9c',4);
  for(const d of[-1,1])box(d*200-34,30,68,190,'#dfe3f7',5),box(d*200-34,30,20,190,'#ffffff',4);
  box(-150,-64,300,128,'#a9b0d6',40);box(-150,-68,300,96,'#f4f6ff',38);box(-60,-190,120,380,'#a9b0d6',34);box(-60,-190,82,380,'#f4f6ff',30);box(-170,60,340,84,'#a9b0d6',32);box(-170,58,340,58,'#f4f6ff',28);for(let i=0;i<4;i++)box(-128+i*74,-46,38,14,'#6fa8ff',5);dot(0,-128,17,'#2a3a7a');box(-60,-86,120,12,SH.red);
  path('M-36 188L-54 224H54L36 188Z','#8a8fb8');path('M-54 224L-32 252H32L54 224Z','#6fe0ff');done()}
// bảng kẹp giấy nhìn từ trên
function bangGhi(x,y,s,r,ve){at(x,y,r,s);box(-336,-426,692,886,'#1b0b3a44',30);box(-350,-440,700,880,'#1d8f86',30);box(-350,-440,700,868,SH.mint,30);box(-306,-380,612,776,'#d9c3a0',8);box(-306,-386,612,776,'#fffaf0',8);ve&&ve();box(-120,-476,240,86,'#8a7a9a',20);box(-120,-480,240,66,'#cfc3dc',20);dot(0,-452,15,'#6a5878');done()}

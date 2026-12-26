// ===== VẬT RIÊNG: Mina, Theo, ổ khóa số, xe đạp, phố neon, cỗ máy vàng, qubit, sóng =====
const HG='#ff3d8b',LM='#2fc8ff',VG='#ffc928',TM='#8d5cff',DEM='#12123f',DEM2='#1d1a5c',NGOC='#18b5a4',KEMM='#fff1d6',CAF='#4a2230';
// màu mang nghĩa suốt phim: hồng = 0 / đỉnh sóng, lam = 1 / sóng ngược, vàng = cộng nhau, đáp án đúng
function bat(x,y,r,c,ang=0,o={}){                              // bàn tay: 'nam' nắm, 'chi' chỉ trỏ, 'xoe' xòe
  const {k='nam',lat=1}=o,d=dark(c,.16);at(x,y,ang,r/28,r/28*lat);
  if(k==='chi'){box(4,-13,62,20,c,10);dot(0,2,28,c);for(let i=0;i<3;i++)oval(17,-2+i*12,13,7,d)}
  else if(k==='xoe'){for(let i=0;i<4;i++){at(8,-20+i*13,-.5+i*.32);box(0,-8,46-abs(i-1.4)*5,16,c,8);done()}at(-6,-22,-1.35);box(0,-8,36,16,c,8);done();dot(0,2,28,c);curve(-8,8,4,16,14,6,d,4)}
  else{dot(0,0,28,c);for(let i=0;i<3;i++)curve(12,-13+i*12,24,-11+i*12,24,-3+i*12,d,5);oval(-2,-21,16,10,lite(c,.14),.3)}done()}
const canhTay=(x,y,u,v,b,c,w=54,L=140)=>{const q=limb(x,y,u,v,L,L,b,c,w);return q};
// MINA nửa người. Gốc (0,0) ở giữa hai vai; đỉnh mũ -345, gấu áo +340. chan:[[x,y],[x,y]] vẽ thêm chân.
function mina(x,y,s=1,o={}){const {look=[0,0],mood=0,smile=.4,open=0,nga=0,dau=0,shut,mu=1,lh=[-150,190],rh=[150,190],hl='nam',hr='nam',al=0,ar=0,bl=1,br=-1,seed=1,uot=1,chan,truoc=0,c=VG,may=0}=o,D='#e08e12',DA='#ffc49b',TOC='#2a2560',bb=3*sin(T*2.2+seed);
  at(x,y,nga,s);
  if(chan)for(const i of[0,1]){const[a,b]=chan[i];limb(i?46:-46,300,a,b-40,110,112,i?-1:1,'#2c2a72',50);path(`M${a-32} ${b-78}h62v44q34 4 42 34h-104z`,i?'#f0476f':'#d8325f');box(a-36,b-84,70,18,'#ff7d9c',8);box(a-36,b-8,112,12,'#7a1640',5)}
  const tay=()=>{for(const i of[0,1]){const h=i?rh:lh,q=canhTay(i?128:-128,36,h[0],h[1],i?br:bl,i?D:c,58);at(q[0],q[1],i?ar:al);done();const a=atan2(h[1]-36,h[0]-(i?128:-128));at(q[0],q[1],a);box(-34,-32,26,64,lite(c,.35),9);done();bat(q[0]+cos(a)*12,q[1]+sin(a)*12,30,DA,i?ar:al,{k:i?hr:hl,lat:i?1:-1})}};
  if(!truoc)tay();
  path('M-150 40C-150-14-90-34 0-34C90-34 150-14 150 40L186 340Q0 372-186 340Z',c);path('M44-32C104-26 150-8 150 40L186 340Q130 352 78 354C106 220 100 80 44-32Z',D);
  line(0,40,0,352,'#c97a0c',6);for(let i=0;i<4;i++)dot(-16,92+i*66,9,KEMM);path('M-128 210h76v14h-76z','#e08e12');path('M62 210h76v14h-76z','#b96c08');
  if(uot)for(let i=0;i<7;i++){const k=frac(T*.35+rand(i+seed)),xx=(rand(i*3+seed)-.5)*250;g.save();fade(.7*sin(k*PI));oval(xx,30+k*290,4,11,'#fff6cf');g.restore()}
  at(0,-30+bb*.4,dau);
  if(mu){path('M-158-108C-172-262-92-330 6-328C108-326 172-256 158-108C152-22 86 22 0 22C-86 22-152-22-158-108Z',D);path('M-158-108C-172-262-92-330 6-328C54-327 94-312 122-284C70-300-40-300-92-226C-130-168-128-60-94-8C-132-24-154-62-158-108Z',c);path('M-60-322C-40-352 30-354 48-324C20-334-30-334-60-322Z',lite(c,.3))}
  else path('M-140-130C-150-270-70-306 4-304C92-302 150-250 140-120C138-50 120-10 96 14H-100C-124-14-138-60-140-130Z',TOC);
  path('M-124-126C-130-236-66-284 4-282C76-280 132-232 124-122C122-60 108-26 88-8H-90C-110-30-122-70-124-126Z',TOC);
  dot(-104,-112,21,DA);dot(104,-112,21,dark(DA,.1));path('M-104-150C-104-226 104-226 104-150C108-52 62-2 0-2C-62-2-108-52-104-150Z',DA);path('M40-204C88-196 104-176 104-150C108-52 62-2 0-2C-6-2-12-2-18-3C66-16 84-110 40-204Z',dark(DA,.09));
  path('M-116-132C-124-220-70-262 6-262C78-262 124-214 116-128C96-150 84-176 78-200C40-170-30-168-72-190C-80-166-96-146-116-132Z',TOC);curve(-66,-232,-10,-252,52,-232,'#4a44a0',9);
  if(uot){curve(-70,-196,-84,-160,-78,-134,TOC,12);curve(20,-184,30,-160,22,-142,TOC,10)}
  oval(-68,-62,20,12,'#ff6f7d66');oval(68,-62,20,12,'#ff6f7d66');eyes(0+look[0]*5,-106,19,{gap:4.7,look,mood,seed,shut,bc:TOC,brow:mood===0?1:undefined});
  curve(-6+look[0]*8,-80,2+look[0]*8,-72,9+look[0]*8,-79,dark(DA,.22),5);mouth(look[0]*8,-46,open>.05?46:40,{smile,open,c:'#5a1838'});
  if(mu)for(const d of[-1,1])curve(d*60,12,d*52,52,d*40,78+6*sin(T*3+d),KEMM,7);done();if(truoc)tay();done()}
// THEO nửa người, cùng tỉ lệ với Mina
function theo(x,y,s=1,o={}){const {look=[0,0],mood=0,smile=.6,open=0,nga=0,dau=0,shut,lh=[-150,190],rh=[150,190],hl='nam',hr='nam',al=0,ar=0,bl=1,br=-1,seed=2,truoc=0,loa=0,suong=0,chan}=o,A=NGOC,D='#0e8380',DA='#9a5f48',TOC='#2b1740',bb=3*sin(T*2+seed);at(x,y,nga,s);
  if(chan)for(const i of[0,1]){const[a,b]=chan[i];limb(i?46:-46,300,a,b-22,110,112,i?-1:1,'#3b2a7a',52);path(`M${a-32} ${b-40}h60q42 4 48 40h-108z`,'#ff8a3c');box(a-34,b-8,112,12,KEMM,5)}
  const tay=()=>{for(const i of[0,1]){const h=i?rh:lh,q=canhTay(i?130:-130,40,h[0],h[1],i?br:bl,i?D:A,60),a=atan2(h[1]-40,h[0]-(i?130:-130));at(q[0],q[1],a);box(-34,-32,24,64,'#ff9a3c',9);done();bat(q[0]+cos(a)*12,q[1]+sin(a)*12,31,DA,i?ar:al,{k:i?hr:hl,lat:i?1:-1})}};
  if(!truoc)tay();
  path('M-156 44C-154-12-92-34 0-34C92-34 154-12 156 44L182 340Q0 370-182 340Z',A);path('M44-32C108-26 154-8 156 44L182 340Q128 352 78 354C108 220 102 80 44-32Z',D);clip(()=>g.rect(-150,100,300,210),()=>{for(let i=0;i<3;i++)for(let j=0;j<8;j++)path(`M${-190+j*52} ${150+i*62}l26-24l26 24v16l-26-24l-26 24z`,i%2?'#ffd98a':'#ff9a3c')});
  path('M-112-36C-60 14 60 14 112-36L120 8C60 62-60 62-120 8Z','#ff7a3c');path('M20 20C50 16 90 0 112-36L120 8C92 34 60 46 26 50Z','#d9542a');path('M-74 20L-30 34L-44 176L-92 164Z','#ff7a3c');for(let i=0;i<4;i++)line(-88+i*12,168+i*2,-92+i*12,190+i*2,'#d9542a',6);
  at(0,-34+bb*.4,dau);
  for(let i=0;i<13;i++){const a=PI+.02+i/12*PI*1.0,r=122;dot(cos(a)*r*1.02,-150+sin(a)*r*.98,48,i%2?TOC:'#3a2256')}dot(0,-210,100,TOC);dot(-112,-118,38,TOC);dot(112,-118,38,TOC);
  dot(-110,-108,21,DA);dot(110,-108,21,dark(DA,.12));path('M-108-150C-108-222 108-222 108-150C112-50 64 2 0 2C-64 2-112-50-108-150Z',DA);path('M42-202C92-194 108-174 108-150C112-50 64 2 0 2C-6 2-12 2-18 1C68-12 88-110 42-202Z',dark(DA,.12));
  for(let i=0;i<7;i++)dot(-88+i*29,-204+12*sin(i*2.1),32,i%2?TOC:'#3a2256');for(let i=0;i<4;i++)ring(-58+i*36,-250+9*sin(i*2),14,'#5b3a86',5,PI,TAU);
  oval(-70,-54,18,10,'#ff5a5a44');oval(70,-54,18,10,'#ff5a5a44');eyes(look[0]*4,-108,19,{gap:4.9,look,mood,seed,shut,bc:TOC,brow:mood===0?1:undefined});
  for(const d of[-1,1]){const cx=d*47+look[0]*4;g.save();fade(.16+.6*suong);dot(cx,-106,37,'#d8f6ff');g.restore();ring(cx,-106,38,'#ffd23c',8);curve(cx-22,-122,cx-12,-134,cx+2,-134,'#ffffffcc',5)}line(-10,-108,10,-108,'#ffd23c',8);
  curve(-9+look[0]*8,-72,2+look[0]*8,-62,12+look[0]*8,-72,dark(DA,.3),6);mouth(look[0]*8,-36,open>.05?48:42,{smile,open,c:'#3d0f2c'});done();if(truoc)tay();done()}
// Mina đứng nhỏ cho đám đông. Vẽ sẵn 3 tư thế rồi đóng dấu, nhẹ cho cả nghìn người.
const _md=(k)=>()=>{at(100,0,0,.405);mina(0,362,1,{uot:0,chan:[[-60,560],[60,560]],lh:k===1?[-70,130]:[-60,150],rh:k===1?[74,176]:[60,150],truoc:1,look:k===2?[0,-1]:[0,.7],smile:k===2?.8:.2,open:0,shut:0,seed:0});box(-64,472,128,70,'#33306f',16);box(-52,480,104,54,'#7f86e0',10);for(let i=0;i<4;i++)box(-46+i*24,486,20,42,KEMM,4);done()};
function minaNho(x,y,h=100,k=0,lat=1){const w=h*200/420;at(x,y,0,lat,1);g.drawImage(layer('mnho'+k,200,400,_md(k)),-w/2*1.05,-h,w*1.05,h*1.0);done()}
// ---------- ổ khóa số ----------
// vòng số to: 4 trống xoay. so[i] là số thực, phần lẻ = đang quay. cx,cy tâm; w,h một vòng
function vongSo(cx,cy,w,h,so,o={}){const {gap=w*.12,co=h*.62,nen='#e9ecff',chu='#221c63',vien='#2c2a72',n=so.length,qa=false,sai=0}=o,tw=n*w+(n-1)*gap;for(let i=0;i<n;i++){const x=cx-tw/2+i*(w+gap);box(x-w*.05,cy-h/2-h*.02,w*1.1,h*1.04,vien,w*.12);
  clip(()=>g.roundRect(x,cy-h/2,w,h,w*.09),()=>{box(x,cy-h/2,w,h,nen);const v=so[i],b=floor(v);for(let j=-1;j<=2;j++){const dd=j-(v-b),a=dd*1.0;if(abs(a)>1.5)continue;const yy=cy+sin(a)*h*.72,sy=max(.02,cos(a));at(x+w/2,yy,0,1,sy);text(0,co*.03,String(((b+j)%10+10)%10),co,{c:mix(chu,'#d81e5b',sai),w:900,qa});done();for(let q=0;q<2;q++){const a2=a+.5;if(!q&&abs(a2)<1.4)box(x,cy+sin(a2)*h*.72-h*.008,w,h*.016,'#a9b0ea')}}
    box(x,cy-h/2,w,h,vgrad(cy-h/2,cy+h/2,'#15103fee','#15103f33','#ffffff00','#ffffff00','#15103f44','#15103fee'));box(x,cy-h/2,w*.09,h,'#ffffff55');box(x+w*.9,cy-h/2,w*.1,h,'#15103f30')})}}
// khóa dây: thân ngang + 4 vòng số. (0,0) giữa thân. s=1 thân dài 560
function khoa(x,y,s,o={}){const {so=[4,0,7,1],rot=0,mo=0,c=HG,sai=0,nut=1}=o;at(x,y,rot,s);const D=dark(c,.3);
  box(-300,-78,600,166,'#0d082e55',40);box(-300,-84,600,168,D,40);box(-300,-84,600,120,c,40);box(-284,-74,568,20,lite(c,.45),10);
  box(-250,-62,500,128,'#241d63',20);vongSo(0,2,100,112,so,{gap:18,co:84,sai});for(const d of[-1,1]){dot(d*274,0,13,D);line(d*274-6,-6,d*274+6,6,lite(c,.4),5)}
  if(nut){at(300+mo*70,0);box(-6,-34,60,68,'#8f97e8',12);box(-6,-34,60,24,'#c8cdff',12);done();box(-352,-34,60,68,'#5f66c4',12);box(-352,-34,60,24,'#8f97e8',12)}done()}
// dây khóa bọc nhựa: chuỗi điểm
function dayKhoa(pts,w=26,c=HG){smoothPts(pts,false);pen('#0d082e66',w+10);smoothPts(pts,false);pen(dark(c,.35),w);g.save();g.translate(-w*.1,-w*.14);smoothPts(pts,false);pen(c,w*.62);smoothPts(pts,false);pen(lite(c,.45),w*.16);g.restore()}
// ---------- xe đạp nhìn ngang, bánh r=118, tâm bánh (±190,0) ----------
function xeDap(x,y,s,o={}){const {c='#2fd6c4',lan=0,rot=0}=o,D=dark(c,.3);at(x,y,rot,s);for(const d of[-1,1]){const X=d*190;ring(X,0,112,'#15123f',20);ring(X,0,100,'#e9ecff',6);for(let i=0;i<9;i++){const a=lan+i*TAU/9;line(X,0,X+cos(a)*98,sin(a)*98,'#aab0ea',3)}dot(X,0,13,'#8f97e8')}
  ring(-20,0,36,'#ffd23c',9);line(-20,0,-190,0,'#d59a1c',5);line(-20,0,12+0,34,'#ffd23c',9);box(0,30,34,10,'#15123f',4);
  const f=[[-190,0],[-62,-128],[-20,0],[-190,0]];poly(f,D,17,false);poly([[-62,-128],[132,-140],[-20,0]],c,20,false);line(-74,-158,-20,0,c,20);curve(128,-176,140,-60,190,0,c,17);line(-66,-128,128,-140,lite(c,.4),5);
  path('M-122-172Q-82-186-34-172Q-48-150-78-152Q-104-152-122-172Z','#8a4a2c');line(-74,-156,-72,-140,'#8f97e8',10);line(130,-172,124,-216,'#8f97e8',11);curve(124,-216,150,-238,184,-216,'#8f97e8',11);line(160,-226,188,-212,'#8a4a2c',16);box(128,-206,96,66,'#e8a45a',10);for(let i=0;i<4;i++)line(142+i*22,-204,144+i*20,-142,'#b9702c',5);line(130,-176,222,-176,'#b9702c',5);
  g.save();fade(.9);dot(-286,-52,12,HG);g.restore();curve(-310,-10,-296,-110,-190,-126,c,10);curve(70,-10,84,-110,190,-126,c,10);done()}
// ---------- mưa, phố ----------
function mua(o={}){const {n=90,a=.5,c='#bfe4ff',len=74,sp=1.9,seed=3,ng=.12,w=4}=o;g.save();g.lineCap='round';for(let i=0;i<n;i++){const z=.4+.6*rand(seed+i*3),y=frac(rand(seed+i)+T*sp*z)*(H+300)-150,x=rand(seed+i*7)*(W+300)-150-y*ng;g.globalAlpha=a*z;line(x,y,x-len*z*ng,y+len*z,c,w*z)}g.restore()}
function giotVo(x0,x1,y0,y1,o={}){const {n=20,c='#bfe4ff',seed=5,s=1,a=.8}=o;for(let i=0;i<n;i++){const u=T*1.5+rand(seed+i),k=frac(u),m=floor(u),x=lerp(x0,x1,rand(seed+i*5+max(0,m)*3)),y=lerp(y0,y1,rand(seed+i*9+max(0,m)*7)),q=(.5+.8*(y-y0)/max(1,y1-y0))*s;g.save();fade(a*(1-k));g.beginPath();g.ellipse(x,y,44*k*q,12*k*q,0,0,TAU);pen(c,3.5*q);if(k<.35)for(const d of[-1,1])line(x+d*10*q,y-26*k*q,x+d*16*q,y-60*k*q,c,3*q);g.restore()}}
function neon(d,c,w=8,on=1){path(d,dark(c,.55),w+3);if(on>0){g.save();fade(on);g.shadowColor=c;g.shadowBlur=26;path(d,c,w);g.shadowBlur=0;path(d,lite(c,.75),w*.35);g.restore()}}
function nhaPho(x,y,w,h,c,o={}){const {seed=1,cua=1,lit=.6,cot=max(2,round(w/90)),hang=max(1,floor((h-50)/112)),ma=0,sang,mai=1}=o,D=dark(c,.32),cw=(w*.86)/cot;box(x,y-h,w,h,c,6);box(x+w*.86,y-h,w*.14,h,D);if(mai){box(x-14,y-h-20,w+28,28,lite(c,.14),6);if(rand(seed)<.5){box(x+w*.2,y-h-84,60,66,D,6);poly([[x+w*.2-8,y-h-84],[x+w*.2+30,y-h-112],[x+w*.2+68,y-h-84]],c)}else{line(x+w*.6,y-h-20,x+w*.6,y-h-120,D,7);line(x+w*.6-26,y-h-92,x+w*.6+26,y-h-104,D,5)}}
  for(let r=0;r<hang;r++)for(let q=0;q<cot;q++){const X=x+12+q*cw,Y=y-h+34+r*112,k=rand(seed*7+r*13+q*5),on=sang?sang(r,q,k):k<lit?1:0,cc=k<.3?'#ffd978':k<.45?'#ff9ec2':'#ffe9b0';box(X,Y,cw-16,78,D,6);if(on>0){g.save();fade(on);box(X+4,Y+4,cw-24,70,cc,4);if(!ma){box(X+4,Y+4,(cw-24)*.5,70,lite(cc,.35),4);if(k>.36&&k<.45)path(`M${X+cw*.3} ${Y+74}v-24q0-14 12-14t12 14v24z`,'#40226e')}g.restore()}line(X+cw/2-8,Y+4,X+cw/2-8,Y+74,D,4);box(X-4,Y+76,cw-8,9,lite(c,.18),3);if(ma)ma(X+cw/2-8,Y+40,cw,r,q,k,on)}}
function vetUot(y,o={}){const {c=[HG,LM,'#ffd978',TM],n=26,seed=2,h=H-y,a=.4}=o;for(let i=0;i<n;i++){const x=rand(seed+i)*W,w=20+70*rand(seed+i*3),hh=h*(.3+.7*rand(seed+i*5)),yy=y+(h-hh)*rand(seed+i*8);g.save();fade(a*(.5+.5*sin(T*2+i)));box(x+6*sin(T*3+i),yy,w,hh,vgrad(yy,yy+hh,alpha(c[i%c.length],0),c[i%c.length],alpha(c[i%c.length],0)),10);g.restore()}}
// ---------- cỗ máy vàng (đèn chùm lượng tử). (0,0) đỉnh, cao khoảng 900 ----------
const VANGM=['#ffe08a','#f5b32e','#b8701c','#7a4214'];
function dia(y,r,h=26,k=.2){oval(0,y+h,r,r*k,VANGM[3]);box(-r,y,2*r,h,hgrad(-r,r,VANGM[2],VANGM[0],VANGM[1],VANGM[2],VANGM[3]));oval(0,y,r,r*k,VANGM[1]);oval(-r*.1,y-2,r*.86,r*k*.74,VANGM[0]);for(let i=0;i<14;i++){const a=i/14*TAU;oval(cos(a)*r*.9,y+sin(a)*r*k*.86,r*.022+2,r*.012+2,VANGM[3])}}
function may(x,y,s,o={}){const {rot=0,chay=1,lanh=0,ket=1}=o;at(x,y,rot,s);const tg=[[0,330],[190,290],[360,240],[510,190],[640,140]];for(let i=tg.length-1;i>=0;i--){const[yy,r]=tg[i],nx=tg[i+1];if(nx){const[y2,r2]=nx;for(const a of[-.82,-.3,.3,.82]){box(a*r2-9,yy+20,18,y2-yy,hgrad(a*r2-9,a*r2+9,'#fff2c0',VANGM[1],VANGM[3]))}
    for(let j=0;j<9;j++){const xx=(j-4)*r2*.17,b=10*sin(j*2+i);g.beginPath();g.moveTo(xx,yy+24);const n=5;for(let q=1;q<=n;q++){const yq=yy+24+(y2-yy-24)*q/n,xq=xx+(q%2?1:-1)*(12+b*.4)*(q<n?1:0);g.quadraticCurveTo(xx+(q%2?1:-1)*22,yq-(y2-yy)/n*.5,xq,yq)}pen(j%2?'#e88b5a':'#cfd6ff',5)}}
    dia(yy,r)}
  box(-70,664,140,150,hgrad(-70,70,VANGM[2],VANGM[0],VANGM[1],VANGM[3]),12);box(-54,690,108,96,'#1d1a5c',10);box(-38,706,76,64,'#2fc8ff',8);for(let i=0;i<9;i++)dot(-22+(i%3)*22,722+floor(i/3)*17,5+(chay?2*sin(T*7+i*2):0),i%2?HG:VG);
  if(chay)for(let i=0;i<8;i++){const a=i/8*TAU+.3;g.save();fade(.35+.65*(sin(T*8+i*1.9)>0));dot(cos(a)*300,30+sin(a)*20+14,9,i%2?HG:'#6ff2ff');g.restore()}
  if(lanh>0){g.save();fade(lanh);for(let i=0;i<tg.length;i++){const[yy,r]=tg[i];for(let j=0;j<12;j++){const xx=-r+j*r*2/11,l=(14+38*rand(i*9+j))*lerp(.3,1.4,i/4);poly([[xx-9,yy+24],[xx+9,yy+24],[xx,yy+24+l]],j%2?'#d8f6ff':'#9fe2ff')}}g.restore()}done()}
// ---------- qubit: quả cầu xoáy hai màu. m = 0 toàn hồng .. 1 toàn lam ; do = 0 đang trộn, 1 đã chốt ----------
function qubit(x,y,r,o={}){const {m=.5,chot=0,sp=1,mat=1,look=[0,0],mood=0,open=0,seed=0,smile=.5}=o,cc=mix(HG,LM,m);glow(x,y,r*1.7,chot?cc:TM,.5);clip(()=>g.arc(x,y,r,0,TAU),()=>{dot(x,y,r,mix(HG,LM,chot?m:0));if(chot<1){g.save();fade(1-chot);g.translate(x,y);g.rotate(T*sp+seed);for(let i=0;i<6;i++){g.save();g.rotate(i*PI/3);path(`M0 0C${r*.1} ${-r*.5} ${r*.7} ${-r*.5} ${r*1.1} ${-r*.1}L${r*.95} ${r*.55}C${r*.6} ${r*.05} ${r*.2} ${r*.1} 0 0Z`,i%2?LM:mix(HG,LM,.55));g.restore()}g.restore()}
    g.save();fade(.35);dot(x+r*.25,y+r*.32,r*1.0,rgrad(x-r*.25,y-r*.3,r*.55,r*1.35,'#0d082e00','#0d082e'));g.restore()});shine(x,y,r,.6);ring(x,y,r-3,'#ffffff55',6);if(mat){eyes(x,y-r*.04,r*.17,{gap:3.1,look,mood,seed,brow:mood===0?undefined:1});mouth(x,y+r*.34,r*.32,{smile,open})}}
// ---------- cốc cà phê nhìn ngang ----------
function coc(x,y,s,o={}){const {c=HG,khoi=1,rot=0,day=1}=o;at(x,y,rot,s);if(khoi)for(let i=0;i<3;i++){const p=[];for(let j=0;j<=6;j++)p.push([-34+i*34+14*sin(j*1.1-T*2.4+i*2),-116-j*22]);g.save();fade(.35);smoothPts(p,false);pen('#ffffff',12);g.restore()}oval(0,104,150,20,'#0d082e55');oval(0,92,140,20,KEMM);oval(0,88,104,12,'#e3c9a4');g.beginPath();g.ellipse(108,-20,46,42,0,-1.7,1.9);pen(dark(c,.2),20);path('M-104-92H104C104 10 74 88 40 92H-40C-74 88-104 10-104-92Z',c);path('M40-92H104C104 10 74 88 40 92H4C40 60 52-20 40-92Z',dark(c,.22));path('M-88-70C-84-20-72 24-58 50',lite(c,.5),9);oval(0,-92,104,22,lite(c,.3));oval(0,-90,90,17,CAF);oval(-20,-94,46,7,'#8a4a34');done()}
// ---------- trường giao thoa nhìn từ trên: tô phẳng theo bậc, tính ở lưới nhỏ rồi phóng ----------
let _gt=null;
function giaoThoa(ng,o={}){          // ng=[{x,y,a,t0}] nguồn (tọa độ khung), t0 = lúc bắt đầu gõ ; mau = 6 bậc từ đáy tới đỉnh
  const {lam=150,v=260,mau=['#0b5f86','#0f7f9e','#14a0ae','#22b8b8','#5fd8c4','#d6fff0'],t=T,ch=4,suy=.0009}=o,w=W/ch,h=H/ch;if(!_gt){_gt=document.createElement('canvas');_gt.width=w;_gt.height=h;_gt.x=_gt.getContext('2d');_gt.d=_gt.x.createImageData(w,h)}
  const D=_gt.d.data,C=mau.map(c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16))),nb=C.length-1,k=TAU/lam;let p=0;for(let j=0;j<h;j++){const Y=j*ch;for(let i=0;i<w;i++){const X=i*ch;let u=0;for(let q=0;q<ng.length;q++){const s=ng[q],dx=X-s.x,dy=Y-s.y,r=sqrt(dx*dx+dy*dy),f=(t-s.t0)*v-r;if(f>0)u+=s.a*sin(-k*f+(s.ph||0))*min(1,f/lam)/(1+r*suy)}
    let z=(clamp(.5+u*.25))*nb,b=floor(z),e=smooth((z-b-.5)/.18+.5);if(b>=nb){b=nb-1;e=1}const A=C[b],B=C[b+1];D[p]=A[0]+(B[0]-A[0])*e;D[p+1]=A[1]+(B[1]-A[1])*e;D[p+2]=A[2]+(B[2]-A[2])*e;D[p+3]=255;p+=4}}
  _gt.x.putImageData(_gt.d,0,0);g.save();g.imageSmoothingQuality='high';g.drawImage(_gt,0,0,W,H);g.restore()}
// đường sóng ngang có tô bụng
function dai(f,y,c,o={}){const {x0=-60,x1=W+60,n=80,day=H+300,vien=0,wv=8}=o;g.beginPath();g.moveTo(x0,day);for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n);g.lineTo(x,y+f(x))}g.lineTo(x1,day);g.closePath();fill(c);if(vien){g.beginPath();for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n);i?g.lineTo(x,y+f(x)):g.moveTo(x,y+f(x))}pen(vien,wv)}}
const ma4=i=>String(floor(rand(i*3.7+1)*10000)).padStart(4,'0');

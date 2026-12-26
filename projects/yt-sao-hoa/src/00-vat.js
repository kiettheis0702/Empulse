// ===== VẬT CHỦ ĐẠO: màu, nền Sao Hỏa, anh môi giới, bạn (khách xem nhà), chìa khóa, mái vòm =====
const SH={ink:'#2a0f33',deep:'#5a1630',brick:'#a8321f',red:'#cf4a2c',cam:'#f0793a',sand:'#ffb25e',kem:'#fff1d6',kemD:'#e8c79a',mint:'#3fd0b0',mintD:'#1d8f86',mintL:'#b4f5e0',vang:'#ffd34d'};
// bảng màu nền: trời 3 nấc, núi xa, đụn giữa, đất gần, tối, đá
const NEN={
 ngay:{t:['#f0935a','#f9bd76','#ffe3ab'],xa:'#e98b57',xa2:'#db7046',giua:'#cf5a38',gan:'#b6412c',toi:'#7c2331',vet:'#e5744a',sang:'#ffe9bd'},
 hong:{t:['#c9506a','#ee8268','#ffc58a'],xa:'#cf5f66',xa2:'#b84a5c',giua:'#a83a50',gan:'#8a2a48',toi:'#561a3e',vet:'#c9525e',sang:'#ffd9a8'},
 dem:{t:['#0d1140','#251a5c','#5b2f74'],xa:'#4a2c6e',xa2:'#3c2262',giua:'#331b55',gan:'#271347',toi:'#170a30',vet:'#4c2d70',sang:'#9fb7ff'},
 xanh:{t:['#4a3f5e','#8a7a86','#cdb8a4'],xa:'#6d5a72',xa2:'#594a68',giua:'#463a5c',gan:'#34294c',toi:'#201735',vet:'#6a5a7c',sang:'#a8dcff'},
 bao:{t:['#8a3f2a','#b85c34','#d98948'],xa:'#a4502f',xa2:'#94432b',giua:'#843827',gan:'#6e2a24',toi:'#42151f',vet:'#a34a30',sang:'#ffc27a'}};
const tronMau=(a,b,k)=>{const o={};for(const q in a)o[q]=Array.isArray(a[q])?a[q].map((c,i)=>mix(c,b[q][i],k)):mix(a[q],b[q],k);return o};
// núi bàn có vỉa đá
function nuiBan(x,y,w,h,c,seed=1,o={}){const d=dark(c,.2),l=lite(c,.16),n=o.n||4,e=i=>w*(.5-.055*i-.02*rand(seed+i*3)),yy=i=>y-h*i/n;
  const L=[],R=[];for(let i=0;i<=n;i++){L.push([x-e(i)-(i<n?6:0),yy(i)]);if(i<n)L.push([x-e(i+1)-14,yy(i+.55)]);R.unshift([x+e(i)+(i<n?6:0),yy(i)]);if(i<n)R.unshift([x+e(i+1)+14,yy(i+.55)])}
  const pts=[...L,...R];poly(pts,c);clip(()=>poly2(pts),()=>{poly([[x+w*.12,y],[x+w*.06,y-h*1.1],[x+w,y-h*1.1],[x+w,y]],d);for(let i=1;i<=n;i++){box(x-w,yy(i)+h*.06,w*2,h*.05,alpha(d,.55));box(x-w,yy(i),w*1.1,h*.035,l)}for(let i=0;i<5;i++){const q=x-w*.4+w*.8*rand(seed+i*7);poly([[q,y-h],[q+w*.03,y-h*.4],[q-w*.01,y-h*.1],[q-w*.03,y-h*.5]],alpha(d,.35))}})}
function daCuoi(x,y,r,c,seed=1){const p=[[-1,0],[-.82,-.52],[-.3,-.86],[.34,-.78],[.86,-.36],[1,0]].map(([a,b],i)=>[x+a*r*(1+.16*(rand(seed+i)-.5)),y+b*r*(.9+.3*(rand(seed*3+i)-.5))]);poly(p,c);poly([p[2],p[3],p[4],p[5],[x+r*.1,y]],dark(c,.26));poly([p[1],p[2],[x-r*.1,y-r*.5],[x-r*.6,y-r*.28]],lite(c,.2))}
// nền ngoài trời. yc = đường chân trời, dx = trôi ngang
function sao(P,o={}){const {yc=700,dx=0,mat=[1450,250,62],nui=1,da=1,xaH=1,seed=3,soc=1,troi=1}=o;
  if(troi){bg(P.t[0]);box(-W,-H,W*3,H+yc+40,vgrad(-60,yc+20,P.t[0],P.t[1],P.t[2]));if(mat){glow(mat[0],mat[1],mat[2]*6.5,P.sang,.5);dot(mat[0],mat[1],mat[2]*1.7,alpha(P.sang,.45));dot(mat[0],mat[1],mat[2],'#fffdf0')}
    for(let i=0;i<4;i++){const y=yc-430+i*92,x=frac(rand(seed+i*5)+T*.004*(1+i%2)-dx*.00005)*(W+900)-450;g.save();fade(.26);box(x-330,y,660,13,P.sang,7);box(x-120,y+22,420,9,P.sang,5);g.restore()}}
  if(nui)for(let i=-1;i<6;i++){const w=(430+260*rand(seed+i))*xaH,x=i*400+190*rand(seed+i*3)-(dx*.12%400);nuiBan(x,yc+64,w,(130+170*rand(seed+i*7))*xaH,i%2?P.xa:mix(P.xa,P.t[2],.25),seed+i)}
  hills(yc+22,P.xa2,{amp:26,seed:seed+2,dx:dx*.25,n:7});hills(yc+96,P.giua,{amp:34,seed:seed+5,dx:dx*.5,n:6});
  if(soc)for(let i=0;i<9;i++){const x=frac(rand(seed+i*2.3)-dx*.00026)*(W+400)-200,y=yc+128+i*13;g.save();fade(.5);curve(x-130,y+8,x,y-12,x+150,y+6,P.vet,6);g.restore()}
  hills(yc+218,P.gan,{amp:30,seed:seed+9,dx:dx*.9,n:6});
  if(soc)for(let i=0;i<10;i++){const x=frac(rand(seed+i*4.1+2)-dx*.00047)*(W+500)-250,y=yc+262+i*15;g.save();fade(.55);curve(x-190,y+10,x,y-14,x+200,y+8,mix(P.gan,P.vet,.55),8);g.restore()}
  if(da)for(let i=0;i<11;i++){const x=frac(rand(seed+i*5.7)-dx*.00047)*(W+300)-150,y=yc+236+rand(seed+i*2)*(H-yc-240);daCuoi(x,y,14+30*rand(seed+i*3),mix(P.gan,P.vet,.35),seed+i)}}
function daTien(P,o={}){const {side=0,y=1100}=o;for(const[x,r,s]of side<0?[[-30,190,2],[190,110,5]]:side>0?[[1950,200,3],[1730,112,7]]:[[-40,190,2],[180,100,5],[1960,210,3],[1750,104,7]])daCuoi(x,y,r,P.toi,s)}
// hai mặt trăng: Phobos méo, Deimos nhỏ
function phobos(x,y,r,c='#b98f86'){at(x,y,-.25);smoothPts([[-r,-.1*r],[-.7*r,-.72*r],[0,-.8*r],[.8*r,-.62*r],[1.1*r,.1*r],[.6*r,.72*r],[-.2*r,.66*r],[-.85*r,.55*r]]);fill(c);clip(()=>smoothPts([[-r,-.1*r],[-.7*r,-.72*r],[0,-.8*r],[.8*r,-.62*r],[1.1*r,.1*r],[.6*r,.72*r],[-.2*r,.66*r],[-.85*r,.55*r]]),()=>{dot(r*.6,r*.5,r*.95,dark(c,.25));dot(-r*.55,-r*.1,r*.34,dark(c,.3));ring(-r*.55,-r*.1,r*.34,lite(c,.35),r*.05,.4,2.6);dot(.2*r,-.35*r,r*.13,dark(c,.25));dot(.35*r,.25*r,r*.17,dark(c,.4));dot(-.1*r,.35*r,r*.1,dark(c,.3))});done()}
// Sao Hỏa nhìn từ quỹ đạo
function hoaTinh(x,y,r,o={}){const {xoay=T*.012,bui=0,c='#d95a34',ang=-2.4}=o;sphere(x,y,r,mix(c,'#e39a55',bui*.8),{ang,atmo:mix('#ff9a5a','#ffc47a',bui),draw(R){
    for(let i=0;i<15;i++){const u=(frac(rand(i*3.1)+xoay)-.5)*2.7*R,v=(rand(i*5+1)-.5)*1.6*R,q=R*(.12+.24*rand(i+9));oval(u,v,q*1.7,q*.62,alpha(i%3?'#a93a26':'#f08a4e',.55),-.12)}
    const mu=(frac(.5+xoay)-.5)*2.7*R;path(`M${mu-R*.7} ${R*.06}Q${mu-R*.3} ${-R*.06} ${mu} ${R*.05}T${mu+R*.62} ${R*.0}`,'#7d2430',R*.045);path(`M${mu-R*.3} ${R*.02}l${-R*.12} ${R*.12}M${mu+R*.1} ${R*.05}l${R*.1} ${R*.1}`,'#7d2430',R*.022);   // hẻm Valles Marineris
    for(const[a,b,q]of[[-.95,-.32,.1],[-.72,-.05,.07],[-.66,.16,.07],[-.6,-.22,.07]]){const X=mu+a*R;dot(X,b*R,q*R,'#e8824c');dot(X,b*R,q*R*.42,'#8f2f2a')}   // các núi lửa Tharsis
    for(let i=0;i<9;i++){const a=(frac(rand(i*7)+xoay)-.5)*2.7*R,b=(rand(i*11+3)-.2)*1.1*R;ring(a,b,R*(.03+.04*rand(i)),alpha('#8f2f2a',.7),R*.012)}
    smoothPts([[-R*.5,-R*1.1],[-R*.52,-R*.86],[-R*.2,-R*.8],[R*.05,-R*.86],[R*.3,-R*.79],[R*.55,-R*.9],[R*.5,-R*1.1]]);fill('#fff4e6');smoothPts([[-R*.3,R*1.1],[-R*.26,R*.93],[0,R*.9],[R*.3,R*.94],[R*.34,R*1.1]]);fill('#fff4e6');
    if(bui>0)for(let i=0;i<34;i++){const u=(frac(rand(i*2.7)+xoay*3.2)-.5)*2.9*R,v=(rand(i*6.1)-.5)*2*R,q=clamp(bui*1.7-rand(i*1.9)*.8);oval(u,v,R*.5*q,R*.17*q,alpha(i%2?'#f2b46a':'#e69a4f',.8),-.12)}}})}
// ---------- hai nhân vật ----------
// Cả hai dùng hệ tọa độ riêng: chân ở y=0, vai ở y≈-205, đầu ở y≈-300. lh/rh: điểm tay (riêng); lw/rw: điểm tay theo tọa độ ngoài.
const _tay=(o,x,y,s,dir,k,def)=>o[k+'w']?[(o[k+'w'][0]-x)/(s*dir),(o[k+'w'][1]-y)/s]:o[k+'h']||def;
function _chan(o,c,b){const {t=T,di=0,ngoi=0}=o,w=t*(o.sp||1.5)*TAU;for(const d of[1,-1]){const q=w+(d>0?PI:0),fx=ngoi?96+d*14:di?46*cos(q):d*27,fy=ngoi?-12:di?-max(0,sin(q))*30-12:-12,hy=ngoi?-74:-104;limb(d*20,hy,fx,fy,di||ngoi?52:47,di||ngoi?54:47,-1,d>0?dark(c,.24):c,40);path(`M${fx-22} ${fy+13}h50q12-2 8-16q-8-17-28-17h-30z`,d>0?dark(b,.22):b);box(fx-23,fy+8,58,8,dark(b,.4),4)}}
// ANH MÔI GIỚI: đồ phi hành màu bạc hà may kiểu vest, cà vạt đeo ngoài áo, tóc vuốt trong mũ bong bóng
function moi(x,y,s=1,o={}){const {t=T,dir=1,look=[.4,0],smile=1,open=0,mood=0,ng=0,cv=0,shut,brow,bong=1,mu=1,chan=1,nho=0}=o,m=SH.mint,md=SH.mintD;at(x,y,0,s*dir,s);if(bong)softShadow(0,4,112,20,.34);
  const bob=o.di?abs(sin(t*(o.sp||1.5)*TAU))*9:2.5*sin(t*2.1);if(chan)_chan({...o,t},md,SH.kem);
  g.save();g.translate(0,-96-bob);g.rotate(ng);const S=d=>{const a=[d*52,-112],c=cos(ng),q=sin(ng);return[a[0]*c-a[1]*q,-96-bob+a[0]*q+a[1]*c]};
  box(-66,-124,132,104,'#157a76',26);                                                          // balo khí
  g.restore();
  // tay sau
  const L=_tay(o,x,y,s,dir,'l',[-88,-70+6*sin(t*2)]),sl=S(-1);let e=limb(sl[0],sl[1],L[0],L[1],62,62,o.lb??1,md,34);dot(e[0],e[1],20,SH.kemD);
  g.save();g.translate(0,-96-bob);g.rotate(ng);
  path('M-60 14C-74-60-64-128-30-136H30C64-128 74-60 60 14Q0 30-60 14Z',m);path('M26-136C64-128 74-60 60 14Q38 21 16 23C40-30 42-96 26-136Z',md);
  path('M-32-136L-4-64L0-20L4-64L32-136Q0-118-32-136Z',SH.kem);path('M-32-136L-52-118L-40-96L-46-88L-6-34L-4-64Z',lite(m,.32));path('M32-136L52-118L40-96L46-88L6-34L4-64Z',lite(m,.1));      // ve áo
  g.save();g.translate(0,-126);g.rotate(-cv*.9);path(`M-13 0H13L8 18L${20+cv*14} ${84+cv*6}L${cv*30} ${104-cv*10}L${-16+cv*10} ${82}L-8 18Z`,'#f0593a');path(`M-13 0H13L8 18H-8Z`,'#c93b2a');for(let i=0;i<3;i++)line(-9-i*2+cv*6*i,34+i*18,10+i*2+cv*8*i,26+i*18,'#ffd34d',5);g.restore();
  dot(34,-18,7,SH.vang);dot(34,6,7,SH.vang);box(-50,-62,28,9,SH.kem,4);poly([[-47,-62],[-41,-78],[-35,-62]],SH.vang);poly([[-38,-62],[-31,-74],[-25,-62]],'#fff');   // khăn túi
  box(-42,-150,84,22,SH.kem,11);box(-42,-139,84,9,SH.kemD,5);
  // đầu
  g.save();g.translate(0,-206);oval(0,4,52,54,'#f4a878');clip(()=>g.ellipse(0,4,52,54,0,0,TAU),()=>{oval(34,20,44,60,'#e08a64')});dot(-50,8,12,'#f4a878');
  path('M-54-2C-62-46-40-66-8-64C24-92 78-72 58-34C54-22 48-20 46-8C38-30 10-34-14-30C-34-28-44-18-44 2Z','#8c3a22');path('M-8-64C24-92 78-72 58-34C46-52 16-56-8-44Z','#c2592c');curve(-34-0,-50,0,-64,44,-52,'#e88a4a',5);
  oval(-34,26,12,8,'#f0593a55');oval(40,26,11,8,'#f0593a55');
  eyes(8,2,12.5,{gap:3.3,look,mood,brow,bc:'#6a2618',shut:shut??blink(t,3)});path('M4 14Q16 12 16 22Q10 27 2 24Z','#d97c58');
  path('M-16 33Q-2 22 8 30Q18 22 34 32Q20 38 8 34Q-4 40-16 33Z','#8c3a22');
  if(open>.05)mouth(9,38,34,{smile,open});else if(smile>.6){path('M-12 39Q9 46 30 38Q26 58 9 58Q-8 58-12 39Z','#5a1630');path('M-10 40Q9 47 28 39L26 47Q9 53-7 48Z','#fff');if(nho>0)spark(24,42,15*nho,'#fff',nho)}else curve(-8,45,9,45+smile*16,26,44,'#5a1630',5);
  g.restore();
  if(mu){const cy=-208;dot(0,cy,88,'#d8fff41f');ring(0,cy,86,'#eafff8cc',6);ring(0,cy,74,'#ffffff88',9,PI*.98,PI*1.32);dot(-58,cy+18,5,'#ffffffaa');ring(0,cy,78,'#ffffff40',6,-.5,.35);box(-46,-146,92,17,SH.kem,9);box(-46,-137,92,8,SH.kemD,4)}
  g.restore();
  const R=_tay(o,x,y,s,dir,'r',[90,-70+6*sin(t*2+1)]),sr=S(1);e=limb(sr[0],sr[1],R[0],R[1],62,62,o.rb??-1,m,34);const[ex,ey]=e;if(o.sau)o.sau(ex,ey);dot(ex,ey,21,SH.kem);const a=atan2(ey-sr[1],ex-sr[0]);dot(ex+cos(a+1.1)*15,ey+sin(a+1.1)*15,10,SH.kem);if(o.cam){g.save();g.translate(ex,ey);o.cam();g.restore()}
  done()}
// BẠN: đồ phi hành màu kem, kính mũ tối, chỉ thấy đôi mắt. Ai cũng là người này được.
function ban(x,y,s=1,o={}){const {t=T,dir=1,look=[.4,0],mood=0,ng=0,shut,lid=0,bong=1,chan=1,c=SH.kem,sau=0}=o,cd=mix(c,'#c98a6a',.42);at(x,y,0,s*dir,s);if(bong)softShadow(0,4,106,20,.34);
  const bob=o.di?abs(sin(t*(o.sp||1.5)*TAU))*9:2.5*sin(t*1.8+1);if(chan)_chan({...o,t},cd,SH.red);
  const S=d=>{const a=[d*50,-106],q=sin(ng),k=cos(ng);return[a[0]*k-a[1]*q,-96-bob+a[0]*q+a[1]*k]};
  g.save();g.translate(0,-96-bob);g.rotate(ng);if(!sau){box(-74,-128,62,120,SH.mintD,18);box(-74,-128,20,120,SH.mint,10)}g.restore();
  const L=_tay(o,x,y,s,dir,'l',[-84,-66+6*sin(t*1.8)]),sl=S(-1);let e=limb(sl[0],sl[1],L[0],L[1],60,60,o.lb??1,cd,34);dot(e[0],e[1],19,SH.brick);
  g.save();g.translate(0,-96-bob);g.rotate(ng);
  path('M-58 14C-72-56-62-122-28-130H28C62-122 72-56 58 14Q0 30-58 14Z',c);path('M24-130C62-122 72-56 58 14Q38 21 16 23C38-30 40-92 24-130Z',cd);box(-58,-12,116,13,SH.red,5);
  if(sau){box(-50,-122,100,116,SH.mintD,20);box(-50,-122,34,116,SH.mint,16);for(let i=0;i<3;i++)box(-6,-104+i*26,44,12,'#157a76',6);dot(-32,-96,8,SH.vang)}
  else{box(-30,-92,56,40,SH.mintD,8);box(-30,-92,56,34,SH.mint,8);dot(-16,-76,6,SH.vang);dot(0,-76,6,'#fff');box(9,-81,11,10,SH.red,3)}
  box(-40,-144,80,20,SH.red,10);
  g.save();g.translate(0,-204);dot(0,0,78,c);clip(()=>g.arc(0,0,78,0,TAU),()=>{dot(62,30,92,cd);dot(-14,-12,78,c)});box(-84,-16,14,38,SH.red,6);box(70,-16,14,38,dark(SH.red,.25),6);path('M-20-77Q0-81 20-77L16-52Q0-56-16-52Z',SH.red);
  if(!sau){path('M-54-8C-54-48-30-52 8-52C48-52 64-44 64-4C64 38 44 46 8 46C-34 46-54 34-54-8Z','#1c1040');clip(()=>path2('M-48-8C-48-42-26-46 8-46C44-46 58-38 58-4C58 32 40 40 8 40C-30 40-48 30-48-8Z'),()=>{box(-60,-60,130,110,vgrad(-50,46,'#3b2470','#54336f','#a04a55'));poly([[-60,30],[-36,-60],[-14,-60],[-40,60]],'#ffffff22');poly([[-8,-60],[2,-60],[-24,60],[-34,60]],'#ffffff16')});
    eyes(10,-3,15,{gap:3,look,mood,shut:shut??blink(t,8),lid,lidc:'#3b2470',bc:'#fff1d6',iris:'#1b0b3a'})}
  else{ring(0,0,60,alpha(cd,.7),6,.3,1.6);shine(-6,-10,70,.6)}
  oval(-38,-56,20,8,'#ffffffcc',-.6);g.restore();g.restore();
  const R=_tay(o,x,y,s,dir,'r',[86,-66+6*sin(t*1.8+1)]),sr=S(1);e=limb(sr[0],sr[1],R[0],R[1],60,60,o.rb??-1,c,34);const a=atan2(e[1]-sr[1],e[0]-sr[0]);g.save();g.translate(e[0]-cos(a)*26,e[1]-sin(a)*26);g.rotate(a);box(-8,-18,11,36,SH.red,4);g.restore();dot(e[0],e[1],20,SH.red);dot(e[0]+cos(a+1.1)*14,e[1]+sin(a+1.1)*14,9,SH.red);if(o.cam){g.save();g.translate(e[0],e[1]);o.cam();g.restore()}
  done()}
const path2=d=>{const m=d.match(/[MC]|-?\d+/g);let i=0;const n=()=>+m[i++];while(i<m.length){const q=m[i];if(q==='M'){i++;g.moveTo(n(),n())}else{if(q==='C')i++;g.bezierCurveTo(n(),n(),n(),n(),n(),n())}}};
// ---------- chìa khóa. Gốc = lỗ xỏ vòng, chìa rủ xuống. 0 vòm · 1 hang · 2 đất · 3 băng · 4 chìa cũ ----------
const CK=[['#ff9a3d','#d9662a','#ffd9a0'],['#9a5be0','#6b35b0','#d9b8ff'],['#b5562f','#7c3420','#f0a070'],['#4fd6ee','#2496c4','#d6fbff'],['#d3a54a','#94692a','#ffe9ac']];
function chia(i,x,y,s=1,r=0,o={}){const [c,d,l]=CK[i];at(x,y,r,s);
  box(-9,70,30,170,d,6);box(-13,66,26,172,c,6);box(-13,70,8,160,l,4);
  const R=[[196,34],[222,44],[178,22]],cat=i===4?[[190,40],[218,30]]:i===1?[[186,48],[222,34]]:i===2?[[178,30],[202,46],[224,30]]:R;for(const[yy,w]of cat){box(8,yy+3,w,17,d,3);box(8,yy,w,14,c,3)}
  box(-20,62,40,15,d,6);box(-20,59,40,13,l,6);
  if(i===4){dot(4,26,45,d);dot(0,22,45,c);ring(0,22,34,l,5,PI*.9,PI*1.6);g.save();dot(0,30,17,d);dot(0,28,15,dark(d,.5));g.restore();line(20,48,28,38,d,4);line(-30,40,-24,48,d,4)}
  else if(i===0){path('M-52 62A52 58 0 0 1 60 62Z',d);path('M-56 58A54 58 0 0 1 52 58Z',c);path('M-42 50A41 44 0 0 1 38 50Z','#bff6ea');curve(-2,8,-20,30,-20,50,'#ffffff',4);curve(-2,8,14,30,16,50,'#ffffff',4);curve(-36,32,-2,24,33,32,'#ffffff',4);dot(-8,48,8,'#2fae76');dot(6,46,10,'#38c486')}
  else if(i===1){path('M-56 62Q-62 0-22-18Q30-32 56 4Q66 34 62 62Z',d);path('M-60 58Q-66-4-26-22Q26-36 52 0Q62 30 56 58Z',c);path('M-30 58Q-32 14 0 12Q32 14 28 58Z','#2a1152');path('M-14 58Q-14 32 0 31Q16 32 13 58Z','#ffb347')}
  else if(i===2){box(-54,-18,112,80,d,14);box(-58,-22,112,80,c,14);box(-58,10,112,10,l);box(-58,32,112,7,d);box(-20,26,40,32,'#3a1420',6);box(-14,32,28,26,'#ffd34d',4);dot(-36,-4,6,l);dot(24,-8,7,d)}
  else{poly([[2,-34],[56,-4],[56,42],[4,64],[-48,42],[-48,-4]],d);poly([[0,-38],[52,-8],[52,38],[0,60],[-52,38],[-52,-8]],c);poly([[0,-38],[52,-8],[0,16],[-52,-8]],l);poly([[-52,-8],[0,16],[0,60],[-52,38]],'#8eeaf7');line(-34,14,-14,24,'#fff',6)}
  dot(0,-6-(i===3?10:0),9,i===4?dark(d,.5):alpha(d,.9));done()}
function chum(x,y,s=1,o={}){const {sw=0,n=5,goc=[-1.35,-.66,0,.66,1.35],bo=-1,r=64,k=.72}=o;at(x,y,0,s);ring(3,5,r,'#8a5a20',15);ring(0,0,r,'#ffd98a',12);ring(0,0,r,'#fff6da',4,PI*.9,PI*1.6);
  for(const i of[0,3,1,2,4]){if(i===bo||i>=n)continue;const a=(goc[i]??0)+sw*(.8+.12*i),X=sin(goc[i]*.95)*r,Y=cos(goc[i]*.95)*r;chia(i,X,Y,k,-a)}
  done()}
// ---------- mái vòm kính có vườn. (x,y) = giữa chân vòm, R bán kính ----------
function vuonTrong(x,y,R,t=T){const k=R/420;at(x,y,0,k);box(-400,-6,800,40,'#8a3a2a');box(-400,-14,800,16,'#4fc277',8);
  for(const[a,b,q,c]of[[-292,-8,.62,'#2fae76'],[-196,-8,.86,'#46c98a'],[206,-8,.95,'#2fae76'],[306,-8,.6,'#46c98a']])tree(a,b,q,{c,tr:'#7a3a3a',seed:a,t});
  box(-92,-150,176,142,SH.kemD,16);box(-100,-154,172,146,SH.kem,16);path('M-122-142Q-14-250 94-142Z',SH.red);path('M-14-196Q50-190 94-142H20Z',SH.brick);box(-44,-88,54,80,SH.mintD,8);dot(-2,-48,5,SH.vang);box(-84,-112,28,34,'#8fe6ff',6);box(26,-112,30,34,'#8fe6ff',6);
  for(let i=0;i<9;i++){const X=-150-i*0+i*0,xx=[-380,-350,-240,-130,120,146,262,352,384][i];curve(xx,-10,xx+4,-30,xx+3+3*sin(t*1.4+i),-44,'#2fae76',5);dot(xx+3+3*sin(t*1.4+i),-46,9,['#ff7a9a','#ffd34d','#fff'][i%3])}done()}
function vom(x,y,R,o={}){const {trong=vuonTrong,day=1,sang=1,cong=1,phong=1,c='#d2fff3'}=o;at(x,y);
  softShadow(0,14,R*1.35,R*.12,.4);
  clip(()=>g.ellipse(0,0,R,R*phong,0,PI,TAU),()=>{box(-R,-R*phong,2*R,R*phong+4,vgrad(-R*phong,0,'#bff5ee','#e6fff0','#fff6d8'));if(sang)glow(-R*.35,-R*.75,R*.9,'#ffffff',.6);if(trong)trong(0,0,R)});
  g.save();fade(.55);for(const q of[-.68,-.24,.24,.68]){g.beginPath();g.ellipse(0,0,abs(q)*R,R*phong,0,q<0?PI:-PI/2,q<0?PI*1.5:0);pen('#ffffff',R*.014)}for(const h of[.34,.66,.9]){const w=sqrt(1-h*h)*R;g.beginPath();g.ellipse(0,-h*R*phong,w,w*.13,0,0,PI);pen('#ffffff',R*.012)}g.restore();
  g.beginPath();g.ellipse(0,0,R,R*phong,0,PI,TAU);pen(SH.mintD,R*.05*day);g.beginPath();g.ellipse(0,0,R*.997,R*phong,0,PI,TAU);pen(c,R*.024*day);
  g.save();fade(.75);g.beginPath();g.ellipse(0,0,R*.88,R*.88*phong,0,PI*1.12,PI*1.36);pen('#ffffff',R*.045);g.beginPath();g.ellipse(0,0,R*.88,R*.88*phong,0,PI*1.4,PI*1.44);pen('#ffffff',R*.045);g.restore();
  box(-R*1.07,-R*.035,R*2.14,R*.13,SH.kemD,R*.04);box(-R*1.07,-R*.045,R*2.14,R*.075,SH.kem,R*.035);for(let i=0;i<11;i++)dot(-R*.95+i*R*.19,R*.005,R*.016,i%2?SH.red:SH.mint);
  if(cong){const w=R*.3,X=R*1.06;path(`M${X-w*.5} ${R*.08}V${-R*.2}Q${X-w*.4} ${-R*.36} ${X+w*.3} ${-R*.36}Q${X+w} ${-R*.36} ${X+w} ${-R*.18}V${R*.08}Z`,SH.kemD);path(`M${X-w*.5} ${R*.08}V${-R*.2}Q${X-w*.4} ${-R*.36} ${X+w*.2} ${-R*.36}Q${X+w*.72} ${-R*.36} ${X+w*.72} ${-R*.18}V${R*.08}Z`,SH.kem);dot(X+w*.16,-R*.11,R*.1,SH.mintD);dot(X+w*.16,-R*.11,R*.078,SH.red);ring(X+w*.16,-R*.11,R*.045,SH.kem,R*.016)}
  done()}
// ---------- phi thuyền, xe và máy ----------
function banhXe(x,y,r,q){at(x,y,q);dot(0,0,r,'#3a2140');dot(0,0,r*.76,'#8a7a9a');dot(0,0,r*.6,'#554468');for(let i=0;i<6;i++){at(0,0,i*TAU/6);box(-r*.07,0,r*.14,r*.7,'#b5a7c4',2);box(-r*.09,r*.86,r*.18,r*.18,'#211030',2);done();}dot(0,0,r*.2,'#e8dff2');done()}
function xeCuriosity(x,y,s=1,o={}){const {q=0,rad=0,look=[.4,0],mat=1,nhun=0}=o;at(x,y,0,s);softShadow(0,6,330,30,.4);
  const Y=-150+nhun;for(const X of[-220,0,210])line(X*.55,Y+10,X,-58,'#6a5878',18);for(const X of[-220,-10,210])banhXe(X,-58,58,q);line(-220,-70,-70,-128,'#cfc3dc',16);line(-70,-128,40,-86,'#cfc3dc',14);line(-70,-128,210,-74,'#cfc3dc',14);dot(-70,-128,16,'#8a7a9a');
  box(-240,Y-92,430,104,'#b8a9c6',14);box(-240,Y-98,430,72,'#f2ecf8',14);box(-240,Y-40,430,14,SH.red);for(let i=0;i<5;i++)box(-216+i*52,Y-84,34,28,i%2?'#d9cfe4':'#cabdda',5);
  at(-268,Y-70,-.42);box(-70,-34,120,68,'#4b3a5c',10);for(let i=0;i<6;i++)box(-66+i*20,-46,9,92,'#6f5c84',3);done();                                     // nguồn điện phía đuôi
  box(-10,Y-128,30,34,'#cfc3dc',4);
  if(rad>=0){const X=-120,Yy=Y-98;glow(X,Yy-26,150*rad,'#ffe04a',.9*rad);box(X-34,Yy-42,68,46,'#e0b43c',8);box(X-34,Yy-42,68,14,'#fff0a8',7);path(`M${X-22} ${Yy-42}L${X-34} ${Yy-70}H${X+34}L${X+22} ${Yy-42}Z`,'#ffd34d');dot(X,Yy-18,9,rad>.5?'#ff5a3a':'#8f2f2a')}   // máy dò RAD nhìn lên trời
  line(130,Y-90,130,Y-250,'#cfc3dc',22);line(125,Y-90,125,Y-250,'#f6f1fb',9);at(140,Y-280,.03*sin(T*1.2));box(-74,-46,170,92,'#b8a9c6',18);box(-74,-50,162,88,'#f6f1fb',18);if(mat){eye(0,-6,29,{look});eye(56,-6,20,{look})}box(-60,28,130,7,SH.red,3);done();
  line(190,Y-20,300,Y-96,'#cfc3dc',20);line(300,Y-96,372,Y-10,'#cfc3dc',17);dot(300,Y-96,17,'#8a7a9a');box(346,Y-26,62,52,'#8a7a9a',9);line(376,Y+26,376,Y+58,'#d9cfe4',12);done()}
function xeOppy(x,y,s=1,o={}){const {bui=0,sang=1,shut=0,dau=0,look=[0,-.4]}=o,b=c=>mix(c,'#8a4a34',bui*.72),k=c=>dark(b(c),(1-sang)*.55);at(x,y,0,s);softShadow(0,6,250,24,.4);
  for(const X of[-150,-10,140]){line(X*.5,-104,X,-38,k('#8a7a9a'),13);dot(X,-38,38,k('#3a2140'));dot(X,-38,27,k('#8a7a9a'));dot(X,-38,10,k('#d9cfe4'))}
  box(-110,-146,220,52,k('#c9a15a'),10);box(-110,-146,220,18,k('#ffe0a0'),8);
  const p=[[-250,-168],[-120,-188],[150,-188],[262,-166],[150,-146],[-130,-146]];poly(p,k('#26356e'));for(let i=0;i<8;i++)line(-190+i*52,-184,-196+i*52,-148,k('#5a78c8'),4);line(-232,-167,246,-166,k('#5a78c8'),4);poly(p,k('#9fb0e0'),5);if(bui>0){g.save();fade(bui*.8);poly(p,k('#c9764a'));g.restore()}
  at(70,-186,dau);line(0,0,0,-126,k('#cfc3dc'),16);line(-4,0,-4,-126,k('#ffffff'),6);at(4,-150,dau*1.2);box(-66,-30,132,58,k('#cfc3dc'),12);box(-66,-32,126,52,k('#ffffff'),12);for(const X of[-30,30]){dot(X,-6,24,k('#8a7a9a'));eye(X,-6,20,{look,shut,c:mix('#ffffff','#a88a90',1-sang)})}done();done();
  line(-120,-186,-120,-244,k('#cfc3dc'),7);oval(-120,-250,40,13,k('#ffffff'),-.3);done()}
function tauInSight(x,y,s=1,o={}){const {bui=0}=o,k=c=>mix(c,'#c9704a',bui*.75);at(x,y,0,s);softShadow(0,6,320,24,.35);for(const X of[-80,80]){line(X*.7,-90,X*1.5,-6,'#8a7a9a',10);oval(X*1.5,-4,26,8,'#6a5878')}
  for(const d of[-1,1]){line(d*70,-110,d*160,-118,'#8a7a9a',12);oval(d*250,-112,118,46,'#4b3a5c');oval(d*250,-120,118,46,k('#2f4a9a'));for(let i=0;i<8;i++){const a=i/8*TAU;line(d*250,-120,d*250+cos(a)*112,-120+sin(a)*42,k('#7f9ae0'),4)}ring(d*250,-120,1,'#fff',1);if(bui>0){g.save();fade(bui*.85);oval(d*250,-122,112,41,'#d98452');g.restore()}}
  path('M-96-84L-78-138H78L96-84Z','#c9a15a');path('M-90-100L-78-138H78L84-120Z','#fff0c8');box(-50,-186,80,50,'#f6f1fb',10);eyes(-10,-162,13,{gap:2.7,look:[.2,.3],lid:bui*.5,lidc:'#d9cfe4'});done()}
// ---------- voi: đứng, gốc ở giữa bốn chân ----------
function voi(x,y,s=1,o={}){const {rot=0,dir=1,c='#8e9cc4',gang=0,look=[.4,0],t=T,seed=0}=o,d=dark(c,.22),l=lite(c,.22);at(x,y,rot,s*dir,s);const q=gang*4*sin(t*14+seed);
  for(const[X,k]of[[-86,d],[54,d],[-50,c],[92,c]]){box(X-26,-92+q,52,92-q,k,14);box(X-26,-20,52,20,dark(k,.15),9);for(let i=0;i<3;i++)dot(X-15+i*15,-6,6,'#ffe9d6')}
  path('M-134-120C-140-210-70-236 10-232C90-232 128-190 122-120C116-70 60-58 0-58C-70-58-128-66-134-120Z',c);path('M-134-120C-128-66-70-58 0-58C60-58 116-70 122-120C100-92 40-86-10-86C-70-86-120-92-134-120Z',d);curve(-130,-150,-164,-130,-156,-86+8*sin(t*3+seed),d,9);
  g.save();g.translate(118,-182+q*.6);dot(8,0,62,c);path(`M52 6C82 26 84 70 72 104Q66 122 50 116Q52 72 36 52Z`,c);curve(66,48,78,44,80,42,d,4);curve(66,72,76,68,78,68,d,4);path('M28 44Q46 74 70 58Q50 54 44 34Z','#fff6e0');path('M-10-40C-70-84-96-30-78 26C-62 60-18 46-6 14Z',d);path('M-14-30C-58-64-80-24-66 18C-54 42-20 34-12 8Z','#c79ab4');eye(32,-12,12,{look,shut:gang>.5?.55:blink(t,seed)});if(gang>.3)curve(20,-32,34,-36,46,-24,d,6);oval(-14+36,16,11,7,'#ff8fa866');g.restore();
  curve(-60,-214,0,-226,56,-214,l,8);done()}

// giữ cảnh đang trượt vào nằm gọn trong khung của nó
const khungHinh=()=>{g.beginPath();g.rect(0,0,W,H);g.clip()};
// mũ tuyết trên mũ phi hành, theo hệ của ban()
function tuyetMu(x,y,s){at(x,y,0,s);path('M-74-330C-70-392-30-400 0-398C34-402 72-388 76-330C60-346 50-326 36-340C20-322 4-346-12-332C-30-350-46-324-58-340C-66-342-70-338-74-330Z','#ffffff');path('M20-398C52-394 72-380 76-330C64-344 56-332 50-338C50-370 40-388 20-398Z','#cfe0f5');for(let i=0;i<5;i++)poly([[-58+i*28,-246],[-46+i*28,-246],[-52+i*28,-222-10*rand(i)]],'#d6f2ff');done()}

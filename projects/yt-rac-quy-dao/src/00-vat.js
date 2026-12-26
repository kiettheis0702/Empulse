// ===== RÁC QUỸ ĐẠO: bảng màu, thanh tra Mũ, con ốc, hai vệ tinh, mảnh vỡ =====
const CT='#ff7a1c',CT2='#d8430f',CT3='#ffb469',KEM='#fff1d6',XA='#3d6485',XA2='#223b56',XA3='#7fa9c4',MUC='#14233a',THEP='#b4c6d4',THEP2='#74899d',THEP3='#eef6fa',VG='#ffd23f';
const mo=(p,f)=>{if(p<=0)return;save();fade(p);f();done()};
const lac=(f,a,p=0)=>a*sin(T*f+p);
// ---------- THANH TRA MŨ: mũ bảo hiểm có tay chân. Gốc ở hông, mũ ở (0,-168), chân tới y=+92 ----------
function mu(x,y,s,o={}){const {rot=0,look=[0,0],smile=.6,open=0,mood=0,shut,lh,rh,chan='bay',dir=1,phut=0,nghieng=0,den=1,cam,sau=0,brow}=o;at(x,y,rot,s*dir,s);
  const V=[CT,CT2],w=T*9,sway=.5*sin(T*1.9);
  if(phut)for(const d of[-1,1]){at(d*44,8,d*.12,.62,.62*phut*(.85+.2*sin(T*31+d)));at(0,0,PI);flame(0,0,1,{c:['#4fb8ff','#a5e6ff','#ffffff'],seed:d});done();done()}
  for(const d of[-1,1]){box(d*44-20,-96,40,100,d<0?XA3:XA,14);box(d*44-12,-6,24,16,MUC,5)}
  const F=chan==='ngoi'?[[-70,34],[-34,62]]:chan==='dung'?[[-26,92],[30,92]]:chan==='chay'?[[46*cos(w),84-max(0,sin(w))*34],[-46*cos(w),84-max(0,-sin(w))*34]]:[[-34+10*sway,84+6*sway],[30+14*sway,72-10*sway]];
  F.forEach(([a,b],i)=>{const bx=i?20:-20;limb(bx,-2,a,b-10,46,48,chan==='ngoi'?1:-1,i?XA2:XA,27);at(a,b,chan==='bay'?.3+.2*sway:chan==='ngoi'?-.25:0);path('M-20-14H14Q36-12 38 8H-20Z',i?CT2:CT);box(-20,4,58,8,MUC,3);done()});
  const L=lh||[-100,-30+8*sin(T*2)],R=rh||[100,-30+8*sin(T*2+1)];
  const tay=(sx,q,b,c)=>{const e=limb(sx,-82,q[0],q[1],62,62,b,c,26);dot(e[0],e[1],19,KEM);dot(e[0]+3,e[1]+4,14,'#ffdcae');return e};
  const hl=tay(-46,L,1,XA2);
  path('M-52-104Q0-122 52-104L60-6Q0 16-60-6Z',CT);path('M12-114Q34-112 52-104L60-6Q40 4 16 7Q34-50 12-114Z',CT2);
  path('M-38-110L-26-110L-20 6L-34 3Z',KEM);path('M38-110L26-110L20 6L34 3Z','#ffe0b0');path('M-57-46Q0-28 57-46L59-28Q0-10-59-28Z',KEM);path('M-57-40Q0-22 57-40L57.500-36Q0-18-57.500-36Z','#bcd0dd');
  at(0,-112,nghieng);
  // mũ bảo hiểm
  if(den){const q=.5+.5*sin(T*7);glow(0,-164,64,'#ffd23f',.35+.4*q);box(-22,-172,44,26,mix('#e8a41f','#fff0a0',q),10);box(-30,-150,60,12,MUC,5)}
  path('M-108-34C-112-116-62-154 0-154C64-154 112-114 108-32C106-6 96 16 72 24L-66 26C-94 18-106-6-108-34Z',CT);
  path('M22-152C76-142 110-104 108-32C106-6 96 16 72 24L18 25C62 4 86-90 22-152Z',CT2);
  path('M-16-153.500H16L20-88H-20Z',KEM);path('M4-153.900H16L20-88H8Z','#ffd9a6');
  path('M-92-96C-80-122-58-138-34-143','#ffc78e',9);
  if(sau){path('M-98 4Q0 34 96 0L92 14Q0 46-88 20Z',MUC);box(-40,-60,80,34,KEM,8);for(let i=0;i<4;i++)poly([[-36+i*20,-30],[-24+i*20,-30],[-14+i*20,-56],[-26+i*20,-56]],CT)}
  else{path('M-86-74C-60-98 62-98 88-74C98-48 94-22 80-4C40 10-40 10-78-4C-94-22-96-48-86-74Z',MUC);path('M-78-70C-54-88 56-88 80-70C88-48 86-26 74-10C38 2-36 2-72-10C-86-26-86-48-78-70Z','#1f3f60');
    save();g.beginPath();poly2([[-60,-96],[-22,-96],[-54,10],[-92,10]]);g.clip();path('M-78-70C-54-88 56-88 80-70C88-48 86-26 74-10C38 2-36 2-72-10C-86-26-86-48-78-70Z','#33608a');done();
    eyes(0,-44,21,{gap:3,look,mood,brow,shut:shut??blink(T,3),c:'#fff6d8',iris:'#0f2036',bc:'#ffcf7a',seed:3});if(open>.04||smile!==.6)mouth(0,-14,26,{smile,open,c:'#ffcf7a',tongue:'#ff7d5a'})}
  path('M-66 26L72 24Q66 40 40 42H-36Q-60 42-66 26Z',MUC);for(const d of[-1,1]){dot(d*99,-36,15,KEM);dot(d*99,-36,8,THEP2)}
  done();
  const hr=tay(46,R,-1,XA);if(o.hold){save();g.translate(hr[0],hr[1]);o.hold();done()}if(o.holdL){save();g.translate(hl[0],hl[1]);o.holdL();done()}done()}
function but(x,y,s,rot=0,k=0){at(x,y,rot,s);path('M-9-70H9V58L0 86L-9 58Z',CT);path('M3-70H9V58L0 86L3 58Z',CT2);path('M-9 58H9L0 86Z',KEM);path('M-3.500 76H3.500L0 88Z',MUC);box(-10,-46,20,10,KEM);box(-6,-84+9*k,12,16,THEP,4);box(9,-66,6,46,THEP2,3);done()}
function coc(x,y,s,rot=0){at(x,y,rot,s);box(-66,-14,132,20,CT2,7);box(-66,-14,132,9,CT,5);path('M-42-14L-13-142Q0-152 13-142L42-14Z',CT);path('M10-146L13-142L42-14H18Z',CT2);path('M-35-46H35L28.500-76H-28.500Z',KEM);path('M-22-104H22L16-130H-16Z',KEM);path('M17-46H35L28.500-76H14Z','#ffd9a6');path('M12-104H22L16-130H9Z','#ffd9a6');done()}
function bang(pts,w=26,p=1){if(p<=0)return;const n=max(2,floor((pts.length-1)*p)+1);save();g.lineCap='butt';poly(pts.slice(0,n),KEM,w,false);g.setLineDash([w*1.15,w*1.15]);poly(pts.slice(0,n),CT,w,false);g.setLineDash([]);done()}
// ---------- CON ỐC: nhân chứng. Dài khoảng 200, đầu ở trên, có vệt sơn cam để nhận ra ----------
function oc(x,y,s,rot=0,o={}){const {look=[0,.2],mood=0,smile=.25,open=0,shut,mat=1,sang=1}=o;at(x,y,rot,s);
  path('M-25-34H25V84L0 118L-25 84Z',THEP2);path('M-25-34H4V112L0 118L-25 84Z',THEP);
  for(let i=0;i<7;i++){const y0=-14+i*15,q=i>5?8:0;path(`M${-34+q} ${y0+7}L${34-q} ${y0-4}L${34-q} ${y0+4}L${-34+q} ${y0+15}Z`,i%2?THEP2:'#8ea2b4');path(`M${-34+q} ${y0+7}L4 ${y0+1}V${y0+8}L${-34+q} ${y0+15}Z`,THEP3)}
  path('M-74-34C-76-92-44-116 0-116C44-116 76-92 74-34Q0-22-74-34Z',THEP);path('M20-114C54-108 76-84 74-34Q44-29 20-28C46-52 44-92 20-114Z',THEP2);path('M-64-58C-60-84-46-98-30-104',THEP3,8);
  path('M-13-116.500V-100H13V-116.500Q0-118-13-116.500Z',MUC);path('M40-103C56-94 66-82 71-66L48-70C46-84 44-94 40-103Z',CT);
  if(mat){eyes(0,-66,17,{gap:3,look,mood,shut:shut??blink(T,1),seed:1,bc:MUC});mouth(0,-42,20,{smile,open,c:MUC})}
  done()}
// ---------- IRIDIUM: thân lăng trụ cao, hai cánh pin, ba tấm ăng ten ----------
function pin(x,y,w,h,rot,o={}){const {c='#2c6fd2',c2='#1c479c',n=5}=o;at(x,y,rot);box(-w/2-6,-h/2-6,w+12,h+12,KEM,6);box(-w/2,-h/2,w,h,c);poly([[-w/2,h/2],[w/2,-h/2],[w/2,h/2]],c2);save();fade(.55);for(let i=1;i<n;i++)line(-w/2,-h/2+i*h/n,w/2,-h/2+i*h/n,'#9ad4ff',3);line(0,-h/2,0,h/2,'#9ad4ff',3);done();done()}
function iri(x,y,s,rot=0,o={}){const {mat=1,look=[0,0],smile=.6,open=0,mood=0,shut,den=1,canh=1,tay=0,lh,rh,sweat=0,phut=0}=o;at(x,y,rot,s);
  if(den)glow(0,-206,90,'#7fe9ff',.5+.3*sin(T*5));
  for(const d of[-1,1]){line(d*44,-20,d*96,-20,THEP2,12);line(d*44,-24,d*96,-24,THEP,5);if(canh>0)pin(d*(96+62*canh),-20,118*canh,250,0)}
  if(phut){at(0,186,PI,.7,.7*phut);flame(0,0,1,{c:['#4fb8ff','#a5e6ff','#ffffff']});done()}
  for(const d of[-1,1]){at(d*40,120,d*-.42);box(-27,0,54,150,THEP2,6);box(-27,0,46,150,'#cfe9f4',6);for(let i=0;i<5;i++)box(-20,12+i*27,32,16,'#9fcbe0',4);done()}
  path('M-52-180L0-196L52-180V176L0 192L-52 176Z','#f3eee0');path('M10-193L52-180V176L10 189Z','#c4bba8');path('M-52-60L10-46L52-60V-26L10-10L-52-26Z',VG);path('M10-46L52-60V-26L10-10Z','#d99a1c');
  path('M-52 96L10 112L52 96V130L10 146L-52 130Z',VG);path('M10 112L52 96V130L10 146Z','#d99a1c');for(let i=0;i<3;i++){box(-40,6+i*26,34,15,'#7fb6d6',4);box(18,4+i*26,24,15,'#5b8fb0',4)}
  box(-30,120,60,140,THEP,8);box(8,120,22,140,THEP2,6);for(let i=0;i<5;i++)box(-22,132+i*25,26,14,THEP3,4);
  for(const d of[-1,0,1]){line(d*28,-184,d*36,-214,THEP2,6);dot(d*36,-216,10,d?THEP:den?'#8ff2ff':THEP2)}
  if(mat){eyes(-2,-118,20,{gap:2.5,look,mood,shut,seed:7,bc:MUC});mouth(-2,-84,28,{smile,open,c:MUC});if(sweat)for(let i=0;i<4;i++){const q=frac(T*.8+i/4);mo((1-q)*sweat,()=>{at((i%2?1:-1)*(58+20*q),-150+90*q);path('M0-14Q11 4 0 10Q-11 4 0-14Z','#8fe4ff');done()})}}
  if(tay){const L=lh||[-150,60],R=rh||[150,60];for(const[q,d]of[[L,-1],[R,1]]){const e=limb(d*46,20,q[0],q[1],78,78,d<0?1:-1,THEP2,16);dot(e[0],e[1],16,KEM)}}
  done()}
// ---------- COSMOS: trống tròn phủ pin mặt trời, cần dài có quả nặng, đang ngủ ----------
function kos(x,y,s,rot=0,o={}){const {chet=1,lid=0,look=[0,0],smile=.4,open=0,mood=0,shut=1,can=1,mat=1,bui=chet,den=1-chet,ngay=0,tay=0,lh,rh}=o,q=chet*.42,C=c=>mix(c,'#6f8090',q);at(x,y,rot,s);
  if(can>0){const h=430*can;for(const d of[-1,1])line(d*10,-168,d*4,-168-h,C(THEP2),6);for(let i=0;i<12*can;i++){const a=-176-i*36,w=10-i*.5;line(-w,a,w,a-18,C(THEP),4);line(w,a-18,-w,a-36,C(THEP),4)}box(-24,-168-h-46,48,56,C('#e0a34a'),10);box(4,-168-h-46,20,56,C('#b0742a'),8)}
  for(const d of[-1,1]){line(d*70,128,d*150,206,C(THEP2),7);line(d*30,132,d*52,232,C(THEP2),7);dot(d*150,206,9,C(CT));dot(d*52,232,9,C(CT))}
  path('M-96-126Q0-196 96-126Z',C('#dfe9e4'));path('M20-158Q64-150 96-126H30Z',C('#a9bdb8'));box(-24,-178,48,26,C(THEP2),6);
  box(-132,-132,264,262,C('#2b8c88'),16);
  clip(()=>g.roundRect(-132,-132,264,262,16),()=>{for(let r=0;r<2;r++)for(let i=0;i<9;i++){const a=-1.35+i*.3375,x0=132*sin(a),x1=132*sin(a+.3);box(x0,r?66:-120,max(3,x1-x0),r?56:62,C(i%2?'#174a86':'#1f5da0'));if(i<4)box(x0,r?66:-120,max(2,(x1-x0)*.35),r?56:62,C('#4a93cf'))}
    box(-132,-54,264,114,C('#e9e2cd'));box(-132,-54,264,10,C('#c86a2c'));box(-132,50,264,10,C('#c86a2c'));save();fade(.32);box(52,-140,90,280,'#0e2440');box(96,-140,50,280,'#0e2440');done();save();fade(.3);box(-120,-140,22,280,'#ffffff');done();
    if(bui)for(let i=0;i<26;i++){save();fade(.5*bui);dot((rand(i+2)-.5)*250,(rand(i+40)-.5)*250,3+8*rand(i+9),i%3?'#a99f8f':'#5f6b78');done()}
    if(bui>.5){line(-100,-44,-78,-16,'#6b6257',4);line(-78,-16,-92,6,'#6b6257',4)}});
  for(let i=0;i<4;i++)dot(-105+i*18,38,6,den>i/4+.05?[VG,'#7dff9a',CT,'#8fe9ff'][i]:'#4a5560');
  if(mat){const L=C('#cfc6ae');for(const d of[-1,1])if(shut<1)eye(d*42-6,-12,30,{look,lid,lidc:L,shut,iris:MUC});else curve(d*42-32,-10,d*42-6,16,d*42+20,-10,MUC,7);if(mood)for(const d of[-1,1])line(d*42-30,-50+d*mood*8,d*42+18,-50-d*mood*8,MUC,7);mouth(-6,26,32,{smile,open,c:MUC})}
  if(ngay)for(let i=0;i<3;i++){const u=frac(T*.33+i/3);mo(sin(u*PI)*.9*ngay,()=>{const X=120+150*u+18*sin(u*9),Y=-60-190*u;ring(X,Y,10+26*u,'#dff4ff',5);dot(X-8*u-3,Y-9*u-3,3+4*u,'#ffffff')})}
  if(tay){const L=lh||[-190,30],R=rh||[190,30];for(const[p,d]of[[L,-1],[R,1]]){const e=limb(d*126,10,p[0],p[1],72,72,d<0?1:-1,C(THEP2),17);dot(e[0],e[1],17,KEM)}}
  done()}
// ---------- MẢNH VỠ: 7 loại, hai tông, i chọn loại ----------
function mv(i,x,y,s,rot=0,o={}){const {sang=0}=o,k=((floor(i)%7)+7)%7;if(s<=0)return;at(x,y,rot,s);const L=c=>sang?mix(c,sang===1?'#ff8a2e':sang,.75):c;
  if(k===0){poly([[-46,-30],[30,-44],[50,10],[8,16],[-6,42],[-40,22]],L('#1c479c'));poly([[-46,-30],[30,-44],[8,0],[-40,22]],L('#3b86e0'));line(-20,-36,-4,28,'#9ad4ff',3);line(-44,-4,48,-14,'#9ad4ff',3)}
  else if(k===1){poly([[-40,-18],[-8,-36],[34,-20],[44,16],[10,30],[-30,24]],L(VG));poly([[-8,-36],[34,-20],[44,16],[6,4]],L('#d9921c'));line(-8,-36,6,4,'#fff3b8',4)}
  else if(k===2){box(-60,-7,120,14,L(THEP2),5);box(-60,-7,120,6,L(THEP3),3);box(36,-16,16,32,L(CT),4)}
  else if(k===3){path('M-38-34H26L42-8L30 34H-30L-44 4Z',L('#8ba0b2'));path('M-38-34H26L4 4L-44 4Z',L('#d5e2ea'));dot(-14,-14,8,MUC);dot(18,16,8,MUC)}
  else if(k===4){path('M-20-52L24-40L30 44L-6 54L-26 18Z',L('#9fcbe0'));path('M-20-52L24-40L-26 18Z',L('#e6f7ff'))}
  else if(k===5){path('M-34-34H-10V10H34V34H-34Z',L('#e9e2cd'));path('M-10 10H34V34H-6Z',L('#b3a98f'));dot(-22,-20,5,MUC);dot(22,22,5,MUC)}
  else{path('M-20-16L0-26L20-16V8L0 18L-20 8Z',L(THEP));path('M0-26L20-16V8L0 18Z',L(THEP2));dot(0,-4,9,MUC)}done()}
// ---------- XE HƠI nhìn nghiêng, gốc ở mặt đường, dài khoảng 420 ----------
function xeHoi(x,y,s,o={}){const {c='#2fa7a0',gi=0,lan=0,den=0,mat}=o,b=mix(c,'#a8653a',gi*.6);at(x,y,0,s);if(!o.nobong)softShadow(0,4,230,20,.35);
  path('M-206-44Q-214-104-160-112L-112-120Q-84-186-34-190H42Q92-186 128-122L176-112Q212-104 208-44Z',b);path('M-206-44Q-206-66-200-82H204Q210-66 208-44Z',dark(b,.28));path('M-100-122Q-76-172-32-174H-4V-122Z',gi?'#7f97a0':'#bfeaf5');path('M8-174H40Q80-172 110-122H8Z',gi?'#6b828c':'#93d3ea');line(2,-172,2,-60,dark(b,.3),4);path('M-150-108Q-60-118 60-118',lite(b,.35),6);box(26,-104,34,8,dark(b,.4),4);
  box(182,-100,26,24,den?'#fff6c0':'#cfc7ae',7);box(-210,-98,16,26,'#e2463a',6);if(gi)for(let i=0;i<12;i++)oval(-170+rand(i+3)*350,-60-60*rand(i+8),7+18*rand(i),5+8*rand(i+5),'#8a4a2a');
  for(const d of[-1,1]){at(d*122,-36+(gi&&d<0?10:0),lan);dot(0,0,44,MUC);dot(0,0,25,THEP);for(let i=0;i<5;i++){const a=i/5*TAU;line(0,0,cos(a)*22,sin(a)*22,THEP2,6)}dot(0,0,8,MUC);done()}if(mat)mat();done()}

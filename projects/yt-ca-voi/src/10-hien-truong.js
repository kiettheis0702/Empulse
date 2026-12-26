// ===== CHƯƠNG 1: HIỆN TRƯỜNG (lam biển – san hô, rồi phòng thám tử mù tạt – rêu)
function bangHienTruong(x0,x1,y,s){           // dây băng vàng đen, cá con kéo
  const N=30,py=x=>y+22*sin(x*.006+T*1.6)+(x-960)*-.035,L=[],R=[];for(let i=0;i<=N;i++){const x=lerp(x0,x1,i/N);L.push([x,py(x)-46]);R.unshift([x,py(x)+46])}
  g.beginPath();poly2([...L,...R]);fill('#ffd21f');clip(()=>poly2([...L,...R]),()=>{for(let x=-200;x<W+300;x+=150)if(abs(x-1010)>390)poly([[x,y-90],[x+60,y-90],[x-10,y+90],[x-70,y+90]],'#23203a')});
  return py}
function chum(x,y,a,len,w,c='#fff6b8',al=.5){g.save();g.translate(x,y);g.rotate(a);fade(al);poly([[0,-14],[len,-w],[len,w],[0,14]],hgrad(0,len,c,alpha(c,.35),alpha(c,0)));g.restore()}
function denPin(){at(8,0,-.1);box(-22,-11,40,22,'#2b3350',6);poly([[16,-11],[36,-20],[36,20],[16,11]],'#46527c');box(34,-20,8,40,'#fff2a8',4);done()}
const LICH=[['0',0],['50',.5],['80',1]];
const bongTuong=i=>layer('bong'+i,900,700,()=>{if(i===0)voi(400,690,1.15,{t:1.2,look:[.5,0]});else if(i===1)chuot(430,690,2.1,{t:1});else chuotDui(440,690,1.75,{t:1});g.globalCompositeOperation='source-in';g.fillStyle='#1c2a16';g.fillRect(-50,-50,1100,900);g.globalCompositeOperation='source-over'});
KZ.enter({'ca-voi-xanh':{type:'iris',x:960,y:540,len:.7},'mot-te-bao':{type:'zoom',x:900,y:600,len:.8},'van-boi':{type:'wipe',dir:'left',len:.6},'van-phong':{type:'iris',x:1180,y:560,len:.7},'nghich-ly-peto':{type:'zoom',x:960,y:850,len:.7}});
KZ.film({
'hien-truong'(s){
  const lo=s.on('hiện trường sạch bong',2.6,.2,inOut),mo=s.on('đáng ngờ',.5,.25),giat=outBack(clamp(s.hit('đáng ngờ')/.35));
  bienSau({c:['#0b3f94','#1277c0','#1fa9d8','#6fdfe8'],n:20});
  camera(lerp(-560+s.p*260,1650,lo),lerp(30,215,lo),lerp(1.22,.86,lo));
  caVoi(0,0,7,{amp:.35,sp:.12,look:[lerp(-.6,-1,mo),.35],shut:1-mo,mi:.22*(1-mo),smile:.4});done();
  dan(200,170,7,.5,'#ffcf5c',4,46);
  const x=lerp(560,500,lo)-giat*70+10*sin(s.t),y=lerp(590,610,lo)-giat*30,a=lerp(-.25,-.12,lo)+.12*sin(s.t*1.3)*(1-lo);
  chum(x+200,y+48,a,1100,250,'#fff6b8',.42*(1-mo*.6));
  glow(x+10,y-10,330,'#e6fbff',.18);
  domTT(x,y,1.55,{look:[lerp(.8,1,mo),lerp(.1,-.25,mo)],mood:mo,open:mo*.75,smile:.5,rh:[118,30],hold:denPin,mu:-.05-giat*.22});
  g.save();fade(.9);ring(x+4,y+4,262,'#e9fdff',8);curve(x-190,y-150,x-130,y-215,x-40,y-238,'#ffffff',13);g.restore();for(let i=0;i<5;i++){const k=frac(s.t*.45+i/5);ring(x-120+30*sin(i*2+s.t*2),y-270-k*300,9+8*rand(i),'#eafcff',4)}
  const k=s.on('vụ án',1.1,.7,inOut),fx=lerp(1560,2400,k);const py=bangHienTruong(-200,min(fx,2200),922);if(k<1)fish(fx+70,py(fx),1.9,{c:'#ff6b57',f:'#ffd24a'});at(985,py(985)+3,-.035);text(0,0,'HIỆN TRƯỜNG',76,{c:'#23203a',w:900});done();
  sanHo(130,1120,1.05,SH.c,3);sanHo(1800,1130,1.2,'#ff8fa0',5)},
'ca-voi-xanh'(s){
  const len=s.on('nặng tới',1.3,.3,inOut),nk=s.on('Con to',.5),ng=s.at('bằng khoảng')-.35,sd=s.on('hai nghìn',.5),WL=lerp(170,560,len);
  const lc=1-len;camera(lerp(960,1010,lc)+30*sin(s.t*.4)*lc,lerp(540,610,lc),lerp(1,1.26,lc));bg('#ff8f6b','#ffc08a','#ffe6b0');dot(1560,WL-120,150,'#fff3c9');glow(1560,WL-120,420,'#fff0b0',.6);clouds(7,{y0:WL-470,y1:WL-150,c:'#fff1dc',seed:9,s:.9});
  g.fillStyle=vgrad(WL,H,'#4fd3dd','#1fa9d8','#0f6fba','#0a3f8c');g.fillRect(-W,WL,W*3,H);
  clip(()=>g.rect(0,WL,W,H),()=>{lightShafts({y:WL-20,h:900,a:.2});hills(1000,'#0d4f9e',{seed:12,amp:60});dan(0,860,9,.55,'#ffb04d',11,70)});
  const lun=sin(clamp(s.hit('hai nghìn')/.5)*PI)*16,wy=lerp(600,640,len)+lun+8*sin(s.t*1.4),P0=caVoi(lerp(840,955,s.p),wy,1.66,{amp:lerp(.95,.4,len),sp:.3,look:[.2,lerp(.1,-.9,s.on('hai nghìn',.4))],mi:.3*sd,smile:lerp(.7,-.1,sd),
   tren(pt){if(s.t<ng)return;for(let r=2;r>=0;r--)for(let i=0;i<52;i++){const j=r*52+i,u=.27+.58*(i+.5*(r%2))/52,q=pt(u,-1),t0=ng+.9*rand(j*1.7)+.12*r,k=clamp((s.t-t0)/.75),e=1-pow(1-k,2);if(k<=0)continue;nguoiTi(q[0],q[1]-r*17+3-(1-e)*430,.66,j,{du:k<.96,gio:k<1||frac(j*.37+T*.5)<.4,r:(1-e)*.4*sin(T*5+j)})}}});
  g.save();fade(.14);clip(()=>g.rect(0,WL,W,H),()=>{g.fillStyle=vgrad(WL,H,'#5fdbe2','#1787c9');g.fillRect(0,WL,W,H)});g.restore();
  g.beginPath();for(let i=0;i<=40;i++){const x=i*W/40,y=WL+8*sin(i*.8+T*1.8);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#eafcff',9);
  if(len<1)bubbles(16,{a:.5*(1-len)});done();
  tag(430,205,'150 TẤN',{p:s.on('một trăm năm mươi',.45),size:78,b:'#1b4f9c'});tag(1330,205,'≈ 2.000 NGƯỜI',{p:sd,size:78,b:SH.d,r:.02})},
'mot-te-bao'(s){                                 // một ô vàng = phần tế bào của một người; máy lùi ra còn hơn nghìn ô lam
  const a=s.at('gấp ta cả nghìn'),b=s.at('Mà về lý'),ra=inOut((s.t-.7)/(a+.1)),vao=inOut((s.t-b+.2)/2),thuc=s.on('tế bào nào cũng',.6),nl=s.on('nổi loạn',.8,.1),Lg=Math.log;
  const z=exp(lerp(lerp(Lg(1.5),Lg(.15),ra),Lg(1.1),vao))+.5*s.on('nổi loạn',1.6,.1,inOut),ox=960-5*318,oy=540-2*276,cx=lerp(ox+40,960,smooth(ra*1.05)),cy=lerp(oy,540,smooth(ra*1.05));bg('#0f5fae','#1b86cf');
  camera(cx,cy,z,.05*sin(s.t*.4));const vx=1000/z+200,vy=580/z+200,song=(s.t-a+.6)*9000;
  for(let r=-13;r<=13;r++)for(let q=-20;q<=20;q++){const x=960+q*318+(r&1?159:0),y=540+r*276;if(abs(x-cx)>vx||abs(y-cy)>vy)continue;const m=r===0&&q===0,ta=r===-2&&q===-5,d=hypot(x-960,y-540),seed=r*13+q*5+80;if(m)continue;
    if(z<.42){const i=abs(seed)%3,w=hypot(x-ox,y-oy)-song,nh=ra>.5&&abs(w)<900?1-abs(w)/900:0;if(!ta){if(nh>0){g.save();fade(.55*nh);dot(x,y,182,'#c8f4ff');g.restore()}g.drawImage(layer('tb'+i,360,360,()=>tbHien(180,180,162,{seed:i*4+3,k:'lam',shut:1,t:1})),x-180,y-180);continue}}
    const day=nl*28*max(0,1-d/700),a2=atan2(y-540,x-960);
    tbHien(x+cos(a2)*day,y+sin(a2)*day,162,{seed,k:ta?'vang':'lam',mat:!ta,shut:thuc>.5?undefined:1,look:nl>.3?[-cos(a2),-sin(a2)]:[.6*sin(T*.8+seed),.2],mood:nl*(d<420?1:.4),smile:nl>.4&&d<420?-.5:.7,open:nl>.4&&d<420?.35:0});
    if(ta)folk(0,x,y+128,.92,{look:[.5+.4*sin(s.t*2),-.4*ra],bun:true,mood:ra>.2?1:0,open:ra>.3?.5:0,rh:[70,-120+20*sin(s.t*8)]})}
  const nb=1+.06*nl*sin(s.t*9)*exp(-max(0,s.hit('nổi loạn'))*.9);if(z<.42)tbHien(960,540,162,{seed:9,k:'lam',shut:1});else keNoiLoan(960,540,158*lerp(1,1.2,nl)*nb,{k:nl,gai:nl,tua:nl*.75,look:[sin(s.t*1.6)*nl,.1],cuoi:nl});done();
  const kb=bump(s.t,a-.5,a-.1,b-.1,b+.25);if(kb>0){const X=960+(ox-cx)*z,Y=540+(oy-cy)*z;ring(X,Y,44+8*sin(s.t*6),alpha('#ffffff',kb),8);tag(X-190,Y-96,'BẠN',{p:kb,size:64,b:'#d9822b'})}
  shock(960,540,s.hit('nổi loạn')-.1,{r:900,c:'#ffd0b8'});vignette(.35,'#0a2f73')},
'phep-tinh'(s){                                  // bản vẽ tính toán: mọi thứ ở đây là giả định
  stamp('giayxanh',0,0,W,H,()=>{g.fillStyle=vgrad(0,H,'#1f6fc4','#164f9f');g.fillRect(0,0,W,H);for(let i=0;i<49;i++)box(i*40,0,i%5?1.5:3.5,H,i%5?'#ffffff1c':'#ffffff38');for(let i=0;i<28;i++)box(0,i*40,W,i%5?1.5:3.5,i%5?'#ffffff1c':'#ffffff38')});
  const a=s.at('năm mươi tuổi'),b=s.at('tám mươi tuổi'),nam=s.t<a?lerp(0,50,smooth((s.t-.2)/(a-.2))):s.t<b?lerp(50,58,(s.t-a)/(b-a)):lerp(58,80,smooth((s.t-b)/.5));
  const nh=1;box(210,150,1400*nh,14,'#ffffff55',7);box(210,150,1400*nam/80*nh,14,SH.c,7);for(const[m,k]of[[0,0],[50,50/80],[80,1]])if(nam>=m-.01&&nh>.8){dot(210+1400*k,157,18,m?SH.c:'#fff')}
text(1780,157,'TUỔI',52,{c:'#ffffff'});
  for(const lop of[0,1])for(let i=11;i>=0;i--){const r=floor(i/3),q=i%3,x=385+q*605+10*sin(s.t*.8+r),y=338+r*196+7*sin(s.t*1.1+r*1.7+q),th=[44,12,69,27,74,36,63,49,20,40,66,77][i],m=smooth((nam-th)/3),v=lerp(.94,1,outBack((s.t-i*.05)/.4));
    at(x,y,0,v*.72);if(!lop){g.save();fade(.16);caVoi(14,18,.76,{lod:0,phase:i*1.3,mau:1,cm:'#0a2f73',shut:1});g.restore();caVoi(0,0,.76,{lod:1,phase:i*1.3,mau:m*.72,cm:'#c9d3e6',shut:m>.5?.45:undefined,smile:.6-m*1.2})}else if(m>0){glow(60,10,120*m,SH.c,.95);dot(60,10,(19+4*sin(s.t*6+i))*m,SH.c);at(60,-84,0,outBack(m)*.95);dot(0,0,40,SH.d);poly([[-14,30],[14,30],[0,62]],SH.d);text(0,2,'?',54,{w:900,qa:false});done()}done()}
  const mx=210+1400*nam/80;at(mx,157,0,nh);dot(0,0,74,'#fff');dot(0,0,62,SH.d);if(nh>.6)text(0,2,String(floor(nam)),62,{w:900});done();
  // bút chì của người tính
  const px=mx+50,py=lerp(20,96,smooth(s.t/.5));at(px+7*sin(s.t*7),py+4*cos(s.t*9),PI+.62);g.translate(0,110);poly([[0,-120],[-24,-70],[24,-70]],'#ffe0b8');poly([[0,-120],[-8,-103],[8,-103]],'#23203a');box(-24,-70,48,300,'#ffd24a');box(-24,-70,16,300,'#ffe58a');box(8,-70,16,300,'#e0a020');box(-24,230,48,26,'#cfd6e4');box(-24,256,48,46,'#ff8fa0',8);done()},
'van-boi'(s){
  const g0=s.at('đớp tôm'),k=bump(s.t,g0-1.1,g0-.15,g0+.35,g0+.95),v=smooth((s.t-g0+1.1)/2.2),nhai=s.t>g0+.9?1:0,sau=max(0,s.t-g0-.9);
  bg('#0a4a94','#1493c9','#58d8cf','#d6f58a');rays(300,-160,{n:16,a:.13,c:'#fff7b0',r:2200});hills(960,'#0c5f8f',{seed:5,amp:80});hills(1040,'#0a4274',{seed:9,amp:40});for(let i=0;i<4;i++)sanHo(1240+i*210,1110,.7+.3*rand(i),[SH.c,'#ffb04d','#ff8fa0'][i%3],i);
  const cx=lerp(60,600,smooth(s.t/g0))+200*smooth((s.t-g0+.3)/1.2),cy=lerp(690,560,v)+14*sin(s.t*1.3),rt=lerp(-.02,-.13,bump(s.t,g0-1,g0,g0+.8,g0+1.6));
  const jx=cx+790,jy=cy-20,eat=smooth((s.t-g0+.18)/.45);
  const ve=(front)=>{for(let i=0;i<64;i++){const x=1530+rand(i)*360-12*s.t,y=300+rand(i*3.3)*520+16*sin(s.t*2+i),e=smooth((s.t-g0+.32-.4*(x-1500)/400+.12*rand(i))/.42);if((e>.3)!==front)continue;const X=lerp(x,jx-110,e),Y=lerp(y,jy+130,e);if(e<.97)tom(X,Y,1.05*(1-e*.5),i,.2*sin(i))}};
  ve(false);const pX=lerp(1700+20*sin(s.t),jx-130,eat),pY=lerp(560+26*sin(s.t*1.2),jy+120,eat);
  const to=()=>{if(eat>.96)return;at(pX,pY,.18*sin(s.t*1.4)+eat*1.4,1-eat*.68);box(-150,-190,300,380,'#fffaf0',8);for(let i=0;i<6;i++)box(-116,-150+i*34,[190,140,220,170,110,200][i],10,'#9db4d4',5);line(-116,140,-116,66,'#1f6fc4',7);line(-116,140,120,140,'#1f6fc4',7);curve(-110,134,30,128,110,72,SH.d,10);done()};if(eat<.25)to();
  caVoi(cx,cy,1.7,{gape:k*1.05,rot:rt,look:[.7,lerp(0,-.3,k)],shut:nhai&&sau<1.3?.75:undefined,smile:nhai?1:.7,sp:.36});if(eat>=.25)to();ve(true);
  if(s.t>g0+.5&&s.t<g0+1.6)burst(cx+800,cy+40,s.t-g0-.5,{c:['#eafcff','#bff3ff'],n:20,r:260,size:18});
  const h=s.t-s.at('phép tính');if(h>-.3){const q=outBack((h+.3)/.7);const X=cx+500+max(0,h)*70+16*sin(s.t*2),Y=cy-250-max(0,h)*46,r=150*q*(1+.05*sin(s.t*9));dot(X,Y,r,'#ffffff30');ring(X,Y,r,'#ffffff',7);shine(X,Y,r,.8);at(X,Y,.4+h*.5,q*.5);box(-110,-140,220,280,'#fffaf0',8);curve(-80,90,10,86,80,20,SH.d,14);for(let i=0;i<4;i++)box(-80,-110+i*36,[150,110,160,90][i],12,'#9db4d4',5);done()}
  for(let i=0;i<3;i++){const z=s.t-s.at('Vẫn hát')-i*.28;if(z>0&&z<1.6){g.save();fade(1-z/1.6);ring(cx+810,cy-10,60+z*260,'#eafcff',9*(1-z/1.6)+2,-.8,.8);g.restore()}}bubbles(16,{a:.4})},
'van-phong'(s){
  const den=s.on('Vậy ai',.18,-.35),hx=s.at('nhận hồ sơ'),f=clamp((s.t-(hx-1.5))/1.5),dap=s.t-hx,Dv=s.on('Thám tử Đom',.9,.7,outBack),z=lerp(1.1,1,outCubic(s.t/2.5));
  camera(960,540+20*(z-1),z);phong();
  // bảng chứng cứ trống, chờ
  box(664,120,560,400,PT.go,8);box(682,138,524,364,'#d9a25a');for(let i=0;i<60;i++)dot(690+rand(i)*508,146+rand(i*3)*348,2.6,i%2?'#c48a44':'#e8b878');for(let i=0;i<4;i++)ghim(760+i*120,190+30*(i%2),i%2?'#2fb7a8':SH.c);
  // "ai?": bóng của ba nhân chứng lướt qua tường dưới ánh đèn
  if(s.t<hx-.7)[0,1,2].forEach(i=>{const k=(s.t-.1-i*.75)/1.35;if(k>0&&k<1){g.save();fade(.42*sin(k*PI)**.5);g.drawImage(bongTuong(i),lerp(560,1240,k)-450,770-700,900,700);g.restore()}});
  if(den<1){g.save();fade((1-den)*.55);g.fillStyle='#1f2a3a';g.fillRect(-200,-200,W+400,H+400);g.restore()}
  banLam(790);denBan(330,826,1.35,den);
  box(1530,730,150,96,'#c9503f',10);box(1548,700,18,40,'#fff3d6',3);box(1580,690,18,50,'#ffd24a',3);box(1612,704,18,34,'#2fb7a8',3);      // ống bút
  at(720,842);oval(0,8,86,18,'#00000033');path('M-56-70H56C56-10 40 6 0 6C-40 6-56-10-56-70Z',PT.kem);oval(0,-70,56,14,'#6b3a1c');ring(70,-40,24,PT.kem,12,-1.6,1.6);done();for(let i=0;i<3;i++){const k=frac(s.t*.35+i/3);g.save();fade(.5*sin(k*PI));curve(700+i*18,756-k*90,716+i*18+14*sin(s.t*2+i),730-k*90,700+i*18,700-k*90,'#fff6dd',9);g.restore()}
  if(Dv>0)domTT(lerp(2150,1390,Dv),lerp(300,560,Dv),1.7,{dir:-1,look:[lerp(.9,.6,f),lerp(-.2,.8,f)],lh:[-70,70],rh:dap>.15?[lerp(86,150,smooth((dap-.15)/.3)),lerp(50,120,smooth((dap-.15)/.3))]:[110,-10],open:.25*(dap>.1),mood:dap>0&&dap<.5?1:0});
  if(f>0){const px=lerp(350,1010,f),py=lerp(280,850,f*f)-sin(f*PI)*210,sq=dap>0?exp(-dap*7)*sin(dap*32)*.08:0;at(px,py,0,1+sq,1-sq);hoSo(0,0,lerp(.28,.86,f),lerp(-5.8,-.05,outCubic(f)),0,{bia(){line(-150,-40,150,-40,'#c98613',9);line(-150,0,90,0,'#c98613',9)}});done()}
  puff(1010,980,dap,{c:'#f4dca4',r:380,n:14,rise:20,dur:.9});motes(26,{c:'#fff3b0',a:.5,r:4});done();vignette(.3,'#1a2410')},
'nghich-ly-peto'(s){
  const t2=s.at('Tên của'),c=s.at('người chỉ ra')-.3,mo=s.on('Tên của nhà khoa học',.7,.2,inOut),ten=s.on('nghịch lý',.4,.3);
  const ban=()=>{const z=lerp(1.12,1.02,clamp(s.t/c));camera(960,560,z,-.015);
  stamp('mattban',-100,-100,W+200,H+200,()=>{g.fillStyle='#8a5728';g.fillRect(0,0,2200,1400);for(let i=0;i<7;i++){box(0,i*186,2200,182,i%2?'#93602e':'#855226');for(let j=0;j<5;j++)curve(0,i*186+20+j*34,1100,i*186+(j%2?6:50)+j*34,2200,i*186+24+j*34,'#6f4320',3)}});
  glow(300,100,900,'#ffe88a',.38);ring(1640,820,96,'#5d3817',10);
  hoSo(900,600,1.62,-.03,mo,{bia(){if(ten>0&&mo<.35){g.save();fade(ten);text(0,-58,'NGHỊCH LÝ',42,{c:'#7a2338',w:900});text(0,10,'PETO',62,{c:'#7a2338',w:900});g.restore()}},
   trong(){for(let i=0;i<7;i++)box(-236,-110+i*38,[180,230,150,210,190,120,200][i]*clamp(mo*2-1-i*.05+.3),9,'#d8cbb0',4)}});
  const q=i=>outCubic((s.t-t2-.15-i*.22)/.5);
  anh(lerp(900,560,q(0)),lerp(600,470,q(0)),440,350,-.1,(w)=>{g.fillStyle=vgrad(-170,170,'#0f6fba','#6fdfe8');g.fillRect(-250,-200,500,400);caVoi(0,-10,.4,{lod:1})},{p:q(0)});
  anh(lerp(900,1010,q(1)),lerp(600,430,q(1)),400,350,.06,()=>{g.fillStyle=vgrad(-170,170,'#ff9a4d','#ffe0a0');g.fillRect(-250,-200,500,400);box(-250,96,500,100,'#7fae5a');voi(-24,130,.44,{t:T})},{p:q(1)});
  anh(lerp(900,1340,q(2)),lerp(600,640,q(2)),320,330,.12,()=>{g.fillStyle='#ffd766';g.fillRect(-250,-200,500,400);box(-250,86,500,100,'#e3a92a');chuot(-14,116,.82)},{p:q(2)});
  const r=smooth((s.t-t2-.9)/1.3);if(r>0){const x=lerp(1050,1580,r),y=lerp(780,900,r);g.beginPath();g.moveTo(1050,756);g.bezierCurveTo(1150,1004,1330,794,x-10,y+46);pen(PT.chi,9);at(x,y,r*7);dot(5,8,62,'#00000033');dot(0,0,60,'#e3b06a');dot(0,0,50,PT.chi);for(let i=0;i<5;i++)ring(0,0,46-i*7,i%2?'#ff5b69':'#b81a30',4);dot(0,0,13,'#6b4320');done()}
  const tay=smooth((s.t+.35)/.6)*(1-smooth((s.t-t2-.6)/.5));if(tay>0){const hx=lerp(1480,1180,mo*.3),hy=lerp(1300,905,tay)-mo*380*(1-mo*.4);limb(1560,1300,hx,hy,330,330,1,'#1c4e80',64);dot(hx,hy,46,'#ffd9a0');dot(hx-34,hy-24,20,'#ffd9a0');dot(hx-44,hy+6,20,'#ffd9a0')}done()};
  // giảng đường 1977: bảng phấn, đường dự đoán dốc lên, dấu chấm thật nằm ngang
  const giang=()=>{const u=s.t-c,v1=smooth((u-.35)/1.1),v2=smooth((u-1.35)/1.7);camera(lerp(900,960,smooth(u/3)),lerp(500,540,smooth(u/3)),lerp(1.14,1,smooth(u/3)));
    bg('#d9772f','#e89a4a');for(let i=0;i<26;i++)box(i*80-60,-60,34,900,'#c4602299');box(-60,770,W+120,20,'#7a3a1c');box(-60,790,W+120,400,'#8f4a26');
    box(296,86,1330,640,'#7a4322',10);box(320,110,1282,592,'#2f6b57',4);for(let i=0;i<7;i++)oval(480+i*170,300+140*sin(i*2),150,26,'#ffffff0a',.4*i);
    line(430,610,1520,610,'#f3f7ea',8);line(430,610,430,170,'#f3f7ea',8);
    for(const[x,f]of[[560,()=>chuot(560,602,.3,{t:1})],[800,()=>folk(1,800,602,.34,{bun:false})],[1060,()=>voi(1045,602,.2,{t:1})],[1370,()=>caVoi(1370,556,.27,{lod:1,amp:.3})]])f();
    g.setLineDash([30,20]);g.beginPath();for(let i=0;i<=30*v1;i++){const k=i/30,x=470+k*1020,y=lerp(455,175,k*k);i?g.lineTo(x,y):g.moveTo(x,y)}pen('#ffe27a',11);g.setLineDash([]);
    const P=[[560,448],[800,436],[1060,444],[1370,432]];const ve=smooth((u-3.15)/.7),tx=lerp(500,1400,v2)+ve*440,ty=lerp(442+10*sin(u*7),900,ve);for(const[x,y]of P){const k=outBack((tx-x+30)/60);if(k>0){dot(x,y,24*k,SH.c);dot(x-6,y-7,8*k,'#ffd0c0')}}
    tag(1390,150,'DỰ ĐOÁN',{p:smooth((u-1.1)/.4),size:44,c:'#2f4a26',b:'#ffe27a'});
    at(250,330,-.05);box(-105,-130,210,270,'#fff6dd',6);box(-105,-130,210,70,SH.d,6);text(0,40,'1977',74,{c:'#7a2338',w:900});dot(0,-138,12,'#5a2a1a');done();
    // người giảng quay lưng, tay cầm phấn
    const lx=tx-190,bob=5*abs(sin(u*5));softShadow(lx,1010,150,26,.4);line(lx-46,960,lx-50,1180,'#3c2a4a',60);line(lx+46,960,lx+50,1180,'#3c2a4a',60);limb(lx+84,690-bob,tx,ty,150,150,-1,'#a85a3a',50);dot(tx,ty,25,'#ffcfa6');box(tx+6,ty-26,11,34,'#ffffff',4);
    at(lx,0);khoi('M-120 990C-140 760-110 640 0 636C110 640 140 760 120 990Z','#c0703f',{dx:-12,dy:-10});done();line(lx,700,lx,985,'#8f4a26',5);box(lx-28,600-bob,56,56,'#e8b088',10);limb(lx-88,700,lx-120,900,110,110,1,'#a85a3a',50);
    at(lx,548-bob);khoi('M-84 60C-104-40-70-104 0-106C70-104 104-40 84 60C50 86-50 86-84 60Z','#5b3a24',{dx:-10,dy:-12});done();for(let i=-2;i<3;i++)curve(lx+i*22,480-bob,lx+i*34,550,lx+i*30,618-bob,'#432818',5);
    // sinh viên hàng đầu
    for(let i=0;i<6;i++){const x=120+i*340,y=1010+(i%2)*26+4*sin(s.t*2+i);oval(x,y+130,150,110,['#e0a020','#2f8f8a','#8a4a7a'][i%3]);dot(x,y,82,['#3a2230','#6b3f22','#1f1a3a','#8a4a22'][i%4]);if(i%3===1)dot(x-60,y-60,36,'#6b3f22')}
    const gt=smooth((u-2.4)/.4);if(gt>0){limb(1120,1100,1140,lerp(1100,800,gt),180,180,1,'#8a4a7a',46);dot(1140,lerp(1100,800,gt),28,'#ffcfa6')}done()};
  const w=clamp((s.t-c)/.45);if(w<1)ban();if(w>0){g.save();if(w<1){const X=W*1.3*(1-inOut(w))-W*.3;g.beginPath();poly2([[X+300,0],[W+20,0],[W+20,H],[X,H]]);g.clip()}giang();g.restore()}vignette(.3,'#1c1408')},
'ton-trong'(s){
  const co=s.at('Có thể nhà'),o=s.at('Ở đây'),diu=smooth((s.t-.7)/.9),vao=smooth((s.t-co+.5)/1.8),lui=smooth((s.t-o+.75)/1.1),z=lerp(1,2.05,vao*(1-lui)),kin=inOut((s.t-o+.35)/1),chan=s.on('người mang',1.5,.3);
  bg('#2b2f6b','#6a4a8f','#e8838a','#ffc79a');dot(420,560,120,'#ffe3b8');clouds(5,{y0:120,y1:420,c:'#f3a6a8',a:.6,seed:14,sp:.002});
  camera(lerp(960,1120,min(1,(z-1)*1.4)),lerp(540,560,min(1,(z-1)*1.4)),z);city(900,{c:'#54427f',h:430,n:13,seed:4,lit:.35,win:'#ffd98a'});
  box(690,150,900,1100,'#c46a6b');box(1450,150,140,1100,'#a9525c');box(660,120,960,46,'#8f4358');for(let r=0;r<9;r++)for(let q=0;q<11;q++)if(rand(r*13+q)<.3)box(712+q*80,190+r*104,54,16,'#d88180',3);
  for(const[x,y]of[[740,170],[1380,170],[750,820],[1330,820]]){box(x-10,y-10,180,200,'#f0d0b0',5);box(x,y,160,180,'#3d3768');box(x+76,y,8,180,'#f0d0b0')}
  box(870,330,500,430,'#f7dcb8',8);box(890,350,460,390,'#ffd58a');glow(1120,560,520,'#ffd98a',.35+.25*diu);
  clip(()=>g.rect(890,350,460,390),()=>{g.fillStyle=vgrad(350,740,'#ffc46b','#ffe3a3');g.fillRect(890,350,460,390);box(940,380,90,110,'#e58a5c',4);path('M950 480L978 430L1000 462L1012 446L1024 480Z','#fff1c4');line(1270,350,1270,420,'#8f4358',5);path('M1224 446Q1230 404 1270 402Q1310 404 1316 446Z',SH.c);glow(1270,456,130,'#fff6cf',.8);
    box(920,590,400,200,'#5f9a86',44);box(940,560,170,150,'#6fae98',36);box(1130,560,170,150,'#6fae98',36);
    // một người choàng chăn cho người kia, rồi tựa đầu
    const nga=.12*chan;folk(2,1050,770,1.05,{pose:'sit',look:[.5,lerp(.1,.5,chan)],smile:.75,lean:nga,rh:[62,-36],lh:[-30,-20],bun:false,shut:chan>.9?.8:undefined,c:{hair:'#d9596e',top:'#8f7be0'}});
    if(chan>0){g.save();fade(min(1,chan*3));khoi(`M${round(1120-86*chan)} ${round(694-20*chan)}C${round(1110-60*chan)} 640 1100 636 1130 650L1140 760H${round(1120-110*chan)}Z`,'#ffb13d',{dx:-4,dy:-5});for(let i=0;i<3;i++)line(1040+i*30,690+i*4,1036+i*32,752,'#e07f2f',6);g.restore()}
    folk(1,1205,770,1.05,{dir:-1,pose:'sit',look:[.5,.2],smile:.8,lean:nga*.8,rh:[lerp(60,118,sin(chan*PI)*.6+chan*.4),lerp(-36,-70,chan)],lh:[-30,-30],bun:false});
    box(900,690,440,120,'#e8a05a',30);for(let i=0;i<7;i++)box(930+i*60,690,26,120,'#f4bd74');box(880,722,480,40,'#7fc0a6',18);
    box(1268,664,44,44,'#fff6e6',6);ring(1316,684,12,'#fff6e6',6);for(let i=0;i<2;i++){const k=frac(s.t*.4+i/2);g.save();fade(.7*sin(k*PI));curve(1280+i*16,656-k*50,1290+i*16+8*sin(s.t*3),640-k*50,1282+i*16,622-k*50,'#fff',5);g.restore()}});
  box(890,448,460,12,'#f7dcb8');for(const x of[1036,1192])box(x,350,12,98,'#f7dcb8');box(846,744,548,34,'#fbe7cb',6);for(let i=0;i<9;i++){const x=876+i*62;line(x,744,x+6*sin(s.t+i),706,'#3d8f5f',6);dot(x+6*sin(s.t+i),700,14,i%2?'#ff8fa0':'#ffd24a')}
  // khung cửa sổ và rèm phòng thám tử; rèm khép lại, trả họ sự riêng tư
  if(kin>0){g.save();fade(kin);glow(1110,540,430,'#ffd98a',.5);g.restore()}
  const rem=(d)=>{const x0=d<0?-60:W+60,mep=d<0?lerp(230,975,kin):lerp(W-230,945,kin);poly([[x0,0],[mep,0],[mep-d*-14*sin(s.t*2),470],[lerp(d<0?60:W-60,mep,kin),960],[x0,960]],kin>.02?hgrad(min(x0,mep),max(x0,mep),PT.toi2,'#4d6a35',PT.toi2,'#567539',PT.toi2,'#567539'):PT.toi);for(let i=1;i<7;i++){const x=lerp(x0,mep,i/7);curve(x,0,x+16*d,480,lerp(lerp(x0,d<0?60:W-60,i/7),x,kin),960,'#1c2a18',9)}};rem(-1);rem(1);if(kin>.6)glow(1110,520,420,'#ffcf7a',.42*kin);
  box(-60,-60,W+120,106,PT.go2);box(-60,950,W+120,240,'#7a4c22');box(-60,950,W+120,20,'#a96d35');
  // chân dung nghi phạm: một tế bào, không phải một con người
  const np=outBack((s.t-s.at('kẻ bị điều tra')+.2)/.6);if(np>0){at(1130,1010+(1-np)*760,-.02);box(-290,-690,580,600,'#00000035',10);box(-300,-706,580,600,'#f3e6c4',10);for(let i=0;i<7;i++)box(-300,-660+i*78,580,5,'#c9b88a');line(-120,-110,-150,40,PT.go2,20);line(110,-110,140,40,PT.go2,20);const sx=s.on('không bao giờ',.6,-.3);keNoiLoan(-10+sx*70+sx*5*sin(s.t*30),-440+sx*26,150-sx*34,{look:[-.9,.1],cuoi:.5*(1-sx),tua:.5,gai:1-sx*.6});khoi('M-190-226H170V-130H-190Z','#23203a',{dx:-3,dy:-4});if(np>.7)text(-10,-176,'TẾ BÀO',68,{c:'#ffe0b0',w:900});done()}
  denBan(1640,985,1.0,lerp(lerp(1,.25,diu),1.2,kin));const ch=smooth((s.t-o)/.8);
  const xet=s.on('không bao giờ',.8,.1);domTT(lerp(395,470,ch)+xet*200,lerp(770,740,ch)-xet*60,1.45,{look:[lerp(.8,.9,ch),lerp(-.2,-.05,ch)],smile:.35,mood:ch>.5?-.4:0,glow:lerp(.8,.35,diu)+.4*ch,fly:.35,rh:[lerp(60,122,ch),lerp(64,6,ch)],lh:[-60,64],mu:-.05,hold(){if(ch>.6)kinhLup(50)}});done();vignette(.3,'#1b1440')}
});

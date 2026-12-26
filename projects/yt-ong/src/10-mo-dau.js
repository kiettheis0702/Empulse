// ---------- CHƯƠNG 1: NGƯỜI MỚI NHẬN VIỆC ----------
const loaiTo=(i,j,r)=>j<3&&r<.75?'mat':r<.12?'phan':r<.3?'nap':'trong';
function bayThu(n,o={}){const {t=T,x=1360,y=340,R=1500,seed=1,s0=.12,s1=1.5,from=0,dur=1.6}=o;for(let i=0;i<n;i++){const a0=from+rand(seed+i)*(o.trai??3),q=(t-a0)/dur;if(q<=0||q>=1.05)continue;const a=rand(seed+i*3)*TAU,e=q*q*.75+q*.25,px=x+cos(a)*R*e+(960-x)*e,py=y+sin(a)*R*.62*e+(560-y)*e+60*sin(q*6+i);phongBi(px,py,lerp(s0,s1*(.6+.7*rand(seed+i*7)),e),a+q*4*(rand(i)-.5),{lat:t*(4+5*rand(i*2))+i,c:['#fff1d0','#ffe3b0','#ffffff'][i%3]})}}
KZ.film({
'trong-rong':s=>{
  const di=s.at('gone'),dem=seg(s.t,di*.35,di+.5),z=s.on('No goodbye',.9,.45,inOut),z1=s.on('No bodies',.7,.35,inOut),[ox,oy]=tamO(8,5,88,-90,-110);camera(lerp(lerp(970,960,s.p),ox+30,z),lerp(lerp(570,760,z1),oy+10,z),lerp(lerp(1.16,1.04,outCubic(s.t/3))+.16*z1,3,z),-.015);
  g.drawImage(tangOng('mo',2100,1300,88,loaiTo,TONG.sang),-90,-110);
  // khung gỗ
  box(-200,-130,2400,150,'#a8571f');box(-200,-10,2400,30,'#7a3a1e');for(let i=0;i<9;i++)box(-100+i*260,-60+rand(i)*30,140,6,'#c9762a',3);box(-200,1010,2400,260,'#8a4420');box(-200,1010,2400,26,'#c9762a');
  glow(1900,380,900,'#fff0b0',.55);
  phuSang('#2a0a2e',.42*dem);
  // cái đinh trống: không lời nhắn
  at(560,150,-.05);box(-164,-96,340,216,'#2a0a2e66',12);box(-170,-104,340,216,'#c9762a',12);box(-154,-88,308,184,'#ffcf7d',8);for(let i=0;i<6;i++)dot(-120+i*48,-60+rand(i)*120,3,'#c9762a');poly([[-30,-64],[34,-66],[28,-34],[12,-44],[2,-22],[-12,-40],[-26,-26]],'#fff6e0');dot(2,-62,13,'#f2476a');dot(-2,-66,5,'#fff');done();
  // con ong non duy nhất
  const b=s.on('No goodbye',.6,.2,outBack);
  // đàn ong bị hút về phía cửa
  for(let i=0;i<190;i++){const x=rand(i)*1960-20,y=60+rand(i*3.3)*930,td=di*.1+(1-x/2000)*di*.55+rand(i*7)*.5,q=clamp((s.t-td)/.75),r0=rand(i*9)*TAU+.5*sin(s.t*3+i);if(q>=1)continue;
    const e=q*q,p=quad([x,y],[lerp(x,1900,.35),y-260*rand(i*5)],[2150,360],e);ongS(p[0]+(q?0:4*sin(s.t*9+i)),p[1],(.62+.2*rand(i*4))*(1+e*.7),q>0?lerp(r0,1.45,min(1,q*4)):r0,{ph:floor(max(0,s.t)*18+i)%2&&q>0})}
  if(s.t<di+.5)for(let i=0;i<16;i++){const q=frac(rand(i)+s.t*1.6);g.save();fade(.35*(1-dem));box(lerp(-200,1900,q),120+rand(i*3)*800,260,5,'#fff6cf',3);g.restore()}
  if(b>0){clip(()=>poly2(hexP(ox,oy+3,70)),()=>{box(ox-90,oy-90,180,180,'#5c2417');at(ox-6,oy+lerp(95,14,b),0,1.02);dauOngNon(s);done()});}
  // đèn pin đi ba nhịp
  const k1=s.on('No bodies',.5,.3),k2=s.on('No goodbye',.5,.3),lx=lerp(lerp(560,900,k1),ox,k2),ly=lerp(lerp(150,980,k1),oy,k2),don=s.on('No note',.4,.25);
  if(k1>0&&k2<1){g.save();fade(.5*k1*(1-k2));oval(900,1060,420,34,'#ffdf9e');g.restore();for(let i=0;i<9;i++)dot(620+i*70+20*rand(i),1052+14*rand(i*3),4+3*rand(i),alpha('#ffc27a',k1*(1-k2)))}
  if(don>0)denPin(lx,ly,lerp(1100,lerp(480,210,k2),don),.6*don);done()},
'con-nguyen':s=>{
  const a=s.on('The babies',.9,.45,inOut),b=s.on('And the boss',.9,.45,inOut),cx=960+1760*a+1760*b+30*s.t;camera(cx,540,1.04+.05*sin(s.p*3)+.6*a*(1-b)+.55*b*(1-s.on('almost nobody',1.1,.4,inOut)));
  g.drawImage(tangOng('mat',1860,1250,104,(i,j,r)=>r<.14?'phan':'mat',TONG.sang),-60,-90);
  g.drawImage(tangOng('nhi',1860,1250,104,(i,j,r)=>r<.2?'nap':'trong',TONG.tre),1700,-90);
  g.drawImage(tangOng('vua',2500,1250,104,(i,j,r)=>r<.1?'nap':'trong',TONG.cham),3460,-90);
  // mật chảy
  glow(700,300,700,'#fff3b0',.5);
  for(let i=0;i<7;i++){const x=120+i*270,L=(230+480*rand(i*3))*(.5+.5*smooth((s.t+i*.2)/2.2)),w=40+46*rand(i*4);g.beginPath();g.moveTo(x-w*1.8,-90);g.bezierCurveTo(x-w,-20,x-w*.7,L*.5,x-w*.7,L);g.arc(x,L,w*.72,PI,0,true);g.bezierCurveTo(x+w*.7,L*.5,x+w,-20,x+w*1.8,-90);g.closePath();fill('#ffab1f');g.save();fade(.9);curve(x-w*.35,20,x-w*.3,L*.6,x-w*.3,L-6,'#ffe9a0',9);g.restore();dot(x,L,w*.72,'#ffb733');dot(x-w*.25,L-w*.2,w*.18,'#fff8dc');
    const q=frac(s.t*.45+rand(i*5));oval(x,L+30+q*q*700,w*.3,w*.42,'#ffab1f')}
  // trẻ trong nôi
  const c=max(0,s.hit('The babies'));for(let j=0;j<8;j++)for(let i=0;i<11;i++){if(rand(i*7.3+j*31.7)<.2)continue;const[x,y]=tamO(i,j,104,1700,-90);if(x<1750||x>3500)continue;auTrung(x-6,y+8,.86,{rot:(rand(i*3+j)-.5)*1.2,sd:i*2+j,ngu:rand(i+j*9)<.45&&frac(s.t*.2+rand(i))<.8,ha:rand(i*5+j)>.72?abs(sin(s.t*5+i)):0,c:rand(i+j)<.5?'#fff6e2':'#ffe9cf'})}
  // sếp
  const u=s.t-s.at('And the boss'),kg=s.on('almost nobody',.4,.1),gx=4390;glow(gx,520,760,'#ffd27a',.45);
  const nh=u<1.4?.6:kg>0?(sin(max(0,s.hit('almost nobody'))*3.4)>0?1:-1.4):-.8;ong(gx-40,600,2.35,{k:LOAI.chua,nhin:[nh,.1],ha:kg>0?.8*abs(sin(s.t*6)):0,cuoi:.1,may:kg,mu(){at(4,-46,-.12);path('M-34 0L-40-44L-18-22L0-54L18-22L40-44L34 0Z','#ffd84d');box(-34,-6,68,14,'#ffb02e',4);for(const d of[-40,0,40])dot(d,d?-46:-56,7,'#ff5c7a');done()}});
  if(kg>0)for(let i=0;i<3;i++){const q=frac(s.t*.8+i/3);g.save();fade((1-q)*kg);ring(gx+175,560,60+260*q,'#ffe9a0',9,-.7,.5);g.restore()}
  ong(gx-560,860,.95,{dir:1,nhin:[.8,-.6],cuoi:-.2,may:.6,sd:2});ong(gx+470,900,.85,{dir:-1,nhin:[.8,-.6],cuoi:-.2,mi:.2,sd:4});
  done();vignette(.35)},
'mua-dong':s=>{
  const b=s.on('A few of them',.8,.4,inOut),t2=s.at('hive after hive');
  if(b<1){const m=smooth((s.t-t2+.6)/2.6),cx=960+1500*m;camera(cx,540,1.03);
   box(-300,-200,5000,1500,vgrad(-100,760,'#7f8fd6','#c9b4e8','#ffd3d0'));dot(cx+420,250,90,'#fff4e0');glow(cx+420,250,330,'#fff0dc',.6);
   for(let i=0;i<9;i++)poly([[i*620-500+m*500,720],[i*620-160+m*500,430+90*rand(i)],[i*620+240+m*500,720]],'#a99bd8');
   for(let i=0;i<16;i++){const x=i*300-300+m*260;at(x,740,0,.75+.4*rand(i));for(let j=0;j<3;j++)poly([[-90+j*18,-40-j*70],[0,-190-j*70],[90-j*18,-40-j*70]],j%2?'#8f86c8':'#7d76bd');poly([[-54,-250],[0,-330],[54,-250],[20,-262],[-14,-240]],'#fff');done()}
   box(-300,730,5000,700,vgrad(730,1080,'#f4f0ff','#c8cdf4'));for(let i=0;i<18;i++)oval(i*280-200,800+rand(i)*180,160,16,'#ffffff');
   const mx=[700,1330,1960,2590,3220],di=min(1,max(0,(s.t-t2+.5)/2.4));
   mx.forEach((x,i)=>{const mo=i===0?outBack((s.t-.35)/.5):outBack((s.t-(t2-.25+(i-1)*.55))/.45);thungOng(x,960,1.35,{c:['#ffd35c','#8fd8ff','#ff9db4','#9be3a8','#ffb36b'][i],c2:'#fff1d0',mo,sang:0,tat:.12*mo,sd:i});box(x-150,968-1.35*40,300,0,'#fff');
     const h=i===0?s.t-.5:s.t-(t2-.1+(i-1)*.55);if(h>0&&h<1.6){puff(x,560,h,{c:'#ffffff',r:130,dur:1.5,seed:i});for(let q=0;q<2;q++)text(x+30*q,470-120*h-q*36,'?',90+20*q,{c:'#5b4a9a',w:900,qa:false})}});
   nguoiNuoi(lerp(1010,3060,di),1000,1.62,{dir:-1+2*(di>0&&di<1?1:0),di:di>0&&di<1?di*7:0,L:[-70,40],R:di>0&&di<1?[70,60]:[96+10*sin(s.t*3),-20],buon:1,cui:di>0&&di<1?0:-.08});
   for(let i=0;i<60;i++){const q=frac(rand(i)+s.t*.13*(1+rand(i*2)));dot(cx-1000+rand(i*3)*2000+30*sin(s.t+i),q*1100-20,4+5*rand(i*5),'#ffffff')}done()}
  if(b>0){g.save();fade(b);const u=s.hit('A few of them');camera(960,540,lerp(1.12,1,smooth(u/3)));bg('#2b2f78','#4a4aa8','#8a7fd0');stars({n:60,a:.6});for(let i=0;i<5;i++)poly([[i*520-300,330],[i*520+20,120+70*rand(i)],[i*520+420,330]],'#4a4698');box(-300,320,2600,1000,vgrad(320,1080,'#8f93dc','#dfe2ff'));
   let n=0;for(let j=0;j<5;j++)for(let i=0;i<9;i++){const z=.3+j*.115,x=960+(i-4)*(150+j*62)+(j&1?50:0)*z,y=400+j*j*17+j*88,ro=rand(i*3.1+j*11),tt=.1+ro*1.7,off=(i===6&&j===2)?0:smooth((u-tt)/.25);thungOng(x,y,z,{c:'#ffd35c',c2:'#ff9d5c',tat:off,sang:1,mo:0});if(off<1)glow(x,y-24*z,120*z,'#ffc64d',.8*(1-off));if(u>tt&&u<tt+.8)puff(x,y-250*z,u-tt,{c:'#cfd3ff',r:60*z,dur:.8,n:5})}
   for(let i=0;i<60;i++){const q=frac(rand(i)+s.t*.12);dot(rand(i*3)*2000-40+30*sin(s.t+i),q*1100-20,3+5*rand(i*5),'#ffffff')}done();g.restore()}},
'van-phong':s=>{
  const mo=s.on('You are',1.1,.2,inOut),qd=s.on('for every bee',1,.3,inOut);
  camera(lerp(960,560,qd),lerp(540,600,qd),lerp(lerp(.96,1,mo),2.35,qd));phong({});
  // quả địa cầu với đàn ong
  const h=max(0,s.hit('for every bee'));glow(560,640,300*qd,'#fff0a0',.6);const vong=(tr)=>{for(let i=0;i<16;i++){const a=i/16*TAU+s.t*1.1,z=sin(a);if((z>0)!==tr)continue;const k=outBack((h+.35-i*.05)/.4);if(k<=0)continue;ongS(560+cos(a)*200*k,640+z*48+14*sin(a*3+i),.36*k*(1+.25*z),cos(a+PI/2)>0?1.4:-1.4,{ph:floor(max(0,s.t)*16+i)%2,k:Object.values(LOAI)[i%7]})}};
  vong(false);quaDia(560,640,110);vong(true);done();
  // cánh cửa: tay đẩy
  if(mo<1){const k=1-mo;at(0,0,0,1);const x0=-40-2000*mo*mo*.15;g.save();g.beginPath();g.rect(-10,-10,2000*max(.02,k),1100);g.clip();const w=1960*k;box(-10,-10,w+20,1100,'#f2764a');at(0,0,0,k,1);box(120,70,1680,1100,'#d95c38',20);box(150,100,1620,430,'#bff3ea',14);clip(()=>g.rect(150,100,1620,430),()=>{for(let i=0;i<7;i++){const q=frac(s.t*.22+rand(i));g.save();fade(.22);ongS(100+q*1750,170+rand(i*3)*300+30*sin(s.t*4+i),.8,1.5,{ph:floor(max(0,s.t)*16+i)%2});g.restore()}});path('M300 100H700L420 530H150V330Z','#ffffff55');path('M900 100H1050L770 530H620Z','#ffffff44');
     if(k>.6){text(880,310,'HUMAN\nRESOURCES',120,{c:'#0f5f66',w:900,lh:1.05,line:1.08})}at(1500,320,.1+.05*sin(s.t*3),.95);hex(0,0,120,'#ffb42a');oval(0,24,34,62,'#5b2620');for(const d of[-1,1])oval(d*52,-14,46,24,'#fff6e0',d*.45);box(-34,14,68,14,'#ffd35c');box(-32,46,64,13,'#ffd35c');done();
     box(150,600,1620,600,'#e36a42',14);dot(1690,680,46,'#ffd35c');dot(1680,668,28,'#fff0b0');done();g.restore();done();
     const dn=smooth(s.t/.9);tayBan(lerp(1500,1360,dn)*k+200*mo-30*bump(s.t,.9,1.3,1.6,2),lerp(1150,800,dn)+500*mo,1.6,-.12,{mo:.8})}
  },
'mo-cua-so':s=>{
  const u=s.hit('opens the window'),mo=u<-.15?0:elastic((u+.15)/.9),so=smooth((u-.1)/.6),R=u>0?shake(14*(1-smooth(u/2.2)),s.t):[0,0];
  camera(960+R[0]+lerp(0,170,seg(s.t,.6,s.at('opens the window'))),540+R[1]-lerp(0,60,seg(s.t,.6,s.at('opens the window'))),lerp(1,1.22,seg(s.t,.6,s.at('opens the window')))-.17*so);
  phong({mo:min(1.1,mo),giua(){}});
  // người mở: con đom đóm bưu tá
  const v=s.on('somebody',.6,.3,outBack);if(v>0&&u<1.1){clip(()=>g.rect(1070,110,590,500),()=>{const y=lerp(760,430,v)+so*260;dom(1365,y,.85,{look:[0,.3],smile:1,open:u>-.2?.6:.1,lh:u>-.3?[-150,-10]:[-60,-10],rh:u>-.3?[150,-10]:[60,-10],hat(){box(-62,-134,124,26,'#f2476a',10);path('M-52-130C-50-184 50-184 52-130Z','#ff6f8a');hex(0,-152,15,'#ffd84d')}})});}
  quaDia(560,640,110);
  // tay gõ nhịp rồi giật lên
  const g1=min(1,max(0,u+.02)*5);const tp=u<0?max(0,sin(s.t*7))*10:0;tayBan(700,900-110*g1,1.1,.2-.25*g1,{mo:g1});tayBan(1130,900-tp-110*g1,1.1,-.2+.25*g1,{f:-1,mo:g1});cocCaPhe(1440,870,1.05,{rot:u>0?.12*sin(u*18)*exp(-u*2):0});
  if(u>-.05){bayThu(150,{t:u,from:0,trai:2.6,dur:1.25,seed:4});g.save();fade(.3*so*(1-smooth((u-1.5)/1)));rays(1365,360,{n:18,r:1800,a:.5,sp:.05});g.restore()}done()},
'don-nghi':s=>{
  bg('#ff7a59','#ffb347','#ffe08a');rays(960,520,{n:20,r:1500,a:.18,sp:.02});
  for(let i=0;i<46;i++){const z=.35+.5*rand(i),q=frac(rand(i*3)+s.t*.16*(1+z));phongBi(rand(i*5)*2100-90,-120+q*1350,z,rand(i)*6+s.t*(rand(i*2)-.5)*2,{lat:s.t*2+i,c:i%2?'#fff1d0':'#ffdca0'})}
  const k=s.on('all say',.9,.5),v=s.on('I quit',.35,.12,outBack);
  [[300,330,-.16],[1620,320,.14],[310,860,.1],[1610,860,-.12]].forEach(([x,y,r],i)=>{const q=outBack(k*2.2-i*.35);if(q<=0)return;giay(lerp(960,x,q),lerp(1400,y,q)+8*sin(s.t*3+i),.62,r+.03*sin(s.t*2+i),{chu:'I QUIT',size:104,dong:4,p:q,nen:'#ff9a4a'})});
  const e=outCubic(s.t/.7);giay(960,lerp(1500,540,e),1.12+.42*v,-.04+.02*sin(s.t*2),{chu:v>0?'I QUIT':'',size:120,dong:5,nen:'#ff9a4a',lem:0});
  // núi thư dâng lên
  for(let i=0;i<54;i++){const q=smooth((s.t-rand(i)*2.4)/.5),x=rand(i*7)*2100-90,y=1130-60*rand(i*3)-90*abs(x/960-1);if(q>0)phongBi(x,lerp(400,y,q*q),.8,rand(i*9)*2-1,{c:i%2?'#fff1d0':'#ffe3b0'})}},
'bon-muoi':s=>{
  const a=s.at('From the spring'),b=s.at('the spring of twenty twenty-six',1),n=seg(s.t,a,b+1.1,x=>clamp(x)),m=s.on('about forty',.6,.2),f=smooth(s.t/1.6);camera(960,lerp(560,540,f),lerp(1.1,1,f));
  // bốn mùa quay một vòng: 0 xuân, 1 hạ, 2 thu, 3 đông, 4 xuân
  const mu=n*4,i0=min(3,floor(mu)),k=smooth((mu-i0-.55)/.45),C=[['#bff0ff','#ffe3f0','#8ddc74','#5bbd63','#ffa6cf'],['#4fc4ff','#d5f7ff','#5ccf62','#2fa65a','#2fae5e'],['#ffb35c','#ffe3a8','#e8b84a','#c98a35','#f2693c'],['#8fa3e0','#e6e4ff','#eef1ff','#cfd6f5','#dfe6ff'],['#bff0ff','#ffe3f0','#8ddc74','#5bbd63','#ffa6cf']],M=q=>mix(C[i0][q],C[i0+1][q],k);
  bg(M(1),M(1),M(0));const sa=lerp(-2.6,-.55,frac(n*4*.999)),sx=960+cos(sa)*1050,sy=760+sin(sa)*640;dot(sx,sy,74,'#fff3b8');glow(sx,sy,320,'#fff3b8',.6);clouds(5,{y0:80,y1:300,sp:.02});
  hills(610,M(2),{amp:50,seed:3});for(let i=0;i<8;i++){const x=i*270+20+60*rand(i),s1=.62+.2*rand(i*3),tr=i0+k;at(x,650+16*rand(i),0,s1);path('M-16 0L-9-170H9L16 0Z','#7a4a5a');const la=M(4);if(!(i0===3&&k<.5)&&!(i0===2&&k>.6)){dot(-58,-200,70,dark(la,.16));dot(60,-190,64,dark(la,.22));dot(0,-250,92,la);dot(-30,-280,46,lite(la,.25))}else{curve(0,-120,-40,-180,-70,-240,'#7a4a5a',11);curve(0,-120,40,-190,60,-260,'#7a4a5a',11);line(0,-150,0,-280,'#7a4a5a',11);dot(-70,-244,16,'#fff');dot(60,-262,16,'#fff')}done()}
  box(-300,700,2600,700,vgrad(690,1080,M(2),M(3)));
  if(i0===2||(i0===1&&k>.5))for(let i=0;i<24;i++){const q=frac(rand(i)+s.t*.3);oval(rand(i*3)*1950+60*sin(s.t*2+i),q*1000,13,7,['#f2693c','#ffc64d'][i%2],s.t*3+i)}
  if(i0===3||(i0===2&&k>.5))for(let i=0;i<50;i++){const q=frac(rand(i)+s.t*.25);dot(rand(i*3)*1950+30*sin(s.t*2+i),q*1080,6,'#fff')}
  const chet=[1,4,5,8];for(let i=0;i<10;i++){const j=floor(i/5),x=j?200+(i%5)*380:290+(i%5)*335,y=j?1020:742,sc=j?.98:.66,ci=chet.indexOf(i),h=s.t-s.at('about forty')+.1-ci*.28,off=ci<0?0:smooth(h/.3);thungOng(x,y,sc,{c:['#ffd35c','#ff9db4','#8fd8ff','#ffb36b','#b9a2ff'][i%5],c2:'#fff1d0',tat:off,rot:ci>=0&&h>0?.09*(i%2?1:-1)*elastic(h/.8):0,sang:off<.5,bay:off<.5?9:0,sd:i*3});if(ci>=0)puff(x,y-250*sc,h,{c:'#ffffff',r:110,dur:1,seed:i})}
  const nam=s.t<a-.1?0:1;if(nam&&m<=0)tag(960,112,n<.9?'SPRING 2025':'SPRING 2026',{p:n<.9?s.on('From the spring',.4):1,size:58,b:n<.9?'#1f9f92':'#f2476a'});
  if(m>0)bigNumber(960,190,'40%','',{p:s.on('forty percent',.45,.2),size:250,c:'#f2476a'});
  // tay gạt chồng thư khỏi khung
  if(s.t<a+.4){const q=inCubic((s.t-.5)/1.6);for(let i=0;i<40;i++){const x=rand(i*7)*2100-90,y=1060-rand(i*3)*620*(1-abs(x/960-1)*.7);phongBi(x+(x<960?-1:1)*1500*q*(.5+rand(i)),y+200*q,1.05,rand(i*9)*2-1+q*2,{c:i%2?'#fff1d0':'#ffe3b0'})}}done()},
'hai-nam':s=>{
  const w=s.t,A=s.at('Each time'),q1=smooth((w-.95)/.7),q2=smooth((w-A+.35)/.6),q3=smooth((w-s.at('more than')+.15)/.8),Z=lerp(lerp(lerp(4.6,1.75,q1),1.6,q2),1,q3);bg('#1a1550','#3a1f78');camera(lerp(lerp(lerp(446,470,q1),1470,q2),960,q3),lerp(lerp(lerp(560,690,q1),700,q2),540,q3),Z,lerp(.03,0,q1)-.03*q2*(1-q3));
  [0,1].forEach(d=>{clip(()=>poly2(d?[[1000,-60],[2000,-60],[2000,1140],[930,1140]]:[[-80,-60],[985,-60],[915,1140],[-80,1140]]),()=>{const x0=d?980:0;box(x0-80,-60,1100,700,d?vgrad(0,600,'#2a1a6e','#8a3f9a'):vgrad(0,600,'#141a5e','#3f5fb0'));for(let i=0;i<30;i++)dot(x0+rand(i+d*50)*980,rand(i*3+d)*380,2+2*rand(i),'#fff');moon(x0+(d?760:180),170,62);
     path(`M${x0-90} 520Q${x0+400} 400 ${x0+1100} 540V1200H${x0-90}Z`,d?'#5a2f86':'#2f4a96');path(`M${x0-90} 640Q${x0+500} 560 ${x0+1100} 660V1200H${x0-90}Z`,d?'#46256f':'#243a80');
     const t0=d?A-.1:.55;for(let i=0;i<20;i++){const j=floor(i/5),x=x0+(d?130:90)+(i%5)*178+(j%2)*30,y=610+j*132,ro=(i*7+d*3)%20,off=ro<11?smooth((w-t0-ro*.1)/.22):0;thungOng(x,y,.42,{c:d?'#ffb36b':'#ffd35c',c2:'#fff1d0',tat:off});if(off<1){glow(x,y-14,120,'#ffc64d',.75*(1-off))}}})});
  line(1000,-60,922,1140,'#ffd35c',12);const p1=clamp((q3-.72)/.28),p2=clamp((q3-.85)/.15);bigNumber(560,250,'55%','2023–24',{p:p1,size:190,c:'#ffffff'});bigNumber(1400,250,'56%','2024–25',{p:p2,size:190,c:'#ffffff'});done()},
});
// cái đầu của con ong non ló ra khỏi ô
function dauOngNon(s){const h=max(0,s.hit('No goodbye')),n=sin(h*3.2);at(0,18);xu(0,40,50,40,'#ffc66b',22,.12);done();for(const d of[-1,1])curve(d*14,-34,d*20,-60,d*34,-62+4*sin(s.t*4+d),'#7a3a1e',6);xu(0,0,47,44,'#5f2c18',20,.05);oval(0,0,45,42,'#8a4a26');oval(0,16,30,22,'#c97a3f');matOng(-19,-4,14,20,{nhin:[n,0],mk:'#8a4a26'});matOng(19,-4,14,20,{nhin:[n,0],mk:'#8a4a26'});line(-32,-34,-12,-38,'#4a1d12',5);line(32,-34,12,-38,'#4a1d12',5);curve(-9,25,0,20,9,25,'#4a1d12',5)}
KZ.enter({'con-nguyen':{type:'zoom',x:1290,y:520,len:.6},'mua-dong':{type:'push',dir:'left',len:.6},'van-phong':{type:'wipe',dir:'left',len:.6},'bon-muoi':{type:'cut'},'hai-nam':{type:'push',dir:'right',len:.5}});

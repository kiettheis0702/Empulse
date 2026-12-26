KZ.enter({'chi-dai':{type:'wipe',dir:'left',len:.6},khoai:{type:'iris',x:1180,y:900,len:.7},'may-gio':{type:'wipe',dir:'right',len:.6},'dong-ho':{type:'zoom',x:960,y:520,len:.8}});
KZ.film({
'sang-ay'(s){const tr=s.at('chảy ngược')-.55,L=s.t-tr,nn=smooth(L/.7),ph=s.t<tr?s.t*1.0:tr-(L*L*.9)/(1+L*.35)*1.6,h=s.on('Vậy khủng long',1.1,.25,inOut),z1=s.on('Chưa đầy',1.4,.3,inOut)*(1-h),lx=840+ph*64;
  const z=1.03+.5*z1+.12*h,cx=lerp(lerp(960,lerp(960,lx,.55),z1),1040,h),cy=lerp(lerp(540,735,z1),430,h);camera(cx,cy,z);
  rungXa('sang',{y:520,dx:-60+s.p*70,mt:[500,190,80]});lightShafts({n:7,a:.14,h:1000,c:'#fff3c0'});
  // dấu hiệu: một chấm sáng lạ trên trời, lớn dần
  {const q=smooth((s.t-.5)/1.2),R=(9+16*s.p+26*h)*q,X=1330-60*s.p,Y=128+36*s.p;glow(X,Y,R*7,'#fff6c8',.9*q);glow(X,Y,R*3,'#ffb04a',.9*q);spark(X,Y,R*(2.6+.3*sin(s.t*9)),'#ffffff',.1*sin(s.t*2));dot(X,Y,R*.8,'#fff');if(h>0)ring(X,Y,R*3.4+70*frac(s.t*.9),alpha('#ffffff',1-frac(s.t*.9)),5)}
  for(let i=0;i<3;i++)thanBay(lerp([1000,1750,2050][i],[250,1080,1500][i],s.p)-h*500*(i+1)*.5,[210,300,95][i],[.62,.44,.32][i],{dir:-1,v:.8+.2*i+h*.8});
  bo('sang',[[-300,640,1],[-100,632],[300,650],[760,636],[1200,652],[1700,630],[2200,644,1],[2200,820,1],[-300,820,1]]);coBo([[-100,632],[300,650],[760,636],[1200,652],[1700,630],[2100,640]],'sang',{n:16,h:40});for(let i=0;i<5;i++)duongXi(80+i*480,676,.5+.12*(i%2),{seed:i});
  // Ba Sừng đi tới bờ, cúi uống, ngẩng lên nhai, uống tiếp, rồi giật mình
  const di=clamp(s.t/1.7),uong=.64*(bump(s.t,1.5,2.1,3.2,3.6)+bump(s.t,4.6,5,tr,tr+.4)),dau=uong-.3*nn*(1-h)-.42*h;baSung(lerp(250,570,di),742,.98,{di:di<1?s.t*1.17:null,dau,nhai:bump(s.t,3.3,3.6,4.4,4.7)+(uong>.3?.5:0),look:h>0?[.7,-.9]:nn?[.4,.9]:[.5,.6],mood:nn*.9,open:.5*nn*(1-h)+.25*h});
  rua(1560,668,.8,{dir:-1,thut:h,di:s.t*.3});
  song(748,990,'sang',{pha:ph*1.3});if(uong>.3)for(let i=0;i<3;i++){const q=frac(s.t*.8+i/3);g.save();fade((1-q)*.9);g.beginPath();g.ellipse(960,800,30+120*q,6+18*q,0,0,TAU);pen('#fff',4);g.restore()}
  at(lx,868+6*sin(s.t*2.4),.06*sin(s.t*2)+nn*.14*sin(s.t*14),1.25);khoi([[-86,0,1],[-40,-26],[30,-26],[86,-4,1],[30,20],[-40,18]],PAL.sang.hoa);curve(-80,0,0,-10,80,-4,'#ffc2d2',5);at(8,-8);khoi([[-22,-4],[-10,-26],[14,-24],[26,-2]],'#3b4fb0');for(let i=0;i<3;i++)dot(-6+i*9,-14,3,'#ffe26a');dot(28,-10,8,'#2a1450');done();done();
  if(nn>0){for(let i=0;i<4;i++){const q=frac(s.t*.9+i/4);g.save();fade((1-q)*nn);g.beginPath();g.ellipse(lx,880,80+200*q,14+34*q,0,0,TAU);pen('#ffffff',5);g.restore()}for(let i=0;i<4;i++){const q=frac(s.t*.8+i/4),X=1700-q*1500;g.save();fade(.9*sin(q*PI)*nn);curve(X+90,790+i*46,X,772+i*46,X-90,790+i*46,'#ffffff',9);poly([[X-120,792+i*46],[X-80,774+i*46],[X-82,806+i*46]],'#ffffff');g.restore()}}
  datCan('sang',968,{seed:2,dx:40});duongXi(1700,1010,1.1,{seed:8});nam(1190,1014,.7);nam(1640,1022,.6,'#ffb02e');const mo=s.t%2.2<.9?sin((s.t%2.2)/.9*PI):0;chimDat(1250+190*smooth((s.t-2.2)/1.1),1012,1.35,{dir:s.t<2.2||nn>0&&h===0?-1:1,di:s.t>2.2&&s.t<3.3?s.t*2.5:null,mo:nn?-.35*h:mo*1.4,look:h?[.4,-.9]:nn?[.5,-.4]:[.4,.3]});
  khungLa('sang',outCubic(.45+s.t/1.5));motes(26,{c:['#fff7c0','#ffb3c8'],r:6});done()},

'chi-dai'(s){const V=2*92*1.17/.56/1.15,ts=s.at('dài mười hai mét')-.5,vv=s.t<ts?s.t:ts+(1-exp(-(s.t-ts)*3.2))/3.2,D=V*vv,x=min(-230+D,770+0*D),dx=max(0,D-1000),w=vv/1.15,st=smooth((s.t-ts-.25)/.6);
  const st2=frac(w*2),sh=s.t<ts+.3?exp(-st2*9)*9:0,[a,b]=shake(sh);const run=s.hit('Khủng long bạo')+.2;
  g.save();g.translate(a,b);rungXa('sang',{y:600,dx:dx+260,mt:[1500,230,80]});
  // đường vắng: ai cũng né
  const ch=smooth((s.t-.7)/1.6);baSung(1560-dx+520*ch,850,.72,{dir:-1,di:ch>0&&ch<1?-s.t*1.6:null,mood:.8,look:[.6,-.2]});
  datCan('sang',800,{dx,seed:5});duongXi(420-dx,850,1,{seed:2});duongXi(1500-dx*1,860,1.1,{seed:5});
  const f=[buocKL(w,92),buocKL(w+.5,92)],stf=[[62,0,0],[-44,0,0]],F=f.map((q,i)=>q.map((v,j)=>lerp(v,stf[i][j],st)));
  const gt=s.hit('đường vắng'),nh=bump(s.t,s.at('đường vắng')-.1,s.at('đường vắng')+.25,s.d,s.d+1);
  trex(x,982,1.17,{di:s.t<ts+.25?w:null,chan:s.t<ts+.25?null:F,look:st>.5?[.1,.45*nh]:[.5,.1],mood:.25-.5*nh,dau:.16*nh-.05*st,lid:.25*st,open:bump(s.t,.4,.7,1.3,1.7)*.9+nh*.35*abs(sin(max(0,gt)*9)),smile:st});
  const q=x;
  tag(q+120,150,'8 tấn',{p:s.on('tám tấn',.45)*1,size:64,b:'#f2245f'});
  rua(1240-dx+0,1000,1.1,{thut:smooth((s.t-1.6)/.3)});const cb=max(0,s.t-.5);chimDat(1180-dx+cb*cb*210,930,1.15,{di:s.t*3,mood:1,canh:.6});
  if(st2<.4&&s.t<ts)puff(x+110,985,st2*1.15/2,{c:'#ffd0b8',r:90,n:7,dur:.5});khungLa('sang',1,{kieu:1});ruler(30,1044,1270,'',{p:s.on('mười hai mét',.6)});tag(300,968,'12 mét',{p:s.on('mười hai mét',.45),size:64,b:'#7a2f9a'});g.restore()},

khoai(s){const y=880,tp=s.at('Khoai')-.1,t1=s.at('Nặng')-.1,t2=s.at('quả chanh')-.45,t3=s.at('Nhát gan'),t4=s.at('đào hang')-.15,k=s.t;
  {const q=k-t3-.1,[a,b]=shake(q>0?26*exp(-q*5):0);camera(960-a,540-b,lerp(1.1,1,smooth(s.t/2)))}bg('#ff8f8a','#ffb59a','#ffe2b0','#8fe6cf');glow(1500,150,700,'#fff6c0',.8);lightShafts({n:6,a:.22,c:'#fffbe0',h:980});
  // rừng nhìn từ dưới đất: thân cỏ khổng lồ
  for(let i=0;i<9;i++){const x=i*250-60;laTo(x,900,1.5+.4*rand(i),(rand(i+2)-.5)*.5,i%2?'#5fd0b0':'#48bfa6')}for(let i=0;i<6;i++){const x=60+i*370;thon(x,900,34,x+40*(rand(i)-.5),-40,26,'#c04f77');box(x-26,300,16,300,'#d96a8a',8)}for(let i=0;i<8;i++)duongXi(i*280-20,900,1.35,{a:'#1f9f97',b:'#2fc08a',seed:i+2});
  nam(1660,890,2.6);nam(1810,900,1.7,'#ffb02e');nam(200,890,1.5,'#b05fd0');
  // bàn chân Chị Đại giẫm xuống ngay phía sau
  {const u=bump(k,t3-.25,t3+.12,t4+.15,t4+.8),yy=lerp(-900,846,inCubic(u));if(u>0){softShadow(1440,860,380*u,40,.5*u);at(1400,yy,0,3.1);thon(-26,-24,20,-80,-190,30,TREX.c);thon(-80,-190,34,60,-420,60,TREX.c);banChanKL(0,0,0,TREX.c,TREX.d);done();puff(1440,850,k-t3-.1,{c:'#ffd0b8',r:420,n:14,dur:.9})}}
  datCan('sang',850,{seed:9,co:1});
  lo(520,y+30,1.5,'sang');
  // cán bập bênh: Khoai nhẹ hơn quả chanh
  const hit=k-t2-.35,tl=hit<0?-.16:lerp(-.16,.2,outBack(hit/.35)),px=1090,py=y+30;
  const nhay=(a,b,u,h)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)-h*sin(PI*u)],e=[px-250*cos(tl),py-54-250*sin(tl)],lem=[px+250*cos(tl),py-54+250*sin(tl)];
  let K=[520,y+60],hide=1,rot=0;const pop=outBack((k-tp)/.45);
  if(k<t1){K=[520,lerp(y+330,y+40,pop)]}else{const u=clamp((k-t1)/.5),v=clamp((k-t4)/.45);K=u<1?nhay([520,y+40],e,smooth(u),240):e;if(hit>0&&hit<.6)K=[e[0],e[1]-150*sin(PI*clamp(hit/.6))];if(v>0)K=nhay(e,[520,y+30+330*clamp((k-t4-.42)/.35)],smooth(v),260),K[1]+=330*inCubic((k-t4-.45)/.4);hide=k<t1+.25||k>t4+.35}
  const bong=bump(k,t3-.1,t3+.25,t4+.1,t4+.7);
  at(px,py-54,tl);box(-330,-10,660,20,'#8b4f3a',10);box(-330,-10,660,8,'#c07a50',5);done();poly([[px-60,py+10],[px,py-52],[px+60,py+10]],'#7a4a86');poly([[px,py-52],[px+60,py+10],[px+10,py+10]],'#5c336c');
  const ly=hit<0?lerp(-200,lem[1]-62,inCubic((k-t2)/.35)):lem[1]-62;if(k>t2){at(lem[0],ly,.2*sin(k*3)*exp(-max(0,hit)*2));oval(0,0,84,70,'#4fae3a');oval(-8,-8,72,58,'#8fdc4a');path('M72-10Q104-14 112 4Q92 18 72 14Z','#4fae3a');oval(-34,-28,20,11,'#d8ffa0',-.5);tia(8,i=>dot(-40+i*13,10+12*sin(i*2),3,'#5fb83f'));done();if(hit>0)burst(lem[0],lem[1],hit,{r:150,n:10,size:9,c:['#fff','#ffe26a'],dur:.5})}
  const Kv=()=>khoai(K[0],K[1],1.55,{mood:bong*1.0,look:bong?[-.2,-.7]:k<t1?[.3,-.1]:[.7,k>t2?-.4:.2],open:bong*.75+(hit>0&&hit<.8?.5:0),bong:0,rung:bong*(k<t4?1:0),tai:bong,lh:hit>0&&hit<.7?[-60,-150]:undefined,rh:hit>0&&hit<.7?[100,-150]:undefined});
  if(hide){g.save();g.beginPath();g.rect(-200,-400,W+400,y+400+6);g.clip();Kv();g.restore()}else Kv();loTruoc(520,y+30,1.5,'sang');
  if(k>t4+.3)for(let i=0;i<22;i++){const q=frac((k-t4)*1.9+i/22),a=-PI/2+(rand(i)-.5)*1.7,d=330*q*(.6+rand(i+3)*.7);dot(520+cos(a)*d,y+10+sin(a)*d+300*q*q,15*(1-q)+4,i%3?'#d9606f':'#8d3a56')}
  dim(.28*bong,'#2a1450');
  khungLa('sang',1);motes(20,{c:'#fffbe0',r:7});done()},

'may-gio'(s){const q=s.on('Khủng long chết',.5,.1),lt=s.on('đồng hồ',.9,.5,inOut),an=s.off('đồng hồ',.4,.7),wa=smooth(s.t/1.4);
  camera(960,lerp(560,540,s.p),lerp(1.02,1.12,smooth(s.p)));rungXa('lam',{y:470,dx:200,mt:[420,240,84]});
  for(const[x,w]of[[60,150],[1660,190]]){thon(x,1000,w,x+40,-60,w*.6,PAL.lam.tr2);box(x-30,200,26,400,PAL.lam.tr,13);box(x+30,420,18,260,PAL.lam.tr,9)}
  datCan('lam',830,{seed:3});
  // gốc cây ôm lấy đồng hồ
  for(const d of[-1,1])g.beginPath(),g.moveTo(960+d*620,-40),g.bezierCurveTo(960+d*640,300,960+d*470,560,960+d*470,900),pen(PAL.lam.tr2,86),g.beginPath(),g.moveTo(960+d*600,-40),g.bezierCurveTo(960+d*620,300,960+d*450,560,960+d*450,900),pen(PAL.lam.tr,22);
  glow(960,520,620,'#ffe04a',.15+.55*lt);beDa(960,890,1.35,{c:'#6b5ab8',m:'#2fa8a0'});if(lt>0)rays(960,520,{c:'#ffe88a',a:.16*lt});
  dongHo(960,540,340,{k:.02,lit:lt*7,reu:1,icon:1});
  // màn lá che, vén ra
  for(let i=0;i<11;i++){const d=i%2?1:-1,x=960+(i-5)*78,k=lt*(300+70*abs(i-5));laTo(x+d*k,1010-30*(i%3)+60*lt,1.45,(i-5)*.075+d*lt*.9,i%3===0?'#1f5596':i%3===1?'#2f7fb8':'#163f78')}
  for(let i=0;i<7;i++){const x=640+i*110;g.beginPath();g.moveTo(x,-40);const e=300+120*rand(i)-520*lt;g.quadraticCurveTo(x+20*sin(s.t+i),e*.5,x+14*sin(s.t*1.3+i),e);pen('#163f78',12);for(let j=1;j<6;j++)oval(x+(j%2?16:-16),e*j/6,18,10,'#2fa8a0',j%2?.5:-.5)}
  // Chị Đại thò đầu vào: "chết" là sao?
  trex(lerp(2620,2110,q)+lt*640,1130,1.35,{dir:-1,mood:-.75*q,look:[.7,-.3],dau:-.02+.05*sin(s.t*2.4),open:.22*q*bump(s.t,s.at('mấy giờ'),s.at('mấy giờ')+.2,s.at('mấy giờ')+.6,s.at('mấy giờ')+.9)+0});
  khoai(500,930,1.05,{look:[.5,lerp(-.2,-.7,lt)],mood:.7*lt,open:.5*lt,tai:lt});
  dom(lerp(-200,lerp(700,560,lt),wa),lerp(300,lerp(480,300,lt),wa),1.05,{look:[lt?.7:.4,lt?.4:-.2],glow:.35+.65*lt,open:lt*.5,rh:lt>.02?[110,-20]:undefined});
  if(an>.02)tag(1010,180,'Khủng long chết\nlúc mấy giờ?',{p:q*an,size:74,b:'#f2245f'});
  khungLa('lam',1,{kieu:1});motes(24,{c:'#ffe88a',r:6});done()},

'dong-ho'(s){const a=s.at('Bảy ngăn')-.25,b=s.at('ngăn trước')+.35,c=s.at('Ngăn đầu')-.15,d=s.at('ngăn cuối')-.3,k0=s.t;
  if(k0<a+.35){ // con cúc đá còn sống, giữa biển xưa
    camera(960,540,1.03);bg('#0f3f7a','#1f7fb0','#4fc8c8','#a8f0dc');lightShafts({n:7,a:.22,c:'#fffbe0',h:1100});hills(900,'#1c6f96',{amp:60,seed:3});for(let i=0;i<7;i++){const X=100+i*300;for(let j=0;j<4;j++){g.beginPath();g.moveTo(X+j*30,1100);g.quadraticCurveTo(X+j*30+44*sin(k0+i+j),880,X+j*30+30*sin(k0*1.3+i),700+90*rand(i+j*2));pen(j%2?'#e0588a':'#b8407f',20)}}hills(980,'#0f4a70',{amp:40,seed:8});
    for(let i=0;i<9;i++)fish(frac(rand(i)-k0*.05)*2100-90,300+430*rand(i+4),.45+.25*rand(i+2),{dir:-1,seed:i,c:['#ffb25c','#ff7f9a','#ffe26a'][i%3]});
    const j=frac(k0*.8),x=lerp(1000,830,k0/3)-40*smooth(j*3),h=s.on('họ hàng',.6,.35);for(let i=0;i<9;i++){const q=frac(j+i/9);dot(x+360+260*q,470+60*(rand(i)-.5)*q*3,16*(1-q)+3,'#e8fffb')}
    dongHo(x,560+16*sin(k0*2),330,{lit:0,song:1,hand:0,icon:0,rot:.06*sin(k0*1.6),nhin:h>.3?[.9,-.1]:[.3,.3]});
    // họ hàng: con mực bơi vào chào
    const mx=lerp(2300,1590,outBack(h)),my=520+18*sin(k0*2.4);at(mx,my,.12*sin(k0*2));for(let i=0;i<8;i++){const q=(i-3.5)/3.5;curve(-120,q*40,-220,q*70,-300-20*abs(q),q*100+18*sin(k0*4+i),i%2?'#ff8f9a':'#f26a86',18)}khoi([[-130,-60],[0,-84],[200,-54],[300,0,1],[200,54],[0,84],[-130,60]],'#ff8f9a');khoi([[180,-50],[250,-130],[330,-20,1],[330,20,1],[250,130],[180,50]],'#f26a86');khoi([[-110,-50],[0,-74],[190,-46],[100,-40],[-60,-30]],'#ffc2c6');for(let i=0;i<9;i++)dot(20+i*22,30*sin(i*2),7,'#d9486e');eyes(-70,-14,22,{gap:2.6,look:[-.8,0],bc:'#7a1f4a'});mouth(-70,30,40,{open:.4,c:'#7a1f4a'});curve(-110,-50,-190,-120,-200+20*sin(k0*9),-190,'#f26a86',20);done();
    hills(1060,'#0a3558',{amp:20,seed:5});bubbles(18,{a:.5});done()}
  if(k0>a-.1){const u=clamp((k0-a)/(b-a)),lit=k0<c?7*u:lerp(1,7,inOut((k0-d)/.9)),k=k0<c?.01:lerp(.45,6.55,inOut((k0-d)/.95)),z1=smooth(k0<c?0:(k0-c)/.6)*(1-inOut((k0-d+.1)/.7)),zz=smooth(u*1.6)-smooth((u-.72)/.28);
    g.save();const m=smooth((k0-a+.1)/.5);g.beginPath();g.arc(960,560,max(.01,m*1200),0,TAU);g.clip();
    const[fx,fy]=giuaDH(k0<c?min(6.5,lit):.5,430),Z=1+.75*zz+1.5*z1,F=max(zz*.75,z1);camera(lerp(960,930+fx,F),lerp(540,520+fy,F),Z,.012*sin(k0*.5));bg('#4a1f7a','#7a2f8f','#f2617a');glow(960,520,1000,'#ffb25c',.6);rays(960,520,{c:'#ffe26a',a:.13,n:18});
    for(let i=0;i<9;i++)laTo(i*245-30,1200,1.7,(i-4)*-.13,i%2?'#8f2f86':'#6d2278');for(let i=0;i<9;i++)laTo(i*245+60,-170,1.4,PI+(i-4)*.12,i%2?'#7a2680':'#591c6e');
    beDa(930,1010,1.9,{c:'#7a4ab8',m:'#2fc08a'});dongHo(930,520,430*(1+.012*sin(k0*2)),{k,lit});
    if(u>0&&u<1){spark(930+fx,520+fy,60+20*sin(k0*20),'#ffffff',k0*2);burst(930+fx,520+fy,frac(lit)*.4,{r:120,n:9,size:10,dur:.4})}
    if(z1>0)for(let i=0;i<8;i++){const A=i/8*TAU+k0;spark(930+fx+cos(A)*78,520+fy+sin(A)*78,9*z1,'#fff')}
    khoai(300,1040,.95,{look:[.7,-.6],mood:.5,open:.4*smooth((k0-d)/.4),lh:k0>d?[-60,-160]:undefined,rh:k0>d?[100,-160]:undefined});const hop=k0>d+.4?abs(sin((k0-d)*7))*26:0;if(hop){}motes(30,{c:['#ffe26a','#ff9fb0'],r:6});done();
    if(z1>0)callout(1420,250,lerp(1300,960,z1)+20,lerp(700,540,z1),'giây',{p:s.on('Ngăn đầu',.4,-.15)*(1-smooth((k0-d+.1)/.25)),size:84,b:'#f2245f'});const[U,V]=giuaDH(6.4,430);callout(330,190,930+U,520+V,'triệu năm',{p:s.on('triệu năm',.6,.35),size:64,b:'#2f8f5a'});vignette(.3);g.restore();if(m<1)ring(960,560,m*1200,'#ffe26a',20*(1-m)+2)}},

'doan-thu'(s){const c=s.at('ngăn đầu tiên'),no=s.hit('nổ to nhất'),pr=s.on('Chị Đại gục',.6,.2),R=440,X=690,Y=540,[p,q]=giuaDH(.5,R),tx=X+p,ty=Y+q,g1=smooth((s.t-c+.75)/.75),nhin=s.t<c-.6;
  const[a,b]=shake(no>0?14*exp(-no*4):0);camera(960-a,540-b,1.03);rungXa('lam',{y:520,dx:500,mt:[1500,220,80]});datCan('lam',880,{seed:7});for(let i=0;i<5;i++)duongXi(1000+i*230,930,1.1,{a:'#1f5596',b:'#2fa8a0',seed:i});
  beDa(690,1010,1.75,{c:'#6b5ab8',m:'#2fa8a0'});const kk=nhin?.5+6*(.5+.5*sin(s.t*2.1-1.5)):lerp(3.5,.5,g1);dongHo(X,Y,R,{k:kk,lit:nhin?7:7-6*g1,reu:.8});
  trex(lerp(2650,2030,pr),1180,1.42,{dir:-1,mood:lerp(.1,-.8,smooth(no/.3)),look:[.8,nhin?.1:.3],open:no>0?.28*exp(-no*1.2):.0,dau:.06*sin(s.t*2)+.08,lid:.2,smile:nhin?1:0});
  // Đom cắm cờ
  const lui=smooth((s.t-c-.15)/.6),fx=lerp(lerp(1240,tx+116,g1),1175,lui),fy=lerp(lerp(260,ty-96,g1),230,lui);dom(fx,fy,.95,{dir:-1,look:[.7,.4],open:.3,lh:lui>.6?[-60,-40]:[-86,40],rh:lui>.6?[60,-40]:[100,60],glow:.8,fly:1,mood:lui,shut:no>0&&no<.9?1:undefined});
  at(lerp(1145,tx,clamp(g1*1.02)),lerp(320,ty,g1),.08*sin(s.t*3)*(1-g1));box(-5,-150,10,154,'#fff3d4',5);const fl=8*sin(s.t*7);khoi([[4,-150,1],[50,-160+fl],[112,-138,1],[84,-112],[110,-84,1],[50,-90+fl],[4,-84,1]],'#f2245f');spark(48,-122+fl*.6,20,'#fff');done();
  burst(tx,ty,no+.1,{r:430,n:34,size:26,dur:1});shock(tx,ty,no+.1,{r:560,w:46,c:'#fff3b0'});khungLa('lam',1,{kieu:1});motes(18,{c:'#ffe88a'});done()}
});

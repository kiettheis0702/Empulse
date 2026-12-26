// ===== CHƯƠNG 1: ĐƠN HÀNG =====
KZ.enter({'mot-vong':{type:'cut'},'to-don':{type:'wipe',dir:'up',len:.6},'nhu-cu':{type:'zoom',len:.55,x:930,y:640},'cuc-than':{type:'push',dir:'down',len:.5},'cham-ma-dung':{type:'wipe',dir:'left',len:.6}});
// sân nhà của chủ thầu: trời xanh, lán xưởng, cây (manh mối: chỗ nào có nắng là có lá)
function sanXuong(o={}){const {dx=0}=o;mayBuoiSang();glow(1560,170,520,'#fff3b0',.9);dot(1560,170,86,'#fff0a0');at(-dx*.3,0);hills(720,'#7fcf8a',{amp:50,seed:3});done();at(-dx*.6,0);for(let i=0;i<7;i++)tree(120+i*300+40*rand(i),850+20*rand(i+3),.75+.35*rand(i+7),{c:i%2?'#2fae74':'#54c46a',seed:i});hills(850,'#4fb36c',{amp:26,seed:8});done();
  at(-dx,0);box(1180,560,520,330,'#ff8a2e',8);for(let i=0;i<9;i++)box(1190+i*57,570,8,320,'#d9560f55',2);poly([[1130,570],[1440,430],[1750,570]],'#1f4fd8');poly([[1440,430],[1750,570],[1600,570]],'#173cae');box(1290,660,210,230,MUC,10);dot(1440,505,40,VG);dot(1440,505,26,MUC);dot(1440,505,8,VG);box(1560,650,90,80,'#bfeaff',8);box(1601,650,8,80,'#d9560f');done();box(-200,884,2600,400,'#e0b36a');for(let i=0;i<26;i++)oval(rand(i)*2100-60,910+rand(i+7)*170,40+40*rand(i+2),7,'#c99648')}
KZ.film({
'thuoc-chay'(s){const b=s.at("It's fine")-.35,c=s.at('That happens')-.1,[sx,sy]=shake(s.t<b?7:2.5);
  const k=inOut((s.t-b)/1.5),z=lerp(1.12,.9,k),cx=lerp(1010,-130,k),cy=lerp(560,640,k);
  vuTru({c:['#3a1746','#a8371f','#ff8a2e'],am:.7,ax:1700,ay:420,dx:cx*.12,l:.04});
  camera(cx+sx,cy+sy,z);
   mt(2370,420,1080,{quang:.7,ria:0});
   for(let i=0;i<5;i++){const a=PI+.42-i*.23,h=150+50*sin(T*1.6+i*2);at(2370+cos(a)*1070,420+sin(a)*1070,a+PI/2);g.beginPath();g.ellipse(0,0,52+14*i,h,0,PI,TAU);pen('#ff5a1a',34);g.beginPath();g.ellipse(0,0,52+14*i,h,0,PI,TAU);pen('#ffc93d',14);done()}
   const gx=790+8*sin(T*23),gy=640+7*sin(T*19),tip=[1275+10*sin(T*17),505+9*sin(T*21)];
   // chủ thầu ở đầu kia
   xeSen(-740,1010,1.6,{lua:0,sen:{look:[.9,.05],lid:.34,smile:.12,mood:-.2,quay:-T*2,tay:null}});
   thuoc(-790,735,0,1060,gx,gy,44,{hook:0,troi:-T*3});thuoc(gx,gy,(gx+tip[0])/2,gy-20,tip[0],tip[1],44,{});
   for(let i=0;i<6;i++){const q=i/5;flame(lerp(gx+190,tip[0]+14,q),lerp(gy-20,tip[1]+16,q)-4,(.8+1.0*q)*(1+.12*sin(T*17+i)),{seed:i*2})}
   tan(tip[0]-60,tip[1]-40,T,{n:22,r:460,s:11});
   gang(gx+40,gy+60,1.75,{rot:.16+.03*sin(T*21)});gang(gx-250,gy+150,1.75,{ben:-1,rot:-.1+.03*sin(T*18)});
   if(s.t<b)for(let i=0;i<6;i++){const q=frac(T*1.4+i/6);mo(1-q,()=>path(`M0-16Q12 4 0 12Q-12 4 0-16`,'#bfeaff'))}
  done();
  mo(.5,()=>speedLines({n:18,a:.25*(1-k),sp:1.5,ang:-.2,c:'#ffd24a'}));vignette(.32,'#3a0f2a')},
'mot-vong'(s){const b=s.at('Write that down')-.12,c=s.at('I do the worrying')-.12;
  if(s.t<b){const p=inOut((s.t+.35)/(b*.82)),z=1.1-.14*smooth(s.t/b);vuTru({am:.55,ay:520,seed:3,dx:T*8});camera(960,540,z,-.05+.03*s.t/b);mt(980,540,430,{});quanh(980,580,452,.3,p,46);
     const a=p<.5?PI-p*2*PI:0;if(p<.5||p>.93){const q=p<.5?[980+cos(a)*452,580+sin(a)*452*.3]:[lerp(500,528,nhip(p,.93,1)),lerp(560,580,nhip(p,.93,1))];xeSen(q[0]-(p<.5?-50:120),q[1]+(p<.5?14:70),.42,{rot:p<.5?.15*cos(a):0,sen:{look:[.6,.4]}})}
     done();if(p>=1){shock(528,585,s.t-b*.82+.35,{r:180,dur:.5,w:16})}
     tag(1480,200,'4.4 million km',{p:s.on('four point four',.4),size:74,b:MUC,c:VG,r:-.03})}
  else if(s.t<c){const t=s.t-b;bg('#ffb52e','#ff8a1f');for(let i=0;i<9;i++)mo(.35,()=>oval(rand(i)*1920,rand(i+5)*1080,220,60,i%2?'#ffd35a':'#ff7a1f',.3));
     // sổ tay của người xem, nhìn từ trên xuống
     const kk=outCubic(t/.5);at(960,lerp(900,640,kk),-.05);box(-420,-420,840,1100,'#0a103533',20);box(-440,-440,840,1100,KEM,20);box(-440,-440,840,70,CB,20);for(let i=0;i<11;i++){box(-400+i*76,-470,18,70,'#dfe8f7',9)}for(let i=0;i<7;i++)box(-390,-210+i*110,740,5,'#b9cdf0');
     const w=nhip(t,.35,1.7),cong=nhip(t,2,2.7),ng=nhip(t,1.7,2);g.save();g.beginPath();g.rect(-400,-340,50+w*720,140);g.clip();text(-20,-270,'4,400,000 km',96,{c:MUC,w:900,qa:ng>=1});g.restore();line(-330,60,-330+640*cong,60,CB,9);if(cong>.6){line(-380,0,-330,0,CM,10);line(-355,-25,-355,25,CM,10)}
     const px=lerp(-350+w*690,-330+640*cong,ng),py=lerp(-240+(w<1?14*sin(T*30):0),62,ng),pr=lerp(.35,1.2,ng);at(px,py,pr);poly([[0,0],[16,-44],[-16,-44]],KEM);poly([[0,0],[6,-16],[-6,-16]],MUC);box(-17,-300,34,258,VG,3);box(-17,-330,34,34,'#ff8fa0',8);done();gang(px+110*cos(pr-.35)+120*sin(pr-.35),py+110*sin(pr-.35)-120*cos(pr-.35),1.25,{rot:-.5+(pr-.35)*.5});done()}
  else{const t=s.t-c;vuTru({am:.9,ax:300,ay:900,seed:5});mt(120,1200,760,{ria:0});at(0,0,0);sen(880,1240,2.5,{look:[-.3+.8*sin(t*2.4),.2],mood:.9,smile:-.5,lid:.02,cao:1.02});const q=outCubic(t/.4);flame(1330,650,.95*q,{});tan(1330,560,T,{n:10,r:220});done();mo(.55*q,()=>smoke(1330,560,{n:8,h:420,w:36,c:'#8a5a6a'}));vignette(.3)}},
'to-don'(s){const b=s.at('One order form')-.55,m=s.at('No name')-.12,c=s.at('Just a drawing')-.2,t=s.t;
  if(t<b){const k=t/b;sanXuong({dx:60*k});const y=lerp(150,620,k*k*.5+k*.5),x=1000+240*sin(t*2.6),r=sin(t*2.6+.8)*.5;for(let i=1;i<9;i++)mo(.4-.04*i,()=>dot(1000+240*sin((t-i*.08)*2.6),y-i*26,9-i*.7,'#ffffff'));
     don(x,y,1.15,r,{sx:.35+.65*abs(cos(t*5.2)),chu:0,ve:0,cong:.6});
     sen(330,960,1.55,{look:[clamp((x-420)/500,-.2,1),clamp((y-500)/400,-1,.7)],mood:.6,smile:.1,open:.25,cao:1+.08*sin(t*2)});leafy(1880,1120,1.25,-.5,{a:'#1f8a5a',b:'#2fae74'})}
  else if(t<c){ // ngang tầm mặt bàn: tờ đơn đáp xuống, chủ thầu nhô mắt lên ngó, tìm người gửi
     const u=t-b,q=t-m,dap=nhip(u,0,.4),e=outCubic(nhip(u,.35,.8));sanXuong({dx:90});dim(.12,'#0d4a5a');camera(960,560,1.04+.05*u/(c-b),0);
     const nh=q<0?-.1:sin(q*3.4);sen(770+(q>0?70*nh:0),lerp(1500,1010,e),1.75,{look:[q<0?.5:nh,q<0?.9:-.05],mood:.8,smile:-.15,lid:.03,cao:1.05,bong:0});
     // mặt bàn nhìn thấp
     poly([[-200,790],[2120,790],[2500,1300],[-600,1300]],'#e99e35');for(let i=0;i<9;i++)line(960+(i-4)*250,790,960+(i-4)*560,1300,'#d08a28',6);box(-300,782,2600,16,'#ffc46a');poly([[1250,790],[1720,790],[1500,1300],[640,1300]],'#ffe9a044');
     trong(300,1000,0,1,()=>{softShadow(0,4,130,20,.4);path('M-92-190L-74 0H74L92-190Z',CB);path('M30-190H92L74 0H40Z',CB2);oval(0,-190,92,20,'#6fd3ff');curve(88,-150,170,-130,78,-50,CB,24)});
     const lat=u<.4?lerp(.9,.3,dap):.3+.12*(.5+.5*sin(u*2.3));if(u>.3)puff(1080,930,u-.32,{r:420,c:'#ffe9a0',dur:.8,rise:30});at(1080,lerp(420,930,inCubic(dap)),lerp(-.4,-.04,dap),1,lat);softShadow(0,40,360,330,.3);don(0,0,2.5,.05,{chu:2,ve:1e-9,cong:.5+.5*sin(u*2.3),rung:.2});done();
     if(q>0)for(let i=0;i<2;i++){const k=outBack(nhip(q,i*.75,i*.75+.3));trong(1500+i*170,430-i*90,0,k,()=>{dot(0,0,70,KEM);oval(-50,70,22,16,KEM);if(i){path('M0-34Q26-34 26-8Q26 10 0 36Q-26 10-26-8Q-26-34 0-34Z',DO);dot(0,-8,10,KEM)}else{dot(0,-14,18,CB);path('M-34 34Q-30 6 0 6Q30 6 34 34Z',CB)}line(-44,44,44,-44,MUC,11)})}
     done();vignette(.22,'#5a2a08')}
  else{const u=t-c,z=lerp(1.06,1.3,smooth(u/3));bg('#f0a63a','#e08a2a');camera(lerp(960,1000,(z-1)*3),lerp(540,480,(z-1)*3),z,-.05+.03*u/3);
     for(let i=0;i<7;i++){box(-200,i*190-40,2400,184,i%2?'#f2ad45':'#e99e35',6);for(let j=0;j<3;j++)curve(rand(i+j)*1500,i*190+40+j*40,rand(i)*1900,i*190+30+j*44,rand(i+j+5)*1900+300,i*190+50+j*40,'#d08a28',5)}
     for(const [x,y] of[[90,80],[1830,90],[80,1000],[1840,990]]){dot(x,y,26,THEP);dot(x,y,14,THEP2)}
     g.save();fade(.5);poly([[1500,-200],[2300,-200],[1200,1300],[300,1300]],'#ffe9a033');g.restore();
     trong(330,300,.2,1,()=>{softShadow(16,24,130,130,.3);dot(0,0,118,CB);dot(0,0,96,'#6fd3ff');dot(-20,-18,70,'#9fe6ff');box(104,-22,64,44,CB,16)});trong(300,800,-.4,1,()=>{poly([[-190,120],[190,120],[-190,-190]],'#ffd968');poly([[-130,80],[70,80],[-130,-90]],'#e99e35');for(let i=0;i<14;i++)line(-180+i*26,120,-180+i*26,104,MUC,4)});
     trong(1640,820,.7,1,()=>{box(-210,-18,420,36,CM,6);poly([[210,-18],[260,0],[210,18]],KEM);box(-230,-18,30,36,'#ff8fa0',8)});
     don(960,560,2.05,-.06,{chu:2,ve:1+s.on('with a circle',1.1,.1,x=>x)+1e-6,cong:.35+.2*sin(t*1.7),rung:.3});thuoc(2100,1150,1700,1000+60*sin(t),1290,300,52);
     done();vignette(.25,'#5a2a08')}},
'nhu-cu'(s){const b=s.at('Same as what')-.15,c=s.at('I chewed')-.2;
  if(s.t<b){const k=s.t/b;bg('#e99e35','#d98a26');camera(960+40*k,560,1.0+.12*k,.03-.05*k);don(960,120,5.1,-.03,{cong:.1,rung:.2,chu:1});done();thuoc(-60,1180,300,860,lerp(420,1490,s.on('Same again',1.5,.1)),lerp(850,870,k),70);vignette(.3,'#5a2a08')}
  else{const e=s.t<c?0:1,z=e?1.28:1.0;bg('#24c0b4','#12869c');rays(760,520,{n:16,a:.09,sp:.012});for(let i=0;i<6;i++){at(180+i*330,250+60*sin(i*2),i*.4+.05*sin(T+i));ring(0,0,70,'#ffffff30',10);for(let j=0;j<8;j++){const a=j/8*TAU;line(cos(a)*86,sin(a)*86,cos(a)*108,sin(a)*108,'#ffffff30',10)}done()}
     const l=smooth((s.t-c+.1)/.5);camera(lerp(960,1170,l),lerp(540,585,l),lerp(1,1.2,l));box(-600,960,3200,700,'#0e6f86');box(-600,960,3200,18,'#7fe6dc');
     const n=s.hit('I chewed'),can=clamp(n<0?0:floor(n*2.4)/3+.34,0,1),bom=s.hit('Good paper');
     sen(720,980,2.15,{look:s.t<c?[sin(s.t*2.1),-.6]:bom>0?[.9,.4]:[.3+.3*sin(s.t*2),-.75],mood:s.t<c?.7:-.1,nhai:n>.1&&bom<1.4?1:0,smile:bom>0?.9:.25,lid:bom>0?.3:.1,tay:[lerp(300,262,l),lerp(-70,-40,l)],giua:[150,40],cam:()=>{}});
     don(lerp(1480,1338,l),lerp(690,842,l),lerp(1.35,1.02,l),lerp(.12,.02,l)+(n>0?.03*sin(T*18)*(bom<0?1:0):0),{can,chu:1,cong:.35+.3*sin(T*1.2)});
     if(n>0&&bom<1)for(let i=0;i<9;i++){const q=frac(n*.9+i/9);mo(1-q,()=>{at(1190+120*(rand(i)-.35)*q*2,680+q*q*420,q*6+i);poly([[-12,-8],[13,-4],[4,11]],i%2?'#a8dcae':'#7cc290');done()})}
     if(s.t<c)for(let i=0;i<3;i++){const q=s.on('Same as what',.3,-.18*i);if(q>0)trong(1080+i*70,300-i*46+10*sin(T*2+i),0,outBack(q),()=>dot(0,0,18+i*9,KEM))}
     done();vignette(.22,'#063a4a')}},
'cuc-than'(s){const r=s.at('lump of coal')-.12,b=s.at('Strange money')-.15,c=s.at('so I wrote')-.2,t=s.t;
  bg('#5a2a7a','#c4456a','#ff9a4a');for(let i=0;i<5;i++)box(140+i*390,60,250,360,'#3d1f6655',10);box(-50,410,2100,26,'#3d1f66');for(let i=0;i<11;i++){const x=70+i*180,h=80+70*rand(i);box(x,410-h,90+40*rand(i+2),h,[CB,VG,'#2fae9a',CM][i%4],8);box(x+12,410-h+18,50,12,'#ffffff55',4)}
  lightShafts({n:3,c:'#ffd98a',a:.16,lean:500,h:1100});
  const l=smooth((t-c)/.6),z=lerp(1.02,1.1,smooth(t/s.d));camera(lerp(960,1110,l),lerp(560,600,l),z*lerp(1,1.12,l));
  const mt_=smooth((t+.3)/.6);sen(390,lerp(1300,1075,mt_),1.9,{look:t<r?[.75,lerp(-.95,.3,clamp(t/r))]:[.9,.35+.1*sin(t*2)],mood:t<b?.5:t<c?.9:-.2,smile:t<c?-.2:.4,bong:0,nhai:t>b+.6&&t<c?.4:0});
  box(-300,850,2700,600,'#a2492e');box(-300,850,2700,30,'#e07a45');for(let i=0;i<8;i++)curve(-200+i*320,930+30*(i%3),i*320,910+40*(i%2),160+i*320,950+20*(i%3),'#8a3a24',8);
  // cân đĩa
  const roi=t-r,nen=roi>0?exp(-roi*3.2)*sin(roi*16)*26+34:0;trong(1010,850,0,1,()=>{softShadow(0,6,330,26,.4);path('M-250 0L-200-190H200L250 0Z',CB);path('M90-190H200L250 0H130Z',CB2);dot(0,-92,82,KEM);ring(0,-92,82,VG,12);for(let i=0;i<=10;i++){const a=-PI*1.2+i*PI*.14;line(cos(a)*62,-92+sin(a)*62,cos(a)*72,-92+sin(a)*72,MUC,5)}const a=-PI*1.15+(roi>0?1.9+.5*exp(-roi*2.4)*sin(roi*14):0);line(0,-92,cos(a)*60,-92+sin(a)*60,DO,9);dot(0,-92,11,MUC);box(-22,-250+nen,44,70,THEP);path(`M-300 ${-262+nen}H300Q280 ${-222+nen} 210 ${-222+nen}H-210Q-280 ${-222+nen}-300 ${-262+nen}Z`,VG);box(-300,-266+nen,600,14,'#ffe28a',7)});
  const dk=clamp(t/max(.2,r)),ty=roi<0?(dk<.82?lerp(120,392,dk/.82):lerp(392,467,inCubic((dk-.82)/.18))):467+nen,la=roi<0&&dk<.82?0:t-r*.82;
  trong(1010+(la?la*260:0)+(roi<0&&dk<.82?26*sin(t*2.6):0),(la?392-la*150:ty)-168,.12*sin(t*2.6)+(la?la*.9:0),.72,()=>{path('M0 40C-60-10-230-40-330-150C-250-200-70-170 0 0C70-170 250-200 330-150C230-40 60-10 0 40Z','#6fcf7a');path('M0 0C70-170 250-200 330-150C230-120 90-60 0 40Z','#4fae5b');for(const d of[-1,1])for(let i=0;i<4;i++)curve(d*20,10,d*(90+i*20),-50-i*22,d*(280-i*34),-140-i*8,'#d5f2a8',4);if(!la){line(-26,20,-60,110,KEM,6);line(26,20,60,110,KEM,6)}});than(1010+(roi<0&&dk<.82?26*sin(t*2.6):0),ty,1.18,{rot:roi<0?.12*sin(t*2.6):.03});puff(1010,590,roi,{r:300,c:'#7a5a7a',dur:1.1});
  // biên nhận
  if(l>0){const y=lerp(1300,800,outCubic(l)),d=s.hit('receipt'),q=d<0?0:1;trong(1530,y,.07,1,()=>{giay(-170,-230,340,430,{dong:0});than(-70,-130,.42,{xi:0});box(0,-150,110,14,'#cdb98c',7);box(0,-116,70,14,'#cdb98c',7);line(-120,-50,120,-50,'#cdb98c',6);if(q){mo(.9,()=>{at(20,60,-.22);ring(0,0,84,DO,12);ring(0,0,64,DO,5);path('M-34 2L-10 28L40-30',DO,16);done()})}});
    const h=d<0?-190+30*sin(t*3):d<.12?0:-190*smooth((d-.12)/.4);const Y=y+60+h;thuoc(1980,300,1800,Y-420,1552,Y-110,46,{hook:0});trong(1552,Y,-.12,1,()=>{box(-26,-120,52,90,'#8a3a24',14);dot(0,-124,34,CM);box(-86,-40,172,38,MUC,8)});if(d>0)shock(1552,y+60,d,{r:200,dur:.4,w:18})}
  done();vignette(.32,'#2a0f3a')},
'cham-ma-dung'(s){const b=s.at('But I have')-.15,c=s.at("So let's price")-.1,t=s.t;
  if(t<b){const k=t/b;vuTru({c:['#0b1a66','#3a2a8a','#d9602a'],am:.6,ay:1300,seed:7,dx:t*10});mt(1180,1560,1080,{ria:1});const x=lerp(420,620,k);thuoc(-60,560,x-400,700,x-90,548,16,{hook:0});xeSen(x,640,.62,{lua:.5,sen:{lid:.25,smile:.1,look:[.8,0],mood:-.1}});smoke(x-170,610,{n:7,h:120,w:16,c:'#9f8fc0',lean:-160});
     // cái gì cũng vượt chủ thầu
     const q=(t/b)*1.5-.25;for(let i=0;i<3;i++){const u=q-i*.24,X=lerp(-300,2300,u*1.15),Y=300+i*150-60*u;at(X,Y,.1);glow(0,0,90,PH,.6);poly([[0,-26],[0,26],[-380,-6]],hgrad(-380,0,'#9fd8ff00','#dff4ff'));rock(0,0,40-i*6,{c:'#8fa8d8',seed:i+2,rot:T*(1+i)});done()}
     rock(1650,240,90,{seed:4,c:'#7a6ab0',rot:T*.2});vignette(.3)}
  else if(t<c){const u=t-b;vuTru({am:.8,ax:1500,ay:700,seed:9,dx:t*60});mt(1560,620,330);camera(960,540,1+.05*u);sen(820,1330,2.75,{look:[.95,.05],mood:-.75,smile:.15,lid:.3,cao:1});done();for(let i=0;i<2;i++){const q=frac(T*.6+i*.5);rock(lerp(2200,-300,q),1060+20*i,90+30*i,{seed:i+9,c:'#5a4f9a',rot:T+i})}vignette(.3)}
  else{const u=t-c,k=inCubic(clamp(u/1.9));vuTru({c:['#1c2f9a','#6a3aa0','#ff8a3a'],am:.5,ax:1500,ay:500,seed:11,dx:t*160});mt(1700,420,250,{});for(let i=0;i<7;i++)mo(.5,()=>{const x=frac(rand(i)-T*.5)*2400-200;box(x,rand(i+3)*1080,260,6,'#ffe9b0',3)});const x=lerp(620,1080,smooth(u/2.4)),[sx,sy]=shake(6);
     if(u<1.2)puff(x-560,700,u,{r:260,c:'#ffd9a0',dur:1.2});xeSen(x+sx,800+sy,1.5,{rot:-.1,lua:1.6+k,den:1,sen:{look:[1,-.1],mood:-.5,smile:.7,lid:.15}});trong(x-372+sx,752+sy,-PI/2-.1,2.4+k,()=>flame(0,0,1,{}));for(let i=0;i<3;i++)rock(lerp(2300,-300,frac(T*.9+i*.33)),980+40*i,90,{seed:i+3,c:'#4a3a8a',rot:T*2});speedLines({n:22,a:.3,sp:2.4,ang:-.1});vignette(.3)}}
});

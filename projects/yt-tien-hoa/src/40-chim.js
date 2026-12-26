// ===== CHƯƠNG 4: đảo nhỏ Daphne, đề bài cứ đổi =====
// chim sẻ đất nhìn ngang, mặt hướng +x, gốc = bàn chân. mo = độ dày mỏ, ha = há, vo = vỗ cánh 0..1
function se(x,y,s,o={}){const {dir=1,mo=1,ha=0,look=[.4,0],mood=0,lid=0,shut,c='#4a3560',b='#c9a58a',m='#ff9a4a',vo=0,t=T,cui=0,i=0,chan=1,r=0,ngam}=o;at(x,y,r,s*dir,s);const bn=3*sin(t*2.4+i);
  if(chan)for(const d of[-1,1]){line(-6+d*24,-60,d*24+2,-4,'#8a4a4a',10);for(const k of[-26,0,26])line(d*24+2,-4,d*24+2+k,0,'#8a4a4a',8)}
  g.translate(0,bn);path('M-70-150L-236-84L-226-50L-60-70Z',dark(c,.25));path('M-80-128L-214-70',lite(c,.12),6);
  path('M-116-128C-124-226-20-262 54-226C116-196 112-88 40-52C-24-26-108-44-116-128Z',c);path('M84-190C110-140 88-80 40-52C-10-32-66-42-94-74C-30-76 40-110 84-190Z',b);for(let k=0;k<7;k++)oval(-30+k*16,-72-6*sin(k*2)-k*6,5,8,dark(b,.3),.4);
  if(vo>0){const w=sin(t*26+i);at(-30,-176,0,1,1);path(`M30 10C0 ${-150*w-30} -80 ${-250*w-20} -190 ${-230*w}C-150 ${-120*w} -120 -10 -70 40Z`,dark(c,.12));path(`M20 6C0 ${-110*w-20} -60 ${-190*w} -140 ${-180*w}`,lite(c,.2),7);done()}else{path('M10-196C-40-216-110-176-176-92C-110-76-20-88 26-140Z',dark(c,.16));for(let k=0;k<3;k++)curve(-20-k*30,-168+k*18,-70-k*20,-140+k*14,-120-k*10,-104+k*6,lite(c,.16),6)}
  at(58,-226,cui);dot(0,0,70,c);oval(-22,-34,28,14,lite(c,.2),-.5);oval(22,24,34,22,b,.3);
  const M=(k,h)=>{at(50,2,k*ha*.42);path(k<0?`M-14 8C-6 ${-34*h} 34 ${-44*h} 92 6C70 14 20 14-14 8Z`:`M-14 2C10 2 50 4 82 8C50 ${40*h} 4 ${36*h}-14 2Z`,k<0?m:dark(m,.2));if(k<0)curve(4,-14*h,34,-28*h,64,-8,lite(m,.4),6);done()};M(1,mo);if(ngam)ngam();M(-1,mo);
  eye(14,-18,21,{look,shut:shut??blink(t,i*.7+.2),lid,lidc:dark(c,.2),iris:'#1b0b3a'});if(mood)line(-10,mood<0?-52:-46,38,mood<0?-36:-56,dark(c,.55),9);done();done()}
// hạt gai to và hạt nhỏ
function hatGai(x,y,s,r=0,o={}){const {c='#d9a25a'}=o;at(x,y,r,s);for(let i=0;i<5;i++){const a=i/5*TAU-.3;at(0,0,a);poly([[30,-20],[104,-3],[104,3],[30,20]],dark(c,.12));poly([[30,-20],[104,-3],[36,-4]],lite(c,.25));done()}blob(0,0,54,dark(c,.2),{sp:0,amp:.1});blob(-5,-6,46,c,{sp:0,amp:.1});for(let i=0;i<6;i++)dot(24*cos(i*1.7),22*sin(i*2.3),6,dark(c,.28));oval(-18,-22,14,7,lite(c,.5),-.5);done()}
const hatNho=(x,y,s,i=0)=>{at(x,y,i*1.3,s);oval(0,0,15,10,['#ffe08a','#c9ea6a','#ffc27a'][i%3]);oval(-4,-3,6,3,'#ffffffaa');done()};
// đường nứt mọc dần
function nut(x,y,p,seed,c,w=12,L=520){for(let k=0;k<5;k++){const a0=k/5*TAU+rand(seed+k),n=7,pt=[[x,y]];let a=a0,X=x,Y=y;for(let j=0;j<n;j++){const u=clamp(p*n-j);if(u<=0)break;a=a0+(rand(seed+k*9+j)-.5)*1.3;X+=cos(a)*L/n*u;Y+=sin(a)*L/n*u;pt.push([X,Y]);if(j%2===1&&u>=1){const b=a+(k%2?1:-1)*.9;line(X,Y,X+cos(b)*L*.16*clamp(p*n-j-1),Y+sin(b)*L*.16*clamp(p*n-j-1),c,w*.5)}}if(pt.length>1)poly(pt,c,w*(1-.0*k),false)}}
const nutN=(x,y,p,seed,c,w,L)=>{at(x,y,0,1,.3);nut(0,0,p,seed,c,w,L);done()};
function xuongRong(x,y,s,c='#4f9a5a'){at(x,y,0,s);for(const[a,b,r,k]of[[0,-60,0,1],[-46,-140,-.5,.8],[40,-150,.45,.85],[-6,-210,.1,.75],[74,-226,.7,.6]]){at(a,b,r,k);oval(0,0,42,64,dark(c,.18));oval(-6,-4,36,58,c);for(let i=0;i<7;i++)dot(-18+18*(i%3),-34+i*12,3.5,'#fff3c0');done()}done()}
const lungNguoi=(x,y,s,ao,mu,toc,o={})=>{at(x,y,o.r||0,s);path('M-130 220C-140-20-96-110 0-112C96-110 140-20 130 220Z',ao);path('M46-108C110-80 136 0 130 220H76C90 60 90-40 46-108Z',dark(ao,.18));path('M-60 40H60V150Q0 176-60 150Z',dark(ao,.3));box(-22,-156,44,56,'#e0a07a',12);path('M-62-190C-66-120 66-120 62-190Z',toc);oval(0,-196,126,30,dark(mu,.18));path('M-72-200C-70-280 70-280 72-200Q0-176-72-200Z',mu);path('M-72-210Q0-186 72-210V-196Q0-172-72-196Z',dark(mu,.4));done()};
KZ.enter({'dao-chim':{type:'wipe',dir:'left',len:.7},'han-han':{type:'fade',len:.5,c:'#fff0b0'},'nua-mi-li':{type:'zoom',x:800,y:520,len:.7},'mua-ve':{type:'push',dir:'down',len:.6},'de-bai':{type:'iris',x:960,y:560,len:.6}});
KZ.film({
'dao-chim'(s){const t=s.t,B=s.on('Peter and',1.0,.35,inOut),n=s.hit('spent forty'),cyc=n>0?n*1.6:0;
  const troi=(y)=>{const k=n>0?.5+.5*cos(cyc*TAU):1;bg(mix('#2a1a66',"#ff9a7a",k),mix('#4a2f8a','#ffc98a',k),mix('#7a5ab0','#ffe9b0',k));if(k<.6){g.save();fade(1-k*1.6);stars({n:60});g.restore()}const a=-PI/2+(n>0?cyc*TAU:.35);sun(960+cos(a)*820,y+520+sin(a)*640,84,{halo:2.2})};
  if(B<1){camera(lerp(960,800,B),lerp(560,430,B),lerp(1+.03*t,3.0,inCubic(B)));troi(180);clouds(5,{y0:90,y1:300,s:.8,c:'#fff0e0'});
    for(let i=0;i<9;i++){const k=frac(t*.05+i/9);at(200+1500*k,250+60*sin(i*3),.0,.5);curve(-30,-14*sin(t*7+i),-14,-22,0,0,'#4a2f6a',7);curve(0,0,14,-22,30,-14*sin(t*7+i),'#4a2f6a',7);done()}
    water(640,vgrad(640,1080,'#37c0c4','#127a9a'),{amp:9});
    at(960,660,0,1.15);path('M-640 10C-540-60-480-200-370-262C-310-290-240-280-206-236C-120-206 60-206 168-244C216-296 306-286 356-232C452-150 530-50 660 10Z','#a8654a');path('M-206-236C-120-206 60-206 168-244C120-190 60-168-20-168C-110-168-170-196-206-236Z','#7a3f45');path('M-370-262C-310-290-240-280-206-236C-190-160-260-60-300 10H-430C-380-80-390-190-370-262Z','#c98a5a');path('M356-232C452-150 530-50 660 10H470C440-80 380-150 356-232Z','#8a4a48');for(let i=0;i<9;i++)curve(-560+i*130,-30-70*sin(i),-520+i*130,-60-70*sin(i),-470+i*130,-20-60*sin(i),'#00000018',7);for(let i=0;i<7;i++)xuongRong(-330+i*96,-250+[0,40,60,66,58,36,14][i],.32);
    path('M-196-196L-150-262L-104-196Z','#ff7a3c');path('M-150-262L-104-196H-136Z','#d9552f');line(-104,-200,20,-190,'#fff0d0',3);done();
    for(let i=0;i<14;i++){const x=260+i*110;oval(x,668+4*sin(t*2+i),70,9,'#ffffffaa')}
    at(lerp(300,420,t/3),890+8*sin(t*1.6),.03*sin(t*1.3),1.15);path('M-190-30H190Q160 50 90 56H-110Q-170 40-190-30Z','#d9552f');path('M-190-30H190L184-12H-184Z','#fff0d0');lungNguoi(-60,-120,.42,'#5fae9a','#ffe0a0','#e8e0e8');lungNguoi(50,-116,.4,'#c94a6a','#ffd36b','#7a4a3a');done();oval(420,958,240,14,'#ffffff66');done()}
  if(B>.55){g.save();fade((B-.55)/.35);const z=lerp(1.12,1,B)+.05*s.p;camera(960,540,z);troi(260);water(620,vgrad(620,1080,'#37a0b4','#125a8a'),{amp:8});
    path('M-200 800Q400 720 1000 790T2200 760V1300H-200Z','#a8654a');path('M-200 860Q500 800 1100 860T2200 840V1300H-200Z','#8a4a48');xuongRong(1740,850,1.35);xuongRong(130,840,1.05);
    path('M1120 820L1340 470L1560 820Z','#ff7a3c');path('M1340 470L1560 820H1420Z','#d9552f');path('M1290 820L1340 600L1376 820Z','#7a2a3a');
    // dây phơi kín chim
    line(560,430,560,860,'#6a3a3a',14);curve(560,440,940,540,1340,474,'#fff0d0',6);for(let i=0;i<6;i++){const u=(i+.6)/6.4,p=quad([560,440],[940,540],[1340,474],u);se(p[0],p[1]+4,.42,{mo:.7+.25*((i*7)%5),dir:i%2?1:-1,look:[i%2?-.8:-.8,.5],i,mood:n>0?-1:0,shut:undefined})}
    lungNguoi(640,900,1.35,'#5fae9a','#ffe0a0','#e8e0e8',{r:.03*sin(t*1.5)});lungNguoi(980,910,1.25,'#c94a6a','#ffd36b','#7a4a3a',{r:.03*sin(t*1.7+1)});
    // số năm nhảy
    if(n>0){const q=min(40,1+floor(39*clamp(n/1.5)));const k=1+.12*exp(-frac(n*8)*4)*(n<1.5?1:0);at(330,240,-.05,k);box(-150,-110,300,230,X.giay,18);box(-150,-110,300,56,'#d9552f',18);for(const d of[-80,80])box(d-10,-134,20,50,'#5b2a86',8);text(0,38,String(q),130,{c:'#3a1766',w:900});done()}
    done();g.restore()}
  vignette(.25,'#3a1a4a')},
'do-mo'(s){const t=s.t,m=s.hit('measure the beak'),L=s.hit('let it go'),Q=s.on('Thousands of',.55,.2,inOut),f=s.hit('strong feelings');
  if(Q<1){bg('#7fd0e8','#c9efd0','#ffe9a0');glow(1500,240,500,'#fff6c8',.8);for(let i=0;i<6;i++)xuongRong(140+i*380,1080,1.3+.3*(i%2),i%2?'#8fcf8a':'#7abf7a');dim(.12,'#fff0c8');
    const g1=outBack(clamp((t+.25)/.45)),di=L>0?inCubic(L/.55):0,kep=smooth((m+.1)/.35)*(1-smooth((L+.1)/.2));camera(960+20*sin(t),540,1+.04*s.p+.05*kep);
    // tay giữ, chim to kín khung
    at(1500*0,0,0);se(700+1300*di,1330-2100*di+(1-g1)*500,3.1,{mo:1.15,look:L>0?[.6,-.6]:kep>.4?[.95,.25]:[.3*sin(t*5),.1],lid:L>0?0:.1+.35*kep,mood:kep>.3?-1:0,vo:L>0?1:0,chan:0,i:1,ha:L>.0?.7:0});done();
    if(L<.5){const e=L>0?inCubic(L/.45):0;tay(330-900*e,1120+200*e,-.35,2.3,{nam:.55,ao:'#5fae9a',da:'#e0a07a'})}
    // thước kẹp kẹp ngang mỏ
    const kx=lerp(2300,1300,outCubic(clamp((m+.75)/.6)))+900*(L>-.05?inCubic((L+.05)/.4):0),mo2=lerp(120,0,kep);at(kx,640,0,1.25);box(-60,-420,70,560,'#c9d2e8',10);for(let i=0;i<16;i++)line(-52,-400+i*30,-30,-400+i*30,'#5b6a8a',4);path(`M10 ${-104-mo2}H-190L-206 ${-122-mo2}L-60 ${-160-mo2}H10Z`,'#a9b4d0');path('M10 40H-190L-206 58L-60 96H10Z','#a9b4d0');box(-80,-190-mo2,130,100,'#d9552f',14);box(-64,-172-mo2,92,46,'#c9ff5a',6);done();tay(kx+330,600,PI+.1,1.7,{nam:.8,ao:'#c94a6a',da:'#e0a07a',lat:-1});
    if(L>0)for(let i=0;i<9;i++){const k=clamp(L/.9);at(880+260*(rand(i)-.5)*4*k,620-300*k*rand(i+4)+500*k*k,L*5+i,1);path('M-34 0Q0-18 34 0Q0 18-34 0','#c9a58a');done()}done()}
  if(Q>0){g.save();g.translate(0,1080*(1-Q));g.beginPath();g.rect(0,0,W,H);g.clip();bg('#ffb27a','#ff8a72','#c94a6a');sun(300,260,100,{halo:2});{const z=smooth((f+.25)/.6);camera(lerp(1010,800,z)+(z>.5?5*sin(t*31)*bump(frac(f*1.1),0,.08,.25,.4):0),lerp(620,690,z),lerp(1.14,2.15,z))}hills(760,'#a83f5a',{amp:30,seed:3});box(-100,800,2200,400,'#7a2a4a');for(let i=0;i<16;i++)oval(130*i,850+90*rand(i),70,8,'#ffffff14');
    // hàng dài chim xếp lượt, con nào cũng cáu
    const di=-t*46;for(let i=11;i>=0;i--){const x=2700-i*180+((di%180)+180)%180,k=.62;if(x<1050)continue;se(x,850-(i%2)*8,k,{dir:-1,mo:.65+.3*((i*5)%5),mood:-1,lid:.28,look:[.7,f>0?-.1:.1],i,ha:f>0?bump(frac(f*1.1+i*.37),0,.1,.25,.4)*.7:0})}
    // bàn tay dán đầy băng cá nhân
    const c0=f>0?1:0,bi=bump(f,.0,.1,1.1,1.4);at(430,640+10*sin(t*2),.16);tay(-40,0,.0,1.75,{nam:0,ao:'#5fae9a',da:'#e0a07a'});for(let i=0;i<4;i++){at(190+20*(i%2),-62+i*44,.25*(i%2?1:-1));box(-32,-15,64,30,'#fff0d8',14);box(-13,-15,26,30,'#ffc9a0');done()}done();
    se(lerp(930,790,bi),850,.98,{dir:-1,mo:1.5,mood:-1,lid:.2,look:[.9,0],ha:.9*(1-bi)*(f>-.6?1:0),i:20,cui:.1*bi});if(bi>.5&&f<.7)for(let i=0;i<6;i++){const a=i/6*TAU;line(605+cos(a)*50,625+sin(a)*50,605+cos(a)*100,625+sin(a)*100,'#fff6c8',10)}
    done();g.restore()}
  vignette(.22,'#5a1a3a')},
'han-han'(s){const t=s.t,k=s.on('the rain did',2.6,.2,x=>x),h=s.hit('ran out'),n=clamp((t-s.at('The small soft')+.2)/(s.at('ran out')-s.at('The small soft')+.7)),D=s.on('Only big',.9,.25,inOut);
  if(D<1){camera(960,540,lerp(1.25,1,s.p*1.7)*(1+1.8*inCubic(D)),.06*sin(t*.3));bg(mix('#4fae5a','#e8a860',k),mix('#4fae5a','#e0985a',k));
    for(let i=0;i<60;i++)blob(2300*rand(i)-190,1500*rand(i+7)-200,90+90*rand(i+3),alpha(mix(i%2?'#5fbf62':'#3f9a52',i%2?'#f0b870':'#d08a50',clamp(k*1.6-rand(i)*.6)),.8),{seed:i,sp:0});
    [[500,360],[1300,300],[960,760],[1720,820],[180,860]].forEach(([x,y],i)=>nut(x,y,clamp(k*1.5-i*.12),i*11+2,'#8a4a3a',16,560));
    for(let i=0;i<26;i++){const x=2100*rand(i+20)-90,y=1200*rand(i+31)-60,q=clamp(k*1.8-rand(i+3)*.8),z=lerp(1,.0,q);if(z>.05){at(x,y,rand(i)*6,z*1.1);for(let j=0;j<6;j++){at(0,0,j/6*TAU);path('M0 0Q26-14 60 0Q26 14 0 0',j%2?'#8fdc6a':'#6fc45a');done()}dot(0,0,10,'#ffd36b');done()}}
    // hạt nhỏ biến mất từng cụm; hạt gai nằm lại
    for(let i=0;i<150;i++){const cx=floor(i/15),x=190+(cx%5)*390+150*(rand(i)-.5)*2,y=280+floor(cx/5)*520+130*(rand(i+5)-.5)*2,q=clamp((n*11-cx-rand(i))/.8);if(q<1)hatNho(x,y,1.35*(1-q),i)}
    [[430,560],[1130,520],[1560,540],[760,240],[1320,900],[240,180],[1800,330]].forEach(([x,y],i)=>{softShadow(x+10,y+34,60,30,.3);hatGai(x,y,.62,i*1.1)});
    // bóng chim lướt qua trên mặt đất
    for(let i=0;i<3;i++){const u=frac(t*.28+i*.33),x=lerp(-300,2300,u),y=300+i*230+120*sin(u*5+i);g.save();fade(.28);at(x,y,.2,1.1);const w=.6+.4*sin(t*15+i);path(`M70 0C40-22-20-20-90-8L-120-24V24L-90 8C-20 20 40 22 70 0Z`,'#2a1048');for(const d of[-1,1])path(`M20 0C10 ${d*70*w} -30 ${d*150*w} -70 ${d*150*w}C-50 ${d*70*w} -40 ${d*30} -40 0Z`,'#2a1048');done();g.restore()}
    done()}
  if(D>0){g.save();fade(smooth(D*2-.8));bg('#ffd98a','#ffae5a','#f0703f');sun(1480,300,150,{halo:2.6});rays(1480,300,{a:.13,c:'#fff6c8'});camera(lerp(900,980,s.p),540,lerp(1.2,1,D));hills(640,'#e0804a',{amp:36,seed:5});for(let i=0;i<4;i++)xuongRong(200+i*520,660,.5+.1*(i%2),'#b88a4a');path('M-200 680Q960 620 2120 680V1300H-200Z',vgrad(640,1080,'#e8985a','#b85a3f'));
    for(let i=0;i<4;i++)nutN(300+i*480,860+90*(i%2),1,i*7+4,'#7a3a36',16,460);for(let i=0;i<9;i++){const x=120+i*230;softShadow(x,745+10*sin(i),50,9,.3);hatGai(x,720+10*sin(i),.42,i*.9)}
    // hạt gai khổng lồ lăn vào
    const q=outCubic(D),x=lerp(2500,1010,q);softShadow(x,1010,330,40,.45);hatGai(x,800,3.5,-6*(1-q)-.1+.02*sin(t*2));const sp=frac(t*.5);spark(x+190,560,40*sin(sp*PI),'#ffffff',t);se(330,1000,1.15,{mo:.85,look:[.8,-.35],mood:1,i:4,ha:.25*bump(s.hit('Only big'),1,1.2,2.2,2.5)});done();g.restore()}
  vignette(.28,'#6a2a2a')},
'can-hat'(s){const t=s.t,cr=s.hit('crack them'),B=s.hit('With a slightly')>-.12,l=s.hit('look at it');
  if(!B){const ep=smooth((t-.2)/max(.4,s.at('crack them')-.35)),ru=cr<0?ep:0,no=cr>0?1:0,sh=shake(ru*10+30*bump(cr,0,.03,.1,.4),t);bg('#ffcf7a','#ff9a5a');sun(960,430,180,{halo:2.4});hills(700,'#c9603f',{amp:30,seed:2});g.save();g.translate(sh[0],sh[1]);
    // trong lòng mỏ nhìn ra
    const cl=lerp(130,20,ep)+(no?-10:0);if(cr<0){hatGai(960,560,2.9*(1-.03*ru),.1*sin(t*30)*ru,{});for(let i=0;i<4;i++)if(ru>.3+i*.15)nut(900+i*50,520+i*30,(ru-.3-i*.15)*2,i*5+1,'#7a3a2a',9,170)}
    else{burst(960,560,cr,{n:40,r:1100,c:['#d9a25a','#ffe0a0','#b5763a'],size:46,dur:1});for(let i=0;i<8;i++){const a=i/8*TAU+.3,d=900*outCubic(cr/1.0);at(960+cos(a)*d,560+sin(a)*d+300*cr*cr,a+cr*7,2.1);path('M-40-16Q0-44 40-10L20 26Q-20 30-40-16Z',i%2?'#d9a25a':'#b5763a');done()}blob(960,600,90,'#fff3cf',{amp:.05});oval(930,570,30,16,'#ffffff',-.5)}
    path(`M-200-200H2120V${200-cl}Q1500 ${470-cl} 960 ${480-cl}Q420 ${470-cl}-200 ${200-cl}Z`,'#ff9a4a');path(`M-200-200H2120V${120-cl}Q1500 ${390-cl} 960 ${400-cl}Q420 ${390-cl}-200 ${120-cl}Z`,'#8e2f42');for(let i=0;i<9;i++)curve(200+i*190,-60,240+i*180,160-cl,480+i*120,340-cl-30*abs(i-4),'#a84458',12);
    path(`M-200 1300H2120V${830+cl}Q1500 ${660+cl} 960 ${650+cl}Q420 ${660+cl}-200 ${830+cl}Z`,'#e07a35');path(`M-200 1300H2120V${910+cl}Q1500 ${740+cl} 960 ${730+cl}Q420 ${740+cl}-200 ${910+cl}Z`,'#8e2f42');path(`M520 1200C560 ${860+cl} 760 ${800+cl} 960 ${806+cl}C1160 ${800+cl} 1360 ${860+cl} 1400 1200Z`,'#ff8a94');line(960,850+cl,960,1100,'#d9566a',12);g.restore();vignette(.5,'#3a0f1a')}
  else{const u=t-s.at('With a slightly')+.12;bg('#c9efe8','#ffe9b8','#ffb27a');glow(1500,260,500,'#fff6c8',.9);hills(700,'#f0a878',{amp:40,seed:4});for(let i=0;i<5;i++)xuongRong(80+i*440,780,.8+.2*(i%2),'#9ac08a');camera(lerp(980,1090,smooth(u/4)),lerp(560,520,smooth(u/4)),lerp(1.0,1.42,smooth(u/4)));box(-300,900,2600,400,'#c9684a');for(let i=0;i<4;i++)nutN(200+i*560,1000,1,i+3,'#8a3f3a',14,360);
    // bàn ăn: khăn, đĩa trống
    softShadow(1010,930,420,34,.35);const cn=u>.5&&l<-.4?sin(t*34)*4:0;se(820+cn,920,2.05,{mo:.62,ha:.55,look:l>-.5?[.98,.42]:[.7,.3],mood:l>-.5?1:-1,i:2,lid:l>-.5?.05:.2,shut:l>1.1&&l<1.3?1:0,cui:.05*sin(t*34)*(cn?1:0),ngam:()=>hatGai(98,10,.72,.3)});
    se(1660,900,.8,{dir:-1,mo:1.7,look:[.5,.4],cui:.35+.35*sin(t*7),i:9});for(let i=0;i<7;i++)oval(1480+i*26,905+6*(i%2),14,6,'#d9a25a',i);
    if(l>.3){const k=outCubic((l-.3)/.6);at(1210,470-60*k,.1*sin(t*2));dot(0,-10,10*k,'#5b2a86');dot(36,-10,10*k,'#5b2a86');dot(72,-10,10*k,'#5b2a86');done()}done();vignette(.25,'#6a2a3a')}},
'nua-mi-li'(s){const t=s.t,B=s.on('And the next',.8,.3,inOut),d=s.hit('half a'),p=s.hit('That is five');
  if(B<1){bg('#3a2a6a','#a8506a','#ffae6a');sun(1300,700,130,{halo:2.6});water(740,vgrad(740,1080,'#c9607a','#4a2a6a'),{amp:6});camera(lerp(930,1000,t/4),540,1.06);path('M-200 900Q700 780 2200 900V1300H-200Z','#2a1648');
    // cây trơ, chỗ đậu trống chỉ còn nét mờ
    const C='#2a1648';line(700,960,740,420,C,44);curve(740,560,960,440,1330,470,C,24);curve(735,480,560,380,300,420,C,22);curve(1000,470,1120,360,1260,330,C,15);curve(520,400,460,300,380,260,C,14);
    [[860,512],[1010,468],[1160,458],[1300,470],[600,408],[460,398],[330,416]].forEach(([x,y],i)=>{if(i===1||i===5)se(x,y+2,.42,{mo:1.4,dir:i===1?1:-1,c:'#1f0f3a',b:'#3a2050',m:'#a8506a',look:[.3,.2],lid:.3,i});else{const u=1-clamp((t-.3-i*.22)/1.0);g.save();fade(.14+.6*u);se(x,y+2-60*(1-u)*0,.42,{mo:.7,c:'#8a5a8a',b:'#a87a9a',m:'#c98a8a',shut:1,i,dir:i%2?1:-1});g.restore()}});
    for(let i=0;i<9;i++){const k=frac(t*.09+i/9);g.save();fade(.7*sin(k*PI));at(200+i*200+90*sin(t*.8+i),200+700*k,sin(t+i));path('M-26 0Q0-13 26 0Q0 13-26 0','#e0b0c0');done();g.restore()}done()}
  if(B>0){g.save();fade(B);bg('#ffe9c0','#ffc98a','#ff9a6a');{const f5=s.on('That is five',.9,.35,inOut);camera(lerp(760,1180,f5),lerp(540,600,f5),lerp(1.28,1.55,f5)+.03*sin(t*.8))}for(let i=0;i<8;i++)box(i*270-120,0,130,1300,'#ffffff18');box(-200,900,2400,400,'#a8505a');box(-200,900,2400,20,'#c9707a');
    // mỏ mới to kín khung bên trái, nét đứt là mỏ cũ
    const q=outBack(clamp((d+.4)/.6));at(-60,560,0,1);dot(0,0,430,'#4a3560');oval(130,150,200,130,'#c9a58a',.3);eye(130,-120,112,{look:[.8,.3],lid:.1,lidc:'#3a2550'});
      const mt=lerp(0,26,clamp(q));path(`M330 20C380 ${-190-mt} 640 ${-190-mt} 960 30C760 70 480 70 330 20Z`,'#ff9a4a');path(`M330 20C480 64 760 66 920 40C700 ${200+mt} 420 ${200+mt} 330 20Z`,'#d9752f');curve(420,-90-mt*.8,600,-150-mt,790,-60,'#ffd0a0',16);line(330,24,950,32,'#a8502a',10);
      if(q>0){g.setLineDash([22,18]);path('M350-60C420-180 620-176 800-60','#5b2a86',8);path('M380 116C460 200 640 180 760 116','#5b2a86',8);g.setLineDash([])}done();
    // năm tờ giấy nhìn ngang mép
    const X0=1160;for(let i=0;i<5;i++){const e=outBack(clamp((p+.35-i*.16)/.3)),y=812-i*24;if(e<=0)continue;at(lerp(2500,X0,e),y,0);box(-10,-10,760,20,i%2?'#fff6df':'#f3e2bc',4);line(-6,9,746,9,'#c9a878',3);done()}
    if(p>-.35){softShadow(X0+360,846,420,20,.3);box(X0-40,824,840,76,'#7a3a5a',10);const k=smooth((p-.6)/.4);if(k>0){line(X0-46,706,X0-46,822,'#d9342f',9);line(X0-68,706,X0-24,706,'#d9342f',9);line(X0-68,822,X0-24,822,'#d9342f',9)}}
    if(d>-.1){const k=smooth((d+.1)/.4);const f5=s.on('That is five',.9,.35,inOut);tag(lerp(1120,1450,f5),lerp(330,600,f5),'0.5 mm',{p:k,size:lerp(110,84,f5),b:'#d9342f',r:-.04})}
    done();g.restore()}
  vignette(.28,'#3a1430')},
'mua-ve'(s){const t=s.t,r=s.hit('it poured'),v=s.on('it poured',.9,.25,inOut),S=s.on('Small seeds',.7,.3,inOut),w=s.hit('the smaller beaks');
  bg(mix('#ffcf7a','#6a8ab8',v),mix('#ffae6a','#8fc0c8',v),mix('#ff8a5a','#c9f0b8',v));if(v<1){g.save();fade(1-v);sun(1500,220,110,{halo:2.2});g.restore()}if(v>0)for(let i=0;i<9;i++)cloud(120+i*230+20*sin(t+i),lerp(-240,90+30*(i%2),v),1.5,i%2?'#4a5a8a':'#5b6a9a');
  {const w2=s.on('and now the',.9,.2,inOut);camera(lerp(lerp(960,1040,S),1330,w2),lerp(lerp(500,590,S),760,w2),lerp(lerp(1.32,1.0,S),1.62,w2)*lerp(1.0,1.05,s.p))}const x1=mix('#d08a50','#4fb85a',v);hills(660,mix('#e0985a','#7fd07a',v),{amp:60,seed:6});hills(780,x1,{amp:40,seed:9});if(v>.2){g.save();fade(v);grass(850,'#3fa850',{n:80,h:70*v});g.restore()}path('M-300 850Q960 800 2220 850V1300H-300Z',mix('#b8603f','#2f8a4a',v));
  // bục vinh quang của con mỏ to, bị mưa cuốn
  const tr=S*1;at(960-560*S,860+20*S,.0,1);box(-190,-170,380,200,'#ffd36b',16);box(-190,-170,380,34,'#fff0b0',16);path('M-40-96L0-130L40-96L24-50H-24Z','#d9552f');done();
  const bx=960-560*S,by=690+20*S;se(bx,by,1.35,{mo:1.9,look:r>0?[.3,-.6]:[.2,-.3],lid:r>0?0:.35,mood:r>0?1:0,i:3,cui:S>.5?.35+.25*sin(t*4):-.15,dir:1,ha:S>.5?.3+.3*sin(t*8):0});
  if(r<.6){g.save();fade(1-clamp(r/.5));const k=1+.04*sin(t*6);at(bx+62,by-392,-.12,k*.9);path('M-64 0L-72-58L-34-28L0-76L34-28L72-58L64 0Z','#ffc93d');done();g.restore()}
  // hạt nhỏ khắp nơi, chim mỏ nhỏ ăn như máy
  if(v>.3)for(let i=0;i<90;i++){const x=2300*rand(i)-190,y=880+200*rand(i+4),q=clamp((r-.4-rand(i+8)*1.4)/.4);if(q>0)hatNho(x,lerp(-100,y,inCubic(q))-30*bump(q,.8,.9,.95,1),1.25,i)}
  [[960,950,1.0,0],[1340,900,.8,1],[1700,975,1.05,2]].forEach(([x,y,k,i])=>{const e=outBack(clamp((s.hit('Small seeds')+.3-i*.2)/.5));if(e<=0)return;const pk=abs(sin(t*9+i*2));se(x+(1-e)*900,y,k,{dir:1,mo:.55,cui:.95*pk,look:[.6,.4],vui:1,i:i+5,ha:.4*(1-pk),c:'#5a4a78'});for(let j=0;j<3;j++){const u=frac(t*2.6+j/3+i*.2);hatNho(x+(150-50*u)*k,y-10-110*u*k,.9*(1-u*.5),j)}});
  // hạt tuột khỏi mỏ to
  if(S>.5)for(let j=0;j<4;j++){const u=frac(t*1.2+j/4);hatNho(bx+230+60*u,by-190+30*j*0+420*u*u,1.4,j)}
  done();if(v>0)mua({a:.5*v,ang:.12,n:100,len:120,c:'#e8f8ff'});vignette(.22,'#1a2a4a')},
'khach-to'(s){const t=s.t,a=s.hit('moved in'),e=s.hit('ate the big'),D=s.on('When the next',.8,.3,inOut),w=s.hit('the wrong thing');
  if(D<1){const dn=outCubic((a+.9)/.9),im=a>0?exp(-a*4):0,sh=shake(26*im,t);bg('#4fb8d8','#a8e8d0','#fff0b0');sun(1180,250,130,{halo:2.4});rays(1180,250,{a:.15,c:'#fffbe0'});clouds(4,{y0:100,y1:360,s:.9});camera(960+sh[0],540+sh[1],lerp(1.08,1,s.p));
    // sát đất nhìn lên: cỏ và hạt to tiền cảnh
    path('M-200 850Q960 790 2120 850V1300H-200Z','#3f9a52');const by=lerp(-700,900,dn);softShadow(1130,905,520*clamp(dn),46*clamp(dn),.45);se(980,by,3.05,{mo:2.1,vo:a<.05?1:0,c:'#2a1a44',b:'#6a4a6a',m:'#ffb05a',look:e>-.2?[.4,.8]:[.2,.5],lid:.18,i:1,cui:e>-.3?.5+.35*sin(t*8):0,ha:e>-.3?.5+.4*sin(t*8):0});puff(1000,900,a,{r:420,c:'#e8f8d0',dur:.9,n:14});
    // hạt to bị hốt sạch
    for(let i=0;i<9;i++){const x=1100+i*95,y=930+30*(i%3),q=clamp((e+.1-i*.13)/.3);if(q>=1)continue;at(lerp(x,1330,q),lerp(y,560,q),q*4,1-q*.5);hatGai(0,0,.62,i);done()}
    // con sẻ thường há hốc mỏ
    se(300,980,1.0,{mo:1.3,look:[.8,-.8],mood:1,ha:a>0?.8:0,i:6});grass(1080,'#2f7a4a',{n:46,h:120,w:22});done()}
  if(D>0){g.save();g.beginPath();poly2([[W*(1-D*1.35),0],[W+9,0],[W+9,H],[W*(1-D*1.35)+W*.3,H]]);g.clip();bg('#ffb25a','#f0703f','#a83a42');sun(420,260,170,{halo:2.8});{const z=smooth((w+.3)/.7);camera(lerp(lerp(930,1000,s.p),880,z),lerp(540,650,z),lerp(lerp(1.1,1.0,D)+.05*s.p,1.62,z))}hills(690,'#c9503f',{amp:40,seed:11});path('M-200 780Q960 720 2120 780V1300H-200Z','#8a3040');for(let i=0;i<4;i++)nutN(200+i*520,890+90*(i%2),1,i*3+9,'#4a1430',16,460);
      const u=s.hit('When the next');
      // con mỏ to: đói, đĩa trống; con mỏ nhỏ nhặt hạt li ti trong kẽ nứt
      softShadow(600,960,220,26,.4);se(560,950,1.75,{mo:2.0,look:[.7,.55],mood:1,lid:.15,i:2,cui:.55*bump(u,1.0,1.4,2.2,2.6)+.06*sin(t*5),ha:w>0?.25:0,shut:w>.6&&w<.8?1:undefined});at(940,945);oval(0,0,130,26,'#fff0d0');oval(0,-3,100,16,'#e0c8a0');done();for(let i=0;i<10;i++)hatNho(1230+i*56,960+36*sin(i*2),1.0,i);
      const pk=abs(sin(t*7));se(1560,960,1.35,{dir:-1,mo:.55,cui:.95*pk,look:[.6,.4],i:8,c:'#5a4a78',ha:.4*(1-pk)});
      if(w>-.1){const k=outBack((w+.1)/.35);at(1100,430,.0,k);dot(5,8,84,'#0d052444');dot(0,0,80,'#d9342f');poly([[-32,-32],[32,32]],'#fff0d0',26,false);poly([[32,-32],[-32,32]],'#fff0d0',26,false);done()}done();g.restore()}
  vignette(.28,'#3a1430')},
'de-bai'(s){const t=s.t,q=s.hit('kept changing'),R=t*.62+.4,k=frac(R),id=floor(R)%3;bg('#2a1a5e','#5b2a86','#c9507a');stars({n:70,a:.5});camera(960,lerp(560,520,s.p),lerp(1.1,1,s.p));
  // đĩa đảo xoay như đĩa hát: nắng, mưa, hạn
  at(960,760,0,1);softShadow(0,150,860,120,.5);g.save();g.scale(1,.42);dot(0,60,800,'#3a1430');dot(0,0,800,'#a8654a');const TH=[['#ffd98a','#f0a85a'],['#5fc46a','#3f9a5a'],['#e0804a','#a8503f']];const goc=-R/3*TAU+PI/2+PI/3;
    for(let i=0;i<3;i++){const a=goc+i/3*TAU;g.beginPath();g.moveTo(0,0);g.arc(0,0,770,a-PI/3,a+PI/3);g.closePath();fill(TH[i][0]);g.beginPath();g.moveTo(0,0);g.arc(0,0,470,a-PI/3,a+PI/3);g.closePath();fill(TH[i][1])}dot(0,0,190,'#ffe9b8');g.restore();
    for(let i=0;i<3;i++){const a=goc+i/3*TAU;for(let j=0;j<5;j++){const b=a+(j-2)*.36,r=640-90*(j%2),x=cos(b)*r,y=sin(b)*r*.42,z=.6+.3*(sin(b)+1)/2;if(i===1){at(x,y,0,z);tree(0,0,.62,{c:'#2f8a4a'});done();for(let d=0;d<4;d++){const u=frac(t*1.8+d/4+j*.2);line(x-60+d*36,y-330+230*u,x-68+d*36,y-296+230*u,'#c9f0ff',5)}}else if(i===2){hatGai(x,y-26*z,.5*z,j)}else{hatNho(x,y-10,2.2*z,j);hatNho(x+36,y+4,2*z,j+1)}}}
    const cr=TH;done();
  // con chim đứng yên ở tâm, mỏ phình thon theo từng lát
  const M=[1.05,.5,2.0],a=smooth((k-.0)/.4),id0=(id+2)%3,mo=lerp(M[id0],M[id],a);se(930,770,1.75,{mo,look:[.4+.4*sin(t*2),.3],mood:1,i:1,cui:.06*sin(t*9),ha:.12});
  const wt=[[0,0],[0,0],[0,0]];at(960,120+8*sin(t*2),0,1.25*outBack(clamp(k/.25)));if(id===0)sun(0,20,52,{halo:1.9});if(id===1){cloud(0,30,.75,'#dfe8ff')}if(id===2){flame(0,70,.85)}done();
  done();vignette(.35,'#160a34')},
'khong-thang'(s){const t=s.t,n=s.on('nobody is climbing',.95,.3,inOut),h=s.hit('No sheet'),N=s.on('No sheet',.7,.25,inOut);
  bg('#8fe0f0','#d0f5d0','#fff0b0');sun(1560,210,90,{halo:2});clouds(5,{y0:80,y1:380,s:.9});
  // cảnh xoay: thang dựng rồi hóa ra nằm ngang trên cỏ
  const r=lerp(PI/2,0,n),k=lerp(1.25,.86,n);g.save();g.translate(960,lerp(540,600,n)-190*N);g.rotate(-(PI/2-r)*0);
  const L=(fn)=>{at(0,lerp(0,190,n),-r,k,k*lerp(1,.4,n));fn();done()};
  if(n>.02){at(0,0);g.save();g.translate(0,lerp(900,0,n));path('M-1300 130Q0 70 1300 130V900H-1300Z',vgrad(80,600,'#5fc45a','#2f8a4a'));for(let i=0;i<40;i++)path(`M${-1200+i*62} ${190+130*rand(i)}q8-34 ${14*sin(t+i)}-52q10 24 10 52Z`,'#8fe07a');g.restore();done()}
  L(()=>{const off=lerp(-t*190,-560,n);box(-1700,-90,3400,30,'#d9843f',12);box(-1700,60,3400,30,'#d9843f',12);box(-1700,-90,3400,10,'#ffb870',5);for(let i=-9;i<10;i++){const x=i*180+(n<.5?((off%180)+180)%180:80);box(x-13,-76,26,152,'#b8622f',10)}
    // thằn lằn hì hục leo dọc thang (trục +x)
    const x=lerp(-120,60,s.p),f=t*8*(1-n);if(n<.55)lanTren(x,0,PI/2,1.5,{mau:1,di:n<.6?f:0,ngon:1.4,vay:t*5});if(n<.3)for(let i=0;i<3;i++){const u=frac(t*1.3+i/3);dot(x+140-80*u,-70-70*u+i*60,9*(1-u),'#c9f0ff')}});
  if(n>=.55){const q=[[70,-20],[20,-14],[-60,8],[-150,14],[-240,20],[-330,10],[-410,40+14*sin(t*3)]];at(40,70,0,1);lan(q,{w:48,goc:-.12,look:[h<-1?-.8:.2,-.5],mood:1,vui:-.4,lid:.2,shut:bump(h,-2.2,-2.0,-1.6,-1.4)>.5?1:undefined,chan:[{u:.08,x:96,y:96,b:-1,r:0,xa:1},{u:.4,x:-120,y:92,b:-1,r:0,xa:1},{u:.43,x:-200,y:112,b:-1,r:0},{u:.12,x:30,y:118,b:-1,r:0}]});done()}
  // các con khác thong thả bước ngang qua thang
  if(n>.4){const a=smooth((n-.4)/.5);const tt=t;se(lerp(-1200,-820,a)+t*30,270,.95,{mo:1.1,look:[.6,.3],i:2});at(lerp(1500,560,a)-t*20,270,0,1.0);path('M-100-40C-110-130 90-140 110-40Z','#7a5ad0');for(let i=0;i<3;i++)curve(-60+i*50,-44,-50+i*50,-100,-20+i*40,-112,'#c9b0ff',8);oval(-130,-44,44,30,'#ffb27a');eye(-146,-54,11,{look:[-.6,.2]});for(const d of[-60,-20,40,80])limb(d,-36,d+16*sin(tt*6+d),0,20,22,1,'#ffb27a',16);done();
    at(-330,400,0,1.0*a);path('M-34 0C-26-40-34-70-40-90H40C34-70 26-40 34 0Z','#fff0d0');path('M-100-80C-100-160-50-190 0-190C50-190 100-160 100-80C60-62-60-62-100-80Z','#e8453c');dot(-40,-130,15,'#fff');dot(34,-146,19,'#fff');eyes(0,-46,10,{gap:2.6,look:[.5,-.4]});done()}
  g.restore();
  // hàng giấy ngang nhau, tờ mới vừa rơi xuống cuối hàng
  if(N>0){g.save();fade(1);const y0=lerp(1500,850,N);box(-100,y0+150,2200,400,'#5b2a86');box(-100,y0+150,2200,18,'#8a4fc0');for(let i=0;i<7;i++){const nw=i===6,q=nw?outBack(clamp((s.hit('It is only')+.1)/.5)):1;if(q<=0)continue;giay(170+i*262,nw?lerp(-300,y0,q):y0,.95,(nw?(1-q)*1.5:0)+.03*sin(i*2),['ca','nam','buom','ca','voi','tl','tl'][i],{ngon:.8+.2*i,c:nw?'#fffdf2':mix('#e8d0a0',X.giay,i/6),muc:mix('#8a6a98',X.muc,i/6)});if(nw&&q>=1)glow(170+i*262,y0,260,X.quet,.35)}g.restore()}
  vignette(.2,'#1a3a4a')},
});

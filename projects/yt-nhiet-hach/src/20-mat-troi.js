// ===== CÔNG THỨC GỐC: MẶT TRỜI (8–16)
KZ.enter({'bay-toi':{type:'push',dir:'up',len:.55},'loi':{type:'zoom',x:960,y:540,len:.6},'ghet-nhau':{type:'cut'},'mot-gam':{type:'flash',len:.4,c:'#fff7d0'},'bi-mat':{type:'wipe',dir:'right',len:.55},'khong-mua':{type:'push',dir:'left',len:.55}});
// tên lửa nồi áp suất, mũi hướng lên. gốc giữa thân
function tenLuaNoi(x,y,s,rot=0,o={}){const {lua=1}=o;at(x,y,rot,s);if(lua>0){for(const d of[-1,0,1]){at(d*62,118,PI,.72+(d?0:.3),(.9+.15*sin(T*31+d))*lua*(d?.9:1.3));flame(0,0,1.1,{seed:d});done()}}
  path('M-120 20L-206 130L-104 104Z',CHAM);path('M120 20L206 130L104 104Z',CHAM2);path('M-130-90C-136 20-120 90-90 116H90C120 90 136 20 130-90Z',TOM);path('M60-90H130C136 20 120 90 90 116H20C70 80 78-10 60-90Z',TOM2);path('M-112-74C-114 0-106 60-90 84C-84 40-96-20-88-76Z',TOM3);path('M-140-92C-120-190 120-190 140-92Z','#dfe6fa');path('M30-164C100-150 130-122 140-92H60C66-120 56-146 30-164Z','#a5b0da');box(-150,-104,300,28,'#f7fbff',12);box(-26,-196,52,36,DONG,8);dot(0,-204,16,TOM);
  for(const d of[-1,1])box(d*150-24,-70,48,26,CHAM,8);dot(0,0,66,'#dfe6fa');dot(0,0,54,'#123a6a');clip(()=>g.arc(0,0,54,0,TAU),()=>{at(-2,104,0,.36);bep(0,118,1,{soot:.5,bong:false,look:o.look||[0,-.5],smile:.9,open:.4,kinh:o.kinh||0});done()});g.beginPath();g.arc(0,0,48,PI*1.1,PI*1.45);pen('#ffffffcc',8);for(let i=0;i<8;i++)dot(cos(i*TAU/8)*60,sin(i*TAU/8)*60,4,'#8b98c8');done()}
// hộp thủy tinh một lít
function hopLit(x,y,s,ve,o={}){at(x,y,0,s);box(-104,-104,208,208,o.nen||'#ffffff22',18);clip(()=>g.roundRect(-104,-104,208,208,18),()=>ve());g.beginPath();g.roundRect(-104,-104,208,208,18);pen('#ffffff',9);line(-84,-60,-84,40,'#ffffffaa',9);path('M-60-108Q0-172 60-108','#ffffff',11);done()}
function _song(x,y,n,c,k){for(let i=0;i<n;i++){const u=frac(T*.8+i/n);g.save();fade(sin(u*PI)*k);const X=x+(i-(n-1)/2)*62,Y=y-u*130;g.beginPath();g.moveTo(X,Y+40);g.bezierCurveTo(X+24,Y+20,X-24,Y,X,Y-22);pen(c,10);g.restore()}}
function nenLoi(o={}){const {x=960,y=540,c=['#ff8a1f','#ffb52a','#ffe26a','#fff8d0']}=o;bg('#d9421a');for(let i=0;i<7;i++){blob(x,y,1250-i*165,mix(mix('#c2331c',c[0],min(1,i/2.5)),c[2],clamp((i-2)/4)),{seed:i+2,amp:.05,sp:.35,n:18})}glow(x,y,520,c[3],.95)}
KZ.film({
'bay-toi'(s){const k=s.on('One hundred and fifty',1.6,.2,inOut),d=s.on('straight down',1.1,.25,inCubic),dt=s.hit('straight down'),q=clamp(s.t/s.d);
  if(d<.98){bg('#120b46','#3b1a7a','#8a2a7a');stars({n:190,dx:-s.t*160,dy:s.t*40});nebula(['#5a1f9c','#d8488f','#ff8a3a'],{a:.42});const z=1+2.6*d;camera(lerp(960,1380,d),lerp(540,470,d),z);
    earth(lerp(240,-420,smooth(s.t/3.2)),lerp(960,1240,smooth(s.t/3.2)),440,{});
    const R=lerp(110,430,k);matTroi(lerp(1600,1400,k),lerp(260,460,k),R,{smile:.8,look:[-.8,.3],mood:.4,mat:R>150||true});
    for(let i=0;i<3;i++){const u=frac(s.t*.35+i/3);rock(lerp(2100,-200,u),160+i*330,34+i*14,{seed:i+2,rot:T+i,c:'#7a5aa0'})}
    const x=lerp(lerp(480,760,smooth(s.t/2.6)),1290,d),y=lerp(lerp(800,610,smooth(s.t/2.6)),480,d)+12*sin(T*2),sc=lerp(1.5,.5,d);tenLuaNoi(x,y,sc,lerp(.72,1.32,smooth(s.t/2.4))+.03*sin(T*3),{look:[.8,-.5]});
    if(k>0&&d<.3){const n=Math.round(150*smooth(clamp(s.hit('One hundred and fifty')/1.6)));tag(560,960,enNum(n*1e6)+' km',{p:k*(1-d*3),size:62,b:TOM,r:0})}done()}
  if(d>.45){const a=clamp((d-.45)/.3);g.save();fade(a);bg('#ff7a1f');const sp=max(0,dt)*1.5;for(let i=11;i>=0;i--){const u=frac((i/12)-sp*.45),r=60+1500*u*u,C=['#c9341a','#f2641e','#ff9a26','#ffc53a'][(i)%4];blob(960,540,r+80,C,{seed:i,amp:.09,n:14,sp:.5})}/* vòng xa trước */
    const L=[];for(let i=0;i<12;i++)L.push([frac((i/12)+sp*.45),i]);L.sort((a,b)=>b[0]-a[0]);for(const[u,i]of L)blob(960,540,40+1500*u*u,['#d23c1b','#f2641e','#ff9226','#ffb52e','#ffd23a','#ff9226'][i%6],{seed:i,amp:.1,n:14,sp:.5});glow(960,540,420,'#fff7c8',1);
    for(let i=0;i<34;i++){const an=rand(i)*TAU,u=frac(rand(i+4)+T*1.3),r0=120+1100*u*u;line(960+cos(an)*r0,540+sin(an)*r0,960+cos(an)*(r0+60+220*u),540+sin(an)*(r0+60+220*u),'#fff3b0',4+7*u)}
    tenLuaNoi(960+30*sin(T*5),600+14*cos(T*7),lerp(1.35,.8,clamp(dt/1.4)),.06*sin(T*6),{look:[0,-1],kinh:1});g.restore()}
  vignette(.25)},
'loi'(s){const h=s.on('fifteen million',.5,.2),q=s.on('Every second',.8,.25,inOut),n=s.on('six hundred million',.5,.2),qt=s.hit('Every second');
  if(q<1){camera(lerp(760,860,smooth(s.t/3)),lerp(560,520,smooth(s.t/3)),lerp(1.5,1.22,smooth(s.t/3.4)));nenLoi({x:1140,y:470});
  for(let i=0;i<84;i++){const u=frac(rand(i)+s.t*(.09+.05*rand(i+4))),a=rand(i+9)*TAU+u*5.2,r=lerp(1180,70,pow(u,.8)),x=1140+cos(a)*r,y=470+sin(a)*r*.72,z=lerp(26,11,u)*(.8+.5*rand(i+2));dot(x-cos(a+1.35)*z*1.4,y-sin(a+1.35)*z,z*.7,'#ff8a5a88');hat(x,y,z,'p',{face:false})}
  for(let i=0;i<7;i++){const c=frac(s.t*.9+i/7),a=i*2.4+floor(max(0,s.t*.9+i/7))*1.7,x=1140+cos(a)*130*rand(i+3),y=470+sin(a)*100*rand(i+5);if(c<.4){glow(x,y,170*(1-c/.4),'#ffffff',1);spark(x,y,64*(1-c/.4),'#ffffff',a)}}
  hat(lerp(1980,1560,smooth(s.t/2))+16*sin(T*2),860+14*cos(T*2.4),130,'p',{look:[-.7,-.6],mood:-.6,rot:.2*sin(T*1.6)});
  const gy=905+12*sin(T*1.5);line(90,gy,90,-200,'#5a1a2a',14);line(700,gy,700,-200,'#5a1a2a',14);box(30,gy,730,34,'#5a1a2a',8);for(let i=0;i<9;i++)box(44+i*80,gy+8,56,10,'#ffb23e',4);line(40,gy-170,750,gy-170,'#7a2a34',12);for(let i=0;i<5;i++)line(70+i*160,gy,70+i*160,gy-170,'#7a2a34',10);
  bep(350,gy+6,1.4,{bac:true,gang:'#aab6da',soot:.2,kinh:1,look:[.6,-.3],smile:.9,open:.2,rh:[178,-240],lh:[-110,-70],nga:-.05,cam:()=>{at(0,20,1.05);line(0,40,0,-250,'#8b98c8',15);path('M-46-296C-46-240 46-240 46-296Z','#dfe6fa');dot(0,-292,30,'#fff3a0');glow(0,-292,110,'#ffe75e',.8);done()}});
  done();tag(1330,130,'15,000,000 °C',{p:h*(1-s.on('Every second',.25,.55)),size:84,b:'#b3262b',r:-.02})}
  // nửa sau: đứng dưới chân thác hydro, đầu bếp bé tí trên giàn
  if(q>0){g.save();g.beginPath();g.rect(-60,-40,2100,1180*q);g.clip();bg('#8c1c14','#f0601e','#ffd05a');const qz=smooth((qt+.2)/2.6);camera(lerp(860,930,qz),lerp(330,560,qz),lerp(1.42,1.0,qz)+.05*smooth((qt-2.6)/3));
    for(let i=0;i<9;i++){g.save();fade(.35);path(`M${-200+i*280} -200C${-120+i*280+60*sin(T*.6+i)} 300 ${-260+i*280} 700 ${-160+i*280} 1200H${-20+i*280}C${-100+i*280} 700 ${40+i*280} 300 ${-60+i*280} -200Z`,i%2?'#ff8a2f':'#c93a1a');g.restore()}
    glow(1000,1000,1000,'#fff3a0',.95);path('M560-200C600 260 520 640 420 960H1580C1480 640 1400 260 1440-200Z','#d9301f');path('M700-200C730 260 680 640 610 960H1390C1320 640 1270 260 1300-200Z','#f04a2c');
    for(let i=0;i<150;i++){const u=frac(rand(i)+T*(.42+.2*rand(i+7))),w=rand(i+3)*2-1,x=1000+w*(430+150*u*u)+10*sin(T*3+i),y=-120+1080*u*u*.7+320*u,z=(15+30*pow(rand(i+5),2))*(.75+.5*u);if(i%3===0)line(x,y-z*3.4,x,y,'#ffb09a99',z*.7);hat(x,y,z,'p',{face:z>30&&i%4===0,look:[0,.8],mood:.7,smile:-.1,open:.6})}
    for(let i=0;i<3;i++)oval(1000+20*sin(T*2+i),985+i*18,640-i*130,96-i*22,['#ffb52a','#ffe75e','#fffbe0'][i]);for(let i=0;i<9;i++){const c=frac(T*1.1+i/9);dot(500+i*125,960-60*sin(c*PI),46*(1-c)+8,i%2?'#fff3a0':'#ffd23a');if(c<.5)spark(560+rand(i+floor(max(0,T)*1.1+i/9))*880,960,80*(1-c*2),'#ffffff',i)}
    for(let i=0;i<8;i++){const u=frac(T*.21+i/8),x=1520+120*sin(u*6+i*2)+60*(i%3),y=1000-1150*u;nhan(x,y,24+20*u,'He',{smile:.9,open:.4,rot:.5*sin(T+i),face:u>.1})}
    box(-300,690,700,30,'#5a1a2a',6);for(let i=0;i<10;i++)box(-290+i*70,698,46,8,'#ffb23e',3);line(380,690,380,-300,'#5a1a2a',12);line(20,560,390,560,'#7a2a34',9);bep(210,692,.78,{bac:true,gang:'#aab6da',soot:.2,kinh:1,look:[.8,-.7],smile:.4,open:1,mood:1,lh:[-120,-240],rh:[140,-250],bl:1,br:-1,lean:-.08,bong:false});
    tag(1000,170,'600,000,000 t / s',{p:n,size:92,b:CHAM,r:-.02});done();g.restore()}
  vignette(.28,'#7a1410')},
'ghet-nhau'(s){const a=s.on('Every hydrogen',.55,.15,inOut),wide=s.on('they push',.5,.35,inOut),e=s.hit('same electric'),ph=s.hit('push each other');
  // 1. hai khuôn mặt gườm nhau sát ống kính
  if(a<1){const v=smooth(s.t/1.9),R=15*sin(T*41)*v;bg('#ff7a4a','#d83a5a','#7a1a6a');camera(960,560,lerp(1.0,1.14,v),.05-.07*v);rays(960,560,{n:26,c:'#ffe08a',a:.3,sp:.02});glow(960,560,620,'#ffe14a',.8*v);
    for(const d of[-1,1])hat(960+d*(lerp(1040,640,v)+R*.4),580+d*30,540,'p',{look:[-d,.05],mood:-1,smile:-.7,open:.35+.35*abs(sin(T*8+d)),rot:-d*.1*v});
    for(let k=0;k<3;k++){g.beginPath();for(let i=0;i<=12;i++)g.lineTo(960+(rand(i+k*17+floor(max(0,T)*15))-.5)*110*v,-60+i*104);pen(['#ffe14a','#ffffff','#fff3a0'][k],[24,10,5][k]*v)}done()}
  // 2. nhìn từ trên: cả chảo hạt, đứa nào cũng đeo một dấu cộng, đứa nào cũng chừa khoảng cách
  if(a>0&&wide<1){g.save();g.beginPath();g.arc(960,540,1160*a,0,TAU);g.clip();bg('#0f4a5a');camera(960,540,lerp(1.55,1.02,smooth((s.t-s.at('Every hydrogen'))/3.4)),.12*sin(s.t*.35));dot(960,560,640,'#0a2f3c');dot(960,540,630,'#8fa2c8');dot(960,540,596,'#2a3458');dot(960,540,560,'#38446e');box(1560,490,760,100,'#1b2244',40);box(1560,490,760,34,'#4a5688',17);
    const Z=[[0,0]];for(let k=1;k<4;k++)for(let i=0;i<6*k;i++){const q=i/(6*k)*TAU+k*.3;Z.push([cos(q)*k*158,sin(q)*k*158])}
    Z.forEach(([x,y],i)=>{const n=1+.03*sin(T*7+i*2),X=960+x*n+5*sin(T*11+i),Y=540+y*n+5*cos(T*13+i*3),v=outBack(clamp((e+.5-hypot(x,y)*.0014)/.3));for(let k=0;k<3;k++){const q=k*TAU/3+T*.7+i;g.beginPath();g.arc(X,Y,76,q,q+1.2);pen('#5af0ff',5)}hat(X,Y,52,'p',{look:[sin(T*2+i),.2*cos(T+i)],mood:-.8,smile:-.6,phong:.3*abs(sin(T*3+i))});if(v>0){at(X+34,Y-38,.12*sin(T*4+i),v);dot(0,0,33,'#ffffff');dot(0,0,27,'#ffb52a');box(-17,-5,34,10,'#fff',3);box(-5,-17,10,34,'#fff',3);done()}});done();g.restore()}
  // 3. sàn đấu: lao vào, bật ra, một đứa văng thẳng vào ống kính
  if(wide>0){g.save();g.beginPath();g.rect(-60,1160*(1-wide)-40,2100,1300);g.clip();const vg=clamp((s.t-(s.d-1.02))/.45);camera(960,540,.92+.03*s.p);bg('#5a1470','#b0246e','#ff6a4a');rays(960,560,{n:22,c:'#ffb07a',a:.2,sp:.015});oval(960,880,900,170,'#7a1a5c');oval(960,868,880,156,'#a52a70');oval(960,860,620,100,'#c93a7c');
    for(let i=0;i<16;i++){const q=PI+(i+.5)/16*PI,x=960+cos(q)*1050,y=690+sin(q)*560;hat(x,y+10*abs(sin(T*3+i)),62+16*(i%3),'p',{look:[-cos(q),.5],mood:-.7,smile:-.4,phong:.4*max(0,sin(T*2+i))})}
    const C=1.35,u=frac(max(0,ph-.15+C)/C),vao=u<.42?inCubic(u/.42):1-outCubic((u-.42)/.58),gap=lerp(520,196,vao),ep=smooth((vao-.8)/.2),nay=u>.42?1-(u-.42)/.58:0,ff=max(ep,nay>.4?nay:0);
    if(ff>.05){for(let j=0;j<5;j++)for(const d of[-1,1]){g.beginPath();const X=960+d*(14+j*24*(1.2-vao*.5));g.moveTo(X,330+j*26);g.quadraticCurveTo(X-d*46,560,X,790-j*26);g.save();fade(ff*(1-j*.16));pen(j%2?'#ffffff':'#ffe14a',13-j*1.5);g.restore()}glow(960,560,340*ff,'#ffe14a',.7*ff)}
    for(const d of[-1,1]){if(d>0&&vg>0)continue;const x=960+d*gap,y=590-72*sin(clamp((u-.42)/.58)*PI);softShadow(x,860,170,26,.5);hat(x,y,190,'p',{look:[-d,.05],mood:-1,smile:-.5,open:ep>.4?.8:.1,phong:ep,rot:d*(-.12*vao+.3*sin(nay*PI)*nay)});for(let j=0;j<3;j++){g.save();fade((nay>.2?nay:0)*.8);line(x+d*230,y-70+j*70,x+d*(330+(60*j)%90),y-70+j*70,'#fff3b0',10);g.restore()}}
    if(vg<=0)shock(960,560,(u-.42)*C,{r:520,dur:.6,c:'#fff3b0'});if(vg>0){const v=inCubic(vg),dap=clamp((s.t-(s.d-.57))/.14);at(lerp(1300,1180,v),lerp(560,520,v),1.1*(1-v),1+.1*dap,1-.04*dap);hat(0,0,lerp(150,470,v),'p',{look:[0,0],mood:1,smile:-.3,open:1,phong:dap});done();if(dap>0)for(let i=0;i<7;i++){const q=i*TAU/7+.3;line(1180+cos(q)*500,520+sin(q)*470,1180+cos(q)*(570+30*(i%2)),520+sin(q)*(530+30*(i%2)),'#ffffff',12)}}done();g.restore()}
  vignette(.26,'#2a0626')},
'dinh'(s){const cr=s.hit('really hard'),j=s.hit('Then they join'),m=s.hit('a little mass'),e=s.hit('a lot of energy'),fu=s.on('That is fusion',.5,.1);
  const v=clamp((cr+1.6)/1.9),X=lerp(lerp(330,640,smooth(clamp(s.t/1.6))),0,inCubic(clamp((j+1.2)/1.15))),hop=j>-.05,E=clamp((e+.1)/.5);const sh=shake(hop&&j<.6?24*(1-j/.6):e>0&&e<.7?20*(1-e/.7):2);
  camera(960+sh[0],540+sh[1],1.02+.1*(hop?outCubic(j/1):0)-.08*E);bg('#170a4a','#4a1690','#170a4a');
  // đường hầm tốc độ
  for(let i=0;i<9;i++){const k=frac(i/9+s.t*(hop?.12:.6)),r=60+1100*k*k;g.save();fade(.6*k);g.beginPath();g.ellipse(960,540,r*1.5,r*.62,0,0,TAU);pen(['#7a3fe0','#d8488f','#3a6ff0'][i%3],10+24*k);g.restore()}
  if(!hop)speedLines({n:44,a:.5,c:'#ff9ad0',sp:3.2,len:420});else motes(30,{c:['#ffd86e','#ff9ad0'],r:7,a:.8});
  if(!hop){for(const d of[-1,1]){const x=960+d*(150+X);path(`M${x+d*60} ${540-130}L${x+d*760} 540L${x+d*60} ${540+130}Z`,'#ff8a3a99');path(`M${x+d*60} ${540-84}L${x+d*520} 540L${x+d*60} ${540+84}Z`,'#ffe14acc');hat(x,540+8*sin(T*30+d),156,'p',{look:[-d,0],mood:-1,smile:.4,open:.7,rot:-d*.1})}}
  else{burst(960,540,j,{n:36,r:720,size:30,dur:.9});shock(960,540,j,{r:900,dur:.7});const roi=clamp((m+.05)/1.1),no=e>-.05;const q=outBack(clamp(j/.35));glow(960,540,520,'#ff9ad0',.6);
    nhan(960,540+10*sin(T*2),132*lerp(1.2,1,q),'D',{smile:.9,mood:.3,look:[no?.7:roi>0?.9:0,no?-.6:-.2],open:no?.8:.1,rot:.1*sin(T*2)});
    if(m>-.05&&!no){const x=960+430*outCubic(roi),y=540-250*sin(roi*PI*.62);at(x,y,T*3,1+.3*sin(T*20)*roi);path('M-34-20L-6-38L32-24L38 10L10 36L-28 26Z','#ffe9b0');path('M-6-38L32-24L38 10L10 0Z','#ffc24a');done();glow(x,y,130+90*roi,'#ffe14a',.9)}
    if(no){const x=1390,y=325;glow(x,y,1700*outCubic(E),'#ffe14a',.95);glow(x,y,900*outCubic(E),'#fff7c8',1);rays(x,y,{n:24,c:'#ffffff',a:.45*E,r:1900,sp:.05});spark(x,y,250*outBack(E)*(1+.06*sin(T*9)),'#ffffff',T*.4);shock(x,y,e,{r:1200,dur:.8,c:'#fff',w:70});nhan(960,540+10*sin(T*2),132,'D',{smile:1,mood:.5,look:[.8,-.7],open:.8})}}
  tag(620,880,'FUSION',{p:fu,size:120,b:TOM,pad:40});done();if(cr<-2)dim(.0)},
'mot-gam'(s){const h=s.hit('One gram'),r=s.hit('eight tonnes'),k=h>.2?outCubic(clamp((h-.2)/.35)):0,b=s.on('eight tonnes',.9,.75,outBack);
  camera(lerp(760,980,s.on('as much energy',.9,.2,inOut)),lerp(600,560,s.on('as much energy',.9,.2)),lerp(1.3,1.04,s.on('as much energy',.9,.2,inOut)));bg('#ffd86e','#ff9f4a','#f2644a');sun(1520,300,150,{halo:1.6});clouds(5,{c:'#ffe9c0',y0:90,y1:330,a:.8});
  hills(720,'#d9573a',{amp:50,seed:3});for(const[x,q]of[[180,.8],[520,.55],[1720,.7]]){at(x,760,0,q);const w=.22*sin(T*1.8+x);path('M-70 0L-14-220H14L70 0H48L0-190L-48 0Z','#6a2440');line(-46,-90,46,-90,'#6a2440',10);at(0,-220,w);box(-150,-14,300,26,'#4a1838',8);path('M-190-34Q-140 0-190 40L-146 30V-24Z','#8a2a44');box(120,-34,60,70,'#8a2a44',8);done();done()}
  hills(830,'#b83c3a',{amp:26,seed:8});box(-200,880,2400,400,'#8a2a3e');box(-200,880,2400,14,'#ffb23e');
  // bập bênh: ban đầu xe bồn kéo sập bên phải
  const g0=lerp(.17,0,b)+.012*sin(T*8)*clamp(1-abs(r)*1.2);path('M820 900L960 660L1100 900Z',CHAM);path('M960 660L1100 900H1000Z',CHAM2);dot(960,664,26,DONG);
  at(960,652,g0);box(-760,-16,1520,32,KEM,14);box(-760,2,1520,14,KEM2,7);for(let i=0;i<9;i++)dot(-640+i*160,0,7,TOM);
  at(-600,-16);box(-110,-12,220,14,TOM,7);if(k>0||h>-.4){const y=lerp(-420,-40,k);glow(0,y,150+30*sin(T*9),'#ffe14a',.9);path(`M-30 ${y+28}Q-26 ${y-14} 0 ${y-24}Q26 ${y-14} 30 ${y+28}Z`,'#fff7c8');spark(0,y-10,40+10*sin(T*7),'#ffffff',T)}done();
  at(470,-16);softShadow(0,0,320,14,.3);
  // xe bồn
  box(-300,-66,600,26,'#2a1a3a',8);box(-300,-226,440,166,'#dfe6fa',80);path('M-240-226H60C118-226 140-190 140-144C140-96 110-60 60-60H-20C60-100 60-190-240-226Z','#a5b0da');box(-300,-160,440,30,TOM);for(const x of[-190,-60,60])box(x,-226,10,166,'#8b98c8');box(-120,-248,60,26,'#8b98c8',8);path('M160-60V-196Q160-216 184-216H240Q262-216 274-190L304-126V-60Z',TOM);path('M240-216Q262-216 274-190L304-126V-60H240Z',TOM2);path('M196-198H238Q250-198 258-182L280-134H196Z','#7fd6e8');_nguoiXem(232,-128,.62,4,false);path('M-90-116C-110-90-110-76-90-76C-70-76-70-90-90-116Z','#1b0b3a');for(const x of[-220,-130,40,232]){dot(x,-36,42,'#1b0b3a');dot(x,-36,20,'#8b98c8');for(let i=0;i<4;i++)dot(x+cos(i*PI/2+g0*9)*12,-36+sin(i*PI/2+g0*9)*12,3.5,'#1b0b3a')}done();done();
  // tay kẹp nhíp thả nhúm nhiên liệu
  const hy=h<.2?lerp(-360,40,outCubic(clamp((s.t+.25)/.6))):lerp(40,-560,inCubic(clamp((h-.25)/.6)));at(360,hy+130);line(-26,-340,-9,150,'#c8d2ee',13);line(26,-340,9,150,'#8b98c8',13);path('M-90-700H70L64-280Q0-230-84-280Z',KEM);path('M10-700H70L64-280Q40-262 10-258Z',KEM2);oval(-20,-250,62,50,'#f0a878');oval(34,-226,20,40,'#e08a5c',.2);done();
  tag(380,365+30*b,'1 g',{p:s.on('gram',.4,.1)*1,size:92,b:CHAM});tag(1430,800,'8 t',{p:s.on('eight tonnes',.4,.1),size:92,b:TOM2});burst(360,690,h-.5,{n:18,r:240});done();vignette(.2,'#5a1020')},
'bi-mat'(s){const sc=s.on('embarrassing',.8,.45,inOut),sl=s.on('terribly slow',.7,.3,inOut),oc=s.t/s.d;camera(lerp(960,820,sl),lerp(540,620,sl),lerp(1.04,1.3,sl));bg('#3a1a6a','#7a2a7c');for(let i=0;i<9;i++){box(i*240-60,0,120,1100,i%2?'#47207c':'#40206f')}
  // cửa sổ trăng, kệ, đồng hồ mạng nhện
  box(180,110,330,330,DONG2,20);box(200,130,290,290,'#1a1a5c',12);clip(()=>g.rect(200,130,290,290),()=>{stars({n:60,a:.9});moon(390,230,62)});line(345,130,345,420,DONG2,14);line(200,275,490,275,DONG2,14);
  box(-100,850,2200,300,'#8a4a3a');for(let i=0;i<12;i++)box(-60+i*190,858,176,16,'#a85e48',5);
  at(700,250);dot(0,0,104,DONG2);dot(0,0,88,KEM);for(let i=0;i<12;i++)line(cos(i*PI/6)*70,sin(i*PI/6)*70,cos(i*PI/6)*80,sin(i*PI/6)*80,'#4a2140',6);line(0,0,cos(T*.05-1)*62,sin(T*.05-1)*62,'#4a2140',9);line(0,0,cos(T*.01+2)*42,sin(T*.01+2)*42,TOM,11);for(let i=0;i<5;i++)curve(-100,-30+i*8,-60+i*9,-60+i*20,-20+i*12,-100,'#ffffffaa',2.5);done();
  // Mặt Trời ngái ngủ khuấy nồi
  const kh=T*.55,yy=520+10*sin(T*.8);matTroi(900,yy,300,{mu:1,lid:.55,look:[-.2,.8],smile:.2,open:bump(frac(s.t/4.2),.35,.5,.7,.82)*.95,mood:.4,shut:bump(frac(s.t/4.2),.35,.48,.72,.85),t:T*.4});
  path('M700 640C760 700 1040 700 1100 640L1130 860H670Z',CHAM);path('M980 684C1040 676 1080 660 1100 640L1130 860H1010Z',CHAM2);box(820,720,160,90,'#3d46b8',12);
  // bếp nến
  box(540,800,220,54,'#5c3a6a',10);at(650,802);box(-15,-44,30,44,KEM,5);at(0,-46,0,.42);flame(0,0,1,{t:T*.4});done();done();for(const x of[590,710])line(x,804,x,706,'#c8a0d0',9);line(570,704,730,704,'#c8a0d0',9);noi(650,702,.62,{look:[0,-.8],lid:0,smile:0,mood:0,shut:.75,c:TOM});const tx=650+38*cos(kh),ty=560+8*sin(kh);line(tx,ty+22,tx+66,ty-160,'#b5835a',14);const p=limb(740,700,tx+62,ty-150,130,130,1,'#ff9a26',46);dot(p[0],p[1],30,'#ffd23a');
  g.save();g.beginPath();for(let i=0;i<4;i++){g.moveTo(tx+66,ty-150);g.lineTo(tx+140+i*14,ty-250+i*50)}for(let j=1;j<4;j++){g.moveTo(tx+66+j*20,ty-150-j*26);g.quadraticCurveTo(tx+80+j*16,ty-150-j*8,tx+66+j*30,ty-150+j*12)}pen('#ffffff88',2.5);g.restore();
  // ốc sên bò
  const ox=lerp(330,520,oc);at(ox,852);path('M-70 0Q-60-26-20-24H40Q70-26 78-66Q96-70 98-46Q96 0 60 0Z','#8fd06a');dot(-8,-44,42,'#d8488f');ring(-8,-44,26,'#ff9ad0',9,T*0,5);dot(-8,-44,8,'#ff9ad0');for(const d of[0,1]){line(82+d*12,-62,90+d*20,-98+d*6,'#8fd06a',6);dot(90+d*20,-100+d*6,8,'#fff');dot(92+d*20,-100+d*6,4,'#1b0b3a')}done();
  for(let i=0;i<3;i++){const u=frac(T*.3+i/3);g.save();fade(sin(u*PI));at(1190+u*110+16*sin(u*6),330-u*190,.2,.7+.5*u);path('M-22-26H24L-10 22H26V34H-30V24L4-16H-22Z','#ffffff');done();g.restore()}
  // đầu bếp vén màn nhìn trộm
  const mx=lerp(560,1430,sc);g.save();g.translate(mx,0);for(let i=0;i<9;i++){const w=118,l=8*sin(T*1.2+i);path(`M${i*w} -100H${i*w+w+2}V1100H${i*w+l-(i===0?60*sc:0)}Q${i*w-30*sc+l} 500 ${i*w} -100Z`,i%2?TOM:TOM2);path(`M${i*w+w*.6} -100H${i*w+w*.8}V1100H${i*w+w*.6}Z`,'#ff7a55')}g.restore();
  bep(mx+110,1010,1.42,{dir:-1,soot:.5,look:[.8,-.1],smile:.5,open:sc>.5?.35:0,mood:.8,lean:.08,lh:[-60,-70],rh:[74,-196],br:1});done();vignette(.3,'#1a0630')},
'mot-lit'(s){const b=s.on('It makes',.7,.3,inOut),y=s.on('one litre of you',.5,.25),m=s.on('less heat',.5,.1);
  bg('#c93a1c');const z=lerp(1.22,1,b);
  // nửa trái: lõi Mặt Trời
  g.save();g.beginPath();const vx=lerp(2200,930,b);poly2([[-20,-20],[vx+90,-20],[vx-90,1100],[-20,1100]]);g.clip();camera(lerp(960,1010,b),540,z);nenLoi({x:lerp(960,520,b),y:600});for(let i=0;i<24;i++){const a=rand(i)*TAU+s.t*.1,r=300+620*rand(i+3);hat(lerp(960,520,b)+cos(a)*r,560+sin(a)*r*.7,18+18*rand(i+6),'p',{face:false})}
    const X=lerp(960,520,b),kY=lerp(-560,0,outCubic(clamp(s.t/.8)));at(X,540+kY+10*sin(T*1.6));line(0,-150,0,-900,'#5a1a2a',18);path('M-90-150H90L70-120H-70Z','#5a1a2a');hopLit(0,20,1.65,()=>{box(-104,-104,208,208,'#ffb52a');blob(0,10,86,'#ffe26a',{amp:.05});blob(-6,2,58,'#fff6b8',{amp:.05});eyes(0,0,13,{gap:3,shut:.86,iris:'#8a2a12'});mouth(0,34,22,{smile:.15,open:.12+.2*max(0,sin(T*1.2)),c:'#8a2a12'})});done();_song(X,300,1,'#fff3a0',.7);done();g.restore();
  if(b>0){// nửa phải: bạn nằm ghế
    g.save();g.beginPath();poly2([[vx+104,-20],[1940,-20],[1940,1100],[vx-76,1100]]);g.clip();g.translate((1-b)*300,0);box(800,-20,1200,1140,vgrad(0,1080,'#1f6f86','#3aa7a0'));for(let i=0;i<8;i++)box(860+i*150,0,70,800,'#ffffff10');box(1600,120,250,190,KEM,8);box(1616,136,218,158,'#ffb23e',4);earth(1725,215,52,{atmo:null});box(800,850,1200,300,'#a8583a');for(let i=0;i<7;i++)oval(1420,900,520-i*60,96-i*11,['#ffb23e','#d8488f'][i%2]);
    at(1410,880);path('M-450-10V-220Q-450-270-396-270H300Q400-270 410-180V-10Z',CHAM);box(-470,-150,90,170,'#3d46b8',34);box(370,-150,90,170,'#3d46b8',34);box(-400,-90,790,94,'#4b57d8',28);box(-430,0,30,34,'#4a2a2a');box(400,0,30,34,'#4a2a2a');
      // người nằm
      path('M-190-96C-150-190 90-196 170-120L370-108Q396-96 372-78L120-72H-190Z','#19b8a6');path('M150-150C230-176 300-168 392-136Q412-118 392-100L170-84Z','#25407f');box(372,-160,54,74,KEM,20);box(-370,-150,170,60,'#d8488f',26);oval(-262,-168,70,64,'#2a1746');oval(-248,-160,58,54,'#ffb27d');path('M-306-176C-290-220-220-226-196-190C-230-196-270-200-306-176Z','#2a1746');eyes(-232,-166,9,{gap:3.6,look:[.4,-.6]});mouth(-228,-136,20,{smile:.8,open:.3+.5*abs(sin(T*6))});const bx=-160+4*sin(T*6);limb(-150,-130,bx-34,-150,60,60,-1,'#148f82',26);dot(bx-34,-150,15,'#ffb27d');dot(bx-46,-164,24,'#d98a4a');dot(bx-52,-170,4,'#5a2a1a');dot(bx-40,-160,4,'#5a2a1a');done();
    // khối một lít từ bụng
    const ky=lerp(-60,-410,outBack(y));if(y>0){path(`M1400 760L1300 ${880+ky-70}H1520L1440 760Z`,'#ffffff30');hopLit(1410,880+ky-60,1.0*max(.05,y)*1.25,()=>{box(-104,-104,208,208,'#ff5a4a');for(let i=0;i<5;i++)blob(-60+i*32,30*sin(i*2),46,i%2?'#ff8a6a':'#ffb09a',{seed:i,sp:1.6,amp:.1});at(0,6,0,1+.12*max(0,sin(T*7)));path('M0 46C-70-4-52-56-18-48C-6-44 0-32 0-26C0-32 6-44 18-48C52-56 70-4 0 46Z','#ffffff');done()});_song(1410,880+ky-240,4,'#ff8a5a',1);glow(1410,820+ky,300,'#ff6a4a',.4)}
    g.restore();line(vx+97,-20,vx-83,1100,'#fff3d8',16)}
  // số
  tag(lerp(960,470,b),930,'0.3 W',{p:m,size:88,b:'#7a1a1c',r:0});tag(1400,1000,'1.4 W',{p:s.on('one litre of you',.45,-.35),size:104,b:TOM,r:0});vignette(.2,'#3a0a1a')},
'khong-lo'(s){const z=s.on('enormous',1.5,.9,inOut),gr=s.on('gravity',.6,.25),ep=s.on('squeezing',.7,.2),R=430;
  bg('#0c0a3a','#2a1a6e','#5a2a8a');stars({n:150});nebula(['#3a1f8c','#8b2b8f'],{a:.4});const k=pow(38,1-z)*(1-.3*smooth(s.t/1.6));camera(lerp(1008,960,z),lerp(548,540,z),max(1,k)*1.0+.02*s.p);
  const nhip=1-.05*ep*(.6+.4*sin(T*4));at(960,540,0,nhip);glow(0,0,R*1.9,'#ff8a2a',.7);dot(0,0,R+14,'#ff7a1f');
  if(z<1){// lưới hộp vẽ trực tiếp vùng nhìn thấy
    clip(()=>g.arc(0,0,R,0,TAU),()=>{box(-R,-R,2*R,2*R,'#ff9a26');const c=16,hw=min(R,W/2/max(1,k)+50),x0=48,y0=8;for(let i=Math.floor((x0*(1-z)-hw)/c)-1;i<=(x0*(1-z)+hw)/c+1;i++)for(let j=Math.floor((y0*(1-z)-hw*.62)/c)-1;j<=(y0*(1-z)+hw*.62)/c+1;j++){const v=rand(i*13+j*7);box(i*c+1,j*c+1,c-2,c-2,['#ffb52a','#ffc83a','#ffa52a','#ffd86e'][floor(v*4)],2);if(k>9){box(i*c+3,j*c+3,1.2,c-8,'#ffffff99',.5);g.save();g.translate(i*c+c/2,j*c+c/2);g.scale(.055,.055);const sl=v>.5;eyes(0,-6,17,{gap:3,shut:sl?.9:.35+.3*sin(T+i),iris:'#8a2a12'});mouth(0,34,26,{smile:.4,c:'#8a2a12'});g.restore()}}})}
  if(z>.55){g.save();fade((z-.55)/.35);matTroi(0,0,R,{smile:ep>.3?-.2:.7,open:ep>.3?.25:.1,mood:ep>.3?.9:.3,look:[.2*sin(T),-.1],t:T});g.restore();g.save();fade(.28*(z-.55)/.45);clip(()=>g.arc(0,0,R,0,TAU),()=>{for(let i=-27;i<28;i++){line(i*16,-R,i*16,R,'#fff3b0',1.5);line(-R,i*16,R,i*16,'#fff3b0',1.5)}});g.restore()}done();
  if(z>.95||gr>0){earth(300,880,15,{atmo:null,clouds:0});ring(300,880,34,'#7fd6e8',4)}
  // bàn tay trọng lực ép vào
  if(gr>0)for(let i=0;i<8;i++){const a=i/8*TAU+PI/8,d=lerp(1300,R*nhip+66+26*(1-ep),gr)+10*sin(T*4+i)*(1-ep);at(960+cos(a)*d,540+sin(a)*d,a-PI/2);at(0,0,0);path('M-92 40C-100-10-84-54-60-58C-40-64-34-40-30-18C-30-60 0-78 14-60C24-44 22-30 20-14C30-50 58-52 62-32C68-16 58 4 58 20C80 6 100 20 90 44C76 80 40 104 40 130H-52C-56 96-88 76-92 40Z','#5a7bff');path('M20-14C30-50 58-52 62-32C68-16 58 4 58 20C80 6 100 20 90 44C76 80 40 104 40 130H0C10 90 40 60 20-14Z','#3a55d8');box(-60,122,108,44,'#8fd6ff',12);box(-52,160,92,900,'#4a5fe0');done();done();
    const u=frac(T*.9+i*.12);g.save();fade(ep*sin(u*PI));at(960+cos(a+.38)*lerp(820,560,u),540+sin(a+.38)*lerp(820,560,u),a+.38+PI);path('M40 0L-24-36V-14H-60V14H-24V36Z','#8fd6ff');done();g.restore()}
  done();vignette(.32)},
'khong-mua'(s){const n=s.hit('No shop'),c=s.on('cannot copy',.4,.1),ch=s.on('has to cheat',.5,.25),cp=s.hit('cannot copy');
  const q=s.on('So the chef',.7,.2,inOut);camera(lerp(1000,640,q),lerp(540,500,q),lerp(1.04,1.36,q)+.03*s.p);bg('#0f6a66','#2fae98');for(let i=0;i<16;i++)box(i*130-60,-20,64,700,i%2?'#177a74':'#138069');
  // kệ nồi
  for(let r=0;r<3;r++){const y=250+r*200;box(700,y,1400,24,'#8a4a2a',5);box(700,y+18,1400,10,'#5a2a1c');for(let i=0;i<8;i++){const x=790+i*165;if((i+r)%3===2){at(x,y-4,0,.46);path('M-170-30Q0 60 170-30L150-80H-150Z',MAU_NOI[(i+r)%6]);oval(0,-80,154,24,dark(MAU_NOI[(i+r)%6],.35));line(150,-84,330,-110,'#4a2a3a',28);done()}else noi(x,y,.5+.06*((i*7+r)%3),{c:MAU_NOI[(i*2+r*3)%6],sup:0,look:[-.8,.4-r*.2],mood:.3,smile:.5,shut:blink(T,i*2+r),vung:(i+r)%2?[0,0,0]:null})}}
  // cửa kính và chuông
  box(60,120,430,800,'#8a4a2a',10);box(88,150,374,740,'#ffe0a0',6);clip(()=>g.rect(88,150,374,740),()=>{city(760,{c:'#ffb27a',win:'#fff3c0',n:9,h:360,seed:5});box(60,760,420,160,'#e8955a')});line(275,150,275,890,'#8a4a2a',16);
  box(-200,900,2500,300,'#d9a05a');for(let i=0;i<14;i++)for(let j=0;j<2;j++)if((i+j)%2)box(-150+i*170,900+j*100,170,100,'#c98a45');
  // chủ tiệm lắc đầu
  const sh=n>-.2&&q<.6?.28*sin(T*8.5):0;at(1500,960);folk(3,0,0,2.1,{dir:-1,look:[.5+sh*2,-.1],smile:-.3,mood:.4,lean:sh*.25,lh:[-70,-120-14*sin(T*6)],rh:[92,-130-14*sin(T*6+1)],c:{top:'#ffb23e',leg:CHAM}});done();
  box(1080,770,900,300,'#8a4a2a',14);box(1050,744,960,40,KEM,12);for(let i=0;i<5;i++)box(1110+i*176,806,150,230,'#a85e36',10);at(1200,744);box(-70,-86,140,86,TOM,12);box(-54,-74,108,40,'#1c1147',6);text(0,-53,'$ ?',30,{c:'#ffd86e',qa:false});done();
  // đầu bếp với bản vẽ rồi vò nát
  const vo=c,pa=ch;bep(520,985,1.42,{soot:.6,look:pa>.4?[.0,.1]:q>.4?[.3,.7]:[.8,-.1],smile:pa>.4?1:-.2,open:pa>.4?0:.2,mood:pa>.4?-.35:.5,shut:pa>.6&&s.hit('has to cheat')<1.1?undefined:undefined,lh:[lerp(56,-16+5*sin(T*17)*(1-pa),vo),lerp(-150,-86,vo)],rh:[lerp(lerp(190,38-5*sin(T*17),vo),158,pa),lerp(lerp(-120,-86,vo),-214,pa)],trTruoc:true,bl:1,br:pa>.5?1:-1,dau:pa*.12});
  if(vo<.96){at(lerp(688,536,vo),lerp(985-1.42*238+70,722,vo),-.04,1.42*(1-vo*.8));const w=lerp(1,.2,vo);g.scale(w,1);box(-110,-84,220,190,'#dcecff',5);for(let i=0;i<7;i++){line(-104+i*34,-80,-104+i*34,102,'#b8d2f5',2);line(-106,-70+i*28,106,-70+i*28,'#b8d2f5',2)}dot(0,8,38,'#ffb52a');for(let i=0;i<8;i++){const a=i/8*TAU;arrow(cos(a)*84,8+sin(a)*80,cos(a)*48,8+sin(a)*48,'#2a55c8',6)}done()}
  else{const bay=s.hit('The chef has'),u=clamp((bay+.1)/.7);if(u<1){const X=lerp(536,240,u),Y=lerp(722,930,u)-200*sin(u*PI);at(X,Y,u*9+(u<=0?.25*sin(T*17):0),1.1-.12*abs(sin(T*8.5))*(u<=0?1:0));path('M-44-16L-22-42L10-34L40-40L46-4L34 30L4 42L-30 34Z','#dcecff');path('M10-34L40-40L46-4L34 30L4 42L14 6Z','#a9c4ee');line(-22-0,-10,10,8,'#8fb0e4',4);done()}}
  if(pa>0){// tay áo rơi ra lá bài gian: lọ gia vị giấu sau lưng
    at(520+1.42*160,985-1.42*250,-.1+.08*sin(T*4),outBack(pa)*1.5);box(-34,-60,68,100,'#ff4fa0',14);box(-26,-84,52,28,'#ffd0ea',8);tiaDien(0,-8,.55,{c:'#ffe14a'});done();spark(780,470,40*pa*(.7+.3*sin(T*9)),'#ffffff',T);spark(700,420,24*pa*(.7+.3*cos(T*8)),'#ffe14a',-T)}
  done();vignette(.26,'#062a2a')}
});

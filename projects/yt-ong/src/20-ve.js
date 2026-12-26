// ---------- CHƯƠNG 3: ĐƠN THỨ NHẤT, KẺ Ở TRÊN LƯNG ----------
LOAI.a={nguc:'#a8632f',nguc2:'#e0a565',dau:'#3a2430',dau2:'#7a4a3a',bung:'#e8b04a',vien:'#ffe9b0',chan:'#2a1624',canh:'#f2ffe9',may:'#ff8fb3',khoang:[[.14,.28,'#33202e'],[.4,.52,'#33202e'],[.64,.75,'#33202e'],[.88,1.2,'#33202e']],beo:.94};
function viRut(x,y,r,c='#8a4fd6'){at(x,y,T*.8+x);for(let i=0;i<9;i++){const a=i/9*TAU;line(cos(a)*r*.8,sin(a)*r*.8,cos(a)*r*1.35,sin(a)*r*1.35,c,r*.16);dot(cos(a)*r*1.4,sin(a)*r*1.4,r*.15,lite(c,.3))}dot(0,0,r,dark(c,.2));dot(-r*.1,-r*.1,r*.86,c);dot(-r*.3,-r*.35,r*.24,lite(c,.5));done()}
// đệm lông ong cực gần
function longGan(y,c,o={}){const {n=60,h=220,sd=1,amp=.12}=o;for(let i=0;i<n;i++){const x=(i+rand(sd+i))*(W+300)/n-150,L=h*(.6+.7*rand(sd+i*3)),b=(amp+.05*sin(T*1.6+i*.4))*L+40*(rand(sd+i*5)-.5);g.beginPath();g.moveTo(x-22,y+60);g.quadraticCurveTo(x-6+b*.3,y-L*.5,x+b,y-L);g.quadraticCurveTo(x+20+b*.3,y-L*.4,x+24,y+60);g.closePath();fill(i%3===0?lite(c,.2):i%3===1?c:dark(c,.12))}}
function moO(x,y,R,p,C){const h=hexP(x,y+R*.03,R*.8);clip(()=>poly2(h),()=>{if(C)C()})}
function napSap(x,y,R,k,pal=TONG.tre){if(k<=0)return;at(x,y+R*.03,0,k);const h=hexP(0,0,R*.82);poly(h,pal.nap);oval(-R*.08,-R*.1,R*.6,R*.54,pal.nap2);for(let i=0;i<7;i++)dot((rand(i)-.5)*R,(rand(i*3)-.5)*R*.9,R*.035,pal.bong);poly(h,alpha('#ffe9c8',.8),R*.05);done()}
KZ.film({
'thu-1':s=>{
  const bay=s.t-s.at('no longer fly')+.1,nh=clamp(bay/1),vay=s.on('somebody',.6,.35,outBack),zo=s.on('Also',1,.2,inOut);camera(lerp(960,900,zo),lerp(540,560,zo),lerp(1.02,1.5,zo));
  bg('#ffcf7d','#ff8f8a','#b0509a');dot(1500,420,150,'#ffe9b0');glow(1500,420,560,'#ffd98a',.7);hills(620,'#c9608f',{seed:3});hills(720,'#8f4a92',{seed:6,amp:50});
  for(let i=0;i<9;i++){const x=i*240-60;hoa(x,1010,1.9,[3,0,3,2,3,1,3,5,3][i],{h:300+110*rand(i*3),sd:i,mau:['#ff9fc8','#fff0f6','#ffb3d6','#c79bff','#ff8fb8','#ff6a7a','#ffc0dc','#8fb0ff','#ff9fc8'][i]})}
  box(-300,850,2600,500,vgrad(850,1080,'#5b3a86','#3a2464'));for(let i=0;i<7;i++){at(i*330+40,880+30*(i%2),.1*sin(i),1.1);for(const a of[-1.3,0,1.3]){at(0,0,a);path('M0 0C-60-30-70-90-34-104C-14-112 0-96 0-86C0-96 14-112 34-104C70-90 60-30 0 0Z',i%2?'#4f8f7a':'#3f7f74');path('M-30-70Q0-46 30-70',alpha('#c9ffd8',.5),7);done()}done()}
  const di=min(1,s.t/max(.5,s.at('no longer fly')-.2))*230,nhay=bay>0&&bay<1?-150*sin(nh*PI)*(nh<.5?1:.9):0,rot=bay>0&&bay<1.3?.24*sin(nh*TAU):0;
  if(bay>.95)puff(870,925,bay-.95,{c:'#e6c4ff',r:170,dur:1,rise:30});
  ong(630+di,775+nhay+(bay>1?12:0),2.2,{nhau:1,di:bay<0?di/2.2:0,mi:vay>0?.2:.45,may:.9,cuoi:-.55,cup:.85,nhin:vay>.3?[-1,-.7]:[.3,.3],rot,phan:0,dauR:vay*-.12,ha:vay>0?.4:0,tren(){if(vay>0)conVe(4,-52-24*vay,.36*vay,{vay:1,t:s.t,mi:.12,ha:.5,rot:-.1,nhin:[.7,.2]})}});
  luongHoa(1160,16,1.25,{sd:60,h:90,loais:[0,3,5]});leafy(40,1150,1,.5,{a:'#33205c',b:'#5b3a86'});leafy(1900,1160,1,-.5,{a:'#33205c',b:'#5b3a86'});done()},
'con-ve':s=>{
  const b=s.on('On your body',.7,.35,inOut),dg=s.on('head of a pin',.7,.5),ten=s.on('Varroa',.4,.1);
  if(b<1){camera(960,540,lerp(1.18,1.02,outCubic(s.t/2)));bg('#e8762a','#ffb347','#ffe0a0');rays(960,300,{n:16,r:1600,a:.16});longGan(620,'#c96a22',{h:330,sd:9,n:84});box(-200,664,2400,600,'#c96a22');longGan(800,'#e08a2c',{h:300,sd:5,n:84});box(-200,844,2400,500,vgrad(830,1080,'#e08a2c','#ffb14a'));
   const m2=smooth((s.t-2.5)/1.1),dc=(s.t<1.2||(m2>0&&m2<1))?1:0,px=lerp(lerp(1500,1130,outCubic(s.t/1.2)),720,m2),py=650-16*abs(sin(s.t*11))*dc;conVe(px,py,2.75,{di:s.t*70*(dc?1:.1),rot:.05*sin(s.t*11)*dc,t:s.t,mi:s.t<1?.5:.12+.25*bump(s.t,2.2,2.4,2.7,3),ha:.4*bump(s.t,1.2,1.5,2.4,2.8),nhin:dg>.3?[1,.1]:[.1,.2]});
   if(dg>0){const X=1330,Y=lerp(-500,560,dg);at(X,Y);line(0,0,230,-1100,'#8fa0b8',34);line(8,0,238,-1100,'#dfe8f4',9);dot(0,0,250,'#8194b0');dot(-10,-10,236,'#b9c8dc');dot(-60,-70,130,'#dfe9f6');dot(-96,-104,42,'#ffffff');done()}
   longGan(1050,'#ffb14a',{h:330,sd:2,n:40});longGan(1160,'#ffd07d',{h:240,sd:3,n:34,amp:.2});
   const an=1-smooth((s.t-s.at('On your body')+.75)/.35);if(ten>0&&an>.05)tag(620,170,'VARROA',{p:ten*an,size:84,b:'#7d1f25',pad:40});done()}
  if(b>0){clip(()=>{const e=b*1.35;poly2([[W*(1-e),0],[W+9,0],[W+9,H],[W*(1-e)+W*.3,H]])},()=>{const u=s.hit('On your body'),d=s.on('dinner plate',.6,.35,outBack);const zo=smooth((u-.55)/.9),va=bump(frac(s.t*.62),.18,.4,.55,.78);camera(lerp(711,960,zo),lerp(850,540,zo),lerp(1.75,1.04,zo),lerp(-.06,0,zo));bg('#1b8f93','#4fc4b0');for(let i=0;i<8;i++)for(let j=0;j<5;j++){g.save();fade(.12);box(i*280-60,j*260-60,250,230,'#ffffff',10);g.restore()}
    box(1310,-20,470,560,'#ffdf9e',20);box(1335,0,420,515,'#bff3ea',10);path('M1400 515L1560 0H1650L1490 515Z','#ffffff66');box(-300,900,2600,400,'#0f6a72');
    // người nhìn từ sau lưng
    at(700,1130,.02*sin(s.t*7)*(u>.4?1:0),1.12);path('M-330 60C-350-260-260-420-90-450H90C260-420 350-260 330 60Z','#f2557c');path('M120-448C260-420 350-260 330 60H190C230-200 210-360 120-448Z','#d13f66');path('M-90-452Q0-380 90-452L70-500H-70Z','#c98a5e');const lac=16*sin(s.t*3.2);at(lac,0);oval(0,-620,150,170,'#2a1746');oval(-40,-690,70,50,'#46306a',-.4);dot(0,-800,70,'#2a1746');oval(-150,-600,26,40,'#c98a5e');oval(150,-600,26,40,'#b5764c');done();
      {const hx=lerp(-330,-150,va),hy=lerp(-560,-372,va),h2=bump(frac(s.t*.62+.5),.18,.4,.55,.78),kx=lerp(330,205,h2),ky=lerp(60,-120,h2);limb(-262,-372,hx,hy,190,190,1,'#f2557c',92);at(hx,hy,lerp(-.5,2.0,va));dot(0,0,48,'#c98a5e');for(let i=0;i<4;i++)box(-42+i*22,-88+6*abs(i-1.5),19,70,'#c98a5e',10);done();limb(296,-300,kx,ky,230,230,-1,'#d13f66',92);at(kx,ky,lerp(.6,-1.2,h2));dot(0,0,48,'#b5764c');for(let i=0;i<4;i++)box(-42+i*22,-88+6*abs(i-1.5),19,70,'#b5764c',10);done()}
      done();const D=lerp(2300,711,d);if(d>0){at(D,850,lerp(3,0,d));dot(12,16,214,'#8f1f3a55');dot(0,0,206,'#fff6e0');dot(0,0,206,alpha('#d9c9a8',.2));dot(0,0,150,'#efe2c4');dot(0,0,142,'#fffaf0');for(let i=0;i<18;i++)dot(cos(i*.349)*177,sin(i*.349)*177,9,'#1b9a8f');done()}
      {const ne=va*(d>0?.45:1),k=outBack((u-.05)/.5)*1.72;at(711,850-(d>0?60*bump(d,0,.4,.6,1):0)+34*ne,0,k*(1+.12*ne),k*(1-.3*ne));conVe(0,0,1,{t:s.t,di:s.t*30,mi:.15+.3*ne,ha:.4,nhin:[va>.2?-.8:.6,va>.2?-.7:.3]});done()}
    if(s.t>s.at('dinner plate')+.4)burst(711,850,s.t-s.at('dinner plate')-.4,{r:360,n:16,c:['#fff6e0','#ffd35c']});
    done()})}},
'gan-ong':s=>{
  const hut=seg(s.t,s.at('eats a soft'),s.at('Bees need')+.4),b=s.on('Bees need',.9,.3,inOut),lan=s.on('survive winter',.8,.4);
  bg(mix('#ffb36b','#2f3f9a',b),mix('#ff7a6b','#6f8fe0',b),mix('#c43f6b','#141a5e',b));camera(lerp(780,980,b),lerp(500,540,b),lerp(lerp(1.35,1.5,s.p),1,b));
  if(b<1){g.save();fade(1-b);for(let i=0;i<12;i++)glow(rand(i)*1900,rand(i*3)*1000,140,'#ffe0a0',.3);g.restore()}
  if(b>0){g.save();fade(b);for(let i=0;i<5;i++)poly([[i*520-300,860],[i*520+20,520+90*rand(i)],[i*520+420,860]],'#3f52a8');box(-300,850,2600,500,'#dfe6ff');for(let i=0;i<9;i++)oval(i*260,900+rand(i)*120,190,18,'#ffffff');for(let i=0;i<70;i++){const q=frac(rand(i)+s.t*(.16+.2*rand(i*2)));dot(frac(rand(i*3)-s.t*.08)*2100-90,q*1150-30,5+6*rand(i*5),'#ffffff')}g.restore()}
  const run=b*(lan>0?5:1.5)*sin(s.t*46);
  ong(960+run,560,3.3,{nang:.95+.05*sin(s.t*5),mi:.15+.35*b,may:.8,cuoi:-.5,cup:.5*b,nhin:b>.5?[.8,0]:[-.9,.2],nhay:1,ha:b<.5?.35*bump(s.t,.4,.6,1.2,1.5):0,
    trong(){g.save();fade(.62);box(-140,-60,170,130,'#4a1230');g.restore();const q=1-hut*.72;for(let i=0;i<17;i++){const x=-118+(i%6)*23+(i>5?8:0),y=-16+floor(i/6)*21-(i%6===0?-8:0)+4*sin(i);const r=(15+3*sin(s.t*3+i))*q;dot(x+2,y+3,r,'#d98a1f');dot(x,y,r,mix('#ffe04a','#b99a7a',hut));dot(x-r*.3,y-r*.35,r*.3,'#fffbe0')}glow(-60,8,100,'#ffe04a',.55*(1-hut))},
    tren(){// con ve bám lưng bụng, vòi cắm xuống
      const dv=outBack(s.t/.7);if(dv>0){line(-62,-58,-58,-26,'#7d1f25',5);conVe(-66,-78-10*(1-dv),.42*dv*(1+.18*hut),{t:s.t,rot:-.14,mi:.35,ha:.3+.3*abs(sin(s.t*7)),nhin:[0,1],c:mix('#c23b2a','#e8762a',hut*.5)});for(let i=0;i<4;i++){const q=frac(s.t*1.6+i/4);if(hut>0&&hut<1)dot(-60,lerp(-22,-56,q),4.5,'#ffe04a')}}}});
  // lá chắn yếu dần, mầm bệnh ập tới
  if(b>.2){const u=max(0,s.hit('Bees need')),vo=s.on('survive winter',.5,.1);for(let i=0;i<9;i++){const q=clamp((u-.2-i*.13)/1.1),a=-1+i*.25,w2=clamp(vo*1.6-rand(i)*.6),R=lerp(1300,590,outCubic(q))+14*sin(s.t*5+i),X=930+cos(a)*R,Y=550+sin(a)*R*.78;viRut(lerp(X,[610,760,900,1010,1100,980,840,700,560][i],w2),lerp(Y,[420,300,410,660,360,250,690,640,520][i],w2)+8*sin(s.t*7+i),32+12*rand(i),i%2?'#a05ae0':'#e0559a')}
    g.save();fade(b*(1-vo)*(.55+.3*sin(s.t*14)));g.beginPath();g.ellipse(930,560,520,400,0,-1.35,1.35);pen('#ffe98a',16);g.beginPath();g.ellipse(930,560,490,374,0,-1.3,1.3);pen('#ffffff88',5);g.restore();if(vo>0)for(let i=0;i<14;i++){const q=vo;at(930+cos(-1.3+i*.2)*(520+90*q),560+sin(-1.3+i*.2)*(400+60*q)+260*q*q,i+q*3);fade(1-q);poly([[-22,-12],[24,-4],[6,20]],'#ffe98a');done()}}
  done();vignette(.3,b>.5?'#0b0f3a':'#3a0a2e')},
'noi-tre':s=>{
  const R=218,P0=TONG.tre,x0=-60,y0=60,cua=s.at('seal the door'),len=s.at('slips');{const g1=smooth((s.t-len+.7)/.8),g2=smooth((s.t-cua+1.5)/.9);camera(lerp(lerp(760,890,g1),985,g2),lerp(lerp(600,425,g1),500,g2),lerp(lerp(.98,1.75,g1),1.16,g2),lerp(-.05,.03,g1)*(1-g2))}
  g.drawImage(tangOng('noi',2400,1500,R,()=>'trong',P0),x0-190,y0-300);const o=(i,j)=>tamO(i,j,R,x0-190,y0-300);
  const DICH=[3,2];for(let j=0;j<5;j++)for(let i=0;i<7;i++){const[x,y]=o(i,j),me=i===3&&j===2,t0=me?cua-.1:.35+((i*3+j*5)%9)*.3*(len>1.4?1:.7),coN=(i+j*2)%5!==0;
    const xuong=me?smooth((s.t-len-.55)/.5):0;
    clip(()=>poly2(hexP(x,y+R*.03,R*.8)),()=>{if(coN||me)auTrung(x-14-(me?34*xuong:0),y+14-(me?34*xuong:0),me?lerp(1.72,1.35,xuong):1.72,{sd:i+j,ngu:!(me&&xuong>.5),so:me,rot:.1*sin(i+j),c:'#fff3dc'});if(me&&xuong>0)conVe(x+44,y+lerp(-190,70,xuong),1.34,{t:s.t,mi:.35,nhin:[-.6,-.5],ha:.2})});
    const k=outBack((s.t-t0)/.35);if((me||(i*2+j*3)%4!==0)&&s.t>t0&&(!me||s.t>cua-.1))napSap(x,y,R,k,P0)}
  // ong thợ mang nắp
  const[ex,ey]=o(3,2),wx=lerp(ex+760,ex+345,smooth((s.t-cua+1.6)/1.2)),wy=ey+30+20*sin(s.t*4);ong(wx,wy,1.35,{dir:-1,bay:1,nhin:[.4,.6],taTay:s.t<cua?[92,60]:null,cuoi:.8});if(s.t<cua-.1){at(wx-126,wy+88+7*sin(s.t*5),.2);oval(0,0,74,26,P0.bong);oval(0,-7,74,24,P0.nap2);done()}
  ong(430+30*sin(s.t),930,1.15,{bay:1,sd:3,cuoi:.8,nhin:[.2,.7]});
  // con ve đi rón rén trên thành ô
  const w=clamp((s.t-.4)/(len+.35)),q=w<1?1:0;if(s.t<len+.6){const px=lerp(ex-820,ex+34,smooth(w)),py=ey-196-34*abs(sin(w*18))*(w<1?1:0)+ (s.t>len+.35?-60*sin(clamp((s.t-len-.35)/.25)*PI):0);conVe(px,py-14,1.62,{di:s.t*70,t:s.t,mi:.3,nhin:[1,.2+.5*sin(s.t*3)],rot:.06*sin(s.t*12)})}
  if(s.t>cua-.1)burst(ex,ey,s.t-cua+.05,{r:330,n:18,c:['#ffe0b0','#ffb088']});done();vignette(.3,'#3a0a2e')},
'khoa-cua':s=>{
  const f=s.at('raises'),z=smooth((s.t-f+.5)/.9);camera(lerp(930,960,z),lerp(500,560,z),lerp(1.22,1.02,z));bg('#5b1a44','#8f2f5a');for(let k=0;k<5;k++)poly(hexP(960,470,1500-k*210),['#a83f5f','#8f2f5a','#752450','#5f1a46','#4c133c'][k]);
  for(let i=0;i<6;i++){const a=PI/6+i*PI/3;line(960+cos(a)*660,470+sin(a)*660,960+cos(a)*1500,470+sin(a)*1500,'#c9566a',12)}
  glow(960,420,760,'#ff9a5c',.55+.08*sin(s.t*3));path('M-300 800C300 730 1600 730 2220 800V1400H-300Z','#ff9a6b');path('M-300 850C300 780 1600 780 2220 850V1400H-300Z','#e8705a');for(let i=0;i<14;i++)oval(rand(i)*1900,880+rand(i*3)*190,40+40*rand(i*5),9,'#ff9a6b');
  softShadow(1010,800,500,46,.45);
  const cap=.5+.5*sin(s.t*7),giat=8*max(0,sin(s.t*3.5))**6;nhongOng(1420,560+giat,3.7,{rot:1.5,benh:.7*s.p,mk:mix('#ff9fb0','#a97fb0',s.p)});
  // vết mút và giọt mỡ chạy lên
  const mx=lerp(400,850,outCubic(s.t/1.1)),bo=s.t<1.1?1:0;conVe(mx,330-22*abs(sin(s.t*12))*bo+10*cap*(1-bo),2.55,{t:s.t,mi:.28,di:s.t*(bo?90:12),ha:bo?.1:.2+.5*cap,nhin:[.2,.9],rot:.08+.03*sin(s.t*7)});
  if(!bo){for(let i=0;i<4;i++){const q=frac(s.t*1.3+i/4);dot(852+8*sin(q*9),lerp(560,490,q),13*(1-.4*q),'#ffd35c')}}
  [[330,900,1.35],[620,960,1.2],[930,915,1.1],[1230,965,1.05],[1530,910,1.15]].forEach(([x,y,z],i)=>{const h=s.t-f+.15-i*.24,k=outBack(h/.4);if(k>0){conVe(x,y-34*abs(sin(s.t*6+i)),z*k,{t:s.t,sd:i,c:i?'#f2c48f':'#fff0d6',mi:.05,gian:-.6,ha:.5,nhin:[lerp(.6,-.4,i/4),-.8],vay:i%2});burst(x,y,h,{n:8,r:150,c:['#ffe0b0','#ffd35c'],dur:.5,seed:i})}});
  done();vignette(.32,'#2a0626')},
'kim-ban':s=>{
  const b=s.on('And some',.7,.35,inOut);
  if(b<1){const cn=s.on('dirty needle',.5,.3),tr=s.t-s.at('Each bite');camera(960,540,lerp(1.1,1,s.p));bg('#4a1a6e','#a83a7a');
   // lớp vỏ và phần mềm bên dưới
   const ys=x=>600+16*sin(x*.006+s.t*.8);g.beginPath();g.moveTo(-60,1200);for(let x=-60;x<=1980;x+=60)g.lineTo(x,ys(x)+70);g.lineTo(1980,1200);g.closePath();fill(vgrad(640,1080,'#ffb0a0','#ff7a8a'));for(let i=0;i<34;i++){const x=rand(i)*2000-40,y=740+rand(i*3)*360;blob(x,y,62+30*rand(i),i%3?'#ff9a94':'#ffc2a8',{seed:i,amp:.05})}
   g.beginPath();for(let x=-60;x<=1980;x+=60)x<0?g.moveTo(x,ys(x)):g.lineTo(x,ys(x));for(let x=1980;x>=-60;x-=60)g.lineTo(x,ys(x)+84);g.closePath();fill('#c9702a');for(let i=0;i<24;i++)line(i*86-40,ys(i*86)-4,i*86-10+14*sin(s.t*2+i),ys(i*86)-90-50*rand(i),'#e89a4a',11);
   const cy=330-10*sin(s.t*5);line(960,cy+130,960,lerp(560,860,cn),'#fff0d0',44);line(972,cy+130,972,lerp(560,860,cn),'#d9b48a',14);poly([[938,lerp(560,860,cn)],[982,lerp(560,860,cn)],[964,lerp(610,930,cn)]],'#fff0d0');
   for(let i=0;i<7;i++){const q=frac(s.t*.8+i/7);if(cn>.9)viRut(960,lerp(cy+150,890,q),15)}
   if(tr>-.2)for(let i=0;i<20;i++){const q=clamp((tr+.2-i*.09)/2.1);if(q<=0)continue;const a=PI*(.08+.84*rand(i*3)),d=(200+720*rand(i))*outCubic(q);viRut(960+cos(a)*d*1.25,lerp(900,730+300*rand(i*7),outCubic(q))+16*sin(s.t*3+i),24+18*rand(i),i%2?'#8a4fd6':'#5b4fe0')}
   conVe(960,cy,2.5,{t:s.t,mi:.25,ha:.5,nhin:[.1,.8]});done()}
  if(b>0){clip(()=>g.arc(960,560,b*1250,0,TAU),()=>{const u=s.hit('And some'),R=150;camera(960,540,lerp(1.02,1.1,smooth(u/3)));g.drawImage(tangOng('non',2300,1400,R,(i,j,r)=>r<.55?'nap':r<.7?'mat':'trong',TONG.sang),-160,-160);const[x,y]=tamO(3,4,R,-160,-160);
    box(-300,820,2600,500,'#a8571f');box(-300,820,2600,24,'#e09a4a');for(let i=0;i<8;i++)box(i*260-60,900+rand(i)*120,180,7,'#7a3a1e',4);
    const di=smooth((u-.35)/1.6),wx=lerp(560,960,di);if(u<1.4)burst(620,760,u-.15,{c:['#f6c98c','#e2a05a'],n:14,r:200});
    ong(1530,690,1.65,{dir:-1,nhin:[.7,.2],may:.8,cuoi:-.4,mi:.05,ha:.3});ong(220,700,1.45,{dir:1,nhin:[.8,.2],may:.8,cuoi:-.4,sd:3});
    ong(wx,lerp(690,670,di),1.95,{nhau:1,di:di<1?di*220:0,mi:.3,may:.8,cuoi:-.5,cup:.6,nhin:s.hit('crumpled')>0?[-1,-.5]:[.4,.3],dauR:s.hit('crumpled')>0?-.12:0});
    const cp=s.hit('crumpled');if(cp>-.1){for(let i=0;i<3;i++){const q=clamp((cp-.0-i*.25)/1.1);if(q>0&&q<1){at(wx-120+i*30+90*sin(q*7),560+q*330,q*5);fade(1-q*.4);path('M0 0L30-14L44 8L22 26L-6 18Z','#f0dcc0');path('M4 4L30 2M12 14L34 12','#a8764a',3);done()}}}done()})}},
'nha-cu':s=>{
  const b=s.on('They had shared',.8,.4,inOut),lu=s.at('house rules'),d=s.at('It could breed');
  if(b<1){{const v=smooth((s.t-1.2)/3.4);camera(lerp(1080,950,v),lerp(520,680,v),lerp(1.0,1.9,v),lerp(.03,-.02,v))}bg('#d9f7d0','#8fe0c4','#4fb8b8');dot(480,240,110,'#fff6d0');glow(480,240,380,'#fff6d0',.6);
   for(let i=0;i<7;i++){const x=i*330-40,h=330+190*rand(i*3);path(`M${x-150} 760C${x-130} ${760-h*.7} ${x-90} ${760-h} ${x} ${760-h}C${x+90} ${760-h} ${x+130} ${760-h*.6} ${x+160} 760Z`,i%2?'#4fae9c':'#66c2aa');path(`M${x-60} ${780-h}C${x-20} ${760-h} ${x+30} ${764-h} ${x+70} ${800-h}C${x+20} ${800-h} ${x-20} ${806-h} ${x-60} ${780-h}Z`,'#8fd97a')}
   for(let i=0;i<4;i++){g.save();fade(.5);box(frac(rand(i)+s.t*.01)*2200-300,520+i*60,700,34,'#ffffff',17);g.restore()}
   box(-300,740,2600,600,vgrad(740,1080,'#3f9d6e','#1f6a5a'));for(let i=0;i<6;i++)for(let k=0;k<6;k++){const x=1500+i*90;box(x-9,-40+k*150,18,144,i%2?'#5fc27a':'#4bab6c',6);box(x-12,100+k*150,24,9,'#2f8a5a',3)}
   for(let i=0;i<9;i++){at(1450+i*80,60+80*rand(i),.4+rand(i)*2+.05*sin(s.t*1.6+i));path('M0 0C60-22 130-14 170 10C110 22 50 20 0 0Z','#6fd07f');done()}
   // cây rỗng: nhà cũ
   path('M560 1130C620 900 600 560 640-60H1240C1260 560 1250 900 1330 1130Z','#8a5a3f');path('M1080-60H1240C1260 560 1250 900 1330 1130H1160C1120 760 1100 300 1080-60Z','#6b4030');for(let i=0;i<6;i++)curve(690+i*90,60+rand(i)*120,680+i*92,420,670+i*100,1080,'#a8745066',9);oval(940,520,240,300,'#5a3226');oval(946,528,214,272,'#2f1626');
   clip(()=>g.ellipse(946,528,214,272,0,0,TAU),()=>{for(let k=0;k<3;k++){path(`M${800+k*110} 200H${892+k*110}C${900+k*110} 480 ${880+k*110} 640 ${846+k*110} 660C${812+k*110} 640 ${792+k*110} 480 ${800+k*110} 200Z`,['#e8a23a','#ffc64d','#e8a23a'][k]);for(let q=0;q<16;q++)hex(818+k*110+(q%2)*30+((q>>1)%2)*14,260+(q>>1)*44,13,'#b5702a')}});
   for(let i=0;i<9;i++){const a=i*.7+s.t*(.8+.2*rand(i));ong(946+cos(a)*(230+60*rand(i)),500+sin(a*1.3)*210,.42,{k:LOAI.a,bay:1,dir:sin(a)>0?-1:1,sd:i,cuoi:.8})}
   conVe(1090,808+3*sin(s.t*2),.95,{t:s.t,mi:.55,gian:-.5,nhin:[-.3,.1]});ong(790,772,1.2,{k:LOAI.a,dir:1,cuoi:.6,mi:.2,nhin:[.6,.3]});box(620,862,600,34,'#6b4030',14);box(620,862,600,10,'#a87450',6);leafy(60,1130,1.1,.5,{a:'#0f4a4a',b:'#1f7a5f'});done()}
  if(b>0){clip(()=>{poly2([[0,0],[W*b*1.35,0],[W*b*1.35-W*.3,H],[0,H]])},()=>{const u=s.hit('They had shared'),cam=s.on('It could breed',1,.3,inOut);camera(lerp(lerp(700,900,smooth(u/1.6)),1480,cam),lerp(560,610,cam),lerp(lerp(1.35,1.06,smooth(u/1.6)),1.55,cam)+.22*smooth((s.t-d-1.8)/4),-.05*smooth((s.t-d-1.8)/4));g.drawImage(tangOng('nhacu',2700,1500,84,(i,j,r)=>r<.28?'mat':r<.42?'phan':r<.62?'nap':'trong',TONG.toi),-240,-220);phuSang('#3a1024',.42);glow(960,560,900,'#ffb04a',.42);for(let i=0;i<6;i++)ong(160+i*330+30*sin(s.t+i),130+40*(i%2),.62,{k:LOAI.a,dir:i%2?1:-1,sd:i,di:s.t*30,chan:'treo',nhin:[.2,.6]});box(-300,850,2700,500,vgrad(850,1080,'#c9762a','#5a2417'));box(-300,850,2700,18,'#ffc878');for(let i=0;i<18;i++)hex(i*150-120,960+(i%2)*46,56,'#8f432044',7);
    // dãy phòng: thợ (cấm), đực (được)
    const PX=[590,890,1190,1560];PX.forEach((x,i)=>{const ok=i===3,op=ok?smooth((s.t-d-1.3)/.6):0;hex(x,640,ok?224:172,'#ffc64d');hex(x,640,ok?198:148,'#8c5a1f');clip(()=>poly2(hexP(x,640,ok?198:148)),()=>{box(x-200,440,400,400,'#ffe3a8');auTrung(x-6,ok?640:680,ok?1.6:1.15,{ngu:1,sd:i,c:ok?'#fff0c9':'#fff6e2'});at(lerp(x,x+360,op),640);hex(0,0,ok?200:150,ok?'#7ad3a8':'#f0a07a');hex(0,0,ok?176:128,ok?'#8fe6bd':'#ffb896');dot(ok?-104:-80,24,13,'#7a3a1e');done()});
      const h=s.on(ok?'It could breed':'house rules',.4,.1+(ok?-.3:0));if(h>0&&op<.4){at(x,600,0,outBack(h)*(ok?1.25:1));dot(0,0,54,ok?'#1f9f6a':'#e0384f');if(ok){path('M-24 2L-6 22L28-20','#ffffff',14)}else{line(-20,-20,20,20,'#fff',14);line(20,-20,-20,20,'#fff',14)}done()}
      });
    // bảng nội quy
    const p=s.on('house rules',.5,.35,outBack)*(1-smooth(cam*2.5));if(p>0.01){at(890,290,-.02,p);line(-280,-330,-250,-96,'#7a4a2a',9);line(280,-330,250,-96,'#7a4a2a',9);box(-330,-100,660,200,'#7a3a1e',18);box(-312,-84,624,168,'#fff1d0',12);text(0,2,'HOUSE RULES',84,{c:'#5b2620',w:900,qa:p>.9});done()}
    // con ve gõ cửa, chủ nhà lắc đầu, rồi được chỉ sang phòng kia
    const m=smooth((s.t-d+.1)/1.3),mx=lerp(lerp(160,590,smooth(u/1)),1560,m);conVe(mx,lerp(806,800,m)-20*abs(sin(m*24)),1.25,{di:mx*.5,t:s.t,mi:.25,gian:m>.9?-.8:.2,nhin:m>0?[.9,.1]:[.3,-.7],ha:0,sd:1});
    ong(280+16*sin(s.t),470,1.4,{k:LOAI.a,bay:1,cuoi:.3,may:-.3,nhin:[.8,.4],dauR:s.t>lu&&s.t<d?.16*sin(s.t*11):0,taTay:[112,20-30*m]});done()})}},
'chuyen-nha':s=>{
  const b=s.on('And we carried',.7,.35,inOut),mv=s.at('moved in');
  if(b<1){camera(lerp(930,1000,s.p*1.6),540,1.04);bg('#ffd98a','#ff9a8a','#c95a9a');dot(300,300,120,'#fff0c0');glow(300,300,420,'#fff0c0',.6);for(let i=0;i<6;i++)path(`M${i*380-240} 640C${i*380-130} ${430-60*rand(i)} ${i*380} ${400-60*rand(i)} ${i*380+190} 640Z`,'#b04a86');
   water(620,'#e0608f',{amp:8,line:'#ffd0b0'});
   // tàu cập bến
   const tx=lerp(2350,1330,outCubic(s.t/2.2)),ty=560+8*sin(s.t*1.6);at(tx,ty,.012*sin(s.t*1.4));box(30,-420,16,330,'#7a3a1e');path('M46-410C200-380 230-200 200-120H46Z','#fff1d0');path('M46-330C130-320 208-300 214-250L46-240Z','#f2476a');path('M-330-100H470L400 90H-250Z','#5b2f6e');path('M-330-100H470L460-70H-322Z','#8a4fa0');path('M150-100H470L400 90H190Z','#46235a');for(let i=0;i<4;i++)dot(-180+i*130,-20,20,'#ffd98a');at(-190,-96,0,.62);thungOng(0,0,1,{bay:4,khongBong:1});done();at(260,-96,0,.62);thungOng(0,0,1,{c:'#8fd8ff',c2:'#fff1d0',khongBong:1,bay:4});done();done();
   path('M-300 800C200 760 700 780 1100 800H2300V1300H-300Z','#7a3f8a');path('M-300 870C400 830 1200 860 2300 860V1300H-300Z','#5b2f74');
   // nhà cũ bên trái, nhà mới bên phải
   path('M60 1110C90 900 70 600 96 200H380C396 600 400 900 440 1110Z','#7a4a3f');path('M300 200H380C396 600 400 900 440 1110H350C330 800 316 500 300 200Z','#5b3230');oval(232,640,90,120,'#2f1626');for(let i=0;i<5;i++)hex(200+(i%2)*56,590+(i>>1)*50,24,'#ffc64d');for(const[x,y,r]of[[60,190,130],[230,90,170],[410,180,130]])dot(x,y,r,'#4fae9c');dot(200,60,90,'#7ad3a8');
   const kq=s.on('The mite moved',.5,.6,outBack);thungOng(1240,950,1.75*max(.01,outBack((s.t-1.1)/.5)),{c:'#ffb36b',c2:'#fff1d0',bay:7});
   path('M350 850Q700 800 1080 905L1080 925Q700 824 350 876Z','#c9803f');
   const q=smooth((s.t-mv+1)/2),mx=lerp(380,1110,q),my=lerp(800,838,q)-52*sin(q*PI);const vao=smooth((s.t-mv-1)/.5);conVe(lerp(mx,1240,vao),my-14*abs(sin(q*26))+60*vao,1.25*(1-.9*vao),{di:q*600,t:s.t,mi:.1,gian:-.7,nhin:[1,.1],vali(){at(118,30,.06*sin(s.t*8));box(-44,-10,88,64,'#1f9f92',10);box(-44,12,88,10,'#ffd35c');g.beginPath();g.arc(0,-8,18,PI,TAU);pen('#0f5a5a',8);done()}});
   ong(1610,560,1.45,{dir:-1,bay:1,cuoi:.9,ha:.4,nhin:[.8,.4]});done()}
  if(b>0){clip(()=>g.arc(1240,800,b*1700,0,TAU),()=>{const u=max(0,s.hit('And we carried')),K=lerp(1.25,1,smooth(u/2.5));camera(960,560,K);bg('#101a5e','#2f2f9a','#5a3fb8');stars({n:90,a:.8});const R=430,sp=.15+s.t*.07;earth(960,560,R,{spin:sp});
    const L=smooth(u/3.2);for(let i=0;i<34;i++){const a=rand(i)*TAU,q=R*.84*sqrt(rand(i+50)),k=outBack((L*1.25-rand(i*7))/.2);if(k>0){dot(960+cos(a)*q,560+sin(a)*q,22*k,'#ff3f4acc');dot(960+cos(a)*q,560+sin(a)*q,(22+26*frac(s.t*.9+rand(i)))*k,'#ff3f4a33')}}
    for(let i=0;i<5;i++){const a0=[-2.7,-1.7,-.5,.6,2.3][i],a1=a0+[1.5,-1.4,1.6,1.3,-1.5][i],q=frac(u*.34+i*.21+.12),R2=R+90+70*sin(q*PI),a=lerp(a0,a1,q);g.save();fade(.7);g.setLineDash([22,20]);g.beginPath();for(let z=0;z<=20;z++){const w=z/20*q,aa=lerp(a0,a1,w),r=R+90+70*sin(w*PI);z?g.lineTo(960+cos(aa)*r,560+sin(aa)*r):g.moveTo(960+cos(aa)*r,560+sin(aa)*r)}pen('#ffd35c',7);g.restore();
      at(960+cos(a)*R2,560+sin(a)*R2+20,.12*sin(s.t*4+i),.52);thungOng(0,60,1,{c:['#ffd35c','#ff9db4','#8fd8ff','#ffb36b','#9be3a8'][i],c2:'#fff1d0',khongBong:1});conVe(0,-250,.85,{t:s.t,sd:i,mi:.05,gian:-.8,vay:1,ha:.5});done()}
    done()})}},
'thuoc-nhon':s=>{
  const b=s.on('But in',.7,.3,inOut),sv=s.at('survive');
  if(b<1){camera(860,560,lerp(1.2,1.1,outCubic(s.t/2)));bg('#ffe08a','#9fe0c0','#5cc0d8');clouds(4,{y0:60,y1:240});hills(640,'#7ad38a',{seed:7});for(let i=0;i<4;i++)thungOng(120+i*560,760,.62,{c:['#ff9db4','#8fd8ff','#ffb36b','#b9a2ff'][i],c2:'#fff1d0',bay:4,sd:i});box(-300,760,2600,600,'#4fb86f');
   const th=smooth((s.t-.45)/.6);nguoiNuoi(520,1070,2.15,{L:[-70,40],R:[150,lerp(-60,-10,th)],cui:.05,cam(){at(10,lerp(-20,60,th),.05);box(-18,-10,36,170,'#fff6e0',6);box(-18,-10,36,40,'#1f9f92',6);dot(0,70,11,'#1f9f92');done()}});
   at(1060,1230,0,2.3);box(-140,-290,280,320,'#ffd35c',8);box(60,-290,80,320,'#d9a83a',8);box(-128,-300,256,26,'#4a1d22',4);for(let i=0;i<6;i++){box(-112+i*39,-316,28,30,'#ffcf7d',4);box(-112+i*39,-316,28,8,'#fff0b8',4)}done();
   for(let i=0;i<13;i++){const h=s.t-.9-i*.13;if(h<0||h>1.5)continue;const d=i%5===4?-1:1,x=1000+d*(40+rand(i)*200)+d*(200+260*rand(i*7))*h,y=540-(620+260*rand(i))*h+980*h*h;conVe(x,y,.62+.2*rand(i*3),{t:s.t,rot:h*7*d,mi:0,gian:-1,ha:.8,sd:i})}
   if(s.t>.9)puff(1060,520,s.t-.9,{c:'#d9fff0',r:260,dur:1.3});done()}
  if(b>0){clip(()=>{const e=b*1.35;poly2([[W*(1-e),0],[W+9,0],[W+9,H],[W*(1-e)+W*.3,H]])},()=>{const u=max(0,s.hit('But in')),qs=clamp((s.t-s.at('checked')+.1)/2.6),mo=s.t-s.at('Every one')+.15,zo=smooth((s.t-sv+.75)/.8);
    // nhìn từ trên xuống khay 39 ô, mỗi ô một con ve
    camera(960,lerp(560,590,zo),lerp(lerp(1.5,1,smooth(u/1.3)),2.5,zo),lerp(.05,0,smooth(u/1.3))-.05*zo);bg('#2a2480','#4a3fb0');for(let i=0;i<9;i++)box(-300+i*300,-200,12,1600,'#ffffff0c');for(const[x,y,c]of[[70,90,'#ff9dc0'],[1850,110,'#7fe0d0'],[60,1000,'#ffd35c'],[1860,990,'#8fb8ff']]){dot(x+12,y+16,120,'#12104a77');dot(x,y,118,'#e9f2ff');dot(x,y,100,c);dot(x-30,y-34,26,'#ffffffaa')}
    box(62,212,1820,800,'#12104a88',60);box(46,190,1828,800,'#dfe8ff',60);box(46,190,1828,24,'#ffffff',20);
    for(let n=0;n<39;n++){const i=n%13,j=floor(n/13),x=156+i*134,y=350+j*240,xa=qs>i/13?1:0,co=outBack((mo-((i*5+j*7)%13)*.045)/.3);dot(x+3,y+6,63,'#8f9fd8');dot(x,y,60,co>.3?'#ffcf5c':xa?'#a9f5e8':'#b9c6f2');dot(x,y+4,52,co>.3?'#ffe49a':xa?'#dffff8':'#d6dffa');const nh=co>0?-16*max(0,sin(mo*7+i))*(1-zo):0;conVe(x,y-4+nh,.47,{t:s.t,sd:n,mi:n===19?.2:.3,gian:co>.4?1:-.4,ha:co>.4?.25:0,di:s.t*(20+n%5*6),nhin:n===19&&zo>.5?[0,-.6]:[(960-x)/900,.2]});
     if(co>0&&n!==19){at(x+40,y-42,0,co*.36);path('M0-44C24-28 40-28 48-30C50 20 24 44 0 56C-24 44-50 20-48-30C-40-28-24-28 0-44Z','#f2476a');path('M-18 2L-4 18L20-14','#fff',12);done()}}
    // vạch quét
    if(qs>0&&qs<1){const x=90+qs*1740;box(x-60,196,120,790,lgrad(x-60,0,x+60,0,'#6fffe600','#6fffe6aa','#6fffe600'));box(x-4,190,8,800,'#e9fffb',4)}
    // giọt thuốc rơi trúng, bật ra vì có khiên
    if(zo>0){at(960,590,0,zo);const v=.55+.3*sin(s.t*6);g.save();fade(.5);g.beginPath();g.arc(0,-6,62,0,TAU);pen('#f2476a',5);g.restore();for(let i=0;i<5;i++){const q=frac(s.t*.85+i/5),a=-PI/2+(i-2)*.75,r=q<.5?lerp(150,66,q*2):lerp(66,190,(q-.5)*2),aa=q<.5?a:a+(i%2?.5:-.5)*(q-.5)*2,sz=(q<.5?11:7)*(1-.4*q);dot(cos(aa)*r+2,-6+sin(aa)*r*.8+3,sz,'#c97a1066');dot(cos(aa)*r,-6+sin(aa)*r*.8,sz,'#ffa52e');dot(cos(aa)*r-sz*.3,-6+sin(aa)*r*.8-sz*.3,sz*.3,'#fff0c0');if(q>.5&&q<.62)ring(cos(a)*62,-6+sin(a)*50,18*(q-.5)*8,'#ffffff',3)}done()}
    const dem=clamp(mo/.35);if(dem>0&&zo<.02)tag(960,110,'39 / 39',{p:dem*(1-zo*50),size:92,b:'#f2476a'});tag(960,110,'2025',{p:u>.9&&dem<=0?s.on('twenty twenty-five',.4,.1):0,size:80,b:'#f2476a'});done()})}},
'dau-ve':s=>{
  const d=s.at('You stamp')+.18,h=s.t-d,k=s.on('take the next',.55,-.2,inOut),R=h>0?shake(16*(1-smooth(h/.4)),s.t):[0,0];camera(960+R[0],540+R[1],1.03);
  nenBan();for(let i=0;i<10;i++)phongBi(120+(i%3)*90,120+i*96,1,rand(i)*1.4-.7,{c:i%2?'#fff1d0':'#ffe3b0'});cocCaPhe(1720,850,1.25);at(1690,300,.08);box(-170,-110,340,230,'#3b1f3f',22);box(-146,-88,292,170,'#c2304f',12);box(-146,-88,292,60,'#f2476a',12);done();
  const x=960-1700*k*k,ro=-.03-.5*k;giay(x,540,1.62,ro,{dong:7,them(){at(120,-214,0,.42);conVe(0,0,1.1,{t:s.t,mi:.3,ha:h>0?.8:.2,gian:h>0?-1:.6,nhin:[-.7,h>-.4?-.6:.5]});done();if(h>0)dauIn(0,40,.86,'PARASITE','#e0304f',-.14,h/.16,h>.75)}});
  if(h>0)puff(x,620,h,{c:'#ffe9c0',r:300,dur:.7,rise:20});
  // tay dập dấu: lấy mực, giơ cao, dập, nhấc
  const a1=smooth((s.t-.1)/.5),a2=smooth((s.t-d+.75)/.4),a3=inCubic((s.t-d+.16)/.16),a4=smooth((h-.22)/.42);
  const sx=lerp(lerp(1690,1690,a1),lerp(1010,1700,a4),a2),sy=lerp(lerp(140,290,a1),lerp(lerp(330,600,a3),330,a4),a2),sc=lerp(1.9,lerp(lerp(2.5,1.75,a3),1.9,a4),a2);
  at(sx,sy,.1*(1-a3));conDau(0,0,sc);tayBan(20*sc,-120*sc,.86*sc,-.35,{f:-1,co:.8});done();
  if(k>0){phongBi(lerp(2500,960,outBack(k)),560,2.4,.05*(1-k)-.03);tayBan(lerp(2500,1290,outBack(k)),lerp(1300,860,k),1.6,-.35,{f:-1,co:.3})}done()},
});
KZ.enter({'thu-1':{type:'zoom',x:960,y:520,len:.6},'gan-ong':{type:'zoom',x:700,y:800,len:.6},'khoa-cua':{type:'zoom',x:1010,y:470,len:.6},'nha-cu':{type:'push',dir:'right',len:.6},'chuyen-nha':{type:'push',dir:'left',len:.6},'dau-ve':{type:'wipe',dir:'up',len:.5}});

// ================= MỞ + CHƯƠNG 1 (nửa đầu) =================
KZ.enter({'ba-lan-ruoi':{type:'cut'},'bau-troi':{type:'push',dir:'down',len:.55},'dat-ten':{type:'iris',x:960,y:760,len:.6},'giot-nuoc':{type:'wipe',dir:'left',len:.6},'dom-xanh':{type:'wipe',dir:'left',len:.55},'nua-oxy':{type:'flash',c:'#eafff0',len:.4},'ra-doi':{type:'wipe',dir:'down',len:.5},'cham-chap':{type:'push',dir:'left',len:.5},'bao-tuyet':{type:'zoom',x:480,y:640,len:.7}});
// trái đất cắt nửa, dùng cho nua-oxy
const O2=(x,y,r,a=1)=>{g.save();fade(a);ring(x-r*.42,y,r*.55,'#ffffff',r*.13);ring(x+r*.42,y,r*.55,'#ffffff',r*.13);dot(x-r*.42,y,r*.5,'#ffffff66');dot(x+r*.42,y,r*.5,'#ffffff66');dot(x-r*.6,y-r*.2,r*.12,'#fff');g.restore()};
function co2(x,y,s,r=0,o={}){const {oa=1,tach=0}=o;at(x,y,r,s);for(const d of[-1,1]){g.save();fade(oa);line(d*20,-8,d*(74+tach),-8,'#fff',9);line(d*20,10,d*(74+tach),10,'#fff',9);dot(d*(88+tach),0,46,'#d8345a');dot(d*(88+tach)-5,-6,38,'#ff6a7c');dot(d*(88+tach)-16,-18,10,'#fff');g.restore()}dot(0,0,42,'#1f6b52');dom0(0,0,27);done()}
// người đi thuyền thúng; o.quat 0..1: cầm nón quạt
function thung(x,y,s,o={}){const q=o.quat||0,v=q*.5*sin(T*11);at(x,y,.03*sin(T*1.4),s);folk(1,-10,-6,.9,{pose:'sit',...o,rh:q>0?[78+16*v,-150]:[54,-20],hold(){if(q>0)nonLa(-4,-10,.62,-1.15+v)},hat(){if(q<=0)nonLa(4,-206,.62)}});khoi('M-150-46C-150 70 150 70 150-46Z','#b0713a',()=>{for(let i=0;i<8;i++){line(-160+i*42,-60,-120+i*42,60,'#7a4526',7);line(-120+i*42,-60,-160+i*42,60,'#d99a55',6)}});box(-160,-58,320,22,'#d99a55',11);done()}
KZ.film({
'mau-rac'(s){
  nenNgoc();const q=s.on('mẩu rác',.35,0),gao=s.on('hạt gạo',.9,.35,outCubic),mem=s.hit('mềm'),dinh=s.on('dính',.25,.25),lo=s.on('không ai',.4);
  at(lerp(2700,1330,gao)-40*s.p,lerp(640,560,gao),0);hatGao(0,0,1.35,-.32+.04*sin(s.t));done();tag(1330,250,'hạt gạo',{p:gao>.7?(gao-.7)/.3:0,b:'#d3476a',size:52});
  const kx=lerp(1700,2300,0),qx=seg(s.t,s.at('không ai'),s.d,x=>x);
  if(lo>0)tom(lerp(2250,-400,qx),120,.85,{dir:-1,look:[.9,-.8],t:s.t*1.4});
  // Vụn quay lại lườm
  const lat=q<=0?-1:lerp(-1,1,outBack(q)),X=lerp(900,660,gao),bep=mem>0?.7*exp(-mem*3.2)*abs(cos(mem*13)):0,[rx,ry]=q>0&&q<1?rung(16):[0,0];
  glow(X,560,560,'#fffbd0',.5);at(X+rx,570+ry,.03*sin(s.t*2),abs(lat)<.12?.12:abs(lat),1);
  vun(0,0,2.75*(1+.05*sin(s.t*2)),{mat:q>.5,tam:q<=.5?'binh':lo>.5?'lo':gao>.4?'chan':'luom',look:lo>.5?[qx<.55?-.9+qx*3:.9,-.2]:gao>.3?[1,-.1]:[.1,.2],bep});done();
  if(q<=.5&&s.t<s.at('mẩu rác')+.3)for(let i=0;i<3;i++)curve(780+i*90,420+i*10,820+i*90,470,790+i*96,520,'#f79d84',9);
  // sao tảo dính vào người
  if(dinh>0){const k=elastic(clamp((s.t-s.at('dính')+.1)/.8));taoSao(lerp(X-900,X-262,dinh),690+10*sin(s.t*3),.75*lerp(1.3,1,k),s.t*(1-dinh)*3,2)}
  // khách qua đường ngó lơ
  if(lo>0){caDen(lerp(-420,2350,qx),950,.8,{look:[.9,.6],seed:1});tuyetNho(5,3,60)}
  tienCanh('#0a6f86',{l:[[0,-40,1020,1.5,.5],[6,1950,90,1.3,2.8]]})},
'ba-lan-ruoi'(s){
  const t3=s.at('bị ăn ba lần rưỡi'),an=[t3-.1,t3+.35,t3+.8],nua=s.at('rưỡi'),th=s.at('thải ra'),roi=s.on('rơi xuống',.9,.1,inOut),dy=-roi*H*1.05;
  // cú rơi phía dưới
  if(roi>0){const v=max(0,s.t-s.at('rơi xuống')),cam=v*1500;g.save();g.translate(0,H*(1-roi));bg('#17328c','#1a1460');
    const L=['#22c9b4','#2f8fe0','#7a5fe8','#3a2fa0','#171a5c','#4a1f8a','#b0416a','#ff8a4c'];for(let i=0;i<L.length;i++){const y=i*620-cam*.92;if(y>H||y<-900)continue;dai(y,L[i],{seed:i+2,h:760,amp:46,n:6});for(let j=0;j<5;j++)bongPD(i+j*2,lite(L[i],.18),120+j*430+60*rand(i*7+j),y+240+200*rand(i+j*3),.6,j+i,.7)}
    speedLines({ang:PI/2,n:36,a:.5,sp:3.4,c:'#fff4d8',len:420});vun(960+26*sin(s.t*9),520+20*sin(s.t*5),1.9,{tam:'so',look:[0,1],keo:1.6,r:.12*sin(s.t*8)});
    const m=min(10.9,v*8.4);tag(1530,300,vn(round(m*10)/10,1)+' km',{p:roi,size:92,b:'#1b0b3a',c:'#ffe27a',r:.02});g.restore()}
  if(roi<1){g.save();g.translate(0,dy);g.beginPath();g.rect(0,0,W,H);g.clip();bg('#fff4d8');const P3=[['#0fa7a8','#7ff0c0'],['#5a3fd0','#ff8fc0'],['#d3476a','#ffb04d']];
    split(3,P3.map(([a,b],i)=>cx=>{bg(a);dai(520,alpha(b,.35),{seed:i+3,h:260});rays(cx,620,{c:b,a:.35,n:16,r:1100});const k=s.t-an[i],can=clamp(1-abs(k-.12)/.14),ng=k<0?1:k<.18?1-can*.9:.12+.05*sin(s.t*9),het=k>.12;
      if(i===2){box(cx-500,846,1000,400,'#8a2a52');dai(836,'#a8385a',{seed:4,h:60,amp:10})}
      if(i===0)chanCheo(cx-130,430,.98,{mieng:ng,look:[.6,.8]});else if(i===1)caDen(cx-120,560,1.28,{mieng:ng,seed:1});else{lonBien(cx-150,640,1.12,{di:.4,hup:1,look:[.8,.6]})}
      if(!het){const u=clamp((k+1.6)/1.6),Y0=[585,560,770][i];vun(cx+lerp(330,165,u),lerp(Y0-160,Y0,u),lerp(.9,.72,u),{tam:k>-.5?'so':'lo',look:[-1,0]})}
      if(het)burst(cx+110,570,k-.12,{c:['#fff4d8','#ffd9ae'],r:200,n:14,size:18});
      const p=s.t-th-i*.22+.1;if(p>0){puff(cx-170,860,p,{c:'#fff4d8',r:70,dur:.7});vun(cx-170,860+p*p*900,.62,{form:'vien',tam:'choang'})}
      tag(cx,150,String(i+1),{p:seg(k,.1,.4),size:96,b:'#1b0b3a',c:'#ffe27a',r:(i-1)*.06})}),{p:min(1,.34+s.t*1.5),slant:110});
    const n=s.on('rưỡi',.4,.05,x=>x);if(n>0){at(960,850,-.1,outBack(n));dot(8,12,190,'#0d052466');dot(0,0,190,'#ffe27a');dot(0,0,172,'#c22a4f');vun(-20,0,1.15,{form:'nua',tam:'chan',look:[1,0]});text(116,116,'½',110,{c:'#ffe27a',outline:16});done()}
    g.restore()}},
'bau-troi'(s){
  const thieu=s.on('Thiếu',1.2),k=s.on('khí các',2.4,.1),nong=s.on('nóng hơn',1,.5),Y=610;
  bg(mix('#3fb8ff','#86cfe8',nong),mix('#9fe6ff','#e8f0c8',nong),mix('#fff2b8','#ffe08a',nong));if(nong>0)glow(1500,250,900,'#ffb84a',.5*nong);
  sun(1500,250,lerp(84,112,nong),{halo:lerp(2,2.6,nong)});clouds(5,{y0:70,y1:300,a:.95*(1-k*.45),s:.9});
  hills(Y-40,mix('#4fb98f','#8fbf6a',nong*.6),{amp:60,seed:4,n:6});g.save();g.translate(-60,0);city(Y,{c:'#5a78c8',win:'#fff2b0',n:9,h:300,lit:.5,dx:0});g.restore();
  for(let i=0;i<5;i++)tree(1080+i*70,Y+10,.42+.1*rand(i),{c:mix('#2fbf71','#8fb83f',nong*.6),seed:i});
  // phân tử CO₂: thưa rồi chen kín bầu trời
  for(let i=0;i<54;i++){const co=i%8===0?1:outBack(clamp(k*1.7-rand(i+2)*.7));if(co<=0)continue;const x=(i%9)*214+50+130*(rand(i*3)-.5)+(floor(i/9)%2)*90+16*sin(s.t*1.3+i),y=62+floor(i/9)*92+56*(rand(i*5+1)-.5)+13*cos(s.t*1.6+i*2);phanTu(x,y,.62*co,.5*sin(s.t*.7+i*1.7))}
  box(-20,Y,W+40,H,vgrad(Y,H,'#1fc4b8','#1168b8','#1a2f8a'));for(let i=0;i<4;i++)dai(Y+90+i*110,alpha('#0a1c6a',.14+.05*i),{seed:i+3,h:500,amp:24});matNuoc(Y);
  g.save();g.beginPath();g.rect(0,Y+14,W,H);g.clip();rai(90,9,-90,(i,x,y,z)=>{const a=1-seg(thieu,rand(i)*.6,rand(i)*.6+.4);if(a<=0||y<Y)return;g.save();fade(a);dot(x,y,17*z,'#fff4d8');dot(x+13*z,y+5,12*z,'#ffd9ae');dot(x-11*z,y+7,10*z,'#ffc0b0');g.restore()},{z0:.5});g.restore();
  if(thieu<1){g.save();fade(1-thieu);vun(1240,830+20*sin(s.t),1.55,{tam:thieu>.1?'lo':'vui',look:[.2,-1]});g.restore()}
  if(thieu>.55){g.save();fade((thieu-.55)*2.2);g.setLineDash([18,16]);g.lineDashOffset=-s.t*24;const vien='#d8fff6';for(let i=0;i<16;i++){const x=90+(i*337)%1800,y=720+(i*173)%320;if((abs(x-1240)>240||abs(y-840)>200)&&abs(x-1690)>150)ring(x,y+6*sin(s.t*1.4+i),17+10*rand(i),alpha(vien,.75),5)}g.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,q=172+13*cos(a*10);g.lineTo(1240+cos(a)*q,830+20*sin(s.t)+sin(a)*q*.94)}g.closePath();pen(vien,9);g.setLineDash([]);text(1240,832+20*sin(s.t),'?',150,{c:vien});g.restore()}
  thung(560,Y+6+7*sin(s.t*1.6),1.25,{look:[k>.2?.4:.2,-1],mood:nong>.2?1:0,open:nong>.3?.35:0,smile:nong>.2?-.2:.8,quat:nong});
  if(nong>0)for(let i=0;i<4;i++){const u=frac(s.t*.9+i/4);g.save();fade((1-u)*nong);path(`M${640+i*12} ${330+u*90}q-9 16 0 22q9-6 0-22Z`,'#5fc8ff');g.restore()}
  if(k>.1)nhietKe(1690,790,1.25*outBack(clamp(k*2)),.25+.5*nong+.02*sin(s.t*5),{r:.05})},
'dat-ten'(s){
  nenNgoc();const gan=s.on('là Vụn',.45,.35,inOut),roi=s.hit('chuyến đi'),rot=1500*seg(s.t,s.d-.55,s.d)**2,y=roi>.25?210*(1-exp(-(roi-.25)*1.6))+16*sin(roi*9)+rot:0,X=1230;
  glow(X,540,520,'#fffbd0',.45);const hx=lerp(700,X+20,gan),hy=lerp(640,700,gan);
  if(roi>.2)speedLines({ang:PI/2,n:16,a:.35*seg(roi,.2,.5),sp:3});
  vun(X,540+y+8*sin(s.t*2),2.15,{tam:roi>.1?'so':gan>=1?'haha':'binh',look:roi>.1?[0,1]:gan>=1?[-.8,.2]:[-1,0],keo:roi>.2?2:0,bep:gan>=1&&roi<0?.12*sin(s.t*12)*exp(-(s.t-s.at('là Vụn'))*2):0});
  // Đom cầm thẻ
  const S=1.75,DX=560+(roi>.9?110*smooth(seg(roi,.9,2)):0),DY=560+(roi>.7?150*(1-exp(-(roi-.7)*1.6))+rot:0),lx=(hx-150-DX)/S,ly=(hy-DY-20)/S;const tho=roi>.25;
  domBien(DX,DY,S,{look:tho?[.6,1]:[1,.2],open:tho?.8:talk(s.t,.7),smile:tho?-.2:.9,mood:tho?1:0,fly:.2,rh:gan<1?[clamp(lx,20,120),clamp(ly,-30,90)]:tho?[96,-10]:[86,20],lh:tho?[-96,-10]:undefined});
  const Tn=(x,y,r)=>{at(x,y,r);curve(-90,-60,0,-170,90,-60,'#7a2f50',7);box(-124,-62,248,120,'#0d052440',18);box(-130,-70,248,120,'#ffd23a',18);box(-120,-60,228,100,'#fff0a0',12);dot(-100,-44,8,'#7a2f50');dot(88,-44,8,'#7a2f50');text(-6,-8,'VỤN',82,{c:'#7a1f50',w:900});done()};
  if(gan>=1)burst(X,700,s.t-s.at('là Vụn')-.12,{c:['#ffd23a','#ffffff','#ff7fb0'],r:380,n:22});
  if(gan<1)Tn(DX+clamp(lx,20,120)*S+lerp(90,210,gan),hy-10,lerp(-.15,0,gan)+.05*sin(s.t*5));else Tn(X,722+y+8*sin(s.t*2),.06*sin(s.t*4)-min(.5,y*.001));
  tienCanh('#0a6f86',{l:[[2,120,1050,1.1,.2],[0,1900,1010,1.4,.5]]})},
'giot-nuoc'(s){
  const z=s.on('giọt nước',1.1,.2,inOut),v=s.on('thật gần',.9,.2);
  // mặt biển nắng
  const S=1+z*5.2;at(960,560,0,S);g.translate(-960,-560);bg('#ff9f7a','#ffd36a','#fff6b0');sun(420,330,130);rays(420,330,{a:.25,c:'#fff'});clouds(5,{y0:90,y1:300,s:.8,c:'#fff0d8'});hills(600,'#ffb36b',{seed:3,amp:40});
  for(let i=0;i<5;i++){const y=650+i*92,c=['#38d8c4','#1fbfc0','#149fb6','#0f82a6','#0d6794'][i];g.beginPath();g.moveTo(-50,H+200);for(let j=0;j<=26;j++)g.lineTo(-50+j*78,y+22*sin(j*.8+s.t*(1.5+i*.2)+i*2)-18*abs(sin(j*.5+i-s.t*.6)));g.lineTo(W+50,H+200);g.closePath();fill(c);for(let j=0;j<7;j++)box(frac(rand(i*7+j)+s.t*.02)*W,y+34+22*rand(j+i),110*rand(j+2)+30,7,'#ffffff66',4)}
  const by=560-150*(1-z)*0;for(let i=0;i<8;i++){const u=frac(s.t*.55+i/8);dot(960+(i-3.5)*70*(1+u),640-220*sin(u*PI)*(.5+.5*rand(i)),12+10*rand(i+4),'#bffbe8')}
  path('M960 380C1010 470 1080 520 1080 600A120 120 0 0 1 840 600C840 520 910 470 960 380Z','#7ff0d8');path('M960 420C1000 490 1056 540 1056 600A96 96 0 0 1 864 600C864 540 920 490 960 420Z','#c4fff0');oval(918,590,18,40,'#fff',.3);done();
  // chợ trong giọt nước
  if(z>.35){g.save();fade((z-.35)/.3);clip(()=>g.arc(960,560,lerp(60,1300,seg(z,.35,1)),0,TAU),()=>{at(960,560,0,lerp(.7,1.3,z)*lerp(1,1.1,v));g.translate(-960,-560);nenNgoc();
    const hang=(y,n,sp,sc,seed)=>{for(let i=0;i<n;i++){const x=frac(i/n+s.t*sp/W+rand(seed)*.3)*(W+500)-250,yy=y+16*sin(s.t*2+i*2),k=(i*3+seed)%7,c=(i+seed)%5;if(k===0||k===5){if(k===5)trungTia(x,yy,sc*.8,{c,t:s.t});else taoTron(x,yy,sc*.8,{c,mat:{look:[sp>0?.8:-.8,.1],smile:.8,open:talk(s.t+i*1.3,.7)}});if(i%2===0)nonLa(x,yy-112*sc*.8,sc*.95)}else phuDu(k,x,yy,sc*.62,sp>0?.1:-.1,c)}};
    for(let i=0;i<16;i++)bongPD(i,'#4fcfb4',frac(rand(i)+s.t*.02)*2000,180+rand(i+5)*800,.5,i,.6);hang(255,8,70,.72,3);for(let i=0;i<4;i++){const x=250+i*480;maiBat(x,372,330,['#ff5f6d','#ff9d3a','#7a5fe8','#12a58c'][i]);line(x-155,380,x-155,640,'#7a4526',9);line(x+155,380,x+155,640,'#7a4526',9);box(x-170,590,340,46,'#b0713a',10);box(x-170,590,340,14,'#d99a55',7);for(let j=0;j<4;j++)phuDu([1,3,4,0][(i+j)%4],x-112+j*74,566,.2,j,(i+j)%5);taoTron(x,500,.62,{c:(i+2)%5,mat:{look:[sin(s.t*1.5+i),.4],smile:1,open:talk(s.t+i,1)}})}
    hang(740,8,-120,.95,1);hang(900,7,170,1.15,2);done()});g.restore()}},
'tao-silic'(s){
  nenNgoc();const ho=s.on('chiếc hộp',.7,.2,outBack),kinh=s.hit('thủy tinh'),an=s.on('ăn ánh sáng',.5,.25),X=780,Y=590;
  taoChuoi(1500,240,1.05,.25+.03*sin(s.t),1);taoTamGiac(1640,640,1.25,.2*sin(s.t*.8),3);taoSao(330,240,.95,s.t*.2,4);taoThuyen(330,900,1,-.3+.03*sin(s.t),2,{look:[.8,-.5]});
  if(an>0){g.save();fade(an);poly([[X+340,-60],[X+620,-60],[X+70,Y+30],[X-60,Y+30]],vgrad(0,Y,'#fff9b0','#fff6a066'));g.restore();for(let i=0;i<9;i++){const u=frac(s.t*1.1+i/9);dot(lerp(X+470+40*sin(i*3),X+6,u),lerp(-40,Y+36,u),15*(1-u*.5),'#fffbd0')}glow(X,Y,620,'#fff27a',.5*an)}
  taoTron(X,Y,2.75+.08*an*sin(s.t*9),{mo:ho*.92,c:1,mat:{look:an>0?[.7,-.8]:[.2,.1],open:an>0?.55+.35*abs(sin(s.t*8)):0,smile:1,lid:an>.5?.2:0,lidc:'#c4f79a'},r:.03*sin(s.t)});
  if(kinh>-.1&&kinh<1){const u=clamp(kinh/.8);clip(()=>g.arc(X,Y,342,0,TAU),()=>{g.save();g.translate(X-500+u*1000,Y);g.rotate(.5);box(-40,-500,60,1000,'#ffffff99');box(46,-500,18,1000,'#ffffff88');g.restore()});spark(X+250,Y-230,70*sin(u*PI),'#fff',u*2)}
  tag(1390,900,'tảo silic',{p:s.on('tảo si-líc'),size:64,b:'#d3476a'});tienCanh('#0a6f86',{l:[[6,1900,1000,1.4,.4],[3,40,40,1.1,.4]]})},
'dom-xanh'(s){
  nenNgoc();const hut=s.on('hút khí',1.1,.1,inCubic),giu=s.on('giữ lại',.6,.1),nho=s.on('Nhớ đốm xanh',.7,.15,inOut),lai=s.hit('quay lại'),X=960,Y=600;
  camera(lerp(960,X,nho),lerp(540,Y+88,nho),lerp(1,2.1,nho));
  taoChuoi(330,300,.9,.3,4);trungTia(1620,820,.9,{c:0});taoSao(1580,240,.8,s.t*.2,3);
  for(let i=1;i<6;i++){const u=frac(i/6+s.t*.18);co2(lerp(-150,X-250,u)+0,260+i*120+30*sin(s.t+i),.42,s.t+i,{oa:1-u*.3})}
  taoTron(X,Y,2.7,{c:1,mat:{look:hut<1?[-.9,-.4]:[0,.9],open:hut<1?.25+.6*hut:0,smile:.9},r:.02*sin(s.t*1.4)});
  const P0=[-120,250],px=lerp(P0[0],X,hut),py=lerp(P0[1],giu>0?Y+100:Y+34,hut<1?hut:1);
  if(hut<1){const u=s.t/max(.1,s.at('hút khí'));co2(lerp(120,470,clamp(u))*(1-hut)+X*hut,lerp(300,400,clamp(u))*(1-hut)+(Y+40)*hut,lerp(1.15,.5,hut),s.t*.8+hut*5)}
  else{const a=clamp((s.t-s.at('hút khí')-.9)/.5);dom0(X,lerp(Y+40,Y+88,outBack(a)),lerp(20,30,a));const k=giu;if(k>0){const h=s.t-s.at('giữ lại');for(let i=0;i<3;i++)O2(X+230+i*120+30*sin(h*2+i),Y-80-h*150-i*90,46+8*i,clamp(h*3)*(1-seg(h,2,3.4)))}}
  if(nho>0){g.save();fade(nho);g.setLineDash([16,13]);g.lineDashOffset=-s.t*40;ring(X,Y+88,lerp(170,66,outCubic(nho)),'#fff',6);g.setLineDash([]);g.restore()}
  if(lai>0)burst(X,Y+88,lai,{c:[XANH,'#fff'],r:150,n:14,size:9});done();
  tag(1600,520,'CO₂ → carbon',{p:giu*(1-nho*2),size:62,b:'#12604a'});callout(1560,250,1012,494,'carbon',{p:seg(s.t-s.at('Nhớ đốm xanh'),.6,1.3),size:84,b:'#12604a',tc:'#b8ffd0'})},
'nua-oxy'(s){
  bg('#ffe45c','#ffd23a','#ffb43a');rays(960,560,{c:'#fff3a0',a:.5,n:20,sp:.012});const k=s.on('một nửa',.6,.2,outBack),R=330,kk=k*120,oxy=s.on('ô-xy',.4,.3);
  oval(960,1040,820,60,'#e8902a');
  for(const d of[-1,1]){at(960+d*kk,560+12*sin(s.t*1.8+d),d*.05*k);
    // vật mọc quanh nửa cầu
    for(let i=0;i<8;i++){const a=d<0?PI*.56+i*PI*.88/7:-PI*.44+i*PI*.88/7;at(cos(a)*R,sin(a)*R,a+PI/2,max(.01,outBack(seg(s.t,(d<0?1.1:.25)+i*.13,(d<0?1.1:.25)+i*.13+.4,x=>x))));if(d<0)tree(0,14,.52+.16*rand(i),{seed:i,c:['#1f9f5c','#37c070','#8bd94a'][i%3],kind:i%3?'round':'pine'});else phuDu([0,4,6,3,0,5,1,2][i],0,-66,i===7?.36:.55,.3*sin(s.t+i),[1,2,0,3,4,3,1,2][i]);done()}
    clip(()=>{g.beginPath();g.arc(0,0,R,d<0?PI/2:-PI/2,d<0?PI*1.5:PI/2);g.closePath()},()=>{if(d<0){dot(0,0,R,'#2f9f62');dot(-60,-60,R*.9,'#4fc878');for(let i=0;i<14;i++)blob(-60-rand(i)*230,-260+rand(i+9)*520,38,i%2?'#2f9f62':'#8be08a',{seed:i,t:0})}else{dot(0,0,R,'#1478c8');for(let i=0;i<7;i++){g.beginPath();for(let j=0;j<=20;j++)g.lineTo(j*18,-280+i*92+14*sin(j*.8+s.t*2+i));pen(i%2?'#59c8f0':'#2a96e0',26)}}});
    g.beginPath();g.arc(0,0,R,d<0?PI/2:-PI/2,d<0?PI*1.5:PI/2);pen('#ffffff',12);line(0,-R,0,R,'#fff',12);
    eyes(d*150,-30,36,{gap:2.4,look:[-d*.8,0]});mouth(d*150,50,60,{smile:.6,open:oxy*.5+.2*oxy*sin(s.t*5+d)**2,c:'#0d2347'});done();
    if(oxy>0){const h=s.t-s.at('ô-xy')+.3;for(let i=0;i<9;i++){const b=h-i*.22;if(b>0)O2(960+d*(kk+300+b*150+40*sin(b*3+i)),600-b*210-20*i%50,34+14*rand(i),min(1,b*4)*(1-seg(b,1.6,2.4)))}}}
  tag(470,985,'rừng, cây cỏ',{p:s.on('một nửa'),size:56,b:'#1f7f4c'});tag(1450,985,'sinh vật biển',{p:s.on('một nửa',.5,-.15),size:56,b:'#1458a8'})},
'tao-chet'(s){
  const k=s.on('ngắn lắm',.8),q=s.hit('vài ngày'),ch=seg(s.t,s.at('vài ngày')+.1,s.d,inCubic),nd=q>-.1&&q<1.6?.5-.5*cos(clamp((q+.1)/1.6)*TAU*3):0;
  nenNgoc({dem:max(nd*.85,ch*.35)});for(let i=0;i<3;i++){const u=clamp((q+.1)/1.6)*3-i;if(u>0&&u<1)sun(lerp(200,1720,u),230-150*sin(u*PI),58)}
  [[1,360,430,.95,2],[0,1560,400,1,3],[0,1330,800,.72,0]].forEach(([kd,x,y,sc,c],i)=>{const o={look:[x<960?.9:-.9,lerp(.1,.9,ch)],smile:lerp(.7,-.6,k),mood:k};kd?taoThuyen(x,y+8*sin(s.t+i),sc,-.1,c,o):taoTron(x,y+10*sin(s.t+i),sc,{c,mat:o})});
  const X=900,Y=520+ch*640,mau=[mix('#8df06a','#c9c08a',k),mix('#2a9d5c','#7a7a6a',k),mix('#efffc0','#f0ead0',k)];
  taoTron(X+20*sin(s.t*2)*(1-ch),Y,2.2,{mau,xanh:1,r:.05*sin(s.t*1.2)+ch*.9,nut:k,mat:{shut:k>.7?1:undefined,lid:k*.6,lidc:mau[2],smile:lerp(.8,-.4,k),look:[0,.6]}});
  for(let i=0;i<6;i++){const u=s.t-s.at('ngắn lắm')-i*.18;if(u>0)poly([[0,0],[26,8],[12,30]].map(([a,b])=>[X-180+i*72+a+cos(u*4)*8,Y+190*(1-ch)+u*u*170+b]),'#ffffffcc')}tienCanh('#0a5f86',{l:[[2,1880,1010,1.1,.3],[6,20,980,1.4,.4]]})},
});

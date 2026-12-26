// ================= CHƯƠNG 5b: RÃNH SÂU =================
KZ.enter({'cai-pheu':{type:'fade',c:'#12062e',len:.32},'dat-giap-xac':{type:'push',dir:'up',len:.5},'day-ranh':{type:'wipe',dir:'down',len:.5},'bun-tho':{type:'iris',x:960,y:1000,len:.5}});
const sanRanh=(y,o={})=>{const {c=['#8a3c2a','#d98a2e','#ffc24a'],sd=5}=o;hills(y-46,c[0],{seed:sd+2,amp:26,n:8});hills(y,c[1],{seed:sd,amp:16,n:7});hills(y+46,c[2],{seed:sd+6,amp:14,n:8});for(let i=0;i<22;i++){const x=rand(i+sd)*W,yy=y+86+rand(i+3)*220;curve(x-46,yy,x,yy-13,x+54,yy,i%2?'#ffe08a':'#e09a34',7)}};
// giáp xác nhỏ đã vẽ sẵn, dùng cho đám đông
const chNho=(i,x,y,s,r=0,dir=1)=>{const j=i%4;g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(dir,1);dan('chn'+j,560,0,0,s,0,1,()=>chanHai(-10,0,1,{t:j*.31+.2,seed:j,c:['#ffcf6a','#ffb07a','#ffe0a0','#ff9d8a'][j],mieng:j%2}));g.restore()};
KZ.film({
'cai-pheu'(s){
  const ph=s.on('cái phễu',.9,.3,inOut),don=s.on('dồn thức ăn',2.2,.3),hep=s.on('hẹp dần',1.2,.2),Y0=300,w=y=>lerp(900,96,pow(clamp((y-Y0)/720),.72));
  camera(960,lerp(500,600,smooth(s.p)),lerp(1,1.16,smooth(s.p)));bg('#0a0526','#1a0a3e','#3a1258','#7a3a2a');glow(960,1080,760,'#ffb040',.55);
  rai(7,31,-16,(i,x,y,z,r)=>bongPD(i*2+1,'#26124e',x,y*.35,.5*z+.2,r,.7));
  for(const d of[-1,1])[['#2c1250',70],['#43206e',0],['#2f1454',-90],['#1f0c40',-230]].forEach(([c,o],k)=>{g.beginPath();g.moveTo(960+d*1500,Y0-30+k*26);for(let i=0;i<=16;i++){const y=Y0+i*56+(k*8);g.lineTo(960+d*(w(y)-o+30*(rand(i*3+k*7+d)-.5)+(i?0:60)),y)}g.lineTo(960+d*1500,1400);g.closePath();fill(c)});
  for(let i=0;i<14;i++){const d=i%2?1:-1,y=370+i*44;line(960+d*(w(y)+26),y,960+d*(w(y)+110+60*rand(i)),y-8,'#6a3a92',9)}
  // vạch 6.000 m
  const k6=s.on('sáu nghìn mét',.6,.2);if(k6>0){g.setLineDash([34,22]);line(960-1100*k6,Y0-34,960+1100*k6,Y0-34,'#ffe27a',7);g.setLineDash([])}
  // thức ăn trượt theo hai vách
  for(let i=0;i<70;i++){const d=i%2?1:-1,u=frac(rand(i)+s.t*(.13+.07*rand(i+5))),v=clamp(u*1.35-.3),y=v<=0?Y0-52-10*rand(i):lerp(Y0,1000,v),x=v<=0?960+d*lerp(1200,900,clamp(u/.23)):960+d*(w(y)-22-60*rand(i+9)*(1-v));const R=11+9*rand(i+2);dot(x,y,R,i%3?'#ffd9ae':'#fff4d8');dot(x+R*.8,y+4,R*.7,i%2?'#ffb39a':'#c69bff')}
  // phễu vàng ôm khít rãnh
  if(ph>0){g.save();fade(ph);for(const d of[-1,1]){g.beginPath();for(let i=0;i<=24;i++){const y=Y0-10+i/24*720*ph;g.lineTo(960+d*(w(y)-8),y)}pen('#1b0b3a',30);pen('#ffd23a',17)}g.beginPath();g.ellipse(960,Y0-10,890,38,0,0,TAU);pen('#ffd23a',10);g.restore()}
  // đống thức ăn và đám háo hức chờ dưới đáy
  const H0=lerp(10,110,don);path(`M840 1040Q960 ${1040-H0*2} 1080 1040Z`,'#ffd9ae');for(let i=0;i<16*don;i++)dot(870+rand(i)*180,1020-rand(i+4)*H0*.7,12,i%2?'#fff4d8':'#ffb39a');
  if(hep>0)for(let i=0;i<6;i++){const x=[800,1120,850,1070,900,1020][i],y=[960,955,1010,1012,1040,1044][i],e=outBack(clamp(hep*1.5-i*.12));eyes(x,y,15*e+.01,{gap:2.4,look:[(960-x)/200,-1],iris:'#5a1030',c:'#ffe9a0'})}
  const vy=lerp(180,640,inOut(s.p));glow(960,vy,300,XANH,.4);vun(960+34*sin(s.t*1.6),vy,1.35,{form:'nua',tam:ph>.3?'so':'binh',look:[.2*sin(s.t),1],keo:.8,r:.14*sin(s.t*2)});done();
  tag(370,150,'6.000 m',{p:k6,size:110,b:'#1b0b3a',c:'#ffe27a'})},
'ap-suat'(s){
  const vao=s.on('Trong tế bào',.8,.25,inOut),nen=s.on('ép mạnh',.7,.2),bop=s.hit('ép mạnh'),pt=s.on('phân tử đặc biệt',.9,.8,outBack),ch=s.on('chống đỡ',.4,.2);
  if(vao<1){nenRanh({v:30});const q=nhip(s.t,.9);for(let k=0;k<4;k++){const u=frac(s.t*.55+k/4);g.save();fade(.55*nen*sin(u*PI));g.beginPath();g.ellipse(930,560,lerp(1000,430,u),lerp(620,230,u),0,0,TAU);pen('#8fd8ff',18);g.restore()}
    for(let i=0;i<12;i++){const a=i/12*TAU+.13,c=cos(a),n=sin(a),R=lerp(1.3,1,nen)+.08*q;arrow(930+c*830*R,560+n*510*R,930+c*(560*R-20),560+n*(320*R-10),i%2?'#6fc8ff':'#b8e8ff',24*nen,nen)}
    glow(930,560,560,'#ffc2dc',.35);caOc(930,560+10*sin(s.t*2),1.62*(1-.03*q*nen),{look:[.7,.5],cuoi:.9,vay:.5});
    // lon sữa bẹp dúm, cá vẫn tỉnh bơ
    const b=clamp(bop/.5),sq=bop>0?1-.62*elastic(b):1,LX=1610,LY=850;at(LX,LY,.12*sin(s.t*1.4)+(bop>0?.25*b:0),1.25);const W2=70*(bop>0?1-.35*b:1),h2=96*sq;path(`M${-W2} ${-h2}Q${-W2*.45} ${-h2*.4} ${-W2*(1-.3*b)} 0Q${-W2*1.1} ${h2*.5} ${-W2} ${h2}H${W2}Q${W2*.5} ${h2*.45} ${W2*(1-.4*b)} ${-h2*.1}Q${W2*1.05} ${-h2*.5} ${W2} ${-h2}Z`,'#e8eefc');path(`M${-W2*.9} ${-h2*.6}Q${-W2*.5} ${-h2*.3} ${-W2*(.95-.3*b)} 0Q${-W2*.9} ${h2*.3} ${-W2*.95} ${h2*.6}H${W2*.95}Q${W2*.6} ${h2*.3} ${W2*(.95-.4*b)} 0Q${W2} ${-h2*.3} ${W2*.9} ${-h2*.6}Z`,'#ff5f6d');oval(0,-h2,W2,15,'#b9c4e6');oval(0,-h2,W2*.8,9,'#8a96c0');done();if(bop>0&&bop<1)burst(LX,LY,bop,{r:240,n:16,c:['#fff','#b8e8ff']});
    vun(330,850,.95,{form:'nua',tam:bop>0?'so':'binh',look:[1,-.2]});tag(1500,180,'gấp 800 lần',{p:s.on('tám trăm lần',.5)*(1-clamp(vao*3)),size:104,b:'#1b0b3a',c:'#8fe0ff'})}
  if(vao>0)clip(()=>g.arc(lerp(860,960,vao),540,lerp(20,1200,vao),0,TAU),()=>{const ep=.5+.5*sin(s.t*3.4),iw=lerp(250,150,pt)+lerp(120,24,pt)*ep;bg('#ff9fc0','#f0709f','#c23f86');rai(16,12,-14,(i,x,y,z)=>{dot(x,y,50*z,'#ffffff18');ring(x,y,50*z,'#ffffff2c',4)});cell(960,1010,190,{c:'#b04a9a',nuc:'#6a1f70',seed:4});
      // hai vách màng tế bào ép vào
      for(const d of[-1,1]){const bx=960+d*(960-iw);g.beginPath();g.moveTo(960+d*1100,-40);for(let i=0;i<=20;i++){const y=-40+i*60;g.lineTo(bx-d*46*sin(i/20*PI)*(1-.8*ch)+d*9*sin(i*1.4+s.t*4),y)}g.lineTo(960+d*1100,1200);g.closePath();fill('#5a2a9a');pen('#ffd9ec',14);for(let i=0;i<13;i++)for(const e of[0,1])dot(bx+d*(34+e*52),30+i*86+(e?40:0),28,e?'#8a5ad0':'#b48af0');for(let i=0;i<4;i++){const y=150+i*260;arrow(bx+d*230,y,bx+d*(120-22*ep),y,'#8fe0ff',26)}}
      // phân tử vàng có tay chống vách
      for(let i=0;i<3;i++){const k=outBack(clamp(pt*1.5-i*.22)),kb=lerp(.62+.05*sin(s.t*6+i),1,clamp(k));const y=230+i*300,sx=1-.07*ep,mx=960+[-90,110,-50][i]+14*sin(s.t*3+i*2);for(const d of[-1,1]){const bx=d*(960-iw-34);const m=[mx+d*60,y],e=[lerp(mx+d*60,960+bx,k),y-6+30*sin(i*2+d)];curve(m[0],m[1],(m[0]+e[0])/2,y+46+16*ep,e[0],e[1],'#c9761a',44);curve(m[0],m[1],(m[0]+e[0])/2,y+42+16*ep,e[0],e[1],'#ffd23a',30);dot(e[0],e[1],38*k,'#ffe98a')}
        at(mx,y,.05*sin(s.t*5+i),kb*sx,kb);glow(0,0,190,'#ffe98a',.6);dot(-66,-58,36,'#fff');dot(66,-58,36,'#fff');dot(0,86,36,'#fff');dot(0,0,92,'#d98a1e');dot(-5,-6,82,'#ffc93d');dot(-26,-32,24,'#fff0a0');eyes(0,-14,19,{gap:2.6,look:[.7*sin(s.t*1.5+i),0],mood:-1,iris:'#5a2a10',bc:'#8a4a10'});mouth(0,30,34,{smile:ch>.3?.9:-.2,open:ch>.3?.4:.15,c:'#6a2a10'});done()}
      for(let i=0;i<8;i++){const u=frac(s.t*1.3+i/8);if(pt>.5)dot(960+(i%2?1:-1)*(120+rand(i)*500),200+rand(i+4)*700+u*90,9*(1-u),'#dff6ff')}});},
'het-ca'(s){
  const v=s.on('kịch trần',.5,.2),xu=s.on('Xuống nữa',1.9,.2,inOut),mat=s.on('không còn con cá',1,.2),cy=xu*860,Yv=640;nenRanh({v:30+cy*.1});g.save();fade(xu*.6);bg('#040118');g.restore();
  g.save();g.translate(0,-cy);for(const d of[-1,1])for(let i=0;i<9;i++){const x=960+d*(800-24*i),y=80+i*230;box(x-110,y,220,16,'#4a2078',8);if(i%2)rock(x+d*40,y+60,60,{c:'#2c1250',seed:i})}
  // vạch trần
  g.setLineDash([40,26]);g.lineDashOffset=-s.t*18;line(60,Yv,1860,Yv,'#ff8fb0',10);g.setLineDash([]);
  const den=seg(s.t,.2,s.at('kịch trần')),brk=s.t-s.at('kịch trần'),X=lerp(300,820,outCubic(den)),Y=lerp(260,450,smooth(den))+(brk>0?26*exp(-brk*3)*sin(brk*14):0);
  glow(X,Y,460,'#ffc2dc',.35);caOc(X,Y,1.45,{look:v>.3?[.5,1]:[.6,.6],cuoi:v>.3?-.5:.7,vay:v>.3?1:.3,r:v>.3?-.05+.03*sin(s.t*3):.16*(1-den)});for(let i=0;i<2;i++)caOc(330+i*1240,210+60*i+12*sin(s.t+i),.55,{dir:i?-1:1,look:[.5,1],seed:i+3});
  if(v>.3)for(let i=0;i<3;i++){const u=frac(s.t*1.4+i/3);g.save();fade(1-u);ring(X+300+u*70,Y+120,30+u*60,'#fff',6,-.7,.7);g.restore()}
  // bóng cá không tồn tại, mờ dần
  if(xu>.4)for(let i=0;i<5;i++){const a=(1-mat)*clamp(xu*2-.8),x=[330,1580,430,1500,960][i],y=1010+[60,200,560,640,760][i];if(a>0){g.save();fade(a*.8);g.setLineDash([16,14]);at(x+20*sin(s.t+i),y,0,i%2?-1:1,1);g.beginPath();g.ellipse(0,0,130,54,0,0,TAU);pen('#b8a0ff',6);g.beginPath();g.moveTo(-124,0);g.lineTo(-190,-50);g.lineTo(-190,50);g.closePath();pen('#b8a0ff',6);done();g.setLineDash([]);g.restore()}}
  const vx=1340-lerp(0,380,smooth(xu)),vy=lerp(300,800,smooth(s.t/(s.at('Xuống nữa')+.6)))+610*xu;glow(vx,vy,340,XANH,lerp(.4,.75,xu));vun(vx,vy,lerp(1.15,1.5,xu),{form:'nua',tam:mat>.4?'lo':v>.4?'chan':'binh',look:mat>.4?[.9*sin(s.t*2.4),-.2]:[-.7,-.4],keo:.8});g.restore();
  tag(330,Yv-cy+105,'8.400 m',{p:s.on('tám nghìn bốn trăm',.5)*(1-clamp(xu*2.2)),size:104,b:'#1b0b3a',c:'#ffe27a'});if(mat>0)tag(420,250,'0 con cá',{p:mat*2,size:96,b:'#d3476a'});vignette(.45*xu,'#04010f')},
'dat-giap-xac'(s){
  const ra=s.on('bọn giáp xác',.8,.35),dong=s.on('đông nghịt',1.2,.4),moi=s.on('thứ gì rơi',.8,.5,inCubic),an=s.hit('rơi trúng đầu')+.05,nh=s.on('bữa tối',.4,.3),[a,b]=shake(an>0?12*exp(-an*4):0);camera(960+a,540+b,lerp(1.1,1,smooth(s.t/2.5)));nenRanh({v:30});sanRanh(800);
  for(let i=0;i<5;i++)rock([150,560,1010,1430,1800][i],[850,810,800,815,850][i],[150,95,80,100,150][i],{c:'#6a2a5a',seed:i+3,rot:i});
  for(let i=0;i<5;i++){const x=[210,580,1000,1420,1750][i],y=[800,790,776,790,800][i];oval(x,y,70,44,'#14062e');if(ra<.9)eyes(x,y,14,{gap:2.6,look:[sin(s.t*2+i),-.3],c:'#ffe9a0'})}
  // đám đông phía sau
  const N=floor(46*dong);for(let i=0;i<N;i++){const k=outBack(clamp(dong*46-i)),x=rand(i*3+1)*2040-60,y=770+rand(i+7)*250,near=an>0?clamp(an*1.6)*(i%3?1:0):0,tx=960+(rand(i+11)-.5)*620,ty=790-rand(i+5)*230;chNho(i,lerp(x+50*sin(s.t*2.4+i),tx,near),lerp(y,ty,near)-18*abs(sin(s.t*8+i)),(.44+.22*rand(i))*k,.25*sin(s.t*7+i)*(1+near),(i%2?1:-1))}
  // miếng mồi rơi, bị rỉa còn xương
  if(moi>0){const y=an<0?lerp(-260,640,moi):650+8*exp(-an*4)*sin(an*20),th=1-clamp((an-.5)/1.4);at(960,y,-.12+.05*sin(s.t*17)*clamp(an));line(-240,0,220,0,'#fff0cf',18);for(let i=0;i<9;i++)line(-180+i*42,-70+abs(i-4)*8,-170+i*42,70-abs(i-4)*8,'#fff0cf',11);path('M210-60C290-70 340-20 346 0C330 40 280 62 210 56Z','#fff0cf');dot(276,-12,15,'#5a2a4a');path('M-236 0L-330-80L-306 0L-330 80Z','#fff0cf');
    if(th>0){g.save();g.beginPath();g.rect(-400,-200,900,400);for(let i=0;i<9;i++){const q=clamp((1-th)*1.7-rand(i)*.7),X=-190+i*54,Y=(i%2?1:-1)*60;if(q>0){g.moveTo(X+110*q,Y);g.arc(X,Y,110*q,0,TAU,true)}}g.clip('evenodd');khoi('M-240-20C-130-140 150-140 330-10C340 6 330 20 316 30C170 140-130 130-240 24L-350 100L-320 0L-350-96Z','#5fb0e8',()=>{oval(40,80,320,70,'#cfeeff');oval(0,-100,260,30,'#2f6fc0')});eye(256,-22,20,{shut:1});g.restore()}done();
    if(an>0)for(let i=0;i<10;i++){const k=clamp(an*2.4-i*.09);if(k>0){const q=i/10*TAU;chNho(i+20,960+cos(q)*lerp(900,250,outCubic(k)),y+sin(q)*lerp(300,96,outCubic(k))+10*sin(s.t*15+i),.56,cos(q)>0?.4:-.4,cos(q)>0?-1:1)}}}
  // ba con tiền cảnh nhìn thẳng Vụn
  const nhin=nh>.3;for(let i=0;i<3;i++){const x=[430,130,760][i],y=[930,1000,1010][i],k=outBack(clamp(ra*1.4-i*.2));if(k>0)chanHai(x+(nhin?60:0)*smooth(nh),lerp(1200,y,k)-(nhin?14*abs(sin(s.t*9+i)):0),1.15,{seed:i,look:nhin?[1,-.2]:[.4,-.6],mieng:nhin?.6+.4*sin(s.t*12+i):0,c:['#ffcf6a','#ff9d8a','#ffe0a0'][i]})}
  const chay=s.on('cũng là bữa tối',1.1,-.25,inCubic);glow(1420,860,300,XANH,.4);vun(lerp(1420,1500,chay),lerp(lerp(120,850,outCubic(s.t/1.9)),1010,chay)-(nh>0?30*abs(sin(s.t*12)):0),1.25*(1-.25*chay),{form:'nua',tam:nh>.2?'so':an>0?'lo':'binh',look:[-1,0],r:nh>.2?.06*sin(s.t*36):0});done()},
'day-ranh'(s){
  const het=s.at('Hết đường rơi'),k=clamp(s.t/(het-.15)),lui=seg(s.t,s.at('chỗ sâu nhất')-.35,s.at('chỗ sâu nhất')+.75,outCubic),lao=lui>0?1-lui:seg(s.t,het-.45,het,x=>clamp(x)**2),h=s.t-het,ten=s.on('đáy rãnh',.5,.2),[a,b]=shake(h>0?26*exp(-h*4):0);
  if(h<0||lui>0){at(960,1080,0,1+lao*7);g.translate(-960,-1080);nenDoc(0,1080);for(const d of[-1,1])poly([[960+d*980,560],[960+d*500,640],[960+d*330,820],[960+d*150,1085],[960+d*980,1085]],'#1c0a3c');for(const d of[-1,1])poly([[960+d*980,600],[960+d*560,680],[960+d*400,860],[960+d*230,1085],[960+d*980,1085]],'#2c1452');
    // thước độ sâu
    line(300,36,300,1056,'#1b0b3a',26);line(300,36,300,1056,'#fff4d8',12);for(let i=0;i<=11;i++)line(270,36+i*92.7,330,36+i*92.7,'#fff4d8',i%5?7:12);
    [[0,560,90],[3,1420,60],[1,1500,170],[4,640,250],[5,1360,330],[2,560,400]].forEach(([j,x,y],i)=>con(j,x+40*sin(s.t+i),y+8*sin(s.t*2+i),.34,0,i%2?-1:1));at(700,585,0,.24);lonBien(0,0,1,{});done();caOc(960+330,800,.24,{});
    const u=lui>0?1:1-pow(1-k,1.7),y=lerp(50,1046,u);for(let i=1;i<9;i++){g.save();fade(.35*(1-i/9)*(1-k));dot(960,y-i*24*(1-k)-i*3,34-i*3,XANH);g.restore()}line(318,y,860,y,'#6dff9e',7);glow(960,y,190,XANH,.7);vun(960,y-20,.62,{form:'nua',tam:lui>0?'khoai':'so',look:[0,lui>0?-1:1],keo:1.6*(1-k)});if(lui>0){tauChien(1240,40,.16);for(let i=0;i<3;i++){const q=frac(s.t*.8+i/3);g.save();fade(1-q);ring(960,1046,40+q*170,'#ffe27a',8);g.restore()}line(960,70,960,lerp(70,930,lui),'#ffe27a99',6)}done();
    tag(560,lerp(150,900,u),vn(round(10935*u))+' m',{size:92,b:'#1b0b3a',c:'#ffe27a',p:1-lao*2});if(lui>.5)tag(1500,960,'sâu nhất đại dương',{p:(lui-.5)*2,size:62,b:'#ff4f5e'})}
  else{camera(960+a,540+b,lerp(1.25,1,outCubic(h/3)));nenRanh({v:18});rays(960,860,{c:'#ffd23a',a:.14,n:18});sanRanh(790,{c:['#8a3c2a','#e08e2c','#ffcf4a']});softShadow(960,935,240,30,.5);
    for(let i=0;i<26;i++){const u=clamp(h/2.6),q=rand(i)*PI,d=(120+520*rand(i+3))*outCubic(u);g.save();fade((1-u)*.9);dot(960+cos(q)*d*1.3,920-sin(q)*d*.42,(34+34*rand(i+6))*(1-u*.4),i%2?'#ffb84a':'#ffe08a');g.restore()}shock(960,910,h,{r:1100,c:'#ffe9a0'});
    glow(960,790,480,XANH,.35);const bp=.5*exp(-h*3.4)*cos(h*13);vun(960,800,1.75,{form:'nua',tam:h<.7?'choang':h<2.4?'khoai':'vui',look:[.4*sin(s.t*1.4),-.6],bep:bp});
    // cắm cờ nhỏ ở đáy
    if(ten>0){at(1370,860,.03*sin(s.t*3),outBack(ten));box(-9,-330,18,340,'#7a4526',6);g.beginPath();g.moveTo(8,-326);g.quadraticCurveTo(110,-370+16*sin(s.t*5),220,-326);g.quadraticCurveTo(330,-290+16*sin(s.t*5+1),430,-322);g.lineTo(430,-190);g.quadraticCurveTo(320,-160+16*sin(s.t*5+1),220,-196);g.quadraticCurveTo(110,-236+16*sin(s.t*5),8,-196);g.closePath();fill('#ff4f5e');text(218,-256,'Mariana',84,{c:'#fff4d8',w:900});done()}
    done();tag(960,160,'10.935 m',{p:1,size:128,b:'#1b0b3a',c:'#ffe27a'})}},
'bun-tho'(s){
  const tho=s.on('bùn vẫn thở',.6,.4),toi=s.on('Bữa tối',1.3,.25),dx=s.on('một đốm xanh',.8,.3),q=nhip(s.t,.42,-.2),ph=1+.15*tho*(q-.35);camera(960,lerp(560,600,dx),lerp(1,1.22,smooth(dx)));bg('#0a0424','#1c0a42','#4a1a4a');glow(960,520,760,'#ffb040',.3+.2*q*tho);rai(26,8,-20,(i,x,y,z)=>dot(x,y,4+7*z,'#ffe08acc'));
  // sườn đất phía sau rồi ngực bùn phồng xẹp
  hills(560,'#4a1f4a',{seed:4,amp:40});const Y=690,g0=(o,c)=>{g.beginPath();g.moveTo(-200,1300);for(let i=0;i<=40;i++){const x=-200+i*58,u=(x-960)/900;g.lineTo(x,Y+o-150*(ph-1)*8*exp(-u*u*2.2)*.9+36*u*u*2+6*sin(i*1.3))}g.lineTo(2200,1300);g.closePath();fill(c)};g0(-26,'#a8522a');g0(0,'#ffc24a');g0(54,'#e8963a');g0(170,'#c46a34');g0(310,'#8a3f3a');
  const nang=-150*(ph-1)*8*.9;for(let i=0;i<30;i++){const x=rand(i)*W,y=Y+90+rand(i+5)*330;oval(x,y+nang*.3,16+20*rand(i),7,i%2?'#ffd98a66':'#7a2f3a66')}
  // hơi thở: bong bóng phì ra từ hai lỗ thông
  if(tho>0)for(const d of[-1,1]){oval(960+d*560,Y+34+nang*.35,56,17,'#5a2424');for(let i=0;i<6;i++){const u=frac(s.t*.42+i/6*.5);g.save();fade((1-u)*tho*1.2);const R=(16+22*u);dot(960+d*(560+30*sin(u*7+i)),Y+10-u*(320+40*i),R,'#ffe9c066');ring(960+d*(560+30*sin(u*7+i)),Y+10-u*(320+40*i),R,'#ffe9c0',4);g.restore()}}
  // vi khuẩn chui từ các hốc lên phía Vụn
  const C=['#7bd84a','#4fc8ff','#ff8fd0','#ffb04d','#c69bff'];for(let i=0;i<13;i++){const a=PI*(.06+.88*i/12),k=outCubic(clamp(toi*1.6-rand(i)*.5)),R=lerp(560+80*(i%2),330+90*(i%2),k),x=960+cos(a)*R*1.45,y=Y+90+nang*.6+sin(a)*R*.68;dot(960+cos(a)*(R+60)*1.45,Y+90+sin(a)*(R+60)*.68,58,'#7a3234aa');glow(x,y,120,C[i%5],.35+.35*k);const nh=k>.8?10*abs(sin(s.t*9+i)):0;bacteria(x,y-nh,.86,{c:C[i%5],rot:.25*sin(s.t*2+i)+(cos(a)>0?-.25:.25),seed:i,mood:0,open:k>.7?.3+.6*abs(sin(s.t*9+i)):.05})}
  const VY=Y-96+nang;glow(960,VY,lerp(330,560,dx),XANH,.4+.35*dx);if(dx>0)rays(960,VY+70,{c:XANH,a:.24*dx,n:14,r:700});vun(960,VY,1.45,{form:'nua',tam:toi>.6?'lo':tho>.3?'chan':'khoai',look:toi>.6?[.9*sin(s.t*2.6),.9]:[.2,.8],core:1+1.1*dx,r:.04*sin(s.t*2.6)});done()},
});

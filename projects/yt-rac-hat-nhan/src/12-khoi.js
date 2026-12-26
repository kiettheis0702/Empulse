// ===== CHƯƠNG 1 (cuối): KHỐI ĐẶC, THỜI GIAN, NHÌN LÊN =====
const canHo=(x,y,s,c='#ff9d6b')=>{at(x,y,0,s);box(-150,-740,300,740,c,8);box(70,-740,80,740,dark(c,.18));box(-164,-760,328,30,dark(c,.3),6);box(-40,-810,80,54,dark(c,.25),4);for(let r=0;r<12;r++){box(-150,-60-r*60+48,300,5,dark(c,.22));for(let k=0;k<4;k++){const on=rand(r*7+k*3)>.4;box(-128+k*68,-48-r*60,42,38,on?'#fff0b0':'#7a3f6a',3);if(k%2===0){box(-134+k*68,-20-r*60,54,14,dark(c,.35),3);if((r+k)%3===0)dot(-118+k*68,-24-r*60,8,'#3fae7a')}}}box(-26,-56,52,56,'#5a2348',4);done()};
// cảnh thời gian: mỗi thời một cách trang trí mặt đất
function thoi(i,x0){const Y=760;at(x0,0);
  if(i===0){box(0,-10,1920,1100,vgrad(0,Y,'#ff9a6a','#ffd99a'));city(Y,{c:'#a54a78',n:9,h:330,seed:3,win:'#ffe9a0'});box(0,Y,1922,400,'#7a3a62')}
  if(i===1){box(0,-10,1920,1100,vgrad(0,Y,'#5fc3d8','#d6f3d0'));for(let k=0;k<11;k++)tree(80+k*180,Y+8,.9+.5*rand(k),{seed:k,c:k%2?'#2fa36b':'#57bf6e'});for(let k=0;k<4;k++){const X=240+k*460;box(X,Y-150-40*(k%2),110,200,'#b98aa0',4);poly([[X,Y-150-40*(k%2)],[X+30,Y-210],[X+70,Y-160],[X+110,Y-190],[X+110,Y-100],[X,Y-100]],'#b98aa0');curve(X,Y-60,X+60,Y-150,X+112,Y-90,'#2fa36b',14)}box(0,Y,1922,400,'#3d8a5c')}
  if(i===2){box(0,-10,1920,1100,vgrad(0,Y,'#ff8a5c','#ffe3a6'));dot(1500,240,90,'#fff3c2');for(let k=0;k<5;k++)poly([[k*430-140,Y+4],[k*430+90,Y-190-60*(k%2)],[k*430+360,Y+4]],k%2?'#e0924f':'#d07f45');box(0,Y,1922,400,'#c2703a')}
  if(i===3){box(0,-10,1920,1100,vgrad(0,Y,'#2a5fa8','#bfeaf5'));peaks(Y+4,'#7fb8dc',{n:6,h:460,seed:5});box(0,Y-120,1922,130,'#e4f7fb');for(let k=0;k<12;k++)poly([[k*170,Y-120],[k*170+70,Y-190-40*(k%3)],[k*170+150,Y-120]],k%2?'#c4e9f3':'#f4fdff');box(0,Y,1922,400,'#a9d9ea')}
  if(i===4){box(0,-10,1920,1100,vgrad(0,Y,'#4a2a88','#f08aa8'));for(let k=0;k<7;k++){const X=120+k*280;path(`M${X} ${Y+6}C${X-20} ${Y-140} ${X+30} ${Y-200} ${X+6} ${Y-300-60*(k%2)}`,'#2a1a5c',22);for(let m=0;m<3;m++)oval(X+6+(m-1)*60,Y-320-60*(k%2)+abs(m-1)*26,74,40,['#3fc9b0','#58e0c0','#2fa99a'][m])}box(0,Y,1922,400,'#3a2470')}
  done()}
KZ.film({
'khoi-lon'(s){const t=s.t,p=s.at('Pressed into'),k=s.at('solid block'),c=s.at('it would only'),b=s.at('twelve-floor');
  if(t<c-.15){ // khuôn ép nhìn từ dưới lên, viên nhiên liệu đổ như mưa
    const e=t<p?0:inCubic((t-p)/(k-p)),hit=t-k,j=shake(16*exp(-max(0,hit)*6)*(hit>0));bg('#3a1452','#a8325c','#ff7a4a');camera(960+j[0],560+j[1],1.02);rays(960,900,{n:16,c:'#ffd772',a:.12});
    for(const d of[-1,1]){box(960+d*760-110,-200,220,1500,d<0?'#5c7391':'#4a5f7e',10);box(960+d*760-110,-200,40,1500,'#9fb4c7');for(let i=0;i<6;i++)dot(960+d*760+40,60+i*190,18,'#2f4460')}
    const top=lerp(180,520,min(1,t/(p+.01)));const h1=lerp(lerp(930,330,clamp(t/p)),470,clamp(e));
    // đống viên trong khuôn
    box(420,900,1080,220,'#2f4460',10);if(hit<0){for(let r=0;r<9;r++)for(let q=0;q<14;q++){const X=470+q*76+(r%2)*22,Y=870-r*66*lerp(1,.62,e);if(Y<h1-10||X>1470)continue;box(X-30,Y-30,62,60,['#3c3158','#2c2340','#4a3d66'][(r+q*2)%3],12);oval(X+1,Y-30,31,10,'#5b4d7c')}
      if(t<p+.3)for(let i=0;i<46;i++){const u=frac(rand(i)+t*(.9+.5*rand(i+3))),X=480+960*rand(i*5+1),Y=lerp(-140,h1+20,u*u);at(X,Y,t*5+i);box(-26,-26,52,52,i%3?'#4a3d66':'#5b4d7c',11);done()}}
    else{box(440,480,1040,420,'#241a38',10);box(440,480,1040,70,'#4a3d66',10);for(let i=0;i<9;i++)glow(520+i*110,900,130,G.la,.35);puff(960,900,hit,{n:16,r:620,c:'#ffd9a8',dur:1.3})}
    const yb=t<p-.3?-520:lerp(-520,480-0,inCubic((t-p+.3)/(k-p+.3)));box(430,yb-900,1060,900,'#7f95b5',14);box(430,yb-120,1060,120,'#5c7391',14);for(let i=0;i<8;i++)poly([[450+i*134,yb-24],[510+i*134,yb-24],[566+i*134,yb-96],[506+i*134,yb-96]],i%2?G.v:G.den);box(840,yb-1400,240,560,'#9fb4c7');
    done();const pp=s.on('four hundred',.45,.05)*(1-s.on('Pressed',.3,.1));if(pp>0)tag(960,190,'450,000 t',{p:pp,size:120,b:G.den,r:-.03});return vignette(.3)}
  // thả xuống cạnh tòa nhà
  const q=t-c+.15,f=inCubic(clamp(q/.5)),lan=q-.5,j=shake(14*exp(-max(0,lan)*6)*(lan>0)),[cx,cy,z]=vao(q,[0,960,560,1.1],[1.1,960,560,1],[4,980,540,.94]);
  bg('#ff8f6b','#ffc27a','#fff0b8');glow(420,300,500,'#fffbe0',.7);dot(420,300,100,'#fffbe0');camera(cx+j[0],cy+j[1],z);clouds(4,{y0:60,y1:250,c:'#ffe6cf',s:.9});for(let i=0;i<15;i++)box(-300+i*180,560-90*rand(i),150,500,i%2?'#e98a72':'#d97a70',4);for(let i=0;i<10;i++)tree(-100+i*230,920,.7+.2*rand(i),{seed:i,c:'#5fae6a'});
  box(-400,905,2800,500,'#7a3a62');box(-400,905,2800,14,'#a8577c');box(-400,1000,2800,16,'#ffd98a55');canHo(1370,912,1);
  const y=lerp(-100,912,f);softShadow(720,914,430*f+60,40,.5);box(350,y-740,740,740,'#241a38',10);box(350,y-740,740,120,'#3c2d5c',10);poly([[1090,y-740],[1090,y],[1150,y-40],[1150,y-780]],'#150d26');poly([[350,y-740],[1090,y-740],[1150,y-780],[410,y-780]],'#5b4a80');for(let i=0;i<60;i++){const X=378+(i%10)*72,Y=y-690+floor(i/10)*116;box(X,Y,58,96,alpha('#5b4a80',.35),12)}eyes(700,y-420,54,{gap:3.2,look:[clamp(q-1.2,-.2,.9),.35],lid:.32,lidc:'#3c2d5c',c:'#f2ffd2'});mouth(716,y-310,90,{smile:.25});
  if(lan>0)puff(720,900,lan,{n:16,r:620,c:'#ffe3c2',dur:1.2,rise:20});for(let i=0;i<4;i++)folk(i,1610+i*78,1000+(i%2)*18,.52,{dir:-1,look:[.6,-.8],open:.3,mood:.6});giao(1240,1000,.52,{dir:-1,look:[.5,-.9],ngua:.6,open:.3});
  const pb=s.on('twelve-floor',.5,.1);if(pb>0){g.setLineDash([26,18]);line(350-0,172,350+1240*outCubic(pb),172,G.den,6);g.setLineDash([])}done();if(pb>0)tag(1700,250,'≈ 37 m',{p:pb,size:64,b:G.den,r:.03});vignette(.15,'#6a2a3a')},
'dong-ho-da'(s){const t=s.t,a=s.at('The wildest'),b=s.at('The rest'),c=s.at('hundred thousand'),e=s.at('natural ore');
  // gói đứng yên một chỗ và già đi; vệt đêm quét ngang, mỗi lượt quét mở ra một thời khác quanh nó
  const u=vao(t,[0,0],[a+.1,0],[a+1.7,1],[b,1.02],[max(b+.8,c-.1),2],[c+.25,2.05],[c+1.15,3],[c+1.4,3.05],[c+2.4,4],[s.d+9,4.02])[0],i=min(4,floor(u)),f=u-i,cu=vao(t,[0,760,650,1.62],[a,790,650,1.5],[a+1.7,960,560,1.02],[c+2.2,960,560,1.0],[e+.6,1010,640,1.24],[s.d+3,1016,646,1.3]);
  camera(cu[0],cu[1],cu[2]);thoi(i,0);
  if(f>.004&&i<4){const X=lerp(-760,2500,f),q=260;clip(()=>{g.moveTo(-50,-50);g.lineTo(X+q,-50);g.lineTo(X-q,1150);g.lineTo(-50,1150);g.closePath()},()=>thoi(i+1,0));
    g.save();g.translate(X,540);g.rotate(.42);box(-420,-1100,840,2200,(()=>{const G2=g.createLinearGradient(-420,0,420,0);G2.addColorStop(0,'rgba(13,20,66,0)');G2.addColorStop(.5,'rgba(13,20,66,.86)');G2.addColorStop(1,'rgba(13,20,66,0)');return G2})());for(let k=0;k<16;k++)dot((rand(k)-.5)*330,(rand(k+4)-.5)*1200,3+3*rand(k+8),'#fff6d0');g.restore()}
  const nong=vao(t,[0,1],[a,1],[b-.4,.42],[c+1.2,.12],[s.d+1,.05])[0],X=600,Y=965,S=1.5,cp=(m)=>mix(mix(mix(mix('#7a3a62','#4f9a4c',clamp(m)),'#d08a4c',clamp(m-1)),'#eefaff',clamp(m-2)),'#4d3590',clamp(m-3)),gia=clamp(u/3.4);
  glow(X,Y-250,560,G.la,nong*.9);goi(X,Y,S,{look:[.7,-.2+.1*sin(t)],lid:lerp(.5,.05,nong),sang:nong,rung:nong>.6?1:0,shut:u>3.7?1:undefined});
  at(X,Y,0,S);
  clip(()=>{g.moveTo(-150,0);g.lineTo(-150,-300);g.lineTo(-86,-338);g.lineTo(216,-338);g.lineTo(214,-38);g.lineTo(150,0);g.closePath()},()=>{
    box(-160,-345,390,350,alpha('#8d7a68',.52*gia));for(let k=0;k<16;k++){const h=clamp(u*1.5-.5-k*.2);if(h>0)blob(-140+340*rand(k+2),-318+300*rand(k*3+1),(15+26*rand(k+5))*h,k%3?'#8a4524':'#6a3224',{seed:k,sp:0})}
    if(u>1.3)for(let k=0;k<5;k++)line(-150+k*90,-300+40*(k%2),-120+k*90,-300+(60+90*rand(k))*clamp(u-1.3),'#6a3224',5)});
  // dây leo mọc rồi khô
  const v1=clamp((u-.35)/.65)*(1-clamp((u-2.3)*2));if(v1>0){const cv=mix('#1f8a4c','#8a6238',clamp((u-1.3)*1.6));g.save();fade(clamp((2.8-u)*3));for(let m=0;m<3;m++){const bx=[-176,-60,232][m];let px=bx,py=6;for(let k=1;k<=11;k++){if(k/11>v1)break;const nx=bx+[34,46,-30][m]*sin(k*.62+m)*(1+.05*k),ny=6-k*[29,16,31][m];line(px,py,nx,ny,cv,8);at(nx,ny,k%2?.7:-2.4,.9);path('M0 0Q16-20 42 0Q16 20 0 0Z',k%3?cv:lite(cv,.22));done();px=nx;py=ny}}g.restore()}
  // rêu trên nắp, rồi tuyết
  for(let k=0;k<11;k++){const h=clamp((u-.45)*1.6-k*.05)*(1-clamp((u-1.7)*2));if(h>0)oval(-128+k*31,-318-8*(k%2),27*h,15*h,k%2?'#57b356':'#3f9a4c')}
  const tu=clamp((u-2.25)*1.6)*(1-clamp((u-3.2)*2));if(tu>0){g.save();g.translate(0,-300);g.scale(1,tu);path('M-166 16Q-168-24-110-52Q40-86 200-58Q236-40 226 8Q206 30 190 4Q168 34 146 16Q120 60 96 18Q60 34 40 14Q8 70-20 18Q-60 40-84 16Q-120 52-134 20Q-150 34-166 16Z','#f6fdff');path('M-150-10Q-40-50 190-34','#cfeaf5',9);g.restore()}
  // đất dâng dần, phủ chân gói
  const dg=vao(u,[0,0],[1,34],[2,138],[3,166],[4,142],[9,142])[0];if(dg>2){const cc=cp(u);path(`M-330 40Q-250 ${10-dg*.5}-150 ${2-dg*.62}Q-30 ${-dg*.5} 40 ${-dg*.62}Q150 ${-dg*1.06} 236 ${-dg*.9}Q340 ${-dg*.5} 440 40Z`,cc);path(`M-330 40Q-220 ${26-dg*.3}-60 ${12-dg*.3}Q160 ${-dg*.7} 236 ${-dg*.9}Q340 ${-dg*.5} 440 40Z`,dark(cc,.1))}
  if(u>3.35)for(let k=0;k<8;k++){const h=outBack(clamp((u-3.35-k*.05)*3)),x=[-120,-70,20,90,150,-190,250,330][k],y=k<5?-330+10*(k%2):-50-30*(k%3),q=.6+.5*rand(k);if(h>0){at(x,y,0,q*h);box(-7,-44,14,48,'#f0dcc8',6);path('M-34-40Q-30-84 0-84Q30-84 34-40Q0-28-34-40Z',k%2?'#ff7fa0':'#59e0c8');dot(-10,-60,5,'#fff');dot(12,-54,4,'#fff');done()}}
  done();
  // quặng tự nhiên để so
  const o=s.on('natural ore',.6,.35,outBack);if(o>0){at(1330,1010+320*(1-o),0,1.25);softShadow(0,4,150,24,.4);rock(0,-90,120,{c:'#8a7a52',seed:4});for(let k=0;k<6;k++)glow(-60+rand(k)*120,-140+rand(k+5)*100,24,G.la,.5);eyes(6,-104,15,{gap:3,look:[-.8,0],shut:1});mouth(4,-66,30,{smile:.6});done()}
  done();
  // đồng hồ đếm năm: đứng yên trên màn hình
  const yr=vao(t,[0,0],[a,0],[a+1.8,300],[b,300])[0],Yn=t<b?yr:exp(lerp(Math.log(300),Math.log(100000),inOut((t-b)/(c+1.4-b))));const So=t<a?'0':(KZ.tr?vn:enNum)(round(Yn<1000?Yn:Yn>99000?100000:round(Yn/100)*100));box(1130,90,650,190,'#1a0f2e',32);box(1147,107,616,156,'#2f1f4a',22);text(1455,190,So,112,{c:Yn>99000?G.la:G.kem,w:900});text(1455,328,'years',54,{c:G.kem,outline:12,oc:'#1a0f2e'});
  vignette(.25)},
'nhin-len'(s){const t=s.t,l=s.at('You look left'),r=s.at('You look right'),u=s.at('And then');
  if(t>l-.12&&t<u-.05){ // quay phắt trái rồi phải, ngang tầm mắt, sau gáy người giao hàng
    const X=t<r-.1?lerp(1500,0,outBack((t-l+.12)/.45)):lerp(0,3000,outBack((t-r+.1)/.5)),qy=t<r-.1?-.5:.5;bg('#3f2a7c','#a53f86','#ff7a5c','#ffc56a');camera(960+X,560,1.04);
    // trái: con phố đóng kín
    at(-700,0);pho(()=>1);done();box(2150,300,2600,520,vgrad(300,820,'#ff9a6a00','#ffd58a'));hills(720,'#c95a86',{seed:9,amp:50,base:1200});
    at(3100,0);box(-900,-200,3000,1100,vgrad(0,820,'#ff8f6b','#ffd99a'));dot(700,560,150,'#fff3c2');glow(700,560,460,'#fff3c2',.6);for(let i=0;i<5;i++)poly([[-900+i*560,830],[-560+i*560,560-70*(i%2)],[-160+i*560,830]],i%2?'#c95a86':'#b14a80');box(-900,800,3000,60,'#7a3a78');for(let i=0;i<11;i++){box(-760+i*240,640,16,190,'#3a2260');line(-760+i*240,690,-520+i*240,690,'#3a2260',7);line(-760+i*240,740,-520+i*240,740,'#3a2260',7)}nhaMay(1250,810,1.0);done();
    box(-1500,850,7000,500,'#3b2260');box(-1500,850,7000,14,'#a75c94');for(let i=0;i<20;i++)box(-1400+i*340,960,180,16,'#ffd98a88',8);done();
    if((t<l+.3)||(t>r-.1&&t<r+.35))speedLines({n:26,c:'#fff3d6',a:.35,sp:4});giao(760,1430,3.0,{sau:1,nghieng:.05,lh:[-84,-20],rh:[84,-20],dau(){},look:[qy,0]});goi(1560,1230,1.9,{look:[qy*1.6,-.1],lid:.12,sang:.4});return vignette(.28)}
  if(t<u+.15){ // ngã tư nhìn từ trên xuống
    const z=vao(t,[0,1.9],[l-.2,1.3],[u-.05,1.6],[u+.2,2.6])[0],qy=t<l-.05?.05*sin(t*2):t<r-.05?lerp(0,-1.25,outBack((t-l+.05)/.45)):lerp(-1.25,1.25,outBack((t-r+.05)/.5));
    bg('#3aa66a');camera(960,560,z,.05);for(let i=0;i<40;i++){const X=-300+2500*rand(i),Y=-300+1700*rand(i+50);if(abs(X-960)<230||abs(Y-560)<200)continue;dot(X+12,Y+18,60+26*rand(i+9),'#227a52');dot(X,Y,58+26*rand(i+9),['#5fc97a','#48b56c','#7ad98a'][i%3]);dot(X-14,Y-16,24,'#a6ec9a')}
    box(-400,400,2800,320,'#5a4270');box(800,-400,320,2000,'#5a4270');for(const yy of[400,712])box(-400,yy,1200,8,'#ffe9b0'),box(1120,yy,1300,8,'#ffe9b0');for(const xx of[800,1112])box(xx,-400,8,800,'#ffe9b0'),box(xx,720,8,900,'#ffe9b0');for(let i=0;i<9;i++){box(-380+i*130,554,74,12,G.kem);box(1180+i*130,554,74,12,G.kem);box(954,-340+i*96,12,56,G.kem);if(i>4)box(954,300+i*96,12,56,G.kem)}
    for(const [X,Y,c] of[[330,150,'#f2736a'],[1560,170,'#3c8fc4'],[380,960,'#8a5fc0'],[1600,980,'#ffb347']]){box(X-140+14,Y-100+20,280,200,'#1f6a48',10);box(X-140,Y-100,280,200,c,10);box(X-140,Y-100,280,100,lite(c,.18),10);line(X-140,Y,X+140,Y,dark(c,.3),8);box(X+50,Y-70,34,34,dark(c,.4),4)}
        // gói nhìn từ trên + người
    const px=1068,py=600;box(px-90+22,py-90+26,180,180,'#2a154055',14);box(px-90,py-90,180,180,G.v,12);box(px-90,py-20,180,40,G.den);for(let i=0;i<5;i++)poly([[px-84+i*36,py+20],[px-68+i*36,py+20],[px-50+i*36,py-20],[px-66+i*36,py-20]],G.kem);glow(px,py,170,G.la,.25+.1*sin(t*3));giaoTren(900,590,1.0,{quay:qy});
    done();return vignette(.25,'#0a3a26')}
  // ngửa mặt nhìn thẳng lên máy quay
  const q=t-u-.15,e=outCubic(q/.5);bg('#3b2260','#5a4270');camera(960,560,lerp(1.5,1,e));for(let i=0;i<30;i++)oval(-100+(i%8)*300+(floor(i/8)%2)*150,80+floor(i/8)*330,150,120,i%2?'#4a2c74':'#452870');
  oval(960,1250,900,420,G.ngoc);oval(1180,1280,640,380,G.ngoc2);path('M640 900Q960 1180 1280 900L1330 1040Q960 1300 590 1040Z',G.kem);
  dot(960,560,470,G.v3);dot(960,540,462,G.v);path('M960 78A462 462 0 0 1 1300 850Q1430 420 960 78',G.v2);dot(960,600,388,G.da);clip(()=>g.arc(960,600,388,0,TAU),()=>{dot(1130,760,420,alpha(dark(G.da,.3),.25));path('M560 480Q700 250 960 300Q1220 250 1360 480V200H560Z',G.toc)});for(const d of[-1,1])oval(960+d*220,760,62,36,'#ff5a4a55');
  for(const d of[-1,1]){const X=960+d*150,Y=590;dot(X,Y,112,'#ffffff');clip(()=>g.arc(X,Y,104,0,TAU),()=>{dot(X,Y-14,86,'#1c1140');box(X-104,Y-104,208,208,'#1c114000');dot(X,Y-14,86,rgrad(X,Y-14,10,86,'#3a2a88','#140a30'));for(let i=0;i<9;i++)dot(X-62+124*rand(i+(d>0?20:0)),Y-74+116*rand(i+7),2.5+2.5*rand(i),'#ffffff');const v=clamp((q-.35)/1.1);if(v>0){const y=lerp(Y+60,Y-70,v),x=X+lerp(-34,30,v);curve(X-44,Y+64,X-20,Y,x,y,'#ffd772',7);tenL(x,y+22,.075,{r:.35,lua:1,cua:0})}});dot(X-40,Y-56,18,'#fff');curve(X-90,Y-140-20*e,X,Y-178-20*e,X+90,Y-140-20*e,G.toc,24)}
  oval(960,712,34,24,dark(G.da,.22));mouth(960,800,120,{smile:.8,open:.35*e,c:'#5a1f2a'});goi(1700,1250,1.9,{look:[-.2,-.95],lid:0,sang:.4});done();vignette(.3)},
});

// ===== CẤP 4: đoán trước. Kiểu máy mười sáu bit: hạt nhỏ, hai mươi màu, nhiều lớp trượt, ánh lửa =====
PAL.lava=['#12061c','#251036','#3f1a52','#642a6b','#8f3f7c','#c2456a','#f0503c','#ff8a2e','#ffc23d','#fff0a8','#ffffff','#2a2f6e','#4a63c8','#7fd0ff','#d8f6ff','#ff3d8b','#ffa3c8','#46c97a','#6b3a2a','#34195a'];
PAL.thap=['#0b1430','#16306b','#1f5aa8','#2f93d6','#6fd0f0','#d8f8ff','#ffffff','#3d2140','#6e3a3a','#a9623f','#e6a45c','#ffe0a0','#ff6a4a','#c22f4a','#13584a','#1f8a5f','#8fe07a','#1a1026','#8a6fd0','#5a3f9c'];
PAL.co=['#0d0a1f','#1f1840','#3a2c6b','#5f4aa0','#9b86d6','#e2d8ff','#ffffff','#3a1a1a','#6e3626','#a85f35','#e09a55','#ffd9a0','#7a3f3f','#a5634a','#d99a86','#19b8a6','#0f6b6a','#ff5a5a','#7fe8ff','#ffd23f'];
const maLua=(x,y,s,t,sd=0)=>{for(let i=0;i<4;i++){const k=frac(t*.35+i/4+rand(sd+i));dot(x+(rand(sd+i*3)-.5)*160*s,y-k*30*s,(6+22*k)*s*(k>.9?0:1),i%2?'#ffc23d':'#ff8a2e')}};
const dungNham=(y,t)=>{box(-900,y,3800,900,'#f0503c');g.beginPath();g.moveTo(-900,y+900);for(let i=0;i<=60;i++)g.lineTo(-900+i*64,y+12*sin(i*.9+t*2)+7*sin(i*1.7-t*1.4));g.lineTo(2940,y+900);g.closePath();fill('#ff8a2e');for(let i=0;i<34;i++){const X=-860+i*110+30*sin(t*.6+i);box(X,y+34+rand(i)*200,60+90*rand(i+4),12,i%3?'#ffc23d':'#f0503c',6)}for(let i=0;i<16;i++)maLua(-800+i*230,y+16,1,t,i)};
const vachHang=(y0,c,sd,up,amp=130)=>{g.beginPath();g.moveTo(-900,up?-900:2000);for(let i=0;i<=38;i++){const h=amp*rand(sd+i)*(i%2?1:.25);g.lineTo(-900+i*100,y0+(up?h:-h))}g.lineTo(2900,up?-900:2000);g.closePath();fill(c)};
// con nhện nhỏ nhìn từ trên hoặc từ sau lưng: đầu ở phía trên
function nhenTren(x,y,s,o={}){const {t=T,rot=0,wk=1,c='#a9623f',d1='#3d2140',l='#e6a45c'}=o;at(x,y,rot,s);for(const d of[-1,1])for(let i=0;i<4;i++){const f=wk?14*sin(t*13+i*2.4+(d>0?1.6:0)):0,b=[-74,-26,26,72][i],ey=b*1.75+f,kx=d*(78+(i%3?0:8)),ky=b*1.1+f*.6-10;g.beginPath();g.moveTo(d*22,-6+i*12);g.lineTo(kx,ky);g.lineTo(d*(118+(i===0||i===3?-22:0)),ey);pen(d1,17);g.beginPath();g.moveTo(d*22,-6+i*12);g.lineTo(kx,ky);pen(c,8)}
  oval(0,62,46,60,d1);oval(0,58,38,50,c);for(let i=0;i<3;i++)oval(0,34+i*24,26-i*5,7,l);oval(0,-14,42,44,d1);oval(0,-16,35,36,c);for(const d of[-1,1]){dot(d*15,-46,13,d1);dot(d*15,-49,8,'#1a1026');dot(d*15-3,-52,3,'#ffffff');dot(d*31,-26,7,'#1a1026')}done()}
function hopMoi(x,y,s,co,o={}){at(x,y,0,s);box(-92,70,184,22,'#3d2140');box(-86,-70,172,150,'#6e3a3a');box(-86,-70,172,20,'#a9623f');box(-66,-46,132,112,'#1a1026');if(co){const b=3*sin((o.t??T)*5);line(0,-46,0,-14+b,'#d8f8ff',5);for(const d of[-1,1])for(let i=0;i<3;i++)curve(0,10+b,d*34,-8+i*18+b,d*46,16+i*20+b,'#c22f4a',8);dot(0,14+b,26,'#c22f4a');dot(0,-8+b,15,'#ff6a4a')}else{curve(-62,-42,-30,-34,-36,-10,'#d8f8ff',4);curve(-62,-20,-44,-22,-46,-42,'#d8f8ff',4)}done()}
KZ.film({
'cap-4'(s){const ti=nac(s.t,18),b=s.at('Until now'),bo=s.on('Until now',.7,.2,inOut),h=s.on('Now it can',.9,.25,inOut),u=s.t-b;
  const x=lerp(1010,1010,bo),q=clamp(u/2.0),dam=q<1?floor(q*2.99):2,f=frac(q*2.99),lao=bo&&h<=0?(f<.35?inCubic(f/.35):1-outCubic((f-.35)/.5)):0,X=x+218*lao,va=lao>.9;
  pixel(384,'lava',()=>{bg('#251036','#3f1a52','#642a6b');const z=lerp(lerp(1.0,1.5,bo),1.62,h),cx=lerp(lerp(960,1130,bo),1010,h),cy=lerp(lerp(560,520,bo),360,h);
    camera(960+(cx-960)*.35,540+(cy-540)*.35,lerp(1,z,.4));for(let i=0;i<8;i++)glow(-100+i*300,980,360,'#c2456a',.5);vachHang(250,'#3f1a52',3,1,260);vachHang(860,'#3f1a52',14,0,240);done();
    camera(960+(cx-960)*.7,540+(cy-540)*.7,lerp(1,z,.7));vachHang(90,'#251036',30,1,240);for(const [a,w] of[[180,120],[1650,150],[2100,120]]){poly([[a,-300],[a+w,-300],[a+w*.62,1100],[a+w*.3,1100]],'#251036');poly([[a+w*.2,-300],[a+w*.45,-300],[a+w*.42,1100],[a+w*.34,1100]],'#642a6b')}
      for(const a of[420,1460]){box(a,-200,46,1300,'#ff8a2e',18);box(a+10,-200,16,1300,'#ffc23d',8);for(let i=0;i<9;i++)box(a+4,((i*170+ti*420)%1500)-240,30,60,'#fff0a8',12)}done();
    camera(cx,cy,z);dungNham(960,ti);
    // mỏm đá, tường đá bên phải
    path('M560 640L700 600L1240 596L1330 640L1290 760L1180 860L1080 1010L960 900L860 860L720 760Z','#251036');path('M560 640L700 600L1240 596L1330 640L1240 668L700 660Z','#8f3f7c');path('M720 700L900 720L960 860L880 830Z','#3f1a52');for(let i=0;i<9;i++)box(620+i*70,622+8*(i%2),34,10,'#c2456a');
    path('M1320 700L1290 400L1340 180L1500 120L1700 900L1330 900Z','#251036');path('M1320 700L1290 400L1340 180L1386 190L1350 420L1376 700Z','#642a6b');if(va)for(let i=0;i<8;i++){const a=-PI+rand(i)*PI-.4;box(1290+cos(a)*90*(1+rand(i+3)),540+sin(a)*110,22,22,i%2?'#ffc23d':'#8f3f7c')}
    if(u>0&&u<2.3)for(let i=0;i<=dam;i++)line(1296+i*8,470+i*36,1326+i*10,500+i*30,'#fff0a8',7);
    vuong(4,X,542,1.12,{t:ti,wk:lao>0&&lao<1,look:[h>0?.2:1,h>0?-1:0],rot:h>0?-.1*h:.1*lao,sq:va?-.3:0,shut:va?1:0});
    if(u>1&&h<.5)for(let i=0;i<3;i++){const a=ti*4+i*TAU/3;box(X+cos(a)*76-8,452+sin(a)*20-8,16,16,'#ffc23d')}
    // đám mây nghĩ
    if(h>0){const p=outBack(h);for(const [a,b2,r] of[[1036,430,13],[1062,398,20]])dot(a,b2,r*p,'#d8f6ff');at(1090,220,0,p*.95);for(const [a,b2,r] of[[-170,10,96],[-70,-50,120],[70,-54,116],[180,0,100],[60,44,100],[-70,48,100]])dot(a,b2,r,'#d8f6ff');for(let i=0;i<3;i++){const k=frac(ti*.55+i/3),yy=-46+i*46;box(-190,yy+22,370,7,'#7fd0ff');const X2=-190+k*380,ro=i<2&&k>.62;vuong(3,X2,yy+(ro?(k-.62)*160:0),.3,{t:ti,wk:1,c:'#7fd0ff'})}done()}
    done();for(let i=0;i<26;i++){const k=frac(rand(i)+ti*(.08+.1*rand(i+2)));box(frac(rand(i+5)+.05*sin(ti+i))*1920,1080-k*1100,10,10,i%2?'#ffc23d':'#ff8a2e')}},{d:16});
  hud(4,{mau:.7,moi:s.t/.8});bangCap(s,4,'GUESS',{hold:1.75,x:520,y:330})},
'muoi-bong'(s){const ti=nac(s.t,20),n9=s.at('Nine of'),re=s.at('The real'),r=s.on('The real',.9,.25,inOut),nv=s.on('and never',.5,.2),x0=330,x1=1700,K=6;
  const rows=[...Array(10).keys()],Y=i=>128+i*94,pit=i=>i===K?9999:820+floor(rand(i*7+2)*7)*105,run=i=>{const v=(n9+.25-.15)/((pit(i)>5000?1240:pit(i)-x0));return s.t};
  const RX=lerp(x0-60,x1-40,clamp((s.t-re-.25)/(s.d-re-.6)));
  pixel(448,'lava',()=>{bg('#12061c');camera(lerp(960,clamp(RX,700,1420),r),lerp(540,Y(K)-30,r),lerp(1.02,2.7,r));box(-600,-400,3200,2000,'#251036');for(let i=0;i<90;i++)box(-300+rand(i)*2500,-100+rand(i+9)*1300,40+60*rand(i+2),16,i%2?'#3f1a52':'#12061c',5);
    rows.forEach(i=>{const y=Y(i),p=pit(i);box(x0-150,y-40,x1-x0+(i===K?260:120),70,'#642a6b',10);box(x0-150,y-40,x1-x0+(i===K?260:120),14,'#3f1a52',6);box(x0-150,y+24,x1-x0+(i===K?260:120),10,'#c2456a');for(let k=0;k<7;k++)box(x0+60+k*190+60*rand(i+k),y-26,20,20,'#8f3f7c',4);
      if(p<5000){box(p,y+18,130,34,'#ff8a2e');box(p+8,y+16+4*sin(ti*5+i),114,12,'#ffc23d',6);glow(p+65,y+10,90,'#ff8a2e',.55)}
      else{for(const a of[560,980,1330]){box(a,y+34,80,20,'#ff8a2e');box(a+8,y+36,64,8,'#ffc23d')}glow(x1+30,y-10,120,'#46c97a',.8);box(x1+8,y-26,50,50,'#46c97a',6);box(x1+8,y-26,50,12,'#d8f6ff',4)}});
    box(-200,60,x0-20,1000,'#3f1a52');box(-200,60,x0-40,1000,'#251036');
    // mười bóng
    rows.forEach(i=>{const y=Y(i),p=pit(i),sp=310+50*rand(i),x=x0-60+max(0,s.t-.05-i*.03)*sp,cu=i===K;if(cu){if(x<x1-20)bong(x,y);else if(r<.6)bong(x1-34,y,0)}else if(x<p+46)bong(x,y);else{const k=(x-p-46)/sp;if(k<.28)bong(p+46+k*60,y+k*200,k*4);for(let j=0;j<6;j++){const q=clamp((k-.15-j*.05)/1.1);if(q>0&&q<1)dot(p+65+(rand(j+i)-.5)*70,y+8-q*60,(12+12*q)*(1-q),j%2?'#d8f6ff':'#8f3f7c')}if(k>.2&&k<1.6)at(p+65,y-14-18*k),line(-11,-11,11,11,'#fff0a8',6),line(11,-11,-11,11,'#fff0a8',6),done()}});
    if(r>0){const y=Y(K),w=s.t<s.d-.6;vuong(4,RX,y-7,.5,{t:ti,wk:w?1:0,look:[1,-.2],dir:1});if(nv>0){at(RX+30,y-44,.1*sin(ti*3),nv*.5);line(0,40,0,-20,'#6b3a2a',9);path('M-70-10Q-60-84 0-84Q60-84 70-10Q46-26 24-10Q0-26-24-10Q-46-26-70-10Z','#7fd0ff');path('M0-84Q20-50 24-10Q0-26-24-10Q-20-50 0-84Z','#d8f6ff');done()}
      const u=max(0,x1-150-RX);}done()},{d:12});hud(4,{mau:.7})},
'thap'(s){const ti=nac(s.t,18),v=s.on('From up there',.55,.25,inOut),c=s.on('Only one',1,.2,inOut);
  pixel(448,'thap',()=>{if(v<.5){const z=lerp(1.35,1,outCubic(s.t/2))*(1+v*1.6);bg('#16306b','#1f5aa8','#2f93d6');for(let i=0;i<7;i++){box(-60+i*310,60,250,360,'#1f5aa8');box(-40+i*310,80,210,320,'#6fd0f0');poly([[-40+i*310,80],[60+i*310,80],[-40+i*310,260]],'#d8f8ff')}
      camera(lerp(960,820,v),lerp(560,300,v),z);box(-300,520,2600,80,'#5a3f9c');box(-300,520,2600,18,'#8a6fd0');box(-300,600,2600,1000,'#3d2140');
      path('M60 640H1860L1980 1000H-60Z','#6fd0f0');path('M100 660H1820L1930 976H-10Z','#2f93d6');for(let i=0;i<26;i++)box(100+rand(i)*1650+20*sin(ti+i),690+rand(i+3)*270,60+80*rand(i+1),9,i%2?'#6fd0f0':'#d8f8ff',4);path('M-60 1000H1980V1060H-60Z','#d8f8ff');
      // tháp, cầu, hai hộp
      oval(820,850,190,40,'#1f5aa8');poly([[740,300],[900,300],[930,850],[710,850]],'#a9623f');poly([[850,300],[900,300],[930,850],[866,850]],'#6e3a3a');for(let i=0;i<8;i++)box(728-i*2,360+i*62,184+i*4,10,'#6e3a3a');box(690,270,260,38,'#e6a45c',8);
      for(const [a,b,co] of[[1240,560,0],[1660,600,1]]){oval(a,820,80,18,'#1f5aa8');box(a-14,b+60,28,250,'#6e3a3a');hopMoi(a,b,1,co,{t:ti})}curve(930,846,1060,880,1240,800,'#e6a45c',22);curve(930,858,1300,950,1660,800,'#e6a45c',22);
      const dr=outBack(clamp((s.t-.2)/.7)),yy=lerp(-80,232,dr);nhenTren(820,yy,.92,{t:ti,wk:0,rot:.05*sin(ti*2)});
      if(s.t<2.6){const hy=lerp(yy-70,-420,inCubic((s.t-1.1)/1.2));path(`M790 ${hy}Q800 ${hy-60} 850 ${hy-60}L1010 ${hy-190}L1500 ${hy-900}H1100L880 ${hy-240}Q780 ${hy-120} 790 ${hy}Z`,'#ffe0a0');path(`M860 ${hy+6}Q870 ${hy-40} 920 ${hy-50}L1060 ${hy-160}L1000 ${hy-190}L850 ${hy-60}Z`,'#e6a45c');path(`M1010 ${hy-210}L1090 ${hy-150}L1600 ${hy-900}H1300Z`,'#ffffff')}done()}
    else{const z=lerp(lerp(1.5,1.05,(v-.5)*2),2.5,c),cx=lerp(960,1392,c),cy=lerp(540,322,c);bg('#1f5aa8','#2f93d6');camera(cx,cy,z);for(let i=0;i<70;i++){const y=60+rand(i)*1000,k=.3+y/900;box(-100+rand(i+4)*2100+24*sin(ti*.8+i),y,(70+90*rand(i+1))*k,10*k,i%3?'#6fd0f0':'#1f5aa8',5)}
      // lối đi nhìn từ trên tháp xuống
      const pa=(w,col,dy=0)=>{g.beginPath();g.moveTo(960,900+dy);g.lineTo(960,700+dy);g.lineTo(1330,690+dy);pen(col,w*1.25);g.beginPath();g.moveTo(800,690+dy);g.bezierCurveTo(560,660+dy,820,520+dy,600,470+dy);g.quadraticCurveTo(500,440+dy,556,360+dy);pen(col,w);g.beginPath();g.moveTo(960,700+dy);g.lineTo(800,690+dy);pen(col,w*1.2);g.beginPath();g.moveTo(1330,690+dy);g.bezierCurveTo(1660,680+dy,1230,540+dy,1480,480+dy);g.quadraticCurveTo(1560,440+dy,1392,370+dy);pen(col,w)};pa(62,'#16306b',26);pa(60,'#6e3a3a',8);pa(54,'#e6a45c');pa(10,'#ffe0a0',-14);
      for(const [a,b,co] of[[556,300,0],[1392,300,1]]){oval(a+20,b+92,110,30,'#16306b');if(co)glow(a,b,220,'#ffe0a0',.75);hopMoi(a,b,1.05,co,{t:ti})}
      // lưng con nhện ngồi trên đỉnh tháp
      if(c<.98){const sy=lerp(0,520,c);path(`M480 ${1000+sy}Q960 ${900+sy} 1440 ${1000+sy}V1500H480Z`,'#a9623f');path(`M480 ${1000+sy}Q960 ${900+sy} 1440 ${1000+sy}V${1030+sy}Q960 ${930+sy} 480 ${1030+sy}Z`,'#ffe0a0');nhenTren(960,930+sy,2.35,{t:ti,wk:0,rot:s.t<s.at('two boxes')?-.3*sin((s.t-s.at('From up there'))*2.4):.18})}done()}},{d:14});
  hud(4,{mau:.65})},
'xuong-thap'(s){const ti=nac(s.t,18),o=s.on('out of sight',1,.6,inOut),pl=s.on('It had to remember',.6,.2),k=lerp(0,1,smooth(s.t/s.d*1.05)),mv=s.t*330;
  pixel(448,'thap',()=>{bg('#16306b','#1f5aa8','#2f93d6');const base=lerp(-520,420,k);                      // càng xuống thấp, vách kính càng che hai cái hộp
    camera(960,540,lerp(1.18,1,k),lerp(-.05,.04,k));for(let i=0;i<9;i++)box(-100+i*260,-200-k*200,200,600,'#1f5aa8');
    for(const [a,co] of[[1330,0],[1690,1]]){const y=lerp(820,300,k);box(a-12,y+80,26,900,'#6e3a3a');hopMoi(a,y,1.1,co,{t:ti})}
    // vách che dâng lên
    const wy=lerp(1500,130,o);box(1130,wy,900,1400,'#5a3f9c');box(1130,wy,900,30,'#8a6fd0');for(let j=0;j<9;j++)for(let i=0;i<6;i++)box(1140+i*150+(j%2)*70,wy+50+j*120,136,104,(i+j)%3?'#3d2140':'#5a3f9c',8);
    const W0=360,WW=560;box(W0-20,-300,WW+40,1800,'#3d2140');box(W0,-300,WW,1800,'#a9623f');box(W0+WW-110,-300,110,1800,'#6e3a3a');for(let i=-1;i<9;i++){const y=((i*190-mv)%1520+1520)%1520-220;box(W0,y,WW,16,'#6e3a3a');box(W0,y+16,WW-110,8,'#e6a45c');for(let j=0;j<3;j++)box(W0+50+j*170+40*(i&1),y+60+30*rand(i+j),70,14,'#6e3a3a',5)}
    path('M-60 1200V900Q100 820 240 900T300 1200Z','#13584a');path('M-60 1200V980Q60 900 200 990T260 1200Z','#1f8a5f');
    const X=630+30*sin(ti*1.7),Y=lerp(230,600,smooth(s.t/2.2));softShadow(X+30,Y+20,190,170,.35);nhenTren(X,Y,1.9,{t:ti,rot:PI+.12*sin(ti*3)});
    if(pl>0){const p=outBack(pl);for(const [a,b,r] of[[800,560,14],[850,510,22]])dot(a,b,r*p,'#d8f8ff');at(1010,360,0,p);for(const [a,b,r] of[[-110,10,110],[0,-50,130],[110,0,110],[0,60,110]])dot(a,b,r,'#d8f8ff');g.setLineDash([24,18]);g.lineDashOffset=-ti*40;g.strokeStyle='#c22f4a';g.lineWidth=12;g.strokeRect(-70,-70,140,130);g.setLineDash([]);dot(0,6,24,'#c22f4a');for(const d of[-1,1])for(let i=0;i<3;i++)line(0,6,d*46,-16+i*20,'#c22f4a',6);done()}
    done();if(s.t>s.d-1.1){const w=smooth((s.t-s.d+1.1)/1);box(0,1080-120*w,1920,300,'#2f93d6');for(let i=0;i<12;i++)box(rand(i)*1900,1090-120*w+rand(i+2)*60,90,10,'#d8f8ff',5)}},{d:14});hud(4,{mau:.6})},
'dung-duong'(s){const ti=nac(s.t,20),tk=s.on('and took',.8,.25,inOut),g15=s.on('Fifteen species',.6,.3,inOut),al=s.at('All fifteen');
  pixel(448,'thap',()=>{if(g15<1){const x=lerp(200,1360,smooth(s.t/(s.at('and took')+.4))),wr=900;bg('#2f93d6','#6fd0f0');camera(lerp(x+140,1500,tk),lerp(600,560,tk),lerp(1.35,1.15,tk));for(let i=0;i<50;i++)box(-300+rand(i)*2800+20*sin(ti+i),120+rand(i+4)*640,90,10,i%2?'#d8f8ff':'#2f93d6',5);
      // hai lối rẽ vào chiều sâu, nhìn sát mặt sàn
      const loi=(X,c1,c2)=>{path(`M${X-150} 760Q${X-60} 560 ${X-150} 430Q${X-200} 340 ${X-60} 250L${X} 250Q${X-90} 350 ${X-30} 430Q${X+90} 560 ${X+150} 760Z`,c2);path(`M${X-130} 760Q${X-40} 560 ${X-130} 430Q${X-180} 350 ${X-60} 262L${X-6} 262Q${X-100} 350 ${X-50} 430Q${X+60} 560 ${X+120} 760Z`,c1)};loi(wr,'#8a6fd0','#5a3f9c');loi(1560,'#ffe0a0','#a9623f');hopMoi(wr-30,190,.7,0);hopMoi(1530,190,.7,0);
      box(-900,752,4000,90,'#e6a45c');box(-900,752,4000,14,'#ffe0a0');box(-900,842,4000,500,'#6e3a3a');for(let i=0;i<30;i++)box(-800+i*150,790,16,16,'#6e3a3a',4);
      // nhện nhìn ngang, chân rất dài, tiền cảnh
      const dl=max(0,1-abs(x-wr+120)/150)*.0,Y=560-90*tk,S=lerp(1.5,.86,tk),XX=lerp(x,1540,tk);softShadow(XX,lerp(766,600,tk),230*S,24,.4);
      if(tk<.4){at(XX,Y,.04*sin(ti*6),S);for(const f of[1,0])for(let i=0;i<4;i++){const a=ti*11+i*1.6+f*PI,bx=60-i*40,fx=170-i*110+34*cos(a),fy=130-max(0,sin(a))*34;g.beginPath();g.moveTo(bx,10);g.lineTo((bx+fx)/2+(i<2?30:-30),-96+f*14);g.lineTo(fx,fy);pen(f?'#1a1026':'#3d2140',f?24:28);if(!f){g.beginPath();g.moveTo(bx,6);g.lineTo((bx+fx)/2+(i<2?30:-30),-100);pen('#a9623f',12)}}
        oval(-86,-14,92,66,'#3d2140',-.12);oval(-90,-20,80,54,'#a9623f',-.12);for(let i=0;i<4;i++)oval(-140+i*32,-34+i*3,9,30,'#e6a45c',.2);oval(56,-22,74,60,'#3d2140');oval(54,-26,64,50,'#a9623f');dot(112,-34,30,'#1a1026');dot(116,-38,22,'#1f5aa8');dot(120,-40,15,'#0b1430');dot(110,-48,7,'#ffffff');dot(76,-60,12,'#1a1026');for(let i=0;i<5;i++)line(20+i*16,-74,14+i*16,-94,'#e6a45c',6);path('M104 6Q140 20 128 60Q100 50 96 16Z','#1f8a5f');done()}
      else nhenTren(1540-10*sin(ti*2),lerp(660,430,clamp((tk-.4)/.6)),lerp(1.25,.8,tk),{t:ti,rot:.2*sin(ti*3)});
      done()}
    if(g15>0){g.save();g.translate(0,H*(1-g15));bg('#16306b');const Q=['#a9623f','#1f8a5f','#c22f4a','#8a6fd0','#e6a45c'];for(let i=0;i<15;i++){const cx=192+(i%5)*384,cy=180+floor(i/5)*360,p=clamp((s.t-s.at('Fifteen species')-.35-i*.045)/1.5);box(cx-184,cy-172,368,344,(i+floor(i/5))%2?'#1f5aa8':'#2f93d6');for(let j=0;j<4;j++)box(cx-160+rand(i+j)*260,cy-150+rand(i*3+j)*290,46,7,'#6fd0f0',3);
        curve(cx,cy+172,cx,cy+60,cx-80,cy-70,'#5a3f9c',52);curve(cx,cy+172,cx,cy+60,cx+80,cy-70,'#e6a45c',52);box(cx-116,cy-126,72,62,'#1a1026',6);box(cx+44,cy-126,72,62,'#1a1026',6);dot(cx+80,cy-94,17,'#ff6a4a');
        const e=smooth(p),a=quad([cx,cy+172],[cx,cy+60],[cx+80,cy-52],e),b=quad([cx,cy+172],[cx,cy+60],[cx+80,cy-52],e+.02);nhenTren(a[0],a[1],.62+.05*(i%3),{t:ti+i,wk:p<1?1:0,rot:p<1?atan2(b[1]-a[1],b[0]-a[0])+PI/2:.35,c:Q[i%5],l:i%2?'#ffe0a0':'#d8f8ff',d1:'#1a1026'});
        const ok=outBack(clamp((s.t-al-i*.035)/.25));if(ok>0){at(cx-104,cy+104,0,ok);dot(0,0,44,'#13584a');dot(0,0,37,'#8fe07a');g.beginPath();g.moveTo(-18,2);g.lineTo(-4,16);g.lineTo(20,-14);pen('#0b1430',11);done()}}g.restore()}},{d:14});if(g15<.3)hud(4,{mau:.6})},
'co-vua'(s){const ti=nac(s.t,18),m=s.on('But a chess',.8,.25,inOut),n=s.on('it has never',.8,.2,inOut),ha=smooth((s.t-s.at('plans ahead')+.2)/.9),de=s.t>s.at('plans ahead')+.7;
  const quan=(x,y,k,s1,den)=>{const a=den?'#1f1840':'#e2d8ff',b=den?'#0d0a1f':'#9b86d6',c=den?'#5f4aa0':'#ffffff';at(x,y,0,s1);oval(0,0,120,26,'#0d0a1f');box(-104,-46,208,44,b,14);box(-104,-50,208,30,a,14);
    if(k==='tot'){path('M-62-50Q-26-120-32-190H32Q26-120 62-50Z',a);path('M10-190H32Q26-120 62-50H24Q14-120 10-190Z',b);box(-52,-204,104,22,a,10);dot(0,-252,62,a);path('M20-312A62 62 0 0 1 20-192Q46-250 20-312Z',b);oval(-24,-276,14,18,c)}
    if(k==='ma'){path('M-80-50Q-90-190-10-250Q-60-250-110-200Q-150-230-130-280Q-70-380-20-400L-10-450L30-410Q130-350 100-190Q90-110 86-50Z',a);path('M40-400Q130-350 100-190Q90-110 86-50H44Q70-220 40-400Z',b);dot(-34,-332,13,c);for(let i=0;i<5;i++)line(60+i*7,-370+i*50,96+i*4,-356+i*50,c,9)}
    if(k==='hau'||k==='vua'){path('M-72-50Q-30-200-44-360H44Q30-200 72-50Z',a);path('M14-360H44Q30-200 72-50H30Q14-200 14-360Z',b);box(-64,-380,128,26,a,12);if(k==='hau'){poly([[-60,-380],[-92,-500],[-46,-440],[-28,-520],[0,-446],[28,-520],[46,-440],[92,-500],[60,-380]],a);for(const [u,v] of[[-92,-506],[-28,-526],[28,-526],[92,-506]])dot(u,v,14,c)}else{path('M-60-380L-74-470Q0-520 74-470L60-380Z',a);box(-12,-590,24,100,c);box(-40,-562,80,24,c)}}done()};
  pixel(448,'co',()=>{bg('#1f1840','#3a2c6b','#5f4aa0');for(let i=0;i<14;i++)glow(rand(i)*1920,80+rand(i+3)*380,50+80*rand(i),i%2?'#e09a55':'#7fe8ff',.4);
    const i0=1-inOut((s.t-.5)/2.6),Z=lerp(lerp(1.12+1.0*i0,1.0,m),1.3,n),cx=lerp(lerp(860-330*i0,1000,m),1130,n),cy=lerp(lerp(560+250*i0,500,m),560,n);camera(cx,cy,Z);
    // bàn cờ nhìn từ tầm mắt con tốt
    const hy=620;box(-600,hy,3200,900,'#a85f35');for(let j=0;j<7;j++){const a=hy+pow(j/7,2)*620,b=hy+pow((j+1)/7,2)*620;for(let i=-9;i<9;i++){const q=(y,v)=>960+(i+v)*(130+(y-hy)*.75);poly([[q(a,0),a],[q(a,1),a],[q(b,1),b],[q(b,0),b]],(i+j)%2?'#ffd9a0':'#6e3626')}}
    box(-600,hy-14,3200,18,'#3a1a1a');
    // máy chơi cờ: màn hình ở phía xa bên phải
    at(1500,330,.02);box(-330,-250,660,470,'#0d0a1f',34);box(-306,-226,612,400,'#1f1840',22);for(let i=0;i<6;i++){const a=clamp(m*2-i*.18);if(a>0){curve(-240,0,-60,-160+i*64,lerp(-240,240,a),lerp(0,-170+i*68,a),i===2?'#ffd23f':'#5f4aa0',i===2?12:7);dot(lerp(-240,240,a),lerp(0,-170+i*68,a),i===2?17:11,i===2?'#ffd23f':'#7fe8ff')}}dot(-240,0,18,'#7fe8ff');if(n>0){box(-306,-226,612,400,'#1f1840',22);for(const d of[-1,1])box(d*110-46,-70,92,26,'#7fe8ff');box(-60,60,120,20,'#7fe8ff')}box(-40,220,80,110,'#0d0a1f');done();
    quan(300,760,'vua',.86,0);quan(560,720,'ma',.7,1);quan(1180,700,'tot',.55,0);
    // tay máy hạ quân hậu
    const qx=lerp(1500,960,ha),qy=lerp(120,880,inOut(ha))-(ha<1?90*sin(PI*ha):0);if(m>0){const ax=qx,ay=qy-640;if(!de||s.t<s.at('plans ahead')+1.5){const up=de?-520*inCubic((s.t-s.at('plans ahead')-.7)/.8):0;g.beginPath();g.moveTo(2300,-500);g.lineTo(ax+300,ay-240+up);g.lineTo(ax,ay+up);g.lineJoin='round';pen('#0d0a1f',86);g.beginPath();g.moveTo(2300,-500);g.lineTo(ax+300,ay-240+up);g.lineTo(ax,ay+up);pen('#9b86d6',60);dot(ax+300,ay-240+up,52,'#19b8a6');dot(ax,ay+up,46,'#19b8a6');for(const d of[-1,1])curve(ax,ay+up,ax+d*110,ay+50+up,ax+d*56,ay+126+up,'#0f6b6a',30)}quan(qx,qy,'hau',1.12,1)}
    if(de){const k=(s.t-s.at('plans ahead')-.7)/.5;if(k<1)for(let i=0;i<10;i++){const a=i/10*TAU;box(960+cos(a)*(140+200*k),886+sin(a)*(30+40*k),22*(1-k),22*(1-k),'#ffd9a0')}}
    // con tốt gần nhất, run
    const run=de?5*sin(ti*50):0;quan(430+run,1130,'tot',1.5,0);for(const d of[-1,1]){dot(404+run+d*30,1130-388,20,'#ffffff');dot(404+run+d*30+9*(de?1:cos(s.t*1.3)),1130-388-(m>0?8:5*sin(s.t*1.3)),11,'#0d0a1f')}
    // người chơi bên kia: chỉ có bàn tay, mồ hôi
    if(n>0){const y=lerp(700,0,n),d=ti*9;at(1480,830+y,-.06);path('M640-60Q300-120 140-70Q20-60-20 20Q-30 90 60 110L640 220Z','#a5634a');path('M640 110Q300 90 60 110Q-10 100-18 60Q200 90 640 40Z','#7a3f3f');for(let i=0;i<4;i++){const f=max(0,sin(d-i*.8))*34;limb(60+i*46,-20+i*6,-70+i*40,96-f+i*8,80,80,1,i%2?'#a5634a':'#d99a86',44)}box(420,-140,400,420,'#0f6b6a');box(420,-140,40,420,'#19b8a6');for(let i=0;i<4;i++){const k=frac(ti*.7+i/4);path('M0-22Q18 4 0 14Q-18 4 0-22Z','#7fe8ff');at(120+i*80,-90+k*190,0,1.1*(k<.9));path('M0-26Q20 4 0 16Q-20 4 0-26Z','#7fe8ff');done()}done()}
    done()},{d:14})},
});
function bong(x,y,rot=0){g.save();fade(.92);vuong(3,x,y-6,.46,{c:'#7fd0ff',wk:rot?0:1,rot,t:T});g.restore()}
KZ.enter({'cap-4':{type:'flash',c:'#ff8a2e',len:.4},'muoi-bong':{type:'zoom',x:1090,y:220,len:.6},'thap':{type:'wipe',dir:'up',len:.5},'xuong-thap':{type:'push',dir:'up',len:.5},'dung-duong':{type:'wipe',dir:'left',len:.45},'co-vua':{type:'iris',x:960,y:540,len:.5}});

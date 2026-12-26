// ===== D. Ba bác sĩ cãi nhau: viên thuốc, cú đấm, gọt vỏ, dọn lên mây =====
KZ.enter({'vien-tao':{type:'iris',x:1100,y:470,len:.6},'cu-dam':{type:'zoom',x:960,y:420,len:.6},'dung-mo':{type:'push',dir:'up',len:.5},'phong-khach':{type:'zoom',x:1200,y:480,len:.6},'khong-chua':{type:'wipe',dir:'up',len:.55}});
// tảo nhỏ: chuỗi hạt xanh có mặt ở hạt đầu. heo = héo
function tao(x,y,s,o={}){const {rot=0,n=4,heo=0,an=0,seed=0}=o;at(x,y,rot,s);const c=mix('#4fc05a','#7a6a3a',heo),d=dark(c,.28);for(let i=n-1;i>=0;i--){const u=-i*46,v=9*sin(T*4+i*.9+seed)*(1-heo);dot(u+4,v+6,33-i*2,d);dot(u,v,32-i*2,c);dot(u-9,v-10,8,lite(c,.5))}const v=9*sin(T*4+seed)*(1-heo);eyes(3,v-7,9.5,{gap:2.5,look:[.7,0],mood:heo?.9:0,seed,shut:heo>.6?1:undefined});mouth(5,v+12,17,{smile:heo?-.5:.7,open:an*(.4+.5*abs(sin(T*10+seed))),c:'#123a1a'});done()}
// viên con nhộng. mo = độ tách hai nửa
function vienNhong(x,y,s,rot,mo=0){at(x,y,rot,s);for(const d of[-1,1]){at(d*mo*190,-mo*60,d*mo*.5);const c=d<0?'#4fc05a':'#fbf3dc';g.beginPath();g.moveTo(0,-110);g.lineTo(d*170,-110);g.arc(d*170,0,110,-PI/2,PI/2,d<0);g.lineTo(0,110);g.closePath();fill(dark(c,.2));g.beginPath();g.moveTo(0,-110);g.lineTo(d*170,-110);g.arc(d*170,-6,104,-PI/2,PI/2,d<0);g.lineTo(0,84);g.closePath();fill(c);box(d<0?-190:20,-78,170,22,'#ffffffaa',11);if(mo>.05)oval(0,0,26,108,dark(c,.4));done()}done()}
function tangDa(x,y,s,rot,o={}){at(x,y,rot,s);const p=Array.from({length:15},(_,i)=>{const a=i/15*TAU,k=300*(.86+.24*rand(i*3.7));return[cos(a)*k,sin(a)*k*.86]});poly(p,'#4a3a52');clip(()=>poly2(p),()=>{dot(-70,-90,300,'#7a6478');dot(-110,-130,220,'#97808f');for(let i=0;i<13;i++){const a=rand(i+2)*TAU,d=250*sqrt(rand(i+30)),r=18+42*rand(i*5);dot(cos(a)*d,sin(a)*d*.85,r,'#5d4a62');ring(cos(a)*d,sin(a)*d*.85,r,'#b09aa8',5,.4,2.4)}});done()}
// quả bóng sống: vỏ trong, bên dưới treo gì thì tùy
function bongTrang(x,y,s,o={}){const {rot=0,face=1,seed=0,gio=1}=o;at(x,y,rot,s);dot(6,9,130,'#a8b8c4');dot(0,0,130,'#f4f8f6');clip(()=>g.arc(0,0,130,0,TAU),()=>{for(let i=-3;i<=3;i++){g.beginPath();g.ellipse(0,0,abs(i)*42+2,130,0,0,TAU);pen('#c9d6da',4)}dot(70,60,120,'#8fa8b433')});shine(0,0,130,.8);if(face){eyes(0,-5,17,{gap:3,look:[.8,.1],seed,bc:'#4a6470'});mouth(0,36,26,{smile:.8,open:.3,c:'#24434c'})}path('M-26 124H26L14 150H-14Z','#7d9492');if(!gio){done();return}line(0,150,18*sin(T*2+seed),420,'#e9f0ee',5);at(18*sin(T*2+seed),420,.05*sin(T*2+seed));box(-46,0,92,60,'#d9a24a',8);box(-46,0,92,14,'#f2c86a',6);box(-34,66,68,72,'#c9d6d2',8);box(10,66,24,72,'#93a8a4',8);line(46,30,86,10,'#7d9492',6);dot(88,8,10,K.do);box(-30,144,60,46,'#5d7472',6);done();done()}
KZ.film({
'vien-tao'(s){const y61=s.on('nineteen sixty one',.5,.1),m=s.on('seeding the clouds',.9,.3,inOut),e=s.on("They'd eat",.8,.3,inOut),h=s.hit('seeding the clouds');
  if(e<1){const zz=seg(s.t,.2,s.at('Carl Sagan')+.4,inOut);camera(lerp(760,960,zz),lerp(470,540,zz),lerp(1.75,1.05,zz)+.04*s.p,lerp(-.16,-.03,zz));bg('#fff3c8','#ffdc84','#f0a83e');glow(1500,160,600,'#ffffff',.7);bienMay(690,{dx:s.t*50,seed:161,r:140,gap:110});
    const v=outBack(clamp((s.t+.45)/.8)),X=1000,Y=lerp(-260,430,v)+16*sin(s.t*2);softShadow(X,900,420,40,.25);if(m>0)glow(X,Y,560,'#7be06a',.5*m);
    if(m>0)for(let i=0;i<30;i++){const q=clamp(max(0,h+.3)*.55-rand(i)*.7),a=rand(i*3)*PI+0;if(q>0)tao(X+cos(a)*q*(300+640*rand(i*7)),Y+40+q*(140+420*rand(i*5))-160*sin(q*PI),.42+.5*rand(i*9),{rot:cos(a)*.6+sin(s.t*2+i)*.3,n:3,seed:i})}
    vienNhong(X,Y,1.55,-.32+.05*sin(s.t*1.6),m);if(m<.4){gang(X+470,Y-250,1.35,2.25,{kieu:'nem',lat:-1})}
    hangMay(1030,'#fff6dc',{r:140,n:8,seed:166,dx:s.t*140});if(y61>0&&m<.3)tag(330,240,'1961',{p:y61*zz*(1-m*3.3),size:104,b:'#2f8a4a'});done()}
  if(e>0){// trong mây, ngang tầm một con tảo
    g.save();g.beginPath();g.arc(1000,560,1400*e,0,TAU);g.clip();bg('#e2f0a8','#b8d86a','#6fb04a');camera(960+40*sin(s.t*.5),540,1.05);for(let i=0;i<9;i++)blob(i*250-40,200+500*rand(i*3),190+90*rand(i),i%2?'#d2e88a55':'#8cc45a55',{seed:i,sp:.2});bubbles(20,{c:'#ffffff',r:26,sp:.12,a:.8});
    const E=max(0,s.hit("They'd eat"));for(let j=0;j<4;j++){const X=[620,1290,360,1560][j]+30*sin(s.t*.9+j*2),Y=[470,680,850,250][j]+24*sin(s.t*1.2+j),z=[2.6,1.9,1.25,1.1][j];for(let i=0;i<3;i++){const q=frac(E*.55+i/3+j*.13),sx=X+lerp(620,50,q)*z*.7,sy=Y+sin(q*5+i)*40*(1-q);if(q<.93)co2(sx,sy,(20+4*i)*z*.75*(1-.45*max(0,q-.6)/.4),s.t+i,{look:[-.8,0]})}
      tao(X,Y,z,{an:1,seed:j,rot:.12*sin(s.t*1.3+j)});for(let i=0;i<4;i++){const q=frac(E*.7+i/4+j*.2);g.save();fade(sin(q*PI));const bx=X-150*z-40*q+20*sin(q*8+i),by=Y-60*z-340*q;dot(bx,by,26,'#ffffff88');dot(bx-16,by,17,'#3aa8e8');dot(bx+14,by,17,'#5fc0f4');dot(bx-21,by-6,5,'#fff');g.restore()}}
    done();g.restore()}vignette(.24,'#1a3a14')},
'tao-chay'(s){const x=s.on('crossed it out',.6,.1,inOut),d=s.on('The air is far',.6,.2,inOut),c=s.on('would pile up',2.2,.4),b=s.hit('burn');
  if(d<1){// tờ giấy vẽ viên thuốc, bút đỏ gạch hai nét
    bg('#0f3a3a','#155050','#0a2a2e');camera(960,540,1.06+.08*s.p,-.06+.02*s.p);for(let i=0;i<14;i++)box(-300,i*100-100,2600,2,'#ffffff0d');box(330,60,1300,980,'#0005',10);box(300,30,1300,980,'#fbf3dc',10);for(let i=0;i<9;i++)line(350,130+i*100,1550,130+i*100,'#e2d8b8',3);
    vienNhong(700,430,1.05,-.3,.0);arrow(960,430,1100,430,'#8a7a5a',14);tao(1330,410,2,{n:3});tao(1290,580,1.3,{n:3,seed:2});for(let i=0;i<3;i++)co2(620+i*160,790,38,.2*i,{mat:0});arrow(1080,790,1190,790,'#8a7a5a',12);dot(1300,790,44,'#3aa8e8');dot(1370,790,44,'#5fc0f4');
    const a=clamp(x*2),e=clamp(x*2-1);line(450,190,lerp(450,1480,a),lerp(190,900,a),K.do,34);if(e>0)line(1480,190,lerp(1480,450,e),lerp(190,900,e),K.do,34);const px=x<.5?lerp(450,1480,a):lerp(1480,450,e),py=x<.5?lerp(190,900,a):lerp(190,900,e);at(px,py,.62);path('M0 0L-22-60H22Z','#7a1420');box(-22,-420,44,364,K.do,8);box(-22,-420,14,364,'#ff8a80',6);box(-22,-440,44,40,'#c9d6d2',8);done();done()}
  if(d>0){g.save();g.beginPath();g.rect(0,H*(1-d),W,H*d);g.clip();const nong=clamp((b+.3)/.6),P0=pha(DAT.ngay,DAT.dem,.35*(1-nong)+.5*nong);camera(960,540-20*s.p,1.04);matDat(P0,{y:560,seed:171,sang:.3});
    // than chất đống
    const cao=150*c*(1-.9*clamp(b/1.6));for(let j=0;j<3;j++){g.beginPath();g.moveTo(-200,1300);for(let q=-200;q<=2200;q+=50)g.lineTo(q,[1010,930,840][2-j]+j*0-cao*(1+.35*sin(q*.004+j*2)+.12*sin(q*.017+j))*[1,.8,.55][2-j]+90);g.lineTo(2200,1300);g.closePath();fill(['#3a2c36','#2a1f2a','#1a131c'][j])}
    if(b<.4)for(let i=0;i<60;i++){const q=frac(rand(i)+s.t*(.12+.12*rand(i*3)));at(rand(i*7)*2000+40*sin(q*7+i),q*1150-60,q*6+i,.6+rand(i*5));poly([[-16,-6],[4,-14],[16,3],[-3,13]],'#1a131c');done()}
    for(let i=0;i<5;i++){const q=clamp((s.t-s.at('The air is far')-i*.35)/2.2);if(q>0&&b<.5)tao(260+i*350,lerp(-90,900-cao*.8,q*q),1.05,{heo:clamp(q*1.4),rot:q*(i%2?2.7:-2.7),seed:i})}
    // cháy ngược từ trái sang phải
    if(b>-.25){const fx=lerp(-200,2400,clamp((b+.25)/1.7));for(let i=0;i<20;i++){const X=i*105,t0=(fx-X)/900;if(t0>0&&t0<.95){at(X,985-cao*.7,0,1);flame(0,0,(2.3+rand(i))*sin(clamp(t0/.95)*PI),{seed:i});done()}if(t0>.25){const q=t0-.25;co2(X+150*(rand(i*7)-.5)+60*sin(q*3+i),930-q*(300+330*rand(i*5)),24+20*rand(i*3),q*2+i,{mat:i%2,look:[0,-.6]})}}glow(fx,860,520,'#ff9a2a',.8)}
    daGan(P0,{seed:3,y:1100});done();g.restore()}vignette(.28,'#1a0a14')},
'cu-dam'(s){const hAt=s.at('knocks away'),k=clamp((s.t+.4)/(hAt+.4)),h=s.t-hAt,m=s.on("That isn't medicine",.6,.2,inOut);
  if(h<.12){const z=k**3;troiVu({seed:181,dx:-s.t*30});const R=lerp(150,900,z);kim(lerp(1180,980,k),lerp(330,560,z),R,{look:[-.4,-.2],mat:k>.35?'to':'met',open:k>.6?.8:undefined,ho:.4});
    speedLines({n:20,c:'#ffd9a0',a:.25*k,ang:.4,sp:1.6});const [sx,sy]=shake(10*k);tangDa(lerp(420,900,z)+sx,lerp(840,640,z)+sy,lerp(2.1,.75,z),s.t*.5);
    // đuôi lửa khi chạm khí quyển
    if(z>.35)glow(lerp(420,900,z),lerp(840,640,z),500*z,'#ff7a2a',z)}
  else if(m<1){const [sx,sy]=shake(h<1?34*(1-h):0);troiVu({seed:181});camera(960+sx,540+sy,lerp(1.14,1,outCubic(h/1.2)));const X=860,Y=640,R=450;kim(X,Y,R,{look:[.6,-.8],mat:'lo',ho:.6});const ix=X+R*.66,iy=Y-R*.74;burst(ix,iy,h-.12,{n:34,r:620,c:['#fff7c2','#ffc93d','#ff6a3d'],size:30,dur:1.3});shock(ix,iy,h-.12,{r:900,c:'#fff3c0',w:60});glow(ix,iy,260*max(0,1-h*.25),'#ff7a2a',.9);
    // khí văng lên: gần hết rơi lại, chỉ một nhúm đi luôn
    for(let i=0;i<26;i++){const a=-.86+(rand(i)-.5)*1.5,q=clamp((h-.1)/2.6),d=sin(q*PI)*(120+230*rand(i*3));g.save();fade(q<1?1:0);dot(ix+cos(a)*d,iy+sin(a)*d,(30+34*rand(i*5))*(1-.4*q),i%3?'#ffdc78':'#fff0b4');g.restore()}for(let i=0;i<3;i++){const q=(h-.1);dot(ix+cos(-.9+i*.12)*q*300,iy+sin(-.9+i*.12)*q*300,20-3*i,'#fff0b4')}
    tag(1560,250,'< 0.1%',{p:clamp((h-.9)*2.5)*(1-m),size:110,b:K.doD});done()}
  if(m>0){g.save();g.beginPath();g.rect(0,0,W*m,H);g.clip();bg('#5a1f2e','#a83a34','#e8874a');rays(960,620,{n:20,c:'#ffd9a0',a:.13});const w=.03*sin(s.t*3);camera(960,540,1.02,w);kim(960,780,620,{ho:1,look:[.5*sin(s.t*4),.5*cos(s.t*4)],mat:'lo',quang:.4});
    at(1240,400,.55);for(const a of[0,PI/2]){at(0,0,a);box(-150,-42,300,84,'#e8b48a',42);box(-150,-42,300,30,'#f6cfae',30);for(let i=0;i<4;i++)dot(-112+i*22,0,5,'#c98a62');for(let i=0;i<4;i++)dot(46+i*22,0,5,'#c98a62');done()}box(-46,-42,92,84,'#fbe3cc',10);done();
    for(let i=0;i<5;i++){const a=s.t*1.8+i/5*TAU;spark(960+cos(a)*560,250+sin(a)*110,sin(a)>0?44:26,i%2?'#fff3a6':'#ffffff',a)}puff(1330,330,max(0,s.hit("That's a beating")),{n:8,r:150,c:'#ffd9a0'});done();g.restore()}vignette(.3,'#1a0a14')},
'cay-vo'(s){const p=s.on("you'd have to peel",.7,.2,inOut),k=s.on('peel the whole',2.8,.1,inOut),c=s.hit('crush it');
  if(p<1){// phân tử và viên đá ôm nhau, hóa thành khối đá trắng
    bg('#5a2a34','#8f4438','#c9743c');camera(960,540+90*s.on('Good chemistry',1.2,.3,inOut),1.05+.05*s.p+.55*s.on('Good chemistry',1.2,.3,inOut));for(let i=0;i<6;i++)blob(i*400-50,140+160*(i%2),200,'#ffffff08',{seed:i});g.save();g.translate(0,470);phienDa(330,pha(DAT.ngay,DAT.tim,.4),{seed:191,rows:3,far:80});g.restore();
    const g1=s.on('lock the gas',.9,.4,inOut),X=960;for(let j=0;j<3;j++){const q=clamp(g1*1.5-j*.25),x0=[X,X-560,X+560][j],y0=[600,720,720][j],z=[1.5,.9,.9][j];if(q<.85){const e=inOut(q/.85);co2(x0+lerp(-420*z,-30,e),y0-lerp(240,30,e)*z,62*z,lerp(-.6,0,e)+.1*sin(s.t*3),{look:[.8,.5]});at(x0+lerp(260,40,e)*z,y0+20,.06*sin(s.t*2),z);poly([[-150,90],[-170,-10],[-90,-110],[60,-126],[160,-30],[150,90]],'#5d6a74');poly([[-150,90],[-170,-10],[-90,-110],[20,-90],[-20,90]],'#8494a0');eyes(-20,-20,22,{gap:2.8,look:[-.8,-.3],seed:j});mouth(-20,34,40,{smile:.9,open:.3});done()}
      else{const e=outBack((q-.85)/.15);at(x0,y0,0,z*e);box(-140,-130,280,230,'#a8b8b4',18);box(-140,-130,220,230,'#eef4ee',18);for(let i=0;i<3;i++)co2(-70+i*56-(i===1?0:6),-60+i*56,17,.6,{mat:0});done();burst(x0,y0,(g1*1.5-j*.25-1)*1.2,{n:14,r:320*z,c:['#ffffff','#ffe08a']})}}
    done();tag(1610,130,'CO₂ → stone',{p:s.on('Good chemistry',.4,.1)*clamp(1-20*p),size:76,b:'#2f6a78'})}
  if(p>0){g.save();fade(p);khungDay();troiVu({seed:195});const X=820,Y=560,R=400,[sx,sy]=shake(c>0&&c<.6?16:0);camera(960+sx,540+sy,1.02);
    kim(X,Y,R,{look:[.9,-.5],mat:k>.15?'lo':'met',ho:.7,ph:s.t*.05});
    // phần đã gọt lộ ruột đỏ, dải vỏ xoắn rơi xuống
    const cut=lerp(-R,-R*.34,k);clip(()=>g.arc(X,Y,R+2,0,TAU),()=>{g.beginPath();g.moveTo(X-R-20,Y-R-20);g.lineTo(X+R+20,Y-R-20);g.lineTo(X+R+20,Y+cut-20);g.quadraticCurveTo(X,Y+cut+90,X-R-20,Y+cut-20);g.closePath();fill('#c2401f');g.save();g.clip();dot(X-60,Y-60,R*.93,'#e8652a');dot(X-110,Y-130,R*.6,'#ff9040');for(let i=0;i<9;i++)curve(X-R,Y-R+i*60,X,Y-R+i*60+100,X+R,Y-R+i*60,'#a8301f',5);g.restore()});
    const ex=X+sqrt(max(0,R*R-cut*cut)),ey=Y+cut,L=k*22;const pts=[];for(let i=0;i<=L*4;i++){const u=i/4;pts.push([ex+40+u*9+ (70+u*6)*cos(u*1.1-PI/2),ey-20+u*36+ (26+u*2)*sin(u*1.1)])}
    if(pts.length>2){const ve=(c1,w,dy)=>{g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a,b+dy):g.moveTo(a,b+dy));pen(c1,w)};ve('#8a3a1c',88,12);ve('#f5b93a',78,0);ve('#ffdc78',26,-14)}
    // dao gọt do găng cầm
    at(ex+30,ey-30,.5);path('M-150-16Q-30-46 110-20L120 14Q-20 20-150-16Z',K.thep);path('M-150-16Q-20 6 120 14L118 2Q-20-10-150-16Z','#ffffff');box(110,-34,150,56,'#7a4a26',22);done();gang(ex+260,ey+60,1.1,-.9,{kieu:'cam'});
    tag(1500,900,'> 1 km deep',{p:s.on('over a kilometer',.5,.1)*(c>.1?1-clamp((c-.1)*4):1),size:84,b:K.doD});
    if(c>0){for(let i=0;i<46;i++){const q=clamp(c*1.4-rand(i)*.5);if(q<=0)continue;at(1000+920*rand(i*3),lerp(-80,1040-240*rand(i*7)*sin((rand(i*3))*PI),q*q),q*5+i,.7+rand(i*5)*1.2);poly([[-50,30],[-44,-20],[10,-44],[52,-6],[36,36]],i%3?'#c98a4a':'#7a4a34');poly([[-44,-20],[10,-44],[20,-20],[-20,-4]],'#ffdc78');done()}}
    khoang(1,300,lerp(300,430,clamp(c*1.5)),1.15,{rot:.18*clamp(c),look:c>0?[.6,.9]:[.9,.1],mood:c>0?.9:0,open:c>0?.5:.1,lua:c>0?.3:1,lh:c>0?[-100,120]:undefined,rh:c>0?[100,120]:[160,-70]});done();g.restore()}vignette(.28,'#1a0a14')},
'dung-mo'(s){const D=3400,k=s.on('Go up',3.4,.1,inOut),cy=540-D*k,n=s.on('The pressure is close',.6,.1);camera(960,cy,1.0);
  g.fillStyle=vgrad(540-D-540,1080,'#4fb8c4','#a8e0dc','#fff3cf','#ffd76a','#f0913a','#c2401f','#6a1a24');g.fillRect(-W,-D-1200,3*W,D+3200);
  glow(1450,-D+170,520,'#ffffff',.9);dot(1450,-D+170,92,'#fffbe0');
  // tầng mây vàng kem ngay dưới đích, rồi mù cam, rồi đất đỏ
  for(let j=0;j<7;j++){const y=-D+800+j*130;hangMay(y,mix('#fffbe8','#f0a83e',j/6),{r:130+j*6,n:10,seed:201+j,dx:s.t*(30+20*j)*(j%2?1:-1),base:y+200})}for(let j=0;j<12;j++){g.save();fade(.22);box(((j*530+s.t*80)%2700)-600,-1700+j*150,800,46,'#ffd9a0',23);g.restore()}
  hills(812,'#7a2a24',{amp:16,seed:3});nuiKhien(420,830,900,200,'#5d1f22',{sang:.6});phienDa(824,DAT.dem,{seed:205,rows:4});
  // thước độ cao bên phải
  for(let i=0;i<=52;i++){const y=820-i*(D+200)/52;line(i%10?1800:1760,y,1840,y,'#ffffffcc',i%10?4:9)}line(1840,820,1840,-D+400,'#ffffffcc',6);
  const X=860+30*sin(s.t*.9),Y=cy+lerp(120,-20,k);for(let i=0;i<5;i++){const q=frac(s.t*1.5+i/5);g.save();fade(.5*(1-q)*sin(k*PI));line(X-200+i*100,Y+220+q*240,X-200+i*100,Y+330+q*240,'#fff6d8',12);g.restore()}
  khoang(2,X,Y,1.75,{look:k<.1?[.2,.8]:k<.95?[.2,-.9]:[.6,.1],mood:k<.1?.6:0,open:k>.9?.5:.15,lua:1+1.5*sin(k*PI),rh:k>.95?[150,-110+14*sin(s.t*7)]:[150,-60],lh:[-160,40]});
  if(k>.6){const q=outBack(clamp((k-.6)/.35));for(const[u,v,z]of[[330,-60,.9],[1500,200,.7]])cloud(u,-D+540+v,z*q,'#ffffff')}
  const ng=s.on('people could',.9,.2,outBack);if(ng>0){const X2=lerp(2300,1420,ng),Y2=-D+640+10*sin(s.t*1.6);cloud(X2,Y2+70,1.7,'#ffffff');line(X2+150,Y2+20,X2+150,Y2-330,'#5a3418',12);path(`M${X2-60} ${Y2-300}Q${X2-20} ${Y2-440} ${X2+150} ${Y2-440}Q${X2+320} ${Y2-440} ${X2+360} ${Y2-300}Z`,'#e85a6a');path(`M${X2+80} ${Y2-300}Q${X2+90} ${Y2-430} ${X2+150} ${Y2-440}Q${X2+210} ${Y2-430} ${X2+220} ${Y2-300}Z`,'#fff6e0');at(X2-20,Y2-6,-.16);box(-150,-20,250,22,'#2f8a9a',8);folk(0,-40,40,1.25,{pose:'sit',look:[.3,-.4],rh:[70,-90],c:{top:'#ffb52e'},smile:1});done()}
  if(n>0)tag(420,-D+880,'50 km',{p:n,size:104,b:K.xanhD});done();vignette(.24,lerp(0,1,k)>.5?'#0a3a44':'#2a0814')},
'bong-bay'(s){const w=s.on('a third of the way',2.0,.3,inOut),p=s.on('for almost two days',.6,.1,inOut),sg=clamp(s.t/(s.at('for almost two days')+.1));
  if(p<1){bg(mix('#1c1a44','#7ac4cc',sg),mix('#5a3a6a','#ffe9b8',sg),mix('#d9885a','#ffcf6a',sg));if(sg<.7){g.save();fade(1-sg*1.4);stars({seed:211});g.restore()}camera(960+40*sin(s.t*.4),540,1.04);const v=s.t*170;
    for(let j=0;j<3;j++)hangMay(690+j*130,mix(['#8a5a78','#6a3f66','#4a2a52'][j],['#fff3cf','#ffdc84','#f0b04a'][j],sg),{r:120+j*20,n:11,seed:213+j,dx:v*(1+j*.8)});
    bongTrang(700+60*sin(s.t*.8),330+26*sin(s.t*1.3),1.12,{rot:.08*sin(s.t*1.1)});bongTrang(1420+50*sin(s.t*.7+1),300+22*sin(s.t*1.1+2),.72,{rot:.08*sin(s.t+2),seed:3});
    for(let i=0;i<9;i++){const q=frac(s.t*.5+rand(i));g.save();fade(.6*sin(q*PI));const x=lerp(-300,2200,q),y=160+90*i;curve(x,y,x+90,y-24,x+200,y,'#ffffff',7);g.restore()}
    hangMay(1040,mix('#33203f','#fff8e2',sg),{r:150,n:8,seed:219,dx:v*3});done()}
  if(p>0){g.save();fade(p);khungDay();troiVu({seed:221});const X=960,Y=560,R=390;camera(960,540,1.02+.03*s.p);kim(X,Y,R,{face:0,ph:s.t*.05});// nhìn từ trên cực: cung một phần ba vòng
    ring(X,Y,R+70,'#ffffff44',10);const a0=-2.6,a1=a0+TAU/3*w;ring(X,Y,R+70,'#8fe6f0',22,a0,a1);for(const d of[0,-.17]){const a=max(a0,a1+d);at(X+cos(a)*(R+70),Y+sin(a)*(R+70),a+PI/2,.42);bongTrang(0,-20,1.25,{gio:0});done()}dot(X+cos(a0)*(R+70),Y+sin(a0)*(R+70),20,'#f7fbf6');
    kim(X,Y,R*.0+1,{face:0,quang:0});at(X,Y,0,R/115);eyes(0,-8,14,{gap:3.4,look:[cos(a1)*.9,sin(a1)*.9],mood:.2,bc:'#7a3a14',seed:.3});mouth(0,26,22,{smile:.4,c:'#5a1a24'});done();tag(1600,850,'1/3',{p:clamp(w*3-2),size:150,b:K.xanhD});done();g.restore()}vignette(.26,'#1a1030')},
'phong-khach'(s){const n=s.on("You wouldn't hang",.7,.15,inOut),l=s.on("You'd live inside",1.0,.3,inOut);
  if(l<1){const zz=s.on('ordinary breathing',1.6,.2,inOut);camera(lerp(1240,960,zz),lerp(730,540,zz),lerp(2.1,1.04,zz));bg('#8fd4d4','#fff0c4','#ffc860');bienMay(720,{dx:s.t*60,seed:231,r:140,gap:110,c:['#fffbe8','#ffeab4','#ffd374','#f2b04a','#d98a34']});
    // bong bóng không khí xanh nổi như phao
    for(let i=0;i<7;i++){const q=frac(s.t*.2+i/7),x=240+i*250+30*sin(s.t+i),y=lerp(1120,240,q);g.save();fade(sin(q*PI)*.95);dot(x,y,60+26*rand(i),'#5fb8e844');ring(x,y,60+26*rand(i),'#ffffff',7);shine(x,y,60,.9);eyes(x,y,11,{gap:2.6,look:[0,-.8],seed:i});mouth(x,y+22,18,{smile:.8});g.restore()}
    const u=n,X=960,Y=430+14*sin(s.t*1.4);const R=lerp(230,400,u);glow(X,Y,R*1.5,'#ffffff',.5);dot(X,Y,R,'#7ac8ec66');ring(X,Y,R,'#ffffff',12);shine(X,Y,R,.8);line(X-60,Y+R-4,X-60,Y+R+140,'#7d9492',7);line(X+60,Y+R-4,X+60,Y+R+140,'#7d9492',7);
    // người treo bên dưới, rồi được đưa vào trong
    const py=lerp(Y+R+300,Y+R*.62,u);folk(2,X,py,lerp(1.0,1.35,u),{pose:'stand',lh:[-60,lerp(-190,-40,u)],rh:[60,lerp(-190,-60+20*sin(s.t*8),u)],mood:u<.5?.7:0,open:.4});hangMay(1010,'#fffaf0',{r:150,n:8,seed:239,dx:s.t*160});done()}
  if(l>0){// phòng khách trong quả bóng: cây, xích đu, ghế, cửa sổ là trời
    g.save();g.beginPath();g.arc(960,560,1300*l,0,TAU);g.clip();camera(960,540,1.12-.09*s.on("live inside",3,0));bg('#7ccbd0','#ffe9b0','#ffc45a');bienMay(640,{dx:s.t*40,seed:241,r:120,gap:100,c:['#fffbe8','#ffeab4','#ffd374','#f2b04a','#d98a34']});
    for(let i=-6;i<=6;i++)curve(960+i*40,-170,960+i*250,300,960+i*210,900,'#ffffffaa',i%3?6:14);for(let j=0;j<3;j++)curve(-100,300+j*210,960,190+j*230,2020,300+j*210,'#ffffff88',6);
    box(-300,850,2520,500,'#c98a56');for(let i=0;i<16;i++)poly([[960+(i-8)*130,850],[960+(i-8)*130+5,850],[960+(i-8)*260+12,1300],[960+(i-8)*260,1300]],'#a86c3e');oval(940,980,560,74,'#e85a6a');oval(940,980,470,56,'#ffd9c0');
    tree(330,900,1.7,{c:'#3aa86a',seed:3});box(240,870,180,90,'#2f7a8a',14);// ghế dài và hai người
    box(1230,730,460,150,'#2f8a9a',40);box(1200,800,520,130,'#3aa8b4',36);box(1230,920,30,50,'#5a3418');box(1660,920,30,50,'#5a3418');folk(1,1380,900,1.35,{pose:'sit',dir:-1,look:[.5,-.3],rh:[70,-60],open:.3});folk(3,1580,900,1.2,{pose:'sit',dir:-1,look:[.6,0],lh:[-20,-40]});
    // xích đu treo từ nóc
    const w=.42*sin(s.t*2.1);at(840,-40,w);line(-60,0,-60,700,'#fff6e0',9);line(60,0,60,700,'#fff6e0',9);box(-86,694,172,24,'#7a4a26',8);folk(4,0,702,1.1,{pose:'sit',lh:[-56,-120],rh:[56,-120],open:.8,smile:1});done();
    line(1130,-100,1130,190,'#7d9492',7);path('M1050 260Q1050 186 1130 186Q1210 186 1210 260Z','#ffb52e');glow(1130,280,240,'#fff3a6',.5);
    leafy(60,1090,1.1,.3,{a:'#1a5a4a',b:'#2f8a5a'});done();g.restore()}vignette(.2,'#3a2a10')},
'ban-cong'(s){const v=s.on('No pressure suit',.7,.2,inOut),r=s.hit('hold on');
  if(v<1){// ngang tầm mắt: bước ra ban công
    const zz=s.on('in an oxygen mask',.7,.1,inOut)*(1-s.on('acid proof',.8,-.35,inOut));camera(lerp(960,830,zz),lerp(540,520,zz),lerp(1.06,2.0,zz));bg('#6fc4cc','#ffeab8','#ffc45a');glow(420,220,460,'#ffffff',.8);bienMay(650,{dx:s.t*70,seed:251,r:140,gap:110,c:['#fffbe8','#ffeab4','#ffd374','#f2b04a','#d98a34']});
    dot(1980,420,900,'#eef4ee');dot(1990,430,860,'#c9d6d2');ring(1980,420,880,'#93a8a4',14);box(1250,210,330,660,'#7d9492',160);box(1275,235,280,640,'#ffd98a',140);glow(1415,560,360,'#fff3c0',.6);
    box(180,858,1500,46,'#93a8a4',8);box(180,890,1500,20,'#5d7472');const x=lerp(1390,820,seg(s.t,-.2,2.6,inOut)),di=s.t<2.5;
    folk(1,x,858,2.1,{dir:-1,pose:di?'walk':'stand',sp:1.2,look:[.6,-.1],c:{top:'#ffcf3a',leg:'#e0a020'},rh:di?undefined:[74,-96],lh:di?undefined:[40,-74],hat:()=>{// mũ trùm áo chống axit và mặt nạ khí thở
      g.beginPath();g.ellipse(-4,-172,78,74,0,.9,TAU-.9+.2);pen('#ffcf3a',26);path('M-8-150Q22-172 56-148Q62-118 34-106Q2-106-8-150Z','#e9f4f4');path('M8-128Q30-140 52-128Q46-112 28-112Q12-112 8-128Z','#17a8c4');curve(4,-116,-50,-96,-52,-50,'#5d7472',10);box(-74,-80,34,70,'#e85a4a',14)}});
    for(let i=0;i<7;i++)line(250+i*150,690,250+i*150,862,'#eef4ee',12);line(200,690,1240,690,'#f7fbf6',22);for(let i=0;i<5;i++){const q=frac(s.t*.4+i/5);giotMoHoi(250+i*320,lerp(-60,840,q),1.1,'#fff3a0')}done()}
  if(v>0){// nhìn thẳng xuống từ trên đầu
    g.save();g.beginPath();g.rect(0,H*(1-v),W,H*v);g.clip();const z=1+.06*s.p;camera(960,540,z,.05*sin(s.t*.6));bg('#c2501f');for(let j=0;j<5;j++){const c=['#d9682a','#f0903a','#ffb852','#ffd884','#fff0c4'][j],m=11;for(let i=0;i<m;i++){const a=i/m*TAU+j*.8+s.t*.05*(j%2?1:-1),d=300+j*170;blob(1080+cos(a)*d,470+sin(a)*d*.8,170+34*rand(i+j),c,{seed:i+j*9,sp:.2})}}
    // sàn ban công hình cung, lan can, người nhìn từ đỉnh đầu
    g.beginPath();g.arc(330,1240,760,-PI*.62,.1);g.lineTo(330,1400);g.closePath();fill('#5d7472');g.beginPath();g.arc(330,1240,735,-PI*.62,.1);g.lineTo(330,1400);g.closePath();fill('#a9bcb8');for(let i=0;i<9;i++)ring(330,1240,120+i*75,'#93a8a4',5);ring(330,1240,748,'#f7fbf6',26,-PI*.62,.1);
    const px=640,py=730;softShadow(px+30,py+40,170,150,.4);limb(px+40,py-60,800,650,130,120,-1,'#e0a020',58);limb(px-30,py-80,650,570,110,110,1,'#e0a020',58);oval(px-10,py,150,104,'#ffcf3a',-.75);dot(px+18,py-22,88,'#f0b82a');dot(px+12,py-28,80,'#ffdc5a');curve(px-40,py-60,px+10,py-20,px+70,py+10,'#e0a020',7);dot(650,570,30,K.xanh);const mo=r>.1;dot(800,650,32,K.xanh);if(mo)for(let i=0;i<4;i++)line(812,640,850+10*i,600+i*26,K.xanh,15);
    // điện thoại rơi
    const q=max(0,r-.05),zz=1/(1+q*q*2.6),fx=lerp(850,1080,1-zz),fy=lerp(600,470,1-zz);at(fx,fy,.3+q*4.4,max(.05,zz)*1.1);box(-46,-86,92,172,'#0a2530',18);box(-38,-72,76,140,'#7be0f4',8);path('M-38 30L-8-14L14 18L24 4L38 26V68H-38Z','#2f8a5a');dot(18,-44,11,'#fff3a6');done();
    done();g.restore()}vignette(.26,'#3a1a10')},
'khong-chua'(s){const f=s.on('But the fever stays',.7,.2,inOut),u=s.on('So the surgeon',.7,.2,inOut),b=s.on('So the surgeon',1.9,.1,inOut),o=s.hit('umbrella');
  if(u<1){troiVu({seed:261});const mo=seg(s.t,-.3,s.at('But the fever stays'),x=>x),z=lerp(lerp(3.6,2.2,mo),1,f);camera(lerp(lerp(470,900,mo),960,f),lerp(lerp(360,260,mo),540,f),z,.02);const X=960,Y=660,R=440;kim(X,Y,R,{look:[-.5,-.8],ho:f});for(let i=0;i<9;i++){const a=-2.5+i*.24+.02*s.t,d=R+34+8*sin(s.t*2+i);at(X+cos(a)*d,Y+sin(a)*d,a+PI/2,.34);path('M-70 0Q-70 24 0 24Q70 24 70 0Z','#7d9492');dot(0,-46,64,'#bfe9f4');ring(0,-46,64,'#ffffff',9);box(-30,-30,24,30,'#ffb52e');box(4,-50,24,50,'#e85a6a');done()}
    if(f>0)for(let i=0;i<8;i++){const q=frac(s.t*.55+i/8),a=-2.75+i*.33;giotMoHoi(X+cos(a)*(R+120*q+40),Y+sin(a)*(R+120*q+40)+70*q*q,2.4*f*(1-q*.6),'#ffe98a',a+PI/2)}done()}
  if(u>0){g.save();fade(u);khungDay();// từ dưới ngước lên: bác sĩ trồi lên che Mặt Trời
    bg('#3a0f1c','#c2441f','#ffb03a');const SY=430;sun(960,SY,360,{halo:2.6});rays(960,SY,{n:24,r:1700,c:'#fff3a6',a:.2});const y=lerp(1420,560,b);camera(960,540,1.0+.03*s.p,0);for(const d of[-1,1]){at(960+d*690,-60,d*.35);box(-26,-200,52,260,'#24434c');path('M-150 60H150L110 160H-110Z','#5d7472');oval(0,160,112,26,o>-.8?'#fffbe0':'#93a8a4');if(o>-.8){g.save();fade(.24);poly([[-110,160],[110,160],[330,1500],[-330,1500]],'#fffbe0');g.restore()}done()}
    khoang(0,960,y,2.7,{look:[0,-.5],mood:-.5,open:o>-1&&o<.3?.6:.05,lh:[lerp(-160,-120,b),lerp(60,-118,b)],rh:[lerp(160,120,b),lerp(60,-118,b)],lua:2});
    // cái ô bé xíu lúc đầu trên tay
    if(o>-.15){const q=outBack(clamp((o+.15)/.4));at(960+2.7*120,y-2.7*150,.15+.1*sin(s.t*5),q*1.3);line(0,60,0,-150,'#5a3418',10);path('M-120-140Q-110-250 0-256Q110-250 120-140Q90-166 60-140Q30-166 0-140Q-30-166-60-140Q-90-166-120-140Z','#8f6bea');path('M0-256Q110-250 120-140Q90-166 60-140Q50-220 0-256Z','#6a48c4');done()}
    hangMay(1040,'#5a1a24',{r:130,n:9,seed:269,dx:s.t*60});done();g.restore()}vignette(.3,'#1a0a14')}
});

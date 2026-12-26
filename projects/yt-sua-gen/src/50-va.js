// CHƯƠNG 4. ĐỘI VÁ (cảnh 24–30)
KZ.enter({'cannot-write':{type:'wipe',dir:'left',len:.55},'alarm':{type:'flash',len:.4,c:'#ff4b4b'},'tape':{type:'zoom',x:960,y:560,len:.6},'silence':{type:'push',dir:'left',len:.55},'careful-crew':{type:'fade',len:.36,c:'#2a1408'}});
const diTren=(f,u)=>{const p=f(u),q=f(u+.004);return[p[0],p[1],atan2(q[1]-p[1],q[0]-p[0])]};
KZ.film({
'cannot-write'(s){const c=s.at('cannot write'),v=clamp((s.t+.25)/(c+.2)),rach=smooth((s.t-c+.1)/.5),x0=-700,L=1270,X=u=>x0+L*u,Y=u=>-150+40*sin(u*34)*(1-.3*u),px=980+X(v),py=560+Y(v)-X(v)*.03,z=inOut((s.t-c-.05)/.9),[qx,qy]=shake(10*bump(s.t,c-.05,c+.05,c+.2,c+.5));
  camera(lerp(px+60,960,z)-qx,lerp(py-190,540,z)-qy,lerp(1.5,1.0,z));bg('#0f6b63','#19a08c','#8fe0b8');box(-900,-900,3800,3000,'#19a08c');for(let i=0;i<14;i++)box(-600+i*260,-900,120,3000,'#0f6b6333');
  // trang báo: tên báo, tranh, cột chữ đã in sẵn; chỉ còn khung tít để trống
  at(980,560,-.03);box(-840,-500,1700,1120,'#0a4a4466',12);box(-860,-520,1700,1120,'#fffaf0',12);box(-800,-480,1580,8,MUC);box(-800,-360,1580,5,MUC);for(let i=0;i<13;i++)box(-560+i*88,-450,60,62,mix(MUC,'#fffaf0',.12),6);dot(-690,-420,38,DO);dot(700,-420,38,'#17b59c');
  box(-800,-320,1580,270,'#fff',10);g.setLineDash([26,18]);g.beginPath();g.roundRect(-800,-320,1580,270,10);pen('#cbbd9f',5);g.setLineDash([]);
  box(-800,-10,560,400,'#9fd8f0',10);clip(()=>g.roundRect(-800,-10,560,400,10),()=>{hills(210,'#5fae7a',{seed:5,amp:24});dot(-330,70,40,VANG);soi(u=>[-820+u*600,230+40*sin(u*6)],{n:50,r:52,vong:4,ph:1,w:15})});for(let q=0;q<3;q++)for(let i=0;i<13;i++)box(-200+q*335,-4+i*44,i%6===5?170:300,20,'#b9b3c9',9);for(let i=0;i<4;i++)box(-800,420+i*44,i===3?300:560,20,'#b9b3c9',9);
  // vết ngòi: lõm xuống nhưng không ra mực, cuối dòng thì rách
  g.beginPath();for(let i=0;i<=90*v;i++){const u=i/90;i?g.lineTo(X(u),Y(u)):g.moveTo(X(u),Y(u))}pen('#d8cdb4',15);g.save();g.translate(-3,-4);pen('#efe7d6',8);g.restore();
  if(rach>0){const w=72*rach;g.beginPath();g.moveTo(330,-190);for(let i=0;i<=9;i++)g.lineTo(330+i*46,-150+(i%2?-1:1)*22-w*sin(i/9*PI));for(let i=9;i>=0;i--)g.lineTo(330+i*46,-150+(i%2?-1:1)*22+w*sin(i/9*PI));g.closePath();fill('#0f6b63');poly([[330,-150],[744,-150],[680,-60+70*rach],[440,-70+70*rach]],'#e9dfcc')}done();
  const k=clamp((s.t-c-.15)/.5);if(k<=0){at(px,py,PI*.92+.12*sin(v*34));but(0,250*1.12,1.12,{nap:0,khan:'#35d6c0',bay:2,san:0,look:[-.4,-.7],smile:1,open:.3,lh:[-116,-10],rh:[116,-10]});done();for(let i=0;i<4;i++){const q=frac(s.t*3+i/4);g.save();fade(1-q);line(px-30-60*q,py+10-20*q*(i-1),px-60-80*q,py+14-24*q*(i-1),'#c9b88f',6);g.restore()}}
  else{const q=smooth(k);but(lerp(px,1640,q),lerp(py-190,650,q)-190*sin(q*PI),1.35,{rot:PI*(1-q),san:q>.95?1:0,bay:q<1?2:0,nap:q>.75?1:0,khan:'#35d6c0',look:[-.8+.5*sin(s.t*2.4),.5],smile:-.35,mood:1.2,lh:[-60,96],rh:[62,-120+6*sin(s.t*9)],lid:.1});for(let i=0;i<3;i++){const e=frac(s.t*.9+i/3);g.save();fade(sin(e*PI)*(k>=1?1:0));oval(1520+i*110,350+e*70,10,17,'#d8f7ff');g.restore()}
    // mấy bản hỏng vo viên lăn ra
    for(let i=0;i<4;i++){const t=s.t-c-.3-i*.1;if(t<0)continue;const m=outCubic(t/.9),x=lerp(1500,[1180,1330,1800,1890][i],m),y=lerp(500,[960,1010,980,1040][i],m)-160*sin(m*PI);at(x,y,m*6);blob(6,8,64,'#0a4a44',{seed:i,n:9,amp:.12});blob(0,0,62,'#fffaf0',{seed:i,n:9,amp:.12});for(let q2=0;q2<3;q2++)curve(-34+q2*20,-30,-10+q2*12,0,-30+q2*26,32,'#cbbd9f',5);done()}}
  if(z>0)for(let i=0;i<5;i++){const cu=abs(sin(s.t*10+i))*16;sach(70+i*230,lerp(1500,1170,outBack(z))-cu,1.25,{c:['#ff7da0','#4a8cff','#ffb02e','#a57cff'][i%4],chan:0,look:[.8,-.8],smile:1,seed:i})}done()},

'alarm'(s){const b=s.at('The cell sounds'),c=s.at('and the repair'),nh=.5+.5*sin(s.t*TAU*1.8);
  // pha 1: sát chỗ đứt, chữ rơi, tia lửa
  const A=()=>{const [qx,qy]=shake(7);camera(960-qx,520-qy,lerp(1.75,1.25,smooth(s.t/2.4)));trongNhan('do',{dx:s.t*20,lo:0});g.save();fade(.18*nh);g.fillStyle='#ff2020';g.fillRect(-100,-100,2200,1300);g.restore();
    for(const d of[-1,1]){const f=u=>[960+d*(170+u*1300),520+50*sin(u*5+1)+(24*sin(s.t*9+d)+d*20)*exp(-u*4)];soi(f,{n:70,r:120,vong:5,ph:s.t+d,w:32});const p=f(0);glow(p[0],p[1],260,'#ffe27a',.5+.4*nh);for(let i=0;i<9;i++){const u=s.t*2.4+i*.13+(d+1)*.1,q=frac(u),a=(d>0?PI:0)+(rand(i+floor(max(0,u)))-.5)*2.6;line(p[0]+cos(a)*230*q,p[1]+sin(a)*230*q+130*q*q,p[0]+cos(a)*230*q*1.2+3,p[1]+sin(a)*230*q*1.2+130*q*q,'#fff2a0',13*(1-q))}}
    for(let i=0;i<5;i++){const q=frac(s.t*.55+i/5);oChu(860+i*50+60*sin(i*3),440+q*q*760,96,chu4(i*5+2),{rot:q*4*(i%2?1:-1),a:clamp((1-q)*4)*clamp(q*8),kieu:'sai'})}done()};
  // pha 2: còi hú trong phòng ngủ của đội vá; cả đội bật dậy
  const B=()=>{const t=s.t-b,day=i=>outBack((t-.45-.07*i)/.35),[qx,qy]=shake(6);camera(960-qx,540-qy,lerp(1.3,1.0,smooth((t-.1)/.8)));bg('#3a0f3a','#6a1c4a');for(let i=0;i<7;i++)box(i*300-60,-60,10,1200,'#ffffff10');
    for(const k of[0,PI]){const a=s.t*4.6+k;g.save();fade(.3);poly([[960,230],[960+cos(a-.24)*1900,230+sin(a-.24)*1900],[960+cos(a+.24)*1900,230+sin(a+.24)*1900]],'#ff7a4b');g.restore()}
    box(-60,960,2100,200,'#2e0720');for(const d of[-1,1])for(let r=0;r<2;r++){const x=960+d*660,y=470+r*380,i=(d>0?2:0)+r,q=clamp(day(i),0,1.2),on=q>0;box(x-270,y+60,560,34,'#1b0726',8);box(x-270,y+50,560,34,'#8a4a5a',8);box(x-280,y-190,22,330,'#8a4a5a',8);box(x+268,y-190,22,330,'#8a4a5a',8);const kx=x+(d>0?120:-120)*(1-min(1,q));tho(kx,lerp(y-10,y-86,min(1,q))-(on?60*sin(clamp((t-.45-.07*i)/.4)*PI):0),1.12,{i,san:0,dir:-d,rot:(1-min(1,q))*-1.5,look:on?[.7,-.4]:[0,.3],open:on?.8:.15,mood:on?-1:.2,smile:on?.1:.5,lh:on?[-90,-90+20*sin(s.t*20+i)]:undefined,rh:on?[90,-90-20*sin(s.t*20+i)]:undefined});if(!on)box(x-190,y-6,400,62,KEO[i],28);else{const w=clamp((t-.45-.07*i)/.5);if(w<1){at(x+d*-200*w,y-150*sin(w*PI)+40*w,w*2);box(-150,-30,300,60,KEO[i],28);done()}}if(!on)for(let m=0;m<2;m++){const e=frac(s.t*.6+m/2);g.save();fade(sin(e*PI));text(x-d*150+60*e,y-60-90*e,'z',56,{c:'#ffd9e8',w:900,qa:false});g.restore()}}
    glow(960,230,460,'#ff3b3b',.75*nh);const k=1+.07*sin(s.t*34);at(960,230,0,k);box(-120,-190,240,90,'#2e0720',12);path('M-108-104C-108 110 108 110 108-104Z',mix('#c21f3a','#ff8a6a',nh));path('M-70-90C-70 50-30 66-20 70C-46 20-46-40-40-90Z','#ffffff66');box(-132,-120,264,34,VANG,12);done();for(let i=0;i<3;i++){const q=frac(s.t*1.6+i/3);g.save();fade(1-q);ring(960,230,150+420*q,'#ffd98a',20*(1-q)+2,-.5,.5);ring(960,230,150+420*q,'#ffd98a',20*(1-q)+2,PI-.5,PI+.5);g.restore()}done()};
  // pha 3: cả đội chạy trên chính sợi chữ, máy bám theo, chỗ đứt hiện ra phía trước
  const C=()=>{const t=s.t-c,cam=t*900,[qx,qy]=shake(4),hd=lerp(3300,1560,smooth(t/(s.d-c)));camera(960-qx,560-qy,1.02);trongNhan('do',{dx:cam*.6,lo:0});speedLines({n:26,c:'#ffd0b0',a:.4,sp:2.6,t:s.t});const y=760,f=u=>[-100+u*(hd+100),y+16*sin(u*7)];soi(f,{n:150,r:92,vong:12,ph:-s.t*7,w:25});if(hd<2300){soi(u=>[hd+230+u*900,y-30*exp(-u*5)],{n:60,r:92,vong:5,ph:-s.t*7,w:25});glow(hd+110,y,260,'#ffe27a',.9);for(let i=0;i<7;i++){const q=frac(s.t*2.3+i/7),a=-PI/2+(rand(i+floor(max(0,s.t*2.3+i/7)))-.5)*2.6;line(hd+110+cos(a)*200*q,y+sin(a)*200*q+90*q*q,hd+110+cos(a)*230*q,y+sin(a)*230*q+90*q*q,'#fff2a0',11*(1-q))}}
    for(let i=4;i>=0;i--){const x=lerp(-350-i*120,1230-i*262,outCubic((t+.35)/1.0))+24*sin(s.t*2+i*2);if(x>hd-60)continue;tho(x,y-92-180-34*abs(sin(s.t*10+i*1.3)),1.45,{i,san:0,buoc:s.t*2.8+i*.27,rot:.13,look:[.9,0],smile:.4,mood:-.7,open:i%2?.5:.2,bang:i%2?[104,-96]:0,rh:i%2?[104,-96]:[100,10-34*sin(s.t*17+i)],lh:[-100,10+34*sin(s.t*17+i)]})}ganNhan('do',{dx:cam*1.2,tren:0});done()};
  if(s.t<c-.5)doi((s.t-b+.3)/.42,A,B,'ngang');else doi((s.t-c+.3)/.42,B,C,'ngang')},

'fifty-breaks'(s){const b=s.at('breaks its own'),n0=s.at('about fifty');bg('#143e8a','#1f7fc4','#7fe0e8');camera(960,540,1.02);glow(960,500,900,'#ffffff',.18);motes(24,{r:7,a:.5});
  // sáu sợi vắt ngang khung; mỗi sợi đứt vài chỗ rồi được dán lại
  const F=i=>u=>[-120+u*2160,110+i*172+46*sin(u*(4.5+i*.6)+i*1.7+s.t*.35)],dem=round(50*clamp((s.t-b+.6)/(n0-b+1.5)));let c0=0;
  for(let i=0;i<6;i++){const f=F(i),ct=[];for(let k=0;k<3;k++){const u=.12+.3*k+.1*rand(i*3+k),t0=.35+((i*7+k*5)%18)*.27,p=s.t-t0;if(p>0)ct.push([u,p,i*3+k])}ct.sort((a,b)=>a[0]-b[0]);let a=0;for(const[u,p]of ct){const ho=.017*bump(p,0,.12,.75,.95);soi(f,{n:150,r:36,vong:13,ph:s.t*.5+i,w:11,u0:a,u1:u-ho});a=u+ho}soi(f,{n:150,r:36,vong:13,ph:s.t*.5+i,w:11,u0:a,u1:1});
    for(const[u,p,id]of ct){const[x,y,r]=diTren(f,u);burst(x,y,p,{n:12,r:150,c:['#fff','#ffe27a'],size:12,dur:.5});const d=smooth((p-.7)/.2);if(d>0){at(x,y,r);box(-46*d,-50,92*d,100,KEO[id%4],12);box(-46*d,-50,92*d,24,lite(KEO[id%4],.35),12);for(let q=0;q<4;q++)line(-30+q*20,-44,-30+q*20,44,'#ffffff44',4);done()}}}
  // đội vá: mỗi người chạy từ chỗ đứt này sang chỗ khác
  for(let w=0;w<5;w++){const v=(s.t-.35)/.27,seqn=(j)=>{const m=duoi(j*5+w,18);for(let i=0;i<6;i++)for(let k=0;k<3;k++)if((i*7+k*5)%18===m)return[i,k];return[w,1]};const T1=1.35,ph=s.t/T1+w*.2,j=floor(max(0,ph)),q=smooth(clamp(frac(max(0,ph))*2.2)),A=seqn(j),B=seqn(j+1),pt=a=>{const u=.12+.3*a[1]+.1*rand(a[0]*3+a[1]);return diTren(F(a[0]),u)},p0=pt(A),p1=pt(B),x=lerp(p0[0],p1[0],q),y=lerp(p0[1],p1[1],q)-110-200*sin(q*PI);tho(x,y+20,.92,{i:w,san:0,dir:p1[0]>p0[0]?1:-1,rot:.5*sin(q*TAU),smile:1,look:[.4,.8],buoc:q<1?s.t*3:0,lh:[-60,96+12*sin(s.t*20)],rh:[60,96-12*sin(s.t*20)]})}
  const p=smooth((s.t-b+.6)/.3);if(p>.2){at(1600,230,.03,outBack(p));box(-190,-120,380,260,'#0a1f5c66',30);box(-196,-130,380,260,MUC,30);box(-176,-110,340,220,'#0d1438',20);text(-6,2,String(dem),170,{c:'#ffe27a',w:900});done()}
  done()},

'tape'(s){const a=s.at('Grab both'),b=s.at('tape them'),c=s.at('go home'),d=s.at('a few letters'),kg=inOut((s.t-a+.2)/.7),dan=smooth((s.t-b+.1)/.55),ve=smooth((s.t-c+.1)/1.1);bg('#ffc04a','#ff9455','#e8566b');rays(960,540,{c:'#ffffff',a:.10});camera(960,540,1.02+.02*sin(s.t));
  g.save();fade(.35);for(let i=0;i<4;i++)soi(u=>[-100+u*2120,60+i*330+30*sin(u*6+i+s.t*.4)],{n:70,r:34,vong:9,ph:i,w:11,mau:0,c1:'#c94a5e',c2:'#d9703f'});g.restore();
  // hai nửa thang chữ, đầu đứt lởm chởm; vài ô rời ra rơi mất
  const A=132,ho=lerp(300,30,kg)+ (kg<1?18*sin(s.t*26)*bump(s.t,a-.2,a,a+.3,a+.6):0),y=470,sq1='GACTTGC',sq2='GTCAGGA';
  g.save();thang(960-ho/2-6.5*A,y,A,sq1,{boT:i=>i>5,boD:i=>i>6,nh:3});thang(960+ho/2+.5*A,y,A,sq2,{boT:i=>i<1,boD:i=>i<1,nh:3});g.restore();
  // ô rơi: ba chữ lung lay từ lúc kéo, rơi hẳn khi nói "a few letters get lost"
  [[960-ho/2-.5*A,y-A*.52,'C'],[960+ho/2+.5*A,y+A*.52,'C'],[960+ho/2+.5*A,y-A*.52,'G']].forEach(([x,yy,ch],i)=>{const t=s.t-(a+.15+i*.16);const roi=max(0,t),yd=min(930-i*8,yy+1500*roi*roi),nay=yd>=920?abs(sin(clamp((roi-.56)/.4)*PI))*60*(roi<.96?1:0):0;const nx=lerp(x,[600,960,1320][i],clamp(roi/.6));oval(nx,990,60*clamp(roi/.6),12,'#8c203c55');const nhin=s.t>d-.1;oChu(nx,yd-nay-(nhin?26*abs(sin((s.t-d)*7+i)):0),A*lerp(.96,1.25,smooth((s.t-d)/.3)),ch,{rot:roi*4*(i%2?1:-1)*(roi<.56?1:.56/max(.56,roi)),kieu:nhin?'sai':'on'});if(nhin&&roi>.6){eyes(nx,yd-30,0,{});}});
  box(-60,985,2100,200,'#8c203c');box(-60,985,2100,14,'#ffb38a');
  // băng keo quấn quanh chỗ nối
  if(dan>0){const w=430*dan;at(960,y,.03);box(-w/2,-168,w,336,alpha('#38c7f0',.88),18);box(-w/2,-168,w,70,alpha('#b8f0ff',.8),18);for(let i=0;i<9;i++){const x=-200+i*50;if(abs(x)<w/2)line(x,-160,x+24,160,'#ffffff55',7)}if(dan>.9){curve(-120,-60,-40,40,60,-40,'#ffffff88',9);path('M190-168l40-34l30 40l-52 40z','#7fdcf5')}done()}
  // hai thợ vá
  const di=ve*1200,hx1=960-ho/2-A*1.15,hx2=960+ho/2+A*1.15,Y=y+300;
  const lx=lerp(-260,hx1-150,outBack((s.t+.1)/.7))-di,rx=lerp(2180,hx2+150,outBack((s.t+.1)/.7))+di;for(const[x,dd,i]of[[lx,1,0],[rx,-1,1]]){const xong=s.t>c-.1,phui=!xong&&dan>.95;tho(x,Y+40-(ve>0&&ve<1?20*abs(sin(s.t*12)):0),1.55,{i,dir:xong?-dd:dd,look:xong?[.7,-.1]:[.6,-.8],smile:xong||dan>.9?1:.1,mood:dan<.9?-.6:0,buoc:ve>0&&ve<1?s.t*2.6:s.t<a?s.t*3:0,rh:xong?[104,-20]:phui?[70+16*sin(s.t*24),-40]:[128,-150],lh:xong?[-90,40]:phui?[62-16*sin(s.t*24),-20]:[66,-160],open:kg<1?.5:0})}
  done()},

'silence'(s){const i0=s.at('go silent'),m=s.at('a messy repair'),im=s.t-i0,mx=lerp(-160,820,smooth(s.t/(i0+.05))),tat=smooth((im)/.25),hai=smooth((s.t-m+.2)/.5);const[qx,qy]=shake(16*exp(-max(0,im)*5)*(im>0?1:0));camera(960-qx,540-qy,1.02);
  bg(mix('#ff8f6b','#2b2f6b',tat),mix('#ffb86b','#3d4494',tat),mix('#ffe3a0','#7a86d0',tat));glow(1500,300,700,'#ffffff',.3*(1-tat));
  // xưởng ở xa: cái loa đang phát câu văn, tắt phụt
  at(1520,330,0,1.0+.03*sin(s.t*22)*(1-tat));box(-24,60,48,560,dark('#6a35c9',.3+.2*tat),10);path('M-120-66H-40L110-170V170L-40 66H-120Z',mix('#9b6cf5','#5a5f8c',tat));path('M40-122L110-170V170L40 122Z',mix('#6a35c9','#43476e',tat));oval(112,0,44,170,mix('#ffc53d','#6d7299',tat));oval(116,0,28,120,'#2b1b52');done();
  if(tat<1){for(let i=0;i<8;i++){const q=frac(s.t*.75+i/8);oChu(1650+q*420,330+140*sin(q*5+i)*q,60+60*q,chu4(i+floor(max(0,s.t*.75+i/8))*3),{a:(1-q)*(1-tat),rot:.4*sin(i+s.t*3)})}for(let i=0;i<3;i++){g.save();fade((1-tat)*(1-frac(s.t*1.4+i/3)));ring(1640,330,60+240*frac(s.t*1.4+i/3),'#ffffff',14,-.7,.7);g.restore()}}
  else{const q=outBack(im/.4);for(let i=0;i<3;i++){const z=frac(s.t*.5+i/3);g.save();fade(sin(z*PI)*.9);text(1690+z*170+i*20,280-z*170,'z',60+30*z,{c:'#d9defc',w:900,qa:false});g.restore()}}
  // sợi với miếng băng keo xấu xí
  const f=u=>[-150+u*2300,760+36*sin(u*6+.6)];soi(f,{n:150,r:74,vong:9,ph:.5,w:19,u1:.505});soi(f,{n:150,r:74,vong:9,ph:.9,w:19,u0:.525});const p=diTren(f,.515);at(p[0],p[1],p[2]);box(-96,-112,192,224,alpha('#38c7f0',.95),14);box(-96,-112,192,48,'#b8f0ff',14);for(let i=0;i<4;i++)line(-70+i*44,-100,-54+i*44,100,'#ffffff66',7);path('M96-112l34-26l22 36l-44 32z','#7fdcf5');done();
  const my=diTren(f,clamp((mx+150)/2300))[1];mayDoc(mx,my,1.35,{giay:lerp(120,620,clamp(s.t/i0))*(1-0*tat),hong:clamp(tat+.0),look:[.8,.4],seed:2});
  if(im>0){puff(mx+130,my-60,im,{n:12,r:200,c:'#f4f1ff',dur:1.1});smoke(mx-20,my-240,{n:9,h:380,w:46,c:'#9aa0cf',sp:.3});for(let i=0;i<3;i++){const a=s.t*4+i*TAU/3;spark(mx+20+cos(a)*150,my-270+sin(a)*36,22,'#ffe27a',a)}}
  // bút gật gù ưng ý
  const bx=lerp(2200,1085,outBack(hai));but(bx+90,430+0,1.0,{dir:-1,khan:'#35d6c0',san:0,look:[.8,.5],smile:1,rh:hai>.6?[96,-40-30*abs(sin(s.t*7))]:[104,40],rot:.05*sin(s.t*7),hold:()=>{box(-9,-46,18,44,'#fff',9)}});if(hai>0){g.save();fade(hai);softShadow(bx+90,642,130,18,.4);box(bx-60,640,300,22,'#2b1b52',11);g.restore()}
  done()},

'careful-crew'(s){const h=s.at('Hand them'),st=s.at('sometimes'),cp=s.at('they copy'),ke=s.at('into the gap');bg('#3a1d10','#6e3a1c','#c9803a');{const h1=min(h,1.9),q1=inOut((s.t-h1+.35)/.8),q2=inOut((s.t-cp+.45)/.8),q3=inOut((s.t-ke-.1)/1.0);let x=lerp(lerp(1500,960,q1),840,q2),y=lerp(lerp(660,360,q1),560,q2),k=lerp(lerp(1.6,1.75,q1),1.6,q2);x+=110*smooth((s.t-cp)/1.4)*(1-q3);camera(lerp(x,960,q3),lerp(y,540,q3),lerp(k,1.0,q3))}box(-900,-900,3800,3000,'#6e3a1c');glow(960,200,800,'#ffd98a',.45);
  // phòng chép tay ấm: kệ gỗ, nến, bình mực
  for(let r=0;r<2;r++){box(-20,150+r*170,560,20,'#2a1408',4);box(1400,150+r*170,560,20,'#2a1408',4);for(let i=0;i<9;i++){const c=['#a83a3a','#2f7a6e','#c98a2a','#4a5aa8','#8a4a8a'][duoi(i*3+r,5)],hh=80+50*rand(i+r*9);box(20+i*56,150+r*170-hh,44,hh,c,4);box(20+i*56,150+r*170-hh+14,44,8,'#ffffff44');box(1430+i*56,150+r*170-hh,44,hh,dark(c,.1),4);box(1430+i*56,150+r*170-hh+14,44,8,'#ffffff44')}}
  box(-60,770,2100,400,'#8a4a20');box(-60,770,2100,22,'#d99a5c');for(let i=0;i<8;i++)box(rand(i)*1800,830+i*30,240,6,'#00000018',3);
  for(const[x,y]of[[610,300],[1330,300]]){line(x,-30,x,y-60,'#2a1408',7);path(`M${x-60} ${y}Q${x} ${y-110} ${x+60} ${y}Z`,VANG2);oval(x,y,60,12,'#fff2b0');glow(x,y+20,230,'#ffdf8a',.6)}
  // sợi có khe hở trên bàn, ô mới lần lượt lấp vào
  const A=118,sq='GACTACGGAT',X0=870-4.5*A,Yb=600,kheT=[4,5,6],xong=i=>{const k=kheT.indexOf(i);return k<0?1:clamp((s.t-cp-.05-k*.42)/.4)};
  // bản mẫu sạch được đưa tới, dựng trên giá
  const mv=outBack((s.t-min(h,1.9)+.35)/.6);if(mv>0){const x=960,y=lerp(-300,300,mv);at(x,y,.02*sin(s.t*2));box(-330,-120,672,236,'#2a140866',16);box(-336,-126,672,236,'#fffaf0',16);box(-336,-126,672,40,'#35d6c0',16);box(-336,-104,672,18,'#35d6c0');'TACGG'.split('').forEach((c,i)=>oChu((i-2)*122,16,110,c,{kieu:i>0&&i<4&&s.t>cp-.2?'vang':'on'}));if(s.t>2.9&&s.t<cp-.2){const q=(s.t-2.9)*1.1%4,ix=q<2?lerp(-2,2,smooth(q/2)):lerp(2,-2,smooth(q/2-1));ring(ix*122,16,74,VANG,13);line(ix*122+52,68,ix*122+104,122,VANG2,22)}done();if(s.t<st+.1){tayBan(1390+(1-mv)*200,250+(1-mv)*-300,.72,-1.35,{dir:-1,dang:'cam'})}}
  thang(X0,Yb,A,sq,{boT:i=>kheT.includes(i),boD:i=>kheT.includes(i),nh:2});
  // lọ mực dò mẫu bằng kính, đặt từng ô
  const k=clamp(floor((s.t-cp-.05)/.42),0,2),dg=s.t>cp-.1&&s.t<cp+1.35,tx=dg?X0+kheT[k]*A:s.t>=cp+1.35?X0+7.4*A:1420,vx=lerp(2150,1715,outBack((s.t+.15)/.8)),cuoi=s.t>ke+.35;
  for(let i=0;i<3;i++){const u=xong(kheT[i]);if(u<=0)continue;const xx=X0+kheT[i]*A,e=outCubic(u);for(const d of[-1,1])oChu(lerp(960+(i-1)*122-0,xx,e),lerp(316,Yb+d*A*.52,e)-90*sin(e*PI),A*.98*lerp(.9,1,e),d<0?sq[kheT[i]]:DOI[sq[kheT[i]]],{kieu:u<1?'vang':'on'});if(u>=1)burst(xx,Yb,s.t-cp-.45-i*.42,{n:9,r:120,c:['#fff2b0','#fff'],size:10,dur:.45})}
  loMuc(vx,690-46*abs(sin((s.t-min(h,1.9))*7))*bump(s.t,min(h,1.9),min(h,1.9)+.1,min(h,1.9)+1.1,min(h,1.9)+1.4),1.3,{dir:-1,look:s.t<h?[.6,.1]:dg?[.7,.3]:[.6,-.5],smile:cuoi?1:.3,rh:[dg?clamp((vx-tx)/1.3-40,120,330):130,dg?-60+14*sin(s.t*16):cuoi?-60:20],lh:[-110,50]});
  // bên trái: đồng hồ cát + thợ vá sốt ruột ngáp
  tho(150,690,1.2,{i:2,look:[.8,.1],lid:.3,smile:-.2,open:s.t%3>1.8?.7:0,mood:.3,rh:[70,s.t%3>1.8?-20:30]});at(330,860,0,1.15);box(-60,-110,120,16,VANG2,6);box(-60,90,120,16,VANG2,6);path('M-46-94H46C46-30 8-14 8 0C8 14 46 30 46 90H-46C-46 30-8 14-8 0C-8-14-46-30-46-94Z','#d8f7ff99');const ca=clamp(s.p);path(`M${-40+30*ca} ${-60+50*ca}H${40-30*ca}L6 0H-6Z`,'#ffd98a');path(`M-42 90Q0 ${80-70*ca} 42 90Z`,'#ffd98a');line(0,0,0,80,'#ffd98a',5);done();
  done()},

'division'(s){const a=s.at('The pen finds'),b=s.at('The writing'),lui=inOut((s.t-b+.2)/1.5),k=lerp(1.12,.86,lui),dap=s.at('gene editing');camera(960,lerp(540,520,lui),k);
  g.save();g.translate(960,540);g.scale(1/k,1/k);g.translate(-960,-540);trongNhan('ngoc',{dx:s.t*16});g.restore();glow(960,500,1000,'#fff2a0',.35+.3*lui);rays(960,560,{c:'#fff2a0',a:.10+.10*lui,r:2200});
  // sợi đã lành, chỗ vá phát sáng, thành sân khấu
  const f=u=>[-900+u*3720,760+30*sin(u*9+s.t*.5)];soi(f,{n:230,r:78,vong:17,ph:s.t*.6,w:21});const p=diTren(f,.5);glow(p[0],p[1],300,'#fff2a0',.9);
  for(let i=0;i<24;i++){const t=s.t-dap;if(t<0)break;const q=frac(t*.35+rand(i)),x=rand(i*3)*2600-340,y=lerp(-260,1200,q);at(x,y,t*3+i,1);box(-12,-7,24,14,[DO,VANG,'#35d6c0','#8c5cf2'][i%4],3);done()}
  // bút ở giữa trước, hai đội hai bên; đập tay ở "gene editing", rồi bút lùi nhường
  const nh=t=>abs(sin(clamp((t)/.5)*PI))*110,q=nh(s.t-dap+.2),nhuong=smooth((s.t-b+.1)/.6);const cat=bump(s.t,a-.1,a+.2,a+1.5,a+1.9);
  tho(lerp(560,700,nhuong),610-q*.8,1.45,{i:0,san:0,smile:1,look:[.6,-.2],rh:q>10?[110,-110]:[100,nhuong>.5?-80+30*sin(s.t*9):30],lh:[-100,nhuong>.5?-80-30*sin(s.t*9):20],open:.4*nhuong});tho(lerp(300,410,nhuong),620-q*.6,1.25,{i:1,san:0,smile:1,look:[.6,-.2],rh:[90,-60*nhuong],lh:[-100,-60*nhuong+20*sin(s.t*8)]});
  loMuc(lerp(1390,1230,nhuong),600-q*.8,1.25,{dir:-1,smile:1,look:[.6,-.1],lh:[-118,20],rh:q>10?[120,-100]:[126,10-50*nhuong]});tho(lerp(1660,1540,nhuong),620-q*.6,1.25,{i:3,dir:-1,san:0,smile:1,look:[.6,-.2],rh:[90,-60*nhuong],lh:[-100,-60*nhuong-20*sin(s.t*8)]});
  if(nhuong<1||1)but(960,lerp(520-q,330,nhuong*0)+lerp(0,-250,nhuong),1.4,{khan:'#35d6c0',bay:1.6,san:0,nap:1-cat,keo:cat*(.5+.5*sin(s.t*12)),look:nhuong>.5?[0,.9]:[.1,.1],smile:1,lh:q>10?[-116,-90]:nhuong>.5?[-60+10*sin(s.t*14),40]:[-104,20],rh:q>10?[116,-90]:nhuong>.5?[60-10*sin(s.t*14),40]:[104,20],chan:1});
  g.save();g.translate(960,540);g.scale(1/k,1/k);g.translate(-960,-540);ganNhan('ngoc',{dx:s.t*16});g.restore();done()}
});

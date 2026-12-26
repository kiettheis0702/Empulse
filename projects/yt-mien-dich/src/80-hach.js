// CHƯƠNG 7 (dựng trước ba cảnh để chốt tạo hình: tế bào tua, tế bào T, tương bào, kháng thể)
KZ.enter({'te-bao-tua':{type:'wipe',dir:'left',len:.6}});
KZ.film({
'te-bao-tua'(s){const a1=s.on('Giữa lúc hỗn loạn',2.4,-.2,inOut),pick=s.on('nhặt một mảnh',.8,.3,inOut),up=s.on('giơ lên',.7,.2,outBack),ph=s.on('tấm ảnh',.35,0,outBack),go=s.on('đi báo tin',1.4,.5,inCubic),gz=s.on('đi báo tin',1.2,.5);
  camera(960+go*180,560,lerp(1.05,1,s.p));vMo({b:'cam',seed:12,dx:-s.t*16});
  // trận địa phía sau, mờ khói
  for(let i=0;i<5;i++)smoke(160+i*330,820,{n:9,h:620,w:90,c:i%2?'#8a2a48':'#b8443f',t:s.t+i,lean:80});for(let i=0;i<6;i++){const x=140+i*250;vTrung(x+60*sin(s.t*2+i*2),260+280*rand(i+3)-40*abs(sin(s.t*6+i)),60+34*rand(i),{seed:i,mini:true,dir:i%2?1:-1,a:.75});vCau(x+120+60*sin(s.t*2+i*2)+14*sin(s.t*9+i),290+280*rand(i+3),.9,{seed:i,mini:true})}burst(frac(floor(s.t*1.6)*.37)*1300+100,380,(s.t*1.6%1)*.9,{r:150,size:18});
  _soi(-100,930,2200,900,34,110,'#d9554a',4);_soi(-100,1060,2200,1050,26,130,'#7a1650',2);
  // cửa sông bạch huyết phía phải, ánh ngọc
  glow(1960,560,620,'#48f0d0',.55+.3*gz);oval(2010,560,210,360,'#0b4f5c');oval(2030,560,160,300,'#48cfae');
  const X=lerp(lerp(-400,820,a1),1900,go),Y=520+16*sin(s.t*2)-30*abs(sin(s.t*8))*gz*(1-go*.5),R=195*(1-.5*go);const px=lerp(1190,X+250,up),py0=850,hx=lerp(X+lerp(170,370,pick),X+300,up),hy=lerp(lerp(Y+130,py0-10,pick),Y-230,up);
  // mảnh vi khuẩn nằm trên dải sợi, cùng vài mảnh vụn
  for(let i=0;i<5;i++)vManh(1010+i*120+(i>1?60:0),880+24*sin(i*3),.55,{rot:i*1.3,gl:0,c:'#1f9f80'});if(up<=0)vManh(1190,py0,1.35+.12*sin(s.t*5),{rot:.2,gl:.5+.3*sin(s.t*5)});
  vTua(X,Y,R,{seed:1,hand:[hx,hy],look:go>0?[.9,0]:up>0?[.8,-.9]:[.8,.8],mood:.3,smile:.7+.3*up,open:gz*talk(s.t),hold(x,y){if(up>0){if(ph>0)vAnh(x,y-60,lerp(1,2.05,ph)*(1-.4*go),{rot:-.08+.06*sin(s.t*3),gl:.55});else vManh(x,y-20,1.5,{rot:.2*sin(s.t*6),gl:.8})}}});
  const f=s.hit('tấm ảnh');if(f>0&&f<.3)dim(.75*(1-f/.3),'#ffffff');done();vMoTruoc({b:'cam',seed:12,dx:-s.t*20});tag(560,170,'TẾ BÀO TUA',{p:s.on('Tế bào tua',.4,-.1)*(1-gz),size:68,b:'#c9621f'});vignette(.3,'#3a0a3c')},
'khop'(s){const c=s.at('cạch'),k=s.on('cạch',.16,.1,inCubic),kh=s.on('Khớp',.5,.05,outBack),z=s.on('Khớp',.9,0),[a,b]=shake(16*bump(s.t,c-.02,c+.05,c+.08,c+.35),s.t);camera(960+a,540+b,lerp(1.22,1,z)+.03*s.p);vHach({t:s.t,turn:kh,warm:.4+.6*kh,crowd:1});if(kh>0)rays(960,540,{n:16,a:.2*kh,c:'#fff3a0',sp:.03});
  glow(960,540,520,'#fff3a0',.35+.5*kh);const gap=lerp(190,0,k)+ (k<1?14*sin(s.t*5):0);const hx=960-gap,R=290;vTua(300-40*(1-k),620,185,{seed:1,hand:[hx-70,540],look:[.9,-.2],mood:.6*(1-kh),smile:.6+.5*kh,open:kh*.5});
  // tế bào T lớn, một thụ thể có ổ đúng hình mảnh
  at(960+gap*.5+R+116,540,0);vT(0,0,R,{seed:3,a0:PI,look:kh>0?[-.6,-.1]:[-.9,.1],lid:.5*(1-k),mood:kh>0?0:.6,smile:lerp(.1,1.1,kh),open:kh*.7,gl:.5*kh,c:'#3f7bff'});box(-R-86,-32,100,64,dark('#3f7bff',.35),24);box(-R-86,-36,96,58,'#5d93ff',22);path(`M${-R-140}-92L${-R-60}-92L${-R-60} 92L${-R-140} 92L${-R-140} 58L${-R-104} 50L${-R-92} 22L${-R-122} 6L${-R-98}-22L${-R-96}-50L${-R-140}-60Z`,dark('#3f7bff',.4));path(`M${-R-134}-86L${-R-66}-86L${-R-66} 84L${-R-134} 84L${-R-134} 60L${-R-98} 52L${-R-86} 22L${-R-116} 6L${-R-92}-22L${-R-90}-50L${-R-134}-60Z`,mix('#8fb8ff','#ffe27a',kh));done();
  vManh(hx+4,540,2.35,{rot:.16*(1-k)*sin(s.t*3),gl:.5+.4*kh});if(kh>0){shock(960,540,s.hit('cạch'),{r:1100,c:'#ffffff',w:70,dur:1});shock(960,540,s.hit('cạch')-.25,{r:900,c:'#ffe27a',w:40,dur:1});burst(960,540,s.hit('cạch'),{n:44,r:760,size:24,dur:1.5,c:['#fff7c2','#ffd23d',VK,'#ffffff']});for(let i=0;i<14;i++){const u=frac(s.t*.35+rand(i));spark(960+cos(i*2.4)*(260+300*u),540+sin(i*2.4)*(230+240*u),26*sin(u*PI)*kh,'#fff7c2',s.t+i)}}done();vignette(.3,'#04303c')},
'nha-may'(s){const f=s.on('bắn ra',.7,.4),n=s.on('một nghìn',.5,.1,outBack),fa=s.on('đúng khuôn mặt',.6,.1);camera(960,540,lerp(1.06,1,s.p));bg('#3a0f5e','#8a2a7a','#ff8a6a');vHach({t:s.t,crowd:.0,warm:.8});g.save();fade(.55);g.fillStyle=vgrad(0,1080,'#4a1470','#a3307a','#ff8f5f');g.fillRect(-300,-300,2600,1700);g.restore();// xưởng: dãy ống và băng chuyền xa, giàn đèn, rồi các nhà máy khác
  for(let r=0;r<3;r++){const y=250+r*250;box(-300,y,2600,46,'#4a1470',10);box(-300,y,2600,14,'#7a2f9a',7);for(let i=0;i<13;i++){const x=(frac(i/13+s.t*(r%2?-.03:.03))*1.2-.1)*W;box(x-34,y-62,68,62,['#ffb04a','#ff7ab0','#d9f24a'][(i+r)%3]+'cc',12);box(x-26,y-54,30,12,'#ffffff66',6)}for(let i=0;i<8;i++)box(i*280-40,y+46,26,210,'#4a1470')}
  for(let i=0;i<6;i++){const x=160+i*330;line(x,-60,x,70,'#33106b',10);poly([[x-54,110],[x+54,110],[x+26,60],[x-26,60]],'#33106b');g.save();fade(.14+.05*sin(s.t*3+i));poly([[x-50,110],[x+50,110],[x+210,820],[x-210,820]],'#fff3a0');g.restore()}
  for(const[x,y,r,q]of[[150,940,130,3],[1800,980,150,6],[1640,120,90,8],[70,170,100,9],[760,990,84,12],[1010,150,70,14]]){vB(x,y,r*.8,{may:.9,seed:q,t:s.t+q,look:[0,0]})}
  // dòng kháng thể bắn ra
  for(let i=0;i<76;i++){const u=frac(rand(i)+s.t*(.26+.22*rand(i+3))),a=(rand(i+9)-.5)*1.15,q=330+u*1500,born=s.t*(.26+.22*rand(i+3))-u*0;if(rand(i+2)>.18+.82*f)continue;const x=520+cos(a)*q,y=560+sin(a)*q*1.05;if(n>0&&x>930&&x<1740&&y<450)continue;g.save();fade(min(1,u*9));vKT(x,y,.55+.75*u,a+PI/2+.8*sin(s.t*2+i)*u,{gl:u<.1?.5:0});g.restore()}
  const pu=1+.035*sin(s.t*18)*f;at(480,570,0,pu,2-pu);vB(0,0,270,{may:1,seed:5,look:[.8,-.1],mood:-.3,open:.35+.35*abs(sin(s.t*9))*f,smile:1,t:s.t});done();
  // ống phun ở mép phải của tế bào
  for(let i=0;i<4;i++){const y=400+i*108,w=10*sin(s.t*16+i*2)*f;box(800+w,y-34,96,72,'#33106b',18);box(800+w,y-38,88,62,'#ffb04a',18);box(808+w,y-32,70,14,'#ffe3a0',7);dot(890+w,y-6,22,'#33106b')}
  if(fa>0){const X=1560,Y=800;vCau(X,Y,2.5*outBack(fa),{seed:4,mood:1.6,open:.6,smile:-.4,look:[-.9,-.4]});for(let i=0;i<9;i++){const a=i/9*TAU+.3,k=clamp(fa*2-rand(i));if(k>0)vKT(X+cos(a)*lerp(330,170,k),Y+sin(a)*lerp(330,170,k),.95,a-PI/2+PI,{gl:.2})}}
  done();for(const[x,y,r]of[[-40,1130,260],[1010,1200,210],[1990,40,220]]){dot(x,y,r,'#2a0a4a');ring(x,y,r-12,'#5b2a8a',8)}if(n>0)bigNumber(1330,250,'1.000','phân tử mỗi giây',{p:n,size:170});vignette(.28,'#2a0a4a')}
});

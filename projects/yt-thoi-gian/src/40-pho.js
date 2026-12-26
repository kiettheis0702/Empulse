// ===== MÀN HAI, phần mở: cái hộp, con phố sau mưa, hai lát bây giờ, thiên hà Tiên Nữ =====
function _thienHa(){const c=700;g.translate(c,c);glow(0,0,690,'#6a4cff',.5);glow(0,0,430,'#ff7ab8',.45);for(let a=0;a<4;a++)for(let k=0;k<230;k++){const q=k/230,A=a*PI/2+q*5.2+.18*(rand(k*3+a)-.5),r=70+560*q+44*(rand(k+a*50)-.5)*(1+q),x=cos(A)*r,y=sin(A)*r,cc=['#8fd0ff','#b79bff','#ff9fd0','#ffffff','#6fe0e6'][floor(rand(k*7+a)*5)];g.save();fade(.16+.2*(1-q));dot(x,y,50*(1-q*.55),a%2?'#7a5cff':'#4b8bff');g.restore();if(k%2)dot(x+30*(rand(k+1)-.5),y+30*(rand(k+2)-.5),2+4.5*rand(k+5),cc);if(k%19===4){glow(x,y,34,'#ff6fae',.9);dot(x,y,7,'#ffd6ea')}}
  for(let a=0;a<2;a++){g.beginPath();for(let k=0;k<=60;k++){const q=k/60,A=a*PI+.5+q*4.6,r=150+430*q;k?g.lineTo(cos(A)*r,sin(A)*r):g.moveTo(cos(A)*r,sin(A)*r)}pen(alpha('#2a1050',.5),20)}glow(0,0,260,'#ffd79a',1);glow(0,0,130,'#fff6dc',1);dot(0,0,58,'#fffbea')}
function thienHa(x,y,r,rot=0,o={}){const {det=.36,xoay=T*.02,a=1}=o;at(x,y,rot,r/690,r/690*det);if(a<1)fade(a);g.rotate(xoay);g.drawImage(layer('tienNu',1400,1400,_thienHa),-700,-700);done();if(o.ban!==0){at(x,y,rot);for(const[u,v,q]of[[.42,.26,.045],[-.5,-.2,.03]]){glow(u*r,v*r,q*r*3,'#ffe2b0',.8*a);oval(u*r,v*r,q*r,q*r*.7,'#fff4da')}done()}}
// phố chiều sau mưa: nhà, tiệm, đèn; dx = máy trôi ngang
function pho(dx){bg('#5a3aa0','#d765a0','#ffb27a');glow(1500,520,560,'#ffd98a',.6);dai('ph1',700,90,dx*.25,()=>{for(let i=0;i<14;i++){const w=190,x=i*171,h=300+230*rand(i);box(x,700-h,w,h,i%2?'#7d4aa8':'#6d3f9c');for(let r=0;r<6;r++)for(let c=0;c<4;c++)if(rand(i*31+r*7+c)<.45)box(x+22+c*40,700-h+30+r*56,20,28,'#ffd27a',3);if(i%4===1){poly([[x+20,700-h],[x+95,560-h],[x+170,700-h]],'#5b338a')}}});
  dai('ph2',760,60,dx*.7,()=>{const C=['#e0567a','#2f9ea8','#f08a4a','#7a5cc8','#d94a5e','#3f86c9'],M=['#fff2da','#ffd9a0','#ffe3ee'];for(let i=0;i<6;i++){const x=i*400,h=480+130*rand(i+3),c=C[i];box(x,760-h,392,h,c);box(x,760-h,392,22,dark(c,.3));box(x+350,760-h,42,h,dark(c,.18));for(let r=0;r<2;r++)for(let k=0;k<3;k++){const X=x+34+k*112,Y=760-h+54+r*122;if(Y<470){box(X-7,Y-7,90,98,dark(c,.35),10);box(X,Y,76,84,(k+r+i)%3?'#ffd98a':'#6fc3e0',6);line(X+38,Y,X+38,Y+84,dark(c,.35),5);if((k+i)%3===0){box(X-4,Y+80,86,16,'#6b3a2a',4);for(let b=0;b<4;b++)dot(X+10+b*20,Y+76,12,b%2?'#4cbf74':'#ff7a9a')}}}
    box(x+20,560,330,200,dark(c,.45),10);box(x+34,576,206,140,'#fff0b8',8);box(x+256,580,80,180,dark(c,.6),8);dot(x+322,676,6,VK);const kd=i%3;for(let b=0;b<4;b++){const X=x+62+b*50;if(kd===0){oval(X,690,22,15,'#d98a4a');oval(X-4,684,12,6,'#f5b878')}else if(kd===1){at(X,664,0,.42);HINH.o();done()}else{box(X-16,636+b%2*20,32,66-b%2*20,['#e0567a','#2f9ea8','#7a5cc8','#f08a4a'][b],4)}}for(let b=0;b<8;b++)path(`M${x+14+b*43}536h43v36q-21 24-43 0z`,b%2?'#ffffff':dark(c,.1))}});
  box(-100,800,2200,400,'#5b4a86');box(-100,800,2200,18,'#8f7cc0');for(let i=0;i<14;i++){const x=((i*180-dx)%2520+2520)%2520-280;line(x,818,x-70,1100,'#4c3d74',6)}
  dai('ph3',300,800,dx,()=>{for(let i=0;i<8;i++){const x=150+i*300,y=110+110*rand(i),a=130+70*rand(i+4);oval(x,y,a,a*.18,'#c46fae');oval(x+14,y-3,a*.8,a*.12,'#ffb489');box(x-20,y-4,60,4,'#fff',2)}})}
function denPho(x,y,s){at(x,y,0,s);box(-8,-420,16,420,DN2);box(-26,-14,52,16,DN2,6);path('M-34-430H34L22-500H-22Z','#ffe9a0');path('M-40-432H40V-420H-40ZM-26-508H26L0-534Z',DN2);glow(0,-465,170,'#ffd27a',.7);done()}
function dongHoPho(x,y,s,o={}){at(x,y,0,s);box(-14,-560,28,560,NCT);box(-54,-22,108,24,NCT,8);path('M-30-560H30L20-600H-20Z',NCT);matDongHo(0,-700,112,{h:5,m:22,v:NCD,sec:frac(T/60*4)});path('M-40-822Q0-880 40-822Z',NCD);done()}
// lát "bây giờ": tấm sáng mỏng trải ngang, nghiêng theo góc a
function lat2(x,y,L,a,c,w=10){at(x,y,a);box(-L,-w*2.4,2*L,w*4.8,alpha(c,.2),w*2);box(-L,-w/2,2*L,w,c,w/2);box(-L,-w/2,2*L,w*.3,'#ffffff',w*.15);done()}
KZ.film({
'man-hai'(s){const L=s.on('very long box',1.1,.3,inOut),b=s.on('very thin blade',.5),u=s.on('the whole universe',1.1,.2),e=s.on('stay calm',.35,.1,inCubic);camera(960,540,1+.05*s.p);sanKhau({san:560,man:1,mw:330,fx:960});
  const VX=960,VY=430,P=(x,y,z)=>[VX+x/z,VY+y/z],n=1,f=lerp(1.35,5.4,L);
  phep(960,640,.62,{rh:b>.5?[-60,lerp(-700,-560+260*e,1)]:[-200,-300],lh:b>.5?[70,-700+260*e]:[200,-300],look:[0,.8],open:.3+.5*u,smile:1,ta:16*sin(T*3)});if(b>0){at(960,lerp(180,205,1)-20*b+165*e,0,b);poly([[-210,-9],[210,-9],[210,5],[-210,11]],hgrad(-210,210,'#cfe6f5','#ffffff','#9fc4de'));box(-226,-18,452,14,DN2,6);done();spark(960+190*sin(T*2.2),165+165*e,26*b,'#fff',T)}
  const th=s.on('very long box',.5)*(1-u);
  // hộp dài: thành trong là vũ trụ
  const A=P(-560,560,n),B=P(560,560,n),C=P(560,560,f),D=P(-560,560,f),H=360,A2=P(-560,560+H,n),B2=P(560,560+H,n);const d1=(q,k)=>P(q,560,k);
  poly([[A[0]-120,A[1]+40],[D[0]-16,D[1]-4],[C[0]+16,C[1]-4],[B[0]+120,B[1]+40],[B[0]+120,1300],[A[0]-120,1300]],MDT);poly([[A[0]-120,A[1]+40],[D[0]-16,D[1]-4],[C[0]+16,C[1]-4],[B[0]+120,B[1]+40]],MD);poly([[A[0]-70,A[1]+20],[D[0]-9,D[1]],[C[0]+9,C[1]],[B[0]+70,B[1]+20]],VK);
  clip(()=>poly2([[A[0]-40,A[1]+20],[D[0]-4,D[1]+2],[C[0]+4,C[1]+2],[B[0]+40,B[1]+20]]),()=>{box(0,400,1920,800,vgrad(480,1050,'#2a0f5c','#0a0628'));if(u>0){for(let i=0;i<150;i++){const z=1+((rand(i)*5+T*.35)%5),X=(rand(i+9)-.5)*1060,p=P(X,560+40*rand(i),z);if(z<f)dot(p[0],p[1],5.5/z*(1+.5*sin(T*3+i))*u,['#fff','#ffe0a0','#a8d8ff'][i%3])}const p=P(0,560,1.42);g.save();fade(u);thienHa(p[0],p[1]+10,520*u,0,{det:.3});const p2=P(190,560,2.6);thienHa(p2[0],p2[1],130*u,.1,{det:.3,ban:0});g.restore();for(let i=0;i<4;i++){const z=frac(T*.12+i/4)*4+1,p3=P((i%2?1:-1)*330,560,z);if(z<f)sphere(p3[0],p3[1],56/z*u,['#ff8a4a','#4ac0d0','#e05a9a','#ffd060'][i])}}});
  if(th>0){const p=P(0,560,1.35);tho(p[0]+170,p[1]+260-190*th+(u>0?-500*u:0),1.15,{look:[-.6,.2],an:u>0?0:1})}
  if(u>0&&u<1)for(let i=0;i<40;i++){const q=clamp(u*1.6-rand(i)*.6);if(q>0&&q<1){const a=rand(i+3)*TAU;dot(lerp(960+cos(a)*1100,960,q),lerp(200+sin(a)*600,700,q),7*(1-q*.4),['#fff',VK,'#a8d8ff'][i%3])}}
  if(e>=1){const z=2.05,p=P(-560,560,z),q=P(560,560,z);line(p[0]-20,p[1],q[0]+20,q[1],'#ffffff',9);glow(960,p[1],420*bump(s.hit('stay calm'),0,.3,.6,1.6),'#ffffff',.8)}done();khanGia(1090,{n:9,s:.8,seed:11})},
'via-he'(s){const c=s.at('side by side')+.25,dv=(s.t-c),z=s.on('For one second',.9,.3,inOut),w0=1-s.on('You walk one way',1.1,.3,inOut);camera(lerp(960,900,w0),lerp(540,610,z)+w0*290,lerp(1,1.3,z)+w0*1.05);pho(300+s.t*150);const cham=1-.72*z;
  const xb=960-70+dv*lerp(40,40,z)*1,xl=1165-min(0,dv)*205-max(0,dv)*22;
  denPho(((1500-s.t*150)%2300+2300)%2300-200,850,1);dongHoPho(((2050-s.t*150)%2300+2300)%2300-200,850,.86);
  // bóng trên vũng nước
  for(const[X,k,d]of[[xb,'ban',1],[xl,'la',-1]]){g.save();fade(.22);at(X,936,0,1,-.55);ng(k,0,0,1.5,{di:1,dir:d,sp:.95});done();g.restore()}
  ng('la',xl,905,1.5,{di:1,dir:-1,sp:1.1,look:[.5,.1],smile:.3,rh:[66,-10],vat(){}});choCon(xl-440,925,1.35,{dir:-1,sp:2.3,day:[-258,-60]});
  ng('ban',xb,940,1.62,{di:1,sp:.95,look:[lerp(.6,.9,z),-.1],smile:.5});
  if(z>0){const k=s.on('side by side',.4)*s.on('side by side',.4);line(960+5,300,960+5,300+640*k,alpha('#ffffff',.0),1);ring(960,960,240*k,alpha(NCS,.9*(1-smooth((s.hit('side by side')-.4)/.9))),10)}
  for(let i=0;i<14;i++){const q=frac(T*.8+rand(i));dot(1980*rand(i+3),q*900,4,alpha('#ffffff',.35));}done();denPho(140-s.t*40,1240,1.9)},
'cung-bay-gio'(s){const k=outCubic(s.on('Right here',1.3,.1,x=>x)),R=1400*k;camera(960,540,1.1-.08*s.p,.03*sin(s.t*.5));bg('#5f449a');for(let i=0;i<8;i++)for(let j=0;j<13;j++)box(j*170-100+(i%2)*85,i*170-120,162,162,(i+j)%3?'#7a58b4':'#7050a8',10);
  // mái hiên hai bên nhìn từ trên
  for(let i=0;i<9;i++){box(i*240-60,-70,240,190,['#e0567a','#2f9ea8','#f08a4a','#7a5cc8'][i%4]);for(let q=0;q<4;q++)path(`M${i*240-60+q*60} 120h60v26q-30 30-60 0z`,q%2?'#fff':['#e0567a','#2f9ea8','#f08a4a','#7a5cc8'][i%4])}
  for(const[x,y,a,b]of[[420,860,250,120],[1500,420,210,90],[1080,930,170,70]]){blob(x,y,a,'#8f6fc4',{seed:x,amp:.16,sy:b/a,t:0});blob(x-8,y-6,a*.84,'#e48fb4',{seed:x,amp:.16,sy:b/a,t:0})}
  // lát sáng ngọc phẳng trải ra
  g.save();fade(.2);dot(960,560,R,'#3cf0cc');g.restore();if(R<1390)ring(960,560,R,NCS,16);
  const hi=(ph,x,y,r)=>{const h=s.hit(ph)+.1;if(h>0){const q=outBack(h/.4);ring(x,y,r*q,'#ffffff',9);if(h<1)ring(x,y,r*(1+h*.7),alpha(NCS,1-h),12)}};
  for(let i=0;i<26;i++){const x=1920*rand(i*2+1),y=170+900*rand(i*3+2),q=frac(T*.7+rand(i));ring(x,y,54*q,alpha('#ffffff',.75*(1-q)),5);ring(x,y,30*q,alpha('#ffffff',.75*(1-q)),4)}hi('The rain',420,860,190);
  // từ trên xuống: hai mũ, chó, đồng hồ phố
  const nhin=(x,y,mu,vai,d,vien)=>{g.save();fade(.35);at(x,y,.5);oval(150,0,190,56,'#1b0b3a');done();g.restore();oval(x,y,62,92,vai);const w=sin(T*2.4)*22;oval(x+d*(46+w),y-74,24,17,dark(vai,.2));oval(x+d*(46-w),y+74,24,17,dark(vai,.2));if(vien)dot(x,y,88,dark(mu,.25));dot(x,y,58,mu)};
  const dv=s.t*10;nhin(900+dv,650,CAMB,XB,1);dot(900+dv,650,24,VK);nhin(1030-dv,468,'#5b3bb5','#f0489a',-1,1);ring(1030-dv,468,52,VK,10);
  at(760-dv,380,PI);g.save();fade(.3);oval(-60,40,130,34,'#1b0b3a');g.restore();oval(0,0,84,42,'#f3e6d2');oval(-26,-4,36,28,'#a5633a');dot(92,0,40,'#f3e6d2');dot(80,-20,20,'#a5633a');oval(76,-36,17,26,'#7d4526',.4);oval(76,36,17,26,'#7d4526',-.4);dot(130,0,9,DN);curve(-80,0,-124,20*sin(T*12),-140,34*sin(T*12),'#a5633a',15);done();curve(800-dv,380,890,360,990-dv,420,MD,7);hi('The dog',748-dv,380,150);
  at(1590,760);g.save();fade(.35);at(0,0,.5);box(0,-40,420,80,'#1b0b3a',40);done();g.restore();matDongHo(0,0,150,{h:5,m:22,v:NCD,sec:frac(s.t/8)});done();hi('The time',1590,760,206);
  const y=s.on('The time',.5);if(y>0){g.save();fade(y);for(const[a,b]of[[900+dv,650],[1030-dv,468]]){g.setLineDash([18,14]);g.lineDashOffset=-T*60;line(a,b,1430,740,'#ffffff',6)}g.setLineDash([]);g.restore()}done()},
'nghieng-kim'(s){const a=s.on('your now tilts',.9,.2,inOut),m=s.on('So let us look',2.6,.2,inOut),Y=-3300*m,gx=lerp(960,1500,m);
  // bầu trời thay dần theo độ cao
  bg(mix('#5a3aa0','#0a0628',m),mix('#d765a0','#1a0f4a',m),mix('#ffb27a','#3a1a6e',m));if(m>.35)stars({n:170,seed:21,a:(m-.35)*1.6,dy:Y*.12});
  const gx0=s.on('remember the train',.6,.6)*s.off('When you move',.8,0),gn=s.on('Close by',.9,.1,inOut)*(1-smooth(m*4)),zz=1+.35*gx0+1.05*gn;g.save();g.translate(960,540);g.scale(zz,zz);g.translate(-960,-lerp(lerp(540,640,gx0),790,gn));g.translate(0,-Y);if(m<.6){glow(1500,520,560,'#ffd98a',.6);for(let i=0;i<9;i++){const x=i*230-40,h=430+230*rand(i+2),c=['#e0567a','#2f9ea8','#f08a4a','#7a5cc8'][i%4];box(x,860-h,222,h,c);box(x+186,860-h,36,h,dark(c,.2));poly([[x-14,860-h],[x+111,740-h],[x+236,860-h]],dark(c,.38));for(let r=0;r<4;r++)for(let k=0;k<2;k++)if(860-h+50+r*110<640)box(x+30+k*80,860-h+40+r*110,46,64,(i+r+k)%3?'#ffd98a':'#6fc3e0',6);box(x+16,690,190,170,dark(c,.5),8);box(x+28,704,110,110,'#fff0b8',6)}
    box(-100,860,2200,500,'#5b4a86');box(-100,860,2200,16,'#8f7cc0');for(const[x,y,q]of[[330,980,170],[1560,960,210]]){oval(x,y,q,q*.17,'#c46fae');oval(x+12,y-3,q*.8,q*.11,'#ffb489')}}
  for(let i=0;i<14;i++)cloud(((rand(i)*2300+T*20)%2300)-190,-420-i*105,.8+.9*rand(i+3),mix('#ffd6e2','#8a6ac0',i/14));
  if(m>.3){thienHa(1650,-3080,150,-.5,{});moon(420,-2350,80)}
  // hai lát bây giờ: gần như trùng nhau trên phố, tách xa dần khi lên cao
  const O=[960,770],E=[1650,-3080],ag=atan2(E[1]-O[1],E[0]-O[0]),da=.036*a,LL=4300;for(const[d,c]of[[-1,CAMB],[1,NCS]]){const A=ag+d*da;poly([O,[O[0]+cos(A)*LL,O[1]+sin(A)*LL],[O[0]+cos(ag)*LL,O[1]+sin(ag)*LL]],alpha(c,.3));line(O[0],O[1],O[0]+cos(A)*LL,O[1]+sin(A)*LL,c,20);line(O[0],O[1],O[0]+cos(A)*LL,O[1]+sin(A)*LL,'#ffffff',4)}
  if(m<.6){const dv=s.t*26;ng('la',860-dv,960,1.7,{di:1,dir:-1,sp:.8,look:[.4,0]});choCon(640-dv,975,1.4,{dir:-1,sp:1.6,day:[-126,-24]});ng('ban',1050+dv,985,1.8,{di:1,sp:.8,look:[.5,-.4],mood:.3});dot(960,770,26*a,'#ffffff');glow(960,770,170*a,'#fff6c8',.9)}
  g.restore();
  // lá bài đoàn tàu nhắc lại màn một
  const r=s.on('remember the train',.5,.2,outBack)*s.off('your now tilts',.4,0);if(r>0)la(330,360,1.7*r,-.1+.05*sin(T*3),'tau',{lat:clamp(r*1.2),bong:.3});if(m>.5)motes(30,{c:['#fff',VK],a:.6})},
'tien-nu'(s){const z=s.on('On a dark night',2.2,.4,inOut);bg('#070420','#1b0d4a','#43207a');stars({n:240,seed:33,a:1});
  const k=1-z;g.save();fade(1-.62*z);thienHa(lerp(960,1270,z),lerp(520,250,z),lerp(1050,120,pow(z,.55)),lerp(-.42,-.6,z),{det:.34,xoay:s.t*.05+1});g.restore();if(z>.6)glow(1270,250,110,'#d9d0ff',.55*(z-.6)*2.5);if(k>.02){g.save();fade(k);for(let i=0;i<9;i++){const q=frac(rand(i)+s.t*.06*(1+rand(i+2)));spark(1920*rand(i*3),1080*q,16+14*rand(i+6),'#ffffff',i)}g.restore()}
  const p=s.on('two and a half',.5)*(1-smooth(z*2.5));if(p>0)tag(470,880,'2.5 million light-years',{p,size:66,b:NCD});
  if(z>0){g.save();g.translate(0,(1-z)*760);hills(820,'#1c1550',{amp:50,seed:5});hills(900,'#152052',{amp:36,seed:8});for(let i=0;i<7;i++){const x=80+i*300;poly([[x-34,870],[x,760-40*rand(i)],[x+34,870]],'#120d3c')}box(-100,960,2200,300,'#0f1a40');
    // xe cỏ khô, bạn nằm ngửa chỉ tay
    at(620,985,0,1.15);softShadow(0,60,380,30,.5);for(const x of[-210,190]){dot(x,20,66,'#2a1430');ring(x,20,60,'#8a4b52',11);for(let i=0;i<8;i++){const a=i*PI/4;line(x,20,x+cos(a)*56,20+sin(a)*56,'#8a4b52',7)}dot(x,20,13,VK)}box(-330,-64,640,54,'#7a3b34',8);box(-330,-64,640,14,'#a85a48',6);line(300,-40,430,30,'#7a3b34',16);path('M-320-60C-340-170-220-190-150-176C-80-230 60-220 120-180C220-190 320-150 300-60Z','#c98f3a');path('M-320-60C-340-150-220-176-150-160C-80-210 60-200 120-164C190-170 250-150 270-120C160-150 60-150 20-120C-80-150-220-130-320-60Z','#f0bd58');for(let i=0;i<30;i++){const x=-300+590*rand(i),y=-70-90*rand(i+4);line(x,y,x+30*(rand(i+7)-.5),y-34,i%2?'#ffd884':'#b57a2c',5)}
      at(-120,-196,-1.35);ng('ban',0,190,.92,{look:[.5,-.4],smile:.9,rh:[126,-206],kr:'chi',ar:-.55,lh:[-60,-20]});done();tho(180,-160,.7,{look:[.3,-1],an:0});done();
    grass(1085,'#1a2f5e',{n:70,h:120,seed:3});for(let i=0;i<12;i++){const x=1920*rand(i+5),y=760+240*rand(i+9);glow(x+20*sin(T+i),y+14*cos(T*1.3+i),26,'#d8ff7a',.5+.5*sin(T*2+i*2))}g.restore();
    const w=s.on('your own eyes',.7);if(w>0){ring(1270,250,190*outBack(w),alpha('#ffffff',.8),5);}}}
});
KZ.enter({'man-hai':{type:'wipe',dir:'up',len:.6},'via-he':{type:'zoom',x:960,y:700,len:.8},'cung-bay-gio':{type:'cut'},'tien-nu':{type:'zoom',x:1650,y:320,len:.8}});

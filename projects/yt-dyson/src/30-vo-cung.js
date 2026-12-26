// ===== CHƯƠNG 3: VỎ CỨNG =====
KZ.enter({'nang-vao-trong':{type:'wipe',dir:'left',len:.55},'nghin-lan':{type:'zoom',len:.5,x:1500,y:540},'day-hon':{type:'push',dir:'left',len:.55},'troi':{type:'iris',len:.6},'la-thu-1960':{type:'wipe',dir:'right',len:.55},'roi-ma-truot':{type:'cut'}});
const mui=(x,y,a,L,c=CM,w=22)=>{const u=x+cos(a)*L,v=y+sin(a)*L;arrow(x,y,u,v,c,w,1)};
// quang cảnh bên trong vỏ ốc của chủ thầu: xoáy tường, đèn, ghế
function trongVoOc(){bg('#1a2258');for(let i=9;i>=0;i--){const r=150+i*135;dot(1240,430,r,i%2?'#26306e':'#1f2860');ring(1240,430,r,VG2,i%2?12:26);if(i%2===0)for(let j=0;j<60;j++){const a=j/60*TAU;line(1240+cos(a)*(r-13),430+sin(a)*(r-13),1240+cos(a)*(r-(j%5?3:-13)),430+sin(a)*(r-(j%5?3:-13)),j%5?MUC:DO,4)}}}
KZ.film({
'toi-song-trong-vo'(s){const a=s.at('One solid ball')-.1,b=s.at('Well')-.1,c=s.at('Let me tell you')-.1,t=s.t;
  if(t<b){const k=inCubic(clamp((t-a)/.95)),dx=lerp(860-130*smooth(t/a),0,k),ket=t-a-.95;vuTru({am:.85*(1-.8*smooth(ket/.2)),seed:12});mt(960,540,300,{mat:1,look:[t<a?.4:sin(t*9)*.9,0],mood:t<a?.2:1,smile:t<a?.5:-.4,open:t<a?0:.4});
     const [sx,sy]=ket>0?shake(26*exp(-ket*5)):[0,0];voThep(960-dx+sx,540+sy,430,{nua:'trai',xoay:t*.05});voThep(960+dx+sx,540+sy,430,{nua:'phai',xoay:t*.05});if(k<1&&t>a)mo(.8,()=>poly([[960-dx,110],[960+dx,110],[960+dx,970],[960-dx,970]],'#ffe79a22'));
     if(ket>0){line(960+sx,112+sy,960+sx,968+sy,'#36457d',9);for(let i=0;i<9;i++)dot(960+sx,150+i*98+sy,12,'#dfe8f7');shock(960,540,ket,{r:1100,dur:.7,w:40});dim(.35*smooth(ket/.25))}
     if(t<a)for(const d of[-1,1])for(let i=0;i<5;i++)box(960+d*(dx-120)-(d>0?0:150),200+i*170,150,8,'#dff4ff66',4);vignette(.35)}
  else if(t<c){const u=t-b;const z=lerp(1.35,1.0,outCubic(u/.9));camera(1000,520,z,-.03+.03*u);trongVoOc();
     // cửa ra vào tràn nắng, đèn, ghế, ảnh gia đình
     glow(260,560,520,'#ffd98a',.7);path('M60 900V430Q60 260 220 260Q380 260 380 430V900Z','#ffe9a8');mo(.8,()=>poly([[60,900],[380,900],[900,1300],[-300,1300]],'#ffe9a044'));mt(220,520,70,{});
     box(-300,900,2700,500,'#a2492e');box(-300,900,2700,22,'#e07a45');line(1180,-200,1180,150+6*sin(t*1.5),MUC,8);at(1180,150,.05*sin(t*1.5));glow(0,70,420,'#ffd24a',.65);path('M-90 60Q-70-10 0-10Q70-10 90 60Z',CM);dot(0,62,26,'#fff3b0');done();
     trong(1620,900,0,1,()=>{box(-120,-330,240,330,'#8a3a24',12);for(let i=0;i<3;i++)for(let j=0;j<5;j++)box(-104+j*42,-318+i*104,34,90,[CM,CB,VG,NG2,DO][(i*2+j)%5],4)});


     for(let i=0;i<3;i++){at(560+i*190,300+30*(i%2),.04*(i-1));box(-70,-86,140,172,VG2,8);box(-56,-72,112,144,'#dff4ff',4);trong(-20,50,0,.2+.05*i,()=>sen(0,0,1,{bong:0,t:3}));done()}
     sen(960,925,2.05,{vo:0,look:[.8,.1],smile:.7,lid:.2,mood:-.1});
     at(860,940);for(const x of[-240,190])box(x,-40,34,50,MUC,6);box(-300,-400,200,360,'#9a2f54',70);box(-280,-190,560,160,'#c4456a',46);box(150,-260,140,230,'#e8688a',56);box(-300,-250,120,220,'#e8688a',50);for(let i=0;i<3;i++)dot(-240+0*i,-340+i*44,9,'#7a1f3a');done();
     at(440,890);box(-95,-120,190,14,'#8a3a24',5);box(-70,-110,16,112,'#8a3a24');box(54,-110,16,112,'#8a3a24');box(-24,-182,58,62,KEM,10);ring(38,-152,18,KEM,9);for(let i=0;i<3;i++)mo(.5,()=>curve(-8+i*14,-190,-22+i*14+8*sin(t*3),-220,-6+i*14,-250,'#ffffff',6));done();done();vignette(.35)}
  else{const u=t-c;bg('#ffb52e','#ff7a1f');rays(560,560,{n:18,a:.16,sp:.01});const k=outBack(nhip(u,0,.5));camera(960,540,1+.03*u);
     // thò đầu ra khỏi vỏ, nhìn thẳng tới
     sen(560,1330,3.3,{co:lerp(2.1,.1,k),look:[.6,.3],lid:.32,mood:-.55,smile:.05,open:talk(t,u<1.6?.5:0),tay:[330,-250-30*sin(t*3)],giua:[190,30],rong:20});done();vignette(.22,'#7a2a08')}},
'nang-vao-trong'(s){const b=s.at('while the Sun')-.2,c=s.at('inward')-.15,t=s.t;
  if(t<b){vuTru({am:.35,seed:14,dx:t*6});const [sx,sy]=shake(1.5);
     // Trái Đất và Sao Hỏa lượn vòng, còn vỏ thì đứng im
     const veQ=(lop)=>{for(let i=0;i<2;i++){const R=690+i*190,a=t*(.9-.25*i)+i*2.4;g.beginPath();g.ellipse(960,560,R,R*.27,-.12,lop?0:PI,lop?PI:TAU);pen('#cfe8ff55',4);if((sin(a)>0)===lop){const q=cos(-.12),w=sin(-.12),X=cos(a)*R,Y=sin(a)*R*.27;const x=960+X*q-Y*w,y=560+X*w+Y*q;if(i)sphere(x,y,40,'#e0633a');else earth(x,y,58,{})}}};
     veQ(false);voThep(960+sx,540+sy,350,{});trong(960,540,0,1,()=>{eyes(0,-30,44,{gap:3,look:[sin(t*1.4),.2],mood:.6,lid:.2,lidc:'#8fa0c4',iris:MUC});mouth(0,90,110,{smile:-.25,c:MUC})});
     g.save();g.setLineDash([30,24]);ring(960,540,408,DO,9);g.restore();const e=outBack(nhip(t,.9,1.3));trong(1240,250,0,e,()=>{dot(0,0,62,DO);box(-38,-10,76,20,KEM,6)});veQ(true);vignette(.3)}
  else{const u=t-b,m=t>c?.5*smooth((t-c)/.8):0,[sx,sy]=shake(3+m*22);bg('#7a1f3a','#c4401f');glow(960,540,1100,'#ffb52e',.8);
     camera(960,540,lerp(1.25,1.0,outCubic(u/.8)));const R=700;for(let i=0;i<18;i++){const a=i/18*TAU;poly([[960+cos(a)*180,540+sin(a)*180],[960+cos(a-.05)*R,540+sin(a-.05)*R],[960+cos(a+.05)*R,540+sin(a+.05)*R]],'#ffd35a22')}
     catVo(960+sx,540+sy,R,{d:.2,meo:m*.42});
     mt(960,540,165,{mat:1,smile:.2,mood:.8,look:[sin(t*3),0],ria:0});
     for(let i=0;i<12;i++){const a=i/12*TAU+.13,q=frac(t*.75+i*.31),r=lerp(545,250,q)*(1-m*.12);mo(min(1,sin(q*PI)*1.7),()=>mui(960+cos(a)*r,540+sin(a)*r,a+PI,78+30*m,'#fff3b0',24))}
     // đinh tán bật ra
     if(t>c)for(let i=0;i<22;i++){const a=rand(i)*TAU,v=t-c-.4*rand(i+3);if(v>0){const r=590-v*560*(.5+rand(i+7));if(r>150)trong(960+cos(a)*r,540+sin(a)*r,v*9,1,()=>{box(-7,0,14,34,THEP2,3);oval(0,0,20,12,'#e8f0ff')})}}
     done();vignette(.4,'#3a0a1a')}},
'nghin-lan'(s){const b=s.at('more than')-.1,c=s.at('very strong')-.1,t=s.t,k=t<b?.12*smooth(t/b):.12+.88*outCubic((t-b)/1.6),[sx,sy]=shake(t>b?18*exp(-(t-b)*1.6)+2:1.2),h=lerp(1,.34,k);
  bg('#c4401f','#7a1f3a');for(let i=0;i<10;i++)box(-100+i*220,-50,110,1200,'#a8331f55');
  // cửa sổ nhìn ra cái vỏ đang nhăn
  dot(330,330,250,MUC);clip(()=>g.arc(330,330,222,0,TAU),()=>{g.fillStyle='#12318f';g.fillRect(0,0,700,700);stars({n:200,seed:3});glow(330,330,240,'#ffb52e',.5);voThep(330+sx*.3,330,165,{meo:k*.8,do_:k*.5})});ring(330,330,236,THEP,28);for(let i=0;i<12;i++)dot(330+cos(i/12*TAU)*236,330+sin(i/12*TAU)*236,9,THEP2);
  camera(960,540,1.0+.08*k);at(1090+sx,sy);
   box(-420,-100,130,1300,'#26306e');box(290,-100,130,1300,'#1a2258');box(-420,-100,40,1300,'#3a4690');box(-460,960,920,260,MUC,16);box(-460,960,920,30,'#3a4690',10);
   const y0=lerp(300,628,k);box(-90,-200,180,y0+60,THEP);box(-90,-200,50,y0+60,'#dfe8f7');box(30,-200,60,y0+60,THEP2);for(let i=0;i<12;i++)line(-90,i*60-140+y0*.4%60,90,i*60-140+y0*.4%60,'#8fa0c4',4);box(-260,y0-150,520,150,CM,16);box(-260,y0-150,520,44,'#ffa35a',16);for(let i=0;i<9;i++)poly([[-250+i*60,y0-20],[-220+i*60,y0-20],[-240+i*60,y0-2],[-256+i*60,y0-2]],MUC);
   // thanh thép: bị ép dúm như lon nước
   const n=7,L=[],Rr=[];for(let i=0;i<=n;i++){const y=960-(960-y0)*i/n,b2=k*96*(i%2?1:-.12);L.push([-120-b2,y]);Rr.push([120+b2,y])}poly([...L,...Rr.slice().reverse()],THEP);poly([...L,...L.map(([x,y])=>[x*.55,y]).reverse()],'#dfe8f7');poly([...Rr.map(([x,y])=>[x*.62,y]),...Rr.slice().reverse()],THEP2);for(let i=1;i<n;i++){line(L[i][0],L[i][1],Rr[i][0],Rr[i][1],i%2?'#8fa0c4':'#4d5d8c',6+6*k)}
   const cy=(y0+960)/2;eyes(0,cy-30*h,34,{gap:2.7,look:[sin(t*8)*k,-.6],mood:1,iris:MUC});mouth(0,cy+34*h,70,{smile:-.7,open:.5+.5*k,c:MUC});
   for(let i=0;i<5;i++){const u=t-b-i*.22;if(t>b)burst([-190,190][i%2],lerp(y0,960,rand(i+2)),u,{n:10,r:240,seed:i,size:10})}
  done();
  // đồng hồ lực
  trong(1610+sx*.4,540,0,1.12,()=>{dot(0,0,196,MUC);dot(0,0,172,KEM);g.beginPath();g.arc(0,0,146,PI*.75,PI*1.5);pen(NG,26);g.beginPath();g.arc(0,0,146,PI*1.5,PI*1.85);pen(VG,26);g.beginPath();g.arc(0,0,146,PI*1.85,PI*2.25);pen(DO,26);const q=PI*.75+(t<b?.2+.9*smooth(t/b):1.1+14*outCubic((t-b)/2.6)+.12*sin(t*40));line(-cos(q)*36,-sin(q)*36,cos(q)*132,sin(q)*132,DO,16);dot(0,0,24,MUC)});
  done();if(t>b+.25)tag(1590,900,'> 1,000×',{p:nhip(t,b+.25,b+.6),size:104,b:VG,c:MUC,r:-.05});vignette(.3,'#3a0a1a')},
'day-hon'(s){const b=s.at('Thicker is also')-.1,c=s.at('It crumples')-.05,d=s.at('I have explained')-.2,t=s.t;
  if(t<c){ // sát mép vỏ, từng lớp thép bay vào ốp chồng lên nhau, rồi cả khối bị kéo về phía Mặt Trời
     const n=4,tg=i=>.05+i*(b-.1)/n,nang=smooth((t-b)/.9),k=t/c;let rg=0;for(let i=1;i<=n;i++){const v=t-tg(i-1)-.32;if(v>0)rg+=16*exp(-v*9)}const [sx,sy]=shake(rg+nang*7);vuTru({c:['#5a1f4a','#b8371f','#ff8a2e'],am:.5,ax:960,ay:0,seed:16,l:.05});
     camera(960+sx,lerp(560,600,k)+sy,lerp(1.16,.96,k),-.02);const cy=-760-0,R=1300+ -nang*0;mt(960,-60,330,{mat:1,ria:1,look:[0,.9],mood:.4,smile:.1});
     const vo=(r,w,cc)=>{ring(960,cy,r,dark(cc,.3),w+10,.12*PI,.88*PI);ring(960,cy,r,cc,w,.12*PI,.88*PI);ring(960,cy,r-w*.3,lite(cc,.35),w*.16,.12*PI,.88*PI)};
     for(let i=n;i>=0;i--){const v=i?nhip(t,tg(i-1),tg(i-1)+.32):1;if(v<=0)continue;const r=1290+i*74+(1-inCubic(v))*620-nang*46;vo(r,64,[THEP,'#8fa3cf','#b9a4d6','#7fb6d0','#d0a48f'][i]);for(let j=0;j<25;j++){const a=PI*(.16+.68*j/24);dot(960+cos(a)*r,cy+sin(a)*r,9,'#36457d')}}
     for(let i=1;i<=n;i++){const v=t-tg(i-1)-.32;if(v>0&&v<.5)for(let j=0;j<7;j++){const a=PI*(.24+.52*j/6),r=1290+i*74-34;burst(960+cos(a)*r,cy+sin(a)*r,v,{n:7,r:150,seed:i*9+j,size:9,dur:.45})}}
     if(nang>0)for(let j=0;j<9;j++){const a=PI*(.24+.52*j/8),q=frac(t*1.5+j*.37),r=1190-q*170;mo(sin(q*PI)*nang,()=>mui(960+cos(a)*r,cy+sin(a)*r,a+PI,150,'#fff3b0',44))}
     for(let i=0;i<5;i++)rock(120+i*430,1290-90*rand(i),70,{seed:i,c:'#5a3a6a',rot:t*.3});done();vignette(.34,'#3a0a1a')}
  else if(t<d){const u=t-c,k=outBack(nhip(u,.05,.5)),e=smooth((u-.75)/.55),[sx,sy]=shake(26*exp(-u*3.4));vuTru({c:['#0b1a66','#2a3f9e','#6a3a8a'],am:.7,seed:17});camera(960+sx,540+sy,1.05-.05*smooth(u));
     // lớp dày bẹp; vỏ mỏng trượt tới, bẹp ra đúng hình đó
     dot(960,540,300,'#ff8a2e');catVo(960,540,430,{d:.34,meo:k*.95,c:'#9fb0d6'});mt(960,540,130,{mat:1,quang:0,ria:0,mood:1,smile:-.6,open:.5});for(let i=0;i<16;i++){const a=rand(i)*TAU,q=u*(420+300*rand(i+4));if(u<1.6)trong(960+cos(a)*(330+q),540+sin(a)*(330+q),u*7+i,1,()=>poly([[-20,-12],[22,-8],[12,16]],i%2?THEP:'#dfe8f7'))}
     if(e>0){at(lerp(-560,0,outBack(e)),0);const p=Array.from({length:72},(_,i)=>{const a=i/72*TAU,q=440*(1-.95*(.16*abs(sin(a*3+.7))+.1*abs(sin(a*8+1))));return[960+cos(a)*q,540+sin(a)*q]});poly(p,'#7a4a08',30,true);poly(p,VG,20,true);if(e>=1)mo(.6*(.5+.5*sin(t*9)),()=>poly(p,'#ffffff',8,true));done()}
     done();vignette(.3)}
  else{const u=t-d,px=u*60;bg('#ffc52e','#ff9a3d');glow(960,300,900,'#fff3b0',.7);for(let i=0;i<9;i++){const x=i*300-frac(px*.4/300)*300;box(x,120,190,500,'#ffb01f',14);box(x+24,150,142,200,'#ffe29a',10)}box(-20,900,1960,300,'#c4561f');box(-20,900,1960,20,'#ffd968');for(let i=0;i<16;i++)box(i*150-frac(px/150)*150,930,90,14,'#e8762e',6);
     // quầy của chủ thầu và hàng khách, ai cũng ôm một cái vỏ bẹp
     for(let i=7;i>=0;i--){const x=1080+i*235-px*.75,cc=['#f2557c','#6a4fd8','#2fae74','#e0633a'][i%4],h=300+100*rand(i+4),nh=7*sin(t*3+i*1.7);if(x>2150)continue;at(x,930+nh);softShadow(0,-4,110,16,.35);if(i%3===0){blob(0,-h*.55,h*.5,cc,{seed:i,sy:1.15});for(const q of[-1,1])curve(q*40,-h*1.02,q*70,-h*1.25,q*56,-h*1.35,cc,14)}else if(i%3===1)path(`M-90 0V${-h*.8}Q-90 ${-h*1.15} 0 ${-h*1.15}Q90 ${-h*1.15} 90 ${-h*.8}V0Q45-30 0 0Q-45-30-90 0Z`,cc);else{box(-86,-h,172,h,cc,44);line(0,-h,0,-h-50,cc,10);dot(0,-h-56,16,CB)}
       eyes(-6,-h*.72,20,{gap:2.6,look:[-.8,.1],mood:.6});mouth(-8,-h*.55,38,{smile:-.3});voThep(-40,-h*.26,72,{xoay:i*.3,meo:.75});curve(80,-h*.4,60,-h*.05,0,-h*.12,dark(cc,.2),20);done()}
     box(-60,700,620,420,CB,20);box(-60,700,620,40,'#4f7df0',20);sen(230,712,1.5,{look:[.9,.15],lid:.5,mood:-.2,smile:-.12,bong:0,open:talk(t,.5),tay:[330,-60-20*sin(t*4)],giua:[200,20]});vignette(.2,'#7a2a08')}},
'troi'(s){const b=s.at('Now problem two')-.1,c=s.at('the pulls cancel')-.15,d=s.at('Nothing keeps')-.1,t=s.t;
  bg('#083a5a','#0d6f7f','#3ac0a8');luoi({a:.08,c:'#ffffff'});stars({n:90,seed:21});
  const k=smooth(t/s.d),k3=smooth((t-d)/1.1),z=lerp(lerp(1.0,1.1,k),1.75,k3);camera(960,lerp(560,440,k3),z,.02*sin(t*.4));const R=560,cy=430,ng=.32,M='#ffd35a';
  // nửa cầu cắt ngang nhìn từ trên: thành trong, Mặt Trời, thành ngoài
  softShadow(960,1050,560,50,.35);g.beginPath();g.ellipse(960,cy,R+34,(R+34)*ng,0,0,TAU);fill('#e89a12');
  clip(()=>g.ellipse(960,cy,R,R*ng,0,0,TAU),()=>{g.fillStyle=vgrad(cy-R*ng,cy+R*ng,'#6a3a1a','#c97d0c');g.fillRect(300,100,1400,700);for(let i=0;i<9;i++){g.beginPath();g.ellipse(960,cy+30+i*30,R*(1-i*.035),R*ng*(1-i*.03),0,PI,TAU);pen('#ffe28a44',5)}});
  const dr=t>d?[34*sin((t-d)*1.7),-16*sin((t-d)*2.3)]:[0,0],sy=cy-40+10*sin(t*1.6);
  if(t>=b&&t<c+1.6)for(let i=0;i<8;i++){const j=i%4,off=smooth((t-c-.18*j)/.3),a=i/8*TAU+PI/8,q=.5+.5*sin(t*5+j),X=960+cos(a)*(330+20*q),Y=sy+sin(a)*(330+20*q)*.5;mo(1-off,()=>mui(X,Y,atan2(sin(a)*.5,cos(a)),118,i<4?'#fffbe0':'#9fe6ff',26));if(off>0&&off<1)burst(X,Y,off*.5,{n:8,r:90,seed:i,size:9,dur:.5})}
  mt(960+dr[0],sy+dr[1],150,{mat:1,ria:0,look:[t>d?sin(t*2):.2,.2],mood:t>d?.9:.1,smile:t>d?-.1:.6});
  clip(()=>{g.rect(0,cy,W,900)},()=>{g.beginPath();g.moveTo(960-R-34,cy);g.bezierCurveTo(960-R-34,cy+R*1.02,960+R+34,cy+R*1.02,960+R+34,cy);g.ellipse(960,cy,R,R*ng,0,0,PI);g.closePath();fill('#ffc52e');clip(()=>{g.moveTo(960-R-34,cy);g.bezierCurveTo(960-R-34,cy+R*1.02,960+R+34,cy+R*1.02,960+R+34,cy);g.ellipse(960,cy,R,R*ng,0,0,PI);g.closePath()},()=>{oval(760,cy+260,300,230,'#ffdf7a',-.3);path(`M1150 ${cy}Q1500 ${cy+200} 1100 1100H1700V${cy}Z`,'#e89a12');for(let i=1;i<4;i++){g.beginPath();g.ellipse(960,cy+i*95,R*(1.02-i*.1),R*ng*(1-i*.1),0,0,PI);pen('#b8740c66',6)}for(let i=-3;i<=3;i++)curve(960+i*170,cy+R*ng*sqrt(max(0,1-(i*.3)**2)),960+i*150,cy+330,960+i*50,cy+440,'#b8740c55',6);for(let i=0;i<3;i++){const q=frac(t*.25+i*.33);mo(sin(q*PI),()=>spark(560+i*260,cy+230+60*(i%2),40,'#ffffff',q))}})});
  g.beginPath();g.ellipse(960,cy,R+17,(R+17)*ng,0,0,PI);pen('#fff0b0',12);
  done();sen(230,1070,1.0,{look:[.9,-.6],mood:t<b?.7:-.2,lid:t<b?.05:.3,smile:.1});if(t<b)for(let i=0;i<7;i++)spark(500+i*160,860+60*sin(i*2),22+10*sin(t*6+i),'#ffffff',t);vignette(.28,'#04203a')},
'mot-cu-huych'(s){const b=s.at('bumps')-.02,c=s.at('and it starts')-.05,d=s.at('meets the Sun')+.05,t=s.t;
  if(t<c){const roi=t-b;vuTru({seed:23,am:.25,dx:t*120});const q=clamp(t/b),X=roi<0?lerp(60,730,q*q*.5+q*.5):730-roi*330,Y=roi<0?lerp(140,470,q):470-roi*160,[sx,sy]=roi>0?shake(18*exp(-roi*5)):[0,0];camera(lerp(900,1010,q),540,lerp(1.18,1,q));
     const dx=roi>0?26*(1-exp(-roi*3)):0;glow(1310,540,600,'#ffb52e',.25);voThep(1310+dx+sx,540+sy,470,{c:'#ffcf5a'});if(roi>0){for(let i=0;i<4;i++)shock(846,470,roi-i*.12,{r:420,dur:.8,w:22,c:'#fff3b0'})}
     at(X,Y,roi<0?.3:.3+roi*4);if(roi<0){for(let i=0;i<3;i++)poly([[0,-54+i*16],[0,54-i*16],[-760-i*120,-30+12*sin(t*9+i)]],hgrad(-820,0,'#9fe6ff00',['#4fb8ff','#9fe6ff','#ffffff'][i]))}glow(0,0,150,'#9fe6ff',.7);rock(0,0,62,{c:'#c9e6ff',seed:3});eyes(10,-8,14,{gap:2.6,look:[.9,.1],mood:roi>0?.9:-.5,iris:MUC});mouth(12,22,24,{smile:roi>0?-.4:.5});done();if(roi>0)burst(846,470,roi,{n:20,r:280,c:['#ffffff','#9fe6ff','#ffe79a']});done();vignette(.3)}
  else{const u=t-c,D=max(.6,d-c),q=clamp(u/D),X=lerp(960,960+412,q*q*.5+q*.5),cham=t-d;bg('#0d2a6a','#2a3f9e','#c4562f');stars({n:60,seed:2});const [sx,sy]=cham>0?shake(16*exp(-cham*2)):[0,0];camera(lerp(960,820,smooth(q)),540,lerp(1,1.22,smooth(q)));
     mt(700,540,150,{mat:1,mood:lerp(.2,1,q),smile:lerp(.3,-.6,q),open:q>.7?.5:0,look:[-lerp(.2,1,q),0]});at(X+sx,540+sy);catVo(0,0,590,{d:.07,c:'#ffcf5a'});done();
     // vách trái áp vào Mặt Trời: đỏ lên rồi thủng
     const nx=X-590+20;if(q>.55)glow(nx,540,260*(q-.55)*2.2,'#ff5a1a',.9);if(cham>0){for(let i=0;i<5;i++){at(nx-20,540+(i-2)*58,PI+(i-2)*.16);flame(0,0,.01);poly([[0,-26],[0,26],[-0+520*outCubic(cham/.4),-6*sin(t*30+i)]],['#ff5a1a','#ffb52e','#fff3b0','#ffb52e','#ff5a1a'][i]);done()}for(let i=0;i<12;i++){const w=frac(cham*1.1+rand(i));dot(nx-w*420,540+(rand(i+3)-.5)*340+w*w*220,20*(1-w)+4,i%2?'#ffc52e':'#ff6a1f')}}
     // vệt trôi
     for(let i=0;i<6;i++)mo(.35*(1-q)+.1,()=>box(X-620-i*30,240+i*120,-90-60*rand(i),6,'#ffffff'));done();vignette(.32)}},
'la-thu-1960'(s){const b=s.at('wrote the same')-.2,c=s.at('A solid shell')-.25,t=s.t;
  if(t<c){const k=smooth(t/c),z=lerp(1.0,1.42,k);bg('#24183f','#3a2450');camera(lerp(960,1000,k),lerp(540,690,k),z);
     box(-200,-100,2400,1000,'#3f2a55');for(let i=0;i<24;i++)box(-200+i*100,-100,4,1000,'#4a3363');
     box(1180,60,560,560,'#5a3f2a',10);clip(()=>g.rect(1204,84,512,512),()=>{g.fillStyle=vgrad(84,596,'#0d1650','#2a3f9e');g.fillRect(1200,80,520,520);for(let i=0;i<50;i++)dot(1204+rand(i)*512,84+rand(i+60)*512,1.5+2.5*rand(i+9)*(.6+.4*sin(t*2+i)),'#ffffff');moon(1580,200,54);for(let i=0;i<6;i++)tree(1220+i*100,640,.7+.4*rand(i),{c:'#1a2466',tr:'#121a4a',seed:i})});box(1452,84,16,512,'#5a3f2a');box(1204,330,512,14,'#5a3f2a');
     for(let r=0;r<3;r++){box(120,150+r*190,620,16,'#5a3f2a');for(let i=0;i<13;i++){const h=100+50*rand(i+r*9);box(140+i*45,150+r*190-h,32+8*rand(i),h,['#c4456a','#2f6a9a','#c98a2e','#3f7a6a','#7a5aa8'][(i+r)%5],3)}}
     // đèn bàn
     glow(620,640,640,'#ffd98a',.55);box(-200,860,2500,400,'#7a4a2a');box(-200,860,2500,22,'#a8683a');box(560,560,14,300,MUC);path('M480 590Q500 470 567 470Q634 470 654 590Z','#2fae74');oval(567,592,84,13,'#fff3b0');oval(567,862,80,14,MUC);
     // máy chữ + giấy, bóng lưng người
     const go=t>b?abs(sin(t*13)):0;box(760,770,440,110,'#1f2a4a',22);box(790,700,380,90,'#2f3d6a',18);box(850,520-60*smooth((t-b)/3),260,240,KEM,4);for(let i=0;i<5*smooth((t-b)/3)+1;i++)box(880,560-60*smooth((t-b)/3)+i*30,150+50*rand(i),9,'#b9a77a',4);for(let i=0;i<12;i++)dot(800+i*33,838+(i%3===floor(t*12)%3?6*go:0),11,'#dfe8f7');
     const S='#150d2a',ty=6*go;path('M700 1200C690 940 800 830 980 826C1160 830 1270 940 1260 1200Z',S);oval(980,690,104,126,S);path('M870 670Q880 540 980 540Q1080 540 1090 670Q1060 590 980 590Q900 590 870 670Z','#24183f');box(940,790,80,60,S);limb(770,960,830,850+ty,110,90,1,S,54);limb(1190,960,1130,850-ty+6,110,90,-1,S,54);curve(884,620,850,760,740,900,'#ffd98a66',7);
     done();tag(300,170,'1960',{p:nhip(t,s.at('nineteen')-.1,s.at('nineteen')+.3),size:90,b:KEM,c:MUC,r:-.05});vignette(.45,'#0d0820')}
  else{const u=t-c;bg('#e6cf9a');camera(960,540,1.04+.03*u,-.03);box(-200,-200,2400,1500,KEM);for(let i=0;i<22;i++)box(130,60+i*52,640+260*rand(i),0,'#0000');
     for(let i=0;i<5;i++)box(170,130+i*56,520-90*rand(i),13,'#cdb98c',6);for(let i=0;i<4;i++)box(170,760+i*56,480-120*rand(i+7),13,'#cdb98c',6);
     // hình vẽ mực: vỏ cầu quanh Mặt Trời, rồi bị gạch
     const X=1220,Y=430;dot(X,Y,70,'#24183f22');ring(X,Y,70,'#24305e',9);for(let i=0;i<10;i++){const a=i/10*TAU;line(X+cos(a)*88,Y+sin(a)*88,X+cos(a)*114,Y+sin(a)*114,'#24305e',8)}ring(X,Y,270,'#24305e',13);ring(X,Y,300,'#24305e',9);for(let i=0;i<24;i++){const a=i/24*TAU;line(X+cos(a)*270,Y+sin(a)*270,X+cos(a)*300,Y+sin(a)*300,'#24305e',6)}
     const g1=outCubic((u-.7)/.35),g2=outCubic((u-1.05)/.35);if(g1>0)line(X-300,Y-270,X-300+600*g1,Y-270+540*g1,DO,30);if(g2>0)line(X+300,Y-270,X+300-600*g2,Y-270+540*g2,DO,30);
     const S='mechanically impossible',n=floor(clamp((t-s.at('mechanically')+.1)/1.05)*S.length);if(n>0){box(700,830,1050,150,'#fffaf0',8);const cw=measure(S,76,700)*n/S.length;g.save();g.beginPath();g.rect(730,840,10+cw,130);g.clip();text(740,905,S,76,{c:MUC,w:700,align:'left',qa:n===S.length});g.restore();if(n<S.length)box(740+cw+8,865,34,80,MUC)}
     const hy=g2<1&&g1>0?[X-300+600*(g2>0?1-g2:g1),Y-270+540*(g2>0?g2:g1)]:[1720,300+20*sin(t*2)];at(hy[0],hy[1],.5);poly([[0,0],[18,-50],[-18,-50]],KEM);poly([[0,0],[8,-20],[-8,-20]],DO);box(-19,-420,38,372,DO,4);box(-19,-420,12,372,'#ff8a7a',4);done();
     done();vignette(.3,'#5a3a1a')}},
'bay'(s){const b=s.at('A huge crowd')-.15,t=s.t,v=s.at('swarm')-.1;
  if(t<b){const u=t-v,k=u<0?0:outCubic(u/1.5);vuTru({am:.55+.3*k,seed:31});if(u<0){const [sx,sy]=shake(3+8*clamp(t/v));camera(960,540,1+.1*t/v);voThep(960+sx,540+sy,400,{xoay:t*.05});for(let i=0;i<9*clamp(t/v);i++){const a=i*2.4,r1=40+rand(i)*160;g.beginPath();g.moveTo(960+cos(a)*r1,540+sin(a)*r1);for(let j=1;j<5;j++)g.lineTo(960+cos(a+.18*sin(j*3+i))*(r1+j*52),540+sin(a+.18*sin(j*3+i))*(r1+j*52));pen('#fff3b0',9)}done()}
     else{camera(960,540,1.1-.1*k);bay(960,540,430,{lop:'sau',n:170,p:k,r:20});mt(960,540,210,{ria:0});bay(960,540,430,{n:170,p:k,r:20});for(let i=0;i<120;i++){const a=rand(i)*TAU,q=.3+rand(i+9),r=(150+260*sqrt(rand(i+4)))*(1+k*2.4*q),X=960+cos(a)*r,Y=540+sin(a)*r*.9;mo(1-smooth((k-.75)/.25),()=>tam(X,Y,26+50*k*rand(i+2),{rot:a+u*2*(rand(i)-.5),ng:.35+.6*abs(sin(u*3+i)),mau:i%2,sang:.6,xoay:i,chan:0}))}shock(960,540,u,{r:1200,dur:.9,w:50});done()}vignette(.3)}
  else{const u=t-b;vuTru({am:.8,ax:1240,ay:430,seed:33,dx:u*260,dy:u*30});at(960,540,-.08+.03*u);g.translate(-960,-540);bay(1240,430,560,{lop:'sau',n:220,r:15,vanh:6});mt(1240,430,170,{});bay(1240,430,560,{n:220,r:17,vanh:6});
     // bay xuyên bầy: tấm lướt qua ống kính
     for(let i=0;i<16;i++){const q=frac(rand(i)+u*.19),z=pow(q,2.6),a=rand(i+5)*TAU,X=1100+cos(a)*(240+1500*z),Y=470+sin(a)*(170+1150*z);mo(min(1,q*4),()=>tam(X,Y,16+330*z,{rot:.3*sin(i)+u*.12,ng:.42+.3*rand(i+3),xoay:i+u*.3,mau:i%3===0,sang:.35+.5*(X>1240?0:1)}))}done();vignette(.36)}},
'roi-ma-truot'(s){const b=s.at('Each piece')-.2,c=s.at('Falling is free')-.2,t=s.t;
  if(t<b){vuTru({am:.8,ax:300,ay:200,seed:41,dx:-t*300});mt(260,180,240,{});for(let i=0;i<5;i++)tam(frac(rand(i)-t*.12)*2300-200,240+rand(i+2)*600,40+50*rand(i+4),{xoay:i,ng:.5,rot:-.2,mau:i%2});
     // tháo dầm, bu lông ném đi
     at(1000,740,-.12+.03*sin(t*2));tam(0,60,560,{ng:.3,sang:.6,mau:1});sen(60,60,1.35,{look:[.8,.1],smile:.5,lid:.2,bong:0,tay:[360,-190-40*sin(t*5)],giua:[260,-40]});done();
     for(let i=0;i<9;i++){const q=t*1.1-i*.13;if(q>0){at(1480+q*300+i*20,470-q*560+q*q*420,q*5+i);if(i%3===0){box(-110,-14,220,28,THEP,3);box(-110,-14,220,9,'#dfe8f7',3)}else{box(-9,0,18,46,THEP2,3);poly([[-24,-12],[-12,-24],[12,-24],[24,-12],[24,4],[-24,4]],THEP)}done()}}vignette(.3)}
  else if(t<c){const u=t-b,m=s.at('and keeps missing')-.1;vuTru({seed:43,am:.35});camera(960,540,1.0+.02*u);const X=960,Y=570,R=345,a=-2.5+u*1.25;mt(X,Y,150,{mat:1,look:[cos(a),sin(a)],smile:.5});
     ring(X,Y,R,'#cfe8ff33',5);ring(X,Y,R,VG,10,-2.5,a);const px=X+cos(a)*R,py=Y+sin(a)*R;
     // đường rơi thẳng (nét đứt) và đường trượt thật
     g.save();g.setLineDash([20,18]);line(px,py,X+cos(a)*160,Y+sin(a)*160,CM,9);g.restore();mui(px+(X-px)*.1,py+(Y-py)*.1,atan2(Y-py,X-px),120,CM,20);if(t>m-.2)mui(px,py,a+PI/2,190*outCubic((t-m+.2)/.4),VG,20);
     for(let i=0;i<26;i++){const q=i*2.4+t*.35,r=560+rand(i)*300;tam(X+cos(q)*r,Y+sin(q)*r*.9,18+16*rand(i+3),{xoay:i,ng:.6,rot:q,mau:i%2,chan:0})}
     at(px,py,a+PI/2,.6);tam(0,0,190,{ng:.34,mau:1,sang:.7});sen(10,0,.72,{bong:0,look:[1,0],smile:.8,lid:.1});done();done();vignette(.3)}
  else{const u=t-c;vuTru({c:['#1c3fb8','#6a3aa0','#ff8a3a'],am:.6,ax:300,ay:900,seed:45,dx:-t*600});mt(180,1000,330,{ria:0});speedLines({n:26,a:.35,sp:2.6,ang:.06,c:'#fff3b0'});for(let i=0;i<5;i++){const q=frac(t*.5+i*.2);tam(lerp(2200,-300,q),160+150*i,40+30*rand(i),{xoay:i,ng:.5,mau:i%2})}camera(960,540,1.02,-.05+.02*sin(u*2));sen(700,1160,2.35,{look:[.9,-.1],smile:1,open:.35,shut:undefined,lid:.35,mood:.1,cao:1.03});for(let i=0;i<3;i++){const q=sin(t*7+i)*16;curve(890-i*6,935+i*14,760,900+q+i*16,640-30*i,960+q*1.6+i*18,i%2?'#b8331f':DO,34)}tam(800,1300,900,{ng:.2,mau:1,sang:.8,chan:0});done();vignette(.28)}}
});

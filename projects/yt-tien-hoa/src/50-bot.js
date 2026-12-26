// ===== CHƯƠNG 5: bớt đi cũng là tiến hóa. Cá gai cởi giáp, cá hang mất mắt =====
// cá gai nhìn ngang, đầu hướng +x. giap 0..1 số tấm giáp còn lại, gai = gai lưng
function caGai(x,y,s,o={}){const {dir=1,giap=1,gai=1,look=[.4,0],mood=0,t=T,i=0,r=0,c='#5fa8c0',lid=0,open=0}=o,w=sin(t*8+i);at(x,y,r,s*dir,s);
  at(-196,0,.22*w);path('M8-10C-20-16-60-66-84-60C-66-20-66 20-84 60C-60 66-20 16 8 10Z','#ff9a6a');for(let k=-1;k<2;k++)line(0,k*4,-66,k*34,'#d9705a',4);done();
  if(gai)for(const[a,b,h]of[[36,-66,62],[-16,-68,58],[-70,-52,38]]){path(`M${a+14} ${b+8}Q${a-6} ${b-h*.5} ${a-22} ${b-h}Q${a-12} ${b-h*.3} ${a-16} ${b+10}Z`,'#fff0d0')}path('M-86-46C-110-86-150-70-166-30Z','#ff9a6a');path('M-70 50C-100 86-140 66-160 28Z','#ff9a6a');
  path('M168 6C140-56 60-84-30-68C-110-54-170-22-206-6V8C-160 30-90 66-10 66C80 66 146 50 168 6Z',c);path('M168 6C120 34 0 34-206 4V8C-160 30-90 66-10 66C80 66 146 50 168 6Z','#e8f4e0');path('M150-22C110-66 40-78-30-66C20-60 90-52 150-22Z',lite(c,.35));
  // tấm giáp xương
  for(let k=0;k<13;k++){const u=k/12,on=clamp(giap*13.5-k);if(on<=0)continue;const X=66-u*250,h=(1-pow(u,1.6))*44+9;g.save();fade(on);path(`M${X+11} ${-h}Q${X+18} 0 ${X+8} ${h*.9}L${X-13} ${h*.72}Q${X-4} 0 ${X-12} ${-h*.8}Z`,k%2?'#f3e6c8':'#dccaa2');path(`M${X+11} ${-h}Q${X+16} ${-h*.5} ${X+13} ${-h*.1}L${X+3} ${-h*.1}Q${X+4} ${-h*.5} ${X-2} ${-h*.9}Z`,'#fffaf0');dot(X+3,h*.45,3.4,'#a88a5a');g.restore()}
  curve(82,-50,62,2,84,50,dark(c,.35),6);at(56,22,.4+.3*sin(t*10+i));path('M0 0C-22 8-58 26-60 44C-30 48 0 30 6 8Z','#ffb98a');done();
  eye(118,-14,19,{look,lid,lidc:dark(c,.25),mood,iris:'#1b2a4a'});if(mood)line(98,mood<0?-46:-42,138,mood<0?-34:-48,dark(c,.5),7);if(open>0)oval(163,12,9,12*open+3,'#4a1a3a');else curve(168,8,152,18,138,16,dark(c,.5),5);done()}
function caHang(x,y,s,o={}){const {dir=1,t=T,i=0,mat=0,r=0}=o,w=sin(t*6+i);at(x,y,r,s*dir,s);at(-150,0,.25*w);path('M6 0C-40-20-70-70-96-62C-74-20-74 20-96 62C-70 70-40 20 6 0Z','#ffc0b8');done();path('M-20-64C-50-120-90-104-96-50Z','#ffc0b8');path('M-20 58C-40 96-84 90-90 40Z','#ffb0aa');path('M172 6C150-60 60-84-20-72C-100-58-140-20-160 0C-130 34-70 68 10 68C100 66 152 46 172 6Z','#ffd6cc');path('M172 6C110 36 0 34-160 0C-130 34-70 68 10 68C100 66 152 46 172 6Z','#ffb8b0');path('M140-32C100-68 30-76-20-68C30-60 90-54 140-32Z','#fff0ea');for(let k=0;k<6;k++)curve(20-k*22,-34,10-k*22,0,20-k*22,32,'#ff9a9a66',5);curve(70,-52,48,4,72,50,'#ff9a9a',6);at(50,20,.4+.3*sin(t*9+i));path('M0 0C-22 8-52 24-56 42C-26 46 0 28 6 8Z','#ffe6de');done();
  if(mat>0)eye(116,-16,20*mat,{look:[.3,0]});if(mat<1){g.save();fade(1-mat);oval(116,-16,21,17,'#ffe0d8');curve(100,-12,116,-4,132,-12,'#ff9a9a',5);g.restore()}curve(170,10,150,24,134,18,'#d9707a',6);for(let k=0;k<4;k++)dot(140-k*12,28+k*4,3,'#ff9a9a');done()}
function dayNuoc(c1,c2,c3,o={}){bg(c1,c2,c3);lightShafts({n:7,c:o.l||'#e8fff0',a:o.a??.16,h:1000,lean:220})}
const rong=(x,y,s,c,i=0)=>{at(x,y,0,s);for(let k=0;k<4;k++){const q=duong([[k*26-40,0],[k*26-40+20*sin(T*1.2+i+k),-90],[k*26-40+34*sin(T*1.2+i+k+.7),-190],[k*26-40+46*sin(T*1.2+i+k+1.4),-280-20*k]],6);dai(q,u=>15*(1-u)+3,k%2?c:dark(c,.2))}done()};
function giapRoi(x,y,s,r,i=0){at(x,y,r,s);path('M-26-46Q-8 0-24 44L10 54Q28 0 14-56Z',i%2?'#f3e6c8':'#dccaa2');path('M-20-42Q-6-10-10 0L22 0Q24-30 14-56Z','#fffaf0');dot(2,28,5,'#a88a5a');done()}
KZ.enter({'ca-giap':{type:'wipe',dir:'up',len:.7},'hang-toi':{type:'iris',x:960,y:560,len:.7},'den-phong-trong':{type:'zoom',x:1130,y:520,len:.7},'khong-muon':{type:'flash',len:.4,c:'#0d0524'}});
KZ.film({
'ca-giap'(s){const t=s.t,A=s.on('This little fish',1.2,.35,inOut),D=s.on('In the ocean',.9,.2,inOut),b=s.hit('bony armor'),z=lerp(lerp(4.6,1.35,A),1.0,D);
  dayNuoc('#4fc0d0','#1f7fa8','#124a7a');camera(lerp(lerp(780+70*t,1010,A),lerp(1010,960,D),A),lerp(lerp(505,540,A),540,D),z);
  g.save();fade(.5);hills(900,'#1a6a94',{amp:60,seed:4});g.restore();for(let i=0;i<5;i++)rong(120+i*430,1110,1.1+.3*(i%2),i%2?'#2f8a7a':'#1f6a7a',i);path('M-300 1010Q960 950 2220 1010V1400H-300Z','#e0c890');for(let i=0;i<20;i++)oval(2200*rand(i)-100,1040+90*rand(i+5),20+16*rand(i),9,i%2?'#c9a870':'#fff0c8');
  bubbles(16,{c:'#e8ffff',a:.45});
  // cá lớn lao tới cắn, gãy răng, bỏ đi
  const xa=b<.02?lerp(2700,1505,inCubic(clamp((b+.9)/.9))):lerp(1505,2900,outCubic((b-.55)/1.4)),cn=b>0?exp(-b*6):0,rx=960-60*cn,ry=540+10*sin(t*2);
  if(D>0){const lui=b>.55;at(xa,540+24*sin(t*3),.05*sin(t*9)*(b>0&&b<.5?3:1),lui?-1:1,1);path('M640 0C700-120 760-190 830-200C800-80 800 90 830 210C760 190 700 120 640 0Z','#5b3a8a');path('M-60-40C60-260 420-280 680 0C420 280 60 260-60 70L40 20Z','#7a4fb0');path('M680 0C420 280 60 260-60 70L40 20C260 90 480 80 680 0Z','#d8c4f0');path('M300-206C340-330 440-320 520-250L470-130Z','#5b3a8a');const ha=b<0?.9:lerp(.2,.7,clamp(b*3));path(`M-60-40L130 ${10}L-60 70Q-20 16-60-40Z`,'#3a1040');for(let k=0;k<4;k++){if(b<0||k%2){poly([[-52+k*42,-34+k*10],[-34+k*42,-28+k*10],[-46+k*42,2+k*6]],'#fff');poly([[-52+k*42,66-k*12],[-34+k*42,60-k*12],[-46+k*42,32-k*6]],'#fff')}}eye(150,-90,38,{look:b>0?[-.2,.5]:[-.7,.3],lid:b>0?0:.35,lidc:'#5b3a8a',mood:1});if(b<=0)line(96,-150,196,-112,'#3a1f5a',14);done()}
  caGai(rx,ry,2.3,{giap:1,look:b>-.6&&D>0?[.8,-.1]:[.3+.3*sin(t),0],lid:b>.5?.4:.05,mood:b>-.9&&b<.1?1:0,r:.03*sin(t*2)-.08*cn});
  if(b>0){shock(1360,540,b,{r:420,c:'#fff6c8',w:34});for(let i=0;i<5;i++){const v=b;at(1370+(i-2)*60*v*2,500-260*v*(1-.4*i/5)+420*v*v,v*9+i);poly([[-12,-18],[12,-18],[0,24]],'#ffffff');done()}burst(1360,540,b,{n:14,r:360,size:15,dur:.6})}
  done();vignette(.3,'#0a2a4a')},
'ho-alaska'(s){const t=s.t,B=s.on('In nineteen ninety',.9,.15,inOut),n=s.hit('ninety six percent');
  if(B<1){bg('#8fd8f0','#d8f3e8','#fff0c8');camera(lerp(900,1010,t/4),540-1200*0,1.06+.02*t);sun(420,170,70,{halo:2});clouds(4,{y0:70,y1:200,s:.6});peaks(470,'#6a7ab0',{n:5,h:330,seed:6});peaks(480,'#4f8a7a',{n:8,h:130,snow:null,seed:3});for(let i=0;i<22;i++)tree(-60+i*96,500,.42+.12*(i%3),{kind:'pine',c:i%2?'#2f7a5a':'#3f9a6a',seed:i});
    // mặt cắt hồ, suối đổ vào bên trái
    box(-200,492,2400,900,vgrad(492,1080,'#4fb0a0','#1f6a6a','#123f4f'));box(-200,488,2400,10,'#d8fff0');for(let i=0;i<16;i++){const x=frac(rand(i)+t*.02)*2300-150;box(x,510+i*4,90+60*rand(i),4,'#ffffff55',2)}
    path('M-300 1300V620C-60 640 60 700 160 780C400 960 900 990 1300 960C1700 930 1900 860 2220 800V1300Z','#7a6a4a');path('M-300 1300V700C-60 720 60 780 160 850C400 1010 900 1040 1300 1010C1700 980 1900 930 2220 880V1300Z','#5a4a3a');for(let i=0;i<8;i++)rong(420+i*180,1010-20*(i%2),.7+.2*(i%3),i%2?'#3f9a6a':'#2f7a5a',i);
    g.save();fade(.6);for(let i=0;i<7;i++)curve(-200,520+i*16,120,530+i*18,340+40*sin(t+i),560+i*26,'#e8fff8',6);g.restore();
    for(let i=0;i<9;i++){const u=t*.17-i*.075+.12,x=lerp(-260,1700,u),y=570+230*smooth(u*1.5)+46*sin(i*2.1)+14*sin(t*2+i);caGai(x,y,.62+.1*(i%3),{giap:1,i,r:.12*cos(u*4),look:[.6,.2]})}bubbles(12,{c:'#e8fff0',a:.4});done()}
  if(B>0){g.save();g.translate(0,1080*(1-B));g.beginPath();g.rect(0,0,W,H);g.clip();
    // cái vợt nhấc 25 con lên khỏi nước, nhìn từ trên
    bg('#2f8f8a','#1f6f78','#17506a');for(let i=0;i<30;i++){const x=2000*rand(i)-40,y=1080*rand(i+4);curve(x-60,y+6*sin(t*2+i),x,y-12,x+60,y+6*sin(t*2+i),'#ffffff22',6)}camera(lerp(960,900,s.p),540,lerp(1.05,1.0,B)+.04*sin(t*.6));
    const N0=[720,540];line(1090,910,1900,1720,'#b8703a',50);line(1086,900,1890,1704,'#d9904f',18);dot(N0[0]+16,N0[1]+26,560,'#0a2a4455');dot(...N0,540,'#d8f0e0');clip(()=>g.arc(N0[0],N0[1],530,0,TAU),()=>{for(let i=-9;i<10;i++){line(N0[0]+i*60-500,N0[1]-560,N0[0]+i*60+500,N0[1]+560,'#8fc0b0',4);line(N0[0]+i*60+500,N0[1]-560,N0[0]+i*60-500,N0[1]+560,'#8fc0b0',4)}});ring(...N0,540,'#d9904f',34);ring(...N0,548,'#ffc07a',9);
    let q=0;const HG=[4,6,5,6,4];for(let r=0;r<5;r++)for(let c=0;c<HG[r];c++){const i=q++,e=outBack(clamp((s.hit('In nineteen ninety')-.2-i*.03)/.35));if(e<=0)continue;const fl=.08*sin(t*7+i*2);caGai(N0[0]+(c-(HG[r]-1)/2)*168+12*sin(i*3),N0[1]-330+r*165+26*sin(i*2.1),.37*e,{giap:i===17?.12:1,i,r:fl+.5*sin(i*1.7),look:[.3,-.4],dir:r%2?-1:1,mood:.6})}
    if(n>-.1){const k=smooth((n+.1)/.4);bigNumber(1580,430,'96%','',{p:k,size:210,c:'#fff6df'});const k2=outBack(clamp((n-.5)/.4));if(k2>0)caGai(1580,650,.95*k2,{giap:1,i:3,look:[-.3,-.6]})}done();g.restore()}
  vignette(.26,'#0a2a34')},
'coi-giap'(s){const t=s.t,a=s.hit('eleven percent'),B=s.on('Armor seems',.8,.2,inOut),k=s.hit('a lake has'),C=s.on('So the lake',.8,.25,inOut);
  if(B<1){dayNuoc('#8fdcc0','#2f8f8a','#0f4a5a',{a:.22});
    // từ đáy hồ nhìn lên: mặt trời lung linh, từng lứa bơi qua, giáp mỏng dần
    g.save();g.translate(960,120);g.scale(1,.5);glow(0,0,620,'#fff6c8',.9);for(let i=0;i<4;i++)ring(0,0,150+i*110+12*sin(t*3+i),'#ffffff44',12);g.restore();for(const x of[-30,1950])rong(x,1150,2.6,'#1f6a5a',x);for(let i=0;i<6;i++)rong(180+i*320,1180,1.2,'#0f4a4a',i);
    for(let r=0;r<4;r++)for(let i=0;i<5;i++){const gi=r*5+i,u=t*.25+r*-.27+.42,x=lerp(-600,2500,u)+i*210-r*20,y=250+r*165+60*sin(i*1.9);caGai(x,y,.82,{giap:[1,.62,.3,.12][r]*(gi%5===2&&r>1?1.6:1),i:gi,look:[.4,.3],r:-.06})}
    if(a>-.15&&B<.16){g.save();fade(1-B*6);bigNumber(1530,330,'11%','',{p:smooth((a+.15)/.4),size:220,c:'#fff6df'});g.restore()}bubbles(20,{c:'#e8fff0',a:.4})}
  if(B>0&&C<1){g.save();if(B<1){g.beginPath();g.arc(960,540,1200*B,0,TAU);g.clip()}bg('#5fc0a0','#2f8a7a','#1a5a5a');lightShafts({n:5,c:'#fff6c8',a:.14});for(let i=0;i<9;i++)rong(60+i*230,1120,1.4+.5*(i%3),i%2?'#2f7a4a':'#4fa05a',i);path('M-200 960Q960 900 2120 970V1300H-200Z','#6a5a3a');
      const z=smooth((k+.2)/.6);camera(lerp(760,1130,z),lerp(540,600,z),lerp(1.3,1.08,z));
      // giáp là gánh nặng: cá kéo lê, ấu trùng chuồn chuồn chộp gai
      const u=s.hit('Armor seems');caGai(700+16*sin(t*2),500+16*abs(sin(t*3)),1.75,{giap:1,lid:.35,mood:1,look:[.3,.3],r:.07,i:2,open:.4+.4*sin(t*5)});for(let i=0;i<4;i++){const v=frac(t*1.2+i/4);dot(920+40*v,400-90*v+i*8,10*(1-v),'#e8ffff')}
      caGai(1330+(k>.5?80*sin((k-.5)*5)*exp(-(k-.5)):0),430+10*sin(t*3),1.05,{giap:.12,i:5,look:[-.6,.8],mood:k>0?1:0});
      const gr=outBack(clamp((k+.1)/.5));at(1560,lerp(1250,860,gr),-.5,1.15);for(let i=0;i<3;i++)for(const d of[-1,1])limb(d*30+20,-40+i*50,d*150+20,-90+i*90,80,90,d,'#5a4a2a',16);path('M-46-110C-80 0-70 170-10 250C50 170 90 0 56-110Z','#8a7a3f');for(let i=0;i<5;i++)curve(-56+i*3,-10+i*46,5,12+i*46,66-i*3,-10+i*46,'#5a4a2a',7);path('M-70-100C-90-180 100-190 80-100C50-70-40-70-70-100Z','#a8944f');for(const d of[-1,1])eye(5+d*50,-140,30,{look:[-.4,-.6],lid:.3,lidc:'#5a4a2a'});const ch=k>.4?1:.25;limb(5,-110,-90*ch-10,-250*ch-60,130,140,1,'#a8944f',26);poly([[-90*ch-46,-250*ch-60],[-90*ch-60,-300*ch-90],[-90*ch-6,-262*ch-76],[-90*ch+40,-300*ch-90],[-90*ch+26,-250*ch-60]],'#d9c47a');done();done();g.restore()}
  if(C>0){const c=s.hit('took it off');g.save();fade(C);dayNuoc('#2f8f8a','#1a5f70','#0f3a4f',{a:.12});camera(960,lerp(400,560,C),lerp(1.15,1,C)+.03*s.p);for(let i=0;i<7;i++)rong(100+i*300,1000,1.2,'#1f6a5a',i);path('M-200 930Q960 880 2120 940V1300H-200Z','#b89a6a');
      for(let i=0;i<4;i++)caGai(lerp(-300,2100,frac(t*.16+i*.27)),170+80*(i%3),.7,{giap:.1,i,look:[.5,.4]});for(let i=0;i<34;i++){const f=clamp((s.hit('So the lake')+.4-rand(i)*1.4)/1.5),x=120+1700*rand(i+6),y=lerp(-160,915+60*rand(i+9),f);if(f>0)giapRoi(x+40*sin(t*2+i)*(1-f),y,.8,rand(i)*6+(1-f)*t*2,i)}
      // cua mặc thử bộ giáp
      const q=outBack(clamp((c+.7)/.5));at(960,900+(1-q)*300,.04*sin(t*3),1.5);for(const d of[-1,1]){for(let i=0;i<3;i++)limb(d*90,-40+i*14,d*(170+i*20),30-i*4,60,64,d,'#c8412a',14);limb(d*90,-60,d*150,-170+12*sin(t*5+d),70,74,-d,'#e8553c',20);at(d*150,-180+12*sin(t*5+d),d*.4);path('M-34 10C-50-50-10-70 0-34C10-70 50-50 34 10Q0 26-34 10Z','#ff6a4a');done()}path('M-120-30C-120-110 120-110 120-30C90 24-90 24-120-30Z','#e8553c');for(let i=0;i<7;i++)giapRoi(-84+i*28,-66+Math.abs(i-3)*5,.62,(i-3)*.08,i);for(const d of[-1,1]){line(d*30,-100,d*34,-136,'#c8412a',9);eye(d*34,-146,20,{look:[.5*sin(t*1.5),.2]})}mouth(0,-8,34,{smile:.9,open:.2});done();
      done();g.restore()}
  vignette(.3,'#07222e')},
'hang-toi'(s){const t=s.t,L=s.hit('It lost'),v=inOut(t/(s.at('another fish')+.2));
  if(v<1){const k=lerp(1,3.4,inCubic(v));bg('#ffd98a','#ffb27a','#7fc49a');camera(lerp(960,1100,v),lerp(540,600,v),k);sun(360,190,90,{halo:2});for(let i=0;i<4;i++)xuongRong(80+i*170,560,.6,'#5a9a5a');path('M-300 560C100 500 300 420 520 200C760-40 1500-60 1760 160C1960 330 2100 380 2300 400V1300H-300Z','#c9784a');path('M520 200C760-40 1500-60 1760 160C1700 200 1500 60 1100 80C800 90 640 180 520 200Z','#e8a06a');for(let i=0;i<10;i++)curve(560+i*110,220+30*sin(i),600+i*110,330,560+i*120,480,'#a85f3f',10);
    path('M720 860C700 560 860 360 1110 350C1370 350 1500 580 1490 860Z','#3a1a3a');path('M770 860C760 600 900 420 1110 410C1320 410 1440 610 1430 860Z','#1a0a24');path('M-300 900C300 820 700 800 1110 640C1240 800 1500 900 2300 920V1300H-300Z','#3fb0a8');path('M-300 960C300 900 760 880 1110 660C1200 840 1500 960 2300 990V1300H-300Z','#2f8f94');for(let i=0;i<6;i++)caHang(lerp(200,1110,frac(t*.3+i/6)),lerp(980,680,frac(t*.3+i/6)),.24*(1.3-frac(t*.3+i/6)),{mat:1,i});done()}
  if(v>.55){g.save();fade((v-.55)/.4);bg('#0a0618','#140a2a','#0a1a2a');
    // hang tối, Đom là cái đèn duy nhất
    const dx=lerp(500,760,smooth((t-1.2)/1.6))+14*sin(t*1.2),dy=250+16*sin(t*1.7);g.save();g.globalAlpha*=1;glow(dx,dy+90,820,'#ffcf5a',.42);g.restore();for(let i=0;i<13;i++){const h=120+240*rand(i+2),x=i*165-40;poly([[x-60,-20],[x+60,-20],[x+6,h]],mix('#1a0f30','#6a3f4a',clamp(1-abs(x-dx)/800)));poly([[x+30,1100],[x+170,1100],[x+110,1100-h*.7]],mix('#140a24','#4f3040',clamp(1-abs(x-dx)/900)))}
    water(470,vgrad(450,1080,'#1f6a78','#0a1f34'),{amp:6,line:'#ffe9a0'});g.save();fade(.3);g.translate(dx+260,470);g.scale(1,.8);g.beginPath();g.rect(-1200,0,2400,900);g.clip();glow(0,60,760,'#ffe9a0',.9);g.restore();bubbles(8,{a:.25,c:'#ffe9a0'});
    const p=outCubic((t-1.6)/1.6),q=clamp((L+.55)/.5),fx=lerp(1900,1180,p),dq=lerp(-1,1,1);const lat=cos(PI*(1-q));at(fx,740+14*sin(t*2),0,1);caHang(0,0,1.9,{dir:-1*(abs(lat)<.12?.12:1),mat:0,r:.04*sin(t*2)});done();
    if(L>-.1){const k=clamp((L+.1)/.4);g.save();fade(k*(.7+.3*sin(t*5)));ring(fx-116*1.9,740+14*sin(t*2)-16*1.9,62,'#ffe04a',8);g.restore()}
    dom(dx,dy,1.0,{look:[.8,.3],glow:1,open:L>0?.7:.1,mood:L>0?.8:0,smile:.4,rh:[110,30]});g.restore()}
  vignette(.45,'#05020f')},
'den-phong-trong'(s){const t=s.t,I=s.on('But in the dark',.9,.3,inOut),en=s.hit('fifteen percent'),off=s.hit('resting energy');
  if(I<1){bg('#0f0a24','#1a1438','#123040');glow(960,500,900,'#ffcf5a',.3);camera(lerp(960,1140,I),540,lerp(1.05,1+2.6*I,I)+.03*t);for(let i=0;i<9;i++)poly([[i*260-120,-40],[i*260+60,-40],[i*260-20,200+160*rand(i)]],'#2a1c40');
    // hai con cạnh nhau: họ hàng ngoài sông có mắt, con trong hang
    caHang(640,560+12*sin(t*2),1.75,{mat:1,i:1});caHang(1330,600+12*sin(t*2+1),1.6,{dir:-1,mat:0,i:2});at(960,250,0,outBack(clamp((s.hit('step back')+.3)/.4)));path('M70-30H-10V-74L-96 0L-10 74V30H70Z','#ff7a5a');done();done()}
  if(I>0){g.save();fade(I);const tat=off>.05?1:0,l=tat?.0:1;
    // trong lòng con mắt: một căn phòng cong trống trơn, một ngọn đèn sáng
    bg(tat?'#1a0f30':'#5b2a5a');const gan=s.on('For a tiny fish',.9,.1,inOut)*(1-smooth((off+.1)/.5));camera(lerp(960+20*sin(t*.5),1420,gan),lerp(540,560,gan),lerp(lerp(1.25,1,smooth(s.hit('But in the dark')/3)),1.75,gan));dot(960,560,900,tat?'#241440':'#c9705a');dot(960,560,820,tat?rgrad(960,560,0,820,'#3a2050','#1a0f30'):rgrad(960,430,60,860,'#ffe9a8','#ffb27a','#c9605a'));for(let i=0;i<13;i++){const a=PI*.08+i*PI*.07;curve(960+cos(a)*810,560+sin(a)*810,960+cos(a)*500,760+sin(a)*260,960+(i-6)*46,900,tat?'#4a2a5a55':'#a83f4a66',9)}
    path('M260 940Q960 820 1660 940L1820 1300H100Z',tat?'#2a1744':'#a8504f');
    // cửa tròn của con ngươi: ngoài chỉ có đêm
    dot(420,470,170,tat?'#3a2050':'#8a3a4a');dot(420,470,140,'#07040f');ring(420,470,150,tat?'#5b3a70':'#ffcf9a',14);
    // ghế trống
    at(1080,930,0,1.25);const gh=tat?'#3a2458':'#7a3a5a';box(-60,-120,120,22,gh,8);box(-60,-270,20,170,gh,8);box(-60,-270,20,20,lite(gh,.2),6);for(const d of[-54,40])box(d,-100,16,100,gh,5);box(-60,-230,112,16,gh,6);done();
    line(960,-200,960,210,'#3a1a3a',12);at(960,210,.06*sin(t*1.6));path('M-130 90L-50 0H50L130 90Z',tat?'#4a2a60':'#d9552f');oval(0,92,128,24,tat?'#2a1744':'#fff6c8');dot(0,108,40,tat?'#5b4a70':'#fffbe0');done();if(!tat){for(let i=0;i<2;i++){const a=t*(2.6+i)+i*3,mx=960+190*cos(a),my=350+70*sin(a*1.7);at(mx,my,.4*sin(a),1);for(const d of[-1,1])oval(d*17,-6,20,9+8*sin(t*40+i),'#8a3f5a',d*.4);oval(0,0,6,17,'#5b1f3f');done()}glow(960,330,760,'#fff0a0',.65);g.save();fade(.22);poly([[840,310],[1080,310],[1560,1080],[360,1080]],'#fff6c8');g.restore()}
    // công tơ điện quay
    const e=outBack(clamp((s.hit('For a tiny fish')+.4)/.5));if(e>0){at(1520,520,0,e);box(-170,-190,340,380,'#2a1a5e',34);box(-150,-170,300,340,'#e8e0f8',24);dot(0,-40,104,'#fff');const f=en>-.2?outCubic((en+.2)/.8)*.15:0;g.beginPath();g.moveTo(0,-40);g.arc(0,-40,96,-PI/2,-PI/2+TAU*f);g.closePath();fill('#ff7a3c');ring(0,-40,104,'#5b2a86',12);if(en>-.1)text(0,116,'15%',88,{c:'#d9552f',w:900});else{const a=t*9;line(0,-40,cos(a)*80,-40+sin(a)*80,'#5b2a86',10)}done()}
    // cầu dao
    const k=off>-.45?smooth((off+.45)/.4):0;if(e>0){at(1250,640,0,e*.9);box(-46,-80,92,160,'#e8e0f8',16);box(-12,-50,24,100,'#5b2a86',10);at(0,0,lerp(-.7,.7,k));box(-14,-74,28,84,'#ff5a4a',12);done();done()}
    if(off>0&&off<.25)dim(.16*(1-off/.25),'#000000');done();g.restore()}
  vignette(.35,'#0a0418')},
'khong-muon'(s){const t=s.t,h=s.at('Wind seeds')||0,B=s.on('They only decided',.8,.3,inOut),c=s.hit('came back');
  if(B<1){const pw=clamp((t+.35)/1.9);bg('#0d0524');split(4,[
     cx=>{bg('#6a5ab8','#3f4a8a','#2a2a5e');co(cx-170,1100,1.35,.42+.05*sin(t*7),{gio:1,c:'#2f8a5a'});lanTren(cx-118,760,.35,.62,{mau:1,ngon:1.7,vay:t*9});gio({n:14,a:.6,sp:1.8,len:300});mua({n:40,a:.5,ang:1})},
     cx=>{bg('#ffcf7a','#ff9a5a','#c9603f');sun(cx+40,230,90,{halo:2});hatGai(cx-10,560,1.9,.3*sin(t));for(let i=0;i<14;i++)hatNho(cx-160+330*rand(i),850+160*rand(i+3),1.6,i);se(cx+30,1040,.8,{mo:1.3,look:[-.2,-.8],i:2})},
     cx=>{bg('#8fdcc0','#2f8f8a','#0f4a5a');lightShafts({n:8,a:.2});rong(cx-120,1120,1.8,'#2f7a5a',1);rong(cx+130,1120,1.5,'#1f6a5a',3);for(let i=0;i<3;i++)caGai(cx-20+40*sin(t+i*2),300+i*230,.85,{giap:[.1,.1,1][i],i,dir:i%2?-1:1})},
     cx=>{bg('#0a0618','#140a2a','#0a1a2a');for(let i=0;i<5;i++)poly([[cx-240+i*110,-20],[cx-130+i*110,-20],[cx-190+i*110,170+130*rand(i)]],'#2a1c40');glow(cx,600,320,'#ffb8a0',.35);caHang(cx+10,600+14*sin(t*2),1.15,{dir:-1})}],{p:pw,gap:14});
    const w=s.hit('None of them');if(w>-.1&&B<.1){for(let i=0;i<4;i++){const k=outBack(clamp((w+.1-i*.12)/.35));at(240+i*480,200,.06*sin(t*4+i),k);dot(8,12,112,'#0d052455');dot(0,0,108,'#fff6df');for(const[r,c]of[[88,'#d9552f'],[62,'#fff6df'],[36,'#d9552f'],[12,'#fff6df']])dot(0,0,r,c);const e=smooth((w-.35-i*.12)/.3);if(e>0){line(-92,-92,lerp(-92,92,e),lerp(-92,92,e),'#fff6df',34);line(-92,-92,lerp(-92,92,e),lerp(-92,92,e),'#3a1766',20)}done()}}}
  if(B>0){g.save();fade(B);tiem({cua:1});camera(lerp(1060,900,s.p),540,1.08);tiem({cua:1,sang:0});
      may(640,900,1.12,{nap:.55,look:[.8,-.2],quet:c>0?frac(c*.9):-1,rung:c>0?.8:0,vui:1});gio({n:8,c:'#ffe9b8',a:.4,sp:1,dir:-1,y0:200,y1:800});
      const G=[['tl',1.8],['buom',1],['ca',1],['ca',1],['nam',1],['tl',1.7],['voi',1],['tl',1.6]];for(let i=0;i<8;i++){const u=clamp((s.hit('They only decided')+.2-i*.22)/1.7);if(u<=0||u>=1)continue;const x=lerp(1900,640,smooth(u)),y=lerp(560,390,u)-260*sin(u*PI)-20*i*(1-u);giay(x,y,lerp(.62,.3,inCubic(u)),-u*5+i,G[i][0],{ngon:G[i][1],bay:1.2,c:['#fff6df','#ffe6c0','#d8f3e8','#ffd8d0'][i%4]})}
      // mấy tờ không quay lại: nằm ngoài ngưỡng cửa
      for(let i=0;i<4;i++)giay(1840+20*(i%2),700+i*46,.34,i*1.3,'tl',{ngon:.6,c:'#c9b0a0',muc:'#8a6a98'});done();g.restore()}
  vignette(.3,'#0d0524')},
});

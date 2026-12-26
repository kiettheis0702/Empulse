// ================= CHƯƠNG 2: CHẠNG VẠNG =================
KZ.enter({'hai-tram-met':{type:'cut'},'het-rau':{type:'push',dir:'up',len:.5},'vi-khuan':{type:'push',dir:'down',len:.5},'ma-ca-rong':{type:'fade',c:'#1a0630',len:.3}});
KZ.film({
'hai-tram-met'(s){
  const Yl=lerp(1180,360,inOut(s.t/1.5)),kh=s.on('không cây cỏ',.8,.2),yeu=s.on('Nắng ở đây',1.4,.1);nenHong({v:90});
  for(let i=0;i<5;i++){const x=260+i*370;poly([[x-70,Yl-20],[x+70,Yl-20],[x+190,Yl+420],[x+60,Yl+420]],vgrad(Yl,Yl+420,alpha('#ffe6b0',.55*(1-yeu*.6)),alpha('#ffe6b0',0)))}
  g.save();g.beginPath();g.moveTo(-10,-10);g.lineTo(W+10,-10);for(let i=40;i>=0;i--)g.lineTo(i*W/40,Yl+12*sin(i*.5+s.t*1.4));g.closePath();g.clip();nenNgoc({v:90});for(let i=0;i<6;i++)phuDu(i,140+i*330,Yl-130-90*rand(i)-30*sin(s.t+i),.62,.3*sin(s.t*.6+i),i%5);g.restore();
  g.beginPath();for(let i=0;i<=40;i++)g.lineTo(i*W/40,Yl+12*sin(i*.5+s.t*1.4));g.setLineDash([40,24]);pen('#ffffff',9);g.setLineDash([]);
  // tảo đánh bạo thò xuống dưới vạch
  const ty=Yl-120+290*kh,mau=[mix('#ffd84d','#a89ab8',kh),mix('#e28a1f','#6a5a8a',kh),mix('#fff6b8','#ded0ea',kh)];taoTron(420,ty,1.15,{mau,r:.5*kh+.05*sin(s.t*3),nut:kh,mat:{look:[.5,1],mood:1,smile:lerp(.6,-.7,kh),shut:kh>.9?1:undefined}});
  const bam=s.p,VY=600+18*sin(s.t*2);vun(1060,VY,1.9,{form:bam<.62?'vien':'bong',tam:bam<.62?'chan':'binh',look:[-.8,.1],keo:.8,bep:bam>=.62?.6*exp(-(bam-.62)*s.d*4)*cos((bam-.62)*s.d*14):0});
  if(bam<.62)for(let i=0;i<9;i++){const k=clamp(bam*2.4-i*.13),a=i*TAU/9;dot(lerp(1060+cos(a)*700,1060+cos(a)*165,outCubic(k)),lerp(VY+sin(a)*600,VY+sin(a)*205,outCubic(k)),44*(.7+.4*rand(i)),i%2?'#fff4d8':'#ffd9ae')}else burst(1060,VY,(bam-.62)*s.d,{r:380,n:16,c:['#fff4d8','#ffb39a']});
  tag(1560,Yl+110,'200 m',{p:s.t*2.2-.3,size:120,b:'#1b0b3a',c:'#ffe27a'});tienCanh('#1a1f7a',{l:[[6,1880,1020,1.4,.4],[2,60,1050,1.3,.2]]})},
'mau-do'(s){
  nenHong({v:20,dem:.55});const tat=s.on('tắt trước',1.1,.2),C=['#ff3b4a','#ff9a3d','#ffe04d','#4fe08a','#4fa8ff'],e=[300,470,640,860,1200];
  for(let i=0;i<5;i++){const x=300+i*170,y=lerp(1200,e[i],i?smooth(tat*1.3-i*.12):tat);g.save();fade(.8);poly([[x-78,-20],[x+78,-20],[x+78+y*.16,y],[x-78+y*.16,y]],vgrad(0,y,C[i],alpha(C[i],.75),alpha(C[i],0)));g.restore()}
  const vaoT=outCubic(clamp(s.t/1.1)),u=seg(s.t,s.at('Một con tôm')-.2,s.d-.7,x=>x),x=lerp(-420,300,vaoT)+lerp(0,560,smooth(u)),toi=smooth((x-380)/330),san=s.on('tàng hình',.4,.6);
  // kẻ săn lớn
  caDen(lerp(1640,1690,toi),lerp(1300,560,s.on('Một con tôm',.8)),1.35,{dir:-1,mieng:.1,seed:2,look:[toi<.5?.9:.9*sin(s.t*3.4),toi<.5?.1:.6*cos(s.t*2.1)],sang:.6,c:'#5a4fe0'});
  if(toi>.6)glow(x,690,420,'#0c1458',.7*(toi-.6)*2.5);tom(x,690+10*sin(s.t*6),1.55,{toi:toi*.96,look:[.9,toi>.6?-.3:0]});
  if(toi>.9){g.save();fade((toi-.9)*6);g.setLineDash([16,16]);g.lineDashOffset=-s.t*30;oval(0,0,0,0,'#fff');g.beginPath();g.ellipse(x-10,690,380,140,0,0,TAU);pen('#8fa8ff',5);g.setLineDash([]);g.restore();text(1560,210+8*sin(s.t*5),'?',190,{c:'#ffe27a'})}
  if(toi<.4)for(let i=0;i<3;i++)spark(x+rand(i)*300-150,580+i*70,26*nhip(s.t,2,i*2),'#fff0c0');tuyetNho(14,4,40);tienCanh('#10145c',{l:[[5,30,1030,1.5,.2],[1,1850,1030,1.4,-.4]]})},
'het-rau'(s){
  const k=s.on('Gần như cả thế giới',1.1,.35,inOut),heo=s.on('trồng rau',.8,.2),an=s.hit('rơi từ trên');
  bg('#e86aa8','#7a4fd8','#2f3fc0','#141c74');g.save();g.translate(0,-k*860);dai(420,'#4a3ac055',{seed:4,h:900,amp:70});
  // luống rau cuối cùng trên gờ đá
  g.beginPath();g.moveTo(-60,740);g.quadraticCurveTo(500,650,1060,720);g.quadraticCurveTo(1380,760,1420,900);g.quadraticCurveTo(900,1100,-60,1060);g.closePath();fill('#3a2a8f');g.beginPath();g.moveTo(-60,740);g.quadraticCurveTo(500,650,1060,720);g.quadraticCurveTo(1200,738,1290,776);g.quadraticCurveTo(700,740,-60,800);g.closePath();fill('#7a5fe0');
  for(let j=0;j<5;j++){const x=170+j*190,y=722-18*sin(j*.8),c=mix('#5fe07a','#8a7aa8',heo);oval(x,y+8,80,20,'#231866');at(x,y,.05*sin(s.t+j));for(const d of[-1,0,1]){const b=d*.5+(d||.3)*heo*1.35;at(0,0,b);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-46,-90,0,-190+50*heo);g.quadraticCurveTo(46,-90,0,0);fill(d?c:dark(c,.18));line(0,-10,0,-150+40*heo,alpha('#ffffff',.35),5);done()}if(heo<.5)eyes(0,-70,13,{gap:2.6,look:[.4,-.4]});else{curve(-26,-60,-16,-52,-6,-60,'#2a1b5a',5);curve(6,-60,16,-52,26,-60,'#2a1b5a',5)}done()}
  at(1130,700,.05+.25*heo);box(-9,-20,18,130,'#a0603a',6);box(-150,-150,300,140,'#c98a4a',14);box(-140,-140,280,120,'#f0c078',10);if(k*860<470)text(0,-80,'hết nắng',62,{c:'#5a2a1a'});done();
  domBien(1580,470+10*sin(s.t*2),1.45,{dir:-1,look:[.7,.7],mood:1,smile:-.4,glow:.5,hat(){nonLa(0,-112,.8)},lh:[-96,30],rh:[96,30]});
  // dàn miệng ngửa lên, ở tầng dưới
  g.translate(0,860);at(960,1080,0,1.28);g.translate(-960,-1080);const b=i=>-26*abs(sin(s.t*4+i*1.3)),m=i=>.55+.45*sin(s.t*8+i*2);dai(760,'#141a70',{seed:2,h:800,amp:50});
  at(180,900+b(0),-PI/2+.15);caDen(-60,0,1.05,{mieng:m(0),seed:1,look:[1,0]});done();at(480,960+b(1),-PI/2);tom(0,0,1.25,{toi:.35,look:[1,0]});done();
  at(830,890+b(2),1.35);canCau(-60,0,.78,{ham:m(2),look:[-.9,0]});done();at(1230,960+b(3),-1.2);caOc(-40,0,1,{look:[1,0]});done();at(1530,900+b(4),-PI/2-.1);caDen(-60,0,1.2,{mieng:m(4),c:'#8a4fe0',seed:4,look:[1,0]});done();at(1800,960+b(5),-1.35);chanCheo(-120,0,.62,{mieng:m(5),look:[1,0]});done();
  for(let i=0;i<26;i++){const X=[180,480,830,1230,1530,1800][i%6]+60*(rand(i)-.5),u=frac(rand(i+4)+s.t*.42),y=-160+u*900;dot(X,y,15+7*rand(i),i%2?'#fff4d8':'#ffc9a8');dot(X+12,y+4,11,'#ffe3c2')}done();g.restore();
  if(k<.3)tuyetNho(14,4,60)},
'vi-khuan'(s){
  nenHong({v:46,dem:.25});const ngu=s.on('ở trọ',.4,.2),kh=s.on('không trả tiền',.4,.2),an=s.on('ăn luôn',.4,.2),X=960,Y=1010,S=5.4,zm=seg(s.t,s.at('Trên lưng')-.2,s.at('Trên lưng')+1.5,inOut);camera(960,lerp(860,540,zm)+(1-zm)*20*sin(s.t*1.4),lerp(.44,1,zm)+.05*seg(s.t,s.at('ăn luôn'),s.d));
  at(X,Y,.012*sin(s.t*2),S);g.translate(-X,-Y);vun(X,Y,1,{tam:an>.5?'lo':kh>.3?'luom':zm<.3?'binh':'chan',look:[lerp(-.5,.5,nhip(s.t,.22)),-1],manh:0});done();
  // vết gặm
  for(let i=0;i<4;i++){const k=seg(s.t,s.at('ăn luôn')+i*.28,s.at('ăn luôn')+i*.28+.2);if(k>0){const x=[520,1420,760,1210][i],y=[560,600,440,450][i];dot(x,y,78*k,'#8a5bd0');dot(x+50,y+24,54*k,'#8a5bd0');ring(x,y,78*k,'#f79d84',10,.2,2.9)}}
  // dây phơi, dù, bàn
  if(ngu>0){const h=outBack(ngu);line(590,520,590,520-380*h,'#7a4526',14);line(1150,430,1150,430-330*h,'#7a4526',14);curve(590,150,860,250,1150,110,'#fff',6);for(let i=0;i<4;i++){const u=.18+i*.2,p=quad([590,150],[860,250],[1150,110],u);at(p[0],p[1],.12*sin(s.t*3+i),h);if(i%2)path('M-34 0H34L52 26L36 40L30 30V84H-30V30L-36 40L-52 26Z',['#ff7f8a','#ffd23a','#5fd9cf','#c69bff'][i]);else path('M-26 0H26L34 74H8L0 26L-8 74H-34Z',['#ff7f8a','#ffd23a','#5fd9cf','#c69bff'][i]);done()}
    at(1440,560,.12,h);line(0,0,0,-250,'#fff4d8',14);path('M-190-230C-150-370 150-370 190-230Z','#ff5f6d');path('M-70-230C-60-330 60-330 70-230Z','#fff4d8');done()}
  const vk=[[470,600,-.45,'#7bd84a'],[730,420,-.16,'#4fc8ff'],[1010,390,.06,'#ff8fd0'],[1290,450,.25,'#ffb04d'],[1590,640,.6,'#7bd84a']];vk.forEach(([x1,y1,r,c],i)=>{const u=clamp((s.t+.5-i*.3)/2.1),e=smooth(u),k=1,x=lerp(-1500-i*260,x1,e),y=lerp(500+(i%2)*260,y1,e)-420*sin(e*PI)*(1-i*.08);if(ngu<1){const vx=lerp(x+20,x+120,e),vy=y+(u<1?70+16*sin(s.t*9+i):-24);g.save();fade(1-ngu);at(vx,vy,.12*sin(s.t*8+i)*(1-e));box(-52,-40,104,80,dark(c,.45),12);box(-52,-12,104,14,'#ffe9b0');ring(0,-42,20,dark(c,.45),8,PI,TAU);done();g.restore()}const n=an>.3?18*abs(sin(s.t*13+i)):8*abs(sin(s.t*5+i*2));if(k>0)bacteria(x,y-46*k-n*.6+(1-k)*200,1.2*k,{c,rot:r+(an>.3?.22*sin(s.t*13+i):0),seed:i,mood:0,open:an>.3?.4+.6*abs(sin(s.t*13+i)):kh>.5?.5:.12})});
  // biển cho thuê
  at(255,560,-.10+.05*sin(s.t*2));box(-10,-190,20,420,'#7a4526',6);box(-165,-300,330,130,'#c98a4a',14);box(-155,-290,310,110,'#ffe9b0',10);text(0,-236,'cho thuê',66,{c:'#5a2a1a'});done();
  if(an>.3){[[520,560],[1420,600],[760,440],[1210,450]].forEach(([x,y],i)=>{const u=s.t-s.at('ăn luôn')-i*.28;if(u>0)burst(x,y,u,{r:190,n:9,size:15,grav:160,c:['#fff4d8','#ffb39a']})})}
  if(an>.3)for(let i=0;i<20;i++){const u=frac(s.t*1.1+i/20),v=vk[i%5];dot(v[0]+90+rand(i)*140*u,v[1]-60-120*sin(u*PI)*rand(i+3)+90*u,12*(1-u*.6),i%2?'#fff4d8':'#ffb39a')}
  if(kh>0&&an<.5){at(1610,lerp(-80,180,outBack(kh)),.06*sin(s.t*4));text(0,0,'0 đồng',110,{c:'#ffe27a',outline:18});done()}done()},
'ca-riu'(s){
  const cat=s.at('Còn bụng')-.12,den0=max(s.at('Còn bụng')+.75,s.at('tự phát sáng'));
  if(s.t<cat){nenHong({v:20,dem:.2});lightShafts({a:.25,c:'#ffe6f2'});const u=s.t/cat,mo=s.on('rình bóng',.5,.2);
    for(let i=0;i<4;i++){const x=lerp(500+i*380,300+i*380,u)+0,y=170+40*sin(i*2)+12*sin(s.t*3+i);tom(x,y,.52,{toi:.95,mat:0,dir:-1})}
    if(mo>0){g.save();fade(.35*mo);poly([[1010,500],[700,40],[1300,40]],vgrad(40,500,'#fff6b0','#fff6b000'));g.restore()}
    caRiu(860,640+14*sin(s.t*2),2.15,{den:.25,r:-.1-.14*mo});caRiu(230,850,.8,{den:.2});caRiu(1700,820,.95,{den:.2,dir:-1});tag(1530,430,'cá rìu',{p:s.on('Cá rìu'),size:72,b:'#1b0b3a'})}
  else{const d=seg(s.t,den0,den0+1),kr=s.on('kẻ rình',.6,.3);bg('#c9f4ff');dot(960,470,1300,rgrad(960,430,40,1250,'#f4ffff','#a8ecff','#4f9fe8','#2a4ac0','#141a6a'));for(let i=0;i<7;i++)ring(960+20*sin(s.t+i),430,130+i*96+14*sin(s.t*1.6+i),alpha('#ffffff',.42-.05*i),14);
    // nhìn từ dưới: bụng cá là vệt lá, đèn bật thì tan vào nền
    [[960,430,1.65,0],[470,300,.8,1],[1480,330,.9,2]].forEach(([x,y,sc,i])=>{const k=clamp(d*1.6-i*.3),c=mix('#142070',i?'#a4dcf8':'#dcfbff',k*.93);at(x+30*sin(s.t*.8+i),y+16*sin(s.t+i),.12*sin(s.t*.7+i)+[0,.5,-.4][i],sc);const w=sin(s.t*5+i)*18;path('M-190 0C-120-70 60-96 190-14Q206 0 190 14C60 96-120 70-190 0Z',c);g.beginPath();g.moveTo(-180,0);g.quadraticCurveTo(-240,-20+w,-300,-70+w);g.quadraticCurveTo(-270,w,-300,70+w);g.quadraticCurveTo(-240,20+w,-180,0);fill(c);path('M40-70L-10-130L-40-66ZM40 70L-10 130L-40 66Z',c);
      for(let j=0;j<9;j++)for(const e of[-1,1]){const px=-110+j*30,py=e*(16+26*sin((j+1)/10*PI));if(k>0)glow(px,py,34,'#ffffff',.9*k*(1-k*.35));dot(px,py,8,mix('#2a3aa0','#ffffff',k))}done()});
    // kẻ rình bên dưới, khán giả nhìn qua vai nó
    const y=lerp(1500,1010,outBack(kr));at(960,y);khoi('M-760 260C-700-60-420-230 0-240C420-230 700-60 760 260Z','#1a1250',()=>{oval(0,-190,520,70,'#33227a');for(let i=0;i<12;i++)dot(-500+i*92,-60+40*sin(i*2),14,'#33227a')});for(const e of[-1,1]){dot(e*300,-150,122,'#0f0a38');eye(e*300,-150,104,{look:[d>.6?.9*sin(s.t*3.2):0,-1],c:'#ffe9a0',iris:'#2a0f3a'})}done();if(kr>.9&&d>.8)text(960,640+8*sin(s.t*5),'?',150,{c:'#1b1560'})}},
'ma-ca-rong'(s){
  const ao=s.on('áo choàng',.8,.3),mo=s.on('mực ma cà rồng',.65,.35,outBack),vao=clamp(s.t/1.25),mm=s.t-1.35,gan=seg(s.t,1.5,1.95,inOut)*(1-seg(s.t,s.at('áo choàng')-.25,s.at('áo choàng')+.35,inOut)),cuoi=seg(s.t,s.at('mực ma cà rồng')+.9,s.d),X=960,Y=470;
  bg('#46146a','#2a1268','#140f50','#0a0a38');rai(9,61,-22,(i,x,y,z,r)=>bongPD(i+2,'#38206f',x,y,.6*z+.2,r,.6));
  camera(960+8*sin(s.t),lerp(lerp(500,440,gan),540,clamp(mo)),lerp(lerp(1.12,2.05,gan),1,clamp(mo))+.10*cuoi);glow(X,430,820,'#ff5f8a',.30+.3*mo);dot(X,430,390,alpha('#ff9fb8',.13));dot(X,430,300,alpha('#ffc2c8',.15));dai(230,'#7a2f9a44',{seed:3,h:200,n:5});dai(760,'#0c0b3c99',{seed:8,h:500,amp:80,n:4});tuyetNho(26,14,46,{r:11});
  if(mo>0){g.save();fade(clamp(mo));rays(X,Y,{c:'#ff5f7a',a:.20,n:16,r:1300,sp:.01});g.restore();for(let i=0;i<9;i++){const u=clamp((s.t-s.at('mực ma cà rồng')-i*.05)/1.5);if(u>0&&u<1){const a=i*TAU/9,x=X+cos(a)*(200+900*u),y=Y+sin(a)*(140+560*u);at(x,y,.3*sin(i),.8+.3*u);const w=26*sin(s.t*22+i);path(`M0-10Q-34 ${-46-w} -84 ${-18-w}Q-60-6-52 16Q-30 2-14 18Q0 6 14 18Q30 2 52 16Q60-6 84 ${-18-w}Q34 ${-46-w} 0-10Z`,alpha('#2a0a3c',1-u));done()}}}
  // lao vào khung như dơi, khép áo, rồi mở mắt cái phắt
  const e=outCubic(vao),x=lerp(-420,X,e),y=lerp(120,Y,e)-190*sin(e*PI)*(1-e)+14*sin(s.t*1.5);if(vao<1)for(let i=1;i<5;i++){g.save();fade(.16*(1-i/5));mucMa(x-i*70*(1-e)*2,y-i*12,1.1,{xoe:.12,shut:true,r:.5*(1-e)});g.restore()}
  mucMa(x,y,lerp(lerp(1.05,1.28,e),1.62,clamp(mo)),{xoe:max(0,.04+.34*(1-e)*nhip(s.t,2.6)+.10*nhip(s.t,.8)+.16*ao*nhip(s.t,.9)+mo*.9),look:mm<0?[0,0]:[lerp(.95,-.1,clamp(mo)),lerp(-.25,.5,clamp(mo))],r:lerp(.75,0,e)+.10*sin(s.t*1.5)*(1-gan)*(1-clamp(mo)),mood:mo>.5||gan>.5?-1:0,shut:mm<0,chop:clamp(mo)*.6});
  if(mm>0){for(const d of[-1,1])burst(X+d*78,Y-18,mm,{r:230,n:12,size:9,dur:.6,c:['#aef4ff','#ffffff']})}
  const giat=mm>0?90*exp(-mm*3)*abs(sin(mm*11)):0,vx=lerp(lerp(1500,1330,gan),1560,clamp(mo)),vy=lerp(lerp(230,400,clamp(s.t/1.4)),500,clamp(mo))-giat;vun(vx,vy,lerp(1.05,.8,gan)+.25*clamp(mo),{tam:mm>0?'so':'binh',look:[-1,.1],keo:.5,r:mm>0?.05*sin(s.t*40):0});done();
  tag(330,200,'700 m',{p:s.on('bảy trăm mét',.4,.5),size:104,b:'#1b0b3a',c:'#ffe27a'});tienCanh('#0b0a38',{l:[[6,40,1040,1.6,.4],[0,1900,1010,1.6,.2]]})},
});

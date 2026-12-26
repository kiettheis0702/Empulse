// ===== CHƯƠNG 2: xưởng cắt đường
KZ.enter({'vao-ruot':{type:'zoom',x:975,y:600,len:.7},'duong-doi':{type:'cut'},'cua-hep':{type:'push',dir:'left',len:.6},'day-chuyen':{type:'zoom',x:760,y:560,len:.6},'em-be':{type:'iris',x:960,y:560,len:.6},'hop-ly-tat':{type:'push',dir:'up',len:.6},'thu-vat':{type:'wipe',dir:'left',len:.55},'rot-sua-dong':{type:'fade',len:.5,c:'#1a1030'},'vi-khuan':{type:'push',dir:'up',len:.7},'nuoc-keo':{type:'cut'}});
// ống tròn chạy sâu vào trong: các vành co giãn, tâm lượn. q = quãng đường đã đi
function ong(q,m,o={}){const {cx=960,cy=500,lac=1}=o,N=13;bg(m[3]);for(let i=N;i>=0;i--){const z=i+1-frac(q),k=floor(q)+i,d=1/z,r=1500*d,x=cx+lac*sin(k*.55)*260*(1-d)*min(1,z*.3),y=cy+lac*cos(k*.41)*130*(1-d)*min(1,z*.3);
    const c=mix(m[dem(k,2)],m[3],clamp(z/N*1.1));g.beginPath();g.rect(-W,-H,W*3,H*3);for(let a=0;a<=72;a++){const u=-a/72*TAU,v=r*(1+.035*sin(u*7+k)+.02*sin(T*2+k+u*3));a?g.lineTo(x+cos(u)*v,y+sin(u)*v*.86):g.moveTo(x+cos(u)*v,y+sin(u)*v*.86)}g.closePath();if(z>.35)fill(c);
    if(z>.5){g.save();fade(clamp(1.3-z*.09));g.beginPath();for(let a=0;a<=72;a++){const u=a/72*TAU,v=r*(1+.035*sin(u*7+k)+.02*sin(T*2+k+u*3));a?g.lineTo(x+cos(u)*v,y+sin(u)*v*.86):g.moveTo(x+cos(u)*v,y+sin(u)*v*.86)}pen(alpha(m[2],.75),max(3,40*d));g.restore()}}}
const ghe=(id)=>id;
KZ.film({
'vao-ruot'(s){const a=s.at('Down the throat'),b=s.at('through the stomach')-.15,c=s.at('the long')-.35,q=s.t*2.6;
  const ph=s.t<b?0:s.t<c?1:2,kb=smooth((s.t-b)/.5),kc=smooth((s.t-c)/.7);
  if(ph<2||kc<1){if(ph===0)ong(q,['#ff9a92','#f27a80','#ffd3c0','#7a2546']);
    else{bg('#ffb45a','#f07a45','#a83c3a');glow(960,330,900,'#ffe39a',.7);for(let i=0;i<7;i++){g.save();fade(.5);g.beginPath();for(let x=-80;x<=W+80;x+=60){const y=60+i*80+34*sin(x/210+i*1.3+s.t*1.4);x===-80?g.moveTo(x,y):g.lineTo(x,y)}pen(i%2?'#d95f3c':'#ffd08a',26);g.restore()}
      for(const d of[-1,1]){at(960+d*980,520,d*.1*sin(s.t*2.2));for(let i=0;i<4;i++)oval(-d*40,-360+i*220,190+26*sin(s.t*3+i),130,i%2?'#d9603f':'#e87448');done()}
      dongSua(690+30*sin(s.t*2),700,{amp:46,dx:s.t*420});for(let i=0;i<6;i++){const x=dem(i*380-s.t*300,2300)-200;coc(x,560-170*abs(sin(s.t*1.5+i)),.0001,{});at(x,520-190*abs(sin(s.t*1.6+i*2)),s.t*2+i);[()=>{path('M-60 10Q-50-50 0-46Q54-50 60 10Q0 34-60 10Z','#e9b35a');for(let q=-1;q<2;q++)line(q*24-8,-28,q*24+8,-8,'#b98536',7)},()=>{path('M0-54C30-40 40 20 0 60C-40 20-30-40 0-54Z','#ff7a5a');path('M-4-50Q-30-80-40-60M2-52Q26-86 36-62','#35b09a',9)},()=>{dot(0,0,40,'#a63f7a');dot(-12,-12,10,'#ffffff66')}][i%3]();done()}dongSua(820+24*sin(s.t*2.4+1),500,{amp:36,dx:s.t*520,c:'#fff3dc'})}}
  // dòng sữa làm máng trượt
  if(ph===0){g.save();path('M960 520C900 640 640 820 420 1200H1500C1280 820 1020 640 960 520Z',vgrad(520,1080,'#ffeedd','#fffaf0'));for(let i=0;i<9;i++){const k=frac(i/9+s.t*.9),y=lerp(540,1100,k*k);line(960-(y-520)*.55*(rand(i)*1.4-.7),y,960-(y-520)*.75*(rand(i)*1.4-.7),y+50*k+10,'#f3d9b1',3+9*k)}g.restore()}
  const cw=(x,y,sc,r,sd)=>cap(x,y,sc,{rot:r,seed:sd,open:.7+.3*sin(s.t*7+sd),mood:.8,look:[0,-.4]});
  if(kc<1){const fy=ph===1?700+36*sin(s.t*4):690,p1=ph===0?1:1-0;cw(960+130*sin(s.t*2.1),fy+20*sin(s.t*5),2.5*lerp(.75,1,smooth(s.t/1.4)),.2*sin(s.t*2.1),1);cw(480+80*sin(s.t*1.7+1),fy+190,1.6,.25*sin(s.t*2.4+1),3);cw(1450+80*sin(s.t*1.9+2),fy+180,1.65,-.2*sin(s.t*2+2),5)}
  if(ph===0){const v=1-smooth((s.t-a+.2)/.6);if(v>0){g.save();g.translate(0,-520*(1-v));for(let i=0;i<9;i++){path(`M${120+i*190} -60h176v${190+30*sin(i)}q-88 60-176 0z`,'#fffaf0');path(`M${250+i*190} -60h46v${190+30*sin(i)}q-20 20-46 26z`,'#ead7c4')}box(-60,-90,2100,90,'#ee6f78');g.restore()}}
  if(kc>0){g.save();g.beginPath();g.arc(960,560,kc*1250,0,TAU);g.clip();const dx=s.t*330;nenXuong(1,dx);
    for(let i=-1;i<5;i++){const w=520,k=floor(dx*.7/w)+i,x=i*w-dem(dx*.7,w)+260;longMao(x,1120,250,560+110*rand(k*3+2),XS.giua,1,{seed:k});cuaTron(x+20,820,46,0)}
    dongSua(790,400,{dx});cw(1380+120*sin(s.t*.9),810+16*sin(s.t*3+1),1.5,-.1,3);cw(800+200*sin(s.t*.8),790+20*sin(s.t*3),2.3,.12*sin(s.t*2),1);cw(230,870+16*sin(s.t*3+2),1.5,.1,5);
    for(let i=-1;i<4;i++){const w=800,k=floor(dx*1.25/w)+i,x=i*w-dem(dx*1.25,w)+200;longMao(x,1200,260,260+60*rand(k),XS.truoc,1,{seed:k+4})}g.restore();if(kc<1)ring(960,560,kc*1250,KEM,26)}
  vignette(.3,'#5a1030')},
'duong-doi'(s){const l=s.on('called lactose',.5,.1),k=s.on('two smaller sugars',.6,.25,inOut),hh=s.hit('holding hands'),h=smooth((hh+.15)/.35),keoRa=k*(1-h),vao=outBack(clamp((s.t+.35)/2)),b=keoRa;
  bg('#4fc0a6','#8fe3c4','#d9f5de');
  // dòng sữa lao tới: vệt sáng và những cặp đường vụt qua hai bên
  for(let i=0;i<9;i++){g.save();fade(.5);const y=70+i*125;g.beginPath();for(let x=-80;x<=W+80;x+=60){const v=y+26*sin((x+s.t*220)/190+i*1.4);x===-80?g.moveTo(x,v):g.lineTo(x,v)}pen(i%2?'#b9f0d6':'#6fd2b6',34);g.restore()}
  for(let i=0;i<16;i++){const u=frac(rand(i*3+1)+s.t*.34),z=1/(1.05-u),a=rand(i*5+2)*TAU,r=150+70*rand(i),x=960+cos(a)*r*z*1.7,y=540+sin(a)*r*z;if(z>9||x<-400||x>W+400||y<-300||y>H+300)continue;g.save();fade(clamp(u*4)*(1-b*.8)*.85);cap(x,y,.27*z,{seed:i,rot:.5*sin(s.t*1.4+i),mood:.3,open:.3});g.restore()}
  // "hai loại đường": nền tách đôi, mỗi bên một màu
  if(b>0){for(const d of[-1,1]){g.save();g.beginPath();g.rect(d<0?-10:960,-10,970,1100);g.clip();g.translate(d*(1-b)*980,0);poly(d<0?[[-20,-10],[1040,-10],[880,1090],[-20,1090]]:[[1040,-10],[1940,-10],[1940,1090],[880,1090]],d<0?'#ff9fbd':'#ffd662');for(let i=0;i<8;i++){g.save();fade(.35);xoan(960+d*(230+(i%2)*430),110+floor(i/2)*270,78,d<0?'#ffd3e0':'#fff0b8',12,2.3,i+s.t*.3);g.restore()}g.restore()}line(lerp(960,1040,b),-10,lerp(960,880,b),1090,KEM,16*b)}
  const z=1+.05*sin(s.t*1.3)+.1*h,mo=b;camera(960,540,z,.02*sin(s.t*.9));
  if(mo<.02){cap(960+(1-vao)*-260,560+14*sin(s.t*2)+(1-vao)*120,3.7*lerp(.35,1,vao)+.28*h*(1-smooth((hh-.5)/.4)),{seed:2,look:h?[.8,0]:[.2,.2],open:h?.45+.2*sin(s.t*6):.15,mood:.5,smile:1,rot:lerp(-.5,0,vao)+.07*sin(s.t*2)+(h?.12*sin(s.t*7):0)})}
  else{const d=233+330*mo;for(const e of[-1,1]){const x=960+e*d,y=560+24*sin(s.t*3+e);g.save();g.lineCap='round';curve(x-e*150,y+40,x-e*(210+50*mo),y+70,960+e*lerp(12,150,mo),y+20+18*sin(s.t*9+e),e<0?dark('#ff7fa6',.26):dark('#ffc638',.26),40);curve(x+e*150,y+20,x+e*250,y+70,x+e*235,y-50-24*sin(s.t*5+e),e<0?dark('#ff7fa6',.26):dark('#ffc638',.26),34);g.restore();dot(960+e*lerp(12,150,mo),y+20+18*sin(s.t*9+e),36,e<0?'#ff7fa6':'#ffc638');duong(x,y,185+20*mo,e<0?0:1,{rot:e*.1+.05*sin(s.t*3),look:[-e*.8,.1],mood:.9*mo,open:.35*mo,smile:.2,seed:e+3})}}
  if(hh>-.1)for(let i=0;i<12;i++){const kk=clamp((hh+.1-.05*i)/1.4);if(kk>0&&kk<1){at(960+(i-5.5)*110,410-330*kk-60*rand(i),.3*sin(i+s.t*3),(1-kk)*5+.6);path('M0 14C-30-8-16-32 0-16C16-32 30-8 0 14Z',i%2?'#ff5f7f':'#ffb03a');done()}}
  if(h>0){shock(960,560,hh,{r:900,c:KEM,dur:.6,w:40});for(let i=0;i<8;i++){const a=-PI/2+(i+.5)/8*TAU+.12*sin(s.t*2),q=outBack(clamp((hh-.1-i*.04)/.4));if(q>0)cap(960+cos(a)*800,560+sin(a)*440,.95*q,{seed:i,rot:.3*sin(s.t*4+i),open:.4,mood:.4})}}
  done();if(l>0)tag(960,150,'lactose',{p:l*(1-b),size:92,b:'#a63f45',pad:46});vignette(.25,'#0f4a52')},
'cua-hep'(s){const a=s.at('tiny doors'),b=s.at('one at a time'),t=s.t,k=smooth(t/1.2);const z=1+.16*s.on('only let sugars',.8,.2,inOut);bg('#7a2546','#c1485c');camera(1000,lerp(560,590,s.p),z);
  // vách ruột: khối san hô có tua, đầy cửa nhỏ
  dongSua(-60,1300,{c:'#fff4e4',dx:t*200});g.beginPath();g.moveTo(W+300,-200);g.lineTo(1180,-200);for(let y=-200;y<=1300;y+=40)g.lineTo(1070+70*sin(y/170+1)+10*sin(t*1.5+y/90),y);g.lineTo(W+300,1300);g.closePath();fill('#ff8f80');
  for(let y=-180;y<1280;y+=34){const x=1070+70*sin(y/170+1)+10*sin(t*1.5+y/90);line(x,y,x-34-6*sin(t*3+y),y-10,'#ffc9ae',15)}
  g.beginPath();g.moveTo(W+300,-200);g.lineTo(1500,-200);for(let y=-200;y<=1300;y+=40)g.lineTo(1470+60*sin(y/150+2),y);g.lineTo(W+300,1300);fill('#f0726f');for(let i=0;i<8;i++)curve(1240,-60+i*160,1420,-20+i*160,1500,-90+i*160,alpha('#c94858',.5),7);
  for(const [x,y]of[[1560,330],[1400,900],[1650,760],[1760,140],[1800,520],[1590,1010]])cuaTron(x,y,46,0);
  for(let i=0;i<7;i++){g.save();fade(.5);const y=40+i*170;g.beginPath();for(let x=-300;x<=1000;x+=60){const v=y+26*sin((x-t*150)/190+i*1.4);x===-300?g.moveTo(x,v):g.lineTo(x,v)}pen(i%2?'#ffd3b0':'#ffffff',34);g.restore()}const DX=1290,DY=540,h1=t-a,h2=t-b;cuaTron(DX,DY,92,.62+.1*sin(t*3));
  // hai cú đâm: nằm ngang rồi dựng đứng
  const go=(q)=>q<0?outCubic(clamp((q+1.05)/1))*0+inCubic(clamp((q+.55)/.55)):1-outCubic(clamp(q/.5))*.95,u1=go(h1),u2=go(h2),lan2=h1>.75,u=lan2?u2:u1,hb=lan2?h2:h1,x=lerp(560,DX-(lan2?100:270),u),y=DY+(1-u)*24*sin(t*3),nen=hb>0&&hb<.18?1-hb/.18:0;
  cap(x,y,2.3,{rot:(lan2?lerp(0,PI/2,smooth((h1-.75)/.35)):0)+(h2>.4?.12*sin(t*6):0),seed:1,look:h1>.2&&!lan2?[0,-.4]:[.8,0],mood:hb>0?.9:-.3,smile:hb>0?-.4:.6,open:hb>0&&hb<1.3?.55:0});
  if(nen>0||(hb>0&&hb<.6)){burst(DX-90,DY,hb,{n:14,r:240,c:[KEM,VANG,'#ff7fa6'],size:14,dur:.55});}
  if(h2>.35)for(let i=0;i<4;i++)spark(x+cos(t*4+i*PI/2)*170,y-290+sin(t*4+i*PI/2)*34,18,VANG);
  // một viên lẻ ung dung đi qua cửa khác
  const w=s.on('one at a time',1.5,-.2,inOut);{const X=lerp(700,1340,w),Y=lerp(-60,150,smooth(w*1.3))+0;cuaTron(1340,150,64,.9*bump(w,.3,.6,.93,1));if(w<.97)duong(X,Y+18*sin(t*4),46*(1-.35*smooth((w-.75)/.22)),1,{seed:6,look:[.6,.3],smile:1})}
  for(const [x,y,sc,sd]of[[230,210,1,3],[330,900,1.1,5],[60,560,.8,7]])cap(x+20*sin(t+sd),y+20*cos(t*1.3+sd),sc,{seed:sd,look:[.8,0],mood:hb>0?.8:.1,open:hb>0&&hb<.7?.5:0});
  done();vignette(.32,'#4a1030')},
'tho-cat'(s){const j=s.t-s.at('a worker')+.45,l=s.on('lactase',.5,.1),c=s.t-s.at('Snip'),cut=c>0,z=1+.22*s.on('exactly one thing',1.2,.3,inOut)-.16*smooth((c-.25)/.6);
  const kh=smooth((s.t-s.at('Its name')+.2)/.6)*(1-smooth((s.t-s.at('exactly one thing')+.35)/.5));camera(960,lerp(560,430,kh),z+.36*kh,cut&&c<.3?.012*sin(c*90):0);nenXuong(1,120);longMao(1560,1120,430,1010,XS.giua,1,{seed:2});longMao(300,1120,400,880,XS.giua,1,{seed:5});
  for(const [x,y]of[[1540,250],[330,420]])den(x,y-150,.8,1,{seed:x});
  const m1=outCubic((c-.2)/.3)*(1-inCubic(clamp((c-1.2)/.2))),di=inOut(clamp((c-.4)/.75));cuaTron(1560,560,86,.9*m1);cuaTron(300,640,86,.9*m1);banCong(1560,690,330,1);banCong(300,770,300,1);
  dongSua(900,300,{dx:s.t*180});
  // cặp đường chờ giữa cảnh
  const px=960,py=640+10*sin(s.t*3);if(c<.1)cap(px,py,1.75,{seed:3,look:j>0?[0,-.9]:[.6,0],mood:j>.2?.9:.4,open:j>.2?.4:0,smile:.3});
  else{const e=outCubic(c/.5);const xa=lerp(px-108-e*110,300,di),xb=lerp(px+108+e*110,1560,di),ya=lerp(py-90*sin(min(1,c/.5)*PI),640,di),yb=lerp(py-90*sin(min(1,c/.5)*PI),560,di),q=1-.45*smooth((di-.7)/.3);if(di<.995){duong(xa,ya-150*sin(di*PI),88*q,0,{open:.6,mood:.6,seed:1,rot:-di*TAU});duong(xb,yb-150*sin(di*PI),88*q,1,{open:.6,mood:.6,seed:2,rot:di*TAU})}}
  // thợ nhảy từ ban công xuống
  const jj=clamp(j/.6),tx=lerp(1560,960,jj),ty=lerp(700,cut?470:455,jj)-330*sin(jj*PI),kk=cut?clamp(c/.07):.12+.1*sin(s.t*5);
  if(j>-.0){box(850,452,220,24,KEM,10);path('M850 476h220l-34 36h-152z',DAT2);line(872,452,872,-300,KEM,5);line(1048,452,1048,-300,KEM,5);const kx=lerp(20+20*jj,104,kh),ky=lerp(lerp(-60,56,jj),-138,kh);tho(tx-40,min(ty,452)-10*kh*abs(sin(s.t*6)),1.75*lerp(.8,1,jj),{cat:kh>.3?.5+.5*sin(s.t*13):kk,cx:kx,cy:ky,kr:lerp(lerp(PI/2,PI,jj),.35,kh),look:kh>.4?[.8,-.3]:[.1,.8],mood:cut?.4:-.3,smile:1,open:cut?.5:.4*kh,dir:1,rh:[lerp(34,92,kh),lerp(lerp(-70,20,jj),-108,kh)],lh:kh>.3?[-66,-70]:[4,lerp(-60,20,jj)]})}
  if(cut){shock(px,py,c,{r:520,c:KEM,dur:.5,w:36});burst(px,py,c,{n:22,r:380,c:['#ffffff',VANG,'#ff7fa6'],size:16,dur:.7})}
  done();if(l>0)tag(400,170,'lactase',{p:l*(1-smooth((c+.5)/.3)),size:84,b:'#1d7f70',pad:42});vignette(.25,'#5a1030')},
'day-chuyen'(s){const n1=s.at('Snip'),k=s.on('into the blood',1,.2,inOut),f=s.on('become fuel',.7,.2),dx=s.t*110;camera(960,lerp(500,760,k),lerp(1.12,1,smooth(s.t/1.5))+.05*k);
  g.save();nenXuong(1,dx*.6);g.restore();const V=[[230,900],[720,1000],[1210,930],[1700,1010]];
  for(const [x,h]of V)longMao(x,1060,300,h,XS.giua,1,{seed:x});
  const nhip=i=>{const u=frac((s.t-n1)*2.1+(i%3)/3);return u<.18?u/.18:1-smooth((u-.18)/.4)};
  V.forEach(([x,h],i)=>{for(let r=0;r<2;r++){const y=320+r*330+(i%2)*46;den(x+(i%2?-86:86),y-230,.5,1,{seed:i+r});cuaTron(x+(i%2?66:-66),y-92,42,.55+.45*sin(s.t*6.6+i));banCong(x,y,290,1);const c=nhip(i+r),fx=i%2?-1:1;tho(x+fx*10,y,.74,{dir:fx,cat:c,seed:i*2+r,look:[.7,-.1],smile:.9});
      const u=frac((s.t-n1)*2.1+((i+r)%3)/3),X=x+fx*150;if(u<.2)cap(X+fx*(1-u/.2)*90,y-66,.44,{seed:i+r});else{const v=(u-.2)/.8;duong(lerp(X,x+(i%2?66:-66),outCubic(v)),y-92-46*sin(v*PI),21*(1-.5*v),(i+r)%2,{mat:0,rot:v*5});duong(X+fx*30*v,y-66+190*v*v,21,(i+r+1)%2,{mat:0,rot:-v*4})}}});
  // mạch máu bên dưới
  g.beginPath();g.moveTo(-100,1500);for(let x=-100;x<=W+100;x+=50)g.lineTo(x,1040+18*sin(x/150+s.t));g.lineTo(W+100,1500);fill('#b32a45');g.beginPath();g.moveTo(-100,1500);for(let x=-100;x<=W+100;x+=50)g.lineTo(x,1074+18*sin(x/150+s.t));g.lineTo(W+100,1500);fill('#7e1737');
  for(let i=0;i<9;i++){const x=dem(i*250+s.t*330,2250)-160;redCell(x,1160+34*sin(i*2+s.t*2),.72,.4*sin(s.t+i))}
  for(let i=0;i<8;i++){const x=dem(i*281+120+s.t*330,2250)-160,y=1130+44*cos(i*2.4+s.t*2);if(f>0)glow(x,y,130,VANG,.8*f);duong(x,y,38,i%2,{seed:i,open:.4*f,smile:1,rot:.2*sin(s.t*3+i)});if(f>.2&&i%2===0){at(x-60,y,-PI/2,.42*f);flame(0,0,.9,{seed:i});done()}}
  for(let i=0;i<18;i++){const u=frac(s.t*.9+i/18),x=90+i*106;duong(x,lerp(870,1090,u*u),17,i%2,{mat:0,rot:u*4})}
  done();vignette(.26,'#5a1030')},
'em-be'(s){const d=s.on('day and night',.9,.3),n=.5-.5*cos(clamp(s.hit('day and night')+.3,0,3)*PI*1.3),w=s.on('whole menu',.6,.2,outBack),ng=d*n;camera(lerp(900,960,smooth(s.t/2)),lerp(560,540,s.p),lerp(1.22,1.02,smooth(s.t/2.4)));
  bg(mix('#8fe3c4','#0f3b4c',ng),mix('#d9f3da','#1f6570',ng),mix('#ffe9c4','#8a5a62',ng));for(let i=0;i<8;i++){g.save();fade(.3);xoan(130+i*240,170+110*(i%2),62,mix(BH2,'#5fb5a8',ng),10,2.3,i%2*PI);g.restore()}
  // cửa sổ: ngày và đêm thay nhau
  dot(1560,270,176,'#8a4a34');dot(1560,270,152,mix('#a9ecd6','#0a2a3c',ng));clip(()=>g.arc(1560,270,150,0,TAU),()=>{const a=clamp(s.hit('day and night')+.3,0,3)*1.3*PI;sun(1560-130*sin(a)*0+0,270+210*(1-cos(a))/2*1.4,54,{halo:1.6});dot(1560,270-300*(1+cos(a))/2,50,KEM);doiKhau(350,mix('#4fbf94','#175d66',ng),{amp:14,n:1})});line(1560,120,1560,420,'#8a4a34',12);line(1410,270,1710,270,'#8a4a34',12);
  box(-100,880,2200,400,mix('#d17c50','#4e2b40',ng));for(let i=0;i<9;i++)xoan(80+i*230,980+20*(i%2),44,mix('#e59a68','#6b3f55',ng),9,2.1,i);
  // rèm thổ cẩm
  for(const e of[-1,1]){at(960+e*960,0,e*.02*sin(s.t));path(e<0?'M0 0H250Q230 420 90 900H0Z':'M0 0H-250Q-230 420-90 900H0Z',DAT);for(let i=0;i<5;i++)rang(e<0?0:-240+i*26,e<0?240-i*26:0,150+i*150,40,5,KEM);done()}
  // nôi đan
  const lac=.05*sin(s.t*1.8);g.save();g.translate(960,1000);g.rotate(lac);g.translate(-960,-1000);path('M330 640Q300 900 520 960H1400Q1620 900 1590 640Z','#8a5230');
  // em bé
  g.save();const tho2=1+.012*sin(s.t*2.6);at(960,740,0,1,tho2);path('M-330-70C-320-210-120-250 60-240C300-230 420-120 410 40C400 170-300 170-330-70Z','#fff3dc');path('M120-240C300-230 420-120 410 40C404 130 180 150 20 140C220 60 260-120 120-240Z','#efd5b0');rang(-300,390,92,36,14,DAT);
   cuaTronBung(90,-50,118,ng,s);done();g.restore();
  const hx=560,hy=560;dot(hx,hy,190,'#ffc59c');clip(()=>g.arc(hx,hy,190,0,TAU),()=>{path(`M${hx+60} ${hy-200}Q${hx+260} ${hy} ${hx+40} ${hy+200}H${hx+260}V${hy-200}Z`,alpha('#d9764f',.25))});dot(hx-150,hy+50,40,'#f0a67c');for(let i=0;i<3;i++)curve(hx-10+i*10,hy-180,hx-40+i*36,hy-240,hx-70+i*50,hy-236,'#6b3326',16);oval(hx-86,hy+62,38,24,'#ff7f7088');oval(hx+116,hy+62,30,22,'#ff7f7088');
  const bu=.5+.5*sin(s.t*5);eyes(hx+20,hy-14,31,{gap:3.6,look:[.6,.3],shut:lerp(blink(s.t),.85,ng),bc:'#6b3326'});
  // bình sữa đất nung có vòi, dốc vào miệng
  at(hx+52,hy+76,0);oval(0,0,34+5*bu,26+3*bu,'#a63f45');at(2,-4,-.62+.03*sin(s.t*5));path('M0-15H60Q74-70 150-74Q258-70 262 6Q256 84 150 84Q74 80 60 18H0Z',DAT);path('M60 18Q74 80 150 84Q256 84 262 6Q220 50 150 46Q96 44 60 18Z',dark(DAT,.22));line(96,-52,96,58,KEM,6);line(222,-46,222,52,KEM,6);xoan(140,2,24,KEM,6,1.9);xoan(190,2,24,KEM,6,1.9,PI);done();done();
  dot(hx+218,hy+90,36,'#ffc59c');dot(hx+190,hy+4,34,'#ffc59c');
  path('M310 690Q960 860 1610 690L1560 880Q1500 990 1360 1000H560Q420 990 360 880Z','#c98a4a');clip(()=>g.addPath?poly2([[300,690],[1620,690],[1620,1010],[300,1010]]):0,()=>{});
  g.save();g.beginPath();g.moveTo(310,690);g.quadraticCurveTo(960,860,1610,690);g.lineTo(1560,880);g.quadraticCurveTo(1500,990,1360,1000);g.lineTo(560,1000);g.quadraticCurveTo(420,990,360,880);g.closePath();g.clip();for(let r=0;r<7;r++)for(let i=0;i<24;i++)box(300+i*58+(r%2)*29,700+r*46,46,34,(i+r)%2?'#e0a45c':'#b8783c',10);g.restore();g.beginPath();g.moveTo(310,690);g.quadraticCurveTo(960,860,1610,690);pen('#8a5230',22);g.restore();
  for(const e of[-1,1]){at(960+e*430,1000,-e*.2);path('M-60 0Q0 60 60 0L50 34Q0 76-50 34Z','#8a5230');done()}
  // thực đơn chỉ có một món
  if(w>0){at(1560,lerp(1100,690,w),.05,1.1);box(-150,-170,300,330,'#8a4a34',14);box(-132,-152,264,294,KEM,8);for(let i=0;i<3;i++)coc(-62,-52+i*96,.5,{sua:.9});for(let i=0;i<3;i++){line(-14,-84+i*96,106,-84+i*96,DAT,9);line(-14,-62+i*96,66,-62+i*96,DAT2,7)}done()}
  done();vignette(.25,'#2a1030')},
});
function cuaTronBung(x,y,r,ng,s){glow(x,y,r*2.1,'#ffd35a',.7);dot(x,y,r+16,DAT);dot(x,y,r+7,KEM);clip(()=>g.arc(x,y,r,0,TAU),()=>{box(x-r,y-r,2*r,2*r,'#ff9f8c');for(let i=0;i<3;i++)longMao(x-80+i*84,y+r+30,62,170+20*(i%2),XS.giua,1,{seed:i,vach:0});line(x-r,y+58,x+r,y+58,KEM,12);for(let i=0;i<3;i++)tho(x-74+i*70,y+56,.52,{cat:.5+.5*sin(s.t*10+i*2),seed:i});for(let i=0;i<4;i++){const u=frac(s.t*.5+i/4);duong(x-r+u*2*r,y+88,15,i%2,{mat:0,rot:u*5})}});ring(x,y,r,alpha('#ffffff',.6),6,3.4,4.6)}
KZ.film({
'tat-den'(s){const a=s.at('one by one'),b=s.at('go out')+.35,k=clamp((s.t-a)/(b-a)),n=6,off=i=>smooth((k*n-i)/.35),sang=1-smooth(k)*.93,V=[[200,860],[640,960],[1100,880],[1560,980]],gr=s.on('grows up',.8,.2);
  camera(lerp(900,980,s.p),lerp(610,540,smooth(s.t/2.5)),lerp(1.28,1.02,smooth(s.t/3)));nenXuong(sang,60);
  const D=[[0,0],[2,1],[1,0],[3,1],[0,1],[2,0]],ti=(v,r)=>D.findIndex(q=>q[0]===v&&q[1]===r);
  V.forEach(([x,h],v)=>longMao(x,1090,330,h,mauX('giua',lerp(sang,sang*.9,.5)),sang,{seed:v}));
  V.forEach(([x,h],v)=>{for(let r=0;r<2;r++){const y=430+r*330+(v%2)*40,i=ti(v,r),o=i<0?0:off(i),l=i<0?1-smooth(k*n):1-o,tt=i<0?0:(k*n-i)*(b-a)/n;cuaTron(x+(v%2?-74:74),y-96,50,.5*l*(.6+.4*sin(s.t*5+v)),max(sang,l));banCong(x,y,330,max(sang,l*.9));den(x+(v%2?96:-96),y-270,.72,l,{seed:i+3,khoi:o>.3&&o<1||tt>0&&tt<1.6});
      if(i<0){if(l>0)keo(x-30,y-46,.7,.3,'#cfe6e4',.4);return}
      // mỗi thợ: làm nốt, tắt đèn, treo kéo, đi ra
      const di=clamp((tt-.35)/1.5),fx=v%2?-1:1;if(tt<.35){tho(x+fx*-16,y,.98,{dir:fx,cat:.5+.5*sin(s.t*lerp(9,4,s.p)+i),seed:i,sang:max(sang,l),look:o>.1?[-.4,-.8]:[.6,0],smile:o>.1?0:.8});const u=frac(s.t*.8+i*.3);if(k<=0&&gr<1)cap(x+fx*(150-60*u),y-60,.5,{seed:i})}
      else if(di<1){g.save();fade(1-smooth((di-.8)/.2));tho(x+fx*(-16+di*120),y,.98*(1-.12*di),{dir:fx,keoCo:0,di:1,seed:i,sang:max(sang,.45),smile:.1,mood:.5,met:.6,look:[.5,.3],rh:[60,-30]});at(x+fx*(-16+di*120)+fx*62,y-30,0,.9);box(-26,-4,52,38,'#8a5230',8);path('M-10-4Q0-20 10-4','#5a2a35',6);line(-26,14,26,14,VANG,5);done();g.restore()}
      if(tt>.3){line(x-fx*50,y-150,x-fx*50,y-136,NAU,7);keo(x-fx*50,y-98,.62,.02,mix('#6d6a90','#cfe6e4',max(sang,.3)),PI+.08*sin(s.t*2+i)*max(0,1-tt/3))}}});
  // đứa trẻ lớn lên và bát cháo: khung tròn góc trên
  const kh=bump(s.t,.05,.5,a-.5,a+.1);if(kh>0){at(960,330,0,outBack(kh));dot(0,0,268,DATT);dot(0,0,252,KEM);clip(()=>g.arc(0,0,250,0,TAU),()=>{box(-260,-260,520,520,'#bfeccb');doiKhau(120,'#5fbf9f',{n:2});const t2=clamp(gr);dan('be',0,232,lerp(.72,1.18,t2),{lh:[-20,-78],rh:[58,-96+16*sin(s.t*6)],lhT:1,open:.3+.3*sin(s.t*6),smile:.8,look:[.4,.5],camT(){path('M-44-10H52Q46 40 4 42Q-38 40-44-10Z','#a5683d');oval(4,-10,48,12,'#f3d9a0')},cam(){line(-6,-26,-34,26,'#8a5230',9)}})});done()}
  if(k>.98){const e=clamp((s.t-b)/.8);dim(.25*e,'#0c0824')}done();vignette(lerp(.25,.5,k),'#120a2a')},
'hop-ly-tat'(s){const p=s.on('paying workers',1.2,.2,inOut),c2=s.on('paying workers',.55,.4,inOut),n=s.on('a drink',.8,.1,inOut),tat=s.on('never see again',.22,-.25);
  camera(lerp(lerp(650,1330,c2),1010,n),lerp(lerp(560+40*sin(s.t),640,c2),540,n),lerp(lerp(1.72-.16*smooth(s.t/2),1.75,c2),1.02,n),.012*sin(s.t*.9)*(1-n));bg('#241a44','#3a2a5c','#5a4070');for(let i=0;i<9;i++){g.save();fade(.5);longMao(-10+i*260,760,190,500+80*sin(i*2),'#46376f',0,{seed:i,vach:1});g.restore()}
  den(330,-20,1.5,.8*(1-tat),{day:150,khoi:tat>0});glow(700,460,900,'#ffcf6a',.35*(1-tat));
  box(-200,120,2400,26,'#6b4a7a');for(let i=0;i<6;i++){const x=1130+i*140;line(x,146,x,172,KEM2,8);if(i<5||n>.7)keo(x,232,.95,.02,'#a9b8d0',PI+.05*sin(s.t*1.6+i)*(1+(i===5?3*(1-tat):0)))}
  box(-200,800,2400,500,'#7a4636');box(-200,800,2400,22,'#a5683d');for(let i=0;i<8;i++)curve(-100+i*300,860+20*(i%3),60+i*300,850+20*(i%3),200+i*300,870+20*(i%3),'#66372c',6);
  at(700,620,-.02);path('M-470-330Q-240-372 0-330Q240-372 470-330V230Q240 190 0 232Q-240 190-470 230Z','#5a2a35');path('M-450-340Q-230-380 0-340V214Q-230 174-450 210Z',KEM);path('M450-340Q230-380 0-340V214Q230 174 450 210Z','#fbe6c2');line(0,-338,0,212,'#d9b98a',6);
  // mỗi cột một tuổi: cốc sữa rơi xuống trang giấy, càng về sau càng vắng
  const C=[5,5,4,2,1,0,0],m=C.length,lat=s.on('It makes sense',1.9,.1,x=>x);for(let c=0;c<m;c++){const x=-390+c*130,h=C[c];line(x-46,150,x+46,150,'#a63f45',6);const u=clamp(lat*m-c*.86);if(u<=0)continue;for(let q=0;q<h;q++){const e=clamp(u*2.4-q*.32);if(e>0){at(x-6,146-q*82-160*(1-outCubic(e)),.3*(1-e),.5,.5*(1-.22*bump(e,.8,.9,.92,1)));fade(e*3);coc(0,0,1,{sua:.95});done()}}if(!h&&u>.1){g.save();g.lineCap='round';line(x-22,86,x+22,130,'#ee5a4a',12*outBack(u*2));line(x+22,86,x-22,130,'#ee5a4a',12*outBack(u*2-.4));g.restore()}}done();
  // hộp lương: xu cuối cùng lăn ra, thợ úp hộp lắc
  const lac=bump(p,.55,.7,.9,1);at(1290,800-90*lac,.16*lac*sin(s.t*26));path('M-150-150H150L132 0H-132Z','#a5683d');path('M60-150H150L132 0H60Z','#8a5230');line(-146,-104,146,-104,VANG,10);xoan(0,-52,26,VANG,7,2);oval(0,-150,150,26,'#3b1a26');const cn=round(12*(1-clamp(p*2)));for(let i=0;i<cn;i++)oval(-90+(i%5)*44,-152-floor(i/5)*16,32,12,i%2?VANG:'#e9a83a');
   if(p>.6&&tat<.6){g.save();fade(1-tat);at(0,-60,0,outBack((p-.6)/.3));tag(0,0,'0',{size:88,b:'#a63f45',r:.05});done();g.restore()}done();
  for(let i=0;i<4;i++){const q=clamp((s.hit('paying workers')+.25-i*.2)/.6);if(q>0&&q<1){at(lerp(1290,1560+i*20,q),620-240*sin(q*PI)+130*q,q*8);oval(0,0,30,30*abs(cos(q*9))+6,VANG);done()}}
  // thợ cuối: nhìn hộp rỗng, treo kéo lên, giật dây tắt đèn
  const w=n;tho(lerp(1690,1720,w),850,2.1,{dir:w>.3?1:-1,keoCo:w<.7?1:0,cat:0,cx:w<.7?lerp(96,70,w):96,cy:-86-90*w,sang:.7*(1-tat*.6),met:.35,mood:.7,smile:lerp(.2,-.4,p),look:w>.3?[.4,-.8]:[.7,.3],seed:1,rh:w>.7?[lerp(64,-6,tat),lerp(-150,-60,tat)]:undefined});
  if(tat>0){dim(.8*tat,'#0c0824');const e=blink(s.t*1.6,.3);g.save();fade(tat);eyes(1737,581,30,{gap:2.7,look:[-.4,.2],shut:e,mood:.6,bc:'#7fe6c6'});g.restore();for(let i=0;i<3;i++){const u=frac(s.t*.5+i/3);g.save();fade(.35*sin(u*PI)*tat);dot(330+30*sin(u*6+i),200-160*u,18+18*u,'#b7a6d8');g.restore()}}
  done();vignette(.42,'#120a2a')},
'thu-vat'(s){const A=[s.at('Cats do it'),s.at('Mice do it'),s.at('cows do it')],e=s.on('In every other mammal',.9,.25,inOut),c=s.on('closes after childhood',.6,.2);
  if(e<1){bg(KEM);const tat=i=>1-smooth((s.t-A[i]-.25)/.3),nl=(i,cx,c1,c2)=>{box(cx-420,-50,840,1200,vgrad(0,H,c1,c2));for(let q=0;q<6;q++){g.save();fade(.3);xoan(cx-260+(q%2)*480,150+q*160,56,KEM,9,2.2,q);g.restore()}box(cx-420,900,840,300,dark(c2,.35));rang(cx-420,cx+420,900,34,16,dark(c2,.35))};
    const nh=i=>1+.05*bump(s.t,A[i]-.1,A[i]+.1,A[i]+.25,A[i]+.6);g.save();if(e>0){g.translate(960,540);g.scale(1+e*.2,1+e*.2);g.translate(-960,-540)}
    split(3,[cx=>{nl(0,cx,'#8fe3c4','#35b09a');at(cx,900,0,nh(0));meo(0,0,1.7,{bung:tat(0),shut:tat(0)<.5?undefined:0});done()},cx=>{nl(1,cx,'#ffd9a0','#e58a58');at(cx,900,0,nh(1));chuot(0,0,1.85,{bung:tat(1)});done()},cx=>{nl(2,cx,'#c79bd0','#7a4a86');at(cx+36,900,0,nh(2));bo(0,0,1.12,{bung:tat(2),look:tat(2)<.5?[-.7,.7]:[.3,.1],mood:tat(2)<.5?.9:0,smile:tat(2)<.5?-.2:.5,dir:-1});done()}],{p:.55+s.t/.5,line:KEM});g.restore()}
  if(e>0){g.save();g.beginPath();g.arc(960,620,max(.01,e*1250),0,TAU);g.clip();const p=GIO.dem;camera(lerp(620,1080,smooth((s.hit('In every other mammal')-.6)/3)),640,1.32);lang(p,{dx:500,nha:0,trang:[960,300,150],y:820});
    const L=[['ngua',210,830,1.15],['cho',500,930,1.1],['de',760,840,1.1],['tho',1010,960,1.15],['lon',1270,860,1.15],['meo',1500,960,.72],['bo',1740,850,.8]];
    L.forEach(([k,x,y,sc],i)=>{const o=1-smooth((c*9-i*.9)/.6),yy=y+3*sin(s.t*2+i);k==='meo'?meo(x,yy,sc,{bung:o,seed:i}):k==='bo'?bo(x,yy,sc,{bung:o,dir:-1,seed:i}):thu(k,x,yy,sc,{bung:o,seed:i,dir:i%2?-1:1})});
    done();g.restore();if(e<1)ring(960,620,e*1250,KEM,24)}
  vignette(.28,'#1a1030')},
'rot-sua-dong'(s){const r=s.t-s.at('pour fresh milk')+.1,n=s.on('Nobody snips',.6,.2),f=s.on('floats right past',1.2,.2,inOut),muc=lerp(1180,770,outCubic(r/1.6)),dx=max(0,r)*200;camera(lerp(960,1040,f),lerp(440,600,smooth((r+.6)/1.2)),lerp(1.12,1,smooth(s.t/2))+.12*n-.06*f);
  nenXuong(.04,dx*.25);for(let i=-1;i<5;i++){const w=560,k=floor(dx*.5/w)+i,x=i*w-dem(dx*.5,w)+230;longMao(x,1120,330,860+90*rand(k*3+2),mauX('giua',.06),0,{seed:k});cuaTron(x+30,560,64,0,.12,{bien:1});banCong(x,660,330,.05);line(x-86,456,x-86,470,NAU,7);keo(x-86,512,.7,.02,'#8f93b8',PI+.05*sin(s.t*2+k));den(x-60,120,.75,0,{seed:k})}
  // mạng nhện lười nhác
  for(let i=0;i<2;i++){at(180+i*1420,100,0,i?-1:1,1);for(let q=1;q<5;q++){g.beginPath();for(let a=0;a<5;a++){const u=a/4*PI/2,v=q*44;a?g.quadraticCurveTo(cos(u-PI/16)*v*.84,sin(u-PI/16)*v*.84,cos(u)*v,sin(u)*v):g.moveTo(v,0)}pen('#b7a6d866',4)}for(let a=0;a<5;a++)line(0,0,cos(a/4*PI/2)*190,sin(a/4*PI/2)*190,'#b7a6d866',4);done()}
  if(r<.3){const v=smooth((r+.3)/.6);if(v<1){const zz=1+3.2*inCubic(v);g.save();fade(1-smooth((v-.6)/.4));g.translate(960,620);g.scale(zz,zz);g.translate(-960,-620);const p=GIO.toi;lang(p,{dx:2300,trang:[430,230,100]});const u=smooth((s.t-.15)/.8);dan('ba',240,1000,1.5,{seed:4,smile:.8,look:[.7,-.2],rh:[86,-110],cam(){coc(0,36,.55,{sua:.7})}});dan('rau',1690,1000,1.55,{dir:-1,seed:6,smile:.8,rh:[90,-150],shut:1,cam(){coc(0,36,.55,{rot:-1})}});dan('bim',940,1130,2.9,{bung:0,seed:2,smile:.9,ria:0,nod:-.16*u,shut:u>.6?1:undefined,look:[.3,-.6],lh:[-88,-22],rh:[lerp(96,100,u),lerp(-100,-150,u)],cam(){coc(0,36,.6,{rot:-1.05*u,sua:u>.5?0:.8})}});vignette(.3,p.toi);g.restore()}}
  if(r>0){const x=960,yb=min(muc+20,-120+r*2600),w=150*(.8+.2*smooth(r*2))*(1-.55*f);path(`M${round(x-w*.6)} -400H${round(x+w*.6)}L${round(x+w*.72+10*sin(s.t*9))} ${round(yb)}H${round(x-w*.72+8*sin(s.t*8+1))}Z`,'#fffaf0');path(`M${round(x+w*.2)} -400H${round(x+w*.6)}L${round(x+w*.72+10*sin(s.t*9))} ${round(yb)}H${round(x+w*.3)}Z`,'#e6dcef');glow(x,yb,420,'#fff3dc',.45);
    dongSua(muc,900,{dx:-dx,s:.86,amp:22});for(let i=0;i<14;i++){const u=frac(s.t*1.5+i/14);dot(x+(rand(i)-.5)*460*u,muc-150*sin(u*PI)*rand(i+5),14*(1-u)+4,'#fffaf0')}
    const C=[[0,1.55,0],[430,1.2,1],[-470,1.3,2],[860,1.05,3],[-900,1.15,4]];for(const [ox,sc,i]of C){const vao=clamp(r/1-.25*i),xx=x+ox*vao+f*(i%2?500:380)*(1+i*.12)+30*sin(s.t+i*2),yy=lerp(-200,muc+34+(i%3)*66+14*sin(s.t*2.4+i),outCubic(vao));if(vao>0)cap(xx,yy,sc,{seed:i,rot:.14*sin(s.t*1.7+i),look:n>.4?[i%2?.8:-.8,-.6]:[.4,-.3],mood:.8,smile:n>.4?-.3:.5,open:n>.4?.3+.3*abs(sin(s.t*4+i)):.2})}
    // gõ cửa mà không ai ra
    if(n>0&&f<.8)for(let i=0;i<3;i++){const u=frac(s.t*1.6+i/3);g.save();fade((1-u)*.8*(1-f));ring(830+0*i,560,70+u*70,KEM,7,-.6,.6);g.restore()}}
  done();vignette(.45,'#0c0824')},
'vi-khuan'(s){const d=s.at('delivered dessert')-.25,k=s.t-d,w=s.on('Trillions',.8,.25,inOut),cl=['#b6e34f','#ff9f5a','#c79bff','#ffd34d','#7fe6c6','#ff8fc0'];camera(960,lerp(420,560,smooth(s.t/1.6)),lerp(1.24,1,w)+.08*smooth(k/.8));nenGia(s.t);
  // đám đông sau
  for(let r=0;r<3;r++)for(let i=0;i<13;i++){const x=(i+.5*(r%2))*160-30+20*rand(i+r*9),y=440+r*96;g.save();khuan(x,y+8*sin(s.t*2.5+i*1.7+r),.72+.12*r,{c:mix(cl[dem(i+r*2,6)],'#4a2470',.5-.17*r),seed:i+r*13,tay:0,look:k>0?[0,-1]:[sin(s.t+i)*.6,.1],open:k>0?.6:0,nhay:k>0?.5:0});g.restore()}
  for(let i=0;i<4;i++)den(240+i*480,-40,1,1,{seed:i,day:110+40*(i%2)});
  // bàn dài trải khăn
  g.save();g.translate(0,lerp(200,0,outCubic(s.t/.8)));path('M-100 830H2020V1300H-100Z','#8a4a44');box(-100,806,2120,54,KEM,10);for(let i=0;i<18;i++)path(`M${-90+i*120} 852h112l-56 58z`,i%2?DAT:KEM);
  const P=[170,560,960,1350,1750,2150];P.forEach((x,i)=>khuan(x,806,1.95,{c:cl[i],seed:i,yem:1,look:k>0?[0,-1]:[i<3?.6:-.6,.2],mood:k>0?.9:.1,open:k>0?.85:.12+.12*sin(s.t*3+i),nhay:k>.2?.6:0,len:42+8*(i%3)}));
  P.forEach((x,i)=>{oval(x+190,836,96,20,'#c9b0a0');oval(x+190,830,94,17,'#ffffff');});g.restore();
  // mưa đường
  if(k>0)for(let i=0;i<16;i++){const t0=i*.13,u=k-t0;if(u<0)continue;const x=120+dem(i*617,1700),yd=i<6?P[i]+0:0,X=i<6?P[i]+190:x,Y=i<6?min(806,-160+1500*u*u):-160+1250*u*u;if(Y<1300)cap(X,Y,i<6?1.05:.8+.3*rand(i),{seed:i,rot:i<6&&Y>=806?0:u*2*(i%2?1:-1),mood:.9,open:.5,smile:-.2})}
  done();if(k>0&&k<.5)glow(960,-60,900,'#fff3dc',.7*(1-k*2));vignette(.4,'#1c0a38')},
'tiec'(s){const k=s.at('everybody makes gas'),g0=s.t-k+.2,cl=['#b6e34f','#ff9f5a','#c79bff','#ffd34d','#7fe6c6','#ff8fc0'],b=abs(sin(s.t*5.2)),ep=smooth((g0-.6)/2.2);camera(960,560,1.06+.018*b-.05*ep,.012*sin(s.t*2.6));nenGia(s.t,1);
  // quả cầu gốm lấp lánh
  at(960,-20);line(0,0,0,170,KEM,6);dot(0,230,82,DAT);clip(()=>g.arc(0,230,80,0,TAU),()=>{for(let r=0;r<6;r++)for(let i=0;i<9;i++){const u=frac(i/9+s.t*.12+r*.05)*2-1;box(u*86-9,156+r*27,17*sqrt(1-u*u*.9),22,[KEM,VANG,'#ff7a5a',BH][dem(i+r,4)],4)}});done();for(let i=0;i<8;i++){const a=i/8*TAU+s.t*.4;g.save();fade(.18);poly([[960+cos(a)*80,210+sin(a)*80],[960+cos(a-.07)*1600,210+sin(a-.07)*1600],[960+cos(a+.07)*1600,210+sin(a+.07)*1600]],[KEM,VANG,'#ff7a5a',BH][i%4]);g.restore()}
  for(let r=0;r<2;r++)for(let i=0;i<11;i++)khuan((i+.5*(r%2))*190-20,680+r*80,.68+.14*r,{c:mix(cl[dem(i+r*2,6)],'#4a2470',.4-.2*r),seed:i*2+r*7,nhay:1,mu:i%2,open:.4});
  const P=[[210,980,1.75],[620,1030,2],[1080,1010,1.9],[1500,1030,2.05],[1840,970,1.7]];P.forEach(([x,y,sc],i)=>khuan(x,y,sc,{c:cl[i],seed:i,nhay:g0>0?.5:1,mu:1,open:g0>0?.2:.75,smile:1,shut:0,mood:g0>0?.9:.2,look:g0>0?[0,-.6]:[sin(s.t*3+i),0]}));
  // khí: mỗi đứa một bóng, lớn dần, ép kín khung
  for(let i=0;i<24;i++){const u=g0-.09*i;if(u<0)continue;const q=P[i%5],e=outCubic(u/1.5),x=q[0]+(rand(i+2)-.5)*560*e+30*sin(s.t*1.4+i),y=q[1]-150-(760*rand(i+7)+120)*e;bongKhi(x,y,(46+120*rand(i+11))*outBack(clamp(u/1.1))*(1+.5*ep),{seed:i,mat:i%4===0,c:['#d6f59a','#c8f08a','#e8f7a0'][i%3],a:.86})}
  if(g0<0||1)for(let i=0;i<30;i++){const u=frac(rand(i)+s.t*.28);at(W*rand(i+40),-40+1160*u,s.t*3+i);box(-8,-14,16,28,[KEM,VANG,'#ff7a5a',BH][i%4],3);done()}
  done();vignette(.35,'#1c0a38')},
'nuoc-keo'(s){const n=s.t-s.at('pulls in water')+.2,o=s.at('only one way out')-.2,k=s.t-o,xoay=smooth((k+.6)/1);
  const cat=s.on('way out',.12,-.55);if(cat<1){camera(960,540,1+1.6*inCubic(clamp(k/1.1)),.05*sin(s.t*2));nenGia(s.t);const m=lerp(930,620,smooth(n/1.5));
    // cửa duy nhất, có đèn hai bên
    const kr=.75+.25*smooth((k+.4)/.5);for(const d of[-1,1])den(960+d*250,250,1.1,.5+.5*xoay,{seed:d+2});glow(960,540,360,'#ffd35a',.6*xoay);cuaTron(960,540,150*kr,xoay*(.35+.12*sin(s.t*20)*clamp(k*2)));
    for(const d of[-1,1])if(n>0)for(let i=0;i<4;i++){const y=170+i*170;g.save();g.lineCap='round';curve(960+d*1000,y,960+d*(840-60*sin(s.t*3+i)),y+30,960+d*(780-40*i),y+260,'#7fd8ea',34*smooth(n*1.6-i*.2));g.restore()}
    if(n>-.3){g.save();fade(clamp((n+.3)*3));dongSua(m,900,{c:'#8fe6f0',dx:s.t*300,amp:30});g.save();fade(.55);dongSua(m+70,900,{c:'#4fb8d6',dx:s.t*420,amp:26});g.restore();g.restore()}
    for(let i=0;i<9;i++){const a=i/9*TAU+s.t*lerp(.5,2.2,xoay),R=lerp(620,330,xoay)*(1-.5*clamp(k/1.1)),x=960+cos(a)*R*1.25,y=lerp(m+20+(n<0?-60*abs(sin(s.t*5+i)):30*sin(s.t*2+i)),560+sin(a)*R*.7,xoay);if(i%3===0)khuan(x,y+70,1.5,{c:['#b6e34f','#ff9f5a','#c79bff'][i/3],seed:i,mood:1,open:.6,smile:-.4,look:xoay>.4?[clamp((960-x)/300,-1,1),0]:[0,-.4],mu:1,rot:.3*sin(s.t*3+i)});else if(i%3===1)bongKhi(x,y-60*(1-xoay),120,{seed:i,mat:1});else cap(x,y,1.3,{seed:i,mood:.9,open:.4,smile:-.3,rot:a})}
    done();vignette(.42,'#1c0a38')}
  else{const p=GIO.dem,q=s.t-(s.at('way out')+.6);camera(960,560,1.12-.08*smooth(q/.8));lang(p,{dx:1500,trang:[960,230,120]});for(const [x,y,sc,i]of[[330,850,.95,1],[960,840,1,2],[1590,850,.95,3]])buiCay(x,y,sc,{c:dark(p.bui,.1),key:'dx',seed:i+2,rung:1,mat:1,nhin:[.7*sin(s.t*2+i),-.2]});for(const [x,y,sc,i]of[[60,1060,1.1,4],[660,1080,1.15,5],[1290,1080,1.15,6],[1880,1060,1.1,7]])buiCay(x,y,sc,{c:p.bui,key:'dg',seed:i+2,rung:1,mat:1,nhin:[.7*sin(s.t*2.4+i),-.5]});
    for(let i=0;i<24;i++){const u=frac(s.t*.9+i/24);g.save();fade(1-u);at(60+i*80+40*sin(i),760-300*sin(u*PI)+u*240,u*7+i,1.5);path('M0 0Q13-20 0-44Q-13-20 0 0Z',i%2?p.co:'#6fd2b6');done();g.restore()}
    dom(1010,330,.8,{glow:1,look:[.1,.8],mood:1,smile:-.1,open:.2});done();vignette(.35,p.toi)}},
});
// ruột già: hang tím nhiều ngăn
function nenGia(t,vui=0){bg('#2b1050','#56207a','#8a2f86');glow(960,420,1000,vui?'#ff8fc0':'#c45ab8',.45);for(let i=0;i<7;i++){const x=-60+i*340,b=8*sin(t*1.1+i);path(`M${x} -80Q${round(x+170)} ${round(330+b)} ${x+340} -80Z`,'#6a2a8a');path(`M${x+30} -80Q${round(x+170)} ${round(270+b)} ${x+310} -80Z`,'#7d3799');curve(x+90,40,x+130,130+b,x+190,150+b,'#b86cc8',9)}for(let i=0;i<8;i++){g.save();fade(.35);xoan(100+i*250,430+60*(i%2),50,'#d98ad0',8,2.1,i);g.restore()}g.beginPath();g.moveTo(-100,1300);for(let i=0;i<9;i++){const x=-100+i*270;g.quadraticCurveTo(x+135,520+24*sin(t+i),x+270,640)}g.lineTo(2300,1300);fill('#48196c')}
function meo(x,y,s,o={}){const {bung=null,t=T,seed=0,dir=1}=o,c='#f08a4a',d='#c8603a';at(x,y,0,s*dir,s);softShadow(0,4,130,18,.35);g.save();g.lineCap='round';g.beginPath();g.moveTo(80,-30);g.bezierCurveTo(170,-20,170,-120,130+14*sin(t*2+seed),-170);pen(d,28);g.restore();path('M-84 0C-110-110-70-200 0-204C70-200 110-110 84 0Q0 22-84 0Z',c);path('M24-202C80-180 108-100 84 0Q60 10 30 12C70-60 70-150 24-202Z',d);for(const e of[-1,1]){oval(e*44,-2,32,16,'#ffd9b0')}
  if(bung!=null)cuaBung(0,-86,46,bung,{t});at(0,-236,.04*sin(t*1.6+seed));poly([[-74,-20],[-70,-108],[-14,-62]],c);poly([[74,-20],[70,-108],[14,-62]],d);poly([[-62,-40],[-60,-84],[-30,-60]],'#ffb3a0');oval(0,-10,86,68,c);for(let i=-1;i<2;i++)line(i*20,-74,i*15,-48,d,9);oval(0,18,34,22,'#ffe6c8');eyes(0,-16,19,{gap:4,seed,look:[0,.4],c:'#fff6c8',shut:o.shut===0?0:undefined,bc:NAU});path('M-9 4h18l-9 10z','#ee5a4a');mouth(-8,18,16,{smile:.8});mouth(8,18,16,{smile:.8});for(const e of[-1,1])for(let i=0;i<3;i++)line(e*40,12+i*9,e*96,4+i*14,KEM,4);done();done()}
function chuot(x,y,s,o={}){const {bung=null,t=T}=o,c='#8a7aa8',d='#66587f';at(x,y,0,s);softShadow(0,4,110,16,.35);g.save();g.lineCap='round';g.beginPath();g.moveTo(-66,-16);g.bezierCurveTo(-150,0,-150,-90,-112+10*sin(t*3),-130);pen('#ffb3a0',12);g.restore();path('M-78 0C-100-90-60-180 0-184C60-180 100-90 78 0Q0 20-78 0Z',c);path('M22-182C72-160 98-90 78 0Q50 12 30 12C64-50 62-130 22-182Z',d);oval(-30,2,28,13,'#ffb3a0');oval(34,2,28,13,'#ffb3a0');if(bung!=null)cuaBung(0,-74,42,bung,{t});
  at(4,-202,.05*sin(t*3));for(const e of[-1,1]){dot(e*62,-54,46,e<0?c:d);dot(e*62,-54,30,'#ffb3a0')}path('M-66-20C-66-76 66-76 66-20C60 24 30 46 6 48C-26 46-60 24-66-20Z',c);eyes(2,-18,17,{gap:3.5,seed:2,bc:NAU,look:[0,.4]});dot(6,32,12,'#ee5a4a');box(-3,46,9,16,'#ffffff',2);box(7,46,9,16,'#ffffff',2);for(const e of[-1,1])for(let i=0;i<2;i++)line(6+e*20,32+i*8,6+e*68,24+i*16,KEM,4);
  // mẩu phô mai
  done();at(66,-86,.1+.05*sin(t*5));path('M-34 20L40 20L40-6L-34-34Z',VANG);dot(6,4,7,'#e09a30');dot(-16,2,5,'#e09a30');done();dot(50,-68,12,'#ffb3a0');done()}
// thú trong đàn: dáng gốm vẽ, mỗi loài một nét
function thu(k,x,y,s,o={}){const {bung=null,t=T,seed=0,dir=1}=o,K={ngua:['#7a4a5a',NAU],cho:['#d99a5a','#8a5230'],de:['#e9e0d6','#b8a79a'],tho:['#f3d0b8','#c98a7a'],lon:['#f0a0a0','#c96a76']}[k],[c,d]=K;at(x,y,0,s*dir,s);softShadow(0,4,150,18,.4);
  if(k==='tho'){path('M-84 0C-110-80-50-130 10-124C80-120 100-60 86 0Q0 18-84 0Z',c);dot(-86,-34,24,'#ffffff');for(const e of[0,1]){at(50+e*26,-170,.12*e+.05*sin(t*2+seed));oval(0,-52,17,58,e?c:d);oval(0,-50,8,42,'#ff9aa0');done()}dot(62,-130,50,c);eyes(74,-138,11,{gap:2.8,seed,bc:d});dot(98,-120,7,'#ee5a4a');if(bung!=null)cuaBung(-6,-58,36,bung,{t})}
  else{const cao=k==='ngua'?150:k==='de'?104:k==='cho'?96:76,L=k==='ngua'?120:96;g.save();g.lineCap='round';for(const q of[-1,-.72,.72,1])line(q*L*.8,-cao,q*L*.8,-8,abs(q)<1?d:c,k==='ngua'?26:22);g.restore();path(`M${-L}-${cao+80}C${-L*.3}-${cao+104} ${L*.4}-${cao+96} ${L}-${cao+86}C${L+26}-${cao+30} ${L}-${cao-10} ${L*.6}-${cao-14}Q0-${cao-34}-${L*.7}-${cao-10}C${-L-26}-${cao+10}-${L+20}-${cao+60}-${L}-${cao+80}Z`,c);
    const hx=L+20,hy=-cao-110;if(k==='ngua'){path(`M${L-40}-${cao+80}L${hx-6} ${hy-70}L${hx+50} ${hy-46}L${L+16}-${cao+30}Z`,c);path(`M${L-60}-${cao+90}Q${L-50} ${hy-60} ${hx+4} ${hy-92}L${hx+4} ${hy-50}Q${L-14} ${hy} ${L-24}-${cao+70}Z`,d);at(hx+26,hy-60,.35);oval(26,14,62,32,c);oval(66,20,24,24,'#d9a8a0');done();eye(hx+34,hy-60,10,{});poly([[hx+4,hy-82],[hx+14,hy-122],[hx+30,hy-86]],c);curve(-L,-cao-70,-L-50,-cao-40,-L-40+8*sin(t*2),-cao+50,d,22)}
    else{at(hx,hy+50);if(k==='de'){curve(-4,-40,-20,-90,-56,-96,d,13);curve(14,-42,6,-98,-30,-112,d,13);path('M20 44L30 90L42 42Z',d)}oval(10,0,52,46,c);oval(48,14,30,22,k==='lon'?'#ffc0b8':k==='de'?'#ffffff':d);if(k==='lon'){dot(44,14,5,NAU);dot(58,14,5,NAU);poly([[-20,-34],[-14,-72],[16,-44]],d)}else dot(72,8,9,NAU);if(k==='cho')path('M-20-40C-60-40-56 20-34 26C-18 10-14-20-20-40Z',d);if(k==='de')path('M-30-14Q-66-10-70 12Q-44 16-26 4Z',d);eyes(14,-10,10,{gap:2.7,seed,bc:d});done();k==='lon'?ring(-L-18,-cao-50,16,d,8,0,5):curve(-L,-cao-66,-L-46,-cao-90,-L-50+16*sin(t*6+seed),-cao-130,k==='de'?d:c,18)}
    if(bung!=null)cuaBung(-4,-cao-42,40,bung,{t})}done()}

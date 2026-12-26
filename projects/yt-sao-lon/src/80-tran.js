// BỨC TƯỜNG THỨ HAI: trần của sao đỏ, và hai chiếc cúp
KZ.enter({'tuong-hai':{type:'wipe',dir:'left',len:.55},'trong-suot':{type:'zoom',x:960,y:420,len:.6},'cung-tran':{type:'wipe',dir:'up',len:.55},'hai-cup':{type:'iris',x:960,y:560,len:.55}});
// trần kính bắt bu lông, y = mặt dưới
function tranKinh(y,o={}){const {day=46,nut_:nu=0,nx=0,c='#bff2ff'}=o;g.save();fade(.42);box(-400,y-day,2720,day,c);g.restore();box(-400,y-day-16,2720,18,'#2a4a8a');box(-400,y-day-16,2720,6,'#7ab0e8');box(-400,y-4,2720,10,'#eafcff');for(let i=0;i<19;i++){const x=-60+i*118;box(x-9,y-day-30,18,day+34,'#3a5fa8',5);dot(x,y-day-22,13,'#dfe9ff');dot(x-3,y-day-25,5,'#ffffff')}g.save();fade(.55);for(let i=0;i<9;i++)poly([[i*240-40,y-6],[i*240+40,y-day],[i*240+76,y-day],[i*240-4,y-6]],'#ffffff');g.restore();
  if(nu>0)for(let i=0;i<9;i++){const a=PI*.02+i/8*PI*.96*1+(rand(i)-.5)*.2,L=(60+150*rand(i+4))*nu;for(const d of[-1]){const mx=nx+cos(a)*L*.5,my=y-day/2+sin(a)*d*L*.16;g.beginPath();g.moveTo(nx+cos(a)*40,y-day/2);g.lineTo(mx,my+8*(i%2?1:-1));g.lineTo(nx+cos(a)*L*1.4,y-day/2-8*(i%3-1));pen('#ffffff',5)}}}
KZ.film({
'tuong-hai'(s){
  const u=s.t,ph=s.on('loãng thêm nữa',.35,.2,outBack)*.33+s.on('phồng to mãi',.4,.2,outBack)*.42,tr=s.on('phía trước',.6,.25,outCubic),cu=s.on('bức tường thứ hai',.22,.1,inCubic),h_=s.hit('bức tường thứ hai')-.12,bat=h_>0?exp(-5*h_)*sin(h_*26):0;
  const Y=900,R=lerp(170,300,clamp(ph/.75))+20*seg(u,0,.4)+cu*34,bom=abs(sin(u*5.2))*(1-tr),X=1010,yT=lerp(-90,Y-640,tr)+10*bat;
  bg('#1296d8','#7fe0f0','#fff0b8');sun(300,150,70);clouds(5,{y0:80,y1:300,a:.9});troiMai('trua',Y+30);const [kx,ky]=shake(h_>0?12*exp(-5*h_):0);camera(960+kx,540+ky,1.03);
  // sân thượng
  box(-200,Y,2400,300,'#e0663a');box(-200,Y,2400,26,'#ffb06a');for(let i=0;i<20;i++)line(-100+i*120,Y+26,-160+i*132,Y+260,'#b8482c',6);box(-200,Y+70,2400,8,'#b8482c');
  for(let i=0;i<4;i++){const px=80+i*92;poly([[px-34,Y-60],[px+34,Y-60],[px+24,Y+4],[px-24,Y+4]],i%2?'#3aa0c0':'#ffffff');for(let j=0;j<6;j++)path_leaf(px,Y-58,-2.5+j*.38,80+40*rand(i+j),j%2?'#138a5a':'#5cc74a')}
  thuocTang(1560,Y,170,3.6,1,{});
  // trần kính hạ xuống
  if(tr>0){softShadow(X,Y+30,R*1.6,40,.3*tr);tranKinh(yT);for(const x of[120,1800])for(let i=0;i<12;i++)ring(x,yT-80-i*44,20,'#5a6aa8',9)}
  // dây bơm và ngôi sao tự bơm mình
  softShadow(X,Y+8,R*.9,26,.45);const top=Y-R*2,ep=cu>0?clamp((yT-(top+10))/60,0,1)*.0+.13*cu+.06*bat:0,yy=Y-R*(1-ep)+4;
  const vx=X-R*.92,vy=Y-R*.35;curve(560,Y-66,700,Y+30,vx,vy,'#2a1a4a',24);curve(560,Y-66,700,Y+30,vx,vy,'#5a4a8a',11);
  at(X,yy,0,1+ep*.9,1-ep);sao(0,0,R,s_mixPal(SAO.do,SAO.cam,.2*sin(u)),{seed:11,spin:.03,loops:5,halo:1.3,face:(x,y,r)=>mat(x,y,r,{k:.15,look:cu>0?[0,-.9]:tr>0?[.1,-.9]:[-.6,-.1],mood:cu>.5?1:tr>.3?.8:-.35,smile:cu>.5?-.5:tr>.3?-.1:.9,open:cu>.5?.4:.12+.2*bom})});done();
  // ống bơm
  box(496,Y-150,60,156,'#ff4a6a',12);box(536,Y-150,20,156,'#c02a4a',10);box(456,Y-6,140,18,'#2a1a4a',8);const by=Y-190-90*bom;line(526,Y-150,526,by,'#dfe6fb',15);box(456,by-16,140,26,'#2a1a4a',12);
  // hai cậu nhỏ ấn cán bơm
  const tay=by-4;nguoi(1,392,Y+20,1.9,{look:[.8,tr>.3?-.9:-.1],open:tr>.3?.6:.2,mood:tr>.3?.9:0,tr:tr>.6?[470,Y-330]:[474,tay],tl:tr>.6?[300,Y-300]:[462,tay]});
  if(h_>0){burst(X,yT+10,h_,{r:420,n:22,c:['#ffffff','#bff2ff','#ffe27a'],dur:.8});for(let i=0;i<4;i++){const a=h_*5+i*TAU/4;spark(X+cos(a)*R*.7,yT+70+sin(a)*22,30,'#ffe04a',a)}}
  done();vignette(.15)
},
'trong-suot'(s){
  const ng=s.on('thì nguội',1.0,.2,inOut)*.45+xAt(s,'Nguội tới','trong suốt')*.55,tt=s.on('trong suốt',.6,.15,inOut),lot=s.on('Nhiệt lọt thẳng',.4,.1),xep=s.on('hết thứ',1.0,.25,inOut),R=590,cx=960,cy=1010,phong=1+.06*seg(s.t,0,s.at('thì nguội'));
  bg(mix('#3a0a5e','#0c1a5a',ng),mix('#a81f7a','#2a3f9c',ng),mix('#ff7a5a','#7a6ad0',ng));stars({n:120,a:.8,seed:21});
  camera(960,540,1+.03*s.p);box(-100,980,2120,200,mix('#5a0f4a','#1a1450',ng));glow(cx,1010,760,'#ffcf5a',.7*(1-.4*xep));
  // hình vỏ: vòm vải, khi xẹp thì võng giữa các cọc
  const V=i=>{const a=PI+i/40*PI,q=R*phong*(1+.012*sin(i*1.3+s.t*3)),x=cx+cos(a)*q*1.18,y=cy+sin(a)*q*1.32,k=xep*(.44+.30*abs(sin(i*.62)));return[x,y+(cy-60-y)*k+xep*14*sin(s.t*7+i)]};
  // hạt sáng (nhiệt)
  const N=26;for(let i=0;i<N;i++){const a=PI+.16+(i+.5)/N*(PI-.32),q=frac(s.t*(.55+.2*rand(i))+rand(i+3));
    if(lot<=.05||i%4===0&&xep<.5){const d=R*phong*.86-26*abs(sin(s.t*7+i*1.7))*(1-ng*.5);if(tt>.9)continue;const x=cx+cos(a)*d*1.18,y=cy+sin(a)*d*1.32;limb(x-13,y-6,x-20+cos(a)*30,y+sin(a)*58,28,28,1,'#e8961f',9);limb(x+13,y-6,x+20+cos(a)*30,y+sin(a)*58,28,28,-1,'#e8961f',9);hat(x,y,33,{c:'#ffd23a',look:[cos(a)*.6,-.9],mood:-.5,smile:.2,open:.25})}
    else{const d=lerp(200,1700,q);const x=cx+cos(a)*d*1.05,y=cy+sin(a)*d;line(x-cos(a)*150,y-sin(a)*150,x,y,'#ffe27a88',14);hat(x,y,31,{c:'#ffe04a',look:[cos(a),sin(a)],smile:1,open:.6})}}
  // vải
  g.beginPath();for(let i=0;i<=40;i++){const p=V(i);i?g.lineTo(...p):g.moveTo(...p)}const C1=mix('#e8283a','#7a4a9a',ng);pen(alpha(C1,1-.72*tt),lerp(66,30,tt));if(tt<1){g.beginPath();for(let i=0;i<=40;i++){const p=V(i);i?g.lineTo(p[0],p[1]-14):g.moveTo(p[0],p[1]-14)}pen(alpha(lite(C1,.3),.9*(1-tt)),12)}
  if(tt>0){g.save();fade(tt);for(let i=0;i<40;i++){const p=V(i),q=V(i+1);for(const [d,w] of[[-26,5],[26,5]])line(p[0],p[1]+d,q[0],q[1]+d,'#f0d0ff',w);line(p[0],p[1]-26,q[0],q[1]+26,'#f0d0ff',4);line(p[0],p[1]+26,q[0],q[1]-26,'#f0d0ff',4)}g.restore()}
  // lõi sao nhìn lên
  const ly=1040;for(let i=0;i<16&&tt<.9;i++){const q=frac(s.t*1.1+rand(i)),a=PI+.35+rand(i+9)*(PI-.7),d=lerp(230,R*.74,q);const x=cx+cos(a)*d*1.18,y=cy+sin(a)*d*1.32;g.save();fade(sin(q*PI)*.9*(1-tt));line(x-cos(a)*70,y-sin(a)*76,x,y,'#ffb04a',12);dot(x,y,15,'#fff3a8');g.restore()}sao(cx,ly,270,'vang',{seed:3,halo:1.2,face:(x,y,r)=>mat(x,y,r,{k:.17,dy:-120,look:[.3*sin(s.t*2),-.9],mood:tt>.4?1:0,smile:tt>.4?-.3:.6,open:tt>.4?.5:.1})});
  // nhiệt kế
  at(1690,560);box(-54,-330,108,560,'#ffffff',54);dot(0,230,92,'#ffffff');box(-22,-300,44,520,'#d8dcf5',22);const mu=lerp(470,215,ng);box(-22,220-mu,44,mu+10,mix('#ff3a3a','#ff8a2a',ng),18);dot(0,230,70,mix('#ff3a3a','#ff8a2a',ng));dot(-22,206,16,'#ffffffaa');for(let i=0;i<9;i++)line(54,-270+i*54,i%2?78:96,-270+i*54,'#ffffff',7);done();
  if(ng>.9)poly([[1772,785],[1800,765],[1800,805]],'#ffffff');done();tag(1440,130,'HƠN 3.000 ĐỘ',{p:s.on('ba nghìn độ',.4,.1)*(1-tt),size:60,b:'#1a1a6a',c:'#ffe08a'});tag(960,120,'TRONG SUỐT',{p:s.on('trong suốt',.4,-.2)*(1-s.on('lớp vỏ hết',.3)),size:66,b:'#f2355a'})
},
'cung-tran'(s){
  const h=74,y=930,yT=y-7.5*h,len=[s.on('một ngôi sao',.8,.1,outBack),s.on('Các ứng viên',.9,.2,outBack),s.on('Trong hẻm',.8,.1,outBack)],cu=s.hit('cụng đầu')+.1,nay_=cu>0?abs(sin(cu*7))*exp(-1.2*cu):0,z=s.on('cụng đầu',.7,.35,inOut);
  troiPho('trua',{y,xh:240});const [kx,ky]=shake(cu>0?9*exp(-4*cu):0);camera(lerp(960,960,z)+kx,lerp(540,470,z)+ky,lerp(1.0,1.16,z));
  pho('ct1','trua',-120,y,h,[[4,170],[3,170],[5,180]],2);pho('ct2','trua',1640,y,h,[[5,170],[3,170],[4,180]],5);via(y,'trua');for(let i=0;i<5;i++)tree(330+i*320,y+14,.5,{seed:i,c:'#3fae6a'});
  const D=[[430,7.1,'do',4],[960,9.2,'khong',9],[1480,7.7,'cam',14]];
  // quả giữa thò qua trần nên vẽ phần trên kính trước
  D.forEach(([x,n,pal,sd],i)=>{const vuot=i===1,R=n*h/2*min(1.02,lerp([.62,.5,.55][i],1,len[i])),k=vuot?0:clamp((y-2*R-10*nay_-yT)/60,0,1),bop=vuot?0:.03+.05*nay_;softShadow(x,y+12,R*.8,24,.4);at(x,y-R*(1-bop)-(vuot?0:0),vuot?.02*sin(s.t*3):0,1+bop*.8,1-bop);sao(0,0,R,pal,{seed:sd,spin:.02,halo:1.2,ga:.5,loops:3,face:(a,b,r)=>mat(a,b,r,{k:.13,dy:vuot?-r*.42*len[1]:-r*.2,look:vuot?(len[1]>.5?[.8*sin(s.t*1.6),.5]:[.5*sin(s.t*2),-.9]):[i?-.3:.3,-.9],mood:vuot?.8:.7,smile:vuot?.1:-.3,open:.15+.4*nay_})});done()});
  tranKinh(yT,{day:34,nut_:s.on('cụng đầu',.4,.2),nx:960});
  // người và mèo đi trên mặt kính
  const mk=yT-52;folk(1,lerp(-60,560,s.p),mk,.92,{pose:'walk',look:[.6,.6],open:.2});folk(0,1700-240*s.p,mk,.92,{dir:-1,pose:'walk',look:[.6,.8],open:.2});meo(1270,mk+2,.78,{dir:-1,look:[.6,.9],xu:cu>0?1:0});
  if(cu>0)for(const x of[430,1480])for(let i=0;i<3;i++){const a=cu*5+i*TAU/3;spark(x+cos(a)*110,yT+34+sin(a)*16,20,'#ffe04a',a)}
  thuocTang(110,y,h,7.5,s.on('một nghìn năm trăm',.8,.4));done();
  tag(1010,120,'TRẦN: 1.500 MẶT TRỜI',{p:s.on('một nghìn năm trăm',.4)*(1-s.on('Các ứng viên',.4)),size:58,b:'#1a3f8a'});tag(380,1000,'7,5 TẦNG',{p:s.on('bảy tầng rưỡi',.4)*(1-z),size:64,b:'#c9213f'})
},
'nang-khong-to'(s){
  const hit_=lerp(seg(s.t,.2,1.2)*.25,1,s.on('phồng thử',.8,.4,inOut)),sg=s.on('sáng quá',.5,.2),nx=s.at('vỏ bay sạch')-.1,u=s.t-nx,no=u>0?outCubic(u/2.2):0,tro=s.on('trước khi',.5,.1,outBack);
  bg(mix('#0a1a6a','#2a0a5e',no),mix('#2a5ae0','#8a2fb8',no),mix('#7adcff','#ff8ac0',no));rays(960,540,{n:22,a:.12+.35*sg*(1-no*.6),r:1600,c:'#ffffff',sp:.02});stars({n:90,a:.6,seed:31});
  const [kx,ky]=shake(sg*(u<0?8:14*exp(-3*max(0,u))));camera(960+kx,540+ky,1.02+.05*hit_-.03*no);
  for(let i=0;i<7;i++){const a=i*.9+.5,d=560+170*rand(i)+no*900;rock(960+cos(a)*d*1.3,540+sin(a)*d*.75,34+30*rand(i+3),{c:'#5a4ab0',seed:i,rot:s.t*(.4+rand(i))})}
  const R=lerp(250,400,hit_)*(1+.02*sin(s.t*20)*sg),hong=clamp(hit_*.8+sg*.15),pal=s_mixPal(SAO.xanh,{o:'#a8206a',e:'#ff8ac0',b:'#ff9ac8',m:'#ffc0dc',h:'#ffffff',d:'#e0609a',g:'#ff6ab0'},hong);
  if(u<0){// hít hơi: gió cuốn vào miệng
    const hh=(.5+.5*hit_)*(1-sg);for(let i=0;i<12;i++){const q=frac(s.t*1.5+i/12);g.save();fade(sin(q*PI)*(.25+hh)*.8);const y0=560+(rand(i)-.5)*700,x0=lerp(1950,1120,q),yy=lerp(y0,640,q);curve(x0+150*(1-q),lerp(y0,640,q-.08),x0+80,yy,x0,yy,'#ffffff',9*(1-q*.5));g.restore()}
    sao(960,540,R,pal,{seed:3,spin:.05,halo:1.6,fl:1+1.5*sg,loops:4,face:(x,y,r)=>mat(x,y,r,{k:.16,look:[.4,sg?.1:.2],mood:sg>.3?1:.2,smile:sg>.3?-.3:.1,open:sg>.3?.2:.35+.5*hh})});
    if(sg>0){g.save();for(let i=0;i<9;i++){const a=i/9*TAU+.3,L=R*(.35+.6*sg*rand(i+2)+.2);g.beginPath();g.moveTo(960+cos(a)*R*.98,540+sin(a)*R*.98);g.lineTo(960+cos(a+.14)*(R-L*.4),540+sin(a+.14)*(R-L*.4));g.lineTo(960+cos(a-.05)*(R-L*.75),540+sin(a-.05)*(R-L*.75));pen('#ffffff',16*sg);const q=300*sg;poly([[960+cos(a)*R,540+sin(a)*R],[960+cos(a-.05)*(R+q),540+sin(a-.05)*(R+q)],[960+cos(a+.09)*(R+q),540+sin(a+.09)*(R+q)]],'#ffffffaa')}g.restore()}}
  else{for(let i=0;i<26;i++){const a=i/26*TAU+rand(i)*.3,d=R*.8+no*(620+700*rand(i+4)),w=130+90*rand(i+8);at(960+cos(a)*d,540+sin(a)*d*.86,a+PI/2+u*(rand(i)-.5)*5,1);path(`M${-w} 20Q0-90 ${w} 20Q${w*.5} 0 ${w*.3} 34Q0-10 ${-w*.35} 40Q${-w*.6} 4 ${-w} 20Z`,[pal.b,pal.m,pal.d][i%3]);path(`M${-w*.8} 4Q0-74 ${w*.8} 4Q0-46 ${-w*.8} 4Z`,'#ffffffaa');done()}
    const r=lerp(150,185,tro)*(1+.03*sin(s.t*5));sao(960,560,r,'trang',{seed:3,spin:.06,halo:2,loops:0,fl:.7,cells:20,face:(x,y,q)=>mat(x,y,q,{k:.2,look:[.8*sin(s.t*2.4),.1],mood:1,smile:-.7,open:0})});
    if(tro>0)for(const d of[-1,1])curve(960+d*(r+40),560-60,960+d*(r+62+8*sin(s.t*30)),560,960+d*(r+40),560+60,'#ffffff',11*clamp(tro));shock(960,540,u,{r:1300,c:'#ffffff',dur:.9,w:90});burst(960,540,u,{r:1100,n:50,size:26,c:['#ffffff','#ffc0dc','#8fe8ff'],dur:1.3})}
  done();flash(u,.14,.95);tag(1490,860,'KHÔNG KỊP ĐỎ',{p:s.on('khổng lồ đỏ',.35),size:66,b:'#c9213f'});vignette(.25)
},
'hai-cup'(s){
  const a=s.on('Nặng nhất một',.45,.2,outBack),b=s.on('to nhất một',.45,.2,outBack),v=s.on('Chưa ngôi sao nào',.6,.15),ng=v*(.5+.5*sin((s.t-s.at('Chưa ngôi sao nào'))*5.5)),lun=s.on('Nặng nhất một',.5,-.15,inCubic),bay=s.on('to nhất một',1.4,-.1);
  bg('#0f7a8a','#3ac0a8','#d8f0a0');rays(960,430,{n:22,a:.13,c:'#ffffff',sp:.02});for(let i=0;i<9;i++){const x=i*240;poly([[x-30,-10],[x+130,-10],[x+50,86]],['#ff5a7a','#ffd24a','#ffffff','#7a5af0'][i%4])}curve(-60,-12,960,40,1980,-12,'#0a5a6a',8);
  for(const [q,c] of[[0,'#0c5f6e'],[1,'#0a4f5e']])for(let i=0;i<22;i++){const X=i*96-20+q*48,Yh=742+q*40+9*abs(sin(s.t*6+i*1.7));dot(X,Yh,34,c);box(X-40,Yh+22,80,200,c,30)}
  box(-60,850,2040,300,'#f2a04a');box(-60,850,2040,22,'#ffd08a');for(let i=0;i<18;i++)line(i*120-40,872,i*140-200,1100,'#d07a30',6);
  // bục nặng: lún nứt sàn; bục nhẹ: bong bóng nâng bổng
  const y1=690+lun*96,x1=520,y2=700-bay*78+12*sin(s.t*2)*bay,x2=1390;
  if(lun>0)for(let i=0;i<8;i++){const d=i%2?1:-1,L=60+40*i;g.beginPath();g.moveTo(x1+d*170,862+10*i);g.lineTo(x1+d*(170+L*.4*lun),880+i*8);g.lineTo(x1+d*(170+L*lun),872+i*20);pen('#8a3f1a',8)}
  for(const [x,yy,c,w] of[[x1,y1,'#3a5af0',340],[x2,y2,'#ff5a6a',360]]){box(x-w/2,yy,w,x===x1?1000-yy:150,c,14);box(x-w/2,yy,w,24,lite(c,.4),12);box(x+w*.3,yy+24,w*.2,x===x1?900-yy:122,dark(c,.2))}box(x1-230,870,460,300,'#f2a04a');box(x1-230,870,460,10,'#c9641a');
  if(bay>0){softShadow(x2,880,200*(1-.3*bay),24,.4);for(let i=0;i<3;i++)puff(x2-130+i*130,870,s.hit('to nhất một')-.15,{r:90,c:'#fff0d0'})}
  // sao xanh nhỏ mà nặng
  const r1=128;sao(x1-30,y1-r1+6,r1,'xanh',{seed:3,halo:1.6,loops:2,face:(x,y,r)=>mat(x,y,r,{k:.18,look:[v>.3?.9:.2,v>.3?-.1:-.2],mood:-.4,smile:v>.3?.1:.8,open:.15+.3*ng})});
  const cx1=x1-30-230+16*0,cy1=y1-60;
  // sao đỏ mênh mông
  const R=300;sao(x2+40,y2-R+14,R,'do',{seed:8,halo:1.35,loops:6,spin:.02,face:(x,y,r)=>mat(x,y,r,{k:.14,look:[v>.3?-.9:0,v>.3?.5:-.1],mood:.4,smile:v>.3?0:.8,open:.15+.4*ng})});
  // cúp: trao từ trên xuống
  const c1=[x1-190,lerp(-60,y1-150,a)],c2=[x2+300,lerp(-60,y2-420,b)];if(a>.5)limb(x1-30-r1*.8,y1-r1,c1[0]+40,c1[1]+10,70,70,1,'#1546d8',22);cup(c1[0],c1[1]+90,.62,{look:[.6,0]});if(b>.5)limb(x2+40+R*.86,y2-R-60,c2[0]+6,c2[1]+60,70,70,1,'#8f0f3a',28);cup(c2[0],c2[1]+60,.78,{look:[-.6,0]});
  // với sang cúp của nhau, luôn hụt
  if(v>0){const bx=x1+r1*.9+130+170*ng,by=y1-r1-120-60*ng,ax=x1-30+r1*.82,L=hypot(bx-ax,by-y1+r1)*.52;limb(ax,y1-r1,bx,by,L,L,-1,'#1546d8',24);dot(bx,by,21,'#86e6ff');const hx=x2+40-R-110-170*ng,hy=y2-R+190+50*ng,L2=hypot(hx-x2-40+R*.9,hy-y2+R-70)*.52;limb(x2+40-R*.9,y2-R+70,hx,hy,L2,L2,1,'#8f0f3a',30);dot(hx,hy,26,'#ff9a4a')}
  tag(x1-30,960,'NẶNG NHẤT',{p:s.on('Nặng nhất một',.4,-.2),size:60,b:'#1a2f9a'});tag(x2,960,'TO NHẤT',{p:s.on('to nhất một',.4,-.2),size:60,b:'#a01a3a'});burst(c1[0],c1[1],s.hit('Nặng nhất một')-.2,{r:260,n:20});burst(c2[0],c2[1],s.hit('to nhất một')-.2,{r:300,n:24})
}
});
function troiMai(key,y){maiNha(y-40,'#5fc8d8',4);maiNha(y+40,'#3aa0c0',9)}

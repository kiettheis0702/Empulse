// NẤC 2: Mặt Trời, thế hòa Nặng – Nóng
KZ.enter({'mat-troi':{type:'zoom',x:960,y:760,len:.8},'hat-muoi':{type:'push',dir:'up',len:.5},'vat-tay':{type:'cut'},'lo-dot':{type:'zoom',x:960,y:540,len:.8},'the-hoa':{type:'iris',x:960,y:760,len:.7}});
KZ.film({
'mat-troi'(s){
  const N=109,R=800,e=2*R/N,t0=s.at('Xếp Trái Đất')-.15,t1=s.at('một trăm linh chín')+.35,zo=seg(s.t,t0+.1,t1,inOut),c0=s.t<t0?1:0;
  bg('#0b5a6a','#12a09a','#ffe08a');stars({n:80,a:.6,seed:4});mayCuon(200,180,1.5,'#0f7a80',{seed:2});mayCuon(1800,940,1.6,'#2fc0a0',{seed:7});
  const k=lerp(3.7,1.0,zo),cx=lerp(960-R+150,960,zo),cy=lerp(560,560,zo),vao=seg(s.t,t0-.55,t0+.1,inOut);
  camera(lerp(960,cx,vao),lerp(560,cy,vao),lerp(1,k,vao)*(1+.02*s.p));if(zo>=1){}
  sao(960,560,R,'vang',{seed:2,spin:.012,n:80,cells:46,halo:1.25,loops:6});if(vao<1){g.save();fade(1-vao*1.5);mat(960,500,R,{k:.13,look:[.4*sin(s.t*1.5),.2],smile:.9,open:.35*s.on('của chúng ta',.4)});g.restore()}
  const xong=s.hit('mới kín');
  for(let i=0;i<N;i++){const u=s.t-lerp(t0,t1-.3,i/N);if(u<0)continue;const h=nay(u,[[.0001,0],[.3,26],[.2,9]]),w=xong>0?exp(-3*xong)*14*sin(xong*16-i*.35):0,x=960-R+e*(i+.5),y=560-h+w-(u<.0?60:0);oval(x+1.5,563+3,e*.5,e*.2,'#a8481433');dot(x,y,e*.5,'#1f7fe0');dot(x-e*.1,y-e*.06,e*.24,'#45c46a');dot(x+e*.2,y+e*.14,e*.13,'#45c46a');dot(x-e*.14,y-e*.26,e*.09,'#ffffff')}
  done();const p=s.on('một trăm linh chín',.5);if(p>0){tag(960,830,'109 TRÁI ĐẤT',{p,size:92,b:'#0b4a5a',c:'#ffffff'})}
  tag(330,130,'NẤC 2: HÒN BI',{p:s.on('Nấc hai',.4,-.6)*(1-seg(s.t,t0-.4,t0)),size:54,b:'#c9501a'})
},
'hat-muoi'(s){
  const kl=s.on('Cả nhà bạn',.9,.3,outBack),xa=s.on('một mét sáu',.7,.4),bx=1610,by=330;
  bg('#1d6f8a','#6fc8b0','#ffe7a0');glow(bx,by,760,'#ffd24a',.95);bokeh(12,['#ffffff','#ffe08a','#7fe0d0'],{y0:0,y1:330,r:70,a:.5});
  camera(lerp(960,1000,s.p),540,1.03+.05*s.p);sanGach('muoi',['#2f8f9a','#5fbfae','#ffd27a','#fff4d8','#ffe7a0'],380);glow(bx,by+70,430,'#ffb83a',.7);bi(bx,by,78,{rot:s.t*.2,gl:1.1});for(let i=0;i<9;i++)box(bx-70+26*rand(i)-10*i,by+90+i*44,150+20*i,7+i,'#fff3b0'+'55',5);
  // hạt muối: khối lập phương 0,3 mm; Trái Đất 0,137 mm
  const mx=lerp(-500,470,seg(s.t,.1,1.1,outCubic)),S=250,my=560;softShadow(mx+30,my+S+36,390,60,.45);
  poly([[mx-S,my-S*.55],[mx+20,my-S*.95],[mx+S+60,my-S*.62],[mx+10,my-S*.2]],'#ffffff');poly([[mx-S,my-S*.55],[mx+10,my-S*.2],[mx+10,my+S*1.12],[mx-S,my+S*.72]],'#d5f1f5');poly([[mx+10,my-S*.2],[mx+S+60,my-S*.62],[mx+S+60,my+S*.66],[mx+10,my+S*1.12]],'#a5dbe6');
  g.save();fade(.7);poly([[mx-S+40,my-S*.38],[mx-120,my-S*.22],[mx-120,my+30],[mx-S+40,my-20]],'#ffffff');poly([[mx+60,my+40],[mx+150,my],[mx+150,my+170],[mx+60,my+220]],'#d5f1f5');g.restore();line(mx+10,my-S*.2,mx+10,my+S*1.12,'#ffffff',6);line(mx-S,my-S*.55,mx+10,my-S*.2,'#ffffff',6);line(mx+10,my-S*.2,mx+S+60,my-S*.62,'#ffffff',6);
  mat(mx-120,my+120,300,{k:.1,look:[.9,.2],mood:.5,smile:.6,c:'#1d5a6a'});
  // Trái Đất
  const tx=lerp(2200,1040,s.on('Trái Đất',.9,.2,outCubic)),ty=700+10*sin(s.t*2),tr=118;softShadow(tx,838,100,20,.4);earth(tx,ty,tr,{spin:s.t*.05});
  if(xa>0){const z=xa;g.setLineDash([26,18]);line(1150,760,lerp(1150,1560,z),lerp(760,446,z),'#ffffff',8);g.setLineDash([]);}
  tag(470,955,'HẠT MUỐI',{p:s.on('hạt muối',.4)*(1-kl*1.2),size:52,b:'#1d7a8a'});
  // kính lúp: thấy Việt Nam xanh, mái nhà, người vẫy
  if(kl>0){const lx=1040,ly=lerp(-500,610,kl),q=330;at(lx,ly);line(q*.72,q*.72,q*1.75,q*1.75,'#5a2f1a',64);line(q*.74,q*.68,q*1.75,q*1.69,'#c9854a',22);clip(()=>g.arc(0,0,q,0,TAU),()=>{g.fillStyle=vgrad(-q,q,'#0f3f9a','#2f8fe8','#8fe0ff');g.fillRect(-q,-q,2*q,2*q);for(let i=0;i<14;i++)dot((rand(i)-.5)*600,-q+190*rand(i+5),3,'#fff');dot(0,q*1.95+20,q*1.75,'#1f7fe0');dot(-70,q*1.95+20,q*1.7,'#3fbf6a');dot(190,q*2.02,q*1.6,'#2a90ea');
      for(const [a,sz] of[[-.52,.9],[-.32,1.1],[-.1,.85]]){at(-70+sin(a)*q*1.7,q*1.95+20-cos(a)*q*1.7,a,sz);box(-46,-66,92,70,'#fff0d0',5);poly([[-60,-64],[0,-116],[60,-64]],'#f2554a');box(-16,-40,32,44,'#8a4a2a',4);box(18,-54,20,20,'#5fc8ff',3);done()}
      for(const [a,c] of[[-.21,1],[.0,0],[-.42,3]]){at(-70+sin(a)*q*1.7,q*1.95+20-cos(a)*q*1.7,a);folk(c,0,2,.42,{rh:[60+14*sin(s.t*9+c),-170],open:.6,look:[0,-.8]});done()}
      cloud(150+20*sin(s.t),-90,.6);cloud(-190-14*sin(s.t),-150,.45);const sx=160,sy=112;at(sx,sy,.05*sin(s.t*2),.5);path('M-90 0H90L62 34H-66Z','#7a2f4a');path('M34-108L92-24H34Z','#ff6a4a');line(30,0,30,-110,'#5a2440',6);done()});
    ring(0,0,q+14,'#7a4a2a',34);ring(0,0,q+18,'#e0a35a',12);g.save();fade(.35);ring(0,0,q-40,'#ffffff',26,-2.7,-1.9);g.restore();done()}
  tag(1610,640,'1,6 m',{p:s.on('một mét sáu',.4),size:64,b:'#0f4a5a',c:'#ffe08a'});leafy(-10,1130,1.1,.4,{a:'#0f4a5a',b:'#1a8a7a'});done()
},
'vat-tay'(s){
  const bo=s.on('Bổ đôi',.55,.05,outCubic),bop=s.on('bóp vào',.45,.2,outBack)*(1),day=s.on('đẩy ra',.45,.2,outBack),R=lerp(350,372,bo)*(1-.07*bop+.075*day)+3*sin(s.t*7)*bop;
  bg('#160f4e','#2a1a86','#5a2fa8');stars({n:90,seed:21,a:.8});rays(960,540,{a:.1+.14*day,c:'#ffd27a',n:16,r:1400});glow(960,540,900,'#ff8a2a',.4+.3*day);
  const [kx,ky]=shake(9*bump(s.hit('bóp vào'),0,.1,.2,.6)+9*bump(s.hit('đẩy ra'),0,.1,.2,.6));const zv=seg(s.t,.5,s.at('Trọng lực')-.7,inOut)-s.on('Trọng lực',.7,.5,inOut);camera(960+kx+90*zv,540+ky-40*zv,1.0+.03*s.p+.75*zv);
  // tay sau
  if(bo<1){sao(960,540,R,'vang',{seed:2,face:null})}
  if(bo>0){g.save();fade(min(1,bo*3));lop(960,540,R,s.t,day);g.restore();
    if(bo<1){for(const d of[-1,1]){at(960+d*bo*1150,540+bo*bo*160,d*bo*.9);g.save();g.beginPath();g.rect(d<0?-R*1.3:0,-R*1.3,R*1.3,R*2.6);g.clip();sao(0,0,R,'vang',{seed:2,halo:0});g.restore();done()}}
    line(960,540-R*1.2*(1-bo),960,540+R*1.2*(1-bo),'#ffffff',16*(1-bo)+.1)}
  if(day<=0)for(let i=0;i<9;i++){const q=frac(i/9+s.t*.33),a=i*2.4,z=R*lerp(.2,.86,q);g.save();fade(sin(q*PI));hat(960+cos(a)*z,540+sin(a)*z,30,{c:'#ffcf3a',look:[cos(a),sin(a)],mood:-.6,open:.3});for(const d of[-1,1])arrowNho(960+cos(a+.32*d)*R*(1.0-.12*q),540+sin(a+.32*d)*R*(1.0-.12*q),a+PI);g.restore()}
  // hạt nóng giơ tay đỡ
  if(day>0)for(let i=0;i<16;i++){const a=i/16*TAU+.1,q=lerp(R*.3,R*.8,day)+5*sin(s.t*9+i),x=960+cos(a)*q,y=540+sin(a)*q;for(const d of[-1,1])line(x,y,x+cos(a+d*.45)*52,y+sin(a+d*.45)*52,'#ff7a1f',11);hat(x,y,30,{c:'#ffcf3a',look:[cos(a),sin(a)],mood:-.6,open:.4})}
  const v=lerp(1000,R*1.12+70,s.on('Trọng lực',.6,.1,outCubic))-20*bop;
  if(s.hit('Trọng lực')>-.2){tayNang(960-v,540,1.02,1,bop);tayNang(960+v,540,1.02,-1,bop)}
  if(bop>0&&day<.5)for(const d of[-1,1])for(let i=0;i<4;i++){const q=frac(s.t*1.6+i/4);g.save();fade(sin(q*PI)*bop);arrow(960+d*(R+20-150*q),250+i*190,960+d*(R-90-150*q),260+i*188,'#b9a8ff',16);g.restore()}
  done();tag(400,170,'TRỌNG LỰC',{p:s.on('bóp vào',.4),size:64,b:'#5a48dc'});tag(1520,170,'SỨC NÓNG',{p:s.on('đẩy ra',.4),size:64,b:'#f2601a'})
},
'lo-dot'(s){
  const c1=s.on('Mỗi giây',.5,.3,inOut),nen=()=>{for(let i=0;i<30;i++){const x=960+(rand(i)-.5)*2300,y=540+(rand(i+40)-.5)*1300;g.save();fade(.4);dot(x+16*sin(s.t*3+i),y+16*cos(s.t*2.6+i),80+80*rand(i+9),i%2?'#ff6a2a':'#ffa52a');g.restore()}};
  doi(c1,()=>{ // một phản ứng, nhìn cho rõ: bốn hạt chụm lại, bật ra ánh sáng
    const h=s.at('lõi')-.1,u=s.t-h,va=1-pow(clamp((s.t+.25)/(h+.25)),2.4);bg('#c92a1a','#ff7a1f','#ffc23a');nen();rays(960,540,{n:18,a:u>0?.35:.12,c:'#fff3b0'});glow(960,540,620,'#fffbe0',u>0?1:.5);
    if(u<0){for(let j=0;j<4;j++){const e=j*PI/2+.78+s.t*.7*va,d=128+430*va;for(let q=1;q<4;q++){g.save();fade(.18*va);dot(960+cos(e)*(d+q*46),540+sin(e)*(d+q*46)*.8,120-q*16,'#ff4a4a');g.restore()}hat(960+cos(e)*d,540+sin(e)*d*.8,136,{c:'#f2354a',look:[-cos(e),-sin(e)],mood:.8,open:.4+.5*(1-va)})}}
    else{const p=outBack(u/.3);for(const [dx,dy,c] of[[-.5,-.45,'#f2354a'],[.52,-.42,'#7a86b8'],[-.46,.5,'#7a86b8'],[.5,.5,'#f2354a']])hat(960+dx*250*p,540+dy*250*p,132,{c,smile:1,open:.4,look:[0,-.4]});shock(960,540,u,{r:1000,c:'#fffbe0',dur:.8,w:70});for(let i=0;i<7;i++){const a=i/7*TAU+.3,q=clamp(u/.9),X=960+cos(a)*(260+900*q),Y=540+sin(a)*(260+900*q);glow(X,Y,120,'#ffffff',.9);hat(X,Y,34,{c:'#ffe04a',look:[cos(a),sin(a)],open:.4})}flash(u,.12,.8)}
  },()=>{ // đoàn xe ben đổ hiđrô vào lõi, mỗi nhịp giây một chuyến
    const t0=s.at('Mỗi giây'),k=s.t-t0,nh=frac(k),dem=floor(k);bg('#5a0f3a','#c92a1a','#ff8a1f');nen();camera(960,540,1+.02*exp(-8*nh));
    rays(1420,470,{n:20,a:.28,c:'#ffe9a0',sp:.03});glow(1420,470,760,'#ffd24a',.9);
    const R=310*(1+.07*exp(-7*nh));sao(1420,470,R,'vang',{seed:9,spin:.05,halo:1.3,face:(x,y,r)=>mat(x,y,r,{k:.13,look:[-.8,.35],smile:.9,open:.35+.5*exp(-5*nh)})});for(let i=0;i<8;i++){const a=-2.0+i/8*3.7+dem,d=330+760*nh;g.save();fade(1-nh);box(1420+cos(a)*d-26,470+sin(a)*d-26,52,52,'#fff6c0',26);g.restore()}shock(1420,470,nh,{r:760,c:'#fff3b0',dur:.9,w:44});
    // đường dốc
    path('M-60 900C300 900 700 860 1130 700L1180 740C760 960 340 1010-60 1010Z','#3a0a3e');path('M-60 900C300 900 700 860 1130 700L1138 716C704 880 300 922-60 922Z','#ff9a5a');box(-60,1000,2040,200,'#2a0630');for(let i=0;i<9;i++)line(60+i*130,1010-i*i*3,60+i*130,1090,'#5a1450',18);
    const D=q=>{const p=[-160+1290*q,900-q*20-180*q*q*q];return p};for(let i=4;i>=0;i--){const q=(i+smooth(nh*1.35))/4.6;if(q>1.02)continue;const [x,y]=D(q),[x2,y2]=D(q+.02),do_=i===4?1:0;xeBen(x,y+4,1.12,{rot:atan2(y2-y,x2-x),ben:0,quay:s.t*6});}
    for(let i=0;i<9;i++){const q=clamp(nh*1.5-i*.05);if(q<=0||q>=1)continue;const [x,y]=quad([1060,610],[1130,360],[1300,470],q);hat(x+(rand(i)-.5)*70,y+(rand(i+4)-.5)*70,30*(1-q*.4),{c:i%2?'#f2354a':'#ff7a8a',open:.5,mood:.6})}
    // đồng hồ giây
    at(262,310,0,1+.05*exp(-9*nh));dot(6,10,196,'#2a063066');dot(0,0,190,'#fff4dc');ring(0,0,182,'#c9213f',20);for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*140,sin(a)*140,cos(a)*158,sin(a)*158,'#5a1040',i%3?6:12)}{const a=(dem+outBack(nh/.18))*TAU/12-PI/2;line(-cos(a)*34,-sin(a)*34,cos(a)*128,sin(a)*128,'#e8283a',13)}dot(0,0,17,'#5a1040');done();
    done();const p=s.on('khoảng bốn triệu',.45);tag(800,290,'4 TRIỆU TẤN',{p,size:80,b:'#8a0f3a',c:'#ffe27a'});tag(800,410,'MỖI GIÂY',{p:s.on('Mỗi giây',.01)*seg(s.t,s.at('năng lượng')+.5,s.at('năng lượng')+.9),size:60,b:'#2a0630'});vignette(.3,'#3a0620')
  })
},
'the-hoa'(s){
  const lech=s.on('Hễ thế hòa lệch',.5,.1),w=s.hit('Hễ thế hòa lệch'),nghi=lech*(w<1.55?-seg(w,.1,.7,outBack):lerp(-1,1,seg(w,1.55,2.3,inOut)))+.06*sin(s.t*9)*(1-lech),R=300*(1+.34*nghi);
  bg('#0d5f6e','#17a89a','#ffe48a');rays(960,900,{n:18,a:.12,sp:.012,c:'#ffffff'});
  // khán đài hạt
  for(let r=0;r<3;r++)for(let i=0;i<15;i++){const x=i*140+(r%2)*70-30,y=300+r*105-14*abs(sin(s.t*(3+lech*3)+i*1.3+r));hat(x,y,44+r*5,{c:['#ff8a6a','#ffd24a','#7fd8ff','#b98aff'][(i*3+r)%4],look:[clamp((960-x)/500,-1,1),.7],open:.2+.6*lech*abs(sin(s.t*6+i)),smile:.8})}
  box(-60,520,W+120,26,'#0b4a5a',8);box(-60,540,W+120,160,'#12808a');for(let i=0;i<13;i++)box(i*160-40,560,90,120,'#0f6f7e',14);
  // cờ dây
  for(let i=0;i<19;i++){const x=i*108-10,y=120+34*sin(i*.55);poly([[x-34,y],[x+34,y],[x,y+66]],['#ff5a4a','#ffd24a','#5a48dc'][i%3])}curve(-20,110,960,180,1940,110,'#0b4a5a',5);
  camera(960,560,1.0+.03*s.p);box(-60,980,2040,300,'#0b4a5a');
  nang(400,1000,1.28,{look:[.8,.2],go:1,mood:nghi>.5?.9:-1});nong(1520,1000,1.3,{look:[-.8,.2],go:1,mood:nghi<-.5?.9:-1});
  // bàn là ngôi sao
  sao(960,1010,R,s_mixPal(SAO.vang,nghi>0?SAO.cam:SAO.vang,clamp(nghi)),{seed:2,halo:1.4,ga:.6,cells:30});
  // hai cánh tay khóa nhau
  const ty=1010-R*.86,hx=960+150*nghi*-1*-1,hy=ty-190+44*abs(nghi);
  g.beginPath();g.moveTo(560,800);g.quadraticCurveTo(700,ty+60,870,ty+12);g.lineTo(hx-16,hy+20);pen('#2a1b78',112);g.beginPath();g.moveTo(560,790);g.quadraticCurveTo(700,ty+50,870,ty+4);g.lineTo(hx-16,hy+16);pen('#5a48dc',88);
  g.beginPath();g.moveTo(1360,800);g.quadraticCurveTo(1230,ty+60,1056,ty+12);g.lineTo(hx+22,hy+20);pen('#c42a14',108);g.beginPath();g.moveTo(1360,790);g.quadraticCurveTo(1230,ty+50,1056,ty+4);g.lineTo(hx+22,hy+16);pen('#ff8a2a',84);
  at(hx,hy,nghi*.5);dot(-20,0,82,'#3a2a9c');dot(24,-8,80,'#ff9a2f');for(let i=0;i<4;i++)box(-66,-62+i*30,92,27,i%2?'#6a58ea':'#5a48dc',13);for(let i=0;i<4;i++)box(18,-66+i*30,70,25,i%2?'#ffb54a':'#ff9a2f',12);box(-30,-92,86,34,'#6a58ea',17);done();
  for(let i=0;i<6;i++){const q=frac(s.t*1.3+i/6);g.save();fade(1-q);path('M0-14Q12 4 0 12Q-12 4 0-14',(()=>'#bfeaff')());g.restore();dot(hx+(i%2?1:-1)*(70+90*q),hy-60-60*q+150*q*q,9*(1-q)+2,'#d8f6ff')}
  tag(960,1010,'THẾ HÒA',{p:s.on('Ngôi sao nào',.4)*(1-lech*1.6),size:62,b:'#0b4a5a',c:'#ffe08a'});done()
}
});
// mặt cắt ngôi sao: lõi, vùng bức xạ, vùng đối lưu
function lop(x,y,R,t,day=0){glow(x,y,R*1.4,'#ff8a2a',.8);smoothPts(Array.from({length:72},(_,i)=>{const a=i/72*TAU,q=R*(1.04+(i%2)*.045+.02*sin(t*2+i));return[x+cos(a)*q,y+sin(a)*q]}));fill('#f2541b');dot(x,y,R,'#ff8f1f');
  clip(()=>g.arc(x,y,R*.98,0,TAU),()=>{for(let i=0;i<18;i++){const a=i/18*TAU,cx=x+cos(a)*R*.85,cy=y+sin(a)*R*.85;at(cx,cy,a+PI/2+ (i%2?1:-1)*t*.0);oval(0,0,R*.125,R*.12,i%2?'#ffb53a':'#f56a1f');for(let k=0;k<2;k++){g.beginPath();g.arc(0,0,R*(.08-.035*k),(i%2?1:-1)*t*2+k*2,(i%2?1:-1)*t*2+4+k*2);pen(k?'#fff0b0':'#ffe08a',R*.016)}done()}});
  dot(x,y,R*.71,'#e8571a');dot(x,y,R*.69,'#ffc23a');for(let i=0;i<26;i++){const a=i/26*TAU+(i%2)*.1,q=lerp(.3,.66,frac(t*.5+rand(i)));curve(x+cos(a)*R*q,y+sin(a)*R*q,x+cos(a+.05)*R*(q+.03),y+sin(a+.05)*R*(q+.03),x+cos(a)*R*(q+.07),y+sin(a)*R*(q+.07),'#fff3b0',R*.018)}
  dot(x,y,R*.29,'#ffe88a');dot(x,y,R*(.24+.012*sin(t*8)),'#fffbe0');glow(x,y,R*.5,'#ffffff',.7);ring(x,y,R*.985,'#ffe08a',R*.02)}
function arrowNho(x,y,a){at(x,y,a);poly([[34,0],[-6,-20],[-6,20]],'#8c7cff');box(-34,-8,32,16,'#8c7cff',4);done()}

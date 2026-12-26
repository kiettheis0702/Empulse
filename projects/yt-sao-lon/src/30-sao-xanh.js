// NẤC 3: ăn cho to — sao xanh khổng lồ, bức tường thứ nhất
KZ.enter({'them-khi':{type:'push',dir:'left',len:.6},'hoa-xanh':{type:'cut'},'tarantula':{type:'flash',len:.26,c:'#d8f4ff'},'dam-dong':{type:'zoom',x:960,y:500,len:.8},'trum':{type:'iris',x:960,y:540,len:.7},'ba-thang':{type:'cut'},'uong-xang':{type:'wipe',dir:'left',len:.55},'bao-anh-sang':{type:'zoom',x:1180,y:620,len:.7},'thoi-van':{type:'cut'}});
KZ.film({
'them-khi'(s){
  // bà múc khí từ chum đổ vào miệng ngôi sao
  const t0=s.at('Cách ai')-.3,per=1.3,n=max(0,(s.t-t0)/per),nn=floor(n),f=n>0?frac(n):0,an=n>0?nn+seg(f,.62,.85,outBack):0,R=min(400,235+36*an),mx=1240,my=600-(R-235)*.35;
  bg('#4a0f5e','#b8237e','#ff7a6a');mayCuon(260,250,1.7,'#7a1a78',{seed:3});mayCuon(1600,160,1.8,'#8f1f80',{seed:6});mayCuon(980,1010,2.4,'#e8487f',{seed:4});mayCuon(80,960,1.6,'#ff6f7a',{seed:9});stars({n:70,a:.7,seed:14});
  camera(lerp(980,960,s.p),lerp(560,540,s.p),1.06-.05*s.p);
  const nhai=n>0&&f>.62?1:0,ha=f>.18&&f<.68?seg(f,.18,.34)-seg(f,.58,.68):.12;
  sao(mx,my,R*(1+.02*sin(s.t*14)*nhai),'vang',{seed:2,spin:.01,face(x,y,r){eyes(x-r*.12,y-r*.02,r*.13,{gap:2.7,look:[-.9,n>0?-.6:.2],mood:.4,bc:'#7a2a0a',iris:'#4a1408'});const mo=n>0?ha:.0;at(x-r*.36,y-r*.42*0+r*.3,-.25);if(mo>.05){oval(0,0,r*.24,r*.24*mo+4,'#6a1408');oval(0,r*.1*mo,r*.15,r*.09*mo,'#ff6b81')}else mouth(0,-r*.05,r*.36,{smile:.9,c:'#6a1408'});done();if(nhai)for(const d of[-1,1])oval(x-r*.12+d*r*.42,y+r*.24,r*.12,r*.1+r*.02*sin(s.t*20),'#ff7a4a88')}});
  // cái cân dưới bụng
  chum(330,960,1.5,{khi:'#ff7ad0'});
  // chu kỳ gáo: múc (0–.25), đưa lên (.25–.45), đổ (.45–.62), về
  const A=[420,690],B=[mx-R*.36-120,my+R*.16-60],go=n>0?seg(f,.2,.44,inOut)-seg(f,.74,.98,inOut):0,gx=lerp(A[0],B[0],go),gy=lerp(A[1],B[1],go)+70*sin(go*PI),do_=n>0?seg(f,.44,.54)-seg(f,.7,.8):0,co=n>0&&f>.1&&f<.6?1:(n<=0?0:0);
  const hx=lerp(650,905,go),hy=lerp(575,500,go)-50*sin(go*PI);
  if(do_>.02&&f<.72)for(let i=0;i<12;i++){const q=frac(s.t*2.4+i/12);g.save();fade(do_);dot(gx+50+30*q+(rand(i)-.5)*40,gy+30+q*110,(30-14*q)*(.7+.6*rand(i+3)),i%2?'#ff9ae0':'#ff5ab8');g.restore()}
  const gr=.35+.95*do_,ex=gx+sin(gr)*290*1.0,ey=gy-cos(gr)*290;
  nguoi(2,690,1040,2.25,{c:BA,bun:true,look:[clamp((gx-690)/300,-1,1),go>.5?-.1:.5],smile:.9,open:.2+.3*go,tr:[hx,hy],lh:[-66,-20]});
  at(0,0);const a=atan2(gy-hy,gx-hx),L=hypot(gx-hx,gy-hy);line(hx-cos(a)*70,hy-sin(a)*70,gx,gy,'#8a5220',24);line(hx-cos(a)*70,hy-sin(a)*70-5,gx,gy-5,'#e0a35a',8);dot(hx,hy,28,BA.skin);at(gx,gy,do_*1.5);path('M-70-10H70C70 60 40 84 0 84C-40 84-70 60-70-10Z','#dfe4f8');path('M10-10H70C70 60 40 84 10 84C40 50 40 20 10-10Z','#a8b0d8');if((f>.08&&f<.5)||n<=0)for(let i=0;i<5;i++)dot(-46+i*23,-14-6*sin(s.t*4+i),25,i%2?'#ff7ad0':'#ffb0e4');done();done();
  if(n>0&&f>.62)burst(mx-R*.36,my+R*.2,(f-.62)*per,{r:200,n:10,size:14,c:['#ff9ae0','#ffe27a'],dur:.5});done();motes(26,{c:'#ffc0e8',a:.7})
},
'hoa-xanh'(s){
  const no=seg(s.t,.2,s.at('chuyển từ'),x=>smooth(x)),xa=s.on('từ vàng sang xanh',1.3,.1),R=lerp(200,455,no)*(1+.02*sin(s.t*12)*xa),kq=xa<.5?s_mixPal(SAO.vang,SAO.trang,xa*2):s_mixPal(SAO.trang,SAO.xanh,xa*2-1),nong_=s.on('xanh mới là nóng',.6);
  bg(mix('#c93a2a','#07206e',xa),mix('#ff8a3a','#1a58d8',xa),mix('#ffd05a','#5ad8ff',xa));rays(960,540,{n:22,a:.14+.12*nong_,c:'#ffffff',sp:.03});nebula([mix('#ff5a2a','#1f3ad8',xa),mix('#ffb04a','#8a5aff',xa)],{a:.35});
  const [kx,ky]=shake(5*bump(s.t,s.at('cháy dữ'),s.at('cháy dữ')+.4,s.at('Ngôi sao'),s.at('Ngôi sao')+.5)+8*xa*(1-xa)*4);camera(960+kx,540+ky,1.06-.06*s.p);
  // đá và băng bị sóng nhiệt đẩy bay
  for(let i=0;i<16;i++){const a=i*2.399,b=pow(max(0,s.t-s.at('cháy dữ')-.08*i)/1.5,2),q=560+190*rand(i)+b*620+(R-200)*.5,x=960+cos(a)*q*1.15,y=540+sin(a)*q*.72;rock(x,y,34+34*rand(i+3),{seed:i+2,rot:s.t*(rand(i)-.5)*3,c:mix(['#a8506a','#8a4a7a','#c9704a'][i%3],'#5a7ad8',xa)})}
  for(let i=0;i<3;i++){const u=frac(s.t*.55+i/3);g.save();fade((1-u)*.55*no);ring(960,540,R*(1.05+u*1.3),mix('#fff0a0','#d8f6ff',xa),30*(1-u)+2);g.restore()}
  sao(960,540,R,kq,{seed:2,spin:.03,halo:1.9,ga:.95,loops:7,fl:1+.5*no,face:(x,y,r)=>mat(x,y,r,{k:.13,look:[.2*sin(s.t*2),-.1],mood:lerp(.3,-1.1,no),smile:lerp(.3,.8,xa),open:.6*bump(s.t,s.at('cháy dữ'),s.at('cháy dữ')+.3,s.at('chuyển từ'),s.at('chuyển từ')+.4)+.5*nong_,ma:0,c:mix('#5a1408','#08185a',xa)})});
  // hành tinh băng tan ở tiền cảnh
  const tan=nong_,px=1610,py=830+10*sin(s.t*2);sphere(px,py,125*(1-.12*tan),mix('#c9b0e8','#9fe0ff',xa),{ang:-2.7,atmo:'#ffffff'});for(let i=0;i<7;i++){const h=tan*(50+70*rand(i));box(px-92+i*30,py+44+26*sin(i),17,h*.8+30,mix('#e8dcff','#dff6ff',xa),12)}mat(px,py-14,125,{k:.17,look:[-.9,-.7],mood:1,smile:-.3,open:.3+.6*tan,ma:0,c:'#1a2a6a'});if(tan>0)smoke(px,py-90,{n:8,h:260,w:46,c:'#e8f8ff'});
  done();flash(s.hit('sang xanh')-.45,.4,.6);tag(330,140,'NẤC 3: SAO XANH',{p:s.on('sang xanh',.4),size:54,b:'#0d2a9c'})
},
'tarantula'(s){
  const v=s.t*.15,sang=s.on('Ngôi sao nặng nhất',.9);bg('#12063e','#3a0f6e','#a01f7e');stars({n:160,seed:31,a:1});glow(960,520,860,'#ff4aa0',.6);glow(960,500,430+170*sang,'#7fdcff',.8);
  // ổ sao xanh ở giữa
  camera(960,540,1+.2*s.p);for(let i=0;i<26;i++){const a=i*2.4,q=16*sqrt(i)*3.1;spark(960+cos(a)*q,500+sin(a)*q*.8,(18+26*rand(i+2))*(.8+.35*sin(s.t*3+i)),i%4?'#d8f6ff':'#ffffff')}glow(960,500,230,'#ffffff',.6+.3*sang);if(sang>0){at(960,500,s.t*.02);for(let i=0;i<4;i++){at(0,0,i*PI/2);path('M0-20Q300-5 '+560+' 0Q300 5 0 20Z','#ffffff');done()}done()}done();
  // các lớp mây hình chân nhện, bay xuyên qua: phóng dần rồi ra khỏi khung
  const L=[['#ff5aa8','#ff8ac0'],['#d8318f','#f25aa8'],['#8f1f8a','#b8359c'],['#5a1a86','#7a2a9c'],['#2f1266','#45208a']];
  for(let i=0;i<5;i++){const z=.86+i*.4+v*(1+i*.6),k=z*.92,a=clamp((3.9-z)/.7);if(a<=0)continue;g.save();fade(a);camera(960,520,k,.05*sin(s.t*.4+i)+i*.5);for(let j=0;j<8;j++){const an=j/8*TAU+i*.22;at(960+cos(an)*(410+40*rand(i*8+j)),520+sin(an)*(330+30*rand(j+i)),an);chanMay(L[i],i*9+j);done()}done();g.restore()}
  const xe=seg(s.t,.2,s.d-.5);at(lerp(350,850,xe),lerp(900,620,xe),.0);rocket(0,0,lerp(1.5,.55,xe),.75,{fire:1});done();
  tag(960,960,'TINH VÂN TARANTULA',{p:s.on('Ta-ran-tu-la',.45),size:60,b:'#2a0a5e',c:'#ffd0ea'});vignette(.35,'#0a0330')
},
'dam-dong'(s){
  const f=s.on('kính nhìn rõ hơn',.9,.1,inOut),ro=s.on('cả một đám đông',.7,.25,outBack),rot=f*2.6+.12*sin(s.t*1.4)*(1-f),vm=s.on('một ngôi sao duy nhất',.5),roi=s.hit('kính nhìn rõ hơn');
  bg('#0a1a3a','#12355e','#1f6a7a');for(let i=0;i<9;i++)box(i*230-40,-20,200,1140,i%2?'#0f2a4e':'#0d2444',10);
  camera(960,540,1.02);
  // vành thị kính
  const X=800,Y=530,R=470;softShadow(X+30,Y+60,R*1.2,R*1.12,.6);dot(X,Y,R*1.14,'#c98a3a');dot(X,Y,R*1.09,'#ffcf6a');dot(X,Y,R*1.03,'#7a4a1e');for(let i=0;i<48;i++){const a=i/48*TAU;line(X+cos(a)*R*1.095,Y+sin(a)*R*1.095,X+cos(a)*R*1.135,Y+sin(a)*R*1.135,'#7a4a1e',5)}
  clip(()=>g.arc(X,Y,R,0,TAU),()=>{g.fillStyle=vgrad(Y-R,Y+R,'#1a0a52','#6a1a86','#d83a94');g.fillRect(X-R,Y-R,2*R,2*R);for(let i=0;i<60;i++)dot(X+(rand(i)-.5)*2*R,Y+(rand(i+70)-.5)*2*R,2+3*rand(i+9),'#ffffffaa');mayCuon(X-250,Y+360,1.3,'#ff5aa8',{seed:2});mayCuon(X+280,Y-370,1.2,'#8f2f9a',{seed:5});
    const S=[[0,0,92],[-172,-58,66],[150,-112,72],[96,128,64],[-92,152,58],[-196,96,44],[232,30,50],[-54,-178,56],[20,240,40],[-270,-170,38],[260,-220,34],[-300,40,30],[210,200,36],[-160,-280,30],[90,-270,32]];
    if(ro<1||f<1){const m=1-ro;g.save();fade(m);for(let i=5;i>0;i--){g.save();fade(.3);blob(X,Y,250*(.5+i*.13)*(1-.2*f),i%2?'#8fe0ff':'#e8fbff',{amp:.05,seed:i,sp:.4});g.restore()}dot(X,Y,120*(1-.1*f),'#ffffff');g.restore();if(m>.3){g.save();fade(m);mat(X,Y+20,190,{k:.16,look:[0,-.3],smile:.9,c:'#14306a',ma:0});g.restore()}}
    if(ro>0)S.forEach(([a,b,r],i)=>{const k=clamp(ro*1.0);sao(X+a*k,Y+b*k,r*(.5+.5*k)*(1+.05*sin(s.t*4+i)),i%3===2?'trang':'xanh',{seed:i+2,halo:1.5,ga:.5,loops:0,face:i<9?(x,y,q)=>mat(x,y,q,{k:.2,look:[clamp(-a/120,-1,1),clamp(-b/120,-1,1)],open:i%2?.5:.1,ma:0,c:'#0a1f6a',mood:i%3?.4:-.7}):null})});
    // vương miện
    if(vm>0){const h=roi>0?min(620,900*roi*roi):0;at(X+30*max(0,roi),Y-150*(1)-(1-outBack(vm))*300+h,.6*max(0,roi)*2);path('M-100 40L-120-70L-56-14L0-100L56-14L120-70L100 40Z','#ffcf3a');path('M20-70L56-14L120-70L100 40H40Z','#f0a02a');box(-104,34,208,32,'#ffe48a',8);for(const [a,c] of[[-60,'#ff4a6a'],[0,'#3ac0ff'],[60,'#ff4a6a']])dot(a,50,11,c);dot(-120,-74,13,'#fff0b0');dot(0,-104,14,'#fff0b0');dot(120,-74,13,'#fff0b0');done()}
    g.save();fade(.16);oval(X-190,Y-250,260,120,'#ffffff',-.6);g.restore()});
  // núm lấy nét + người xoay
  const nx=1500,ny=760,ha=rot*.5-1.75,hx=nx+cos(ha)*128,hy=ny+sin(ha)*128,KS=2.3;nguoi(4,1712,1150,KS,{dir:-1,c:{top:'#f4f6ff'},look:[.8,ro>.4?-.1:.1],mood:ro>.4?1:0,open:ro*.8,smile:.6,tr:[hx,hy],lh:[-62,-24],hat(){for(const d of[0,1])ring(1+d*36,-166,17,'#1a1040',5);line(18,-166,21,-166,'#1a1040',5)}});box(1270,700,170,120,'#8a5a26',10);box(1270,700,170,34,'#e8b05a',10);dot(nx+10,ny+16,152,'#06142e88');dot(nx,ny,146,'#c98a3a');dot(nx,ny,124,'#ffcf6a');for(let i=0;i<18;i++){const a=rot+i/18*TAU;line(nx+cos(a)*118,ny+sin(a)*118,nx+cos(a)*144,ny+sin(a)*144,'#7a4a1e',10)}dot(nx,ny,64,'#e8a84a');line(nx,ny,nx+cos(rot-1.57)*92,ny+sin(rot-1.57)*92,'#7a4a1e',13);
  dot(hx,hy,29,'#f39a72');for(let i=0;i<3;i++)dot(hx-17+i*15,hy-14,10,'#f7ad8b');
  tag(360,980,'2.500 MẶT TRỜI?',{p:s.on('hai nghìn rưỡi',.4)*(1-f),size:58,b:'#c9641a'});done()
},
'trum'(s){
  const t0=s.hit('Trùm đám đông')+.05,h=nay(t0-.45,[[.5,210],[.36,90],[.26,30]]),ro=t0<.45?lerp(900,0,inCubic(clamp(t0/.45))):h,ep=t0>.45?exp(-5*(t0-.45))*sin((t0-.45)*22):0,cn=s.on('cân nặng',.5),kc=cn>0?180+90*sin(s.t*3.1)+55*sin(s.t*7.3):0,R=285;
  hemXa('trua',960,600,1.28,'#ffffff',.12);
  camera(lerp(960,985,s.p),lerp(560,520,s.p),1.0+.05*s.p);
  xeSo(300,900,1.35,{c:'#ff5a4a'});folk(1,1650,930,1.75,{dir:-1,look:[.8,-.2],open:.5+.3*sin(s.t*5),mood:1,rh:[60,-150],lh:[-66,-120]});
  // cân đồng hồ
  const cx=960,cy=1010;softShadow(cx,cy+8,290,40,.4);path(`M${cx-190} ${cy}L${cx-150} ${cy-210}H${cx+150}L${cx+190} ${cy}Z`,'#1f8ad8');path(`M${cx+60} ${cy-210}H${cx+150}L${cx+190} ${cy}H${cx+90}Z`,'#1668b0');dot(cx,cy-98,96,'#ffffff');ring(cx,cy-98,92,'#0f4a86',9);for(let i=0;i<24;i++){const a=i/24*TAU;line(cx+cos(a)*70,cy-98+sin(a)*70,cx+cos(a)*82,cy-98+sin(a)*82,'#0f4a86',i%6?3:7)}
  const ka=-PI/2+(cn>0?(cn*(1.6+2.2*sin(s.t*2.3)+1.1*sin(s.t*5.9))):(t0>.45?.5+ep*.8:0));line(cx,cy-98,cx+cos(ka)*66,cy-98+sin(ka)*66,'#ff3a4a',9);dot(cx,cy-98,13,'#ff3a4a');box(cx-24,cy-250,48,46,'#8a93b8',6);const dy=16*max(0,ep)+10;path(`M${cx-270} ${cy-272+dy}H${cx+270}L${cx+210} ${cy-236+dy}H${cx-210}Z`,'#dfe6fb');box(cx-276,cy-280+dy,552,16,'#ffffff',8);
  at(cx,cy-280+dy-R*(1-.07*ep)-ro+12,0,1+.06*ep,1-.07*ep);sao(0,0,R,'xanh',{seed:3,halo:1.45,ga:.55,spin:.03,face:(x,y,r)=>mat(x,y,r,{k:.13,look:[.1,.5],mood:-1,lid:.12,smile:.9,open:.2*cn,ma:0,c:'#08185a'})});
  done();
  // hòn bi vàng tí xíu, đúng tỉ lệ 1/42,7
  const bx=lerp(1900,1388,s.on('quả bóng tập yoga',1.0,.2,outCubic)),r=R/42.7;bi(bx,1000-r,r,{rot:-bx*.05});callout(1500,800,bx+2,992-r*2,'Mặt Trời',{p:s.on('yoga',.6,-.3),size:44,b:'#d8641a'});
  if(cn>0){tag(430,260,'150?',{p:s.on('một trăm rưỡi',.35),size:84,b:'#1a50d8',r:-.07});tag(1520,205,'GẦN 300?',{p:s.on('gần ba trăm',.35),size:84,b:'#f2355a',r:.05})}
  tag(960,150,'R136a1',{p:s.on('một ba sáu',.4)*(1-cn),size:76,b:'#0d2a9c',c:'#bff0ff'});done();burst(960,800,t0-.45,{r:430,n:18,c:['#fff','#bff0ff'],size:16})
},
'ba-thang'(s){
  const lo=s.hit('Một giây')-.1,L=bump(lo,0,.12,.75,1.15),dap=s.on('Mặt Trời phải làm',.4),n=round(84*seg(s.t,s.at('phải làm'),s.at('mới bằng')+.3,x=>clamp(x)));
  split(2,[c=>{},c=>{}],{p:0});
  // nửa trên trái: sao xanh; nửa dưới phải: Mặt Trời đạp máy phát
  bg('#ff9a4a','#ffcf5a','#fff0a8');for(let i=0;i<8;i++)box(1000+i*130,0,64,H,'#ffffff22');box(-60,900,2040,300,'#e8703a');box(-60,900,2040,16,'#fff0c0');
  // máy đạp
  const px=1210,py=860,w=s.t*9*dap;at(px,py,0,1.35);box(-220,-14,460,22,'#4a2a6a',10);line(-120,-6,-60,-150,'#7a4aa8',20);line(120,-6,40,-150,'#7a4aa8',20);line(-60,-150,40,-150,'#7a4aa8',20);banh(170,-90,84,w,'#4a2a6a');dot(0,-70,34,'#ffd24a');dot(0,-70,14,'#4a2a6a');for(const d of[0,PI]){const qx=cos(w+d)*46,qy=-70+sin(w+d)*46;line(0,-70,qx,qy,'#e8e0ff',10);box(qx-24,qy-6,48,12,'#4a2a6a',5)}
    line(-60,-150,-76,-200,'#7a4aa8',16);box(-126,-216,100,22,'#2a1a4a',10);line(70,-150,100,-262,'#7a4aa8',16);line(100,-262,66,-280,'#2a1a4a',16);
    const b=6*sin(w*2),SX=-40,SY=-345+b;for(const d of[0,PI])limb(SX+(d?14:-14),SY+104,cos(w+d)*46,-76+sin(w+d)*46,92,96,-1,d?'#e8641a':'#ff8a1f',24);limb(SX+80,SY+30,70,-278,80,80,1,'#ff8a1f',22);sao(SX,SY,122,'vang',{seed:2,halo:1.4,ga:.4,loops:2,face:(x,y,r)=>mat(x+16,y,r,{k:.16,look:[.8,-.3],mood:1,smile:-.1,open:.3+.5*abs(sin(w)),c:'#6a1f08'})});for(let i=0;i<4;i++){const q=frac(s.t*1.6+i/4);g.save();fade(dap*(1-q));path_giot(SX-110-60*q,SY-70-50*q+120*q*q+i*22,10);g.restore()}done();
  // lịch bóc
  const lx=1690,ly=400;
  if(n>0&&n<84)for(let i=0;i<7;i++){const q=frac(s.t*2.2+i/7);at(lx+240*q*(i%2?1:-1)+80*sin(i),ly-300*q+520*q*q,q*5+i,1-.4*q);g.save();fade(1-q);box(-130,-120,260,240,'#fff8ea',8);box(-130,-120,260,50,'#e8354f',8);g.restore();done()}
  softShadow(lx+10,ly+200,190,26,.3);box(lx-160,ly-190,320,380,'#ffffff',14);box(lx-160,ly-190,320,84,'#e8354f',14);box(lx-160,ly-130,320,26,'#e8354f');for(const d of[-1,1])dot(lx+d*90,ly-182,14,'#8a1a2a');text(lx,ly-142,'NGÀY',46,{c:'#fff'});text(lx,ly+34,vn(n),170,{c:'#e8354f',w:900});
  // mảng xanh chéo
  const T0=[[ -80,-80],[1120,-80],[640,1160],[-80,1160]];clip(()=>poly2(T0),()=>{g.fillStyle=lgrad(0,0,700,1080,'#08154e','#1a3fc0','#7a3ad8');g.fillRect(-80,-80,1300,1300);stars({n:70,seed:41});glow(420,500,700,'#5ad0ff',.4+.6*L);rays(420,500,{a:.1+.5*L,n:20,c:'#ffffff',r:1300,sp:.02});sao(420,500,300*(1+.09*L),'xanh',{seed:3,halo:1.6,ga:.7+.3*L,face:(x,y,r)=>mat(x,y,r,{k:.14,look:[.7,lo>1.3?.4:0],shut:L>.5?1:undefined,mood:-.5,smile:.9,ma:0,c:'#08185a'})});if(L>0)dim(.5*L,'#eafcff')});
  line(1120,-80,640,1160,'#ffffff',16);tag(330,960,'1 GIÂY',{p:s.on('Một giây',.35),size:80,b:'#0d2a9c',c:'#bff0ff'})
},
'uong-xang'(s){
  const t1=s.at('uống xăng'),t2=s.at('Mặt Trời chạy'),t3=s.at('là cạn'),het=seg(s.t,t3-.25,t3+.35),v=1700*(s.t-0),dg=(1-het);
  // quãng đường nền: chạy đều rồi chậm khi máy quay về sao xanh chết máy
  const dx=s.t*1500-seg(s.t,t3-.3,t3+1,x=>x)*0,vt=s.t;
  bg('#0d0f4a','#3a1a8a','#c2378f','#ff8a5a');stars({n:80,seed:18,a:.9});moon(1780,190,70,{c:'#ffe9c0'});for(let i=0;i<2;i++)hills(640+i*60,['#4a1f8a','#331570'][i],{seed:3+i*4,amp:60,dx:dx*(.06+.05*i)});
  city(760,{c:'#2a1466',h:260,n:13,seed:4,dx:(dx*.16)%148,lit:.7});box(-60,740,2040,60,'#1f0f52');for(let i=0;i<14;i++){const x=(i*170-dx*.75)%2380,xx=x<-200?x+2380:x;box(xx,650,16,150,'#5a3aa8');box(xx-60,644,86,14,'#5a3aa8',6);glow(xx-40,664,90,'#ffe08a',.8);dot(xx-40,664,13,'#fff6d0')}
  box(-60,790,2040,330,'#2a2560');box(-60,790,2040,14,'#7a6ad8');for(let i=0;i<10;i++){const x=(i*260-dx)%2600;box(x<-300?x+2600:x,934,150,16,'#ffd24a',6)}
  const lui=seg(s.t,t2-.2,t2+.7,inOut),xT=lerp(lerp(-500,1000,seg(s.t,.1,.9,outCubic)),1290,lui)-1900*pow(max(0,s.t-t3),1.6),xM=lerp(-420,470,lui)+lerp(0,430,seg(s.t,t3-.2,s.d)),nh=9*abs(sin(s.t*15))*dg;
  // xe tải độ
  at(xT,900-nh,-.03*dg+.02*sin(s.t*20)*dg,1.12);const wr=min(dx,t3*1500)/110;softShadow(0,58,430,36,.5);
    if(dg>.1)for(const d of[0,1]){at(-300-d*60,-250+d*26,-1.9,1.5*dg);flame(0,0,1.0+.4*sin(s.t*20+d),{c:['#ff4b1f','#ffa526','#fff0a0']});done()}
    if(het>0)smoke(-10,-300,{n:9,h:300,w:50,c:'#8a7ab8'});
    path('M-360-110V-240Q-360-262-338-262H-60L20-400Q30-416 54-416H214Q240-416 250-394L306-262Q392-250 400-190V-110Z','#e8354f');path('M-360-110V-170H400V-110Z','#a81f4a');path('M-330-236L-120-236L-180-190H-330Z','#ffd24a');path('M-90-236L-40-236L-110-190H-160Z','#ffd24a');path('M44-388H206Q222-388 228-374L272-268H-22Z','#bff0ff');box(120,-392,14,130,'#a81f4a');for(let i=0;i<3;i++)box(-330+i*44,-330-i*0,26,72,'#c9d2f0',8);dot(384,-196,25,'#fff3a0');glow(400,-196,200,'#fff3a0',.7*dg);
    clip(()=>{g.rect(-60,-520,360,252)},()=>sao(96,-318,112,'xanh',{seed:3,halo:1.3,ga:.5,loops:0,face:(x,y,r)=>mat(x+18,y-6,r,{k:.18,look:[.8,het>.3?.8:0],mood:het>.3?1:-1,smile:het>.3?-.6:.9,open:.6*(1-het),ma:0,c:'#08185a'})}));
    for(const q of[-220,240]){dot(q,-20,122,'#150c3a');for(let i=0;i<14;i++){const a=wr*(1-het*.0)+i/14*TAU;at(q+cos(a)*122,-20+sin(a)*122,a);box(-10,-15,24,30,'#150c3a',5);done()}dot(q,-20,74,'#c9d2f0');dot(q,-20,56,'#7a86b8');for(let i=0;i<5;i++){const a=wr+i/5*TAU;line(q,-20,q+cos(a)*62,-20+sin(a)*62,'#e8eeff',13)}dot(q,-20,20,'#ffd24a')}done();
  // Mặt Trời đi xe số
  at(xM,985+3*sin(s.t*16));xeSo(0,0,1.45,{rot:dx/70,c:'#19b8a6',den:1});sao(-86,-300,112,'vang',{seed:2,halo:1.4,ga:.5,loops:2,face:(x,y,r)=>mat(x+20,y+4,r,{k:.17,look:[.9,-.3*lui],smile:1,open:.2,c:'#6a1f08'})});path('M-190-330C-186-420 10-420 20-330L34-322H-196Z','#f2355a');path('M-60-398C-10-392 14-366 20-330L34-322H-30Z','#c41f48');limb(-10,-270,118,-322,80,80,1,'#ff8a1f',22);puff(-250,-60,frac(s.t*2)*.6,{r:46,dur:.6,c:'#c9b8e8',rise:20,n:5});done();
  speedLines({n:20,a:.3*dg,sp:2.6,c:'#fff'});
  // đồng hồ xăng
  const gx=310,gy=250,k=clamp(1-seg(s.t,t1-.3,t1+1.2)*.55-seg(s.t,t3-.9,t3)*.45);dot(gx+8,gy+12,168,'#0a062e88');dot(gx,gy,164,'#1a1250');ring(gx,gy,158,'#e8eeff',12);ring(gx,gy,118,'#3fd08a',22,PI*1.5,PI*1.97);ring(gx,gy,118,'#ffd24a',22,PI*1.2,PI*1.5);ring(gx,gy,118,'#ff3a4a',22,PI*1.03,PI*1.2);const ga=PI*(1.06+.88*k)+.02*sin(s.t*30);line(gx,gy,gx+cos(ga)*104,gy+sin(ga)*104,'#ffffff',12);dot(gx,gy,19,'#ff5a4a');at(gx,gy+80,0,.62);path('M-44 40V-40Q-44-54-30-54H16Q30-54 30-40V40Z','#ffd24a');box(-30,-40,46,30,'#1a1250',5);path('M30-24H42Q52-24 52-12V18Q52 28 62 28Q70 28 70 18V-26L52-44','#ffd24a',9);done();
  tag(1290,120,'VÀI TRIỆU NĂM',{p:s.on('vài triệu năm',.4),size:62,b:'#1a50d8'});tag(720,120,'10 TỈ NĂM',{p:s.on('mười tỉ năm',.4),size:62,b:'#e8781a'})
},
'bao-anh-sang'(s){
  const xe=s.on('thổi bay',.8,.3),man=s.on('Ánh sáng của nó',.7),[kx,ky]=shake(10*xe*(1-.5*s.p));
  bg('#0c0a4a','#3a1f9c','#c23ac0','#ff9ad8');stars({n:110,seed:51,dy:s.t*260*man});rays(960,1500,{n:26,a:.16+.2*xe,r:2200,c:'#bff0ff',sp:.012});
  camera(960+kx,540+ky,1.03+.05*s.p);
  // cột ánh sáng dội lên
  for(let i=0;i<22;i++){const x=1920*rand(i)-10,q=frac(rand(i+7)+s.t*(1.1+rand(i+3)));g.save();fade((.25+.5*xe)*sin(q*PI)*max(.25,man));box(x,1000-q*1300,10+12*rand(i+5),260+200*rand(i+8),i%2?'#ffffff':'#8fe8ff',10);g.restore()}
  // mảng vỏ bị xé, bay lên
  for(let i=0;i<15;i++){const st=s.at('thổi bay')-.2+i*.16,u=(s.t-st);if(u<0)continue;const x=120+1720*rand(i*3)+140*sin(u*1.3+i)*u*.4,y=800-420*u-120*u*u,sz=150*(.55+.8*rand(i+6))*exp(-.16*u);at(x,y,(rand(i)-.5)*4*u+rand(i),1);path2c([[-sz,sz*.34],[-sz*.74,-sz*.16],[-sz*.3,-sz*.46],[sz*.26,-sz*.48],[sz*.72,-sz*.2],[sz,sz*.3],[sz*.7,sz*.12],[sz*.5,sz*.36],[sz*.26,sz*.02],[0,sz*.3],[-sz*.24,sz*.0],[-sz*.52,sz*.38],[-sz*.7,sz*.1]],i%2?'#1f7df0':'#1546d8');path2c([[-sz*.8,sz*.02],[-sz*.62,-sz*.18],[-sz*.24,-sz*.4],[sz*.24,-sz*.42],[sz*.64,-sz*.18],[sz*.8,sz*.02],[sz*.3,-sz*.2],[-sz*.3,-sz*.18]],i%2?'#86e6ff':'#3fc3ff');done()}
  // mặt sao: nhiều lớp sóng plasma
  const S=[['#5a2ae0',640,60,.5],['#1546d8',720,74,.8],['#1f7df0',800,66,1.2],['#3fc3ff',880,54,1.7],['#a8f0ff',965,40,2.3]];
  S.forEach(([c,y,A,sp],j)=>{const ys=x=>y+70*pow((x-960)/960,2)+A*(.6+.7*xe)*(sin(x*.006*(1+j*.18)+s.t*sp+j*2)+.55*sin(x*.013-s.t*sp*1.3+j));const P=[];for(let x=-120;x<=2040;x+=40)P.push([x,ys(x)]);g.beginPath();g.moveTo(-120,1300);P.forEach(p=>g.lineTo(...p));g.lineTo(2040,1300);g.closePath();fill(c);
    for(let i=0;i<6;i++){const x=rand(i+j*7)*1920,h=(70+130*rand(i+j))*(.35+1.0*xe)*(.7+.3*sin(s.t*3+i+j)),yy=ys(x)+18;g.beginPath();g.moveTo(x-58,yy+20);g.quadraticCurveTo(x-22,yy-h*.4,x+30*sin(s.t*2+i),yy-h);g.quadraticCurveTo(x+34,yy-h*.4,x+58,yy+20);g.closePath();fill(c)}
    g.save();fade(.6);g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]+10):g.moveTo(p[0],p[1]+10));pen(lite(c,.4),7);g.restore();if(j===3)for(let i=0;i<9;i++){const x=(rand(i+2)*2100+s.t*40)%2100-90;oval(x,ys(x)+60+40*rand(i),60+50*rand(i+4),15,'#e8fbff')}});
  // vòng plasma
  for(const [x,r,o] of[[420,190,0],[1470,240,2]]){const k=.75+.25*sin(s.t*1.4+o);g.beginPath();g.ellipse(x,840,r*.62,r*1.35*k,.05,PI,TAU);pen('#1546d8',44);g.beginPath();g.ellipse(x,840,r*.62,r*1.35*k,.05,PI,TAU);pen('#8fe8ff',20)}
  // Mặt Trời tí hon cầm ô
  const dx=960+14*sin(s.t*21)*xe,dy=lerp(640,585,xe)+10*sin(s.t*3);at(dx,dy,.05*sin(s.t*9)*xe,1.5);const lat=s.on('thổi bay',.3,.1,outBack);for(const d of[-1,1])limb(d*44,88,d*(58+26*xe),158-34*xe+8*sin(s.t*15+d),46,46,d,'#7a2a1a',22);
  line(0,-60,0,-268,'#fff4dc',15);at(0,-262,.05*sin(s.t*16)*xe,1,lerp(1,-.95,lat));path('M-190 40C-180-110 180-110 190 40Q142 6 95 40Q48 6 0 40Q-48 6-95 40Q-142 6-190 40Z','#ff4a6a');path('M0-72C60-70 88-10 95 40Q48 6 0 40Z','#ffd24a');path('M0-72C-60-70-88-10-95 40Q-142 6-190 40C-180-60-90-74 0-72Z','#ff7a8a');dot(0,-74,9,'#5a2a14');done();
  sao(0,0,96,'vang',{seed:2,loops:0,halo:1.3,ga:.5,face:(x,y,r)=>mat(x,y,r,{look:[0,.6-1.3*lat],mood:1,smile:-.2,open:.35+.55*xe})});
  for(const d of[-1,1]){limb(d*88,-4,d*3,-140-d*20,78,78,d*-1,'#7a2a1a',30);limb(d*88,-4,d*3,-140-d*20,78,78,d*-1,'#ff8a1f',21)}for(const yy of[-120,-160]){dot(0,yy,25,'#7a2a1a');dot(0,yy,20,'#ffffff');for(let i=0;i<3;i++)line(-12,yy-9+i*9,12,yy-9+i*9,'#c9b8d8',3)}done();
  tag(1535,210,'−50 MẶT TRỜI',{p:s.on('năm chục',.45),size:62,b:'#1a1a7a',c:'#bff0ff'});done();flash(s.hit('thổi bay'),.35,.5);tag(400,130,'BỨC TƯỜNG THỨ NHẤT',{p:s.on('bức tường thứ nhất',.4)*(1-s.on('thổi bay',.4)),size:54,b:'#f2355a'})
},
'thoi-van'(s){
  const tv=s.at('thổi văng')-.1,u=s.t-tv,b=max(0,u),sang=seg(s.t,s.at('càng sáng')-.3,tv),R=330+14*sin(s.t*16)*sang,mo=seg(s.t,.2,.8)-seg(s.t,tv-.1,tv+.05);
  bg('#1a0f5e','#2a4fd8','#6ae0ff');rays(1420,620,{n:24,a:.12+.3*sang,c:'#ffffff',r:1900,sp:.02});mayCuon(300,1010,1.9,'#3a2ab8',{seed:3});mayCuon(1500,1060,1.9,'#4a3ad8',{seed:8});mayCuon(120,140,1.4,'#2a1f8a',{seed:6});
  const [kx,ky]=shake(u>0?26*exp(-2.6*u):3*sang);camera(960+kx,540+ky,1.02);glow(1420,620,900*(.6+.6*sang),'#ffffff',.55*sang);
  sao(1420,620,R*(1+.1*sang-(u>0?.06*(1-exp(-6*u)):0)),s_mixPal(SAO.xanh,SAO.trang,.6*sang*(1-seg(u,.6,1.6))),{seed:3,halo:1.7,ga:.8,fl:1+1.4*sang,face(x,y,r){eyes(x-r*.12,y-r*.08,r*.14,{gap:2.7,look:[-.8,u>0?.1:-.5],mood:-1.1*sang,shut:u>0&&u<.35?1:undefined,bc:'#08185a',iris:'#08185a'});const m=u>0&&u<1.3?1:mo*.8;at(x-r*.34,y+r*.3,-.2);oval(0,0,r*(u>0&&u<1.3?.17:.24),r*(.06+.2*m),'#08185a');done()}});
  // luồng thổi ra từ miệng
  if(u>0&&u<2.4){const a=clamp(1.35-u*.55);for(let i=0;i<34;i++){const q=frac(rand(i)+s.t*2.1),an=PI+.28+(rand(i+5)-.5)*.75;g.save();fade(a*(1-q));const d=120+1500*q;line(1300+cos(an)*d,700+sin(an)*d*.9,1300+cos(an)*(d+190),700+sin(an)*(d+190)*.9,i%3?'#ffffff':'#ff9ae0',10+14*rand(i+2));g.restore()}for(let i=0;i<16;i++){const q=frac(rand(i+3)+s.t*1.3),an=PI+.28+(rand(i+15)-.5)*.6;g.save();fade(a*(1-q));dot(1300+cos(an)*(100+1300*q),700+sin(an)*(100+1300*q)*.9,30+60*q,i%2?'#ff7ad0':'#ffb0e4');g.restore()}}
  // bà + chum
  const X=u>0?660-1500*b*b-260*b:660+10*sin(s.t*6),Y=u>0?430-260*b-120*b*b:430,rr=u>0?-6*b:0,ng=u>0?1.2:.95+.12*sin(s.t*5);
  if(u<=0||X>-600){at(X,Y,rr);at(210,60,ng);chum(0,60,1.05,{khi:'#ff7ad0'});done();nguoi(2,0,400,1.75,{c:BA,bun:true,look:[.9,.3],mood:u>-.4?1:0,open:u>-.4?.9:.25,smile:u>-.4?0:.8,tr:[165,70],tl:[80,130],hat:u>0?xu:undefined});done()}
  if(u<=0)for(let i=0;i<14;i++){const q=frac(s.t*1.7+i/14),p=quad([930,470],[1080,480],[1290,700],q);dot(p[0]+(rand(i)-.5)*50,p[1]+(rand(i+4)-.5)*40,34*(1-.4*q),i%2?'#ff7ad0':'#ffb0e4')}
  if(u>1.0){const k=seg(u,1.0,1.5,outBack);const len=seg(u,1.9,2.4,outBack);if(len>0)nguoi(2,430,lerp(1420,1010,len),2.2,{c:BA,bun:false,look:[.9,.1],mood:1,smile:-.3,shut:u<2.7?1:undefined,rh:[60,-10],lh:[-60,-10],hat:xu});tuongChan(420,k);tag(420,840,'HẾT ĐƯỜNG',{p:seg(u,1.4,1.8),size:58,b:'#1a0f5e',c:'#ffe08a'})}
  done();flash(u,.35,.8)
}
});
function path2c(p,c){smoothPts(p);fill(c)}
function path_giot(x,y,r){at(x,y,0,r/10);path('M0-16Q12 2 0 11Q-12 2 0-16','#8fe0ff');done()}
function chanMay(c,sd){const P=[];for(let i=0;i<20;i++){const u=i/19;P.push([u*960,95*sin(u*3.4+sd)*u+26*sin(i*2.3+sd),(58+215*u*u+34*rand(sd+i))*(.92+.05*sin(T*.8+i))])}for(const [q,dx,dy,k] of[[c[0],0,0,1],[c[1],-10,-22,.7],[lite(c[1],.18),-16,-44,.36]])for(const [a,b,e] of P)dot(a+dx*(e/100),b+dy*(e/100),e*k,q)}
// biển rào: hết đường
function tuongChan(x,k){at(x,1080,0,1,k);for(const d of[-1,1])box(d*250-16,-560,32,600,'#2a1f8a',6);for(let r=0;r<2;r++){box(-330,-540+r*170,660,120,'#ffffff',14);clip(()=>g.roundRect(-330,-540+r*170,660,120,14),()=>{for(let i=0;i<9;i++)poly([[-400+i*110,-420+r*170],[-345+i*110,-420+r*170],[-275+i*110,-540+r*170],[-330+i*110,-540+r*170]],'#f2355a')})}for(const d of[-1,1]){glow(d*250,-590,120,'#ffb02a',.5+.5*sin(T*8+d));dot(d*250,-584,32,'#ffb02a');dot(d*250-9,-594,10,'#fff0b0')}done()}

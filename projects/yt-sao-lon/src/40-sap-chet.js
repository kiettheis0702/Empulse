// NẤC 4: Mặt Trời lúc già
KZ.enter({'sap-chet':{type:'iris',x:960,y:560,len:.6},'can-loi':{type:'iris',x:960,y:600,len:.55},'chen-hem':{type:'wipe',dir:'left',len:.5},'nuot-dat':{type:'wipe',dir:'down',len:.4},'to-ma-nhe':{type:'iris',x:560,y:560,len:.6}});
const rauGia=(x,y,r,o={})=>{const {k=1}=o;for(const d of[-1,1]){at(x,y+r*.2,0,d*r/100*k,r/100*k);path('M0-6C18-22 48-18 62 6C52 20 22 22 0 8Z','#ffffff');path('M6 2C22-6 42-4 58 7C46 14 22 16 6 8Z','#d8dcf4');done();ring(x+d*r*.2,y-r*.1,r*.185,'#5a2a0a',r*.028)}line(x-r*.03,y-r*.1,x+r*.03,y-r*.1,'#5a2a0a',r*.028)};
KZ.film({
'sap-chet'(s){
  const boAn=s.on('Khỏi phải ăn thêm',.7,.1),tat=s.hit('sắp chết'),meo_=s.on('một mẹo khác',.5),ph=seg(tat,.5,1.6,inOut);
  bg('#2a0a4e','#6a1250','#b02a4a');for(let i=0;i<9;i++)box(i*240-60,-50,130,900,i%2?'#7a1a5a':'#5e1250',60);
  // phông nền sân khấu: vòm bóng đèn
  const nd=20;for(let i=0;i<nd;i++){const a=PI+(i+.5)/nd*PI,x=960+cos(a)*760,y=800+sin(a)*690,on=tat>-.6+Math.abs(i-nd/2+.5)*0+((nd-1-abs(2*i-nd+1))/nd)*1.1?0:1;if(on)glow(x,y,90,'#ffd24a',.7);dot(x,y,25,on?'#fff0a8':'#5a2a4a');dot(x-6,y-7,8,on?'#ffffff':'#8a4a6a')}
  g.save();fade(.45+.3*clamp(tat+.5));poly([[820,-40],[1100,-40],[1500,930],[420,930]],vgrad(0,930,'#fff3b0','#fff3b022'));g.restore();
  camera(960,540,1+.05*s.p);box(-200,850,2400,400,'#8a3a2a');for(let i=0;i<16;i++)line(i*170-400,1100,i*120+60,850,'#6a2620',6);box(-200,850,2400,16,'#e87a4a');softShadow(960,905,330,40,.55);
  // chum khí bị đẩy đi
  const cx=lerp(430,-260,boAn);chum(cx,935,1.1,{khi:'#ff7ad0',rot:-boAn*.4});
  // Mặt Trời già
  const R=250*(1+.24*ph)*(1+.012*sin(s.t*5)),y=905-R*1.0,nv=6*sin(s.t*2);sao(960+nv,y,R,s_mixPal(SAO.vang,SAO.cam,.25+.35*ph),{seed:2,spin:.006,halo:1.5,loops:2,fl:.8,face(x,y2,r){mat(x,y2-r*.1,r,{k:.13,gap:3,look:[lerp(.2,-.8,boAn)*(1-ph),.1],smile:.75,open:.25*meo_*(1-ph)+.0,lid:.2-.2*ph,lidc:'#f58a1c',mood:.2,shut:ph>.4&&ph<.55?1:undefined});rauGia(x,y2-r*.0,r*1.25)}});
  for(const d of[-1,1])limb(960+nv+d*R*.5,y+R*.8,960+d*110,908,56,56,d,'#c95a1a',24);
  // gậy chống + tay gạt chum
  const gx=1300;line(gx,905,gx-20,640,'#7a3a14',22);curve(gx-20,642,gx-26,590,gx-76,612,'#7a3a14',22);limb(960+R*.93,y+20,gx-40,628,90,100,-1,'#e8791a',26);dot(gx-40,628,22,'#ffd06a');
  limb(960-R*.93,y+10,lerp(lerp(700,650,boAn),620,boAn),lerp(y+170,y-30,boAn),90,100,1,'#e8791a',26);dot(lerp(700,622,boAn),lerp(y+170,y-30,boAn),22,'#ffd06a');
  done();
  // màn nhung
  for(const d of[0,1]){g.save();if(d){g.translate(W,0);g.scale(-1,1)}for(let i=0;i<5;i++){const x=i*66-60;path_rem(x+30,-20,74,1130,i%2?'#c9214a':'#a01440',0,i)}g.restore()}for(let i=0;i<13;i++){dot(i*160,-10,104,i%2?'#d82a50':'#b81a46');ring(i*160,-10,96,'#ffcf4a',10,.2,PI-.2)}
  motes(24,{c:'#ffe08a',a:.6});if(tat>0)dim(.28*seg(tat,.0,.5)*(1-.5*ph))
},
'can-loi'(s){
  const can=xAt(s,'cạn hiđrô','Lõi co lại'),co=s.on('Lõi co lại',1,.1,inOut),no=s.on('nóng thêm',.7),chay=s.on('châm cháy',1.6,.1,smooth);
  bg('#5a1030','#a8281f','#ff7a1f');camera(960,540,lerp(1.02,1.0,s.p)+.1*co*(1-chay));
  // các lớp khí quanh lõi
  for(let i=6;i>0;i--){blob(960,540,330+i*140+20*sin(s.t+i),['#ff9a2a','#f27a1f','#e25a1f','#c93f22','#a82a28','#861d30'][i-1],{n:22,amp:.02,seed:i,sp:.3})}
  const NB=46;for(let i=0;i<NB;i++){const a=i*2.4+s.t*.05*(i%2?1:-1),d=430+330*rand(i),x=960+cos(a)*d*1.25,y=540+sin(a)*d*.82,q=chay>0?clamp((chay*1.25-frac((a+PI/2)/TAU+10))*6):0,g2=d<570?q:0;hat(x,y,24+15*rand(i+3),{c:mix('#ff5a4a','#ffd24a',g2),look:[-cos(a),-sin(a)],mood:g2>.3?0:.6,open:g2>.3?.8:.2})}
  // vòng lửa châm quanh lõi
  const R=lerp(320,205,co)*(1+.02*sin(s.t*9)*no);
  if(chay>0){const n=34;glow(960,540,560,'#ffd24a',.6*chay);for(let i=0;i<n;i++){const u=i/n;if(u>chay*1.03)break;const a=u*TAU-PI/2,e=clamp((chay*1.03-u)*14);at(960+cos(a)*(R+42),540+sin(a)*(R+42),a+PI/2);flame(0,0,(.72+.22*sin(s.t*7+i*2))*e,{seed:i});done()}const a=chay*TAU-PI/2;if(chay<1){glow(960+cos(a)*(R+70),540+sin(a)*(R+70),190,'#fff6c0',.95)}}
  // lõi: hiđrô (đỏ) cháy hết thành tro heli (xám)
  glow(960,540,R*1.9,mix('#ffcf4a','#fffbe0',no),.5+.45*no);dot(960,540,R+14,'#7a1a24');dot(960,540,R,mix(mix('#ff7a2a','#5a4a78',can),'#ffd98a',no*.8));
  clip(()=>g.arc(960,540,R,0,TAU),()=>{for(let i=0;i<30;i++){const a=i*2.4,q=R*.9*sqrt((i+.5)/30),k=clamp(can*30-i*.95);const x=960+cos(a)*q,y=540+sin(a)*q*1.0;hat(x+3*no*sin(s.t*40+i),y+3*no*cos(s.t*37+i),R*.155,{c:mix(mix('#ff5a4a','#9aa0c4',k),'#ffb04a',no*.75),mood:no>.5?-.8:.5*k,smile:lerp(.7,-.4,k),look:[0,k*.4],open:no*.4})}});
  if(co>0&&co<1)for(let i=0;i<14;i++){const a=i/14*TAU+.1;g.save();fade(sin(co*PI));arrow(960+cos(a)*(R+190),540+sin(a)*(R+190),960+cos(a)*(R+50),540+sin(a)*(R+50),'#b9a8ff',16);g.restore()}
  done();tag(330,150,'5 TỈ NĂM NỮA',{p:s.on('năm tỉ năm',.4)*(1-s.on('Lõi co lại',.4)),size:62,b:'#5a0f3a',c:'#ffe08a'});tag(1560,930,'CẠN HIĐRÔ',{p:s.on('cạn hiđrô',.4)*(1-chay),size:56,b:'#3a2a6a',c:'#dfe4ff'});vignette(.4,'#3a0620')
},
'phong-ra'(s){
  const lech=s.on('lệch hẳn',.9,.1,outBack),ph=seg(s.t,s.at('Lớp vỏ')-.1,s.d,inOut),ng=s.on('nguội đi',1),R=lerp(285,300,lech)+235*ph,pal=ph<.5?s_mixPal(SAO.vang,SAO.cam,ph*2):s_mixPal(SAO.cam,SAO.do,ph*2-1);
  bg(mix('#0a4a6a','#2a0a3e',ph),mix('#1f9aa8','#8a1a4a',ph),mix('#a8e8b0','#ff6a4a',ph));rays(960,540,{n:22,a:.16,c:'#ffffff'});stars({n:60,a:.5});
  const [kx,ky]=shake(9*bump(s.t,s.at('lệch hẳn')-.1,s.at('lệch hẳn')+.1,s.at('đẩy ra'),s.at('đẩy ra')+.5));camera(960+kx,540+ky,1.05-.05*s.p);
  // hành tinh nhỏ bị đẩy dạt
  for(const [a,d,r,c] of[[-2.5,520,34,'#c9a58a'],[-.55,560,46,'#ffc98a'],[.75,640,50,'#3f9bff']]){const q=max(d,R+90+r),x=960+cos(a)*q*1.35,y=540+sin(a)*q*.82;sphere(x,y,r,c);mat(x,y-4,r,{k:.24,look:[-cos(a),-sin(a)],mood:1,smile:-.4,open:.3+.4*ph,ma:0})}
  sao(960,540,R,pal,{seed:2,spin:.02,halo:1.6,loops:5,fl:1+.5*ph,cells:34});
  // cửa sổ nhìn vào lõi: Nóng đang đẩy
  const r=205;ring(960,540,r+10,pal.o,26);dot(960,540,r,'#3a0a2a');clip(()=>g.arc(960,540,r,0,TAU),()=>{rays(960,560,{n:14,a:.4,c:'#ff7a2a',r:300,sp:.08});nong(960,700,.92+.1*lech,{look:[0,-.3],go:1,mood:-1})});
  // hai cánh tay Nóng chọc ra đẩy hai bàn tay Nặng
  for(const d of[-1,1]){const hx=960+d*(R*.78+36*lech),hy=560+16*sin(s.t*14)*(1-lech);line(960+d*150,600,hx,hy,'#c9341a',58);line(960+d*150,592,hx,hy-8,'#ff8a2a',38);for(let i=0;i<4;i++)dot(hx+d*18,hy-34+i*23,19,i%2?'#ff9a3a':'#ffb04a')}
  done();for(const d of[-1,1]){const tr=lech*(120)+ph*520+ (1-lech)*8*sin(s.t*22);at(d*(kx),ky,0);tayNang(960+d*(300+tr),540-40*lech-90*ph,.82,-d,1-lech);done()}
  tag(1520,960,'NGUỘI ĐI',{p:s.on('nguội đi',.4)*(1-s.on('đỏ dần',.3)),size:58,b:'#2a1a6a'});if(lech>0)burst(960-420,540,s.hit('lệch hẳn')-.1,{r:300});if(lech>0)burst(960+420,540,s.hit('lệch hẳn')-.1,{r:300,seed:9})
},
'chen-hem'(s){
  const k=seg(s.t,.5,s.at('chèn kín')-.1,x=>pow(smooth(x),1.4)),cut=s.on('chèn kín',.45,.2,inOut),u=s.hit('chèn kín');
  doi(cut,()=>{
    const Z=2,R=lerp(14,500,k),gy=p3(0,DAT,Z)[1],[sx,sy]=shake(8*k*(1-k)*3);camera(960+sx,lerp(560,500,k)+sy,lerp(1.5,1.05,smooth(k*1.6)));troi('trua');hem('trua',{rung:1.6*k,phoi:k<.55});
    softShadow(960,gy+4,R*1.05,40,.45);const cy=gy-R;if(R<60)bi(960,gy-R*1.6,R*1.6,{rot:s.t});else sao(960,cy,R,s_mixPal(SAO.cam,SAO.do,k),{seed:2,spin:.02,halo:1.25,ga:.4,face:(x,y,r)=>mat(x,y,r,{k:.13,look:[.6*sin(s.t*3),.4],mood:.8,smile:-.2,open:.35,ma:1})});
    // đồ đạc bị ép ra tường
    xeSo(lerp(520,250,k),lerp(960,1000,k),1.25,{lat:-.0-.28*k,c:'#ff5a4a'});ghe(lerp(1250,1560,k),lerp(960,1010,k),1.1);meo(lerp(1130,1720,k),1010,1.25,{dir:-1,look:[-.9,-.7],xu:k>.25?1:0});
    folk(3,lerp(1420,1790,k),1060,1.9,{dir:-1,look:[.8,-.7],open:.8*k,mood:1,smile:-.2,lh:[-70,-120],rh:[70,-130]});folk(0,lerp(420,90,k),1080,2.0,{look:[.8,-.7],open:.8*k,mood:1,lh:[-60,-120],rh:[74,-120]});done();
    tag(960,140,'1,5 cm',{p:s.on('một phân rưỡi',.4)*(1-seg(k,.15,.3)),size:64,b:'#5a2a0a',c:'#ffe08a'})
  },()=>{
    // cận: má sao ép bẹp vào ô cửa, bà ngồi trong nhà bưng bát
    const e=exp(-4*max(0,u))*sin(max(0,u)*20);bg('#ffcf5a','#f2a03a');for(let r=0;r<9;r++)for(let i=0;i<9;i++)box(1000+i*130+(r%2)*65,r*130-40,122,122,(r+i)%3?'#f0a040':'#ffb85a',6);
    camera(960,540,1.0+.03*s.p);box(1180,130,640,760,'#fff1d0',12);box(1214,164,572,692,'#5a2a5a');box(1214,164,572,692,vgrad(164,856,'#7a3a8a','#d86a6a'));for(let i=0;i<3;i++)box(1500,230+i*110,240,12,'#3a1a4a',4);for(let i=0;i<5;i++){box(1520+i*44,190,26,40,['#5fd0c0','#ff8a6a','#ffd24a'][i%3],6);box(1520+i*44,310,30,30,['#ffd24a','#5fd0c0','#ff8a6a'][i%3],6)}
    const ch=s.on('tường bên này',.45,.1),ch2=ch*(.5+.5*sin(max(0,s.hit('tường bên này'))*9-1.4));clip(()=>g.rect(1214,164,572,692),()=>{nguoi(2,1570,1060,2.35,{dir:-1,c:BA,bun:true,look:[.9,0],mood:ch>.5?-.7:1,open:ch>.5?.15:.5,smile:ch>.5?.5:0,tl:[1560,770],lh:[-50,-30],tr:[lerp(1470,1420-60*ch2,ch),lerp(720,640,ch)]})});if(ch<.5){oval(1440,690+4*sin(s.t*30),84,20,'#e8a24a');path('M1356 690Q1370 760 1440 762Q1510 760 1524 690Z','#ffffff');path('M1470 760Q1510 750 1524 690H1500Q1494 740 1470 760Z','#c4cdf0');smoke(1440,680,{n:6,h:150,w:18,c:'#ffffff'})}else for(const d of[0,16])line(1440-60*ch2,630+d,1118-70*ch2,600+d*.4,'#a8542a',9);
    box(1180,840,640,60,'#c9763a',8);box(1150,880,700,34,'#8a4a24',8);for(let i=0;i<4;i++){box(1200+i*160,790,90,60,['#e0603a','#3aa0c0'][i%2],6);if(i!==1)for(let h=0;h<5;h++)path_leaf(1245+i*160,796,-2.2+h*.32,120,h%2?'#138a5a':'#5cc74a')}
    const X=1080+34*e-54*ch2;g.beginPath();g.moveTo(-200,-200);g.lineTo(700,-200);g.bezierCurveTo(X-60,-60,X+10,130,X+16,330);g.lineTo(X+18,770);g.bezierCurveTo(X+10,960,X-60,1100,700,1300);g.lineTo(-200,1300);g.closePath();g.save();fill('#a00f34');g.translate(-22,0);fill('#ff4a2e');g.translate(-26,0);fill('#d81f35');g.restore();
    clip(()=>{g.moveTo(-200,-200);g.lineTo(640,-200);g.bezierCurveTo(X-110,-60,X-40,130,X-40,330);g.lineTo(X-40,770);g.bezierCurveTo(X-50,960,X-120,1100,640,1300);g.lineTo(-200,1300);g.closePath()},()=>{dot(260,360,640,'#f2452f');dot(180,250,430,'#ff6a3a');for(let i=0;i<22;i++){const x=1000*rand(i+3),y=1080*rand(i+21);i%3?oval(x,y,40+50*rand(i),16+14*rand(i),i%2?'#ff9a4a':'#a00f34',.3):ring(x,y,26+24*rand(i),'#ff9a4a',10)}});
    // mắt lé + má bẹp
    oval(610,430,330,170,'#f2452f');eyes(620,430,100,{gap:2.6,look:[.95,.15],mood:1,bc:'#3a0416',iris:'#3a0416',shut:ch2>.6?1:undefined});at(720,650,-.08);mouth(0,0,170,{smile:-.5,open:.3+.5*ch2,c:'#3a0416'});done();
    for(let i=0;i<5;i++)curve(X-20,200+i*150,X+30,210+i*150,X+44+20*abs(e),190+i*150,'#fff0b0',9);done();
    // thước ngang: gần bốn mét
    tag(470,900,'GẦN 4 MÉT',{p:seg(u,.1,.5)*1,size:84,b:'#3a0a3e',c:'#ffe08a'})
  })
},
'bien-can'(s){
  const mo=seg(s.t,.1,s.at('Biển đã cạn'),smooth),lon=xAt(s,'mặt trời choán','hết bầu trời'),R=lerp(560,1080,lon)+20*mo,y=lerp(900,770,lon)-60*mo;
  bg('#5a1230','#c93a24','#ff9a3a','#ffd98a');const lia=seg(s.t,.2,s.at('Biển đã cạn')+.6,inOut),ra=seg(s.t,s.at('từ lâu')-.1,s.at('choán gần hết'),inOut);camera(lerp(lerp(620,1290,lia),960,ra),lerp(lerp(850,690,lia),540,ra),lerp(lerp(1.75,1.45,lia),1.0,ra));sao(960,y,R,'do',{seed:2,spin:.006,halo:1.4,cells:46,n:70,loops:5});for(let i=0;i<7;i++){g.save();fade(.28);box(-100+60*sin(s.t*.4+i),250+i*66,2200,12+8*rand(i),'#ffd9a0',8);g.restore()}
  // đáy biển
  peaks(790,'#8a2a30',{n:6,h:150,seed:3,snow:null});box(-200,780,2400,500,vgrad(780,1080,'#c96a3a','#7a2a24'));clip(()=>g.rect(-200,780,2400,500),()=>nut(784,1100,'#5a1a1e',3));
  // xác tàu
  at(1330,800,-.2);path('M-330-20L-280 130H250L330-60L210-40L180-10Z','#5a2430');path('M-280 130H250L290 40H-306Z','#3a1626');box(-120,-150,190,140,'#7a3440',8);box(-90,-126,50,44,'#2a0f20',6);box(-20,-126,50,44,'#2a0f20',6);box(20,-250,40,104,'#8a3a3a');line(-190,-20,-190,-300,'#5a2430',14);line(-190,-290,-110,-150,'#5a2430',5);for(let i=0;i<8;i++)dot(-220+i*60,60,11,'#8a4a4a');done();
  // xương cá, neo, biển cấm bơi
  at(560,960,.08+.02*sin(s.t),1.5);line(-110,0,90,0,'#fff0d8',11);for(let i=0;i<7;i++)line(-70+i*24,-34+i*3,-70+i*24,34-i*3,'#fff0d8',9);path('M86-34C140-40 160-10 160 4C150 34 120 40 86 34Z','#fff0d8');dot(126,-6,9,'#5a1a1e');path('M-110 0L-156-38L-146 0L-156 38Z','#fff0d8');done();
  const ng=.12+.16*lon;at(250,1010,-ng);box(-12,-330,24,350,'#6a3a2a');dot(0,-370,112,'#ffffff');ring(0,-370,96,'#f2355a',22);at(0,-366,0,.9);dot(20,-34,19,'#2a1550');path('M-62 20C-30-20 0-14 34-4L10 26Z','#2a1550');curve(-72,40,-40,24,-10,42,'#2a8ad8',11);curve(-10,42,24,58,62,36,'#2a8ad8',11);done();line(-68,-438,68,-302,'#f2355a',20);done();
  // đá chảy giọt ở tiền cảnh
  for(const [x,r] of[[1760,170],[60,120],[960,70]]){rock(x,1070,r,{c:mix('#7a3040','#e8502a',lon),seed:r});for(let i=0;i<4;i++){const q=frac(s.t*.35+i*.27)*lon;oval(x-r*.6+i*r*.4,1070-r*.6+q*r*.9,13,24+30*q,alpha('#ffb03a',lon))}}
  for(let i=0;i<10;i++){const q=frac(i/10+s.t*.16);g.save();fade(sin(q*PI)*.4);const x=150+i*180;curve(x,900-q*420,x+40*sin(s.t*2+i),840-q*420,x+10,770-q*420,'#fff0c0',14);g.restore()}
  done();motes(30,{c:'#ffd98a',a:.7,dy:-.05});vignette(.35,'#3a0618')
},
'nuot-dat'(s){
  const t1=s.at('bị nuốt')+.1,t2=s.at('Sao Kim')-.1,t3=s.at('không thoát')-.15,an=[t1,t2,t3].map(t=>s.t-t),ng=max(...an.map(u=>u>-.7&&u<.28?smooth((u+.7)/.5):0)),nh=max(...an.map(u=>u>.24&&u<1.1?sin((u-.24)/.86*PI):0)),so=an.filter(u=>u>.3).length;
  bg('#0f0a4a','#3a1070','#8a1f7a');stars({n:160,seed:12,dx:-s.t*30});nebula(['#ff3a6a','#3a3ad8'],{a:.35});const [kx,ky]=shake(18*max(0,...an.map(u=>u>.2?exp(-5*(u-.2)):0))),no_=seg(an[2],.5,1.5,inOut);camera(lerp(960,640,no_)+kx,lerp(540,500,no_)+ky,lerp(1.02,1.42,no_));
  const R=560+34*so+14*sin(s.t*3),X=170,Y=560;
  // quỹ đạo
  for(const d of[760,1040,1390]){g.save();fade(.4);g.setLineDash([26,20]);g.beginPath();g.ellipse(X,Y,d,d*.94,0,-1.2,1.2);pen('#ffd9b0',5);g.restore();g.setLineDash([])}
  sao(X,Y,R,'do',{seed:2,spin:.02,halo:1.5,n:60,cells:42});
  // mặt + miệng há
  oval(X+250,Y-255,230,130,'#e62f36');eyes(X+250,Y-250,72,{gap:2.4,look:[.9,so>1?.5:.2],mood:so>1?.2:-.5,bc:'#3a0416',iris:'#3a0416',shut:an[2]>.6?1:undefined});const mx=X+R*.72,my=Y+50,mh=24+190*ng;oval(mx,my,150+30*ng,mh,'#5a0620');if(ng>.1){oval(mx,my+mh*.5,96,mh*.36,'#ff5a6a');glow(mx-20,my,150*ng,'#ffb04a',.8*ng)}else curve(mx-120,my,mx,my+40*(1+sin(s.t*12)*nh),mx+130,my-14,'#3a0416',16);oval(X+120,Y+10,70+30*nh,46+20*nh,'#ff7a6a99');
  const P=[[900,470,44,'#c9a58a',t1],[1180,700,92,'#ffc27a',t2],[1530,450,104,'e',t3]];
  P.forEach(([x,y,r,c,t],i)=>{const u=s.t-t,k=seg(u,-.35,.26,inCubic),dr=(P.slice(0,i).filter(p=>s.t>p[4]).length)*-110*0;if(u>.27){if(u<1.2){burst(mx+60,my,u-.27,{r:360,n:26,seed:i+2});smoke(mx+130,my-40,{n:5,h:260,w:30,c:'#5a3a7a'})}return}
    const hut=seg(s.t,t-1.4,t-.35),px=lerp(x-hut*130+10*sin(s.t*2+i),mx,k),py=lerp(y+14*sin(s.t*1.7+i*2),my,k),q=r*(1-.55*k);if(k>0||hut>.2)for(let j=0;j<8;j++){g.save();fade((.7-j*.08)*max(k,hut*.5));dot(px+j*(26+60*k)*.8,py-(my-py)*.0+j*4,q*(.8-j*.08),j%2?'#ff8a3a':'#ffd24a');g.restore()}
    if(c==='e')earth(px,py,q,{burn:seg(s.t,s.at('Theo một mô hình'),t)});else sphere(px,py,q,c,{ang:2.8});mat(px,py-6,q,{k:.19,look:[-.9,.1],mood:1,smile:-.5,open:.25+.7*hut,ma:0,c:'#2a0a2a'});if(hut>0&&k<=0)for(let j=0;j<3;j++)path_giot(px+q*.7+j*22,py-q*.8-j*12,9)});
  for(const [x,y,r] of[[1300,160,26],[1720,860,40],[1150,980,30],[1800,220,22]])rock(x-s.t*16,y,r,{seed:r,rot:s.t*.4,c:'#7a4aa8'});done();
  tag(1530,640,'MỘT MÔ HÌNH',{p:s.on('Theo một mô hình',.4)*(1-seg(s.t,t3-.3,t3)),size:46,b:'#2a0a5e',c:'#ffd9ea'});if(an[2]>.3){dim(.22*seg(an[2],.3,1))}vignette(.35)
},
'to-ma-nhe'(s){
  const mo=s.on('gấp hơn hai trăm năm mươi lần',1.1,.2,outBack),nh=s.on('còn nhẹ đi',.9,.05,outBack),cut=s.on('Nó to lên',.55,.25,inOut);
  doi(cut,()=>{
    bg('#0a7a7a','#2fc0a0','#c8f0a0');for(let i=0;i<12;i++)box(i*180-40,0,90,H,'#ffffff10');mayCuon(1700,190,1.6,'#3fd0b0',{seed:3});mayCuon(200,130,1.3,'#1f9a90',{seed:5});box(-50,900,2020,300,'#0a5a6a');box(-50,900,2020,18,'#7ae8c8');camera(960,540,1+.03*s.p);
    // cân đòn khổng lồ
    const kn=s.t-s.at('mà không nặng'),an=(.03+(kn>0?.13*exp(-1.3*kn):0))*sin(kn>0?kn*6:s.t*2.4)*(1-nh)-.19*nh,cx=900,cy=330;path('M700 910L860 830H940L1100 910Z','#8a4a1a');box(cx-24,cy,48,520,'#e8a02a',10);box(cx+4,cy,20,520,'#b8701a',8);dot(cx,cy,40,'#ffcf4a');const L=540,lx=cx-cos(an)*L,ly=cy+sin(-an)*-L*-1,rx=cx+cos(an)*L,ry=cy+sin(an)*L;const ly2=cy-sin(an)*L;line(lx,ly2,rx,ry,'#7a3a10',36);line(lx,ly2-6,rx,ry-6,'#ffcf4a',18);
    for(const [x,y] of[[lx,ly2],[rx,ry]]){for(const d of[-1,1])line(x,y,x+d*170,y+270,'#5a3a1a',7);path(`M${x-190} ${y+266}H${x+190}Q${x+150} ${y+340} ${x} ${y+344}Q${x-150} ${y+340} ${x-190} ${y+266}Z`,'#ffcf4a');path(`M${x+60} ${y+266}H${x+190}Q${x+150} ${y+340} ${x} ${y+344}Q${x+60} ${y+320} ${x+60} ${y+266}Z`,'#e8a02a')}
    const r1=58;bi(lx,ly2+266-r1,r1,{gl:.8,face:(x,y,r)=>mat(x,y,r,{k:.2,look:[.9,nh>.5?-.4:-.2],mood:nh>.5?.8:0,open:.3*mo,ma:0})});
    const R=lerp(58,330,mo);sao(rx,ry+266-R,R,s_mixPal(SAO.cam,SAO.do,mo),{seed:2,spin:.01,halo:1.3,ga:.45,face:(x,y,r)=>mat(x,y,r,{k:.14,look:[-.7,.4],smile:.9,open:.3*nh,mood:nh>.5?.5:0})});
    folk(2,655,985,2.0,{look:[.9,-.6],open:.4*nh+.15,mood:nh>.5?1:0,rh:nh>.3?[60,-150]:[70,-60],lh:[-60,-20]});done();
    tag(560,170,'RỘNG GẤP 256',{p:s.on('hai trăm năm mươi lần',.4)*(1-s.on('mà không nặng',.25)),size:58,b:'#0a4a6a'});tag(480,170,'NẶNG NHƯ CŨ',{p:s.on('mà không nặng',.4,-.2)*(1-s.on('còn nhẹ đi',.25)),size:58,b:'#8a4a1a'});tag(500,170,'NHẸ ĐI 1/3',{p:s.on('một phần ba',.35,.2)*(1-s.on('Nó to lên',.25,.5)),size:66,b:'#c9213f'})
  },()=>{
    // giọt si-rô đỏ thả xuống bể bơi
    const u=s.t-s.at('Nó to lên'),ro=clamp(u/.7),lan=seg(u,.75,2.6,outCubic);bg('#2fb8f0','#a8ecff');sun(1660,140,80);clouds(5,{y0:70,y1:260});city(560,{c:'#7fc8e8',win:'#d8f6ff',h:260,seed:4,lit:.5});for(let i=0;i<6;i++)tree(80+i*360,640,1.05,{seed:i,c:i%2?'#3fc06a':'#2aa860'});box(-50,620,2020,60,'#fff0d0');camera(960,540,1+.03*s.p);
    poly([[60,680],[1860,680],[2100,1120],[-180,1120]],'#e8f8ff');poly([[110,706],[1810,706],[2010,1120],[-90,1120]],'#1fa8e0');clip(()=>poly2([[110,706],[1810,706],[2010,1120],[-90,1120]]),()=>{box(-100,700,2200,430,'#39c4f0');for(let i=0;i<9;i++)line(110+i*212,706,-90+i*262,1120,'#8fe8ff88',6);
      if(lan>0)for(let i=4;i>0;i--){g.save();fade((.55-.42*lan)*(i/4+.2));oval(960,880,lerp(60,1150,lan)*(i/4),lerp(20,330,lan)*(i/4),i%2?'#ff6aa0':'#ffb0d0');g.restore()}for(let i=0;i<16;i++)curve(rand(i)*1900,730+rand(i+5)*330,rand(i)*1900+50,718+rand(i+5)*330+6*sin(s.t*3+i),rand(i)*1900+110,730+rand(i+5)*330,'#ffffffaa',6)});
    // chai si-rô nghiêng + giọt
    curve(1420,-60,1200,40,1010,120,'#7a6cf0',92);curve(1080,86,1030,104,984,130,'#ffd0a1',62);
    at(960,190,2.35+.05*sin(s.t*3));box(-52,-120,104,220,'#e8283f',26);box(14,-120,38,220,'#b01838',22);box(-24,-190,48,84,'#e8283f',8);box(-30,-206,60,34,'#ffcf4a',8);box(-52,-40,104,90,'#fff4dc');dot(0,6,28,'#ff5a4a');done();for(let i=0;i<3;i++)box(932+i*30,128+i*24,66,28,'#ffd0a1',14);if(ro<1)at(1090,lerp(330,880,ro*ro)),path('M0-52Q34 6 0 34Q-34 6 0-52','#f21f3f'),done();if(ro>=1){shock(1050,880,u-.7,{r:300,c:'#ffffff',w:22});burst(1050,870,u-.7,{r:240,n:16,c:['#ff5a6a','#8fe8ff'],grav:140})}
    folk(1,430,1010,1.9,{look:[.9,.1],smile:lan>.6?-.5:.7,mood:lan>.6?.6:0,open:lan>.6?0:.4,rh:[70,-90],lh:[-50,-20],hold(){at(0,0,.3);box(-22,-74,44,74,'#eafaff',8);box(-17,-50,34,46,lan>.5?'#ffd8dc':'#ff5a6a',6);line(8,-60,26,-110,'#ffcf4a',6);done()}});done();tag(1420,960,'VẪN BẤY NHIÊU',{p:s.on('loãng ra',.4),size:58,b:'#0d3a8a'})
  },{x:1230,y:430})
}
});

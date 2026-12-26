// ===== Nhân chứng 2, 3, 5 và nhân chứng cuối: cảnh ra mắt (phần còn lại của các chương làm ở lô 2) =====
KZ.enter({'bo-loc':{type:'flash',len:.5,c:'#ffb04a'},'shipper':{type:'wipe',dir:'left',len:.5},'bach-tuoc':{type:'iris',x:960,y:420,len:.8},'chao-nghe':{type:'wipe',dir:'right',len:.6}});
// sân vận động đỏ cam giữa vũ trụ
function fSan(o={}){const {song=1}=o;bg('#4a0a2a','#a5172f','#ff7a2a');stars({seed:60,n:70,a:.6});for(let r=0;r<5;r++){const y=250+r*74;path(`M-100 ${y+20}Q960 ${y+110} 2020 ${y+20}V${y+120}Q960 ${y+210}-100 ${y+120}Z`,r%2?'#7a1230':'#92183a');for(let i=0;i<30;i++){const x=-40+i*69+(r%2)*34,yy=y+34+44*(1-((x-960)/1060)**2)-song*22*max(0,sin(T*3-i*.35+r*.4)),c=['#ffcf5a','#ff8a5a','#ff9cc4','#ffe9c0','#e8506a'][(i*3+r)%5];dot(x,yy,25,c);dot(x-7,yy-7,12,lite(c,.35));dot(x-6,yy,3.4,'#3a0a20');dot(x+8,yy,3.4,'#3a0a20')}}
  for(const x of[150,1770]){line(x,-20,x,640,'#3a0a20',26);box(x-120,40,240,120,'#3a0a20',14);for(let i=0;i<8;i++)dot(x-84+i%4*56,72+floor(i/4)*54,19,'#fff6c8');glow(x,100,360,'#ffe9a0',.55)}
  path('M-100 700Q960 760 2020 700V1200H-100Z','#e85a1f');path('M-100 716Q960 776 2020 716V1200H-100Z','#ff8a2f');for(let i=0;i<9;i++)if(i%2)poly([[960+(i-4.5)*250,742],[960+(i-3.5)*250,742],[960+(i-3.5)*560,1200],[960+(i-4.5)*560,1200]],'#ff9d45')}
function fKhungThanh(x,y,w,h){for(let i=0;i<=16;i++)line(x-w/2+i*w/16,y-h,x-w/2+60+i*(w-120)/16,y-40,'#ffe9d088',4);for(let i=0;i<=8;i++)line(x-w/2+i*7,y-h+i*(h-40)/8,x+w/2-i*7,y-h+i*(h-40)/8,'#ffe9d088',4);path(`M${x-w/2-18} ${y}V${y-h-18}H${x+w/2+18}V${y}H${x+w/2-10}V${y-h+10}H${x-w/2+10}V${y}Z`,'#ffffff');path(`M${x+w/2-10} ${y}V${y-h+10}H${x+w/2+4}V${y}Z`,'#e0c8d0')}
KZ.film({
'bo-loc'(s){const R=s.at('sân đã rung'),b1=s.t-R,buoc=[R*.34,R*.67,R],nb=buoc.filter(x=>s.t>=x).length,t0=nb?buoc[nb-1]:-R*.1,t1=nb<3?buoc[nb]:R,ku=nb<3?clamp((s.t-t0)/(t1-t0)):1,nay=nb<3?sin(ku*PI):0,bx=nb<3?lerp([210,460,710][nb],[460,710,960][nb],smooth(ku)):960,dl=nb?s.t-t0:9,ten=s.hit('Bộ Lọc Lớn'),[qx,qy]=shake((b1>0?34*exp(-b1*2.4):nb?26*exp(-dl*6):0)+(ten>0?22*exp(-ten*3):0));
  const ra=smooth((b1+.25)/.9);camera(lerp(bx*.6+300,960,ra)+qx,lerp(800,lerp(540,500,s.p),ra)+qy,lerp(1.55,lerp(1.0,1.1,s.on('Anh tên',1.6,0,inOut)),ra));fSan({});fKhungThanh(960,860,1480,560);
  if(b1<0){g.save();fade(.35);oval(bx,1046,330*(1-.35*nay),34*(1-.3*nay),'#3a0a20');g.restore()}
  // bóng đen đáp xuống rồi đứng thẳng dậy
  for(let i=0;i<2;i++){const u=s.t-buoc[i];puff([460,710][i],1036,u,{r:300,n:10,c:'#ffd9a0',dur:.9,rise:90});shock([460,710][i],1040,u,{r:520,c:'#ffe9c0',w:26,dur:.5})}
  const y=1040-170*nay,nh=b1<0?0:bump(b1,0,.08,.25,.9),vo=ten>-.2?seg(ten,-.2,.05,inCubic)-seg(ten,.35,.8):0;fThuMon(bx+(ten>1?90*sin((ten-1)*2.6):0),y,.95,{nhun:nh*1.1,look:[b1>.9?.3*sin(s.t*1.6):0,.2],lh:[lerp(lerp(-470,-430,nh),-120,vo),lerp(lerp(-430,-240,nh),-560,vo)],rh:[lerp(lerp(470,430,nh),120,vo),lerp(lerp(-430,-240,nh),-560,vo)],gl:lerp(-.35,.6,vo),gr:lerp(.35,-.6,vo)});
  if(b1>0){for(const d of[-1,1])puff(960+d*190,1030,b1,{r:420,n:12,c:'#ffd9a0',dur:1.3,rise:120});shock(960,1040,b1,{r:1100,c:'#ffe9c0',w:50});for(let i=0;i<16;i++){const h=b1*1.1,v=520+380*rand(i),a=-PI/2+(rand(i+4)-.5)*1.7;if(h<1.6)rock(960+cos(a)*v*h*1.3,1030+sin(a)*v*h+900*h*h,18+22*rand(i+7),{c:'#b8431a',seed:i,rot:h*6})}
    for(let i=0;i<6;i++){const a=PI*(.08+i*.168),q=clamp(b1*4);let p=[[960+cos(a)*230,1046+sin(a)*20]];for(let j=1;j<5;j++)p.push([960+cos(a)*(230+j*150*q)+20*(j%2),1046+sin(a)*(20+j*30*q)]);poly(p,'#8a2a10',9,false)}}
  { // thử tài: tóm gọn một hành tinh bay tới
    const tm=s.hit('thủ môn')-.05;if(tm>0){const k=clamp(tm/.5),kk=inCubic(k),X=lerp(150,bx+90*sin((ten-1)*2.6)+452,kk),Y=lerp(1250,600,k)-260*sin(k*PI);fHanhTinh('khi',X,Y,lerp(210,74,k),{mat:1,look:[.6,-.6],mood:1,smile:-.6,open:.7,rot:s.t*(k<1?6:0),atmo:null});if(k>=1){shock(X,Y,tm-.5,{r:300,w:26,dur:.5});for(let i=0;i<4;i++)curve(X-66+i*40,Y+74,X-70+i*42,Y+30,X-60+i*40,Y+8,'#ffd23a',30)}}}
  burst(960,1040-560*.95,ten-.05,{r:520,n:30,c:['#fff6c8','#ffd23a','#ff6a2a']});done();
  // hành tinh nhỏ xíu ở tiền cảnh nuốt nước bọt
  for(let i=0;i<4;i++){const x=[210,470,1480,1730][i],yy=1000-(b1>0?70*abs(sin(b1*9+i))*exp(-b1*2):nb?80*abs(sin(dl*9+i))*exp(-dl*3):0)+(i%2)*26;i===1?(earth(x,yy,62,{spin:.1,atmo:null}),eyes(x,yy-8,13,{gap:3,look:[.6,-1],mood:.9}),mouth(x,yy+24,20,{smile:-.5})):fHanhTinh(['nhot','','xop','bang'][i],x,yy,58,{mat:1,look:[x<960?.7:-.7,-1],mood:.9,smile:-.5,atmo:null,seed:i+5})}
  tag(960,975,'BỘ LỌC LỚN',{p:s.on('Bộ Lọc Lớn',.4),size:88,b:'#1c0a2e',pad:40});vignette(.35,'#3a0618')},
'shipper'(s){const vao=seg(s.t,.1,s.at('tới muộn')+.35,outCubic),ph=s.t-s.at('tới muộn')-.1,th=ph>0?exp(-ph*2.4):1,gi=s.on('giao hàng',.5,.2,outBack);bg('#04364f','#0a6f86','#19b0a8','#ffb25a');nebula(['#0f8fa8','#ff8a3d'],{seed:14,a:.35});stars({seed:70,n:150,dx:-s.t*80});
  fNganHa(1420,240,380,{sq:.36,tilt:-.2,rot:s.t*.05,c:['#1fb0c9','#ffb06a','#fff0b0'],key:'nh7'});fHanhTinh('vanh',330,250,90,{seed:2});
  // xa lộ sao uốn cong
  const D=(o,c)=>{g.beginPath();g.moveTo(-100,760+o);g.bezierCurveTo(400,1010+o,900,1010+o,1300,900+o);g.bezierCurveTo(1620,810+o,1800,640+o*.6,1990,470+o*.3);g.lineTo(1990,520+o*.3+200);g.bezierCurveTo(1800,760+o,1700,1100,1500,1200);g.lineTo(-100,1200);g.closePath();fill(c)};D(-16,'#ffd98a');D(0,'#2a1a5e');D(60,'#33226e');
  for(let i=0;i<12;i++){const k=frac(i/12-s.t*.16*th),q=k<.7?quad([-100,930],[640,1170],[1300,1010],k/.7):quad([1300,1010],[1680,900],[1960,600],(k-.7)/.3);at(q[0],q[1],lerp(.35,-.9,k));box(-50,-7,100*(1-k*.5),14*(1-k*.5),'#ffe9a0',7);done()}
  // cột mốc và biển quán phở vũ trụ
  for(let i=0;i<3;i++){const x=1560+i*130,y=770-i*120,q=.8-i*.2;line(x,y,x,y-190*q,'#ffd98a',12*q);glow(x,y-200*q,100*q,'#fff0b0',.8);dot(x,y-200*q,20*q,'#fff6c8')}
  const X=lerp(-560,900,vao),Y=1050;if(ph>-.6&&ph<1.4){g.save();fade(.8*(1-clamp(ph/1.4)));path(`M${X-900} 1060Q${X-400} 1076 ${X-200} 1052L${X-200} 1070Q${X-400} 1096 ${X-900} 1080Z`,'#140a38');g.restore();for(let i=0;i<8;i++){const u=frac(s.t*1.6+i/8);g.save();fade((1-u)*.7);dot(X-260-u*420,1040-u*110-30*rand(i),26+70*u,'#d9f2ff');g.restore()}}
  if(vao<.98)speedLines({n:26,a:.4,sp:2.6,c:'#c8fff6'});
  const lac=ph>0?-.1*exp(-ph*3)*cos(ph*11):-.05;fShipper(X,Y,1.42,{q:X/110,rot:lac,mohoi:1,look:ph>.3?[.6*sin(s.t*2),.1]:[.8,0],open:ph>0?.3+.3*abs(sin(s.t*7))*(1-gi*.4):.5,mood:.8,tay:gi>0?[lerp(116,96,gi),lerp(-342,-470,gi)]:null,cam:gi>0?()=>{at(14,-60,.12*sin(s.t*3),gi);box(-66,-66,132,132,'#a8672a',10);box(-66,-66,132,30,'#d9924a',10);box(-14,-66,28,132,'#fff1cf');spark(0,14,34,'#e8503a');done()}:0});
  // đồng hồ trễ: đếm bằng nghìn năm
  const b=s.on('tới muộn',.5,-.2);if(b>0){at(1500,360,.05*sin(s.t*2));g.save();fade(clamp(b*3));at(0,0,0,.72+.28*outBack(b));box(-250,-96,508,200,'#0d052455',24);box(-256,-104,508,200,'#fff1cf',24);box(-256,-104,508,62,'#e8503a',24);text(-2,-72,'TRỄ HẸN',40,{w:900});for(let i=0;i<3;i++){dot(-160+i*158,28,54,'#1c1259');dot(-160+i*158,28,44,'#ffffff');const w=s.t*(6-i*2.4);line(-160+i*158,28,-160+i*158+cos(w)*32,28+sin(w)*32,'#e8503a',7);line(-160+i*158,28,-160+i*158+cos(w*.2)*20,28+sin(w*.2)*20,'#1c1259',8)}done();g.restore();done()}
  { // khách đợi hàng tới mọc râu
    const kh=s.on('Nghề của anh',.7,.2,outBack);if(kh>0){const kx=1590,ky=lerp(1400,850,kh)+10*sin(s.t*3);fHanhTinh('rung',kx,ky,150,{mat:0,seed:4,atmo:null});limb(kx-130,ky+20,lerp(kx-200,1230,gi),lerp(ky+90,ky-120,gi)+14*sin(s.t*6),130,130,1,'#1d8a58',26);limb(kx+130,ky+20,kx+190,ky-80-20*sin(s.t*7),80,80,-1,'#1d8a58',26);at(kx-10,ky+36);path('M-96-20q96 60 192 0q-6 190-96 250q-90-60-96-250z','#fff6ea');path('M-64 30q64 50 128 0q-10 110-64 170q-54-60-64-170z','#e3dcf2');mouth(0,14,50,{smile:.9,open:.5});done();eyes(kx-10,ky-24,27,{gap:2.8,look:[-.8,-.2],mood:.3})}}
  leafy(40,1120,.9,.5,{a:'#04283f',b:'#0a5a6a'});vignette(.3,'#021b2a')},
'bach-tuoc'(s){const lo=s.on('lỗ băng',.7,.2,outBack),xu=s.on('sống dưới',1.8,.2,inOut);camera(960,lerp(430,640,xu),lerp(1.12,.96,xu));bg('#0a0f4a');box(-500,-400,3000,800,vgrad(-300,260,'#0b0a3a','#2b2a8a','#7a5ad8'));g.save();stars({seed:80,n:130});g.restore();fHanhTinh('khi',1560,60,250,{atmo:'#ffb06a',seed:3});
  // nước sâu
  box(-500,520,3000,1500,vgrad(520,1500,'#1f8fe0','#1a4fb8','#2a1a7a'));for(let i=0;i<7;i++){const x=120+i*290,w=60+50*rand(i);g.save();fade(.16+.05*sin(s.t+i));poly([[x-w*.4,520],[x+w*.4,520],[x+w*2,1500],[x-w*2+160,1500]],vgrad(520,1400,'#c8f6ff',alpha('#c8f6ff',0)));g.restore()}
  // thành phố phát sáng dưới đáy
  for(let i=0;i<13;i++){const x=-60+i*165,h=150+200*rand(i+3),y=1330;path(`M${x-56} ${y}V${y-h+50}Q${x-56} ${y-h-20} ${x} ${y-h-40}Q${x+56} ${y-h-20} ${x+56} ${y-h+50}V${y}Z`,i%2?'#3a2a9a':'#4a35b8');for(let j=0;j<h/52-1;j++)for(const d of[-1,1])dot(x+d*22,y-h+50+j*50,11,(i+j+floor(s.t*1.5))%4?'#7dffe0':'#ffb0e8');glow(x,y-h-40,80,'#7dffe0',.5);dot(x,y-h-46,10,'#d8fff6')}
  for(let i=0;i<5;i++)fish(((i*430+s.t*70*(1+i%2))%2500)-260,860+i*76,.7,{c:['#ff9ac0','#ffd35c','#7dffe0'][i%3],f:'#fff1cf',seed:i});
  path('M690 246H1230V560H690Z',vgrad(246,420,'#8fd4ff','#4a9fe0'));path('M640 330Q850 316 960 332Q1080 348 1290 328V700H640Z',vgrad(330,690,'#5fd0f0','#2f9fe6',alpha('#1f8fe0',0)));curve(700,332,960,316,1220,330,'#ffffff',8);
  // vỏ băng dày có lỗ tròn cắt xuyên
  const by=(x)=>560+26*sin(x*.008)+18*sin(x*.021);g.beginPath();g.moveTo(-500,250);for(let x=-500;x<=2500;x+=100)g.lineTo(x,250+12*sin(x*.013));for(let x=2500;x>=1240;x-=60)g.lineTo(x,by(x)+(floor(x/60)%2?34:0));g.lineTo(1190,250);g.lineTo(730,250);for(let x=680;x>=-500;x-=60)g.lineTo(x,by(x)+(floor(x/60)%2?34:0));g.closePath();fill(vgrad(240,600,'#f4fdff','#a8e6ff','#5fb4f0'));for(let i=0;i<14;i++){const x=-300+i*200;if(x>640&&x<1280)continue;poly([[x,270],[x+60,330],[x+20,420],[x+80,540],[x+34,540],[x-20,420],[x+20,330]],'#ffffff66')}
  path('M700 238Q960 286 1220 238L1190 262Q960 306 730 262Z','#ffffff');for(let i=0;i<9;i++)path(`M${(i<5?-200:440)+i*180} 570l24 ${70+60*rand(i)}l24-66z`,'#a8e6ff');
  // giáo sư thò lên qua lỗ
  const y=lerp(900,330,lo)+12*sin(s.t*1.8)+lerp(0,40,xu),noi=talk()*(s.p<.93?1:0);fBachTuoc(960,y,1.12,{look:xu>.5?[.2,.8]:[.5*sin(s.t),.1],open:noi,mood:.2,tay:[[-470,-60+20*sin(s.t*2)],[-400,130],[430,120+16*sin(s.t*2.4)],[470,-90+26*sin(s.t*3)],[-270,250+20*sin(s.t*1.5)],[270,270+20*sin(s.t*1.7)],[-90,330],[110,330]]});
  // đồ cầm trên tay: sách, phấn, tách trà, bản đồ
  const O=(a,b)=>[960+a*1.12,y+b*1.12];let [a,b]=O(-470,-60+20*sin(s.t*2));at(a,b-40,-.2);box(-76,-56,152,112,'#c22a6a',8);box(-66,-50,62,100,'#fff6e0',4);box(4,-50,62,100,'#fff1cf',4);for(let i=0;i<4;i++){box(-58,-36+i*22,44,6,'#c9b088');box(12,-36+i*22,44,6,'#c9b088')}done();[a,b]=O(430,120+16*sin(s.t*2.4));at(a,b-34);path('M-44-34H44Q42 34 0 36Q-42 34-44-34Z','#fff1cf');ring(50,-8,18,'#fff1cf',9,-1.4,1.4);oval(0,-34,44,10,'#c9702f');smoke(0,-40,{n:4,h:90,w:12,c:'#ffffff'});done();[a,b]=O(470,-90+26*sin(s.t*3));at(a,b-20,.4);box(-9,-70,18,96,'#ffffff',8);done();
  // thước đo độ dày băng
  const k=s.on('dày hàng chục',.6);if(k>0){const x=1470;line(x,262,x,lerp(262,590,k),'#1c1259',10);line(x-26,262,x+26,262,'#1c1259',10);if(k>.9)line(x-26,590,x+26,590,'#1c1259',10);tag(1650,424,'≈ 20 km',{p:k,size:58,b:'#1c1259',pad:26,r:0})}
  bubbles(26,{c:'#c8f6ff',a:.6,r:12});done();vignette(.3,'#0a0a3a')},
'chao-nghe'(s){const di=seg(s.t,s.at('một nhân chứng')-.2,s.at('Đó là Chảo Nghe')+.1,x=>smooth(x)),to=s.on('Đó là Chảo Nghe',.9,.1,inOut);camera(lerp(960,1010,to),lerp(560,500,to),lerp(1,1.34,to));fToa({toi:.35,look:[0,.3],cuoi:-.05});
  fCanCan(960,690,.66,{look:[lerp(-.9,0,di),.6],mood:.5,bua:0,dau:0});fBuc(960,872,.76);g.save();fade(.28);box(-200,-200,2400,1500,'#0d0630');g.restore();
  // cửa bên trái hắt sáng, thảm đèn dẫn lên giữa phòng
  g.save();fade(.5);poly([[-60,520],[-60,1090],[900,1090],[620,960]],hgrad(-60,900,'#bfe9ff',alpha('#bfe9ff',0)));g.restore();const X=lerp(-260,1010,di),chan=di*4.5;fDen(X,-120,X,360,.42,'#dff2ff',1040);
  fIm(1690,1060,.92,{look:[lerp(-.9,-.6,di),.2],lid:.1});fBanTinh(1400,985,.46,{look:[lerp(-.9,-.5,di),-.1],mood:.5,smile:-.1,lh:[-60,-240],rh:[60,-220]});
  fChaoNghe(X,1010,1.0,{di:di>0&&di<1?chan:0,ngua:.05*sin(chan*TAU),look:[lerp(.6,0,to),.1],open:0,smile:lerp(.1,.5,to),mood:.6,lh:[-150,-190+8*sin(s.t*2)],rh:[176,-300]});
  // gậy chống và tiếng cọt kẹt
  const hx=X+176,hy=1010-300;line(hx,hy-10,hx+6,1010,'#8a4a1c',15);curve(hx-44,hy,hx-30,hy-56,hx+4,hy-10,'#8a4a1c',15);fTay(hx,hy,22,'#dfe6ff');for(let i=0;i<3;i++){const u=di*4.5-i-.5;if(u>0&&u<.5){g.save();fade(1-u*2);for(let j=-1;j<2;j++)line(X-120+j*40,1000,X-130+j*60,960-u*60,'#dff2ff',6);g.restore()}}
  // sóng cũ còn vương trên chảo
  if(to>0)for(let i=0;i<4;i++){const k=frac(s.t*.3+i/4);g.save();fade(.6*sin(k*PI)*to);g.beginPath();g.ellipse(X,300-(1-k)*260,60+(1-k)*260,20+(1-k)*60,0,0,TAU);pen('#9fe9ff',6);g.restore()}
  motes(24,{c:'#dff2ff',a:.6});done();fDauKhan({len:-20});tag(330,170,'CHẢO NGHE',{p:s.on('Chảo Nghe',.5),size:72,b:'#2f5fb8',pad:36});tag(330,300,'từ 1960',{p:s.on('sáu mươi năm',.5),size:48,b:'#c22f6e',pad:24});vignette(.45)}
});

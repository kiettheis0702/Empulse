// ===== CHƯƠNG 2: TRONG TẾ BÀO (hồng san hô – ngọc)
const TBN={xa:'#ff9fb0',giua:'#ff7f95',gan:'#e2547c',toi:'#8f2a63',ngoc:'#2fd0c0',vang:'#ffd24a'};
function tiThe(x,y,s,rot=0,o={}){const {c='#ff9b3d',sang=1,mat=0}=o;at(x,y,rot,s);khoi('M-130-10C-134-74-70-86 0-82C80-88 136-66 132 0C130 66 70 82 0 80C-74 86-128 62-130-10Z',c,{dx:-6,dy:-11,sh:dark(c,.28),rim:5});khoi('M-106-8C-108-56-60-64 0-62C64-66 110-48 108 0C106 48 60 62 0 60C-60 64-104 46-106-8Z','#a83a4e',{dx:5,dy:8,sh:'#7c2544'});
  g.beginPath();g.moveTo(-96,34);for(let i=0;i<7;i++){const a=-96+i*28;g.bezierCurveTo(a+2,-66,a+14,-66,a+15,i%2?20:34);g.bezierCurveTo(a+16,48,a+24,48,a+28,30)}pen(c,11);if(sang)for(let i=0;i<5;i++){const k=.4+.6*sin(T*3+i*1.7)**2;glow(-70+i*36,-4+14*(i%2),34*k,'#fff2a0',.9*sang);dot(-70+i*36,-4+14*(i%2),6*k,'#fffbe0')}if(mat){eyes(20,-20,15,{look:[.3,.2]})}done()}
function luoiNoi(x,y,s,c=TBN.ngoc,seed=0){at(x,y,0,s);for(let i=5;i>=0;i--){const w=130+i*62,h=54+i*50;g.beginPath();g.ellipse(0,0,w,h,0,PI*1.02,PI*1.98);pen(i%2?dark(c,.26):c,30);for(let j=0;j<7+i;j++){const a=PI*1.06+j*PI*.88/(6+i);dot(cos(a)*w,sin(a)*h-12,7,i%2?'#ffe08a':'#fff3c4')}}done()}
function golgi(x,y,s,rot=0){at(x,y,rot,s);for(let i=0;i<5;i++){const w=190-abs(i-2)*26;khoi(`M${-w} ${-60+i*32}Q0 ${-16+i*34} ${w} ${-60+i*32}Q${w+22} ${-46+i*32} ${w} ${-34+i*32}Q0 ${12+i*34} ${-w} ${-34+i*32}Q${-w-22} ${-46+i*32} ${-w} ${-60+i*32}Z`,['#8f6cf0','#a583ff','#8f6cf0','#a583ff','#7a55db'][i],{dx:0,dy:-6})}for(let i=0;i<4;i++){const k=frac(T*.25+i/4);dot(200+k*150,-40+i*26-k*30,16*(1-k*.5),'#c3aaff')}done()}
function thuVien(x,y,s,o={}){const {sang=1}=o;at(x,y,0,s);glow(0,-120,620,'#ffe58a',.4*sang);                      // nhân tế bào = thư viện mái vòm
  khoi('M-330 30C-344-230-190-380 0-384C190-380 344-230 330 30C330 60 310 74 280 74H-280C-310 74-330 60-330 30Z','#5a3fc0',{dx:-14,dy:-14,sh:'#3d2790',rim:7});for(let i=0;i<9;i++){const a=PI+(.12+i*.095)*PI;dot(cos(a)*300,sin(a)*340+20,12,'#ffd24a')}
  for(let i=-2;i<3;i++){curve(i*10,-374,i*92,-250,i*118,-40,'#7c61e6',7)}box(-300,-46,600,30,'#ffe3a0',6);box(-300,-20,600,10,'#d79a3a');
  for(let i=0;i<6;i++){const X=-262+i*104.8;box(X-24,-12,48,150,'#fff3d0',4);box(X+8,-12,16,150,'#e7c98e',3);box(X-32,-16,64,18,'#ffe3a0',4);box(X-32,126,64,20,'#ffe3a0',4)}box(-230,-6,460,146,'#38207f');for(let i=0;i<6;i++){const X=-262+i*104.8;if(i>0&&i<5){box(X-24,-12,48,150,'#fff3d0',4);box(X+8,-12,16,150,'#e7c98e',3)}}
  path('M-40 140V50Q0 6 40 50V140Z','#ffd24a');path('M-30 140V56Q0 20 30 56V140Z','#fff6c8');box(-340,142,680,22,'#ffe3a0',5);box(-370,162,740,22,'#e7c98e',5);box(-400,182,800,24,'#d0ab6a',5);
  g.save();fade(.9);dna(-120,-170,120,-170,{r:34,n:12,w:7,tw:1.1,sp:.2});g.restore();done()}
function xeTui(x,y,s,i,dir=1){at(x,y,.05*sin(T*5+i),s*dir,s);line(-14,34,-20+10*sin(T*9+i),62,'#7a2a63',8);line(14,34,20-10*sin(T*9+i),62,'#7a2a63',8);dot(0,-6,44,'#5e1f52');const c=['#2fd0c0','#ffd24a','#8f6cf0','#6fd3ff'][i%4];dot(-3,-10,40,c);shine(-3,-10,40,.6);box(-15,-22,30,26,'#ffffffcc',4);line(0,-22,0,4,dark(c,.2),4);done()}
function nenBao(o={}){const {c=['#8f2a63','#d4487a','#ff8f9f','#ffc3b0']}=o;bg(...c);for(let i=0;i<14;i++){const x=rand(i+3)*W,y=rand(i*2+1)*H;blob(x+20*sin(T*.3+i),y,60+110*rand(i+9),'#ffffff14',{seed:i,amp:.12})}}
KZ.enter({'vao-te-bao':{type:'iris',x:1120,y:560,len:.8},'cuon-sach':{type:'zoom',x:1040,y:520,len:.8},'hong-nut':{type:'zoom',x:960,y:760,len:.7},'ve-so-xui':{type:'push',dir:'left',len:.55}});
KZ.film({
'vao-te-bao'(s){
  const k=inOut((s.t-s.at('phải chui')+.3)/2.1),tv=s.on('thư viện',1.6,.8,inOut),X=lerp(0,180,s.p),z=lerp(1,1.42,tv);nenBao();
  camera(lerp(960,1050,tv),lerp(560,500,tv),lerp(.93,1,k)*z);
  // xa: mái phố bào quan
  for(let i=0;i<9;i++){at(-160+i*280-X*.35,720+30*sin(i*2),0,1);khoi('M-110 200V-20C-110-90-50-120 0-120C50-120 110-90 110-20V200Z',i%2?'#f06a8a':'#e85c86',{dx:-9,dy:-7});for(let r=0;r<3;r++)for(let q=0;q<3;q++)if(rand(i*9+r*3+q)<.7)box(-68+q*48,-50+r*58,26,32,'#ffd9a0',12);done()}
  luoiNoi(430-X*.6,840,1.25);golgi(1640-X*.6,560,1.05,-.12);thuVien(1050,690,1.18,{sang:.6+.4*tv});
  // mặt đường, ray
  g.beginPath();g.moveTo(-300,H+300);g.lineTo(-300,900);for(let i=0;i<=20;i++)g.lineTo(-300+i*130,892+18*sin(i*.7));g.lineTo(2300,H+300);g.closePath();fill(vgrad(880,1200,'#c23d74','#7c2360'));
  for(const[y,sp,sc,n]of[[936,90,.9,6],[1040,-130,1.25,5]]){line(-300,y+58,2300,y+58,'#ffc3b0',9);for(let i=0;i<26;i++)box(-300+i*100,y+56,46,18,'#6d1d56',4);for(let i=0;i<n;i++)xeTui(((i*2600/n+s.t*sp)%2600+2600)%2600-300,y,sc,i,sp>0?1:-1)}
  tiThe(250-X,560,1.0,-.35);tiThe(1690-X,250,.8,.3);tiThe(520-X*.7,250,.62,.2);
  done();
  // cổng màng tế bào: hai lớp hạt, mở ra
  if(k<1){const r=lerp(330,1500,k*k);for(let l=2;l>=0;l--){const R=r+l*150*lerp(.8,2,k),N=34+l*4;g.beginPath();g.rect(0,0,W,H);g.arc(960,560,max(1,R-30),0,TAU,true);fill(['#2b8fd0','#1f74bd','#155a9f'][l]);for(let i=0;i<N;i++){const a=i/N*TAU+s.t*.05*(l%2?1:-1),sz=lerp(30,64,k)*(1+l*.12);const x=960+cos(a)*(R+10),y=560+sin(a)*(R+10);line(x,y,x+cos(a+.08)*sz*2.2,y+sin(a+.08)*sz*2.2,'#0f4685',9);line(x,y,x+cos(a-.12)*sz*2.2,y+sin(a-.12)*sz*2.2,'#0f4685',9);dot(x,y,sz,['#6fd3ff','#4fb6ee','#3a9ddd'][l]);dot(x-sz*.25,y-sz*.3,sz*.3,'#d6f4ff')}}}
  tag(1050,150,'NHÂN TẾ BÀO',{p:s.on('nhân tế bào',.4),size:58,b:'#5a3fc0'});vignette(.28,'#5c1548')},
'cuon-sach'(s){
  const ch=s.at('Mỗi lần'),k=smooth((s.t-ch)/(s.d-ch-.5)),dn=s.on('DNA',.45);
  bg('#2b1670','#5a3fc0','#9b7cf2');glow(960,420,900,'#ffd98a',.5);
  // vòm kệ sách cong
  for(let r=0;r<4;r++)for(let sd=-1;sd<=1;sd+=2){const X=960+sd*(560+r*150),Y=150+r*20;box(X-66,Y,132,980,r%2?'#3d2790':'#4a31a6',10);for(let i=0;i<9;i++){box(X-56,Y+30+i*104,112,84,'#241062',4);for(let b=0;b<6;b++)if(rand(r*50+i*7+b+sd)<.88)box(X-52+b*18,Y+44+i*104+16*rand(b+i),15,70-16*rand(b+i),['#ff8fa0','#ffd24a','#2fd0c0','#c3aaff'][floor(rand(r*3+i*5+b)*4)],2)}}
  for(let i=0;i<5;i++){g.beginPath();g.ellipse(960,170,1100-i*110,300-i*34,0,PI,TAU);pen(i%2?'#7c61e6':'#5a3fc0',24)}
  g.beginPath();g.ellipse(960,1060,1300,190,0,0,TAU);fill('#3d2790');g.beginPath();g.ellipse(960,1046,980,130,0,0,TAU);fill('#5a3fc0');
  // chuỗi mẹ thẳng đứng; máy chép kéo xuống, sau máy tách làm hai
  const My=lerp(-120,930,k),run=s.t>ch;
  camera(960,540,lerp(1.08,1,smooth(s.t/2)));
  if(!run)dna(960,-140,960,1200,{r:150,n:34,w:26,tw:2.6,sp:.14});
  else{const f=(My+140)/1340;clip(()=>g.rect(0,My,W,H*2),()=>dna(960,-140,960,1200,{r:150,n:34,w:26,tw:2.6,sp:.14}));
    clip(()=>g.rect(0,-200,W,My+200),()=>{const mo=min(330,(s.t-ch)*300);dna(960-mo,-140,960-mo,1200,{r:112,n:34,w:21,tw:2.6,sp:.14});dna(960+mo,-140,960+mo,1200,{r:112,n:34,w:21,tw:2.6,sp:.14,ph:.0,b:'#ffe3a0'})});
    at(960+3*sin(s.t*37),My);softShadow(0,150,470,40,.35);khoi('M-470-50C-470-100-440-120-390-120H390C440-120 470-100 470-50V56C470 104 440 124 390 124H-390C-440 124-470 104-470 56Z','#ff7f6b',{dx:-8,dy:-14,sh:'#c63d55',rim:6});box(-380,-70,760,110,'#4d1748',50);for(let i=0;i<6;i++){at(-310+i*124,-15,s.t*(i%2?6:-6));for(let q=0;q<8;q++){g.save();g.rotate(q*PI/4);box(-9,-46,18,20,'#ffd24a',3);g.restore()}dot(0,0,34,'#ffd24a');dot(0,0,14,'#c98613');done()}
      eyes(0,-150,30,{gap:3,look:[.2*sin(s.t*3),.7]});for(const d of[-1,1]){dot(d*420,86,13,sin(s.t*9)*d>0?'#8dff9a':'#2f7f4a');const L=d*430,hx=d*(330+30*sin(s.t*8+d)),hy=170+22*cos(s.t*8);limb(L,60,hx+d*60,hy,80,80,d>0?1:-1,'#c63d55',26);dot(hx+d*60,hy,24,'#ffb08f')}done()}
  done();if(dn>0&&!KZ.inTransition)tag(370,250,'DNA',{p:dn*(1-s.on('chép lại',.4)),size:110,b:'#ff5f6b'});motes(40,{c:['#ffd24a','#fff'],a:.7,r:6})},
'chep-sai'(s){                                   // quán phở
  const loi=s.on('in nhầm',.4),nh=s.at('in nhầm'),nga=s.on('một chữ',.5,0),an=s.on('khách vẫn',.5);
  const cm=smooth((s.t-s.at('như quán phở')+.5)/1.1),dat=outCubic(s.t/.9),nay=s.t>.8?abs(sin((s.t-.8)*14))*exp(-(s.t-.8)*6)*16:0;camera(lerp(900,960,cm),lerp(800,540,cm),lerp(1.62,1,cm)+.03*sin(s.p*PI));bg('#ffd27a','#ffb25c');g.fillStyle='#2f9c8f';g.fillRect(0,0,W,700);for(let i=0;i<16;i++)box(i*124,0,8,700,'#278578');box(0,600,W,110,'#ffe9bf');for(let i=0;i<26;i++)box(i*76+4,606,68,98,i%2?'#ffd98a':'#fff5da',4);
  // bảng thực đơn
  const rung=nh?sin(s.t*40)*6*exp(-max(0,s.t-nh)*5)*(s.t>nh):0;const lat=clamp((s.t-(s.at('như quán phở')+.6))/.34),lx=max(.02,abs(cos(lat*PI)));at(925+rung,262,-.02);line(-300,-210,-330,-330,'#6b4320',7);line(300,-210,330,-330,'#6b4320',7);g.save();g.scale(lx,1);box(-430,-206,860,400,'#5b3418',14);if(lat<.5){box(-406,-184,812,356,'#c98a4a',6);for(let i=0;i<5;i++)curve(-400,-130+i*70,0,-110+i*66,400,-134+i*70,'#a96d35',5);path('M-120-30H120Q110 90 0 90Q-110 90-120-30Z','#7a4c22');for(let i=-1;i<2;i++)curve(i*50,-60,i*50+24,-90,i*50,-124,'#7a4c22',10)}else{box(-406,-184,812,356,'#fff6dd',6);text(0,-100,'THỰC ĐƠN',50,{c:'#c63d3d',w:900});
   {const w=measure('PHỞ BÒ T',104,900),W2=measure('PHỞ BÒ TÁI',104,900),x0=-W2/2;text(x0,40,'PHỞ BÒ T',104,{c:'#4a2412',w:900,align:'left'});const f=max(0,s.t-nh);if(loi<=0)text(x0+w,40,'ÁI',104,{c:'#4a2412',w:900,align:'left'});else{if(f<.9){at(x0+w+60,40+f*f*900,f*2.4);text(0,0,'ÁI',104,{c:'#4a2412',w:900,qa:false});done()}at(x0+w,40,0,1,outBack(f/.4));text(0,0,'ỎI',104,{c:SH.d,w:900,align:'left'});done()}}
   for(let i=0;i<5;i++)box(-330+i*140,128,110,8,'#d9c08f',4)}g.restore();done();
  // đèn lồng
  for(let i=0;i<4;i++){at(120+i*190+(i>1?1130:0),0,.05*sin(s.t*1.4+i));line(0,0,0,70+20*(i%2),'#6b4320',5);oval(0,140+20*(i%2),58,68,'#c63d3d');oval(-8,136+20*(i%2),44,62,'#ff6b57');box(-22,70+20*(i%2),44,14,'#ffd24a',4);line(0,208+20*(i%2),0,240+20*(i%2),'#ffd24a',7);done()}
  // cây, tủ kính quán
  box(60,420,330,300,'#8a5a2b',8);box(80,440,290,150,'#fff4d0',4);for(let i=0;i<4;i++){curve(110+i*66,446,104+i*66,500,118+i*66,560,'#e9a46a',18);box(96+i*66,436,40,12,'#6b4320',4)}
  // khách và bàn
  const nn=s.t-s.at('khách vẫn');folk(1,1330,1010,2.25,{dir:-1,pose:'sit',look:nn>.2?[.5,.8]:loi>0?[-.7,-.9]:[.4,.6],mood:loi>0&&nn<.2?1:0,open:nn>.3?.5+.4*sin(s.t*8):0,smile:.9,lh:[-20,-30],rh:nn>.2?[104,-92+6*sin(s.t*8)]:[92,-40],hold(){if(nn>.2){for(let i=0;i<4;i++)curve(-64+i*5,-32,-60+i*5+5*sin(s.t*8+i),20,-52+i*5,74,'#fff6dd',5);line(6,4,-68,-38,'#8a5a2b',6);line(10,-6,-60,-42,'#a96d35',6)}else{line(-4,-6,50,40,'#8a5a2b',6);line(4,-8,56,34,'#a96d35',6)}}});
  folk(0,420,1000,2.15,{pose:'sit',look:nn>.2?[.4,.8]:loi>0?[.8,-.9]:[.5,.5],mood:loi>0&&nn<.2?1:0,open:nn>.4?.4+.4*sin(s.t*7+2):loi*.4,smile:.8,rh:[96,-44],lh:nn>.2?[-90,-60]:[-40,-20]});
  box(-40,890,W+80,300,'#b8692f');box(-40,890,W+80,24,'#e08f45');
  at(lerp(1900,890,dat),850-nay,0,1.5);softShadow(0,74,210,26,.4);path('M-190-30C-180 60-90 84 0 84C90 84 180 60 190-30Z','#fff');path('M60 80C130 70 182 40 190-30H140C130 30 100 64 60 80Z','#d8e0ea');path('M-172 6Q0 60 172 6L166 24Q0 76-166 24Z','#3a7bd0');oval(0,-30,190,46,'#fff');oval(0,-28,172,37,'#e8a24a');for(let i=0;i<9;i++)curve(-130+i*28,-26+8*sin(i),-116+i*28,-48+6*sin(i*2),-98+i*28,-24,'#fff8e6',9);for(let i=0;i<5;i++){at(-80+i*40,-36+6*(i%2),i);oval(0,0,30,13,'#b35a45');oval(-3,-3,22,7,'#d98470');done()}for(let i=0;i<14;i++){at(-130+rand(i)*260,-34+22*rand(i*3)-8,i);box(-9,-4,18,8,i%3?'#58b04a':'#8fd46a',3);done()}
   for(let i=0;i<5;i++){const q=frac(s.t*.3+i/5);g.save();fade(.6*sin(q*PI));curve(-90+i*45,-60-q*170,-70+i*45+24*sin(s.t*2+i),-90-q*170,-90+i*45,-130-q*170,'#fff',15);g.restore()}done();
  at(1160,905,0,1);box(-34,-90,68,96,'#c63d3d',10);box(-24,-120,48,36,'#58b04a',8);done();box(560,860,60,60,'#6b4320',8);for(let i=0;i<5;i++)line(570+i*9,866,560+i*13,790,'#e3b06a',6);done()},
'hong-nut'(s){                                   // buồng lái tế bào
  const a=s.at('cái phanh'),b=s.at('cái ga'),c=s.at('nút tự hủy'),q=s.on('quên mất',.8,.1),h=(s.t>a)*.34+(s.t>b)*.33+(s.t>c)*.33,[jx,jy]=shake(7*(exp(-max(0,s.t-a)*4)*(s.t>a)+exp(-max(0,s.t-b)*4)*(s.t>b)+exp(-max(0,s.t-c)*4)*(s.t>c))),al=h>.9?.5+.5*sin(s.t*8):0;
  camera(960+jx,540+jy,1.03);bg(mix('#0f7f8c','#7a1450',h),mix('#19a7a8','#b5305e',h));
  // kính trước: hàng xóm hiền bên ngoài
  g.beginPath();g.roundRect(150,60,1620,560,200);fill('#0b3d52');clip(()=>g.roundRect(180,88,1560,504,176),()=>{g.fillStyle=vgrad(88,592,mix('#8fe9ef','#ffb08f',q),mix('#46c4dc','#ff6b57',q));g.fillRect(150,60,1700,560);for(let i=0;i<6;i++){const d=q*(i<3?-1:1)*120;tbHien(330+i*255+d+10*sin(s.t+i),350+60*(i%2)+90*q,120,{seed:i+3,k:i%2?'lam':'ngoc',look:[i<3?.7:-.7,.5],mood:q,smile:.7-1.3*q,open:q*.4})}
    // bóng mặt tế bào phản trên kính
    if(q>0){g.save();fade(q*.95);keNoiLoan(960,350,190,{k:1,tua:.5,look:[.3*sin(s.t*2),.1],cuoi:1,open:.2});g.restore()}if(s.t>c+.4){g.save();fade(.2*(.5+.5*sin(s.t*8)));g.fillStyle='#ff4b3e';g.fillRect(150,60,1700,560);g.restore()}});
  for(let i=0;i<3;i++)poly([[400+i*90,88],[460+i*90,88],[300+i*90,592],[240+i*90,592]],'#ffffff18');
  // bảng điều khiển
  g.beginPath();g.moveTo(-100,1200);g.lineTo(-100,700);g.quadraticCurveTo(960,540,2020,700);g.lineTo(2020,1200);g.closePath();fill(mix('#175c74','#5c1548',h));g.beginPath();g.moveTo(-100,1200);g.lineTo(-100,726);g.quadraticCurveTo(960,566,2020,726);g.lineTo(2020,1200);g.closePath();fill(mix('#1f7d92','#7d2258',h));
  for(let i=0;i<13;i++)dot(330+i*105,672-24*sin(i/12*PI)-14,13,(h>.9?sin(s.t*10+i)>0:rand(i+floor(s.t*2))<.6)?mix('#8dffb0','#ff5a4d',h):'#0b3d52');
  // cần phanh
  const nut=(x,l,o)=>{box(x-190,980,380,72,'#0b2f42',12);text(x,1016,l,42,{c:o?'#ffb08f':'#eafcff'})};
  const ka=clamp((s.t-a)/.5);at(420,930);box(-150,-30,300,60,'#0b3d52',30);line(0,0,-20,-90,'#cfe3ee',30);if(ka<=0){line(-20,-90,-50,-220,'#cfe3ee',30);dot(-52,-232,50,'#ff6b57');dot(-64,-246,16,'#ffc3b0')}else{poly([[-42,-86],[-28,-112],[-14,-92],[0,-108],[6,-80]],'#cfe3ee');at(-50-ka*150,-220-sin(ka*PI)*170+ka*330,-ka*3.6);line(0,60,0,-20,'#cfe3ee',30);dot(0,-40,50,'#ff6b57');done();burst(-20,-90,s.t-a,{r:190,c:['#ffd24a','#fff'],n:18})}done();nut(420,'PHANH',ka>0);
  // chân ga: kim đồng hồ vọt
  const kb=outBack(clamp((s.t-b)/.4));at(960,860);dot(0,0,152,'#0b3d52');dot(0,0,134,'#f4fbff');for(let i=0;i<9;i++){const w=PI*.8+i*PI*1.4/8;line(cos(w)*104,sin(w)*104,cos(w)*126,sin(w)*126,i>5?'#ff5a4d':'#0b3d52',9)}const kim=PI*.8+PI*1.4*(.22+.74*kb+.02*sin(s.t*30)*kb);line(0,0,cos(kim)*98,sin(kim)*98,'#e8263c',12);dot(0,0,18,'#0b3d52');if(kb>.5)for(let i=0;i<4;i++)curve(-180-i*22,-60-i*10,-200-i*26,0,-180-i*22,60+i*10,'#ffd24a',8);done();nut(960,'GA',kb>.1);
  const kc=clamp((s.t-c)/.7);at(1500,930);box(-150,-36,300,70,'#0b3d52',30);poly([[-120,-36],[120,-36],[90,-76],[-90,-76]],'#ffd24a');for(let i=0;i<4;i++)poly([[-96+i*54,-38],[-72+i*54,-38],[-62+i*50,-74],[-84+i*50,-74]],'#23203a');if(kc<=0){box(-62,-104,124,32,'#a11d3c',8);oval(0,-106,62,30,'#ff3b4e');oval(-10,-114,34,11,'#ff98a0')}else{const e=elastic(clamp(kc*1.1)),y=-110-112*e;g.beginPath();g.moveTo(0,-76);for(let i=1;i<=12;i++)g.lineTo((i%2?26:-26),-76+(y+76)*i/12);pen('#cfd8e4',9);at(0,y,.28*sin(s.t*9)*exp(-max(0,s.t-c)*.8));box(-62,2,124,32,'#a11d3c',8);oval(0,0,62,30,'#ff3b4e');oval(-10,-8,34,11,'#ff98a0');done()}done();nut(1500,'TỰ HỦY',kc>0);
  if(al>0){g.save();fade(al*.13);g.fillStyle='#ff2b3c';g.fillRect(-100,-100,W+200,H+200);g.restore()}done()},
'noi-loan'(s){
  const t0=s.at('Nó chia mãi'),l=s.on('lấn chỗ',1.4,.2),mm=s.on('mạch máu',1.4,.3,inOut),kh=s.at('Ung thư không phải'),nh=s.on('người nhà',.7,.2),n=clamp((s.t-t0-.15)/2.6)*3,z=lerp(1.25,.94,smooth(s.t/4))+.22*nh;
  bg('#ffc07a','#ff9f7a','#f0708a');camera(960,560,z);
  for(let r=-3;r<=3;r++)for(let q=-4;q<=4;q++){const x=960+q*270+(r&1?135:0),y=560+r*232,d=hypot(x-960,y-560),A=atan2(y-560,x-960);if(d<130)continue;const R=lerp(130,440,clamp(n/3)*.8+l*.2),pushed=max(d,R+130+(d-240)*.42),ep=clamp((R+260-d)/300);tbHien(960+cos(A)*pushed,560+sin(A)*pushed*.92,126,{seed:r*7+q+60,k:(r+q)&1?'vang':'hong',look:[-cos(A),-sin(A)],mood:ep,smile:.6-1.3*ep,open:ep*.35,mat:pushed<980,sx:1-.12*ep*abs(cos(A)),sy:1-.12*ep*abs(sin(A))})}
  // mạch máu bò tới
  if(mm>0)for(const[x0,y0,x1,y1,sd]of[[-400,900,700,650,1],[2300,260,1210,480,2],[1500,1500,1080,800,3]]){const p=bez([x0,y0],[lerp(x0,x1,.35),y0-160],[lerp(x0,x1,.6),y1+170],[x1,y1],40).slice(0,max(3,floor(41*mm)));ong(p,96,44,'#e8344f',{sh:'#9c1a3c',dx:-6,dy:-10});for(let i=0;i<9;i++){const j=floor(frac(i/9+s.t*.16)*p.length),w=p[j];oval(w[0],w[1],17,11,'#ff98a0',i)}const e=p[p.length-1];for(let i=-1;i<2;i++)ong(bez(e,[e[0]+(960-e[0])*.2,e[1]+i*30],[e[0]+(960-e[0])*.3,e[1]+i*46],[e[0]+(960-e[0])*.42*mm,e[1]+i*62],8),32,12,'#e8344f')}
  // chia đôi 1→2→4→8
  const V=[[0,0],[1,0],[0,1],[1,1],[.5,1.8],[.5,-.9],[-.7,.5],[1.8,.4]],g1=floor(n),f=smooth(frac(n)*1.4),cnt=pow(2,min(3,g1)),pos=(i,lv)=>lv<=0?[0,0]:[(V[i][0]-.5)*250*(lv>1||i<2?1:0)*(lv===1?.8:1),(V[i][1]-.45)*230*(lv>1?1:0)];
  if(n>=3){for(let i=0;i<8;i++){const p=pos(i,3);keNoiLoan(960+p[0],560+p[1],140*(1-.2*nh*(i!==0)),{seed:i+2,tua:.55,look:[.5*sin(s.t*1.3+i),.2],cuoi:.6+.4*rand(i),open:.3*rand(i+3),k:1})}}
  else for(let i=0;i<cnt;i++){const p=pos(i,g1),c=[[i,p],[i+cnt,p]];for(const[j,pp]of c){const e=pos(j,g1+1),m=n<=0?0:f,X=lerp(pp[0],e[0],m),Y=lerp(pp[1],e[1],m);if(j>=cnt&&m<=0)continue;keNoiLoan(960+X,560+Y,lerp(168,140,g1/3)*(1+.12*sin(m*PI)),{seed:j+2,tua:.5,look:[.3,.1],open:.4*sin(m*PI),sx:1+.14*sin(m*PI)})}}
  shock(960,560,s.hit('Nó chia mãi')-.1,{r:700,c:'#fff0c0'});
  // "người nhà làm phản": lộ lại màu lam của chính cơ thể trong khối đỏ
  if(nh>0){const k=nh*(.86+.14*sin(s.t*5));g.save();fade(nh);dot(960,560,262,'#7a1450');done();const kp=smooth((s.t-s.at('làm phản')+.1)/.35);if(kp<=0)tbHien(960,560,232*nh,{k:'lam',seed:2,smile:.8});else keNoiLoan(960,560,236*(1+.1*sin(clamp(kp)*PI)),{k:kp,tua:.5,seed:2,look:[0,.2],cuoi:.8})}
  done();vignette(.3,'#7a1450')}
});

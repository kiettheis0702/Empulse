// ===== CHƯƠNG 0: MỞ TÒA (chàm, hồng, vàng) =====
function fBien(x,y,s,rot=0,a='NGƯỜI NGOÀI\nHÀNH TINH',qa=true){at(x,y,rot,s);line(-62,-34,-62,-2,'#ffe9a0',4);line(62,-34,62,-2,'#ffe9a0',4);box(-114,2,232,96,'#7a3c08',10);box(-114,-6,228,94,'#fff1cf',10);box(-106,2,212,78,'#ffe2a0',7);text(0,41,a,28,{c:'#5b1a52',w:900,line:1.08,qa});done()}
// cửa tòa hai cánh, mo = 0..1
function fCuaToa(mo,trong){const y0=150,y1=930,r=330,cx=960;const vom=()=>{g.moveTo(cx-r,y1);g.lineTo(cx-r,y0+r);g.arc(cx,y0+r,r,PI,0);g.lineTo(cx+r,y1);g.closePath()};
  for(const [e,c] of [[86,'#7a2470'],[64,'#c23a86'],[40,'#ffc93d'],[24,'#8a4a14']]){g.beginPath();g.moveTo(cx-r-e,y1);g.lineTo(cx-r-e,y0+r);g.arc(cx,y0+r,r+e,PI,0);g.lineTo(cx+r+e,y1);g.closePath();fill(c)}
  clip(vom,()=>{box(0,0,W,H,'#05021c');trong();for(const d of[-1,1]){g.save();g.translate(cx+d*r,0);g.scale(1-mo*.86,1);const w=-d*r;poly([[0,y0-40],[w,y0-40],[w,y1+mo*40],[0,y1]],d<0?'#d9771f':'#b85c18');for(let i=0;i<3;i++){const x=min(w*.14,w*.86);box(x,y0+190+i*200,abs(w)*.72,160,d<0?'#b85c18':'#94450f',12);box(x+14,y0+204+i*200,abs(w)*.72-28,132,d<0?'#f0953a':'#cf7424',8);spark(w*.5,y0+270+i*200,26,'#ffd98a')}box(w-(d<0?16:-2),y0-40,14,900,'#8a3f0c');ring(w*.88,600,26,'#ffd35c',10);g.restore()}})}
KZ.enter({'bi-cao':{type:'push',dir:'left',len:.6},'mo-noc':{type:'push',dir:'down',len:.7},'cong-to':{type:'push',dir:'up',len:.6}});
KZ.film({
'ghe-trong'(s){const lui=s.on('và nó',1.5,.2,inOut),z=lerp(lerp(2.15,1.5,seg(s.t,0,s.at('Ghế nhân chứng')+.6,inOut)),1.02,lui),cy=lerp(lerp(470,650,seg(s.t,0,s.at('Ghế nhân chứng')+.6,inOut)),548,lui);
  camera(960,cy,z);fToa({cuoi:0,look:[0,.2]});fBuc(960,872,.86);fDen(960,-60,960,300,.42,'#fff0b8',1010);
  const b=s.at('Ghế nhân chứng'),k=seg(s.t,b-.2,b+1,outCubic),treo=s.t>b+1,rung=treo?.16*exp(-(s.t-b-1)*2.2)*sin((s.t-b-1)*9):0;
  fGhe(960,1010,.93,{bien:0,sang:.9+.1*sin(s.t*3)});const bx=lerp(1700,960,k),by=lerp(260,1010-420*.93,k)-90*sin(k*PI);
  if(treo)fBien(960,1010-420*.93,.93,rung);else if(k>0){fBien(bx,by,.93,.12*sin(s.t*8)*(1-k))}
  const v=seg(s.t,b+1.15,b+2.5,inOut);if(k>0){const dx=treo?lerp(960,1370,v):bx,dy=treo?lerp(by-150,640,v)-120*sin(v*PI):by-150;dom(dx,dy,.82,{look:treo&&v>.9?[-.8,.1]:[0,.7],smile:.8,lh:treo?undefined:[-70,130],rh:treo?undefined:[70,130],open:0,glow:.8})}
  motes(26,{c:'#ffe9a8',x0:560,w:800,y0:100,h:900,a:.7,r:6});fDauKhan({len:-40});done();vignette(.35)},
'bi-cao'(s){const m=s.on('bước vào',.8,.5,outBack),to=s.on('to hơn',2.2,.1,inOut),rg=max(0,s.hit('to hơn')),[qx,qy]=rg>0&&rg<2.4?shake(16*min(1,rg)*(1-rg/2.6)):[0,0];
  camera(960+qx,540+qy,lerp(1.06,1,to));bg('#3b2397','#6b2f9f');for(let i=0;i<8;i++){box(i*250-30,0,120,900,i%2?'#4b259c':'#432296');}box(0,0,W,60,'#1c1259');box(0,56,W,10,'#ffc93d');
  for(const x of[150,1770]){box(x-60,70,120,800,'#c23a86');box(x-60,70,42,800,'#f06fae');box(x+22,70,38,800,'#8a2470');box(x-84,60,168,40,'#ffc93d',8);box(x-84,850,168,50,'#d98a1f',8)}
  for(const x of[330,1590]){const f=1-to*.7;glow(x,330,170,'#ffb04a',.8*f);path(`M${x-14} 360h28l-8 90h-12z`,'#d98a1f');flame(x,356,.62*f+.05,{seed:x})}
  path('M0 900H1920V1080H0Z','#2b1a83');path('M640 900H1280L1560 1080H360Z','#f2478f');
  fCuaToa(m,()=>{g.save();g.globalAlpha=1;box(0,0,W,H,vgrad(100,950,'#0a0530','#2a1470'));stars({seed:3});if(to<=0)fIm(960,lerp(1160,1010,m),lerp(.8,1.15,m),{look:[0,.2],shut:1-s.on('to hơn',.3)*.999,cong:0});g.restore()});
  // màn đêm tràn khỏi cửa, vượt qua khung nhà
  if(to>0){for(let i=0;i<9;i++){const a=i/8*PI,q=420+560*to;blob(960+cos(a)*q*.9,930-sin(a)*q*.55,190*to,'#0a0530',{seed:i,amp:.14})}
    fIm(960,1130+60*(1-to),lerp(1.15,1.75,to),{look:[.35*sin(s.t*1.3),.35],shut:s.t>s.at('Tên nó')+.8?undefined:0,lh:[lerp(-250,-420,to),-90],rh:[lerp(250,420,to),-90],lid:.18})}
  for(let i=0;i<14;i++){const h=rg-.4*rand(i);if(h>0){const x=150+i*125,y=60+h*h*620;if(y<1200)rock(x,y,16+26*rand(i+4),{c:'#a04a9c',seed:i,rot:h*4})}}
  done();fDauKhan({len:20*to});tag(960,140,'SỰ IM LẶNG',{p:s.on('Sự Im Lặng',.5),size:84,pad:46})},
'cao-trang'(s){const k=s.on('Cáo trạng',1.5,.25,inOut),lan=s.on('tung tích',.9,.9,outCubic),giau=s.on('giấu nhẹm',.7,.1,inOut),hoi=s.on('Bị cáo có',.75,.25,inOut),soc=s.on('giấu nhẹm',.4,-.5)*s.off('Bị cáo có',.4,.1),im=s.hit('nhận tội')-.55;
  // ba góc máy: cận Đom thả cuộn giấy, theo cuộn giấy sang gấu áo bị cáo, rồi dí sát mặt bị cáo
  let cx=lerp(505,745,k),cy=lerp(470,635,k),cz=lerp(1.95,1.31,k);cx=lerp(cx,985,giau);cy=lerp(cy,600,giau);cz=lerp(cz,1.13,giau);cx=lerp(cx,1200,hoi);cy=lerp(cy,470,hoi);cz=lerp(cz,1.95+.12*seg(im,0,2),hoi);
  camera(cx,cy,cz);fToa({cuoi:soc>.3?-.7:-.1,look:hoi>.5?[0,.1]:[.5,.2],on:soc,nhay:soc});
  fIm(1360,1060,1.32,{look:hoi>.4?[lerp(-.7,-.95,hoi),.1+.25*bump(im,.5,.7,1.2,1.4)]:[-.5,lerp(.1,.75,soc)],lh:[-230,-60],rh:[240,-70],lid:.22,shut:im>1.35&&im<1.6?1:im>0?0:undefined});
  { // hàng xóm bị giấu dưới gấu áo ló ra rồi bị kéo vào
    const g0=s.on('giấu nhẹm',.5,-.35,outBack),g1=s.on('trong vũ trụ',.5,-.25,inCubic);[['bien',-330,66],['nhot',-205,52],['lava',-430,44],['khi',330,60]].forEach(([k,dx,r],i)=>{const u=clamp(g0*1.5-i*.16)-g1;if(u>.01)fHanhTinh(k,1360+dx*(.7+.6*u),1004-36*u+9*sin(s.t*7+i),r*u+1,{mat:1,look:[-.6,-.6],mood:.7,smile:-.4,open:.4*abs(sin(s.t*8+i)),atmo:null})});if(g1>0&&g1<1)for(const d of[-1,1])puff(1360+d*330,1040,g1*.7,{r:110,n:7,c:'#8d7ae0'})}
  // bục nhỏ và cuộn giấy đổ xuống bậc, lăn qua thảm
  path('M150 760H560L600 1080H110Z','#8a2470');path('M150 760H560L564 800H146Z','#ff7fb0');box(120,730,470,40,'#ffc93d',12);
  const day=560+440*min(1,k*1.25),q=k>.78?lerp(0,520,lan)+60*smooth((k-.78)/.22):0;g.beginPath();g.moveTo(300,560);g.lineTo(560,560);g.lineTo(560,day);if(q>0){g.lineTo(560+q,1032);g.lineTo(560+q-50,1078);g.lineTo(330,1078)}g.lineTo(300,day);g.closePath();fill('#fff1cf');box(300,560,34,day-560,'#ead4a0');
  for(let i=0;i<4;i++){const yy=640+i*98;if(yy+40<day){const c=['#19c3c0','#ff8a3d','#7a6cf0','#f2478f'][i];dot(376,yy,29,c);eyes(376,yy-4,7,{gap:2.8,shut:0});line(352,yy+24,400,yy-24,'#e8303f',7);path(`M430 ${yy-16}h96v12h-96zM430 ${yy+8}h${50+i*9}v12h-${50+i*9}z`,'#b89a66')}}
  for(let i=0;i<4;i++)if(q>130+i*120)path(`M${600+i*120} 1046h74l-8 18h-74z`,['#7a6cf0','#19c3c0','#ff8a3d','#f2478f'][i]);
  if(q>0){at(560+q,1046,q*.02);dot(0,0,44,'#ead4a0');ring(0,0,28,'#b89a66',6);ring(0,0,13,'#b89a66',5);done()}else{at(430,day,0);box(-130,-20,260,40,'#ead4a0',20);done()}
  box(276,540,310,34,'#a8571c',17);dot(276,557,24,'#ffc93d');dot(586,557,24,'#ffc93d');
  // Đom đọc, rồi bay tới dí micro vào mặt bị cáo
  const X=lerp(430,985,hoi),Y=lerp(430,560,hoi)-140*sin(hoi*PI),dua=s.on('nhận tội',.35,.25,outBack);dom(X,Y,lerp(1.35,1.05,hoi),{look:hoi>.5?[1,-.35]:[.2,.7],lh:hoi>.3?[-96,40]:[-92,92],rh:hoi>.3?[lerp(92,158,dua),lerp(60,-34,dua)]:[92,92],open:im<0?talk():0,mood:hoi*.6,glow:.75});
  if(hoi>.3){at(X+lerp(92,158,dua)*1.05,Y+lerp(60,-34,dua)*1.05,.75);box(-10,-8,20,78,'#1c1259',9);dot(0,-26,30,'#dfe3f5');dot(-6,-32,18,'#ffffff');box(-28,-14,56,12,'#f2478f',6);done()}
  if(im>.35)for(let i=0;i<3;i++){const h=clamp((im-.35-i*.4)*4);dot(1130+i*62,250,17*outBack(h),'#ffd35c')}
  motes(20,{a:.5,c:'#ffd9f0'});done();vignette(.3)},
'ghi-nhan'(s){const h=s.hit('Tòa ghi nhận'),dap=h<0?1-seg(h,-.35,0,inCubic):h<.12?0:min(1,(h-.12)/.5)*.55,no=h>0?exp(-h*2.6):0,[qx,qy]=shake(22*no);
  camera(960+qx,500+qy,lerp(1.5,1.62,s.p));fToa({cuoi:.6,look:[0,-.1]});
  fCanCan(930,800,1.02,{tilt:.12*no*sin(h*13),toc:no*.5*sin(h*10+1),dau:-24*no,look:s.on('bị cáo')>.5?[.9,.2]:[0,.2],mood:-.3+s.on('bị cáo')*.7,open:s.t<s.d-.9?talk()*.6:0,rh:[lerp(268,330,dap),lerp(-62,-330,dap)],gocBua:lerp(1.35,.1,dap)});
  fBuc(960,1010,1);shock(1262,730,h,{r:260,w:26,dur:.5});puff(1262,740,h,{r:110,n:8,c:'#ffe9b8',dur:.7});done();
  // nhân viên ghi biên bản: trang giấy trắng tinh
  const k=s.on('không nói gì',.5,.1,outBack);if(k>0){at(300,lerp(1400,800,k),-.1);box(-210,-250,430,540,'#0d052455',14);box(-220,-260,430,540,'#fff6e0',14);box(-220,-260,430,70,'#f2478f',14);dot(-170,-225,12,'#ffd35c');for(let i=0;i<5;i++)line(-170,-120+i*78,160,-120+i*78,'#e6d3a8',5);at(lerp(-170,60,frac(s.t*.9)),60+8*sin(s.t*20),.5);box(-9,-170,20,150,'#19c3c0',8);poly([[-9,-22],[11,-22],[1,8]],'#ffd0a1');done();text(-6,-226,'BIÊN BẢN',38,{w:900});done()}vignette(.3)},
'mo-noc'(s){const m=seg(s.t,s.at('Mái vòm')-.05,s.at('Hiện trường')+.5,inOut),z=s.on('toàn bộ',2.2,.2,inOut);
  space({c:['#12073f','#3a1a86','#7a2f9c'],neb:['#8a3bd8','#ff5fa2','#3a6be8'],seed:4});camera(960,lerp(560,430,z),lerp(.94,1.22,z));
  fNganHa(960,430,700,{sq:.62,tilt:-.35,rot:s.t*.09});fHanhTinh('vanh',1500,190+20*sin(s.t),62);fHanhTinh('lava',330,250,46);fHanhTinh('bang',1640,640,38);
  for(let i=0;i<5;i++){const k=frac(s.t*.22+i*.2);g.save();fade(sin(k*PI));at(lerp(-100,1700,k)+i*60,lerp(60,520,k)-i*90+i*i*20,.33);box(-190,-3,190,6,'#ffffff88',3);dot(0,0,8,'#fff');done();g.restore()}
  done();
  // cánh mái vòm: 10 múi rút ra ngoài
  g.save();g.translate(960,430);const zz=lerp(1,1.4,z);g.scale(zz,zz);for(let i=0;i<10;i++){const a=i*TAU/10+.1+m*.45;g.save();g.rotate(a);g.translate(m*930,0);g.beginPath();g.moveTo(-4,0);g.lineTo(1350,-440);g.lineTo(1350,440);g.closePath();fill(i%2?'#5a2aa8':'#472097');for(let j=1;j<7;j++){const x=j*150;line(x,-x*.325,x,x*.325,i%2?'#7a3bc8':'#6430b4',10)}line(0,0,1350,-440,'#ffc93d',13);line(0,0,1350,-440,'#fff0b0',4);for(let j=1;j<6;j++)spark(j*180+60,0,20,'#ffb0d6');g.restore()}
  if(m<.05){dot(0,0,60,'#ffc93d');dot(0,0,44,'#8a2470');spark(0,0,36,'#ffe9a0')}g.restore();
  // viền tường tròn nhìn từ dưới lên, cột chụm
  g.beginPath();g.rect(-200,-200,W+400,H+400);g.ellipse(960,430,lerp(1060,1330,z),lerp(640,860,z),0,0,TAU,true);fill('#2b1a83');g.beginPath();g.ellipse(960,430,lerp(1060,1330,z),lerp(640,860,z),0,0,TAU);pen('#ffc93d',26);g.beginPath();g.ellipse(960,430,lerp(1034,1304,z),lerp(616,836,z),0,0,TAU);pen('#ff7fb0',9);
  if(m>0)rays(960,430,{n:16,r:1300,c:'#ffe3ff',a:.1*m});
  // người ngước nhìn
  g.save();g.translate(0,120*z);fCanCan(500,1130,.72,{look:[.4,-1],mood:.6*m,open:.5*m,bua:0,smile:.6});fBanTinh(1010,1190,.62,{look:[0,-1],mood:.6*m,open:.4*m,lh:[-280,-300],rh:[280,-300]});fCapTap(1450,1130,.72,{mo:.25*m,look:[-.2,-1],chan:0});g.restore();dom(800,760+140*z,.66,{look:[.3,-.9],open:.6*m,mood:.5});motes(34,{c:['#ffffff','#ffd9f0'],dy:.02,a:.7});vignette(.25)}
});

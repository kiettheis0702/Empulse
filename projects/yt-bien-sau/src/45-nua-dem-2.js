// ================= CHƯƠNG 3b: NỬA ĐÊM, CÁC CẢNH CÒN LẠI =================
KZ.enter({'mot-nghin':{type:'fade',c:'#050318',len:.32},'bay-sau':{type:'push',dir:'left',len:.5},'bon-xe-buyt':{type:'cut'},'nha-chuyen-phat':{type:'push',dir:'up',len:.5},'o-re':{type:'zoom',x:1330,y:880,len:.6},'ke-rang':{type:'cut'}});
const denDem=(o={})=>nenDem({mau:['#060a34','#090a36','#0b0830'],...o});
KZ.film({
'mot-nghin'(s){
  const khep=s.on('mặt trời',1.2,.6,inOut),tu=s.on('Nước lạnh',.7,.3,outBack),mo=seg(s.t,s.at('Nước lạnh')+.1,s.at('Nước lạnh')+.8);denDem({v:50});
  // khe sáng cuối cùng khép lại như mí mắt
  const h=lerp(330,2,khep);g.save();fade(1-tu);glow(960,60,1100,'#6fa8ff',.5*(1-khep));g.beginPath();g.moveTo(-60,60);g.quadraticCurveTo(960,60-h*1.2,1980,60);g.quadraticCurveTo(960,60+h*1.5,-60,60);g.closePath();fill(vgrad(-200,420,'#d8f4ff','#6fa8ff','#2a4ac0'));if(khep>.92)curve(-60,60,960,70,1980,60,'#6fa8ff',9);for(let i=0;i<11;i++){const x=200+i*152;curve(x,66+h*.7*sin((i+1)/12*PI),x,96+h*.7*sin((i+1)/12*PI),x+(i-5)*8,122+h*.7*sin((i+1)/12*PI),'#4f7ae0',8)}g.restore();
  const vx=lerp(960,960,tu);if(tu<=0){glow(vx,600,620,XANH,.18+.22*khep);vun(vx,600+20*sin(s.t*2),2.2,{form:'nua',tam:khep>.5?'so':'lo',look:[0,-1],keo:.5});tag(400,560,'1.000 m',{p:s.t*2.4-.2,size:110,b:'#1b0b3a',c:'#ffe27a'})}
  else{glow(960,560,900,'#9fd8ff',.45*mo);tuLanh(960,560,lerp(.2,1.06,tu),mo,()=>{ // kệ trên: rau, kệ giữa: Vụn, kệ dưới: dưa
      for(let i=0;i<3;i++){at(-150+i*130,-168);[()=>{oval(0,-44,46,46,'#5fd07a');oval(-10,-52,28,28,'#a6f08a');curve(0,-90,10,-110,26,-112,'#2a8a4a',8)},()=>{box(-34,-110,68,110,'#ff9a3d',10);box(-34,-84,68,30,'#fff4d8')},()=>{box(-26,-120,52,120,'#ff5f7a',12);box(-14,-146,28,30,'#ffffff',6)}][i]();done()}
      vun(-14,2+3*sin(s.t*22),.82,{form:'nua',tam:'lo',look:[.2,.1]});for(let i=0;i<5;i++){const u=frac(s.t*.6+i/5);g.save();fade((1-u)*.8);dot(40+u*110,10-u*50,10+22*u,'#ffffff');g.restore()}
      at(-20,330);khoi('M-160 0C-170-120 170-120 160 0Z','#2fae5a',()=>{for(let i=0;i<7;i++)line(-150+i*50,-130,-160+i*54,10,'#1a7a3f',14)});done()});
    if(mo>.7)tag(1590,300,'khoảng 4 °C',{p:(mo-.7)*3.3,size:80,b:'#1f6fc8'});for(let i=0;i<16;i++){const u=frac(rand(i)+s.t*.25);g.save();fade(mo*(1-u)*.8);spark(500+rand(i+3)*920+60*u,980+u*70-rand(i+8)*880,20,'#ffffff',s.t+i);g.restore()}}},
'co-nguoi-dap'(s){
  const thap=s.on('thắp một',.35,.1),tl=s.hit('cả bóng đêm'),R=max(0,tl+.25)*1500;denDem({v:12});const kz0=seg(s.t,s.at('thắp một')-.7,s.at('thắp một')+.1,inOut);camera(960,lerp(560,540,kz0),lerp(1.55+.1*s.t,1,kz0));
  const L=[[250,300,0,.95,'#6ff3ff'],[1660,260,1,1.0,'#c69bff'],[1420,850,2,.95,'#ff9df0'],[300,850,3,.9,'#8affb0'],[700,170,4,.6,'#ffe27a'],[1180,180,5,.6,'#6ff3ff'],[1760,620,6,.8,'#8affb0'],[80,560,2,.7,'#ff9df0'],[690,960,5,.7,'#c69bff'],[1130,980,4,.75,'#ffe27a']];
  for(let i=0;i<5;i++){const r=R-i*150;if(r>0&&r<1700)ring(960,560,r,alpha(['#6ff3ff','#c69bff','#8affb0','#ffe27a','#ff9df0'][i],.55*(1-r/1700)),26)}
  L.forEach(([x,y,k,z,c],i)=>{const d=hypot(x-960,y-560),a=smooth((R-d)/220),p=a*(.75+.25*sin(s.t*3+i*2));at(x,y+12*sin(s.t+i),0,z);if(a>0)glow(0,0,330,c,.6*p);const q=.16+.84*a;g.save();fade(q);
    [()=>caDen(0,0,.85,{dir:-1,seed:i,look:[.6,.1],c:'#2f8fd8'}),()=>sua(0,-40,1.15,{c:'#c69bff',smile:.8}),()=>mucNho(0,0,.95,{c:'#ff7fd0',sang:p}),()=>{suaOng(u=>[-230+u*470,50*sin(u*6+s.t)],{n:26,s:.62,c:'#8affb0'})},()=>trungTia(0,0,1.1,{c:0,sang:p}),()=>sua(0,-40,.95,{c:'#6fe0ff'}),()=>tom(0,0,.85,{dir:-1,c:'#3fd08a'})][k]();g.restore();if(a>0&&a<1)burst(0,0,a*.8,{r:260,c:[c,'#ffffff'],n:16});done()});
  const thu=thap>0?0:max(bump(s.t,.55,.65,.7,.95),bump(s.t,1.5,1.6,1.65,1.95)),b=max(thap,thu*.5)*(1+.1*sin(s.t*5));if(thu>0||s.t>.7&&s.t<1.5)puff(960,860,s.t-.72,{r:120,c:'#8f9ce0'});puff(960,860,s.t-1.7,{r:120,c:'#8f9ce0'});glow(960,700,760*b,'#ffe27a',.55);if(thap>0)rays(960,690,{c:'#ffe27a',a:.13*thap,n:14,r:760});domBien(960,560,2.15,{glow:lerp(.08+.6*thu,1.15,thap),shut:thu>0?1:undefined,look:tl>0?[sin(s.t*2.4),-.2]:[0,.7],open:tl>0?.7:.05,smile:1,rh:[lerp(86,60,thap),lerp(50,84,thap)]});
  // những cặp mắt lạ chớp trong bóng đêm, lúc Đom chưa bật được đèn
  if(tl<0)for(let i=0;i<8;i++){const q=bump(s.t,.15+i*.34,.3+i*.34,1.35+i*.34,1.55+i*.34),x=[560,1380,480,1450,640,1300,430,1490][i]+18*sin(s.t*1.3+i),y=[390,360,700,650,250,820,520,480][i];if(q>.02){g.save();g.translate(x,y);g.scale(1,q);eyes(0,0,24,{gap:2.6,look:[(960-x)/420,(560-y)/420],shut:0,c:['#b8ffe0','#ffe9a0','#ffc8f0'][i%3],iris:'#1a0f40'});g.restore()}}done()},
'bay-sau'(s){
  const cua=s.on('và nhận ra',.6,.3,inOut),ba=s.hit('thì ba con'),bi=s.on('ba con biết',.4,0);denDem({v:20,anh:'#2a7ad8'});
  if(cua<1){ // máy quay thả dây giữa biển đêm
    g.save();fade(1-cua);const X=700,Y=500+16*sin(s.t*1.4);line(X,-40,X,Y-170,'#c9d6f2',12);poly([[X+190,Y-60],[2300,Y-560],[2300,Y+560],[X+190,Y+60]],hgrad(X,1900,'#fff6c8cc','#fff6c800'));for(let i=0;i<6;i++){const x=2200-frac(i/6+s.t*.16)*1500,y=300+rand(i)*520;con([1,5,4,0,3,2][i],x,y,.62,0,-1,smooth((2050-x)/200)*smooth((x-880)/90))}
    at(X,Y);box(-230,-150,400,300,'#0d1a4a',40);box(-240,-160,400,300,'#ffc93d',40);box(-240,-160,400,70,'#fff0a0',40);box(-200,-60,170,150,'#1b1b52',18);clip(()=>g.roundRect(-190,-50,150,130,12),()=>{box(-200,-60,170,150,'#0f5f9c');fish(-115+20*sin(s.t*3),15,.55,{c:'#8affb0',f:'#ffffff'})});dot(170,0,104,'#26346e');dot(170,0,78,'#0a1038');dot(170,0,52,'#2f6fd8');dot(150,-22,17,'#ffffff');if(sin(s.t*6)>0)dot(-190,-116,17,'#ff2f4e');text(-96,-114,'REC',46,{c:'#7a1f1f'});for(const d of[-1,1])box(-120+d*90-20,140,40,70,'#b9861f',10);done();g.restore();
    if(cua<=.02)tag(520,900,'17 năm quay',{p:s.on('mười bảy năm',.5),size:84,b:'#1b0b3a',c:'#ffe27a'})}
  if(cua>0){const N=[[330,'#6ff3ff'],[750,'#c69bff'],[1170,'#ffe27a'],[1590,'#ff6a7a']];N.forEach(([x,c],i)=>{const k=outBack(clamp(cua*1.5-i*.16)),on=i<3?clamp((ba+.1-i*.28)/.3):0,ran=i===3?clamp((ba-.7)/.5):0;if(k<=0)return;const Y=lerp(1300,540+(i%2?50:-50),k)+8*sin(s.t*1.6+i);if(on>0)glow(x,Y,400,c,.75*on);dot(x+10,Y+14,222,'#02031c99');dot(x,Y,218,on>.5?c:i===3&&ran>.5?'#ff6a7a':'#6f7fb8');dot(x,Y,200,mix('#0a1038',c,.28*on));
      clip(()=>g.arc(x,Y,200,0,TAU),()=>{for(let j=0;j<8;j++)dot(x-180+rand(j+i*9)*360,Y-180+frac(rand(j+i)+s.t*.04)*360,4,'#ffffff77');g.save();fade(.35+.65*max(on,i===3?.8:0));if(on>0)glow(x,Y,190,c,.7*on);if(i===0)sua(x,Y-40,1.05,{c:'#6fe0ff',smile:on?.9:0,sang:on});if(i===1)mucNho(x+20,Y,.8,{c:'#c06bff',sang:on});if(i===2)canCau(x+34,Y+30,.36,{den:on,ham:.3+.3*on});g.restore();
        if(i===3){const w=ran*7*sin(s.t*40);at(x+w,Y,0,1+.10*ran);khoi('M-130 0C-120-110 60-130 120-20C130 80-60 120-130 0Z',mix('#8f9cc8','#ff4f5e',ran),()=>oval(0,70,140,50,mix('#5c6896','#c02040',ran)));path('M112-10L176-66L172 60Z',mix('#7a88b8','#e0405a',ran));eyes(-40,-22,26,{gap:2.6,shut:ran>.3?1:undefined,mood:-ran,look:[-.4,0]});mouth(-44,28,36,{smile:-.6*ran,open:0});done();if(ran>.2)for(let j=0;j<3;j++){const u=frac(s.t*1.4+j/3);dot(x+100+u*60,Y-90-u*50+j*20,9*(1-u),'#bfe6ff')}}});ring(x,Y,200,'#ffffff55',5)});
    const e=clamp((ba-.75)/.35);if(e>0)tag(960,960,'3 trên 4 con',{p:e,size:84,b:'#1b0b3a',c:'#ffe27a'})}},
'bon-xe-buyt'(s){
  const nam=s.on('ước chừng',1.2,.3,inOut),bus=s.at('bốn chiếc xe'),mot=s.on('tính là một con',.5,.3),dx=0;denDem({v:14,anh:'#1f8fd8'});box(-200,900,W+400,400,'#0c0f3c');box(-200,900,W+400,12,'#3a4aa8');for(let i=0;i<9;i++)box(-60+i*240-frac(s.t*.0)*240,985,130,12,'#ffe27a99',6);
  camera(lerp(620,960,nam),lerp(470,540,nam),lerp(1.65,1,nam));
  const L=lerp(700,1740,nam);suaOng(u=>[90+u*L,300+60*sin(u*7-s.t*1.1)+26*sin(u*13+s.t)],{n:86,s:.98,sang:[1,1,1]});
  for(let i=0;i<4;i++){const k=outBack(clamp((s.t-bus+.5-i*.17)/.4));if(k>0){const w=i===3?.92:1;xeBuyt(312+i*436-(i===3?6:0),lerp(1300,922,k),1.02,i)}}
  if(nam>.6)ruler(90,530,1740,mot>0?'':'khoảng 47 m',{p:(nam-.6)*2.5,size:92,up:false,c:'#ffe27a'});
  // thẻ căn cước: một con
  if(mot>0){at(960,560,-.05+.03*sin(s.t*3),outBack(mot)*1.05);box(-310,-170,640,360,'#02031c99',26);box(-320,-180,640,360,'#e8fbff',26);box(-320,-180,640,78,'#d3476a',26);if(mot>.6)text(0,-140,'giấy khai sinh',50,{c:'#ffffff'});box(-290,-80,190,230,'#0a1a5a',14);clip(()=>g.roundRect(-290,-80,190,230,14),()=>{suaOng(u=>[-270+u*330,30-90*u+30*sin(u*7+s.t*2)],{n:24,s:.5})});if(mot>.6)text(100,-10,'số con: 1',84,{c:'#123a6a'});for(let i=0;i<2;i++)line(-60,70+i*40,260-i*90,70+i*40,'#9fb8d8',10);done()}
  done()},
'nha-nhot'(s){
  const rt=s.at('rơi trúng'),d=s.t-rt,that=s.on('Nhà thật',.4,.1),nh=s.on('của một con vật',.8,.2,inOut);denDem({v:40});const[a,b]=shake(d>0?26*exp(-d*5):0,s.t);
  camera(lerp(960,960,nh)+a,540+b,1);
  if(nh<1){g.save();g.translate(-nh*1700,0);fade(1-nh*.6);const ny=d<0?lerp(-420,560,inCubic(clamp(s.t/rt))):600+30*exp(-d*3)*sin(d*14);glow(960,ny,620,'#7fd8ff',.3);vun(960,d<0?690+10*sin(s.t*3):720,1.8*(1),{form:'nua',tam:d<-.5?'binh':d<.7?'so':'chan',look:d<0?[0,-1]:[.4,-.8],bep:d>0?.6*exp(-d*4)*cos(d*16):0});nhaNhay(960,ny-40,1.55,{ban:.35,xep:d>0?.35*exp(-d*4):0});if(d>0){burst(960,560,d,{r:620,n:34,c:['#bfeaff','#ffffff','#ffd9ae']});shock(960,600,d,{r:900,c:'#bfeaff'})}
    if(that>0){at(1330,330,.12,outBack(that));box(-140,-60,280,120,'#ffd23a',14);box(-128,-48,256,96,'#fff0a0',10);if(that>.6)text(0,2,'số nhà 1',54,{c:'#7a1f50'});done()}g.restore()}
  if(nh>0){g.save();g.translate((1-nh)*1700,0);glow(960,500,800,'#6fdcff',.32);
    // ngón út so với chủ nhà
    at(700,1130,-.08,1.35);khoi('M-96 60C-104-160-104-330-84-470C-66-560 66-560 84-470C104-330 104-160 96 60Z','#ffc79a',()=>{oval(80,-200,60,420,'#f0a070');for(const Y of[-190,-170])curve(-90,Y,0,Y+26,90,Y,'#e08a5a',7)});khoi('M-52-420C-56-530 56-530 52-420C40-380-40-380-52-420Z','#ffe6d8',()=>oval(-14,-480,16,40,'#ffffff'));done();
    auTrung(1470,470+18*sin(s.t*2.4),1.42,{dir:1,look:[-.6,.4],smile:.9,open:.2});if(nh>.8)tag(1370,800,'cỡ ngón tay út',{p:(nh-.8)*5,size:80,b:'#1f6fc8'});g.restore()}
  done()},
'nha-chuyen-phat'(s){
  const ban=seg(s.t,0,s.at('lưới lọc tắc')+.3),di=s.on('chủ nhà bỏ đi',1.3,.1,inOut),xe=s.on('xẹp xuống',.8,.2,inOut),lao=s.hit('lao thẳng'),L=smooth((lao+.2)/.5);denDem({v:lerp(20,60,L)});
  if(L>0){speedLines({ang:-PI/2,a:.55*L,n:44,sp:4,c:'#bfeaff',len:420});for(let i=0;i<9;i++){const y=1200-frac(i/9+max(0,lao)*1.5)*1400;g.save();fade(L);line(1730,y,1730+(i%3?60:130),y,'#ffe27a',9);g.restore()}}
  // ngày và đêm trôi qua
  const [a,b]=shake(8*L,s.t),y=lerp(500,440,xe)+lerp(0,130,L)+16*sin(s.t*2);camera(960+a,540+b,lerp(1,1.12,L));
  if(di<1){const q=s.t/s.at('chủ nhà bỏ đi');g.save();fade(1-di);for(const k of[0,1]){const an=q*TAU*.5+k*PI+PI*1.1;const mx=960+cos(an)*860,my=560+sin(an)*560;if(sin(an)<0)k?moon(mx,my,52):sun(mx,my,52)}g.restore()}
  glow(960,y,760,'#7fd8ff',.35);vun(lerp(1180,960,xe),y+lerp(330,-230*0+330,xe),lerp(1.1,1.35,L),{form:'nua',tam:L>.3?'so':ban>.9?'luom':'binh',look:[lerp(-.6,0,xe),L>.3?1:-1],keo:2*L});
  nhaNhay(960,y,lerp(1.18,1.3,xe),{ban,xep:xe,r:.05*sin(s.t*(L>.3?16:2))});if(xe>.4)for(let i=0;i<5;i++)curve(960-240+i*120,y+110,960-120+i*60+20*sin(s.t*14+i),y+190,960+(i-2)*16,y+270,'#e6f8ffcc',8);
  if(di<1){const X=lerp(960,2300,inCubic(di)),Y=y-30-260*di;auTrung(X,Y,.95,{look:[di>.05?.9:-.3,.2],mood:di<=0&&ban>.8?1:0,smile:ban>.8&&di<=0?-.5:.7,tui:di>0?1:0,r:-.12*di})}
  // vết thử: tay phủi rác
  if(ban>.85&&di<.3)tag(420,250,'tắc rồi!',{p:(ban-.85)*7*(1-di*3),size:84,b:'#c8641f'});done()},
'den-cau'(s){
  const co=s.on('Có một',.4,.2),vay=s.on('vẫy vẫy',.4,.2);denDem({v:20,anh:'#0f4a6a'});dim(.35,'#02031a');const q=s.t*(vay>0?3.4:2),lx=930+90*sin(q)*(.5+vay*.7),ly=430+34*cos(q*2),p=.75+.25*sin(s.t*2.2);
  glow(lx,ly,1050,'#b8ff6a',.40*p);glow(lx,ly,430,'#eaff9a',.55);
  // bóng con cá: chỉ thấy viền và răng nhấp nháy
  g.save();fade(.10+.09*p);canCau(1330,770,1.5,{ham:.35,den:0,lx:(lx-1330)/1.5-18*sin(s.T*1.7),ly:(ly-770)/1.5-16*cos(s.T*2.1)});g.restore();for(let i=0;i<8;i++){const h=80+50*rand(i+11);g.save();fade(.32*p*smooth((s.p-.15)*3));path(`M${880+i*70} ${730+i*13}q6 ${h*.6} 24 ${h}q22-${h*.6} 24-${h-4}z`,'#d8ffb0');g.restore()}
  // cần câu từ trên thò xuống
  g.beginPath();g.moveTo(1195,377);g.bezierCurveTo(1165,140,880,125,lx,ly-40);pen('#5a2a78',20);g.beginPath();g.moveTo(1191,375);g.bezierCurveTo(1160,136,878,121,lx-4,ly-42);pen('#b86ad0',6);for(let i=0;i<5;i++)curve(lx,ly,lx-46+i*23,ly+70,lx-66+i*33+14*sin(s.t*4+i),ly+118,'#c8f06a',7);dot(lx,ly,60,'#4f7a1c');dot(lx,ly,52,'#eaff7a');dot(lx-14,ly-16,16,'#ffffff');eyes(lx,ly+4,11,{gap:2.6,iris:'#3a5a10'});mouth(lx,ly+22,18,{smile:1,c:'#3a5a10'});
  // hai kẻ mê đèn
  const f=smooth(s.t/2.6);fish(lerp(60,560,f),lerp(560,520,f)+10*sin(s.t*4),1.9,{c:'#ff9a5a',f:'#ffe27a'});if(f>.6)for(let i=0;i<2;i++)text(520+i*70,360-i*50+8*sin(s.t*4+i),'♥',50+i*14,{c:'#ff7fb0',qa:false});vun(300,850+12*sin(s.t*2),1.15,{form:'nua',tam:vay>.4?'lo':'khoai',look:[.8,-.7]});
  tag(340,190,'2.000 m',{p:s.t*2.4-.2,size:110,b:'#1b0b3a',c:'#ffe27a'})},
'o-re'(s){
  const can=s.hit('nó cắn vào'),d=can>0,mach=s.on('chung cả mạch máu',1.1,.2),re=s.on('Ở rể',.5,.2),nh=1+.05*max(0,sin(s.t*5.2))*mach;bg('#1a0a44','#2a0f5a','#120832');glow(960,200,1200,'#a83ac0',.35);
  // bụng cá cái: một ngọn đồi tím lớn phía trên
  at(960,40,0,nh,nh);khoi('M-1300-400H1300V120C1000 420 500 520 0 500C-500 520-1000 400-1300 100Z','#7b2fa0',()=>{oval(0,420,1300,170,'#3d1466');oval(-300,60,900,120,'#a84ac0');for(let i=0;i<30;i++){const x=-1000+rand(i)*2000,y=-20+rand(i+9)*420;dot(x,y,14+18*rand(i+3),i%2?'#d15bc0':'#210a40');dot(x-5,y-6,7,'#ffc2f0')}});path('M-1300 120C-1000 420-500 520 0 500C500 520 1000 400 1300 100','#ffb6ec99',12);
    if(mach>0){for(let i=0;i<7;i++){const a=-PI/2+(i-3)*.42,L=(260+90*rand(i))*mach,x0=60,y0=470;g.beginPath();g.moveTo(x0,y0);g.bezierCurveTo(x0+cos(a)*L*.3,y0+sin(a)*L*.5,x0+cos(a+.4)*L*.8,y0+sin(a+.4)*L*.7,x0+cos(a)*L,y0+sin(a)*L);pen('#ff3f62',18);pen('#ff9fb0',6);for(let j=0;j<3;j++){const u=frac(s.t*.8+j/3+i*.2);if(u<mach){dot(x0+cos(a)*L*u+16*sin(u*6),y0+sin(a)*L*u,13,'#ffe0e6')}}}glow(60,470,300,'#ff4f7a',.6*mach)}done();
  // con đực
  const k=clamp((s.t+.2)/(s.at('nó cắn vào')+.2)),X=d?985:lerp(420,985,inOut(k)),Y=d?770+4*sin(s.t*3):lerp(820,790,inOut(k))+20*sin(s.t*4)*(1-k),r=lerp(0,-1.32,smooth((k-.6)/.4)),z=lerp(1.5,2.1,k);
  at(X,Y,r,(d?1+.35*exp(-can*6)*cos(can*20):1)*z*-1,z);caDuc(0,0);if(!d||re>0){}done();
  if(d){burst(1010,560,can,{r:420,n:24,c:['#ffb0d0','#ffffff','#ff5f7a']});if(can<.9)text(1330,690,'phập!',96,{c:'#ffe27a',outline:16})}
  if(!d)tag(560,610,'con đực',{p:s.t*2.4-.2,size:72,b:'#1b0b3a'});
  // khung ảnh cưới
  if(re>0){at(410,790,-.07,outBack(re)*1.1);box(-220,-160,450,330,'#05031c88',14);box(-230,-170,450,330,'#ffd23a',14);box(-206,-146,402,282,'#ffd9e8',8);clip(()=>g.rect(-206,-146,402,282),()=>{canCau(40,20,.42,{ham:.12,look:[-.3,.4]});at(-110,96,0,.46);caDuc(0,0);path('M-60-86H-6V-70H-60ZM-50-124H-16V-86H-50Z','#1b0b3a');done()});if(re>.6)text(-5,200,'ở rể trọn đời',62,{c:'#ffe27a',outline:12});done()}
  vun(1590,900+10*sin(s.t*2),1.15,{form:'nua',tam:re>.3?'chan':d?'so':'binh',look:[-.8,-.5]});tienCanh('#14062e',{l:[[6,1890,1050,1.4,.3]]})},
'ke-rang'(s){
  const h=s.t-max(.75,s.at('Hàm sập')),kh=clamp((h+.12)/.16),ngoai=s.t>s.at('rơi tiếp')-.45,roi=s.on('rơi tiếp',.9,.5,inCubic),ch=seg(s.t,max(.75,s.at('Hàm sập'))-.4,max(.75,s.at('Hàm sập'))+.7),[a,b]=shake(h>0?40*exp(-h*5):0,s.t);const lot=s.on('Còn Vụn',1.3,.2,inOut);
  if(ngoai){const q=s.t-(s.at('rơi tiếp')-.45);denDem({v:260});glow(700,250,900,'#b8ff6a',.35);canCau(1130,300-q*120,1.75,{ham:.05,look:[-.8,1],den:1});speedLines({ang:-PI/2,a:.35,n:26,sp:2.6,c:'#bfeaff'});glow(600,800,420,XANH,.4);vun(600,lerp(640,840,outCubic(q/.8)),1.7,{form:'nua',tam:q>.35?'haha':'choang',look:[.3,-.6],keo:1.3,r:.2*sin(s.t*5)});return}
  bg('#0a1044','#0b2a5a','#0a1a4a');glow(960,470,820,'#b8ff6a',.55);dot(960,430,46,'#eaff7a');dot(945,415,14,'#fff');for(let i=0;i<20;i++)dot(rand(i)*W,frac(rand(i+3)-s.t*.05)*H,4,'#d8ffb0aa');
  camera(960+a,540+b,1);
  // cá con phóng ra ngoài
  if(ch<1){const z=lerp(1.9,.35,ch);fish(lerp(1230,1420,ch),lerp(560,330,ch)+8*sin(s.t*9),z,{c:'#ff9a5a',f:'#ffe27a',dir:1})}
  // Vụn trôi qua khe răng, ra phía ngoài
  const vz=lerp(1.7,.95,lot),vx=lerp(700,866,lot)+(h>.2?24*sin(s.t*9)*(1-lot):0),vy=lerp(690,560,lot)+roi*720;if(lot>=.55)vun(vx,vy,vz,{form:'nua',tam:roi>.05?'haha':'so',look:[.2,roi>0?1:-.3],keo:roi*1.5});
  // hàm trên, hàm dưới nhìn từ trong họng
  const mo=h<0?1-kh:.0,ty=lerp(0,-360,mo),by=lerp(0,360,mo);
  const rang=(x,y,w,l,d)=>{g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x-w*.2,y+d*l*.6,x+w*.06,y+d*l);g.quadraticCurveTo(x+w*.36,y+d*l*.5,x+w/2,y);g.closePath();fill('#f4ffe0');g.beginPath();g.moveTo(x+w*.1,y);g.quadraticCurveTo(x+w*.2,y+d*l*.6,x+w*.06,y+d*l);g.quadraticCurveTo(x+w*.36,y+d*l*.5,x+w/2,y);g.closePath();fill('#b8d8a0')};
  for(let i=0;i<9;i++)rang(150+i*204,250+ty+36*cos((i-4)*.5),124,420+90*rand(i+2),1);at(0,ty);khoi('M-200-500H2120V200C1700 330 1300 270 960 280C600 270 260 330-200 200Z','#7a1f4a',()=>{for(let i=0;i<6;i++)curve(-100,40+i*44,960,110+i*44,2020,40+i*44,'#a83a68',14)});path('M-200 200C260 330 600 270 960 280C1300 270 1700 330 2120 200','#ff7fa0',22);done();
  for(let i=0;i<8;i++)rang(252+i*204,850+by-30*cos((i-3.5)*.5),118,390+80*rand(i+7),-1);at(0,by+(h>0?22*sin(s.t*5)*clamp(h):0));khoi('M-200 1700H2120V900C1700 780 1300 830 960 820C600 830 260 780-200 900Z','#7a1f4a',()=>{oval(960,1080,620,200,'#e0557f');oval(900,1010,420,90,'#ff8fae');line(960,900,960,1200,'#b83a62',10)});path('M-200 900C260 780 600 830 960 820C1300 830 1700 780 2120 900','#ff7fa0',22);done();
  if(lot<.55)vun(vx,vy,vz,{form:'nua',tam:'so',look:[.4,-.4],r:.05*sin(s.t*40)*(1-lot)});
  if(h>0)shock(960,540,h,{r:1100,c:'#ffffff'});done()},
});

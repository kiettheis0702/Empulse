// ===== 1. QUẦY (cảnh 1–5) và cửa vào ô địa chỉ
KZ.enter({'chin-muoi':{type:'zoom',x:1290,y:520,len:.6},'luc-nao':{type:'cut'},'cui-mot':{type:'wipe',dir:'left',len:.5},'o-dia-chi':{type:'cut'},'toa-nha':{type:'zoom',x:960,y:560,len:.7}});
function banCu(o={}){at(0,120,0,1.32);banTruoc(0,0,1,{cu:1,smile:.8,...o});done()}
// dáng trống khi người trong ảnh biến mất
function dangTrong(k){g.save();fade(k);g.setLineDash([16,14]);at(0,120,0,1.32);g.lineDashOffset=-T*20;path('M-190 330C-200 140-160 60-70 44H70C160 60 200 140 190 330Z','#ffffffcc');path('M-190 330C-200 140-160 60-70 44H70C160 60 200 140 190 330',XQ3,6);oval(0,-80,112,110,'#ffffffcc');g.beginPath();g.ellipse(0,-80,112,110,0,0,TAU);pen(XQ3,6);done();g.restore()}
// khung đối mặt ở quầy: ai trực cũng đứng đúng tư thế này. Người xem đủ thời gian nhìn mặt
function quayGan(n,s,o={}){const {t=s.t,dom:dm=0,look=[0,.1],smile=.2,mood=0,open=0,k=1.0,x=960,r=0,truoc,shut,lean=0,dau=0,dl}=o;camera(x,560,k*(1.02+.03*clamp(t/2)),r);phongNen(-120);denTran(2,96);quay(960,960,1.42,()=>nhanVien(n,0,-26,1.2,{look,smile,mood,open,shut,lean,dau,lh:[-190,-6],rh:[190,-6]}),{van:n%6});cayPhong(170,1180,1.3);
  if(dm)dom(1700,430,1.05,{look:dl||(t<.45?[.1,.1]:[-1,.1]),mood:1,smile:-.25,open:t>.4&&t<1.2?.7:.1,lh:t>.35?[-54,-44]:undefined,dir:1});if(truoc)truoc();done();vignette(.22,'#0a1d38')}
KZ.film({
'anh-cu'(s){const nh=s.hit('then at you'),mat=s.hit('is gone'),lui=seg(nh,-.3,.75,inOut),biet=mat>-.05?clamp((mat+.05)/.4):0;
  camera(960+lerp(-10,0,lui),lerp(455,540,lui),lerp(1.42,1,lui)+.03*s.p,lerp(-.05,0,lui));phongNen(80);denTran(3,120);
  // nhân viên to, cúi trên tấm ảnh
  const li=nh<0?[.25*sin(s.t*2.4),.95]:[0,.05];nhanVien(0,960,760,1.62,{look:li,mood:nh>0?.9:.2,smile:mat>0?-.35:-.05,keoTay:false,open:mat>-.5&&mat<.3?talk(s.t):nh>0?talk(s.t)*.6:0,dy:nh>0?-6:14,dau:nh>0?.05:-.02});
  const ly=lerp(700,800,lui),r=-.05+.02*sin(s.t*1.6)+(mat>0?.03*sin(mat*20)*exp(-mat*4):0);
  at(960,ly,r);for(const d of[-1,1]){limb(d*640,520,d*268,70,220,300,d<0?-1:1,d<0?KEM:KEM2,120);box(d*300-52,24,104,96,XQ,20)}done();
  anhThe(960,ly,1.12,r,()=>{for(let i=0;i<7;i++)box(-240+i*80,-310,40,560,'#ffffff22');dangTrong(biet);if(biet<1){at(0,40*biet,0,1-.0*biet);clip(()=>g.rect(-240,-310+biet*0,480,560*(1-biet)),()=>banCu({look:nh<0?[.35*sin(s.t*2.2),.1]:[0,-.95],open:nh>.1?.5:0,mood:nh>0?1:0,smile:nh>0?-.1:.85}));done()}
    if(mat>0)for(let i=0;i<46;i++){const k=clamp(mat*1.1-rand(i)*.35),x=(rand(i*3)-.5)*400,y=250-560*rand(i*7);if(k>0&&k<1)dot(x+60*sin(i+k*5),y-k*260,15*(1-k),[ '#38b48f',DA,TOC,'#8fe0bd'][i%4])}});
  // ngón cái kẹp trước ảnh
  at(960,ly,r);for(const d of[-1,1]){at(d*296,70,d<0?-.15:PI+.15);path('M-50-46C0-60 60-50 92-22C108 0 96 26 68 28C30 32-10 40-50 46Z',NV[0].da);path('M-50 20C0 14 50 14 92 8C96 22 84 28 68 28C30 32-10 40-50 46Z',dark(NV[0].da,.18));oval(74,-6,17,13,'#ffd9bf',d<0?.1:-.1);done()}done();
  if(mat>0)burst(960,ly-40,mat,{n:20,r:460,size:16,dur:.8,c:['#8fe0bd',KEM,HG3]});vignette(.3,'#0a1d38');done()},
'ban-that'(s){const le=s.hit('leans closer'),pr=s.hit('Prove that'),ph=pr<-.12;
  if(ph){const k=seg(le,-.5,1.1,inOut);const mo=seg(s.t,.9,2.6,inOut);camera(lerp(lerp(640,900,mo),1270,k),lerp(lerp(700,560,mo),470,k),lerp(lerp(1.62,1.02,mo),1.75,k));phongNen(-60+60*s.p);denTran(4,140);cayPhong(1770,1010,1.1);
    quay(1290,770,.92,()=>{if(le<-.1)nhanVien(0,0,-30,1.05,{look:[-.75,.35],lh:[-190,-6],rh:[150,-6],smile:.1,mood:.2})},{van:2});
    if(le>=-.1)clip(()=>g.rect(0,-400,W*2,1164),()=>nhanVien(0,1290-130*outBack(clamp((le+.1)/.7)),750+0,1.0+.42*outBack(clamp((le+.1)/.7)),{look:[-.7,.35],lh:[-190,-6],rh:[150,-6],lean:-.1*outBack(clamp((le+.1)/.7)),mood:-.7,smile:-.25}));
    box(720,962,1140,130,XQ2);softShadow(640,1010,170,26,.3);
    for(let i=0;i<4;i++)khach(i+1,360-i*170,1010+(i%2)*14,.98,{look:[.8,-.1]});banDung(690,1010,1.12,{look:[.85,-.25],rh:[90,-250+8*sin(s.t*3)],lh:[-60,-150],smile:.5,open:s.t<2?talk(s.t)*.6:0,mood:le>0?1:0});
    // vé xếp hàng trong tay
    for(let i=0;i<3;i++){line(-60+i*330,1120,-60+i*330,890,VG,14);dot(-60+i*330,884,20,VG);if(i<2)curve(-60+i*330,908,105+i*330,1000,270+i*330,908,HG,14)}done();vignette(.25,'#0a1d38')}
  else{const p=pr+.12,q=NV[0].da,z=lerp(1.1,1,outCubic(p/.4))+.035*p;camera(960,540,z);bg(q);g.save();fade(.5);path('M-200 0C400 200 500 900 300 1300H-300Z',dark(q,.2));g.restore();for(const d of[-1,1]){curve(960+d*160,70-20*sin(p*3),960+d*480,-10,960+d*830,130,NV[0].toc,58);oval(960+d*760,960,190,90,'#ff5a5a55')}
    path('M900 520C880 720 760 880 830 980C900 1060 1040 1050 1070 960C1080 860 1010 760 1012 520Z',dark(q,.2));
    line(860,440,1060,440,HG,56);for(const d of[-1,1]){const x=960+d*430,y=520,R=345;line(960+d*760,440,960+d*1100,400,HG2,50);dot(x,y,R+34,HG2);dot(x,y,R+16,HG);clip(()=>g.arc(x,y,R-14,0,TAU),()=>{bg('#bfe9e6','#e9fbf4');
        // bóng bạn trong mắt kính
        for(let i=0;i<4;i++)box(x-360+i*190,120,90,560,'#ffffff55');at(x-d*16,y+30,d*.03,1);banTruoc(0,60,1.02,{look:[-.1+.3*sin(p*3),-.3],mood:1,open:p>.3&&p<1.4?.35:.05,smile:-.1});done();for(let i=0;i<2;i++)khach(i+3,x-230+i*460,y+350,.8,{look:[0,-.3]});
        path(`M${x-330} ${y+60}L${x+30} ${y-360}H${x+160}L${x-240} ${y+230}Z`,'#ffffff55');
        });ring(x,y,R+8,HG3,16,-2.6,-1.5)}
    if(p<.6)shock(960,520,p,{r:1100,c:'#ffffff',dur:.5,w:40});done();vignette(.3,'#3a1030')}},
'chin-muoi'(s){const nt=s.hit('nine in ten'),mu=s.hit('ten years old'),k=1.95,lay=layer('bancu',480,560,()=>{g.fillStyle=vgrad(0,560,'#8fd9dc','#c9efe2');g.fillRect(0,0,480,560);for(let i=0;i<7;i++)box(i*80,0,40,560,'#ffffff33');g.translate(240,310);banCu({look:[0,0],shut:0})});
  const gan=s.on('Count the cells',1.2,.3,inOut);camera(960-lerp(0,30,gan),540+lerp(0,-50,gan),lerp(.98,1.28,gan)+.02*s.p,lerp(-.035,.02,gan));bg('#1a5b84','#2f8fae');for(let i=0;i<9;i++)box(-300+i*300,-300,130,1700,'#ffffff0a');vanGiay(1920,1100,'#ffffff14',16,2);
  // ảnh cũ trên bàn, mép ố
  at(960,560,0);box(-526+20,-700+30,1052,1500,'#0a163066',24);box(-526,-700,1052,1500,'#fffaf0',24);for(let i=0;i<8;i++)dot([-500,500,-480,470,-510,505,-300,340][i],[-660,-640,300,420,-100,60,-690,-685][i],22+16*rand(i),'#f0d9ae');
  g.fillStyle='#eaf6f3';g.fillRect(-468,-640,936,1092);g.save();g.translate(0,-36);g.scale(k,k);dangTrong(clamp((nt+.4)*1.4));g.restore();
  // ô tế bào
  const r=17.5;for(let j=0;j<19;j++)for(let i=0;i<16;i++){const X=15+i*30+(j%2?15:0),Y=16+j*30,n=j*40+i,mat=hypot(abs(X-240)-53,Y-340)<34,rang=hypot(X-240,Y-414)<20,tim=hypot(X-262,Y-505)<34,con=mat||rang||tim||rand(n*1.7)<.035,d=con?0:clamp((nt-.02-rand(n)*1.5-.0*j)/1.1);if(d>=1)continue;
    const o=gan,px=(X-240)*k,py=(Y-280)*k-94,wx=d*(rand(n*3)-.35)*620,wy=d*d*900*(rand(n*5)-.35);at(px+wx,py+wy,d*5*(rand(n)-.5),k*(1-.35*d));const R=lerp(26,r-1.5,o);g.save();g.beginPath();g.arc(0,0,R,0,TAU);g.clip();g.drawImage(lay,X-26,Y-26,52,52,-26,-26,52,52);if(d>0){fade(clamp(d*3));dot(0,0,R,'#8d86a8')}g.restore();if(o>.5){fade((o-.5)*1.2*(1-d));ring(0,0,r-2,'#ffffff77',1.6)}if(d>0){fade(.9);line(-7,-3,-2,-3,'#3d3660',2);line(3,-3,8,-3,'#3d3660',2)}
      if(con&&nt>.8&&!mat){const q=clamp(nt-.8);ring(0,0,r-1,VG,2.4*q)}done()}
  for(const d of[-1,1]){at(d*53*k,(340-280)*k-94,0,k);g.save();g.beginPath();g.arc(0,0,37,0,TAU);g.clip();g.drawImage(lay,240+d*53-42,340-42,84,84,-42,-42,84,84);g.restore();if(gan>.5){fade((gan-.5)*2);ring(0,0,36,nt>.8?VG:'#ffffff99',2.6)}done()}done();
  done();vignette(.25,'#0a1d38');tag(1620,250,'10 YEARS',{p:clamp((mu+.1)/.4)*(1-clamp((nt+.6)/.4)),size:76,b:HG,r:.06});tag(1610,880,'> 9 in 10',{p:clamp((nt+.05)/.4),size:88,b:MUC,r:-.05})},
'luc-nao'(s){const a=s.hit('while you slept'),b=s.hit('while you were standing');
  if(a<-.12){const p=s.t;camera(960+20*p,560,1.05+.02*p);bg('#ffd49a','#ffb98d');box(200,40,640,520,KEM,20);box(226,66,588,468,vgrad(66,534,'#8adbe2','#fff0c0'),10);clip(()=>g.rect(226,66,588,468),()=>{sun(640,220,54);hills(470,'#4fbf9f',{amp:30,seed:5,n:7,base:700})});box(508,66,18,468,KEM);for(let i=0;i<5;i++){box(1180+i*110,170,80,[120,150,100,140,110][i],[HG,XQ3,VG,LAM,KEM][i],14);box(1172+i*110,160,96,22,MN2,8)}box(1140,320,640,26,MN2,8);poly([[300,540],[760,540],[1100,1100],[420,1100]],'#fff6d022');
    for(let i=0;i<3;i++){const X=1330+i*230;line(X,-60,X,60+40*i,MN2,6);at(X,60+40*i);path('M-54 0H54L38 70H-38Z',[HG,XQ,VG2][i]);for(let k=0;k<5;k++)curve(-36+k*18,0,-60+k*30+8*sin(T+k),60,-70+k*36+10*sin(T*1.2+k),120+20*(k%2),k%2?LAM:LAM2,13);done()}banTruoc(960,470,1.18,{look:s.t<1.6?[.1,.7]:[-.6,-.3],open:abs(sin(p*3.4))*.6,smile:.6});const m=abs(sin(p*3.4));limb(1130,640,1030-20*m,560-m*120+60,170,160,-1,VG2,64);dot(1030-20*m,560-m*120+60,34,DA);line(1030-20*m,620-m*120,984,520-m*110+40,'#dfe8f2',14);oval(980,516-m*110+40,28,18,'#eef4fa');
    box(-100,800,2200,60,'#e58a5c');box(-100,846,2200,400,'#c96a4a');for(let i=0;i<9;i++)curve(-60+i*260,930,60+i*260,900,200+i*260,936,'#b0573e',7);oval(900,822,210,40,XQ2);path('M700 740C710 860 1090 860 1100 740Z',XQ3);path('M960 832C1060 826 1094 790 1100 740H980Z',XQ);oval(900,740,200,36,'#fff3dc');for(let i=0;i<14;i++)dot(760+rand(i)*280,728+rand(i+9)*24,15,[SH,VG,KEM2][i%3]);
    for(let i=0;i<9;i++){const x=1060+((i*112+p*150)%1000);dan(i,x,862+10*(i%3),.82,{di:1,vali:1,look:[.7,0],smile:.4})}done()}
  else if(b<-.12){const p=a+.12;camera(960,540,1.04+.03*p,-.03);bg('#2a3f86');for(let i=0;i<13;i++)box(-200+i*180,-200,90,1600,'#31499655');box(120,-60,1300,1220,'#7a5be0',60);box(150,-30,1240,1160,'#8f73ea',50);for(let i=0;i<6;i++)ring(770,550,120+i*110,'#a48cf455',14);
    box(330,-80,900,1300,'#5a3f7e',36);box(356,-40,848,1220,KEM,30);box(450,20,660,290,'#ffffff',70);box(470,40,620,250,'#dcebf5',60);dauBan(780,236,1.12,{shut:1,smile:.4,open:.15+.12*sin(p*3),r:-.06});
    path('M330 470C520 410 620 470 780 440C950 410 1060 470 1230 430V1200H330Z',LAM);for(let i=0;i<6;i++)for(let j=0;j<5;j++)spark(400+i*150+(j%2)*70,560+j*120,28,'#8fe6cf',.3);path('M330 470C520 410 620 470 780 440C950 410 1060 470 1230 430V520C1060 560 950 500 780 530C620 560 520 500 330 560Z','#d9fff0');limb(1000,480,1130,600,120,120,1,DA,54);
    for(let i=0;i<3;i++){const q=frac(p*.35+i/3);g.save();fade(sin(q*PI));text(960+q*150,130-q*150,'z',50+q*50,{c:KEM,qa:false});g.restore()}poly([[1300,-100],[1960,-100],[1500,1200],[900,1200]],'#ffffff14');
    for(let i=0;i<12;i++){const q=frac(i/12+p*.09),x=q<.45?lerp(1050,1240,q/.45)+0:lerp(1240,1900,(q-.45)/.55),y=q<.45?lerp(380,700,q/.45):lerp(700,560+60*sin(i),(q-.45)/.55);dan(i,x,y+30,.74,{di:1,vali:1,shut:0,smile:0,look:[.8,.2]})}done();vignette(.35,'#141a4a')}
  else{const p=b+.12;camera(980+40*p,560,1.12-.05*p);phongNen(40);denTran(4,130);quay(1560,800,.8,()=>nhanVien(0,0,-30,1.05,{look:[-.6,.5],lh:[-150,-6],rh:[90,-6],mood:-.2,smile:-.1}),{van:1});box(-200,1000,2400,200,XQ2);box(-200,1000,2400,14,XQ3);
    for(let i=0;i<6;i++)khach(i,900-i*185,1010,1.12,{look:[.7,-.1],mood:i%2?-.3:0});banDung(1130,1012,1.18,{look:[.7,-.2],smile:.2,mood:.4});
    for(let i=0;i<17;i++){const x=1120-((i*105+p*190)%1500);dan(i,x,1066+12*(i%2),.72,{di:1,vali:1,dir:-1,look:[.7,0]})}done();vignette(.22,'#0a1d38')}},
'cui-mot'(s){const d0=s.hit('ducks under'),up=s.hit('comes back up'),sl=s.hit('slides it across'),sau=s.hit('Six small'),kho=s.hit('How hard');
  const tr=seg(sl,-.1,.7,inOut);const nx=d0<-.1?0:clamp((d0+.1)/.32),ny=up<-.15?0:outBack((up+.15)/.45),sh=shake(d0>.15&&up<0?9:0),ha=seg(up,.12,.6,inOut);
  if(kho>-.3){quayGan(1,s,{t:kho+.3,look:[.05,.1],smile:.45,mood:.5,open:kho<.9?talk(s.t)*.5:0,dom:1});return}
  if(tr<1){camera(960+sh[0],560+sh[1],1.06+.08*tr);phongNen(-120);denTran(2,110);cayPhong(250,1000,1.25);cayPhong(1690,1010,1);
    quay(960,850,1.18,()=>{if(nx<1&&up<-.15)nhanVien(0,0,-30+560*inCubic(nx),1.12,{look:[.1,.9],mood:.3,lh:[-190,-6],rh:[190,-6]});
      if(up>=-.15)nhanVien(1,0,-30+560*(1-ny),1.12,{look:sl>-.4?[0,.8]:[.1,-.6],smile:.35,mood:.4,lh:[-150,lerp(-330,-10,ha)],rh:[150,lerp(-330,-10,ha)],tayR:[-1.3,-1.8],truoc(){if(tr<=0){at(0,lerp(-470,-14,ha),.03*sin(s.t*5));toKhai(0,0,.27);done()}}})},{van:0});
    // đồ vật bay lên từ gầm
    if(d0>.12&&up<.5)for(let i=0;i<9;i++){const q=(d0-.12-i*.12);if(q<0||q>1.2)continue;const x=960+(rand(i+2)-.5)*560+q*(rand(i)-.5)*420,y=820-q*1250+q*q*1150;at(x,y,q*6*(rand(i)-.5),1);[()=>box(-50,-34,100,68,KEM,6),()=>conDau(0,60,.6),()=>vali(0,0,.9,HG),()=>{box(-40,-50,80,100,VG,8);box(-24,-30,48,10,KEM)},()=>{path('M-40-50H10V10H50V46H-40Z',MN2)},()=>dot(0,0,30,LAM)][i%6]();done()}
    // Đom: người duy nhất để ý
    const gi=up>.35;dom(1610,430,.95,{look:up<.2?[-.7,.2]:gi&&up<1.1?[-1,.1]:[-.8,.1],mood:gi?1:.2,open:gi?.9:.1,smile:gi?-.2:.6,dir:1,lh:gi?[-60,-60]:undefined,rh:gi?[62,-58]:undefined,glow:.6});if(gi&&up<1.5)for(let i=0;i<3;i++)line(1500-i*4,250+i*50,1450-i*20,220+i*56,VG,9);done();vignette(.22,'#0a1d38')}
  if(tr>0){const z=lerp(.3,1.4,tr),y=lerp(760,560,tr);g.save();fade(tr*2.2);bg('#f0b27a','#e0915f');for(let i=0;i<8;i++){box(-100,-40+i*150,2200,8,'#c9774c');for(let k=0;k<4;k++)curve(100+k*520+i*70,30+i*150,300+k*520+i*70,60+i*150,460+k*520+i*70,26+i*150,'#c9774c88',6)}g.restore();
    const mo=[0,1,2,3,4,5].map(i=>{const q=sau-i*.17;return q>0&&q<.5?.42*sin(q/.5*PI):kho>0?.12*abs(sin((kho+i*.11)*8))*exp(-kho*1.2):0});
    const day=sl>0?-.05*exp(-sl*3)*sin(sl*18):0;camera(960,540+lerp(0,-30,seg(sau,0,2)),1+.05*seg(sau,0,2.6,x=>x));toKhai(960,y,z,{r:lerp(-.3,-.035,tr)+day,mo});
    if(tr>=1){const e=outCubic((sl-.7)/.5);at(lerp(2300,1850,e),lerp(1300,960,e),-.5);but(0,0,1.5,.3);done();}done()}},
'o-dia-chi'(s){const ad=s.hit('Address'),ez=s.hit('That is easy'),li=s.hit('You live in'),al=s.hit('all day'),ev=s.hit('every day'),bay=seg(ad,-.55,.9,inOut),mo=clamp((ad+.05)/.6),z=1.9;
  const cx=960+OC[0].x*z,cy=560+(OC[0].y+18)*z;camera(lerp(cx+640,cx,bay),lerp(cy+150,cy-10,bay),lerp(.92,1.75,bay)+.05*s.p,lerp(.1,0,bay));bg('#f0b27a','#e0915f');for(let i=-2;i<9;i++)box(-900,-500+i*200,3400,9,'#c9774c');
  const dem=al>0?.5-.5*cos(max(0,al)*5.2):0,nha=clamp(li/1.1);toKhai(960,560,z,{mo:[outBack(mo),.0,0,0,0,0],trong:[()=>{bg(mix('#ffb27a','#3a2470',dem),mix('#ffe2a6','#8a3f86',dem));dot(-70+20*dem,-60-40*dem,24,mix('#fff3b0','#f0e6ff',dem));for(let i=0;i<9;i++){const w=34,hh=50+90*rand(i+2);box(-150+i*w,100-hh,w-3,300,mix('#ff9a78','#55297a',dem),[4,14][i%2]);for(let k=0;k<3;k++)if(rand(i*3+k)>.35)box(-142+i*w+(k%2)*12,112-hh+k*18,7,9,mix('#ffe9b8','#ffd06b',dem),2)}hills(84,mix('#ff8a66','#6a2c6e',dem),{amp:6,seed:3,n:9,base:300});
      // hình người vẽ bằng bút
      g.save();g.beginPath();g.rect(-150,-160,300*1,330);g.clip();const L=560;g.setLineDash([L*nha,L*2]);path('M-22 96V34H-46V-24C-46-40-34-46-24-46H24C34-46 46-40 46-24V34H22V96ZM0-52A27 27 0 1 1 .1-52Z',KEM,8);g.setLineDash([]);if(nha>.95){fade(clamp((li-1)/.3));path('M-22 96V34H-46V-24C-46-40-34-46-24-46H24C34-46 46-40 46-24V34H22V96Z','#c9475a');dot(0,-79,27,'#c9475a');for(let r=0;r<5;r++)for(let c=0;c<3;c++){const on=al>0&&sin(al*4+r*2+c*3)>-.4;box(-30+c*22,-34+r*(r>2?26:22),13,14,on?'#ffe28a':'#7a2447',3)}box(-15,-90,11,12,'#ffe28a',3);box(5,-90,11,12,'#ffe28a',3)}g.restore()}]});
  if(li>-.4&&nha<1){const q=nha,X=[0,-46,-40,46,40,0,20,0][min(7,floor(max(0,q)*8))],Y=[96,30,-40,-40,30,96,-60,-100][min(7,floor(max(0,q)*8))];but(cx+X*z,cy+(Y+0)*z,1.25,.62)}else if(ez>0&&li<0)but(cx+300,cy+160-20*abs(sin(ez*6)),1.25,.6);
  done();vignette(.2,'#5a2030')}
});

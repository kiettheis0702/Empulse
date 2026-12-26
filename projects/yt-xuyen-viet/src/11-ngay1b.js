// năm ngày, bình khí, câu đố, gương hậu, Mặt Trăng, mưa đá
const NGAY=[['#5a1152','#ff7a2a','#ffd34d'],['#7f3f78','#ff8f86','#7fe0b0'],['#7a2430','#d9583a','#ffb45e'],['#4a4560','#a08a78','#d9c49a'],['#0f5a7a','#2fb6a5','#c4f58f']];
function oNgay(i,cx,t){                                                          // một dải phong cảnh cho ngày i
  const c=NGAY[i],w=230;g.fillStyle=vgrad(0,1080,c[0],c[1],c[2]);g.fillRect(cx-w*1.4,0,w*2.8,H);dot(cx+60,250+20*sin(t+i),62,lite(c[2],.35));
  if(i===0){nonLua(cx-30,700,380,330,'#3d0f49');phun(cx-30,372,150,t,{w:16})}else if(i===1){goDa(cx-90,700,1.1,3);goDa(cx+70,700,.9,6);goDa(cx+170,700,1,8)}else if(i===2){for(let j=0;j<8;j++)box(cx-300,700-j*34,600,34,j%2?'#8a8fa8':'#a03f34')}else if(i===3){for(let j=0;j<3;j++)hills(520+j*60,['#8a7568','#75615c','#5f4e52'][j],{seed:j+2,amp:34})}else{tree(cx-80,700,1.3,{kind:'pine',c:'#1f8f6a'});tree(cx+80,700,1.15,{c:'#5ccf6f'});fish(cx+10,960,1.1,{})}
  g.fillStyle=vgrad(790,1080,lite(c[0],.12),c[0]);g.fillRect(cx-w*1.4,790,w*2.8,H);if(i===4){song2(cx,1000,'#2f8fc4','#a9e8f0');fish(cx+20,1010,.9,{})}}
function banhKep(x,y,s,r=0){at(x,y,r,s);path('M-70 20L0-62L70 20Z','#e8b56a');path('M-58 14L0-54L58 14Z','#fff0cf');box(-74,18,148,14,'#7bd36a',6);box(-68,30,136,12,'#ff8fa0',5);box(-72,40,144,12,'#ffd34d',5);path('M-74 50H74L66 72H-66Z','#e8b56a');done()}
function binhTo(x,y,s,o={}){                                                     // bình khí phóng to, kèm đồng hồ áp
  const {kim=.9}=o;at(x,y,o.r||0,s);box(-430,-110,820,250,'#0b032244',120);box(-440,-130,820,250,'#2f6df0',125);box(-440,-130,820,92,'#7fb0ff',70);box(-440,50,820,70,'#1d49b8',50);box(-250,-134,46,258,'#dfe7f5');box(170,-134,46,258,'#dfe7f5');box(-250,-134,46,60,'#ffffff');box(170,-134,46,60,'#ffffff');
  text(-18,0,'O₂',150,{w:900});box(372,-46,90,84,'#ffc531',16);box(372,-46,90,26,'#ffe58a',12);dot(530,-150,88,'#120b30');dot(530,-150,78,XE.xich);dot(530,-150,66,'#fff7e6');for(let i=0;i<9;i++){const a=PI*.8+i*PI*.175;line(530+cos(a)*46,-150+sin(a)*46,530+cos(a)*60,-150+sin(a)*60,i<3?'#ef4668':'#1a1240',6)}const a=PI*.8+kim*PI*1.4;line(530,-150,530+cos(a)*50,-150+sin(a)*50,'#ef4668',9);dot(530,-150,12,'#1a1240');box(505,-66,50,70,'#ffc531',8);line(455,-6,530,-20,'#ffc531',26);done()}
KZ.film({
'nam-ngay'(s){                                                                    // năm dải phong cảnh, xe chạy qua từng ngày; rồi thùng bánh mì trước quầy hàng bỏ hoang
  const b=s.on('Pack sandwiches',.75,.15,inOut);bg('#2a1545');
  if(b<1){const q=seg(s.t,0,s.at('five days')+.9,x=>clamp(x)),cx=lerp(-120,2060,q);split(5,[0,1,2,3,4].map(i=>c=>oNgay(i,c,s.t)),{p:clamp(.35+s.t/1.1)});
    const y=800;box(-20,y-26,2000,70,CAU.ast);box(-20,y-26,2000,8,CAU.ast2);for(let i=0;i<14;i++)box(20+i*140,y+4,72,9,CAU.vach,3);box(-20,y+40,2000,26,CAU.ben);
    for(let i=0;i<5;i++){const x=192+i*384,k=clamp((cx-x+260)/160)*(1-s.on('Pack sandwiches',.25,.45));if(k>0){at(x,150,0,lerp(.7,1,outBack(k)));fade(k*1.5-.5);dot(0,6,76,'#0b032255');dot(0,0,76,'#ffffff');text(0,4,String(i+1),92,{c:NGAY[i][0],w:900});done()}}
    xeChay(cx,y+16,1.02,cx*1.2,{});}
  if(b>0){g.save();g.beginPath();g.rect(0,H*(1-b),W,H);g.clip();magma(s.t*30+900,{phunN:2,p:'sang'});const y=850;
    // quầy hàng đóng cửa
    box(1080,300,620,560,'#7a4a8f',10);box(1080,300,620,46,'#5a2d6e',8);for(let i=0;i<7;i++)path(`M${1060+i*94} 300H${1154+i*94}V392Q${1107+i*94} 440 ${1060+i*94} 392Z`,i%2?'#fff0d2':'#ef4668');box(1120,450,540,250,'#2a1545',8);for(let j=0;j<2;j++){box(1140,540+j*100,500,12,'#a9794f');for(let i=0;i<3;i++){g.save();fade(.35);g.setLineDash([12,10]);g.beginPath();g.roundRect(1180+i*160,478+j*100,80,58,8);pen('#cfd8ea',4);g.restore()}}box(1060,700,660,40,'#b3653a',6);box(1090,740,600,120,'#8a452b');
    at(1390,392,.05*sin(s.t*2.2));line(-110,0,-100,46,'#cfd8ea',5);line(110,0,100,46,'#cfd8ea',5);box(-130,44,260,92,'#fff0d2',12);path('M-46 66L46 116M46 66L-46 116','#ef4668',16);done();
    cauSau(y+20,s.t*0,CAU,{});cauTruoc(y+20,0);
    const mo=s.on('sandwiches',.4,.1,outBack);taiXe(790,560,1.62,{look:[lerp(-.8,.9,s.on('nobody',.4)),lerp(.5,-.2,s.on('nobody',.4))],smile:lerp(.8,-.5,s.on('nobody',.4)),mood:.5});softShadow(560,850,340,26,.5);box(250,560,620,290,'#e0a31c',34);box(250,560,620,250,'#ffd34d',34);box(250,600,620,34,'#fff3b0');box(480,700,160,60,'#fff0d2',14);at(262,566,-1.9*mo);box(0,-70,600,80,'#fff3b0',30);box(0,-20,600,30,'#ffd34d',10);done();
    g.save();g.beginPath();g.rect(-200,-600,1500,1166);g.clip();for(let i=0;i<8;i++){const t0=s.hit('Pack sandwiches')-.15-i*.19,k=clamp(t0/.55);if(t0>0)banhKep(335+(i%4)*92,lerp(-120,560-floor(i/4)*70,inCubic(k)),1.02,.5*(1-k)*(i%2?1:-1)+.1*sin(i))}g.restore();
g.restore()}},
'binh-khi'(s){                                                                    // quẹt diêm không cháy; máy xe ho; rồi bình khí trên nóc
  const c=s.on("That's why",.9,.15,inOut);
  if(c<.98){at(0,-1080*c);magma(s.t*60+500,{phunN:2,p:'hoi'});
    const q=vong(s.t-.35,1.15)/1.15,qu=seg(q,.1,.42,inOut),lua=bump(q,.3,.36,.42,.7),hx=lerp(620,1050,qu),hy=lerp(700,560,qu);
    // hộp diêm và tay
    at(720,740,-.12);box(-330,-20,640,250,'#0b032255',18);box(-340,-40,640,250,'#ef4668',18);box(-340,-40,640,54,'#5a2d3e',12);box(-300,46,560,130,'#fff0d2',12);path('M-20 160C-70 120-40 80-20 56C0 90 34 110 6 160Z','#ff7a2a');path('M-14 160C-34 136-22 116-12 104C0 124 12 140 2 160Z','#ffd34d');done();
    limb(-60,1130,330,800,420,420,-1,NGUOI.ao,150);box(300,700,150,170,NGUOI.da,60);for(let i=0;i<4;i++)box(360,690+i*44,120,40,i%2?NGUOI.da:lite(NGUOI.da,.14),20);
    limb(2160,880,hx+345,hy-90,560,560,1,NGUOI.ao2,150);at(hx,hy,-.35);box(0,-9,320,20,'#e8c490',5);box(0,3,320,8,'#c49a62',4);oval(-2,1,34,24,'#c42a56');oval(-10,-6,14,8,'#ff8a9a');box(240,-60,150,130,NGUOI.da,58);for(let i=0;i<3;i++)box(228,-58+i*40,96,38,i%2?NGUOI.da:lite(NGUOI.da,.14),19);
      if(lua>0){glow(-6,0,130,'#ffb52e',.7*lua);for(let i=0;i<9;i++){const a=i*.7+q*9;line(-2+cos(a)*40,sin(a)*34,-2+cos(a)*(64+30*lua),sin(a)*(56+26*lua),'#ffe58a',7)}}done();
    puff(hx-10,hy-40,vong(s.t-.35,1.15)-.5,{n:7,r:70,c:'#cdb8d8',rise:130,dur:.65});
    // que diêm cháy bị gạch chéo
    const e=s.on("engine won't",.5);if(e>0){at(1560,330,.03*sin(s.t*30)*e,outBack(e));dot(6,10,196,'#0b032255');dot(0,0,196,'#fff0d2');box(-118,-56,200,128,'#8c9cc2',16);box(-118,-56,200,40,XE.xich,14);box(-84,-92,120,44,'#5a6a94',10);box(80,-26,44,66,'#5a6a94',8);dot(-52,40,34,'#5a6a94');dot(-52,40,16,XE.xich);dot(38,40,24,'#5a6a94');puff(-150,-20,vong(s.t*1.1,1),{n:6,r:56,c:'#5a4d86',dur:1,rise:40});line(-128,128,128,-128,'#ef4668',26);ring(0,0,182,'#ef4668',24);done()}done()}
  if(c>.01){at(0,1080*(1-c));g.beginPath();g.rect(-20,0,W+40,H+20);g.clip();magma(s.t*300,{phunN:3,p:'hoi'});const nho=s.on('Remember',.7,.05,inOut);camera(lerp(960,900,nho),lerp(540,560,nho),lerp(1,1.13,nho));
    // nóc xe cận cảnh
    path('M-300 1300V800Q-280 740-160 732L1500 720Q1690 724 1800 830L2300 1300Z',XE.than);path('M-300 1300V800Q-280 740-160 732L1500 720Q1690 724 1800 830L1770 850Q1660 764 1500 766L-150 778Q-250 784-256 830V1300Z',XE.kem);path('M120 860L1430 850Q1560 854 1640 930L1960 1300H120Z','#22346b');path('M200 900L420 898L200 1200H60Z','#5f86b8');
    box(-300,690,1900,24,XE.xich,8);box(-300,704,1900,10,'#8c9cc2',5);for(let i=0;i<5;i++)box(60+i*360,700,30,54,'#8c9cc2',6);
    box(-180,420,330,270,'#ef4668',34);box(-180,420,330,70,'#ff8a9a',30);box(-60,560,120,24,'#8a1f45',8);
    const hh=s.t*1.4;g.beginPath();g.moveTo(1290,550);g.bezierCurveTo(1560,560,1560,760,1440,880);pen('#c47f12',46);g.beginPath();g.moveTo(1290,550);g.bezierCurveTo(1560,560,1560,760,1440,880);pen('#ffc531',34);for(let i=0;i<5;i++){const k=vong(hh*.35+i/5,1),a=1-k,X=a*a*a*1290+3*a*a*k*1560+3*a*k*k*1560+k*k*k*1440,Y=a*a*a*550+3*a*a*k*560+3*a*k*k*760+k*k*k*880;dot(X,Y,13,'#fff3b0')}
    binhTo(800,560,1.02,{kim:.92+.02*sin(s.t*5)});const gl=s.hit('Remember');if(gl>0){for(let i=0;i<3;i++)spark([470,700,1090][i],[480,452,520][i],46*bump(gl,i*.18,i*.18+.2,i*.18+.35,i*.18+.75),'#ffffff',gl)}
    done();if(nho>0){g.save();fade(nho);for(const[x,y,a,b]of[[300,190,1,1],[1660,190,-1,1],[300,890,1,-1],[1660,890,-1,-1]]){line(x,y,x+a*110,y,'#ffffff',12);line(x,y,x,y+b*110,'#ffffff',12)}g.restore()}done()}},
'guong-hau'(s){                                                                   // buồng lái, rồi máy chui vào gương: hành tinh trẻ đâm vào Trái Đất
  const z=s.on('Check the mirror',1.1,.1,inOut),va=s.hit('crashed'),ra=s.on('crashed',.01)>0?smooth((va-.7)/.7):0,k=lerp(1,3.35,z*(1-ra*.62)),sh=va>0?shake(34*exp(-va*2.2)):[0,0],off=s.t*7;
  camera(lerp(960,960,z)+sh[0],lerp(540,152,z*(1-ra*.35))+sh[1],k);
  buongLai({km:33+s.t*.02,gx:960,gy:150,gs:1,tay:1,ngoai(){magma(s.t*60,{hz:430,phunN:0,p:'tim'});duongThang({hz:430,off,day:900});phun(330,560,260,s.t,{w:46,seed:2});phun(1620,560,300,s.t+.6,{w:46,seed:5});glow(960,1000,900,'#ff7a2a',.3)},
   guong(){g.save();g.scale(.5,.5);const q=clamp(s.t/max(.1,s.at('crashed'))),e=inCubic(q);g.fillStyle=vgrad(-130,130,'#12062e','#4a1050','#c22a45');g.fillRect(-500,-150,1000,300);stars2(40);
     // Trái Đất nóng chảy bên trái, kẻ lạ lao từ phải
     const ex=-190,tx=lerp(420,-10,e),ty=lerp(-74,-6,e);sphere(ex,30,150,'#e8401f',{sh:'#7d1238',li:'#ffd34d',rim:'#fff0a0',atmo:'#ff8a2a',draw(R){for(let i=0;i<22;i++){const a=rand(i+3)*TAU,qq=R*sqrt(rand(i+9));blob(cos(a)*qq,sin(a)*qq,R*(.06+.12*rand(i)),i%3?'#5a1445':'#ffd34d',{seed:i,t:0,amp:.2,n:8})}}});
     if(va<.06){for(let i=0;i<5;i++)line(tx+60,ty-40+i*18,tx+150+40*rand(i),ty-52+i*18-14,'#ffb45e',4);sphere(tx,ty,78,'#b5703f',{sh:'#6a3040',li:'#ffd9a0',ang:2.8,draw(R){for(let i=0;i<9;i++){const a=rand(i+13)*TAU,qq=R*sqrt(rand(i+29));dot(cos(a)*qq,sin(a)*qq,R*(.08+.1*rand(i)),'#8a4a3a')}}})}
     else{const w=clamp(va/1.6);glow(-60,10,260+300*w,'#ffd34d',1-w*.5);for(let i=0;i<46;i++){const a=-1.5+rand(i)*2.9,d=(90+430*rand(i+4))*outCubic(w);dot(-70+cos(a)*d,10+sin(a)*d*.62,(16*rand(i+9)+4)*(1.1-w*.7),['#ffd34d','#ff8a1f','#e8331f','#fff0a0'][i%4])}ring(-70,10,60+420*outCubic(w),'#fff0c0',22*(1-w)+1)}
     g.restore();if(va>0&&va<.3){g.save();fade(1-va/.3);g.fillStyle='#fff7e0';g.fillRect(-300,-100,600,220);g.restore()}}});
  done();if(z<.2)0;},
});
function stars2(n){for(let i=0;i<n;i++)dot(-480+rand(i)*960,-140+rand(i+5)*200,1.5+2.5*rand(i+7),'#fff')}
KZ.enter({'nam-ngay':{type:'push',dir:'left',len:.55},'doan-ngay':{type:'wipe',dir:'up',len:.55},'guong-hau':{type:'push',dir:'left',len:.5},'trang-to':{type:'flash',len:.5},'mua-da':{type:'wipe',dir:'down',len:.6}});

// ===== TIỆM PHOTO ĐÊM và chuyện chép sai =====
// nội thất tiệm: gốc sàn y=880. cua = độ mở cửa sau (bên phải)
function tiem(o={}){const {cua=0,den=1,sang=1}=o;stamp('tiem',-200,-100,2400,1300,()=>{g.translate(200,100);box(-200,-100,2400,1000,vgrad(-100,900,'#2b1259','#4a2286','#6a2f96'));for(let i=0;i<16;i++)box(-200+i*150,-100,3,1000,'#ffffff0d');
  for(let r=0;r<3;r++){const y=250+r*190;box(-140,y,760,20,'#20103f',6);let x=-120;for(let i=0;x<560;i++){const w=70+60*rand(i+r*9),n=2+floor(6*rand(i*3+r));for(let j=0;j<n;j++)box(x+4*rand(i+j),y-(j+1)*17,w,14,[X.giay,'#e8dcff','#ffd9a0','#c9f5b0'][(i+r)%4],3);x+=w+16}}
  box(1320,70,300,220,'#20103f',14);box(1336,86,268,188,'#ff9a56',8);for(let i=0;i<3;i++){g.save();g.translate(1380+i*90,184);lanTren(0,0,.2,.34*(1+i*.25),{c:'#5b1a48'});g.restore()}
  box(-200,880,2400,420,vgrad(880,1200,'#3a1766','#1f0d3d'));for(let i=0;i<14;i++)line(-200+i*190,880,-500+i*240,1200,'#ffffff10',4);box(-200,868,2400,18,'#7a45b0')});
  // cửa sau
  box(1690,250,250,630,'#1a0a35',10);if(cua>0){clip(()=>g.rect(1706,266,218,614),()=>{box(1706,266,218,614,vgrad(266,880,'#ffcf6a','#ff8a4a','#e0503f'))});glow(1815,560,520*cua,'#ffb45a',.6*cua)}at(1706,266,0,lerp(1,.18,cua),1);box(0,0,218,614,'#8a4fc0',6);box(20,24,178,250,'#6a35a0',6);box(20,300,178,280,'#6a35a0',6);dot(186,320,13,'#ffc93d');done();
  if(sang)for(const x of[420,960,1500]){line(x,-60,x,70,'#20103f',8);path(`M${x-70} 110L${x-34} 62H${x+34}L${x+70} 110Z`,X.la3);oval(x,112,52,14,'#efffb8');g.save();fade(.16*den);poly([[x-60,112],[x+60,112],[x+330,900],[x-330,900]],vgrad(112,900,'#e9ff9a','#e9ff9a00'));g.restore()}}
KZ.film({
'nhan-viec'(s){const w=s.on('Welcome',1.0,.55,inOut),n=s.on('You start',.4,.2),t=s.t;
  // phố đêm
  const ph=()=>{bg('#1a0b3d','#35186e','#7a3a9a');stars({n:80,a:.7});sphere(1600,170,74,'#ffe9b8',{shade:.4});
    city(800,{c:'#2c155c',win:'#ff9a56',n:15,h:430,seed:5,lit:.28});box(-900,800,3800,30,'#4a2a86');box(-900,828,3800,500,vgrad(828,1080,'#2a1258','#150830'));
    // tiệm
    box(560,250,800,560,'#5b2a86',10);box(560,250,800,54,'#7a45b0',10);for(let i=0;i<9;i++){const x=570+i*87;path(`M${x} 330h87v54q-43 34-87 0Z`,i%2?X.giay:'#ff7a3c')}box(560,316,800,18,'#3a1766');
    box(612,424,470,330,'#1a0a35',10);box(1130,420,170,390,'#1a0a35',10);box(1144,434,142,376,vgrad(434,810,'#d8f27a','#8ed03a'),6);box(1160,620,14,60,'#3a1766',6);
    clip(()=>g.roundRect(624,436,446,306,6),()=>{box(624,436,446,306,vgrad(436,742,'#e9ff9a','#b6e84a'));may(848,730,.62,{ngu:1,bong:0,quet:-1})});box(612,424,470,330,alpha('#ffffff',.0));poly([[640,742],[740,436],[790,436],[690,742]],alpha('#ffffff',.25));
    glow(848,600,520,X.quet,.42);glow(1215,620,300,X.quet,.35);
    // bảng hiệu neon
    const fl=.82+.18*(sin(t*23)>-.7?1:0);box(690,130,540,118,'#1a0a35',20);ring(0,0,0,'#fff');g.save();fade(fl);glow(960,190,340,'#ff7a3c',.5);{const hien=clamp(1-(w-.01)/.1);if(hien>.02){fade(hien);text(960,192,'COPY SHOP',84,{c:'#ffe9b8',w:900})}}g.restore();line(740,250,740,130,'#1a0a35',10);
    // đường ướt phản chiếu, xe đạp, mèo
    for(let i=0;i<8;i++){g.save();fade(.3);box(620+30*sin(i*2)+i*14,850+i*28,480-i*30,9,i%2?X.quet:'#ff9a56',5);g.restore()}
    const cx=lerp(-120,560,clamp(t/2.4)),ck=t*9;at(cx,812,0,1);for(const d of[0,1,2,3])limb(d<2?-46:44,-46,(d<2?-46:44)+20*sin(ck+d*PI/1.1),0,26,26,1,'#120630',11);path('M-66-52C-60-86 40-84 66-66C72-40 40-34-10-36C-50-34-66-34-66-52Z','#120630');dot(78,-82,28,'#120630');poly([[58,-98],[62,-128],[80,-108]],'#120630');poly([[80,-108],[98,-126],[100,-94]],'#120630');curve(-62,-60,-110,-70,-104,-130+8*sin(t*4),'#120630',11);for(const d of[72,92])dot(d,-84,5,X.quet);done();
    for(let i=0;i<7;i++){const a=t*(2+i*.3)+i*2;dot(1215+60*cos(a)*(1+.3*i),470+40*sin(a*1.4),5,'#fff6c8')}
    leafy(40,1130,1.25,.3,{a:'#150830',b:'#22104a'});leafy(1890,1130,1.3,-.3,{a:'#150830',b:'#22104a'})};
  if(w<.98){const k=lerp(1.0,1.12,min(1,t/2.4))*pow(3.6,w);camera(lerp(960,848,w),lerp(540,600,w),k);ph();done()}
  if(w>.45){const a=smooth((w-.45)/.4);g.save();fade(a);const z=lerp(1.35,1,outCubic((w-.45)/.55));camera(960,540,z+.05*s.p);tiem();const wk=s.hit('You start');glow(960,560,700,X.quet,.2+.25*n);
    may(960,930,1.36,{ngu:clamp(1-(s.hit('Welcome')-.25)/.35)*.97,look:[wk>0?0:.5*sin(t*3),wk>0?.35:-.1],quet:wk>0?frac(wk*.9)*1:-1,rung:wk>0?1:0,vui:1});done();g.restore();
    // bàn tay bạn đưa bảng tên vào
    const hb=outBack(clamp((wk+.3)/.5));if(hb>0){at(lerp(2300,1640,hb),lerp(1300,860,hb),PI+.5,1.05);tay(0,0,0,1,{nam:.9,ao:'#ff7a3c'});done();at(lerp(2300,1545,hb),lerp(1300,800,hb),.08);box(-110,-70,220,140,X.giay,18);box(-110,-70,220,40,'#d9552f',18);dot(-62,24,30,X.tim);dot(-62,14,13,'#ffd9a0');box(-20,6,104,14,X.tim,7);box(-20,32,70,12,'#b9a4e0',6);done()}}
  vignette(.35,'#0d0524')},
'ban-sao'(s){const t=s.t,l=s.hit('It was lost'),B=s.on('It was lost',.8,.25,inOut),C=s.on('You can only',.8,.3,inOut),c0=s.hit('You can only');
  if(B<1||C>0){ // mặt kính nhìn thẳng từ trên
    bg('#3a1766','#4a2286','#5b2a86');const kC=C>0?s.on('last copy',.9,-.15,inOut):0,z=B<1?lerp(1.3,1.12,t/3):lerp(1.12,2.1,kC);camera(lerp(960,1090,kC),lerp(540,650,kC),z);for(let i=0;i<14;i++)box(-200+i*180,-200,4,1500,'#ffffff0c');
    box(150,70,1620,940,'#a7cf9a',44);box(150,70,1620,40,'#e9f3d0',30);box(230,140,1460,800,'#0c3a44',20);box(250,160,1420,760,vgrad(160,920,'#125a5c','#0c3f4d'),14);for(let i=0;i<21;i++)line(300+i*66,160,300+i*66,i%5?178:192,'#7fe0d0',4);
    const q=B<1?clamp((t-.35)/1.7):clamp((c0-1.0)/1.5),qx=lerp(180,1740,q),on=q>0&&q<1;
    if(on){glow(qx,540,620,X.quet,.75)}
    const inn=B<1?1:outBack(clamp(c0/.55));const gx=B<1?960:lerp(2700,960,inn);
    if(C>0){giay(lerp(960,-700,outCubic(clamp((c0+.1)/.5))),540,2.35,PI/2-.03,'tl',{c:'#e9dcc0',bong:1})}
    if(on)box(qx-36,150,72,780,'#f4ffd0',30);
    giay(gx,540,2.35,PI/2+.02,'tl',{la:C>0?1:0,ngon:C>0?1.12:1});
    if(on){g.save();g.globalCompositeOperation='screen';poly([[qx-60,140],[qx+60,140],[qx+60,940],[qx-60,940]],hgrad(qx-90,qx+90,'#c9ff5a00','#e9ffa0','#c9ff5a00'));g.restore()}
    // tay đẩy tờ mới vào
    if(C>0){const hx=gx+470+520*smooth((c0-.75)/.5);tay(hx+190,700,PI+.16,1.35,{ao:'#ff7a3c',lat:-1})}else{const hx=lerp(1430,2500,smooth((t-.05)/.6));tay(hx+190,700,PI+.16,1.35,{ao:'#ff7a3c',lat:-1})}
    // Đom là bóng đèn: ngồi trên mép máy, chỉ bụng sáng khi quét
    done()}
  const V=B*(1-C);if(V>0){g.save();fade(V);bg('#120630','#2a1058','#4a1f7a');const go=max(0,l+.4)*3.4;glow(960,470,520,'#ff9a56',.5);
    for(let i=70;i>=0;i--){const d=i+1-frac(go),kk=1/(d*.085+.1),id=i+floor(go),aa=id*.36,x=960+cos(aa)*(250*kk*.62+20),y=500+sin(aa)*(170*kk*.62+12);if(kk>6)continue;g.save();fade(clamp(1.3-d/62)*clamp((d-.25)*1.5));giay(x,y,kk*.2,.35*sin(id*1.9),'tl',{c:mix(X.giay,'#7a4aa0',clamp(d/56)),muc:mix(X.muc,'#5b2a86',clamp(d/56)),ngon:1.4-.015*min(40,d),sau:1.1-.01*d,bay:.6,lem:id%4===0?.8:0});g.restore()}
    for(let i=0;i<20;i++)dot(960+500*(rand(i)-.5),470+300*(rand(i+7)-.5),3+3*rand(i),alpha('#ffe9b8',.4+.4*sin(t*2+i)));g.restore()}
  vignette(.35,'#0d0524')},
'ban-ve'(s){const t=s.t,A=[s.at('A moth'),s.at('A mushroom'),s.at('A whale'),s.at('A lizard')],h=A.map(a=>t-a),st=640;
  const cx=lerp(-1500,960,inOut(t/max(1,A[0]+.1)))+st*(smooth((h[1]+.3)/.6)+smooth((h[2]+.3)/.6)*1.05+smooth((h[3]+.3)/.6)*1.15);
  bg('#ff8f7a','#ff6f86','#a8407e');
  g.save();g.translate(-cx*.35,0);for(let i=-3;i<16;i++){box(i*260,140+80*rand(i),200,900,alpha('#7a2468',.22),20);dot(i*260+100,230+70*rand(i+4),46,alpha('#ffd0a0',.35))}g.restore();g.save();g.translate(-cx*.62,0);for(let i=-6;i<14;i++){box(i*330,420+90*rand(i+3),150,700,alpha('#5b1a5a',.4),16);for(let j=0;j<4;j++)box(i*330+18,450+90*rand(i+3)+j*70,114,44,alpha('#ff9a7a',.4),8)}g.restore();
  camera(cx,540+20*sin(t*.8),1.06);
  // băng chuyền giấy
  box(-2700,800,7000,34,'#5b1a5a',12);box(-2700,834,7000,400,vgrad(834,1100,'#8a2f70','#4a1450'));for(let i=0;i<41;i++){const x=-2700+i*170;dot(x+60,860,34,'#3a1040');at(x+60,860,cx/34);box(-28,-5,56,10,'#c9578a',4);done()}
  const T0=[[960,'buom'],[960+st,'nam'],[960+st*2.05,'voi'],[960+st*3.2,'tl']];
  [-1960,-1490,-1020,-550,-80,390,960+st*4.1].forEach((x,i)=>{giay(x,640+4*sin(t*5+i),1,.05*sin(t*2+x),['ca','tl','nam','buom','voi','ca','nam'][i],{bay:.5})});
  T0.forEach(([x,k],i)=>{const q=clamp((h[i]+.12)/.45),e=outBack(q);if(q<1){at(x,790,0,1,1-smooth(q)*.92);giay(0,-165,1.08,.04*sin(t*3+i),k,{bay:.4});done()}
    if(q>0){giay(x,802,1.0,0,'',{bong:0,lat:1.3,h:18,w:240});burst(x,620,h[i],{n:18,r:330,c:[X.giay,'#ffd36b',X.la],size:15,dur:.7,seed:i});at(x,800,0,1.32*e);const u=max(0,h[i]);
      if(k==='buom'){const f=.55+.45*sin(t*13);at(0,-200+14*sin(t*3),.08*sin(t*2));for(const d of[-1,1]){at(0,0,0,d*lerp(.45,1,f),1);path('M0-10C30-120 150-130 142-40C134 6 50 12 0 0Z','#8a5ad0');path('M8-14C40-96 124-102 118-44C108-14 50-6 8-6Z','#c79aff');path('M0 6C50 6 110 40 88 86C62 116 14 70 0 22Z','#ff9a56');dot(86,-56,24,X.giay);dot(86,-56,13,X.muc);done()}path('M-22-50C-30 10-20 70 0 84C20 70 30 10 22-50Z','#f3e2ff');for(let i=0;i<3;i++)curve(-20,-6+i*22,0,6+i*22,20,-6+i*22,'#a070d0',6);dot(0,-62,34,'#f3e2ff');for(const d of[-1,1]){curve(d*10,-90,d*30,-136,d*70,-140,'#5b2a86',7);for(let j=0;j<5;j++)line(d*(22+j*10),-114-j*5,d*(30+j*11),-132-j*4,'#5b2a86',4)}eyes(0,-64,13,{gap:2.3,look:[.2,.2],mood:.6});mouth(0,-46,14,{smile:.6});done()}
      if(k==='nam'){const sq=1+.05*sin(t*5);at(0,0,0,1/sq,sq);path('M-52-6C-40-70-52-120-60-150H60C52-120 40-70 52-6Q0 14-52-6Z','#fff0d0');path('M10-150H60C52-120 40-70 52-6Q30 4 14 4C30-40 26-110 10-150Z','#e8cfa0');path('M-150-130C-150-250-70-300 0-300C70-300 150-250 150-130C90-104-90-104-150-130Z','#e8453c');path('M-150-130C-90-104 90-104 150-130C150-150 148-164 144-178C80-140-60-140-148-160Z','#b52a45');for(const[a,b,c] of[[-70,-210,26],[24,-244,32],[92,-182,20],[-14,-170,15]])oval(a,b,c,c*.8,'#fff6df');eyes(0,-78,15,{gap:2.4,look:[.3,-.1]});mouth(0,-50,22,{smile:.9,open:.2});done();for(let i=0;i<8;i++){const v=frac(t*.35+i/8);g.save();fade(sin(v*PI)*.8);dot(-120+i*34+20*sin(t+i),-110+v*90,5,'#ffe9b8');g.restore()}}
      if(k==='voi'){at(0,-130+10*sin(t*2),.03*sin(t*1.7));path('M-210 10C-206-110-80-140 40-110C124-88 160-40 196-60C184-100 206-130 250-136C244-100 246-70 228-46C214 50 120 104-10 104C-130 104-214 84-210 10Z','#3f7fd0');path('M-208 24C-120 60 60 60 200 0C170 66 100 104-10 104C-130 104-206 86-208 24Z','#d8efff');for(let i=0;i<6;i++)curve(-190+i*34,46+i*3,-176+i*36,74,-150+i*36,92,'#8fbfe6',5);path('M-20 60C-10 110 30 140 66 138C62 104 40 70 20 56Z','#2f62ac');eye(-128,-14,17,{look:[-.3,.1]});curve(-206,20,-160,44,-104,26,'#1f4a8a',6);for(const d of[-1,0,1]){const v=frac(t*.9+d*.2);for(let j=0;j<4;j++)dot(-70+d*(18+j*13)*1.2,-130-60*sin((j+1)/5*PI)-j*10-14*v,9-j,'#c8f0ff')}done()}
      if(k==='tl'){const q=[[34,-236],[6,-190],[-30,-130],[-40,-64],[-96,-24],[-190,-26],[-260,-70+12*sin(t*3)]];lan(q,{w:50,goc:-.12,look:[-.6+.2*sin(t),-.25],lid:.42,mat:1.1,vui:-.9,yem:.25+.2*sin(t*2.4),chan:[{u:.09,x:44,y:-140,b:1,r:-2.6,xa:1},{u:.4,x:10,y:-4,b:-1,r:0,xa:1},{u:.43,x:-60,y:-4,b:-1,r:0},{u:.12,x:-36,y:-120,b:-1,r:2.6}]})}
      done()}});
  done();
  leafy(80,1180,1.1,.35,{a:'#4a1450',b:'#6a1f62'});leafy(1850,1180,1.1,-.35,{a:'#4a1450',b:'#6a1f62'});vignette(.25,'#4a1048')},
'bay-muoi'(s){const t=s.t,m=s.on('And when',.9,.2,inOut),n=s.on('seventy',.45,.15),z=lerp(1.35,1.0,m)+.05*s.p;bg('#2a0f5e','#5a1f7a','#b0407a');
  for(let i=0;i<9;i++)glow(W*rand(i+3),H*rand(i*3+1),260+200*rand(i),i%2?'#ff7a6a':'#7a4ae0',.35);
  // sợi DNA mờ phía xa
  const soi=(dk,S,off,al)=>{g.save();fade(al);const N=54,L=[];for(let i=0;i<=N;i++){const u=i/N,x=lerp(-420,2340,u),y0=760-u*440+130*sin(u*5+off)+dk,a=u*TAU*3.1+t*.55+off;L.push([x,y0,a,u])}
    const R=150*S;const ve=(i,front)=>{const[x,y,a]=L[i];const c=cos(a);if((c>0)!==front)return};
    for(let i=0;i<N;i++){const[x,y,a,u]=L[i],h=sin(a)*R,c=cos(a);const er=S>=1&&[9,17,23,31,38,44].includes(i),sx=lerp(-.05,1.1,clamp((t-.2)/(s.d*.82))),lit=er?smooth((sx-u)*14):0,cc=[['#ffd36b','#ff8a5c'],['#7fe3d4','#5fae2c'],['#ff9ac0','#ffd36b'],['#c9a4ff','#7fe3d4']][i%4];const pop=er?1+.45*bump(sx-u,0,.03,.08,.2):1;
      g.save();g.lineCap='butt';line(x,y+h,x,y,cc[0],24*S*pop);line(x,y,x,y-h,lit>.5?'#ff4b3e':cc[1],24*S*pop);g.restore();if(lit>.5&&abs(h)>30){dot(x,y-h*.5,17*S,'#fff0c0');ring(x,y-h*.5,30*S+6*sin(t*7+i),'#ff4b3e',6)}}
    for(const d of[1,-1])for(let i=0;i<N;i++){const p=L[i],q=L[i+1],f=cos(p[2])*d>0;line(p[0],p[1]+d*sin(p[2])*R,q[0],q[1]+d*sin(q[2])*R,f?(d>0?'#fff0d0':'#ffcf9a'):(d>0?'#b98ac0':'#a06aa8'),(f?30:20)*S)}
    g.restore()};
  camera(lerp(760,980,m),lerp(700,560,m),z);soi(-330,.42,2,.35);soi(330,.5,4,.4);soi(0,1.15,0,1);
  // vệt sáng chép chạy dọc sợi
  const u=lerp(-.05,1.1,clamp((t-.2)/(s.d*.82))),px=lerp(-420,2340,u),py=760-u*440+130*sin(u*5);glow(px,py,330,X.quet,.9);box(px-14,py-230,28,460,'#f4ffd0',14);done();
  // nhân vật: enzyme không cần; số
  if(n>0){at(1500,790,-.03,1);tag(0,0,'70',{p:n,size:150,b:'#ff4b3e',r:0,pad:40});done()}
  for(let i=0;i<9;i++){const k=frac(rand(i)+t*.05);g.save();fade(.5);cell(W*k*1.2-100,H*rand(i+2),30+40*rand(i),{c:'#d05a9a',nuc:null,seed:i});g.restore()}vignette(.4,'#1a0538')},
'khong-sao'(s){const t=s.t,a=s.hit('smudge'),b=s.hit('missing dot'),mv=lerp(0,150,s.p);bg('#ffd9a8','#ffb98a','#e88a7a');
  // đường chân trời bằng giấy, chữ in như đồi mực
  const gA=s.on('A smudge',.7,.45,inOut),gB=s.on('a missing dot',.7,.35,inOut),rol=b>-.2?inCubic(clamp((b+.2)/1.3)):0;glow(1450,250,620,'#fff6df',.9);camera(lerp(lerp(1120-60*s.t,760,gA),1500+620*rol,gB)+mv*.2,lerp(lerp(560,800,gA),770,gB),lerp(lerp(1.02+.03*s.t,1.75,gA),1.5,gB));
  g.save();g.translate(-mv*.3,0);at(330,420,0,1.25);box(-150,-250,300,300,'#8a4a9a',30);box(-150,-130,300,180,'#4a2070',30);box(-90,-310,180,70,'#5b2a86',14);box(-120,-220,60,150,'#ffffff44',20);done();at(1560,470,.32,1.25);box(-56,-640,112,700,'#ff8a4a');box(-56,-640,38,700,'#ffae6a');box(20,-640,36,700,'#d9552f');poly([[-56,60],[56,60],[0,190]],'#ffe0b0');done();at(1010,430,0,1);for(let i=0;i<7;i++)box(-230+i*6,-34-i*30,430,26,i%2?'#ffd0b0':'#fff0dc',6);done();g.restore();
  for(let i=0;i<3;i++){hills(400+i*26,['#f3dcb4','#f8e6c2','#fdf0d4'][i],{amp:18+i*6,seed:i+3,n:7})}
  box(-600,470,3200,1100,vgrad(470,1080,'#fff3d8','#f1dbb0'));
  for(let i=0;i<46;i++){const y=480+610*pow(rand(i+2),1.6),k=(y-380)/420,x=-300+2600*rand(i*3);curve(x,y,x+60*k,y-14*k,x+150*k,y+6*k,i%2?'#e6cfa0':'#fff9ea',4*k)}
  // chữ khổng lồ theo phối cảnh
  const chu=(x,y,sx,sy,c,ch)=>{at(x,y,0,sx,sy);g.save();g.transform(1,0,-.35,1,0,0);text(0,0,ch,300,{c,w:900,qa:false});g.restore();done()};
  ['T','G','C','A','A','G','T','C','T','A'].forEach((c,i)=>chu(-160+i*250,528,.42,.17,'#8a6a98',c));['A','C','T','G','A','T','C'].forEach((c,i)=>chu(-120+i*390,672,.84,.42,'#553378',c));
  ['G','A','T'].forEach((c,i)=>chu(260+i*760,915,1.75,.92,X.muc,c));
  // giọt mực rơi, lem
  const x=700,y=885;if(a<0){const k=clamp((a+.65)/.65);if(k>0){at(x,lerp(-160,y-40,inCubic(k)),0,1.5);path('M0-74C30-30 42-8 42 14A42 42 0 0 1-42 14C-42-8-30-30 0-74Z',X.muc);oval(-15,12,9,16,'#8a6ac0',.3);done()}}
  else{const k=elastic(a/1.1);at(x,y,0,k,k*.42);const p=[];for(let i=0;i<22;i++){const q=i/22*TAU,r=190*(.72+.5*rand(i*3)*(i%2));p.push([cos(q)*r,sin(q)*r])}smoothPts(p);fill(X.muc);done();oval(x-60,y-34,52,9,'#6a4aa0');if(a>.45)eyes(x+10,y-4,17,{gap:2.6,look:[.2+.5*sin(t*2),-.5],mood:.7,shut:a<.6?1:undefined});for(let i=0;i<9;i++){const q=rand(i)*PI+PI,v=260+260*rand(i+3),tt=min(a*1.3,.9);const yy=y+sin(q)*v*tt+900*tt*tt;if(yy<y+60)dot(x+cos(q)*v*tt*1.4,yy,20*(1-tt*.5),X.muc)}burst(x,y-30,a,{n:12,r:300,c:X.muc,size:20,dur:.6})}
  // dấu chấm lăn đi mất
  const k=b>-.2?inCubic(clamp((b+.2)/1.3)):0,dx=1430+k*900,rr=66,hop=b>-.9&&b<-.2?-60*sin((b+.9)/.7*PI):0;softShadow(1430,960,90,16,.18);if(k>0)ring(1430,930,0,'#fff');g.save();if(b>-.2){g.setLineDash([16,14]);oval(1430,946,74,28,'#e6cfa0');g.setLineDash([])}g.restore();at(dx,900+hop,0,1);softShadow(0,64,64,12,.3);at(0,0,k*900/rr);dot(0,0,rr,X.muc);oval(-22,-26,18,10,'#8a6ac0',-.6);done();if(k<.6)eyes(0,-6,15,{gap:2.6,look:[.7,b<-.2?-.3:.1],mood:.5});for(const d of[-1,1]){const w=b>-.2?t*22+(d>0?PI:0):0;if(k<=0||k<1)limb(d*18,54,d*22+24*sin(w)*(k>0?1:0),84-max(0,cos(w))*14*(k>0?1:0),18,20,-1,X.muc,9)}done();
  done();vignette(.22,'#8a3a4a')},
'hat-hoi'(s){const R=s.on('It is like',.6,.3,inOut),t0=s.t;if(R<1){const n=s.hit('never picks');bg('#2b1259','#4a2286','#6a2f96');g.save();g.translate(960,540);const kz=lerp(1.0,1.12,s.t/5);g.scale(kz,kz);g.translate(-960,-540);for(let r=0;r<4;r++){box(-100,170+r*230,2200,22,'#20103f');for(let i=0;i<22;i++){const h=40+110*rand(i+r*31);box(-80+i*100,170+r*230-h,84,h,['#ffd9a0','#c9f5b0','#e8dcff','#ff9a7a'][(i+r)%4],4);for(let j=1;j<h/16;j++)box(-80+i*100,170+r*230-j*16,84,3,'#2b125933')}}
    glow(960,560,800,X.quet,.22);const cu=n>0?frac(n*1.25):0;may(960,1330,2.35,{look:n<0?[sin(t0*4)*.8,.75]:[.9*sin(t0*2.2),-.5+.5*cos(t0*2.7)],bong:0,quet:n>0?cu:-1,vui:.9,rung:n>0?.7:0});
    // kính lão
    if(n<.6){const kx=n>0?inCubic(n/.6):0;at(960,625+500*kx,.5*kx);for(const d of[-1,1]){ring(d*193,0,150,'#ff7a3c',18);g.save();fade(.18);dot(d*193,0,142,'#ffffff');g.restore()}curve(-46,-10,0,-46,46,-10,'#ff7a3c',18);done()}
    // tờ giấy cầm ngược, rồi nhả giấy lem lung tung
    if(n<0){giay(960,985+10*sin(t0*3),1.5,PI+.05*sin(t0*2),'tl',{bay:.4})}else for(let i=0;i<8;i++){const q=n-.25-i*.3;if(q<0)continue;const a=-PI/2+(i%2?1:-1)*(.5+.3*rand(i)),d=900*an(q,1.5);giay(960+cos(a)*d*1.2,900+sin(a)*d+240*q*q,.4+1.0*an(q,2),(i%2?1:-1)*q*1.6,'tl',{lem:.8+rand(i),ngon:.6+1.4*rand(i+4),sau:.7+.6*rand(i+8),bay:1})}g.restore();vignette(.35,'#0d0524')}
  if(R<=0)return;g.save();if(R<1){g.beginPath();poly2([[W*(1-R*1.35),0],[W+9,0],[W+9,H],[W*(1-R*1.35)+W*.3,H]]);g.clip()}const t=s.t,a=s.hit('sneezing'),b=s.on('and hoping',.8,.1,inOut),c=s.hit('better cake'),bz=clamp((a+.7)/.7),ne=a>0?exp(-a*5):0;bg('#ffe58a','#ffc94f','#ff9d3c');
  camera(lerp(lerp(900,860,bz),1190,b),lerp(560,590,b),lerp(1.02,1.2,b)+.03*ne);
  // bếp
  stamp('bep',-200,-100,2400,1300,()=>{g.translate(200,100);for(let y=0;y<9;y++)for(let x=0;x<20;x++)box(-200+x*120+2,-100+y*90+2,116,86,(x+y)%2?'#ffd978':'#ffe08c',10);box(-100,150,760,24,'#a8553a',8);for(let i=0;i<7;i++){const h=60+50*rand(i+2);box(-70+i*104,150-h,74,h,['#e8453c','#5fae2c','#fff0d0','#7a45b0','#ff9a56'][i%5],14);box(-60+i*104,132-h,54,20,'#a8553a',6)}
    for(let i=0;i<5;i++){line(860+i*90,90,860+i*90,150,'#7a3a2a',8);if(i%2){oval(860+i*90,196,34,46,'#8a8fb0');}else{box(842+i*90,150,36,90,'#c9cde6',10)}}box(800,82,470,14,'#7a3a2a',7)});
  // lò
  box(1330,330,500,640,'#c8413a',26);box(1330,330,500,110,'#e8625a',26);for(let i=0;i<4;i++)dot(1410+i*112,386,24,'#fff0d0');const mo=smooth((c+.35)/.4);box(1376,476,408,330,'#4a1428',16);if(1){glow(1580,650,300,'#ff9a3c',.5+.2*sin(t*6))}
  // bánh cắm cá
  const up=outBack(clamp((c+.2)/.55));if(up>0){at(1580,lerp(800,650,up)-0,.0,lerp(.7,1.25,up));if(c<4){softShadow(0,96,170,20,.35);box(-170,78,340,18,'#d8dcf0',9);box(-136,-24,272,104,'#e89a5a',18);box(-136,16,272,18,'#fff0d0');path('M-146-10C-150-50 150-50 146-10C140 20 116 0 100 18C84 36 66 0 40 16C14 34-10 0-34 16C-56 32-78 2-100 16C-124 26-142 14-146-10Z','#ff8fb0');at(20,-112,-1.35+.06*sin(t*7));path('M-90 0C-50-46 30-42 60 0C30 42-50 46-90 0Z','#5a9ad0');poly([[50,0],[104,-40],[90,0],[104,40]],'#3f7fb8');eye(-52,-8,13,{look:[0,.4],mood:1});curve(-84,10,-72,16,-60,10,'#1f3a6a',5);done();at(-80,-60,-.25);box(-8,-54,16,60,'#7a45b0',6);path('M-26-60h52l-8-34h-36Z','#d8dcf0');done()}done();smoke(1500,560,{n:7,h:260,w:34,c:'#fff6df',lean:-60})}
  if(mo<1){at(1376,806,0,1,1-mo*.0);g.save();fade(1-mo);box(0,-330,408,330,'#7a2438',16);box(40,-280,328,190,'#ffb45a',14);box(60,-300,288,18,'#fff0d0',9);g.restore();done()}
  box(-400,850,2800,40,'#a8553a',10);box(-400,884,2800,500,'#8a3f2f');for(let i=0;i<9;i++)box(-300+i*320,920,280,260,'#7a3426',14);
  // đầu bếp
  const x=560,y=850,lean=lerp(0,-.2,bz)*(a<0?1:0)+.34*ne;at(x,y,lean);path('M-170 60C-190-140-150-260 0-270C150-260 190-140 170 60Z','#fff6ea');path('M40-264C150-250 190-140 170 60H90C120-60 110-200 40-264Z','#e8d8d0');for(let i=0;i<3;i++)dot(-20,-190+i*70,10,'#c8413a');path('M-80-262C-40-220 40-220 80-262L60-290H-60Z','#c8413a');
    dot(-104,-366,24,'#b9694c');dot(0,-380,112,'#c9785a');path('M-112-400C-120-440 120-440 112-400C90-424-90-424-112-400Z','#3a1c28');box(-104,-500,208,94,'#ffffff',16);for(let i=0;i<5;i++)dot(-88+i*44,-520-14*(i%2),48,i%2?'#fff':'#f3e8f5');box(-104,-436,208,26,'#e8dcec',8);
    const sh=a>-.5&&a<.5?1:blink();eyes(10,-388,18,{gap:3.4,look:b>.5?[.9,.2]:a<-.6?[.3,.6]:[.4,-.4],shut:sh,mood:a>.6?.8:0,bc:'#3a1c28'});path('M4-370C30-372 46-350 34-334C20-324 0-330 0-344Z',mix('#b9694c','#ff5a4a',clamp(bz)));if(ne>.05)oval(26,-306,28,34*ne+10,'#5b1420');else mouth(16,-312,40,{smile:c>0?-.5:bz>0?-.2:.5,open:c>0?.5:bz*.6});if(a>0)for(const d of[-1,1])curve(18+d*8,-324,18+d*60,-340,18+d*70,-316,'#3a1c28',13);else for(const d of[-1,1])curve(18+d*8,-324,18+d*60,-336,18+d*74,-344,'#3a1c28',13);done();
  // hai tay giữ tờ công thức
  const rx=930+22*ne,ry=690,rr=.1+.12*ne;limb(430,660,rx-150,ry+70,190,220,1,'#fff6ea',72);dot(rx-150,ry+70,36,'#c9785a');at(rx,ry,rr,1.12);path('M-150-150Q0-172 150-150L140 160Q0 140-150 160Z','#fff6df');box(-110,-118,150,16,'#c8413a',8);at(80,-76,0,.42);box(-70,-20,140,60,'#e89a5a',12);path('M-76-10C-80-46 80-46 76-10Z','#ff8fb0');done();
    for(let i=0;i<12;i++){const X0=-112+(i%3)*66,Y0=-62+floor(i/3)*48;const f=a>0?an(a-.02*i,2.4):0,fx=X0+f*(260+240*rand(i)),fy=Y0+f*(-220+440*rand(i+5));if(f<.02||rand(i+30)<.55){at(f>0&&rand(i+30)>=.55?fx:X0,Y0,0);box(0,0,48+10*(i%3),12,'#5b2a4a',6);done()}else{g.save();fade(1-f*.6);at(fx,fy,f*6);box(0,0,48,14,'#5b2a4a',6);done();g.restore()}}if(a>0)for(let i=0;i<9;i++)oval(-90+rand(i)*200,-90+rand(i+3)*200,10+10*rand(i),8,alpha('#9ad0c0',.75*an(a,5)));done();limb(690,690,rx+150,ry+90,190,200,-1,'#efe2dc',72);dot(rx+146,ry+90,36,'#c9785a');
  if(a>0&&a<.7)for(let i=0;i<30;i++){const k=outCubic(a/.7),an1=-.5+rand(i)*1.0,d=700*k*(.3+.8*rand(i+4));dot(640+cos(an1)*d,540+sin(an1)*d,11*(1-k)+2,'#e8fff4')}
  done();vignette(.2,'#8a3a1a');g.restore()},
});

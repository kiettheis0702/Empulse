// ===== CẢNH ĐINH (35–37): lối ra, tua bin, tám hạt đổi ba xu
KZ.enter({'loi-ra':{type:'fade',len:.45,c:'#1a0624'},'tua-bin':{type:'zoom',x:960,y:250,len:.7},'tam-ba':{type:'iris',x:960,y:470,len:.55}});
// sảnh trong ty thể: vách nếp gấp cao vút hai bên
function sanh(o={}){const {t=T,sang=1,y=0}=o;bg('#4a1040','#8c1f4c','#e0603f');glow(960,300,900,'#ffb45e',.55*sang);
  for(let l=0;l<3;l++)for(const d of[-1,1])for(let i=0;i<4-l;i++){const x=960+d*(520+l*150+i*230),w=78+l*20,h=1200,c=lay(['#a62c55','#c43a56','#7a1a48'],l),sw=16*sin(t*1.1+i+l*2);g.beginPath();g.moveTo(x-w,-300);g.bezierCurveTo(x-w+sw,200,x-w-sw,700,x-w*.8+sw,1300+l*40);g.lineTo(x+w*.8+sw,1300);g.bezierCurveTo(x+w-sw,700,x+w+sw,200,x+w,-300);g.closePath();fill(dark(c,.28));g.save();g.translate(-d*14,0);g.beginPath();g.moveTo(x-w*.66,-300);g.bezierCurveTo(x-w*.66+sw,200,x-w*.66-sw,700,x-w*.5+sw,1300);g.lineTo(x+w*.5+sw,1300);g.bezierCurveTo(x+w*.66-sw,700,x+w*.66+sw,200,x+w*.66,-300);g.closePath();fill(c);for(let j=0;j<9;j++)dot(x-d*w*.3+sw*.4,-60+j*140,11,alpha(lite(c,.4),.55));g.restore()}}
// tia sét zíc zắc từ (x,y) xuống (u,v)
function tiaSet(x,y,u,v,seed,w,k=1){const n=11,p=[];for(let i=0;i<=n;i++){const q=i/n;p.push([lerp(x,u,q)+(i&&i<n?(rand(seed*13+i)-.5)*210*(1-q*.4):0),lerp(y,v,q)+(i&&i<n?(rand(seed*7+i)-.5)*30:0)])}const m=max(1,floor(n*k+.99));for(const[c,l]of[['#7a6cf0',w*3.4],['#ffe27a',w*1.7],['#fffdf0',w*.8]]){g.save();if(c==='#7a6cf0')fade(.45);g.beginPath();for(let i=0;i<=m;i++)i?g.lineTo(...p[i]):g.moveTo(...p[i]);g.lineJoin='round';pen(c,l);if(k>=1)for(const j of[3,6]){g.beginPath();g.moveTo(...p[j]);const d=j===3?-1:1;g.lineTo(p[j][0]+d*110,p[j][1]+70);g.lineTo(p[j][0]+d*150,p[j][1]+170);g.lineTo(p[j][0]+d*250,p[j][1]+230);pen(c,l*.5)}g.restore()}}
KZ.film({
'tia-set'(s){const n=s.hit('millimeter thin'),e=s.on('as strong as',.55,.35,inOut),b=s.hit('bolt of lightning'),dz=s.on('The electric field',.8,.2,inOut);
  // pha 1: cận cảnh bức tường mỏng, hạt vàng chen chúc phía trên, tĩnh điện nổ lách tách
  const A=()=>{camera(lerp(900,1020,s.p),540,lerp(1.22,1.02,dz),-.06);bg('#1b1050','#3a2a9a');box(-500,560,3000,1200,vgrad(560,1080,'#a8335a','#e8705a'));for(let i=0;i<6;i++)curve(-300,700+i*90,900,650+i*90,2300,720+i*90,alpha('#ffb59c',.16),20);
    for(let r=0;r<4;r++)for(let i=0;i<20;i++){const x=-160+i*118+(r%2)*58+7*sin(s.t*9+i*3+r),y=378-r*112+7*sin(s.t*11+i*2+r);pro(x,y,34);if((i+r)%4===1){eyes(x,y-6,11,{gap:2.3,look:[.1,1],mood:-.7})}}
    mang(560,136,{r:44,x0:-300,x1:2300});
    // thước đo bề dày
    if(n>-.9){const u=outBack(clamp((n+.9)/.5));at(1330,560,0,1);box(-44,-150*u,88,300*u,KEM,12);for(let i=0;i<11;i++)line(-40,-140*u+i*28*u,-40+(i%5?22:40),-140*u+i*28*u,SAN2,6);done();if(n>-.6&&e<.05)tag(1530,560,'5 nm',{size:80,p:clamp((n+.6)*3),b:KEM,c:SAN2})}
    xu(520,860,1.15,{b:2,sh:0,look:[.4,-1],mood:.8,smile:-.1,open:dz>0?.5:.15,lh:[-120,-90],rh:[124,-100],rot:.03*sin(s.t*13),seed:3});
    if(dz>0)for(let i=0;i<7;i++){const f=floor(s.t*8+i*1.7),on=rand(f*3+i)<.55;if(on){const x=120+rand(f+i*5)*1700;g.beginPath();g.moveTo(x,430);for(let j=1;j<6;j++)g.lineTo(x+(rand(f+j*3+i)-.5)*90,430+j*52);pen('#fff6c0',9)}}done()};
  // pha 2: đêm giông thật, đồng xu tí hon cầm ô dưới tia sét
  const B=()=>{camera(960,lerp(600,540,e),lerp(1.12,1,s.p));const fl=b>0?exp(-b*4)+(b>.5?.7*exp(-(b-.5)*5):0):0;bg(mix('#140d3a','#8f80ff',fl*.7),mix('#2c2470','#c9b8ff',fl*.7),mix('#5a3f8a','#ffe9c8',fl*.6));
    for(let l=0;l<3;l++)for(let i=0;i<9;i++){const x=((i*290+l*130+s.t*(12+l*10))%2500)-250;dot(x,40+l*74+22*sin(i*2),150-l*18,mix(lay(['#2a1f5e','#3a2f7e','#4a3f98'],2-l),'#d5c8ff',fl*.35))}
    if(b>-.08){const k=clamp((b+.08)/.12);if(b<.42||b>1.0&&b<1.25)tiaSet(1210,210,1320,850,3,15,k);if(b>.5&&b<.8)tiaSet(520,230,300,820,8,9,1);glow(1320,840,460,'#ffe9a0',.9*fl)}
    hills(800,mix('#2a2468','#6a5ab8',fl*.5),{amp:60,seed:7,n:8});for(let i=0;i<9;i++)tree(80+i*230,850+14*(i%2),.62+.2*rand(i),{c:mix('#1b3f5e','#5fb0a0',fl*.5),seed:i});hills(900,'#1a1448',{amp:30,seed:3,n:9});
    for(let i=0;i<90;i++){const u=frac(rand(i)+s.t*(1.5+rand(i+4))),x=rand(i*3)*2300-150-u*150;line(x,u*1200-80,x-12,u*1200-18,alpha('#b9c4ff',.45),4)}
    // ô san hô
    at(690,905,b>0?.05*sin(s.t*30)*exp(-b*1.5):0);xu(0,-70,.86,{b:2,sh:0,look:[.8,-.7],mood:1,open:b>0?.95:.1,smile:b>0?.6:-.4,rh:[104,-150],lh:[-116,30],seed:3});line(88,-120,88,-420,DONG2,11);path('M-90-380C-70-560 246-560 266-380Q236-404 206-380Q176-404 147-380Q118-404 88-380Q58-404 29-380Q0-404-30-380Q-60-404-90-380Z',SAN);path('M29-380C40-500 70-514 88-514C106-514 136-500 147-380Q118-404 88-380Q58-404 29-380Z',SAN2);done();done()};
  if(e<1)A();if(e>0){clip(()=>{const x=lerp(2200,-400,e);g.moveTo(x+260,-100);g.lineTo(3000,-100);g.lineTo(3000,1300);g.lineTo(x-200,1300);g.closePath()},B);if(e<1){const x=lerp(2200,-400,e);line(x+240,-100,x-185,1300,'#fff6c0',22)}}vignette(.34,'#0d0630')},
'loi-ra'(s){const a=s.hit('a way through'),mo=s.on('a way through',1.1,.35,inOut),l=s.on('it leads to',1.5,.2,inOut),y=s.hit('my favorite machine'),rot=s.t*.5+(y>0?y*y*1.3:0);
  // pha 1: sát lưng xu; pha 2: lùi và ngẩng lên thấy cỗ máy khổng lồ
  camera(lerp(720,960,l),lerp(850,540,l),lerp(2.0,1,l)*(1+.045*clamp((l-.98)*50)*s.on('my favorite machine',2.4,.2,smooth)),lerp(-.03,0,l));sanh({sang:.25+.75*mo});const nang=-330*(1-l);
  // chùm sáng từ khe trên trần
  g.save();fade(.5*mo);poly([[900,60],[1020,60],[1560,1300],[360,1300]],vgrad(60,1200,'#ffe9a8','#ffb45e00'));g.restore();
  // vách màng nằm ngang trên trần, tua bin treo xuống
  g.save();g.beginPath();g.rect(-400,-300,2800,440);g.clip();for(let i=0;i<46;i++){const u=frac(rand(i)+s.t*.05*(1+rand(i+4)));pro(rand(i*3+1)*2100-90,-60+30*sin(i+s.t*2)+u*70,15+6*rand(i))}g.restore();
  at(0,nang);mang(190,92,{ho:[[742,1178]],r:27,x0:-200,x1:2120});tuabin(960,192,1.12,rot,{nap:'het'});done();
  for(let i=0;i<7;i++){const u=frac(i/7+s.t*.5);if(mo>0){g.save();fade(mo*sin(u*PI));pro(960+(i%3-1)*150,lerp(-120,170,u),18);g.restore()}}
  // sàn, bậc đá và đồng xu nhìn từ lưng rồi quay lại
  path('M-300 1010Q400 930 960 985T2300 990V1500H-300Z','#5a1240');path('M-300 1050Q400 976 960 1026T2300 1030V1500H-300Z','#3a0a30');for(let i=0;i<13;i++)oval(80+i*160,1060+18*(i%2),34,9,'#6e1c4c');
  const q=y>0&&y<1.3?1:0;softShadow(700,1012,70,14,.5);xu(700,935,.62,{b:2,sh:0,lung:l<.5||y>1.3?1:0,look:[.6,-1],open:.7,mood:.8,smile:.6,lh:[-126,-70],rh:[130,-90+10*sin(s.t*8)],seed:3});
  if(y>0)for(let i=0;i<9;i++){const u=frac(rand(i)+s.t*.3);spark(960+(rand(i+2)-.5)*900,160+rand(i+5)*640,16*sin(u*PI),'#fff0b8',s.t)}
  done();vignette(.42,'#17041f')},
'tua-bin'(s){const r=s.hit('A real one'),w=s.hit('Protons rush'),h=s.hit('one hundred times'),z=s.on('A real one',.8,.2,inOut),z2=s.on('one hundred times',.7,.35,inOut),v0=max(0,s.t),vw=max(0,w),vh=max(0,h);
  // góc quay: thong thả, tăng khi hạt ùa vào, vù khi nói một trăm vòng
  const rot=v0*.9+vw*vw*.75+vh*vh*2.0,nh=clamp(vh/.9);const sh=shake(h>0?5*nh:0);camera(lerp(lerp(960,930,z),960,z2)+sh[0],lerp(lerp(560,430,z),600,z2)+sh[1],lerp(lerp(1.0,1.62+.05*max(0,r),z),1.06,z2),lerp(lerp(.02,-.13,z),.05,z2));
  // trên màng: hồ hạt vàng; dưới: sảnh ấm
  bg('#2b0f52','#6a1c5a','#b83a50','#ee7a48');box(-600,-600,3200,1010,vgrad(-300,400,'#150a3c','#3a2a9a'));for(let i=0;i<5;i++)curve(-300,-60+i*90,900,-110+i*90+30*sin(s.t+i),2200,-50+i*90,alpha('#8f80ff',.2),20);glow(960,760,820,'#ffb45e',.55);
  for(const d of[-1,1])for(let i=0;i<3;i++){const x=960+d*(620+i*210);path(`M${x-70} 470C${x-60} 800 ${x-90} 1000 ${x-50} 1400H${x+60}C${x+90} 1000 ${x+60} 800 ${x+70} 470Z`,lay(['#8f2450','#a62c55','#7a1a48'],i))}
  for(let i=0;i<70;i++){const x=rand(i*3)*2500-290+18*sin(s.t*1.6+i),y=(rand(i+5)*430-90)+14*sin(s.t*2.2+i*2);pro(x,y,16+7*rand(i+1))}
  mang(440,112,{ho:[[640,1280]],r:33,x0:-420,x1:2340});
  tuabin(960,430,1.36,rot,{nap:'het',bong:1});
  // kênh vào: hạt lao từ hồ xuống bánh xe, rồi vọt ra phía dưới bên kia
  const nap=s.t*(1.1+1.2*clamp(vw))+vw*.6;const sl=w>0?16:9;for(let i=0;i<sl;i++){const u=frac(i/sl+nap*.45);if(u<.42){const q=u/.42;pro(lerp(700,820,inOut(q)),lerp(70,410,q*q),21)}else if(u>.62){const q=(u-.62)/.38;pro(lerp(1120,1250,q),lerp(470,900,q)+60*q*q,21*(1-.4*q));g.save();fade(.35*(1-q));line(lerp(1120,1250,q)-10,lerp(470,900,q)-70,lerp(1120,1250,q),lerp(470,900,q),'#ffe27a',10);g.restore()}}
  // vệt gió khi quay nhanh
  if(nh>0)for(let i=0;i<9;i++){const a=rot*1.0+i*.7;g.save();fade(nh*.65);g.beginPath();g.ellipse(960,330+i*26,(190+8*(i%3)),40,0,a%TAU,a%TAU+1.1);pen(i%2?'#fff0b8':'#ffffff',7);g.restore()}
  // xu nhỏ bám mép màng xem, tóc hạt bay ngược
  xu(1480,300,.86,{b:2,sh:0,look:[-.9,.4],open:h>0?.95:r>0?.5:.3,smile:.8,mood:.8,lh:[-130,-60],rh:[120,-110],rot:h>0?.1+.05*sin(s.t*20):.03*sin(s.t*3),seed:4});
  // coin mới rơi ra dưới đáy khi máy chạy
  if(w>0)for(let i=0;i<4;i++){const u=frac(w*.55+i/4);if(w*.55+i/4<1&&i>0)continue;xn(960+(i%2?1:-1)*lerp(90,340,u),lerp(960,1040,u)-90*sin(u*PI)+u*u*260,38,3,1,u*6,1,1)}
  done();if(h>-.15){tag(1530,860,'100 × / s',{size:84,p:clamp((h+.15)*2.6),b:MAN,c:VANG})}vignette(.34,'#17041f')},
'tam-ba'(s){const n8=s.hit('eight protons'),f=s.hit('one full turn'),c3=s.hit('makes three'),t0=s.at('eight protons'),t1=s.at('one full turn')+.75,p1=clamp((s.t-t0+.1)/(t1-t0+.1)),p2=clamp((s.t-t1)/Math.max(.6,s.d-t1)),v=p1+p2*1.0,ang=v*TAU;
  // nhìn thẳng từ trên màng xuống, quanh trục
  const z=s.on('every full turn',.9,.3,inOut);camera(960,540,lerp(1.16,.98,z),.10*s.p-.05);bg('#7c1641');
  for(let r=11;r>=0;r--){const R=330+r*78,n=floor(R*TAU/80);for(let i=0;i<n;i++){const a=i/n*TAU+r*.37,x=960+cos(a)*R,y=540+sin(a)*R;if(x<-90||x>2010||y<-90||y>1170)continue;dot(x+5,y+7,36,'#5e0f35');dot(x,y,35,(i+r)%5?'#a02350':'#b93458');dot(x-8,y-9,18,(i+r)%5?'#c43f5c':'#e8705a')}}
  dot(960,540,318,'#4a0c2e');glow(960,540,460,'#ffb45e',.75);
  // ba khoang bên dưới, lộ quanh bánh xe
  for(let i=0;i<6;i++){const a=i/6*TAU+PI/6;at(960+cos(a)*150,540+sin(a)*150,a);oval(0,0,158,104,dark(i%2?NGOC2:SAN2,.3));oval(-6,-6,144,92,i%2?NGOC2:'#c23552');done()}
  // bánh xe 8 múi quay
  at(966,552,ang);for(let k=0;k<8;k++){const a=k/8*TAU-PI/2;dot(cos(a)*176,sin(a)*176,70,'#2a062080')}done();
  at(960,540,ang);for(let k=0;k<8;k++){const a=k/8*TAU-PI/2,c=k%2?SAN:'#ff8a5c';dot(cos(a)*176,sin(a)*176,72,dark(c,.4));dot(cos(a)*174,sin(a)*174,64,c);dot(cos(a)*170,sin(a)*170,40,dark(c,.35))}done();
  dot(960,540,126,dark(DONG2,.35));dot(958,537,116,DONG);at(960,540,ang);path('M-46-70Q60-92 70 0Q60 92-46 70Q-84 0-46-70Z','#ffd07a');path('M-34-46Q36-60 44 0Q36 60-34 46Q-56 0-34-46Z','#fff0c4');box(62,-13,58,26,'#c98a3a',10);done();
  // vách kênh đứng yên (stator)
  path('M1130 330C1230 250 1350 330 1370 470C1390 620 1330 760 1220 780C1180 740 1250 640 1242 540C1236 440 1170 400 1130 330Z',dark(NGOC2,.35));path('M1144 330C1232 262 1338 336 1356 470C1374 612 1320 744 1224 766C1196 730 1262 640 1254 540C1248 440 1184 396 1144 330Z',NGOC);for(let i=0;i<5;i++)dot(1290+14*sin(i),370+i*82,17,NGOC4);
  // hạt k nhảy vào múi k khi múi đi ngang cửa vào (góc 0), đi hết một vòng rồi ra
  const cua=-.42;for(let k=0;k<16;k++){const vao=k/8+.0,e=v-vao;if(e<-.16||e>1.05)continue;const goc=u=>cua+u*TAU;if(e<0){const q=clamp((e+.16)/.16);pro(lerp(1640,960+cos(cua)*176,inCubic(q)),lerp(250,540+sin(cua)*176,q)-40*sin(q*PI),34)}else if(e<.93){const a=goc(e);pro(960+cos(a)*176,540+sin(a)*176,33)}else{const q=(e-.93)/.12,a=goc(.93);g.save();fade(1-q);pro(960+cos(a)*lerp(176,120,q),540+sin(a)*lerp(176,120,q),33*(1-.7*q));g.restore()}}
  for(let i=0;i<10;i++)pro(1660+rand(i)*210+14*sin(s.t*2+i),90+rand(i+4)*340+14*cos(s.t*2.3+i),26);
  // bộ đếm 1..8
  if(n8>.02&&z<.45){const n=clamp(floor(p1*8-1e-6)+1,1,8),u=clamp((n8+.1)*4)*(1-z);at(330,540,0,outBack(u)||.01);dot(6,10,150,'#2a062099');dot(0,0,146,KEM);dot(0,0,126,VANG);text(0,6,String(p1>0?n:1),190,{c:SAN2,w:900});done()}
  // ba xu mới bật ra
  for(let i=0;i<3;i++){const e=c3-i*.26;if(e<0)continue;const a=[PI*.98,PI*.72,PI*1.24][i],q=outBack(clamp(e/.55)),R=lerp(120,[690,640,640][i],q);burst(960+cos(a)*400,540+sin(a)*400,e,{n:12,r:200,size:15,dur:.5,seed:i,c:[VANG,KEM]});glow(960+cos(a)*R,560+sin(a)*R*.86,250,'#ffd98f',.6);xu(960+cos(a)*R,560+sin(a)*R*.86,.95*clamp(e*5),{look:[.7,0],open:.8,smile:.9,mood:-.2,rot:(1-q)*4,lh:[-120,-100],rh:[120,-100],seed:i+2,t:s.t+i*.3})}
  if(f>0&&f<.9)shock(960,540,f,{r:420,c:VANG,dur:.6,w:18});done();vignette(.35,'#2a0620')},
});

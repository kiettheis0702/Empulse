// ===== CHƯƠNG 1: nửa đêm. Phố thành biển, thư thành thuyền
const troiDem=(y=700,o={})=>{bg(...(o.c||['#0d0c3c','#1d1870','#3b2f9e','#7a4fb0']));stars({n:120,seed:o.seed||4,a:.8});};
KZ.film({
'mot-o-sang'(s){const a=s.at('It is past'),b=s.at('except for you'),c=s.at('And me'),k1=inOut((s.t-.9)/(b-.9)),k2=inOut((s.t-b+.1)/(c-b+.5)),z=lerp(lerp(4.3,1.02,k1),.74,k2),cx=lerp(960,lerp(1000,1120,1),k2),cy=lerp(lerp(262,470,k1),500,k2);
  bg('#0b0a36','#191566','#3b2c94');stars({n:90});
  camera(cx,cy,z);pho('a',1180,{c:'#1a1662',h:620,n:18,a:.9});box(-900,1180,3800,900,'#120f48');
  const x0=155,y0=-560,tat=(i,j)=>lerp(.9,b-.7,rand(i*3.1+j*7.7)),cb=(i,j)=>i===3&&j===3;
  matNha(x0,y0,7,8,{skip:cb,onF:(i,j)=>rand(i*17+j*5)<.42?1-seg(s.t,tat(i,j),tat(i,j)+.14):0});
  box(155+3*230+48-34,190+42+144+10,134+68,16,'#6a5fe0',5);
  // ô của bạn
  const X=893,Y=232,w=134,h=144;glow(960,304,330,Q.den,.5);box(X-9,Y-9,w+18,h+18,'#6a60dc',5);clip(()=>g.rect(X,Y,w,h),()=>{box(X,Y,w,h,vgrad(Y,Y+h,'#fff0b8','#ffcf62','#ff9d4d'));box(X,Y+74,w,3,'#e88a45');for(let i=0;i<6;i++)box(X+9+i*8,Y+74-22-6*rand(i),6.5,22+6*rand(i),[Q.hong,Q.ngoc,'#8a5bd6','#e8734a'][i%4]);line(X+107,Y,X+107,Y+22,'#a8523f',1.6);poly([[X+92,Y+38],[X+100,Y+20],[X+114,Y+20],[X+122,Y+38]],'#c23a6e');dot(X+107,Y+39,4.5,'#fffbe6');
    const n=s.on('except for you',.5);ng(0,960,Y+h+48,.42,{men:Q.hong,look:[lerp(-.6,.5,n),lerp(.5,.1,n)],lid:.25*(1-n),bong:0,chan:0,lh:[-10,-54],rh:[24,-56]});at(964,Y+h-32,0,.36);box(-20,-20,40,42,Q.ngoc,8);ring(24,0,12,Q.ngoc,7,-1.4,1.4);for(let i=0;i<2;i++)curve(-8+i*14,-26,-16+i*14+8*sin(T*2+i),-46,-6+i*14,-64,'#ffffffaa',5);done();
    for(const q of[0,1]){const xx=q?X+w:X,d=q?-1:1;g.beginPath();g.moveTo(xx,Y);g.lineTo(xx+d*30,Y);g.quadraticCurveTo(xx+d*26,Y+70,xx+d*12,Y+h);g.lineTo(xx,Y+h);fill('#e4567d');line(xx+d*15,Y,xx+d*7,Y+h,'#b83d6a',2)}});
  line(960,Y,960,Y+52,'#6a60dc',5);line(X,Y+52,X+w,Y+52,'#6a60dc',5);box(X-18,Y+h+5,w+36,12,'#8a80f0',4);for(let i=0;i<3;i++){box(X+6+i*46,Y+h-9,26,16,'#c9634c',3);oval(X+19+i*46,Y+h-14,17,12,i%2?'#2fa08e':'#25857d')}
  done();
  if(k2>0){const q=outCubic(k2),z2=lerp(1.5,1,q),d=s.on('And me',.25);at(960,540,0,z2);const am=mix('#17134f','#7a3a54',d);g.beginPath();g.rect(-1400,-1000,2800,2000);g.roundRect(-740,-470,1320,840,18);g.save();g.beginPath();g.rect(-1400,-1000,2800,2000);g.roundRect(-740,-470,1320,840,18);g.fillStyle=hgrad(-900,960,am,mix('#1d185f','#c4604f',d));g.fill('evenodd');g.restore();g.beginPath();g.roundRect(-740,-470,1320,840,18);pen(mix('#2a2470','#ffb35c',d),18);line(-80,-470,-80,370,mix('#2a2470','#e8834f',d),14);box(-800,366,1440,40,mix('#322b85','#ffb35c',d),8);box(-800,406,1440,200,mix('#120f45','#5e2a4a',d));
    if(d>0)glow(660,40,620,Q.den,.55*d);at(640,366);box(-70,-18,140,20,mix('#1a1555','#6b3338',d),8);line(0,-18,0,-190,mix('#1a1555','#8a4a3c',d),16);path('M-120-180L-70-330H70L120-180Z',mix('#2a2470','#ffcf62',d));if(d>0){path('M-120-180L-70-330H-20L-40-180Z',alpha('#fff0b8',.6*d));oval(0,-178,110,14,'#fff6cf')}done();
    ng(1,250,860,3,{back:1,bong:0,chan:0,c:d>.5?{}:{da:'#3a2a6a',toc:'#0f0b38',ao:'#2a2470'},hd:-.08+.02*sin(T),lh:[-70,14],rh:[70,14]});done()}
  vignette(.3)},

'viet-thu'(s){const c=s.at('I only know'),k=inOut((s.t-c+.75)/1.0);camera(lerp(830,1420,k)+10*sin(T*.4),lerp(560,500,k),lerp(1.08,1.6,k),-.03);
  box(-300,-300,2700,1800,'#5a2747');for(let i=0;i<9;i++){box(-300,-300+i*200,2700,8,'#47193b');for(let q=0;q<5;q++){const X=rand(i*7+q)*2300-200;curve(X,-220+i*200+60*rand(q+i),X+130,-230+i*200+60*rand(q+i),X+260,-214+i*200+60*rand(q+i),'#6e3352',7)}}glow(980,300,1150,Q.den,.55);glow(980,300,560,'#fff0b0',.35);
  // đồ trên bàn
  at(330,250);dot(14,22,122,'#2a0c2a66');dot(0,0,118,Q.ngoc);dot(0,0,100,'#17857f');dot(0,0,88,'#5e2b2e');ring(0,0,60,'#7d4138',6,T*.5,T*.5+2);ring(0,0,34,'#8f5042',5,T*.5+2,T*.5+4.6);box(100,-20,74,40,Q.ngoc,18);done();
  at(300,880,.2);dot(8,14,104,'#2a0c2a66');dot(0,0,100,'#c9634c');dot(0,0,82,'#3a1f3a');for(let i=0;i<12;i++){at(0,0,i*TAU/12+.05*sin(T));path('M0 0Q-26-52 0-108Q26-52 0 0',i%2?'#3fae93':'#2b8d80');done()}for(let i=0;i<7;i++){at(0,0,i*TAU/7+.2);path('M0 0Q-18-34 0-64Q18-34 0 0','#6cc9a8');done()}done();
  at(1010,30,.5);box(-64,-190,128,240,'#1d1450',18);box(-54,-178,108,200,'#30237a',10);done();
  // tờ thư
  at(820,610,-.05);box(-318,-404,660,860,'#2a0c2a55',10);box(-330,-420,660,860,Q.kem,8);poly([[330,440],[330,360],[250,440]],Q.kem2);for(let i=0;i<9;i++)line(-270,-250+i*78,270,-250+i*78,'#e6d3b4',3);
  const q=clamp((s.t+1.6)/(c+.6)),L=6.2*q,li=min(6,floor(L));let tip=[0,0];for(let i=0;i<=li;i++){const p=i<li?1:frac(L),w=i===0?240:i===6?300:540-70*rand(i);tip=chuViet(-270,-262+i*78,w,p,i+2,'#4a3a8c',7)}done();
  // phong bì
  at(1440,520,.07);phongBi(12,0,1.62,0,{c:'#fff2d8',mo:0,sap:0});done();at(1440,520,.07,1.62);box(-150,-96,300,192,Q.kem,12);box(-150,60,300,36,'#f0dcbc',12);box(84,-78,48,56,Q.hong,4);dot(108,-50,15,'#ffd9e2');for(let i=0;i<3;i++)line(-126,-62+i*13,-60-10*i,-62+i*13,'#c9b2d8',4);
  const p=s.on('I only know',.2),v=s.on('your window',.3),z=clamp((s.t-c)/1.1),R=[[-30,-24],[50,-24],[50,60],[-30,60],[-30,-24]];if(v>0){box(-30,-24,80,84,alpha(Q.den,v));glow(10,18,120*v,Q.den,.7*v)}
  const D=(pts,u)=>{const n=pts.length-1,m=clamp(u)*n;let e=pts[0];g.beginPath();g.moveTo(...pts[0]);for(let i=0;i<n&&i<m;i++){const f=min(1,m-i);e=[lerp(pts[i][0],pts[i+1][0],f),lerp(pts[i][1],pts[i+1][1],f)];g.lineTo(...e)}pen('#4a3a8c',6);return e};let e=[-30,-24];if(z>0){e=D(R,z*1.5);if(z>.67)e=D([[10,-24],[10,60]],(z-.67)*6);if(z>.84)e=D([[-30,12],[50,12]],(z-.84)*6.4)}done();
  const f=inOut((s.t-c+.7)/.65),ax=820+tip[0]*cos(.05)+tip[1]*sin(.05),ay=610-tip[0]*sin(.05)+tip[1]*cos(.05),bx=1440+(e[0]*cos(.07)-e[1]*sin(.07))*1.62,by=520+(e[0]*sin(.07)+e[1]*cos(.07))*1.62;tayViet(lerp(ax,bx,f),lerp(ay,by,f)-90*sin(f*PI),1,0);done();
  poly([[-20,-20],[620,-20],[-20,330]],'#1a0a3055');vignette(.32,'#2a0824')},

'duong-thanh-bien'(s){const b=s.at('But at this hour'),o=s.at('feel like an ocean')-.35;
  if(s.t<o){const f=seg(s.t,b-.1,o+.3),z=lerp(1.12,.86,inOut(s.t/o));camera(960,540,z,.02*sin(T*.3));box(-600,-600,3200,2300,mix('#28226f','#1c3fae',f));
    if(f<1){save();fade(1-f);for(let i=0;i<70;i++)oval(ab(430,1490,i),ab(-300,1400,i+99),ab(4,16,i),4,'#352e88');dot(700,980,54,'#1d1858');ring(700,980,42,'#3d359a',6);for(let i=-3;i<4;i++)line(664,980+i*11,736,980+i*11,'#3d359a',4);done()}
    if(f>0)for(let i=0;i<24;i++){const y=-260+i*72;save();fade(f*.55);g.beginPath();for(let x=300;x<=1640;x+=40)g.lineTo(x,y+22*sin(x*.011+T*1.7+i*1.3)*f);pen(i%3?'#4d74e6':'#83b7ff',i%3?6:9);done()}
    for(let i=0;i<9;i++){const X=520+i*110;g.beginPath();for(let q=0;q<=12;q++)g.lineTo(X+f*46*sin(q*.75+T*2.2+i*.8),390+q*25);for(let q=12;q>=0;q--)g.lineTo(X+58-f*30+f*46*sin(q*.75+T*2.2+i*.8),390+q*25);g.closePath();fill(mix('#f4e9ff','#9fd0ff',f))}
    // dấu chân đi từ bên này sang bên kia
    const n=9,m=clamp((s.t-s.at('I could cross')+.1)/(b-s.at('I could cross')-.2))*n;for(let i=0;i<n;i++){const u=clamp(m-i);if(u<=0)continue;save();fade((1-f)*min(1,u*3));const X=1400-i*102,Y=540+(i%2?34:-34);at(X,Y,-PI/2+.1*(i%2?1:-1),outBack(u*2));oval(0,-12,16,25,Q.den);oval(0,24,12,13,Q.den);done();done()}
    const d=f*130;for(const q of[0,1]){save();g.translate(q?d:-d,0);maiNha(q?1470:-620,-560,1070,1000,{seed:q?5:9,c:'#3c35ab'});maiNha(q?1470:-620,500,1070,1100,{seed:q?21:33,c:'#332c98'});done()}
    // ánh đèn hai ô cửa đổ ra vỉa hè
    glow(450-d,540,280,Q.den,.7);glow(1470+d,540,280,Q.den,.7);box(396-d,470,66,140,'#ffe08a',6);box(1458+d,470,66,140,'#ffe08a',6);line(429-d,470,429-d,610,'#e8934a',7);line(1491+d,470,1491+d,610,'#e8934a',7);
    for(const [cx2,cy2,cc,rr] of[[640,140,Q.hong,0],[1270,930,Q.ngoc,PI]]){at(cx2,cy2,rr);box(-118,-56,250,124,'#0a0a3066',34);box(-125,-62,250,124,cc,34);box(-125,-62,250,20,lite(cc,.25),12);path('M-62-50Q-84 0-62 50L-30 42V-42Z','#1a1860');path('M72-50Q96 0 72 50L40 42V-42Z','#1a1860');box(-26,-46,62,92,dark(cc,.12),12);for(const d of[-1,1])oval(118,d*40,8,14,'#fff2c0');done()}
    
    done();const t2=s.on('twenty seconds',.4)*(1-seg(s.t,b+.1,b+.5));if(t2>0)tag(960,170,'20 s',{p:t2,size:64,b:Q.hong})}
  else{const u=clamp((s.t-o)/(s.d-o)),e=inOut(u*1.1);bg('#100e48','#2b2388','#6a48b8','#ff8fa3');stars({n:110});camera(960,560,lerp(1.12,1,e));trang(1180,230,74);pho('xa',610,{c:'#4a3aa6',h:120,n:20,lit:.05,a:.35});
    const L=lerp(560,250,e),R=lerp(1370,1690,e),sc=lerp(.92,.56,e);
    bien(600,{vat:(i,yy,A,f)=>{if(i===0){khoiNha(L,668,sc,{da:1,c:'#3f37b0'});khoiNha(R,668,sc*.96,{da:1,o1:[1,3],c:'#4438a4',seed:7})}if(i===1){vet(L-12*sc,700,240,Q.den,.8,60);vet(R-60*sc,700,240,Q.den,.8,60);vet(1180,690,260,'#ffe9b0',.35,90)}}});
    // sóng tiền cảnh
    for(let i=0;i<2;i++){g.beginPath();g.moveTo(-100,1200);for(let x=-100;x<=2020;x+=30)g.lineTo(x,960+i*74+40*sin(x*.005-T*1.3+i*2)+12*sin(x*.017+T*2));g.lineTo(2020,1200);g.closePath();fill(i?'#0c1048':'#141c6e');g.beginPath();for(let x=-100;x<=2020;x+=30)g.lineTo(x,966+i*74+40*sin(x*.005-T*1.3+i*2)+12*sin(x*.017+T*2));pen('#7fb4ff66',6)}done()}vignette(.25)},

'gap-thuyen'(s){const f=s.at('I fold'),n=s.at('I set it'),h=s.at('and I hope');bg('#0f0d42','#241d7d','#5a3fae','#e0709e');stars({n:80,seed:9});
  if(s.t<n-.15){trang(1440,250,120);pho('b',900,{c:'#2c2488',h:360,n:12,lit:.16,seed:8});camera(960,540,lerp(1,1.08,s.t/n));bien(860,{c:['#3a35b4','#262a9a','#171d74','#10154f']});
    const f0=.55,q=clamp((s.t-f0)/(n-f0-.2))*3.15,a=inOut(q),b2=inOut(q-1),c2=inOut(q-2),by=8*sin(T*1.8);at(900,430+by,-.05+.05*sin(T*1.2),1.35);glow(0,0,420,Q.den,.4);softShadow(0,380,200,22,.2);
    // a: gập đôi · b: hai góc gập vào · c: mở ra thành thuyền
    if(c2<=0){const H2=lerp(280,140,a);box(-200,-H2+(a*140),400,H2*2-a*0-(a*0),Q.kem,4);if(a<1){for(let i=0;i<8;i++)chuViet(-160,lerp(-230,-30,a)+i*lerp(58,30,a),i%4===3?190:320,1,i+2,'#5a4a9c',6)}else{for(let i=0;i<4;i++)chuViet(-160,30+i*60,310,1,i+3,'#8d80c0',5)}
      if(a>0&&a<1){const k=cos(a*PI);at(0,-H2+a*140,0,1,k);box(-200,0,400,140,k>0?'#fffaf0':'#e8cfae');done()}line(-200,-H2+a*140,200,-H2+a*140,'#d9bd98',5);
      if(b2>0){for(const d of[-1,1]){const y0=0;poly([[d*201,y0-6],[d*201,y0+202*b2],[d*(200-200*b2),y0-6]],'#3a2f9a');const px=d*lerp(200,2,b2),py=lerp(0,200,b2);poly([[d*2+d*198*(1-b2),0],[px,py],[d*200,200*b2]],b2>.5?'#f3dfc0':'#fffaf0');line(d*2+d*198*(1-b2),0,d*200,200*b2,'#d9bd98',4)}}}
    else{const v=c2;poly([[0,lerp(0,-150,v)],[lerp(-200,-92,v),lerp(200,-10,v)],[lerp(200,92,v),lerp(200,-10,v)]],'#f0dcbc');poly([[0,lerp(0,-150,v)],[0,lerp(200,-10,v)],[lerp(200,92,v),lerp(200,-10,v)]],'#dcc19c');poly([[lerp(-200,-176,v),lerp(200,-30,v)],[lerp(-200,-104,v),lerp(280,62,v)],[lerp(200,104,v),lerp(280,62,v)],[lerp(200,176,v),lerp(200,-30,v)],[0,lerp(200,-2,v)]],Q.kem);poly([[0,lerp(200,-2,v)],[lerp(200,176,v),lerp(200,-30,v)],[lerp(200,104,v),lerp(280,62,v)],[0,lerp(280,62,v)]],'#e8cfae')}
    done();for(let i=0;i<5;i++)if(q>i*.62)burst(900+(i%2?120:-120),430,s.t-(f0+i*.62*(n-f0)/3.2),{n:7,r:130,size:7,dur:.5,c:['#fff3c0'],seed:i});done()}
  else{const u=s.t-n+.15,w=clamp(u/(s.d-n));camera(lerp(1020,1000,w),lerp(640,560,inOut(w)),lerp(1.55,1.02,inOut(w)));trang(1500,240,96);pho('c',640,{c:'#3a2f9c',h:210,n:18,lit:.14,a:.75,seed:12});const X=lerp(700,1010,w),drop=min(1,u/.35),yy=lerp(470,744,inCubic(drop));
    bien(640,{vat:(i,y,A,f)=>{if(i===0){khoiNha(1650,700,.62,{da:1,c:'#4438a4'});}if(i===1){vet(1640,720,240,Q.den,.8,60)}if(i===2){const Y=drop<1?yy:songY(X+680,744,{amp:18,f:.8})-14;vet(X+40,Y+60,190,Q.den,.7,120);thuyen(X,Y,1.05,.06*sin(T*1.5));const dk=s.on('and I hope',.7,.3);if(dk>0)at(X,Y,.06*sin(T*1.5),1.05),dom(lerp(-420,104,outCubic(dk)),lerp(-420,-86,inOut(dk)),.44,{fly:dk<1?1:0,dir:dk<1?1:1,look:[.6,.1],glow:1}),done();
        for(let q=0;q<3;q++){const r=(u-.3-q*.35)*180;if(r>0&&r<420){save();fade((1-r/420)*.7);g.beginPath();g.ellipse(X,Y+58,r+120,(r+120)*.13,0,0,TAU);pen('#bfe0ff',6);done()}}}}});burst(X,760,u-.32,{n:18,r:230,size:12,dur:.8,c:['#cfe8ff','#8fc3ff'],grav:180});done()}
  vignette(.22)},

'cau-hoi'(s){const h=s.at('Why does it hurt'),k=inOut((s.t-h+.4)/2.2),cy=lerp(400,1668,k);bg('#0a1350','#0a1350');camera(lerp(960,1056,k)+20*sin(T*.4)*(1-k),cy,lerp(1,2.5,k)*(1+.34*inOut((s.t-h-1.2)/(s.d-h-1))),.05*inOut((s.t-h-1.2)/(s.d-h-1)));
  box(-300,-300,2600,2700,vgrad(-200,2200,'#6fd0ff','#2f8fe0','#2356b8','#17307f','#0d1a56'));
  // mặt nước nhìn từ dưới
  for(let i=0;i<16;i++){const a=i/16*TAU;save();fade(.32);oval(960+cos(a+T*.1)*(300+260*rand(i)),-60+sin(a+T*.13)*70,150+90*rand(i+3),16+12*rand(i),'#e6faff',.1*sin(i));done()}
  for(let i=0;i<6;i++){const X=960+(i-2.5)*230+40*sin(T*.4+i);save();fade(.14+.05*sin(T+i));poly([[X-40,-80],[X+40,-80],[X+(i-2.5)*170+150,1500],[X+(i-2.5)*170-150,1500]],vgrad(-80,1500,'#ffffff','#ffffff00'));done()}
  // đáy thuyền
  at(960+30*sin(T*.7),150+12*sin(T*1.4),.05*sin(T*1.1),1.7);glow(0,-10,420,Q.den,.6);oval(0,0,176,56,'#c9a882');path('M-176 0Q0-42 176 0Q0 100-176 0Z','#fff0d2');path('M0-10L0 66Q110 48 176 0Q90-20 0-10Z','#e0c39c');line(-176,0,176,0,'#b8946e',5);for(let i=0;i<3;i++)chuViet(-104+i*14,14+i*13,90,1,i+3,'#8d7bb066',4);done();
  for(let i=0;i<7;i++){const X=frac(rand(i)+T*.02*(1+rand(i+4)))*2300-190;fish(X,560+i*92+20*sin(T+i),.5+.35*rand(i+2),{c:i%2?'#7fd8ff':'#ffb0c0',f:i%2?'#4aa6ea':Q.hong,seed:i})}
  bubbles(16,{x0:300,w:1400,t:T});
  // con phố chìm
  save();g.translate(0,0);pho('chim',1960,{c:'#1a3a8c',h:520,n:12,lit:0,seed:14,a:.55});const st=1980;box(-300,st,2600,500,'#0b1748');for(let i=0;i<12;i++)box(-200+i*200,st+46,110,14,'#2b4aa8',4);
  matNha(560,1150,4,4,{cw:200,ch:208,c:'#1c3f98',skip:(i,j)=>i===2&&j===2});for(const X of[330,1590]){line(X,st,X,st-340,'#112560',16);curve(X,st-340,X+10,st-400,X+70,st-390,'#112560',14);oval(X+80,st-380,34,14,'#2f57b8')}
  for(let i=0;i<9;i++){const X=[120,220,420,470,1440,1500,1700,1800,1880][i],hh=130+150*rand(i);g.beginPath();g.moveTo(X,st+10);for(let q=1;q<8;q++)g.lineTo(X+q*3*sin(T*1.2+q*.7+i),st-q*hh/7);pen(i%2?'#1f8f94':'#177079',20)}
  const X=1008,Y=1608,w=104,hh=102;glow(1060,1660,460,Q.den,.6);box(X-8,Y-8,w+16,hh+16,'#4f7ae0',5);clip(()=>g.rect(X,Y,w,hh),()=>{box(X,Y,w,hh,vgrad(Y,Y+hh,'#ffe9a8','#ffb95c'));const p=.5+.5*sin(T*3.2);ng(0,1052,Y+hh-10,.27,{pose:'san',bong:0,mood:.9,smile:-.3,lid:.4,look:[-.4,.5]});glow(1052,Y+hh-32,24+22*p,Q.hong,s.on('hurt',.4)*.9)});line(X+w/2,Y,X+w/2,Y+hh,'#4f7ae0',4);box(X-16,Y+hh+5,w+32,10,'#6f98f5',4);const pu=s.hit('hurt');if(pu>0)for(let i=0;i<8;i++){const r=(pu-i*.75);if(r>0&&r<2.4){save();fade(max(0,1-r/2.4)*.8);ring(1060,1660,80+r*110,Q.hong2,5);done()}}done();done();
  vignette(.35,'#050d3a')},

'bi-mat'(s){const k=s.at('Please do not'),v=s.at('I am across'),up=inOut((s.t-v+.35)/.9);bg('#110f48','#2a2288','#5e44b4','#f08aa0');stars({n:80,seed:12});camera(lerp(960,1291,up),lerp(560,186,up),lerp(1.06,17,up*up),.012*sin(T*1.3)*(1-up));
  trang(420,170,70);bien(420,{amp:9,vat:(i)=>{if(i===0){khoiNha(1290,474,.62,{da:1,c:'#4539a8',o1:[2,2]});if(up>.3){const X=1290-2,Y=474-.62*70-.62*580+.62*(22+140)+12}}if(i===1)vet(1286,500,190,Q.den,.8,56)}});
  if(up>.02){const X=1278,Y=171.5,a=sin(T*6);clip(()=>g.rect(X,Y,24,27.4),()=>{box(X,Y,24,28,vgrad(Y,Y+28,'#fff0b8','#ffcf62','#ff9d4d'));box(X,Y+13,8,1,'#c96a3a');for(let i=0;i<4;i++)box(X+1+i*1.6,Y+9.5,1.3,3.5,[Q.hong,Q.ngoc,'#8a5bd6','#e8734a'][i]);line(X+20,Y,X+20,Y+5,'#a8523f',.4);poly([[X+17,Y+8],[X+18.6,Y+5],[X+21.4,Y+5],[X+23,Y+8]],'#c23a6e');ng(1,X+11.5,Y+35,.074,{bong:0,chan:0,smile:.8,look:[-.3,.1],rh:[96+16*a,-196],lh:[-44,-20]});for(const q of[0,1]){const z=q?-1:1,xx=q?X+24:X;poly([[xx,Y],[xx+z*3.6,Y],[xx+z*2,Y+27.4],[xx,Y+27.4]],'#e4567d')}});line(X,Y+8,X+24,Y+8,'#5a50cc',.9);box(X-2.4,Y+27.6,28.8,2.2,'#8a80f0',.6);for(let i=0;i<2;i++){box(X+2+i*15,Y+25,4.4,3,'#c9634c',.5);oval(X+4.2+i*15,Y+24.4,3,2.2,'#2fa08e')}}
  // lòng thuyền giấy
  const by=10*sin(T*1.3);save();g.translate(0,by);path('M-200 560L960 800L2120 560V1300H-200Z','#caa67e');path('M-200 560L960 800V1300H-200Z','#b88f6b');poly([[-200,470],[300,520],[960,800],[960,850],[-200,600]],Q.kem);poly([[2120,470],[1620,520],[960,800],[960,850],[2120,600]],'#ecd4b0');path('M160 1100L960 830L1760 1100Z','#e6caa2');path('M960 830L1760 1100H960Z','#d6b78e');for(let i=0;i<4;i++){chuViet(330+i*70,1016-i*36+0,330,1,i+6,'#9a86b0',8)}
  const p=s.on('Please',.7,.4),l=inOut((s.t-s.at('I cannot stop')-.1)/.6),cay=p*(1-l),cat=inOut((s.t-.5)/1.7),fx=lerp(1290,1010,p)+l*170,fy=lerp(250,748,p)-l*300+6*sin(T*16)*cay;
  dom(640,742,1.18,{fly:0,look:cay>.3?[.8,.1]:[.4,0],glow:1,mood:cay>.4?-.5:0,smile:cay>.4?0:.8,rh:cay>.2?[150,26+20*sin(T*14)*cay]:[lerp(140,120,cat),lerp(-30,60,cat)]});glow(980,850,320,Q.den,.35);
  phongBi(lerp(1010,990,cat),lerp(700,880,cat),lerp(1.7,1.25,cat),lerp(.12,-.05,cat)+.03*sin(T*2)+.05*cay*sin(T*20),{mo:.12*cay});
  // ngón tay tò mò
  if(p>0&&l<1){at(fx+40,fy-20,-.5);path('M-44 90Q-52 150 0 156Q52 150 44 90L84-1500H-84Z','#eda57b');path('M10 155Q52 150 44 90L84-1500H20Z','#d58d66');path('M-28 100Q-32 146 0 148Q32 146 28 100Q0 82-28 100Z','#ffd9cf');curve(-30,-40,0,-28,34,-40,'#c97d59',6);done()}
  done();vignette(.25)},
});
KZ.enter({'viet-thu':{type:'zoom',x:1310,y:760,len:.55},'gap-thuyen':{type:'fade',len:.4,c:'#14104c'},'cau-hoi':{type:'wipe',dir:'up',len:.6},'bi-mat':{type:'wipe',dir:'down',len:.55}});
function tayViet(x,y,s=1,r=0){at(x,y,r,s);softShadow(180,170,190,90,.3);line(0,0,150,-128,'#2a1a5c',17);line(26,-22,150,-128,Q.hong,19);line(-1,1,18,-15,'#ffd9a0',10);
  poly([[150,60],[230,-30],[720,560],[560,700]],'#f2ae33');poly([[190,105],[150,60],[560,700],[620,650]],'#d08f24');poly([[128,64],[226,-46],[262,-6],[166,104]],'#ffcf6a');path('M36-40Q70-86 128-82Q206-72 214-16Q208 62 150 82Q86 92 58 40Z','#b9714f');path('M58 40Q86 92 150 82Q200 64 212 6Q170 50 110 42Z','#a05f42');for(const [a,b,c2,d] of[[118,-52,38,-34],[122,-22,44,-6]])line(a,b,c2,d,'#c57c58',32),line(a+2,b+13,c2+4,d+13,'#a05f42',4);line(84,48,36,14,'#b9714f',30);done()}

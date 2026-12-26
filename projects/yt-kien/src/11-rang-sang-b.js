KZ.film({
'long-to'(s){const p=RS,o=s.on('phần ruột',1,.3,inOut),l=s.on('ấu trùng',.6,.3),q=s.on('kiến chúa',.9,.35,inOut),K={...p.k,dau:'#a83a55',nguc:'#8a2850',bung:'#4a1040',tat:'#d99a8a',chan:'#6a1e50',nga:'#d9a89a'};bg('#3a0c36','#6e1a48','#a82c4a');
  const lk=l*(1-q);camera(lerp(lerp(960,520,lk),1300,q),lerp(lerp(560,740,lk),700,q),lerp(lerp(1.05,1.75,lk),1.5,q));glow(960,560,820,'#ff9a4a',.55+.1*sin(s.t*2));luoiKien({cach:210,s:.84,k:K,song:7,mo:.55,hien:(x,y)=>y<640?1:0,seed:12});
  // sàn tổ bằng thân kiến
  for(let i=0;i<34;i++)conTren(-60+i*62,890+26*sin(i*1.3),(i%2?0:PI)+.2*sin(i+s.t),.86,0,p.k);g.save();fade(.45);box(-200,860,W+400,400,vgrad(860,1080,alpha('#4a1040',0),'#2a0630'));g.restore();glow(960,820,560,'#ffc46a',.5);
  kienChua(1240,880,lerp(1.5,1.62,q),{k:p.k,phong:.86,look:q>0?[-.6,.4]:[.4,.3],shut:q>.2?undefined:.9,gat:q>0?.12*sin(s.t*1.6):.1,cuoi:.5});
  // đống ấu trùng
  for(let i=0;i<30;i++){const j=i<4?0:i<11?1:i<20?2:3,m=[4,7,9,10][j],n0=[0,4,11,20][j],x=520+((i-n0)-(m-1)/2)*66+14*(rand(i)-.5),y=742+j*42,h=l*22*abs(sin(s.t*5+i*1.4))*(i%3===0);auTrung(x,y-h,.62+.2*rand(i+8),{rot:(rand(i+2)-.5)*.9,seed:i,cuoi:l>.5?1:.4})}
  // vú em đút ăn
  const f=.5+.5*sin(s.t*2.6);kien(190,884,1.05,{k:p.k,gat:.28+.22*f,look:[.5,.7],om:()=>{at(MIENG[0]-6,MIENG[1]+4,0,1);blob(0,0,17,'#ffb03a',{amp:.1});done()},omTruoc:1,rauN:[36,-104,130,-96],rauX:[62,-92,160,-70]});kien(850,888,.95,{k:p.k,dir:-1,gat:.2+.2*(1-f),look:[.5,.7],om:()=>{at(MIENG[0]-6,MIENG[1]+4,0,1);blob(0,0,17,'#7bd06a',{amp:.1});done()},omTruoc:1,rauN:[36,-104,130,-96],rauX:[62,-92,160,-70]});
  motes(30,{c:['#ffd98a','#ff9a5a'],a:.7,r:6,dy:-.03});
  done();
  // hai cánh rèm kiến
  if(o<1){for(const d of[-1,1]){g.save();g.beginPath();const e=960+d*o*1150;d<0?g.rect(-10,-10,e+10,H+20):g.rect(e,-10,W-e+10,H+20);g.clip();g.translate(d*o*760,0);bg('#2a0c34','#4a1546','#7a2350');luoiKien({cach:150,k:{...K,dau:'#7a2a50',tat:'#a8607a'},seed:5});luoiKien({cach:230,k:{...p.k,chan:'#a03a68'},s:.86,song:9+20*bump(o,0,.3,.7,1)});g.restore()}}
  vignette(.35,'#2a0630')},
'tan-nha'(s){const a=s.on('Trời hửng',1,.2),b=s.on('buông chân',1,.3),c=s.on('lớp kế trong',1,.3),f=s.on('chảy xuống đất',1.4,.5),q=s.hit('buông chân'),k=inOut(s.t/s.d);camera(lerp(900,960,k),lerp(500,620,k),lerp(1.16,1,k));rung(RS,{y:900,nang:.4+.8*a});
  const fl=canhNgang(-200,W+200,96,170,RS.gan,{reu:RS.reu,seed:4});g.save();g.translate(330,96);nam(.9,RS.la2);g.restore();
  if(a>0){g.save();fade(a*.34);for(let i=0;i<5;i++){const x=2100-i*190;poly([[x,-80],[x+110,-80],[x-900,1000],[x-1160,1000]],vgrad(-80,1000,'#fff3b0',alpha('#ffd08a',0)))}g.restore()}
  // loang trên mặt đất
  const lo=clamp(b*.35+c*.25+f*.6);softShadow(960,910,420+500*lo,36,.45);
  toSong(960,268,1.22,{k:RS.k,tan:clamp(b*.18+c*.22+f*.5),rung:b*.8});
  // sợi kiến tuột: mỗi sợi 6 con, đu rồi rơi
  for(let i=0;i<14;i++){const lop=i<7?b:c,t0=s.at(i<7?'buông chân':'lớp kế trong')-.25+(i%7)*.13,u=s.t-t0;if(u<0)continue;const d=i%2?1:-1,x0=960+d*(120+30*(i%7)),L=min(1,u/.5),sw=.5*d*exp(-u*.9)*sin(u*4),fall=max(0,u-1.0-.1*(i%3));for(let j=0;j<7;j++){const y=420+34*(i%5)+j*52*L,x=x0+sin(sw)*j*50+fall*d*(30+j*10),yy=min(900+10*rand(i+j),y+fall*fall*760);const land=yy>=898;if(land&&fall>1.3)continue;conTren(x+(land?d*fall*180:0),yy,land?(d>0?0:PI):PI/2+sw,.62,u*200+j*17,RS.k)}}
  // thác kiến ở giữa
  const n=floor(170*max(b*.35,f));for(let i=0;i<n;i++){const u=frac(rand(i)+s.t*(.34+.16*rand(i+5))),d=rand(i+3)<.5?-1:1,w=rand(i+8);let x,y,r;if(u<.5){const v=u/.5;x=960+d*(170*w*(1-.35*v))+10*sin(i+s.t*3);y=lerp(560,905,v*v*.5+v*.5);r=PI/2+.3*sin(i)}else{const v=(u-.5)/.5;x=960+d*(110*w+v*lerp(300,1150,f)*(.5+.6*w));y=905+(rand(i+13)-.3)*70*v;r=d>0?0:PI}conTren(x,y,r,.46+.16*w,s.t*260+i*9,RS.k)}
  hang(960,{n:floor(16*lo),s:.62,v:210,seed:4,k:RS.k,t:s.t});hang(1010,{n:floor(12*lo),s:.8,v:230,dir:-1,seed:9,k:RS.k,t:s.t});
  done();tienCanh(RS,{tren:0});vignette(.3-.12*a,RS.toi)},
'dong-ho'(s){const p=RS,q=s.hit('chưa rõ'),r=s.on('Có thể',.9,.1,inOut),h=s.hit('sáu giờ');
  camera(lerp(960,2500,r),lerp(540,560,r),1);
  phongCan(p,{key:'dh',dx:s.t*14});datRung(p,{dx:300,y:840});for(let i=0;i<3;i++)hang(868+i*62,{n:9+i*2,s:.5+.17*i,v:190+i*30,k:p.k,seed:i*7+2,span:W+1700,mang:()=>0,loai:j=>j%7===3?'linh':'',t:s.t});
  const sh=h>.1&&h<2.6?1:0,tr=bump(s.hit('Ai bấm'),0,.3,2.2,2.6);canhNgang(560,1360,700,96,p.gan,{reu:p.reu,seed:3});
  dongHo(960,560,1.9,{reo:0,h:6,m:0,rot:.1*sin(s.t*2)+(tr?.35*sin(s.t*16)*tr:0)});const dx=960-300,dy=430;dom(dx,dy,1.5,{look:tr?[.8,.4]:[.9,.1],smile:tr?-.4:.6,mood:tr?1:0,open:tr?.3:.1,rh:[126,60+10*sin(s.t*16)*tr],glow:.6});
  if(h>.0&&h<.7){ring(960,560,150+260*h,alpha('#fff0c0',1-h/.7),14)}
  if(q>-.7){const u=outBack((q+.7)/.5);g.save();fade(1-r*2);g.translate(1300,330);g.rotate(.12*sin(s.t*3));g.scale(u||.01,u||.01);path('M-46-30C-46-96 56-100 56-34C56 8 6 8 6 52','#ffd84d',30);dot(6,100,19,'#ffd84d');g.restore()}
  // bên phải: Sáu, bụng trong suốt có bánh răng
  box(1930,-300,1600,1700,'#a8325a');for(let i=0;i<9;i++)blob(2100+i*150,200+700*rand(i),230,i%2?'#c9446a':'#8d2f6e',{seed:i});glow(2350,560,620,'#ffd08a',.7);g.save();g.beginPath();g.rect(1930,-300,1600,1700);g.clip();for(let i=0;i<9;i++)la2(1950+i*160,1130,-1.2-.4*sin(i),360,RS.gan);canhNgang(1880,3600,900,260,p.gan,{reu:p.reu,seed:5});
  kien(2650,902,3,{k:p.k,sau:1,shut:s.hit('nằm sẵn')<.3?.95:undefined,look:[-.5,.4],cuoi:.6});
  at(2650-112*3-20,902-92*3,.12,3);g.save();clip(()=>g.ellipse(-12,0,48,38,0,0,TAU),()=>{oval(-12,0,60,50,'#3a0c36');const w=s.t*1.6;banhRang(-24,4,19,10,w,'#ffc93d');banhRang(9,-6,13,7,-w*1.45+.2,'#f2557c');banhRang(0,20,9,6,w*2+.3,'#7fe0c8')});ring(-12,0,4,'#fff',0.01);g.beginPath();g.ellipse(-12,0,48,38,0,0,TAU);pen(alpha('#ffe0ae',.9),3.4);g.restore();done();
  const tk=floor(s.t*2);for(let i=0;i<2;i++){const u=frac(s.t+i*.5);g.save();fade(1-u);ring(2300,620,190+160*u,'#ffe45e',7);g.restore()}
  g.restore();done();vignette(.25,p.toi)},
'rai-mui'(s){const p=RS,c=RM,a=clamp((s.t+.2)/1.7),b=s.on('Con sau',.1,.2)>0?clamp((s.hit('Con sau')+.2)/2.1):0,d=clamp((s.hit('rải thêm')+.7)/1.7),L=[.34*outSine(a),.34+.3*outSine(b),.64+.32*outSine(d)],end=d>0?L[2]:b>.02?max(L[0],lerp(0,L[1],b)):L[0],P=diem(c,clamp(end,.12,.86)*c.dai);
  const cx=lerp(700,P[0],.55),cy=lerp(560,P[1],.45);camera(cx,cy,1.06);thamLa(p,'a',{dx:0});soiMui(c,{col:p.mui,w:17,p:.34*outSine(a),dam:.75});if(b>0){soiMui(c,{col:p.mui,w:21,p:max(.02,min(L[1],L[1]*b*1.02)),dam:.9})}if(d>0)soiMui(c,{col:p.mui,w:25,p:L[2]*max(d,.02)>L[1]?L[2]:L[1],dam:1});
  const ant=(u,sc,o)=>{const q=diem(c,u*c.dai);kienTren(q[0],q[1],q[2]+.1*sin(s.t*5),sc,{k:p.k,di:u*c.dai/sc,...o});if(o.rai)for(let i=0;i<5;i++){const v=frac(s.t*2+i/5);g.save();fade(1-v);dot(q[0]-cos(q[2])*(100*sc)-30*v,q[1]-sin(q[2])*100*sc+40*(rand(i)-.5),13*(1-v)+4,p.mui);g.restore()}};
  // con 1 quay lui khi hết đoạn; con 2 vượt; con 3 = Sáu nối tiếp
  const u1=a<1?L[0]:.34;if(a<1)ant(u1,1.25,{rai:1});else{const q=diem(c,clamp(u1)*c.dai);kienTren(q[0]+20,q[1]+96,q[2]+.5,1.25,{k:p.k,look:[.6,-.5]})}
  if(b>0&&d<=0)ant(L[1]*b,1.3,{rai:1});if(d>0){const q=diem(c,.64*c.dai);kienTren(q[0]+10,q[1]+100,q[2]-.4,1.3,{k:p.k,look:[.6,-.5]});ant(lerp(.3,L[2],outSine(d)),1.45,{rai:1,sau:1})}
  done();la2(60,1100,-.8,560,p.gan);la2(1900,1080,-2.3,560,p.gan);la2(1930,-40,2.5,460,mix(p.gan,p.toi,.5));vignette(.35,p.toi)},
'mui-dam'(s){const p=SG,a=s.on('vệt mùi càng đậm',.8,.3),b=s.on('nhiều chân kéo tới',.9,.4),d=s.on('cao tốc',1,.5),k=inOut(s.t/(s.d*.85));camera(lerp(760,960,k),lerp(640,540,k),lerp(1.9,1,k));doiGio(RS,SG,smooth(s.t/2.5),q=>thamLa(q,'b'));
  const w=18+16*a+22*b+30*d,c=CT;luongDat(c,p,90+90*a+110*b+110*d,.95);soiMui(c,{col:p.mui,w,dam:1,sp:120});
  const n=floor(6+16*a+44*b+90*d);dan(c,{n,s:lerp(.92,.6,max(b,d)),v:190,k:p.k,rong:14+22*a+44*b+50*d,mang:i=>i%6===2?1+i%4:0,loai:i=>i%17===5?'linh':''});if(s.t<4)dan(c,{n:1,s:.95,v:190,k:p.k,seed:33});
  if(d>0)dan(c,{n:26,s:.6,v:170,dir:-1,k:p.k,rong:18,lan:0,mang:i=>1+i%4,p:1,seed:8});
  done();la2(-20,1120,-.7,620,p.gan);la2(1950,1100,-2.35,560,mix(p.gan,p.toi,.4));la2(-30,-30,.7,430,mix(p.gan,p.toi,.4));vignette(.3,p.toi)},
'ba-lan'(s){const p=SG,z=s.on('chạy giữa',.5,.3),o=s.on('hai bên',.6,.3),h=s.hit('dạt sang'),m=s.on('Không vạch sơn',.6,.2),n=s.on('không cảnh sát',.7,.2);camera(960,540,1.04);thamLa(p,'c',{dx:s.t*10});const c=cong([[-160,470],[400,500],[960,560],[1500,560],[2100,520]]);luongDat(c,p,560,1);
  soiMui(c,{col:p.mui,w:30,dam:.8,sp:-150});
  const lane=(l,a)=>{if(a<=0)return;g.save();fade(.28*a);const q=cong(c.filter((_,i)=>i%12===0||i===c.length-1).map(z=>[z[0],z[1]+l]));net(q,0,q.dai);pen(l?'#fff1c0':'#ff8a5a',130);g.restore()};lane(0,bump(s.hit('chạy giữa'),-.2,.2,1.4,1.9));const e=bump(s.hit('hai bên'),-.3,.1,1.2,1.8);lane(-182,e);lane(182,e);
  dan(c,{n:15,s:1.02,v:210,dir:-1,k:p.k,rong:12,mang:i=>1+i%4,seed:3});for(const l of[-182,182])dan(c,{n:13,s:.94,v:230,k:p.k,rong:18,lan:l+(l<0?-1:1)*0,seed:l+200,loai:i=>i%7===2?'linh':''});
  // hai con đụng đầu: con đi ra né
  const u=clamp((h+1.2)/2.4);if(u>0&&u<1){const xa=lerp(330,1330,u),av=smooth((u-.32)/.2)*182,q=diem(c,xa+160);kienTren(q[0],q[1]+av,q[2]+.7*bump(u,.3,.42,.5,.6),1.55,{k:p.k,di:xa/1.55,look:[.6,.4]});const xb=lerp(1500,560,u),r=diem(c,xb+160);kienTren(r[0],r[1],r[2]+PI,1.6,{k:p.k,sau:1,di:u*940/1.6,om:()=>hangTren(2)});if(u>.36&&u<.5)burst((q[0]+r[0])/2,q[1],(u-.36)*3,{n:10,r:120,size:9,dur:.5,c:['#fff','#ffe45e']})}
  // Đom đội mũ cảnh sát, thổi còi, rồi cất còi
  if(n>0){const x=1500,y=lerp(-260,235,outBack(n));const w=s.hit('không cảnh sát');dom(x,y,1.05,{look:[-.7,.6],smile:w>1?-.1:.5,open:w<1?.6:0,lh:w<1.1?[-120,-20+20*sin(s.t*12)]:[-80,60],rh:w<1.1?[116,-40]:[80,60],hat(){path('M-62-108C-50-160 50-160 62-108C40-120-40-120-62-108Z','#2b57c4');box(-66,-116,132,16,'#143a86',8);spark(0,-132,14,'#ffd84d')}})}
  done();la2(-30,1120,-.75,520,p.gan);la2(1960,1110,-2.3,520,mix(p.gan,p.toi,.4));vignette(.3,p.toi)},
'ai-lenh'(s){const p=SG,q=s.on('Kiến chúa à',.7,.3),x=s.on('Không, bà',.5,.2),m=s.on('dẫn đường',1.4,.4,inOut),z=s.on('vệt mùi',.9,.3,inOut);camera(960,lerp(520,560,z),lerp(1.05,1,z));rung(p,{y:860,dx:500,sx:960,sy:200});
  g.save();fade(.35*(1-m*.7));poly([[820,-60],[1100,-60],[1330,860],[590,860]],vgrad(-60,860,'#fffbd0',alpha('#fffbd0',.15)));g.restore();
  // bục tướng: cây nấm lớn trống trơn
  const top=430;path('M470 900C600 860 700 720 770 430L1150 430C1220 720 1320 860 1450 900Z',mix(p.gan,'#7a4a2a',.5));path('M1010 430L1150 430C1220 720 1320 860 1450 900L1130 900C1080 760 1040 600 1010 430Z',mix(p.gan,'#4a2a2a',.55));path('M470 900C600 860 700 720 770 430L806 430C750 730 660 850 560 900Z',mix(p.sang,'#7a4a2a',.45));for(let i=0;i<8;i++)box(800+i*40+20*rand(i),520+320*rand(i+3),12,50+60*rand(i+8),mix(p.gan,'#3a2020',.5),6);oval(960,432,196,40,'#e8b878');for(let i=1;i<5;i++){g.beginPath();g.ellipse(960,432,196-i*38,40-i*7.6,0,0,TAU);pen('#b87a4a',5)}for(const q of[[560,890],[1380,892]])oval(q[0],q[1],110,18,p.reu);
  if(m<.6){g.save();fade(1-m*1.6);const b=6*sin(s.t*2);// mũ tướng lơ lửng không có đầu
   at(960,top-92+b,.06*sin(s.t*1.4),1.35*outBack(s.t/.6+.01));path('M-104 20C-96-66 96-66 104 20C60 0-60 0-104 20Z','#8e2a4a');path('M20-44C70-40 98-12 104 20C76 10 50 6 24 5Z','#6a1838');path('M-118 26C-60-4 60-4 118 26C60 50-60 50-118 26Z','#5a1238');path('M-96 14C-50-2 50-2 96 14L94 24C50 8-50 8-94 24Z','#ffc93d');spark(0,-18,26,'#ffd84d');done();g.restore()}
  if(q>0&&m<1){const c=1-m,sh=x>0?.22*sin(s.hit('Không, bà')*13)*exp(-max(0,s.hit('Không, bà'))*1.1):0;g.save();g.translate(0,(1-outBack(q))*500);dot(1480,520,300*1,alpha('#fff4d6',.95*c));g.save();fade(c);dot(1290,770,36,'#fff4d6');dot(1220,830,20,'#fff4d6');kienChua(1560,650,.98,{k:p.k,phong:.92,gat:sh,look:x>0?[-.2,.1]:[.4,.2],cuoi:x>0?-.2:.4});if(x>0)for(let i=0;i<5;i++){const u=outBack((s.hit('phụ trách')-i*.16)/.4);if(u>0){oval(1330+i*36,674-3*(i%2),17*u,22*u,'#e8b78a');oval(1328+i*36,671-3*(i%2),14*u,19*u,'#ffffff')}}g.restore();g.restore()}
  const c=cong([[-120,900],[260,880],[560,872],[690,730],[766,470],[830,424],[960,420],[1090,424],[1156,470],[1232,730],[1370,872],[1700,890],[2100,900]]);if(m>0){soiMui(c,{col:p.mui,w:24+10*z,p:m});dan(c,{n:34,s:.62,v:190,k:p.k,rong:10,p:m,lan:-22,mang:()=>0,loai:i=>i%9===4?'linh':''})}
  hang(930,{n:7,s:.72,v:160,k:p.k,seed:4,p:1});done();tienCanh(p,{tren:0});vignette(.25,p.toi)},
});
const RM=cong([[-140,760],[180,700],[460,560],[760,620],[1040,760],[1360,640],[1620,420],[2080,360]]),CT=cong([[-200,900],[260,800],[620,660],[980,560],[1340,520],[1700,380],[2150,180]]);
const outSine=x=>sin(clamp(x)*PI/2);
function la2(x,y,r,L,c){g.save();g.translate(x,y);g.rotate(r+.03*sin(T*1.1+x*.01));la(L,c,{b:dark(c,.28),rong:.28});g.restore()}
function banhRang(x,y,r,n,a,c){g.save();g.translate(x,y);g.rotate(a);for(let i=0;i<n;i++){g.save();g.rotate(i/n*TAU);box(-r*.16,-r*1.28,r*.32,r*.5,c,r*.06);g.restore()}dot(0,0,r,c);dot(0,0,r*.62,dark(c,.22));dot(0,0,r*.26,'#3a0c36');g.restore()}

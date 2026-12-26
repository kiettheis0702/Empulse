// ===== B1. Căn số 1: mái vòm, áp suất =====
KZ.enter({'gan-chan-khong':{type:'zoom',x:900,y:640,len:.7},'hai-con-voi':{type:'iris',x:960,y:700,len:.6},'tram-vu-tru':{type:'wipe',dir:'up',len:.6},'ghi-chu':{type:'push',dir:'up',len:.45},'tia-vu-tru':{type:'wipe',dir:'down',len:.55}});
// mặt đất nhìn trong vòm: sàn lát, bụi cây, khung kính phía sau, bên ngoài là Sao Hỏa
function trongVom(P,o={}){const {yc=640,mat=[1500,210,58],dx=0,cay=1}=o;sao(P,{yc,mat,dx,seed:21,da:0});box(-300,-300,W+600,yc+330,'#d8fff322');
  g.save();fade(.8);for(let i=-3;i<=3;i++)curve(960+i*70,-160,960+i*420,240,960+i*430,yc+200,i%1?'#fff':'#e9fff7',i?13:15);for(const[y,b]of[[90,60],[330,96]]){curve(-120,y+b,960,y-b,W+120,y+b,'#e9fff7',12)}g.restore();
  hills(yc+205,'#4fc277',{amp:10,seed:4,n:6});hills(yc+232,'#36a869',{amp:12,seed:7,n:5});if(cay){for(const[x,k,c]of[[90,1.35,'#2fae76'],[330,.95,'#46c98a'],[1650,1.1,'#46c98a'],[1860,1.5,'#2fae76']])tree(x,yc+260,k,{c,tr:'#7a3a3a',seed:x})}for(let i=0;i<16;i++){const x=60+i*122+40*rand(i),y=yc+300+90*rand(i*3);curve(x,y,x+3,y-26,x+5*sin(T*1.5+i),y-46,'#1f8f5c',7);dot(x+5*sin(T*1.5+i),y-48,13,['#ff7a9a','#ffd34d','#fff6e0','#c79bff'][i%4])}}
KZ.film({
'nha-mot'(s){const v=s.on('home number one',.5,.75,inOut),d=s.on('A glass dome',.7,.3),w=s.on('the whole planet',1.6,.25,inOut);
  if(v<1){camera(960+shake(6)[0],520,1.03);bg('#e8653a','#c23b35','#7a2342');rays(960,560,{n:18,c:'#ffd9a0',a:.17,sp:.02});const q=abs(sin(s.t*9.5));moi(960,1900+q*22,5.1,{ng:.05*sin(s.t*9.5),look:s.t>1.7?[.9,.1]:[.1,-.5],shut:s.t<1.5?.95:0,open:.55+.45*q,smile:1,mood:s.t>1.7?.7:0,brow:1.2,lh:[-118,-60],rh:[118,-60]});
    const h=seg(s.t,.5,2.4);for(let i=0;i<9;i++){const k=frac(s.t*1.5+i/9);g.save();fade(.32*h*(1-k));dot(960+(rand(i)-.5)*420,760-k*420,60+90*k,'#eafff8');g.restore()}done()}
  if(v>0){g.save();g.beginPath();const e=v*1.35;poly2([[0,0],[W*e,0],[W*e-W*.3,H],[0,H]]);g.clip();
    const k=lerp(lerp(1.62,1.34,outCubic((s.t-s.at('home number one'))/1.6)),.3,w);camera(960,540,1.02);sao(NEN.ngay,{yc:lerp(800,640,w),xaH:lerp(1.25,.62,w),mat:[1560,lerp(170,230,w),lerp(92,50,w)],seed:31});done();
    at(960,lerp(1010,850,w),0,k);vom(-110,0,540,{});const p=seg(s.t,s.at('home number one'),s.d,x=>x);moi(440-p*50,96,.78,{dir:-1,look:[.8,-.4],rh:[120,-230+16*sin(s.t*6)],open:talk(s.t,.6)});ban(610-p*50,112,.78,{dir:-1,di:p<.9,look:[.6,-.7]});done();
    if(w<.4){g.save();fade(1-w*2.5);daTien(NEN.ngay,{});g.restore()}g.restore()}vignette(.22)},
'gan-chan-khong'(s){const a=s.on('Outside',.7,.3,inOut),b=s.on('The pressure',.7,.2,inOut),c=s.on('less than one percent',.6,.15);
  if(a<1){camera(lerp(1080,1200,a),lerp(500,520,s.p),1.12);trongVom(NEN.ngay,{});ban(760,1180,2.3,{look:[.8,-.2],rw:[1110,640],ng:.06});moi(1500,1190,2.2,{dir:-1,look:[-.9,-.5],smile:.2,mood:.6,brow:1,open:0,lh:[-60,-190],rh:[70,-160],ng:-.06});if(s.t<3)for(let i=0;i<3;i++){const k=frac(s.t*.8+i/3);g.save();fade(1-k);text(1640+40*i+30*sin(s.t*3+i),420-k*160,'♪',70+16*i,{c:SH.brick,qa:false});g.restore()}done()}
  if(a>0){g.save();g.translate(0,(1-a)*1100);khungHinh();const z=lerp(1,2.05,c),X=lerp(960,1420,c),Y=lerp(560,690,c);camera(X,Y,lerp(1.04,z,b));sao(NEN.hong,{yc:760,mat:[250,190,60],seed:9});
    const V=(cx,n,look)=>binh(cx,930,560,740,0,{ve(){for(let i=0;i<n;i++){const r=34+12*rand(i),sx=.5+.9*rand(i+3),x=cx+(abs(frac(rand(i*3)+s.t*sx*.5)*2-1)-.5)*(500-2*r),y=905-r-abs(frac(rand(i*7)+s.t*(.4+.5*rand(i+8)))*2-1)*(700-2*r);khiHat(x,y,r,{c:i%4?SH.mint:'#6fe0ff',mat:i%3===0,seed:i,look:[sin(i),.2]})}}});
    V(520,74);binh(1420,930,560,740,0,{ve(){const x=1420+150*sin(s.t*.8),y=690+60*sin(s.t*1.3);if(c>0)ban(1300,1290,1.75,{look:[(x-1420)/170+.3,(y-690)/90],mood:.4,bong:0,rw:[1560,860]});khiHat(x,y,46,{look:[sin(s.t*1.9)*1.1,.1],mood:.9,smile:-.3})}});
    // hai hành tinh nhỏ gắn trên đế
    earth(520,1020,64,{spin:s.t*.05});hoaTinh(1420,1020,60);if(b<.9&&a>.6){g.save();fade(1-b*1.1);text(720,1020,'100%',62,{c:SH.kem,w:900,...(a<1?{qa:false}:0)});g.restore()}done();if(c>.1)tag(1590,300,'< 1%',{p:c,size:92,b:SH.brick});g.restore()}vignette(.25)},
'soi-luoi'(s){const m=s.on('With no suit',.65,.3,inOut),b=s.at('start to bubble');
  if(m<1){camera(960,560,1.08+.05*s.t/3);sao(NEN.ngay,{yc:640,mat:[420,210,70],seed:17});for(const[x,r,k]of[[760,150,3],[1010,170,8],[1220,130,5]])daCuoi(x,960,r,'#8a2f33',k);
    // nồi nước đặt trên đá lạnh, không có lửa, sôi sùng sục
    const X=980,Y=800,q=shake(5);at(X+q[0],Y+q[1]);path('M-290-250H290L262 40Q250 84 200 84H-200Q-250 84-262 40Z',SH.mintD);path('M-290-250H120L96 84H-200Q-250 84-262 40Z',SH.mint);box(-330,-210,60,80,'#157a76',24);box(270,-210,60,80,'#0f625f',24);oval(0,-250,292,64,'#157a76');clip(()=>g.ellipse(0,-246,270,52,0,0,TAU),()=>{oval(0,-236,272,54,'#4fc3f0');for(let i=0;i<22;i++){const k=frac(rand(i)+s.t*(1+rand(i+4))),x=(rand(i*3)-.5)*480,y=-236+(rand(i*5)-.5)*70;ring(x,y,38*k,'#ffffff',6*(1-k)+1);dot(x,y,34*k*(1-k)*3,'#c9f3ff')}});for(let i=0;i<16;i++){const k=frac(rand(i*2)+s.t*(.7+.5*rand(i)));dot((rand(i*9)-.5)*460,-270-k*260+k*k*120,(20+16*rand(i))*(1-k),'#bff0ff')}g.beginPath();g.ellipse(0,-250,281,58,0,0,PI);pen(SH.mintL,17);done();
    smoke(X-120,Y-280,{n:9,h:420,w:70,c:'#ffffff'});smoke(X+130,Y-280,{n:9,h:380,w:60,c:'#fff3dc',lean:-30});
    ban(330,1230,2.0,{look:[.8,.5],ng:.22,mood:.5,rh:[120,-110],lh:[-40,-110]});done()}
  if(m>0){g.save();g.beginPath();g.arc(960,560,max(.01,m)*1150,0,TAU);g.clip();const mo=.86+.14*sin(s.t*2.4),z=1+.05*(s.t-s.at('With no suit'))/4;camera(960,560,z);
    // từ trong miệng nhìn ra ngoài: hàm răng trên dưới, lưỡi, hành tinh đỏ
    sao(NEN.ngay,{yc:560,mat:[1230,340,62],seed:44});box(-300,-300,W+600,1700,'#00000000');
    const top=300-110*mo,bot=830+30*mo;g.beginPath();g.rect(-300,-300,W+600,1700);g.moveTo(300,570);g.bezierCurveTo(420,top-120,1500,top-120,1620,570);g.bezierCurveTo(1500,bot+150,420,bot+150,300,570);g.closePath();g.fillStyle=rgrad(960,560,380,1250,'#e0506a','#a8274c','#4a0f33');g.fill('evenodd');
    for(let i=0;i<5;i++){g.save();fade(.35);curve(-60+i*60,-40+i*34,960,-130+i*52,1980-i*60,-40+i*34,'#ff8fa0',12);g.restore()}
    for(let i=0;i<8;i++){const u=(i-3.5)/4,x=960+u*600,y=top-6+u*u*170;box(x-66,y-70,132,150-30*abs(u),'#e8d9c8',34);box(x-66,y-74,118,142-30*abs(u),'#fffaf0',32)}
    for(let i=0;i<8;i++){const u=(i-3.5)/4,x=960+u*560,y=bot+22-u*u*150;box(x-60,y-50,120,130,'#e8d9c8',30);box(x-60,y-50,106,120,'#fffaf0',28)}
    path(`M250 1400C230 1010 480 ${835+14*sin(s.t*3)} 960 ${835+14*sin(s.t*3)}C1440 ${835+14*sin(s.t*3)} 1690 1010 1670 1400Z`,'#f0607a');path(`M430 1400C430 1070 610 ${890+12*sin(s.t*3)} 960 ${890+12*sin(s.t*3)}C1310 ${890+12*sin(s.t*3)} 1490 1070 1490 1400Z`,'#ff8a9a');curve(960,900,944,990,960,1200,'#d94a68',14);
    const h=s.t-b+.35;for(let i=0;i<34;i++){const k0=rand(i*1.7)*1.1,k=h-k0;if(k<0)continue;const q=frac(k*(.6+.5*rand(i))),x=960+(rand(i*3.3)-.5)*1160,y=950+abs(x-960)*.12+90*rand(i*5),r=(30+44*rand(i*7));if(q<.7){const e=outCubic(q/.7);dot(x,y-e*r*.8,r*e,'#e6fbff');dot(x-r*.3*e,y-e*r*1.15,r*.24*e,'#ffffff');ring(x,y-e*r*.8,r*e,'#9fe6ff',5)}else for(let j=0;j<6;j++){const a=j/6*TAU,p=(q-.7)/.3;dot(x+cos(a)*r*(1+p),y-r*.8+sin(a)*r*(1+p),9*(1-p),'#e6fbff')}}
    for(let i=0;i<7;i++){const k=frac(s.t*.35+i/7);g.save();fade(.4*seg(h,0,.8)*sin(k*PI));dot(560+800*rand(i*3.7),900-k*480,60+80*k,'#fff');g.restore()}done();g.restore()}vignette(.25)},
'hai-con-voi'(s){const v=s.on('On every square',.6,.3,inOut),n2=s.on('square meter',.8,-.35),n=s.on('ten tons',.5,.2),z=s.on('two elephants',1.0,.25,inOut);
  if(v<1){camera(960,540,1.04+.02*s.t);sao(NEN.ngay,{yc:760,mat:[1600,180,66],seed:6});const p=seg(s.t,.1,2.6,x=>x);const R=600;vom(1060,1010,R,{phong:.95+.03*sin(s.t*7)*p,trong(){vuonTrong(0,0,R*.9);for(let i=0;i<80*p;i++){const a=rand(i*1.3)*PI,q=sqrt(rand(i*2.9))*(R-60),k=clamp((p*80-i)/6),x=lerp(60-R,cos(a)*q+14*sin(s.t*6+i),outCubic(k)),y=lerp(-70,-abs(sin(a)*q)-20+14*cos(s.t*5+i*2),outCubic(k));khiHat(x,y,26+9*rand(i),{mat:i%3===0,seed:i,c:i%5?SH.mint:'#6fe0ff',look:[0,-1],mood:-.5,smile:.2})}}});
    // bình khí bơm vào qua vòi, bạn đạp bơm
    line(330,960,470,930,'#5a1630',26);line(330,960,470,930,'#8a2a3a',16);const f=.5+.5*sin(s.t*8);box(170,880-50*f,120,26,SH.vang,8);box(214,880-50*f,32,110+50*f,'#cfc3dc');box(150,960,170,60,SH.brick,12);ban(220,880-50*f+10,1.25,{look:[.9,-.4],ng:.05,bong:0,mood:.4});done()}
  if(v>0){g.save();g.beginPath();g.arc(960,300,max(.01,v)*1400,0,TAU);g.clip();
    const K=lerp(2.5+.12*sin(s.t*.8),.5,z);camera(960,lerp(300,930,z),K);bg('#ffd9a0','#f9b56e','#e8804c');if(z>.02){for(let i=0;i<5;i++)oval(960,2540+i*60,4200,820,['#b6412c','#a83a2a','#99332a','#8a2c28','#7c2331'][i]);}
    // vòng kính nhìn cắt ngang: ô kính một mét ở giữa khung hình
    const R=1500,cx=960,cy=1720;if(z<1){glow(960,60,900,'#fff6d8',.7)}g.save();g.beginPath();g.arc(cx,cy,R,PI,TAU);g.closePath();fill(vgrad(cy-R,cy,'#d6fbf0','#eafff2','#fff3cf'));g.restore();
    at(cx,cy,0,3.05);vuonTrong(0,0,420);done();if(z>.2){ban(700,cy-4,1.9,{look:[.3,-1],mood:.8,lh:[-104,-150],rh:[100,-250]});moi(1230,cy-4,1.9,{dir:-1,look:[.3,-.9],smile:1,rh:[110,-200],open:talk(s.t,.4)})}
    const vo=[];for(let i=-6;i<=6;i++)vo.push(i);for(const i of vo){const a=-PI/2+i*.2,hi=i===0?1:clamp(z*2.2-abs(i)*.12);if(hi<=0)continue;for(const d of[-1,1]){const b=a+d*.052*(1),j=4*sin(s.t*13+i*2+d),rr=R-34+j*.5;const k=i===0?outBack(clamp((n2*1.6)-(d>0?.5:0))):outBack(hi);voi(cx+cos(b)*rr,cy+sin(b)*rr,.56*k,{rot:b+PI/2+PI,dir:d,gang:1,seed:i*3+d,c:d>0?'#8e9cc4':'#a68fc0'})}}
    g.beginPath();g.arc(cx,cy,R,PI,TAU);pen(SH.mintD,46);g.beginPath();g.arc(cx,cy,R+4,PI,TAU);pen('#c9fff0',30);for(let i=-7;i<=6;i++){const a=-PI/2+(i+.5)*.2;at(cx+cos(a)*R,cy+sin(a)*R,a+PI/2);box(-20,-44,40,84,SH.kemD,8);box(-20,-44,28,84,SH.kem,8);dot(-4,-4,8,SH.brick);done()}
    for(let i=0;i<2;i++){const k=frac(s.t*1.4+i/3);g.save();fade((1-z)*n*sin(k*PI));arrow(680+i*560,190,680+i*560,130-50*k,'#ffffff',18);g.restore()}
    if(z<.3)ruler(cx-150,cy-R-50,300,'1 m',{p:v*(1-z*3),size:34,c:SH.brick});
    if(z<.25){g.save();ban(560,730,.95,{look:[.5,-1],mood:.8,lh:[-104,-130],rh:[100,-150]});moi(1330,730,.95,{dir:-1,look:[.4,-.9],smile:1,rh:[112,-190],open:talk(s.t,.4)});g.restore()}done();
    if(n>0&&z<.2)tag(960,900,'10 TONS',{p:n*(1-z*4),size:120,b:SH.brick});g.restore()}vignette(.2)},
'giu-mai'(s){const m=s.on('On Mars',.6,.25,inOut),x=lerp(W+260,W/2,m);
  // Trái Đất: ngôi nhà, cột và người chống mái
  const P1=()=>{camera(lerp(960,480,m)+W/2-lerp(960,480,m)*1,540,1);bg('#58c5f5','#a6e6fb','#e9fbe0');done();g.save();g.translate(lerp(960,468,m),900);g.scale(lerp(1,.74,m),lerp(1,.74,m));g.translate(-960,-900);sun(330,190,70,{halo:2});clouds(5,{y0:90,y1:330,s:1});hills(760,'#7fd38a',{amp:36,seed:3});hills(850,'#4fb86b',{amp:20,seed:8});tree(420,900,1.3,{seed:3});tree(1500,890,1.1,{seed:4,c:'#45c06d'});box(-300,900,W+600,420,'#3a9a58');
    const d=5*sin(s.t*8)+18*bump(s.hit('roof up'),-.1,.15,.3,.6);box(640,560,640,350,SH.kemD);box(640,560,560,350,SH.kem);box(690,640,150,150,'#8fe6ff',8);box(1060,640,150,150,'#8fe6ff',8);box(870,690,160,220,'#a8643a',10);dot(1004,800,9,SH.vang);
    at(0,d);path('M560 580L960 300L1360 580Z','#c23b35');path('M960 300L1360 580H1040Z','#96262e');box(540,560,840,46,'#7a1f2c',10);for(let i=0;i<4;i++)curve(690+i*150,540-0*i,760+i*150,510,830+i*150,540,'#e86a5a',7);done();
    for(const q of[600,1320]){box(q-26,610+d,52,300-d,'#8a93b8',6);box(q-26,610+d,20,300-d,'#c9d0ea',6)}
    folk(0,500,915,1.5,{lh:[-58,-190+d/1.5],rh:[88,-216+d/1.5],lb:-1,rb:1,look:[.3,-.8],mood:.5});folk(3,1420,915,1.5,{dir:-1,lh:[-58,-190+d/1.5],rh:[88,-216+d/1.5],lb:-1,rb:1,look:[.3,-.8],mood:.5});arrow(960,150-0+20*sin(s.t*5),960,270+20*sin(s.t*5),'#ffffff',26);g.restore()};
  P1();
  if(m>0){g.save();g.beginPath();poly2([[x+70,0],[W+10,0],[W+10,H],[x-70,H]]);g.clip();g.translate(480,0);sao(NEN.ngay,{yc:760,mat:[1350,170,54],seed:52});const u=26*sin(s.t*3.2)+40*s.on('roof down',.5,.15,outBack);
    box(700,650,520,280,SH.kemD);box(700,650,450,280,SH.kem);dot(960,800,70,SH.mintD);dot(960,800,54,SH.red);ring(960,800,30,SH.kem,9);for(const q of[780,1140])box(q-34,720,68,68,'#8fe6ff',10);
    const Y=600-u;for(let i=0;i<5;i++){const k=frac(s.t*1.2+i/5);g.save();fade(sin(k*PI));arrow(760+i*100,660,760+i*100,660-90*k-20,'#ffffff',12);g.restore()}
    at(960,Y,.03*sin(s.t*2.7));path('M-320 0Q-300-230 0-250Q300-230 320 0Z','#bff5ea');path('M0-250Q300-230 320 0H120Q140-200 0-250Z','#7fdcc8');box(-340,-8,680,34,SH.mintD,12);for(const q of[-200,-70,70,200])curve(q*1.1,0,q,-150,0,-248,'#ffffffbb',8);done();
    for(const[a,b,c]of[[660,700,-1],[1260,1220,1]]){line(a+c*30,Y+10,a+c*150,930,'#5a1630',16);line(a+c*30,Y+10,a+c*150,930,SH.vang,8);daCuoi(a+c*160,950,60,'#7c2331',a)}
    // bạn treo người giữ mái
    const hy=Y+16;ban(815,hy+430-20+8*sin(s.t*5),1.35,{bong:0,look:[.4,-.9],mood:.9,lw:[690,hy],rh:[82,-92],lb:1});moi(1110,hy+420+8*sin(s.t*5+1),1.35,{bong:0,dir:-1,look:[.4,-.6],mood:.9,smile:.3,lw:[1245,hy],rh:[84,-96],lb:1,cv:.6*sin(s.t*4)});
    g.restore();line(x+70,-10,x-70,H+10,'#fff6e0',18)}vignette(.2)},
'tram-vu-tru'(s){const w=s.on('But up there',1.0,.3,inOut),o=s.on('opened a window',.6,.5),no=s.hit('opened a window');
  if(w<1){const z=lerp(1.05,1.0,s.p);g.save();const k=1+2.4*w*w;g.translate(960,600);g.scale(k,k);g.translate(-960,-600);space({c:['#050a2a','#0c1a4a','#143070'],seed:7,dx:s.t*10,neb:['#1c4fb8','#2a2f9c','#1c7fb8']});earth(960,1560,980,{spin:.1+s.t*.006,ang:-1.9});glow(960,600,700,'#6fd0ff',.25);
    tramVT(lerp(820,960,smooth(s.t/5)),lerp(430,440,s.p),lerp(.9,1.34,smooth(s.t/5.5)),-.2+.07*smooth(s.t/5));
    // những sợi gió vẽ không khí nằm yên trong thân trạm
    const y=s.on('held its air in',.6,.2);if(y>0)for(let i=0;i<12;i++){const a=i/12*TAU+s.t*1.4;g.save();fade(y*.95);khiHat(960+cos(a)*(112+8*sin(s.t*3+i)),440+sin(a)*46,13,{mat:0});g.restore()}g.restore();}
  if(w>0){g.save();fade(smooth(w*2-1));camera(960,540,1.05+.03*(s.t-s.at('But up there')));bg('#1a2350','#26346e','#1a2350');for(let i=0;i<12;i++){box(-60+i*170,-40,150,1200,i%2?'#2c3b7a':'#334488',10);box(-40+i*170,40,110,70,'#4a5fae',8);dot(0+i*170,170,12,i%3?SH.vang:SH.mint)}
    // cửa sổ vòm bảy ô nhìn xuống Trái Đất
    const X=1090,Y=520;dot(X,Y,478,'#8a93c4');dot(X-6,Y-8,462,'#dfe5ff');const oK=(ve)=>{clip(()=>g.arc(X,Y,424,0,TAU),ve)};oK(()=>{space({c:['#050a2a','#0c1a4a','#143070'],seed:3});earth(X+60,Y+560,620,{spin:.4+s.t*.01,ang:-1.8})});ring(X,Y,424,'#8a93c4',26);ring(X,Y,190,'#dfe5ff',36);ring(X,Y,190,'#8a93c4',10);for(let i=0;i<6;i++){const a=i/6*TAU+.26;line(X+cos(a)*200,Y+sin(a)*200,X+cos(a)*424,Y+sin(a)*424,'#dfe5ff',36);line(X+cos(a)*200+5,Y+sin(a)*200+6,X+cos(a)*424+5,Y+sin(a)*424+6,'#8a93c4',8)}
    // tay nắm đỏ, phi hành gia tóc bay với tay ra rồi khựng lại
    const hx=X-206,hy=Y+10;box(hx-60,hy-20,120,44,'#8f2f2a',20);box(hx-60,hy-24,120,36,SH.red,18);
    const r=lerp(0,1,o),st=clamp(no/.25);const tx=lerp(690,hx-90+(st>0?-70*outBack(st):0),r),ty=lerp(700,hy+(st>0?-10:0),r);at(0,0);
    folk(1,470+10*sin(s.t),1230+14*sin(s.t*1.4),2.75,{c:{top:'#f0793a',leg:'#3b4a8a'},look:st>.4?[1,-.2]:[.9,-.3],mood:st>.3?1:0,open:st>.3?.5:0,smile:st>.3?.1:.7,rh:[(tx-470)/2.75,(ty-1230)/2.75+92],lh:[-80,-60]});done();
    if(st>0){const e=outBack(st);at(hx,hy-150,0,e);dot(0,0,74,'#fff');ring(0,0,62,SH.red,18);line(-42,-42,42,42,SH.red,18);curve(-36,-8,-10,-30,14,-8,'#5a78c8',9);curve(-30,18,-4,-4,28,16,'#5a78c8',9);done()}
    // bút bi trôi trong không trọng lực
    at(1650+30*sin(s.t),830+30*cos(s.t*.8),s.t*.5);box(-70,-9,140,18,SH.mint,9);poly([[70,-9],[96,0],[70,9]],SH.kem);done();done();g.restore()}vignette(.28)},
'ghi-chu'(s){const v=seg(s.t,.05,1.1,x=>x),no=s.on('is a no',.4,.05),v2=s.on('The agent writes',1.5,-.1,x=>x),k=s.on('Windows',.5,.1),tx=s.on('very secure',.45,.05);camera(lerp(900,960,s.p),560,1.12+.05*s.p,-.02*s.p);
  // bàn đá đỏ nhìn thẳng từ trên xuống
  bg('#c9482f');for(let i=0;i<16;i++)curve(-100,40+i*78,700+200*rand(i),i*78-10+60*rand(i+4),2050,60+i*78,i%2?'#b53d2a':'#da5c3a',9);for(let i=0;i<12;i++)daCuoi(rand(i*3)*1900,120+rand(i*5)*960,18+26*rand(i),'#a83626',i);
  for(let i=0;i<3;i++){const X=1640-10*i,Y=250+i*250;at(X,Y,.5+.2*i);path('M-46-90Q0-120 46-90L52 60Q46 96 0 98Q-46 96-52 60Z','#9a3426');for(let j=0;j<5;j++)box(-38,-66+j*30,76,14,'#8a2c22',5);done()}
  bangGhi(880,560,1.04,-.05,()=>{text(0,-318,'HOME No. 1',62,{c:SH.brick,w:900});line(-250,-268,250,-268,'#e3c294',6);
    // ô cửa sổ vẽ tay, gạch chéo, rồi ổ khóa to đè lên
    const y=-60;g.save();if(v>0){g.setLineDash([1160*v+.1,2000]);g.strokeStyle='#2f6fa8';g.lineWidth=13;g.strokeRect(-150,y-150,300,270);const q=clamp(v*2-1);if(q>0){g.setLineDash([270*q,2000]);line(0,y-150,0,y+120,'#2f6fa8',12);line(-150,y-15,150,y-15,'#2f6fa8',12)}}if(no>0){fade(1-k);g.setLineDash([620*clamp(no*2),2000]);line(-190,y-180,190,y+150,SH.red,24);if(no>.5){g.setLineDash([620*(no*2-1),2000]);line(190,y-180,-190,y+150,SH.red,24)}}g.setLineDash([]);g.restore();
    if(k>0){at(0,y+8,-.08,outBack(k)*1.15);g.beginPath();g.arc(0,-46,48,PI,TAU);pen('#94692a',26);box(-84,-48,168,138,'#b5802f',22);box(-84,-52,168,124,SH.vang,22);dot(0,2,19,'#7a4a1a');box(-8,4,16,44,'#7a4a1a',6);done()}
    if(tx>0){g.save();fade(tx);text(0,196,'VERY SECURE',64,{c:SH.mintD,w:900});g.restore();for(let i=0;i<5;i++){const e=outBack(clamp(tx*3-i*.45));at(-150+i*75,290,.1*i,e*3.1);spark(0,0,11,SH.vang);done()}}
  });
  // tay anh ta cầm bút, viết theo nét
  const dg=(v>0&&v<1)||(no>0&&no<1)||(v2>0&&v2<1&&k<=0),ra=outCubic((s.hit('Windows')+.25)/.4),px=lerp(lerp(860,1010,v),1290,ra)+(dg?90*sin(s.t*9):0),py=lerp(lerp(420,520,v),760,ra)+(dg?60*cos(s.t*7):0);at(px,py);line(2,0,150,-190,'#5a1630',30);line(2,0,150,-190,'#f0593a',21);line(0,0,20,-24,SH.vang,20);done();at(px+96,py+34,.1);line(180,170,760,560,SH.mintD,250);line(170,150,750,540,SH.mint,200);line(120,110,220,190,SH.kem,214);for(let i=0;i<4;i++){line(70+i*16,20+i*44,-26+i*12,-34+i*40,SH.kemD,54);line(70+i*16,16+i*44,-26+i*12,-38+i*40,SH.kem,45)}done();done();vignette(.25)},
'tia-vu-tru'(s){const v=s.on('Cosmic rays',.8,.3,inOut),x=s.on('They go through',.7,.35,inOut),a=s.hit('through the roof'),b=s.hit('through you'),c=s.hit('into the floor');
  // tia bám máy: vũ trụ sâu -> vòm -> người -> sàn
  if(x<1){const e=v;camera(960,540,1);if(e<1){trongVom(NEN.ngay,{mat:[1180,190,80]});lightShafts({n:5,c:'#fff3b0',a:.32});moi(1370,1180,2.1,{dir:-1,look:[.2,-.7],shut:.0,rh:[110,-240],smile:1,open:talk(s.t,s.t<2?.8:0)});ban(660,1190,2.1,{look:[.6,-.9],ng:-.08,mood:s.on('Something else',.4)*.7});for(let i=0;i<8;i++){const t0=s.at('Something else')+i*.28,k=(s.t-t0)/.2;if(k>0&&k<1.6){const X=140+((i*3)%8)*215;g.save();fade(1-max(0,k-1)/.6);line(X+300,-100,X,1200,alpha('#c79bff',.8),16);line(X+300,-100,X,1200,'#ffffff',6);g.restore()}}}
    if(e>0){g.save();fade(e);const q=s.t-s.at('Cosmic rays');space({c:['#0c0730','#2a1060','#4a1a6e'],seed:12,dx:-q*420,dy:-q*260});sunXa(300,240,q);speedLines({n:26,a:.5,sp:2.2,ang:.55,c:'#c79bff',len:420});
      // hạt nhân nguyên tử lao tới, có mặt gan lì
      for(let i=0;i<6;i++){const X=[960,330,1530,560,1700,1240][i]+20*sin(s.t*5+i),Y=[560,820,300,250,860,960][i]+16*cos(s.t*6+i),r=[lerp(.55,1.5,smooth(q/3.6)),.32,.42,.26,.34,.24][i]*(i?1+.12*q:1);g.save();const L=700*r;poly([[X-40*r,Y-100*r],[X+30*r,Y-150*r],[X-L*1.5,Y-L*.95]],alpha('#c79bff',.4));poly([[X-110*r,Y+20*r],[X-40*r,Y-100*r],[X-L*1.4,Y-L*.8]],alpha('#ff9ad0',.4));hatNhan(X,Y,190*r,i);g.restore()}g.restore()}done()}
  if(x>0){g.save();g.beginPath();const w=x*1.35;poly2([[0,0],[W,0],[W,H*w],[0,H*w-H*.3]]);g.clip();
    // cắt dọc: mái, người, sàn; máy hạ theo tia
    const cy=lerp(lerp(300,620,seg(a,-.05,.5,inOut)),1130,seg(c,-.5,.3,inOut));camera(960,cy,1.12);bg('#ffdca0');box(-300,-700,W+600,1000,vgrad(-700,250,'#2a1466','#c9506a','#f9bd76'));for(let i=0;i<5;i++)spark(200+i*380,-120+60*rand(i),8,'#fff');box(-300,200,W+600,1000,vgrad(200,1000,'#d6fbf0','#fff3cf'));tree(300,1010,1.7,{seed:3,c:'#2fae76'});tree(1640,1010,1.9,{seed:4,c:'#46c98a'});
    curve(-200,330,960,60,2120,330,SH.mintD,66);curve(-200,322,960,52,2120,322,'#c9fff0',42);
    box(-300,1000,W+600,60,'#4fc277');box(-300,1050,W+600,900,'#a83a2a');for(let i=0;i<14;i++)daCuoi(60+i*150,1130+rand(i)*300,30+30*rand(i*2),'#8a2c28',i);
    ban(960,1010,2.15,{look:[-.2,b>0?.4:-.8],mood:b>-.4?1:.4,ng:0,lh:[-96,-120],rh:[96,-120]});
    // xuyên người: khoảnh khắc nhìn thấu xương
    const xr=bump(b,-.05,.1,.5,.9);if(xr>0){g.save();fade(xr);at(960,1010,0,2.15);path('M-58-82C-72-152-62-218-28-226H28C62-218 72-152 58-82Q0-66-58-82Z','#1c1040');dot(0,-300,78,'#1c1040');path('M-34-306C-34-350 34-350 34-306C34-280 22-272 18-258H-18C-22-272-34-280-34-306Z','#d9fbff');dot(-13,-304,10,'#1c1040');dot(13,-304,10,'#1c1040');box(-4,-228,8,132,'#d9fbff',4);for(let i=0;i<4;i++)curve(-40+i*3,-196+i*22,0,-216+i*22,40-i*3,-196+i*22,'#d9fbff',8);done();g.restore()}
    for(const[X,dl]of[[960,0],[520,.35],[1400,.55],[740,.8],[1200,1.05]]){const t0=a+.12-dl,k=clamp(t0/.75);if(t0<0)continue;const y=lerp(-300,1300,k);g.save();fade(X===960?1:.6);line(X-(y+300)*.0,-400,X,y,alpha('#c79bff',.75),X===960?13:8);line(X,max(-400,y-260),X,y,'#ffffff',X===960?9:5);hatNhan(X,y,X===960?42:24,2);g.restore();for(const yy of[60,1040]){const h=t0-(yy+300)/1600*.75;burst(X,yy,h,{n:12,r:X===960?170:90,c:['#fff','#c79bff','#ff9ad0'],size:14,seed:X})}}
    done();g.restore()}vignette(.25)}
});
function hatNhan(x,y,r,seed=0){glow(x,y,r*2.1,'#c79bff',.7);for(let i=0;i<8;i++){const a=i/8*TAU+seed,q=r*.52;dot(x+cos(a)*q+r*.05,y+sin(a)*q+r*.06,r*.46,i%2?'#a82f6a':'#5a3bb0');dot(x+cos(a)*q,y+sin(a)*q,r*.44,i%2?'#ff6a9a':'#9a7af0');dot(x+cos(a)*q-r*.13,y+sin(a)*q-r*.14,r*.14,'#ffffffaa')}dot(x,y,r*.62,'#ff8a5a');dot(x-r*.1,y-r*.12,r*.46,'#ffb27a');if(r>30){eyes(x+r*.12,y+r*.06,r*.17,{gap:2.6,look:[.7,.6],mood:-1,bc:'#4a1033'});curve(x-r*.12,y+r*.36,x+r*.12,y+r*.28,x+r*.34,y+r*.36,'#4a1033',r*.07)}}
function sunXa(x,y,q){glow(x,y,520,'#ff7ab0',.55);glow(x,y,260,'#ffd0a0',.9);for(let i=0;i<3;i++)ring(x,y,90+i*70+20*q,alpha('#ffb0d0',.5-.13*i),14-3*i);dot(x,y,34,'#fff')}

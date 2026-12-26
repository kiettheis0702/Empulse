// ===== H. NÓI THẬT VÀ TIN MỪNG: có hạn, nặng hơn, đêm mồ côi, ta mới lạ, tỉ lệ, bao gạo, bowling, Sao Thủy =====
KZ.enter({'co-han':{type:'zoom',x:1180,y:560,len:.7},'nang-hon':{type:'wipe',dir:'right',len:.6},'dem-mo-coi':{type:'zoom',x:1300,y:620,len:.7},'ta-moi-la':{type:'iris',x:960,y:560,len:.6},'ti-le':{type:'flash',len:.5,c:'#fff3c9'},'bao-gao':{type:'push',dir:'up',len:.6},'sao-ghe':{type:'wipe',dir:'left',len:.6},'sao-thuy':{type:'push',dir:'right',len:.6}});
// hành tinh tối còn ngái ngủ: mở mắt dần theo o.mo
function toiTinh(x,y,r,c,o={}){const {mo=1,look=[0,0],smile=.3,open=0,mood=0,seed=0,ang=-2.3,mat=1}=o;if(r<=0)return;dot(x,y,r,dark(c,.45));clip(()=>g.arc(x,y,r,0,TAU),()=>{dot(x+cos(ang)*r*.3,y+sin(ang)*r*.3,r*.96,c);for(let i=0;i<3;i++)oval(x+(rand(seed+i)-.5)*r*1.3,y+(rand(seed+i*3+1)-.5)*r*1.4,r*(.3+.3*rand(i+seed)),r*.09,lite(c,.16),-.25);dot(x+cos(ang)*r*.5,y+sin(ang)*r*.5,r*.2,alpha(lite(c,.5),.35))});if(mat){eyes(x,y-r*.06,r*.2,{gap:2.7,look,mood,shut:max(1-mo,blink(T,seed)),bc:'#0d0524'});if(r>24)mouth(x,y+r*.36,r*.36,{smile,open,c:'#0d0524'})}}
// tám hành tinh của ta: i = 0..7
const TAM=[['#b8a9a0',.42],['#ffcf7a',.62],['#2f8fe0',.66],['#ef6a45',.5],['#e8a878',1.25],['#f0cf8a',1.02],['#8fe0dc',.8],['#4f78f0',.78]];
function hanhTinh(i,x,y,R,o={}){const {look=[0,0],smile=.5,open=0,mood=0,rot=0,mat=1,shut}=o,[c,k]=TAM[i],r=R*k,d=dark(c,.22),l=lite(c,.35);at(x,y,rot);if(i===5){g.save();g.beginPath();g.rect(-3*r,-3*r,6*r,3*r);g.clip();g.beginPath();g.ellipse(0,0,r*1.75,r*.42,-.12,0,TAU);pen('#d9a860',r*.22);g.restore()}
  dot(0,0,r,d);clip(()=>g.arc(0,0,r,0,TAU),()=>{dot(-r*.16,-r*.16,r*.98,c);if(i===0)for(let q=0;q<7;q++){const a=q*2.4,u=r*(.35+.55*rand(q+2));dot(cos(a)*u,sin(a)*u,r*(.1+.09*rand(q)),d)}else if(i===2){g.save();g.scale(r/104,r/104);path(_LAND[0],'#45c46a');path(_LAND[1],'#45c46a');g.restore();box(-r*.8,-r*.72,r*.9,r*.12,'#ffffffcc',r*.06);box(-r*.1,r*.66,r*.8,r*.11,'#ffffffcc',r*.06)}else for(let q=0;q<5;q++){const y0=-r*.8+q*r*.4;box(-r*1.1,y0,r*2.2,r*(.1+.07*rand(q+i)),q%2?d:l,r*.05)}if(i===4)oval(r*.42,r*.5,r*.26,r*.14,'#c9503a');glow(-r*.5,-r*.5,r*.7,'#ffffff',.3)});
  if(i===5){g.save();g.beginPath();g.rect(-3*r,0,6*r,3*r);g.clip();g.beginPath();g.ellipse(0,0,r*1.75,r*.42,-.12,0,TAU);pen('#ffdf9a',r*.22);g.restore()}
  if(mat){const e=max(r*.17,7);eyes(0,-r*.1,e,{gap:2.9,look,mood,seed:i,shut,bc:'#2a1440'});mouth(0,r*.26,r*.36,{smile,open,c:'#2a1440'})}done()}
KZ.film({
'co-han'(s){const t=s.t,A=s.at('After a hundred'),a=s.on('This is not forever',.8,-.1,inOut),b=s.on('After a hundred',1.2,.2,inOut),k=clamp((t-A)/(s.at('sea floor')-A+.2)),K=k*k*(3-2*k),z=s.on('almost everywhere',1.4,.5,inOut),h=max(0,s.hit('sea floor'));const[sx,sy]=h>0&&h<.4?shake(16*(1-h/.4)):[0,0];bg('#1a0b3a');
  camera(lerp(lerp(700,960,b),960,z)+sx,lerp(lerp(690,455,b),800,z)+sy,lerp(lerp(1.7+.12*t/3,.86,b),1.75,z));
  const day=930,tran=lerp(120+300*a,day+6,K),vom=(X)=>{const u=(X-960)/330;return min(tran,640+u*u*330)};
  // trời hồng đêm và hải đăng nhỏ trên nóc
  box(-900,-900,3800,1000,vgrad(-500,40,...TROI.hong));for(let i=0;i<80;i++)dot(-800+rand(i)*3600,-520+rand(i+4)*480,2+3*rand(i),'#ffffff');
  // nước ấm còn lại
  box(-900,20,3800,1000,vgrad(100,930,'#2a5ab0','#1a2f80','#2a1660'));motes(40,{c:['#7fffd0','#ffd0a0'],r:5,a:.6,t});glow(960,900,620,'#ff8a3a',.75);
  // đáy biển + suối nóng
  for(let i=0;i<4;i++)dai(day+i*46,16,['#4a2a5e','#3f2352','#331b46','#28143a'][i],i+4,{x0:-900,x1:2900});for(const[X,H1]of[[900,120],[1010,170],[1090,90]]){hoiNuoc(X,day-H1,{h:150,w:14,c:'#ffd9b0',c2:'#d98a6a',seed:X,n:8,lean:10,sp:.3});path(`M${X-44} ${day+16}L${X-16} ${day-H1}H${X+16}L${X+44} ${day+16}Z`,'#8a4a5a');path(`M${X+4} ${day-H1}H${X+16}L${X+44} ${day+16}H${X+16}Z`,'#5f3048');oval(X,day-H1,16,6,'#ffb347')}
  // sinh vật: tụ dần về túi nước ấm
  const w=x=>lerp(x,960+(x-960)*.2,K),wo=K>.05?1:0,lk=[lerp(.3,0,K),lerp(0,-1,max(a,K))];
  sua(w(520),lerp(560,740,K),lerp(.72,.34,K),{c:'#ff9ae0'});caDen(w(860),lerp(720,800,K),lerp(.72,.36,K),{});vk(w(470),lerp(800,880,K),lerp(.62,.36,K),{c:'#7fe0a0',look:lk,smile:wo?-.3:.5,mood:wo,open:h>0&&h<1?.5:0});vk(w(1330),lerp(760,875,K),lerp(.62,.36,K),{c:'#ffb35a',dir:-1,look:lk,smile:wo?-.3:.5,mood:wo,seed:3});tom(w(1130),lerp(860,905,K),lerp(.66,.36,K),{dir:-1,mood:wo});sua(w(1600),lerp(500,730,K),lerp(.6,.3,K),{c:'#7fd8ff',seed:4});for(let i=0;i<9;i++)fish(w(200+i*190),lerp(420+120*rand(i),800+60*rand(i+3),K),lerp(.4,.22,K),{c:'#5fd8c8',f:'#d8ff7a',dir:i%2?-1:1,seed:i});
  // băng hồng tím hạ xuống
  const bang=(d,c)=>{g.beginPath();g.moveTo(-900,30);for(let i=0;i<=76;i++){const X=-900+i*50;g.lineTo(X,min(vom(X),tran+22*sin(i*1.3)*(1-K))-d+(i%2?9:-9))}g.lineTo(2900,30);g.closePath();fill(c)};bang(0,'#8a62d8');bang(26,'#b48cf0');bang(70,vgrad(30,930,'#fbeaff','#e2c4ff','#c29af4'));
  for(let i=0;i<12;i++){const X=-700+i*290,Y=vom(X)-110;if(Y<150)continue;line(X,110,X+30*sin(i*4),lerp(110,Y,.5),'#ffffff99',5);line(X+30*sin(i*4),lerp(110,Y,.5),X-20,Y,'#ffffff99',5)}
  dai(30,8,'#ffffff',5,{x0:-900,x1:2900,h:34});haiDang(560,36,.4,{den:1,tuyet:1});chum(560,36-250,-.12+.2*sin(t*.8),{L:1600,al:.6,mo:.07});
  if(h>0)for(const X of[200,1700,2300,-300])puff(X,day-10,h,{r:150,c:'#e2c4ff',n:7});done();
  const n=b*(1-z);if(n>0){at(1490,150);g.save();fade(n);box(-350,-66,700,132,'#1a0b3aee',26);text(0,4,'100,000 YEARS',74,{c:'#ffd6f0',w:900});g.restore();done()}vignette(.36,'#12062e')},
'nang-hon'(s){const t=s.t,a=s.hit('three and a half'),n=clamp((a+.05)/.35),v=a>.2?elastic(clamp((a-.2)/1.4)):0,b=s.on('it could keep',1.1,.25,inOut),y=s.on('for billions',.8,.1,inOut);const P=['#04302e','#0a5a4c','#1f9a76','#a8f0b0'];const[sx,sy]=a>.28&&a<.6?shake(20*(1-(a-.28)/.32)):[0,0];
  bg(P[0]);const HX=1330,HY=lerp(-420,574,inCubic(clamp(n*1.35)));camera(lerp(960,HX,b)+sx,lerp(560,560,b)+sy,lerp(1,lerp(1.95,1.75,y),b)+.02*sin(t*.6));
  box(-900,-900,3800,2400,vgrad(-100,1000,P[0],P[1],P[2]));stars({n:70,seed:9,c:['#d8ffe0','#ffffff']});dot(330,210,84,'#d8ffd0');dot(360,190,78,P[1]);dai(840,40,'#127a5e',3,{x0:-900,x1:2900});dai(900,30,'#0a5a4c',8,{x0:-900,x1:2900});
  // bập bênh
  const q=lerp(-.02,.16,v)+.012*sin(t*1.4);path('M960 720L1050 960H870Z','#ffb347');path('M960 720L1050 960H980Z','#e07a2a');at(960,722,q);box(-560,-20,1120,40,'#5a2348',20);box(-560,-20,1120,14,'#a8486a',8);for(const d of[-1,1])box(d*430-90,-44,180,28,'#ffd34d',14);
  // Trái Đất nhẹ bên trái
  const ne=a>.2?abs(sin(min(PI,(a-.2)*4)))*130*(a<1?1:0):0;at(-430,-150-ne,-q);cau(0,0,106,{tuyet:1,bang:1,may:0,hd:1,atmo:'#bff5e0'});eyes(0,-6,20,{gap:3,look:[.9,a>0&&v<.3?-.9:-.2],mood:a>0?1:0});mouth(0,40,34,{open:a>0&&a<1.4?.8:0,smile:a>0?-.2:.6});done();done();
  // hành tinh nặng
  if(n>0){const X=HX+20*sin(q),Y=HY+4*sin(t*1.4),R=218;glow(X,Y,R*1.6,'#c8ffd0',.3);dot(X,Y,R,'#4a9ad8');clip(()=>g.arc(X,Y,R,0,TAU),()=>{dot(X-26,Y-26,R,'#e8fbff');for(let i=0;i<7;i++)curve(X-200,Y-150+i*52,X-40+60*sin(i*2),Y-180+i*56,X+200,Y-140+i*52,'#b4e0f4',7)});
    // cắt mở: băng, biển, đá, lõi
    if(b>0){const o=b*(PI+.01);clip(()=>{g.moveTo(X,Y);g.arc(X,Y,R+2,PI/2-o,PI/2+o);g.closePath()},()=>{dot(X,Y,R,'#e8fbff');dot(X,Y,R-24,'#0f6a8a');const so=(r,c,f,am)=>{g.beginPath();for(let i=0;i<=80;i++){const A=i/80*TAU,k=r+am*sin(A*14+t*f);i?g.lineTo(X+cos(A)*k,Y+sin(A)*k):g.moveTo(X+cos(A)*k,Y+sin(A)*k)}g.closePath();fill(c)};so(R-32,'#1fb0c0',2.4,4);so(R-52,'#179aae',-2,3.5);so(R-70,'#107f98',1.6,3);
      for(let i=0;i<13;i++){const A=i/13*TAU+t*.09,r=R-56+8*sin(t*2+i);at(X+cos(A)*r,Y+sin(A)*r,A+PI/2);i%4===0?sua(0,0,.15,{c:'#ffb0e8',seed:i}):i%4===2?vk(0,0,.14,{c:'#ffd34d',seed:i,smile:.8}):fish(0,0,.21,{c:i%2?'#ffe27a':'#ff9ad0',f:'#ffffff',seed:i});done()}
      so(R-96,'#7a4a5a',.2,3);dot(X,Y,R-104,'#a85a4a');dot(X,Y,R-134,'#e8703a');dot(X,Y,R-162,'#ffb52e');glow(X,Y,90,'#fff0a0',.8)})}
    if(b<.6){g.save();fade(1-b*1.7);eyes(X,Y-20,38,{gap:2.8,look:[-.8,.2]});mouth(X,Y+66,72,{smile:.9});g.restore()}else{eyes(X,Y-10,17,{gap:2.8,look:[.3*sin(t),0]});mouth(X,Y+18,30,{smile:.9})}}
  if(a>.28)for(const d of[-1,1])puff(HX+d*250,860,a-.28,{r:130,c:'#7fd0a0',n:7});done();
  const m=s.on('three and a half',.4,-.45)*(1-b);if(m>0){at(1330,196,.04,lerp(.7,1,outBack(m)));g.save();fade(m);box(-170,-74,340,148,'#04302e',28);text(0,4,'×3.5',118,{c:'#ffe27a',w:900});g.restore();done()}vignette(.3,'#021a18')},
'dem-mo-coi'(s){const t=s.t,a=s.on('One survey',.7,.35,inOut),v=s.at('about twenty'),c=s.on('That number',.7,.25,inOut);const mau=['#2a5a78','#5a2f7a','#1f6a6a','#7a2f6a','#3a3f8a'];
  const toi=()=>{bg('#050a18');camera(lerp(900,1000,s.p*3),540,1.1+.03*t);box(-900,-700,3800,2400,vgrad(0,1080,'#050a18','#0a1a2e','#1f0f38'));stars({n:70,seed:23,a:.6});for(let i=0;i<17;i++){const x=130+(i%6)*335+(floor(i/6)%2)*150+70*(rand(i+2)-.5),y=190+floor(i/6)*350+90*(rand(i+5)-.5),r=60+80*rand(i+9),k=clamp((t-.05-i*.13)/.35);toiTinh(x,y,r,mix('#050a18',mau[i%5],.35+.65*k),{mo:k,look:[.8*sin(t*.8+i*2),.3*cos(t+i)],seed:i,smile:.1,mood:.5})}done();vignette(.45,'#02040c')};
  const sao=()=>{bg('#0a1030');const h=max(0,t-v+.1);camera(960,540,lerp(1.18,1,clamp(h/1.5)));box(-900,-900,3800,2800,rgrad(700,560,80,1500,'#1f7a8a','#143a68','#1a1248'));for(let i=0;i<200;i++){const A=i*.31,r=280+i*6.4;glow(960+cos(A)*r*1.2,560+sin(A)*r*.62,30+30*rand(i),['#7fe8e0','#ff8ad0','#b48cff'][i%3],.16);dot(960+cos(A)*r*1.2+30*rand(i+4),560+sin(A)*r*.62,2+3*rand(i),'#ffffff')}
    const X=700,Y=560;matTroi(X,Y,128,{look:[sin(t*1.6)*.9,cos(t*1.6)*.6],mood:.8,smile:.4,open:h>.8?.35:0,c:['#fff6b8','#ffd23f','#ff9a1f','#ff5a7a']});
    for(let i=0;i<20;i++){const k=outBack(clamp((h-i*.075)/.4)),A=i/20*TAU+t*.12,R=i%2?320:430;if(k<=0)continue;toiTinh(X+cos(A)*R*1.12,Y+sin(A)*R*.98,(38+18*rand(i+3))*k,mau[i%5],{look:[-cos(A)*.8,-sin(A)*.8],seed:i,smile:.6})}
    // số đếm co giãn theo thanh sai số
    if(h>.7){const p=clamp((h-.7)/.4),w=c*(1+.18*sin(t*5));at(1500,430,.03*sin(t*7)*c,lerp(.7,1,outBack(p))*(1+.08*sin(t*5)*c));g.save();fade(p);text(0,0,'≈20',210,{c:mix('#ffe27a','#ff9ad0',c*.6),w:900,outline:14,oc:'#1a1248'});g.restore();done();if(c>0){const L=lerp(0,270,c)*(.86+.2*sin(t*3)),R=lerp(0,300,c)*(.86+.2*sin(t*2.3+1));line(1500-L,620,1500+R,620,'#ffffff',14);line(1500-L,580,1500-L,660,'#ffffff',14);line(1500+R,580,1500+R,660,'#ffffff',14);dot(1500,620,26,'#ff9ad0');dom2Hoi(1500,790,c)}}
    done();vignette(.35,'#0a0626')};
  lat(s.on('One survey',.7,.3,x=>x),toi,sao,'left')},
'ta-moi-la'(s){const t=s.t,h=s.hit('It is a planet with one'),m=clamp((h+.1)/.6),a=s.on('It is a planet with one',1,.4,inOut),e=s.on('a planet with one',1.4,-.6,inOut);bg('#4a0f28');camera(960,lerp(560,470,e),lerp(1.02,1.42,e)+.03*s.p);
  box(-300,-300,2600,1200,vgrad(0,860,'#5a1230','#9a2446','#c93a55'));for(let i=0;i<9;i++)box(-160+i*270,-200,120,1060,'#ffffff0d');box(-300,830,2600,30,'#ffb98a');box(-300,860,2600,500,'#3a0d22');
  // tranh các hành tinh tối trên tường: thứ quá thường
  for(const[x,i]of[[190,0],[500,1],[1420,2],[1730,3]]){box(x-120,190,240,270,'#ffb347',8);box(x-102,208,204,234,'#1a0b2e');toiTinh(x,325,72,['#2a5a78','#5a2f7a','#1f6a6a','#7a2f6a'][i],{mo:0,smile:.1,seed:i})}
  // đèn rọi
  g.save();fade(.35+.35*m);poly([[930,-300],[990,-300],[1290,840],[630,840]],vgrad(-100,840,'#ffe9b0','#ffe9b011'));g.restore();
  // bục và lồng kính
  path('M780 840L810 640H1110L1140 840Z','#ffd9b0');path('M1000 640H1110L1140 840H1030Z','#d9a07a');box(780,616,360,32,'#ffb347',10);const Y=440;glow(960,Y,360*m,'#ffd34d',.8);
  g.save();g.beginPath();g.rect(700,100,520,520);g.clip();matTroi(960,Y,74,{look:[cos(t*1.3),sin(t*1.3)*.5],smile:.9,quang:m});const A=t*1.3;const X2=960+cos(A)*140,Y2=Y+sin(A)*46;ring(960,Y,0,'#fff');g.beginPath();g.ellipse(960,Y,140,46,0,0,TAU);pen('#ffffff88',4);if(sin(A)<0){hanhTinh(2,X2,Y2,42,{mat:0});matTroi(960,Y,74,{look:[cos(A),sin(A)*.5],smile:.9,quang:0})}else hanhTinh(2,X2,Y2,42,{smile:.8});g.restore();
  g.save();fade(.28);path('M790 616V400C790 220 1130 220 1130 400V616Z','#ffffff');g.restore();curve(820,560,810,340,880,296,'#ffffffcc',10);
  // tấm vải phủ kéo lên
  if(m<1){const y=-inCubic(m)*760;at(0,y,.0);path(`M760 640Q770 230 960 226Q1150 230 1160 640Q1120 600 1080 640Q1040 604 1000 640Q960 604 920 640Q880 604 840 640Q800 604 760 640Z`,'#5a48b8');path('M1010 232Q1150 250 1160 640Q1120 600 1080 640Q1090 400 1010 232Z','#43349a');for(let i=0;i<4;i++)curve(860+i*60,290,840+i*70,450,850+i*72,620,'#7a6ae0',7);text(960,470,'?',170,{c:'#ffe27a',w:900,qa:m<=0});done()}
  // khách xem: hành tinh tối chen nhau, đèn chớp
  const kh=[[150,900,150,0],[470,960,120,1],[1420,950,130,2],[1760,900,160,3],[760,1010,100,4],[1130,1010,96,0]];kh.forEach(([x,y,r,c],i)=>{const n=h>0?abs(sin(t*7+i*1.3))*26:4*sin(t*2+i);toiTinh(x,y-n,r,['#3a7a98','#7a4fa0','#2f8a86','#a04a8a','#5a5fb8'][c],{look:[(960-x)/800,-.9],smile:.6,open:h>0?.6:0,seed:i+4,mood:h>0?1:0});if(i%2===0){at(x+(x<960?1:-1)*r*.8,y-n-r*.35,x<960?-.25:.25);box(-40,-28,80,56,'#1b0b3a',10);box(-16,-40,32,14,'#1b0b3a',4);dot(0,0,19,'#8fd8ff');done()}
    const f=h>.1?frac((t+i*.37)*1.1):1;if(f<.14&&i%2===0){glow(x+(x<960?1:-1)*r*.8,y-r*.6,260,'#ffffff',.95*(1-f/.14))}});
  for(const X of[330,620,1290,1590]){box(X-8,770,16,150,'#ffd34d');dot(X,764,16,'#ffe9a0')}curve(330,790,475,860,620,790,'#e4485f',14);curve(1290,790,1440,860,1590,790,'#e4485f',14);done();vignette(.34,'#2a0616')},
'ti-le'(s){const t=s.t,a=s.on('because you still',.9,.1,inOut),b=s.on('The chance',1,.2,inOut),n=s.on('about six',.5,.2),d=s.on('is thrown out',.8,.2);bg('#7fd8f8');camera(lerp(lerp(640,960,a),960,b),lerp(lerp(470,540,a),540,b),lerp(lerp(1.7,1.08,a),1,b));box(-900,-900,3800,2800,vgrad(-100,1100,'#4fc0f4','#a8ecf8','#fff6cf'));rays(560,470,{r:2200,a:.22,c:'#fff3b0',n:16});for(let i=0;i<7;i++)cloud(-100+i*350+t*10,120+rand(i)*150+(i%2)*700,.8+.4*rand(i),'#ffffff',{b:'#d8f2fa'});
  // Mặt Trời buộc dây hai nút, Trái Đất xanh vẫn ở đây
  const keo=d*bump(s.hit('is thrown out'),.2,.6,.9,1.4)*70,X=1330+keo+8*sin(t*1.3),Y=560+10*sin(t*1.1);dayThung(690,500,X-150,Y-6,'#ffb347',24,30*sin(t*2)*(1-keo/70));
  for(const[x,y]of[[1010+keo*.5,545],[1060+keo*.6,548]]){at(x,y,.2*sin(t+x));oval(-26,-22,30,20,'#e07a2a',.7);oval(26,-22,30,20,'#e07a2a',-.7);oval(-26,-22,14,8,'#7a3a1a',.7);oval(26,-22,14,8,'#7a3a1a',-.7);dot(0,0,24,'#ffb347');done()}
  matTroi(520,480,230,{look:[.9,.1],smile:.9,open:a>.5&&t<4?.3:0});for(const[a1,b1,x1,y1]of[[655,640,745,503],[715,380,815,508]]){curve(a1,b1,(a1+x1)/2+34,(b1+y1)/2+(b1>500?40:-30),x1,y1,'#ff8a1f',40);dot(x1,y1,34,'#ffb52e')}
  cau(X,Y,170,{lon:-.3+t*.35,hd:1,atmo:'#ffffff',ang:PI});eyes(X,Y-14,28,{gap:3,look:[-.9,keo>10?-.3:0],mood:keo>10?1:0});mouth(X,Y+46,52,{smile:keo>10?-.2:.9,open:keo>10?.6:0});
  if(n>0){at(960,922,-.02,lerp(.7,1,outBack(n)));g.save();fade(n);box(-490,-84,980,168,'#0b4a78',34);text(0,5,'6 in 1,000,000',112,{c:'#ffe27a',w:900});g.restore();done()}done();vignette(.14,'#0b4a78')},
'bao-gao'(s){const t=s.t,a=s.on('Six of them',.8,.25,inOut),b=s.on('Close your eyes',.8,.35,inOut),c=s.on('take one grain',.7,-.3,inOut),f=s.on('That is how',.8,.2,inOut),D=clamp((t+.35)/2.4);bg('#ffcf8a');camera(lerp(lerp(960,900,a),1090,b),lerp(lerp(560,760,a),lerp(600,560,f),b),lerp(lerp(1,2.5,a),lerp(1.25,1.4,f),b));
  // bếp ấm
  box(-900,-900,3800,2000,vgrad(-100,800,'#ffb06a','#ffd99a'));for(let i=0;i<13;i++)for(let j=0;j<4;j++)box(-200+i*180+4,60+j*110+4,172,102,(i+j)%2?'#ffc47e':'#ffce8e',8);box(1220,90,420,300,'#7a3a2a',14);box(1240,110,380,260,vgrad(110,370,'#8fe0f8','#fff3c9'));box(1424,110,12,260,'#7a3a2a');dot(1330,200,44,'#ffe27a');box(130,250,560,22,'#a8553a',6);for(const[x,h,q]of[[180,96,'#e4485f'],[290,124,'#19a7a0'],[410,86,'#ffd34d'],[530,110,'#7a4fd0']]){box(x,250-h,86,h,q,14);box(x+8,250-h-14,70,18,'#fff3df',6)}
  box(-900,820,3800,800,'#c9653f');box(-900,820,3800,18,'#ff9a6a');
  // bao đổ nghiêng
  at(420,430,lerp(-.3,1.12,smooth(D*1.8)));path('M-150-210C-190-60-190 120-150 230Q0 270 150 230C190 120 190-60 150-210Q0-180-150-210Z','#e8c48a');path('M40-204Q110-200 150-210C190-60 190 120 150 230Q100 250 60 252C110 120 110-60 40-204Z','#c99a5a');path('M-150-210Q0-250 150-210Q0-170-150-210Z','#fff6e0');at(-10,30);oval(0,0,72,72,'#19a7a0');for(let i=0;i<5;i++)oval(-34+i*17,(i%2)*14-6,9,24,'#ffffff',.3*(i-2));done();done();
  // dòng gạo và đống gạo (hạt xếp lớp)
  const gao=(x,y,r,i,do_=0)=>{const w=13,l=23;oval(x+2,y+4,l*.62,w*.6,do_?'#8a1a3a':'#d9b88a',r);oval(x,y,l*.6,w*.56,do_?'#ff3f5a':i%3?'#fffaf0':'#fff0d8',r);if(do_)oval(x-3,y-3,6,2.5,'#ffc0c8',r)};
  if(D<1)for(let i=0;i<70;i++){const u=frac(rand(i)+t*1.5),p=quad([560,500],[760,470],[900+(rand(i+3)-.5)*130,800],u);gao(p[0],p[1],rand(i)*6+t*5,i)}
  const G=smooth(D),W2=560*G,H2=330*G;smoothPts([[900-W2,836],[900-W2*.62,836-H2*.5],[900-W2*.2,836-H2*.95],[900+W2*.2,836-H2*.95],[900+W2*.62,836-H2*.5],[900+W2,836]]);fill('#f4dcb4');
  for(let i=0;i<620;i++){const u=rand(i*1.3)*2-1,v=rand(i*2.1+5),top=H2*.94*pow(1-abs(u),.85);gao(900+u*W2*.97,834-top*sqrt(v),rand(i)*6,i)}
  const R=[[-.18,.72],[.13,.5],[-.36,.3],[.3,.2],[-.05,.32],[.02,.86]];if(D>.95)R.forEach(([u,v],i)=>{const x=900+u*560,y=834-v*300,k=s.on('Six of them',.25,-.1-i*.1);if(k>0){glow(x,y,70*k,'#ff3f5a',.7*(1-b));gao(x,y,i*1.3,0,1);if(b<1){g.save();fade(1-b);ring(x,y,26*outBack(k),'#ff3f5a',5);g.restore()}}});
  // Đom nhắm mắt nhón một hạt
  if(b>0){const px=lerp(1090,1130,f),py=lerp(lerp(500,640,bump(s.hit('take one grain'),-.4,.05,.25,.7)),470,f);const DX=1330,DY=lerp(520,500,f)+(1-b)*-500,sd=1.35;dom(DX,DY,sd,{dir:-1,shut:f>.6?undefined:1,look:[.9,.1],smile:f>.5?.95:.3,open:f>.7?.4:0,glow:lerp(.6,1,f),rh:[(DX-px)/sd,(py-DY)/sd],lh:[-80,70],fly:.3});if(c>.55){glow(px,py,110*f,'#ffffff',.8);at(px-10,py-6,-.5,lerp(1.4,2.6,f));gao(0,0,0,1);done()}}
  done();vignette(.24,'#7a2a1a')},
'sao-ghe'(s){const t=s.t,A=s.at('did come close'),r=clamp((t-.5)/(A+.5)),hit=t-(A+1.0),n=s.on('about ninety-five',1.2,.1),z=clamp((t-A+.3)/.7),q=s.on('a single planet',.9,.15,inOut);const P=['#120636','#2f0f6e','#6a1fa8','#ff5ac0'];bg(P[0]);const e=inOut(z);
  camera(960,lerp(560,lerp(430,408,q),e),lerp(1,lerp(1.5,2.5,q),e));box(-900,-900,3800,1300,vgrad(-200,420,P[0],P[1],P[2]));
  for(let i=0;i<9;i++){const y=60+i*32;line(-200,y-30*sin(i),2100,y+20*sin(i*2),alpha(i%2?'#ff5ac0':'#5ad8ff',.16),6)}
  // đường băng về điểm tụ
  const V=300,X=(x,y)=>960+(x-960)*(y-V)/(1080-V);box(-900,400,3800,1200,'#1f0a4a');poly([[X(-300,400),400],[X(2220,400),400],[X(2220,1300),1300],[X(-300,1300),1300]],'#3a1a7a');poly([[X(60,400),400],[X(1860,400),400],[X(1860,1300),1300],[X(60,1300),1300]],'#ffb06a');for(let i=0;i<10;i++){const x=60+i*180;if(i%2)poly([[X(x,400),400],[X(x+180,400),400],[X(x+180,1300),1300],[X(x,1300),1300]],'#ffc07e')}for(const x of[60,1860])line(X(x,400),400,X(x,1300),1300,'#ff5ac0',10);for(let i=0;i<5;i++){const y=620,x=X(420+i*270,y);poly([[x-10,y+26],[x,y-16],[x+10,y+26]],'#e4485f')}
  // bảng điểm: 95 ô sáng
  if((n>0||e>0)&&q<1){at(960,lerp(-200,212,e)-420*q,0,.86);box(-330,-150,660,250,'#120636',22);box(-318,-138,636,226,'#1f0a4a',16);ring(0,0,0,'#fff');for(let i=0;i<100;i++){const x=-293+(i%20)*30,y=-112+floor(i/20)*26,on=i<95&&n*100>i,off=i>=95&&n>=1;dot(x+8,y+10,8,on?'#8fffb0':off?'#ff4a6a':'#4a2f8a')}const k=clamp(n*1.2);if(q<=0&&n>.35){at(0,54,0,lerp(.75,1,outBack(clamp((n-.35)*4))));text(0,0,'95 / 100',62,{c:'#ffe27a',w:900});done()}done()}
  // những lần thử khác: sao đỏ nhỏ vụt qua sau lưng dãy ki
  if(hit>.6)for(let i=0;i<3;i++){const u=frac((hit-.6)*.75+i*.37),x=lerp(300,1640,u),y=352+i*13-60*sin(u*PI)*(i-1)*.4;for(let j=1;j<7;j++)dot(x-j*13,y,11-j*1.4,alpha('#ff6a5a',.5-.07*j));glow(x,y,46,'#ff4a6a',.6);dot(x,y,13,'#ff6a4a');dot(x-3,y-4,5,'#ffc0a0')}
  // tám ki hành tinh
  const KI=[[1,-150,408],[3,150,408],[6,-60,418],[7,62,418],[4,-105,452],[5,112,452],[0,-26,470],[2,42,474]];const sh=hit>0?exp(-hit*1.6)*.34:0;KI.forEach(([i,x,y],j)=>{const R=lerp(44,46,e),W1=sh*sin(hit*14+j*1.7);oval(960+x*1.5,y+12,R*.9,9,'#5a2a5e88');hanhTinh(i,960+x*1.5+W1*30,y-R*TAM[i][1]*.72+ -abs(W1)*10-q*16*abs(sin(t*7+j*1.1)),R,{rot:W1,look:hit>-.8&&hit<.3?[.9,.2]:[0,.8],mood:hit>-1&&hit<.8?1:0,smile:hit>.8?.9:-.1,open:hit>-.8&&hit<.4?.7:hit>1?.35+.3*q*abs(sin(t*8+j)):0})});
  // quả bóng: sao đỏ lăn lệch ra máng
  const yy=lerp(1010,440,1-pow(1-r,1.7)),k=(yy-V)/(1080-V),bx=lerp(lerp(700,900,r*1.4),2050,pow(r,2.2)),R=250*k;if(r<1)at(0,0);else at(clamp((hit+.3)/1)*500,0);const XX=X(bx,yy);oval(XX,yy+6,R*.9,R*.16,'#5a1a4e88');glow(XX,yy-R,R*2,'#ff4a6a',.5);saoDo(XX,yy-R*.96,R,{rot:t*4,look:[.6,-.6],smile:.5,open:.3,quang:.6,face:1});done();
  if(q>0)for(let i=0;i<50;i++){const u=frac(rand(i)+t*.28),x=200+rand(i+5)*1520+40*sin(t*2+i);at(x,u*760-60,t*3+i);g.save();fade(q);box(-9,-5,18,10,['#ffe27a','#5ad8ff','#ff5ac0','#8fffb0'][i%4],2);g.restore();done()}
  done();vignette(.35,'#0a0326')},
'sao-thuy'(s){const t=s.t,a=s.on('is Mercury',.7,.15,inOut),h=s.hit('is Mercury'),b=s.on('Sorry',.6,.25,inOut);bg('#ff8a5a');
  const san=()=>{camera(lerp(960,1010,s.p*2),540,1.04+.03*s.p);box(-900,-900,3800,2800,vgrad(0,1080,'#ff6a4a','#ff9a5a','#ffd38a'));for(let i=0;i<14;i++)poly([[960,1500],[960+cos(-PI+i*.24)*2600,1500+sin(-PI+i*.24)*2600],[960+cos(-PI+.12+i*.24)*2600,1500+sin(-PI+.12+i*.24)*2600]],'#ffffff14');
    // sân khấu, tám hành tinh xếp hàng, đèn rọi lướt tìm
    box(-900,800,3800,900,'#a8304a');box(-900,800,3800,24,'#ffcf7a');for(let i=0;i<15;i++)dot(-40+i*145,860,16,frac(t*1.4+i*.33)<.5?'#fff0a0':'#ff9a5a');const PX=[1010,1180,1330,1470,560,300,1640,1790],tt=clamp((t-.3)/(s.at('usual victim')+.3)),lo=[0,4,2,5,6,3,1,7,0],u=tt*8,i0=min(7,floor(u)),lx=lerp(PX[lo[i0]],PX[lo[i0+1]],smooth(frac(u)*1.5)*(tt<1?1:1));
    const DX=tt>=1?PX[0]:lx;dim(.28,'#5a1030');g.save();fade(.5);poly([[960,-300],[1040,-300],[DX+130,810],[DX-130,810]],vgrad(-200,810,'#fff6c4','#fff6c455'));oval(DX,812,140,26,'#fff6c4');g.restore();
    for(let i=0;i<8;i++){const R=i<4?96:116,r=R*TAM[i][1],near=abs(DX-PX[i])<120;hanhTinh(i,PX[i],800-r-(near?14*abs(sin(t*9)):0),R,{look:[clamp((DX-PX[i])/300,-1,1),.1],mood:near?1:.3,smile:near?-.4:.2,open:near?.5:0})}done();vignette(.3,'#5a1030')};
  const can=()=>{const q=clamp(h/3);camera(960,540,1.02+.05*q);box(-900,-900,3800,2800,vgrad(0,1080,'#ffb04a','#ff7a4a','#d9405a'));glow(-60,1120,900,'#fff0a0',.95);matTroi(-40,1130,420,{look:[.6,-.9],smile:.7,quang:.5});
    // Sao Thuỷ đứng trên ghế nghiêng, tụt dần
    const tr=20+26*sin(t*2.2)*.3;at(840,790,-.07);box(-230,0,460,34,'#7a2740',14);box(-190,34,26,330,'#5a1c30');box(160,34,26,330,'#5a1c30');done();const X=870-tr-70*b*0,Y=600;at(X,Y,-.1+.03*sin(t*3));hanhTinh(0,0,0,440,{look:[b>.4?.8:.1,b>.4?-.05:.3],mood:1,smile:b>.6?.25:-.55,shut:undefined});const nn=frac(t*.55);g.save();fade(sin(nn*PI)*(b>.7?.0:1));giot(-46,14+nn*110,20,'#8fe8ff');g.restore();if(b>.3){tay2(120,110,250,60,'#8f8078',30)}done();
    // Trái Đất chìa hoa
    if(b>0){const EX=lerp(2350,1540,b);cau(EX,560,230,{lon:t*.3,hd:1,atmo:'#ffffff',ang:PI});eyes(EX,540,38,{gap:3,look:[-.9,.1],mood:.9});mouth(EX,628,60,{smile:.35});const hx=EX-370,hy=620;tay2(EX-190,650,hx,hy,'#1f86dd',38);line(hx,hy+50,hx-10,hy-120,'#2f9e4a',14);path(`M${hx-6} ${hy-30}q-60-10-70-54q56 0 70 54Z`,'#45c46a');for(let i=0;i<7;i++){const A=i/7*TAU+.2*sin(t*2);oval(hx-12+cos(A)*42,hy-150+sin(A)*42,30,22,i%2?'#ffffff':'#ffe9f4',A)}dot(hx-12,hy-150,28,'#ffd34d')}
    done();vignette(.22,'#7a1a30')};
  lat(s.on('is Mercury',.6,.15,x=>x),san,can,'left')},
});
// con dấu hỏi nhún theo số đếm
function dom2Hoi(x,y,k){at(x,y+8*sin(T*4),.1*sin(T*3),lerp(.7,1,outBack(k)));g.save();fade(k);text(0,0,'?',150,{c:'#7fe8e0',w:900});g.restore();done()}

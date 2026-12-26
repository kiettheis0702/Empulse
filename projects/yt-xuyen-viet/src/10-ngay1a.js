// MỞ PHIM và luật chơi
function song2(x,y,c,li){for(let j=0;j<2;j++){g.beginPath();g.moveTo(x-100,y);for(let i=0;i<=10;i++)g.lineTo(x-100+i*20,y-58+j*24+9*sin(i*1.3+T*3+j));g.lineTo(x+100,y);g.closePath();fill(j?c:li)}}
const DL=980;                                                                    // tốc độ mặt đường, px/giây
function xeChay(x,y,s,off,o={}){xe(x,y,s,{lan:off/(45*s),nhun:2.4*sin(T*15)+1.6*sin(T*23),nghieng:.004*sin(T*6),...o})}
const _MYBIEN=[[-124.7,48.4],[-122.8,48.4],[-122.8,49],[-95.2,49],[-94.6,48.7],[-92,48.3],[-89.6,48],[-90.7,46.9],[-88.4,47.4],[-87.4,46.5],[-84.8,46.5],[-84.6,45.8],[-87.6,45.2],[-87.9,43],[-87.4,41.7],[-86.4,42.2],[-86.4,44],[-85,45.7],[-83.4,45.1],[-83.6,43.8],[-82.5,43.2],[-83.2,41.9],[-81.5,41.6],[-79,42.7],[-78.6,43.4],[-76.4,43.6],[-75,45],[-71.5,45],[-70.3,46.3],[-69.2,47.4],[-67.8,47.1],[-67,44.8],[-70,43.7],[-70.8,42.6],[-70,41.7],[-73.4,41.1],[-74,40.4],[-74.9,39],[-75.6,39.4],[-75.8,37.4],[-75.6,35.2],[-77.9,33.9],[-81.2,31.8],[-81.4,30.3],[-80,27],[-80.4,25.3],[-81.4,25.8],[-82.7,28],[-83.4,29.8],[-85.3,29.7],[-89.3,30.3],[-89.4,29.1],[-91.5,29.4],[-94,29.7],[-97.2,28],[-97.3,26],[-99.2,26.6],[-101.2,29.7],[-103.2,29],[-104.8,30],[-106.5,31.8],[-111,31.3],[-114.8,32.5],[-117.1,32.5],[-118.6,34],[-120.6,34.6],[-122.5,37.7],[-124.3,40.4],[-124.1,43.6],[-124,46.2]];
const _DUONG=[[-74,40.7],[-78,41],[-81.7,41.2],[-85,41.5],[-87.8,41.4],[-93.6,41.6],[-96,41.2],[-101,41],[-105,39.7],[-109,39.1],[-112.4,38.6],[-113.5,37.1],[-115.1,36.2],[-117.3,34.6],[-118.5,34]];
const _doi=s=>{const d=s.t-s.at("It's Earth");return d<0?0:min(5,floor(d/.62)+1)};
function hanhTinh(x,y,r,i,xoay=0){                                               // Trái Đất qua sáu thời: dung nham, biển sớm, biển lục, đất gỉ, tuyết, hôm nay
  if(i>=5){earth(x,y,r,{spin:.62+xoay*.1});return}const D=[['#e8401f','#7d1238','#ffd34d',['#ffd34d','#5a1445','#8a1c40'],40],['#2f6fc4','#173a80','#a9d8f0',['#2a2350','#3b3068','#4a90dd'],22],['#2fae6a','#0c5f50','#ffd07a',['#ff9f43','#ffb866','#8f5a3a'],24],['#3f8fb5','#1c4a70','#ffd9a0',['#c4553a','#a03f34','#d97a4a'],22],['#e9f6ff','#a9c8ea','#ffffff',['#cfe6f7','#bcd9f0','#ffffff'],30]][i];
  sphere(x,y,r,D[0],{sh:D[1],li:D[2],rim:'#fff6d8',atmo:D[2],draw(R){for(let j=0;j<D[4];j++){const a=rand(j+3+i*50)*TAU+xoay,q=R*.95*sqrt(rand(j+9+i*50));blob(cos(a)*q,sin(a)*q,R*(.06+.13*rand(j+i*9)),D[3][j%3],{seed:j+i*7,t:0,amp:.26,n:10,sy:i===2?.4:1})}}})}
const _xyMy=([a,b])=>[(a+96)*30.5,-(b-38.2)*37.5];
function duongTren(p){const P2=_DUONG.map(_xyMy),L=[0];for(let i=1;i<P2.length;i++)L.push(L[i-1]+hypot(P2[i][0]-P2[i-1][0],P2[i][1]-P2[i-1][1]));const d=clamp(p)*L[L.length-1];let i=1;while(i<L.length-1&&L[i]<d)i++;const k=(d-L[i-1])/(L[i]-L[i-1]);return{i,x:lerp(P2[i-1][0],P2[i][0],k),y:lerp(P2[i-1][1],P2[i][1],k),a:atan2(P2[i][1]-P2[i-1][1],P2[i][0]-P2[i-1][0]),P2}}
function veTuyen(p,c='#ff5a4d',w=13,vien='#ffffff'){const q=duongTren(p);const pp=()=>{g.beginPath();g.moveTo(...q.P2[0]);for(let j=1;j<q.i;j++)g.lineTo(...q.P2[j]);g.lineTo(q.x,q.y)};pp();pen(vien,w+10);pp();pen(c,w);return q}
function xeTren(x,y,s,a,o={}){at(x,y,a,s);box(-62,-30,124,60,'#1b0b3a55',18);box(-64,-34,128,60,XE.than,18);box(-64,-34,128,14,XE.sang,12);box(-40,-26,66,44,XE.kem,10);box(28,-26,16,44,'#22346b',6);box(-54,-24,10,40,'#22346b',5);box(-30,-16,22,24,'#ef4668',5);box(-4,-18,24,12,'#2f6df0',6);box(-4,0,24,12,'#ffd34d',4);dot(62,-22,6,'#fff7d0');dot(62,16,6,'#fff7d0');done()}
function nenBan(c1='#c98a52',c2='#a86a3c'){bg(c1);for(let i=0;i<9;i++){box(-60,i*132,2040,124,i%2?c1:mix(c1,c2,.22),4);for(let k=0;k<5;k++)curve(rand(i*5+k)*1900,i*132+30+k*18,rand(i*5+k)*1900+160,i*132+20+k*18,rand(i*5+k)*1900+320,i*132+34+k*18,alpha(c2,.5),4)}}
KZ.film({
'lop-chay'(s){                                                                    // xe to chạy trên biển lửa, lốp chảy, rồi máy lùi ra thấy cầu dài
  const off=s.t*DL+300,lui=s.on('the road is already',1.9,.1,inOut),can=1-s.on('You left',1.1,.1,inOut),k=lerp(lerp(1,.42,lui),2.35,can),cx=lerp(lerp(900,960,lui),1120,can),cy=lerp(lerp(600,430,lui),745,can),y=842;
  g.save();at(960,540,0,lerp(1.08,1,lui)+.45*can);g.translate(-960,-540);magma(off*lerp(1,.5,lui),{hz:lerp(500,600,lui),phunN:4});done();g.restore();
  const T0=s.hit('sea of lava');
  if(lui>.02){g.save();fade(lui);const mx=1430,my=250;glow(mx,my,430,'#ff9a5c',.6);sphere(mx,my,210,'#8a3a5e',{ang:2.4,sh:'#4a1548',li:'#ff9a6a',rim:'#ffd0a0',draw(R){for(let i=0;i<16;i++){const a=rand(i+3)*TAU,q=R*sqrt(rand(i+9));blob(cos(a)*q,sin(a)*q,R*(.08+.13*rand(i)),i%3?'#ff8a3c':'#5a1f50',{seed:i,t:0,amp:.2})}}});g.restore()}
  const dx=shake(5*(1-lui)+1);camera(cx-dx[0],cy-dx[1],k===1?1:k);
  if(lui<.9)phun(vong(1500-off*.42,1700)-60,y+30,560,s.t+.4,{seed:3,w:80});
  cauSau(y,off,CAU,{gian:760,sau:900});
  const lp=.55+.45*smooth(s.t/1.2);
  xeChay(860+26*sin(s.t*1.3),y-20,1.72,off,{chay:lp,lai:{look:[.5,lerp(1,.1,s.on('and the road',.5))],open:.35+.3*sin(s.t*5)**2,smile:-.4,mood:.8,mo:1}});
  for(let i=0;i<14;i++){const q=vong(s.t*1.5+i/14,1),b=i%2?-300:290;dot(860+b-q*560,y-26-50*sin(q*PI)*rand(i),20*(1-q)*(.5+rand(i)),i%3?'#ff7a2a':'#231a45')}
  puff(560,y-20,vong(s.t,1.1),{n:7,r:70,c:'#5a2a6a',dur:1.1,seed:4,rise:70});puff(1150,y-20,vong(s.t+.5,1.1),{n:7,r:60,c:'#5a2a6a',dur:1.1,seed:7,rise:70});
  cauTruoc(y,off);done();
  if(lui<.5){g.save();fade(1-lui*2);magmaTruoc(off*.9);g.restore()}else{g.save();fade((lui-.5)*2);glow(960,1150,1100,'#ffb02e',.4);g.restore()}
  shock(960,900,T0,{r:1300,c:'#ffd34d',w:26})},
'duoi-ban-do'(s){                                                                 // bản đồ giấy có tuyến đường; bóc bản đồ ra, bên dưới là Trái Đất nóng chảy
  const boc=s.on('But the view',1.3,.2,inOut),ve=s.on('this road',2.4,.3,inOut);
  // lớp dưới: quả đất nóng chảy, cùng tuyến đường
  bg('#1a0733','#3d0f4d');stars({n:120,seed:3});glow(960,600,1000,['#ff6a2a','#3f8fff','#ff9a3c','#ff7a5a','#cfeaff','#4fb0ff'][_doi(s)],.5*boc);
  const xoay=s.t*.05,dz=1+.1*s.on("isn't America",5),dd=s.t-s.at("It's Earth"),q=clamp(dd/.62,0,4.999),qi=floor(q),qf=smooth((q-qi)*1.35);at(960,590,0,dz);g.translate(-960,-590);
  hanhTinh(960,590,455,qi,xoay);if(dd>0){const xx=960+480-960*qf;clip(()=>g.rect(xx,-400,2600,2200),()=>hanhTinh(960,590,455,qi+1,xoay));if(qf<.99){const hh=sqrt(max(0,455*455-(xx-960)**2));line(xx,590-hh,xx,590+hh,'#ffffff',9)}}done();
  at(975,585,0,.52);veTuyen(1,'#ffffff',16,'#5a1445');const q2=duongTren(.25+.12*(s.on('It\'s Earth',4)));xeTren(q2.x,q2.y-12,1.5,q2.a+PI);done();
  // bản đồ
  at(960,540,lerp(-.03,.55,boc),1);g.translate(-2500*boc,-900*boc*boc);
  if(boc<.999){box(-900,-500,1800,1010,'#0b032255',18);box(-920,-520,1840,1040,'#fbe8c4',18);box(-884,-486,1768,972,'#6fc7de',10);
    for(let i=0;i<7;i++)for(let j=0;j<4;j++)curve(-840+i*260+(j%2)*120,-420+j*270,-810+i*260+(j%2)*120,-440+j*270,-780+i*260+(j%2)*120,-420+j*270,'#a5e2ee',6);
    at(20,10,0,1);g.save();g.translate(12,16);poly(_MYBIEN.map(_xyMy),'#3f93ad');g.restore();poly(_MYBIEN.map(_xyMy),'#ffd98a');clip(()=>poly2(_MYBIEN.map(_xyMy)),()=>{for(let i=0;i<11;i++){const x=-560+(i%4)*46+rand(i)*30,y=-240+floor(i/2.2)*92;poly([[x-34,y+24],[x,y-34],[x+34,y+24]],'#d99a5c');poly([[x,y-34],[x+34,y+24],[x+6,y+24]],'#b87745')}for(let i=0;i<16;i++){const x=150+rand(i+4)*600,y=-260+rand(i+8)*430;dot(x,y,20,'#7cc47a');dot(x+20,y+8,16,'#5aa865')}curve(130,-330,60,-40,190,300,'#6fc7de',12);curve(60,-120,-60,-150,-190,-250,'#6fc7de',8)});poly(_MYBIEN.map(_xyMy),'#c07a3f',7);
    const q=veTuyen(ve);if(ve<.99)xeTren(q.x,q.y-10,1,q.a);
    for(const[pt,n,dx,dy,k]of[[_DUONG[0],'New York',-10,-84,1],[_DUONG[14],'Los Angeles',52,92,s.on('Los Angeles',.5)]]){const[a,b]=_xyMy(pt);if(k>0){at(a,b,0,outBack(k));path('M0 0C-34-40-34-84 0-84C34-84 34-40 0 0Z','#ef4668');dot(0,-54,13,'#fff');done();tag(a+dx,b+dy+(dy<0?-50:0),n,{p:k,size:40,b:'#1b2a55',r:0})}}
    done();for(const x of[-300,300])box(x-2,-520,5,1040,'#e2c795');}
  if(boc>.02){g.save();g.beginPath();g.moveTo(920,-520);g.lineTo(920,520);g.quadraticCurveTo(920+130*boc,300,960+60*boc,-60);g.closePath();fill('#fff6e0');g.restore()}done();
  motes(20,{c:['#ffd34d','#ff8a1f'],r:6,a:.8*boc})},
'chiec-giay'(s){                                                                  // chiếc giày bước xuống thước đường; nhấc lên thì cả đời bà nằm gọn bên dưới
  const xu=seg(s.t,.15,.8,inCubic),nh=s.on('from first cry',1,.1,inOut),ha=s.on('fits under',.55,.2,inCubic),y=760,k=1-xu+nh-ha;
  const zo=nh*(1-ha);bg('#1a5f7a','#2f9aa0','#ffd98a');glow(1500,330,520,'#fff3b0',.7);for(let i=0;i<5;i++)cloud(vong(300+i*520+s.t*26,2400)-240,130+70*rand(i+2),.8+.5*rand(i),'#d9f3e6');camera(lerp(960,860,zo),lerp(540,690,zo),lerp(1,2.7,zo));hills(560,'#1f7f8a',{seed:5,amp:50});hills(640,'#156877',{seed:8,amp:40});
  box(-20,y,2000,400,CAU.ast);box(-20,y,2000,14,CAU.ast2);box(-20,1030,2000,60,CAU.ben);
  for(let i=0;i<=40;i++){const x=120+i*42,l=i%10===0?92:i%5===0?62:36;const sg=bump(s.t-i*.05,s.at('thousand years')-.3,s.at('thousand years')-.1,s.at('thousand years')+.25,s.at('thousand years')+.6);box(x-3-3*sg,y+14,6+6*sg,l+26*sg,sg>.02?mix('#ffe08a','#ff7a45',sg):'#ffe08a',3)}
  
  // cả đời bà: năm khung ảnh nhỏ trên bề ngang ~ 8 cm (1 vạch = 2,5 cm)
  const gx=800,gw=134,hien=nh*(1-ha*.0);
  g.save();fade(clamp(hien*1.5));box(gx-10,y-12,gw+20,14,'#ef4668',6);for(let i=0;i<5;i++){const q=outBack(clamp(hien*2.4-i*.3));if(q<=0)continue;const xx=gx+13+i*27,h=[34,58,86,86,70][i];at(xx,y-10,0,q*.62);
    box(-18,-h*.62,36,h*.62,['#ff9ab0','#ffd34d','#19c3b0','#7a6cf0','#ef8a5a'][i],12);dot(0,-h*.72,19,'#ffc79a');path(i===0?'M-8-40q8-14 16 0':'M0 0',"#c98a5a");dot(0,-h*.72-9,i===4?17:15,['#c98a5a','#5a2d3e','#5a2d3e','#8f7a90','#f0f0f5'][i]);dot(0,-h*.72+4,14,'#ffc79a');dot(-6,-h*.72+4,2.6,'#1b0b3a');dot(6,-h*.72+4,2.6,'#1b0b3a');if(i===4){dot(0,-h*.72-28,9,'#f0f0f5');line(26,-34,26,0,'#7a4a2a',5)}if(i===0)curve(-5,-h*.72+11,0,-h*.72+15,5,-h*.72+11,'#1b0b3a',2);done()}g.restore();
  const nen=1+.05*sin(PI*seg(s.t,.8,1.1))+.05*sin(PI*seg(s.hit('fits under'),.3,.6));
  const go=s.t>1.4&&nh<=0?max(0,sin((s.t-1.4)*5.2)):0;at(865,y-560*k-14*go,-.12*k-.045*go,1.36*nen,1.36/nen);                                       // giày
  path('M-210-300C-206-460-190-700-196-900H20C16-700 30-460 34-300Z','#25407f');path('M-60-900H20C16-700 30-460 34-300H-20C-30-520-40-700-60-900Z','#1b2f63');box(-222,-330,268,54,'#36559f',14);
  path('M-214-280C-232-190-226-90-222-40H250C270-60 262-120 210-140C130-164 76-196 40-284C-40-268-140-266-214-280Z','#ef4668');path('M40-284C76-196 130-164 210-140C262-120 270-60 250-40H120C120-120 60-170 0-276Z','#c42a56');path('M96-40C100-104 150-138 210-140C262-120 270-60 250-40Z','#fff0d2');
  for(let i=0;i<4;i++)line(6+i*27,-206+i*20,62+i*25,-224+i*24,'#ffffff',10);box(-232,-46,492,46,'#fff0d2',18);box(-232,-20,492,20,'#d9c49a',10);path('M-196-250C-206-190-202-150-200-120H-120C-124-170-130-220-128-252Z','#ff7a92');done();
  for(const[x,q]of[[590,1],[1160,2]])for(const u of[s.t-.8,s.hit('fits under')-.38])puff(x,y+4,u,{n:6,r:86,c:'#e8d9c0',rise:26,dur:.6,seed:q});for(let i=0;i<9;i++)rock(120+i*226,1010+14*(i%2),26+12*rand(i),{c:'#5a4688',seed:i+2});done();tag(1560,190,'1 m = 1,000 years',{p:s.on('thousand years',.5)*(1-nh),size:62,b:'#ef4668',r:-.02})}
});
KZ.enter({'duoi-ban-do':{type:'zoom',len:.7,x:1430,y:250},'chiec-giay':{type:'wipe',dir:'left',len:.6}});

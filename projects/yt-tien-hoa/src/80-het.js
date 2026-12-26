// ===== CHƯƠNG 9: máy hoàn hảo, và bình minh trên đảo =====
// thằn lằn ngồi nhìn thẳng mặt. gốc = mặt đất
function matTruoc(x,y,s,o={}){const {lid=0,look=[0,0],nga=0}=o;at(x,y,nga,s);
  const du=duong([[10,-60],[150,-40],[236,-130],[214,-270],[128,-316],[96,-250],[140,-216]],9);dai(du,u=>21*pow(1-u,.8)+4,DA.toi);dai(du,u=>10*(1-u)+1,lite(DA.than,.2),-.8);
  for(const d of[-1,1]){path(`M${d*22}-96C${d*98}-128 ${d*150}-84 ${d*128}-34L${d*96}-8L${d*78}-22C${d*100}-60 ${d*70}-70 ${d*30}-34Z`,DA.toi);banChan(d*110,-6,d>0?.35:PI-.35,1.0,{ngon:1.4})}
  path('M-46 0C-66-90-56-210 0-236C56-210 66-90 46 0Z',DA.than);path('M-26 0C-40-80-34-170 0-190C34-170 40-80 26 0Z',DA.bung);
  for(const d of[-1,1]){limb(d*40,-168,d*62,-2,92,92,d,DA.toi,22);banChan(d*62,-4,d>0?PI/2-.3:PI/2+.3,1.0,{ngon:1.4})}
  path('M-34-238C-50-170-26-126 0-112C26-126 50-170 34-238Z',DA.yem);path('M-16-230C-24-180-12-146 0-136C12-146 24-180 16-230Z',lite(DA.yem,.3));
  path('M-92-350C-86-400-46-430 0-432C46-430 86-400 92-350C84-306 48-262 28-232C14-214-14-214-28-232C-48-262-84-306-92-350Z',DA.than);path('M-58-284C-30-262 30-262 58-284C46-262 36-246 28-232C14-214-14-214-28-232C-36-246-46-262-58-284Z',DA.bung);curve(-54,-280,0,-250,54,-280,DA.dam,6);path('M-22-410C-8-420 8-420 22-410C14-350 10-320 0-306C-10-320-14-350-22-410Z',lite(DA.than,.34));
  for(const d of[-1,1]){oval(d*13,-296,4.5,3.4,DA.dam);dot(d*68,-364,40,DA.toi);dot(d*68,-364,35,lite(DA.than,.2));eye(d*68,-364,29,{look,lid,lidc:DA.toi,shut:lid>.9?1:0,iris:'#3a1550'});oval(d*36,-316,7,4,DA.toi,d*.7);oval(d*46,-300,6,3.6,DA.toi,d*.7)}done()}
const cuaLe=(x,y,r,s)=>{at(x,y,r,s);box(-20,-24,300,48,'#8fa3b8',18);box(-10,-20,280,14,'#c9d6e2',7);path('M270-62C340-86 392-60 402-26L350-14V14L402 26C392 60 340 86 270 62Z','#8fa3b8');path('M276-50C330-72 372-56 386-32L340-24Z','#c9d6e2');done()};
// lưỡi dấu "được": vòng xanh có dấu kiểm
const tich=(x,y,k,s=1)=>{if(k<=0)return;at(x,y,-.12,s*k);dot(0,0,40,'#1f7a3a');dot(0,0,34,'#3fc05a');poly([[-16,0],[-4,13],[18,-13]],'#fff6df',9,false);done()};
// ĐẢO nhìn thẳng từ trên. ngay = 1 ban ngày, 0 ban đêm. b = vị trí dải nắng để đổ bóng
function daoTren(ngay,t){const C=ngay?{b1:'#2fc4c0',b2:'#7fe8d4',cat:'#ffe0a0',cat2:'#ffcf7a',l1:'#5fc04a',l2:'#8fdc5a',l3:'#3f9a3f',cay:'#2f8a3f'}:{b1:'#142a66',b2:'#2a4a8a',cat:'#4a4a86',cat2:'#3d3f7a',l1:'#25506a',l2:'#2f6478',l3:'#1d3f5c',cay:'#17344f'};
  bg(C.b1);for(let i=0;i<46;i++){const x=frac(rand(i)+t*.006*(1+rand(i+4)))*2100-90,y=1080*rand(i+50);curve(x-46,y,x,y-14,x+46,y,alpha(C.b2,.55),6)}
  const P=(k,sd)=>{const o=[];for(let i=0;i<40;i++){const a=i/40*TAU,c=cos(a),s=sin(a),q=pow(pow(abs(c)/(610+k),4)+pow(abs(s)/(400+k),4),-.25);const w=1+.025*sin(a*5+sd)+.018*sin(a*9+sd*2);o.push([960+c*q*w,540+s*q*w])}return o};
  const S=(k,c,sd=1)=>{smoothPts(P(k,sd));fill(c)};S(96+8*sin(t*1.2),alpha(C.b2,.4),2);S(56+7*sin(t*1.2+1),alpha(C.b2,.8),1.5);S(20,C.cat2);S(4,C.cat);
  // rừng quanh mép, bãi trống giữa trông như một tờ giấy
  for(let i=0;i<64;i++){const a=i/64*TAU+.05*rand(i),c=cos(a),s=sin(a),q=pow(pow(abs(c)/500,4)+pow(abs(s)/318,4),-.25)*(1-.02*rand(i+9)),x=960+c*q,y=540+s*q,r=54+34*rand(i+3);if(ngay)dot(x+22,y+8,r,'#2a5a3a44');blob(x,y,r,i%3?C.l1:C.l3,{seed:i,sp:.25,amp:.1,n:8});blob(x-r*.2,y-r*.22,r*.56,C.l2,{seed:i+4,sp:.25,amp:.12,n:7})}
  for(let i=0;i<9;i++){const a=i/9*TAU+.4,q=pow(pow(abs(cos(a))/520,4)+pow(abs(sin(a))/330,4),-.25),x=960+cos(a)*q,y=540+sin(a)*q;for(let j=0;j<8;j++){const b=j/8*TAU+i+.06*sin(t*1.5+i+j),l=86;if(ngay)curve(x+26,y+10,x+26+cos(b)*l*.6,y+10+sin(b)*l*.6-6,x+26+cos(b)*l,y+10+sin(b)*l,'#2a5a3a33',20);dai(duong([[x,y],[x+cos(b)*l*.5,y+sin(b)*l*.5-8],[x+cos(b)*l,y+sin(b)*l]],5),u=>2+13*sin(PI*pow(u,.7)),j%2?C.cay:C.l1)}dot(x,y,11,C.cat2)}}
KZ.enter({'may-hoan-hao':{type:'wipe',dir:'up',len:.6},'cung-sai':{type:'push',dir:'left',len:.6},'ly-do-con-mo':{type:'wipe',dir:'right',len:.6},'hang-dai':{type:'zoom',x:960,y:560,len:.7},'len-que':{type:'fade',len:.8,c:'#142a66'},'anh-sang':{type:'zoom',x:960,y:480,len:.8}});
KZ.film({
'may-hoan-hao'(s){const t=s.t,A=s.on('Say it never',.6,.3,inOut),B=s.on('Every sheet is',.7,.25,inOut),r=s.hit('repair the machine');
  if(A<1){// cờ lê trong tay bạn, cái máy nhìn lo lắng
    camera(lerp(960,1010,s.p*3),lerp(560,520,s.p*3),lerp(1.12,1.3,s.p*3));tiem({cua:0,den:1});const xoay=r>0?sin(t*13)*.22:0;may(960,1010,1.55,{look:[.8,-.2+.2*sin(t*2)],nap:.1+.04*sin(t*9),rung:r>0?.8:0,vui:r>0?-.5:.1,lem:0});
    const e=outBack(clamp(t/.5+.2));at(lerp(2100,1500,e),lerp(300,420,e));cuaLe(-30,0,PI+.5+xoay,1.0);tay(120,70,PI+.42+xoay*.5,1.35,{nam:.95,ao:'#ff7a3c',lat:-1});done();if(r>0)for(let i=0;i<6;i++){const u=frac(t*2.2+i/6);g.save();fade(1-u);spark(1180+cos(i*1.9)*140*u,560+sin(i*1.9)*110*u,20*(1-u*.4),'#ffe04a',i);g.restore()}done()}
  if(A>0&&B<1){g.save();fade(A);// nhìn từ trên: băng giấy tăm tắp, dấu X trên vết lem
    bg('#5b2a86','#7a45b0','#5b2a86');camera(960,540,lerp(1.2,1,A));const sp=t*640;for(let h=-1;h<4;h++){const y=-20+h*380,d=h%2?1:-1;box(-200,y-10,2400,350,h%2?'#3a1766':'#45207a');for(let i=0;i<22;i++)box(-200+((i*120+sp*d)%2640+2640)%2640,y-10,8,350,'#ffffff10')}
    for(let h=-1;h<4;h++){const y=154+h*380,d=h%2?1:-1;for(let i=0;i<9;i++){const x=((i*300+sp*d+h*150)%2700+2700)%2700-390;giay(x,y,.98,0,'tl',{bong:1})}}
    for(let i=0;i<9;i++){const u=frac(t*1.1+rand(i));g.save();fade(sin(u*PI));spark(1920*rand(i*3),1080*rand(i*5+1),34*sin(u*PI),'#ffffff',t);g.restore()}done();g.restore()}
  if(B>0){g.save();fade(B);// góc thấp: đội quân y hệt, chớp mắt cùng một nhịp
    bg('#6a35a0','#b0508f','#ff9a6a');rays(960,860,30,1500,'#ffffff',.08,t*.05);box(-200,900,2400,400,'#3a1766');camera(lerp(900,1010,s.p),lerp(600,520,B),1.05+.05*s.p);
    const l=max(bump(t,s.at('exactly the same')-.1,s.at('exactly the same')+.02,s.at('exactly the same')+.1,s.at('exactly the same')+.24),bump(t,s.at('exactly the same')+.75,s.at('exactly the same')+.85,s.at('exactly the same')+.93,s.at('exactly the same')+1.05)),lk=[.7*sin(t*2.2),-.1];
    for(let r=5;r>=0;r--){const k=[1.95,1.25,.84,.58,.4,.28][r],y=[1130,955,905,885,874,866][r],w=330*k;for(let i=-9;i<10;i++){const x=960+i*w+(r%2?w/2:0);if(x<-300||x>2220)continue;matTruoc(x,y,k,{lid:l,look:lk})}if(r>0)box(-200,300,2400,800,vgrad(300,900,'#8a3a8a00','#8a3a8a3a'))}done();g.restore()}
  vignette(.28,'#1a0a35')},
'cung-sai'(s){const t=s.t,w=s.hit('the wind changes'),W0=smooth((w+.2)/.9),f=s.hit('in exactly the same')+.15;bg(mix('#ffd98a','#4a3a86',W0),mix('#ffb27a','#7a4a9a',W0),mix('#ff8a6a','#c9608a',W0));sun(1560,220,90,{halo:2});if(W0>0){g.save();fade(W0*.92);bg('#3a2f7a','#6a4a9a','#b0608f');g.restore()}
  camera(960,lerp(560,540,s.p),lerp(1.12,1,smooth(t/3)));
  if(W0>0)for(let i=0;i<9;i++)cloud(lerp(2600,0,W0)+i*300-300+t*40,70+50*(i%3),1.7,i%2?'#2a2460':'#3a2f7a');
  hills(520,mix('#e8804a','#4a3a7a',W0),{amp:26,seed:4});box(-200,540,2400,800,mix('#d9704a','#3f2f6a',W0));
  const bay=(f>0?f:0),G=smooth((w-.1)/.7);
  for(let r=0;r<4;r++){const k=[.42,.62,.92,1.36][r],y=[610,720,880,1130][r],n=[13,9,7,5][r],dx=1920/(n-.5);oval(960,y,1300,3,'#00000000');for(let i=-1;i<n+1;i++){const x=i*dx+(r%2?dx*.5:0)+20;const h=330*k;softShadow(x+10,y,60*k,10*k,.35);line(x,y,x,y-h,'#ffd9a0',15*k);line(x-3*k,y,x-3*k,y-h,'#c98a4a',4*k);
      const rung=.09*sin(t*16)*G,rot=-PI/2*G*.94+rung,px=x+6*k,py=y-h*.72;if(bay<=0){at(px,py,rot,k*.95);lanTren(0,72,0,1,{mau:1,ngon:1.4,vay:t*(G>.4?16:2)});done()}else{const xx=px+1900*bay*bay+260*bay,yy=py-150*sin(min(1,bay)*2)*k;if(xx<2300){at(xx,yy,-1.5+bay*7,k*.95);lanTren(0,20,0,1,{mau:1,ngon:1.4,vay:t*16});done()}}}}
  if(G>0)gio({n:26,c:'#e9dcff',a:.55*G,sp:2,len:680,w:8});if(G>0)for(let i=0;i<16;i++){const u=frac(rand(i)+t*(.7+.5*rand(i+2)));at(2200*u-100,1000*rand(i+8)+40*sin(t*4+i),t*7+i,.8);path('M-26 0Q0-22 26 0Q0 22-26 0',i%2?'#8fbf4a':'#d9a04a');done()}done();vignette(.3+.12*W0,'#1a0f3a')},
'ly-do-con-mo'(s){const t=s.t,B=s.on('They are the reason',.7,.2,inOut),o=s.hit('still open'),n=s.hit('never the problem');
  if(B<1){// mặt máy: tờ giấy lem, cờ lê được đặt xuống
    bg('#a7cf9a','#8fc48f','#5f9a83');camera(960,540,1.04+.05*s.p*2,-.05);box(170,90,1240,900,'#e9f3d0',50);box(220,140,1140,800,vgrad(140,940,'#bff2e2','#7fd8cc'),30);poly([[330,140],[620,140],[300,940],[220,940],[220,420]],'#ffffff44');giay(780,560,2.0,-.06,'tl',{la:0});const b=1+.09*sin(t*7);at(950,330,0,b);blob(0,0,54,X.muc,{seed:3,sp:.4,amp:.1});dot(56,46,16,X.muc);dot(-58,40,11,X.muc);eyes(0,-6,15,{gap:2.3,look:[.8,.5+.2*sin(t*3)],mood:n>.2?0:1});mouth(0,24,20,{smile:n>.2?.8:-.3});done();
    const d=smooth((n+.3)/.7);cuaLe(lerp(1500,1530,d),lerp(300,820,d),lerp(2.2,2.75,d),1.0);tay(lerp(1500,1740,smooth((n-.4)/.6)),lerp(260,760,d)+260*smooth((n-.4)/.6),PI+lerp(-.35,.25,d),1.4,{nam:n>.4?.1:.95,ao:'#ff7a3c',lat:-1});if(n>.32&&n<.7)burst(1500,860,12,190,(n-.32)/.38,'#fff6df');done()}
  if(B>0){g.save();fade(B);// ngoài phố: biển sáng, giấy bay ra khỏi cửa
    bg('#1a0b3d','#35186e','#5b2a86');stars({n:90,a:.8});camera(lerp(1000,960,B),lerp(620,540,B),lerp(1.25,1.02,B));const L=o>-.25?(o<.15?(sin(o*70)>0?1:.35):1):.12;
    at(960,1080);box(-900,-1000,1800,1000,'#4a2286',20);for(let r=0;r<10;r++)for(let i=0;i<12;i++)box(-890+i*152+(r%2)*70,-990+r*100,144,92,(i+r)%3?'#51278f':'#5a2f98',6);box(-900,-1000,1800,70,'#6a35a0');for(let i=0;i<13;i++){const x=-845+i*130;path(`M${x} -640h130v80q-65 66-130 0Z`,i%2?X.giay:'#ff7a3c')}box(-860,-660,1720,28,'#2a1048');
    box(-780,-470,820,400,'#1a0a35',16);box(-756,-446,772,352,vgrad(-446,-94,'#d8f27a','#7fc040'),8);for(let i=0;i<4;i++)box(-756+i*200,-446,10,352,'#1a0a35');box(200,-500,420,500,'#1a0a35',12);box(224,-476,372,476,vgrad(-476,0,'#fff0a0','#ffb45a'),6);glow(410,-240,520,'#ffd36b',.5);
    // biển
    glow(-370,-810,460,'#ff7a5a',.6*L);box(-640,-920,540,210,'#1a0a35',40);g.save();fade(.25+.75*L);g.beginPath();g.roundRect(-622,-902,504,174,30);pen('#ff9a6a',12);if(o>-.3)text(-370,-812,'OPEN',120,{c:'#fff0c0',w:900});g.restore();done();
    may(560,1010,.42,{look:[-.3,.1],vui:.9,quet:frac(t*.9),bong:0});
    for(let i=0;i<9;i++){const u=frac(t*.42+i/9),e=u*u;giay(lerp(1370,1080+900*rand(i*3+2),e),lerp(840,-200+900*rand(i*7),pow(u,1.2))+120*e*0,lerp(.12,1.55,e),lerp(0,3*(rand(i)-.5),u),['tl','buom','nam','ca','voi'][i%5],{bay:1.2,lem:1})}done();g.restore()}
  vignette(.28,'#1a0a35')},
'hang-dai'(s){const t=s.t,A=s.on('more than',2.2,.2,inOut),B=s.on('Every single one',.8,.3,inOut),C=s.on('Not one was',.8,.25,inOut);
  if(B<1){// sau gáy bạn, rồi lùi mãi
    const z=lerp(1.45,1,A);bg('#2a1466','#8a3f96','#ff9a7a');stars({n:70,a:.6});sun(960,300,70,{halo:3});camera(960,lerp(700,540,A),z);
    peaks(400,'#5b2a72',{amp:120,seed:4,n:14});box(-300,392,2600,120,vgrad(392,512,'#7a3a52','#a8524f'));for(const x of[330,620,1290,1560]){poly([[x-90,410],[x-24,300],[x+24,300],[x+90,410]],'#4a1f3f');poly([[x-24,300],[x+24,300],[x+12,322],[x-10,318]],'#ff7a3c');for(let i=0;i<4;i++){const u=frac(t*.2+i/4+x);g.save();fade(.5*(1-u));dot(x+30*u,300-110*u,14+36*u,'#6a3a5a');g.restore()}}for(let i=0;i<14;i++)oval(90+i*140,486+12*(i%3),36,16,'#5b2a4a');
    box(-300,506,2600,190,vgrad(506,696,'#1f7fae','#1a5a9a'));for(let i=0;i<24;i++){const x=frac(rand(i)+t*.01)*2100-90,y=520+160*rand(i+40);line(x,y,x+50+40*(y-520)/160,y,'#7fd8f066',4)}path('M-300 690Q400 660 960 690T2300 680V1400H-300Z','#1f6a4a');for(let i=0;i<26;i++){const x=-80+i*84,k=.55+.35*rand(i);if(abs(x-960)<170)continue;tree(x,742+20*(i%3),k,{c:i%2?'#2f9a5a':'#1f7a4a',tr:'#3a1f4a',seed:i})}path('M-300 780Q500 750 960 790T2300 770V1400H-300Z','#4a2f86');
    // hàng giấy uốn lượn
    const D=u=>{const y=1010-(1010-398)*(1-pow(1-u,2.4)),k=pow(1-u,2.4)*.98+.022;return[960+430*sin(u*9.5)*k*1.25,y,k]};const q=[];for(let i=0;i<=70;i++)q.push(D(i/70));const L=[],R=[];q.forEach(([x,y,k])=>{L.push([x-150*k,y+16*k]);R.unshift([x+150*k,y+16*k])});poly([...L,...R],'#ffe9a055');const N=44,mv=frac(t*.7);for(let i=N;i>=0;i--){const u=(i-mv+1)/(N+2);if(u<0)continue;const uu=pow(u,.8),[x,y,k]=D(uu);if(k>.9)continue;glow(x,y-90*k,220*k,'#fff0a0',.35);const h=['tl','ca','buom','nam','voi','ca'][i%6];if(k>.09)giay(x,y-100*k,k*.8,.05*sin(i*2+t),h,{lem:1,bong:0});else box(x-70*k,y-190*k,140*k,190*k,X.giay,2)}
    // gáy bạn: tạp dề tiệm
    g.save();at(960,1150,.015*sin(t*1.4),lerp(1.5,1.05,A));path('M-240 260C-250 20-170-90 0-94C170-90 250 20 240 260Z','#ff7a3c');path('M-120-70L-40 260H40L120-70L84-84L0 180L-84-84Z','#d9552f');box(-46,-170,92,110,'#b9694c',24);dot(-122,-262,28,'#b9694c');dot(122,-262,28,'#b9694c');path('M-122-250C-134-420 134-420 122-250C118-170 60-140 0-140C-60-140-118-170-122-250Z','#2a1746');path('M-84-330C-40-380 50-380 84-330C40-350-40-350-84-330Z','#4a2f76');done();g.restore();done()}
  if(B>0){g.save();fade(B);// đi dọc hàng giấy: tờ nào cũng được đóng dấu, tờ nào cũng có vết lem
    const y0=560;bg('#2a1466','#5b2f96','#d9608a');stars({n:60,a:.5});const v=t*520,wd=560;camera(960,lerp(540,470,C),lerp(1,1.5,C));for(let i=0;i<8;i++)glow(i*280,y0+320,260,'#ffb27a',.22);box(-300,y0+330,2600,600,'#3a1766');box(-300,y0+330,2600,14,'#ffd98a');const i0=floor(v/wd);for(let j=-1;j<6;j++){const i=i0+j,x=i*wd-v+240,h=['tl','nam','ca','buom','voi'][((i%5)+5)%5],rr=.05*sin(i*2.3);at(x,y0,rr);giay(0,0,1.95,0,h,{lem:.9,bong:1});const kk=outBack(clamp((1500-x)/150));tich(-120,196,kk,1.5);if(C>0){const p=1+.12*sin(t*8+i);ring(126,-172,62*p*C,'#ff5a3c',11)}done()}done();g.restore()}
  vignette(.26,'#1a0a35')},
'len-que'(s){const t=s.t,c=s.hit('A lizard climbs'),B=s.on('One of its toes',1.0,.45,inOut),k=s.hit('a tiny bit'),nen=()=>{bg('#12225c','#2a4a8f','#6a7fc0','#e8a08f');stars({n:90,a:.75*(1-.4*s.p)});moon(330,210,58,{});g.save();fade(.6);clouds(4,{y0:300,y1:430,s:.8,c:'#4a5fa8'});g.restore();box(-300,640,2600,200,vgrad(640,840,'#4a6ab0','#1f3a7a'));for(let i=0;i<22;i++){const x=frac(rand(i)+t*.008)*2100-90;line(x,655+150*rand(i+7),x+80,655+150*rand(i+7),'#a8c0f055',4)}path('M-300 800Q500 730 1000 780T2300 770V1500H-300Z','#3a4486');path('M-300 860Q600 800 1100 840T2300 850V1500H-300Z','#2f3770')};
  g.save();const z=lerp(lerp(1,1.12,smooth(t/3)),3.6,B),y=lerp(1010,430,smooth((c+.3)/3.0))+(-10*abs(sin(max(0,min(3,c+.3))*7))),X0=1120;const fx=X0+2,fy=y+58;camera(lerp(960,fx-30,B),lerp(540,fy+6,B),z);nen();co(260,880,1.5,.15,{c:'#24507a',th:'#3a2f5c'});co(1760,860,1.2,-.2,{c:'#24507a',th:'#3a2f5c',seed:3});
    for(let i=0;i<16;i++){const x=120*i+40,h=70+50*rand(i);dai(duong([[x,930],[x+10*sin(t+i),930-h*.6],[x+26*sin(t+i),930-h]],4),u=>12*(1-u)+1,'#1f5a6a')}
    line(X0,1100,X0,170,'#c9a27a',34);line(X0-9,1100,X0-9,170,'#e8c89a',8);for(let i=0;i<6;i++)curve(X0-14,260+i*130,X0,268+i*130,X0+16,262+i*130,'#a8805a',5);
    const di=c>-.3&&c<2.7?t*11:0,m=a=>16*sin(di+a);const vm={than:mix('#9ddc2e','#5fae8a',.35),toi:'#4a9a5a',dam:'#26644f',bung:'#d8e6a8',yem:X.cam,ngon:'#c4e88a'};
    lan([[X0-58,y],[X0-62,y+66],[X0-66,y+140],[X0-58,y+215],[X0-70+14*sin(t*2),y+300],[X0-110+30*sin(t*2+1),y+390],[X0-90+44*sin(t*2+2),y+470]],{w:40,da:vm,lung:-1,look:[.6,-.1],lid:.14,vui:.6,ngon:1.35,chan:[{u:.07,x:X0+10,y:y+14+m(0),b:-1,r:-.15,xa:1},{u:.36,x:X0+8,y:y+190+m(2),b:1,r:.15,xa:1},{u:.4,x:X0-2,y:y+232+m(4),b:1,r:.2},{u:.1,x:X0-14,y:y+60+m(3)*(1-B),b:-1,r:.02,la:2,ngon:1.35,xoe:1.15}]});
    if(k>-.2){const e=k+.2;g.save();fade(clamp(e*4)*(1-clamp((e-1.2)/.6)));ring(X0+22,fy-9,16+5*sin(t*7),'#ffe04a',2.6);g.restore()}
    // đom đóm đậu gần, soi cho thấy ngón khác lạ
    const D=smooth((B-.15)/.85);dom(lerp(1700,X0+150,D),lerp(520,fy-52,D),lerp(.75,.42,D),{dir:-1,look:[.7,.3],smile:.7,glow:.8});
  done();g.restore();vignette(.3,'#0d1440')},
'anh-sang'(s){const t=s.t,A=s.on('The sun comes up',1.0,.35,inOut),l=s.at('the light moves'),e=s.d-1.4,u=clamp((t-l+.3)/(e-l+.3)),x=lerp(-160,2080,u*u*(3-2*u)*.35+u*.65);
  if(A<1){// mặt con thằn lằn, vẫn chưa để ý gì
    bg('#1f3478','#5a6ab8','#f0a08a');stars({n:50,a:.5*(1-s.p*3)});glow(1700,820,700,'#ffb45a',.4+.5*smooth(t/2.5));camera(960,540,1.02+.05*smooth(t/3));hills(860,'#2f3f80',{amp:30,seed:7});box(1240,-100,120,1400,'#e8c89a');box(1240,-100,34,1400,'#c9a27a');for(let i=0;i<5;i++)curve(1240,120+i*220,1300,136+i*220,1360,124+i*220,'#b08a62',10);
    const vm={than:'#8fd046',toi:'#5fae4a',dam:'#2f7450',bung:'#eef0a8',yem:X.cam,ngon:'#d8f27a'};lan([[800,470],[640,600],[430,780],[160,980],[-200,1200]],{w:150,da:vm,goc:-.14+.03*sin(t*1.6),look:[.3+.6*sin(t*1.1),.1],lid:.1,shut:bump(t,1.5,1.58,1.64,1.74),vui:.7,lung:1,chan:[{u:.12,x:1256,y:760,b:1,r:-.05,la:2,ngon:1.4,l:78,xoe:1.1}]});done()}
  if(A>0){g.save();fade(A);camera(960,540,lerp(1.5,1,A)*lerp(1.0,1.03,s.p));
    daoTren(0,t);g.save();g.beginPath();g.rect(-200,-200,x+200,1500);g.clip();daoTren(1,t);g.restore();
    // cái que giữa bãi trống, con thằn lằn tí hon; nắng tới thì bóng nó in xuống cát như một bản sao
    const cx=900,cy=540,b=clamp((x-cx)/260);if(b>0){g.save();g.beginPath();g.rect(-200,-200,x+200,1500);g.clip();fade(.62*smooth(b*1.5));const d=lerp(330,150,smooth((x-cx)/1100));line(cx,cy,cx+d,cy+10,'#7a4a6a',11);lanTren(cx+d,cy+12,.25,.95,{c:'#6a3a66',vay:t*1.5});g.restore()}
    dot(cx,cy,19,'#8a5a3a');dot(cx-3,cy-3,14,'#e8c89a');lanTren(cx-2,cy-4,.25,.62,{mau:1,ngon:1.35,vay:t*1.5});
    // dải nắng
    if(u<1||x<2080){g.save();g.globalCompositeOperation='lighter';glow(x,540,560,'#ffd070',.45);box(x-190,-200,320,1500,(()=>{const q=g.createLinearGradient(x-190,0,x+130,0);q.addColorStop(0,'#ffe08000');q.addColorStop(.42,'#ffe08066');q.addColorStop(.59,'#fff6d0ff');q.addColorStop(.66,'#ffe9a0aa');q.addColorStop(1,'#ffb05000');return q})());g.restore()}
    done();g.restore()}
  vignette(.2,'#142a66')},
});

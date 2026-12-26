// ---------- CHƯƠNG 2: NẾU TẤT CẢ CÙNG NGHỈ ----------
// cây lương thực có mặt ngái ngủ
function matNgu(x,y,s,tinh=0,sd=0){at(x,y,0,s);for(const d of[-1,1]){if(tinh>.1)matOng(d*20,0,9,12*tinh,{nhin:[.6,-.3],mk:'#c98a35',nhay:0});else curve(d*20-10,0,d*20,9,d*20+10,0,'#5b2620',5);oval(d*34,14,8,5,'#ff8a5c88')}curve(-7,18,0,23,7,18,'#5b2620',4.5);done()}
function bongLua(x,y,s,o={}){const {t=T,sd=0,nga=.0,mat=0,c='#ffc64d'}=o,r=nga+.07*sin(t*1.6+sd);const h=430*s,X=x+sin(r)*h,Y=y-cos(r)*h;curve(x,y,x+sin(r)*h*.15,y-h*.6,X,Y,'#d9982e',13*s);at(lerp(x,X,.5),lerp(y,Y,.5),-.9+r,s);path('M0 0C10-60 70-120 160-130C120-70 60-20 0 0Z','#e8b84a');done();at(X,Y,r*2.2,s);for(let i=0;i<7;i++)for(const d of[-1,1]){line(d*16,-i*38,d*46,-i*38-96,alpha('#fff0a0',.8),3.5);oval(d*(26-i*1.4),-i*38,17,31-i,i%2?c:lite(c,.22),d*.42)}oval(0,-268,15,30,lite(c,.3));if(mat){for(let i=0;i<5;i++)for(const d of[-1,1])oval(d*(50-i*2),-10-i*44,24,40,i%2?dark(c,.08):lite(c,.16),d*.5);oval(0,-104,50,58,lite(c,.12));oval(-10,-126,28,22,lite(c,.45));matNgu(0,-104,.95,mat>1?1:0)}done()}
function cayLuaGao(x,y,s,o={}){const {t=T,sd=0}=o,r=.16+.05*sin(t*1.5+sd);for(let i=0;i<5;i++){at(x,y,-.5+i*.24+.03*sin(t*1.5+i),s);path('M-8 0C-22-180-10-300 6-390C16-300 22-160 8 0Z',i%2?'#6fc24a':'#8fdb5c');done()}
  at(x,y,r*.3,s);curve(0,0,0,-300,90,-380,'#9ed65c',12);for(let j=0;j<11;j++){const q=j/10,px=lerp(10,190,q),py=-340-60*sin(q*PI*.9)+q*150;for(const d of[-1,1])oval(px+d*12,py+10,11,22,j%2?'#ffe08a':'#f2c95c',.5+q)}oval(40,-370,64,58,'#ffe08a');oval(28,-390,34,22,'#fff3c0');matNgu(40,-366,1);done()}
function cayNgo(x,y,s,o={}){const {t=T}=o,r=.03*sin(t*1.4);at(x,y,r,s);path('M-14 0L-9-560H9L14 0Z','#4fa84a');for(const[h,d,L]of[[-120,1,230],[-210,-1,250],[-330,1,210],[-420,-1,180]]){path(`M0 ${h}C${d*60} ${h-120} ${d*L*.8} ${h-120} ${d*L} ${h-10}C${d*L*.7} ${h-60} ${d*60} ${h-30} 0 ${h+30}Z`,d>0?'#5fc255':'#48a84c')}for(let i=0;i<7;i++)line(0,-555,(i-3)*26,-660+abs(i-3)*18,'#e8c45a',9);
  at(44,-236,.22);path('M-56 60C-74-40-50-170 0-180C50-170 74-40 56 60Z','#ffd23d');for(let j=0;j<8;j++)for(let i=0;i<4;i++)oval(-36+i*24,-140+j*25,11,11,(i+j)%2?'#ffe07a':'#ffc52e');path('M-60 90C-86 10-80-60-52-86C-44-20-20 40 0 90Z','#7bd15c');path('M60 90C86 10 80-60 52-86C44-20 20 40 0 90Z','#5cb84e');oval(0,-60,50,46,'#ffd95c');matNgu(0,-60,1);done();done()}
function cayNgoTrai(x,y,s){at(x,y,.3,s);path('M-56 60C-74-40-50-170 0-180C50-170 74-40 56 60Z','#ffd23d');for(let j=0;j<8;j++)for(let i=0;i<4;i++)oval(-36+i*24,-140+j*25,11,11,(i+j)%2?'#ffe07a':'#ffb52e');path('M-60 90C-86 10-80-60-52-86C-44-20-20 40 0 90Z','#7bd15c');path('M60 90C86 10 80-60 52-86C44-20 20 40 0 90Z','#5cb84e');done()}
// khung hình dĩa cơm chia bốn ngăn
function ngan(i,n=0){return[[600,310],[1320,310],[600,770],[1320,770]][i]}
KZ.film({
'neu-nghi':s=>{
  const v=s.on('every single',.5,.25),di=max(0,s.t-s.at('every single')-.35),d2=di*di;camera(lerp(940,1000,s.p),540,1.03);
  bg('#c9f5d0','#ffe9f2','#8fd8f0');glow(1500,140,520,'#fff6c8',.8);clouds(4,{y0:60,y1:260});hills(640,'#9be08a',{seed:5});hills(730,'#6fce78',{seed:8,amp:40});
  for(let i=0;i<7;i++)tree(i*320+30,760+20*(i%2),.95,{c:i%2?'#ff9cc4':'#ffb9d6',seed:i,tr:'#7a4a5a'});box(-300,750,2600,600,vgrad(750,1080,'#59c26c','#2f9a5f'));
  // đàn ong phía sau bỏ đi
  for(let i=0;i<34;i++){const t0=.5+rand(i)*.9,q=max(0,di-t0*.5+.2),x=rand(i*3)*1900+60*sin(s.t*2+i),y=200+rand(i*7)*560+30*cos(s.t*3+i),z=.32+.3*rand(i*2);if(y-q*q*900<-200)continue;ongS(x+q*q*500,y-q*q*900,z,q>0?.5:sin(i+s.t)*2,{ph:floor(max(0,s.t)*17+i)%2})}
  luongHoa(1100,17,1.15,{sd:21,h:170,heo:.75*smooth((di-.7)/1.4)});
  const fx=1190;const[hx,hy]=hoa(fx,1180,2.5,0,{h:250,sd:2,mau:'#ffffff',heo:.55*smooth((di-.6)/1.2),nghieng:.05});
  // con ong lớn tháo thẻ
  const bx=lerp(820,760,v)-d2*260,by=470-d2*520-20*bump(s.t,.3,.8,1.2,1.7);ong(bx,by,2.45,{bay:1,phan:di>0?0:1,nhin:v>.5?[.6,.7]:[.7,.2],mi:v>.5?.35:.05,may:v>.5?-.5:0,cuoi:v>.5?-.4:.5,dir:di>.35?-1:1,taTay:v>0&&di<.3?[74,110]:null});
  // thẻ nhân viên rơi
  const tx=bx+185,ty=by+282;if(v>0){const f=di>0?min(1,(di)/.55):0,X=tx+(di>0?60*f:0),Y=di>0?lerp(752,1000,f*f):ty,r=di>0?.8*f+ .25*(f<1?sin(di*12):0):.1*sin(s.t*5);at(di>0?1020+60*f:X,Y,r,1.35*outBack(v));if(di<=0)path('M-20-52C-14-110 14-110 20-52','none');curve(-22,-50,-60,-130,0,-150,'#f2476a',8);curve(22,-50,60,-130,0,-150,'#d93a5c',8);box(-62,-50,124,156,'#fff6e0',14);box(-62,-50,124,34,'#f2476a',10);hex(0,24,34,'#ffb42a');oval(0,32,10,18,'#5b2620');for(const d of[-1,1])oval(d*15,19,14,8,'#fff6e0',d*.4);box(-40,72,80,9,'#e6c48e',4);box(-26,88,52,8,'#e6c48e',4);done()}
  if(di>0&&di<.5)for(const d of[0,1]){xu(tx-200+d*40,by+240+di*di*1800,26,30,'#ff8b2b',12,.1)}
  leafy(60,1130,.9,.5,{a:'#1f7a55',b:'#39a866'});leafy(1890,1130,.8,-.5,{a:'#1f7a55',b:'#39a866'});done()},
'lua-gio':s=>{
  const g1=s.on('the wind',.6,.3)*(1-.75*s.on('take care',.6,.2)),kk=smooth((s.t-.3)/2.4),kr=smooth((s.t-s.at('the wind')+.8)/.8),kt=smooth((s.t-s.at('take care')+.5)/.8);camera(lerp(lerp(lerp(560,1420,kk),960,kr),900,kt),lerp(lerp(520,540,kr),545,kt),lerp(lerp(1.42,1.02,kr),1.62,kt),-.05*g1);bg('#ffc46b','#ffe9b0','#6fd0e8');dot(1560,210,95,'#fff6d0');glow(1560,210,420,'#fff0b0',.7);clouds(4,{sp:.03+.02*g1,y0:70,y1:260});
  hills(560,'#f0b04a',{seed:4,amp:40});for(let j=0;j<5;j++){const y=600+j*70;g.beginPath();g.moveTo(-200,1300);for(let x=-200;x<=2200;x+=40)g.lineTo(x,y+12*sin(x*.012-s.t*2.6+j)+6*sin(x*.03-s.t*4+j));g.lineTo(2200,1300);g.closePath();fill(['#f7bd4e','#eda93a','#f5b845','#e39c30','#efae3e'][j])}
  for(let j=0;j<3;j++)for(let i=0;i<26;i++)bongLua(i*82-60+j*30,770+j*90,.34+.08*j,{sd:i*.5+j,nga:.1+.12*sin(s.t*2.4-i*.35)});
  // gió mang phấn
  for(let i=0;i<16;i++){const q=frac(s.t*.42+rand(i));const y=170+rand(i*3)*560;if(i>5&&g1<.3)continue;g.save();fade((.3+.5*g1)*sin(q*PI));g.beginPath();g.moveTo(-300+q*2300,y);g.bezierCurveTo(-100+q*2300,y-60,60+q*2300,y+50,260+q*2300,y-10);pen('#ffffff',9);g.restore()}
  for(let i=0;i<70;i++){const q=frac(s.t*(.18+.12*rand(i))+rand(i*2));g.save();fade(.2+.8*g1);dot(-60+q*2100,260+rand(i*5)*420+50*sin(q*9+i),5+5*rand(i),'#fff3a8');g.restore()}
  bongLua(390,1290,1.9,{mat:1,nga:.06+.12*g1*sin(s.t*2),sd:1});cayLuaGao(900,1330,2.15,{});cayNgo(1530,1330,1.62,{});for(let i=0;i<3;i++){const q=frac(s.t*.35+i/3),x=[430,1010,1690][i],y=[430,480,840][i];text(x+130+60*q,y-90-130*q,'z',50+50*q,{c:'#ffffff',w:900,qa:false})}
  // con ong cuối cùng xách va li đi ngang, chẳng ai mở mắt
  const q=s.t/3.4;if(q<1.15){const bx=lerp(-160,2150,q),by=330-130*sin(q*PI)+30*sin(s.t*3);ong(bx,by,1.05,{bay:1,mi:.3,cuoi:-.3,may:.6,taTay:[70,96]});at(bx+74,by+100+7*sin(s.t*5),.1*sin(s.t*5));box(-46,0,92,64,'#8a3f33',10);box(-46,20,92,10,'#ffd35c');g.beginPath();g.arc(0,2,18,PI,TAU);pen('#5b2620',7);done()}
  const tl=s.on('take care',.5,.2);if(tl>0){for(let i=0;i<26;i++){const q=frac(s.t*.55+rand(i)),a=rand(i*3)*TAU;g.save();fade(tl*sin(q*PI));dot(905+cos(a+q*2)*(150-60*q),330+q*330,5+6*rand(i*5),'#fff0a0');g.restore()}for(let i=0;i<4;i++){const q=frac(s.t*.5+i/4);at(905+(i-1.5)*120+20*sin(q*7),470-190*q,.2*sin(q*8+i),.9*sin(q*PI));path('M0 26C-44-8-30-40 0-18C30-40 44-8 0 26Z','#ff5c7a');done()}}
  luongHoa(1130,0,1);done()},
'khay-com':s=>{
  const k=s.on('three out of four',.5,.2),b=s.on('and bees',.6,.2);camera(960,lerp(560,540,s.p),lerp(1.12,1,outCubic(s.t/2)),lerp(-.05,.02,s.p));
  g.drawImage(layer('khan',2300,1500,()=>{box(0,0,2300,1500,'#ff8fa3');for(let i=0;i<13;i++){g.save();fade(.35);box(i*180,0,90,1500,'#ffffff');box(0,i*180,2300,90,'#ffffff');g.restore()}}),-190,-210);
  softShadow(960,600,900,520,.35);box(200,60,1520,960,'#1fa79b',90);box(200,60,1520,930,'#35c4b4',90);
  const MON=['#ffe7b3','#ffd0dc','#d9f2b0','#ffd9a8'];for(let i=0;i<4;i++){const[x,y]=ngan(i),L=i?outBack((s.t-s.at('three out of four')+.2-(i-1)*.22)/.5):0;
    box(x-330,y-205,660,410,'#178a82',50);if(L>0){g.save();fade(.35);box(x-318,y-190,636,390,'#0c5a60',46);g.restore()}
    at(x,y-46*L+6*L*sin(s.t*5+i),.025*L*sin(s.t*3+i),1+.05*L);box(-318,-195,636,390,MON[i],46);box(-318,-195,636,14,'#ffffff66',8);
    if(i===0){QUA.banh(-110,-30,1.15,-.12);QUA.com(150,30,1.15);QUA.banh(-130,110,.8,.1)}
    if(i===1){QUA.tao(-190,-40,1.9);QUA.tao(-50,70,1.7,'#ff7a4d');QUA.viet(110,-50,1.6);QUA.viet(210,80,1.3);for(let q=0;q<3;q++){dot(60+q*36,120-(q%2)*34,26,'#d42a55');dot(52+q*36,112-(q%2)*34,8,'#ff9fb3')}}
    if(i===2){QUA.bi(-150,20,2);QUA.ca(60,-60,1.5);QUA.ca(150,60,1.7);at(230,-70,.6);path('M-26-90C-34 0-30 90 0 110C30 90 34 0 26-90Z','#3fae5a');path('M-10-86C-14 0-10 70 2 100','#8fe08a',7);done()}
    if(i===3){for(let q=0;q<9;q++)QUA.hanhNhan(-220+q%5*62,-90+floor(q/5)*90+20*(q%2),.95,q*.9);at(170,40);cocCaPhe(0,0,1.15);done()}done();
    if(i&&L>.5)for(const[dx,dy,r]of[[-290,-170,-.7],[290,-170,.7],[-290,170,-.5],[290,170,.5]])ongS(x+dx,y+dy-46*L+6*sin(s.t*5+i),.8,r+.06*sin(s.t*20),{ph:floor(max(0,s.t)*18+dx)%2})}
  // đội chủ lực: ong đông, bướm và ruồi vài con
  for(let i=0;i<26;i++){const q=clamp((s.t-s.at('and bees')+.3-rand(i)*.9)/.8);if(q<=0)continue;const side=i%2?1:-1,x=960+side*(1100-outCubic(q)*(170+(i>>1)%2*130+rand(i*3)*50)),y=60+((i>>1)+.3*rand(i))*78;ongS(x,y+10*sin(s.t*3+i),.75+.3*rand(i),side>0?-1.4:1.4,{ph:floor(max(0,s.t)*17+i)%2,k:[LOAI.mat,LOAI.nghe,LOAI.dat,LOAI.xanh][i%4]})}
  if(k>0)at(960,540,-.04,outBack(k)),box(-150,-86,300,172,'#ffffff',30),text(0,4,'3 / 4',120,{c:'#f2476a',w:900,qa:k>.4}),done();done()},
'cho-nhat':s=>{
  const ten=['Apples','almonds','blueberries','pumpkins'],t1=s.on('Fewer',.6,.2);camera(960,540,lerp(1.05,1,s.p));bg('#ffcf9a','#ffe6bd');
  const het=ten.map(n=>smooth((s.hit(n)-.25)/.6)),X=het.reduce((a,b)=>a+b)/4;
  for(let i=0;i<4;i++){const x=i*560-120;box(x,150,470,560,mix(['#ff8fa8','#7ad3c8','#ffc64d','#9f8cff'][i],'#b9aeb8',X*.85));for(let j=0;j<6;j++)path(`M${x-20+j*85} 150h85v60a42 42 0 0 1-85 0Z`,mix(j%2?'#fff6e0':['#e8466f','#1b9a8f','#e0762a','#6b4fd0'][i],'#a89fb0',X*.8));for(let q=0;q<9;q++)dot(x+50+q*46,430+20*(q%2),24,mix(['#5fd37a','#ff6a5c','#ffd23d','#ff9d5c'][(q+i)%4],'#8f8796',X))}
  box(-300,700,2600,600,mix('#e0a56a','#a99aa5',X*.7));for(let i=0;i<9;i++)box(i*260-100,760+(i%3)*90,170,8,alpha('#8a4a2a',.25),4);
  // khách
  folk(1,1700,1010,1.75,{dir:-1,look:[.5,.2],smile:lerp(.7,-.7,X),mood:X>.4?1:0,lh:[-40,-30],rh:[70,-50],hold(){path('M-60-6H70L50 54H-40Z','#c9803f');for(let i=0;i<3;i++)line(-48+i*4,10+i*14,58-i*4,10+i*14,'#8a4a22',4);curve(-54,-6,5,-90,64,-6,'#8a4a22',8);if(X<.3)QUA.tao(-14,-16,.45)}});
  // bao ngũ cốc: thứ duy nhất còn lại
  box(130,520,1310,18,'#a8602f');[['#e8c98a',QUA.banh,.5],['#f6e6c4',QUA.com,.55],['#ffd97a',null]].forEach(([c,q,k],i)=>{const x=330+i*440;path(`M${x-120} 520C${x-140} 430 ${x-112} 372 ${x-86} 356H${x+86}C${x+112} 372 ${x+140} 430 ${x+120} 520Z`,c);path(`M${x+40} 356H${x+86}C${x+112} 372 ${x+140} 430 ${x+120} 520H${x+60}Z`,dark(c,.15));oval(x,356,92,22,dark(c,.25));for(let j=0;j<12;j++)oval(x-74+j*13.5,350-10*sin(j/11*PI),10,8,lite(c,.35),j);if(q)q(x,455,k);else cayNgoTrai(x,458,.42)});
  // sạp chính
  box(120,150,26,760,'#8a4a2a');box(1424,150,26,760,'#8a4a2a');for(let i=0;i<4;i++){const x=175+i*315,y=560,n=[QUA.tao,QUA.hanhNhan,QUA.viet,QUA.bi][i],h=s.hit(ten[i]);
    path(`M${x-10} ${y+20}H${x+290}L${x+306} ${y+300}H${x-26}Z`,'#a8602f');path(`M${x+6} ${y+34}H${x+274}L${x+286} ${y+270}H${x-6}Z`,'#5b2a1c');
    for(let r=0;r<3;r++)for(let c=0;c<(i===3?2:3);c++){const id=r*3+c,q=clamp((h-.05-id*.07)/.7),bx=x+(i===3?78+c*124:56+c*84)+(r%2)*10,by=y+78+r*74;if(q>=1)continue;const giat=h>-.1&&h<.1?-14:0;at(bx+(rand(id+i)-.5)*300*q,by+giat-520*q+700*q*q*.4,q*5*(rand(id)-.5),1-q*.5);fade(1-q*q);n(0,0,i===3?1.05:i===1?1.15:i===2?.95:.95);done()}
    if(h>0&&h<.9)burst(x+140,y+120,h,{n:16,r:200,c:['#fff6e0','#ffd35c']});
    path(`M${x-26} ${y+300}H${x+306}V${y+350}H${x-26}Z`,'#7a3a1e');
    // bảng giá
    const gia=h>.5?1:0;at(x+140,y+330+(-10)*t1,.03*sin(s.t*3+i));box(-92,-44,184,104,'#fff6e0',14);const n$=1+(t1>0?2:0);for(let q=0;q<n$;q++){const kk=q?outBack(t1*1.4-q*.2):1;at((q-(n$-1)/2)*50,8,0,max(.01,kk));dot(0,0,23,'#ffc52e');dot(0,0,16,'#ffe07a');box(-3,-10,6,20,'#c9862a',2);done()}done()}
  for(let j=0;j<12;j++)path(`M${90+j*116} 96h116v74a58 58 0 0 1-116 0Z`,mix(j%2?'#fff6e0':'#f2476a','#b0a4b4',X*.55));box(78,60,1410,46,mix('#d93a5c','#8f8398',X*.55),8);
  if(X>.2)phuSang('#8f86a8',.16*X);vignette(.25);done()},
'hoa-dai':s=>{
  const a=.5,buoc=max(.3,(s.d-3.2)/9);camera(lerp(930,980,s.p),540,1.04);bg('#ff9fb8','#8f7bff','#2a2f8f');stars({n:50,a:.7*(1-s.p)});glow(960,760,900,'#ffd0a0',.8);dot(960,720,150,'#fff0c0');
  hills(700,'#7a5bd0',{seed:6,amp:70});hills(790,'#5b49b8',{seed:2,amp:50});box(-300,860,2600,500,'#33307f');luongHoa(960,30,.5,{sd:40,h:150});
  const L=[0,1,2,3,5,4,1,0,2,5],M=['#ffffff','#ff5c7a','#b79bff','#ff9fd0','#5fb0ff','#ffe04a','#ff9a5c','#fff0f6','#8fe0ff','#ff7ab8'];
  for(let i=0;i<10;i++){const x=70+i*188,tt=a+i*buoc,h=s.t-tt,het=i<9?smooth((h-.35)/.7):0,H1=230+70*rand(i*4);const[X,Y]=hoa(x,1120,1.75,L[i],{h:H1,sd:i,mau:M[i],nghieng:i===9?.22*sin(s.t*2.2):0});
    if(i<9){if(h>0)glow(X,Y,190,'#fff0a0',.7*bump(h,0,.3,.9,1.6)+.2*smooth(h));
      // khách ghé: phần lớn là ong, có bướm và chim hút mật
      const q=clamp((h+1)/1),r=clamp((h-1.5-(i%3)*.6)/1.2);if(q>0&&r<1){const px=lerp(X+(i%2?500:-500),X,outCubic(q))+r*r*700*(i%2?-1:1),py=lerp(Y-420,Y-64,outCubic(q))-r*r*600;if(i===3||i===7){at(px,py,0,.9);const f=abs(sin(s.t*14));for(const d of[-1,1]){at(0,0,0,d*(.35+.65*f),1);path('M0 0C30-70 100-80 96-30C92 0 40 14 0 0Z','#ffb42a');path('M0 0C40 10 80 30 62 64C44 84 10 50 0 0Z','#ff7a4d');dot(62,-34,10,'#fff6e0');done()}oval(0,4,7,30,'#3d1a22');done()}else ong(px,py,.62,{k:[LOAI.mat,LOAI.nghe,LOAI.dat,LOAI.xanh][i%4],bay:1,dir:i%2?-1:1,phan:r>0?1:0,sd:i})}
      if(h>.3)for(let j=0;j<9;j++){const w=(h-.3-j*.06)/3;if(w<=0||w>1)continue;const sx=X+(rand(i*9+j)-.5)*300*w+40*sin(w*6+j),sy=Y-w*620;g.save();fade(1-w*w);line(sx,sy,sx,sy+18,'#fff6e0',3);for(let c=0;c<5;c++)line(sx,sy,sx+cos(PI+c*PI/4)*14,sy+sin(PI+c*PI/4)*14,'#ffffff',2.5);oval(sx,sy+20,4,7,'#ffcf7d');g.restore()}}
    else{for(let j=0;j<4;j++){const q=frac(s.t*.5+j/4);g.save();fade(.6*sin(q*PI));curve(X-200+q*260,Y-70+j*46,X-100+q*260,Y-100+j*46,X+q*260,Y-70+j*46,'#ffffff',6);g.restore()}}}
  done()},
'ly-ca-phe':s=>{
  const r1=s.on('coffee',.6,.5),be=s.on('Bees help',.5,.2,outBack),dat=s.on('down',.9,.5,inOut),mo=s.on('open',.7,.2,inOut);
  const cx=lerp(1330,880,r1)+lerp(0,470,dat),cy=lerp(660,470,r1)+lerp(0,190,dat);camera(960,lerp(540,520,mo),1.02+.04*s.p);
  nenBan();
  // đồ trên bàn
  for(let i=0;i<9;i++)phongBi(120+(i%3)*90,170+i*96,1,rand(i)*1.4-.7,{c:i%2?'#fff1d0':'#ffe3b0'});at(1740,180,.1);box(-150,-90,300,190,'#3b1f3f',20);box(-130,-72,260,140,'#f2476a',12);done();conDau(1720,520,1,'#1f9f92',{rot:.1});
  // thư đầu tiên trượt vào
  const e=s.on('and open',.6,.4);if(e>0&&mo<1){at(960,lerp(1500,640,e),0,1);phongBi(0,0,2.6*(1+.2*mo),-.03);done()}
  // tách, hơi nước nở thành cành cà phê
  const anh=()=>{if(be>0&&dat<1){const k=be*(1-dat);oval(-10,-40,20*k,8*k,'#ffd98a')}};
  at(cx,cy,0,1.9);softShadow(0,70+130*r1*(1-dat),130,34,.3-.1*r1*(1-dat));path('M84-30C140-40 150 40 72 46','#1fb0a0',22);path('M-90-40C-90 50-60 92 0 92C60 92 90 50 90-40Z','#1fb0a0');path('M30-40C34 40 24 80 0 92C60 92 90 50 90-40Z','#168d86');oval(0,-40,90,26,'#6fe0cf');oval(0,-38,76,19,'#5a2a1c');oval(-14,-42,40,8,'#8a4a2a');hex(-30,30,24,'#ffd35c');oval(-30,34,6,11,'#5b2620');done();
  for(let i=0;i<4;i++){const k=frac(s.t*.3+i/4);g.save();fade(.5*sin(k*PI));curve(cx+(i-1.5)*44,cy-110-k*150,cx+(i-1.5)*44+44*sin(s.t*2+i),cy-170-k*150,cx+(i-1.5)*44,cy-230-k*150,'#ffffff',15);g.restore()}
  if(be>0&&dat<.9){at(cx,cy-190,0,be*(1-dat));for(const d of[-1,1])curve(0,20,d*160,-40,d*280,-120,'#8a5a3a',12);for(let i=0;i<8;i++){const d=i%2?1:-1,q=.3+floor(i/2)*.2;at(d*280*q,-120*q*.9,d*(.7+.2*sin(s.t+i)));path('M0 0C-40-40-34-110 0-140C34-110 40-40 0 0Z',i%3?'#2f9a58':'#46bf6a');done()}for(let i=0;i<7;i++){at(-210+i*70,-96+22*abs(i-3)-i%2*30,s.t*.1,.72);for(let q=0;q<5;q++){at(0,0,q*1.257);path('M0 0C-16-20-14-54 0-66C14-54 16-20 0 0Z','#ffffff');done()}dot(0,0,9,'#ffe07a');done()}for(let i=0;i<4;i++)dot(-120+i*80,-20+(i%2)*14,17,'#e8344a');ong(40+30*sin(s.t*2),-190,.8,{bay:1,phan:1,nhin:[-.2,.9]});done()}
  // tay phải cầm quai, tay trái giữ thư
  const hx=cx+lerp(260,225,r1),hy=cy+lerp(420,40,r1)+500*smooth((s.t-s.at('and open')+.1)/.5);tayBan(hx,hy,1.55,-.28,{f:-1,co:.75*r1});
  if(e>0){if(mo>0){giay(960,lerp(760,520,mo),lerp(.6,1.45,mo),-.02,{dong:7,p:mo});glow(960,520,900*mo,'#fff3b0',.35*mo)}tayBan(lerp(300,470,mo),lerp(1500,860,e),1.5,.25,{co:.4});tayBan(lerp(1620,1450,mo),lerp(1500,860,e),1.5,-.25,{f:-1,co:.4})}done()},
});
KZ.enter({'neu-nghi':{type:'iris',x:960,y:560,len:.6},'lua-gio':{type:'wipe',dir:'left',len:.6},'khay-com':{type:'push',dir:'up',len:.55},'cho-nhat':{type:'zoom',x:1320,y:310,len:.6},'hoa-dai':{type:'wipe',dir:'down',len:.55}});

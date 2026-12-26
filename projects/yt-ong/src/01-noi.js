// ---------- NƠI CHỐN DÙNG CHUNG ----------
// quầng đèn pin: tối ngoài, sáng trong
function denPin(x,y,r,a=.8,c='#1c0726'){g.fillStyle=rgrad(x,y,r*.55,r*1.35,[0,alpha(c,0)],[.45,alpha(c,a*.35)],[1,alpha(c,a)]);g.fillRect(-W,-H,W*3,H*3)}
function phuSang(c,a){if(a>0){g.save();fade(a);g.fillStyle=c;g.fillRect(-W,-H,W*3,H*3);g.restore()}}
// VĂN PHÒNG: tường, tủ, tranh nhân viên của tháng, cửa sổ, bàn. mo = cửa sổ mở
function _phongTinh(){box(0,0,W,H,vgrad(0,800,'#1b9a8f','#0f6f70'));g.save();fade(.1);for(let j=0;j<12;j++)for(let i=0;i<16;i++){const[x,y]=tamO(i,j,70,0,0);hex(x,y,56,'#ffffff',5)}g.restore();
  box(0,640,W,130,'#0c5a60');box(0,634,W,14,'#3fc0af');
  // tủ hồ sơ
  box(70,300,360,470,'#c2475f',12);box(330,300,100,470,'#a33552',12);for(let i=0;i<3;i++){box(92,322+i*150,316,132,'#e8627a',8);box(92,322+i*150,316,12,'#ff8f9f',6);box(200,366+i*150,100,24,'#7a2142',8);box(196,404+i*150,108,30,'#fff1d0',4)}
  // chồng sổ trên tủ
  [['#ffc64d',270,34],['#fff1d0',230,26],['#4fc7b4',250,30]].reduce((y,[c,w,h])=>{box(110,y-h,w,h,c,5);box(110,y-h,w,7,lite(c,.4),4);return y-h},300);
  // tranh nhân viên của tháng
  box(520,150,250,330,'#7a3a1e',10);box(534,164,222,302,'#fff1d0',4);box(548,178,194,214,'#ff9d5c',4);g.save();g.beginPath();g.rect(548,178,194,214);g.clip();rays(645,290,{n:12,r:240,a:.3,t:0});g.restore();
  for(let i=0;i<3;i++)spark(605+i*40,430,16,'#f2a93b')}
function cuaSo(mo,o={}){const x=1070,y=110,w=590,h=500;clip(()=>g.rect(x,y,w,h),()=>{const S=o.troi||['#ffe9a8','#a9ecdf','#5cc9df'];box(x,y,w,h,vgrad(y+h,y,...S));if(o.dem){for(let i=0;i<24;i++)dot(x+rand(i)*w,y+rand(i*3)*h*.6,2+rand(i)*2,'#fff')}else{g.save();g.translate(x,y);g.scale(.32,.32);clouds(4,{y0:120,y1:500,seed:9});g.restore()}
   const v=o.dem?.55:0;const m=c=>mix(c,'#1b2358',v);oval(x+120,y+h+30,320,190,m('#7fd38a'));oval(x+480,y+h+50,360,170,m('#4fb86f'));for(let i=0;i<4;i++){at(x+90+i*120,y+h-86+10*(i%2),0,.24);thungOng(0,0,1,{c:['#ffd35c','#ff8fa8','#8fe0ff','#ffb36b'][i],c2:'#fff1d0',tat:o.vang||0,khongBong:1});done()}
   for(let i=0;i<12;i++)hoa(x+20+i*52,y+h+30,.5,[0,1,3,5][i%4],{h:90+40*rand(i),sd:i})});
  for(const d of[0,1]){const k=1-mo*.86,ww=w/2*k,xx=d?x+w-ww:x;g.save();fade(.9);box(xx,y,ww,h,alpha('#e9fffb',.2+.2*mo));path(`M${xx+ww*.2} ${y+h}L${xx+ww*.62} ${y}H${xx+ww*.85}L${xx+ww*.43} ${y+h}Z`,alpha('#ffffff',.22));g.restore();
   g.save();g.beginPath();g.rect(xx,y,ww,h);pen('#fff1d0',18);line(xx,y+h*.5,xx+ww,y+h*.5,'#fff1d0',10);g.restore();box(d?xx+10:xx+ww-24,y+h*.52,14,50,'#e0913a',6)}
  g.beginPath();g.rect(x-12,y-12,w+24,h+24);pen('#ffdf9e',22);box(x-50,y+h+8,w+100,30,'#ffdf9e',6);box(x-50,y+h+32,w+100,12,'#c98a4a',4)}
function chauCay(x,y,s,o={}){const {lo=0,t=T}=o;at(x,y,0,s);const la=[[-70,-150,-1],[64,-170,.9],[-40,-240,-.45],[44,-262,.5],[0,-320,.05],[-92,-84,-1.35],[90,-98,1.3]];la.forEach(([u,v,r],i)=>curve(0,-40,u*.2,v*.6,u,v,'#2c8a55',9));la.forEach(([u,v,r],i)=>{at(u,v,r+.03*sin(t*1.4+i),1);const D='M0 34C-52 10-54-62 0-104C54-62 52 10 0 34Z';if(lo>0&&LO_LA[i]){g.save();const p=new Path2D(D);LO_LA[i].slice(0,ceil1(lo*LO_LA[i].length)).forEach(([a,b,c])=>{p.moveTo(a+c,b);p.arc(a,b,c,0,TAU)});g.fillStyle=i%2?'#3fbf6e':'#58d683';g.fill(p,'evenodd');g.restore()}else{path(D,i%2?'#3fbf6e':'#58d683')}path('M0 30L0-90',alpha('#ffffff',.3),4);if(!(lo>0&&LO_LA[i]))path('M0-10L-26-34M0-10L26-34M0-44L-24-66M0-44L24-66',alpha('#ffffff',.2),3);done()});
  path('M-66-50H66L50 40H-50Z','#f2764a');path('M20-50H66L50 40H14Z','#cf5638');box(-76,-66,152,30,'#ff9468',8);done()}
const ceil1=v=>Math.ceil(v),LO_LA=[[[30,-34,21]],[[-30,-30,21],[28,-60,18]],0,[[30,-26,22]],[[-30,-40,22],[28,-12,18]],0,[[-28,-50,20]]];
function banLam(o={}){path('M-60 1100L-60 752H1980V1100Z','#e8953c');box(-60,752,2040,18,'#ffc578');for(let i=0;i<9;i++)path(`M${960+(i-4)*250} 770L${960+(i-4)*420} 1100`,alpha('#b8622a',.4),5);g.save();fade(.35);for(let i=0;i<14;i++)box(120+rand(i)*1650,800+rand(i*3)*260,90+rand(i*5)*140,5,'#b8622a',3);g.restore()}
function quaDia(x,y,r,o={}){at(x,y);path('M-60 150H60L40 118H-40Z','#7a3a1e');box(-9,r-4,18,130-r+20,'#a8571f');g.beginPath();g.arc(0,0,r+20,-1.2,1.9);pen('#ffcf6b',12);done();earth(x,y,r,{spin:T*.08,atmo:null,...o})}
function phong(o={}){const {mo=0,toi=0,do_:tr=0}=o;g.drawImage(layer('phong',W,H,_phongTinh),0,0);
  at(645,300,0,.72);g.save();g.beginPath();g.rect(-134,-168,268,296);g.clip();at(-50,40,0,1.55);xu(0,90,60,60,'#d98324',22,.12);rauOng(LOAI.mat,0,0,0);oval(0,0,46,46,'#7a3a1e');oval(12,14,33,29,'#b5622c');matOng(36,-7,12,22,{nhin:[.2,0],nhay:0,mk:'#7a3a1e'});matOng(6,-7,19,25,{nhin:[.2,0],nhay:0,mk:'#7a3a1e'});mouth(26,22,28,{smile:1});done();g.restore();done();
  cuaSo(mo,o);if(o.cay!==0)chauCay(1590,604,.62,{lo:o.lo||0});if(o.giua)o.giua();banLam();
  const L=o.den??1;line(930,-10,930,120,'#0a3f4a',8);path('M930 90C860 96 836 150 826 190H1034C1024 150 1000 96 930 90Z','#ffc64d');path('M950 92C1004 104 1024 150 1034 190H980Z','#e0913a');oval(930,190,104,16,mix('#5a4a3a','#fff6cf',L));if(L>0){g.save();fade(.2*L);poly([[830,192],[1030,192],[1500,1100],[360,1100]],vgrad(190,1100,'#fff3b0',alpha('#fff3b0',.1)));g.restore()}
  if(toi)phuSang('#141a4a',toi)}
// quả, hạt
const QUA={
 tao(x,y,s,c='#f2394f'){at(x,y,0,s);path('M0-34C-20-50-56-40-54 0C-52 40-22 54 0 44C22 54 52 40 54 0C56-40 20-50 0-34Z',c);path('M18-42C52-40 58-4 48 22C38 46 16 52 0 44C34 30 40-14 18-42Z',dark(c,.2));curve(0,-32,2,-50,14,-60,'#6b3a2a',7);path('M8-50C22-72 46-70 54-60C40-46 22-42 8-50Z','#58c26a');oval(-28,-14,8,15,'#ffffff99',.4);done()},
 hanhNhan(x,y,s,r=0){at(x,y,r,s);path('M0-46C30-26 36 20 0 44C-36 20-30-26 0-46Z','#c9803f');path('M6-40C30-22 34 18 0 44C22 14 22-14 6-40Z','#a5602c');curve(-12,-20,-18,4,-8,26,'#e8a868',4);curve(2,-28,-2,4,4,30,'#8a4a22',3);done()},
 viet(x,y,s){for(const[a,b]of[[-24,10],[24,12],[0,-22]]){at(x+a*s,y+b*s,0,s);dot(0,0,28,'#4a5fd0');dot(6,6,22,'#3a49ad');dot(-9,-10,8,'#8fa2ff');for(let i=0;i<5;i++)poly([[0,0],[cos(i*1.257)*13,sin(i*1.257)*13],[cos(i*1.257+.6)*7,sin(i*1.257+.6)*7]],'#26306f');done()}},
 bi(x,y,s){at(x,y,0,s);for(const[a,w,c]of[[-42,34,'#e8762a'],[42,34,'#d9651f'],[-22,36,'#ff8f3a'],[22,36,'#f07f2f'],[0,34,'#ffa24d']])oval(a,0,w,46,c);path('M-8-40C-10-60 4-70 18-72L22-60C12-58 8-50 10-40Z','#4a9a52');done()},
 ca(x,y,s){at(x,y,0,s);oval(0,0,46,42,'#ff4a3d');clip(()=>g.ellipse(0,0,46,42,0,0,TAU),()=>oval(18,14,44,40,'#d9302f'));dot(0,0,0,'#000');oval(-18,-12,8,12,'#ffffff88',.4);for(let i=0;i<5;i++){at(0,-36,-1.2+i*.6);path('M0 0C-8-10-6-24 0-30C6-24 8-10 0 0Z','#3fae5a');done()}done()},
 banh(x,y,s,r=0){at(x,y,r,s);path('M-120 20C-134-40-60-56 0-56C60-56 134-40 120 20C110 50-110 50-120 20Z','#d98a3f');path('M-112 14C-124-34-56-48 0-48C60-48 120-36 110 6C60-14-60-14-112 14Z','#f2b566');for(let i=0;i<4;i++)curve(-66+i*42,-34,-54+i*42,-14,-62+i*42,4,'#fff0cf',10);done()},
 com(x,y,s){at(x,y,0,s);path('M-100-10C-96 60-50 84 0 84C50 84 96 60 100-10Z','#4f8dff');path('M30-10C34 50 14 80 0 84C50 84 96 60 100-10Z','#3a6fd6');xu(0,-14,92,48,'#ffffff',26,.06,4);oval(0,-10,100,20,'#7fb0ff');xu(0,-22,88,36,'#fffdf5',26,.07,4);for(let i=0;i<9;i++)oval(-60+i*15,-40+rand(i)*26,8,4,'#e8e2d6',rand(i)*3);done()}};
function nenBan(){g.drawImage(layer('ban-tren',2100,1300,()=>{box(0,0,2100,1300,vgrad(0,1300,'#f0a24a','#d9822f'));for(let i=0;i<8;i++){box(0,i*170,2100,7,'#b8622a66');for(let j=0;j<7;j++)box(rand(i*9+j)*1900,i*170+30+rand(j+i)*100,120+rand(j)*160,5,'#b8622a44',3)}}),-90,-110);}

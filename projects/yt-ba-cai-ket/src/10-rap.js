// ===== MỞ: trời rách, rạp, lá phiếu =====
function troiRach(s,t){const mo=.25+.75*smooth(t/2.2),k=1+.0*t,[qx,qy]=shake(9);bg('#071a33','#0f3d5c','#1f6a78','#e8854a');
  g.save();g.translate(qx,qy);
  // khe nứt chéo trời, trong khe là lửa
  const C=[];const n=17,JG=[0,-46,58,20,-70,34,92,-30,16,-88,40,-14,74,-52,26,-60,30,0];for(let i=0;i<=n;i++){const q=i/n;C.push([lerp(-60,1990,q+.022*sin(i*2.7)),lerp(470,60,q)+110*sin(q*PI)+JG[i]*1.05])}
  const lan=clamp(.35+t/2.4),wd=i=>max(2,(230*mo*pow(sin(PI*clamp((i+.5)/(n*lan+1))),.75))*(.62+.76*rand(i*7+2))*(1+.05*sin(t*7+i)));for(let j=0;j<4;j++){const z=[1.75,1.4,1.08,.66][j];poly([...C.map(([x,y],i)=>[x,y-wd(i)*z*(.8+.4*rand(i+j))]),...C.map(([x,y],i)=>[x,y+wd(i)*z*(.8+.4*rand(i*3+j))]).reverse()],['#ff6a2a55','#ff8a35','#ffc95a','#fff6d0'][j])}
  for(let i=0;i<16;i++){const q=frac(rand(i)+t*.35),a=C[i%n],b=[a[0]+(rand(i*5)-.5)*500,a[1]+(rand(i*3)-.5)*760];const d=8+30*rand(i*9);at(lerp(a[0],b[0],q),lerp(a[1],b[1],q),t*2+i,1);poly([[-d,-d*.4],[d*.3,-d*.8],[d,d*.3],[-d*.2,d*.7]],i%2?'#ffb04a':'#0c2c48');done()}
  // sao trượt vào khe
  for(let i=0;i<70;i++){const x0=rand(i)*2100-90,y0=rand(i*3+1)*700-60,c=C[clamp(floor((x0+80)/118),0,n)],st=1.0+3.6*rand(i*7),q=pow(clamp((t-st)/1.5),2.2),x=lerp(x0,c[0]+30,q),y=lerp(y0,c[1],q);if(q>=1)continue;if(q>.02){line(x,y,lerp(x0,c[0]+30,max(0,q-.18)),lerp(y0,c[1],max(0,q-.18)),'#fff0c088',5)}spark(x,y,10+12*rand(i),'#fff6d8',q*4)}
  city(930,{c:'#123a55',n:13,h:430,seed:5,lit:.45});done();
  // phố nhìn từ dưới: hai dãy nhà lớn cắt mép, dây đèn, người chỉ tay
  for(const d of[-1,1]){at(960+d*960,0,0,d,1);poly([[30,-40],[-330,190],[-330,1200],[30,1200]],'#0a2238');for(let r=0;r<6;r++)for(let q=0;q<3;q++){const x=-290+q*100,y=250+r*140+(q*-52);poly([[x,y],[x+56,y-32],[x+56,y+44],[x,y+72]],rand(r*5+q+(d>0?9:0))+.12*sin(t*9+r*q)>.42?'#ffc95a':'#16415c')}poly([[30,-40],[-330,190],[-330,214],[30,-8]],'#ff8a35');done()}
  box(-20,980,1960,140,'#071728');for(let i=0;i<7;i++){const x=470+i*165;folk(i+2,x,1010+16*(i%2),.92,{lh:[-52,-190-10*sin(t*6+i)],rh:[56,-176+12*sin(t*5+i)],mood:.8,smile:-.4,open:.5,look:[0,-1]})}
  for(let i=0;i<14;i++){const q=frac(rand(i*4)+t*.22);g.save();fade(sin(q*PI));dot(rand(i)*W,1000-q*900,4+5*rand(i),'#ffb04a');g.restore()}g.restore();for(let k=0;k<0;k++);}
KZ.enter({'la-phieu':{type:'zoom',x:960,y:640,len:.6},'hang-ghe':{type:'push',dir:'up',len:.6},'den-tat':{type:'fade',len:.5}});
KZ.film({
'troi-rach'(s){const k=s.on('right behind you',1.1,.35,inOut),t=s.t+.35;
  if(k<=0){camera(960,lerp(430,520,smooth(s.t/3)),lerp(1.24,1.04,smooth(s.t/3.4)),-.02+.02*s.p);troiRach(s,t);done();vignette(.3);return}
  // lùi ra: khung phim thành màn ảnh
  const z=lerp(W/MAN[2],1,k),cx=lerp(MAN[0]+MAN[2]/2,960,k),cy=lerp(MAN[1]+MAN[3]/2,540,k);camera(cx,cy,z);khanPhong(()=>{g.save();g.translate(960,540);g.scale(1.04,1.04);g.translate(-960,-520);troiRach(s,t);g.restore()},{sang:'#ffb46a'});done();
  // bàn tay lông lá của thiên hà to thò vào hộp bỏng ngay cạnh ống kính
  const e=s.on('eating popcorn',.6,.5),n=s.hit('eating');const X=lerp(2300,1560,e),Y=940;if(e>0){thienHa(X+230,Y-60,330,'hong',{rot:T*.1,look:[-.9,-.5],mu:'hoa',open:.25+.35*abs(sin(s.t*8)),smile:.4,quang:0,sy:.8});hopBong(X-170,Y+60,1.25,{rot:-.08});const u=frac(s.t*.9);const hx=lerp(X-170,X+150,smooth(u*1.4)),hy=lerp(Y-160,Y-20,smooth(u*1.4))-90*sin(PI*clamp(u*1.4));limb(X+60,Y+150,hx,hy,190,190,-.8,'#d4488e',46);dot(hx,hy,40,'#ff9fc0');if(u<.72)bongHoa(hx-10,hy-32,30,floor(max(0,s.t*.9)));for(let i=0;i<5;i++){const q=frac(s.t*.9+i*.2);bongHoa(X-170+(i-2)*46+q*30*(i-2),Y-190-170*sin(q*PI)+q*60,18,i,q*4)}}
  vignette(.35)},
'rap-phim'(s){const b=s.on('showing three',.7,.2),e=s.on('universe ends',.8,.2),k=inOut(s.t/s.d);bg('#1d0a3a','#5a1450','#c23a55','#ff9a5c');stars({n:130,seed:7,a:1-.75*e});for(let i=0;i<5;i++)dia(200+i*420,130+90*sin(i*2.3),[90,54,70,46,84][i],['lam','cam','tim','ngoc','hong'][i],{rot:s.t*.1+i,ng:.4*i,a:.9-.5*e});
  camera(960,lerp(430,560,k),lerp(1.32,1,k),lerp(.075,-.03,k));
  // hòn đá
  g.save();smoothPts(blobPts(960,1210,880,{n:18,amp:.05,seed:4,t:0,sy:.5}));fill('#3b1238');g.restore();smoothPts(blobPts(960,1194,866,{n:18,amp:.05,seed:4,t:0,sy:.49}));fill('#6b2350');for(let i=0;i<9;i++){oval(300+i*165,900+40*sin(i*2),44+20*rand(i),14,'#4d1742')}
  matTien(960,840,1,s,{b,e});
  // hàng khán giả thiên hà
  const L=[['cam','chop',92],['ngoc','len',74],['hong','hoa',110],['lam','kinhtron',84]];L.forEach(([m,u,r],i)=>{const x=230+i*150-(i>1?0:0),y=850-r*.5+7*sin(s.t*2.4+i*1.4);if(i<3)thienHa(x-60,y,r,m,{mu:u,look:[.8,-.4],smile:.8,quang:.2,rot:s.t*.25+i})});thienHa(1690,812+6*sin(s.t*2),88,'lam',{mu:'kinhtron',look:[-.9,-.3],smile:.7,rot:s.t*.2});thienHa(1830,850+6*sin(s.t*2+1),58,'vang',{mu:'no',look:[-.9,-.4],open:.3,smile:.9,rot:s.t*.3});
  done();for(let i=0;i<3;i++)rock([80,1880,1700][i],[980,960,1090][i],[120,150,90][i],{c:'#5a1c48',seed:i+3,rot:s.t*.05*(i+1)});vignette(.3)},
'la-phieu'(s){const a=s.on('box of popcorn',.5,.25,outBack),b=s.on('a pencil',.45,.2,outBack),c=s.on('a ballot',.5,.2,outBack),d=s.on('Three movies',1,.2,inOut);
  // sảnh rạp
  bg('#5a0f2a','#8c1b3a','#c23a45');for(let i=0;i<9;i++)box(i*240-60,-40,120,760,'#7a1533');box(-40,640,2000,460,'#3b0a22');camera(lerp(960,1190,d),lerp(540,600,d),lerp(1,1.32,d));for(let r=0;r<4;r++)for(let i=0;i<12;i++){const y=700+r*r*26+r*50,x=(i-5.5)*(150+r*46)+960+(r%2)*80;at(x,y,PI/4,1,1);box(-20-r*5,-20-r*5,40+r*10,40+r*10,r%2?'#a8283f':'#6b1530',5);done()}
  for(const x of[230,1690]){line(x,-40,x,120,'#ffc857',8);glow(x,190,270,'#ffd98a',.8);path(`M${x-78} 200Q${x} 70 ${x+78} 200Z`,'#ffc857');dot(x,204,30,'#fff6d0')}
  // máy nổ bỏng phía sau
  box(1290,250,360,420,'#ffc857',20);box(1312,280,316,250,'#fff0d2',12);for(let i=0;i<34;i++){const q=frac(s.t*.8+rand(i));bongHoa(1330+rand(i*3)*280,515-(i%5===0?170*sin(q*PI):rand(i)*70),19,i)}box(1312,280,316,40,'#e23a4e');for(let i=0;i<5;i++)box(1312+i*64,280,32,250,'#e23a4e22');box(1290,560,360,110,'#e23a4e',12);
  const ph=c>.6?0:1;const bay=outCubic(s.t/1.5);dom(lerp(2150,820,bay)+12*sin(s.t),lerp(140,390,bay)-60*sin(bay*PI),1.75,{dir:1,look:[lerp(-.9,.1,bay),.9],smile:.9,open:.12+.2*abs(sin(s.t*7)),glow:1,rh:c<1?[lerp(120,150,c),lerp(20,70,c)]:[96,30],lh:a<1?[-110,60]:[-90,40],hat:muVe});
  // hai tay bạn
  const hy=lerp(1420,1010,outBack(clamp((s.t-1.1)/.9)))+8*sin(s.t*1.3);tayBan(560,hy,1.55,.16,{dir:-1});if(a>0){hopBong(lerp(760,585,a),lerp(520,760,a),1.45*lerp(.5,1,clamp(a)),{rot:.05-.3*(1-a)})}tayBan(560,hy,1.55,.16,{dir:-1,truoc:1});
  const PX=1310,PY=770;tayBan(1400,hy+30,1.5,-.2,{dir:1});if(c>0)laPhieu(lerp(960,PX,c),lerp(420,PY-40,c),lerp(.4,1.02,clamp(c)),-.06+.4*(1-c),{o:d});if(b>0)butChi(lerp(1000,lerp(1500,PX+118,c),b),lerp(420,lerp(860,PY-30,c),b),1.15,lerp(.3,.12,c));tayBan(1400,hy+30,1.5,-.2,{dir:1,truoc:1});
  done();vignette(.32)},
'luat'(s){const a=s.on('vote for the ending',.5),n=s.on('sit down',.7,.1,inOut),c=s.on('blocking a galaxy',.5,.1),k=inOut(s.t/3.2);bg('#1c0410','#4a0d22','#7a1a34');camera(lerp(960,980,k),lerp(470,540,k),lerp(1.18,1,k)+.05*c);
  // tường cuối rạp: ô kính buồng máy, đèn đỏ
  for(let i=0;i<14;i++)box(i*150-60,-60,74,560,i%2?'#5a1028':'#6b1532');box(740,20,440,150,'#2a0614',16);box(758,36,404,118,'#ffcf7a22',12);dot(960,95,46,'#120716');dot(960,95,36,'#2b6f9e');dot(955,90,24,'#8fe8ff');dot(948,82,8,'#fff');denDo(1052,66,9);
  for(let i=0;i<3;i++){const x=[300,1620,0][i];if(x){glow(x,220,230,'#ffc857',.55);path(`M${x-50} 250Q${x} 150 ${x+50} 250Z`,'#ffc857')}}
  g.save();fade(.12);poly([[930,95],[990,95],[2100,1200],[-180,1200]],'#ffe7bd');g.restore();
  const M=['cam','lam','ngoc','tim','vang','hong','bac'],U=['kinh','chop','','kinhtron','hoa','len','kinh','no','chuong'];
  for(let r=0;r<3;r++){const y=[390,600,870][r],R=[72,98,142][r],st=[212,290,420][r],n0=ceil2(W/st)+1;for(let i=0;i<n0;i++){const x=(i+(r%2)*.5)*st-20,id=i+r*4;box(x-R*1.15,y-R*.5,R*2.3,R*2.9,['#6e1430','#8c1b3a','#a8233f'][r],R*.42);box(x-R*1.0,y-R*.36,R*2.0,R*2.7,['#84183a','#a82343','#c42f4a'][r],R*.36);const beCon=r===1&&i===3;
      if(beCon)continue;thienHa(x,y+4*sin(s.t*1.7+id),R,M[(id*3+r)%7],{mu:U[(id*2+r)%9]||undefined,look:[clamp((960-x)/900,-1,1),a>0&&(id%3===0)?-.6:.6],smile:.7,open:a*(id%2?.4:0),quang:.1,rot:s.t*.1+id,ng:0,tilt:.06*sin(s.t*1.1+id)});
      if(a>0&&id%3===1){const h=a*(1-.4*c);limb(x+R*.5,y+R*.1,x+R*.9,y-R*(.4+h*.7),R*.6,R*.6,-.7,TH[M[(id*3+r)%7]][1],R*.1);at(x+R*.95,y-R*(.55+h*.8),.1,R/110);box(-30,-40,60,78,'#fff4e2',6);done()}}
    if(r===1){const bx=(3+.5)*290-20;const ng=sin(s.t*2.6)*(1-c);thienHa(bx+ng*76,600-28-12*c,82,'vang',{mu:'no',look:[-ng*.6,.8],smile:lerp(-.3,1,c),open:.5*c,brow:.6,quang:.2+.5*c,rot:s.t*.3,tilt:ng*.25})}
    if(r===2){}}
  // bạn đứng ở hàng đầu, che bé thiên hà; ngồi xuống thì bé hiện ra
  const Y=lerp(1010,1400,n);ban(985,Y,2.35,{look:[lerp(.2,.7,s.on('Now please',.4)),-.2],smile:.4,mood:.5,lh:[-30,-34],rh:[34,-34],hold(){hopBong(-30,6,.3)}});
  done();vignette(.35)},
});
// mũ soát vé của Đom, gốc theo tọa độ đầu Đom
function muVe(){at(6,-106,.06);path('M-54 0L-46-50Q0-62 46-50L54 0Q0 16-54 0Z','#c21f3c');path('M10-57Q34-55 46-50L54 0Q34 8 18 10Z','#8c1230');path('M-53-12Q0 4 53-12L54 0Q0 16-54 0Z','#ffc857');dot(0,-28,9,'#ffc857');done()}
function butChi(x,y,s,rot){at(x,y,rot,s);box(-15,-150,30,200,'#2aa79b');box(-15,-150,10,200,'#4fd0c2');box(-15,-176,30,30,'#ff8fa3',8);box(-17,-154,34,14,'#d9942c');poly([[-15,50],[15,50],[0,98]],'#ffe3b8');poly([[-5,82],[5,82],[0,98]],'#2a1230');done()}
// lá phiếu: ba dòng, mỗi dòng một hình phim và một ô trống
function laPhieu(x,y,s,rot,o={}){const {o:hien=1,chon=-1,sang=0}=o;at(x,y,rot,s);if(sang)glow(0,0,330,'#fff0b0',sang);box(-138,-184,290,384,'#00000030',10);box(-145,-195,290,384,'#fff4e2',10);box(-145,-195,290,52,'#c21f3c',10);box(-145,-160,290,17,'#c21f3c');for(let i=0;i<5;i++)spark(-100+i*50,-170,13,'#ffc857');
  for(let i=0;i<3;i++){const Y=-82+i*98;if(i)line(-120,Y-50,120,Y-50,'#e6cfae',4);at(-74,Y,0,.31);bieuTuong(i);done();const p=1+.12*max(0,sin(T*5-i*1.1))*hien;at(66,Y,0,p);box(-34,-34,68,68,'#2a1230',10);box(-27,-27,54,54,'#ffffff',6);done()}done()}
function bieuTuong(k){if(k===0){dot(0,0,100,'#0e4452');for(const d of[-1,1])for(let i=0;i<3;i++)arrow(d*14,(i-1)*36,d*82,(i-1)*46,'#ff8a35',13);line(0,-84,0,84,'#fff2c0',9)}
  if(k===1){dot(0,0,100,'#b3182c');for(let i=0;i<6;i++){const a=i/6*TAU;arrow(cos(a)*92,sin(a)*92,cos(a)*34,sin(a)*34,'#bfe4ff',12)}dot(0,0,16,'#ffffff')}
  if(k===2){dot(0,0,100,'#22384f');for(let i=0;i<6;i++){at(0,0,i/6*TAU);line(0,0,0,-74,'#cfe2ea',10);line(0,-44,-20,-64,'#cfe2ea',9);line(0,-44,20,-64,'#cfe2ea',9);done()}}}
// mặt tiền rạp. gốc: giữa chân nhà
function matTien(x,y,s,sc,o={}){const {b=0,e=0,bien='COMING SOON'}=o,t=sc.t;at(x,y,0,s);
  box(-470,-470,940,480,'#a8283f');box(-470,-470,940,34,'#ffc857');for(let i=0;i<8;i++)box(-450+i*120,-436,56,446,'#8c1b3a');path('M-300-460V-640Q-300-760 0-770Q300-760 300-640V-460Z','#c93a48');path('M100-767Q300-752 300-640V-460H150V-640Q150-720 100-767Z','#9c2440');path('M-300-460V-640Q-300-760 0-770Q300-760 300-640V-460H276V-634Q276-736 0-746Q-276-736-276-634V-460Z','#ffc857');
  // mặt trời trang trí và quạt
  for(let i=0;i<9;i++){const a=-PI+i/8*PI;poly([[0,-500],[cos(a-.12)*190,-500+sin(a-.12)*190],[cos(a+.12)*190,-500+sin(a+.12)*190]],i%2?'#ffd98a':'#ff8a5c')}dot(0,-500,64,'#ffc857');dia(0,-506,60,'hong',{rot:t*.4,sy:1});
  // biển hộp đèn, bóng đèn chạy
  box(-420,-476,840,150,'#2a0e24',18);box(-396,-454,792,106,mix('#fff2cf','#c9a07a',e*.6*(.5+.5*sin(t*14))),8);text(0,-399,bien,82,{c:'#2a0e24',w:900});for(let i=0;i<30;i++){const X=-406+i*28,on=(i+max(0,floor(t*7)))%3===0;for(const Y of[-465,-337]){dot(X,Y,8,on?'#fff6c9':'#d9942c');if(on)glow(X,Y,26,'#ffd98a',.6)}}
  // ba tủ áp phích, cửa
  box(-90,-296,180,306,'#5a1028',14);box(-78,-284,74,290,'#ffcf7a',6);box(4,-284,74,290,'#ffcf7a',6);dot(-14,-140,7,'#8c1230');dot(14,-140,7,'#8c1230');glow(0,-120,230,'#ffd98a',.45);
  for(let i=0;i<3;i++)apPhich(i,[-350,-200,275][i],-160,i===2?150:124,{sang:clamp(.25+b*3-i),ten:0});done()}

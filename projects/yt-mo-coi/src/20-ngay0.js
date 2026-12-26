// ===== B. NGÀY 0: ngôi sao đỏ đi ngang =====
KZ.enter({'sao-do':{type:'iris',x:1130,y:860,len:.7},'hai-sao':{type:'wipe',dir:'left',len:.6},'ngay-khong':{type:'flash',len:.5},'mat-trang':{type:'zoom',x:1180,y:560,len:.7}});
const QD=[[150,'#ffb36a',13,.9],[235,'#ffd98a',18,2.4],[330,'#4fc3ff',21,4.1],[430,'#ff7a5a',16,.3],[590,'#ffb98a',46,5.2],[760,'#ffe0a0',38,1.7],[930,'#8fe6e6',28,3.4]];
// mặt phẳng hành tinh nhìn nghiêng; lech(i,a) làm méo quỹ đạo
function matPhang(x,y,k,o={}){const {t=T,lech=()=>0,dep=.36,hien=1,rS=52,boDat=0}=o;at(x,y,-.12,k);for(const[i,[R,c]]of QD.entries()){g.beginPath();for(let q=0;q<=90;q++){const a=q/90*TAU,r=R*(1+lech(i,a));q?g.lineTo(cos(a)*r,sin(a)*r*dep):g.moveTo(cos(a)*r,sin(a)*r*dep)}pen(alpha(i===2?'#8fe0ff':'#d9a8e8',i===2?.95:.45),i===2?6:3.5)}
  const ve=tren=>QD.forEach(([R,c,r,p],i)=>{const a=p+t*(1.6/pow(R/150,1.1)),q=R*(1+lech(i,a));if((sin(a)>0)!==tren||(boDat&&i===2))return;const X=cos(a)*q,Y=sin(a)*q*dep;if(i===2)cau(X,Y,r*1.25,{hd:0,may:0,ang:a+PI});else{if(i===5)oval(X,Y,r*1.9,r*.5,'#e0a86a',-.2);sphere(X,Y,r,c,{ang:a+PI});if(i===5){g.beginPath();g.ellipse(X,Y,r*1.75,r*.42,-.2,0,PI);pen('#fff0c8',7)}if(i===4){oval(X,Y-r*.2,r*.92,r*.12,'#e8855a');oval(X,Y+r*.3,r*.88,r*.1,'#d9704a')}}});
  ve(false);matTroi(0,0,rS,{face:0});ve(true);done()}
function tayNai(x,y,r){}
KZ.film({
'sao-do'(s){const t=s.t,a=s.on('A star came by',1.4,.45,outCubic),b=s.on('A small red one',.8,.3,inOut),c=s.on('just passing',max(2.4,s.d-s.at('just passing')),.1,x=>smooth(x)*.55+x*.45),R=lerp(270,390,c);
  vuTru(VU.do,{dx:t*90+c*300,seed:6});camera(lerp(960,1000,b),540,1+.05*s.p);
  // khu nhà ta: nhỏ, chưa hay biết; sao đi qua phía trước, che gần hết
  matPhang(lerp(960,lerp(400,1330,c),a),lerp(560,lerp(780,690,c),a),lerp(.95,lerp(.5,.62,c),a),{t:s.T*.7});
  // đám đá trôi ở tầng giữa
  for(let i=0;i<7;i++){const x=2300-((i*330+t*70*(1+rand(i))+c*500)%2700);rock(x,130+i%3*330+60*rand(i+4),16+16*rand(i+2),{c:'#8a4a5e',seed:i,rot:t*.4+i})}
  if(a>0){const X=lerp(2500,1330,a)-c*800,Y=lerp(200,430,a)+20*sin(t*3.4)+c*60;for(let i=0;i<11;i++){const k=frac(i/11+t*.9);g.save();fade(.6*(1-k)*a);line(X+R*1.1+k*760,Y-R*.75+i*R*.15-k*30,X+R*1.25+k*760+230,Y-R*.8+i*R*.15-k*40,i%2?'#ff9a7a':'#ffc9a0',11);g.restore()}
    const q=R/300;line(X-150*q,Y+120*q,X+400*q,Y-262*q,'#5a2a3a',22*q);line(X-150*q,Y+116*q,X+400*q,Y-266*q,'#c9804a',13*q);at(X+392*q,Y-256*q,.13*sin(t*3.4),q);path('M0-10C-96 26-106 140-10 160C96 150 110 30 0-10Z','#ffd34d');path('M10-6C70 40 80 130 20 158C96 146 110 30 0-10Z','#e89a2a');for(const[u,v]of[[-46,60],[-14,112],[36,64],[44,116]])dot(u,v,11,'#fff4dc');path('M0-8L-44-54L-6-30L30-62L16-8Z','#ffd34d');done();
    saoDo(X,Y,R,{look:[lerp(-1,.4,bump(c,.35,.5,.8,1)),lerp(0,.7,bump(c,.35,.5,.8,1))],smile:.55,open:.24+.06*sin(t*9),lid:.3,rot:t*.1});dot(X-R*.62,Y+R*.62,44*q,'#ff6a4a');dot(X-R*.66,Y+R*.58,30*q,'#ff8a6a');
    for(let i=0;i<3;i++){const k=frac(t*.45+i/3),nx=X-R*.7-k*300,ny=Y+R*.1-k*190+26*sin(k*9);g.save();fade(sin(k*PI)*a);at(nx,ny,.2*sin(t*4+i),1.1);oval(0,0,18,14,'#ffe0b0',-.3);line(16,-4,16,-66,'#ffe0b0',7);curve(16,-66,44,-54,38,-28,'#ffe0b0',8);done();g.restore()}}
  done();
  // tiền cảnh: hòn đá có biển chỉ đường, bị gió của ngôi sao xoay
  const w=c*c*9+.08*sin(t*2),fx=lerp(1980,1690,a)-c*90;at(fx,1000,-.05,1.25);g.save();g.scale(1.9,1);rock(0,110,150,{c:'#5c2348',seed:4});g.restore();for(const[u,v,r]of[[-120,70,24],[90,110,32],[10,150,18]])oval(u,v,r*1.4,r*.6,'#3f1535');box(-11,-250,22,290,'#3a1030',6);box(-11,-250,9,290,'#a8566a',5);for(const[y,cc,sg,k]of[[-216,'#ffd34d',1,cos(w)],[-132,'#ff7a5a',-1,cos(w+1.1)]]){at(0,y,.03*sg,k*sg,1);poly([[-34,-32],[112,-32],[156,0],[112,32],[-34,32]],cc);poly([[-34,18],[130,18],[112,32],[-34,32]],dark(cc,.25));if(sg>0)matTroi(46,-2,15,{face:0,quang:0,c:['#fff6b8','#fff0b0','#c9702a','#a8482a']});else spark(46,0,22,'#fff4dc');done()}dot(0,-258,15,'#ffe0b0');done();
  vignette(.35,'#1c0626')},
'sao-xua'(s){const k=s.on('eighty thousand',1.8,.3,inOut),n=s.on('There were already',.9,.4,inOut),b=s.on('busy',.4,.2),c=['#0a1f3f','#123a5a','#1d5a6e','#2f8a7a'];
  camera(960,lerp(500,640,n),lerp(1.0,1.14,n));bg(c[0],c[0],c[1]);box(-300,-300,W+600,1200,vgrad(-100,860,c[0],c[1],c[2]));stars({n:150,seed:9});
  g.save();g.translate(960,300);g.rotate(-.35);oval(0,0,1300,120,'#ffffff0c');oval(60,8,1000,66,'#ffffff12');g.restore();
  // ngôi sao lạ lướt qua
  const u=lerp(.12,.86,clamp(s.t/s.d)),X=lerp(1750,220,u),Y=170+120*sin(u*PI)*-1+150;g.save();fade(.7);const G=lgrad(X,Y,X+420,Y-60,alpha('#ff6a4a',.9),alpha('#ff6a4a',0));poly([[X,Y-15],[X+430,Y-66],[X,Y+15]],G);g.restore();saoDo(X,Y,34*lerp(.7,1.15,k),{face:0});glow(X,Y,190,'#ff5a4a',.45);
  peaks(870,'#17506a',{n:6,h:330,seed:12,snow:'#bfeee0'});dai(850,40,'#1c6a6a',5);dai(905,34,'#155457',9);
  const L=s.t,ch=frac(L*.13+.05)*2600-400;nguoi('xua3',ch,918,.6,{run:0,di:L*2.1,look:[.9,-.1],open:.5,mood:.8,rh:[130,-240],lh:[60,-250],lean:.12});thoChay(ch+300,922,.7,L);
  // đống lửa và những người đang bận
  glow(960,960,620,'#ff9a3a',.5);for(const[x,r]of[[890,-.2],[1030,.2],[960,0]]){at(x,985,r);box(-92,-16,184,30,'#5a2f3a',14);dot(-92,-1,15,'#c98a5a');done()}flame(960,975,1.35,{t:s.t});
  // con cá nướng chạy trốn? không: xiên thịt đang cháy, một người thổi
  nguoi('xua1',620,1010,.98,{look:[.9,.3],rh:[150,-170+10*sin(L*2)],mood:.5,smile:.2,open:b*(.3+.3*abs(sin(L*8))),camT:0,cam:()=>{at(0,0,.1);line(-20,14,220,-34,'#c98a5a',12);at(196,-30,-.2);oval(0,0,56,30,mix('#e8704a','#3a1a26',b));oval(-10,-9,34,10,mix('#ff9a6a','#5a2a30',b));dot(66,-4,13,'#fff4dc');dot(66,10,11,'#fff4dc');done();if(b)hoiNuoc(200,-50,{h:170,w:15,c:'#6a5a6a',c2:'#4a3a4e',t:s.t,n:8,sp:.5,lean:30});done()}});
  nguoi('xua2',1330,1012,1,{dir:-1,look:[.7,.6],rh:[96,-150-26*abs(sin(L*7))],lh:[60,-120],smile:.5,cam:()=>{at(0,0,.6);box(-12,-60,24,76,'#8a5a3a',8);path('M-34-90L30-100L44-58L-26-52Z','#9fb4c8');path('M10-97L30-100L44-58L16-56Z','#6f86a0');done()}});for(let i=0;i<4;i++)burst(1200,870,frac(L*1.12+i*.02)*.6-.1,{n:4,r:70,size:7,dur:.35,seed:i+3});rock(1196,905,44,{c:'#7a8aa8',seed:3});
  
  leafy(60,1130,1.15,.5,{a:'#0a2f42',b:'#124f56'});leafy(1880,1140,1.2,-.5,{a:'#0a2f42',b:'#124f56'});done();vignette(.35,'#06122a')},
'hai-sao'(s){const p=s.on('It cut',1.5,.3,inOut),w=s.on('for a few weeks',.8,.3,inOut),L=s.at('for a few weeks');
  if(w<1){vuTru(VU.dem,{seed:3});camera(960,540,1.12+.06*s.t/3+.5*w);const sx=lerp(1960,-260,clamp((s.t)/(L+.3))),sy=lerp(60,900,clamp(s.t/(L+.3)));
    const gan=(i,a)=>{const R=QD[i][0]*.98,X=960+cos(a)*R,Y=540+sin(a)*R*.36,d=hypot(X-sx,Y-sy);const da=sx<960?1:clamp((1500-sx)/540);return .30*exp(-d*d/52000)*sin(a*3+1)+.07*da*sin(a*2+i+s.t*4)*(i>1?1:.4)};
    matPhang(960,540,.98,{lech:gan,t:s.T*.7});for(let i=0;i<14;i++){const k=i/14;g.save();fade(.34*(1-k));dot(sx+k*760,sy-k*290,74*(1-k*.8),i%2?'#ff5a4a':'#ffa07a');g.restore()}saoDo(sx,sy,96,{look:[-1,.5],lid:.35,smile:.3});done()}
  if(w>0){const q=1-outCubic(w);g.save();fade(w*1.6);vuTru(['#0b0a2e','#2a1552','#7a2050','#d9704a'],{seed:8,rot:.05});const f=sin(s.t*2.3),e=.5+.5*sin(s.t*7.1),X=960+f*70,Y=560+10*sin(s.t*5);
    matTroi(250-q*700,560,250,{look:[1,0],mood:-.7,smile:-.2,open:.12+.1*e});saoDo(1680+q*700,540,240,{look:[-1,0],lid:.1,smile:-.1,open:.2+.1*e});glow(250,560,900,'#ffc23f',.25);glow(1680,540,900,'#ff3a4a',.28);
    dayThung(470-20*e,600,X-188,Y+6,'#ffd98a',16,6*sin(s.t*40));dayThung(1440+20*e,600,X+188,Y+6,'#ff9a8a',16,6*sin(s.t*43));for(const[a,b,c]of[[470-20*e,600,'#ffb347'],[430-20*e,612,'#ffb347'],[1440+20*e,600,'#ff7a5a'],[1484+20*e,612,'#ff7a5a']])dot(a,b,40,c);
    at(X,Y,.1*f,1+.05*e,1-.03*e);cau(0,0,190,{hd:1,ang:-3.1,sang:'#ffe08a',atmo:'#c9a0ff',lon:-.2+s.t*.2});g.save();fade(.35);clip(()=>g.arc(0,0,190,0,TAU),()=>dot(190,-20,210,rgrad(190,-20,0,210,'#ff4a4a','#ff4a4a00')));g.restore();g.beginPath();g.ellipse(0,4,192,54,0,0,PI);pen('#8a5a3a',24);g.beginPath();g.ellipse(0,4,192,54,0,0,PI);pen('#ffd98a',16);g.save();g.setLineDash([3,18]);pen('#c9804a',11);g.restore();done();
    for(let i=0;i<8;i++){const u=frac(s.t*1.4+i/8);g.save();fade(1-u);line(X+(i%2?1:-1)*(215+u*90),Y-120+i*34,X+(i%2?1:-1)*(245+u*110),Y-122+i*35,'#ffffff',7);g.restore()}g.restore()}vignette(.35)},
'dut-day'(s){const v=s.on('thirty kilometers',.5,.2),k=s.on('At forty-two',1.3,.55,inOut),t0=s.at('no longer')-.05,h=s.t-t0,dut=h>0;vuTru(['#0a1240','#16246e','#3a3aa8','#7a6ae0'],{seed:12,dx:dut?h*200:0});
  const X=700,Y=560;const[sx,sy]=dut&&h<.5?shake(26*(1-h*2)):[0,0];camera(960-sx,540-sy,1);for(const R of[300,470])ring(X,Y,R*1.28,'#ffffff10',60);
  // góc quay: tăng dần, tới lúc đứt thì ở phía phải dưới
  const w0=2.1,ang=t=>{const a=min(t,t0),c=s.at('At forty-two')-.4,x=max(0,a-c);return a*w0+x*x*.75};const goc=-.5+ang(t0),a0=ang(s.t)-goc,R=430+30*seg(s.t,t0-1.2,t0);let ex=X+cos(a0)*R,ey=Y+sin(a0)*R*.8,er=104;
  if(dut){const vx=-sin(a0),vy=cos(a0);const u=outCubic(h/2.2);ex+=lerp(0,430,u);ey+=lerp(0,-40,u)+0;er=lerp(104,215,u)}
  const hx=X+cos(a0)*175,hy=Y+sin(a0)*150;
  if(!dut)for(let i=1;i<14;i++){const q=a0-i*.075*(1+k);g.save();fade(.28*(1-i/14));dot(X+cos(q)*R,Y+sin(q)*R*.8,er*(1-i*.04),'#6fd0ff');g.restore()}
  const truoc=sin(a0)>0,ve=()=>{if(!dut)dayThung(hx,hy,ex-cos(a0)*er*1.02,ey-sin(a0)*er*.9,'#ffd98a',15,8*sin(s.t*30)*k);cau(ex,ey,er,{hd:1,ang:dut?-2.9:a0+PI,lon:s.t*.5,may:1})};if(!truoc&&!dut)ve();
  matTroi(X,Y,158,{look:[cos(a0)*.9,sin(a0)*.6],mood:dut?1:k>.3?-.8:.1,smile:dut?-.5:.3,open:dut?.75*min(1,h*6):k*.3});if(truoc||dut)ve();
  if(dut){const u=outCubic(h/.6),dr=(x,y,u2,v2,b)=>dayThung(x,y,u2,v2,'#ffd98a',15,b);dr(hx,hy,hx+130*cos(a0+1.2*u),hy+170*sin(a0+1.6*u)+60*u,60*sin(h*9)*(1-seg(h,0,1.6)));dr(ex-er*.95,ey+er*.2,ex-er*1.7,ey+er*(.5+.3*sin(h*7)),30);burst(lerp(hx,X+cos(a0)*R,.55),lerp(hy,Y+sin(a0)*R*.8,.55),h,{n:22,r:300,size:18})
    ;for(let i=0;i<7;i++){const q=frac(i/7+h*.9);g.save();fade((1-q)*.7);line(ex-er*1.1-q*420,ey-er*.7+i*er*.23,ex-er*1.25-q*420-150,ey-er*.72+i*er*.24+6,'#bfeaff',9);g.restore()}}
  for(const q of[0,.22]){const x=dut?hx-10:hx-cos(a0)*30*q*4,y=dut?hy:hy-sin(a0)*30*q*4;dot(x,y,34,'#ffb347')}
  // đồng hồ tốc độ
  const n=lerp(30,42.2,k)+(dut?.3*sin(h*30)*(1-seg(h,0,.8)):0);if(v>0){at(1610,250,0,lerp(.75,1,outBack(v)));g.save();fade(clamp(v*2.5));dot(8,12,176,'#0a0a2e88');dot(0,0,172,'#fff4dc');dot(0,0,152,'#1b1650');const A=x=>PI*.8+(x-20)/30*PI*1.4;g.beginPath();g.arc(0,0,126,A(42),A(50));pen('#ff4f5e',22);g.beginPath();g.arc(0,0,126,A(20),A(42));pen('#38d0b0',22);for(let i=20;i<=50;i+=5)line(cos(A(i))*108,sin(A(i))*108,cos(A(i))*88,sin(A(i))*88,'#ffffffaa',5);const q=A(n);line(-cos(q)*20,-sin(q)*20,cos(q)*112,sin(q)*112,'#ffd34d',11);dot(0,0,20,'#ffd34d');text(0,66,String(round(n)),62,{w:900,c:n>41.5?'#ff8a8a':'#ffffff'});text(0,118,'km/s',34,{c:'#b9b4ff'});g.restore();done()}done();vignette(.3)},
'ngay-khong'(s){const c=s.on('My coffee',.9,.35,inOut),r=s.on('We just stopped',.8,.45,inOut),h=s.t,he=s.on('No shaking',.4,.2);
  if(r<1){const X=1180,Y=742;camera(lerp(960,X,c+r*.0),lerp(560,Y-130,c)+r*62,lerp(1.04,2.5,c)*(1+3.2*r));phongDuoi({troi:NGOAI.n0,sR:70,ho:-1});
    // người gác núp sau bàn, đội nồi
    const nhom=lerp(26,-14,he);nguoi('gac',700,1120+nhom,1.72,{look:he>0?[.7,.35]:[.2,-.2],shut:he>.3?undefined:1,mood:1,smile:-.2,open:he<.5?0:.12,lh:[-20,-204],rh:[104,-204],lean:0,ng:0,run:he<.5?1:0,sau:()=>{at(4,-404,-.05);path('M-104 10V-46Q0-120 104-46V10Q0-26-104 10Z','#8fa4c8');path('M34-88Q86-76 104-46V10Q74-6 44-10Z','#6a7fa8');box(98,-34,130,22,'#5a2348',10);box(-108,-2,216,18,'#c8d6ee',9);dot(-40,-46,12,'#ffffff99');done()}});
    // bàn
    box(300,Y,1240,44,'#d97a4a',8);box(300,Y,1240,12,'#ffb07a',6);box(330,Y+44,1180,46,'#8a3a44');for(const x of[360,1420])box(x,Y+44,60,420,'#7a2f3e');soNho(560,Y-4);tachCafe(X,Y,1.15,{t:s.t});done();if(r===0)theNgay('DAY 0','15°C',s.on('Day zero',.5,.2)*(1-c),{muc:.55})}
  if(r>0){g.save();fade((r-.45)*2.4);const z=lerp(.8,1,r);bg('#e8d3b8');camera(960,540,z);dot(960+30,570,650,'#c9a88a');dot(960,540,640,'#e9fffb');dot(960,540,600,'#22c0b4');dot(960,540,560,'#158a86');dot(960,552,536,'#3a1720');dot(960,560,520,'#4a1f24');clip(()=>g.arc(960,560,520,0,TAU),()=>{dot(760,300,520,'#5e2b2a');for(let i=0;i<3;i++){const k=frac(s.t*.22+i/3);g.save();fade(.22*(1-k));ring(960,560,60+470*k,'#ffcf9a',8);g.restore()}});
    const q=max(0,s.hit('We just stopped')),q1=s.at('turning back')-s.at('We just stopped')+.05,R=300,a=-PI+ min(q,q1)*(PI*.62/q1);g.save();g.setLineDash([5,24]);ring(960,560,R,'#ffe0a8',9);g.restore();matTroi(960,560,96,{look:[cos(a),sin(a)],smile:q>q1?-.2:.6,mood:q>q1?.7:0});let x=960+cos(a)*R,y=560+sin(a)*R;const u=max(0,q-q1);if(u>0){const vx=-sin(a),vy=cos(a);line(x,y,x+vx*230*u,y+vy*230*u,'#9fe6ff',10);x+=vx*230*u;y+=vy*230*u}cau(x,y,60,{hd:1,ang:atan2(560-y,960-x),may:0,lon:s.t*.4});done();g.restore()}vignette(.25)},
'mat-trang'(s){const q=s.on('In computer',.9,.35,inOut),b=s.on('came with us',.6,.4,outBack);vuTru(['#07163a','#0e2f66','#1c5aa0','#38a0c8'],{seed:15,dx:s.t*160});
  if(q<1){camera(960-q*0,540,1+.04*s.t-.0);const y=560+12*sin(s.t*1.8),X=760;for(let i=0;i<8;i++){const k=frac(i/8+s.t*.6);g.save();fade(.5*(1-k));line(X-330-k*400,y-230+i*66,X-480-k*400,y-236+i*67,'#bfeaff',9);g.restore()}
    const mx=lerp(260,1330,1)-(1-b)*330,my=y-90+10*sin(s.t*2.4+1);cau(X,y,290,{hd:1,ang:-2.8,lon:-.3+s.t*.06});trang(mx,my,128,{look:[-.7,.2],smile:.8,open:b>.5?.2+.12*sin(s.t*6):0});
    // khăn choàng nối hai bên
    const p=[X+268,y+36];tay2(mx-104,my+66,p[0]+10,p[1]-26,'#b3abd0',24,1);tay2(mx-70,my+106,p[0]-10,p[1]+44,'#c9c2e2',24,1);// va li của Mặt Trăng
    tay2(mx+108,my+58,mx+176,my+150,'#b3abd0',22,-1);at(mx+176,my+160,.06*sin(s.t*3));box(-70,0,140,96,'#e4483f',14);box(20,0,50,96,'#b02f3a',14);box(-26,-24,52,30,'#5a2348',8);box(-14,-12,28,20,'#e4483f');box(-46,0,14,96,'#ffd34d');box(32,0,14,96,'#ffd34d');done();done()}
  if(q>0){g.save();g.translate(0,(1-q)*1150);box(-50,-40,W+100,H+100,'#0d1c4a');for(let i=0;i<20;i++)line(0,i*60,W,i*60,'#1c3a7a',2);for(let i=0;i<33;i++)line(i*60,0,i*60,H,'#1c3a7a',2);
    const h=s.hit('In computer'),hold=s.at('almost always')-s.at('In computer');for(let i=0;i<12;i++){const cx=270+(i%4)*460,cy=210+floor(i/4)*330,e=outBack((h-.25-i*.05)/.4);if(e<=0)continue;at(cx,cy,0,e);box(-197,-130,410,280,'#07163a',26);box(-205,-140,410,280,['#1c5aa0','#2a4fae','#3a3fae','#17779e'][(i+floor(i/4))%4],26);box(-205,-140,410,60,'#ffffff12',26);clip(()=>g.roundRect(-205,-140,410,280,26),()=>{const u=clamp((h-.5)/(s.d-s.at('In computer')-.6)),x=lerp(-130,70,u),mat=i===6;curve(-190,110,-60,90,x,0,'#ffffff55',7);const a=s.t*2.6+i,mr=mat?74+260*pow(u,2.2):74;cau(x,0,64,{hd:0,may:0,atmo:null,lon:s.t*.3+i,ang:-2.8});sphere(x+(mat?100+300*pow(u,2.4):cos(a)*112),(mat?-60-220*pow(u,2):sin(a)*46),25,'#d9d3ec',{ang:-2.8})});
      const ok=outBack((h-hold+.1-i*.05)/.35);if(ok>0){at(160,-100,0,ok);dot(0,0,32,i===6?'#ff5f6a':'#2fc88a');if(i===6){line(-11,-11,11,11,'#fff',8);line(11,-11,-11,11,'#fff',8)}else{line(-14,2,-4,12,'#fff',8);line(-4,12,15,-10,'#fff',8)}done()}done()}g.restore()}vignette(.28)},
});
function soNho(x,y){at(x,y);box(-90,-26,180,26,'#a83a4a',5);box(-84,-22,170,16,'#fff4dc',3);path('M30-22V14L42 4L54 14V-22Z','#ffc12e');done()}
function thoChay(x,y,s,t){const w=frac(t*2.4),h=sin(w*PI)*70;at(x,y-h,-.25*cos(w*PI),s);oval(-10,-40,62,36,'#e8c9a0');oval(-4,-28,54,22,'#c9a27a');dot(52,-66,32,'#e8c9a0');for(const d of[0,1])oval(30-d*16,-116+d*8,11,42,d?'#c9a27a':'#e8c9a0',-.45);dot(-70,-46,16,'#fff4dc');dot(62,-70,6,'#2a1522');line(30,-16,64-30*w,2,'#c9a27a',13);line(-40,-16,-84+40*w,2,'#e8c9a0',16);done()}

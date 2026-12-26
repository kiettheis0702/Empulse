// ===== dụng cụ vẽ =====
// đường cong đi QUA mọi điểm (Catmull-Rom). Điểm có phần tử thứ ba = 1 là góc nhọn.
function cr(p,close=true){const n=p.length,G=i=>close?p[(i+n)%n]:p[clamp(i,0,n-1)];g.beginPath();g.moveTo(p[0][0],p[0][1]);
  for(let i=0;i<(close?n:n-1);i++){const a=G(i-1),b=G(i),c=G(i+1),d=G(i+2),k=1/6;g.bezierCurveTo(b[2]?b[0]:b[0]+(c[0]-a[0])*k,b[2]?b[1]:b[1]+(c[1]-a[1])*k,c[2]?c[0]:c[0]-(d[0]-b[0])*k,c[2]?c[1]:c[1]-(d[1]-b[1])*k,c[0],c[1])}if(close)g.closePath()}
const khoi=(p,c)=>{cr(p);fill(c)};
function trong(p,fn){g.save();cr(p);g.clip();fn();g.restore()}
// đoạn thon hai đầu tròn bán kính khác nhau (đùi, cẳng, thân cây)
function thon(x,y,r,u,v,q,c){const a=atan2(v-y,u-x),d=hypot(u-x,v-y)||1,b=Math.acos(clamp((r-q)/d,-1,1));g.beginPath();g.arc(x,y,r,a+b,a-b+TAU);g.arc(u,v,q,a-b,a+b);g.closePath();fill(c)}
const tia=(n,f)=>{for(let i=0;i<n;i++)f(i,rand(i*3.7+n))};
// ===== ĐỒNG HỒ CÚC ĐÁ: bảy ngăn xoắn ốc, mỗi ngăn một cấp thời gian =====
const NGAN=['giây','phút','giờ','ngày','tháng','năm','triệu năm'],MAU=['#fff3b0','#ffb02e','#ff4a3d','#b0418f','#5f78b8','#9fe3d0','#a6e04a'];
const _RONG=[1.9,1.9,1.95,2,2.05,2.15,2.75],_TH0=-PI/2-.12-14.7,_B=.102;
const gocDH=k=>{let a=_TH0;for(let i=0;i<7;i++){const q=clamp(k-i);a+=_RONG[i]*q}return a};
const bkDH=(th,R)=>R*exp(_B*(th-(_TH0+14.7)));
const giuaDH=(k,R)=>{const th=gocDH(k),r=(bkDH(th,R)+bkDH(th-TAU,R))/2;return[cos(th)*r,sin(th)*r,th,r]};   // điểm giữa ngăn tại vị trí k
function nganDH(i,R){const a=gocDH(i),b=gocDH(i+1),n=26;for(let j=0;j<=n;j++){const t=lerp(a,b,j/n),r=bkDH(t,R);j?g.lineTo(cos(t)*r,sin(t)*r):g.moveTo(cos(t)*r,sin(t)*r)}for(let j=n;j>=0;j--){const t=lerp(a,b,j/n)-TAU,r=max(R*.1,bkDH(t,R));g.lineTo(cos(t)*r,sin(t)*r)}g.closePath()}
function hinhNgan(i,r,c){ // biểu tượng khắc trong ngăn
  if(i===0)spark(0,0,r,c);else if(i===1){for(const d of[-.35,.35])curve(-r*.8,d*r,0,d*r-r*.7,r*.8,d*r,c,r*.24)}
  else if(i===2)at(0,r*.75,0,r/95),path('M0 0C-60 0-66-60-24-100C-26-70-6-66 0-90C4-120-6-140 10-160C20-120 66-70 52-30C44-6 22 0 0 0',c),done();
  else if(i===3){dot(-r*.45,r*.1,r*.36,c);dot(r*.4,r*.12,r*.4,c);dot(0,-r*.2,r*.5,c);box(-r*.8,r*.1,r*1.6,r*.38,c,r*.18)}
  else if(i===4){g.beginPath();g.arc(0,0,r*.75,.7,TAU-.7+.0);g.arc(r*.42,0,r*.56,TAU-1.05,1.05,true);g.closePath();fill(c)}
  else if(i===5){line(0,r*.8,0,-r*.1,c,r*.16);at(0,-r*.05,0,r/60);path('M0 0C-14-34-52-32-56-30C-50-2-22 8 0 0M0-6C10-40 44-46 54-44C52-12 26 4 0-6',c);done()}
  else{poly([[-r*1.1,r*.6],[-r*.35,-r*.6],[r*.05,r*.05],[r*.4,-r*.35],[r*1.1,r*.6]],c)}}
function dongHo(x,y,R,o={}){const {k=0,lit=k,t=T,song=0,reu=0,hand=1,icon=1,rot=0,nhin=[.6,.1]}=o;at(x,y,rot);
  if(song>0){ // con cúc đá sống thò ra: xúc tu + mắt
    const a=gocDH(7),r=(bkDH(a,R)+bkDH(a-TAU,R))/2,u=R*.62*song;g.save();g.translate(cos(a)*r,sin(a)*r);g.rotate(.1);
    for(let i=0;i<9;i++){const q=(i-4)/4,w=sin(t*3+i*1.3)*R*.07;curve(u*.55,q*R*.16,u*1.05,q*R*.3+w,u*(1.5-.2*abs(q)),q*R*.42+w*2,i%2?'#ff7a8a':'#ff9f7a',R*.065*(1-abs(q)*.25))}
    khoi([[-R*.25,-R*.2],[u*.4,-R*.24],[u*.85,-R*.16],[u*.92,0],[u*.85,R*.16],[u*.4,R*.23],[-R*.25,R*.2]],'#ff8f7f');oval(u*.35,R*.12,u*.5,R*.08,'#e8606f');eye(u*.5,-R*.05,R*.1,{look:nhin,iris:'#4a1240'});g.restore()}
  g.save();g.save();g.translate(R*.03,R*.05);g.beginPath();for(let j=0;j<=90;j++){const th=gocDH(7)-TAU*j/90,rr=bkDH(th,R)*1.05;g.lineTo(cos(th)*rr,sin(th)*rr)}g.closePath();fill('#1b0b3a44');g.restore();
  // vỏ ngoài
  g.beginPath();for(let j=0;j<=90;j++){const th=gocDH(7)-TAU*j/90,rr=bkDH(th,R)*1.045+R*.012*sin(th*20);g.lineTo(cos(th)*rr,sin(th)*rr)}g.closePath();fill('#8a4a2f');
  g.beginPath();for(let j=0;j<=90;j++){const th=gocDH(7)-TAU*j/90,rr=bkDH(th,R)*1.02+R*.01*sin(th*20);g.lineTo(cos(th)*rr,sin(th)*rr)}g.closePath();fill('#f0b35a');
  for(let i=6;i>=0;i--){const on=clamp(lit-i),c=mix(mix('#5b2f8f',MAU[i],.07),MAU[i],on);
    g.save();g.beginPath();nganDH(i,R*.985);g.clip();g.fillStyle=c;g.fillRect(-R*1.1,-R*1.1,R*2.2,R*2.2);
    const a0=gocDH(i),a1=gocDH(i+1),m=floor((a1-a0)/.155);for(let j=0;j<=m;j++){const th=a0+(j+.5)*(a1-a0)/m,r1=bkDH(th,R),r0=max(R*.1,bkDH(th-TAU,R)),w=(r1-r0);g.beginPath();g.moveTo(cos(th)*r1,sin(th)*r1);const q=th-.05-.1*(1-i/9);g.quadraticCurveTo(cos(q)*(r0+w*.55),sin(q)*(r0+w*.55),cos(th)*r0,sin(th)*r0);pen(j%2?dark(c,.16):lite(c,.16),w*.055)}
    // mảng tối sát vòng trong, vệt sáng sát vòng ngoài
    g.beginPath();for(let j=0;j<=24;j++){const th=lerp(a0,a1,j/24),r=max(R*.1,bkDH(th-TAU,R));g.lineTo(cos(th)*r,sin(th)*r)}pen(alpha(dark(c,.6),.35),R*.05*exp(_B*(a1-gocDH(7)))*1.6);
    g.beginPath();for(let j=0;j<=24;j++){const th=lerp(a0,a1,j/24),r=bkDH(th,R)*.93;g.lineTo(cos(th)*r,sin(th)*r)}pen(alpha('#ffffff',.28),R*.022);g.restore();
    if(on>.02&&on<.999||floor(lit)===i&&on>0){const[p,q]=giuaDH(i+.5,R);glow(p,q,R*.34*on,MAU[i],.5)}}
  // vách ngăn uốn lượn như đường khớp cúc đá thật
  for(let i=0;i<=7;i++){const th=gocDH(i),r1=bkDH(th,R),r0=max(R*.1,bkDH(th-TAU,R));g.beginPath();for(let j=0;j<=14;j++){const r=lerp(r0,r1,j/14),q=th+.09*sin(j/14*TAU*1.5)*R*.2/max(r,R*.2);g.lineTo(cos(q)*r,sin(q)*r)}pen('#ffdf8e',R*.024);}
  g.beginPath();for(let j=0;j<=170;j++){const th=lerp(_TH0,gocDH(7),j/170),r=bkDH(th,R*.985);g.lineTo(cos(th)*r,sin(th)*r)}pen('#ffdf8e',R*.026);
  if(icon)for(let i=0;i<7;i++){const[p,q,,]=giuaDH(i+.5,R),r=R*[.05,.062,.075,.088,.1,.12,.14][i],on=clamp(lit-i);at(p,q);hinhNgan(i,r,on>.4?dark(MAU[i],.62):alpha('#ffe9c4',.55));done()}
  if(reu)for(let i=0;i<16;i++){const th=2.1+i*.13,r=bkDH(gocDH(7)-TAU+((th+PI/2+.12)%TAU),R)*1.02;dot(cos(th)*r,sin(th)*r,R*(.035+.04*rand(i))*reu,i%2?'#3fae5a':'#7bd06a')}
  if(hand){const[p,q,th,r]=giuaDH(k,R),L=r,sw=.02*sin(t*TAU);at(0,0,th+sw);g.save();g.translate(R*.014,R*.022);poly([[-R*.13,-R*.028],[L*.55,-R*.03],[L,0],[L*.55,R*.03],[-R*.13,R*.028]],'#1b0b3a66');g.restore();
    poly([[-R*.15,-R*.03],[L*.55,-R*.026],[L+R*.03,0],[-R*.15,0]],'#ffffff');poly([[-R*.15,R*.03],[L*.55,R*.026],[L+R*.03,0],[-R*.15,0]],'#e6d3ff');dot(-R*.15,0,R*.045,'#ff3d6e');done()}
  dot(0,0,R*.085,'#8a4a2f');dot(0,0,R*.07,'#ffdf8e');dot(-R*.015,-R*.02,R*.035,'#fff7da');g.restore();done()}
function beDa(x,y,s,o={}){const {c='#6b5a8e',m='#3fae5a'}=o;at(x,y,0,s);khoi([[-330,60,1],[-300,-10],[-210,-46],[-90,-34],[0,-60],[120,-38],[230,-52],[310,0],[340,60,1]],dark(c,.25));khoi([[-300,60,1],[-262,0],[-150,-26],[-40,-20],[60,-40],[170,-20],[260,-26],[300,60,1]],c);tia(9,(i,r)=>box(-240+i*56,-4+24*r,34,7,dark(c,.18),3));khoi([[-262,-6],[-180,-52],[-90,-36],[-60,-12],[-110,-10],[-140,12],[-180,-6],[-220,18]],m);khoi([[120,-40],[200,-56],[262,-30],[280,-2],[240,-8],[210,14],[180,-14]],dark(m,.12));done()}
// ===== CHỊ ĐẠI: khủng long bạo chúa =====
const TREX={c:'#3b4fb0',d:'#28347f',l:'#6d86e0',b:'#ffd9a3',s:'#ff6b5e',m:'#ffb25c'};
function banChanKL(x,y,r,c,d){at(x,y,r);path('M-34 4C-40-22-20-38 4-34C40-30 70-16 96 2Q98 8 90 8H-26Q-34 8-34 4Z',c);path('M-34 4C-30-6-10-6 0 8H-26Q-34 8-34 4Z',d);for(const i of[0,1,2]){const u=40+i*24;path(`M${u} -9q24 1 34 17q-22 3-36-2z`,'#fff0cf')}done()}
function chanKL(hx,hy,fx,fy,c,d,nang=0){ // hông → gối → cổ chân → bàn chân; fy<0 là nhấc chân
  const ax=fx-46-16*nang,ay=fy-88+16*nang,L1=172,L2=158,D=min(hypot(ax-hx,ay-hy),L1+L2-2),a=atan2(ay-hy,ax-hx),k=clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1),b=a-Math.acos(k),kx=hx+cos(b)*L1,ky=hy+sin(b)*L1;
  thon(kx,ky,42,ax,ay,22,d);thon(ax,ay,22,fx-8,fy-20,22,d);thon(hx,hy,92,kx,ky,44,c);thon(kx-4,ky-4,34,ax-4,ay,17,c);thon(ax-3,ay,17,fx-10,fy-22,18,c);banChanKL(fx,fy,nang*.45,c,d);
  g.save();fade(.5);thon(hx-22,hy-26,40,kx-14,ky-14,14,lite(c,.16));g.restore()}
const buocKL=(u,A)=>{u=frac(u);const q=(u-.56)/.44;return u<.56?[lerp(A,-A,u/.56),0,0]:[lerp(-A,A,smooth(q)),-74*sin(q*PI),sin(q*PI)]};     // nhịp bước: [x, y, độ nhấc]
function dauKL(o={}){ // gốc ở khớp cổ, nhìn sang phải
  const {open=0,mood=0,look=[.3,0],lid=0,shut,t=T,c=TREX,smile=0,ngu=0}=o,j=open*.42;
  // hàm dưới
  at(6,26,j);khoi([[-46,-34],[0,-22],[60,-14],[130,-16],[205,-16],[240,-14],[246,4],[214,24],[130,38],[50,46],[-6,40],[-44,18]],c.d);khoi([[-10,10],[60,18],[140,14],[238,4],[212,24],[130,38],[50,46],[-6,40]],c.b);
  if(open>.12)tia(6,(i)=>poly([[92+i*24,-14],[103+i*24,-37],[114+i*24,-14]],'#fff6df'));done();
  if(open>.05){g.save();g.beginPath();g.moveTo(20,20);g.lineTo(240,-6);g.lineTo(6+cos(j)*238+0,26+sin(j)*238-14);g.lineTo(30,44);g.closePath();fill('#5c1233');g.beginPath();g.ellipse(120,26+sin(j)*70,74*min(1,open*1.6),15*open+3,j*.7+.02,0,TAU);fill('#ff6f86');g.restore()}
  // sọ trên
  const up=[[-78,30],[-72,-30],[-34,-78],[14,-104],[56,-122],[88,-108],[130,-98],[190,-94],[238,-82],[268,-52],[272,-16],[254,-2],[206,2],[150,10],[92,14],[44,30],[0,44],[-40,50]];
  tia(7,(i)=>{const x=96+i*25;poly([[x,4-i*.9],[x+10,28-i*.6+(i%2)*6],[x+20,2-i*.9]],'#fff6df')});
  khoi(up,c.c);trong(up,()=>{khoi([[-90,60],[-60,10],[20,12],[90,-10],[180,-14],[290,-22],[290,30],[90,60]],c.d);khoi([[60,-126],[96,-104],[200,-92],[262,-66],[250,-74],[180,-84],[96,-92],[50,-96]],c.l);
    khoi([[-40,-90],[0,-110],[16,-60],[-6,-20],[-26,-56]],c.s);khoi([[126,-104],[156,-102],[150,-74],[138,-62]],c.s);khoi([[176,-100],[202,-98],[196,-78],[186,-68]],c.s);tia(5,i=>dot(100+i*26,-34+6*(i%2),5,c.l))});
  oval(242,-60,9,6,'#171c4a',-.5);
  // mắt
  dot(62,-66,27,c.d);eye(62,-66,21,{look,shut:shut??max(ngu,blink(t,3)),c:'#fff7d6',iris:'#3a1030'});
  g.save();g.translate(62,-66);g.rotate(-mood*.45);path('M-36-14C-24-38 20-40 40-20C34-10 20-14 2-15C-14-16-26-12-36-14Z',c.s);if(lid)box(-28,-26,56,14+lid*22,c.c,8);g.restore();
  if(smile)curve(20,28,34,24-18*smile,30,8,c.d,7);else curve(26,30,42,26,46,18,c.d,6)}
function trex(x,y,s,o={}){const {dir=1,t=T,di=null,A=92,lean=0,dau=0,co=0,tay,fan=0,c=TREX,bong=1,chan,bop=1}=o; // di = pha bước (vòng), null = đứng
  const w=di==null?0:di,wk=di!=null,b=wk?8*cos(w*TAU*2):3*sin(t*1.7)*bop,F=chan||(wk?[buocKL(w,A),buocKL(w+.5,A)]:[[62,0,0],[-44,0,0]]);
  at(x,y,0,s*dir,s);if(bong)softShadow(-20,8,330,30,.38);
  const hx=-34,hy=-338+b;
  at(hx,hy,lean);g.translate(-hx,-hy);
  const du=(xx)=>{const q=max(0,(-110-xx)/520);return pow(q,1.5)*(46*sin(t*1.5-q*1.6)+(wk?22*sin(w*TAU):0)-90*fan)},Y=(xx,yy)=>[xx,yy+b+du(xx)];
  const hu=[212+co*10,-548+co*26+b];
  // tay xa
  {const T2=tay?[tay[0]+22,tay[1]-12]:[262+3*sin(t*2+1),-318+b];limb(218,-398+b,T2[0],T2[1],44,40,1,c.d,20)}
  g.restore();chanKL(hx+26,hy+8,F[1][0]+20,F[1][1],c.d,dark(c.d,.3),F[1][2]);at(hx,hy,lean);g.translate(-hx,-hy);
  const than=[Y(150,-572),Y(84,-520),Y(0,-484),Y(-100,-470),Y(-210,-448),Y(-340,-424),Y(-480,-408),[...Y(-640,-404),1],Y(-480,-378),Y(-340,-364),Y(-220,-326),Y(-120,-272),Y(-40,-246),Y(60,-256),Y(150,-300),Y(214,-356),Y(252,-420),Y(268,-480),[hu[0]+48,hu[1]+30],[hu[0]+10,hu[1]-70]];
  // lông gáy
  for(let i=0;i<10;i++){const q=i/9,p=quad([hu[0]-26,hu[1]-70],[104,-560+b],[-30,-478+b],q),r=-2.25+.35*q+.1*sin(t*2.4+i*.7)-fan*.2;at(p[0],p[1],r,1-.25*q);path('M0-13C30-26 58-14 76 0C56 10 28 12 0 12Z',i%2?c.s:c.m);done()}
  khoi(than,c.c);trong(than,()=>{ // bụng sáng, mảng tối, sọc lưng
    khoi([Y(-660,-396),Y(-340,-392),Y(-200,-372),Y(-60,-330),Y(80,-330),Y(180,-390),Y(230,-470),Y(262,-560),Y(330,-470),Y(200,-220),Y(-60,-200),Y(-330,-320)],c.d);
    khoi([Y(-120,-262),Y(-20,-292),Y(80,-296),Y(170,-352),Y(222,-430),Y(248,-520),Y(320,-440),Y(200,-240),Y(20,-200)],c.b);tia(6,i=>curve(...Y(34+i*36,-286-i*i*5),...Y(60+i*36,-262-i*i*5),...Y(88+i*36,-268-i*i*8),'#eeb277',6));
    for(let i=0;i<9;i++){const xx=96-i*74,yy=-540+(i<3?i*28:56+(i-2)*10),h=lerp(118,40,i/8);khoi([Y(xx-26,yy),Y(xx+30,yy-10),Y(xx+10,yy+h*.6),[...Y(xx-10,yy+h),1],Y(xx-18,yy+h*.5)],c.s)}
    khoi([Y(140,-590),Y(80,-528),Y(-10,-492),Y(-120,-476),Y(-300,-442),Y(-300,-430),Y(-110,-460),Y(0,-474),Y(90,-508),Y(150,-560)],c.l);tia(16,(i,r)=>oval(...Y(-250+i*26,-400+40*r),9*(.5+r),5,c.l,-.2))});
  // tay gần
  {const T1=tay||[250+4*sin(t*2),-306+b],p=limb(196,-392+b,T1[0],T1[1],48,44,1,c.c,24);for(const q of[-.35,.35])at(p[0],p[1],atan2(T1[1]+392-b,T1[0]-196)*.4+q),path('M-4-7L24-3L30 4L-4 7Z','#fff0cf'),done();dot(p[0],p[1],12,c.c)}
  at(hu[0],hu[1],dau+(wk?.03*sin(w*TAU*2):0));dauKL({...o,t,c});done();
  g.restore();chanKL(hx-14,hy+16,F[0][0]-20,F[0][1],c.c,c.d,F[0][2]);done()}
// ===== KHOAI: thú nhỏ đào hang =====
const KH={c:'#d98f3e',d:'#a8602c',l:'#f4b968',b:'#ffe6bb',n:'#ff7d8f'};
function khoai(x,y,s,o={}){const {dir=1,t=T,look=[.4,0],mood=0,shut,open=0,lh,rh,tai=0,rung=0,rot=0,run=null,bong=1,to=1,c=KH,mo=0}=o,b=run==null?2.5*sin(t*3):0,r=rung*3*sin(t*63);
  at(x+r,y,0,s*dir,s);if(bong)softShadow(0,4,96,14,.35);
  if(run!=null)g.translate(0,-abs(sin(run*TAU))*20);g.rotate(rot+(run!=null?.22:0));
  const tw=sin(t*2.2)*14;g.beginPath();g.moveTo(-60,-28);g.bezierCurveTo(-130,-6,-150,-60+tw,-190,-70+tw);pen(c.d,13);oval(-196,-74+tw,24,13,c.d,.5);oval(-200,-77+tw,14,7,c.l,.5);
  for(const d of[-1,1]){const q=run==null?0:sin(run*TAU+(d>0?PI:0))*34;oval(d*34+10+q,-8,30,13,c.d);oval(d*34+16+q,-10,20,7,c.n)}
  const th=[[-86,-52],[-88,-112],[-66,-172],[-22,-212],[36,-214],[80,-186],[110,-148],[128,-124],[118,-104],[92,-92],[88,-52],[64,-14],[0,-4],[-58,-12]].map(([a,e])=>[a,e+(e<-60?b:0)]);
  for(const d of[-1,1])at(d*36-4+(d>0?18:0),-204+b,(d*.34)+tai*d*-.5+.06*sin(t*5+d)*(mood>0?1:.3),1,1+tai*.25),oval(0,-22,26,33,c.d),oval(2,-18,16,22,c.n),done();
  khoi(th,c.c);trong(th,()=>{khoi([[-100,-90],[-60,-40],[20,-30],[100,-60],[130,20],[-110,20]],c.d);khoi([[-30,-6],[-34,-70],[10,-104],[70,-96],[92,-60],[70,-4]],c.b);khoi([[-70,-150],[-36,-200],[20,-208],[-10,-190],[-50,-140]],c.l);for(const[a,e]of[[-66,-88],[-52,-64],[-70,-120],[-38,-104]])oval(a,e+b,6,4,c.d,.4);khoi([[60,-130],[100,-140],[140,-122],[118,-98],[70,-96]],c.b)});
  // mắt, mũi, răng, râu
  oval(26,-150+b,30,32,'#ffe6bb66');for(const[a,k]of[[6,1],[66,.92]])eye(a,-152+b,24*k*to,{look,shut:shut??blink(t,1),iris:'#2a1036'});
  if(mood)for(const[a,d]of[[6,-1],[66,1]])curve(a-18,-190+b+(mood<0?d*-9:d*5)*abs(mood),a,-198+b,a+18,-190+b+(mood<0?d*9:-d*5)*abs(mood),c.d,7);
  dot(126,-124+b,11,c.n);dot(123,-128+b,4,'#fff');oval(40,-116+b,12,7,'#ff8f7a77');
  if(open>.08){at(96,-104+b,.1,.55);mouth(0,0,50,{open});done()}else curve(78,-104+b,92,-98+b,108,-104+b,'#5c2a1e',5);box(96,-105+b,9,15+3*open*3,'#fff',3);box(106,-106+b,9,14+3*open*3,'#fff',3);
  for(const q of[-1,0,1])curve(104,-114+b+q*4,140,-118+b+q*12,166,-114+b+q*20+3*sin(t*6+q),'#fff3dc',2.6);
  const L=lh||[4,-62+b],Rr=rh||[66,-64+b];limb(-38,-84+b,L[0],L[1],32,32,1,c.d,17);limb(74,-80+b,Rr[0],Rr[1],30,30,-1,c.d,17);for(const p of[L,Rr])dot(p[0],p[1],10,c.n);done()}
// ===== BA SỪNG =====
const BS={c:'#ff9d42',d:'#d9622f',l:'#ffc56e',b:'#ffe2ad',f:'#f2447f',f2:'#ffd34d'};
function baSung(x,y,s,o={}){const {dir=1,t=T,dau=0,di=null,look=[.4,.2],mood=0,shut,open=0,c=BS,bong=1,nhai=0}=o;at(x,y,0,s*dir,s);if(bong)softShadow(0,6,330,30,.36);const w=di;
  const ch=(hx,ph,k,m)=>{const p=w==null?[0,0]:buocKL(w+ph,46);thon(hx,-190,62*k,hx+p[0]*.55,-80+p[1]*.5,38*k,m);thon(hx+p[0]*.55,-80+p[1]*.5,36*k,hx+p[0],-22+p[1],34*k,m);path(`M${hx+p[0]-40} ${p[1]+4}q0-40 40-42q42 0 46 42z`,m);for(const i of[0,1,2])oval(hx+p[0]-12+i*22,p[1]-2,10,8,c.b)};
  ch(-150,.5,.95,c.d);ch(150,0,.95,c.d);
  const b=3*sin(t*1.6),tw=16*sin(t*1.4),th=[[-250,-190],[-240,-290],[-150,-362],[-20,-384],[110,-366],[210,-320],[250,-240],[220,-150],[110,-108],[-60,-100],[-190,-118]].map(([a,e])=>[a,e+b]);
  khoi([[-180,-300+b],[-270,-250+b],[-370,-170+tw],[-440,-96+tw,1],[-350,-110+tw],[-250,-140],[-170,-150]],c.c);
  khoi(th,c.c);trong(th,()=>{khoi([[-280,-200],[-150,-170],[40,-160],[260,-210],[270,-60],[-280,-60]],c.d);khoi([[-160,-120],[0,-150],[170,-130],[200,-60],[-180,-60]],c.b);tia(8,(i,r)=>khoi([[-210+i*52,-390],[-176+i*52,-390],[-184+i*52,-300+20*r],[-196+i*52,-268+20*r,1]],c.f));khoi([[-230,-270],[-150,-346],[0,-366],[120,-350],[0,-352],[-140,-328]],c.l);tia(14,(i,r)=>oval(-190+i*27,-236+36*r,9,5,c.l))});
  ch(-90,0,1,c.c);ch(206,.5,1,c.c);
  at(206,-286+b,dau);
  // diềm cổ
  const dm=[];for(let i=0;i<=8;i++){const a=2.05+i*.355;dm.push([10+cos(a)*178,-40+sin(a)*182])}const vi=dm.map(([a,e])=>[a,e]);for(const[a,e]of vi)dot(a,e,19,c.b);khoi([...dm,[70,-10],[30,60]],c.f);trong([...dm,[70,-10],[30,60]],()=>{for(let i=0;i<5;i++){const a=2.4+i*.55,xx=10+cos(a)*118,yy=-40+sin(a)*120;oval(xx,yy,30,24,c.f2,a);oval(xx,yy,14,11,'#7a1450',a)}ring(10,-40,176,dark(c.f,.25),16)});
  // hàm + mặt
  at(60,60,open*.2+nhai*.1*(sin(t*9)+1));khoi([[-20,-20],[60,0],[134,14],[110,40],[40,42],[-30,20]],c.d);done();
  // sừng xa
  khoi([[56,-60],[110,-130],[196,-196],[236,-204,1],[190,-128],[110,-44]],'#e8cfa0');
  const mt=[[-40,-60],[10,-96],[70,-84],[120,-44],[170,-10],[196,40],[176,74],[146,62],[110,56],[40,64],[-20,50],[-52,0]];khoi(mt,c.c);trong(mt,()=>{khoi([[-60,20],[40,24],[140,10],[210,60],[40,100],[-60,80]],c.d);khoi([[146,-10],[204,20],[190,90],[140,66],[132,30]],c.b)});
  khoi([[126,-36],[150,-84],[168,-92,1],[172,-40],[158,-12]],'#fff3d4');khoi([[24,-76],[70,-150],[150,-226],[196,-240,1],[156,-160],[84,-62]],'#fff3d4');curve(60,-100,90,-136,150,-196,'#e8cfa0',8);
  oval(162,24,8,5,'#7a2f1a');eye(66,-22,19,{look,shut:shut??blink(t,2),iris:'#3a1030'});g.save();g.translate(66,-22);g.rotate(-mood*.4);curve(-24,-20,0,-34,28,-20,c.d,9);g.restore();done();done()}
// ===== CON CHIM ĐẤT: nhân vật giấu mặt từ cảnh đầu =====
const CD={c:'#c8503c',d:'#8d2f36',w:'#1f7f86',w2:'#3cb8a8',b:'#fff0d2',m:'#ffc23c'};
function chimDat(x,y,s,o={}){const {dir=1,t=T,mo=0,di=null,look=[.4,0],shut,canh=0,open=0,c=CD,bong=1}=o,b=di==null?1.5*sin(t*4):0;at(x,y,0,s*dir,s);if(chimDat.ghi){const m=g.getTransform();chimDat.ghi.push([m.e,m.f-62*abs(m.d),abs(m.d)])}if(bong)softShadow(0,3,62,9,.32);
  for(const d of[1,-1]){const p=di==null?[d*10,0]:buocKL(di+(d>0?.5:0),22),kx=d*8-6;g.beginPath();g.moveTo(d*8,-62);g.lineTo(kx-8+p[0]*.4,-32+p[1]*.3);g.lineTo(p[0],-3+p[1]*.4);pen(d>0?'#c98722':c.m,6);curve(p[0]-10,-2+p[1]*.4,p[0]+4,-8+p[1]*.4,p[0]+20,-2+p[1]*.4,d>0?'#c98722':c.m,5)}
  at(0,-80+b,mo*.5);path('M-40-16C-74-34-104-26-122-10C-100-10-92 0-108 10C-84 8-62 14-36 16Z',c.d);
  const th=[[-54,-4],[-30,-34],[10,-38],[36,-58],[42,-92],[60,-112],[84,-104],[88,-84],[72,-64],[66,-30],[46,14],[4,34],[-36,22]];khoi(th,c.c);trong(th,()=>{khoi([[20,40],[40,-20],[50,-60],[66,-78],[100,-70],[80,40]],c.b);khoi([[-60,10],[0,20],[60,0],[60,50],[-60,50]],dark(c.b,.1));khoi([[40,-118],[66,-122],[92,-104],[70,-98],[50,-96]],c.d)});
  at(-8,-14,-canh*1.4);path('M20-14C-6-30-50-20-84 14C-56 14-40 18-20 26C6 28 28 8 20-14Z',c.w);path('M8-8C-14-16-38-8-58 10C-34 8-20 12-8 16C8 14 14 2 8-8Z',c.w2);done();
  if(open)path('M80-88L104-80L84-78Z','#b87414');path(`M82-98C100-100 114-92 122-84C108-84 96-82 84-82Z`,c.m);eye(74,-94,8,{look,shut:shut??blink(t,5),c:'#fff',iris:'#1b0b3a'});done();done()}
// ===== THẰN LẰN BAY =====
function thanBay(x,y,s,o={}){const {t=T,dir=1,c='#8a2f7a',l='#ff8f6b',v=.8}=o,f=.35+.65*sin(t*v*TAU);at(x,y-14*f,-.06+.04*sin(t),s*dir,s);
  const canh=(u,m,vien)=>{const W1=[-10-40*(1-u),-150*f*u-20],TT=[-300*u-40,-150*f*u-110*f*u*cos(.4)+40*(1-abs(f))];khoi([[46,-10,1],[30,-60*f*u-14],[...W1,1],[-150*u,-190*f*u-6],[...TT,1],[-210*u,-70*f*u+4],[-150,-10*f],[-96,8,1]],m);g.beginPath();g.moveTo(40,-8);g.lineTo(...W1);g.quadraticCurveTo(-140*u,-200*f*u-16,...TT);pen(vien,11);curve(W1[0]-20,W1[1]+10,-90*u,-50*f*u,-110,0,alpha(vien,.4),4)};
  canh(.86,dark(l,.32),dark(c,.25));khoi([[-130,8],[-40,-20],[40,-22],[86,-34],[110,-26],[60,12],[-20,20]],c);canh(1,l,c);khoi([[78,-44],[110,-56],[150,-40],[270,-16,1],[150,-14],[100,-14]],'#ffd9a3');khoi([[104,-54],[60,-86],[24,-92,1],[80,-46]],c);dot(118,-38,6,'#2a1036');done()}
// ===== THIÊN THẠCH =====
function thienThach(x,y,r,o={}){const {rot=0,hot=0,seed=4,ang=-2.4,c='#5b4a86'}=o,N=16,pt=i=>{const a=i/N*TAU,k=r*(.86+.2*rand(seed*5+i)+(i%5===0?.05:0));return[cos(a)*k,sin(a)*k]},ps=Array.from({length:N},(_,i)=>pt(i));
  at(x,y,rot);const lx=cos(ang-rot),ly=sin(ang-rot);khoi(ps,c);trong(ps,()=>{
    khoi(ps.map(([a,b])=>[a*1.02-lx*r*.34,b*1.02-ly*r*.34]),dark(c,.34));khoi(ps.map(([a,b])=>[a*.86+lx*r*.2,b*.86+ly*r*.2]),c);
    g.save();fade(.9);khoi(ps.map(([a,b],i)=>[a*.52+lx*r*.36,b*.5+ly*r*.36]),lite(c,.13));g.restore();
    for(let i=0;i<13;i++){const a=rand(i*3+seed)*TAU,q=r*.84*sqrt(rand(i+seed*9)),k=r*(.05+.13*rand(i*7+seed)),X=cos(a)*q,Y=sin(a)*q;oval(X,Y,k,k*.86,dark(c,.42),a);oval(X-lx*k*.24,Y-ly*k*.24,k*.8,k*.66,dark(c,.16),a);g.save();fade(.7);const m=atan2(-ly,-lx);ring(X,Y,k*.98,lite(c,.42),k*.12,m-.9,m+.9);g.restore()}
    for(let i=0;i<9;i++){const a=rand(i+40)*TAU,q=r*rand(i+60)*.9;at(cos(a)*q,sin(a)*q,rand(i)*3);box(-r*.07,0,r*.14,r*.018,i%2?lite(c,.3):dark(c,.4),r*.01);done()}
    if(hot>0){const hx=cos(o.huong??2.1),hy=sin(o.huong??2.1);g.save();g.rotate(-rot);g.fillStyle=lgrad(-hx*r*.1,-hy*r*.1,hx*r,hy*r,alpha('#ff3d1f',0),alpha('#ff6a2a',.8*hot),alpha('#fff3b0',hot));g.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6);g.restore()}});
  g.save();cr(ps);g.clip();g.lineJoin='round';cr(ps);pen(alpha('#c9b8ff',.55),r*.05);g.restore();done()}

// ===== RÙA nhỏ, CÁ TẦM, THẰN LẰN BIỂN, THÁP MÂY LÙA =====
function rua(x,y,s,o={}){const {dir=1,thut=0,t=T,di=0}=o;at(x,y,0,s*dir,s);softShadow(0,2,80,10,.3);for(const d of[-1,1])oval(d*40+8*sin(di*TAU+d),-6,20*(1-thut*.7),11,'#3f8f5a');at(58-46*thut,-26,-.1);khoi([[-20,-8],[14,-22],[40,-14],[44,4],[20,14],[-20,14]],'#5fbf6f');eye(24,-8,7,{shut:thut>.6?1:blink(t,4)});done();khoi([[-84,-10],[-70,-56],[-10,-82],[50,-60],[72,-14],[0,-2]],'#c9603c');trong([[-84,-10],[-70,-56],[-10,-82],[50,-60],[72,-14],[0,-2]],()=>{for(const[a,b]of[[-44,-44],[0,-58],[40,-40],[-20,-22],[26,-18]])dot(a,b,17,'#f0a04a');box(-90,-14,180,14,'#8d3a36')});done()}
const CTAM={c:'#5f86b8',d:'#36558c',b:'#ffe9cf',v:'#a8d0ea'};
function caTam(x,y,s,o={}){const {t=T,dir=1,open=0,c=CTAM,rot=0,xq=0,look=[.4,.1],shut,v=1}=o,q=i=>sin(t*3.2*v-i*.8)*(6+i*7);at(x,y,rot,s*dir,s); // đầu bên phải, mũi dài kiểu cá mái chèo/tầm
  const L=[];for(let i=0;i<8;i++)L.push([210-i*92,q(i)*.5]);const tr=[[430,-6],[330,-30],[236,-66],[130,-92],[10,-92],[-130,-70],[-270,-44],[-400,-24]],be=[[-400,18],[-270,34],[-130,62],[10,84],[130,86],[236,70],[290,46],[330,16]];
  const w=p=>[p[0],p[1]+(p[0]<120?q((120-p[0])/92)*.7:0)],th=[...tr.map(w),...be.map(w)],E=w([-410,0]);
  khoi([[E[0]+20,E[1]-20],[E[0]-70,E[1]-70],[E[0]-190,E[1]-160,1],[E[0]-120,E[1]-20],[E[0]-150,E[1]+80,1],[E[0]-50,E[1]+44],[E[0]+20,E[1]+20]],c.d);khoi([w([-150,-70]),w([-200,-150]),[...w([-280,-160]),1],w([-250,-50])],c.d);
  khoi(th,c.c);trong(th,()=>{khoi([[440,10],[240,30],[0,30],[-420,10],[-420,120],[300,140]].map(w),c.b);khoi([[330,-40],[130,-104],[-420,-60],[-420,-34],[-100,-70],[120,-76]].map(w),c.v);for(let i=0;i<13;i++){const p=w([200-i*46,-62+i*2.6]),r=w([200-i*46,8]);at(p[0],p[1]);poly([[-20,8],[0,-20],[20,8],[0,18]],'#e8f4ff');done();at(r[0],r[1]);poly([[-15,0],[0,-10],[15,0],[0,10]],'#e8f4ff');done()}});
  khoi([w([120,60]),w([60,130]),[...w([-20,150]),1],w([40,64])],c.d);khoi([w([-120,56]),w([-160,110]),[...w([-220,116]),1],w([-180,46])],c.d);
  if(open>.03){khoi([[250,44],[300,30],[346,14],[330,40+60*open],[290,60+84*open],[250,66+50*open]],'#4a1533');khoi([[236,62],[262,60+60*open],[300,70+88*open],[336,46+60*open],[330,62+66*open],[292,92+92*open],[240,84+40*open]],c.b)}else curve(262,52,300,44,338,18,c.d,6);
  for(const i of[0,1,2])curve(330+i*20,12-i*3,330+i*20+6*sin(t*3+i),44,322+i*20+10*sin(t*2+i),60,c.d,5);
  g.beginPath();g.moveTo(176,-66);g.quadraticCurveTo(110,0,176,64);pen(c.d,9);if(xq>0){g.save();fade(xq);khoi([[176,-60],[110,-40],[90,6],[112,50],[176,60],[150,0]],'#ff5f6f');for(let i=0;i<6;i++)curve(168-i*11,-48+i*3,128-i*11,0,168-i*11,50-i*3,'#a8203f',5);g.restore()}
  eye(256,-22,17,{look,shut:shut??blink(t,6),iris:'#1b1440'});done()}
function thanLanBien(x,y,s,o={}){const {t=T,dir=1,open=0,look=[.3,-.5],c='#6a4fc0',l='#9a86ea',b='#ffe2c4'}=o;at(x,y,0,s*dir,s);const th=[[-160,200],[-150,60],[-110,-20],[-50,-70],[30,-86],[130,-66],[250,-34],[262,-14],[140,4],[60,14],[20,60],[20,200]];at(40,10,open*.4);khoi([[-40,-20],[60,-6],[200,0],[210,14],[80,36],[0,40]],b);done();khoi(th,c);trong(th,()=>{khoi([[20,20],[-20,90],[-20,220],[60,220],[60,10]],b);for(let i=0;i<7;i++)khoi([[-170,-10+i*34],[-90,-6+i*34],[-60,8+i*34],[-120,16+i*34]],l);khoi([[-60,-76],[40,-92],[250,-40],[120,-54],[20,-66]],l)});tia(5,i=>poly([[110+i*28,2-i*3],[118+i*28,20-i*3],[126+i*28,1-i*3]],'#fff'));dot(40,-44,19,dark(c,.3));eye(40,-44,15,{look,shut:blink(t,8)});dot(236,-34,5,'#2a1450');done()}

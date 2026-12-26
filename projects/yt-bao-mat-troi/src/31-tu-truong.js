// ===== CHƯƠNG 3 (tiếp): bão từ (cảnh 23–27)
KZ.enter({'truot':{type:'wipe',dir:'left',len:.5},'bao-dia-tu':{type:'zoom',x:960,y:560,len:.6},'hai-nam-cham':{type:'push',dir:'up',len:.55},'phan-dep':{type:'zoom',x:1690,y:420,len:.7},'tom-tat':{type:'push',dir:'up',len:.6}});
// nam châm thanh đứng, có mặt; rot = PI là lật ngược
function namCham(x,y,s,rot,o={}){const {mood=0,smile=.4,open=0,look=[0,0],shut,c1='#ff4a4a',c2='#3a8af0'}=o;at(x,y,rot,s);box(-92,-262,200,540,'#00000033',34);path('M-100 0V-236Q-100-270-66-270H66Q100-270 100-236V0Z',c1);path('M-100 0V236Q-100 270-66 270H66Q100 270 100 236V0Z',c2);path('M52-270H66Q100-270 100-236V0H52Z',dark(c1,.22));path('M52 0H100V236Q100 270 66 270H52Z',dark(c2,.22));box(-82,-244,20,200,'#ffffff44',10);box(-82,40,20,190,'#ffffff44',10);text(0,-196,'N',104,{w:900});text(0,196,'S',104,{w:900});at(0,0,-rot);dot(0,0,84,'#fff4dc');eyes(0,-14,24,{gap:2.7,mood,look,shut,bc:'#4a1a3a'});mouth(0,32,44,{smile,open,c:'#4a1a3a'});done();done()}
function cuuNho(x,y,s,o={}){at(x,y,0,s*(o.dir||1),s);softShadow(0,4,64,9,.3);for(const d of[-34,-12,16,36])line(d,-38,d,0,'#1b1440',9);for(let j=0;j<7;j++)dot(-46+(j%4)*31,-62-floor(j/4)*25+2*sin(T*2+j),27,o.c||'#cfe9e4');dot(62,-74-(o.ng||0)*14,22,'#1b1440');eye(66,-80-(o.ng||0)*14,8,{look:[-.2,-1]});done()}
KZ.film({
'truot'(s){const b=s.hit('Space is very big')-.25,q=inOut(clamp(b/1)),nho=s.hit('very small target');bg('#0f7a78','#0c3f6a','#141048');nebula(['#1fc0a0','#2a6fd0'],{seed:12,a:.4});stars({n:220,dx:s.t*14});
  const k=lerp(1,.2,q),EX=lerp(1080,1240,q),EY=lerp(590,560,q);camera(960,540,1.02);
  // các đám mây lửa đi trượt
  const bay=(t0,x0,y0,x1,y1,z,sd)=>{const u=(s.t-t0)/1.05;if(u<0||u>1||q>=.6)return;mayLua(lerp(x0,x1,u),lerp(y0,y1,u),z,atan2(y1-y0,x1-x0),{mat:1,mood:-1,smile:.8,open:.4,duoi:1.8,look:[1,0],seed:sd})};
  bay(.25,-400,330,2400,60,.72,3);bay(1.0,-400,860,2400,1180,.74,5);
  if(q<1){const R=230,sau=s.t-.3,gan=max(bump(s.t,.2,.5,1.9,2.2),0),he=smooth((s.t-2.1)/.5);g.save();fade(1-smooth((q-.75)/.25));const rx=EX+(gan>.3?7*sin(s.t*40):0),ry=EY+26*gan;const r=R*k;earth(rx,ry,r,{spin:.3,ang:-2.8});const Y=ry-r*(.72+.1*he);
    eyes(rx-8,ry-6*k,44*k,{gap:2.9,look:gan>.5?[0,0]:[sin(s.t*3),-.4],shut:gan>.5?.92:undefined,mood:he>.5?.2:1,bc:'#0b2a5a'});mouth(rx-8,ry+80*k,82*k,{smile:he>.5?.7:-.6,open:he>0&&he<1?.5:0,c:'#0b2a5a'});
    for(const d of[-1,1]){const hx=rx+d*lerp(84,150,he)*k,hy=lerp(Y+12*k,ry+120*k,he);limb(rx+d*r*.96,ry+r*.2,hx,hy,150*k,150*k,d,'#2fae58',40*k);dot(hx,hy,34*k,'#5fdc82')}
    if(he>0&&he<1)for(let i=0;i<4;i++)dot(rx+180*k+i*22,ry+70*k-he*90-i*16,12+4*i,alpha('#ffffff',.7*(1-he)));g.restore()}
  if(q>.3){const v=clamp((b-.6)/2.6),mt=smooth((q-.3)/.6);g.save();fade(mt);matTroi(90,560,150,{look:[1,0],mood:-.3});
    // Mặt Trời ném về mọi hướng, Trái Đất chỉ là chấm nhỏ
    for(let i=0;i<9;i++){const w=[-1.25,-.72,-.36,-.17,.2,.42,.8,1.2,-.95][i],u=frac(s.t*.36+rand(i+2)),R=lerp(170,2100,u);mayLua(90+cos(w)*R,560+sin(w)*R,lerp(.12,.5,u),w,{duoi:1.5,seed:i,a:1})}
    const p=nho>-.3?outBack(clamp((nho+.3)/.5)):0;datMat(1500,560,30,{look:[-1,0],mood:.3,smile:.3});if(p>0){for(const [r,c] of[[150,'#ffffff'],[108,'#ff5a6a'],[66,'#ffffff']])ring(1500,560,r*p,c,15);for(const w of[0,PI/2,PI,-PI/2])line(1500+cos(w)*170*p,560+sin(w)*170*p,1500+cos(w)*215*p,560+sin(w)*215*p,'#ffffff',13)}g.restore()}
  done()},
'bao-dia-tu'(s){const a=s.hit('slams into')-.05,b=s.hit('whole field shakes')-.15,c=s.hit('geomagnetic storm'),n=smooth((s.t)/max(.6,a)),ep=a>0?bump(a,0,.16,.35,.95):0,rg=a>0?.35*exp(-max(0,a-.5)*1.6)+(b>0?.5*(.6+.4*sin(b*3)):0):0,sk=a>0?shake(22*exp(-a*2.2)+(b>0?4:0)):[0,0];bg('#16206a','#1a0f4c','#0a0628');stars({n:170});nebula(['#2a4fd0','#7a2a8a'],{seed:8,a:.35});
  const gan=smooth((b-.1)/.7)*(1-smooth((c+.35)/.7));camera(lerp(lerp(900,1010,smooth(a/.8)),1170,gan)+sk[0],lerp(540,548,gan)+sk[1],lerp(lerp(1.0,1.08,s.p),1.95,gan));const EX=1180,EY=560,R=130;
  // tường lửa ập tới rồi tràn qua hai bên
  const X=a<0?lerp(-160,560,pow(clamp(s.t/max(.6,s.at('slams into'))),1.7)):lerp(560,640,ep)-40*smooth(a-1);glow(X-200,560,900,'#ff5a1c',.5);
  tuTruong(EX,EY,R,{nen:.25+.5*ep+.12*(a>0?1:0),rung:rg,c:'#5fe6ff',w:9});
  for(let j=0;j<4;j++){g.beginPath();g.moveTo(-400,-200);const d=[0,46,100,170][j];for(let i=0;i<=30;i++){const y=-200+i*50,m=exp(-(((y-560)/300)**2)),tr=a>0?smooth(a/1.2):0;g.lineTo(X-d-m*lerp(-70,60,clamp(a+.5))+tr*(1-m)*lerp(0,520,clamp(abs(y-560)/620))+22*sin(i*1.3+s.t*5+j)+(i%2?16:-16),y)}g.lineTo(-400,1300);g.closePath();fill(['#a01c3c','#e23a24','#ff7f1f','#ffc43a'][j])}
  if(a>0){for(let i=0;i<34;i++){const u=frac(s.t*.75+rand(i)),d=i%2?1:-1,w=u*1.7,rr=560+90*rand(i+4);const x=EX-rr*cos(w)*1.05+(u>.5?(u-.5)*900:0),y=EY+d*(rr*.72*sin(w)+30);g.save();fade((1-u)*min(1,a*2));dot(x,y,20*(1-u)+6,['#ffc43a','#ff7f1f','#e23a24'][i%3]);g.restore()}shock(X-40,560,a,{r:900,c:'#bff6ff',dur:.9,w:70});burst(X-40,560,a,{n:30,r:520,c:['#ffffff','#5fe6ff','#ffd23c'],size:18})}
  const ch=b>0;datMat(EX+(ch?10*sin(s.t*19):0),EY,R,{look:ch?[cos(s.t*9)*.9,sin(s.t*9)*.9]:[-1,0],mood:1,smile:ch?-1:-.6,open:a>-.4&&a<.5?.8:0});
  if(ch)for(let i=0;i<4;i++){const w=s.t*3+i*TAU/4;spark(EX+cos(w)*150,EY-150+sin(w)*34,18,'#ffe14d',s.t*2)}
  if(c>0)for(let k=0;k<3;k++)ring(EX,EY,lerp(170,1300,frac(s.t*.6+k/3)),alpha('#35e0a0',.55*(1-frac(s.t*.6+k/3))),16);
  done();vignette(.3)},
'hai-nam-cham'(s){const m=s.hit('magnet inside'),v0=s.hit('If it points')-.2;
  if(v0<0){// soi vào trong đám mây: một nam châm đang xoay lưỡng lự
    const k=outBack(clamp((m+.5)/.55)),z=inCubic(clamp((v0+.45)/.45));bg('#2a1a6a','#5a1a5a','#160a3a');stars({n:150,dx:s.t*60});camera(lerp(lerp(1080,860,smooth(s.t/2)),760,z),540,lerp(lerp(1.0,1.22,smooth(s.t/2.4)),2.6,z));const X=lerp(560,760,smooth(s.t/3));datMat(1660,560,120,{look:[-1,-.1],mood:1,smile:-.4,tay(q){for(const d of[-1,1])limb(1660+d*92*q,570,1660+d*(66)*q,600+4*sin(s.t*30),44*q,44*q,d,'#2fae58',16*q)}});mayLua(X,540,2.0,0,{duoi:1.3,mat:k<.05,mood:-1,smile:.7,seed:2,look:[1,-.05]});
    if(k>.05){const r=250*k;dot(X+40,540,r+22,'#fff0a8');dot(X+40,540,r,'#4a0f3a');clip(()=>g.arc(X+40,540,r,0,TAU),()=>{for(let i=0;i<5;i++)ring(X+40,540,60+i*52+10*sin(s.t*3+i),'#ff8a4a33',9);const w=.95*sin(m*3.1)+.25*sin(m*7);namCham(X+40,540,.78*k,w,{mood:.4,smile:.1,look:[.8*sin(s.t*3),.2],c1:'#ff5a3a',c2:'#7a2ad0'})});if(m>0)for(let i=0;i<2;i++){const a=.95*sin(m*3.1)+i*PI-PI/2;g.save();fade(.8);ring(X+40,540,r-18,'#ffffff',11,a+.2,a+.75);g.restore()}}done();return}
  const q=s.hit('points the opposite')-.05,c=s.hit('the two connect')-.12,d=s.hit('energy pours')-.1,rot=PI*inOut(clamp(q/.8)),noi=outBack(clamp(c/.28)),sk=c>0&&c<.45?shake(18*(1-c/.45)):[0,0];
  bg('#1b4fae','#122a7a');box(-100,-100,1060,1300,vgrad(0,1080,'#ff9a3a','#d8301c','#7a1238'));for(let i=0;i<9;i++)dot(940+30*sin(i*2+s.t*2),i*140,70+14*sin(i+s.t*3),['#e2481f','#c42a2a','#ff8a2a'][i%3]);for(let i=0;i<9;i++)dot(960-90+20*sin(i*3+s.t*1.6),70+i*130,58,'#c42a2a');
  camera(960+sk[0],540+sk[1],lerp(1.03,1.1,s.p));
  for(let i=0;i<24;i++){const u=frac(s.t*.12+rand(i));dot(-60+u*900,rand(i+7)*1080,10+16*rand(i+3),alpha('#ffd23c',.5))}stars({n:40,a:.35});
  // cùng chiều: đẩy nhau; ngược chiều: hút
  const day=q<0?abs(sin(s.t*2.4))**6:0,gx=lerp(lerp(300,360+day*-30,1),104,clamp(noi*(c>0?1:0)));const x1=960-(c>0?gx:330-26*day*0+22*sin(s.t*2.4)*(q<0?1:0)),x2=960+(c>0?gx:330+(q<0?34*day:0));
  if(q<.1)for(let i=0;i<4;i++){const u=frac(s.t*1.2+i/4);for(const e of[-1,1]){g.save();fade((1-u)*.9);g.beginPath();g.arc(960+e*(20+u*90),540+(i-1.5)*120,40,e>0?-.9:PI-.9,e>0?.9:PI+.9);pen('#ffffff',12);g.restore()}}
  const nhan=m>-.2&&q<0?1+.07*sin(m*14)*exp(-max(0,m)*2):1;
  if(d>0){glow(960,540,900,'#ffe14d',.5*smooth(d/.4));for(const e of[-1,1]){const p=u=>quad([960,540+e*250],[1180,540+e*420],[1650,540+e*150],u);veDay(p,'#ffb52e',64*smooth(d/.5));veDay(p,'#fff3a0',30*smooth(d/.5));for(let i=0;i<9;i++){const u=frac(s.t*.9+i/9),z=p(u);dot(z[0],z[1]+8*sin(i*4+s.t*9),17,'#ffffff')}}}
  if(c>0){burst(960,540,c,{n:30,r:560,c:['#ffffff','#ffe14d','#5fe6ff'],size:20});shock(960,540,c,{r:800,c:'#ffffff',dur:.6,w:60})}
  namCham(x1,540,1.12*nhan,rot,{mood:-1,smile:c>0?.9:.3,open:d>0?.6:0,look:[1,0],c1:'#ff5a3a',c2:'#7a2ad0'});namCham(x2,540,1.12,0,{mood:c>0?.9:q<0?-.5:.6,smile:c>0?-.5:q<0?.1:-.2,look:[-1,0]});
  if(d>-.5){const u=outBack(clamp((d+.5)/.5));datMat(1700,540,150*u,{look:[-1,0],mood:1,smile:-.4,open:.3+.2*sin(s.t*9)});if(d>.4)for(const e of[-1,1])glow(1680,540+e*140,130+20*sin(s.t*12),'#35e0a0',.9)}
  done()},
'phan-dep'(s){const o=s.hit('It is the pretty')-.3;
  if(o>0){// nhìn từ quỹ đạo: vương miện cực quang quanh cực, vệ tinh chụp ảnh lưu niệm
    const k=outCubic(clamp(o/1.6)),cl=s.hit('pretty part')-.15;bg('#060a2c','#141a56','#0a0a30');stars({n:230});camera(960,lerp(700,540,k),lerp(1.5,1.0,k));const X=900,Y=1500,R=1010;glow(X,Y-300,1200,'#35f0a0',.3);earth(X,Y,R,{spin:.36+s.t*.004,ang:-1.2,sea:'#143a7a',land:'#1f6a5a'});for(let i=0;i<70;i++){const w=-PI/2+(rand(i)-.5)*1.7,d=R*(.72+.26*rand(i+9));glow(X+cos(w)*d,Y+sin(w)*d,20,'#ffd98a',.9)}
    for(let j=0;j<3;j++)for(let i=0;i<120;i++){const w=PI+i/119*PI,ex=X+(620+j*26)*cos(w)*1,ey=Y-R*.8+150*sin(w)*(j%2?1:.92)+j*8,h=(120+70*sin(i*.35+s.t*2.2+j)+40*sin(i*.9-s.t*3))*(j?.8:1),a1=.5+.35*sin(i*.22+j*2+s.t*.8);g.fillStyle=vgrad(ey-h,ey+20,alpha('#d8327a',0),alpha('#c43a9a',a1*.5),alpha('#35f0a0',a1),alpha('#c8ffd0',a1*.9));g.fillRect(ex-6,ey-h,12.5,h+20)}
    for(let j=0;j<2;j++)for(let i=0;i<110;i++){const w=i/109*PI,ex=X+640*cos(w),ey=Y-R*.8+170*sin(w),h=(90+50*sin(i*.4+s.t*2.4+j))*(j?.7:1),a1=.55+.35*sin(i*.25+s.t);g.fillStyle=vgrad(ey-h,ey+16,alpha('#5a3af0',0),alpha('#35f0a0',a1*.8),alpha('#d8ffd8',a1));g.fillRect(ex-7,ey-h,13.5,h+16)}
    const vx=lerp(1900,1480,k),vy=300+12*sin(s.t*2);veTinh(vx,vy,.62,-.12,{look:[-.8,.8]});at(vx-100,vy+92,-.5);box(-52,-34,104,72,'#33203f',12);dot(-6,2,26,'#8d9cb8');dot(-6,2,15,'#1b2a5c');box(-44,-50,34,18,'#ff7361',5);done();limb(vx-46,vy+40,vx-66,vy+80,40,40,1,'#c9d6ee',15);if(cl>0){g.save();fade(clamp(1-cl*2.6));spark(vx-122,vy+70,240,'#ffffff');g.restore();if(cl<.12)dim(.35,'#ffffff')}done();if(o<.25)dim(.9*(1-o/.25),'#35e0a0');vignette(.25);return}
  const b=s.hit('makes it glow')-.35,q=inOut(clamp(b/1.15)),r=s.hit('That is the aurora');
  if(q<.5){const L=s.t*.9;bg('#050a30','#0c2a5a','#1a6a8a');{const m=smooth((s.t-1.5)/1.1);camera(960,lerp(lerp(560,540,m),700,q*2),lerp(lerp(2.1,1.02,m),1.7,inCubic(q*2)))}stars({n:150});g.save();for(let i=0;i<9;i++){const x=120+i*210,f=u=>[x+60*sin(u*3+i),lerp(-100,1120,u)];veDay(f,'#5fe6ff44',7)}g.restore();
    // hạt lao xuống đập vào các phân tử khí
    path('M-200 1200V930Q960 820 2120 930V1200Z','#2a8fb0');for(let i=0;i<26;i++){const x=60+rand(i+2)*1800,y=560+rand(i+21)*420,chu=1.3+rand(i),ph=frac(s.t/chu+rand(i+5)),ch=ph<.75?1-ph/.75:0,co=s.t>.35+rand(i)*1.2,cc=y<680?'#ff4a6a':'#35f0a0',z=co?ch:0;glow(x,y,150*z,cc,.9);for(const d of[-1,1]){dot(x+d*17,y+5*sin(s.t*3+i),25,mix('#3a6a9a',cc,z));dot(x+d*17-7,y-8+5*sin(s.t*3+i),7,alpha('#ffffff',.3+.6*z))}if(ph>.8||!co){const u=co?(ph-.8)/.2:clamp(s.t/(.35+rand(i)*1.2));line(x+40*(1-u),lerp(y-520,y-90,u),x,lerp(y-420,y,u),'#fff3a0',9);dot(x,lerp(y-420,y,u),13,'#ffffff')}}
    // một phân tử khí có mặt: bị hạt đập trúng thì sáng bừng
    {const h=s.t-1.05,z=h>0?.55+.45*exp(-h*.8)*1:0,X=960+(h>0&&h<.5?10*sin(h*60):0),Y=590+8*sin(s.t*2.4),cc=mix('#4a7aaa','#35f0a0',h>0?clamp(h*8):0);if(h>-.7&&h<0)line(960,lerp(Y-95,Y-560,-h/.7)-110,960,lerp(Y-95,Y-560,-h/.7),'#fff3a0',14),dot(960,lerp(Y-95,Y-560,-h/.7),20,'#ffffff');glow(X,Y,360,'#35f0a0',z*.9);for(const d of[-1,1]){dot(X+d*58,Y,84,dark(cc,.22));dot(X+d*58-6,Y-8,72,cc);eye(X+d*58,Y-12,22,{look:h<0?[0,-1]:[-d*.6,0],shut:h>0&&h<.18?.9:undefined});mouth(X+d*58,Y+32,34,{smile:h>0?1:-.2,open:h>0?.5*exp(-h*.7):0})}burst(X,Y-70,h,{n:18,r:240,c:['#ffffff','#fff3a0','#35f0a0'],size:14})}
    done();if(q>0)dim(smooth((q-.3)/.2)*.9,'#35e0a0')}
  else{const k=(q-.5)*2;bg('#04102e','#0a2f55','#12606a');stars({n:220});camera(960,540,lerp(1.18,1.0,outCubic(k)*(.8+.2*s.p)));remCQ({y:30,h:260,cs:['#ff7a8a','#d8327a','#5a1f9c'],a:.5,n:1,seed:7,sp:1.5});remCQ({y:150,h:520,cs:['#c8ffd0','#35f0a0','#2a7ad0'],a:.95,n:3,seed:2,sp:1.6});
    peaks(700,'#1a3f6e',{n:6,h:300,seed:5,snow:'#b8ffe0',sh:'#123060'});peaks(740,'#123058',{n:9,h:170,seed:9,snow:'#8defc8',sh:'#0c2348'});
    box(-300,730,2600,200,'#0f5a6a');clip(()=>g.rect(-300,730,2600,190),()=>{for(let i=0;i<30;i++){const y=745+rand(i)*170,w=120+260*rand(i+3);g.save();fade(.25+.3*abs(sin(s.t*1.6+i)));box(rand(i+9)*2100-100+12*sin(s.t*2+i),y,w,8,i%5?'#7affc0':'#ff9ab0',4);g.restore()}});
    hills(915,'#0a2440',{amp:22,seed:3});hills(985,'#071a30',{amp:16,seed:6});
    folk(0,800,1010,1.35,{look:[.3,-1],smile:.9,open:r>0&&r<1.2?.5:.1,rh:[96,-206+6*sin(s.t*3)],c:{top:'#ff8a4a'}});folk(3,985,1016,1.2,{dir:-1,look:[-.3,-1],smile:.9,lh:[-60,-60]});cuuNho(1330,1015,1.2,{ng:1});cuuNho(1540,1000,1,{dir:-1,ng:.6+.4*sin(s.t)});cuuNho(420,1012,1.1,{ng:.8});done();if(k<1)dim((1-k)*.7,'#35e0a0')}
  vignette(.25)},
'tom-tat'(s){const h=[s.hit('a flash')-.1,s.hit('a cloud')-.1,s.hit('a shaking')-.1],k=[s.hit('The flash is fast')-.1,s.hit('The cloud is heavy')-.1,s.hit('And the shaking')-.1],w=s.hit('into the wires')-.45;bg('#2a1258','#6a2a7a','#e0705a');stars({n:120,a:.8});camera(960,540,lerp(1.0,1.05,s.p));hills(880,'#5a2060',{amp:40,seed:5});hills(960,'#35123f',{amp:26,seed:8});
  const COT=[[180,1010,.7],[960,1030,.76],[1740,1010,.7]];
  // dây điện
  const dd=[];for(const [hh,l] of[[520,190],[650,150]])for(const d of[-1,1])for(let i=0;i<2;i++){const A=COT[i],B=COT[i+1];dd.push(dayVong([A[0]+d*l*A[2],A[1]-(hh-40)*A[2]],[B[0]+d*l*B[2],B[1]-(hh-40)*B[2]],70))}
  const vao=w>0?smooth(w/.4):0;for(const [i,f] of dd.entries())veDay(f,mix('#1b0b2e','#35e0a0',vao),lerp(6,9,vao),{rung:16*vao});for(const [x,y,z] of COT)cotThep(x,y,z,{c:mix('#2a1040','#1f6a5a',vao*.6),c2:'#1b0a2e'});
  if(vao>0)for(const [i,f] of dd.entries())xung(f,frac(s.t*.8+i*.17),18,'#8dffd0');
  // ba sợi chỉ
  const Y=[100,205,310];for(let i=0;i<3;i++){const p=outCubic(clamp((h[i]+.35)/.4)),L=k[i]>0?k[i]:-1,b=h[i]>0?exp(-h[i]*3.5)*sin(h[i]*42)*34:0;if(p<=0)continue;
    const vo=i===1?70*outBack(clamp(k[1]/.7))*(k[1]>0?1:0):0,rg=i===2?(k[2]>0?26:0):0;const f=u=>[lerp(-60,1980,u),Y[i]+sin(u*PI)*(b*sin(u*9)+vo)+rg*sin(u*60-s.t*26)*sin(u*PI)];
    veDay(f,dark(BA[i],.35),i===1&&k[1]>0?30:22,{b:p,n:120});veDay(f,BA[i],i===1&&k[1]>0?20:13,{b:p,n:120});
    if(i===0&&L>0){const u=(L*1.6);for(let j=0;j<2;j++){const v=u-j*.6;if(v>0&&v<1.1){const X=lerp(-60,1980,v);glow(X,Y[0],240,'#ffffff',1);box(X-420,Y[0]-13,420,26,'#ffffffcc',13);dot(X,Y[0],34,'#ffffff')}}}
    if(i===1&&L>0){const X=560,yy=f(.304)[1]+36;line(X,yy-40,X,yy+20,'#7a2a1c',10);mayLua(X-10,yy+100,.46,PI/2*0,{duoi:0,mat:1,mood:-.3,lid:.4,smile:-.4,seed:4})}}
  if(w>-.7){const v=clamp((w+.7)/.7);for(let j=0;j<3;j++){const X=[180,960,1740][j]+(j-1)*-20;const f=u=>[X+22*sin(u*22-s.t*24),lerp(Y[2]+20,COT[j][1]-800*COT[j][2],u)];if(COT[j][1]-800*COT[j][2]>Y[2]+20||1)veDay(f,'#35e0a0',14,{b:v})}}
  // đom đóm gảy từng sợi
  const st=h[2]>0?2:h[1]>0?1:0,tx=lerp(420,1560,smooth(s.t/s.d)),g0=max(...h.map(x=>x>-.25&&x<.25?1-abs(x)/.25:0)),yy=k[2]>0?640:lerp(lerp(Y[0],Y[1],smooth((h[1]+.4)/.4)),Y[2],smooth((h[2]+.4)/.4))+130;dom(k[0]>0?lerp(1240,1500,smooth(k[0]/.8)):1240,k[0]>0?lerp(yy,600,smooth(k[0]/.8)):yy,.95,{dir:-1,look:[.4,-.8],smile:.9,mood:w>0?.8:.2,open:w>0?.5:0,rh:[70,k[0]>0?-20:-60-60*g0],glow:.9});
  done()}
});

// ===== CHƯƠNG 1: khai mạc, trọng tài, cái cốc, cái thang =====
KZ.enter({'san-dau':{type:'zoom',x:610,y:640,len:.8},'loi-hua':{type:'wipe',dir:'left',len:.6},'mot-coc':{type:'iris',x:960,y:760,len:.6},'bac-thang':{type:'push',dir:'up',len:.6}});
const khi=(t,a,b=.5)=>smooth((t-a)/b);                                        // 0→1 bắt đầu ở a
// núi vô địch của cảnh mở màn: hung hăng, đứng sau cái cốc
function nuiMo(x,y,s,o={}){nui(x,y,s,{w:560,h:760,r:78,e:1.9,c:'#8c2f5c',sh:'#561a4a',li:'#e0607a',seed:33,eyeR:44,eyeY:.45,mood:-1,smile:-.3,lua:1,...o})}
function daVaoCoc(t,a,b,o={}){const {n=9,sp=.95,cao=-140,r=26,tan=60}=o;for(let i=0;i<n;i++){const q=frac(t*sp/1.3+i/n),k=floor(t*sp/1.3+i/n),p=quad(a,[(a[0]+b[0])/2,cao+140*rand(i+k*3)],[b[0]+(rand(i*3+k)-.5)*2*tan,b[1]],q);for(let j=3;j>0;j--){const z=max(0,q-j*.022),w=quad(a,[(a[0]+b[0])/2,cao+140*rand(i+k*3)],[b[0]+(rand(i*3+k)-.5)*2*tan,b[1]],z);g.save();fade(.3-.07*j);dot(w[0],w[1],r*(1-.15*j),'#ff8a2e');g.restore()}cuc(p[0],p[1],r*(.7+.6*rand(i+k)),i+k*9,q*9,{nong:.95-q*.6})}}
function lang(y,o={}){const {x0=0,n=7,s=.5,den=1,seed=1,b=150}=o;for(let i=0;i<n;i++)nha(x0+i*b+(rand(seed+i)-.5)*40,y+10*rand(i+seed*3),s*(.8+.4*rand(seed+i*7)),{den:den&&rand(i+seed)>.3,c:['#c9718a','#b06a9a','#d98a6a'][i%3],mai:['#6a2458','#7a2a4a','#5a2a6a'][i%3]})}
function nhayVao(u,x0,x1,o={}){const {n=3,cao=150}=o,k=clamp(u),e=outCubic(k),h=abs(sin(e*PI*n))*cao*(1-e*.55),l=1-abs(sin(e*PI*n));return{x:lerp(x0,x1,e),dy:-h*(k<1),ep:k>0&&k<1?pow(l,6)*.9:u>=1&&u<1.25?.5*sin((u-1)*4*PI)*(1.25-u)*4:0}}
KZ.film({
'tran-coc'(s){const f=s.hit('already full'),st=s.hit('has not stopped'),k=s.on('Someone',1.4,-.9,inOut),z=s.on('has not stopped',.9,.2,inOut),lv=lerp(.5,1.02,smooth(s.t/(s.at('already full')+.2))),sk=st>-.1?16*exp(-max(0,st)*.8)+5:2.5,[ax,ay]=shake(sk);
  bg('#2a1150','#7a1f66','#e8473f','#ffab4d');glow(1300,520,1000,'#ff8a3a',.5);peaks(860,'#5a1d5e',{n:6,h:300,seed:8,snow:'',dx:120});
  camera(lerp(lerp(640,930,k),820,z)+ax,lerp(lerp(560,545,k),520,z)+ay,lerp(lerp(1.5,1.02,k),1.14,z));
  cot(1360,250,470,{w:150+40*z,k:1,du:1,nghieng:.12,sp:.16,c:['#2a0f3e','#5a2560','#a0456f'],set:z>0});
  nuiMo(1360,1000,1.02,{dn:.95,rung:.5+z,open:st>-.1?.9:.45,look:[-.8,.2],ep:.35*z*abs(sin(s.t*7))});
  hills(945,'#451650',{amp:24,seed:3});for(let i=0;i<13;i++)cayThong(-60+i*66+(i>5?760:0),985+14*rand(i),.55+.25*rand(i+3),'#5a2468');
  hills(1002,'#2f0f42',{amp:10,seed:6});
  daVaoCoc(s.t,[1330,240],[560,1000-262*2.1*lv],{n:z>.3?16:11,r:30,cao:-90,tan:170});coc(560,1000,2.1,{day:lv,nong:.9,tran:f>0?clamp(f/.7):0,lac:.25+z,seed:5});
  lang(1012,{x0:-40,n:3,s:.55,seed:3,b:120});lang(1012,{x0:880,n:4,s:.55,seed:9,b:130});
  const l=s.on('one cubic',.45,.1);if(l>0){tag(560,770,'1 km³',{p:l,size:104,b:NGOC2,r:-.04,pad:34})}
  done();leafy(-30,1130,1.1,.5,{a:'#1a0a30',b:'#3a1250'});leafy(1960,1140,1.2,-.5,{a:'#1a0a30',b:'#3a1250'});motes(26,{c:['#ffb04a','#ff6a2a'],dy:-.05,a:.8,r:7});vignette(.32)},
'san-dau'(s){const a=s.at('The players'),b=s.at('Whoever'),w=s.at('most rock'),k=inOut(s.t/2.4),z=khi(s.t,b,1);camera(960,lerp(lerp(330,560,k),610,z),lerp(lerp(1.5,1,k),1.12,z));sanVanDong({reo:.95,dx:lerp(-140,0,k)});
  denPha(-40,-60,lerp(500,300,sin(s.t)),900,190,.3);denPha(1960,-60,lerp(1420,1620,sin(s.t*.9)),900,190,.3);
  const L=[['tambora',960,820,.62,2300,.3],['helens',430,880,.68,-380,0],['krakatau',1480,890,.74,2320,.55],['stromboli',760,960,.72,-300,.8]];
  L.forEach(([n,x,y,sc,x0,d],i)=>{const u=(s.t-a+.35-d*.7)/1.15;if(u<=0)return;const q=nhayVao(u,x0,x,{cao:170}),nem=s.t-b-.55-i*.16,m=nem>0?abs(sin(nem*4.2)):0;tt(n,q.x,y+q.dy,sc,{ep:q.ep+m*.5,open:nem>0?.8:.35,look:nem>0?[0,-.8]:[(960-x)/700,.1],lua:1,bong:q.dy===0});if(u>1&&u<1.7)for(const d of[-1,1])puff(x+d*TT[n].w*sc*.9,y+6,(u-1)*1.3,{c:'#f0a070',r:60,rise:10,n:6});if(nem>0)daBay(q.x,dinh(y,sc,TT[n].h),nem,{n:7,v:700*sc+240,xoe:.3,r:17,seed:i*7,chu:1.25})});
  const rf=s.t<a+.2?1:1-khi(s.t,a+.2,.5);trongTai(960,lerp(1050,1010,rf),lerp(.72,1.05,rf),{rung:.2,rh:[118,-250+34*sin(s.t*9)],smile:.8,open:.5,look:[0,.1],nhay:rf*40*abs(sin(s.t*5))});
  if(s.t>b){const e=outBack((s.t-b)/.5);for(let i=0;i<4;i++)coc([600,1130,1690,240][i],[1046,1040,1010,1010][i],[.62,.66,.6,.6][i]*outBack((s.t-b-i*.1)/.45),{day:.15+.6*khi(s.t,b+.9,2),seed:i+3})}
  done();if(s.t<1.3){g.save();fade(1-s.t/1.3);for(let i=0;i<50;i++)box(rand(i)*W,frac(rand(i+3)+s.t*.5)*H,14,22,[NGOC,VANG,DO][i%3]);g.restore()}else for(let i=0;i<34;i++){at(rand(i)*W+30*sin(s.t*2+i),frac(rand(i+3)+s.t*.14)*(H+60)-30,s.t*3+i);box(-7,-10,14,20,[NGOC,VANG,DO][i%3]);done()}vignette(.25)},
'trong-tai'(s){const w=s.at('whistle'),c=s.at('a cup'),n=s.at('thin needle'),e=s.hit('no clear'),z=s.on('thin needle',.8,.3,inOut)*(1-khi(e,.5,.7)),v=outBack(s.t/.7),th=s.t>w-.15&&s.t<c-.2?1:0;
  camera(960,lerp(540,800,z),lerp(1,1.95,z),.015*sin(s.t*.8));g.save();g.translate(960,420);g.scale(1.7,1.7);g.translate(-960,-560);sanVanDong({reo:.25+.7*th,co:0,look:[0,.7],toi:.12});g.restore();glow(960,640,700,'#ffb060',.35);
  const q=max(0,1-abs(s.t-n-1.1)/1.2);trongTai(960+(s.t>s.at('nervous')-.1&&s.t<s.at('nervous')+.9?shake(16)[0]:0),lerp(1700,1062,v),2.75,{thoi:th,t:s.t+0,ep:s.t>s.at('small')&&s.t<s.at('small')+.45?1.5*sin((s.t-s.at('small'))/.45*PI):s.t>s.at('round')&&s.t<s.at('round')+.5?-1.1*sin((s.t-s.at('round'))/.5*PI):s.t>.35&&s.t<.9?.5*sin((s.t-.35)*11)*(1-(s.t-.35)/.55):th*.15*sin(s.t*30),coi:1,rung:lerp(.35,.95,z),look:z>.3&&e<.3?[.1,.95]:s.t<w?[.5*sin(s.t*2.2),.1]:[0,0],mood:z>.3?1:.2,smile:z>.3&&e<.4?-.25:.7,open:s.t<s.at('nervous')-.2?.35:0,moHoi:max(z,bump(s.t,s.at('nervous')-.2,s.at('nervous'),w-.4,w-.2)),lh:th?[-20,-214]:s.t<s.at('small')+.2?[-132,-236+30*sin(s.t*9)]:s.t<w-.3&&s.t>s.at('nervous')-.1?[-44,-206]:e>.2?[lerp(-128,-48,khi(e,.2,.4)),-92]:undefined,rh:s.t>c-.2&&z<.5?[128,lerp(-92,-210,khi(s.t,c-.2,.4))]:e>.2?[lerp(128,46,khi(e,.2,.4)),-104]:undefined,cam:s.t>c-.2&&z<.4?()=>coc(26,44,.5*outBack((s.t-c+.2)/.4)*(1-z),{day:0,bong:0}):undefined});
  done();if(th)for(let i=0;i<8;i++){const a=i/8*TAU;line(1190+cos(a)*30,470+sin(a)*30,1190+cos(a)*(50+30*frac(s.t*3)),470+sin(a)*(50+30*frac(s.t*3)),'#fff6c8',8)}
  vignette(.3)},
'loi-hua'(s){const a=s.at('Then somebody'),q=s.at('one question'),r=s.at('throw away'),big=smooth(s.t/2.2),z=khi(s.t,a,.9),z2=khi(s.t,r-.5,.6),X=lerp(300,1478,outCubic(clamp((s.t-a)/1.5))),Yk=398+0-70*pow((X-960)/960,2);
  camera(lerp(lerp(960,1380,z),960,z2),lerp(lerp(560,400,z),540,z2),lerp(lerp(1.04,1.75,z),1,z2));
  sanVanDong({reo:.1,co:0,look:s.t>a?[0,-.3]:[0,.5]});
  // bóng kẻ to nhất trùm khán đài
  g.save();fade(.93*(1-z));tt('tambora',960,lerp(1180,840,big),1.35,{c:'#2c1248',sh:'#1c0a34',li:'#ff8a4a',lua:1,mood:-1,smile:.5,look:[0,.8],bong:0,eyeR:34});g.restore();
  dim(lerp(.25,.5,z)*(1-z2*.6),'#160733');
  if(s.t<a+.4){cup(960,960,1.15);denPha(960,-80,960,960,230,.35*(1-z))}
  if(z>0){denPha(1100,-160,X,Yk+14,62,.6*(1-z2*.5),'#fff6d8');if(s.t>a+1.1)khan(1478,Yk+8,1.05,1,{look:[-.2,.4]});
    // tay giơ
    const h=s.on('one question',.4,.2);if(h>0){limb(1508,Yk-32,1536,lerp(Yk-34,Yk-116,h),44,44,-1,'#6d57c4',11);dot(1536,lerp(Yk-34,Yk-116,h),10,'#d9cfff');if(h>.6&&z2<.5){g.save();g.translate(1600,Yk-150);const e=outBack((h-.6)/.4);g.scale(e,e);dot(0,0,44,'#ffffff');poly([[-34,20],[-62,52],[-10,40]],'#ffffff');text(0,2,'?',62,{c:'#6d2a8a',w:900});g.restore()}}}
  done();
  if(z2>0){const u=s.t-r+.1,e=outCubic((s.t-r+.6)/.55),fl=max(0,u);dim(.35*z2);if(fl<=0)sachLuat(960,lerp(1400,600,e),2,{rot:.05*sin(s.t*8)});else{for(let i=0;i<12;i++){const v=fl*(1+rand(i));at(960+(rand(i*3)-.5)*1500*v,560-900*v+900*v*v+60*sin(v*6+i),v*5*(rand(i)-.5)*2,1);box(-60,-78,120,156,KEM,6);for(let j=0;j<4;j++)box(-42,-52+j*28,84*(.6+.4*rand(i+j)),8,'#c9ab8a',4);done()}for(let i=0;i<16;i++){const v=fl-.25-.7*rand(i+7);if(v<=0)continue;at(620+rand(i*5)*1240+70*sin(v*3.2+i),-120+430*v,.6*sin(v*3.2+i+1),.8);box(-60,-78,120,156,KEM,6);for(let j=0;j<4;j++)box(-42,-52+j*28,84*(.6+.4*rand(i+j)),8,'#c9ab8a',4);done()}sachLuat(960+820*fl,600-900*fl+900*fl*fl,2-fl*.5,{rot:fl*7})}
    trongTai(lerp(-200,430,outCubic((s.t-r+.7)/.6)),1100,1.7,{look:[.8,-.6],smile:.1,open:u>0?.8:0,mood:1,rh:u>0?[150,-250]:[128,-160],rung:.5})}vignette(.35)},
'mot-coc'(s){const a=s.at('wide'),b=s.at('deep'),c=s.at('tall'),d=s.at('Share it out'),e=s.at('bathtub');
  if(s.t<d+.1){const k=outCubic(s.t/1),z=khi(s.t,a-.2,1.4);camera(960,lerp(470,540,z),lerp(1.28,1,z));bg('#1f8fd0','#7fd8ee','#ffe9b0');glow(1500,220,420,'#fff6c8',.9);dot(1500,220,84,'#fffbe0');clouds(6,{y0:80,y1:300,s:.9,sp:.012});peaks(640,'#5aa7c0',{n:7,h:210,seed:4,snow:'#ffffff'});
    city(720,{c:'#2f6f9f',win:'#d8f6ff',n:20,h:170,seed:4,lit:.35,dx:20});box(-100,712,W+200,500,'#3fb27c');for(let i=0;i<7;i++)box(-100,720+i*i*11,W+200,8+i*3,'#349a72');
    softShadow(1010,985,760,60,.35);coc(960,980,2.75*lerp(.9,1,k),{day:.96*khi(s.t,c+.3,max(.8,d-c-.5)),nong:.3,seed:4,bong:0});
    // cây và nhà tí hon dưới chân cốc
    for(let i=0;i<22;i++){const x=40+i*92+30*rand(i),y=1000+50*rand(i+4);if(i%4===1)nha(x,y,.42,{c:'#ffe0a8',mai:'#e2574a'});else tree(x,y,.24+.08*rand(i),{c:i%3?'#1f9a6a':'#2fbf71',seed:i})}
    const L=(p,x,y,u,v)=>{if(p<=0)return;const q=outCubic(p),mx=lerp(x,u,q),my=lerp(y,v,q);line(x,y,mx,my,'#1b0b3a',16);line(x,y,mx,my,VANG,8);dot(x,y,13,VANG);dot(mx,my,13,VANG)};
    const p1=khi(s.t,a-.15,.5),p2=khi(s.t,b-.15,.5),p3=khi(s.t,c-.15,.5);L(p3,560,980,508,272);L(p1,652,226,1268,226);L(p2,1250,980,1420,860);
    tag(960,160,'1 km',{p:p1,size:64,b:'#7a2a8a',r:0});tag(1500,900,'1 km',{p:p2,size:64,b:'#7a2a8a',r:0});tag(390,620,'1 km',{p:p3,size:64,b:'#7a2a8a',r:0});done()}
  else{const u=s.t-d,k=outCubic(u/.8),z=khi(s.t,e,1.4);camera(lerp(960,820,z),lerp(540,640,z),lerp(1,1.16,z));bg('#ffcf7a','#ff9a6a','#e8567a');rays(960,120,{c:'#fff4c8',a:.25});
    for(let i=0;i<5;i++){const y=430+i*i*26+i*30;box(-200,y,2400,130+i*22,i%2?'#d9506f':'#e8687a')}
    const bon=(x,y,sc,j,full)=>{at(x,y,0,sc);softShadow(0,4,150,16,.35);const ni=(j*7+floor(2))%5;folk(ni,-10,-44,1.15,{look:[.2,.9],smile:.2,mood:.8,bong:0,lh:[-60,-70],rh:[70,-74]});if(full>0){for(let i=0;i<9;i++)cuc(-104+i*26,-118-16*sin((i+.5)/9*PI)*full+ (i%2?6:0),24*full,i+j*9,i,{nong:.15})}path('M-160-118H160C156-30 130 0 90 0H-90C-130 0-156-30-160-118Z','#ffffff');path('M40-118H160C156-30 130 0 90 0H20C70-20 60-80 40-118Z','#d5e2f5');box(-172,-130,344,24,'#ffffff',12);box(-172,-116,344,10,'#c3d3ec',5);for(const d2 of[-1,1])box(d2*92-12,-2,24,22,'#e8a93c',8);box(150,-196,14,80,'#e8a93c',6);box(118,-200,46,14,'#e8a93c',6);done()};
    for(let r=0;r<4;r++){const sc=[.42,.62,.9,1.35][r],y=[500,620,800,1040][r],n=[8,6,4,3][r];for(let i=0;i<n;i++){const x=(i+.5+(r%2)*.25)*W/n-(r%2)*40,dl=.12*r+.07*i,f=clamp((u-dl-.4)/.45);const yy=y-(1-outBack(clamp((u-dl*.6)/.4+.35)))*200;bon(x,yy,sc,r*9+i,smooth(f));if(f>0&&f<1)for(let q=0;q<4;q++)cuc(x+(q-1.5)*40*sc,lerp(y-700*sc-90,y-120*sc,clamp(f+q*.08)),20*sc,q+i,f*6,{nong:.3})}}done()}
  vignette(.2)},
'bot-da'(s){const a=s.at('Deep below'),b=s.at('As it rises'),c=s.at('tear it'),d=s.at('What flies'),e=s.at('foam');
  if(s.t<b){const z=inOut((s.t-a+.2)/(b-a));camera(lerp(960,960,z),lerp(560,900,z),lerp(1,1.75,z));bg('#3a1a6a','#a03a7a','#ff9a5a');clouds(5,{c:'#e87a8a',y0:60,y1:260,a:.6});peaks(700,'#6a2a72',{n:6,h:200,seed:3,snow:''});
    // lát cắt đất
    box(-200,700,2400,900,'#6a2f4e');for(let i=0;i<5;i++){g.beginPath();g.moveTo(-200,1500);for(let x=-200;x<=2200;x+=80)g.lineTo(x,712+i*110+14*sin(x*.006+i*2));g.lineTo(2200,1500);g.closePath();fill(['#3f8f5a','#8a4256','#73324f','#5c2648','#481c42'][i])}
    nuiMo(960,716,.78,{look:s.t<a?[.7*sin(s.t*3),-.2]:[0,1],smile:-.1,open:s.t<a?.3:.1,mood:1,lua:.3,rung:.2*z,bong:0,eyeY:.6,gap:5.4,mieng:0});
    box(938,150,44,900,'#ff7a2a');box(948,140,24,900,'#ffc04a');glow(960,1060,560,'#ff6a2a',.8);blob(960,1060,330,'#d8322f',{sy:.62,n:14,seed:4});blob(960,1056,296,'#ff6a26',{sy:.62,n:14,seed:4});blob(940,1040,220,'#ffa83a',{sy:.55,n:12,seed:6});
    for(let i=0;i<46;i++){const an=rand(i)*TAU,q=sqrt(rand(i+9));const x=960+cos(an)*q*270+8*sin(s.t+i),y=1058+sin(an)*q*150+8*cos(s.t*1.2+i),r=4+7*rand(i+3)*z;dot(x,y,r,'#fff0b8');dot(x-r*.3,y-r*.3,r*.3,'#ffffff')}
    for(let i=0;i<14;i++){const rx=rand(i)*1900;if(abs(rx-960)<390)continue;rock(rx,800+rand(i+5)*330,20+24*rand(i+2),{c:'#7a3a5a',seed:i})}done()}
  else if(s.t<d){const u=(s.t-b)/(d-b),v=s.t-b,br=khi(s.t,c,.4);bg('#7a1c3e','#a62a3e','#5a1438');for(let i=0;i<14;i++){const y=frac(i/14+v*.34)*1500-200;for(const sd of[-1,1]){const x=960+sd*(620+60*rand(i+sd));at(x,y,rand(i)*3);rock(0,0,120+60*rand(i+9),{c:'#6a2548',seed:i*3+sd});done()}}
    g.beginPath();g.moveTo(440,-50);for(let y=-50;y<=1130;y+=60)g.lineTo(440+50*sin(y*.008+v*2.1)+ -20,y);g.lineTo(1480,1130);for(let y=1130;y>=-50;y-=60)g.lineTo(1480+50*sin(y*.007+v*2.4+2),y);g.closePath();fill(hgrad(440,1480,'#c8283a','#ff7a2a','#ffb23a','#ff7a2a','#c8283a'));
    // bọt phình dần khi lên
    for(let i=0;i<46;i++){const q=frac(rand(i)+v*(.22+.2*rand(i+4))),x=500+920*rand(i*3.1)+24*sin(v*2+i),y=1180-q*1330,r=(10+30*rand(i+7))*(.35+1.5*q)*(1+u*1.5);if(br>0&&q>.55-.2*br)continue;dot(x,y,r,'#ffe08acc');ring(x,y,r,'#fff6cf',max(3,r*.1));dot(x-r*.34,y-r*.36,r*.22,'#ffffff')}
    if(br>0){const j=s.t-c;for(let i=0;i<48;i++){const an=-PI/2+(rand(i)-.5)*2.7,ds=(120+900*rand(i+2))*outCubic(j/1.1)+40*rand(i+5);cuc(960+cos(an)*ds+(rand(i+8)-.5)*700,620+sin(an)*ds*.8,40+56*rand(i+3),i,j*4*(rand(i)-.5)*2,{c:'#7a3a5a',nong:.8})}shock(960,430,j,{r:1000,c:'#fff3b8',w:60})}
    speedLines({ang:PI/2,a:.2+.3*u,sp:1.6,c:'#fff0b8',n:22});vignette(.4,'#3a0a2a')}
  else{const u=s.t-d,z=khi(s.t,e-.3,.8);bg('#2a5a9a','#5fb3d8','#ffdca0');clouds(6,{y0:500,y1:900,s:1.5,a:.9});cot(1560,1180,760,{w:170,k:1,c:['#3a2350','#6d4478','#b07a9a'],nghieng:-.05});daBay(1500,520,u+1.4,{n:14,v:900,xoe:.8,r:22});
    // viên đá bọt đầy lỗ, nhẹ tênh trên đầu ngón tay trọng tài
    const y=lerp(-260,404,outBack(u/.8))+8*sin(s.t*2.4);trongTai(660,1240,2.3,{look:[.8,-.9],open:.5,smile:.8,rung:.35,rh:[128,lerp(-120,-276,khi(u,.3,.5))],lh:[-140,-120+10*sin(s.t*5)]});at(lerp(1400,1000,outCubic(u/.8)),y,.06*sin(s.t*1.6)+(1-clamp(u/.8))*4,lerp(1,1.12,z));
    const pp=blobPts(0,0,250,{n:11,amp:.12,seed:5,t:0,sy:.8});smoothPts(pp);fill('#b7a3c4');clip(()=>{const n=pp.length;g.moveTo((pp[n-1][0]+pp[0][0])/2,(pp[n-1][1]+pp[0][1])/2);for(let i=0;i<n;i++){const p=pp[i],q=pp[(i+1)%n];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}},()=>{dot(-60,-70,250,'#dccde3');for(let i=0;i<44;i++){const an=i*2.4,q=26+i*5.2,r=11+19*rand(i+2);const x=cos(an)*q,yy=sin(an)*q*.8;if(hypot(x/110,(yy-6)/66)<1)continue;dot(x,yy,r,'#8f7aa2');dot(x+r*.14,yy+r*.18,r*.8,'#6d5882')}});eyes(0,-14,32,{look:[-.2,.9],gap:2.5,bc:THAN});mouth(0,42,50,{smile:.8,open:.35,c:THAN});done();vignette(.2)}},
'bac-thang'(s){const a=s.at('ladder'),b=s.at('Each big'),c=s.at('ten times'),d=s.at('Remember'),e=s.at('silly'),S=[70,150,323,695,1494,3212,6900],X=[0];S.forEach((v,i)=>X.push(X[i]+v*1.16));
  if(s.t<b-.1){// chiếc thang thật dựng vào sườn núi, nhìn từ dưới lên
    const k=s.t/b,leo=clamp((s.t-.25)/(b-.3));bg('#0d6b78','#1fae9e','#c6f0a8');camera(lerp(900,980,k),lerp(700,430,k),lerp(1.3,1.12,k),-.05);glow(1500,200,600,'#fff6b0',.6);clouds(6,{c:'#d9fbe8',y0:-60,y1:380,a:.8});peaks(980,'#1f8a88',{n:6,h:260,seed:4,snow:''});nui(1330,1130,2.35,{w:400,h:520,r:70,c:'#b3473f',seed:19,look:[-.7,.1],shut:undefined,smile:.4,eyeY:.36,bong:0,lua:1});daBay(1330,1130-520*2.35,s.t+1,{n:6,v:500,xoe:.4,r:18,chu:1.2});
    const A=[620,1180],B=[1130,-140],P=q=>[lerp(A[0],B[0],q),lerp(A[1],B[1],q)];for(const d of[-86,86])line(A[0]+d,A[1],B[0]+d*.72,B[1],'#5a2a3a',34),line(A[0]+d-5,A[1],B[0]+d*.72-5,B[1],'#ffc86a',18);for(let i=0;i<9;i++){const[x,y]=P(.06+i*.115),w=86*(1-.28*(.06+i*.115));line(x-w,y,x+w,y,'#5a2a3a',28);line(x-w,y-4,x+w,y-4,i<=leo*6?DO:'#ffc86a',15)}
    const n=leo*6,q=.1+floor(n)*.115+.115*smooth(frac(n)),[x,y]=P(q);trongTai(x-6,y+26,1.02,{look:[.5,-.9],di:0,rung:.35,smile:.4,mood:.6,open:.3,ng:.1,lh:[-74+0,-262+60*frac(n)],rh:[86,-300+80*frac(n+.5)],ep:.3*sin(n*TAU)*(leo<1)});done();tag(430,210,'VEI',{p:khi(s.t,a-.2,.4),size:96,b:'#7a2a8a',r:-.03})}
  else if(s.t>e-.3){// đứng dưới chân khối kế tiếp mà ngước lên mãi
    const u=s.t-e+.3,k=inOut((u-.35)/(s.d-e-.35)),cy=lerp(620,-4300,k),h=clamp(-cy/4300),M=(a,b)=>mix(a,b,h);bg(M('#1fae9e','#0a0830'),M('#8fe0c0','#1f1a5a'),M('#d8f6b0','#5a3a8a'));if(h>.45)stars({n:120,a:(h-.45)*1.8});camera(960,cy,1);
    for(let i=0;i<14;i++)cloud(120+rand(i)*560,-260-i*170,.9+rand(i+3),'#ffffff');for(let i=0;i<5;i++){const x=120+i*90+50*sin(s.t+i),y=-120-i*60;curve(x-22,y-8,x-8,y-20,x,y,'#0c4a5a',6);curve(x,y,x+8,y-20,x+22,y-8,'#0c4a5a',6)}moon(300,-4150,90,{c:'#f4ecd8'});
    box(700,-4700,1500,5700,'#e0573a');box(700,-4700,40,5700,'#ff9a5a');clip(()=>g.rect(740,-4700,1500,5700),()=>{for(let r=0;r<44;r++)if(abs(1000-r*132-cy)<760)for(let c=0;c<9;c++)rock(800+c*150+(r%2)*70,1000-r*132,84,{c:['#f0774a','#d84a3f','#c23a48'][(r*2+c)%3],seed:r*7+c})});
    eyes(1330,-4330,150,{gap:2.7,look:[-.6,.9],bc:THAN,mood:.3});mouth(1330,-4060,320,{smile:.8,c:THAN});box(-200,960,2400,500,'#0d5563');box(-200,960,2400,16,'#4fd6b0');for(let i=0;i<8;i++)tree(60+i*80,966,.3,{c:'#1f8a88',seed:i});trongTai(560,1000,.5,{look:[.7,-1],mood:1,open:.7,rung:.6,ng:-.12,lh:[-90,-60],rh:[60,-330]});done();const v=clamp((s.t-e-.05)/.35);if(v>0&&k<.98)tag(330,200,'×10',{p:v,size:130,b:DO,r:-.06,pad:36})}
  else{
  // vị trí bậc hiện tại (số thực): camera lùi theo cấp số nhân
  const lv=khi(s.t,b,.8)+khi(s.t,c,.8)+khi(s.t,d,.8)+khi(s.t,e-.25,.8)*1.0+khi(s.t,e+.55,.9)*.8,i0=min(5,floor(lv)),f=lv-i0,sz=S[i0]*pow(S[i0+1]/S[i0],f),z=430/sz,cx=lerp(X[i0]+S[i0]*.4,X[i0+1]+S[i0+1]*.4,f),gy=900;
  bg('#0d6b78','#1fae9e','#c6f0a8');glow(1500,260,600,'#fff6b0',.6);clouds(6,{c:'#d9fbe8',y0:60,y1:380,a:.75,sp:.01});for(let j=0;j<3;j++)peaks(gy-20+j*8,['#2a9a92','#1f8a88','#15777d'][j],{n:6-j,h:330-j*70,seed:j*4+2,snow:'',dx:cx*z*.12*(j+1)%320});
  box(-10,gy,W+20,300,'#0d5563');box(-10,gy,W+20,16,'#4fd6b0');for(let i=0;i<16;i++)box(frac(i/16-cx*z/1920/1.2)*2200-140,gy+40+(i%4)*32,90,8,'#0a4753',4);
  const sx=x=>W*.47+(x-cx)*z;S.forEach((v,i)=>{const x=sx(X[i]),w=v*z;if(x>W+50||x+w<-80||w<3)return;const dp=w*.14;poly([[x,gy-w],[x+dp,gy-w-dp],[x+w+dp,gy-w-dp],[x+w,gy-w]],'#ffb04a');poly([[x+w,gy-w],[x+w+dp,gy-w-dp],[x+w+dp,gy-dp],[x+w,gy]],'#8a2a4a');box(x,gy-w,w,w,'#e0573a');
    clip(()=>g.rect(x,gy-w,w,w),()=>{for(let r=0;r<6;r++)for(let k=0;k<6;k++)rock(x+(k+.5+(r%2)*.4)*w/6,gy-w+(r+.5)*w/6,w*.098,{c:['#f0774a','#d84a3f','#c23a48'][(r*2+k+i)%3],seed:r*7+k+i})});if(w>90){eyes(x+w*.5,gy-w*.6,w*.085,{gap:2.7,look:[lv-i>.4?.8:0,-.4],seed:i,bc:THAN});mouth(x+w*.5,gy-w*.42,w*.18,{smile:.7,open:i===i0?.4:0})}});
  // trọng tài nhảy từ bậc này lên bậc kia
  const h0=S[i0]*z,h1=S[i0+1]*z,x0=sx(X[i0]+S[i0]*.5),x1=sx(X[i0+1]+S[i0+1]*.5),yy=gy-lerp(h0,h1,f)-sin(f*PI)*130-h0*.07;trongTai(lerp(x0,x1,smooth(f)),yy,.62,{look:[.7,f>0?-.8:.2],rung:.3,open:f>.1&&f<.9?.7:.2,mood:s.t>e?1:0,lh:f>.05&&f<.95?[-130,-250]:undefined,rh:f>.05&&f<.95?[130,-250]:undefined,di:0});
  // mũi tên ×10
  for(const [q,m] of [[c,1],[d,2]]){const p=clamp((s.t-q)/.4)*(1-khi(s.t,q+1.25,.3));if(p>0){const u=1160;at(1330,190+0*m,0,1);tag(0,0,'×10',{p,size:120,b:DO,r:-.05,pad:36});done()}}}
  vignette(.22)},
});

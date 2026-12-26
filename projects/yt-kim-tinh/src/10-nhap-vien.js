// ===== A. Nhập viện =====
KZ.enter({'sot-cao':{type:'zoom',x:960,y:520,len:.6},'can-do':{type:'wipe',dir:'left',len:.55},'da-vang':{type:'zoom',x:1180,y:520,len:.6},'mua-khong-toi':{type:'push',dir:'up',len:.5},'de-nang':{type:'push',dir:'up',len:.5}});
// mây lao vun vút lên trên khi máy rơi xuống. v = quãng rơi tích lũy (px)
const mau3=(a,b,c,k)=>k<.5?mix(a,b,k*2):mix(b,c,k*2-1);
function roiMay(v,c,o={}){const {n=12,seed=3,z0=.5,z1=1.6,a=1,mep=0}=o;for(let i=0;i<n;i++){const z=lerp(z0,z1,i/n),L=1900,y=1500-frac(rand(seed+i)+v*z/L)*L*1.05,x=mep?(i%2?-60+300*rand(seed+i*3.3):1640+330*rand(seed+i*3.3)):rand(seed+i*3.3)*2300-190;g.save();fade(a);cloud(x,y,z*1.5,c[i%c.length],{b:dark(c[i%c.length],.16)});g.restore()}}
KZ.film({
'nhiet-ke-vo'(s){const a=s.on('Forty',.5,.35),b=s.on('Two hundred',.7,.25),c=s.on('Four hundred',.9,.3),e=s.on('And then',.9,.1),h=s.hit('crushes it'),vo=clamp((h+.05)/.75);
  const t=lerp(lerp(lerp(8,40,max(a,.4*seg(s.t,0,1))),200,b),460,c),sau=clamp(.12*seg(s.t,0,2)+.4*b+.48*c);
  const v=(s.t+max(0,s.t-1)*.4)*1500*(h>0?0:1)+(h>0?s.at('crushes it')*2100:0),[sx,sy]=shake(h>-.9?18*clamp(1+h)*(1-clamp(h-.6)):4);
  bg(mix(mix('#fff0b8','#f7a83a',sau*1.6),'#5a1420',max(0,sau*1.7-.7)),mix(mix('#ffc94f','#d95a24',sau*1.6),'#8f2222',max(0,sau*1.7-.7)),mix('#e79a30','#3a0f1c',sau));
  camera(960-sx,540-sy,1+.05*s.p);roiMay(v*.5,[mau3('#ffe9a8','#f08a35','#b8401f',sau),mau3('#ffd970','#d9682a','#8f2a22',sau)],{n:7,seed:21,z0:.4,z1:.8,a:.7});
  if(h<0){g.save();speedLines({n:26,c:mix('#fffbe0','#ffb25a',sau),a:.42,sp:1.7,ang:-PI/2,len:460});g.restore()}
  const vao=outCubic(seg(s.t+.35,0,1.1,x=>x)),y0=lerp(60,370,vao)+140*b+20*c,rot=.17+.035*sin(s.t*2.2),k=lerp(1.2,.98,c);
  if(sau>.4)glow(960,560,820,'#ff6a2a',(sau-.4)*.8);
  let nhan;if(vo<=0){nhietKe(880,y0,k*(1-.12*e*max(0,sin(s.t*17))),rot,{t,vdo:sau*.9,so:b>0?'mo':true,nut:e*.95});
    // con số bám đúng đầu cột đỏ
    const Y=nkY(t),u=[880+cos(rot)*(-74*k)-sin(rot)*Y*k,y0+sin(rot)*(-74*k)+cos(rot)*Y*k];nhan=[u[0]-230,max(120,u[1]-6)]}
  else{glow(880,y0,560,'#ffd9a0',.7*(1-vo));nhietKeVo(880,y0,k,rot,outCubic(vo)*.9+.1*clamp(h/3))}
  // không khí ép vào từ hai bên
  if(e>0&&h<.5)for(const d of[-1,1])for(let i=0;i<4;i++){const q=frac(s.t*1.5+i/4),X=880+d*lerp(900,150,q);g.save();fade(e*sin(q*PI)*.8);g.beginPath();g.moveTo(X+d*50,120);g.quadraticCurveTo(X-d*60,520,X+d*50,920);pen('#ffd98a',16);g.restore()}
  shock(880,y0,h,{r:1100,c:'#fff0c8',w:70});roiMay(v,[mau3('#fff6d8','#e0702f','#6a1a22',sau),mau3('#ffe08a','#c2501f','#4a1220',sau)],{n:6,seed:8,z0:1.5,z1:2.3,a:.92,mep:1});if(nhan&&a>0)tag(nhan[0],nhan[1],`${round(t)}°C`,{p:a,size:84,b:K.doD,r:-.04});done();if(sau>.5)dim((sau-.5)*.25,'#2a0814');vignette(.32,'#3a0f1c')},
'sot-cao'(s){const v=s.on('Its name',1.6,.6,inOut),n=s.on('at least hundreds',3.2,.4,inOut);
  // sao kéo vệt tròn: thời gian trôi rất lâu
  bg('#04131f','#0a2f40','#1b5a5c');nebula(['#0f6a78','#c98a24','#0c4a6a'],{seed:4,a:.5});const X=lerp(960,1190,v),Y=lerp(760,560,v),R=lerp(860,400,v);
  g.save();g.translate(X,Y);for(let i=0;i<90;i++){const r=300+1500*rand(i+1),a=rand(i*2.7)*TAU+n*(1.6+.4*rand(i)),w=.012+n*(1-n)*2.2;g.save();fade(.35+.55*rand(i*3));g.beginPath();g.arc(0,0,r,a-w,a);pen(i%4?'#dff6f4':'#ffe08a',2+3*rand(i*5));g.restore()}g.restore();
  rays(X,Y,{n:18,r:1500,c:'#ffb52e',a:.1*v});for(let i=0;i<4;i++){const k=frac(s.t*.32+i/4);g.save();fade(.32*(1-k));ring(X,Y,R*(1.02+.34*k),'#ffb04a',22*(1-k)+3);g.restore()}
  const nh=.012*sin(s.t*5);camera(960,540,1,nh*.3);
  // nhiệt kế ngậm lệch, đầu trên đã gãy
  kim(X,Y,R*(1+.008*sin(s.t*3.2)),{ho:1,look:[lerp(0,-.55,v),lerp(-.2,.15,v)],ph:s.t*.02+n*.9,open:.32});
  const mx=X-R*.05,my=Y+R*.4;at(mx,my,1.02-.05*sin(s.t*1.6),R/470);g.beginPath();[[-120,0],[-120,640],[-46,700],[-14,628],[22,716],[60,640],[120,690],[120,0]].forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.clip();nhietKe(0,430,1,PI,{t:470,vdo:.35,nut:0});done();
  // môi dưới che đầu ngậm
  at(X,Y+R*.05,.03*sin(T*.9),R/100);curve(-15,33,-2,45,14,33,'#d98a22',7);curve(-15,31,-2,42,14,31,'#5a1a24',3);done();
  for(let i=0;i<9;i++){const k=frac(s.t*.55+rand(i)),a=-2.7+i*.29+.1*rand(i*3),d=R*(1.0+.75*k);giotMoHoi(X+cos(a)*d,Y+sin(a)*d+240*k*k,(.7+.7*rand(i*7))*(1-k*.7)*R/360,'#ffe98a',a+PI/2+k)}
  done();
  if(v>.75)tag(430,300,'VENUS',{p:(v-.75)*4,size:92,b:K.xanhD,r:-.04});
  for(let i=0;i<5;i++){const k=frac(s.t*.12+i*.23);at(lerp(-140,2060,k),160+190*i+60*sin(i*3),k*9+i,.8+rand(i));poly([[-22,-14],[16,-24],[26,10],[-6,24]],'#dff8f6aa');poly([[-22,-14],[16,-24],[2,-6]],'#ffffffaa');done()}vignette(.3,'#020c14')},
'ba-bac-si'(s){const vao=i=>outCubic(clamp((s.t+.55-i*.28)/1.15)),q=s.on('A surgeon',.55,.25,inOut),k2=s.on('a rock doctor',.55,.3,inOut),k3=s.on('and a cloud doctor',.6,.3,inOut),b=s.on('You hold',.55,.25,inOut);
  if(q<1){// ba khoang lao tới từ ba phía, dừng quanh trán bệnh nhân
    camera(960+18*sin(s.t*.6),540,1.03+.02*s.p);troiVu({seed:9,dx:-s.t*30});kim(980,1050,640,{look:[.7*sin(s.t*2.2),-1],ho:1,ph:s.t*.012,quang:.7});const D=[[330,400,1.62],[960,250,1.36],[1590,400,1.62]];D.forEach(([x,y,z],i)=>{const u=vao(i),x0=[-500,960,2500][i],y0=[-200,-520,-260][i],X=lerp(x0,x,u),Y=lerp(y0,y,u);if(u<1){g.save();fade(1-u);line(X,Y,lerp(X,x0,.35),lerp(Y,y0,.35),'#8fe6f0',60*(1-u));g.restore()}khoang(i,X,Y,z,{rot:(1-u)*[.5,0,-.5][i],look:[[.9,.1],[.9*sin(s.t*3),.2],[-.9,.1]][i],mood:u>.9?-.6:0,open:u>.9?talk(s.t*1.3+i*2):0,rh:i===0&&u>.9?[150,-60+34*sin(s.t*10)]:undefined,lh:i===2&&u>.9?[-150,-60+34*sin(s.t*11)]:undefined,lua:1+2*(1-u)})});done()}
  if(q>0&&b<1){// góc sát, nghiêng: ba người giằng một tờ bệnh án
    g.save();g.beginPath();g.rect(W*(1-q),0,W,H);g.clip();const n1=1-k2,n2=k2*(1-k3),jx=lerp(-95,95,k2)*(1-k3)+30*sin(s.t*13),jy=-60*k3+16*sin(s.t*17);camera(lerp(lerp(640,1290,k2),960,k3),lerp(560,430,k3),lerp(1.42,1.2,k3),lerp(lerp(-.09,.09,k2),0,k3));bg('#7a2f1c','#d9682a','#ffb84a');rays(960,600,{n:18,r:1700,c:'#ffe08a',a:.22,sp:.02});hangMay(980,'#ffd970',{r:130,n:9,seed:4,dx:s.t*120});
    khoang(2,960+jx*.3,150+jy,1.55,{look:[k3>.5?0:.2,.9],mood:-.8,open:k3*talk(s.t),lh:[-72,136],rh:[72,136],lua:.4+2*k3});khoang(0,410+jx*.6,600,1.95,{rot:-.12*n1,look:[.9,0],mood:-.8,open:n1*talk(s.t),rh:[136,24],lh:[60,96],lua:.4+2*n1});khoang(1,1510+jx*.6,600,1.95,{rot:.12*n2,look:[-.9,0],mood:-.8,open:n2*talk(s.t),lh:[-136,24],rh:[-60,96],lua:.4+2*n2});benhAn(960+jx,610+jy,.86,.05*sin(s.t*9)+jx*.0008,{sot:1});
    for(let i=0;i<4;i++){const u=frac(s.t*1.7+i/4),e=[[640,430],[1290,430],[700,820],[1240,820]][i];g.save();fade(1-u);line(e[0]+(i%2?60:-60)*u,e[1]-40*u,e[0]+(i%2?120:-120)*u,e[1]-90*u,'#fff6d8',11);g.restore()}done();g.restore()}
  if(b>0){// tuột tay: bệnh án rơi vào tay bạn, ba người ngoái nhìn
    g.save();fade(b);khungDay();const h=max(0,s.hit('You hold')+.1),y=lerp(-420,690,h<.42?pow(h/.42,2):1)-(h>.42?70*exp(-(h-.42)*6)*sin((h-.42)*14):0);camera(960,540,1.05);troiVu({seed:9,dx:-s.t*30});kim(980,1250,700,{look:[0,-1],ho:1,ph:s.t*.012,quang:.7});[[300,250,1.05],[1610,230,1.05],[1120,120,.7]].forEach(([x,yy,z],i)=>khoang(i===2?2:i,x,yy,z,{look:[i?-.8:.8,.8],mood:.7,open:.5,rh:[150,-90],lh:[-150,-90]}));benhAn(960,y,1.32,-.03+.012*sin(s.t*2),{sot:1});gang(530,930,1.45,.42,{lat:-1});gang(1400,920,1.45,-.42);done();g.restore()}vignette(.28,'#020c14')},
'vach-xanh'(s){const x=s.on('Near the bottom',1.9,.5,inOut),m=s.hit('blue mark'),e=s.on('Everybody sees it',1.1,.2,inOut),q=s.on('Nobody explains',.7,.0,inOut);
  const z=lerp(lerp(2.5,3.3,x),1.42,e),cy=lerp(lerp(nkY(500),nkY(35),x),nkY(110),e),cx=lerp(lerp(90,120,x),420,e);
  bg('#ffd76a','#f2a93a','#c4702a');g.save();g.translate(0,-(cy)*.22);bienMay(560,{dx:s.t*40,r:130,gap:130});g.restore();lightShafts({c:'#fffbe0',a:.16,n:5});
  camera(cx,cy,z,-.05*(1-e));
  if(e>0)[[700,-20,1],[1010,90,.94],[760,330,.9]].forEach(([X,Y,k],i)=>khoang(i,X-120+lerp(500,0,outBack(e)),Y,k,{dir:1,look:q>.4?[[.9,-.8],[.2,-1],[.9,.7]][i]:[-1,[.8,.4,-.1][i]],mood:q>.4?.6:0,rot:q*.1*[1,-1,1][i],lh:q>.4?[-120,-70]:[-168,44]}));
  nhietKe(0,0,1,0,{t:460+3*sin(s.t*3),so:x>0&&x<1?'mo':true});
  if(m>-.25){const p=clamp((m+.25)/.5);glow(0,nkY(15),lerp(60,190,p),'#8fd0ff',.4*p*(.8+.2*sin(s.t*4)));nhietKeVach(p);const dx=lerp(330,190,outCubic(p));if(p>0){dom(dx,nkY(15)+34,.62,{dir:-1,look:q>.4?[-.3,-.6]:[.8,-.2],glow:1,lh:[-92,40],rh:[100+8*sin(s.t*5),-6],mood:q*.5,smile:.6-q*.5})}}
  done();vignette(.3,'#5a2a10')},
'can-do'(s){const w=s.on('Weight',.6,.25,inOut),o=s.on('Address',.9,.25,inOut),f=s.on('On paper',.9,.15,inOut);
  if(w<1){const h=s.on('Height',.8,.3,outBack);bg('#0f6a78','#128a98','#0a4a5c');for(let i=0;i<22;i++){const y=80+i*46;box(0,y,W,i%5?3:7,i%5?'#ffffff1c':'#ffffff44')}for(let i=0;i<9;i++)box(120+i*220,0,3,H,'#ffffff14');
    path('M0 900H1920V1080H0Z','#083746');path('M0 900H1920V922H0Z',K.xanh);
    const R=330,r=R*.95,sq=1+.03*sin(s.t*6)*(1-h);softShadow(600,914,300,26,.45);softShadow(1290,914,290,26,.45);earth(600,900-R,R,{spin:s.t*.03});kim(1290,900-r*sq,r*sq,{look:[-.8,-.5],ho:.8,quang:.2});
    // thanh đo hạ xuống đầu
    const yE=900-2*R,yV=900-2*r;box(250,lerp(-60,yE-26,clamp(h)),720,26,'#f7fbf6',8);box(250,lerp(-60,yE-6,clamp(h)),720,10,K.xanhD,4);const yb=lerp(-120,yV-26,outCubic(s.on('ninety five',.6,.35)));box(990,yb,700,26,K.vang,8);box(990,yb+20,700,10,K.nghe,4);
    for(let i=0;i<34;i++)box(1720,130+i*23,i%5?34:70,5,'#ffffffcc',2);line(1754,130,1754,900,'#ffffffcc',6);if(s.hit('ninety five')>0)tag(1590,yV-110,'95%',{p:s.on('ninety five',.4,0),size:84,b:K.doD})}
  if(w>0&&o<1){g.save();g.beginPath();g.rect(0,H*(1-w),W,H*w);g.clip();const can=s.on('Weight',1.3,-.35,elastic)*.13;bg('#ffcf62','#f5a53a','#c96a2c');rays(960,300,{n:18,c:'#fff3c4',a:.2,sp:.01});hangMay(930,'#a84f24',{r:120,n:9,seed:4});
    path('M900 1080L940 300H980L1020 1080Z',K.mo);path('M960 300H980L1020 1080H960Z','#083746');at(960,330,-can);box(-640,-16,1280,32,K.thep,16);box(-640,2,1280,14,K.thepD,8);dot(0,0,44,K.xanh);dot(0,0,18,'#fff');
    for(const d of[-1,1]){at(d*600,0,can);line(0,0,-170,270,K.thepD,7);line(0,0,170,270,K.thepD,7);path('M-230 270H230Q200 350 0 350Q-200 350-230 270Z',K.xanhD);path('M-230 270H230L226 290H-226Z',K.xanhN);if(d<0)earth(0,96,176,{spin:s.t*.03});else kim(0,104,167,{look:[-.9,.6],ho:.7,quang:.1});done()}done();
    tag(1500,850,'81%',{p:s.on('eighty one',.45,.05)*clamp(1-4*o),size:96,b:K.doD});g.restore()}
  if(o>0){g.save();fade(o);const z=lerp(1.35,1,o)*lerp(1,2.1,f);khungDay();camera(lerp(960,1395,f),lerp(540,500,f),z);troiVu({seed:14});const SX=130,SY=1010;for(const[r,c]of[[640,'#ffd98a'],[1190,'#ffd34a'],[1560,'#6fd0ff']]){g.save();fade(.5);g.setLineDash([22,18]);ring(SX,SY,r,c,5);g.restore()}
    sun(SX,SY,250);const u0=min(s.t,s.at('On paper'))-s.at('Address'),a1=-.42-.02*u0,a2=-.33-.012*u0;dot(SX+cos(-.9)*640,SY+sin(-.9)*640,26,'#b9a090');const V=[SX+cos(a1)*1190,SY+sin(a1)*1190],E=[SX+cos(a2)*1560,SY+sin(a2)*1560];kim(V[0],V[1],96,{look:[.9,.1],ho:.6,quang:.3});earth(E[0],E[1],101,{spin:s.t*.03});
    const h=s.on('one planet closer',.6,0);if(h>0&&f<.5)arrow(E[0]-110,E[1]-30,V[0]+112,V[1]+18,'#ffffff',12,h);
    if(f>0){// khung ảnh gia đình
      const cx=(V[0]+E[0])/2,cy=(V[1]+E[1])/2,u=outBack(f);at(cx,cy,-.03,u);g.save();g.beginPath();g.rect(-430,-250,860,500);g.rect(-372,-194,744,388);g.fillStyle='#d9a044';g.fill('evenodd');g.restore();g.lineWidth=6;g.strokeStyle='#ffe0a0';g.strokeRect(-372,-194,744,388);g.strokeRect(-424,-244,848,488);done()}
    done();g.restore()}vignette(.22,'#04131f')},
'da-vang'(s){const v=s.on('wrapped around',1.3,.3,inOut),a=s.on('and made of',.9,.2,inOut);
  if(a<1&&v<1||v>0&&v<1){}
  if(v<1){const k=seg(s.t,.2,2.2,inOut);camera(960+260*v,540-120*v,1.06+.35*v);bg('#fff3cf','#ffd45e','#f0a030');glow(420,140,520,'#ffffff',.6);bienMay(520,{dx:s.t*50,seed:5});
    // mép mây bị vén lên như chăn
    const X=lerp(1500,1010,k),Y=lerp(900,330,k);g.beginPath();g.moveTo(1980,560);g.quadraticCurveTo(1700,lerp(640,220,k),X,Y);g.quadraticCurveTo(lerp(1420,1240,k),lerp(960,620,k),1300,1100);g.lineTo(1980,1100);g.closePath();fill('#c97a22');clip(()=>{g.moveTo(1980,560);g.quadraticCurveTo(1700,lerp(640,220,k),X,Y);g.quadraticCurveTo(lerp(1420,1240,k),lerp(960,620,k),1300,1100);g.lineTo(1980,1100);g.closePath()},()=>{for(let i=0;i<7;i++){g.save();fade(.55);curve(X-20,Y+i*60,1500,700+i*50,1960,620+i*90,'#e39a3a',20);g.restore()}});
    for(let i=0;i<9;i++){const q=i/8,p=quad([1960,560],[1700,lerp(640,220,k)],[X,Y],q);dot(p[0],p[1]+6,72-20*q,'#fff0b4');dot(p[0]+10,p[1]+24,60-18*q,'#ffd65c')}
    gang(X+26,Y-20,1.3,lerp(-.5,-.9,k)+.02*sin(s.t*4),{kieu:'cam'});hangMay(1000,'#ffe49a',{r:120,n:9,seed:31,dx:s.t*90});done()}
  if(v>0&&a<1){g.save();fade(v);khungDay();camera(960,540,lerp(1.5,1.02,v));troiVu({seed:20,dx:s.t*20});const R=440;kim(760,600,R,{face:0,ph:s.t*.09,quang:.8});
    // dải mây quấn quanh như quấn băng
    for(let i=0;i<5;i++){const q=clamp(s.hit('wrapped around')*1.0-i*.28);if(q<=0)continue;const y=600-320+i*150,w=sqrt(max(0,R*R-(y-600)**2))*1.07;g.save();clip(()=>g.rect(760-w-40,y-130,(2*w+80)*q,300),()=>{path(`M${760-w} ${y-34}Q760 ${y+70} ${760+w} ${y-34}L${760+w} ${y+34}Q760 ${y+140} ${760-w} ${y+34}Z`,i%2?'#ffe79c':'#ffd25a');curve(760-w,y-32,760,y+72,760+w,y-32,'#fff8dc',9);for(let j=0;j<4;j++)curve(760-w*.6+j*w*.35,y+18+20*(1-abs(j-1.5)/2),760-w*.5+j*w*.35,y+40,760-w*.4+j*w*.35,y+26+20*(1-abs(j-1.5)/2),'#e8a63a',8)});g.restore()}
    khoang(0,1520,430+20*sin(s.t),1.25,{look:[-.9,.3],mood:.5,lh:[-150,-60],open:.3});khoang(2,1660,820,.8,{look:[-.9,-.2]});done();g.restore()}
  if(a>0){g.save();fade(a);khungDay();const k=s.hit('sulfuric acid');camera(960,540,1.03+.02*s.t*.3);bg('#ffe07a','#f5b030','#b8641e');bienMay(690,{dx:s.t*70,seed:12,r:120});
    // giọt axit bám đầu ngón, găng thủng
    gang(1060,560,2.5,-.62,{kieu:'chi'});const T0=[[-40,-250],[-62,-196],[-30,-170]];at(1060,560,-.62,2.5);T0.forEach(([u,w],i)=>{const q=clamp((k+.3-i*.2)/1.1);if(q>0){dot(u,w,17*q,'#8a5a1a');dot(u,w,12*q,'#f5b030');ring(u,w,15*q,'#fff6a0',3)}});done();
    const P1=[1060+2.5*(cos(-.62)*-50-sin(-.62)*-250),560+2.5*(sin(-.62)*-50+cos(-.62)*-250)];smoke(P1[0],P1[1]+20,{n:10,h:420,w:44,c:'#fffbe4',sp:.35,lean:140});for(let i=0;i<4;i++){const q=frac(s.t*.7+i/4);giotMoHoi(P1[0]-160+i*130,lerp(-60,1140,q),1.5,'#fff27a')}
    tag(430,330,'H₂SO₄',{p:s.on('sulfuric acid',.5,.1),size:110,b:'#a8571a'});hangMay(1010,'#fff0b8',{r:130,n:8,seed:44,dx:s.t*120});done();g.restore()}vignette(.2,'#5a2a10')},
'mua-khong-toi'(s){const n=s.on('but never lands',.6,.1),k=s.on('so hot',1.5,.3),x=s.hit('vanish'),r=s.on('vanish',1,-.25,inOut),sau=clamp(s.t/s.at('vanish'));
  if(r<1){bg(mix('#ffe48a','#f0702a',sau),mix('#ffc04a','#c23a24',sau),mix('#e08f2c','#7a1a22',sau));const v=s.t*1300;roiMay(v*.4,[mix('#fff0b8','#d95a2a',sau),mix('#ffd970','#b8401f',sau)],{n:7,seed:4,z0:.4,z1:.9,a:.75});
    // mưa quanh ta, cùng rơi nên trôi chậm
    for(let i=0;i<34;i++){const z=.4+rand(i)*.9,y=frac(rand(i*3)+s.t*(.12+.2*(rand(i*7)-.5)))*1300-110,X=rand(i*2.3+1)*2000-40,m=clamp(1.15-k*1.25-rand(i)*.2);if(m>0)giotMoHoi(X+(X-900)*.05,y,z*1.5*m,'#fff3a0')}
    speedLines({n:18,c:'#fff6cf',a:.3,sp:1.4,ang:-PI/2,len:300});const m=max(.0,1-.72*k)*(x>0?max(0,1-x*4):1),Y=520+24*sin(s.t*3);reoNong(6,'#ffd08a',.2*k);
    if(m>0){at(900,Y,.06*sin(s.t*5));g.save();g.scale(8.4*m,8.4*m*(1+.05*sin(s.t*13)));g.beginPath();g.moveTo(0,-26);g.bezierCurveTo(10,-8,17,2,17,12);g.arc(0,12,17,0,PI);g.bezierCurveTo(-17,2,-10,-8,0,-26);fill('#ffe45a');path('M0-26C10-8 17 2 17 12A17 17 0 0 1 2 29C16 12 8-6 0-26Z','#e8b52a');oval(-8,8,3,6,'#ffffffcc',.3);g.restore();eyes(0,78*m,27*m,{gap:2.7,look:[0,k>.3?1:-.4],mood:k>.3?.9:0,seed:.2,bc:'#8a4a1c'});mouth(0,140*m,46*m,{smile:k>.3?-.4:.9,open:k>.3?.5:.1,c:'#7a3a14'});done();
      if(k>.1)for(let i=0;i<7;i++){const q=frac(s.t*.9+i/7);g.save();fade(k*sin(q*PI)*.8);dot(900+(i-3)*44*m+20*sin(q*6+i),Y-150*m-q*300,26*q+8,'#fff3cf');g.restore()}}
    puff(900,Y+30,x,{n:12,r:240,c:'#fff3cf',dur:1.1,rise:220});roiMay(v,[mix('#fff6d8','#a8301f',sau)],{n:3,seed:13,z0:1.7,z1:2.2,a:.85})}
  if(r>0){g.save();fade(r);khungDay();camera(960,540,1.12-.1*r);matDat(DAT.ngay,{y:830,seed:9,sx:300,sy:640});g.save();g.scale(1,1);['#d98a2a','#f0ab35','#ffd25a','#ffe9a0'].forEach((c,i)=>hangMay(330-i*78,c,{r:110,n:11,seed:5+i,dx:s.t*20*(i+1),up:-1,base:H+900}));g.restore();
    for(let i=0;i<70;i++){const X=(i+.5)*28+10*sin(i*9),L=150+170*rand(i),q=frac(rand(i*3)+s.t*.8);g.save();line(X,360,X-10,360+L,lgradV(360,360+L),7);g.restore();giotMoHoi(X-6*q,360+L*q*.8,.55*(1-q),'#fff3a0')}
    venera(1450,850,.34,{look:[-.2,-1],nong:.2});done();g.restore()}vignette(.24,'#4a1420')},
'mach-dap'(s){const a=s.on('The ground takes',.9,.3,inOut),b=s.hit('race around'),bk=s.on('The clouds',1,.3,inOut);const cx=960,cy=lerp(560,600,bk),R=lerp(560,400,bk);
  bg('#06202c','#0c4552','#0a3040');stars({seed:31,c:['#fff','#a8f0ff']});const gz=seg(s.t,.5,s.at('The ground takes')+.6,inOut);camera(lerp(1010,960,gz),lerp(120,540,gz),(lerp(3.1,1,gz))+.012*sin(s.t*7)*(b<0?1:.3),lerp(-.16,0,gz));glow(cx,cy,R*2,'#f2b230',.55);
  // vành mây chạy nhanh: 4 ngày một vòng; đất: 243 ngày. Tỉ lệ góc giữ đúng khoảng 60 lần
  const sp=lerp(.9,2.6,bk),ph=s.t*sp;if(true){for(let j=0;j<4;j++){const rr=R*(1.72-j*.17);g.save();g.translate(cx,cy);g.rotate(-(ph*(1-j*.09)));for(let i=0;i<11;i++){const a0=i/11*TAU+j,l=.32+.2*rand(i+j*7);g.beginPath();g.arc(0,0,rr,a0,a0+l);pen([ '#c9772a','#f0a838','#ffcf5a','#fff0b8'][j],R*.15*(1-.25*rand(i*3+j)))}g.restore()}}
  // đĩa đất nhìn từ trên cực
  dot(cx,cy,R*1.03,'#3b1520');dot(cx,cy,R,'#a8482a');g.save();g.translate(cx,cy);g.rotate(-ph/60);clip(()=>g.arc(0,0,R,0,TAU),()=>{for(let i=0;i<26;i++){const q=rand(i+3)*TAU,d=R*sqrt(rand(i+9));blob(cos(q)*d,sin(q)*d,R*(.08+.12*rand(i)),i%3?'#8f3823':'#c45f33',{seed:i,t:0})}for(let i=0;i<9;i++){const q=i/9*TAU;curve(cos(q)*R*.15,sin(q)*R*.15,cos(q+.3)*R*.6,sin(q+.3)*R*.6,cos(q+.1)*R,sin(q+.1)*R,'#6b2620',7)}for(let i=0;i<7;i++){const q=rand(i+60)*TAU,d=R*.75*sqrt(rand(i+70));dot(cos(q)*d,sin(q)*d,R*.07,'#d9743c');dot(cos(q)*d,sin(q)*d,R*.03,'#5a1a1e')}});
  const u=[cos(-PI/2)*R*.8,sin(-PI/2)*R*.8];line(0,0,u[0],u[1],'#ffe08a',9);at(u[0],u[1],ph/60);softShadow(0,6,40,10,.5);line(0,0,0,-130,'#f7fbf6',10);path('M4-130L104-98L4-66Z',K.do);done();g.restore();dot(cx,cy,24,'#ffe08a');
  // Đom cưỡi mây
  if(bk>0){const A=-ph*1.0+1.2,rr=R*1.5,X=cx+cos(A)*rr,Y=cy+sin(A)*rr*1;at(X,Y,0,outBack(bk));for(let i=1;i<6;i++){g.save();fade(.5-i*.08);dot(cos(A+PI/2)*0-(cos(A+i*.09)-cos(A))*-rr,(sin(A+i*.09)-sin(A))*rr,46-6*i,'#fff6d8');g.restore()}cloud(0,60,.75,'#fffbe8');dom(0,-38,.62,{look:[.9*sin(s.t*9),.9*cos(s.t*9)],mood:.8,open:.7,fly:0,lh:[-80,-40],rh:[80,-40]});done()}
  done();if(a>0)tag(350,250,'243 days',{p:a,size:74,b:'#8f3823'});if(b>-.1)tag(1590,870,'~4 days',{p:clamp((b+.1)*2.4),size:74,b:'#b8741a'});
  // nhịp tim chạy mép dưới
  g.beginPath();for(let x=0;x<=W;x+=12){const q=frac(x/520-s.t*.55),y=1010+(q>.4&&q<.46?-70*(q-.4)/.06:q>=.46&&q<.52?-70+150*(q-.46)/.06:q>=.52&&q<.58?80-80*(q-.52)/.06:0)*(1-bk*.2);x?g.lineTo(x,y):g.moveTo(x,y)}pen('#ff6a5a',9);vignette(.3,'#020c14')},
'de-nang'(s){const k=seg(s.t,.1,s.at('At the bottom')+.7,inOut),b=s.on('At the bottom',.7,.05),m=s.on('like nine hundred',.9,.2,inOut),D=2900,cy=540+D*k;
  const xg=lerp(1960,1000,outCubic(m));camera(960,cy,1);
  // trời Sao Kim theo chiều cao
  g.fillStyle=vgrad(0,D+1080,'#ffe58a','#ffb43a','#f07a2a','#c2401f','#7a1a22');g.fillRect(-W,-H,W*3,D+3*H);for(let j=0;j<9;j++)hangMay(260+j*150,mix('#fff0b8','#f0a038',j/9),{r:90+j*6,n:12,seed:j*5,dx:s.t*40*(j%2?1:-1),base:260+j*150+130,rim:'#fff8dc'});
  for(let j=0;j<14;j++){const y=1700+j*140;g.save();fade(.2);box(((j*430+s.t*60)%2600)-500,y,700+80*j%500,34,'#ffd08a',17);g.restore()}
  g.save();g.translate(0,D);const y0=870;hills(y0-10,'#8a2f22',{amp:16,seed:3});nuiKhien(500,y0,900,190,'#7a2420');phienDa(y0,DAT.ngay,{seed:3,rows:4});g.restore();
  // khoang lặn: vỏ móp dần, mũi tên khí ép
  const ep=clamp(k*1.1),X=lerp(960,520,m),Y=cy+lerp(-60,120,b)+10*sin(s.t*2),q=1-.16*ep*b;at(X,Y,.02*sin(s.t*20)*ep,1,1);g.scale(1.75*(1+.10*b),1.75*q);khoang(1,0,0,1,{bob:0,look:[.1,b?.2:.9],mood:.5+ep,open:.2+.6*ep,lua:1-ep,lh:[lerp(-168,-120,ep),lerp(40,-110,ep)],rh:[lerp(168,120,ep),lerp(40,-110,ep)]});
  if(b>0){g.save();fade(b);for(const[a,c,d,e]of[[-104,-70,-70,-40],[-70,-40,-96,-4],[100,-60,72,-26],[72,-26,98,12],[-60,96,-20,76],[60,98,24,78]])line(a,c,d,e,'#6f8886',6);g.restore()}done();
  for(let i=0;i<10;i++){const a=i/10*TAU+.3,u=frac(s.t*1.1+i*.13),d=lerp(520,270,u);g.save();fade(ep*sin(u*PI));at(X+cos(a)*d,Y+sin(a)*d*.82,a+PI);path('M-60-14H8V-38L58 0L8 38V14H-60Z','#fff0b8');done();g.restore()}
  // bên kia: biển Trái Đất
  if(m>0){g.save();g.beginPath();poly2([[xg+60,cy-560],[W+80,cy-560],[W+80,cy+560],[xg-60,cy+560]]);g.clip();g.fillStyle=vgrad(cy-540,cy+540,'#0d5a86','#08304e','#04182a');g.fillRect(0,cy-560,W+100,1130);g.save();g.translate(0,cy-540);bubbles(16,{x0:xg,w:W-xg,c:'#8fe6f0',r:12});lightShafts({n:5,a:.1,c:'#8fe6f0'});hills(960,'#0a2238',{amp:30,seed:8});for(let i=0;i<8;i++){const u=xg+60+i*120;curve(u,980,u+26*sin(s.t+i),900,u+10*sin(s.t*1.3+i),830-60*rand(i),'#0f4a5a',18)}g.restore();
    tauNgam(lerp(2300,1480,outCubic(m))+20*sin(s.t),cy+30+14*sin(s.t*1.4),1.12,-1);fish(1200+30*s.t,cy-330,.8,{c:'#6fb4e8',f:'#a8e0f0'});fish(1330+30*s.t,cy-280,.55,{c:'#6fb4e8',f:'#a8e0f0',seed:2});g.restore();line(xg+60,cy-560,xg-60,cy+560,'#ffffff',14);
    tag(1470,cy+330,'900 m',{p:(m-.4)*2,size:80,b:'#0d5a86'})}
  if(b>0)tag(lerp(1420,420,m),cy+lerp(-300,-380,m),'×92',{p:s.on('ninety two',.45,.05),size:120,b:K.doD});done();vignette(.26,'#2a0814')},
'chi-chay'(s){const m=s.on('melts',2.2,.15,inOut),d=s.on('And this is',1.0,.2,inOut),w=s.on('Midnight here',1.4,.2,inOut),P0=pha(DAT.ngay,DAT.dem,d);
  camera(960-30*s.p,lerp(560,520,d)-20*w,lerp(1.05,1.0,w));matDat(P0,{y:560,seed:12,sang:.6*d,sx:1500,sy:230});reoNong(5,'#ffd08a',.16);
  const tha=s.t<.42?-520*(1-(s.t/.42)**2):0,X=900,Y=900,sq=s.t>.42&&s.t<.75?.12*sin((s.t-.42)/.33*PI):0;
  // vũng và cục chì
  softShadow(X,Y+10,330+240*m,40,.45);if(m>0){blob(X,Y,lerp(150,470,m),'#5f7078',{amp:.05,seed:2,sp:.3,sy:.2,n:14});blob(X-8,Y-8,lerp(140,446,m),'#a9bcc2',{amp:.05,seed:2,sp:.3,sy:.18,n:14});oval(X-160*m,Y-26*m,120*m,13*m,'#eef8fa',-.03);oval(X+190*m,Y+14*m,60*m,8*m,'#dfeef2')}
  if(m<.98){at(X,Y+tha,0,(1+sq)*(1+.25*m),(1-sq)*(1-.93*m));path('M-150 0L-104-300H104L150 0Q0 26-150 0Z','#7b8d95');path('M20-300H104L150 0Q90 14 40 14Z','#56666e');path('M-104-300H104L112-256H-112Z','#a9bcc2');oval(0,-300,104,20,'#c3d2d6');ring(0,-344,44,'#56666e',22);ring(-3,-347,44,'#a9bcc2',12);text(0,-66,'Pb',92,{c:'#eef8fa',w:900,qa:m<.02&&tha===0});done()}
  for(let i=0;i<5;i++){const q=clamp(m*1.5-i*.1);if(q>0&&m<.95){const u=X-120+i*60;oval(u,Y-8-150*(1-m)*(1-q*.3),18,54*(1-m),'#a9bcc2')}}
  const my=lerp(Y-190+tha,Y-10,m);eyes(X,my,lerp(34,30,m),{gap:lerp(2.6,3.6,m),look:[m>.3?0:.3,m>.3?-.8:.2],mood:m>.05&&m<.8?.9:0,bc:'#24343c',seed:.6});mouth(X,my+lerp(60,34,m),lerp(54,70,m),{smile:m>.6?.7:m>.05?-.5:.3,open:m>.05&&m<.7?.6:0,c:'#24343c'});
  smoke(X+60,Y-30,{n:7,h:420,w:30,c:P0.sky[2],sp:.22,lean:160});
  // nửa đêm: chăn mây kín, không trăng sao; khoang bác sĩ cầm quạt giấy
  if(d>0){const e=outBack(d);khoang(2,lerp(2300,1530,e),430,1.35,{look:[-.7,.7],mood:.7,open:.3,rh:[150,-60],lh:[-140+20*sin(s.t*9),-70]});at(lerp(2300,1530,e)-150+26*sin(s.t*9),430-150,-.5+.5*sin(s.t*9),1.1);for(let i=0;i<7;i++)poly([[0,60],[-90+i*26,-80],[-64+i*26,-86]],i%2?'#8fe6f0':'#f7fbf6');done();
    if(d>.5)dongHo(330,280,1.05,lerp(9,12,outCubic((d-.5)*2)))}
  daGan(P0,{seed:4,y:1030});done();vignette(.28,'#2a0814')}
});
function dongHo(x,y,s,gio,o={}){at(x,y,.03*sin(T*2),s);dot(8,12,150,'#0004');dot(0,0,150,K.mo);dot(0,0,130,'#f7fbf6');for(let i=0;i<12;i++){at(0,0,i/12*TAU);box(-5,-122,10,i%3?16:30,K.mo,4);done()}at(0,0,gio/12*TAU);box(-9,-78,18,92,'#12303f',9);done();at(0,0,gio*TAU);box(-6,-112,12,126,K.do,6);done();dot(0,0,14,'#12303f');done()}
function nhietKeVach(p){const Y=nkY(15);g.save();fade(p);ring(0,Y,lerp(150,96,p),'#ffffff',7);g.restore()}
const khungDay=()=>{g.beginPath();g.rect(0,0,W,H);g.clip()},lgradV=(a,b)=>vgrad(a,b,'#fff3a0ee','#fff3a000');

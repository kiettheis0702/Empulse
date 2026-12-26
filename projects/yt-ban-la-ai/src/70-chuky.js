// ===== 7. CHỮ KÝ (cảnh 62–69)
KZ.enter({'o-ky':{type:'wipe',dir:'left',len:.45},'van-tay':{type:'fade',len:.45,c:'#1d1a5e'},'hinh-xam':{type:'cut'},'chuyen-muc':{type:'wipe',dir:'up',len:.45},'khac-nhau':{type:'cut'},'ky-hai-lan':{type:'push',dir:'up',len:.5},'giong-qua':{type:'cut'},'nguoi-that':{type:'cut'}});
// hình cá đơn giản: thân bầu, đuôi chẻ. Dùng cho hình xăm
const CA_D='M-150 0C-110-78 20-92 120-10C150-34 190-70 226-72C206-30 206 24 228 70C190 66 150 34 120 10C20 92-110 78-150 0Z';
function caXam(c,w,a=1){g.save();fade(a);path(CA_D,alpha(c,.28));path(CA_D,c,w);dot(-92,-14,w*1.05,c);curve(-54,-40,-34,0,-54,42,c,w*.8);for(let i=0;i<4;i++)curve(-14+i*30,-26+i*3,2+i*30,0,-14+i*30,26-i*3,c,w*.7);g.restore()}
const trongCa=(x,y)=>{const e=((x+20)/140)**2+(y/72)**2<1&&x<112,d=x>100&&x<222&&abs(y)<(x-92)*.6&&!(x>206&&abs(y)<14);return e||d};
// tế bào ôm bình mực
function giuMuc(i,x,y,k,o={}){const c=o.c||mix(DC[i%8],'#ffd9c0',.35);dan(i,x,y,k,{c,smile:.6,look:[0,-.1],...o});if(o.muc!==0){at(x,y-34*k,0,k);box(-22,-20,44,42,'#dff6fa',10);box(-18,-8+(o.voi||0),36,26-(o.voi||0),'#23408f',7);box(-13,-28,26,11,MUC,4);dot(-22,4,8,dark(c,.12));dot(22,4,8,dark(c,.12));done()}}
KZ.film({
'o-ky'(s){const si=s.hit('Signature'),al=s.hit('At last'),on=s.hit('only you');
  const roi=clamp((si+.15)/.4),loang=al>-.35?clamp((al+.35)/.7):0;
  if(loang<1){camera(960,540,1.12+.05*s.t,.05);bg('#f0b27a');box(-400,-300,2800,1700,KEM);vanGiay(1920,1080,'#8fd0d877',22,1);vanGiay(1920,1080,'#ffa6c155',15,4);
    // cửa số năm mở, cận cực
    at(820,650,-.09,4.1);cuaO(4,outBack(clamp((s.t-.15)/.5)),{trong:()=>{bg('#fffbe8');for(let i=0;i<4;i++)line(-130,-30+i*40,130,-30+i*40,'#6a4bc444',2)}});done();
    const nx=1010,ny=430-26*sin(s.t*2)*(roi<=0?1:.3);if(roi<1||loang<=0){const yy=roi<=0?ny+22+8*sin(s.t*9)*0:lerp(ny+30,760,inCubic(roi));if(roi<1)giot(nx-4,yy,26+(roi<=0?10*clamp(s.t):6),'#2a2f8f')}
    if(roi>=1){const e=outCubic(clamp((si-.25)/.4));blob(nx-4,770,70*e,'#2a2f8f',{seed:4,amp:.12,sy:.6})}
    at(nx,ny,.52);poly([[0,20],[-54,-150],[-40,-330],[40,-330],[54,-150]],VG);poly([[0,20],[54,-150],[40,-330],[8,-330]],VG2);line(0,10,0,-150,MUC,6);dot(0,-160,15,MUC);box(-62,-760,124,440,TIM2,20);box(-62,-760,40,440,TIM,20);box(-70,-350,140,38,KEM,10);done();
    if(loang>0)blob(nx,770,2400*inCubic(loang)+70,'#23288a',{seed:4,amp:.08,sy:.8});if(loang>.3)for(let i=0;i<6;i++)ring(nx,770,(120+i*230)*inCubic(loang)*1.2,'#5a6ad8',16);done();vignette(.2,'#2a1a5e')}
  else{const t=al-.35,p=clamp(.06+t/(s.d-s.at('At last')-.35)*.94);const[X,Y]=kyDiem(p,0),[X0,Y0]=kyDiem(max(0,p-.012),0),SC=1.85,ox=960,oy=560;const F=seg(t,.9,2.4,inOut);camera(lerp(ox+X*SC,960,F),lerp(oy+Y*SC,560,F),lerp(1.5,1.0,F),-.04);
    bg('#1d1f78','#2f3fa8');for(let i=0;i<22;i++)for(let k=0;k<9;k++){const x=-500+k*360+(i%2)*170+20*sin(T*.8+i),y=-300+i*80;curve(x,y,x+44,y-22,x+88,y,'#5a6ad855',7)}
    at(ox,oy,0,SC);kyVe(p,'#8fd6f055',44,0,{gach:0});kyVe(p,'#d9f6ff',19,0,{gach:0});kyVe(p,'#ffffff',8,0,{gach:0});done();
    const a=atan2(Y-Y0,X-X0);at(ox+X*SC,oy+Y*SC,a);softShadow(-60,14,130,46,.35);poly([[70,0],[-30,-46],[-190,-34],[-190,34],[-30,46]],VG);poly([[70,0],[-30,46],[-190,34],[-190,0]],VG2);line(60,0,-60,0,MUC,6);dot(-66,0,11,MUC);done();at(ox+X*SC-cos(a)*110,oy+Y*SC-sin(a)*110-10);banDung(0,20,.5,{look:[.6,0],smile:.9,open:.4,lh:[-80,-330],rh:[80,-330]});done();
    done();vignette(.34,'#0c0e40')}},
'van-tay'(s){const sk=s.hit('The skin there'),re=s.hit('replaced again'),sa=s.hit('and the same'),lui=seg(sa,-.2,2.0,inOut),ph=seg(sk,-.6,.8,inOut);
  // thửa ruộng bậc thang cong thành vân tay; gió bóc lớp cũ rồi mọc lại đúng hàng
  camera(lerp(lerp(560+70*s.t,1180,ph),960,lui),lerp(lerp(800-60*s.t,470,ph),600,lui),lerp(lerp(2.3,1.9,ph),.82,lui),lerp(lerp(-.25,.18,ph),0,lui));bg('#8fdcd6','#d6f5e6');for(let i=0;i<8;i++)cloud(-260+i*330+20*sin(T*.3+i),[120,980,300,860][i%4],1.3,'#ffffff');
  const ngon=()=>{g.beginPath();g.moveTo(420,1700);g.bezierCurveTo(400,1200,360,900,400,560);g.bezierCurveTo(440,180,700,60,960,60);g.bezierCurveTo(1220,60,1480,180,1520,560);g.bezierCurveTo(1560,900,1520,1200,1500,1700);g.closePath()};
  g.save();g.translate(24,26);ngon();fill('#0a3a4a44');g.restore();ngon();fill('#e8a87c');g.save();ngon();g.clip();
  const hang=(c1,c2,w,off=0)=>{for(let i=0;i<17;i++){const r=26+i*46;g.beginPath();for(let k=0;k<=128;k++){const a=PI*.86+k/128*PI*1.28,wv=1+.05*sin(a*3+i*.5)+.03*sin(a*5),X=960+cos(a)*r*wv*(1-.04*i/17)+26*sin(i*.6),Y=600+sin(a)*r*wv*1.12+r*.95*pow(max(0,1-k/20),2)+r*.95*pow(max(0,(k-108)/20),2)+off;k?g.lineTo(X,Y):g.moveTo(X,Y)}pen(i%2?c1:c2,w)}};
  const F1=sk>0?lerp(2100,-300,clamp((re+.7)/1.5)):2100,F2=lerp(2500,-200,clamp((sa+1.2)/1.7));
  hang('#c9855f','#d2906a',30,7);
  g.save();g.beginPath();g.rect(-200,-200,max(0,F1+200),2200);g.clip();hang('#f0c04a','#ffd76a',27);hang('#fff0a0','#fff6c0',6,-8);g.restore();
  g.save();g.beginPath();g.rect(F2,-200,3000,2200);g.clip();hang('#4fb86a','#6fd07a',27);hang('#c9f2a0','#d9f7b8',6,-8);g.restore();
  if(lui>0){g.save();fade(lui*.55);hang('#c9855f','#c9855f',10,0);g.restore()}g.restore();
  // bóng da phủ dần khi máy lùi: hóa ra là đầu ngón tay
  ngon();pen('#c9855f',10);
  for(const[F,on]of[[F1,re>-.7&&F1>-200],[F2,sa>-1.2&&F2>-150]])if(on)for(let i=0;i<34;i++){const y=60+i*36,q=frac(s.t*1.6+rand(i)),x=F+40*sin(i*2)+q*190;g.save();fade(1-q);at(x,y-60*q,q*6+i);box(-20,-7,40,14,F===F1?'#ffd76a':'#c9f2a0',6);done();g.restore()}
  // nông dân tí hon trên bờ ruộng
  if(lui<.95)for(let i=0;i<7;i++){const a=PI*1.1+i*.27,r=190+(i%3)*138,x=960+cos(a)*r,y=600+sin(a)*r*1.12;dan(i,x,y,.55,{look:[0,.4],smile:.8,rh:[52,-30-20*sin(T*6+i)]});path(`M${x-32} ${y-52}Q${x} ${y-98} ${x+32} ${y-52}Z`,VG)}
  motes(18,{c:'#fff3b0',r:6,a:.5});done();vignette(.22,'#0a3a4a')},
'hinh-xam'(s){const as=s.hit('Ask a tattoo'),ink=s.hit('The ink sits');
  if(ink<-.35){const k=seg(as,-.5,.6,inOut),m=1-seg(s.t,.9,2.4,inOut);camera(lerp(lerp(860,1050,k),1060,m),lerp(lerp(520,560,k),650,m),lerp(1.0,1.55,k)+1.35*m,lerp(-.05,.03,k)+.12*m);bg('#2fa8a0','#a9e6dc');for(let i=0;i<9;i++)box(-300+i*300,-300,140,1800,'#ffffff12');
    path('M-200 1400C-160 700 60 520 360 480C640 460 900 600 900 1400Z',VG2);box(330,430,170,170,DA2,40);dauBan(430,270,1.85,{look:[.9,.5],mood:.6,smile:.4,r:-.06});
    // bắp tay to choán khung, tay áo vàng xắn lên
    path('M300 1400C260 900 420 300 760 60C1000-90 1500-60 1700 240C1860 520 1760 1000 1700 1400Z',DA);path('M1300-40C1560-30 1680 120 1720 280C1860 560 1760 1000 1700 1400H1480C1600 900 1620 300 1300-40Z',DA2);path('M560 330C640 120 900-120 1240-130C1560-120 1760 90 1790 330C1500 150 860 150 560 330Z',VG);path('M560 330C860 150 1500 150 1790 330L1770 390C1480 220 880 220 580 392Z',VG2);curve(470,620,430,820,450,1010,'#f2c09a',20);
    const nh=as>0?1+.08*sin(as*12)*exp(-as*2):1;at(1050,650,-.08+.03*sin(s.t*2)*(as>0?1:0),1.45*nh);caXam('#23408f',11,.92);if(as>.25&&as<.55)line(-104,-14,-80,-14,DA,20);done();
    for(let i=0;i<22;i++){const q=frac(s.t*.42+rand(i)),x=560+rand(i*3)*980-q*420,y=420+rand(i*5)*560-q*170-60*sin(q*PI);g.save();fade(.85*sin(q*PI));at(x,y,q*5+i,.5+.6*rand(i*7));poly([[-24,-10],[4,-20],[26,-4],[10,16],[-18,12]],i%2?'#f2c09a':'#c9855f');done();g.restore()}
    for(let i=0;i<3;i++){const q=frac(s.t*.5+i/3);g.save();fade(as>0?sin(q*PI)*.8:0);ring(820-60*q,560-160*q,12+10*i*.6,'#ffffff',6);g.restore()}
    done();vignette(.22,'#0a3a4a')}
  else{ // dưới da: tế bào ôm bình mực đứng xếp hình con cá
    const t=ink+.35,k=seg(t,.5,2.6,inOut);camera(lerp(700,960,k),lerp(520,540,k),lerp(2.3,1.0,k),lerp(.12,0,k));bg('#d9765a','#f0a07a');for(let i=0;i<12;i++)curve(-200,60+i*100,700,20+i*104,2200,70+i*100,'#ffffff18',22);
    at(880,560,0,3.8,4.4);path(CA_D,'#23408f40');done();let n=0;for(let r=0;r<12;r++)for(let i=0;i<21;i++){const x=40+i*92+(r%2)*46,y=70+r*92,u=(x-880)/3.8,v=(y-560)/4.4,in_=trongCa(u,v);n++;if(in_)giuMuc(n,x,y+44,.74,{c:mix(DC[n%8],'#3a5ab8',.32),open:k<.3?.3:0});else if(rand(n)>.45)dot(x,y,12+9*rand(n*3),'#ffc9a855')}
    done();vignette(.3,'#5a1a2a')}},
'chuyen-muc'(s){const mi=s.hit('In mice'),di=s.hit('such a cell dies'),dr=s.hit('It drops'),pi=s.hit('picks it up'),st=s.hit('The picture stays');
  const chuot=(x,y,k)=>{at(x,y,0,k);softShadow(20,6,330,26,.3);path('M250-60C420-20 520-150 700-130C840-116 900-190 1010-180','#e59a94',44);path('M250-60C420-20 520-150 700-130C840-116 900-190 1010-180','#f4b4ab',30);oval(30,-150,270,160,'#d9dbe8');oval(60,-110,230,116,'#c2c6da');oval(-210,-170,130,110,'#e6e8f2');for(const[a,b]of[[-190,-290],[-110,-270]]){dot(a,b,62,'#c2c6da');dot(a,b,42,'#f4b4ab')}dot(-338,-150,17,HG);eyes(-250,-190,18,{gap:4,look:[.8,.3],bc:MN});for(const d of[-1,1])line(-300,-140+d*8,-390,-150+d*30,'#8a8ea8',4);mouth(-290,-122,30,{smile:.6,c:MN});for(const a of[-120,120])oval(a,-6,52,18,'#f4b4ab');done()};
  if(di<-.5||st>-.25){const cu=st>-.25,t=cu?st+.25:s.t,k=cu?1:seg(mi,.5,2.6,inOut);camera(lerp(760,cu?1440-60*clamp(t/2):1440,k),lerp(600,cu?630:640,k),lerp(1.0,cu?1.75-.12*t:1.6,k),cu?-.05:.02);bg('#3f6fb0','#8fc6e0');for(let i=0;i<9;i++)box(-100+i*260,60,200,420,'#ffffff14',20);box(-300,800,3000,500,KEM2);box(-300,792,3000,18,KEM);chuot(620,810,1.1);
    // vạch mực trên đuôi
    for(let i=0;i<3;i++){const q=[.34,.46,.58][i],[x,y]=[[1106,700],[1206,676],[1310,668]][i];at(x,y,-.12);box(-26,-19,52,38,'#23408f',10);box(-26,-19,52,11,'#3f5fc0',6);done()}
    if(!cu)dom(1700,430,.9,{look:[-.8,.6],smile:.5,mood:.3});else{ring(1206,676,170+8*sin(T*4),KEM,14);line(1330,790,1450,910,KEM,26)}done();vignette(.24,'#0f2f55');return}
  // trong da: tế bào giữa buông bình, tế bào mới nhặt lên
  const t=di+.5,tan=seg(dr,.35,1.5),toi=seg(pi,-1.0,-.1,inOut),nhat=clamp((pi+.1)/.35);camera(lerp(900,970,clamp(t/4)),lerp(620,735,seg(t,0,2,inOut)),lerp(1.1,1.62,seg(t,0,2.2,inOut)),-.02);bg('#d9765a','#f7b08a');for(let i=0;i<9;i++)curve(-200,80+i*90,800,30+i*96,2200,90+i*90,'#ffffff20',22);box(-300,900,2600,400,'#a84a4a');box(-300,892,2600,14,'#ffc9a8');
  for(let i=0;i<7;i++)giuMuc(i+2,90+i*300-(i>=3?-60:0)+(i>=3?0:0),760,.95,{c:mix(DC[i],'#3a5ab8',.25)});for(const X of[330,620,1330,1620])giuMuc(X,X,960,1.75,{c:mix(DC[(X/290|0)%8],'#3a5ab8',.3),look:[(970-X)/500,0]});
  // vạch chỗ đứng
  oval(970,966,120,20,'#ffe0c8');g.setLineDash([16,12]);g.beginPath();g.ellipse(970,966,120,20,0,0,TAU);pen(HG2,5);g.setLineDash([]);
  const rh=dr>0?1:0,by=dr<0?0:min(1,dr/.32);if(tan<1){g.save();fade(1-tan);dan(1,970-20*tan,962-140*tan,1.8,{c:'#c9b0a8',mood:-.2,smile:.5,look:[.1,-.2],shut:dr>.5?1:undefined,rh:rh?[46,-46]:undefined});at(970,962);curve(-26,-150,-6,-160,10,-152,'#8a7a78',4);done();g.restore()}
  if(toi>0)dan(3,lerp(1900,970,toi),962,1.8,{c:'#8fd6b4',di:toi<1,dir:toi<1?-1:1,look:toi<1?[.8,.3]:[0,-.1],smile:.9,open:nhat>.5?.4:0,mood:.5});
  // bình mực rơi rồi được nâng lên
  const Y=dr<0?-62:nhat>0?lerp(-34,-62,outBack(nhat)):lerp(-62,-34,inCubic(by));at(970,962+Y,dr>0&&nhat<=0?.35*exp(-dr*2)*sin(dr*12):0,1.8);box(-22,-20,44,42,'#dff6fa',10);box(-18,-6,36,24,'#23408f',7);box(-13,-28,26,11,MUC,4);done();if(dr>.3)for(let i=0;i<8;i++){const q=clamp((dr-.3)*1.6-rand(i)*.2);if(q>0&&q<1)dot(970+(rand(i*3)-.5)*260*q,930-120*sin(q*PI),11*(1-q),'#23408f')}
  if(tan>0&&tan<1)for(let i=0;i<14;i++)dot(970+(rand(i)-.5)*180,860-tan*300*rand(i*3),12*(1-tan),'#e8d8d0');if(nhat>=1)burst(970,840,pi-.25,{n:16,r:260,c:['#bff6e0',KEM,VG],size:14,dur:.7});done();vignette(.26,'#5a1a2a')},
'khac-nhau'(s){const pk=s.hit('it picks up'),br=s.hit('In single brain'),ct=s.hit('fifteen hundred'),yo=s.hit('Your cells do not');
  const thang=(x0,x1,y,h,n,ph,dau)=>{for(let i=0;i<n;i++){const u=i/(n-1),x=lerp(x0,x1,u),a=u*n*.42+ph,y1=y+sin(a)*h,y2=y-sin(a)*h,z=cos(a)>0;const sai=dau&&dau(i);line(x,y1,x,y2,sai?HG:['#8fd6f0','#ffd76a','#9fe8b8'][i%3],sai?13:9);dot(x,y1,z?17:12,sai?HG2:'#ff9a78');dot(x,y2,z?12:17,sai?HG2:'#b79cf0');if(sai){const e=abs(sin(T*4+i));ring(x,y,h*.6+8*e,HG3,5)}}};
  if(br<-.35){const l=seg(s.t,0,s.at('In single brain')-.3,x=>x);camera(lerp(620,1300,l),560,1.12,lerp(-.04,.03,l));bg('#3a2a86','#8a4fa8','#ff9a94');for(let i=0;i<7;i++)ring(960,540,240+i*170,'#ffffff10',40);box(-600,870,3600,500,'#2a1a5e');box(-600,862,3600,14,'#b79cf0');
    thang(-300,2300,560,84,58,s.t*1.2,i=>pk>0&&[9,17,24,31,38,44,50].indexOf(i)>=0&&[9,17,24,31,38,44,50].indexOf(i)<pk*3.4);
    for(let i=0;i<9;i++){const x=-60+i*290;dan(i,x,900,1.45,{look:[.9,-.4],smile:.7,lh:[-46,-130],rh:[46,-130]})}done();vignette(.3,'#140a3a')}
  else if(yo<-.35){const t=br+.35,k=clamp(t/2.6);camera(960,560,lerp(1.5,1.12,inOut(k)),.03);bg('#1a1450','#4a2f8e');for(let i=0;i<30;i++)glow(rand(i)*1920,rand(i*3)*1080,60+60*rand(i*5),'#8f7af0',.25);
    // một tế bào não to, trong thân là thang DNA có đốm lỗi
    for(let i=0;i<9;i++){const a=i/9*TAU+.2,L=620+90*rand(i),x=960+cos(a)*230,y=560+sin(a)*200;curve(x,y,960+cos(a+.22)*L*.7,560+sin(a+.22)*L*.6,960+cos(a)*L*1.25,560+sin(a)*L,'#c07af0',46-(i%3)*8);curve(960+cos(a+.12)*L*.72,560+sin(a+.12)*L*.6,960+cos(a+.4)*L*.8,560+sin(a+.4)*L*.8,960+cos(a+.36)*L*1.1,560+sin(a+.36)*L,'#c07af0',22)}blob(968,574,330,'#7a3fb8',{seed:3,amp:.07,sy:.86});blob(960,560,324,'#c98af4',{seed:3,amp:.07,sy:.86});blob(930,530,250,'#dcb0ff',{seed:5,amp:.06,sy:.84});
    clip(()=>{g.beginPath();g.roundRect(690,470,540,190,95)},()=>{bg('#2a1a6e');thang(690,1230,566,58,20,s.t*1.4,i=>rand(i*7)<clamp((ct+1.6)/1.6)*.55)});g.beginPath();g.roundRect(690,470,540,190,95);pen('#fff3dc',12);eyes(960,400,30,{gap:3.2,look:[0,.6],bc:MN});mouth(960,730,64,{smile:.2,open:ct>0&&ct<.8?.4:0,c:MN});done();vignette(.36,'#0c0834');
    tag(1500,230,'≈ 1,500',{p:clamp((ct+.05)/.4),size:104,b:HG2,r:.05})}
  else{ // phòng tranh: tế bào nào cũng vẽ bạn hơi khác; máy lùi thì ghép lại vẫn là bạn
    const t=yo+.35,k=seg(t,.7,3.6,inOut),NC=33,NR=19,w=160,z=lerp(2.5,.365,k);camera(960+lerp(40,0,k),540+lerp(-30,0,k),z,lerp(-.07,0,k));bg('#1a1450');
    const cd=v=>layer('cd'+v,160,160,()=>{g.fillStyle=['#8fd9dc','#ffd9a0','#ffc0cf','#cdbcf7','#bfe8b0','#ffe9a0'][v%6];g.fillRect(0,0,160,160);g.save();g.translate(80,140);banTruoc(0,0,.47,{look:[[0,0],[.6,0],[-.6,.2],[0,-.6],[.4,.5],[-.3,-.3]][v%6],smile:[.8,.1,.5,-.2,.9,.3][v%6],mood:[0,-.6,.8,.2,.5,-.2][v%6],cu:v===4?1:0,open:v===2?.5:0,shut:v===5?1:0});if(v===1){g.save();g.translate(0,-36);ring(-21,0,17,MN,5);ring(21,0,17,MN,5);g.restore()}if(v===3){g.save();g.translate(0,-34);path('M-26 30Q0 10 26 30Q0 40-26 30Z',TOC);g.restore()}g.restore();g.lineWidth=9;g.strokeStyle='#fff3dc';g.strokeRect(4,4,152,152)});
    // màu ghép khuôn mặt lớn
    const mau=(u,v)=>{const d=hypot(u/.78,(v-.02)/.9),toc=hypot(u/.84,(v+.12)/.92)<1,ax=u-.02,ay=v+1.18;if(v>.98)return abs(u)<1.7-(1.6-v)*.6?VG:null;if(hypot(abs(u)-.30,v-.05)<.115)return MN;if(abs(u)<.24&&abs(v-.5-.10*(1-(u/.24)**2)+.05)<.075)return'#5a1c3a';if(d<1&&v>-.42-.16*sin(u*5))return hypot(abs(u)-.52,v-.36)<.14?'#ff7f6a':DA;if(toc||d<1)return TOC;if(hypot(u-.14,v+1.12)<.2&&!(hypot(u-.2,v+1.08)<.07))return TOC;return null};
    const x0=960-NC*w/2,y0=540-NR*w/2;for(let j=0;j<NR;j++)for(let i=0;i<NC;i++){const X=x0+i*w,Y=y0+j*w;if(abs(X+w/2-960)>1100/z+w||abs(Y+w/2-540)>640/z+w)continue;const v=(i*7+j*13+floor(rand(i*3+j*11)*6))%6;g.drawImage(cd(v),X,Y,w,w);if(k>.12){const c=mau((i-NC/2+.5)/(NR/2)*1.32,(j-NR/2+.5)/(NR/2)*1.32+.12);g.save();fade(.86*seg(k,.12,.85));g.fillStyle=c||mix('#2f8fae','#5fc0c8',j/NR);g.fillRect(X,Y,w,w);g.restore()}}done();vignette(.24,'#0c0834')}},
'ky-hai-lan'(s){const ag=s.hit('Sign it again'),lo=s.hit('One loop'),ta=s.hit('One tail'),nv=s.hit('It never');
  if(lo<-.25){const p1=clamp((s.t-.15)/1.0),p2=clamp((ag+.1)/1.0),h=ag>-.35;const X=h?1420:560;camera(lerp(620,1320,seg(ag,-.5,.1,inOut)),560,1.12,lerp(-.07,.05,seg(ag,-.5,.1,inOut)));bg('#7a5be0','#5a3fc0');for(let i=0;i<9;i++)box(-300+i*300,-300,140,1800,'#ffffff0c');
    for(let q=0;q<2;q++){const x=q?1420:560;at(x,560,q?.05:-.04);box(-390+14,-300+18,780,620,'#1a0f4a55',18);box(-390,-300,780,620,KEM,18);line(-320,190,320,190,'#c9b8a8',6);path('M-316 168L-292 144M-292 168L-316 144','#c9b8a8',7);at(0,20,0,.82);kyVe(q?p2:p1,'#23288a',17,q);done();done()}
    const p=h?p2:p1,[u,v]=kyDiem(p,h?1:0);if(p<1||!h){const r=h?.05:-.04,bx=X+u*.82,by=580+v*.82+(p>=1?-40*clamp(s.t-1.2):0);but(bx,by,2.0,.55);at(bx+190,by-250);tay(0,0,2.6,3.1,DA,{mo:.25});done();limb(X+900,1300,bx+260,by-160,700,640,1,VG,150)}done();vignette(.24,'#1a0f4a');return}
  // hai dải mực đứng dậy đo nhau
  const t=lo+.25,kt=seg(ta,-.45,.15,inOut),kn=seg(nv,-.5,.2,inOut),kl=seg(lo,-.1,.4,inOut)*(1-kn);camera(lerp(960,lerp(780,1240,kt),kl),lerp(560,540,kl),1.0+.3*kl+.02*t,lerp(0,lerp(-.03,.04,kt),kl));bg('#ffb27a','#ffe0b0');box(-300,860,2600,500,'#d9765a');box(-300,850,2600,16,KEM);
  for(const q of[0,1]){const x=q?1390:530,e=outBack(clamp((t-q*.12)/.45)),lac=nv>0?.06*sin(nv*7+q*2):.02*sin(T*3+q);softShadow(x,862,300,26,.3);at(x,560+4*sin(T*5+q),lac,e*.88);for(const d of[-1,1]){line(d*120,120,d*130+(nv>0?14*sin(T*9+d):0),330,'#23288a',18);oval(d*130+10,334,34,14,HG2)}kyVe(1,q?'#4a3fd0':'#23288a',30,q,{gach:0});eyes(q?-40:40,-150,30,{gap:2.7,look:[q?-.8:.8,.2],mood:nv>0?.7:.2,bc:MN});mouth(q?-40:40,-92,46,{smile:nv>0?-.2:.3,open:nv>0?.3:0,c:KEM});done()}
  const so2=(x,y,r,c,p)=>{if(p<=0)return;g.save();g.setLineDash([20,14]);g.lineDashOffset=-T*40;ring(x,y,r*outBack(clamp(p*3)),c,10);g.restore()};so2(346,566,138,HG,lo+.1);so2(1206,566,178,HG,lo+.35);if(ta>-.1){for(const[x,y,l]of[[470,740,392],[1330,740,214]]){const e=outBack(clamp((ta+.1)/.4));line(x,y,x+l*e,y,HG2,13);line(x,y-24,x,y+24,HG2,13);line(x+l*e,y-24,x+l*e,y+24,HG2,13)}}
  dom(960,330,.92,{look:[.8*sin(s.t*3),.4],mood:.4,smile:.5,rh:[70,-30],lh:[-70,-30]});done();vignette(.2,'#7a2c2a')},
'giong-qua'(s){const wh=s.hit('When two'),su=s.hit('experts get'),cp=s.hit('A perfect match');
  const robo=(x,y,k,t,i)=>{at(x,y-8*abs(sin(t*6)),0,k);for(const d of[-1,1]){const f=60*sin(t*6+(d>0?PI:0));line(d*110,110,d*110+f*.5,220,'#6a7a98',22);line(d*110+f*.5,220,d*110+f,320-max(0,sin(t*6+(d>0?PI:0)))*30,'#8fa0bc',20);box(d*110+f-34,312-max(0,sin(t*6+(d>0?PI:0)))*30,80,26,HG2,6)}kyVe(1,'#3a4a70',44,0,{gach:0});kyVe(1,'#a9bccd',30,0,{gach:0});kyVe(1,'#e6eef6',8,0,{gach:0});for(let j=0;j<9;j++){const[u,v]=kyDiem(j/8,0);dot(u,v,11,'#5a6a88')}box(-20,-180,150,86,'#dfe8f2',18);box(-8,-166,126,50,'#0f2f55',12);for(const d of[0,1])box(14+d*62,-154,26,26,'#5ff0c8',5);line(56,-180,56,-226,'#8fa0bc',7);dot(56,-232,12,sin(t*6)>0?HG:HG3);done()};
  if(wh<-.3){camera(960+20*s.t,560,1.0+.04*s.t,-.05);bg('#2b3f78','#6a8fc0');for(let i=0;i<12;i++)box(((i*240-s.t*160)%2880+2880)%2880-500,-200,120,1100,'#ffffff0c');box(-300,900,2600,400,'#1a2850');box(-300,892,2600,14,'#8fc6e0');robo(560+30*s.t,590,.86,s.t,0);robo(1360+30*s.t,590,.86,s.t,1);done();vignette(.26,'#0a1240')}
  else if(cp<-.3){const t=wh+.3,e=seg(wh,.1,1.3,inOut),d=clamp((su+.3)/.4);camera(960,540,lerp(1.05,1.3,seg(t,0,3)),lerp(.05,-.03,seg(t,0,3)));bg('#0f1a40');glow(960,540,1100,mix('#cfeaff','#ff8a9a',d),.55);box(260,140,1400,800,mix('#e6f6ff','#ffd9dc',d),30);for(const q of[-1,1]){const x=960+q*lerp(420,0,e);g.save();fade(.9);at(x,540+q*lerp(20,0,e),q*lerp(.05,0,e));g.save();fade(.35);box(-470,-300,940,600,'#ffffff',14);g.restore();at(0,20,0,1.02);kyVe(1,mix(q>0?'#4a3fd0':'#23288a',HG2,d),20,0);done();done();g.restore()}
    // kính soi của giám định viên
    const kx=lerp(1700,1030,seg(t,1.0,2.4,inOut)),ky=lerp(900,560,seg(t,1.0,2.4,inOut));kinhLup(kx,ky,230,-.5,()=>{bg(mix('#f4fbff','#ffe6e8',d));at(kx+(960-kx)*1.7,ky+(560-ky)*1.7,0,1.74);kyVe(1,mix('#23288a',HG2,d),20,0);done()});if(su>0)for(let i=0;i<3;i++){const k=clamp((su-i*.12)*4);line(300+i*46,250,300+i*46,250+90*k,HG2,20);dot(300+i*46,384,12*k,HG2)}done();vignette(.4,'#050a24')}
  else{const t=cp+.3;camera(900+40*t,580,1.08,.03);bg('#8fc6e0','#d6f2ec');box(-300,880,2600,400,'#5a4a9a');box(-300,872,2600,14,KEM);softShadow(760,884,460,30,.35);box(360,380,800,500,'#dfe8f2',34);box(360,380,800,120,'#b8cadc',34);box(330,340,860,74,'#8fa6c0',22);box(1060,560,130,26,MN,8);box(430,560,220,190,XQ,18);for(let i=0;i<6;i++)dot(470+(i%3)*66,610+floor(i/3)*66,20,[LAM,VG,HG,KEM,KEM,KEM][i]);const q=frac(t*1.1);box(340,404,840*1,12,'#fffbe0');glow(380+780*q,408,200,'#fff6c0',.9);eyes(860,470,28,{gap:3.2,look:[.6,.2],bc:MN});mouth(860,530,60,{smile:.9,c:MN});
    for(let i=0;i<7;i++){const u=t*1.1-i*.5+1.6;if(u<0)continue;const e=clamp(u*1.6);at(lerp(1100,1480+(i%2)*14,outCubic(e)),lerp(620,860-i*13,e),lerp(0,.03*(i%3-1),e));box(-190,-120,380,240,'#ffffff',10);at(0,6,0,.4);kyVe(1,'#23288a',22,0);done();done()}dom(1500,330,.95,{look:[-.2,.8],mood:-.5,smile:-.3,open:.2});done();vignette(.22,'#1a2850')}},
'nguoi-that'(s){const cl=s.hit('The clerk holds'),sees=s.hit('sees that they'),sa=s.hit('and is satisfied');
  if(sees<-.3){const k=seg(cl,-.5,.8,inOut);camera(lerp(1080,960,k),lerp(470,540,k),lerp(1.6,1.05,k),lerp(.05,-.03,k));bg('#143a5c','#1d6a93');for(let i=0;i<9;i++)box(-100+i*260,-200,120,1500,'#ffffff08');line(960,-80,960,60,XQ2,10);path('M820 150C840 40 1080 40 1100 150Z',HG);glow(960,300,760,'#ffe9a0',.75);poly([[830,150],[1090,150],[1500,1100],[420,1100]],'#fff3c02a');
    // hai tờ giấy soi ngược đèn
    const lx=lerp(1080,660,k),e=outBack(clamp((cl+.4)/.5));at(1270,470+8*sin(T*2),.05);box(-300,-210,600,420,'#fff6d8',14);at(0,20,0,.68);kyVe(cl<-.4?clamp((s.t-.1)/1.2):1,'#23288a',20,1);done();done();if(cl>-.4){at(650,470+8*sin(T*2+1)+700*(1-e),-.05);box(-300,-210,600,420,'#f0dcae',14);for(let i=0;i<5;i++)dot(-260+i*130,(i%2?170:-170),14,'#d9bd88');at(0,20,0,.68);kyVe(1,'#5a4a6a',20,0);done();done()}
    nvLung(3,960,940,1.35,{lh:[-300,-240],rh:[300,-240],dau:.05*sin(s.t*2.2)});done();vignette(.34,'#0a1a34')}
  else{const t=sees+.3,g_=sa>0?.05*sin(min(1,sa*1.4)*PI*2):0,nen=sa-.75;camera(960,560,1.1+.03*t,.0);phongNen(-160);denTran(2,96);cayPhong(1760,1160,1.2);
    quay(960,960,1.42,()=>{nhanVien(3,0,-26,1.2,{look:sa<-.2?[.7*sin(t*4),.35]:[0,.1],smile:sa>0?.95:.05,mood:sa>0?.3:-.3,shut:sa>.15&&sa<.6?1:undefined,dy:sa>0?16*sin(clamp(sa/.8)*PI*2):0,lh:[-190,-6],rh:sa>.35?[190,lerp(-6,-170,clamp((sa-.35)/.25)*(nen>-.12?0:1))]:[190,-6]})},{van:3});
    // hai tờ kẹp hai bên mặt, chữ lệch nhau
    for(const q of[0,1]){const x=q?1480:440;at(x,470+6*sin(T*2+q),q?.06:-.06);box(-250,-170,500,340,q?'#fffdf0':'#f0dcae',12);at(0,16,0,.56);kyVe(1,q?'#23288a':'#5a4a6a',24,q?1:0);done();done()}
    if(sees>.1)for(const[x,y,r]of[[330,470,76],[1354,470,96]]){g.save();g.setLineDash([16,12]);g.lineDashOffset=-T*30;ring(x,y,r,HG,9);g.restore()}
    // tờ khai trên quầy: ô năm được đóng dấu
    if(sa>.2){const e=outBack(clamp((sa-.2)/.35));at(960,940+(1-e)*330,-.02);box(-330,-120,660,300,KEM,18);box(-330,-120,660,40,XQ,18);kyVe(0,'#fff',1);at(-120,40,0,.36);kyVe(1,'#23288a',26,1);done();if(nen>0)dauHong(190,30,1.0,{r:-.2});done();const u=nen<0?-380*(1-inCubic(clamp((sa-.45)/.3))):-420*clamp((nen-.12)/.3);if(nen<.4){conDau(1150,940+u,1.5);at(1165,675+u,-.6);tay(0,0,-2.2,2.4,NV[3].da,{mo:.3});done()}shock(1150,970,nen,{r:420,c:HG,dur:.45,w:34})}
    done();vignette(.24,'#0a1d38')}}
});

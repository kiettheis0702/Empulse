// CẢNH 13–22
KZ.enter({'gaia':{type:'iris',x:960,y:560,len:.6},'chin-cay':{type:'wipe',dir:'right',len:.55},'an-do':{type:'zoom',x:1330,y:480,len:.7},'xoa-hut':{type:'push',dir:'up',len:.5},'lo-gi':{type:'wipe',dir:'left',len:.55},'keo-co':{type:'zoom',x:1240,y:560,len:.7},'bep':{type:'zoom',x:960,y:540,len:.6}});
KZ.film({
'gaia'(s){bg('#03241f','#0a4d45','#0e6b52');nebula(['#16a37a','#0b6e8a','#7ad13f'],{seed:8,a:.42});const hx=930,hy=500,w=.52,a=2.5-s.t*w,RX=600,RY=170,k=(sin(a)+1)/2,sau=sin(a)<0,sx=hx+RX*cos(a),sy=hy+30+RY*sin(a),r=lerp(120,205,k),E=250,nang=s.on('nặng gấp',.5,.1);
  camera(960,540,1.0+.06*s.p);saoCong(hx,hy,E,{n:260,seed:12,dx:s.t*10,c:['#ffffff','#d9ffe8','#ffe9b8','#8ff0ff']});
  g.save();g.setLineDash([26,22]);g.beginPath();g.ellipse(hx,hy+30,RX,RY,0,0,TAU);pen('#c8ffd855',6);g.setLineDash([]);g.restore();
  const ve=()=>ngoiSao(sx,sy,r,{m:'vang',look:[cos(a)>0?-.8:.8,sin(a)>0?-.3:.4],smile:.9,open:.15+.12*sin(s.t*2),t:s.t,seed:3});
  if(sau){ve();const gan=clamp(1-abs(sx-hx)/430);if(gan>0){g.save();fade(gan);const an=atan2(sy-hy,sx-hx);ring(hx,hy,205,'#ffd84a',30*gan,an-1.9*gan,an+1.9*gan);ring(hx,hy,205,'#fff6b8',12*gan,an-1.7*gan,an+1.7*gan);ring(hx,hy,150,'#ffb01f',12*gan,an+PI-1.2*gan,an+PI+1.2*gan);g.restore()}}
  dot(hx,hy,126,'#02110f88');hoDen(hx,hy,118,{dia:0,t:s.t});if(!sau)ve();
  // mười Mặt Trời đếm khối lượng
  if(nang>0)for(let i=0;i<10;i++){const q=outBack(clamp((s.t-s.at('nặng gấp')-i*.09)/.35));if(q>0)at(470+i*102,150+10*sin(s.t*3+i),0,q),ngoiSao(0,0,34,{m:'vang',hao:.3,seed:i,t:s.t,smile:.6}),done()}
  callout(420,900,hx-70,hy+100,'GAIA BH1',{p:s.on('một hố đen',.6,.1),size:52,b:'#06392f'});rock(1850,980,150,{seed:3,c:'#0b3a34'});done();vignette(.35,'#021512')},

'gaia-khoe'(s){const v=s.on('nguyên vẹn',.45,.15),toa=s.on('tỏa sáng',.45,.15),vay=s.on('chẳng bị hút',.5,.15),z1=s.on('nguyên vẹn',.6,.35,inOut)*(1-s.on('chẳng bị hút',.6,.3,inOut)),hx=1540,hy=420,sx=600,sy=570;
  camera(lerp(960,690,z1),lerp(540,560,z1),lerp(1,1.38,z1));bg('#0e5a4c','#1b9a72','#b8e86a');nebula(['#27c08a','#e8ff8a','#0b8a8a'],{seed:4,a:.4});stars({n:90,seed:6});
  saoCong(hx,hy,150,{n:110,seed:3});rays(sx,sy,{c:'#fff6b8',a:.12+.22*toa,n:14});for(let i=0;i<3;i++){const q=frac(s.t*.55+i/3);if(toa>0){g.save();fade(toa*.5*(1-q));ring(sx,sy,320+520*q,'#fff6b8',26*(1-q)+4);g.restore()}}
  hoDen(hx,hy,128,{dia:0,t:s.t});for(let k=0;k<3;k++){const q=frac(s.t*.4+k/3);g.save();fade(sin(q*PI));path2(()=>{const a=hx+110+70*q,b=hy-110-100*q,c=20+20*q;g.moveTo(a,b);g.lineTo(a+c,b);g.lineTo(a,b+c);g.lineTo(a+c,b+c)},'#ffffff',6);g.restore()}
  // thước dây: Trái Đất chạy kéo đầu thước sang tận hố đen
  const th=s.on('cách nhau',1.1,.25,inOut),x0=sx+40,x1=lerp(x0+30,hx,th);if(th>0){line(x0,195,x1,195,'#ffffff',9);line(x0,165,x0,225,'#ffffff',9);for(let i=1;i<12;i++){const x=x0+i*80;if(x<x1)line(x,195,x,i%2?212:222,'#ffffff',5)}line(x1,165,x1,225,'#ffffff',9);if(th>.6)tag(1070,92,'CỠ TRÁI ĐẤT–MẶT TRỜI',{p:(th-.6)/.4,size:50,b:'#0b3f38'})}
  const b=.5+.5*sin(s.t*3),R=270+16*toa*abs(sin(s.t*4));softShadow(sx,sy+400,260,26,.25);for(const d of[-1,1]){limb(sx+d*90,sy+235,sx+d*(120+10*b),sy+385,80,80,-d*.4,'#c4541a',26);path(`M${sx+d*(120+10*b)-34} ${sy+400}q0-34 34-34q46 0 56 34z`,'#ff4f6d')}
  ngoiSao(sx,sy,R,{m:'vang',look:vay>.3?[.9,-.2]:v>.3?[-.9,.2]:[.8,-.4],smile:1,open:v>.3?.35:.1,t:s.t,bep:.06*sin(s.t*3),seed:2,hao:1+.4*toa,my:toa>.02?r=>{const y=lerp(-r*1.6,-r*.06,outBack(toa));for(const d of[-1,1]){path2(()=>g.roundRect(d*r*.3-r*.24,y-r*.15,r*.48,r*.32,r*.1),'#1b0b3a');line(d*r*.3-r*.12,y+r*.06,d*r*.3-r*.02,y-r*.08,'#8fe9ff',r*.045)}line(-r*.1,y-r*.06,r*.1,y-r*.06,'#1b0b3a',r*.06)}:0});
  // gương cầm tay trái
  const gx=lerp(sx-300,sx-415,v),gy=lerp(sy+170,sy-10,v);limb(sx-225,sy+70,gx,gy+70,110,110,1,'#ff9a2a',30);if(v>.05){at(gx,gy,-.12,v);box(-12,60,24,90,'#7a4dff',10);oval(0,0,84,104,'#7a4dff');oval(0,0,66,86,'#c8f4ff');clip(()=>g.ellipse(0,0,66,86,0,0,TAU),()=>{ngoiSao(8,16,58,{m:'vang',smile:1,open:.3,t:s.t,hao:0,look:[.8,0]});poly([[-60,60],[-10,-100],[16,-100],[-34,80]],'#ffffff66')});done()}dot(gx,gy+72,24,'#ffe88f');
  const wx=lerp(sx+290,sx+400,vay),wy=lerp(sy+150,sy-150,vay)+(vay?26*sin(s.t*12):0);limb(sx+225,sy+70,wx,wy,130,130,-1,'#ff9a2a',30);dot(wx,wy,26,'#ffe88f');
  for(let i=0;i<5;i++){const q=s.hit('nguyên vẹn')-i*.14;if(q>0)spark(sx+[-250,-60,190,250,40][i],sy+[-230,-310,-250,120,300][i],34*(.6+.4*sin(s.t*6+i))*min(1,q*4),'#ffffff')}
  const chay=clamp(th),ex=th>0&&th<1?x1-10:lerp(x1-10,1180,s.on('Vậy mà',.7,.1)),ey=th<1?285-14*abs(sin(s.t*14))*(th>0):lerp(285,880,s.on('Vậy mà',.7,.1));traiDat(lerp(720,ex,smooth(s.t/.4)),lerp(330,ey,smooth(s.t/.4)),84,{look:[th>0&&th<1?.9:-.7,vay>.3?-.5:0],smile:.7,open:th>0&&th<1?.4:.1,spin:.2});
  rock(1880,1040,170,{seed:7,c:'#0e4a44'});rock(-10,1060,140,{seed:5,c:'#0e4a44'});rock(1420,1110,150,{seed:9,c:'#15604f'});done()},

'chin-cay'(s){bg('#3b1a6e','#c43f7f','#ff9a4a','#ffd97a');glow(420,560,520,'#ffe88f',.6);dot(420,600,120,'#fff0b0');const lai=s.on('Khi lại quá gần',.4),v=s.on('phải vào trong',1,.1,outCubic),cua=s.at('cuốc xe ôm'),hx=1240,hy=330,chay=min(s.t,cua+.45),px=chay*620-(s.t>cua?0:0);
  clouds(5,{c:'#ffb38a',y0:80,y1:300,a:.6});g.save();g.translate(-px*.12%(W/2),0);city(800,{c:'#8a2f7a',win:'#ffe08a',h:430,seed:3,lit:.4,n:32});g.restore();for(let i=0;i<14;i++){const x=((i*250-px*.35)%3500+3500)%3500-300,h=190+200*rand(i+4);box(x,870-h,200,h+60,i%2?'#4a1f66':'#5e2572',6);box(x+150,870-h,50,h+60,'#35134f');for(let r=0;r<4;r++)for(let q=0;q<3;q++)if(rand(i*9+r*3+q)<.6)box(x+22+q*42,890-h+r*46,20,26,'#ffd978',3);if(i%3===0)bonNuoc(x+80,840-h-40,.45)}
  // vòng 9 km
  const R=lerp(0,560,v),nh=.6+.4*sin(s.t*5);if(v>0){g.save();fade(.22+.1*nh);dot(hx,hy,R,'#ff2f4f');g.restore();g.setLineDash([34,22]);g.lineDashOffset=-s.t*60;ring(hx,hy,R,'#ff3f5e',12);ring(hx,hy,R,'#ffd9d0',4);g.setLineDash([]);g.lineDashOffset=0}
  saoCong(hx,hy,90,{n:0});for(let i=0;i<9;i++){const a=i/9*TAU+s.t*.8;ring(hx,hy,86+12*(i%3),'#ffe0b0',5,a,a+.35)}hoDen(hx,hy,48,{dia:0});if(lai)shock(hx,hy,s.hit('quá gần'),{r:380,c:'#ffd9d0',w:26});
  if(v>.4){line(hx,hy,hx-R*cos(.38),hy+R*sin(.38)*.0,'#ffffff',6);}
  // trong vòng: rơi xoắn vào; ngoài vòng: con diều vẫn bay vòng yên ổn
  if(v>.9){for(let i=0;i<5;i++){const q=frac(s.t*.3+i*.2),rr=R*.92*pow(1-q,.8)+20,a=i*2.4+4.2*q/(1.05-q*.8),n=[5,0,3,6,1][i];at(hx+cos(a)*rr,hy+sin(a)*rr*.8,a*1.5,lerp(.85,.1,q*q));_vatHut[n](1);done()}}
  if(v>.4)tag(hx-300,hy-52,'9 km',{p:(v-.4)/.6,size:62,b:'#c4183f'});
  // đường phố
  box(-50,870,W+100,260,'#3a2258');box(-50,870,W+100,16,'#ffb36b');for(let i=0;i<9;i++)box(((i*300-px)%2700+2700)%2700-300,985,150,14,'#ffd978',6);
  // vạch dừng + xe ôm: phanh đúng mép vòng đỏ
  const ph=clamp((s.t-cua+.35)/.5),bx=lerp(420,560,smooth(s.t/2.5))+0,nghieng=ph>0?.12*exp(-max(0,s.t-cua)*4)*1:0,ry=960+3*sin(s.t*30)*(1-ph);const vx=lerp(2300,770,clamp((s.t-cua+1.3)/1.5));poly([[vx,872],[vx+46,872],[vx-20,1080],[vx-80,1080]],'#ff3f5e');
  softShadow(bx,ry+4,230,20,.4);at(bx,ry,nghieng);xeMay(0,0,1.75,{c:'#2ec4b6',t:min(s.t,cua+.2),v:1,khoi:1});tay(26,-245,.78,{chan:0,look:[.8,-.2],mood:ph>.3?.9:-.4,smile:ph>.3?-.4:.6,open:ph>.3?.35:0,lh:[60,40],rh:[126,8],san:0,hat(){path('M-112-70C-112-168 112-168 112-70Z','#ffd23f');box(-118,-84,250,18,'#e09d1c',10)}});done();
  at(bx-150,ry-322,nghieng);dom(0,0,.98,{fly:0,look:[.8,ph>.3?-.5:0],lh:[40,70],rh:[86,64],open:ph>.3?.8:.1,smile:ph>.3?-.2:.8,mood:ph>.3?1:0,glow:.5,hat(){path('M-84-66C-88-150 88-150 84-66Z','#ff4f5e');box(-88,-78,184,18,'#fff',9)}});done();
  if(ph>0)puff(bx-110,ry-6,s.t-cua+.3,{r:150,c:'#ffd9b0'});leafy(1900,1130,1.1,-.4,{a:'#2a1046',b:'#5a1f6e'})},

'soi-mi'(s){bg('#1a0633','#5a0f5e','#c4283f');nebula(['#ff4b2f','#7a1fd1','#ff8a3d'],{seed:11,a:.5});const hx=1330,hy=480,kt=s.at('kéo thành sợi'),k=clamp((s.t-kt+.35)/1.6),lo=s.on('lỡ bước',.7,.2),R=150;saoCong(hx,hy,320,{n:200,seed:14});
  const N=70,sx=lerp(200,430,lo)+16*sin(s.t*2),sy=lerp(430,470,lo),P=q=>{const e=q*q*(3-2*q),a=lerp(PI,PI+TAU*1.12,pow(q,1.4)),rr=lerp(hypot(sx-hx,(sy-hy)/.55),R*2.35,1-pow(1-q,1.9));return[hx+cos(a)*rr,hy+sin(a)*rr*.55+lerp((sy-hy),0,min(1,q*3))]};
  const ve=(tu,den)=>{const tone=[['#7d1440',1.25],['#f0531f',1],['#ff9a2a',.72],['#ffe06a',.42],['#fff8d0',.16]];for(const[c,w0]of tone){g.beginPath();const L=[],Rr=[];for(let i=tu;i<=den;i++){const q=i/N;if(q>k)break;const p=P(q),p2=P(min(1,q+.01)),a=atan2(p2[1]-p[1],p2[0]-p[0])+PI/2,w=(lerp(150,34,pow(q,.55))*(1-.12*k)*(1-.3*(1-q)*clamp((s.t-kt-1.1)/1.8))+11*sin(q*30-s.t*11))*w0*min(1,(k-q)*6+.02)*min(1,(1-q)*5);L.push([p[0]+cos(a)*w,p[1]+sin(a)*w]);Rr.push([p[0]-cos(a)*w,p[1]-sin(a)*w])}if(L.length>2){[...L,...Rr.reverse()].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();fill(c)}}};
  // phần sau lưng hố đen vẽ trước
  const cut=[0,.44,.8,1].map(q=>round(q*N));const qd=smooth((k-.5)/.5);if(qd<1)hoDen(hx,hy,R,{dia:0});if(qd>0){g.save();if(qd<1){g.beginPath();g.moveTo(hx,hy);g.arc(hx,hy,1500,-.35,-.35+TAU*qd);g.closePath();g.clip()}hoDen(hx,hy,R,{inc:76,t:s.t,sp:1.4});g.restore()}
  if(k>.02){ve(cut[0],cut[1]);if(k>.44)ve(cut[1],cut[2]);dot(hx,hy-6,0,'#000');if(k>.79)ve(cut[2],cut[3])}
  const keo=k>0?.5*smooth(k*1.6):0;at(sx-60*k,sy,-.05*sin(s.t*9)*(lo)+.02,1);g.scale(1+keo*.55,1-keo*.42);ngoiSao(0,0,205*(1-.12*k)*(1-.42*clamp((s.t-kt-1.1)/1.8)),{m:'cam',look:[.9,.1],mood:1,tron:.8+.3*smooth(k*2)+.12*sin(s.t*14),shut:0,t:s.t*2,seed:5});for(const d of[-1,1])limb(d*190,50,d*250-(70*k),-70+22*sin(s.t*15+d),80,80,-d,'#d6283a',22);done();
  for(let i=0;i<18;i++){const q=frac(rand(i)+s.t*.35);if(q<k){const p=P(q);dot(p[0]+(rand(i*3)-.5)*220*(1-q),p[1]+(rand(i*5)-.5)*190*(1-q),5+9*rand(i),'#ffd84a')}}
  rock(1840,1010,170,{seed:4,c:'#3a0a3f'});rock(960,1100,130,{seed:6,c:'#2e0838'});vignette(.35,'#12031f')},

'an-do'(s){// quán phở vũ trụ
  bg('#0f8a86','#14b39a');for(let x=0;x<14;x++)for(let y=0;y<6;y++)if((x+y)%2)box(x*150-60,y*118-20,150,118,'#0c7c7a');box(-50,640,W+100,24,'#ffd23f');for(let i=0;i<3;i++){const x=300+i*660;line(x,-20,x,70,'#083f48',8);path2(()=>{g.moveTo(x-110,140);g.quadraticCurveTo(x,20,x+110,140)},'#ff5d5d');glow(x,190,190,'#ffe88f',.4)}
  const hx=930,hy=500,R=240,ph=s.on('chỉ nuốt',.4,.2),va=s.at('văng tung tóe'),v=clamp((s.t-va+.2)/.5),an=s.t<va?1:1-smooth((s.t-va-.6)/.6),nh=abs(sin(s.t*7.5)),zz=s.on('rất bừa',.7,.2,inOut)*(1-inOut((s.t-s.at('chỉ nuốt')+.6)/.6));
  const M=[hx,hy+92];
  camera(...[[960,540],[930,560]].reduce((a,b)=>a.map((v,i)=>lerp(v,b[i],zz))),1+.32*zz);
  // hố đen có mặt, đeo yếm
  glow(hx,hy,R*1.7,'#ff8a1c',.55);const B=1+.03*sin(s.t*7.5);at(hx,hy,.03*sin(s.t*5),B,2-B);for(let i=0;i<3;i++)ring(0,0,R+16+i*17,['#fff0a0','#ff9a2a','#e0402a'][i],17);dot(0,0,R+4,'#0a0414');g.save();fade(.6);oval(-R*.42,-R*.55,60,26,'#3a2458',-.7);g.restore();
  eyes(0,-66,50,{gap:2.7,look:s.t>va?[.5,.4]:[-.6,.7],mood:s.t>va+.3?.8:0,shut:blink(s.t,2)});for(const d of[-1,1])oval(d*150,30,30,18,'#ff5d7388');const mo=s.t<va?.45+.5*nh:.9;at(0,58);path2(()=>g.ellipse(0,34,96,lerp(14,72,mo),0,0,TAU),'#ff4f3d');path2(()=>g.ellipse(0,34,80,lerp(6,56,mo),0,0,TAU),'#7d1020');oval(0,34+36*mo,44,18*mo,'#ff8a8a');done();
  path2(()=>{g.moveTo(-170,176);g.quadraticCurveTo(0,250,170,176);g.lineTo(150,372);g.quadraticCurveTo(0,420,-150,372);g.closePath()},'#ffffff');for(let i=0;i<4;i++)curve(-160+i*3,226+i*42,0,284+i*42,160-i*3,226+i*42,'#ff8fa8',8);sao5(0,306,46,'#ffd23f');for(let i=0;i<9;i++)dot(-120+rand(i)*240,230+rand(i*3)*120,8+15*rand(i*7),'#ff9a2a');done();
  // sợi sao từ bát bên trái bay vào miệng
  if(an>0)for(let i=0;i<6;i++){g.beginPath();for(let q=0;q<=20;q++){const k=q/20,p=quad([330+i*22,850],[430+i*34,470+i*20],[M[0]-34+i*13,M[1]+10],k);const y=p[1]+20*sin(k*9-s.t*11+i)*sin(k*PI);q?g.lineTo(p[0],y):g.moveTo(p[0],y)}g.save();fade(an);pen(['#ff8a1c','#ffbe3a','#ffe06a','#ff6a2a','#ffd23f','#ffb347'][i],19);g.restore()}
  if(an>0)for(let i=0;i<12;i++){const q=frac(s.t*(.9+.4*rand(i))+rand(i*3)),a=-2.6+rand(i*5)*2.2,d=60+330*q;g.save();dot(M[0]+cos(a)*d,M[1]+sin(a)*d*.8+260*q*q,(12+18*rand(i))*(1-q*q)*an,i%2?'#ff9a2a':'#ffd23f');g.restore()}
  const tv0=s.t-va+.1;
  // tay cầm đũa
  limb(hx+236,hy+70,1290,760+30*nh,190,190,-1,'#1a0f30',44);line(1290,760+30*nh,1110,560+30*nh,'#d98a48',13);line(1300,740+30*nh,1140,540+30*nh,'#ffb061',13);dot(1290,760+30*nh,36,'#1a0f30');
  // bàn + bát sao
  box(-50,880,W+100,240,'#d93a50');box(-50,880,W+100,26,'#ff7a80');softShadow(400,910,250,24,.4);oval(400,800,215,54,'#ffe88f');for(let i=0;i<9;i++)curve(230+i*36,806,260+i*36,760-20*(i%2),300+i*34,806,['#ff8a1c','#ffbe3a','#ff6a2a'][i%3],18);path('M178 800C190 880 270 920 320 926H480C530 920 610 880 622 800Q400 880 178 800Z','#ffffff');path('M470 850C560 846 610 826 622 800C610 880 530 920 480 926H410C450 906 470 880 470 850Z','#c9dbf5');curve(196,840,400,914,604,840,'#3f7bff',10);
  // Tẩy ló lên sau bàn, dòm ống nhòm rồi ghi sổ: ngôi sao vơi dần tới một nửa
  const lo2=s.on('Có lần',.5,.15,outBack),voi=.5*s.on('chỉ nuốt',1.1,.1,inOut),di=tv0>0?inCubic(tv0/.5):0;if(lo2>0){const X=1610+700*di,Y=lerp(520,300,lo2)-200*di,q=1-voi;g.save();fade(lo2);dot(X,Y,176,'#083f48');g.setLineDash([24,18]);ring(X,Y,150,'#ffe88f',7);g.setLineDash([]);clip(()=>g.rect(X-300,Y-300+600*0,300+300*(1-2*voi),600),()=>ngoiSao(X,Y,138,{m:'cam',look:[-.8,.3],mood:1,smile:-.5,tron:.6,t:s.t,shut:0,hao:.2}));line(X+300*(1-2*voi),Y-150,X+300*(1-2*voi),Y+150,voi>.02&&voi<.5?'#ffffff':'#ffffff00',8);g.restore();
    const ty=lerp(1080,800,lo2);if(tv0<.1){tay(1600,ty,1.25,{dir:-1,look:[.6,-.6],mood:-.3,smile:.5,chan:0,san:0,lh:[-60,70],rh:[80,66]});box(1510,ty+50,180,120,'#ffd23f',10);box(1522,ty+62,156,96,'#fff8e8',6);for(let i=0;i<3;i++)line(1540,ty+84+i*26,lerp(1540,1650,clamp(s.hit('chỉ nuốt')*1.4-i*.4)),ty+84+i*26,'#c4283a',7)}}
  if(lo2>0&&tv0<.1)box(1350,880,620,240,'#d93a50'),box(1350,880,620,26,'#ff7a80');
  done();if(ph&&tv0<0)tag(400,985,'NUỐT ≈ MỘT NỬA',{p:ph,size:46,b:'#1b0b3a'});
  // nửa kia văng ra, đập vào ống kính
  const tv=s.t-va+.1;if(tv>0){for(let i=0;i<44;i++){const a=-2.7+rand(i+2)*2.9+(i%4?0:2.6),q=tv/(.5+.5*rand(i)),d=1500*rand(i*3+1)*outCubic(q)+100*q,sz=(24+58*rand(i*7))*min(1,q*2);if(q<3.2){const X=hx+40+cos(a)*d,Y=M[1]+sin(a)*d*.75+120*q*q;dot(X+sz*.12,Y+sz*.14,sz,'#c4481a');dot(X,Y,sz,i%3?'#ff8a1c':'#ffbe3a');dot(X-sz*.3,Y-sz*.34,sz*.26,'#fff3c0')}}
    for(let i=0;i<7;i++){const q=tv-.18-i*.1;if(q<=0)continue;const x=[1560,180,1730,1300,560,1480,90][i],y=[230,260,640,120,130,480,560][i]+max(0,q-.4)*46,z=[150,120,125,85,90,70,85][i]*outBack(q*5);blob(x,y+10,z*1.06,'#c4481a',{seed:i,amp:.2,t:0});blob(x,y,z,'#ff9a2a',{seed:i,amp:.2,t:0});box(x-z*.16,y,z*.32,z*(1.1+q*.7),'#ff9a2a',z*.16);dot(x-z*.3,y-z*.3,z*.2,'#fff3c0')}
    tag(400,985,'NUỐT ≈ MỘT NỬA',{p:1,size:46,b:'#1b0b3a'});if(tv>.5)tag(1440,985,'PHẦN CÒN LẠI',{p:min(1,(tv-.5)*3),size:46,b:'#1b0b3a'})}},

'xoa-hut'(s){sanThuong('trua');phoiDo(-60,230,430,130);chauCay(110,930,1.25);chauCay(1850,960,1.4,1);const v=s.at('vung tay'),x1=clamp((s.t-s.at('chữ hút')+.35)/.9),x2=clamp((s.t-s.at('đi chỗ khác')+.05)/.95),gh=clamp((s.t-s.at('nó kéo')+.1)/1.1),qd=clamp((s.t-s.at('Viết lại')+.1)/1.8);
  const nhay=clamp((s.t-s.at('chữ hút')+.95)/.62);bang(BX,BY,BS,()=>{at(330,0);hinhLo();if(x2<1)hinhVoi(1,x2);vetLau(-220,-170,440,220,x2,5);if(qd>0)hinhQuyDao(qd,s.t);done();chuBang('lo');chuBang('den');chuBang('mai');chuBang('hut',{xoa:nhay>.5?max(x1,.001):0});g.save();fade(gh>0?.35:1);vetLau(-560,CHU.hut[2],600,90,x1,2);g.restore();if(gh>0)chuBang('hut',{moi:1,ghi:gh})});
  // Tẩy: rình → lao ngang xóa chữ → vọt lên xóa vòi → đáp xuống
  const A=[400,900],P1=tuBang(-560+640*x1,66+14*sin(x1*PI*6)),P2=tuBang(330+170*sin(x2*PI*5),lerp(-300,-10,x2)),E=[1190,905],xg=clamp((s.t-s.at('đi chỗ khác')+.35)/.3),vv=clamp((s.t-s.at('Viết lại'))/.6);
  let X=lerp(A[0],P1[0],pow(nhay,3.5)),Y=lerp(A[1],P1[1],smooth(nhay))-160*sin(nhay*PI),rt=.0;if(x1>0&&x1<1)rt=.16*sin(x1*20);if(xg>0){X=lerp(X,P2[0],smooth(xg));Y=lerp(Y,P2[1],smooth(xg))}if(vv>0){X=lerp(P2[0],E[0],smooth(vv));Y=lerp(P2[1],E[1],smooth(vv))-140*sin(vv*PI)}
  const lam=(x1>0&&x1<1)||(x2>0&&x2<1);for(let i=0;i<6;i++){puff(tuBang(-460+i*100,56)[0],tuBang(0,52)[1],s.t-s.at('chữ hút')+.3-i*.14,{r:62,c:'#e6f6ef',seed:i,rise:10})}for(let i=0;i<4;i++)puff(tuBang(330+(i%2?120:-120),0)[0],tuBang(0,-240+i*70)[1],s.t-s.at('đi chỗ khác')-i*.22,{r:150,c:'#e6f6ef',seed:i+9,rise:40});
  // Đom cổ vũ rồi viết chữ mới
  const tip=tuBang(-560+measure(CHU.hut[1],58)*gh,56),dv=gh>0&&gh<1,dx=1690,dy=690-60*smooth((s.t-s.at('Viết lại'))/.5);
  dom(dx,dy,1.15,{dir:-1,look:[.7,.1],open:lam?.7:.2,smile:1,lh:lam?[-80,-70+20*sin(s.t*16)]:[-86,50],rh:dv?[96,-40+30*sin(s.t*8)]:lam?[80,-70+20*sin(s.t*16+2)]:[86,50],glow:lam?.9:.6});if(gh>0&&gh<1)phanVien(tip[0]+24,tip[1]-30+5*sin(s.t*34),1,.55);
  tay(X,Y,lerp(1.12,.86,smooth(nhay)*(1-smooth(vv))),{chan:lam?0:1,rot:rt,look:lam?[.6,-.5]:vv>=1?[.6,-.6]:[.6,-.7],mood:nhay>0&&vv<1?-1:-.2,smile:.9,open:lam?.4:0,lh:lam?[-140,-60]:vv>=1?[-128,40]:[-150,26],rh:lam?[150,-70+30*sin(s.t*20)]:vv>=1?[128,40]:[150,-10+16*sin(s.t*9)],bui:lam||vv>0?1:.5,san:nhay<=0||vv>=1,buoc:lam?s.t*3:0});leafy(-20,1120,1.25,.5,{a:'#0f6b5a',b:'#1f9a6c'})},

'lo-gi'(s){// xưởng: tấm vải vũ trụ căng trên khung thêu
  bg('#ffcf5a','#ffe9a0');for(let i=0;i<9;i++)box(i*240-40,0,120,760,'#ffd978');box(-50,760,W+100,400,'#e0764a');box(-50,760,W+100,22,'#ffab73');for(let i=-8;i<=8;i++)line(960+i*160,782,960+i*330,1090,'#b9572f',5);
  box(70,130,300,24,'#a4551f',6);box(70,330,300,24,'#a4551f',6);moon(140,82,46);sphere(236,90,38,'#ff8a5c');sphere(316,96,32,'#35d6a8');for(let i=0;i<4;i++)box(96+i*62,[220,200,234,210][i],50,[110,130,96,120][i],['#ff5d73','#3f7bff','#8a6cff','#2ec4b6'][i],10);at(1690,150);ring(0,60,86,'#7a3b1c',16);dot(0,60,78,'#fff8e8');line(0,60,0,8,'#2a1746',8);line(0,60,36,80,'#2a1746',8);done();
  const kh=s.at('khoét thủng'),k=outBack(clamp((s.t-kh+.12)/.4)),nn=s.at('nặng hơn'),keo=clamp((s.t-s.at('còn thứ này')+.2)/1.2),roi=clamp((s.t-nn+.1)/.3),cx=960,cy=430,rung=6*exp(-max(0,s.t-nn-.15)*5)*sin(s.t*60)*(s.t>nn+.15);
  camera(960,540+rung,1);softShadow(cx,850,640,30,.3);for(const d of[-1,1]){line(cx+d*560,760,cx+d*640,960,'#7a3b1c',34)}box(cx-650,60,1300,760,'#b9572f',22);box(cx-650,60,1300,30,'#f08a4a',16);
  clip(()=>g.roundRect(cx-600,110,1200,660,10),()=>{bg('#0a0c3f','#1f1a78','#4a1f96');glow(cx-300,250,380,'#ff4f9a',.35);glow(cx+330,600,420,'#1fa0ff',.35);const S=90+90*keo;for(let i=0;i<150;i++){const x=cx-600+rand(i)*1200,y=110+rand(i*3)*660,d=hypot(x-cx,y-cy),u=k*34*exp(-d*d/60000);dot(x+(x-cx)/(d||1)*u,y+(y-cy)/(d||1)*u+keo*70*exp(-d*d/90000),1.5+3*rand(i*7),i%4?'#ffffff':'#ffe88f')}
    for(let i=-5;i<=5;i++){for(const h of[0,1]){g.beginPath();for(let q=0;q<=30;q++){let x=h?cx-600+q*40:cx+i*120,y=h?cy+i*110:110+q*22;const d=hypot(x-cx,y-cy)||1,u=k*46*exp(-d*d/52000),L=keo*110*exp(-pow(x-cx,2)/70000)*clamp((y-110)/300);x+=(x-cx)/d*u;y+=(y-cy)/d*u+L*(1-clamp((y-560)/210));q?g.lineTo(x,y):g.moveTo(x,y)}pen('#8f8aff55',4)}}});
  // cái kéo chạy theo đường cắt
  if(k<.6){const c=clamp((s.t-.45)/(kh-.6)),a=-PI/2+c*TAU,X=cx+cos(a)*168,Y=cy+sin(a)*168;g.setLineDash([20,16]);ring(cx,cy,168,'#ffffff66',5);g.setLineDash([]);if(c>0)ring(cx,cy,168,'#ffe88f',11,-PI/2,a);const mo=.32+.26*sin(s.t*16);at(X,Y,a+PI);for(const d of[-1,1]){at(0,0,d*mo);path2(()=>{g.moveTo(-9,20);g.lineTo(0,-92);g.lineTo(11,20);g.closePath()},'#dfe6ff');ring(d*14,62,30,'#ff4f6d',15);line(0,14,d*9,40,'#ff4f6d',15);done()}dot(0,12,9,'#5b5488');done();const bp=.5+.5*sin(s.t*4);glow(cx,cy,150*bp+60,'#ffe88f',.25)}
  // lỗ thủng + Đom thò đầu
  if(k>.01){const R=175*k,pts=Array.from({length:22},(_,i)=>{const a=i/22*TAU,r=R*(i%2?1.12:.94)*(1+.05*sin(i*3+s.t*3));return[cx+cos(a)*r,cy+sin(a)*r+30*keo]});for(let i=0;i<22;i+=2){const p=pts[i],q=pts[i+1],n=pts[(i+2)%22];poly([p,[lerp(cx,q[0],1.26),lerp(cy+30*keo,q[1],1.26)],n],'#6a5ae0')}poly(pts,'#fff3d0');clip(()=>poly2(pts),()=>{bg('#ffe9a0','#ffcf5a');for(let i=0;i<5;i++)box(cx-200+i*90,cy-220,44,460,'#ffd978');
      const nh=outBack(clamp((s.t-kh-.12)/.45));dom(cx,cy+lerp(330,64,nh)+30*keo,1.5,{look:keo>0?[0,.9]:[sin(s.t*2.2),sin(s.t*3)*.3],open:keo>.2?.3:.5,mood:keo>.2?.8:0,smile:keo>.2?-.2:.8,lh:[-60,60],rh:[60,60],glow:.6,fly:.3})})}
  // kéo ra quả cầu đen
  if(keo>0){const gx=cx,gy=lerp(cy+120,610,smooth(keo))+lerp(0,250,inCubic(roi)),rr=lerp(20,112,smooth(keo));for(const d of[-1,1]){const X=cx+d*70,Y=cy+110+30*keo;curve(X,Y,X+d*46,(Y+gy)/2,gx+d*rr*.86,gy-rr*.45,d>0?'#143a66':'#1c4e80',26);dot(gx+d*rr*.86,gy-rr*.45,24,'#ffd9a0')}glow(gx,gy,rr*1.8,'#ff8a1c',.35);hoDen(gx,gy,rr,{dia:0,vien:1.2});if(roi<1)for(let i=0;i<3;i++)path(`M${gx-150-i*20} ${gy-60+i*50}q-14 24 0 40q14-16 0-40`,'#7fe0ff');
    if(s.t>nn+.15){const q=min(1,(s.t-nn-.15)*5);for(let i=0;i<8;i++){const a=PI*(.02+.96*i/7),L=q*(90+80*rand(i));netPhan([[gx+cos(a)*rr*.8,960+sin(a)*10],[gx+cos(a)*(rr+L*.6),968+sin(a)*L*.28],[gx+cos(a+.12)*(rr+L*1.4),976+sin(a)*L*.42]],q,{c:'#a8482a',w:9})}puff(gx-130,950,s.t-nn-.15,{r:150,c:'#ffe6c0'});puff(gx+130,950,s.t-nn-.15,{r:150,c:'#ffe6c0',seed:8})}}
  done();const tw=s.on('phải rỗng',.4);tay(1690,870,1.35,{dir:-1,look:[.8,keo>.5?.4:-.4],mood:keo>.6?.9:-.5,smile:keo>.6?-.2:.4,open:roi>.5?.6:0,lh:[-150,26],rh:tw?[130,-60+10*sin(s.t*8)]:[150,26],rot:roi>=1?.05*sin(s.t*30)*exp(-(s.t-nn)*3):0});at(250,1000);path('M-90-110H90L70 80H-70Z','#3f7bff');path('M20-110H90L70 80H30Z','#2a57c4');for(let i=0;i<4;i++)at(-50+i*34,-110,-.2+i*.13),box(-8,-120,16,130,['#ffd23f','#ff5d73','#2ec4b6','#ffffff'][i],7),done();done()},

'sao-lon'(s){bg('#0a1a8f','#1c5fe8','#5ad0ff');nebula(['#38a0ff','#7a4dff','#8ff0ff'],{seed:10,a:.5});stars({n:130,seed:15});const k=s.on('khổng lồ',.8,.35,outBack),x=lerp(2300,1240,inOut((s.t+.25)/1.9)),R=lerp(430,520,k),T2=s.on('hai mươi',.4,.1);rays(x,560,{c:'#ffffff',a:.12,n:18});
  // khí quanh sao
  for(let i=0;i<4;i++){g.save();fade(.3);ring(x,560,R*1.28+i*52+14*sin(s.t*1.5+i),'#c8f4ff',10-2*i);g.restore()}
  ngoiSao(x,560,R,{m:'lam',t:s.t,look:[-.85,s.t>s.at('Mặt Trời')-.3?.35:.05],mood:-.9,smile:.55,open:k>.5&&s.t<s.at('nặng cỡ')?.25+.2*abs(sin(s.t*8)):0,seed:6,hao:.8});
  // vương miện lửa
  for(let i=0;i<9;i++){const a=-PI/2-.62+i*.155;at(x+cos(a)*R*.99,560+sin(a)*R*.99,a+PI/2,1.35*k+.25);flame(0,14,1+.35*(i%2),{c:['#1b3fd0','#59c3ff','#ffffff'],seed:i,t:s.t});done()}
  // Mặt Trời tí hon nhảy cẫng
  const ss=s.at('Mặt Trời'),nh=abs(sin(s.t*4.2))*36,xx=300,yy=800-nh;softShadow(xx,900,90,14,.3);ngoiSao(xx,yy,72,{m:'vang',look:[.9,-.5],smile:.2,open:.35,mood:.7,t:s.t,bep:nh<5?.5:0,seed:1});
  // cân nặng: chồng 20 mặt trời
  if(T2>0)for(let i=0;i<20;i++){const q=outBack(clamp((s.t-s.at('hai mươi')+.2-i*.045)/.3)),c=i%5,r=floor(i/5);if(q>0)at(180+c*92,470-r*92,0,q),ngoiSao(0,0,36,{m:'vang',hao:.25,seed:i,t:s.t,mat:1}),done()}
  path('M-60 1140V960Q160 880 420 900Q700 930 860 1010Q1200 1060 1980 1000V1140Z','#0a1a6e');path('M-60 960Q160 880 420 900Q700 930 860 1010L850 1024Q690 950 420 922Q160 904-60 986Z','#4a8fff');for(let i=0;i<7;i++)oval(60+i*120,990+20*(i%2),34+20*rand(i),9,'#081455')},

'keo-co'(s){bg('#3a0a5e','#8a1f86','#ff5f7a');nebula(['#ff4f9a','#5a1fd1','#ff9a5a'],{seed:13,a:.45});const cx=960,cy=545,ep=s.at('ép vào'),da=s.at('đẩy ra'),e1=clamp((s.t-ep+.25)/.35),e2=clamp((s.t-da+.25)/.4),thu=e1*(1-.72*e2)+.10*e1*sin(s.t*7),R=lerp(395,300,thu);
  rays(cx,cy,{c:'#ffd9f0',a:.08,n:16,sp:-.02});saoCat(cx,cy,R,{t:s.t});
  // tám bàn tay trọng lực
  const n=8;for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,vao=outBack(clamp((s.t-.25-i*.07)/.5)),d=lerp(1300,R*1.12+lerp(120,4,e1)+(e1?10*sin(s.t*22+i*2):26*sin(s.t*2+i)),vao);banTay(cx+cos(a)*d,cy+sin(a)*d,1.05,a+PI,i%2?'#7b4dff':'#9a5cff')}
  // đội lửa đứng trên lõi đạp ra
  const m=6,r0=R*.25;dot(cx,cy,r0,'#fff0b0');for(let i=0;i<m;i++){const a=i/m*TAU+.26+.05*sin(s.t),p=e2,rr=r0+lerp(36,62,p)*R/395+4*sin(s.t*16+i);at(cx+cos(a)*rr,cy+sin(a)*rr,a+PI/2,R/395);lua(0,-14,1.18,{seed:i,t:s.t,mood:-1,open:p?.5+.3*sin(s.t*12+i):.15,smile:.2,lh:[-44,lerp(-60,-112,p)],rh:[44,lerp(-60,-112,p)],look:[0,-.6],lf:[-26,34],rf:[26,34]});done()}
  if(e2>0)for(let i=0;i<12;i++){const a=i/12*TAU+.13,q=frac(s.t*1.4+i*.31),d1=lerp(R*.52,R*.96,q);g.save();fade(e2*sin(q*PI));arrow(cx+cos(a)*d1,cy+sin(a)*d1,cx+cos(a)*(d1+54),cy+sin(a)*(d1+54),'#ffffff',12);g.restore()}
  shock(cx,cy,s.t-ep,{r:760,c:'#d9b8ff',w:30});shock(cx,cy,s.t-da,{r:700,c:'#fff0b0',w:34});tag(300,120,'TRỌNG LỰC',{p:s.on('Trọng lực',.4),size:56,b:'#5a2bd9'});tag(1620,120,'LÒ PHẢN ỨNG',{p:s.on('Lò phản ứng',.4),size:56,b:'#f0531f'})},

'bep'(s){// bếp trong lòng sao
  bg('#5e0f3a','#b3243f','#ff6a2f');for(let i=0;i<6;i++){g.beginPath();g.ellipse(960,1500,1500-i*110,1420-i*130,0,PI,TAU);fill(['#7d1440','#96193f','#b0233d','#cc3438','#e54a33','#ff6a2f'][i])}
  for(let i=0;i<26;i++){const q=frac(rand(i)+s.t*.12*(.5+rand(i*3)));g.save();fade(.6*sin(q*PI));dot(rand(i*7)*W,1080-q*900,5+8*rand(i),'#ffd84a');g.restore()}
  const nang2=s.at('món nặng'),H=s.at('Hi đrô'),SI=s.at('Tới xi líc'),het=s.on('hai tuần',.4,.1),nn=s.t<SI?1:lerp(1,.62,clamp((s.t-SI)/2));
  // lò lớn
  const lx=1010,ly=560;path2(()=>{g.moveTo(lx-330,930);g.lineTo(lx-330,470);g.arc(lx,470,330,PI,TAU);g.lineTo(lx+330,930)},'#3b1d5e');path2(()=>{g.moveTo(lx+120,930);g.lineTo(lx+120,165);g.arc(lx,470,330,-1.2,0);g.lineTo(lx+330,930)},'#2a1246');box(lx-60,20,120,140,'#4d2a78',10);box(lx-80,120,160,34,'#ffd23f',10);for(let i=0;i<9;i++){const a=PI+i/8*PI;dot(lx+cos(a)*296,470+sin(a)*296,11,'#ffd23f')}
  dot(lx,ly,232,'#ffd23f');dot(lx,ly,208,'#2a0a24');clip(()=>g.arc(lx,ly,200,0,TAU),()=>{bg('#ff5a1f','#ffb01f');for(let i=0;i<7;i++)flame(lx-180+i*60,ly+230,(1.5+.5*(i%2))*nn*(1+.08*sin(s.t*9+i)),{seed:i,t:s.t,c:s.t<SI?['#ff4b1f','#ffa526','#fff0a0']:['#8a2be0','#ff4f9a','#ffd0f0']});});ring(lx,ly,204,'#8f4a22',10);
  // băng chuyền đưa nguyên liệu từ trái, nặng dần: xanh nhạt → đỏ sẫm
  box(-50,770,lx-430+50+130,40,'#8a94b8',20);for(let i=0;i<8;i++){const x=40+i*90;dot(x,790,20,'#4a4370');const a=s.t*4;line(x,790,x+cos(a)*16,790+sin(a)*16,'#dfe6ff',5)}const mon=[['#8fe9ff',56],['#35d6a8',62],['#ffd23f',68],['#8a6cff',74],['#ff8a5c',80],['#c4283a',88]];for(let i=0;i<9;i++){const tt=s.t*.9+i*.72,q=tt%6.48,n2=floor(tt/6.48),idx=min(5,max(0,floor((s.t+.6-q/.9+.2)/1.25))),X=lerp(-120,lx-250,q/3.6);if(q<3.6){const[c,z]=mon[idx];at(X,770-z/2);box(-z/2-6,-z/2-6,z+12,z+12,dark(c,.35),16);box(-z/2,-z/2,z,z,c,12);box(-z/2+8,-z/2+8,z*.4,z*.18,'#ffffff99',6);eyes(0,-2,z*.12,{gap:2.8,look:[.8,0]});done()}}
  path('M560 700L760 640V820H560Z','#4d2a78');path('M560 700L760 640V672L560 730Z','#7a4db0');
  // hai anh lửa xúc
  box(-50,930,W+100,200,'#4a0f3a');box(-50,930,W+100,20,'#ff9a5a');const hoang=s.t>SI?1:0;for(let i=0;i<2;i++){const x=i?1510+(hoang?70*sin(s.t*7):0):650;lua(x,900,1.75,{seed:i*3,t:s.t,mood:hoang?1:0,look:[i?-.8:.8,-.1],smile:hoang?-.4:.8,open:hoang?.7:.15,lh:hoang?[-60,-100+14*sin(s.t*18)]:[-66,-44],rh:hoang?[60,-100+14*sin(s.t*18+2)]:[66,-44+20*sin(s.t*6)],m:i?['#ff4b1f','#ff9a26','#ffe48a']:['#ff2f5a','#ff7a3d','#ffd84a']})}
  // lịch: hiđrô rất dài, silic hai tuần
  const p1=bump(s.t,H-.1,H+.3,SI-.25,SI),p2=s.on('Tới xi líc',.4,.05),ve=(p,t1,t2,c,day)=>{if(p<=0)return;at(1610,410,.03,outBack(p));box(-226,-196,460,420,'#0b032255',20);box(-232,-206,464,420,'#fff8e8',20);box(-232,-206,464,96,c,20);box(-232,-140,464,30,c);for(const d of[-1,1])box(d*130-10,-236,20,60,'#4a4370',8);const qa=p>=1;text(0,-156,t1,56,{c:'#ffffff',qa});text(0,day?-20:-30,t2,day?120:96,{c:'#2a1246',w:900,qa});if(!day)text(0,70,'triệu năm',56,{c:'#c4283a',qa});done()};
  if(p1>0){for(let i=0;i<5;i++){const q=frac(s.t*1.7+i/5);at(1610+260*q+40*sin(i),330-190*sin(q*PI)*1.1+420*q*q,q*3+i,.55*p1*(1-q*.4));box(-90,-70,180,140,i%2?'#fff1d6':'#ffd9e0',12);box(-90,-70,180,34,'#3f7bff',12);done()}}ve(p1,'HIĐRÔ','10','#3f7bff');ve(p2,'SILIC','2 tuần','#c4283a',1);
  if(p2>.9)for(let i=0;i<14;i++){const x=1610-180+(i%7)*60,y=(i<7?510:570)+(i%7)*1.8,q=clamp((s.t-s.at('hai tuần')+.3-i*.05)/.16);box(x-23,y-23,46,46,'#ffe0c0',8);if(q>0){netPhan([[x-15,y-15],[x+15,y+15]],q,{c:'#c4283a',w:10});netPhan([[x+15,y-15],[x-15,y+15]],q*2-1,{c:'#c4283a',w:10})}}
  }
});

// NẤC 5: Betelgeuse
KZ.enter({'lap-ho':{type:'wipe',dir:'up',len:.6},'bon-tang':{type:'iris',x:960,y:540,len:.55},'noi-canh':{type:'cut'},'o-hoi':{type:'push',dir:'left',len:.55}});
// chòm Lạp Hộ: tọa độ quanh (0,0)
const LAP={be:[-270,-290],bl:[210,-250],m:[-20,-430],b1:[-70,10],b2:[0,-14],b3:[70,-38],sa:[-190,330],ri:[270,300]};
function lapHo(p,ten,t){const S=LAP,E=[['m','be'],['m','bl'],['be','b1'],['bl','b3'],['b1','b2'],['b2','b3'],['b1','sa'],['b3','ri'],['be','bl'],['sa','ri']];E.forEach(([a,b],i)=>{const k=clamp(p*E.length-i);if(k>0)line(...S[a],lerp(S[a][0],S[b][0],k),lerp(S[a][1],S[b][1],k),'#8fd8ff99',5)});
  if(ten>0){g.save();fade(ten*.42);path('M-20-520C40-520 60-440 30-396L250-300C330-330 420-420 470-520L510-500C480-380 400-240 290-190L120-60L150 90L330 400L250 440L30 160L-140 420L-230 390L-120 60L-110-80L-300-230C-370-330-440-450-420-600L-370-610C-370-480-310-390-240-340L-60-396C-90-440-80-520-20-520Z','#5a8af0');path('M-420-600L-470-820L-380-840L-350-620Z','#8fb8ff');path('M470-560Q640-420 520-240','#8fb8ff',16);line(480,-560,524,-244,'#cfe4ff',4);g.restore()}
  for(const k in S){const q=k==='be',r=q?15:k==='ri'?14:10;glow(...S[k],r*5,q?'#ff7a2a':'#a8d8ff',.8);spark(...S[k],r*(1.6+.3*sin(t*4+S[k][0])),q?'#ffb35c':'#eaf6ff')}}
KZ.film({
'lap-ho'(s){
  const nhin=s.on('Tìm chòm',1,.2,inOut),noi=seg(s.t,s.at('chòm Lạp Hộ')-.1,s.at('đốm cam')-.1),dich=s.on('đốm cam',.6,.1),zo=s.on('Đó là',1.2,.35,x=>x*x);
  const cx=lerp(960,690,zo),cy=lerp(lerp(700,470,nhin),250,zo),k=lerp(lerp(1.35,1,nhin),2.4,zo);
  bg('#07123a','#123a6a','#1f7a7a','#7ac88a');camera(960,lerp(560,430,nhin),1);stars({n:230,seed:77,a:1});done();camera(cx,cy,k);
  // dải ngân hà
  for(let i=0;i<9;i++)glow(1300+i*70,900-i*150,240,i%2?'#4a6ad8':'#8a5ad8',.28);
  // mười mấy hòn bi gom lại thành một ngôi sao rồi bay lên chỗ của nó
  const N=16,g0=s.at('ngôi sao nặng'),g1=s.at('mười mấy'),gom=seg(s.t,s.at('mười mấy')+.35,s.at('Tìm chòm')-.25,inOut),len=seg(s.t,s.at('Tìm chòm')-.3,s.at('Tìm chòm')+.6,inOut);
  if(len<1){for(let i=0;i<N;i++){const k=seg(s.t,lerp(.35,g1+.1,i/N),lerp(.35,g1+.1,i/N)+.3,outBack);if(k<=0||gom>=1)continue;const a=PI*1.04+i/(N-1)*PI*.92,x=960+cos(a)*560,y=700+sin(a)*270,q=gom,b=a+q*5;bi(lerp(x,960+cos(b)*120,q),lerp(y,500+sin(b)*90,q)+8*sin(s.t*3+i),lerp(40,24,q)*k,{rot:s.t+i,gl:.7})}
    if(gom>.45){const q=seg(gom,.45,1,outBack);sao(lerp(960,690,len),lerp(500,250,len)-160*sin(len*PI),lerp(150,18,len)*q,'cam',{seed:7,halo:1.8,face:len<.4?(x,y,r)=>mat(x,y,r,{k:.16,smile:1,look:[-.4,-.4]}):null});burst(960,500,(gom-.75)*1.2,{r:360,n:26})}}
  at(960,540,0);lapHo(noi,s.on('Lạp Hộ',.9),s.t);done();
  if(dich>0){const R=52+8*sin(s.t*6);g.setLineDash([16,12]);ring(690,250,R*dich,'#ffcf7a',6);g.setLineDash([])}
  // làng, lũy tre, ruộng
  for(let i=0;i<13;i++){const x=i*165-60;for(let j=0;j<5;j++)curve(x+j*16,900,x+j*18+10,800-60*rand(i+j),x+(j-2)*52+8*sin(s.t+i),740-90*rand(i*3+j),'#0c3f4a',12);for(let j=0;j<4;j++)oval(x+(j-1.5)*46,745-40*rand(i+j),50,17,'#115a58',(j-1.5)*.4)}
  box(1420,770,190,130,'#0f3048');path('M1390 780L1515 690L1640 780Z','#0a2438');box(1480,810,50,60,'#ffd25a');glow(1505,840,130,'#ffd25a',.5);box(-400,890,2800,500,vgrad(890,1150,'#1a6a5a','#0c3a40'));for(let r=0;r<4;r++)grass(940+r*60,['#1f8a62','#187a5a','#13664f','#0f5244'][r],{n:80,h:60+r*16,seed:r+3});
  // trâu và hai đứa nhỏ nằm trên lưng
  trau(980,1040,1.25);at(880,802,-1.45);folk(1,0,110,1.0,{look:[.2,-.9],smile:.9,rh:[60+20*nhin,-140],lh:[-50,-30]});done();
  at(1100,800,-1.32);folk(0,0,96,.95,{look:[.2,-.9],smile:.9,open:.5*nhin,rh:[lerp(30,74,nhin),lerp(-60,-140,nhin)],lh:[-52,-30]});done();
  for(let i=0;i<14;i++){const a=.5+.5*sin(s.t*2.4+i*2.1);glow(150+i*130+40*sin(s.t*.6+i),880+60*sin(i*3+s.t*.5),26,'#e8ff7a',a);dot(150+i*130+40*sin(s.t*.6+i),880+60*sin(i*3+s.t*.5),5*a,'#f6ffc0')}
  grass(1110,'#0a3a3a',{n:46,h:120,seed:9,w:20});done();
  tag(1130,300,'BETELGEUSE',{p:s.on('Bê-ten-giu',.4,.2),size:72,b:'#c23a1a'});vignette(.4)
},
'bon-tang'(s){
  const h=148,y=930,R=3.83*h/2,moc=seg(s.t,-.2,.5,outBack),cut=s.on('Thả nó vào',.55,.15,inOut),u=s.t-s.at('Thả nó vào');
  doi(cut,()=>{troiPho('toi',{y:930});moon(230,170,66);camera(lerp(1010,960,s.p),lerp(560,530,s.p),1.03);
    pho('bt1','toi',-60,y,h,[[3,250],[4,230]],2);pho('bt2','toi',1240,y,h,[[4,260],[5,240],[3,260]],5);via(y,'toi');
    softShadow(820,y+10,R*.95,34,.5);const nh=8*abs(sin(s.t*2.4));sao(820,y-R*moc-nh*0,R*max(.2,moc),'cam',{seed:7,spin:.015,halo:1.35,ga:.55,n:54,cells:40,face:(x,q,r)=>mat(x,q,r,{k:.13,look:[.9*sin(s.t*.9),-.1],smile:.9,open:.25})});
    thuocTang(1186,y,h,4,s.on('bốn tầng',.6,.35),{so:cut>0?[]:[1,2,3,4],size:46});
    // người trên sân thượng ngang mắt ngôi sao
    folk(2,1370,y-4*h-10,.9,{dir:-1,look:[.9,0],open:.6,mood:.6,rh:[70,-130],lh:[-50,-20]});folk(3,1810,1050,1.6,{dir:-1,look:[.8,-.6],open:.5,rh:[66,-140]});xeSo(1340,1040,.95,{c:'#ff7a4a',den:1});meo(1590,1045,.85,{dir:-1,look:[-.8,-.8]});
    leafy(-10,1120,1.2,.4);done()},()=>{
    // hệ Mặt Trời nhìn nghiêng: ngôi sao rơi vào giữa, nuốt tới quỹ đạo Sao Hỏa
    bg('#0a0a3e','#1a2a7a','#2a6aa0');stars({n:170,seed:21});nebula(['#2a5ad8','#d84a6a'],{a:.3,seed:6});camera(960,540,1.08-.08*clamp(u/2));
    const no=seg(u,.35,1.7,outBack),RR=lerp(0,408,no),E=.5,O=[[105,16,'#c9a58a'],[182,26,'#ffc98a'],[255,30,'e'],[345,24,'#ff6a4a'],[640,0,''],[850,92,'#e8b07a']];
    const ve=(sau)=>O.forEach(([d,r,c],i)=>{const a=s.t*(.9-.12*i)+i*1.7,x=960+cos(a)*d*1.0,yy=560+sin(a)*d*E;if((sin(a)<0)!==sau||!r)return;const an=RR>d;if(an)return;if(c==='e')earth(x,yy,r,{});else sphere(x,yy,r,c);if(d<RR+140&&d<500)mat(x,yy-3,r,{k:.26,look:[(960-x)/300,(560-yy)/200],mood:1,smile:-.6,open:.8,ma:0});if(i===5)for(let j=0;j<4;j++)box(x-r*.9,yy-40+j*24,r*1.8,8,'#c9824a88',4)});
    for(const [d] of O){if(d===640)continue;g.save();fade(d<RR?.0:.55);g.beginPath();g.ellipse(960,560,d,d*E,0,0,TAU);pen('#bfe4ff',4);g.restore()}
    for(let i=0;i<90;i++){const a=i*.0698+s.t*.08,d=600+90*rand(i),x=960+cos(a)*d,yy=560+sin(a)*d*E;if(sin(a)<0)dot(x,yy,3+6*rand(i+4),'#8a86b8')}
    ve(true);if(no<=0)sun(960,560,34);else{sao(960,560,RR,'cam',{seed:7,spin:.02,halo:1.5,cells:42,n:54,face:(x,q,r)=>mat(x,q,r,{k:.13,look:[sin(s.t*1.6),.3],smile:1,open:.55})});if(RR>255)[.2,1.5,2.9,4.2].forEach((a,i)=>burst(960+cos(a)*O[i][0],560+sin(a)*O[i][0]*E,u-.5-i*.26,{r:190,n:16,seed:i}))}ve(false);
    for(let i=0;i<90;i++){const a=i*.0698+s.t*.08,d=600+90*rand(i),x=960+cos(a)*d,yy=560+sin(a)*d*E;if(sin(a)>=0)dot(x,yy,3+6*rand(i+4),'#a8a4d0')}
    done();tag(960,980,'QUA CẢ SAO HỎA',{p:s.on('Sao Hỏa',.4),size:62,b:'#c23a1a'})
  })
},
'noi-canh'(s){
  const gan=seg(s.t,0,s.at('Mặt nó'),inOut),soi=s.on('nồi canh',.7,.3),bk=s.on('có bọt khí',.9,.1,outBack),vo=s.t-s.at('triệu cây số')-.35;
  bg('#3a0a3e','#b8203a','#ff6a2a');stars({n:70,a:.6*(1-gan)});
  const cut=soi;
  // lao vào quả cầu tròn trịa: mép tròn tan thành biển lửa
  const bay=seg(s.t,-.3,s.at('quả cầu tròn')+.1,inCubic);if(bay<1){bg('#12083a','#4a1060','#a82a5a');stars({n:160,seed:5});speedLines({n:26,a:.35*bay,sp:2.4,ang:-.6});const R=lerp(260,2300,bay);camera(960,540,1);sao(960,lerp(500,2350,bay),R,'cam',{seed:7,spin:.015,halo:1.4,n:60,cells:44,loops:6});rocket(lerp(330,820,bay),lerp(900,640,bay),lerp(1.3,.5,bay),.75);done();if(bay>.86){dim((bay-.86)/.14*.9,'#ffb04a')}return}flash(s.t-s.at('quả cầu tròn')-.1,.35,.8,'#ffb04a');
  // mặt biển lửa -> mặt nồi
  const yy=lerp(300,250,gan),K=lerp(1.0,1.18,s.p);camera(960,560,K);
  const lop=[['#ff8a3a',0,34],['#f2602a',110,40],['#e8452a',250,48],['#d62f30',430,56],['#b81f38',650,60]];
  for(let i=0;i<9;i++){const q=frac(i/9+s.t*.2);g.save();fade(sin(q*PI)*.5);dot(150+i*210+30*sin(s.t+i),yy+40-q*330,50+70*q,i%2?'#ff9a5a':'#ffc27a');g.restore()}
  lop.forEach(([c,dy,A],j)=>{const f=x=>yy+dy+90*pow((x-960)/1000,2)*(1-gan*.6)+A*.4*sin(x*.007+s.t*(1.1+j*.3)+j*2)+A*.3*sin(x*.015-s.t*1.4+j);g.beginPath();g.moveTo(-200,1500);for(let x=-200;x<=2120;x+=40)g.lineTo(x,f(x));g.lineTo(2120,1500);g.closePath();fill(c);g.save();fade(.55);g.beginPath();for(let x=-200;x<=2120;x+=40)x>-200?g.lineTo(x,f(x)+9):g.moveTo(x,f(x)+9);pen(lite(c,.35),8);g.restore();
    // bọt trồi rồi vỡ
    for(let i=0;i<5;i++){const per=2.1+.5*rand(i+j*5),q=frac(s.t/per+rand(i*3+j)),x=80+1800*rand(i*7+j*11)+30*sin(i),r=(46+22*j)*(.6+.7*rand(i+j)),y=f(x)+30;if(q<.75){const z=outCubic(q/.75);g.save();g.beginPath();g.rect(-300,-300,2600,y+300);g.clip();dot(x,y+r*.55-r*1.0*z,r*z,lite(c,.12));dot(x-r*.15,y+r*.45-r*1.0*z,r*.78*z,lite(c,.3));oval(x-r*.35*z,y+r*.2-r*z,r*.2*z,r*.12*z,'#fff3c8',-.6);g.restore()}else{const z=(q-.75)/.25;burst(x,y-r*.4,z*.6,{r:r*2.2,n:10,dur:.6,seed:i+j*7,size:15,c:['#ffe9a0','#ffb04a'],grav:120});ring(x,y,r*(1+z*.5),alpha('#ffe0a0',1-z),6)}}
  });
  // rau hành, hoa hồi trôi trên mặt nồi
  if(soi>0)for(let i=0;i<9;i++){const x=(200*i+s.t*46)%2000-40,y=640+280*rand(i+4)+12*sin(s.t*2+i);at(x,y,s.t*.4+i,soi*1.3);if(i%3===0){for(let k=0;k<8;k++){at(0,0,k*PI/4);path('M0 0Q10-20 0-44Q-10-20 0 0','#7a3a1f');done()}dot(0,0,9,'#e89a4a')}else{ring(0,0,22,'#7ad84a',11);ring(0,0,22,'#c8f08a',4)}done()}
  // bọt khổng lồ + Mặt Trời thả cạnh để so (bọt ~1,6 triệu km, Mặt Trời ~1,4 triệu km)
  if(bk>0&&vo<.0){const r=300*bk,x=1130,y=600;dot(x,y,r*1.04,'#ff7a2a');dot(x,y,r,'#ff9a3a');dot(x-r*.1,y-r*.12,r*.8,'#ffb85a');dot(x-r*.18,y-r*.2,r*.5,'#ffd88a');oval(x-r*.45,y-r*.55,r*.2,r*.11,'#fffbe0',-.7);mat(x,y+20,r,{k:.13,look:[-.9,.2],smile:.8,ma:1,c:'#7a1a0a'})}else if(vo>=0){burst(1130,600,vo,{r:620,n:46,size:34});shock(1130,600,vo,{r:900,c:'#fff0b0'})}
  if(bk>0){const r=258,x=520,y=lerp(-300,610,seg(s.t,s.at('có bọt khí')+.1,s.at('có bọt khí')+.7,outBack))+10*sin(s.t*3)-(vo>0?90*sin(clamp(vo*1.6)*PI):0);sao(x,y,r,'vang',{seed:2,halo:1.3,ga:.5,face:(a,b,q)=>mat(a,b,q,{k:.14,look:[.9,0],mood:1,open:vo>0?.8:.35,smile:-.2})});tag(x,y+r+54,'MẶT TRỜI',{p:seg(s.t,s.at('có bọt khí')+.6,s.at('có bọt khí')+1),size:50,b:'#8a1a2a'})}
  done();
  // thành nồi ở tiền cảnh
  if(soi>0){const y=lerp(1300,1020,soi);path(`M-60 ${y}Q960 ${y+110} 1980 ${y}V1300H-60Z`,'#8a94c4');path(`M-60 ${y}Q960 ${y+110} 1980 ${y}V${y+30}Q960 ${y+140}-60 ${y+30}Z`,'#e4e9ff')}vignette(.3,'#4a0618')
},
'o-hoi'(s){
  const mo=s.on('mờ hẳn',1.3,.3),nga=s.on('Hóa ra',.5,.4,inOut),pg=s.on('Hóa ra',.7,.2),o=s.t-s.at('ợ một hơi'),che=s.on('đám bụi',1,.2),ngo=s.on('che mặt',.4),K=(1-nga);
  bg(mix('#0a2a4a','#1a0a4a',nga),mix('#0f5a6a','#5a1a7a',nga),mix('#3fa88a','#d8508a',nga));stars({n:190,seed:33});
  const X=lerp(960,820,nga),Y=lerp(330,500,nga),R=lerp(190,390,nga)*(1+.09*pg*(o<0?1:exp(-3*max(0,o)))),mt=mo*(1-nga*.75);
  camera(960,540,1.02);
  const pal=s_mixPal(SAO.cam,SAO.nau,mt*.85);sao(X,Y,R,pal,{seed:7,spin:.015,halo:1.8-.5*mt,ga:.9-.65*mt,fl:1-.5*mt,cells:40,n:50,face:(x,y,r)=>{const ph=pg*(o<0?1:0);oval(x,y+r*.05,r*.62,r*.42,pal.b);eyes(x,y-r*.06,r*.13,{gap:2.9,look:nga>.5?[ngo>.3?-.2:.8,ngo>.3?.8:-.2]:[.2*sin(s.t*2),.3],mood:mo>.4?.9:0,shut:o>-.1&&o<.45?1:undefined,lid:.3*mt,lidc:pal.b,bc:'#4a0a1a',iris:'#3a0a1a'});if(o>-.05&&o<1.1){oval(x+r*.12,y+r*.33,r*.16,r*.2*(1-.4*o),'#4a0a1a');oval(x+r*.12,y+r*.42,r*.08,r*.06,'#ff6b81')}else mouth(x+r*.06,y+r*.28,r*(ph>.3?.1:.3),{smile:mo>.4?-.4:.8,c:'#4a0a1a'});for(const d of[-1,1])oval(x+d*r*.5,y+r*.2,r*(.12+.12*ph),r*(.08+.12*ph),ngo>.3?'#ff5a7acc':'#ff7a5a88')}});
  // hơi ợ -> bụi che mặt
  if(o>0){const f=clamp(o/1.6);for(let i=0;i<46;i++){const e=clamp(o*1.25-i*.017);if(e<=0)continue;const a=(rand(i)-.35)*1.5,d=outCubic(e/1.6)*(330+260*rand(i+4)),bx=X+R*.12+cos(a)*d*1.25,by=Y+R*.33+sin(a)*d*.5-90*f,tx=X+R*(.05+.95*sqrt((i+.5)/46)*(.5+.5*cos(i*2.4))),ty=Y+R*(.08+.8*sqrt((i+.5)/46)*sin(i*2.4));dot(lerp(bx,tx,che),lerp(by,ty,che),(44+62*rand(i+2))*(.5+.7*f),mix(i%2?'#ffb35a':'#ff8a4a',i%2?'#7a5a9a':'#5a3f80',max(che,f*.6)))}}
  // hàng đài thiên văn
  const dy=nga*560;for(let i=0;i<5;i++){const x=160+i*400,y=1000+dy+18*(i%2);hillsNho(x,y);const aim=-PI/2+atan2(960-x,700)*1.0,rung=mo*(1-nga)*6*sin(s.t*30+i);box(x-105+rung,y-150,210,170,i%2?'#e8ecff':'#d0d8f6',10);box(x+55+rung,y-150,50,170,'#a8b2dc',10);g.beginPath();g.arc(x+rung,y-150,118,PI,TAU);fill('#f4f7ff');g.beginPath();g.moveTo(x+rung+20,y-150);g.arc(x+rung,y-150,118,-1.2,0);g.closePath();fill('#c4cdf0');at(x+rung,y-160,aim);box(20,-26,150,52,'#ff6a5a',10);box(20,6,150,20,'#c23f4a',8);box(150,-32,26,64,'#2a1f6a',8);done();box(x-26+rung,y-60,52,80,'#3a2f7a',6)}
  [0,1,4].forEach((c,i)=>{const x=360+i*600,so=s.on('sắp nổ',.4);folk(c,x,1075+dy,1.45,{dir:i===1?-1:1,look:[(960-x)/700*(i===1?-1:1),-.8],open:.5*mo+.3*so,mood:1,smile:-.2,rh:so>.3?[46,-150]:[70,-120],lh:so>.3?[-46,-150]:[-60,-20]})});
  done();tag(330,170,'CUỐI 2019',{p:seg(s.t,.55,.9)*(1-s.on('Hóa ra',.3,.5)),size:58,b:'#0a3a4a'});tag(1500,960,'BỤI CHE',{p:s.on('che mặt',.4),size:62,b:'#3a1f5a'});vignette(.3)
}
});
function hillsNho(x,y){oval(x,y+90,330,130,'#0d4a52');oval(x-20,y+110,300,120,'#0a3a44')}

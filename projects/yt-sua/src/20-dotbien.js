// ===== CHƯƠNG 3 (tiếp): một chữ cái, hai phần ba thế giới
KZ.enter({'mot-chu':{type:'zoom',x:960,y:700,len:.7},'cong-tac':{type:'push',dir:'up',len:.6},'hai-phan-ba':{type:'cut'},'ban-la-ai':{type:'fade',len:.5,c:'#fff3dc'},'ban-goc':{type:'cut'},'mot-thanh-ty':{type:'iris',x:960,y:620,len:.6},'ket-cu':{type:'wipe',dir:'left',len:.55}});
const CHU={A:'#ff7a5a',C:'#35b09a',G:'#ffc95c',T:'#ff6f9f'};
// thang DNA xoắn chạy ngang. q = quãng trôi
function adn(y,amp,q,o={}){const {buoc=74,w=30,x0=-100,x1=W+100,c1='#e58a58',c2='#c8553d',k=.0062}=o,Y=(x,d)=>y+d*amp*sin((x+q)*k),n0=floor((x0+q)/buoc),n1=floor((x1+q)/buoc);
  const day=(d,truoc)=>{for(let x=x0;x<x1;x+=24){const c=cos((x+12+q)*k)*d;if((c>0)!==truoc)continue;line(x,Y(x,d),x+25,Y(x+25,d),d>0?c1:c2,w*(1+.35*c));line(x,Y(x,d)-w*.22,x+25,Y(x+25,d)-w*.22,alpha('#ffffff',.25),w*.22)}};
  day(1,false);day(-1,false);for(let i=n0;i<=n1;i++){const x=i*buoc-q,a=Y(x,1),b=Y(x,-1),m=(a+b)/2,L='ACGT'[dem(i*7+floor(i/3)*5,4)],R={A:'T',T:'A',C:'G',G:'C'}[L];if(abs(a-b)<w)continue;line(x,a,x,m,CHU[L],w*.72);line(x,m,x,b,CHU[R],w*.72);line(x-w*.18,a,x-w*.18,b,'#ffffff33',w*.16);dot(x,m,w*.3,KEM)}day(1,true);day(-1,true)}
// công tắc cổ: đế gốm, cần gạt gỗ bịt đồng. mo 0 = tắt, 1 = bật
function congTac(x,y,s,mo,o={}){const {rung=0}=o;at(x+rung*4*sin(T*60),y,0,s);softShadow(0,8,190,26,.4);path('M-170 0Q-176-120-130-150H130Q176-120 170 0Z',DAT);path('M60-150H130Q176-120 170 0H90Q110-90 60-150Z',dark(DAT,.2));line(-150,-34,152,-34,KEM,7);for(let i=0;i<5;i++)xoan(-116+i*58,-78,22,KEM,6,1.9,i%2?PI:0);
  oval(0,-150,86,20,NAU);const a=lerp(.85,-.85,mo);at(0,-146,a);line(0,0,0,-210,'#6b3a22',40);line(-8,-4,-8,-200,'#a5683d',14);dot(0,-226,46,VANG);dot(-12,-240,14,'#ffffff88');done();path('M-86-150Q0-122 86-150L80-128Q0-104-80-128Z',lite(DAT,.18));
  for(const d of[-1,1]){const on=d<0?mo:1-mo;dot(d*116,-176,20,NAU);dot(d*116,-176,14,mix('#4a2436',d<0?VANG:'#ee5a4a',on));if(on>.5)glow(d*116,-176,70,d<0?VANG:'#ee5a4a',.6*on)}done()}
function oChu(x,y,r,L,o={}){const {lat=1,c=CHU[L],sang=0}=o;at(x,y,0,r/60,r/60*max(.03,abs(lat)));if(sang)glow(0,0,170,c,sang);box(-54,-48,108,112,dark(c,.35),20);box(-54,-58,108,108,c,20);box(-42,-50,84,16,'#ffffff55',8);if(abs(lat)>.4)text(0,2,L,78,{c:L==='G'?'#5a2438':'#fffaf0',w:900,qa:o.qa??r>50});done()}
KZ.film({
'mot-chu'(s){const g1=s.at('Near the gene')-.35,c1=s.at('One letter')-.4,e1=smooth((s.t-g1)/.8),e2=smooth((s.t-c1)/.55),f=s.t-s.at('had changed')+.15,la=clamp(f/.3);
  bg('#1c2658','#4a2f7a','#a24d78');for(let i=0;i<12;i++){g.save();fade(.22);xoan(60+i*180,140+(i%3)*330,90,'#8f7ae0',12,2.6,i+s.t*.2);g.restore()}
  if(e2<1){const q=s.t*230,zz=lerp(2.2,1,smooth(s.t/1.6));camera(lerp(960,1010,e1),lerp(620,455,e1),zz*(1+.12*e1)*(1+2.2*inCubic(e2)));
    // các sợi DNA lùi xa
    g.save();fade(.35);adn(210,60,q*.35,{buoc:44,w:14,k:.01,c1:'#7d62c8',c2:'#5a45a0'});adn(960,70,q*.5+300,{buoc:50,w:17,k:.009,c1:'#8f62b8',c2:'#6a4598'});g.restore();
    adn(620,170,q,{w:38});
    // thợ cầm đèn đi dò dọc thang, nhún vai
    const wx=lerp(640,430,e1),nhun=bump(s.t,s.at('Almost nothing')-.1,s.at('Almost nothing')+.2,g1-.1,g1+.3);tho(wx,452-14*nhun,1.55,{keoCo:0,di:1-nhun,seed:2,look:nhun>.4?[0,.5]:[.8,.5],mood:nhun,smile:nhun?-.1:.5,lh:nhun>.3?[-92,-112]:undefined,rh:nhun>.3?[92,-112]:[88,-60]});if(nhun<.4){glow(wx+140,400,170,'#ffe08a',.8);den(wx+138,290,.55,1)}
    // công tắc đứng trên thang
    const v=outBack(clamp((s.t-g1-.2)/.6));if(v>0){const h=s.hit('like a switch'),gat=.5-.5*cos(clamp(h/1.5)*TAU);at(1330,lerp(-200,470,v));congTac(0,0,1.25,1-gat,{rung:h>0&&h<.12||h>.8&&h<.9?1:0});done();if(gat>.02){g.save();fade(gat*.5);box(-400,-400,2800,2000,'#0c0824');g.restore()}if(h>0&&h<.8)for(let i=0;i<10;i++){const a=-PI+i/9*PI;line(1330+cos(a)*260,220+sin(a)*230,1330+cos(a)*(300+90*h),220+sin(a)*(270+90*h),VANG,9*(1-h/.8))}
      const q2=s.on('for lactase',.5,.2,outBack);if(q2>0){at(870,452,0,q2);line(0,0,0,-150,'#6b3a22',16);box(-130,-300,260,170,'#a5683d',18);box(-114,-286,228,142,KEM,12);keo(-40,-206,.9,.3,'#8fb6c4',.5);cap(48,-204,.42);done()}}
    done()}
  if(e2>0){g.save();fade(smooth(e2*2-1));camera(960,540,lerp(1.5,1,smooth((s.t-c1-.2)/.8))+.16*smooth(f/.8),-.09);bg('#2a1c5a','#7a3a80','#ff9a7a');glow(960,520,900,'#ffcf8a',.5+.3*la);
    const S='TGTAGCCCCTGG',dx=0;for(let r=0;r<2;r++){const y=r?800:270;box(-200,y-38,2320,76,r?DAT:DAT2);box(-200,y-38,2320,18,'#ffffff33');for(let i=0;i<14;i++)xoan(-120+i*180,y+6,22,alpha(KEM,.6),6,1.8,i)}
    for(let i=0;i<12;i++){const x=960+(i-5)*196,m=i===5,L=S[i],bu={A:'T',T:'A',C:'G',G:'C'},ov=m?la:0,TT=m&&la>.5?'T':L,yy=6*sin(s.t*2.4+i*.8),run=m?-26*bump(f,-.9,-.3,0,.15)+(f<0&&f>-1?6*sin(s.t*50):0):0;
      line(x,310,x,770,mix('#ffffff','#7a3a80',.72),26);oChu(x,422+yy+run,m?96:74,TT,{qa:!!m,lat:m?cos(ov*PI):1,sang:m?.5+.5*la:0});oChu(x,652-yy-run,m?96:74,bu[TT],{qa:!!m,lat:m?cos(ov*PI):1})}
    if(f>0){shock(960,540,f,{r:900,c:VANG,dur:.7,w:46});burst(960,540,f,{n:26,r:520,c:[KEM,VANG,'#ff6f9f'],size:18,dur:.9})}
    done();g.restore()}
  vignette(.35,'#120a30')},
'cong-tac'(s){const k=s.on('downstairs',.7,.35,inOut),a=s.at('The odd one is')-.35,e=smooth((s.t-a)/.6);
  // lệnh đóng cửa chạy tới, cửa kẹt cứng
  if(e<1){camera(lerp(900,1180,smooth(s.t/1.2)),560,1.18);nenXuong(.75,80);box(-100,860,2300,400,DATT);box(-100,850,2300,26,KEM);for(let i=0;i<12;i++)poly([[i*190-60,876],[i*190+35,926],[i*190+130,876]],i%2?DAT:DAT2);
    longMao(1600,1160,560,1160,XS.giua,1,{seed:3});cuaTron(1560,600,170,0,1);congTac(1560,440,.55,.02,{rung:1});line(1380,600,1740,600,'#6b3a22',44);for(const d of[-1,1])dot(1560+d*160,600,17,VANG);
    const h=s.hit('never arrived')+.15,u=inCubic(clamp((s.t+.4)/(s.at('never arrived')+.25))),x=h<0?lerp(120,1330,u):1330-150*outCubic(h/.4),nay=h<0?abs(sin(s.t*11))*46:120*sin(clamp(h/.45)*PI),bep=h>0?clamp(1-h/.25):0;
    at(x,850-nay,h>0?-.35*outCubic(h/.4):.1*sin(s.t*11),1.5*(1-.25*bep),1.5);softShadow(0,nay/1.5,90,12,.35);for(const d of[-1,1])line(d*24,-20,d*24+(h<0?24*sin(s.t*22+(d>0?PI:0)):10*d),0,NAU,12);box(-100,-170,200,150,KEM2,12);box(-100,-176,200,146,KEM,12);path('M-100-170L0-88L100-170','#d9b98a',8);dot(0,-88,30,'#ee5a4a');at(0,-88,0,.17);cuaTronNho();done();eyes(0,-136,15,{gap:3,look:[h<0?.8:-.2,0],mood:h>0?1:-.4,shut:h>0&&h<.3?1:undefined});mouth(4,-52,28,{smile:h>0?-.6:.2,open:h<0?.6:.2});for(const d of[-1,1])curve(d*96,-110,d*136,-130-20*sin(s.t*20+d),d*150,-90,KEM2,11);done();
    if(h>0){burst(1420,680,h,{n:18,r:320,c:[KEM,VANG,'#ff7a5a'],size:16,dur:.6});for(let i=0;i<3;i++)spark(x-80+cos(s.t*5+i*2.1)*100,560+sin(s.t*5+i*2.1)*26,16,VANG)}done()}
  // kẻ khác người năm mươi tuổi, đung đưa trên ghế
  if(e>0&&k<1){g.save();g.beginPath();const ee=e*1.35;poly2([[W*(1-ee),0],[W+9,0],[W+9,H],[W*(1-ee)+W*.3,H]]);g.clip();const z=1.04+4.6*inCubic(k);camera(lerp(960,832,k),lerp(560,700,k),z);trongNha();lua(1520,930,1.35);const r=.07*sin(s.t*2.4);
    at(860,1010,r);for(const d of[-1,1])line(d*150,-10,d*120,-300,'#6b3a22',26);path('M-260 0Q0 70 280-20L276 14Q0 104-262 34Z','#8a5230');box(-190,-330,340,40,'#a5683d',12);line(-170,-320,-220,-760,'#8a5230',30);line(-110,-330,-150,-780,'#a5683d',24);box(-250,-800,130,50,'#8a5230',14);
    dan('la',-20,-322,2.45,{pose:'ngoi',c:{toc:'#d9cfc4'},bung:1,ria:.0,lh:[-78,-20],rh:[96,-104+6*sin(s.t*2.4)],cam(){coc(0,36,.62,{sua:.7})},smile:.9,shut:.55+.45*sin(s.t*1.2)>.8?1:undefined,look:[.4,.4],bong:0});done();meo(1240,1000,.9,{shut:0});done();vignette(.42,'#160814');g.restore()}
  // dưới nhà: thợ già râu dài vẫn cắt đều
  if(k>0){g.save();g.beginPath();g.arc(960,620,k*1300,0,TAU);g.clip();camera(lerp(960,1010,s.p),540,1.06);nenXuong(1,40);
    [[380,900],[960,980],[1560,890]].forEach(([x,y],i)=>{longMao(x,1200,430,1200-y+80,XS.giua,1,{seed:i+2});banCong(x,y-70,420,1);den(x+(i-1)*-150,y-560,.8,1,{seed:i});const c=frac(s.t*1.15+i*.33),q=c<.18?c/.18:1-smooth((c-.18)/.5);tho(x-60,y-70,1.8,{rau:1,cat:q,seed:i*3,met:.6,smile:.7,mu:1,look:[.6,.2],mood:.2});
      const u=frac(s.t*1.15+i*.33),X=x+190;if(u<.18)cap(X+30,y-228,.8,{seed:i});else{const v=(u-.18)/.82;for(const d of[-1,1])duong(X+d*(40+130*v),y-228-150*sin(v*2.2)+260*v*v,42,d>0?1:0,{rot:d*v*5,seed:i+d,open:.5})}});
    dongSua(1010,300,{dx:s.t*120});done();vignette(.28,'#5a1030');g.restore();if(k<1)ring(960,620,k*1300,KEM,24)}},
'hai-phan-ba'(s){const e=s.on('Take everyone',1.4,.45,inOut),t0=s.at('two out of three')-.2,t1=s.at('mostly closed')+.35,k=clamp((s.t-t0)/(t1-t0)),R=lerp(2300,372,e),cy=lerp(2960,560,e),n=24,rot=s.t*.05+(1-e)*0;
  bg(mix('#7fdcc2','#0f2f4a',e),mix('#c6efd2','#1f5c74',e),mix('#ffe2b4','#e58a58',e));if(e>.3)stars({n:90,a:(e-.3),seed:5});g.save();fade(1-e);trangKhac(400,220,86,'#fff7dd');clouds(4,{y0:120,y1:360,s:.8});g.restore();glow(960,560,R*1.9,'#ffe08a',.35*e);
  camera(960,540,1+.05*sin(s.t*.8)*e);
  const nguoi=(a,i,sc)=>{const ids=['ba','rau','bim','xoan','hoi','lao','la'],id=ids[dem(i*3+floor(i/5),7)],dong=i%3!==1,o=dong?1-smooth((k*n-i)/1.2):1;at(960+cos(a)*(R-2),cy+sin(a)*(R-2),a+PI/2);if(o>.4)glow(0,-60*sc,90*sc,VANG,.35*o*e);dan(id,0,0,sc*(1+.04*sin(s.t*5+i)),{bung:o,seed:i,bong:0,c:{ao:['#a63f45','#d9763f','#7a4a86','#f0b04a','#5f7f3f','#3cc0a0','#35789a','#c8553d'][dem(i*5,8)]},smile:.6,look:[.3*sin(s.t+i),dong&&o<.5?.8:.1],mood:dong&&o<.5&&o>.02?.8:.1});done()};
  // Trái Đất bằng gốm: bờ tường làng cong lại thành hành tinh
  sphere(960,cy,R,'#2f9f92',{atmo:e>.5?'#8fe3c4':undefined,shade:e,draw(r){g.save();g.rotate(rot);for(const [ax,ay,q,L]of[[-.52,-.5,1.05,0],[.52,-.42,1.15,1],[-.34,.5,.95,2],[.42,.52,1.1,0],[-.72,.12,.7,3]]){at(ax*r-(L===2?195*r/215*q:L===1?105*r/215*q:L===3?-136*r/215*q:-20*r/215*q),ay*r-(L===2?50*r/215*q:0),0,r/215*q);path(_LAND[L],dark(DAT2,.12));g.save();g.translate(-4,-6);path(_LAND[L],'#f0a870');g.restore();done()}g.restore()}});
  for(let i=0;i<(e<1?56:36);i++){const m=e<1?lerp(140,36,e):36,a=-PI/2+(i-(e<1?28:0))/(m/ (e<1?1:1))*TAU+rot;const w=R*TAU/m;if(e<.98||1){at(960+cos(a)*(R-14),cy+sin(a)*(R-14),a+PI/2);box(-w*.47,-20,w*.92,34,[ '#c99a86','#dfb39a','#b58474'][dem(i,3)],10);done()}}
  if(e<.5){for(let i=-4;i<=4;i++)nguoi(-PI/2+i*lerp(.11,TAU/n,e)+rot-.02,i+12,lerp(1.7,.86,e))}else for(let i=0;i<n;i++)nguoi(-PI/2+(i-12)/n*TAU+rot,i,lerp(1.7,.86,e)*(i>=8&&i<=16?1:outBack(clamp((e-.5)*2.4-abs(i-12)*.05))));
  done();
  if(k>0){const q=outBack(clamp(k*1.6));text(960,566,'68%',220*q+1,{c:'#fffaf0',w:900,outline:26,oc:'#5a2438'})}
  vignette(.35,'#0a1c30')},
'ban-la-ai'(s){const v=s.on('chances are',.8,.3,inOut),r=s.on('the normal one',1,.5),m=s.t-s.at('You are the mutant'),h=smooth((m+.1)/.4);
  // góc nhìn của bạn: bàn bếp buổi sáng, hai tay nâng cốc sữa lên
  camera(960,lerp(540,600,v),1+.04*s.p+.0*v,.012*sin(s.t*1.1));bg('#ffd9a0','#ffc88a');for(let j=0;j<5;j++)for(let i=0;i<13;i++)box(i*170-120,j*130-160,160,120,(i+j)%2?'#ffe6b8':'#ffd9a0',10);
  box(560,-60,800,470,'#8f3230',18);box(588,-40,744,424,'#bfeccb');g.save();g.beginPath();g.rect(588,-40,744,424);g.clip();trangKhac(1120,150,64,'#fff7dd');doiKhau(260,'#5fbf9f',{amp:22,wl:180,n:3});doiKhau(330,'#eda56c',{amp:14,wl:150,n:2});g.restore();line(960,-40,960,384,'#8f3230',18);
  box(-200,560,2400,900,'#c8683f');box(-200,560,2400,26,'#e58a58');for(let i=0;i<9;i++)curve(-150+i*280,680+40*(i%3),60+i*280,664+40*(i%3),180+i*280,690+40*(i%3),'#a5503f',7);
  at(300,640);oval(0,70,190,44,'#fffaf0');oval(0,62,150,30,'#e9dccb');for(let i=0;i<3;i++)oval(-60+i*56,38-8*(i%2),52,26,i%2?'#d98a34':'#e9a83a',.2);done();at(1650,660);box(-60,-190,120,230,BH2,22);box(-60,-120,120,90,KEM);xoan(0,-76,30,DAT,8,2.2);box(-34,-230,68,46,DAT,8);done();
  // cốc nghiêng dần về phía mắt: miệng cốc từ hình dẹt thành tròn
  const y=lerp(1500,790,outCubic((s.t+.55)/.9)),ry=lerp(.2,.93,v),rx=lerp(330,470,v),cy=lerp(y-250,560,v),ly=.5+.5*sin(s.t*2);
  path(`M${960-rx} ${cy}Q${960-rx*.98} ${cy+520} ${960-rx*.7} ${cy+760}H${960+rx*.7}Q${960+rx*.98} ${cy+520} ${960+rx} ${cy}Z`,'#e4f5f0');const rot=smooth((s.t-.1)/Math.max(.8,s.at('never bothered')-.2)),my=lerp(cy+560,cy+30,rot);clip(()=>g.rect(0,my,1920,1500),()=>path(`M${960-rx*.93} ${cy+30}Q${960-rx*.9} ${cy+520} ${960-rx*.64} ${cy+740}H${960+rx*.64}Q${960+rx*.9} ${cy+520} ${960+rx*.93} ${cy+30}Z`,'#fffaf0'));
  oval(960,cy,rx+16,(rx+16)*ry,'#ffffff');oval(960,cy,rx-10,(rx-10)*ry,'#cfe9e2');const M=rx-34;
  clip(()=>g.ellipse(960,cy+14,M,M*ry,0,0,TAU),()=>{box(0,-300,1920,2000,rot<1?mix('#d5ece6','#fffaf0',smooth(rot*5-4)):mix('#fffaf0','#ffe9b0',h));
    if(r>0){g.save();g.translate(960,cy+14);g.scale(1,ry);if(h>0)rays(0,0,{n:18,r:900,c:VANG,a:.55*h,sp:.05});g.save();fade(.9*r);const w=6*sin(s.t*3);oval(0,390,270,210,'#3cc0a0');path('M-120 214L0 330L120 214L88 200L0 280L-88 200Z',KEM);at(w,150,.03*sin(s.t*2)+.05*h,3.3);dauNguoi(NG.la,{look:[0,-.1],smile:1,open:.35*h*(.6+.4*sin(s.t*8)),mood:h,seed:3,ria:h});done();const wx=300+26*sin(s.t*9),wy=-90;canhTay(210,300,wx,wy,-1,'#3cc0a0',NG.la.da,74);dot(wx,wy,46,NG.la.da);for(let i=0;i<4;i++){g.save();g.lineCap='round';line(wx-26+i*18,wy-20,wx-40+i*27+10*sin(s.t*9),wy-84,NG.la.da,19);g.restore()}g.restore();g.save();fade(.3*(1-.6*h));for(let i=0;i<4;i++)ring(0,0,110+i*110+(s.t*60%110),'#ffffff',12);g.restore();g.restore()}
    else for(let i=0;i<3;i++)oval(960-80+i*90,cy+10,120-30*i,12,'#ffffff');if(m>0)shock(960,cy,m,{r:640,c:'#ffffff',dur:.8,w:60})});
  g.beginPath();g.ellipse(960,cy,rx+4,(rx+4)*ry,0,0,TAU);pen('#ffffff',14);g.beginPath();g.ellipse(960,cy,rx+4,(rx+4)*ry,0,PI*1.1,PI*1.45);pen('#8fe3c4',10);
  // hộp sữa rót đầy cốc
  const ro=smooth((s.t+.35)/.45)*(1-smooth((s.t-s.at('never bothered')-.1)/.45));if(ro>0){const px=1010,py=cy+10;if(rot<1&&s.t>.1){path(`M${px+66} ${cy-330}Q${px-10} ${cy-300} ${px-34} ${py}L${px-40+8*sin(s.t*20)} ${my}H${px+36}L${px+32} ${py}Q${px+40} ${cy-240} ${px+96} ${cy-300}Z`,'#fffaf0');for(let i=0;i<9;i++){const u=frac(s.t*2+i/9);dot(px+(rand(i)-.5)*300*u,my-120*sin(u*PI),11*(1-u)+3,'#ffffff')}oval(px,my,150+20*sin(s.t*12),16,'#ffffff')}
    at(1290+(1-ro)*700,cy-430-(1-ro)*300,-1.12);box(-110,-170,220,430,'#fffaf0',10);box(44,-170,66,430,'#d9e8e4',10);box(-110,10,220,150,BH2);box(44,10,66,150,dark(BH2,.2));xoan(-34,86,46,KEM,13,2.4);path('M-110-170L-64-262H64L110-170Z','#e9f3ee');box(-70,-300,140,44,'#d3e4df',6);path('M60 330Q250 330 700 160V560Q300 560 60 470Z','#2a6285');g.save();g.lineCap='round';for(let i=0;i<4;i++){line(130,250+i*56-160,-70+i*8,250+i*56-160,dark('#e8a57c',.2),60);line(130,245+i*56-160,-66+i*8,245+i*56-160,i%2?'#e8a57c':lite('#e8a57c',.07),50)}oval(150,190,80,150,'#e8a57c');g.restore();done()}
  for(const d of[-1,1]){const pt=d>0?smooth((s.t-s.at('never bothered')-.25)/.4):1;if(pt<=0)continue;const hx=960+d*(rx-6)+(1-pt)*900,hy=cy+lerp(210,150,v)+(1-pt)*300;g.save();g.lineCap='round';path(`M${hx+d*30} ${hy+90}Q${hx+d*330} ${hy+330} ${hx+d*620} ${hy+900}H${hx+d*150}Q${hx+d*60} ${hy+400} ${hx-d*30} ${hy+200}Z`,d<0?'#35789a':'#2a6285');for(let i=0;i<4;i++){line(hx+d*70,hy-60+i*62,hx-d*(96-i*8),hy-46+i*60,dark('#e8a57c',.2),64);line(hx+d*70,hy-66+i*62,hx-d*(94-i*8),hy-52+i*60,i%2?'#e8a57c':lite('#e8a57c',.07),54);oval(hx-d*(100-i*8),hy-54+i*60,20,16,'#ffe0cc')}oval(hx+d*66,hy+50,70,150,'#e8a57c');line(hx+d*50,hy-70,hx-d*4,hy-150,'#e8a57c',58);oval(hx-d*4,hy-158,20,16,'#ffe0cc');g.restore()}
  done();if(h>0){g.save();fade(.35*h);rays(960,560,{n:14,r:1600,c:'#fff3b0',a:.4});g.restore()}vignette(.28,'#5a2438')},
'ban-goc'(s){const p=GIO.sang,a=s.at('nothing in you')-.2,b=s.at('running the original')-.45,k=smooth((s.t-a)/.6),w=smooth((s.t-b)/.6);
  if(w<1){camera(lerp(960,1000,k),lerp(690,600,k),lerp(1.75,1.12,k)*(1+.6*inCubic(w)));lang(p,{dx:1500,trang:[1500,220,110]});
    const L=[['rau',430,0],['bim',800,1],['ba',1190,2],['hoi',1560,3]];for(const [x,i]of[[180,0],[960,2],[1720,4]])buiCay(x,860,.95,{c:dark(p.bui,.12),key:'bg',seed:i+3,rung:.25*(1-k)});
    // chui ra khỏi bụi, phủi lá, ngẩng cao đầu
    L.forEach(([id,x,i])=>{const u=outBack(clamp((s.t+.35-i*.18)/.6)),st=smooth((s.t-a-.12*i)/.6),y=lerp(lerp(1250,1070,u),1010,st),ph=st>.3&&st<1||s.t-a<1.3&&st>.3;dan(id,x+(st*30),y,1.62,{seed:i,mood:lerp(.9,-.2,st),smile:lerp(-.1,.95,st),look:st>.6?[.4,-.4]:[.7*sin(s.t*2+i),.2],lh:ph?[-46+20*sin(s.t*16+i),-96]:[-70,-34],rh:ph?[50+20*sin(s.t*16+i+1),-70]:[72,-34],nod:-.1*st,bung:st>.7?0:null});for(let q=0;q<4;q++){const f=ph?frac(s.t*1.1+q/4+i*.2):0;if(f>0){g.save();fade(1-f);at(x+(rand(q+i*4)-.5)*260,y-300+f*320,f*6+q,1.3);path('M0 0Q13-20 0-44Q-13-20 0 0Z',q%2?p.co:p.bui);done();g.restore()}}at(x+6,y-lerp(388,392,st),.5+i,1.1*(1-st*.999));path('M0 0Q22-26 0-58Q-22-26 0 0Z',p.co);done()});
    for(const [x,i]of[[110,1],[620,2],[1010,3],[1380,4],[1830,5]])buiCay(x,1130+k*250,1.05,{c:p.bui,key:'bg2',seed:i+7,rung:.6*(1-k)});done()}
  // cả làng diễu hành trên sống đồi, trước mặt trời mọc
  if(w>0){g.save();fade(smooth(w*2-1));camera(960,540,lerp(1.15,1,smooth((s.t-b)/2)));bg('#ff9f6e','#ffd08a','#fff2d2');rays(960,640,{n:22,r:1700,c:'#fff3b0',a:.4});dot(960,640,420,'#ffe08a');dot(960,640,360,'#fff3c4');g.save();fade(.5);xoan(960,640,270,'#ffc95c',26,2.6,s.t*.15);g.restore();doiKhau(850,'#e07a54',{amp:20,n:2});
    const f=x=>880-120*exp(-pow((x-960)/620,2)),dx=(s.t-b)*150;g.beginPath();g.moveTo(-60,1200);for(let x=-60;x<=1980;x+=40)g.lineTo(x,f(x));g.lineTo(1980,1200);fill('#7a2d3f');g.save();g.setLineDash([26,20]);for(let j=1;j<4;j++){g.beginPath();for(let x=-60;x<=1980;x+=40){x<0?g.moveTo(x,f(x)+j*50):g.lineTo(x,f(x)+j*50)}pen('#a5503f',6)}g.restore();
    ['be','ba','rau','bim','hoi','xoan','lao'].forEach((id,i)=>{const x=1560-i*225+dx-80;dan(id,x,f(x)+8,1.28,{pose:'di',seed:i,sp:1.15,smile:1,nod:-.12,look:[.6,-.3],bung:0,open:.3*max(0,sin(s.t*4+i))})});laTruoc(20,1190,1,.4,'#4a1c30',{seed:3});laTruoc(1900,1190,1,-.4,'#4a1c30',{seed:5});done();g.restore()}
  vignette(.25,'#5a2438')},
'mot-thanh-ty'(s){const u=s.on('How did one',2.9,.1,x=>x),e=inOut(clamp(u*1.05)),D=lerp(1.12,13,pow(e,1.4)),hh=lerp(1.33,17,pow(e,1.25)),hor=lerp(330,250,e),F=760,n=640,sang=pow(2,u*9.4)-1,q=s.on('over a billion',.8,.1);
  bg('#0b1238','#1f2f6a','#7a3f7a');stars({n:160,seed:8});g.save();fade(.6);nebula(['#35b09a','#c8553d'],{n:5,a:.3});g.restore();trangKhac(1540,170,70,'#fff6df');
  camera(960,540,1);g.beginPath();g.moveTo(-60,1200);for(let x=-60;x<=1980;x+=60)g.lineTo(x,hor+pow((x-960)/960,2)*60*e);g.lineTo(1980,1200);fill(vgrad(hor,1080,'#2a2a62','#1a1238'));glow(960,hor+20,900,VANG,.35*q);
  const P=[];for(let i=0;i<n;i++){const a=i===0?0:sqrt(i)*1.02,b=i*2.39996,X=a*cos(b)*.62,Z=a*sin(b)*.5+a*.42;P.push(i?[X*1.7+(i<7?.5*Math.sign(X):0),1.5+a*.52*(1+sin(b)),i]:[0,0,0])}P.sort((a,b)=>b[1]-a[1]);
  for(const [X,Z,i]of P){const d=D+Z,sc=F/d;if(d<.35)continue;const x=960+X*sc,y=hor+hh*sc*.62+pow((x-960)/960,2)*60*e;if(x<-80||x>2000||y>1500)continue;const on=clamp((sang-i*.9)*1.4+(i===0?1:0)),r=sc*.0032;if(r>.3){if(on>.3)glow(x,y-60*r,240*r,VANG,.5*on);dan(['la','ba','rau','bim','xoan','hoi'][i%6],x,y,r,{bung:on,seed:i,bong:0,smile:.7,look:[0,on>.5?.5:-.2],c:on<.5?{ao:'#3a3a6a',da:'#6a5a80',toc:'#2a2048',vien:'#5a5a8a',quan:'#26244e',khan:'#4a4a7a'}:undefined})}else{box(x-22*r,y-130*r,44*r,130*r,on>.3?'#6a4a5a':'#33305f',20*r);if(on>0){glow(x,y-60*r,max(16,200*r),VANG,.6*on);dot(x,y-136*r,24*r,'#8a5a5a');dot(x,y-60*r,max(2.6,24*r),'#fff0a0')}}}
  // phía chân trời, đèn dày thành dải sao
  if(q>0){g.save();fade(q);for(let i=0;i<260;i++){const x=rand(i)*1960-20,y=hor+8+pow(rand(i+300),2.2)*150+pow((x-960)/960,2)*60;dot(x,y,1.6+2.4*rand(i+9)*(.6+.4*sin(s.t*4+i)),i%4?VANG:'#fff6d0')}g.restore()}
  done();laTruoc(20,1230,1.1,.45,'#120c30',{seed:3});laTruoc(1900,1240,1.1,-.45,'#120c30',{seed:6});vignette(.4,'#050a20')},
'ket-cu'(s){const a=s.at('Milk is rich')-.2,b=s.at('grew strong')-.35,c=s.at('had more children')-.08,a2=s.at('drank more')-.35,x=lerp(lerp(lerp(lerp(0,960,inOut((s.t-a)/.9)),1700,inOut((s.t-a2)/.8)),2750,inOut((s.t-b)/.6)),4480,inOut((s.t-c)/.7)),t=s.t,gan=1-smooth(s.t/Math.max(1,a-.2)),V='#e8935c';
  // cả màn hình là thành bình: tranh cuộn chạy ngang
  bg('#d9774a','#ef9f66','#d9774a');g.save();g.translate(960,540);g.scale(1+.75*gan,1+.75*gan);g.translate(-960-60*gan,-540+40*gan);g.save();fade(.5);for(let i=0;i<60;i++)oval(dem(i*211-x*.96,2300)-180,260+580*rand(i+3),30+50*rand(i),5+6*rand(i*3),i%2?'#c8653d':'#ffb887',.04);g.restore();
  for(const e of[0,1]){const y=e?930:0;box(-20,y,1960,150,NAU);for(let i=-1;i<11;i++)xoan(i*200-dem(x,200)+100,y+75,54,V,13,2.4,e?PI+i*0:0);box(-20,e?900:158,1960,14,NAU)}line(-20,836,1960,836,NAU,14);
  g.translate(960-x,0);
  const than=(X,s2,o={})=>{at(X,836,0,s2);line(-14,-60,-26-(o.buoc||0),0,NAU,17);line(14,-60,26+(o.buoc||0),0,NAU,17);const m=o.co||0;path(`M-30-50C${-44-20*m}-110 ${-40-30*m}-150 ${-22-14*m}-162H${22+14*m}C${40+30*m}-150 ${44+20*m}-110 32-50Z`,NAU);line(-30,-74,32,-74,V,5);xoan(0,-116,16+6*m,V,5,1.9,t*.5);dot(6,-190,28,NAU);path('M30-198l22 9l-22 9z',NAU);dot(14,-196,6,V);path('M-4-212Q-16-258 24-266Q8-240 18-216Z',NAU);if(o.tay)o.tay(m);done()};
  // 1. uống rồi uống nữa: núi cốc cao dần
  const un=.5+.5*sin(t*4.4);than(-120,2.35,{tay(){line(-20,-150,-52,-104,NAU,13);line(-52,-104,-30,-80,NAU,13);line(20,-150,56,-128,NAU,13);line(56,-128,lerp(60,44,un),lerp(-150,-186,un),NAU,13);at(lerp(66,48,un),lerp(-164,-194,un),-1.1*un);path('M-17-20H17L12 14H-12Z',NAU);path('M17-14Q34-10 14 6',NAU,5);done()}});
  for(let i=0;i<10;i++){const k=outBack(clamp((t-.1-i*.13)/.25));if(k>0){const r=i<4?0:i<7?1:i<9?2:3,q=i-[0,4,7,9][r];at(260+q*118+r*59,836-r*92,0,k*1.5);path('M-32-56H32L24 0H-24Z',NAU);path('M30-46Q56-40 26-14',NAU,9);line(-28,-36,28,-36,V,4);done()}}
  // 2. sữa chảy vào thân, có nắng, có lúa
  at(1000,560);for(let i=0;i<16;i++){const q=i/16*TAU+t*.4;poly([[cos(q-.09)*150,sin(q-.09)*150],[cos(q)*215,sin(q)*215],[cos(q+.09)*150,sin(q+.09)*150]],NAU)}dot(0,0,128,NAU);dot(0,0,112,KEM);path('M-40-62H40L30 62H-30Z',DAT);path('M38-46Q84-30 34 30',DAT,14);xoan(0,0,22,KEM,7,1.8);done();
  for(let i=0;i<5;i++){at(690+i*32,836,.08*sin(t*2+i));line(0,0,0,-190,NAU,7);for(let q=0;q<5;q++)for(const d of[-1,1])oval(d*13,-110-q*18,6,13,NAU,d*.6);done()}for(let i=0;i<4;i++){at(1260+i*34,836,.08*sin(t*2+i+4));line(0,0,0,-160,NAU,7);for(let q=0;q<4;q++)for(const d of[-1,1])oval(d*13,-94-q*18,6,13,NAU,d*.6);done()}
  // 2b. giờ uống cả chum
  than(1700,2.35,{co:.35,tay(){for(const d of[-1,1]){line(d*28,-150,d*72,-168,NAU,15);line(d*72,-168,d*40+20,-222,NAU,14)}at(40,-232,-.75+.12*un);path('M-26-80C-70-66-66-8-24 0H24C66-8 70-66 26-80Z',NAU);line(-52,-46,52,-46,V,5);line(-50,-28,50,-28,V,5);done()}});for(let i=0;i<6;i++){const u=frac(t*1.4+i/6);dot(1700+60+20*sin(i*2),400+430*u,9*(1-u)+4,KEM)}
  // 3. khỏe tới mức nhấc bổng con bò
  const m=smooth((t-b-.3)/.4),nh=m*(1+.04*sin(t*7));than(2750,2.05,{co:m,buoc:14*m,tay(q){for(const d of[-1,1]){line(d*(24+12*q),-150,d*(58+14*q),lerp(-120,-196,q),NAU,15+10*q);line(d*(58+14*q),lerp(-120,-196,q),d*lerp(66,48,q),lerp(-86,-250,q),NAU,14+4*q);if(q>.5)dot(d*(48+13*q),-172,15*q,NAU)}}});at(2750,lerp(836,322,m),0,1);at(0,0,.05*sin(t*7)*m,1.55);hinhGom('bo',0,0,1);done();done();for(let i=0;i<8;i++){const q=i/8*PI+PI;if(m>.8)line(2750+cos(q)*400,560+sin(q)*250,2750+cos(q)*(460+20*sin(t*9)),560+sin(q)*300,NAU,10)}
  // 4. đàn con nối đuôi, đứa nào cũng có chỏm tóc
  than(3900,2.2,{co:.5,tay(){line(28,-150,66,-108,NAU,15);line(66,-108,100,-130-10*sin(t*6),NAU,13);line(-28,-150,-60,-108,NAU,13);line(-60,-108,-44,-80,NAU,13)}});
  for(let i=0;i<9;i++){const k=outBack(clamp((t-c-.1-i*.1)/.3));if(k<=0)continue;at(4160+i*150,836-abs(sin(t*6+i))*22,0,k*(1.45-.05*i));hinhGom('chay',0,0,1,{seed:i,t:t*.8});path('M4-130Q-4-160 24-164Q12-150 18-132Z',NAU);done()}
  g.restore();vignette(.4,'#5a2010')},
});
function cuaTronNho(){cuaTron(0,0,150,0,1)}

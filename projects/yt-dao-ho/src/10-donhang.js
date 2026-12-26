// CHƯƠNG A: đơn hàng bị trễ (cảnh 1–8). Màu: nắng mặt đất, đất nung, ngọc.
const TROI={ngay:['#39b6d8','#8fe0e0','#ffe9b8'],co:'#58c46a'};
function giay(x,y,s,d,c='#ff5a5f'){at(x,y,d*.09,s*d,s);oval(6,40,92,150,'#1b0b3a44');path('M-74 190C-92 60-84-60-52-120C-26-164 40-160 62-112C88-50 90 60 78 190Z',c);path('M22-146C50-140 60-116 68-92C88-30 88 80 78 190H34C52 60 50-60 22-146Z',dark(c,.2));path('M-58-92C-50-158 52-160 66-88C30-68-26-68-58-92Z','#fff3e2');path('M-40 0H46L52 200H-46Z',lite(c,.25));for(let i=0;i<4;i++){line(-38,10+i*36,44,30+i*36,'#ffffff',11);line(44,10+i*36,-38,30+i*36,'#ffe6da',11)}done()}
// lòng hố nhìn từ trên: nhiều vòng đất lùi xa, tâm (x,y), bán kính miệng R0 → đáy r1
function longHo(x,y,R0,r1,n,cs,o={}){for(let i=0;i<=n;i++){const k=i/n,r=R0*pow(r1/R0,k),c=mix(cs[min(cs.length-1,floor(k*cs.length))],'#1a0b24',k*.5);smoothPts(Array.from({length:26},(_,j)=>{const a=j/26*TAU,q=r*(1+.045*(rand(i*31+j)-.5)*2);return[x+cos(a)*q,y+sin(a)*q]}));fill(c);g.save();fade(.5);ring(x,y,r*.985,lite(c,.16),max(2,r*.012),2.4,4.6);g.restore();if(i<n)for(let j=0;j<9;j++){const a=rand(i*17+j)*TAU,q=r*(.9-.08*rand(i+j*3)),z=r*.035*(.5+rand(j+i));dot(x+cos(a)*q,y+sin(a)*q,z,j%3?dark(c,.16):lite(c,.14))}}
  if(o.thang!==0){const a=o.thang??-.9;for(let i=0;i<16;i++){const k0=i/16,k1=(i+1)/16,A=R0*.97*pow(r1/R0,k0),B=R0*.97*pow(r1/R0,k1);for(const d of[-1,1])line(x+cos(a+d*.075)*A,y+sin(a+d*.075)*A,x+cos(a+d*.075)*B,y+sin(a+d*.075)*B,mix('#ffbe62','#6b3a34',k0),max(2,A*.02));line(x+cos(a-.075)*A,y+sin(a-.075)*A,x+cos(a+.075)*A,y+sin(a+.075)*A,mix('#ffd68a','#6b3a34',k0),max(2,A*.024))}}}
// cảnh ngoài công trường nhìn ngang
function congTruong(o={}){const{y=780,dx=0,cay=1}=o;bg(TROI.ngay[0]);box(-300,-300,W+600,1100,vgrad(0,y,...TROI.ngay));glow(1500,220,420,'#fff6c9',.8);dot(1500,220,74,'#fffbe0');clouds(6,{y0:90,y1:330,s:.8,seed:3,a:.95});hills(y-110,'#6fd0b0',{amp:70,seed:5,dx:dx*.2});hills(y-52,'#4dbb8d',{amp:46,seed:9,dx:dx*.4});if(cay)for(let i=0;i<6;i++)tree(130+i*350-dx*.5+60*rand(i),y+4,.62+.3*rand(i+4),{c:i%2?'#2fae7d':'#ff9d5c',tr:'#74435a',seed:i,kind:i%3?'round':'pine'});box(-300,y,W+600,700,vgrad(y,y+300,'#74d36b','#3f9d5e'));grass(y+10,'#5fc764',{n:80,h:42})}
function dongDat(x,y,s,c='#a8683f'){at(x,y,0,s);path('M-260 10C-190-60-150-170-30-196C70-214 120-90 260 10Z',c);path('M-30-196C70-214 120-90 260 10H60C70-60 30-140-30-196Z',dark(c,.2));for(let i=0;i<14;i++){const u=(rand(i)-.5)*360;dot(u,-12-rand(i+3)*(150-abs(u)*.7),7+7*rand(i+7),i%2?lite(c,.18):dark(c,.24))}done()}
KZ.film({
'tre-hen'(s){const a=s.at('late'),v=s.on('You ordered',s.at('two moles')-s.at('You ordered'),.1,inOut),m=s.at('two moles'),k=lerp(1.32,3.9,v),cy=lerp(560,520,v),so=s.t<a+.7?0:1;
  camera(960,lerp(560,500,v),k*(1+.012*s.t),lerp(.02,-.05,v));bg('#58c46a');for(let i=0;i<150;i++){const q=rand(i)*TAU,r=690+rand(i+5)*640;at(960+cos(q)*r,500+sin(q)*r*.86,q+.4*sin(T+i),1);path('M-7 0Q-3-30 8-44Q8-20 8 0Z',i%3?'#7ddc72':'#3f9d5e');done()}
  for(let i=0;i<9;i++){const q=.3+i*.71,r=760;if(i%3)continue;at(960+cos(q)*r,500+sin(q)*r*.8);for(let j=0;j<5;j++)dot(cos(j*1.257)*15,sin(j*1.257)*15,11,'#fff');dot(0,0,9,'#ffcb3d');done()}
  longHo(960,500,690,118,9,['#9a5a38','#b8703f','#a24f3a','#7d3c43','#5c3050','#43264f']);
  // đáy hố: hai mặt ngước lên
  g.save();g.beginPath();g.arc(960,500,120,0,TAU);g.clip();box(700,300,520,400,'#4a2a44');glow(960,500,150,'#ffd88a',.55);for(let i=0;i<10;i++)dot(870+190*rand(i),400+200*rand(i+4),6,'#6a3c50');
  const bop=s.t-(m+.55),hit=bop>0?exp(-bop*5)*sin(bop*26):0;matChui('bo',1006,512,.33,{look:[-.2,-.7],mood:bop>0?-.6:-.1,lid:.3,open:0,smile:-.4,xoay:.05+hit*.12});const wv=.5*sin(s.t*9);line(893,566,858+7*wv,476,THO.pip.longT,17);banChan(858+7*wv,470,-1.6+wv*.6,.46,THO.pip.mui);matChui('pip',916,508,.335,{look:[.1,-.8],open:.25+.35*abs(sin(s.t*6))*(v>.6?1:.2),smile:.9,xoay:-.08+.05*sin(s.t*5)});
  g.restore();ring(960,500,121,'#2a1433',9);
  // sỏi rơi từ mũi giày xuống tận mũ Bo
  for(const[t0,x0]of[[a-.15,880],[m-.95,1050]]){const q=(s.t-t0)/1.5;if(q>0&&q<1){const e=q*q,X=lerp(x0,1006,1-pow(1-q,1.3)),Y=lerp(960,474,1-pow(1-q,1.6)),z=lerp(26,4.5,sqrt(q));at(X,Y,q*9,z/20);poly([[-18,-8],[0,-20],[18,-6],[12,14],[-10,16]],'#e6b98a');poly([[-10,16],[12,14],[18,-6],[2,4]],'#a8724e');done()}}
  if(bop>0&&bop<.5)for(let i=0;i<5;i++){const q=-2.6+i*.5;line(1006+cos(q)*(14+40*bop),470+sin(q)*(14+40*bop),1006+cos(q)*(20+60*bop),470+sin(q)*(20+60*bop),'#fff6c4',2.6)}
  done();
  const gy=lerp(0,520,v)+8*sin(s.t*1.3),tap=s.t<2.6?max(0,sin(s.t*8))*-14:0;giay(640,1000+gy,1.6,1,'#ff5a5f');giay(1290,1000+gy+tap,1.6,-1,'#ff5a5f');vignette(.32,'#2a0f2e')},
'so-truc-ho'(s){const d=.5,q=(s.t-d+.5)/.42,kk=clamp(q),mo=s.on('Two kinds',.75,.35,inOut),tr=s.at('one stain'),z=s.on('one stain',1.3,.2,inOut);
  camera(lerp(960,1245,z),lerp(540,700,z),lerp(1.02+.035*s.t,1.85,z),lerp(.02*sin(s.t*.8),-.05,z));bg('#2d8f97');for(let i=0;i<9;i++){box(-200,i*150-110,W+400,146,i%2?'#38a0a3':'#319799');for(let j=0;j<5;j++)box(frac(rand(i*3+j))*W,i*150-90+80*rand(j+i*5),130,5,'#2a838c',3)}
  box(210,150,1500,800,'#0f3f4a44',40);box(190,120,1500,800,'#ef6a5b',36);box(230,160,1420,720,'#ffcf6b',22);box(256,186,1368,668,'#f2795f',16);for(let i=0;i<14;i++)for(const e of[-1,1])box(960+e*770-14,150+i*54,28,30,'#ffe6b0',8);
  // ủng của bạn ở mép dưới
  giay(200,1010,1.05,1,'#6b5bd6');const day=s.t>1.05&&s.t<3?max(max(0,sin((s.t-1.1)*7.2))*(s.t<1.55?1:0),max(0,sin((s.t-1.85)*7.2))*(s.t>1.85&&s.t<2.3?1:0)):0,lech=(s.t>1.3?1:0)*(1-mo),xo=s.t>1.3?.03*sin((s.t-1.3)*16)*exp(-(s.t-1.3)*3)+(s.t>2.05?.05*sin((s.t-2.05)*16)*exp(-(s.t-2.05)*3):0):0;giay(400+150*day,1030-110*day,1.05,-1,'#6b5bd6');
  if(kk>0){const e=kk*kk,sc=lerp(2.3,1.12,e),cl=lerp(960,960+0,e);if(kk<1)softShadow(990,600,520,400,.25*kk);const sq=s.t-d-.07;const nay=sq>0&&sq<.4?sin(sq*18)*exp(-sq*9)*.03:0;
    soTay(lerp(960-270,960,mo)+34*lech*smooth((s.t-1.3)*6),lerp(180,540,e)-12*lech,lerp(-.5,-.045,e)+nay+xo+.05*lech,sc*lerp(1,1,mo),mo,{bia(){text(320,-190,'SITE LOG',84,{c:'#ffe3a8',w:900});at(320,60);xeng(0,-30,.6,.72,1);xeng(0,-30,-.6,.72,1);done();},
      trai(){for(let i=0;i<9;i++)line(24,80+i*62,500,80+i*62,'#7fb3d855',3);for(let i=0;i<8;i++)dongChu(40,66+i*62,(i%3===2?260:430),i%3===1?MUC.do:MUC.xanh,i+2,clamp((s.t-s.at('Two kinds')-.3)*1.5-i*.16),6)},
      phai(){for(let i=0;i<9;i++)line(24,80+i*62,500,80+i*62,'#7fb3d855',3);for(let i=0;i<4;i++)dongChu(46,66+i*62,410,i%2?MUC.xanh:MUC.do,i+12,clamp((s.t-s.at('handwriting'))*1.4-i*.2),6)}})}
  const gi=smooth((s.t-2.15)/.35)*(1-smooth((s.t-s.at('Two kinds')+.1)/.25));if(gi>0){for(let i=0;i<8;i++){const u=i/7*gi;dot(1282+120*u,520-150*u*u+12*sin(s.t*7+i*.9),25,i%2?'#ff9c8a':'#f0826f')}eyes(1282+120*gi+4,520-150*gi*gi-8+12*sin(s.t*7+6.3),9,{gap:2.2,look:[-.5+sin(s.t*3),.6]});for(let i=0;i<6;i++){const v=frac(s.t*.9+i/6);dot(1290+90*v*(rand(i)+.3),560+240*v*v,8*(1-v)+3,'#7d4a2c')}}
  const bn=s.t-s.at('mud')+.3;[[520,330,.4],[640,420,.6],[600,560,.5],[760,640,.7],[1060,330,2.7],[1180,430,2.6],[880,800,1.2],[1420,300,2.4],[1530,470,2.8]].forEach(([X,Y,r],i)=>{const k=outBack((bn-i*.1)*5);if(bn-i*.1>0)dauChan(X,Y,r,1.35*k,i%2?'#7d4a2c':'#8f5a35',.86)});
  if(s.t>tr-.05){vetTrung(1290,730,1.35,(s.t-tr)/.5);const h=s.t-tr;if(h>0){for(let i=0;i<5;i++)line(1290+cos(i*1.25)*(150+30*h),730+sin(i*1.25)*(130+30*h),1290+cos(i*1.25)*(176+40*min(h,1)),730+sin(i*1.25)*(156+40*min(h,1)),'#ffffff',7)}}
  if(q>1&&q<3.2){puff(660,860,(q-1)*.42,{c:'#ffe3bf',r:210,n:8});puff(1330,840,(q-1)*.42,{c:'#ffe3bf',r:210,n:8,seed:9})}done();
  if(q<0){const w=1+q*.5;softShadow(960,560,300,220,.22*clamp(w))}},
'hai-tho'(s){const P1=s.at('Pip writes'),P2=s.on('everything is going well',1.2,.5),B=s.at('Bo writes'),X=s.on('crosses',.8,.35,inOut),C=s.on('Bo writes',.9,.4,inOut);
  camera(lerp(700,lerp(1240,960,X),C),lerp(560,lerp(600,540,X),C),lerp(1.32,lerp(1.3,1,X),C));bg('#fff4d9');for(let i=-1;i<13;i++)line(-200,60+i*92,W+300,60+i*92,'#8cc4e288',5);line(210,-100,210,1200,'#ff8f8f99',7);for(let i=0;i<16;i++)dot(rand(i)*W,rand(i+6)*820,5+8*rand(i+2),'#ecd2a077');dauChan(1750,180,.5,1.2,'#b98a5e',.5);dauChan(1640,90,.7,1.2,'#b98a5e',.5);
  // mặt trời xanh do Pip vẽ
  const v=clamp((s.t+.9)/1.9);const cx=880,cy=330;g.beginPath();g.arc(cx,cy,150,-PI/2,-PI/2+TAU*clamp(v*1.8));pen(MUC.xanh,17);for(let i=0;i<10;i++){const k=clamp(v*2.4-.7-i*.1),a=i/10*TAU;if(k>0)line(cx+cos(a)*186,cy+sin(a)*186,cx+cos(a)*(186+64*k),cy+sin(a)*(186+64*k),MUC.xanh,15)}
  if(P2>0){dot(cx-50,cy-26,15*outBack(P2),MUC.xanh);dot(cx+50,cy-26,15*outBack(P2),MUC.xanh);g.beginPath();g.arc(cx,cy+8,78,.3,.3+(PI-.6)*P2);pen(MUC.xanh,15)}
  for(let i=0;i<3;i++)dongChu(290,560+i*92-20,i===2?230:430,MUC.xanh,i+31,clamp((s.t-.4)*.9-i*.25),11);
  // gạch đỏ
  if(X>0){const u=(a,b,k)=>line(a[0],a[1],lerp(a[0],b[0],k),lerp(a[1],b[1],k),MUC.do,30);u([1180,90],[600,590],clamp(X*2));if(X>.5)u([600,90],[1180,590],clamp(X*2-1))}
  // Pip trên thang với bút chì xanh khổng lồ
  const px=lerp(1000,560,.0)+0,tip=[cx+cos(-PI/2+TAU*clamp(v*1.8))*150,cy+sin(-PI/2+TAU*clamp(v*1.8))*150];
  for(const d of[-1,1])line(470+d*62,980,520+d*44,520,'#c77b45',18);for(let i=0;i<5;i++)line(412+i*9,930-i*86,548+i*3,930-i*86,'#e79a58',15);softShadow(960,1000,900,60,.16);
  const buon=X>.55;chui('pip',520,690,1.28,{look:buon?[.9,-.1]:[.6,-.5],mood:buon?.9:0,smile:buon?-.7:1,open:!buon&&P2>.3?.35+.3*abs(sin(s.t*7)):0,rh:v<1?[118,-196+14*sin(s.t*8)]:buon?[70,-70]:[112,-190+16*sin(s.t*9)],lh:[-60,-90],bong:0,giu(){at(0,0,.75+(buon?1.2:0));box(-15,-150,30,190,MUC.xanh,5);box(-15,-150,11,190,'#5fa0ff',5);poly([[-15,-150],[15,-150],[0,-196]],'#ffe0b0');poly([[-5,-181],[5,-181],[0,-196]],MUC.xanh);box(-15,40,30,24,'#ffb3c4',6);done()}});
  const bx=lerp(1760,1330,C),dx=1-X;chui('bo',bx,980,1.42,{dir:-1,buoc:C<1&&C>0?s.t*1.5:null,look:[.7,-.35],mood:-.7,lid:.38,smile:-.3,lh:[70,-200],rh:X>0?[lerp(130,150,X),-232+50*sin(X*PI*3)]:[118,-150],tayTruoc:1,giu(){at(0,0,.95);box(-21,-250,42,330,MUC.do,7);box(-21,-250,15,330,'#ff7d72',7);poly([[-21,-250],[21,-250],[0,-312]],'#ffe0b0');poly([[-7,-291],[7,-291],[0,-312]],MUC.do);box(-21,80,42,34,'#ffd0d8',8);done()}});
  text(515,1006,'PIP',64,{c:MUC.xanh,w:900});if(s.t>B-.25)text(bx+14,1006,'BO',64,{c:MUC.do,w:900});done()},
'roi-xuyen'(s){const J=s.at('jump in'),A=s.on('Take the air',1.1,.1),k=clamp((s.t-J+.1)/max(.8,s.at('minutes')+.25-J)),pos=cos(PI*k),z=s.on('jump in',1.5,.35,inOut),gy=-.38,R=430,cx=960,cy=545;
  bg('#0f1c4d');nebula(['#1d56a8','#5b2f9c','#0f8fa8'],{seed:6,a:.42});stars({n:150,seed:4});
  const zk=lerp(3.6,1,z),ax=cx+sin(gy)*R,ay=cy-cos(gy)*R;camera(lerp(ax+20,cx,z),lerp(ay+6,cy,z),zk);
  diaCau(cx,cy,R,{kd:.1,khi:'#69d8ff'});
  // nửa bổ đôi: kiểu ai cũng hình dung, đỏ và lỏng
  at(cx,cy,gy);const lop=[[1,'#7a4530'],[.975,'#d8432f'],[.8,'#f0603a'],[.66,'#ff8a3d'],[.5,'#ffb647'],[.3,'#ffe27a'],[.17,'#fff6cf']];lop.forEach(([r,c],i)=>{const q=R*r*(1-.0);g.beginPath();g.arc(0,0,q,-PI/2,PI/2);g.closePath();fill(c);if(i&&i<6){for(let j=0;j<5+i;j++){const a=-1.35+2.7*rand(i*9+j),e=q*(.93-.05*rand(j));oval(cos(a)*e,sin(a)*e,26*r,9*r,lite(c,.24),a+PI/2)}}});
  // đường hầm
  box(-15,-R-6,30,2*R+12,'#160a3a',6);box(-15,-R-6,6,2*R+12,'#4a2f8f',4);for(let i=0;i<22;i++)box(-15,-R+20+i*39,30,4,'#5a3fa6');
  if(A>0&&k<=0)for(let i=0;i<14;i++){const u=frac(i/14+s.t*.9);g.save();fade(A*(1-u)*.9);dot((rand(i)-.5)*40*(1+u*3),-R-u*150,7+15*u,'#c9f3ff');g.restore()}
  // người rơi: bạn
  const Y=-pos*R*1.0,vv=sin(PI*k),nh=k<=0?-R-34-abs(sin(s.t*5))*4:k>=1?R+16-12*0:Y;if(k>0&&k<1)for(let i=1;i<9;i++){g.save();fade((1-i/9)*.75*vv);line(0,Y-i*20*vv,0,Y-i*20*vv-13,'#fff3a6',12*(1-i/12));g.restore()}
  at(0,k<=0?-R-30-abs(sin(s.t*4))*5:k>=1?R+24*elastic(s.t-s.at('minutes')-.2):Y,k>=1?PI:k>0?(k<.5?PI*.98:PI)*smooth(k*5):0,k<=0||k>=1?1:1.05);if(k>0&&k<1)glow(0,0,46,'#ffe98a',.8);line(-6,10,-9,26,'#22306f',8);line(6,10,9,26,'#22306f',8);const wv=sin(s.t*10)*8;line(-8,-6,-22,-20+(k>0?-wv:0),'#ff5a5f',7);line(8,-6,22,-20+(k>0?wv:0),'#ff5a5f',7);box(-10,-12,20,26,'#ff5a5f',8);dot(0,-22,13,'#ffcf9c');path('M-13-24C-14-42 14-42 13-24Z','#ffe05c');dot(-4,-21,2,'#1b0b3a');dot(5,-21,2,'#1b0b3a');done();done();done();
  const mm=round(38*(1-pos)/2);if(z>.7)bigNumber(1610,360,String(mm),'minutes',{p:(z-.7)/.3,size:190,c:'#fff3a6',uc:'#8fe9ff'})},
'ben-kia-la-nuoc'(s){const nu=clamp((s.t-.15)/.5),Kk=s.at('For most'),O=s.on('For most',.7,.25),N=s.at('water'),Wt=s.on('water',.9,.2);
  bg('#0b6fae');box(-200,-200,W+400,1300,vgrad(0,H,'#57d6e6','#1a9bd0','#0a5a9c'));lightShafts({n:7,a:.2,h:880});for(let i=0;i<3;i++)hills(700+i*46,['#1b84b8','#156f9f','#125a88'][i],{amp:60-i*12,seed:4+i*3});
  for(let i=0;i<6;i++){const f=frac(rand(i)+s.t*.05*(i%2?1:-1)),pull=Wt,hx=lerp(f*W*1.2-190,1010,pull*pull),hy=lerp(180+90*i-30*(i%3),845,pull*pull*pull);fish(hx,hy,(.62+.35*rand(i+3))*(1-pull*.75),{c:['#ff8a3d','#ffd34d','#ff6b9a'][i%3],f:['#ffd34d','#ff8a3d','#ffe2ee'][i%3],dir:i%2?1:-1,seed:i})}
  box(-200,840,W+400,400,vgrad(840,1080,'#f3cf8a','#c78f5a'));smoothPts([[-100,860],[200,826],[520,850],[820,836],[1200,850],[1500,824],[2100,860],[2100,1200],[-100,1200]]);fill('#e9bd78');for(let i=0;i<40;i++)oval(rand(i)*W,880+rand(i+9)*190,16+16*rand(i+2),5,'#c78f5a88');
  for(const[x,c,h]of[[190,'#ff6b7d',250],[330,'#b05bd6',180],[1620,'#ff9f4a',230],[1790,'#ff6b7d',300]])for(let j=0;j<5;j++)curve(x+j*18-36,860,x+j*34-70+12*sin(s.t*1.3+j),860-h*.5,x+j*46-92+22*sin(s.t*1.3+j),860-h*(.7+.3*rand(j+x)),j%2?c:dark(c,.18),24);
  // sao biển chứng kiến
  at(620,880,.2+.04*sin(s.t*2),1.1);smoothPts(Array.from({length:10},(_,i)=>{const a=i/10*TAU-PI/2,r=i%2?34:82;return[cos(a)*r,sin(a)*r]}));fill('#ff7b54');eyes(0,-2,11,{gap:2.6,look:[clamp((960-620)/300),-.2]});mouth(0,24,20,{smile:-.2,open:Wt*.8});done();
  // nền nứt, xẻng thò lên, rồi thành lỗ
  const cr=outCubic(nu);for(let i=0;i<8;i++){const a=PI+.25+i*.37;let X=1010,Y=860;g.beginPath();g.moveTo(X,Y);for(let j=1;j<4;j++){X=1010+cos(a)*70*j*cr*1.5+14*(rand(i+j)-.5);Y=862-abs(sin(a))*13*j*cr;g.lineTo(X,Y)}pen('#8f5f3d',9-1)}
  const up=O;if(up<=0||1){const h=lerp(120,-150,outBack(nu));if(up<.6){g.save();g.beginPath();g.rect(700,0,620,868);g.clip();xeng(1010+8*sin(s.t*30)*(nu<1),lerp(1220,1040,outBack(nu)),PI+.12*sin(s.t*7),1.25,1);g.restore()}}
  if(up>0){oval(1010,872,230*outBack(up),54*outBack(up),'#5e3327');oval(1010,880,196*outBack(up),40*outBack(up),'#241036');for(let i=0;i<12;i++){const a=i/12*TAU;rock(1010+cos(a)*235*up,868+sin(a)*50*up,20+14*rand(i),{c:i%2?'#a8683f':'#c98750',seed:i})}
    const rise=outBack((up-.3)/.7);if(up>.3){g.save();g.beginPath();g.rect(600,-200,820,1078);g.clip();matChui('bo',1010+4*sin(s.t*2),1010-300*rise+Wt*26,1.42,{look:[s.t<Kk+1.2?-.6:.1,-.35],mood:.5,lid:.2,open:Wt*.9,smile:-.5});g.restore();for(let i=0;i<9;i++)oval(1010-200+i*50,884+8*sin(i),34,16,i%2?'#a8683f':'#8a5237')}}
  // xoáy nước hút xuống
  if(Wt>0){g.save();fade(Wt*.8);for(let i=0;i<8;i++){const u=frac(i/8+s.t*.8);ring(1010,lerp(430,872,u),lerp(420,120,u),'#d8fbff',9*(1-u)+3,i+s.t*5,i+s.t*5+3.6)}g.restore()}
  bubbles(26,{x0:760,w:520,r:22,sp:.32,seed:3});bubbles(12,{r:12,seed:9});leafy(60,1130,1.05,.3,{a:'#0b4a7a',b:'#1277a3'});leafy(1880,1140,1.15,-.35,{a:'#0b4a7a',b:'#1277a3'})},
'do-nghe'(s){const B=s.at('one boat')-.35;if(s.t<B){const x1=clamp((s.t+.2)/.4),hm=1,sg=clamp((s.t-s.at('new shovel')-.25)/.7);
    camera(960+20*s.t,540,1.06+.02*s.t,-.04);bg('#58c46a');for(let i=0;i<120;i++){at(rand(i)*2200-100,rand(i+3)*1300-100,rand(i)*2-1);path('M-6 0Q-2-24 7-36Q8-16 7 0Z',i%2?'#7ddc72':'#3f9d5e');done()}box(190,90,1560,920,'#1b5a3d66',24);box(170,66,1560,920,'#f2654e',18);for(let i=0;i<7;i++)box(170+i*240,66,120,920,'#ff8264');for(const X of[205,1695])for(const Y of[100,952])ring(X,Y,14,'#ffe3a8',9);
    const nx=(t0,k=5)=>outBack((s.t-t0)*k);
    g.save();g.translate(620,500);const e=outBack(x1);g.scale(.6+.4*e,.6+.4*e);fade(x1*4);at(16,20,.42);box(-14,-250,28,420,'#1b0b3a33',10);done();xeng(0,0,.42,1.72,1,{sang:sg});g.restore();if(sg>0&&sg<1)spark(720+30*sg,640,60*sin(sg*PI),'#ffffff',s.t);
    [[1090,330,'pip'],[1430,350,'bo']].forEach(([X,Y,w],i)=>{const q=outBack((s.t-.35-i*.3)*4)*(1+.12*sin(PI*clamp((s.t-s.at('two helmets')-i*.18)*3)));if(q<=0)return;const m=THO[w],r=w==='pip'?118:146;oval(X+14,Y+20,r*q*1.12,r*q,'#1b0b3a33');oval(X,Y,r*q*1.14,r*q,m.muT);oval(X-3,Y-5,r*q*.98,r*q*.86,m.mu);oval(X-r*.3,Y-r*.34,r*.3*q,r*.18*q,'#ffffffaa',-.5);box(X-r*.14,Y-r*.8,r*.28*q,r*1.5*q,m.muT,14);dot(X,Y+r*.86*q,30*q,'#3a2c55');dot(X,Y+r*.86*q,21*q,'#fff6c4')});
    // hộp cơm trứng, bản vẽ, dây
    if(s.t>.95){at(1130,740,-.08,outBack((s.t-.95)*4));box(-130,-86,270,190,'#1b0b3a33',22);box(-140,-100,270,190,'#1fb5c9',22);box(-124,-84,238,158,'#0f7d94',14);trung(-66,-4,.7,{r:.1});trung(44,-4,.7,{r:-.14});done()}
    if(s.t>1.25){at(1470,750,.09,outBack((s.t-1.25)*4));box(-160,-120,330,250,'#1b0b3a33',8);box(-170,-130,330,250,'#2b6fd6',8);ring(-5,-5,92,'#cfe8ff',6);line(-5,-118,-5,108,'#cfe8ff',8);for(let i=0;i<4;i++)line(-150,-104+i*62,140,-104+i*62,'#ffffff22',3);poly([[-22,86],[12,86],[-5,112]],'#cfe8ff');done()}
    for(let i=0;i<5;i++)ring(330,790,44+i*17,i%2?'#e7b872':'#c98f4e',14);done();done();vignette(.18,'#3a1230')}
  else{const u=s.t-B,k=inOut(u/2.2),L=s.at('sea of lava');camera(960+60*k,560,1.08);congTruong({y:800,dx:-120*k});dongDat(300,830,1.25);oval(560,836,210,30,'#5e3327');oval(560,842,180,20,'#241036');for(const d of[-1,1])line(500+d*34,842,508+d*34,690,'#c77b45',13);for(let i=0;i<3;i++)line(466,810-i*44,542,810-i*44,'#e79a58',11);
    const bx=lerp(2560,1590,outCubic(u/2.6)),hx=bx-560;softShadow(bx,872,330,26,.3);thuyen(bx,810+4*abs(sin(u*7))*(k<1),.02*sin(u*8)*(k<1),1.26,{});for(let i=0;i<7;i++)if(k<1)dot(bx+300+i*46,866-20*rand(i)-30*frac(u*2+rand(i)),16-1.6*i,'#d9b98f88');
    curve(hx+118,690,lerp(hx+230,bx-420,.6),720+20*sin(u*6),bx-300,742,'#fff0cc',11);chui('bo',hx,872,1.62,{dir:-1,buoc:k<.96?u*1.5:null,lean:k<.96?.16:0,look:[.6,0],mood:-.2,smile:.5,open:s.t>L-.2&&s.t<L+.7?.5:0,lh:[-94,-128],rh:k<.96?[40,-122]:[120,-176]});
    chui('pip',640-60*k,872,1.36,{look:[.9,-.1],mood:.8,smile:-.1,open:.45,lh:[-70,-60],rh:[86,-150+10*sin(u*5)],giu(){}});
    if(s.t>L-.3){const p=outBack((s.t-L+.3)*3);at(hx+60,300,0,p);path('M-210-20C-230-120-110-150-60-120C-10-180 130-160 140-100C230-100 240 10 150 40C110 90-10 80-40 50C-120 90-210 50-210-20Z','#fffaf0');dot(24,96,17,'#fffaf0');dot(4,132,10,'#fffaf0');clip(()=>g.rect(-170,-92,340,120),()=>{box(-170,-20,340,60,'#ff5b2e');for(let i=0;i<6;i++)oval(-150+i*60,-20+5*sin(u*4+i),40,12,i%2?'#ff5b2e':'#ff8a3a');at(0,-34+4*sin(u*4),.05*sin(u*3),.34);thuyen(0,0,0,1);done();glow(0,20,150,'#ffcf4a',.5)});done()}
    leafy(1900,1130,1,-.5,{a:'#1f7a52',b:'#2f9d62'});done()}},
'hai-met'(s){const F=s.at('standing on'),Z=s.on('standing on',.8,.3,inOut),ph=frac(s.t*1.15),dig=sin(ph*TAU);camera(lerp(1000,1010,Z),lerp(560,785,Z),lerp(1,1.72,Z));
  congTruong({y:210,cay:1});box(-300,216,W+600,1300,'#8d5637');stamp('dat-hai-met',-60,205,W+180,900,()=>{dai1(0,130,W+180,'#6d4230',3,'soi',8);dai1(130,250,W+180,'#9a5f3b',7,'soi',18);dai1(390,240,W+180,'#b57447',11,'gach',22);dai1(640,400,W+180,'#8d4f3c',15,'soi',26)});grass(222,'#5fc764',{n:90,h:46});
  for(let i=0;i<13;i++)curve(120+i*20*(i%2?1:.6),216,100+i*24,330+20*i,60+i*(i%2?34:14),420+rand(i)*170,'#5a3527',13-i*.6);
  // đồ chôn dưới đất: chum, ủng, xương
  at(1770,600,.3);path('M-50-70H50L42-46C90 10 60 90 0 92C-60 90-90 10-42-46Z','#e08a55');path('M10-70H50L42-46C90 10 60 90 0 92C40 40 40-10 10-46Z','#b9623f');for(let i=0;i<5;i++)poly([[-52+i*22,0],[-41+i*22,-18],[-30+i*22,0]],'#ffd49a');line(-20,-60,10,40,'#7a3c2b',5);done();
  at(210,760,-.4,1.1);path('M-36-80H20L24 10C60 14 92 24 92 50H-40Z','#4a7fb0');path('M-40 38H92V54H-40Z','#28456e');done();
  // hố
  const hx=560,hw=900;smoothPts([[hx,170],[hx-24,420],[hx+6,700],[hx-10,930],[hx+240,968],[hx+640,972],[hx+hw,940],[hx+hw+14,700],[hx+hw-16,430],[hx+hw,170]]);fill('#4c2a2b');smoothPts([[hx+26,170],[hx+4,420],[hx+34,700],[hx+22,910],[hx+240,944],[hx+640,948],[hx+hw-28,916],[hx+hw-14,700],[hx+hw-44,430],[hx+hw-26,170]]);fill(vgrad(200,950,'#a5714e','#7a4638','#5c3038'));for(let i=0;i<26;i++)oval(hx+60+rand(i)*(hw-120),300+rand(i+5)*580,18+14*rand(i+2),7,i%2?'#8c5640':'#6b3b36');oval(hx+hw/2,934,hw*.46,30,'#4c2a33');
  dongDat(330,226,.95);line(1330,210,1330,900,'#c77b45',16);line(1400,210,1400,900,'#c77b45',16);for(let i=0;i<9;i++)line(1322,270+i*74,1408,270+i*74,'#e79a58',13);
  // giun
  const wx=1640,gg=sin(s.t*3);curve(wx+90,480,wx+40,470+18*gg,wx-30,440,'#ff9c8a',34);dot(wx-34,438,20,'#ff9c8a');eyes(wx-40,430,9,{gap:2.1,look:[-1,.6]});mouth(wx-44,448,12,{smile:.1,open:.5});
  // Bo và Pip
  chui('bo',1210,936,1.58,{dir:-1,look:Z>.3?[.5,1]:[.7,-.05],mood:Z>.3?-.9:-.25,lid:Z>.3?.18:.42,smile:-.6,lh:[-90,-60],rh:[98,-96],dam:.4,giu(){trung(0,-18,.36)}});
  const sw=lerp(-.2,1,.5+.5*dig);chuiXeng('pip',900,936,1.5,672+14*dig,812-44*dig,.1+.2*dig,.86,1,{dir:-1,look:[.5,Z>.3?-.3:.3],open:.35+.25*abs(dig),smile:1,lean:.06*dig,dam:.6});
  // bàn chân Pip đè lên chân Bo
  if(Z>0){for(let i=0;i<4;i++)line(1040+cos(-2.4+i*.55)*66,916+sin(-2.4+i*.55)*66,1040+cos(-2.4+i*.55)*(88+8*sin(s.t*14)),916+sin(-2.4+i*.55)*(88+8*sin(s.t*14)),'#ffe27a',5)}
  path('M1150 938H1022C1006 930 1008 902 1034 900C1080 892 1130 880 1168 890Z',THO.bo.mui);path('M942 912C940 880 976 872 1000 882C1040 886 1066 890 1072 904Q1074 914 1062 916Z',THO.pip.mui);for(let i=0;i<3;i++){line(1018+i*10,914+i*2,1018+i*10,930,'#fff0e0',5);line(1046+i*8,893+i*2,1054+i*7,906,'#fff0e0',5)}
  const cyc=floor(max(0,s.t)*1.15);for(let j=0;j<2;j++){const t0=(cyc-j)/1.15+.25;daVun(690,760,s.t-t0,{n:9,r:300,seed:cyc-j+3,c:['#a8683f','#7a4638','#c98750'],dur:1.3,g0:760})}
  if(Z<.4)bienGo(350,100,'2 m',s.on('two metres',.5,.1)*(1-Z*2.4),{size:76});done()},
'con-lai'(s){const k=inOut((s.t-.1)/max(1,s.at('kilometres')+.1)),z=exp(lerp(0,-6.2,k)),N=s.on('Only',s.at('kilometres')+.5,0,x=>x);
  const R=460,ph=smooth((k-.52)/.2);if(ph<1){const q=exp(lerp(.75,-3.3,k/.72));bg('#62bf72');camera(960,540,q,-.25+k*.5);
      for(let i=-7;i<=7;i++)for(let j=-6;j<=6;j++){const c=['#7fd06e','#ffd166','#4fae74','#f29e5c','#9bdc7a','#3f9d6a'][floor(rand(i*13+j*7+90)*6)];const e=560;box(960+i*e-e/2+8,540+j*e-e/2+8,e-16,e-16,(i||j)?c:'#74cf6c',26);if(i||j)for(let r=0;r<6;r++)line(960+i*e-e/2+40,540+j*e-e/2+70+r*84,960+i*e+e/2-40,540+j*e-e/2+70+r*84,dark(c,.1),12)}
      for(let i=-4;i<9;i++)curve(-3400,-300+i*0+500,-600,2600,960+4200,700,'#5cc7ee',150*(i===0));
      longHo(960,540,190,44,6,['#9a5a38','#a24f3a','#6b3547','#43264f'],{thang:-.8});dongDat(1240,640,.7);dot(944,540,10,'#ffd23f');dot(976,544,12,'#fff1dc');for(const[X,Y]of[[600,420],[640,720],[1290,360],[830,820],[1150,800]]){dot(X+8,Y+12,56,'#2f8f5a88');dot(X,Y,54,'#2fae7d');dot(X-14,Y-16,30,'#5fd39a')}done()}
  if(ph>0){g.save();fade(ph);bg('#0d1440');nebula(['#2a4fb8','#7a2f9c','#0f7fa8'],{seed:8,a:.4});stars({n:170,seed:12});const r=R*lerp(3.4,1,outCubic((k-.52)/.48));diaCau(800,560,r,{kd:.2+s.t*.03,trong(){g.save();fade(smooth((k-.86)/.1)*.22);dot(800,560,r,'#0d1440');g.restore()}});
    const d=smooth((N-.55)/.45);if(k>.9){const a=-.38,sx=800-sin(a)*0,L=r;at(800,560,.38);dot(0,-L,13,'#ffd23f');ring(0,-L,24+8*sin(s.t*8),'#ffd23f',5);const n=22;for(let i=0;i<n*d;i++)line(0,-L+i*2*L/n+6,0,-L+(i+.55)*2*L/n+6,'#fff3a6',11);if(d>.98){dot(0,L,13,'#ff6b7d');ring(0,L,24+8*sin(s.t*8+2),'#ff6b7d',5)}done();const c=round(12740*d);bigNumber(1590,500,soLe(c),'km',{p:clamp(d*5),size:150,c:'#fff3a6',uc:'#8fe9ff'})}g.restore()}
  if(k>.3&&k<.8){const u=(k-.3)/.5;for(let i=0;i<12;i++){const a=rand(i)*TAU,e=lerp(1500,120,u)*(0.5+rand(i+3));g.save();fade(sin(u*PI)*.95);cloud(960+cos(a)*e,540+sin(a)*e*.7,lerp(4,1,u)*(.6+.7*rand(i+7)),i%2?'#ffffff':'#e3f6ff');g.restore()}}}
});
KZ.enter({'so-truc-ho':{type:'wipe',dir:'left',len:.5},'roi-xuyen':{type:'iris',len:.6,x:880,y:330},'ben-kia-la-nuoc':{type:'push',dir:'up',len:.5},'hai-met':{type:'wipe',dir:'down',len:.45}});

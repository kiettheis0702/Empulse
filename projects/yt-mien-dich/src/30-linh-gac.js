// CHƯƠNG 3: đại thực bào — xuất hiện, sờ, nuốt, căng bụng, hét; tế bào mast bung túi
KZ.enter({'linh-gac':{type:'wipe',dir:'left',len:.6},'nuot':{type:'cut'},'no-cang':{type:'push',dir:'up',len:.55},'bom-mast':{type:'push',dir:'left',len:.6}});
function _nhaTeBao(x,y,z,i,o={}){const {lit=0,rung=0}=o,c=mix(['#c8406a','#d9566a','#b83a72'][i%3],'#ffb05a',lit*.55);const j=rung*7*sin(T*38+i*2);at(x+j,y,.02*sin(i*3),z);box(-128,-96,262,206,dark(c,.45),70);box(-128,-104,250,198,c,68);box(-108,-92,170,52,lite(c,.16),30);oval(10,24,58,46,dark(c,.4));oval(4,18,50,39,mix('#7a1458','#ffe27a',lit));if(lit>.5){eyes(4,14,15,{mood:1.2,look:[.6,-.2],shut:0});oval(4,40,9,8,'#4a0d33')}else{dot(-8,10,12,lite('#7a1458',.25))}done()}
KZ.film({
'linh-gac'(s){const st=s.at('Đại thực bào'),up=s.on('Đại thực bào',1.1,.25,outBack),st2=s.on('To gấp',1.2,.1,inOut),hun=s.on('lúc nào cũng đói',.6),tr=bump(s.t,st-1.2,st-.4,st+.3,st+1),[a,b]=shake(20*tr,s.t);camera(lerp(960,1000,st2)+a,lerp(560,520,st2)+b,lerp(1.08,1,s.p));vMo({b:'man',seed:3,dx:s.t*14});
  // thân to nhô lên từ phía sau dải sợi
  {const w=1-clamp(up*3),X=lerp(1650,1180,smooth(s.t/st));if(w>0){g.save();fade(w*.85*smooth(s.t/.6));vMacro(X,610+12*sin(s.t*3),380,{seed:2,c:'#5e1a4e',face:false,sens:0,t:s.t*1.5});done();for(const d of[-1,1]){oval(X-60+d*66,560+12*sin(s.t*3),40,40*(1-blink(s.t+1))*w,'#ffe9a8');dot(X-84+d*66,566+12*sin(s.t*3),17*w,'#3a0a3c')}for(let i=0;i<3;i++)_soi(-100,470+i*130,2100,560+i*110,40,46,['#8f2458','#a62e5e','#7a1c52'][i],i*3)}}
  const Y=lerp(1700,560,up)+10*sin(s.t*1.6),R=430;glow(1130,Y,820,'#ffb347',.32*up);
  const grab=smooth(vEnv(s.t,s.at('đói')-.1,s.d+.2));vMacro(1130,Y,R,{seed:2,look:[lerp(-.2,-.9,st2),.6],mood:lerp(-.5,-1,hun),lid:.32*(1-hun),smile:.7,open:hun>.05?hun*(.35+.35*abs(sin(s.t*7))):0,arms:[[2.75+.1*sin(s.t*1.4),.35+.25*hun,.22],[.35-.1*sin(s.t*1.2),.25,.24]]});
  if(hun>.2){const u=frac(s.t*.8);path(`M1290 ${Y+120}Q1300 ${Y+170+u*60} 1288 ${Y+190+u*90}Q1270 ${Y+170+u*60} 1276 ${Y+120}Z`,'#c9f3ff')}
  // tiền cảnh: dải sợi che chân, bầy vi khuẩn nhỏ xíu quay lại nhìn
  _soi(-100,1010,2100,960,34,86,'#e86a6a',2);_soi(-100,1080,2100,1090,30,100,'#8a1f58',5);
  [[190,840,1.5],[350,900,1.1],[500,825,1.7],[640,915,1.05],[90,930,1.2],[330,730,1.0]].forEach(([x,y,z],i)=>{const see=up>.25;const run=grab*(180+60*i);vCau(x-run,y+(see?-26*abs(sin(s.t*9+i)):6*sin(s.t*3+i)),z,{seed:i+50,look:see?[.9,-.8]:[-.6,.2],mood:see?1.6:-.7,smile:see?-.5:.9,open:see?.6:0})});
  done();vMoTruoc({b:'man',seed:3,dx:s.t*30});tag(460,250,'ĐẠI THỰC BÀO',{p:s.on('Đại thực bào',.4,-.35),size:72,b:'#ff7a2f'});vignette(.3,'#1d0426')},
'so-mat'(s){const off=s.on('không có mắt',.9,0),ve=vEnv(s.t,s.at('họa sĩ')-.2,s.at('Nó nhận ra')),so=s.on('bằng cách sờ',.9,.5,inOut),hv=s.on('hoa văn',.6),nx=s.on('tế bào người',.8,.3,inOut),cam=s.on('Nó nhận ra',1.2,.3,inOut);
  camera(lerp(760,1010,cam),560,lerp(1.16,1,cam));vMo({b:'ngoc',seed:7,dx:s.t*10+cam*180});const mx=620,my=600,R=400,tx=lerp(1180,1330,nx),ty=lerp(560,840,nx);
  // hai đối tượng để sờ: vi khuẩn (có hoa văn), tế bào nhà (trơn)
  vCau(1420,360+10*sin(s.t*2),3.1,{seed:4,mood:so>.6?1.4:-.6,smile:so>.6?-.4:.9,look:[-.9,.3],pat:hv*(.7+.3*sin(s.t*6)),open:so>.6&&nx<.4?.4:0});at(1500,870+8*sin(s.t*1.7),.05);box(-176,-126,372,264,'#8c1d4e',92);box(-176,-134,356,252,'#ff9384',90);box(-150,-118,240,66,'#ffb6a2',34);dot(26,26,52,'#a32458');dot(18,18,42,'#c43c68');vMat(-40,-16,22,{mood:.4,look:[-.7,.1]});curve(-62,28,-40,48,-18,28,'#5a0f33',7);done();
  const ax=lerp(mx+360,lerp(1262,1330,nx),so),ay=lerp(my-40,lerp(395,800,nx),so)+8*sin(s.t*5)*so;
  // cánh tay sờ: gốc trong thân, đầu có chùm cảm biến
  if(so>0){const Q=[];for(let k=0;k<=12;k++){const u=k/12;Q.push([lerp(mx+180,ax,u),lerp(my-30,ay,u)-sin(u*PI)*70+10*sin(u*8+s.t*4)*sin(u*PI)])}for(const[w,c]of[[130,dark(CAMM,.34)],[108,CAMM],[30,lite(CAMM,.35)]])for(let k=1;k<Q.length;k++)line(Q[k-1][0],Q[k-1][1]-(w<40?22:0),Q[k][0],Q[k][1]-(w<40?22:0),c,w*lerp(1.5,.62,k/12));for(let i=-2;i<=2;i++){const a=lerp(-.6,.5,nx)+i*.42;line(ax,ay,ax+cos(a)*62,ay+sin(a)*62,'#a83a2a',12);oval(ax+cos(a)*68,ay+sin(a)*68,20,11,'#ffe9bd',a+PI/2)}if(hv>0&&nx<.3)glow(ax+50,ay-10,150,'#fff7a0',.7*hv)}
  vMacro(mx,my,R,{seed:2,eyesOn:0,look:[.6,0],fx:.02,open:off>.2&&ve<.3?.5:0,smile:off>.2&&ve<.4?-.3:.7,arms:[[-.08,.24,.3]]});
  if(nx>.8){at(1235,700,0,outBack((nx-.8)*5));dot(5,7,46,'#0d052455');dot(0,0,46,'#17a89b');line(-20,2,-5,18,'#fff',11);line(-5,18,22,-16,'#fff',11);done()}if(hv>0){at(1660,200,0,outBack(hv));dot(5,7,46,'#0d052455');dot(0,0,46,'#e3203f');line(-17,-17,17,17,'#fff',11);line(17,-17,-17,17,'#fff',11);done()}
  // đôi mắt: bong ra như hình dán, rồi được vẽ lại
  const ex=mx+R*.14,ey=my-R*.2,r=R*.135;for(const d of[-1,1]){const X=ex+d*r*1.25;if(off<=0)eye(X,ey,r,{look:[.4,0],shut:blink(s.t,2)});else{const u=max(0,s.hit('không có mắt'));if(u<1.6){at(X+d*u*120,ey-150*u+u*u*640,d*u*3);dot(4,6,r+9,'#0d052444');dot(0,0,r+9,'#fff6e2');eye(0,0,r,{look:[0,.6],shut:0});done()}
     const v=clamp(ve*2.2-(d>0?1:0));if(v>0){g.save();g.beginPath();g.moveTo(X,ey);g.arc(X,ey,r*1.4,-PI/2,-PI/2+TAU*v);g.closePath();g.clip();eye(X,ey,r,{look:[cam>0?.8:-.2,cam>0?-.2:-.4],shut:cam>.9?blink(s.t,2):0});g.restore()}else if(off>.3){g.setLineDash([14,14]);ring(X,ey,r,'#7a2038',6);g.setLineDash([])}}}
  if(off>0&&cam<1){const inn=outCubic(vEnv(s.t,s.at('không có mắt')+.2,s.at('họa sĩ')))*(1-cam),v=ve*2.2,d=v>1?1:-1,a=-PI/2+TAU*frac(min(1.999,v)),px=ex+d*r*1.25+cos(a)*r,py=ey+sin(a)*r;const DX=lerp(360,300,ve),dy2=lerp(-300,440,inn);vDom(DX-20,dy2,1.15,{mu:false,mic:false,look:[.9,.5],smile:.9,rh:[86,20],glow:.7,hat(){path('M-70-104C-60-150 60-160 84-112C60-92-40-88-70-104Z','#e3203f');line(4,-140,10,-162,'#8c0f2e',8)}});if(inn>.7){const hx=DX-20+86*1.15,hy=dy2+20*1.15;line(hx-20,hy-14,lerp(hx+60,px,.93),lerp(hy,py,.93),'#ffb347',13);line(lerp(hx,px,.9),lerp(hy,py,.9),px,py,'#3a1a50',22)}}
  done();vMoTruoc({b:'ngoc',seed:7,dx:s.t*20+cam*300});vignette(.24,'#3a0a3c')},
'nuot'(s){const h=s.on('là ôm',.7,.35,inOut),n=s.on('là nuốt',1.15,.5,smooth),t2=s.at('Con vi khuẩn rơi')-.15;
  if(s.t<t2){camera(980,560,lerp(1,1.35,n));vMo({b:'ngoc',seed:7,dx:160+s.t*20});const x=lerp(1390,1010,n),y=lerp(520,600,n),mx=lerp(600,760,h);glow(1000,560,700,'#ffd23d',.25);
    // hai cánh tay khép dần, rồi màng khép quanh con mồi như một cái miệng túi
    const A=[[lerp(-.62+.2*(1-h),-.3,n),lerp(.25,1.05,h)*(1-n*.62),.26],[lerp(.5-.2*(1-h),.34,n),lerp(.2,1.0,h)*(1-n*.62),.26]],mo={seed:2,look:[lerp(.8,.5,n),lerp(-.1,.4,n)],mood:-1,open:lerp(.4,1.1,h)*(1-n*.75),smile:1,arms:A,fy:-.08,fx:.05},R=lerp(390,420,n);
    vMacro(mx,580,R,mo);vCau(x,y,lerp(2.9,1.5,n),{seed:4,mood:1.6,open:.9*(1-n*.3),smile:-.3,look:[-.7,0],rot:n*1.6+.12*sin(s.t*20)*h,sx:1-.18*h*(1-n),sy:1+.12*h*(1-n)});
    if(n>.12){const q=smooth(clamp((n-.12)/.72)),rx=lerp(330,60,q),ry=lerp(330,0,q);g.save();g.beginPath();g.rect(-900,-900,3800,2900);if(ry>1)g.ellipse(x,y,rx,ry,0,0,TAU);g.clip('evenodd');vMacro(mx,580,R,mo);g.restore();if(q>.62&&ry>2){g.save();g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);pen('#ffe0b0',9);g.restore()}}
    done();vignette(.24,'#3a0a3c');return}
  // bên trong bụng: túi tiêu hoá
  const u=s.t-t2,ac=s.on('đầy axit',.6),cut=s.on('cắt vụn',.55,.2),fall=outBack(clamp(u/.6));bg('#7a1a30','#d9502e','#ffa24a');for(let i=0;i<26;i++){const x=frac(rand(i)+s.t*.01)*2100-90,y=rand(i+4)*1080,r=40+90*rand(i+8);g.save();fade(.55);dot(x,y,r,i%2?'#e8662f':'#ffb866');dot(x-r*.15,y-r*.2,r*.78,i%2?'#f58040':'#ffc985');g.restore()}for(let i=0;i<5;i++)_soi(-100,120+i*230,2050,60+i*250,40,18,'#c23a35',i);
  camera(960,560,lerp(1.18,1,clamp(u/1.2)));const pts=vPolar(430,{amp:.025,seed:4,t:s.t}).map(([a,b])=>[a+960,b+560]);smoothPts(pts);fill('#5a0f45');smoothPts(pts);pen('#ffe0a0',30);smoothPts(pts);pen('#e07a3a',12);
  g.save();smoothPts(pts);g.clip();const lv=lerp(1040,470,ac);g.fillStyle=vgrad(lv,1000,mix('#8a1c7c','#d8f04a',ac),'#4fae3a');g.beginPath();g.moveTo(400,1100);for(let i=0;i<=30;i++)g.lineTo(500+i*31,lv+12*sin(i*.8+s.t*4)+8*sin(i*1.7-s.t*3));g.lineTo(1500,1100);g.closePath();g.fill();for(let i=0;i<20;i++){const q=frac(rand(i)+s.t*(.3+.3*rand(i+2)));if(ac>.2)ring(620+rand(i+5)*680,1000-q*(1000-lv),8+16*rand(i+1),'#f6ffc0',5)}g.restore();
  // túi enzim nhỏ nhập vào
  for(let i=0;i<8;i++){const a=i/8*TAU+.3,k=inOut(clamp(ac*1.6-rand(i)*.5)),R=lerp(720,400,k);if(k<1){dot(960+cos(a)*R,560+sin(a)*R,lerp(70,40,k),'#c98d1e');dot(956+cos(a)*R,553+sin(a)*R,lerp(60,34,k),'#ffe27a');for(let q=0;q<3;q++){at(960+cos(a)*R+(q-1)*24,560+sin(a)*R+(q%2)*22-8,q+s.t,.3);path('M-40-10L0-34L40-10L20 6L0-6L-20 6Z','#e3203f');done()}}}
  const by=lerp(-120,560,fall)+14*sin(s.t*3);
  // kéo enzim nhắm vào con mồi
  if(ac>.3)for(let i=0;i<6;i++){const a=i/6*TAU+s.t*.7,rr=lerp(360,cut>0?150:250,ac),op=.35+.3*sin(s.t*12+i);at(960+cos(a)*rr,560+sin(a)*rr*.85,a+PI,1);for(const d of[-1,1]){at(0,0,d*op);path('M0-8C40-26 86-22 112 0C80 6 40 8 0 8Z',d>0?'#ff6a5a':'#e3203f');dot(-26,d*4,17,'#ffd6a0');dot(-26,d*4,8,'#8a1c4a');done()}done()}
  if(cut<1){g.save();fade(1-cut);vCau(960,by,lerp(3.2,2.8,ac),{seed:4,mood:1.7,smile:-.6,open:.6,look:[.5*sin(s.t*5),.5],c:mix(VK,'#b8d04a',ac*.5),rot:.14*sin(s.t*14)*ac});g.restore()}
  if(cut>0)for(let i=0;i<11;i++){const a=i*2.4,q=(90+rand(i)*230)*outCubic(cut),z=.9+.7*rand(i+2);vManh(960+cos(a)*q,560+sin(a)*q*.85+10*sin(s.t*2+i),i?z:2.1,{rot:a+s.t*(i%2?.8:-.7),gl:i?.15:.7})}
  shock(960,560,s.hit('cắt vụn'),{r:500,c:'#fff7c2'});done();vignette(.35,'#3a0a1c')},
'no-cang'(s){const e1=s.at('Mỗi miếng ăn'),eat=vEnv(s.t,.1,s.at('hết nuốt')),die=s.on('hết nuốt',.6,.1,outBack),out=s.on('Khổ nỗi',1.6,.2,inOut),full=pow(eat,1.1),wrap=s.on('lớp vỏ của mình',1.1,.35,inOut)*(1-s.on('Hết vỏ',.5,.2)),zm=s.on('Mỗi miếng ăn',.9,.3,inOut)*(1-s.on('Hết vỏ',.7,.25,inOut));
  camera(lerp(960,1330,zm),lerp(lerp(560,560,zm),600,out),lerp(lerp(1.05,1.75,zm),.42,out));bg('#2c0834');g.save();g.translate(960,540);g.scale(2.6,2.6);g.translate(-960,-540);vMo({b:'dem',seed:4,dx:0});g.restore();
  // hàng dài còn lại, chỉ lộ ra khi máy lùi: xếp hàng ngoằn ngoèo như chờ mua phở
  if(out>.02)for(let r=0;r<5;r++){const y=-560+r*170+(r>1?1080:0)+66;_soi(-1500,y,3400,y+8,14,44,r%2?'#7a2a6a':'#93345f',r)}
  if(out>.02)for(let i=0;i<150;i++){const r=floor(i/30),c=i%30,x=(r%2?-1:1)*(c-14.5)*150+960,y=-560+r*(r>1?1:1)*170+(r>1?1080:0);if(y>300&&y<900&&abs(x-960)<620)continue;vCau(x+10*sin(s.t*2+i),y-26*abs(sin(s.t*4+i*.7)),1.15+.35*rand(i),{seed:i,mini:i%9!==0,look:[r%2?-.9:.9,0],mood:-.8,smile:1})}
  const X=960,Y=590+die*40,R=lerp(320,430,full);softShadow(X,Y+R*.96,R*1.1,60,.45);
  if(eat<1&&zm<.5)for(let i=0;i<6;i++){const u=frac(s.t*.9+i/6);if(zm>.05&&u<.5)continue;vCau(lerp(2200,X+120,u),lerp(380+60*sin(i*2),Y+20,u*u),lerp(1.4,.6,u),{seed:i+3,rot:-u*7+i,mood:1.5,open:.7,smile:-.4})}
  const chew=1+.03*sin(s.t*16)*(1-die)*(1-zm);vMacro(X,Y,R,{seed:2,sx:chew*(1+.12*die),sy:(2-chew)*(1-.14*die),eaten:lerp(4,30,full),arms:zm>0?[[-.32,.5*zm*(1-wrap*.35),.2],[.36,.5*zm*(1-wrap*.35),.2]]:[],look:die>.3?[0,.8]:[.9,-.1],mood:die>.3?1.4:-.7,lid:die*.45,open:die>.3?.35:.35+.5*abs(sin(s.t*8))*(1-zm),smile:die>.3?-.4:1,fy:-.12,sens:1-die>.5?1:0});
  if(zm>.05&&die<.2){ // miếng mồi được bọc bằng chính lớp vỏ sáng
    const px=lerp(1560,1380,wrap),py=Y+4;vCau(px,py,1.7,{seed:8,mood:1.6,open:.8,smile:-.4,look:[-.8,0]});g.save();fade(zm);const a=lerp(.55,PI,wrap);for(const[c,w]of[['#a83a12',40],['#ff9a4a',30],['#ffe2b0',9]]){ring(px,py,116,c,w,PI-a,PI+a)}for(let i=0;i<9;i++){const q=PI-a+2*a*(i+.5)/9;dot(px+cos(q)*116,py+sin(q)*116,7,'#fff6d8')}g.restore();
    // vỏ bị kéo khỏi thân, đi về phía miếng mồi
    for(let i=0;i<8;i++){const q=frac(s.t*.9+i/8);for(const d of[-1,1]){g.save();fade(zm*sin(q*PI));oval(lerp(X+R*.4,px-30,q),Y+d*lerp(R*.92,120,q),17,9,'#ffe2b0',d*.5);g.restore()}}}
  if(die>.3)for(let i=0;i<4;i++){const u=frac(s.t*.8+i/4);at(X+(i%2?1:-1)*(R*.7+40*i),Y-R*.7-u*90,0,1.5*(1-u));path('M0-20Q16 0 0 12Q-16 0 0-20Z','#9fe8ff');done()}
  done();vignette(.3,'#1d0426')},
'no-het'(s){const h=s.at('Nó hét'),y=s.on('Nó hét',.35,.05,outBack),sp=max(0,s.t-h),wide=s.on('hóa chất',1.5,.2,inOut),pre=bump(s.t,h-.7,h-.15,h-.1,h+.05),[a,b]=shake(16*bump(s.t,h,h+.1,h+.7,h+1.3),s.t);camera(lerp(960,1010,wide)+a,lerp(560,540,wide)+b,lerp(1.1,.74,wide));bg('#2c0834');g.save();g.translate(960,540);g.scale(1.5,1.5);g.translate(-960,-540);vMo({b:'dem',seed:8,dx:s.t*10});g.restore();
  // khu phố tế bào, sáng đèn khi sóng tới
  const wave=(d)=>clamp((sp*430-d+220)/160);for(let r=0;r<5;r++)for(let i=0;i<9;i++){const x=-420+i*350+(r%2)*170,yy=-60+r*305,d=hypot(x-560,yy-560);if(d<470)continue;const l=sp>0?wave(d):0;_nhaTeBao(x,yy,1.12,i+r*9,{lit:l,rung:l>0&&l<1?1:l*.12})}
  // sóng tín hiệu
  if(sp>0){for(let i=0;i<7;i++){const q=frac(sp*.52-i/7+(sp*.52<i/7?-9:0));if(sp*.52<i/7)continue;g.save();fade((1-q)*.75);ring(700,560,120+q*1500,i%2?'#ffb347':'#ffe27a',46*(1-q)+6,-1.25,1.25);g.restore()}for(let i=0;i<90;i++){const a=(rand(i)-.5)*2.5,v=300+420*rand(i+7),u=sp-rand(i+3)*1.7;if(u<0)continue;const q=140+u*v;if(q>2000)continue;const x=700+cos(a)*q,y2=560+sin(a)*q;dot(x+4,y2+5,17,'#8f3a1a');dot(x,y2,15,'#ffd23d');dot(x-4,y2-5,5,'#fff7d0')}}
  const eat=sp<=0;vMacro(560,570,360+34*pre,{seed:2,eaten:16,look:[.8,-.1],mood:-.9,open:sp>0?lerp(1.25,.85+.25*sin(s.t*22),clamp(sp*2)):.3+.35*abs(sin(s.t*8)),smile:1,sx:1-.08*pre+.05*y,sy:1+.08*pre,arms:sp>0?[[-1.0,.3,.24],[1.1,.28,.24]]:[],fx:.08});
  if(eat)for(let i=0;i<4;i++){const u=frac(s.t*1.1+i/4);vCau(lerp(1500,640,u),lerp(330+i*110,600,u*u),lerp(1.5,.5,u),{seed:i+3,rot:-u*6,mood:1.5,open:.7,smile:-.4})}
  done();vMoTruoc({b:'dem',seed:8,dx:s.t*20});vignette(.28,'#160530')},
'bom-mast'(s){const b0=s.at('bung hết túi')-.12,k=s.t-b0,bung=outCubic(clamp(k/1.1)),ner=s.on('nghe thấy',.4),[a,b]=shake(24*bump(s.t,b0,b0+.06,b0+.3,b0+.9),s.t),z=s.on('tế bào mát',1.2,.4,inOut);camera(lerp(1080,960,z)+a,560+b,lerp(.94,1.08,z)-.14*bung);vMo({b:'lam',seed:4,dx:s.t*12});
  // mạch máu chạy ngang phía dưới, sẽ là nơi histamine rơi vào
  g.save();g.translate(0,20);box(-400,850,2800,400,'#8c0f3a');for(let i=0;i<9;i++)vHC((frac(rand(i)+s.t*.08)*1.4-.2)*W,960+80*rand(i+4),.8,i+s.t,{tilt:.6});vThanh(850,-1,{scroll:s.t*16,lit:.6*clamp(k-.6)});g.restore();
  // sóng hét từ nhà bên
  for(let i=0;i<4;i++){const q=frac(s.t*.55+i/4);g.save();fade((1-q)*.7*(1-bung));ring(-220,420,200+q*1100,'#ffe27a',26*(1-q)+5,-.7,.7);g.restore()}
  if(ner<1||k<0)for(let i=0;i<14;i++){const q=frac(rand(i)+s.t*.4);dot(-100+q*820,300+260*rand(i+4)+20*sin(s.t*3+i),12,'#ffd23d')}
  glow(960,470,760,'#ff8ad0',.3+.3*bung);vMast(960,470,k>0?lerp(400,335,clamp(k*3)):lerp(285,400,smooth(vEnv(s.t,.5,b0)))*(1+.022*sin(s.t*9)+.03*s.on('quả bom nước',.5)*sin(s.t*21)),{bung,shiver:k<0?ner*.35+s.on('Có báo động',.4)*.9:.1*(1-bung),mood:k<0?lerp(.3,1.4,ner):-.6,look:k<0?[-.9,0]:[0,.6],open:k>0?.9*(1-clamp(k-1)):ner*.35,seed:3});
  if(k>0){shock(960,470,k,{r:900,c:'#ffe3f6',w:60});for(let i=0;i<54;i++){const an=i*2.399,v=.5+.6*rand(i),q=300+outCubic(clamp(k/3))*900*v,x=960+cos(an)*q,yy=470+sin(an)*q*.72+k*k*70*v,op=clamp(k*.8-.7-rand(i)*.9);if(op<1){vTui(x,yy,40*(1-op*.3)*(.8+.4*rand(i+3)))}for(let j=0;j<5;j++)if(op>0){const aa=j*1.26+i,w=op*120+k*8;dot(x+cos(aa)*w,yy+sin(aa)*w+op*60,10,j%2?vHis:'#fff0a0')}}}
  done();vMoTruoc({b:'lam',seed:4,dx:s.t*22});callout(1650,190,1150,330,'TẾ BÀO MAST',{p:s.on('tế bào mát',.5,0)*(k<0?1:0),b:'#8a1c7c',size:52});tag(1420,300,'HISTAMINE',{p:clamp((k-.5)*2.4),b:vHis,c:'#4a1238',size:64});vignette(.25,'#0c1c5c')}
});

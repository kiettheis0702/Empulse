// ===== CHƯƠNG 1 =====
function phongLab(o={}){const {dx=0}=o;bg('#ff9a56','#f0673f','#b63a52');stamp('lab',0,0,W,H,()=>{for(let i=0;i<12;i++){box(i*170-20,0,84,H,i%2?'#ffffff0c':'#7a1f4a14')}
  // ô cửa trời nhiệt đới
  box(1130,70,640,430,'#8e2f52',30);clip(()=>g.roundRect(1152,92,596,386,18),()=>{box(1152,92,596,386,vgrad(92,478,'#7fe3d4','#d8f6c0'));dot(1610,190,52,'#fff3b0');box(1152,380,596,100,'#2bb3b4');box(1152,430,596,60,'#f5cf83');});box(1440,92,16,386,'#8e2f52');
  box(70,150,560,22,'#8e2f52',8);for(let i=0;i<8;i++){const h=70+50*rand(i);box(92+i*66,150-h,46,h,['#ffd36b','#7a3f8e','#5fbf9f','#ffe9c2'][i%4],10);box(100+i*66,150-h-14,30,16,'#5b2247',6);box(98+i*66,150-h*.6,34,22,'#ffffff55',4)}
  box(60,360,330,18,'#8e2f52',8);for(let i=0;i<4;i++)box(80+i*74,300-i%2*24,58,60+i%2*24,['#5b2a86','#ff7a3c','#5fae2c','#ffd36b'][i],6)});
  // cọ ngoài cửa sổ
  clip(()=>g.roundRect(1152,92,596,386,18),()=>{co(1280,470,.62,.12);co(1690,480,.5,-.1,{seed:2})});box(1440,92,16,386,'#8e2f52')}
function thoiLa(x,y,s,r,on=1){at(x+on*3*sin(T*60),y+on*2*cos(T*53),r,s);path('M-330-150C-330-210-140-220-90-170L-60 70C-120 120-300 110-330 50Z','#5b2a86');path('M-330 20C-260 60-120 60-64 30L-60 70C-120 120-300 110-330 50Z','#3a1766');path('M-250-212C-250-300-90-300-90-196' ,'#2a1048',30);dot(-210,-60,70,'#7d49b0');for(let i=0;i<9;i++){const a=i/9*TAU+T*30*on;line(-210,-60,-210+cos(a)*60,-60+sin(a)*60,'#3a1766',7)}dot(-210,-60,18,'#ffc93d');limb(-760,-520,-190,-296,330,340,-1,'#5fae9a',104);dot(-214,-292,52,'#7fc9b4');for(let i=0;i<4;i++){at(-206+i*30,-292+i*4,1.35+i*.05);box(-30,-15,76,30,i%2?'#8b5148':'#9a6054',15);done()}at(-216,-262,.7);box(-10,-14,70,28,'#7a4238',14);done();path('M-90-120L250-92L250 6L-70 20Z','#ff7a3c');path('M-80-20L250-30L250 6L-70 20Z','#d9552f');box(238,-112,40,138,'#2a1048',14);box(262,-98,14,110,'#0f0524',6);done()}
KZ.enter({'vao-luoi':{type:'cut'},'hai-con-bao':{type:'zoom',x:1060,y:560,len:.7},'ngon-chan':{type:'push',dir:'up',len:.5},'ban-sao':{type:'zoom',x:960,y:470,len:.7},'bay-muoi':{type:'iris',x:1180,y:600,len:.6},'khong-sao':{type:'zoom',x:960,y:560,len:.6},'hat-hoi':{type:'wipe',dir:'left',len:.55}});
KZ.film({
'la-co'(s){const m=s.on('leaf blower',.5,.4),v=s.on('front feet',.9,.3,inOut),fl=s.on('and the rest',.7,.1,inOut),t=s.t,G=lerp(.55,1,max(m,.35));
  const V=v*(1-fl);camera(lerp(960,760,V),lerp(540,480,V),lerp(1,1.95,V)+.008*sin(t*30)*fl);phongLab();
  gio({n:22,c:'#fff3d0',a:.5,sp:1.9,y0:250,y1:900,len:620,w:8});
  // bàn và cái que
  box(-200,930,2400,400,'#7a2450');box(-200,930,2400,26,'#a43a5c');box(560,900,330,50,'#5b1a48',14);box(700,120,34,800,'#ffd9a0',14);box(720,120,14,800,'#e0a060',8);for(let i=0;i<6;i++)box(702,200+i*120,30,6,'#c98a4a',3);
  // thằn lằn
  const A=lerp(26,64,G),q=[];for(let i=0;i<8;i++){const u=i/7;q.push([790+u*lerp(760,960,G),470+A*pow(u,.8)*sin(u*5.2-t*(11+3*fl))+u*(1-G)*180-10])}
  const ph=t*13;lan(q,{w:62,goc:PI+.08+.05*sin(t*9),look:[.7,.15],lid:lerp(.05,.0,v),mat:1.12,ha:.35+.25*sin(t*21)*fl,yem:.35,ngon:1.2,vui:-.6,chan:[{u:.05,x:716,y:410,b:-1,r:PI,xa:1,l:58},{u:.4,x:q[4][0]+150,y:q[4][1]-86+20*sin(ph),b:1,r:-.2,xa:1,xoe:.6,l:62},{u:.43,x:q[4][0]+190,y:q[4][1]+78+22*sin(ph+1),b:-1,r:.25,xoe:.6,l:62},{u:.07,x:718,y:556,b:1,r:PI,l:58}]});
  // ngón bám vòng qua que
  for(const yy of[410,556])for(let i=0;i<4;i++)box(698,yy-26+i*15,40,11,i%2?DA.toi:'#74bf35',6);
  // vụn lá, giấy bay
  for(let i=0;i<14;i++){const k=frac(rand(i)+t*(.55+.4*rand(i+3))),x=lerp(300,2200,k),y=300+560*rand(i*3+1)+50*sin(t*5+i);at(x,y,t*6+i,.5+.5*rand(i));path('M-26 0Q0-22 26 0Q0 22-26 0',['#5fae2c','#ffc93d','#d9552f'][i%3]);done()}
  done();thoiLa(lerp(120,360,outBack(clamp(t/.45+.55)))-700*v*(1-fl),480,1.0,.02,1);vignette(.28,'#4a0f3a')},
'vao-luoi'(s){const L=s.hit('lets go'),N=s.hit('lands softly'),of=s.on('a little offended',.7,.3,inOut),gx=clamp((L+.1)/(s.at('lands softly')-s.at('lets go')+.1)),t=s.t;
  const px=L<-.1?620:lerp(620,2500,gx),py=L<-.1?520:520-300*sin(gx*PI)*.75+gx*150,cx=lerp(760,2480,L<-.1?0:inOut(gx)),z=lerp(lerp(.92,1,gx),1.75,of);
  camera(lerp(cx,2500,of),lerp(540,585,of),z);
  // hậu cảnh dài: tường, tủ, cửa sổ trôi
  for(let k=-1;k<2;k++){g.save();g.translate(k*W,0);if(abs(k*W+960-cx)<2400){box(-2,-400,W+4,1900,vgrad(0,H,'#ff9a56','#f0673f','#b63a52'));for(let i=0;i<12;i++)box(i*160,-400,80,1900,i%2?'#ffffff0c':'#7a1f4a14');box(200,130,520,340,'#8e2f52',26);box(222,152,476,296,vgrad(152,448,'#7fe3d4','#d8f6c0'),14);clip(()=>g.rect(222,152,476,296),()=>{box(222,390,476,60,'#2bb3b4');co(360,460,.5,.1,{seed:k});co(610,470,.42,-.2,{seed:k+3})});box(980,300,620,20,'#8e2f52',8);for(let i=0;i<8;i++){const h=60+60*rand(i+k*9);box(1000+i*72,300-h,50,h,['#ffd36b','#7a3f8e','#5fbf9f','#ffe9c2','#ff7a3c'][(i+k+5)%5],9)}}g.restore()}
  box(-2400,930,7200,500,'#7a2450');box(-2400,930,7200,26,'#a43a5c');
  box(560,120,30,820,'#ffd9a0',14);box(576,120,14,820,'#e0a060',8);
  // lưới
  const h=N>0?nay(N,2.2,2.6):0,dy=N>0?150*(1-h*.8)*an(N,14):0;const nx=2500,ny=640;box(2050,300,26,640,'#5b1a48',10);box(2924,300,26,640,'#5b1a48',10);const f=(u,v)=>[lerp(2070,2930,u),lerp(360,820,v)+(dy)*sin(u*PI)*lerp(.4,1,sin(v*PI))+30*sin(u*PI)];
  g.save();fade(.9);for(let i=0;i<=16;i++)poly(Array.from({length:9},(_,j)=>f(i/16,j/8)),i%2?'#fff0cf':'#ffd9a0',4,false);for(let j=0;j<=9;j++)poly(Array.from({length:17},(_,i)=>f(i/16,j/9)),j%2?'#fff0cf':'#ffd9a0',4,false);g.restore();line(2070,360,2930,360,'#5b1a48',14);
    if(N<=0){const r=L<-.1?0:gx*TAU*1.0,A=L<-.1?58:26,q=[];const st=L<-.1;for(let i=0;i<8;i++){const u=i/7;q.push(st?[80+u*900,-20+A*pow(u,.8)*sin(u*5.2-t*14)]:[60+u*620,40*sin(u*4-t*16)])}
    at(px,py,-r,.86);if(!st)g.translate(-300,0);lan(q,{w:62,goc:PI,look:[.6,-.2],lid:0,mat:1.18,ha:st?.5:1,ngon:1.2,yem:.3,chan:st?[{u:.05,x:-10,y:-66,b:-1,r:PI,xa:1},{u:.4,x:640,y:-110+20*sin(t*13),b:1,r:-.2,xa:1,xoe:.6},{u:.43,x:690,y:70+22*sin(t*13),b:-1,r:.25,xoe:.6},{u:.07,x:-10,y:60,b:1,r:PI}]:[{u:.05,x:-30,y:-130+30*sin(t*19),b:-1,r:-2,xa:1},{u:.4,x:420,y:-140,b:1,r:-1,xa:1},{u:.43,x:430,y:140,b:-1,r:1},{u:.07,x:-30,y:130+30*cos(t*17),b:1,r:2}]});done();
    if(st)gio({n:18,c:'#fff3d0',a:.55,sp:2.4,y0:250,y1:900,len:700,w:8});else for(let i=0;i<5;i++)line(px-260-i*30,py-120+i*60,px-520-60*rand(i),py-100+i*60,'#fff0cf88',8)}
  else{const sit=an(N-.3,3),yy=ny+dy+40-14,q=[[nx-70,yy-150],[nx+10,yy-128],[nx+90,yy-60],[nx+150,yy+6],[nx+60,yy+44],[nx-90,yy+38],[nx-190,yy+10],[nx-230,yy-60+14*sin(t*3)]];
    at(nx,yy,.5*nay(N,1.4,3));g.translate(-nx,-yy);lan(q,{w:54,goc:PI-.1-.12*of,look:of>.2?[-.05,.55-.5*of]:[sin(t*18)*.6*(1-sit),cos(t*18)*.6*(1-sit)],lid:lerp(0,.62,of),mat:1.15,vui:-.8*of,ngon:1.15,vach:1,chan:[{u:.08,x:nx-120,y:yy+44,b:1,r:PI-.3,xa:1},{u:.1,x:nx-30,y:yy+56,b:1,r:PI-.1},{u:.38,x:nx+230,y:yy+50,b:-1,r:.2}]});done();
    // chiếc lá đậu trên đầu
    const lf=s.t-s.at('completely fine');if(lf>0){const k=an(lf,2.2);at(lerp(nx-420,nx-128,k),lerp(120,yy-222,k)+(1-k)*60*sin(lf*5),lerp(2,.2,k)+.1*sin(t*2),1.5);path('M-40 0Q-6-34 40 0Q-6 30-40 0',X.la3);line(-40,0,36,0,X.la,4);done()}}
  // lưới phía trước con vật
  if(N>0){g.save();fade(.8);for(let i=3;i<=13;i+=1)poly([f(i/16,.62),f(i/16,.8),f(i/16,1)],'#fff0cf',4,false);for(let j=6;j<=9;j++)poly(Array.from({length:17},(_,i)=>f(i/16,j/9)),'#ffd9a0',4,false);g.restore()}
  if(L<.5){const k=outBack(clamp((t+.1)/.4))*(1-inCubic(clamp((L-.05)/.4))),w=lerp(.35,1,smooth(t/max(.5,s.at('lets go'))))+.012*sin(t*37);at(1390,700,0,1.25*k);dot(8,12,214,'#4a0f3a66');dot(0,0,210,'#5b1a48');dot(0,0,186,X.giay);for(let i=0;i<=20;i++){const a=PI*.8+i/20*PI*1.4;line(cos(a)*170,sin(a)*170,cos(a)*(i%5?152:138),sin(a)*(i%5?152:138),i>15?'#d9552f':'#5b2a86',i%5?5:9)}ring(0,0,166,'#ff7a3c',16,PI*.8+1.4*PI*.76,PI*.8+1.4*PI);at(0,0,PI*.8+1.4*PI*w*.9);poly([[-30,-11],[140,0],[-30,11]],'#d9552f');done();dot(0,0,24,'#5b1a48');if(k>.82){g.save();fade(clamp((k-.82)/.12));if(w>.5)text(0,92,enNum(round(170*w)),66,{c:'#5b1a48',w:900});text(0,146,'km/h',40,{c:'#8e2f52',w:800});g.restore()}done()}
  done();vignette(.28,'#4a0f3a')},
'hai-con-bao'(s){const a=s.hit('Two real'),t=s.t,z=lerp(1.12,1,s.p),b=s.on('lizards that',.9,.3,inOut);camera(lerp(960,1010,b),lerp(540,600,b),z*lerp(1,2.3,b));bg('#0f8fa6','#0b6f98','#0a4d86');
  for(let i=0;i<26;i++){g.save();fade(.16);oval(W*rand(i)*1.2-200,H*rand(i+9)*1.2-100,260*rand(i+4)+80,60,'#5fe0d0',.3);g.restore()}
  // chuỗi đảo
  const D=[[520,430,1.3,.3],[760,330,.7,1],[990,590,1.7,.2],[1290,480,1.05,.8],[1510,690,1.35,2.2],[700,760,.9,2.6],[1130,860,.65,.4],[1700,420,.7,1.1]];
  D.forEach(([x,y,k,r],i)=>{at(x,y,r,k);blob(0,0,118,'#53dcc9',{seed:i,amp:.14,sp:0,sy:.62});blob(0,0,92,'#fff0b8',{seed:i,amp:.16,sp:0,sy:.6});blob(4,-2,70,'#8fd23a',{seed:i,amp:.16,sp:0,sy:.56});for(let j=0;j<13;j++)dot(-48+96*rand(i*9+j),-20+40*rand(i*5+j*3),9+5*rand(j),j%2?'#3f9a3c':'#5fbb35');done()});
  // tàu nhỏ tránh bão
  // hai xoáy bão, đi chéo lần lượt
  const xoay=(k,seed,c)=>{if(k<=-.05||k>=1.05)return;const x=lerp(2400,-520,k),y=lerp(1050,120,k)+(seed?-60:60),R=560;at(x,y,-t*1.9);
    g.save();fade(.35);dot(0,0,R*1.05,'#07345f');g.restore();for(let j=0;j<5;j++){const pts=[];for(let i=0;i<=26;i++){const u=i/26,aa=j/5*TAU+u*4.6,rr=60+R*pow(u,1.05);pts.push([cos(aa)*rr,sin(aa)*rr])}g.lineJoin='round';dai(pts,u=>14+130*sin(PI*pow(u,.55))*.62,c[1])}for(let j=0;j<5;j++){const pts=[];for(let i=0;i<=26;i++){const u=i/26,aa=j/5*TAU+.12+u*4.6,rr=66+R*.94*pow(u,1.05);pts.push([cos(aa)*rr,sin(aa)*rr])}dai(pts,u=>8+92*sin(PI*pow(u,.55))*.6,c[0])}
    ring(0,0,86,c[0],52);dot(0,0,60,'#0a4d86');done();};
  xoay((t+.9)/4.2,0,['#ffffff','#bfe3f0']);xoay((a+.5)/4.4,1,['#f3e6ff','#b9a4e0']);
  // sau bão: những con còn lại bò ra bãi
  if(b>0)for(let i=0;i<7;i++){const k=outBack(clamp(b*1.6-i*.12));lanTren(990+196*cos(i*.9+.3)*(1+.12*sin(t*.8+i)),596+112*sin(i*.9+.3),i*.9+.3+PI/2,.36*k,{mau:1,ngon:1.7,vay:t*5+i,di:t*6+i})}
  done();vignette(.35,'#052a50')},
'ngon-chan'(s){const p=s.on('stickier',.5,.3,outBack),q=s.on('No lizard',.7,.25,inOut),w=s.on('So who',.8,.25,inOut),t=s.t;bg('#ffe0b0','#ffb27a','#e8745e');
  // nhìn xuyên kính từ dưới: phòng sáng, đèn, mặt thằn lằn
  camera(lerp(960,lerp(1130,820,q),max(p*.4,q)),lerp(560,lerp(520,470,w),1),lerp(1.05,lerp(1.16,1.0,q),p));
  for(let i=0;i<4;i++){g.save();fade(.35);poly([[200+i*430,-100],[330+i*430,-100],[-60+i*430,1200],[-260+i*430,1200]],'#fff6da');g.restore()}
  // thân mờ phía sau kính
  const br=6*sin(t*2.2);blob(1130,190+br,760,X.la2,{seed:2,amp:.04,sy:.5});blob(1150,240+br,690,X.bung,{seed:2,amp:.04,sy:.46});for(let i=0;i<7;i++)curve(700+i*150,20+br,680+i*150,220,710+i*150,470-abs(i-3)*30+br,'#e3dc84',9);
  at(420,330+br,-.06);path('M-250 60C-260-110-60-190 130-150C300-110 380 0 360 90C330 190 120 210-40 190C-170 180-246 150-250 60Z',X.la);path('M-236 90C-120 130 180 140 354 100C330 190 120 210-40 190C-150 180-220 150-236 90Z',X.bung);curve(-230,96,60,170,340,96,X.la3,10);dot(-206,34,9,X.la3);dot(-160,20,9,X.la3);for(const d of[-1,1]){const ex=d<0?-20:210;dot(ex,-96,92,X.la2);dot(ex,-96,80,lite(X.la,.25));eye(ex,-96,66,{look:[w>0?lerp(.2,sin(t*2.2)*.7,w):.25,.55-.4*w],lid:lerp(.08,.0,w),lidc:X.la2,iris:'#3a1550'})}done();
  // bàn chân ép kính
  const ban=(x,y,r,S,k,lk)=>{const e=lerp(1.35,1,k);at(x,y,r,S*e);g.save();fade(.25);oval(20,26,190,150,'#7a2a4a');g.restore();box(-420,-52,420,104,X.la2,50);for(let i=0;i<5;i++){const a=(i-2)*.5,l=[190,236,262,244,196][i];at(0,0,a);box(0,-22,l-40,44,X.la2,22);const W0=lerp(46,74,k)*(lk===i?1.18:1),H0=lerp(66,86,k);oval(l+10,0,H0,W0,X.la2);oval(l+10,0,H0*.9,W0*.88,'#e7f58c');for(let j=0;j<7;j++){const xx=l-H0*.62+j*H0*.23,hh=W0*.8*sqrt(max(.05,1-pow((xx-l-10)/(H0*.92),2)));curve(xx,-hh,xx+12,0,xx,hh,'#a8cf4a',6)}path(`M${l+10+H0*.9} -8l34 8l-34 8Z`,X.den);done()}dot(0,0,84,X.la2);dot(0,0,66,'#d8ee7c');dot(-14,-10,22,'#c3df60');done()};
  const nh=s.hit('stickier');ban(1120,700,-2.45,1.0,p,2);if(q>0)ban(lerp(200,560,q),lerp(1300,860,q),-.9,.82,q,1);
  if(nh>0)shock(1000,560,nh,{r:760,c:'#ffffff',w:26,dur:.7});
  // vệt phản chiếu trên kính
  g.save();fade(.22);poly([[-200,900],[900,-200],[1080,-200],[-200,1080]],'#ffffff');poly([[1200,1200],[2200,200],[2260,200],[1290,1200]],'#ffffff');g.restore();
  if(w>0){text(1470,760,'?',lerp(200,330,outBack(w)),{c:'#7a1f4a',w:900})}
  done();vignette(.25,'#7a1f3a')},
});

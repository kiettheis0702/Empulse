// ===== PHIM HAI: THE CRUNCH. Đỏ → lam → trắng, dựng nhanh dần, máy lao vào =====
function banhRang(x,y,R,n,rot,c=['#5e0c1c','#d43040','#ffb09a']){at(x,y,rot);for(let i=0;i<n;i++){at(0,0,i/n*TAU);poly([[-R*.13,-R*.92],[R*.13,-R*.92],[R*.085,-R*1.16],[-R*.085,-R*1.16]],c[0]);done()}dot(0,0,R,c[0]);dot(-R*.02,-R*.02,R*.93,c[1]);ring(0,0,R*.74,c[2],R*.05);for(let i=0;i<6;i++){at(0,0,i/6*TAU);oval(0,-R*.47,R*.13,R*.18,c[0]);done()}dot(0,0,R*.2,c[2]);dot(0,0,R*.1,c[0]);done()}
// sóng ánh sáng dạng dải: từ (x,y) tới (u,v), bước sóng lam, biên độ am
function song(x,y,u,v,lam,am,c,w,ph=0,a=1){const L=hypot(u-x,v-y),q=atan2(v-y,u-x),n=clamp(ceil2(L/lam*14),20,260);at(x,y,q);fade(a);g.beginPath();for(let i=0;i<=n;i++){const X=i/n*L,k=sin(PI*i/n);g[i?'lineTo':'moveTo'](X,am*pow(k,.35)*sin(X/lam*TAU-ph))}pen(c,w);done()}
// mũi tên tua nhanh
const tuaNhanh=(x,y,s,c)=>{at(x,y,0,s);for(const d of[0,54])poly([[-50+d,-46],[8+d,0],[-50+d,46]],c);done()};
KZ.enter({'phim-hai':{type:'iris',x:960,y:540,len:.6},'canh-cu':{type:'cut'},'dung-lai':{type:'wipe',dir:'left',len:.45},'xanh-dan':{type:'fade',len:.4,c:'#5a0a1c'},'chat-cho':{type:'push',dir:'left',len:.4}});
KZ.film({
'phim-hai'(s){const t1=s.on('goes the other way',.9,.2,inOut),ti=s.on('gets tired',1.6,.1),st=s.on('fades to nothing',.6,.1),r=s.on('turns into a pull',.8,.2,x=>x*x),a0=s.at('goes the other'),w=min(s.t,a0)*1.4+max(0,min(s.t,s.at('fades to nothing'))-a0)*.55*(1-.5*ti)-max(0,s.hit('turns into a pull')+.1)*3.2;
  bg('#2a040e','#7a0c20','#e23238','#ff9a80');const k=inOut(s.t/3);camera(lerp(760,960,k),lerp(420,540,k),lerp(1.45,1,k),lerp(-.12,0,k)-.05*r);for(let i=0;i<8;i++)curve(-100,120+i*150,900,60+i*150+60*sin(i),2100,160+i*140,'#9a1428',20);
  const A=['#3e0614','#7a1024','#b8283c'],B=['#7a4a40','#ffe0cc','#ffffff'],C=['#5e0c1c','#ff5a50','#ffc4ac'];banhRang(330,300,300,16,w,A);banhRang(1740,1080,300,18,-w*.9+.1,A);banhRang(790,120,170,10,-w*1.7,B);banhRang(1590,560,215,13,w*1.25,C);banhRang(370,900,250,14,-w*1.2+.2,B);
  const tx=s.on('turns into a pull',.7,-.1);
  if(tx<1)num(960,560,250*(1-tx),lerp(.1,-1,t1),{c:['#5e0c1c','#e0404a','#ffc4ac']});
  hatBap(lerp(1590,1330,tx),lerp(560-250-126,300,tx)+8*abs(sin(s.t*9))*(1-st),.95,{kinh:1,look:[0,.2],smile:lerp(.5,-.3,ti),open:.3*ti,moHoi:ti*(1-r),rot:-.3*r,lf:[-34+34*sin(w*6)*(1-st),130-14*max(0,cos(w*6))],rf:[34-34*sin(w*6)*(1-st),130-14*max(0,-cos(w*6))]});
  if(tx>0){glow(960,560,900*tx,'#ff8a70',.8);for(let i=0;i<26;i++){const q=frac(rand(i)+s.t*.9),a=rand(i*3)*TAU+q*1.4,R=lerp(1250,120,q*q);g.save();fade(tx*sin(q*PI));line(960+cos(a)*R,560+sin(a)*R*.7,960+cos(a+.06)*(R+130),560+sin(a+.06)*(R+130)*.7,i%2?'#ffffff':'#ffb0a0',12);g.restore()}
    at(960,560,.03*sin(s.t*2),outBack(tx)*(1-.05*sin(s.t*6)*tx));text(0,0,'THE CRUNCH',240,{c:'#fff4ee',w:900,outline:36,oc:'#5e0c1c'});done()}
  done();vignette(.4,'#1a0208')},
// đúng khung mở của phim một, rồi lùi ra: hạt bắp đang lăn sơn đỏ lên chính cảnh cũ
'canh-cu'(s){const o=s.on('You start to think',1.5,.15,inOut),m=smooth(s.t/6),X=lerp(1800,2130,clamp((s.t-s.at('You start')+.2)/3.4)),lan=sin(s.t*3.4);
  bg('#1c0208','#4a0816','#2a040e');camera(lerp(930+30*m,1190,o),lerp(600-12*m,560,o),lerp(1.12+.05*m,.7,o),lerp(0,.02,o));
  if(o>0){for(let i=0;i<14;i++)box(-700+i*230,-700,110,2100,'#360612');box(-900,1130,3800,900,'#6b0f22');for(let i=0;i<9;i++)line(-900+i*420,1130,-1300+i*520,2000,'#4e0a1c',10);for(const x of[60,1900])poly([[x,1000],[x+40,1000],[x+190,1330],[x+140,1330]],'#9a5a3a');box(-300,-160,2660,1310,'#c98a5a',10)}
  clip(()=>g.rect(-262,-122,2584,1236),()=>{ngonDoi('hong',{gio:.12,xaDx:s.t*6,ve(){glow(300,700,620,'#ff9a7a',.9);dot(300,690,120,'#ffe6da');for(let i=0;i<8;i++)manhMay((i*330+s.t*46)%2700-300,170+130*rand(i*3),.9+.4*rand(i),i%2?'#ff9a84':'#c92a3a',i+2)},matDat(){for(let i=0;i<5;i++){const x=1900-frac(s.t*.05+i*.06)*2300,y=360+40*sin(i*2),f=14*sin(s.t*9+i);curve(x-26,y-f,x-10,y-10,x,y,'#24040e',6);curve(x,y,x+10,y-10,x+26,y-f,'#24040e',6)}}});
    if(o>0)clip(()=>g.rect(X,-122,700,1236),()=>{ngonDoi('cam',{gio:.15,ve(){stars({n:20,seed:3});for(let i=0;i<9;i++)manhMay(120+i*280,150+130*rand(i*3),1,i%2?'#ffd29a':'#f2955a',i+2)}})})});
  if(o>0){// mép sơn ướt, thang, con lăn
    for(let i=0;i<13;i++){const y=-110+i*98,l=20+50*rand(i*3);box(X-30,y,46+18*sin(i*2),70,'#c8202e',24);if(i%3===0)box(X-4,y+30,13,l+40*frac(s.t*.2+i*.3),'#e8323a',7)}
    for(const d of[0,150])line(X+170+d,420,X+110+d*1.4,1290,'#ffd0a0',18);for(let i=0;i<8;i++)line(X+166-i*7,520+i*98,X+320+i*1,520+i*98,'#e0a070',13);
    const ry=lerp(330,640,.5+.5*lan);box(X-46,ry-90,58,180,'#ffe0cc',16);box(X-46,ry-90,58,60,'#ff5a50',16);curve(X+12,ry,X+70,ry,X+92,ry+74,'#8a95a8',12);hatBap(X+250,600,1.35,{kinh:1,look:[-.8,lan*.5],smile:.7,rot:.05*lan,lh:[-112,lerp(-60,70,.5+.5*lan)],rh:[92,70],lf:[-30,132],rf:[40,132]});
    box(X+470,1090,170,150,'#d9dfe8',12);oval(X+555,1092,85,24,'#ff4a4a')}
  done();vignette(.35,'#1a0208')},
'tua-nhanh'(s){const h=s.hit('leans on'),c1=s.at('A million')-.15,c2=s.at('The Sun gets old')-.12;
  if(s.t<c1){// cùi chỏ đè lên nút tua
    const p=outBack(clamp((h+.1)/.35)),[qx,qy]=h>0&&h<.4?shake(20*(1-h/.4)):[0,0];bg('#7a0c20','#c81e30','#ff6a58');rays(1000,900,{n:16,c:'#ffb09a',a:.18});camera(960+qx,540+qy,lerp(1.25,1,smooth(s.t/1.6)),-.05);
    poly([[-200,1300],[260,690],[1700,640],[2200,1300]],'#3e0614');poly([[250,700],[1705,650],[1735,692],[235,744]],'#6b1024');for(let i=0;i<3;i++){const x=430+i*150;oval(x,840+20*i*0,54,30,'#24030b');oval(x,828,54,30,i===2?'#ffc4ac':'#a8283c')}
    const d=34*p;oval(1080,880,250,104,'#24030b');box(840,826+d-10,480,60-d*.5,'#8a1024');oval(1080,820+d,240,96,'#ff4a44');oval(1070,808+d,214,78,'#ff7a6a');at(1080,812+d,0,1.5,.72);tuaNhanh(0,0,1,'#fff4ee');done();
    const y=lerp(330,430,p);thienHa(1300,y,330,'cam',{mu:'chuong',look:[.8,-.5],smile:.5,open:.15+.4*abs(sin(s.t*9)),tilt:-.22*p,rot:s.t*.3,quang:.2,tay:[[-66,lerp(70,104,p)],[92,40+10*sin(s.t*9)]]});hopBong(1720,560,.95,{rot:.1});done();if(p>.3)speedLines({n:34,c:'#ffe0cc',a:.55*p,sp:2.4});vignette(.35,'#1a0208');return}
  if(s.t<c2){// triệu hoàng hôn thành một dải: rừng và núi thở, không chớp sáng
    const q=s.t-c1,k=q/(c2-c1);camera(lerp(1100,900,k),lerp(500,600,k),lerp(1.35,.98,smooth(k*1.6)),lerp(.04,-.03,k));bg('#3a0614','#b01c2c','#ff6a4a','#ffc09a');
    for(let j=0;j<4;j++){g.beginPath();g.ellipse(760,900,1050,760,0,PI,TAU);pen(['#ff8a5a55','#ffb07a','#ffe0b0','#fffaf0'][j],[190,120,64,20][j])}for(let i=0;i<26;i++){const a=PI+frac(i/26+q*.34)*PI,b=a-.05;const X=760+cos(a)*1050,Y=900+sin(a)*760;oval(X,Y,66,46,'#ffffff99',a+PI/2);}
    for(let i=0;i<14;i++){const x=2300-frac(rand(i)+q*(.9+rand(i*3)))*3000;oval(x,130+rand(i*5)*330,360,20+26*rand(i*7),i%2?'#ff9a84aa':'#d9303caa')}
    hills(700+20*sin(q*3),'#8a1428',{amp:60+20*sin(q*2),seed:3,dx:q*160});hills(790,'#6b0f22',{amp:54,seed:8,dx:q*240});const D=[];for(let x=-300;x<=2300;x+=50)D.push([x,doiY(x)+30*sin(q*2+x*.004)]);poly([[-300,1500],...D,[2300,1500]],'#4e0a1c');
    for(let i=0;i<24;i++){const x=-100+i*92+30*rand(i),u=.5+.5*sin(q*5.2+i*1.1);if(x>1010&&x<1400)continue;tree(x,doiY(x)+34,(.35+.9*u)*(.7+.5*rand(i)),{c:i%3?'#8f1a30':'#c23038',tr:'#24040e',kind:i%4===0?'pine':'round',seed:i})}
    nha(1190,doiY(1190)+8+30*sin(q*2+4.8),1.18,{});done();speedLines({n:40,c:'#fff0e0',a:.4,sp:3});vignette(.35,'#1a0208');return}
  // giữa hai miếng bỏng, Mặt Trời già đi
  const q=s.t-c2,k=smooth(q/2.6),R=lerp(170,560,k),mau=mix('#ffd98a','#c81e24',k),X=780,Y=lerp(560,470,k),u=clamp(q/.75),u2=clamp((q-2.35)/.6);bg(mix('#ff8a5a','#3a0614',k),mix('#ffb88a','#8a1020',k),mix('#ffe0b8','#e23a30',k));camera(960,540,lerp(1,1.05,k));
  sun(X,Y,R,{c:mau,hot:mix('#fff6d0','#ff8a5a',k),edge:mix('#ff9a3a','#8a0c1c',k),halo:1.5});eyes(X,Y-R*.08,R*.17,{gap:3,look:[.6,.35],shut:lerp(blink(s.t),.45,k),iris:'#3e0614',bc:'#ffffff'});for(const d of[-1,1])if(k>.3)path(`M${X+d*R*.1} ${Y-R*.34}Q${X+d*R*.3} ${Y-R*.5} ${X+d*R*.48} ${Y-R*.28}Q${X+d*R*.3} ${Y-R*.36} ${X+d*R*.1} ${Y-R*.34}Z`,alpha('#ffffff',(k-.3)*2));mouth(X,Y+R*.3,R*.4,{smile:lerp(.8,-.1,k),c:'#5e0c1c'});if(k>.4)for(const d of[-1,1])for(let i=0;i<2;i++)curve(X+d*R*(.5+i*.08),Y+R*(.02+i*.1),X+d*R*.6,Y+R*(.08+i*.1),X+d*R*(.62+i*.04),Y+R*(.2+i*.1),alpha('#8a0c1c',(k-.4)*1.6),R*.022);
  hills(960,'#4e0a1c',{amp:40,seed:3});done();
  const mieng=q<1?u:u2,hx=lerp(1500,1880,smooth(mieng)),hy=lerp(700,560,smooth(mieng))-120*sin(PI*mieng);hopBong(1420,900,1.6,{rot:-.06});tayBan(hx+30,hy+150,1.35,-.35,{dir:1});bongHoa(hx-40,hy-6,46,3);tayBan(hx+30,hy+150,1.35,-.35,{dir:1,truoc:1});vignette(.35,'#1a0208')},
'dung-lai'(s){const st=s.hit('it stops'),t1=min(s.t,s.at('it stops')),g0=x=>1-exp(-x*.42),k=g0(t1)/g0(s.at('it stops')),R=lerp(250,425,k),ph=14*(1-exp(-t1*.33))*2.6,py=st>0?.05:.5+.5*sin(ph),b=s.on('eleven billion',.4,.1)*(1-s.on('Then at',.3,0)),c=s.on('one point seven',.5,.1);
  bg('#4a0614','#a8142a','#e84a44');rays(700,560,{n:22,c:'#ff9a84',a:.12});const v=inOut((s.t-.9)/2.2),z=st>-.4?inOut((st+.4)/1):0,[qx,qy]=st>0&&st<.7?shake(16*(1-st/.7)):[0,0];camera(lerp(lerp(1290,960,v),900,z)+qx,lerp(lerp(700,540,v),480,z)+qy,lerp(lerp(1.7,1,v),1.22,z),lerp(.05,-.02,v));
  box(-400,940,2900,700,'#3e0614');box(-400,940,2900,16,'#ff7a6a');for(let i=0;i<12;i++)oval(-100+i*200,1010+20*(i%3),60,10,'#5e0c1c');
  // quả bóng không gian: lưới kinh vĩ và thiên hà bên trong
  const X=690,Y=935-R*1.01,ry=st>0?1+.012*sin(st*22)*exp(-st):1;softShadow(X,950,R*.8,30,.5);curve(1335,880,1080,1010,X+R*.35,925,'#24030b',30);curve(1335,872,1080,1002,X+R*.35,917,'#8a95a8',12);
  at(X,Y,0,ry,2-ry);dot(0,0,R,rgrad(-R*.3,-R*.4,0,R*1.4,'#ff9a84','#c81e34','#5a0a28'));clip(()=>g.arc(0,0,R,0,TAU),()=>{for(let i=-3;i<=3;i++){g.beginPath();g.ellipse(0,0,abs(i)*R*.31+1,R,0,0,TAU);pen('#ffd0c455',5);g.beginPath();g.ellipse(0,i*R*.29,R*sqrt(max(0,1-i*i*.084)),R*.1,0,0,TAU);pen('#ffd0c455',5)}
    for(let i=0;i<9;i++){const a=i*2.4+.3,q=R*.27*sqrt(i);thienHa(cos(a)*q,sin(a)*q,62+16*rand(i),['vang','cam','hong','bac','tim','ngoc','lam','vang','cam'][i],{rot:s.t*.3+i,quang:.1,smile:lerp(.7,-.1,k),look:[cos(a)*.6,sin(a)*.6]})}});ring(0,0,R-8,'#ffe0d4aa',9);shine(0,0,R,.55);done();
  // vòng "hôm nay" ở lại để so
  g.save();g.setLineDash([26,18]);ring(X,935-250*1.01,250,'#fff4ee',7);g.restore();
  // bơm tay
  box(1300,690,70,230,'#8a95a8',12);box(1300,690,24,230,'#c4ccd9',12);box(1262,905,146,34,'#24030b',10);const hy=lerp(690,560,py);line(1335,hy,1335,700,'#d9dfe8',14);box(1262,hy-18,146,30,'#ff5a50',14);
  const met=clamp(k*1.3-.3);hatBap(1475,st>0?838:770-40*py,1.25,{kinh:1,look:[-.6,.2],moHoi:met,smile:lerp(.6,-.4,met),open:.35*met*abs(sin(s.t*3)),lh:st>.1?[-96,64]:[-(1475-1370)/1.25,(hy-(770-40*py))/1.25+4],rh:[96,60],lf:st>.1?[-88,82]:[-34,135+24*py],rf:st>.1?[80,84]:[44,135+24*py],rot:st>.1?.06*sin(s.t*2):-.08+.12*py});
  done();if(b>0)tag(1430,200,'+11 billion years',{p:b,size:66,b:'#5e0c1c'});if(c>0)tag(1430,220,'1.7×',{p:c,size:130,b:'#5e0c1c'});vignette(.35,'#1a0208')},
// thời gian đứng: máy lượn quanh, mọi thứ treo lơ lửng; rồi tất cả ngoái lại
'quay-dau'(s){const h=s.hit('every galaxy turns'),q=h>-.1?h+.1:0,r=pow(clamp((h-1.2)/2.4),2.2),dx=lerp(-300,300,smooth(s.t/s.d)),t0=s.t*.02;bg('#4a0614','#c01c34','#ff8a78');glow(960,520,1000,'#ffd0c0',.55);const Z=(x,z)=>960+(x-dx)*z;
  stars({n:120,seed:9,c:['#ffe0d4','#ffffff'],t:1,dx:dx*.4});
  camera(960,540,lerp(1.08,1,s.p)+.35*r,.03*sin(s.t*.5));const L=[[-760,190,.55,'tim','no'],[-260,150,.5,'bac',''],[330,170,.52,'ngoc','len'],[820,240,.56,'vang','kinhtron'],[-560,520,.8,'cam','chuong'],[640,560,.82,'lam','chop'],[-1080,760,.9,'hong','hoa'],[60,860,1.1,'vang','no'],[1120,820,1,'cam','kinh'],[-420,900,1.25,'lam','kinhtron']];
  L.forEach(([x,y,z,m,u],i)=>{const v=clamp((q-(i*7%10)*.07)/.5),X=lerp(Z(x,z),960+(Z(x,z)-960)*.74,r),Y=lerp(y,540+(y-540)*.86,r),R=210*z,lat=cos(v*PI);// v: 0 lưng, 1 mặt
    if(q<=0||lat>0){at(X,Y,0,q>0?max(.08,lat):1,1);dia(0,0,R,m,{rot:i+t0,ng:-.18});dot(0,0,R*.42,rgrad(0,0,0,R*.44,TH[m][3],TH[m][2]));if(u&&u!=='kinh'&&u!=='kinhtron')muTH(u,R);done()}
    else{at(X,Y,0,max(.08,-lat),1);thienHa(0,0,R,m,{mu:u||undefined,rot:i-q*2.4,look:[clamp((960-X)/700,-1,1)*.4,.1],smile:-.1,open:.25+.2*r,brow:.8,quang:.2});done()}});
  // hạt bắp và bỏng treo giữa trời
  const y=530+(q>0?-14*sin(q*9)*exp(-q):0),X=Z(-10,.95);for(let i=0;i<9;i++){const a=i*.7,d=150+40*rand(i);bongHoa(X-120+cos(a)*d*1.3-40*(i%3),y-120+sin(a)*d+q*q*70*(1-r),24,i,t0*9)}at(X-190,y+20,.9,1);hopBong(0,0,.62);done();
  hatBap(X,y,1.25,{t:q>0?s.t:1,kinh:1,rot:.35-.35*clamp(q*2),lf:[-70,96],rf:[74,110],lh:[-110,-30],rh:[112,-60],open:.35,smile:0,look:[.5,0],shut:0});
  if(r>0)for(let i=0;i<30;i++){const u=frac(rand(i)+s.t*1.1),a=rand(i*3)*TAU,R=lerp(1300,260,u);g.save();fade(r*sin(u*PI)*.8);line(960+cos(a)*R,540+sin(a)*R*.7,960+cos(a)*(R+150),540+sin(a)*(R+150)*.7,'#fff4ee',9);g.restore()}
  done();vignette(.4,'#2a040e')},
'xanh-dan'(s){const b=s.on('Now it arrives',1.8,.1,inOut),t0=s.at('Light from'),m=.06+.94*b,H0=640;const c1=mix('#4a0614','#06184a',m),c2=mix('#c01c34','#1c5ad0',m),c3=mix('#ff8a78','#9adcff',m);camera(lerp(1040,900,s.p),lerp(470,560,smooth(s.t/2.5)),lerp(1.3,1.04,smooth(s.t/3)),0);
  const lam=lerp(185,46,b),mau=mix('#ff3a44','#5ac8ff',b),am=lerp(44,30,b);const troi=()=>{box(-400,-500,2800,H0+500,vgrad(-100,H0,c1,c2,c3));stars({n:90,seed:12,a:.9});// vệt màu mới lan từ xa tới
     if(b>0&&b<1)for(let i=0;i<3;i++)ring(1330,250,(b*2200-i*90),alpha('#bfe8ff',.4*(1-b)),46);
     [[420,190,150,'cam','hoa'],[1330,230,210,'hong','chop'],[1740,420,110,'vang','no']].forEach(([x,y,r,mm,u],i)=>{const go=clamp((s.t-t0-i*.35)/1.4+(i===1?.35:0)),X2=lerp(x,[760,900,1060][i],go),Y2=lerp(y,H0+10,go);if(go>0)song(x,y,X2,Y2,lam,am,alpha(mau,.35),44,s.t*(b>.5?9:5)),song(x,y,X2,Y2,lam,am,mau,20,s.t*(b>.5?9:5)),song(x,y,X2,Y2,lam,am,lite(mau,.55),6,s.t*(b>.5?9:5));thienHa(x+60*b*(960-x)/900,y+20*b,r*(1+.15*b),mm,{mu:u,rot:s.t*.25+i,look:[(900-x)/900,.8],smile:lerp(.6,-.1,b),quang:.35})})};
  troi();peaks(H0+4,mix('#6b0f22','#123a86',m),{n:8,h:150,seed:5,snow:mix('#ff9a84','#cfefff',m)});
  // mặt hồ soi lại bầu trời
  clip(()=>g.rect(-400,H0,2800,1200),()=>{at(0,H0*2,0,1,-1);troi();done();box(-400,H0,2800,900,vgrad(H0,1100,alpha(c2,.45),alpha(c1,.9)));for(let i=0;i<26;i++){const y=H0+12+i*i*.75,x=frac(rand(i)+s.t*.02*(1+i%3))*2500-300,w=120+260*rand(i*3);box(x,y,w,3+i*.22,alpha(lite(c3,.4),.5),4)}});
  // thuyền nhỏ
  const by=900+8*sin(s.t*1.6),bx=560+60*s.p;at(bx,by,.03*sin(s.t*1.3));folk(1,30,-6,1.35,{c:BAN,bun:false,pose:'sit',look:[.8,-.9],open:.3*b,smile:.5,lh:[-10,-30],rh:[lerp(40,74,s.on('Now it arrives',.5)),lerp(-30,-130,s.on('Now it arrives',.5))]});hopBong(-110,-50,.5,{});path('M-280-40Q0 6 300-52Q250 78 170 84H-160Q-240 70-280-40Z',mix('#8a2a2a','#1a3f8c',m*.6));path('M-280-40Q0 6 300-52L292-30Q0 30-272-20Z','#ffc4ac');done();for(let i=0;i<3;i++){const q=frac(s.t*.35+i/3);g.save();fade((1-q)*.6);g.beginPath();g.ellipse(bx,by+78,320+q*260,20+q*40,0,0,TAU);pen(lite(c3,.5),5);g.restore()}
  done();vignette(.35,'#06081e')},
'chat-cho'(s){const mx=s.on('they mix',1.4,.1,inOut),ct=s.on('at last there is',1.5,.1,inOut),bp=s.hit('They bump');bg('#06184a','#1240a8','#3a8af0');
  if(ct<1){const [qx,qy]=bp>0&&mx<1?shake(9*(1-mx)):[0,0];camera(lerp(1180,880,smooth(s.p*1.6))+qx,540+qy,lerp(1.22,1,smooth(s.t/2.4))+.5*ct,lerp(-.07,.05,s.p)+.5*mx);
    const M=['hong','cam','vang','tim','ngoc','bac','lam'],U=['chop','hoa','len','no','kinhtron','chuong','kinh',''];const D=[];for(let r=0;r<4;r++)for(let c=0;c<8;c++){const i=r*8+c;D.push([(c+(r%2)*.5)*285-60,150+r*262,i])}
    for(const[x,y,i]of D){const ep=smooth(s.t/2.6),x1=x+(x-960)*.5*(1-ep)+26*sin(s.t*7+i*2.1)*ep*(1-mx),y1=y+(y-540)*.6*(1-ep)+20*cos(s.t*6+i*1.3)*ep*(1-mx),a=mx*1.3+.2,X=960+(x1-960)*cos(mx*.9)-(y1-540)*sin(mx*.9)*1,Y=540+(x1-960)*sin(mx*.9)*.6+(y1-540)*cos(mx*.9);
      if(mx<.6)thienHa(X,Y,205,M[i%7],{mu:U[(i*3)%8]||undefined,rot:s.t*.5+i,tilt:.22*sin(s.t*5+i*3)*ep,smile:-.4,open:.2+.3*abs(sin(s.t*5+i)),brow:.8,look:[sin(i*2+s.t*2),cos(i)],quang:.12,a:1-mx/.6});if(mx>0)dia(X,Y,205*(1+1.5*mx),M[i%7],{rot:s.t*.5+i+mx*4,a:mx*.75})}
    for(let i=0;i<8;i++){const q=s.t-1.2-i*.35;if(q>0&&q<1.6){at(300+i*200,560-420*q+330*q*q,q*5+i);muTH(['chop','hoa','chuong','len'][i%4],110);done()}}done()}
  // thành phố sao vô tận: phố xếp bằng sao, máy bay thấp
  if(ct>0){g.save();fade(ct);bg('#030d2c','#0c2f8a','#7cc4ff','#1c52b8','#0c2f8a');const hz=430;glow(960,hz,900,'#dff4ff',.7);const z0=s.t*1.5;poly([[940,hz],[980,hz],[1700,1200],[220,1200]],'#a8d4ff');for(let i=0;i<60;i++){const u=frac(rand(i)+s.t*.35),v=u*u;dot(960+(rand(i*3)-.5)*lerp(20,1200,v),hz+v*680,2+9*v,i%3?'#ffffff':'#ffe9c4')}for(let k=20;k>0;k--){const z=(k-frac(z0))*.62+.5,f=620/z;if(z<.95)continue;for(let i=-11;i<=11;i++){if(i===0)continue;const id=(k+floor(z0))*31+i*7+400,X=960+i*f*.86,h=f*(.55+1.35*rand(id*3)),Y=hz+f*.82,w=f*.52;if(X<-300||X>2220)continue;const c=['#ffffff','#bfe8ff','#ffe9c4','#ffd0e4'][floor(rand(id*5)*4)],a=clamp(1.3-z/13);g.save();fade(a);box(X-w/2,Y-h,w,h+f*1.6,mix('#16308f','#5f9cf0',clamp(z/11)),f*.03);box(X+(i<0?w*.2:-w/2),Y-h,w*.3,h+f*1.6,mix('#0c1f66','#4a86e0',clamp(z/11)),f*.03);const n=max(2,floor(h/f*6)),nn=n+floor(1.4*f/(h/n)),m=z<6?3:2;for(let r=0;r<nn;r++)for(let q=0;q<m;q++){const x=X-w/2+w*(q+.5)/m,y=Y-h+h*(r+.55)/n,R=f*(.03+.022*rand(id+r*5+q));if(z<3.4)spark(x,y,R*1.25,c,s.t*.6+r+q);else dot(x,y,R*.8,c)}if(rand(id*9)>.55){glow(X,Y-h,f*.3,c,.7);spark(X,Y-h-f*.06,f*.13,'#ffffff',s.t+id)}g.restore()}}done()}
  vignette(.35,'#040c2a')},
});

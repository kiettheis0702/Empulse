// CÚ LẬT: tới tận nơi, bên trong gần như chẳng có gì
KZ.enter({'bay-toi':{type:'wipe',dir:'up',len:.55},'suong-mu':{type:'cut'},'hoi-pho':{type:'wipe',dir:'left',len:.55},'loang-hon':{type:'zoom',x:960,y:260,len:.6},'muoi-bay-bi':{type:'iris',x:1350,y:600,len:.55}});
function nonLa(x,y,s,o={}){at(x,y,o.rot||0,s);if(o.sau){oval(0,0,200,44,'#c9a05a');oval(0,2,176,34,'#8a6230')}else{path('M-200 0C-140 60-50 140 0 168C50 140 140 60 200 0C120 34-120 34-200 0Z','#f5e0a8');path('M60 40C130 30 170 16 200 0C140 60 50 140 0 168C40 130 60 90 60 40Z','#d8b468');for(let i=1;i<6;i++)curve(-200+i*36,8+i*17,0,34+i*28,200-i*36,8+i*17,'#c9a05a',4);curve(-200,0,0,58,200,0,'#a87a3a',9);curve(-150,26,-90,190,0,176,'#ff6a9a',8);curve(150,26,90,190,0,176,'#ff6a9a',8)}done()}
function suong(n,o={}){const {t=T,c=['#ffb0c0','#ff8aa0','#ffd0c8'],a=.3,sp=60,seed=1,r=260}=o;for(let i=0;i<n;i++){const z=.5+rand(seed+i*3),x=(rand(seed+i)*2700-t*sp*z)%2700,y=rand(seed+i*5)*1180-50;g.save();fade(a*(.5+.5*rand(i+seed)));const X=(x<0?x+2700:x)-390,R=r*z;for(let j=0;j<5;j++)oval(X+(j-2)*R*.62,y+R*.13*sin(j*2+seed+i),R*(.62-.07*abs(j-2)),R*(.3-.05*abs(j-2)),c[(i+j)%c.length===0?0:i%c.length]);g.restore()}}
KZ.film({
'bay-toi'(s){
  const h=300,y0=940,len=seg(s.t,-.2,s.at('giơ tay'),inOut),lv=lerp(.3,6.3,len),dy=y0-lv*h-60,cy=lerp(560,dy-10,smooth(len*1.05)),go=seg(s.t,s.at('giơ tay')-.15,s.at('gõ cửa')+.15,outCubic),dx=lerp(720,820,len)+20*sin(s.t*3);
  bg('#33176b','#a8348c','#ff8a5a');g.save();g.translate(0,-(cy-540)*.35);stars({n:90,a:.6,seed:4});clouds(6,{c:'#ff9a9a',a:.5,y0:100,y1:800});g.restore();
  camera(lerp(960,1010,go),cy,1+.12*go);const Rn=7*h/2;
  // ngôi sao bảy tầng, dãy nhà làm thước
  glow(2010,y0-Rn,Rn*1.25,'#ff5a3a',.7);saoMo(2010,y0-Rn,Rn,{seed:4,spin:.004,n:70,cells:46});pho('bt7','chieu',-170,y0,h,[[7,560]],4);pho('bt7b','chieu',-560,y0,h,[[5,400]],2);via(y0,'chieu');
  for(let i=1;i<=7;i++){const y=y0-i*h;line(396,y,470,y,'#fff6c9',9)}line(400,y0,400,y0-7*h,'#fff6c9',9);
  for(const [f,i] of[[1,2],[3,4],[5,0]])folk(i,300,y0-f*h-14,.82,{look:[.9,clamp((dy-(y0-f*h-200))/300,-1,1)],open:.4,rh:[60,-150+14*sin(s.t*9+f)],lh:[-50,-20]});
  curve(-200,y0-3.2*h,700,y0-2.9*h,1700,y0-3.4*h,'#2a1550',7);curve(-200,y0-4.7*h,700,y0-4.4*h,1700,y0-4.9*h,'#2a1550',7);
  if(len<.98)for(let i=0;i<7;i++){const q=i/7;g.save();fade((1-q)*.5*(1-len*.6));dot(dx-10,dy+180+i*56,26*(1-q),'#ffe04a');g.restore()}
  dom(dx,dy,1.75,{look:[.9,lerp(-.8,0,len)],mood:-.2*len,smile:.8,open:.15,glow:.95,rh:go>0?[lerp(80,104,go),lerp(40,-30+16*sin(s.t*20)*(s.hit('gõ cửa')>0?1:0),go)]:[70,80],lh:[-70,60]});{const kk=1+.12*go;for(let i=1;i<=7;i++){const y=y0-i*h+4,sy=(y-cy)*kk+540;if(sy>90&&sy<990)text(540,y,String(i),84,{c:'#fff6c9',w:900,outline:12})}}done();speedLines({n:20,a:.3*sin(len*PI),ang:PI/2,sp:1.6,c:'#ffd9a0'});vignette(.3)
},
'suong-mu'(s){
  const tS=s.at('Chỉ có sương'),qua=seg(s.t,.05,tS,inOut),day=seg(s.t,tS,s.d-1),nho=s.on('Hóa ra Đom',1.6,.1,inOut),quay=s.on('từ lúc nào',.4);
  bg(mix('#5a1f7a','#a3245f',qua),mix('#c23a6a','#f0605f',qua),mix('#ff8a5a','#ffb06a',qua));
  // lõi xa tít, sáng lên dần khi đi sâu
  const lx=lerp(2100,1560,qua),nh=.5+.5*sin(s.t*2.2);glow(lx,640,900,'#ffe08a',.35+.4*day+.1*nh);glow(lx,640,330,'#fff6c8',.3+.4*day+.15*nh);rays(lx,640,{n:16,a:.05+.08*day,c:'#fff0b0',sp:.012});
  const bang=(y,c,h,sp,sd)=>{g.beginPath();g.moveTo(-60,1200);for(let x=-60;x<=1980;x+=30)g.lineTo(x,y+h*(sin((x+s.t*sp)*.0042+sd)+.5*sin((x+s.t*sp*1.4)*.011+sd*2)+.22*sin((x+s.t*sp)*.027+sd)));g.lineTo(1980,1200);g.closePath();fill(c)};
  bang(400,'#c9336a55',50,40,1);bang(560,'#ff7a6a66',46,70,3);suong(8,{a:.3,sp:40,seed:3,r:330,c:['#ff9a9a','#e8557a','#ffc09a']});bang(740,'#ff9a7a77',40,110,5);
  // mép tưởng là tường: đường đứt nét trôi về sau rồi tan
  const ex=lerp(1060,-260,seg(s.t,.1,s.at('mỗi lúc')+.3,inOut)),ea=1-seg(s.t,tS,s.at('mỗi lúc')+.3);if(ea>0){g.save();fade(ea);const X=y=>ex+16*sin(y*.011+s.t*1.5)-70*sin((y+60)/1200*PI);for(let k=0;k<3;k++){g.save();fade(.2);g.beginPath();g.moveTo(X(-60)+k*60,-60);for(let y=-60;y<=1140;y+=40)g.lineTo(X(y)+k*60,y);g.lineTo(2100,1140);g.lineTo(2100,-60);g.closePath();fill('#ff5a4a');g.restore()}g.setLineDash([34,26]);g.beginPath();for(let y=-60;y<=1140;y+=40)y>-60?g.lineTo(X(y),y):g.moveTo(X(y),y);pen('#fff3d0',12);g.setLineDash([]);g.restore()}
  for(let i=0;i<20;i++){if(i/20>.35+.65*day)continue;const z=.6+.8*rand(i+2),x=(rand(i)*2300-s.t*(90+110*z))%2300,y=70+940*rand(i+9)+18*sin(s.t+i);hat((x<0?x+2300:x)-150,y,24*z,{c:i%2?'#ffd24a':'#ffe9b0',look:[-.6,0],open:.1})}
  const k=lerp(2.1,1.15,nho),x=lerp(lerp(780,1000,qua),840,nho),y=lerp(560,500,nho)+20*sin(s.t*1.6),v=s.t*4.4;
  if(nho>0){g.save();fade(nho*.9);g.setLineDash([6,26]);g.beginPath();g.moveTo(-40,300);g.bezierCurveTo(200,160,420,760,x-90,y+30);pen('#fff6c9',10);g.restore();g.setLineDash([])}
  // chộp một nắm khí: khí lọt qua kẽ tay
  const bat=qua>=.8&&nho<.3;if(bat)for(let i=0;i<8;i++){const q=frac(s.t*.9+i/8);g.save();fade(sin(q*PI)*.9);dot(x+(108+70*q)*k*(i%2?1:-1)*.95,y+(20-50*q+30*sin(i))*k,13+8*q,'#ffe9c8');g.restore()}
  glow(x,y,320*k,'#fff0b0',.45);dom(x,y,k,{dir:quay>.5&&sin(s.t*2.2)<0?-1:1,look:qua<.8?[.9,0]:nho>.3?[.8*sin(s.t*2.2),.1*sin(s.t)]:[.8*sin(v*.5),.2],mood:.9,smile:.1,open:.25+.45*nho,glow:.95,rh:qua<.7?[lerp(100,122,qua),-20+10*sin(s.t*12)]:nho>.4?[56,-84]:[104,-6+34*sin(v)],lh:qua<.7?[-70,50]:nho>.4?[-98,20+20*sin(v)]:[-104,-6+34*sin(v+2)]});
  // sương gần: chỉ lấn từ dưới lên, dày dần theo lời
  bang(lerp(1040,850,day),'#ffd9c8cc',36,190,2);bang(lerp(1090,960,day),'#fff0e4ee',30,260,4);motes(26,{c:'#fff6e0',a:.7});
  tag(1330,250,'MÉP NGÔI SAO?',{p:seg(s.t,.15,.5)*(1-s.on('Chỉ có sương',.4)),size:58,b:'#8a1a4a'});tag(1430,250,'ĐÃ Ở BÊN TRONG',{p:s.on('trong ngôi sao',.4),size:60,b:'#8a1a4a'});vignette(.25,'#3a0630')
},
'hoi-pho'(s){
  const c1=s.on('Người ta đành',.5,.3,inOut),c2=s.on('Đổi loại ánh sáng',.45,.25,inOut),kinh_=c2>0?max(0,floor((s.t-s.at('Đổi loại ánh sáng'))/.62))%2:0;
  const quan=()=>{bg('#8fd8c0','#d8f0b8','#ffe8a8');glow(1650,120,700,'#fff6c0',.8);for(let i=0;i<7;i++){box(i*300-80,-20,20,640,'#5aa88a');}box(-60,40,2040,30,'#4a9a7c');for(let i=0;i<9;i++){const c=i%2?'#ff6a5a':'#fff4dc';poly([[i*230-80,-30],[i*230+150,-30],[i*230+170,110],[i*230-100,110]],c);dot(i*230+35-0,110,115*.0+58,c)}for(let i=0;i<4;i++){tree(140+i*560,640,1.0,{seed:i,c:'#4fb878'})}box(-60,640,2040,40,'#ffb05a');box(-60,680,2040,500,'#e8854a');for(let i=0;i<13;i++)line(i*170-40,690,i*190-160,1090,'#c9683a',6);
    for(const [x,c] of[[260,'#e8354f'],[1680,'#e8a02a']]){box(x-34,430,68,190,c,14);box(x-22,380,44,60,'#fff4dc',8);box(x-28,480,56,70,'#fff4dc',6)}for(let i=0;i<8;i++)line(1500+i*9,640,1486+i*16,430,'#c98a4a',8);box(1470,540,120,110,'#5a8ae0',12)};
  const hoi=(c,a,k=1)=>{for(let i=0;i<26;i++){const q=frac(i/26+s.t*.13);g.save();fade(sin(q*PI)*a*(1-q*.5));dot(960+(rand(i)-.5)*430*(1-.2*q)*k+60*sin(q*5+i),700-q*620*k,(66+90*q)*k,c);g.restore()}};
  const mep=(r,c,w=8)=>{g.beginPath();for(let i=0;i<=40;i++){const a=PI+i/40*PI,q=r*(1+.05*sin(i*1.3+s.t*2));const x=960+cos(a)*q*.9,y=690+sin(a)*q*1.25;i?g.lineTo(x,y):g.moveTo(x,y)}g.setLineDash([28,20]);pen(c,w);g.setLineDash([])};
  doi(c1,()=>{quan();camera(960,540,1.0+.05*s.p);batPho(960,790,1.45);hoi('#ffffff',.6);const u=s.t*1.2,q=.5+.5*sin(u);nguoi(1,1560,1210,2.75,{dir:-1,c:{top:'#f2557c',skin:'#ffc79a',hair:'#2a1746'},look:[.9,-.3-.5*q],mood:.8,smile:-.1,open:.3,tr:[1370,lerp(560,430,q)],tl:[1600,820],hat(){nonLaDoi()}});at(1290,lerp(560,430,q),0);box(-26,-260,46,520,'#ffcf3a',6);for(let i=0;i<14;i++)line(-26,-240+i*37,i%2?-6:4,-240+i*37,'#7a3a0a',5);done();done();tag(330,250,'MÉP Ở ĐÂU?',{p:s.on('mép làn hơi',.4)*(1-s.on('Người ta đành',.25,.55)),size:66,b:'#0d6a5a'})},
  ()=>{const co=c2>0?['#ff3a4a','#2a6aff'][kinh_]:null,r=c2>0?[500,330][kinh_]:410;
    bg('#0f3a6a','#1f7a9a','#ffb86a');if(co)dim(.35,co);stars({n:50,a:.4});camera(960,560,1.08+.03*s.p);
    // hơi dày ở trong, hạt sáng va lung tung, tới mép thì bay thẳng ra
    for(let i=7;i>0;i--){g.save();fade(.2);g.beginPath();for(let j=0;j<=40;j++){const a=PI+j/40*PI,q=(150+i*62)*(1+.07*sin(j*1.1+s.t+i));j?g.lineTo(960+cos(a)*q*.9,690+sin(a)*q*1.25):g.moveTo(960+cos(a)*q*.9,690+sin(a)*q*1.25)}g.quadraticCurveTo(960+(150+i*62)*.9,770,960+min(400,(150+i*62)*.85),846);g.lineTo(960-min(400,(150+i*62)*.85),846);g.quadraticCurveTo(960-(150+i*62)*.9,770,960-(150+i*62)*.9,690);g.closePath();fill(co?mix('#ffffff',co,.35):'#ffffff');g.restore()}
    batPho(960,850,1.45);mep(r,co?'#ffffff':'#ffe04a',c2>0?13:11);
    for(let i=0;i<16;i++){const per=2.6,q=frac(s.t/per+rand(i)),a=PI+.25+rand(i+3)*(PI-.5),R1=r*1.0;let d,wx=0,wy=0;if(q<.6){d=R1*q/.6;wx=46*sin(q*60+i*4);wy=36*cos(q*51+i*3)}else d=R1+(q-.6)/.4*900;const x=960+cos(a)*d*.9+wx,y=690+sin(a)*d*1.25+wy;if(q>.6)line(x,y,x-cos(a)*90,y-sin(a)*112,alpha('#ffe04a',.8),9);glow(x,y,44,co||'#ffd24a',.7);dot(x,y,14,co?lite(co,.55):'#fff3a0')}done();
    if(c2>0){const c=['#ff3a4a','#2a6aff'][kinh_];folk(1,1600,1150,2.3,{dir:-1,c:{top:'#f2557c',skin:'#ffc79a',hair:'#2a1746'},look:[.9,-.4],mood:1,open:.5,smile:0,rh:[44,-150],lh:[-60,-20],hat(){nonLaDoi();for(const d of[0,1])dot(1+d*36,-166,20,alpha(c,.75)),ring(1+d*36,-166,20,'#1a1040',6)}})}
    tag(400,200,'MÉP QUY ƯỚC',{p:s.on('Người ta đành',.4,-.25)*(1-c2),size:58,b:'#0d3a6a',c:'#ffe08a'});tag(400,200,'MÉP ĐỔI CHỖ',{p:s.on('mép đổi chỗ',.35),size:62,b:'#c9213f'})})
},
'loang-hon'(s){
  const thu=s.t-s.at('Ở dưới đất'),ck=s.on('chân không',.4),vao=s.on('không khí bạn',.5,.2,outBack),lo2=seg(s.t,-.1,.6,outBack),hut=seg(s.t,s.at('chỗ loãng')-.2,s.at('chân không')+.1);
  bg('#0f4a9a','#2f9ad8','#b8f0e8');for(let r=0;r<6;r++)for(let i=0;i<13;i++)box(i*160-60+(r%2)*80,r*150-40,148,138,(i+r)%3?'#ffffff0c':'#ffffff1a',10);box(-60,150,2040,22,'#0d3a7a');for(let i=0;i<10;i++){const x=100+i*200;path(`M${x-30} 150V${90-20*rand(i)}L${x-10} 50V20H${x+10}V50L${x+30} ${90-20*rand(i)}V150Z`,['#ffcf4a','#ff7a9a','#7affd0'][i%3])}box(-60,900,2040,300,'#0b3a78');box(-60,900,2040,18,'#7ad8ff');
  const [kx,ky]=shake(5*(thu>0?1-ck*.6:0));camera(960+kx,lerp(540,560,seg(thu,0,1))+ky,lerp(1.0,1.13,seg(thu,0,1)));
  // lọ không khí: đông nghẹt; lọ ngôi sao: một hạt lẻ loi
  lo(lerp(-420,560,vao),900,520,640,{nap:'#ff8a4a',draw(){box(200,200,800,800,'#d8f6ff66');g.translate(lerp(-980,0,vao),0);for(let i=0;i<95;i++){if(i/95>1-hut*1.02&&i!==40)continue;const c=9,x=334+(i%c)*56+((floor(i/c))%2)*28+6*sin(s.t*7+i*2),y=870-floor(i/c)*52+6*cos(s.t*8+i);hat(x,y,28,{c:['#5aa8ff','#8fd0ff','#4a8af0'][i%3],mood:-.6,smile:-.2,look:[sin(i),cos(i)],open:.1})}}});
  lo(1350,900,520*lo2,640,{nap:'#e8354f',draw(){box(1000,200,800,800,'#ff8a8a33');const x=1350+170*sin(s.t*.8),y=560+190*sin(s.t*.57+1);glow(x,y,130,'#ff7a5a',.5);hat(x,y,34,{c:'#ff6a4a',look:[sin(s.t*2),-.2],mood:1,smile:-.4,open:.2})}});
  if(vao>.5)tag(560,840,'KHÔNG KHÍ',{p:s.on('không khí bạn',.4),size:52,b:'#0d3a8a'});tag(1350,840,'RUỘT NGÔI SAO',{p:seg(s.t,.5,.9)*(1-s.on('Ở dưới đất',.3)),size:52,b:'#a01a3a'});tag(960,240,'100.000 LẦN',{p:s.on('trăm nghìn lần',.4)*(1-s.on('Ở dưới đất',.3)),size:84,b:'#c9213f'});
  // mèo ngó vào lọ, rồi máy hút chân không
  if(thu<.2)meo(990,905,1.35,{look:[.9,-.5],dau:.1+.06*sin(s.t*2)});if(thu>0){const k=outBack(clamp(thu/.5)),X=lerp(-260,150,k);box(X-150,690,300,210,'#ff5a5a',40);box(X+20,690,130,210,'#c9343f',40);dot(X-40,780,62,'#ffffff');ring(X-40,780,58,'#2a1a4a',8);const a=lerp(-.3,-2.75,hut)+.05*sin(s.t*30);line(X-40,780,X-40+cos(a)*44,780+sin(a)*44,'#ff3a4a',9);for(const d of[-90,90]){dot(X+d,905,34,'#2a1a4a');dot(X+d,905,13,'#8a94c4')}const P0=[X+110,700],P1=[X+140,60],P2=[lerp(X+240,560,k),lerp(300,216,k)];curve(...P0,...P1,...P2,'#2a1a4a',54);curve(...P0,...P1,...P2,'#5a4a8a',34);if(k>.9&&hut<1)for(let i=0;i<9;i++){const q=frac(s.t*1.6+i/9);hat(...quad(P2,P1,P0,q),21,{c:'#8fd0ff',open:.4,mood:.8})}box(P2[0]-46,P2[1]-26,92,40,'#2a1a4a',10)}
  done();tag(960,170,'CHÂN KHÔNG',{p:ck,size:84,b:'#1a0a5e',c:'#8fffe8'})
},
'muoi-bay-bi'(s){
  const g0=s.at('Gom hết'),g1=s.at('ta được bao nhiêu'),v=seg(s.t,g0-.1,g1+.2,inOut),t0=s.at('Khoảng mười bảy')-.75,t1=s.at('mười bảy hòn bi')+.7,them=s.on('hai mươi lăm',.5,.5),het=s.on('Cả ngôi sao',1.2,.2,inOut);
  const X=960,NY=760,zz=lerp(1,1.32,seg(s.t,t0-.2,t0+.6,inOut))-.38*het;camera(960,lerp(lerp(430,650,seg(s.t,t0-.2,t0+.6,inOut)),470,het),zz);troi('chieu');hem('chieu',{rung:.8*v*(1-het)});glow(960,880,520,'#ffb03a',.4+.3*seg(s.t,t0,t1));
  // ngôi sao bảy tầng bị vắt như khăn
  const q=1-seg(s.t,t0,t1+.2),W0=lerp(385,250,v),H0=lerp(385,120,v);if(q>.02){const cy=lerp(130,330,v),xo=v*3.2;if(v<.08)saoMo(X,130,385,{seed:4,spin:.02});else{glow(X,cy,W0*1.6*q,'#ff5a3a',.6);const L=lerp(385,640,v)*lerp(.3,1,q),n=28,A=[],B=[];for(let i=0;i<=n;i++){const u=i/n*2-1,w=lerp(sqrt(max(0,1-u*u))*385,(70+46*abs(sin(u*6+s.t*2)))*(1-.35*u*u)*lerp(.25,1,q),v);A.push([X+u*L,cy-w]);B.unshift([X+u*L,cy+w])}smoothPts([...A,...B]);fill('#a00f34');g.save();g.translate(0,-8);g.scale(1,.97);smoothPts([...A,...B]);fill('#e8303a');g.restore();g.save();smoothPts([...A,...B]);g.clip();for(let i=-9;i<10;i++){const x=X+i*82+s.t*70%82;curve(x-90*xo/3,cy-200,x,cy,x+90*xo/3,cy+200,i%2?'#ff8a4a':'#a00f34',26)}g.restore();
      if(v>.4){for(const d of[-1,1])tayNang(X+d*(L+60),cy+8*sin(s.t*9)*d,.62,d<0?1:-1,1)}}}
  // bi rơi lách cách vào nón
  const N=17;nonLa(X,NY,1.35,{sau:1});const cho=i=>{const h=[6,5,4,2];let r=0,k=i;while(k>=h[r]){k-=h[r];r++}return[X+(k-(h[r]-1)/2)*62+(r%2)*6,NY+18-r*42]};
  let dem=0;for(let i=0;i<N;i++){const a=lerp(t0,t1,i/N),u=s.t-a;if(u<0)continue;dem++;const k=clamp(u/.42),[x,y]=cho(i);const yy=k<1?lerp(360,y,k*k):y-nay(u-.42,[[.18,26],[.12,8]]);if(i<N)bi(lerp(X+(rand(i)-.5)*320,x,k),yy,32,{rot:i+u*3*(1-k),gl:.45})}
  if(them>0)for(let i=0;i<8;i++){const a=PI*1.12+i/7*PI*.76,x=X+cos(a)*300,y=NY-40+sin(a)*250;g.save();fade(them*(1-het*.6));g.setLineDash([10,9]);ring(x,y,31,'#fff0b0',6);g.setLineDash([]);g.restore()}
  nonLa(X,NY,1.35);
  dom(X,NY+185+(het>0?0:0),1.55,{look:[0,-.9],mood:.9,open:.2+.5*seg(s.t,t1,t1+.3),smile:.3,glow:.95,fly:.2,lh:[-94,-66],rh:[94,-66]});
  if(het>0){meo(1420,1010,1.2,{dir:-1,look:[.8,-.4]});}done();
  if(dem>0)tag(1560,330,them>.5?'17–25':String(dem),{p:1,size:lerp(110,130,clamp(1-(s.t-t1)*2)),b:'#c9641a'});tag(1560,470,'HÒN BI',{p:seg(s.t,t1-.3,t1)*1,size:56,b:'#2a1550',c:'#ffe08a'});vignette(.3)
}
});
function nonLaDoi(){path('M-104-196C-60-230-14-282 2-302C18-282 64-230 108-196C60-180-56-180-104-196Z','#f5e0a8');path('M30-192C60-194 90-192 108-196C64-230 18-282 2-302C24-260 34-226 30-192Z','#d8b468');for(let i=1;i<4;i++)curve(-104+i*26,-196-i*24,2,-186-i*24,108-i*26,-196-i*24,'#c9a05a',4)}

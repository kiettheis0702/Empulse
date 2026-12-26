// KẾT: hết giờ, sập, nổ; rồi về lại con hẻm và hòn bi
KZ.enter({'het-gio':{type:'zoom',x:1430,y:420,len:.6},'sap-loi':{type:'cut'},'vi-khuan':{type:'cut'},'no-tung':{type:'cut'},'hem-sang':{type:'wipe',dir:'up',len:.7},'con-sang':{type:'cut'},'long-ban-tay':{type:'iris',x:960,y:470,len:.6}});
const VO=[['#a8122f','#e8404a'],['#e8372a','#ff8a5a'],['#ff7a1f','#ffb85a'],['#ffb52a','#ffe88a'],['#ffe27a','#fff8d0'],['#8fdcff','#e0f6ff']];
function vi(x,y,s,o={}){const {rot=0,ngu=0,look=[.4,.2],mood=0,open=.1}=o;at(x,y,rot,s);for(let i=0;i<11;i++){const q=-210+i*42;curve(q,-92,q+9*sin(T*4+i),-128,q+20*sin(T*4+i),-150,'#2a8a3a',10);curve(q,92,q+9*sin(T*4+i+1),120,q+20*sin(T*4+i+1),138,'#2a8a3a',10)}for(let k=0;k<3;k++){g.beginPath();g.moveTo(-290,k*30-30);for(let i=1;i<12;i++)g.lineTo(-290-i*22,k*30-30+20*sin(i*.9-T*7+k));pen('#2a8a3a',9)}
  box(-310,-104,620,208,'#2f9a3a',104);box(-310,-110,620,196,'#6fd84a',98);box(-250,-92,470,40,'#c0f58a',20);for(let i=0;i<9;i++)oval(-230+i*50,34+22*sin(i*2),13+8*(i%3),10+5*(i%2),i%2?'#3fae3a':'#a8ec6a',i);g.beginPath();for(let i=0;i<=20;i++){const x1=-210+i*13,y1=6+24*sin(i*1.3);i?g.lineTo(x1,y1):g.moveTo(x1,y1)}pen('#3a8a4a',8);
  eyes(170,-14,34,{gap:2.5,look,mood,shut:ngu?1:undefined,iris:'#123a1a',bc:'#123a1a'});mouth(172,38,50,{smile:mood>.5?-.2:.8,open,c:'#123a1a'});done()}
KZ.film({
'het-gio'(s){
  const t0=s.at('Lõi của nó')+.25,t1=s.at('sắt thì dừng'),k=clamp((s.t-t0)/(t1-t0)),n=k*6,sat=s.on('sắt thì dừng',.3,.1,outBack),lanh=s.on('Sắt không cho',.7,.2),mo=seg(s.t,s.at('Lõi của nó')-.5,s.at('Lõi của nó')+.3,outCubic);
  const c0=s.on('Lõi của nó',.55,.3,inOut);doi(c0,()=>{ // sao đỏ ngó đồng hồ báo thức
    bg('#1a5a6a','#2f9a8a','#ffd88a');for(let i=0;i<22;i++)box(i*96-20,-10,48,900,'#ffffff12');box(-60,860,2040,300,'#7a3a2a');box(-60,860,2040,24,'#c9743a');const run=s.on('sắp hết giờ',.7,.3),rung=run*(.5+.5*sin(s.t*40)),kim=lerp(-1.5,-.02,seg(s.t,.1,s.at('hết giờ')+.1,inOut));camera(960,540,1.03+.04*s.p);
    sao(640,520,330,'do',{seed:4,spin:.02,halo:1.3,loops:6,face:(x,y,r)=>mat(x,y,r,{k:.16,look:[.9,.1],mood:.4+.6*run,smile:run>.4?-.4:.5,open:.15+.4*run})});for(let i=0;i<3;i++){const p=frac(s.t*.8+i/3);oval(420+i*90,300+p*160,12,20,alpha('#8fe8ff',(1-p)*run))}
    at(1390,560+(-10*rung),.08*run*sin(s.t*46));for(const d of[-1,1]){line(d*130,200,d*190,300,'#3a1f5a',36);at(d*170,-250,d*.55);path('M-110 40C-110-80 110-80 110 40Z','#ffc42e');path('M20-48C80-40 110 0 110 40H50Z','#e8961f');done()}line(0,-250,30*sin(s.t*44)*run,-330,'#3a1f5a',20);dot(30*sin(s.t*44)*run,-340,28,'#ff5a6a');dot(0,0,280,'#c9213f');dot(0,0,238,'#fff6e0');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*(i%3?200:178),sin(a)*(i%3?200:178),cos(a)*218,sin(a)*218,'#3a1f5a',i%3?9:17)}poly([[0,0],[sin(-.55)*215,-cos(-.55)*215],[0,-215]],'#ff8a9a66');line(0,0,0,-110,'#3a1f5a',22);line(0,0,sin(kim*3)*178,-cos(kim*3)*178,'#e8283a',15);dot(0,0,24,'#3a1f5a');done();
    if(run>.3)for(const d of[-1,1])for(let i=0;i<3;i++)ring(1390,300,330+i*46,alpha('#fff6c0',.8-.2*i),12,d>0?-.7:PI-.2,d>0?.2:PI+.7);done();vignette(.2)
  },()=>{
  bg(mix('#4a0a2a','#141a3a',lanh),mix('#a81f2a','#2a3560',lanh),mix('#ff7a2a','#5a6a9a',lanh));for(let i=0;i<16;i++){const a=i/16*TAU+s.t*.03;g.save();fade(.18*(1-lanh*.6));poly([[960,560],[960+cos(a)*1500,560+sin(a)*1500],[960+cos(a+.19)*1500,560+sin(a+.19)*1500]],'#ffb04a');g.restore()}
  const [kx,ky]=shake(s.hit('sắt thì dừng')>0?14*exp(-6*s.hit('sắt thì dừng')):0);camera(960+kx,lerp(540,560,k)+ky,lerp(1,1.28,seg(s.t,t0,t1+.4)));
  // củ hành: lớp ngoài tắt trước, mắt theo lớp đang cháy
  for(let i=0;i<6;i++){const R=(470-i*66)*mo,tat=clamp(n-i),dang=n>=i&&n<i+1&&lanh<.5,[c,h]=VO[i],C=mix(c,'#4a4a68',tat*.86),Hh=mix(h,'#6a6a88',tat*.86);if(tat<1)glow(960,560,R*1.25,c,.3);smoothPts(Array.from({length:64},(_,j)=>{const a=j/64*TAU,f=(1-tat)*(j%2?.055:0)*(1+.6*sin(s.t*9+j*2))*(dang?1.8:1);return[960+cos(a)*R*(1+f),560+sin(a)*R*(1+f)]}));fill(dark(C,.18));dot(960,560,R*.965,C);ring(960,560,R*.93,Hh,8);
    for(let j=0;j<18-i*2;j++){const a=j/(18-i*2)*TAU+s.t*(i%2?.2:-.2)*(1-tat),q=R-34;if(tat<.5)oval(960+cos(a)*q,560+sin(a)*q,20,9,Hh,a+PI/2);else if(j%2){dot(960+cos(a)*q,560+sin(a)*q,9,'#7a7a98')}}}
  // cục sắt
  const r=108;if(sat>0){at(960,560,.04*sin(s.t*2)*(1-lanh),sat);const P=[[-104,-40],[-60,-98],[34,-106],[102,-52],[108,30],[52,98],[-42,104],[-110,44]];poly(P,'#5a6482');poly([[-104,-40],[-60,-98],[34,-106],[20,-50],[-50,-30]],'#a8b4d4');poly([[34,-106],[102,-52],[108,30],[50,6],[20,-50]],'#7a86a8');poly([[-50,-30],[20,-50],[50,6],[6,48],[-56,30]],'#8a96b8');eyes(0,-12,17,{gap:2.8,look:[0,.2],lid:.32,lidc:'#7a86a8',shut:undefined});mouth(0,34,38,{smile:-.1,c:'#1b1b3a'});done()}else{glow(960,560,150,'#fff3c0',.9);dot(960,560,62,'#fff6d8')}
  // Nóng ghé châm lửa cục sắt mà không ăn thua
  const v=s.on('sắt thì dừng',.6,-.35,outBack);if(v>0){const q=lanh;nong(lerp(2100,1330,v),850,.95*(1-.22*q),{look:[-.9,-.5],go:q<.3?1:0,mood:q>.4?1:-.4});if(q>.4)for(let i=0;i<3;i++){const p=frac(s.t*.9+i/3);oval(1290+i*42,650-p*80,8,13,alpha('#8fd8ff',1-p))}
    for(let i=0;i<5;i++){const u=s.t-s.at('sắt thì dừng')-.55-i*.4;if(u>0&&u<.5&&q<.9){const p=u/.5;glow(lerp(1210,1080,p),lerp(700,590,p),60*(1-p*.5),'#ffb52a',.9);dot(lerp(1210,1080,p),lerp(700,590,p),18*(1-p*.4),'#fff3a0');if(p>.8)burst(1075,590,(p-.8),{r:70,n:8,size:9})}}}
  done();tag(500,880,'SẮT',{p:s.on('sắt thì dừng',.35),size:92,b:'#2a3560',c:'#dfe6fb'});tag(1520,170,'NĂNG LƯỢNG: 0',{p:s.on('năng lượng nữa',.4,.3),size:58,b:'#c9213f'});vignette(.35)})
},
'sap-loi'(s){
  const kt=s.at('kết thúc')-.1,u=s.t-kt,sg=s.at('Chỉ trong vòng'),v=s.t-sg,ts=s.at('sập xuống')-.05,w=s.t-ts;
  if(w<0){const run=seg(s.t,sg-.1,ts,inCubic),dap=u>0?exp(-4*u):0;bg(mix('#3a0a4e','#0a0626',run),mix('#c2283a','#2a0a4e',run),mix('#ff9a3a','#8a1f5a',run));rays(960,560,{n:20,a:.14,c:'#ffd08a',sp:.02+.2*run});
    const [kx,ky]=shake(26*dap+20*run);camera(960+kx,540+ky,1.02+.35*run,.12*run);
    // Nặng thắng: đập tay Nóng xuống, mặt bàn (ngôi sao) vỡ
    const go=u>0?1:0,ng=go?outBack(u/.22):.12*sin(s.t*13),L=1-run;
    const G=(x,y,rr,f)=>{at(lerp(x,960,run),lerp(y,560,run),run*rr,max(.03,1-run*.97));f();done()};
    for(let i=0;i<14;i++){const a=PI+(i+.5)/14*PI,dd=560+60*rand(i),xx=960+cos(a)*dd,yy=1050+sin(a)*dd*.62;G(xx,yy+(go?-60*dap*rand(i):0),4*(rand(i)-.5),()=>{const sz=150;poly([[-sz*.6,-sz*.4],[sz*.5,-sz*.55],[sz*.7,sz*.4],[-sz*.3,sz*.6]],i%2?'#d81f35':'#f2452f');poly([[-sz*.4,-sz*.25],[sz*.35,-sz*.38],[sz*.2,0],[-sz*.3,sz*.1]],'#ff9a4a')})}
    if(run<.7)G(960,1190,0,()=>{sao(0,0,420,'do',{seed:9,loops:0,halo:1.1})});
    if(go)for(let i=0;i<7;i++){const a=-PI/2+(i-3)*.42;g.beginPath();g.moveTo(960,800);g.lineTo(960+cos(a)*120,820-sin(a)*60);g.lineTo(960+cos(a+.12)*330*L,880-sin(a)*120*L);pen('#3a0a2a',14*L)}
    G(530,850,-2,()=>nang(0,0,1.25,{look:[.9,.3],go:1,mood:-1}));G(1390,850,2.4,()=>nong(0,0,go?.85:1.2,{look:[-.9,.4],go:go?0:1,mood:go?1:-1}));
    if(run<.6){const hx=lerp(960,1130,ng),hy=lerp(560,770,ng);limb(690,650,hx-20,hy,240,240,-1,'#3a2a9c',74*L+1);limb(1290,740,hx+20,hy,190,190,go?-1:1,'#ff7a1f',60*L+1);dot(hx,hy,62*L,'#5a48cc');for(let i=0;i<4;i++)oval(hx-36+i*24,hy-22,15*L,25*L,'#7a68e8');if(go){shock(hx,hy,u,{r:700,c:'#fff3c0',w:60});burst(hx,hy,u,{r:480,n:30})}}
    if(run>0){for(let i=0;i<70;i++){const a=rand(i)*TAU,q=frac(rand(i+4)-s.t*2.2),d=60+1400*q;line(960+cos(a+.3*q)*d,560+sin(a+.3*q)*d,960+cos(a+.3*q+.03)*(d+240*q+30),560+sin(a+.3*q+.03)*(d+240*q+30),['#ff8a4a','#ffe08a','#c08aff'][i%3],8*run)}glow(960,560,500*run,'#ffffff',.9*run)}
    done()}
  else{bg('#04020f','#0a0626');const k=outCubic(w/.5);for(let i=0;i<5;i++){const q=clamp(w/.45-i*.09);if(q>0&&q<1)ring(960,540,1200*(1-q)+14,i%2?'#ff8a4a':'#8fd8ff',26*(1-q)+3)}
    stars({n:50,a:.25+.2*seg(w,.6,1.4),seed:3});const z=1+.18*sin(w*24)*exp(-2*w);glow(960,540,lerp(700,330,k),'#bfe0ff',.9);glow(960,540,120*z,'#ffffff',1);dot(960,540,34*z,'#ffffff');spark(960,540,130*z*(.8+.2*sin(w*9)),'#dff0ff');for(let i=0;i<3;i++)ring(960,540,90+60*i+14*sin(w*5+i),alpha('#8fc8ff',.5-.14*i),4,w*3+i,w*3+i+3.6)}
},
'vi-khuan'(s){
  const c1=s.on('Vậy mà',.5,.25,inOut),t0=s.at('Trong con hẻm'),vao=s.on('Trong con hẻm',.6,.35,inOut);
  doi(c1,()=>doi(vao,()=>{ // sao nơ-tron nằm gọn cạnh thành phố
    bg('#070326','#1a0f56','#4a1f8c');stars({n:150,seed:8});camera(960,540,1+.04*s.p);const xo=s.t*5;g.save();g.translate(960,430);g.rotate(.5);for(const d of[-1,1])poly([[0,0],[d*1500,-170-50*sin(xo)],[d*1500,170+50*sin(xo)]],'#8fd8ff55');g.restore();glow(960,430,560,'#8fc8ff',.9);
    at(960,430,.5);for(let i=0;i<4;i++)for(const d of[-1,1]){g.beginPath();g.ellipse(d*(170+i*60),0,170+i*60,(120+i*66),0,0,TAU);pen(alpha('#b8e4ff',.6-.12*i),6)}done();
    sphere(960,430,250,'#e4f3ff',{atmo:'#8fd8ff',sh:'#7aa0e8',draw(R){for(let i=0;i<9;i++){const x=(frac(i/9+s.t*.7)-.5)*2.4*R;oval(x,(rand(i)-.5)*1.4*R,R*.16,R*.05,'#a8ccff')}}});mat(960,430,250,{k:.14,look:[.3*sin(s.t*3),.5],smile:.6,mood:.3,c:'#1a2a6a'});
    maiNha(980,'#1a1050',3);maiNha(1080,'#0d0730',8);ruler(710,740,500,'20 km',{p:s.on('hai mươi',.5)*(1-s.on('Trong con hẻm',.25,.62)),size:72,up:false,c:'#ffe9a8'});tag(330,180,'SAO NEUTRON',{p:s.on('sao nơ tron',.4)*(1-s.on('Trong con hẻm',.25,.62)),size:62,b:'#1a3f9a'})
  },()=>{ // dưới kính hiển vi
    const u=s.t-t0,rt=s.at('nó bé hơn')-.05,h=s.t-rt,lun=h>0?outBack(h/.35):0;g.fillStyle='#04140c';g.fillRect(-W,-H,3*W,3*H);clip(()=>g.arc(960,540,740,0,TAU),()=>{bg('#0a5a3a','#2fa85a','#c8f07a');for(let i=0;i<24;i++){const x=rand(i)*1920+20*sin(s.t*.6+i),y=rand(i+8)*760;g.save();fade(.35);blob(x,y,50+80*rand(i+3),i%2?'#7ae08a':'#1f8a4a',{seed:i});g.restore()}
      for(let i=0;i<5;i++)bacteria(300+i*330+30*sin(s.t*.7+i),180+90*(i%2)+16*sin(s.t+i),.62,{c:['#ff8ab0','#8ad8ff','#ffc84a'][i%3],rot:(rand(i)-.5)*1.4,seed:i});
      // sàn mềm bị hạt trắng dằn võng
      const X=1010,F=x=>760+170*lun*exp(-pow((x-X)/210,2));g.beginPath();g.moveTo(0,1200);for(let x=0;x<=1920;x+=20)g.lineTo(x,F(x));g.lineTo(1920,1200);g.closePath();fill('#0d6a4a');g.beginPath();for(let x=0;x<=1920;x+=20)x?g.lineTo(x,F(x)):g.moveTo(x,F(x));pen('#b8f58a',16);for(let i=0;i<16;i++){const x=200+i*100;dot(x,F(x)+60+70*rand(i),14+14*rand(i+2),'#0a5540')}
      const tr=h>0?seg(h,.15,.9,inOut):0,vx=lerp(600,700,tr);vi(vx,F(vx)-112+20*tr,1,{rot:.02*sin(s.t*2)+.34*tr,look:h>-.3?[1,h>0?.4:-.8]:[.2,.1],mood:h>0?1:0,open:h>0?.6:.1});
      const by=h>0?F(X)-11:lerp(-200,749,inCubic(clamp((h+.5)/.5)));glow(X,by,150,'#ffffff',1);if(h<0)line(X,by-260,X,by,'#ffffffaa',9);dot(X,by,10,'#ffffff');spark(X,by,44,'#ffffff');shock(X,760,h,{r:420,c:'#ffffff',dur:.6});burst(X,740,h,{r:260,n:16,c:['#d8ffb0','#fff']});
    });ring(960,540,748,'#0a2418',40);ring(960,540,772,'#d8a84a',14);callout(1400,560,X_(1010)+18,900,'BÉ HƠN VI KHUẨN',{p:s.on('một con vi khuẩn',.5,.35)*(1-s.on('Vậy mà',.25,.5)),size:46,b:'#0a3a2a'})
  }),()=>{ // cân: hạt trắng kéo tụt đĩa, hòn bi bay lên
    const u=s.t-s.at('nặng hơn')+.1,n=u>0?outBack(clamp(u/.35)):-.05*sin(s.t*3);bg('#1a1a6a','#7a3fc0','#ff9ab0');rays(960,460,{n:18,a:.13,c:'#fff',sp:.02});const [kx,ky]=shake(u>.1?16*exp(-5*(u-.1)):0);camera(960+kx,540+ky,1.03);box(-100,930,2120,300,'#3a1f7a');box(-100,930,2120,20,'#8a6af0');
    path('M900 940L940 330H980L1020 940Z','#e8a02a');path('M960 330H980L1020 940H970Z','#b8701a');dot(960,320,44,'#ffcf4a');at(960,320,-.24*n);box(-560,-16,1120,32,'#ffcf4a',16);box(-560,4,1120,12,'#d8901f',6);done();
    const E=d=>[960+d*540*cos(.24*n),320-d*540*sin(.24*n)];for(const d of[-1,1]){const [ex,ey]=E(d);line(ex,ey,ex-150,ey+330,'#fff3c0',6);line(ex,ey,ex+150,ey+330,'#fff3c0',6);path(`M${ex-190} ${ey+326}H${ex+190}C${ex+150} ${ey+410} ${ex-150} ${ey+410} ${ex-190} ${ey+326}Z`,'#d8901f');box(ex-196,ey+314,392,24,'#ffe08a',12)}
    const [lx,ly]=E(-1),[rx,ry]=E(1);glow(lx,ly+300,220,'#ffffff',1);dot(lx,ly+304,9,'#ffffff');spark(lx,ly+302,46+8*sin(s.t*9),'#ffffff');const nh=u>.1?nay(u-.1,[[.5,110],[.34,46],[.2,14]]):0;bi(rx,ry+314-104-nh,104,{rot:u>0?u*2*exp(-u):0,face:(x,y,r)=>mat(x,y,r,{k:.2,look:[-.9,.6],mood:1,open:.55,smile:.1,c:'#7a2a0a'})});if(u>.05&&n>0)burst(lx,ly+330,u-.05,{r:300,n:18});tag(lx+0,ly+470,'SAO NEUTRON',{p:c1,size:42,b:'#1a3f9a'});done()
  })
},
'no-tung'(s){
  const t0=s.at('nổ tung')-.12,u=s.t-t0,sau=s.on('thành khí',1.0,.2,inOut),sinh=s.at('ngôi sao đời sau')-.1;
  bg('#0a0a3a','#0f3a6a','#0d7a8a');stars({n:150,seed:17});
  if(u<0){const k=clamp(s.t/t0),[kx,ky]=shake(10*k);camera(960+kx,540+ky,1.05);const R=430*(1+.03*sin(s.t*30)*k);saoMo(960,540,R,{seed:4,spin:.02,face:(x,y,r)=>mat(x,y,r,{k:.12,look:[0,0],mood:1,smile:-.4,open:.2+.5*k})});for(let i=0;i<9;i++){const a=i/9*TAU+.2,L=R*lerp(.44,.97,k);poly([[960+cos(a)*R*.42,540+sin(a)*R*.42],[960+cos(a+.07)*L,540+sin(a+.07)*L],[960+cos(a-.02)*L*1.02,540+sin(a-.02)*L*1.02]],'#fff6d0')}done()}
  else{const e=outCubic(u/2.4),[kx,ky]=shake(24*exp(-3*u));camera(960+kx,540+ky,lerp(1.12,1,e));
    const C=['#0f8a9a','#1fc0b8','#f2355a','#ff6a2a','#ffa52a','#ffe07a'];C.forEach((c,i)=>{const k=1-i*.145,R=lerp(200,1080,e)*k*(1-.0*sau),n=15-i;g.save();fade(1-sau*.72);smoothPts(Array.from({length:n*4},(_,j)=>{const a=j/(n*4)*TAU+i*.3+u*.03*(i%2?1:-1),q=R*(1+(j%4===0?.17:j%4===2?-.09:.02)*(1+.4*sin(i+j))+.02*sin(u*2+j));return[960+cos(a)*q,540+sin(a)*q*.84]}));fill(c);g.restore()});
    for(let i=0;i<30;i++){const a=rand(i)*TAU,d=lerp(150,1250,e)*(.35+.75*rand(i+5)),x=960+cos(a)*d,y=540+sin(a)*d*.84;g.save();fade(1-sau*.6);line(x-cos(a)*130*(1-e*.6),y-sin(a)*110*(1-e*.6),x,y,'#fff3c0aa',9);dot(x,y,9+12*rand(i+2),i%3?'#ffe27a':'#ffffff');g.restore()}
    glow(960,540,460*(1-e*.6),'#ffffff',1);dot(960,540,9,'#ffffff');spark(960,540,40+8*sin(s.t*9),'#ffffff');
    // khí cuộn thành tinh vân con, trong đó sao mới bật sáng
    if(sau>0){const T_=[[380,330,1.25,'#1fa8a8',2],[1500,300,1.35,'#e8456a',5],[1130,860,1.45,'#ff8a3a',8],[330,850,1.05,'#c23a8a',11],[1690,790,1.0,'#2f8ad8',14]];T_.forEach(([x,y,z,c,sd],i)=>{g.save();fade(sau);at(lerp(960,x,lerp(.55,1,sau)),lerp(540,y,lerp(.55,1,sau)),lerp(1.2,0,sau));mayCuon(0,0,z,c,{seed:sd,rot:(rand(sd)-.5)*.8});ring(0,0,70*z,alpha(lite(c,.45),.8),12,s.t+i,s.t+i+4);done();g.restore();const b=outBack((s.t-sinh-i*.17)/.4);if(b>0){const r=[64,74,84,52,50][i];glow(x,y,r*4*b,'#fff0a0',.7);if(i===2)bi(x,y,r*b,{rot:s.t});else sao(x,y,r*b,['vang','xanh','vang','do','trang'][i],{seed:sd,loops:0,face:(X,Y,q)=>mat(X,Y,q,{k:.2,look:[.4,0],smile:.9,open:.2})});burst(x,y,s.t-sinh-i*.17,{r:170,n:12,size:10})}})}
    done()}
  flash(u,.14,1);vignette(.25)
},
'hem-sang'(s){
  const c1=s.on('Quả bóng yoga',.55,.3,inOut);
  doi(c1,()=>{ // khoảng trống cuối hẻm nơi từng có tòa nhà bảy tầng
    const k=s.on('Tòa nhà bảy tầng',1.6,.4,inOut);camera(lerp(960,960,k),lerp(600,300,k),lerp(1.12,1.0,k));troi('sang');for(let i=0;i<4;i++){break}
    for(let i=0;i<5;i++){const u=s.t*.7+i*1.3,x=560+((u*170)%900),y=60+i*46+18*sin(u*2);curve(x-22,y-8-7*sin(s.t*9+i),x-8,y-12,x,y,'#4a4a80',5);curve(x+22,y-8-7*sin(s.t*9+i),x+8,y-12,x,y,'#4a4a80',5)}
    hem('sang',{rung:.05});for(let i=0;i<22;i++){const q=frac(rand(i)+s.t*.13),x=200+1500*rand(i+5)+60*sin(s.t+i),y=-260+1350*q;at(x,y,s.t*1.4+i);path('M0-13C13-13 15 4 0 13C-15 4-13-13 0-13Z',i%2?'#ff5a9a':'#ff9ac0');done()}
    {const a=s.on('Tòa nhà bảy tầng',.6)*(1-.75*s.on('không còn',.6));if(a>0){g.save();fade(a);dot(960,130,385,'#ffffff2e');g.setLineDash([30,26]);ring(960,130,385,'#ffffff',10);g.setLineDash([]);g.restore()}}
    for(const d of[-1,1]){const [x,y]=p3(d*985,-120,2.6);g.save();fade(.35);oval(x,y,34,120,'#8a4a5a');g.restore()}
    meo(960,930,1.5,{look:[0,-1],dau:.05*sin(s.t*1.3)});folk(0,380,1010,1.9,{c:{...BA},look:[.8,.5],smile:.8,rh:[60+16*sin(s.t*3),-34],lh:[44+16*sin(s.t*3),-70],hat(){},hold(){at(0,0,.35+.12*sin(s.t*3));line(0,-70,0,96,'#c98a4a',8);poly([[-12,84],[12,84],[34,150],[-34,150]],'#e8c04a');done()}});done();leafy(1900,1130,1.4,-.45,{a:'#1a8a70',b:'#7ccf60'});tag(1480,250,'7 TẦNG?',{p:s.on('không còn',.4)*.0,size:60})
  },()=>{ // dấu phấn quanh chỗ quả bóng từng nằm
    const u=s.t-s.at('Quả bóng yoga');camera(960,lerp(700,730,clamp(u/3)),lerp(1.3,1.42,clamp(u/3)));troi('sang');hem('sang',{rung:.05,phoi:1});g.save();fade(.25);poly([[1100,520],[1500,520],[1300,1100],[420,1100]],'#fff6c0');g.restore();g.setLineDash([34,20]);g.beginPath();g.ellipse(960,810,330,96,0,0,TAU);pen('#ffffff',13);g.setLineDash([]);softShadow(960,810,310,90,.2);
    // cân đĩa bẹp còn nằm lại, cánh hoa rơi vào giữa vòng
    at(960,790,-.05,.85);oval(0,20,190,44,'#8a5a8a');oval(0,4,184,40,'#c9d0ee');oval(0,0,130,24,'#a8b0d8');dot(120,40,34,'#ffffff');ring(120,40,32,'#5a4a8a',6);line(120,40,120+26*cos(-2.4+.5*sin(s.t*8)*exp(-u)),40+26*sin(-2.4),'#ff4a5a',6);done();
    meo(lerp(1560,1290,seg(u,-.1,1)),850,1.35,{dir:-1,look:[.9,.4],dau:.12*sin(s.t*2)});for(let i=0;i<12;i++){const q=frac(rand(i)+s.t*.22),x=300+1300*rand(i+5)+60*sin(s.t+i),y=-40+1000*q;at(x,y,s.t*1.6+i,1.7);path('M0-13C13-13 15 4 0 13C-15 4-13-13 0-13Z',i%2?'#ff5a9a':'#ff8ab8');done()}
    dep(560,930,.34,.2,'#5ad0c0');dep(680,960,.34,-.1,'#5ad0c0');done();vignette(.15)
  })
},
'con-sang'(s){
  const ra=seg(s.t,-.1,.8,outBack),tua=seg(s.t,s.at('Khi hòn bi')-.2,s.at('nó vẫn sẽ')+.3,clamp),c1=s.on('Khi hòn bi',.5,.3,inOut);
  // nền tua nhanh: hẻm qua các buổi, rồi đồi, núi, băng, sa mạc, đêm sao
  const nenHem=()=>{const ks=['sang','trua','chieu','toi'],i=floor(s.t*2.6)%4;troi(ks[c1>0?i:3]);hem(ks[c1>0?i:3],{rung:.2})};
  const D=[['#6fc6d8','#fff0b0','#3fae6a','#1f8a6a'],['#ff9a6a','#ffe08a','#d8743a','#a8482f'],['#8fd8f0','#f4fbff','#dff2ff','#a8cbe8'],['#c23a8a','#ffb06a','#8a2f7a','#5a1a5e'],['#1a1a6a','#5a3fb0','#2a2470','#14103f']];
  const canh=(i)=>{const c=D[i];bg(c[0],c[1]);if(i===4)stars({n:200,a:1,seed:4});peaks(760,c[2],{n:6,h:330,seed:i*4+2,snow:i===2||i===0?'#ffffff':null,dx:s.t*20});hills(850,c[3],{seed:i+3,amp:46});if(i===0)for(let j=0;j<8;j++)tree(120+j*250,900,.8,{seed:j,kind:j%2?'pine':'round'});if(i===1)for(let j=0;j<6;j++)rock(200+j*320,940,60,{c:'#8a3a2a',seed:j});};
  if(c1<=0)nenHem();else{const q=tua*5.6,i=min(4,floor(q));doi(c1,nenHem,()=>{canh(i)})}
  // Mặt Trời của chúng ta: phồng đỏ rồi tắt
  if(c1>0){const p1=s.on('phồng lên',.75,.35,inOut),p2=s.on('rồi tắt',.6,.1,inCubic),R=lerp(lerp(74,330,p1),13,p2),pal=s_mixPal(s_mixPal(SAO.vang,SAO.do,p1),SAO.trang,p2),x=1440,y=360;g.save();fade(c1);if(p1<.05)bi(x,y,74,{rot:s.t*3});else{if(p2>0&&p2<1)for(let i=0;i<4;i++)ring(x,y,330+i*70*p2+260*p2,alpha(['#ff8a9a','#ffd08a','#8fe8e0','#c0a8ff'][i],.6*(1-p2)),18);sao(x,y,R,pal,{seed:2,halo:lerp(1.6,1.6,p2),face:p2<.4?(a,b,r)=>mat(a,b,r,{k:.15,look:[-.7,.4],mood:p2>0?1:.4,open:.2,smile:.5}):undefined})}if(p2>=1){ring(x,y,60+10*sin(s.t*3),'#ffffff55',3)}g.restore()}
  // Đom mở túi; hạt vừng không đổi, giữ nguyên chỗ
  const vx=lerp(565,800,ra),vy=lerp(850,470,ra)+8*sin(s.t*2);rays(vx,vy,{n:16,a:.16,c:'#ffb0a0',r:2200,sp:.03});vung(vx,vy,lerp(.3,1.75,ra),{look:c1>.3?[.8,-.1]:[-.3,.4],smile:.9,gl:1.1,open:.12});
  dom(430,690,1.75,{look:[.8,-.7],smile:1,open:.3,glow:.95,rh:[96,-40+8*sin(s.t*3)],lh:[-78,70],hat:tui({mo:1,gl:.9*(1-ra*.5)})});
  tag(1010,760,'VẪN SÁNG',{p:s.on('vẫn sẽ sáng',.4),size:70,b:'#c9213f'});vignette(.2)
},
'long-ban-tay'(s){
  const c1=s.on('Mặt Trời rồi',.5,.25,inOut),c2=s.on('Còn hôm nay',.55,.25,inOut),t2=s.at('Còn hôm nay');
  const A=()=>{ // phồng to thì loãng, và vội
    const k=seg(s.t,-.1,s.at('phải vội')+.1),R=lerp(260,760,k),v=s.on('phải vội',1.4,.1,inOut);bg('#2a0a5e','#8a1f8c','#ff6a5a');stars({n:140,seed:5});for(let i=0;i<5;i++)ring(960,540,(R+90+i*90)*(1+.02*sin(s.t*2+i)),alpha('#ffb0a0',.32-.05*i),10);
    g.save();fade(lerp(1,.42,k)*(1-.75*v));saoMo(960,540,R*(1-.1*v),{seed:4,spin:.03});g.restore();g.save();fade(1-.6*v);mat(960,520,R*.8,{k:.13,look:[.6*sin(s.t*2),.2],smile:.6,mood:.8,open:.2});g.restore();
    for(let i=0;i<40;i++){const a=rand(i)*TAU,q=R*sqrt(rand(i+6))*(1+.5*v);hat(960+cos(a+s.t*.1)*q,540+sin(a+s.t*.1)*q,16+12*rand(i+2),{c:i%2?'#ffb04a':'#ff7a5a',look:[cos(a),sin(a)]})}
    // đồng hồ cát: cát chảy sắp cạn
    at(1660,770,.05*sin(s.t*3));const ca=clamp(s.t/4.2);for(const y of[-230,206])box(-140,y,280,34,'#8a3f1a',10);path('M-112-196H112C112-90 26-40 20 0C26 40 112 100 112 206H-112C-112 100-26 40-20 0C-26-40-112-90-112-196Z','#d8f6ffaa');clip(()=>{g.rect(-120,lerp(-150,-20,ca),240,200)},()=>path('M-100-196H100C100-92 18-40 0-4C-18-40-100-92-100-196Z','#ffc42e'));path(`M${-96*ca-6} 204Q0 ${204-190*ca} ${96*ca+6} 204Z`,'#ffc42e');line(0,-6,0,200,'#ffc42e',7);done();vignette(.3)};
  const B=()=>{ // Mặt Trời cũng xếp hàng, đỏ mặt, xem đồng hồ
    const u=s.t-s.at('Mặt Trời rồi'),k=s.on('tới lượt',.6,.2);bg('#ff8a5a','#ffc26a','#fff0b0');rays(960,520,{n:20,a:.18,c:'#ffffff',sp:.02});hills(860,'#e8603f',{seed:3});hills(960,'#b8304a',{seed:8});const px=s.hit('tới lượt')+.75,R=lerp(270,330,k),SX=lerp(1330,960,seg(px,.25,.95,outBack));if(px<0)sao(470,520,300*(1+.015*sin(s.t*30)),'do',{seed:6,loops:5,halo:1.4,face:(x,y,r)=>mat(x,y,r,{k:.16,look:[.8,.1],mood:1,smile:-.2,open:.3})});else{puff(470,520,px,{r:330,c:'#ffd9c0',dur:1.1});burst(470,520,px,{r:520,n:30,c:['#ff5a4a','#ffb04a','#fff']})}sao(SX,520,R,s_mixPal(SAO.vang,SAO.cam,k*.8),{seed:2,loops:5,face:(x,y,r)=>mat(x,y,r,{k:.17,look:px<.5?[-.9,.1]:[.1,.1],mood:.9,smile:.1,open:.25+.3*k})})};
  const C=()=>{ // bàn tay em bé trong nắng sớm; rồi giơ hòn bi lên trùng khít Mặt Trời thật
    const u=s.t-t2,g1=s.at('nằm gọn')-.1,tb=s.at('lòng bàn tay'),kep=seg(s.t,tb+.5,tb+.95,outCubic),nang_=seg(s.t,tb+.95,tb+1.9,inOut),k=seg(u,-.3,s.d-t2);
    camera(960,lerp(560,455,nang_),lerp(1.22,1.0,seg(u,-.3,2.4))+.3*nang_);troi('sang');const sx=960,sy=330;glow(sx,sy,900,'#fff6c0',.7+.3*nang_);hem('sang',{rung:.04});glow(sx,sy,560,'#ffe89a',.8);rays(sx,sy,{n:22,a:.12+.16*nang_,c:'#fffbe0',sp:.008,r:1500});sun(sx,sy,96,{halo:2.6});
    meo(1500,990,1.3,{dir:-1,look:[.7,-.6]});folk(3,360-560*nang_,1000,1.5,{dir:nang_>.02?-1:1,pose:nang_>.02?'walk':'stand',look:[.8,-.4],smile:.9,rh:[62,-130+8*sin(s.t*3)]});
    const py=lerp(740,1500,nang_)+6*sin(s.t*1.6),lan=nay(s.t-g1,[[.4,46],[.26,16]]);
    longTay(960,py+60,.92);const bx=960+lerp(26*sin(u*2.1)*exp(-.4*max(0,u)),0,nang_),by=lerp(730+6*sin(s.t*1.6)-lan,sy,nang_),r=lerp(128,102,nang_);softShadow(960,py+70,130*(1-.5*nang_),34,.4*(1-nang_));
    if(nang_>0){ring(sx,sy,r+lerp(90,24,nang_),alpha('#ffffff',nang_*.9),8);for(let i=0;i<16;i++){const a=i/16*TAU+s.t*.15;line(sx+cos(a)*(r+46),sy+sin(a)*(r+46),sx+cos(a)*(r+46+(50+26*(i%2))*nang_),sy+sin(a)*(r+46+(50+26*(i%2))*nang_),'#fffbe0',9*nang_+.1)}}
    if(kep>0)ngonTay(bx-r-560*(1-kep),by+300*(1-kep),-1,.85);bi(bx,by,r,{rot:-.4+u*.25,gl:1.1});if(kep>0)ngonTay(bx+r+560*(1-kep),by+300*(1-kep),1,.85);motes(30,{c:'#fff6c0',a:.8,dy:-.02});done();leafy(-10,1120,1.3,.45,{a:'#1a8a70',b:'#7ccf60'});leafy(1930,1120,1.3,-.45,{a:'#1a8a70',b:'#7ccf60'})};
  doi(c2,()=>doi(c1,A,B),C)
}
});
const X_=x=>x;

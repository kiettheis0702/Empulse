// ===== CHƯƠNG 1: HIỆN TRƯỜNG =====
const nho=(x,y,a,L,c,w)=>{const u=x-cos(a)*L,v=y-sin(a)*L;save();poly([[x-sin(a)*w,y+cos(a)*w],[x+sin(a)*w,y-cos(a)*w],[u,v]],lgrad(x,y,u,v,alpha(c,.85),alpha(c,0)));done()};   // đuôi vệt bay
const lao=(ang,o={})=>speedLines({n:26,a:.4,sp:1.8,ang,len:420,c:'#bdf0ff',...o});
KZ.enter({cham:{type:'cut'},'im-lang':{type:'flash',len:.45},'thanh-tra':{type:'push',dir:'down',len:.6},'to-khai':{type:'zoom',len:.55,x:1240,y:560}});
KZ.film({
'nga-tu-dem'(s){const a=s.at('Two vehicles')-.12,b=s.at('Neither one')-.12;
  if(s.t<a){const q=s.t/a,[sx,sy]=shake(5,s.t);troi('tuyet',{dx:-T*90,c:['#1f5673','#173a5c','#0d1f3b']});cq(560,{a:.7,h:420});vanh({b:'tuyet',y:690,spin:-T*.05-.1,R:2300,n:18,seed:4});
    for(let i=0;i<5;i++){const u=frac(rand(i+2)-T*1.1);mv(i,2300-u*2700,160+rand(i+5)*700,.35+.3*rand(i),T*3+i)}
    at(lerp(480,1330,inOut(q)*.6+q*.4)+sx,lerp(640,520,q)+sy,lerp(-.32,-.16,q),lerp(2.35,2.75,q));kos(0,0,1,0,{ngay:1,shut:1});done();
    lao(-.16,{n:16,a:.3});tag(300,128,'10 FEB 2009',{p:clamp((s.t-.3)/.4),size:54,b:CT,c:MUC,r:-.03});vignette(.3)}
  else if(s.t<b){const u=(s.t-a)/(b-a),e=u;bg('#2b6d93','#1d4f77');at(960,540,.03*u,1.02+.12*u);g.translate(-960,-540);
      stamp('sib-tren',-160,-90,2240,1260,()=>{g.fillStyle='#cfe3ee';g.fillRect(0,0,2240,1260);for(let i=0;i<34;i++)blob(rand(i)*2240,rand(i+50)*1260,70+150*rand(i+9),i%3?'#dfeef6':'#b3cfdf',{seed:i,t:0,amp:.16});for(let j=0;j<5;j++){g.beginPath();g.moveTo(200+j*470,-20);for(let i=1;i<9;i++)g.lineTo(200+j*470+130*sin(i*1.3+j*2),i*160);pen('#6fa9c6',24-j*2);pen('#93c4da',9)}for(let i=0;i<170;i++){const x=rand(i*3)*2240,y=600+rand(i*5+1)*680;poly([[x-9,y],[x,y-26],[x+9,y]],'#5d8f97')}for(let i=0;i<9;i++){const x=rand(i+70)*2200,y=rand(i+90)*500;poly([[x-60,y+40],[x,y-40],[x+70,y+44]],'#a8c4d6');poly([[x,y-40],[x+70,y+44],[x+14,y+44]],'#88a9c0')}});
      save();fade(.24);g.fillStyle='#123a78';g.fillRect(-400,-300,2800,1700);done();for(let i=0;i<7;i++)mo(.32,()=>cloud(frac(rand(i)+T*.02)*2500-300,120+rand(i+4)*900,1.5+rand(i),'#d7eefa'));
      const X=1130,Y=500;save();g.setLineDash([34,26]);g.lineDashOffset=-T*60;line(1240,1300,1010,-320,CT,9);line(-200,60,2500,970,VG,9);g.setLineDash([]);done();
      const pa=lerp(700,250,e),aI=atan2(-1620,-230),aK=atan2(910,2700),I=[X-cos(aI)*pa*1.02,Y-sin(aI)*pa*1.02],K=[X-cos(aK)*pa*1.35,Y-sin(aK)*pa*1.35+6];
      const pu=.5+.5*sin(T*9);ring(X,Y,64+18*pu,'#ff5a3c',9);ring(X,Y,30,'#ffffff',6);
      nho(I[0],I[1],aI,360,CT,26);nho(K[0],K[1],aK,420,VG,32);iri(I[0],I[1],.72,aI+PI/2,{look:[-.3,-.6]});kos(K[0],K[1],.8,aK+PI/2-.2,{can:.5});done();vignette(.3)}
  else{const u=clamp((s.t-b)/(s.d-b)),e=inCubic(u)*.9+u*.1,[sx,sy]=shake(4+22*u);troi('tuyet',{dx:T*30,c:['#25607f','#1a4368','#0e2342']});vanh({b:'tuyet',y:760,spin:T*.09,seed:8});cq(640,{a:.55,h:260});
    at(1180+sx,430+sy,-.12+.05*sin(T*3),lerp(.3,1.55,e));nho(0,0,-1.9,-40,CT,1);iri(0,0,1,0,{look:[-.8,.5],mood:1,smile:-.5,open:.75*smooth(u*2.2),shut:0,sweat:u});done();
    lao(-.25,{n:34,a:.25+.4*u,sp:2.6});
    at(330-sx*.6,860+sy,.34,3.1);kos(0,0,1,0,{mat:0,can:0});done();for(let i=0;i<4;i++)mv(i,480+i*70+20*sin(T*2+i),420+i*60-140*u,.3,T+i);vignette(.35)}},
'cham'(s){const w=s.at('whole crash')-.1,t=s.t,X=960,Y=500,q=.2*(1-exp(-t*8))+.04*t;
  const z=t<w?lerp(1.7,1.2,outCubic(t/1.4)):lerp(1.2,.62,inOut((t-w)/1.5)),[sx,sy]=shake(46*exp(-t*2.6)),nen=t<w?0:smooth((t-w)/1.2);
  troi('dem',{c:['#e2582c','#7a2f5a','#1f2a55'].map((c,i)=>mix(c,['#1c4f78','#143258','#0b1a35'][i],clamp(t/2.2)))});vanh({b:'tuyet',y:lerp(1180,840,nen),spin:T*.004,seed:4,R:2600});
  at(X+sx,Y+sy,0,z);const D=[[.92,.39],[-.14,-.99]];
  if(t>.05){glow(0,0,900*exp(-t*1.4)+260,'#ffb03c',.9*exp(-t*.9)+.12);rays(0,0,{n:18,r:1700,c:'#fff1c0',a:.34*exp(-t*1.6),t:T*3})}
  for(let k=0;k<2;k++)for(let i=0;i<110;i++){const id=i+k*200,sp=.16+.75*rand(id*1.7),a=rand(id*3.1)*TAU,x=D[k][0]*q*1500*(.55+.75*rand(id+4))+cos(a)*q*900*sp,y=D[k][1]*q*1250*(.55+.75*rand(id+4))+sin(a)*q*620*sp,b=.2+.62*rand(id*5.3)**2;
    if(i%4===0){const f=frac(t*.2+rand(id));poly([[x-7,y],[x+7,y],[x-D[k][0]*170*(1+f)*exp(-t*.5),y-D[k][1]*170*(1+f)*exp(-t*.5)]],alpha(i%8?'#ffd36b':'#ff7a2e',.7*exp(-t*.45)))}
    mv(k?[0,1,4,6][i%4]:[3,2,5,0,6][i%5],x,y,b*1.15,(rand(id)-.5)*9*(q*2+t*.25)+id,{sang:t<.9&&i%3===0?1:0})}
  // những khối lớn còn nhận ra được
  at(D[1][0]*q*760-60*q,D[1][1]*q*720,-.5-t*.5,.95);clip(()=>poly2([[-300,-300],[300,-300],[300,-10],[60,30],[20,-14],[-30,34],[-300,0]]),()=>iri(0,0,1,0,{den:0,mood:1,smile:-.6,open:.6,shut:0}));done();
  at(D[1][0]*q*1300+230*q,D[1][1]*q*560,.6+t*.7,.95);clip(()=>poly2([[-300,8],[-30,40],[20,-8],[60,34],[300,0],[300,400],[-300,400]]),()=>iri(0,0,1,0,{den:0,mat:0,canh:.6}));done();
  at(D[0][0]*q*880,D[0][1]*q*760+20,.25+t*.35,1);clip(()=>poly2([[-300,-900],[300,-900],[300,-40],[90,-10],[40,-60],[-40,10],[-120,-34],[-300,0]]),()=>kos(0,0,1,0,{shut:0,mood:.9,smile:-.6,open:.6}));done();
  at(D[0][0]*q*1300,D[0][1]*q*1300+40,-.3-t*.5,1);clip(()=>poly2([[-300,6],[-120,-28],[-40,16],[40,-54],[90,-4],[300,-34],[300,400],[-300,400]]),()=>kos(0,0,1,0,{mat:0,can:0}));done();
  shock(0,0,t-.03,{r:900,w:60,c:'#fff3c8',dur:.7});shock(0,0,t-.14,{r:1300,w:26,c:CT3,dur:1});
  if(t<.22)poly(Array.from({length:22},(_,i)=>{const a=i/22*TAU,r=(i%2?150:560)*(1.2-t*2.5);return[cos(a)*r,sin(a)*r]}),'#ffffff');done();
  oc(lerp(1500,1720,t/s.d),lerp(900,260,t/s.d),lerp(.2,.34,t/s.d),t*2.2,{mood:1,shut:0,open:.5});
  tag(960,930,'42,000 km/h',{p:s.on('forty-two',.4)*s.off('whole crash',.3,.3),size:88,b:KEM,c:MUC,r:-.02});tag(960,930,'< 0.001 s',{p:s.on('less than',.4),size:88,b:CT,c:MUC,r:.02});vignette(.28)},
'im-lang'(s){const k=inOut((s.t-s.at('Down on')+.5)/1.5),y=lerp(-420,0,k),nh=s.on('Down on',.6,-1.6);bg('#2f7f9c','#1b4a72','#0d1f42');stars({n:150,dy:-y*.5});save();g.translate(0,-y);
  cq(180,{a:.75,h:560,seed:2});cq(-160,{a:.4,h:420,seed:6,c:'#8fa0ff',c2:'#c07aff'});
  const f=s.t,r=bump(f,.15,.45,.9,2.3);glow(1180,-430,260*r+1,CT,.9*r);dot(1180,-430,20*r,'#fff3c8');for(let i=0;i<34;i++){const a=rand(i)*TAU,d=(28+190*rand(i+6))*outCubic(f/2.6);mo((1-smooth((f-1.6)/2.6))*.95,()=>dot(1180+cos(a)*d+f*16,-430+sin(a)*d*.6,3.6+4*rand(i),i%2?CT3:'#fff3c8'))}
  ring(1180,-430,150*outCubic(f/2),alpha('#ffe2b0',.5*(1-clamp(f/2.2))),4);
  langNguyen(700);for(let i=0;i<5;i++)tree(90+i*140+30*rand(i),760+18*rand(i+4),.34+.16*rand(i+8),{kind:'pine',c:'#1f5563',tr:'#2b2440',seed:i});
  tuanLoc(600,900,.8,{look:[.4,.2]});tuanLoc(860,930,.95,{dir:-1,look:[.2,.2],ng:.18});tuanLoc(160,1000,1.1,{look:[.3,.3],ng:.12});
  // con ở tiền cảnh, liếc lên một cái rồi thôi
  const l=bump(s.t,s.at('chewing')-1.3,s.at('chewing')-1,s.at('chewing')-.1,s.at('chewing')+.2);at(1380+20*(1-k),760,.02*sin(T*1.1),2.5);path('M-300 400C-260 160-180 40-60-20L20 60C-10 160-30 260-20 400Z','#8a6553');path('M-150 400C-120 220-90 120 0 40L20 60C-10 160-30 260-20 400Z','#efe2d2');dauTL(0,0,1,{rot:-.06-.05*l,look:[lerp(.3,-.2,l),lerp(.2,-.9,l)]});done();
  for(let i=0;i<30;i++)dot(frac(rand(i)+T*.012*(1+i%3))*2000-40,-700+frac(rand(i+9)+T*.045)*1850,3+3*rand(i),'#ffffffaa');done();vignette(.25)},
'thanh-tra'(s){const b=s.at('and a pen')-.15;
  if(s.t<b){const e=inOut((s.t+.5)/(s.at('somebody')+1.2)),n=s.on('cones',.3),X0=lerp(420,960,e),y=lerp(880,470,e),sc=lerp(.16,1.3,e*e);troi('hoang',{dx:T*14});vanh({b:'hoang',y:760,spin:T*.02,seed:12});sun(1650,740,70,{halo:4});vanh({b:'hoang',y:775,spin:T*.02,seed:12,atm:0});
    for(let i=0;i<9;i++)mv(i,120+i*230+30*sin(T*.6+i),160+240*rand(i+3)+20*sin(T+i),.34+.3*rand(i),T*.5+i*2);
    const tp=s.on('tape',1.1,.3),P0=[];for(let i=0;i<=40;i++){const u=i/40;P0.push([lerp(150,1800,u),822-60*sin(u*PI)+(8+20*sin(u*PI))*sin(u*14+T*3)])}
    for(let i=0;i<4;i++){const q=clamp((s.t-s.at('cones')+.25-i*.16)/.5),X=[190,640,1290,1760][i];if(q>0)coc(X+6*sin(T+i),lerp(-80,900+16*sin(T*1.3+i),outBack(q)),1.35,.1*sin(T*1.4+i*2)+(1-q)*2)}
    bang(P0,34,tp);
    if(e<1){g.save();g.beginPath();g.moveTo(300,960);g.quadraticCurveTo(330,900,X0,y+90*sc);pen(alpha('#ffe9c2',.75*(1-e*.8)),30*sc+6);g.restore();for(let i=0;i<9;i++)dot(lerp(300,X0,i/9)+10*sin(i*4),lerp(960,y+100*sc,smooth(i/9)),(12+16*rand(i))*(.4+sc),alpha('#ffe9c2',.6*(1-e)))}
    for(let i=0;i<3;i++)mv(i*2+1,frac(rand(i+5)-T*.05)*2600-300,250+i*330,1.9+.5*i,T*.4+i*2);
    mu(X0+20*sin(T)*e,y+14*sin(T*2)*e,sc,{phut:1,look:[.1,-.2+.6*n],rot:.05*sin(T*1.5),smile:.8,lh:tp>0?[-120,60]:[-110,-70],rh:tp>0?[130,40]:[120,-80+10*sin(T*8)],hold:()=>{if(!tp)coc(0,30,.55,.2)}});vignette(.22)}
  else{const u=s.t-b,c=bump(u,.35,.42,.5,.6)+bump(u,.95,1.02,1.1,1.2);troi('hoang',{c:['#f09a5e','#c2607a','#4b3f86'],dx:T*20});vanh({b:'hoang',y:880,spin:T*.02,seed:3});for(let i=0;i<5;i++)coc(180+i*420,1010+10*sin(T*2+i),1.5,.08*sin(T+i));
    mu(820,900,3.3,{rot:-.05+.02*sin(T*2),look:[.7,-.35],smile:.9,open:.2,lh:[-130,40],rh:[158,-112],hold:()=>but(6,-20,1,.25,c)});if(c>.1)for(let i=0;i<5;i++){const a=-2.6+i*.5;line(1440+cos(a)*70,190+sin(a)*70,1440+cos(a)*(100+40*c),190+sin(a)*(100+40*c),VG,9)}vignette(.2)}},
'to-khai'(s){const z=inOut((s.t-s.at('And at the bottom')+.25)/1.1),pu=.5+.5*sin(T*6);troi('ngay',{c:['#4aa3d4','#2a6ea8','#1a3f74']});vanh({b:'ngay',y:640,spin:T*.02,seed:21});for(let i=0;i<6;i++)mv(i+2,frac(rand(i)+T*.03)*2200-120,110+rand(i+3)*360,.5,T*.6+i);
  camera(lerp(960,872,z),lerp(540,905,z),lerp(1,1.95,z),lerp(0,.035,z));at(900,560,-.035+.008*sin(T));
  box(-516,-496,1060,1100,'#0b1c3055',26);box(-540,-520,1060,1100,'#a8642f',26);box(-506,-470,992,1010,KEM,8);poly([[486,540],[486,440],[386,540]],'#e3cfa8');box(-150,-556,280,72,THEP2,18);box(-150,-556,280,34,THEP,16);dot(-10,-540,14,MUC);
  box(-460,-420,900,86,CT,8);coc(-400,-346,.5);for(let i=0;i<9;i++)box(-330+i*84,-400,54,46,i%2?KEM:CT2,4);
  const R=[['Vehicles',-250],['speed',-80],['skid',80],['witnesses',240]];
  R.forEach(([w,y],i)=>{const p=s.on(w,.35,.12);box(-460,y+66,900,5,'#d9c39a');box(-450,y-34,66,66,'#e6d3ac',8);if(p>0){const k=outBack(p);path(`M-438 ${y}l18 22l34-46`,CT2,12*clamp(p));at(-100,y,0,k);if(i===0){iri(-110,0,.27,.1);kos(180,4,.36,-.2,{can:0})}else if(i===1){ring(0,36,86,MUC,14,PI,TAU);ring(0,36,86,CT,14,PI*1.55,TAU);for(let j=0;j<7;j++){const a=PI+j*PI/6;line(cos(a)*62,36+sin(a)*62,cos(a)*50,36+sin(a)*50,MUC,5)}const a=PI+PI*(.92*p+.02*sin(T*20));line(0,36,cos(a)*72,36+sin(a)*72,CT2,10);dot(0,36,13,MUC)}
      else if(i===2){for(const d of[-1,1]){g.beginPath();g.moveTo(-200,d*20+10);g.bezierCurveTo(-80,d*20-30,60,d*20+50,200*p,d*20);pen('#6d6a68',18);g.setLineDash([12,10]);pen('#3d3b40',8);g.setLineDash([])}}else{at(0,0,0,1);path('M-120 0Q0-90 120 0Q0 90-120 0Z','#ffffff');path('M-120 0Q0-90 120 0Q0 90-120 0Z',MUC,8);dot(26*sin(T*2),0,36,XA);dot(26*sin(T*2),0,17,MUC);dot(26*sin(T*2)-10,-11,8,'#fff');done()}done()}});
  const p=s.on('And at the bottom',.5,.1);box(-460,360,900,140,mix('#f7e3bd','#ffcf9a',pu*z),10);save();g.strokeStyle=mix(CT2,CT,pu);g.lineWidth=7+5*pu*z;g.strokeRect(-460,360,900,140);done();
  text(-150,430,'DRIVER AT FAULT',50,{c:MUC,w:800});box(190,378,226,104,'#ffffff',8);save();g.strokeStyle=MUC;g.lineWidth=6;g.strokeRect(190,378,226,104);done();if(z>.5&&frac(T*1.4)<.55)box(214,400,7,60,MUC);done();
  done();
  if(z<1){at(1640+700*z,1000+260*z,.06*sin(T*1.4),2.7);mu(0,0,1,{sau:1,rh:[60,-240],lh:[-170,-120+12*sin(T*3)],holdL:()=>but(-6,-46,.9,-.5)});done()}
  else{const bx=1640-90*smooth((s.t-s.at('driver at fault'))/1);but(bx+14*sin(T*3),700+18*sin(T*2),4.2,.62)}
  vignette(.22)}
});

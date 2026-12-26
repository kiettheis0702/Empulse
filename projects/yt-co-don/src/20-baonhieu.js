// ===== CHƯƠNG 2: bao nhiêu người
// phòng trong nhà bổ đôi. m = bảng màu tường, kd = loại phòng
const TUONG=[['#ffb45e','#f08f4a'],['#2fa7a0','#228a8a'],['#d65b86','#b5446f'],['#5b6ee0','#4657c4'],['#8d5fd3','#7549bd'],['#e8775f','#cf5f4f'],['#3d8fd1','#2f76b5'],['#6fae5c','#57954a']];
function phong(x,y,w,h,m,kd,o={}){const [a,b]=TUONG[m%8],B=y+h,{tat=0}=o;box(x,y,w,h,vgrad(y,B,lite(a,.08),a));for(let i=0;i<w/46;i++)box(x+i*46,y,20,h,alpha(b,.35));box(x,B-26,w,26,dark(b,.35));box(x,B-26,w,6,lite(b,.1));
  if(kd===0){box(x+w*.34,B-92,w*.6,66,'#fff2d8',12);box(x+w*.34,B-62,w*.6,40,dark(a,.4),8);box(x+w*.32,B-150,18,128,dark(a,.55),6);box(x+w*.38,B-116,104,38,'#ffffff',16);poly([[x+w*.12,B-120],[x+w*.16,B-160],[x+w*.24,B-160],[x+w*.28,B-120]],Q.den2);line(x+w*.2,B-120,x+w*.2,B-28,dark(a,.5),7);glow(x+w*.2,B-120,150,Q.den,.4)}
  else if(kd===1){box(x+w*.12,B-190,140,110,'#2a1f63',8);box(x+w*.12+10,B-180,120,90,'#7fe0ff',5);box(x+w*.06,B-78,230,14,dark(a,.45),4);line(x+w*.1,B-66,x+w*.1,B-26,dark(a,.45),9);line(x+w*.06+210,B-66,x+w*.06+210,B-26,dark(a,.45),9)}
  else if(kd===2){box(x+w*.08,B-122,w*.52,96,dark(a,.38),26);box(x+w*.05,B-88,w*.58,62,dark(a,.28),20);for(const q of[0,1])box(x+w*.1+q*w*.24,B-104,w*.22,44,dark(a,.18),14);box(x+w*.2,y+46,130,84,'#fff2d8',5);path(`M${x+w*.2+12} ${y+118}l36-46 28 30 20-18 26 34z`,b)}
  else if(kd===3){box(x+w*.05,B-130,w*.5,104,'#fff2d8',6);box(x+w*.05,B-138,w*.5,14,dark(a,.45),4);for(let i=0;i<3;i++)box(x+w*.07+i*w*.16,B-114,w*.14,76,'#ead6b8',4);box(x+w*.05,y+40,w*.42,70,'#fff2d8',6);for(let i=0;i<4;i++)dot(x+w*.1+i*w*.1,y+86,13,[Q.hong,Q.ngoc,Q.den,'#8a5bd6'][i]);path(`M${x+w*.2-24} ${B-140}h52l-6-40h-40z`,Q.hong3);for(let i=0;i<2;i++)curve(x+w*.2+i*14,B-186,x+w*.2+i*14+12*sin(T*2+i),B-206,x+w*.2+i*14,B-226,'#ffffff77',6)}
  else{for(let j=0;j<3;j++){box(x+w*.06,y+60+j*66,w*.34,10,dark(a,.45),3);for(let i=0;i<6;i++)box(x+w*.08+i*w*.052,y+60+j*66-ab(30,46,i+j*7+m),w*.042,ab(30,46,i+j*7+m),[Q.hong,Q.ngoc,Q.den,'#fff2d8','#8a5bd6'][(i+j*2)%5],2)}box(x+w*.7,B-70,50,46,'#c9634c',6);for(let i=0;i<5;i++){at(x+w*.7+25,B-68,-.9+i*.45+.03*sin(T+i));path('M0 0Q-22-60 0-120Q22-60 0 0',i%2?'#2f9a88':'#23796f');done()}}
  if(tat>0){save();fade(tat);box(x,y,w,h,'#15114f');done()}}
const ngoiSan=(k,x,y,s,o={})=>ng(k,x,y,s,{pose:'san',bong:0,...o});
function namNgua(k,x,y,s,o={}){const c=K[k];at(x,y,0,s);box(-30,-46,330,52,c.ao,24);box(80,-52,240,60,o.chan||'#ffe3ec',24);curve(110,-50,140,-20,130,6,'#e8b8cc',5);curve(200,-50,226,-20,216,6,'#e8b8cc',5);at(-24,-22,-PI/2,.5);dau(k,{shut:o.shut??blink(T,k),look:[0,-.6],smile:o.smile??-.1,mood:.6});done();done()}
KZ.film({
'mot-phan-sau'(s){const c=s.at('one in six'),k=s.on('one in six',1.1,.1);bg('#0a0831','#1a1158','#3a1f7a');nebula(['#5a2a9c','#a8327a','#2a3fb0'],{a:.35});stars({n:200,dx:T*12});
  const z=lerp(1.0,1.16,inOut(s.p*1.1));camera(960,540,z);const X=1440,Y=880,R=790,spin=T*.045;glow(X,Y,R*1.22,'#6f7dff',.55);
  clip(()=>g.arc(X,Y,R,0,TAU),()=>{dot(X,Y,R,rgrad(X-300,Y-380,0,R*1.3,'#4a47d0','#29259a','#120f55'));
    for(let j=-9;j<=9;j++){const la=j*.155,cy=Y-sin(la)*R,rr=cos(la)*R,n=max(6,round(38*cos(la)));if(cy>1130)continue;for(let i=0;i<n;i++){const lo=((i/n+spin+j*.017)%1)*TAU-PI;if(abs(lo)>1.5)continue;const x=X+sin(lo)*rr,q=cos(lo),w=62*q,h=74*max(.18,cos(la)),id=((i%n)+j*41+800),hong=(id*5+j)%6===0,b=hong?k:0,on=rand(id)<.3||hong;
      if(q<.08)continue;const cc=on?mix(Q.den,Q.hong,b):'#1c1974';if(hong&&k>0)glow(x,cy,70*q,Q.hong,.6*k);box(x-w/2,cy-h/2,w,h,cc,5);if(q>.3){const lc=on?'#8a4a5c':'#3d38b4';line(x,cy-h/2,x,cy+h/2,lc,4*q);line(x-w/2,cy-h*.1,x+w/2,cy-h*.1,lc,4*q);if(on&&h>40){dot(x+w*.02,cy+h*.12,h*.12,mix(cc,'#7a2a50',.7));path(`M${x-w*.2} ${cy+h/2}Q${x-w*.2} ${cy+h*.24} ${x} ${cy+h*.24}Q${x+w*.2} ${cy+h*.24} ${x+w*.2} ${cy+h/2}Z`,mix(cc,'#7a2a50',.7))}}}}
    dot(X+R*.5,Y+R*.35,R*1.02,'#0d0a4433')});
  ring(X,Y,R+4,'#a9b4ff',9,PI*1.02,PI*1.75);done();
  // sáu ô cửa đứng hàng, một ô đổi hồng
  const p=s.on('First',.6,.1);for(let i=0;i<6;i++){const q=outBack(clamp(p*2.2-i*.2)),x=110+(i%3)*190,y=250+floor(i/3)*235+10*sin(T*1.6+i),me=i===4;if(q<=0)continue;at(x+72,y+88,me?.04*sin(T*3)*k:0,q*(me?1.6+.2*k:1.55));cua(-45,-55,90,110,{on:1,kd:1,hong:me?k:0,rem:0,khung:'#6a60dc'});done()}
  if(k>0)tag(372,850,'1 in 6',{p:k,size:104,b:Q.hong})},

'toa-nha'(s){const a=s.at('Fifty people'),k=inOut((s.t-a+.3)/1.3),su=inOut((s.t-s.at('each one is sure')+.2)/2.6),cy=lerp(-420,560,inOut(s.t/(a+.2))*.86+.14*0),RW=470,RH=330;
  bg('#0f0d42','#251d7a','#4a339c');stars({n:60});camera(lerp(lerp(1010,980,s.t/a),1132,k),lerp(lerp(lerp(-130,470,smooth(s.t/(a+.1))),812,k),925,su),lerp(lerp(1.08,1.95,k),2.75,su));pho('d',1400,{c:'#1d1868',h:900,n:14,lit:.1,a:.8});
  const x0=20;box(x0-40,-1000,RW*4+80,2700,'#3a2b52',8);
  for(let j=-2;j<4;j++)for(let i=0;i<4;i++){const x=x0+i*RW+12,y=j*RH+12+160,w=RW-24,h=RH-24,m=(i*3+j*5+20)%8,kd=[3,12,15].includes((j+2)*4+i)?((j+2)*4+i===12?3:0):(i*2+j*3+12)%5;phong(x,y,w,h,m,kd,{});const B=y+h-24;
    const id=(j+2)*4+i;clip(()=>g.rect(x,y,w,h),()=>{
      if(id===13){}
      else if(id===3){glow(x+250,B-60,170,Q.hong,.55);namNgua(6,x+w*.43,B-94,.8,{shut:0})}
      else if(id===6){glow(x+300,B-60,180,Q.hong,.55);ngoiSan(3,x+300,B,.62,{look:[0,-.9],mood:.8,smile:-.2})}
      else if(id===9){ng(7,x+330,B,.6,{bong:0,pose:'sit',look:[-.6,.2]});box(x+290,B-68,110,16,'#5a2f5c',5)}
      else if(id===1){ng(5,x+250,B,.6,{bong:0,look:[-.5,.4],lh:[-86,-70],smile:.5})}
      else if(id===12){ng(4,x+330,B,.6,{bong:0,rh:[60,-96],look:[.4,.3]})}
      else if(id===4){ng(2,x+310,B,.6,{pose:'sit',bong:0,look:[-.3,.5]});box(x+275,B-70,104,18,'#5a2f5c',5)}
      else if(id===15){namNgua(5,x+w*.43,B-94,.8,{shut:1})}
      if(id===17||id===18){const L=id===17,cx=L?x+w-64:x+64;glow(cx,B-90,230,Q.hong,.35+.35*k);ngoiSan(L?0:2,cx,B,.78,{dir:L?-1:1,look:[.2,.7*(1-.3*k)],mood:.9,smile:-.3,lid:.3,hd:-.2*su,lean:-.1*su,lh:[8,-46],rh:[34,-50]});}
      if([2,5,8,14,20].includes(id)){save();fade(.62);box(x,y,w,h,'#17124f');done()}})}
  // hộ tường đôi mỏng giữa hai người
  done();const t=s.on('fifty',.5);if(t>0&&k<.2)tag(660,110,'50 / 300',{p:t*(1-k*5),size:70,b:Q.hong,align:'center'});vignette(.28)},

'nhung-o-cua'(s){const b=s.at('Some just'),c=s.at('Some have'),lop=()=>{
    bg('#ffe08a','#ffc24d');camera(960,540,lerp(1.02,1.14,clamp(s.t/b)));box(-100,120,2120,330,'#2f7d6e',10);box(-100,440,2120,20,'#a5583f');for(let i=0;i<4;i++)chuViet(180+i*420,210+60*(i%2),300,1,i+3,'#d6f5e4',8);poly([[1500,-60],[2000,-60],[1800,1200],[900,1200]],'#fff6cf66');box(-100,460,2120,700,'#ffb347');ng(5,960,560,.8,{bong:0,rh:[118,-190],look:[-.2,.3],open:talk()});
    for(let r=0;r<3;r++){const y=600+r*190,z=.86+r*.3;for(let i=0;i<9;i++){const x=960+(i-4)*(250+r*62)+(r%2?70:0);if(r===1&&i===4)continue;ng([0,1,3,4,6,7][(i*5+r*2+1)%6],x,y+150*z,z,{back:1,bong:0,chan:0,hd:.05*sin(T*1.3+i*2+r),lh:[-40,-10],rh:[40,-10]});box(x-120*z,y+96*z,240*z,20*z,'#c9634c',6)}if(r===1){const x=1030;glow(x,y-20,280,Q.hong,.75);ng(3,x,y+176,1.24,{bong:0,chan:0,look:[-.3,.4],mood:.9,smile:-.25,lid:.25,lh:[-40,-10],rh:[40,-10]});box(x-150,y+126,300,26,'#c9634c',6)}}done()},
   ga=()=>{bg('#0f5a66','#1b8a8c','#7fd6bf');const u=s.t-b;camera(lerp(900,980,clamp(u/3)),540,1.05);for(let i=0;i<7;i++){const X=i*380-260;box(X,-60,34,760,'#0c4650');curve(X+17,-60,X+200,160,X+397,-60,'#0c4650',26)}box(-200,640,2400,40,'#0a3d48');const tx=600+max(0,u)*max(0,u)*150;for(let q=0;q<3;q++){box(tx+q*820,250,790,400,'#ffe9c0',30);box(tx+q*820,520,790,60,Q.hong);for(let i=0;i<5;i++){box(tx+q*820+40+i*148,310,120,130,'#2b6f86',12);if((i+q)%3)dot(tx+q*820+100+i*148,410,28,'#123f52'),box(tx+q*820+66+i*148,428,68,14,'#123f52',6)}}
    box(-200,650,2400,30,'#ffd257');box(-200,680,2400,600,'#17707a');for(let i=0;i<14;i++)box(-200+i*180,690,90,14,'#0f5a66');
    box(150,130,420,120,'#0a3d48',14);for(let i=0;i<5;i++){at(210+i*74,190);const v=i;path(['M-18-24H18M0-24V24M-18 24L18 0','M-18 24V-24L18 24V-24','M-20 0Q0-34 20 0T-20 18','M-18-22L18 22M18-22L-10 0','M0-26L20 20H-20Z'][v],'#ffd257',7);done()}
    softShadow(620,985,330,34,.4);box(330,800,240,180,'#d99a5b',8);box(330,800,240,22,'#c07f45',6);box(430,800,40,180,'#f0c48c');box(360,650,190,150,'#e8b070',8);box(440,650,36,150,'#f7d6a4');at(455,640);box(-34,-14,68,24,'#c9634c',5);for(let i=0;i<5;i++){at(0,-10,-.8+i*.4+.03*sin(T+i));path('M0 0Q-18-48 0-98Q18-48 0 0',i%2?'#4bc49a':'#2f9a80');done()}done();
    glow(790,700,330,Q.hong,.5);ng(7,790,985,1.55,{back:1,bong:0,hd:.12*sin(T*.9),lh:[-96,-12]});box(610,860,120,130,'#4078cf',16);line(640,860,640,800,'#1f3f86',9);line(700,860,700,800,'#1f3f86',9);line(640,800,700,800,'#1f3f86',9);for(let i=0;i<6;i++){const X=frac(rand(i)-T*.03)*2300-200;box(X,1010+i*12,80,5,'#0f5a66',3)}done()},
   ban=()=>{const u=s.t-c;bg('#5a1f3f','#5a1f3f');camera(960,540,lerp(1.12,1.0,clamp(u/2.5)));for(let i=-2;i<14;i++)for(let j=-1;j<8;j++)if((i+j)%2===0)box(i*160,j*160,160,160,'#6b2849');softShadow(960,590,900,300,.45);box(160,300,1600,480,'#b0654a',40);box(160,300,1600,452,'#c97a58',40);box(560,300,800,452,'#fff2d8');for(let i=0;i<8;i++)box(560+i*104,300,40,452,'#ffd9e2');
    for(const [x,d] of[[330,1],[1590,-1]]){dot(x+6,536,104,'#00000022');dot(x,526,104,'#fffaf0');ring(x,526,78,'#e8cfae',6);dot(x,526,50,'#e8734a');for(let i=0;i<6;i++)dot(x+cos(i+1)*30,526+sin(i*2)*26,10,i%2?'#4bae6a':'#ffd257');box(x-14,388,8,70,'#d8cfe8',4);box(x-14,600,8,80,'#d8cfe8',4)}
    at(960,526);dot(0,0,60,'#22796f');for(let i=0;i<9;i++)dot(cos(i*.7)*34,sin(i*.7)*34,22,[Q.hong,'#ff9fb5','#ffd257'][i%3]);done();for(let i=0;i<2;i++){glow(760+i*400,526,190,Q.den,.5);dot(760+i*400,526,16,'#fff3c0')}
    glow(130,526,300,Q.hong,.55);glow(1790,526,300,Q.hong,.55);const n=.12*sin(T*1.1);ngdau(2,120,526,1.7,PI/2+n*.6,{hl:[-40,-96],hr:[46,-120+16*sin(T*2.4)]});ngdau(5,1800,526,1.7,-PI/2-n*.5,{hl:[-46,-118+14*sin(T*2.1+1)],hr:[40,-94]});done()};
  const sw=(t0)=>inOut((s.t-t0+.35)/.5),k1=sw(b),k2=sw(c),ve=(f,dx)=>{save();g.beginPath();g.rect(dx,0,W,H);g.clip();g.translate(dx,0);f();done()};
  if(k1<1)ve(lop,-W*k1);if(k1>0&&k2<1){save();ve(ga,k1<1?W*(1-k1):-W*k2);done()}if(k2>0)ve(ban,W*(1-k2))},

'giau-ngheo'(s){const c=s.at('And in the poorest'),t=s.at('twice'),k=inOut((s.t-c+.5)/1.5),e=s.on('twice',1,.3);bg('#241a6e','#5b3aa8','#ff7f8f','#ffc27a');stars({n:50,a:.5});camera(lerp(960,960,k),lerp(690,500,k),lerp(1.34,.98,k));trang(960,250,86,{c:'#fff0c8'});
  pho('g1',640,{c:'#7a4bb0',h:170,n:20,lit:.06,a:.45,seed:21});
  // bờ trái: nhà mái tôn san sát
  for(let r=0;r<4;r++)for(let i=0;i<7;i++){const x=-130+i*122+(r%2?48:0),y=500+r*62,hh=92+26*rand(i+r*9),cc=['#d9654f','#e89a4a','#2f9a94','#b5446f','#4a63c9'][(i*2+r)%5],id=i*3+r*5,ho=id%4===0;if(x>760)continue;box(x,y-hh,112,hh+190,dark(cc,.18+.05*r*0));poly([[x-10,y-hh+4],[x+16,y-hh-30],[x+122,y-hh-22],[x+122,y-hh+6]],cc);for(let q=0;q<5;q++)line(x+8+q*22,y-hh-24,x+2+q*24,y-hh+2,dark(cc,.2),3);const wx=x+34,wy=y-hh+24;if(ho&&e>0)glow(wx+22,wy+22,70,Q.hong,.8*e);box(wx,wy,44,44,ho?mix(Q.den,Q.hong,e):rand(id)<.55?Q.den:'#3a2458',4);line(wx+22,wy,wx+22,wy+44,dark(cc,.3),4);if(i%3===1)line(x+90,y-hh-20,x+90,y-hh-70,'#3a2458',4),line(x+76,y-hh-60,x+104,y-hh-60,'#3a2458',3)}
  // bờ phải: tháp kính
  for(let i=0;i<5;i++){const x=1150+i*172,hh=[380,520,440,600,410][i],y=690,cc=i%2?'#4a56c8':'#3f7fce';box(x,y-hh,146,hh+60,cc,8);box(x+100,y-hh,46,hh+60,dark(cc,.2),8);poly([[x+10,y],[x+60,y-hh],[x+84,y-hh],[x+34,y]],'#ffffff18');for(let r=0;r<floor(hh/56);r++)for(let q=0;q<3;q++){const id=i*7+r*3+q,ho=id%9===0;if(ho&&e>0)glow(x+30+q*44,y-hh+38+r*56,60,Q.hong,.8*e);box(x+14+q*44,y-hh+18+r*56,32,38,ho?mix(Q.den,Q.hong,e):rand(id+3)<.5?Q.den:alpha('#1a2470',.7),4)}}
  // sông và cầu
  bien(720,{c:['#a24f9e','#6d3796','#432a86','#2c2070'],amp:7,sang:'#ffc9a8'});for(let i=0;i<9;i++)vet(200+i*190,740,150,i%3?Q.den:Q.hong,.45,34);
  fish(1380,850-190*abs(sin(T*1.5)),.62,{c:'#ff9f6b'});box(-200,806,2400,34,'#3a2068');box(-200,838,2400,500,'#2a1854');for(let i=0;i<30;i++)box(-180+i*76,744,10,66,'#5a3590');box(-200,736,2400,15,'#7a4bb0',6);
  // lan can: bạn trẻ và cụ già ngồi hai ghế
  const vong=s.on('more often',1,.2);for(const [x,q] of[[790,1],[1150,.45]])for(let i=0;i<3;i++){const u=frac(T*.45+i/3);save();fade((1-u)*vong*(1-k*.6)*q);ring(x,850,60+u*260*q,Q.hong2,8);done()}
  box(690,900,210,16,'#c9634c',6);box(1050,900,210,16,'#c9634c',6);for(const x of[710,870,1070,1230])line(x,910,x,990,'#7a3550',12);ng(3,780,1000,.86,{pose:'sit',look:[-.2,.5],mood:.9,smile:-.2,lid:.2});ng(2,1140,1000,.86,{pose:'sit',look:[.6,.2],smile:.6,rh:[96,-70]});for(let i=0;i<4;i++)dot(1262+i*18+4*sin(T*3+i),905+8*sin(i),6,'#ffe08a');done();
  if(e>.02){tag(360,150,'24%',{p:e,size:110,b:Q.hong});tag(1560,110,'11%',{p:clamp(e*1.6-.6),size:72,b:'#3d4fc0'})}},

'cau-lac-bo'(s){const n=s.at('It never meets'),k=inOut(s.t/(s.d*.9));bg('#123b4f','#123b4f');const z1=inOut((s.t-n+.35)/.8),z3=inOut((s.t-n-2.9)/1.2);camera(960,lerp(540,915,z1*(1-z3)),lerp(lerp(1.5,1.05,smooth(s.t/n)),2.15,z1)*lerp(1,.43,z3),lerp(-.18,.04,k));box(-900,-900,3800,3000,'#1a2f63');for(let i=0;i<26;i++){box(-900+(i%7)*560,-700+floor(i/7)*640,380,420,i%2?'#23407c':'#1f3870',14);tree(-560+(i%7)*560,-220+floor(i/7)*640,.0001)}
  oval(960,540,1010,740,'#0d1d47');oval(960,540,960,696,'#2e2a86');for(let r=0;r<6;r++){g.beginPath();g.ellipse(960,540,930-r*66,668-r*56,0,0,TAU);pen(r%2?'#3a35a0':'#443eb4',50)}
  oval(960,540,540,340,'#2f9a68');for(let i=0;i<9;i++){save();g.beginPath();g.ellipse(960,540,540,340,0,0,TAU);g.clip();box(420+i*120,190,60,700,'#35a872');done()}g.beginPath();g.ellipse(960,540,500,302,0,0,TAU);pen('#d9ffe8',5);line(960,238,960,842,'#d9ffe8',5);ring(960,540,90,'#d9ffe8',5);
  glow(960,540,230,'#fff6cf',.75);oval(960,545,120,96,'#fff6cf66');at(960,540,0,1);softShadow(26,20,60,20,.4);dot(0,0,26,'#1b1548');dot(-4,-4,18,'#8f88ea');line(0,0,36,-34,'#1b1548',9);dot(40,-38,13,'#ff6d92');done();
  const mau=[Q.hong,Q.den,Q.ngoc,'#8a7bff','#ff9a5c','#fff2d8'];for(let r=0;r<6;r++){const n2=46-r*4;for(let i=0;i<n2;i++){const a=(i+.5*(r%2))/n2*TAU,x=960+cos(a)*(930-r*66),y=540+sin(a)*(668-r*56),id=r*57+i,c=mau[floor(rand(id)*6)],me=r===3&&i===11,nh=me?bump(s.t,n+.1,n+.4,n+1.2,n+1.5):0;glow(x,y,46,Q.den,.35);at(x,y,a+T*.05*(i%2?1:-1),1-.0*r);dot(4,6,30,'#0a0a3055');for(let q=0;q<8;q++){g.beginPath();g.moveTo(0,0);g.arc(0,0,30,q*PI/4,(q+1)*PI/4);g.closePath();fill(q%2?c:dark(c,.16))}dot(0,0,5,'#fff');done()}}
  // một hội viên hé ô nhìn quanh rồi rụt vào
  const hv=(x,y,z,k3,h,c)=>{at(x,y,0,z);glow(0,0,130,Q.den,.6);if(h>0)ngdau(k3,0,-58*h,.62,.3*sin(T*5),{tay:0});for(let q=0;q<8;q++){g.beginPath();g.moveTo(0,0);g.arc(0,0,62,q*PI/4,(q+1)*PI/4);g.closePath();fill(q%2?c:dark(c,.16))}dot(0,0,8,'#fff');done()};
  hv(960-190,540+392,1.15,3,bump(s.t,n+.35,n+.7,n+1.5,n+1.75),Q.hong);hv(960+190,540+392,1.15,7,bump(s.t,n+1.75,n+2.1,n+2.9,n+3.15),Q.ngoc);done();vignette(.35)},
});
KZ.enter({'mot-phan-sau':{type:'fade',len:.5,c:'#0a0831'},'toa-nha':{type:'zoom',x:1240,y:420,len:.6},'giau-ngheo':{type:'iris',x:960,y:526,len:.6},'cau-lac-bo':{type:'fade',len:.35,c:'#241a6e'}});

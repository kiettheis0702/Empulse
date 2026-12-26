// CẢNH 25–30: ánh sáng bị bẻ cong, rồi cuộc lục tìm hóa đơn thất lạc
KZ.enter({'be-cong':{type:'iris',x:1330,y:560,len:.6},'do-tat-den':{type:'fade',len:.3,c:'#0b1030'},'chop-sao':{type:'push',dir:'left',len:.5},'hoa-don-song-vo-tuyen':{type:'flash',c:'#ffffff',len:.35},'ba-phan-tu':{type:'fade',len:.3,c:'#4a2a6a'}});
// chum tia đi ngang, bị khối nặng ở (cx,cy) kéo cong về tiêu điểm phía phải
const tiaCong=(y0,x,cx,cy,m)=>{const b=y0-cy,k=smooth((x-cx+260)/520);return y0-m*k*(x-cx+90)*b/(abs(b)+60)*.52-(x>cx+260?0:0)};
KZ.film({
'be-cong'(s){const t=s.t,g1=s.at('weight bends')-.45,p=s.at('curved piece')-1.15,q=inOut((t-p)/1.0),same=s.at('same answer')-.3,di=clamp((t+.15)/1.5),m=.95*smooth((t-g1)/1);
  bg('#03081f','#0c1c55','#1d2f86');stars({n:240,seed:33});nebula(['#1c4fb8','#3a1a9a'],{seed:3,a:.35});
  if(q<1){g.save();fade(1-q*1.4);camera(lerp(960,900,q),540,lerp(1.05,1.9,q));const cx=900,cy=540;khoiToi(cx,cy,430,400,{t,a:.95,seed:6,n:5});for(let i=0;i<16;i++){const c=CUM[i],v=viTri(c,t*.4,1,330,270);thienHa(cx+v[0],cy+v[1],c.R*.5,{mau:'vang',kieu:c.k,seed:1+c.i%4,tilt:.5,rot:i,spin:t*.4,N:260})}
    // thiên hà xanh phía xa và các tia sáng
    thienHa(120,540,170,{mau:'lam',seed:3,tilt:.85,rot:-.3,spin:t*.3,hao:1});for(let i=-4;i<=4;i++){if(!i)continue;const y0=540+i*66,X=lerp(150,1720,di);Q(()=>{for(let x=150;x<=X;x+=14)g.lineTo(x,tiaCong(540+i*66*smooth((x-40)/520),x,cx,cy,m))});pen('#5fd8ff44',18);Q(()=>{for(let x=150;x<=X;x+=14)g.lineTo(x,tiaCong(540+i*66*smooth((x-40)/520),x,cx,cy,m))});pen('#a8f0ff',6);for(let j=0;j<4;j++){const x=lerp(150,1720,frac(t*.45+j/4+i*.07));if(x<X)dot(x,tiaCong(540+i*66*smooth((x-40)/520),x,cx,cy,m),9,'#ffffff')}}
    at(1760,540,PI);box(-20,-58,190,116,'#e9e4ff',16);box(-20,10,190,48,'#a9a2d6',[0,0,16,16]);box(-34,-70,40,140,D2,8);box(150,-36,60,72,'#7d74b8',8);done();oval(1740,540,14,54,'#0b1a4a');done();g.restore()}
  if(q>.35){const a=smooth((q-.35)/.5),e=smooth((t-same)/.6),z=lerp(1.35,1,outCubic((t-p-.4)/2));g.save();fade(a);bg('#03081f','#0c1c55','#1d2f86');stars({n:240,seed:35,t});camera(960,540,z);const cx=960,cy=540,R=330+10*sin(t*1.2);
    khoiToi(cx,cy,300,280,{t,a:.35+.5*e,seed:6});
    // kính cong: vành thủy tinh, sau đó ảnh thiên hà xanh kéo thành cung
    g.save();fade(.55*(1-e*.4));ring(cx,cy,470,'#bff4ff',10);ring(cx,cy,440,'#ffffff',4,PI*1.05,PI*1.42);dot(cx,cy,470,rgrad(cx,cy,280,470,'#8fe8ff00','#8fe8ff44'));g.restore();
    const mo=smooth((t-p-.5)/1.1);[[.2,1.15,1,0],[1.75,.75,1.16,1],[2.9,1.3,.95,2],[4.6,.95,1.1,3],[5.75,.5,1.22,4]].forEach(([b,L,k,i])=>{const l=L*mo,r=R*k,w=30+8*(i%3);for(const [c,ww,al] of[['#1f64d0',w*1.9,.45],['#39b6f2',w,1],['#d8f8ff',w*.32,1]]){g.save();fade(al);ring(cx,cy,r,c,ww,b-l/2+.05*sin(t*.5+i),b+l/2+.05*sin(t*.5+i));g.restore()}for(let j=0;j<3;j++){const f=b+(j-1)*l*.32;spark(cx+cos(f)*r,cy+sin(f)*r,16,'#ffffff')}});
    CUM.slice(0,30).forEach(c=>{const v=viTri(c,t*.3,1,400,300);thienHa(cx+v[0],cy+v[1],c.R*.62,{mau:c.i%4?'vang':'do_',kieu:c.k,seed:1+c.i%4,tilt:.6,rot:c.i,spin:t*.4,N:260})});
    // đáp số trùng nhau: ô trống khít khối tối
    if(e>0){const w=lerp(1500,720,outBack(e)),h=lerp(1200,650,outBack(e));g.save();fade(e);g.setLineDash([44,28]);g.lineDashOffset=-t*50;Q(()=>g.roundRect(cx-w/2,cy-h/2,w,h,30));pen(T0,26);Q(()=>g.roundRect(cx-w/2,cy-h/2,w,h,30));pen(T5,14);g.setLineDash([]);g.restore();shock(cx,cy,t-same-.35,{r:900,c:T5,w:22})}
    done();g.restore()}
  vignette(.35,'#02041a')},
'do-tat-den'(s){const t=s.t,a=s.at('dead stars'),b=s.at('lonely planets'),c=s.at('black holes'),V=[[620,520],[1900,470],[3120,560]],u=lerp(lerp(lerp(40,V[0][0]-450,inOut((t-a+1.5)/1.3)),V[1][0]-480,inOut((t-b+.65)/.8)),V[2][0]-600,inOut((t-c+.65)/.8)),dy=lerp(330,300,.5)+40*sin(t*1.7),cam=u+430;
  bg('#02040f','#060a22','#0b1030');stars({n:120,seed:41,dx:-cam*.12,a:.5});for(let i=0;i<5;i++)rock(i*760-cam*.35+400,150+(i%2)*760,90+30*(i%3),{c:'#10142e',seed:i+3,rot:t*.05+i});
  g.save();g.translate(960-cam,0);const L=[u+60,dy+90];glow(L[0]+140,L[1]+80,860,'#ffd75a',.42);
  const lo=(x,y)=>.10+.9*smooth(1.25-hypot(x-L[0]-140,y-L[1]-80)/760);
  // sao chết: cục than còn nứt đỏ
  {const [x,y]=V[0],k=lo(x,y);sphere(x,y,230,mix('#0a0c1c','#6a5566',k),{ang:-2.4,draw:R=>{for(let i=0;i<9;i++){const f=rand(i+2)*TAU,r=R*(.2+.6*rand(i*3));Q(()=>{g.moveTo(cos(f)*r,sin(f)*r);for(let j=1;j<5;j++)g.lineTo(cos(f+j*.16)*(r+(rand(i+j)-.5)*90),sin(f+j*.16)*(r+(rand(i*2+j)-.5)*90))});pen(alpha('#ff6a3a',.15+.75*k*(.6+.4*sin(t*3+i))),9)}}});g.save();fade(k);eyes(x+10,y-20,30,{gap:2.6,look:[.4,-.4],shut:.45+.5*(1-smooth((t-a+.2)/.4)),mood:.6,c:'#ffe9d0'});mouth(x+10,y+60,44,{smile:-.3});g.restore();for(let i=0;i<5;i++)dot(x-300+i*150,y+300-20*(i%2),16,mix('#0a0c1c','#54465a',lo(x-300+i*150,y+300)))}
  // hành tinh lạc: đóng băng, quàng chăn
  {const [x,y]=V[1],k=lo(x,y);sphere(x,y,250,mix('#080c1e','#4f86a8',k),{ang:-2.4,draw:R=>{for(let i=0;i<7;i++){poly([[-R+i*80,-R*.2+40*sin(i*2)],[-R+i*80+60,-R*.5+40*sin(i)],[-R+i*80+120,-R*.1]],mix('#0a1024','#a8dcec',k))}oval(0,R*.95,R*1.1,R*.42,mix('#0a1024','#e6f8ff',k))}});Q(()=>{g.moveTo(x-250,y+40);g.quadraticCurveTo(x,y+230,x+250,y+30);g.quadraticCurveTo(x+300,y+190,x+180,y+260);g.quadraticCurveTo(x,y+350,x-190,y+250);g.quadraticCurveTo(x-300,y+170,x-250,y+40)});fill(mix('#0c0a1c','#c9445a',k));for(let i=0;i<6;i++)line(x-200+i*80,y+110+30*sin(i*.6),x-190+i*76,y+260,mix('#0c0a1c','#ff8a7a',k),12);g.save();fade(k);eyes(x+3*sin(t*30),y-30,32,{gap:2.6,look:[-.4,-.4],mood:1});mouth(x+3*sin(t*30),y+36,40,{smile:-.4,open:.2});g.restore();for(let i=0;i<8;i++){const f=frac(t*.3+i/8);g.save();fade(k*sin(f*PI));spark(x-300+rand(i)*600,y-290+500*f,14,'#dff6ff',t+i);g.restore()}}
  // lỗ đen: đĩa mờ quanh hố, ánh đèn bị cong
  {const [x,y]=V[2],k=lo(x,y);glow(x,y,520,'#ff8a3a',.35*k);for(let i=0;i<9;i++){g.save();fade(.18+.7*k);Q(()=>g.ellipse(x,y,420-i*24,104-i*7,-.18,PI,TAU));pen(['#7a2a1a','#d9602a','#ffb04a','#fff0b0'][i>>1>3?3:i>>1],16);g.restore()}dot(x,y,190,'#000004');ring(x,y,198,alpha('#ffd9a0',.2+.8*k),12);for(let i=0;i<9;i++){g.save();fade(.18+.7*k);Q(()=>g.ellipse(x,y,420-i*24,104-i*7,-.18,0,PI));pen(['#7a2a1a','#d9602a','#ffb04a','#fff0b0'][i>>1>3?3:i>>1],16);g.restore()}for(let i=0;i<14;i++){const f=t*1.4+i*.45,r=1-frac(t*.25+i/14)*.55;spark(x+cos(f)*430*r,y+sin(f)*110*r-20*cos(f),13,'#ffe0a8')}}
  dom(u,dy,1.25,{look:[.8,.5],glow:1,smile:.5,mood:t>c?.9:.2,open:t>c-.1?.5:.15,lh:[-60,80],rh:[100,30]});g.restore();
  for(let i=0;i<3;i++)rock(i*1500-cam*1.5+1300,i%2?60:1040,170,{c:'#03050f',seed:i+20,rot:i});vignette(.45,'#01020a')},
'chop-sao'(s){const t=s.t,a=s.at('passes in front'),b=s.at('brighter'),u=lerp(-1,1,clamp((t-a+1.6)/(2*(b-a+1.6)))),mu=max(.035,hypot(u*1.25,.06)),A=(mu*mu+2)/(mu*sqrt(mu*mu+4)),sg=clamp((A-1)/7),sx=1060,sy=390;
  bg('#070a2c','#1b1e6a','#4a2f94',[1,'#c05a94']);stars({n:260,seed:51});nebula(['#2a4ab0','#8a3aa0'],{seed:8,a:.4});camera(960,540,lerp(1.0,1.12,smooth((t-1)/(b-1))*(1-smooth((t-b-.9)/1.2))));
  if(sg>.05)rays(sx,sy,{c:'#fff0b0',a:.3*sg,n:18,r:1700,sp:.02});glow(sx,sy,260+620*sg,'#ffe28a',.5+.5*sg);
  const r=120+26*sg,x=sx+u*1100,y=sy-u*120,ph=1-smooth((abs(u)-.22)/.15);
  // hai ảnh cong tách ra, khi thẳng hàng thì khép thành vòng
  if(ph<1){g.save();fade(1-ph);dot(sx,sy,r,rgrad(sx-20,sy-24,0,r,'#ffffff','#ffe58a','#ffb52e'));eyes(sx+8,sy-10,18,{gap:2.6,look:[clamp((x-sx)/500,-1,1),0]});mouth(sx+8,sy+28,30,{smile:.7,open:sg});g.restore()}
  if(ph>0){const L=PI*(.35+.65*smooth(1-abs(u)*4)),f0=atan2(y-sy,x-sx);g.save();fade(ph);for(const d of[0,PI])for(const [c,w] of[['#ffb52e',64],['#ffe58a',40],['#ffffff',16]])ring(sx,sy,226,c,w*(.7+.5*sg),f0+d-L,f0+d+L);g.restore()}
  // cục tối lướt ngang, có viền tím đứt
  softShadow(x,y,190,180,.35);sphere(x,y,128,'#1a1338',{draw:R=>{for(let i=0;i<8;i++)dot((rand(i)-.5)*R*1.5,(rand(i*3)-.5)*R*1.5,14+16*rand(i*5),'#120c2a')}});g.setLineDash([22,16]);g.lineDashOffset=-t*30;ring(x,y,136,T4,6);g.setLineDash([]);
  done();
  // người gác: máy ghi vẽ đường sáng dần, mỏm núi tiền cảnh
  Q(()=>{g.moveTo(-50,1200);g.lineTo(-50,860);g.quadraticCurveTo(300,780,620,850);g.quadraticCurveTo(1200,960,1970,820);g.lineTo(1970,1200)});fill('#140c36');Q(()=>{g.moveTo(-50,860);g.quadraticCurveTo(300,780,620,850);g.quadraticCurveTo(1200,960,1970,820)});pen('#7a5ac0',8);
  const n=clamp((t+.05)/(s.d-.5)),pt=k=>{const uu=lerp(-1,1,clamp((k*(s.d-.5)-a+1.6)/(2*(b-a+1.6)))),m=max(.035,hypot(uu*1.25,.13)),q=(m*m+2)/(m*sqrt(m*m+4));return[lerp(170,1750,k),1030-min(170,(q-1)*24)]};box(120,840,1680,220,'#0a0726ee',24);Q(()=>g.roundRect(120,840,1680,220,24));pen('#5a48b0',6);for(let i=1;i<14;i++)line(120+i*120,850,120+i*120,1050,'#2a2166',3);Q(()=>{for(let k=0;k<=n;k+=.006){const p=pt(k);g.lineTo(p[0],p[1])}});pen('#ffd75a66',22);Q(()=>{for(let k=0;k<=n;k+=.006){const p=pt(k);g.lineTo(p[0],p[1])}});pen('#ffe58a',9);const e=pt(n);glow(e[0],e[1],70,'#ffe58a',.9);dot(e[0],e[1],15,'#fff')},
'mot-lan-chop'(s){const t=s.t,q7=s.at('seven million'),y7=s.at('almost seven'),d=s.at('thirty-nine')-.6,o=s.at('one',2)-.12,nam=clamp((t-y7+.6)/(d-y7+.6))*7,mua=max(0,floor(nam))%4;
  // dải sao dày: đám mây Magellan
  bg('#050a30','#142470','#33318f');stamp('magellan',0,0,W,H,()=>{for(let i=0;i<14;i++)glow(500+rand(i)*1000,210+rand(i*3)*330,240+160*rand(i*5),['#5a6ad0','#a06ad0','#6fb0e0'][i%3],.35);for(let i=0;i<2600;i++){const a=rand(i)*TAU,r=pow(rand(i*1.7),.7);dot(1000+cos(a)*r*900+60*sin(i),370+sin(a)*r*330,.9+2.6*pow(rand(i*3),4),['#ffffff','#ffe9b8','#b9d8ff','#ffc9d9'][i%4])}});stars({n:70,seed:3});
  const zx=outCubic((t+.2)/2.2);camera(lerp(1080,960,zx),lerp(420,540,zx),lerp(1.6,1,zx));
  // đồi đổi mùa
  const cs=[['#2f8f6a','#1f6a58'],['#6a9a3a','#3f6f3a'],['#c0703a','#8a4030'],['#dfe9ff','#9fb0e0']][mua];hills(900,cs[1],{seed:5,amp:36});hills(980,cs[0],{seed:8,amp:22});for(let i=0;i<22;i++){const k=frac(rand(i)+t*(.35+.2*rand(i*3)));if(nam>0&&nam<7){const c=['#ffb3d0','#8fe08a','#ff9a4a','#ffffff'][mua];dot(frac(rand(i*7)-t*.1)*W,k*H,mua===3?6:9,c)}}
  // đài nhỏ và người gác ngủ gật, râu dài dần
  at(1560,900,0,1.05);box(-150,-90,300,110,'#c9c4ea');box(50,-90,100,110,'#9a92cc');Q(()=>g.arc(0,-90,160,PI,TAU));fill('#f3f0ff');Q(()=>{g.arc(0,-90,160,-PI*.4,0);g.lineTo(60,-90)});fill('#c0badf');at(-10,-120,-.6);box(-34,-190,68,200,'#ff7a5a',10);box(-42,-200,84,24,D2,6);done();box(-60,-40,44,60,'#4a4480',[22,22,0,0]);done();
  const zz=clamp(nam/1.2)*(1-smooth((t-o)/.15)),nx=560,ny=930;line(nx-150,ny+60,nx+30,ny-90,'#8a4430',18);line(nx+90,ny+60,nx-90,ny-60,'#8a4430',18);Q(()=>{g.moveTo(nx-190,ny-190);g.quadraticCurveTo(nx-60,ny+30,nx+140,ny-40)});pen('#e8c070',26);
  const nay=t>o?-60*abs(sin(clamp((t-o)/.6)*PI)):0;at(nx-90,ny-150+nay,-.35*zz);const F=FOLK[1];path('M-40 40C-50 100 60 150 150 120L160 80C80 80 60 60 50 20Z','#3f6fd0');limb(130,100,270,130,60,90,1,'#25306a',36);dot(0,0,64,F.hair);dot(6,8,56,F.skin);eyes(12,-2,11,{gap:3.2,look:[.4,-.8],shut:zz>.5?1:0});const rau=20+26*nam;path(`M-34 24Q8 40 46 24Q${50} ${40+rau*.6} ${10} ${50+rau}Q${-34} ${40+rau*.6} -34 24Z`,'#e6e2f4');if(t>o)mouth(8,30,30,{open:.8,c:'#5a1f2a'});box(-60,-64,120,26,'#c9334f',12);dot(0,-74,18,'#ffd667');limb(-20,50,t>o?60:90,t>o?-110:70,60,70,-1,'#3f6fd0',28);done();
  if(zz>.5)for(let i=0;i<3;i++){const k=frac(t*.45+i/3);at(nx-30+90*k,ny-240-170*k,.2*sin(t*2+i),.6+.8*k);g.save();fade(sin(k*PI));duong([[-16,-16],[16,-16],[-16,16],[16,16]],'#ffffff',9);g.restore();done()}
  // 39 vòng chờ chớp treo trên trời
  for(let i=0;i<39;i++){const e=outBack((t-d-i*.022)/.35);if(e<=0)continue;const x=250+(i%13)*120+(floor(i/13)%2)*50,y=130+floor(i/13)*140+18*sin(i*1.7),me=i===21,k=me?smooth((t-o)/.12)*(1-.35*smooth((t-o-.3)/.8)):0;at(x,y,0,e);if(me&&t>o-.02){glow(0,0,260*k,'#ffe58a',.9);spark(0,0,110*k,'#ffffff',t);dot(0,0,34*k,'#fff6cf')}g.setLineDash([12,9]);g.lineDashOffset=-t*20;ring(0,0,40,me&&k>0?'#ffffff':'#ffe58a',me&&k>0?8:5);g.setLineDash([]);done();if(me)shock(x,y,t-o,{r:620,c:'#fff0b0',w:26})}
  done();const e1=s.on('thirty-nine',.45,.1,x=>x),e2=clamp((t-o)/.4);if(e1>0&&e2<=0)tag(960,610,'39',{p:e1,size:130,b:'#1b1450',c:D3,pad:44});if(e2>0)tag(1000,660,'1',{p:e2,size:150,b:SH2,c:'#fff',pad:52,r:.04});vignette(.25,'#04061f')},
'hoa-don-song-vo-tuyen'(s){const t=s.t,h=s.at('half'),f=s.at('radio flashes')-.25,w=s.at('weighed')-.15,mo=clamp((t-f)/(w-f+.2)),L=lerp(180,1500,mo);
  bg('#070620','#150f45','#241a62');stars({n:170,seed:61});const FX=[430,640,860,1060,1260];
  const z0=smooth((t-h+.7)/1.1);camera(lerp(1330,960,z0),lerp(640,540,z0),lerp(1.6,1,z0));
  // mạng khí loãng: gần như vô hình, sáng lên khi chớp đi qua
  FX.forEach((x,i)=>{const sg=smooth((L-x)/120)*(t>f?1:0),a0=.09+.05*sin(t*2+i);for(let j=0;j<4;j++){const X=y=>x+70*sin(y*.004+i*1.7+j*.5+t*.15)+j*24-36;g.save();fade(a0+.62*sg*(1-j*.13));Q(()=>{for(let y=-60;y<=1140;y+=40)g.lineTo(X(y),y)});pen(['#ff9a3a','#ffc84a','#ffe9a0','#ff7a5a'][j],[70,40,14,26][j]);g.restore()}for(let k=0;k<9;k++){const y=frac(rand(i*9+k)+t*.02)*1160-40;g.save();fade(.15+.85*sg);hatVang(x+70*sin(y*.004+i*1.7+t*.15)+(rand(k+i)-.5)*70,y,12+7*rand(k),{mat:0});g.restore()}});
  // thiên hà nguồn và chớp trải thành bảy sắc
  thienHa(130,540,230,{mau:'ngoc',seed:4,tilt:.6,rot:.4,spin:t*.3,hao:.9});if(t>f-.1){const k=exp(-max(0,t-f)*3);glow(160,540,520*k+60,'#ffffff',.9*k+.3);shock(160,540,t-f,{r:700,c:'#d9ffff',w:30})}
  if(mo>0){const cs=['#7a5cff','#3f9bff','#38e0c0','#9cf05a','#ffe04a','#ff9a3a','#ff5d6a'];cs.forEach((c,i)=>{const tre=(i)*.016*(.4+1.6*mo)*1100*mo,X=min(1900,(mo<1?L:1500+(t-w)*900)-tre*1.6);if(X<180||X>1580)return;for(const [ww,al,cc] of[[58,.25,c],[26,.95,c],[8,1,'#ffffff']]){g.save();fade(al);Q(()=>{g.moveTo(X-20,540-230);g.quadraticCurveTo(X+40,540,X-20,540+230)});pen(cc,ww);g.restore()}});g.save();fade(.5);line(190,540,min(L,1500),540,'#ffffff',5);g.restore()}
  // mười phần vật chất thường: một nửa cứ như bốc hơi
  for(let i=0;i<10;i++){const e=outBack((t-h+.75-i*.07)/.4),x=360+(i%5)*190,y=390+floor(i/5)*250+14*sin(t*1.6+i),mat=i%2?smooth((t-h-.35-i*.09)/.4):0,di=smooth((t-f-.0)/.5),tr=smooth((t-w+.1)/.4);if(e<=0||di>=1)continue;at(x+di*(i%2?0:0),y-di*60,0,e*(1-di));if(mat<1){g.save();fade(1-mat);hatVang(0,0,72,{look:[.4*sin(t+i),0],mood:t>h?.7:0,smile:t>h+.4?-.2:.7});g.restore()}if(mat>0){g.save();fade(mat);g.setLineDash([18,13]);g.lineDashOffset=-t*26;ring(0,0,72,D3,7);g.setLineDash([]);g.restore();puff(0,0,t-h-.35-i*.09,{r:110,c:'#ffc84a99',n:7,dur:.8})}done()}
  // chảo hứng: bà kiểm toán và hóa đơn in ra
  const bx=1690,by=900;Q(()=>{g.moveTo(-100,1200);g.lineTo(1330,1060);g.quadraticCurveTo(1650,960,2060,1010);g.lineTo(2060,1200)});fill('#120c36');line(1500,1010,1545,780,'#8f98c4',26);at(1545,740,-.25);path('M-40-190Q90 0-40 190Q-120 0-40-190Z','#e9e4ff');path('M-40-190Q90 0-40 190Q30 0-40-190Z','#a9a2d6');line(-60,0,-170,0,'#c9d2ea',12);dot(-175,0,20,SH);done();
  ba(bx+60,by,1.02,{dir:-1,chan:0,look:[.7,-.2],smile:t>w?1:.3,open:t>w?.6:.1,mood:t>w?.7:t>h?.5:0,lh:t>w?[-90,-300]:t<h-.6?[-150,-250]:[-90,-20],rh:rieng2(bx+60,by,1.02,1575,860,-1)});
  if(t>w)FX.forEach((x,i)=>{const e=clamp((t-w-i*.13)/.75);if(e<=0)return;const k=outCubic(e);at(lerp(x,lerp(600,1240,i/4),k),lerp(540,190+60*(i%2),k),.15*sin(t*2+i)+(1-k)*4,.4+.95*k);hoaDon(0,-110,1,{dai:230,cuon:14*sin(t*2+i)});done()});done();vignette(.3,'#050418')},
'ba-phan-tu'(s){const t=s.t,F=[s.at('Found'),s.at('Counted'),s.at('Filed')],bo=s.at('big box')-.55,z=inOut((t-bo)/1),q=smooth((t-s.at('three quarters')+.5)/2.6);
  const k=lerp(lerp(1.0,1.22,smooth(t/(bo-.2))),.40,z);bg('#0a0830','#2a1a6a','#7a3a7a');stars({n:170,seed:71});
  // ô trống khổng lồ nằm phía sau mọi thứ
  camera(lerp(960,-140,z),lerp(540,470,z),k);if(z>0){g.save();fade(smooth(z*2));const w=3900,h=2060,rg=t>s.at('did not')-.1?5*sin(t*40)*exp(-(t-s.at('did not')+.1)*3):0;oTrong(960-w/2+rg,430-h/2,w,h,{t,lw:44});g.restore()}
  // sương vàng giữa các thiên hà
  for(let i=0;i<26;i++){const a=rand(i)*TAU,r=300+560*rand(i*3);g.save();fade(.2+.16*q);blob(960+cos(a)*r*1.1+20*sin(t+i),480+sin(a)*r*.55,150+90*rand(i*7),['#ff9a3a','#ffc84a','#ff7a5a'][i%3],{seed:i,t,amp:.14});g.restore()}for(let i=0;i<90;i++){const x=frac(rand(i)+t*.006)*1900,y=60+rand(i*3)*860;hatVang(x+8*sin(t+i),y,7+9*rand(i*5),{mat:0})}
  [[330,250,130,'lam'],[1570,300,150,'do_'],[1240,760,110,'tim'],[520,760,120,'ngoc'],[960,180,90,'vang']].forEach(([x,y,r,m],i)=>thienHa(x,y,r,{mau:m,seed:1+i%4,tilt:.5,rot:i,spin:t*.3+i}));
  // vòng ba phần tư khép lại rồi ba dấu tích đập xuống
  if(q>0){const R=250;g.save();fade(1-z);ring(960,500,R,'#1b0b3a99',70);ring(960,500,R,D3,46,-PI/2,-PI/2+TAU*.76*q);ring(960,500,R,'#fff6cf',12,-PI/2,-PI/2+TAU*.76*q);g.restore()}
  if(q>0&&z<1)for(let i=0;i<24;i++){const f=-PI/2+TAU*.76*q*i/24+.0;g.save();fade(1-z);if(q*24>i)hatVang(960+cos(f)*(250+70*sin(t*2+i*2)*.4),500+sin(f)*(250+28*sin(t*2+i*2)),15+5*sin(i),{mat:0});g.restore()}
  F.forEach((f,i)=>{const e=clamp((t-f+.1)/.22);if(e<=0)return;const x=600+i*360,y=500;at(x,y,-.08+.06*i,lerp(2.6,1,outCubic(e))*1.1);fade(e*2);dot(8,12,118,'#0b032266');dot(0,0,118,'#1a9d6c');ring(0,0,98,'#8fe5c0',8);duong([[-50,4],[-12,44],[56,-40]],'#ffffff',26);done();shock(x,y,t-f,{r:320,c:D4,w:20,dur:.5})});
  done();
  // bà đẩy cái ô, nó không nhích
  if(z>.45){const e=outCubic((z-.45)*1.82),g0=t>s.at('did not')-.2,bx=lerp(-200,392,e),by=905,d=8*sin(t*19)*(g0?1:.3);at(0,0);Q(()=>{g.moveTo(-100,1200);g.lineTo(-100,1030);g.quadraticCurveTo(900,1050,2100,1000);g.lineTo(2100,1200)});fill('#1a0f3c');done();ba(bx,by-30,.86,{nghieng:.3,look:[.9,-.1],smile:-.6,mood:.9,open:.3,lh:rieng2(bx,by-30,.86,598+d*.4,650),rh:rieng2(bx,by-30,.86,598+d*.4,775)});for(let i=0;i<4;i++){const k=frac(t*1.2+i/4);dot(bx+40+(i-1.5)*50*k,by-360-70*k+90*k*k,7*(1-k)+2,'#8fe0ff')}}vignette(.3,'#0a0420')}
});

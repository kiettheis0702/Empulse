KZ.film({
'ba-buong'(s){const a=s.hit('One lets go'),b=s.hit('One grabs'),c=s.hit('One squeezes'),za=s.on('One lets go',.5,.25,inOut),zb=s.on('One grabs',.5,.25,inOut),zc=s.on('One squeezes',.5,.25,inOut);
  const q0=max(0,s.t)*.95,kk=a>-.4?floor(max(0,s.at('One lets go')-.4)*.95):0,q=a>-.4?kk+outBack(clamp((a+.4)/.4)):floor(q0)+inOut(clamp(frac(q0)/.45)),A=i=>-PI/2+i*TAU/3,rot=A(0)+q*TAU/3,mo0=kk+1;
  // khoang nào đang mở, chộp, ép ở thời điểm dừng
  const vt=i=>[960+cos(A(i))*300,560+sin(A(i))*300],[O,G,E]=[mo0%3,(mo0+2)%3,(mo0+1)%3],P1=vt(O),P2=vt(G),P3=vt(E);let cx=960,cy=560,k=.98;for(const[z,p]of[[za,P1],[zb,P2],[zc,P3]]){cx=lerp(cx,lerp(960,p[0],.62),z);cy=lerp(cy,lerp(560,p[1],.62),z);k=lerp(k,1.3,z)}
  camera(cx,cy,k,.04*sin(s.t*.8));bg('#3a0f38','#7a1f4a','#b8434a');for(let r=0;r<7;r++)ring(960,560,560+r*120,r%2?'#5e1840':'#8c2a4c',60);for(let i=0;i<24;i++){const t=i/24*TAU+.05*s.t;dot(960+cos(t)*740,560+sin(t)*740,26,SAN4+'55')}glow(960,560,560,'#ffb45e',.5);
  for(let i=0;i<3;i++){const d=((q-i)%3+3)%3,dd=min(d,3-d),mo=clamp(1-dd*1.05),ep=clamp(1-abs(d-2)*1.05),a0=A(i),lac=ep*4*sin(s.t*36),cc=lay(['#22c1a4','#ff7fa8','#7a6cf0'],i);at(960+cos(a0)*(330+18*mo)+lac,560+sin(a0)*(330+18*mo),a0+PI);
    // khoang tròn hai nửa, khe hướng vào trục: há khi nhả, khép khi ép
    const R=232,g0=.10+.62*mo+.22*(1-ep)*(1-mo);dot(8,14,R+12,dark(cc,.55));for(const j of[1,-1]){g.beginPath();g.moveTo(-10,0);g.arc(-10,0,R,j*g0,j*(PI+.02),j<0);g.closePath();fill(j>0?dark(cc,.22):cc);g.save();g.clip();g.beginPath();g.moveTo(-10,0);g.lineTo(-10+cos(j*g0)*R*1.1,sin(j*g0)*R*1.1);pen(dark(cc,.5),44);for(let n=0;n<7;n++)dot(-150+n*48,j*(70+66*(n%2)),19,alpha(lite(cc,.4),.45));g.restore()}
    done();
    // xu trong khoang
    const px=960+cos(a0)*236,py=560+sin(a0)*236;const nh=mo>.6&&d<.9?clamp((a+.05)/.9):0;
    if(ep>.5){xn(px+lac,py+16,62*(1-.12*ep),3,1,.1*sin(s.t*30)*ep,1,1);glow(px,py,150,VANG,.35*ep)}else if(mo>.5){const u=a>-.1?outCubic((a+.1)/1.2):0;xn(px+cos(a0+1.25)*u*380,py+16+sin(a0+1.25)*u*380,64,3,1,u*5,1,1)}else{const u=b>-.2?outBack(clamp((b+.2)/.5)):.0,w=1-u;xn(px+cos(a0+1.2)*w*330,py+16+sin(a0+1.2)*w*330,60,2,0,w*3,1,1);const bx=px+cos(a0-.9)*(70+w*240),by=py+sin(a0-.9)*(70+w*240);dot(bx+3,by+4,21,dark(SAN,.4));dot(bx,by,20,SAN);dot(bx-5,by-6,8,'#ffd0c4')}
    // mặt của từng khoang
    const fx=960+cos(a0)*440,fy=560+sin(a0)*400-14;eyes(fx,fy,30,{gap:2.6,look:[-cos(a0)*.9,-sin(a0)*.9],mood:ep>.5?-1:mo>.5?.3:-.2,shut:ep>.6&&c>0?.9:undefined,seed:i});mouth(fx,fy+56,54,{smile:ep>.5?-.6:.8,open:mo>.5?.7:ep>.5?0:.4})}
  // trục cong lệch tâm
  at(960,560,rot);dot(70,12,104,dark(DONG2,.4));dot(0,10,140,dark(DONG2,.4));path('M-128-60C-60-150 60-150 130-86C196-40 196 40 130 86C60 150-60 150-128 60C-156 20-156-20-128-60Z',DONG2);path('M-112-56C-50-132 56-132 120-76C176-36 176 32 116 68C54 124-54 128-114 52C-138 18-138-20-112-56Z','#ffd07a');path('M-60-40C-20-84 40-84 84-46C116-20 112 10 70 26C20 50-40 40-60 14Z','#fff0c4');dot(0,0,34,'#c98a3a');dot(0,0,18,DONG2);done();
  done();vignette(.42,'#17041f')},
'duc-lai'(s){const w=s.hit('The walls close'),x=s.hit('The axle comes'),v=s.hit('And'),dg=clamp((w+.15)/1.1),tr=clamp((x+.3)/1.5),tt=v>0?clamp(v/.7):0;const rg=x>0?8:w>0?4:0,sh=shake(rg);
  // nhìn từ mắt đồng xu: tay mình ở dưới, hai hạt xỉn của mình lủng lẳng phía trên
  camera(960+sh[0]+18*sin(s.t*2.1)*(1-dg),540+sh[1]+14*abs(sin(s.t*4.2))*(1-dg),lerp(1.24,1.0,clamp(s.t/1.6)),.03*sin(s.t*1.6));
  bg('#2a0a30');glow(960,520,900,'#ff9a5a',.95*(1-.55*dg));
  // lòng khoang: các vòm lùi sâu
  for(let i=0;i<7;i++){const k=1-i*.125,c=mix('#a62c55','#ffb27a',i/7);g.beginPath();g.ellipse(960,540-i*8,1180*k,760*k,0,0,TAU);fill(mix(dark(c,.3),'#2a0a30',dg*.55));g.beginPath();g.ellipse(960,540-i*8,1130*k,716*k,0,0,TAU);fill(mix(c,'#3a0f38',dg*.6));for(let j=0;j<16;j++){const a=j/16*TAU+i*.2;dot(960+cos(a)*1090*k,540-i*8+sin(a)*690*k,24*k,alpha(lite(c,.35),.6*(1-dg*.7)))}}
  // bên kia khe là ánh sáng xưởng; trục vàng quét ngang
  const gap=lerp(620,118,inOut(dg));g.save();g.beginPath();g.rect(960-gap-60,-300,gap*2+120,1700);g.clip();
  {const X=lerp(2300,1010,inOut(tr)),r=s.t*2.4;glow(X-160,520,760,'#ffd98f',.75*tr);g.beginPath();for(let i=0;i<=26;i++){const y=-300+i*66,xx=X+120*sin(y*.0052+r)+30*sin(y*.013-r);i?g.lineTo(xx,y):g.moveTo(xx,y)}g.lineTo(3000,1500);g.lineTo(3000,-300);g.closePath();fill(DONG2);g.beginPath();for(let i=0;i<=26;i++){const y=-300+i*66,xx=X+34+120*sin(y*.0052+r)+30*sin(y*.013-r);i?g.lineTo(xx,y):g.moveTo(xx,y)}g.lineTo(3000,1500);g.lineTo(3000,-300);g.closePath();fill('#ffd07a');for(let j=0;j<9;j++){const y=((j*200+s.t*330)%1800)-300,xx=X+70+120*sin(y*.0052+r);curve(xx,y,xx+260,y+60,xx+900,y-40,'#fff0c4',26)}}g.restore();
  // hai vách ép vào
  for(const d of[-1,1]){const E=y=>960+d*(gap+46*sin(y*.006+d+s.t*.8)+18*sin(y*.017+d*2)),ve=(o,c)=>{g.beginPath();g.moveTo(960+d*2200,-400);for(let i=0;i<=24;i++){const y=-400+i*80;g.lineTo(E(y)+d*o,y)}g.lineTo(960+d*2200,1520);g.closePath();fill(c)};const c=d<0?'#17907f':'#c4456f';ve(-26,mix(dark(c,.55),'#ffd98f',.35*tr));ve(0,mix(dark(c,.2),'#170726',.55*dg));ve(90,mix(c,'#2a0a30',.5*dg));for(let i=0;i<15;i++){const y=-60+i*86;dot(E(y)+d*(170+90*(i%3)),y,40+18*rand(i),alpha(mix(lite(c,.25),'#2a0a30',.55*dg),.7))}}
  // hạt thứ ba lăn tới chỗ của nó
  const bx=lerp(lerp(1500,1010,clamp(s.t/Math.max(1,s.at('The axle comes')))),968,tt),by=lerp(lerp(860,420,smooth(clamp(s.t/Math.max(1,s.at('The axle comes'))))),252,smooth(clamp(tr*.7+tt*.3)));glow(bx,by,230+50*sin(s.t*9),'#ff8a5c',.7);dot(bx+5,by+7,62,dark(SAN,.4));dot(bx,by,60,SAN);dot(bx-8,by-10,44,lite(SAN,.18));shine(bx,by,60,.8);
  if(tt>0)for(let i=0;i<5;i++){const a=rand(floor(s.t*16)+i)*50-25;g.beginPath();g.moveTo(bx,by-60);for(let j=1;j<5;j++)g.lineTo(bx+a*.5+(rand(j+i+floor(s.t*16))-.5)*56,by-60-j*13);pen('#fff6c0',7)}
  // tay mình
  const day_=w>0?1:0;for(const d of[-1,1]){const cl=max(0,sin(s.t*5+(d>0?PI:0)))*(1-day_),X=lerp(960+d*(330-70*cl),960+d*(gap-6),clamp((w+.1)/.4)),Y=lerp(900-90*cl,700+10*sin(s.t*21+d),clamp((w+.1)/.4));limb(960+d*250,1360,X,Y,330,340,-d,'#3a1230',84);limb(960+d*250-6,1350,X-5,Y-6,330,340,-d,'#5b2147',62);dot(X+4,Y+6,72,'#c9b38a');dot(X,Y,68,KEM);for(let i=0;i<3;i++)oval(X+(i-1)*34+d*8,Y-52,19,34,KEM,(i-1)*.25);oval(X-d*52,Y-6,18,32,KEM,d*.9);dot(X-14,Y-18,24,'#fffaf0')}
  // hai hạt xỉn của mình
  const sw=16*sin(s.t*2.6);curve(960,-120,960+sw,-30,970+sw,60,'#4f524c',34);for(const[y,r]of[[-40,92],[108,84]]){dot(972+sw+5,y+8,r,'#4a2f34');dot(972+sw,y,r,'#9a7276');dot(964+sw,y-10,r*.74,'#b08a8c');shine(972+sw,y,r,.5)}
  done();
  // mí mắt của chính mình: chớp lúc đầu, nheo lại khi vách ép
  const ch=max(blink(s.t,1.9),.14+.12*dg+.2*tt+.40*clamp((v-.75)/.3)),k=lerp(0,540,ch);for(const d of[-1,1]){g.beginPath();g.moveTo(-60,540+d*700);g.lineTo(-60,540+d*(430-k*.8));g.quadraticCurveTo(960,540+d*(1010-k*1.84),1980,540+d*(430-k*.8));g.lineTo(1980,540+d*700);g.closePath();fill('#1a0726')}vignette(.5+.3*dg,'#12031c')},
'moi-tinh'(s){const c=s.hit('Click'),b=s.on('Brand new',.45,.5,inOut),l=s.hit('It took'),dap=l>0?outBack(clamp(l/.35)):0;
  if(b<1){const sh=shake(c>=0&&c<.5?22*(1-c*2):0);camera(960+sh[0],520+sh[1],lerp(1.25,1.0,outCubic(clamp(s.t/.6))),-.05);bg('#ff7a4a','#ffb45e','#ffe39a');rays(960,520,{a:.35,c:'#fff6d0',n:22,sp:.06});for(const d of[-1,1])for(let i=0;i<3;i++){const X=960+d*(620+i*170+260*clamp(s.t*2));path(`M${X-120*d} -200C${X-40*d} 200 ${X-170*d} 700 ${X-60*d} 1400H${X+900*d}V-200Z`,lay(d<0?['#17907f','#0f7a72','#0a5a5e']:['#c4456f','#a8325c','#8c2450'],i))}
    burst(960,240,s.t,{n:44,r:900,size:30,dur:1.1});shock(960,240,s.t,{r:900,c:KEM});xu(960,770,3.0,{b:3,sh:1,look:[.1,-.8+.8*clamp(s.t-.5)],smile:1,open:.8,mood:-.2,khoe:3*clamp(s.t*2.4),lh:[-150,-50],rh:[150,-60+20*sin(s.t*9)],rot:.05*sin(s.t*9),seed:2});done()}
  if(b>0){g.save();g.beginPath();g.arc(960,540,1250*b,0,TAU);g.clip();const f=max(0,s.t-s.at('Brand new')),y0=f*900;
    camera(960,lerp(540,600,dap),lerp(1,1.12,dap),.05*(1-dap));bg('#5a1240','#c43a56','#ff9a5c');for(let l_=0;l_<3;l_++)for(let i=0;i<5;i++)for(const d of[-1,1]){const X=960+d*(560+l_*180),Y=((i*420-y0*(.5+l_*.35)*(1-dap))%2100+2100)%2100-420;path(`M${X-70} ${Y}C${X-110} ${Y+140} ${X-30} ${Y+280} ${X-70} ${Y+424}H${X+70}C${X+110} ${Y+280} ${X+30} ${Y+140} ${X+70} ${Y}Z`,lay(['#a62c55','#8c1f4c','#6d1642'],l_))}
    if(dap<1){g.save();fade(1-dap);speedLines({n:26,ang:PI/2,a:.4,sp:-3.4,c:'#fff0c4'});g.restore()}tuaNho(960,-120-f*160,1.1,s.t*6);
    for(let i=0;i<34;i++){const u=frac(rand(i)+s.t*(.5+.3*rand(i+3)));xn(160+rand(i*3)*1600,-120+u*1300,30+24*rand(i+5),3,1,s.t*(3+3*rand(i))*(i%2?1:-1),cos(s.t*5+i),1)}
    // đống xu mới ở cuối chỗ rơi
    const ny=lerp(1500,940,outCubic(clamp((l+.35)/.5)));for(let r=0;r<4;r++)for(let i=0;i<21;i++)xn(-20+i*98+(r%2)*49,ny+r*56+22*sin(i*.7),50,3,1,(rand(i+r*9)-.5)*1.4,1,1);
    const Y=l>0?ny-90-40*abs(sin(min(PI*2,l*7)))*exp(-l*2.4):lerp(380,600,clamp(f/1.2)),nga=l>0?0:.5*sin(s.t*5);xu(960,Y,1.35,{b:3,sh:1,pose:l>0?'sit':'fall',smile:1,open:l>0?.4:.95,mood:-.2,look:l>0?[.4,-.4]:[0,.8],rot:nga,seed:2});
    if(l>0){burst(960,ny-20,l,{n:26,r:460,size:22,grav:240,c:[VANG,DONG,KEM]});if(l>.25)tag(1440,330,'1/100 s',{size:110,p:clamp((l-.25)*3),b:MAN,c:VANG})}
    done();g.restore()}vignette(.3,'#2a0620')},
'que-sang'(s){const j=s.hit('In Japan'),k=s.on('glued a tiny',.7,.3,inOut),an=s.hit('fed it coins'),gn=s.hit('to this axle'),sp=s.hit('watched it spin'),z=s.on('watched it spin',.8,.3,inOut);
  const lab=()=>{camera(lerp(900,1120,s.p*1.6),lerp(560,520,s.p),lerp(1.05,1.3,clamp(s.p*2)));bg('#0b1838','#122a4e','#0d3a52');box(180,60,980,560,'#0a1230',18);clip(()=>g.roundRect(196,76,948,528,12),()=>{g.fillStyle=vgrad(76,604,'#1a1450','#5a2a7a','#e0705a');g.fillRect(196,76,948,528);stars({n:40,a:.7});city(604,{c:'#231a52',n:14,h:300,seed:5,lit:.45})});for(const X of[510,830])box(X,60,16,560,'#1a2f58');box(180,330,980,14,'#1a2f58');
    for(let r=0;r<2;r++){box(1260,150+r*210,700,18,'#1f4468');for(let i=0;i<9;i++){const h=60+50*rand(i+r*9);box(1280+i*72,150+r*210-h,48,h,lay(['#2a7a86','#6b4a9c','#3a5a9c','#a8506a'],i+r),10);box(1290+i*72,150+r*210-h-14,28,16,'#123050',4)}}
    box(-200,830,2400,500,'#0a2038');box(-200,822,2400,26,'#2a5a7a');glow(1130,560,420,'#57ffb0',.35);
    // kính hiển vi
    path('M940 830C940 780 1000 760 1080 760H1300V830Z','#0a1530');path('M1210 780C1330 700 1330 480 1220 400L1170 440C1250 520 1240 660 1150 740Z','#16365a');at(1130,520,-.42);box(-46,-230,92,330,'#1c4670',20);box(-60,-262,120,50,'#0f2c4a',14);box(-34,100,68,60,'#0f2c4a',8);done();box(990,690,260,22,'#2a6a8a',8);glow(1090,688,120,'#57ffb0',.9);box(1040,676,100,12,'#9bffd8',5);
    // hai bóng người
    const bong=(x,y,d,cui,h)=>{at(x,y,0,d*1.9,1.9);path('M-110 260C-120 90-80 10 0 0C80 10 96 110 100 260Z','#060d24');at(4,6,cui);box(-20,-40,40,60,'#060d24',14);oval(0,-88,60,66,'#060d24');if(h)path('M-64-90C-76-170 60-178 66-96C40-120-20-128-64-90Z','#050a1c');else path('M-66-80C-80-180 74-184 70-70C76-20 60 0 44 4C60-60 30-110-66-80Z','#050a1c');curve(52,-112,64,-88,50,-58,'#57ffb0',5);done();limb(70,60,150,190,80,90,-1,'#081230',44);done()};
    bong(780,520,1,.42+.03*sin(s.t),1);bong(1560,540,-1,.2+.04*sin(s.t*1.3),0);if(j>-.2&&k<=0)tag(400,720,'1997',{size:90,p:clamp((j+.2)*2.5),b:'#e0705a'});done()};
  const kinh=()=>{const R=lerp(500,760,z);bg('#04080f');camera(960,540,1);dot(960,540,R+34,'#0f1a2a');clip(()=>g.arc(960,540,R,0,TAU),()=>{g.fillStyle=rgrad(960,540,40,R,'#0d3a34','#06201f','#030d12');g.fillRect(0,-400,1920,1900);for(let i=0;i<70;i++)dot(960+(rand(i)-.5)*1700,540+(rand(i*3)-.5)*1500,2+3*rand(i+7),'#2f8a6a66');
      // các trục nằm trên mặt kính, mỗi trục một sợi sáng
      const n=5,PT=[[960,540,1.5],[600,300,.62],[1370,330,.7],[560,800,.7],[1330,820,.62]];for(let i=0;i<n;i++){const[X,Y,S]=PT[i],Z=lerp(1,1.35,z),xx=960+(X-960)*Z,yy=540+(Y-540)*Z,ch=an>0?max(0,an-.4-i*.25):0,rot=.4+i*1.1+(i===3?.12*sin(s.t*5):-(ch*ch*1.1/(1+ch*.28)))+.05*sin(s.t*9+i);at(xx,yy,0,S*Z);for(let k_=0;k_<6;k_++){const a=k_*TAU/6;dot(cos(a)*44,sin(a)*44,30,k_%2?'#0f5a54':'#5a1f3c')}dot(0,0,34,'#8a5a1c');const dn=1-outCubic(clamp((gn+1.1-i*.12)/1.1));if(gn>0&&gn<.6)burst(0,0,gn,{n:10,r:150,size:12,dur:.6,c:['#b6ffdc','#3dffab']});g.translate(dn*(240+60*i),-dn*(330-i*40));g.rotate(rot+dn*2.2);const L=290;for(const[w,c]of[[46,'#1fff9a22'],[26,'#3dffab66'],[12,'#b6ffdc']]){g.beginPath();g.moveTo(-10,0);for(let q=1;q<=10;q++)g.lineTo(q*L/10,9*sin(q*.8+s.t*6)*q/10*(ch>0?1.8:1));pen(c,w)}done()}
      // xu rải xuống như bụi vàng
      if(an>-.2)for(let i=0;i<46;i++){const u=clamp((an+.2-rand(i)*.9)/1.2);if(u<=0)continue;cham(960+(rand(i*3)-.5)*1200+16*sin(s.t*2+i),540+(rand(i*7)-.5)*900-(1-outCubic(u))*600,10+5*rand(i))}});
    ring(960,540,R+6,'#22384f',20);curve(960-R*.7,540-R*.66,960-R*.3,540-R*.98,960+R*.1,540-R*.96,'#ffffff22',18);done()};
  if(k<1)lab();if(k>0){g.save();g.beginPath();g.arc(lerp(1110,960,k),lerp(500,540,k),max(.01,1300*inCubic(k)+60*clamp(k*8)),0,TAU);g.clip();kinh();g.restore()}vignette(.3,'#02040a')},
});

// ===== A. Gặp anh môi giới: cửa dày, bốn chìa, chìa thứ năm, câu hỏi về cửa sổ =====
KZ.enter({'bon-chia':{type:'zoom',x:1240,y:600,len:.7},'mo-cua-so':{type:'wipe',dir:'right',len:.55},'nha-mot':{type:'push',dir:'left',len:.5}});
KZ.film({
'cua-day'(s){const mo=s.on('Two moons',1.2,.5,inOut),x2=s.on('A blue sunset',1.4,.2,inOut),het=s.on('has told you',1.6,.2,inOut),day=s.on('except why',1.5,.1,inOut),th=lerp(.12+.05*sin(s.t*9)*(1-mo),lerp(.42,.98,het),max(mo*.55,het));
  const kx=lerp(lerp(1210,1130,mo),lerp(980,900,day),max(het,day)),k=lerp(lerp(1.62,1.0,mo),1.74,day),ky=lerp(lerp(520,540,mo),470,day);
  const up=s.on('Two moons',.8,.1,inOut)*(1-s.on('A blue sunset',.9,.2,inOut)),hh=x2*(1-het);camera(kx+230*up+300*hh+14*sin(s.t*.7),ky-120*up+10*hh,k+.22*up+.34*hh);const P=tronMau(NEN.ngay,NEN.xanh,x2*(1-.55*het));sao(P,{yc:720,mat:[1560,lerp(330,560,x2),62],seed:4});
  if(mo>0){const u=outBack(mo);phobos(1400+30*s.t*mo,190-160*(1-u),62*u);phobos(1690-8*s.t,120-160*(1-u),27*u,'#e6c3ae')}
  if(x2>0){g.save();fade(x2*(1-.6*het));glow(1560,560,420,'#7fd0ff',.85);dot(1560,560,58,'#eefaff');g.restore()}
  vachNha(1240,560,330,400);const H=cuaKet(330,560,400,th,330);
  // anh ta kéo cửa, tay kia khoe cảnh
  const co=(1-mo)*.16+.02,ax=lerp(H[0]+190,H[0]+250,het);
  const bx=lerp(lerp(1960,1640,seg(s.t,0,1.2)),1330,day);ban(bx,1010,1.5,{dir:-1,di:day>0&&day<1,ng:-.13*het*(1-day)*(1+.35*sin(s.t*5)),look:day>.3?[.8,-.3]:het>.2?[.95,.1]:x2>.3?[-.8,-.1]:mo>.3?[-.3,-.8]:[.7,-.1],lh:[-80,-60],rw:day>.55?[lerp(1240,1010,outBack((day-.55)/.45)),500]:null,rh:[84,-66]});
  if(day<=0)moi(ax,1010,1.55,{dir:-1,ng:-co+.03*sin(s.t*9)*(1-mo),look:mo>0?[-.7,-.6]:[.8,0],open:talk(s.t,.9),mood:mo<.3?-.3:0,brow:1,rw:[H[0]+16,H[1]-20],lw:mo>.1?[ax+lerp(150,190,mo),1010-lerp(330,520,mo)+26*sin(s.t*4)]:null,cv:.15*sin(s.t*3)});
  else{const e=outCubic(day);moi(lerp(ax,470,e),1010,1.55,{dir:1,ng:-.1*e,look:[.9,-.1],smile:day>.6?.9:.4,mood:.8,brow:1,rh:[lerp(80,150,e),lerp(-90,-236,e)],lh:[lerp(-88,-150,e),lerp(-70,-190,e)],cv:-.2})}
  if(day>.5){const y=560;const a=330+2*440*cos(th)*.5+440*cos(th)*.0;const X0=330+440*cos(.98)*1.0;ruler(X0+130,250,272,'',{p:(day-.5)*2,c:'#2a0f33'});for(let i=0;i<9;i++)line(X0+130+i*34,250,X0+130+i*34,250+(i%4?14:26),'#2a0f33',4)}
  done();vignette(.24)},
'bon-chia'(s){const b=s.on('he has four',.7,.25,inOut),k4=s.at('four keys'),mc=s.on('Each one',.6,.1);
  if(b<1){camera(960,540-20*s.p,1.02+.03*s.t);space({c:['#160b36','#38155a','#7a2a5e'],seed:5});hoaTinh(1130,1190,900,{xoay:s.t*.006+.3});
    // biển cho thuê cắm trên hành tinh, tàu con hạ cánh
    const u=outBack(seg(s.t,.1,.6,x=>x));at(900,322,-.09+.03*sin(s.t*2.4)*(1-s.p),u);box(-14,-40,28,170,'#7a3a2a');box(-14,-40,10,170,'#a85a3c');box(-236,-206,472,186,'#8f2f2a',16);box(-236,-214,472,186,SH.kem,16);box(-218,-198,436,154,'#fffaf0',10);path('M-196-98L-140-156L-84-98V-60H-196Z',SH.red);box(-152,-104,26,44,SH.vang);text(66,-120,'FOR RENT',56,{c:SH.brick,w:900,max:270,...(b>0?{qa:false}:0)});done();
    const l=outCubic(seg(s.t,.4,3,x=>x)),lx=lerp(1760,1330,l),ly=lerp(40,330,l);at(lx,ly,-.35*(1-l)+.12);if(l<.98)flame(0,70,.6,{seed:3});done();at(lx,ly,-.35*(1-l)+.12,.8);if(l<.98){at(0,58,PI,.7);flame(0,0,1);done()}path('M-60 40L-86 74M60 40L86 74','#cfc3dc',9);path('M-64 44Q-70-46 0-62Q70-46 64 44Z','#f6f1fb');path('M10-61Q70-46 64 44H22Q34-20 10-61Z','#cabdda');dot(-8,-10,22,'#2a3a7a');dot(-8,-10,16,'#8fe6ff');box(-64,30,128,16,SH.mint);done();phobos(300,240,74);done()}
  if(b>0){g.save();g.translate(0,(1-b)*1150);khungHinh();const a=s.t-k4;camera(960,560,1+.05*max(0,a)/5);bg('#ffcf7a','#f28a4a','#c9443a');rays(980,360,{n:16,c:'#fff3c4',a:.22,sp:.012});for(let i=0;i<7;i++)oval(180+i*290,1120,250,150,i%2?'#a8321f':'#b83f28');
    // bốn chìa rơi xuống xòe ra theo lời
    const X=960,Y=300,sw=.1*sin(s.t*2.3);ring(X+5,Y+8,150,'#8a4a1a',26);ring(X,Y,150,'#ffd98a',22);const V=[-1.02,-.34,.34,1.02],hi=i=>outBack(seg(a,-.25+i*.22,.25+i*.22,x=>x));chia(4,X+4,Y+148,1.5,.03+sw*.4);
    [0,3,1,2].forEach(i=>{const j=[0,1,2,3].indexOf(i),v=lerp(.1,V[j],hi(i));chia(i,X+sin(v)*150,Y+cos(v)*150,1.86,-v*.82+sw*(1+i*.15))});ring(X,Y,150,'#fff6da',7,PI*.9,PI*1.55);tayTo(X+66,Y-120,1.05,.12);
    if(mc>0){const e=outBack(mc);moi(lerp(-300,330,e),1500,2.9,{look:[.9,-.2],open:s.hit('a bargain')<-.1?talk(s.t,.9):0,nho:clamp(elastic(clamp(s.hit('a bargain')/.7))),brow:1.2,rh:[104,-226]})}done();g.restore()}vignette(.22)},
'chia-nam'(s){const w=s.on('That one is taken',.5,.15,inOut),f=s.hit('faster');
  if(w<1){const z=1+.06*s.t;camera(960,540,z);bg('#4a1a44','#8a2f4e','#e0643c');for(let i=0;i<4;i++){g.save();fade(.42);chia([0,1,3,2][i],[180,560,1420,1790][i],-190+30*(i%2),3.3,[.32,.16,-.2,-.38][i]+.02*sin(s.t*1.5+i));g.restore()}dim(.3,'#3a1038');glow(960,480,640,'#ffc76a',.55);
    const r=.1*sin(s.t*2.1)*(1-.4*s.p)+.05;at(960,-70,r);ring(0,40,96,'#ffd98a',24);chia(4,0,150,3.7,0);
    // thẻ giấy trống buộc vào lỗ chìa
    const q=s.on('no label',.5,.2);line(26,180,230,300+10*sin(s.t*3),'#fff1d6',6);at(236,300+10*sin(s.t*3),.22+.1*sin(s.t*2.6));box(-16,-20,240,140,'#7a2a3a66',12);box(-20,-28,240,140,SH.kem,12);dot(4,12,11,'#8a2f4e');box(36,20,150,8,'#e3c294',4);box(36,52,110,8,'#e3c294',4);if(q>0&&q<1.1){g.save();fade(q);ring(108,42,lerp(120,92,q),SH.red,9);g.restore()}done();done();
    // ngón tay lật chìa
    const u=outCubic(s.t/.9);line(lerp(-300,300,u)-420,1240,lerp(-300,300,u)+262,840,SH.kemD,196);line(lerp(-300,300,u)-430,1216,lerp(-300,300,u)+262,826,SH.kem,164);line(lerp(-300,300,u)-560,1300,lerp(-300,300,u)-130,1052,SH.red,236);done()}
  if(w>0){const n=f>-.2?1+1.1*seg(f,-.2,.4):1,di=s.t*230+(f>0?f*330:0);g.save();g.translate(0,(1-w)*1100);khungHinh();camera(960+20*sin(s.t),560,1.05);sao(NEN.hong,{yc:800,dx:di*1.6,mat:[420,330,96],seed:8});done();camera(960,540,1);
    // hai người đi trên sống đụn cát, máy đặt sát đất
    hills(870,'#7a2242',{amp:14,seed:3,dx:di*1.5,n:5});const mx=1240+max(0,f)*90;ban(560-max(0,f)*30,892,1.05,{di:1,sp:1.35*n,look:[.9,-.1],ng:.08,rh:[70,-120+10*sin(s.t*9)]});for(let i=0;i<5;i++)puff(mx-170-i*90,980,frac(s.t*2+i*.2)*1.0,{n:5,r:60,c:'#c9525e',seed:i});hills(1010,'#561a3e',{amp:12,seed:6,dx:di*2.4,n:5});moi(mx,1150,2.35,{di:1,sp:1.7*n,ng:.12,look:f>-.6?[.9,0]:[-.8,.1],smile:f>-.6?1:.3,open:f<-.3?talk(s.t,.7):0,mood:.4,brow:1,cv:-.7,rh:[-30,-128]});chum(mx-70,898,.95,{sw:.35*sin(s.t*9)});daTien(NEN.hong,{});done();g.restore()}vignette(.26)},
'mo-cua-so'(s){const q=s.on('the one you ask',.6,.1),m=s.on('open a window',.8,.2),z=lerp(1.0,1.09,s.p);camera(960,540,z);sao(NEN.hong,{yc:900,mat:null,seed:12,da:0});
  // bong bóng ý nghĩ: ô cửa sổ quê nhà
  const u=outBack(q),X=1330,Y=430;if(u>0){dot(760,560,26*u,'#fffaf0');dot(836,520,42*u,'#fffaf0');at(X,Y,0,u);for(const[a,b,r]of[[-260,20,200],[-120,-150,210],[130,-160,220],[290,0,210],[130,150,200],[-120,160,200]])dot(a+7,b+12,r,'#5a163033');for(const[a,b,r]of[[-260,20,200],[-120,-150,210],[130,-160,220],[290,0,210],[130,150,200],[-120,160,200]])dot(a,b,r+4*sin(s.t*2+a),'#fffaf0');box(-240,-120,520,300,'#fffaf0');
    cuaSo(20,10,1.05,m,s.t);done()}
  ban(430,1690,3.7,{look:m>.2?[.8,-.45]:q>.1?[.7,-.5]:[.2,0],mood:m>.2?.5:0,ng:.02*sin(s.t*2),rh:[70,-150]});
  // vai và mũ anh môi giới ở tiền cảnh, quay lưng
  const hx=1800;at(hx,1250,0,2.6);path('M-150 0C-150-100-90-128-50-134H50C90-128 150-100 150 0Z',SH.mintD);path('M-150 0C-150-100-90-128-50-134H-10C-60-100-80-60-80 0Z',SH.mint);dot(0,-206,52,'#8c3a22');path('M-54-196C-60-250-20-276 10-268C40-276 62-240 54-190Z','#a34a28');ring(0,-206,86,'#eafff8cc',7);dot(0,-206,86,'#d8fff41f');box(-46,-146,92,18,SH.kem,9);done();
  if(m>0)for(let i=0;i<12;i++){const k=frac(i/12+s.t*.32);const a=lerp(1330,500,k),b=430+120*sin(k*5+i)+60*(rand(i)-.5);g.save();fade(m*sin(k*PI));at(a,b,s.t*2+i);oval(0,0,22,9,i%3?'#46c98a':'#ffd34d');done();g.restore()}
  done();vignette(.22)}
});
// cửa sổ gỗ hai cánh, m = độ mở, bên ngoài là trời xanh và cây
function cuaSo(x,y,s,m,t=T){at(x,y,0,s);box(-206,-176,412,352,'#a8643a',10);box(-206,-176,412,340,'#d98f52',10);clip(()=>g.rect(-180,-152,360,296),()=>{box(-180,-152,360,296,vgrad(-152,144,'#5cc6ff','#c9f1ff'));cloud(-60+t*6,-70,.5);cloud(120-t*4,-110,.34);hills(100,'#5fcf7f',{amp:10,seed:3,n:12,base:300});tree(104,150,.62,{seed:2,t,sway:.05});tree(-120,150,.5,{seed:5,t,sway:.05,c:'#45c06d'})});
  for(const d of[-1,1]){const w=lerp(180,58,outCubic(m));g.save();g.transform(1,d*.24*m,0,1,d*180,0);box(d>0?-w:0,-152,w,296,'#bfeaff55');box(d>0?-w:0,-152,w,296,'#00000000');g.strokeStyle='#fff1d6';g.lineWidth=15;g.strokeRect((d>0?-w:0)+7,-145,w-14,282);line(d>0?-w:0,-4,d>0?0:w,-4,'#fff1d6',10);g.restore();
    const b=m*(26*sin(t*2.6+d)+30);path(`M${d*214} -186L${d*120} -186Q${d*(150)-b*1} -40 ${d*(168)-b*1.6} ${150+m*10*sin(t*3)}L${d*226} 160Z`,'#ff9a8a');path(`M${d*214} -186L${d*176} -186Q${d*196-b*.6} -40 ${d*204-b} 156L${d*226} 160Z`,'#e8705f')}
  box(-236,-200,472,24,'#a8643a',12);box(-228,164,456,30,'#a8643a',8);box(-228,160,456,18,'#f0b070',8);done()}

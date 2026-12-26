// ===== B–C. KHOẢNG CÁCH HÔM NAY và vì sao Mặt Trăng không rơi =====
KZ.enter({'moi-thang':{type:'wipe',dir:'left',len:.7},'vinh-hom-nay':{type:'zoom',x:640,y:560,len:.8},'lao-ngang':{type:'push',dir:'left',len:.55},'an-gian':{type:'wipe',dir:'up',len:.6}});
KZ.film({
'ba-muoi'(s){const z0=inOut((s.t-.2)/3.6),q=s.on('thirty copies',2.3,.2,x=>x),ls=s.on('three hundred',.6,.1),v=s.on('thirty copies',.9,.75,inOut);khong(BANG.lam,{fx:1500,fy:300,seed:52,dx:s.t*8+v*300});
  // đúng tỉ lệ: 30 đường kính Trái Đất = 1680 px. Máy lùi ra cho thấy khoảng trống, rồi bám theo hàng bản sao đang lấp dần tới Mặt Trăng
  const Y=600,D=56,X0=120,z1=lerp(6,1,z0),z=lerp(z1,4.6,v),sx=lerp(560,120,z0),cx=lerp(X0+(960-sx)/z1,min(1660,X0+D*30*q+30),v),cy=lerp(lerp(594,540,z0),600,v);camera(cx,cy,z);
  g.save();g.setLineDash([3,11]);line(X0+34,Y,X0+D*30-14,Y,'#a9ecffaa',2.4);g.restore();
  for(let i=1;i<30;i++){const k=clamp((q*30-i+1.5)/2.2),x=X0+i*D;if(k<=0||q<=0)continue;const u=outBack(k),bz=i===29?1:0;dat(x+(1-u)*-120,Y-(1-u)*100-abs(sin(u*PI*2))*8*(1-u),27*min(1,u+.2),{lon:i*.7+s.t*.1,toc:i%3===0?1:0,quang:0,rot:(1-u)*3,mat:{look:[1,0],smile:.6-.8*bz,brow:bz,r:21,gap:36,browy:.5*bz,blush:.4,shut:blink(s.T,i*.37),open:i%5===2?.3:0}})}
  dat(X0,Y,28,{lon:-.4,quang:.8,mx:.1,mat:{look:[1,-.05],smile:.4,r:21,gap:36}});const mx=X0+D*30;trang(mx,Y,7.6,{quang:1,toi:.3});if(v<1)for(let i=0;i<3;i++){const u=frac(s.t*.33+i/3);cham4(lerp(X0+40,mx-20,u),Y,(26/z)*(1-v)*sin(u*PI)+.1,'#ffffff')}if(z0>.6){g.save();fade((z0-.6)*2.5*(1-v));ring(mx,Y,26+7*sin(s.t*4),'#ffd35e',4);g.restore()}done();
  if(ls>0&&v<1){g.save();fade(1-v);ruler(X0,430,D*30,'384,000 km',{p:ls*z0,size:104,c:'#ffffff'});g.restore()}
  mayBong(1080,'#0d2a66',{seed:8,r:120,sp:9+0,hi:'#1f58a8'});vignette(.3)},
'vinh-hom-nay'(s){const h=s.on('lifts',1.5,.2,inOut),x=s.on('puts it down',1.4,.1,inOut),o=s.on('Here, in one',1.5,.3,inOut),muc=-46+118*(h-x);camera(lerp(1330,1070,o),lerp(690,560,o),lerp(1.9,1.0,o)+.05*s.p);
  const q=(s.t-s.at('Here, in one'))/(s.d-s.at('Here, in one'));vinh({gio:'sang',muc,thuyenX:1375,troi(){sun(lerp(1080,1900,clamp(s.p)),lerp(330,170,s.p),62,{halo:2.6});trang(lerp(700,1240,s.p),lerp(420,140,s.p),44,{quang:.3,toi:.2,c:'#eaf3ff'})}});
  for(const[X,Y,i]of[[930,0,0],[1062,0,3]])folk(i,X,794,.46,{pose:'sit',dir:i?-1:1,look:[.8,.1],smile:.8,rh:[50,-120+12*sin(s.t*2+i)],hold(){box(-8,-22,22,24,'#ffffff',4)}});folk(4,1150,794,.5,{look:[.8,.4],rh:[80,-170+16*sin(s.t*7)]});
  // vạch mực nước chạy theo cột thước
  const y=850-muc;g.save();fade(o);poly([[1246,y],[1282,y-20],[1282,y+20]],'#ff3f6e');box(1280,y-20,62,40,'#ff3f6e',8);g.restore();
  for(let i=0;i<4;i++){const a=s.t*.5+i*1.7,X=1250+300*cos(a*.5+i),Y=360+70*sin(a)+i*30,f=12*sin(s.t*7+i);curve(X-40,Y-f,X-18,Y-18,X,Y,'#ffffff',8);curve(X,Y,X+18,Y-18,X+40,Y-f,'#ffffff',8)}done();vignette(.16)},
'okay'(s){const c=s.on('So you type',.7,.25,inOut),k=s.on('Okay',.3,.2),h=s.hit('Okay');
  if(c<1){khong(['#0a1440','#1c2f7c','#4a58c0','#ffb0d8'],{fx:500,fy:330,seed:81});const n=14*sin(s.t*2.2);camera(960,540,1.06+.03*s.t);dat(960,560,430,{lon:.6+s.t*.03,nuoc:[-.3,.1],my:-.12,hat:null,quang:.45,mat:{look:[.5*sin(s.t*1.7),.8*bump(s.t,.3,.8,1.6,2)],smile:lerp(-.05,.7,s.on('You can live',.5,.1)),brow:lerp(.6,-.1,s.on('You can live',.5)),browy:.5,lid:.12,mw:32}});
    // hai ngón tay nước đo "nửa mét", người tí hon ngồi giữa
    const gy=760;tayNuoc(300,1200,330,960,560,gy-66+n*.4,120,48,{seed:1});tayNuoc(420,1250,520,1060,640,gy+78-n*.4,120,48,{seed:4});g.save();fade(.9*clamp(1-(s.t-s.at('So you type')+.6)/.25));line(760,gy-56+n*.4,760,gy+66-n*.4,'#ffffff',7);line(738,gy-56+n*.4,782,gy-56+n*.4,'#ffffff',7);line(738,gy+66-n*.4,782,gy+66-n*.4,'#ffffff',7);text(880,gy+6,'0.5 m',64);g.restore();done()}
  if(c>0){g.save();g.translate(0,(1-c)*1090);g.beginPath();g.rect(0,0,W,H);g.clip();bg('#3b1470','#7c2f9c','#e2679f');for(let i=0;i<5;i++){g.save();fade(.12);dot(1250,560,i*200+160,'#ffd0ea');g.restore()}camera(960,lerp(560,540,k),lerp(1.06,1,k),.02);
    // cận bàn phím: phím trống bo tròn, ô nhập và nút gửi
    box(-200,610,2400,900,'#2c1250');box(-200,610,2400,12,'#8a4ab8');for(let r=0;r<3;r++)for(let i=0;i<11;i++){const x=-90+i*190+r*56,y=664+r*158,v=(floor(max(0,s.t)*5)%11===i&&r===(floor(max(0,s.t)*3)%3)&&k<=0)?1:0;box(x+4,y+12,164,132,'#160631',26);box(x,y+v*8,164,130,v?'#ffb3d0':'#5a2f92',26);box(x+10,y+8+v*8,144,16,v?'#ffffff88':'#ffffff1c',8)}
    box(210,404,1240,164,'#fff2f8',82);g.save();g.setLineDash([22,18]);g.beginPath();g.roundRect(226,420,1208,132,66);pen('#ff6fa3',6);g.restore();if(k<.6)text(300,488,'Okay.',88,{c:'#5a1d6e',align:'left'});if(k<=0&&frac(s.t*1.6)<.55)box(560,440,8,92,'#c2458f',4);
    const X=1620,Y=486,pr=bump(h,-.2,-.05,.15,.35);dot(X+5,Y+12,102,'#1b083a88');dot(X,Y+8*pr,100*(1-.06*pr),'#ff4f86');path(`M${X-42} ${Y-44+8*pr}L${X+58} ${Y+8*pr}L${X-42} ${Y+44+8*pr}L${X-20} ${Y+8*pr}Z`,'#ffffff');shock(X,Y,h,{r:420,c:'#ffffff',w:26});
    const lo=8*sin(s.t*5),fx=X+lerp(70,16,pr)+(1-pr)*lo,fy=Y+lerp(120,34,pr);tayNuoc(2160,1260,1940,1040,fx+62,fy+84,170,62,{tay:0,seed:6,giot:.6});line(fx+70,fy+96,fx,fy,'#3aa5f5',84);line(fx+52,fy+66,fx-6,fy-8,'#a9ecff',14);
    if(h>-.1)bong(lerp(560,900,outCubic((h+.1)/.6)),lerp(486,210,outCubic((h+.1)/.6)),'Okay.',{p:1,size:120,ben:1,r:-.04});done();g.restore()}vignette(.24)},
'lao-ngang'(s){const w=s.on('racing sideways',.6,.2),f=s.on('always falling',.7,.2),m=s.on('always missing',.6,.2);const sp=.55;khong(BANG.bac,{fx:560,fy:380,seed:91,dx:s.t*520,chom:0,lua:0});speedLines({n:26,c:'#dfe4ff',a:.35,sp:1.1,t:-s.t,len:260});
  const xa=inOut((s.t-1.2)/1.8),cu=s.on('always missing',1.1,.3,inOut);camera(lerp(lerp(790,960,xa),900,cu),lerp(lerp(390,540,xa),600,cu),lerp(lerp(1.95,1,xa),1.22,cu),lerp(.05,-.03,xa));
  // lưng Trái Đất cuộn bên dưới
  const C=[1060,1770],R=900;dat(C[0],C[1],R,{lon:s.t*.55,quang:.35,toc:0,nuoc:[-1.9,.05],ang:-2.0});
  // các cánh tay nước nhổm lên bắt hụt
  for(let i=0;i<4;i++){const q=frac(s.t*.27+i/4),x=lerp(2050,-150,q),up=bump(q,.18,.44,.52,.72)*(m>0||f>0?1:.55),y0=C[1]-sqrt(max(0,R*R-(x-C[0])**2));if(abs(x-C[0])<R*.98)tayNuoc(x+50,y0+80,x+70,y0-90*up,x-20,y0+30-215*up,74,30,{seed:i*4,giot:up})}
  const X=790+10*sin(s.t*3),Y=360+20*sin(s.t*1.3),r=205;if(w>0){g.save();g.setLineDash([26,20]);line(X+r+30,Y,2100,Y-20,'#ffffffaa',7);g.restore();arrow(X+r+20,Y,X+r+290,Y-4,'#ffd35e',22,w)}if(f>0){arrow(X,Y+r+8,X+6,Y+r+150,'#ff8fb0',22,f);g.save();fade(f);g.setLineDash([26,20]);g.beginPath();g.moveTo(X+r+24,Y+40);g.quadraticCurveTo(X+720,Y+70,2050,Y+470);pen('#a9ecff',9);g.restore()}
  trang(X,Y,r,{khan:{huong:PI-.06,bay:1,dai:2.1},rot:.05*sin(s.t*2),quang:.5,mx:.16,mat:{look:[.95,m>0?.5*bump(s.hit('always missing'),0,.3,1.1,1.5):0],lid:.36,smile:.6,brow:-.3,browy:.1}});if(w>0)kmTag('1 km/s',X+r+175,Y-86,w,{size:60});done();vignette(.28)},
'nam-ngay'(s){const st=s.on('just stopped',.35,.1),fl=s.at('hit you'),k=clamp((s.t-s.at('just stopped')-.45)/(s.at('That is not a visit')-s.at('just stopped')-.55)),fr=s.on('That is not a visit',.25,.1),ac=s.on('an accident',.35,.1);const kk=pow(k,2.4),R=lerp(105,600,kk)+(fr>0?6*sin(s.t*60)*(1-seg(s.hit('That is not a visit'),0,.6)):0),X=lerp(st>0?1180:lerp(760,1180,s.t/1.1),960,k),Y=lerp(260,560,kk);
  bg('#1c0b40','#6a2480','#ff7a88');for(let i=6;i>0;i--){g.save();fade(.1+.1*kk);dot(960,400,i*200,'#ff9ab0');g.restore()}stars({n:110,seed:77});if(k>0&&k<1)rays(X,Y,{n:20,a:.14*k,c:'#ffffff',sp:.02});camera(960,540,1+.04*kk,.02*sin(s.t*30)*kk*(1-fr));
  if(st>0&&st<1||(k<.1&&st>0))for(let i=0;i<5;i++)line(X+130+i*16,Y-60+i*30,X+190+i*22,Y-70+i*34,'#ffffff',7);
  trang(X,Y,R,{khan:{huong:k>0?-PI/2:lerp(PI,.1,st),bay:1,dai:k>0?1.3:1.7},toi:.35,quang:.6,rot:st*.12*(1-k),mat:{look:[fr>0?.75*sin(max(0,s.hit('That is not a visit')-.5)*2.2):0,lerp(.2,.9,k)*(1-.7*fr)],smile:fr>0?.35:-.15,open:fr>0?.0:.55*max(st*(1-k),k),brow:fr>0?1:.6,browy:.8,lid:st>0?0:.36,mw:fr>0?44:30,r:19+3*st}});
  // năm vạch ngày
  for(let i=0;i<5;i++){const on=k>i/5&&k>0;at(610+i*175,104,.02*(i-2));box(-66,-60,132,124,'#1c0b4066',18);box(-70,-66,132,124,on?'#fff2dc':'#ffffff33',18);box(-70,-66,132,32,on?'#ff4f86':'#ffffff44',12);if(on)text(-4,14,String(i+1),70,{c:'#5a1d6e'});done()}
  // mái nhà nhìn lên, dây phơi bay; Trái Đất dưới cùng giơ vợt
  hills(930,'#4a1a6a',{amp:40,seed:5,n:8});for(let i=0;i<13;i++){const w=140+40*rand(i),h=90+90*rand(i+4),x=-60+i*155;box(x,1080-h,w,h,i%2?'#3a1460':'#2f1052',4);poly([[x-10,1082-h],[x+w/2,1030-h],[x+w+10,1082-h]],i%3?'#5a2478':'#6a2a7c');box(x+30,1110-h,26,32,'#ffd873',3)}
  tayNuoc(-60,1180,120,900,lerp(330,395,k),lerp(900,790,k),100,40,{seed:3,nam:1});tayNuoc(1980,1180,1800,900,lerp(1590,1525,k),lerp(900,790,k),100,40,{seed:8,nam:1});g.save();const n0=[lerp(330,400,k),lerp(890,770,k)],n1=[lerp(1590,1520,k),n0[1]],sag=lerp(60,150,kk);for(let i=0;i<=14;i++){const p=quad(n0,[960,n0[1]+sag*2],n1,i/14);line(p[0],p[1],lerp(p[0],960,.12),p[1]+90,'#ffe3f099',5)}curve(n0[0],n0[1],960,n0[1]+sag*2,n1[0],n1[1],'#ffffff',12);curve(n0[0]+30,n0[1]+60,960,n0[1]+sag*2+80,n1[0]-30,n1[1]+60,'#ffe3f099',6);g.restore();
  done();if(ac>0){at(1650,330,.12,outBack(ac));poly([[0,-130],[140,110],[-140,110]],'#1c0b40');poly([[0,-104],[116,94],[-116,94]],'#ffd35e');box(-13,-40,26,76,'#1c0b40',10);dot(0,66,15,'#1c0b40');done()}if(fr>0){const q=clamp((s.hit('That is not a visit')-.3)/2.4),y=lerp(300,560,q);path(`M1330 ${y}q-34 52 0 78q34-26 0-78Z`,'#8fe0ff');dot(1322,y+52,7,'#ffffff')}vignette(.24)},
'an-gian'(s){const c=s.on('we cheat',.4,.2),u=s.on('We pull it closer',1.8,-.1,x=>x),L=s.on('one step',.5,.2),tr=s.on('real rules',.5,.2);khong(BANG.man,{fx:1100,fy:560,seed:101,dx:-s.t*8});camera(lerp(1300,960,inOut((s.t-1.6)/1.6)),lerp(520,540,inOut((s.t-1.6)/1.6)),lerp(1.45,1,inOut((s.t-1.6)/1.6)));
  const x0=300,x1=1660,Y=600,at0=f=>lerp(x0,x1,f),bk=floor(u*2.99),fk=u*2.99-bk,pos=u<=0?1:lerp([1,.9,.78][bk],[.9,.78,.7][bk],smooth(fk*2)),MX=at0(pos),r=112;
  // giá bàn tính: hai cột gỗ và sợi chỉ
  line(x0,Y+16,x1+160,Y+16,'#2a0c40',16);line(x0,Y,x1+160,Y,'#ff9ac866',26);line(x0,Y,x1+160,Y,'#ffe3f0',8);box(x1+130,Y-250,46,560,'#a0523f',14);box(x1+130,Y-250,16,560,'#d97f56',8);
  [[1,'1'],[.5,'1/2'],[1/3,'1/3'],[.25,'1/4']].forEach(([f,t],i)=>{const x=at0(f),k=i?s.on('one step',.4,.1-i*.22,outBack):clamp((.82-pos)/.06);line(x,Y-34,x,Y+34,i?mix('#8a4a9a','#ffd35e',k):'#ffe3f0',10);if(k>.05){at(x,Y+92,0,k);text(0,0,t,56,{c:'#ffd35e',qa:k>.9});done()}});
  dat(80,Y+30,330,{lon:.8,nuoc:[-.03,.08],mx:.42,my:-.1,quang:.45,ms:.86,mat:{look:[.95,-.05],smile:.5+.4*c,open:c*.25,brow:.2,browy:c}});
  const day=u>0&&u<1;trang(MX,Y-4,r,{khan:{huong:.15,bay:day?.8:.25,dai:1.2},rot:day?-.1:0,quang:.6,mat:{look:[day?1:-.4,day?.1:.3],lid:day?.1:.4,brow:day?.8:0,smile:day?-.3:.3,browy:day?.6:0,open:day?.2:0}});
  // gót ghì lại: tia lửa trên sợi chỉ
  if(day)for(let i=0;i<9;i++){const q=frac(s.t*3+i/9);dot(MX-r*.2-q*60+30*rand(i),Y-6-50*q*rand(i+3)-20*q,8*(1-q)+2,i%2?'#ffd35e':'#ffffff')}
  const dx=MX+r+118,dy=Y-30;dom(dx,dy,1.2,{dir:-1,look:[.8,c*.2],mood:-.35*c,smile:.9,open:tr*.4,glow:.5+.4*tr,lh:day||c>0?[ (dx-(MX+r*.8))/1.2,70]:[-86,40],rh:day||c>0?[(dx-(MX+r*.84))/1.2,24]:undefined});
  done();mayBong(1060,'#4a1550',{seed:23,r:130,sp:8,hi:'#a03c78'});vignette(.28)}
});

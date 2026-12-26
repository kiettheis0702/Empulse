// ===== CHƯƠNG 5: NHÂN ĐÔI =====
KZ.enter({'mot-tam':{type:'wipe',dir:'up',len:.6},'nam-muoi-lam':{type:'push',dir:'down',len:.55},'chan-lam':{type:'wipe',dir:'left',len:.55},'lan-cuoi':{type:'cut'},'ba-mot-nam':{type:'wipe',dir:'left',len:.55},'mong-nhu-xu':{type:'zoom',len:.6,x:960,y:540}});
// hai chiếc ghế xếp trước Mặt Trời: dùng chung cho chan-lam và lan-cuoi
function gheXep(x,y,s,c,r=0){at(x,y,r,s);line(-90,0,70,-150,'#8a5a3a',13);line(90,0,-70,-150,'#8a5a3a',13);line(70,-150,130,-290,'#8a5a3a',13);path('M-84-150Q-10-96 78-146L138-292Q84-270 60-216Q0-170-84-150Z',c);for(let i=0;i<3;i++)curve(-60+i*44,-146+[0,8,2][i],10+i*36,-176-i*10,34+i*32,-216-i*22,'#ffffff55',11);done()}
KZ.film({
'mot-tam'(s){const b=s.at('Its power')-.15,c=s.at('for a second')-.15,x0=s.at('sitting on')-.35,t=s.t;
  if(t<x0){ // từ dưới đất ngước lên: tấm hứng mở ra như hoa
     const k=smooth(t/x0);bg('#0a0d38','#3a2a7a','#ff9a5a');stars({n:130,seed:100});glow(1500,260,800,'#ffb52e',.5);mt(1540,240,170,{ria:0});camera(960,lerp(660,500,k),lerp(1.15,1,k));matDat({hz:960,seed:44,F:220});const X=820,Y=1010,p=nhip(t,.15,x0-.5),m=outBack(nhip(p,.35,1));line(X-20,Y,X,Y-420*min(1,p*2.4),THEP2,60);line(X-32,Y,X-12,Y-420*min(1,p*2.4),'#e8f0ff',12);
     // sáu cánh xếp lại rồi xòe ra
     at(X,Y-440*min(1,p*2.4),.1);for(let i=0;i<6;i++){const a=-PI/2+(i-2.5)*lerp(.1,TAU/6,m),L=lerp(380,470,m),w=lerp(.12,.5,m);const q=(r,d)=>[cos(a+d)*r,sin(a+d)*r*lerp(1,.62,m)];poly([[0,0],q(L*.94,-w),q(L,0),q(L*.94,w)],i%2?'#ffd35a':'#ffb52e');poly([[0,0],q(L,0),q(L*.94,w)],i%2?'#ffe79a':'#ffc93d');line(0,0,...q(L,0),'#fff6c8',7);poly([[0,0],q(L*.94,-w),q(L,0),q(L*.94,w)],CM,8,true)}dot(0,0,54,CM);dot(-6,-8,34,KEM);done();if(m>.9)for(let i=0;i<5;i++)spark(X-340+i*170,Y-640+90*(i%2),34*sin(clamp((t-x0+.6)/.6)*PI),'#ffffff');done();vignette(.32);return}
  if(t<b){ // từ quỹ đạo: cả hành tinh, một chấm vàng
     const u=t-x0,k=smooth(u/(b-x0));vuTru({seed:103,am:.6,ax:1700,ay:150,dx:u*20});mt(1770,140,190,{});camera(960,540,lerp(1.5,1,outCubic(u/1.1)),-.05*k);saoThuy(860,760,620,{look:[.25,-1],mood:.4,smile:.4});const X=960,Y=330;glow(X,Y,60+14*sin(t*5),'#ffe79a',.9);tam(X,Y,15,{ng:.6,mau:1,sang:1,chan:0});for(let i=0;i<2;i++){const q=frac(u*.9+i*.5);mo(1-q,()=>ring(X,Y,24+q*110,'#fff3b0',7))}done();vignette(.34);return}
  const dx=lerp(0,240,smooth((t-b)/2)),n=1,z=lerp(1.2,1.02,smooth((t-b)/1.2));
  bg('#0a0d38','#3a2a7a','#ff9a5a');stars({n:110,seed:101});at(-dx*.15,0);mt(1500,300,150,{ria:0});done();for(let i=0;i<4;i++)poly([[1500-dx*.15,300],[620+i*40,1100],[500+i*40-120,1100]],'#ffe79a0c');camera(960,lerp(620,540,smooth((t-b)/1.2)),z);matDat({hz:640,seed:41,dx:dx*.6,F:440,c:['#a48fb8','#4a3a78']});
  at(-dx,0);const X=760,Y=900,p=outCubic(n);tamDat(X,Y,1.75,p,{ng:.12,sang:.85});if(n>.95)for(let i=0;i<4;i++)spark(X-190+i*130,Y-330-20*(i%2),24+14*sin(t*5+i),'#ffffff');
  // nắng rơi vào tấm, điện chạy ra dây
  if(t>1.2)for(let i=0;i<7;i++){const q=frac(t*.9+i/7);mo(sin(q*PI),()=>dot(lerp(1500,X+150*(rand(i)-.5)*2,q),lerp(330,Y-320,q),11,'#fff3b0'))}
  const cd=[[X+30,Y-20],[X+150,Y+70],[X+330,Y+80],[X+430,Y-40]];if(t>b-.4){day(cd,MUC,16,'#5a6ad0');for(let i=0;i<4;i++){const q=frac(t*1.4+i/4),p2=quad(cd[0],[X+240,Y+130],cd[3],q);dot(p2[0],p2[1]-4,10,'#fffbe0')}
    const e=outBack(nhip(t,b-.4,b)),dao=t<c;const xx=X+500+(dao?0:60*smooth((t-c)/.5));thoMay(xx,Y,1.25*e,{tay:dao?[130+20*sin(t*7),-20+50*abs(sin(t*7))]:[lerp(130,175,nhip(t,c,c+.4)),lerp(-20,-120,nhip(t,c,c+.4))],mood:-.2,look:[.8,.4]});
    if(dao)for(let i=0;i<6;i++){const q=frac(t*1.7+i/6);mo(1-q,()=>rock(xx+190+90*q*(rand(i)*2-1),Y-20-150*sin(q*PI),17,{seed:i,c:i%2?'#c99468':'#9fb0cf',rot:t*5}))}oval(xx+190,Y+12,90,20,'#3a2f66')}
  if(t>c){const q=nhip(t,c,s.d-.3);tamDat(X+900,Y,1.75,q,{ng:.12,sang:.85});if(q>=1)shock(X+900,Y-300,t-s.d+.3,{r:300,dur:.6,w:18})}
  done();done();vignette(.3)},
'hai-bon-tam'(s){const T4=s.at('Two make')-.1,T8=s.at('Four make')-.1,T16=s.at('Every new')-.1,t=s.t;
  // nhìn thẳng từ trên xuống, mỗi nhịp gấp đôi thì máy lùi một nấc
  const moc=[-1,T4+.35,T8+.35,T16,T16+.55,T16+1.05,T16+1.5,T16+1.9,T16+2.25,T16+2.6,T16+2.9,T16+3.2];let k=0;while(k<moc.length-1&&t>=moc[k+1])k++;const f=k?outCubic(nhip(t,moc[k],moc[k]+.4)):1,lv=k+f,N=pow(2,k+1),N0=pow(2,k),z=1.5*pow(2,-(lv-1)*.4);
  bg('#8d7ba6','#75639a');camera(960,540,1);for(let L=0;L<5;L++){const zz=z*pow(3,L);if(zz<.12||zz>3.4)continue;mo(L?clamp(1.6-zz*.45):1,()=>{for(let i=0;i<34;i++){const x=(rand(i+L*50)-.5)*3400/pow(3,L)*2.2,y=(rand(i+L*50+7)-.5)*2000/pow(3,L)*2.2,r=(40+110*rand(i+L*9))*(L?.7/pow(2.2,L):1);const X=960+x*zz,Y=540+y*zz;if(X<-300||X>2220||Y<-300||Y>1380)continue;oval(X,Y,r*zz*1.08,r*zz,'#c9b8d0');oval(X+3,Y+4,r*zz*.95,r*zz*.86,'#5f4f86')}})}
  // xếp tấm theo xoắn hoa hướng dương: gọi trước cú lật
  const D=205*z,ve=min(N,2048);for(let i=ve-1;i>=0;i--){const e=i<N0?1:outBack(clamp(f*1.35-.35*rand(i)));if(e<=0)continue;const r=sqrt(i+.35)*D*.98,a=i*2.39996,x=960+cos(a)*r,y=540+sin(a)*r;if(x<-120||x>2040||y<-120||y>1200)continue;const R=D*.86*e;if(R>18){if(R>34)oval(x+R*.12,y+R*.16,R,R*.9,'#2a1f5055');tam(x,y,R,{ng:.94,rot:a,mau:1,sang:i<N0?.45:.95,chan:0})}else dot(x,y,max(1.6,R*.8),i%2?'#ffd35a':'#ffb52e')}
  if(k<4)for(let i=0;i<N;i++){const r=sqrt(i+.35)*D*.98,a=i*2.39996,x=960+cos(a)*r,y=540+sin(a)*r;at(x+cos(a+1.2)*D*1.05,y+sin(a+1.2)*D*1.05,a+t*2,D/205*.55);box(-60,-46,120,92,MUC,18);box(-46,-36,92,72,VG,14);line(0,0,90,0,THEP2,18);dot(90,0,16,CM);done()}
  if(k&&f<1)mo(1-f,()=>ring(960,540,sqrt(N0)*D*(.6+f),'#ffffff',18));done();vignette(.28,'#241a50')},
'nam-muoi-lam'(s){const a=s.at('to all the light')-.1,b=s.at('you only need')-.1,c=s.at('fifty')-.2,t=s.t;
  // thước dựng từ mặt đất lên tới Mặt Trời; máy leo theo, mỗi vạch là một lần gấp đôi
  const p=smooth(nhip(t,.5,c+.35)),n=min(55,floor(p*55.99)),H0=9200,cy=lerp(560,-H0+640,p),v=abs(sin(p*PI));bg(mix('#3a2a7a','#1d56c4',p),mix('#ff9a5a','#143a9e',min(1,p*2.4)));stars({n:150,seed:111,dy:-cy*.35,a:.4+.6*p});
  camera(960,cy,1);if(cy>-900){at(0,0);mt(1560,250,120,{ria:0});matDat({hz:640,seed:47,F:400});done()}
  glow(960,-H0,1500,'#ffb52e',.7);mt(960,-H0,430,{mat:1,look:[0,.8],smile:.7,mood:.2});
  // tấm hứng hai bên: càng lên càng đông, càng nhỏ
  for(let i=0;i<=55;i++){const y=760-i*(H0-60)/55-0;if(y<cy-760||y>cy+760||i>n+10)continue;const e=clamp(p*55.99-i+.6+9*smooth(p*5));if(e<=0)continue;const m=min(46,1+floor(i*i*.045+i*.5)),r=lerp(74,17,min(1,i/34));for(const d of[-1,1])for(let j=0;j<m;j++){const X=960+d*(150+90*rand(i*7+j)+(j/max(1,m))*760),Y=y+(rand(i*3+j*5)-.5)*150;if(i<3){tamDat(960+d*(230+j*150),850-i*12,.8,e,{sang:.8});continue}tam(X,Y,r*(.7+.6*rand(j+i))*outBack(e),{ng:.5+.3*rand(j),rot:.5*sin(i+j),xoay:j+t*.4,mau:(i+j)%3?1:0,sang:.6,chan:0})}}
  // thước
  const y0=960,y1=-H0+440;box(960-58,max(y1,cy-700),116,min(y0,cy+700)-max(y1,cy-700),'#b8740c');box(960-50,max(y1,cy-700),100,min(y0,cy+700)-max(y1,cy-700),VG);const st=(H0-60)/55/5;for(let j=floor((760-cy-700)/st);j<(760-cy+720)/st;j++){const y=760-j*st;if(y>y0||y<y1)continue;const m=j%5===0;box(910,y-3,m?100:42,m?8:5,m?DO:MUC)}if(cy<y1+900){box(890,y1-26,140,40,'#dfe8f7',8);box(1000,y1-26,30,90,THEP,6)}
  if(v>.2)for(let i=0;i<16;i++)mo(.3*v,()=>{const y=cy-540+frac(rand(i)+t*2.2)*1300-100;box(rand(i+4)*1920,y,6,260,'#ffffff',3)});done();
  const q=t-c,nay=q>0&&q<.5?1+.18*sin(q/.5*PI):1;trong(1500,880,-.03,nay,()=>{box(-172,-112,360,240,'#0a103555',30);box(-180,-120,360,240,MUC,30);ring(0,0,0,VG,1);text(0,6,String(n),190,{c:VG,w:900,qa:p>=1||n<2})});if(q>.25)burst(1500,880,q-.25,{n:22,r:420});vignette(.3)},
'chan-lam'(s){const b=s.at('After forty')-.15,c=s.at("you've covered")-.1,t=s.t,k=smooth((t-c)/.9),n=t<b?floor(lerp(1,30,nhip(t,.3,b))):floor(lerp(30,45,nhip(t,b,c)));
  vuTru({c:['#2a1f6a','#8a3a5a','#ff9a3d'],am:.9,ax:1080,ay:420,seed:113,l:.04});const z=lerp(1,2.5,k),cx=lerp(960,1190,k),cy=lerp(540,330,k);camera(cx,cy,z);mt(1080,430,370,{ria:1,mat:0});
  // đúng một vết bụi li ti lướt qua mặt Mặt Trời
  const px=lerp(860,1260,t/s.d),py=330+14*sin(t);for(let i=0;i<16;i++)dot(px+(rand(i)-.5)*36,py+(rand(i+4)-.5)*20,3.2,MUC);if(k>.3)mo((k-.3)*1.4,()=>{ring(px,py,46,'#ffffff',7);line(px+33,py+33,px+74,py+74,'#ffffff',12)});
  // nền đất, ghế xếp, hai khán giả
  path('M-200 1200V930Q500 860 1000 930Q1500 990 2200 900V1200Z','#2a1a5e');path('M-200 1200V990Q600 930 1100 1000Q1600 1040 2200 960V1200Z','#1d1248');gheXep(430,1000,1.25,CB);gheXep(760,1010,1.0,DO);at(410,912,-.1);sen(0,0,.95,{look:[.8,-.6],lid:t>b?.5:.25,smile:-.05,mood:0,bong:0,cao:.98});done();
  const ngu=smooth((t-1.6)/.8)*(1-smooth((t-b)/.3))+smooth((t-c+.4)/.5);dom(770,870,.72,{fly:0,look:[.7,-.6],glow:.45-.3*ngu,open:t>.9&&t<1.6?.9:0,shut:ngu>.5?1:0,smile:.2});if(ngu>.6)for(let i=0;i<3;i++){const q=frac(t*.5+i*.33);mo(sin(q*PI),()=>{const x=830+q*70,y=790-q*130,u=16+12*i;path(`M${x|0} ${y|0}h${u}l${-u} ${u}h${u}`,'#ffffff',6)})}
  box(1500,960,16,90,'#8a5a3a');box(560,980,60,50,KEM,8);for(let i=0;i<7;i++)dot(566+rand(i)*50,972-rand(i+3)*16,11,'#ffe79a');done();
  // bảng đếm lật số
  if(k<.6)mo(1-k*1.6,()=>trong(1620,850,.03,1,()=>{line(-90,70,-110,240,'#8a5a3a',16);line(90,70,110,240,'#8a5a3a',16);box(-160,-110,330,210,'#0a103555',22);box(-166,-116,330,210,MUC,22);for(const d of[-1,1])box(d*74-68,-94,136,166,'#26306e',12);const S=String(n).padStart(2,'0');text(0,-8,S,150,{c:VG,w:900,qa:n===45});box(-150,-14,300,5,'#0d1238')}));vignette(.32)},
'lan-cuoi'(s){const b=s.at('The very last')-.15,t=s.t,gio=smooth((t-.4)/1.2);
  // cùng góc ngồi: mảng tối nuốt Mặt Trời theo từng nhịp gấp đôi
  const N=[.004,.015,.06,.125,.25,.5],m=nhip(t,.15,b-.1)*(N.length-1),j=min(N.length-2,floor(m)),ph=t<b?lerp(N[j],N[j+1],inOut(clamp((m-j)*1.5))):lerp(.5,1,inOut(nhip(t,b+.15,b+1.5))),[sx,sy]=shake(3*gio+(t>b?7:0)),toi=smooth((ph-.3)/.7);
  vuTru({c:[mix('#2a1f6a','#070a2c',toi),mix('#8a3a5a','#1a1650',toi),mix('#ff9a3d','#3a2a7a',toi)],am:.9*(1-toi*.8),ax:1080,ay:420,seed:113,l:.04});camera(960+sx,540+sy,1.0+.03*t/s.d);const X=1080,Y=430,R=370;mt(X,Y,R,{ria:0,quang:1-toi*.75});
  // từng ô lục giác đóng lại; nửa cuối lấp trong một lần
  const Q=[];const h=46;for(let r=-9;r<=9;r++)for(let q=-9;q<=9;q++){const x=(q+(r&1)/2)*h*1.75,y=r*h*1.52;if(hypot(x,y)<R*1.13)Q.push([x,y,(x+y*.35)/R*.35+.5+.16*(rand(r*19+q)-.5)])}Q.sort((a,b)=>a[2]-b[2]);const n=Q.length*ph;Q.forEach(([x,y],i)=>{const e=clamp((n-i)/5+.0);if(e>0){const H6=k=>Array.from({length:6},(_,j)=>{const a=j/6*TAU+PI/6;return[X+x+cos(a)*h*k*outBack(e),Y+y+sin(a)*h*k*outBack(e)]});poly(H6(1.02),'#16307a');poly(H6(.9),mix('#2a4fc4','#1d3a9a',rand(i)));poly(H6(.45),'#3f6fe6');if(e<1)glow(X+x,Y+y,60,'#ffffff',.7)}});if(ph>.98)for(let i=0;i<14;i++){const a=i/14*TAU+t*.05;poly([[X+cos(a)*R*1.12,Y+sin(a)*R*1.12],[X+cos(a-.012)*1900,Y+sin(a-.012)*1900],[X+cos(a+.012)*1900,Y+sin(a+.012)*1900]],'#ffe79a55')}
  path('M-200 1200V930Q500 860 1000 930Q1500 990 2200 900V1200Z',mix('#2a1a5e','#120c38',toi));path('M-200 1200V990Q600 930 1100 1000Q1600 1040 2200 960V1200Z',mix('#1d1248','#0a0726',toi));
  // gió thổi bay ghế; chủ thầu bám thước; Đom bật dậy, bụng sáng dần
  const bay_=smooth((t-b)/1.3);gheXep(760-bay_*900,1010-bay_*520,1.0,DO,-bay_*5);gheXep(430-120*bay_,1000,1.25,CB,-.14*gio-1.2*bay_);sen(420-20*gio,lerp(925,1040,bay_),.95+.35*bay_,{rot:-.1*gio,look:[.9,-.7],mood:1,lid:0,smile:-.5,open:.4+.5*bay_,cao:1.12,lac:3});dom(800+110*bay_+30*sin(t*7),lerp(860,800,gio),.75,{look:[.7,-.7],mood:1,open:.7,smile:-.1,glow:.5+.5*toi,shut:0});
  // cả đàn tấm bay sượt qua ống kính
  for(let i=0;i<16;i++){const q=frac(rand(i)+t*(.45+.25*gio)),z2=pow(q,1.7),x=lerp(-200,X+(rand(i+3)-.5)*600,1-z2*1.15),y=lerp(1000-900*rand(i+5),Y+(rand(i+8)-.5)*500,1-z2);if(rand(i+20)<gio*1.1&&ph<.99)tam(x,y,16+170*z2,{rot:t*2+i,ng:.5,xoay:i,mau:i%2,chan:0})}
  done();speedLines({n:22,a:.25*gio*(1-smooth((t-s.d+.6)/.4)),sp:2,ang:.15});vignette(.34+.12*toi)},
'ba-mot-nam'(s){const n=s.at('thirty')-.15,b=s.at('With robots')-.15,c=s.at('I have never')-.15,t=s.t;
  const day_=(net,x0,w,hu)=>{ // dây chuyền: băng tải + ba thợ
     const C=net?'#dff4ff':MUC;if(net){g.save();g.setLineDash([22,16]);line(x0,880,x0+w,880,C,7);line(x0,940,x0+w,940,C,7);g.restore()}else{box(x0,872,w,76,MUC,16);box(x0,872,w,16,'#3a4690',8)}for(let i=0;i<w/90;i++){const x=x0+40+i*90;net?ring(x,910,20,C,5):dot(x,910,20,THEP2)}
     for(let i=0;i<5;i++){const q=frac(t*(net?.16:.1)+i/5),x=x0+q*w;if(net){at(x,800);g.save();g.setLineDash([14,9]);poly(Array.from({length:6},(_,j)=>[cos(j/6*TAU)*70,sin(j/6*TAU)*40]),C,6,true);g.restore();done()}else if(hu)tam(x,812+(i%2?-20:0),74,{ng:.5,rot:i%2?2.6:.5*sin(i*3),mau:1,sang:.4})}};
  if(t<n-.25){ // phòng học ban đêm: hai bóng người, một tấm bảng đen
     const k=smooth(t/(n-.2)),z=lerp(1,2.1,k*k);bg('#2a1a3f','#4a2a4a');camera(lerp(960,1010,k),lerp(560,430,k),z);for(let i=0;i<9;i++)box(-100+i*250,-100,130,1300,'#3a2350');box(500,130,1020,600,'#7a4a2a',12);box(524,154,972,552,'#1f3f8f');clip(()=>g.rect(524,154,972,552),()=>{luoi({a:.1,c:'#cfe8ff'});const ch='#f2f8ff';ring(1010,430,64,ch,8);for(let i=0;i<10;i++){const a=i/10*TAU;line(1010+cos(a)*80,430+sin(a)*80,1010+cos(a)*102,430+sin(a)*102,ch,7)}for(let i=0;i<26*nhip(t,.2,n-.8);i++){const a=i*2.4,r=150+70*rand(i);poly(Array.from({length:6},(_,j)=>[1010+cos(a)*r*1.5+cos(j/6*TAU)*20,430+sin(a)*r+sin(j/6*TAU)*13]),'#ffe79a',5,true)}});
     for(const d of[0,1]){const x=d?210:1700;path(`M${x-70} 620V200Q${x-70} 90 ${x} 60Q${x+70} 90 ${x+70} 200V620Z`,'#141a5a');line(x,70,x,620,'#5a3f2a',10);line(x-70,340,x+70,340,'#5a3f2a',10);for(let i=0;i<9;i++)dot(x-60+rand(i+d*9)*120,120+rand(i+4)*440,3,'#ffffff')}glow(1010,430,640,'#ffd98a',.22);
     const S='#120a24';for(const [x,d,h] of[[640,1,1],[1400,-1,.94]]){at(x,1100,0,d*1.55*h,1.55*h);path('M-120 60C-130-120-80-210 0-214C80-210 130-120 120 60Z',S);oval(4,-282,62,72,S);d>0?path('M-62-290Q-66-368 6-366Q74-362 66-300Q20-330-62-290Z','#24183f'):path('M-66-240Q-84-370 4-366Q84-364 68-240Q60-320 0-322Q-54-320-66-240Z','#24183f');limb(70,-170,170,-300-30*sin(t*6+x),95,95,-1,S,40);done();}
     box(1200,1000,700,200,'#5a3423',10);done();vignette(.45,'#120820');if(t>n-.55)dim((t-n+.55)/.3*.6,'#1f3f8f')}
  else if(t<c){ // bản kế hoạch nét đứt: mọi thứ hoàn hảo
     const z=lerp(1.3,1,smooth((t-n+.25)/1.1));bg('#1a45c2','#12318f');luoi({a:.13,x0:-320-t*30%320,w:W+900,c:'#cfe8ff'});const xx=smooth((t-b)/(c-b));camera(lerp(960,1180,xx),lerp(560,610,xx),z*lerp(1,1.5,xx));g.save();g.setLineDash([26,18]);ring(960,150,250,'#dff4ff',7,.1,PI-.1);g.restore();for(let i=0;i<3;i++){const x=330+i*630;at(x,600);const w=sin(t*4);thoMay(0,150,1.5,{net:1,tay:[90,50+34*w]});done()}day_(1,-100,2150);
     for(let i=0;i<7;i++){const q=frac(t*.16+i/7);at(lerp(1700,900,q),lerp(700,140,q));g.save();g.setLineDash([12,8]);poly(Array.from({length:6},(_,j)=>[cos(j/6*TAU)*60*(1-.5*q),sin(j/6*TAU)*34*(1-.5*q)]),'#ffe79a',6,true);g.restore();done()}
     if(t>b){const k=s.on('no mistakes',.3);if(k>0)trong(1480,400,-.12,outBack(k),()=>{ring(0,0,130,'#ffe79a',14);path('M-62 4L-14 54L72-52','#ffe79a',24)})}
     done();if(t<b+.6)tag(960,330,'31 years',{p:nhip(t,n,n+.4)*(1-nhip(t,b+.25,b+.6)),size:150,b:VG,c:MUC,r:-.03});vignette(.32,'#07124a')}
  else{ // ngoài đời: mọi thứ hỏng cùng lúc
     const u=t-c,[sx,sy]=shake(3+9*exp(-abs(u-1.5)*5));bg('#0a0d38','#4a2a7a','#ff9a5a');stars({n:80,seed:117});mt(1640,220,130,{ria:0});camera(960+sx,560+sy,1.06-.04*u/3);matDat({hz:640,seed:53,F:400});day_(0,-100,2150,1);
     // thợ 1 lắp ngược tấm, thợ 2 đuổi theo cái đầu vít, thợ 3 đổ như cây
     thoMay(330,860,1.5,{tay:[150,-200+10*sin(t*9)],mood:.6,smile:.4,look:[.7,-.5],cam:()=>tam(30,-30,120,{ng:.55,rot:PI+.2*sin(t*8),mau:1})});for(let i=0;i<5;i++){const q=frac(u*1.1+i/5);trong(560+q*160,560+q*q*420,q*7+i,1,()=>{box(-8,0,16,36,THEP2,3);poly([[-20,-10],[-10,-20],[10,-20],[20,-10],[20,4],[-20,4]],THEP)})}
     const x2=960+90*sin(u*3.4);thoMay(x2,1040,1.45,{dir:cos(u*3.4)>0?1:-1,tay:[120,40],mood:1,smile:-.4,open:.4,look:[.5,.9],c:CM});flame(x2+(cos(u*3.4)>0?-60:60),820,.6+.1*sin(t*15),{});smoke(x2,790,{n:7,h:300,w:24,c:'#4a3a6a',lean:-90});
     const nga=inCubic(nhip(u,.4,1.5));at(1560,866,nga*1.5);thoMay(0,0,1.5,{tay:[60,-230],mood:1,smile:-.5,open:nga*.8,c:NG});done();if(u>1.5)puff(1720,880,u-1.5,{r:360,c:'#cbb8d8',dur:1});for(let i=0;i<6;i++){const q=u-1.5-i*.05;if(q>0)trong(1560+(rand(i)-.3)*900*q,840-520*q*(.6+rand(i+3))+900*q*q,q*8+i,1,()=>dot(0,0,20,i%2?THEP2:MUC))}
     done();vignette(.32)}},
'mong-nhu-xu'(s){const b=s.at('Roll all')-.1,c=s.at('spread it around')-.1,d=s.at("it's one and a half")-.3,e=s.at('About like a coin')-.3,t=s.t;
  // chỗ lặng: ít vật, chuyển động chậm, không ai đứng bên cạnh
  if(t<c){const k=smooth((t-b)/(c-b+.2));bg('#0a0f3a','#141c5c');stars({n:150,seed:121,a:.8});glow(-200,540,1200,'#ff9a3d',.45);camera(960,lerp(520,540,smooth(t/b)),lerp(2.3,1.02,smooth(t/b)));const R=lerp(250,120,k);
     // Sao Thủy duỗi dần thành dải kim loại
     if(k>0){const w=2300*k,h=lerp(200,34,k);g.beginPath();for(let i=0;i<=40;i++)g.lineTo(960+w*i/40,540-h/2+26*sin(i*.25+t*.6)*k);for(let i=40;i>=0;i--)g.lineTo(960+w*i/40,540+h/2+26*sin(i*.25+t*.6)*k);g.closePath();fill(hgrad(960,1900,'#8a78a6','#c5d2ee','#eef4ff'));g.beginPath();for(let i=0;i<=40;i++)g.lineTo(960+w*i/40,540-h/2+26*sin(i*.25+t*.6)*k);pen('#ffffff',5)}
     saoThuy(960,540,R,{ang:PI,look:[-.5,.1],mood:.5,smile:-.05,xoay:-k*3});done();vignette(.42,'#05081f')}
  else if(t<d){const u=t-c,k=smooth(u/(d-c-.15));bg('#0a0f3a','#141c5c');stars({n:170,seed:122,a:.8});camera(960,540,1.12-.14*k);glow(960,540,900,'#ff9a3d',.5);const N=120,m=floor(N*k),dai=(tr)=>{for(let i=0;i<m;i++){const a=-PI*.5+i/N*TAU,a2=-PI*.5+(i+1.15)/N*TAU;if((sin((a+a2)/2)>0)!==tr)continue;const x=960+cos(a)*760,y=540+sin(a)*210,x2=960+cos(a2)*760,y2=540+sin(a2)*210,h=74;poly([[x,y-h],[x2,y2-h],[x2,y2+h],[x,y+h]],mix('#7d8fbf','#eef4ff',.5+.5*sin(a*2+t*.3)*(tr?1:.4)-(tr?0:.25)));line(x,y-h,x2,y2-h,'#ffffff',3)}};dai(false);mt(960,540,170,{ria:0,mat:0});dai(true);done();vignette(.42,'#05081f')}
  else{ // mép tấm kim loại, phóng cực gần; đồng xu dựng cạnh
     const u=t-d,v=t-e,k=smooth(u/1.6);bg('#0a0f3a','#1a2468');glow(1500,300,900,'#ff9a3d',.35);camera(960,560,lerp(1.18,1,k));for(let i=0;i<18;i++)mo(.3,()=>dot(rand(i)*1920,rand(i+4)*1000+20*sin(t*.4+i),3+5*rand(i+8),'#dfe8f7'));
     const hp=smooth((t-s.at('A whole planet'))/.8);if(hp>0)mo(hp*.8,()=>{g.save();g.setLineDash([16,20]);ring(1010,540,390,'#c4b2d2',5);g.restore();mo(.16,()=>dot(1010,540,390,'#a493b8'));for(let i=0;i<7;i++){const a=i*2.4;ring(1010+cos(a)*230,540+sin(a)*230,30+20*rand(i),'#c4b2d288',4)}});
     poly([[-300,520],[1180,520],[1330,470],[-300,470]],hgrad(-300,1330,'#7d8fbf','#c5d2ee','#ffffff'));box(-300,520,1480,86,'#8fa3cf');box(-300,520,1480,12,'#ffffff');poly([[1180,520],[1330,470],[1330,556],[1180,606]],'#5a6aa0');line(1180,520,1330,470,'#ffffff',5);softShadow(500,900,900,60,.35);
     const lx=-400+frac(u*.16)*2000;clip(()=>poly2([[-300,520],[1180,520],[1330,470],[-300,470]]),()=>poly([[lx,440],[lx+160,440],[lx+80,620],[lx-80,620]],'#ffffffaa'));const m=outCubic(nhip(u,.35,1.1));if(m>0){line(330,506,330,506-150*m,VG,8);line(330,620,330,620+150*m,VG,8);poly([[330,512],[306,466],[354,466]],VG);poly([[330,614],[306,660],[354,660]],VG)}
     if(m>.8)text(600,760,'1.5 mm',130,{c:KEM,w:900});
     if(v>0){const q=outCubic(v/.9);at(lerp(2300,1560,q),563,0);softShadow(0,300,60,14,.4);oval(66,0,150,290,'#a86a14');box(0,-290,66,580,'#a86a14');for(let i=-13;i<=13;i++){const y=i*21,x=150*sqrt(max(0,1-(y/290)**2));line(x+4,y,x+62,y,'#e8a92e',6)}oval(0,0,150,290,'#e8a92e');oval(-4,0,132,264,'#ffd35a');g.beginPath();g.ellipse(-4,0,104,218,0,0,TAU);pen('#d9921f',9);path('M-60 60Q-40-10 0-130Q36-10 50 60Q0 100-60 60Z','#e8a92e');done()}
     done();vignette(.45,'#05081f')}}
});

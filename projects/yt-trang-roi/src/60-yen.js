// ===== G. 42.000 km: MỌI THỨ ĐỨNG YÊN =====
KZ.enter({'cung-nhip':{type:'zoom',x:960,y:420,len:.8},'trieu-dung':{type:'push',dir:'up',len:.6},'nua-kia':{type:'wipe',dir:'right',len:.6},'o-lai-day':{type:'fade',len:.4,c:'#3a1050'},'dinh-doi':{type:'push',dir:'up',len:.6},'het-an-gian':{type:'flash',len:.35,c:'#ffd0e4'}});
// quả đồi có đỉnh nhọn dùng chung cho dinh-doi và hai-phia: y theo x
const doiY=x=>300+560*pow(clamp(abs(x-960)/900,0,1.6),1.35);
function venDoi(c,o=0,x0=-400,x1=2400){g.beginPath();g.moveTo(x0,1700);for(let x=x0;x<=x1;x+=30)g.lineTo(x,doiY(x)+o);g.lineTo(x1,1700);g.closePath();fill(c)}
function congTrinh(x,yb,w,h,c,o={}){const {lit=.6,seed=1}=o;box(x,yb-h,w,h+600,c,5);box(x+w*.74,yb-h,w*.26,h+600,dark(c,.24));const n=max(2,floor(w/44));for(let r=0;r<h/58-1;r++)for(let q=0;q<n;q++)box(x+14+q*(w-24)/n,yb-h+24+r*58,20,30,rand(seed+r*7+q*3)<lit?'#ffe07a':dark(c,.35),3)}
KZ.film({
'im-lang'(s){const q=s.on('something strange',2.6,.1,inOut),e=s.hit('Everything goes')+.1,y=640;const yen=1-q,A=118*yen;bg('#1c0f45');box(-400,-400,2800,1900,vgrad(-60,660,'#160b3c','#4a2380','#c8589a','#ffb39a'));stars({n:120,seed:251});
  camera(960,lerp(520,560,q),lerp(1.12,1,q),.035*sin(s.t*2.1)*yen);const M=[1010,330],R=300;trang(M[0],M[1],R,{quang:.8,toi:.3,ang:-2.3,khan:{huong:PI-.2,bay:.7*yen,dai:1.25},mat:{ngu:smooth(e/.6)>.5?1:0,look:[0,.8],lid:.3,smile:.5,brow:-.2}});
  for(let i=0;i<4;i++){g.save();fade(.75);cloud(260+i*480+20*s.t*(i%2?1:-1)*yen,470+60*rand(i),.6+.4*rand(i+2),i%2?'#d97aa8':'#a85a9e');g.restore()}
  const S=(x,k)=>y+A*k*(sin(x*.0075-s.t*2.4)+.55*sin(x*.017+s.t*3.1))+1.5*sin(x*.02+s.t);
  // mặt nước: khi lặng thì soi gương
  g.beginPath();g.moveTo(-300,1500);for(let x=-300;x<=2300;x+=26)g.lineTo(x,S(x,.45));g.lineTo(2300,1500);g.closePath();fill(vgrad(y-60,1150,'#8a4a9e','#3a2a80','#1a1450'));
  if(q>.35){g.save();fade((q-.35)*1.5);g.beginPath();g.rect(-400,y+3,2800,900);g.clip();g.translate(0,2*y);g.scale(1,-1);box(-400,-300,2800,y+300,vgrad(-60,660,'#1a0e48','#54298a','#c8589a','#ffb39a'));trang(M[0],M[1],R,{quang:.8,toi:.3,khan:{huong:PI-.2,bay:0,dai:1.25},mat:{ngu:1,smile:.5,brow:-.2}});for(let i=0;i<4;i++)cloud(260+i*480,470+60*rand(i),.6+.4*rand(i+2),i%2?'#d97aa8':'#a85a9e');g.restore();g.save();fade((q-.35)*.75);box(-400,y+3,2800,900,vgrad(y,1080,'#2a1a6a22','#1c1050cc'));for(let i=0;i<9;i++)box(200+i*190-60*rand(i),y+30+i*i*5,150+120*rand(i+3),3,'#ffe0f0aa',2);g.restore()}
  // sóng lớp trước, bọt
  if(yen>.02){for(const[k,o,c]of[[.8,120,'#4a3aa0'],[1.15,250,'#35297f']]){g.save();fade(min(1,yen*2.2));g.beginPath();g.moveTo(-300,1500);for(let x=-300;x<=2300;x+=26)g.lineTo(x,S(x+o*3,k)+o);g.lineTo(2300,1500);g.closePath();fill(c);g.beginPath();for(let x=-300;x<=2300;x+=26)g.lineTo(x,S(x+o*3,k)+o);pen('#e0d0ff',8);g.restore()}for(let i=0;i<26;i++){const u=frac(rand(i)+s.t*.7);g.save();fade((1-u)*yen);dot(rand(i+3)*1960-20,y+90-u*200+u*u*160,11*(1-u)+3,'#f2e6ff');g.restore()}}
  const bx=560,by=lerp(S(bx+360,.8)+120,y+56,q),a=atan2(S(bx+390,.8)-S(bx+330,.8),60)*yen;thuyen(bx,by,1.15,{rot:a,den:1});if(q>.5){g.save();fade((q-.5)*.7);at(bx,by+78,0,1.15,-1.15);thuyen(0,0,1,{den:1});done();g.restore()}
  if(e>.2)for(let i=0;i<3;i++){const u=(e-.2-i*.8)/2.6;if(u>0&&u<1){g.save();fade((1-u)*.6);g.beginPath();g.ellipse(bx,by+38,170+u*520,22+u*62,0,0,TAU);pen('#ffe0f0',4);g.restore()}}
  done();kmTag('42,000 km',1560,860,s.on('forty-two',.45,.1)*(1-s.on('something strange',.4,.0)),{size:92});vignette(.3)},
'cung-nhip'(s){const z=s.on('Seen from the ground',.9,.3,inOut),st=s.on('stops in the sky',.5,.2),th=-.5+s.t*TAU/5.2;
  if(z<1){khong(BANG.hong,{fx:960,fy:540,seed:261,chom:0,lua:0,n:0});
    // sao kéo vệt tròn quanh đôi bạn
    camera(960,540,lerp(1,1.7,z*z));for(let i=0;i<70;i++){const r=300+rand(i)*900,a=rand(i+9)*TAU-s.t*.12*0;g.save();fade(.25+.4*rand(i+4));ring(960,540,r,i%4?'#e8d0ff':'#ffd0a0',2+2.4*rand(i+2),a+th*.35,a+th*.35+.25+.35*rand(i+6));g.restore()}
    ring(960,540,470,'#ffffff44',5);const E=[960-cos(th)*40,540-sin(th)*40],M=[960+cos(th)*430,540+sin(th)*430];
    // một vệt bước nhảy trên quỹ đạo
    for(let i=0;i<26;i++){g.save();fade(.6*(1-i/26));dot(960+cos(th-i*.05)*430,540+sin(th-i*.05)*430,30*(1-i/28),i%2?'#ffb0d0':'#ffffff');g.restore()}
    dat(E[0],E[1],186,{cuc:1,lon:-th+.6,toc:0,nuoc:[th,.24],ang:-2.4,quang:.6});
    const p=k=>[E[0]+cos(th)*k,E[1]+sin(th)*k];for(const d of[-1,1]){const n=[-sin(th)*d*54,cos(th)*d*54],a=p(196),h=p(292),m=p(388);tayNuoc(a[0]+n[0],a[1]+n[1],p(250)[0]+n[0]*1.6,p(250)[1]+n[1]*1.6,h[0]+n[0]*.8,h[1]+n[1]*.8,30,17,{nam:1,giot:0,seed:d+2});tayBac(m[0]+n[0],m[1]+n[1],h[0]+n[0]*.8,h[1]+n[1]*.8,17,{bend:d})}
    trang(M[0],M[1],104,{khan:{huong:th-PI/2,bay:1,dai:1.6},quang:.7,mat:{look:[-cos(th),-sin(th)],smile:.95,blush:1,lid:.15,browy:.4}});at(E[0],E[1],0,1.35);khuonMat({da:'#2f8fe8',iris:'#1d1a5c',may:1,look:[cos(th),sin(th)],smile:.95,blush:1,lid:.05,browy:.5,open:.2+.1*sin(s.t*4)});done();
    for(let i=0;i<5;i++){const u=frac(s.t*.4+i/5),a=th+i*1.3;g.save();fade(sin(u*PI)*.9);const x=960+cos(a)*(560+60*u),y=540+sin(a)*(420+40*u);dot(x,y,12,'#ffd8e8');line(x+10,y,x+10,y-44,'#ffd8e8',6);curve(x+10,y-44,x+30,y-38,x+28,y-16,'#ffd8e8',6);g.restore()}done()}
  if(z>.4){g.save();fade(smooth((z-.4)/.4));const v=s.t-s.at('Seen from the ground'),dd=frac(v/3.2+.02),ng=clamp(.5+1.4*sin(dd*TAU));bg(mix('#130a38','#4fb8dc',ng));box(-300,-300,2600,1300,vgrad(-40,820,mix('#130a38','#4fb8dc',ng),mix('#4a2380','#a8e0e8',ng),mix('#c8589a','#ffe6c0',ng)));camera(lerp(1040,960,s.p),lerp(600,540,s.p),lerp(1.16,1.02,s.p));
    if(ng<.8)for(let i=0;i<46;i++){const r=150+rand(i)*1000,a=rand(i+9)*TAU+v*.5;g.save();fade((.8-ng)*(.4+.5*rand(i+4)));ring(300,330,r,i%4?'#ffffff':'#ffd8a0',3,a,a+.16);g.restore()}
    const sx=lerp(-250,2150,clamp(dd*2)),sy=560-420*sin(clamp(dd*2)*PI);if(dd<.5)sun(sx,sy,70);
    // Mặt Trăng đứng yên giữa trời, chỉ pha sáng quét qua
    trang(1010,270,226,{khan:{huong:.35,bay:.12,dai:1.3},quang:.7,toi:.65,ang:-PI+dd*TAU*.5,mat:{look:[-.55,.9],smile:.8,lid:.25,brow:-.1,shut:undefined}});
    hills(720,mix('#4a2a80','#6ac0a0',ng),{amp:50,seed:8,n:7});hills(820,mix('#33206a','#4aa588',ng),{amp:40,seed:12,n:8});hills(930,mix('#1f1450','#2f8a6a',ng),{amp:22,seed:15,n:8});tree(1560,960,1.7,{c:mix('#3a2a7a','#2f9f6a',ng),tr:'#3a1f4a',seed:3});
    folk(3,420,1000,1.35,{look:[.7,-.9],smile:.8,rh:[96,-206],pose:'stand'});folk(4,640,1010,1.05,{look:[.6,-.9],smile:.6,open:.2});
    if(st>0){g.save();fade(st);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;line(1010+cos(a)*278,270+sin(a)*250,1010+cos(a)*330,270+sin(a)*296,'#ffffff',10)}g.restore();shock(1010,270,s.hit('stops in the sky')+.15,{r:420,w:22})}done();g.restore()}vignette(.26)},
// máy đi dọc một tòa tháp: từ mặt phố dưới nước lên tới mặt nước
'trieu-dung'(s){const up=inOut((s.t-s.at('But it no longer')+.4)/(s.at('and there it stays')-s.at('But it no longer')+.2)),yS=-1500,cy=lerp(560,yS+140,up),n=s.on('four hundred',.5,.15);bg('#04142e');camera(960,cy,lerp(1.06,1,up)+.02*s.p,lerp(.02,0,up));
  box(-400,yS-900,2800,900,vgrad(yS-900,yS,'#2a1055','#8a3a8e','#ffa0a0'));g.save();g.translate(0,yS-540);stars({n:60,seed:271,a:.8});g.restore();trang(1500,yS-250,250,{khan:{huong:.3,bay:.05,dai:1.1},quang:.7,ang:2.4,toi:.35,mat:{look:[-.7,.8],lid:.3,smile:.6}});
  box(-400,yS,2800,3300,vgrad(yS,1100,'#2f9fc8','#146a9c','#0b3f74','#061f48'));for(let k=0;k<3;k++){g.save();g.translate(0,yS+k*640);lightShafts({n:6,c:'#bff6ff',a:.12-.03*k,y:0,h:900,seed:4+k});g.restore()}
  // thành phố dưới nước: hai lớp xa rồi tháp chính
  for(let i=0;i<9;i++)congTrinh(-160+i*250,1040,170,500+900*rand(i+3),'#1a5a8c',{seed:i,lit:.18});for(let i=0;i<7;i++)congTrinh(-120+i*330+(i>2?170:0),1060,200,320+520*rand(i+8),'#124a78',{seed:i+20,lit:.25});
  const X=760,w=250,top=yS-330;box(X,top+240,w,3400,'#e8708a',4);box(X+w*.7,top+240,w*.3,3400,'#a83e72');poly([[X-14,top+246],[X+w/2,top+40],[X+w+14,top+246]],'#ffb06a');poly([[X+w/2,top+40],[X+w+14,top+246],[X+w*.66,top+246]],'#d9784f');line(X+w/2,top+46,X+w/2,top-70,'#ffb06a',11);dot(X+w/2,top-76,13,frac(s.t)<.5?'#ff4060':'#ffd0d8');for(let r=0;r<42;r++)for(let q=0;q<4;q++)box(X+20+q*57,top+280+r*62,34,40,rand(r*5+q)<.5?'#ffe07a':'#7a2a5e',4);
  g.save();fade(.34);box(X-20,yS,w+40,3400,'#1a78a8');g.restore();
  // mặt phố: đèn, xe đậu, cây rong mới mọc; đàn cá qua lại giữa nhà
  box(-400,1010,2800,900,'#0a2a50');box(-400,1010,2800,14,'#2a5a8a');for(let i=0;i<7;i++){const x=60+i*310;line(x,1012,x,820,'#1c3f6e',12);path(`M${x-26} 824h52l-12-34h-28Z`,'#1c3f6e');glow(x,830,90,'#ffe07a',.35)}for(let i=0;i<4;i++){const x=180+i*470;box(x,952,170,46,THUNG[i+1],20);box(x+34,918,100,46,THUNG[i+1],18);box(x+46,926,34,28,'#a8e0f0',5);box(x+88,926,34,28,'#a8e0f0',5);dot(x+38,1000,19,'#061c3a');dot(x+134,1000,19,'#061c3a')}
  for(let i=0;i<30;i++){const y=1000-rand(i+1)*2350,d=i%2?1:-1,x=frac(rand(i)+d*s.t*.035*(1+i%3))*2300-190;fish(x,y,.42+.42*rand(i+4),{dir:d,c:['#ffd35e','#ff8a5a','#7fe0ff','#ff9ac0'][i%4],f:'#fff0d8',seed:i})}for(let i=0;i<46;i++){const u=frac(rand(i)+s.t*.05),y=1000-u*2450;g.save();fade(.6);ring(rand(i+3)*1960,y,6+13*rand(i+5),'#d6fbff',3);g.restore()}
  // thước chạy dọc tháp
  const rx=1150;line(rx,1010,rx,yS+8,'#fff4e6',12);for(let i=0;i<=40;i++)line(rx,1010-i*62.5,rx+(i%5?26:54),1010-i*62.5,'#fff4e6',i%5?5:9);
  g.save();fade(.6);for(let i=0;i<10;i++)box(-200+i*240+30*sin(s.t*.4+i),yS+22+i*7,150,5,'#e8ffff',3);g.restore();line(-400,yS,2400,yS,'#e8ffff',9);thuyen(430,yS+8,1.15,{den:1,rot:0});if(n>0){poly([[rx+60,yS],[rx+104,yS-34],[rx+104,yS+34]],'#c2264f');tag(rx+300,yS+150,'400 m',{p:n,size:130,b:'#c2264f'})}done();vignette(.32)},
'nua-kia'(s){const o=s.on('The other half',.8,.25,inOut),v=max(0,s.hit('The other half'));bg('#12083a');const d=lerp(0,-.0,o);camera(960,lerp(420,560,o),lerp(1.14,1,o),0);
  // nửa trên: bãi cỏ sáng trăng
  clip(()=>g.rect(-400,-400,2800,942),()=>{box(-400,-400,2800,1000,vgrad(-60,520,'#2a1468','#7a3a9e','#ff9ab0'));trang(960,190,232,{khan:{huong:.3,bay:.2,dai:1.2},quang:1,toi:.2,ang:2.4,mat:{look:[.3*sin(s.t),.9],lid:.3,smile:.7}});hills(440,'#5a3a9e',{amp:30,seed:5,n:7,base:700});for(const[x,i,k,D]of[[330,0,.78,1],[470,3,.7,1],[1420,2,.8,-1],[1560,1,.72,-1],[1250,4,.6,-1],[690,1,.58,1]])folk(i,x,540,k,{pose:i%2?'stand':'sit',dir:D,look:[.7,-.8],smile:.8});for(let i=0;i<6;i++)tree(60+i*370+40*rand(i),544,.4+.2*rand(i+2),{c:'#4a4ab0',tr:'#3a2070',seed:i})});
  // nửa dưới lộn ngược: trời trống
  g.save();g.beginPath();g.rect(-400,538,2800,1400);g.clip();g.translate(0,1080);g.scale(1,-1);box(-400,-500,2800,1060,vgrad(-160,520,'#050a24','#0d2050','#1c4a7a'));g.save();fade(.9);stars({n:90,seed:281,a:.8});g.restore();hills(470,'#0f2a50',{amp:26,seed:15,n:7,base:700});for(let i=0;i<5;i++)tree(120+i*420,544,.45+.2*rand(i+4),{c:'#123f5e',tr:'#0a2040',seed:i+3,kind:'pine'});
  // người với kính thiên văn quét tìm
  const a=-.75+.42*sin(v*1.5);const X=860;for(const q of[-1,0,1])line(X,440,X+q*46,540,'#2a4a78',9);at(X,432,a);box(-70,-20,190,40,'#e8a04a',8);box(110,-26,34,52,'#ffcf6a',6);box(-96,-13,32,26,'#a8602e',4);done();folk(1,700,542,1.02,{look:[.9,-.55+.3*sin(v*1.5)],smile:-.15,mood:.6,rh:[82,-108],lean:.06});
  g.save();fade(.55*(.6+.4*sin(s.t*2)));g.setLineDash([12,16]);ring(1240,180,130,'#8fb0e0',5);g.restore();g.restore();
  // đường chân trời chung: rìa Trái Đất
  box(-400,528,2800,24,'#0a0626');line(-400,528,2400,528,'#ffb0c8',5);line(-400,552,2400,552,'#3a70a8',5);done();vignette(.3)},
// hai khuôn mặt nghiêng rất gần, tay nước và tay bạc chụm thành hình tim
'o-lai-day'(s){const f=s.on('face to face',.8,.35,inOut),h=s.on('face to face',1.1,-.2,inOut),b=s.on('can we stay here',.5,.12);bg('#3a1050','#a03c80','#ffb090');for(let i=6;i>0;i--){g.save();fade(.11);dot(960,480,i*170+12*sin(s.t+i),'#ffe0c8');g.restore()}camera(960,lerp(560,540,s.p),lerp(1.2,1.03,smooth(s.t/3))+.03*s.p,.01*sin(s.t*.8));motes(34,{c:['#ffffff','#ffd8e4','#ffe7a0'],r:6,a:.7,dy:-.01});
  const ex=lerp(60,150,f),mx=lerp(1900,1745,f),n=5*sin(s.t*1.3);dat(ex,600+n,560,{nuoc:[-.02,.12],lon:-1.1,mx:.42,my:-.1,ms:.8,ang:-1.2,dem:.35,quang:.5,hat:[0,'#ffd0c0',.6],mat:{look:[.95,-.06],smile:.85,blush:1.3,lid:.22,brow:.2,browy:.3,shut:s.t>s.at('the two of you')&&frac(s.t/3)<.05?1:0}});
  trang(mx,570-n,430,{khan:{huong:.2,bay:.05,dai:1},quang:.6,ang:-1.9,toi:.3,mx:-.4,my:.02,ms:.85,mat:{look:[-.95,.05],smile:.8,blush:1.2,lid:.3,brow:.1}});
  // trái tim bằng hai cánh tay
  if(h>0){const c=[960,430-14*sin(s.t*2)],r=1+.03*sin(s.t*4);g.save();fade(h*.35);glow(c[0],c[1]+30,300,'#fff0c0',.8);g.restore();const L=k=>{const t=k*PI;return[-16*pow(sin(t),3),-(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))]},sc=11.5*r;for(const d of[1,-1]){const C=d>0?['#3aa5f5','#a9ecff','#2a7fd0']:['#cdc8ea','#ffffff','#9f98cc'];const m=floor(44*clamp(h*1.05));const pts=[];for(let i=44;i>=44-m;i--){const p=L(i/44);pts.push([c[0]+p[0]*sc*d,c[1]+p[1]*sc])}if(pts.length>2){smoothPts(pts,false);pen(C[2],50);smoothPts(pts,false);pen(C[0],42);smoothPts(pts.map(([x,y])=>[x-5,y-7]),false);pen(C[1],9);const e=pts[pts.length-1];dot(e[0],e[1],27,C[0])}
      // vai nối về thân
      const p0=[c[0],c[1]+17*sc];d>0?tayNuoc(ex+430,840,700,900,p0[0]-6,p0[1]-4,80,24,{tay:0,giot:.4}):(curve(mx-330,800,1290,880,p0[0]+6,p0[1]-4,C[2],58),curve(mx-330,800,1290,880,p0[0]+6,p0[1]-4,C[0],48))}}
  if(b>0)bong(960,140,'Can we stay here?',{p:b,size:80,ben:1,r:-.02});done();vignette(.22)},
'dinh-doi'(s){const no=s.on('the answer is no',.5,.1),r=s.on('A ball can rest',.8,.35,inOut),t2=s.on('but not for long',.6,.1),wob1=(.10+.5*t2)*sin(s.t*2.3)*(.4+.6*r),X=1080,Y0=250,by=Y0-70+abs(wob1)*14,bx=X+wob1*80;bg('#0a3a5a','#1f97a0','#c8f7d8');
  for(let i=5;i>0;i--){g.save();fade(.12);dot(X,220,i*200,'#eafff0');g.restore()}camera(lerp(960,X+10,r),lerp(560,300,r),lerp(1,2.05,r)-.12*t2,lerp(.03,-.03,s.p));
  for(let i=0;i<6;i++)cloud(frac(rand(i+3)+s.t*.012)*2500-260,120+rand(i+9)*430,.6+.6*rand(i),i%2?'#eafff6':'#bff0e4');
  // ngọn đồi nhìn từ chân: hai sườn cong vút, lối mòn ngoằn ngoèo
  peaks(820,'#2a8f98',{n:5,h:330,seed:7,snow:'#d8fff0'});const D=(w,c,dx=0)=>{g.beginPath();g.moveTo(X-1500*w,1300);g.bezierCurveTo(X-560*w,1040,X-150*w,560,X-26*w+dx,Y0);g.quadraticCurveTo(X,Y0-14,X+26*w+dx,Y0);g.bezierCurveTo(X+150*w,560,X+560*w,1040,X+1500*w,1300);g.closePath();fill(c)};
  D(1.12,'#1a7a6e');D(1,'#3fb47a');g.save();D(1,'#3fb47a');g.clip();g.beginPath();g.moveTo(X,Y0-20);g.bezierCurveTo(X+40,520,X-60,900,X+260,1400);g.lineTo(2600,1400);g.lineTo(2600,Y0-20);g.closePath();fill('#2a9470');
  g.beginPath();[[1080,262],[1112,330],[1040,410],[1160,510],[960,630],[1260,780],[760,960],[1400,1200]].forEach(([x,y],i,A)=>{if(!i)g.moveTo(x,y);else{const p=A[i-1];g.bezierCurveTo(p[0],(p[1]+y)/2,x,(p[1]+y)/2,x,y)}});pen('#ffe9b8',26);for(let i=0;i<30;i++){const y=420+rand(i)*640,x=X+(rand(i+5)-.5)*(y-200)*1.9;curve(x-14,y,x-8,y-20,x-18,y-32,'#a8f0b0',5);curve(x,y,x+4,y-22,x+16,y-32,'#a8f0b0',5);if(i%4===0)dot(x+4,y-38,8,['#ffd35e','#ff8fb0','#ffffff'][i%3])}g.restore();
  for(let i=0;i<8;i++){const y=[560,640,730,830,900,600,760,860][i],d=i%2?1:-1,x=X+d*(y-250)*(.34+.22*rand(i));tree(x,y,.24+.0007*(y-400),{c:i%3?'#1f8a6a':'#48c08a',tr:'#6a3a4a',seed:i,sway:.07,kind:i%3?'round':'pine'})}
  softShadow(bx,Y0-2,46,9,.4);trang(bx,by,70,{rot:wob1*1.3,quang:.7,khan:{huong:.12,bay:.7+.3*t2,dai:1.6},mat:{look:[wob1*1.6,.4],smile:lerp(.4,-.2,t2),open:.35*t2*abs(sin(s.t*2.3)),brow:.3+.7*max(no*(1-r),t2),browy:t2,lid:.1*(1-t2),r:20,gap:36}});
  // Đom chống một bên cho bóng khỏi lăn
  const Q=[bx-150,by-6];dom(Q[0],Q[1],.68,{dir:1,look:[.7,.1],mood:.8*max(t2,no*(1-r)),smile:.7-.8*max(t2,no*(1-r)),open:.4*t2,glow:.7,lh:[(bx-60-Q[0])/.68,(by+22-Q[1])/.68],rh:[(bx-62-Q[0])/.68,(by-22-Q[1])/.68]});
  for(let i=0;i<11;i++){const u=frac(s.t*.32+rand(i)),x=lerp(100,2100,u),y=90+rand(i+4)*560+30*sin(u*9);g.save();fade(.8*sin(u*PI));i%3?curve(x,y,x+60,y-20,x+150,y,'#ffffff',4):oval(x,y,12,6,i%2?'#ffd35e':'#ff9ac0',u*14);g.restore()}done();
  if(r<1){g.save();g.translate(0,r*500);leafy(-20,1100,1.5,.5,{a:'#0a3f55',b:'#127a70'});leafy(1960,1110,1.35,-.5,{a:'#0a3f55',b:'#127a70'});g.restore()}vignette(.22)},
// cắt ngang quả đồi: hai dốc hai màu, Trái Đất ngồi dưới chân dốc bên trái
'hai-phia'(s){const o=s.on('push the Moon',.7,.4,inOut),i1=s.on('A little closer',.8,.1,inOut),l=s.t<s.at('leans in')-.2?0:pow(clamp((s.t-s.at('leans in')+.2)/(s.d-s.at('leans in')-.1)),2),a=170*o*(1-i1)-150*i1*(1-.75*s.on('And tonight',.5,.0))*(l>0?1:1)-330*l;
  const bx=960+a,y0=doiY(bx),sl=atan2(doiY(bx+12)-doiY(bx-12),24),R=92,bX=bx+sin(sl)*R,bY=y0-cos(sl)*R;bg('#1c0b3a','#5a1f6a','#ff9a86');for(let i=5;i>0;i--){g.save();fade(.1);dot(1050,260,i*220,'#ffc0a8');g.restore()}stars({n:80,seed:291});
  camera(lerp(930,790,l),lerp(540,570,l),lerp(1.16,1.0,smooth(s.t/2))+.22*l,lerp(0,-.05,l));  // hai dốc
  venDoi('#7a2a6a',44);g.save();g.beginPath();g.rect(-600,-300,1560,2200);g.clip();venDoi('#5a4ac0',22);venDoi('#7a6af0');g.restore();g.save();g.beginPath();g.rect(960,-300,1700,2200);g.clip();venDoi('#d94a6a',22);venDoi('#ff7a86');g.restore();
  // mũi tên chìm trong sườn, sáng khi được nhắc tới
  for(let i=0;i<4;i++)for(const d of[-1,1]){const x=960+d*(260+i*170),y=doiY(x)+100,t=atan2(doiY(x+d*20)-doiY(x),d*20),on=d>0?o*(1-i1*.8):i1,pu=.5+.5*sin(s.t*6-i*1.1);g.save();fade(.2+.8*on*(.5+.5*pu));at(x,y,t);poly([[-60,-56],[40,0],[-60,56],[-24,0]],'#ffffff');done();g.restore()}
  line(960,doiY(960)-4,960,doiY(960)-150*(1-l),'#fff0e0',l<1?6:0.1);if(l<.9)poly([[960,doiY(960)-150],[1016,doiY(960)-128],[960,doiY(960)-106]],'#ffd35e');
  // vân dốc, mây và Trái Đất ngồi trước chân dốc
  for(const d of[-1,1])for(let k=1;k<5;k++){g.save();fade(.22);g.beginPath();for(let i=0;i<=26;i++){const x=960+d*(14+i*50);i?g.lineTo(x,doiY(x)+k*150):g.moveTo(x,doiY(x)+k*150)}pen('#ffffff',7);g.restore()}for(let i=0;i<5;i++)cloud([1330,1640,520,1800,1180][i]+14*sin(s.t*.6+i),[760,560,930,950,1000][i],[.8,.55,.7,.9,.6][i],i%2?'#ffd0c8':'#e8b8e0');
  dat(150,985,390,{nuoc:[-.6,.12+.05*sin(s.t*3)*i1+.16*l],mx:.12,my:-.34,ms:.9,quang:.5,mat:{look:[.8,-.85],open:.35*l+.15*o,browy:.6+.5*l,brow:.5,smile:lerp(.2,.4,l),lid:0}});
  // tay nước với lên từ Trái Đất khi trăng lăn vào
  if(l>0)tayNuoc(400,800,520,760,lerp(470,560,l),lerp(800,640,l),60,36,{seed:3,giot:1});
  if(l>0)for(let i=0;i<7;i++){const x=bx+60+i*44,yy=doiY(x);g.save();fade((1-i/7)*.7*min(1,l*4));dot(x,yy-16-10*rand(i),20*(1-i/9),'#ffd8e0');g.restore()}
  trang(bX,bY,R,{rot:a*.0045,quang:.7,khan:{huong:l>0?-.5:a>0?PI:0,bay:.5+.5*l,dai:1.6},mat:{look:[a>20&&l<=0?.9:-.9,.2],brow:.7,browy:.5,smile:lerp(.1,.7,l),open:.45*l,r:20,gap:36}});done();vignette(.28)},
'het-an-gian'(s){const k=clamp((s.t+.2)/s.d),th=2.6+s.t*(1.0+.17*s.t),r0=k=>lerp(640,300,k),C=[1010,560],r=r0(k),ti=.62;khong(BANG.man,{fx:C[0],fy:C[1],seed:301,lua:0,dx:s.t*20});const px=C[0]+cos(th)*r,py=C[1]+sin(th)*r*ti;camera(lerp(960,C[0]+cos(th)*r*.35,.8),lerp(540,C[1]+sin(th)*r*ti*.35,.8),lerp(1.0,1.36,k),lerp(-.06,.08,k));
  // đường xoắn vào, các vòng sẽ đi còn nét mờ
  for(let i=0;i<4;i++){g.save();fade(.18+.07*i);g.beginPath();g.ellipse(C[0],C[1],640-i*110,(640-i*110)*ti,0,0,TAU);pen('#ff9ac0',4);g.restore()}for(let i=0;i<46;i++){const u=i/46,rr=r+u*95,a=th-u*4.4;g.save();fade(.8*(1-u));dot(C[0]+cos(a)*rr,C[1]+sin(a)*rr*ti,24*(1-u)+3,i%2?'#ffd0e0':'#ff8ab0');g.restore()}
  // các mốc 1/2, 1/3, 1/4 của sợi chỉ cuộn lại rồi bay đi
  for(let i=0;i<5;i++){const q=clamp(s.t*.55-i*.12);if(q<1){at(lerp(300+i*330,1700+i*80,q*q),lerp(1010-30*i,-160,q),q*7);line(0,-44,0,44,'#ffd35e',12);line(-60,0,60,0,'#ffe3f0',8);done()}}
  const sau=sin(th)<0,ve=()=>trang(px,py,lerp(104,150,k)*(1+.14*sin(th)),{khan:{huong:th-PI/2,bay:1,dai:1.8},quang:.7,rot:.12*sin(s.t*3),mat:{look:[clamp((C[0]-px)/260,-1,1),clamp((C[1]-py)/200,-1,1)],open:.35,browy:1,brow:.7,smile:.1,lid:0,r:20,gap:36}});if(sau)ve();dat(C[0],C[1],206,{nuoc:[atan2(py-C[1],px-C[0]),.34+.1*k],lon:s.t*.6,quang:.6,mat:{look:[clamp((px-C[0])/300,-1,1),clamp((py-C[1])/200,-1,1)],browy:.9,brow:.6,open:.25,smile:.1}});if(!sau)ve();done();vignette(.3)}
});

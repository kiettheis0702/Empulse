// KẾT: thí nghiệm thạch đậu biếc trong bếp, tế bào, trả kiến về cỡ cũ, hai hành tinh, cái bóng to bằng voi.
const XANHT='#3d5be8',HONGT='#ff5fa8';
// khối thạch trong: vỏ hồng dày d (đơn vị px cạnh), lõi xanh
function thach(x,y,a,o={}){const {d=0,face=0,rot=0,look=[.3,0],smile=.8,mood=0,open=0,sq=0}=o;at(x,y,rot,1+sq*.5,1-sq);const c=mix(XANHT,HONGT,clamp(d/a*7));khoi(0,0,a,{c,t1:lite(c,.28),hat:0});const b=a-2*d;if(d>0&&b>a*.05){g.save();fade(.92);khoi(0,-a+b,b,{c:XANHT,t1:lite(XANHT,.2),hat:0});g.restore()}
  poly([[-a*.78,-a*.52-a*.36],[-a*.66,-a*.45-a*.36],[-a*.66,-a*.5],[-a*.78,-a*.57]],'#ffffff66');oval(0,-a*1.62,a*.3,a*.08,'#ffffff55');if(face){eyes(0,-a*.72,a*.085,{gap:3.2,look,mood});mouth(0,-a*.5,a*.2,{smile,open})}done()}
function hoaDau(x,y,s,r=0){at(x,y,r,s);path('M0 0C-60-20-80-90-30-120C0-134 0-134 30-120C80-90 60-20 0 0Z','#4b4fe0');path('M0-6C-34-20-46-66-18-88C0-96 0-96 18-88C46-66 34-20 0-6Z','#7f86ff');path('M0-8C-14-24-16-46 0-58C16-46 14-24 0-8Z','#fff3a8');done()}
function bep(o={}){const {y=760}=o;stamp('bep-nang',-240,-140,2400,1360,()=>{g.translate(240,140);g.fillStyle=vgrad(-140,y,'#bff5ea','#e8fff2');g.fillRect(-240,-140,2400,1400);for(let i=0;i<17;i++)for(let j=0;j<7;j++)box(-240+i*146,-140+j*146,138,138,(i+j)%2?'#a4ecdf':'#c9f7ec',10);
    // cửa sổ, nắng, chậu cây
    khoiTo(rr2(700,20,560,420,18),'#fff',14);box(724,44,512,372,'#7fdcff');clip(()=>g.rect(724,44,512,372),()=>{sun(1130,130,60,{halo:1.8});hills(330,'#7fd86a',{amp:26,seed:3});tree(820,410,.8)});box(970,44,20,372,'#fff');box(680,430,600,30,'#ff9a5c',8);for(let i=0;i<5;i++){curve(740+i*110,430,730+i*110,380,750+i*110,350,'#2fa56a',7);hoaDau(750+i*110,362,.42,.3*sin(i*3))}
    // kệ và tủ
    box(90,250,430,22,'#ff9a5c',6);for(const[X,c,h]of[[130,HONG,90],[230,'#8f6bff',120],[330,VANG,76],[430,NGOC,104]]){khoiTo(rr2(X,250-h,74,h,14),c,10);box(X+8,250-h-14,58,20,dark(c,.3),6)}
    khoiTo(rr2(1420,-60,440,430,14),HONG,18);box(1444,-60,190,406,'#ff86ac',8);box(1650,-60,190,406,'#ff86ac',8);dot(1618,170,12,VANG);dot(1668,170,12,VANG);g.save();fade(.22);poly([[760,440],[1240,440],[1500,1000],[420,1000]],'#fff6b0');g.restore()})}
function quay(y=760){box(-240,y,2400,30,'#fff6e2',6);box(-240,y+30,2400,600,'#ff9a5c');for(let i=0;i<9;i++){khoiTo(rr2(-200+i*270,y+60,250,420,14),'#ffb27a',10);dot(-75+i*270,y+110,13,'#fff6e2')}g.fillStyle=vgrad(y+30,y+80,'#24104f44','#24104f00');g.fillRect(-240,y+30,2400,60)}
const dia=(x,y,a)=>{softShadow(x,y+14,a*1.15,a*.22,.35);khoiTo(el2(x,y,a,a*.24),'#ffffff',8);oval(x,y-3,a*.74,a*.15,'#dff1f5')};
function dao(x,y,r,s=1){at(x,y,r,s);path('M0 0L300-20Q330-60 300-76L0-70Z','#eaf4fb');path('M0 0L300-20Q316-34 316-46L0-34Z','#b9cbe0');khoiTo(rr2(-170,-78,180,56,22),'#5b2a86',10);done()}

KZ.enter({'bep-thach':{type:'wipe',dir:'left',len:.6},'ngam-chanh':{type:'push',dir:'down',len:.55},'cat-doi':{type:'wipe',dir:'right',len:.55},'te-bao':{type:'zoom',x:420,y:560,len:.75},'tra-kien':{type:'iris',x:960,y:560,len:.7},'hai-hanh-tinh':{type:'iris',x:560,y:560,len:.6},ket:{type:'wipe',dir:'up',len:.6}});
KZ.film({
'bep-thach'(s){const nau=s.on('Nấu thạch',.6,.4),ng=s.on('để nguội',.7,.1,inOut),c=s.hit('cắt ba khối'),h=[s.hit('một phân'),s.hit('hai phân'),s.hit('ba phân')],z=s.on('cắt ba khối',.9,.0,inOut),mo=1-s.on('Cái này thử',.8,.25,inOut),hoa=s.hit('nhớ rủ');
  camera(lerp(lerp(960,1400,mo),960,z),lerp(lerp(540,600,mo),700,z),lerp(lerp(1,1.9,mo),1.3,z));bep();
  // mẹ và Tí sau quầy
  const cat=clamp((c+.7)/1.1),ck=cat>0&&cat<1?abs(sin(cat*PI*3)):0,rot=nau>0&&ng<.5?1:0,mx=560;const S=2.3,tay=c>.75?[70,-70]:ng>.5?[112-10*cat*4,-120-46*ck]:[104,-190-26*nau];
  folk(2,mx,1010,S,{look:rot||cat>0?[.7,.5]:[.8,-.1],smile:.9,open:s.t<2.4?.35*abs(sin(s.t*7)):.1,rh:tay,lh:ng>.5?[-20,-110]:[-64,-60],hat(){path('M-46-100Q0-84 46-100L50 0H-50Z','#fff')},hold(){if(ng>.5&&c>.75)return;if(ng<=.5){at(16,-6,-.05+.62*nau,.5);khoiTo('M-70-60H70L58 60H-58Z',HONG,12);path('M60-50L130-92L142-74L68-8Z',HONGD);g.beginPath();g.ellipse(-76,-4,34,42,0,1.2,5);pen(HONGD,16);oval(0,-60,70,14,'#2b45c8');done()}else dao(4,2,.12-.1*ck,.42)}});
  ti(lerp(1420,1560,z),1080,1.36,{look:mo>.5?[-.55,-.75]:c>-.5?[-.7,.2]:[-.8,.05],open:mo>.5?.15:.25+.4*bump(c,-.2,.2,1,1.6),smile:mo>.5?.3:1,mood:mo>.5?.5:0,lh:mo>.4?[-112,-236]:hoa>-.6&&hoa<1.6?[-120,-230+30*sin(s.t*9)]:[-120,-150],rh:c>0?[74,-240]:[96,-120]});quay();
  if(mo>.02){at(1420-150,1080-124-356,.12*sin(s.t*2.4),1.15*mo);for(const[i,X,Y]of[[0,-34,0],[1,34,0],[2,0,-34]])khoiTo(rr2(X-32,Y-16,64,32,9),['#ef3355','#e02a4c','#f84a66'][i],6);done();text(1420+190,440,'?',130*mo+1,{c:HONGD,w:900,qa:false})}
  // hoa bay từ quầy vào ấm
  if(hoa>-.3&&nau<.2)for(let i=0;i<5;i++){const u=clamp((hoa+.3-i*.22)/.8);if(u>0&&u<1)hoaDau(lerp(180+i*60,mx+S*116,u),lerp(760,1010-S*228,u)-230*sin(u*PI),.62*(1-.3*u),u*6+i)}
  // hoa, chanh trên quầy
  for(let i=0;i<4;i++)if(hoa<-.3+i*.22+.02)hoaDau(170+i*64,770+8*(i%2),.62,-1+i*.7);for(const[X,Y]of[[1660,752],[1740,764]]){khoiTo(el2(X,Y-34,50,40),'#ffe04a',10);path(`M${X+46} ${Y-38}l22 -8l-10 22z`,'#e8b52a')}
  // khuôn và dòng nước xanh
  const full=clamp((s.hit('Nấu thạch')+.0)/2),kx=1010,ky=764;if(z<1){g.save();fade(1-z*1.2);softShadow(kx,ky+6,190,16,.35);khoiTo(rr2(kx-180,ky-110,360,110,18),'#ffffffcc',10);const hh=88*full;box(kx-166,ky-10-hh,332,hh,'#3d5be8',8);if(full>0)oval(kx,ky-10-hh,164,10,'#7f93ff');for(let i=0;i<3;i++){const u=frac(s.t*.6+i/3);fade(1);if(full>.2&&ng<.6){g.save();fade(.55*sin(u*PI));curve(kx-90+i*90,ky-130,kx-120+i*90+20*sin(s.t*2+i),ky-190-60*u,kx-84+i*90,ky-240-90*u,'#fff',14);g.restore()}}g.restore()}
  if(nau>.5&&ng<.3&&full<1){const x0=mx+S*150,y0=1010-S*222;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(kx-60,y0+10,kx-40,ky-20);pen('#5b78ff',22);g.beginPath();g.moveTo(x0-3,y0-3);g.quadraticCurveTo(kx-66,y0+8,kx-46,ky-30);pen('#a9b7ff',7)}
  // khối lớn rồi ba khối nhảy ra
  if(z>0){const X=[660,890,1190],A=[56,112,168];if(c<.9){g.save();fade(z*(1-clamp((c-.35)/.4)));thach(1010,800,170,{sq:.06*ck});for(let i=0;i<3;i++)if(cat>i/3)line(930+i*60,560+i*8,930+i*60,740+i*14,'#ffffffcc',5);g.restore()}
    for(let i=0;i<3;i++){const t0=c-.25-i*.12,u=clamp(t0/.5);if(u<=0)continue;const x=lerp(1010,X[i],u),y=lerp(790,846,u)-190*sin(u*PI);dia(X[i],846,A[i]*1.25);const hq=h[i]>0?h[i]:9;thach(x,y+(-46*sin(clamp(hq/.4)*PI)),A[i],{face:1,sq:u>=1?.12*exp(-(t0-.5)*7)*cos((t0-.5)*22):-.08,look:[[.6,-.2],[0,-.1],[-.6,.1]][i],smile:.9,open:hq<1?.4:0})}
    for(let i=0;i<3;i++)tag(X[i],934,['1 phân','2 phân','3 phân'][i],{p:s.on(['một phân','hai phân','ba phân'][i],.35,.1),size:48,b:[HONG,NGOCD,'#3d3fb8'][i]})}
  done()},

'ngam-chanh'(s){const a=s.hit('Thả cả ba'),v=s.on('rồi vớt ra',1,.1,inOut),t2=s.on('Chua ngấm tới đâu',.8,.2,inOut),xuong=clamp((a+.15)/.9),ng=clamp((s.t-s.at('Thả cả ba')-.6)/max(.5,s.d-1-s.at('Thả cả ba')-.6));
  bg('#0b7f86','#13a79a','#7fe0a8');for(let i=0;i<7;i++){at(130+i*290,130+70*(i%2),s.t*.1+i,1);fade(.22);dot(0,0,96,'#fff28a');for(let q=0;q<8;q++)poly([[0,0],[78*cos(q*PI/4+.08),78*sin(q*PI/4+.08)],[78*cos(q*PI/4+.7),78*sin(q*PI/4+.7)]],'#fffbd0');done()}
  camera(lerp(960,905,t2),lerp(540,345,t2),lerp(lerp(1.08,1,smooth(s.t/1.5)),1.42,t2));box(-200,950,2400,400,'#0a5a66');box(-200,950,2400,16,'#2fc0b0');softShadow(960,968,700,40,.45);
  // tô kính nhìn ngang: nửa sau
  const mat=430;const to='M250 330C250 700 420 950 700 950H1220C1500 950 1670 700 1670 330Z';g.save();fade(.28);ve(to,'#eaffff');g.restore();g.save();g.clip(new Path2D(to));box(0,mat,1920,700,vgrad(mat,960,'#fff59a','#ffe04a'));for(let i=0;i<22;i++){const u=frac(rand(i)+s.t*.16*(.6+rand(i*3)));ring(330+rand(i*5)*1260,960-u*510,6+10*rand(i+4),'#ffffffaa',4)}g.beginPath();g.moveTo(0,mat);for(let x=0;x<=1920;x+=40)g.lineTo(x,mat+9*sin(x*.014+s.t*4)+18*exp(-max(0,a-.4)*2)*sin(x*.03-s.t*14)*(a>.3?1:0));g.lineTo(1920,mat+26);g.lineTo(0,mat+26);fill('#fffbd0');g.restore();
  // rổ lưới do người lớn cầm: ba khối cùng xuống, cùng lên
  const nang=s.on('rồi vớt ra',1,.1,inOut)*(1-t2),yR=lerp(lerp(150,850,xuong<1?inOut(xuong):1),420,v),X=[560,860,1250],A=[60,120,180],d=30*ng*(v<1?1:1);at(0,yR,.006*sin(s.t*3));
  for(let i=0;i<9;i++)line(400+i*130,-24,430+i*122,16,'#dfeef5',7);line(400,-24,1480,-24,'#8fb3c4',9);
  X.forEach((x,i)=>{const lac=.05*sin(s.t*5+i)*(xuong<1||(v>0&&v<1)?1:.3);thach(x,0,A[i],{d:min(d,A[i]*.42),face:1,rot:lac,look:v>.5?[0,-.3]:[.1,.6*(1-xuong)],smile:xuong<.8?-.2:.9,open:xuong<.9?.6:.15,mood:xuong<.8?.8:0})});
  line(380,10,1500,10,'#eaf6fb',16);line(380,10,300,-640,'#eaf6fb',12);line(1500,10,1580,-640,'#eaf6fb',12);done();
  // giọt chanh nhỏ xuống khi vớt lên
  if(v>.4)for(let i=0;i<9;i++){const u=frac(s.t*.9+rand(i));if(yR+u*300<mat+6||1){g.save();fade(1-u);path(`M${520+i*100} ${yR+20+u*170}q12 22 0 32q-12-10 0-32z`,'#ffe04a');g.restore()}}
  if(a>.55&&a<1.6)for(const x of X){for(let i=0;i<8;i++){const u=(a-.55)/1,dx=(i-3.5)*34*u*2;dot(x+dx,mat-260*sin(u*PI)*(.5+.6*rand(i+x)),11*(1-u)+3,'#fff59a')}}
  g.save();fade(.5);g.beginPath();g.moveTo(300,420);g.quadraticCurveTo(330,760,560,900);pen('#fff',20);g.restore();g.stroke(new Path2D(to));oval(960,330,712,26,'#ffffff2a');done();
  // nửa quả chanh ở tiền cảnh
  at(1800,1040,.2+.03*sin(s.t*2),1.5);dot(0,0,150,'#e8b52a');dot(0,-6,138,'#fff7b8');for(let q=0;q<9;q++)poly([[0,-6],[120*cos(q*TAU/9+.06),-6+120*sin(q*TAU/9+.06)],[120*cos(q*TAU/9+.6),-6+120*sin(q*TAU/9+.6)]],'#ffe04a');done()},

'cat-doi'(s){const a=s.hit('Cắt đôi'),b=s.on('Cùng ngần ấy',.7,.0),n=s.hit('Nhưng khối càng nhỏ'),z=s.on('Khối càng to',1.1,.25,inOut),lx=s.hit('lõi càng xa');bg('#3a1a6e','#5b2a9c');for(let i=0;i<14;i++)for(let j=0;j<8;j++)if((i+j)%2)box(i*150-60,j*150-60,150,150,'#ffffff0c');
  const P=[340,720,1320],A=[165,330,495],D=58,cy=525;camera(lerp(960,1320,z),lerp(540,525,z),lerp(lerp(1.1,1,smooth(s.t/1.4)),1.75,z));
  at(960,560,-.01);softShadow(0,440,900,60,.4);khoiTo(rr2(-850,-430,1700,880,60),'#e8a05a',26);for(let i=0;i<9;i++)curve(-810,-350+i*90,-200,-380+i*96+24*sin(i*2),810,-340+i*90,'#d68b45',7);dot(770,-360,34,'#3a1a6e');done();
  const mo=outBack(clamp((a-.05)/.5));P.forEach((x,i)=>{const w=A[i],k=mo;softShadow(x,cy+w/2+16,w*.7,18,.3);
    // nửa kia lật ra sau
    if(k<1){thach(x,cy+w*.62,w*.62,{d:D*.62*.8});}
    if(k>0){at(x,cy,.05*(1-k),lerp(.4,1,k),k);khoiTo(rr2(-w/2+16,-w/2+18,w,w,16),dark(HONGT,.35),4);khoiTo(rr2(-w/2,-w/2,w,w,16),HONGT,10);g.save();for(let q=0;q<4;q++){g.beginPath();g.roundRect(-w/2+D*q/4+6,-w/2+D*q/4+6,w-D*q/2-12,w-D*q/2-12,12);pen('#ff9cc9',3)}g.restore();const c=w-2*D;if(z<1)for(let q=0;q<2;q++){const u=frac(s.t*.55+q/2),e=D*u;g.save();fade(b*(1-z)*sin(u*PI)*.9);g.beginPath();g.roundRect(-w/2+e,-w/2+e,w-2*e,w-2*e,14);pen('#fff',7);g.restore()}khoiTo(rr2(-c/2,-c/2,c,c,min(14,c*.2)),XANHT,8);if(i>0){eyes(0,-c*.08,c*.075,{gap:3.2,look:i===2&&z>.3?[.9*sin(s.t*1.6),-.3]:[-.5,0],mood:i===2?.9:.5});mouth(0,c*.17,c*.2,{smile:i===2?-.8:-.1})}else{eyes(0,-8,11,{gap:2.6,look:[.4,-.2]});mouth(0,24,22,{smile:1,open:n>0?.6:0})}done();if(i===0&&n>0){for(let q=0;q<6;q++)spark(x+120*cos(q*TAU/6+s.t),cy+120*sin(q*TAU/6+s.t),18*(.6+.4*sin(s.t*6+q)),'#fff')}}});
  // lưỡi dao quét
  if(a>-.35&&a<.4){const u=clamp((a+.35)/.6);dao(lerp(-300,2100,u),lerp(400,620,u),.1,2);line(120,cy,lerp(-100,1900,u),cy,'#ffffffcc',8)}
  // vạch đo bề dày viền: bằng nhau
  if(b>0&&z<1){const t0=(s.t-s.at('Cùng ngần ấy'))/max(.5,s.at('Nhưng khối càng nhỏ')-s.at('Cùng ngần ấy')-.5)*3,ho=clamp(t0,0,2.999),i=min(2,floor(ho)),u=smooth((ho-i)/.35),X=i?lerp(P[i-1]-A[i-1]/2,P[i]-A[i]/2,u):P[0]-A[0]/2,Y=(i?lerp(cy+A[i-1]*.0,cy,u):cy)+A[i]*.32-(i?170*sin(u*PI):0);g.save();fade(b*(1-z));at(X+D/2,Y);khoiTo(rr2(-D/2,-34,D,68,8),VANG,8);for(let q=1;q<4;q++)line(-D/2+q*D/4,-34,-D/2+q*D/4,-14,MUC,4);eyes(0,6,6,{gap:2.8,look:[0,-.4]});mouth(0,20,12,{smile:1});done();g.restore();for(let q=0;q<3;q++)if(t0>q+.4||(q===0&&t0>.2))ring(P[q]-A[q]/2+D/2,cy-A[q]/2-40,22,'#fff',6),line(P[q]-A[q]/2+D/2-10,cy-A[q]/2-40,P[q]-A[q]/2+D/2-2,cy-A[q]/2-31,'#fff',6),line(P[q]-A[q]/2+D/2-2,cy-A[q]/2-31,P[q]-A[q]/2+D/2+12,cy-A[q]/2-50,'#fff',6)}tag(880,195,'ngấm sâu như nhau',{p:b*(1-clamp((n+.2)/.3)),size:58,b:HONGD});
  // phần đã ngấm: thanh theo thể tích
  const f=s.on('Nhưng khối càng nhỏ',1.1,-.1);if(f>0&&z<1){g.save();fade(1-z);[.98,.73,.55].forEach((r,i)=>{const x=P[i]-120;box(x,850,240,50,XANHT,25);box(x,850,max(50,240*r*f),50,HONGT,25);g.beginPath();g.roundRect(x,850,240,50,25);pen('#fff',6)});g.restore()}
  // chua đi bộ vào lõi khối to: đuối dần
  if(z>.2)for(let i=0;i<10;i++){const sd=i%4,u=clamp((lx+1.2)/2.4-rand(i)*.25),dd=lerp(-10,D+4,u),off=(rand(i*3)-.5)*380,W2=247;const X=1320+(sd===0?-W2+dd:sd===1?W2-dd:off),Y=cy+(sd===2?-W2+dd:sd===3?W2-dd:off);dot(X,Y,13,'#ffe04a');eyes(X,Y-2,4,{gap:2.6,look:[0,0],mood:.6});mouth(X,Y+6,7,{smile:-.3,open:.4})}done()},

'te-bao'(s){const m=smooth((s.t-.35)/1.3),o=s.on('Nhỏ để',1.6,.7,inOut);bg('#4a0f5e','#8a1f74','#d8466f');motes(26,{c:'#ffb8d8'});camera(lerp(960,960,o),540,lerp(1.5,1,o));
  const R=150,ds=[];for(let r=-2;r<=2;r++)for(let i=-4;i<=4;i++)ds.push([960+i*R*1.76+(abs(r)%2)*R*.88,520+r*R*1.52,r*10+i]);
  // mạch máu nhỏ chạy dưới cùng, đưa oxy tới
  const tb=(x,y,r,i,sq,k)=>{const n=40,pts=[];for(let q=0;q<n;q++){const a=q/n*TAU,C=cos(a),S=sin(a),p=lerp(8,2.4,sq),rr=pow(pow(abs(C),p)+pow(abs(S),p),-1/p)*r*(1+.02*sin(a*3+s.t*3+i)*sq);pts.push([x+C*rr,y+S*rr])}smoothPts(pts);g.save();const c=mix(HONGT,['#ff9ab0','#ffa98a','#ff86b4'][abs(i)%3],sq);fill(dark(c,.24));g.clip();const p2=pts.map(([a,b])=>[x+(a-x)*.94-r*.05,y+(b-y)*.94-r*.06]);smoothPts(p2);fill(c);oval(x-r*.4,y-r*.6,r*.3,r*.12,'#ffffff66',-.4);g.restore();const nr=lerp(r*.62,r*.34,sq);at(x+r*.1*sq,y+r*.3*sq,0,1);khoiTo(rr2(-nr,-nr*.9,nr*2,nr*1.8,lerp(10,nr*.9,sq)),mix(XANHT,'#7a3fc0',sq),8);done()};
  const chuyen=o>.6?s.t:0;ds.forEach(([x,y,i])=>{const giua=x===960&&y===520,dd=hypot(x-960,y-520)/900,k=giua?1:outBack(clamp((o-dd*.6)/.4));if(k<=0)return;tb(x,y,R*.92*k*(giua?lerp(1.25,1,o):1),i,giua?m:1,k);if(k>.7){eyes(x-6,y-R*.3,R*.11,{gap:3,look:giua&&o<.4?[.2,.1]:[.7*cos(s.t*1.5+i),.4*sin(s.t*1.2+i)],shut:blink(s.t,i)});mouth(x-6,y-R*.04,R*.26,{smile:1,open:.2+.25*sin(s.t*3+i)})}});
  // hạt oxy chuyền tay
  if(o>.5)for(let r=-2;r<=2;r++)for(let q=0;q<3;q++){const L=9,u=((s.t*1.15+q*3+r*.7)%L+L)%L,i=floor(u),fz=smooth(u-i),x=960+(i+fz-4.5)*R*1.76+(abs(r)%2)*R*.88,y=520+r*R*1.52+R*.62-70*sin(fz*PI);g.save();fade((o-.5)*2);glow(x,y,60,'#fff0b0',.6);dot(x-13,y,20,'#fff');dot(x+13,y,20,'#fff');dot(x-13,y,14,'#ff3b4f');dot(x+13,y,14,'#ff3b4f');g.restore()}
  if(o<.5)for(let i=0;i<8;i++){const u=frac(s.t*.45+i/8),a=i*TAU/8,rr=lerp(420,70,u);g.save();fade(sin(u*PI)*(1-o*2));const x=960+cos(a)*rr,y=520+sin(a)*rr*.9;dot(x-11,y,17,'#fff');dot(x+11,y,17,'#fff');dot(x-11,y,12,'#ff3b4f');dot(x+11,y,12,'#ff3b4f');g.restore()}done();vignette(.25,'#2a0636')},

'tra-kien'(s){const c=s.hit('cỡ cũ'),k=s.on('cỡ cũ',.9,.3,inOut),d=s.hit('không khí đặc'),n=s.hit('nước dính'),f=s.hit('còn ngã');bg('#122a78','#2a4fb0','#5f8fe0');
  const fl=smooth((s.t-s.at('cỡ cũ')-.3)/1.6);camera(lerp(960,1010,fl),lerp(540,560,fl),lerp(1,1.1,fl));
  // phòng nhìn từ sàn: cửa sổ trăng xa, chân bàn, máy như tháp
  for(let i=0;i<9;i++)box(-160+i*260,-100,12,900,'#1d3a90');dot(1500,200,170,'#0d1f5c');dot(1500,200,148,'#8fb8ff');dot(1540,170,56,'#fff6d0');box(1492,40,16,320,'#0d1f5c');box(1340,192,320,16,'#0d1f5c');for(const X of[1130,1790]){khoiTo(rr2(X,-100,70,880,8),'#0f2468',12)}box(1040,-100,900,120,'#0f2468');
  box(-200,780,2400,500,'#1b2f7a');for(let i=-9;i<=9;i++)poly([[960+i*170,780],[960+i*170+84,780],[960+i*640+310,1260],[960+i*640,1260]],'#24409a');box(-200,780,2400,12,'#7fb0ff');
  // máy cao như tháp
  at(330,800,0,1.5);khoiTo(rr2(-330,-760,250,760,26),'#13a893',22);for(let i=0;i<7;i++){dot(-290,-700+i*96,15,frac(s.t+i/7)<.5?'#fff3a8':'#ff9a2e');box(-250,-712+i*96,140,22,'#0a6470',8)}curve(-200,-760,-120,-980,130,-900,'#0a6470',60);curve(-200,-760,-120,-980,130,-900,'#13a893',40);done();khoiTo('M120 700V800Q120 850 560 860Q1000 850 1000 800V700Z',HONG,22);oval(560,700,440,70,'#ff8db1');oval(560,696,400,56,HONGD);for(let i=0;i<9;i++){const a=PI*(i+.5)/9;dot(560-cos(a)*424,752+sin(a)*52,17,frac(s.t*1.4+i/9)<.5?'#fff3a8':'#ffb52e')}
  const bm=1-smooth((c-.7)/.5);if(bm>0){poly([[430,-60],[690,-60],[940,700],[180,700]],vgrad(0,700,alpha('#fff4a3',.75*bm),alpha('#fff4a3',.2*bm)));for(let i=0;i<5;i++){const u=frac(i/5+s.t*1.4);g.save();fade(bm*(1-u));g.beginPath();g.ellipse(560,lerp(0,690,u),lerp(150,370,u),lerp(26,56,u),0,0,TAU);pen('#fff',8);g.restore()}}
  // hạt bụi trôi như bóng bay
  for(let i=0;i<11;i++){const z=.5+.9*rand(i),x=((rand(i*3)*2200+s.t*26*z)%2200)-120,y=130+rand(i*5)*560+30*sin(s.t*.8+i),r=(30+34*rand(i+2))*z*lerp(.45,1,fl);g.save();fade(.9);const cc=['#b9c4ea','#d9c2e6','#cfd8e8'][i%3];fade(.8);for(let q=0;q<4;q++){const a=q*1.7+i;dot(x+cos(a)*r*.42,y+sin(a)*r*.3,r*(.5+.2*rand(q+i)),mix(cc,'#8fa0d8',q*.12))}for(let q=0;q<5;q++){const a=q*1.31+i*2,w=r*(.7+.5*rand(q*3+i));curve(x-cos(a)*w,y-sin(a)*w*.7,x+cos(a+1.6)*w*1.1,y+sin(a+1.6)*w,x+cos(a+.4)*w*1.25,y+sin(a+.4)*w,q%2?'#eef2ff':'#7f90cc',3.5)}g.restore()}
  // giọt nước tròn cạnh kiến
  const wx=1370,wy=990;giot(wx,wy,165,{w:.02+.05*bump(n,-.1,.1,.6,1.6),c:'#4fd3ff',trong(){eyes(wx-20,wy-170,20,{gap:3,look:[-.7,.1]});mouth(wx-20,wy-120,44,{smile:.8})}});
  // kiến: to rồi nhỏ, bơi trong không khí, chạm nước, ngã
  const K=lerp(1.35,.62,k),air=clamp((s.t-s.at('cỡ cũ')-.7)/max(.6,s.at('nước dính')-s.at('cỡ cũ')-.9)),x0=560,x1=1080,land=air>=1;
  if(f<-.35){const x=lerp(x0,x1,smooth(air)),y=air<=0?694:lerp(694,1000,air*air*.35+air*.65)-190*sin(air*PI)*(1-air*.4);if(!land&&air>0){for(let i=0;i<4;i++){g.save();fade(.5);const u=frac(s.t*.8+i/4);curve(x-130+i*80,y-160-60*u,x-150+i*80+30*sin(s.t*4+i),y-220-60*u,x-120+i*80,y-280-60*u,'#dfe9ff',8);g.restore()}}
    const dinh=n>-.1;kien(x,y+(land?0:-0),K,{swim:air>0&&!land?1:0,shadow:air>0&&!land?0:1,rot:air>0&&!land?.14*sin(s.t*2.4):0,look:dinh?[.8,.2]:[.4,.4],smile:.8,open:.3,mood:dinh?.5:0,arms:dinh&&land?[[300,-150+14*sin(s.t*11)],[330,-90+14*sin(s.t*11)]]:undefined});if(dinh&&land)for(const q of[0,1])curve(x+K*(300+30*q),y+K*(-150+60*q),lerp(x+200,wx-150,.6),wy-150+40*q,wx-130,wy-150+60*q,'#9fecff',16-4*q)}
  else{const u=clamp((f+.35)/.9),y=1000-250*sin(u*PI),r=-TAU*smooth(u);at(lerp(x1,860,u),y-60,r);kien(0,60,K,{swim:u<1?1:0,shadow:u<1?0:1,look:[.3,-.2],smile:1,open:u<1?.8:.4,flat:u>=1?.25*exp(-(f-.55)*5):0});done();if(f>.55)bui(860,1000,f-.55,{r:120,c:'#a9bdf5'})}
  // hạt cát, sợi chỉ tiền cảnh
  done();at(40,1100,.2);khoiTo(rr2(-140,-230,330,300,70),'#0d1f5c',20);done();curve(1500,1100,1720,960,1960,1010,'#ff7fa8',26);curve(1500,1096,1720,954,1960,1004,'#ffb8d0',8)},

'hai-hanh-tinh'(s){const k=s.on('hai hành tinh',1.3,.55,inOut);bg('#ff9a6a','#ff6f8f','#7a3fb0');g.save();fade(k);bg('#0f1c55','#3a2a8c','#8a3fa0');stars({n:130,a:.9,seed:4});g.restore();if(k<1){g.save();fade(1-k);sun(1500,260,110,{halo:2});clouds(5,{c:'#ffd9c0',y0:80,y1:330,s:1});hills(900,'#8a2f7a',{amp:50,seed:2});g.restore()}
  // quỹ đạo
  if(k>.3){g.save();fade((k-.3)*1.4);g.setLineDash([22,20]);g.lineDashOffset=-s.t*60;g.beginPath();g.ellipse(960,560,640,330,-.12,0,TAU);pen('#ffe0a0',6);g.setLineDash([]);g.restore()}
  // voi: con mắt khổng lồ thu lại thành hành tinh
  const vx=lerp(470,560,k),vy=lerp(560,650,k)+14*sin(s.t*1.2),R=lerp(980,270,k);glow(vx,vy,R*1.4,'#7ff0dd',.35*k);dot(vx,vy,R,'#1c8f86');clip(()=>g.arc(vx,vy,R,0,TAU),()=>{dot(vx-R*.08,vy-R*.1,R*.97,'#2cc0ae');for(let i=0;i<14;i++){const a=rand(i)*TAU,q=R*(.62+.35*rand(i+3));g.beginPath();g.ellipse(vx+cos(a)*q,vy+sin(a)*q,R*.13,R*.05,a+1.2,.2,PI);pen('#1c8f86',max(3,R*.012))}for(let i=0;i<4;i++){g.beginPath();g.ellipse(vx,vy,R*(.46+i*.07),R*(.40+i*.07),0,3.5,5.9);pen(i?'#22a698':'#17766f',R*.022)}});
  const er=R*.36,lx=er*.36*lerp(1,.9*cos(s.t*1.4),k);oval(vx,vy+R*.02,er*1.12,er*1.06,'#17766f');dot(vx,vy,er,'#fff');dot(vx+lx,vy+er*.08,er*.62,'#7a3f1e');dot(vx+lx,vy+er*.08,er*.4,MUC);dot(vx+lx-er*.2,vy-er*.14,er*.17,'#fff');dot(vx+lx+er*.18,vy+er*.26,er*.08,'#ffffffaa');const nh=blink(s.t,3);for(let i=0;i<5;i++){const a=-2.5+i*.45;curve(vx+cos(a)*er*1.1,vy+sin(a)*er*1.1,vx+cos(a)*er*1.35,vy+sin(a)*er*1.35,vx+cos(a-.08)*er*1.52,vy+sin(a-.08)*er*1.52,MUC,max(5,er*.05))}
  if(k>.5){const q=outBack((k-.5)*2);at(vx,vy-R*.95,0,q);voi(0,0,.42,{shadow:0,nom:0,look:[.8,.1],smile:1,tai:.4});done()}
  // kiến trên ngọn cỏ, rồi trên hành tinh giọt nước
  const kx=lerp(1390,1420,k),ky=lerp(470,430,k)+12*sin(s.t*1.5+1);if(k<1){g.save();fade(1-k);g.beginPath();g.moveTo(1500,1140);g.quadraticCurveTo(1560,700,kx-130,ky+6);g.quadraticCurveTo(1480,740,1420,1140);fill('#2fa56a');curve(1460,1140,1510,720,kx-110,ky+14,'#7fe08a',8);for(let i=0;i<5;i++)curve(1620+i*70,1140,1640+i*66,960,1690+i*74+16*sin(s.t+i),820+30*i,'#1f7f5a',26);g.restore()}
  if(k>0){const r=150*outBack(k);glow(kx,ky+150,r*1.5,'#8fe9ff',.4);dot(kx,ky+r,r,'#1f7fd0');clip(()=>g.arc(kx,ky+r,r,0,TAU),()=>{dot(kx-r*.1,ky+r*.88,r*.95,'#3fb8f5');oval(kx-r*.4,ky+r*.5,r*.3,r*.15,'#ffffffbb',-.6);curve(kx-r,ky+r*1.4,kx,ky+r*1.7,kx+r,ky+r*1.2,'#bff3ff',9)})}
  kien(kx,ky+4,lerp(.62,.5,k),{dir:-1,look:[.8,.1],smile:.9,open:.3+.3*k,mood:.2*(1-k),shadow:0});if(k>.6){spark(960,240,26*sin((k-.6)*4),'#fff');spark(1130,760,20,'#ffe27a',s.t)}},

ket(s){const g1=s.on('gạch dòng',.8,.25,x=>clamp(x)),w=s.on('kiến khỏe',1.5,.5,x=>clamp(x)),x2=s.on('Rồi con kiến',1,.55,inOut),nh=s.on('nhấc viên đường',.5,.25),di=smooth((s.t-s.at('nhấc viên đường')-.6)/max(1,s.d-.6-s.at('nhấc viên đường')-.6)),nha=s.on('đi về nhà',1,.1,inOut);
  if(x2>0){bg('#ff9a52','#ffb866','#ffd489');for(let i=0;i<9;i++)box(-60+i*240,-20,120,900,'#ffffff10');const LX=250,LY=700;camera(960,540,lerp(1.08,1,x2));glow(500,540,1000,'#fff3b0',.75);
    // bóng trên tường: kiến to bằng con voi, đội cả căn nhà
    const kx=lerp(700,1500,di),ky=862,SX=lerp(820,980,di),SY=868,b=.03*sin(s.t*7)*(di>0&&di<1?1:0),Bg=bong(()=>{at(SX,SY,b*.5);kien(0,0,1.32,{walk:di>0&&di<1?1.1:0,shadow:0,smile:.6,arms:undefined});const up=lerp(120,0,nh);if(nha<1){at(50,-250+up,0,lerp(1,.3,nha),lerp(1,.6,nha));khoi(0,0,170,{hat:0});done()}if(nha>0){at(0,-292,.02*sin(s.t*5),1);xeTai(60,0,.86*nha,{shadow:0});nhaOng(0,-196*nha,.62*outBack(nha),{shadow:0});done()}done()},'#a83a5e');g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=.62*x2;g.drawImage(Bg,0,0);g.restore();
    // mặt bàn
    box(-200,850,2400,400,'#d97a44');box(-200,850,2400,16,'#ffb36b');for(let i=0;i<5;i++)curve(-100,900+i*40,900,888+i*46,2020,906+i*40,'#c4662f',6);
    // đèn bàn hắt sáng
    softShadow(170,1000,170,22,.5);khoiTo(rr2(60,960,220,36,18),NGOCD,8);line(170,960,110,720,NGOCD,24);line(110,720,230,590,NGOCD,24);dot(110,720,22,VANG);at(250,590,.55);khoiTo('M-60-70Q0-110 60-70L110 60H-110Z',NGOC,14);oval(0,60,110,22,'#fffbe0');done();g.save();fade(.22);poly([[190,690],[350,600],[1920,150],[1920,1000],[420,1000]],'#fff6b0');g.restore();
    // chậu cây có cửa tổ kiến
    at(1700,1010);leafy(0,-230,1.0,0,{a:'#0f8c80',b:'#2fbf71',n:9});khoiTo('M-170-250H170L130 0H-130Z','#ff6f5a',18);box(-190,-280,380,54,'#ff8a70',12);dot(-60,-60,50,'#5a1430');box(-110,-60,100,60,'#5a1430');glow(-60,-50,90,'#ffd98a',.9);dot(-60,-60,34,'#ffcf5a');box(-94,-60,68,60,'#ffcf5a');if(di>.85)for(const q of[0,1])kien(-88+q*50,0,.075,{dir:-1,shadow:0,open:.6,smile:1});done();
    // kiến thật bé tí với viên đường
    const ax=lerp(620,1500,di),ay=1022;softShadow(ax,ay+3,60,9,.5);kien(ax,ay,.25,{hd:0,walk:di>0&&di<1?2:0,shadow:0,smile:.9,load(){const u=lerp(226,0,1);khoi(50,-226+lerp(190,0,nh),130,{c:'#ffffff',l:'#ffeef0',r:'#ffc9d8',hat:0})}});for(const X of[520,455,480])khoi(X,X===480?985:1016,24,{c:'#ffffff',l:'#ffeef0',r:'#ffc9d8',hat:0});done();vignette(.22,'#5a1a30')}
  if(x2<1){g.save();g.beginPath();g.rect(0,H*x2,W,H);g.clip();g.translate(0,H*x2);bg('#6a2f9c','#c2457f','#ff8a5c');glow(960,480,1000,'#ffd98a',.45);for(let i=0;i<9;i++)box(-100,i*140-30,2200,66,'#ffffff0a');camera(960,545,lerp(1.1,1.02,smooth(s.t/2)),.01);
    soTay(960,570,1.3,{rot:-.012,trai(){text(0,-236,'DỰ ĐOÁN',42,{c:NGOCD,w:900});kien(-26,150,.62,{smile:g1>.3?-.2:1,mood:g1>.3?.6:0,look:[.4,-.4],shadow:0,load(){xeTai(100,-226,.92,{shadow:0,rot:-.05,eyeL:[0,.7]})}});const a1=clamp(g1*2),a2=clamp(g1*2-1);if(a1>0)line(-210,-150,lerp(-210,210,a1),lerp(-150,190,a1),HONG,20);if(a2>0)line(210,-150,lerp(210,-210,a2),lerp(-150,190,a2),HONG,20)},
      phai(){g.save();g.beginPath();g.rect(-250,-290,500*clamp(w*2.2),150);g.rect(-250,-140,500*clamp(w*2.2-1.1),130);g.clip();const xong=w>=1&&x2<.05;if(w>0){text(0,-212,'KIẾN KHỎE',66,{c:HONGD,w:900,qa:xong});text(0,-90,'VÌ KIẾN NHỎ',62,{c:MUC,w:900,qa:xong})}g.restore();const q=clamp((w-.7)/.3);if(q>0){at(0,190,0,outBack(q));kien(-10,0,.5,{shadow:0,smile:1,load(){khoi(50,-226,150,{c:'#ffffff',l:'#ffeef0',r:'#ffc9d8',hat:0})}});done()}}});
    const a1=clamp(g1*2),a2=clamp(g1*2-1),gx=960-266*1.3,gy=565,W1=w>0&&w<1?(w<.5?[lerp(1010,1510,w*2.0),300+16*sin(s.t*22)]:[lerp(1010,1510,(w-.5)*2),460+16*sin(s.t*22)]):null,tp=W1||(g1<=0?[640,420]:g1<1?(a2>0?[lerp(gx+273,gx-273,a2),lerp(gy-195,gy+247,a2)]:[lerp(gx-273,gx+273,a1),lerp(gy-195,gy+247,a1)]):[1380+20*sin(s.t*2),760]);const dx=tp[0]+215,dy=tp[1]-40;butChi(tp[0],tp[1],1.15,1.05);dom(dx+30,dy+10,1.15,{look:[-.5,.5],smile:1,open:w>=1?.6:.15,mood:0,glow:.8,lh:tayDom(dx+30,dy+10,1.15,tp[0]+150,tp[1]-86)});done();g.restore()}}
});

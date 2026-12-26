// NẤC CUỐI: các ứng viên
KZ.enter({'san-dau':{type:'wipe',dir:'left',len:.55},'uy-scuti':{type:'iris',x:640,y:560,len:.55},'chin-tang':{type:'push',dir:'up',len:.5},'bay-tang-that':{type:'wipe',dir:'right',len:.55},'chiec-cup':{type:'iris',x:960,y:500,len:.55}});
// thước dây có mặt gian
function thuocDay(x,y,s,o={}){const {dai=600,mui=0,t=T,rot=0}=o;at(x,y,rot,s);const F=u=>[110+u*dai,70+46*sin(u*7-t*5)*u+16*sin(u*15+t*3)*u-u*u*120];const A=[],B=[];for(let i=0;i<=40;i++){const [a,b]=F(i/40);A.push([a,b-21]);B.unshift([a,b+21])}poly([...A,...B],'#fff0b8');for(let i=1;i<40;i++){const [a,b]=F(i/40);line(a,b+20,a,b+(i%5?4:-10),'#7a3a1a',i%5?4:6)}const [ex,ey]=F(1);box(ex-6,ey-32,18,64,'#8a94c4',4);
  box(-130,-130,260,250,'#e8961f',70);box(-130,-130,246,236,'#ffc93a',66);dot(-8,-10,92,'#ffe27a');dot(-8,-10,80,'#ffd24a');box(80,56,54,40,'#5a4a8a',8);eyes(-6,-34,22,{gap:2.9,look:[.9,.1],mood:-.7,lid:.3,lidc:'#ffd24a',bc:'#6a2a0a'});g.beginPath();g.moveTo(4,-4);g.quadraticCurveTo(40+mui*120,-26,70+mui*230,-10);g.quadraticCurveTo(40+mui*120,14,4,16);g.closePath();fill('#ff9a3a');dot(70+mui*230,-6,12,'#ff6a3a');g.beginPath();g.moveTo(-54,34);g.quadraticCurveTo(-10,70,46,26);g.quadraticCurveTo(0,44,-54,34);g.closePath();fill('#6a2a0a');done()}
function khinhKhiCau(x,y,r,o={}){for(const d of[-1,1])line(x+d*r*.42,y+r*.9,x+d*r*.17,y+r*1.42,'#7a4a2a',max(2,r*.02));clip(()=>{g.moveTo(x-r*.24,y+r*1.12);g.bezierCurveTo(x-r*.5,y+r*.85,x-r,y+r*.45,x-r,y);g.arc(x,y,r,PI,TAU);g.bezierCurveTo(x+r,y+r*.45,x+r*.5,y+r*.85,x+r*.24,y+r*1.12);g.closePath()},()=>{const c=['#ff5a4a','#ffd24a','#ff8a3a','#fff4dc','#ff5a4a','#ffd24a','#ff8a3a'];for(let i=6;i>=0;i--){oval(x,y+r*.1,r*(1.02-(6-i)*.0)*(i+.6)/6.4,r*1.25,c[i])}oval(x-r*.45,y-r*.5,r*.18,r*.3,'#ffffff66',.5);g.save();fade(.2);box(x+r*.5,y-r,r,r*2.2,'#6a1a3a');g.restore()});box(x-r*.19,y+r*1.4,r*.38,r*.28,'#a8602a',r*.05);box(x-r*.19,y+r*1.4,r*.38,r*.08,'#d98a4a',r*.03);if(o.face)mat(x,y,r,{k:.14,look:o.look||[0,.4],smile:.9})}
function bongBong(x,y,r,o={}){glow(x,y,r*1.2,'#ffffff',.25);g.save();fade(.45);dot(x,y,r,'#a8f0ff');g.restore();ring(x,y,r*.98,'#ffffff',r*.05);ring(x,y,r*.88,'#ff9ae0aa',r*.07,.3,1.7);ring(x,y,r*.82,'#8fffd8aa',r*.06,2.2,3.6);ring(x,y,r*.86,'#ffe27aaa',r*.06,4.2,5.4);oval(x-r*.42,y-r*.48,r*.2,r*.12,'#ffffff',-.7);dot(x+r*.45,y+r*.5,r*.07,'#ffffff');if(o.face)mat(x,y,r,{k:.14,look:o.look||[0,.2],smile:.9,c:'#1a5a8a'})}
function ghim(x,y,s,c='#ff3a5a'){at(x,y,0,s);path('M0 0C-20-50-76-80-76-140C-76-190-40-222 0-222C40-222 76-190 76-140C76-80 20-50 0 0Z',c);path('M14-221C48-214 76-184 76-140C76-80 20-50 0 0C10-60 50-90 48-140C46-180 34-206 14-221Z',dark(c,.2));dot(0,-142,34,'#ffffff');done()}
function dai(x,y,s,a){at(x,y,0,s);box(-110,-130,220,150,'#e8ecff',10);box(50,-130,60,150,'#aab4dc',10);g.beginPath();g.arc(0,-130,124,PI,TAU);fill('#f6f8ff');g.beginPath();g.arc(0,-130,124,-1.1,0);g.lineTo(0,-130);g.closePath();fill('#c4cdf0');at(0,-140,a);box(10,-30,180,60,'#ff6a5a',10);box(10,8,180,22,'#c23f4a',8);box(176,-36,24,72,'#2a1f6a',8);done();box(-26,-54,52,74,'#3a2f7a',6);done()}
KZ.film({
'san-dau'(s){
  const cut=s.on('còn cây thước',.5,.2,inOut),nd=s.on('nói dối',1.1,.35,outBack),y=950;
  doi(cut,()=>{
    troiPho('hong',{y:930,xh:420});for(const [a,c] of[[.35,'#ff4aa0'],[-.3,'#4affe0'],[.12,'#ffe04a']]){g.save();fade(.22+.08*sin(s.t*4+a*9));at(960+a*1500,960,a+.25*sin(s.t*.9+a*7));poly([[-20,0],[20,0],[170,-1300],[-170,-1300]],c);done();g.restore()}
    pho('sd','hong',-80,y,92,[[5,210],[7,230],[4,190],[6,240],[8,220],[5,200],[7,230],[6,220],[4,200],[7,240]],3);via(y,'hong');
    // đèn dây + vạch xuất phát
    for(let i=0;i<4;i++){curve(i*520-120,120+30*(i%2),i*520+140,300,i*520+400,120+30*((i+1)%2),'#1a0a3a',5);for(let j=1;j<8;j++){const p=quad([i*520-120,120+30*(i%2)],[i*520+140,300],[i*520+400,120+30*((i+1)%2)],j/8),on=(j+floor(s.t*3))%2;if(on)glow(...p,46,'#ffe04a',.8);dot(...p,14,['#ff4aa0','#4affe0','#ffe04a'][j%3])}}
    const S=[[330,270,'do',3,.0],[1610,300,'khong',8,.35],[760,235,'cam',7,.7],[1190,330,'do',12,1.05]];
    S.forEach(([x,R,p,sd,d],i)=>{const u=s.t-.05-d,k=outCubic(clamp((u+.45)/.8)),h=nay(u-.35,[[.4,90],[.28,36]]),dx=(1-k)*(i%2?900:-900),q=6*sin(s.t*5+i*2);softShadow(x+dx,y+44,R*.9,30,.5);sao(x+dx+q,y+40-R-h,R,p,{seed:sd,spin:.02,halo:1.2,ga:.45,face:(a,b,r)=>mat(a,b,r,{k:.14,look:[.9*sin(s.t*1.7+i*2),0],mood:i===3?-1:[.0,-.7,.5,0][i],smile:.6,open:.35+.3*sin(s.t*4+i),ma:1})})});
    for(let i=0;i<14;i++)box(i*150-40,1020,75,60,'#ffffff');for(let i=0;i<14;i++)box(i*150+35,1020,75,60,'#2a1258');tag(960,150,'HẠNG TO NHẤT',{p:s.on('hạng to nhất',.4)*(1-s.on('còn cây thước',.22,.38)),size:72,b:'#ff2f7a'})
  },()=>{
    bg('#2a0a5e','#a0208a','#ff7a5a');rays(960,620,{n:22,a:.16,c:'#ffd24a'});pho('sd2','hong',-140,1010,150,[[3,330],[5,340],[2,330],[4,350],[5,330],[3,340],[4,340]],9);dim(.35,'#2a0a5e');box(-50,960,2020,300,'#1a0a4a');box(-50,960,2020,14,'#ff6ab8');
    camera(lerp(960,900,nd),540,1.02+.1*nd);sao(1640,740,250,'do',{seed:3,halo:1.3,ga:.5,face:(a,b,r)=>mat(a,b,r,{k:.14,look:[-.9,-.1],mood:1,smile:-.2,open:.3})});
    thuocDay(500,700,1.75,{dai:470,mui:nd,rot:-.04+.04*sin(s.t*3)});done();tag(1180,240,'8 TẦNG?',{p:s.on('bắt đầu',.35),size:74,b:'#0d3a8a'});tag(1530,390,'5 TẦNG?',{p:s.on('nói dối',.35),size:74,b:'#c9213f'});motes(20,{c:'#ffe04a'})
  })
},
'uy-scuti'(s){
  const h=82,y=930,lon_=seg(s.t,.15,s.at('ngôi sao lớn nhất')+.3,outBack),u=s.t-s.at('Thế là xẹp'),xep=seg(u,0,.9,inOut),vao=seg(s.t,s.at('Rồi vệ tinh')-.2,s.at('đo lại'),outCubic),chop=['đo lại','gần hơn'].map(p=>s.hit(p)),ch=max(...chop.map(q=>q>0&&q<.35?1-q/.35:0)),ng=s.on('chưa ai dám chắc',.4),n=lerp(lerp(4.6,8.5,lon_),5+.5*sin(s.t*4.2)*(.25+.75*ng),xep)+(u>0&&u<1.2?.35*sin(u*26)*(1-u/1.2):0),R=n*h/2,X=700;
  const kc=seg(s.t,s.at('đo lại')+.1,s.at('gần hơn')+.3,inOut);
  troiPho('sang',{y:930,xh:240});pho('uy1','sang',-90,y,h,[[4,200],[5,210]],2);pho('uy2','sang',1210,y,h,[[5,190],[6,200],[4,180],[5,210]],4);camera(960,540,1.0+.03*s.p);via(y,'sang');
  softShadow(X,y+10,R*.9,34,.45);if(u>0&&u<1.3)for(let i=0;i<9;i++){const q=frac(s.t*2.2+i/9);g.save();fade((1-q)*(1-u/1.3));dot(X+R+q*330,y-R*1.2-60*q+(rand(i)-.5)*90,18+40*q,'#ffe0c0');g.restore()}
  at(X,y,(u>0&&u<1.2?.08*sin(u*22)*(1-u/1.2):0));sao(0,-R,R,'do',{seed:9,spin:.015,halo:1.25,ga:.4,n:54,cells:40,fl:1-.4*xep,face:(a,b,r)=>mat(a,b,r,{k:.13,look:[xep>.5?0:.6*sin(s.t*1.2),xep>.5?-.7:-.1],mood:xep>.5?1:-.4,smile:xep>.5?-.5:1,open:xep>.5?.2:.35,shut:ch>.6?1:undefined})});
  // cúp trên đầu, rơi xuống che mắt
  const cu=seg(u,.5,1.0,inCubic);const roi=seg(s.t,s.at('ngôi sao lớn nhất')-.25,s.at('ngôi sao lớn nhất')+.15,inCubic);if(roi>0)cup(0,lerp(-2*R+26-(1-roi)*600,-2*R-26,cu),lerp(.74,.86,cu),{rot:.06*sin(s.t*3)*(1-cu)+cu*PI,smile:cu>.5?-.4:.8,mood:cu>.5?1:0});done();
  // vệ tinh Gaia + tia đo khoảng cách
  const gx=lerp(2100,1530,vao)-20*sin(s.t),gy=lerp(120,250,vao)+14*sin(s.t*1.6);if(vao>0){if(vao>=.95&&xep<1){g.save();fade(.35+.4*ch);poly([[gx-40,gy-30],[X+60,y-2*R],[X+R*.9,y-R*.6]],'#fff6c0');g.restore()}veTinh(gx,gy,.95,-.25+.05*sin(s.t*1.3),{chop:ch})}
  thuocTang(1160,y,h,8.5,s.on('tám tầng',.8,.3));if(s.on('tám tầng',.8,.3)>.9)text(1240,y-8*h,'8',58,{c:'#fff6c9',w:900,outline:9});if(xep>0){const yy=y-n*h;g.setLineDash([22,16]);line(X-60,yy,1140,yy,'#ffffff',6);g.setLineDash([]);poly([[1130,yy],[1096,yy-20],[1096,yy+20]],'#ff3a5a')}
  folk(4,1450,1052,1.55,{dir:-1,look:[.8,-.5],mood:xep>.4?1:.2,open:.3+.4*xep*(1-ng),smile:ng>.5?-.2:.6,rh:ng>.5?[52,-150]:[70,-90],lh:[-56,-20]});meo(1620,1055,.95,{dir:-1,look:[-.8,-.6],xu:xep>.1&&u<1.4?1:0});done();
  burst(X,220,s.hit('ngôi sao lớn nhất')-.15,{r:460,n:34,c:['#ffe04a','#ff5a8a','#4ad8d0'],grav:200,dur:1.3});tag(300,170,'UY SCUTI',{p:seg(s.t,.4,.8)*(1-s.on('hơn tám tầng',.3)),size:66,b:'#8a1a3a',c:'#ffe08a'});flash(chop[0],.2,.2);flash(chop[1],.2,.2);
  tag(1500,520,'GẦN HƠN NHIỀU',{p:s.on('gần hơn nhiều',.4)*(1-xep),size:52,b:'#0d3a8a'});tag(1500,520,'KHOẢNG 5 TẦNG?',{p:s.on('khoảng năm tầng',.4),size:54,b:'#c9213f'})
},
'xa-gan'(s){
  const c1=s.on('Bong bóng ở gần',.5,.35,inOut),c2=s.on('Đoán sai khoảng cách',.5,.3,inOut);
  const bien=(yh)=>{bg('#19a0e8','#7fdcf5','#fff3c8');sun(1640,130,70);clouds(5,{y0:80,y1:300});box(-100,yh,2200,900,vgrad(yh,yh+300,'#0f8ac0','#2fd0c8'));for(let i=0;i<18;i++){const yy=yh+14+i*i*.9,x=(rand(i)*2200+s.t*(20+i*3))%2200-140;box(x,yy,70+130*rand(i+3),5,'#dffaff',3)}};
  doi(c2,()=>doi(c1,()=>{
    // nhìn từ mắt mình: ngôi sao trên trời chỉ có bề rộng
    bg('#0f0a3e','#2a2a8a','#5a6ad0','#ffb08a');stars({n:180,seed:41});peaks(960,'#2a1f6a',{n:6,h:200,seed:8,snow:null});box(-100,950,2200,300,'#1a1450');const r=lerp(120,170,s.on('rộng bao nhiêu',.8));camera(960,560,1+.05*s.p);const x=960,y=390;sao(x,y,170,'do',{seed:9,halo:1.8,face:(a,b,q)=>mat(a,b,q,{k:.15,look:[.8*sin(s.t*2),.3],mood:.6,smile:.1})});
    for(let i=0;i<5;i++)tree(90+i*70,1030,1.1-.1*i,{c:'#1f3f7a',tr:'#140f3e',kind:'pine',seed:i});poly([[1500,1010],[1640,800],[1790,1010]],'#ff8a4a');poly([[1640,800],[1790,1010],[1700,1010]],'#c9502a');poly([[1600,1010],[1640,880],[1680,1010]],'#ffe08a');glow(1640,960,240,'#ffb04a',.6);
    // hai ngón tay đo bề rộng
    const k=s.on('rộng bao nhiêu',.5,.3,outBack),d=lerp(290,190,k);for(const q of[-1,1])ngonTay(x+q*d,y+30,q,.92);if(k>0){ruler(x-170,y+230,340,'?',{p:k*(1-s.on('Bong bóng ở gần',.22,.52)),up:false,size:80})}done()
  },()=>{
    bien(600);camera(960,540,1+.04*s.p);path('M-100 1200V900Q500 800 1000 900T2100 880V1200Z','#ffe0a0');path('M-100 1200V980Q600 900 1200 980T2100 960V1200Z','#f5c878');const y=360,k2=s.on('ở xa nhìn',.6,.2,outBack),k=s.on('y như nhau',.5);
    bongBong(520,y+12*sin(s.t*2),205,{face:1,look:[.9,0]});if(k2>0)khinhKhiCau(1330,y-30+10*sin(s.t*1.3),205*k2,{face:1,look:[-.9,0]});
    if(k>0){g.setLineDash([24,16]);for(const yy of[y-215,y+222])line(960-900*k,yy,960+900*k,yy,'#ffffff',7);g.setLineDash([])}
    folk(1,300,1060,1.7,{look:[.7,-.9],open:.5,smile:1,rh:[60,-120],lh:[-56,-20],hold(){line(0,0,30,-56,'#ff5a8a',8);ring(40,-84,28,'#ff5a8a',8)}});leafy(1900,1130,1.4,-.5,{a:'#0f7a5a',b:'#3fc070'});ghe(1500,1050,1.2,'#ff5a4a');done();tag(520,690,'Ở GẦN',{p:s.on('Bong bóng ở gần',.4,-.2)*(1-s.on('Đoán sai khoảng cách',.25,.55)),size:54,b:'#0d4a8a'});tag(1330,740,'Ở XA',{p:s.on('ở xa nhìn',.4)*(1-s.on('Đoán sai khoảng cách',.25,.55)),size:54,b:'#c9641a'})
  }),()=>{
    // nhìn ngang: cùng một góc nhìn, kéo xa ra là phải to ra
    const w=s.t-s.at('Đoán sai khoảng cách'),z=.5+.5*sin(w*2.6-1.4),x=lerp(760,1560,z),r=lerp(86,262,z);bien(820);camera(960,540,1);path('M-100 1200V880Q400 820 700 960T2100 1010V1200Z','#ffe0a0');const ex=330,ey=520;
    const t=235/1230;poly([[ex,ey],[1900,ey-(1900-ex)*t],[1900,ey+(1900-ex)*t]],'#fff3a066');line(ex,ey,1900,ey-(1900-ex)*t,'#ffffff',6);line(ex,ey,1900,ey+(1900-ex)*t,'#ffffff',6);
    for(const q of[760,1160,1560]){const rr=(q-ex)*t;g.save();fade(.5);g.setLineDash([14,12]);ring(q,ey,rr*.98,'#ffffff',4);g.restore();g.setLineDash([])}sao(x,ey,(x-ex)*t*.98,'do',{seed:9,halo:1.3,ga:.5,face:(a,b,q)=>mat(a,b,q,{k:.15,look:[-.9,.1],mood:1,smile:-.2,open:.5})});
    folk(3,240,1010,2.6,{look:[.9,-.1],mood:.8,open:.2,rh:[74,-40],lh:[-60,-20]});arrow(ex+260,980,x,980,'#ff3a5a',18,1);tag(1500,120,'XA HƠN = TO HƠN',{p:s.on('là sai luôn cỡ',.4,.4),size:58,b:'#c9213f'});done()
  })
},
'chin-tang'(s){
  const h=80,y=945,X=790,ha=s.on('Nghiên cứu mới',.9,.0,inOut),ss=s.on('sai số',.5),ng=s.on('Chính họ',.6,.1,inOut),n=lerp(lerp(5,10.75,seg(s.t,.1,s.at('hơn mười')+.2,outBack)),9.2,ha)+ss*(1-ng*.7)*(sin(s.t*4.6)*1.65-.05),R=n*h/2;
  troiPho('toi',{y:930,xh:300});moon(1700,150,70);const nh=ng>0?nay(s.t-s.at('Chính họ')-.1,[[.42,90],[.42,90],[.42,90],[.42,90]]):0,dx=ng*(s.on('chỗ ta tưởng',.9,.4,inOut)*-190);camera(960,540,1.0+.03*s.p);
  pho('ct1','toi',-120,y,h,[[5,190],[6,200]],7);pho('ct2','toi',1330,y,h,[[4,170],[6,190],[5,180],[7,200]],3);via(y,'toi');
  // vùng sai số: bóng của cỡ lớn nhất và nhỏ nhất
  if(ss>0){g.save();fade(ss*.35);for(const q of[7.4,10.75]){g.setLineDash([26,18]);ring(X+dx,y-q*h/2,q*h/2,'#ffd9a0',7);g.setLineDash([])}g.restore()}
  softShadow(X+dx,y+8,R*.9,34,.5);sao(X+dx,y-R,R,'khong',{seed:12,spin:.012,halo:1.25,ga:.5,n:54,cells:40,face:(a,b,r)=>mat(a,b,r,{k:.12,look:[ng>.4?-.8:.7,ng>.4?-.8:.2*sin(s.t*3)],mood:.9,smile:ng>.4?-.3:.1,open:.25*ss})});
  thuocTang(1264,y,h,10.75,s.on('mười tầng',.9,.4));
  // thang máy chạy dọc thước đi tìm nóc
  const ty=y-n*h;box(1286,y-11*h,8,11*h,'#6a78c8');const cy=clamp(ty,120,y-120)+0;box(1296,cy-10,120,130,'#ffcf4a',14);box(1308,cy+4,96,92,'#2a1f6a',8);clip(()=>g.rect(1308,cy+4,96,92),()=>folk(2,1350,cy+178,.62,{dir:-1,look:[.9,ha>.5?.3:-.4],mood:1,open:.4}));glow(1356,cy+50,110,'#ffd25a',.35);line(1180,ty,1296,ty,'#ff5a7a',8);dot(1180,ty,13,'#ff5a7a');
  // ghim vị trí nhảy lung tung
  if(ng>0){const q=s.t-s.at('Chính họ'),k=floor(q/.42)%4,px=[X,X-330,X+330,X-60][k]+dx*.5;ghim(px,y-n*h*.5*0-Math.max(0,nh)-(720+40*0)+0,.0001);ghim(px,y+80-nh*1.6,1.25*ng);if(nh<8)puff(px,y+76,.1,{r:90,n:6,c:'#ffd9ea'})}
  folk(4,340,1060,1.55,{look:[.9,-.6],mood:1,open:.35,smile:-.1,rh:ng>.5?[44,-168]:[76,-110],lh:[-56,-20]});done();
  tag(330,150,'HƠN 10 TẦNG',{p:s.on('mười tầng',.4)*(1-ha*2),size:62,b:'#c9213f'});tag(330,150,'9 TẦNG?',{p:s.on('khoảng chín tầng',.4)*(1-ss),size:66,b:'#8a1f6a'});tag(330,150,'SAI SỐ 3 TẦNG',{p:s.on('ba tầng nhà',.4)*(1-ng),size:60,b:'#c9213f'});tag(330,150,'NÓ Ở ĐÂU?',{p:s.on('chỗ ta tưởng',.4),size:62,b:'#0d3a8a'});vignette(.3)
},
'lot-xac'(s){
  const lx=s.on('lột xác',1.1,.2,inOut),a=s.on('loại sao khác',.9,.6,inOut),b=s.on('Nhóm kia',.9,-.2,inOut),v=a*(1-b),mv=.5+.5*sin(s.t*3);
  bg('#04383a','#0f7a6a','#5ad0a0');stars({n:120,a:.6,seed:9});for(let i=0;i<8;i++){const x=i*270-60;path(`M${x} -20C${x+80} 300 ${x-60} 620 ${x+30} 960H${x+180}C${x+90} 620 ${x+230} 300 ${x+150} -20Z`,i%2?'#0a5a56':'#0d6a60')}camera(960,540,1.0+.04*s.p);
  oval(960,985,900,130,'#063a40');oval(960,970,900,120,'#13897a');oval(960,966,700,86,'#25b093');
  // kén bụi hình trứng hé mở
  const pal=v<.5?s_mixPal(SAO.do,SAO.cam,v*2):s_mixPal(SAO.cam,SAO.vang,v*2-1),Y=560;glow(960,Y,620,pal.g,.5);
  for(let k=0;k<2;k++){const f=()=>{if(k===0)return;for(let i=0;i<0;i++){const an=i/26*TAU,mo=1+.34*lx*abs(cos(an))+.03*sin(s.t*2+i),x=960+cos(an)*330*mo+(cos(an)>0?1:-1)*lx*60,yy=Y+sin(an)*430*(1+.02*sin(s.t*1.4+i*2));const sau=i%2===k;if(!sau)continue;dot(x,yy,84+22*rand(i),['#8a5a6a','#a87a72','#6f4a6a','#c09a80'][i%4])}};if(k===0)f();else{sao(960,Y,268*(1+.02*sin(s.t*6)),pal,{seed:14,spin:.05+.1*sin(lx*PI),halo:1.2,ga:.5,face:(x,y,r)=>mat(x,y,r,{k:.14,look:[lerp(0,-.8,a)*(1-b)+.8*b,0],smile:.7,mood:.4,open:.35*max(sin(a*PI),sin(b*PI))})});f()}}
  const rg=lx<=0?.02*sin(s.t*34)*seg(frac(s.t*.9),.5,.9):0;for(const d of[-1,1]){at(960+d*300*lx,Y+60*lx,d*.34*lx+rg,d,1);path('M0-440C250-430 350-120 340 60C330 300 190 430 0 436L40 330L-34 240L36 140L-40 40L30-60L-36-160L34-260L-26-350Z','#5a3a5a');path('M14-424C240-410 326-120 318 60C306 280 180 404 20 412L58 330L-14 240L56 140L-20 40L50-60L-16-160L54-260L-6-350Z','#a87a72');path('M210-250C300-120 330 120 262 268C210 360 130 400 60 408C190 300 250 0 210-250Z','#7f5564');for(let i=0;i<13;i++)oval(80+190*rand(i+4),-300+620*rand(i+15),20+26*rand(i),12+14*rand(i+2),i%2?'#c09a80':'#8a5a6a',.4);path('M70-370C150-340 210-280 240-200','#d8b8a0',14);done()}if(lx>0&&lx<1)burst(960,Y,lx*.9,{r:620,n:40,c:['#c09a80','#8a5a6a','#ffd9a0'],size:26})
  // áo khoác: vạt sáng quét qua khi đổi màu
  for(const q of[a,b])if(q>0&&q<1){g.save();g.beginPath();g.arc(960,Y,250,0,TAU);g.clip();at(lerp(640,1280,q),Y,.3);box(-46,-420,92,840,'#ffffffcc');done();g.restore();burst(960,Y,q*.8,{r:420,n:22,c:['#fff','#ffe27a','#8fffd8']})}
  // hai nhóm nhà thiên văn
  const k1=s.on('Nhóm này',.5,.2,outBack),k2=s.on('Nhóm kia',.5,.2,outBack);
  const bang=(c)=>()=>{g.rotate(.26);line(0,30,0,-60,'#5a3a1a',10);box(-66,-170,132,120,'#ffffff',14);sao(0,-110,40,c,{seed:3,halo:0,loops:0,fl:.6})};
  folk(0,lerp(-460,250,k1),1040,2.1,{look:[.9,-.1],mood:a>.3&&b<.5?-.6:.5,open:.3+.4*abs(sin(s.t*8))*(b<.3?1:0),rh:[108,-66-8*sin(s.t*8)],lh:[-56,-20],hold:bang('vang')});folk(4,60-(1-k1)*400,1075,1.7,{look:[.9,-.2],open:.2,lh:[-50,-20]});
  folk(3,lerp(2380,1670,k2),1040,2.1,{dir:-1,look:[.9,-.1],mood:-.6,open:.3+.4*abs(sin(s.t*8)),rh:[108,-66-8*sin(s.t*8+1)],lh:[-56,-20],hold:bang('do')});folk(2,1860+(1-k2)*400,1075,1.7,{dir:-1,look:[.9,-.2],open:.2});
  done();tag(960,120,'WOH G64',{p:seg(s.t,.5,.9),size:62,b:'#063a40',c:'#d8ffe8'});vignette(.3,'#02262a')
},
'bay-tang-that'(s){
  const cut=s.on('Bảy tầng',.55,.35,inOut),gh=s.on('ghép lại',1.3,.2,inOut),nhin=s.on('nhiều kính',.7,.3),moc_=s.on('vượt cả quỹ đạo',.6,.2);
  const c0=s.on('Nó được đo',.5,.3,inOut);
  doi(cut,()=>doi(c0,()=>{
    const li=seg(s.t,.1,s.at('V Y Ca-nít')+.1,inOut);camera(960,lerp(690,150,li),lerp(1.45,1.0,li));troi('chieu');glow(960,120,900,'#ff5a3a',.6);saoMo(960,505-385*.98,385,{seed:4,spin:.02,face:(x,y,r)=>mat(x,y,r,{k:.11,look:[0,lerp(.8,.1,li)],smile:.8,open:.3*li,mood:-.2})});hem('chieu',{rung:.3});bi(...p3(-40,DAT-46,1.22),44,{rot:-9});meo(1360,985,1.2,{dir:-1,look:[.4,-1]});folk(3,1690,1090,2.1,{dir:-1,look:[.6,-1],open:.5,lh:[-60,-40],rh:[66,-150]});done();leafy(-10,1130,1.2,.45);tag(960,900,'VY CANIS MAJORIS',{p:s.on('V Y Ca-nít',.4)*(1-s.on('Nó được đo',.25,.55)),size:66,b:'#3a0a4e',c:'#ffe08a'});vignette(.25)
  },()=>{
    bg('#0a0a3a','#2a1a7a','#a03a8a','#ff8a5a');stars({n:220,seed:61});for(let i=0;i<7;i++)glow(300+i*230,500-i*60,220,i%2?'#ff7ab0':'#6a7aff',.2);peaks(800,'#5a2a6a',{n:6,h:170,seed:4,snow:null});box(-100,790,2200,500,vgrad(790,1080,'#c9643a','#6a2a4a'));camera(960,540,1+.04*s.p);
    const X=960,Y=330,R=235;
    [[250,0],[680,1],[1240,2],[1670,3]].forEach(([x,i])=>{const y=930+30*(i%2),an=atan2(Y-(y-180),X-x);if(nhin>0){const k=clamp(nhin*1.6-i*.2);g.save();fade(.5);poly([[x+cos(an)*170-26,y-170+sin(an)*170],[x+cos(an)*170+26,y-170+sin(an)*170],[lerp(x,X,k)+30,lerp(y-170,Y,k)],[lerp(x,X,k)-30,lerp(y-170,Y,k)]],['#8fffe0','#ffe27a','#ff9ae0','#8fd8ff'][i]);g.restore()}dai(x,y,1.15,an);softShadow(x,y+24,170,20,.4)});
    // ảnh mờ ghép dần thành rõ
    const m=1-gh;for(let i=0;i<4;i++){const a=i*PI/2+.6;g.save();fade(.18+.5*m);dot(X+cos(a)*90*m,Y+sin(a)*70*m,R*(1+.14*m),['#ff6a4a','#ff8a5a','#e8354f','#ffb06a'][i]);g.restore()}if(gh>.05){g.save();fade(gh);sao(X,Y,R,'khong',{seed:4,spin:.02,halo:1.4,face:(a,b,r)=>mat(a,b,r,{k:.14,look:[.6*sin(s.t*1.5),.4],smile:.8})});g.restore()}else for(let i=0;i<30;i++)box(X-200+400*rand(i),Y-200+400*rand(i+9),46,46,alpha(i%2?'#ff8a5a':'#c9213f',.5),6);
    if(gh>0&&gh<1)shock(X,Y,gh*.8,{r:420,c:'#fff0c0'});folk(2,960,1075,1.35,{look:[.1,-.9],open:.5,rh:[60,-140],lh:[-60,-140]});done();tag(960,650,'GHÉP LÀM MỘT',{p:s.on('làm một',.35,.3)*(1-s.on('Bảy tầng',.22,.5)),size:58,b:'#3a0a4e',c:'#ffe08a'})
  }),()=>{
    const R=385+18*sin(s.t*3.2)*(s.on('cộng trừ',.4)*(1-moc_)),X=960,by=505;camera(960,175+60*(1-seg(s.t,s.at('Bảy tầng')-.3,s.at('Bảy tầng')+.6)),1.0+.02*s.p);troi('chieu');glow(960,120,900,'#ff5a3a',.6);saoMo(X,by-R*.98,R,{seed:4,spin:.02});
    const cs=s.on('cộng trừ',.4)*(1-moc_);if(cs>0){g.save();fade(cs);g.setLineDash([24,16]);for(const q of[385*1.085,385*.915])ring(X,by-q*.98,q,'#ffe9a8',7);g.restore();g.setLineDash([])}
    if(moc_>0){const rr=R*.79,a=s.t*1.5-1,x=X+cos(a)*rr,y=by-R*.98+sin(a)*rr;g.setLineDash([22,15]);ring(X,by-R*.98,rr*moc_,'#fff3c0',7,0,TAU*moc_);g.setLineDash([]);sphere(x,y,52*moc_,'#e8b07a',{draw(r){for(let i=0;i<4;i++)box(-r,-r*.7+i*r*.42,r*2,r*.16,i%2?'#fff0d8':'#b8703a')}});mat(x,y-4,52*moc_,{k:.24,mood:1,open:.7,smile:-.4,ma:0})}
    hem('chieu',{rung:.2});thuocDo(X+440,490,500-770,7,1);folk(0,250,1330-540+0,2.15,{look:[.7,-1],open:.5,rh:[74,-150]});meo(1395,800,1.15,{dir:-1,look:[.5,-1]});tag(X+590,-160,'7 TẦNG',{p:s.on('Bảy tầng',.4),size:66,b:'#2a1550',c:'#ffe08a'});done();tag(400,960,'VƯỢT SAO MỘC',{p:s.on('Sao Mộc',.4),size:58,b:'#c9641a'});vignette(.25)
  })
},
'chiec-cup'(s){
  const ph=s.on('Nói thật',.6),di=s.t-s.at('Cứ thí sinh'),y=880;
  bg('#ff5a8a','#ff9a8a','#ffd98a');rays(960,500,{n:24,a:.22,c:'#fff6d0',sp:.015});for(let i=0;i<40;i++){const q=frac(rand(i)+s.t*.09);at(1920*rand(i+3)+30*sin(s.t+i),q*1200-60,s.t*2+i);box(-11,-6,22,12,['#ff3a7a','#4ad8d0','#ffe04a','#ffffff'][i%4]);done()}
  const kx=di>0?seg(di,-.0,.6,inOut):0;camera(lerp(960,960,kx),540,lerp(1.22,1.0,kx));box(-300,y,2520,500,'#c9346a');box(-300,y,2520,18,'#ff9ab8');for(let i=0;i<14;i++)poly([[i*190-300,y+18],[i*190-200,y+18],[i*230-560,1300],[i*230-700,1300]],'#d8447a');
  // bục trống + cúp
  const bx=lerp(960,1640,kx),bs=lerp(1,.78,kx);at(bx,y+40,0,bs);box(-420,-120,250,130,'#8a5ad8',10);box(170,-90,250,100,'#8a5ad8',10);box(-170,-210,340,220,'#a87af0',12);box(-170,-210,340,24,'#d0b0ff',10);text(0,-90,'1',120,{c:'#ffffff',w:900});text(-295,-50,'2',70,{c:'#e8d8ff',w:900});text(295,-34,'3',60,{c:'#e8d8ff',w:900});cup(0,-214,1.25,{look:[ph>.5?-.9:.6*sin(s.t*2),.1],mood:ph>.5?.8:0,smile:ph>.5?-.3:.6,rot:.03*sin(s.t*2)});
  // mạng nhện + bụi: chờ lâu quá
  g.save();fade(ph);for(let i=0;i<4;i++)curve(110,-470+i*34,146+i*8,-452+i*30,150,-500+i*22,'#ffffffcc',4);line(110,-480,170,-330,'#ffffffcc',4);line(110,-480,220,-420,'#ffffffcc',4);line(150,-500,150,-380,'#ffffffcc',3);g.restore();done();
  if(kx<1){const mo=s.on('trao cho ai',.6);folk(2,1480+kx*700,y+150,2.1,{dir:-1,look:[ph>.5?.6:.3,ph>.5?-.1:.6],mood:ph>.5?1:0,open:.25+.3*mo*(1-ph),smile:ph>.5?-.2:.8,rh:ph>.5?[84,-110]:[48,-60],lh:ph>.5?[-84,-110]:[4,-40],hold(){at(0,0,-.1);box(-50,-46,100,66,'#fff4dc',4);if(mo<.5)path('M-50-46L0-6L50-46Z','#ffcf8a');else{box(-40,-110*mo,80,90,'#ffffff',4);text(0,-66*mo,'?',52,{c:'#c9346a',w:900,qa:false})}done()}});folk(1,400-kx*700,y+150,2.0,{look:[.7,-.2],open:.3+.3*sin(s.t*6)**2,rh:[30,-60+14*sin(s.t*14)],lh:[8,-56]})}
  // cổng đo: vào to, ra bé
  if(di>-.2){const gx=880,k=seg(di,.3,.75,outBack),T0=1.15;const sa=[];for(let i=0;i<3;i++){const u=(di-.02)/T0-i*.95,x=lerp(-330,gx,u);sa.push([u,x,i])}
    for(const [u,x,i] of sa){if(u<=1&&u>-.6){const R=230;sao(x,y-R-14*abs(sin(s.t*6+i)),R,['do','khong','cam'][i],{seed:i+3,halo:1.15,ga:.4,face:(a,b,r)=>mat(a,b,r,{k:.14,look:[.9,0],smile:1,mood:-.3,open:.4})})}}
    at(gx,y,0,k);box(-250,-640,90,650,'#2a8ad8',14);box(160,-640,90,650,'#2a8ad8',14);box(-250,-700,500,110,'#1a5ab0',24);for(let i=0;i<7;i++)dot(-200+i*67,-645,20,(i+floor(s.t*6))%2?'#ffe04a':'#ff5a7a');box(-160,-590,320,600,'#8fe8ff55');for(let i=0;i<6;i++)box(-160,-560+((s.t*500+i*110)%600),320,10,'#d8fbff88');done();
    for(const [u,x,i] of sa){if(u>1&&u<2.7){const v=u-1,R=105*(1-seg(v,1.35,1.6,inCubic)),xx=gx+40+outCubic(v)*225;sao(xx,y-R-nay(v*T0,[[.3,60],[.24,26]]),R,['do','khong','cam'][i],{seed:i+3,halo:1.15,ga:.4,face:(a,b,r)=>mat(a,b,r,{k:.16,look:[0,-.5],smile:-.6,mood:1,open:.3})})}}}
  done()
}
});

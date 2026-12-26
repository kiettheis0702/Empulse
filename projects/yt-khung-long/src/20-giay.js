// ===== TRÁI ĐẤT cuối kỷ Phấn Trắng: Bắc Mỹ, vịnh Mê-hi-cô, thềm Yucatan. o.xoay dịch lục địa ngang =====
const _BM=[[-34,-78],[-6,-86],[16,-76],[8,-60],[14,-46],[2,-34],[6,-22],[-6,-10],[2,2],[-2,12],[10,24],[4,30],[-10,20],[-22,6],[-34,-8],[-40,-24],[-52,-38],[-60,-58]],_AP=[[26,-62],[44,-58],[54,-44],[46,-28],[34,-16],[30,-4],[22,-8],[18,-24],[20,-44]],_NM=[[26,38],[44,34],[62,46],[66,62],[54,86],[40,96],[34,76],[24,58]],_CA=[[84,-60],[104,-58],[116,-40],[100,-24],[86,-34]],_PH=[[92,4],[116,0],[132,20],[128,50],[108,60],[96,40]],_AS=[[-150,-60],[-112,-66],[-92,-50],[-98,-26],[-116,-8],[-146,-14]];
function diaCau(x,y,r,o={}){const {xoay=0,cl=1,ang=-2.3,sea='#1fa3e8',land='#5fce74',toi=0,ve,atmo='#7fe3ff'}=o,S=mix(sea,'#1b2350',toi),L=mix(land,'#39406b',toi);
  sphere(x,y,r,S,{ang,atmo,draw(R){const k=R/100;g.save();g.scale(k,k);
    for(let w=-1;w<=1;w++){const dx=xoay+w*330;g.save();g.translate(dx,0);const m=(a,e)=>{for(const z of[1.12]){const cx=a.reduce((q,p)=>q+p[0],0)/a.length,cy=a.reduce((q,p)=>q+p[1],0)/a.length;khoi(a.map(([p,q])=>[cx+(p-cx)*z,cy+(q-cy)*z]),mix(S,'#8ff5e0',.45*(1-toi)))}};
      for(const a of[_BM,_AP,_NM,_CA,_PH,_AS])m(a);oval(8,28,12,9,mix(S,'#8ff5e0',.6*(1-toi)));for(const a of[_BM,_AP,_NM,_CA,_PH,_AS]){khoi(a,L);trong(a,()=>{khoi(a.map(([p,q])=>[p+5,q+6]),dark(L,.16));const cx=a.reduce((q,p)=>q+p[0],0)/a.length,cy=a.reduce((q,p)=>q+p[1],0)/a.length;khoi(a.map(([p,q])=>[cx+(p-cx)*.7-3,cy+(q-cy)*.7-3]),L);tia(9,(i,z)=>oval(cx+(z-.5)*50,cy+(rand(i+5)-.5)*70,5,2.4,lite(L,.25)))})}
      if(ve)ve();g.restore()}g.restore();
    if(cl)for(let i=0;i<13;i++){const yy=(rand(i+7)-.5)*1.8*R,xx=(frac(rand(i)+T*.006+xoay/330)-.5)*3*R,w=R*(.28+.4*rand(i+3));g.save();fade(.85*cl*(1-toi*.6));box(xx,yy,w,R*.045,'#ffffff',R*.03);box(xx+R*.09,yy-R*.04,w*.5,R*.045,'#ffffff',R*.03);box(xx+R*.14,yy+R*.04,w*.55,R*.035,'#ffffff',R*.02);g.restore()}}})}
function duoiLua(x,y,r,h,L,o={}){ // đuôi lửa: h = hướng bay
  const {t=T,a=1}=o;g.save();fade(a);g.translate(x,y);g.rotate(h+PI);const f=(w,l,c,q)=>{const p=[[0,-w]];for(let i=1;i<=6;i++)p.push([l*i/6,-w*(1-i/6.4)+r*.09*sin(i*2.3-t*13+q)]);for(let i=6;i>=1;i--)p.push([l*i/6-r*.1,w*(1-i/6.4)+r*.09*sin(i*1.9-t*15+q)]);p.push([0,w]);khoi(p,c)};
  f(r*1.18,L,'#a3218f',0);f(r*1.02,L*.84,'#f2345f',1);f(r*.84,L*.66,'#ff7a2a',2);f(r*.62,L*.48,'#ffc93d',3);f(r*.4,L*.3,'#fff3b0',4);for(let i=0;i<14;i++){const q=frac(rand(i)+t*1.4);dot(L*q*1.1,(rand(i+4)-.5)*r*1.9*(1-q*.4),r*.07*(1-q)+2,i%2?'#ffd34d':'#ff8a3d')}g.restore()}
function epKhi(x,y,r,h,k){ // lớp khí bị nén trước mũi
  g.save();g.translate(x,y);g.rotate(h);for(const[q,c]of[[1.34,'#c7268f'],[1.25,'#ff4a4a'],[1.17,'#ff9a2a'],[1.09,'#ffe26a'],[1.03,'#ffffff']]){g.save();fade(k);const z=q+.012*sin(T*21+q*9);g.beginPath();g.moveTo(-r*.5,-r*z*1.02);g.quadraticCurveTo(r*z*1.02,-r*z*1.06,r*z*1.08,0);g.quadraticCurveTo(r*z*1.02,r*z*1.06,-r*.5,r*z*1.02);g.quadraticCurveTo(r*.2,0,-r*.5,-r*z*1.02);fill(c);g.restore()}g.restore()}
function khiCon(x,y,r,o={}){const {so=0,bep=0,h=0,c='#d8f7ff',seed=0}=o;at(x,y,h,1-bep*.7,1+bep*.35);for(let i=0;i<7;i++){const a=i/7*TAU;dot(cos(a)*r*.55,sin(a)*r*.5,r*.56,dark(c,.1))}for(let i=0;i<7;i++){const a=i/7*TAU;dot(cos(a)*r*.5-r*.05,sin(a)*r*.46-r*.08,r*.52,c)}g.rotate(-h);eyes(0,-r*.1,r*.2,{gap:2.3,look:[.8,-.7],shut:bep>.4?1:0,mood:so,bc:'#1b4a7a'});mouth(0,r*.32,r*.5,{open:.4+so*.5,c:'#1b4a7a'});done()}
// chợ Bến Thành nhìn từ cửa Nam: tháp đồng hồ mái chóp giữa mặt tiền thấp dài, cổng vòm, mái ngói
function benThanh(x,y,s,r=0){at(x,y,r,s);const V='#ffe9a8',V2='#e8c27a',N='#c8573f',N2='#973a35';
  poly([[-330,-92],[-300,-140],[300,-140],[330,-92]],N);for(let i=0;i<22;i++)line(-300+i*28,-138,-322+i*30,-94,N2,4);box(-316,-94,632,100,V,3);box(-316,-94,632,10,'#fff6d0');for(let i=0;i<10;i++){if(i===4||i===5)continue;const X=-288+i*60;box(X,-66,40,70,N2,4);box(X+4,-60,32,30,'#5fd0c0',2);poly([[X-8,-64],[X+48,-64],[X+54,-46],[X-14,-46]],i%2?'#ff7f5a':'#ffffff')}
  // khối giữa ba tầng
  box(-112,-170,224,176,V,3);box(40,-170,72,176,V2,0);box(-122,-178,244,14,'#fff6d0',3);
  g.beginPath();g.arc(0,-40,46,PI,0);g.lineTo(46,6);g.lineTo(-46,6);g.closePath();fill('#5c2a2a');g.beginPath();g.arc(0,-40,36,PI,0);g.lineTo(36,6);g.lineTo(-36,6);g.closePath();fill('#2f1630');for(const d of[-1,1])box(d*82-15,-60,30,66,N2,14);
  box(-104,-148,208,46,'#c8303f',5);text(0,-125,'CHỢ BẾN THÀNH',25,{c:'#fff3c0',w:900,qa:false});
  box(-76,-300,152,128,V,3);box(28,-300,48,128,V2);box(-86,-306,172,14,'#fff6d0',3);box(-86,-184,172,12,'#fff6d0',3);
  dot(0,-240,48,N2);dot(0,-240,40,'#ffffff');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*32,-240+sin(a)*32,cos(a)*37,-240+sin(a)*37,'#5c2a2a',4)}const w=T*1.2;line(0,-240,cos(w)*28,-240+sin(w)*28,'#1b0b3a',5);line(0,-240,cos(w/12-1)*19,-240+sin(w/12-1)*19,'#1b0b3a',6);
  // lầu nhỏ và mái chóp bốn dốc
  box(-60,-344,120,40,V2);for(let i=0;i<4;i++)box(-50+i*28,-338,18,34,N2,8);poly([[-104,-340],[-66,-392],[66,-392],[104,-340]],N);poly([[-104,-340],[104,-340],[96,-330],[-96,-330]],N2);poly([[-46,-390],[0,-452],[46,-390]],N);poly([[0,-452],[46,-390],[10,-390]],N2);line(0,-452,0,-486,N2,6);dot(0,-488,7,'#ffd34d');done()}
KZ.enter({'ha-noi-sai-gon':{type:'wipe',dir:'left',len:.5},'cham-bien':{type:'push',dir:'up',len:.5}});
KZ.film({
'tang-da'(s){vaoNgan(s,0,['#1b1250','#4a2a9a'],()=>{const u=s.p,t2=s.at('Mỗi giây'),v=smooth((s.t-t2+.35)/.8);
    g.save();space({c:['#120a3a','#2a1466','#5a2390'],neb:['#7a2fb0','#e0407f','#1f6fd0'],dx:-s.t*(30+700*v)});
    const er=lerp(230,330,u)+260*v;diaCau(lerp(330,250,u)-120*v,lerp(800,760,u),er,{xoay:-10+s.t*1.2});moon(lerp(620,520,u)-60*v,lerp(230,150,v),58);
    if(v>0)speedLines({n:34,c:'#cfd8ff',a:.5*v,sp:-3.2,ang:-.42,len:520});
    const X=lerp(2300,1240,outCubic((s.t-.9)/2))+90*v,Y=lerp(60,450,outCubic((s.t-.9)/2))-40*v,R=lerp(150,320,outCubic((s.t-.9)/2));
    for(let i=0;i<26;i++){const q=frac(rand(i)+s.t*.5),a=rand(i+4)*TAU;rock(X+cos(a)*R*.7+q*900,Y+sin(a)*R*.7-q*420,(5+13*rand(i+9))*(1-q*.6),{c:'#7a68a8',seed:i,rot:s.t*2+i})}
    thienThach(X,Y,R,{rot:s.t*.34,ang:2.6});
    if(v<1){g.save();fade(1-v);ruler(X-R*.98,Y+R+66,R*1.96,'10 km',{p:s.on('mười ki lô mét',.6),size:62,up:false});g.restore()}
    tag(1330,930,'20 km mỗi giây',{p:s.on('hai mươi ki lô mét',.45,.2),size:70,b:'#f2245f'});g.restore()},1.6)},

'ha-noi-sai-gon'(s){const c=s.at('Bạn còn')-.25;if(s.t<c){ // đường chân trời cong, hai đầu là hai thành phố
    const f=s.hit('nó mất')+.1,u=clamp(f/1.7),z=1.04;camera(960,540,z);bg('#ffb36b','#ff7f8f','#8a4ad0','#2f2a9a');stars({n:60,a:.5});sun(960,560,120,{halo:3});
    clouds(5,{c:'#ffd9c0',y0:250,y1:430,s:.9});const vong=(r,c)=>dot(960,540+r+0,r,c);
    at(0,0);peaks(860,'#a34f9f',{n:9,h:200,snow:null,seed:5});done();dot(960,3680,2900,'#7a3a98');dot(960,3730,2900,'#2f9f8a');dot(960,3790,2900,'#237a78');for(let i=0;i<46;i++){const a=-PI/2+(i-23)*.0145,x=960+cos(a)*2900,y=3730+sin(a)*2900;if(abs(x-960)<470)i%3?oval(x,y+8,26,18+8*rand(i),i%2?'#3cb88a':'#2a9180'):cayCo(x,y+10,.2+.06*rand(i),'#3cb88a','#7a3a5c',{l:20})}
    // Hà Nội: Tháp Rùa. Sài Gòn: chợ Bến Thành
    at(340,900,-.13,1.25);oval(0,14,190,34,'#4fd0e0');oval(0,4,92,22,'#7bd06a');const tr=(w,h,y,n)=>{box(-w/2,y-h,w,h,'#ffe3b0');box(w*.18,y-h,w*.32,h,'#e8b87f');for(let i=0;i<n;i++){const q=-w/2+w*(i+.5)/n;g.beginPath();g.arc(q,y-h*.42,w/n*.27,PI,0);g.rect(q-w/n*.27,y-h*.43,w/n*.54,h*.43);fill('#8a4a3a')}box(-w/2-8,y-h-9,w+16,10,'#c9785a',3)};tr(150,62,0,4);tr(112,50,-70,3);tr(74,44,-128,1);poly([[-52,-180],[0,-226],[52,-180]],'#c9785a');dot(0,-228,7,'#ffd34d');done();
    benThanh(1500,890,1.12,.1);
    tag(340,985,'Hà Nội',{p:s.on('Hà Nội',.4),size:56,b:'#7a2f9a'});tag(1470,985,'Sài Gòn',{p:s.on('Sài Gòn',.4),size:56,b:'#7a2f9a'});
    // máy bay cất cánh cùng lúc, hì hục; tảng đá vọt qua đầu
    const q0=s.t/3.8,PX=lerp(470,690,q0),PY=lerp(640,470,q0)+5*sin(s.t*9)+(f>0?22*sin(f*16)*exp(-f*2):0);at(PX,PY,-.3+(f>0?.25*sin(f*13)*exp(-f*2):0),.92);for(let i=0;i<5;i++){const z=frac(s.t*1.4+i/5);g.save();fade(.7*(1-z));dot(-150-130*z,14+20*z,12+20*z,'#fff0e0');g.restore()}khoi([[-150,-6],[-120,-34],[60,-40],[130,-20],[156,6],[120,26],[-60,28],[-140,12]],'#ffffff');khoi([[-150,6],[-40,10],[156,6],[120,26],[-60,28],[-140,12]],'#c8d4f0');khoi([[-146,-10],[-190,-90,1],[-150,-92,1],[-96,-28]],'#19b8a6');khoi([[20,4],[-60,78,1],[-26,80,1],[66,8]],'#8fa4d8');for(let i=0;i<6;i++)dot(-70+i*28,-12,7,'#2f7fe0');khoi([[104,-24],[130,-20],[142,-6],[108,-8]],'#2f7fe0');eye(120,-2,0,{});done();
    // cung bay
    const A=[330,560],M=[960,60],B=[1500,590];if(f>0){g.save();for(let i=0;i<40;i++){const q=i/40*u;if(q<u){const p=quad(A,M,B,q);dot(p[0],p[1],5+26*pow(q/max(u,.01),2),i%3?'#ff9a3d':'#ffe26a')}}g.restore()}
    const p=quad(A,M,B,u),p2=quad(A,M,B,u+.02),h=atan2(p2[1]-p[1],p2[0]-p[0]);if(f>0&&u<1){duoiLua(p[0],p[1],74,h,330);thienThach(p[0],p[1],78,{rot:s.t*3,hot:1,huong:h,ang:h})}
    else if(f<=0){const lay=smooth((f+1.2)/1);const[r1,r2]=shake(14*lay);const X=lerp(-160,330,outBack(s.t/.55))-70*lay+r1,Y=560+34*lay+r2;thienThach(X,Y,84,{rot:s.t*(1+5*lay),hot:lay*.8,huong:-.8});if(lay>0)for(let i=0;i<8;i++){const z=frac(s.t*2+i/8);dot(X-90-110*z,Y+50+30*rand(i)*z,14*(1-z)+3,'#ffd0a0')}}
    if(u>=1){burst(1500,590,f-1.7,{r:300,c:['#fff3b0','#ffd34d','#fff']});}
    tag(960,130,'< 1 phút',{p:s.on('chưa tới một phút',.4,.1),size:84,b:'#f2245f'});done()}
  else{ // trong khoang máy bay
    const t=s.t-c,q=s.hit('cài dây');const[a,b]=shake(q>0?16*exp(-q*3):0);camera(960-a,540-b,lerp(1.06,1.12,smooth(t/3)));bg('#ffd98f','#ffeec9','#fff6e0');for(let i=0;i<4;i++){const x=120+i*560;box(x-150,110,300,420,'#e8c48f',130);box(x-130,130,260,380,'#ffffff',116);g.save();g.beginPath();g.roundRect(x-112,148,224,344,100);g.clip();g.fillStyle=vgrad(148,492,'#2f7fe0','#8fe3ff');g.fillRect(x-120,140,240,360);cloud(x-60+30*sin(t+i),430,.7);if(q>0){const X=lerp(-500,2500,q*1.6);duoiLua(X,300+q*60,90,.12,900);dot(X,300+q*60,60,'#fff3b0')}g.restore();curve(x-90,200,x-60,170,x-20,166,'#ffffff',9)}
    box(-100,560,W+200,16,'#e8b87f');box(-100,576,W+200,600,'#7ac7c0');giat(30,-50,600,W+100,460,'#5fb0ac',{w:90});
    for(let i=0;i<5;i++){box(-60+i*430,-40,410,130,'#fff3d9',26);box(-60+i*430,70,410,20,'#e8c48f',10);box(100+i*430,40,90,14,'#c9a06a',7)}const seat=x=>{box(x-250,360,330,620,'#d9446a',60);box(x-250,360,80,620,'#a82f58',40);box(x-230,380,250,120,'#ff7f9a',40);box(x-280,800,520,240,'#d9446a',50);box(x-280,800,520,40,'#ff7f9a',20)};seat(250);folk(4,270,1010,2.2,{pose:'sit',shut:1,smile:.2,lean:-.06});if(q<=0)for(let i=0;i<3;i++){const z=frac(t*.5+i/3);g.save();fade(sin(z*PI));text(400+80*z,560-160*z,'z',38+34*z,{c:'#7a3a98',qa:false});g.restore()}seat(960);
    folk(0,980,1010,2.35,{pose:'sit',look:[.1,q>0?-.3:.9],mood:.9,open:q>0?.6:.15,lh:[-6+16*sin(t*9),-14+8*cos(t*7)],rh:[60-14*sin(t*8),-16+8*sin(t*11)],smile:-.3});
    const X=980+2.35*(-6+16*sin(t*9)),Y=1010+2.35*(-92-14+8*cos(t*7)),U=980+2.35*(60-14*sin(t*8)),V=1010+2.35*(-92-16+8*sin(t*11));curve(720,960,800,1000,X,Y,'#ffc23c',34);at(X,Y,.3);box(-44,-32,92,64,'#e6ebfa',10);box(-20,-15,48,30,'#7d86b0',5);done();curve(1290,960,1230,1010,U,V,'#ffc23c',34);at(U,V,-.3);box(-56,-20,84,40,'#e6ebfa',8);done();
    box(1500,330,520,760,'#d9446a',60);box(1500,330,80,760,'#a82f58',40);box(1600,560,300,240,'#b8395f',20);folk(3,1990,1160,2.1,{pose:'sit',dir:-1,mood:q>0?1:0,open:q>0?.8:0});done()}},

'khi-quyen'(s){const f=s.at('Trăm'),e=s.at('sáu giây')+.4,u=clamp((s.t-.1)/(s.d-.7)),h=100*(1-u),H0=2.094,dr=[cos(H0),sin(H0)];const[a,b]=shake(5+16*u);
  const mau=h>60?mix('#1a1258','#120a3a',(h-60)/40):h>25?mix('#2f5fe0','#1a1258',(h-25)/35):mix('#5fd8f0','#2f5fe0',h/25),duoi=h>60?mix('#3f3fc0','#2a1a80',(h-60)/40):h>25?mix('#5fc8f5','#3f3fc0',(h-25)/35):mix('#c8fff0','#5fc8f5',h/25);
  g.save();g.translate(a,b);bg(duoi,mau);stars({n:90,a:clamp((h-35)/40),dx:s.t*260,dy:-s.t*440});
  for(let i=0;i<20;i++){const z=.5+.9*rand(i),q=frac(rand(i*3)+s.t*(.5+.35*z)),x=lerp(-300,1500,rand(i+5))+q*900,y=lerp(1300,-300,q);g.save();fade(clamp((70-h)/40)*.95);cloud(x,y,z*1.1,h<25?'#ffffff':'#b8d8ff');g.restore()}
  speedLines({n:36,c:'#ffffff',a:.35,sp:3.4,ang:H0,len:460});
  const X=1090,Y=400,R=235,k=s.on('Không khí',.9,.3)*.75+.25*smooth(s.t);glow(X,Y,R*3.2,'#ff8a3d',.55*k);epKhi(X,Y,R,H0,k);duoiLua(X,Y,R*1.12,H0,1150,{a:k});thienThach(X,Y,R,{rot:s.t*.9,hot:k,huong:H0,ang:H0-1});
  // các cục khí chạy không kịp
  const kk=s.on('Không khí phía trước',.4,.2);if(kk>0)for(let i=0;i<11;i++){const q=frac(rand(i*2.3)+s.t*(.42+.2*rand(i))),d=lerp(980,R*1.12,q),w=(rand(i+6)-.5)*lerp(1050,430,q),px=X+dr[0]*d-dr[1]*w,py=Y+dr[1]*d+dr[0]*w,bp=smooth((q-.84)/.12);g.save();fade(kk*(1-smooth((q-.94)/.06))*smooth(q*8));khiCon(px+4*sin(s.t*30+i),py,46+26*rand(i+2),{so:1,bep:bp,h:H0,c:mix('#d8f7ff','#fff09a',bp)});g.restore()}
  tag(330,170,`Cao ${vn(max(0,h))} km`,{p:smooth(s.t/.4),size:78,b:'#1b1258',r:0});if(s.on('sáu giây')>0)tag(330,310,'≈ 6 giây',{p:s.on('sáu giây',.4),size:62,b:'#f2245f'});g.restore()},

'cham-bien'(s){const f=s.at('đáy đã đụng'),u=pow(clamp((s.t+.5)/(f+.55)),1.7),k=s.hit('đáy đã đụng'),R=372,sy=880,X=860+(1-u)*420,Y=sy-R+22-(1-u)*760,z=lerp(1.0,1,s.p);const[a,b]=shake(k>0&&k<.5?16:3);
  camera(960-a,540-b,z);bg('#d7fff0','#6fe3e6','#2f9fe0','#3f5fd0');glow(X,Y,900,'#ffd98a',.55);for(let i=0;i<8;i++){const y=lerp(730,250,rand(i*4)),x=frac(rand(i)+s.t*.004)*2300-200;cloud(x,y,.4+.5*rand(i+2),i%2?'#ffffff':'#e6fbff')}
  g.save();fade(s.on('đỉnh của nó',.6,.2));// Ê-vơ-rét dựng cạnh để so
  const m=lerp(700,0,s.on('đỉnh của nó',.7,.2,outCubic)),ex=1560,top=sy-R*2*.885;g.translate(0,m);const ne=[[1230,sy+20,1],[1330,sy-190],[1400,sy-300],[1470,sy-520],[ex,top,1],[1640,sy-500],[1700,sy-380],[1790,sy-230],[1900,sy+20,1]];khoi(ne,'#6a62c8');trong(ne,()=>{poly([[ex,top-10],[1680,sy-420],[1640,sy-200],[1760,sy+40],[1950,sy+40],[1950,top]],'#4a3f9f');poly([[ex,top-20],[1400,sy-330],[1450,sy-340],[1480,sy-440],[1510,sy-360],[1550,sy-470],[1590,sy-380],[1620,sy-450],[1660,sy-370],[1720,sy-380]],'#ffffff');poly([[ex,top-20],[1590,sy-380],[1620,sy-450],[1660,sy-370],[1720,sy-380]],'#c9d2f5')});box(ex-3,top-64,6,66,'#fff3d4');poly([[ex,top-64],[ex+54+5*sin(s.t*8),top-48],[ex,top-32]],'#f2245f');g.restore();
  epKhi(X,Y,R*.93,2.094,.9);duoiLua(X,Y,R*.97,2.094,1500);thienThach(X,Y,R,{rot:s.t*.1,hot:.9,huong:2.094,ang:-2.4,seed:4});
  song(sy,H+60,'sang',{v:1});if(k>-.05){for(const d of[-1,1])khoi([[X+d*40,sy+10],[X+d*(150+120*min(k,1)),sy-90*min(k*3,1)],[X+d*(270+150*min(k,1)),sy-150*min(k*3,1),1],[X+d*(330+130*min(k,1)),sy-40],[X+d*420,sy+12]],'#ffffff');glow(X,sy,430,'#fff3b0',.9);for(let i=0;i<18;i++){const q=frac(k*1.2+i/18),d=(i%2?1:-1);dot(X+d*(120+330*q+40*rand(i)),sy-240*q*(1-q)*3.2*rand(i+3),12*(1-q)+3,'#ffffff')}for(let i=0;i<4;i++){const q=frac(k*.8+i/4);g.save();fade(1-q);g.beginPath();g.ellipse(X,sy+20,260+760*q,18+50*q,0,0,TAU);pen('#ffffff',9*(1-q)+1);g.restore()}}
  const noi=(x,y,w,ve)=>{g.save();g.beginPath();g.rect(-200,-200,W+400,y+200);g.clip();ve();g.restore();for(let i=0;i<2;i++){g.beginPath();g.ellipse(x,y+i*9,w*(1+.22*i+.05*sin(s.t*3+i)),13+i*7,0,0,TAU);pen(i?'#8df0ea':'#ffffff',6-i*2)}};
  noi(290,sy+92,170,()=>thanLanBien(330,sy+16+8*sin(s.t*2),.92,{open:k>-.6?.8:.1,look:[.6,-.9]}));noi(700,1032,84,()=>{at(690,1000+6*sin(s.t*2+1),.1,1);dongHo(0,0,74,{hand:0,icon:0,lit:0,song:1,nhin:[-.7,-.8]});done()});
  const r1=s.on('đỉnh của nó',.5,-.1);tag(430,130,'Đá: 10 km',{p:r1,size:58,b:'#4a2a8a',r:0});tag(1560,min(1000,sy+70),'Everest: 8,8 km',{p:s.on('Ê vơ rét',.4,.3),size:52,b:'#4a2a8a',r:0});if(r1>0){g.setLineDash([18,14]);line(X-120,Y-R*.98,lerp(X-120,1840,r1),Y-R*.98,'#ffffff',6);g.setLineDash([])}done()},

'tich'(s){const a=s.at('Tích'),b=s.at('một nấc')+.45,k=s.t-b;if(k<.05){const R=1500,q=elastic((s.t-a-.1)/.5),ki=lerp(.02,.34,q),c=giuaDH(.35,R);camera(c[0]*.86+960,c[1]*.86+540,lerp(1.05,1.35,smooth(s.t/b)),0);bg('#2a1055','#7a2f8f');dongHo(960,540,R,{k:ki,lit:1,icon:0});for(let i=0;i<14;i++){const th=lerp(gocDH(0),gocDH(1),i/13),r=bkDH(th,R)*.985;line(960+cos(th)*r,540+sin(th)*r,960+cos(th)*r*.86,540+sin(th)*r*.86,'#5c2a1e',i%4?7:13)}done();vignette(.45);if(k>-.12){dim(.9*clamp((k+.12)/.14),'#ffffff');for(let i=0;i<5;i++)ring(960,540,120+i*190+500*(k+.12),'#ffd34d',26)}}
  else{const u=clamp(k/2.4);bg('#0d0730','#1d0f52','#3a1a7a');stars({a:clamp(k/1.2)});const[x,y]=shake(12*exp(-k));camera(960-x,540-y,lerp(1.25,1,outCubic(u)));diaCau(960,1150,900,{xoay:-6,ve(){dot(8,29,2+9*outCubic(u),'#ff5a2a')}});const X=1030,Y=1150-900+20+640*.62;const px=960+8*9,py=1150+29*9;
    // quả cầu lửa nhìn từ quỹ đạo
    const r=640*outCubic(u);for(let i=0;i<22;i++){const A=-PI+i/21*PI,l=r*(1.15+.55*rand(i+2));poly([[1030+cos(A-.03)*r*.4,640+sin(A-.03)*r*.4],[1030+cos(A)*l,640+sin(A)*l],[1030+cos(A+.03)*r*.4,640+sin(A+.03)*r*.4]],i%2?'#ffb02e':'#ff5a3d')}
    for(const[q,c]of[[1,'#c7268f'],[.86,'#ff4a4a'],[.7,'#ff9a2a'],[.52,'#ffe26a'],[.34,'#ffffff']])blob(1030,650,r*q,c,{n:16,amp:.045,seed:q*9,sp:1.2,sy:.84});for(let i=0;i<3;i++){g.save();fade((1-u)*.8);g.beginPath();g.ellipse(1030,680,r*(1.3+i*.4),r*(.4+i*.12),0,0,TAU);pen('#fff3b0',16*(1-u)+2);g.restore()}
    for(let i=0;i<40;i++){const A=-PI*rand(i),d=r*(1+.9*rand(i+8))*clamp(k*1.2);dot(1030+cos(A)*d,650+sin(A)*d,4+9*rand(i+3),i%2?'#ffd34d':'#ff7a3d')}done();dim(.9*(1-smooth(k/.75)),'#ffffff')}}
});

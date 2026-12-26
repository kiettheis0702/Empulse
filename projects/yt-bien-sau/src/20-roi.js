// ================= CHƯƠNG 1 (nửa sau): Vụn ra đời, rơi, bị ăn lần một =================
KZ.enter({'vet-mui':{type:'fade',c:'#063a52',len:.4},'phong':{type:'push',dir:'left',len:.4},'trong-ruot':{type:'fade',c:'#1a0418',len:.35},'chin-phan-muoi':{type:'wipe',dir:'up',len:.5}});
function xeDua(x,y,s,o={}){const {t=T,no=0}=o;at(x,y,0,s);softShadow(0,66,300,20,.4);path('M-250-20L-262-96L-200-96L-190-20Z','#b01238');box(-284,-112,104,20,'#ff2f4e',6);path('M-250 34C-262-10-200-36-120-40L-40-86C0-100 40-96 60-60L110-34C190-26 260 6 320 30L320 44H-250Z','#ff2f4e');path('M-250 34C-150 10 100 20 320 34V44H-250Z','#b01238');path('M-60-44L-20-74H26L44-44Z','#1b0b3a');box(270,34,100,14,'#ff6a7c',6);dot(4,-86,34,'#ffd23a');box(-2,-98,38,20,'#1b0b3a',9);if(s>.62)text(22,-14,'1',50,{c:'#fff',w:900});for(const X of[-170,210]){dot(X,34,56,'#1b0b3a');dot(X,34,44,'#3a2a66');dot(X,34,20,'#ffd23a');for(let i=0;i<5;i++)line(X,34,X+cos(i*TAU/5+t*no)*40,34+sin(i*TAU/5+t*no)*40,'#1b0b3a',5)}done()}
const nha=(x,y,w,h,c,i)=>{box(x,y-h,w,h,c,6);box(x+w*.8,y-h,w*.2,h,dark(c,.2));box(x+w*.12,y-h+34,w*.22,60,'#ffe9b0',6);box(x+w*.45,y-h+34,w*.22,60,'#ffe9b0',6);if(h>330){box(x+w*.12,y-h+130,w*.22,60,'#7ad8e8',6);box(x+w*.45,y-h+130,w*.22,60,'#ffe9b0',6)}maiBat(x+w*.4,y-140,w*.76,['#ff5f6d','#ff9d3a','#12a58c','#7a5fe8'][i%4]);box(x+w*.1,y-76,w*.26,76,dark(c,.4),6);box(x+w*.45,y-76,w*.3,50,'#fff4d8',6)};
KZ.film({
'ra-doi'(s){
  nenNgoc({v:30});dim(.12,'#043a5a');const X=960,Y=560,d=s.on('dính vào nhau',.9,.35,outCubic),v=s.on('vỏ cũ',.7,.3,outBack),b=s.on('hạt bụi',.6,.25,outBack),n=s.on('chất nhầy',1.1,.2),r=s.hit('ra đời'),R=clamp((r+.1)/.55);
  rays(X,Y,{c:'#fffbd0',a:.22+.2*R,n:18,r:1200});glow(X,Y,560,'#fffbd0',.35+.3*R);
  if(R<1){camera(X,Y,1.45+.06*sin(s.t*3)+.12*max(0,1-abs(s.hit('vỏ cũ')-.5)*2)+.12*max(0,1-abs(s.hit('hạt bụi')-.5)*2));const q=1-R;const xac=['#c9c08a','#7a7a6a','#f0ead0'];
    const M=[[-1,-.4,-104,-40,0],[1,-.7,96,-66,1],[-.7,.9,-46,86,2],[.9,.7,92,74,3]];
    M.forEach(([a,c,ex,ey,i])=>{const k=clamp(d*1.5-i*.16),x=lerp(X+a*860+40*sin(s.t+i),X+ex,k),y=lerp(Y+c*440+30*cos(s.t+i),Y+ey,k)-0;if(i<2)taoTron(x,y,1.15*q+.2,{mau:xac,r:s.t*(1-k)+i,nut:1,xanh:i===0?1:0,mat:{shut:1,smile:-.3}});else{at(x,y,s.t*(1-k)+i,q);i===2?taoThuyen(0,0,.85,0,1):taoTamGiac(0,0,.9,0,3);done()}});
    if(d>=1)for(let i=0;i<3;i++)shock(X,Y,s.t-s.at('dính vào nhau')-.55-i*.1,{r:300,c:'#fff',w:14});
    if(v>0){at(lerp(1980,X-150,v),lerp(140,Y+100,v),lerp(3,.4,v),2.2*q);khoi('M-34 6C-30-34 26-38 36-4C24 6 6 12-4 26C-16 20-26 14-34 6Z','#ff8a4c',()=>oval(10,14,40,16,'#d9543f'));path('M-24-6Q-2-22 24-10','#ffd2a0',5);for(let i=0;i<4;i++)curve(-20+i*14,14,-26+i*16,30,-34+i*20,40,'#ff8a4c',4);done()}
    for(let i=0;i<4;i++)if(b>0){const k=clamp(b*1.4-i*.13);at(lerp(200+i*300,X+[150,-30,60,170][i],k),lerp(-120,Y+[20,-150,140,-20][i],k),i+s.t*(1-k)*3,q*1.5);poly([[-16,-10],[4,-20],[20,-4],[10,16],[-12,14]],['#8a5bd6','#d9822b'][i%2]);poly([[-16,-10],[4,-20],[8,-2],[-6,4]],['#c3a0ff','#ffc06a'][i%2]);done()}
    if(n>0){for(let j=0;j<3;j++){g.beginPath();for(let i=0;i<=70*n;i++){const a=i/70*TAU*1.5+j*2.1+s.t*.8,q2=220+36*sin(a*3+j+s.t*2)-j*22;g.lineTo(X+cos(a)*q2,Y+sin(a)*q2*.86)}pen(['#ff9fc8','#ffd0e4','#ff7fb0'][j],[34,18,9][j]*(1-R*.6))}}done()}
  if(R>0){const k=elastic(R);vun(X,Y,2.5*k,{tam:r<.75?'choang':'haha',r:(1-R)*2});burst(X,Y,r,{r:640,n:40,size:26,c:['#ffffff','#ffd23a','#ff9fc8',XANH]});shock(X,Y,r,{r:900})}
  tienCanh('#0a5f86',{l:[[6,60,980,1.5,.5],[2,1860,1010,1.2,.2]]})},
'tuyet-bien'(s){
  bg('#ff7f8a','#ffa27a','#ffd08a');for(let i=0;i<9;i++)dai(120+i*120,i%2?'#ff8f8255':'#ffc07a55',{seed:i,h:70,amp:30});for(let i=0;i<14;i++)spark(90+rand(i)*1740,60+rand(i+7)*620,14+16*nhip(s.t,.7,i),'#fff4d8',s.t*.2);
  box(-20,850,W+40,260,'#8a2f6a');box(-20,850,W+40,20,'#c2508a');softShadow(960,880,420,40,.5);
  const f=s.on('cho tới khi',.75,.15,inOut),c=cos(f*PI),sau=f>.5,X=960,Y=430;
  // đế và quả cầu xoay lưng
  path('M650 868C660 780 720 740 770 730H1150C1200 740 1260 780 1270 868Z','#5a1f6e');path('M690 848C700 790 740 762 790 756H1130C1180 762 1220 790 1230 848Z','#7a3a9a');
  at(X,Y,0,abs(c)<.03?.03:abs(c),1);dot(0,0,366,'#ffffff55');
  clip(()=>g.arc(0,0,350,0,TAU),()=>{if(!sau){box(-400,-400,800,800,vgrad(-350,350,'#1a6fd0','#2fc6d8','#b6fff0'));for(let i=0;i<60;i++){const u=frac(rand(i)+s.t*(.05+.08*rand(i+3))),x=-340+rand(i+9)*680+20*sin(s.t+i),y=-360+u*720;dot(x,y,5+9*rand(i+4),i%3?'#fff':'#fff0c8');if(i%9===0)spark(x,y,20*nhip(s.t,1.5,i),'#fff')}oval(0,350,360,90,'#fff4d8');vun(0,30,1.75,{tam:'khoai',look:[.6,-.4],r:.12*sin(s.t*1.6)});
      }else{box(-400,-400,800,800,'#f7ecd0');box(-400,-400,800,120,'#e8d3a8');for(let i=0;i<3;i++){const p=seg(s.t,s.at('bảng thành phần')-.35+i*.32,s.at('bảng thành phần')+i*.32,x=>x);if(p<=0)continue;const y=-190+i*175;at(-190,y,0,outBack(p));if(i===0)taoTron(0,0,.55,{mau:['#c9c08a','#7a7a6a','#f0ead0'],nut:1,mat:{shut:1,smile:-.3}});else if(i===1){path('M-60-30C-20-70 40-60 56-20C74 10 60 40 66 64C50 78 44 40 30 34C20 60 10 70 0 66C-6 40-20 30-34 44C-40 80-60 78-58 50C-80 20-80-10-60-30Z','#ff9fc8');oval(-20,-24,24,9,'#fff',-.4)}else{at(0,0,.5);box(-62,-26,124,52,'#a8683a',26);box(-52,-20,96,16,'#d99a62',8);for(let j=0;j<3;j++)curve(-34+j*32,-26,-26+j*32,0,-34+j*32,26,'#7a4526',5);done()}done();text(72,y,['xác tảo','chất nhầy','phân'][i],72,{c:'#5a1f4a',w:900,align:'center',max:330});if(i<2)line(-270,y+88,270,y+88,'#d9c090',5)}}});
  ring(0,0,352,'#ffffff',12);if(!sau){ring(0,0,318,'#ffffffaa',16,3.4,4.3);dot(-120,-296,14,'#fff')}done();
  if(s.hit('bảng thành phần')>.9){const k=seg(s.hit('bảng thành phần'),.9,1.3);vun(lerp(960,1420,outBack(k)),690,1.15*k+.01,{tam:'luom',look:[-1,-.2],r:.15})}
  const e=s.hit('tuyết biển');tag(960,960,'TUYẾT BIỂN',{p:s.on('tuyết biển'),size:78,b:'#5a1f6e',c:'#ffe9b0',r:0})},
'cham-chap'(s){
  const d1=s.at('Mỗi ngày'),u=clamp((s.t-d1+.2)/(s.d-d1)),k=s.on('quãng đường',.6,.35,outCubic),mid=lerp(W+200,980,k);
  // trái: Vụn rơi, ngày đêm trôi
  const day=s.t*.33,dem=clamp(.5-.9*cos(day*TAU));nenNgoc({v:26,dem:dem*.75});const wl=170;box(0,-10,W,wl+10,vgrad(0,wl,mix('#bff0ff','#141a5a',dem),mix('#fff2c0','#5a4ab0',dem)));for(let i=0;i<2;i++){const a=frac(day+i*.5)*2;if(a<1){const x=lerp(80,lerp(1840,900,k),a),y=170-140*sin(a*PI);i?sun(x,y,48):moon(x,y,44)}}g.beginPath();g.moveTo(-20,wl+8);for(let i=0;i<=40;i++)g.lineTo(i*50,wl+9*sin(i*.8+s.t*2));g.lineTo(W+20,wl+50);g.lineTo(-20,wl+50);g.closePath();fill(mix('#8ff5d8','#4a6ad0',dem));
  const VX=lerp(960,470,k),VY=lerp(330,640,s.p);for(let i=0;i<9;i++){const y=240+i*96;line(VX-330,y,VX-(i%2?290:268),y,'#ffffffcc',7)}line(VX-330,240,VX-330,1010,'#ffffffcc',7);arrow(VX-240,240+20,VX-240,VY+30,'#ffe27a',14,1);
  tuyetNho(14,8,30);vun(VX,VY,1.75,{tam:s.t<d1?'vui':'chan',look:k>.5?[1,-.1]:[0,.8],keo:.5});
  // phải: đi bộ
  if(k>0){clip(()=>poly2([[mid,-10],[W+40,-10],[W+40,H+10],[mid-150,H+10]]),()=>{bg('#ff9a6a','#ffc87a','#ffe9b0');sun(1660,190,70);clouds(3,{y0:120,y1:260,s:.7,c:'#fff0d8'});const w=s.t*1.7,di=320*s.t;for(let i=-1;i<9;i++){const x=1000+i*290-frac(di*.9/290)*290,j=i+floor(di*.9/290);nha(x,840,262,300+130*rand(j),['#7a5fe8','#12a58c','#ff7f6a','#2f8fe0','#d3476a'][((j%5)+5)%5],((j%4)+4)%4)}
      box(700,840,1300,260,'#5a3a7a');box(700,840,1300,22,'#e8b48a');for(let i=0;i<8;i++)box(900+i*220-frac(di*1.1/220)*220,960,120,14,'#ffe9b0',6);folk(2,1440,930,1.95,{pose:'walk',t:s.t,sp:1.5,look:[.8,-.2],open:.3+.3*sin(s.t*5)})});
    g.beginPath();g.moveTo(mid,-10);g.lineTo(mid-150,H+10);pen('#ffffff',16)}
  tag(VX+290,290,'1 ngày',{p:s.on('Mỗi ngày'),size:66,b:'#12604a'});tag(VX+10,985,'100 m',{p:s.on('một trăm mét'),size:80,b:'#1b0b3a',c:'#ffe27a'});tag(1225,330,'hơn 1 phút',{p:s.on('hơn một phút',.5,.25),size:66,b:'#d3476a'})},
'bao-tuyet'(s){
  const k=s.on('Khắp đại dương',2.2,.4,inOut),dem=s.on('ngày đêm',1,.5),z=lerp(1.7,1,k);
  nenNgoc({v:70,dem});camera(960,lerp(700,540,k),z);
  const wl=130;box(-400,-500,W+800,630,vgrad(-200,wl,mix('#8fe0ff','#0e1450',dem),mix('#fff2c0','#4a3aa0',dem)));if(dem>.3){g.save();fade((dem-.3)*1.4);for(let i=0;i<40;i++)dot(rand(i)*W,rand(i+3)*110,2+3*rand(i+8),'#fff');moon(1500,64,40);g.restore()}if(dem<.8)sun(420,lerp(50,170,dem),52);
  g.beginPath();g.moveTo(-400,wl+60);for(let i=-6;i<=44;i++)g.lineTo(i*50,wl+10*sin(i*.8+s.t*2));g.lineTo(W+400,wl+60);g.closePath();fill(mix('#9ff7dc','#5a78e0',dem));
  g.save();g.beginPath();g.rect(-400,wl+20,W+800,1500);g.clip();
  tuyetNho(80,21,150,{r:9,a:.65,m:380});at(lerp(2150,300,s.p),430+30*sin(s.t),0,-1,1);rua(0,0,1.15,{tuyet:1});done();
  tuyetNho(60,51,230,{r:19,m:380});
  const B=[[360,300,.7,'binh',1],[1520,520,.85,'vui',2],[620,820,.8,'ngu',3],[1300,900,.65,'khoai',4]];B.forEach(([x,y,sc,tm,i])=>vun(x+30*sin(s.t+i),y+(s.t*36)%400-60,sc,{tam:tm,r:.2*sin(s.t+i),manh:0,core:0}));
  vun(960+20*sin(s.t*1.3),600,1.5,{tam:k>.4?'haha':'binh',look:[.9*sin(s.t*1.4),.1],keo:.6});tuyetNho(16,91,340,{r:44,a:.95,m:380,z0:.7});g.restore();done()},
'vet-mui'(s){
  bg('#c8e88a','#3fbf9a','#0f8a9a','#0a4f7a');dai(300,'#ffffff1c',{seed:3,h:180});dai(640,'#06406a66',{seed:7,h:500,amp:80});rai(8,33,-30,(i,x,y,z,r)=>bongPD(i,'#128a94',x,y,.6*z+.2,r,.5));lightShafts({a:.14,c:'#fffcc0'});
  const mui=s.on('vừa rơi',1.6,.1),ke=s.on('kẻ đang',1.1,.45,outCubic),lt=s.on('lần theo',1.2,.2),X=520,Y=lerp(560,760,s.p);
  const F=u=>[X+u*930+46*sin(u*7-s.t*2.2)*u,Y-30-u*560-60*sin(u*5+s.t*1.6)*u];
  // bóng kẻ rình
  if(mui>0){for(let j=0;j<3;j++){g.beginPath();for(let i=0;i<=40*mui;i++){const p=F(i/40);i?g.lineTo(p[0],p[1]+j*16-16):g.moveTo(p[0],p[1]+j*16-16)}pen(alpha('#ffe45c',[.35,.75,.35][j]),[70,20,40][j])}for(let i=0;i<16;i++){const u=frac(i/16+s.t*.1);if(u<mui){const p=F(u);dot(p[0]+20*sin(i*3),p[1]+24*cos(i*5),12*(1-u*.5),'#fff6b0')}}}
  if(ke>0){g.save();fade(.35+.65*ke);const cx=lerp(2500,1640,ke)-190*lt,cy=lerp(-60,280,ke)+90*lt;chanCheo(cx,cy,1.32,{dir:-1,r:-.36,mau:['#1a5a78','#0f3f60','#3f8fa0','#0a2c4a'],look:[.7,.6],mieng:.3+.3*lt,ruot(){}});g.restore();if(ke>.6)glow(cx-300,cy+60,150,'#ff2f4e',.5*(ke-.6)*2.5)}
  tuyetNho(12,5,50);vun(X,Y,2,{tam:lt>.2?'so':ke>.35?'lo':'vui',look:ke>.35?[1,-1]:[0,.6],keo:.8,r:lt>.2?.03*sin(s.t*40):0});
  tag(1120,880,'vệt mùi',{p:seg(s.hit('vệt mùi'),0,.4),size:62,b:'#8a5a12'});tienCanh('#073a5c',{l:[[5,40,1040,1.4,.2],[2,1840,1010,1.4,.1]]})},
'chan-cheo'(s){
  nenNgoc({v:20});const z=s.on('giáp xác chân chèo',1.1,.5,inOut),q=s.on('quái vật',.5,.2),d=s.on('đông nhất',1.3,.5);
  const vv=s.on('với Vụn',.8,.2,inOut)*(1-d),kk=lerp(lerp(1,1.5,vv),.6,d);camera(lerp(960,1330,vv),lerp(540,640,vv),kk);
  for(let i=0;i<30;i++){const k=clamp(d*2.4-(i%10)*.1);if(k>0){const x=-700+(i%6)*640+(floor(i/6)%2)*300,y=-330+floor(i/6)*430;if(abs(x-900)<760&&abs(y-520)<330)continue;dan('ccb'+i%3,1100,lerp(x+(i%2?2600:-2600),x+40*sin(s.t+i),outCubic(k)),y+20*sin(s.t*2+i),.62+.14*rand(i+4),.2*sin(i),1,()=>chanCheo(60,40,.72,{mau:[['#ffb04d','#e8703a','#fff0a0','#8f3a23'],['#5fd0c0','#1f8a9a','#d8fff0','#0f5068'],['#d98bff','#7a3fc0','#f6dcff','#3d1466']][i%3],t:1}))}}
  const S=lerp(3.1,1.42,z)*(1+.03*q*sin(s.t*30)*exp(-max(0,s.hit('quái vật'))*3));
  chanCheo(lerp(960-250*3.1,900,z),lerp(540+50*3.1,520,z),S,{look:[lerp(.2,.8,z),.8],mieng:.25+.6*q,mood:q>.4&&d<.3?-1:0,dir:1,r:.12*vv});
  const mm=s.on('một hai mi-li-mét',.6,.3)*(1-vv)*(1-d);if(mm>0)ruler(150,900,1400,'1–2 mm',{p:mm,size:78,up:false,c:'#fff'});
  if(z>.6)vun(1700,lerp(1200,800,outBack((z-.6)/.4)),.62,{tam:'so',look:[-1,-.6],r:.04*sin(s.t*38)});done()},
'phong'(s){
  const g0=s.hit('Lúc giật mình'),v=s.hit('phóng nhanh'),x5=s.on('Xe đua',.5,.2),di=v>0?v*2600:0,cam=v>0?min(1,v*3):0;
  if(v>.22&&x5<=0){                                       // máy lao theo
    const q=v-.22,vao=outCubic(q/.45),ph=q*5200,sh=shake(7);bg('#0f9fb0','#0b6fa0','#0a3f7c');for(let i=0;i<10;i++){const x=2300-((rand(i)*2600+ph*.35)%2900);oval(x,150+rand(i+4)*240,330,16,'#5ff0d055')}
    for(let i=0;i<9;i++){const x=2300-((i*330+ph*.7)%2970);at(x,330,0,1.9,.9);dot(0,0,60,['#ffd84d','#8df06a','#5ff0e0','#ff9d6b','#c69bff'][i%5]);done();oval(x+90,330,150,12,'#ffffff66')}box(0,385,W,34,'#ffe9b0');box(0,419,W,18,'#c99a5a');box(0,437,W,700,'#154f80');box(0,860,W,300,'#12406e');for(let i=0;i<6;i++){const x=2400-((i*480+ph*1.5)%2880);box(x-260,850,330,16,'#ffffffaa',8)}
    for(let i=0;i<30;i++){const x=2500-((rand(i)*3000+ph*(1.4+rand(i+3)))%3400);box(x-420,450+rand(i+7)*580,420,5+6*rand(i),i%3?'#bffbffaa':'#ffe45ccc',4)}
    // xe đua tụt lại, nhỏ dần
    const xx=lerp(560,250,smooth(q/1.4)),xs=lerp(1.1,.42,smooth(q/1.4));xeDua(xx,lerp(944,930,smooth(q/1.4)),xs,{no:9});if(q>.8)text(xx+90*xs,930-150*xs-40,'?!',74,{c:'#ffe27a'});
    // vệt thân: đếm từng lần chiều dài
    const X=lerp(700,1080,vao)+sh[0],Y=610+sh[1];for(let i=5;i>0;i--){g.save();fade(.34*(1-i/6)*vao);chanCheo(X-i*230,Y,.86,{chan:7,mieng:.1,look:[.8,0],gap:1,t:s.t-i*.02});g.restore()}for(let i=0;i<9;i++)box(X-1500,Y-120+i*30,1130,10,i%2?'#ffe45c':'#ffffffaa',5);
    glow(X,Y,460,'#ffe45c',.35);chanCheo(X,Y,1.02,{gap:1,chan:7,mieng:.12,look:[.8,-.1],r:-.05+.02*sin(s.t*40)});path(`M${X+430} ${Y-150}Q${X+560} ${Y} ${X+430} ${Y+150}`,'#ffffffcc',14);path(`M${X+470} ${Y-190}Q${X+640} ${Y} ${X+470} ${Y+190}`,'#ffffff66',9);
    tag(1330,210,'vài trăm lần/giây',{p:s.on('vài trăm lần',.5),size:104,b:'#d3476a'});return}
  const gx=x5>0?seg(s.t,s.at('Xe đua'),s.d,x=>clamp(x)):0;camera(lerp(x5>0?960:lerp(700,820,clamp(s.t)),1010,gx),lerp(x5>0?540:620,700,gx),x5>0?lerp(1,1.24,gx):1.22);
  bg('#0f9fb0','#0c7fa6','#0a5c94');dai(120,'#5ff0d044',{seed:2,h:120});for(let i=0;i<12;i++)bongPD(i,'#2fc0b8',frac(rand(i)-di*.0004*cam*(1-x5))*2300-190,90+rand(i+4)*250,.55,i,.5);
  // khán đài sinh vật phù du
  for(let i=0;i<13;i++){const x=80+i*150;taoTron(x,372+10*abs(sin(s.t*6+i)),.42,{c:i%5,mat:{look:[g0>0&&v<0?0:.8,.4],open:v>0?.6:.1,smile:1}})}box(-20,420,W+40,30,'#ffe9b0');box(-20,450,W+40,18,'#c99a5a');
  for(let j=0;j<2;j++){box(-20,468+j*300,W+40,300,j?'#12406e':'#154f80');for(let i=0;i<9;i++)box(i*240-(j?0:0)-40,468+j*300+288,130,12,'#ffffff88',6)}for(let i=0;i<10;i++)for(let j=0;j<20;j++)if((i+j)%2===0&&i<3)box(330+i*30,468+j*30,30,30,'#ffffff');
  // làn 1: chân chèo ; làn 2: xe
  const cx=v<0?560:560+di*2.4;
  if(v>0){for(let i=0;i<7;i++){const y=520+i*32;box(max(-10,cx-2600-i*70),y,min(cx-380,2600),9*(1-seg(v,.5,1.8)),'#ffe45c',4)}speedLines({n:26,a:.5*(1-seg(v,.8,2.2)),sp:4,c:'#bffbff'})}
  const giat=g0>0&&g0<.5?-40*sin(clamp(g0*2)*PI):0;if(cx<2900)chanCheo(cx,618+giat,.68,{gap:g0>0?outBack(clamp(g0/.35)):0,chan:v>0?6:1.2,mieng:.1,look:[.8,0]});
  if(g0>0&&v<.1)tag(930,560,'!',{p:g0*3,size:110,b:'#ff2f4e'});
  if(v>0&&x5<=0)for(const q of[.95,1.95,2.95]){const u=(v-q)/.42;if(u>0&&u<1.7){const x=lerp(-500,2500,u);for(let i=0;i<7;i++)box(x-1500-i*60,520+i*32,1300,9*(1-clamp(u-.7)),'#ffe45c',4);chanCheo(x,618,.66,{chan:6,mieng:.1,look:[.8,.6]})}}
  if(x5>0)chanCheo(lerp(2500,1560,outBack(x5)),618+8*sin(s.t*3),.66,{dir:-1,look:[.7,.8],gap:0,mieng:.1});
  const xx=x5>0?lerp(420,1180,gx):560+(v>0?v*300:0);xeDua(xx,944,1.12,{no:v>0?9:0});if(v>0)for(let i=0;i<5;i++)puff(xx-330-i*20,990,frac(s.t*1.4+i/5),{c:'#d8e8ff',r:60,dur:1,seed:i,n:5});if(x5>0)for(let i=0;i<4;i++){const u=frac(s.t*1.6+i/4);dot(xx+40+30*u,800-70*u,10*(1-u),'#9fe6ff')}
  tag(800,615,'khoảng 20 lần/giây',{p:s.on('chừng hai mươi',.5,.2),size:74,b:'#1b0b3a'});done()},
'bi-an-mot'(s){
  nenNgoc({v:20});const an=s.hit('bị ăn'),k=clamp((an+.35)/.4),dong=clamp((an+.05)/.28),X=960,Y=540;
  const cg=s.on('không có chân',.3,.3);if(cg>0&&an<-.2)speedLines({a:.18,n:14});
  const run=cg>0?26*sin(s.t*24)*(1-k):0;vun(X+run,Y+(cg>0?-abs(sin(s.t*24))*20:0),2.6,{tam:k>0?'so':cg>0&&s.hit('không có chân')>.55?'chan':'so',look:cg>0&&k<=0?[0,1]:[0,-.6],keo:0});
  if(cg>0&&k<.5)for(const d of[-1,1])for(let i=0;i<3;i++)curve(X+d*(90+i*30),Y+300+i*16,X+d*(120+i*30),Y+330+10*sin(s.t*24+i),X+d*(160+i*36),Y+310+i*14,'#ffffffcc',10);
  // hàm chổi khép
  if(k>0){for(const d of[-1,1])for(let i=0;i<7;i++){const x=X+d*lerp(1500,60+i*22,outCubic(k)),y=-60+i*200;at(x,y,0,d,1);khoi('M0-40C200-70 700-60 1100-20V200C700 170 240 150 0 90C-60 60-60-10 0-40Z',i%2?'#8f2358':'#e2476b',()=>oval(500,140,700,60,'#5a0f3e'));for(let j=0;j<9;j++)curve(20+j*60,70,-20+j*60,130,-60+j*60,170,'#ffd07a',9);done()}}
  if(dong>0){dim(dong,'#22041c');if(dong>=1){const h=an-.25;glow(960,790,300,'#5dffa0',.5*clamp(h/.1+1));dom0(960,790,20);rai(18,7,0,(i,x,y,z)=>dot(x,y,3*z,'#ff9fb855'));const m=seg(h,.25,.45);if(m>0){dom0(960,790,40*m);const o={look:[.7*sin(s.t*2.2),h>.9?-.9:0],mood:1,shut:h<.5?1-m:undefined};eyes(960,540,118,{gap:2.7,...o,bc:'#ffd9ae'})}
    const n=s.hit('thứ nhất');if(n>-.1){const q=clamp((n+.1)/.25);line(1480,300,lerp(1480,1455,q),lerp(300,620,q),'#fff4d8',36);if(q>=1)text(1670,460,'lần 1',104,{c:'#ffd23a',max:300})}}}},
'trong-ruot'(s){
  const bop=s.hit('bóp'),vat=s.hit('vắt'),goi=s.on('gói lại',.7,.2),ep=s.on('ép thành',.7,.2);bg('#ff9a5a','#ff6f6a','#d9406e');
  for(let i=0;i<9;i++)oval(frac(i/9-s.t*.03)*2300-190,540,60,700,i%2?'#ff855f':'#ffb06a88');
  // vách ruột nhu động
  const wall=(d,c,o,a)=>{g.beginPath();g.moveTo(-60,540+d*700);for(let i=0;i<=48;i++){const x=-60+i*43,w=pow(nhip(1,0,x*.0058-s.t*2.1),2);g.lineTo(x,540+d*(o-w*a))}g.lineTo(W+60,540+d*700);g.closePath();fill(c)};
  for(const d of[-1,1]){wall(d,'#c22f66',430,90);wall(d,'#8f1f56',480,90);wall(d,'#6a1448',530,80)}for(let i=0;i<16;i++)for(const d of[-1,1]){const x=60+i*124,w=pow(nhip(1,0,x*.0058-s.t*2.1),2);dot(x,540+d*(470-w*90),24,'#ff7f8a');dot(x-6,540+d*(470-w*90)-7,8,'#ffd0c0')}
  const X=lerp(420,1250,s.p),Y=540+20*sin(s.t*2);const sq=max(bop>0?exp(-bop*2.5)*abs(sin(bop*9)):0,vat>0?exp(-vat*2.5)*abs(sin(vat*9)):0);
  for(let i=0;i<7;i++){const x=X+[-420,-300,310,430,560,-560,680][i],y=Y+[-120,110,130,-90,60,-30,-140][i]*(1-goi*.5);if(goi<.95){g.save();fade(1-goi);phuDu(i,lerp(x,X,goi),lerp(y,Y,goi),.42*(1-.5*goi),s.t+i,i%5);g.restore()}}
  // giọt dinh dưỡng bay vào vách
  if(vat>0)for(let i=0;i<22;i++){const u=vat*.9-i*.09;if(u>0&&u<1){const d=i%2?1:-1,a=X+(rand(i)-.5)*300;dot(lerp(X,a,u),lerp(Y,540+d*400,outCubic(u)),20*(1-u*.4),['#ffe45c','#fff4d8','#b8ff8a'][i%3])}}
  const sx=1-.32*sq,sy=1+.2*sq;at(X,Y,.05*sin(s.t*8),sx,sy);if(ep<.5)vun(0,0,lerp(2.1,1.7,goi),{tam:bop>0?'choang':'lo',look:[1,0],bep:goi*.4,manh:goi<.5});else vun(0,0,2.05*elastic((ep-.4)/.6),{form:'vien',tam:'chan'});
  if(goi>0&&ep<.9)for(let j=0;j<6;j++){const u=clamp(goi*6-j);if(u<=0)continue;const y=-130+j*52,w=sqrt(max(0,1-(y/190)**2))*205;g.save();fade(.92-ep);g.beginPath();g.moveTo(-w,y-16);g.quadraticCurveTo(-w+w*u,y+50,-w+2*w*u,y-16+(1-u)*40);pen('#ffe9f3',36);g.beginPath();g.moveTo(-w,y-8);g.quadraticCurveTo(-w+w*u,y+58,-w+2*w*u,y-8+(1-u)*40);pen('#ffb8d4',9);g.restore()}done();burst(X,Y,s.hit('thành một viên')-.1,{r:420,n:18,c:['#fff4d8','#ffb04d']});vignette(.4,'#4a0f3a')},
'vien-dan'(s){
  nenNgoc({v:60});const th=s.hit('thải ra'),bt=s.on('bông tuyết',.5,.3),vd=s.hit('viên đạn'),ro=s.hit('lại rơi');
  const cy=th>1?lerp(290,-560,seg(th,1,2.2,inCubic)):290;chanCheo(960+(th>0&&th<.4?-30*sin(th*8):0),cy,1.12,{dir:-1,look:[th>0?-.4:.5,.7],chan:1.4,mieng:.1,t:s.t+(th>0?0:0)});
  if(th>0){const px=1560,ph=clamp(th/1.2),x=lerp(1530,960,seg(th,.9,1.8)),y=lerp(300,540,outBack(clamp(th/.7)));if(th<1.2)puff(1540,320,th,{c:'#ffe9c8',r:120});
    if(bt>0){const fy=lerp(-200,430,bt)-(vd>0?vd*vd*42:0);vun(470,fy,1.45,{tam:'khoai',r:.25*sin(s.t*1.3),look:[.8,.2],mat:1});tag(470,fy+280,'lúc vào',{size:60,b:'#12604a'})}
    if(vd>-.3){speedLines({ang:PI/2,a:.5*clamp(vd*3+1),n:34,sp:4.2,c:'#fffbd0'})}
    const yy=ro>.3?540+(ro-.3)**2*1900:y,k=clamp((vd+.3)*3);if(vd>-.2)for(let i=0;i<5;i++)line(x-90+i*45,yy-220-60*rand(i),x-90+i*45,yy-420-160*rand(i+3),'#ffffffaa',14);
    vun(x,yy,1.9,{form:'vien',tam:th<1.3?'choang':vd>0?'luom':'chan',look:[0,1],r:th<1?th*6*(1-th):.04*sin(s.t*14)*k});if(k>0&&ro<.35)tag(x+430,yy,'lúc ra',{p:k,size:60,b:'#d3476a'});const ch=s.hit('chắc hơn');if(ch>0&&ro<.3)for(const d of[-1,1])for(let i=0;i<3;i++)curve(x+d*(190+i*34),yy-90+60*0,x+d*(222+i*34),yy,x+d*(190+i*34),yy+90,alpha('#ffffff',.9*(1-clamp(ch/1.1))),12)}
  tienCanh('#0a5f86',{l:[[4,40,1040,1.4,.3],[6,1880,1000,1.4,.4]]})},
'chin-phan-muoi'(s){
  bg('#7ff0c0','#1fb8b4','#1478b0','#2a4ac0');lightShafts({a:.2,c:'#fffcc0'});dai(700,'#2a2f9a77',{seed:5,h:600,amp:60});rai(12,88,-40,(i,x,y,z,r)=>bongPD(i,'#1f9fb0',x,y,.5*z+.2,r,.45));
  const a0=s.at('mười phần'),a1=s.at('chừng chín phần'),a2=s.at('tầng trên');const Yr=lerp(140,430,seg(s.t,-.2,a0+.2,outBack)),dz=seg(s.t,a2+.55,a2+1.5,inOut);camera(lerp(960,1610,dz),lerp(540,640,dz),1+.62*dz);
  const xs=i=>150+i*180,B=[0,5,2,7,1,6,3,8,4];let con=10;
  for(let i=0;i<10;i++){const o=B.indexOf(i),ta=a1+.1+(o>=0?o*(max(1.4,a2-a1)/9.5):99),h=s.t-ta;if(h>.14&&i!==9){con--;burst(xs(i),Yr,h-.14,{r:120,n:9,size:14,c:['#fff4d8','#ffb39a']});}
    const kieu=i%3;if(i!==9){const nup=lerp(1300,1050+26*sin(s.t*2.4+i*2),outBack(clamp((s.t+.35-i*.05)/.6))),v=h<-.75?0:h<.14?outCubic((h+.75)/.89):1-inCubic((h-.14)/1.3),an=h>-.75&&h<.1?1:.05,y=lerp(h<.14?nup:lerp(nup,900+40*sin(s.t*2+i),clamp((h-.3)/1.2)),Yr+(kieu===0?110:60),v);if(kieu===0){at(xs(i),y,-PI/2+.1);caDen(-110,0,.72,{mieng:an,seed:i});done()}else if(kieu===1){at(xs(i)-20,y+40,-PI/2+.2);chanCheo(-90,0,.46,{mieng:an,mood:-1});done()}else{at(xs(i),y+30,-PI/2);tom(-60,0,.75,{look:[1,0]});done()}}
    if(i===9||h<.14){const last=i===9,go=last?seg(s.t,a2-.1,s.d+.2,inCubic)*900:0;vun(xs(i),Yr+8*sin(s.t*3+i)+go,last?.8:.74,{form:last?'vien':'bong',tam:last?(con<7?'so':'lo'):h>-.6?'so':['vui','binh','khoai'][i%3],look:last?[-1,.1]:[0,h>-.6?1:.3],manh:0,core:last?1:0})}}
  done();const n=10-con;if(n>0)tag(960,170,`${n}/10`,{p:s.on('chừng chín phần',.4),size:104,b:'#1b0b3a',c:'#ffe27a'})},
});

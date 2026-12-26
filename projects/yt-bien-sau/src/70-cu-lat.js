// ================= CHƯƠNG 6: CÚ LẬT =================
KZ.enter({'mot-phan-tram':{type:'fade',c:'#0b2a2a',len:.3},'tua-nguoc':{type:'flash',c:'#ffffff',len:.35},'tu-dau-ra':{type:'iris',x:960,y:560,len:.6},'tat-bom':{type:'push',dir:'left',len:.5},'ban-an':{type:'fade',c:'#1a1030',len:.3},'van-dang-roi':{type:'fade',c:'#2a1040',len:.3}});
// nhà nhỏ có bếp
function nhaBep(x,y,s,o={}){const {khoi:kh=1}=o;at(x,y,0,s);box(-260,-330,520,340,'#f2b27a',10);path('M-320-320L0-520L320-320Z','#c9455c');path('M0-520L320-320H190Z','#a02f4c');box(150,-560,70,170,'#a8584a',6);if(kh)smoke(186,-560,{h:360,w:44,c:'#fff4e0',sp:.3,n:9});box(-215,-275,430,250,'#7a3f4a',12);box(-205,-265,410,230,vgrad(-265,-35,'#ffe9a8','#ffc97a'),8);
  box(-60,-120,230,85,'#5a6aa8',8);box(-60,-120,230,16,'#8a9ad8',6);for(let i=0;i<5;i++){const q=.7+.3*sin(T*13+i*2);path(`M${2+i*22}-120q-12 ${-22*q} 0 ${-40*q}q12 ${18*q} 0 ${40*q}Z`,'#4fc8ff')}khoi('M-18-160H122Q120-128 96-124H8Q-16-128-18-160Z','#c9cfe8',()=>box(60,-170,80,60,'#9aa4d0'));box(-34,-170,172,14,'#e6ebff',7);line(122,-164,170,-176,'#2a1a4a',11);for(let i=0;i<3;i++){const u=frac(T*.6+i/3);g.save();fade(1-u);curve(20+i*34,-176-u*60,34+i*34,-192-u*60,20+i*34,-212-u*60,'#ffffff',7);g.restore()}
  at(-130,-36);folk(3,0,0,.92,{look:[.7,.2],rh:[92,-92],smile:.9});done();done()}
KZ.film({
'mot-phan-tram'(s){
  const roi=s.on('Trong số các-bon',2.9,-.15,x=>clamp(x)),mot=s.on('một phần trăm',.6,.2),hoi=s.on('Vậy phần kia',.6,.2),A=s.at('Trong số các-bon');nenDoc(0,1080);
  for(const d of[-1,1])poly([[960+d*980,760],[960+d*470,830],[960+d*300,930],[960+d*200,1085],[960+d*980,1085]],'#2c1452');hills(1030,'#d98a2e',{seed:5,amp:8});hills(1050,'#ffc24a',{seed:9,amp:6});
  // trăm đốm: xếp hàng ở mặt nước rồi rơi, bị đớp dọc đường
  const V=[[0,430,330,1],[1,1500,350,-1],[3,760,470,1],[4,1200,450,-1],[2,420,560,1],[5,1500,610,-1],[0,1080,640,1],[6,700,700,1]];let an=0;
  for(let i=0;i<100;i++){const c=i%20,r=floor(i/20),vao=outBack(clamp((s.t+.45-c*.03-r*.08)/.3)),x0=333+c*66,y0=210+r*62,la=i===53,v=V[i%8],tre=rand(i)*.42,u=clamp((roi-tre)/(1-tre)*1.35),yd=la?1002:min(880,v[2]+60*rand(i+7)+(i%9===0?160:0)),xd=la?960:lerp(x0,v[1]+v[3]*70,.85),q=la?clamp(roi*1.02):clamp(u*(1000/(yd+120)));if(q>=1&&!la){an++;continue}const w=q>0?18*sin(s.t*2+i):0;dom0(lerp(x0,xd,smooth(q))+w*(la?1-q:1),lerp(y0,yd,q*q*.4+q*.6),(la?lerp(17,26,q):17-3*q)*vao,{a:1})}
  V.forEach(([k,x,y,d],i)=>{const h=clamp(roi*4-i*.2),b=roi>.05&&roi<1?abs(sin(s.t*9+i*2)):0;con(k,lerp(d>0?-300:2220,x+50*sin(s.t*1.6+i*2),outCubic(h)),y+22*sin(s.t*2.2+i),.52*(1+.10*b),.1*sin(s.t*5+i),d)});
  if(mot>0){for(let i=0;i<3;i++){const u=frac(s.t*.7+i/3);g.save();fade((1-u)*.8);ring(960,1002,30+u*150,XANH,8);g.restore()}line(960,150,960,930,'#6dff9e55',6)}
  if(hoi>0){dim(.35*hoi);for(let i=0;i<99;i++){const a=i*2.399+s.t*.25,R=(60+31*sqrt(i))*outCubic(hoi);g.setLineDash([7,7]);ring(960+cos(a)*R*1.25,500+sin(a)*R*.86,13,alpha(XANH,.75),4);g.setLineDash([])}text(960,505,'?',330*outBack(hoi)+.1,{c:'#ffe27a',outline:26,w:900})}
  vun(960,975,.62*outBack(mot),{form:'nua',tam:hoi>.3?'lo':'khoai',look:[0,-1]});if(mot>0){glow(960,1000,140,XANH,.6)}
  if(roi<=0||s.t<A+.4)tag(960,610,'100 phần',{p:clamp((s.t-.5)*2),size:96,b:'#12604a',c:'#c8ffd8'});else tag(1560,880,'1%',{p:mot,size:170,b:'#12604a',c:'#c8ffd8'})},
'hoi-tho'(s){
  const tan=s.on('Hơi thở ấy',1,.3,inOut),th=s.on('thành hơi thở',.5,.4),nam=seg(s.t,s.at('có khi')-.1,s.at('gặp lại')+.2),len=s.on('gặp lại bầu trời',1,.15);
  if(tan<1){nenDem({v:20,anh:'#19c9a9'});hills(960,'#2a1258',{seed:3,amp:30});
    const D=[()=>chanCheo(0,0,.62,{mieng:.4*th,look:[.6,.4]}),()=>lonBien(0,0,1.15,{di:.2,look:[.6,-.2]}),()=>caOc(0,0,.95,{look:[.5,-.5],cuoi:.9}),()=>canCau(0,0,.78,{ham:.3+.3*th*nhip(s.t,.8),look:[-.6,.4]}),()=>caDen(0,0,1.15,{dir:-1,mieng:.4*th*nhip(s.t,.8,1),look:[.5,0]}),()=>chanHai(0,0,1,{dir:-1,mieng:.5*th})];
    [[380,310,240,-20],[430,800,290,20],[960,560,330,-10],[1500,740,-300,-40],[1510,270,-310,10],[960,900,-150,-30]].forEach(([x,y,mx,my],i)=>{const k=outBack(clamp((s.t+.35-i*.14)/.45)),hp=nhip(s.t,.8,i);glow(x,y,360,['#ff8a4c','#ff8fb0','#ffc2dc','#b8ff6a','#5a8aff','#ffcf6a'][i],.3);at(x,y+10*sin(s.t*1.6+i),0,k*(1+.03*hp));D[i]();done();
      if(th>0)for(let j=0;j<7;j++){const u=frac(s.t*.36+j/7+i*.13),X=x+mx*(1+u*.5)+30*sin(u*6+i),Y=y+my-u*330;dom0(X,Y,(9+13*u)*th,{a:(1-u)*1.4*th});}})
    ;vun(960,235+8*sin(s.t*2),.8,{form:'nua',tam:th>.4?'vui':'binh',look:[.9*sin(s.t*2),.7],core:1+.5*th})}
  if(tan>0){clip(()=>g.arc(960,560,1200*tan,0,TAU),()=>{bg('#0a0a3a','#141454','#0a0a3a');stars({n:150});const X=800,Y=560,R=420;glow(X,Y,640,'#4fa8ff',.4);
    const F=(u,k)=>[X-R*1.08+u*R*2.16,Y+(k?170:-110)+(k?-1:1)*(90*sin(u*5.2+.6+k)+30*sin(u*11))];
    earth(X,Y,R,{spin:s.t*.12});clip(()=>g.arc(X,Y,R,0,TAU),()=>{for(const k of[0,1]){for(const[c,w]of[['#0b2a80',92],[k?'#2f6fe8':'#35b8e8',70],['#ffffff55',8]]){g.beginPath();for(let i=0;i<=50;i++)g.lineTo(...F(i/50,k));pen(c,w)}for(let i=0;i<9;i++){const u=frac(i/9+(k?1:-1)*s.t*.11);dom0(...F(u,k),19,{})}for(let i=0;i<4;i++){const u=frac(i/4+(k?1:-1)*s.t*.11),d=k?1:-1,p=F(u,k),q=F(u+d*.02,k);at(p[0],p[1]+(k?0:0),atan2(q[1]-p[1],q[0]-p[0]));poly([[60,0],[34,-17],[34,17]],'#ffffffcc');done()}}shine(X,Y,R,.4)});
    // đốm về trời
    if(len>0){const p=F(.80,0),x=lerp(p[0],1560,len),y=lerp(p[1],300,outCubic(len));for(let i=1;i<9;i++)dom0(lerp(x,p[0],i*.1*len),lerp(y,p[1],i*.1*len),20-i*2,{a:.5-.05*i});dom0(x,y,lerp(20,44,len));if(len>.9)burst(1560,300,s.t-s.at('gặp lại bầu trời')-.7,{c:[XANH,'#fff'],r:230,n:18});cloud(1560,360,.9*outBack(len),'#e8f4ff')}
    if(nam>0){tag(1540,800,vn(round(1000*nam/10)*10)+' năm',{p:1,size:124,b:'#1b0b3a',c:'#ffe27a'})}})}},
'tua-nguoc'(s){
  const HT=6400,v=inOut(clamp((s.t+.25)/(s.at('Đốm xanh')+1.5))),off=lerp(HT-1080,0,v),z=s.on('từ đâu ra',.8,.55,inOut),sp=clamp(4*v*(1-v));camera(960,lerp(540,620,z),lerp(1,2.35,z));nenDoc(off,HT);
  // các bạn cũ vụt qua theo chiều ngược
  [[5900,1470,()=>chanHai(0,0,1.3,{dir:-1})],[5350,420,()=>caOc(0,0,1,{})],[4700,1500,()=>lonBien(0,0,.9,{dir:-1})],[4000,400,()=>canCau(0,0,.8,{dir:-1})],[3300,1500,()=>mucMa(0,0,.62,{xoe:.8})],[2550,420,()=>caRiu(0,0,1,{})],[1800,1500,()=>caDen(0,0,1.1,{dir:-1})],[1100,420,()=>chanCheo(0,0,.6,{})]].forEach(([y,x,f],i)=>{const Y=y-off;if(Y>-400&&Y<H+400){at(x,Y,.12*sin(s.t*3+i));f();done()}});
  speedLines({ang:-PI/2,n:34,a:.55*sp,sp:3.6,c:'#fff4d8',len:380});if(off<700)for(let i=0;i<6;i++)phuDu(i,180+i*330+(i>2?120:0),260+(i%2)*520-off*.8+12*sin(s.t+i),.6,.2*sin(s.t+i),i%5);
  // Vụn trở lại từng hình cũ
  const kq=clamp(v*1.02),doi=[.2,.45,.7,.93],n=doi.filter(a=>kq>a).length,g0=doi[n-1],nay=n?exp(-(kq-g0)*26):0,X=960,Y=560;glow(X,Y,460,XANH,.4);if(n&&nay>.02)ring(X,Y,lerp(420,200,nay),alpha('#ffffff',nay*.8),16*nay);
  if(n<4)vun(X+30*sin(s.t*9)*sp,Y,1.75*(1+.16*nay),{form:['nua','vien','bong','bong'][n],tam:n<3?(sp>.4?'choang':'binh'):'vui',look:[0,-1],manh:n<3?1:0,r:-.25*sin(s.t*6)*sp});else taoTron(X,Y,2.1*(1+.12*nay),{c:1,xanh:1,mat:{look:[0,z>.3?.9:-.2],smile:.9},r:.05*sin(s.t*1.4)});
  if(z>.2){g.setLineDash([14,12]);g.lineDashOffset=-s.t*36;ring(X,Y+85,46*z,'#fff',5);g.setLineDash([])}done();
  // nút tua trên máy
  const a=1-z;if(a>0){g.save();fade(a);const q=1+.06*sin(s.t*14);at(330,190,0,q);box(-170,-92,340,184,'#1b0b3acc',34);for(const d of[0,1])poly([[20-d*110+60,-54],[20-d*110-46,0],[20-d*110+60,54]],'#ffe27a');done();g.restore()}
  if(z>.6)text(1520,330+8*sin(s.t*4),'?',270*outBack((z-.6)*2.5)+.1,{c:'#ffe27a',outline:22,w:900})},
'tu-dau-ra'(s){
  // máy bám đốm xanh dọc bờ biển lúc bình minh
  const M=[[960,0],[2650,s.at('từ không khí')],[4250,s.at('khói xe')],[5750,s.at('bếp nhà ai')],[7300,s.at('một hơi thở ra')]];let cx=960;for(let i=1;i<5;i++)cx+=(M[i][0]-M[i-1][0])*seg(s.t,M[i][1]-.62,M[i][1]+.12,inOut);const Yd=760;
  bg('#7a5fd0','#ff8fa8','#ffc98a','#fff0b0');sun(1420-(cx-960)*.04,560,120,{halo:2.6});rays(1420-(cx-960)*.04,560,{a:.16,c:'#fff6d0'});clouds(7,{y0:70,y1:360,c:'#ffe3dc',a:.9,s:1});hills(690,'#c97ab8',{seed:3,amp:60,dx:cx*.12});hills(745,'#8a5fb8',{seed:8,amp:46,dx:cx*.28});
  g.save();g.translate(960-cx,0);
  // đất liền rồi biển bên trái
  hills(Yd+10,'#5fbf7a',{seed:5,amp:10});g.beginPath();g.moveTo(cx-1100,Yd+50);g.lineTo(cx+1100,Yd+50);g.lineTo(cx+1100,1200);g.lineTo(cx-1100,1200);g.closePath();fill('#3f9f68');box(3150,Yd+66,5600,150,'#5a4a7a');for(let i=0;i<46;i++)box(3200+i*122,Yd+134,66,12,'#ffe9a0',6);
  poly([[-400,Yd-20],[1900,Yd-20],[2160,1300],[-400,1300]],vgrad(Yd,1080,'#38d8c4','#0d6794'));g.beginPath();g.moveTo(1880,Yd-24);g.quadraticCurveTo(2000,Yd+40,2130,1200);g.lineTo(2500,1200);g.quadraticCurveTo(2320,Yd+20,2160,Yd+20);g.closePath();fill('#ffe0a0');
  for(let i=0;i<9;i++)curve(-60+i*210,Yd-20,30+i*210,Yd-46-8*sin(s.t*2+i),130+i*210,Yd-20,'#eafff4',9);
  // tảo khổng lồ nhô trong khung kính lúp
  const kl=1;dot(960,520,372,'#1b0b3a55');clip(()=>g.arc(960,510,360,0,TAU),()=>{box(500,100,900,900,vgrad(150,870,'#c8ffb0','#22c9b4','#0b86a6'));for(let i=0;i<10;i++)bongPD(i,'#12a59a',640+rand(i)*640,220+rand(i+3)*600,.5,i,.6);taoTron(960,510,1.95*kl,{c:1,mat:{look:[.9,-.4],smile:1,open:.3},r:.04*sin(s.t*2)})});ring(960,510,360,'#ffe9a0',26);ring(960,510,346,'#c9761a',8);line(1215,765,1370,925,'#7a4526',46);line(1215,765,1370,925,'#d99a55',26);
  for(let i=0;i<6;i++)tree(2330+i*150+(i%2)*40,Yd+44,.6+.3*rand(i),{seed:i,c:['#2f9f62','#5fc870'][i%2]});for(let i=0;i<15;i++)phanTu(1900+rand(i)*1500,110+rand(i+4)*470+16*sin(s.t*2+i),.55+.3*rand(i),.6*sin(s.t+i));
  // xe máy nhả khói
  xeMay(4350,Yd+170,1.95,{i:1});for(let i=0;i<12;i++){const u=frac(s.t*.6+i/12);g.save();fade((1-u)*.95);dot(3950-u*420,Yd+86-u*150+20*sin(i*2+u*5),30+76*u,['#8a7a9a','#a898b0','#75688a'][i%3]);g.restore()}for(let i=0;i<3;i++)tree(4850+i*150,Yd+40,.7,{seed:i+4});
  nhaBep(5900,Yd+66,1.2);
  // người thở ra
  at(7010,Yd+520);folk(2,0,0,3.4,{look:[.9,-.4],open:.55+.15*sin(s.t*6),smile:.2,lh:[-50,10],rh:[50,10]});done();for(let i=0;i<10;i++){const u=frac(s.t*.55+i/10);g.save();fade((1-u)*.8);dot(7180+u*460,Yd+520-480-60*u+26*sin(i+u*4),24+66*u,'#ffffffcc');g.restore()}
  g.restore();
  // đốm xanh nhảy ngược về từng nơi
  const P=[[960,600],[2650,360],[3985,Yd+60],[6122,Yd-620],[7330,Yd+30]];let px=P[0][0],py=P[0][1],nh=0;for(let i=1;i<5;i++){const k=seg(s.t,M[i][1]-.62,M[i][1]+.12,inOut);if(k>0){px=lerp(P[i-1][0],P[i][0],k);py=lerp(P[i-1][1],P[i][1],k)-260*sin(k*PI);nh=k}}
  const X=px-cx+960;for(let i=1;i<8;i++)dom0(X+i*(nh<1&&nh>0?-34:0),py+(nh<1&&nh>0?i*6:0),26-i*2.6,{a:nh<1&&nh>0?.6-.07*i:0});if(s.t>M[1][1]-.1&&s.t<M[2][1]-.5)phanTu(X,py,1.6,.3*sin(s.t*2));dom0(X,py+8*sin(s.t*3),34);
  const w=[['không khí',1],['khói xe',2],['bếp nhà ai',3],['hơi thở',4]];w.forEach(([t,i])=>{const p=clamp((s.t-M[i][1]+.1)/.4)*(i<4?1-clamp((s.t-M[i+1][1]+.7)/.2):1);if(p>0)tag(i===4?1420:960,i===4?880:960,t,{p,size:88,b:['','#1f6fc8','#5a3a7a','#c9455c','#12604a'][i]})})},
'bang-chuyen'(s){
  const xu=s.on('nằm ngoài đời ta',1.4,.9,inOut),ch=s.on('chuyển chừng',.8,.4),so=s.on('mười tỉ tấn',.6,.2);const z=lerp(1.35,.77,xu);const xd=s.on('từ bầu trời',1.7,.1,inOut);camera(960,lerp(lerp(430,772,xu),1130,xd),z+.25*xd);
  // toàn cảnh cao 1700: trời, phố, biển, tầng sâu
  bg('#3fb0ff');box(-400,-500,2800,1000,vgrad(-200,430,'#3f9fff','#9fe6ff','#fff2c8'));sun(330,130,80);clouds(5,{y0:20,y1:200,s:.8});hills(380,'#5fbf8f',{seed:4,amp:40});city(432,{c:'#5a78c8',win:'#fff2b0',n:12,h:230,lit:.4});
  box(-400,430,2800,2200,vgrad(430,1500,'#2fd0c0','#1487b8','#4a4fd0','#1a1c70','#0d0a3a','#4a1a50'));matNuoc(430);for(let i=0;i<14;i++)bongPD(i,i<5?'#1a9fb0':'#2a2f98',W*rand(i),520+i*66,.6,i,.6);
  // cầu tàu, người ngồi thả chân ngay trên thế giới bên dưới
  for(let i=0;i<4;i++)box(1180+i*170,400,22,150,'#7a4526',6);box(1130,380,700,30,'#c98a4a',10);at(1420,388,0,1.05);folk(3,0,0,1,{pose:'sit',look:[-.4,xu>.3?1:.2],smile:.8});done();at(1620,388,0,.8);folk(0,0,0,1,{pose:'sit',dir:-1,look:[.6,xu>.3?1:.2],smile:1,open:.3});done();
  // băng chuyền gầu: hai bánh răng, sinh vật đạp
  const cx=960,y0=500,y1=1360,L=y1-y0,Rk=96,quay=ch>0?(s.t-s.at('chuyển chừng')+.4):0,v=quay*150;for(const y of[y0,y1]){at(cx,y,v/Rk);for(let i=0;i<10;i++){at(0,0,i*TAU/10);box(-17,-Rk-24,34,50,'#c9761a',8);done()}dot(0,0,Rk,'#e0962a');dot(0,0,Rk*.72,'#ffc93d');dot(0,0,26,'#7a4526');done()}line(cx-Rk,y0,cx-Rk,y1,'#7a4526',18);line(cx+Rk,y0,cx+Rk,y1,'#7a4526',18);
  const per=2*L,nG=14;for(let i=0;i<nG;i++){const q=(i/nG*per+v)%per,xuong=q<L,X=cx+(xuong?Rk+52:-Rk-52),Y=xuong?y0+q:y1-(q-L),r=xuong?0:PI;at(X,Y,r);path('M-62-40H62L46 42H-46Z','#ff7a4f');path('M10-40H62L46 42H20Z','#d3476a');box(-70,-50,140,18,'#ffd0a1',8);done();if(xuong){for(let j=0;j<4;j++)dom0(X-36+j*24,Y-54-(j%2)*15,15)}}
  if(ch>0)for(let i=0;i<14;i++){const u=frac(s.t*.8+i/14);dom0(lerp(cx+Rk+60+(rand(i)-.5)*420,cx+Rk+52,u),lerp(210,y0-40,u*u),12,{a:ch})}
  chanCheo(560,640+8*sin(s.t*9),.62,{mieng:.3,look:[.9,.2],t:s.t*2});line(720,660,cx-Rk+10,y0+70,'#ffe27a',0.01);caDen(470,960+12*sin(s.t*2),1.1,{look:[.8,0],mieng:.2});con(4,1480,680+20*sin(s.t*2),.75,0,-1);con(5,1760,900+20*sin(s.t+1),.8,0,-1);con(6,1900,1180+20*sin(s.t*1.4),.7,0,-1);con(2,60,1080+16*sin(s.t*1.4),.8);con(0,40,700+16*sin(s.t*1.7),.6);lonBien(520,1300,.95,{di:1});caOc(1560,1310,.9,{dir:-1,look:[.6,-.2]});vun(cx+Rk+360,1040+10*sin(s.t*2),1.1,{form:'nua',tam:'haha',look:[-.9,-.2]});hills(1500,'#d98a2e',{seed:6,amp:16});g.restore();
  tag(420,120,'10 tỉ tấn mỗi năm',{p:so,size:80,b:'#12604a',c:'#c8ffd8'})},
'tat-bom'(s){
  const tat=s.on('tắt sự sống',.35,-.1),h=s.t-s.at('tắt sự sống')-.1,may=s.on('trên máy tính thôi',.8,.3,inOut),co=s.on('tăng hơn một nửa',1.4,.7),nong=s.on('nóng thêm',1.2,.2),A=[1020,455],ww=1240,hh=760;
  bg('#1c1450','#2a1c6a','#160f42');for(let i=0;i<9;i++)box(-40+i*230,0,200,1080,i%2?'#ffffff05':'#00000012');box(0,945,W,140,'#0d0830');box(0,935,W,20,'#4a3a9a');
  camera(lerp(1080,960,may),lerp(470,540,may),lerp(1.42,1,may));box(A[0]-ww/2-34,A[1]-hh/2-34,ww+68,hh+68,'#0d0830',44);box(A[0]-ww/2-22,A[1]-hh/2-22,ww+44,hh+44,'#8a9ad8',36);box(A[0]-90,A[1]+hh/2+20,180,90,'#5a68b0');box(A[0]-220,A[1]+hh/2+92,440,26,'#8a9ad8',12);
  g.save();g.beginPath();g.roundRect(A[0]-ww/2,A[1]-hh/2,ww,hh,20);g.clip();const x0=A[0]-ww/2,y0=A[1]-hh/2,Ym=y0+350;box(x0,y0,ww,360,vgrad(y0,Ym,mix('#4fb8ff','#f0b860',nong*.7),mix('#c8f0ff','#ffeab0',nong*.7)));sun(x0+170,y0+110,56);hills(Ym-20,'#5fbf8f',{seed:4,amp:26,base:Ym+20});box(x0,Ym,ww,500,vgrad(Ym,y0+hh,mix('#2fd0c0','#5a8a9a',tat*.7),mix('#1a3a9a','#2a2a5a',tat*.7),mix('#1a0f4a','#16102e',tat)));
    // lưới mô phỏng
    for(let i=0;i<13;i++)line(x0+i*104,y0,x0+i*104,y0+hh,'#ffffff1c',3);for(let i=0;i<9;i++)line(x0,y0+i*96,x0+ww,y0+i*96,'#ffffff1c',3);
    const tb=min(s.t,s.at('tắt sự sống'));for(let i=0;i<70;i++){const y=Ym+20+frac(rand(i)+tb*.16*(1+rand(i+3)))*420,a=1-clamp(h*1.3-rand(i+5));if(a>0){const x=x0+30+rand(i+9)*(ww-60);g.save();fade(a);dot(x,y,11,'#fff4d8');dot(x+9,y+3,8,'#ffd9ae');g.restore()}}for(let i=0;i<5;i++)con([0,3,4,2,5][i],x0+150+i*235,Ym+130+(i%2)*170+(tat<1?12*sin(s.t*2+i):0),.4,0,i%2?-1:1,1-clamp(h*1.2-i*.12));
    for(let i=0;i<44;i++){const k=i%3===0?1:outBack(clamp(co*1.5-rand(i)*.5));if(k>0)phanTu(x0+70+(i%11)*108+60*(rand(i*3)-.5)+(floor(i/11)%2)*40,y0+46+floor(i/11)*82+44*(rand(i*5)-.5)+8*sin(s.t*2+i),.5*k,.5*sin(s.t+i))}
    if(tat>=1)for(let i=0;i<5;i++){const a=clamp(h*1.4-.7-i*.12);if(a>0){g.save();fade(a*.8);g.setLineDash([13,11]);g.lineDashOffset=-s.t*20;const x=x0+130+i*140,y=Ym+110+(i%2)*170+8*sin(s.t+i);g.beginPath();g.ellipse(x,y,62,27,0,0,TAU);g.moveTo(x-60,y);g.lineTo(x-96,y-26);g.lineTo(x-96,y+26);g.closePath();pen('#b8d8ff',5);g.setLineDash([]);g.restore()}}
    for(let i=0;i<5;i++)line(x0,y0+frac(s.t*.13+i/5)*hh,x0+ww,y0+frac(s.t*.13+i/5)*hh,'#ffffff16',7);if(h>0&&h<.28){box(x0,y0,ww,hh,alpha('#ffffff',.85*(1-h/.28)))}g.restore();
  // Đom gạt cần
  const go=lerp(-.62,.62,outBack(tat)),px=250,py=930,tx=px+sin(go)*230,ty=py-cos(go)*230;box(px-130,py-40,260,70,'#5a68b0',16);box(px-130,py-40,260,20,'#8a9ad8',10);line(px,py-30,tx,ty,'#c9cfe8',24);dot(tx,ty,40,'#a81f3a');dot(tx-4,ty-5,34,tat>.5?'#ff4f5e':'#4fe08a');dom(230,440+8*sin(s.t*2),1.45,{look:tat>.5?[.9,.1]:[.3,.9],mood:co>.3?1:0,smile:co>.3?-.4:.5,open:co>.3?.4:0,fly:.3,rh:[clamp((tx-230)/1.45,10,96),clamp((ty-440)/1.45,20,150)],glow:.6});
  // cột CO₂ và nhiệt kế
  if(co>0||nong>0){const bx=1130,by=752,H1=205,w1=150;for(const[i,v,c,t]of[[0,1,'#5a8ae0','282'],[1,lerp(1,445/282,co),'#ff5d74',String(round(lerp(282,445,co)))]]){const hhh=H1*v,X=bx+i*190;box(X-8,by-hhh-8,w1+16,hhh+16,'#0d0830',14);box(X,by-hhh,w1,hhh,c,10);box(X,by-hhh,w1*.3,hhh,'#ffffff33',10);text(X+w1/2,by-40,t,68,{c:'#fff'})}text(bx+170,by+48,'CO₂ (ppm)',50,{c:'#ffffff',outline:12})}
  if(nong>0)nhietKe(1570,615,.92*outBack(clamp(nong*2)),.3+.55*nong);done();tag(1630,930,'+1,6 °C',{p:s.on('một phẩy sáu',.5,.2),size:112,b:'#ff4f5e'})},
'khong-phep-mau'(s){
  const mu=s.hit('phép màu'),ga=s.on('gánh giúp',.9,.7,inOut),pt=s.on('một phần tư',.5,.2),ch=s.on('tốc độ của tuyết',1.2,1.1),Y=560;bg('#5a8ae0','#a8d8ff','#ffe9c8');clouds(5,{y0:60,y1:260,s:.8,a:.8});hills(520,'#8a9ad0',{seed:4,amp:50});
  // nhà máy, xe ở bờ xả khí
  g.save();g.translate(0,0);for(let i=0;i<4;i++){box(1290+i*150,250+40*(i%2),62,330,['#8a4a6a','#a85a6a'][i%2],6);box(1290+i*150,290+40*(i%2),62,26,'#fff4e0');smoke(1321+i*150,250+40*(i%2),{h:320,w:46,c:'#7a6a92',seed:i,sp:.26,n:9})}box(1240,470,740,160,'#5a3a6a',10);for(let i=0;i<8;i++)box(1275+i*86,500,46,44,'#ffe27a',6);g.restore();
  box(-20,Y+30,W+40,900,vgrad(Y,H,'#2fd0c0','#1478b8','#1a2f8a','#120f4a'));matNuoc(Y+30);poly([[1180,Y+40],[1940,Y-10],[1940,1100],[1400,1100],[1300,820]],'#4a2f5a');poly([[1180,Y+40],[1940,Y-10],[1940,Y+50],[1210,Y+90]],'#6a4a7a');tuyetNho(40,8,50,{r:12});
  // bốn bao khí; biển đỡ một
  const bao=(x,y,sc,r,t)=>{at(x,y,r,sc);path('M-96-70C-130 20-120 110-70 118H70C120 110 130 20 96-70Q50-40 0-46Q-50-40-96-70Z','#4a3a6a');path('M-88-62C-120 20-110 100-64 108H60C100 100 112 20 84-62Q46-36 0-40Q-46-36-88-62Z','#7a6a9a');path('M-60-72Q-90-120-40-126Q0-100 40-126Q90-120 60-72Q0-52-60-72Z','#7a6a9a');line(-62,-74,62,-74,'#ffc93d',13);phanTu(0,26,.85,.1*sin(T*2+t));done()};
  const vai=s.on('Biển chỉ gánh',.7,.3);if(vai>0){for(let i=0;i<4;i++){const k=outBack(clamp(vai*1.6-i*.2));if(k<=0)continue;if(i<3)bao(1400+i*195,Y-62-(i%2)*8,k*.92,.04*sin(s.t*3+i),i);else{const x=lerp(1160,820,ga),y=lerp(Y-60,Y-205,ga)+10*sin(s.t*1.8);bao(x,y,k*1.12,.06*sin(s.t*1.8),i)}}}
  if(ch>0)for(let i=0;i<4;i++){const u=clamp(s.t-s.at('tốc độ của tuyết')+.9-i*.42),x=1500+(i%2)*200+(i>1?-90:0),y1=Y-215-(i>1?150:0);if(u>0)bao(x,lerp(-160,y1,inCubic(u*1.8)),.86,.05*sin(i*4+s.t*2),i+4)}
  // biển là một vai sóng có mặt, hai tay nước đỡ bao
  if(ga>0||vai>0){const u=vai,by=Y+30;at(820,Y+90,0,1,max(.01,outBack(u)));g.translate(-820,-Y-90);path(`M330 ${Y+60}C430 ${by-90} 620 ${by-150} 820 ${by-110}C1020 ${by-150} 1130 ${by-60} 1220 ${Y+60}Z`,'#2fc0c8');path(`M330 ${Y+60}C430 ${by-90} 620 ${by-150} 820 ${by-110}`,'#dffcff',10);for(let i=0;i<5;i++)curve(480+i*140,by+10,540+i*140,by-22,610+i*140,by+10,'#8fecec',8);eyes(780,by-20,30,{gap:2.7,look:ga>.5?[.1,-1]:[.8,-.4],iris:'#0d3a6a',bc:'#0d3a6a',mood:ga>.5?1:0});mouth(780,by+42,54,{smile:ga>.5?.15:.7,c:'#0d3a6a'});
    if(ga>.2)for(const d of[-1,1])limb(820+d*170,by-60,lerp(820+d*220,820+d*100,ga),lerp(by-120,Y-120,ga),110,110,d,'#2fc0c8',44);done()}
  if(pt>0)tag(350,210,'khoảng 1/4',{p:pt,size:100,b:'#12604a',c:'#c8ffd8'});
  // Vụn đội mũ phù thủy, mũ rơi; cuối cảnh chậm rãi chở đốm đi xuống
  const vx=lerp(620,430,vai),vy=lerp(lerp(480,780,vai),930,ch*.7);if(vai<.5&&mu<1.2){const e=clamp(s.t*2);for(let i=0;i<9;i++)spark(vx+cos(i*.7+s.t)*300,vy+sin(i*.7+s.t)*230,24*nhip(s.t,1.4,i)*(1-clamp(mu*2)),'#fff6c0')}
  glow(vx,vy,300,XANH,.4);const sc=lerp(2,1.25,vai);vun(vx,vy,sc,{tam:mu>0&&vai<.3?'lo':ch>.2?'khoai':'vui',look:ch>.2?[.4,.8]:[.5,-.5],manh:mu>.1?1:0});
  const mh=mu>0?mu:0,my=vy-sc*96+mh*mh*560,mxx=vx+mh*260;if(my<1300){at(mxx,my,-.12+mh*2.6,sc);path('M-92 6Q0 34 92 6Q60-8 44-14L18-150Q-8-120-46-14Q-66-6-92 6Z','#5a3ad0');path('M-46-14Q0 6 44-14L40-36Q0-18-40-36Z','#ffd23a');spark(4,-72,22,'#ffe27a');done()}
  if(ch>0){for(let i=0;i<4;i++){g.save();fade(ch*(.8-.18*i));line(vx-70+i*46,vy-190-10*i,vx-70+i*46,vy-250-10*i,'#ffffff',8);g.restore()}at(690,960,0,ch);khoi('M-86 20C-90-60-10-96 40-66C84-40 80 20 40 30H-86Z','#ffb04d',()=>{for(let i=0;i<3;i++)ring(6,-14,16+i*20,'#c9561a',8)});path('M30 30C70 34 100 20 120-8Q136-14 134 6C128 36 90 44 60 44H-110Q-90 24-60 26Z','#ffe0a8');line(122,-6,130,-46,'#ffe0a8',8);line(108,0,108,-42,'#ffe0a8',8);eye(130,-50,12,{look:[.6,0]});eye(108,-46,12,{look:[.6,0]});done()}},
'ban-an'(s){
  const xu=s.on('Cả thế giới tối om',1.5,.2,inOut),vb=s.on('vụn bánh',.8,.3),re=s.on('bàn ăn của ánh sáng',1.3,.3,inOut),cy=lerp(0,900,xu)-lerp(0,520,re),z=lerp(1,.78,re),Y=560;
  bg('#0b0630');at(960,540,0,z);g.translate(-960,-540-cy);
  // trên: mặt trời ngồi bàn
  box(-500,-700,2900,1400,vgrad(-300,Y,'#ff9f4a','#ffd45a','#fff4b0'));rays(960,220,{a:.28,c:'#ffffff',n:20});const mm=.35+.35*abs(sin(s.t*5));sun(960,210+6*sin(s.t*2),235,{halo:1.7});eyes(960,170,32,{gap:2.9,look:[.2*sin(s.t),.8],iris:'#7a2f10',bc:'#a84a10'});oval(840,232,34,18,'#ff7a4f88');oval(1080,232,34,18,'#ff7a4f88');mouth(960,250,92,{smile:.9,open:mm,c:'#8a2f10'});
  // dưới: bóng tối và những kẻ đang chờ
  box(-500,Y+70,2900,2200,vgrad(Y+70,2000,'#149fb0','#2a3aa8','#120f4a','#0b0630','#2a1040'));for(let i=0;i<16;i++)bongPD(i,'#241a68',W*rand(i),950+rand(i+4)*800,.8,i,.6);
  // khăn bàn là mặt biển
  g.beginPath();g.moveTo(-500,Y-20);for(let i=0;i<=48;i++)g.lineTo(-500+i*60,Y-20+9*sin(i*.7+s.t*2));for(let i=48;i>=0;i--)g.lineTo(-500+i*60,Y+78+(i%2)*40+10*sin(i*.7+s.t*1.5));g.closePath();g.save();fill('#fffbe6');g.clip();for(let i=0;i<48;i++)for(let j=0;j<3;j++)if((i+j)%2)box(-500+i*60,Y-34+j*52,60,52,'#38c8bcaa');g.restore();
  // ổ bánh, đĩa trên bàn
  for(const[x,r]of[[430,0],[1500,.05]]){oval(x,Y-24,220,34,'#ffffff');oval(x,Y-30,180,24,'#dff0ff')}at(430,Y-86,.04*sin(s.t*3));khoi('M-170 40C-190-40-90-90 0-90C100-90 190-40 170 40Q0 66-170 40Z','#e8963a',()=>{oval(-20,-60,150,40,'#ffc97a');for(let i=0;i<4;i++)curve(-110+i*66,-50,-90+i*66,-10,-104+i*66,20,'#b8601a',10)});done();for(let i=0;i<4;i++)taoTron(1400+i*66,Y-70-(i%2)*44,.42,{c:i,mat:{look:[-.6,-.2],smile:.9}});
  // tay nắng bẻ bánh
  for(const d of[-1,1])limb(960+d*190,330,960+d*(d<0?390:330)+8*sin(s.t*7),Y-120+14*sin(s.t*7+d),200,200,-d,'#ffc531',46);
  // vụn bánh rơi
  for(let i=0;i<60;i++){const u=frac(rand(i)+s.t*(.10+.05*rand(i+4))),x=160+rand(i+7)*1600+24*sin(s.t+i),y=Y+60+u*1220;dot(x,y,9+10*rand(i),i%3?'#ffd9ae':'#fff4d8');dot(x+9,y+3,8,'#e8a86a');if(i%6===0)dom0(x,y,10,{a:.9})}
  glow(960,1430,900,'#ffb86a',.30);const h=i=>.25+.6*abs(sin(s.t*4+i));hills(1840,'#4a1a50',{seed:4,amp:20,base:2600});
  canCau(1540,1360,.92,{ham:h(0),look:[-.4,-.9]});lonBien(420,1650,1.15,{di:.2,hup:.8,look:[.6,-1]});at(330,1220,-.25);caDen(0,0,1.25,{mieng:h(1),look:[.8,-.8]});done();mucMa(985,1290,.62,{xoe:.5+.2*sin(s.t*2),look:[0,-1]});caOc(1430,1730,1.05,{dir:-1,look:[.5,-1]});at(960,1700,-.5);chanCheo(-60,0,.6,{mieng:h(2),look:[.8,-.8]});done();cua(720,1810,1,{seed:2});chanHai(1040,1830,.8,{mieng:h(3),look:[.2,-1]});
  const vy=lerp(Y+110,1500,smooth(clamp((s.t-.4)/(s.d-.6))));vun(745,vy,1,{form:'nua',tam:'vui',look:[.4,.6],keo:.5});done();vignette(.3*xu*(1-re),'#05031c')},
'van-dang-roi'(s){
  const HT=6000,phu=clamp(s.t/s.at('Có thể nó')),z0=s.on('hàng triệu năm',.8,.2),bay=seg(s.t,s.at('Ngoài khơi')-1.1,s.at('Ngoài khơi')+.9,inOut),cu=s.on('tuyết vẫn đang rơi',1.4,.7),off=lerp(HT-1080,-470,bay),YS=-off;
  // cột nước ban đêm
  const zz=seg(s.t,s.at('tuyết vẫn')+.6,s.d);camera(lerp(960,1010,zz),lerp(540,600,zz),1+.16*zz);
  g.fillStyle=stops(g.createLinearGradient(0,YS,0,YS+HT),[[0,'#2a6fc0'],[.05,'#1f52a8'],[.12,'#1a3a8a'],[.25,'#15226a'],[.5,'#0d0e45'],[.75,'#120a3a'],[.9,'#2a1040'],[1,'#4a1f3a']]);g.fillRect(0,0,W,H);
  if(YS>-200){box(0,-20,W,YS+30,vgrad(0,470,'#0a0a3c','#1c2a7a','#3a5ab8'));g.save();g.beginPath();g.rect(0,0,W,YS);g.clip();g.translate(0,YS-470);stars({n:130});moon(1500,130,70);glow(1500,130,280,'#fff4d8',.35);hills(430,'#141a5a',{seed:4,amp:26,base:480});for(let i=0;i<22;i++){const x=60+i*88,q=nhip(s.t,.5,i);glow(x,440+6*sin(i*3),30,'#ffd27a',.5*q);dot(x,440+6*sin(i*3),5,'#ffe9a0')}g.restore();for(let i=0;i<9;i++)box(1430+(rand(i)-.5)*120-40,YS+16+i*22,80+60*rand(i+2)+14*sin(s.t*3+i),7,'#ffe9b066',4)}
  for(let i=0;i<46;i++){const y=YS+300+(i+.5)*(HT-600)/46;if(y>-300&&y<H+300)bongPD(i,i<14?'#245a9a':i<30?'#1c2470':'#2a1a5c',W*rand(i+5),y,.7+.5*rand(i),i,.55)}
  [[4700,1440,()=>caOc(0,0,.9,{dir:-1})],[3900,430,()=>canCau(0,0,.75,{dir:-1})],[3000,1480,()=>mucMa(0,0,.6,{xoe:.7})],[2100,440,()=>caDen(0,0,1,{})]].forEach(([y,x,f])=>{const Y=y-off;if(Y>-400&&Y<H+400){at(x,Y);f();done()}});
  // tuyết: rơi ở mọi tầng
  for(let i=0;i<460;i++){const z=.45+.55*rand(i),y=YS+30+frac(rand(i+400)+s.t*.011*z)*(HT-240);if(y>YS+14&&y>-20&&y<H+20){const x=W*rand(i+90)+20*sin(s.t*.7+i),R=(6+9*z)*(1+.25*bay);dot(x,y,R,i%3?'#fff4d8':'#ffd9ae');dot(x+R*.8,y+R*.3,R*.7,i%2?'#ffc0b0':'#fff4d8')}}
  // đáy: Vụn ngủ, tuyết đắp dần
  const D=YS+HT-1080;if(D<H){const sl=[lerp(1.55,1,z0*0)][0];g.save();g.translate(0,D);glow(960,760,520,XANH,.22+.1*nhip(s.t,.35));hills(800,'#7a3a3a',{seed:5,amp:18,base:1500});hills(850,'#c98a3a',{seed:7,amp:12,base:1500});vun(960,800,1.75*sl,{form:'nua',tam:s.t<1?'khoai':'ngu',look:[0,.6],core:1+.4*nhip(s.t,.35)});
    const hp=lerp(0,150,phu);g.beginPath();g.moveTo(-20,1200);for(let i=0;i<=40;i++){const x=i*48,u=(x-960)/420;g.lineTo(x,935-hp*(.45+.55*exp(-u*u))-8*sin(i*1.7))}g.lineTo(1940,1200);g.closePath();fill('#fff0d8');for(let i=0;i<60;i++){const x=rand(i)*W,u=(x-960)/420;dot(x,948-hp*(.45+.55*exp(-u*u))+rand(i+3)*90,14+12*rand(i+5),i%3?'#ffe0c0':'#ffffff')}
    for(let i=0;i<3;i++){const u=frac(s.t*.4+i/3);g.save();fade(1-u);text(1190+70*u+i*12,560-120*u,'z',60+40*u,{c:'#ffe9f3',qa:false});g.restore()}if(z0>0&&bay<.3)tag(470,250,'hàng triệu năm',{p:z0*(1-bay*3),size:92,b:'#1b0b3a',c:'#ffe27a'});g.restore()}
  // mặt biển đêm: thuyền thúng, Đom thở ra một đốm xanh
  if(YS>-100){const by=YS+4+6*sin(s.t*1.5);matNuoc(YS,{c:'#bfe0ff'});dom(560,by-128,.95,{look:[.5,.8],fly:.1,glow:1,smile:.7,open:cu<.6?.35:.1});at(560,by,.03*sin(s.t*1.3),1.2);khoi('M-150-46C-150 70 150 70 150-46Z','#b0713a',()=>{for(let i=0;i<8;i++){line(-160+i*42,-60,-120+i*42,60,'#7a4526',7);line(-120+i*42,-60,-160+i*42,60,'#d99a55',6)}});box(-160,-58,320,22,'#d99a55',11);done();
    const t0=s.at('Ngoài khơi')+.8,u=clamp((s.t-t0)/2.1),p=u<.45?quad([600,by-140],[760,by-300],[960,YS],u/.45):[960+20*sin(s.t*2),lerp(YS,YS+250,outCubic((u-.45)/.55))];if(u>0&&cu<.98){for(let i=1;i<6;i++)dom0(p[0]-i*13*(1-u),p[1]+i*5*(1-u),18-i*2.4,{a:.5-.08*i});dom0(p[0],p[1],22)}
    // một mẩu tuyết mới tượng hình, quay lưng như cảnh đầu rồi ngoái lại
    if(cu>0){const q=cu,la=seg(s.t,s.at('đang rơi')+.25,s.at('đang rơi')+.75,inOut),lat=lerp(-1,1,la),Y2=YS+280+lerp(0,70,clamp((s.t-s.at('tuyết vẫn'))/4));glow(960,Y2,420,XANH,.4);for(let i=0;i<9;i++){const a=i/9*TAU+1,R=lerp(560,120,outCubic(q));if(q<1)dot(960+cos(a)*R*1.3,Y2+sin(a)*R*.7,40*(1-q*.3),i%2?'#fff4d8':'#ffd9ae')}
      at(960,Y2,0,(abs(lat)<.12?.12:abs(lat))*outBack(clamp(q*1.6-.5)),outBack(clamp(q*1.6-.5)));vun(0,0,1.75,{mat:lat>0,tam:'vui',look:[.1,-.1]});done()}}done()},
});

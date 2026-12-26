// ================= CHƯƠNG 4b: ĐỒNG BẰNG ĐÁY =================
KZ.enter({'cham-day':{type:'fade',c:'#07041f',len:.35},'bun':{type:'push',dir:'up',len:.55},'hai-nghin-nam':{type:'wipe',dir:'left',len:.5},'giun-xuong':{type:'iris',x:900,y:560,len:.5},'dat-truot':{type:'cut'}});
const xLech=(x,y,n)=>y+.42*max(0,x-n);
KZ.film({
'cham-day'(s){
  const cd=s.at('chạm đáy')+.15,k=clamp(s.t/cd),h=s.t-cd,im=s.on('Không một tiếng',.8,.2),z=lerp(1.0,1.42,inOut(clamp((s.t-cd+.6)/2.6)));
  camera(lerp(960,1010,clamp((z-1)/.42)),lerp(540,690,clamp((z-1)/.42)),z);nenDay({y:690});matBun(900);tuyetNho(26,5,30,{r:9});
  // lợn biển và cua phía xa ngủ gật
  lonBien(330,770,.42,{t:.4,mau:['#b8608f','#7a2f68','#e8a8c0','#4a1a4a'],look:[.8,-.2]});cua(1590,850,.8,{c:'#c8603f',seed:3});
  const X=1010,Y=h<0?lerp(-160,850,1-pow(1-k,1.6)):850;softShadow(X,955,lerp(60,190,k),lerp(6,24,k),.6*k);glow(X,Y,420,XANH,.30);
  if(h>0){for(let i=0;i<4;i++){const u=clamp((h-i*.16)/2.6);if(u>0&&u<1){g.save();fade((1-u)*.75);at(X,950,0,1,.22);ring(0,0,80+u*620,'#ffc08a',30*(1-u)+4);done();g.restore()}}for(let i=0;i<22;i++){const u=clamp(h/2.4),a=rand(i)*PI,d=(90+330*rand(i+3))*outCubic(u);g.save();fade((1-u)*.8);dot(X+cos(a)*d,945-sin(a)*d*.32,(20+20*rand(i+6))*(1-u*.4),i%2?'#d98a62':'#f0b088');g.restore()}}
  vun(X+(h<0?46*sin(s.t*1.8):0),Y,1.35,{form:'nua',tam:h<0?'binh':im>.5?'lo':'khoai',look:h<0?[0,1]:[im>.3?.9*sin(s.t*2.2):0,-.2],keo:h<0?.5:0,bep:h>0?.5*exp(-h*4)*cos(h*12):0,r:h<0?.18*sin(s.t*1.8):0});
  if(im>0){for(let i=0;i<3;i++){const u=clamp(im*2-i*.4);if(u>0)dot(X+175+i*44,Y-150-i*6,11*outBack(u),'#ffffffcc')}}hills(1070,'#4a1a4a',{seed:3,amp:22});done();
  tag(400,190,'gần 4.000 m',{p:s.on('sâu gần',.5),size:104,b:'#1b0b3a',c:'#ffe27a'})},
'bun'(s){
  const xuong=s.on('làm từ vô số',4.2,.2,inOut),day=s.on('sáu mét',.8,.2),nam=s.on('một triệu năm',.6,.2),cy=lerp(0,430,xuong);bg('#1a0a3a');camera(960,540+cy,1);
  bg('#0b0630');box(-200,-300,2400,560,vgrad(-300,260,'#0b0630','#3a1560','#8a3f58'));glow(960,250,800,'#ff9a5a',.35);tuyetNho(24,5,40,{r:12});
  const C=['#d2703f','#a8483f','#7a2f56','#5a2468','#3f1b62','#2a1250'],Yt=[230,420,640,880,1130,1390];
  C.forEach((c,i)=>{hills(Yt[i],c,{seed:20+i,amp:i?26:18,n:9});for(let j=0;j<16;j++){const x=rand(i*20+j)*W,y=Yt[i]+50+rand(i*9+j)*140;oval(x,y,26+36*rand(j),7+6*rand(j+2),alpha(lite(c,.35),.6))}});
  // bông tuyết xưa ngủ trong từng lớp, mặt càng sâu càng dẹp
  for(let i=0;i<5;i++)for(let j=0;j<7;j++){const x=130+j*276+(i%2)*130,y=Yt[i]+118+18*sin(j*3+i);if(i<4&&x>1560)continue;const k=1-i*.13,sq=1-i*.13;at(x,y,.12*sin(j*5+i),.62*k,.62*k*sq*(1+.04*sin(s.t*1.6+i+j)));g.save();fade(1-i*.13);vun(0,0,1,{form:j%3===1?'vien':'bong',manh:0,core:0,tam:'ngu'});g.restore();done()}
  // kỷ vật ngủ sâu hơn: xương cá, răng cá mập, vỏ ốc
  at(420,1330,-.15);g.save();fade(.9);line(-120,0,110,0,'#e6b9c8',12);for(let i=0;i<7;i++){line(-90+i*28,-34+i*2,-80+i*28,34-i*2,'#e6b9c8',8)}path('M108-34C160-40 190-10 196 6C170 30 130 34 108 30Z','#e6b9c8');dot(152,-8,8,'#3f1b62');path('M-118 0L-168-40L-156 0L-168 40Z','#e6b9c8');g.restore();done();
  at(980,1350,.3+.04*sin(s.t));path('M-60 40Q-40-20 0-80Q40-20 60 40Q30 22 0 30Q-30 22-60 40Z','#d9b8e8');path('M0-80Q40-20 60 40Q30 22 0 30Z','#a884c8');done();at(1330,1340,-.2);for(let i=0;i<4;i++)ring(i*9,0,56-i*14,'#c99ad0',11,0,TAU*.92);done();
  for(let i=0;i<4;i++){const u=frac(s.t*.35+i/4);g.save();fade((1-u)*xuong);text(430+i*330+30*u,Yt[1+i%3]+40-70*u,'z',44+26*u,{c:'#ffe9f3',qa:false});g.restore()}
  // Vụn nằm trên cùng
  glow(960,150,330,XANH,.35);vun(960,150+3*sin(s.t*2),1.35,{form:'nua',tam:xuong>.1?'lo':'khoai',look:[.1,1]});
  // thước sáu mét
  if(day>0){const y0=500,y1=lerp(500,1460,outCubic(day));line(1710,y0,1710,y1,'#1b0b3a',30);line(1710,y0,1710,y1,'#ffe27a',16);for(let i=0;i<=6;i++){const y=500+i*160;if(y<=y1)line(1660,y,1760,y,'#ffe27a',12)}if(day>.7)tag(1510,820,'6 m',{p:(day-.7)*3.3,size:130,b:'#1b0b3a',c:'#ffe27a'})}
  if(nam>0)tag(1440,1010,'mỗi 1 triệu năm',{p:nam,size:70,b:'#d3476a'});done()},
'bi-an-ba'(s){
  const hup=seg(s.t,.1,s.at('Vụn bị ăn')),t1=s.at('Vụn bị ăn')-.1,t2=s.at('rồi ra')+.1,k=clamp((s.t-t1)/(t2-t1)),ra=s.t-t2,quen=s.on('Giờ thì quen',.5,.2),X=1010,Y=600;nenDay({dx:-60+s.t*26});matBun(900,s.t*26);glow(X,Y,720,'#ff9db8',.22);const zb=bump(s.t,t1-.2,t1+.4,t2-.45,t2+.05);camera(lerp(960,X,zb),lerp(540,Y,zb),1+.75*zb);
  if(s.t<t1){for(let i=0;i<34;i++){const u=frac(rand(i)+s.t*1.2);dot(lerp(1760+120*rand(i+3),X+430,u),lerp(930+60*rand(i+6),Y+130,u)-110*sin(u*PI)*rand(i),17*(1-u*.6),['#ffd9ae','#ffb27a','#fff4d8'][i%3])}}
  lonBien(X,Y,1.62,{di:.55,t:s.t,hup:s.t<t1?1.2:.2,look:[s.t<t1?.8:ra>0?-.9:.2,.5],ruot:clamp(k*4)*(1-clamp(ra*1.5))*.95});
  if(s.t<t1)vun(lerp(1640,X+480,inCubic(hup)),lerp(850,Y+130,inCubic(hup)),lerp(1.15,.6,inCubic(hup)),{form:'nua',tam:hup>.6?'chan':'binh',look:[-1,-.2],r:-hup*1.6});
  else if(ra<0){const u=k,x=X+lerp(390,-390,u)*1,y=Y+16+36*sin((230-(390-780*u)/1.62*1)*.0391);glow(x,y,170,XANH,.6);vun(x,y,.62,{form:'nua',tam:'chan',manh:0,look:[-.6,0],r:-u*TAU})}
  else{const u=clamp(ra/.6),x=lerp(X-440,430,outCubic(u)),y=lerp(Y+30,850,u*u);puff(X-440,Y+40,ra,{r:140,c:'#ffb27a'});glow(x,y,300,XANH,.35);vun(x,y,1.5,{form:'nua',tam:quen>.2?'khoai':'chan',look:[.7,-.3],r:ra<.6?-3*(1-u):0});
    if(quen>.2){for(let i=0;i<8;i++){const v=frac(s.t*.9+i/8);g.save();fade(1-v);dot(x+(i%2?1:-1)*(120+90*v),y-20+rand(i)*110+40*v,11*(1-v*.5),'#ffc08a');g.restore()}at(x-4,y-22,0,1.5*outBack(quen));box(-58,-18,50,32,'#1b0b3a',10);box(2,-18,50,32,'#1b0b3a',10);line(-12,-8,6,-8,'#1b0b3a',8);line(-50,-10,-36,6,'#ffffff88',5);line(12,-10,26,6,'#ffffff88',5);done()}}
  done();if(s.t>t1)vetDem(1590,165,3,ra>0?1:clamp((s.t-t1)/.4),'lần 3');hills(1060,'#4a1a4a',{seed:3,amp:22,dx:s.t*40})},
'hai-nghin-nam'(s){
  const vao=s.on('trong một lần',.5,.25,inCubic),h=s.hit('trong một lần')-.25,can=s.on('bằng hai nghìn',1.2,.2,inOut),N=clamp((s.t-.1)/(s.at('trong một lần')-.1)),[a,b]=shake(h>0?22*exp(-h*4):0,s.t);bg('#0b0630','#241058','#5a1f66');for(let i=0;i<7;i++){at(960,560,0);poly([[0,0],[cos(i*.9+s.t*.03)*1700,sin(i*.9+s.t*.03)*1700],[cos(i*.9+.45+s.t*.03)*1700,sin(i*.9+.45+s.t*.03)*1700]],'#ffffff08');done()}
  hills(960,'#3a1766',{seed:4,amp:30});hills(1010,'#983a5c',{seed:8,amp:20});camera(960+a,540+b,1);
  // cân khổng lồ
  const ng=h<0?lerp(0,.20,N):lerp(.20-.55*exp(-h*3)*cos(h*9)*clamp(h*4),0,can),X=960,Yc=330;softShadow(960,1000,420,34,.5);poly([[900,990],[1020,990],[985,Yc],[935,Yc]],'#8a5a2a');poly([[985,Yc],[1020,990],[975,990]],'#5a3418');box(790,975,340,36,'#c98a4a',14);
  const L=600,ex=d=>[X+d*cos(ng)*L,Yc-d*sin(ng)*L*(d>0?1:1)];const A=[X-cos(ng)*L,Yc+sin(ng)*L],B=[X+cos(ng)*L,Yc-sin(ng)*L];line(...A,...B,'#5a3418',42);line(A[0],A[1]-5,B[0],B[1]-5,'#ffc93d',26);dot(X,Yc,46,'#c98a4a');dot(X,Yc,30,'#ffe27a');
  for(const[P,i]of[[A,0],[B,1]]){for(const d of[-1,1])line(P[0],P[1],P[0]+d*270,P[1]+300,'#ffe9b0',7);
    if(i===0){clip(()=>g.rect(P[0]-330,-200,660,P[1]+500),()=>{const n=floor(8+92*N);for(let j=0;j<n;j++){const r=floor(sqrt(j)),q=j-r*r,x=(q-r)*30,y=-(8-r)*0;const row=9-min(9,floor(j/11)),xx=((j%11)-5)*(44-(9-row)*2)+12*sin(j*3),yy=300-26-(9-row)*24;dot(P[0]+xx,P[1]+yy,24,j%3?'#fff4d8':'#ffd9ae');dot(P[0]+xx+10,P[1]+yy+8,17,j%2?'#ffe9d0':'#f7b89a')}});for(let j=0;j<7;j++){const u=frac(s.t*.9+j/7);if(h<0)dot(P[0]-150+rand(j)*300,lerp(-40,P[1]+80,u),14,'#fff4d8')}}
    else if(vao>0){const y=P[1]+300-120+(1-vao)*-900;at(P[0]-20,y+14,0,.34);caVoi(0,0,1,{});done()}
    g.beginPath();g.moveTo(P[0]-300,P[1]+296);g.quadraticCurveTo(P[0],P[1]+430,P[0]+300,P[1]+296);g.closePath();fill('#8a5a2a');g.beginPath();g.moveTo(P[0]-300,P[1]+296);g.quadraticCurveTo(P[0],P[1]+400,P[0]+300,P[1]+296);g.closePath();fill('#ffc93d')}
  if(h>0){shock(B[0],B[1]+260,h,{r:760,c:'#ffe9c0'});burst(B[0],B[1]+240,h,{r:520,n:34})}
  const nam=floor(2000*N/50)*50;tag(400,130,vn(nam)+' năm tuyết',{size:84,b:'#1b0b3a',c:'#fff4d8'});if(h>.15)tag(1500,130,'1 lần rơi',{p:(h-.15)*3,size:84,b:'#d3476a'});
  vun(960,205+6*sin(s.t*2),.8,{form:'nua',tam:h>0?'so':'binh',look:[h>0?1:-1,.5]});done()},
'tiec-thit'(s){
  const keo=s.on('kéo tới',1,1.2),nhieu=s.on('nhiều tháng',1.6,.6),ngoam=s.t*2.6;nenDay({y:700});matBun(900);glow(960,560,900,'#ffd0a0',.20);camera(960,560,lerp(1.08,1,s.p));
  caVoi(930,600,1.0,{thit:lerp(1,.12,clamp((s.p-.35)/.6)),mat:0,r:.03});for(let i=0;i<14;i++){const x=300+rand(i)*1150,y=470+rand(i+6)*240;if(s.p*1.3>rand(i+2)*.8+.2){dot(x,y,34+30*rand(i),'#8a2a4a');dot(x-6,y-6,20+18*rand(i),'#ff7f8a')}}
  // cá nhầy chui ra chui vào
  for(let i=0;i<6;i++){const u=frac(s.t*.22+i/6),x=430+i*190,y=470+(i%2)*190+70*sin(s.t*1.8+i*2),k=clamp(keo*2-i*.2);if(k>0)caNhay(lerp(i%2?2300:-300,x+80*sin(s.t*1.4+i),outCubic(k)),y,.72,{seed:i*2,dir:i%2?-1:1,r:.3*sin(s.t*1.5+i),c:['#ff9d9d','#ffb08a','#e58ac0'][i%3]})}
  // hai cá mập ngủ thay nhau xé
  const b1=max(0,sin(ngoam)),b2=max(0,sin(ngoam+2));caMapNgu(lerp(-700,330,outCubic(clamp(keo*1.2)))+40*b1,330+16*sin(s.t),1.1,{mieng:.2+.8*b1,r:.22+.06*b1});caMapNgu(lerp(2700,1560,outCubic(clamp(keo*1.2-.2)))-40*b2,390+16*sin(s.t+2),1.0,{dir:-1,mieng:.2+.8*b2,r:-.25-.06*b2});
  for(let i=0;i<18;i++){const u=frac(s.t*.7+rand(i)),l=i%2;dot((l?1120:760)+(rand(i+3)-.5)*300+(l?1:-1)*60*u,500+260*u*u-90*u,14*(1-u*.7),i%3?'#ff9f9f':'#ffe0d0')}
  for(let i=0;i<4;i++)cua(260+i*460+20*sin(s.t*2+i),940+12*(i%2),.8,{seed:i});done();
  tag(960,130,'40–60 kg mỗi ngày',{p:s.on('bốn mươi tới',.5)*(1-seg(s.t,s.at('Tiệc kéo'),s.at('Tiệc kéo')+.25)),size:84,b:'#1b0b3a',c:'#ffe27a'});
  // lịch lật từng tháng
  if(s.hit('Tiệc kéo')>.3){const q=s.hit('Tiệc kéo')-.3,n=clamp(floor(q/.32),0,6);at(960,150,.04*sin(s.t*6),outBack(clamp(q/.3)));box(-120,-110,240,220,'#fff4d8',18);box(-120,-110,240,64,'#ff4f5e',18);text(0,-78,'tháng',44,{c:'#ffffff'});text(0,34,String(n+1),110,{c:'#7a1f50',w:900});done()}},
'giun-xuong'(s){
  const re=s.on('Nó cắm rễ',1.4,.2,inOut),vk=s.on('nhờ vi khuẩn',.7,.3,outBack),mi=s.on('không có miệng',.4,.1),da=s.on('chẳng có dạ dày',.4,.1),gx=s.on('Giun ăn xương',.8,.5,outBack);bg('#12082e','#2a1048','#4a1a50');for(let i=0;i<9;i++)glow(rand(i)*W,rand(i+3)*500,260,i%2?'#ff5f8a':'#7a4fe0',.14);rai(20,9,-20,(i,x,y,z)=>dot(x,y,4+5*z,'#ffd0b0aa'));
  camera(960,lerp(500,590,re),lerp(1.1,1,re));
  // xương cắt ngang
  hills(610,'#d9a08a',{seed:14,amp:16});hills(636,'#fff0cf',{seed:14,amp:16});hills(730,'#f0cfa0',{seed:17,amp:18});for(let i=0;i<70;i++){const x=rand(i)*2000-40,y=790+rand(i+50)*420;oval(x,y,24+34*rand(i+2),16+22*rand(i+4),'#c98a6a',rand(i)*3);oval(x+4,y+5,17+24*rand(i+2),10+16*rand(i+4),i%4?'#8a4a4a':'#ffcf5a',rand(i)*3)}
  // rễ xanh luồn trong xương
  const gx0=[330,700,1130,1540];gx0.forEach((x,i)=>{const L=re*(290+60*rand(i));for(let j=0;j<5;j++){const a=PI/2+(j-2)*.42,ex=x+cos(a)*L*1.05,ey=650+sin(a)*L;g.beginPath();g.moveTo(x,630);g.bezierCurveTo(x+(j-2)*14,680+L*.2,ex+20*sin(j*3),ey-L*.4,ex,ey);pen('#1f7a4a',34*(1-abs(j-2)*.12)*clamp(re*2));pen('#5fe08a',18*(1-abs(j-2)*.12)*clamp(re*2));if(re>.9){const u=frac(s.t*.6+j*.2+i*.3);dot(lerp(ex,x,u)+(1-u)*u*30,lerp(ey,640,u),9,'#ffe27a')}}});
  gx0.forEach((x,i)=>{const k=.45+.12*sin(s.t*3+i)*(1-clamp(gx*2))+.55*outBack(clamp(gx*1.4-i*.12)),S=(i===1?3.1:2.3)*k,wd=i===1?2.3:1;at(x,640,.10*sin(s.t*1.6+i));box(-26*k*wd,-250*S/3.1,52*k*wd,262*S/3.1,'#ff9d8a',26);box(-22*k*wd,-250*S/3.1,20*k*wd,250*S/3.1,'#ffd0c0',10);for(let j=0;j<11;j++){const a=-PI/2+(j-5)*.27+.08*sin(s.t*2.2+j+i),l=78*S;curve(0,-236*S/3.1,cos(a)*l*.6,-236*S/3.1+sin(a)*l*.5,cos(a)*l+10*sin(s.t*2+j),-236*S/3.1+sin(a)*l*.95,j%2?'#ff2f5a':'#ff7f8a',22*k);dot(cos(a)*l+10*sin(s.t*2+j),-236*S/3.1+sin(a)*l*.95,12*k,'#ffd0d8')}
    if(i===1){const e=mi>0&&da<=0;eyes(0,-178*k,25,{gap:2.3,look:[da>0?.2:0,da>0?1:.4],mood:mi>0?1:0,iris:'#5a1030',bc:'#7a1f3a'});if(mi>0){g.setLineDash([9,9]);g.beginPath();g.ellipse(0,-118,36,17,0,0,TAU);pen('#7a1f3a',7);g.setLineDash([]);if(da<=0||1){line(-30,-138,30,-98,'#e0123a',11*mi);line(30,-138,-30,-98,'#e0123a',11*mi)}}if(da>0){g.setLineDash([9,9]);g.beginPath();g.ellipse(0,-42,34,32,0,0,TAU);pen('#7a1f3a',7);g.setLineDash([]);line(-28,-70,28,-14,'#e0123a',11*da);line(28,-70,-28,-14,'#e0123a',11*da)}}done()});
  if(vk>0)[[520,900,'#7bd84a'],[860,960,'#4fc8ff'],[1290,900,'#ffb04d'],[1660,950,'#7bd84a'],[250,970,'#ff8fd0']].forEach(([x,y,c],i)=>{glow(x,y,170,c,.45*vk);bacteria(x+8*sin(s.t*2+i),y,.82*vk,{c,seed:i,mood:0,rot:.3*sin(i*3+s.t),open:.3+.5*abs(sin(s.t*8+i))});for(let j=0;j<2;j++){const u=frac(s.t*.9+j/2+i*.2);dot(x+110*(1-u)+70,y-30*(1-u),13*(1-u*.5),'#ffcf5a')}});
  if(mi>0)tag(1130,190,'không miệng',{p:mi*(1-clamp(re*3)),size:66,b:'#d3476a'});if(da>0)tag(1200,320,'không dạ dày',{p:da*(1-clamp(re*3)),size:66,b:'#7a2fa0'});done()},
'thi-tran'(s){
  const den=s.on('nuôi cả một thị trấn',2.6,.5),loai=s.on('một trăm chín mươi',.5,.2),tro=s.on('ở trọ',.5,.2),pan=lerp(-60,-10,s.p);bg('#0a0630','#1f0e52','#4a1a5a','#a8483f');stars({n:0});glow(960,820,1100,'#ff9a5a',.30);hills(690,'#2a1258',{seed:4,amp:40});hills(800,'#5e2168',{seed:9,amp:26});hills(880,'#983a5c',{seed:12,amp:16});
  camera(960+pan,lerp(540,590,s.p),lerp(1.02,1.13,smooth(s.p)));at(900,560,.02,1.16);xuongVoi();done();
  // đèn dây mắc giữa các xương sườn
  const cot=[[210,430],[440,330],[700,300],[960,320],[1210,400],[1480,470],[1760,420]];for(let i=0;i<cot.length-1;i++){const[a,b]=cot[i],[c,d]=cot[i+1];curve(a,b,(a+c)/2,(b+d)/2+90,c,d,'#2a1240',6);for(let j=1;j<6;j++){const p=quad([a,b],[(a+c)/2,(b+d)/2+90],[c,d],j/6),k=clamp(den*3-i*.35-j*.05),C=['#ffe27a','#ff8fb0','#7df6ff','#8affb0'][(i+j)%4];if(k>0)glow(p[0],p[1]+16,70,C,.6*k*(.7+.3*sin(s.t*4+i+j)));dot(p[0],p[1]+16,14,k>.5?C:'#4a3a6a')}}
  // nhà: cửa sổ sáng trong xương
  for(let i=0;i<9;i++){const x=170+i*195,h=120+70*rand(i+3),y=900,c=['#c8543f','#e08a3a','#b83a6a','#6a3aa8'][i%4],k=clamp(den*2.2-i*.14);box(x-62,y-h,124,h+40,c,16);box(x+22,y-h,40,h+40,dark(c,.25),12);path(`M${x-84} ${y-h+8}Q${x} ${y-h-86} ${x+84} ${y-h+8}Z`,dark(c,.4));for(let j=0;j<2;j++){const X=x-36+j*48;if(k>0)glow(X,y-h+52,60,'#ffe27a',.5*k);box(X-15,y-h+34,30,36,k>.4?'#ffe9a0':'#2a1240',8)}box(x-18,y-34,36,74,'#2a1240',16);if(i%2)trai(x+80,y+16,.62,.2,'#f2b04a')}
  hills(945,'#d2703f',{seed:7,amp:10});for(let i=0;i<6;i++){const v=(i%2?1:-1)*(46+20*rand(i)),x=((rand(i)*2100+s.t*v)%2200+2200)%2200-130;if(i%3===2){at(x,975,0,1);giunXuong(0,20,.8,{seed:i});done()}else cua(x,965+22*(i%2),.95,{seed:i,c:['#ff8a4c','#ff5f7a','#ffcf5a'][i%3]})}
  for(let i=0;i<4;i++)con([2,6,4,5][i],230+i*300+60*sin(s.t*.7+i),200+30*sin(s.t+i*2),.42,0,i%2?1:-1);
  // Đom phát số phòng
  const t0=s.t;vun(1590,905,.82,{form:'nua',tam:tro>.2?'lo':'binh',look:[-.8,-.4]});domBien(300,560+10*sin(s.t*2),1.2,{dir:1,glow:1,look:[.7,.5],open:talk(s.t,.6),lh:[-96,20],rh:[86,30+20*sin(s.t*8)]});at(210,610,-.12);box(-52,-70,104,134,'#7a4526',10);box(-44,-58,88,114,'#fff4d8',6);for(let i=0;i<4;i++)line(-30,-36+i*24,30,-36+i*24,'#d9a08a',7);done();
  if(tro>0){for(let i=0;i<3;i++){const x=560+i*390;at(x,735,.06*sin(s.t*4+i),outBack(clamp(tro*1.5-i*.2)));box(-138,-46,276,92,'#1b0b3a',14);if(tro*1.5-i*.2>.45)text(0,2,'hết phòng',50,{c:'#ffe27a'});done()}}
  done();tag(1500,130,'tới 190 loài',{p:loai,size:104,b:'#1b0b3a',c:'#ffe27a'})},
'dat-truot'(s){
  const nut=s.at('mặt đất trượt')-.1,h=s.t-nut,tr=inCubic(clamp(h/3.2)),v=s.on('xuống vực',1.1,.7,inOut),[a,b]=shake(h>0?30*exp(-max(0,h-1.6)*.6):0,s.t);
  camera(960+a+lerp(0,260,v),540+b+lerp(0,170,v),1);at(960,900,h>0?.13*smooth(h/1.2):0);g.translate(-960,-900);
  bg('#0b0630','#200c54','#561b66','#a8483f');glow(700,760,900,'#ff9a5a',.32);hills(620,'#3a1766',{seed:4,amp:46});hills(700,'#5e2168',{seed:9,amp:34});
  // vực bên phải
  poly([[1330,760],[2600,820],[2600,2200],[1260,2200]],'#05031c');poly([[1330,760],[1420,1000],[1360,1300],[1440,2200],[1200,2200],[1200,760]],'#4a1a4a');for(let i=0;i<6;i++)line(1350+20*(i%2),860+i*90,1200,880+i*96,'#6a2a58',12);
  // mặt bùn
  g.beginPath();g.moveTo(-600,2200);g.lineTo(-600,800);for(let i=0;i<=20;i++){const x=-600+i*97;g.lineTo(x,800+14*sin(i*1.7+(h>0?s.t*9:0)))}g.lineTo(1340,790);g.lineTo(1300,2200);g.closePath();fill('#d2703f');matBun(850,h>0?-h*h*160:0);
  // vết nứt
  if(h>-.05){const k=clamp((h+.05)/.7);g.beginPath();g.moveTo(330,790);[[300,840],[370,890],[320,960],[400,1040],[350,1150]].forEach(([x,y],i)=>{if(k*5>i)g.lineTo(x,y)});pen('#2a0a2a',34*k+8);pen('#ff9a5a',8)}
  // căn nhà nhỏ Vụn vừa cắm bảng
  const X0=lerp(760,1610,tr),Yy=h<0?710:710+40*sin(h*8)*clamp(h)+(X0>1330?(X0-1330)**2*.0016:0);
  // sóng bùn đục
  if(h>.3){for(let i=0;i<44;i++){const u=frac(rand(i)+h*.55),x=lerp(-500,X0+260+300*rand(i+2),u),yy=790-(150+200*rand(i+4))*sin(u*PI)+(x>1330?(x-1330)*.9:0),R=70+90*rand(i+6);g.save();fade(clamp((h-.3)*1.6)*.95);dot(x,yy,R,['#e58a52','#c9583f','#f0a868','#8a3a52'][i%4]);dot(x-R*.2,yy-R*.25,R*.62,['#f7b27a','#e0704f','#ffcf98','#a84a62'][i%4]);g.restore()}}
  if(h<.8){const k=clamp(h/.8);at(1185,790,k*1.4);box(-9,-150,18,150,'#7a4526',6);box(-120,-230,240,96,'#ffd23a',12);box(-110,-220,220,76,'#fff0a0',8);text(0,-180,'nhà Vụn',50,{c:'#7a1f50'});done()}
  glow(X0,Yy,330,XANH,.4);vun(X0,Yy,1.55,{form:'nua',tam:h<-.2?'khoai':h<.4?'lo':'so',look:[h>0?-1:.6,0],r:h>0?h*2.4*clamp(h*.6):0});
  done();for(let i=0;i<10;i++){if(h>0){const u=frac(rand(i)+s.t*.8);rock(rand(i+3)*1900,-80+u*1300,22+30*rand(i),{c:'#7a3a58',seed:i,rot:s.t*3+i})}}done()},
});

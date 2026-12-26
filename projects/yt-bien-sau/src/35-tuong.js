// ================= CHƯƠNG 2b: BỨC TƯỜNG BIẾT BƠI =================
KZ.enter({'day-gia':{type:'wipe',dir:'right',len:.55},'buc-tuong':{type:'zoom',x:960,y:860,len:.6},'lon-nhat':{type:'iris',x:960,y:540,len:.6},'nguoc-chieu':{type:'push',dir:'up',len:.45},'bi-an-hai':{type:'cut'}});
const sonar=(x,y,t,o={})=>{const {c='#8affc8',up=0,n=4,R=900}=o;for(let i=0;i<n;i++){const k=frac(t*.55+i/n);g.save();fade((1-k)*.9);ring(x,y,60+R*k,c,14*(1-k)+4,up?-PI*.78:PI*.22,up?-PI*.22:PI*.78);g.restore()}};
KZ.film({
'day-gia'(s){
  const ve=s.on('chuyện quái lạ',.6,.3),toi=s.on('tối đến',1.3,.5),noi=s.on('đáy biển lại',1.9,.4,inOut),Y=430,cam=lerp(1.12,1,smooth(s.t/2.2));
  camera(960,lerp(490,560,s.p),cam);bg(mix('#ff9a6a','#0b0f3f',toi),mix('#ffd08a','#1c2470',toi),mix('#ffd9a0','#26308a',toi));if(toi>0){g.save();fade(toi);stars({n:70,a:.9});moon(1560,150,62);g.restore()}sun(1560,lerp(190,520,toi),86);clouds(4,{y0:60,y1:190,s:.7,c:mix('#fff0d8','#3a4696',toi),a:.8});
  // biển
  box(-200,Y,W+400,900,vgrad(Y,1080,mix('#2a8fc8','#1a3f9a',toi),mix('#23499c','#14226c',toi),mix('#141f66','#080c38',toi)));for(let i=0;i<3;i++)dai(Y+120+i*150,alpha('#0a1050',.25),{seed:i+2,h:420,amp:30});matNuoc(Y,{c:mix('#fff0d0','#8fb4ff',toi)});rai(24,8,-18,(i,x,y,z)=>{if(y>Y+30)dot(x,y,3+4*z,'#d8ecffaa')});
  // đáy thật ở rất sâu, đáy giả dâng lên
  hills(1010,'#0d0a34',{amp:26,seed:3});const Yb=lerp(1130,700,noi);if(noi>0){hills(Yb+8*sin(s.t*2),'#7a3fd0',{amp:42,seed:8,n:8});hills(Yb+44+8*sin(s.t*2+1),'#4d2799',{amp:36,seed:5,n:9});for(let i=0;i<26;i++){const x=(i+.5)*W/26;eye(x,Yb+92+34*sin(i*2.3),9,{look:[0,-1],shut:noi<.7?1:undefined})}}
  // sóng âm: xuống rồi dội về
  sonar(960,Y+120,s.t,{R:lerp(640,300,noi)});if(ve>0){const q=lerp(960,Yb,noi);g.save();fade(ve);sonar(960,q+30,s.t+.3,{up:1,c:'#ffd23a',R:lerp(420,240,noi),n:3});g.restore()}
  tauChien(900,Y+4+6*sin(s.t*1.3),1.28);
  // thủy thủ nhìn xuống
  at(1390,Y-62+6*sin(s.t*1.3),.05*sin(s.t*2)*(1+noi*3),.86);folk(2,0,0,1,{c:{top:'#f4f8ff',leg:'#24408f'},look:[noi>.2?.3:-.6,noi>.2?1:0],open:noi>.3?.8:0,mood:noi>.2?1:0,rh:noi>.2?[70,-120]:[56,-10],hat(){const b=noi>.35?1:0,h=b?-150*sin(clamp((noi-.35)/.65)*PI):0;at(4+b*40*clamp((noi-.35)/.65),-222+h,b*(noi-.35)*3);box(-46,-20,92,26,'#ffffff',12);box(-54,0,108,12,'#24408f',6);done()}});done();
  // màn dò âm
  const k=s.on('máy dò âm',.6,.3,outBack);if(k>0){at(300,840,0,k);dot(8,12,212,'#05082a99');dot(0,0,206,'#4b5f8c');dot(0,0,184,'#06331f');clip(()=>g.arc(0,0,184,0,TAU),()=>{for(let i=1;i<4;i++)ring(0,0,i*50,'#1f7a4a',4);line(-184,0,184,0,'#1f7a4a',4);line(0,-184,0,184,'#1f7a4a',4);const a=s.t*2.4;g.beginPath();g.moveTo(0,0);g.arc(0,0,184,a-.8,a);g.closePath();fill('#4dffa044');line(0,0,cos(a)*184,sin(a)*184,'#8affc8',7);
    const yy=lerp(120,-60,noi);g.beginPath();for(let i=0;i<=20;i++)g.lineTo(-190+i*19,yy+16*sin(i*1.4)+8*sin(s.t*6+i));pen('#ffe27a',13)});ring(0,0,184,'#dfe9ff',9);if(noi>.75)text(0,60,'đáy?!',70,{c:'#ffe27a'});done()}
  done()},
'buc-tuong'(s){
  const dl=seg(s.t,0,s.at('Đó là một')),vo=seg(s.t,s.at('Đó là một')-.25,s.at('Đó là một')+1,outCubic),doi=s.on('dội lại',.5,.5),k=lerp(1,1.12,doi);nenDem({v:16,mau:['#1c2f8f','#1a1f74','#120f4a'],anh:'#3aa0ff'});
  camera(lerp(960,930,doi),lerp(540,560,doi),k*(1+.03*sin(s.t*.8)));
  // đáy vỡ ra thành đàn
  if(vo<1){g.save();fade(1-clamp(vo*1.6));const rg=8*dl*sin(s.t*36);hills(300+rg,'#7a3fd0',{amp:58,seed:8,n:8});hills(420-rg,'#5c2fb4',{amp:50,seed:5,n:9});hills(700+rg,'#3f1f86',{amp:40,seed:12,n:7});for(let i=0;i<30;i++){const x=(i%10+.5+.35*(floor(i/10)%2))*W/10,y=520+floor(i/10)*190+70*rand(i);eyes(x,y+rg,26+16*rand(i+4),{gap:2.6,look:[.7*sin(s.t*2+i),-.4],shut:s.t<.12+rand(i)*.55?1:0,mood:-.4})}g.restore()}
  for(let i=0;i<46;i++){const c=i%8,r=floor(i/8),x0=120+c*245+70*rand(i),y0=560+r*100,z=.34+.3*rand(i+8),x=x0+(rand(i+3)-.5)*160+26*sin(s.t*.8+i),y=lerp(y0,60+r*185+50*rand(i+9),outBack(clamp(vo*1.3-rand(i)*.3)))+14*sin(s.t*1.4+i),a=clamp(vo*2.2-rand(i)*.6);if(a>0&&!(abs(x-960)<470&&abs(y-600)<250&&doi>0&&z<.5))con([0,1,2,6,0,4,1,5][i%8],x,y,z,.12*sin(s.t+i),i%3?1:-1,a)}
  // âm từ trên xuống, đập bong bóng hơi trong bụng cá
  const h=s.hit('dày tới'),q=clamp(h/.9);if(h>0&&h<1.1){for(let i=0;i<4;i++)ring(960,-200,260+q*640-i*70,alpha('#8affc8',.9-i*.2),20-i*3,.35,PI-.35)}
  const big=outBack(clamp(vo*1.2-.2));if(big>0){glow(960,610,620,'#7df6ff',.35);caDen(980,610+12*sin(s.t*2),1.75*big,{look:[-.2,-.9],mieng:.2+.2*doi,bung(){const p=1+.10*sin(s.t*24)*doi;dot(0,30,50*p,'#bff6ff');dot(-14,16,16,'#ffffff');ring(0,30,50*p,'#ffffff',5)}})}
  if(doi>0)for(let i=0;i<4;i++){const u=frac((s.t-s.at('dội lại'))*.8+i/4);g.save();fade((1-u)*doi);ring(980,640,130+u*760,'#ffd23a',22*(1-u)+5,-PI*.82,-PI*.18);g.restore()}
  if(doi>.4)text(400,960,'bong bóng hơi',66,{c:'#dff8ff',outline:14}),curve(620,930,820,900,915,745,'#dff8ff',8);
  done()},
'tan-tam'(s){
  const t1=s.at('Gần sáng'),lat=seg(s.t,t1-.1,t1+.7),nga=s.on('Y như ngã tư',.8,.3,inOut),v=300,off=s.t<t1?-v*s.t:-v*t1+v*1.15*(s.t-t1);bg(mix('#1a2f9a','#ff9ab8',lat),mix('#18237c','#8a6ae0',lat),mix('#0f1458','#2f3fc0',lat),mix('#080a36','#151f78',lat));lightShafts({a:.3*lat,c:'#ffe9c8'});
  camera(960,540,lerp(1.18,.94,nga));
  // hai làn dọc, một làn ngang
  for(const X of[420,960,1500]){g.save();fade(.22);box(X-230,-400,460,1900,'#ffffff');g.restore();for(let i=0;i<9;i++)box(X-236,-300+i*200+((off%200)+200)%200-200,12,110,'#ffe27a',6)}
  if(nga>0){g.save();fade(nga*.35);box(-400,430,2800,260,'#ffffff');g.restore();for(let i=0;i<12;i++){g.save();fade(nga);box(-300+i*220,556,120,10,'#ffe27a',5);g.restore()}}
  const LAN=[420,960,1500];for(let i=0;i<36;i++){const l=i%3,z=.42+.26*rand(i),y=frac(rand(i+20)+off*(.8+.5*rand(i+2))/1700)*1700-300,x=LAN[l]+(rand(i+40)-.5)*330;if(l===1&&abs(y-540)<260&&nga>.2)continue;const k=[0,2,1,4,6,0][i%6],up=lerp(-PI/2,PI/2,lat);con(k,x+10*sin(s.t*3+i),y,z,up+.1*sin(s.t*2+i),1)}
  if(nga>0)for(let i=0;i<8;i++){const x=frac(i/8+s.t*.12*(i%2?1:1))*2500-300,y=500+(i%2)*110;if(abs(x-960)<250)continue;con([2,1,6,0][i%4],x,y,.6*nga,0,1,nga)}
  // sứa cảnh sát giao thông
  const g1=lerp(0,1,seg(s.t,s.at('Trời tối')-.2,s.at('Trời tối')+.5)),w=sin(s.t*7)*24;at(960,lerp(760,560,g1)+10*sin(s.t*2),0,1.55);glow(0,0,300,lat>.5?'#ff6a7a':'#6dff9e',.55);sua(0,0,1,{c:'#c69bff',look:[.6*sin(s.t*2),-.2],open:nga>.3?.6*abs(sin(s.t*6)):0,mood:nga>.4?-1:0,smile:nga>.4?-.3:.6,gang:nga>.2?[[-190,-30+w],[190,-30-w]]:lat>.5?[[-150,110+w],[150,110-w]]:[[-140,-130+w],[140,-130-w]],mu(){path('M-84-92C-84-160 84-160 84-92Z','#2a5fd0');box(-92,-100,184,18,'#16327c',8);dot(0,-122,13,'#ffe27a')}});done();
  done();if(s.t<t1)tag(1660,130,'đêm: lên',{p:s.on('kiếm ăn',.5),size:70,b:'#1b3fae'});else tag(1590,950,'sáng: xuống',{p:seg(s.t,t1,t1+.5)*(1-seg(s.t,s.at('Y như ngã tư')-.2,s.at('Y như ngã tư'))),size:70,b:'#d3476a'})},
'lon-nhat'(s){
  const l=s.on('lớn nhất',1,.3,outBack),m=s.on('mỗi đêm',.8,.3),R=lerp(400,455,s.p),X=960,Y=560,q=s.t*.5+max(0,s.hit('Và nó'))*1.5;space({c:['#05041c','#0d0a38','#171056'],neb:['#3a1f8c','#0f5f9c'],seed:4});
  // hành trình ngày đêm: mặt trời quay quanh, nửa tối quét qua
  const a=q-2.4,sx=X+cos(a)*980,sy=Y+sin(a)*300;sun(sx,sy,92);earth(X,Y,R,{spin:q*.12,ang:a,clouds:.7});
  clip(()=>g.arc(X,Y,R,0,TAU),()=>{at(X,Y,a);box(-R*2,-R*1.2,R*2,R*2.4,hgrad(-R*1.1,0,'#050726dd','#050726cc','#05072600'));done()});
  // chỗ nào tối thì đàn sinh vật dâng lên thành vầng sáng
  for(let i=0;i<150;i++){const b=i/150*TAU+rand(i)*.05,d=cos(b-a);if(d<.12){const k=clamp((.12-d)*2.2),h=(18+110*rand(i+7))*k*(.7+.3*sin(s.t*3+i))*(1+.35*l);const x=X+cos(b)*(R+4),y=Y+sin(b)*(R+4),x2=X+cos(b)*(R+h),y2=Y+sin(b)*(R+h);line(x,y,x2,y2,alpha(['#6ff3ff','#c69bff','#8affb0'][i%3],.55),6);dot(x2,y2,5+4*rand(i),['#c9fbff','#f0dcff','#dcffe6'][i%3])}}
  for(let i=0;i<70;i++){const r=R*.93*sqrt(rand(i+9)),b=rand(i+60)*TAU,x=cos(b)*r,y=sin(b)*r,d=x*cos(a)+y*sin(a);if(d<0){const k=nhip(s.t,1.1,i);glow(X+x,Y+y-10*k,26,'#6ff3ff',.8*k);dot(X+x,Y+y-10*k,4+3*k,'#e9ffff')}}
  ring(X,Y,R+2,'#8fd8ff66',6);
  // vài loài đại diện bơi thành vòng
  const n=9;for(let i=0;i<n;i++){const b=a+PI+(i-(n-1)/2)*.3*l+.04*sin(s.t*2+i),r=R+185+20*sin(s.t*2+i*2);if(l>0)con([0,2,4,1,5,6,0,2,1][i],X+cos(b)*r,Y+sin(b)*r,.36*l,b+(cos(b)<0?PI:0),cos(b)<0?-1:1)}
  if(m>0){const N=s.hit('mỗi đêm');for(let i=0;i<5;i++){const k=outBack(clamp((N+.3-i*.16)/.3));if(k>0){at(180+i*96,960,0,k);dot(0,0,38,'#1b0b3a');moon(0,0,32);done()}}}
  tag(960,110,'cuộc di cư lớn nhất',{p:s.on('lớn nhất',.5),size:72,b:'#3a2a9a'})},
'giao-hang'(s){
  const xuong=s.on('xuống dưới',.5,.2),doi=s.on('đội giao hàng',.8,.2),ca=s.on('làm ca đêm',.5),kl=s.on('không lương',.45,.1),dx=s.t*40;
  camera(960,lerp(420,560,xuong),lerp(1.16,1,xuong));bg('#7a5fe0','#3a49cf','#151f78','#070a34');dai(-20,'#ffd0f066',{seed:3,h:150});dai(700,'#0a0c3ecc',{seed:6,h:600,amp:50});
  // quầy các-bon ở trên: đốm xanh lơ lửng
  for(let i=0;i<26;i++)dom0(frac(rand(i)+s.t*.01)*2100-90,-40+rand(i+7)*250+8*sin(s.t*2+i),8+7*rand(i));
  // đàn phụ
  for(let i=0;i<14;i++){const x=frac(rand(i)+s.t*(.05+.03*rand(i)))*2500-300,z=.3+.16*rand(i+2),y=400+rand(i+4)*560,k=clamp(doi*2-rand(i));if(k>0){con([0,1,2,6][i%4],x,y,z*k,.25+.1*sin(s.t+i),1);dom0(x-20*z,y-120*z,14*k);if(rand(i+9)>.4){const u=frac(s.t*.6+rand(i));dom0(x-260*z,y+u*360,9*(1-u))}}}
  // ba nhân viên chính đeo thùng hàng
  [[560,430,1.05,0,'#3f6be0'],[1330,350,.9,1,'#7a4fe0'],[1120,760,1.12,2,'#2f8fd8']].forEach(([x,y,z,i,c])=>{const an=1-xuong,X=x+34*sin(s.t*.9+i*2)+dx*.4,Y=y+lerp(-170,60*sin(s.t*.7+i),xuong)+14*sin(s.t*2+i),r=lerp(-.35,.28,xuong)*(i===1?.8:1);caDen(X,Y,z,{c,seed:i,r,mieng:an>.3?.4+.4*sin(s.t*9+i):0,look:[.4,lerp(-.8,.5,xuong)],mood:0});
    at(X,Y,r,z);at(-40,-168,-.05);box(-96,-92,192,150,'#c8641f',14);box(-96,-92,180,142,'#ff9a3d',14);box(-96,-92,180,34,'#ffd23a',10);dom0(-6,2,26);done();done();
    if(xuong>.5){for(let j=0;j<2;j++){const u=frac(s.t*.55+i*.3+j*.5);at(X-240*z-40*u,Y+30+u*430,u*3,.42*(1-u*.4));vun(0,0,1,{form:'vien',mat:0});done()}}});
  if(ca>0){at(250,lerp(-120,170,outBack(ca)),0);moon(0,0,86);done()}
  // phiếu lương rỗng
  if(kl>0){at(1590,860,-.07+.04*sin(s.t*4),outBack(kl));box(-190,-120,390,260,'#05082a88',12);box(-200,-130,390,260,'#fff4d8',12);box(-200,-130,390,58,'#ff7f8a',12);text(-5,-100,'phiếu lương',46,{c:'#ffffff'});text(-5,12,'0 đồng',92,{c:'#7a1f50'});for(let i=0;i<2;i++)line(-160,86+i*22,150-i*90,86+i*22,'#d9b08a',7);done()}
  done()},
'nguoc-chieu'(s){
  const r=s.on('Riêng Vụn',.7,.4,outBack),x1=s.on('phải xin lỗi',.4,.1),v=430;nenHong({v:20,dem:.55});for(let i=0;i<10;i++)box(rand(i)*W,frac(rand(i+3)-s.t*1.1)*1500-200,6,170,'#ffffff44',3);
  const day=(n,z0,z1,a,sd)=>{for(let i=0;i<n;i++){const z=lerp(z0,z1,rand(sd+i)),y=1500-frac(rand(sd+i+30)+s.t*v*z/1900*1.5)*1900,x=W*((i+.5)/n)+60*(rand(sd+i+5)-.5),dx=(x-960)*(1-clamp(abs(y-540)/420))*(abs(x-960)<330?.8:0);con([0,1,2,4,6,0,1][i%7],x+dx,y,z,-PI/2+.12*sin(s.t*3+i)+dx*.0012,i%2?1:1,a)}};
  day(16,.3,.42,.75,3);
  const vy=lerp(150,570,r)+18*sin(s.t*3),va=.32*sin(s.t*3.4),vx=960+60*sin(s.t*2.1);glow(vx,vy,460,'#fff4d8',.35);
  day(9,.72,.95,1,60);const n=floor(s.t/1.0),kk=frac(s.t/1.0);vun(vx+(n%2?-1:1)*26*exp(-kk*5),vy,2.1,{tam:x1>.3?'lo':r<.3?'so':'choang',look:[n%2?-1:1,.2],r:va,keo:.9,bep:.25*exp(-kk*7)});
  if(x1>0){const T0=s.t-s.at('phải xin lỗi');for(let i=0;i<4;i++){const k=clamp((T0-i*.5)/.28),o=clamp((T0-i*.5-.95)/.2);if(k>0&&o<1){const X=[520,1420,560,1390][i],Y=[330,420,730,760][i];at(X,Y-30*k,[-.08,.07,.05,-.06][i],outBack(k)*(1-o));box(-150,-56,300,112,'#ffffff',50);poly([[X>960?-110:110,40],[X>960?-60:60,48],[X>960?-170:170,92]],'#ffffff');if(k>.5&&o<.35)text(0,2,'xin lỗi!',66,{c:'#7a1f50'});done()}}}},
'bi-an-hai'(s){
  const d=s.hit('đớp trúng'),ap=seg(s.t,0,s.at('đớp trúng'),x=>clamp(x)**2),an=d>0,L2=s.hit('hai'),nhe=s.on('đi nhờ xe',.6,.3),[a,b]=shake(an?34*exp(-d*5):0,s.t);nenHong({v:an?-10:60,dem:.6});
  for(let i=0;i<10;i++)con([0,1,2][i%3],frac(rand(i)+s.t*.05)*2400-240,120+rand(i+5)*840,.26,0,1,.55);if(an)speedLines({a:.22*nhe,n:20,sp:1.6});
  camera(960+a,540+b,an?1:1);const X=an?lerp(1000,900,clamp(d/.5)):lerp(-330,930,ap),z=lerp(1.7,2.15,ap),m=an?max(0,1-d/.12):lerp(.25,1,seg(ap,.35,.8));glow(X,560,760,'#4f8fff',.35);
  if(!an)vun(1420,540+16*sin(s.t*2),1.25,{tam:ap>.25?'so':'binh',look:[-1,0],keo:.4});
  caDen(X,560+(an?12*sin(s.t*3):0),z,{mieng:clamp(m,0,1),look:[.7,.1],taxi:nhe>0?outBack(nhe):0,bung:an?()=>{dot(0,34,140,'#3a1f7a');vun(lerp(90,0,clamp(d/.4)),38+3*sin(s.t*6),.42,{tam:d<.7?'choang':nhe>.3?'haha':'binh',look:[.8,-.2],manh:0})}:undefined});
  if(an){shock(X+430,560,d,{r:700,c:'#fff4d8'});burst(X+430,560,d,{r:520,n:30,c:['#fff4d8','#ffb39a','#ffffff']})}
  // đèn đường trôi qua như ngồi taxi
  if(nhe>0)for(let i=0;i<4;i++){const x=W+300-frac(i/4+s.t*.35)*(W+700);g.save();fade(nhe);glow(x,130,190,'#ffe27a',.5);dot(x,130,20,'#fff6c0');g.restore()}
  done();if(an)vetDem(1690,210,2,clamp((s.t-s.at('Lần thứ hai')+.1)/.3),'lần 2')},
'di-nho'(s){
  const t2=s.at('Tới nơi'),lan=clamp(s.t/(t2-.1)),toi=s.on('Tới nơi',.7,.2,inOut),ra=s.hit('theo cách'),v=1-toi;nenHong({v:lerp(240,30,toi),dem:.35+.6*lan});lightShafts({a:.3*(1-lan),c:'#ffd8c0'});
  // đàn cùng lặn
  for(let i=0;i<16;i++){const z=.3+.25*rand(i),x=rand(i+4)*2100-90,y=frac(rand(i+8)+s.t*.06*(rand(i)-.4))*1300-100;if(abs(x-960)<520&&abs(y-520)<330)continue;con([0,1,2,6,4][i%5],x+(1-v)*0,y,z,lerp(1.15,.05,toi)+.08*sin(s.t*2+i),1,.95)}
  if(v>.1)speedLines({ang:-PI/2,a:.4*v,n:26,sp:2.4,c:'#bfe0ff'});
  const r=lerp(1.0,0,toi),X=960,Y=lerp(500,470,toi)+14*sin(s.t*2);glow(X,Y,700,'#4f8fff',.35);const dang=ra>-.15&&ra<.2;
  caDen(X,Y,1.75*(dang?1.04:1),{r,look:[.6,.2],taxi:1,mood:0,bung:ra<.1?()=>{dot(0,34,140,'#3a1f7a');vun(0,38,.42,{tam:toi>.5?'lo':'khoai',look:[.6,.5],manh:0})}:()=>dot(0,34,140,'#3a1f7a'),mieng:toi>.8?.12:0});
  // trả khách
  if(ra>=.1){const k=ra-.1,x=X-560-130*outCubic(k/.8),y=Y+20+160*k*k;puff(X-500,Y+20,k,{r:170,c:'#ffd9ae',n:10});vun(x,min(y,760),1.25,{form:'vien',tam:k<.7?'choang':'chan',look:[1,-.4],r:-4*(1-clamp(k/.9))});if(k>.3)text(1060,900,'cảm ơn quý khách!',76,{c:'#ffe27a',outline:14})}
  // thước độ sâu trôi ngược
  g.save();fade(.9);for(let i=0;i<12;i++){const y=1180-frac(i/12+s.t*.22*0+lan*3)*1300;line(1790,y,1790+(i%3?40:80),y,'#ffffff',7)}line(1790,-20,1790,1100,'#ffffff',7);g.restore();if(v>.5)arrow(1700,330,1700,700,'#ffe27a',18,clamp(s.t*1.4));tienCanh('#0c0f48',{l:[[6,30,1040,1.6,.4],[2,1900,60,1.4,.4]]})},
});

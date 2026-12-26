// ===== CHƯƠNG 2: MÓN HÀNG =====
KZ.enter({'khong-ai-hinh-dung':{type:'flash',len:.5,c:'#ffe9a0'},'sau-tram-nghin-nam':{type:'cut'},'vut-qua':{type:'wipe',dir:'right',len:.6},'mot-gio-nang':{type:'iris',len:.6,x:960,y:560},'ai-chang-muon':{type:'push',dir:'up',len:.55}});
// lọ hứng nắng: day = mức nắng 0..1, nap = độ mở nắp
function lo(x,y,s,o={}){const {day=1,nap=0,rot=0,t=T,day2=0}=o;at(x,y,rot,s);softShadow(0,6,150,18,.35);if(day>0)glow(0,-150,360,'#ffd24a',.75*min(1,day*2));path('M-120-250Q-150-230-150-190V-40Q-150 0-110 0H110Q150 0 150-40V-190Q150-230 120-250Z','#dff4ff55');clip(()=>g.roundRect(-138,-242,276,232,36),()=>{const y0=-10-228*day;g.beginPath();g.moveTo(-160,20);for(let i=0;i<=12;i++)g.lineTo(-160+i*27,y0+7*sin(i*1.1+t*4));g.lineTo(170,20);g.closePath();fill(vgrad(-240,0,'#fff3a6','#ffb52e'));for(let i=0;i<12;i++){const q=frac(rand(i)+t*.35);if(-10-q*230>y0+8)dot(-120+rand(i+4)*240,-10-q*230,5+6*rand(i+8),'#ffffffaa')}if(day>.3){eyes(0,-104,17,{gap:3.2,look:[.2,0],iris:'#7a3a0a'});mouth(0,-72,34,{smile:.8,c:'#7a3a0a'})}});
  path('M-120-250Q-150-230-150-190V-40Q-150 0-110 0H110Q150 0 150-40V-190Q150-230 120-250Z','#ffffffcc',7);curve(-126,-190,-130,-110,-122,-50,'#ffffffaa',11);
  at(-120,-262,-nap*1.9);box(-14,-34,268,42,CM,10);box(-14,-34,268,14,'#ffa35a',7);for(let i=0;i<8;i++)box(i*32,-18,8,24,'#d9560f',3);done();if(day2)line(150,-30,260,-30,MUC,14);done()}
const xeCo=(x,y,s,c,o={})=>{at(x,y,0,s*(o.dir||1),s);if(o.den)poly([[90,-26],[330,-64],[330,16]],hgrad(90,330,'#fff3b0bb','#fff3b000'));path('M-100-14V-40Q-98-50-80-52L-50-84H34L70-52Q96-48 98-30V-14Z',c);path('M-44-54L-26-76H-4V-54ZM6-54V-76H28L52-54Z',o.den?'#fff3b0':'#24306e');for(const q of[-56,56]){dot(q,-12,18,'#0d1238');dot(q,-12,8,THEP)}done()};
KZ.film({
'khong-ai-hinh-dung'(s){const a=s.at('The Sun gives'),b=s.at('three hundred')-.1,c=s.at('Nobody can')-.15,t=s.t,k=smooth((t-b)/(c-b));
  bg('#4a0f3a','#b8371f','#ff9a3d');
  const z=t<c?1+.05*t/c:1.1;camera(960,540,z,t<c?.015*sin(t):0);sanLua(t<c?700:640,{cao:1.5,troi:t*.004});
  for(let i=0;i<4;i++){const q=frac(t*.16+i*.27),X=260+i*480;at(X,840,0);g.beginPath();g.ellipse(0,0,90+30*i%50,360*sin(q*PI),0,PI,TAU);pen('#ff5a1a',36);g.beginPath();g.ellipse(0,0,90+30*i%50,360*sin(q*PI),0,PI,TAU);pen('#ffc93d',15);done()}
  tan(960,900,t,{n:40,r:1100,s:9});done();
  // dải giấy chạy ngang, in số
  const dy=t<c?0:-90*smooth((t-c)/.5),p=nhip(t,.5,1.3);
  if(t<c+.01){const w=2300*outCubic(p);at(960,400+18*sin(t*1.7),-.045);if(p>0){box(-1150+10,-96+16,w,200,'#3a0f2a44');box(-1150,-100,w,200,KEM);for(let i=0;i<48;i++)if(-1130+i*48<-1150+w-20){dot(-1130+i*48,-82,8,'#d9a96a');dot(-1130+i*48,82,8,'#d9a96a')}
     if(t>b){const S='380,000,000,000,000,000,000,000,000 W';clip(()=>g.rect(-900,-100,1800*k,200),()=>text(0,4,S,84,{c:MUC,w:900,max:1760,qa:t>b+(c-b)*.95}));box(-900+1800*k,-120,26,240,DO,8)}}done();
     // số không rơi khỏi mép giấy
     if(t>b)for(let i=0;i<16;i++){const q=(t-b)*.9-i*.16;if(q>0&&q<1.5){at(1650-i*70+60*q,470+q*q*640,q*4+i);oval(0,0,30,40,MUC);oval(0,0,13,23,KEM);done()}}}
  else{const u=t-c;at(0,0);// giấy quấn quanh chủ thầu
     sen(900,1150,2.35,{look:[sin(u*5)*.9,cos(u*5)*.6],mood:1,smile:-.3,open:.3,lid:0});for(let i=0;i<4;i++){const q=outCubic(nhip(u,i*.12,.5+i*.12));at(890,960-i*120,-.1+(i%2)*.18);box(-476,-34,1010*q,68,i%2?'#f2dfae':KEM,4);for(let j=0;j<floor(17*q);j++){const X=-440+j*60;if(j%4===3)oval(X,18,7,13,MUC,.3);else{oval(X,0,17,23,MUC);oval(X,0,7,13,i%2?'#f2dfae':KEM)}}done()}done()}
  vignette(.3,'#3a0f2a')},
'hung-mot-giay'(s){const a=s.at('Catch everything')-.1,b=s.at('Then use it')-.2,t=s.t;
  if(t<b){const mo1=s.at('one second'),op=bump(t,a-.3,a+.1,mo1+.2,mo1+.45),day=smooth((t-a)/(mo1+.2-a));vuTru({c:['#3a1746','#8a2f5a','#ff8a2e'],am:.6,ax:1500,ay:240,seed:4,l:.04});mt(1560,200,430,{look:[-.8,.6],mat:1,mood:t>a?.6:0,smile:t>a?-.2:.6,open:t>a&&t<mo1?.4:0});
     if(op>0)mo(op,()=>{for(let i=0;i<4;i++)poly([[1270+i*20,330+i*70],[1500-i*70,560],[660+i*24,560+i*10],[560+i*26,540+i*8]],['#ffe79a55','#ffd35a66','#fff3b088','#ffffff99'][i]);for(let i=0;i<16;i++){const q=frac(t*1.6+i/16);dot(lerp(1330,620,q)+40*sin(i*3)*(1-q),lerp(420,560,q*q)+50*cos(i*5)*(1-q),16*(1-q*.5),'#fffbe0')}});
     at(0,0);path('M-100 1100V960Q400 860 1100 1100Z','#2a1a5e');done();lo(560,960,1.55,{day:t<a?0:day,nap:op,rot:op>.5?.02*sin(t*40):0});
     sen(1180,1010,1.25,{dir:-1,look:[.8,-.2],mood:op>.1?.8:.1,lid:op>.3?.45:.12,smile:.3,tay:[300,-330+170*(1-op)],giua:[250,-60]});
     // vòng đếm đúng một giây
     if(t>a){const q=clamp((t-a)/(mo1+.2-a));trong(1050,250,0,outBack(nhip(t,a,a+.3)),()=>{dot(0,0,118,MUC);dot(0,0,100,KEM);g.beginPath();g.moveTo(0,0);g.arc(0,0,86,-PI/2,-PI/2+TAU*q);g.closePath();fill(CM);line(0,0,cos(-PI/2+TAU*q)*84,sin(-PI/2+TAU*q)*84,MUC,10);dot(0,0,13,MUC);box(-16,-142,32,30,MUC,6)})}
     vignette(.28,'#2a0f3a')}
  else{const e1=s.on('Every car',.35),e2=s.on('every stove',.35),e3=s.on('every phone',.35),e0=s.on('whole human',1.6),nen=.16+.22*(e0+e1+e2+e3),u=t-b;bg(mix('#070d38','#2a3a9e',nen),mix('#101a5a','#c4567a',nen*.8));stars({n:70,seed:5,a:.8*(1-nen*.6)});const z=1.12-.12*smooth(u/3);camera(960,560,z);
     city(700,{c:'#25327f',n:15,h:430,seed:6,lit:.62*(e0*.45+.55*(e1+e2+e3)/3),win:'#ffd978'});city(860,{c:'#1a2466',n:11,h:330,seed:13,lit:.75*(e0*.4+.6*(e1+e2+e3)/3),win:'#ffe79a'});
     // cửa sổ bếp và người cầm điện thoại, ở tòa nhà gần
     box(1240,300,620,640,'#131b52',14);box(1240,300,620,24,'#2a3a9e',8);const cs=(x,y,on,f)=>{box(x-10,y-10,250,220,'#0b1140',12);box(x,y,230,200,on>0?mix('#1a2466','#ffcf6a',on):'#1a2466',8);clip(()=>g.rect(x,y,230,200),f);if(on)glow(x+115,y+100,190,'#ffd24a',.35*on)};
     cs(1285,370,e2,()=>{box(1285,520,230,50,'#c4456a');box(1330,470,120,50,CB,10);box(1318,466,144,12,CB2,6);if(e2)for(let i=0;i<4;i++){trong(1348+i*28,522,0,.24*e2,()=>flame(0,0,1,{c:['#2f8dff','#7fd0ff','#e6f7ff'],seed:i}))}if(e2)smoke(1390,462,{n:6,h:90,w:9,c:'#ffffff'})});
     cs(1580,370,e3,()=>{folk(2,1690,650,.95,{look:[.5,.6],rh:[70,-120],hold:()=>{box(-14,-36,30,50,e3?'#e6fbff':'#24306e',6);if(e3)glow(0,-10,80,'#9fe6ff',.8)}})});
     for(let r=0;r<2;r++)for(let i=0;i<2;i++)box(1290+i*295,630+r*160,225,120,rand(i+r*3)<.5&&e3?'#ffcf6a':'#1a2466',8);
     box(-200,880,2400,400,'#0d1440');box(-200,880,2400,12,'#3a4ab0');for(let i=0;i<14;i++)box(-100+i*170,985,90,9,'#5a6ad0',4);
     for(let i=0;i<4;i++){const d=i%2?1:-1,X=d>0?frac(rand(i)+T*.13*e1)*2500-300:2200-frac(rand(i)+T*.11*e1)*2500;if(e1<=0&&X<760)continue;xeCo(X,d>0?1050:960,1.15,[CM,VG,'#57cbae','#f2557c'][i],{dir:d,den:e1>0})}
     done();
     // lọ nắng cắm điện, ở tiền cảnh
     const kx=60*(1-outCubic(u/.5));curve(585,800,900,900,1240,690,'#0a0f38',22);curve(585,800,900,900,1240,690,VG,12);for(let i=0;i<5;i++){const q=frac(T*.9+i/5),p=quad([585,800],[900,900],[1240,690],q);if(e1+u>.6)dot(p[0],p[1],15,'#fffbe0')}lo(330-kx*8,1010,1.7,{day:.96});vignette(.25)}},
'sau-tram-nghin-nam'(s){const t=s.t,n=5,q=clamp(t/s.d*1.04)*n,i=min(n-1,floor(q)),f=q-i;
  const canh=(j,x)=>{g.save();g.beginPath();g.rect(x,0,W,H);g.clip();const C=[['#2a6ad8','#8fd0ff'],['#2aa6a0','#ffe9a0'],['#7f9fd8','#e6f4ff'],['#e8762e','#ffe0a0'],['#6a3ac4','#ff9ac0']][j];bg(...C);
     if(j===0){city(800,{c:'#3a4ab0',n:13,h:480,seed:6,lit:.7});box(-100,780,2200,400,'#4a5ad0')}
     if(j===1){city(820,{c:'#3f7a6a',n:11,h:420,seed:6,lit:0});for(let k=0;k<16;k++)tree(k*130+30*rand(k),850+40*rand(k+4),.9+.7*rand(k+2),{c:k%2?'#2f9a54':'#54c46a',seed:k});box(-100,840,2200,400,'#3a8a4a')}
     if(j===2){peaks(830,'#9fc4ee',{n:5,h:620,seed:4});box(-100,820,2200,400,'#e6f4ff');for(let k=0;k<60;k++)dot(frac(rand(k)+T*.05)*1920,frac(rand(k+9)+T*.22)*1080,4+5*rand(k+3),'#ffffff');for(let k=0;k<2;k++){at(1700+k*150,900,0,1.1-k*.35);dot(0,-60,70,'#f4f9ff');dot(0,-170,52,'#ffffff');eyes(0,-180,9,{gap:3.6,look:[-.6,0]});poly([[0,-168],[-46,-158],[0,-154]],CM);path('M-54-138Q0-112 54-138L50-116Q0-92-50-116Z',k?CB:DO);line(-60,-90,-120,-130,'#8a5a3a',8);line(60,-90,120,-120,'#8a5a3a',8);done()}}
     if(j===3){for(let k=0;k<3;k++)hills(640+k*90,['#f2a65a','#e08a3a','#c96a2a'][k],{amp:70,seed:k+3});dot(1500,240,90,'#fff3b0');for(let k=0;k<4;k++){const X=1000+k*250;box(X-14,660-60*(k%2),28,170+60*(k%2),'#3f9a5a',14);box(X-60,700,50,20,'#3f9a5a',10);box(X-64,650,20,70,'#3f9a5a',10)}}
     if(j===4){stars({n:60});for(let k=0;k<9;k++){const X=k*240,h2=300+360*rand(k+3);path(`M${X} 860V${860-h2}Q${X+80} ${760-h2} ${X+160} ${860-h2}V860Z`,k%2?'#3a2a9a':'#2a1f7a');for(let r=0;r<6;r++)oval(X+80,860-h2+60+r*70,40,9,'#ffd978')}box(-100,840,2200,400,'#24186a');ring(1560,260,150,'#ffffff88',10,2.6,5.8)}
     g.restore()};
  canh(i,0);const w=f>.72&&i<n-1?inOut((f-.72)/.28):0;if(w>0){canh(i+1,W*(1-w));box(W*(1-w)-10,0,20,H,'#ffffff')}
  box(-20,960,1960,200,'#141a45');box(-20,960,1960,16,VG);lo(560,968,2.35,{day:.94-.2*t/s.d});const num=[0,100000,250000,430000,600000];text(1330,560,(i===n-1?'600,000+':enNum(num[i]))+'',150,{c:'#ffffff',w:900,outline:26,oc:'#141a45'});text(1330,690,'years',70,{c:VG,w:800,outline:18,oc:'#141a45'});vignette(.2)},
'vut-qua'(s){const b=s.at('The rest')-.25,a=s.at('Earth catches')-.2,t=s.t,k=smooth((t-a)/1.2),m=smooth((t-b)/1.8),z=lerp(lerp(.62,1.25,k),.8,m),cx=lerp(lerp(800,1010,k),3300,m);
  bg(mix('#c9501f','#070d38',m),mix('#e8892e','#0d1650',m));mo(1-m*.96,()=>{g.fillStyle=hgrad(0,W,'#ffb52e','#e8762e','#5a2a7a');g.fillRect(0,0,W,H)});stars({n:120,seed:3,a:.2+.8*m,dx:-cx*.3});
  camera(cx,540,z);for(let i=0;i<54;i++){const y=(i-27)*66+20*sin(i*3),hit=abs(y-540)<150,L=520+300*rand(i),sp=1500*(.8+.4*rand(i+3)),x=frac(rand(i)+T*sp/6400)*6400-1600;if(hit&&x+L>850&&x<4200)continue;mo(lerp(.8,.75,m),()=>box(x,y,L*(1+m),9+13*rand(i+7),i%3?'#ffe79a':'#fffbe0',9))}
  mo(.75,()=>poly([[1010,400],[1010,680],[5200,610],[5200,470]],hgrad(1010,4600,'#141a45','#141a4500')));
  glow(880,540,260,'#fff3b0',.6);earth(1010,540,138,{ang:PI,atmo:'#ffe0a0'});for(let i=0;i<5;i++){const q=frac(T*1.4+i/5);box(lerp(300,870,q)-120,470+i*34,130,10,'#fffbe0',5)}moon(1330,330,34,{ang:PI});
  done();if(k>.5&&m<.4)tag(560,870,'1 / 2,000,000,000',{p:min(1,(k-.5)*2.4)*(1-m*2.5),size:66,b:MUC,c:VG,r:.02});
  if(m>.55)mo((m-.55)*2.2,()=>{trong(1380,700,.1,.95,()=>xeSen(0,0,1,{lua:.4,dir:1,sen:{look:[1,-.2],mood:.8,smile:-.3}}))});vignette(.35)},
'mot-gio-nang'(s){const t=s.t,a=s.at('In about')-.1,b=s.at('all of humanity')-.2,c=s.at('in a year'),k=smooth((t+.2)/2.6),h=smooth((t-a)/3.4),n=smooth((t-b)/(c+.3-b));
  bg(mix('#3a2a8a','#3aa6e0',k),mix('#ff8a6a','#ffe9b0',k));glow(960,lerp(820,300,k),900,'#fff0a0',.8);mt(960,lerp(860,250,k),130,{ria:0});clouds(5,{c:mix('#ff9a8a','#ffffff',k),y0:80,y1:330,seed:7});
  for(let L=0;L<3;L++)hills(640+L*80,mix(['#4a3a8a','#3f3478','#352c68'][L],['#8fd07a','#f2c84a','#e8a92e'][L],k),{amp:40,seed:L+4});
  for(let i=0;i<9;i++){const x0=i*240-60;poly([[960+(x0-960)*.3,800],[960+(x0+110-960)*.3,800],[960+(x0+150-960)*1.9,1100],[960+(x0-960)*1.9,1100]],mix('#2a245a',i%2?'#f7d768':'#dba02a',k))}
  // tháp đồng hồ: một giờ
  at(470,960);box(-130,-640,260,640,'#c4456a',10);box(60,-640,70,640,'#9a2f54',10);poly([[-160,-640],[0,-800],[160,-640]],CB);poly([[0,-800],[160,-640],[60,-640]],CB2);dot(0,-500,112,MUC);dot(0,-500,96,KEM);for(let i=0;i<12;i++){const q=i/12*TAU;line(cos(q)*76,-500+sin(q)*76,cos(q)*88,-500+sin(q)*88,MUC,7)}if(h>0){mo(.9,()=>{g.beginPath();g.moveTo(0,-500);g.arc(0,-500,70,-PI/2,-PI/2+TAU*h);g.closePath();fill('#ffb52e')})}const q1=-PI/2+TAU*h,q2=-PI/3+TAU/12*h;line(0,-500,cos(q1)*78,-500+sin(q1)*78,MUC,11);line(0,-500,cos(q2)*50,-500+sin(q2)*50,DO,13);dot(0,-500,12,MUC);box(-40,-190,80,190,MUC,40);box(-26,-340,52,90,mix('#2a245a','#ffe79a',h),26);done();
  // cuốn lịch: một năm
  at(1440,960);line(-120,0,-120,-300,'#8a5a3a',26);line(120,0,120,-300,'#8a5a3a',26);box(-190,-700,380,430,'#0a103533',16);box(-200,-712,380,430,KEM,16);box(-200,-712,380,92,DO,16);for(const x of[-110,90]){box(x-9,-745,18,70,THEP,9)}const con=floor(n*12);for(let i=0;i<12;i++){const X=-160+(i%4)*86,Y=-590+floor(i/4)*98;box(X,Y,66,74,i<con?'#ffb52e':'#e3cf9a',10);if(i<con)path(`M${X+15} ${Y+38}l14 16l24-32`,MUC,9)}
  for(let i=0;i<12;i++){const u=n*12-i;if(u>0&&u<3.2){at(-20-u*150*(.6+rand(i)),-560+u*u*70-60*u*rand(i+3),u*1.7+i);box(-60,-70,120,140,'#fff9e6',8);box(-60,-70,120,30,DO,8);done()}}done();
  const e=smooth((t-c-.15)/.4);if(e>0)trong(960,470,0,outBack(e),()=>{dot(0,0,104,MUC);box(-54,-32,108,20,VG,8);box(-54,14,108,20,VG,8)});
  dom(960+30*sin(t),lerp(760,700,k),.85,{look:[t<b?-.9:.9,-.3],glow:.8,open:e*.6});leafy(-10,1130,1.3,.5,{a:'#1f8a5a',b:'#54c46a'});vignette(.2)},
'ai-chang-muon'(s){const b=s.at('The question')-.2,t=s.t,v=1.35;
  if(t<v){ // bản vẽ trên nóc xe, rồi máy lao thẳng vào mặt giấy
     const k=outCubic((t+.3)/.7),z=1.02*pow(2.7,inCubic(nhip(t,.45,v)));bg('#0f6f8f','#0b4f78');for(let i=0;i<12;i++)box(i*180-40,-50,150,1200,i%2?'#12789a55':'#0b5f8055');
     camera(960,550,z,.02-.02*nhip(t,.45,v));at(960,540);const w=1560*k;box(-w/2+16,-428,w,900,'#06284a66');g.save();g.beginPath();g.rect(-w/2,-450,w,900);g.clip();box(-790,-460,1580,920,CB);luoi({x0:-800,y0:-470,w:1600,h:960,a:.2,b:80,c:'#cfe8ff'});const ch='#f2f8ff';ring(0,10,106,ch,9);for(let i=0;i<12;i++){const a=i/12*TAU+t*.15;line(cos(a)*130,10+sin(a)*130,cos(a)*158,10+sin(a)*158,ch,9)}eyes(0,0,16,{gap:3.3,c:ch,iris:CB2,look:[sin(t),.2]});mouth(0,44,44,{c:ch,smile:.7});for(let i=0;i<4;i++)line(-740,-380+i*34,-590+60*rand(i),-380+i*34,'#cfe8ff99',7);g.restore();
     box(-w/2-34,-470,68,940,'#e9f1ff',30);box(w/2-34,-470,68,940,'#cddcf5',30);done();don(1650,820,1.0,.1,{can:1,chu:2,cong:.3+1.1*bump(t,.2,.9,1.2,1.4)});done();gang(300-500*nhip(t,.5,1),1010,1.35,{ben:-1,rot:.25,nam:0});vignette(.3*(1-nhip(t,.8,v)))}
  else{ // trong bản vẽ: lưới thành sàn, Mặt Trời phấn treo lơ lửng, ba phương án mọc lên quanh nó
     const u=t-v,k=smooth(u/1.7),q=t-b+1.15,d=smooth((q-2.7)/1.5),c={yaw:.1+u*.34,pitch:lerp(PI/2,.2,k)-.05*d,D:lerp(430,1010,k)-790*d,cy:lerp(540,500,k),f:1100};bg(mix(CB,'#0d2a9a',k),mix('#1a45c2','#2f6af0',k));
     const san=330*k,ch='#f2f8ff';for(let i=-16;i<=16;i++){const a=i%4?'#cfe8ff44':'#cfe8ff88',w=i%4?2:3.4;g.lineCap='butt';for(let j=0;j<9;j++){const p=-1800+j*400,q=p+400;doan3(c,[i*110,san,p],[i*110,san,q],a,w);doan3(c,[p,san,i*110],[q,san,i*110],a,w)}g.lineCap='round'}
     if(k>.5)mo((k-.5)*1.2,()=>{g.fillStyle=vgrad(c.cy-260,c.cy+190,'#2458e000',[.45,'#2458e0'],'#2458e000');g.fillRect(-10,c.cy-260,1940,450)});
     const R=400,e1=smooth(q/.7),e2=smooth((q-1.25)/.8),e3=smooth((q-2.45)/.6),vong=(Y,r,p,col,w)=>{for(let i=0;i<48*p;i++){const a=i/48*TAU,a2=(i+1)/48*TAU;doan3(c,[cos(a)*r,Y,sin(a)*r],[cos(a2)*r,Y,sin(a2)*r],col,w)}};
     const mtP=()=>{const p=P3(c,0,0,0),r=106*p[3];glow(p[0],p[1],r*3,'#ffe79a',.35*k);dot(p[0],p[1],r,mix(CB,'#3a78ff',k));ring(p[0],p[1],r,ch,9);for(let i=0;i<12;i++){const a=i/12*TAU+t*.15;line(p[0]+cos(a)*r*1.23,p[1]+sin(a)*r*1.23,p[0]+cos(a)*r*1.5,p[1]+sin(a)*r*1.5,ch,9)}eyes(p[0],p[1]-r*.09,r*.15,{gap:3.3,c:ch,iris:CB2,look:[sin(t*1.4),-.1]});mouth(p[0],p[1]+r*.32,r*.42,{c:ch,smile:.6})};
     // tấm hứng: điểm trên cầu, vẽ theo độ sâu
     const Q=[];if(e3>0)for(let i=0;i<90;i++){const y=1-2*(i+.5)/90,r=sqrt(1-y*y),a=i*2.39996+t*.25,m=R*(1+.35*rand(i));const p=P3(c,cos(a)*r*m,y*m*.72,sin(a)*r*m);if(p[2]>60)Q.push([p,i])}Q.sort((a,b)=>b[0][2]-a[0][2]);const veQ=tr=>{for(const [p,i] of Q)if((p[2]<c.D)===tr)tam(p[0],p[1],min(700,46*p[3]*outBack(e3)),{ng:.4+.4*rand(i),rot:.6*sin(i),xoay:i+t*.3,mau:1,sang:.55,chan:0})};
     const mz=1-smooth((q-2.45)/.4),dai=(1-smooth((q-1.35)/.4));veQ(false);
     if(e1>0&&dai>0)mo(dai,()=>{for(let i=0;i<40*e1;i++){const a=i/40*TAU;doan3(c,[cos(a)*R,-60,sin(a)*R],[cos(a)*R,60,sin(a)*R],VG,6)}vong(-60,R,e1,VG,8);vong(60,R,e1,VG,8)});
     const ve2=(truoc)=>{if(e2<=0||mz<=0)return;mo(mz,()=>{for(let j=0;j<10;j++){const a=j/10*PI*2,z=P3(c,cos(a)*R,0,sin(a)*R)[2]<c.D;if(z!==truoc)continue;for(let i=0;i<16*e2;i++){const p=PI*(1-i/16)-PI/2,p2=PI*(1-(i+1)/16)-PI/2;doan3(c,[cos(a)*cos(p)*R,sin(p)*R*.86,sin(a)*cos(p)*R],[cos(a)*cos(p2)*R,sin(p2)*R*.86,sin(a)*cos(p2)*R],truoc?VG:'#b8a05a',6)}}if(truoc)for(let j=1;j<6;j++){const p=PI*(1-j/6)-PI/2;if(j/6<e2)vong(sin(p)*R*.86,cos(p)*R,1,'#ffd35a99',4)}})};
     ve2(false);mtP();ve2(true);veQ(true);vignette(.34,'#07124a')}}
});

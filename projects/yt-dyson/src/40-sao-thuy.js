// ===== CHƯƠNG 4: VẬT TƯ, SAO THỦY =====
KZ.enter({'tam-muoi-trieu':{type:'iris',len:.55,x:960,y:560},'khong-cho-noi':{type:'push',dir:'up',len:.55},'nha-cung-cap':{type:'wipe',dir:'left',len:.6}});
// viên gạch in bản đồ Trái Đất, dùng lát sàn
const gachDat=()=>layer('gach-dat',420,240,()=>{g.fillStyle='#1f7fe0';g.fillRect(0,0,420,240);for(let i=0;i<4;i++){g.save();g.translate(210+(i-1.5)*4,122);g.scale(1.05,1.1);path(_LAND[i],'#45c46a');g.translate(-3,-4);g.globalAlpha=.4;path(_LAND[i],'#a4ecb4');g.restore()}g.save();g.globalAlpha=.8;for(let i=0;i<7;i++)box(rand(i)*340,20+rand(i+9)*190,60+50*rand(i+3),11,'#ffffff',6);g.restore();g.strokeStyle='#0d3f8a';g.lineWidth=10;g.strokeRect(0,0,420,240)});
KZ.film({
'tam-muoi-trieu'(s){const b=s.at('you need')-.35,a=s.at('To catch')-.1,t=s.t;
  if(t<b){const k=smooth((t-.5)/(b-.7)),X=640,Y=520,R=300;vuTru({am:.5,ax:1700,ay:200,seed:51});mt(1760,170,170,{});
     // vỏ Trái Đất lột ra như vỏ cam, trải thành tấm phẳng
     dot(X,Y,R*.985,'#c4562f');dot(X-24,Y-24,R*.86,'#e8762e');dot(X-40,Y-40,R*.6,'#ffb52e');dot(X-46,Y-46,R*.3,'#fff0a0');
     clip(()=>{g.rect(X-R*1.5,Y-R*1.1+R*2.2*k,R*3,R*2.4)},()=>earth(X,Y,R,{}));const yy=Y-R*1.0+R*2.0*k;
     const n=6;for(let i=0;i<n;i++){const v=nhip(k,i/n,(i+1)/n);if(v<=0)continue;const y=180+i*122,w0=900*sin((i+.7)/(n+.4)*PI)*.45+440;at(1000+(1-v)*-160,y,(1-v)*.5);clip(()=>g.roundRect(0,0,w0*v,104,10),()=>{g.drawImage(gachDat(),0,i*22,420,104,0,0,w0,104)});box(0,0,w0*v,8,'#ffffff66',4);done();if(v<1)curve(X+R*.7,yy,900,y-60,1000+w0*v*.3,y+50,'#45c46a',46)}
     sen(560,1050,.62,{look:[.6,-.9],mood:.5,tay:[(X-60-560)/.62,(yy-1050)/.62],giua:[-220,-420],rong:26});vignette(.3)}
  else{const u=t-b,z0=u*230;bg('#0d1650','#5a3aa0','#ff9a4a');stars({n:80,seed:52,a:.8});glow(960,420,900,'#ffb52e',.7);mt(960,392,120+20*u,{});
     // sàn lát Trái Đất tới chân trời, vẽ theo phối cảnh
     const hz=430,f=620;g.fillStyle='#2a6ad8';g.fillRect(-10,hz,1940,700);for(let r=26;r>=0;r--){const d1=1.05+r*1.0-frac(z0/420),d0=d1+1.0,y1=hz+f/max(.3,d1),y0=hz+f/d0;const row=r+floor(z0/420),w1=640/max(.3,d1),w0=640/d0,nn=min(20,Math.ceil(1100/w0)+1);for(let c=-nn;c<=nn;c++){const xa=960+c*w0+(row%2?w0/2:0),xb=960+c*w1+(row%2?w1/2:0);if(max(xa+w0,xb+w1)<0||min(xa,xb)>1920)continue;const h=y1-y0;if(r<13){const M=r<3?30:r<6?14:6;for(let m=0;m<M;m++){const q0=m/M,q1=(m+1)/M,da=d0-q0*(d0-d1),db=d0-q1*(d0-d1);if(db<.45)break;const yy=hz+f/da,y2=hz+f/db,dm=(da+db)/2,ww=640/dm,xx=960+(c+(row%2?.5:0))*ww;g.drawImage(gachDat(),0,240*q0,420,240/M,xx,yy,ww+.6,y2-yy+1)}}else{poly([[xa,y0],[xa+w0,y0],[xb+w1,y1],[xb,y1]],(c+row)%2?'#2f8ad8':'#3fae78')}}}
     g.fillStyle=vgrad(hz,hz+190,'#ff9a4aee','#ff9a4a00');g.fillRect(-10,hz,1940,190);
     const e=s.on('eighty million',.5);sen(420,1010,1.15,{bo:1.8,quay:-u*2,look:[.9,-.1],mood:.8,smile:-.2,tay:[lerp(300,760,e),-20],giua:[380,40]});
     if(e>0){tag(1300,210,'80,000,000 ×',{p:e,size:92,b:MUC,c:VG,r:0});trong(1770,210,0,outBack(e),()=>earth(0,0,82,{}))}vignette(.28)}},
'khong-cho-noi'(s){const b=s.at('No')-.12,c=s.at('When a job')-.15,t=s.t;
  const ten=(x,y,k,o={})=>{at(x,y,0,k);box(-70,30,140,26,THEP2,4);rocket(0,-70,1,0,{fire:o.lua?1:0,c:'#fff7e4',a:o.a||CM});if(o.tam!==0){line(0,-196,0,-230,MUC,7);tam(0,-246,74,{ng:.5,mau:1,chan:0})}done()};
  if(t<b){const k=t/b;bg('#ff8a6a','#ffc46a','#ffe9b0');clouds(6,{c:'#fff3e0',y0:120,y1:560,seed:9});hills(960,'#c4608a',{amp:20,seed:4});camera(960,lerp(620,470,k),lerp(1.12,1,k));
     box(1420,-200,60,1400,DO);box(1560,-200,60,1400,dark(DO,.2));for(let i=0;i<11;i++){line(1440,-150+i*110,1600,-40+i*110,DO,14);line(1600,-150+i*110,1440,-40+i*110,dark(DO,.2),14)}box(1150,300,330,26,DO);box(1180,560,300,26,DO);box(-300,1010,2700,300,'#6a3a6a');box(-300,1010,2700,18,'#e08aa0');
     ten(960,960,2.9,{a:CM});smoke(820,1040,{n:9,h:200,w:44,c:'#ffffff',lean:-240});smoke(1100,1040,{n:9,h:200,w:44,c:'#ffffff',lean:240});sen(330,1030,1.05,{look:[.7,-1],mood:.6,smile:-.2,cao:1.08});done();vignette(.22,'#5a1f4a')}
  else{const u=t-b;bg('#5a2a7a','#e0607a','#ffc46a');mt(1500,560,120,{});clouds(5,{c:'#ffb0a0',y0:90,y1:360,seed:3});hills(640,'#8a3f7a',{amp:26,seed:6});box(-10,660,1940,500,'#6a3a6a');poly([[1240,650],[1300,650],[2300,1200],[-300,1200]],'#8a5a86');
     // hàng tên lửa dài tới chân trời
     for(let i=15;i>=0;i--){const d=1+i*.62-.25*smooth(u*.4),x=1270-1020/d,y=650+400/d,k=2.05/d;ten(x,y,k,{a:[CM,CB,NG2,DO][i%4]});if(d<4&&frac(u*.8+i*.37)<.45)trong(x+110*k,y-150*k,.1,k*.8,()=>{box(-46,-34,92,60,KEM,14);poly([[-30,22],[-4,22],[-40,46]],KEM);for(let j=0;j<3;j++)dot(-24+j*24,-4,8,DO)})}
     // xe chủ thầu quay đầu bỏ đi
     const v=smooth((t-c+.1)/2.6),X=lerp(1180,1720,v),k=lerp(1.25,.5,v),Y=lerp(1010,770,v);if(t<c)xeSen(X,Y,k,{dir:-1,lua:0,sen:{look:[.7,.1],lid:.45,smile:-.35,mood:-.2}});else{const q=nhip(t,c-.1,c+.35);xeSen(X,Y,k,{dir:q<.5?-1:1,lua:.8,den:1,sen:{look:[1,0],mood:-.4,smile:.4}});smoke(X-330*k,Y-20,{n:8,h:110,w:20*k+8,c:'#e8b0a8',lean:-200});}
     for(let i=0;i<3;i++)trong(150+i*640,1090,0,1.2,()=>{path('M-40 0L0-110L40 0Z',CM);box(-26,-52,52,16,KEM,3);box(-56,-6,112,18,'#d9560f',5)});vignette(.28,'#3a0f4a')}},
'nha-cung-cap'(s){const a=s.at('Mercury')-.15,b=s.at('and most of it')-.1,c=s.at('with a thin')-.1,t=s.t;
  const k=outCubic((t+.35)/1.3),m=smooth((t-b)/.9),e=outBack(nhip(t,s.at('one giant ball')-.2,s.at('one giant ball')+.7)),z=lerp(1,1.5,smooth((t-c)/1.2));
  vuTru({c:['#2a1a6a','#6a3a8a','#ff9a4a'],am:.7,ax:300,ay:180,seed:61,dx:t*10});mt(250,150,300,{});
  const cx=lerp(960,1330,smooth((t-c)/1.2)),cy=lerp(540,560,smooth((t-c)/1.2));camera(cx,cy,z);
   const X=lerp(1080,1040,m),Y=lerp(lerp(1500,1010,k),620,m),R=lerp(620,440,m),day=t>a;
   for(let i=0;i<3;i++){g.beginPath();g.ellipse(250,150,1150+i*30,900+i*26,.4,-.3,1.4);pen('#ffffff22',4)}
   saoThuy(X,Y,R,{ang:-2.5,mui:e,ngu:!day,look:[t<b?-.7:.9,t<b?-.7:.1],mood:t<b?.2:.8,smile:day?.6:.1,open:t>b&&t<b+1.6?.4:0});
   if(!day)for(let i=0;i<3;i++){const q=frac(t*.5+i*.33);mo(sin(q*PI),()=>{const u=30+20*i,x=X+230+q*120,y=Y-330-q*170;path(`M${x} ${y}h${u}l${-u} ${u}h${u}`,'#ffffff',9)})}
   // múi hành tinh bị thước kéo ra
   if(e>0){const D=R*(.35+.62*e),px=X+D*cos(-.05),py=Y+D*sin(-.05);at(px,py);clip(()=>{g.moveTo(0,0);g.arc(0,0,R*.995,-.05-.6,-.05+.6);g.closePath()},()=>{dot(0,0,R,'#8a78a6');for(let i=0;i<8;i++){const q=-.5+1.1*rand(i),r=R*(.35+.6*rand(i+9));oval(cos(q)*r,sin(q)*r,R*.07,R*.055,'#6a5890');g.beginPath();g.ellipse(cos(q)*r,sin(q)*r,R*.07,R*.055,0,.2,2.6);pen('#d8c8d4',5)}poly([[0,0],[R,-R*.75],[R,-R*.4],[0,0]],'#ffffff22')});g.beginPath();g.moveTo(R*cos(-.65),R*sin(-.65));g.lineTo(0,0);g.lineTo(R*cos(.55),R*sin(.55));pen('#3d2f66',7);done();thuoc(X+R*1.1,1400,px+R*1.25,Y+R*.7,px+R*.72,py+40,34)}
   if(t>b+.6)for(let i=0;i<5;i++)spark(X+R*(.25+.5*rand(i)),Y+R*(rand(i+4)-.5)*.6,20+16*sin(t*4+i*2),'#ffffff',t);
  if(t>c-.4){const q=outCubic((t-c+.4)/.8),a=-.05;thuoc(X,Y,X+R*.4*q,Y+4,X+cos(a)*R*.85*q,Y+sin(a)*R*.85*q,24)}
  done();
  if(t<b)sen(lerp(-200,260,outCubic((t-.2)/.9)),1060,1.15,{look:[.9,-.5],smile:.6,lid:.2,tay:[430,-250-30*sin(t*3)],giua:[260,-30]});
  if(t>a&&t<b)tag(1080,250,'MERCURY',{p:nhip(t,a,a+.35),size:92,b:MUC,c:'#ffffff',r:-.03});
  if(t>c)tag(420,900,'85% of the radius',{p:nhip(t,c+.1,c+.5),size:66,b:VG,c:MUC,r:-.03});vignette(.3,'#1a0f4a')}
});

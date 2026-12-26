// ===== MƯA, LẠC, VÒNG KHÉP (45–54)
KZ.enter({'mua':{type:'flash',len:.4},'mat-duong':{type:'wipe',dir:'right',len:.6},'gap-duoi':{type:'cut'},'vong-khep':{type:'cut'},'vong-xoay-chet':{type:'zoom',x:960,y:540,len:.8},'beebe':{type:'push',dir:'left',len:.6},'khong-re':{type:'cut'},'con-met':{type:'iris',x:960,y:540,len:.6}});
const DM=GIO.dem;
// Sáu và đồng đội ban đêm: vẫn đỏ để nhận ra, bóng ngả lam
const KD={dau:'#ff7a5e',nguc:'#c22f52',bung:'#4a1650',chan:'#331046',tat:'#c8f4ff',vien:'#8fe6ff',ham:'#200a34',mieng:'#6a1838',nga:'#e8e6ff'};
// đất ướt soi bóng: vẽ lại nhân vật lật ngược, mờ
function soiBong(y,a,ve){g.save();g.beginPath();g.rect(-3000,y,9000,900);g.clip();g.translate(0,2*y);g.scale(1,-1);fade(a);ve();g.restore();for(let i=0;i<9;i++){g.save();fade(.22);box(-1500+frac(rand(i)+T*.012)*4600,y+16+i*22,260+200*rand(i+4),4,'#bff4ff',2);g.restore()}}
// mặt đường xa lộ mùi bẻ cong: tâm (960,cy), k 0=thẳng 1=vòng
function duongBe(k,R=330){const n=60,L=TAU*R,o=[];const kk=max(k,.002),r=R/kk,a0=PI/2;for(let i=0;i<=n;i++){const u=(i/n-.5)*L,a=u/r;o.push([960+r*sin(a)*1.16,540+R*k-r*(1-cos(a))*-1*-1+ (0)])}for(let i=0;i<o.length;i++){const u=(i/n-.5)*L,a=u/r;o[i]=[960+r*sin(a)*1.16,540+R*k-r*(1-cos(a))]}return cong(o,4)}
KZ.film({
'mua'(s){const p=MUA,g1=s.on('Giọt lớn',.7,.35,inOut),h=s.hit('Rồi trời')-.25,b=s.on('Nhưng đáng sợ',.7,.3,inOut),r=s.on('bốn tới sáu',.7,.2),n=s.on('đứa nhỏ nhất',.6,.2),tr=s.on('rửa trôi',2.2,.9,clamp);
  if(b<1){const sh=h>0&&h<.5?shake(16*(1-h*2)):[0,0];camera(960+sh[0],540+sh[1],lerp(1.08,1.0,g1)+.07*g1*s.p);rung(p,{y:840,dx:400+s.t*12,nang:.25});if(g1<1)muaRoi({n:90,a:.5*(1-g1)});
    // giọt đầu đập xuống ngay trước mũi Sáu
    if(g1<1){g.save();fade(1-g1);const y=min(840,lerp(-260,840,clamp((s.t+.35)/.62))),bep=h>0?clamp(h/.12):0;hang(850,{n:4,s:.7,v:120,k:p.k,x0:-300,span:900,seed:4});kien(620-90*outCubic(h/.4),846-90*sin(clamp(h/.6)*PI),1.9,{k:p.k,sau:1,look:h<0?[.7,-.9]:[.8,.1],mayN:-.5,cuoi:h<0?0:-.7,ham:.7,nang:.3*bump(h,0,.15,.4,.8),rot:-.12*sin(clamp(h/.6)*PI)});if(h<.12)giot(1050,y-120*(1-bep),150,{bep});toe(1050,844,h,{r:420,n:22});for(let i=0;i<5;i++){const u=frac(s.t*.9+i*.21),x=[1500,240,1750,1300,420][i]+80*sin(floor(s.t*.9+i*.21)*3+i);if(s.t>.7){if(u<.3)giot(x,lerp(-100,860,u/.3),62);else toe(x,866+20*(i%3),(u-.3)*1.1,{r:170})}}
       // vài đứa bị hất tung
       for(let i=0;i<4;i++){const u=(h-.03)/1.1;if(u>0&&u<1)conTren(1050+(i-1.5)*330*u,830-620*sin(u*PI)*(.6+.2*i),u*9*(i%2?1:-1),.8,s.t*400,p.k)}g.restore()}
    // đứng hình: giọt lơ lửng cạnh đứa nhỏ nhất
    if(g1>0){g.save();fade(g1);box(-200,-200,2400,1500,alpha('#5b8fb0',.35));for(let i=0;i<26;i++){const z=.3+.7*rand(i);giot(rand(i+3)*1900,frac(rand(i+9)+s.t*.03)*1000,16+34*z,{c:'#9fd8ee'})}const U=92,R=2.5*U,dq=s.hit('Nhưng đáng sợ')+.42,yy=lerp(150,470,smooth((s.t-s.at('Giọt lớn'))/(s.at('Nhưng đáng sợ')-s.at('Giọt lớn'))))+max(0,dq)*max(0,dq)*2600;glow(1190,yy,480,'#e6f8ff',.5);giot(1190,yy,R/ .94,{c:'#6ac4ea',bep:-.06+.05*sin(s.t*5)});
       // trong giọt nước là rừng lộn ngược
       clip(()=>g.arc(1190,yy+8,R*.7,0,TAU),()=>{g.save();fade(.35);for(let i=0;i<7;i++)poly([[980+i*70,yy+240],[1010+i*70,yy+240],[1000+i*64,yy-170],[990+i*64,yy-170]],'#1f5f86');g.restore()});
       const het=1-s.on('Nhưng đáng sợ',.25,.75);const y0=842;kien(500,y0,3*U/330,{k:p.k,loai:'nho',look:[.8,-.75],mayN:-.5,cuoi:-.5,nang:.12,ham:.4,lun:2*sin(s.t*30)});
       const th=(x,mm,u)=>{if(u<=0)return;const w=mm*U,x0=x-w/2;box(x0-14,878,(w+28)*outCubic(u),58,'#fff4d6',8);for(let i=0;i<=mm;i++)if(i/mm<=u)line(x0+i*U,880,x0+i*U,914,'#2c5a86',5)};th(1190,5,r);th(490,3,n);for(const q of[-R,R])if(r>.5)line(1190+q,yy+40,1190+q,872,alpha('#fff4d6',.7),4);tag(1190,998,'4–6 mm',{p:r*het,size:62,b:'#1f5f86'});tag(490,998,'3 mm',{p:n*het,size:62,b:'#f2245f'});g.restore()}
    done()}
  // nhìn từ trên: nước cuốn vệt mùi
  if(b>0){clip(()=>g.arc(1190,760,1560*b,0,TAU),()=>{camera(lerp(900,1010,s.p),540,1.12);thamLa(p,'mu',{});const c=cong([[-200,300],[250,420],[620,560],[980,540],[1330,640],[1700,600],[2200,800]]);luongDat(c,p,170,1);
     for(let i=0;i<16;i++){const u=i/16,a=1-clamp((tr*1.5-u*.55-.1*rand(i))*2.2),q0=c.dai*u,m=q0+c.dai/32,q=diem(c,m);if(a>0)soiMui(c,{col:p.mui,w:30*a+4,from:u,p:u+1/16.5,dam:a,hat:0});if(a<1){const v=1-a;for(let j=0;j<4;j++){g.save();fade(.6*(1-v)+.12*(1-tr));blob(q[0]+150*v*(rand(i+j*7)-.2),q[1]+210*v*(.4+rand(i*3+j)),30+44*v,p.mui,{seed:i+j});g.restore()}}}
     // màng nước chảy chéo
     g.save();fade(.16+.34*tr);for(let i=0;i<9;i++){const y=-200+i*170+frac(s.t*.35)*170;smoothPts([[-300,y],[300,y+130],[800,y+70],[1300,y+210],[2300,y+160]],false);pen(i%2?'#bfe8f8':'#7fc4e0',34+20*sin(i*2))}g.restore();
     dan(c,{n:15,s:.86,v:36,k:p.k,rong:46,seed:4});kienTren(980,540,.3+.7*sin(s.t*2.2)*tr,1.25,{k:p.k,sau:1,look:[.4,.6*sin(s.t*3)],di:s.t*30});
     for(let i=0;i<13;i++){const u=frac(s.t*.8+rand(i)),x=rand(i+floor(s.t*.8+rand(i))*3)*1900,y=rand(i*5+floor(s.t*.8+rand(i)))*1080;g.save();fade((1-u)*.9);ring(x,y,20+150*u,'#e6f8ff',8*(1-u)+1);ring(x,y,8+80*u,'#e6f8ff',5*(1-u)+1);g.restore();if(u<.12)giot(x,y,54,{c:'#a8e4f8'})}done();muaRoi({n:40,a:.3,L:200})});if(b<1)ring(1190,760,1560*b,'#dff4ff',18)}
  vignette(.3,p.toi)},
'mat-duong'(s){const l=s.on('Nhưng lần này',1.3,.3,inOut),c=s.on('bị cắt khỏi',1.2,.4,inOut),q=clamp(s.t/s.d);camera(lerp(1010,960,l),lerp(640,530,l),lerp(1.32,.98,l));const n=smooth(q*1.5-.35),p=MUA;
  doiGio(MUA,DM,n,P=>{rung(P,{y:700,dx:1400,nang:.35})});const D=mix(MUA.dat,DM.dat,n),D2=mix(MUA.dat2,DM.dat2,n),W1=mix('#5fa8cc','#1d5a98',n),W2=mix('#2f6f9c','#0c2c62',n);
  // bờ bên kia: đoàn chính đi xa dần, nhỏ dần
  box(-300,690,2600,120,D2);for(let R=0;R<2;R++)hang(712+R*20,{n:15,s:lerp(.42,.3,c),v:150,k:mixK(mixK(MUA.k,KD,n),{dau:D2,nguc:D2,bung:D,chan:D,tat:D2,vien:D2,ham:D,mieng:D,nga:D2},.42),x0:-300-0*c,span:2600,seed:3+R*7,lech:8,mang:i=>i%4===1?1:0});
  // vũng nước loang ra
  const y0=lerp(905,742,smooth(q*1.35));path(`M-400 ${y0}C100 ${y0-14} 500 ${y0+16} 960 ${y0}C1400 ${y0-14} 1800 ${y0+12} 2400 ${y0}V1400H-400Z`,vgrad(y0,1100,W1,W2));for(let i=0;i<15;i++){g.save();fade(.35);box(-200+frac(rand(i)+s.t*.015)*2300,y0+10+rand(i+4)*(1080-y0),120+200*rand(i+8),5,'#e6f8ff',3);g.restore()}for(let i=0;i<9;i++){const u=frac(s.t*.9+rand(i)),x=rand(i+floor(s.t*.9+rand(i)))*1920,y=y0+30+rand(i+7)*230;g.save();fade((1-u)*.8*(1-n*.6));g.beginPath();g.ellipse(x,y,20+110*u,5+24*u,0,0,TAU);pen('#e6f8ff',5);g.restore()}
  // cồn đất có cây nấm làm ô
  path('M330 1010C420 880 640 836 960 836C1290 836 1500 880 1600 1010C1400 1050 560 1050 330 1010Z',D2);path('M330 1010C480 950 700 930 960 930C1290 930 1480 960 1600 1010C1400 1050 560 1050 330 1010Z',D);g.save();fade(.35);oval(960,1030,640,26,'#e6f8ff');g.restore();
  g.save();g.translate(1010,868);g.scale(1,1);path('M-52 0C-40-160-50-280-60-400H70C60-280 50-160 70 0Z','#f0e6da');path('M10 0C20-160 20-280 20-400H70C60-280 50-160 70 0Z','#b8a8c8');path('M-600-380C-560-660-260-760 10-760C290-760 580-650 610-380C420-440-420-440-600-380Z',mix('#e8506a','#8a3f9a',n));path('M610-380C580-650 290-760 10-760C330-660 420-520 380-420C470-414 550-400 610-380Z',mix('#a82a5a','#4a2478',n));path('M-600-380C-420-440 420-440 610-380C420-330-420-330-600-380Z',mix('#ffd9c0','#a88ad0',n));for(let i=0;i<17;i++)line(-480+i*61,-392+8*sin(i),-20+i*3,-372,alpha('#8a4a6a',.45),5);for(const [x,y,r] of[[-330,-560,52],[-90,-660,40],[150,-590,58],[380,-520,36]])oval(x,y,r,r*.62,'#ffe6d0');for(let i=0;i<9;i++){const u=frac(s.t*.8+rand(i+2)),x=-590+i*148;giot(x,-372+u*u*520,15,{c:'#bfe8f8'})}g.restore();
  // nhóm của Sáu
  const nh=[[455,968,.66],[640,930,.82],[1420,938,.78],[1570,980,.6]];nh.forEach((u,i)=>kien(u[0],u[1],u[2],{k:mixK(MUA.k,KD,n),dir:i<2?1:-1,ngui:l<.4?.7+.3*sin(s.t*3+i):0,look:l>.5?[.5,-.7]:[.4,.7],cuoi:l>.5?-.7:0,mayN:-.4,lun:2*sin(s.t*22+i)*(l<.5)}));
  kien(925,926,1.42,{k:mixK(MUA.k,KD,n),sau:1,look:l>.4?[-.7,-.5]:[.4,.6],ngui:l<.3?.8:0,gat:l>.4?-.16:0,cuoi:l>.4?-.9:.2,mayN:-.5,nang:.2*l,bat:l>.6?{0:[128,-110+22*sin(s.t*9)]}:{}});
  done();if(n<.95)muaRoi({n:80,a:.42*(1-n)});tienCanh(n>.5?DM:MUA,{trai:0,phai:0,tren:1});vignette(.35,'#071230')},
'con-di-truoc'(s){const a=s.on('bám theo đứa',.7,.2),k=s.on('Khổ nỗi',3.4,.1,inOut),h=s.hit('bám theo đứa'),S=1.55,G=520,Y=800,X0=520;const V=70,cx=lerp(X0+lerp(60,250,smooth(s.t/2.4)),X0+G*5.1,k),z=lerp(lerp(1.75,1.35,smooth(s.t/2.4)),1.08,k*(2-k)>1?1:k);camera(cx,lerp(600,590,k),z);
  const p={...DM,sky:['#3a8fb0','#1f5a92','#122a66']};g.save();g.translate(cx-960,0);rung(p,{y:Y,dx:cx*.55+s.t*V*.5,sx:1300});moon(1420,200,72,{c:'#e8f4ff'});glow(1420,200,300,'#bfe8ff',.4);g.restore();
  // mặt đất ướt soi bóng
  box(-600,Y+4,6000,700,vgrad(Y,1150,'#1f5a86','#0a1f4a'));
  const ve=()=>{for(let i=-1;i<8;i++){const x=X0+i*G;if(abs(x-cx)>960/z+420)continue;const la1=i===0;kien(x,Y,S*(la1?1.04:.96+.05*(i%2)),{k:KD,sau:la1,di:s.t*V+i*23,look:[.75,.05+.1*sin(s.t+i)],cuoi:la1?(h>0?.7:-.4):.8,mayN:la1&&h<0?-.45:.1,lid:la1?0:.18,bong:0,rauN:la1&&h<-.3?[36,-104,124+30*sin(s.t*7),-70+60*sin(s.t*5)]:[36,-104,118+4*sin(s.t*8+i),-84+8*sin(s.t*6+i)],rauX:la1&&h<-.3?[62,-92,150+20*sin(s.t*6),-80+60*cos(s.t*6)]:[62,-92,136,-52+8*sin(s.t*7+i)]})}};
  soiBong(Y+4,.32,ve);ve();for(let i=-1;i<8;i++){const x=X0+i*G+232,u=frac(s.t*.8+i*.3);if(i>=0&&(i>0||h>0)&&abs(x-cx)<1200){g.save();fade((1-u)*.8);ring(x,Y-170,14+46*u,'#ffe45e',6);g.restore()}}
  // giọt đọng rơi từ lá
  for(let i=0;i<8;i++){const u=frac(s.t*.6+rand(i)),x=cx-900+i*240;giot(x,-60+u*u*900,14,{c:'#bff4ff'})}
  done();if(a>0&&k<.2)tag(1330,190,'luật cuối: theo đứa trước',{p:a*(1-k*5),size:58,b:'#5a3fd0'});vignette(.4,'#050f30')},
'gap-duoi'(s){const m=s.hit('vệt mùi mới tinh'),j=s.hit('Nó mừng'),t=s.on('bám theo ngay',1.9,.1,inOut),e=s.hit('Đó là'),en=s.on('Đó là',.5,.1);
  // một thế giới nhìn từ trên; mở đầu dí sát con đầu hàng, rồi máy bay lên
  const c=vongKin(960,540,620,330,{seed:2,lac:.05}),D=c.dai,hd=lerp(.79,1.0,clamp((s.t-0)/s.at('bám theo ngay')*.35+t*.65)),H0=diem(c,D*(hd%1)),z=lerp(3.3,1.0,t);camera(lerp(H0[0]+40,960,t),lerp(H0[1],540,t),z,lerp(-.25,0,t));const P={...DM,mui:'#ffe45e'};thamLa(P,'vk',{});luongDat(c,P,130,.9);
  const dd=lerp(.12,1,t);soiMui(c,{col:P.mui,w:24,p:hd,dam:lerp(.55,.85,t)});
  // vệt mới tinh trước mũi: chính là vệt của đuôi đoàn
  soiMui(c,{col:'#ffe45e',w:26,from:0,p:.12,dam:.95});if(m>-.4){const q=clamp((m+.4)/.6);soiMui(c,{col:'#ffe45e',w:28,from:hd,p:lerp(hd,1,q),dam:q})}
  const n=26;for(let i=1;i<n;i++){const u=hd-i*.0352;if(u<.12)continue;const q=diem(c,D*u);kienTren(q[0],q[1],q[2]+.08*sin(s.t*4+i),.82,{k:KD,di:s.t*110+i*17,look:[.7,0],sau:i===4,loai:i%9===5?'linh':'tho'})}
  // cái đuôi: con cuối hàng
  {const q=diem(c,D*.125);kienTren(q[0],q[1],q[2],.86,{k:KD,di:s.t*110,look:[.7,0]});if(en>0){g.save();fade(en);ring(q[0]-70*cos(q[2]),q[1]-70*sin(q[2]),86+10*sin(s.t*6),'#ff5a8a',9);g.restore()}}
  const nay=j>0&&j<1.3?abs(sin(j*9))*.16:0;kienTren(H0[0],H0[1],H0[2]+(m<0?.35*sin(s.t*3):.12*sin(s.t*14)*(j>0&&j<1.3?1:0)),.98+nay,{k:KD,di:s.t*150,look:[.8,0],mat:1,ngo:m<0?.3*sin(s.t*2.4):0});
  if(m>0)glow(H0[0]+70*cos(H0[2]),H0[1]+70*sin(H0[2]),90,'#ffe45e',.6*(1-t)+.2);if(j>0)for(let i=0;i<4;i++){const u=frac(j*.7+i*.25);if(j<2.2){g.save();fade(sin(u*PI)*(1-t));at(H0[0]+60*cos(i*2+1),H0[1]-30-70*u,.3*sin(u*6+i),.42);path('M0 34C-60-10-40-50-14-42C-4-38 0-28 0-22C0-28 4-38 14-42C40-50 60-10 0 34Z','#ff7a9a');done();g.restore()}}
  done();if(en>0){const qd=diem(c,D*.125);callout(960,540,qd[0]-70*cos(qd[2]),qd[1]-70*sin(qd[2]),'đuôi của chính mình',{p:en,size:60,b:'#f2245f'})}vignette(.45,'#050f30')},
'vong-khep'(s){const h=s.hit('Vòng đã khép'),a=clamp((s.t-.6)/(s.at('Cái luật')-.6)),b=s.on('Cái luật',.8,.3,inOut),w=s.on('giờ thành',1.25,.2,inOut),wh=s.hit('cái bẫy');
  camera(960,540,lerp(1.0,1.16,s.p*(1-b))+0*w,.05*sin(s.t*.5)*(1-b)+.0);const nen=b*(1-w);thamLa(DM,'vk',{});if(nen>0){g.save();fade(nen);thamLa(SG,'c',{});g.restore()}
  const c=b>0?duongBe(b<1?1-b:w,330):vongKin(960,540,383*lerp(1.5,1,smooth(s.t/2)),330,{seed:2,lac:.05*(1-a)});const mu=mix('#ffe45e','#ff9a3d',w),M=b<1?b*(1-w):1-w*.0;
  const P=nen>.5?SG:DM;glow(960,540,620,'#ffb03a',.35*a*(1-b)+.4*w);luongDat(c,P,lerp(130+90*a,270,b),1);
  soiMui(c,{col:mu,w:lerp(16+50*a,54,b),dam:lerp(.5+.5*a,1,b),sp:120});if(!b)for(let i=1;i<4;i++){const x=clamp(a*3.2-i+.6);soiMui(c,{col:'#ffe45e',w:10+26*i*a,dam:.35*x,hat:0,sp:200})}
  if(b>0){for(const l of[-95,95]){const q=c.map(z=>z);g.save();fade(b);g.setLineDash([44,34]);g.lineDashOffset=-s.t*60;g.beginPath();for(let i=0;i<=80;i++){const z=diem(c,c.dai*i/80);g.lineTo(z[0]+cos(z[2]+PI/2)*l,z[1]+sin(z[2]+PI/2)*l)}pen('#fffbd0',10);g.restore()}}
  const kk=mixK(KD,SG.k,nen);for(const l of b>0?[-52,0,52]:[-26,26])dan(c,{n:b>0?22:26,s:.62,v:l===0&&b>0?-0+190:180+120*a,dir:1,k:nen>.5?SG.k:KD,rong:12,lan:l,seed:l+90,loai:i=>i%9===4?'linh':'',mang:i=>nen>.5&&l===0?1+i%4:0});
  if(h>-.1&&h<1.2){const q=diem(c,0);shock(q[0],q[1],h,{r:420,c:'#ffe45e',w:36});burst(q[0],q[1],h,{n:20,r:300,c:['#ffe45e','#ffffff']})}
  // bẫy sập: hàm răng khép quanh vòng
  if(wh>-.25){const u=outBack((wh+.25)/.32),r=lerp(900,585,u);g.save();for(let i=0;i<22;i++){const t=i/22*TAU;g.save();g.translate(960+cos(t)*r*1.16,540+sin(t)*r);g.rotate(t+PI);poly([[0,-52],[86,0],[0,52]],i%2?'#dfe8ff':'#a8b8e0');g.restore()}g.beginPath();g.ellipse(960,540,(r+36)*1.16,r+36,0,0,TAU);pen('#5a6aa8',84);g.beginPath();g.ellipse(960,540,(r+18)*1.16,r+18,0,0,TAU);pen('#8a9ad0',14);g.restore();if(wh>.05)shock(960,540,wh-.05,{r:900,c:'#ffffff',w:26})}
  done();if(!b)tag(960,540,'càng đông, càng đậm',{p:s.on('Mùi càng đậm',.5,.1),size:58,b:'#5a3fd0'});vignette(.42,'#050f30')},
'vong-xoay-chet'(s){const k=s.on('Bị tách',1,.2,inOut),f=clamp((s.t-s.at('kiệt sức')+1)/3);bg('#2a0a3a');const as=.35+s.t*.17,sx=960+cos(as)*480*1.12,sy=540+sin(as)*480,kz=s.on('Bị tách',2.0,.1,inOut);camera(lerp(960,sx,kz),lerp(540,sy,kz),lerp(lerp(1.45,1.02,outCubic(s.t/3)),2.25,kz),-.05*s.t-kz*.35);
  // đất nung đỏ quanh tâm đen, rãnh mòn xoắn ốc
  dot(960,540,1500,rgrad(960,540,60,1300,'#12041f','#4a1040','#a82a4a','#e8604a','#8a2050','#2a0a3a'));g.save();fade(.5);for(let j=0;j<5;j++){g.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU*1.6+j*TAU/5+s.t*.35,r=150+i*11;g.lineTo(960+cos(a)*r*1.12,540+sin(a)*r)}pen(j%2?'#ffb03a':'#ff6a4a',16)}g.restore();
  for(let i=0;i<60;i++){const a=rand(i)*TAU+s.t*.3,r=180+900*rand(i+5);g.save();fade(.5);line(960+cos(a)*r*1.12,540+sin(a)*r,960+cos(a+.09)*r*1.12,540+sin(a+.09)*r,'#ffd08a',4);g.restore()}
  const K={dau:'#ff8a5a',nguc:'#e0383f',bung:'#3a0a34',chan:'#2a0728',tat:'#ffe6b8',vien:'#ffc07a',ham:'#1a0418',mieng:'#5a1030',nga:'#fff0d0'};
  for(let R=0;R<8;R++){const r=205+R*92,n=round(r*TAU/74),v=120-R*7,om=v/r;for(let i=0;i<n;i++){if(rand(i*3+R*17)<.1)continue;const nga=rand(i*7+R*13)<.045*(.3+f),a=(nga?0:s.t*om)+(i+.4*rand(i+R*40))/n*TAU,rr=r+16*(rand(i+R*9)-.5);const x=960+cos(a)*rr*1.12,y=540+sin(a)*rr;if(nga){g.save();g.translate(x,y);g.scale(1,-1);conTren(0,0,-a,.6,0,{...K,dau:'#8a4a5a',nguc:'#6a2a48',tat:'#a87a8a'});g.restore();continue}conTren(x,y,atan2(cos(a),-sin(a)*1.12),.6+.06*(R%2),s.t*v/.6+i*31,K,{loai:(i*5+R)%17===3?'linh':''})}}
  glow(960,540,260,'#12041f',.95);dot(960,540,120,'#0a0216');
  dim(.34*kz,'#1a0420');
  // xác kiến co chân nằm lại, dòng chảy vẫn tràn qua; Sáu ở vòng giữa
  const nam=(a,r,u,sd)=>{const x=960+cos(a)*r*1.12,y=540+sin(a)*r,F=[[26,30],[4,34],[-22,30],[26,-30],[4,-34],[-22,-30]],X={...K,dau:mix(K.dau,'#7a5a7a',.62*u),nguc:mix(K.nguc,'#5a3a5a',.62*u),bung:mix(K.bung,'#3a2a4a',.5*u),tat:mix(K.tat,'#8a7a9a',.6*u)};softShadow(x,y+8,80,40,.5);kienTren(x,y,a+PI/2+sd*u,.98,{k:X,feet:u>.1?F.map((f,i)=>[lerp(CHANG[i][0],f[0],u),lerp(CHANG[i][1],f[1],u)]):null,shut:u>.4?1:0,look:[.3,.4],di:u>.1?0:s.t*90});if(u>=1)line(x-0,y-0,x,y,'#000000',.01)};
  if(kz>0){nam(1.02,540,1,.8);nam(1.30,430,1,-.6);nam(1.58,535,1,.5);nam(1.80,440,1,2.2);const tk=s.at('kiệt sức')-.1,u=smooth((s.t-tk)/.6);nam(.35+min(s.t,tk+.2)*.17+.27,480,u,.5)}
  {glow(sx,sy,150,'#ffe45e',.4+.1*sin(s.t*4));kienTren(sx,sy,atan2(cos(as),-sin(as)*1.12)+.05*sin(s.t*5),1.2,{k:K,sau:1,di:s.t*110,look:[.5,.3],lid:.25+.35*f})}
  done();if(k<1)tag(960,540,'VÒNG XOÁY CHẾT',{p:s.on('vòng xoáy chết',.5,.15)*(1-k),size:92,b:'#0a0216',r:-.03});vignette(.55,'#0a0216')},
'beebe'(s){const m=s.on('đo được một vòng',2.6,.3,clamp),g2=s.on('Mỗi con',.8,.2,inOut),n=s.on('ba trăm bảy mươi',1.1,.3),h=s.on('hai tiếng rưỡi',.6,.4),bb=s.hit('nhà tự nhiên học');camera(lerp(1060,960,smooth(s.t/2)),lerp(560,540,smooth(s.t/2)),lerp(1.22,1.02,smooth(s.t/5)));giay();const I='#4a2a3a',I2='#8a5a3a';
  // tranh ký hoạ: bụi tre, khúc gỗ, sông
  path('M-200 860C200 800 420 930 760 890C1100 850 1300 960 1700 900C1900 870 2100 900 2200 900V1400H-200Z','#a8c8b8');for(let i=0;i<9;i++)curve(-100+i*240,960+30*(i%2),0+i*240,940+30*(i%2),90+i*240,964+30*(i%2),'#5f8f9a',6);
  for(let i=0;i<11;i++){const x=1330+i*42+10*rand(i),hh=420+160*rand(i+3);line(x,560,x+14*sin(s.t+i),560-hh,i%2?'#8fa85a':'#6f8a4a',20);for(let j=1;j<7;j++)line(x-11,560-hh*j/7,x+11,560-hh*j/7,I2,4);g.save();g.translate(x+12*sin(s.t+i),560-hh);g.rotate(-1.2+rand(i)*2);la(120,'#7f9a4a',{rong:.2});g.restore()}
  g.save();g.translate(330,430);g.rotate(-.12);box(-250,-62,520,124,'#a8744a',50);box(-250,10,520,52,'#855538',40);oval(262,0,34,62,'#e0b080');ring(262,0,30,'#a8744a',6);for(let i=0;i<6;i++)line(-200+i*70,-30+18*(i%2),-150+i*70,-30+18*(i%2),'#6a4030',6);g.restore();
  for(let i=0;i<6;i++){g.save();g.translate(700+i*95,250+30*sin(i));g.rotate(-PI/2+(i-2.5)*.2);la(150+60*rand(i),mix('#8fa85a','#c9a85a',rand(i)));g.restore()}
  // vòng kiến 370 mét luồn qua tất cả
  const c=cong([[960,800],[620,812],[300,700],[170,560],[260,360],[480,300],[760,390],[1010,330],[1330,300],[1610,380],[1700,560],[1560,740],[1260,800],[960,800]],16);net(c,0,c.dai);pen('#fff4dc',74);g.save();g.setLineDash([18,14]);net(c,0,c.dai);pen(I2,6);g.restore();
  dan(c,{n:64,s:.46,v:70,k:{dau:'#8a3a3a',nguc:'#6a2434',bung:I,chan:I,tat:'#c98a6a',vien:'#c98a6a',ham:I},rong:9});
  // thước dây đỏ chạy theo vòng, đầu thước là tay nhà nghiên cứu
  if(m>0&&g2<1){const q=diem(c,c.dai*m);g.save();fade(1-g2);net(c,0,c.dai*m);pen('#fff4dc',20);net(c,0,c.dai*m);pen('#e8443f',12);line(q[0],q[1],q[0],q[1]-96,'#4a2a3a',7);poly([[q[0],q[1]-98],[q[0]+64,q[1]-76],[q[0],q[1]-54]],'#e8443f');g.restore();}
  const wq=diem(c,c.dai*clamp(m)),fx=640,fy=905,nh2=m>0&&m<1?clamp((wq[0]-640)/700,-1,1):.5;const mu=()=>{path('M-118-190C-70-232 72-232 122-190C64-174-60-174-118-190Z','#d8b878');path('M-66-196C-70-272 70-272 70-196C34-208-30-208-66-196Z','#ecd6a0');box(-66,-214,136,16,'#8a5a3a',4)};
  folk(0,fx,fy,1.75,{pose:'stand',dir:nh2<0?-1:1,c:{hair:'#5a3a2a',top:'#b8925a'},hat:mu,look:[abs(nh2),m>0?clamp((wq[1]-650)/260,-.8,.8):.5],smile:.8,rh:[70,-46+8*sin(s.t*9)*(m>0&&m<1?1:0)],hold(){dot(8,8,26,'#e8443f');dot(8,8,13,'#fff4dc')}});
  if(g2>0){at(1090,530,0,outBack(g2));dot(6,10,150,alpha('#4a2a3a',.3));dot(0,0,146,'#b8743f');dot(0,0,126,'#fffaf0');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*104,sin(a)*104,cos(a)*118,sin(a)*118,I,i%3?5:9)}const u=smooth((s.t-s.at('Mỗi con'))/(s.d-s.at('Mỗi con')-.4))*2.5;path(`M0 0L0 -110A110 110 0 ${u>6?1:0} 1 ${110*sin(u/12*TAU)} ${-110*cos(u/12*TAU)}Z`,'#e8443f66');line(0,0,62*sin(u/12*TAU),-62*cos(u/12*TAU),I,13);line(0,0,98*sin(u*TAU),-98*cos(u*TAU),'#e8443f',8);dot(0,0,12,I);done()}
  done();tag(1480,150,'William Beebe, Guyana',{p:s.on('nhà tự nhiên học',.5,.1)*(1-g2),size:50,b:'#5f7a4a'});tag(1090,900,'gần 370 mét',{p:n,size:72,b:'#e8443f'});tag(1090,745,'2,5 giờ một vòng',{p:h,size:58,b:'#4a2a3a'});vignette(.3,'#5a3010')},
'ca-dem'(s){const a=s.at('Nửa đêm'),b=s.at('Sang sáng'),n=smooth((s.t-a+.7)/1.1),r=smooth((s.t-b+.5)/1.2),mt=s.on('đánh rơi',1.6,.5,clamp);const day=s.t/s.d;camera(960,540,lerp(1.0,1.12,s.p));
  // cùng một góc: bãi trống giữa rừng, vòng kiến quanh tảng đá
  const ve=p=>{bg(p.sky[2],p.sky[1],p.sky[0]);if(p===DM)stars({n:120,a:.9})};ve(CH);if(n>0){g.save();fade(n);ve(DM);g.restore()}if(r>0){g.save();fade(r);bg('#8a7ad8','#f79ab0','#ffe0a8');g.restore()}
  // mặt trời lặn, trăng đi qua, mặt trời mọc
  const su=clamp(s.t/a);sun(300,lerp(330,760,su),110,{c:'#ffd15a',hot:'#fff6c0',edge:'#ff5a2f'});const mu=(s.t-a+.6)/(b-a+.8);if(mu>0&&mu<1)moon(lerp(500,1500,mu),470-300*sin(mu*PI),80,{c:'#e8f4ff'});if(r>0)sun(1620,lerp(780,420,r),120,{c:'#ffe08a',hot:'#fffbe0',edge:'#ff9a7a'});
  const M=(x,y,z)=>mix(mix(x,y,n),z,r);for(let i=0;i<13;i++){g.save();g.translate(-60+i*170,660);than(44+60*rand(i),760,M('#c5344a','#154a7c','#c87aa8'),{vach:0,re:.6,li:M('#e8543f','#1f6a9a','#f0a0b8')});g.restore()}for(let i=0;i<22;i++){g.save();g.translate(i*95-40,668);g.rotate(-.5+rand(i));duongXi(130+90*rand(i+3),M('#8d1f48','#0f3566','#8a4a92'),{cong:rand(i)-.5});g.restore()}
  const D=M('#92264a','#174a7a','#a85a9a'),D2=M('#5e1741','#0d2a5a','#6a3a82');box(-300,650,2600,900,vgrad(650,1080,D,D2));for(let i=0;i<40;i++)box(rand(i)*2000-40,700+370*rand(i+4)**.8,40+70*rand(i+8),6,M('#d9433f','#2a6a9a','#d08ab8'),3);oval(960,850,800,190,M('#7a1f45','#123a6c','#8a4a90'));oval(960,846,560,118,D);
  const K=mixK(mixK(CH.k,KD,n),RS.k,r),v=lerp(150,46,smooth(day*1.15));if(!s._)s._=0;const di=s.t*150-(150-46)*s.t*s.t/(2*s.d);
  const N=26,pt=u=>{const t=u*TAU;return[960+cos(t)*690,850+sin(t)*160,t]};const L=[];for(let i=0;i<N;i++){const u=frac(i/N-di/2700),q=pt(u);L.push([...q,i])}L.sort((x,y)=>x[1]-y[1]);let da=0;const rk=()=>{g.save();g.translate(960,860);path('M-330 20C-350-120-230-250-60-260C130-290 330-180 340 10C200 60-200 70-330 20Z',M('#a83a5a','#2a5a92','#b070a8'));path('M60-262C200-250 330-150 340 10C200 60 40 60-60 40C100-20 140-150 60-262Z',M('#6a1f4a','#173a70','#7a4a92'));path('M-250-100C-210-190-110-236-40-240C-110-190-170-130-190-70Z',M('#e8705a','#5f9ac8','#f0b0c0'));g.restore()};
  // gói trắng rơi ven đường, càng về sáng càng nhiều
  const roi=[];for(let i=0;i<17;i++){const u=mt*1.1-i/17;if(u>0){const t=rand(i+3)*TAU;roi.push([960+cos(t)*(770+60*rand(i)),850+sin(t)*(188+20*rand(i+5)),i,u])}}
  const vk=(q)=>{const i=q[3],back=q[1]<850,sc=lerp(.52,.98,(q[1]-690)/320),dir=back?1:-1,met=smooth(day*1.3-.3),om=i%2===0&&!(mt*1.2>rand(i+20));if(i===5)kien(q[0],q[1],sc*1.15,{k:K,sau:1,dir,di:di/sc,lid:.15+.45*met,duoi:.2*met,gat:.2*met,cuoi:-.6*met,look:[.6,.3],om:()=>hangNgang(1)});else kien(q[0],q[1],sc,{k:K,dir,di:di/sc,lid:.1+.45*met,gat:.22*met,cuoi:.2-.8*met,mayN:-.4*met,look:[.6,.3],om:om?()=>hangNgang(1):null,loai:i%11===6?'linh':'tho',bong:.15})};
  for(const q of L){if(!da&&q[1]>856){rk();da=1}vk(q)}for(const q of roi)auTrung(q[0],q[1]-40*(1-smooth(q[3]*8)),.62+.4*((q[1]-690)/320),{seed:q[2],rot:.4*(rand(q[2])-.5),cuoi:-.7});
  done();const lb=(x,p,c)=>tag(960,130,x,{p,size:66,b:c});if(n<.4)lb('buổi chiều',s.on('buổi chiều',.4,.1)*(1-n*3),'#92264a');else if(r<.4)lb('nửa đêm',clamp((n-.4)*3)*(1-r*3),'#123a72');else lb('sáng hôm sau',clamp((r-.4)*3),'#8a4a92');vignette(.32,'#1a0a30')},
'khong-re'(s){const b=s.on('Vì với chúng',.9,.3,inOut),h=s.hit('Vì với chúng'),r=s.on('rõ đến thế',1.2,.2);
  if(b<1){const x=lerp(900,960,s.p);camera(960,560,lerp(1.05,1.22,s.p*2)+.5*b);phongCan({...RS,sky:['#ffd0a8','#f08aa8','#8a5ac0'],gan:'#3a1f5e',giua:'#6a3a8a',xa2:'#c070a8'},{key:'mt',dx:s.t*70});
    canhNgang(-300,2300,920,240,'#4a2a6a',{reu:'#b06aa0',seed:3});const c=cong([[-300,926],[960,922],[2300,926]]);soiMui(c,{col:'#ffe45e',w:26});
    kien(1560+0*s.t,934,2.3,{k:mixK(KD,RS.k,.6),di:s.t*30,lid:.5,gat:.25,cuoi:-.8,look:[.5,.6]});const dx=sin(s.t*2.1);kien(x-120,938,2.9,{k:mixK(KD,RS.k,.7),sau:1,di:s.t*26,lid:.42+.18*max(0,sin(s.t*1.4)),duoi:.28,mayN:-.55,cuoi:-.9,look:[.6,.5],gat:.2+.06*dx,lun:9+7*dx,rauN:[36,-104,118,-60+10*dx],rauX:[62,-92,150,-34+10*dx]});
    for(let i=0;i<3;i++){const u=frac(s.t*.5+i/3);g.save();fade(sin(u*PI)*.9);path('M0-18C12-2 14 10 0 14C-14 10-12-2 0-18Z','#bfeaff');g.restore();at(1000+40*i,420+120*u,0,1.4*(1-u*.4));g.save();fade(sin(u*PI));path('M0-18C12-2 14 10 0 14C-14 10-12-2 0-18Z','#bfeaff');g.restore();done()}
    done();for(const [d,x2] of[[-1,250],[1,1670]]){const u=s.on('rẽ ra',.5,.3)*(1-s.on('Vì với chúng',.25,.7));tag(x2,300,d<0?'← rừng trống':'rừng trống →',{p:u,size:54,b:'#5a3a8a'})}}
  // qua mắt kiến: chỉ còn một con đường sáng chói
  if(b>0){clip(()=>g.arc(1110,430,1500*b,0,TAU),()=>{bg('#02040f','#050a24','#0a0f33');const kh=.02*sin(s.t*6);camera(960,540+10*sin(s.t*6),1.06+.1*r,kh);const VX=960,VY=330;g.save();fade(.55*(1-r));for(let i=0;i<16;i++){const d=i%2?1:-1,u=frac(i/16+s.t*.05),z=1/(1.15-u);const x=VX+d*(260+90*rand(i))*z,y=VY+70*z;g.save();g.translate(x,y);than(22*z,480*z,'#2a3f8a',{vach:0,re:.8,li:'#3a5ab0',sh:'#1c2a66'});g.restore()}g.restore();
     // đường: hai mép chụm về chân trời, hơi vẹo trái
     const W2=y=>lerp(10,900,pow(clamp((y-VY)/760),1.25)),X=y=>VX-260*pow(1-clamp((y-VY)/760),3)*sin(PI*.5)+260;const lan=(w0,w1,c1,a)=>{g.save();fade(a);g.beginPath();for(let i=0;i<=30;i++){const y=lerp(VY,1130,(i/30)**1.6);g.lineTo(X(y)+W2(y)*w0,y)}for(let i=30;i>=0;i--){const y=lerp(VY,1130,(i/30)**1.6);g.lineTo(X(y)+W2(y)*w1,y)}g.closePath();fill(c1);g.restore()};
     glow(X(VY),VY,620,'#ffe45e',.55+.25*r);lan(-1.25,1.25,vgrad(VY,1100,'#ffe45e','#ff8a2a'),.3);lan(-1,1,vgrad(VY,1100,'#fff6b8','#ffb03a','#ff7a2a'),.95);lan(-.62,.62,vgrad(VY,1100,'#ffffff','#ffe45e'),.8);lan(-.22,.22,'#ffffff',.75);
     for(let i=0;i<14;i++){const u=frac(i/14+s.t*.35),y=VY+780*pow(u,2.6),w=W2(y);g.save();fade(.5*u);curve(X(y)-w,y,X(y),y+w*.16,X(y)+w,y,'#ffffff',2+12*u);g.restore()}for(let i=0;i<40;i++){const u=frac(rand(i)+s.t*.3),y=VY+780*pow(u,2.4),d=(rand(i+4)-.5)*2;dot(X(y)+W2(y)*d,y-120*u*frac(s.t*.7+rand(i+9)),2+11*u*rand(i+2),i%3?'#fff0a0':'#ffffff')}
     // những cái mông đi trước
     for(let i=5;i>=0;i--){const u=[.98,.66,.46,.33,.25,.2][i],y=VY+720*pow(u,1.5),sc=2.9*pow(u,1.7);kienTren(X(y)+10*sin(s.t*3+i)*u,y,-PI/2+.05*sin(s.t*3+i),sc,{k:i?KD:mixK(KD,RS.k,.4),di:s.t*60+i*20,mat:0})}
     // hai cái râu của chính Sáu trong khung
     done();for(const d of[-1,1]){const w=16*sin(s.t*7+d);g.beginPath();g.moveTo(960+d*300,1180);g.quadraticCurveTo(960+d*420,900,960+d*(250)+w,820+10*sin(s.t*5));pen('#c22f52',34);if(d<0){g.beginPath();g.moveTo(710+w,820+10*sin(s.t*5));g.bezierCurveTo(660+w,730,560+w,760,600+w,850);pen('#c8f4ff',30)}else line(1236+w,856,1210+w,806,'#c8f4ff',32)}});if(b<1)ring(1110,430,1500*b,'#ffe45e',16)}
  vignette(.4,'#02040f')},
'con-met'(s){const h=s.hit('thông minh'),d=s.on('Đó là một con',.7,.2,inOut),dh=s.hit('đi lệch'),l=s.on('mệt lả',3,.1,clamp),I='#4a2a3a';camera(lerp(960,1090,d)+190*s.on('đi lệch',1.6,.5,inOut),lerp(540,470,d),lerp(1.02,1.42,d));giay();
  // vòng mực: từng chấm là một con
  const R=330,cx=960,cy=560,om=.16;g.save();g.setLineDash([4,16]);ring(cx,cy,R,'#c9a26a',9);g.restore();const lech=s.on('đi lệch',1.6,.5,inOut),a0=-.62;
  for(let i=0;i<34;i++){const a=i/34*TAU+s.t*om;const at0=((a-a0+TAU*3)%TAU);if(d>0&&(at0<.1||at0>TAU-.1))continue;const x=cx+cos(a)*R,y=cy+sin(a)*R;oval(x,y,18,12,I,a+PI/2);dot(x-sin(a)*17,y+cos(a)*17,9,I)}
  // con "thông minh" bị gạch bỏ
  const o=1-d;if(o>0){g.save();fade(o);kien(945,690,1.35,{k:{dau:'#b8805a',nguc:'#8a5a4a',bung:I,chan:I,tat:'#d8b890',vien:'#e8c8a0',ham:I,mieng:I},look:s.t<1.9?[.3,-.9]:[.7,-.1],cuoi:.9,bong:0,lun:3*sin(s.t*4),nang:.08*outBack((s.t-1.9)/.3)});const e1=outBack((s.t-.35)/.35),e2=outCubic((s.t-.95)/.35),e3=outBack((s.t-1.9)/.35);if(e3>0){at(945-190,690-250,.06*sin(s.t*3),e3);glow(0,0,110,'#ffd84d',.6);path('M-38 6C-60-60 60-60 38 6C28 22 22 30 20 44H-20C-22 30-28 22-38 6Z','#ffd84d');box(-20,46,40,24,'#8a5a3a',6);for(let i=0;i<5;i++){const a=PI+i*PI/4;line(cos(a)*66,-22+sin(a)*62,cos(a)*92,-22+sin(a)*88,'#e8b03a',8)}done()}const X=945+1.35*70,Y=690-1.35*100;for(const e of[[43,-14,27],[80,-17,19]])ring(X+1.35*e[0],Y+1.35*e[1],1.35*e[2]*e1,'#2a1a3a',7);g.save();g.translate(0,(1-e2)*-700);path(`M${X-50} ${Y-92}L${X+60} ${Y-140}L${X+178} ${Y-96}L${X+66} ${Y-52}Z`,'#2a1a3a');line(X+66,Y-96,X+160,Y-60,'#e8b03a',5);dot(X+160,Y-52,9,'#e8b03a');g.restore();
     const u=smooth((h-.1)/.25),v=smooth((h-.4)/.25);if(u>0)line(700,380,lerp(700,1220,u),lerp(380,760,u),'#e8443f',26);if(v>0)line(1220,380,lerp(1220,700,v),lerp(380,760,v),'#e8443f',26);g.restore()}
  // con mệt lả trượt khỏi vòng, để lại nét mực
  if(d>0){const bx=cx+cos(a0)*R,by=cy+sin(a0)*R,c=cong([[cx+cos(a0-.5)*R,cy+sin(a0-.5)*R],[cx+cos(a0-.22)*R,cy+sin(a0-.22)*R],[bx+6,by-4],[bx+90,by+20],[bx+190,by-20],[bx+290,by-10],[bx+420,by-70]]);const q=diem(c,c.dai*lerp(.22,.86,lech));net(c,c.dai*.22,c.dai*lerp(.221,.86,lech));pen('#e8443f',11);for(let i=0;i<9;i++){const z=diem(c,c.dai*lerp(.24,.8,i/9));if(i/9<lech-.1)dot(z[0]+10*(i%2?1:-1),z[1]+12*(i%2?1:-1),4+3*rand(i),'#e8443f')}
     g.save();fade(d);at(q[0],q[1]+16,.06*sin(s.t*5),.5);kien(0,24,1.75,{k:{dau:'#ff7a5e',nguc:'#c93050',bung:I,chan:I,tat:'#ffd9a0',vien:'#ffc090',ham:I,mieng:I},sau:0,di:(lech*400)||.01,lid:.6,duoi:.3,mayN:-.6,cuoi:-.6,look:[.5,.6],gat:.25,bong:.2,lun:6*sin(s.t*3)});done();g.restore();callout(1450,560,q[0]+40,q[1]+10,'mệt lả',{p:s.on('mệt lả',.4,.1),size:46,b:'#e8443f'})}
  done();vignette(.3,'#5a3010')},
});

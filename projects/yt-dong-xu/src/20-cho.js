// ===== 2. KHU CHỢ (cảnh 10–17)
KZ.enter({'khu-cho':{type:'iris',x:1330,y:330,len:.7},'cong-bom':{type:'wipe',dir:'right',len:.5},'nam-khong':{type:'iris',x:760,y:560,len:.6},'thanh-rac':{type:'push',dir:'up',len:.45}});
// ---------- phu khuân vác kinesin: hai bàn chân trên dây ở y; pha = số bước đã đi (thực), bao ở trên
function chanBuoc(pha,L){const n=floor(pha),f=pha-n,q=inOut(clamp(f/.72));return n%2?[[(n+1)*L,0],[(n)*L+2*L*q,-62*sin(q*PI)]]:[[(n)*L+2*L*q,-62*sin(q*PI)],[(n+1)*L,0]]}
function dayBuoc(y,x0,x1,L,o={}){const {h=46,c='#2fc3a7',c2='#ffcf8a'}=o;box(x0,y+4,x1-x0,h*1.9,dark(c,.5),20);for(let i=floor(x0/L)-1;i*L<x1+L;i++){for(let r=0;r<2;r++){const X=i*L+r*L/2;dot(X,y+h*.62,h*.6,r?dark(c2,.12):c);dot(X-7,y+h*.46,h*.38,lite(r?c2:c,.22));dot(X+L*.25,y+h*1.36,h*.52,dark(r?c:c2,.32))}}}
function cuuVan(x,y,s,pha,o={}){const {L=150,bao=1,look=[.6,.1]}=o,F=chanBuoc(pha,L),gx=pha*L+L*.75;at(x-gx*s,y,0,s);const bob=-12*abs(sin(pha*PI)),hx=gx,hy=-300+bob;
  F.forEach(([fx,fy],i)=>{const c=i?'#7a6cf0':'#5a49c8';limb(hx+(i?14:-14),hy+20,fx,fy-34,150,150,-1,c,34);path(`M${fx-44} ${fy}c-6-40 20-62 50-58c40 4 66 30 66 52q0 10-10 10h-94q-10 0-12-4z`,i?SAN:SAN2);box(fx-44,fy-12,118,12,MAN2,6)});
  line(hx,hy,hx,hy-260,'#5a49c8',44);line(hx-6,hy,hx-6,hy-260,'#8f80ff',22);
  if(bao){const by=hy-560;for(const d of[-1,1])limb(hx,hy-200,hx+d*170,by+170,130,140,d,'#7a6cf0',30);blob(hx+8,by+14,330,'#a8431c',{amp:.035,seed:2,sp:.8});blob(hx,by,322,'#e88a44',{amp:.035,seed:2,sp:.8});g.save();g.beginPath();smoothPts(blobPts(hx,by,322,{amp:.035,seed:2,sp:.8}));g.clip();for(let i=0;i<4;i++)curve(hx-330,by-190+i*130,hx,by-110+i*130,hx+330,by-190+i*130,'#c96a2c',16);dot(hx+120,by+130,300,'#a8431c44');box(hx-150,by-40,130,120,NGOC,16);for(let i=0;i<4;i++){line(hx-160+i*42,by-50,hx-150+i*42,by-24,KEM,7);line(hx-160+i*42,by+66,hx-150+i*42,by+92,KEM,7)}g.restore();oval(hx-110,by-190,70,34,'#ffc994',-.5);path(`M${hx-50} ${by-312}q50-60 100 0l34-60q-84-40-168 0z`,'#a8431c')}
  blob(hx+6,hy-90,92,'#4a3ab0',{amp:.03,seed:5});blob(hx,hy-96,88,'#8f80ff',{amp:.03,seed:5});eyes(hx+22,hy-112,20,{gap:2.4,look,lid:.28,lidc:'#6d5de0'});mouth(hx+26,hy-66,34,{smile:.25});done()}
// ---------- bác bơm gác cổng. mo = -1 mở vào trong (trái), 0 đóng, 1 mở ra ngoài (phải)
function bacBom(x,y,s,mo,o={}){const {look=[0,0],open=.1,mood=-.4,lh,rh}=o;at(x,y,0,s);const c='#ff9a3d',c2='#c2561c';
  for(const d of[-1,1]){at(d*92,0,d*(mo===0?0:mo*d>0?.2:-.06)*abs(mo));g.beginPath();g.roundRect(d>0?-62:-78,-340,140,680,64);fill(dark(d>0?NGOC2:NGOC,.35));g.beginPath();g.roundRect(d>0?-62:-78,-348,132,676,64);fill(d>0?'#16a08e':NGOC);for(let i=0;i<5;i++)dot(d*30,-240+i*120,18,alpha(NGOC4,.45));done()}
  path('M-250-560C-280-420-230-330-120-326H120C230-330 280-420 250-560C230-690-230-690-250-560Z',c2);path('M-250-566C-276-430-230-346-120-340H100C200-346 246-430 236-566C216-690-230-690-250-566Z',c);oval(-120,-600,60,24,'#ffd09a',-.35);path('M-262-590C-250-740 250-740 262-590Q0-640-262-590Z',SAN2);box(-286,-612,572,34,SAN3,16);dot(0,-668,24,VANG);
  eyes(0,-490,36,{gap:2.7,look,mood,bc:MAN2,lid:.12,lidc:'#e07a28'});path('M-112-420Q0-476 112-420Q60-392 0-410Q-60-392-112-420Z',MAN);if(open>.1)mouth(0,-396,70,{open,smile:.5});done();
  const L=lh||[x-330*s,y-260*s],R=rh||[x+330*s,y-260*s];const a=limb(x-230*s,y-440*s,L[0],L[1],230*s,240*s,1,c2,58*s),b=limb(x+230*s,y-440*s,R[0],R[1],230*s,240*s,-1,c2,58*s);for(const q of[a,b]){dot(q[0],q[1],46*s,c);dot(q[0]-6,q[1]-8,28*s,'#ffc07a')}}
// ---------- phố chợ nhiều tầng nhìn từ trên cao
function choTang(cam,o={}){const {bat=1}=o,R=[[556,.32,12,.3],[690,.52,9,.5],[912,.86,6,.8]];R.forEach(([y,z,n,p],r)=>{const dy=(1-cam)*(120+r*210)*p,Y=y+dy;hills(Y-60*z,lay(['#f0b98a','#e08a72','#a8486a'],r),{amp:16,seed:31+r*7,n:10});
    // ngõ xu chảy
    const bx=t=>[lerp(-80,W+80,t),Y+58*z+20*z*sin(t*7+r*2)];g.beginPath();for(let i=0;i<=30;i++){const q=bx(i/30);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}pen(alpha('#fff0c0',.4),62*z);
    for(let i=0;i<n;i++){const X=(i+.5+(r%2)*.35-.2)*W/n+30*(rand(i+r*5)-.5),c=lay([SAN,'#ffb03a','#8b7cf5','#ff7fa8',NGOC],i*2+r);quay(X,Y-8*z,z*.62,{c1:c,c2:KEM,mat:lay([SAN2,NGOC2,'#5a3f9e'],i+r),seed:i+r*3,bat});if(r>0&&i%2===0)dan(i+r*3,X+190*z,Y+8*z,z*.62,{di:1,dir:i%4?1:-1})}
    if(bat)for(let i=0;i<34-r*5;i++){const q=bx(frac(i/(34-r*5)+T*.03*(r%2?-1:1)));xn(q[0],q[1]-6*z,(9+22*z)*(.9+.2*rand(i)),i%7?3:2,i%7?1:0,.2*sin(T*7+i),1,z>.4?1:0)}
    if(r<2)day(-60,Y-330*z,W*.52,Y-300*z,130*z,MAN2,4,7,bat);if(r<2)day(W*.5,Y-310*z,W+60,Y-340*z,130*z,MAN2,4,7,bat)})}
KZ.film({
'khu-cho'(s){const c=smooth(s.t/s.d*1.15),b=s.on('a billion of us',.8,.3,inOut);camera(960,lerp(470,560,c),lerp(1.22,1,c)+.10*b);troiCho({y:560,c:['#0f6476','#37b3a4','#ffe0a6','#ffc08c']});glow(1420,300,420,'#fff0b8',.6);phoXa(200+s.t*14,560,{c1:'#f4ad84',c2:'#259c98'});
  // dây cáp lớn vắt ngang trời, có phu vác đi
  g.save();curve(-200,330,700,130,2200,300,dark(NGOC2,.2),34);curve(-200,322,700,122,2200,292,'#58d3b8',14);g.restore();for(let i=0;i<4;i++){const u=frac(i/4+s.t*.02),q=quad([-200,322],[700,122],[2200,292],u);cuuVan(q[0],q[1]-6,.15,s.t*1.4+i*.6,{})}
  choTang(c);const z=1.0;at(330,880+(1-c)*430,.03*sin(s.t*2));path('M-420 190Q0 120 460 200V600H-420Z',SAN3);path('M-420 178Q0 108 460 190L450 214Q0 140-420 206Z',SAN);xu(0,-10,1.1,{look:[.8,-.5],smile:1,open:.4*abs(sin(s.t*7)),rh:[128,-70+18*sin(s.t*5)],seed:3});done();
  done();// tiền cảnh
  at(1700,-30+40*(1-c),0,1.35);mai(0,0,820,150,SAN,KEM,8,40);done();for(let i=0;i<3;i++)denLong(1430+i*250,230+18*sin(s.t*1.3+i)+30*(1-c),36,VANG);vignette(.25,'#062f3d')},
'quay-hang'(s){const b=s.on('At that one',.9,.4,inOut),e=s.on('Everything has a price',1.0,.3,inOut),j=s.on('almost everyone',1.0,.2,inOut),cx=lerp(lerp(lerp(760,2050,b),1390,e),2330,j),k=lerp(lerp(1.28,.84,e),1.75,j);camera(cx,lerp(lerp(560,500,e),640,j),k);
  bg('#0c5a6e','#1fa197','#ffd39a','#ffc089');at(0,0);phoXa(cx*.35,860,{c1:'#f0a37c',c2:'#1b8a8c'});done();for(let i=-1;i<3;i++){day(i*1000-100,-40,i*1000+1000,-60,260,MAN2,7,9)}g.save();g.translate(cx*.12-160,0);datCho(884,{});g.translate(1600,0);datCho(884,{});g.restore();box(-900,1250,4600,500,'#0a3f52');
  // quầy 1: ri-bô-xôm ráp prô-tê-in
  quay(760,960,1.62,{c1:SAN,c2:KEM,mat:'#a83e5e',w:560,seed:1,hang(){loTien(-218,-128,.9,.35+.5*e)},sau(){}});
  {const n=floor(3+s.t*2.6),X=820,Y=770;blob(X+8,Y-190+8,168,'#5a3f9e',{seed:3,amp:.04});blob(X,Y-190,164,'#8b7cf5',{seed:3,amp:.04});blob(X+10,Y-30,124,'#5a3f9e',{seed:8,amp:.04});blob(X,Y-38,120,'#a698ff',{seed:8,amp:.04});oval(X-70,Y-268,46,20,'#d5cdff',-.5);eyes(X-10,Y-206,24,{gap:2.6,look:[-.8,.5]});mouth(X-10,Y-150,40,{smile:.8,open:.2});
   for(let i=min(n,15);i>=0;i--){const p=i+frac(s.t*2.6),q=[X-120-p*38,Y-74+46*sin(p*.75)+p*5];dot(q[0]+3,q[1]+4,24,'#00000033');dot(q[0],q[1],24,lay([SAN,VANG,NGOC,'#ff7fa8','#3f9be8'],n-i+20));dot(q[0]-6,q[1]-7,8,'#ffffff99')}
   limb(X-110,Y-60,X-150,Y-80+10*sin(s.t*16),70,60,1,'#5a3f9e',26);limb(X+110,Y-60,X+210,Y-10+14*sin(s.t*8),70,70,-1,'#5a3f9e',26);dot(X-150,Y-80+10*sin(s.t*16),20,'#d5cdff');dot(X+210,Y-10+14*sin(s.t*8),20,'#d5cdff')}
  box(760-453,753,906,207,'#a83e5e',18);box(760-453,753,906,36,'#c9607c',14);for(let i=0;i<5;i++){box(350+i*166,810,140,90,'#8a2f50',14);dot(420+i*166,855,14,'#c9607c')}loTien(420,756,1.6,.5+.4*e,1);
  mai(760,280,1024,150,SAN,KEM,9,46);
  // quầy 2: chép tin
  quay(2050,960,1.62,{c1:'#ffb03a',c2:KEM,mat:NGOC2,w:560,seed:5,hang(){loTien(218,-128,.9,.35+.5*e)}});
  {const X=2010,Y=700;box(X-190,Y-170,300,190,NGOC3,30);box(X-190,Y-178,290,184,'#17b39a',30);box(X-150,Y-140,130,60,MAN2,12);for(let i=0;i<3;i++)dot(X+10+i*32,Y-108,11,lay([SAN,VANG,KEM],i+floor(s.t*4)));const cuon=s.t*130;
    // dải chữ chạy ra bên phải
    for(let i=0;i<13;i++){const u=i*58+(cuon%58),x=X+100+u,y=Y-60+26*sin(u*.012+s.t*2)-u*.32,a=.12;if(u>690)continue;at(x,y,a*cos(u*.012+s.t*2)*2);box(-30,-40,61,80,'#fff6dc');const c=lay([SAN,NGOC,VANG,'#7a6cf0'],floor(rand(floor(cuon/58)-i+90)*4));box(-20,-28,40,56,c,9);box(-20,-28,40,14,'#ffffff55',7);done()}
    dan(3,X-40,Y+110,1.55,{k:1,c:'#ff7fa8',look:[.7,.2],lh:[-60,-60],rh:[70,-116+10*sin(s.t*12)],dir:1,open:.2,mu(y){path(`M-52 ${y-34}Q0 ${y-96} 52 ${y-34}Z`,KEM);box(-60,y-40,120,14,SAN2,6)}})}
  box(2050-453,960-207,906,207,NGOC2,18);box(2050-453,960-207,906,36,lite(NGOC2,.28),14);for(let i=0;i<5;i++)box(1640+i*166,810,140,90,dark(NGOC2,.18),14);
  loTien(2380,756,1.7,.9,1);mai(2050,280,1024,150,'#ffb03a',KEM,9,46);
  // xu trả tiền ở cả hai quầy
  for(const[jx,sx,ph]of[[400,130,0],[2380,2700,.5]])for(let i=0;i<4;i++){const u=frac(s.t*.8+i/4+ph),x=lerp(sx,jx,u),y=lerp(940,590,u)-280*sin(u*PI);xn(x,y,30,u<.9?3:2,u<.9?1:.2,u*7,1,1)}
  dan(1,190,1030,1.35,{k:5,look:[.8,-.2],open:.3,rh:[110,-150]});dan(2,1300,1040,1.4,{k:0,c:'#3f9be8',look:[e>.4?.6:.8,-.3],di:1});dan(5,2740,1036,1.35,{k:4,look:[-.8,-.2],dir:1,lh:[-120,-140]});
  xu(lerp(1080,1560,b),880,1.0,{pose:b>0&&b<1?'run':'stand',look:[b<.5?-.7:.7,-.3],smile:.8,open:.35*abs(sin(s.t*7)),lh:b<.5?[-140,-20]:undefined,rh:b>.6&&e<.5?[140,-20]:undefined,seed:6,bong:true});
  done();vignette(.22,'#0a2a3a')},
'phu-khuan-vac'(s){const pha=.5+s.t*1.05,L=330,e=s.on('every single step',.8,.4,inOut);const xa=s.on('He walks along',1.1,.35,inOut);camera(lerp(960,1010,e),lerp(lerp(250,520,xa),800,e),lerp(lerp(1.7,.94,xa),1.75,e),lerp(lerp(.07,-.05,xa),.04,e));
  // ngước nhìn trời từ đáy phố
  bg('#ffe0a6','#ffb380','#d9617a','#5a2a70');rays(960,1230,{a:.13,c:'#fff2c8',n:18});for(const d of[-1,1])for(let i=0;i<5;i++){const w=200-i*20,x=960+d*(980-i*70),h=960-i*165;poly([[x-w,1400],[x+w,1400],[x+w*.62-d*40,1080-h],[x-w*.62-d*40,1080-h]],mix('#0c4f66','#c4607c',i*.16));dot(x-d*40,1080-h,w*.62,mix('#0c4f66','#c4607c',i*.16));for(let r=0;r<h/130;r++)for(let q=-1;q<2;q++)if(rand(i*7+r+q+9)<.6)box(x-d*(20+r*3)+q*50-12,1040-r*110-(1100-1080),24,34,'#ffd98f',10)}
  clouds(4,{y0:80,y1:360,c:'#ffe9cd',a:.45,s:1.2});for(let i=0;i<5;i++)denLong(180+i*400+20*sin(s.t+i),130+60*(i%2),24,lay([VANG,SAN4],i));
  hills(1050,'#3a1450',{amp:18,seed:2,n:9});
  // dây rất mảnh so với bao, cuộn theo bước
  const y=838,ox=pha*L*.5;curve(-200,y-150,960,y-120,2200,y-160,alpha(MAN2,.35),8);g.save();g.translate(-(pha*L*.62%L)-L,0);dayBuoc(y,0,W+L*3,L*.62/1,{h:30});g.restore();
  // bao to gần kín trời: phu đứng giữa khung, dây trôi
  const m=.62;cuuVan(960+150*m*0,y,1.0*m*1.42,pha,{L:L*.62/(m*1.42),look:[.6,.5]});
  // mỗi bước một xu cũ rơi xuống, một xu mới bay vào
  for(let k=0;k<3;k++){const n=floor(pha)-k,q=(pha-n-0)/1.05-.35;if(q>0&&q<2.2&&n>=0){xn(960+60*m-q*230,y+30+q*q*420-q*120,40,2,0,q*4,cos(q*5),1);burst(1010,y-4,q,{n:9,r:130,size:11,dur:.4,seed:n+3,c:[VANG,KEM]})}}
  {const f=frac(pha),n=clamp(f/.6);xn(lerp(1750,1130,n),lerp(1100,y-20,n)-260*sin(n*PI),38,3,1,n*6,1,1)}
  dan(4,330,1100,1.4,{k:1,look:[.6,-1],open:.4,mood:.6});dan(1,1610,1110,1.35,{k:4,look:[-.6,-1],open:.3});xu(540,950,.95,{look:[.6,-1],smile:.7,open:.3*abs(sin(s.t*8)),rh:[110,-90],chan:0,seed:2});
  done();vignette(.25,'#2a0a35')},
'tam-na-no'(s){const st=s.at('He does not complain'),pha0=(s.t*.62)+.34,L=760,pha=pha0,F=chanBuoc(pha,L),cam=pha*L+L*.72,do_=s.on('One step',.7,-.1,outCubic)*s.off('He just takes',.4);
  bg('#5a2a70','#c4526f','#ffb380');for(let i=0;i<16;i++){const x=frac(rand(i)-cam*.0001)*2300-150;g.save();fade(.35);dot(x,120+500*rand(i+5),60+90*rand(i+2),lay(['#ffd0a0','#ff8f7a','#7a3a80'],i));g.restore()}
  g.save();g.translate(-((cam*.35)%700),0);for(let i=-1;i<5;i++){thap(200+i*700,900,210,430,'#5b3a72',i+3);thap(520+i*700,900,150,300,'#8a4a78',i+8)}g.restore();
  camera(cam,540,1);const y=800;dayBuoc(y,cam-1300,cam+1300,L,{h:150,c:'#23b79b',c2:'#ffbf78'});
  // xu đỡ dưới gót: đang được tiêu
  const n=floor(pha),f=pha-n;for(let k=-1;k<3;k++){const X=(n+k)*L+L,het=k<0||(k===0)||(k===1&&f>.72);if(k>=0||true){at(X-150,y-34,0);const d=(n+k+20)%1;done()}}
  // hai bàn chân khổng lồ
  F.map((q,i)=>[q,i]).sort((a,b)=>b[0][1]-a[0][1]).forEach(([[fx,fy],i])=>{const Y=y-20+fy*3.6,c=i?SAN:'#ff8a5c',c2=i?SAN2:'#c9502c';softShadow(fx+20,y-8,240*(1+fy/140),24,.4);const hx=cam+(i?40:-40);limb(hx,-560,fx-20,Y-160,640,640,-1,'#4a3ab0',118);limb(hx-10,-560,fx-32,Y-166,640,640,-1,'#8f80ff',84);
    path(`M${fx-190} ${Y-10}C${fx-220} ${Y-160} ${fx-120} ${Y-260} ${fx+10} ${Y-236}C${fx+110} ${Y-220} ${fx+150} ${Y-150} ${fx+240} ${Y-112}C${fx+300} ${Y-80} ${fx+300} ${Y-10} ${fx+270} ${Y-4}Z`,c2);path(`M${fx-190} ${Y-24}C${fx-216} ${Y-170} ${fx-124} ${Y-264} ${fx+2} ${Y-244}C${fx+100} ${Y-226} ${fx+140} ${Y-160} ${fx+226} ${Y-122}C${fx+270} ${Y-96} ${fx+280} ${Y-40} ${fx+262} ${Y-30}Z`,c);box(fx-196,Y-34,476,40,MAN,18);for(let j=0;j<4;j++){box(fx+10+j*38,Y-206+j*20,14,58,KEM,7)}oval(fx-90,Y-190,46,20,lite(c,.4),-.6);
    // hộc trả tiền ở gót
    box(fx-150,Y-122,112,66,MAN2,16)});
  const w=clamp((f)/.5),fx=F[n%2?0:1][0],Yx=y-20-88;xn(fx-94,Yx,27,f>.62?2:3,f>.62?0:1,.1*sin(s.t*20),1,1);{const q=f/.6;if(q<1){const mv=F[n%2?1:0];xn(mv[0]-94,y-108+mv[1]*3.6,27,3,1,.2*sin(s.t*9),1,1)}else{const mv=F[n%2?1:0];xn(mv[0]-94-(f-.6)*500,y-108-240*sin((f-.6)*4)+(f-.6)*300,27,2,0,f*9,1,1)}}
  if(f>.72)shock((n+2)*L,y-20,(f-.72)/.62,{r:420,c:KEM,dur:.5,w:16});
  done();
  // thước đo giữa hai dấu chân
  if(do_>0){g.save();fade(do_);const x0=960-L/2,yy=968;box(x0-30,yy-40,L+60,92,KEM,14);for(let i=0;i<=16;i++)line(x0+i*L/16,yy-38,x0+i*L/16,yy-38+(i%2?18:32),SAN2,5);text(960,yy+18,'8 nm',50,{c:SAN2,w:900});g.restore()}
  xu(1690,300+10*sin(s.t*2),.95,{look:[-.7,.8],smile:.5,open:.3*abs(sin(s.t*7)),mood:.3,lh:[-130,30],chan:1,pose:'sit',seed:9});box(1560,390,380,26,DONG2,12);box(1560,384,380,22,DONG,12);line(1900,384,1980,220,MAN2,8);vignette(.3,'#052a38')},
'cong-bom'(s){const o1=s.hit('Three sodium out'),i1=s.hit('two potassium in'),c1=s.hit('one coin'),xx=lerp(960,900,s.on('one coin',.7,.3,inOut)),kk=lerp(1.0,1.18,s.on('one coin',.7,.3,inOut));camera(xx,lerp(540,520,s.p),kk);
  // trái: chợ; phải: biển ngoài thành
  box(-200,-200,1260,1600,vgrad(0,1080,'#127a80','#2fb7a0','#ffcf96'));g.save();g.beginPath();g.rect(-200,-200,1200,1600);g.clip();phoXa(500,740,{c1:'#ef9f7a',c2:'#1b8a8c'});datCho(900);day(-100,60,900,20,160,MAN2,6,8);quay(190,930,.95,{c1:'#ffb03a',seed:4});g.restore();
  box(960,-200,1300,1600,vgrad(0,1080,'#1c2f7e','#3551b4','#2a2470'));g.save();g.beginPath();g.rect(960,-200,1300,1600);g.clip();for(let i=0;i<5;i++)curve(960,150+i*200,1400,90+i*200+30*sin(s.t+i),2100,170+i*200,'#6f8af022',44);bubbles(16,{x0:1000,w:900,c:'#a8c0ff'});for(let i=0;i<13;i++){const x=1330+rand(i)*560+20*sin(s.t*.8+i),y=80+rand(i+3)*930+16*sin(s.t+i*2);ion(x,y,24+10*rand(i+8),i%6?'Na':'K',0)}hills(1010,'#1a1a58',{amp:30,seed:5,n:9});g.restore();
  // tường màng dựng đứng
  g.save();g.translate(960,0);g.rotate(PI/2);mang(0,104,{c:SAN,c2:SAN2,x0:-140,x1:1240,r:25,ho:[[270,850]]});g.restore();
  // bóng muối
  const nem=(k,q)=>{const u=clamp(q/.55);return[lerp(1140,1530+k*92,outCubic(u)),lerp(520,240+k*190,u)-170*sin(u*PI)+14*sin(s.t+k)]},A=o1+.25;
  const tr=k=>A-k*.42;const rh=o1>-.6&&o1<1.35?[1290+60*cos(o1*7.4),430-90*sin(o1*7.4)]:i1>-.3&&i1<1.1?[lerp(1500,1220,clamp((i1)/.8)),430]:[1300,470],lh=o1<-.05?[680,600]:c1>-.4?[650,620+8*sin(s.t*6)]:i1>.4&&c1<-.4?[660,560]:[700,540];
  bacBom(960,636,.72,o1>-.3&&o1<1.4?1:i1>0&&i1<1.4?-1:0,{look:c1>-.4?[-.9,.5]:o1>-.4&&i1<0?[.9,-.1]:i1>=0?[.6,.2]:[-.6,.2],open:c1>-.2?.5:.1,mood:c1>-.4?0:-.5,lh,rh});
  for(let k=0;k<3;k++){const q=tr(k);if(q<0)ion(380+k*120,810-(k%2)*30-8*abs(sin(s.t*5+k)),54,'Na');else{const p=nem(k,q);ion(p[0],p[1],54,'Na',q>.55?1:0)}}
  for(let k=0;k<2;k++){const q=i1+.1-k*.4,u=inOut(clamp(q/.8));if(q>0)ion(lerp(1500+k*80,640+k*112,u),lerp(620+k*130,905-34*k,u)-(u>0&&u<1?120*sin(u*PI):0),58,'K');else if(o1>.9)ion(1500+k*80+10*sin(s.t*2),620+k*130,58,'K')}
  // đồng xu tới trả tiền
  const den=s.on('That will be',.6,.2,outCubic);xu(lerp(140,440,den),700,1.12,{pose:den>0&&den<1?'run':'stand',look:[.9,-.4],mood:c1>0?1:.3,open:c1>0?.4:.1,smile:c1>0?-.1:.6,rh:c1>-.3?[150,-10]:undefined,seed:4,bong:true});
  done();if(o1>0&&i1<.1)tag(1500,120,'3',{size:96,p:clamp(o1*3),b:'#d9661c'});if(i1>.1&&c1<.4)tag(420,150,'2',{size:96,p:clamp((i1-.1)*3),b:'#5a3fd0'});vignette(.2,'#0a1a3a')},
'nam-khong'(s){const q=s.hit('swallow'),z=s.on('these gates',.9,.3,inOut);camera(lerp(960,900,z),lerp(540,560,z),lerp(1,1.42,z),lerp(-.06,-.02,z)+.01*sin(s.t*.6));
  // phòng khách nhìn từ trần
  bg('#d98a5c');for(let i=0;i<13;i++){box(-300,-120+i*110,2500,104,i%2?'#e09a68':'#d48453');for(let j=0;j<4;j++)line(-200+j*640+(i%2)*300,-120+i*110,-200+j*640+(i%2)*300,-16+i*110,'#b86a42',5)}
  at(980,590,.05);box(-760,-420,1520,840,SAN3,40);box(-740,-404,1480,808,'#a83e5e',36);box(-690,-354,1380,708,SAN,30);for(let i=0;i<12;i++)for(const d of[-1,1])poly([[-660+i*115,d*330],[-602+i*115,d*280],[-544+i*115,d*330]],VANG);done();
  // ghế dài
  at(940,560,-.04);softShadow(20,40,760,330,.3);box(-720,-250,1440,500,NGOC3,90);box(-712,-262,1424,480,NGOC,86);box(-600,-150,1210,330,'#35cdb0',50);line(0,-150,0,180,NGOC2,8);box(-690,-240,130,440,NGOC2,60);box(560,-240,130,440,NGOC2,60);box(-560,-134,260,300,'#ffcf6a',46);box(-548,-126,236,276,VANG,40);
  // người nằm, nhìn từ trên
  const tho=1+.012*sin(s.t*2.2),lg='#5a49c8',ao='#fff0cf',da='#c9805a';limb(140,-20,500,-70,190,190,-1,lg,96);limb(140,70,520,86,190,200,1,'#7a6cf0',96);oval(560,-74,60,38,KEM,.3);oval(584,92,60,38,KEM,-.2);limb(-150,-60,-40,-206,120,120,1,da,54);limb(-140,100,20,190,120,130,-1,da,54);dot(-34,-210,32,da);dot(26,190,32,da);g.save();g.translate(0,16);g.scale(tho,tho);path('M-230-96C-120-150 80-136 190-104C230-60 230 70 190 116C70 144-120 156-230 104C-262 60-262-50-230-96Z',ao);path('M-230 60C-120 110 80 100 200 66C196 90 196 104 190 116C70 144-120 156-230 104Z','#e2c79a');g.restore();
  oval(-380,10,150,136,MAN);oval(-366,14,110,104,da);path('M-500-40C-470-150-330-150-276-60C-330-90-420-90-470 0Z',MAN);for(const d of[-1,1]){curve(-330,14+d*42-14,-318,14+d*42,-330,14+d*42+14,MAN2,7)}curve(-296,-2,-282,14,-296,30,MAN2,6);
  // đường xu trong người
  const D=[[-250,14],[-80,20],[120,8],[330,-30],[470,-60]];g.beginPath();D.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));pen('#ff9c8655',74);g.beginPath();g.moveTo(140,40);g.lineTo(340,86);g.lineTo(480,88);pen('#ff9c8655',60);
  for(let i=0;i<20;i++){const p=frac(i/20+s.t*.11)*4,k=min(3,floor(p)),f=p-k,x=lerp(D[k][0],D[k+1][0],f),y=lerp(D[k][1],D[k+1][1],f);xn(x,y,22,3,1,.3*sin(s.t*5+i),1,1)}for(let i=0;i<9;i++){const p=frac(i/9+s.t*.12);xn(lerp(140,480,p),lerp(40,92,p),20,3,1,.3*sin(s.t*5+i),1,1)}done();
  // bàn nhỏ, sách, mèo
  dot(1660,220,150,DONG2);dot(1654,212,144,DONG);dot(1620,190,44,KEM);dot(1620,190,34,'#7a3f22');at(1720,260,.4);box(-50,-36,100,72,SAN2,6);box(-44,-30,88,60,KEM,4);done();at(300,920,-.3+.03*sin(s.t*2));oval(0,0,120,86,'#3a2a5a');oval(-90,-40,56,50,'#3a2a5a');poly([[-130,-70],[-124,-116],[-96,-84]],'#3a2a5a');poly([[-76,-84],[-52,-116],[-50,-66]],'#3a2a5a');curve(80,40,170,60,150,-50+10*sin(s.t*3),'#3a2a5a',26);for(let i=0;i<3;i++)curve(-20+i*34,-60,-10+i*34,-20,-20+i*34,20,'#54407c',10);done();
  // kính phóng: cứ bốn đồng thì một đồng vào miệng cổng
  if(z>0){const R=236*outBack(clamp(z*1.2)),X=930,Y=560;dot(X+8,Y+14,R+26,'#2a0a3555');dot(X,Y,R+22,MAN);dot(X,Y,R+8,VANG);clip(()=>g.arc(X,Y,R,0,TAU),()=>{g.fillStyle=vgrad(Y-240,Y+240,'#0c5a6e','#27a99a');g.fillRect(X-300,Y-300,600,600);g.save();g.translate(X+0,Y+150);mang(0,44,{c:SAN,c2:SAN2,x0:-300,x1:300,r:15,ho:[[40,170]]});g.restore();const nh=frac(s.t*.9),mo=nh<.5?sin(nh*2*PI):0;at(X+105,Y+150,0,.23);path('M-230-300C-260 0-250 230-140 240H140C250 230 260 0 230-300Z','#c2561c');path('M-236-310C-256 0-240 214-140 224H120C220 214 236 0 220-310Z','#ff9a3d');oval(0,-310,228,74+46*mo,MAN2);oval(0,-300,190,50+40*mo,SAN2);eyes(0,-120,52,{gap:2.6,look:[0,-1]});mouth(0,0,100,{smile:.8});done();
      for(let i=0;i<5;i++){const u=(i+frac(s.t*.9/4))/4,k=((i-floor(s.t*.9/4))%4+4)%4===0,x=X-290+u*560,y=Y-40+8*sin(s.t*5+i),vao=k?clamp((x-(X+40))/90):0;xn(lerp(x,X+105,vao),y+vao*150,40*(1-.6*vao),3,k&&vao>.7?0:1,.15*sin(s.t*6+i),1,1)}});ring(X,Y,R+8,DONG2,5)}
  done();if(q>0)tag(1500,890,'≈ 1/4',{size:92,p:clamp(q*2.4),b:SAN2,r:-.04});vignette(.25,'#3a1030')},
'den-luot'(s){const h=s.hit('one bead'),d=s.hit('changes shape'),b=s.hit('flies out'),m=inOut(clamp((d+.1)/.75)),bay=max(0,b+.05);const sh=shake(d>0&&d<.5?14:0);camera(lerp(930,1040,m)+sh[0],540+sh[1],lerp(1.12,1,m),lerp(0,.03,m));
  // trong lòng cổng: trái là chợ, phải là biển ngoài
  bg('#b84f1e');box(-400,-300,1100,1700,hgrad(-300,500,'#8ff0d2','#1b9a92'));clip(()=>g.rect(-400,-300,1100,1700),()=>phoXa(400,840,{c1:'#ffc28f',c2:'#2aa79c'}));for(let i=0;i<9;i++)for(let j=0;j<8;j++){dot(740+i*66+(j%2)*33,150+j*96,46,(i+j)%2?'#c95a22':'#bd5320');dot(730+i*66+(j%2)*33,140+j*96,20,'#d96a2c')}box(1240,-300,1200,1700,hgrad(1240,1920,'#24308a','#4d6fdc'));for(let i=0;i<8;i++)ion(1560+rand(i)*400,60+i*140+14*sin(s.t+i),26+10*rand(i+3),i%4?'Na':'K',0);
  for(const x of[700,1240]){for(let j=0;j<9;j++)dot(x+22*sin(j*1.9),130+j*100,84,'#a8431c');for(let j=0;j<9;j++)dot(x-8+22*sin(j*1.9),124+j*100,68,j%2?'#e0722f':'#d0622a')}
  // hai vách
  const vach=(x,r,d,c)=>{at(x,540,r);const f=d>0?1:-1;path(`M${-190*f}-760C${-70*f}-520 ${-230*f}-330 ${-96*f}-150C${-30*f}-40 ${-150*f} 120 ${-90*f} 260C${-40*f} 440 ${-190*f} 560 ${-150*f} 800H${340*f}V-760Z`,dark(c,.35));path(`M${-150*f}-760C${-36*f}-520 ${-196*f}-330 ${-62*f}-150C${4*f}-40 ${-116*f} 120 ${-56*f} 260C${-6*f} 440 ${-156*f} 560 ${-116*f} 800H${340*f}V-760Z`,c);for(let i=0;i<9;i++)dot(f*(60+130*rand(i)),-620+i*150,26+26*rand(i+4),alpha(lite(c,.3),.5));done()};
  // vách trái khép dần, vách phải mở dần
  const lx=lerp(210,560,m),rx=lerp(1330,1640,m);
  box(-400,850,2900,700,'#a8431c');for(let i=0;i<13;i++)dot(60+i*160,872,92,i%2?'#e0722f':'#d0622a');for(let i=0;i<13;i++)dot(40+i*160,846,40,'#ffb072');
  box(-400,-500,2900,640,'#a8431c');for(let i=0;i<13;i++)dot(60+i*160,136,82,i%2?'#d0622a':'#e0722f');
  // xu trong khe + ba quả bóng muối
  for(let k=0;k<3;k++){const q=bay-(2-k)*.16,u=q>0?q:0;ion(1010+k*138+u*1500*(1+.1*k),(k%2?640:740)-u*(420-k*220),78,'Na',u>.02?0:1)}
  const X=760,Y=640+(h>0?6*sin(s.t*30)*exp(-h*3):0),het=h>0;xu(X,Y,1.45,{b:het?2:3,sh:1-.9*clamp(h/.4),look:h<-.6?[-.6,.1]:h<.7?[.1,-1]:[.9,-.2],mood:1,open:h>-.2&&h<.7?.9:het?0:.15,smile:het?-.6:.1,lh:[-128,-20],rh:[126,-10],seed:3,t:s.t});
  const hx=hatXu(2,{t:s.t,seed:3}),px=X+hx[0]*1.45,py=Y+hx[1]*1.45,v=clamp((h+.8)/.7),l=het?outCubic(h/.7):0;if(het&&l<1){glow(px,py-l*400,130,VANG,.7);dot(px,py-l*400,43,SAN);shine(px,py-l*400,42,.8)}if(h>-.8&&l<1)tayEn(lerp(px+40,px,v),lerp(py-620,py,outCubic(v))-l*400,.72,-PI/2+.06,{mo:het?.5:lerp(1.1,.55,v),c:'#ff9a3d'});burst(px,py,h,{n:20,r:320,size:18,dur:.6,c:[VANG,KEM]});
  vach(lx,lerp(.0,.26,m),-1,'#1cae98');vach(rx+90,lerp(-.24,.12,m),1,'#ffa04d');if(bay>0)speedLines({n:20,a:.3*clamp(1.4-bay),sp:-3});
  done();vignette(.4,'#2a0a18')},
'thanh-rac'(s){const n1=s.hit('No shine'),r=s.hit('garbage'),ch=s.t;const xa=s.on('One minute',1.0,.35,inOut),rc=s.on('already garbage',.8,.2,inOut);camera(lerp(lerp(1360,960,xa),1180,rc),lerp(lerp(700,540,xa),720,rc),lerp(lerp(2.0,1.0,xa),1.42,rc),lerp(lerp(.05,0,xa),-.06,rc));
  bg('#1d3f5a','#3d7480','#c98f7c');phoXa(900,560,{c1:'#7a6f8c',c2:'#33566e',a:.9});for(let i=0;i<4;i++)denLong(300+i*460,70+26*(i%2),24,VANG,.8);
  // tường màng bên phải, nhìn sát đất
  g.save();g.translate(1720,0);g.rotate(PI/2);mang(0,150,{c:'#c44a5c',c2:SAN3,x0:-140,x1:1000,r:38});g.restore();box(1870,-100,200,1300,'#141b4a');
  // dân và xu mới đi ngang phía sau
  for(let i=0;i<7;i++){const x=frac(i/7+s.t*.055*(i%2?1:-1)+.02*i)*2200-150;i%3?xu(x,640,.72,{pose:'run',dir:i%2?1:-1,look:[.6,.1],smile:.9,seed:i,t:s.t+i*.3}):dan(i,x,775,1,{di:1,dir:i%2?1:-1,look:[.5,0]})}
  datCho(790,{c:'#3a5f70',c2:'#1a2b48'});
  // rác: vỏ hộp, hạt rơi, giấy nhàu
  for(let i=0;i<9;i++){const x=1080+i*78+20*rand(i),y=930+34*rand(i+3);i%3===0?(at(x,y,rand(i)*2),box(-34,-26,68,52,'#8a7a5a',8),box(-34,-26,68,16,'#b09c72',6),done()):i%3===1?poly(Array.from({length:8},(_,k)=>[x+cos(k*.785)*(26+14*rand(k+i)),y+sin(k*.785)*(22+10*rand(k+i*2))]),'#d9cdb0'):xn(x,y,34,2,0,rand(i)*5,1,1)}
  // đồng xu xỉn ngồi bệt
  const X=1330,Y=745;softShadow(X+20,Y+190,220,26,.5);xu(X,Y+36+3*sin(s.t*2),1.75,{b:2,sh:0,pose:'sit',look:r>-.1?[-.9,-.1]:n1>0?[.2,.8]:[-.4,-.6],lid:r>-.1?0:.4,mood:1,smile:-.5,open:r>-.1?.5:s.t<4?.2*abs(sin(s.t*6)):0,lh:[-90,100],rh:n1>0&&r<0?[60,30]:[96,104],seed:2});
  // chổi khổng lồ quét tới
  const q=clamp((r+1.5)/1.5),cx=lerp(-420,960,inOut(q))+(r>0?26*sin(r*9)*exp(-r):0);at(cx,1010,.26-.12*sin(q*PI*2));box(-26,-1100,52,900,DONG2,22);box(-26,-1100,34,900,'#d9793a',18);path('M-150-230H150L230 40Q0 90-230 40Z',SAN2);path('M-150-236H140L200 24Q0 66-226 26Z',SAN);for(let i=0;i<11;i++)curve(-128+i*25,-220,-150+i*31,-90,-206+i*41,26,i%2?SAN2:SAN4,9);box(-164,-264,328,50,VANG,18);done();puff(cx+260,1000,r+.1,{n:10,r:220,c:'#c9b8a0',dur:1.1});if(q>0&&q<1)puff(cx+240,1010,frac(s.t*1.6)*1.1,{n:7,r:150,c:'#b5a894',dur:1.1});
  for(let i=0;i<4;i++){const u=frac(i/4+s.t*.3);g.save();fade(.5*sin(u*PI));curve(X-60+i*50,Y-240-u*70,X-44+i*50,Y-260-u*70,X-60+i*50,Y-290-u*70,'#b9d8c8',7);g.restore()}
  done();cayBui(80,1150,.8,'#173a55');vignette(.42,'#0a1330')},
});

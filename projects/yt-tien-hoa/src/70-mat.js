// ===== CHƯƠNG 7: con mắt lớn dần từ một đốm; kho giấy và cú lật =====
// lát cắt lớp da: k = độ cong thành chén (0 phẳng .. 1 chén sâu), kin = miệng khép lại (0..1), sang(u) = độ sáng từng tế bào u -1..1
const vong=(u,k,kin)=>{const a=PI/2+u*lerp(.001,lerp(1.25,2.62,kin),k),R=lerp(4000,360,pow(k,.35));if(k<.02)return[960+u*330,640,-PI/2];const L=330,ang=u*lerp(0,lerp(1.35,2.66,kin),k),r=L/max(.08,lerp(.0,lerp(1.35,2.66,kin),k))*lerp(1,lerp(1,1.42,kin),k);return[960+sin(ang)*r,640+r*0+(-1+cos(ang))*r*1+lerp(0,lerp(230,250,kin),k),-PI/2-ang]};
function lopDa(k,kin,sang,o={}){const {t=T}=o;const N=17,E=vong(-1,k,kin),F=vong(1,k,kin);
  // mô phía dưới, da hai bên
  g.beginPath();const nang=k*kin,mep=(e,u)=>{const x0=e<0?-300:2220,P0=[x0,640],P1=[960+e*430,650],P2=[960+e*lerp(420,330,nang),640-190*nang],P3=e<0?[E[0]-20,E[1]-10]:[F[0]+20,F[1]-10],q=1-u;return[0,1].map(i=>q*q*q*P0[i]+3*q*q*u*P1[i]+3*q*u*u*P2[i]+u*u*u*P3[i])};g.moveTo(-300,1400);for(let i=0;i<=30;i++)g.lineTo(...mep(-1,i/30));for(let i=0;i<=40;i++){const p=vong(-1+i/20,k,kin);g.lineTo(p[0]-cos(p[2])*-6,p[1])}for(let i=30;i>=0;i--)g.lineTo(...mep(1,i/30));g.lineTo(2220,1400);g.closePath();fill(vgrad(520,1080,'#ff9a8a','#e0607a','#a83a6a'));
  g.save();fade(.35);for(let i=0;i<26;i++){const x=-60+2050*rand(i),y=760+300*rand(i+5);if(hypot(x-960,y-740)<430)continue;dot(x,y,22+24*rand(i+2),i%2?'#ffb8a8':'#c94a6a')}g.restore();
  const vien=e=>{const L=[];for(let i=0;i<=60;i++)L.push(mep(e,i/60));let d=46;for(let i=1;i<=60;i++){const a=L[i-1],b=L[i];d+=hypot(b[0]-a[0],b[1]-a[1]);if(d<88)continue;d=0;at(b[0],b[1]+10,atan2(b[1]-a[1],b[0]-a[0])+(e>0?PI:0));box(-43,-26,84,44,round(b[0]/88)%2?'#ffd0b8':'#ffc0a8',18);dot(-6,-6,9,'#e88a8a');done()}};vien(-1);vien(1);
  // tế bào cảm sáng: tím, sáng lên thì vàng
  for(let i=0;i<N;i++){const u=-1+2*i/(N-1),p=vong(u,k,kin),v=clamp(sang(u));at(p[0],p[1],p[2]+PI/2);if(v>.4)glow(0,-10,70,'#fff0a0',.5*v);box(-21,-12,42,92,mix('#4a1f7a','#ffcf3a',v),16);box(-21,-12,42,24,mix('#7a3fb0','#fff3b0',v),12);dot(0,50,9,mix('#2a1048','#d9862a',v));curve(0,80,8*sin(i+t),118,0,150,'#ffe07a',5);done()}}
// ảnh con cá in ngược trên đáy mắt
function anhCa(x,y,s,a,c){g.save();fade(a);at(x,y,PI,s);path('M-92 0C-50-48 30-44 62 0C30 44-50 48-92 0Z',c);poly([[52,0],[104,-36],[90,0],[104,36]],c);dot(-56,-8,8,'#fff6df');done();g.restore()}
function saoBien(x,y,s,r=0){at(x,y,r,s);g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-PI/2,q=i%2?58:190,b=a+PI/10;i?g.quadraticCurveTo(cos(a-PI/10)*(i%2?120:70)*1.0,sin(a-PI/10)*(i%2?120:70),cos(a)*q,sin(a)*q):g.moveTo(cos(a)*q,sin(a)*q)}g.closePath();g.lineJoin='round';pen('#ff8a4a',46);fill('#ff8a4a');for(let i=0;i<5;i++){const a=i/5*TAU-PI/2;for(let j=1;j<5;j++)dot(cos(a)*j*36,sin(a)*j*36,9-j,'#ffd0a0');dot(cos(a)*192,sin(a)*192,13,'#a8253a')}done()}
function anhVu(x,y,s){at(x,y,0,s);for(let i=0;i<7;i++){const q=[[-90,40+i*8],[-160,50+i*16],[-220+10*sin(T*2+i),30+i*26]];dai(duong(q,6),u=>13*(1-u)+3,i%2?'#ffb8a0':'#f09a8a')}path('M-110 60C-150-40-60-170 60-160C190-150 220 10 140 100C70 170-60 160-110 60Z','#fff0dc');for(let i=0;i<7;i++){const a=-2.5+i*.52;path(`M${40+cos(a)*30} ${-20+sin(a)*30}L${50+cos(a)*165} ${-20+sin(a)*150}L${50+cos(a+.24)*165} ${-20+sin(a+.24)*150}Z`,'#c9603f')}ring(44,-14,46,'#d9a88a',9);path('M-116 70C-140 0-110-60-60-70C-40 0-50 70-70 110C-90 112-108 96-116 70Z','#f0a890');dot(-88,12,26,'#fff0dc');dot(-88,12,10,'#1b0b3a');done()}
function sanDep(x,y,s){at(x,y,0,s);const q=duong([[-20,-150],[0,-70],[24*sin(T*2),20],[24*sin(T*2+1),110],[30*sin(T*2+2),190]],8);dai(q,u=>64*sin(PI*clamp(.18+.8*u)),'#7a5a8a');dai(q,u=>14,'#a88ab8');path('M-92-150C-60-210 20-210 52-150C20-110-60-110-92-150Z','#7a5a8a');for(const d of[-1,1]){oval(-20+d*28,-158,15,18,'#fff');dot(-20+d*24,-154,9,'#1b0b3a')}done()}
// BẠCH TUỘC. tay8 = hàm (i) trả về điểm cuối tay
function bachTuoc(x,y,s,o={}){const {t=T,c='#e8604a',look=[.4,0],lid=.15,tay8}=o;at(x,y,0,s);for(let i=0;i<8;i++){const d=i<4?-1:1,k=i%4,e=tay8?tay8(i):[d*(150+k*95),150-10*k+30*sin(t*1.6+i)];const q=duong([[d*(18+k*18),40],[d*(70+k*46),110+14*sin(t*1.4+i)],[lerp(d*(70+k*46),e[0],.55),e[1]+46],e],8);dai(q,u=>30*(1-u*.72),k%2?dark(c,.14):c);for(let j=2;j<9;j++){const p=doan(q,j/10);dot(p[0],p[1]+10*(1-j/10),6*(1-j/14),'#ffc9b0')}}
  path('M-120 60C-150-10-190-120-120-210C-60-280 80-280 130-200C190-110 140-10 116 60C60 110-70 110-120 60Z',c);path('M40-250C120-240 190-110 116 60C90 84 50 96 14 98C90 10 110-140 40-250Z',dark(c,.15));oval(-60,-190,40,22,lite(c,.35),-.5);for(let i=0;i<7;i++)oval(-90+i*30,-120-30*sin(i*2),12,8,dark(c,.2));
  for(const d of[-1,1]){at(d*62,-10);oval(0,0,46,42,dark(c,.12));clip(()=>g.ellipse(0,0,36,32,0,0,TAU),()=>{dot(0,0,40,'#ffe9a0');const bl=blink(t,.5);oval(look[0]*11,3+look[1]*9,23,14,'#1b0b3a');dot(look[0]*11-9,-2+look[1]*9,5,'#fff');box(-50,-50,100,18+64*bl+30*lid,dark(c,.12))});done()}done()}
// dãy kệ hồ sơ theo phối cảnh, sâu hun hút. sau = trôi vào trong
function khoGiay(sau,den=.25){bg('#1a0b34','#2a1450','#140826');const vx=960,vy=430;for(let i=13;i>=0;i--){const d=i+1-frac(sau),k=1/(d*.34+.12),id=i+floor(sau),tt=clamp(1.15-d/13);if(k>5)continue;for(const e of[-1,1]){const x0=vx+e*330*k,x1=vx+e*330/((d+.82)*.34+.12),k2=1/((d+.82)*.34+.12),Y=(q,kk)=>vy+q*kk;const c=mix('#1a0b34',(id+(e>0?1:0))%2?'#6a3a8a':'#5a2f7a',tt);poly([[x0,Y(-700,k)],[x1,Y(-700,k2)],[x1,Y(260,k2)],[x0,Y(260,k)]],c);
      for(let r=0;r<8;r++){const a=-680+r*118;poly([[x0,Y(a,k)],[x1,Y(a,k2)],[x1,Y(a+12,k2)],[x0,Y(a+12,k)]],mix('#0f0624','#2a1450',tt));for(let q=0;q<4;q++){const u0=(q+.12)/4,u1=(q+.86)/4,h=50+40*rand(id*7+r*3+q+(e>0?50:0)),K=u=>1/((d+.82*u)*.34+.12),X=u=>vx+e*330*K(u);poly([[X(u0),Y(a+118-h,K(u0))],[X(u1),Y(a+118-h,K(u1))],[X(u1),Y(a+118,K(u1))],[X(u0),Y(a+118,K(u0))]],mix('#1a0b34',['#e8d8b0','#c9b8e8','#ffb27a','#b8d8a0'][(id+r+q+20)%4],tt*(.35+den)))}}}}
  path('M-400 1500L900 480H1020L2320 1500Z',vgrad(480,1080,'#2a1450','#4a2a70'));for(let i=0;i<12;i++){const d=i+1-frac(sau),k=1/(d*.34+.12);line(960-330*k,430+262*k,960+330*k,430+262*k,'#ffffff10',4*k)}}
KZ.enter({'mat-dau-tien':{type:'wipe',dir:'up',len:.7},'tim-kiet-tac':{type:'iris',x:960,y:420,len:.7}});
KZ.film({
'mat-dau-tien'(s){const t=s.t,B=s.on('Bend it into',1.1,.2,inOut),w=s.hit('where the light'),pt=clamp((s.hit('light from dark')+1.5)/2.4);
  bg('#7fe0e0','#4fb0c8','#ffb8a0');lightShafts({n:6,c:'#fffbe0',a:.22,h:900});camera(960,lerp(540,600,B),lerp(1.02,1.18,B)+.02*sin(t*.5));
  // đèn mặt trời chạy từ trái sang phải khi đã thành chén
  const A=w>-1.6?sin((w+1.6)*1.5-.9)*1.0:-.75*B,sx=960+A*720,sy=140+110*abs(A);sun(sx,sy,76,{halo:2});bubbles(14,{c:'#ffffff',a:.5});
  const px=lerp(-900,2700,pt),bong=(u)=>{const x=960+u*330;return smooth((abs(x-px)-330)/140)};
  if(B>.2){g.save();fade(.26*B);const d1=[960-A*250-90,900],d2=[960-A*250+130,900];poly([[sx-40,sy],[sx+40,sy],d2,d1],'#fff6b0');g.restore()}
  lopDa(B,0,u=>B<.05?bong(u):lerp(1,smooth((-u*sign(A)*abs(A)*1.5+.42)/.5)*(.35+.65),B));
  // con cá săn mồi lướt qua, chỉ là một mảng tối
  if(pt>0&&pt<1){at(px,330,0,3.4,2.6);path('M150 0C100-60 0-66-90-24L-150-60L-136 0L-150 60L-90 24C0 66 100 60 150 0Z','#2a1a5e');poly([[-10,-52],[-50,-96],[-60,-40]],'#2a1a5e');eye(96,-12,10,{look:[.4,.6]});done()}
  // đèn báo: chỉ sáng/tối, rồi thành mũi tên chỉ hướng
  const v=B<.05?bong(0):1;if(B<.5){g.save();fade(1-B*2);at(1560,900,0,1);dot(5,9,96,'#0d052444');dot(0,0,92,'#fff6df');dot(0,0,70,mix('#2a1450','#ffd23a',v));if(v>.5)for(let i=0;i<8;i++){const a=i/8*TAU;line(cos(a)*78,sin(a)*78,cos(a)*90,sin(a)*90,'#ff9a3a',8)}done();g.restore()}else{g.save();fade(B*2-1);at(1560,900,0,1);dot(5,9,96,'#0d052444');dot(0,0,92,'#fff6df');const a=atan2(sy-740,sx-960);arrow(-cos(a)*52,-sin(a)*52,cos(a)*62,sin(a)*62,'#d9552f',20);done();g.restore()}
  done();vignette(.2,'#5a1a3a')},
'mat-co-hinh'(s){const t=s.t,A=s.on('Make the opening',1.3,.0,inOut),im=s.on('a blurry',.8,.25),L=s.hit('Add a clear lens'),sh=smooth((s.hit('it turns sharp')+.25)/.6),C=s.hit('Animals with');
  if(C<.1){bg('#7fe0e0','#4fb0c8','#ffb8a0');lightShafts({n:6,c:'#fffbe0',a:.2,h:900});camera(lerp(960,960,A),lerp(640,560,A),lerp(1.18,1.02,A)+.02*s.p);bubbles(12,{c:'#ffffff',a:.5});
    // con cá bơi trước mắt
    const fx=960+230*sin(t*.9),fy=190;at(fx,fy,0,1.35);path('M-92 0C-50-48 30-44 62 0C30 44-50 48-92 0Z','#ff7a3c');poly([[52,0],[104,-36],[90,0],[104,36]],'#d9552f');path('M-20-36Q0-66 34-52L20-30Z','#d9552f');eye(-52,-8,14,{look:[-.3,.4]});done();
    const op=vong(-1,1,A),oq=vong(1,1,A),oy=op[1],D=vong(0,1,A)[1],ix=960-(fx-960)*.5,iy=D-34;
    lopDa(1,A,u=>{const v=vong(u,1,A);return lerp(.45,.12+.75*exp(-pow((v[0]-ix)/90,2))*(abs(u)<.75?1:0),im)});
    if(im>0){g.save();fade(im*.35);poly([[fx-110,fy+30],[fx+110,fy+30],[ix-80,iy],[ix+80,iy]],'#fff6b0');g.restore();const bl=1-sh;for(let i=0;i<(bl>.05?9:1);i++){const a=i/9*TAU,q=46*bl;anhCa(ix+cos(a)*q,iy-34+sin(a)*q*.6,1.0+.12*bl*sin(i),im*(bl>.05?lerp(.2,1,1-bl*.92):1),'#d9552f')}}
    if(L>-.1){const k=outBack((L+.1)/.45);at(960,oy+30,0,k);path('M-120 0Q0-84 120 0Q0 84-120 0Z','#c9f6ffcc');path('M-120 0Q0-84 120 0Q0-46-120 0Z','#ffffffcc');curve(-120,0,0,-84,120,0,'#ffffff',7);curve(-120,0,0,84,120,0,'#8fd0e8',7);done();if(L>.1&&L<.8)spark(1010,oy+6,46*sin((L-.1)/.7*PI),'#ffffff',t)}
    done()}
  if(C>=.1)bg('#1a0b34');if(C>-.35){const N0=[
     cx=>{bg('#ffd98a','#f0a86a','#c9784a');for(let i=0;i<14;i++)oval(cx-240+500*rand(i),200+800*rand(i+4),40,10,'#ffffff33');saoBien(cx,560,1.05,.1*sin(t))},
     cx=>{bg('#8fdcc0','#3f9a8a','#1f5a6a');rong(cx-150,1120,1.4,'#2f7a5a',1);rong(cx+150,1120,1.2,'#2f7a5a',2);sanDep(cx+10,540,1.35)},
     cx=>{bg('#3a6ab8','#1f3f8a','#101f5a');bubbles(12,{x0:cx-240,w:480,c:'#c9e8ff'});anhVu(cx+20,540+16*sin(t*1.5),1.02)},
     cx=>{bg('#ff9ab0','#c9508a','#5b2a7a');rong(cx-170,1120,1.3,'#8a3a7a',1);bachTuoc(cx,600+10*sin(t*2),.82,{tay8:i=>{const d=i<4?-1:1,k=i%4;return[d*(60+k*52),250+40*sin(t*1.6+i)-20*k]}})}];
    split(4,N0,{p:clamp((C+.35)/1.0),gap:14});
    // khoanh đúng chỗ con mắt: đốm, chén, lỗ, thấu kính
    [[240,361,46],[694,328,60],[1130,552,44],[1629,592,56]].forEach(([x,y,r],i)=>{const k=outBack(clamp((C-.75-i*.22)/.35));if(k>0)ring(x+(i===2?0:0),y+(i>1?14*sin(t*(i===2?1.5:2)):0),r*k*(1+.06*sin(t*6+i)),'#c9ff5a',10)})}
  vignette(.22,'#3a1a4a')},
'tim-kiet-tac'(s){const t=s.t,F=s.on('You take a flashlight',.9,.3,inOut),f=s.hit('You take a flashlight');
  if(F<1){camera(960,lerp(470,540,t/3),lerp(1.0,1.12,t/4));khoGiay(t*.35,.35);for(const x of[960])for(let i=0;i<4;i++){const k=1/((i*2.4+1.2)*.34+.12);line(960,-300,960,430-330*k,'#0f0624',5*k);glow(960,430-310*k,130*k,'#ffc98a',.6);dot(960,430-318*k,16*k,'#ffe9b8')}
    // bạn đứng nhỏ xíu giữa kho
    folk(1,960,935,1.05,{look:[.2*sin(t*2),-.7],lh:[-54,-6],rh:[54,-6]});done()}
  if(F>0){g.save();fade(F);khoGiay(t*.9,.1);dim(.55,'#0a0418');
    // vệt đèn pin quét, tờ giấy trôi qua trong vệt sáng
    const bx=960+430*sin(f*1.7-.6),by=440+110*sin(f*2.3);g.save();g.beginPath();g.arc(bx,by,330,0,TAU);g.clip();khoGiay(t*.9,.65);g.restore();glow(bx,by,520,'#fff0b0',.38);ring(bx,by,330,'#fff6d033',14);for(let i=0;i<6;i++){const v=frac(t*.32+i/6),k=.3+2.2*v*v,x=960+(i%2?1:-1)*(120+90*rand(i))*k*2,y=430+(rand(i+4)-.6)*300*k;g.save();fade(clamp(v*5)*clamp((1-v)*5));giay(x,y,.36*k,.4*sin(t+i),['tl','ca','buom','nam','voi','tl'][i],{lem:1,ngon:.6+.3*i,bay:.8,c:mix('#8a6a98','#fff6df',clamp(1.3-hypot(x-bx,y-by)/420))});g.restore()}
    const hx=1330+90*sin(f*1.7-.6),hy=1000;poly([[hx-60,hy-120],[hx+20,hy-150],[bx+300,by+60],[bx-300,by+100]],'#fff6c01c');at(hx,hy,atan2(by-hy,bx-hx)*1+0,1.25);box(-40,-46,190,92,'#ff7a3c',20);path('M140-52L220-78V78L140 52Z','#d9552f');box(214,-80,22,160,'#fff6c8',8);tay(-30,10,0,1.35,{nam:.95,ao:'#ff7a3c'});done();g.restore()}
  vignette(.45,'#0a0418')},
'khong-co-to-nao'(s){const t=s.t,n0=s.hit('It is not here'),N=s.on('It was never',.6,.2,inOut),n=s.hit('never here'),D=s.on('The door never',.9,.35,inOut),one=s.hit('It asked one'),G=s.hit('Good enough');
  if(N<1){// lục từng ngăn: ngăn kéo bật ra, rỗng
    bg('#2a1450','#3a1e66','#1a0b34');camera(lerp(760,1160,smooth(t/2.6)),lerp(420,660,smooth(t/2.6)),1.22);for(let r=0;r<4;r++)for(let c=0;c<7;c++){const x=-60+c*330,y=-60+r*310,i=r*7+c,o=outBack(clamp((t+.35-((i*5)%28)*.085)/.3));box(x,y,310,290,'#4a2a78',14);box(x+12,y+12,286,266,'#1a0b34',10);if(o>0){box(x+20,y+70,270,190,'#0f0624',8);for(let j=0;j<(i%3);j++)giay(x+90+j*70,y+190,.36,.3*sin(i+j),['tl','ca','nam','buom'][(i+j)%4],{lem:1.2,ngon:.5+.4*j,bong:0})}at(x+155,y+145+72*o,0,1,1);box(-140,-120+118*o,280,240-92*o,'#8a5ab8',12);box(-140,-120+118*o,280,16,'#b08ad8',8);box(-46,-20+72*o,92,22,'#ffc93d',10);done()}
    const lx=lerp(300,1560,frac(t*.45)),ly=430+230*sin(t*1.9);g.save();dim(.35,'#0a0418');glow(lx,ly,430,'#fff0b0',.5);g.restore();done()}
  if(N>0&&D<1){g.save();fade(N);bg('#1a0b34','#2f1658','#120626');const dn=clamp(n/.5),k=n>0?1+.05*exp(-n*7):1.0;camera(960,540,lerp(1.25,1,N)*k);for(let i=0;i<9;i++)box(i*240-60,-100,6,1300,'#ffffff08');poly([[760,-80],[1160,-80],[1500,1100],[420,1100]],alpha('#fff0b0',.12));
    // khung vàng treo giữa kho, bên trong trống trơn, chỉ có bụi
    at(960,500,.012*sin(t*1.5),1);box(-400,-330,800,660,'#d9862a',22);box(-400,-330,800,26,'#ffe07a',14);box(-376,-306,752,612,'#ffc93d',16);box(-330,-260,660,520,'#a85f1f',10);box(-312,-242,624,484,'#2a1450',6);for(const[a,b]of[[-388,-318],[388,-318],[-388,318],[388,318]]){dot(a,b,44,'#ffc93d');dot(a,b,26,'#d9862a');dot(a-6,b-8,10,'#fff0b0')}clip(()=>g.rect(-312,-242,624,484),()=>{poly([[-312,242],[-60,-242],[60,-242],[-192,242]],'#ffffff10');line(-312,-242,-200,-170,'#ffffff55',3);line(-312,-170,-240,-242,'#ffffff55',3);for(let i=0;i<5;i++)curve(-312,-242+i*18,-270+i*8,-230+i*8,-312+i*18,-242,'#ffffff44',2);// con nhện nhỏ đu tơ
      const y=-120+60*sin(t*1.2);line(190,-242,190,y,'#ffffff77',3);dot(190,y+14,17,'#8a5ab8');for(const d of[-1,1])for(let i=0;i<3;i++)curve(190,y+14,190+d*30,y+i*12-10,190+d*36,y+24+i*10,'#8a5ab8',4);eyes(190,y+14,6,{gap:2.4,look:[-.5,.2]})});done();motes(50,{c:'#ffe9b8',r:5,a:.7});box(700,900,520,14,'#ffffff12',7);done();
    if(n>0&&n<.35)dim(.5*(1-n/.35),'#000000');g.restore()}
  if(D>0){g.save();fade(D);// quay lại: cửa sau, con dấu đóng lên từng tờ
    const z=smooth((one+.2)/1.0);bg('#2b1259','#4a2286','#5b2a86');camera(lerp(1180,960,z),540,lerp(1.18,1.0,z)+.03*bump(G,0,.05,.1,.4));for(let i=0;i<14;i++)box(-200+i*170,-100,4,1100,'#ffffff0c');box(-300,880,2600,500,'#2a1050');box(-300,868,2600,16,'#7a45b0');
    glow(1500,480,820,'#ffb45a',.55);box(1220,90,580,790,'#1a0a35',18);clip(()=>g.rect(1244,114,532,766),()=>{box(1244,114,532,766,vgrad(114,880,'#ffe08a','#ff9a4a','#e0503f'));sun(1510,420,80,{halo:1.8});hills(760,'#a83f4a',{amp:30,seed:5})});g.save();fade(.28);poly([[1244,880],[1776,880],[1500,1200],[300,1200]],'#ffc06a');g.restore();gio({n:12,c:'#ffe9b8',a:.5,sp:1.3,dir:-1,y0:200,y1:820,len:420});
    // băng giấy đi vào từ trái: tờ nào cũng lem, vẫn được đóng dấu
    const G0=s.at('Good enough'),buoc=.62,ph=(t-G0)/buoc,ip=max(-9,floor(ph)),fr=ph-floor(ph),go=ph<0?0:floor(ph)+smooth((fr-.45)/.5);box(-300,800,1700,30,'#7a45b0',12);for(let i=0;i<9;i++)dot(-60+i*180,842,24,'#3a1766');
    for(let i=-2;i<9;i++){const x=760-(i-go)*330;if(x<-250||x>1900)continue;const q=clamp((x-1180)/500),dd=i<go-.02||(i===floor(go)&&ph>=0&&fr>=.0&&i<=ph);giay(x,650-160*q,1.0*(1-.6*q),.05*sin(i*3)+q*1.4,['tl','ca','nam','tl','buom','voi','tl','ca','nam','tl','buom'][i+2],{lem:1.3,ngon:.5+.25*((i+4)%6),bay:q>0?1.2:.15,c:i%2?'#fff6df':'#f3e2c0'});if(dd&&ph>=0){at(x,650-160*q,.05*sin(i*3)+q*1.4-.2,1.0*(1-.6*q));fade(.92);ring(0,70,58,'#2f9a4a',10);poly([[-26,72],[-6,94],[32,48]],'#2f9a4a',13,false);done()}}
    // ngôi sao vàng trên cửa rụng xuống: cửa không hề đòi hoàn hảo
    {const pf=s.hit('for perfect'),v=max(0,pf-.25),y=min(800,120+1500*v*v),nx=v>.67?(v-.67)*260:0;if(nx<420){at(1510-nx*1.4,v>.67?800-110*abs(sin((v-.67)*6))*exp(-(v-.67)*3):y,(pf>0&&pf<.3?.25*sin(pf*30):0)-v*2.4,1.15);const S5=k=>Array.from({length:10},(_,i)=>{const a=-PI/2+i*PI/5,r=i%2?k*.46:k;return[cos(a)*r,sin(a)*r]});poly(S5(88),'#a85f1f');poly(S5(76),'#ffc93d');poly(S5(40),'#fff0b0');done()}}
    // con dấu khổng lồ
    const hs=G<-.02?lerp(-40,-90,clamp(-G)):0,y1=ph<0?lerp(300,250,.5+.5*sin(t*2)):fr<.12?lerp(300,560,fr/.12):lerp(560,300,smooth((fr-.18)/.4));at(760,y1-20,0,1);box(-34,-330,68,240,'#d9862a',20);dot(0,-340,70,'#ffc93d');dot(-18,-360,18,'#fff0b0');box(-150,-110,300,90,'#8a4fc0',18);box(-150,-110,300,24,'#b08ad8',12);box(-134,-20,268,26,'#2f9a4a',8);done();if(ph>=0&&fr<.4)shock(760,650,fr*buoc,{r:330,c:'#c9ff5a',w:22,dur:.35});
    if(G>-.05){const k=smooth((G+.05)/.3);tag(520,170,'GOOD ENOUGH?',{p:k,size:96,b:'#2f9a4a',r:-.03,pad:40})}
    done();g.restore()}
  vignette(.35,'#0d0524')},
});

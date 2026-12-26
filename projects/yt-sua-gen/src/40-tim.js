// CHƯƠNG 3. TÌM MỘT DÒNG (cảnh 18–23)
KZ.enter({'no-search':{type:'fade',len:.36,c:'#12083a'},'password':{type:'push',dir:'down',len:.5},'crowd':{type:'flash',len:.4},'match':{type:'zoom',x:960,y:560,len:.6}});
// lưỡi kéo dùng chung khi bút lật ngược cắt
function dut(f,t,o={}){const {u=.5,ho=.06}=o;return[u-ho/2,u+ho/2]}
KZ.film({
'no-search'(s){const d=s.at('There is no index'),z=inOut((s.t-d+.3)/1.3),k=lerp(1.18,.9,smooth(s.t/s.d));bg('#160a45','#34168c','#7a35d0');stars({n:50,a:.35});
  camera(960,lerp(600,520,smooth(s.t/s.d)),k);glow(1300,300,800,'#c06aff',.4);
  // rừng sợi ADN trải tới chân trời, lớp xa nhỏ và mờ
  for(let r=0;r<8;r++){const y=430+r*r*10+r*36,sc=.16+r*.13,c=mix('#6a3ad0','#ff7da0',r/7),c2=mix('#4a5ae0','#5fd4ff',r/7);for(let j=0;j<2;j++)soi(u=>[-300+u*2520,y+j*22*sc+70*sc*sin(u*(6+r)+r*2+j*2.5+s.t*.25)+30*sc*sin(u*17+j)],{n:round(lerp(90,120,r/7)),r:52*sc,vong:lerp(40,9,pow(r/7,.6)),ph:s.t*.5+r+j,w:max(3,13*sc),c1:c,c2:c2,mau:r>2,bac:r>1,a:lerp(.35,1,r/7)});if(r===3||r===5){g.save();fade(.35);box(-400,y+20,2800,60,vgrad(y+20,y+80,'#a35af000','#a35af0'));g.restore()}}
  // mỏm đá sợi, bút đứng nhìn xuống
  path('M-300 1300V560C-100 520 200 530 420 566C560 590 600 660 540 760C480 900 520 1100 420 1300Z','#1b0d4a');path('M-300 560C-100 520 200 530 420 566C500 580 556 606 566 640C420 600 100 590-300 620Z','#5a35b8');for(let i=0;i<8;i++)curve(-100+i*70,640+20*sin(i),-60+i*66,800,-100+i*62,1000,'#2f1a78',16);
  // Đom bay ngang rọi đèn, quầng sáng bé xíu giữa mênh mông
  const v=s.on('among',1.0,.5,outCubic),dx=lerp(2250,1130,v)+120*sin(s.t*.9),dy=lerp(100,330,v)+26*sin(s.t*1.6),lx=dx-60+260*sin(s.t*.9+.6),ly=800+20*sin(s.t*2);if(v>0){g.save();poly([[dx-26,dy+130],[dx+26,dy+130],[lx+150,ly],[lx-150,ly]],vgrad(dy+130,ly,'#fff2a0cc','#fff2a022'));g.restore();oval(lx,ly,155,40,'#fff2a055');dom(dx,dy,.9,{dir:-1,look:[.3,1],glow:1,smile:.2,mood:.8,open:.2})}
  const no=s.hit('no index')>-.1,no2=s.hit('no search box')>-.1;but(290,356,1.02,{look:[.8,.7],mood:.9,smile:-.3,open:no2?.5:0,rh:no2?[70,-66]:no?[104,-10]:[86,-40],lh:no2?[-70,-66]:[-100,50],khan:'#35d6c0',bay:1.8});
  // bảng mục lục và ô tìm kiếm trống: rơi xuống vực
  const rơi=0;for(const[p,t0,ve]of[[0,s.at('no index'),()=>{box(-110,-130,220,260,KEM,10);box(-80,-104,160,22,DO,8);for(let i=0;i<5;i++){box(-80,-60+i*36,100,12,'#c9bfa8',6);box(50,-60+i*36,30,12,'#c9bfa8',6)}}],[1,s.at('no search box'),()=>{box(-220,-46,440,92,'#ffffff',46);box(-220,-46,440,92,'#d9d3ff66',46);ring(-160,-4,20,MUC,9);line(-146,12,-130,28,MUC,10);if(frac(s.t*2)<.5)box(-100,-22,6,44,MUC)}]]){const u=s.t-t0+.35;if(u<0)continue;const pp=outBack(u/.3),f=max(0,u-.62);at((p?1500:1180)+f*160,430+900*f*f,f*3*(p?-1:1),pp*(p?1.0:.9));ve();if(f>0)eyes(0,p?0:30,14,{gap:3,mood:1.5});done()}
  done()},

'password'(s){const b=s.at('it bumps'),gg=s.at('two G'),no=s.at('No password'),nhip=.62,tt=max(0,s.t-.15);bg('#0d3b5c','#13707f','#3fc7a0');
  // hàng bậc chữ; bút nhảy từng bậc một, tới cặp GG thì cửa mở
  const sq='TCAGTACTGACATCGGTACA',A=190,iGG=14,nhay=t=>{const g0=gg-.1,n=min(floor((t)/nhip),20);return n};const tong=7,tg=gg+.25,hopT=tg/tong; // bảy cú nhảy đều tới bậc GG
  const seqi=[1,4,3,7,6,10,12,14];const u=clamp(tt/hopT,0,tong),i0=min(tong-1,floor(u)),k=u-i0,xa=seqi[i0]*A,xb=seqi[min(tong,i0+1)]*A,den=u>=tong,X=lerp(xa,xb,k)+(den?A/2:lerp(0,i0===tong-1?A/2:0,k)),cam=lerp(X,X+260,den?smooth((s.t-tg)/.8):0);
  g.save();g.translate(0,0);for(let i=0;i<6;i++){const x=((i*420-cam*.3)%2520+2520)%2520-300;soi(q=>[x+60*sin(q*5+i),-80+q*1250],{n:60,r:40,vong:6,ph:i+s.t*.3,w:12,c1:'#1c8f94',c2:'#1a7a90',mau:0,a:.55})}g.restore();motes(26,{c:['#a8ffe0','#ffffff'],r:6,a:.5});
  g.save();g.translate(960-cam,0);const lun=i=>{let q=0;for(let j=0;j<=tong;j++){const t0=.15+j*hopT;if(seqi[j]===i&&s.t>t0)q=max(q,exp(-(s.t-t0)*7)*sin((s.t-t0)*22)*30)}return q};
  const mo=den?outBack((s.t-tg-.1)/.5):0,Y=790;
  for(const[d,Yb,c]of[[-1,Y,'#ff7da0']]){for(let i=-6;i<34;i++){const ch=i>=0&&i<20?sq[i]:chu4(i+90),l=lun(i),laGG=i===14||i===15,yy=Yb+l;box(i*A-A/2-2,yy+64,A+4,60,dark(c,.3));box(i*A-A/2-2,yy+64,A+4,44,c);dot(i*A+A/2,yy+86,12,'#ffe0ea');line(i*A,yy+120,i*A,yy+420,dark(CHM[ch],.35),46);line(i*A-8,yy+120,i*A-8,yy+420,CHM[ch],26);if(!laGG||!den)oChu(i*A,yy,A*.94,ch,{kieu:laGG&&s.t>gg-.3?'vang':'on'})}}
  // cửa GG
  if(den){glow(14.5*A,Y-40,520*min(1,mo),'#ffe27a',.8);poly([[14*A-60,Y],[15*A+60,Y],[15*A+420,-100],[14*A-420,-100]],vgrad(-100,Y,'#ffe27a00','#ffe9a0aa'));box(13.5*A,Y-20,2*A,110,'#7a4a10',16);box(13.5*A+14,Y-8,2*A-28,86,'#fff6cf',12);for(const d of[-1,1]){at(14.5*A+d*A,Y+60,d*mo*1.9);oChu(-d*A/2,-60,A*.94,'G',{kieu:'vang'});done()}}
  // cú hất ở bậc sai
  for(let j=0;j<tong;j++){const t=s.t-.15-j*hopT,x=seqi[j]*A;if(j>0&&t>0&&t<.45){shock(x,Y-90,t,{r:170,c:'#ffffff',w:16,dur:.45});at(x+90,Y-190-120*t,.2,outBack(t/.2)*(1-smooth((t-.3)/.15)));line(-30,-30,30,30,DO,18);line(30,-30,-30,30,DO,18);done()}}
  const nh=den?0:sin(k*PI)*(230+60*rand(i0)),by=Y-95-206*1.05-nh;const treo=den?smooth((s.t-no+.2)/.4):0;
  if(!den)but(X,by,1.05,{rot:(k-.5)*(i0%2?-.7:.5)*(k>0?1:0),dir:xb>xa?1:-1,san:0,khan:'#35d6c0',bay:2,bep:k<.12?1-k/.12:0,look:[.6,.9],smile:k<.25&&i0>0?-.6:.3,mood:k<.25&&i0>0?1:0,buoc:s.t*2,lh:[-100,-10-60*k],rh:[100,-10-60*k]});
  else but(14.5*A,Y-95-206*1.05-40+14*sin(s.t*3),1.05,{san:0,chan:1,khan:'#35d6c0',bay:2.2,smile:1,open:.5,look:[0,.8],lh:[-90,-70],rh:[90,-70]});
  // kẻ đến không có mật khẩu bị hất lên
  if(s.t>no-.25){const bb=[[17,'A'],[19,'C']];for(let j=0;j<2;j++){const t=s.t-no+.25-j*.62,x=bb[j][0]*A;if(t<0)continue;const roi=.35,y=t<roi?lerp(-200,Y-230,(t/roi)**2):Y-230-900*(t-roi)+900*(t-roi)**2;if(y>-600)butCon(x+(t>roi?260*(t-roi):0),y,.95,t>roi?3:1,{rot:t>roi?(t-roi)*7:0});if(t>roi)shock(x,Y-90,t-roi,{r:220,c:'#ff5a6e',w:26,dur:.5})}}
  g.restore();
  const p=s.on('two G',.35,.1);if(p>0){at(960,170);oChu(-92,0,170*outBack(p),'G',{kieu:'vang',rot:-.06});oChu(92,0,170*outBack(p*1.2-.2),'G',{kieu:'vang',rot:.06});done()}},

'six-hours'(s){const c2=s.at('Each wrong'),c3=s.at('Even so'),c4=s.at('to find its line'),v2=inOut((s.t-c2+.25)/.6),v3=inOut((s.t-c3+.3)/.7);
  // pha 1: mở trang, so khăn với dòng chữ
  if(v2<1){g.save();g.translate(-W*v2,0);bg('#ff9d5c','#ffc56b','#ffe6a8');rays(960,900,{c:'#ffffff',a:.16});const mt=outCubic((s.t-.1)/.8);sachMo(960,1010,lerp(200,820,mt),{h:lerp(140,560,mt),chuTrang:0,bia:'#17b59c'});for(let i=0;i<9;i++)for(const d of[-1,1])for(let j=0;j<2;j++)box(960+d*(90+rand(i+j)*10)-(d<0?600*mt:0),(j?790:0)+(j?i*0:0)+(j?0:560)+0*i,600*mt,1,'#c9a86a');const A='GATCCAGT',B='GACTTAGC';for(let i=0;i<8;i++){const p=outBack((s.t-.55-.05*i)/.35);if(p<=0)continue;oChu(960+(i-3.5)*176,650+18*sin((i-3.5)*.9),160*p,A[i]);}
    const t1=s.at('opens the page')+.35,xg=lerp(-1500,0,outCubic((s.t-t1+.55)/.5));box(236+xg,266,1448,176,dark('#35d6c0',.25),30);box(236+xg,256,1448,172,'#35d6c0',30);for(let i=0;i<8;i++){const t0=t1+.1+i*.15,ok=A[i]===B[i];const b=s.t>t0;oChu(960+(i-3.5)*176+xg,342,146,B[i]);if(b){const y=490,q=outBack((s.t-t0)/.25);at(960+(i-3.5)*176,y+6,0,q);if(ok){dot(0,0,34,'#1aa36a');poly([[-15,0],[-4,13],[17,-12]],'#fff',10,false)}else{dot(0,0,34,DO);line(-12,-12,12,12,'#fff',10);line(12,-12,-12,12,'#fff',10)}done()}}
    but(1766,800,1.1,{khan:null,dir:-1,look:[.7,-.4],smile:s.t>t1+1?-.7:.3,mood:.4,rh:[100,-40]});g.restore()}
  // pha 2 và 3: cơn lốc trang
  if(v2>0){g.save();g.translate(W*(1-v2),0);{const w=smooth((s.t-c3-2.2)/4),f=inOut((s.t-c4+.15)/.9);camera(lerp(lerp(960,930,w),790,f),lerp(lerp(540,560,w),670,f),lerp(lerp(1,1.09,w),1.9,f))}const toc=lerp(3.2,1.1,v3);bg(mix('#1d2d8c','#2a1048',v3),mix('#3a5ae0','#5a2478',v3),mix('#7ab0ff','#c0507a',v3));const ph=(s.t-c2)*3.2*(1-v3)+v3*(3.2*(c3-c2)+(s.t-c3)*1.1);
    const vb=inOut((s.t-s.at('scientists timed')+.1)/.9);if(vb>0){bg('#123a6a','#1f6a9a','#7fd0d8');motes(20,{r:9,a:.4});}g.save();if(vb>0){at(lerp(960,700,vb),lerp(540,560,vb),.04*sin(s.t)*vb,lerp(1,.58,vb));g.translate(-960,-540);for(let i=0;i<7;i++){const yy=140+i*135;curve(-60,yy,-220,yy+60*sin(s.t*5+i),-330,yy+70*sin(s.t*5+i+1),'#5fae3a',22)}box(-110,-110,2140,1300,'#2f7a2a',620);box(-90,-100,2100,1270,'#a8e05a',610);g.beginPath();g.roundRect(-40,-50,2000,1170,560);g.clip();bg('#2a1048','#5a2478','#c0507a')}
    const lop=(sau)=>{for(let i=0;i<64;i++){const h=i/64,a=ph*(1+.25*rand(i))+i*2.4,zz=sin(a);if((zz<0)!==sau)continue;const y=1080-h*1120,r=(300+h*620+60*rand(i))*1,x=960+cos(a)*r,sc=lerp(.62,1.15,(zz+1)/2);if(!sau&&abs(x-960)<330&&y<960)continue;if(abs(x-1530)<300&&y<520&&!sau)continue;to(x,y+zz*46,150*sc,a+rand(i)*3,{seed:i,h:1.25,a:sau?.75:1})}};for(let i=0;i<46;i++){const x=((rand(i)*2300+ph*(60+50*rand(i+4)))%2300)-180,y=frac(rand(i*3)+ph*.045*(.6+rand(i)))*1300-110;to(x,y,96+50*rand(i+2),i+ph*(rand(i)-.5),{seed:i,h:1.25,a:.38})}lop(true);
    // đồng hồ 6 giờ
    const gio=v3>0?6*smooth((s.t-c3-.1)/(c4-c3+.3)):0;const veDH=()=>{if(vb>0)tayBan(lerp(2900,2420,vb),900,1.75,-.08,{dang:'cam',gang:1,tay:'#ffffff'});at(lerp(1530,2390,vb),lerp(270,420,vb),0,lerp(.7,2.1,vb));dot(8,14,172,'#0a0f3866');dot(0,0,172,VANG);dot(0,0,150,'#fffaf0');for(let i=0;i<12;i++){const a=i/12*TAU;line(cos(a)*122,sin(a)*122,cos(a)*140,sin(a)*140,MUC,i%3?5:10)}g.beginPath();g.moveTo(0,0);g.arc(0,0,118,-PI/2,-PI/2+gio/12*TAU);g.closePath();fill('#f23b3f44');const ah=-PI/2+gio/12*TAU,am=-PI/2+(v3>0?gio:frac((s.t-c2)*2)*.05)*TAU;line(0,0,cos(ah)*76,sin(ah)*76,MUC,16);line(0,0,cos(am)*116,sin(am)*116,DO,9);dot(0,0,14,MUC);done()};if(vb<=0)veDH();
    const met=v3,tim=s.on('to find its line',.4,.1);but(960,lerp(640,700,v3),1.45,{khan:'#35d6c0',bay:2,mood:tim>.5?0:lerp(-.5,1,met),smile:tim>.5?1:lerp(.1,-.6,met),lid:tim>.5?0:.32*met,quang:met*(1-.6*tim),look:v3<.5?[sin(s.t*16),.3*cos(s.t*9)]:tim>.5?[.8,.6]:[.5*sin(s.t*4),.4],lh:tim>.5?[-80,-80]:[-118+16*sin(s.t*20*(1-.6*met)),10],rh:tim>.5?[84,-90]:[118+16*sin(s.t*20*(1-.6*met)+2),10],shut:met>.6&&tim<.3&&frac(s.t*.7)<.3?.75:undefined});lop(false);
    if(tim>0){const y=870;glow(1330,y,300*tim,'#ffe27a',.9);for(let i=0;i<4;i++)oChu(1330+(i-1.5)*96,y,96*outBack(tim),'GACT'[i],{kieu:'vang'})}
    const p1=s.on('thirty milliseconds',.35,.2)*(1-smooth((s.t-c3+.4)/.3));if(p1>0)tag(420,200,'< 30 ms',{p:p1,size:100,b:DO,r:-.05});if(vb>0){eyes(170,420,62,{gap:2.8,look:[.9,.1],mood:.6});g.restore();g.save();at(lerp(960,700,vb),lerp(540,560,vb),0,lerp(1,.58,vb));g.translate(-960,-540);veDH();done();g.restore();g.save()}g.restore();const p2=s.on('six hours',.35,.15)*(s.t<c4-.1?1:0);if(p2>0)tag(1530,890,'6 hours',{p:p2,size:96,b:DO,r:-.03});done();g.restore()}
  },

'crowd'(s){const c=s.at('You send'),n=clamp((s.t-c+.35)/2.6),m=outBack((s.t-c+.35)/.35),[qx,qy]=shake(12*smooth((s.t-c+.2)/.3));camera(960-qx,540-qy,1.02);trongNhan('mat',{dx:s.t*20,lo:0});
  // cửa lỗ nhân lớn
  glow(960,420,760,'#fff2b0',.8*m);for(let i=0;i<10;i++){const a=i/10*TAU;dot(960+cos(a)*380,430+sin(a)*330,70,'#7a2b10');dot(960+cos(a)*376,422+sin(a)*326,62,'#ff9640')}oval(960,430,342,292,'#5c2c10');oval(960,430,316,266,'#fff6cf');
  if(m<1)for(const d of[-1,1])clip(()=>g.ellipse(960,430,316,266,0,0,TAU),()=>box(d<0?640-330*m:960+330*m,150,320,560,d<0?DO:DO2));
  // tràn vào: xa nhỏ, gần to
  const L=[];for(let i=0;i<120;i++){const t0=c-.2+i*.019,u=(s.t-t0)/1.5;if(u<=0)continue;const z=min(1.25,u),vx=(rand(i)-.5)*2;L.push([z,i,vx])}L.sort((a,b)=>a[0]-b[0]);for(const[z,i,vx]of L){const e=pow(z,1.8),sc=lerp(.16,1.15,e),x=960+vx*lerp(140,1500,e),y=lerp(560,1010+130*rand(i*3),e)-abs(sin(s.t*9+i))*60*sc-lerp(0,60,z);if(x<-200||x>2120)continue;softShadow(x,y+215*sc,90*sc,14*sc,.35);butCon(x,y,sc,i,{khan:i,buoc:s.t*2.4+i*.3,dir:vx>0?1:-1,rot:.1*sin(s.t*9+i)})}
  // cây bút đơn độc đi tới đi lui, rồi bị đám đông hất tung
  {const q=max(0,s.t-c-.15),gx=960+330*sin(s.t*1.5);if(q<1.2)but(gx-500*q,740-1500*q+1500*q*q,1.35,{rot:-q*9,khan:'#35d6c0',dir:cos(s.t*1.5)>0?1:-1,buoc:s.t*1.5,look:[.7,s.t>c-.3?-.6:.1],smile:s.t>c-.35?-.6:-.1,mood:s.t>c-.35?1.6:.5,open:s.t>c-.35?.7:0})}
  done()},

'match'(s){const a=s.at('The first letter'),b=s.at('So does'),c=s.at('All twenty'),stop=outBack(s.t/.5);const A=164,sq='GACTTGCATCAGGATTCAGT',x0=360;
  const vao=c+.05,buocI=i=>i===0?a+.35:i===1?b+.35:vao+(i-2)*.045,k=i=>smooth((s.t-buocI(i)+.12)/.22),cam=lerp(lerp(x0+A*1.4,x0+A*2.2,smooth((s.t-a)/2)),x0+A*9.5,inOut((s.t-vao)/1.0)),zz=lerp(1.12,.56,inOut((s.t-vao+.1)/1.0));
  bg('#1a1160','#3a2ab0','#ff7db0');glow(960,540,900,'#ffb8e0',.4);for(let i=0;i<5;i++)soi(u=>[-100+u*2150,110+i*230+30*sin(u*6+i+s.t*.4)],{n:70,r:30,vong:9,ph:i*2+s.t*.4,w:9,mau:0,c1:'#5a4ad8',c2:'#4a6ae8',a:.5});
  camera(cam,540,zz);const mo=i=>smooth((s.t-a+1.1-.06*max(0,abs(i-6)-9)-i*.02)/.5);
  // mạch ADN mở như khóa kéo
  const S='CA'+sq+'GGCT',M=i=>mo(i-2)*(i<1||i>22?.0:1);thang(x0-2*A,540,A,S,{ho:A*2.6,mo:M,kt:i=>i>=2&&i<22&&k(i-2)>.6?'on':'on',nh:3,kd:i=>i===22||i===23?'vang':'on'});
  // khăn (mẩu dẫn đường) nằm giữa, áp vào mạch trên
  const vaoK=outCubic((s.t-a+.7)/.8),yk=540+lerp(900,lerp(70,36,0),vaoK),yc=540-A*.52-A*2.6*.5+A*.99;g.beginPath();for(let i=0;i<20;i++){const y=lerp(yk+30,yc,k(i));g.lineTo(x0+i*A+(i?0:-A*.5),y+A*.34)}g.lineTo(x0+19.5*A,lerp(yk+30,yc,k(19))+A*.34);g.save();g.translate(0,8);pen(dark('#35d6c0',.35),A*.62);g.restore();pen('#35d6c0',A*.56);
  for(let i=0;i<20;i++){const y=lerp(yk+30,yc,k(i)),r=DOI[sq[i]],sg=s.t-buocI(i);oChu(x0+i*A,y,A*.9,r);if(sg>0){if(sg<.5)burst(x0+i*A,yc-A*.5,sg,{n:9,r:130,c:['#ffffff','#ffe27a'],size:13,dur:.45});glow(x0+i*A,yc-A*.48,A*.8,'#fff2a0',.35+.4*exp(-sg*4))}}
  done();
  // bút đứng khựng ở góc, mắt mở to; cảnh cuối nhảy lên
  const v=smooth((s.t-vao-.5)/.4);but(lerp(230,960,inOut((s.t-vao-.1)/.6)),860-60*abs(sin(s.t*7))*v,lerp(1.05,1.25,v),{khan:'#35d6c0',bay:.5,look:[.8,-.7],mood:v>.5?0:1.2,smile:v>.5?1:.1,open:v>.5?.6:.25*(1-stop*.5),lh:v>.5?[-84,-80]:[-96,20],rh:v>.5?[84,-80]:[96,-30]})},

'cut'(s){const c=s.at('It cuts'),nin=s.at('born to do'),u=s.t-c-.06,mo=smooth((s.t-nin+.3)/.7),nap=1-smooth((s.t-.35)/.35),lao=inCubic(clamp((s.t-c+.42)/.46)),dong=u>=0?0:1;
  const [qx,qy]=shake(u>0?26*exp(-u*4):3*mo);camera(960-qx,540-qy,lerp(1,1.12,smooth(s.t/3))+(u>0?-.1*smooth(u/1.2):0));
  bg(u>0?'#8c1230':'#16124a',u>0?'#e23a4a':'#33208c',u>0?'#ff9d5c':'#8a3ad0');rays(960,640,{c:'#ffffff',a:u>0?.2:.05,sp:.02});if(u<0)for(let i=0;i<4;i++)soi(q=>[-100+q*2150,130+i*270+30*sin(q*6+i)],{n:60,r:26,vong:8,ph:i,w:8,mau:0,c1:'#4a3ac0',c2:'#4a5ad8',a:.4});
  // sợi to; bị đứt thì hai đầu bật ra
  const k=u>0?outCubic(u/1.3):0,cang=.03*mo;for(const d of[-1,1]){at(960+d*k*250,700-k*70+ (u>0?30*sin(u*2.2+d)*k:0),d*k*.20);const f=q=>[d*(q*1300),26*sin(q*5+s.t*1.2)*(1-k*.5)+(u>0?-60*k*exp(-q*4)*sin(s.t*9+d):0)];soi(f,{n:80,r:84,vong:5.5,ph:s.t*.8*d+.9,w:25,u0:.006,u1:1});done()}
  if(u>0){burst(960,690,u,{n:46,r:760,c:['#ffffff','#ffe27a','#ff7da0','#5fd4ff'],size:22,dur:1.2});shock(960,690,u,{r:1000,c:'#ffffff',w:70,dur:.7});for(let i=0;i<9;i++){const a=rand(i)*TAU,v=300+420*rand(i+5);oChu(960+cos(a)*v*u,690+sin(a)*v*u*.8+420*u*u,70,chu4(i),{rot:u*6*(i%2?1:-1),a:clamp(2-u)})}}
  // bút lộn đầu xuống, ngòi thành kéo
  const lat=inOut((s.t-.75)/.55),y=lerp(430,u>0?lerp(300,360,smooth(u/.8)):lerp(330,420,lao),lat);but(960,y+(u>0?-60*sin(clamp(u/.9)*PI):0),lerp(1.35,1.55,lat),{rot:PI*lat*(u>.25?1+.0:1),nap,keo:u>=0?.04+.2*smooth((u-.5)/.5):mo*(.85-.0*lao)*(1-inCubic(clamp((s.t-c+.10)/.16))),khan:'#35d6c0',bay:1.6,san:0,look:lat>.5?[0,-.9]:[0,.7],mood:-1.2,smile:u>.3?.9:-.2,open:u>=0?.6:0,lh:[-112,10],rh:[112,10],mieng:1});
  // nắp bay ra
  if(s.t>.35){const q=s.t-.35;if(q<1.4){at(1010+420*q,190-300*q+620*q*q,q*6,1.3);path('M-62 40C-62-40-40-94 0-94C40-94 62-40 62 40Z',DO2);box(-66,26,132,20,VANG,8);done()}}
  done();if(u>=0&&u<.16){g.save();fade(1-u/.16);bg('#ffffff');g.restore()}vignette(.3)}
});

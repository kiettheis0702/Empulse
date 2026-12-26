// CHƯƠNG 1: đêm khóa sổ (cảnh 1–7)
KZ.enter({'hai-cot':{type:'zoom',x:960,y:800,len:.6},'o-trong':{type:'push',dir:'up',len:.5},'dem-anh-sang':{type:'iris',x:960,y:500,len:.55},'can-bang-toc-do':{type:'wipe',dir:'left',len:.55}});
// mặt bàn gụ nhìn xiên, mép xa ở y
function banXien(y,c='#8f3a30'){box(-400,y,W+800,900,vgrad(y,1200,dark(c,.25),c));for(let i=-9;i<=9;i++)line(960+i*150,y,960+i*430,1300,dark(c,.22),4);box(-400,y-8,W+800,14,lite(c,.25));box(-400,y+4,W+800,8,dark(c,.45))}
function kinhSoi(x,y,r,rot,ve,o={}){at(x,y);at(0,0,rot);box(r*.98,-r*.15,r*1.25,r*.3,D0,r*.12);box(r*1.05,-r*.15,r*1.15,r*.11,'#c0532f',r*.05);box(r*.92,-r*.11,r*.24,r*.22,D3,4);done();if(ve)clip(()=>g.arc(0,0,r,0,TAU),ve);else dot(0,0,r,'#cfeeff44');ring(0,0,r,D1,r*.15);ring(0,0,r+r*.02,D3,r*.07);g.save();fade(.5);ring(0,0,r*.8,'#ffffff',r*.07,PI*1.05,PI*1.4);g.restore();done()}
function cap(x,y,s,mo){at(x,y,0,s);const c='#a2542b';if(mo>0){at(0,-150,0,1,lerp(.05,1,mo));box(-190,-150,380,160,dark(c,.35),18);box(-172,-134,344,140,SH2,10);done()}box(-200,-150,400,160,c,18);box(-200,-150,400,26,lite(c,.22),12);box(60,-150,140,160,dark(c,.16),18);for(const d of[-1,1]){box(d*120-20,-132,40,46,D2,7);dot(d*120,-108,7,D0)}box(-56,-120,112,16,dark(c,.4),6);done()}
function dongHo(x,y,r,gio,o={}){dot(x+6,y+10,r*1.16,'#04121055');dot(x,y,r*1.14,D1);dot(x-2,y-3,r*1.08,D2);dot(x,y,r*.94,G3);for(let i=0;i<12;i++){const a=i/12*TAU;line(x+cos(a)*r*.74,y+sin(a)*r*.74,x+cos(a)*r*.86,y+sin(a)*r*.86,i%3?'#8a94a8':MUC,i%3?r*.04:r*.07)}if(o.vung)poly([[x,y],...Array.from({length:25},(_,i)=>{const a=lerp(gio/12*TAU,TAU,i/24)-PI/2;return[x+cos(a)*r*.7,y+sin(a)*r*.7]})],alpha(SH,.35*o.vung));const h=gio/12*TAU-PI/2,m=frac(gio)*TAU-PI/2;line(x,y,x+cos(h)*r*.48,y+sin(h)*r*.48,MUC,r*.1);line(x,y,x+cos(m)*r*.74,y+sin(m)*r*.74,MUC,r*.065);dot(x,y,r*.09,SH)}
function dauKhac(x,y,s,p,q){at(x,y,.0,s*outBack(p));for(const d of[-1,1]){box(-104,d*36-19,208,44,D0,12);box(-104,d*36-24,208,42,D2,12);box(-96,d*36-20,192,9,D4,5)}if(q>0){at(0,0,-1.05);const L=300*outCubic(q);box(-150,-17,L,44,'#5c0f22',12);box(-150,-22,L,42,SH,12);done()}done()}
// đồ vật nhỏ của vũ trụ nhìn thấy được
function doVat(k,x,y,s,t){at(x,y,0,s);if(k===0)sun(0,0,70,{t});else if(k===1)earth(0,0,58,{spin:t*.05});else if(k===2)thienHa(0,0,120,{mau:'tim',seed:2,spin:t*.4});else if(k===3){cloud(0,20,.62,'#ff8fb8',{b:'#b0467f'});for(let i=0;i<5;i++)spark(-60+i*30,8-18*(i%2),12,D4)}else if(k===4){sphere(0,0,56,'#e7a15c',{draw:r=>{for(let i=0;i<4;i++)box(-r,-34+i*20,2*r,8,i%2?'#c9713c':'#ffd09a')}});g.save();g.rotate(-.35);Q(()=>g.ellipse(0,0,104,24,0,.35,PI-.35));pen('#ffe0a8',12);g.restore()}else for(let i=0;i<9;i++)spark(-50+50*(i%3)+8*sin(i),-46+46*floor(i/3),15+8*rand(i),[D4,'#a8ecff','#ffb3c8'][i%3]);done()}
KZ.film({
'dung-dau'(s){const va=.3,roi=clamp(s.t/va),ha=s.t-va,rung=ha>0?exp(-ha*4)*26:0,k=lerp(1.3,1,inOut((s.t-s.at('last night')+.2)/1.5)),ng=s.on("universe's accounts",1.3,.2,outBack);
  const [sx,sy]=shake(rung,s.t);camera(960+sx,lerp(560,540,(1.3-k)/.3)+sy,k);phong({phaoHoa:3,t:s.t});denTran(330,250,1,{lac:.05*sin(s.t*1.4),day:360});banXien(720);
  const sX=960,P2=soNam(sX,1010,1,{lech:34*ng,w:900,sau:690,cao:300});
  // bên trái một nhúm xu vàng, bên phải khối tối phồng lên
  const L=P2(-.55,.45);for(let i=0;i<9;i++){const u=L[0]-70+34*(i%5)+(i>4?17:0),v=L[1]-(i>4?20:0);oval(u,v+7,24,11,D0);oval(u,v,24,11,D2);oval(u-3,v-2,15,6,D4)}
  if(ng>0){const Rr=P2(.56,.4);g.save();Q(()=>g.rect(-200,-400,2400,Rr[1]+470));g.clip();khoiToi(Rr[0],Rr[1]+40,350*ng,470*ng,{t:s.t,a:.95});g.restore();softShadow(Rr[0],Rr[1]+66,330*ng,34,.4)}
  // con dấu lao xuống, bà kiểm toán chống lại
  const ty=lerp(236,438,pow(roi,2.2))+(ha>0?-26*sin(ha*9)*exp(-ha*3)+4*sin(s.t*37)*exp(-ha*.4)-30*smooth((ha-.6)/1.5):0),bx=960+lerp(0,-46,ng),bep=ha>0?exp(-ha*3.2)*.5:0,by=752+bep*40;
  softShadow(bx,890,300*lerp(.4,1,roi),46,.45);
  const S=.84,h1=rieng2(bx,by,S,bx-104,ty+16),h2=rieng2(bx,by,S,bx+104,ty+16),cq=roi<1?[[-150,-372],[150,-372]]:[h1,h2];
  conDau(bx+lerp(0,8,ng),ty,1.24,{rot:.012*sin(s.t*31)*exp(-max(0,ha)*.7)+.05*ng});
  ba(bx,by,S,{lh:cq[0],rh:cq[1],kl:'mo',kr:'mo',look:[.2*sin(s.t*1.4)*(ha>1.2),ha<1.2?-1:.4*ng-.2],mood:ha<1?1:-.7,smile:-.5,open:ha<1.1?.7:.15,dau:.03*sin(s.t*20)*exp(-max(0,ha)),bong:0,nghieng:.05*ng});
  for(let i=0;i<4;i++){const q=frac(s.t*.9+i/4);if(ha>.5)dot(bx+(i%2?1:-1)*(96+46*q),ty+140+110*q*q*2-60*q,7*(1-q)+2,'#8fe0ff')}
  if(ha>0&&ha<.3)for(const d of[-1,1])for(let i=0;i<4;i++){const a=(-.5+i*.32),r=230+ha*500;line(bx+d*cos(a)*r,ty-10+sin(a)*r*.7,bx+d*cos(a)*(r+90*(1-ha*3)),ty-10+sin(a)*(r+90*(1-ha*3))*.7,D4,11)}buiGiay(ha,{n:18,y:820,r:1000});done()},
'hai-cot'(s){const p1=inOut((s.t-s.at('right page')+.5)/1.1),p2=inOut((s.t-s.at('two should')+.35)/.9),cx=lerp(lerp(560,1360,p1),960,p2),k=lerp(1.5,1.04,p2),cy=lerp(600,545,p2);
  bg('#0b2f2c','#0f4a44','#1b7a68');camera(cx*.35+624,540,1.1);rays(960,980,{c:D3,a:.13,n:20,r:1700,sp:.008});done();motes(34,{c:[D3,D4,X5],a:.5,r:6});camera(cx,cy,k);
  const lech=60*inOut((s.t-s.at('weighs'))/1);softShadow(960,1040,1000,70,.5);const P2=soNam(960,1020,1.02,{w:880,sau:700,cao:310,lech:lech});
  // trang trái: mọi thứ sáng bật lên từ gấp giấy
  const V=[[-.72,.82,1.25,0],[-.3,.86,1.0,1],[-.5,.5,1.25,2],[-.86,.32,1.0,3],[-.2,.34,1.02,4]];V.forEach(([u,v,q,kk],i)=>{const e=elastic((s.t+.35-i*.42)/1.1);if(e<=0)return;const b=P2(u,v),h=lerp(20,[210,150,190,130,120][i],min(1,e));poly([[b[0]-46,b[1]+4],[b[0]-10,b[1]-h],[b[0]+10,b[1]-h],[b[0]+46,b[1]+4]],i%2?G1:G0);oval(b[0],b[1]+6,64*q,13,'#7a552c44');doVat(kk,b[0]+3*sin(s.t*1.5+i),b[1]-h-26*q,q*min(1.05,e)*1.08,s.t)});
  // trang phải: cái cân, kim quay vượt mọi vạch
  const bb=P2(.5,.42),e=elastic((s.t-s.at('right page')+.55)/1.1);if(e>0){const sp=s.t-s.at('weighs')+.5,kim=sp<=0?.04:.04+2.86*(1-exp(-sp*1.5)),qs=1.16;at(bb[0],bb[1]+4,0,1,e);canLon(0,-392*qs,qs,{kim,rung:sp>.2?1:0,lun:10*smooth(sp*2)});for(let i=0;i<5;i++)doVat([4,1,0,3,2][i],-190+i*96,-392*qs-(i%2?62:42)-(i===2?16:0)+10*smooth(sp*2),.6,s.t);done()}
  done();
  if(p2>.3){const c1=s.on('match',.5,.2,x=>x);dauKhac(960,330,1.15,(p2-.3)*2.2,smooth((s.t-s.at('match')-.25)/.35))}},
'mot-phan-sau'(s){bg('#0a1038','#1f2f86','#5a3aa8');nebula(['#1c6fb8','#7a3ac0','#0f8f9a'],{seed:4,a:.5});stars({n:190,seed:7,dx:s.t*14});const g9=smooth((s.t-s.at('the auditor')+.2)/1.3);camera(lerp(960,820,g9),lerp(560,455,g9),lerp(1.12,1,outCubic(s.t/2.5))+.26*g9);thienHa(330,250,330,{mau:'lam',seed:2,tilt:.4,rot:-.4,spin:s.t*.12});earth(1790,150,92,{});matDa(930,'#4f8f8a',{seed:5,rx:2100,ry:900});
  const Y=560,q=1.16,na=s.at('receipt'),rong=i=>smooth((s.t-na-.25-i*.13)/.4),vt=[[-190,0],[0,0],[190,0],[-95,1],[95,1],[0,2]],roi=i=>clamp((s.t-.12-i*.3)/.32),den=vt.map((_,i)=>roi(i)>=1).filter(Boolean).length,lun=3*den;
  const nhay=max(0,...vt.map((_,i)=>{const z=s.t-.44-i*.3;return z>0?exp(-z*9)*8:0}));
  canLon(860,Y,q,{kim:den/6*.75+nhay*.004,lun:lun+nhay,rung:.3*(nhay>1)});
  vt.forEach(([dx,hg],i)=>{const r=roi(i);if(r<=0)return;const vang=i===0;qta(860+dx,lerp(-160,Y-4+(lun+nhay)*q-hg*140,inCubic(r)),1.08,{c:[D2,'#e8674a','#3aa7a0','#e59a3c','#c74f7b','#5b8be0'][i],rong:vang?0:rong(i)})});
  // hóa đơn duy nhất
  const e=clamp((s.t-na+.4)/.8);if(e>0){const k=outCubic(e),hx=lerp(100,452,k),hy=lerp(-200,430,k)+10*sin(s.t*2.4);line(hx+30,hy+8,642,Y-66+lun*q,SH,5);hoaDon(hx,hy,1.35,{rot:lerp(-.8,-.1,k)+.04*sin(s.t*2.4),dai:250,cuon:16*sin(s.t*2),dong:3});at(hx,hy,-.1+.04*sin(s.t*2.4));text(0,212,'1 kg',58,{c:MUC,w:900});done()}
  const g6=s.on('six kilos',.45);if(g6>0)tag(1330,230,'6 kg',{p:g6,size:92,b:SH2,c:'#ffffff',r:.03,pad:34});
  const nx=1560;softShadow(nx,964,210,24,.5);ba(nx,790,1.06,{dir:-1,look:[.7,s.t<na?-.2:.5],smile:s.t<na?.4:-.6,mood:s.t<na?0:.9,open:.12,lh:[-70,-34],rh:rieng2(nx,790,1.06,1310,560,-1),kr:'nam',hold:(l,r)=>{kinhSoi(r[0]+58,r[1]-58,62,2.36)}});done()},
'o-trong'(s){const ve=inOut((s.t-.05)/1.05),lon=elastic((s.t-s.at('bigger')+.28)/1.5),pre=.12*smooth((s.t-1.3)/1.6),z=clamp(lon,0,1.2),w=lerp(420*(1+pre),1560,z),h=lerp(300*(1+pre),900,z),cx=lerp(1240,970,z),cy=lerp(470,540,z);
  matBan();camera(lerp(1190,960,smooth(z)),lerp(500,540,smooth(z)),lerp(1.42,1,smooth(z)));soCai(960,560,1.0,{rot:-.02*(1-z)-.01,trai(w0,h0){for(let i=0;i<11;i++){const yy=88+i*64;box(60,yy-9,150+150*rand(i+3),16,'#3a5a78',8);box(560,yy-9,60+44*rand(i),16,'#3a5a78',8);dot(40+0,yy,7,D2)}},phai(){}});
  const day=(x,y,m=0)=>{const X=x-cx,Y=y-cy,qx=w/2+m,qy=h/2+m;if(abs(X)<qx&&abs(Y)<qy){const ax=qx-abs(X),ay=qy-abs(Y);return ax<ay?[cx+(X<0?-1:1)*qx,y]:[x,cy+(Y<0?-1:1)*qy]}return[x,y]};
  // các dòng ghi chép trên trang phải bị đẩy đi
  for(let i=0;i<11;i++){const b=[[1010,196],[1010,260],[1010,324],[1010,740],[1010,804],[1010,868],[1010,932],[1500,196],[1500,740],[1500,804],[1500,868]][i],q=day(b[0]+90,b[1],24),l=[210,170,240,260,180,220,150,90,100,80,110][i];at(q[0],q[1],(q[0]-b[0]-90)*.0009+(q[1]-b[1])*.001);box(-l/2,-9,l,17,'#3a5a78',8);done()}
  // đồ trên bàn
  const c1=day(1730,250,150);{const u=inCubic((s.t-s.at('everything else')+.1)/.9);if(u<1)tachCaPhe(c1[0]+40*z,c1[1]-60*z,1-0*u,{rot:z*1.2});};const c2=day(1700,800,110);at(c2[0]+60*z,c2[1]+90*z,.3+z*.9);hoaDon(0,-100,1.1,{});done();const c3=day(210,860,90);at(c3[0]-70*z,c3[1]+60*z,-.3-z);for(let i=0;i<5;i++){dot(-60+i*32,10*(i%2),30,D0);dot(-62+i*32,10*(i%2)-5,29,D2);dot(-64+i*32,10*(i%2)-8,19,D3)}done();
  // ô được kẻ rồi phình
  const x0=cx-w/2,y0=cy-h/2;if(ve>=1){box(x0+14,y0+20,w,h,'#1a08335a',18);oTrong(x0,y0,w,h,{t:s.t,lw:lerp(9,16,smooth(z))})}else{g.save();fade(smooth((ve-.75)*4));longO(x0,y0,w,h,{t:s.t});g.restore()}
  const per=2*(w+h);let d=ve*per,tip=[x0,y0];if(ve<1){Q(()=>{g.moveTo(x0,y0);for(const [u,v,l] of[[1,0,w],[0,1,h],[-1,0,w],[0,-1,h]]){const m=min(l,max(0,d));tip=[tip[0]+u*m,tip[1]+v*m];g.lineTo(tip[0],tip[1]);d-=l;if(d<=0)break}});pen(T3,10)}
  const van=smooth((s.t-1.15)/.5),bu=lon>0?outCubic((s.t-s.at('bigger')+.28)/.6):0;const ro=clamp((s.t-s.at('bigger')-.5)/2.2),bx2=lerp(tip[0],x0+w+30,van)+60*bu,by2=lerp(tip[1],y0+60,van)-120*bu;butMay(lerp(bx2,cx+10,ro)+220*sin(ro*5)*(1-ro),lerp(by2,cy,ro)+150*sin(ro*4)*(1-ro),1.12*pow(1-ro,1.3)+.0001,.62+.1*sin(s.t*16)*(ve<1)+1.2*bu+ro*9);
  {const e0=s.at('everything else')-.1,vat=[[c1[0]+40,c1[1]-60,0,k=>tachCaPhe(0,0,k)],[c2[0]+60,c2[1]+60,.35,k=>hoaDon(0,-100*k,1.1*k,{})],[c3[0]-40,c3[1]+30,.7,k=>{for(let i=0;i<5;i++){dot((-60+i*32)*k,10*(i%2)*k,30*k,D0);dot((-62+i*32)*k,(10*(i%2)-5)*k,28*k,D2)}}],[230,150,1.05,k=>{box(-110*k,-14*k,220*k,28*k,'#ffb52e',5);box(80*k,-14*k,30*k,28*k,SH,5)}]];for(const [x,y,d,f] of vat){const u=clamp((s.t-e0-d)/1.25);if(u<=0||u>=1)continue;const r=1-smooth(u),a=u*u*4.2;const X=(x-cx)*r,Y=(y-cy)*r;at(cx+X*cos(a)-Y*sin(a)*.6,cy+X*sin(a)*.6+Y*cos(a),u*7);f(1.15*pow(1-u,.7)+.001);done()}}
  done();if(z>.6){g.save();fade((z-.6)*2);vignette(.35,T0);g.restore()}},
'hai-dung-cu'(s){const t=s.t,gm=s.on('midnight',.6),bay=outCubic((t+.35)/1.5),bk=[lerp(400,960,bay),lerp(1220,950,bay)+14*sin(t*1.7)],ng=lerp(-.16,0,bay)+.018*sin(t*1.1);
  bg('#081040','#25308f','#8a3fa8',[1,'#ff8a6a']);nebula(['#1c6fb8','#c0468a','#5a2ab0'],{seed:9,a:.5});stars({n:210,seed:3,dx:-t*90,dy:t*10});
  thienHa(1500-t*14,230,300,{mau:'do_',seed:3,tilt:.36,rot:.3,spin:t*.12});sphere(150-t*5,720,120,'#3fb8a8',{draw:r=>{for(let i=0;i<4;i++)box(-r,-r*.7+i*r*.4,2*r,r*.16,i%2?'#2a8f8a':'#7fe0cc')}});
  camera(lerp(1010,960,bay),lerp(600,540,bay),lerp(1.22,1,smooth(t/2.4)));
  // mặt trăng làm đồng hồ đêm nay
  const Mx=430,My=250;glow(Mx,My,330,'#ffe9b0',.4);moon(Mx,My,176,{c:'#f0e2c0'});dongHo(Mx,My,142,8.02+t*.02,{vung:gm});if(gm>0)shock(Mx,My,t-s.at('midnight')+.15,{r:360,c:D3,w:22});
  // sổ cái bay như tấm thảm, chở bà và hộp đồ nghề
  at(bk[0],bk[1],ng);for(let i=0;i<9;i++){const k=frac(t*1.1+i/9);g.save();fade(.5*(1-k));dot(-620-380*k,60*sin(i*3)+40*k,8+16*(1-k),i%2?D3:'#ff9fd0');g.restore()}
  const P2=soNam(0,0,1,{w:690,sau:560,cao:220,cong:34+16*sin(t*2.4)});const c0=P2(-.56,.42);cap(c0[0],c0[1],.92,smooth((t+.2)/.5));const c1=P2(.62,.34);for(let i=0;i<4;i++){box(c1[0]-120+i*5,c1[1]-34-i*32,240-i*12,30,['#a8353f','#2e4f9e','#c46a24','#1c7062'][i],6);box(c1[0]-108+i*5,c1[1]-28-i*32,216-i*12,7,G2,2)}
  const tk=s.at('two tools'),e1=elastic((t-tk+.1)/.9),e2=elastic((t-tk-.22)/.9),dt=t-s.at('small lamp')+.55,by=-262,bx=20,S=1.06,f=t*1.3-.6,dk=outCubic(dt/.9),dx=lerp(1100,bx+390*cos(f)+60,dk),dy=lerp(-900,by-170+260*sin(f),dk),nh=clamp((dx-bx)/330,-1,1);
  if(dt>0)glow(dx,dy+60,430,'#ffe46b',.34);softShadow(bx,by+190,170,20,.4);
  const m1=[bx-205,by-330],m2=[bx+215,by-190],L=e1>.05?rieng2(bx,by,S,lerp(bx-130,m1[0],min(1.05,e1)),lerp(by,m1[1],min(1.05,e1))):[-110,-10],R=e2>.05?rieng2(bx,by,S,lerp(bx+130,m2[0],min(1.05,e2)),lerp(by,m2[1],min(1.05,e2))):[110,-10];
  const D=()=>{if(dt>0)dom(dx,dy,.8,{dir:nh>0?-1:1,look:[.5,.2],glow:1,smile:1,open:.3})},sau=sin(f)<0&&dt>1;if(sau)D();
  ba(bx,by,S,{bong:0,look:dt>0?[nh*.9,clamp((dy-by+300)/260,-1,1)]:[sin(t*2)*.3,.1],smile:.7,mood:dt>0?.7:0,open:dt>0&&dt<1.2?.35:0,lh:L,rh:R,kl:'nam',kr:'nam',nghieng:.03*sin(t*1.1),hold:(l,r)=>{if(e1>.05)kinhSoi(l[0]-4,l[1]-80,60,1.5);if(e2>.05)qta(r[0],r[1]+116,.62,{c:D2})}});if(!sau)D();done();done();daTroi(t,{c:'#2a1650',n:3,seed:6,v:-120})},
'dem-anh-sang'(s){const M=[s.at('stars'),s.at('hot gas'),s.at('warm dust')],X=[420,960,1500],q0=inOut((s.t-M[0]+1.1)/1),px=lerp(lerp(lerp(130+30*sin(s.t*1.3),X[0],q0),X[1],inOut((s.t-M[1]+.55)/.6)),X[2],inOut((s.t-M[2]+.55)/.6)),py=300+26*sin(s.t*2.1);
  camera(lerp(790,1030,smooth((s.t-.6)/(s.d-1.4))),520,1.1);const ke=sg=>{box(-300,-200,2600,1500,sg?'#5a2f2a':'#10192a');for(let i=0;i<14;i++)box(-260+i*190,-200,8,1500,sg?'#6d3b31':'#141f33');for(const y of[790,1190]){box(-300,y,2600,46,sg?'#a05a38':'#1d2b42');box(-300,y,2600,12,sg?'#d98a4e':'#2a3b56');box(-300,y+46,2600,16,sg?'#3a1c20':'#0a111e')}for(const x of[-40,690,1230,1960]){box(x-16,-200,32,1500,sg?'#8a4a34':'#18263b');box(x-16,-200,10,1500,sg?'#c0703f':'#22334d')}};
  ke(0);clip(()=>g.arc(px,py+60,560,0,TAU),()=>{ke(1);g.save();Q(()=>g.rect(-400,-300,2800,1800));g.fillStyle=rgrad(px,py+60,120,560,'#10192a00','#10192aee');g.fill();g.restore()});glow(px,py+60,620,'#ffd75a',.3);
  X.forEach((x,i)=>loSao(x,790,1.3,i,smooth((s.t-M[i]+.12)/.45),s.t));for(const [x,i] of[[90,3],[1860,4]])loSao(x,790,1.0,i,i===3?s.on('light',.4,.1):0,s.t);
  // kệ dưới: những thứ không sáng, chẳng ai thấy
  for(let i=0;i<5;i++){const x=180+i*400;g.save();fade(.95);path2d(x,1190);g.restore()}
  dom(px,py,1.28,{look:[.2,.7],glow:1,smile:.9,open:.25*(s.t>M[0]),lh:[-70,70],rh:[70,70],dir:s.t>M[1]-.5?1:1});done();
  // máy đếm trong tay bà
  const n=floor(lerp(0,200000,pow(clamp((s.t-M[0])/(s.d-M[0])),2.2))*1000+ (s.t>M[0]?1:0)),e=outBack((s.t-.25)/.6);at(1580,lerp(1300,900,e),-.06);box(-250,-90,500,300,D0,34);box(-250,-100,500,300,D1,34);box(-236,-92,472,60,D2,26);box(-210,-34,420,104,'#0e1626',16);text(0,18,enNum(max(0,n)),64,{c:'#ffe27a',w:900,max:390});done();const bam=abs(sin(s.t*9))*(s.t>M[0]);at(1580,lerp(1300,900,e),-.06);box(60,-138+bam*14,130,52,SH2,14);box(60,-138+bam*14,130,20,SH,10);done();
  at(1800,lerp(1500,1060,e),0,2.2);line(260,40,30,-94+bam*6,BA.ao,60);line(44,-86+bam*6,26,-96+bam*6,G1,58);banTay(8,-104+bam*6,-2.7,BA.da,'nam',-1);done()}
});
function tachNgang(x,y,s){at(x,y,0,s);box(-60,-84,110,84,'#fff6e2',[8,8,34,34]);box(-60,-84,110,18,SH,[8,8,0,0]);Q(()=>g.arc(58,-46,24,-PI/2,PI/2));pen('#fff6e2',13);oval(-5,2,86,12,'#e9d6ae');for(let i=0;i<3;i++){const k=frac(T*.35+i/3);g.save();fade(.5*sin(k*PI));Q(()=>{g.moveTo(-34+i*26,-96-60*k);g.quadraticCurveTo(-22+i*26+10*sin(T*2+i),-122-60*k,-34+i*26,-150-60*k)});pen('#ffffff',8);g.restore()}done()}
// bóng vật phủ vải ở kệ dưới
function path2d(x,y){at(x,y);path('M-150 6C-160-120-120-250-20-262C90-274 150-150 156 6Z','#0c1424');curve(-96,-10,-90,-130,-50,-216,'#1a2740',9);curve(20,-10,40,-120,20,-230,'#1a2740',9);curve(110,-10,116,-90,84,-180,'#1a2740',9);done()}
// lọ thủy tinh đựng thứ phát sáng: 0 sao, 1 khí nóng, 2 bụi ấm, 3 thiên hà, 4 hành tinh; sg = độ sáng 0..1
function loSao(x,y,s,k,sg,t){at(x,y,0,s);const c=['#ffd75a','#ff6a3d','#d98a6a','#d08aff','#7fd0ff'][k];softShadow(0,0,150,18,.5);if(sg)glow(0,-160,330*sg,c,.6*sg);
  clip(()=>g.roundRect(-118,-320,236,320,[60,60,26,26]),()=>{box(-120,-330,240,340,mix('#16233a',dark(c,.55),sg));
    if(k===0)for(let i=0;i<34;i++){const q=[(rand(i)-.5)*210,-20-rand(i*3)*270];g.save();fade(.16+.84*sg*(.55+.45*sin(t*4+i*2)));spark(q[0]+5*sin(t+i),q[1]+6*cos(t*.8+i),(7+15*rand(i*7))*(.6+.4*sg),i%4?'#ffe58a':'#ffffff');g.restore()}
    else if(k===1)for(let i=0;i<12;i++){const a=t*1.1+i*.9;g.save();fade(.16+.7*sg);blob(70*cos(a+i),-150+100*sin(a*.7+i*2),52-i*2,['#c22f3a','#ff6a3d','#ffb03d','#ffe58a'][i%4],{seed:i,t});g.restore()}
    else for(let i=0;i<70;i++){const a=t*.5+i;g.save();fade(.14+.8*sg);dot((rand(i)-.5)*220+8*sin(a),-8-rand(i*5)*290*(.5+.5*rand(i*9))+6*cos(a),4+9*rand(i*2),['#b8624a','#e09a72','#8a4a52','#ffcf9e'][i%4]);g.restore()}
    box(-104,-300,26,260,'#ffffff26',13);box(-70,-300,9,240,'#ffffff20',5)});
  Q(()=>g.roundRect(-118,-320,236,320,[60,60,26,26]));pen(sg>.5?lite(c,.55):'#3d5578',7);box(-92,-364,184,50,sg>.5?D1:'#2a3a52',12);box(-92,-364,184,18,sg>.5?D3:'#3a4e6c',9);done()}

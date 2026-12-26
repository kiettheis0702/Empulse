// ===== 3. GIÁ TRỊ CỦA TÔI (cảnh 18–22) và 4. XƯỞNG ĐÚC (23–27)
KZ.enter({'lo-xo':{type:'iris',x:1330,y:790,len:.6},'nuoc-om':{type:'wipe',dir:'down',len:.6},'day-lech':{type:'flash',len:.35,c:'#ffe7b0'},'xep-hang':{type:'fade',len:.5,c:'#1c0a2c'},'xuc-xich':{type:'zoom',x:1240,y:330,len:.8},'vi-khuan':{type:'wipe',dir:'right',len:.6},'cuon-so':{type:'push',dir:'left',len:.5}});
const xam=k=>{if(k<=0)return;g.save();g.globalCompositeOperation='saturation';g.globalAlpha=clamp(k);g.fillStyle='#7f7f7f';g.fillRect(-W,-H,W*3,H*3);g.globalCompositeOperation='multiply';g.globalAlpha=clamp(k)*.55;g.fillStyle='#6f7fa0';g.fillRect(-W,-H,W*3,H*3);g.restore()};
// lò xo: n vòng từ (0,0) lên cao h, nghiêng dần theo ng
function loXo(x,y,h,ng,o={}){const {n=9,r=70,c=VANG}=o,pt=u=>{const a=-PI/2+ng*u*1.6,X=(1-cos(ng*u*1.6))/(ng*1.6||1e-3)*h*(ng<0?1:1),Y=-sin(ng*u*1.6)/(ng*1.6||1e-3)*h;return[X,Y,a]};for(let l=0;l<2;l++){g.beginPath();for(let i=0;i<=n*14;i++){const u=i/(n*14),p=pt(u),s_=sin(i/14*TAU)*r;const nx=cos(p[2]+PI/2),ny=sin(p[2]+PI/2);const X=x+p[0]+nx*s_,Y=y+p[1]+ny*s_;i?g.lineTo(X,Y):g.moveTo(X,Y)}pen(l?c:dark(c,.45),l?13:22)}const e=pt(1);return[x+e[0],y+e[1],e[2]]}
// ---------- ty thể nhìn ngoài, mo = độ mở vỏ lộ nếp gấp
function tyThe(x,y,s,o={}){const {mo=1,rot=0,t=T,mat=0,c=SAN,c2=SAN2,ngu=0}=o;at(x,y,rot,s);const A=560,B=236,than=(a,b)=>{g.beginPath();const p=[];for(let i=0;i<40;i++){const q=i/40*TAU,n=pow(abs(cos(q)),.62)*Math.sign(cos(q)),m=pow(abs(sin(q)),.82)*Math.sign(sin(q));p.push([n*a*(1+.012*sin(q*3+t*1.6)),m*b*(1+.03*sin(q*2+t*1.3))+18*cos(q*2)*(a/A)])}p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath()};
  softShadow(30,B+70,A*.9,46,.35);than(A+16,B+16);fill(dark(c2,.45));than(A,B);fill(c2);than(A-10,B-12);g.save();g.translate(-8,-12);fill(c);g.restore();
  g.save();than(A-4,B-4);g.clip();for(let i=0;i<26;i++)dot(-A+rand(i)*2*A,-B+rand(i+7)*2*B,10+16*rand(i+3),alpha(i%2?SAN4:SAN2,.45));oval(-200,-B+44,250,22,'#ffd0c0aa',-.02);g.restore();
  if(mo>0){g.save();than((A-60)*(.35+.65*mo),(B-46)*mo);g.fillStyle=MAN;g.fill();g.clip();g.fillStyle=lgrad(-A,-B,A,B,'#7c1641','#4a1450');g.fillRect(-A,-B,2*A,2*B);glow(0,0,420,'#ff9a5a',.4);
    // nếp gấp như rèm
    for(let i=0;i<13;i++){const X=-500+i*82,d=i%2?1:-1,h=lerp(150,300,.5+.5*sin(i*1.7))*1.05,w=26,sw=14*sin(t*1.8+i*.8);for(const[ww,cc]of[[w+12,'#a01c40'],[w,'#ff8a72'],[w-15,'#ffc2a4']]){g.beginPath();g.moveTo(X,d*(B+20));g.bezierCurveTo(X+sw*.4,d*(B-h*.4),X-sw,d*(B-h*.7),X+sw,d*(B-h));pen(cc,ww*2)}}
    for(let i=0;i<20;i++){const u=frac(rand(i)+t*.05);dot(-480+rand(i*3)*960,-150+300*u,6+5*rand(i),alpha(VANG,.8*sin(u*PI)))}g.restore();than((A-60)*(.35+.65*mo),(B-46)*mo);pen('#ffb59c',15)}
  if(mat)mat();done()}
// vi khuẩn san hô (ty thể hồi còn tự do)
function viKhuan(x,y,s,o={}){const {t=T,rot=0,look=[.5,0],huyt=0,dir=1,smile=.6,open=0,mood=0,lid=.12,roi=1}=o;at(x,y,rot,s*dir,s);if(roi)for(let k=0;k<3;k++){g.beginPath();g.moveTo(-250,k*34-34);for(let i=1;i<13;i++)g.lineTo(-250-i*28,k*34-34+(6+i*3)*sin(i*.75-t*8+k*1.3)+k*i*2-i*2);pen(k%2?SAN2:'#e0485a',15-k*2)}
  for(let i=0;i<13;i++){const X=-200+i*34;for(const d of[-1,1])line(X,d*110,X+10*sin(t*6+i),d*(146+8*sin(t*5+i*2)),SAN2,9)}
  box(-266,-124,540,256,SAN3,126);box(-260,-126,524,244,SAN2,122);box(-260,-132,516,222,SAN,110);oval(-60,-94,160,18,'#ffd6c6bb',-.02);for(let i=0;i<9;i++)dot(-200+i*30,30+44*sin(i*2.2),11+6*rand(i),alpha(SAN2,.7));g.beginPath();g.moveTo(-196,-10);for(let i=0;i<8;i++)g.quadraticCurveTo(-180+i*32,i%2?42:-52,-164+i*32,-10);pen('#ffc2a4aa',13);
  eyes(152,-34,32,{gap:2.5,look,mood,lid,lidc:'#e0485a'});if(huyt){dot(170,44,17,MAN2);dot(170,42,8,'#ff9c86')}else mouth(156,30,52,{smile,open});done()}
KZ.film({
'lo-xo'(s){const hp=s.hit('spring in a box'),lv=s.hit('Lovely story'),nq=s.hit('Not quite'),bat=clamp(hp/.22),ru=hp>0?clamp(hp/1.7):0,z=s.on('Not quite',.7,.4,inOut);camera(lerp(960,1010,z),lerp(540,520,z),lerp(1.02,1.24,z));
  // sân khấu nhỏ giữa chợ, rèm san hô
  bg('#2b0f44','#7a2a5e','#d9647a');glow(960,460,760,'#ffcf8a',.45);rays(960,430,{a:.12,c:'#ffe2a0',n:16});for(let i=0;i<26;i++)spark(rand(i)*1920,rand(i+3)*620,6+8*rand(i+8)*abs(sin(s.t*2+i)),'#ffe9b8',.3);
  for(const d of[-1,1]){for(let i=0;i<5;i++)path(`M${960+d*(960-i*92)} -60C${960+d*(900-i*92)} 300 ${960+d*(930-i*80)} 700 ${960+d*(1000-i*92)} 980H${960+d*(1100-i*92)}V-60Z`,i%2?SAN2:SAN);}mai(960,-20,2100,120,SAN2,VANG,14,0);
  path('M-100 850H2020V1300H-100Z','#a8431c');for(let i=0;i<13;i++)poly([[960+(i-6.5)*120,850],[960+(i-5.5)*120-3,850],[960+(i-5.5)*230-6,1200],[960+(i-6.5)*230,1200]],i%2?'#d9793a':'#c76a30');box(-100,846,2120,18,DONG3);
  // hộp
  const X=1010,Y=930,rung=hp<0&&hp>-1.2?9*sin(s.t*44):0;softShadow(X,Y+6,330,34,.45);at(X+rung,Y,rung*.002);box(-240,-300,480,300,NGOC2,20);box(-240,-300,430,300,NGOC,20);box(-50,-300,100,300,VANG,0);box(-50,-300,86,300,'#ffe08a',0);for(let i=0;i<4;i++)for(const d of[-1,1])dot(d*(110+70*(i%2)),-240+i*66,15,'#8af2d2');done();
  // lò xo mềm
  if(hp>0){box(X-216,Y-318,432,40,MAN2,16);const h=lerp(120,560,outBack(clamp(hp/.35)))*(1-.28*ru),ng=lerp(.02,1.55,inOut(clamp((hp-.3)/1.3)))+.05*sin(s.t*6)*exp(-ru*2),e=loXo(X,Y-300,h,ng,{n:9,r:lerp(74,56,ru)});at(e[0],e[1],e[2]+PI/2);dot(0,-46,54,dark(SAN,.35));dot(-4,-50,50,SAN);shine(-4,-50,50,.7);eyes(0,-52,12,{gap:2.4,lid:.5*ru,lidc:SAN2,look:[0,.6],mood:ru});mouth(0,-26,22,{smile:ru>.5?-.6:.8});done();box(X-240,Y-300,480,46,NGOC2,10);box(X-50,Y-300,100,46,'#ffcf4d')}
  // nắp bật
  {const u=hp>0?outCubic(hp/.8):0,f=hp>0?hp:0;at(X+u*430+rung,Y-300-sin(clamp(f/1.0)*PI)*340+(f>1?0:0)+u*300,u*2.3);if(hp<=0||u<1||true){box(-262,-54,524,66,NGOC3,14);box(-262,-58,524,58,'#24c7a5',14);box(-52,-58,104,58,'#ffe08a');for(const d of[-1,1])oval(d*48,-86,52,28,SAN,d*.4);dot(0,-78,22,SAN2)}done()}
  if(hp>0){burst(X,Y-320,hp,{n:34,r:640,size:24,dur:.9,c:[VANG,KEM,SAN4,NGOC4],grav:180});shock(X,Y-320,hp,{r:560,dur:.5,c:KEM,w:26})}
  // khán giả thụp xuống rồi ló lên
  for(let i=0;i<7;i++){const nup=hp>-.05?clamp(hp/.15)-seg(hp,1.0,1.7):0,x=120+i*280;if(abs(x-520)<110)continue;dan(i,x,1230+130*nup+8*sin(s.t*3+i),1.5,{look:[x<1000?.5:-.5,-1],mood:hp>0?.8:0,open:hp>0&&hp<1.4?.8:.1})}
  const kc=nq>-.3;xu(470,820,1.25,{look:kc?[.1,.1]:hp>0&&lv<.4?[.9,-.6]:[.9,.1],smile:kc?-.1:.8,mood:kc?.6:0,lid:kc?.25:0,open:!kc&&hp>0&&hp<.8?.9:.3*abs(sin(s.t*7.5))*(hp<0?1:0),lh:kc?[-150,-26]:[-126,60],rh:kc?[150,-26]:hp<.2?[150,-20]:[126,60],rot:kc?.05*sin(s.t*3):0,seed:4,bong:true});
  done();vignette(.35,'#1a0628')},
'nuoc-om'(s){const k=s.hit('costs a little'),n=s.hit('water moves in'),y=s.hit('settle down'),tach=clamp((s.t-s.at('Pulling the bead'))/Math.max(.6,s.at('costs a little')+.5-s.at('Pulling the bead'))),roi=k>.45,ra=roi?outBack(clamp((k-.45)/.5)):0,om=clamp((n+.25)/1.1),yen=s.on('settle down',.9,.4,inOut),mn=lerp(330,300,yen);camera(960,lerp(560,520,yen),lerp(1.1,1,yen));
  // trời và mặt nước, nhìn nửa trên nửa dưới
  bg('#ffd6a0','#ffb58c');sun(1540,150,80);clouds(4,{y0:60,y1:200,s:.8});for(let i=0;i<7;i++)tree(60+i*320,322,.42,{c:i%2?'#f2784f':'#1f9b78',seed:i});hills(318,'#2aa08e',{amp:16,seed:4,n:8,base:420});
  water(mn,vgrad(mn,1080,'#3fc3e8','#1c86cf','#123f8f'),{amp:9,h:1400});lightShafts({y:mn,h:760,a:.14,n:7});g.save();g.beginPath();g.rect(-200,mn+20,2400,1200);g.clip();bubbles(18,{c:'#d5f6ff',a:.4});g.restore();for(let i=0;i<8;i++){at(80+i*260,1100,.08*sin(s.t+i),.8+.3*rand(i));path('M-16 0C-50-120 40-190-6-330C60-210 0-120 26 0Z',i%2?'#0f7a80':'#d8576a');done()}
  const X=640,Y=690,Z=1.7,t=s.t;
  // xu và hai hạt cùng dấu bị ép sát, rung bần bật
  const run=!roi?6*sin(s.t*38)*(.4+tach):0,px=X+run,py=Y+18*yen*sin(s.t*2)-30*yen;const goc=-.06*tach*(roi?0:1)-.05*yen;
  if(yen>0){oval(px,py+148,250*yen,66*yen,SAN2);oval(px,py+136,240*yen,58*yen,SAN);for(let i=0;i<6;i++)oval(px-190+i*76,py+142,19*yen,44*yen,KEM,.0)}
  xu(px,py,Z,{b:2,sh:1-.75*ra,look:roi?[.8,-.1]:[.6,-.9],mood:roi&&yen<.5?.2:yen>.5?0:1,lid:yen*.35,smile:roi?.7:-.3,open:!roi&&tach>.2?.5:0,rot:goc,lh:yen>.5?[-150,-40]:[-126,60],rh:yen>.5?[130,40]:[130,-40],pose:yen>.4?'sit':'stand',t,seed:7,ng:roi?-.05:.0});
  const h=hatXu(2,{t,seed:7}),bx0=px+h[0]*Z+tach*26,by0=py+h[1]*Z-tach*10,bx=lerp(bx0,1380,ra),by=lerp(by0,600,ra)+(roi?14*sin(s.t*2.2):0);
  if(!roi){for(let i=0;i<4;i++){const u=frac(s.t*2.2+i/4);g.save();fade(1-u);curve(bx0-34-u*30,by0+50+u*16,bx0+4,by0+64+u*26,bx0+44+u*30,by0+40+u*16,'#fff0a8',8);g.restore()}}
  // phao cho hạt
  const R=lerp(50,84,ra);if(yen>0){oval(bx,by+74,170*yen,46*yen,VANG);oval(bx,by+64,162*yen,40*yen,'#ffe48a');for(let i=0;i<5;i++)oval(bx-120+i*60,by+68,15*yen,32*yen,SAN)}
  dot(bx+4,by+6,R,dark(SAN,.4));dot(bx,by,R,SAN);dot(bx-6,by-8,R*.76,lite(SAN,.14));shine(bx,by,R,.7);if(ra>.2){if(yen>.55){for(const d of[-1,1])box(bx+d*30-24,by-26,48,32,MAN2,12);line(bx-10,by-14,bx+10,by-14,MAN2,7);curve(bx-44,by-20,bx-30,by-26,bx-18,by-20,'#ffffff66',4)}else eyes(bx,by-12,17,{gap:2.5,look:[-.6,.2],mood:.6});mouth(bx,by+30,34,{smile:.8})}
  // tay kéo
  if(!roi||k<1.4){const ru=roi?outCubic((k-.45)/.8):0;tayEn(bx0+30+ru*500,by0-6-ru*620,.95,-.62,{mo:roi?1:.62-.1*tach,c:'#ff9d3c'})}
  if(roi)burst(bx0,by0,k-.45,{n:18,r:260,size:16,dur:.6,c:['#d5f6ff',KEM]});
  // giọt nước ùa tới ôm lấy từng mảnh
  if(om>0)for(let i=0;i<18;i++){const o=i%2,cx=o?bx:px,cy=o?by:py-20,a=(floor(i/2)/9)*TAU+.3+.15*sin(s.t*1.4),r=(o?R+72:Z*100+74),u=outBack(clamp(om*1.5-i*.025)),fx=cx+cos(a)*1500,fy=cy+sin(a)*900,x=lerp(fx,cx+cos(a)*r,u),yy=lerp(fy,cy+sin(a)*r*.96,u);if(!o&&(a>4.2&&a<5.4))continue;giot(x,yy,(o?25:33),{look:[-cos(a),-sin(a)],rot:.2*sin(s.t*3+i),c:i%3?'#7ad6ff':'#a9e8ff'})}
  done();vignette(.25,'#062a5a')},
'cho-im'(s){const f0=s.on('Left alone',2.6,.0,inOut),im=s.hit('goes silent'),tat=x=>clamp(f0*1.6-x*.6),z=s.p;camera(960,lerp(560,540,z),lerp(1.32,1.0,smooth(z*1.05)),0);
  // phố chợ một điểm tụ (960,430)
  const VX=960,VY=430;bg('#0d5a6c','#2fb0a2','#ffd9a3');glow(VX,VY,560,'#ffe2a6',.6*(1-.8*f0));phoXa(500,470,{c1:'#ef9f7a',c2:'#1f8f90'});poly([[VX-60,VY+20],[VX+60,VY+20],[2700,1300],[-780,1300]],'#c97a68');for(let i=0;i<15;i++){const q=pow((i+frac(0))/15,2.2),yy=lerp(VY+20,1250,q),w=lerp(60,1740,q);line(VX-w,yy,VX+w,yy,'#a85a5e66',2+9*q)}for(let i=-5;i<6;i++)line(VX+i*10,VY+20,VX+i*330,1300,'#a85a5e55',5);
  for(let i=5;i>=0;i--){const q=pow(.80,i*1.55),zz=1.36*q,d=(i/5);for(const e of[-1,1]){const X=VX+e*(1010*q+20),Y=VY+590*q+20;const c=lay([SAN,'#ffb03a','#8b7cf5','#ff7fa8',NGOC],i+(e>0?2:0));quay(X,Y,zz,{c1:c,c2:KEM,mat:lay([SAN2,NGOC2,'#5a3f9e'],i),seed:i+(e>0?9:0),bat:1-tat(d)});dan(i+(e>0?3:0),X-e*330*zz,Y+20*zz,zz*.92,{dir:-e,look:[.5,.2],di:tat(d)<.5?1:0,lid:tat(d)*.7,smile:lerp(.7,-.5,tat(d)),mood:tat(d),t:tat(d)>.95?3:T})}}
  // xu giữa phố: đang chạy rồi lần lượt hết giá trị, nằm xuống
  for(let i=26;i>=0;i--){const q=.12+.88*frac(i/27*1.0+.0),p=pow(q,1.9),w=rand(i*3)*2-1,X=VX+w*lerp(30,620,p),Y=lerp(VY+30,1050,p),r=lerp(9,66,p),k=tat(1-q*.9),nhay=(1-k)*abs(sin(s.t*7+i))*r*.7;xn(X+(1-k)*sin(s.t*1.3+i)*r,Y-r*(1-.45*k)-nhay,r,k>.5?2:3,k>.5?0:1,k*(i%2?1.35:-1.35)+(1-k)*.12*sin(s.t*8+i),1,1)}
  // dây đèn
  for(let i=0;i<4;i++){const q=pow(.72,i),bt=1-tat(i/4);day(VX-1150*q,VY-430*q,VX+1150*q,VY-430*q,170*q,MAN2,max(2,8*q),7,bt)}
  done();xam(f0*.88);
  // xu kể chuyện vẫn còn chút màu, đứng nhìn quanh; đèn lồng đung đưa
  const l=.22*sin(s.t*2.1)*(im>0?1:.5);at(1540,-20,l);line(0,0,0,210,MAN2,7);denLong(0,262,52,VANG,im>.1?0:1-.55*f0);done();if(im<.1)glow(1540-262*sin(l),250,430,'#ffd98f',.3);
  xu(430,840,1.35,{b:f0>.8?2:3,sh:1-f0*.95,look:im>0?[.1,.2]:[cos(s.t*1.4),-.1],mood:1,smile:-.3,lid:.2*f0,open:im<0?.15*abs(sin(s.t*7)):0,seed:3,bong:true});
  vignette(.3+.3*f0,'#0a1026')},
'day-lech'(s){const t=s.hit('ten billion'),b=s.on('ten billion',.5,.15,outBack),day_=s.on('push the other way',1.2,.3,inOut),r=lerp(-.02,-.34,day_)+.012*sin(s.t*7);const sh=shake(t>0&&t<.5?18*(1-t*2):2.5);camera(lerp(1000,940,s.p)+sh[0],lerp(620,530,s.p)+sh[1],lerp(1.14,1,s.p),-.07);
  bg('#ff8a5c','#ffb870','#ffe3a4');rays(960,1150,{a:.2,c:'#fff3c8',n:20});clouds(5,{y0:80,y1:420,c:'#fff0d6',a:.8,s:1.1});g.save();g.translate(0,60);phoXa(900,980,{c1:'#e0685f',c2:'#a8365a'});g.restore();hills(1000,'#7c1641',{amp:20,seed:3,n:8});
  // trụ cân
  const px=1010,py=500;path(`M${px-46} ${py}L${px-130} 1300H${px+150}L${px+46} ${py}Z`,NGOC3);path(`M${px-46} ${py}L${px-130} 1300H${px+40}L${px+20} ${py}Z`,NGOC2);
  const L=720,E=d=>[px+d*cos(r)*L,py+d*sin(r)*L],a=E(1),c=E(-1);
  at(px,py,r);box(-760,-30,1520,60,'#6b2a4a',26);box(-760,-34,1520,46,'#a83e5e',22);for(let i=0;i<13;i++)dot(-690+i*115,-12,11,VANG);done();dot(px,py,72,DONG2);dot(px-5,py-6,62,DONG);dot(px-5,py-6,28,VANG);
  // đĩa phải: xu mới, cao vút
  const dia=(x,y,w,c1)=>{for(const d of[-1,1])line(x,y,x+d*w*.86,y+190,MAN,9);path(`M${x-w} ${y+186}H${x+w}Q${x+w*.7} ${y+276} ${x} ${y+280}Q${x-w*.7} ${y+276} ${x-w} ${y+186}Z`,dark(c1,.3));path(`M${x-w} ${y+180}H${x+w}Q${x+w*.7} ${y+262} ${x} ${y+264}Q${x-w*.7} ${y+262} ${x-w} ${y+180}Z`,c1)};
  // đĩa trái: vài xu xỉn, đáy thấp
  for(let i=0;i<4;i++)xn(c[0]-84+i*56,c[1]+158,34,2,0,(rand(i)-.5)*.9,1,1);dia(c[0],c[1],190,'#8a93a5');
  for(let i=0;i<30;i++){const q=i<9?0:i<17?1:i<24?2:3,n=[9,8,7,6][q],j=i-[0,9,17,24][q];xn(a[0]+(j-(n-1)/2)*50,a[1]+156-q*46+3*sin(s.t*9+i),32,3,1,(rand(i)-.5)*.5,1,1)}dia(a[0],a[1],250,SAN);
  // đội đẩy: chồng người đẩy đĩa phải lên
  const by=a[1]+272;const n=5;for(let i=0;i<n;i++){const X=a[0]-210+i*104,Y=min(1180,by+262*1.06+(i%2)*4);dan(i,X,Y,1.06,{k:[1,3,0,5,4][i],look:[.1,-1],mood:-.9,open:.45+.3*sin(s.t*12+i),lh:[-34,-205],rh:[40,-205],rot:.04*sin(s.t*14+i)});const u=frac(s.t*1.6+i*.3);giot(X+70+u*50,Y-220-60*sin(u*PI)+u*u*160,9*(1-u*.5),{mat:0})}
  for(let i=0;i<6;i++){const X=a[0]-260+i*104,Y=min(1180,by+278)+230;if(Y<1360)dan(i+2,X,Y,1.1,{look:[.1,-1],mood:-.9,open:.5+.3*sin(s.t*11+i*2),lh:[-34,-215],rh:[40,-215]})}
  xu(c[0]+300,900,1.2,{look:[.8,-.9],smile:.9,open:t>0?.8:.3*abs(sin(s.t*7)),rh:[140,-70+14*sin(s.t*7)],lh:[-126,40],seed:5});
  done();if(t>-.2){at(620,150,0,1);tag(0,0,'10,000,000,000 ×',{size:86,p:clamp((t+.2)*2.4),b:MAN,c:VANG});done()}if(day_>0&&day_<1)speedLines({n:14,a:.3,ang:PI/2,sp:-2.5});vignette(.22,'#5a1030')},
'can-thu'(s){const c=s.hit('Not the metal'),n=s.hit('Remember this'),l=s.hit('later'),z=s.on('Remember this',.7,.35,inOut),ngam=s.t<s.at('Not the metal')+.25,can=clamp((c+.6)/.35)-clamp((c-.25)/.4);const z2=s.on('We will need it',.9,.3,inOut);camera(lerp(lerp(960,1190,z),700,z2),lerp(lerp(540,560,z),600,z2),lerp(lerp(1,1.5,z),.86,z2),lerp(0,.045,z2));
  bg('#0b5064','#1d9a94','#8fe3c0');for(let j=0;j<3;j++)day(-640,60+j*110,2600,20+j*110,170,MAN2,7,17);for(let i=-2;i<9;i++){box(40+i*290,430+20*(i%2),230,210,dark(lay([SAN,VANG,'#7a6cf0',NGOC],i),.25),18);box(40+i*290,430+20*(i%2),230,60,lay([SAN,VANG,'#7a6cf0',NGOC],i),18)}
  // bà bán hàng khổng lồ bên trái
  const lac=can>0?6*sin(s.t*40)*can:0;at(560+lac,1330,.02*sin(s.t*2)+.05*can,4.0);path(DANG[1],'#b8406e');g.save();g.clip(P(DANG[1]));g.translate(-10,-8);path(DANG[1],'#ff7fa8');oval(-34,-196,22,10,'#ffd0dd',-.5);for(let i=0;i<7;i++)dot(-60+rand(i)*110,-30-rand(i+4)*60,6+5*rand(i),'#d9557f');g.restore();
    path('M-46-196Q2-262 50-196Q30-214 2-212Q-26-214-46-196Z',VANG);dot(2,-238,13,VANG);path('M-90-60Q0-16 92-62L98-8Q0 20-96-8Z',KEM);
    eyes(4,-160,14,{gap:2.6,look:can>0?[.6,.3]:c>.3?[.1,-.4]:[.8,.4],mood:c>.2?.9:-.3,lid:c>.2?.35:.1,lidc:'#d9557f'});ring(4-18.2,-160,18,DONG2,3);ring(4+18.2,-160,18,DONG2,3);line(0,-160,8,-160,DONG2,3);
    if(c>.5)path('M-14-116Q6-128 26-112',MAN2,5);else{const o=lerp(.35,1,clamp(1-can*.3));path(`M-22-128Q6-136 38-130Q40-${128-34*o} 8-${128-40*o}Q-22-${128-32*o}-22-128Z`,MAN2);for(let i=0;i<5;i++)box(-14+i*10,-131,8.6,9,KEM,2);if(can>.2)for(let i=0;i<4;i++)box(-10+i*10,-100,8.6,8,KEM,2)}done();
  // đồng xu
  const X=lerp(lerp(1190,800,clamp((s.t)/Math.max(.5,s.at('Not the metal')-.5))),1240,seg(c,.35,1.0,inOut)),Y=lerp(850,620,1-clamp(0))+(c>.35?0:0)-(c>.3&&c<1?100*sin((c-.3)/.7*PI):0);
  if(c<.4){limb(790,1240,X+100,Y+130,330,330,1,'#d9557f',96);}xu(X,Y,1.75,{look:n>-.2?[-.05,0]:c<.4?[-.9,-.1]:[-.8,-.2],mood:c<.6?1:.3,smile:n>-.2?.5:-.3,lid:n>0&&l<0?.2:0,open:can>.3?.95:n>-.1&&l<.3?.35*abs(sin(s.t*8)):.1,rang:c>.1?1:0,lh:n>0?[-126,64]:[-140,-40],rh:n>0&&n<1.8?[158,-118]:[130,30],pose:c<.35?'fall':'stand',seed:5,chan:1});
  if(c<.4){for(let i=0;i<3;i++)oval(X+86,Y+66+i*36,40,22,'#ff9fbd',.3)}
  if(c>-.1&&c<.7){burst(X-160,Y-60,c+.05,{n:14,r:240,size:16,dur:.5,c:[VANG,KEM]})}
  box(-900,1010,3800,500,'#6b2a4a');box(-900,1010,3800,40,'#a83e5e');for(let i=0;i<3;i++)loTien(1620+i*120,1012,1.2,.8-.2*i,1);done();vignette(.3,'#052a38')},
// ---------- 4
'xep-hang'(s){const z=s.on('To the mint',1.2,.4,inOut),ln=s.hit('always a line');camera(lerp(780,1130,z),lerp(640,470,z),lerp(1.24,1,z),lerp(.03,-.03,z));
  bg('#1a0b30','#3a1450','#8a2f5c');glow(1360,190,820,'#ff6a3a',.55);
  // khối phố tối nhìn chéo từ trên
  const nha=(x,y,w,h,i)=>{const c=lay(['#3b1a5a','#47205f','#2f1650','#5a2a66'],i);poly([[x,y],[x+w,y-w*.32],[x+w,y-w*.32-h],[x,y-h]],c);poly([[x,y],[x-w*.7,y-w*.26],[x-w*.7,y-w*.26-h],[x,y-h]],dark(c,.35));poly([[x,y-h],[x+w,y-w*.32-h],[x+w*.3,y-w*.58-h],[x-w*.7,y-w*.26-h]],lite(c,.14));for(let a=0;a<3;a++)for(let b=0;b<h/54-1;b++)if(rand(i*9+a*5+b)<.5){const X=x+w*(.16+a*.27);path(`M${X} ${y-X*0-(X-x)*.32-30-b*50}l22-7v-28l-22 7z`,rand(i+a+b)<.6?'#ffcf6a':'#ff8f7a')}};
  const PT=[[-60,1130],[330,960],[760,1010],[1030,860],[760,690],[1010,560],[1290,560],[1390,420]],Q=u=>{const n=PT.length-1,k=min(n-1,floor(u*n)),f=u*n-k,a=PT[max(0,k-1)],b=PT[k],c=PT[k+1],d=PT[min(n,k+2)],h=i=>.5*(2*b[i]+(c[i]-a[i])*f+(2*a[i]-5*b[i]+4*c[i]-d[i])*f*f+(3*b[i]-a[i]-3*c[i]+d[i])*f*f*f);return[h(0),h(1)]};
  for(const[w,c]of[[150,'#5a2560'],[124,'#8a3f74']]){g.beginPath();for(let i=0;i<=80;i++){const q=Q(i/80);i?g.lineTo(...q):g.moveTo(...q)}pen(c,w)}
  [[180,790,150,190],[470,850,130,150],[980,1050,190,120],[1420,960,200,190],[1700,800,190,240],[560,620,150,170],[300,560,170,200],[120,430,160,230],[620,420,150,190],[880,400,140,190],[1660,520,170,200],[1880,1010,190,200],[1240,790,150,130]].sort((a,b)=>a[1]-b[1]).forEach((b,i)=>nha(...b,i));
  // xưởng đúc: khối san hô rực ở cuối phố
  glow(1420,250,430,'#ff9a4a',.6);tyThe(1430,250,.62,{mo:.55,rot:-.12});path('M1330 440C1330 330 1470 320 1480 430L1480 480H1330Z',MAN2);path('M1346 440C1346 350 1458 344 1464 430L1464 474H1346Z',VANG);for(let i=0;i<3;i++)smoke(1230+i*190,110,{n:6,h:180,w:30,c:'#ff9c86',sp:.3,t:T+i});
  // hàng xu xỉn nhích từng bước
  const buoc=floor(s.t*1.5)+inOut(clamp(frac(s.t*1.5)/.4));for(let i=30;i>=0;i--){const u=(i+frac(buoc))/31;if(u>.97)continue;const q=Q(u),z2=lerp(1.35,.62,u),n=frac(s.t*1.5)<.4?6*sin(frac(s.t*1.5)/.4*PI):0;softShadow(q[0],q[1]+4,30*z2,8*z2,.5);xn(q[0],q[1]-38*z2-n,33*z2,2,0,.08*sin(i*2+s.t*3),1,i%3?1:1)}
  if(ln>-.2)dan(4,1560,560,.62,{c:VANG,look:[-.5,.3],rh:[96,-150+12*sin(s.t*8)],open:.4});
  done();xu(250,850,1.6,{b:2,sh:0,lung:z>.1&&ln<.1?1:0,look:ln>0?[.1,-.1]:[.8,-.5],lid:ln>0?.45:.1,mood:ln>0?.7:.2,smile:-.3,open:z<=.1?.3*abs(sin(s.t*7)):0,seed:3});vignette(.45,'#0d0418')},
'xuc-xich'(s){const m=s.on('swallowed a curtain',.9,.35,outBack),v=s.p;bg('#0a3c52','#0f7079','#1aa394');camera(960,540,lerp(1.12,1.0,smooth(v)),.02*sin(s.t*.7));for(let i=0;i<9;i++)curve(-200,100+i*130,900,-60+i*150+40*sin(i),2200,180+i*110,alpha(i%2?'#5fe0c2':'#08303f',.22),18+10*(i%3));for(let i=0;i<20;i++){const x=frac(rand(i)-s.t*.012)*2200-120,y=rand(i+3)*1080;g.save();fade(.5);dot(x,y,14+30*rand(i+6),i%4?'#7fe8d0':VANG);g.restore()}
  tyThe(1640,170,.36,{mo:.0,rot:.5,c:'#c4457a',c2:'#8a2a5c'});tyThe(210,250,.3,{mo:.0,rot:-.6,c:'#c4457a',c2:'#8a2a5c'});
  tyThe(1010,520,lerp(1.5,1.42,v),{mo:clamp(m),rot:-.09+.05*sin(s.t*.9)});
  // đồng xu tí hon cạnh khối khổng lồ
  const bay=12*sin(s.t*3);at(300,880+bay);oval(0,120,210,44,'#0a4a5a');oval(0,108,204,40,NGOC);done();xu(300,820+bay,.95,{b:2,sh:0,look:[.7,-.9],smile:.2,open:m<=0?.35*abs(sin(s.t*7)):m<1?.8:.2,mood:.6,rh:[126,-60],seed:2});done();cayBui(1880,1130,1.0,'#0a5468');cayBui(1700,1160,.7,'#0d6a78');vignette(.3,'#042430')},
'vi-khuan'(s){const n=s.on('More than a billion',.7,.3,inOut),b=s.hit('minding its own'),z=s.on('minding its own',.8,.3,inOut);camera(lerp(960,900,z),lerp(540,560,z),lerp(lerp(1.0,1.02,n),1.26,z));
  // biển cổ xưa
  bg('#d6e86a','#5fc97a','#148a72','#0a4a5c');lightShafts({c:'#fbffb8',a:.22,n:8,h:1000});for(let l=0;l<3;l++){const c=lay(['#2fae82','#1a8a78','#0f6670'],l);hills(700+l*130,c,{amp:70,seed:11+l*5,n:8,dx:s.t*(14+l*22)});for(let i=0;i<4;i++){const x=((i*620+l*210-s.t*(14+l*22))%2480+2480)%2480-240,y=720+l*130;path(`M${x-70} ${y+120}L${x-34} ${y-150-30*l}Q${x} ${y-190-30*l} ${x+30} ${y-140-30*l}L${x+74} ${y+120}Z`,dark(c,.2));smoke(x,y-160-30*l,{n:7,h:260,w:26,c:lite(c,.15),t:T+i})}}
  for(let i=0;i<13;i++){const x=((rand(i)*2200-s.t*(40+60*rand(i+4)))%2300+2300)%2300-150,y=120+rand(i+9)*760;at(x,y,sin(s.t+i)*.4+i);i%3?oval(0,0,46,18,lay(['#7a6cf0','#ffd04d','#ff8fb0'],i)):dot(0,0,24,'#c9f27a');i%3?oval(-10,-5,24,6,'#ffffff66'):dot(-6,-7,8,'#ffffff88');done()}
  // bóng tế bào khổng lồ lướt sau lưng
  const gx=lerp(2700,1330,smooth(s.t/s.d*1.15)),gy=430;g.save();fade(.94);blob(gx,gy,520,'#0d5a66',{seed:4,amp:.05,n:16});blob(gx-10,gy-14,496,'#17808a',{seed:4,amp:.05,n:16});blob(gx-60,gy-90,330,'#2a9f9c',{seed:6,amp:.05});dot(gx+150,gy+110,150,'#0d4a5c');dot(gx+138,gy+96,120,'#125f70');g.restore();if(z>0)eyes(gx-230,gy-70,46*outBack(clamp(z*1.5)),{gap:2.7,look:[-1,.5],lid:.28,lidc:'#125f70'});
  const vx=lerp(620,690,s.p)+16*sin(s.t*1.4),vy=620+34*sin(s.t*2);viKhuan(vx,vy,1.18,{rot:.05*sin(s.t*2),huyt:1,look:[.6,-.5],lid:.3});
  for(let i=0;i<4;i++){const u=frac(s.t*.45+i/4),x=vx+190+u*60+40*sin(u*7+i),y=vy-120-u*330;g.save();fade(sin(u*PI));at(x,y,.2*sin(s.t*4+i),1.1);oval(0,0,19,14,KEM,-.3);line(17,-3,17,-70,KEM,8);if(i%2)curve(17,-70,40,-62,42,-38,KEM,8);else{line(17,-70,60,-80,KEM,9);line(60,-80,60,-14,KEM,8);oval(44,-10,19,14,KEM,-.3)}done();g.restore()}
  bubbles(16,{c:'#f4ffcf',a:.5});done();cayBui(60,1150,1,'#0a4a5c');if(n>0&&z<.6)tag(380,120,'> 1,000,000,000 years',{size:52,p:clamp(n*1.3)*clamp(2.5-z*5),b:'#0a4a5c'});vignette(.25,'#04303a')},
'don-vao'(s){const v=s.hit('inside a bigger cell'),k=s.hit('Nobody knows'),nha=s.on('exactly how',.7,.05,inOut),an=inOut(clamp((v+.9)/1.25));
  // pha 1: tế bào lớn ôm trọn vi khuẩn
  const A=()=>{const zz=s.on('Nobody knows',.8,.1,inOut);camera(lerp(960+40*s.p,1080,zz),lerp(540,430,zz),lerp(1.05,1.42,zz));bg('#0a4a5c','#148a72','#8fd46a');lightShafts({c:'#fbffb8',a:.16,n:7});bubbles(14,{c:'#f4ffcf',a:.4});hills(960,'#0a3f4f',{amp:36,seed:9,n:9});const X=1210-70*an,Y=520,mo=sin(an*PI)+(an<.5?.35*(1-an*2):0);for(const[cc,ww]of[['#0a4f5e',104],['#22a39c',84]])for(const d of[-1,1]){g.beginPath();g.moveTo(X-280,Y+d*340);g.quadraticCurveTo(X-400-220*mo,Y+d*(300-60*an),X-400-250*mo,Y+d*(170-150*an));pen(cc,ww)}
    blob(X+10,Y+16,470,'#0a4f5e',{seed:4,amp:.05,n:18});blob(X,Y,456,'#22a39c',{seed:4,amp:.05,n:18});blob(X-30,Y-40,330,'#37bfae',{seed:6,amp:.06});dot(X+190,Y+140,124,'#7a2a6a');dot(X+176,Y+124,106,'#a8407f');dot(X+150,Y+96,44,'#d06aa0');
    path(`M${X-470} ${Y-190*mo-20}Q${X-190} ${Y-120*mo} ${X-60} ${Y}Q${X-190} ${Y+120*mo} ${X-470} ${Y+190*mo+20}Z`,'#125f70');
    viKhuan(lerp(250,X-120,an),Y+20+16*sin(s.t*3),.82,{look:v>-.4?[.8,-.2]:[.6,-.4],huyt:v<-1,open:v>-1&&v<.5?.8:0,mood:v>-1?1:0,roi:v<.1?1:0,rot:.08*sin(s.t*4)});
    g.save();fade(.35*clamp(an*2-1));blob(X,Y,456,'#37bfae',{seed:4,amp:.05,n:18});g.restore();
    eyes(X-60,Y-280,48,{gap:2.7,look:k>.3?[.8*sin(s.t*2.4),-.5]:[-.6,.7],mood:v>-.3?.7:0,lid:.1,lidc:'#22a39c'});mouth(X-60,Y-196,70,{smile:v>0?.2:.5});if(k>0)for(let i=0;i<3;i++)text(X+230+i*96,250+60*i-26*abs(sin(s.t*4+i)),'?',110*outBack(clamp(k*2.4-i*.4))||1,{c:lay([VANG,KEM,SAN4],i),w:900,qa:false});done()};
  // pha 2: nhà riêng bên trong, đủ thứ đồ
  const B=()=>{const gn=s.on('It never moved out',1.4,-.25,inOut);camera(lerp(960,1010,gn),lerp(540,650,gn),lerp(lerp(1.14,1,nha),1.5,gn),lerp(0,-.03,gn));bg('#125f70','#1d8a8c');for(let i=0;i<12;i++)for(let j=0;j<8;j++){g.save();fade(.25);dot(60+i*170+(j%2)*85,50+j*110,24,'#37bfae');g.restore()}box(-100,850,2200,400,'#a8431c');for(let i=0;i<14;i++)line(-60+i*160,850,-180+i*190,1200,'#8a3516',6);box(-100,844,2200,20,DONG3);oval(960,960,640,92,SAN3);oval(960,952,600,80,'#a83e5e');oval(960,948,460,56,SAN2);
    // cửa sổ có rèm
    box(180,170,430,400,KEM,30);box(204,194,382,352,'#0d4a5c',20);clip(()=>g.rect(204,194,382,352),()=>{for(let i=0;i<7;i++)dot(230+i*60,300+80*sin(i*2+s.t*.7),20+12*rand(i),'#37bfae')});for(const d of[-1,1])path(`M${395+d*230} 150C${395+d*190} 330 ${395+d*150} 460 ${395+d*250} 590H${395+d*280}V150Z`,SAN);box(140,136,510,26,DONG,13);
    box(1360,250,360,26,DONG2,8);for(let i=0;i<6;i++)box(1376+i*48,150+14*(i%3),38,100-14*(i%3),lay([SAN,VANG,'#7a6cf0',NGOC4],i),6);at(1660,250,0,.52);path('M-50-90H50L36 0H-36Z',SAN2);for(let i=0;i<5;i++)oval((i-2)*28,-140,18,64,NGOC,(i-2)*.35);done();
    // đèn đứng, chậu cây
    line(1560,860,1560,470,MAN,16);path('M1450 480L1500 350H1620L1670 480Z',VANG);glow(1560,500,420,'#ffd98f',.5);softShadow(320,866,130,18,.4);path('M240 730H400L372 866H268Z',SAN);for(let i=0;i<7;i++){at(320,730,(i-3)*.36+.04*sin(s.t*1.5+i),.9);path('M0 0Q-50-130 0-260Q50-130 0 0',i%2?NGOC2:NGOC);done()}
    // ghế bành và vi khuẩn đi dép, đọc báo
    softShadow(960,880,460,40,.45);box(560,470,820,380,'#4a3ab0',90);box(560,460,800,360,'#7a6cf0',90);box(520,620,150,260,'#5a49c8',60);box(1250,620,150,260,'#5a49c8',60);viKhuan(960,640,1.12,{roi:0,look:[-.1,.1],lid:.35,smile:.9,rot:.012*sin(s.t*2)});box(620,740,680,120,'#8f80ff',50);
    const ly=s.on('It never moved out',.5,.1);limb(1160,740,1260,660-30*ly,100,100,-1,SAN2,30);at(1262,650-30*ly,-.15*ly);box(-34,-60,68,72,KEM,12);ring(42,-26,20,KEM,10,-1.6,1.6);done();for(let i=0;i<2;i++)curve(1250+i*24,560-30*ly,1264+i*24,530-30*ly,1250+i*24,500-30*ly,'#ffffff88',7);
    for(const d of[-1,1]){oval(960+d*70,892,66,26,SAN);oval(960+d*70-8,884,40,14,SAN4)}done()};
  if(nha<1)A();if(nha>0){g.save();g.beginPath();g.arc(1040,540,max(.01,1300*nha),0,TAU);g.clip();B();g.restore()}vignette(.28,'#04242e')},
'cuon-so'(s){const h=s.hit('Thirty-seven'),mo=inOut(clamp((s.t-.25)/1.1)),n=s.on('Thirty-seven',.7,.2,outBack),d=s.hit('its own DNA');camera(lerp(900,960,s.p),lerp(600,500,smooth(s.p*1.3)),lerp(1.3,1.02,smooth(s.p*1.3)),-.02);
  // mặt bàn nhìn chéo từ trên, đèn bàn ấm
  bg('#3a1512','#7a3226','#a8492e');for(let i=0;i<10;i++){box(-200,-60+i*124,2400,118,i%2?'#8a3b28':'#94432d');curve(-100,i*124,900,20+i*124+10*sin(i),2100,-6+i*124,'#6e2c1e',5)}glow(960,470,900,'#ffb860',.5);
  dot(1700,170,170,'#5a1f18');dot(1692,160,160,NGOC2);dot(1692,160,132,'#0a4657');dot(1692,160,120,'#7a3f22');oval(1660,130,46,20,'#a8683f',-.5);for(let i=0;i<3;i++){at(190+i*30,220+i*70,-.5+i*.24);box(-150,-14,300,28,lay([VANG,SAN,NGOC],i),8);poly([[150,-14],[196,0],[150,14]],KEM);done()}
  at(1640,900,.3);box(-150,-100,300,200,'#e8d5a8',10);for(let i=0;i<5;i++)line(-110,-60+i*30,90-20*(i%2),-60+i*30,'#b99a6a',6);done();
  // cuốn sổ: bìa rồi mở
  softShadow(960,800,620,60,.5);const X=960,Y=520,w=470,hh=330;box(X-w*mo-14,Y-hh-14,w*mo+w+28,hh*2+28,SAN3,26);box(X,Y-hh,w,hh*2,'#e8cf9c',12);for(let i=0;i<4;i++)box(X,Y-hh+4,w-6-i*6,hh*2-8,i%2?'#f2dfb4':KEM,12);
  if(mo<.5){const q=cos(mo*PI);g.save();g.translate(X,0);g.scale(max(.02,q),1);box(0,Y-hh-10,w+10,hh*2+20,SAN2,20);box(0,Y-hh-10,w,hh*2+20,SAN,20);box(40,Y-120,w-90,150,KEM,14);for(let i=0;i<3;i++)line(80,Y-80+i*36,w-100-40*i,Y-80+i*36,SAN2,8);g.restore()}else{const q=-cos(mo*PI);g.save();g.translate(X,0);g.scale(-max(.02,q),1);for(let i=0;i<4;i++)box(0,Y-hh+4,w-6-i*6,hh*2-8,i%2?'#f2dfb4':KEM,12);for(let r=0;r<9;r++)for(let c=0;c<9;c++){const cc=lay([SAN,NGOC,VANG,'#7a6cf0'],floor(rand(r*9+c)*4));box(40+c*43,Y-hh+50+r*64,34,40,alpha(cc,.75),7)}g.restore()}
  curve(X,Y-hh,X+16,Y,X,Y+hh,'#c9a56a',10);
  // vòng DNA khép kín nổi khỏi trang phải, 37 đoạn màu
  if(mo>.55){const u=outBack(clamp((mo-.55)/.45)),cx=lerp(X+236,X+236,n),cy=Y-6-24*u+8*sin(s.t*2),R=200*u,qq=s.t*.5;softShadow(cx+16,cy+R+34,R*.9,22,.25);for(let i=0;i<37;i++){const a=qq+i/37*TAU,on=h>-.1?clamp((h+.1)*37/1.3-i):0,c=on>0?lay([SAN,NGOC,VANG,'#7a6cf0','#ff7fa8'],i):'#c9b48a',r=26+8*bump(on,0,.5,.6,1);for(let j=0;j<5;j++){const b=a+j/5*TAU/37*.92,t1=16*sin(b*18.5*1),x1=cx+cos(b)*(R+t1),y1=cy+sin(b)*(R+t1),x2=cx+cos(b)*(R-t1),y2=cy+sin(b)*(R-t1);line(x1,y1,x2,y2,alpha(c,.85),7);dot(x1,y1,9*u,c);dot(x2,y2,9*u,dark(c,.25))}}
    if(n>0)text(cx,cy+4,'37',190*max(.01,n),{c:SAN2,w:900})}
  // tay lật sổ (vi khuẩn chủ nhà) và đồng xu ngó qua mép
  {const tx=X+(mo<1?cos(mo*PI)*w*.96:-w*.9),ty=Y+hh*.45-sin(mo*PI)*120;limb(60,1560,tx,ty,640,640,-1,SAN2,92);limb(54,1550,tx-4,ty-6,640,640,-1,SAN,70);dot(tx,ty,58,SAN2);dot(tx-5,ty-6,50,SAN);for(let i=0;i<3;i++)oval(tx+34,ty-34+i*32,34,15,SAN4,.1)}
  xu(1640,560,1.25,{b:2,sh:0,look:[-.9,n>0?-.1:.2],smile:.3,open:h>0&&h<.8?.7:.2*abs(sin(s.t*7)),lh:[-130,60],rh:[110,90],seed:6,bong:true});for(let i=0;i<12;i++){const u=frac(rand(i)+s.t*.07);g.save();fade(.5*sin(u*PI));dot(600+i*80,900-u*760,5,'#ffe2a6');g.restore()}
  done();vignette(.45,'#1a0508')},
});

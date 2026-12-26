// VẬT CHỦ ĐẠO của phim vi rút dại: viên đạn (vi rút), đôi chân máy, đường ray, ống thần kinh, kháng thể chữ Y, não, bạn, chú chó.
const CAM={a:'#ff7a2e',d:'#c6392f',l:'#ffb552',g:'#ffd866'},LUC={a:'#2fd27c',d:'#128a5c',l:'#8df5b4',g:'#d8ffe0'},NGOC={a:'#27c8d8',d:'#107f9c',l:'#9af4f2',g:'#e0ffff'};
// ==================== 1. VI RÚT: viên đạn nằm ngang, mũi tròn bên phải, đuôi phẳng không có gai ====================
const _DAN='M-118-68L38-68C100-68 134-36 134 0C134 36 100 68 38 68L-118 68Q-134 68-134 52L-134-52Q-134-68-118-68Z';
function viRut(x,y,s=1,o={}){const {rot=0,look=[.5,.1],lid=.55,smile=.6,open=0,mood=0,gai=1,xam=0,mat=1,t=T,seed=0,dir=1,shut,nen=1,ao=1}=o;
  const m=c=>xam?mix(c,'#a9aac0',.86*xam):c,A=m(CAM.a),D=m(CAM.d),L=m(CAM.l),G=m(CAM.g);at(x,y,rot,s*dir,s);
  const q=(px,py,a,i)=>{const w=.12*sin(t*3.2+i*1.7+seed)*(xam?0:1);at(px,py,a+w);line(0,2,0,-20*gai,D,9);line(-2,0,-2,-20*gai,A,4);oval(0,-25*gai,14,10,G);oval(4,-22*gai,9,6,m('#ffae3a'));oval(-4,-29*gai,5,3,'#fff6d0');done()};
  if(gai>.02){for(let i=0;i<6;i++){q(-104+i*29,-66,0,i);q(-104+i*29,66,PI,i+7)}for(let i=0;i<5;i++){const a=-1.12+i*.56;q(40+cos(a)*92,sin(a)*68,a+PI/2,i+14)}}
  path(_DAN,D);clip(()=>{g.save();g.scale(nen,nen);const p=P(_DAN);g.restore();g.roundRect(-134,-68,268,136,[16,70,70,16])},()=>{box(-140,-80,290,140,A);g.save();fade(.5);for(let i=0;i<11;i++){curve(-150+i*30,80,-120+i*30,0,-138+i*30,-80,D,7)}g.restore();
    g.save();fade(.55);path('M-140-80H140V-34C80-50 0-48-140-46Z',L);g.restore();g.save();fade(.35);path('M-140 70H140V30C60 52-40 46-140 40Z',D);g.restore()});
  path('M-112-55C-60-60 0-60 44-56',alpha('#ffffff',.75),7);dot(66,-50,4.5,'#ffffff');
  if(mat){if(xam>.7){for(const d of[-1,1])for(const r of[-1,1])line(56+d*27-11,-10-r*11,56+d*27+11,-10+r*11,'#4a4b66',7);curve(34,34,56,28,78,34,'#4a4b66',6)}
    else{eyes(56,-10,20,{gap:2.7,look,mood,shut:shut??blink(t,seed*.7+.3),lid,lidc:D,bc:'#5a1220'});mouth(58,26,34,{smile,open,c:'#5a1220'})}}done()}
// bọng bọc hàng
function bong(x,y,r,o={}){const {c='#9be8ff',a=1,draw}=o;if(r<=0)return;g.save();fade(a);dot(x,y,r,alpha(c,.24));if(draw)draw();dot(x,y,r,rgrad(x-r*.3,y-r*.4,r*.2,r,alpha('#ffffff',.02),alpha(c,.06),alpha(c,.34)));ring(x,y,r,alpha('#e9fbff',.85),max(3,r*.035));ring(x,y,r*.88,alpha('#ffffff',.55),max(3,r*.05),-2.7,-1.9);ring(x,y,r*.88,alpha('#ffffff',.4),max(2,r*.03),.4,.9);g.restore()}
// ==================== 2. ĐÔI CHÂN MÁY (dynein, vẽ giản lược): hai khớp là hai vòng tròn. di = quãng đường (px), nền trôi đúng bằng di thì chân không trượt ====================
function chanMay(x,y,s,di,o={}){const {S=120,cao=190,c='#ffe6bd',v='#ff4f86',giay='#fff',dung=0,nhun=1}=o,D=di/s;at(x,y,0,s);const fp=k=>{const f=frac(D/(2*S)+k/2);return f<.5?[lerp(S/2,-S/2,f*2),0,0]:[lerp(-S/2,S/2,inOut((f-.5)*2)),-sin((f-.5)*TAU)*44,sin((f-.5)*TAU)]};
  const A=dung?[-38,0,0]:fp(1),B=dung?[38,0,0]:fp(0),hy=-cao+(dung?0:nhun*9*abs(sin(D/S*PI)));
  const leg=(p,far)=>{const cc=far?dark(c,.38):c,vv=far?dark(v,.38):v,fx=p[0],fy=p[1]-18,kx=lerp(0,fx,.5)+26+p[2]*20,ky=lerp(hy,fy,.52);line(0,hy,kx,ky,cc,17);line(kx,ky,fx,fy,cc,11);
    ring(kx,ky,24,vv,14);for(let i=0;i<6;i++){const a=i/6*TAU+D*.02;dot(kx+cos(a)*24,ky+sin(a)*24,4.5,lite(vv,.5))}dot(kx,ky,9,cc);
    at(fx,p[1],-.5*p[2]);path('M-24-2C-28-30-6-36 6-34C16-32 14-20 26-18C40-16 44-2 40 0Z',far?dark(giay,.35):giay);box(-26,-7,68,8,vv,4);done()};
  leg(A,1);leg(B,0);
  box(-46,hy-14,92,26,dark(v,.2),13);box(-46,hy-18,92,22,v,11);box(-34,hy-14,50,6,lite(v,.5),3);done();return y+hy*s}
// kẻ đi bộ trọn bộ: chân + bọng + vi rút. (x,y) = điểm chân chạm ray
function keDi(x,y,s,di,o={}){const {S=120,b=1,dir=1}=o;at(x,y,0,dir,1);const hy=chanMay(0,0,s,di,{S,...o})*1,w=sin(di/s/S*PI);const cy=hy-150*s;if(b)bong(4*s,cy,158*s,{draw(){viRut(4*s,cy+4*s*w,s*.84,{rot:.03*w,...o,dir:1})}});else viRut(4*s,hy-78*s,s*.84,{rot:.03*w,...o,dir:1});if(b){curve(-40*s,hy-16*s,-30*s,hy-2*s,0,hy-6*s,'#ff4f86',8*s);curve(40*s,hy-16*s,30*s,hy-2*s,0,hy-6*s,'#ff4f86',8*s)}done()}
// ==================== 3. ĐƯỜNG RAY (vi ống): ba hàng viên gạch hai màu ====================
function ray(y,di,o={}){const {s=1,c1='#ffb13d',c2='#ff7f3f',w=74,hang=3,x0=-120,x1=W+120}=o,ww=w*s,h=30*s;box(x0,y+hang*h-4,x1-x0,18*s,'#0a0b38');for(let r=hang-1;r>=0;r--){const off=((di+r*ww*.34)%(ww*2)+ww*2)%(ww*2);for(let i=-1;i<(x1-x0)/ww+2;i++){const x=x0+i*ww-off,k=((i%2)+2)%2,c=k?c1:c2,e=r?dark(c,.16*r):c;box(x+2,y+r*h,ww-4,h-2,e,11*s);if(!r)box(x+12*s,y+5*s,ww-32*s,6*s,lite(c,.45),3*s)}}}
// ==================== 4. TRONG ỐNG THẦN KINH, nhìn ngang ====================
function trongOng(di,o={}){const {c=['#0a0f42','#1b2a8c','#0c1149'],den=1,dx=1980,dy=430,nut='#46e6ff',ven='#2c49c9',tan=1,mo=1}=o;bg(...c);
  for(let i=0;i<7;i++){const y=230+i*105,ph=di*.3;g.beginPath();for(let j=0;j<=16;j++){const X=-40+j*130,Y=y+18*sin((X+ph)*.004+i*1.7)+8*sin((X+ph)*.011+i);j?g.lineTo(X,Y):g.moveTo(X,Y)}pen(alpha(i%2?'#4a63ea':'#3149c4',.5),i%3?5:9)}
  if(den)glow(dx,dy,900,'#c65cff',.75*den),glow(dx,dy,360,'#ffd1f5',.8*den);
  for(let i=0;i<10;i++){const z=.35+.3*rand(i+3),x=((rand(i*3+1)*2500-di*z)%2500+2500)%2500-260,y=170+rand(i*7)*640,k=i%3;g.save();fade(.62);if(k===0){at(x,y,.3+rand(i),.55+.4*rand(i));box(-90,-40,180,80,'#1d8f86',40);box(-84,-37,160,60,'#35c9a6',32);for(let q=0;q<4;q++)curve(-62+q*36,-32,-40+q*36,0,-60+q*36,20,'#1d8f86',7);done()}else{dot(x,y,26+20*rand(i),k===1?'#4d6bff':'#8a5cf0');dot(x-8,y-9,10,'#b9c7ff')}g.restore()}
  const tg=(lat)=>{const w=760,off=((di)%w+w)%w;for(let i=-1;i<4;i++){const x=i*w-off;at(0,lat?H:0,0,1,lat?-1:1);g.beginPath();g.moveTo(x+26,-60);g.lineTo(x+26,64);g.quadraticCurveTo(x+34,150,x+130,150);g.lineTo(x+w-130,150);g.quadraticCurveTo(x+w-34,150,x+w-26,64);g.lineTo(x+w-26,-60);fill('#131a63');g.beginPath();g.moveTo(x+26,-60);g.lineTo(x+26,44);g.quadraticCurveTo(x+34,122,x+130,122);g.lineTo(x+w-130,122);g.quadraticCurveTo(x+w-34,122,x+w-26,44);g.lineTo(x+w-26,-60);fill(ven);
      for(let q=0;q<3;q++)line(x+110,92-q*26,x+w-110,92-q*26,alpha('#6f8bff',.5-.1*q),7);glow(x,70,150,nut,.55);box(x-15,-60,30,150,nut,15);box(x-8,-60,9,130,'#d8fbff',5);done()}};tg(0);if(!o.motTuong)tg(1);
  for(let i=0;i<3;i++){const L=2700,x=((i*930+300-di*1.25)%L+L)%L-330,y=[250,640,330][i];at(x,y,[-.16,.12,.2][i],1.15);box(-130,-52,260,104,'#0f6f70',52);box(-124,-52,248,92,'#2fb89a',46);box(-104,-42,150,16,'#8df0cf',8);clip(()=>g.roundRect(-116,-44,232,78,38),()=>{for(let q=0;q<7;q++)curve(-112+q*36,q%2?44:-52,-86+q*36,-6,-104+q*36,q%2?-16:12,'#0f8a80',10)});done()}
  if(tan){motes(26,{c:['#8fb4ff','#ff9be8','#7dffe2'],r:7,dx:-.03,a:.55,seed:4})}}
// ==================== 5. NÃO ====================
const _NAO='M-250 40C-300-30-268-120-196-140C-180-210-92-236-36-204C16-250 118-236 146-184C220-186 272-120 250-58C292-6 262 74 196 84C176 122 118 134 72 118C20 150-62 142-96 108C-160 130-236 110-250 40Z';
function nao(x,y,s=1,o={}){const {a='#c95cf0',d='#7a2bb8',l='#f3a6ff',sang=1,cuong=1,mat,t=T}=o;at(x,y,0,s);if(sang)glow(0,-40,520,'#c65cff',.55*sang);
  if(cuong){path('M-46 90C-40 190-64 260-58 420H58C62 280 46 180 74 90Z',d);path('M-24 90C-20 190-40 260-34 420H8C10 280 6 180 24 90Z',a);path('M110 76C196 60 236 110 214 150C186 196 96 190 74 146Z',dark(a,.18));for(let i=0;i<5;i++)curve(88+i*8,118+i*12,150,96+i*18,216-i*7,112+i*13,d,6)}
  path(_NAO,d);at(-4,-10,0,.955);path(_NAO,a);done();clip(()=>g.ellipse(0,-60,270,190,0,0,TAU),()=>{g.save();fade(.4);oval(-90,-150,190,80,l,-.25);g.restore()});
  const n=[[-210,-40,-150,-110,-120,-30],[-180,40,-110,-10,-70,60],[-120,-160,-60,-90,-90,-40],[-60,-190,30,-150,-20,-80],[-40,-40,30,-60,30,20],[-30,90,40,20,100,84],[70,-200,60,-120,140,-120],[80,-60,150,-90,190,-20],[120,40,180,-10,236,20],[190,-140,170,-80,232,-70]];
  n.forEach((p,i)=>{curve(p[0],p[1],p[2],p[3],p[4],p[5],d,13);curve(p[0]+3,p[1]-9,p[2]+3,p[3]-9,p[4]+3,p[5]-9,alpha(l,.55),4)});if(o.dom)o.dom();if(mat)mat();done()}
// dải ca rô
function caRo(x,y,w,h,n=12,m=2,c1='#fff',c2='#1b1240'){const a=w/n,b=h/m;for(let j=0;j<m;j++)for(let i=0;i<n;i++)box(x+i*a,y+j*b,a+.6,b+.6,(i+j)%2?c1:c2)}
// cổng đích trước một chỗ: hai cột + băng ca rô
function congDich(x,y,w,h,o={}){const {k=1,cot='#ffd25e'}=o;for(const d of[-1,1]){box(x+d*w/2-18,y-h,36,h,dark(cot,.25),10);box(x+d*w/2-18,y-h,22,h,cot,10);dot(x+d*w/2,y-h-14,30,'#ff5d8f');dot(x+d*w/2-8,y-h-22,10,'#ffc0d6')}g.save();g.beginPath();g.rect(x-w/2,y-h-40,w*k,140);g.clip();caRo(x-w/2,y-h+6,w,76,16,2);box(x-w/2,y-h+76,w,10,'#00000030');g.restore()}
// ==================== 6. KHÁNG THỂ: chữ Y lộn ngược, hai càng làm chân chạy. (x,y) = chỗ chân chạm đất ====================
function chuY(x,y,s=1,o={}){const {t=T,dir=1,bo=LUC,chay=1,sp=2.3,ph=0,smile=.8,open=0,mood=0,look=[.6,0],L,Rr,nghieng=.12,lat=0,gay=0,shut}=o,w=t*sp*TAU+ph,nh=chay?abs(sin(w))*22:3*sin(t*2+ph);at(x,y,0,s*dir,s);if(!lat)softShadow(0,4,70,14,.35);
  at(0,-96-nh,chay?nghieng:0);if(lat)g.rotate(lat);
  for(const d of[1,-1]){const a=chay?.95*sin(w+(d>0?PI:0)):d*.42,c=d>0?bo.d:bo.a;at(d*9,0,-a*.85);box(-15,-8,30,58,c,14);at(0,44,chay?max(0,sin(w+(d>0?PI:0)+1.4))*1.1:0);box(-17,-6,34,56,d>0?bo.d:lite(bo.a,.12),15);path('M-19 40Q-20 26 0 26Q19 26 24 38Q40 40 42 54H-19Z',d>0?dark('#ffffff',.3):'#ffffff');done();done()}
  const hl=L||[-54,-40+(chay?26*sin(w):4*sin(t*2))],hr=Rr||[58,-46-(chay?26*sin(w):-4*sin(t*2))];limb(-16,-74,hl[0],hl[1],34,34,1,bo.d,14);dot(hl[0],hl[1],11,bo.d);
  box(-30,-158,60,166,bo.d,30);box(-30,-160,52,164,bo.a,26);box(-20,-146,12,110,alpha('#ffffff',.35),6);
  box(-34,-146,68,20,'#ffffff',8);box(-34,-134,68,8,'#ffcf3d');path(`M-32-140Q-60-${150+8*sin(t*9)} -74-${132+10*sin(t*9)}L-66-${118+8*sin(t*9)}Q-50-132-32-128Z`,'#ffffff');
  oval(-20,-84,8,5,'#ff7d8a88');oval(24,-84,8,5,'#ff7d8a88');eyes(4,-104,13,{gap:2.6,look,mood,shut:shut??blink(t,ph),bc:'#0a3b2c'});mouth(4,-80,24,{smile,open,c:'#0a3b2c'});
  limb(18,-72,hr[0],hr[1],34,34,-1,bo.a,14);dot(hr[0],hr[1],11,lite(bo.a,.25));if(gay){at(hr[0],hr[1],-.5);box(-9,-34,18,68,'#ffcf3d',9);box(-9,-10,18,20,'#ff5d5d');done()}
  done();done()}
// ==================== 7. BẠN: áo khoác vàng, quần đùi để thấy cổ chân. (x,y) = mặt đất ====================
const DA='#c9784f',DA2='#a65a3c';
function khop(x,y,u,v,A,B,b){const d=min(hypot(u-x,v-y),A+B-.5),a=atan2(v-y,u-x),k=clamp((A*A+d*d-B*B)/(2*A*d||1),-1,1),q=a+b*Math.acos(k);return[[x+cos(q)*A,y+sin(q)*A],[x+cos(a)*d,y+sin(a)*d]]}
function ban(x,y,s=1,o={}){const {t=T,dir=1,pose='dung',look=[.5,.1],smile=.6,open=0,mood=0,sp=1.3,nghieng=0,dau=0,shut,bang=0,cham=-1,ph=0,vet=0,ao='#ffc233',quan='#3358d4',giay='#ff5470',tatA='#ffffff',bong:bg2=1,lid=0,tran=0}=o;
  const w=t*sp*TAU+ph,di=pose==='di'||pose==='chay',A=pose==='chay'?88:52,ngoi=pose==='ngoi',bob=di?abs(cos(w))*(pose==='chay'?16:7):2*sin(t*1.8),hip=o.hip||[0,(ngoi?-104:-150)-bob];
  at(x,y,0,s*dir,s);if(bg2)softShadow(0,4,96,17,.34);
  const ft=k=>{if(o.f&&o.f[k])return o.f[k];if(ngoi)return[118+k*14,-10];if(!di)return[k?24:-22,-10];const q=w+(k?PI:0);return[A*cos(q),-10-max(0,sin(q))*(pose==='chay'?58:26)]};
  const chan=(k)=>{const F=ft(k),[K,E]=khop(hip[0]+(k?10:-10),hip[1],F[0],F[1],78,76,-1),da=k?DA:DA2,qu=k?quan:dark(quan,.25);line(...K,...E,da,25);line(hip[0]+(k?10:-10),hip[1],...K,qu,40);const a=di?clamp((F[1]+10)*-.012,0,.6):0;
    const cx=lerp(K[0],E[0],.72),cy=lerp(K[1],E[1],.72),ag=atan2(E[1]-K[1],E[0]-K[0])-PI/2;at(cx,cy,ag);if(!(k&&tran))box(-14,2,28,19,k?tatA:dark(tatA,.25),5);if(k&&bang){at(0,-12,-.1);box(-17,-12,34,20,'#ffe2c2',7);box(-6,-9,12,14,'#f5b98c',3);done()}if(k&&vet){for(const p of[[-6,-22],[5,-24],[-5,-11],[6,-12]])dot(p[0],p[1],3.4,'#8c2f3a')}done();
    at(E[0],E[1],a);if(k&&tran){path('M-13-14C-20 0-20 12-10 13H40C50 13 50 1 40-1C28-3 18-6 13-14Z',DA);for(let i=0;i<3;i++)line(35+i*0-i*6,2+i*.2,33-i*6,7,DA2,2)}else{path('M-19 12C-23-12-10-14 6-12C16-10 20-4 32-2C44 0 46 12 44 12Z',k?giay:dark(giay,.3));box(-20,8,66,7,'#ffffff',3);line(6,-9,14,-2,'#ffffff',4)}done();return[K,E]};
  chan(0);
  const sh=[hip[0]+nghieng*110,hip[1]-108],lean=nghieng;const hL=o.lh||[(di?-64:-50)+(di?A*.6*cos(w):0),hip[1]-8-(di?10:0)],hR=o.rh||[(di?64:50)-(di?A*.6*cos(w):0),hip[1]-8-(di?10:0)];
  const tay=(sx,sy,H,b,c)=>{const[K,E]=khop(sx,sy,H[0],H[1],54,54,b);line(sx,sy,...K,c,28);line(...K,lerp(K[0],E[0],.82),lerp(K[1],E[1],.82),c,24);dot(...E,14,DA);return E};
  tay(sh[0]-26,sh[1]+18,hL,1,dark(ao,.28));const kq=chan(1);
  at(hip[0],hip[1],lean);path('M-44 14C-50-40-48-108-22-118H22C48-108 52-40 44 14Q0 26-44 14Z',ao);path('M10-118H22C48-108 52-40 44 14Q26 20 14 20C34-30 30-80 10-118Z',dark(ao,.18));path('M-14-119L0-84L14-119Z','#ffffff');line(0,-84,0,18,dark(ao,.3),5);box(-34,-26,22,20,dark(ao,.14),5);done();
  const hx=sh[0]+nghieng*40,hy=sh[1]-66;at(hx,hy,dau+nghieng*.5);box(-14,34,28,34,DA2,10);
  path('M-66 6C-78-60-34-90 6-84C58-84 78-40 66 8C60 40-58 46-66 6Z','#2a1640');dot(-54,-40,24,'#2a1640');dot(-20,-74,26,'#2a1640');dot(24,-76,24,'#2a1640');dot(56,-46,22,'#2a1640');
  path('M-50-14C-50-44 54-48 58-10C62 40 34 58 6 58C-26 58-50 34-50-14Z',DA);dot(-50,8,13,DA);dot(-50,8,6,DA2);path('M-54-18C-40-26-34-48-22-52C6-40 40-50 62-24C66-54 40-72 4-70C-40-70-60-50-54-18Z','#2a1640');dot(-6,-58,12,'#4a2a6a');dot(26,-62,9,'#4a2a6a');
  oval(-22,24,10,6,'#ff6a5a66');oval(46,24,10,6,'#ff6a5a66');eyes(14,2,12.5,{gap:3.4,look,mood,shut:shut??blink(t,ph+.6),lid,lidc:DA2,bc:'#2a1640'});curve(18,14,24,20,18,22,DA2,4);mouth(16,34,24,{smile,open});if(o.mu)o.mu();done();
  tay(sh[0]+26,sh[1]+18,hR,-1,ao);if(o.cam){g.save();g.translate(hR[0],hR[1]);o.cam();g.restore()}
  if(cham>=0){const[K,E]=kq,h2=[hip[0]+10,hip[1]],p=cham<.5?[lerp(E[0],K[0],cham*2),lerp(E[1]-16,K[1],cham*2)]:[lerp(K[0],h2[0],cham*2-1),lerp(K[1],h2[1],cham*2-1)];glow(p[0],p[1],46,'#ff7a2e',.85);dot(p[0],p[1],8+2*sin(t*5),'#fff0b8')}
  done()}
// ==================== 8. CHÚ CHÓ ====================
let LONG='#e0924a',LONG2='#b9672f',KEM='#ffdcae',TAI='#7a3f2b';
function dauCho(x,y,s,rot,o={}){const {look=[.5,.2],shut,om=0,open=0,tai=0,t=T,mood=0}=o;at(x,y,rot,s);
  at(-34,-40,-.5+tai-om*.5);path('M-22 10C-40-30-26-66-4-78C16-54 24-20 18 12Z',TAI);path('M-10 4C-20-24-14-46-4-56C6-40 10-18 8 6Z','#c97a63');done();
  path('M-66-4C-70-58-18-74 22-60C46-56 54-34 84-26C114-20 120 8 100 20C78 34 40 44-4 44C-44 44-64 28-66-4Z',LONG);path('M34-28C60-30 84-28 98-18C114-8 114 10 98 20C70 34 40 38 18 34C4 22 14-10 34-28Z',KEM);path('M-66-4C-64 20-44 44-4 44C20 44 44 41 66 34C30 34-30 26-66-4Z',LONG2);
  oval(106,-16,15,11,'#2a1630',.2);oval(102,-20,5,3,'#ffffff99');if(open>.05){path(`M40 26C60 34 84 28 98 16C96 ${34+open*30} 60 ${50+open*28} 40 26Z`,'#6b1f35');path(`M58 32C66 36 78 34 86 28C84 ${36+open*20} 66 ${44+open*18} 58 32Z`,'#ff7f93')}else curve(44,24,74,34,100,14,'#7a3f2b',5);
  at(-24,-48,.5+tai*.6-om*.7);path('M-16 8C-34 24-46 60-26 72C0 66 18 36 20 4Z',TAI);done();
  eye(30,-24,14,{look,shut:shut??blink(t,2.2),lid:om*.35,lidc:LONG2});if(om)curve(14,-46,28,-54,46,-42,TAI,6);else curve(16,-44,30,-50,44,-44,TAI,5);if(om)for(let i=0;i<2;i++)curve(18,-4+i*7,30,2+i*7,42,-5+i*7,alpha(TAI,.45),4);done()}
function cho(x,y,s=1,o={}){const {t=T,dir=1,pose='dung',om=0,sp=1.6,vong=0,vay=1,ph=0,hx=0,hy=0,hr=0}=o,w=t*sp*TAU+ph;
  if(pose==='ngu'){at(x,y,0,s*dir,s);const th=sin(t*1.7)*4;softShadow(0,4,190,22,.35);path(`M-150-6C-190-60-150-${128+th}-50-${132+th}C50-${136+th} 120-90 116-30Q112 0 80 0H-120Z`,LONG);path(`M-150-6C-176-40-160-86-130-108C-110-70-90-30 40-16L20 0H-120Z`,LONG2);path('M-140-8C-190 0-170-46-120-34C-60-20-20-22 24-14C30 2 10 6-10 6C-60 6-110 8-140-8Z',LONG2);dot(20,-6,12,KEM);
    box(56,-26,110,26,LONG2,13);dauCho(118,-46+th*.5,1,.1,{shut:1,...o});if(vong){path('M44-70Q58-34 92-14L100-26Q72-44 60-78Z','#ff4460');dot(78,-14,13,'#ffd84d');dot(75,-17,4,'#fff')}done();return}
  if(pose==='ngoi'){at(x,y,0,s*dir,s);softShadow(0,4,110,18,.35);curve(-70,-20,-130,-10,-128,-60+vay*16*sin(t*9),LONG2,24);path('M-86-6C-110-70-60-120-20-168C10-200 60-186 66-140C72-90 60-40 56 0H-70Z',LONG);path('M40-176C66-166 70-120 60-60L40-50C46-100 40-140 20-160Z',KEM);path('M-86-6C-96-60-40-84-8-54C16-30 6 0 0 0H-74Z',LONG2);box(-28,-16,56,17,KEM,9);line(44,-80,50,-12,LONG,26);box(34,-16,46,17,KEM,9);if(vong){path('M4-186Q36-156 74-168L72-184Q38-176 16-200Z','#ff4460');dot(46,-160,14,'#ffd84d');dot(42,-164,4,'#fff')}dauCho(44+hx,-222+hy,1,hr,o);done();return}
  const run=pose==='chay',mv=run||pose==='di',A=run?74:30,bob=mv?abs(sin(w))*(run?14:5):0;at(x,y,0,s*dir,s);softShadow(0,4,150,19,.34);at(0,-bob,run?.05*sin(w*1):0);
  const leg=(hx,far,p,sau)=>{const q=w+p,fx=mv?hx+A*cos(q):hx+(sau?-8:4),fy=(mv?-max(0,sin(q))*(run?34:18):0)+bob-8,c=far?dark(LONG2,.18):LONG;const[K,E]=khop(hx,-92,fx,fy,46,46,sau?1:-1);line(hx,-92,...K,c,sau?36:30);line(...K,...E,c,21);path(`M${E[0]-14} ${E[1]+9}h36q6-14-12-17q-22-3-24 17z`,far?dark(KEM,.3):KEM)};
  leg(-78,1,PI*.5,1);leg(74,1,run?PI*.8:PI*1.5,0);
  const tv=om?-1.25+.1*sin(t*2):.1+.35*vay*sin(t*(run?14:9));at(-112,-126,tv);curve(0,0,-52,-6,-74,-44,LONG2,24);curve(0,0,-52,-6,-74,-44,LONG,14);done();
  path('M-122-116C-124-158-84-166-30-158C20-150 60-172 100-160C128-148 124-104 104-84C70-64 10-76-30-76C-70-68-116-72-122-116Z',LONG);path('M-116-96C-80-76-20-92 20-84C60-76 100-84 112-104C108-80 80-66 40-70C10-74-10-76-30-76C-70-68-108-74-116-96Z',KEM);path('M-110-146C-70-166-20-152 10-152C-10-130-80-120-110-146Z',LONG2);
  leg(-88,0,PI*1.5,1);leg(82,0,run?0:PI*.5,0);
  const nx=116+hx,ny=(om?-150:-206)+hy;path(`M66-160C76-190 ${nx-50} ${ny-6} ${nx-34} ${ny-20}L${nx+6} ${ny+34}C${nx-4} ${ny+66} 120-116 104-96Z`,LONG);if(vong){const mx=(88+nx)/2,my=(ny-134)/2;at(mx,my+4,.55);box(-42,-10,84,20,'#ff4460',10);dot(20,20,15,'#ffd84d');dot(16,16,5,'#fff');done()}
  dauCho(nx,ny,1,(om?.28:0)+hr,o);done();done()}
// ==================== 9. CÁNH PHỐ CHIỀU: nền của cảnh mở chuyện và cảnh kết ====================
function phoNen(dx=0,o={}){const {dem=0,san=838}=o;bg(mix('#ff7a5c','#1a1650',dem),mix('#ffb25e','#3a2272',dem),mix('#ffe2a0','#8a3f8e',dem));const sx=1240-dx*.05;glow(sx,470,620,mix('#fff0b0','#ff8fd0',dem),.9);dot(sx,470,128,mix('#fff6d0','#ffd9f2',dem));
  for(let i=0;i<5;i++){const y=170+i*66,x=((rand(i+2)*2300-dx*.1+T*7)%2300+2300)%2300-200;box(x,y,260+160*rand(i),20,alpha(mix('#fff1cf','#c86bd0',dem),.55),10);box(x+70,y+16,170,16,alpha(mix('#fff1cf','#c86bd0',dem),.4),8)}
  stamp('dai-pho-xa',-dx*.25-200,360,2500,480,()=>{for(let i=0;i<17;i++){const w=110+90*rand(i+1),h=130+230*rand(i*3+2),x=i*148;box(x,480-h,w,h,i%2?'#e0688c':'#c9547f',5);if(i%3===0)poly([[x-6,480-h],[x+w/2,480-h-56],[x+w+6,480-h]],'#b04678');for(let r=0;r<h/46-1;r++)for(let c=0;c<w/36-1;c++)if(rand(i*41+r*7+c)<.45)box(x+14+c*36,480-h+24+r*46,15,20,'#ffd58a',2)}});
  if(dem)dimBox(0,340,W,san-340,.45*dem);
  stamp('dai-pho-gan',-dx-160,250,3000,600,veNha);if(dem){dimBox(0,250,W,san-250,.42*dem);stamp('dai-cua-sang',-dx-160,250,3000,600,()=>veNha(1))}
  box(-50,san,W+100,40,mix('#e8b07c','#5b3a80',dem));box(-50,san,W+100,9,mix('#ffdca6','#9a62b0',dem));box(-50,san+40,W+100,300,mix('#7b4a78','#241a55',dem));for(let i=0;i<14;i++){const x=((i*190-dx)%2660+2660)%2660-260;box(x,san,5,40,alpha('#5a2a55',.35));box(x*1.0,san+150,96,9,alpha('#ffd9a0',.28),4)}
  g.save();fade(.32);poly([[-60,san+40],[W+60,san+40],[W+60,san+70],[-60,san+96]],'#2b1250');g.restore();
  // dây đèn
  for(let k=0;k<3;k++){const x0=((k*900-dx*1.0)%2700+2700)%2700-500,y0=214;box(x0-7,y0,14,san-y0,mix('#6a2f66','#1c1248',dem));curve(x0,y0+10,x0+450,y0+150,x0+900,y0+10,'#5a2458',4);for(let i=1;i<9;i++){const q=quad([x0,y0+10],[x0+450,y0+150],[x0+900,y0+10],i/9);glow(q[0],q[1]+16,40+44*dem,'#ffe07a',.6);dot(q[0],q[1]+14,10,'#fff3b8')}}}
function dimBox(x,y,w,h,a){g.save();fade(a);box(x,y,w,h,'#140b45');g.restore()}
function veNha(chiSang){const M=['#2aa198','#ff8a5c','#ffd070','#4f7fd8','#f2688f','#35b58a','#ff9d4d','#8a6ae0'];let x=0;for(let i=0;x<2950;i++){const w=300+110*rand(i*3+1),h=360+170*rand(i*5+2),c=M[i%8],y=600-h;if(!chiSang){box(x,y,w-6,h,c,6);box(x+w-58,y,52,h,dark(c,.2));box(x-6,y-14,w+6,24,dark(c,.34),6);box(x,y+h-26,w-6,26,dark(c,.3))}
    const n=w>360?3:2;for(let r=0;r<(h>440?2:1);r++)for(let k=0;k<n;k++){const wx=x+36+k*(w-80)/n,wy=y+50+r*130;if(chiSang){if(rand(i*7+r*3+k)<.7)box(wx+6,wy+6,54,72,'#ffe08a',4)}else{box(wx,wy,66,84,dark(c,.38),6);box(wx+6,wy+6,54,72,rand(i*7+r*3+k)<.55?'#ffe9a8':'#9fd6e8',4);box(wx+30,wy+6,6,72,dark(c,.38));box(wx-6,wy+84,78,10,lite(c,.35),4);if(k%2===0){for(let q=0;q<5;q++)dot(wx+4+q*15,wy+80,11,q%2?'#2c8f5f':'#46b877');dot(wx+20,wy+72,6,'#ff5d8f');dot(wx+50,wy+74,6,'#ffd84d')}}}
    const dx=x+w*.5-60+40*(rand(i)-.5);if(!chiSang){box(dx,600-170,96,170,dark(c,.42),[40,40,0,0]);box(dx+10,600-158,76,158,'#5a2f5e',[34,34,0,0]);dot(dx+74,600-76,6,'#ffd84d');const aw=i%2;if(aw){for(let q=0;q<8;q++)box(dx-46+q*24,600-214,24,38,q%2?'#fff3df':'#e8435f',[0,0,12,12]);box(dx-50,600-222,200,14,'#b52c4c',5)}
      box(x+w-120,600-46,56,46,'#c65a3a',[4,4,14,14]);for(let q=0;q<5;q++)oval(x+w-92+(q-2)*15,600-70-8*(q%2),13,34,q%2?'#2f9e6a':'#1d7a55',(q-2)*.3)}x+=w}}
// ==================== 10. BẮP THỊT: thảm sợi cơ ====================
function thitNen(dx=0,o={}){const {dem=0,y0=0}=o;bg(mix('#7a1240','#35103f',dem),mix('#d13a58','#7a1f5a',dem),mix('#8a1746','#2c0f44',dem));glow(960,330,900,'#ff8a6a',.35*(1-dem*.6));
  for(let r=0;r<4;r++){const y=y0+90+r*150,sc=.6+r*.2;stamp('soi-co-'+r,-((dx*(.25+r*.2))%700+700)%700-80,y,2800,170,()=>veSoi(2800,130+r*8,['#b32a52','#c4365a','#d64763','#e4586b'][r]),1)}if(dem)dim(.32*dem,'#1c0a3c')}
function veSoi(w,h,c){box(0,16,w,h,dark(c,.35),h/2);box(0,10,w,h-8,c,h/2);box(0,18,w,h*.24,lite(c,.24),20);for(let i=0;i<w/28;i++){g.save();fade(.32);curve(i*28,12,i*28+16,h/2,i*28,h,dark(c,.45),i%4?5:10);g.restore()}for(let i=0;i<w/350;i++){oval(120+i*350,h*.72,40,13,dark(c,.4));oval(114+i*350,h*.69,24,7,lite(c,.12))}}
// sợi cơ to ở tiền cảnh, mặt trên ở y
function soiTruoc(y,dx=0,o={}){stamp('soi-truoc',-((dx%700)+700)%700-60,y,2800,420,()=>{const c='#f26a72';box(0,0,2800,420,dark(c,.3),70);box(0,0,2800,330,c,70);box(20,14,2760,46,lite(c,.35),23);for(let i=0;i<100;i++){g.save();fade(.3);curve(i*28,8,i*28+26,170,i*28,340,dark(c,.4),i%5?6:12);g.restore()}for(let i=0;i<8;i++){oval(170+i*350,210,66,26,dark(c,.35));oval(160+i*350,204,42,14,'#ffa0a0')}})}
// ==================== 11. ĐẦU MÚT THẦN KINH: các núm xanh ngồi trên sợi cơ ====================
function num(x,y,s,o={}){const {sang=0,seed=0,t=T,cua=0}=o;at(x,y,0,s);glow(0,-60,190,'#46e6ff',.35+.5*sang);path('M-92 0C-112-70-70-132 0-132C70-132 112-70 92 0Q0 26-92 0Z','#1a49b8');path('M-84-6C-100-66-62-122-4-122C54-122 92-66 78-6Q0 14-84-6Z',mix('#2f7bf0','#7fe6ff',sang*.7));oval(-34,-92,26,14,'#d5f6ff',-.5);
  if(cua){const k=cua;path('M-44 4V-44A44 44 0 0 1 44-44V4Q0 14-44 4Z','#0b1a5c');g.save();fade(k);path('M-44 4V-44A44 44 0 0 1 44-44V4','#ffe27a',10);glow(0,-34,84,'#ffd84d',.6);g.restore();dot(24,-28,9,'#ffe27a')}else for(let i=0;i<6;i++){const a=rand(i+seed)*TAU,q=52*rand(i*3+seed);dot(cos(a)*q,-56+sin(a)*q*.7,10+3*sin(t*3+i),'#ffe27a')}done()}
// ==================== 12. SÂN VẬN ĐỘNG TRONG NGƯỜI: hai làn chạy về phía bộ não ở chân trời ====================
const SV={y0:448,h:640,f:980};const datSan=(u,z)=>[960+u*SV.f/z,SV.y0+SV.h/z,1.35/z];
function sanVD(o={}){const {l1=1,l2=1,di=0,rang=0,dong=1,naoS=1,vach=-1}=o;bg(mix('#090b38','#ff9a6a',rang),mix('#1c1f78','#ffcf7a',rang),mix('#4a2a9c','#fff0b8',rang));if(rang<.6)stars({n:90,a:1-rang});glow(960,430,760,mix('#c65cff','#ffe9a0',rang),.7);
  nao(960,372,.62*naoS,{cuong:0});
  for(const d of[-1,1]){at(960,0,0,d,1);stamp('khan-dai',150,190,1000,900,()=>{poly([[0,300],[1000,-60],[1000,900],[0,330]],'#171556');for(let r=8;r>=0;r--){const y0=296-r*4,y1=lerp(690,40,r/8);poly([[0,y0-r*3+1],[1000,y1+34],[1000,y1+130],[0,y0-r*3+9]],r%2?'#2a2a86':'#22226f');for(let i=0;i<30;i++){const k=pow((i+rand(r*31+i)*.7)/30,1.5),x=k*1000,y=lerp(y0-r*3,y1,k),q=3+30*k;const c=['#ff8fb0','#8d7bff','#46d5c8','#ffc95e','#7fb6ff'][floor(rand(r*7+i)*5)];const C=dark(c,.3);g.save();fade(.95);dot(x,y+q*.35,q,dark(C,.22));dot(x-q*.12,y+q*.22,q*.8,C);if(q>10){dot(x-q*.3,y+q*.1,q*.17,'#1b0b3a');dot(x+q*.16,y+q*.1,q*.17,'#1b0b3a')}g.restore()}}});done()}
  const L=(u0,u1,c,a)=>{const p=[[u0,60],[u1,60],[u1,1],[u0,1]].map(q=>datSan(...q));poly(p,c);if(a>0){g.save();fade(a);poly(p,vgrad(SV.y0,H,alpha('#ffffff',.5),alpha('#ffffff',.06)));g.restore()}};
  poly([datSan(-1.35,60),datSan(1.35,60),datSan(1.35,.98),datSan(-1.35,.98)],'#1a1550');L(-1.12,-.06,mix('#4a2660','#ff7a2e',l1),l1*.6);L(.06,1.12,mix('#23405e','#20c074',l2),l2*.6);
  for(let i=0;i<26;i++){const z=((i*1.1-di)%28.6+28.6)%28.6+.9,k=clamp(3.4/z);for(const[u0,u1,c]of[[-1.12,-.06,'#ffd9a0'],[.06,1.12,'#c9ffd9']]){const a=datSan(u0,z),b=datSan(u1,z);g.save();fade(.32*k);line(a[0],a[1],b[0],b[1],c,9/z);g.restore()}}
  for(const u of[-1.12,-.06,.06,1.12]){const a=datSan(u-.012,60),b=datSan(u+.012,60),c=datSan(u+.012,.98),e=datSan(u-.012,.98);poly([a,b,c,e],'#ffffff')}
  if(vach>0){const a=datSan(-1.12,vach),b=datSan(1.12,vach),c=datSan(1.12,vach*.9),e=datSan(-1.12,vach*.9);poly([a,b,c,e],'#ffffff')}
  for(const d of[-1,1])for(let i=0;i<2;i++){const x=960+d*(560+i*300),y=210-i*110,h=26+i*16;line(x,y+20,x,y+330+i*100,'#141048',12);const on=d<0?l1:l2;at(x,y,-d*.12);box(-h*2.6,-h,h*5.2,h*2,'#141048',10);for(let k=0;k<4;k++){dot(-h*1.8+k*h*1.2,0,h*.46,mix('#3c3a80','#fff7d0',on))}done();if(on>.05){glow(x,y,h*7,'#fff3c0',.6*on);g.save();fade(.1*on);poly([[x-h*2,y],[x+h*2,y],[960+d*560,H],[960+d*30,H]],'#fff7d0');g.restore()}}}

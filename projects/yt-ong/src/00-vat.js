// ---------- YT-ONG: VẬT CHỦ ĐẠO ----------
// Loài ong: màu và khoang bụng. khoang = [từ, tới, màu] tính từ eo (0) ra chót bụng (1)
const LOAI={
 mat:{nguc:'#d98324',nguc2:'#ffc66b',dau:'#7a3a1e',dau2:'#b5622c',bung:'#ffb42a',vien:'#ffe6a3',chan:'#3d1a22',canh:'#fff4dc',may:'#6fd6c4',khoang:[[.2,.33,'#5b2620'],[.47,.6,'#5b2620'],[.73,.84,'#5b2620'],[.93,1.2,'#3d1a22']],beo:1},
 chua:{nguc:'#a8571f',nguc2:'#e79a4c',dau:'#6b2d1c',dau2:'#a8571f',bung:'#d9731f',vien:'#ffcf7d',chan:'#4a1d22',canh:'#fff4dc',may:'#ffd84d',khoang:[[.25,.33,'#7a2c1c'],[.5,.58,'#7a2c1c'],[.75,.82,'#7a2c1c']],beo:.92,dai:1.5},
 nghe:{nguc:'#ffc933',nguc2:'#ffe98a',dau:'#2c1b3a',dau2:'#4a3158',bung:'#33203f',vien:'#8b6aa6',chan:'#1f1430',canh:'#e9e4ff',may:'#ff8fb3',khoang:[[-.2,.24,'#ffc933'],[.74,1.2,'#fff1dd']],beo:1.34,daiNguc:'#33203f'},
 gi:{nguc:'#f7cf4a',nguc2:'#fff0a6',dau:'#2c1b3a',dau2:'#4a3158',bung:'#33203f',vien:'#8b6aa6',chan:'#1f1430',canh:'#e9e4ff',may:'#7fd1ff',khoang:[[-.2,.2,'#f7cf4a'],[.2,.4,'#d3561f']],beo:1.28,daiNguc:'#33203f'},
 catla:{nguc:'#8d8797',nguc2:'#d8d3df',dau:'#3a3446',dau2:'#6b6478',bung:'#3a3446',vien:'#a9a2b8',chan:'#241f30',canh:'#eaf4ff',may:'#7be08a',khoang:[[.2,.26,'#f1ead8'],[.44,.5,'#f1ead8'],[.68,.74,'#f1ead8']],beo:.98,choi:'#ff9b3d'},
 dat:{nguc:'#d8572a',nguc2:'#ff9b62',dau:'#4a2426',dau2:'#8a3f33',bung:'#4d2530',vien:'#b3707a',chan:'#331722',canh:'#ffeede',may:'#ffcf5c',khoang:[[.3,.35,'#f6cfa6'],[.55,.6,'#f6cfa6'],[.78,.83,'#f6cfa6']],beo:.95},
 xanh:{nguc:'#12a86f',nguc2:'#8bf0a4',dau:'#0c7f63',dau2:'#3fd18c',bung:'#17b978',vien:'#c9ffd0',chan:'#0a4b4d',canh:'#e2fff6',may:'#ffd84d',khoang:[[.3,.4,'#0c7f63'],[.6,.7,'#0c7f63']],beo:.85},
};
const xuPts=(x,y,a,b,n,amp,rot=0,sd=1)=>{const p=[];for(let i=0;i<n*2;i++){const q=i/(n*2)*TAU+rot,k=i%2?1-amp*.35:1+amp*(.6+.8*rand(sd+i));p.push([x+cos(q)*a*k,y+sin(q)*b*k])}return p};
function xu(x,y,a,b,c,n=22,amp=.1,sd=1){poly(xuPts(x,y,a,b,n,amp,0,sd),c)}         // khối lông xù
const D_CANH='M0 0C-14-46-62-120-128-128C-172-130-172-86-130-54C-92-24-36-4 0 0Z',D_CANH2='M0 0C-30-14-84-34-108-12C-124 6-96 28-66 24C-38 20-12 8 0 0Z';
const D_CANHN='M0 0C-10-26-34-40-30-64L-52-58L-58-84L-78-66L-98-78L-92-52L-112-40L-84-30L-88-8L-58-14L-40 8L-24-6Z';
function canhOng(r,k,a,nhau,sau){at(0,0,r,sau?.92:1);fade(a);
  if(nhau){path(D_CANHN,mix(k.canh,'#c9a27a',.35));path('M0 0C-20-30-60-40-92-52',alpha('#7a4a2e',.7),5);path('M-30-20L-58-84M-52-30L-98-74M-60-26L-88-8',alpha('#7a4a2e',.55),4)}
  else{path(D_CANH2,alpha(k.canh,.62));path(D_CANH,alpha(k.canh,.78));path('M-6-12C-40-56-84-104-136-114',alpha('#ffffff',.95),5);path('M-20-18C-56-40-96-66-136-84M-60-52L-74-92M-92-62L-112-108',alpha(k.chan,.28),4)}done()}
const _bungD=d=>`M20-36C-6-58 ${-62*d}-62 ${-100*d}-36C${-126*d}-16 ${-136*d} 6 ${-134*d} 18C${-112*d} 44 ${-50*d} 56 2 42C24 30 32-12 20-36Z`;
function bungOng(k,o){const {tho=1,xem=0,trong}=o,d=k.dai||1,D=_bungD(d);g.save();g.clip(P(D));g.fillStyle=k.bung;g.fillRect(-300,-120,400,260);
  for(const[a,b,c]of k.khoang){const x0=20-a*154*d,x1=20-b*154*d;g.beginPath();g.moveTo(x0,-80);g.quadraticCurveTo(x0-26,0,x0+4,80);g.lineTo(x1+4,80);g.quadraticCurveTo(x1-26,0,x1,-80);g.closePath();fill(c)}
  g.save();fade(.28);path(`M60 90H${-200*d}V10C${-120*d} 40 ${-60*d} 34 0 22C20 16 30-10 60-20Z`,'#3b0f2e');g.restore();
  path(`M10-40C${-20*d}-54 ${-64*d}-52 ${-96*d}-30C${-64*d}-42 ${-24*d}-42 6-30Z`,alpha(k.vien,.85));if(trong)trong();g.restore();
  if(k.choi)for(let i=0;i<9;i++)line(-6-i*11,46+2*(i%2),-10-i*11,58-abs(i-4)*1.4,k.choi,6)}
function matOng(x,y,a,b,o){const {nhin=[.3,0],mi=0,mk='#7a3a1e',nhay=1,sd=0}=o,sh=max(mi,nhay?blink(T,sd)*.95:0);oval(x,y,a*1.12,b*1.1,dark(mk,.35));clip(()=>g.ellipse(x,y,a,b,0,0,TAU),()=>{box(x-a,y-b,2*a,2*b,'#2a0f33');oval(x+nhin[0]*a*.2,y+b*.42+nhin[1]*b*.2,a*.78,b*.5,'#7a2f5e');oval(x+nhin[0]*a*.24,y+b*.6+nhin[1]*b*.2,a*.5,b*.24,'#d9668a');
   oval(x+a*(-.24+nhin[0]*.36),y+b*(-.36+nhin[1]*.34),a*.36,b*.28,'#ffffff');dot(x+a*(.3+nhin[0]*.3),y+b*(.06+nhin[1]*.3),a*.15,'#ffffffcc');if(sh>0)box(x-a*1.2,y-b*1.15,2.4*a,b*2.2*sh,mk)});if(sh>.02)curve(x-a*.98,y-b*(1.1-2.05*sh),x,y-b*(.9-2.05*sh),x+a*.98,y-b*(1.1-2.05*sh),dark(mk,.45),a*.16)}
function rauOng(k,cup,t,sd){for(const d of[0,1]){const sw=5*sin(t*3.1+d*1.4+sd);curve(18+d*15,-36,26+d*18,-66+cup*16,34+d*20+cup*10,-74+cup*34,d?k.dau:dark(k.dau,.25),7);curve(34+d*20+cup*10,-74+cup*34,54+d*20+cup*10,-92+cup*66+sw,74+d*18+cup*4,-84+cup*92+sw,d?k.dau:dark(k.dau,.25),7);dot(74+d*18+cup*4,-84+cup*92+sw,5.5,d?k.may:dark(k.may,.3))}}
// Bước đi: bàn chân đứng yên trên đất khi thân đi được `di` đơn vị
function buocOng(di,pha){if(!di)return[0,0];const L=46,f=frac(max(0,di+4000)/L*.55+pha);return f<.55?[L*(.5-f/.55),0]:[L*((f-.55)/.45-.5),-20*sin((f-.55)/.45*PI)]}
// ONG nhìn nghiêng, mặt sang phải. chan: 'treo' (đang bay) | 'dat' (đứng, đất ở y=+78)
function ong(x,y,s,o={}){const {k=LOAI.mat,dir=1,rot=0,t=T,bay=0,nhin=[.3,0],mi=0,may=0,cuoi=.5,ha=0,nhau=0,di=0,phan=0,cup=0,sd=0,dauR=0,chan=bay?'treo':'dat',trong,tren,mu,nhay=1,taTay}=o,B=k.beo,bob=bay?7*sin(t*5+sd):0;
  at(x,y+bob,rot,s*dir,s);const vo=t*21+sd*2,phe=1+.025*sin(t*4+sd);
  const cw=(xa)=>{at(14,-46*B,0,1);if(bay){const r=.34+.62*sin(vo+(xa?.5:0));canhOng(r-.5*(xa?1:0),k,xa?.55:.8,nhau,xa);canhOng(r*.6+.16,k,.28,nhau,xa);canhOng(r*.2+.3,k,.18,nhau,xa)}else canhOng((xa?-.62:-.8+(nhau?.55+.05*sin(t*9):.02*sin(t*2)))+(o.nang||0),k,xa?.6:.86,nhau,xa);done()};
  cw(1);
  const chans=(xa)=>{const c=xa?dark(k.chan,.35):k.chan;[[44,20,86],[14,28,26],[-14,24,-56]].forEach(([hx,hy,fx],i)=>{hy*=B;if(chan==='dat'){const[bx,by]=buocOng(di,((i+(xa?1:0))%2)*.5);const F=limb(hx+(xa?8:0),hy,fx+bx+(xa?12:0),76+by-(xa?5:0),36,46*max(1,B*.95),i===0?-1:i===1?-1:1,c,xa?8:10);line(F[0],F[1],F[0]+11,F[1]+2,c,7);if(i===2&&phan&&!xa)xu(lerp(hx,F[0],.55)-14,lerp(hy,F[1],.55),16*phan,20*phan,'#ff8b2b',12,.1)}
     else{const w=5*sin(t*5+i+sd+(xa?1:0));if(taTay&&i===0){limb(hx,hy,taTay[0]+(xa?10:0),taTay[1]-(xa?8:0),46,48,1,c,xa?8:10);return}const ex=hx+[18,2,-20][i],ey=hy+30;curve(hx,hy,ex,ey-8,ex-8,ey+20+w,c,xa?8:10);line(ex-8,ey+20+w,ex-18,ey+34+w,c,7);if(i===2&&phan&&!xa){xu(ex-8,ey+16+w,18*phan,23*phan,'#ff8b2b',12,.1);dot(ex-13,ey+9+w,5*phan,'#ffc27a')}}})};
  chans(1);
  at(-22,4,.1+(bay?.12+.05*sin(t*2.4+sd):.02*sin(t*2)),phe,phe*B);bungOng(k,{trong});done();
  if(o.eo!==0){xu(14,-10,50,48*sqrt(B),dark(k.nguc,.25),24,.11,3);xu(15,-15,47,44*sqrt(B),k.nguc,24,.11,4);if(k.daiNguc)clip(()=>g.ellipse(15,-15,48,46*B,0,0,TAU),()=>{path('M-4-90C-16-20-14 20 2 60H34C18 20 18-30 30-90Z',k.daiNguc)});xu(8,-34,30,17,k.nguc2,16,.16,5)}
  chans(0);cw(0);if(tren)tren();
  at(74,-8+(o.gat||0),dauR+.02*sin(t*2+sd));rauOng(k,cup,t,sd);xu(6,0,44,46,dark(k.dau,.2),20,.05,7);oval(7,-2,43,44,k.dau);oval(18,12,31,27,k.dau2);
  oval(2,24,9,6,'#ff6f7d77');matOng(39,-7,10,20,{nhin,mi,mk:k.dau,nhay,sd});matOng(10,-7,18,24,{nhin,mi,mk:k.dau,nhay,sd});
  if(may){const m=may;line(-8,-37+m*6,20,-37-m*6,dark(k.dau,.5),6);line(33,-34-m*4,47,-34+m*5,dark(k.dau,.5),5)}
  mouth(32,21,24,{smile:cuoi,open:ha,c:dark(k.dau,.55),lw:5});if(mu)mu();done();done()}
// Ong nhìn từ trên, đầu hướng lên: lưu thành ảnh nhỏ cho đàn đông
function _ongTren(k,ph,nhau){at(130,130,0,1);for(const d of[-1,1]){for(const[a,b,c]of[[-20,58,-34],[4,66,6],[22,56,52]])curve(d*16,a,d*b*.8,(a+c)/2-10,d*b,c,k.chan,7)}
  for(const d of[-1,1]){at(d*12,-16,d*(ph?.5:.2),d,1);if(nhau)path('M0 0C18 10 40 8 46 30L30 34L36 56L18 48L10 62L2 30Z',mix(k.canh,'#c9a27a',.4));else{path('M0 0C40 6 74 60 60 96C44 116 14 70 0 0Z',alpha(k.canh,.75));path('M0 6C22 24 40 64 34 78C22 88 6 50 0 6Z',alpha(k.canh,.6));path('M4 8C34 26 52 60 54 90',alpha('#ffffff',.9),3.5)}done()}
  const D='M0 6C34 6 40 40 30 74C22 100 8 112 0 114C-8 112-22 100-30 74C-40 40-34 6 0 6Z';g.save();g.clip(P(D));box(-60,0,120,130,k.bung);for(const[a,b,c]of k.khoang){g.beginPath();g.moveTo(-60,6+a*104);g.quadraticCurveTo(0,16+a*104,60,6+a*104);g.lineTo(60,6+b*104);g.quadraticCurveTo(0,16+b*104,-60,6+b*104);fill(c)}g.save();fade(.22);box(10,0,60,130,'#3b0f2e');g.restore();oval(-14,40,7,26,alpha(k.vien,.7));g.restore();
  xu(0,-12,31,29,k.nguc,18,.12,2);xu(-6,-18,18,14,k.nguc2,12,.18,3);oval(0,-48,24,19,k.dau);oval(-19,-50,8,13,'#2a0f33',.3);oval(19,-50,8,13,'#2a0f33',-.3);dot(-21,-55,3,'#fff');dot(17,-55,3,'#fff');for(const d of[-1,1]){curve(d*8,-64,d*12,-82,d*24,-88,k.chan,5);dot(d*24,-88,4,k.may)}done()}
const _tenLoai=k=>Object.keys(LOAI).find(n=>LOAI[n]===k)||'mat';
function ongS(x,y,s,rot,o={}){const {k=LOAI.mat,ph=0,nhau=0,a=1}=o,n=`ongS-${_tenLoai(k)}-${ph?1:0}-${nhau}`;at(x,y,rot,s);if(a<1)fade(a);g.drawImage(layer(n,260,260,()=>_ongTren(k,ph,nhau)),-130,-130);done()}
// VE VARROA: mai nâu đỏ hình bầu dục ngang, tám chân ngắn, mặt ở mép trước
function conVe(x,y,s,o={}){const {rot=0,t=T,di=0,nhin=[0,.2],mi=.25,gian=1,ha=0,sd=0,c='#c23b2a',ngu=0,vali,vay=0,mat=1}=o;at(x,y,rot,s);const w=di*.16;
  for(const d of[-1,1])for(let i=0;i<4;i++){const a=.15+i*.36,q=sin(w+i*1.7+(d>0?PI:0)+sd)*7,bx=d*(58+i*8-abs(i-2)*3),by=30-i*16,ex=d*(92+i*7),ey=54-i*26+q;const up=vay&&d>0&&i===3;curve(bx,by,ex*.95,by-8,up?ex+8:ex,up?ey-44+14*sin(t*9):ey+12,'#7d1f25',11);dot(up?ex+8:ex,up?ey-44+14*sin(t*9):ey+12,7,'#ffb08a')}
  path('M-92 6C-92-46-44-62 0-62C44-62 92-46 92 6C92 40 48 52 0 52C-48 52-92 40-92 6Z',dark(c,.38));path('M-90 0C-88-48-44-62 0-62C44-62 88-48 90 0C86 30 46 40 0 40C-46 40-86 30-90 0Z',c);path('M-70-14C-60-42-28-52 6-52C-22-44-46-34-58-6Z',lite(c,.42));
  for(let i=0;i<14;i++){const a=PI*(1.06+.88*i/13);line(cos(a)*88,-6+sin(a)*54,cos(a)*99,-6+sin(a)*64,lite(c,.25),4)}curve(-62,8,0,-10,62,8,dark(c,.22),5);
  if(mat){for(const d of[-1,1]){oval(d*26,20,17,17,'#fff3df');dot(d*26+nhin[0]*6,20+nhin[1]*6,9.5,'#2a0f1f');dot(d*26+nhin[0]*6-3,20+nhin[1]*6-4,3,'#fff');const sh=max(mi,ngu);if(sh>0)clip(()=>g.arc(d*26,20,18,0,TAU),()=>box(d*26-20,0,40,2+38*sh,dark(c,.12)));line(d*42,2-gian*4,d*12,2+gian*7,dark(c,.55),6)}
   if(ha)path(`M-13 42Q0 38 13 42Q12 ${50+16*ha} 0 ${52+18*ha}Q-12 ${50+16*ha}-13 42Z`,'#3a0a18');else curve(-11,44,0,49,11,44,'#3a0a18',5);poly([[-9,43],[-3,43],[-6,54]],'#fff3df');poly([[3,43],[9,43],[6,54]],'#fff3df')}
  if(vali)vali();done()}
// ẤU TRÙNG chữ C và NHỘNG trắng
function auTrung(x,y,s,o={}){const {rot=0,t=T,sd=0,c='#fff6e2',ngu=0,ha=0,so=0}=o;at(x,y,rot,s*(1+.02*sin(t*3+sd)));g.lineCap='round';for(const[w,cc]of[[56,dark(c,.16)],[46,c]]){g.beginPath();g.arc(0,0,40,-.5+.05*sin(t*2+sd),4.2);pen(cc,w)}for(let i=0;i<8;i++){const a=.05+i*.55;line(cos(a)*20,sin(a)*20,cos(a)*61,sin(a)*61,alpha(dark(c,.2),.55),4)}
  const hx=cos(-.5)*44,hy=sin(-.5)*44;dot(hx+2,hy+3,48,dark(c,.2));dot(hx,hy,46,c);oval(hx-14,hy-24,14,7,'#ffffff',-.5);for(const d of[-1,1]){if(ngu)curve(hx+d*18-9,hy+1,hx+d*18,hy+9,hx+d*18+9,hy+1,'#5a2a35',5);else{oval(hx+d*18,hy-1,so?12:9.5,so?14:11.5,'#3a1428');dot(hx+d*18-3,hy-5,4,'#fff')}oval(hx+d*31,hy+13,8,5,'#ff9fa8')}if(ha)oval(hx,hy+20,8,9*ha+3,'#a33a55');else curve(hx-7,hy+16,hx,hy+22,hx+7,hy+16,'#a33a55',4.5);done()}
function nhongOng(x,y,s,o={}){const {rot=0,t=T,c='#fff2dc',mk='#ff9fb0',benh=0}=o;const C=mix(c,'#c7b2c9',benh);at(x,y,rot,s,s*(1+.02*sin(t*2)));path('M-40 10C-70 60-60 170 0 196C60 170 70 60 40 10Z',dark(C,.16));path('M-38 10C-64 60-56 160-4 188C40 160 50 60 32 10Z',C);for(let i=0;i<5;i++)curve(-50+i*3,54+i*28,0,68+i*28,50-i*4,54+i*28,alpha(dark(C,.3),.7),5);
  xu(0,-10,52,46,dark(C,.1),16,.02);oval(-2,-14,49,42,C);for(const d of[-1,1]){path(`M${d*30}-10C${d*66} 10 ${d*62} 66 ${d*34} 92C${d*26} 60 ${d*20} 30 ${d*30}-10Z`,dark(C,.1));curve(d*16,16,d*26,54,d*8,92,dark(C,.2),8)}
  oval(0,-78,50,44,C);oval(-16,-98,18,9,'#ffffff',-.4);for(const d of[-1,1]){oval(d*34,-72,13,21,mk,d*.15);curve(d*34-9,-70,d*34,-62,d*34+9,-70,'#7a2f4a',4);curve(d*12,-112,d*26,-126,d*40,-104,dark(C,.2),7)}curve(-8,-52,0,-47,8,-52,'#a33a55',4);done()}
// ---------- TỔ ONG ----------
const hexP=(x,y,R)=>[0,1,2,3,4,5].map(i=>[x+R*cos(PI/6+i*PI/3),y+R*sin(PI/6+i*PI/3)]);
const hex=(x,y,R,c,w=0)=>poly(hexP(x,y,R),c,w);
const TONG={sang:{sap:'#ffc64d',sap2:'#ffe08a',bong:'#e08a1f',sau:'#8c3f1c',day:'#5c2417',mat:'#ff9a16',mat2:'#ffcf4a',nap:'#e2a05a',nap2:'#f6c98c'},
 toi:{sap:'#c9762a',sap2:'#f0a548',bong:'#8f4320',sau:'#4d1d22',day:'#2f1020',mat:'#e87a12',mat2:'#ffb53a',nap:'#b36a3a',nap2:'#d8925a'},
 tre:{sap:'#f07a5a',sap2:'#ffb088',bong:'#b93e4d',sau:'#6b1a3a',day:'#4a0f30',mat:'#ff9a16',mat2:'#ffcf4a',nap:'#e79a6a',nap2:'#ffc79a'},
 cham:{sap:'#6a4a9a',sap2:'#9a78cc',bong:'#43296f',sau:'#2a1650',day:'#1b0d3a',mat:'#b1649a',mat2:'#e79ac0',nap:'#7a5aa6',nap2:'#a184cc'}};
function oSap(x,y,R,kind,p,sd=0){hex(x,y,R*1.01,p.bong);hex(x,y-R*.03,R*.97,p.sap);poly([...hexP(x,y-R*.03,R*.97).slice(3,6),...hexP(x,y+R*.02,R*.84).slice(3,6).reverse()],p.sap2);
  const h=hexP(x,y+R*.03,R*.8);clip(()=>poly2(h),()=>{if(kind==='mat'){box(x-R,y-R,2*R,2*R,p.mat);path(`M${x-R} ${y+R*.15}Q${x} ${y-R*.12} ${x+R} ${y+R*.2}V${y+R}H${x-R}Z`,alpha(p.mat2,.75));oval(x-R*.3,y-R*.4,R*.26,R*.11,'#fff6cf',-.5);dot(x+R*.12,y-R*.5,R*.06,'#fff6cf')}
   else if(kind==='nap'){box(x-R,y-R,2*R,2*R,p.nap);oval(x-R*.08,y-R*.12,R*.62,R*.56,p.nap2);for(let i=0;i<5;i++)dot(x+(rand(sd+i)-.5)*R,y+(rand(sd+i*3)-.5)*R,R*.04,p.bong)}
   else if(kind==='phan'){const c=['#ff7a4d','#ffd23d','#d8e04a','#ff9fb8'][floor(rand(sd)*4)%4];box(x-R,y-R,2*R,2*R,p.day);xu(x,y+R*.12,R*.68,R*.6,c,16,.05,sd);oval(x-R*.15,y-R*.12,R*.3,R*.16,lite(c,.35))}
   else{box(x-R,y-R,2*R,2*R,p.sau);hex(x+R*.1,y+R*.14,R*.62,p.day);poly([h[4],h[5],[x+R*.62,y+R*.1],[x+R*.1,y-R*.42]],alpha('#ffffff',.06))}})}
// tâm các ô: hàng j, cột i
const tamO=(i,j,R,x0=0,y0=0)=>[x0+(i+(j&1?.5:0))*R*1.732,y0+j*R*1.5];
function tangOng(key,w,h,R,loaiO,p){return layer('tang-'+key,w,h,()=>{for(let j=-1;j*R*1.5<h+R;j++)for(let i=-1;i*R*1.732<w+R;i++){const[x,y]=tamO(i,j,R);oSap(x,y,R,loaiO(i,j,rand(i*7.3+j*31.7)),p,i*13+j*57+900)}})}
// THÙNG ONG gỗ hai tầng. mo = nắp mở 0..1, tat = tắt (xám) 0..1
function thungOng(x,y,s,o={}){const {c='#ffd35c',c2='#ff9d5c',mo=0,tat=0,sang=1,rot=0,bay=0,sd=0}=o,A=mix(c,'#77718f',tat),B=mix(c2,'#67617f',tat),N=mix('#fff3d8','#a9a5bd',tat);at(x,y,rot,s);if(!o.khongBong)softShadow(0,4,170,26,.35);
  for(const d of[-1,1])box(d*100-12,-26,24,30,mix('#8a4a3a','#4a4560',tat),4);
  box(-140,-150,280,126,A,6);box(60,-150,80,126,dark(A,.16),6);box(-140,-62,280,8,dark(A,.18));box(-48,-126,96,20,dark(A,.28),10);box(-48,-126,96,8,dark(A,.45),6);
  box(-132,-266,264,118,B,6);box(60,-266,72,118,dark(B,.16),6);box(-132,-190,264,8,dark(B,.18));box(-48,-244,96,20,dark(B,.28),10);box(-48,-244,96,8,dark(B,.45),6);
  if(mo>.02){box(-122,-272,244,14,'#4a1d22',3);for(let i=0;i<7;i++)box(-110+i*32,-282,18,18,mix('#ffcf7d','#9a94ad',tat),3)}
  at(-150,-264,-mo*1.95);box(-6,-30,312,32,N,8);box(200,-30,106,32,dark(N,.14),8);box(-2,-30,300,9,lite(N,.5),5);done();
  box(-70,-50,140,22,'#3a1420',10);if(sang&&tat<.5){box(-62,-46,124,14,alpha('#ffb53a',.5),7)}box(-96,-28,192,12,dark(A,.22),4);
  if(bay)for(let i=0;i<bay;i++){const q=frac(rand(sd+i)+T*.22),a=rand(sd+i*3)*TAU+T*(1+rand(i));const r=60+190*q;dot(cos(a)*r,-40-r*.7+sin(a*1.7)*40,5*(1-tat),'#5b2620');dot(cos(a)*r+4,-44-r*.7+sin(a*1.7)*40,3.5*(1-tat),'#fff4dc')}done()}
// ---------- THƯ, DẤU ----------
function phongBi(x,y,s,rot=0,o={}){const {c='#fff1d0',c2='#f4d49a',lat=0,sd=0,seal='#f2476a'}=o;at(x,y,rot,s,s*(lat?max(.08,abs(cos(lat))):1));box(-104,-66,216,142,alpha('#3b0f2e',.22),12);box(-110,-72,220,144,c,10);poly([[-110,-66],[0,22],[110,-66],[104,-72],[-104,-72]],c2);line(-108,68,-24,4,alpha('#b8874a',.5),4);line(108,68,24,4,alpha('#b8874a',.5),4);path('M-108-70L-8 14Q0 20 8 14L108-70',alpha('#b8874a',.7),5);hex(0,8,24,seal);hex(-2,5,17,lite(seal,.25));oval(0,8,6,9,'#fff1d0');for(const d of[-1,1])oval(d*8,2,7,4,'#fff1d0',d*.5);done()}
function giay(x,y,s,rot=0,o={}){const {chu='',size=92,dong=6,p=1,cc='#5b2620',lem=0}=o;at(x,y,rot,s,s*max(.02,p));box(-222,-286,460,590,alpha('#3b0f2e',.25),10);box(-230,-300,460,590,'#fff6e0',8);path('M170-300L230-240H170Z','#ecd3a0');path('M170-300H230V-240Z',o.nen||'#e9b45e');hex(-160,-236,30,'#ffb42a');oval(-160,-236,7,13,'#5b2620');for(const d of[-1,1])oval(-160+d*11,-242,10,6,'#fff6e0',d*.5);line(-110,-246,40,-246,'#e6c48e',10);line(-110,-224,-20,-224,'#e6c48e',10);
  for(let i=0;i<dong;i++){const yy=chu?70+i*42:-150+i*62;g.beginPath();const w=i===dong-1?180:360;for(let k=0;k<=w;k+=9){const a=yy+7*sin(k*.32+i*2)*sin(k*.071+i);k?g.lineTo(-180+k,a):g.moveTo(-180+k,a)}pen(alpha(cc,.72),6)}
  if(chu)text(0,-70,chu,min(size,size*390/measure(chu,size,900)),{c:'#5b2620',w:900});if(lem)xu(120,190,34*lem,28*lem,'#e9b45e',14,.12);if(o.them)o.them();done()}
// dấu mộc in ra: p 0..1
function dauIn(x,y,s,chu,c,rot=-.12,p=1,qa=true){if(p<=0)return;const w=measure(chu,78,900)+70;at(x,y,rot,s*lerp(1.7,1,outCubic(p)));fade(p*2);g.beginPath();g.roundRect(-w/2,-62,w,124,14);pen(c,11);g.beginPath();g.roundRect(-w/2+16,-46,w-32,92,8);pen(c,4);text(0,4,chu,78,{c,w:900,qa});done()}
function conDau(x,y,s,c='#f2476a',o={}){at(x,y,o.rot||0,s);box(-88,-34,176,34,'#3b1f3f',8);box(-96,-6,192,16,c,5);path('M-60-34C-44-70-24-70-22-110H22C24-70 44-70 60-34Z','#b5622c');path('M10-110H22C24-70 44-70 60-34H26C20-60 10-70 10-110Z','#8a4420');dot(0,-150,48,'#d98324');dot(-6,-156,40,'#f0a548');oval(-18,-174,14,8,'#ffe6a3',-.6);done()}
// ---------- TAY CỦA BẠN (nhìn từ mắt mình). Gốc = lòng bàn tay, cánh tay đi xuống theo +y ----------
const DA='#e0976a';
function tayBan(x,y,s,rot=0,o={}){const {f=1,trai=0,mo=.0,co=0,ao='#e8466f'}=o;at(x,y,rot,s*f,s);path('M-66 120C-74 240-96 420-110 760H130C112 420 84 240 72 120Z',ao);path('M20 120C40 260 60 460 70 760H130C112 420 84 240 72 120Z',dark(ao,.22));box(-80,104,162,50,'#fff1d0',18);box(20,104,62,50,'#e8cfa4',18);
  path('M-58 112C-66 50-70 10-58-20H58C66 10 62 60 56 112Z',DA);path('M20 112C30 60 34 20 30-20H58C66 10 62 60 56 112Z',dark(DA,.14));
  for(let i=0;i<4;i++){const L=[74,94,90,66][i]*(1-co*.62);at(-43+i*29,-14,(i-1.5)*(.05+mo*.13));box(-14,-L,28,L+22,i%2?DA:lite(DA,.05),14);box(-9,-L+5,18,20,'#ffd9c2',9);done()}if(!trai)ngonCai(o);done()}
function ngonCai(o={}){at(-54,48,-.85-(o.mo||0)*.2+(o.cai||0));box(-15,-78,31,96,lite(DA,.04),15);box(-9,-73,19,21,'#ffd9c2',9);done()}
// CỐC CÀ PHÊ nhìn nghiêng từ trên
function cocCaPhe(x,y,s,o={}){at(x,y,o.rot||0,s);softShadow(8,86,130,24,.35);path('M84-30C140-40 150 40 72 46','#1fb0a0',22);path('M-90-40C-90 50-60 92 0 92C60 92 90 50 90-40Z','#1fb0a0');path('M30-40C34 40 24 80 0 92C60 92 90 50 90-40Z','#168d86');oval(0,-40,90,26,'#6fe0cf');oval(0,-38,76,19,'#5a2a1c');oval(-14,-42,40,8,'#8a4a2a');if(o.anh)o.anh();done();if(o.khoi!==0)for(let i=0;i<3;i++){const k=frac(T*.25+i/3);g.save();fade(.4*sin(k*PI));curve(x+(i-1)*34*s,y-60*s-k*120*s,x+(i-1)*34*s+24*s*sin(T*2+i),y-100*s-k*120*s,x+(i-1)*34*s,y-140*s-k*120*s,'#ffffff',11*s);g.restore()}}
// ---------- HOA ----------
function hoa(x,y,s,loai=0,o={}){const {h=200,t=T,sd=0,heo=0,mau,la=1,nghieng}=o,sw=(.05*sin(t*1.3+sd)+(nghieng||0))*(1-heo*.5)+heo*.7;const X=x+sin(sw)*h*s,Y=y-cos(sw)*h*s,th=mix('#2f9a58','#9a8a5a',heo);curve(x,y,x+sin(sw)*h*s*.2,y-h*s*.6,X,Y,th,9*s);if(la){at(lerp(x,X,.35),lerp(y,Y,.42),-.7+sw,s);path('M0 0C10-34 50-46 78-34C62-6 30 8 0 0Z',mix('#46bf6a','#b09a62',heo));done();at(lerp(x,X,.2),lerp(y,Y,.25),.6+sw,s);path('M0 0C-10-34-50-46-78-34C-62-6-30 8 0 0Z',mix('#38a75f','#a08a5a',heo));done()}
  at(X,Y,sw*1.6,s);dauHoa(loai,mau,heo,sd);done();return[X,Y]}
function dauHoa(loai,mau,heo=0,sd=0){const m=c=>mix(c,'#a88f6a',heo*.8);
  if(loai===0){const c=m(mau||'#ffffff');for(let i=0;i<13;i++){at(0,0,i/13*TAU+sd);oval(0,-44,12,32,i%2?c:dark(c,.08));done()}dot(0,0,24,m('#ffc52e'));dot(-5,-5,15,m('#ffe07a'))}
  else if(loai===1){const c=m(mau||'#ff4d6d');for(let i=0;i<5;i++){at(0,0,i/5*TAU+.3);path('M0 0C-44-22-40-72 0-74C40-72 44-22 0 0Z',i%2?c:dark(c,.13));done()}dot(0,0,18,m('#3a1435'));for(let i=0;i<8;i++)dot(cos(i*.785)*24,sin(i*.785)*24,4,m('#3a1435'))}
  else if(loai===2){const c=m(mau||'#8f6bff');for(let i=0;i<9;i++){const yy=-i*17;for(const d of[-1,1])oval(d*(20-i*1.4),yy,16-i*.8,11,(i+d)%2?c:lite(c,.2),d*.5);dot(0,yy-4,11-i*.6,dark(c,.12))}}
  else if(loai===3){const c=m(mau||'#ff8fc0');for(let i=0;i<20;i++){const a=PI+i/19*PI;at(0,-8,0);oval(cos(a)*34,sin(a)*34,9,18,i%2?c:lite(c,.25),a+PI/2);done()}for(let i=0;i<12;i++){const a=PI*1.05+i/11*PI*.9;oval(cos(a)*18,-6+sin(a)*20,8,15,i%2?lite(c,.12):dark(c,.08),a+PI/2)}path('M-26 0Q0 16 26 0Q0-10-26 0Z',m('#3f9d5a'))}
  else if(loai===4){const c=m(mau||'#ffd92e');for(let i=0;i<11;i++){const a=i*2.4,r=8+i*4.2;at(cos(a)*r,-24+sin(a)*r*.8,a);for(let j=0;j<4;j++)oval(cos(j*1.57)*8,sin(j*1.57)*8,8,7,j%2?c:lite(c,.25));dot(0,0,4,m('#e8a01e'));done()}}
  else{const c=m(mau||'#4f8dff');for(let i=0;i<10;i++){at(0,0,i/10*TAU+sd);poly([[-5,0],[-16,-54],[-6,-46],[0,-60],[6,-46],[16,-54],[5,0]],i%2?c:lite(c,.2));done()}dot(0,0,15,m('#3b2a8f'))}}
// dải cỏ hoa nhiều lớp ở tiền cảnh
function luongHoa(y,n,s,o={}){const {sd=1,x0=-60,x1=W+60,loais=[0,1,2,3,5],heo=0,h=150,maus}=o;for(let i=0;i<n;i++){const q=(i+.3+.5*rand(sd+i))/n;hoa(lerp(x0,x1,q),y+20*rand(sd+i*3),s*(.7+.5*rand(sd+i*5)),loais[floor(rand(sd+i*7)*loais.length)%loais.length],{h:h*(.7+.7*rand(sd+i*9)),sd:sd+i,heo,mau:maus&&maus[i%maus.length]})}}
// người nuôi ong: đồ trắng, mũ lưới
function nguoiNuoi(x,y,s,o={}){const {dir=1,t=T,L=[-60,40],R=[70,30],di=0,buon=0,cui=0}=o;at(x,y,0,s*dir,s);softShadow(0,4,110,20,.35);const w=di*TAU,A=di?34:0,bob=di?abs(sin(w))*8:2*sin(t*2);
  for(const d of[1,-1]){const q=w+(d>0?PI:0),fx=d*28+A*cos(q),fy=-max(0,sin(q))*24*(A?1:0);limb(d*22,-150-bob,fx,fy-16,68.5,68.5,-1,d>0?'#cfd8e6':'#eef3f8',46);path(`M${fx-24} ${fy+2}h54q8-6 2-18q-12-14-30-14h-26z`,'#e0653a')}
  at(0,-150-bob,cui);const l=limb(-52,-140,L[0]-10,L[1]-120,66,66,1,'#cfd8e6',36);dot(l[0],l[1],22,'#e0a13a');path('M-70 10C-84-80-70-172 0-176C70-172 84-80 70 10Q0 30-70 10Z','#f7fafd');path('M20-175C72-168 84-80 70 10Q50 18 26 20C46-60 44-130 20-175Z','#d3dcea');line(-4,-150,-4,12,'#c3cede',5);box(26,-90,34,30,'#c3cede',6);
  box(-56,-268,112,104,'#2b2140',30);g.save();fade(.9);oval(4,-214,42,44,'#f0b083');for(const d of[-1,1]){dot(4+d*16+5,-218,5,'#2b1430');line(4+d*16-4,-236+(d<0?-buon*4:buon*4)*-1,4+d*16+12,-236+(d<0?buon*6:-buon*6)*-1,'#6b3a2a',4)}mouth(8,-196,20,{smile:buon?-.5:.6});g.restore();g.save();fade(.35);for(let i=0;i<9;i++){line(-52+i*13,-262,-52+i*13,-172,'#ffffff',2);if(i<7)line(-54,-258+i*13,54,-258+i*13,'#ffffff',2)}g.restore();
  oval(0,-268,104,22,'#e8c98a');path('M-56-270C-54-324 54-324 56-270Z','#f6e0ae');box(-55,-288,110,16,'#e0653a',6);path('M-58-168Q0-146 58-168L62-156Q0-132-62-156Z','#e8eef6');
  const r=limb(52,-140,R[0],R[1]-120,66,66,-1,'#f7fafd',36);dot(r[0],r[1],22,'#f3bd55');if(o.cam){at(r[0],r[1]);o.cam();done()}done();done()}

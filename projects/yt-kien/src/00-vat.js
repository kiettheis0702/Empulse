// ---------- BẢNG MÀU THEO GIỜ. Mọi cảnh lấy màu từ đây để cả chương cùng một ánh sáng ----------
const GIO={
 rang:{sky:['#ffe1a6','#ffab84','#f4708a'],xa:'#ee8391',xa2:'#d9617f',giua:'#a63f78',gan:'#6b2668',dat:'#7e2b66',dat2:'#a83e6b',sang:'#ffb58a',toi:'#35123f',la:'#c7446f',la2:'#ff8f63',la3:'#8d2f6e',reu:'#e2607a',nang:'#fff0bf',mui:'#ffe45e',
  k:{dau:'#ff6a52',nguc:'#c92b4b',bung:'#5a1540',chan:'#45103a',tat:'#ffe0ae',vien:'#ffb48c',ham:'#3a0c2c',mieng:'#8e1f40'}},
 sang:{sky:['#fff3b4','#c5efb4','#62cfb0'],xa:'#93dcae',xa2:'#5cbf9f',giua:'#2b9384',gan:'#0f5a5f',dat:'#17735f',dat2:'#2aa06c',sang:'#d8f27a',toi:'#07363f',la:'#ffb03a',la2:'#f2764a',la3:'#c2424f',reu:'#8fd14f',nang:'#fffbd0',mui:'#fff066',
  k:{dau:'#ff6647',nguc:'#d32d43',bung:'#651238',chan:'#4a0e2e',tat:'#ffe6b0',vien:'#ffb27a',ham:'#390a24',mieng:'#8e1a35'}},
 trua:{sky:['#fff7a6','#a6ecc4','#1fb5a4'],xa:'#7fe0c0',xa2:'#3fc4ac',giua:'#149183',gan:'#0a5a62',dat:'#e0a92e',dat2:'#f6cf50',sang:'#fff2a0',toi:'#0a3f49',la:'#2fbf83',la2:'#8fd94a',la3:'#12877c',reu:'#b9e24f',nang:'#fffbd0',mui:'#ffffff',
  k:{dau:'#ff5f45',nguc:'#cf2a45',bung:'#5f1139',chan:'#470d2f',tat:'#fff0c4',vien:'#ffbd80',ham:'#350a22',mieng:'#8e1a35'}},
 chieu:{sky:['#ffd76a','#ff7a4a','#c02846'],xa:'#e8543f',xa2:'#c5344a',giua:'#8d1f48',gan:'#541440',dat:'#5e1741',dat2:'#92264a',sang:'#ffb04f',toi:'#2a0a2e',la:'#d9433f',la2:'#ff9a3d',la3:'#8a1f4c',reu:'#e06a3f',nang:'#fff0b0',mui:'#ffe45e',
  k:{dau:'#ff8a5c',nguc:'#d8433f',bung:'#3d0f3c',chan:'#2c0a2e',tat:'#ffe6b8',vien:'#ffc08a',ham:'#260828',mieng:'#7a1838'}},
 dem:{sky:['#1c5f86','#123a72','#0a1c4e'],xa:'#1a5a86',xa2:'#154a7c',giua:'#0f3566',gan:'#0a2150',dat:'#0d2a5a',dat2:'#174a7a',sang:'#4fd8d0',toi:'#050f30',la:'#146a86',la2:'#2aa79a',la3:'#1a3f7e',reu:'#1f8f92',nang:'#dffcff',mui:'#5dffe0',
  k:{dau:'#8f7bff',nguc:'#5a45c9',bung:'#23206f',chan:'#1a1a5c',tat:'#8dfff0',vien:'#a9f5ff',ham:'#141448',mieng:'#3a2a9a'}},
};
// ---------- đường cong theo độ dài: cầu, sợi mùi, đường kiến ----------
function cong(pts,n=14){const o=[];for(let i=0;i<pts.length-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}o.push(pts[pts.length-1]);
  o.L=[0];for(let i=1;i<o.length;i++)o.L.push(o.L[i-1]+hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));o.dai=o.L[o.length-1];return o}
function diem(c,d){d=clamp(d,0,c.dai);let a=0,b=c.length-1;while(b-a>1){const m=(a+b)>>1;c.L[m]<=d?a=m:b=m}const k=(d-c.L[a])/((c.L[b]-c.L[a])||1);return[lerp(c[a][0],c[b][0],k),lerp(c[a][1],c[b][1],k),atan2(c[b][1]-c[a][1],c[b][0]-c[a][0])]}
function net(c,d0,d1){g.beginPath();let p=diem(c,d0);g.moveTo(p[0],p[1]);for(let i=0;i<c.length;i++)if(c.L[i]>d0&&c.L[i]<d1)g.lineTo(c[i][0],c[i][1]);p=diem(c,d1);g.lineTo(p[0],p[1])}
// SỢI MÙI: vật dẫn xuyên phim. w = độ rộng, p = phần đã mọc, dam = độ đậm
function soiMui(c,o={}){const {col='#ffe45e',w=16,p=1,from=0,dam=1,t=T,hat=1,sp=70}=o,a=c.dai*from,b=c.dai*p;if(b-a<2||dam<=0)return;g.save();g.lineCap='round';
  g.save();fade(.16*dam);net(c,a,b);pen(col,w*3.4);g.restore();g.save();fade(.32*dam);net(c,a,b);pen(col,w*1.9);g.restore();g.save();fade(.9*dam);net(c,a,b);pen(col,w*.62);g.restore();
  g.save();fade(.9*dam);g.setLineDash([w*1.3,w*4.6]);g.lineDashOffset=-t*sp;net(c,a,b);pen('#ffffff',w*.36);g.restore();
  if(hat){const n=min(40,floor((b-a)/70*hat));for(let i=0;i<n;i++){const k=frac(rand(i+3)+t*.33*(.6+rand(i))),q=diem(c,lerp(a,b,rand(i*3+1)));g.save();fade(.85*dam*sin(k*PI));dot(q[0]+18*sin(t*2+i*2),q[1]-w*.4-k*w*5,w*(.12+.2*rand(i+7)),i%3?col:'#ffffff');g.restore()}}g.restore()}
// ---------- KIẾN: khớp chân ----------
function goi(x,y,u,v,L1,L2,b){const d=max(1,min(hypot(u-x,v-y),L1+L2-.5)),a=atan2(v-y,u-x),k=clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),q=a+b*Math.acos(k);return[x+cos(q)*L1,y+sin(q)*L1,x+cos(a)*d,y+sin(a)*d]}
// bàn chân theo nhịp ba chân: `di` = quãng đường thân đã đi (đơn vị riêng của con kiến) nên bàn chân chạm đất không trượt
const SAI=78,DUTY=.56,CHU=SAI/DUTY;
function buoc(di,nhom,sai=SAI,lift=30){const f=frac(di/(sai/DUTY)+(nhom?.5:0));if(f<DUTY)return[sai*(.5-f/DUTY),0];const q=(f-DUTY)/(1-DUTY);return[sai*(smooth(q)-.5),-lift*sin(PI*q)]}
function chan3(hx,hy,fx,fy,b,k,w,xa,L1=62,L2=88){const ax=fx-(fx>hx?9:-7),ay=fy-13,[ex,ey,ux,uy]=goi(hx,hy,ax,ay,L1,L2,b),c=xa?dark(k.chan,.25):k.chan;g.lineCap=g.lineJoin='round';
  line(hx,hy,ex,ey,c,w);g.beginPath();g.moveTo(ex,ey);g.lineTo(ux,uy);pen(c,w*.72);line(lerp(ex,ux,.45),lerp(ey,uy,.45),ux,uy,xa?mix(k.tat,k.chan,.45):k.tat,w*.7);line(ux,uy,fx+3,fy-2,xa?mix(k.tat,k.chan,.45):k.tat,w*.6);dot(ex,ey,w*.52,xa?c:lite(c,.12))}
function bungKien(k,phong=1,t=T,sac=1){at(-112,-92,.12+.03*sin(t*2.3),phong);path('M46-6C40-50-6-60-44-42C-84-24-92 14-70 34C-44 56 30 50 46-6Z',k.bung);path('M-88 6C-80 40-40 52-6 44C20 38 40 20 46-6C30 14-40 34-88 6Z',dark(k.bung,.3));
  if(sac){g.save();g.lineCap='round';curve(8,-46,24,-8,10,36,mix(k.bung,k.vien,.42),6);curve(-24,-48,-8,-6,-24,42,mix(k.bung,k.vien,.42),6);curve(-54,-36,-42,0,-54,38,mix(k.bung,k.vien,.36),5);g.restore()}
  path('M-58-28C-34-50 6-50 26-36C6-42-34-40-52-22Z',alpha(k.vien,.75));path('M-78 12l-24 16l28 2Z',dark(k.bung,.2));done()}
function nguc(k,sao){dot(-54,-84,13,k.nguc);dot(-54,-84,13,alpha(k.bung,.3));dot(-36,-88,15,k.nguc);dot(-39,-92,6,alpha(k.vien,.6));
  path('M-26-84C-28-112 0-122 26-120C52-120 70-108 70-92C70-72 46-62 20-62C-4-62-24-68-26-84Z',k.nguc);path('M-26-84C-10-72 40-72 70-92C70-72 46-62 20-62C-4-62-24-68-26-84Z',dark(k.nguc,.3));path('M-12-108C6-118 40-118 56-106C36-112 8-110-8-100Z',alpha(k.vien,.8));
  if(sao){at(12,-92,.3,1.1);path('M0-12L4-4L12-3L6 3L8 12L0 7L-8 12L-6 3L-12-3L-4-4Z','#fff1cf');done()}}
// mắt ngọc: một thấu kính tròn duy nhất, mống tím nhạt, mí theo màu đầu
function matNgoc(x,y,r,o={}){const {look=[.3,.1],shut=blink(T,.3),lid=0,duoi=0,may=null,c='#fff6e6',iris='#8f7bc9',mi='#c92b4b'}=o;dot(x,y,r*1.16,dark(mi,.35));clip(()=>g.arc(x,y,r,0,TAU),()=>{dot(x,y,r,c);const px=x+look[0]*r*.36,py=y+look[1]*r*.36;dot(px,py,r*.66,iris);dot(px,py,r*.42,'#2a1038');ring(px,py,r*.53,'#d9ccff',r*.07);dot(px-r*.24,py-r*.28,r*.2,'#ffffff');dot(px+r*.22,py+r*.2,r*.1,'#ffffffbb');
    const L=max(lid,shut);if(L>0){g.save();g.translate(x,y);g.rotate(may||0);box(-r*1.6,-r*1.7,r*3.2,r*(.7+2*L),mi);g.restore()}if(duoi>0)box(x-r*1.5,y+r*(1-1.1*duoi),r*3,r*2,mi)});if(shut>.85)curve(x-r*.9,y,x,y+r*.5,x+r*.9,y,dark(mi,.4),r*.16)}
// râu: scape rồi roi râu có đốt. quap = râu trái của Sáu; sang = đầu râu phát sáng khi bắt mùi
function rau(x,y,ex,ey,tx,ty,k,o={}){const {w=7,quap=0,sang=0,xa=0}=o,c=xa?dark(k.nguc,.25):k.nguc;line(x,y,ex,ey,c,w*1.15);const mx=lerp(ex,tx,.5)+(ty-ey)*.14,my=lerp(ey,ty,.5)-(tx-ex)*.14;g.beginPath();g.moveTo(ex,ey);g.quadraticCurveTo(mx,my,tx,ty);pen(c,w);g.save();g.setLineDash([w*.5,w*1.25]);g.beginPath();g.moveTo(ex,ey);g.quadraticCurveTo(mx,my,tx,ty);pen(alpha(k.vien,.65),w*.5);g.restore();
  if(quap){const a=atan2(ty-my,tx-mx);g.beginPath();g.moveTo(tx,ty);g.bezierCurveTo(tx+cos(a)*30,ty+sin(a)*30,tx+cos(a-1.9)*44,ty+sin(a-1.9)*44,tx+cos(a-2.6)*20,ty+sin(a-2.6)*20);pen(k.tat,w*1.1);if(sang)glow(tx+cos(a-1.4)*26,ty+sin(a-1.4)*26,46,'#ffe45e',sang)}
  else{line(lerp(mx,tx,.62),lerp(my,ty,.62),tx,ty,k.tat,w*1.25);if(sang)glow(tx,ty,46,'#ffe45e',sang)}}
// đầu kiến thợ, nhìn ba phần tư, gốc = gáy. cổ xoay bằng `gat`
function dauTho(k,o={}){const {look=[.4,.1],shut,lid=0,duoi=0,mayN=0,ham=.2,cuoi=.5,mat=1,ma=1}=o;
  // hàm
  for(const d of[1,0]){at(74,20,(d?1:-1)*(.12+.5*ham)+.15,1);path('M-6-9C14-14 34-8 44 6C30 4 16 8 4 12Z',d?k.ham:dark(k.ham,.3));path('M30-2l3 9l5-6Z',alpha(k.vien,.5));done()}
  path('M-6-14C-4-54 36-64 66-50C92-38 98-4 82 18C66 38 22 40 4 22C-6 12-8 0-6-14Z',k.dau);path('M-6-6C10 16 60 24 90-8C92 4 88 12 82 18C66 38 22 40 4 22C-2 16-6 6-6-6Z',dark(k.dau,.2));path('M6-36C18-54 44-56 60-48C42-48 24-42 12-28Z',lite(k.dau,.42));
  if(ma)oval(46,14,11,6.5,alpha('#ffffff',.28));
  matNgoc(79,-17,11*mat,{look,shut,lid,duoi,may:-mayN,mi:dark(k.dau,.12)});matNgoc(43,-14,17.5*mat,{look,shut,lid,duoi,may:mayN,mi:k.dau});
  if(cuoi!=null)curve(58,17,68,17+13*cuoi,80,12,k.mieng,4.5)}
// đầu kiến lính: khối ngà to, hai hàm móc kiểu kẹp đá
function dauLinh(k,o={}){const {look=[.3,.1],shut,lid=.12,duoi=0,mayN=.28,ham=.3,cuoi=-.3}=o,nga=k.nga||'#ffe9c6',ng2=mix(nga,k.nguc,.32);
  for(const d of[1,0]){at(104,14+(d?10:-4),(d?1:-1)*(.62*ham)+(d?.1:-.2),1);path(d?'M-10-12C40-26 96-22 128 18C142 38 134 62 116 72C124 50 112 28 88 16C58 2 22 8-8 14Z':'M-10-12C40-30 92-40 128-14C146 2 146 26 132 40C134 18 118 2 92-6C58-14 22-4-8 12Z',d?k.ham:dark(k.ham,.25));path(d?'M20-14C60-18 96-10 114 16C92-2 58-8 22-4Z':'M20-18C60-28 94-28 116-10C92-20 58-20 22-10Z',alpha(k.vien,.45));done()}
  path('M-14-18C-22-78 26-104 72-92C118-80 136-36 122 4C108 44 40 58 6 36C-10 24-12 4-14-18Z',nga);path('M-14-8C6 28 84 30 128-22C130-12 126-6 122 4C108 44 40 58 6 36C-8 26-12 8-14-8Z',ng2);path('M4-56C16-84 48-90 74-82C48-80 26-70 14-46Z','#ffffff');path('M20-92C34-104 56-104 72-94C56-96 38-94 26-86Z',ng2);
  matNgoc(110,-28,10,{look,shut,lid,duoi,may:-mayN,mi:ng2});matNgoc(68,-24,16,{look,shut,lid,duoi,may:mayN,mi:nga});oval(74,10,13,7,'#ff8f7a55');if(cuoi!=null)curve(88,20,100,20+14*cuoi,112,12,k.mieng,5)}
/* KIẾN NHÌN NGANG. Gốc (0,0) = mặt đất dưới ngực, dài khoảng 330 đơn vị, quay phải.
   o: k (màu), di (quãng đường/s để chân khớp nền), loai 'tho'|'linh'|'nho', sau (là Sáu), dir, rot, gat (xoay đầu), nang (nhấc thân trước, rad), rauN/rauX: [ex,ey,tx,ty] so với đầu,
      ngui 0..1 (gõ râu xuống đất), sang (râu sáng), bat (chân cố định {0..5:[x,y]}), om: hàm vẽ món đang ngậm, lun (nhún), look, lid, ham, cuoi… */
function kien(x,y,s=1,o={}){const {k=GIO.rang.k,di=0,loai='tho',sau=0,dir=1,rot=0,gat=0,nang=0,ngui=0,sang=0,bat={},om,lun=0,t=T,hat=0,bong=.3,phong=1}=o,L=loai==='linh',N=loai==='nho';
  at(x,y,rot,s*dir,s);if(bong)softShadow(-10,2,170,13,bong);const nh=di?2.4*sin(di/CHU*TAU*2):1.6*sin(t*2.4+x*.01),dy=-nh+lun,w=L?14:11;
  const F=[[108,0],[22,1],[-72,0]],H=[[44,-74],[18,-70],[-6,-72]],B=[-1,-1,1];
  const ch=(i,xa)=>{const nhom=(F[i][1]+(xa?1:0))%2,b=buoc(di,nhom),q=bat[i+(xa?3:0)],fx=q?q[0]:F[i][0]+b[0]*(i==1?.8:1)+(xa?16:0),fy=q?q[1]:b[1]-(xa?5:0);const c=cos(-nang),sn=sin(-nang),hx=H[i][0]*c-(H[i][1]+0)*sn*0,hy=H[i][1]+dy-nang*H[i][0]*.9;chan3(hx,hy,fx,fy,B[i],k,xa?w*.85:w,xa,L?70:62,L?98:88)};
  for(const i of[0,1,2])ch(i,1);
  g.save();g.translate(0,dy);if(nang){g.translate(-40,-80);g.rotate(-nang);g.translate(40,80)}
  const hx=70,hy=L?-100:-100,sn=sin(t*7.3),s2=sin(t*6.1+1),G=(X)=>{ // râu so với cổ
    const e=X?(o.rauX||[62,-92,lerp(150+8*s2,140,ngui),lerp(-112+14*sn,96+24*max(0,sin(t*9)),ngui)]):(o.rauN||[36,-104,lerp(120+10*sn,96,ngui),lerp(-142+12*s2,100+26*max(0,sin(t*9+PI)),ngui)]);return e};
  const q=L?1.12:1;
  bungKien(k,(N?.86:L?1.05:1)*phong,t);
  g.save();g.translate(hx,hy);g.rotate(gat+.03*sin(t*1.9+x));const sauXa=sau&&dir>0,sauGan=sau&&dir<0;{const e=G(1);rau(L?74:52,L?-76:-46,e[0]*q+(L?20:0),e[1]*q,e[2]*q+(L?24:0),e[3]*q,k,{xa:1,quap:sauXa,sang,w:L?8:7})}
  g.restore();nguc(k,sau);g.save();g.translate(hx,hy);g.rotate(gat+.03*sin(t*1.9+x));if(om&&!o.omTruoc)om();
  (L?dauLinh:dauTho)(k,N?{mat:1.12,...o}:o);{const e=G(0);rau(L?44:28,L?-82:-48,e[0]*q,e[1]*q,e[2]*q,e[3]*q,k,{quap:sauGan,sang,w:L?8:7})}if(om&&o.omTruoc)om();g.restore();
  g.restore();for(const i of[0,1,2])ch(i,0);done()}
// chỗ hàm ngậm mồi, trong hệ của đầu: dùng trong om()
const MIENG=[112,34];
// ---------- KIẾN NHÌN TỪ TRÊN: đi, làm gạch, làm cầu. feet = 6 bàn chân trong hệ của con kiến: [trước-phải, giữa-phải, sau-phải, trước-trái, giữa-trái, sau-trái] ----------
const CHANG=[[62,54],[6,72],[-60,62],[62,-54],[6,-72],[-60,-62]];
function kienTren(x,y,rot,s=1,o={}){const {k=GIO.rang.k,di=0,feet,loai='tho',sau=0,t=T,look=[.4,0],shut,om,bung=1,mat=1,ngo=0}=o,L=loai==='linh';at(x,y,rot,s);
  const HP=[[16,13],[0,15],[-16,13],[16,-13],[0,-15],[-16,-13]];const w=L?10:8.5;
  for(let i=0;i<6;i++){let f=feet&&feet[i];if(!f){const nh=(i+(i>2?1:0))%2,b=buoc(di,nh,46,1);f=[CHANG[i][0]+b[0],CHANG[i][1]*(1-(b[1]<0?.12:0))]}const h=HP[i],sd=i<3?1:-1,bend=[-1,-1,1][i%3]*sd*(i%3==2?1:1),[ex,ey,ux,uy]=goi(h[0],h[1],f[0],f[1],o.L1||44,o.L2||56,bend);line(h[0],h[1],ex,ey,k.chan,w);line(ex,ey,ux,uy,k.chan,w*.75);line(lerp(ex,ux,.5),lerp(ey,uy,.5),ux,uy,k.tat,w*.72);if(o.moc)ring(ux,uy,w*.7,k.tat,w*.45)}
  if(bung){oval(-86,0,42,30,k.bung);path('M-126 6C-112 34-60 38-46 8C-60 22-108 24-126 6Z',dark(k.bung,.28));for(const q of[-72,-90,-106])curve(q,-24,q+9,0,q,24,mix(k.bung,k.vien,.4),4.5);oval(-86,-14,24,6,alpha(k.vien,.45))}
  dot(-44,0,8,k.nguc);dot(-32,0,9,k.nguc);oval(0,0,33,18,k.nguc);path('M-32 4C-14 20 18 20 32 4C18 12-14 12-32 4Z',dark(k.nguc,.3));oval(4,-8,18,5,alpha(k.vien,.55));if(sau){at(-2,-1,.3,.8);path('M0-12L4-4L12-3L6 3L8 12L0 7L-8 12L-6 3L-12-3L-4-4Z','#fff1cf');done()}
  g.save();g.translate(34,0);g.rotate(ngo+.06*sin(t*3+x));const D=L?(k.nga||'#ffe9c6'):k.dau,r=L?1.45:1;g.scale(r,r);
  const q=sin(t*8+x),q2=sin(t*7+y);for(const d of[-1,1]){curve(16,d*14,34,d*34,42,d*36,k.nguc,6);if(sau&&d<0){g.beginPath();g.moveTo(42,-36);g.bezierCurveTo(84,-44,98,-14,76,-14);pen(k.tat,6)}else curve(42,d*36,66,d*34,86+4*q,d*(24+10*(d>0?q:q2)),k.nguc,5.5);if(!(sau&&d<0))dot(86+4*q,d*(24+10*(d>0?q:q2)),4.5,k.tat)
    if(L)path(`M38 ${d*10}C70 ${d*30} 96 ${d*22} 100 ${-d*4}C88 ${d*14} 66 ${d*14} 40 ${d*2}Z`,k.ham);else path(`M36 ${d*10}C52 ${d*14} 58 ${d*4} 56 ${-d*2}C50 ${d*5} 44 ${d*4} 38 ${d*2}Z`,k.ham)}
  oval(20,0,24,23,D);path('M-3 6C6 26 34 26 43 4C34 16 6 16-3 6Z',dark(D,.18));if(mat){for(const d of[-1,1])matNgoc(25,d*12.5,7.6,{look,shut,mi:D,lid:o.lid||0})}if(om)om();g.restore();done()}
// bản đóng khuôn cho đám đông: 8 khung nhịp chân, vẽ sẵn
const _K=(k)=>k.dau+k.bung;
function conTren(x,y,rot,s,di,k,o={}){const f=floor(frac(di/(46/DUTY))*8),key=`tren${_K(k)}${f}${o.loai||''}${o.mang||0}`,c=layer(key,300,220,()=>{g.translate(170,110);kienTren(0,0,0,1,{k,di:f/8*46/DUTY,t:f*.4,loai:o.loai,shut:0});if(o.mang)hangTren(o.mang)});g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.drawImage(c,-170,-110);g.restore()}
function hangTren(i){at(70,0,i*.7,1);if(i%4===1){oval(16,0,30,15,'#fff3da');for(const q of[2,14,26])curve(q,-13,q+4,0,q,13,'#e8c9a2',4)}else if(i%4===2){line(-30,-10,10,6,'#8a4a1f',13);line(10,6,56,-14,'#b0672c',9);for(let j=0;j<4;j++)line(16+j*10,2-j*4,20+j*10,14-j*4,'#8a4a1f',4)}else if(i%4===3){oval(14,0,34,20,'#3f8f4a');path('M-18 6C0 24 34 20 46 0C30 12 0 14-18 6Z','#2a6d44')}else{path('M-20-14C20-34 60-10 44 14C20 30-14 20-20-14Z','#7a2f8a');path('M-14-8C16-22 44-10 38 4C20-6 0-4-14-8Z','#b05cc0')}done()}
function conNgang(x,y,s,di,k,o={}){const f=floor(frac(di/CHU)*10),key=`ngang${_K(k)}${f}${o.loai||''}${o.mang||0}`,c=layer(key,520,340,()=>{g.translate(270,300);kien(0,0,1,{k,di:f/10*CHU||.01,t:f*.3,loai:o.loai,shut:0,bong:0,om:o.mang?()=>hangNgang(o.mang):null})});g.save();g.translate(x,y);g.rotate(o.rot||0);g.scale(s*(o.dir||1),s);g.drawImage(c,-270,-300);g.restore()}
function hangNgang(i){at(MIENG[0],MIENG[1],0,1);if(i===1)auTrung(26,8,.72,{im:1});else if(i===2){line(-30,16,40,-22,'#8a4a1f',18);line(40,-22,96,26,'#b0672c',12);for(let j=0;j<4;j++)line(50+j*12,-14+j*11,62+j*12,-20+j*11,'#8a4a1f',5)}else if(i===3)cangBoCap(16,10,.5);else if(i===4){path('M-10-20C40-50 96-10 70 20C40 40 0 26-10-20Z','#3f8f4a');path('M-4-12C40-34 76-10 66 4C44-10 14-6-4-12Z','#74c75a')}done()}
// ---------- ẤU TRÙNG, NHỘNG, KIẾN CHÚA ----------
function auTrung(x,y,s=1,o={}){const {t=T,rot=0,seed=0,im=0,c='#fff0d2',cuoi=.7}=o,w=im?0:sin(t*3+seed)*5;at(x,y,rot,s);g.beginPath();g.moveTo(-58,10);g.bezierCurveTo(-66,-22+w,-30,-34-w,6,-28);g.bezierCurveTo(40,-24,64,-10-w,60,12);g.bezierCurveTo(54,32,8,24+w*.4,-18,28);g.bezierCurveTo(-40,32,-54,26,-58,10);fill(c);
  g.save();g.clip();path('M-70 14C-30 26 30 14 70 6L70 50H-70Z',mix(c,'#d98a78',.42));for(let i=0;i<5;i++)curve(-40+i*17,-40,-32+i*17,0,-42+i*17,36,mix(c,'#d98a78',.5),4);oval(-14,-20,30,5,'#ffffff');g.restore();
  dot(46,2,3.6,'#5a2140');dot(56,6,3.2,'#5a2140');curve(48,12,52,12+5*cuoi,57,12,'#5a2140',2.6);oval(41,9,5,3,'#ff9b8a88');done()}
function nhong(x,y,s=1,rot=0,c='#f7dcae'){at(x,y,rot,s);path('M-46 0C-46-26-20-32 6-30C34-28 48-14 48 0C48 16 32 28 4 28C-22 28-46 22-46 0Z',c);path('M-46 4C-20 18 24 18 48 0C48 16 32 28 4 28C-22 28-46 22-46 4Z',mix(c,'#c07a4a',.4));path('M-30-16C-10-26 14-24 28-18C8-18-12-16-26-8Z','#ffffff99');dot(-42,4,6,'#7a3a2a');done()}
function kienChua(x,y,s=1,o={}){const {k=GIO.rang.k,di=0,t=T,phong=1,shut,look=[.3,.2],dir=1,gat=0,cuoi=.4}=o,q={...k,bung:mix(k.bung,k.nguc,.45),nguc:mix(k.nguc,k.dau,.25)};at(x,y,0,s*dir,s);softShadow(-60,2,250,18,.35);
  const F=[[112,0],[26,1],[-66,0]],H=[[44,-74],[18,-70],[-6,-72]],B=[-1,-1,1],nh=2*sin(di/CHU*TAU*2);const ch=(i,xa)=>{const b=buoc(di,(F[i][1]+xa)%2);chan3(H[i][0],H[i][1]-nh,F[i][0]+b[0]+(xa?16:0),b[1]-(xa?5:0),B[i],q,xa?12:15,xa,68,92)};for(const i of[0,1,2])ch(i,1);g.save();g.translate(0,-nh);
  const f=1+.025*sin(t*2.2);at(-62,-86,.06,phong*f,phong*f);path('M4-8C-10-66-90-92-170-72C-246-52-276 0-250 38C-222 74-60 72 4-8Z',q.bung);path('M-262 14C-200 58-70 50 4-8C-60 72-222 74-250 38C-258 28-262 22-262 14Z',dark(q.bung,.28));for(let i=0;i<5;i++){const u=-34-i*44;curve(u,-60-14*sin(i*.8),u+26,-6,u,50+6*sin(i*.8),mix('#ffe2b8',q.bung,.25),12-i)}path('M-60-62C-110-84-180-74-214-48C-170-62-110-66-60-62Z',alpha(q.vien,.75));done();
  nguc(q,0);g.translate(70,-100);g.rotate(gat);rau(52,-46,70,-96,150+6*sin(t*2),-92+10*sin(t*2.6),q,{xa:1});dauTho({...q,dau:mix(k.dau,'#ffd0a0',.3)},{look,shut,lid:.35,cuoi,ham:0});for(let i=0;i<3;i++)line(28+i*8,-34+i*1,20+i*9,-44,'#3a0c2c',3);rau(28,-48,44,-104,124+6*sin(t*2+1),-122+8*sin(t*2.3),q);g.restore();for(const i of[0,1,2])ch(i,0);done()}
// ---------- LƯỚI KIẾN: chân móc chân. Nút lục giác, mỗi mối nối là điểm chung của hai con nên bàn chân luôn khớp ----------
function luoiKien(o={}){const {x0=-120,y0=-120,x1=W+120,y1=H+120,cach=190,k=GIO.rang.k,s,seed=1,t=T,song=6,hien,ve,sau=null,mo=1}=o,h=cach*.866,cot=ceil2((x1-x0)/cach)+1,hang=ceil2((y1-y0)/h)+1;
  const P0=(i,j)=>[x0+i*cach+(((j%2)+2)%2?cach/2:0),y0+j*h],dao=(x,y,i)=>[x+song*sin(t*1.1+x*.011+y*.007+i),y+song*cos(t*.9+x*.008-y*.01+i)],NB=[[1,0],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1]],sc=s||cach/215;
  for(let j=0;j<hang;j++)for(let i=0;i<cot;i++){const p=P0(i,j),a=hien?hien(p[0],p[1],i,j):1;if(a<=0)continue;const odd=j%2,ds=[[1,0],odd?[1,1]:[0,1],odd?[0,1]:[-1,1],[-1,0],odd?[0,-1]:[-1,-1],odd?[1,-1]:[0,-1]],q=dao(p[0],p[1],0);
    const quay=floor(rand(seed+i*7.3+j*3.1)*6),rot=quay*PI/3+PI/6+.0,la=[];const laSau=sau&&sau[0]===i&&sau[1]===j;
    for(let d=0;d<6;d++){const n=P0(i+ds[d][0],j+ds[d][1]),m=dao((p[0]+n[0])/2,(p[1]+n[1])/2,1),dx=m[0]-q[0],dy=m[1]-q[1],c=cos(-rot),n2=sin(-rot);la.push([(dx*c-dy*n2)/sc,(dx*n2+dy*c)/sc])}
    // hướng 0..5 = 0°,60°…; thân xoay 30°+60°k nên chân ở ±30, ±90, ±150
    const L=d=>la[((d%6)+6)%6],f=[L(quay+1),L(quay+2),L(quay+3),L(quay),L(quay-1),L(quay-2)];g.save();fade(a*mo);ve?ve(q[0],q[1],rot,sc,f,i,j,laSau):kienTren(q[0],q[1],rot,sc,{k,feet:f,moc:1,L1:46,L2:62,sau:laSau,loai:rand(seed+i*3+j*11)<.07?'linh':'tho',look:[sin(t*.7+i),cos(t*.9+j)*.5],shut:blink(t,i*.7+j*.31)});g.restore()}}
const ceil2=x=>Math.ceil(x);
// Ô (i,j) của lưới nằm ở đâu
const oLuoi=(i,j,cach,x0=-120,y0=-120)=>[x0+i*cach+(j%2?cach/2:0),y0+j*cach*.866];
// ---------- TỔ SỐNG: khối treo bằng thân kiến ----------
const TO_PTS=[[-150,-10],[-200,70],[-232,190],[-214,310],[-150,400],[-60,452],[40,446],[130,400],[204,300],[222,180],[190,60],[140,-10]];
function toSong(x,y,s=1,o={}){const {k=GIO.rang.k,t=T,tho=1,cua=0,tan=0,rung=0}=o;at(x,y,0,s);const br=1+.012*sin(t*1.7)*tho,wb=(i)=>6*sin(t*1.3+i*1.7)+rung*10*sin(t*23+i*2);const pts=TO_PTS.map((p,i)=>[p[0]*br+wb(i),(p[1]*br+(p[1]>0?wb(i+3):0))*(1-tan*.55)]);
  const D=mix(k.bung,'#1d0820',.45);glow(0,220,420,k.bung,.35);smoothPts(pts);fill(D);
  const v=(key,cach,kk,dx,dy,a)=>{const c=layer(key+_K(k),620,640,()=>{g.translate(310,80);luoiKien({x0:-300,y0:-70,x1:300,y1:540,cach,k:kk,seed:cach,t:3,song:cach*.09})});g.save();fade(a);g.drawImage(c,-310+dx,-80+dy,620*br,640*br*(1-tan*.55));g.restore()};
  clip(()=>smoothPts(pts),()=>{v('to1',58,{...k,dau:mix(k.dau,D,.62),nguc:mix(k.nguc,D,.66),bung:mix(k.bung,D,.5),tat:mix(k.tat,D,.72),vien:mix(k.vien,D,.7)},3*sin(t*.9),2*cos(t*.7),1);v('to2',76,k,-4*sin(t*1.1),-3*cos(t*.8),1);
    g.save();fade(.42);path('M260-40C240 200 150 420-60 470L280 500Z','#1d0820');g.restore();g.save();fade(.2);path('M-240 60C-220 300-130 430-40 460C-150 330-180 160-130-20Z',k.vien);g.restore()});
  // rìa: từng con bám ngoài mép, chân thò ra
  for(let i=0;i<46;i++){const u=i/46*pts.length,a=pts[floor(u)%pts.length],b=pts[(floor(u)+1)%pts.length],f=frac(u),px=lerp(a[0],b[0],f),py=lerp(a[1],b[1],f);if(py<14)continue;conTren(px*.97,py*.98,rand(i)*TAU+.25*sin(t*1.5+i),.34+.12*rand(i+5),t*20*(i%3===0)+i*9,k)}
  // sợi treo lên khúc gỗ
  for(let i=0;i<11;i++){const u=-150+i*30;for(let j=0;j<3;j++)conTren(u+4*sin(t*1.2+i),-30+j*26,PI/2+.35*sin(i*2+j),.36,i*9,k)}
  if(cua>0){g.save();g.scale(cua,1);oval(20,300,46,60,'#1d0820');g.restore()}done()}

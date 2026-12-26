// ===== VẬT CHỦ ĐẠO: vai quần chúng (proton), điều khiển và bàn tay, cuộn băng, tivi cũ, hạt nhiễu, thiên hà
const TN={do:'#ff4a5c',kem:'#fff1d6',muc:'#15122e',vang:'#ffc93d',ngoc:'#2ad1b8',cam:'#ff7a2f',ao:'#ffc42e',da:'#c67852'};
const caiDat=(a,b)=>max(0,a)%b;                                              // phần dư không bao giờ âm
// VAI QUẦN CHÚNG: proton, chấm đỏ có dấu cộng. Có mặt trong mọi cảnh cho tới lúc tan. KZ.vqc = chỗ đứng trên khung (dùng để khoanh tròn khi chiếu lại)
function vqc(x,y,r,o={}){const {look=[0,0],mood=0,smile=.5,open=0,shut,rot=0,sx=1,sy=1,a=1,tay=0,quang=.3,kinh=0,mo=0}=o;
  const m=g.getTransform();KZ.vqc=[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f,r*hypot(m.a,m.b)];
  g.save();fade(a);at(x,y,rot,sx,sy);if(quang)glow(0,0,r*1.9,'#ff8a7a',quang);
  if(tay){const q=.5*sin(T*9);limb(r*.8,-r*.05,r*(1.35+.12*q),-r*(.95-.1*abs(q)),r*.55,r*.55,1,'#c4264a',r*.16);limb(-r*.8,r*.1,-r*1.25,r*.55,r*.4,r*.4,1,'#c4264a',r*.16)}
  dot(0,0,r*1.08,'#4d0d2c');dot(0,0,r,TN.do);clip(()=>g.arc(0,0,r,0,TAU),()=>{g.save();g.beginPath();g.rect(-r,-r,2*r,2*r);g.arc(-r*.2,-r*.24,r*1.02,0,TAU,true);fill('#d1264c');g.restore();oval(-r*.42,-r*.62,r*.3,r*.15,'#ff9a94',-.5)});
  box(-r*.24,r*.4,r*.48,r*.15,'#fff6e8',r*.05);box(-r*.075,r*.235,r*.15,r*.48,'#fff6e8',r*.05);
  if(kinh){box(-r*.66,-r*.34,r*.56,r*.36,'#1a1636',r*.12);box(r*.1,-r*.34,r*.56,r*.36,'#1a1636',r*.12);box(-r*.7,-r*.36,r*1.4,r*.1,'#1a1636',r*.04);line(-r*.54,-r*.1,-r*.36,-r*.27,'#7fe9ff',r*.05);line(r*.22,-r*.1,r*.4,-r*.27,'#7fe9ff',r*.05)}
  else eyes(0,-r*.2,r*.25,{gap:2.35,look,mood,shut,seed:3,bc:'#4d0d2c'});
  if(mo)for(const d of[-1,1])oval(d*r*.62,r*.1,r*.14,r*.09,'#ff9aa0');mouth(0,r*.13,r*.3,{smile,open,c:'#4d0d2c',lw:r*.07});done();g.restore()}
// hai mũi tên tua / tam giác chạy
function muiTua(x,y,s,c='#ffffff',o={}){const {dir=-1,b=0}=o;at(x,y,0,s*dir,s);for(const d of[0,1])poly([[d*44-46,-34],[d*44+4,0],[d*44-46,34]],c);done()}
function muiChay(x,y,s,c='#ffffff'){at(x,y,0,s);poly([[-24,-36],[38,0],[-24,36]],c);done()}
// CÁI ĐIỀU KHIỂN: nhan = nút tua đang lún 0..1, chay = nút chạy lún, nhiet 0..1 = vạch nhiệt
function dieuKhien(x,y,s,o={}){const {rot=0,nhan=0,chay=0,nhiet=.08,dung=0,sang=0}=o;at(x,y,rot,s);const hot=mix('#2b2350','#7a1f2a',clamp(nhiet*1.1-.2));
  box(-104,-296,216,600,'#0a071c55',70);box(-106,-306,212,600,dark(hot,.45),66);box(-106,-314,212,594,hot,66);box(-88,-298,176,562,lite(hot,.09),54);
  box(-34,-320,68,22,'#5a0f24',10);box(-26,-318,30,8,'#ff6a7a',4);dot(58,-250,17,'#e23a52');dot(54,-255,6,'#ff9aa8');for(let i=0;i<3;i++)box(-66+i*34,-258,22,14,'#0f0b26',7);
  // nút tua to
  const y0=-128+nhan*7;dot(0,-118,82,'#120d2a');if(sang||nhan)glow(0,-118,190,TN.vang,.55*max(sang,nhan));dot(0,y0+7,72,'#a86a10');dot(0,y0,72,TN.vang);dot(0,y0-4,62,lite(TN.vang,.25+.3*nhan));muiTua(4,y0-3,.92,'#3a1f12');
  // dừng và chạy
  for(const [d,k,c]of[[-1,dung,'#6fd3ff'],[1,chay,'#5fe08a']]){const yy=24+k*6;dot(d*44,32,40,'#120d2a');if(k)glow(d*44,30,110,c,.6*k);dot(d*44,yy+5,34,dark(c,.45));dot(d*44,yy,34,c);if(d<0){box(d*44-13,yy-15,9,30,'#123',2);box(d*44+4,yy-15,9,30,'#123',2)}else muiChay(d*44,yy,.46,'#12331f')}
  // vạch nhiệt sáu nấc
  box(-70,100,140,40,'#0f0b26',14);for(let i=0;i<6;i++){const on=clamp(nhiet*6-i+.02),c=['#48d6c0','#a8e05a','#ffd23d','#ff9a2e','#ff5a2e','#ffffff'][i];box(-60+i*20.5,108,16,24,mix('#2a2447',c,on),5);if(on>.5)glow(-52+i*20.5,120,26,c,.5)}
  for(let i=0;i<6;i++)dot(-44+(i%3)*44,180+floor(i/3)*44,13,'#120d2a'),dot(-44+(i%3)*44,177+floor(i/3)*44,12,'#8f86c4');path('M-94-250C-98-280-80-300-40-304L-60-296C-84-288-90-270-90-120Z','#ffffff22');done()}
// BÀN TAY cầm điều khiển, tay áo mưa vàng. nut: 'tua' | 'chay' | 'dung' | 'nghi'
function tayCam(x,y,s,o={}){const {rot=-.18,da=TN.da,ao=TN.ao,nut='tua',nhan=0,uot=1}=o;at(x,y,rot,s);
  path('M-40 330C-20 520 0 700 20 1300L520 1300C480 900 420 560 330 280Z',dark(ao,.22));path('M-40 330C-20 520 0 700 20 1300L380 1300C340 900 300 600 210 330Z',ao);for(let i=0;i<4;i++)curve(40+i*10,560+i*170,170,600+i*170,330+i*24,540+i*170,dark(ao,.3),9);
  path('M-74 330C-60 390-50 420-46 440C80 500 260 460 366 356C356 316 344 286 330 256Z',lite(ao,.28));path('M-74 330C60 392 220 360 330 256L336 276C230 384 60 414-68 352Z',dark(ao,.12));
  path('M-120 40C-160 190-130 330-30 372C100 420 250 380 300 260C330 160 300 30 220-20C120-70-80-50-120 40Z',dark(da,.16));path('M130-20C230-40 310 60 300 220C280 330 190 380 120 380Z',da);
  dieuKhien(0,0,1,{...o,rot:0,nhan});
  for(let i=0;i<4;i++){const yy=4+i*76,xx=-150+i*7;box(xx+3,yy+6,104,64,'#12082a55',32);box(xx,yy,102,63,i%2?da:lite(da,.04),31);box(xx+62,yy+13,34,36,lite(da,.42),15);curve(xx+24,yy+10,xx+18,yy+30,xx+24,yy+50,dark(da,.22),4)}
  const M={tua:[40,-84],chay:[44,30],dung:[-34,30],nghi:[96,-40]}[nut],px=M[0]+16,py=M[1]+22+(1-nhan)*-14;
  g.beginPath();g.moveTo(262,190);g.quadraticCurveTo(230,40+py*.3,px+18,py+6);pen('#12082a44',92);g.beginPath();g.moveTo(262,186);g.quadraticCurveTo(226,30+py*.3,px+14,py);pen(da,84);g.beginPath();g.moveTo(236,120);g.quadraticCurveTo(196,30+py*.3,px+22,py-16);pen(lite(da,.12),26);
  {const a=atan2(30+py*.3-py,226-px);at(px+8,py-2,a);oval(0,0,30,24,lite(da,.45));oval(5,3,22,17,lite(da,.55));done()}
  if(uot)for(let i=0;i<7;i++){const xx=120+rand(i+3)*180,yy=480+rand(i+9)*330;oval(xx,yy,9,13,'#fff7d0aa');dot(xx-3,yy-4,3,'#fff')}done()}
// LÕI BĂNG và CUỘN BĂNG
function loiBang(x,y,r,day,rot,o={}){const {c='#241a38',vien='#4d3b70',tam=TN.kem}=o,R=lerp(r*.42,r,day);dot(x,y,R,c);for(let i=1;i<8;i++){const q=lerp(r*.42,R,i/8);if(q<R)ring(x,y,q,i%2?'#3a2b57':'#2e2148',max(1.5,r*.012))}ring(x,y,R-r*.01,vien,r*.02);
  g.save();fade(.25);for(const d of[0,PI]){g.beginPath();g.moveTo(x,y);g.arc(x,y,R*.98,-1.1+d,-.72+d);g.closePath();fill('#b9a6ff')}g.restore();
  at(x,y,rot);dot(0,0,r*.4,dark(tam,.22));dot(0,0,r*.37,tam);dot(0,0,r*.2,'#1b1430');for(let i=0;i<6;i++){at(0,0,i*TAU/6);box(-r*.035,r*.13,r*.07,r*.1,tam,r*.015);box(-r*.03,r*.27,r*.06,r*.06,'#c9a878',r*.02);done()}done()}
function cuonBang(x,y,s,o={}){const {rot=0,trai=.9,phai=.15,quay=0,nhan='#ff7a6b'}=o;at(x,y,rot,s);box(-330,-186,672,392,'#07041655',26);box(-336,-200,672,392,'#1f1833',24);box(-336,-200,672,30,'#372b57',14);box(-300,-150,600,92,TN.kem,12);box(-300,-150,600,26,nhan,10);box(-300,-128,600,8,nhan);for(let i=0;i<3;i++)line(-262,-104+i*16,[120,60,160][i],-104+i*16,'#b9a68a',4);
  box(-236,-40,472,176,'#0b0818',20);clip(()=>g.roundRect(-236,-40,472,176,20),()=>{loiBang(-128,48,150,trai,quay);loiBang(128,48,150,phai,quay)});path('M-236-30Q0-60 236-30L236-6Q0-40-236-6Z','#ffffff18');for(const d of[-1,1])for(const e of[-178,170])dot(d*316,e,8,'#0b0818');done()}
// dải băng: chuỗi điểm giữa, vẽ sợi nâu bóng
function daiBang(pts,w,c='#3b2a57'){smoothPts(pts,false);pen('#0c0718',w+10);smoothPts(pts,false);pen(c,w);smoothPts(pts,false);pen('#ffffff1c',w*.24)}
// HẠT NHIỄU: năm tấm tạo sẵn, đổi tấm 9 lần mỗi giây, tương phản vừa để không chói
function tamNhieu(k){return layer('nhieu'+k,480,300,()=>{const m=g.createImageData(480,300);for(let j=0;j<300;j++)for(let i=0;i<240;i++){const h=rand(i*1.31+j*7.77+k*913.7),v=h>.62?146+34*rand(i*3.3+j+k):h>.4?112:66+30*h;for(let q=0;q<2;q++){const p=(j*480+i*2+q)*4;m.data[p]=v*.95;m.data[p+1]=v*.97;m.data[p+2]=min(255,v*1.06);m.data[p+3]=255}}g.putImageData(m,0,0)})}
function hatNhieu(x,y,w,h,o={}){const {o:co=6,a=1,fps=6,lech=0}=o,k=(floor(max(0,KZ.giuNhieu||T)*fps)+lech)%5,sw=min(480,w/co),sh=min(300,h/co),im=tamNhieu(k);g.save();fade(a);g.imageSmoothingEnabled=false;g.drawImage(im,0,0,sw,sh,x,y,w,h);const b=frac(T*.37)*h*1.3-h*.15;g.beginPath();g.rect(x,y,w,h);g.clip();box(x,y+b,w,h*.11,'#ffffff16');box(x,y+frac(T*.37+.5)*h,w,h*.05,'#00000033');g.imageSmoothingEnabled=true;g.restore()}
// hạt nhiễu màu cam đứng yên: manh mối cho cảnh lat-nhieu
const HAT_CAM=[[.13,.22],[.31,.71],[.44,.36],[.58,.83],[.66,.18],[.79,.55],[.9,.33],[.22,.52],[.71,.9],[.52,.6]];
function hatCam(x,y,w,h,co,a=1,to=1){g.save();fade(a);for(const[i,j]of HAT_CAM){const xx=x+floor(i*w/co/2)*co*2,yy=y+floor(j*h/co)*co;box(xx,yy,co*2*to,co*to,'#ff8a2a')}g.restore()}
// TIVI CŨ. ve(w,h) vẽ màn hình trong ô [0,0,w,h]
function tiviCu(x,y,s,ve,o={}){const {rot=0,ang=0}=o;at(x,y,rot,s);line(-20,-250,-150-ang*30,-440,'#8e86a8',7);line(20,-250,170+ang*30,-420,'#8e86a8',7);dot(-150-ang*30,-440,10,'#d8d2ea');dot(170+ang*30,-420,10,'#d8d2ea');oval(0,-250,70,26,'#3a2230');
  for(const d of[-1,1]){line(d*230,220,d*270,320,'#5b2d1e',24);line(d*230,220,d*270,320,'#87462c',10)}
  box(-352,-250,704,486,'#5b2417',44);box(-352,-258,704,478,'#b5532e',44);box(-352,-258,704,30,'#d9774a',20);for(let i=0;i<4;i++)curve(-340,-150+i*98,0,-168+i*98+(i%2)*26,340,-150+i*98,'#9c4426',4);
  box(-316,-220,500,394,'#2a1420',52);clip(()=>g.roundRect(-300,-206,468,366,60),()=>{g.save();g.translate(-300,-206);ve(468,366);g.restore();path('M-300-206H40L-190 160H-300Z','#ffffff14');dot(-66,-23,330,rgrad(-66,-23,200,330,'#00000000','#05020fcc'))});
  box(204,-214,126,384,'#3a1a1c',22);for(const e of[-150,-56]){dot(267,e,40,'#170c18');dot(267,e-3,34,'#e8c9a0');at(267,e-3,e*.02+.6);box(-4,-32,8,30,'#5b2417',4);done()}for(let i=0;i<6;i++)box(224,26+i*20,86,9,'#170c18',4);done()}
// THIÊN HÀ: đĩa xoắn vẽ sẵn một lần cho mỗi kiểu, rồi nghiêng và xoay
const TH_MAU=[['#fff3d0','#8fb4ff','#ff8fb8'],['#ffe3b0','#ff9a5c','#ff5f7a'],['#e9fbff','#6fe0ff','#5a7bff'],['#fff0f6','#ff86c8','#9a6bff'],['#fffbe0','#ffd257','#ff9340'],['#eafff4','#5fe6b4','#3aa0d8']];
function thTam(k){return layer('th'+k,700,700,()=>{const c=TH_MAU[k%6],tay=k%3===1?0:2+(k%2);dot(350,350,345,rgrad(350,350,0,345,alpha(c[1],.5),alpha(c[2],.2),alpha(c[2],0)));
  if(tay){for(let q=0;q<tay;q++)for(let i=0;i<90;i++){const u=i/90,a=q*TAU/tay+u*4.6,d=50+u*265;glow(350+cos(a)*d,350+sin(a)*d,60*(1-u*.5),i%3?c[1]:c[2],.16)}
    for(let q=0;q<tay;q++)for(let i=0;i<330;i++){const u=rand(i+q*991+k),a=q*TAU/tay+u*4.6+(rand(i*3+q)-.5)*.55,d=40+u*285+(rand(i*7+k)-.5)*40;g.save();fade(.9-u*.4);dot(350+cos(a)*d,350+sin(a)*d,1.4+3.2*rand(i*5)*(1-u*.4),i%5===0?c[2]:i%3?'#ffffff':c[1]);g.restore()}}
  else for(let i=0;i<520;i++){const a=rand(i+k)*TAU,d=300*pow(rand(i*3+k),1.7);g.save();fade(.85);dot(350+cos(a)*d,350+sin(a)*d*.86,1.4+2.6*rand(i*5),i%4?c[0]:c[1]);g.restore()}
  dot(350,350,105,rgrad(350,350,0,105,'#ffffff',alpha(c[0],.85),alpha(c[0],0)))})}
function thienHa(x,y,r,o={}){const {k=0,rot=0,quay=0,nghieng=.5,a=1,mat}=o;if(r<=0||a<=0)return;g.save();fade(a);g.translate(x,y);g.save();g.rotate(rot);g.scale(1,nghieng);g.rotate(quay);const s=r/345;g.scale(s,s);g.drawImage(thTam(k%6),-350,-350);g.restore();if(mat)mat(r);g.restore()}
// vệt giật của băng khi cảnh vào bằng cắt thẳng, và dấu tua ở góc
function giatBang(s,o={}){const {len=.5,dau=1,manh=1,t0=0}=o,t=s.t-t0;if(KZ.inTransition||g.canvas!==KZ.canvas)return;const k=clamp(1-t/len)*(t>=0?1:0);
  g.save();g.setTransform(1,0,0,1,0,0);if(k>0){const f=floor(max(0,s.t)*9);for(let i=0;i<7;i++){const h=18+80*rand(i*3+f),y=clamp(frac(rand(i+7)+t*1.7)*H,0,H-h),dx=(rand(i*5+f)-.5)*340*k*manh;g.drawImage(g.canvas,0,y,W,h,dx,y,W,h);if(i%3===0)box(0,y+h*.4,W,4+5*rand(f+i),'#ffffff66');if(i%3===1)box(0,y,W,h,'#29e0ff18')}}
  if(dau){const b=bump(s.t,.1,.25,1.5,1.8);if(b>0){fade(b*(frac(s.t*2.2)<.7?1:.35));at(118,104,0,1.15);box(-66,-50,132,100,'#0c081ecc',16);muiTua(6,0,.92,'#ffffff');done()}}g.restore()}
// MƯA. dir=-1 bay lên, 1 rơi xuống
function mua(o={}){const {n=90,dir=-1,c='#bff0ff',a=.55,sp=1.1,x0=-200,x1=W+200,y0=-150,y1=H+100,seed=3,day=[3,60],nghieng=-.08,t=T}=o,h=y1-y0;g.save();g.lineCap='round';for(let i=0;i<n;i++){const z=.35+.65*rand(seed+i*2.1),u=frac(rand(seed+i)+dir*t*sp*z),y=y0+u*h,x=lerp(x0,x1,rand(seed+i*3.7))+nghieng*(y-y0);g.globalAlpha=a*z;line(x,y,x+nghieng*day[1]*z,y+day[1]*z,c,day[0]*z)}g.restore()}
// giọt nước to, có thể chứa vai quần chúng
function giotNuoc(x,y,r,o={}){const {ai=0,rot=0,c='#8fe6ff',a=1}=o;at(x,y,rot,r/100);g.save();fade(a);path('M0-168C28-104 98-60 98 14C98 72 54 108 0 108C-54 108-98 72-98 14C-98-60-28-104 0-168Z',alpha(c,.38));g.restore();clip(()=>{g.moveTo(0,-168);g.bezierCurveTo(28,-104,98,-60,98,14);g.bezierCurveTo(98,72,54,108,0,108);g.bezierCurveTo(-54,108,-98,72,-98,14);g.bezierCurveTo(-98,-60,-28,-104,0,-168)},()=>{path('M-110 30Q0 70 110 20V130H-110Z',alpha(c,.45));if(ai)vqc(6,16,ai,{look:[-.2,.4],...o.v})});
  path('M0-168C28-104 98-60 98 14C98 72 54 108 0 108C-54 108-98 72-98 14C-98-60-28-104 0-168Z','#eafcff',7);path('M-70 20C-70-30-40-56-26-78','#ffffff',11);dot(-62,48,8,'#ffffff');done()}
// CHÓ: uot 1 = sũng, 0 = khô xù
function choNho(x,y,s,o={}){const {uot=0,dir=1,t=T,sp=1.5,di=1,look=[.4,.1],mood=0,smile=.5}=o,c=mix('#e9b872','#8f6242',uot),d2=dark(c,.24),w=t*sp*TAU;at(x,y+(di?abs(sin(w))*-6:0),0,s*dir,s);softShadow(0,4,130,18,.35);
  const ch=(xx,p,cc)=>{const fx=xx+(di?26*cos(w+p):0),fy=di?-max(0,sin(w+p))*18:0;limb(xx,-78,fx,fy-6,42,44,-1,cc,21);oval(fx+6,fy-5,17,10,cc)};ch(-64,PI,d2);ch(66,0,d2);
  at(-98,-108,-.5+(1-uot)*.5*sin(t*13)+uot*.9);path('M0 14C-40 6-84-20-82-66C-56-56-24-34 6-14Z',c);if(!uot)for(let i=0;i<3;i++)path(`M${-70+i*16}-${50-i*14}l-20-16l26 2z`,c);done();
  // thân: khô thì xù lông, ướt thì bẹt và nhỏ giọt
  g.beginPath();const n=30;for(let i=0;i<=n;i++){const a=i/n*TAU,k=1+(1-uot)*(i%2?.11:0)-uot*(sin(a)>0&&i%3===0?-.16:.03),px=cos(a)*112*k,py=-112+sin(a)*(54-uot*6)*k;i?g.lineTo(px,py):g.moveTo(px,py)}fill(c);oval(-14,-90,78,26,d2,.05);
  ch(-52,.4,c);ch(80,PI+.4,c);
  at(112,-164,.06*sin(t*3));dot(0,0,48,c);if(!uot)for(let i=0;i<5;i++)path(`M${-30+i*14}-38l6-22l10 18z`,c);oval(42,16,36,23,lite(c,.35));oval(72,6,12,9,'#2a1526');path(`M-34-20C-66-${uot?6:30}-64 ${uot?52:26}-40 ${uot?58:36}C-24 40-16 4-14-22Z`,d2);eye(18,-14,11,{look,mood});eye(-6,-13,10,{look,mood});if(uot>.5)curve(26,30,44,22,62,30,'#2a1526',5);else mouth(44,26,26,{smile:.9,open:.5});done();box(66,-140,18,44,'#e23a52',8);
  if(uot>.25)for(let i=0;i<9;i++)oval(-90+i*24,-62+14*sin(i*2)+8,4,9,alpha('#9fe8ff',uot));done()}
// Ô che mưa
function caiO(x,y,s,o={}){const {c='#ff5a6e',rot=0,mo=1}=o;at(x,y,rot,s);line(0,-10,0,170,'#5a4a6e',9);g.beginPath();g.arc(-14,170,14,0,PI);pen('#5a4a6e',9);const w=150*lerp(.16,1,mo),h=110*lerp(1.5,1,mo);g.beginPath();g.moveTo(-w,0);g.quadraticCurveTo(-w,-h,0,-h);g.quadraticCurveTo(w,-h,w,0);for(let i=0;i<4;i++)g.quadraticCurveTo(w-w/4-i*w/2,-24*mo,w-(i+1)*w/2,0);fill(c);g.beginPath();g.moveTo(0,-h);g.quadraticCurveTo(w*.62,-h,w*.5,-3);g.quadraticCurveTo(w*.25,-24*mo,0,0);g.closePath();fill(dark(c,.2));line(0,-h,0,-h-18,'#5a4a6e',7);done()}

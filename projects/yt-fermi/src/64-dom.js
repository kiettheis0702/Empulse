// ===== ĐOM RA LÀM CHỨNG: đồng lúa đêm, xanh lục và lam =====
KZ.enter({'mot-phan-nghin':{type:'push',dir:'left',len:.6},'lo-nhau':{type:'zoom',x:960,y:470,len:.8},'mat-trang-bang':{type:'push',dir:'up',len:.7},'cai-tran':{type:'iris',x:960,y:760,len:.7}});
const fLua=(y,o={})=>{const {n=70,h=230,c='#0f5a4a',b='#c9b45a',dx=0,seed=1}=o;for(let i=0;i<n;i++){const x=(i+rand(seed+i))*(W+300)/n-150-dx,hh=h*(.65+.6*rand(seed+i*3)),v=22*sin(T*1.1+i*.35+x*.004);g.beginPath();g.moveTo(x-7,y);g.quadraticCurveTo(x+v*.3,y-hh*.6,x+v+22,y-hh);g.quadraticCurveTo(x+v*.3+8,y-hh*.5,x+7,y);fill(i%3?c:lite(c,.14));for(let j=0;j<5;j++)oval(x+v+22+j*7,y-hh+j*13-6,9,5,b,.9)}};
function fDongQue(o={}){const {c=['#03152e','#0a3f5a','#1f8a7a'],trang=1,nui=1}=o;bg(...c);stars({seed:90,n:170});if(trang){glow(1500,220,300,'#dff6d0',.45);dot(1500,220,74,'#f6f8dc');dot(1480,204,16,'#dfe4b8');dot(1526,240,11,'#dfe4b8')}
  if(nui){hills(660,'#0a4654',{seed:31,amp:70});hills(720,'#0b5250',{seed:33,amp:40})}
  // rặng tre, nhà sàn sáng đèn, đống rơm
  for(let i=0;i<9;i++){const x=90+i*34,v=10*sin(T*.8+i);fDay([[x,800],[x+v*.3,620],[x+v+20,420-30*(i%3)]],'#0c3f3a',11);for(let j=0;j<5;j++)oval(x+v*.6+14+(j%2?26:-20),470+j*52-30*(i%3),32,7,'#0f5a48',j%2?.5:-.5)}
  poly([[1130,640],[1240,560],[1350,640]],'#07302f');box(1156,640,168,86,'#0a3a38');box(1186,662,36,40,'#ffd98a',4);box(1256,662,36,64,'#ffb84a',4);glow(1230,690,150,'#ffc96a',.4);for(let i=0;i<4;i++)box(1160+i*50,726,9,50,'#07302f');
  path('M420 800Q430 640 520 640Q610 640 622 800Z','#8a7a3a');path('M420 800Q430 640 520 640Q540 700 500 800Z','#a8964a');line(520,640,520,596,'#6b5a2a',9)}
const fDauRom=(x,y,z)=>{at(x,y,0,z);path('M-110 0Q-100-190 0-190Q100-190 112 0Z','#8a7a3a');path('M-110 0Q-100-190 0-190Q26-110-20 0Z','#b8a050');for(let i=0;i<5;i++)curve(-80+i*36,-20,-60+i*30,-90,-30+i*16,-160,'#6b5a2a',5);line(0,-190,0,-236,'#6b5a2a',9);done()};
KZ.film({
'dom-khai'(s){const ha=s.on('Đom xin kể',1.5,.35,inCubic),len=s.on('cậu thư ký',.9,.2,inOut),ve=s.hit('Đom xin kể');fDongQue();fLua(1120,{h:300,seed:4});
  // hai nửa phòng xử đổ xuống như phông sân khấu, để lộ cánh đồng
  if(ha<1)for(const d of[0,1]){g.save();if(ha>0){g.translate(d?W:0,1080);g.rotate((d?1:-1)*ha*1.5);g.translate(d?-W:0,-1080)}g.beginPath();g.rect(d?960:-700,-300,1660,1700);g.clip();camera(960,540,1.06);fToa({look:[0,.1],cuoi:.4});if(!d)fCanCan(960,690,.66,{look:[-.2,.8],bua:0,smile:.4});else fCanCan(960,690,.66,{look:[-.2,.8],bua:0,smile:.4});fBuc(960,872,.76);done();if(ha>0){line(960,-300,960,1100,'#ffc93d',14)}g.restore()}
  if(ha>.6)for(const d of[-1,1])puff(960+d*760,1060,(ha-.6)*2.4,{r:360,n:11,c:'#8fd8c0'});
  // bục nhân chứng nhỏ: Đom đặt sổ bút, bay lên
  const by=lerp(1080,1090,ha);path(`M730 ${by-210}H1190L1230 ${by+60}H690Z`,'#8a4a1c');path(`M730 ${by-210}H1190L1196 ${by-170}H724Z`,'#c9702f');box(700,by-250,520,44,'#ffc93d',14);box(700,by-250,520,14,'#ffe9a0',8);
  const sx=lerp(1010,1080,len),so=smooth((s.hit('cậu thư ký')+.1)/.4);at(sx,by-lerp(330,262,so),lerp(-.5,0,so)+.0,1);box(-90,-22,180,24,'#e8503a',6);box(-84,-30,168,14,'#fff6e0',4);line(40,-40,120,-52,'#19c3c0',10);done();
  const X=lerp(560,940,len),Y=lerp(560,520,len)-130*sin(len*PI)-40*smooth(ha);glow(X,Y+70,520*(.4+.6*ha),'#ffe04a',.5);dom(X,Y,lerp(1.5,2.1,len),{look:len<1?[.9,.1]:[.1,0],open:ve>0?talk():0,smile:.9,mood:.2,glow:.35+.6*ha,lh:ve>.2?[-96,-40+16*sin(s.t*6)]:undefined,rh:so<.9?[92,70]:ve>.2?[96,-46+16*sin(s.t*6+1)]:undefined});
  if(ha>.3)for(let i=0;i<16;i++){const k=max(0,sin(s.t*2+i*2.4)),x=W*rand(i+3),y=560+420*rand(i+8);glow(x,y,40*k*ha,'#ffe86a',.9);dot(x,y,6*k*ha,'#fffbd0')}vignette(.35,'#02101c')},
'dong-dem'(s){const tat=s.at('vừa tắt'),loe=s.at('mới lóe'),mot=s.at('mỗi con đom đóm');fDongQue();camera(lerp(900,1010,s.p),lerp(600,560,s.p),lerp(1.2,1.05,s.p));fLua(960,{h:210,seed:9,c:'#0d4f48'});
  // họ hàng xa: chớp lệch nhịp, chẳng con nào trùng con nào
  for(let i=0;i<38;i++){const k=pow(max(0,sin(s.t*1.9+i*2.399)),5),x=-60+2040*rand(i+3),y=470+430*rand(i+8)+16*sin(s.t+i);if(k>.02){glow(x,y,95*k,'#e8ff6a',.9);dot(x,y,9*k,'#fffde0')}else dot(x,y,3.5,'#07282a')}
  const A=bump(s.t,mot-.1,mot+.25,tat-.05,tat+.15),B=seg(s.t,loe-.1,loe+.2),D=(x,y,z,on,dir,hat,t0)=>{if(on>0)glow(x,y+90*z,620*on,'#ffe85a',.55);dom(x,y,z,{glow:on,shut:on<.35?1:0,look:[.7*dir,.1],smile:on>.4?.9:.05,open:on>.6?.5:0,mood:on>.4?.3:0,dir,hat,t:s.t+t0})};
  const nonla=()=>{path('M-128-92Q0-150 128-92L0-200Z','#d9b96a');path('M-128-92Q0-150 128-92Q0-122-128-92Z','#a8863a');path('M-128-92L0-200L-30-118Z','#f0d890')};const khan=()=>{path('M-88-70C-84-140 84-140 88-70Q0-110-88-70Z','#e8503a');for(let i=0;i<5;i++)dot(-52+i*26,-98-8*(i%2),6,'#fff1cf')};
  D(610,520+10*sin(s.t*2),1.7,A,1,nonla,0);D(1370,470+12*sin(s.t*1.7),1.75,B,-1,khan,3);
  // Đom nhỏ của tòa tất tả chạy giữa hai người bà con, tới nơi thì họ đã tắt
  const k=smooth((s.t-tat+.25)/(loe-tat+.1)),X=s.t<tat-.25?lerp(1050,840,smooth((s.t-mot)/(tat-mot-.3))):lerp(840,1130,k),Y=760-80*abs(sin(s.t*6));dom(X,Y,.8,{dir:s.t<tat-.25?-1:1,look:[.8,-.4],mood:.8,open:.5,glow:.6});for(let i=0;i<3;i++)line(X-(s.t<tat-.25?-1:1)*(110+i*34),Y+i*24,X-(s.t<tat-.25?-1:1)*(160+i*40),Y+i*24,'#ffffff77',6);
  done();fLua(1180,{h:330,n:46,seed:14,c:'#07383a',b:'#8a8a3a'});vignette(.35,'#02101c')},
'mot-phan-nghin'(s){const dem=s.on('vào một đêm',s.at('chưa tới')-s.at('vào một đêm')-.2,.5,x=>x),soi=s.on('chưa tới',1.1,.35,inOut),loe=s.hit('một phần nghìn giây'),k=smooth(dem);
  const sang=smooth((k-.8)/.2);bg(mix('#02101f','#1f6a8a',sang),mix('#08384f','#ff9a5a',sang),mix('#1a7a70','#ffe08a',sang));
  // vòm sao quay kéo thành vệt quanh cực trời
  g.save();fade(1-.75*sang);for(let i=0;i<90;i++){const R=90+1150*sqrt(rand(i+2)),a=rand(i+40)*TAU+k*2.6,l=.05+.5*bump(k,.02,.2,.8,1);g.beginPath();g.arc(960,980,R,a-l,a);pen(alpha(['#ffffff','#ffe9b8','#9fe8ff'][i%3],.75),2+3*rand(i+9));dot(960+cos(a)*R,980+sin(a)*R,3+3*rand(i+5),'#fff')}g.restore();
  const tc=Math.PI*(1.06-1.12*k),mx=960+800*cos(tc),my=900-720*sin(tc);
  // vệt cung của cả đêm: Ngân Hà từ bé tới già
  g.beginPath();g.arc(960,900,0,0,.01);for(let i=0;i<=80;i++){const a=PI*(1.06-1.12*i/80);if(i/80<=k)dot(960+800*cos(a),900-720*sin(a),i%10?4:11,'#ffe98a')}
  if(soi<1){for(const [q,r] of[[.1,120],[.42,210],[.76,270]]){const h=outBack(clamp((k-q)/.08));if(h>0){const a=PI*(1.06-1.12*q);fNganHa(960+800*cos(a),900-720*sin(a),r*h,{sq:.7,tilt:-.3,rot:s.t*.2,c:['#3a8bff','#ffb0c8','#fff0b0'],key:'nh11'})}}glow(mx,my,300,'#f6ffd8',.6);dot(mx,my,96,'#f6f8dc');dot(mx-40,my+34,17,'#dfe4b8');dot(mx+46,my-40,13,'#dfe4b8');mouth(mx,my+26,34,{smile:.6});eyes(mx,my-8,17,{gap:3,shut:sang>.6?0:.0,look:[.6,.2]})}
  hills(860,mix('#07303a','#2a6a4a',sang),{seed:31,amp:50});path('M-100 900Q900 850 2020 910V1200H-100Z',mix('#062a2c','#3a8a4a',sang));
  // nhà, người ngủ gật dưới hiên với đồng hồ quả lắc
  if(soi<1){fDauRom(330,960,1.1);fDauRom(1640,950,.8);at(960,950,0,1.5);poly([[-230,-170],[0,-330],[230,-170]],'#7a3a1c');poly([[-230,-170],[0,-330],[-30,-170]],'#a8571c');box(-180,-170,360,170,'#c9905a');box(-150,-130,90,130,'#5a2f14',5);box(60,-130,90,80,'#ffd98a',5);line(105,-130,105,-50,'#7a3a1c',6);line(60,-90,150,-90,'#7a3a1c',6);dot(0,-216,40,'#fff6e0');ring(0,-216,40,'#ffc93d',8);line(0,-216,24*sin(k*TAU*5),-216-24*cos(k*TAU*5),'#1c1433',6);line(0,-216,15*sin(k*TAU*.8),-216-15*cos(k*TAU*.8),'#1c1433',8);done()}
  fLua(1120,{h:200,n:60,seed:5,c:mix('#08403a','#4fa83a',sang),b:mix('#8a8a3a','#ffd35c',sang)});
  // kính lúp soi đúng khoảnh khắc cuối đêm
  if(soi>0){const R=430,z=outBack(soi),X=960,Y=470;at(X,Y,0,z);dot(10,14,R+34,'#02101f66');dot(0,0,R+30,'#ffc93d');dot(0,0,R,'#02101f');clip(()=>g.arc(0,0,R,0,TAU),()=>{box(-R,-R,2*R,2*R,vgrad(-R,R,'#03152e','#0a3f5a'));const fl=loe>-.05?exp(-max(0,loe)*1.2):0;for(let i=0;i<9;i++){const x=-400+i*100;line(x,190,x,i%4?230:260,'#8fe8ff',i%4?5:9)}line(-420,190,420,190,'#8fe8ff',7);glow(0,-20,420*(.35+.65*fl),'#fff6a0',.35+.6*fl);const q=loe>-.05?1:.5;at(0,20,0,.92);earth(0,0,118,{spin:.1+s.t*.03,atmo:'#ffe98a'});eyes(4,-6,26,{gap:2.8,look:[0,-.8]});mouth(4,48,40,{open:.4,smile:.7});at(0,-112,.12*sin(s.t*4));line(0,0,0,-46,'#dfe6ff',11);path('M-86-108Q0 14 86-108Q0-74-86-108Z','#dfe6ff');oval(0,-108,86,20,'#ffffff');line(0,-100,0,-150,'#dfe6ff',6);dot(0,-154,10,'#ff4f8f');done();for(let i=0;i<3;i++){const u=frac(s.t*.7+i/3);ring(0,-262,40+u*160,alpha('#8fffe0',.9*(1-u)),8,-2.5,-.6)}done()});ring(0,0,R+15,'#fff0b0',5,3.4,5);done();shock(960,470,loe,{r:900,c:'#fff6c0',w:46});tag(960,975,'< 1/1.000 giây',{p:s.on('một phần nghìn',.45),size:84,b:'#0a4a5a',pad:40})}
  vignette(.3,'#02101c')},
'lo-nhau'(s){const sg=s.at('sáng lên'),tt=s.at('rồi tắt'),ch=s.at('chưa từng'),a=bump(s.t,.05,.5,tt-.05,tt+.5),b=seg(s.t,ch-.1,ch+.6)*(1-seg(s.t,s.d-1.1,s.d-.5)),lui=smooth((s.t-ch)/2.5);
  bg('#010b14','#052a35','#0a4a4a');nebula(['#0f5a6a','#0a3f5a','#1f6a4a'],{seed:23,a:.45});stars({seed:95,n:120,a:.6});
  // hàng nghìn ngọn đèn khác chớp rồi tắt, không cái nào cùng lúc
  for(let i=0;i<60;i++){const k=pow(max(0,sin(s.t*1.5+i*2.399)),9)*smooth(s.t/2),x=W*rand(i+5),y=H*rand(i+15);if(k>.03){glow(x,y,60*k,i%2?'#ffd96a':'#7dffe0',.8);dot(x,y,6*k,'#fff')}}
  camera(lerp(780,960,lui),540,lerp(1.28,1,lui));
  const HT=(x,y,r,d,on,c1,c2,win,seed)=>{glow(x,y,r*1.7,win,.5*on);const goc=d>0?-.35:PI+.35;
    // thành phố mọc ở rìa hướng về nhau
    for(let i=-5;i<=5;i++){const an=goc+i*.125,h=r*(.22+.3*rand(seed+i+9));at(x+cos(an)*r*.97,y+sin(an)*r*.97,an+PI/2);box(-r*.055,-h,r*.11,h+12,mix('#06202a',c2,.25+.5*on),4);for(let j=0;j<h/18-1;j++)for(const e of[-1,1])if(rand(seed+i*7+j*3+e)<.8){const lit=on*2.2-rand(seed+i+j*5)>.4;box(e*r*.026-4,-h+10+j*18,8,10,lit?win:'#04141c',2)}if(i%3===0){line(0,-h,0,-h-24,'#0a2a35',4);if(on>.5)dot(0,-h-26,6,'#ff4f5e')}done()}
    sphere(x,y,r,mix('#0a2a35',c1,.22+.7*on),{ang:d>0?-2.6:-.6,draw(R){for(let i=0;i<8;i++){const q=rand(seed+i)*TAU,w=R*.8*rand(seed+i+5);blob(cos(q)*w,sin(q)*w,R*(.13+.15*rand(i)),mix('#06202a',c2,.25+.6*on),{seed:i,t:0});if(on>0)for(let j=0;j<4;j++)dot(cos(q)*w+30*rand(j+i),sin(q)*w+26*rand(j+i+4),5*on,win)}}});
    eyes(x+d*r*.2,y-r*.08,r*.15,{gap:2.7,look:[d*.9,-.1],mood:on>.5?.2:.8,shut:on<.12?1:undefined,seed});mouth(x+d*r*.2,y+r*.26,r*.3,{smile:on>.5?.9:-.3,open:on>.6?.5:0});
    // vẫy đèn về phía bên kia
    const hx=x+d*r*1.42,hy=y-r*.5+(on>.3?46*sin(s.t*8):60);limb(x+d*r*.86,y+r*.35,on>.15?hx:x+d*r*1.1,on>.15?hy:y+r*.8,r*.5,r*.5,d>0?1:-1,mix('#0a2a35',c1,.3+.6*on),r*.14);if(on>.15){glow(hx,hy-30,210*on,win,.9);box(hx-24,hy-66,48,60,'#7a4a14',8);box(hx-17,hy-58,34,44,win,5)}};
  HT(400,640,290,1,a,'#e8703a','#ffb04a','#ffe08a',3);HT(1520,430,270,-1,b,'#1f9a9a','#6fe8d0','#c8fff0',21);
  // tia đèn đi được nửa đường thì chỉ còn bóng tối
  if(a>.2){g.save();fade(.32*a);poly([[830,470],[1330,250],[1330,560]],hgrad(830,1330,'#ffe08a',alpha('#ffe08a',0)));g.restore()}if(b>.2){g.save();fade(.32*b);poly([[1110,340],[600,240],[600,640]],hgrad(1110,600,'#c8fff0',alpha('#c8fff0',0)));g.restore()}
  if(b>.1&&a<.1)for(let i=0;i<3;i++)smoke(560+i*40,450-i*20,{n:4,h:130,w:14,c:'#3a5a60'});
  done();vignette(.45,'#01060c')},
'mat-trang-bang'(s){const mo=s.on('Ơ-rô-pa',.55,.1,outBack),rot=s.on('có lẽ giấu',1,.1,inOut),day=s.on('gấp đôi',1.8,.9,x=>x);
  bg('#ffd9a0','#ff9f5f','#e0603f');for(let i=0;i<8;i++){const y=-40+i*150;path(`M-100 ${y}Q960 ${y+90+30*sin(s.t*.4+i)} 2020 ${y}V${y+90}Q960 ${y+190+30*sin(s.t*.4+i)}-100 ${y+90}Z`,['#ffe9c0','#f2a066','#fff1d8','#e8805a'][i%4])}g.save();fade(.9);oval(1580,840,310,130,'#c2483a');oval(1580,840,230,90,'#e8705a');oval(1560,825,130,46,'#ffb08a');g.restore();
  camera(960,lerp(520,560,rot),lerp(1.12,1,rot));
  const X=960,Y=lerp(500,330,rot),R=lerp(310,225,rot),g2=mo*.42;glow(X,Y,R*1.8,'#ffffff',.45);
  // bên trong: đại dương xanh, lõi đá
  if(mo>0){dot(X,Y,R*.94,'#0f6fc8');dot(X-R*.05,Y-R*.06,R*.86,'#2fa8f0');for(let i=0;i<5;i++)fish(X-R*.6+((i*97+s.t*60)%(R*1.2)),Y-R*.4+i*R*.18,.26,{c:['#ffd35c','#ff8a7a'][i%2],f:'#fff',seed:i});dot(X,Y,R*.42,'#8a4a3a');dot(X-R*.05,Y-R*.06,R*.36,'#b8653f');glow(X,Y+R*.1,R*.4,'#ffb04a',.5)}
  for(const d of[-1,1]){at(X+d*R*g2*1.5,Y+R*g2*.2,d*g2*.9);g.beginPath();g.moveTo(0,-R);for(let i=1;i<9;i++)g.lineTo((i%2?16:-16)*R/260,-R+i*R*2/9);g.lineTo(0,R);g.arc(0,0,R,PI/2,-PI/2,d>0);g.closePath();g.save();g.clip();dot(0,0,R,'#cfe6f2');dot(-R*.12,-R*.14,R*.9,'#f4fbff');for(let i=0;i<9;i++){const q=rand(i+3)*TAU,w=R*.8*sqrt(rand(i+12));oval(cos(q)*w,sin(q)*w,R*(.1+.14*rand(i)),R*.05,'#d8c0b0',rand(i)*3)}for(let i=0;i<17;i++){const a=rand(i*3+1)*TAU,b=a+PI*(.6+.7*rand(i+20)),m=(rand(i+9)-.5)*R*1.1;curve(cos(a)*R,sin(a)*R,m,(rand(i+31)-.5)*R*1.1,cos(b)*R,sin(b)*R,i%3?'#b8603f':'#dc9a78',(i%4?5:11)*R/260)}g.restore();if(mo>.05){g.beginPath();g.moveTo(0,-R);for(let i=1;i<9;i++)g.lineTo((i%2?16:-16)*R/260,-R+i*R*2/9);g.lineTo(0,R);pen('#ffffff',16)}done()}
  if(mo<.4){eyes(X,Y-10,42,{gap:2.9,look:[.4*sin(s.t),.1]});mouth(X,Y+90,60,{smile:.7})}burst(X,Y,s.hit('Ơ-rô-pa')+.05,{r:560,n:30,c:['#fff','#c8ecff','#6fc8ff']});
  // rót: Trái Đất vắt được một ly, Ơ-rô-pa rót đầy hai ly
  const ly=(x,y,k,c)=>{path(`M${x-120} ${y-260}H${x+120}L${x+92} ${y}H${x-92}Z`,'#ffffff44');if(k>0){const h=232*k,w=lerp(94,118,k);g.beginPath();g.moveTo(x-94,y-10);g.lineTo(x-w,y-10-h);for(let i=0;i<=8;i++)g.lineTo(x-w+i*w/4,y-10-h+6*sin(s.t*5+i));g.lineTo(x+94,y-10);g.closePath();fill(vgrad(y-h,y,'#5fd0ff','#0f6fc8'));fish(x+30*sin(s.t*1.3+x),y-h*.45,.3*min(1,k*2),{c,f:'#fff',seed:x})}path(`M${x-120} ${y-260}H${x+120}L${x+92} ${y}H${x-92}Z`,'#ffffff',9);line(x-84,y-226,x-66,y-60,'#ffffffaa',11)};
  if(rot>0){const y=925+300*(1-rot);box(-100,y,2200,300,'#8a3a2a');box(-100,y,2200,20,'#ffe0b0');const k1=clamp(day*2.6),k2=clamp(day*2.2-.35),k3=clamp(day*2.2-1);
    ly(560,y,k1*.98,'#ff8a3d');ly(1190,y,k2*.98,'#ffd35c');ly(1480,y,k3*.98,'#ff9ac0');
    const ex=350,ey=y-420;if(k1>0&&k1<1)fDay([[ex+130,ey+60],[ex+200,ey+100],[560,y-200]],'#3fb8f8',30);const vat=k1>0&&k1<1?.12*sin(s.t*24):0;at(ex,ey,.25+vat,1-.12*k1,1+.05*k1);earth(0,0,140,{spin:.1,atmo:null,sea:mix('#1f7fe0','#c9a06a',k1)});eyes(8,-14,28,{gap:2.8,look:[.9,.5],mood:k1>.8?1:.2});mouth(8,40,40,{smile:k1>.8?-.5:.4,open:.3});done();
    for(const [x,k,q] of[[1190,k2,-1],[1480,k3,1]])if(k>0&&k<1)fDay([[X+q*30+60,Y+R*.8],[lerp(X,x,.7),Y+R+60],[x,y-240]],'#3fb8f8',36)}
  done();tag(1335,1010,'≈ 2 lần',{p:s.on('mọi biển',.45),size:76,b:'#0f4f9a',pad:36});vignette(.18,'#7a1f1f')},
'cai-tran'(s){const cham=s.hit('cái trần'),len=s.on('Không sao',2.2,.1,inOut),ngo=s.on('ngước nhìn',.6,.2);
  // cột cảnh cao: đáy nước y 2300, trần băng y 1100–1700, trời sao phía trên
  const cy=lerp(lerp(2140,2030,smooth(s.t/2)),1330,len),z=lerp(1.12,.52,len);bg('#021a24');camera(960,cy,z);
  box(-1200,-900,4400,2060,vgrad(-900,1160,'#050a30','#122a7a','#2f6fc0'));for(let i=0;i<230;i++){const k=.4+.6*sin(s.t*2+i)**2;g.save();fade(k);i%9?dot(-1000+3900*rand(i),-100+1200*rand(i+40),3+5*rand(i+7),'#fff'):spark(-1000+3900*rand(i),-100+1200*rand(i+40),30,'#fff6c8');g.restore()}fNganHa(860,640,1050,{sq:.34,tilt:-.3,rot:s.t*.04,c:['#5a7bff','#ffb0a0','#fff0b0'],key:'nh12'});fHanhTinh('khi',2130,640,300,{atmo:'#ffb06a',seed:3});for(let i=0;i<3;i++){const k=frac(s.t*.4+i*.36);g.save();fade(sin(k*PI));at(200+1500*k,60+i*160+300*k,.35);box(-170,-4,170,8,'#ffffffaa',4);dot(0,0,9,'#fff');done();g.restore()}
  // nước
  box(-1200,1640,4400,1700,vgrad(1640,2500,'#0f7a8a','#064a5a','#02222c'));for(let i=-3;i<12;i++){const x=-100+i*270,h=150+190*rand(i+3),y=2620;path(`M${x-50} ${y}V${y-h+44}Q${x-50} ${y-h-20} ${x} ${y-h-36}Q${x+50} ${y-h-20} ${x+50} ${y-h+44}V${y}Z`,i%2?'#0a4f5a':'#0d6068');for(let j=0;j<h/46-1;j++)for(const d of[-1,1])dot(x+d*19,y-h+48+j*44,9,(i+j)%3?'#8fffd0':'#ffd35c');glow(x,y-h-36,70,'#8fffd0',.5)}
  // vỏ băng dày nhiều lớp
  g.beginPath();g.moveTo(-1200,1120);for(let x=-1200;x<=3200;x+=80)g.lineTo(x,1120+16*sin(x*.01));for(let x=3200;x>=-1200;x-=60)g.lineTo(x,1700+30*sin(x*.007)+(floor(x/60)%2?36:0));g.closePath();fill(vgrad(1110,1740,'#ffffff','#b8ecf8','#4fb0d0'));for(let i=0;i<4;i++)curve(-1200,1240+i*110,900,1200+i*120+40*rand(i),3200,1250+i*110,'#ffffff77',12);for(let i=0;i<16;i++){const x=-500+i*190;poly([[x,1180],[x+40,1300],[x-10,1440],[x+46,1640],[x+6,1640],[x-40,1440],[x+6,1300]],'#ffffff55')}
  // bạch tuộc con đội mũ giấy có kính viễn vọng, bơi lên và cộc đầu
  const nhay=cham>-.35?(cham<0?inCubic((cham+.35)/.35):1-.22*bump(cham,0,.12,.3,.7)):0,by=lerp(2170,2020,nhay),va=cham>0?exp(-cham*4):0;at(960,by,.06*sin(s.t*2),1+.14*va,1-.16*va);g.save();g.translate(0,0);fBachTuoc(0,0,.92,{c:'#ff8a6a',kinh:0,rau:0,look:[0,-1],mood:cham>.3?.9:.3,smile:cham>.2?-.5:.7,open:cham>0&&cham<.6?.8:ngo*.3,tay:[[-300,lerp(60,-300,smooth(cham*2))],[-260,220],[260,220],[300,lerp(60,-300,smooth(cham*2))],[-180,300],[180,300],[-60,330],[70,330]]});g.restore();done();
  if(cham>0){shock(960,1712,cham,{r:420,c:'#ffffff',w:30});for(let i=0;i<9;i++)rock(960+(i-4)*66,1740+cham*cham*240*(.6+rand(i)),12+10*rand(i+3),{c:'#c8f0fa',seed:i,rot:cham*3})}
  for(const [x,i] of[[430,1],[1500,2]]){fBachTuoc(x,2260+20*sin(s.t*1.4+i),.5,{c:i>1?'#ffd35c':'#7ad7a0',kinh:0,rau:0,look:[0,-1],smile:.2,mood:.4})}
  g.save();g.translate(0,1700);bubbles(18,{c:'#c8fff0',a:.6});g.restore();done();vignette(.35,'#011017')},
});

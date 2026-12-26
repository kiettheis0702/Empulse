// ===== A. NGÀY 70: phòng đèn, vòng tròn, sổ trực, con mèo =====
KZ.enter({'vong-but':{type:'flash',len:.5,c:'#fff3c9'},'khong-tat':{type:'zoom',x:820,y:372,len:.8},'so-truc':{type:'wipe',dir:'left',len:.7},'con-meo':{type:'push',dir:'up',len:.6}});
const TY70=.66;                                          // ngày 70: đường kính biểu kiến còn 1/1,525
// thước kẹp gỗ: bản lề (x,y), hai mũi chạm hai mép (x1,y1) (x2,y2)
function thuocKep(x,y,x1,y1,x2,y2){for(const[X,Y,c,d]of[[x1,y1,'#e8a04a',-1],[x2,y2,'#c9752f',1]]){const mx=(x+X)/2+d*46,my=(y+Y)/2+20;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,X,Y);pen('#5a2348',26);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,X,Y);pen(c,16);dot(X,Y,8,'#fff3d6')}dot(x,y,22,'#5a2348');dot(x,y,14,'#ffd34d')}
function gac70(x,y,s,o={}){nguoi('gac',x,y,s,o)}
// phòng dưới: sàn gỗ, tường mận, cửa sổ tròn, bàn, móc áo; chỗ mèo nằm ở (MEO.x, MEO.y)
const MEO={x:1130,y:884};
function phongDuoi(o={}){const {troi=NGOAI.n70,ngay=null,am=.55,ho=0,sR=46,ban=1}=o,k=['#3a1740','#6b2a55','#8f3d5e','#d9705a'];bg('#6b2a55');box(-300,-300,W+600,1180,vgrad(0,880,'#4d1f4c','#7a3158'));for(let i=0;i<15;i++){box(-60+i*140,-100,6,980,'#3a174066');if(i%2)box(-54+i*140,-100,134,980,'#ffffff07')}
  // cửa sổ tròn
  const X=560,Y=330;dot(X+8,Y+12,212,'#2c1238');dot(X,Y,206,k[3]);dot(X,Y,184,k[1]);clip(()=>g.arc(X,Y,172,0,TAU),()=>{if(ngay)ngay();else{g.save();g.translate(X-560,0);box(200,100,800,500,vgrad(150,500,troi[0],troi[1],troi[2]));glow(X+40,Y-20,260,troi[2],.7);dot(X+40,Y-20,sR,'#fff3b0');box(200,430,800,300,troi[3]);for(let i=0;i<6;i++)box(380+frac(rand(i)+T*.02)*380,445+i*11,60,4,troi[5],2);g.restore()}});box(X-8,Y-176,16,352,k[3]);box(X-176,Y-8,352,16,k[3]);ring(X,Y,195,'#ffa77a',6,-2.8,-1.2);
  // kệ + móc áo + đồ
  box(860,250,470,20,k[3]);box(860,250,470,6,'#ffa77a');for(const[a,h,c]of[[880,92,'#19a7a0'],[912,112,'#ffc12e'],[944,84,'#e4483f'],[974,104,'#fff3df'],[1006,96,'#7a4fd0']]){box(a,250-h,28,h,c,3);box(a+19,250-h,9,h,dark(c,.22),3);box(a+4,250-h+14,20,5,'#ffffff88')}thapNhoTrang(1130,250,.34);path('M1220 250V186H1290V250Z','#22c0b4');dot(1255,178,30,'#2f9e6a');dot(1232,164,20,'#3fbf80');dot(1280,160,22,'#258a5a');
  // đường ống chạy lên tường (gợi ý sớm, không nói)
  box(1518,-60,34,944,'#a8492f');box(1518,-60,11,944,'#e0785a');for(const y of[120,470,790]){box(1508,y,54,26,'#7a2f34',6);box(1508,y,54,8,'#ff9a6a',4)}dot(1535,320,40,'#7a2f34');dot(1535,320,31,'#fff4dc');line(1535,320,1535+22*cos(-1+.1*sin(T*3)),320+22*sin(-1+.1*sin(T*3)),'#c9304a',5);
  box(-300,836,W+600,48,k[0]);box(-300,836,W+600,9,k[2]);
  // sàn phối cảnh
  sanGo(884);
  // ô ván khác màu nơi mèo nằm
  if(ho>=0){poly([[MEO.x-236,900],[MEO.x+236,900],[MEO.x+290,1006],[MEO.x-290,1006]],mix('#c9633f','#ffb04a',ho));for(let i=1;i<3;i++)line(MEO.x-236-54*i/3,900+106*i/3,MEO.x+236+54*i/3,900+106*i/3,'#7a2f34',4);for(const q of[-1,1])for(const yy of[916,988])dot(MEO.x+q*(222+54*(yy-900)/106),yy,6,'#5a2348')}
  if(ho>0){glow(MEO.x,960,520,'#ff9a2e',.7*ho);for(let i=0;i<4;i++)line(MEO.x-236-54*i/3,900+106*i/3,MEO.x+236+54*i/3,900+106*i/3,alpha('#fff0a0',ho),7)}
  if(am)glow(960,-60,1000,'#ffb04a',am*.6)}
function thapNhoTrang(x,y,k){at(x,y);thapNho(k,0);done()}
KZ.film({
'do-mat-troi'(s){const n=s.on('smaller',.75,.25,elastic),k=s.on('It is day',1.3,.35,inOut),h=s.on('more than half',.7,.2),R=VONG.r*lerp(.965,TY70,clamp(n,0,1.15));
  camera(lerp(850,960,k),lerp(410,540,k),lerp(1.95,1,k)*(1+.02*s.p));
  phongDen(()=>{troiNgoai(mixN(NGOAI.n0,NGOAI.n70,clamp(n)),{R,face:0});},{den:0});
  // phần đã mất: vành mờ giữa vòng và mép Mặt Trời
  if(h>0){g.save();fade(.6*h*(.75+.25*sin(s.t*5)));g.beginPath();g.arc(VONG.x,VONG.y,VONG.r-8,0,TAU);g.arc(VONG.x,VONG.y,R+6,0,TAU,true);fill('#3a2a7acc');g.restore();vongBut(1)}
  const hx=VONG.x-20,hy=VONG.y+300;const cam=()=>{};
  gac70(515,1215,1.75,{look:h>0?[.3,.1]:[.75,-.9],mood:n>.5?.9:.2,smile:n>.5?-.35:.2,open:n>.5&&n<1.4?bump(s.hit('smaller'),0,.2,.9,1.3)*.5:0,ng:-.12+.03*sin(s.t*2),rh:[(hx-515)/1.75,(hy-1215)/1.75],lh:[-96,-150+6*sin(s.t*2)]});
  thuocKep(hx,hy,VONG.x-R,VONG.y,VONG.x+R,VONG.y);done();theNgay('DAY 70','13°C',s.on('day seventy',.5,.2));vignette(.28)},
'vong-but'(s){const d=s.on('drew a circle',max(1.7,s.at('fitted perfectly')-s.at('drew a circle')-.35),.1,x=>lerp(x,smooth(x),.5)),n=s.on('Now look',.45,.2,inOut),fit=s.hit('fitted perfectly'),z=lerp(1.35,1.55,outCubic(s.t/4));
  const R=lerp(VONG.r*.955,VONG.r*TY70,n),P=mixN(NGOAI.n0,NGOAI.n70,n);camera(lerp(850,830,n),lerp(440,385,n),lerp(z,2.15,n)+.05*seg(s.t,s.d-1.6,s.d));
  phongDen(()=>{troiNgoai(P,{R,face:0});},{vong:0,den:0});
  const e=vongBut(d);if(n<1&&d<1.01&&s.t>.1){const X=e?e[0]:VONG.x+cos(-PI*.62)*VONG.r,Y=e?e[1]:VONG.y+sin(-PI*.62)*VONG.r,di=n*500;const px=lerp(X,X+200,seg(fit,-.3,.2)),py=lerp(Y,Y+260,seg(fit,-.3,.2))+di;
    // bàn tay cầm bút sáp, cánh tay áo vàng vào từ góc dưới trái
    g.save();line(px-300,py+520,px-46,py+92,'#e8901a',128);line(px-312,py+508,px-66,py+92,'#ffc12e',86);line(px-84,py+150,px-24,py+66,'#fff3d6',104);at(px,py,.5);box(-12,-4,24,150,'#e4483f',8);box(-12,-4,9,150,'#ff8a6a',6);path('M-12 2L0-20L12 2Z','#ffffff');done();dot(px+4,py+74,46,'#f7b48a');for(let i=0;i<4;i++)oval(px+26-i*3,py+44+i*22,26,13,i%2?'#eda177':'#f7b48a',-.25);oval(px-26,py+46,15,34,'#f7b48a',.7);g.restore()}
  if(fit>0&&n<.3)for(let i=0;i<10;i++){const a=i/10*TAU,k=outCubic(fit/.5),r=VONG.r+24+60*k;g.save();fade(1-fit/.7);line(VONG.x+cos(a)*r,VONG.y+sin(a)*r,VONG.x+cos(a)*(r+30),VONG.y+sin(a)*(r+30),'#ffffff',9);g.restore()}
  if(n>.6){const q=(n-.6)/.4,a=.5+.5*sin(s.t*4);for(const D of[-1,1]){const x0=VONG.x+D*(VONG.r-12),x1=VONG.x+D*(R+10);g.save();fade(q);arrow(x0,VONG.y+D*0,lerp(x0,x1,.75+.25*a),VONG.y,'#ffffff',9);g.restore()}}done();vignette(.22)},
'khong-tat'(s){const w=s.on('We are the ones',1.2,.35,inOut),f=s.hit('leaving'),dy=s.on('not dying',.4,.2),sh=s.on('not shrinking',.4,.2);vuTru(VU.dem,{dx:lerp(0,900,w)+s.t*14,seed:4});
  // quỹ đạo cũ chấm chấm quanh Mặt Trời
  const X=lerp(760,330,w),Y=lerp(520,430,w),R=lerp(255,120,w);g.save();fade(.6);g.setLineDash([6,26]);g.beginPath();g.ellipse(X,Y,R*3.1,R*1.15,-.1,0,TAU);pen('#ffd98a',6);g.restore();
  const b=1+.05*sin(s.t*3);const l=[X-R*1.42,Y+R*(.1-.5*dy)],r=[X+R*1.42,Y+R*(.2-.8*sh)-20*sin(s.t*7)*sh];matTroi(X,Y,R*b,{look:w>.4?[.9,.3]:[.35,.1],smile:lerp(.9,.15,w),mood:w>.5?.8:0,open:s.t<2?talk(s.t)*.6:0});
  tay2(X-R*.93,Y+R*.3,l[0],l[1],'#ff9a1f',R*.09,1);tay2(X+R*.93,Y+R*.3,r[0]+(w>.5?R*.1:0),r[1],'#ff9a1f',R*.09,-1);if(dy>0&&w<.5){at(l[0],l[1]-R*.08,-.1);dot(0,0,R*.13,'#ffb347');line(0,0,0,-R*.24,'#ffb347',R*.09);done()}
  const ex=lerp(2150,1290,outCubic(w)),ey=lerp(900,650,outCubic(w))+(f>0?outCubic(f/2.2)*26:0),er=lerp(60,330,outCubic(w))*(1+.03*max(0,f));if(w>0){g.save();g.setLineDash([4,30]);curve(X+R*3,Y+30,ex-500,ey-120,ex,ey,'#8fe0ff99',9);g.restore();for(let i=0;i<7;i++){const k=frac(i/7+s.t*.7);g.save();fade(.5*(1-k));line(ex-er*.9-k*500,ey-er*.5+i*er*.17,ex-er*1.1-k*500-130,ey-er*.53+i*er*.17-26,'#bfeaff',7);g.restore()}cau(ex,ey,er,{lon:-.35+s.t*.05,hd:1,ang:-2.75,nghieng:.2,may:1})}vignette(.3)},
'so-truc'(s){const L=s.on('Every entry',.8,.55,inOut),d=s.on('has a day',.5,.1),n=s.on('a temperature',.5,.1),av=s.on('Today the whole',.6,.2);
  if(L<1){const P=NGOAI.n70,K=1+.12*s.t/4;camera(960,540,K);bg(P[0]);box(-300,-300,W+600,1100,vgrad(-60,760,P[0],P[1],P[2]));matTroi(1500,430,78,{face:0,gai:0});for(let i=0;i<5;i++)cloud([260,1130,1760,820,40][i]+s.t*9*(1+i%3),[330,170,235,90,120][i],.7+.5*rand(i),i%2?'#e7a9b0':'#f5c4a8',{b:'#c98aa8'});peaks(770,'#6a5fae',{n:7,h:190,seed:6,snow:'#ffe6d6'});bien(760,[P[3],P[4],'#26306e',P[5]],{nang:[1500,'#ffe0a0',.8]});
    vachDa(520,850,1.12,{});hoiNuoc(1040,1010,{h:330,w:36,t:s.t});haiDang(440,848,.96,{den:0});nguoiTi(440+64,848-570*.96,.27,s);leafy(1890,1130,1.1,-.5,{a:'#2a1c52',b:'#54408a'});done()}
  if(L>0){g.save();g.translate(0,(1-L)*1100);banLam();const e=soMo(900,560,1.18,{viet:clamp((s.t-s.at('Every entry')-.2)/(s.d-s.at('Every entry')-.8)),rot:-.035});at(900,560,-.035,1.18);g.save();fade(d);text(230,-212,'DAY 70',74*lerp(1.5,1,d),{c:'#c9304a',w:900});g.restore();g.save();fade(n);text(230,-134,'13°C',58*lerp(1.5,1,n),{c:'#1f6fae',w:900});g.restore();done();
    if(av>0){const X=1650,Y=330;g.save();const q=outBack(av);at(X,Y,.05,q);box(-150,-150,316,316,'#1b0b3a44',20);box(-156,-160,312,312,'#fff4dc',14);clip(()=>g.rect(-138,-142,276,250),()=>{box(-138,-142,276,250,'#2a1f74');cau(0,-14,96,{hd:0,lon:s.t*.35,ang:-2.3,atmo:null})});box(-30,-186,60,40,'#ffc12e99');done();g.restore()}
    // bàn tay viết
    const hx=e[0]+16,hy=e[1];g.save();g.translate(hx,hy);g.rotate(.03*sin(s.t*13));line(360,560,96,150,'#e8901a',150);line(330,560,84,152,'#ffc12e',104);line(120,186,76,118,'#fff3d6',112);line(-2,-2,118,-90,'#1b0b3a',20);line(-2,-2,118,-90,'#19a7a0',14);line(0,0,18,-14,'#ffd34d',14);dot(62,76,58,'#f7b48a');for(let i=0;i<4;i++)oval(28+i*8,18+i*24,34,15,i%2?'#eda177':'#f7b48a',.35);oval(58,14,18,40,'#f7b48a',.9);g.restore();g.restore()}
  vignette(.28)},
'gui-ban'(s){const a=s.on('The sea',.5,.25),b=s.on('The sky',.5,.25),c=s.on('And one thing',.9,.2,inOut),mo=s.on('read carefully',.4,.3);
  // người gác chỉ tay thẳng vào người xem
  camera(960,lerp(560,520,s.p),1.08);phongDen(()=>troiNgoai(NGOAI.n70,{R:VONG.r*TY70}),{den:.0});done();
  nguoi('gac',960,1330,2.35,{look:[.15,.05],mood:.0,smile:.1,open:talk(s.t,s.t<2.9?.8:.2),ng:.05*sin(s.t*1.6),rh:[lerp(96,60,mo),lerp(-150,-214,mo)],lh:[-112,-120]});
  // ba ô điềm báo
  const P=(i,k,ve)=>{if(k<=0)return;const w=W/3;g.save();g.translate(0,(1-outCubic(k))*(i%2?-H:H));clip(()=>poly2([[i*w+(i?46:-80),0],[(i+1)*w+(i<2?46:80),0],[(i+1)*w-(i<2?46:-80),H],[i*w-(i?46:80),H]]),()=>{g.save();g.translate((i+.5)*w,0);ve();g.restore()});if(i)line(i*w+46,-10,i*w-46,H+10,'#fff4dc',14);g.restore()};
  P(0,a,()=>{const h=s.hit('is going to close'),k=seg(h,-.2,1.5);box(-500,-10,1000,H+20,vgrad(0,560,'#7f8fe0','#ffd0b0'));matTroi(120,250,54,{face:0,gai:0});g.save();g.translate(-960,0);bien(520,['#3f8fd6','#1f63b8','#123f8a','#d8f6ff'],{song:1-k*.9});g.restore();
    for(let i=0;i<16;i++){const x=-430+((i*173)%880),y=560+i*32,r=(40+i*7)*outBack(clamp(k*1.9-i*.055));oval(x,y+9,r*1.5,r*.42,'#8cc8ea');oval(x,y,r*1.5,r*.42,'#f2fbff');oval(x-r*.2,y-r*.05,r*1.05,r*.22,'#ffffff')}});
  P(1,b,()=>{box(-500,-10,1000,H+20,vgrad(0,H,'#171552','#3a2f94','#7a6ad8'));const h=max(0,s.hit('The sky')),k=clamp(h/1.4);for(let i=0;i<9;i++){const x=-330+(i%3)*330+40*(i%2),y=-60+floor(i/3)*170+k*k*(560+60*rand(i)),r=(rand(i)-.5)*1.2*k;at(x,y,r);poly([[-190,-90],[180,-110],[200,80],[20,116],[-170,84]],i%2?'#6fc4f2':'#8fd8fa');poly([[-190,-90],[180,-110],[160,-70],[-160,-54]],'#d8f6ff');cloud(0,10,.55,'#ffffff');done()}box(-500,940,1000,200,'#120d3a');for(let i=0;i<9;i++)poly([[-420+i*110,960],[-380+i*110,850-60*rand(i)*k],[-320+i*110,960]],i%2?'#8fd8fa':'#c8f0ff')});
  P(2,c,()=>{box(-500,-10,1000,H+20,'#2c1238');const q=.8+.2*sin(s.t*3.2);for(let i=0;i<7;i++){const y=130+i*140,o=i===3?46:0;box(-500,y+(i>3?20:-o*.4),1000,122-o*.2,i%2?'#8a3a34':'#a34730');box(-500,y+(i>3?20:-o*.4),1000,8,'#d9705a');box(-500+((i*271)%800),y,6,122,'#5a2033')}glow(0,545,620,'#ff8a1f',.9*q);g.save();fade(q);box(-500,528,1000,30,'#fff0a0');box(-500,520,1000,46,'#ffb52e88');g.restore();for(let i=0;i<8;i++){const k=frac(i/8+s.t*.3);g.save();fade(.8*sin(k*PI));dot(-260+i*76+20*sin(s.t+i),540-k*420,9*(1-k)+4,'#ffd34d');g.restore()}});vignette(.2)},
'con-meo'(s){const o=s.on('She sleeps',.55,.35),e=s.on('every single night',.3,.1),q=s.on('I have never',.7,.3,inOut),wx=lerp(1750,MEO.x+10,smooth(s.t/max(1,s.at('She sleeps')-.2)));
  // đêm ngày thay nhau thật nhanh
  const h=max(0,s.hit('every single night')),n=clamp(h/(s.at('I have never')-s.at('every single night')),0,1)*3,dem=e*(1-q)*(.5-.5*cos(n*TAU));
  camera(lerp(1080,lerp(1130,860,q),o),lerp(560,lerp(640,600,q),o),lerp(1.12,lerp(1.42,1.05,q),o));
  phongDuoi({ngay:()=>{const D=dem;box(300,100,560,500,mix('#c97f9e','#171552',D));box(300,330,560,200,mix('#ffd59a','#3a2f94',D));const a=n*TAU;dot(600+190*sin(a),330-90*cos(a)+60,44,'#fff3b0');dot(600-190*sin(a),330+90*cos(a)+60,34,'#dfe6ff');box(300,440,560,200,mix('#5a6fb8','#141a4a',D));if(D>.5)for(let i=0;i<9;i++)dot(400+rand(i)*320,190+rand(i+4)*200,4,'#fff')}});
  dim(dem*.42,'#0b0a2e');
  if(o<1&&s.t<s.at('She sleeps')+.1)meo(wx,972,1.5,{tu:'di',dir:-1,di:s.t*2.1,look:[.6,.3]});else{const b=clamp(o);if(b<.5)meo(MEO.x+10,972,1.5,{tu:'ngoi',look:[.2,.6],dir:-1});else{meo(MEO.x,972,1.62*lerp(1.12,1,outBack((b-.5)*2)),{tu:'ngu'});}}
  if(o>=1){const z=s.t*.55;for(let i=0;i<3;i++){const k=frac(z+i/3);g.save();fade(sin(k*PI));text(MEO.x-170-k*70+20*sin(k*6),800-k*190,'z',46+34*k,{c:'#ffe9b0',qa:false});g.restore()}}
  if(q>0)nguoi('gac',lerp(-200,470,outCubic(q)),1010,1.5,{look:[.9,.75],smile:.35,mood:.7,ng:.1,di:q<1?q*2:0,rh:[104,-150-44*q],lh:[-60,-200],lean:.08});done();vignette(.3)},
});

// người tí hon trên ban công, chỉ để thấy tỉ lệ
function nguoiTi(x,y,s,q){nguoi('gac',x,y,s,{bong:0,look:[.8,0],rh:[70,-210+30*sin(q.t*5)]})}
function banLam(){bg('#8a3a34');for(let i=0;i<7;i++){box(-100,i*170-20,W+200,166,i%2?'#a8492f':'#9c422c');box(-100,i*170-20,W+200,6,'#c9633f');for(let j=0;j<5;j++)curve(j*460-60,i*170+60+20*(j%2),j*460+140,i*170+30+30*(j%2),j*460+330,i*170+76,'#7a2f3488',5)}tachTren(250,250);glow(1500,-100,1100,'#ffc04a',.4);at(180,880,.4);box(-150,-16,300,32,'#e8a04a',6);for(let i=0;i<14;i++)box(-140+i*20,-16,4,i%2?12:18,'#5a2348');done()}
function tachTren(x,y){softShadow(x+16,y+24,150,130,.4);dot(x,y,132,'#fff4dc');dot(x,y,112,'#ead3b8');line(x+80,y+10,x+142,y+60,'#19a7a0',30);dot(x,y,88,'#22c0b4');dot(x,y,74,'#5a2a24');g.save();fade(.35);oval(x-22,y-26,34,18,'#ffd9a0',-.6);g.restore();for(let i=0;i<2;i++){const k=frac(T*.3+i*.5);g.save();fade(.4*sin(k*PI));ring(x+10*sin(T+i),y-k*50,20+30*k,'#ffffff',8,3.6,5.6);g.restore()}}

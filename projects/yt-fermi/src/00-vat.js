// ===== Vật và nhân vật riêng của "Phiên tòa xử Sự Im Lặng". Mọi tên hàm bắt đầu bằng f để khỏi trùng bộ vẽ chung. =====
const FM={cham:'#1c1259',cham2:'#2c1c86',tim:'#4a2aa8',hong:'#f2478f',hong2:'#a92a78',san:'#ff8fb4',vang:'#ffc93d',vang2:'#d98a1f',kem:'#fff1cf',den:'#0b0530'};
const fTay=(x,y,r,c,o={})=>{const d=o.dir||1;dot(x,y,r,c);oval(x+d*r*.75,y-r*.45,r*.32,r*.55,c,d*.7);dot(x-r*.25,y-r*.3,r*.3,lite(c,.35))};       // bàn tay tròn có ngón cái
const fDay=(pts,c,w)=>{smoothPts(pts,false);pen(c,w)};                                                            // dây cong qua nhiều điểm

// ---------- Dải Ngân Hà nhìn từ trên: đĩa xoắn vẽ sẵn, quay bằng rot, bẹt bằng sq ----------
function fNganHa(x,y,r,o={}){const {rot=T*.05,sq=1,tilt=0,c=['#6a4bff','#ff6fb5','#ffd98a'],key='nh'}=o;
  const L=layer(key,1400,1400,()=>{g.translate(700,700);dot(0,0,690,rgrad(0,0,0,690,alpha(c[1],.42),alpha(c[0],.3),alpha(c[0],0)));
    for(let a=0;a<4;a++)for(const [w,col,off,al] of [[150,c[0],0,.5],[92,mix(c[0],c[1],.55),.1,.75],[44,mix(c[1],c[2],.35),.17,.95],[15,'#fff3df',.21,.9]]){g.save();g.globalAlpha=al;const pts=[];for(let i=0;i<=44;i++){const k=i/44,th=a*PI/2+off+k*3.5,R=70+560*pow(k,.86);pts.push([cos(th)*R,sin(th)*R])}
      for(let i=0;i<44;i++){const k=i/44;g.beginPath();g.moveTo(...pts[i]);g.lineTo(...pts[i+1]);pen(col,w*(1-k*.82))}g.restore()}
    for(let i=0;i<900;i++){const a=rand(i)*TAU,q=640*pow(rand(i+400),.7);dot(cos(a)*q,sin(a)*q,1.2+3*rand(i+900)**3,['#ffffff','#ffe3a6','#bcd4ff','#ffb8d8'][i%4])}
    dot(0,0,170,rgrad(0,0,0,170,'#fffbe6',c[2],alpha(c[1],0)));dot(0,0,62,'#fffdf2')});
  g.save();g.translate(x,y);g.rotate(tilt);g.scale(1,sq);g.rotate(rot);g.drawImage(L,-r,-r,2*r,2*r);g.restore()}

// ---------- hành tinh nhiều kiểu. k: dung nham, băng, khí, xốp, vành, biển, rừng, nhớt, đá ----------
const FHT=['lava','bang','khi','xop','vanh','bien','rung','nhot','da'];
function fHanhTinh(k,x,y,r,o={}){if(typeof k==='number')k=FHT[k%FHT.length];const {rot=0,ang=-2.3,mat,look=[.2,0],smile=.6,mood=0,open=0,seed=1,hat,shut}=o;
  const col={lava:'#5b1f38',bang:'#9fe3ff',khi:'#ff9d5c',xop:'#ffd7a8',vanh:'#e8a13a',bien:'#2384e8',rung:'#35b56a',nhot:'#8fd62f',da:'#b98a7a'}[k];
  if(k==='vanh'){at(x,y,-.35);g.save();g.beginPath();g.rect(-r*3,-r*3,r*6,r*3);g.clip();g.scale(1,.3);ring(0,0,r*1.75,'#ffe1a0',r*.22);ring(0,0,r*1.42,'#c9772e',r*.12);g.restore();done()}
  sphere(x,y,r,col,{ang,atmo:o.atmo===undefined?lite(col,.3):o.atmo,draw(R){g.rotate(rot);
    if(k==='lava'){for(let i=0;i<9;i++){const a=rand(seed+i)*TAU,q=R*.8*rand(seed+i+20);blob(cos(a)*q,sin(a)*q,R*(.12+.16*rand(i)),'#ff5a2a',{seed:i});blob(cos(a)*q,sin(a)*q,R*(.06+.09*rand(i)),'#ffc84a',{seed:i})}for(let i=0;i<5;i++)curve(-R,R*(rand(i)*2-1),0,R*(rand(i+4)*2-1),R,R*(rand(i+9)*2-1),'#ff7a35',R*.035)}
    else if(k==='bang'){oval(0,-R*.92,R*.8,R*.42,'#ffffff');oval(0,R*.95,R*.7,R*.35,'#ffffff');for(let i=0;i<7;i++)curve(-R*(rand(i)+.1),R*(rand(i+3)-.5),0,R*(rand(i+5)-.5)*1.4,R*rand(i+9),R*(rand(i+7)-.5)*1.4,'#5fb8ea',R*.03)}
    else if(k==='khi'||k==='vanh'){const cs=k==='khi'?['#ffbe85','#e86f4e','#ffd9a6','#d85a5a','#ffb070']:['#ffcf6e','#c9772e','#ffe3a0','#d98a35','#f3b34d'];for(let i=0;i<7;i++)box(-R*1.2,-R+i*R*.3,R*2.4,R*(.1+.12*rand(i+seed)),cs[i%5],R*.05);if(k==='khi'){oval(R*.35,R*.32,R*.24,R*.14,'#b83b4f');oval(R*.35,R*.32,R*.15,R*.08,'#ff9d7a')}}
    else if(k==='xop'){for(let i=0;i<22;i++){const a=rand(seed+i)*TAU,q=R*.92*sqrt(rand(seed+i+33)),z=R*(.05+.12*rand(i));dot(cos(a)*q,sin(a)*q,z,'#e0a56c');dot(cos(a)*q+z*.15,sin(a)*q+z*.2,z*.7,'#b97b48')}}
    else if(k==='bien'){for(let i=0;i<4;i++)blob(R*(rand(seed+i)*1.5-.75),R*(rand(seed+i+6)*1.5-.75),R*(.14+.14*rand(i+seed)),'#7fe0a0',{seed:i,t:0});for(let i=0;i<6;i++)box(-R+rand(i+seed)*R*1.4,R*(rand(i+8)*1.6-.8),R*.55,R*.07,'#ffffffcc',R*.04)}
    else if(k==='rung'){for(let i=0;i<12;i++){const a=rand(seed+i)*TAU,q=R*.85*rand(seed+i+3);blob(cos(a)*q,sin(a)*q,R*(.13+.17*rand(i)),i%2?'#1d8a58':'#6fdc6a',{seed:i,t:0})}box(-R*.7,-R*.4,R*.8,R*.07,'#ffffffcc',R*.04);box(-R*.1,R*.35,R*.7,R*.07,'#ffffffcc',R*.04)}
    else if(k==='nhot'){for(let i=0;i<8;i++){const a=rand(seed+i)*TAU,q=R*.8*rand(seed+i+3);dot(cos(a)*q,sin(a)*q,R*(.07+.12*rand(i)),'#5fa81a');dot(cos(a)*q-R*.03,sin(a)*q-R*.03,R*(.03+.05*rand(i)),'#d8ff7a')}}
    else for(let i=0;i<9;i++){const a=rand(seed+i)*TAU,q=R*.85*sqrt(rand(seed+i+3)),z=R*(.07+.12*rand(i));dot(cos(a)*q,sin(a)*q,z,'#8f6357');ring(cos(a)*q,sin(a)*q,z,'#dcb2a2',R*.02,.3,2.4)}}});
  if(k==='vanh'){at(x,y,-.35);g.save();g.beginPath();g.rect(-r*3,0,r*6,r*3);g.clip();g.scale(1,.3);ring(0,0,r*1.75,'#ffe1a0',r*.22);ring(0,0,r*1.42,'#c9772e',r*.12);g.restore();done()}
  if(mat){eyes(x+r*.06,y-r*.06,r*.17,{gap:2.6,look,mood,shut:shut??blink(T,seed)});mouth(x+r*.06,y+r*.26,r*.34,{smile,open})}
  if(hat){at(x,y-r*.92,0,r/100);hat();done()}}

// ---------- SỰ IM LẶNG: khối đêm có mũ trùm. Gốc tọa độ ở giữa đáy, cao khoảng 640 ----------
function fIm(x,y,s,o={}){const {look=[0,0],lid=.25,shut,cong=1,lh,rh,rong=1,sang=0,mat=1,t=T}=o;at(x,y,0,s);
  const nho=6*sin(t*.9),w=380*rong,than=()=>{g.beginPath();g.moveTo(26+nho,-668);g.bezierCurveTo(-60,-672,-196*rong,-560,-206*rong,-400);g.bezierCurveTo(-226*rong,-320,-352*rong,-280,-w,0);
    for(let i=0;i<8;i++){const a=-w+i*w/4,b=a+w/4;g.quadraticCurveTo((a+b)/2,34+16*sin(t*1.6+i*1.9),b,0+(i<7?6*sin(t*1.3+i):0))}
    g.bezierCurveTo(352*rong,-280,226*rong,-320,206*rong,-400);g.bezierCurveTo(196*rong,-540,150,-600,92+nho,-640);g.quadraticCurveTo(76+nho*2,-692,26+nho,-668);g.closePath()};
  glow(0,-330,560,'#8a5bff',.35);
  const tay=(d,p)=>{const vx=d*196*rong,vy=-300,[u,v]=p,mx=(vx+u)/2+d*70,my=(vy+v)/2+30;for(const [c,k] of [['#0a052e',1],['#231762',.8]]){g.beginPath();g.moveTo(vx,vy-60*k);g.quadraticCurveTo(mx,my-70*k,u,v-34*k);g.quadraticCurveTo(u+d*14,v,u,v+34*k);g.quadraticCurveTo(mx-d*30,my+90*k,vx-d*20,vy+90*k);g.closePath();fill(c)}
    for(let i=-1;i<2;i++){at(u,v,(d>0?0:PI)+i*.42*d+(o.xoe||0)*i*.25);box(0,-13,58,26,'#5c49b8',13);box(4,-10,46,9,'#8d7ae0',5);done()}dot(u,v,27,'#5c49b8')};
  if(lh)tay(-1,lh);
  than();fill(vgrad(-680,20,'#24186e','#130a45','#070320'));
  clip(()=>{g.save();than();g.restore()},()=>{glow(-190,-150,260,'#6a35d8',.55);glow(180,-420,220,'#d2408f',.32);glow(60,-60,260,'#2b5fe0',.4);
    for(let i=0;i<90;i++){const a=rand(i+3)*2-1,b=rand(i+77),k=.35+.65*sin(t*(1+rand(i))+i)**2;g.save();fade(k);i%11===0?spark(a*w,-b*660,8+8*rand(i),'#ffffff'):dot(a*w,-b*660,1.4+3*rand(i+50),['#fff','#ffd9f0','#bcd0ff'][i%3]);g.restore()}
    than();pen(lgrad(-w,-600,w,0,'#ff7ac0','#8f7bff','#4fc3ff'),20);
    for(const d of[-1,1])curve(d*118*rong,-300,d*168*rong,-170,d*150*rong,10,'#04021a88',12)});
  // hốc mũ và mắt
  g.beginPath();g.moveTo(0,-590);g.bezierCurveTo(-150,-580,-172,-420,-128,-346);g.quadraticCurveTo(0,-268,128,-346);g.bezierCurveTo(172,-420,150,-580,0,-590);g.closePath();fill('#04021c');pen('#6a55d6',7);
  if(mat>0){const q=shut??blink(t,2);for(const d of[-1,1]){glow(d*58,-438,92,'#b9a6ff',.5*mat*(1-q));eye(d*58,-438,43*mat,{look,shut:q,lid:lid,lidc:'#04021c',c:'#efe9ff',iris:'#2a1a6e'})}}
  if(cong){ring(-0,-228,0,'#fff')}
  if(rh)tay(1,rh);
  if(sang>0)glow(0,-300,420,'#ffe39a',sang);done()}

// ---------- THẨM PHÁN CÁN CÂN: chính là một cái cân biết nói. Gốc ở giữa đáy áo ----------
function fCanCan(x,y,s,o={}){const {tilt=.02*sin(T*1.3),l,r,look=[0,.1],mood=0,open=0,smile=.1,rh,bua=1,shut,toc=0,dau=0}=o;at(x,y,0,s);
  // đòn cân sau đầu
  const L=330,by=-392,px=cos(tilt)*L,py=sin(tilt)*L;
  at(0,by,tilt);path('M-340-12Q-170-40 0-16Q170-40 340-12L340 8Q170-10 0 18Q-170-10-340 8Z','#d98a1f');path('M-340-12Q-170-40 0-16Q170-40 340-12L340-4Q170-28 0-6Q-170-28-340-4Z','#ffe08a');dot(-338,-2,17,'#ffc93d');dot(338,-2,17,'#ffc93d');done();
  for(const [d,f] of [[-1,l],[1,r]]){const X=d*px,Y=by+d*py,sw=.03*sin(T*1.7+d);at(X,Y,sw);for(const e of[-1,1])line(0,0,e*104,190,'#ffd978',6);line(0,0,0,190,'#c9851f',5);if(f){g.save();g.translate(0,188);f();g.restore()}
    path('M-122 188Q0 208 122 188Q100 258 0 260Q-100 258-122 188Z','#e89a26');path('M-122 188Q0 208 122 188Q116 212 96 226Q0 236-96 226Q-116 212-122 188Z','#ffd35c');oval(0,190,122,11,'#b56a14');done()}
  // áo thẩm phán
  path('M-60-300C-190-280-214-150-226 0H226C214-150 190-280 60-300Z','#2a1470');path('M20-300C150-290 200-150 226 0H70C90-130 70-230 20-300Z','#1c0c52');path('M-60-300C-150-286-190-200-206-90Q-150-210-40-262Z','#4a2aa8');
  path('M-74-290Q0-250 74-290L58-150Q0-120-58-150Z','#ffffff');for(let i=0;i<3;i++)path(`M${-52+i*6} ${-250+i*38}Q0 ${-216+i*38} ${52-i*6} ${-250+i*38}Q0 ${-196+i*38} ${-52+i*6} ${-250+i*38}`,'#c9bdf0');
  // đầu
  at(0,-392+dau,toc*.2);for(const d of[-1,1])for(let i=0;i<5;i++){dot(d*(100+8*sin(i*1.4)),-52+i*42,34-i*1.6,'#d8cdf2');dot(d*(97+8*sin(i*1.4)),-57+i*42,26-i*1.6,'#f8f3ff');ring(d*(97+8*sin(i*1.4)),-57+i*42,12,'#cabcec',5,.5,4.6)}done();
  dot(0,-392+dau,104,'#d98a1f');dot(-3,-396+dau,98,'#ffc93d');clip(()=>g.arc(-3,-396+dau,98,0,TAU),()=>{dot(-34,-436+dau,84,'#ffe08a');dot(30,-372+dau,96,'#ffc93d')});
  oval(-56,-362+dau,15,10,'#ff8a4a77');oval(56,-362+dau,15,10,'#ff8a4a77');eyes(0,-404+dau,24,{gap:2.9,look,mood,shut:shut??blink(T,5),bc:'#8a4d0c'});mouth(0,-350+dau,40,{smile,open,c:'#7a3c08'});
  at(0,-392+dau+toc*10,toc*.32);path('M-108-26C-128-120-60-150 0-148C60-150 128-120 108-26C92-74 52-88 0-86C-52-88-92-74-108-26Z','#d8cdf2');path('M-104-40C-112-116-56-142 0-140C50-142 92-122 104-66C80-104 44-110 0-108C-46-110-82-88-104-40Z','#f8f3ff');for(let i=0;i<6;i++)ring(-70+i*28,-116+abs(i-2.5)*9,12,'#cabcec',5,.4,4.4);done();
  // tay cầm búa
  if(bua){const R=rh||[250,-150];const h=limb(150,-206,R[0],R[1],96,96,-1,'#1c0c52',52);limb(150,-206,R[0],R[1],96,96,-1,'#2a1470',40);at(h[0],h[1],o.gocBua??-.5);box(-9,-128,18,150,'#a3542a',8);box(-62,-176,124,62,'#8a3a22',14);box(-62,-176,124,22,'#c9683a',11);box(-46,-180,14,70,'#ffc93d',5);box(32,-180,14,70,'#ffc93d',5);done();fTay(h[0],h[1],27,'#ffc93d')}
  done()}

// ---------- CÔNG TỐ VIÊN BÀN TÍNH. Gốc ở giữa hai bàn chân ----------
function fBanTinh(x,y,s,o={}){const {chay=0,look=[.3,0],mood=0,open=0,smile=.5,lh,rh,rot=0,di=0,kinh=1,la=-1,shut,dir=1}=o;at(x,y,rot,s*dir,s);softShadow(0,6,230,30,.4);
  const b=di?abs(sin(di*TAU))*14:0;for(const d of[-1,1]){const f=di?cos(di*TAU+(d>0?PI:0))*44:0;limb(d*92,-86-b,d*98+f,-10-(di?max(0,sin(di*TAU+(d>0?PI:0)))*30:0),44,46,-1,'#7a3a14',22);box(d*98+f-26,-16-(di?max(0,sin(di*TAU+(d>0?PI:0)))*30:0),68,24,'#1c1259',12)}
  g.translate(0,-b);const L=lh||[-300,-190+10*sin(T*2)],R=rh||[300,-190+10*sin(T*2+1)];limb(-200,-330,L[0],L[1],100,100,1,'#a8571c',24);fTay(L[0],L[1],28,'#fff3dc',{dir:-1});
  box(-222,-566,444,500,'#a8571c',34);box(-222,-574,444,496,'#ffb52e',34);box(-222,-574,444,40,'#ffdc7a',20);box(-190,-386,380,280,'#4a1f6b',14);box(-190,-386,380,16,'#2b0f45',8);
  const cs=['#ff4f8f','#23c4c9','#fff1cf','#ff8a3d','#7a6cf0'];for(let i=0;i<5;i++){const yy=-356+i*56;line(-190,yy,190,yy,'#ffe3a6',6);for(let j=0;j<7;j++){const k=smooth(clamp(chay*7*(.7+.5*rand(i))+.9*rand(i*3+1)-j*.55)),xx=lerp(-160+j*37,-60+j*37,1-frac(rand(i*7)+0)*0-(1-k)*1);
      if(i===la&&j===3)continue;const c=cs[i];oval(xx,yy+3,17,23,dark(c,.35));oval(xx-1,yy,16,22,c);oval(xx-5,yy-8,6,7,lite(c,.55))}}
  path('M-222-120Q0-104 222-120V-96Q222-78 188-78H-188Q-222-78-222-96Z','#d97b1c');
  eyes(0,-462,36,{gap:2.9,look,mood,shut:shut??blink(T,1),bc:'#5a2408'});if(kinh){for(const d of[-1,1]){ring(d*52,-462,50,'#5b1a52',9);ring(d*52,-462,50,'#ff8fb4',3,3.6,5)}line(-6,-462,6,-462,'#5b1a52',9)}mouth(0,-412,54,{smile,open,c:'#5a2408'});
  path('M-40-84L0-66L40-84L40-46L0-62L-40-46Z','#f2478f');dot(0,-65,10,'#a92a78');
  const h=limb(200,-330,R[0],R[1],100,100,-1,'#c96f22',24);fTay(h[0],h[1],28,'#fff3dc');if(o.cam){g.save();g.translate(h[0],h[1]);o.cam();g.restore()}done()}

// ---------- LUẬT SƯ CẶP TÁP: miệng là nắp cặp. Gốc ở giữa đáy ----------
function fCapTap(x,y,s,o={}){const {mo=0,look=[-.3,0],mood=0,sang='#7dffb0',lh,rh,rot=0,trong,shut,chan=1}=o;at(x,y,rot,s);softShadow(0,6,260,30,.4);const h=chan?54:0,up=mo*235;
  if(chan)for(const d of[-1,1]){box(d*110-13,-62,26,52,'#4a1040',10);box(d*110-30,-18,70,24,'#1c1259',12)}
  g.translate(0,-h);
  // trong miệng
  if(mo>.02){at(0,-196);path(`M-236 12L-214 ${-up-6}H214L236 12Z`,'#3a0b34');clip(()=>poly2([[-228,12],[-206,-up],[206,-up],[228,12]]),()=>{glow(0,10,330,sang,.95*mo);glow(0,20,170,'#ffffff',.7*mo);rays(0,40,{n:12,r:420,c:sang,a:.4*mo,sp:.05});if(trong)trong()});done()}
  // thân
  box(-240,-204,480,204,'#7d1750',34);box(-240,-210,480,200,'#d92f7c',34);box(-240,-210,480,54,'#f2478f',26);for(let i=0;i<16;i++){box(-208+i*27,-34,15,6,'#ffb0d0',3)}box(-240,-120,480,10,'#a51f5f');
  for(const d of[-1,1]){box(d*150-24,-218,48,122,'#5b1a52',10);box(d*150-20,-150,40,44,'#ffc93d',9);box(d*150-20,-150,40,14,'#ffe9a0',7);dot(d*150,-126,7,'#a86a14')}
  for(let i=0;i<20;i++)box(-222+i*22.4,-221,13,17,i%2?'#ffd35c':'#ffeaa8',4);
  // nắp
  at(0,-214-up,-mo*.05);for(let i=0;i<20;i++)box(-222+i*22.4,-6,13,17,i%2?'#ffd35c':'#ffeaa8',4);path('M-240 0V-96Q-240-150-186-150H186Q240-150 240-96V0Z','#b8246a');path('M-240-4V-100Q-240-154-186-154H186Q240-154 240-100V-60Q0-20-240-60Z','#f2478f');path('M-226-104Q-222-142-184-142H60Q-120-136-226-104Z','#ff8fbd');
  path('M-74-150C-78-214 78-214 74-150','#5b1a52',26);path('M-74-150C-78-214 78-214 74-150','#8a2a72',10);eyes(0,-78,34,{gap:3.2,look,mood,shut:shut??blink(T,3),bc:'#5b1a52'});done();
  path('M-52-10L0 12L52-10L52 34L0 14L-52 34Z','#ffc93d');dot(0,12,11,'#d98a1f');
  if(lh){limb(-232,-120,lh[0],lh[1],90,90,1,'#8a1c56',22);fTay(lh[0],lh[1],25,'#ffd0a1',{dir:-1})}if(rh){limb(232,-120,rh[0],rh[1],90,90,-1,'#8a1c56',22);fTay(rh[0],rh[1],25,'#ffd0a1')}done()}

// ---------- CHIẾC GHẾ TRỐNG: vật dẫn xuyên phim. Gốc ở giữa chân ghế, cao khoảng 620 ----------
function fGhe(x,y,s,o={}){const {bien=1,sang=0,lac=0,c='#c2266b',go='#d98a1f',chu='',ve}=o;at(x,y,0,s);softShadow(0,4,210,34,.5);if(sang)glow(0,-300,460,'#ffd978',.5*sang);
  const g1=go,g2=lite(go,.35),g3=dark(go,.35);
  for(const d of[-1,1]){path(`M${d*150} -210L${d*132} -10H${d*164}L${d*176} -210Z`,g3)}
  // lưng ghế
  path('M-150-196V-470C-150-560-70-572-58-600C-40-644 40-644 58-600C70-572 150-560 150-470V-196Z',g3);path('M-142-196V-466C-142-548-64-566-50-596C-34-632 34-632 50-596C64-566 142-548 142-466V-196Z',g1);path('M-142-300V-466C-142-548-64-566-50-596C-34-632 34-632 50-596Q-10-590-40-560C-100-530-112-480-112-300Z',g2);
  path('M-108-206V-452C-108-516-48-530 0-530C48-530 108-516 108-452V-206Z',dark(c,.3));path('M-100-206V-448C-100-506-44-520 0-520C30-520 62-514 80-496C-20-490-70-440-76-206Z',c);for(let i=0;i<3;i++)for(let j=0;j<3-(i%2);j++)dot(-52+j*52+(i%2?26:0),-450+i*74,7,'#ffd35c');
  // chạm khắc: hành tinh có vành và hai ngôi sao
  dot(0,-592,19,'#fff1cf');at(0,-592,-.3);oval(0,0,33,8,'#7a3c08');oval(0,-2,30,5,'#ffe9a0');done();dot(0,-597,14,'#fff1cf');spark(-72,-540,13,'#fff1cf');spark(72,-540,13,'#fff1cf');dot(-146,-486,15,g2);dot(146,-486,15,g1);
  // đệm, tay ghế, chân trước
  path('M-176-214Q0-262 176-214L190-160Q0-132-190-160Z',dark(c,.35));path('M-176-222Q0-268 176-222L186-184Q0-160-186-184Z',c);path('M-160-222Q-20-256 110-238Q-40-232-150-198Z',lite(c,.3));path('M-196-172Q0-142 196-172V-128Q0-98-196-128Z',g1);path('M-196-172Q0-142 196-172V-158Q0-128-196-158Z',g2);path('M0-150Q100-152 196-172V-128Q100-104 0-107Z',alpha('#7a3c08',.25));
  for(const d of[-1,1]){path(`M${d*142} -384Q${d*216} -392 ${d*222} -350Q${d*220} -328 ${d*198} -330L${d*196} -170H${d*170}L${d*172} -338L${d*142} -346Z`,d<0?g1:g3);dot(d*206,-356,20,d<0?g2:g1);dot(d*206,-356,9,g3);path(`M${d*194} -136Q${d*216} -60 ${d*188} -14Q${d*214} -10 ${d*216} 6H${d*150}Q${d*150} -14 ${d*166} -22Q${d*182} -70 ${d*156} -124Z`,d<0?g1:g3)}
  if(bien){at(0,-420,lac);line(-62,-34,-62,-2,'#ffe9a0',4);line(62,-34,62,-2,'#ffe9a0',4);box(-112,-2,224,92,'#7a3c08',10);box(-108,-6,216,88,'#fff1cf',10);ring(-62,12,0,'#fff');if(ve)ve();else if(chu)text(0,39,chu,30,{c:'#5b1a52',w:900});done()}done()}

// ---------- PHÒNG XỬ ÁN giữa vũ trụ ----------
const FKH=[['moon','#cdbff0'],['sao','#ffcf5a'],['vanh','#ff9d6b'],['choi','#7ad7ff'],['moon','#ff9cc4'],['da','#a58be8'],['sao','#ff8a5a']];
function fKhach(i,x,y,s,o={}){const [k,c]=FKH[i%FKH.length],b=4*sin(T*1.7+i*1.3),look=o.look||[.5*sin(T*.5+i),.1];at(x,y+b,.05*sin(T*.9+i),s);
  if(k==='sao'){g.beginPath();for(let j=0;j<10;j++){const a=-PI/2+j*PI/5,q=j%2?36:62;g.lineTo(cos(a)*q,sin(a)*q)}g.closePath();fill(c);g.lineJoin='round';pen(c,16);dot(-12,-12,24,lite(c,.35))}
  else if(k==='choi'){path('M-20-30Q50-100 120-110Q90-40 20 34Z',alpha(c,.5));dot(0,0,48,c);dot(-12,-12,30,lite(c,.4))}
  else{if(k==='vanh'){at(0,0,-.3);oval(0,0,86,20,'#ffe0a0');done()}dot(0,0,52,dark(c,.25));dot(-4,-4,48,c);dot(-16,-16,28,lite(c,.25));if(k==='vanh'){at(0,0,-.3);g.save();g.beginPath();g.rect(-90,0,180,30);g.clip();ring(0,0,0,'#fff');g.scale(1,.24);ring(0,0,80,'#ffe0a0',14);g.restore();done()}if(k==='moon'){dot(24,20,8,dark(c,.2));dot(-26,26,6,dark(c,.2))}}
  eyes(0,-4,11,{gap:2.8,look,shut:o.shut??blink(T,i)});mouth(0,20,18,{smile:o.smile??.3,open:o.open||0});done()}
function fTroi(o={}){const {c=['#1a0f5c','#5b2399','#d9488f','#ffae6b'],nh=1}=o;bg(...c);nebula(['#7a3bd8','#ff5fa2','#3a5be8'],{seed:6,a:.5,n:7});stars({seed:9});if(nh)fNganHa(960+(o.dx||0),300,430,{sq:.42,tilt:-.25,rot:T*.04})}
function fToaLop(){return layer('toa',2400,1350,()=>{g.scale(1.25,1.25);const w=['#2b1a83','#4b259c','#6b2f9f'];
  // tường, khoét vòm giữa và hai vòm bên
  g.beginPath();g.rect(0,0,W,H);const vom=(cx,y0,r,y1)=>{g.moveTo(cx+r,y1);g.lineTo(cx+r,y0);g.arc(cx,y0,r,0,PI,true);g.lineTo(cx-r,y1);g.closePath()};vom(960,330,310,760);vom(330,380,150,700);vom(1590,380,150,700);g.fillStyle=vgrad(0,860,...w);g.fill('evenodd');
  for(const [cx,r,y0,y1] of [[960,310,330,760],[330,150,380,700],[1590,150,380,700]]){for(const [e,c,l] of [[14,'#ffc93d',12],[34,'#a92a78',22],[52,'#ff8fb4',7]]){g.beginPath();g.moveTo(cx-r-e,y1);g.lineTo(cx-r-e,y0);g.arc(cx,y0,r+e,PI,0);g.lineTo(cx+r+e,y1);pen(c,l)}for(let i=0;i<13;i++){const a=PI+PI*i/12;dot(cx+cos(a)*(r+34),y0+sin(a)*(r+34),5,'#ffe08a')}}
  // chấn song vòm giữa
  for(const a of [-1.05,-.52,.52,1.05])line(960+sin(a)*150,330-cos(a)*150,960+sin(a)*306,330-cos(a)*306,'#ffc93d',7);g.beginPath();g.arc(960,330,150,PI,0);pen('#ffc93d',7);
  // cột
  for(const [cx,k] of [[70,1.1],[566,1],[1354,1],[1850,1.1]]){const q=46*k;box(cx-q,70,q*2,760,'#c23a86');box(cx-q,70,q*.7,760,'#f06fae');box(cx+q*.45,70,q*.55,760,'#8a2470');for(let i=0;i<3;i++)box(cx-q*.35+i*q*.42,120,5,640,'#a92a7888');box(cx-q*1.35,40,q*2.7,30,'#ffe08a',8);box(cx-q*1.2,68,q*2.4,24,'#d98a1f',6);box(cx-q*1.3,770,q*2.6,30,'#ffc93d',8);box(cx-q*1.5,798,q*3,40,'#d98a1f',8);ring(cx-q*1.1,82,17,'#ffc93d',8);ring(cx+q*1.1,82,17,'#ffc93d',8)}
  // diềm trên
  box(0,0,W,44,'#1c1259');box(0,40,W,9,'#ffc93d');for(let i=0;i<40;i++)path(`M${i*48} 49h48l-24 26z`,i%2?'#f2478f':'#7a2a9c');
  // cờ
  for(const cx of [450,1470]){path(`M${cx-48} 96H${cx+48}V430L${cx} 392L${cx-48} 430Z`,'#1c1259');path(`M${cx-40} 96H${cx+40}V412L${cx} 378L${cx-40} 412Z`,'#f2478f');path(`M${cx-40} 96H${cx-8}V384L${cx-40} 412Z`,'#ff7fb0');line(cx,190,cx,280,'#ffe08a',7);line(cx-30,206,cx+30,206,'#ffe08a',6);for(const d of[-1,1]){g.beginPath();g.arc(cx+d*28,232,15,0,PI);fill('#ffe08a')}box(cx-18,278,36,8,'#ffe08a',4)}
  // khán đài hai bên
  for(const d of[0,1]){g.save();if(d){g.translate(W,0);g.scale(-1,1)}for(let i=0;i<3;i++){const y=640+i*92,x=540-i*62;path(`M0 ${y}H${x}Q${x+38} ${y} ${x+38} ${y+40}V${y+110}H0Z`,['#8a2a8a','#a5307f','#c23a7a'][i]);box(0,y,x+20,13,'#ffc93d',6);for(let j=0;j<6;j++)box(18+j*84,y+34,62,46,alpha('#5b1a66',.55),8)}g.restore()}
  // sàn
  path('M0 860H1920V1080H0Z','#2b1a83');for(let i=0;i<18;i++)if(i%2)poly([[960+(i-9)*120,860],[960+(i-8)*120,860],[960+(i-8)*330,1080],[960+(i-9)*330,1080]],'#3b249c');path('M760 860H1160L1420 1080H500Z','#d13478');path('M790 860H1130L1360 1080H560Z','#f2478f');line(790,860,560,1080,'#ffd35c',7);line(1130,860,1360,1080,'#ffd35c',7);box(0,852,W,12,'#ffc93d')})}
const fSanDuoi=()=>{box(-600,1078,3120,600,'#2b1a83');poly([[560,1076],[1360,1076],[1560,1400],[360,1400]],'#f2478f')};
function fToa(o={}){const {khach=1,troi=1,look,toi=0,ban=1,sao=1,nhay=0}=o;if(troi)fTroi(o);fSanDuoi();g.drawImage(fToaLop(),0,0,W,H);
  if(khach)for(const d of[0,1])for(let i=0;i<3;i++)for(let j=0;j<4-(i>0);j++){const x=78+j*126+(i%2)*40,y=606+i*92;fKhach(i*5+j*3+d*2,d?W-x:x,y-nhay*34*abs(sin(T*7+i*1.3+j*.9)),.72,{look:look||[d?-.7:.7,.1],smile:o.cuoi??.2,open:o.on?talk(T+i+j*2,o.on):0})}
  if(khach){for(const d of[0,1]){g.save();if(d){g.translate(W,0);g.scale(-1,1)}for(let i=0;i<3;i++){const y=640+i*92,x=540-i*62;box(0,y-2,x+22,22,'#ffc93d',9);box(0,y+14,x+22,9,'#8a4a14',4)}g.restore()}}
  if(toi)dim(toi)}
// bục thẩm phán, vẽ sau thẩm phán
function fBuc(x=960,y=870,s=1){at(x,y,0,s);path('M-330-250H330L360 0H-360Z','#8a2470');path('M-330-250H330L336-200H-336Z','#ff7fb0');path('M-372-286H372Q386-286 386-268V-250Q386-238 372-238H-372Q-386-238-386-250V-268Q-386-286-372-286Z','#ffc93d');box(-378,-286,756,16,'#ffe9a0',8);path('M-250-206H250L264-30H-264Z','#a92a78');path('M-250-206H250L252-186H-252Z','#6b1a5a');for(const d of[-1,1]){box(d*296-26,-226,52,226,'#c23a86',8);box(d*296-26,-226,18,226,'#f06fae',8)}
  dot(0,-116,62,'#ffc93d');dot(0,-116,50,'#8a2470');line(0,-150,0,-84,'#ffe08a',8);line(-32,-138,32,-138,'#ffe08a',7);for(const d of[-1,1]){g.beginPath();g.arc(d*30,-118,15,0,PI);fill('#ffe08a')}box(-20,-88,40,9,'#ffe08a',4);done()}
const fDauKhan=(o={})=>{for(let i=0;i<9;i++){const x=-20+i*245,y=1090+30*rand(i+3)-(o.len||0),c=['#150b48','#1b0f58','#110838'][i%3];if(i%3===1){at(x,y,.1);g.beginPath();for(let j=0;j<10;j++){const a=-PI/2+j*PI/5,q=j%2?62:104;g.lineTo(cos(a)*q,sin(a)*q)}g.closePath();fill(c);pen(c,24);done()}else{dot(x,y,104,c);if(i%3===2)oval(x,y,164,30,c,-.25)}}};      // đầu khán giả tiền cảnh
function fDen(x,y,x1,w,a=.35,c='#fff0b8',y1=1000){g.save();fade(a);poly([[x-24,y],[x+24,y],[x1+w,y1],[x1-w,y1]],vgrad(y,y1,alpha(c,1),alpha(c,.12)));oval(x1,y1,w,w*.16,alpha(c,.55));g.restore()}


// ---------- QUÝ BÀ ĐẤT HIẾM ----------
function fBaHiem(x,y,s,o={}){const {look=[-.4,.1],open=0,kinhLen=0,lh,rh,mood=0}=o;at(x,y,.03*sin(T*1.2),s);
  for(let i=0;i<11;i++){const a=PI*.02+i*PI*.096;blob(cos(a)*232,sin(a)*206+20,58,i%2?'#fff1cf':'#f3d79a',{seed:i,amp:.1})}
  const L=lh||[-318,60],R=rh||[320,-60+10*sin(T*2)];limb(-190,70,L[0],L[1],100,100,1,'#0c5a4b',34);limb(-190,70,L[0],L[1],100,100,1,'#13806a',22);
  earth(0,0,225,{spin:.12,atmo:'#ffe08a',sea:'#1c8fd8',land:'#3ccf78'});
  // chuỗi ngọc = các mặt trăng nhỏ
  for(let i=0;i<9;i++){const k=i/8,q=quad([-196,104],[0,292],[196,104],k),z=17+13*sin(k*PI);dot(q[0],q[1]+3,z,'#c9b88a');dot(q[0]-1,q[1],z*.94,'#fffaf0');dot(q[0]-z*.3,q[1]-z*.3,z*.3,'#fff');if(i===4){at(q[0],q[1]+z+22,PI/4);box(-20,-20,40,40,'#18c78f',5);box(-20,-20,20,20,'#8bffd6',5);done()}}
  // mặt: kính râm, môi đỏ, má
  const ky=-46-kinhLen*70;eyes(0,-42,34,{gap:3,look,mood});for(const d of[-1,1])for(let i=0;i<3;i++)curve(d*(76+i*9),-60+i*4,d*(92+i*9),-72+i*4,d*(100+i*10),-84+i*8,'#0a3a34',5);
  at(0,ky);path('M-128-34H-14Q-8-34-10-18Q-16 46-66 46Q-120 46-128-34Z','#101e3a');path('M128-34H14Q8-34 10-18Q16 46 66 46Q120 46 128-34Z','#101e3a');box(-134,-42,268,15,'#ffc93d',7);for(const d of[-1,1]){path(`M${d*66-44} -20L${d*66-16} -20L${d*66-34} 30Q${d*66-46} 10 ${d*66-44} -20Z`,'#6fb8ff66');spark(d*122,-34,10,'#fff')}done();
  at(6,58,0,1+open*.2,1);path('M-44 0Q-22-24 0-10Q22-24 44 0Q0 12-44 0Z','#ff3d6e');path(`M-44 0Q0 ${6+open*30} 44 0Q22 ${34+open*36} 0 ${34+open*36}Q-22 ${34+open*36}-44 0Z`,'#d61f55');if(open>.1)oval(0,8+open*12,24,open*14,'#5a0a2a');oval(-14,-6,9,4,'#ffa0b8');done();oval(-118,22,24,13,'#ff8fa877');oval(122,22,24,13,'#ff8fa877');dot(74,66,6,'#0a3a34');
  // vương miện
  at(12,-206,.08);path('M-112 6L-128-104L-66-52L0-132L66-52L128-104L112 6Q0 34-112 6Z','#d98a1f');path('M-112 0L-128-108L-66-56L0-136L10-120V18Q-60 18-112 0Z','#ffd35c');for(const [a,b,c] of [[-128,-108,'#ff4f8f'],[0,-140,'#18c78f'],[128,-108,'#ff4f8f']]){dot(a,b,17,c);dot(a-5,b-5,6,'#fff')}for(let i=0;i<5;i++)dot(-72+i*36,2-abs(i-2)*-2,9,i%2?'#ff4f8f':'#8bffd6');done();
  limb(190,70,R[0],R[1],100,100,-1,'#0c5a4b',34);limb(190,70,R[0],R[1],100,100,-1,'#13806a',22);for(const p of[L,R]){fTay(p[0],p[1],27,'#13806a',{dir:p[0]>0?1:-1});ring(p[0],p[1]+18,24,'#ffd35c',9,-.3,3.4)}done()}

// ---------- THỦ MÔN BỘ LỌC LỚN. Gốc giữa hai bàn chân, cao khoảng 900 ----------
function fGang(x,y,r,s,rot=0,c='#ffd23a'){at(x,y,rot,s*(r<0?-1:1),s);for(let i=0;i<4;i++){const a=-.5+i*.32;at(0,-10,a);box(-27,-196+(i===0||i===3?24:0),54,170,dark(c,.25),27);box(-25,-198+(i===0||i===3?24:0),46,164,c,24);box(-17,-186+(i===0||i===3?24:0),14,92,lite(c,.45),7);done()}at(74,10,1.05);box(-27,-130,54,150,dark(c,.25),27);box(-25,-134,46,146,c,24);done();box(-98,-82,196,164,dark(c,.25),62);box(-98,-88,190,160,c,62);dot(-6,-14,54,'#ff6a2a');dot(-10,-18,40,'#ff9a4a');box(-88,72,176,56,'#8e1230',18);box(-88,72,176,18,'#ff4f5e',9);done()}
function fThuMon(x,y,s,o={}){const {look=[0,.3],lh=[-420,-420],rh=[420,-420],nhun=0,mood=-.5,smile=-.15,gl=0,gr=0,open=0}=o;at(x,y,0,s);softShadow(0,8,380,46,.5);const v=nhun*70;
  for(const d of[-1,1]){limb(d*110,-330+v,d*190,-26,170,170,d,'#ffb27d',86);limb(d*150,-190+v*.5,d*190,-40,80,80,d,'#8e1230',92);box(d*190-70+(d>0?0:-30),-46,170,56,'#16082e',26);box(d*190-60+(d>0?0:-30),-8,150,16,'#ff9a4a',6)}
  g.translate(0,v);path('M-210-420H210L230-270Q120-250 20-280L0-300L-20-280Q-120-250-230-270Z','#3a0a35');
  limb(-250,-690,lh[0],lh[1],200,200,1,'#8e1230',118);limb(-250,-690,lh[0],lh[1],200,200,1,'#d8203f',96);limb(250,-690,rh[0],rh[1],200,200,-1,'#8e1230',118);
  path('M-300-700C-250-780 250-780 300-700C300-600 260-480 236-392Q0-356-236-392C-260-480-300-600-300-700Z','#e02a45');path('M60-764C200-762 270-740 300-700C300-600 260-480 236-392Q160-378 90-374C150-500 150-660 60-764Z','#b0173a');path('M-300-700C-280-734-200-752-130-760C-180-650-200-520-190-380L-236-392C-260-480-300-600-300-700Z','#ff5a5e');box(-268,-560,0,0,'#fff');
  g.save();g.translate(0,-560);path('M-34-64L10-92H34V70H-4V-44L-34-28Z','#ffe9c8');g.restore();
  path('M-96-766Q0-700 96-766L70-796H-70Z','#ffd23a');box(-62,-850,124,90,'#e8925f',30);
  path('M-112-960C-112-1060 112-1060 112-960C112-850 70-800 0-800C-70-800-112-850-112-960Z','#ffb27d');path('M30-1034C100-1024 112-990 112-960C112-850 70-800 10-800C74-850 84-980 30-1034Z','#f0925e');path('M-60-836Q0-816 60-836Q52-796 0-794Q-52-796-60-836Z','#7a3b2a55');
  dot(-116,-930,22,'#ffb27d');dot(116,-930,22,'#f0925e');path('M-126-968C-132-1092 132-1092 126-968Q0-1004-126-968Z','#3a0a35');path('M-126-972Q0-1010 126-972L172-944Q30-972-120-946Z','#ff9a4a');path('M-108-994C-100-1064 0-1078 40-1070C-40-1050-70-1020-78-996Z','#6a1a55');
  eyes(0,-924,22,{gap:3,look,mood,bc:'#3a0a35'});path('M-12-912Q-18-880 6-880','#d87a48',7);mouth(0,-846,52,{smile,open,c:'#5a1a1a'});
  limb(250,-690,rh[0],rh[1],200,200,-1,'#d8203f',96);fGang(lh[0],lh[1],-1,1.05,gl);fGang(rh[0],rh[1],1,1.05,gr);done()}

// ---------- SHIPPER LIÊN SAO trên xe máy. Gốc ở mặt đường, giữa hai bánh ----------
function fBanh(x,y,r,q){dot(x,y,r,'#150a3a');dot(x,y,r*.72,'#ff9a3d');dot(x,y,r*.58,'#2a1a5e');for(let i=0;i<6;i++){const a=q+i*PI/3;line(x,y,x+cos(a)*r*.62,y+sin(a)*r*.62,'#ffd9a0',r*.08)}dot(x,y,r*.16,'#fff1cf');ring(x,y,r*.88,'#3d2a86',r*.07,3.6,5.2)}
function fShipper(x,y,s,o={}){const {q=T*14,rot=0,look=[.6,0],open=0,mood=.4,hang='#19c3c0',tay,chu=1,mu=0}=o;at(x,y,rot,s);const b=3*sin(T*22);
  fBanh(-190,-78,78,q);fBanh(214,-78,78,q);g.translate(0,b);
  path('M-40-120L-190-84','#5a4aa8',20);path('M150-300L214-80','#b9b2e8',22);path('M150-300L214-80','#ffffff',7);path('M214-172Q276-168 290-108Q250-140 176-128Z','#e84a1f');path('M-280-150Q-250-206-160-200L-110-150Q-200-172-262-104Z','#e84a1f');
  path('M-210-220Q-120-250-20-214L70-150Q110-140 130-190L150-300L196-292L186-170Q170-88 90-86H-60Q-130-90-150-160Z','#ff6a2a');path('M-210-220Q-120-250-20-214L70-150Q100-142 118-160Q80-112 20-118Q-60-130-110-190Z','#ff9a4a');path('M-60-86H90Q140-88 160-116L150-70Q90-50-40-62Z','#2a1a5e');dot(18,-108,34,'#b9b2e8');dot(18,-108,19,'#5a4aa8');box(-150,-98,150,20,'#8f88c8',10);
  path('M-216-226Q-110-262-14-216L-22-190Q-120-222-206-196Z','#1c1259');path('M140-300Q170-340 214-322L228-270Q190-262 160-276Z','#ff9a4a');dot(218,-296,20,'#fff6c8');glow(240,-292,90,'#ffe9a0',.8);line(150,-306,120,-344,'#b9b2e8',10);
  // thùng hàng
  box(-330,-420,190,190,dark(hang,.35),18);box(-330,-426,184,184,hang,18);box(-330,-426,184,42,lite(hang,.35),16);path('M-300-352L-238-384L-176-352V-282L-238-256L-300-282Z','#ffffff');path('M-300-352L-238-322L-176-352M-238-322V-256',alpha('#0b4a5e',1),7);
  // người
  limb(-86,-232,40,-112,100,96,-1,'#1c3f86',46);box(18,-122,78,30,'#150a3a',14);
  path('M-136-226C-150-330-120-420-60-432C0-436 34-380 22-300L-20-222Z','#0f8f96');path('M-60-432C0-436 34-380 22-300L-20-222H-70C-20-300-20-390-60-432Z','#0a6a78');path('M-118-330Q-50-300 26-318L24-292Q-50-272-124-302Z','#ffd23a');
  const H2=tay||[116,-342];const h=limb(-36,-392,H2[0],H2[1],92,92,1,'#0a6a78',38);limb(-36,-392,H2[0],H2[1],92,92,1,'#19b8bd',28);fTay(h[0],h[1],22,'#ffb27d');if(o.cam){g.save();g.translate(h[0],h[1]);o.cam();g.restore()}
  // mũ phi hành
  at(-36,-520,.04*sin(T*3));dot(0,0,104,'#d9d4f5');dot(-4,-5,98,'#ffffff');dot(14,4,78,'#ffb27d');clip(()=>g.arc(14,4,78,0,TAU),()=>{path('M-90-40C-40-60 20-66 60-100L-60-110Z','#2a1746');path('M-66-30Q-20-52 20-52Q70-52 96-30V-100H-80Z','#2a1746');oval(66,26,14,9,'#ff7a5a77');eyes(28,2,17,{gap:3,look,mood,shut:o.shut});mouth(32,38,34,{open,smile:.4});if(o.mohoi)for(let i=0;i<3;i++){const k=frac(T*.8+i*.33);oval(-30+i*14,-30+k*90,6,10,'#8fe9ff')}});
  ring(14,4,82,'#ff9a4a',13);g.save();fade(.35);path('M-40-40Q-20-74 20-70L-10 60Q-46 20-40-40Z','#ffffff');g.restore();box(-14,-132,28,34,'#ff6a2a',9);line(0,-130,0,-168,'#b9b2e8',6);dot(0,-172,11,'#ff4f8f');done();done()}

// ---------- GIÁO SƯ BẠCH TUỘC. Gốc ở giữa đầu ----------
function fBachTuoc(x,y,s,o={}){const {look=[0,.1],open=0,c='#a56bff',tay=[],mood=0,kinh=1,smile=.5,rau=1,mu=1}=o;at(x,y,.03*sin(T*1.1),s);const d2=dark(c,.3),l2=lite(c,.3);
  const xt=(i,goc,o2)=>{const p=tay[i],a=goc,L=330,tx=p?p[0]:cos(a)*L+26*sin(T*1.4+i),ty=p?p[1]:sin(a)*L*.8+120+22*sin(T*1.7+i*2),d=tx<0?-1:1,sx=cos(a)*95,sy=120,mx=(sx+tx)/2+d*60,my=max(sy,ty)*.6+90;
    for(let k=0;k<=22;k++){const q=quad([sx,sy],[mx,my],[tx,ty],k/22),w=44*(1-k/22*.74);dot(q[0],q[1]+4,w,d2)}for(let k=0;k<=22;k++){const q=quad([sx,sy],[mx,my],[tx,ty],k/22),w=44*(1-k/22*.74);dot(q[0]-2,q[1]-3,w*.9,o2?d2:c)}for(let k=5;k<22;k+=3){const q=quad([sx,sy],[mx,my],[tx,ty],k/22),w=44*(1-k/22*.74);dot(q[0]+w*.1,q[1]+w*.5,w*.3,'#ffc4e8')}return[tx,ty]};
  const go=[2.9,2.45,.7,.25,2.0,1.1,1.75,1.4];[0,1,2,3].forEach(i=>xt(i,go[i],1));
  path('M-168 70C-250-60-220-330 0-336C220-330 250-60 168 70C130 160-130 160-168 70Z',d2);path('M-164 62C-244-66-214-328-4-330C120-326 190-240 196-130C200-40 170 40 140 90C80 140-130 140-164 62Z',c);oval(-86,-226,60,36,l2,-.6);dot(-150,-130,17,l2);for(let i=0;i<7;i++)dot(60+90*rand(i)-20,-290+130*rand(i+4),7+11*rand(i+8),d2);
  [4,5,6,7].forEach(i=>xt(i,go[i],0));
  oval(-112,42,28,16,'#ff8fc677');oval(112,42,28,16,'#ff8fc677');eyes(0,-20,42,{gap:3,look,mood,bc:'#3a1470'});if(kinh){for(const d of[-1,1]){ring(d*64,-20,59,'#ffd35c',9);ring(d*64,-20,59,'#fff3c0',3,3.5,5)}line(-6,-24,6,-24,'#ffd35c',9)}
  mouth(0,62,56,{open,smile,c:'#3a1470'});if(rau)path('M0 40Q-30 24-74 52Q-40 66 0 48Q40 66 74 52Q30 24 0 40Z','#efe4ff');
  if(!mu){done();return}at(0,-318,.1);path('M-96 18L0-22L96 18L0 54Z','#1c1259');path('M-96 14L0-26L96 14L0 50Z','#3b249c');line(0,12,84,22,'#ffd35c',5);line(84,22,86,70+6*sin(T*2),'#ffd35c',5);dot(86,74+6*sin(T*2),9,'#ffd35c');done();done()}

// ---------- CHẢO NGHE: kính thiên văn vô tuyến đã nhiều tuổi. Gốc ở giữa hai bàn chân, cao khoảng 760 ----------
function fChaoNghe(x,y,s,o={}){const {ngua=0,look=[0,.2],open=0,smile=.35,mood=.5,di=0,lh,rh,shut,khan=1,cui=0}=o;at(x,y,0,s);softShadow(0,6,240,32,.4);const w=di*TAU,b=di?abs(sin(w))*10:0;
  for(const d of[-1,1]){const f=di?cos(w+(d>0?PI:0))*40:0,u=di?max(0,sin(w+(d>0?PI:0)))*28:0;limb(d*66,-190-b,d*110+f,-20-u,96,96,d>0?-1:1,'#7f8fb8',26);dot(d*66,-190-b,20,'#c96f3a');path(`M${d*110+f-52} ${4-u}Q${d*110+f-46} ${-32-u} ${d*110+f} ${-34-u}Q${d*110+f+50} ${-30-u} ${d*110+f+54} ${4-u}Z`,'#4b5a8c')}
  g.translate(0,-b);const L=lh||[-196,-230+8*sin(T*2)],R=rh||[196,-230+8*sin(T*2+1)];limb(-70,-340,L[0],L[1],88,88,1,'#7f8fb8',22);
  // thân giàn thép
  path('M-64-420H64L92-180H-92Z','#5a6aa0');path('M-64-420H-10L-26-180H-92Z','#8ea0d0');for(let i=0;i<3;i++){const y0=-408+i*76,a=60+i*9;line(-a,y0,a+9,y0+72,'#dfe6ff',7);line(a,y0,-a-9,y0+72,'#dfe6ff',7);line(-a-3,y0,a+3,y0,'#dfe6ff',7)}box(-98,-196,196,30,'#4b5a8c',12);dot(38,-250,13,'#c96f3a');dot(-48,-330,9,'#c96f3a');
  // chảo
  at(0,-470+cui*46,ngua,1);path('M-250-60C-240 80-110 150 0 150C110 150 240 80 250-60Z','#6b7db4');path('M20 150C120 148 240 80 250-60H190C180 50 110 130 20 150Z','#4b5a8c');oval(0,-60,252,112,'#cfd9f7');oval(0,-54,236,99,'#f4f7ff');oval(10,-40,214,82,'#dbe4fb');for(let i=0;i<8;i++){const a=i*PI/4+.2;line(0,-46,cos(a)*232,-54+sin(a)*96,'#b9c6ea',4)}oval(0,-52,120,48,'#c6d2f2');oval(0,-52,118,46,'#e6ecfd');
  for(const d of[-1,1])line(d*196,-90,0,-232,'#8ea0d0',9);line(0,40,0,-232,'#a9b8e0',8);box(-24,-262,48,50,'#ff6f9f',14);box(-24,-262,48,17,'#ffb0cb',8);dot(0,-268-4,10+2*sin(T*4),'#ffd35c');
  // mặt nằm ở thân chảo
  eyes(0,62,27,{gap:3.2,look,mood,shut:shut??blink(T,4),bc:'#2f3b6b'});for(const d of[-1,1])curve(d*43-28,96,d*43,108,d*43+28,96,'#4b5a8c',5);mouth(0,112,44,{smile,open,c:'#2f3b6b'});done();
  if(khan){path('M-104-344Q0-290 104-344L112-300Q0-244-112-300Z','#c22f6e');path('M-104-344Q0-290 104-344L107-328Q0-274-107-328Z','#ff6f9f');at(60,-296,.16+.06*sin(T*1.8));box(-26,0,52,128,'#ff6f9f',10);box(-26,84,52,12,'#ffd35c');box(-26,104,52,12,'#ffd35c');for(let i=0;i<4;i++)line(-19+i*13,126,-19+i*13,148,'#ff6f9f',6);done()}
  limb(70,-340,R[0],R[1],88,88,-1,'#9fb0dd',22);fTay(L[0],L[1],22,'#dfe6ff',{dir:-1});fTay(R[0],R[1],22,'#dfe6ff');if(o.cam){g.save();g.translate(R[0],R[1]);o.cam();g.restore()}done()}

// ---------- TÀU VOYAGER 1 ----------
function fVoyager(x,y,s,rot=0,o={}){at(x,y,rot,s);const m='#c9cfe8',m2='#8d95bd';
  line(-60,30,-470,150,m2,9);for(let i=0;i<9;i++)line(-100-i*40,42+i*11.7,-122-i*40,30+i*11.7,m,5);dot(-470,150,13,'#ffc93d');                      // cần từ kế
  line(50,30,300,96,m2,12);for(let i=0;i<3;i++){at(222+i*52,76+i*14,.26);box(-22,-30,44,60,'#3a3560',9);box(-22,-30,14,60,'#6a62a0',7);for(let j=0;j<3;j++)box(-28,-20+j*17,56,5,'#8d95bd',2);done()}  // nguồn điện đồng vị
  line(-20,60,-120,270,m,6);line(20,60,130,262,m,6);line(30,40,190,-40,m2,10);box(170,-74,76,54,'#4a4478',10);dot(208,-46,17,'#1c1259');dot(204,-50,7,'#6fe3ff');
  poly([[-86,14],[86,14],[100,42],[86,96],[-86,96],[-100,42]],'#6d5a2a');poly([[-86,14],[10,14],[10,96],[-86,96],[-100,42]],'#d9a93a');for(let i=0;i<4;i++)line(-60+i*40,16,-60+i*40,94,'#8a6a1c',5);dot(-34,58,25,'#ffe08a');ring(-34,58,16,'#c98a1f',4);dot(-34,58,5,'#8a5a10');
  path('M-190-54Q0 78 190-54Q120 34 0 36Q-120 34-190-54Z',m2);oval(0,-56,192,50,'#ffffff');oval(0,-50,176,41,'#dfe3f5');oval(10,-46,120,25,'#c6cce6');for(const d of[-1,1])line(d*120,-62,0,-150,m,7);line(0,-40,0,-150,m,6);poly([[-26,-150],[26,-150],[16,-178],[-16,-178]],'#ffffff');if(o.mat){eyes(0,-48,17,{gap:3.4,look:o.look||[.5,0]})}done()}

// ---------- người bán thân ngồi bàn: đầu to, có tay. Gốc ở mép bàn ----------
function fNguoi(i,x,y,s,o={}){const D=[{da:'#f2b48a',toc:'#2b1b2e',ao:'#2f6f8f',ca:'#ffd35c',k:'hoi'},{da:'#f7c49c',toc:'#5a3422',ao:'#c4553a',ca:'#2f5f8f',k:'ray'},{da:'#eab08a',toc:'#8a8296',ao:'#5b6b3a',ca:'#e8743a',k:'kinh'},{da:'#ffd0aa',toc:'#e0a03a',ao:'#6a4a9c',ca:'#36c0b0',k:'tre'}][i%4],{look=[0,0],open=0,smile=.5,mood=0,lh,rh,nghieng=0,dir=1}=o;if(o.D)Object.assign(D,o.D);const b=3*sin(T*1.9+i);at(x,y,nghieng,s*dir,s);
  const L=lh||[-120,8],R=rh||[120,8];path('M-190 40C-190-110-140-176-60-186H60C140-176 190-110 190 40Z',D.ao);path('M40-186H60C140-176 190-110 190 40H90C120-60 100-140 40-186Z',dark(D.ao,.28));path('M-60-186C-140-176-190-110-190 40H-150C-140-80-120-150-40-186Z',lite(D.ao,.22));path('M-56-190L0-96L56-190Z','#fff6e6');path('M-13-160L0-172L13-160L20-60L0-34L-20-60Z',D.ca);path('M-62-192L-8-92L-52-108Z',dark(D.ao,.15));path('M62-192L8-92L52-108Z',dark(D.ao,.35));
  g.translate(0,b);box(-36,-236,72,66,dark(D.da,.2),24);dot(-122,-316,24,D.da);dot(122,-316,24,dark(D.da,.12));path('M-122-330C-126-446 126-446 122-330C122-240 70-198 0-198C-70-198-122-240-122-330Z',D.da);path('M40-412C110-400 122-360 122-330C122-240 70-198 6-198C80-236 96-350 40-412Z',dark(D.da,.1));
  if(D.k==='hoi'){oval(0,-392,104,54,D.da);oval(-30,-420,34,12,lite(D.da,.35),-.2);path('M-126-318C-146-420-96-452-60-440C-96-410-104-370-106-318Z',D.toc);path('M126-318C146-420 96-452 60-440C96-410 104-370 106-318Z',D.toc);for(let i=0;i<4;i++)curve(-92,-400-i*9,-10,-452-i*5,84,-398-i*8,D.toc,5)}
  else if(D.k==='ray'){path('M-128-320C-160-460-60-486 10-470C90-478 150-430 128-320C116-370 90-396 40-398C-20-392-60-410-80-420C-96-390-112-360-128-320Z',D.toc)}
  else if(D.k==='kinh'){path('M-128-326C-150-450-40-474 0-470C60-476 150-440 128-326C120-368 96-402 0-404C-96-402-120-368-128-326Z',D.toc);path('M-100-420C-60-456 20-462 60-446C0-446-50-432-70-408Z',lite(D.toc,.3))}
  else{path('M-126-330C-150-440-70-480-10-462C40-500 140-450 126-330C112-372 104-388 70-398C30-392-40-396-70-420C-90-396-110-372-126-330Z',D.toc);path('M-60-462Q-30-500 14-486Q-10-470-14-458Z',D.toc)}
  oval(-70,-276,20,12,'#ff6f5a55');oval(70,-276,20,12,'#ff6f5a55');eyes(0,-312,20,{gap:4.1,look,mood,shut:o.shut??blink(T,i*1.37+.6),bc:D.toc});if(D.k==='kinh')for(const d of[-1,1]){ring(d*41,-312,33,'#3a2a3a',6)}path('M-6-296Q-18-270 8-268',dark(D.da,.28),7);mouth(0,-240,48,{smile,open});if(D.k==='ray'&&i===1){for(const d of[-1,1])curve(d*66,-350,d*41,-360,d*18,-348,D.toc,12)}
  g.translate(0,-b);const h1=limb(-150,-110,L[0],L[1],100,100,1,dark(D.ao,.1),52);fTay(h1[0],h1[1],28,D.da,{dir:-1});const h2=limb(150,-110,R[0],R[1],100,100,-1,dark(D.ao,.3),52);fTay(h2[0],h2[1],28,D.da);if(o.cam){g.save();g.translate(h2[0],h2[1]);o.cam();g.restore()}done()}
